import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { config, DATA_DIR } from './config.js';
import { sql } from './db.js';
import { parseCookies, userFromToken } from './auth.js';

/**
 * NET//WATCH: what's on the ZeroTier network and what Campfire is sending around it.
 *
 * It only ever records *that* something happened and how many bytes moved, never what was in it.
 *
 * What the server can see for itself:
 *   - every encrypted (TLS) connection to Campfire: who, from which address, what part of the app
 *     (chat link, Showdown, files, emulator...), bytes per second;
 *   - the Pi's ZeroTier neighbour table (`ip neigh`): every device on the network the Pi has
 *     talked to, logged in to Campfire or not;
 *   - TCP connections to the Pi's *other* services (/proc/net/tcp), e.g. an SSH login;
 *   - the ZeroTier adapter's total bytes (/proc/net/dev).
 * What it can't see: voice, video, the Arcade's game stream and live feeds go straight from one
 * computer to another. While someone has NET//WATCH open, each app reports its own direct links
 * (who to, what kind, bytes per second; see public/js/netReport.js), and they're drawn too.
 *
 * Other files call netlog(kind, text, opts) to add an event; the client explains each kind.
 */

const LOG_MAX = 600;
const LOG_FILE = path.join(DATA_DIR, 'netwatch-log.json');
const KNOWN_FILE = path.join(DATA_DIR, 'netwatch-devices.json');
const TICK_MS = 2000;
const BIG_TRANSFER = 512 * 1024;
const REPORT_TTL = 7000;
const P2P_END_AFTER = 12000;
const TAGS = new Set(['voice', 'arcade', 'feed']);

const bus = new EventEmitter();
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) ?? d; } catch { return d; } };

let log = readJson(LOG_FILE, []);
if (!Array.isArray(log)) log = [];
log = log.slice(-LOG_MAX);
let nextId = (log.at(-1)?.id ?? 0) + 1;
let logDirty = false;
/** { devices: { ip: { first, label } } } : every address ever seen, with the names people gave them. */
const known = readJson(KNOWN_FILE, {});
known.devices ??= {};
const saveKnown = () => fs.writeFile(KNOWN_FILE, JSON.stringify(known, null, 1), () => {});

export const cleanIp = (a) => String(a ?? '').replace(/^::ffff:/, '');
const IPV4 = /^(\d{1,3}\.){3}\d{1,3}$/;

/**
 * Add an event. kind: a key the client explains (see EXPLAIN in activities/netwatch.js).
 * lvl: 'app' (what people do), 'traffic' (data moving), 'security' (logins, new devices, SSH),
 * 'warn' (something to look at).
 */
export function netlog(k, text, { lvl = 'app', ips = [], uid = null } = {}) {
  const e = { id: nextId++, at: Date.now(), k, lvl, text, ips: ips.filter(Boolean).map(cleanIp), uid };
  log.push(e);
  if (log.length > LOG_MAX) log.shift();
  logDirty = true;
  bus.emit('log', e);
  if ((k === 'login-fail' || k === 'register-fail') && e.ips[0]) noteFailure(e.ips[0], k === 'login-fail' ? 'Campfire sign-in' : 'invite code');
}
setInterval(() => {
  if (!logDirty) return;
  logDirty = false;
  fs.writeFile(LOG_FILE, JSON.stringify(log), () => {});
}, 15000).unref();

