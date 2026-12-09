// WoW gate: the front door to the World of Warcraft realm that runs on Mason's PC.
//
// One HTTPS address (https://wow.m450n.lol:9447, over ZeroTier only) for everything a friend's
// browser needs, so Campfire can show the game in an iframe:
//   /                the VanillaGL client (its production build)
//   /wow-ws/...      the WebSocket bridge to the realm (VanillaGL's proxy on 127.0.0.1:9000)
//   anything else    game files, from VanillaGL's asset server on 127.0.0.1:8081
//   /api/...         for the Campfire server only (needs the shared key): who's online, accounts
//
// The realm (realmd, mangosd) and the bridge stay on 127.0.0.1; only this gate listens on the
// ZeroTier address. Accounts are made through mangosd's remote admin console (127.0.0.1:3443).
//
// Run: node gate.mjs  (paths below can be changed with WOW_* environment variables)

import https from 'node:https';
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';

const env = (k, d) => process.env[k] || d;
const HOSTS = env('WOW_GATE_HOSTS', '10.62.26.7,127.0.0.1').split(',').map((s) => s.trim()).filter(Boolean);
const PORT = Number(env('WOW_GATE_PORT', 9447));
const PUBLIC_ORIGIN = env('WOW_GATE_ORIGIN', `https://wow.m450n.lol:${PORT}`);
const GATE_DIR = env('WOW_GATE_DIR', 'C:/dev/vmangos/gate');
const DIST = path.resolve(env('WOW_CLIENT_DIST', 'C:/dev/_vendor/VanillaGL/apps/client/dist'));
const ASSETS = { host: '127.0.0.1', port: Number(env('WOW_ASSET_PORT', 8081)) };
const BRIDGE = { host: '127.0.0.1', port: Number(env('WOW_BRIDGE_PORT', 9000)) };
const RA = { host: '127.0.0.1', port: Number(env('WOW_RA_PORT', 3443)) };
const MYSQL = env('WOW_MYSQL', 'C:/Program Files/MariaDB 11.8/bin/mysql.exe');
const DB = { host: '127.0.0.1', port: env('WOW_DB_PORT', '3310'), user: 'mangos', pass: env('WOW_DB_PASS', 'mangos') };
const AREA_DBC = env('WOW_AREA_DBC', 'C:/dev/vmangos/server/5875/dbc/AreaTable.dbc');
// Campfire pages that may show the game in a frame.
const FRAME_ANCESTORS = env('WOW_FRAME_ANCESTORS', 'https://10.62.26.175:9443 https://campfire.m450n.lol:9443');

const CERT_DIR = path.join(GATE_DIR, 'cert');
const SECRETS = JSON.parse(fs.readFileSync(path.join(GATE_DIR, 'secrets.json'), 'utf8')); // { raUser, raPass, key }
const ACCOUNTS_FILE = path.join(GATE_DIR, 'accounts.json'); // { owners: { [campfire user id]: ACCOUNT } }

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// ---------- zone names (AreaTable.dbc, name in column 11) ----------
const zones = new Map();
try {
  const b = fs.readFileSync(AREA_DBC);
  const n = b.readUInt32LE(4), rs = b.readUInt32LE(12), so = 20 + n * rs;
  for (let r = 0; r < n; r++) {
    const o = b.readUInt32LE(20 + r * rs + 11 * 4);
    let e = so + o; while (b[e]) e++;
    zones.set(b.readUInt32LE(20 + r * rs), b.toString('utf8', so + o, e));
  }
} catch (e) { log('zone names unavailable:', e.message); }

const RACES = { 1: 'Human', 2: 'Orc', 3: 'Dwarf', 4: 'Night Elf', 5: 'Undead', 6: 'Tauren', 7: 'Gnome', 8: 'Troll' };
const CLASSES = { 1: 'Warrior', 2: 'Paladin', 3: 'Hunter', 4: 'Rogue', 5: 'Priest', 7: 'Shaman', 8: 'Mage', 9: 'Warlock', 11: 'Druid' };
const HORDE = new Set([2, 5, 6, 8]);

