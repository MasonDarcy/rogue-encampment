import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../config.js';
import { requireAuth } from '../auth.js';
import { parseCsv, download, UA } from './csv.js';
import { buildForty, FORTY_FILES, FORTY11_FILES } from './forty.js';
import { buildOld, OLD9_FILES, OLD8_FILES } from './old.js';
import { buildAos, AOS_FILES } from './aos.js';
import { officialPage, restrictionsOf, OFFICIAL_PAGES } from './official.js';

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
 * copy (refreshed weekly, and when the edition's data changes) and the page picks the rules out of
 * it (public/js/activities/w40kHtml.js).
 *
 * 11th edition also has Games Workshop's own rules site, which has each update worked in as soon as
 * it's out (Wahapedia can take days): its core rules and update log are fetched the same way,
 * checked daily, and cut down to the rules on the server (official.js). GW's site is the official
 * source: where the two disagree, the activity goes by GW (the Core rules tab opens on GW's copy,
 * and the army builder takes the update log's army-building restrictions over Wahapedia's text).
 *
 * Not here: Kill Team, Horus Heresy and older Age of Sigmar have no data export, and the
 * Combat Patrol sections (wh40k10ed_cp, wh40k11ed_cp) aren't public.
 *
 * Routes (signed in):
 *   GET /api/wh/editions            [{ id, game, edition, builder }]
 *   GET /api/wh/:ed/index           { updated, checked, factions: [{ id, name, units }], core: { strats } }
 *   GET /api/wh/:ed/faction/:id     the faction's pack
 *   GET /api/wh/:ed/rules           { fetched, html } the core rules page, scripts and styles removed
 *   GET /api/wh/:ed/official/:page  { fetched, url, version, date, html } GW's core-rules or update-log
 *   GET /api/wh/:ed/official/update-log?only=restrictions  { version, date, url, restrictions } for
 *                                   the army builder, which puts GW's wording over Wahapedia's
 */

const SITE = 'https://wahapedia.ru/';
export const EDITIONS = [
  { id: '40k-11', game: 'Warhammer 40,000', edition: '11th edition', builder: 'forty11', base: 'wh40k11ed', files: FORTY11_FILES, build: buildForty, rules: 'the-rules/core-rules/', official: 'https://40k-rules.warhammer-community.com/en/' },
  { id: '40k-10', game: 'Warhammer 40,000', edition: '10th edition', builder: 'forty10', base: 'wh40k10ed', files: FORTY_FILES, build: buildForty, rules: 'the-rules/core-rules/' },
  { id: '40k-9', game: 'Warhammer 40,000', edition: '9th edition', builder: 'old9', base: 'wh40k9ed', files: OLD9_FILES, build: buildOld, rules: 'the-rules/core-rules/' },
  { id: '40k-8', game: 'Warhammer 40,000', edition: '8th edition', builder: 'old8', base: 'wh40k8ed', files: OLD8_FILES, build: buildOld, rules: 'the-rules/core-rules/', archive: true },
  { id: 'aos-4', game: 'Warhammer Age of Sigmar', edition: '4th edition', builder: 'aos4', base: 'aos4', files: AOS_FILES, build: buildAos, rules: 'the-rules/the-core-rules/' },
];
const CHECK_EVERY = 6 * 3600 * 1000;
const RULES_EVERY = 7 * 24 * 3600 * 1000;
const OFFICIAL_EVERY = 24 * 3600 * 1000;
const ROOT = path.join(DATA_DIR, 'wahapedia');
const FACTION_ID = /^[A-Za-z0-9]{1,10}$/;

/** Per edition: what's loaded and when it was last checked. */
const state = new Map(EDITIONS.map((e) => [e.id, { ed: e, index: null, packs: new Map(), checkedAt: 0, syncing: null, rules: null, rulesP: null, dataAt: 0, official: new Map() }]));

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
  // The kept rules pages go along (rules.json, official-*.json).
  let kept = [];
  try { kept = fs.readdirSync(dir).filter((n) => n === 'rules.json' || n.startsWith('official-')); } catch { /* nothing kept yet */ }
  for (const n of kept) fs.copyFileSync(path.join(dir, n), path.join(tmp, n));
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
  s.dataAt = Date.now(); // new data: the core rules page may have changed with it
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
  const stale = !s.rules || Date.now() - s.rules.fetched > RULES_EVERY || s.rules.fetched < s.dataAt;
  if (stale && !s.rulesP) {
    s.rulesP = inTurn(() => fetchRules(s)).catch((e) => {
      console.warn(`40,000: Wahapedia ${s.ed.id} core rules fetch failed: ${e.message}`);
      if (s.rules) { s.rules.fetched = Date.now() - RULES_EVERY + 3600 * 1000; s.dataAt = 0; } // keep the old copy, try again in an hour
      else throw e;
    }).finally(() => { s.rulesP = null; });
  }
  if (!s.rules) await s.rulesP;
  return s.rules;
}

