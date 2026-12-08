import crypto from 'node:crypto';
import { sql } from './db.js';
import { keyFingerprint, checkPublicKey } from './auth.js';
import { netlog, nameOf } from './netwatch.js';

/**
 * End-to-end encrypted DMs, server side. The server never sees DM text: it stores and passes
 * on a sealed envelope it can't open, made by the sender's app (public/js/e2ee.js):
 *
 *   { v: 1, eph, iv, ct, keys: { <device key id>: { iv, w } } }
 *
 * ct is the message (AES-256-GCM, bound to the DM and the sender); each entry in keys is that
 * message's key, locked to one device's public key. All the server can do is check the shape
 * and sizes, and tell apps which device keys the members of a DM have.
 */

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
const b64 = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max && B64.test(s);

/** One device's locked copy of a message key: { iv, w } and, when it was added later, its own one-off key e. */
function checkSlot(k) {
  if (!k || typeof k !== 'object' || !b64(k.iv, 24) || !b64(k.w, 100)) return null;
  if (k.e !== undefined && !b64(k.e, 200)) return null;
  return k.e ? { e: k.e, iv: k.iv, w: k.w } : { iv: k.iv, w: k.w };
}

/** A well-formed envelope (normalised to its JSON text), or null. */
export function checkEnvelope(e) {
  if (!e || typeof e !== 'object' || e.v !== 1) return null;
  if (!b64(e.eph, 200) || !b64(e.iv, 24) || !b64(e.ct, 24000)) return null;
  if (!e.keys || typeof e.keys !== 'object' || Array.isArray(e.keys)) return null;
  const ids = Object.keys(e.keys);
  if (!ids.length || ids.length > 64) return null;
  const keys = {};
  for (const id of ids) {
    const k = e.keys[id];
    const slot = checkSlot(k);
    if (!/^[0-9A-F]{16}$/.test(id) || !slot) return null;
    keys[id] = slot;
  }
  // Who sealed it: the sending device's key id and its signature (absent on messages sent
  // before signing arrived).
  if (e.from !== undefined && (typeof e.from !== 'string' || !/^[0-9A-F]{16}$/.test(e.from))) return null;
  if (e.sig !== undefined && !b64(e.sig, 200)) return null;
  return JSON.stringify({ v: 1, eph: e.eph, iv: e.iv, ct: e.ct, keys, ...(e.from ? { from: e.from, sig: e.sig } : {}) });
}

/**
 * A device registers its two public keys: one to lock message keys to (ECDH), one to check its
 * signatures (ECDSA). Both are kept for good. Returns an error message, or null.
 */
