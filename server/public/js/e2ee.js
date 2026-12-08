import { api } from './api.js';
import { state, call, displayName } from './state.js';
import { toast } from './util.js';

/**
 * End-to-end encrypted DMs: this device's key.
 *
 * Every signed-in device makes its own key pair (ECDH on P-256, with the browser's built-in
 * Web Crypto). The private half is created non-extractable and kept in this browser's
 * IndexedDB: page code can use it, but nothing can read it out, not even this app. The public
 * half goes to the server with the device's session, so other people's apps can lock DM
 * message keys to it. Signing out (here or from another device) deletes the key on this side.
 */

const DB = 'campfire-e2ee';
const STORE = 'keys';
const subtle = globalThis.crypto?.subtle;

function idb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx(mode, fn) {
  const db = await idb();
  try {
    return await new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req?.result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  } finally { db.close(); }
}

function b64(buf) {
  const a = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000));
  return btoa(s);
}
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const enc = new TextEncoder();
const dec = new TextDecoder();
const ECDH = { name: 'ECDH', namedCurve: 'P-256' };

/** The short code for a public key: first 16 hex digits of its SHA-256, in fours (matches the server's). */
export async function fingerprint(spkiB64) {
  const der = Uint8Array.from(atob(spkiB64), (c) => c.charCodeAt(0));
  const hex = [...new Uint8Array(await subtle.digest('SHA-256', der))].map((x) => x.toString(16).padStart(2, '0')).join('');
  return hex.slice(0, 16).toUpperCase().match(/.{4}/g).join(' ');
}

let current = null; // { userId, privateKey, publicKey, spki, fingerprint }

/** This device's key for this account, made on first use. */
export async function deviceKey(userId) {
  if (current?.userId === userId) return current;
  if (!subtle || !globalThis.indexedDB) throw new Error('This browser can\'t keep encryption keys');
  const id = `user:${userId}`;
  let rec = await tx('readonly', (s) => s.get(id));
  if (!rec?.privateKey) {
    const pair = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey', 'deriveBits']);
    const spki = b64(await subtle.exportKey('spki', pair.publicKey));
    rec = { privateKey: pair.privateKey, publicKey: pair.publicKey, spki, createdAt: Date.now() };
    await tx('readwrite', (s) => s.put(rec, id));
  }
  const fp = await fingerprint(rec.spki);
  current = { userId, ...rec, fingerprint: fp, kid: fp.replace(/ /g, '') };
  return current;
}

/** Make (if needed) and register this device's key. Safe to call on every start. */
export async function initDeviceKey(userId) {
  try {
    const k = await deviceKey(userId);
    await api.post('/api/devices/key', { publicKey: k.spki });
    return k;
  } catch (e) {
    console.warn('DM key:', e.message);
    return null;
  }
}

/** Forget every key this browser holds (on sign-out). */
export async function forgetDeviceKeys() {
  current = null;
  try { await tx('readwrite', (s) => s.clear()); } catch { /* nothing to forget */ }
}

export const myFingerprint = () => current?.fingerprint ?? null;

// ---------------- sealing and opening DMs ----------------
//
// A DM message is sealed like this:
//   1. a fresh random AES-256-GCM key encrypts { t: text }, bound (as additional data) to the
//      DM and the sender, so the server can't pass it off as sent elsewhere or by someone else;
//   2. that key is locked once per device of every member (the sender's own devices too): ECDH
//      between a one-off key pair and the device's public key, through HKDF, gives a key that
//      encrypts it. Only the device holding the matching private key can unlock its copy.
// The server stores the result and can't open any of it.

const isDmId = (channelId) => state.channels.get(channelId)?.type === 'dm';
const bound = (channelId, senderId) => enc.encode(`campfire-dm/1/${channelId}/${senderId}`);

async function lockKey(priv, pub, kid, usage) {
  const bits = await subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const hk = await subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: enc.encode(`campfire-dm-wrap/1/${kid}`) }, hk, { name: 'AES-GCM', length: 256 }, false, [usage]);
}

