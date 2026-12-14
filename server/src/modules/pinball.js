import { sql } from '../db.js';

/**
 * STARLANE: a space pinball table. The game itself runs in each player's browser (see
 * public/js/activities/pinball.js); the server keeps this activity's high-score board.
 *
 * State: { scores: [{ uid, score, rank, voyages, at }] }   the best games, highest first
 * Ops:   { t:'score', score, rank, voyages }   a finished game; returns nothing, the server
 *        broadcasts { t:'scores', scores, last } to everyone here
 * Live play (score, ball, the table for spectators) goes over ephemerals and is never stored.
 */

const KEEP = 30;
const MAX_SCORE = 2_000_000_000;

const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
const nonNeg = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;

export const pinballType = {
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = { scores: Array.isArray(s.scores) ? s.scores.slice(0, KEEP) : [] };
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst) => ({ t: 'state', scores: inst.data.scores }),
  applyOp(inst, op, user) {
    if (op?.t !== 'score') fail('Unknown op');
    if (!nonNeg(op.score, MAX_SCORE) || !nonNeg(op.rank, 20) || !nonNeg(op.voyages, 1000)) fail('Bad score');
    if (op.score === 0) return null;
    const entry = { uid: user.id, score: op.score, rank: op.rank, voyages: op.voyages, at: Date.now() };
    const d = inst.data;
    d.scores.push(entry);
    d.scores.sort((a, b) => b.score - a.score || a.at - b.at);
    d.scores.length = Math.min(d.scores.length, KEEP);
    pinballType.save(inst);
    inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'scores', scores: d.scores, last: entry } });
    return null;
  },
};
