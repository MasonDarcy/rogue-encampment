import { api } from './api.js';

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

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));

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
  current = { userId, ...rec, fingerprint: await fingerprint(rec.spki) };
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
