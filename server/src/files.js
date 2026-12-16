import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import busboy from 'busboy';
import { config, UPLOAD_DIR } from './config.js';
import { sql, publicAttachment } from './db.js';
import { requireAuth } from './auth.js';
import { canSeeChannel } from './db.js';
import { playPath } from './convert.js';

// Types safe to render inline in the browser. Everything else (HTML, SVG, ...) is forced to download.
export const INLINE_TYPES = new Set([
  'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif', 'image/bmp',
  'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime',
  'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/webm', 'audio/flac', 'audio/aac', 'audio/mp4', 'audio/x-wav',
  'application/pdf', 'text/plain',
]);

const MIME_BY_EXT = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', bmp: 'image/bmp',
  mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', ogv: 'video/ogg',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', oga: 'audio/ogg', wav: 'audio/wav', flac: 'audio/flac', aac: 'audio/aac', m4a: 'audio/mp4', opus: 'audio/ogg',
  pdf: 'application/pdf', txt: 'text/plain', log: 'text/plain', md: 'text/plain',
};

export function guessMime(filename, declared) {
  const ext = path.extname(filename).slice(1).toLowerCase();
  return MIME_BY_EXT[ext] ?? (typeof declared === 'string' && /^[\w.+-]+\/[\w.+-]+$/.test(declared) ? declared : 'application/octet-stream');
}

function cleanName(name) {
  const n = String(name || 'file').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim().slice(0, 180);
  return n || 'file';
}

export function deleteAttachmentFiles(rows) {
  for (const a of rows) for (const f of [path.join(UPLOAD_DIR, a.id), playPath(a.id)]) fs.rm(f, { force: true }, () => {});
}

export function fileRoutes(app) {
  app.post('/api/upload', requireAuth, (req, res) => {
    let bb;
    try {
      bb = busboy({ headers: req.headers, limits: { fileSize: config.maxUploadBytes, files: 10, fields: 5 } });
    } catch {
      return res.status(400).json({ error: 'Expected multipart upload' });
    }
    const results = [];
    const pending = [];
    let failed = null;

    bb.on('file', (_field, stream, info) => {
      const id = crypto.randomBytes(16).toString('base64url');
      const filename = cleanName(info.filename);
      const mime = guessMime(filename, info.mimeType);
      const dest = path.join(UPLOAD_DIR, id);
      const out = fs.createWriteStream(dest);
      let size = 0;
      stream.on('data', (d) => { size += d.length; });
      stream.on('limit', () => {
        failed = `File too large (max ${Math.round(config.maxUploadBytes / 1048576)} MB)`;
        stream.unpipe(out);
        out.destroy();
        fs.rm(dest, { force: true }, () => {});
        stream.resume();
      });
      stream.pipe(out);
      pending.push(new Promise((resolve) => {
        out.on('close', () => {
          if (stream.truncated) return resolve();
          const row = { id, filename, mime, size };
          sql('INSERT INTO attachments (id, uploader_id, filename, mime, size, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(id, req.user.id, filename, mime, size, Date.now());
          results.push(publicAttachment(row));
          resolve();
        });
        out.on('error', () => { failed = 'Write failed'; resolve(); });
      }));
    });

    bb.on('close', async () => {
      await Promise.all(pending);
      if (failed) {
        deleteAttachmentFiles(results);
        for (const r of results) sql('DELETE FROM attachments WHERE id = ?').run(r.id);
        return res.status(413).json({ error: failed });
      }
      res.json({ files: results });
    });
    bb.on('error', () => { if (!res.headersSent) res.status(400).json({ error: 'Upload failed' }); });
    req.on('aborted', () => { failed = 'aborted'; });
    req.pipe(bb);
  });

  app.get('/files/:id/:name?', requireAuth, (req, res) => {
    const a = sql('SELECT * FROM attachments WHERE id = ?').get(String(req.params.id));
    if (!a) return res.status(404).end();
    // Files sent in a DM are only for the people in it.
    const m = a.message_id ? sql('SELECT channel_id FROM messages WHERE id = ?').get(a.message_id) : null;
    if (m && !canSeeChannel(m.channel_id, req.user.id)) return res.status(404).end();
    const copy = req.query.play !== undefined; // the MP4 made of a video browsers can't play
    if (copy && a.play !== 'ok') return res.status(404).end();
    const mime = copy ? 'video/mp4' : a.mime;
    const inline = INLINE_TYPES.has(mime) && req.query.download === undefined;
    res.setHeader('Content-Type', inline ? (mime === 'text/plain' ? 'text/plain; charset=utf-8' : mime) : 'application/octet-stream');
    res.setHeader('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(copy ? `${a.filename}.mp4` : a.filename)}`);
    // Even if something slips through, uploaded content can never run script in our origin.
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'");
    res.setHeader('Cache-Control', 'private, max-age=604800, immutable');
    res.sendFile(copy ? playPath(a.id) : path.join(UPLOAD_DIR, a.id), { cacheControl: false }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  });
}
