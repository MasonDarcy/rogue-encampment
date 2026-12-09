import { sql } from '../db.js';

/**
 * A shared view, for activities whose content comes from elsewhere (live feeds, the git history)
 * and where what's shared is just where everyone is looking: which tab, which month, which build,
 * where on the map. Like WIKI//TERM, anyone can move it and everyone following moves with them;
 * anyone can switch to looking on their own (that happens in the browser alone).
 *
 * State: { view: { [key]: small JSON value }, by: userId of the last change }
 * Ops:   { t:'set', key, value }  -> the others get { t:'set', key, value, by }
 *
 * Used by Toronto (ttc, and the older season and weather) and PATCH//NOTES. Who is looking at
 * what (their tab, their pointer) is ephemeral and never comes through here.
 */

const KEY = /^[a-z][\w.-]{0,40}$/i;
const MAX_VALUE = 2000;
const MAX_KEYS = 60;
const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };

export const viewType = {
  initialState: () => ({ view: {} }),
  load(inst) {
    let s = null;
    try { s = JSON.parse(inst.row.state); } catch { /* fresh */ }
    const view = s && typeof s.view === 'object' && !Array.isArray(s.view) ? s.view : {};
    inst.data = { view, by: s?.by ?? null, dirty: false };
  },
  save(inst) {
    if (!inst.data.dirty) return;
    inst.data.dirty = false;
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify({ view: inst.data.view, by: inst.data.by }), inst.id);
  },
  snapshot: (inst) => ({ view: inst.data.view, by: inst.data.by }),
  applyOp(inst, op, user) {
    if (op?.t !== 'set') fail('Unknown op');
    const key = String(op.key ?? '');
    if (!KEY.test(key)) fail('Bad key');
    const json = JSON.stringify(op.value ?? null);
    if (json.length > MAX_VALUE) fail('Too big');
    const d = inst.data;
    if (!(key in d.view) && Object.keys(d.view).length >= MAX_KEYS) fail('Too many keys');
    d.view[key] = JSON.parse(json);
    d.by = user.id;
    d.dirty = true;
    return { t: 'set', key, value: d.view[key], by: user.id };
  },
};
