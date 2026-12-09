import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './config.js';
import { requireAuth } from './auth.js';

/**
 * 40,000: the Warhammer 40,000 (11th edition) rules data for the "40,000" activity, from
 * Wahapedia's data export (https://wahapedia.ru/wh40k11ed/the-rules/data-export/).
 *
 * Wahapedia publishes the data as linked CSV files ("|" between fields, UTF-8, HTML in the text
 * fields) for people building tools like this one. The server downloads them, joins them into one
 * pack per faction (units with their stats, weapons, abilities and points; detachments with their
 * rules, enhancements and stratagems) and keeps the packs in data/w40k/, so everyone reads them
 * from here and the site is only asked when something changed: Last_update.csv is checked at
 * most every 6 hours, and only when someone opens the activity.
 *
 * Routes (signed in):
 *   GET /api/w40k/index           { updated, checked, factions: [{ id, name, units }], core: { strats } }
 *   GET /api/w40k/faction/:id     the faction's pack (see buildPacks)
 *
 * The text fields stay as Wahapedia's HTML; the page cleans it before showing it
 * (public/js/activities/w40k.js, rich()).
 */

const BASE = 'https://wahapedia.ru/wh40k11ed/';
const FILES = ['Factions', 'Source', 'Datasheets', 'Datasheets_abilities', 'Datasheets_keywords', 'Datasheets_models',
  'Datasheets_options', 'Datasheets_wargear', 'Datasheets_unit_composition', 'Datasheets_models_cost', 'Datasheets_enhancements',
  'Datasheets_leader', 'Stratagems', 'Abilities', 'Enhancements', 'Enhancements_wargear', 'Detachment_abilities', 'Detachments'];
const UA = 'CampfireForty/1.0 (self-hosted chat app for a group of friends; 40k reference activity)';
const CHECK_EVERY = 6 * 3600 * 1000;
const DIR = path.join(DATA_DIR, 'w40k');
const FACTION_ID = /^[A-Za-z]{1,8}$/;

let index = null; // what /api/w40k/index returns
let packs = new Map(); // faction id -> JSON string, ready to send
let checkedAt = 0;
let syncing = null; // the running sync, so requests share it

// ---------- CSV ----------

/**
 * Rows of a Wahapedia CSV as objects keyed by its header. Every record ends with "|", and a text
 * field can run over several lines (some rules are long HTML), so a record is complete once it
 * has all its fields.
 */
export function parseCsv(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const head = lines.shift().split('|');
  if (head.at(-1) === '') head.pop();
  const rows = [];
  let buf = null;
  for (const l of lines) {
    buf = buf === null ? l : `${buf}\n${l}`;
    const cells = buf.split('|');
    if (cells.length <= head.length) continue; // not all fields yet
    const row = {};
    head.forEach((k, i) => { row[k] = cells[i]; });
    rows.push(row);
    buf = null;
  }
  return rows;
}

async function download(name) {
  const res = await fetch(`${BASE}${name}.csv`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(60000), redirect: 'follow' });
  if (!res.ok) throw new Error(`Wahapedia said ${res.status} for ${name}.csv`);
  return res.text();
}

// ---------- points ----------

