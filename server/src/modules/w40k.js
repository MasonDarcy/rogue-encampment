import { sql } from '../db.js';
import { EDITIONS } from '../wahapedia/index.js';

/**
 * 40,000: Warhammer 40,000 and Age of Sigmar rules (from Wahapedia, see src/wahapedia/) and army lists.
 *
 * Browsing the rules is personal (nothing to store); the army lists are kept here. Everyone in the
 * activity sees everyone's lists; only whoever made a list (or an admin, to delete) can change it.
 * Whether a list is legal (points, detachment points, unit limits, enhancements, leaders) is
 * worked out in the page from the rules data (public/js/activities/w40kBuild.js), and shown there as
 * warnings: the server only checks that a list is well-formed and not huge.
 *
 * State: { lists: { [id]: list } }
 *   list: { id, owner, name, ed: edition id, faction, size: battle size key, dets: [detachment id], sub,
 *           form: battle formation id, lores: { spell, prayer, manif }, units, notes, pts, updated }
 *   unit: { k, ds: datasheet id, size: unit size index, ctx: price list index, gear: { [item]: n },
 *           mc: { [model line]: n }, opts: [ticked option line], enh: [enhancement id], lead: unit key
 *           (the unit it leads, or for Age of Sigmar the hero whose regiment it's in), warlord,
 *           reinf: reinforced, aux: auxiliary }
 * Ops:   { t:'save', list }  { t:'delete', id }
 * Out:   { t:'list', list }  { t:'gone', id }
 */

const ID_RE = /^[\w-]{6,40}$/;
const DS_RE = /^[\w-]{1,24}$/;
const FACTION_RE = /^[A-Za-z0-9]{1,10}$/;
const SIZE_RE = /^[a-z]{2,12}$/;
const ED_IDS = new Set(EDITIONS.map((e) => e.id));
const MAX_UNITS = 120;
const MAX_PER_USER = 40;
const MAX_LISTS = 400;
const MAX_BYTES = 60000;
const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : lo);
const ids = (a, max) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === 'string' && DS_RE.test(x)))].slice(0, max) : []);
/** { key: count } with short keys and whole counts. */
function counts(o, keyMax, n, hi) {
  const out = {};
  if (o && typeof o === 'object' && !Array.isArray(o)) {
    for (const [k, v] of Object.entries(o).slice(0, n)) if (k.length <= keyMax && Number.isInteger(v) && v > 0 && v <= hi) out[k] = v;
  }
  return out;
}

function cleanUnit(u) {
  if (!u || typeof u !== 'object' || !ID_RE.test(u.k ?? '') || !DS_RE.test(u.ds ?? '')) fail('Bad unit in the list');
  return {
    k: u.k,
    ds: u.ds,
    size: int(u.size, 0, 30),
    ctx: int(u.ctx, 0, 5),
    gear: counts(u.gear, 80, 24, 100),
    mc: counts(u.mc, 3, 12, 200),
    opts: Array.isArray(u.opts) ? [...new Set(u.opts.filter((i) => Number.isInteger(i) && i >= 0 && i < 60))].slice(0, 60) : [],
    enh: ids(typeof u.enh === 'string' ? [u.enh] : u.enh, 6),
    lead: ID_RE.test(u.lead ?? '') ? u.lead : null,
    warlord: u.warlord === true,
    reinf: u.reinf === true,
    aux: u.aux === true,
  };
}

function cleanList(l, owner) {
  if (!l || typeof l !== 'object' || Array.isArray(l)) fail('Bad list');
  if (!ID_RE.test(l.id ?? '')) fail('Bad list id');
  if (!FACTION_RE.test(l.faction ?? '')) fail('Pick a faction');
  const ed = l.ed ?? '40k-11';
  if (!ED_IDS.has(ed)) fail('Pick a game and edition');
  if (!Array.isArray(l.units) || l.units.length > MAX_UNITS) fail(`A list holds up to ${MAX_UNITS} units`);
  const units = l.units.map(cleanUnit);
  const keys = new Set(units.map((u) => u.k));
  for (const u of units) if (u.lead && (!keys.has(u.lead) || u.lead === u.k)) u.lead = null;
  const list = {
    id: l.id,
    owner,
    name: str(l.name, 60) || 'Unnamed army',
    ed,
    faction: l.faction,
    size: SIZE_RE.test(l.size ?? '') ? l.size : 'strike',
    dets: ids(l.dets, 6),
    sub: str(l.sub, 40) || null,
    form: DS_RE.test(l.form ?? '') ? l.form : null,
    lores: Object.fromEntries(['spell', 'prayer', 'manif'].map((k) => [k, DS_RE.test(l.lores?.[k] ?? '') ? l.lores[k] : null])),
    units,
    notes: str(l.notes, 2000),
    pts: int(l.pts, 0, 99999),
    updated: Date.now(),
  };
  if (JSON.stringify(list).length > MAX_BYTES) fail('That list is too big');
  return list;
}

export const w40kType = {
  initialState: () => ({ lists: {} }),
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = { lists: s.lists && typeof s.lists === 'object' ? s.lists : {} };
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst) => ({ t: 'state', lists: inst.data.lists }),
  applyOp(inst, op, user) {
    const lists = inst.data.lists;
    const emit = (out) => inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: user.id, op: out });
    if (op.t === 'save') {
      const old = lists[op.list?.id];
      if (old && old.owner !== user.id) fail('Only whoever made this list can change it');
      if (!old) {
        const all = Object.values(lists);
        if (all.length >= MAX_LISTS) fail('Too many lists here: delete some first');
        if (all.filter((x) => x.owner === user.id).length >= MAX_PER_USER) fail(`You have ${MAX_PER_USER} lists here: delete some first`);
      }
      const list = cleanList(op.list, user.id);
      lists[list.id] = list;
      emit({ t: 'list', list });
      inst.setInfo({ title: `${list.name} · ${list.pts} pts` });
    } else if (op.t === 'delete') {
      const old = lists[op.id];
      if (!old) return null;
      if (old.owner !== user.id && !user.isAdmin) fail('Only whoever made this list (or an admin) can delete it');
      delete lists[op.id];
      emit({ t: 'gone', id: op.id });
    } else fail('Unknown op');
    return null;
  },
};
