import crypto from 'node:crypto';
import { config, setStored } from './config.js';
import { sql } from './db.js';
import { requireAuth, parseCookies, listSessions, revokeSessions, setSessionKey, keyFingerprint } from './auth.js';
import { netlog, nameOf } from './netwatch.js';
import { registerDevice } from './e2e.js';

/**
 * Account security: your signed-in devices, and (for admins) who may join.
 *
 * Joining needs either the server's permanent invite code (which an admin can change or switch
 * off) or a single-use invite an admin made, valid for 7 days. Invites are stored hashed: the
 * code is shown once, to the admin who made it.
 */

const INVITE_DAYS = 7;
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const fail = (res, code, error) => res.status(code).json({ error });
const requireAdmin = (req, res, next) => (req.user?.is_admin ? next() : fail(res, 403, 'Only admins can do that'));

/** A single-use invite this code belongs to, if it's still good. */
export function findInvite(code) {
  if (typeof code !== 'string' || code.length < 6 || code.length > 40) return null;
  return sql('SELECT * FROM invites WHERE code_hash = ? AND used_by IS NULL AND expires_at > ?').get(hash(code), Date.now()) ?? null;
}
export function useInvite(invite, userId) {
  sql('UPDATE invites SET used_by = ?, used_at = ? WHERE code_hash = ?').run(userId, Date.now(), invite.code_hash);
}

const publicInvite = (r) => ({ id: r.code_hash.slice(0, 12), hint: r.hint, createdBy: r.created_by, createdAt: r.created_at, expiresAt: r.expires_at, usedBy: r.used_by, usedAt: r.used_at });

export function accountRoutes(app) {
  // ---- your devices ----
  app.get('/api/sessions', requireAuth, (req, res) => {
    res.json({ sessions: listSessions(req.user.id, parseCookies(req.headers.cookie).sid) });
  });
  app.post('/api/sessions/revoke', requireAuth, (req, res) => {
    const { id, others } = req.body ?? {};
    const keepToken = parseCookies(req.headers.cookie).sid;
    if (!others && (typeof id !== 'string' || !/^[0-9a-f]{16}$/.test(id))) return fail(res, 400, 'Bad device');
    const n = revokeSessions(req.user.id, others ? { keepToken } : { id, keepToken });
    if (n) netlog('session-revoke', `${req.user.display_name} signed ${others ? `out ${n} other device${n === 1 ? '' : 's'}` : 'out a device'}`, { lvl: 'security', uid: req.user.id, ips: [req.socket.remoteAddress] });
    res.json({ ok: true, revoked: n });
  });

  // A device registers the public half of its DM key (sent on every start; logged when new).
  app.post('/api/devices/key', requireAuth, (req, res) => {
    const bad = registerDevice(req.user.id, req.body?.publicKey, req.body?.signKey, req.headers['user-agent']);
    if (bad) return fail(res, 400, bad);
    const r = setSessionKey(parseCookies(req.headers.cookie).sid, req.body?.publicKey);
    if (!r) return fail(res, 400, 'Bad key');
    const fp = keyFingerprint(req.body.publicKey);
    if (r !== 'same') netlog(r === 'new' ? 'device-key' : 'device-key-changed', `${req.user.display_name}'s device ${r === 'new' ? 'made its' : 'replaced its'} DM encryption key (${fp})`, { lvl: 'security', uid: req.user.id, ips: [req.socket.remoteAddress] });
    res.json({ ok: true, fingerprint: fp });
  });

  // ---- who may join (admins) ----
  app.get('/api/admin/invites', requireAuth, requireAdmin, (_req, res) => {
    const rows = sql('SELECT * FROM invites WHERE expires_at > ? OR used_at > ? ORDER BY created_at DESC LIMIT 50').all(Date.now(), Date.now() - 30 * 864e5);
    res.json({ joinCode: config.joinCode, fromEnv: !!process.env.JOIN_CODE, invites: rows.map(publicInvite) });
  });
  app.post('/api/admin/invites', requireAuth, requireAdmin, (req, res) => {
    const code = crypto.randomBytes(6).toString('base64url');
    const now = Date.now();
    sql('INSERT INTO invites (code_hash, hint, created_by, created_at, expires_at) VALUES (?, ?, ?, ?, ?)').run(hash(code), code.slice(0, 3), req.user.id, now, now + INVITE_DAYS * 864e5);
    netlog('invite-new', `${req.user.display_name} made a single-use invite (good for ${INVITE_DAYS} days)`, { lvl: 'security', uid: req.user.id });
    res.json({ code, expiresAt: now + INVITE_DAYS * 864e5 });
  });
  app.post('/api/admin/invites/revoke', requireAuth, requireAdmin, (req, res) => {
    const id = req.body?.id;
    if (typeof id !== 'string' || !/^[0-9a-f]{12}$/.test(id)) return fail(res, 400, 'Bad invite');
    const r = sql('DELETE FROM invites WHERE substr(code_hash, 1, 12) = ? AND used_by IS NULL').run(id);
    if (r.changes) netlog('invite-revoke', `${req.user.display_name} cancelled an unused invite`, { lvl: 'security', uid: req.user.id });
    res.json({ ok: true });
  });
  app.post('/api/admin/joincode', requireAuth, requireAdmin, (req, res) => {
    if (process.env.JOIN_CODE) return fail(res, 400, 'The invite code is set by the server\'s JOIN_CODE setting');
    const action = req.body?.action;
    if (action === 'rotate') setStored({ joinCode: crypto.randomBytes(9).toString('base64url'), joinCodeOff: false });
    else if (action === 'off') setStored({ joinCodeOff: true });
    else return fail(res, 400, 'Bad action');
    netlog('joincode', action === 'off' ? `${req.user.display_name} switched off the permanent invite code: joining now needs a single-use invite` : `${req.user.display_name} changed the permanent invite code`, { lvl: 'security', uid: req.user.id });
    res.json({ joinCode: config.joinCode });
  });
}

export { nameOf };
