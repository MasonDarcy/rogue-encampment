/**
 * 40,000: the army builder's rules for each game and edition (used by w40k.js).
 *
 * Every builder knows its battle sizes, how a unit is priced and what it can take, and assess()
 * works a list out: each unit's points, the total, the meters to show and what breaks the rules
 * (problems) or might (notes). The rules data comes from Wahapedia through the server
 * (src/wahapedia/); a pack is one faction of one edition, prepared here once (prep).
 *
 *   forty11  Warhammer 40,000 11th edition, Muster Armies: tiered unit points, Detachment Points
 *   forty10  Warhammer 40,000 10th edition: one detachment, Rule of 3, 3 enhancements
 *   old9/8   Warhammer 40,000 9th/8th edition: points per model plus wargear, relics, Warlord traits
 *   aos4     Age of Sigmar 4th edition, Army Composition 2026-27: regiments, reinforced units,
 *            auxiliary units, enhancement tables, lores and battle formations
 */

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const ordinalWord = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
export const tierLabel = (t) => (t.from === 1 && t.to === null ? 'Each unit' : t.to === null ? `${ordinalWord(t.from)}+ unit` : t.from === t.to ? `${ordinalWord(t.from)} unit` : `${ordinalWord(t.from)}–${ordinalWord(t.to)} units`);
const norm = (s) => (s ?? '').toLowerCase().replace(/[‐-―]/g, '-').replace(/[‘’`]/g, '\'').replace(/\s+/g, ' ').trim();
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const textOf = (html) => (html ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ');

// ---------- Warhammer 40,000 10th and 11th ----------
const FORTY_BUCKETS = ['Epic Heroes', 'Characters', 'Battleline', 'Infantry', 'Mounted', 'Monsters', 'Vehicles', 'Dedicated Transports', 'Fortifications', 'Other'];
function fortyBucket(u) {
  const r = u.role.toLowerCase();
  if (u.epic) return 'Epic Heroes';
  if (u.character) return 'Characters';
  if (u.battleline) return 'Battleline';
  if (u.dedicated) return 'Dedicated Transports';
  if (r.includes('fortification')) return 'Fortifications';
  if (/vehicle|walker|aircraft|titanic|transport/.test(r)) return 'Vehicles';
  if (r.includes('monster')) return 'Monsters';
  if (r.includes('mounted')) return 'Mounted';
  if (/infantry|swarm|beast/.test(r)) return 'Infantry';
  return 'Other';
}
export function sizesOf(ds, ctxIdx = 0) { return (ds.price.ctx[ctxIdx] ?? ds.price.ctx[0])?.tiers[0]?.sizes ?? []; }
function fortyUnitCost(ds, u, ordinal) {
  const ctx = ds.price.ctx[u.ctx] ?? ds.price.ctx[0];
  let c = 0;
  if (ctx) {
    const tier = ctx.tiers.find((t) => ordinal >= t.from && (t.to === null || ordinal <= t.to)) ?? ctx.tiers.at(-1);
    c = (tier.sizes[u.size] ?? tier.sizes.at(-1))?.cost ?? 0;
  }
  for (const g of ds.price.gear) c += (u.gear?.[g.name] ?? 0) * g.cost;
  return c;
}

const hasKw = (ds, kw) => [...ds.keywords, ...ds.fkeywords].some((k) => k.toUpperCase() === kw.toUpperCase());

function fortyAssess(list, P, B) {
  const S = B.sizes[list.size] ?? B.sizes[B.defSize];
  const eleven = B.id === 'forty11';
  const res = { cost: new Map(), total: 0, names: new Map(), problems: [], notes: [], meters: [] };
  const P_ = (m) => res.problems.push(m);
  const seen = new Map();
  const units = list.units.filter((u) => P.unit.has(u.ds));
  if (units.length < list.units.length) res.notes.push(`${plural(list.units.length - units.length, 'unit')} aren't in the current rules any more and are left out.`);
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const n = (seen.get(u.ds) ?? 0) + 1;
    seen.set(u.ds, n);
    res.names.set(u.k, list.units.filter((x) => x.ds === u.ds).length > 1 ? `${ds.name} #${n}` : ds.name);
    let c = fortyUnitCost(ds, u, n);
    for (const id of u.enh) c += P.enh.get(id)?.cost ?? 0;
    res.cost.set(u.k, c);
    res.total += c;
  }
  if (res.total > S.pts) P_(`${res.total - S.pts} points over the ${S.pts} limit.`);
  res.meters.push({ label: 'Points', v: res.total, max: S.pts });

  // Detachments
  const dets = list.dets.map((id) => P.det.get(id)).filter(Boolean);
  if (!dets.length) P_('Pick a detachment.');
  if (eleven) {
    const dp = dets.reduce((s, d) => s + (d.dp ?? 0), 0);
    const soloBig = list.size === 'incursion' && dets.length === 1 && dets[0].dp === 3; // Incursion allows one 3 DP detachment
    const dpMax = soloBig ? 3 : S.dp;
    if (dp > dpMax) P_(`Detachments cost ${dp} DP: ${S.label} allows ${S.dp}${list.size === 'incursion' ? ' (or a single 3 DP detachment)' : ''}.`);
    res.meters.push({ label: 'Detachment Points', v: dp, max: dpMax });
  } else if (dets.length > 1) P_('Pick one detachment: 10th edition armies have exactly one.');

  // How many of each unit
  for (const [id, n] of seen) {
    const ds = P.unit.get(id);
    const lim = ds.epic ? 1 : eleven ? (ds.battleline || ds.dedicated ? 2 : 1) * S.units : (ds.battleline || ds.dedicated ? 6 : 3);
    if (n > lim) P_(`${ds.name}: ${n} taken, the limit is ${lim}${ds.epic ? ' (Epic Hero)' : ''}.`);
  }

  // Warlord
  const lords = units.filter((u) => u.warlord);
  if (!lords.length && units.some((u) => P.unit.get(u.ds).character)) P_('Choose a Warlord (one CHARACTER unit).');
  if (lords.length > 1) P_('Only one unit can be the Warlord.');
  for (const u of lords) {
    const ds = P.unit.get(u.ds);
    if (!ds.character) P_(`${res.names.get(u.k)} can't be the Warlord: it isn't a CHARACTER.`);
    else if (eleven && !ds.fkeywords.includes(P.keyword)) P_(`${res.names.get(u.k)} can't be the Warlord: it doesn't have the ${P.keyword} keyword.`);
    for (const d of list.dets.map((id) => P.det.get(id)).filter(Boolean)) {
      if (d.noWarlord && hasKw(ds, d.noWarlord)) P_(`${res.names.get(u.k)} can't be the Warlord: ${d.name} says no ${d.noWarlord} model can be.`);
    }
  }

  // Enhancements
  const uses = new Map();
  for (const u of units) {
    if (!u.enh.length) continue;
    const ds = P.unit.get(u.ds);
    const who = res.names.get(u.k);
    if (u.enh.length > 1) P_(`${who} has ${u.enh.length} enhancements: one at most.`);
    for (const id of u.enh) {
      const e = P.enh.get(id);
      if (!e) { P_(`${who}: an enhancement isn't in the current rules.`); continue; }
      uses.set(e.id, (uses.get(e.id) ?? 0) + 1);
      if (!list.dets.includes(e.det.id)) P_(`${e.name} comes from ${e.det.name}, which isn't the list's detachment.`);
      if (ds.epic) P_(`${who}: Epic Heroes can't take enhancements.`);
      else if (ds.noEnh) P_(`${who} can't be given enhancements (${ds.noEnh}), unless another rule says so.`);
      else if (!e.upgrade && !ds.character) P_(`${who}: only CHARACTER units can take ${e.name}${eleven ? ' (it isn\'t an Upgrade)' : ''}.`);
      for (const d of list.dets.map((x) => P.det.get(x)).filter(Boolean)) {
        if (d.ownEnh && d.id !== e.det.id && hasKw(ds, d.ownEnh)) P_(`${who}: ${d.ownEnh} units can only take enhancements from ${d.name}.`);
      }
      if (P.mappedEnh.has(e.id) && !ds.enh.includes(e.id)) P_(`${who} can't take ${e.name}.`);
    }
  }
  let enhCount = 0;
  for (const [id, n] of uses) {
    const e = P.enh.get(id);
    if (!e.upgrade && n > 1) P_(`${e.name} is in the list ${n} times: each enhancement only once.`);
    if (e.upgrade && n > 3) P_(`${e.name} is in the list ${n} times: an Upgrade at most 3 times.`);
    enhCount += e.upgrade ? 1 : n;
  }
  if (enhCount > S.enh) P_(`${enhCount} enhancements: ${S.label} allows ${S.enh}${eleven ? ' (repeats of an Upgrade don\'t count)' : ''}.`);
  res.meters.push({ label: 'Enhancements', v: enhCount, max: S.enh });

  // Leaders and support units
  const byK = new Map(units.map((u) => [u.k, u]));
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const who = res.names.get(u.k);
    if (u.lead) {
      const body = byK.get(u.lead);
      if (body && !ds.leads.includes(body.ds)) P_(`${who} can't lead ${res.names.get(body.k)}.`);
    } else if (ds.support) P_(`${who} is a support unit: it must be attached to a unit it can lead.`);
  }
  for (const b of units) {
    const attached = units.filter((u) => u.lead === b.k);
    if (!attached.length) continue;
    const leaders = attached.filter((u) => !P.unit.get(u.ds).support).length;
    const supports = attached.length - leaders;
    const name = res.names.get(b.k);
    if (leaders > 1) P_(`${name} has ${leaders} leaders attached: one at most${eleven ? '' : ' (unless a Leader\'s rules say otherwise)'}.`);
    if (supports > 1) P_(`${name} has ${supports} support units attached: one at most.`);
    if (eleven && [b, ...attached].filter((u) => u.enh.length).length > 1) P_(`${name} and the units leading it have more than one enhancement between them: one per attached unit.`);
  }

  // Chapters and other sub-factions
  const subs = [...new Set(units.map((u) => P.unit.get(u.ds).sub).filter(Boolean))];
  if (list.sub) {
    for (const s of subs) if (s !== list.sub) P_(`The list is ${list.sub}, but has ${s} units.`);
  } else if (subs.length > 1) {
    // Space Marines can't mix Chapters; other factions' sub-keywords (e.g. Chaos gods) can mix.
    if (P.keyword === 'Adeptus Astartes') P_(`Units from ${subs.join(' and ')}: you cannot include units from more than one Chapter.`);
    else res.notes.push(`Units from ${subs.join(' and ')}: check your army rules allow mixing them.`);
  }
  if (units.some((u) => P.unit.get(u.ds).legends)) res.notes.push('Legends units are usually not allowed in matched play.');
  if (units.some((u) => !P.unit.get(u.ds).price.ctx.length)) res.notes.push('Some units have no points in the data: they count as 0.');
  return res;
}

