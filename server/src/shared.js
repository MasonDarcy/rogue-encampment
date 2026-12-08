import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import busboy from 'busboy';
import archiver from 'archiver';
import { config, DATA_DIR, UPLOAD_DIR } from './config.js';
import { sql } from './db.js';
import { requireAuth } from './auth.js';
import { INLINE_TYPES, guessMime } from './files.js';

/**
 * Shared Files: a folder tree on disk that everyone can browse, upload to and download from.
 * Files are stored as ordinary files (not blobs in a database) so the folder can also be
 * backed up, copied or synced with other tools. Paths in the API are '/'-separated and
 * relative to the shared root; every one of them is resolved and checked to stay inside it.
 */

export const sharedEvents = new EventEmitter();

const ROOT = config.sharedDir;
fs.mkdirSync(ROOT, { recursive: true });
const ROOT_REAL = fs.realpathSync(ROOT);
const TMP_PREFIX = '.campfire-upload-';

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  if (e instanceof HttpError) return res.status(e.status).json({ error: e.message });
  if (e?.code === 'ENOENT') return res.status(404).json({ error: 'Not found' });
  console.error('[shared]', e);
  if (!res.headersSent) res.status(500).json({ error: 'Internal error' });
});

/** Turn a user-supplied name into a safe file/folder name (also valid on Windows, for backups). */
function cleanName(s) {
  let n = String(s ?? '').normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '').trim();
  if (!n || n === '.' || n === '..') return null;
  if (/^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i.test(n)) n = `_${n}`;
  if (n.startsWith(TMP_PREFIX)) n = `_${n}`;
  return n.slice(0, 200);
}

/** Split an API path into segments. Existing names may be anything except traversal tricks. */
function segments(p) {
  if (p === undefined || p === null) p = '';
  if (typeof p !== 'string' || p.length > 4000 || p.includes('\0')) throw new HttpError(400, 'Bad path');
  const segs = p.split('/').filter(Boolean);
  for (const s of segs) if (s === '.' || s === '..' || s.includes('\\')) throw new HttpError(400, 'Bad path');
  return segs;
}

const rel = (segs) => segs.join('/');

/** Absolute path for segments, refusing anything (including symlinks) that escapes the root. */
async function resolve(segs, { mustExist = true } = {}) {
  const abs = path.join(ROOT_REAL, ...segs);
  if (abs !== ROOT_REAL && !abs.startsWith(ROOT_REAL + path.sep)) throw new HttpError(400, 'Bad path');
  if (mustExist) {
    const real = await fsp.realpath(abs);
    if (real !== ROOT_REAL && !real.startsWith(ROOT_REAL + path.sep)) throw new HttpError(403, 'Outside shared folder');
  }
  return abs;
}

async function exists(p) {
  try { await fsp.lstat(p); return true; } catch { return false; }
}

/** "clip.mp4" -> "clip (1).mp4" if taken. */
async function uniqueName(dirAbs, name) {
  if (!(await exists(path.join(dirAbs, name)))) return name;
  const ext = path.extname(name);
  const base = ext && ext !== name ? name.slice(0, -ext.length) : name;
  for (let i = 1; i < 10000; i++) {
    const candidate = `${base} (${i})${ext === name ? '' : ext}`;
    if (!(await exists(path.join(dirAbs, candidate)))) return candidate;
  }
  throw new HttpError(409, 'Too many files with that name');
}

function metaFor(relPath) {
  return sql('SELECT uploader_id, uploaded_at FROM shared_meta WHERE path = ?').get(relPath);
}

function setMeta(relPath, userId) {
  sql('INSERT OR REPLACE INTO shared_meta (path, uploader_id, uploaded_at) VALUES (?, ?, ?)').run(relPath, userId, Date.now());
}

