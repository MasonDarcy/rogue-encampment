import { sql } from './db.js';
import { keyFingerprint } from './auth.js';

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
    if (!/^[0-9A-F]{16}$/.test(id) || !k || !b64(k.iv, 24) || !b64(k.w, 100)) return null;
    keys[id] = { iv: k.iv, w: k.w };
  }
  return JSON.stringify({ v: 1, eph: e.eph, iv: e.iv, ct: e.ct, keys });
}

/** Every DM key of every member of a DM: { devices: [{ userId, spki }], missing: [userIds with none] }. */
export function dmKeys(channelId) {
  const members = sql('SELECT user_id FROM dm_members WHERE channel_id = ?').all(channelId).map((r) => r.user_id);
  const devices = sql('SELECT s.user_id, s.pubkey FROM sessions s JOIN dm_members d ON d.user_id = s.user_id WHERE d.channel_id = ? AND s.pubkey IS NOT NULL').all(channelId)
    .map((r) => ({ userId: r.user_id, spki: r.pubkey, id: keyFingerprint(r.pubkey).replace(/ /g, '') }));
  return { devices, missing: members.filter((u) => !devices.some((d) => d.userId === u)) };
}
