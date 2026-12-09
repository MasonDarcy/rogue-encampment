import { byKey, byLine, yes, num, byName } from './csv.js';

/**
 * Warhammer 40,000 8th and 9th edition: one pack per faction from Wahapedia's (archived) export.
 * These editions cost units per model plus their wargear, have power ratings, damage tables,
 * relics, Warlord traits and psychic powers, and no detachment rules in the export.
 */

export const OLD9_FILES = ['Factions', 'Source', 'Datasheets', 'Datasheets_abilities', 'Datasheets_keywords', 'Datasheets_models',
  'Datasheets_options', 'Datasheets_wargear', 'Datasheets_damage', 'Wargear', 'Wargear_list', 'Abilities', 'Stratagems',
  'StratagemPhases', 'PsychicPowers', 'Warlord_traits', 'Secondaries'];
export const OLD8_FILES = ['Factions', 'Source', 'Datasheets', 'Datasheets_abilities', 'Datasheets_keywords', 'Datasheets_models',
  'Datasheets_options', 'Datasheets_wargear', 'Datasheets_damage', 'Wargear', 'Wargear_list', 'Abilities', 'Stratagems'];

const STATS = [['M', 'M'], ['WS', 'WS'], ['BS', 'BS'], ['S', 'S'], ['T', 'T'], ['W', 'W'], ['A', 'A'], ['Ld', 'Ld'], ['Sv', 'Sv']];
const WEAPON_COLS = [['range', 'Range'], ['type', 'Type'], ['S', 'S'], ['AP', 'AP'], ['D', 'D']];

/** "15/20" (one / two of them) -> 15. */
const firstNum = (s) => Number((s ?? '').match(/\d+/)?.[0] ?? 0);

/** "4-9" -> {min:4,max:9}; "1" -> {min:1,max:1}; "" -> {min:1,max:1}. */
function countRange(s) {
  const n = (s ?? '').match(/\d+/g)?.map(Number) ?? [];
  if (!n.length) return { min: 1, max: 1 };
  return { min: n[0], max: n[1] ?? n[0] };
}

