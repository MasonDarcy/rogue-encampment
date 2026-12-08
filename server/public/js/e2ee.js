import { api } from './api.js';
import { state, call, displayName, emit } from './state.js';
import { h, toast } from './util.js';
import { openModal } from './ui.js';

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
const ECDSA = { name: 'ECDSA', namedCurve: 'P-256' };
const SIGN = { name: 'ECDSA', hash: 'SHA-256' };

/** The short code for a public key: first 16 hex digits of its SHA-256, in fours (matches the server's). */
export async function fingerprint(spkiB64) {
  const der = Uint8Array.from(atob(spkiB64), (c) => c.charCodeAt(0));
  const hex = [...new Uint8Array(await subtle.digest('SHA-256', der))].map((x) => x.toString(16).padStart(2, '0')).join('');
  return hex.slice(0, 16).toUpperCase().match(/.{4}/g).join(' ');
}

let current = null; // { userId, privateKey, publicKey, spki, fingerprint, kid }
let loading = null; // { userId, p }: one load at a time, so two callers can't each make a key

/** This device's key for this account, made on first use. */
export function deviceKey(userId) {
  if (current?.userId === userId) return Promise.resolve(current);
  if (loading?.userId === userId) return loading.p;
  const p = loadKey(userId).finally(() => { if (loading?.p === p) loading = null; });
  loading = { userId, p };
  return p;
}

async function loadKey(userId) {
  if (!subtle || !globalThis.indexedDB) throw new Error(`This browser can't keep encryption keys`);
  const id = `user:${userId}`;
  let rec = await tx('readonly', (s) => s.get(id));
  if (!rec?.privateKey) {
    const pair = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey', 'deriveBits']);
    const spki = b64(await subtle.exportKey('spki', pair.publicKey));
    rec = { privateKey: pair.privateKey, publicKey: pair.publicKey, spki, createdAt: Date.now() };
  }
  // The second key, for signing what this device sends (devices from before signing get one now).
  if (!rec.signPrivateKey) {
    const pair = await subtle.generateKey(ECDSA, false, ['sign', 'verify']);
    rec = { ...rec, signPrivateKey: pair.privateKey, signSpki: b64(await subtle.exportKey('spki', pair.publicKey)) };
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
    await api.post('/api/devices/key', { publicKey: k.spki, signKey: k.signSpki });
    return k;
  } catch (e) {
    console.warn('DM key:', e.message);
    return null;
  }
}

/** Forget every key this browser holds (on sign-out). */
export async function forgetDeviceKeys() {
  current = null;
  loading = null;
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
// What the sending device signs: the DM, the sender, the one-off key, the nonce and the
// ciphertext. (Not the list of locked copies: copies get added later for linked devices, and
// a wrong copy can't open the signed ciphertext anyway.)
const signed = (channelId, senderId, env) => enc.encode(`campfire-dm-sig/1/${channelId}/${senderId}/${env.eph}/${env.iv}/${env.ct}`);

// ---- who's in a DM, device by device ----
const dmKeyCache = new Map(); // channelId -> Promise<{ devices, history, missing }>
export function dmDevices(channelId, fresh = false) {
  if (fresh || !dmKeyCache.has(channelId)) {
    const p = call('dm:keys', { channelId });
    dmKeyCache.set(channelId, p);
    p.catch(() => dmKeyCache.delete(channelId));
  }
  return dmKeyCache.get(channelId);
}

/**
 * Did the sender's own device seal this? 'ok', 'old' (sent before messages were signed) or
 * 'bad' (not signed by a device of the sender's that this DM's safety code covers).
 */
async function checkSender(env, channelId, senderId) {
  if (!env.sig || !env.from) return 'old';
  const find = async (fresh) => (await dmDevices(channelId, fresh)).history.find((d) => d.kid === env.from);
  const dev = (await find(false)) ?? (await find(true));
  if (!dev || dev.userId !== senderId || (await fingerprint(dev.spki)).replace(/ /g, '') !== env.from) return 'bad';
  try {
    const pub = await subtle.importKey('spki', unb64(dev.sign), ECDSA, false, ['verify']);
    return (await subtle.verify(SIGN, pub, unb64(env.sig), signed(channelId, senderId, env))) ? 'ok' : 'bad';
  } catch { return 'bad'; }
}
const bound = (channelId, senderId) => enc.encode(`campfire-dm/1/${channelId}/${senderId}`);

async function lockKey(priv, pub, kid, usage) {
  const bits = await subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const hk = await subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: enc.encode(`campfire-dm-wrap/1/${kid}`) }, hk, { name: 'AES-GCM', length: 256 }, false, [usage]);
}

