import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import crypto from 'node:crypto';
import express from 'express';
import { spawn } from 'node:child_process';
import { config, DATA_DIR } from './config.js';
import { sql } from './db.js';
import { requireAuth, userFromToken, parseCookies } from './auth.js';

/**
 * Pokémon Showdown, self-hosted (https://github.com/smogon/pokemon-showdown, MIT; client AGPL-3.0).
 *
 *  - The battle server runs as a child process on 127.0.0.1 only (showdown/server).
 *  - Campfire forwards its socket (/showdown/*) for logged-in Campfire users, so friends reach it
 *    through Campfire's own HTTPS address: no new port, certificate or firewall rule.
 *  - Campfire is its login server: it signs a login for your Campfire name with its own key,
 *    which the battle server trusts, so you arrive already signed in and nobody can take
 *    someone else's name.
 *  - The official client (showdown/client, built) is served at /ps/. Sprites, sounds and the
 *    odd data file it doesn't ship are fetched from play.pokemonshowdown.com by the server and
 *    cached on disk, so friends' browsers only ever talk to Campfire.
 *
 * Setup: see showdown/README-campfire.md.
 */

const ROOT = path.resolve(import.meta.dirname, '..', '..', 'showdown');
const SERVER_DIR = path.join(ROOT, 'server');
const CLIENT_DIR = path.join(ROOT, 'client', 'play.pokemonshowdown.com');
const ASSET_CACHE = path.join(DATA_DIR, 'showdown-cache');
const PS_PORT = Number(process.env.SHOWDOWN_PORT) || (config.port === 8443 ? 8000 : config.port + 1);
const SERVER_ID = 'campfire';

export const showdownAvailable = () => fs.existsSync(path.join(SERVER_DIR, 'dist', 'server')) && fs.existsSync(path.join(CLIENT_DIR, 'js', 'oldclient', 'client.js'));

/** toID as Showdown does it: lowercase letters and digits only. */
const toID = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// ---------------- the login key ----------------

function loginKey() {
  const priv = path.join(ROOT, 'campfire-login-key.pem');
  const pub = path.join(ROOT, 'campfire-login-key.pub.pem');
  if (!fs.existsSync(priv) || !fs.existsSync(pub)) {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    fs.writeFileSync(priv, privateKey, { mode: 0o600 });
    fs.writeFileSync(pub, publicKey);
  }
  return { privateKey: fs.readFileSync(priv, 'utf8'), publicKey: fs.readFileSync(pub, 'utf8') };
}

// ---------------- the battle server process ----------------

function writeServerConfig(publicKey) {
  const base = fs.readFileSync(path.join(SERVER_DIR, 'config', 'config-example.js'), 'utf8');
  const overrides = `

// ---------------- Campfire overrides (written by Campfire on every start) ----------------
exports.bindaddress = '127.0.0.1'; // only Campfire's proxy can reach it
exports.loginserver = 'http://127.0.0.1:9/'; // logins are signed by Campfire instead
exports.loginserverkeyalgo = 'RSA-SHA256';
exports.loginserverpublickeyid = 1;
exports.loginserverpublickey = ${JSON.stringify(publicKey)};
exports.legalhosts = ['${SERVER_ID}'];
exports.noguestsecurity = false;
exports.backdoor = false; // no outside sysop access
exports.consoleips = [];
exports.repl = false;
exports.proxyip = ['127.0.0.1']; // see real (ZeroTier) addresses via X-Forwarded-For
exports.reportjoins = false;
exports.crashguardemail = null;
exports.routes = { root: 'pokemonshowdown.com', client: 'play.pokemonshowdown.com', dex: 'dex.pokemonshowdown.com', replays: 'replay.pokemonshowdown.com' };
`;
  fs.writeFileSync(path.join(SERVER_DIR, 'config', 'config.js'), base + overrides);
  // Campfire admins are Showdown admins (~); everyone else signs in as a regular user.
  const admins = sql('SELECT username, display_name FROM users WHERE is_admin = 1').all();
  const lines = admins.flatMap((u) => [...new Set([toID(u.display_name), toID(u.username)])].filter(Boolean).map((id) => `${id},~`));
  fs.writeFileSync(path.join(SERVER_DIR, 'config', 'usergroups.csv'), lines.join('\n') + (lines.length ? '\n' : ''));
}

