import https from 'node:https';
import express from 'express';
import { config, PUBLIC_DIR } from './config.js';
import { sql, publicUser } from './db.js';
import {
  hashPassword, verifyPassword, safeEqual, createSession, destroySession, parseCookies,
  setSessionCookie, clearSessionCookie, requireAuth, rateLimited, noteFailure, noteSuccess,
} from './auth.js';
import { loadOrCreateCert, watchPhoneCert } from './cert.js';
import { fileRoutes } from './files.js';
import { sharedRoutes } from './shared.js';
import { arcadeSaveRoutes } from './arcadeSaves.js';
import { scrabbleRoutes } from './scrabble.js';
import { unfurlRoutes } from './unfurl.js';
import { wikiRoutes } from './modules/wiki.js';
import { steamRoutes } from './modules/steam.js';
import { wahapediaRoutes } from './wahapedia/index.js';
import { loreRoutes } from './wahapedia/lore.js';
import { wowRoutes } from './wow.js';
import { runewordRoutes, watchRuneword } from './runeword.js';
import { torontoRoutes } from './toronto.js';
import { patchNotesRoutes } from './patchnotes.js';
import { attachNetwatch, netlog, cleanIp } from './netwatch.js';
import { accountRoutes, findInvite, useInvite } from './account.js';
import { revokeSessions } from './auth.js';
import { showdownRoutes, attachShowdownUpgrade } from './showdown.js';
import { attachDosNet } from './dosnet.js';
import { attachRealtime, randomColor } from './realtime.js';
import { attachLan, lanRoutes } from './lan.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', false);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', req.path.startsWith('/emu/') ? 'SAMEORIGIN' : 'DENY');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
});

const APP_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  // blob: for the textures inside 3D models (three.js's glTF loader fetches them as blobs).
  "connect-src 'self' wss: https: blob:",
  // World of Warcraft: the game page comes from the WoW gate on Mason's PC (src/wow.js).
  "frame-src 'self' https://wow.m450n.lol:9447",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ');