export const nameOf = (uid) => (uid && sql('SELECT display_name FROM users WHERE id = ?').get(uid)?.display_name) || 'someone';
export const clientOf = (ua = '') => (/Electron/i.test(ua) ? 'desktop app' : /iPhone|iPad|Android|Mobile/i.test(ua) ? 'phone' : 'browser');
const fmtBytes = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
const fmtDur = (ms) => { const s = Math.round(ms / 1000); return s < 90 ? `${s}s` : s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`; };

/** Filled in by realtime.js / modules.js: what people are doing, for the device panel. */
export const sources = { voice: () => [], activities: () => [], channelName: () => null };

// ---------------- connections to Campfire ----------------

/** Which part of Campfire a request is for. */
function kindOf(url = '') {
  if (url.startsWith('/socket.io')) return 'app';
  if (url.startsWith('/showdown') || url.startsWith('/ps')) return 'showdown';
  if (/^\/(files|shared)\//.test(url) || /^\/api\/(upload|shared)/.test(url)) return 'files';
  if (url.startsWith('/emu/') || url.startsWith('/api/arcade')) return 'arcade';
  if (/^\/api\/(steam|wiki|unfurl)/.test(url)) return 'lookup';
  return 'web';
}
const WHAT = { files: 'a file', arcade: 'emulator data (a game or a save)', showdown: 'Showdown graphics', lookup: 'an internet lookup', web: 'app files', app: 'app data' };

/** tlsSocket -> { ip, kind, uid, since, r, w, up, down } */
const conns = new Map();
const userOfReq = (req) => userFromToken(parseCookies(req.headers.cookie).sid);

// ---------------- the Pi's view of the network (Linux only) ----------------

function ztInterface() {
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    const a = addrs?.find((x) => x.family === 'IPv4' && x.address === config.host);
    if (a) return { name, ip: a.address, mask: a.netmask, cidr: a.cidr };
  }
  return null;
}
const ipNum = (ip) => ip.split('.').reduce((n, o) => n * 256 + Number(o), 0);
const inSubnet = (ip, iface) => iface && IPV4.test(ip) && ((ipNum(ip) ^ ipNum(iface.ip)) & ipNum(iface.mask)) === 0;

/** ip -> 'REACHABLE' | 'STALE' | ... from `ip neigh`, and ip -> its ZeroTier MAC. */
let neigh = new Map();
let neighMac = new Map();
function readNeighbours(iface, cb) {
  if (process.platform !== 'linux' || !iface) return cb(new Map());
  execFile('ip', ['neigh', 'show', 'dev', iface.name], { timeout: 3000 }, (err, out) => {
    const m = new Map(), macs = new Map();
    if (!err) for (const line of out.split('\n')) {
      const [ip, ...rest] = line.trim().split(/\s+/);
      if (!IPV4.test(ip ?? '')) continue;
      m.set(ip, rest.at(-1));
      const i = rest.indexOf('lladdr');
      if (i >= 0) macs.set(ip, rest[i + 1]);
    }
    cb(m, macs);
  });
}

const SERVICES = { 22: 'SSH (remote terminal)', 80: 'web (HTTP)', 443: 'web (HTTPS)', 445: 'Windows file sharing', 139: 'Windows file sharing', 8443: 'codec (another app on the Pi)', 5900: 'VNC (remote desktop)', 3389: 'Remote Desktop' };
/** /proc/net/tcp addresses: IPv4 as one little-endian word; tcp6 only matters for IPv4-mapped ones. */
const hexIp = (h) => (h.length === 8 ? h.match(/../g).reverse().map((b) => parseInt(b, 16)).join('.')
  : h.length === 32 && /^0{16}FFFF0000/i.test(h) ? hexIp(h.slice(24)) : null);
/** Established TCP sessions between the Pi and ZeroTier devices, other than Campfire itself. */
function readTcp(iface) {
  if (process.platform !== 'linux' || !iface) return [];
  const rows = [];
  for (const f of ['/proc/net/tcp', '/proc/net/tcp6']) {
    let text = '';
    try { text = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const line of text.split('\n').slice(1)) {
      const p = line.trim().split(/\s+/);
      if (p.length < 4) continue;
      const [la, lp] = p[1].split(':'), [ra, rp] = p[2].split(':');
      rows.push({ lip: hexIp(la), lport: parseInt(lp, 16), rip: hexIp(ra), rport: parseInt(rp, 16), st: p[3] });
    }
  }
  const listening = new Set(rows.filter((r) => r.st === '0A').map((r) => r.lport));
  const out = new Map();
  for (const r of rows) {
    if (r.st !== '01' || !r.rip || !inSubnet(r.rip, iface) || r.lport === config.port) continue;
    const inbound = listening.has(r.lport);
    const port = inbound ? r.lport : r.rport;
    const key = `${r.rip}|${inbound ? 'in' : 'out'}|${port}`;
    const cur = out.get(key) ?? { ip: r.rip, port, inbound, service: SERVICES[port] ?? `port ${port}`, n: 0 };
    cur.n++;
    out.set(key, cur);
  }
  return [...out.values()];
}

function readIfaceBytes(iface) {
  if (process.platform !== 'linux' || !iface) return null;
  try {
    const line = fs.readFileSync('/proc/net/dev', 'utf8').split('\n').find((l) => l.trim().startsWith(`${iface.name}:`));
    const f = line.split(':')[1].trim().split(/\s+/).map(Number);
    return { rx: f[0], tx: f[8] };
  } catch { return null; }
}

// ---------------- direct (peer-to-peer) links reported by the apps ----------------

/** socketId -> { at, uid, ip, flows } */
const reports = new Map();
/** "ipA|ipB|tag" -> { a, b, tag, since, seen, bytes, kinds } (a < b) */
const p2p = new Map();

function cleanReport(r) {
  if (!r || !Array.isArray(r.flows)) return null;
  const num = (v) => (Number.isFinite(v) && v >= 0 ? Math.min(v, 1e9) : 0);
  return r.flows.slice(0, 40).filter((f) => f && TAGS.has(f.tag)).map((f) => ({
    tag: f.tag,
    peer: Number.isInteger(f.peer) && f.peer > 0 ? f.peer : null,
    rip: typeof f.rip === 'string' && IPV4.test(f.rip) ? f.rip : null,
    up: num(f.up), down: num(f.down),
    kinds: Array.isArray(f.kinds) ? f.kinds.filter((k) => ['audio', 'video', 'data'].includes(k)).slice(0, 3) : [],
  }));
}

// ---------------- the activity ----------------

const active = new Set();
let ioRef = null;
let lastTick = null;
const watching = () => active.size > 0;

export const netwatchType = {
  snapshot: () => ({ t: 'state', log: log.slice(-300), tick: lastTick }),
  onActive(inst) { active.add(inst); updateWatch(); },
  onIdle(inst) { active.delete(inst); updateWatch(); },
  applyOp(_inst, op, user) {
    if (op.t === 'expose') { requestExposure(user); return null; }
    if (op.t === 'ack') {
      const ip = typeof op.ip === 'string' && IPV4.test(op.ip) ? op.ip : null;
      if (!ip || !alerts.has(ip)) return null;
      alerts.delete(ip);
      netlog('alert-ack', `${nameOf(user.id)} checked ${deviceName(ip)} and cleared its alerts`, { lvl: 'security', ips: [ip], uid: user.id });
      if (lastTick) tick();
      return null;
    }
    if (op.t !== 'label') return null;
    const ip = typeof op.ip === 'string' && IPV4.test(op.ip) ? op.ip : null;
    if (!ip) { const e = new Error('Bad address'); e.expose = true; throw e; }
    const text = typeof op.text === 'string' ? op.text.trim().slice(0, 32) : '';
    const d = (known.devices[ip] ??= { first: Date.now() });
    const before = d.label;
    if ((before ?? '') === text) return null;
    if (text) d.label = text; else delete d.label;
    saveKnown();
    netlog('label', text ? `${nameOf(user.id)} named ${ip} "${text}"${before ? ` (was "${before}")` : ''}` : `${nameOf(user.id)} removed the name "${before}" from ${ip}`, { ips: [ip], uid: user.id });
    if (lastTick) emitTick();
    return null;
  },
};

function updateWatch() {
  ioRef?.emit('net:watch', { on: watching() });
  if (watching()) tick();
}
function emitTick() {
  for (const inst of active) ioRef.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'tick', ...lastTick } });
}
bus.on('log', (e) => {
  for (const inst of active) ioRef?.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'log', e } });
});

// ---------------- sampling ----------------

let iface = null;
let ifacePrev = null;
let tcpPrev = new Map();
let lastSample = Date.now();

function sample() {
  const now = Date.now(), dt = Math.max(0.2, (now - lastSample) / 1000);
  lastSample = now;
  for (const [s, c] of conns) {
    const r = s.bytesRead ?? 0, w = s.bytesWritten ?? 0;
    c.up = Math.max(0, (r - c.r) / dt); c.down = Math.max(0, (w - c.w) / dt);
    c.r = r; c.w = w;
  }
  // The ZeroTier adapter as a whole.
  const b = readIfaceBytes(iface);
  let ifaceRate = null;
  if (b) {
    if (ifacePrev) ifaceRate = { rx: Math.max(0, (b.rx - ifacePrev.rx) / dt), tx: Math.max(0, (b.tx - ifacePrev.tx) / dt) };
    ifacePrev = b;
  }
  // Sessions to the Pi's other services: note the ones that start and end.
  const tcp = readTcp(iface);
  const tcpNow = new Map(tcp.map((t) => [`${t.ip}|${t.inbound}|${t.port}`, t]));
  for (const [k, t] of tcpNow) if (!tcpPrev.has(k) && t.port !== 22) netlog('tcp-open', t.inbound ? `${deviceName(t.ip)} opened ${t.service} on the Pi` : `The Pi connected to ${t.service} on ${deviceName(t.ip)}`, { lvl: t.port === 22 ? 'security' : 'traffic', ips: [t.ip] });
  for (const [k, t] of tcpPrev) if (!tcpNow.has(k) && t.port !== 22) netlog('tcp-close', `${deviceName(t.ip)} closed ${t.service}${t.inbound ? ' on the Pi' : ''}`, { lvl: t.port === 22 ? 'security' : 'traffic', ips: [t.ip] });
  tcpPrev = tcpNow;
  // Direct links: merge both ends' reports, note starts and ends.
  for (const [sid, r] of reports) if (now - r.at > REPORT_TTL) reports.delete(sid);
  const ipsOf = userIps();
  const seenNow = new Set();
  for (const r of reports.values()) {
    for (const f of r.flows) {
      // The other person's address as the Pi sees it, if they're on one device; else what WebRTC says.
      const other = ipsOf.get(f.peer)?.length === 1 ? ipsOf.get(f.peer)[0] : f.rip;
      if (!other || other === r.ip) continue;
      const [a, bIp] = r.ip < other ? [r.ip, other] : [other, r.ip];
      const key = `${a}|${bIp}|${f.tag}`;
      let l = p2p.get(key);
      if (!l) {
        l = { a, b: bIp, tag: f.tag, since: now, seen: now, bytes: 0, ab: 0, ba: 0, kinds: new Set(), fresh: true, uids: new Set() };
        p2p.set(key, l);
      }
      if (!seenNow.has(key)) { l.ab = 0; l.ba = 0; seenNow.add(key); }
      const [ab, ba] = r.ip === a ? [f.up, f.down] : [f.down, f.up];
      l.ab = Math.max(l.ab, ab); l.ba = Math.max(l.ba, ba);
      f.kinds.forEach((k) => l.kinds.add(k));
      if (r.uid) l.uids.add(r.uid);
      if (f.peer) l.uids.add(f.peer);
      l.seen = now;
    }
  }
  for (const [key, l] of p2p) {
    if (seenNow.has(key)) {
      l.bytes += (l.ab + l.ba) * dt;
      if (l.fresh) { l.fresh = false; netlog('p2p-start', `${deviceName(l.a)} ⇄ ${deviceName(l.b)}: ${P2P_WHAT[l.tag]} started, directly between the two computers`, { lvl: 'traffic', ips: [l.a, l.b] }); }
    } else if (now - l.seen > P2P_END_AFTER) {
      p2p.delete(key);
      if (!l.fresh) netlog('p2p-end', `${deviceName(l.a)} ⇄ ${deviceName(l.b)}: ${P2P_WHAT[l.tag]} ended after ${fmtDur(l.seen - l.since)} (about ${fmtBytes(l.bytes)} while watched)`, { lvl: 'traffic', ips: [l.a, l.b] });
    } else { l.ab = 0; l.ba = 0; }
  }
  return ifaceRate;
}
const P2P_WHAT = { voice: 'voice call link', arcade: 'Arcade game stream', feed: 'live audio feed' };

// ---------------- threat watch ----------------
// Signs that a device may be compromised, from what the Pi can see for itself: port scans
// (the firewall's log of refused connections), password guessing (Campfire sign-ins, invite
// codes and SSH) and connection floods. A device that trips one is put in ALERT until someone
// marks it as checked (or 24 hours pass). Nothing here can see inside anyone's computer.

const ALERT_TTL = 24 * 3600_000;
// The firewall logs only ~3 refusals a minute (bursts of 10), shared by everyone, so a scan shows up as
// a trickle: count distinct ports over 10 minutes.
const SCAN_WINDOW = 10 * 60_000, SCAN_PORTS = 6;
const GUESS_WINDOW = 10 * 60_000, GUESS_FAILS = 5;
const FLOOD_WINDOW = 60_000, FLOOD_CONNS = 150;
const DAY = 24 * 3600_000;

/** ip -> [{ id, kind, at, lastAt, count, text }] */
const alerts = new Map();
let nextAlertId = 1;
/** ip -> [{ at, port, proto }]: connections the firewall refused (last 24 h, capped). */
const refused = new Map();
/** ip -> [at]: failed sign-ins of any kind. */
const fails = new Map();
/** ip -> [at]: new connections to Campfire. */
const opened = new Map();
const lastNote = new Map(); // "kind|ip" -> when it was last written to the log

const recentOnly = (arr, ms) => { const cut = Date.now() - ms; while (arr.length && arr[0].at < cut) arr.shift(); return arr; };
const push = (map, ip, v, cap = 500) => { const a = map.get(ip) ?? []; a.push(v); if (a.length > cap) a.shift(); map.set(ip, a); return a; };
/** Log something about an address at most once per `ms` (bursts would flood the log). */
function noteOnce(kind, ip, ms, fn) {
  const k = `${kind}|${ip}`;
  if (Date.now() - (lastNote.get(k) ?? 0) < ms) return;
  lastNote.set(k, Date.now());
  fn();
}

function raise(ip, kind, text) {
  ip = cleanIp(ip);
  const list = alerts.get(ip) ?? [];
  const same = list.find((a) => a.kind === kind && Date.now() - a.lastAt < 10 * 60_000);
  if (same) { same.count++; same.lastAt = Date.now(); same.text = text; return; }
  list.push({ id: nextAlertId++, kind, at: Date.now(), lastAt: Date.now(), count: 1, text });
  alerts.set(ip, list);
  netlog(`alert-${kind}`, text, { lvl: 'warn', ips: [ip] });
}
function activeAlerts(ip) {
  const list = (alerts.get(ip) ?? []).filter((a) => Date.now() - a.lastAt < ALERT_TTL);
  if (list.length) alerts.set(ip, list); else alerts.delete(ip);
  return list;
}

/**
 * "[UFW BLOCK] IN=zt.. SRC=.. DST=.. PROTO=TCP SPT=.. DPT=.." -> its fields, or null.
 * Two logs can say it: ufw's own (about 3 a minute for everything, shared) and, on the Pi, a
 * rule of Campfire's own for the ZeroTier interface ("[NW BLOCK]", 30 a minute per device; see
 * deploy/README.md). `log` says which.
 */
export function parseFirewall(line) {
  const log = line.includes('[NW BLOCK]') ? 'nw' : line.includes('UFW BLOCK') ? 'ufw' : null;
  if (!log) return null;
  const f = (k) => new RegExp(`\\b${k}=(\\S*)`).exec(line)?.[1] ?? null;
  return { log, iface: f('IN'), src: f('SRC'), dst: f('DST'), proto: f('PROTO'), port: Number(f('DPT')) || null };
}
function noteRefused(ip, port, proto) {
  const list = recentOnly(push(refused, ip, { at: Date.now(), port, proto }), DAY);
  const recent = list.filter((r) => Date.now() - r.at < SCAN_WINDOW);
  const ports = [...new Set(recent.map((r) => r.port).filter(Boolean))];
  if (ports.length >= SCAN_PORTS) {
    raise(ip, 'scan', `${deviceName(ip)} tried ${ports.length} different closed ports on the Pi within 10 minutes (${ports.sort((a, b) => a - b).slice(0, 8).join(', ')}${ports.length > 8 ? '…' : ''}). That's what a port scan looks like.`);
  } else {
    noteOnce('refused', ip, 10 * 60_000, () => netlog('refused', `The Pi's firewall refused ${deviceName(ip)} on ${proto ?? ''} port ${port ?? '?'}`, { lvl: 'traffic', ips: [ip] }));
  }
}

