import { sql } from '../db.js';

/**
 * 40,000: the Warhammer 40,000 rules (from Wahapedia, see src/w40k.js) and army lists.
 *
 * Browsing the rules is personal (nothing to store); the army lists are kept here. Everyone in the
 * activity sees everyone's lists; only whoever made a list (or an admin, to delete) can change it.
 * Whether a list is legal (points, detachment points, unit limits, enhancements, leaders) is
 * worked out in the page from the rules data, and shown there as warnings: the server only checks
 * that a list is well-formed and not huge.
 *
 * State: { lists: { [id]: list } }
 *   list: { id, owner, name, faction, size: 'incursion'|'strike', dets: [detachment id], sub,
 *           units: [{ k, ds, size, ctx, gear: { [name]: n }, enh, lead, warlord }], notes, pts, updated }
 * Ops:   { t:'save', list }  { t:'delete', id }
 * Out:   { t:'list', list }  { t:'gone', id }
 */

const ID_RE = /^[\w-]{6,40}$/;
const DS_RE = /^[\w-]{1,24}$/;
const FACTION_RE = /^[A-Za-z]{1,8}$/;
const MAX_UNITS = 120;
const MAX_PER_USER = 40;
const MAX_LISTS = 400;
const MAX_BYTES = 60000;
const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : lo);

function cleanUnit(u) {
  if (!u || typeof u !== 'object' || !ID_RE.test(u.k ?? '') || !DS_RE.test(u.ds ?? '')) fail('Bad unit in the list');
  const gear = {};
  if (u.gear && typeof u.gear === 'object') {
    for (const [name, n] of Object.entries(u.gear).slice(0, 12)) if (typeof name === 'string' && name.length <= 80 && int(n, 0, 30)) gear[name] = n;
  }
  return {
    k: u.k,
    ds: u.ds,
    size: int(u.size, 0, 30),
    ctx: int(u.ctx, 0, 5),
    gear,
    enh: DS_RE.test(u.enh ?? '') ? u.enh : null,
    lead: ID_RE.test(u.lead ?? '') ? u.lead : null,
    warlord: u.warlord === true,
  };
}

function cleanList(l, owner) {
  if (!l || typeof l !== 'object' || Array.isArray(l)) fail('Bad list');
  if (!ID_RE.test(l.id ?? '')) fail('Bad list id');
  if (!FACTION_RE.test(l.faction ?? '')) fail('Pick a faction');
  if (!Array.isArray(l.units) || l.units.length > MAX_UNITS) fail(`A list holds up to ${MAX_UNITS} units`);
  const units = l.units.map(cleanUnit);
  const keys = new Set(units.map((u) => u.k));
  for (const u of units) if (u.lead && (!keys.has(u.lead) || u.lead === u.k)) u.lead = null;
  const list = {
    id: l.id,
    owner,
    name: str(l.name, 60) || 'Unnamed army',
    faction: l.faction,
    size: l.size === 'incursion' ? 'incursion' : 'strike',
    dets: Array.isArray(l.dets) ? [...new Set(l.dets.filter((d) => DS_RE.test(d ?? '')))].slice(0, 6) : [],
    sub: str(l.sub, 40) || null,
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