// ---------- database (read-only queries through the MariaDB client) ----------
function query(sql) {
  return new Promise((resolve, reject) => {
    execFile(MYSQL, ['-h', DB.host, '-P', DB.port, '-u', DB.user, '-B', '-N', '-e', sql],
      { env: { ...process.env, MYSQL_PWD: DB.pass }, timeout: 5000, windowsHide: true },
      (err, out) => (err ? reject(err) : resolve(out.split(/\r?\n/).filter(Boolean).map((l) => l.split('\t')))));
  });
}

// ---------- remote admin console (one command at a time) ----------
let raChain = Promise.resolve();
function raCommand(cmd) {
  const run = () => new Promise((resolve, reject) => {
    const c = net.connect(RA.port, RA.host);
    let buf = '', stage = 0, out = '';
    const done = (err, val) => { clearTimeout(t); c.destroy(); err ? reject(err) : resolve(val); };
    const t = setTimeout(() => done(new Error('The realm console did not answer')), 8000);
    c.on('error', () => done(new Error('The realm is not running')));
    c.on('data', (d) => {
      buf += d.toString();
      if (stage === 0 && buf.includes('Username:')) { stage = 1; buf = ''; c.write(SECRETS.raUser + '\r\n'); }
      else if (stage === 1 && buf.includes('Password:')) { stage = 2; buf = ''; c.write(SECRETS.raPass + '\r\n'); }
      else if (stage === 2 && buf.includes('mangos>')) {
        if (!buf.includes('+Logged in')) return done(new Error('The realm console refused the gate login'));
        stage = 3; buf = ''; c.write(cmd + '\r\n');
      } else if (stage === 3 && buf.includes('mangos>')) { out = buf.replace(/\+?mangos>\s*$/, '').trim(); done(null, out); }
    });
  });
  const p = raChain.then(run, run);
  raChain = p.catch(() => {});
  return p;
}

// ---------- accounts (one per Campfire user) ----------
function readOwners() {
  try { return JSON.parse(fs.readFileSync(ACCOUNTS_FILE, 'utf8')).owners ?? {}; } catch { return {}; }
}
function writeOwners(owners) {
  fs.writeFileSync(ACCOUNTS_FILE + '.tmp', JSON.stringify({ owners }, null, 2));
  fs.renameSync(ACCOUNTS_FILE + '.tmp', ACCOUNTS_FILE);
}
const NAME_RE = /^[A-Za-z0-9]{3,16}$/;
const PASS_RE = /^[\x21-\x7e]{4,16}$/; // printable, no spaces: the console splits on spaces

async function saveAccount({ owner, name, password }) {
  owner = String(owner ?? '');
  if (!/^[\w-]{1,64}$/.test(owner)) throw Object.assign(new Error('Bad owner'), { status: 400 });
  if (!PASS_RE.test(password ?? '')) throw Object.assign(new Error('Password: 4 to 16 characters, no spaces'), { status: 400 });
  const owners = readOwners();
  const mine = owners[owner];
  if (mine) {
    const out = await raCommand(`account set password ${mine} ${password} ${password}`);
    if (!/changed/i.test(out)) throw Object.assign(new Error(out || 'Could not change the password'), { status: 500 });
    log(`password changed for ${mine}`);
    return { name: mine, created: false };
  }
  if (!NAME_RE.test(name ?? '')) throw Object.assign(new Error('Account name: 3 to 16 letters or digits'), { status: 400 });
  const upper = name.toUpperCase();
  if (Object.values(owners).includes(upper) || (await query(`select 1 from realmd.account where username='${upper}'`)).length) {
    throw Object.assign(new Error('That account name is taken'), { status: 409 });
  }
  const out = await raCommand(`account create ${upper} ${password}`);
  if (!/created/i.test(out)) throw Object.assign(new Error(out || 'Could not create the account'), { status: 500 });
  owners[owner] = upper;
  writeOwners(owners);
  log(`account ${upper} created`);
  return { name: upper, created: true };
}

