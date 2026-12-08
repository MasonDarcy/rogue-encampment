import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import { sql } from './db.js';

const scrypt = (pw, salt, len) =>
  new Promise((resolve, reject) => crypto.scrypt(pw, salt, len, (e, k) => (e ? reject(e) : resolve(k))));

export async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

export async function verifyPassword(pw, stored) {
  const [alg, saltHex, keyHex] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const key = await scrypt(pw, Buffer.from(saltHex, 'hex'), 64);
  const expected = Buffer.from(keyHex, 'hex');
  return key.length === expected.length && crypto.timingSafeEqual(key, expected);
}

export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
/** A session's public id (for the devices list): a prefix of its hash, never the token. */
const sessionId = (h) => h.slice(0, 16);
/** A device unused this long is signed out. */
const IDLE_MS = 60 * 24 * 3600_000;
/** 'revoked' (hashes): realtime.js disconnects those sessions' live connections. */
export const sessionEvents = new EventEmitter();

export function createSession(userId, { ua = '', ip = '' } = {}) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  sql('INSERT INTO sessions (token_hash, user_id, created_at, last_seen, ua, ip) VALUES (?, ?, ?, ?, ?, ?)')
    .run(hashToken(token), userId, now, now, String(ua ?? '').slice(0, 300), String(ip ?? '').replace(/^::ffff:/, '').slice(0, 64));
  return token;
}

/** Someone's signed-in devices, newest use first; `current` marks the one asking. */
export function listSessions(userId, currentToken) {
  const cur = currentToken ? hashToken(currentToken) : null;
  return sql('SELECT * FROM sessions WHERE user_id = ? ORDER BY last_seen DESC').all(userId).map((s) => ({
    id: sessionId(s.token_hash), ua: s.ua ?? '', ip: s.ip ?? '', createdAt: s.created_at, lastSeen: s.last_seen, current: s.token_hash === cur,
    key: s.pubkey ? keyFingerprint(s.pubkey) : null,
  }));
}

// ---- device keys (end-to-end encrypted DMs) ----
// Each signed-in device makes its own key pair (ECDH P-256) in the app. The private half never
// leaves the device; the public half is kept here, with the session, so others can lock DM
// message keys to it. Signing a device out deletes its public key with the session.

/** A public key (SPKI, base64) as the short code people can compare: 16 hex digits in fours. */
export function keyFingerprint(spkiB64) {
  return crypto.createHash('sha256').update(Buffer.from(spkiB64, 'base64')).digest('hex').slice(0, 16).toUpperCase().match(/.{4}/g).join(' ');
}

/** Is this a P-256 public key in SPKI form (base64)? Returns it normalised, or null. */
export function checkPublicKey(spkiB64) {
  if (typeof spkiB64 !== 'string' || spkiB64.length > 200) return null;
  try {
    const der = Buffer.from(spkiB64, 'base64');
    const k = crypto.createPublicKey({ key: der, format: 'der', type: 'spki' });
    if (k.asymmetricKeyType !== 'ec' || k.asymmetricKeyDetails?.namedCurve !== 'prime256v1') return null;
    return der.toString('base64');
  } catch { return null; }
}

/** Attach a device's public key to its session. Returns 'same' | 'new' | 'changed' | null (bad key). */
export function setSessionKey(token, spkiB64) {
  const key = checkPublicKey(spkiB64);
  if (!key || !token) return null;
  const h = hashToken(token);
  const row = sql('SELECT pubkey FROM sessions WHERE token_hash = ?').get(h);
  if (!row) return null;
  if (row.pubkey === key) return 'same';
  sql('UPDATE sessions SET pubkey = ? WHERE token_hash = ?').run(key, h);
  return row.pubkey ? 'changed' : 'new';
}

/** Sign out one of someone's devices ({ id }) or all but the current one ({ keepToken }). */
export function revokeSessions(userId, { id = null, keepToken = null } = {}) {
  const keep = keepToken ? hashToken(keepToken) : '';
  const rows = sql('SELECT token_hash FROM sessions WHERE user_id = ?').all(userId)
    .filter((s) => s.token_hash !== keep && (!id || sessionId(s.token_hash) === id));
  for (const s of rows) sql('DELETE FROM sessions WHERE token_hash = ?').run(s.token_hash);
  if (rows.length) sessionEvents.emit('revoked', rows.map((s) => s.token_hash));
  return rows.length;
}

// Forget devices nobody has used in a long time.
const prune = () => sql('DELETE FROM sessions WHERE last_seen < ?').run(Date.now() - IDLE_MS);
prune();
setInterval(prune, 6 * 3600_000).unref();

export function destroySession(token) {
  if (token) sql('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export function userFromToken(token) {
  if (!token || typeof token !== 'string' || token.length > 100) return null;
  const h = hashToken(token);
  const row = sql('SELECT u.*, s.last_seen AS s_last_seen FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').get(h);
  if (!row) return null;
  if (Date.now() - row.s_last_seen > IDLE_MS) { sql('DELETE FROM sessions WHERE token_hash = ?').run(h); return null; }
  if (Date.now() - row.s_last_seen > 3600_000) sql('UPDATE sessions SET last_seen = ? WHERE token_hash = ?').run(Date.now(), h);
  return row;
}

export function parseCookies(header = '') {
  const out = {};
  for (const part of String(header).split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', `sid=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${60 * 60 * 24 * 365}`);
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'sid=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');
}

export function requireAuth(req, res, next) {
  const user = userFromToken(parseCookies(req.headers.cookie).sid);
  if (!user) return res.status(401).json({ error: 'Not logged in' });
  req.user = user;
  next();
}

// Simple brute-force protection for login/register.
const attempts = new Map();
export function rateLimited(ip) {
  const a = attempts.get(ip);
  return !!a && a.until > Date.now();
}
export function noteFailure(ip) {
  const a = attempts.get(ip) ?? { count: 0, until: 0 };
  a.count++;
  if (a.count >= 8) { a.until = Date.now() + 5 * 60_000; a.count = 0; }
  attempts.set(ip, a);
}
export function noteSuccess(ip) { attempts.delete(ip); }