// The Arcade's emulator page (/emu/): runs a WebAssembly core it loads as blob: scripts, and
// lives in an iframe inside the app, so it gets its own policy.
const EMU_CSP = [
  "default-src 'self'",
  // The compiled core needs eval; this page is our own vendored emulator, sandboxed to /emu/.
  "script-src 'self' blob: 'unsafe-eval' 'wasm-unsafe-eval'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ');
// Guitar Hub (/guitarhub/): the guitar practice app, in an iframe inside the app. Plain scripts and
// workers from this server only; it listens to the microphone the player picks and keeps songs in
// their browser, so it never needs to connect anywhere.
const HUB_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "worker-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ');

app.use(express.json({ limit: '32kb' }));

// ---------- auth API ----------
const USERNAME_RE = /^[a-zA-Z0-9_.]{2,32}$/;

app.get('/api/server', (_req, res) => res.json({ name: config.serverName }));

app.post('/api/register', async (req, res) => {
  const ip = req.socket.remoteAddress;
  if (rateLimited(ip)) { netlog('rate-limit', `${cleanIp(ip)} is locked out for a few minutes after too many wrong attempts`, { lvl: 'warn', ips: [ip] }); return res.status(429).json({ error: 'Too many attempts, try again in a few minutes' }); }
  const { username, password, joinCode } = req.body ?? {};
  // Either the permanent invite code (unless an admin switched it off) or a single-use invite.
  const code = typeof joinCode === 'string' ? joinCode.trim() : '';
  const mainOk = !!code && !!config.joinCode && safeEqual(code, config.joinCode);
  const invite = mainOk ? null : findInvite(code);
  if (!mainOk && !invite) {
    noteFailure(ip);
    netlog('register-fail', `${cleanIp(ip)} tried to create an account with a wrong invite code`, { lvl: 'warn', ips: [ip] });
    return res.status(403).json({ error: 'Wrong invite code' });
  }
  if (typeof username !== 'string' || !USERNAME_RE.test(username)) {
    return res.status(400).json({ error: 'Username: 2-32 letters, numbers, _ or .' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  if (sql('SELECT id FROM users WHERE username = ?').get(username)) {
    return res.status(409).json({ error: 'Username taken' });
  }
  const isFirst = sql('SELECT COUNT(*) AS n FROM users').get().n === 0;
  const hash = await hashPassword(password);
  const r = sql('INSERT INTO users (username, display_name, pass_hash, color, is_admin, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(username, username, hash, randomColor(), isFirst ? 1 : 0, Date.now());
  const user = sql('SELECT * FROM users WHERE id = ?').get(Number(r.lastInsertRowid));
  if (invite) useInvite(invite, user.id);
  realtime.onUserCreated(user);
  noteSuccess(ip);
  netlog('register', `New account "${user.username}" created from ${cleanIp(ip)}${invite ? ' with a single-use invite' : ''}`, { lvl: 'security', ips: [ip], uid: user.id });
  setSessionCookie(res, createSession(user.id, { ua: req.headers['user-agent'], ip }));
  res.json({ user: publicUser(user) });
});

app.post('/api/login', async (req, res) => {
  const ip = req.socket.remoteAddress;
  if (rateLimited(ip)) { netlog('rate-limit', `${cleanIp(ip)} is locked out for a few minutes after too many wrong attempts`, { lvl: 'warn', ips: [ip] }); return res.status(429).json({ error: 'Too many attempts, try again in a few minutes' }); }
  const { username, password } = req.body ?? {};
  const user = typeof username === 'string' && sql('SELECT * FROM users WHERE username = ?').get(username);
  const ok = user && typeof password === 'string' && (await verifyPassword(password, user.pass_hash));
  if (!ok) {
    noteFailure(ip);
    netlog('login-fail', `Failed sign-in from ${cleanIp(ip)}${user ? ` as ${user.username} (wrong password)` : ' (no such username)'}`, { lvl: 'warn', ips: [ip] });
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  noteSuccess(ip);
  netlog('login', `${user.display_name} signed in from ${cleanIp(ip)} (${req.headers['user-agent']?.includes('Electron') ? 'desktop app' : 'browser'})`, { lvl: 'security', ips: [ip], uid: user.id });
  setSessionCookie(res, createSession(user.id, { ua: req.headers['user-agent'], ip }));
  res.json({ user: publicUser(user) });
});

app.post('/api/logout', (req, res) => {
  destroySession(parseCookies(req.headers.cookie).sid);
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

app.post('/api/password', requireAuth, async (req, res) => {
  const { current, next } = req.body ?? {};
  if (typeof current !== 'string' || !(await verifyPassword(current, req.user.pass_hash))) {
    return res.status(403).json({ error: 'Current password is wrong' });
  }
  if (typeof next !== 'string' || next.length < 8 || next.length > 200) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  sql('UPDATE users SET pass_hash = ? WHERE id = ?').run(await hashPassword(next), req.user.id);
  // A new password signs out every other device: if someone else had your old one, they're out.
  const n = revokeSessions(req.user.id, { keepToken: parseCookies(req.headers.cookie).sid });
  netlog('password', `${req.user.display_name} changed their password${n ? ` and was signed out on ${n} other device${n === 1 ? '' : 's'}` : ''}`, { lvl: 'security', uid: req.user.id, ips: [req.socket.remoteAddress] });
  res.json({ ok: true });
});

// ---------- files ----------
fileRoutes(app);
sharedRoutes(app);
arcadeSaveRoutes(app);
scrabbleRoutes(app);
unfurlRoutes(app);
wikiRoutes(app);
steamRoutes(app);
wahapediaRoutes(app);
loreRoutes(app);
wowRoutes(app);
runewordRoutes(app);
torontoRoutes(app);
patchNotesRoutes(app, requireAuth);
accountRoutes(app);
showdownRoutes(app);
lanRoutes(app);

// ---------- static client ----------
app.use((req, res, next) => {
  // Diablo (/diablo/) and DOS Games (/dos/) are the same kind of page: a vendored WebAssembly game in an iframe.
  if (req.path.startsWith('/emu/') || req.path.startsWith('/diablo/') || req.path.startsWith('/dos/')) res.setHeader('Content-Security-Policy', EMU_CSP);
  else if (req.path.startsWith('/guitarhub/')) res.setHeader('Content-Security-Policy', HUB_CSP);
  else if (!req.path.startsWith('/files/') && !req.path.startsWith('/shared/') && !req.path.startsWith('/api/')) res.setHeader('Content-Security-Policy', APP_CSP);
  next();
});
app.use(express.static(PUBLIC_DIR, { index: 'index.html', maxAge: 0 }));

// ---------- start ----------
const tls = loadOrCreateCert([config.zeroTierIp, config.host]);
// Phones (Safari won't accept the self-signed certificate) reach Campfire by a real domain name
// with a real certificate: data/phone/fullchain.pem + key.pem, kept fresh by acme.sh (see
// deploy/README.md). Picked by the name the browser asks for (SNI); the desktop app connects
// by IP and keeps getting the self-signed certificate it has pinned.
const phoneCert = watchPhoneCert();
const server = https.createServer({ cert: tls.cert, key: tls.key, SNICallback: (name, cb) => cb(null, phoneCert.contextFor(name)) }, app);
const realtime = attachRealtime(server);
attachNetwatch(server, realtime.io);
attachShowdownUpgrade(server);
attachDosNet(server);
watchRuneword((text) => realtime.postNotice('general', 'Runeword', text));

server.listen(config.port, config.host, () => {
  const url = `https://${config.host}:${config.port}`;
  console.log('\n  Campfire server running');
  console.log(`  ───────────────────────────────────────────────`);
  console.log(`  URL:          ${url}`);
  // The invite code is only printed while nobody has an account yet (so the first person can join);
  // after that it's in Settings -> Invites for admins, and stays out of the system log.
  if (sql('SELECT COUNT(*) AS n FROM users').get().n === 0) console.log(`  Invite code:  ${config.joinCode}`);
  else console.log('  Invite code:  admins see it in Settings → Invites');
  console.log(`  Cert:         ${tls.fingerprint}`);
  if (phoneCert.names.length) console.log(`  Phones:       https://${phoneCert.names[0]}:${config.port}`);
  console.log(`  Data:         ${config.configPath.replace(/config\.json$/, '')}`);
  console.log(`  Shared files: ${config.sharedDir}`);
  if (!config.zeroTierIp && !process.env.HOST) {
    console.log('\n  ⚠ ZeroTier adapter not found, so the server is bound to 127.0.0.1 (this PC only).');
    console.log('    Start ZeroTier and restart, or set HOST=<your ZeroTier IP>.');
  }
  console.log('');
});

server.on('error', (e) => {
  // ZeroTier isn't up (yet): people at home can still get in, so keep going and keep trying.
  if (config.lanHost && e.code === 'EADDRNOTAVAIL') {
    console.warn(`${config.host} isn't there yet (is ZeroTier running?); trying again in 15 s`);
    setTimeout(() => server.listen(config.port, config.host), 15_000);
    return;
  }
  console.error(`Failed to start: ${e.message}`);
  process.exit(1);
});
attachLan(server);