// ---------- who's online ----------
let statusCache = { at: 0, val: null };
async function status() {
  if (Date.now() - statusCache.at < 4000 && statusCache.val) return statusCache.val;
  // Not the arena master (the invisible GM that runs the bots).
  const rows = await query("select name, level, race, class, zone from characters.characters where online = 1 and name <> 'Arenamaster' order by level desc, name");
  const val = {
    arena: arenaSummary(),
    online: rows.map(([name, level, race, cls, zone]) => ({
      name, level: +level, race: RACES[race] ?? '?', class: CLASSES[cls] ?? '?',
      faction: HORDE.has(+race) ? 'horde' : 'alliance', zone: zones.get(+zone) ?? '',
    })),
    url: PUBLIC_ORIGIN + '/',
  };
  statusCache = { at: Date.now(), val };
  return val;
}

// ---------- twink arena: kills, scoreboard, respawns ----------
// The game page reports its own character's death (and who last hurt it) to POST /api/arena/death.
// The gate announces it in game chat, keeps score, and after a few seconds revives the player and
// puts them back at one of the respawn points arena1..arena8 (game_tele rows, tools/wow-arena).
const ARENA_FILE = path.join(GATE_DIR, 'arena.json');
const RESPAWN_MS = 4000;
const SPREES = { 3: 'is on a killing spree', 5: 'is dominating', 8: 'is unstoppable', 12: 'is godlike' };
let arena = { players: {}, feed: [] };
try { arena = { ...arena, ...JSON.parse(fs.readFileSync(ARENA_FILE, 'utf8')) }; } catch {}
let arenaSaveTimer = 0;
const saveArena = () => {
  clearTimeout(arenaSaveTimer);
  arenaSaveTimer = setTimeout(() => { fs.writeFileSync(ARENA_FILE + '.tmp', JSON.stringify(arena)); fs.renameSync(ARENA_FILE + '.tmp', ARENA_FILE); }, 500);
};
const lastDeath = new Map(); // victim name -> time, so one death is counted once
const GUID_RE = /^[0-9a-f]{1,16}$/i;

// Party bots from the arena master (tools: VanillaGL campfire-arena-master.ts) aren't in the
// characters table; the master tells us their names. guid hex -> name.
const bots = new Map();

async function characterByGuid(hex) {
  if (typeof hex !== 'string' || !GUID_RE.test(hex)) return null;
  const key = hex.toLowerCase().padStart(16, '0');
  if (bots.has(key)) return { name: bots.get(key), online: true, bot: true };
  const g = BigInt('0x' + hex);
  if (g >> 32n) return null; // players have no high part
  const [row] = await query(`select name, online, race, class from characters.characters where guid = ${Number(g)}`);
  return row ? { name: row[0], online: row[1] === '1' } : null;
}
const stats = (who) => (arena.players[who.bot ? 'Bots' : who.name] ??= { kills: 0, deaths: 0, streak: 0, best: 0 });
const label = (who) => (who.bot ? `${who.name} (bot)` : who.name);