/** Move metadata for a path and everything under it. */
function moveMeta(fromRel, toRel) {
  const rows = sql("SELECT path FROM shared_meta WHERE path = ? OR path LIKE ? ESCAPE '\\'").all(fromRel, `${likeEscape(fromRel)}/%`);
  for (const r of rows) {
    sql('UPDATE OR REPLACE shared_meta SET path = ? WHERE path = ?').run(toRel + r.path.slice(fromRel.length), r.path);
  }
}

function deleteMeta(relPath) {
  sql("DELETE FROM shared_meta WHERE path = ? OR path LIKE ? ESCAPE '\\'").run(relPath, `${likeEscape(relPath)}/%`);
}

const likeEscape = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * Anyone can add things. Changing or removing an item needs: admin, or being the person who
 * added it (and, for a folder, everything inside it being yours too).
 */
async function assertCanModify(user, segs, abs) {
  if (user.is_admin) return;
  const relPath = rel(segs);
  const m = metaFor(relPath);
  if (!m || m.uploader_id !== user.id) throw new HttpError(403, 'Only the person who added this (or an admin) can change it');
  const st = await fsp.lstat(abs);
  if (st.isDirectory()) {
    const others = sql("SELECT COUNT(*) AS n FROM shared_meta WHERE path LIKE ? ESCAPE '\\' AND (uploader_id IS NULL OR uploader_id != ?)")
      .get(`${likeEscape(relPath)}/%`, user.id).n;
    // Items copied onto the disk directly have no metadata; count them by walking the tree.
    const unknown = await countUntracked(abs, relPath);
    if (others > 0 || unknown > 0) throw new HttpError(403, 'This folder has other people\'s files in it. Ask an admin to remove it.');
  }
}

async function countUntracked(abs, relPath) {
  let n = 0;
  for (const d of await fsp.readdir(abs, { withFileTypes: true })) {
    if (d.name.startsWith(TMP_PREFIX)) continue;
    const childRel = `${relPath}/${d.name}`;
    if (!metaFor(childRel)) n++;
    if (d.isDirectory()) n += await countUntracked(path.join(abs, d.name), childRel);
    if (n) return n;
  }
  return n;
}

async function entryInfo(dirAbs, dirRel, d) {
  const abs = path.join(dirAbs, d.name);
  let st;
  try { st = await fsp.stat(abs); } catch { return null; } // broken symlink etc.
  const relPath = dirRel ? `${dirRel}/${d.name}` : d.name;
  const m = metaFor(relPath);
  return {
    name: d.name,
    path: relPath,
    type: st.isDirectory() ? 'dir' : 'file',
    size: st.isDirectory() ? null : st.size,
    mtime: st.mtimeMs,
    mime: st.isDirectory() ? null : guessMime(d.name),
    uploaderId: m?.uploader_id ?? null,
  };
}

let lock = Promise.resolve();
function serialize(fn) {
  const run = lock.then(fn, fn);
  lock = run.catch(() => {});
  return run;
}

const changed = (dirRel) => sharedEvents.emit('changed', { path: dirRel });

async function diskSpace() {
  try {
    const s = await fsp.statfs(ROOT_REAL);
    return { free: s.bavail * s.bsize, total: s.blocks * s.bsize };
  } catch {
    return { free: null, total: null };
  }
}

