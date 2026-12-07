import { sql, publicUser } from '../db.js';

/**
 * The Campsite diorama. Almost everything happens in each viewer's browser; the server only
 * remembers who picked which character, so everyone sees the same thing (and it survives restarts).
 * Ops: { t:'pick', char }
 *
 * A pick is also saved as the person's character (users.hero), which the member list shows
 * idling next to their name, so it's the same in every campsite.
 */
export const CHARACTERS = ['amazon', 'valkyrie', 'assassin', 'barbarian', 'druid', 'necromancer', 'sorceress', 'paladin', 'demon', 'goatman', 'spirit'];

const stateMsg = (inst) => ({ t: 'state', picks: inst.data.picks });

export const campType = {
  initialState: () => ({ picks: {} }),
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    const picks = {};
    for (const [uid, c] of Object.entries(s.picks ?? {})) if (CHARACTERS.includes(c)) picks[uid] = c;
    inst.data = { picks };
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify({ picks: inst.data.picks }), inst.id);
  },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    if (op.t !== 'pick' || !CHARACTERS.includes(op.char)) { const e = new Error('Unknown character'); e.expose = true; throw e; }
    inst.data.picks[user.id] = op.char;
    campType.save(inst);
    sql('UPDATE users SET hero = ? WHERE id = ?').run(op.char, user.id);
    const row = sql('SELECT * FROM users WHERE id = ?').get(user.id);
    if (row) inst.io.emit('user:update', publicUser(row));
    inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
    return null;
  },
};
