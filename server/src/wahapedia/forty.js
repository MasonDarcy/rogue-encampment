import { byKey, byLine, yes, stripTags, byName } from './csv.js';

/**
 * Warhammer 40,000 10th and 11th edition: one pack per faction from Wahapedia's export.
 * The two editions share their files; 11th adds Detachment Points, force dispositions, support
 * units, Upgrade enhancements and enhancement weapons, and prices units in tiers.
 */

export const FORTY_FILES = ['Factions', 'Source', 'Datasheets', 'Datasheets_abilities', 'Datasheets_keywords', 'Datasheets_models',
  'Datasheets_options', 'Datasheets_wargear', 'Datasheets_unit_composition', 'Datasheets_models_cost', 'Datasheets_enhancements',
  'Datasheets_leader', 'Stratagems', 'Abilities', 'Enhancements', 'Detachment_abilities', 'Detachments'];
export const FORTY11_FILES = [...FORTY_FILES, 'Enhancements_wargear'];

const STATS = [['M', 'M'], ['T', 'T'], ['Sv', 'Sv'], ['W', 'W'], ['Ld', 'Ld'], ['OC', 'OC']];
const WEAPON_COLS = [['range', 'Range'], ['A', 'A'], ['BS', 'BS/WS'], ['S', 'S'], ['AP', 'AP'], ['D', 'D']];

