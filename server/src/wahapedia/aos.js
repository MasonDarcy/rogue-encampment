import { byKey, byLine, yes, stripTags, num, byName } from './csv.js';

/**
 * Warhammer Age of Sigmar 4th edition: one pack per faction from Wahapedia's export.
 * Units are warscrolls; a faction's rules come as ability types (battle traits, battle
 * formations, heroic traits, artefacts, lores, armies of renown...) split into tables.
 */

export const AOS_FILES = ['Factions', 'Source', 'Warscrolls', 'Warscrolls_abilities', 'Warscrolls_weapons', 'Warscrolls_keywords',
  'Warscrolls_bases', 'Warscrolls_organisation', 'Warscrolls_RoRfactions', 'Faction_ability_types', 'Faction_ability_subtypes', 'Faction_abilities'];

const STATS = [['Move', 'Move'], ['Save', 'Save'], ['Control', 'Control'], ['Health', 'Health'], ['Ward', 'Ward']];
const WEAPON_COLS = [['range', 'Rng'], ['A', 'Atk'], ['hit', 'Hit'], ['wnd', 'Wnd'], ['rnd', 'Rnd'], ['D', 'Dmg']];

/** What an ability type is for in the army builder. */
function kindOf(type) {
  const t = type.toLowerCase();
  if (t === 'battle traits') return 'battle';
  if (t === 'battle formations') return 'form';
  if (t === 'heroic traits') return 'trait';
  if (t === 'artefacts of power') return 'artefact';
  if (t === 'monstrous traits') return 'monstrous';
  if (t === 'spell lore') return 'spell';
  if (t === 'prayer lore') return 'prayer';
  if (t === 'manifestation lore') return 'manif';
  if (t === 'path to glory' || t === 'scars of war') return 'ptg';
  return 'aor'; // an Army of Renown
}

/**
 * A hero's regiment options: "0-1 %000012108<span>Stormcast Exemplar</span>%, Any %000012110Warrior Chamber%"
 *   -> [{ min: 0, max: 1, name: 'Stormcast Exemplar' }, { min: 0, max: null, name: 'Warrior Chamber' }]
 */
export function regimentOptions(text) {
  const clean = stripTags(text).replace(/%\d{6,}([^%]*)%/g, '$1');
  return clean.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = s.match(/^(Any|\d+(?:\s*-\s*\d+)?)\s+(.+)$/i);
    if (!m) return { min: 0, max: null, name: s };
    if (/^any$/i.test(m[1])) return { min: 0, max: null, name: m[2].trim() };
    const n = m[1].split('-').map((x) => Number(x.trim()));
    return { min: n.length > 1 ? n[0] : n[0], max: n.at(-1), name: m[2].trim() };
  });
}