/** A failed sign-in (what: 'Campfire sign-in' | 'invite code' | 'SSH login'). */
export function noteFailure(ip, what) {
  ip = cleanIp(ip);
  if (!ip) return;
  const list = push(fails, ip, { at: Date.now(), what });
  recentOnly(list, GUESS_WINDOW);
  if (list.length >= GUESS_FAILS) {
    const kinds = [...new Set(list.map((x) => x.what))].join(', ');
    raise(ip, 'guess', `${deviceName(ip)} failed to sign in ${list.length} times in 10 minutes (${kinds}). Someone may be guessing passwords.`);
  }
}

/** One line of the SSH server's log. */
export function parseSsh(line) {
  let m = /Accepted (\w+) for (\S+) from ([\d.]+)/.exec(line);
  if (m) return { ok: true, method: m[1], user: m[2], ip: m[3] };
  m = /Invalid user (\S*) from ([\d.]+)/.exec(line) ?? /authenticating user (\S+) ([\d.]+) port \d+ \[preauth\]/.exec(line) ?? /Failed \w+ for (?:invalid user )?(\S+) from ([\d.]+)/.exec(line) ?? /maximum authentication attempts exceeded for (?:invalid user )?(\S+) from ([\d.]+)/.exec(line);
  if (m) return { ok: false, user: m[1], ip: m[2] };
  return null;
}
function onSshLine(line) {
  const s = parseSsh(line);
  if (!s) return;
  if (s.ok) netlog('ssh-login', `SSH login to the Pi as "${s.user}" from ${deviceName(s.ip)} (${s.method === 'publickey' ? 'with a key' : s.method})`, { lvl: 'security', ips: [s.ip] });
  else {
    noteOnce('ssh-fail', s.ip, 10 * 60_000, () => netlog('ssh-fail', `Refused an SSH login as "${s.user}" from ${deviceName(s.ip)}`, { lvl: 'warn', ips: [s.ip] }));
    noteFailure(s.ip, 'SSH login');
  }
}
let nwLogAt = 0; // when Campfire's own firewall log was last heard from
function onFirewallLine(line) {
  const r = parseFirewall(line);
  if (!r || !r.src || r.dst !== config.host || (iface && r.iface !== iface.name)) return;
  // Both logs can record the same packet: while ours is working, ufw's is left out.
  if (r.log === 'nw') nwLogAt = Date.now();
  else if (Date.now() - nwLogAt < 3600_000) return;
  noteRefused(r.src, r.port, r.proto);
}