/** Seal text for everyone in a DM. Returns { envelope, missing: [userIds who have no device key] }. */
export async function seal(channelId, text) {
  const me = await deviceKey(state.me.id);
  const { devices, missing } = await call('dm:keys', { channelId });
  // This device always gets a copy, even if its key hasn't reached the server yet.
  const targets = new Map([[me.kid, me.spki]]);
  for (const d of devices) {
    const kid = (await fingerprint(d.spki)).replace(/ /g, ''); // worked out here, not taken from the server
    targets.set(kid, d.spki);
  }
  const msgKey = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const raw = await subtle.exportKey('raw', msgKey);
  const iv = rand(12);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bound(channelId, state.me.id) }, msgKey, enc.encode(JSON.stringify({ t: text })));
  const eph = await subtle.generateKey(ECDH, false, ['deriveBits']);
  const keys = {};
  for (const [kid, spki] of targets) {
    const pub = await subtle.importKey('spki', unb64(spki), ECDH, false, []);
    const wiv = rand(12);
    keys[kid] = { iv: b64(wiv), w: b64(await subtle.encrypt({ name: 'AES-GCM', iv: wiv }, await lockKey(eph.privateKey, pub, kid, 'encrypt'), raw)) };
  }
  return {
    envelope: { v: 1, eph: b64(await subtle.exportKey('spki', eph.publicKey)), iv: b64(iv), ct: b64(ct), keys },
    missing: missing.filter((u) => u !== state.me.id),
  };
}

class Locked extends Error {
  constructor(why) { super(why); this.why = why; }
}

const opened = new Map(); // `${channelId}/${sender}/${iv}` -> Promise<{ t }>: each seal has its own random iv

async function open(env, channelId, senderId) {
  const me = await deviceKey(state.me.id);
  const slot = env?.keys?.[me.kid];
  if (!slot) throw new Locked('not-for-device');
  try {
    const eph = await subtle.importKey('spki', unb64(env.eph), ECDH, false, []);
    const raw = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(slot.iv) }, await lockKey(me.privateKey, eph, me.kid, 'decrypt'), unb64(slot.w));
    const msgKey = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(env.iv), additionalData: bound(channelId, senderId) }, msgKey, unb64(env.ct));
    return JSON.parse(dec.decode(pt));
  } catch { throw new Locked('broken'); }
}
function openCached(env, channelId, senderId) {
  const k = `${channelId}/${senderId}/${env?.iv}`;
  if (!opened.has(k)) {
    const p = open(env, channelId, senderId);
    opened.set(k, p);
    p.catch(() => {}); // remembered as failed too (it can't succeed later on this device)
  }
  return opened.get(k);
}

/**
 * Decrypt a message (and the message it replies to) in place: content becomes the text, and
 * `sealed` says how it went: 'ok', or 'not-for-device' / 'broken' (content stays '').
 */
export async function openMessage(m) {
  if (m?.e2e) {
    try { m.content = String((await openCached(m.e2e, m.channelId, m.userId)).t ?? ''); m.sealed = 'ok'; } catch (e) { m.content = ''; m.sealed = e.why ?? 'broken'; }
  }
  if (m?.reply?.e2e) {
    try { m.reply.content = String((await openCached(m.reply.e2e, m.channelId, m.reply.userId)).t ?? '').slice(0, 200); } catch { m.reply.content = ''; m.reply.sealed = true; }
  }
  return m;
}
export const openMessages = (list) => Promise.all(list.map(openMessage));

function warnMissing(missing) {
  if (missing.length) toast(`${missing.map(displayName).join(', ')} ${missing.length === 1 ? 'hasn\'t' : 'haven\'t'} opened Campfire since DMs became encrypted, so they won't be able to read this.`, 'error');
}

/** Send a message; in a DM it's sealed first, and the server only ever gets the sealed form. */
export async function sendMessage({ channelId, content, attachmentIds, replyTo }) {
  if (!isDmId(channelId)) return call('message:send', { channelId, content, attachmentIds, replyTo });
  const { envelope, missing } = await seal(channelId, content);
  warnMissing(missing);
  return call('message:send', { channelId, content: '', e2e: envelope, attachmentIds, replyTo });
}

/** Edit one of your messages; in a DM the new text is sealed again. */
export async function editMessage(m, content) {
  if (!isDmId(m.channelId)) return call('message:edit', { id: m.id, content });
  const { envelope, missing } = await seal(m.channelId, content);
  warnMissing(missing);
  return call('message:edit', { id: m.id, content: '', e2e: envelope });
}
