import { sql, db } from '../db.js';

/**
 * Whiteboard: a set of items (strokes, shapes, text, images), each stored as its own row so
 * an edit only rewrites what changed. Operations:
 *   { t: 'put', items: [...] }   add or replace items (whole item objects)
 *   { t: 'del', ids: [...] }     remove items
 *   { t: 'clear' }               remove everything
 */

const MAX_ITEM_BYTES = 300_000;
const MAX_ITEMS = 20_000;
const TYPES = new Set(['stroke', 'line', 'arrow', 'rect', 'ellipse', 'poly', 'text', 'image']);
const ID_RE = /^[\w-]{4,40}$/;

class OpError extends Error { expose = true; }

function validItem(it) {
  if (!it || typeof it !== 'object' || !ID_RE.test(it.id ?? '') || !TYPES.has(it.type)) return false;
  // Images may only point at files uploaded to this server, so a board can't load outside content.
  if (it.type === 'image' && (typeof it.src !== 'string' || !/^\/files\/[\w-]+\/[^?#]*$/.test(it.src))) return false;
  return true;
}

export const whiteboardType = {
  initialState: () => null,

  snapshot(inst) {
    const rows = sql('SELECT data FROM module_items WHERE module_id = ?').all(inst.id);
    return { items: rows.map((r) => JSON.parse(r.data)) };
  },

  applyOp(inst, op, user) {
    if (op.t === 'put') {
      if (!Array.isArray(op.items) || op.items.length > 2000) throw new OpError('Bad items');
      const count = sql('SELECT COUNT(*) AS n FROM module_items WHERE module_id = ?').get(inst.id).n;
      const clean = [];
      db.exec('BEGIN');
      try {
        for (const it of op.items) {
          if (!validItem(it)) continue;
          const json = JSON.stringify({ ...it, by: user.id });
          if (json.length > MAX_ITEM_BYTES) continue;
          if (count + clean.length >= MAX_ITEMS && !sql('SELECT 1 FROM module_items WHERE module_id = ? AND id = ?').get(inst.id, it.id)) continue;
          sql('INSERT OR REPLACE INTO module_items (module_id, id, data) VALUES (?, ?, ?)').run(inst.id, it.id, json);
          clean.push(JSON.parse(json));
        }
        db.exec('COMMIT');
      } catch (e) { db.exec('ROLLBACK'); throw e; }
      return clean.length ? { t: 'put', items: clean } : null;
    }
    if (op.t === 'del') {
      if (!Array.isArray(op.ids)) throw new OpError('Bad ids');
      const ids = op.ids.filter((x) => typeof x === 'string' && ID_RE.test(x)).slice(0, 20000);
      db.exec('BEGIN');
      try {
        for (const id of ids) sql('DELETE FROM module_items WHERE module_id = ? AND id = ?').run(inst.id, id);
        db.exec('COMMIT');
      } catch (e) { db.exec('ROLLBACK'); throw e; }
      return { t: 'del', ids };
    }
    if (op.t === 'clear') {
      sql('DELETE FROM module_items WHERE module_id = ?').run(inst.id);
      return { t: 'clear' };
    }
    return null;
  },
};