export function registerDevice(userId, spki, signSpki, ua) {
  const key = checkPublicKey(spki);
  const sign = checkPublicKey(signSpki);
  if (!key || !sign) return 'Bad key';
  const row = sql('SELECT user_id, sign FROM device_keys WHERE spki = ?').get(key);
  if (row) return row.user_id === userId && row.sign === sign ? null : 'That key belongs to another device';
  sql('INSERT INTO device_keys (kid, user_id, spki, sign, ua, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(keyFingerprint(key).replace(/ /g, ''), userId, key, sign, String(ua ?? '').slice(0, 300), Date.now());
  return null;
}

/**
 * The device keys of a DM's members.
 *   devices: the signed-in ones, which a sender locks the message key to;
 *   history: every device each member ever registered (signed out too), which signatures are
 *            checked against and the safety code is made from;
 *   missing: members with no signed-in device.
 * Only registered devices are listed, so every device a message can be locked to is in the
 * history, and so in the safety code.
 */
export function dmKeys(channelId) {
  const members = sql('SELECT user_id FROM dm_members WHERE channel_id = ?').all(channelId).map((r) => r.user_id);
  const history = sql('SELECT k.kid, k.user_id, k.spki, k.sign, k.ua, k.created_at FROM device_keys k JOIN dm_members d ON d.user_id = k.user_id WHERE d.channel_id = ? ORDER BY k.created_at').all(channelId);
  const active = new Set(sql('SELECT s.pubkey FROM sessions s JOIN dm_members d ON d.user_id = s.user_id WHERE d.channel_id = ? AND s.pubkey IS NOT NULL').all(channelId).map((r) => r.pubkey));
  const devices = history.filter((k) => active.has(k.spki)).map((k) => ({ userId: k.user_id, spki: k.spki }));
  return {
    devices,
    history: history.map((k) => ({ kid: k.kid, userId: k.user_id, spki: k.spki, sign: k.sign, ua: k.ua ?? '', createdAt: k.created_at, active: active.has(k.spki) })),
    missing: members.filter((u) => !devices.some((d) => d.userId === u)),
  };
}

// ---------------- linking a new device ----------------
//
// A device signed in after a DM was sent has no copy of its key. It can ask your other devices
// for one: the request goes to them with its key's code, you check the code matches on both
// screens and approve, and the approving device re-locks each message key it holds for the new
// device. Private keys never move, and the server can only add copies for the device that asked,
// in DMs you're in, on behalf of the same account.

const LINK_TTL = 30 * 60_000;
const kidOf = (spki) => keyFingerprint(spki).replace(/ /g, '');
const sessionsKey = (sid) => sql('SELECT pubkey, ua, ip FROM sessions WHERE token_hash = ?').get(sid);
/** id -> { userId, sid, spki, ua, ip, at } */
const pending = new Map();
const userErr = (msg) => Object.assign(new Error(msg), { expose: true });
const publicReq = (id, r) => ({ id, spki: r.spki, fingerprint: keyFingerprint(r.spki), ua: r.ua, ip: r.ip, at: r.at });
const live = (r) => r && Date.now() - r.at < LINK_TTL;

export function attachLinking(io, socket, on) {
  const userId = socket.data.userId;
  const sid = socket.data.sid;
  socket.join(`sid:${sid}`);
  const toMyOtherDevices = (event, payload) => {
    for (const s of io.sockets.sockets.values()) if (s.data.userId === userId && s.data.sid !== sid && sessionsKey(s.data.sid)?.pubkey) s.emit(event, payload);
  };

  // Requests from my other devices that are still waiting.
  if (sessionsKey(sid)?.pubkey) {
    for (const [id, r] of pending) if (r.userId === userId && r.sid !== sid && live(r)) socket.emit('e2e:link-request', publicReq(id, r));
  }

  on('e2e:link-request', () => {
    const s = sessionsKey(sid);
    if (!s?.pubkey) throw userErr('This device has no DM key yet: reload Campfire and try again');
    const others = sql('SELECT COUNT(*) AS n FROM sessions WHERE user_id = ? AND token_hash != ? AND pubkey IS NOT NULL').get(userId, sid).n;
    if (!others) throw userErr('None of your other signed-in devices has a DM key, so there\'s nothing that can unlock these messages');
    for (const [id, r] of pending) if (r.sid === sid || !live(r)) pending.delete(id);
    const id = crypto.randomBytes(8).toString('hex');
    const r = { userId, sid, spki: s.pubkey, ua: s.ua ?? '', ip: s.ip ?? '', at: Date.now() };
    pending.set(id, r);
    toMyOtherDevices('e2e:link-request', publicReq(id, r));
    netlog('device-link-ask', `${nameOf(userId)}'s device ${keyFingerprint(s.pubkey)} asked their other devices to unlock its older DMs`, { lvl: 'security', uid: userId, ips: [s.ip] });
    return { id, fingerprint: keyFingerprint(s.pubkey), others };
  });

  // My DMs' sealed messages, newest first, 200 at a time (for re-locking).
  on('e2e:history', ({ before }) => {
    const b = Number.isInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER;
    const rows = sql(`SELECT m.id, m.channel_id, m.user_id, m.e2e FROM messages m JOIN dm_members d ON d.channel_id = m.channel_id AND d.user_id = ?
      WHERE m.e2e IS NOT NULL AND m.id < ? ORDER BY m.id DESC LIMIT 200`).all(userId, b);
    return { messages: rows.map((r) => ({ id: r.id, channelId: r.channel_id, userId: r.user_id, e2e: JSON.parse(r.e2e) })) };
  });

  // The approving device adds the new device's copies; `done` finishes the request.
  on('e2e:add-keys', ({ id, items, done, total }) => {
    const r = pending.get(id);
    if (!live(r) || r.userId !== userId || r.sid === sid) throw userErr('That request has expired: ask again from the new device');
    if (!sessionsKey(sid)?.pubkey) throw userErr('This device has no DM key');
    const kid = kidOf(r.spki);
    let added = 0;
    for (const it of Array.isArray(items) ? items.slice(0, 200) : []) {
      const slot = checkSlot(it?.slot);
      if (!slot || !Number.isInteger(it.messageId)) continue;
      const m = sql('SELECT m.id, m.e2e FROM messages m JOIN dm_members d ON d.channel_id = m.channel_id AND d.user_id = ? WHERE m.id = ? AND m.e2e IS NOT NULL').get(userId, it.messageId);
      if (!m) continue;
      const env = JSON.parse(m.e2e);
      if (env.keys[kid] || Object.keys(env.keys).length >= 64) continue;
      env.keys[kid] = slot;
      sql('UPDATE messages SET e2e = ? WHERE id = ?').run(JSON.stringify(env), m.id);
      added++;
    }
    if (done) {
      pending.delete(id);
      const n = Number.isInteger(total) ? total : added;
      io.to(`sid:${r.sid}`).emit('e2e:linked', { count: n });
      toMyOtherDevices('e2e:link-closed', { id });
      netlog('device-link', `${nameOf(userId)} approved their device ${keyFingerprint(r.spki)}: ${n} older DM${n === 1 ? '' : 's'} unlocked for it`, { lvl: 'security', uid: userId });
    }
    return { added };
  });

  on('e2e:link-decline', ({ id }) => {
    const r = pending.get(id);
    if (!r || r.userId !== userId) return { ok: true };
    pending.delete(id);
    io.to(`sid:${r.sid}`).emit('e2e:link-declined');
    toMyOtherDevices('e2e:link-closed', { id });
    netlog('device-link-declined', `${nameOf(userId)} turned down a request from device ${keyFingerprint(r.spki)} to unlock their DMs`, { lvl: 'warn', uid: userId, ips: [r.ip] });
    return { ok: true };
  });
}