export function buildAos(T, updated) {
  const sources = new Map(T.Source.map((s) => [s.id, s]));
  const g = {
    abil: byKey(T.Warscrolls_abilities, 'warscroll_id'),
    weap: byKey(T.Warscrolls_weapons, 'warscroll_id'),
    kw: byKey(T.Warscrolls_keywords, 'warscroll_id'),
    bases: byKey(T.Warscrolls_bases, 'warscroll_id'),
    org: byKey(T.Warscrolls_organisation, 'warscroll_id'),
    ror: byKey(T.Warscrolls_RoRfactions, 'faction_id'),
    fab: byKey(T.Faction_abilities, 'faction_id'),
  };
  const live = T.Warscrolls.filter((w) => !yes(w.virtual));
  const byId = new Map(live.map((w) => [w.id, w]));
  // A Regiment of Renown is listed once per faction that can take it, with its points on one of them.
  const rorCost = new Map();
  for (const w of T.Warscrolls) if (w.role === 'Regiment of Renown' && num(w.Cost) !== null) rorCost.set(w.name, Math.max(rorCost.get(w.name) ?? 0, Number(w.Cost)));

  const ability = (a) => ({
    name: a.name, desc: a.description, legend: a.legend, type: a.ability_type, phase: a.ability_phase, cond: a.condition,
    kw: a.keywords, reaction: yes(a.is_reaction), points: a.points ? `${a.points_type ? `${a.points_type} ` : ''}${a.points}` : '',
  });
  const unit = (w) => {
    const kws = g.kw.get(w.id) ?? [];
    const keywords = [...new Set(kws.filter((k) => !yes(k.is_faction_keyword)).map((k) => (k.parameter ? `${k.keyword} (${k.parameter})` : k.keyword)))];
    const fkeywords = [...new Set(kws.filter((k) => yes(k.is_faction_keyword)).map((k) => k.keyword))];
    const has = (k) => kws.some((x) => x.keyword.toUpperCase() === k);
    const src = sources.get(w.source_id);
    const ror = w.role === 'Regiment of Renown';
    const size = Number(w.UnitSize) || 1;
    const hero = has('HERO') || /hero/i.test(w.role);
    return {
      id: w.id,
      name: w.name,
      role: w.role || 'Other',
      legend: w.legend,
      link: w.link,
      source: src ? src.name : '',
      legends: /legends/i.test(src?.name ?? '') || /legends/i.test(w.notes ?? ''),
      notes: w.notes,
      desc: w.description,
      models: [{ name: '', Move: w.Move, Save: w.Save, Control: w.Control, Health: w.Health, Ward: w.Ward }],
      bases: (g.bases.get(w.id) ?? []).sort(byLine).map((b) => (b.model ? `${b.model}: ${b.base}` : b.base)),
      org: (g.org.get(w.id) ?? []).sort(byLine).map((o) => ({ name: o.unit, size: Number(o.size) || 1 })),
      weapons: (g.weap.get(w.id) ?? []).sort(byLine).map((x) => ({ name: x.name, kw: x.abilities, melee: /melee/i.test(x.type), range: x.Rng, A: x.Atk, hit: x.Hit, wnd: x.Wnd, rnd: x.Rnd, D: x.Dmg })),
      abilities: (g.abil.get(w.id) ?? []).sort(byLine).map(ability),
      keywords,
      fkeywords,
      cost: ror ? (rorCost.get(w.name) ?? null) : num(w.Cost),
      size,
      hero,
      unique: has('UNIQUE'),
      warmaster: has('WARMASTER'),
      monster: has('MONSTER'),
      reinforce: !ror && !yes(w.no_reinforced) && size > 1,
      regOpts: hero ? regimentOptions(w.regiment_options) : [],
      ror,
      terrain: w.role === 'Faction Terrain',
      manif: /endless spell|manifestation/i.test(w.role) || has('MANIFESTATION'),
    };
  };

  const out = new Map();
  const list = [];
  for (const f of T.Factions) {
    const own = live.filter((w) => w.faction_id === f.id && w.role !== 'Regiment of Renown');
    if (!own.length) continue;
    const rorIds = new Set([...live.filter((w) => w.faction_id === f.id && w.role === 'Regiment of Renown').map((w) => w.id),
      ...(g.ror.get(f.id) ?? []).map((r) => r.warscroll_id)]);
    const rors = [];
    for (const id of rorIds) {
      const w = byId.get(id);
      if (w && !rors.some((r) => r.name === w.name)) rors.push(w);
    }
    const units = [...own, ...rors].map(unit).sort(byName);

    // Ability types -> tables (a type's subtypes), merging subtypes listed twice under one name.
    const types = new Map();
    for (const a of (g.fab.get(f.id) ?? []).sort(byLine)) {
      if (!types.has(a.type_name)) types.set(a.type_name, { title: a.type_name, kind: kindOf(a.type_name), tables: new Map() });
      const t = types.get(a.type_name);
      const key = a.subtype_name || a.type_name;
      if (!t.tables.has(key)) t.tables.set(key, { id: a.subtype_id || a.type_id, name: key, items: [] });
      const tab = t.tables.get(key);
      if (!tab.items.some((x) => x.name === a.name)) tab.items.push({ id: `${tab.id}-${tab.items.length + 1}`, ...ability(a) });
    }
    const groups = [...types.values()].map((t) => ({ title: t.title, kind: t.kind, tables: [...t.tables.values()] }));
    const order = ['battle', 'form', 'trait', 'artefact', 'monstrous', 'spell', 'prayer', 'manif', 'aor', 'ptg'];
    groups.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.title.localeCompare(b.title));

    const count = new Map();
    for (const u of units) if (!u.ror) for (const k of u.fkeywords) count.set(k, (count.get(k) ?? 0) + 1);
    const keyword = [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? f.name;
    const pack = {
      id: f.id, name: f.name, link: f.link, updated, keyword, subs: [],
      statCols: STATS, weaponCols: WEAPON_COLS,
      rules: [],
      groups,
      abilities: {},
      units, detachments: [], strats: [],
    };
    out.set(f.id, JSON.stringify(pack));
    list.push({ id: f.id, name: f.name, units: units.length });
  }
  list.sort(byName);
  return { packs: out, index: { updated, factions: list, core: { strats: [] } } };
}