async function arenaDeath({ victim, killer }) {
  const v = await characterByGuid(victim);
  if (!v?.online) throw Object.assign(new Error('Unknown player'), { status: 400 });
  if (Date.now() - (lastDeath.get(v.name) ?? 0) < RESPAWN_MS + 2000) return { ok: true, repeat: true };
  lastDeath.set(v.name, Date.now());
  const k = killer ? await characterByGuid(killer) : null;
  const vs = stats(v);
  const ended = vs.streak;
  vs.deaths++; vs.streak = 0;
  let line;
  if (k && k.name !== v.name && !(k.bot && v.bot)) {
    const ks = stats(k);
    ks.kills++; ks.streak++; ks.best = Math.max(ks.best, ks.streak);
    line = `${label(k)} killed ${label(v)}`;
    const spree = !k.bot && SPREES[ks.streak];
    const extra = [spree ? `${k.name} ${spree}!` : null, !v.bot && ended >= 3 ? `${v.name}'s ${ended}-kill streak is over.` : null].filter(Boolean).join(' ');
    arena.feed.unshift({ at: Date.now(), killer: label(k), victim: label(v), streak: k.bot ? 0 : ks.streak });
    raCommand(`announce [Arena] ${line}.${extra ? ' ' + extra : ''}`).catch(() => {});
  } else {
    line = `${label(v)} died`;
    arena.feed.unshift({ at: Date.now(), killer: null, victim: label(v) });
  }
  arena.feed.length = Math.min(arena.feed.length, 30);
  saveArena();
  log(`[arena] ${line}`);
  if (v.bot) return { ok: true }; // the arena master replaces its own bots
  setTimeout(async () => {
    try {
      await raCommand(`revive ${v.name}`);
      await raCommand(`tele name ${v.name} arena${1 + Math.floor(Math.random() * 8)}`);
    } catch (e) { log(`[arena] respawn ${v.name} failed: ${e.message}`); }
  }, RESPAWN_MS);
  return { ok: true, respawnIn: RESPAWN_MS };
}

function arenaSummary() {
  const board = Object.entries(arena.players).map(([name, p]) => ({ name, ...p }))
    .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths || a.name.localeCompare(b.name)).slice(0, 15);
  return { board, feed: arena.feed.slice(0, 10) };
}

// ---------- HTTP ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp' };
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg']);
const keyOk = (req) => {
  const got = Buffer.from(String(req.headers['x-gate-key'] ?? ''));
  const want = Buffer.from(SECRETS.key);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
};
const sendJson = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', (d) => { s += d; if (s.length > 4096) { reject(new Error('Too big')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { reject(new Error('Bad JSON')); } });
  });
}

async function api(req, res, url) {
  if (!keyOk(req)) return sendJson(res, 403, { error: 'Forbidden' });
  try {
    if (url.pathname === '/api/status' && req.method === 'GET') {
      const s = await status();
      const owner = url.searchParams.get('owner');
      return sendJson(res, 200, { ...s, mine: owner ? readOwners()[owner] ?? null : null });
    }
    if (url.pathname === '/api/account' && req.method === 'POST') return sendJson(res, 200, await saveAccount(await readBody(req)));
    sendJson(res, 404, { error: 'Not found' });
  } catch (e) {
    sendJson(res, e.status ?? 503, { error: e.message });
  }
}

function serveFile(req, res, file, ext) {
  const headers = { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', Vary: 'Accept-Encoding' };
  headers['Cache-Control'] = file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache';
  if (ext === '.html') headers['Content-Security-Policy'] = `frame-ancestors 'self' ${FRAME_ANCESTORS}`;
  const gz = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  if (gz) headers['Content-Encoding'] = 'gzip';
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  const s = fs.createReadStream(file);
  gz ? s.pipe(zlib.createGzip()).pipe(res) : s.pipe(res);
}

function distFile(pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { return null; }
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.resolve(DIST, '.' + rel);
  if (!file.startsWith(DIST + path.sep)) return null;
  try { return fs.statSync(file).isFile() ? file : null; } catch { return null; }
}

function proxyAsset(req, res) {
  const up = http.request({ ...ASSETS, method: req.method, path: req.url, headers: { ...req.headers, host: `${ASSETS.host}:${ASSETS.port}` } }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers);
    r.pipe(res);
  });
  up.on('error', () => { if (!res.headersSent) { res.writeHead(502); res.end('Game files are not available right now'); } else res.destroy(); });
  req.pipe(up);
}