/** Follow a system log (journalctl -f) line by line; restarts it if it stops. Linux only. */
function follow(args, onLine) {
  if (process.platform !== 'linux') return;
  const start = () => {
    const child = spawn('journalctl', ['-f', '-n', '0', '-o', 'cat', ...args], { stdio: ['ignore', 'pipe', 'ignore'] });
    let buf = '';
    child.stdout.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { onLine(l); } catch { /* one bad line */ } }
    });
    child.on('error', () => {});
    child.on('exit', () => setTimeout(start, 30_000).unref());
  };
  start();
}

/** For tests: feed log lines without a journal. */
export const _threat = { onFirewallLine, onSshLine, noteRefused, alerts, setIface: (x) => { iface = x; } };


function userIps() {
  const m = new Map();
  for (const s of ioRef?.sockets.sockets.values() ?? []) {
    const ip = cleanIp(s.handshake.address);
    const l = m.get(s.data.userId) ?? [];
    if (!l.includes(ip)) l.push(ip);
    m.set(s.data.userId, l);
  }
  return m;
}
// ---------------- exposure check ("check my computer") ----------------
//
// Someone asks the Pi to knock on the doors of the computer they're using, over ZeroTier: the
// ports worms and attackers try first. It's the view anyone else on the network has of it. Only
// your own computer can be checked (the address your app connects from), and only you see the
// answer: a list of what's open is a map for an attacker.

