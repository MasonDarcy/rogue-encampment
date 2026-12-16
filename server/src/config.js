import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const PUBLIC_DIR = path.join(ROOT, 'public');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/**
 * A fingerprint of the client files this server is serving. Clients compare it on every
 * (re)connect: a different value means the server was updated and the page should reload.
 */
function buildId() {
  const hash = crypto.createHash('sha256');
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'wc2') walk(p); continue; }
      const st = fs.statSync(p);
      hash.update(`${path.relative(PUBLIC_DIR, p)}:${st.size}:${Math.floor(st.mtimeMs)}
`);
    }
  };
  try { walk(PUBLIC_DIR); } catch { hash.update(String(Date.now())); }
  return hash.digest('hex').slice(0, 12);
}
export const BUILD_ID = buildId();

/** Find the IPv4 address of the ZeroTier virtual adapter ("ZeroTier One [...]" on Windows, "zt*" on Linux/macOS). */
export function detectZeroTierIPv4() {
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (!/zerotier|^zt/i.test(name)) continue;
    const v4 = addrs?.find((a) => a.family === 'IPv4' && !a.internal);
    if (v4) return v4.address;
  }
  return null;
}

// Everything Campfire writes (chat database, invite code, keys, uploads) is readable only by the
// account it runs as, not by the other programs and accounts on the machine.
process.umask(0o077);
fs.mkdirSync(DATA_DIR, { recursive: true });
if (process.platform !== 'win32') {
  try { fs.chmodSync(DATA_DIR, 0o700); } catch { /* not ours */ }
  for (const f of ['config.json', 'campfire.db', 'campfire.db-wal', 'campfire.db-shm']) {
    try { fs.chmodSync(path.join(DATA_DIR, f), 0o600); } catch { /* not there yet */ }
  }
}

// data/config.json holds persistent settings; it is created on first run.
const cfgPath = path.join(DATA_DIR, 'config.json');
let stored = {};
try { stored = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch { /* first run */ }
/** Change saved settings (e.g. the invite code) and write them back. */
export function setStored(patch) {
  Object.assign(stored, patch);
  fs.writeFileSync(cfgPath, JSON.stringify(stored, null, 2));
}
if (!stored.joinCode) {
  stored.joinCode = crypto.randomBytes(9).toString('base64url');
  stored.serverName ??= 'The Campfire';
  fs.writeFileSync(cfgPath, JSON.stringify(stored, null, 2));
}

const zt = detectZeroTierIPv4();

export const config = {
  port: Number(process.env.PORT || stored.port || 8443),
  // Default: bind ONLY to the ZeroTier interface, so the server is unreachable from other networks.
  host: process.env.HOST || stored.host || zt || '127.0.0.1',
  zeroTierIp: zt,
  /** This machine's home network address, to also answer there when ZeroTier is down (lan.js). Off unless set. */
  lanHost: process.env.LAN_HOST || stored.lanHost || null,
  /** The permanent invite code, or null when an admin has switched it off. */
  get joinCode() { return process.env.JOIN_CODE || (stored.joinCodeOff ? null : stored.joinCode); },
  serverName: process.env.SERVER_NAME || stored.serverName || 'The Campfire',
  maxUploadBytes: Number(process.env.MAX_UPLOAD_MB || stored.maxUploadMB || 2048) * 1024 * 1024,
  // Shared Files tab: plain folders on disk (point this at a big drive, e.g. /srv/media/campfire on a Pi).
  sharedDir: path.resolve(process.env.SHARED_DIR || stored.sharedDir || path.join(DATA_DIR, 'shared')),
  maxSharedBytes: Number(process.env.MAX_SHARED_MB || stored.maxSharedMB || 200 * 1024) * 1024 * 1024,
  configPath: cfgPath,
};
