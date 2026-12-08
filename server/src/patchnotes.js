import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Patch notes: the project's git history, for the PATCH//NOTES activity.
 *
 * The live server has no git checkout (deploy/deploy.sh copies files), so the deploy runs this
 * file to write server/patchnotes.json first:   node server/src/patchnotes.js
 * When that file is missing (on a development PC), the notes are read from git directly.
 *
 * Each build: { hash, short, date, title, notes: [lines], areas: { area: [added, removed] },
 *               files, added, removed, ai }  plus, for the file, { live, dirty } at deploy time.
 * Author e-mail addresses are left out on purpose.
 */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const FILE = path.resolve(HERE, '..', 'patchnotes.json');

const AREAS = [
  [/^server\/src\//, 'server'],
  [/^server\/public\/js\/activities\//, 'activities'],
  [/^server\/public\//, 'app'],
  [/^desktop\//, 'desktop app'],
  [/^(scrabble|showdown)\//, 'games'],
  [/^(deploy|tools)\//, 'ops'],
  [/\.md$/, 'docs'],
];
const areaOf = (f) => AREAS.find(([re]) => re.test(f))?.[1] ?? 'other';

function git(args) {
  return execFileSync('git', args, { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

/** Commit body → readable lines: "- " bullets joined with their wrapped continuations, trailers dropped. */
function noteLines(body) {
  const out = [];
  for (const raw of body.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim() || /^[\w-]+-by:/i.test(line.trim())) continue;
    if (/^\s*[-*•] /.test(line) || !out.length) out.push(line.replace(/^\s*[-*•] /, '').trim());
    else out[out.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

export function buildNotes() {
  const raw = git(['log', '--no-merges', '--numstat', '--format=%x1e%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1f%b%x1f']);
  const builds = [];
  for (const chunk of raw.split('\x1e')) {
    if (!chunk.trim()) continue;
    const [hash, short, author, date, title, body, stat = ''] = chunk.split('\x1f');
    const areas = {};
    let added = 0, removed = 0, files = 0;
    for (const l of stat.split('\n')) {
      const m = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(l.trim());
      if (!m) continue;
      const a = m[1] === '-' ? 0 : Number(m[1]), r = m[2] === '-' ? 0 : Number(m[2]);
      const area = areaOf(m[3].replace(/^.*=> /, '').replace(/[{}]/g, ''));
      areas[area] ??= [0, 0];
      areas[area][0] += a; areas[area][1] += r;
      added += a; removed += r; files++;
    }
    builds.push({ hash, short, author, date, title, notes: noteLines(body), areas, files, added, removed, ai: /co-authored-by:.*(claude|anthropic)/i.test(body) });
  }
  let dirty = false;
  try { dirty = git(['status', '--porcelain', '--untracked-files=no']).trim().length > 0; } catch { /* no git */ }
  return { generated: new Date().toISOString(), live: builds[0]?.hash ?? null, dirty, builds };
}

let cache = null;
function readNotes() {
  try {
    const st = fs.statSync(FILE);
    if (!cache || cache.mtime !== st.mtimeMs) cache = { mtime: st.mtimeMs, data: JSON.parse(fs.readFileSync(FILE, 'utf8')) };
    return cache.data;
  } catch { /* no snapshot: read git */ }
  if (!cache?.live || Date.now() - cache.at > 30_000) cache = { live: true, at: Date.now(), data: buildNotes() };
  return cache.data;
}

export function patchNotesRoutes(app, requireAuth) {
  app.get('/api/patchnotes', requireAuth, (req, res) => {
    try { res.json(readNotes()); } catch (e) { res.status(500).json({ error: `No patch notes available (${e.message})` }); }
  });
}

// `node server/src/patchnotes.js` writes the snapshot the deploy ships.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const notes = buildNotes();
  fs.writeFileSync(FILE, JSON.stringify(notes));
  console.log(`patch notes: ${notes.builds.length} builds${notes.dirty ? ' (+ uncommitted changes)' : ''} → ${path.relative(REPO, FILE)}`);
}