const EXPOSE_PORTS = [
  [21, 'FTP', 'high', 'Passwords sent in the clear; old servers are easy to break into.'],
  [22, 'SSH remote login', 'medium', 'Remote login. Fine if on purpose, with keys or a strong password.'],
  [23, 'Telnet', 'high', 'Unencrypted remote login. Nothing should have it open.'],
  [80, 'Web server', 'medium', 'Something serves web pages. Fine if you meant it.'],
  [135, 'Windows RPC', 'high', 'A long-time worm target. Home network only.'],
  [139, 'Windows file sharing (NetBIOS)', 'high', 'Old file sharing that worms spread through.'],
  [443, 'Web server (HTTPS)', 'medium', 'Something serves web pages. Fine if you meant it.'],
  [445, 'Windows file sharing (SMB)', 'high', 'Shared folders: how WannaCry spread.'],
  [1433, 'SQL Server', 'high', 'A database open to the network.'],
  [3000, 'Dev web server', 'medium', 'Often a coding project left running.'],
  [3306, 'MySQL', 'high', 'A database open to the network.'],
  [3389, 'Remote Desktop', 'high', 'Full remote control; heavily attacked.'],
  [5000, 'Dev web server', 'medium', 'Often a coding project left running.'],
  [5432, 'PostgreSQL', 'high', 'A database open to the network.'],
  [5900, 'VNC screen sharing', 'high', 'Remote control, often weakly protected.'],
  [5985, 'Windows Remote Management', 'high', 'Runs commands remotely.'],
  [6379, 'Redis', 'high', 'A database that often has no password.'],
  [8000, 'Dev web server', 'medium', 'Often a coding project left running.'],
  [8080, 'Web server (alternate)', 'medium', 'Something serves web pages. Fine if you meant it.'],
  [8888, 'Jupyter notebook', 'medium', 'Without a password, anyone can run code on this computer.'],
  [9100, 'Printer', 'low', 'Usually harmless.'],
  [11434, 'Ollama (local AI)', 'medium', 'Anyone who reaches it can use it.'],
  [25565, 'Minecraft server', 'low', 'Fine if you\'re hosting on purpose.'],
  [27017, 'MongoDB', 'high', 'A database that often has no password.'],
];
const exposure = new Map(); // ip -> { at, running }

function probe(ip, port, ms = 1500) {
  return new Promise((resolve) => {
    const s = net.connect({ host: ip, port });
    const done = (r) => { s.destroy(); resolve(r); };
    s.setTimeout(ms, () => done('quiet'));
    s.once('connect', () => done('open'));
    s.once('error', (e) => done(e.code === 'ECONNREFUSED' ? 'closed' : 'quiet'));
  });
}

async function checkExposure(ip, uid) {
  const results = new Array(EXPOSE_PORTS.length);
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < EXPOSE_PORTS.length) { const i = next++; results[i] = await probe(ip, EXPOSE_PORTS[i][0]); }
  }));
  const open = EXPOSE_PORTS.filter((_, i) => results[i] === 'open').map(([port, name, risk, why]) => ({ port, name, risk, why }));
  const closed = results.filter((r) => r === 'closed').length;
  const quiet = results.filter((r) => r === 'quiet').length;
  const verdict = open.some((o) => o.risk === 'high') ? 'risky' : open.length ? 'open' : quiet === results.length ? 'stealth' : 'closed';
  netlog('exposure', `${nameOf(uid)} checked how their computer ${ip} looks from the network: ${open.length ? `${open.length} service${open.length === 1 ? '' : 's'} open` : 'nothing open'}`, { lvl: 'security', ips: [ip], uid });
  return { ip, at: Date.now(), verdict, open, closed, quiet, checked: EXPOSE_PORTS.length };
}

function requestExposure(user) {
  const ip = user.ip;
  const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
  if (!IPV4.test(ip ?? '') || ip === config.host) fail('This only works from a computer');
  // On the Pi: ZeroTier addresses only (that's the network the check is about).
  if (iface && !inSubnet(ip, iface)) fail('Open Campfire from a computer on ZeroTier to check it');
  const e = exposure.get(ip);
  if (e?.running) fail('Already checking');
  if (e && Date.now() - e.at < 60_000) fail('Checked a moment ago: try again in a minute');
  exposure.set(ip, { at: Date.now(), running: true });
  checkExposure(ip, user.id).then((r) => {
    exposure.set(ip, { at: Date.now(), running: false });
    ioRef?.to(`user:${user.id}`).emit('net:exposure', r); // only to the person who asked
  }, () => exposure.set(ip, { at: Date.now(), running: false }));
}

function deviceName(ip) {
  if (known.devices[ip]?.label) return `${known.devices[ip].label} (${ip})`;
  const uids = [...new Set([...ioRef?.sockets.sockets.values() ?? []].filter((s) => cleanIp(s.handshake.address) === ip).map((s) => s.data.userId))];
  if (uids.length) return `${uids.map(nameOf).join(' & ')}'s ${ip}`;
  return ip;
}

function noteDevices(m) {
  const fresh = [...m.keys()].filter((ip) => !known.devices[ip]?.scanned);
  if (!fresh.length) return;
  for (const ip of fresh) Object.assign((known.devices[ip] ??= { first: Date.now() }), { scanned: true });
  if (!known.scannedOnce) {
    // The very first scan finds everyone at once: one line, not one alarm per device.
    known.scannedOnce = Date.now();
    netlog('first-scan', `First look at the network: ${m.size} device${m.size === 1 ? '' : 's'} on ZeroTier (${[...m.keys()].join(', ')})`, { lvl: 'security', ips: [...m.keys()] });
  } else {
    for (const ip of fresh) netlog('device-new', `A device the Pi hasn't seen before appeared on the network: ${ip}`, { lvl: 'security', ips: [ip] });
  }
  saveKnown();
}