/** "YOUR 1ST TO 2ND UNITS COST" -> {from:1,to:2}; "YOUR 3RD+ UNIT COSTS" -> {from:3,to:null}; "YOUR UNIT COSTS" -> {from:1,to:null}. */
function tierRange(label) {
  const n = [...label.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
  if (!n.length) return { from: 1, to: null };
  if (/\bTO\b/i.test(label) && n.length > 1) return { from: n[0], to: n[1] };
  if (label.includes('+')) return { from: n[0], to: null };
  return { from: n[0], to: n[0] };
}

/**
 * A datasheet's points, from its Datasheets_models_cost rows in line order. The rows are a little
 * language: "YOUR ... COST" starts a tier (which copies of the unit it prices), "N models | cost"
 * is a unit size, an "Assigned Agent"-style header starts a separate price list (a context), a
 * "1 Kill Team Sergeant"-style header says what the next size is made of, and "WARGEAR OPTIONS"
 * is followed by "per <weapon> | cost" add-ons. 10th edition has no headers: there a price list
 * is a "(Assigned Agent)" note at the end of the size.
 * Some units (many Space Marines) list the same tier more than once: repeats are merged.
 *   -> { ctx: [{ label, tiers: [{ from, to, sizes: [{ models, label, cost, comp }] }] }], gear: [{ name, cost }] }
 */
export function parsePrice(rows) {
  const out = { ctx: [], gear: [] };
  let ctx = null, tier = null, comp = [], inGear = false;
  const newCtx = (label) => { ctx = { label, tiers: [] }; out.ctx.push(ctx); tier = null; };
  const findTier = (r) => ctx.tiers.find((t) => t.from === r.from && t.to === r.to);
  for (const r of rows) {
    let d = r.description.trim();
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
    const note = d.match(/^(.*?)\s*\(((?:[^()]|<[^>]*>)*(?:Assigned Agent|Detachment)(?:[^()]|<[^>]*>)*)\)\s*$/i);
    if (note || ctx?.fromNote) { // 10th edition: "1 model (Assigned Agent)"; a size without a note is the usual price
      const label = note ? stripTags(note[2]) : '';
      if (note) d = note[1];
      ctx = out.ctx.find((c) => c.label === label) ?? null;
      if (!ctx) { newCtx(label); ctx.fromNote = true; }
      tier = ctx.tiers[0] ?? null;
    }
    if (!ctx) newCtx('');
    if (!tier) { tier = { from: 1, to: null, sizes: [] }; ctx.tiers.push(tier); }
    const size = { models: Number(d.match(/\d+/)?.[0]) || 1, label: d, cost: Number(cost) || 0, comp: comp.length ? comp.join(', ') : null };
    comp = [];
    if (!tier.sizes.some((s) => s.label === size.label && s.cost === size.cost && s.comp === size.comp)) tier.sizes.push(size);
  }
  for (const c of out.ctx) { c.tiers = c.tiers.filter((t) => t.sizes.length); delete c.fromNote; }
  out.ctx = out.ctx.filter((c) => c.tiers.length);
  return out;
}

/** Every faction's pack, from the parsed CSVs ({ Factions: rows, ... }). */
export function buildForty(T, updated) {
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
  const hasDp = T.Detachments.some((x) => x.dp !== undefined);
  const strat = (s) => ({ id: s.id, name: s.name, type: s.type, cp: s.cp_cost, legend: s.legend, turn: s.turn, phase: s.phase, desc: s.description });
  const weapon = (w) => ({ name: w.name, kw: w.description, melee: /melee/i.test(w.type), range: w.range, A: w.A, BS: w.BS_WS, S: w.S, AP: w.AP, D: w.D, dice: w.dice || null });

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
    }).sort(byName);

    // The army's faction keyword is the one most of its units carry; the rest (chapters, etc.) are sub-factions.
    const count = new Map();
    for (const u of units) for (const k of u.fkeywords) count.set(k, (count.get(k) ?? 0) + 1);
    const ranked = [...count].sort((a, b) => b[1] - a[1]);
    const keyword = ranked[0]?.[0] ?? f.name;
    const subs = ranked.slice(1).filter(([, n]) => n >= 2 && n < units.length).map(([k]) => k);

    const detachments = T.Detachments.filter((x) => x.faction_id === f.id).map((x) => {
      const dp = hasDp ? (x.dp === '' ? null : Number(x.dp)) : null;
      return {
        id: x.id,
        name: x.name,
        legend: x.legend,
        type: x.type,
        dp,
        usable: hasDp ? dp !== null : !/boarding/i.test(x.type), // detachments for matched play (not Boarding Actions etc.)
        disp: x.force_disposition ?? '',
        rules: (g.detAbil.get(x.id) ?? []).map((a) => ({ id: a.id, name: a.name, legend: a.legend, desc: a.description })),
        enh: (g.detEnh.get(x.id) ?? []).map((e) => ({
          id: e.id, name: e.name, legend: e.legend, desc: e.description, cost: Number(e.cost) || 0, upgrade: yes(e.upgrade), restrict: e.support_leader ?? '',
          weapons: (g.enhGear.get(e.id) ?? []).sort(byLine).map(weapon),
        })),
        strats: (g.detStrat.get(x.id) ?? []).map(strat),
      };
    }).sort((a, b) => b.usable - a.usable || a.name.localeCompare(b.name));

    const armyRules = T.Abilities.filter((a) => a.faction_id === f.id).map((a) => ({ name: a.name, legend: a.legend, desc: a.description }));
    const loose = T.Stratagems.filter((s) => s.faction_id === f.id && !s.detachment_id).map(strat);
    const pack = {
      id: f.id, name: f.name, link: f.link, updated, keyword, subs,
      statCols: STATS, weaponCols: WEAPON_COLS,
      rules: armyRules.length ? [{ title: 'Army rules', items: armyRules }] : [],
      abilities: Object.fromEntries([...usedAbilities].map(([id, a]) => [id, { name: a.name, legend: a.legend, desc: a.description }])),
      units, detachments, strats: loose,
    };
    out.set(f.id, JSON.stringify(pack));
    list.push({ id: f.id, name: f.name, units: units.length });
  }
  list.sort(byName);
  const core = T.Stratagems.filter((s) => !s.faction_id && !/boarding/i.test(s.type)).map(strat);
  return { packs: out, index: { updated, factions: list, core: { strats: core } } };
}
