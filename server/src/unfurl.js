import dns from 'node:dns/promises';
import net from 'node:net';
import http from 'node:http';
import https from 'node:https';
import { requireAuth } from './auth.js';

/**
 * Link previews: the server fetches a pasted link's page and returns its title, description
 * and picture (Open Graph / Twitter tags), and proxies the picture. Done server-side because
 * the app's CSP blocks other sites' images, and so friends' own IPs never reach those sites.
 *
 * The danger is SSRF: a link to http://192.168.1.1/ or the ZeroTier network would make this
 * server poke at your own network. So: http(s) on normal ports only, every address the name
 * resolves to must be public, the connection is pinned to the vetted address (no DNS
 * rebinding), each redirect is checked again, and size and time are capped.
 */

const UA = 'Mozilla/5.0 (compatible; CampfireLinkPreview/1.0; +https://github.com/)';
const PORTS = new Set(['', '80', '443', '8080', '8443']);
const MAX_HTML = 768 * 1024;
const MAX_IMAGE = 6 * 1024 * 1024;
const TIMEOUT = 6000;

function isPublicIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
    if (a === 169 && b === 254) return false; // link-local (and cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 192 && b === 0) return false;
    if (a === 198 && (b === 18 || b === 19)) return false;
    if (a >= 224) return false; // multicast / reserved
    return true;
  }
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    if (v === '::' || v === '::1') return false;
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(v);
    if (mapped) return isPublicIp(mapped[1]);
    if (/^f[cd]/.test(v) || /^fe[89ab]/.test(v) || /^ff/.test(v)) return false; // ULA, link-local, multicast
    if (v.startsWith('64:ff9b:') || v.startsWith('2001:db8')) return false;
    return true;
  }
  return false;
}

class UnfurlError extends Error {}

async function vet(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new UnfurlError('bad url'); }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new UnfurlError('bad scheme');
  if (url.username || url.password || !PORTS.has(url.port)) throw new UnfurlError('bad url');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (/^(localhost|.*\.local|.*\.internal|.*\.lan|.*\.home)$/i.test(host)) throw new UnfurlError('private host');
  let addrs;
  if (net.isIP(host)) addrs = [{ address: host, family: net.isIP(host) }];
  else {
    try { addrs = await dns.lookup(host, { all: true, verbatim: true }); } catch { throw new UnfurlError('no such host'); }
  }
  if (!addrs.length || !addrs.every((a) => isPublicIp(a.address))) throw new UnfurlError('private address');
  return { url, address: addrs[0].address, family: addrs[0].family };
}

function requestOnce({ url, address, family }, accept, maxBytes) {
  return new Promise((resolve, reject) => {
    const lib = url.protocol === 'https:' ? https : http;
    const req = lib.request({
      host: url.hostname,
      servername: net.isIP(url.hostname) ? undefined : url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: 'GET',
      headers: { 'user-agent': UA, accept, 'accept-language': 'en;q=0.9,*;q=0.5' },
      // Connect to the address we checked, not whatever DNS says a moment later.
      lookup: (_h, opts, cb) => (opts?.all ? cb(null, [{ address, family }]) : cb(null, address, family)),
      timeout: TIMEOUT,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        resolve({ redirect: new URL(res.headers.location, url).href });
        return;
      }
      const chunks = [];
      let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size > maxBytes) { chunks.push(c.subarray(0, Math.max(0, c.length - (size - maxBytes)))); res.destroy(); return; }
        chunks.push(c);
      });
      const done = () => resolve({ status: res.statusCode, type: String(res.headers['content-type'] ?? ''), body: Buffer.concat(chunks), finalUrl: url.href, truncated: size > maxBytes });
      res.on('end', done);
      res.on('close', done);
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new UnfurlError('timeout')));
    req.on('error', reject);
    req.end();
  });
}

async function safeGet(raw, accept, maxBytes) {
  let target = raw;
  for (let hop = 0; hop < 4; hop++) {
    const v = await vet(target);
    const r = await requestOnce(v, accept, maxBytes);
    if (r.redirect) { target = r.redirect; continue; }
    return r;
  }
  throw new UnfurlError('too many redirects');
}