/** Remember who uses each address, so a device keeps a name while its app is closed. */
function rememberUser(ip, uid, client) {
  const k = (known.devices[ip] ??= { first: Date.now() });
  if (k.users?.includes(uid) && (!client || k.clients?.includes(client))) return;
  if (!k.users?.includes(uid)) k.users = [...(k.users ?? []), uid].slice(-6);
  if (client && !k.clients?.includes(client)) k.clients = [...(k.clients ?? []), client];
  saveKnown();
}

function tick() {
  const ifaceRate = sample();
  const people = {};
  const person = (uid) => (people[uid] ??= { voice: null, cam: false, screen: false, acts: [] });
  for (const v of sources.voice()) Object.assign(person(v.userId), { voice: sources.channelName(v.channelId), cam: !!v.camera, screen: !!v.screen, muted: !!v.muted });
  for (const a of sources.activities()) {
    for (const uid of a.uids) person(uid).acts.push({ type: a.type, name: a.name });
    for (const uid of a.pc?.players ?? []) person(uid).pc = a.pc.title;
  }
  for (const uid of Object.keys(people)) people[uid].name = nameOf(Number(uid));

  const devices = new Map();
  const D = (ip) => {
    if (!devices.has(ip)) devices.set(ip, { ip, clients: [], neigh: neigh.get(ip) ?? null, label: known.devices[ip]?.label ?? null, first: known.devices[ip]?.first ?? null });
    return devices.get(ip);
  };
  for (const s of ioRef.sockets.sockets.values()) {
    const uid = s.data.userId;
    person(uid).name ??= nameOf(uid);
    D(cleanIp(s.handshake.address)).clients.push({ uid, client: clientOf(s.handshake.headers['user-agent']), since: s.handshake.issued });
  }
  for (const ip of neigh.keys()) if (ip !== config.host) D(ip);
  for (const ip of alerts.keys()) if (activeAlerts(ip).length && (!iface || inSubnet(ip, iface))) D(ip);

  // Links to the Pi, by device and part of the app.
  const toPi = new Map();
  for (const c of conns.values()) {
    const key = `${c.ip}|${c.kind}`;
    const f = toPi.get(key) ?? { a: c.ip, b: 'pi', kind: c.kind, up: 0, down: 0, n: 0 };
    f.up += c.up; f.down += c.down; f.n++;
    toPi.set(key, f);
    D(c.ip);
  }
  const flows = [...toPi.values()];
  for (const t of tcpPrev.values()) { D(t.ip); flows.push({ a: t.ip, b: 'pi', kind: 'tcp', service: t.service, port: t.port, inbound: t.inbound, n: t.n, up: null, down: null }); }
  // PC games launched from the Arcade (Ship of Harkinian) connect players by themselves, outside Campfire:
  // draw who's playing with whom, from whoever started it to each other player. No byte counts.
  const ipsNow = userIps();
  for (const a of sources.activities()) {
    const pc = a.pc;
    if (!pc || pc.players.length < 2) continue;
    const lead = pc.players.includes(pc.by) ? pc.by : pc.players[0];
    const la = ipsNow.get(lead)?.[0];
    for (const uid of pc.players) {
      const ip = ipsNow.get(uid)?.[0];
      if (uid === lead || !la || !ip || ip === la) continue;
      D(la); D(ip);
      flows.push({ a: la, b: ip, kind: 'pcgame', title: pc.title, since: pc.startedAt, up: null, down: null });
    }
  }
  for (const l of p2p.values()) if (!l.fresh) {
    D(l.a); D(l.b);
    flows.push({ a: l.a, b: l.b, kind: l.tag, kinds: [...l.kinds], up: l.ab, down: l.ba, since: l.since, bytes: l.bytes });
  }
  for (const d of devices.values()) {
    d.users = [...new Set(d.clients.map((c) => c.uid))];
    d.seenIds = known.devices[d.ip]?.users ?? [];
    d.seen = d.seenIds.map(nameOf);
    d.alerts = activeAlerts(d.ip);
    const ref = recentOnly(refused.get(d.ip) ?? [], DAY);
    d.refused = ref.length ? { n: ref.length, ports: [...new Set(ref.map((r) => r.port).filter(Boolean))].slice(0, 12) } : null;
  }

  lastTick = {
    at: Date.now(),
    server: { ip: config.host, port: config.port, name: config.serverName, iface: iface?.name ?? null, subnet: iface?.cidr ?? null, platform: `${os.platform()} ${os.arch()}`, uptime: Math.round(process.uptime()), rate: ifaceRate, linux: process.platform === 'linux' },
    devices: [...devices.values()].sort((x, y) => ipNum(x.ip) - ipNum(y.ip)),
    flows,
    people,
  };
  emitTick();
}

// ---------- Why can't someone connect? ----------
// Three views of a friend who can't get in, from the outside in:
//   1. Is their computer on the ZeroTier network at all? Every minute the Pi knocks on each
//      friend's computer (a TCP connection attempt, any port) and reads its ARP table: an answer
//      at the network layer means ZeroTier carries packets between them, whatever their firewall
//      does with the knock. Logged when a computer drops off and comes back.
//   2. With ZeroTier's local API (optional, see deploy/README.md): is the link direct, or relayed
//      through ZeroTier's own servers (slow, and the usual sign of a router that won't let
//      ZeroTier through)? Logged when that changes.
//   3. Their desktop app (1.4.2+) keeps a diary of the times it couldn't reach the Pi (when, the
//      error, whether ZeroTier on that PC had an address) and hands it over the next time it
//      connects. And when a computer reaches the Pi but the encrypted handshake fails (a pinned
//      certificate that doesn't match, say), that's logged as it happens.

const REACH_EVERY = 60_000;
const REACH_SETTLE = 9000;  // ARP gives up after about 3 s of probes, once the 5 s delay is over
const reachState = new Map(); // ip -> { on, since, downs }
const fmtWhen = (t) => new Date(t).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Friends' computers worth watching: addresses someone used Campfire from, not phones (they sleep). */
function watchedDevices() {
  return Object.entries(known.devices)
    .filter(([ip, d]) => ip !== config.host && d.users?.length && !(d.clients?.length && d.clients.every((c) => c === 'phone')))
    .map(([ip, d]) => ({ ip, users: d.users }));
}
const ownerOf = (d) => d.users.map(nameOf).join(' & ');

