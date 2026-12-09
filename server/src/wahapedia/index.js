import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../config.js';
import { requireAuth } from '../auth.js';
import { parseCsv, download, UA } from './csv.js';
import { buildForty, FORTY_FILES, FORTY11_FILES } from './forty.js';
import { buildOld, OLD9_FILES, OLD8_FILES } from './old.js';
import { buildAos, AOS_FILES } from './aos.js';

/**
 * 40,000: the rules data for the "40,000" activity, for every game and edition Wahapedia
 * (https://wahapedia.ru/) publishes a data export for.
 *
 * Wahapedia publishes each edition's data as linked CSV files for people building tools like this
 * one. The server downloads an edition the first time someone opens it, joins the files into one
 * pack per faction (forty.js, old.js, aos.js) and keeps the packs in data/wahapedia/<edition>/, so
 * everyone reads them from here and the site is only asked when something changed: Last_update.csv
 * is checked at most every 6 hours, and only when someone has the activity open. 8th edition has
 * no Last_update.csv (it's an archive): it's downloaded once.
 *
 * The core rules aren't in the export: the server fetches each edition's core rules page, keeps a
 * copy (refreshed weekly) and the page picks the rules out of it (public/js/activities/w40kHtml.js).
 *
 * Not here: Kill Team, Horus Heresy and older Age of Sigmar have no data export, and the
 * Combat Patrol sections (wh40k10ed_cp, wh40k11ed_cp) aren't public.
 *
 * Routes (signed in):
 *   GET /api/wh/editions            [{ id, game, edition, builder }]
 *   GET /api/wh/:ed/index           { updated, checked, factions: [{ id, name, units }], core: { strats } }
 *   GET /api/wh/:ed/faction/:id     the faction's pack
 *   GET /api/wh/:ed/rules           { fetched, html } the core rules page, scripts and styles removed
 */

const SITE = 'https://wahapedia.ru/';
export const EDITIONS = [
  { id: '40k-11', game: 'Warhammer 40,000', edition: '11th edition', builder: 'forty11', base: 'wh40k11ed', files: FORTY11_FILES, build: buildForty, rules: 'the-rules/core-rules/' },
  { id: '40k-10', game: 'Warhammer 40,000', edition: '10th edition', builder: 'forty10', base: 'wh40k10ed', files: FORTY_FILES, build: buildForty, rules: 'the-rules/core-rules/' },
  { id: '40k-9', game: 'Warhammer 40,000', edition: '9th edition', builder: 'old9', base: 'wh40k9ed', files: OLD9_FILES, build: buildOld, rules: 'the-rules/core-rules/' },
  { id: '40k-8', game: 'Warhammer 40,000', edition: '8th edition', builder: 'old8', base: 'wh40k8ed', files: OLD8_FILES, build: buildOld, rules: 'the-rules/core-rules/', archive: true },
  { id: 'aos-4', game: 'Warhammer Age of Sigmar', edition: '4th edition', builder: 'aos4', base: 'aos4', files: AOS_FILES, build: buildAos, rules: 'the-rules/the-core-rules/' },
];
const CHECK_EVERY = 6 * 3600 * 1000;
const RULES_EVERY = 7 * 24 * 3600 * 1000;
const ROOT = path.join(DATA_DIR, 'wahapedia');
const FACTION_ID = /^[A-Za-z0-9]{1,10}$/;

/** Per edition: what's loaded and when it was last checked. */
const state = new Map(EDITIONS.map((e) => [e.id, { ed: e, index: null, packs: new Map(), checkedAt: 0, syncing: null, rules: null, rulesP: null }]));

// One download at a time across every edition: it's a hobby site.
let queue = Promise.resolve();
const inTurn = (fn) => { const p = queue.then(fn, fn); queue = p.catch(() => {}); return p; };

const dirOf = (ed) => path.join(ROOT, ed.id);

function loadFromDisk(s) {
  try {
    const dir = dirOf(s.ed);
    const idx = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
    const m = new Map();
    for (const f of idx.factions) m.set(f.id, fs.readFileSync(path.join(dir, `${f.id}.json`), 'utf8'));
    s.index = idx;
    s.packs = m;
    if (s.ed.archive) s.checkedAt = Infinity;
  } catch { /* nothing kept yet */ }
}

function saveToDisk(ed, idx, m) {
  const dir = dirOf(ed);
  const tmp = `${dir}.new`;
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  for (const [id, json] of m) fs.writeFileSync(path.join(tmp, `${id}.json`), json);
  fs.writeFileSync(path.join(tmp, 'index.json'), JSON.stringify(idx));
  try { fs.copyFileSync(path.join(dir, 'rules.json'), path.join(tmp, 'rules.json')); } catch { /* no rules page kept yet */ }
  fs.rmSync(dir, { recursive: true, force: true });
  fs.renameSync(tmp, dir);
}