/** "YOUR 1ST TO 2ND UNITS COST" -> {from:1,to:2}; "YOUR 3RD+ UNIT COSTS" -> {from:3,to:null}; "YOUR UNIT COSTS" -> {from:1,to:null}. */
function tierRange(label) {
  const n = [...label.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
  if (!n.length) return { from: 1, to: null };
  if (/\bTO\b/i.test(label) && n.length > 1) return { from: n[0], to: n[1] };
  if (label.includes('+')) return { from: n[0], to: null };
  return { from: n[0], to: n[0] };
}
const stripTags = (s) => s.replace(/<[^>]*>/g, '').trim();

/**
 * A datasheet's points, from its Datasheets_models_cost rows in line order. The rows are a little
 * language: "YOUR ... COST" starts a tier (which copies of the unit it prices), "N models | cost"
 * is a unit size, an "Assigned Agent"-style header starts a separate price list (a context), a
 * "1 Kill Team Sergeant"-style header says what the next size is made of, and "WARGEAR OPTIONS"
 * is followed by "per <weapon> | cost" add-ons.
 * Some units (many Space Marines) list the same tier more than once: repeats are merged.
 *   -> { ctx: [{ label, tiers: [{ from, to, sizes: [{ models, label, cost, comp }] }] }], gear: [{ name, cost }] }
 */
export function parsePrice(rows) {
  const out = { ctx: [], gear: [] };
  let ctx = null, tier = null, comp = [], inGear = false;
  const newCtx = (label) => { ctx = { label, tiers: [] }; out.ctx.push(ctx); tier = null; };
  const findTier = (r) => ctx.tiers.find((t) => t.from === r.from && t.to === r.to);
  for (const r of rows) {
    const d = r.description.trim();
    const cost = r.cost.trim();
    if (/dsHeaderComp/.test(d)) { comp.push(stripTags(d)); continue; }
    if (/^<div/.test(d)) { newCtx(stripTags(d)); inGear = false; continue; }
    if (/^WARGEAR OPTIONS/i.test(d)) { inGear = true; continue; }
    if (/^YOUR\b/i.test(d)) {
      if (!ctx) newCtx('');
      const range = tierRange(d);
      tier = findTier(range);
      if (!tier) { tier = { ...range, sizes: [] }; ctx.tiers.push(tier); }
      inGear = false;
      continue;
    }
    if (!cost) continue;
    if (inGear) {
      const name = d.replace(/^per\s+/i, '');
      if (!out.gear.some((x) => x.name === name)) out.gear.push({ name, cost: Number(cost) || 0 });
      continue;
    }
    if (!ctx) newCtx('');
    if (!tier) { tier = { from: 1, to: null, sizes: [] }; ctx.tiers.push(tier); }
    const size = { models: Number(d.match(/\d+/)?.[0]) || 1, label: d, cost: Number(cost) || 0, comp: comp.length ? comp.join(', ') : null };
    comp = [];
    if (!tier.sizes.some((s) => s.label === size.label && s.cost === size.cost && s.comp === size.comp)) tier.sizes.push(size);
  }
  for (const c of out.ctx) c.tiers = c.tiers.filter((t) => t.sizes.length);
  out.ctx = out.ctx.filter((c) => c.tiers.length);
  return out;
}

// ---------- building the packs ----------

const byKey = (rows, key) => {
  const m = new Map();
  for (const r of rows) {
    const k = r[key];
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
};
const byLine = (a, b) => (Number(a.line) || 0) - (Number(b.line) || 0) || (Number(a.line_in_wargear) || 0) - (Number(b.line_in_wargear) || 0);
const yes = (v) => v === 'true';

/** Every faction's pack, from the parsed CSVs ({ Factions: rows, ... }). */
export function buildPacks(T, updated) {
  const sources = new Map(T.Source.map((s) => [s.id, s]));
  const abilities = new Map(T.Abilities.map((a) => [a.id, a]));
  const g = {
    abil: byKey(T.Datasheets_abilities, 'datasheet_id'),
    kw: byKey(T.Datasheets_keywords, 'datasheet_id'),
    models: byKey(T.Datasheets_models, 'datasheet_id'),
    opts: byKey(T.Datasheets_options, 'datasheet_id'),
    gear: byKey(T.Datasheets_wargear, 'datasheet_id'),
    comp: byKey(T.Datasheets_unit_composition, 'datasheet_id'),
    cost: byKey(T.Datasheets_models_cost, 'datasheet_id'),
    enh: byKey(T.Datasheets_enhancements, 'datasheet_id'),
    leads: byKey(T.Datasheets_leader, 'leader_id'),
    ledBy: byKey(T.Datasheets_leader, 'attached_id'),
    detAbil: byKey(T.Detachment_abilities, 'detachment_id'),
    detEnh: byKey(T.Enhancements, 'detachment_id'),
    detStrat: byKey(T.Stratagems, 'detachment_id'),
    enhGear: byKey(T.Enhancements_wargear, 'enhancement_id'),
  };
  const strat = (s) => ({ id: s.id, name: s.name, type: s.type, cp: s.cp_cost, legend: s.legend, turn: s.turn, phase: s.phase, desc: s.description });
  const weapon = (w) => ({ name: w.name, kw: w.description, range: w.range, type: w.type, A: w.A, BS: w.BS_WS, S: w.S, AP: w.AP, D: w.D, dice: w.dice || null });

  const out = new Map();
  const list = [];
  for (const f of T.Factions) {
    const sheets = T.Datasheets.filter((d) => d.faction_id === f.id && !yes(d.virtual));
    if (!sheets.length) continue;
    const ids = new Set(sheets.map((d) => d.id));
    const usedAbilities = new Map();
    const units = sheets.map((d) => {
      const kws = g.kw.get(d.id) ?? [];
      const keywords = [...new Set(kws.filter((k) => !yes(k.is_faction_keyword)).map((k) => k.keyword))];
      const fkeywords = [...new Set(kws.filter((k) => yes(k.is_faction_keyword)).map((k) => k.keyword))];
      const has = (k) => keywords.some((x) => x.toUpperCase() === k);
      const abil = (g.abil.get(d.id) ?? []).sort(byLine).map((a) => {
        const ref = a.ability_id && abilities.get(a.ability_id);
        if (ref) usedAbilities.set(ref.id, ref);
        return { ref: ref ? ref.id : null, name: ref ? ref.name : a.name, desc: ref ? null : a.description, type: a.type, param: a.parameter || null, model: a.model || null };
      });
      const src = sources.get(d.source_id);
      return {
        id: d.id,
        name: d.name,
        role: d.role,
        legend: d.legend,
        loadout: d.loadout,
        transport: d.transport,
        support: yes(d.is_support),
        leaderHead: d.leader_head,
        leaderFoot: d.leader_footer,
        damagedW: d.damaged_w,
        damaged: d.damaged_description,
        link: d.link,
        source: src ? src.name : '',
        legends: /legends/i.test(src?.name ?? '') || /legends/i.test(src?.type ?? ''),
        models: (g.models.get(d.id) ?? []).sort(byLine).map((m) => ({ name: m.name, M: m.M, T: m.T, Sv: m.Sv, inv: m.inv_sv, invNote: m.inv_sv_descr, W: m.W, Ld: m.Ld, OC: m.OC, base: m.base_size, baseNote: m.base_size_descr })),
        weapons: (g.gear.get(d.id) ?? []).sort(byLine).map(weapon),
        abilities: abil,
        options: (g.opts.get(d.id) ?? []).sort(byLine).map((o) => o.description),
        comp: (g.comp.get(d.id) ?? []).sort(byLine).map((c) => c.description),
        keywords,
        fkeywords,
        character: has('CHARACTER'),
        epic: has('EPIC HERO'),
        battleline: has('BATTLELINE'),
        dedicated: has('DEDICATED TRANSPORT'),
        price: parsePrice((g.cost.get(d.id) ?? []).sort(byLine)),
        enh: (g.enh.get(d.id) ?? []).map((e) => e.enhancement_id),
        leads: (g.leads.get(d.id) ?? []).map((l) => l.attached_id).filter((x) => ids.has(x)),
        ledBy: (g.ledBy.get(d.id) ?? []).map((l) => l.leader_id).filter((x) => ids.has(x)),
      };
    }).sort((a, b) => a.name.localeCompare(b.name));

    // The army's faction keyword is the one most of its units carry; the rest (chapters, etc.) are sub-factions.
    const count = new Map();
    for (const u of units) for (const k of u.fkeywords) count.set(k, (count.get(k) ?? 0) + 1);
    const ranked = [...count].sort((a, b) => b[1] - a[1]);
    const keyword = ranked[0]?.[0] ?? f.name;
    const subs = ranked.slice(1).filter(([, n]) => n >= 2 && n < units.length).map(([k]) => k);

    const detachments = T.Detachments.filter((x) => x.faction_id === f.id).map((x) => ({
      id: x.id,
      name: x.name,
      legend: x.legend,
      type: x.type,
      dp: x.dp === '' ? null : Number(x.dp),
      disp: x.force_disposition,
      rules: (g.detAbil.get(x.id) ?? []).map((a) => ({ id: a.id, name: a.name, legend: a.legend, desc: a.description })),
      enh: (g.detEnh.get(x.id) ?? []).map((e) => ({
        id: e.id, name: e.name, legend: e.legend, desc: e.description, cost: Number(e.cost) || 0, upgrade: yes(e.upgrade), restrict: e.support_leader,
        weapons: (g.enhGear.get(e.id) ?? []).sort(byLine).map(weapon),
      })),
      strats: (g.detStrat.get(x.id) ?? []).map(strat),
    })).sort((a, b) => (a.dp === null) - (b.dp === null) || a.name.localeCompare(b.name));

    const armyRules = T.Abilities.filter((a) => a.faction_id === f.id).map((a) => ({ id: a.id, name: a.name, legend: a.legend, desc: a.description }));
    const loose = T.Stratagems.filter((s) => s.faction_id === f.id && !s.detachment_id).map(strat);
    const pack = {
      id: f.id, name: f.name, link: f.link, updated, keyword, subs,
      armyRules,
      abilities: Object.fromEntries([...usedAbilities].map(([id, a]) => [id, { name: a.name, legend: a.legend, desc: a.description }])),
      units, detachments, strats: loose,
    };
    out.set(f.id, JSON.stringify(pack));
    list.push({ id: f.id, name: f.name, units: units.length });
  }
  list.sort((a, b) => a.name.localeCompare(b.name));
  const core = T.Stratagems.filter((s) => !s.faction_id && !/boarding/i.test(s.type)).map(strat);
  return { packs: out, index: { updated, factions: list, core: { strats: core } } };
}

// ---------- syncing ----------

function loadFromDisk() {
  try {
    const idx = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
    const m = new Map();
    for (const f of idx.factions) m.set(f.id, fs.readFileSync(path.join(DIR, `${f.id}.json`), 'utf8'));
    index = idx;
    packs = m;
  } catch { /* nothing kept yet */ }
}

function saveToDisk(idx, m) {
  const tmp = `${DIR}.new`;
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  for (const [id, json] of m) fs.writeFileSync(path.join(tmp, `${id}.json`), json);
  fs.writeFileSync(path.join(tmp, 'index.json'), JSON.stringify(idx));
  fs.rmSync(DIR, { recursive: true, force: true });
  fs.renameSync(tmp, DIR);
}

async function sync() {
  const stamp = parseCsv(await download('Last_update'))[0]?.last_update ?? '';
  checkedAt = Date.now();
  if (index && stamp && stamp === index.updated) return;
  const T = {};
  for (const name of FILES) T[name] = parseCsv(await download(name)); // one at a time: it's a hobby site
  const built = buildPacks(T, stamp);
  saveToDisk(built.index, built.packs);
  index = built.index;
  packs = built.packs;
  console.log(`40,000: Wahapedia data updated (${stamp}), ${index.factions.length} factions`);
}

/** Make sure there's data (waits for the first download) and refresh it in the background when due. */
async function ready() {
  if (!index) loadFromDisk();
  const due = Date.now() - checkedAt > CHECK_EVERY;
  if (due && !syncing) {
    syncing = sync().catch((e) => { checkedAt = Date.now() - CHECK_EVERY + 10 * 60 * 1000; console.warn(`40,000: Wahapedia sync failed: ${e.message}`); if (!index) throw e; }).finally(() => { syncing = null; });
  }
  if (!index) {
    await syncing;
    if (!index) throw new Error('no data yet, try again in a few minutes');
  }
}

export function w40kRoutes(app) {
  const fail = (res, e, status = 502) => res.status(status).json({ error: status === 502 ? `Couldn't get the rules from Wahapedia: ${e.message}` : e.message });
  app.get('/api/w40k/index', requireAuth, async (_req, res) => {
    try { await ready(); res.json({ ...index, checked: checkedAt }); } catch (e) { fail(res, e); }
  });
  app.get('/api/w40k/faction/:id', requireAuth, async (req, res) => {
    try {
      await ready();
      const id = req.params.id;
      const json = FACTION_ID.test(id) && packs.get(id);
      if (!json) return fail(res, new Error('No such faction'), 404);
      res.type('application/json').send(json);
    } catch (e) { fail(res, e); }
  });
}