function onRequest(req, res) {
  const url = new URL(req.url ?? '/', PUBLIC_ORIGIN);
  if (url.pathname === '/api/arena/bots' && req.method === 'POST') {
    // The arena master (same PC, has the key): { bots: { [guid hex]: name } } replaces the list.
    if (!keyOk(req)) return sendJson(res, 403, { error: 'Forbidden' });
    readBody(req).then((b) => {
      bots.clear();
      for (const [g, n] of Object.entries(b.bots ?? {}).slice(0, 50)) if (GUID_RE.test(g) && /^[A-Za-z]{2,12}$/.test(n)) bots.set(g.toLowerCase().padStart(16, '0'), n);
      sendJson(res, 200, { ok: true, bots: bots.size });
    }, (e) => sendJson(res, 400, { error: e.message }));
    return;
  }
  if (url.pathname === '/api/arena/death' && req.method === 'POST') {
    // From the game page itself (same origin), not from other sites.
    if (req.headers.origin !== PUBLIC_ORIGIN) return sendJson(res, 403, { error: 'Forbidden' });
    readBody(req).then(arenaDeath).then((r) => sendJson(res, 200, r), (e) => sendJson(res, e.status ?? 500, { error: e.message }));
    return;
  }
  if (url.pathname.startsWith('/api/')) return void api(req, res, url);
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') { res.writeHead(405); return res.end(); }
  const file = req.method !== 'OPTIONS' && distFile(url.pathname);
  if (file) return serveFile(req, res, file, path.extname(file).toLowerCase());
  proxyAsset(req, res);
}

// /wow-ws/?target=auth|world  ->  the bridge, as /?target=...
function onUpgrade(req, socket, head) {
  const url = new URL(req.url ?? '/', PUBLIC_ORIGIN);
  if (!url.pathname.startsWith('/wow-ws')) return socket.destroy();
  const up = net.connect(BRIDGE.port, BRIDGE.host);
  const target = '/' + url.search;
  const lines = [`GET ${target} HTTP/1.1`];
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    if (!/^x-forwarded-for$/i.test(req.rawHeaders[i])) lines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
  }
  lines.push(`X-Forwarded-For: ${socket.remoteAddress}`);
  up.on('connect', () => {
    up.write(lines.join('\r\n') + '\r\n\r\n');
    if (head?.length) up.write(head);
    up.pipe(socket); socket.pipe(up);
  });
  const close = () => { up.destroy(); socket.destroy(); };
  up.on('error', close); socket.on('error', close);
  up.on('close', close); socket.on('close', close);
}

// ---------- TLS (the certificate comes from the Pi; reloaded when the files change) ----------
const loadTls = () => ({ key: fs.readFileSync(path.join(CERT_DIR, 'key.pem')), cert: fs.readFileSync(path.join(CERT_DIR, 'fullchain.pem')) });
const servers = [];
let certStamp = 0;
function checkCert() {
  try {
    const m = fs.statSync(path.join(CERT_DIR, 'fullchain.pem')).mtimeMs;
    if (m !== certStamp) { const tls = loadTls(); for (const s of servers) s.setSecureContext(tls); if (certStamp) log('certificate reloaded'); certStamp = m; }
  } catch (e) { log('certificate:', e.message); }
}

function listen(host) {
  const s = https.createServer(loadTls(), onRequest);
  s.on('upgrade', onUpgrade);
  s.on('error', (e) => {
    log(`can't listen on ${host}:${PORT} (${e.code}); trying again in 30 s`);
    servers.splice(servers.indexOf(s), 1);
    setTimeout(() => listen(host), 30000);
  });
  s.listen(PORT, host, () => log(`listening on https://${host}:${PORT}`));
  servers.push(s);
}

checkCert();
HOSTS.forEach(listen);
setInterval(checkCert, 10 * 60 * 1000);
log(`client ${DIST}; public address ${PUBLIC_ORIGIN}`);
