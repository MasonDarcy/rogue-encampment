/**
 * Gems on its own page (m450n.lol/reliquary): the same game as the Campfire activity, for one
 * player. Campfire's server half (the shared knobs, tunings and the puzzle judge) runs right here
 * in the page instead, and remembers everything in this browser.
 */
import { mount } from './js/activities/gems.js';
import { gemsType } from './js/server/gems.js';
import { KEY } from './js/db.js';

const handlers = new Set();
const deliver = (op) => { for (const fn of handlers) fn(op, 0); };
const inst = {
  id: 1,
  room: 'here',
  row: { state: localStorage.getItem(KEY) },
  io: { to: () => ({ emit: (_ev, msg) => deliver(msg.op) }) },
};
gemsType.load(inst);
const me = { id: 1, displayName: 'You', color: '#f0e6ff' };
const ctx = {
  module: { id: 'standalone', name: 'Gems' },
  snapshot: gemsType.snapshot(inst),
  me,
  user: () => me,
  // A player's move: the in-page "server" applies it. What it would relay to friends goes nowhere.
  send: async (op) => { gemsType.applyOp(inst, op, { id: me.id }); return { ok: true }; },
  ephemeral: () => {},
  onOp: (fn) => handlers.add(fn),
  onEphemeral: () => {},
};
const app = document.getElementById('app');
app.innerHTML = '';
mount(app, ctx);
addEventListener('pagehide', () => gemsType.save(inst));