export function buildOld(T, updated) {
  const sources = new Map(T.Source.map((s) => [s.id, s]));
  const abilities = new Map(T.Abilities.map((a) => [a.id, a]));
  const wargear = new Map(T.Wargear.map((w) => [w.id, w]));
  const profiles = byKey(T.Wargear_list, 'wargear_id');
  const phases = byKey(T.StratagemPhases, 'stratagem_id');
  const g = {
    abil: byKey(T.Datasheets_abilities, 'datasheet_id'),
    kw: byKey(T.Datasheets_keywords, 'datasheet_id'),
    models: byKey(T.Datasheets_models, 'datasheet_id'),
    opts: byKey(T.Datasheets_options, 'datasheet_id'),
    gear: byKey(T.Datasheets_wargear, 'datasheet_id'),
    dmg: byKey(T.Datasheets_damage, 'datasheet_id'),
  };
  const top = T.Factions.filter((f) => !yes(f.is_subfaction));
  const subsOf = (id) => T.Factions.filter((f) => f.parent_id === id);
  const strat = (s, subName) => ({
    id: s.id, name: s.name, type: s.type, cp: s.cp_cost, legend: s.legend,
    phase: (phases.get(s.id) ?? []).map((p) => p.phase).join(', '), desc: s.description, sub: subName ?? null,
  });

  const out = new Map();
  const list = [];
  for (const f of top) {
    const sheets = T.Datasheets.filter((d) => d.faction_id === f.id && !yes(d.virtual));
    if (!sheets.length) continue;
    const usedAbilities = new Map();
    const units = sheets.map((d) => {
      const kws = g.kw.get(d.id) ?? [];
      const keywords = [...new Set(kws.filter((k) => !yes(k.is_faction_keyword)).map((k) => k.keyword))];
      const fkeywords = [...new Set(kws.filter((k) => yes(k.is_faction_keyword)).map((k) => k.keyword))];
      const has = (k) => keywords.some((x) => x.toUpperCase() === k);
      const src = sources.get(d.source_id);
      const weapons = [];
      const gearAbilities = [];
      const costed = [];
      const seenGear = new Set();
      for (const w of (g.gear.get(d.id) ?? []).sort(byLine)) {
        if (seenGear.has(w.wargear_id)) continue;
        seenGear.add(w.wargear_id);
        const wg = wargear.get(w.wargear_id);
        if (!wg) continue;
        const cost = firstNum(w.cost);
        if (cost > 0) costed.push({ id: `w${wg.id}`, name: wg.name, cost });
        const ps = (profiles.get(wg.id) ?? []).sort(byLine);
        if (!ps.length) { gearAbilities.push({ ref: null, name: wg.name, desc: wg.description, type: 'Wargear' }); continue; }
        for (const p of ps) {
          const pname = ps.length > 1 && p.name && p.name !== wg.name ? `${wg.name}: ${p.name.replace(/^\d+:\s*/, '')}` : wg.name;
          weapons.push({ name: pname, kw: p.abilities || '', melee: /melee/i.test(p.type) || /melee/i.test(p.Range), range: p.Range, type: p.type, S: p.S, AP: p.AP, D: p.D });
        }
      }
      const abil = (g.abil.get(d.id) ?? []).sort(byLine).map((a) => {
        const ref = abilities.get(a.ability_id);
        if (!ref) return null;
        // Only wargear-like abilities have a price (9th marks them; in 8th the ability itself has a cost).
        const priced = a.is_other_wargear !== undefined ? yes(a.is_other_wargear) : firstNum(ref.cost) > 0;
        const cost = priced ? firstNum(a.cost) : 0;
        if (cost > 0 && !costed.some((c) => c.id === `a${ref.id}`)) costed.push({ id: `a${ref.id}`, name: ref.name, cost });
        usedAbilities.set(ref.id, ref);
        return { ref: ref.id, name: ref.name, desc: null, type: yes(a.is_other_wargear) || cost ? 'Wargear' : 'Datasheet', model: a.model || null };
      }).filter(Boolean);
      const dmg = (g.dmg.get(d.id) ?? []).sort(byLine).map((r) => ['Col1', 'Col2', 'Col3', 'Col4', 'Col5'].map((c) => r[c] ?? '').filter((x, i, a) => a.slice(i).some(Boolean)));
      const perUnit = yes(d.cost_per_unit) && num(d.Cost) !== null;
      return {
        id: d.id,
        name: d.name,
        role: d.role || 'Other',
        legend: '',
        link: d.link,
        source: src ? src.name : '',
        legends: /legends/i.test(src?.name ?? ''),
        power: d.power_points,
        models: (g.models.get(d.id) ?? []).sort(byLine).map((m) => ({
          name: m.name, M: m.M, WS: m.WS, BS: m.BS, S: m.S, T: m.T, W: m.W, A: m.A, Ld: m.Ld, Sv: m.Sv,
          cost: Number(m.Cost) || 0, costNote: m.cost_description || '', ...countRange(m.models_per_unit), base: m.base_size ?? '', baseNote: m.base_size_descr ?? '',
        })),
        unitCost: perUnit ? Number(d.Cost) : null,
        weapons,
        abilities: [...abil, ...gearAbilities],
        options: (g.opts.get(d.id) ?? []).sort(byLine).map((o) => o.description),
        comp: d.unit_composition ? [d.unit_composition] : [],
        transport: d.transport,
        psyker: d.psyker,
        priest: d.priest,
        damage: dmg.length > 1 ? dmg : [],
        keywords,
        fkeywords,
        character: has('CHARACTER'),
        troops: /troops/i.test(d.role),
        dedicated: /dedicated transport/i.test(d.role),
        gear: costed,
      };
    }).sort(byName);

    const subs = subsOf(f.id);
    const subIds = new Map(subs.map((s) => [s.id, s.name]));
    const mine = (fid) => fid === f.id || subIds.has(fid);
    const relics = (T.Wargear.filter((w) => yes(w.is_relic) && w.faction_id && mine(w.faction_id))).map((w) => ({ id: `r${w.id}`, name: w.name, desc: w.description, legend: w.legend ?? '', group: w.type }));
    const traits = (T.Warlord_traits ?? []).filter((t) => mine(t.faction_id)).map((t, i) => ({ id: `t${f.id}${i}`, name: t.name, desc: t.description, legend: t.legend, group: t.type }));
    const powers = (T.PsychicPowers ?? []).filter((p) => mine(p.faction_id)).map((p) => ({ name: `${p.roll ? `${p.roll}. ` : ''}${p.name}`, desc: p.description, legend: p.legend, group: p.type }));
    const secondaries = (T.Secondaries ?? []).filter((s) => mine(s.faction_id)).map((s) => ({ name: s.name, desc: s.description, legend: s.legend, group: [s.game, s.category].filter(Boolean).join(' · ') }));
    const strats = T.Stratagems.filter((s) => s.faction_id === f.id || subIds.has(s.faction_id) || (s.subfaction_id && subIds.has(s.subfaction_id)))
      .filter((s) => !yes(s.is_boarding_action))
      .map((s) => strat(s, subIds.get(s.subfaction_id) ?? subIds.get(s.faction_id)));

    // The army's faction keyword is the one most of its units carry.
    const count = new Map();
    for (const u of units) for (const k of u.fkeywords) count.set(k, (count.get(k) ?? 0) + 1);
    const keyword = [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? f.name;
    const pack = {
      id: f.id, name: f.name, link: f.link, updated, keyword, subs: [],
      statCols: STATS, weaponCols: WEAPON_COLS,
      rules: [
        traits.length ? { title: 'Warlord traits', items: traits } : null,
        relics.length ? { title: 'Relics', items: relics } : null,
        powers.length ? { title: 'Psychic powers', items: powers } : null,
        secondaries.length ? { title: 'Secondary objectives', items: secondaries } : null,
      ].filter(Boolean),
      abilities: Object.fromEntries([...usedAbilities].map(([id, a]) => [id, { name: a.name, legend: a.legend ?? '', desc: a.description }])),
      units, detachments: [], strats, relics, traits,
    };
    out.set(f.id, JSON.stringify(pack));
    list.push({ id: f.id, name: f.name, units: units.length });
  }
  list.sort(byName);
  const core = T.Stratagems.filter((s) => !s.faction_id && !s.subfaction_id && !yes(s.is_boarding_action)).map((s) => strat(s));
  return { packs: out, index: { updated, factions: list, core: { strats: core } } };
}
