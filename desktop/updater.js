const { net } = require('electron');
const crypto = require('node:crypto');
const fs = require('node:fs');

/**
 * Download a file with the session's cookies (the server needs the login), writing it to `file`
 * and checking its SHA-256. Rejects on HTTP errors or a checksum mismatch (and deletes the file).
 */
function downloadVerified({ url, sha256, size }, ses, file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const fail = (e) => { try { fs.rmSync(file, { force: true }); } catch { /* in use */ } reject(e); };
    const req = net.request({ url, session: ses, useSessionCookies: true });
    req.on('response', (res) => {
      if (res.statusCode !== 200) { fail(new Error(`Download failed (HTTP ${res.statusCode})`)); return; }
      const total = Number(res.headers['content-length']) || size || 0;
      const hash = crypto.createHash('sha256');
      const out = fs.createWriteStream(file);
      let got = 0, last = 0;
      res.on('data', (chunk) => {
        hash.update(chunk);
        out.write(chunk);
        got += chunk.length;
        const now = Date.now();
        if (now - last > 150) { last = now; onProgress({ got, total }); }
      });
      res.on('end', () => out.end(() => {
        onProgress({ got, total });
        if (hash.digest('hex') === sha256) resolve(file);
        else fail(new Error('The download was corrupted (checksum mismatch). Try again.'));
      }));
      res.on('error', fail);
    });
    req.on('error', fail);
    req.end();
  });
}

module.exports = { downloadVerified };
