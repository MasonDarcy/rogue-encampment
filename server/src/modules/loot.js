import { sql } from '../db.js';

/**
 * LOOT FORGE: roll classic-ARPG items (the rolling happens in the browser, see
 * public/js/activities/lootEngine.js) and keep the ones you like in your own stash.
 *
 * State: { stash: { [userId]: [item] }, feed: [{ uid, item, at }] }
 *   item: the rolled item (plain JSON) plus { id, x, y } for its place in the stash grid.
 * Ops:  { t:'keep', item }  { t:'move', id, x, y }  { t:'drop', id }  { t:'clear' }
 *       { t:'found', item }   a notable roll, shown to everyone in the feed
 * Everyone sees everyone's stash (read-only); only you can change yours.
 */

export const COLS = 10, ROWS = 8;
const MAX_ITEM_BYTES = 6000;
const FEED_MAX = 40;
const ID_RE = /^[\w-]{6,40}$/;
const QUALITIES = new Set(['low', 'normal', 'superior', 'magic', 'rare', 'set', 'unique']);
const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };

function cleanItem(it) {
  if (!it || typeof it !== 'object' || Array.isArray(it)) fail('Bad item');
  if (JSON.stringify(it).length > MAX_ITEM_BYTES) fail('Item too big');
  if (!QUALITIES.has(it.q) || typeof it.c !== 'string' || it.c.length > 8 || !Array.isArray(it.mods)) fail('Bad item');
  const w = Number(it.w), h = Number(it.h);
  if (![1, 2, 3, 4].includes(w) || ![1, 2, 3, 4].includes(h)) fail('Bad item size');
  return { ...it, w, h };
}

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function fits(items, it, x, y, ignoreId) {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x + it.w > COLS || y + it.h > ROWS) return false;
  return !items.some((o) => o.id !== ignoreId && overlaps({ x, y, w: it.w, h: it.h }, o));
}
/** First free spot, scanning columns left to right like a game inventory does. */
function freeSpot(items, it) {
  for (let x = 0; x <= COLS - it.w; x++) for (let y = 0; y <= ROWS - it.h; y++) if (fits(items, it, x, y)) return { x, y };
  return null;
}

export const lootType = {
  initialState: () => ({ stash: {}, feed: [] }),
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = { stash: s.stash && typeof s.stash === 'object' ? s.stash : {}, feed: Array.isArray(s.feed) ? s.feed.slice(-FEED_MAX) : [] };
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst) => ({ t: 'state', stash: inst.data.stash, feed: inst.data.feed }),
  applyOp(inst, op, user) {
    const d = inst.data;
    const mine = (d.stash[user.id] ??= []);
    const sendStash = () => inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'stash', uid: user.id, items: mine } });
    if (op.t === 'keep') {
      const it = cleanItem(op.item);
      if (!ID_RE.test(it.id ?? '')) fail('Bad item id');
      if (mine.some((o) => o.id === it.id)) return null;
      const spot = fits(mine, it, op.x, op.y) ? { x: op.x, y: op.y } : freeSpot(mine, it);
      if (!spot) fail('Your stash is full: drop something first');
      mine.push({ ...it, ...spot });
      sendStash();
    } else if (op.t === 'move') {
      const it = mine.find((o) => o.id === op.id);
      if (!it) fail('No such item');
      if (!fits(mine, it, op.x, op.y, it.id)) fail('It doesn\'t fit there');
      it.x = op.x; it.y = op.y;
      sendStash();
    } else if (op.t === 'drop') {
      const i = mine.findIndex((o) => o.id === op.id);
      if (i < 0) return null;
      mine.splice(i, 1);
      sendStash();
    } else if (op.t === 'clear') {
      mine.length = 0;
      sendStash();
    } else if (op.t === 'found') {
      const it = cleanItem(op.item);
      if (!['rare', 'set', 'unique'].includes(it.q)) return null;
      const entry = { uid: user.id, item: it, at: Date.now() };
      d.feed.push(entry);
      if (d.feed.length > FEED_MAX) d.feed.shift();
      inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'feed', entry } });
      if (it.q !== 'rare') inst.setInfo({ title: `${it.n} found` });
    } else fail('Unknown op');
    return null;
  },
};