/**
 * Seal a message for everyone in a DM: its text, and for encrypted attachments each file's
 * name, type, size and key. Returns { envelope, missing: [userIds who have no device key] }.
 */
export async function seal(channelId, text, files = []) {
  const me = await deviceKey(state.me.id);
  const keyset = await call('dm:keys', { channelId });
  const { devices, missing } = keyset;
  dmKeyCache.set(channelId, Promise.resolve(keyset));
  // This device always gets a copy, even if its key hasn't reached the server yet.
  const targets = new Map([[me.kid, me.spki]]);
  for (const d of devices) {
    const kid = (await fingerprint(d.spki)).replace(/ /g, ''); // worked out here, not taken from the server
    targets.set(kid, d.spki);
  }
  const msgKey = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const raw = await subtle.exportKey('raw', msgKey);
  const iv = rand(12);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bound(channelId, state.me.id) }, msgKey, enc.encode(JSON.stringify(files.length ? { t: text, f: files } : { t: text })));
  const eph = await subtle.generateKey(ECDH, false, ['deriveBits']);
  const keys = {};
  for (const [kid, spki] of targets) {
    const pub = await subtle.importKey('spki', unb64(spki), ECDH, false, []);
    const wiv = rand(12);
    keys[kid] = { iv: b64(wiv), w: b64(await subtle.encrypt({ name: 'AES-GCM', iv: wiv }, await lockKey(eph.privateKey, pub, kid, 'encrypt'), raw)) };
  }
  const env = { v: 1, eph: b64(await subtle.exportKey('spki', eph.publicKey)), iv: b64(iv), ct: b64(ct), keys, from: me.kid };
  env.sig = b64(await subtle.sign(SIGN, me.signPrivateKey, signed(channelId, state.me.id, env)));
  return { envelope: env, missing: missing.filter((u) => u !== state.me.id) };
}

class Locked extends Error {
  constructor(why) { super(why); this.why = why; }
}

const opened = new Map(); // `${channelId}/${sender}/${iv}` -> Promise<{ t }>: each seal has its own random iv

/** This device's copy of a message's key, unlocked (raw bytes). */
async function unlockKey(env, me) {
  const slot = env?.keys?.[me.kid];
  if (!slot) throw new Locked('not-for-device');
  // A copy added later (for a linked device) carries its own one-off key.
  const eph = await subtle.importKey('spki', unb64(slot.e ?? env.eph), ECDH, false, []);
  return subtle.decrypt({ name: 'AES-GCM', iv: unb64(slot.iv) }, await lockKey(me.privateKey, eph, me.kid, 'decrypt'), unb64(slot.w));
}

async function open(env, channelId, senderId) {
  const me = await deviceKey(state.me.id);
  if (!env?.keys?.[me.kid]) throw new Locked('not-for-device');
  try {
    const raw = await unlockKey(env, me);
    const msgKey = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(env.iv), additionalData: bound(channelId, senderId) }, msgKey, unb64(env.ct));
    return { ...JSON.parse(dec.decode(pt)), from: await checkSender(env, channelId, senderId).catch(() => 'unknown') };
  } catch { throw new Locked('broken'); }
}
function openCached(env, channelId, senderId) {
  const k = `${channelId}/${senderId}/${env?.iv}`;
  if (!opened.has(k)) {
    const p = open(env, channelId, senderId);
    opened.set(k, p);
    p.catch(() => {}); // remembered as failed too, until this device is linked (see below)
  }
  return opened.get(k);
}

