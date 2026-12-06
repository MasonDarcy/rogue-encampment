import { sql } from '../db.js';

/**
 * Conway's Game of Life, simulated on the server so everybody watches the same world.
 * The grid wraps at the edges (a torus). Cells are sent as a base64 bitmap: 96x60 = 720 bytes.
 * Operations:
 *   { t: 'paint', cells: [index...], alive: bool }   draw or erase cells (also stamps patterns)
 *   { t: 'run', on }  { t: 'step' }  { t: 'speed', ms }  { t: 'clear' }  { t: 'random' }
 */

export const W = 96;
export const H = 60;

const pack = (cells) => {
  const bytes = new Uint8Array(Math.ceil(cells.length / 8));
  for (let i = 0; i < cells.length; i++) if (cells[i]) bytes[i >> 3] |= 1 << (i & 7);
  return Buffer.from(bytes).toString('base64');
};
const unpack = (b64) => {
  const bytes = Buffer.from(b64 ?? '', 'base64');
  const cells = new Uint8Array(W * H);
  for (let i = 0; i < cells.length; i++) cells[i] = (bytes[i >> 3] >> (i & 7)) & 1;
  return cells;
};

function step(cells) {
  const next = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const up = ((y + H - 1) % H) * W;
    const mid = y * W;
    const down = ((y + 1) % H) * W;
    for (let x = 0; x < W; x++) {
      const l = (x + W - 1) % W;
      const r = (x + 1) % W;
      const n = cells[up + l] + cells[up + x] + cells[up + r] + cells[mid + l] + cells[mid + r] + cells[down + l] + cells[down + x] + cells[down + r];
      next[mid + x] = n === 3 || (n === 2 && cells[mid + x]) ? 1 : 0;
    }
  }
  return next;
}

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', w: W, h: H, cells: pack(d.cells), running: d.running, ms: d.ms, gen: d.gen };
}

function broadcast(inst) {
  inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
}

function schedule(inst) {
  clearInterval(inst.timer);
  inst.timer = null;
  if (inst.data.running && inst.members.size) {
    inst.timer = setInterval(() => {
      inst.data.cells = step(inst.data.cells);
      inst.data.gen++;
      broadcast(inst);
    }, inst.data.ms);
  }
}

export const lifeType = {
  initialState: () => ({ cells: '', running: false, ms: 120, gen: 0 }),

  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = { cells: unpack(s.cells), running: !!s.running, ms: Math.min(1000, Math.max(30, Number(s.ms) || 120)), gen: Number(s.gen) || 0 };
  },

  save(inst) {
    const d = inst.data;
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify({ cells: pack(d.cells), running: d.running, ms: d.ms, gen: d.gen }), inst.id);
  },

  snapshot: (inst) => stateMsg(inst),

  // Only simulate while someone is looking; pick up where it left off when they come back.
  onActive: (inst) => schedule(inst),
  onIdle: (inst) => { clearInterval(inst.timer); inst.timer = null; },

  applyOp(inst, op) {
    const d = inst.data;
    switch (op.t) {
      case 'paint':
        if (!Array.isArray(op.cells)) return null;
        for (const i of op.cells.slice(0, W * H)) if (Number.isInteger(i) && i >= 0 && i < W * H) d.cells[i] = op.alive ? 1 : 0;
        break;
      case 'run': d.running = !!op.on; schedule(inst); break;
      case 'step': d.cells = step(d.cells); d.gen++; break;
      case 'speed': d.ms = Math.min(1000, Math.max(30, Number(op.ms) || 120)); schedule(inst); break;
      case 'clear': d.cells = new Uint8Array(W * H); d.gen = 0; d.running = false; schedule(inst); break;
      case 'random': for (let i = 0; i < d.cells.length; i++) d.cells[i] = Math.random() < 0.22 ? 1 : 0; d.gen = 0; break;
      default: return null;
    }
    // Everyone (including the sender) gets the authoritative state.
    broadcast(inst);
    return null;
  },
};