// ---------------- page info ----------------

const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const clean = (s, max) => (s ? decode(s).replace(/\s+/g, ' ').trim().slice(0, max) : '');

function parseHtml(html, pageUrl) {
  const head = html.slice(0, 300_000);
  const metas = {};
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const attr = (n) => new RegExp(`\\b${n}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
    const key = (attr('property') ?? attr('name'))?.slice(2).find((x) => x !== undefined)?.toLowerCase();
    const val = attr('content')?.slice(2).find((x) => x !== undefined);
    if (key && val !== undefined && !(key in metas)) metas[key] = val;
  }
  const title = clean(metas['og:title'] ?? metas['twitter:title'] ?? /<title[^>]*>([^<]*)<\/title>/i.exec(head)?.[1], 200);
  const description = clean(metas['og:description'] ?? metas['twitter:description'] ?? metas.description, 400);
  let image = metas['og:image:secure_url'] ?? metas['og:image'] ?? metas['og:image:url'] ?? metas['twitter:image'] ?? metas['twitter:image:src'];
  try { image = image ? new URL(decode(image), pageUrl).href : null; } catch { image = null; }
  if (image && !/^https?:/.test(image)) image = null;
  const site = clean(metas['og:site_name'], 80) || new URL(pageUrl).hostname.replace(/^www\./, '');
  const color = /^#[0-9a-f]{3,8}$/i.test(metas['theme-color'] ?? '') ? metas['theme-color'] : null;
  const large = (metas['twitter:card'] ?? '') === 'summary_large_image' || /^(video|photo)/.test(metas['og:type'] ?? '');
  return { title, description, image, site, color, large };
}

const cache = new Map(); // url -> { at, data }
const remember = (url, data, ttl) => {
  cache.set(url, { at: Date.now(), ttl, data });
  if (cache.size > 800) cache.delete(cache.keys().next().value);
};

async function unfurl(raw) {
  const hit = cache.get(raw);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.data;
  let data = null;
  try {
    const r = await safeGet(raw, 'text/html,application/xhtml+xml;q=0.9,image/*;q=0.8,*/*;q=0.5', MAX_HTML);
    if (r.status >= 200 && r.status < 300) {
      if (/^image\/(png|jpe?g|gif|webp|avif)/i.test(r.type)) {
        data = { url: raw, site: new URL(r.finalUrl).hostname.replace(/^www\./, ''), title: '', description: '', image: r.finalUrl, large: true, color: null };
      } else if (/html/i.test(r.type)) {
        const p = parseHtml(r.body.toString('utf8'), r.finalUrl);
        if (p.title || p.description || p.image) data = { url: raw, ...p };
      }
    }
  } catch { /* no preview */ }
  if (data?.image) data.image = `/api/unfurl/img?u=${encodeURIComponent(data.image)}`;
  remember(raw, data, data ? 6 * 3600_000 : 20 * 60_000);
  return data;
}

export function unfurlRoutes(app) {
  app.get('/api/unfurl', requireAuth, async (req, res) => {
    const url = String(req.query.url ?? '');
    if (url.length > 2000) return res.json({ preview: null });
    res.set('cache-control', 'private, max-age=3600');
    res.json({ preview: await unfurl(url) });
  });

  app.get('/api/unfurl/img', requireAuth, async (req, res) => {
    const url = String(req.query.u ?? '');
    try {
      const r = await safeGet(url, 'image/avif,image/webp,image/png,image/jpeg,image/gif;q=0.9', MAX_IMAGE);
      const type = /^image\/(png|jpe?g|gif|webp|avif)/i.exec(r.type)?.[0];
      if (r.status !== 200 || !type || r.truncated) return res.status(404).end();
      res.set({
        'content-type': type,
        'cache-control': 'private, max-age=86400',
        'content-security-policy': "sandbox; default-src 'none'",
        'x-content-type-options': 'nosniff',
      });
      res.end(r.body);
    } catch {
      res.status(404).end();
    }
  });
}

export const _test = { isPublicIp, vet, parseHtml };