/** One page of GW's rules site for an edition, kept like the core rules page and checked daily. */
async function fetchOfficial(s, key) {
  const url = `${s.ed.official}${OFFICIAL_PAGES[key].path}`;
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000), redirect: 'follow' });
  if (!res.ok) throw new Error(`the rules site said ${res.status}`);
  const page = { fetched: Date.now(), url, ...officialPage(await res.text(), key) };
  if (page.html.length < 2000) throw new Error('the page came back empty');
  fs.mkdirSync(dirOf(s.ed), { recursive: true });
  fs.writeFileSync(path.join(dirOf(s.ed), `official-${key}.json`), JSON.stringify(page));
  console.log(`40,000: ${s.ed.game} ${s.ed.edition} official ${key} fetched (${page.version || 'no version'})`);
  return page;
}

async function officialRules(s, key) {
  const o = s.official.get(key) ?? { page: null, p: null };
  s.official.set(key, o);
  if (!o.page) {
    try { o.page = JSON.parse(fs.readFileSync(path.join(dirOf(s.ed), `official-${key}.json`), 'utf8')); } catch { /* not kept yet */ }
  }
  if ((!o.page || Date.now() - o.page.fetched > OFFICIAL_EVERY) && !o.p) {
    o.p = fetchOfficial(s, key).then((page) => { o.page = page; }).catch((e) => {
      console.warn(`40,000: ${s.ed.id} official ${key} fetch failed: ${e.message}`);
      if (o.page) o.page.fetched = Date.now() - OFFICIAL_EVERY + 3600 * 1000; // keep the old copy, try again in an hour
      else throw e;
    }).finally(() => { o.p = null; });
  }
  if (!o.page) await o.p;
  if (key === 'update-log' && !o.page.restrictions) o.page.restrictions = restrictionsOf(o.page.html);
  return o.page;
}

export function wahapediaRoutes(app) {
  const fail = (res, e, status = 502) => res.status(status).json({ error: status === 502 ? `Couldn't get the rules from Wahapedia: ${e.message}` : e.message });
  const edition = (req, res) => {
    const s = state.get(req.params.ed);
    if (!s) fail(res, new Error('No such game or edition'), 404);
    return s;
  };
  app.get('/api/wh/editions', requireAuth, (_req, res) => {
    res.json(EDITIONS.map((e) => ({ id: e.id, game: e.game, edition: e.edition, builder: e.builder, site: `${SITE}${e.base}/`, rules: `${SITE}${e.base}/${e.rules}`, official: e.official ?? null })));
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
  app.get('/api/wh/:ed/official/:page', requireAuth, async (req, res) => {
    const s = edition(req, res);
    if (!s) return;
    if (!s.ed.official || !Object.hasOwn(OFFICIAL_PAGES, req.params.page)) return fail(res, new Error('No such page'), 404);
    try {
      const page = await officialRules(s, req.params.page);
      if (req.query.only === 'restrictions' && page.restrictions) {
        const { version, date, url, restrictions } = page;
        return res.json({ version, date, url, restrictions });
      }
      res.json(page);
    } catch (e) { res.status(502).json({ error: `Couldn't get the rules from Games Workshop's site: ${e.message}` }); }
  });
}