/**
 * Decrypt a message (and the message it replies to) in place: content becomes the text, and
 * `sealed` says how it went: 'ok', or 'not-for-device' / 'broken' (content stays '').
 */
export async function openMessage(m) {
  if (m?.e2e) {
    try {
      const p = await openCached(m.e2e, m.channelId, m.userId);
      m.content = String(p.t ?? '');
      m.files = Array.isArray(p.f) ? p.f : [];
      m.sealed = 'ok';
      m.signed = p.from; // 'ok' | 'old' | 'bad' | 'unknown' (couldn't check right now)
    } catch (e) { m.content = ''; m.files = []; m.sealed = e.why ?? 'broken'; }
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
export async function sendMessage({ channelId, content, attachmentIds, replyTo, files = [] }) {
  if (!isDmId(channelId)) return call('message:send', { channelId, content, attachmentIds, replyTo });
  const { envelope, missing } = await seal(channelId, content, files);
  warnMissing(missing);
  return call('message:send', { channelId, content: '', e2e: envelope, attachmentIds, replyTo });
}

/** Edit one of your messages; in a DM the new text is sealed again. */
export async function editMessage(m, content) {
  if (!isDmId(m.channelId)) return call('message:edit', { id: m.id, content });
  const { envelope, missing } = await seal(m.channelId, content, m.files ?? []); // the files' keys stay with it
  warnMissing(missing);
  return call('message:edit', { id: m.id, content: '', e2e: envelope });
}

// ---------------- safety codes ----------------
//
// Every device of everyone in a DM, signed-out ones too, boiled down to 30 digits. Two people
// who see the same code know their apps are locking messages to the same devices, so nobody
// (the Pi included) has slipped in a device of their own. It changes whenever someone adds one.

const formatKid = (kid) => kid.match(/.{4}/g).join(' ');
export { formatKid };

export async function safetyCode(channelId, fresh = false) {
  const keyset = await dmDevices(channelId, fresh);
  for (const d of keyset.history) if ((await fingerprint(d.spki)).replace(/ /g, '') !== d.kid) throw new Error('The server sent a device list that doesn’t add up');
  const lines = keyset.history.map((d) => `${d.userId}|${d.spki}|${d.sign}`).sort().join('\n');
  const hash = new DataView(await subtle.digest('SHA-256', enc.encode(`campfire-safety/1\n${lines}`)));
  const groups = [];
  for (let i = 0; i < 6; i++) groups.push(String(hash.getUint32(i * 4) % 100000).padStart(5, '0'));
  return { code: groups.join(' '), history: keyset.history };
}

const verifiedKey = (channelId) => `campfire.e2e.verified.${channelId}`;
const seenKey = (channelId) => `campfire.e2e.seen.${channelId}`;
export const verifiedCode = (channelId) => localStorage.getItem(verifiedKey(channelId));
export function setVerified(channelId, code) {
  if (code) localStorage.setItem(verifiedKey(channelId), code); else localStorage.removeItem(verifiedKey(channelId));
}
/** Devices added to a DM since you last looked (the first look just remembers them). */
export async function newDevices(channelId) {
  const { code, history } = await safetyCode(channelId, true);
  const stored = localStorage.getItem(seenKey(channelId));
  const myKid = current?.kid;
  if (stored === null) { localStorage.setItem(seenKey(channelId), JSON.stringify(history.map((d) => d.kid))); return { code, added: [] }; }
  const seen = new Set(JSON.parse(stored));
  return { code, added: history.filter((d) => !seen.has(d.kid) && d.kid !== myKid) };
}
export async function markDevicesSeen(channelId) {
  const { history } = await dmDevices(channelId);
  localStorage.setItem(seenKey(channelId), JSON.stringify(history.map((d) => d.kid)));
}

// ---------------- encrypted attachments ----------------
//
// A file sent in a DM is encrypted in the sender's app before it's uploaded, so the Pi only ever
// holds an anonymous blob named "encrypted". Its real name, type, size and key travel inside the
// sealed message. The file is cut into 1 MiB pieces, each sealed with AES-256-GCM under the
// file's own random key; each piece's nonce and additional data carry its position and whether
// it's the last, so pieces can't be dropped, reordered or cut short without it showing.

const CHUNK = 1 << 20;
const TAG = 16;

function chunkParams(baseIv, i, last) {
  const iv = new Uint8Array(baseIv);
  new DataView(iv.buffer).setUint32(8, new DataView(iv.buffer).getUint32(8) ^ i);
  return { name: 'AES-GCM', iv, additionalData: enc.encode(`campfire-file/1/${i}/${last ? 1 : 0}`) };
}

/** Encrypt a file. Returns { blob, meta: { name, mime, size, key, iv } } (meta goes in the sealed message). */
export async function encryptFile(file) {
  const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const baseIv = rand(12);
  const n = Math.max(1, Math.ceil(file.size / CHUNK));
  const parts = [];
  for (let i = 0; i < n; i++) {
    const plain = await file.slice(i * CHUNK, (i + 1) * CHUNK).arrayBuffer();
    parts.push(await subtle.encrypt(chunkParams(baseIv, i, i === n - 1), key, plain));
  }
  return {
    blob: new Blob(parts, { type: 'application/octet-stream' }),
    meta: { name: file.name || 'file', mime: file.type || 'application/octet-stream', size: file.size, key: b64(await subtle.exportKey('raw', key)), iv: b64(baseIv) },
  };
}

const fileCache = new Map(); // attachment id -> Promise<Blob>

/** Download and decrypt an encrypted attachment. Resolves to a Blob of the real file. */
export function decryptFile(id, meta) {
  if (!fileCache.has(id)) {
    const p = (async () => {
      const res = await fetch(`/files/${encodeURIComponent(id)}/encrypted?download`);
      if (!res.ok) throw new Error(`Couldn't fetch the file (${res.status})`);
      const data = new Uint8Array(await res.arrayBuffer());
      const key = await subtle.importKey('raw', unb64(meta.key), 'AES-GCM', false, ['decrypt']);
      const baseIv = unb64(meta.iv);
      const step = CHUNK + TAG;
      const n = Math.max(1, Math.ceil(data.length / step));
      const parts = [];
      for (let i = 0; i < n; i++) {
        try { parts.push(await subtle.decrypt(chunkParams(baseIv, i, i === n - 1), key, data.subarray(i * step, (i + 1) * step))); } catch { throw new Error('This file is damaged or was tampered with'); }
      }
      return new Blob(parts, { type: meta.mime || 'application/octet-stream' });
    })();
    fileCache.set(id, p);
    p.catch(() => fileCache.delete(id));
  }
  return fileCache.get(id);
}

// ---------------- linking a new device ----------------
//
// A device signed in after some DMs were sent can't open them. It asks your other devices; one
// of them shows its key code, you check it matches the code on the new device, and approve. The
// approving device then goes through your DM history and, for every message it can open, locks
// a copy of that message's key to the new device. Private keys never leave either device.

/** "Campfire desktop app on Windows", "Chrome on Mac", "Safari on iPhone"... from a browser's user agent. */
export function deviceName(ua = '') {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'unknown system';
  const app = /Electron/.test(ua) ? 'Campfire desktop app' : /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'A browser';
  return ua ? `${app} on ${os}` : 'A device (signed in before this list existed)';
}

/** Lock a copy of every message key this device holds to the requesting device. Returns how many. */
async function relockFor(req, onProgress = () => {}) {
  const me = await deviceKey(state.me.id);
  const kid = (await fingerprint(req.spki)).replace(/ /g, '');
  const pub = await subtle.importKey('spki', unb64(req.spki), ECDH, false, []);
  const eph = await subtle.generateKey(ECDH, false, ['deriveBits']);
  const e = b64(await subtle.exportKey('spki', eph.publicKey));
  const wrapKey = await lockKey(eph.privateKey, pub, kid, 'encrypt');
  let before = null;
  let total = 0;
  for (;;) {
    const { messages } = await call('e2e:history', { before });
    if (!messages.length) break;
    const items = [];
    for (const m of messages) {
      if (!m.e2e?.keys?.[me.kid] || m.e2e.keys[kid]) continue;
      try {
        const raw = await unlockKey(m.e2e, me);
        const iv = rand(12);
        items.push({ messageId: m.id, slot: { e, iv: b64(iv), w: b64(await subtle.encrypt({ name: 'AES-GCM', iv }, wrapKey, raw)) } });
      } catch { /* one this device can't open either */ }
    }
    if (items.length) total += (await call('e2e:add-keys', { id: req.id, items })).added;
    onProgress(total);
    before = messages[messages.length - 1].id;
    if (messages.length < 200) break;
  }
  await call('e2e:add-keys', { id: req.id, items: [], done: true, total });
  return total;
}

const codeEl = (fp) => h('div', { class: 'e2e-code' }, fp);
const requestModals = new Map(); // request id -> modal (on the approving device)
let waitingModal = null; // on the new device

function showRequest(req) {
  // A device asking again replaces its earlier request.
  for (const [id, m] of requestModals) if (id === req.id || m.spki === req.spki) m.close();
  const status = h('div', { class: 'hint' });
  const m = openModal({
    title: 'Let a new device read your DMs?',
    body: h('div', null,
      h('p', null, h('b', null, deviceName(req.ua)), req.ip ? ` (${req.ip})` : '', ' wants to read your older direct messages. Only approve it if it\'s yours and it shows this code:'),
      codeEl(req.fingerprint),
      h('p', { class: 'hint' }, 'If the codes don\'t match, or you didn\'t just sign in somewhere, choose "Not mine".'),
      status),
    actions: [
      { label: 'Not mine', kind: 'link', onClick: async () => {
        await call('e2e:link-decline', { id: req.id }).catch(() => {});
        toast('Turned down. If you didn\'t sign in there, sign that device out in Settings → My Account and change your password.', 'error');
      } },
      { label: 'Approve', kind: 'primary', onClick: async () => {
        try {
          status.textContent = 'Unlocking your messages for it…';
          const n = await relockFor(req, (k) => { status.textContent = `Unlocking your messages for it… ${k}`; });
          toast(`Done: ${n} message${n === 1 ? '' : 's'} unlocked for ${deviceName(req.ua)}`, 'success');
        } catch (err) { status.textContent = err.message; return false; }
      } },
    ],
    onClose: () => requestModals.delete(req.id),
  });
  m.spki = req.spki;
  requestModals.set(req.id, m);
}

/** On the new device: ask the others. */
export async function requestLink() {
  const r = await call('e2e:link-request');
  waitingModal?.close();
  waitingModal = openModal({
    title: 'Unlock older messages',
    body: h('div', null,
      h('p', null, `Open Campfire on another device where you're signed in (you have ${r.others} with a DM key). It will ask you to approve this one. Check that it shows this code:`),
      codeEl(r.fingerprint),
      h('p', { class: 'hint' }, 'Your other device locks a copy of each message\'s key for this one. Your private keys never leave either device.')),
    actions: [{ label: 'Close' }],
    onClose: () => { waitingModal = null; },
  });
}

/** Listen for link requests (on old devices) and their outcome (on the new one). */
export function initLinking(socket) {
  socket.on('e2e:link-request', (req) => showRequest(req));
  socket.on('e2e:link-closed', ({ id }) => requestModals.get(id)?.close());
  socket.on('e2e:link-declined', () => { waitingModal?.close(); toast('Your other device turned down the request.', 'error'); });
  socket.on('e2e:linked', ({ count }) => {
    waitingModal?.close();
    // Forget what failed to open, and load the messages again.
    for (const [k, p] of opened) p.catch(() => opened.delete(k));
    setTimeout(() => {
      for (const c of state.messages.values()) c.loaded = false;
      emit('e2e:unlocked');
    }, 0);
    toast(`Unlocked ${count} older message${count === 1 ? '' : 's'} on this device`, 'success');
  });
}
