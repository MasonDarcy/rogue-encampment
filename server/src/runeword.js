import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { DATA_DIR } from './config.js';
import { requireAuth } from './auth.js';

/**
 * The Runeword WoW server (WotLK, on Mason's PC: C:\dev\wotlk-server), seen from here.
 *
 * 1. A log in #general: it's up, it's restarting (and why), it went down, its PC is off, a new client
 *    update. Nothing on the PC has to tell us, so a crash or a power cut is noticed too: every 15 s we
 *    try the world server's port over ZeroTier, and the launcher's update server (8090) gives the rest:
 *      /manifest.json   the client update's version and news
 *      /status.json     { event: 'restart', reason, at }, written by deploy-server.ps1 before it restarts
 *    Set up by data/runeword.json: { "host": "10.62.26.7" } (port, updates and every can be given too, for testing). Without that file there is no watching.
 *    What was last said is kept in data/runeword/watch.json, so restarting Campfire repeats nothing.
 *
 * 2. The Runeword Summit and the Bestiary, for the activity: whole pages built on the PC
 *    (wotlk-server\custom-sql\publish_site.py), kept in data/runeword/ and refreshed from there, with the
 *    heroes' and nemeses' snapshots (publish_nemeses.py) beside them. Members only.
 */

const DIR = path.join(DATA_DIR, 'runeword');
const WATCH_FILE = path.join(DIR, 'watch.json');
const EVERY = 15_000;
const MANIFEST_EVERY = 120_000;
const FAILS = 3;                   // misses in a row before it counts as down (a planned restart: the first)
const PLANNED_FOR = 10 * 60_000;   // how long a restart notice explains the port being closed
const HOURLY_MAX = 12;             // a server crashing over and over doesn't fill the channel

const config = () => { try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'runeword.json'), 'utf8')); } catch { return null; } };

// { up, since, version, planned }: planned is the reason of the restart under way
let state = { up: null, since: null, version: null, planned: null };
try { state = { ...state, ...JSON.parse(fs.readFileSync(WATCH_FILE, 'utf8')) }; } catch { /* first run */ }
function save() {
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(WATCH_FILE, JSON.stringify(state)); } catch (e) { console.warn('[runeword] save', e.message); }
}

const knock = (host, port) => new Promise((resolve) => {
  const s = net.connect({ host, port });
  const done = (ok) => { s.destroy(); resolve(ok); };
  s.setTimeout(5000, () => done(false));
  s.once('connect', () => done(true));
  s.once('error', () => done(false));
});
async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return JSON.parse((await r.text()).replace(/^\uFEFF/, '')); // PowerShell may write a BOM
}

const span = (ms) => {
  const m = Math.round(ms / 60_000);
  if (m < 1) return 'under a minute';
  if (m < 90) return `${m} min`;
  return m < 48 * 60 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`;
};
const oneLine = (s, max) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > max ? `${t.slice(0, max - 1)}…` : t; };

/** The notes of update `v` in news.txt: the lines under "UPDATE vN:", up to the next blank line or update. */
export function notesOf(news, v) {
  const lines = String(news ?? '').split(/\r?\n/);
  const i = lines.findIndex((l) => new RegExp(`^UPDATE v${v}\\b`).test(l));
  if (i < 0) return [];
  const out = [];
  for (const l of lines.slice(i + 1)) { if (!l.trim() || /^UPDATE v/.test(l)) break; out.push(oneLine(l.replace(/^\s*-\s*/, ''), 220)); }
  return out;
}

/** Start watching; say(text) posts a line in the channel. Returns a function that does one check (for tests). */
export function watchRuneword(say) {
  const c = config();
  if (!c?.host) return null;
  const world = c.port ?? 8085, files = `http://${c.host}:${c.updates ?? 8090}`;
  let misses = 0, nextManifest = 0, busy = false;
  const said = [];
  const tell = (text) => {
    const now = Date.now();
    while (said.length && now - said[0] > 3600_000) said.shift();
    if (said.length >= HOURLY_MAX) return;
    said.push(now);
    say(text);
  };

  async function check() {
    if (busy) return;
    busy = true;
    try {
      const now = Date.now();
      if (await knock(c.host, world)) {
        misses = 0;
        if (!state.up) {
          const away = state.since ? span(now - state.since) : null;
          if (state.up === false) tell(state.planned ? `🟢 **Runeword is back up.** The restart took ${away}.` : `🟢 **Runeword is up.**${away ? ` It was down for ${away}.` : ''}`);
          state = { ...state, up: true, since: now, planned: null };
          save();
        }
      } else if (state.up !== false) {
        misses++;
        const reachable = await knock(c.host, c.updates ?? 8090);
        let notice = null;
        if (reachable) { try { const s = await getJson(`${files}/status.json`); if (s.event === 'restart' && now - s.at < PLANNED_FOR) notice = oneLine(s.reason || 'Server update', 200); } catch { /* none written yet */ } }
        if (notice || misses >= FAILS) {
          if (state.up) {
            tell(notice ? `🟠 **Runeword is restarting:** ${notice}`
              : reachable ? '🔴 **Runeword went down** unexpectedly. It restarts by itself, usually within a few minutes.'
                : '⚫ **Runeword is offline:** the PC it runs on isn\'t answering.');
          }
          state = { ...state, up: false, since: state.up === null ? null : now, planned: notice }; // first look: no telling since when
          save();
        }
      }
      if (now >= nextManifest) {
        nextManifest = now + (c.every ? c.every * 2 : MANIFEST_EVERY);
        try {
          const m = await getJson(`${files}/manifest.json`);
          if (Number.isInteger(m.version) && m.version !== state.version) {
            if (state.version && m.version > state.version) {
              const notes = notesOf(m.news, m.version);
              tell([`📦 **Runeword update v${m.version}** is out. Your launcher picks it up.`, ...notes.slice(0, 5).map((n) => `- ${n}`), ...(notes.length > 5 ? [`- …and ${notes.length - 5} more`] : [])].join('\n'));
            }
            state = { ...state, version: m.version };
            save();
          }
        } catch { /* its PC is off, or busy: next time */ }
      }
    } finally { busy = false; }
  }
  setInterval(() => check().catch((e) => console.warn('[runeword]', e.message)), c.every ?? EVERY).unref();
  check().catch(() => {});
  return check;
}

// ---------- the Summit and the Bestiary ----------
// Whole pages with their scripts and styles inline, icons from wowhead's CDN and a Google font.
const PAGE_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: https://wow.zamimg.com",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

export function runewordRoutes(app) {
  app.get('/api/runeword/status', requireAuth, (_req, res) => {
    res.json({ watching: !!config()?.host, up: state.up, since: state.since, version: state.version, planned: state.planned, page: fs.existsSync(path.join(DIR, 'summit.html')) });
  });
  const send = (file, type) => (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (type === 'html') { res.setHeader('Content-Security-Policy', PAGE_CSP); res.setHeader('X-Frame-Options', 'SAMEORIGIN'); }
    fs.readFile(path.join(DIR, file), (e, body) => (e ? res.status(404).json({ error: `No ${file} yet` }) : res.type(type).send(body)));
  };
  // The addresses the pages link each other by.
  app.get('/runewords/', requireAuth, send('summit.html', 'html'));
  app.get('/tricks/', requireAuth, send('bestiary.html', 'html'));
  for (const name of ['nemeses', 'heroes']) app.get(`/runewords/${name}.json`, requireAuth, send(`${name}.json`, 'json'));
}