async function checkReach() {
  if (process.platform !== 'linux' || !iface || !ioRef) return;
  const live = new Set([...ioRef.sockets.sockets.values()].map((s) => cleanIp(s.handshake.address)));
  const devs = watchedDevices();
  const knock = devs.filter((d) => !live.has(d.ip));
  const answered = new Set();
  await Promise.all(knock.map((d) => probe(d.ip, config.port, 2500).then((r) => { if (r !== 'quiet') answered.add(d.ip); })));
  if (knock.length) await new Promise((r) => setTimeout(r, REACH_SETTLE));
  readNeighbours(iface, (m) => {
    for (const d of devs) {
      const st = m.get(d.ip);
      const on = live.has(d.ip) || answered.has(d.ip) || st === 'REACHABLE' ? true : st === 'FAILED' || st === 'INCOMPLETE' || !st ? false : null;
      if (on === null) continue; // ARP still making up its mind
      const prev = reachState.get(d.ip);
      if (!prev) { reachState.set(d.ip, { on, since: Date.now(), downs: on ? 0 : 1 }); continue; }
      if (on) {
        if (!prev.on) netlog('zt-back', `${ownerOf(d)}'s computer ${d.ip} is reachable over ZeroTier again (it wasn't since ${fmtWhen(prev.since)}, ${fmtDur(Date.now() - prev.since)})`, { lvl: 'app', ips: [d.ip], uid: d.users[0] });
        if (!prev.on) prev.since = Date.now();
        prev.on = true; prev.downs = 0;
      } else if (prev.on && ++prev.downs >= 2) {
        // Two misses in a row, so a single lost knock doesn't count.
        const since = Date.now() - REACH_EVERY;
        netlog('zt-gone', `${ownerOf(d)}'s computer ${d.ip} dropped off ZeroTier: the Pi can't reach it (off, asleep, or ZeroTier isn't connected on it)`, { lvl: 'app', ips: [d.ip], uid: d.users[0] });
        Object.assign(prev, { on: false, since });
      }
    }
  });
}

