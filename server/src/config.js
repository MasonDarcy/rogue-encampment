import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const PUBLIC_DIR = path.join(ROOT, 'public');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/** Find the IPv4 address of the ZeroTier virtual adapter ("ZeroTier One [...]" on Windows, "zt*" on Linux/macOS). */
export function detectZeroTierIPv4() {
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (!/zerotier|^zt/i.test(name)) continue;
    const v4 = addrs?.find((a) => a.family === 'IPv4' && !a.internal);
    if (v4) return v4.address;
  }
  return null;
}

// data/config.json holds persistent settings; it is created on first run.
const cfgPath = path.join(DATA_DIR, 'config.json');
let stored = {};
try { stored = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch { /* first run */ }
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
  joinCode: process.env.JOIN_CODE || stored.joinCode,
  serverName: process.env.SERVER_NAME || stored.serverName || 'The Campfire',
  maxUploadBytes: Number(process.env.MAX_UPLOAD_MB || stored.maxUploadMB || 2048) * 1024 * 1024,
  // Shared Files tab: plain folders on disk (point this at a big drive, e.g. /srv/media/campfire on a Pi).
  sharedDir: path.resolve(process.env.SHARED_DIR || stored.sharedDir || path.join(DATA_DIR, 'shared')),
  maxSharedBytes: Number(process.env.MAX_SHARED_MB || stored.maxSharedMB || 200 * 1024) * 1024 * 1024,
  configPath: cfgPath,
};
