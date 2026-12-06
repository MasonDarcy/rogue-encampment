import fs from 'node:fs';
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