// ZeroTier's local API, if the Pi gave Campfire its token (data/zerotier-authtoken.secret).
const ZT_TOKEN_FILE = path.join(DATA_DIR, 'zerotier-authtoken.secret');
const ztPaths = new Map(); // ip -> 'direct' | 'relayed'
let ztNoted = false;
/** A ZeroTier MAC back to the node address it was made from (ZeroTier's MAC::toAddress). */
export function ztAddressOfMac(mac, nwidHex) {
  const nwid = BigInt(`0x${nwidHex}`);
  let a = BigInt(`0x${mac.replace(/[:-]/g, '')}`) & 0xffffffffffn;
  a ^= ((nwid >> 8n) & 0xffn) << 32n; a ^= ((nwid >> 16n) & 0xffn) << 24n; a ^= ((nwid >> 24n) & 0xffn) << 16n;
  a ^= ((nwid >> 32n) & 0xffn) << 8n; a ^= (nwid >> 40n) & 0xffn;
  return a.toString(16).padStart(10, '0');
}
async function checkZtPaths() {
  let token;
  try { token = fs.readFileSync(ZT_TOKEN_FILE, 'utf8').trim(); } catch { return; }
  const get = async (p) => {
    const r = await fetch(`http://127.0.0.1:9993${p}`, { headers: { 'X-ZT1-Auth': token }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`ZeroTier's API said ${r.status}`);
    return r.json();
  };
  try {
    const [nets, peers] = await Promise.all([get('/network'), get('/peer')]);
    const net = nets.find((n) => (n.assignedAddresses ?? []).some((a) => a.startsWith(`${config.host}/`)));
    if (!net) return;
    const byAddr = new Map(peers.map((p) => [p.address, p]));
    if (!ztNoted) { ztNoted = true; netlog('zt-api', `Reading ZeroTier's own view of each link (network ${net.id})`, { lvl: 'security' }); }
    for (const d of watchedDevices()) {
      const mac = neighMac.get(d.ip);
      const peer = mac && byAddr.get(ztAddressOfMac(mac, net.id));
      if (!peer) continue;
      const direct = (peer.paths ?? []).some((x) => x.active && !x.expired);
      const now = direct ? 'direct' : 'relayed';
      const was = ztPaths.get(d.ip);
      ztPaths.set(d.ip, now);
      if (was === now || (!was && direct)) continue;
      const lat = peer.latency >= 0 ? `, ${peer.latency} ms` : '';
      netlog(direct ? 'zt-direct' : 'zt-relayed', direct
        ? `${ownerOf(d)}'s computer ${d.ip} has a direct ZeroTier link to the Pi again${lat}`
        : `${ownerOf(d)}'s computer ${d.ip} can only reach the Pi through ZeroTier's relay servers${lat}: slow, and it can stop working altogether. Usually their router or firewall blocking ZeroTier (UDP 9993).`,
        { lvl: direct ? 'app' : 'warn', ips: [d.ip], uid: d.users[0] });
    }
  } catch (e) {
    noteOnce('zt-api-fail', 'pi', 6 * 3600_000, () => netlog('zt-api-fail', `Couldn't read ZeroTier's API: ${e.message}`, { lvl: 'warn' }));
  }
}

/** A desktop app's diary of failed attempts (see desktop/main.js), handed over when it connects. */
function onReachReport(list, { uid, ip, client }) {
  if (!Array.isArray(list)) return;
  for (const o of list.slice(0, 20)) {
    const from = Number(o?.from), to = Number(o?.to), tries = Number(o?.tries) || 0;
    if (!(from > 0 && to >= from && to <= Date.now() + 60_000 && Date.now() - from < 30 * DAY)) continue;
    const errors = Object.entries(o.errors ?? {}).filter(([k, n]) => typeof k === 'string' && Number(n) > 0).slice(0, 4)
      .map(([k, n]) => `${String(k).replace(/[^\w .:()-]/g, '').slice(0, 60)}${tries > 1 ? ` ×${Number(n)}` : ''}`);
    const zt = o.zt ?? {};
    const ztNote = zt.none && !zt.up ? '; ZeroTier on their computer had no Campfire address the whole time'
      : zt.none ? `; ZeroTier on their computer had no Campfire address for ${zt.none} of those tries`
      : zt.up ? '; ZeroTier on their computer was connected' : '';
    const start = o.startup ? ' (from when the app started)' : '';
    netlog('reach-fail', `${nameOf(uid)}'s ${client} couldn't reach the Pi from ${fmtWhen(from)} to ${fmtWhen(to)}${start}: ${fmtDur(to - from)}, ${tries} tr${tries === 1 ? 'y' : 'ies'} (${errors.join(', ') || 'no error given'})${ztNote}`, { lvl: 'warn', ips: [ip], uid });
  }
}

export function attachNetwatch(server, io) {
  ioRef = io;
  iface = ztInterface();

  server.on('secureConnection', (s) => {
    const c = { ip: cleanIp(s.remoteAddress), kind: 'web', uid: null, since: Date.now(), r: 0, w: 0, up: 0, down: 0 };
    conns.set(s, c);
    const burst = recentOnly(push(opened, c.ip, { at: Date.now() }, 1000), FLOOD_WINDOW);
    if (burst.length >= FLOOD_CONNS) raise(c.ip, 'flood', `${deviceName(c.ip)} opened ${burst.length} connections to Campfire within a minute (an app normally needs a handful). Something on it may be hammering the Pi.`);
    s.once('close', () => conns.delete(s));
  });
  // Reached the Pi but the encrypted handshake failed: a certificate the app doesn't trust, an
  // old app, or something that isn't Campfire knocking. Once per address per 10 minutes.
  server.on('tlsClientError', (err, s) => {
    const ip = cleanIp(s?.remoteAddress);
    if (!ip) return;
    noteOnce('tls-fail', ip, 10 * 60_000, () => netlog('tls-fail', `${deviceName(ip)} reached the Pi, but the encrypted handshake failed (${err?.code || err?.message || 'no reason given'})`, { lvl: 'warn', ips: [ip] }));
  });
  server.on('request', (req, res) => {
    const c = conns.get(req.socket);
    if (!c) return;
    c.kind = kindOf(req.url);
    const s = req.socket, r0 = s.bytesRead, w0 = s.bytesWritten;
    res.once('finish', () => {
      const up = s.bytesRead - r0, down = s.bytesWritten - w0;
      if (Math.max(up, down) < BIG_TRANSFER) return;
      const kind = kindOf(req.url);
      if (kind === 'web') return; // the app loading itself: app-connect already says so
      const u = c.uid ? { id: c.uid } : userOfReq(req);
      if (u) c.uid = u.id;
      netlog('transfer', up > down ? `${nameOf(u?.id)} sent ${fmtBytes(up)} of ${WHAT[kind]} to the Pi` : `${nameOf(u?.id)} downloaded ${fmtBytes(down)} of ${WHAT[kind]} from the Pi`, { lvl: 'traffic', ips: [c.ip], uid: u?.id ?? null });
    });
  });
  server.on('upgrade', (req, s) => {
    const c = conns.get(s);
    if (!c) return;
    c.kind = kindOf(req.url);
    if (c.kind !== 'showdown') return;
    const u = userOfReq(req);
    if (!u) return;
    const since = Date.now();
    netlog('showdown-open', `${u.display_name} connected to the Showdown battle server on the Pi`, { ips: [c.ip], uid: u.id });
    s.once('close', () => netlog('showdown-close', `${u.display_name} left Showdown after ${fmtDur(Date.now() - since)}`, { ips: [c.ip], uid: u.id }));
  });

  io.on('connection', (socket) => {
    const uid = socket.data.userId;
    const ip = cleanIp(socket.handshake.address);
    const client = clientOf(socket.handshake.headers['user-agent']);
    const since = Date.now();
    rememberUser(ip, uid, client);
    netlog('app-connect', `${nameOf(uid)} connected from ${ip} (${client})`, { ips: [ip], uid });
    if (watching()) socket.emit('net:watch', { on: true });
    socket.on('net:reach', (list) => onReachReport(list, { uid, ip, client }));
    socket.on('net:report', (r) => {
      const flows = cleanReport(r);
      if (flows) reports.set(socket.id, { at: Date.now(), uid, ip, flows });
    });
    // "Check my computer" from anywhere in the app (the security check-up), not just NET//WATCH.
    socket.on('net:expose', (_payload, ack) => {
      if (typeof ack !== 'function') ack = () => {};
      try { requestExposure({ id: uid, ip }); ack({ ok: true }); } catch (e) { ack({ error: e.expose ? e.message : 'Couldn\'t start the check' }); }
    });
    socket.on('disconnect', (why) => {
      reports.delete(socket.id);
      netlog('app-disconnect', `${nameOf(uid)} disconnected from ${ip} after ${fmtDur(Date.now() - since)}${why === 'ping timeout' ? ' (stopped answering: asleep or lost connection?)' : ''}`, { ips: [ip], uid });
    });
  });

  // Threat watch: the firewall's refusals and the SSH server's logins.
  follow(['-k'], onFirewallLine);
  follow(['-u', 'ssh'], onSshLine);

  const scan = () => readNeighbours(iface, (m, macs) => { neigh = m; for (const [ip, mac] of macs ?? []) neighMac.set(ip, mac); noteDevices(m); });
  scan();
  setInterval(scan, 30000).unref();
  setInterval(() => { checkReach().catch(() => {}); checkZtPaths(); }, REACH_EVERY).unref();
  setInterval(() => { if (watching()) { scan(); tick(); } else sample(); }, TICK_MS).unref();
  netlog('server-start', `Campfire started on ${config.host}:${config.port}${iface ? ` (ZeroTier adapter ${iface.name}, ${iface.cidr})` : ''}`, { lvl: 'security', ips: [config.host] });
}