function fortyPrep(P) {
  P.det = new Map(P.detachments.map((d) => [d.id, d]));
  P.enh = new Map();
  for (const d of P.detachments) for (const e of d.enh) P.enh.set(e.id, { ...e, det: d });
  P.mappedEnh = new Set(P.units.flatMap((u) => u.enh));
  // Restrictions written into the rules text (December 2026 update): units that can't be given
  // enhancements ("A Class of Their Own"), and detachments that stop a keyword's models being the
  // Warlord or limit their enhancements to the detachment's own (Deathwatch).
  // GW's own update log (P.official, editions with an official site) is the official source: where
  // it words one of these differently, it wins over Wahapedia's text.
  const fixes = P.official?.restrictions;
  for (const d of P.detachments) {
    const t = textOf(d.rules.map((r) => r.desc).join(' '));
    d.noWarlord = t.match(/cannot select an? ([A-Z][A-Z' -]*[A-Z]) model to be your WARLORD/)?.[1] ?? null;
    d.ownEnh = t.match(/([A-Z][A-Z' -]*[A-Z]) units can only (?:contain|be given|take) enhancements (?:taken )?from this detachment/)?.[1] ?? null;
    const fix = fixes?.dets.find((x) => norm(x.name) === norm(d.name));
    if (fix?.noWarlord) d.noWarlord = fix.noWarlord;
    if (fix?.ownEnh) d.ownEnh = fix.ownEnh;
  }
  for (const u of P.units) {
    const own = u.abilities.find((a) => /^a class of their own$/i.test(a.name ?? '')
      || /cannot be given (?:an |any )?enhancements?\b/i.test(textOf(a.desc ?? P.abilities?.[a.ref]?.desc)));
    u.noEnh = own ? (own.name || 'its rules') : null;
    const fix = fixes?.noEnh.find((x) => norm(x.unit) === norm(u.name));
    if (fix && !u.noEnh) u.noEnh = `${fix.ability}, from the ${P.official.version} update`;
    u.bucket = fortyBucket(u);
    u.from = Math.min(...(u.price.ctx[0]?.tiers[0]?.sizes ?? []).map((s) => s.cost), Infinity);
    u.sub = u.fkeywords.find((k) => P.subs.includes(k)) ?? null;
  }
}

/** The enhancements a unit could take from the list's detachments. */
function fortyEnhChoices(list, P, ds, u) {
  if (ds.epic) return [];
  const items = list.dets.flatMap((id) => P.det.get(id)?.enh ?? [])
    .filter((e) => (ds.noEnh ? u?.enh.includes(e.id) : (e.upgrade || ds.character) && (!P.mappedEnh.has(e.id) || ds.enh.includes(e.id))))
    .map((e) => ({ id: e.id, name: e.name, cost: e.cost, tag: e.upgrade ? 'Upgrade' : '', desc: e.desc }));
  return items.length ? [{ key: 'enh', title: 'Enhancement', items }] : [];
}

function fortyText(list, P, B, u) {
  const ds = P.unit.get(u.ds);
  const bits = [];
  const sizes = sizesOf(ds, u.ctx);
  if (sizes.length > 1 && sizes[u.size]) bits.push(sizes[u.size].label);
  if (ds.price.ctx.length > 1) bits.push(ds.price.ctx[u.ctx]?.label ?? '');
  for (const [g, n] of Object.entries(u.gear)) bits.push(`${n}× ${g}`);
  for (const id of u.enh) { const e = P.enh.get(id); if (e) bits.push(`${e.name} (+${e.cost})`); }
  return bits.filter(Boolean);
}

const forty11 = {
  id: 'forty11', family: 'forty',
  sizes: {
    incursion: { label: 'Incursion', pts: 1000, dp: 2, enh: 2, units: 2 },
    strike: { label: 'Strike Force', pts: 2000, dp: 3, enh: 4, units: 3 },
  },
  defSize: 'strike',
  buckets: FORTY_BUCKETS,
  rulesName: 'the Muster Armies rules',
  intro: 'Pick a battle size and detachments, then add units. Points (tiered by how many of a unit you take), Detachment Points, unit limits, the Warlord, enhancements and leaders are checked as you go.',
  detNote: 'Incursion gives 2 Detachment Points (or one 3 DP detachment), Strike Force 3. Detachments without points are for other game types, such as Boarding Actions.',
  prep: fortyPrep,
  assess(list, P) { return fortyAssess(list, P, this); },
  enhChoices: fortyEnhChoices,
  unitText: fortyText,
};
const forty10 = {
  ...forty11,
  id: 'forty10',
  sizes: {
    incursion: { label: 'Incursion', pts: 1000, enh: 3 },
    strike: { label: 'Strike Force', pts: 2000, enh: 3 },
    onslaught: { label: 'Onslaught', pts: 3000, enh: 3 },
  },
  rulesName: 'the 10th edition army rules',
  intro: 'Pick a battle size and a detachment, then add units. Points, the Rule of 3, the Warlord, enhancements and leaders are checked as you go.',
  detNote: 'A 10th edition army has one detachment. Boarding Actions detachments are for that game type only.',
  assess(list, P) { return fortyAssess(list, P, this); },
};

// ---------- Warhammer 40,000 8th and 9th ----------
const OLD_BUCKETS = ['HQ', 'Troops', 'Elites', 'Fast Attack', 'Heavy Support', 'Flyers', 'Dedicated Transport', 'Lords of War', 'Fortifications', 'Other'];
const modelCount = (m, u, i) => Math.min(m.max, Math.max(m.min, u.mc[i] ?? m.min));
export function oldModels(ds, u) { return ds.models.reduce((s, m, i) => s + modelCount(m, u, String(i)), 0); }
function oldUnitCost(ds, u) {
  let c = ds.unitCost ?? ds.models.reduce((s, m, i) => s + modelCount(m, u, String(i)) * m.cost, 0);
  for (const g of ds.gear) c += (u.gear[g.id] ?? 0) * g.cost;
  return c;
}
function oldAssess(list, P, B) {
  const S = B.sizes[list.size] ?? B.sizes[B.defSize];
  const res = { cost: new Map(), total: 0, names: new Map(), problems: [], notes: [], meters: [] };
  const P_ = (m) => res.problems.push(m);
  const units = list.units.filter((u) => P.unit.has(u.ds));
  if (units.length < list.units.length) res.notes.push(`${plural(list.units.length - units.length, 'unit')} aren't in the rules data any more and are left out.`);
  const seen = new Map();
  let power = 0;
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const n = (seen.get(u.ds) ?? 0) + 1;
    seen.set(u.ds, n);
    res.names.set(u.k, list.units.filter((x) => x.ds === u.ds).length > 1 ? `${ds.name} #${n}` : ds.name);
    const c = oldUnitCost(ds, u);
    res.cost.set(u.k, c);
    res.total += c;
    power += Number(ds.power) || 0;
  }
  if (res.total > S.pts) P_(`${res.total - S.pts} points over the ${S.pts} limit.`);
  res.meters.push({ label: 'Points', v: res.total, max: S.pts }, { label: 'Power', v: power, max: null });

  for (const [id, n] of seen) { // the Rule of 3
    const ds = P.unit.get(id);
    if (n > 3 && !ds.troops && !ds.dedicated) P_(`${ds.name}: ${n} taken, the limit is 3 (Troops and Dedicated Transports aside).`);
  }
  const lords = units.filter((u) => u.warlord);
  if (!lords.length && units.some((u) => P.unit.get(u.ds).character)) P_('Choose a Warlord (one CHARACTER).');
  if (lords.length > 1) P_('Only one unit can be the Warlord.');
  for (const u of lords) if (!P.unit.get(u.ds).character) P_(`${res.names.get(u.k)} can't be the Warlord: it isn't a CHARACTER.`);

  const uses = new Map();
  let relics = 0;
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const who = res.names.get(u.k);
    const mine = u.enh.map((id) => P.enh.get(id)).filter(Boolean);
    const rs = mine.filter((e) => e.kind === 'relic');
    const ts = mine.filter((e) => e.kind === 'trait');
    relics += rs.length;
    if (rs.length && !ds.character) P_(`${who}: only CHARACTERS can carry a Relic.`);
    if (rs.length > 1) P_(`${who} has ${rs.length} Relics: one each.`);
    if (ts.length && !u.warlord) P_(`${who} has a Warlord trait but isn't the Warlord.`);
    if (ts.length > 1) P_(`${who} has ${ts.length} Warlord traits: one.`);
    for (const e of mine) uses.set(e.id, (uses.get(e.id) ?? 0) + 1);
  }
  for (const [id, n] of uses) if (n > 1) P_(`${P.enh.get(id).name} is in the list ${n} times: once only.`);
  res.meters.push({ label: 'Relics', v: relics, max: null });
  res.notes.push(B.id === 'old8'
    ? 'In 8th edition a model\'s points don\'t include its wargear: tick everything the unit carries, including what it comes with. Detachments (Patrol, Battalion…) and Command Points aren\'t checked.'
    : 'Detachments (Patrol, Battalion…), Command Points, and the CP cost of extra Relics and Warlord traits aren\'t checked.');
  if (units.some((u) => P.unit.get(u.ds).legends)) res.notes.push('Legends units are usually not allowed in matched play.');
  return res;
}
const old9 = {
  id: 'old9', family: 'old',
  sizes: {
    patrol: { label: 'Combat Patrol', pts: 500 },
    incursion: { label: 'Incursion', pts: 1000 },
    strike: { label: 'Strike Force', pts: 2000 },
    onslaught: { label: 'Onslaught', pts: 3000 },
  },
  defSize: 'strike',
  buckets: OLD_BUCKETS,
  rulesName: 'the rules this builder checks',
  intro: 'Pick a battle size, then add units: set how many models each has and tick its wargear. Points, the Rule of 3, the Warlord, Relics and Warlord traits are checked as you go.',
  prep(P) {
    P.det = new Map();
    P.enh = new Map([...P.relics.map((r) => [r.id, { ...r, kind: 'relic', cost: 0 }]), ...P.traits.map((t) => [t.id, { ...t, kind: 'trait', cost: 0 }])]);
    for (const u of P.units) {
      u.bucket = OLD_BUCKETS.includes(u.role) ? u.role : 'Other';
      u.from = u.unitCost ?? u.models.reduce((s, m) => s + m.min * m.cost, 0);
      u.sub = null;
    }
  },
  assess(list, P) { return oldAssess(list, P, this); },
  enhChoices(list, P, ds, u) {
    const out = [];
    if (ds.character && P.relics.length) out.push({ key: 'relic', title: 'Relic', items: P.relics.map((r) => ({ id: r.id, name: r.name, cost: 0, tag: r.group, desc: r.desc })) });
    if (u.warlord && P.traits.length) out.push({ key: 'trait', title: 'Warlord trait', items: P.traits.map((t) => ({ id: t.id, name: t.name, cost: 0, tag: t.group, desc: t.desc })) });
    return out;
  },
  unitText(list, P, B, u) {
    const ds = P.unit.get(u.ds);
    const bits = [];
    if (!ds.unitCost) for (const [i, m] of ds.models.entries()) if (m.max > m.min || m.max > 1) bits.push(`${modelCount(m, u, String(i))} ${m.name}`);
    for (const g of ds.gear) if (u.gear[g.id]) bits.push(`${u.gear[g.id]}× ${g.name}`);
    for (const id of u.enh) { const e = P.enh.get(id); if (e) bits.push(e.name); }
    return bits;
  },
};
const old8 = {
  ...old9,
  id: 'old8',
  sizes: {
    patrol: { label: '500 points', pts: 500 },
    incursion: { label: '1,000 points', pts: 1000 },
    strike: { label: '2,000 points', pts: 2000 },
    onslaught: { label: '3,000 points', pts: 3000 },
  },
  intro: 'Pick a points limit, then add units: set how many models each has and tick its wargear (in 8th edition wargear is paid for, even what a unit comes with). Points, the Rule of 3 and the Warlord are checked as you go.',
  assess(list, P) { return oldAssess(list, P, this); },
};

// ---------- Age of Sigmar 4th ----------
const AOS_BUCKETS = ['Heroes', 'Infantry', 'Cavalry', 'Beasts', 'Monsters', 'War Machines', 'Regiments of Renown', 'Faction Terrain', 'Manifestations', 'Other'];
function aosBucket(u) {
  const r = u.role.toLowerCase();
  if (u.ror) return 'Regiments of Renown';
  if (u.terrain) return 'Faction Terrain';
  if (u.manif) return 'Manifestations';
  if (u.hero) return 'Heroes';
  if (r.includes('infantry')) return 'Infantry';
  if (r.includes('cavalry')) return 'Cavalry';
  if (r.includes('monster')) return 'Monsters';
  if (r.includes('war machine')) return 'War Machines';
  if (r.includes('beast')) return 'Beasts';
  return 'Other';
}
/** Which of a hero's regiment options a unit fits (by name or keyword), or null. */
export function regimentSlot(hero, ds) {
  const names = new Set([norm(ds.name), ...ds.keywords.map((k) => norm(k.replace(/\s*\(.*\)$/, ''))), ...ds.fkeywords.map(norm)]);
  return hero.regOpts.find((o) => names.has(norm(o.name))) ?? null;
}
const ENH_KINDS = { trait: 'Heroic trait', artefact: 'Artefact of power', monstrous: 'Monstrous trait' };

function aosAssess(list, P, B) {
  const S = B.sizes[list.size] ?? B.sizes[B.defSize];
  const res = { cost: new Map(), total: 0, names: new Map(), problems: [], notes: [], meters: [] };
  const P_ = (m) => res.problems.push(m);
  const units = list.units.filter((u) => P.unit.has(u.ds));
  if (units.length < list.units.length) res.notes.push(`${plural(list.units.length - units.length, 'unit')} aren't in the current rules any more and are left out.`);
  const seen = new Map();
  let aux = 0;
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const n = (seen.get(u.ds) ?? 0) + 1;
    seen.set(u.ds, n);
    res.names.set(u.k, list.units.filter((x) => x.ds === u.ds).length > 1 ? `${ds.name} #${n}` : ds.name);
    let c = (ds.cost ?? 0) * (u.reinf && ds.reinforce ? 2 : 1);
    if (u.aux && !ds.ror && !ds.terrain) { aux += 1; c += (aux - 1) * 20; } // each auxiliary unit after the first: +20, +40, +60…
    res.cost.set(u.k, c);
    res.total += c;
  }
  if (res.total > S.pts) P_(`${res.total - S.pts} points over the ${S.pts} limit.`);
  res.meters.push({ label: 'Points', v: res.total, max: S.pts });

  // Regiments: a hero not in another hero's regiment leads one.
  const byK = new Map(units.map((u) => [u.k, u]));
  const leaders = units.filter((u) => { const ds = P.unit.get(u.ds); return ds.hero && !ds.ror && !ds.manif && !u.aux && !u.lead; });
  res.meters.push({ label: 'Regiments', v: leaders.length, max: 5 });
  if (!leaders.length) P_('Add a HERO to lead a regiment: an army needs at least one.');
  if (leaders.length > 5) P_(`${leaders.length} regiments: 5 at most.`);
  const general = units.filter((u) => u.warlord);
  if (leaders.length && !general.length) P_('Pick your general (a HERO leading a regiment).');
  if (general.length > 1) P_('Only one general.');
  for (const g of general) {
    const ds = P.unit.get(g.ds);
    if (!leaders.includes(g)) P_(`${res.names.get(g.k)} can't be the general: the general must be a HERO leading a regiment${ds.ror ? ' (not a Regiment of Renown)' : ''}.`);
  }
  const warmasters = units.filter((u) => P.unit.get(u.ds).warmaster && !P.unit.get(u.ds).ror);
  if (warmasters.length && !general.some((g) => warmasters.includes(g))) P_(`You have a WARMASTER (${warmasters.map((u) => res.names.get(u.k)).join(', ')}): one of them must be your general.`);
  for (const h of leaders) {
    const hds = P.unit.get(h.ds);
    const members = units.filter((u) => u.lead === h.k);
    const nonHero = members.filter((u) => !P.unit.get(u.ds).hero).length;
    const max = h.warlord ? 4 : 3;
    const name = res.names.get(h.k);
    if (nonHero > max) P_(`${name}'s regiment has ${nonHero} non-HERO units: ${max} at most${h.warlord ? ' (the general\'s regiment)' : ''}.`);
    const slots = new Map();
    for (const m of members) {
      const slot = regimentSlot(hds, P.unit.get(m.ds));
      if (!slot) { P_(`${res.names.get(m.k)} can't join ${name}'s regiment.`); continue; }
      slots.set(slot, (slots.get(slot) ?? 0) + 1);
    }
    for (const o of hds.regOpts) {
      const n = slots.get(o) ?? 0;
      if (o.max !== null && n > o.max) P_(`${name}'s regiment has ${n} ${o.name}: ${o.max} at most.`);
      if (n < o.min) P_(`${name}'s regiment needs ${o.min} ${o.name}.`);
    }
  }
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const who = res.names.get(u.k);
    if (ds.ror || ds.terrain || ds.manif) continue;
    if (u.lead) {
      const h = byK.get(u.lead);
      if (h && (h.lead || h.aux)) P_(`${who} is in ${res.names.get(h.k)}'s regiment, but ${res.names.get(h.k)} isn't leading one.`);
      if (ds.hero && h && !regimentSlot(P.unit.get(h.ds), ds)) P_(`${who} can't join ${res.names.get(h.k)}'s regiment.`);
    } else if (!ds.hero && !u.aux) P_(`${who} isn't in a regiment: put it in one, or tick Auxiliary.`);
    if (u.aux && ds.hero && ds.regOpts.some((o) => o.min > 0)) P_(`${who} has compulsory regiment options, so it can't be an auxiliary unit.`);
    if (u.reinf && !ds.reinforce) P_(`${who} can't be reinforced.`);
  }
  if (aux) res.meters.push({ label: 'Auxiliary', v: aux, max: null });

  // Unique units, Regiments of Renown, faction terrain
  for (const [id, n] of seen) {
    const ds = P.unit.get(id);
    if (ds.unique && n > 1) P_(`${ds.name} is UNIQUE: once only.`);
  }
  const rors = units.filter((u) => P.unit.get(u.ds).ror);
  if (rors.length > 1) P_(`${rors.length} Regiments of Renown: one at most.`);
  if (rors.some((u) => P.unit.get(u.ds).cost === null)) res.notes.push('A Regiment of Renown has no points in the data: it counts as 0.');
  const terrain = units.filter((u) => P.unit.get(u.ds).terrain);
  if (terrain.length > 1) P_(`${terrain.length} faction terrain features: pick 1.`);
  if (units.some((u) => P.unit.get(u.ds).manif)) res.notes.push('Manifestations come from your manifestation lore; they don\'t need to be on the roster.');

  // Enhancements: 1 from each table, each once, one of each type per unit, not on UNIQUE units or Regiments of Renown.
  const tables = new Map();
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const who = res.names.get(u.k);
    const kinds = new Map();
    for (const id of u.enh) {
      const e = P.enh.get(id);
      if (!e) { P_(`${who}: an enhancement isn't in the current rules.`); continue; }
      if (ds.unique) P_(`${who} is UNIQUE: it can't be given ${e.name}.`);
      if (ds.ror) P_(`${who} is from a Regiment of Renown: it can't be given ${e.name}.`);
      if (!ds.hero) P_(`${who} isn't a HERO: it can't be given ${e.name}.`);
      if (e.kind === 'monstrous' && !ds.monster) P_(`${who} isn't a MONSTER: it can't take ${e.name}.`);
      kinds.set(e.kind, (kinds.get(e.kind) ?? 0) + 1);
      if (!tables.has(e.table)) tables.set(e.table, []);
      tables.get(e.table).push(e);
    }
    for (const [k, n] of kinds) if (n > 1) P_(`${who} has ${n} ${ENH_KINDS[k] ?? 'enhancement'}s: one of each type.`);
  }
  for (const [table, es] of tables) {
    if (es.length > 1) P_(`${es.length} enhancements from ${table}: 1 from each table.`);
  }
  res.meters.push({ label: 'Enhancements', v: [...tables.values()].reduce((s, x) => s + x.length, 0), max: P.enhTables.length });

  // Formation and lores
  if (P.formations.length && !P.formations.some((f) => f.id === list.form)) res.notes.push('No battle formation picked.');
  if (units.some((u) => P.unit.get(u.ds).legends)) res.notes.push('Legends warscrolls are not allowed in matched play.');
  return res;
}
const aos4 = {
  id: 'aos4', family: 'aos',
  sizes: {
    small: { label: '1,000 points', pts: 1000 },
    standard: { label: '2,000 points', pts: 2000 },
  },
  defSize: 'standard',
  buckets: AOS_BUCKETS,
  rulesName: 'the Army Composition rules',
  intro: 'Pick a points limit, a battle formation and lores, then add units: put each in a HERO\'s regiment or make it auxiliary. Points, regiments, the general, reinforced and unique units and enhancements are checked as you go.',
  prep(P) {
    P.det = new Map();
    P.enh = new Map();
    P.enhTables = [];
    const kindTables = (kind) => P.groups.filter((g) => g.kind === kind).flatMap((g) => g.tables);
    for (const kind of Object.keys(ENH_KINDS)) {
      for (const t of kindTables(kind)) {
        P.enhTables.push({ ...t, kind });
        for (const e of t.items) P.enh.set(e.id, { ...e, kind, table: t.name });
      }
    }
    P.formations = kindTables('form');
    P.lores = { spell: kindTables('spell'), prayer: kindTables('prayer'), manif: kindTables('manif') };
    for (const u of P.units) {
      u.bucket = aosBucket(u);
      u.from = u.cost ?? Infinity;
      u.sub = null;
    }
  },
  assess(list, P) { return aosAssess(list, P, this); },
  enhChoices(list, P, ds) {
    if (!ds.hero || ds.unique || ds.ror) return [];
    return P.enhTables.filter((t) => t.kind !== 'monstrous' || ds.monster)
      .map((t) => ({ key: t.id, title: t.name, items: t.items.map((e) => ({ id: e.id, name: e.name, cost: 0, tag: '', desc: e.desc })) }));
  },
  unitText(list, P, B, u) {
    const ds = P.unit.get(u.ds);
    const bits = [];
    if (u.reinf && ds.reinforce) bits.push('Reinforced');
    if (u.aux) bits.push('Auxiliary');
    for (const id of u.enh) { const e = P.enh.get(id); if (e) bits.push(e.name); }
    return bits;
  },
};

export const BUILDERS = { forty11, forty10, old9, old8, aos4 };

/** A new unit for the list. */
export function newUnit(ds) {
  return { k: newId(), ds: ds.id, size: 0, ctx: 0, gear: {}, mc: {}, opts: [], enh: [], lead: null, warlord: false, reinf: false, aux: false };
}
/** Fill in what an older saved unit lacks. */
export function fixUnit(u) {
  return { gear: {}, mc: {}, opts: [], lead: null, warlord: false, reinf: false, aux: false, ctx: 0, size: 0, ...u, enh: Array.isArray(u.enh) ? u.enh : u.enh ? [u.enh] : [] };
}

/** The list as plain text, for pasting into a chat. */
export function listText(list, P, B, A, edLabel) {
  const S = B.sizes[list.size] ?? B.sizes[B.defSize];
  const head = [`${P.name}${list.sub ? ` (${list.sub})` : ''}`, S.label];
  if (B.family === 'forty') head.push(list.dets.map((id) => P.det.get(id)).filter(Boolean).map((d) => (d.dp !== null ? `${d.name} (${d.dp} DP)` : d.name)).join(', ') || 'no detachment');
  if (B.family === 'aos') {
    const f = P.formations.find((x) => x.id === list.form);
    if (f) head.push(f.name);
    for (const k of ['spell', 'prayer', 'manif']) { const l = P.lores[k].find((x) => x.id === list.lores?.[k]); if (l) head.push(l.name); }
  }
  const lines = [`${list.name}: ${A.total} / ${S.pts} pts`, `${edLabel} · ${head.join(' · ')}`];
  const line = (u, indent = '') => {
    const bits = [`${indent}• ${A.names.get(u.k)}: ${A.cost.get(u.k)} pts`];
    if (u.warlord) bits.push(B.family === 'aos' ? 'General' : 'Warlord');
    bits.push(...B.unitText(list, P, B, u));
    if (B.family === 'forty' && u.lead && A.names.has(u.lead)) bits.push(`leading ${A.names.get(u.lead)}`);
    return bits.join(' · ');
  };
  const known = list.units.filter((u) => P.unit.has(u.ds));
  if (B.family === 'aos') {
    const heroes = known.filter((u) => P.unit.get(u.ds).hero && !P.unit.get(u.ds).ror && !u.lead && !u.aux);
    heroes.forEach((h, i) => {
      lines.push('', `REGIMENT ${i + 1}${h.warlord ? ' (GENERAL)' : ''}`, line(h));
      for (const m of known.filter((u) => u.lead === h.k)) lines.push(line(m, '  '));
    });
    const placed = new Set([...heroes.map((u) => u.k), ...known.filter((u) => heroes.some((h) => h.k === u.lead)).map((u) => u.k)]);
    const rest = known.filter((u) => !placed.has(u.k));
    if (rest.length) { lines.push('', 'OTHER'); for (const u of rest) lines.push(line(u)); }
  } else {
    for (const b of B.buckets) {
      const us = known.filter((u) => P.unit.get(u.ds).bucket === b);
      if (!us.length) continue;
      lines.push('', b.toUpperCase());
      for (const u of us) lines.push(line(u));
    }
  }
  if (list.notes) lines.push('', list.notes);
  lines.push('', `Built with 40,000 in Campfire · rules data: Wahapedia${P.updated ? ` (${P.updated.slice(0, 10)})` : ''}`);
  return lines.join('\n');
}