async function sync(s) {
  const { ed } = s;
  const base = `${SITE}${ed.base}/`;
  const stamp = ed.archive ? 'archive' : parseCsv(await download(base, 'Last_update'))[0]?.last_update ?? '';
  s.checkedAt = ed.archive ? Infinity : Date.now();
  if (s.index && stamp && stamp === s.index.updated) return;
  const T = {};
  for (const name of ed.files) T[name] = parseCsv(await download(base, name));
  const built = ed.build(T, stamp === 'archive' ? '' : stamp);
  saveToDisk(ed, built.index, built.packs);
  s.index = built.index;
  s.packs = built.packs;
  console.log(`40,000: Wahapedia ${ed.game} ${ed.edition} data updated (${stamp}), ${s.index.factions.length} factions`);
}

/** Make sure an edition has data (waits for the first download) and refresh it in the background when due. */
async function ready(s) {
  if (!s.index) loadFromDisk(s);
  const due = Date.now() - s.checkedAt > CHECK_EVERY;
  if (due && !s.syncing) {
    s.syncing = inTurn(() => sync(s)).catch((e) => {
      s.checkedAt = Date.now() - CHECK_EVERY + 10 * 60 * 1000; // try again in 10 minutes
      console.warn(`40,000: Wahapedia ${s.ed.id} sync failed: ${e.message}`);
      if (!s.index) throw e;
    }).finally(() => { s.syncing = null; });
  }
  if (!s.index) {
    await s.syncing;
    if (!s.index) throw new Error('no data yet, try again in a few minutes');
  }
}

/** The core rules page, without its scripts, styles and anything outside <body>. */
export function trimRulesPage(html) {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  return body
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
}

async function fetchRules(s) {
  const res = await fetch(`${SITE}${s.ed.base}/${s.ed.rules}`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000), redirect: 'follow' });
  if (!res.ok) throw new Error(`Wahapedia said ${res.status} for the core rules`);
  const rules = { fetched: Date.now(), html: trimRulesPage(await res.text()) };
  if (rules.html.length < 2000) throw new Error('the core rules page came back empty');
  fs.mkdirSync(dirOf(s.ed), { recursive: true });
  fs.writeFileSync(path.join(dirOf(s.ed), 'rules.json'), JSON.stringify(rules));
  s.rules = rules;
  return rules;
}

/** The kept copy of the core rules, fetching it if there's none and refreshing it if it's a week old. */
async function rulesPage(s) {
  if (!s.rules) {
    try { s.rules = JSON.parse(fs.readFileSync(path.join(dirOf(s.ed), 'rules.json'), 'utf8')); } catch { /* not kept yet */ }
  }
  const stale = !s.rules || Date.now() - s.rules.fetched > RULES_EVERY;
  if (stale && !s.rulesP) {
    s.rulesP = inTurn(() => fetchRules(s)).catch((e) => {
      console.warn(`40,000: Wahapedia ${s.ed.id} core rules fetch failed: ${e.message}`);
      if (s.rules) s.rules.fetched = Date.now() - RULES_EVERY + 3600 * 1000; // keep the old copy, try again in an hour
      else throw e;
    }).finally(() => { s.rulesP = null; });
  }
  if (!s.rules) await s.rulesP;
  return s.rules;
}

export function wahapediaRoutes(app) {
  const fail = (res, e, status = 502) => res.status(status).json({ error: status === 502 ? `Couldn't get the rules from Wahapedia: ${e.message}` : e.message });
  const edition = (req, res) => {
    const s = state.get(req.params.ed);
    if (!s) fail(res, new Error('No such game or edition'), 404);
    return s;
  };
  app.get('/api/wh/editions', requireAuth, (_req, res) => {
    res.json(EDITIONS.map((e) => ({ id: e.id, game: e.game, edition: e.edition, builder: e.builder, site: `${SITE}${e.base}/`, rules: `${SITE}${e.base}/${e.rules}` })));
  });
  app.get('/api/wh/:ed/index', requireAuth, async (req, res) => {
    const s = edition(req, res);
    if (!s) return;
    try { await ready(s); res.json({ ...s.index, checked: Number.isFinite(s.checkedAt) ? s.checkedAt : null }); } catch (e) { fail(res, e); }
  });
  app.get('/api/wh/:ed/faction/:id', requireAuth, async (req, res) => {
    const s = edition(req, res);
    if (!s) return;
    try {
      await ready(s);
      const id = req.params.id;
      const json = FACTION_ID.test(id) && s.packs.get(id);
      if (!json) return fail(res, new Error('No such faction'), 404);
      res.type('application/json').send(json);
    } catch (e) { fail(res, e); }
  });
  app.get('/api/wh/:ed/rules', requireAuth, async (req, res) => {
    const s = edition(req, res);
    if (!s) return;
    try { res.json(await rulesPage(s)); } catch (e) { fail(res, e); }
  });
}
