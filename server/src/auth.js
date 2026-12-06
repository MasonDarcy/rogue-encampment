import crypto from 'node:crypto';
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

const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  sql('INSERT INTO sessions (token_hash, user_id, created_at, last_seen) VALUES (?, ?, ?, ?)').run(hashToken(token), userId, now, now);
  return token;
}

export function destroySession(token) {
  if (token) sql('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export function userFromToken(token) {
  if (!token || typeof token !== 'string' || token.length > 100) return null;
  const h = hashToken(token);
  const row = sql('SELECT u.*, s.last_seen AS s_last_seen FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').get(h);
  if (!row) return null;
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
