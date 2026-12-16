const net = require('node:net');
const tls = require('node:tls');
const crypto = require('node:crypto');

/*
 * When ZeroTier is down but this PC is on the same home network as the server, go over that instead.
 * The page keeps its address (so the sign-in, the DM keys and the pinned certificate all still count):
 * only the route changes, by a proxy on this PC that carries the server's connections to its home
 * network address. That address is used only after the machine there has shown the pinned
 * certificate, so another network with a device on the same number is never mistaken for home.
 */
const PROBE_MS = 4000;
const BACK_MS = 60_000;  // how often to see if ZeroTier is back
const CALM_MS = 10_000;  // failures come in bursts: one check for all of them

/** Does the machine at ip:port hold the certificate we pinned? */
function probe(ip, port, pin) {
  return new Promise((resolve) => {
    let s;
    const done = (ok) => { clearTimeout(t); s?.destroy(); resolve(ok); };
    const t = setTimeout(() => done(false), PROBE_MS);
    // The certificate is checked against the pin right here, instead of against the public authorities.
    s = tls.connect({ host: ip, port, rejectUnauthorized: false }, () => {
      const raw = s.getPeerCertificate()?.raw;
      done(!!raw && `sha256/${crypto.createHash('sha256').update(raw).digest('base64')}` === pin);
    });
    s.on('error', () => done(false));
  });
}

const isHomeIp = (ip) => net.isIPv4(String(ip)) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);

/**
 * target(): { host, port, pin, lan } of the server (lan = its home network address), or null.
 * onChange('lan' | 'direct') is called after the route changed.
 */
function createFallback({ ses, target, onChange = () => {}, backMs = BACK_MS }) {
  let via = 'direct';
  let proxy = null;
  let checking = null;
  let last = 0;
  let timer = null;
  let good = 0;

  // Takes CONNECT for the server's own address only, and always leads to its home address.
  const startProxy = () => proxy ??= new Promise((resolve, reject) => {
    const http = require('node:http');
    const p = http.createServer((_req, res) => { res.statusCode = 403; res.end(); });
    p.on('connect', (req, sock, head) => {
      const t = target();
      sock.on('error', () => {});
      if (!t?.lan || req.url !== `${t.host}:${t.port}`) return sock.end('HTTP/1.1 403 Forbidden\r\n\r\n');
      const up = net.connect({ host: t.lan, port: t.port, noDelay: true }, () => {
        sock.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        if (head.length) up.write(head);
        sock.pipe(up).pipe(sock);
      });
      up.on('error', () => sock.destroy());
      up.on('close', () => sock.destroy());
      sock.on('close', () => up.destroy());
    });
    p.once('error', (e) => { proxy = null; reject(e); });
    p.listen(0, '127.0.0.1', () => resolve(p.address().port));
  });

  async function toLan(t) {
    const port = await startProxy();
    const pac = `function FindProxyForURL(url, host) { return host === ${JSON.stringify(t.host)} ? "PROXY 127.0.0.1:${port}" : "DIRECT"; }`;
    await ses.setProxy({ mode: 'pac_script', pacScript: `data:application/x-ns-proxy-autoconfig;base64,${Buffer.from(pac).toString('base64')}` });
    via = 'lan';
    good = 0;
    await ses.closeAllConnections(); // they were going nowhere: let the page notice at once
    clearInterval(timer);
    timer = setInterval(async () => {
      const now = target();
      if (!now) return toDirect();
      good = await probe(now.host, now.port, now.pin) ? good + 1 : 0;
      if (good >= 2 && via === 'lan') await toDirect();
    }, backMs);
    onChange(via);
  }
  // Connections already open over the home network stay until they end, so nothing is cut off.
  async function toDirect() {
    clearInterval(timer);
    await ses.setProxy({ mode: 'system' });
    via = 'direct';
    onChange(via);
  }

  /** Something couldn't reach the server. Resolves true if the route changed (so: try again now). */
  function check() {
    if (checking) return checking;
    if (via === 'lan' || Date.now() - last < CALM_MS) return Promise.resolve(false);
    checking = (async () => {
      const t = target();
      if (!t?.pin || !isHomeIp(t.lan) || t.lan === t.host) return false;
      if (await probe(t.host, t.port, t.pin)) return false; // it's there after all
      if (!await probe(t.lan, t.port, t.pin)) return false;
      await toLan(t);
      return true;
    })().catch(() => false).finally(() => { last = Date.now(); checking = null; });
    return checking;
  }

  return { check, reset: () => (via === 'lan' ? toDirect() : Promise.resolve()), via: () => via };
}

module.exports = { createFallback, isHomeIp, probe };
