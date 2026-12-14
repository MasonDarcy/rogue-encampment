import { sql } from '../db.js';

/**
 * PINBALL: six tables played in each player's browser (see public/js/activities/pinball.js and
 * the tables in public/js/activities/pinball/). The server keeps this activity's high scores.
 *
 * State: { scores: [{ uid, table, score, rank, modes, at }] }   the best games per table, highest first
 * Ops:   { t:'score', table, score, rank, modes }   a finished game; returns nothing, the server
 *        broadcasts { t:'scores', scores, last } to everyone here
 * Live play (score, ball, the table for spectators) goes over ephemerals and is never stored.
 */

const KEEP = 30; // per table
const MAX_SCORE = 2_000_000_000;
const TABLES = new Set(['starlane', 'vaporwave', 'calaveras', 'tristram', 'horror', 'windmeadow']);

const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
const nonNeg = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;

export const pinballType = {
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    // Scores from before there were several tables were all on Starlane.
    inst.data = { scores: Array.isArray(s.scores) ? s.scores.map((e) => ({ table: 'starlane', ...e })) : [] };
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst) => ({ t: 'state', scores: inst.data.scores }),
  applyOp(inst, op, user) {
    if (op?.t !== 'score') fail('Unknown op');
    const table = op.table ?? 'starlane';
    if (!TABLES.has(table)) fail('Unknown table');
    const modes = op.modes ?? op.voyages ?? 0;
    if (!nonNeg(op.score, MAX_SCORE) || !nonNeg(op.rank, 20) || !nonNeg(modes, 1000)) fail('Bad score');
    if (op.score === 0) return null;
    const entry = { uid: user.id, table, score: op.score, rank: op.rank, modes, at: Date.now() };
    const d = inst.data;
    d.scores.push(entry);
    d.scores.sort((a, b) => b.score - a.score || a.at - b.at);
    const per = {};
    d.scores = d.scores.filter((e) => (per[e.table] = (per[e.table] ?? 0) + 1) <= KEEP);
    pinballType.save(inst);
    inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'scores', scores: d.scores, last: entry } });
    return null;
  },
};
