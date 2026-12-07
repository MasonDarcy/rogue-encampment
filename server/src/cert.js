import fs from 'node:fs';
import tls from 'node:tls';
import path from 'node:path';
import crypto from 'node:crypto';
import selfsigned from 'selfsigned';
import { DATA_DIR } from './config.js';

/**
 * Loads data/cert.pem + data/key.pem, generating a self-signed certificate on first run.
 * HTTPS is required because browsers only allow microphone/camera/screen capture in secure contexts.
 * Drop in your own cert/key files to replace it.
 */
export function loadOrCreateCert(ips) {
  const certPath = path.join(DATA_DIR, 'cert.pem');
  const keyPath = path.join(DATA_DIR, 'key.pem');
  if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
    const altNames = [{ type: 2, value: 'localhost' }, { type: 7, ip: '127.0.0.1' }];
    for (const ip of ips) if (ip && ip !== '127.0.0.1' && ip !== '0.0.0.0') altNames.push({ type: 7, ip });
    const pems = selfsigned.generate([{ name: 'commonName', value: 'Campfire' }], {
      days: 3650,
      keySize: 2048,
      algorithm: 'sha256',
      extensions: [
        { name: 'basicConstraints', cA: false },
        { name: 'keyUsage', digitalSignature: true, keyEncipherment: true },
        { name: 'extKeyUsage', serverAuth: true },
        { name: 'subjectAltName', altNames },
      ],
    });
    fs.writeFileSync(certPath, pems.cert);
    fs.writeFileSync(keyPath, pems.private, { mode: 0o600 });
  }
  const cert = fs.readFileSync(certPath, 'utf8');
  const key = fs.readFileSync(keyPath, 'utf8');
  const x509 = new crypto.X509Certificate(cert);
  // Same format Electron/Chromium uses for Certificate.fingerprint, so friends can compare it.
  const fingerprint = 'sha256/' + crypto.createHash('sha256').update(x509.raw).digest('base64');
  return { cert, key, fingerprint };
}

/**
 * The phone certificate: a real one (Let's Encrypt, via acme.sh) for a domain name that points
 * at this server's ZeroTier address, in data/phone/fullchain.pem + key.pem. Optional. Re-read
 * when the files change (acme.sh renews every ~60 days), so renewals need no restart.
 *   contextFor(servername) -> a TLS context for the names on that certificate, else undefined
 *   (the default, self-signed certificate)
 */
export function watchPhoneCert() {
  const dir = path.join(DATA_DIR, 'phone');
  const certPath = path.join(dir, 'fullchain.pem');
  const keyPath = path.join(dir, 'key.pem');
  const state = { names: [], ctx: null, mtime: 0 };
  const load = () => {
    let st;
    try { st = fs.statSync(certPath); } catch { if (state.ctx) console.log('Phone certificate removed'); state.ctx = null; state.names = []; return; }
    if (st.mtimeMs === state.mtime) return;
    try {
      const cert = fs.readFileSync(certPath, 'utf8');
      const key = fs.readFileSync(keyPath, 'utf8');
      const x509 = new crypto.X509Certificate(cert);
      state.names = (x509.subjectAltName ?? '').split(',').map((s) => s.trim()).filter((s) => s.startsWith('DNS:')).map((s) => s.slice(4).toLowerCase());
      state.ctx = tls.createSecureContext({ cert, key });
      state.mtime = st.mtimeMs;
      console.log(`Phone certificate loaded for ${state.names.join(', ')} (valid until ${x509.validTo})`);
    } catch (e) {
      console.error('Phone certificate could not be loaded:', e.message);
    }
  };
  load();
  setInterval(load, 10 * 60_000).unref();
  return {
    get names() { return state.names; },
    contextFor: (name) => (name && state.ctx && state.names.includes(String(name).toLowerCase()) ? state.ctx : undefined),
  };
}