let child = null;
let stopping = false;
function startServer() {
  if (stopping) return;
  child = spawn(process.execPath, ['pokemon-showdown', 'start', '--skip-build', String(PS_PORT)], { cwd: SERVER_DIR, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const log = (d) => { for (const l of String(d).split('\n')) if (l.trim()) console.log(`[showdown] ${l}`); };
  child.stdout.on('data', log);
  child.stderr.on('data', log);
  const started = Date.now();
  child.on('exit', (code) => {
    child = null;
    if (stopping) return;
    // Crashed: try again, slower if it keeps happening.
    const wait = Date.now() - started < 30000 ? 15000 : 2000;
    console.log(`[showdown] exited (${code}); restarting in ${wait / 1000}s`);
    setTimeout(startServer, wait);
  });
}
const stopServer = () => { stopping = true; try { child?.kill(); } catch { /* gone */ } };
process.on('exit', stopServer);
process.on('SIGINT', stopServer);
process.on('SIGTERM', stopServer);

// ---------------- routes ----------------

const ASSET_RE = /^\/(sprites|audio|fx|data|js|style|images|cries|config|caches|trainers)\/[\w\-./%+]+\.(png|gif|jpg|jpeg|webp|svg|mp3|wav|ogg|js|json|css|ttf|woff2?)$/i;
const PROXY_DIRS = /^\/(sprites|audio|fx|cries|trainers|data\/pokedex-mini|data\/pokedex-mini-bw)/i;

/** Fetch a missing client asset from play.pokemonshowdown.com, caching it on disk. */
function remoteAsset(rel) {
  return new Promise((resolve) => {
    const cached = path.join(ASSET_CACHE, rel);
    if (fs.existsSync(cached)) return resolve(cached);
    const req = https.get(`https://play.pokemonshowdown.com${rel}`, { headers: { 'user-agent': 'Campfire (self-hosted Showdown client)' }, timeout: 10000 }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return resolve(null); }
      fs.mkdirSync(path.dirname(cached), { recursive: true });
      const tmp = `${cached}.${process.pid}.tmp`;
      const out = fs.createWriteStream(tmp);
      res.pipe(out);
      out.on('finish', () => { fs.rename(tmp, cached, () => resolve(cached)); });
      out.on('error', () => resolve(null));
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(null));
  });
}

function clientPage() {
  // The official test-client page, pointed at Campfire: our config, local data, and the key that
  // makes it talk to the login server directly instead of asking you to click through.
  let html = fs.readFileSync(path.join(CLIENT_DIR, 'testclient-old.html'), 'utf8');
  html = html.replace(/<script src="https:\/\/play\.pokemonshowdown\.com\/config\/config\.js"><\/script>/, '<script src="config/config.js"></script><script src="campfire-config.js"></script>');
  html = html.replace("scriptEl.src = src.replace(/.*\\/(data|js)\\//g, 'https://play.pokemonshowdown.com/$1/');", 'scriptEl.src = src;');
  html = html.replace(/<script src="\.\.\/config\/testclient-key\.js"><\/script>/, '');
  html = html.replace('<title>Showdown!</title>', '<title>Pokémon Showdown · Campfire</title>');
  // Campfire's skin: a calmer look and a tidier main menu (server/public/ps-skin).
  html = html.replace('</head>', '<link rel="stylesheet" href="/ps-skin/campfire.css" />\n</head>');
  html = html.replace('</body>', '<script src="/ps-skin/campfire.js"></script>\n</body>');
  html = html.replace(/<div class="newsentry"><h4>Test client<\/h4>[\s\S]*?<\/div>/, "<div class=\"newsentry\"><h4>Welcome to Campfire's Showdown</h4><p>This is your group's own private server. You're signed in as your Campfire name, and your teams are saved on this computer.</p><p>Click <strong>Battle!</strong> for a random opponent, or use <strong>Find a user</strong> to challenge a friend.</p></div>");
  return html;
}

const PS_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "connect-src 'self' wss: https:",
  "frame-src 'self' data:",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

export function showdownRoutes(app) {
  if (!showdownAvailable()) {
    app.get('/ps/*', (_req, res) => res.status(503).send('Pokémon Showdown is not installed on this server. See showdown/README-campfire.md.'));
    return;
  }
  const { privateKey, publicKey } = loginKey();
  writeServerConfig(publicKey);
  startServer();

  // The login server. Only ever signs your own Campfire name.
  const myNames = (u) => [...new Set([u.display_name, u.username])].filter((n) => toID(n));
  const sign = (u, challstr, userid) => {
    // challstr is "keyid|challenge" (newer clients append more fields after it): sign the challenge.
    const parts = String(challstr ?? '').split('|');
    const challenge = (parts.length > 1 ? parts[1] : parts[0]).replace(/[^0-9a-f]/gi, '');
    const data = `${challenge},${userid},2,${Math.floor(Date.now() / 1000)},${SERVER_ID}`;
    const sig = crypto.createSign('RSA-SHA256').update(data).sign(privateKey, 'hex');
    return `${data};${sig}`;
  };
  const action = (req, res) => {
    res.set('content-type', 'text/plain; charset=utf-8');
    const u = req.user;
    const first = (v) => (Array.isArray(v) ? v[0] : v);
    const act = String(first(req.body.act ?? req.query.act) ?? '');
    const challstr = String(req.body.challstr ?? '');
    if (act === 'upkeep') {
      const name = myNames(u)[0].replace(/[|,;]+/g, '').slice(0, 18);
      return res.send(`]${JSON.stringify({ loggedin: true, username: name, assertion: sign(u, challstr, toID(name)) })}`);
    }
    if (act === 'getassertion') {
      const userid = toID(req.body.userid);
      if (!myNames(u).some((n) => toID(n) === userid)) {
        return res.send(`;;On Campfire's Showdown you play as your Campfire name (${myNames(u).join(' or ')}).`);
      }
      return res.send(sign(u, challstr, userid));
    }
    if (act === 'logout') return res.send(']{"actionsuccess":true}');
    // Teams live in each person's browser here (no Showdown account to upload them to).
    if (act === 'getteams') return res.send(']{"teams":[]}');
    return res.send(']{"actionerror":"That isn\'t available on Campfire\'s Showdown."}');
  };
  app.post('/ps/~~campfire/action.php', requireAuth, express.urlencoded({ extended: false, limit: '64kb' }), action);
  app.get('/ps/~~campfire/action.php', requireAuth, (req, res) => { req.body = req.query; action(req, res); });

  // Our settings for the client: Campfire's address is the server, assets come from /ps/.
  app.get('/ps/campfire-config.js', requireAuth, (_req, res) => {
    res.set({ 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' });
    res.send(`/* Campfire */
var POKEMON_SHOWDOWN_TESTCLIENT_KEY = 'campfire';
// Dark theme by default (matches Campfire); anyone can still change it in Showdown's settings.
try { var cfPrefs = JSON.parse(localStorage.getItem('showdown_prefs') || '{}') || {}; if (!cfPrefs.theme) { cfPrefs.theme = 'dark'; localStorage.setItem('showdown_prefs', JSON.stringify(cfPrefs)); } } catch (e) {}
Config.routes = { root: 'pokemonshowdown.com', client: location.host + '/ps', dex: 'dex.pokemonshowdown.com', replays: 'replay.pokemonshowdown.com', users: 'pokemonshowdown.com/users', teams: 'teams.pokemonshowdown.com' };
Config.defaultserver = Config.server = { id: '${SERVER_ID}', host: location.hostname, port: Number(location.port) || 443, httpport: Number(location.port) || 443, altport: Number(location.port) || 443, https: true, registered: true };
`);
  });

  app.use('/ps', requireAuth, (req, res, next) => {
    res.setHeader('Content-Security-Policy', PS_CSP);
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });
  app.get(['/ps', '/ps/', '/ps/index.html'], (_req, res) => {
    res.set({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.send(clientPage());
  });
  // Scripts and styles name play.pokemonshowdown.com for sprites and such: point them at /ps/
  // instead (which serves or proxies them), so the browser never leaves Campfire.
  const rewritten = new Map(); // file -> { mtime, text }
  app.use('/ps', (req, res, next) => {
    if (req.method !== 'GET' || !/\.(js|css)$/i.test(req.path)) return next();
    const file = path.join(CLIENT_DIR, path.normalize(decodeURIComponent(req.path)).replace(/^[\/]+/, ''));
    if (!file.startsWith(CLIENT_DIR + path.sep) || !fs.existsSync(file)) return next();
    const mtime = fs.statSync(file).mtimeMs;
    let hit = rewritten.get(file);
    if (!hit || hit.mtime !== mtime) {
      const text = fs.readFileSync(file, 'utf8').replace(/(?:https?:)?\/\/play\.pokemonshowdown\.com\//g, '/ps/');
      hit = { mtime, text };
      rewritten.set(file, hit);
    }
    res.type(path.extname(file)).set('cache-control', 'private, max-age=3600').send(hit.text);
  });
  app.use('/ps', express.static(CLIENT_DIR, { index: false, maxAge: '1h', dotfiles: 'ignore' }));
  app.use('/ps', async (req, res, next) => {
    if (req.method !== 'GET' || !ASSET_RE.test(req.path) || req.path.includes('..') || !PROXY_DIRS.test(req.path)) return next();
    const file = await remoteAsset(req.path);
    if (!file) return res.status(404).end();
    res.set('cache-control', 'public, max-age=604800');
    res.sendFile(file);
  });
  app.use('/ps', (_req, res) => res.status(404).end());

  // SockJS over HTTP (fallback transports) -> the battle server.
  app.use('/showdown', requireAuth, (req, res) => {
    const up = http.request({ host: '127.0.0.1', port: PS_PORT, method: req.method, path: `/showdown${req.url}`, headers: { ...req.headers, host: `127.0.0.1:${PS_PORT}`, 'x-forwarded-for': req.socket.remoteAddress ?? '' } }, (r) => {
      res.writeHead(r.statusCode ?? 502, r.headers);
      r.pipe(res);
    });
    up.on('error', () => { if (!res.headersSent) res.status(502).end('Showdown is starting up, try again in a moment.'); });
    req.pipe(up);
  });
}

/** WebSocket upgrades for /showdown/* -> the battle server (logged-in users only). */
export function attachShowdownUpgrade(server) {
  if (!showdownAvailable()) return;
  server.on('upgrade', (req, socket, head) => {
    if (!req.url?.startsWith('/showdown/')) return;
    // Only Campfire's own pages may open this (like the app's own connection): stops another site,
    // or another app on the same machine, from using your login to play as you.
    const origin = req.headers.origin;
    if (origin) { let ok = false; try { ok = new URL(origin).host === req.headers.host; } catch { /* bad */ } if (!ok) { socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; } }
    const user = userFromToken(parseCookies(req.headers.cookie).sid);
    if (!user) { socket.end('HTTP/1.1 401 Unauthorized\r\n\r\n'); return; }
    const up = net.connect(PS_PORT, '127.0.0.1', () => {
      const headers = { ...req.headers, host: `127.0.0.1:${PS_PORT}`, 'x-forwarded-for': socket.remoteAddress ?? '' };
      delete headers.cookie; // the battle server doesn't need Campfire's session
      let head0 = `${req.method} ${req.url} HTTP/1.1\r\n`;
      for (const [k, v] of Object.entries(headers)) for (const vv of Array.isArray(v) ? v : [v]) head0 += `${k}: ${vv}\r\n`;
      up.write(`${head0}\r\n`);
      if (head?.length) up.write(head);
      up.pipe(socket);
      socket.pipe(up);
    });
    up.on('error', () => socket.destroy());
    socket.on('error', () => up.destroy());
  });
}