export function sharedRoutes(app) {
  app.get('/api/shared/list', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.query.path);
    const abs = await resolve(segs);
    const st = await fsp.stat(abs);
    if (!st.isDirectory()) throw new HttpError(400, 'Not a folder');
    const dirents = (await fsp.readdir(abs, { withFileTypes: true })).filter((d) => !d.name.startsWith(TMP_PREFIX));
    const entries = (await Promise.all(dirents.map((d) => entryInfo(abs, rel(segs), d)))).filter(Boolean);
    res.json({ path: rel(segs), entries, ...(await diskSpace()), maxFileBytes: config.maxSharedBytes });
  }));

  app.get('/api/shared/search', requireAuth, wrap(async (req, res) => {
    const q = String(req.query.q ?? '').trim().toLowerCase();
    if (q.length < 2) return res.json({ results: [] });
    const results = [];
    let visited = 0;
    const queue = [[ROOT_REAL, '']];
    while (queue.length && results.length < 200 && visited < 20000) {
      const [dirAbs, dirRel] = queue.shift();
      let dirents;
      try { dirents = await fsp.readdir(dirAbs, { withFileTypes: true }); } catch { continue; }
      for (const d of dirents) {
        if (d.name.startsWith(TMP_PREFIX)) continue;
        visited++;
        const childRel = dirRel ? `${dirRel}/${d.name}` : d.name;
        if (d.name.toLowerCase().includes(q)) {
          const info = await entryInfo(dirAbs, dirRel, d);
          if (info) results.push(info);
        }
        if (d.isDirectory()) queue.push([path.join(dirAbs, d.name), childRel]);
      }
    }
    res.json({ results });
  }));

  // Every audio file in Shared Files (for the Music activity's song picker).
  app.get('/api/shared/audio', requireAuth, wrap(async (_req, res) => {
    const AUDIO = /\.(mp3|m4a|aac|flac|wav|ogg|oga|opus|webm)$/i;
    const results = [];
    let visited = 0;
    const queue = [[ROOT_REAL, '']];
    while (queue.length && results.length < 3000 && visited < 50000) {
      const [dirAbs, dirRel] = queue.shift();
      let dirents;
      try { dirents = await fsp.readdir(dirAbs, { withFileTypes: true }); } catch { continue; }
      for (const d of dirents) {
        if (d.name.startsWith(TMP_PREFIX)) continue;
        visited++;
        const childRel = dirRel ? `${dirRel}/${d.name}` : d.name;
        if (d.isDirectory()) queue.push([path.join(dirAbs, d.name), childRel]);
        else if (AUDIO.test(d.name)) results.push({ name: d.name, path: childRel });
      }
    }
    results.sort((a, b) => a.path.localeCompare(b.path));
    res.json({ results });
  }));

  /*
   * The newest desktop app in Shared Files -> "Get the app" ("Campfire Setup X.Y.Z.exe"), for the
   * app's self-updater. The SHA-256 lets the app check what it downloaded before running it.
   */
  const installerHashes = new Map(); // name -> { key, sha256 }
  app.get('/api/app/latest', requireAuth, wrap(async (_req, res) => {
    const dir = path.join(ROOT_REAL, 'Get the app');
    let names = [];
    try { names = await fsp.readdir(dir); } catch { /* no folder */ }
    const found = names
      .map((n) => ({ n, m: /^Campfire Setup (\d+)\.(\d+)\.(\d+)\.exe$/i.exec(n) }))
      .filter((x) => x.m)
      .map((x) => ({ name: x.n, v: x.m.slice(1, 4).map(Number) }))
      .sort((a, b) => b.v[0] - a.v[0] || b.v[1] - a.v[1] || b.v[2] - a.v[2]);
    if (!found.length) return res.json({ latest: null });
    const { name, v } = found[0];
    const file = path.join(dir, name);
    const st = await fsp.stat(file);
    const key = `${st.size}:${st.mtimeMs}`;
    let cached = installerHashes.get(name);
    if (cached?.key !== key) {
      const hash = crypto.createHash('sha256');
      await new Promise((resolve, reject) => fs.createReadStream(file).on('data', (c) => hash.update(c)).on('end', resolve).on('error', reject));
      cached = { key, sha256: hash.digest('hex') };
      installerHashes.set(name, cached);
    }
    res.set('cache-control', 'no-store');
    res.json({ latest: { version: v.join('.'), name, size: st.size, sha256: cached.sha256, url: `/shared/dl/Get%20the%20app/${encodeURIComponent(name)}` } });
  }));

  // Game files in Shared Files (for the Arcade's game picker): ROMs and mod patches.
  app.get('/api/shared/games', requireAuth, wrap(async (_req, res) => {
    const GAME = /\.(sfc|smc|swc|fig|zip|ips|bps)$/i;
    const results = [];
    let visited = 0;
    const queue = [[ROOT_REAL, '']];
    while (queue.length && results.length < 3000 && visited < 50000) {
      const [dirAbs, dirRel] = queue.shift();
      let dirents;
      try { dirents = await fsp.readdir(dirAbs, { withFileTypes: true }); } catch { continue; }
      for (const d of dirents) {
        if (d.name.startsWith(TMP_PREFIX)) continue;
        visited++;
        const childRel = dirRel ? `${dirRel}/${d.name}` : d.name;
        if (d.isDirectory()) queue.push([path.join(dirAbs, d.name), childRel]);
        else if (GAME.test(d.name)) {
          let st = null;
          try { st = await fsp.stat(path.join(dirAbs, d.name)); } catch { continue; }
          results.push({ name: d.name, path: childRel, size: st.size, mtime: Math.floor(st.mtimeMs), addedBy: metaFor(childRel)?.uploader_id ?? null });
        }
      }
    }
    results.sort((a, b) => a.path.localeCompare(b.path));
    res.json({ results });
  }));

  // DOS games in Shared Files (for the DOS Games activity's picker): .jsdos bundles and zipped game folders.
  app.get('/api/shared/dosgames', requireAuth, wrap(async (_req, res) => {
    const GAME = /\.(jsdos|zip)$/i;
    const results = [];
    let visited = 0;
    const queue = [[ROOT_REAL, '']];
    while (queue.length && results.length < 3000 && visited < 50000) {
      const [dirAbs, dirRel] = queue.shift();
      let dirents;
      try { dirents = await fsp.readdir(dirAbs, { withFileTypes: true }); } catch { continue; }
      for (const d of dirents) {
        if (d.name.startsWith(TMP_PREFIX)) continue;
        visited++;
        const childRel = dirRel ? `${dirRel}/${d.name}` : d.name;
        if (d.isDirectory()) queue.push([path.join(dirAbs, d.name), childRel]);
        else if (GAME.test(d.name)) {
          let st = null;
          try { st = await fsp.stat(path.join(dirAbs, d.name)); } catch { continue; }
          results.push({ name: d.name, path: childRel, size: st.size, mtime: Math.floor(st.mtimeMs) });
        }
      }
    }
    results.sort((a, b) => a.path.localeCompare(b.path));
    res.json({ results });
  }));

  /*
   * Storage: how full the server's disk is, and what of it Campfire uses (Shared Files, chat
   * attachments, everything else of ours: database, Scrabble, caches). Folder sizes are walked and
   * cached for a minute; the free/total figures are live.
   */
  let storageCache = null;
  async function dirSize(dir) {
    let total = 0;
    const stack = [dir];
    while (stack.length) {
      const d = stack.pop();
      let ents;
      try { ents = await fsp.readdir(d, { withFileTypes: true }); } catch { continue; }
      for (const e of ents) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) stack.push(p);
        else if (e.isFile()) { try { total += (await fsp.stat(p)).size; } catch { /* gone */ } }
      }
    }
    return total;
  }
  app.get('/api/storage', requireAuth, wrap(async (_req, res) => {
    if (!storageCache || Date.now() - storageCache.at > 60_000) {
      const [shared, uploads, all] = await Promise.all([dirSize(ROOT_REAL), dirSize(UPLOAD_DIR), dirSize(DATA_DIR)]);
      storageCache = { at: Date.now(), shared, uploads, other: Math.max(0, all - shared - uploads) };
    }
    const { free, total } = await diskSpace();
    const { shared, uploads, other } = storageCache;
    res.set('cache-control', 'no-store');
    res.json({ free, total, campfire: { shared, uploads, other, all: shared + uploads + other } });
  }));

  app.post('/api/shared/mkdir', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.body?.path);
    const name = cleanName(req.body?.name);
    if (!name) throw new HttpError(400, 'Enter a folder name');
    const dirAbs = await resolve(segs);
    const target = path.join(dirAbs, name);
    if (await exists(target)) throw new HttpError(409, 'Something with that name already exists');
    await fsp.mkdir(target);
    setMeta(rel([...segs, name]), req.user.id);
    changed(rel(segs));
    res.json({ path: rel([...segs, name]) });
  }));

  app.post('/api/shared/rename', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.body?.path);
    if (!segs.length) throw new HttpError(400, 'Cannot rename the root');
    const name = cleanName(req.body?.name);
    if (!name) throw new HttpError(400, 'Enter a name');
    const abs = await resolve(segs);
    await assertCanModify(req.user, segs, abs);
    const parent = segs.slice(0, -1);
    const target = path.join(path.dirname(abs), name);
    if (name !== segs.at(-1) && (await exists(target)) && name.toLowerCase() !== segs.at(-1).toLowerCase()) {
      throw new HttpError(409, 'Something with that name already exists');
    }
    await fsp.rename(abs, target);
    moveMeta(rel(segs), rel([...parent, name]));
    changed(rel(parent));
    res.json({ path: rel([...parent, name]) });
  }));

  app.post('/api/shared/move', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.body?.path);
    const to = segments(req.body?.toDir);
    if (!segs.length) throw new HttpError(400, 'Cannot move the root');
    if (rel(to) === rel(segs) || rel(to).startsWith(`${rel(segs)}/`)) throw new HttpError(400, 'Cannot move a folder into itself');
    const abs = await resolve(segs);
    const toAbs = await resolve(to);
    if (!(await fsp.stat(toAbs)).isDirectory()) throw new HttpError(400, 'Destination is not a folder');
    await assertCanModify(req.user, segs, abs);
    const name = await uniqueName(toAbs, segs.at(-1));
    await fsp.rename(abs, path.join(toAbs, name));
    moveMeta(rel(segs), rel([...to, name]));
    changed(rel(segs.slice(0, -1)));
    changed(rel(to));
    res.json({ path: rel([...to, name]) });
  }));

  app.post('/api/shared/delete', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.body?.path);
    if (!segs.length) throw new HttpError(400, 'Cannot delete the root');
    const abs = await resolve(segs);
    await assertCanModify(req.user, segs, abs);
    await fsp.rm(abs, { recursive: true, force: true });
    deleteMeta(rel(segs));
    changed(rel(segs.slice(0, -1)));
    res.json({ ok: true });
  }));

  /**
   * Upload into ?path=<folder>. Each file part may be preceded by a "relpath" field
   * ("Holiday/day1/img.jpg") to recreate folder structure when a whole folder is dropped.
   */
  app.post('/api/shared/upload', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.query.path);
    const dirAbs = await resolve(segs);
    if (!(await fsp.stat(dirAbs)).isDirectory()) throw new HttpError(400, 'Not a folder');
    const len = Number(req.headers['content-length'] || 0);
    const { free } = await diskSpace();
    if (free !== null && len && len > free - 512 * 1024 * 1024) throw new HttpError(507, 'Not enough free space on the server');

    let bb;
    try {
      bb = busboy({ headers: req.headers, preservePath: true, limits: { fileSize: config.maxSharedBytes, files: 1000, fields: 2000, fieldSize: 8192 } });
    } catch {
      throw new HttpError(400, 'Expected multipart upload');
    }
    const uploaded = [];
    const errors = [];
    const tasks = [];
    let nextRelPath = null;
    let aborted = false;

    bb.on('field', (name, value) => { if (name === 'relpath') nextRelPath = value; });
    bb.on('file', (_field, stream, info) => {
      const raw = String(nextRelPath ?? info.filename ?? 'file').replace(/\\/g, '/');
      nextRelPath = null;
      const parts = raw.split('/').map(cleanName).filter(Boolean);
      if (!parts.length) { stream.resume(); return; }
      tasks.push((async () => {
        // Create sub-folders (merging into ones that already exist).
        let target = dirAbs;
        const createdSegs = [...segs];
        for (const p of parts.slice(0, -1)) {
          target = path.join(target, p);
          createdSegs.push(p);
          try {
            await fsp.mkdir(target);
            setMeta(rel(createdSegs), req.user.id);
          } catch (e) {
            // Already there (maybe created a moment ago by a parallel upload): merge into it.
            if (e.code !== 'EEXIST') throw e;
            if (!(await fsp.stat(target)).isDirectory()) throw new HttpError(409, `${p} is a file, not a folder`);
          }
        }
        const tmp = path.join(target, `${TMP_PREFIX}${crypto.randomBytes(8).toString('hex')}`);
        const out = fs.createWriteStream(tmp);
        await new Promise((resolveP, reject) => {
          stream.on('limit', () => reject(new HttpError(413, `${parts.at(-1)} is larger than the ${Math.round(config.maxSharedBytes / 1073741824)} GB limit`)));
          stream.on('error', reject);
          out.on('error', reject);
          out.on('close', resolveP);
          stream.pipe(out);
        }).catch(async (e) => {
          stream.unpipe(out);
          out.destroy();
          stream.resume();
          await fsp.rm(tmp, { force: true });
          throw e;
        });
        if (stream.truncated || aborted) { await fsp.rm(tmp, { force: true }); return; }
        // Pick the final name and rename in one critical section, so two uploads with the
        // same name can't both claim it and overwrite each other.
        const finalName = await serialize(async () => {
          const n = await uniqueName(target, parts.at(-1));
          await fsp.rename(tmp, path.join(target, n));
          return n;
        });
        const finalRel = rel([...createdSegs, finalName]);
        setMeta(finalRel, req.user.id);
        uploaded.push(finalRel);
      })().catch((e) => { stream.resume(); errors.push(e.message || 'Upload failed'); }));
    });
    bb.on('close', async () => {
      await Promise.all(tasks);
      if (uploaded.length) changed(rel(segs));
      if (!uploaded.length && errors.length) return res.status(errors.some((e) => /larger/.test(e)) ? 413 : 400).json({ error: errors[0] });
      res.json({ uploaded, errors });
    });
    bb.on('error', () => { if (!res.headersSent) res.status(400).json({ error: 'Upload failed' }); });
    req.on('aborted', () => { aborted = true; });
    req.on('close', () => { if (!req.complete) aborted = true; });
    req.pipe(bb);
  }));

  // Download a file (Range requests supported, for video seeking) or a folder as a .zip.
  app.get('/shared/dl/*', requireAuth, wrap(async (req, res) => {
    const segs = segments(req.params[0].split('/').map((s) => decodeURIComponent(s)).join('/'));
    const abs = await resolve(segs);
    const st = await fsp.stat(abs);
    const name = segs.at(-1) ?? 'Shared Files';
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'");
    if (st.isDirectory()) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(`${name}.zip`)}`);
      // "store" = no compression: media doesn't shrink, and it keeps a Raspberry Pi's CPU free.
      const zip = archiver('zip', { store: true });
      zip.on('warning', (e) => console.warn('[zip]', e.message));
      zip.on('error', (e) => { console.error('[zip]', e); res.destroy(e); });
      res.on('close', () => zip.abort());
      zip.pipe(res);
      zip.glob('**/*', { cwd: abs, dot: true, ignore: [`**/${TMP_PREFIX}*`] }, { prefix: name });
      await zip.finalize();
      return;
    }
    const mime = guessMime(name);
    const inline = req.query.inline !== undefined && INLINE_TYPES.has(mime);
    res.setHeader('Content-Type', inline ? (mime === 'text/plain' ? 'text/plain; charset=utf-8' : mime) : 'application/octet-stream');
    res.setHeader('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`);
    res.setHeader('Cache-Control', 'private, no-cache');
    res.sendFile(abs, { cacheControl: false, dotfiles: 'allow' }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  }));
}

