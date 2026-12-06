import { sql } from '../db.js';

/**
 * Music: a shared player. Everybody's app plays its own copy of the file (full quality, no
 * extra upload for anyone) and the server keeps the one true timeline, so everyone hears the
 * same moment. The effects rack and the visualisation are shared too: anyone turning a knob
 * turns it for everyone. Only volume is personal.
 *
 * The timeline is stored as an anchor: at server time `anchorAt` the song was at `pos` seconds,
 * moving at `fx.speed` per second while playing. Every op sends the full (small) state to all.
 *
 * Ops: add {items:[{src,title}]}, remove {qid}, move {qid, to}, play {qid?}, pause, seek {pos},
 *      next, prev, ended {qid}, meta {qid, duration}, fx {patch}, fxReset, viz {name}, theme {name}
 */

const MAX_QUEUE = 500;
const SRC_RE = /^\/(files\/[\w-]+\/[^?#]*|shared\/dl\/[^?#]+)$/;
const VIZ = ['bars', 'scope', 'radial', 'alchemy'];
const THEMES = ['green', 'amber', 'cyan', 'magenta'];

/** Every shared control, with its range and default. */
export const FX = {
  speed: [0.25, 2, 1],
  pitch: [-12, 12, 0], // semitones
  tape: [0, 1, 0], // 1: pitch follows speed, like a record
  hp: [20, 8000, 20], // high-pass cutoff, Hz
  lp: [200, 20000, 20000], // low-pass cutoff, Hz
  q: [0.3, 18, 0.7], // filter resonance
  low: [-18, 18, 0], // EQ, dB
  mid: [-18, 18, 0],
  high: [-18, 18, 0],
  echoTime: [0.03, 1.5, 0.33], // seconds
  echoFb: [0, 0.9, 0.35],
  echoMix: [0, 1, 0],
  revSize: [0.3, 8, 2.5], // seconds of tail
  revMix: [0, 1, 0],
};
const defaultFx = () => Object.fromEntries(Object.entries(FX).map(([k, [, , d]]) => [k, d]));

class OpError extends Error { expose = true; }

function position(d, now = Date.now()) {
  if (!d.playing) return d.pos;
  return d.pos + ((now - d.anchorAt) / 1000) * d.fx.speed;
}
function reanchor(d) { d.pos = position(d); d.anchorAt = Date.now(); }
const cur = (d) => d.queue.find((q) => q.qid === d.current) ?? null;

function startTrack(d, qid) {
  d.current = qid;
  d.pos = 0;
  d.anchorAt = Date.now();
  d.playing = !!qid;
}

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', now: Date.now(), queue: d.queue, current: d.current, playing: d.playing, pos: d.pos, anchorAt: d.anchorAt, fx: d.fx, viz: d.viz, theme: d.theme, touch: d.touch };
}
function broadcast(inst) {
  inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
  publishInfo(inst);
}
function publishInfo(inst) {
  const d = inst.data;
  const c = cur(d);
  inst.setInfo?.({ title: c?.title ?? null, playing: d.playing && !!c, queued: d.queue.length });
}

export const musicType = {
  initialState: () => null,

  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = {
      queue: Array.isArray(s.queue) ? s.queue : [],
      current: s.current ?? null,
      playing: false, // never resume by surprise
      pos: Number(s.pos) || 0,
      anchorAt: Date.now(),
      fx: { ...defaultFx(), ...(s.fx ?? {}) },
      viz: VIZ.includes(s.viz) ? s.viz : 'bars',
      theme: THEMES.includes(s.theme) ? s.theme : 'green',
      touch: null,
      nextQid: Number(s.nextQid) || 1,
    };
  },

  save(inst) {
    const d = inst.data;
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify({ queue: d.queue, current: d.current, pos: position(d), fx: d.fx, viz: d.viz, theme: d.theme, nextQid: d.nextQid }), inst.id);
  },

  snapshot: (inst) => { publishInfo(inst); return stateMsg(inst); },

  // Pause when everyone has left, so coming back doesn't skip half the song.
  onIdle(inst) { const d = inst.data; if (d.playing) { reanchor(d); d.playing = false; } },

  applyOp(inst, op, user) {
    const d = inst.data;
    const idx = () => d.queue.findIndex((q) => q.qid === d.current);
    switch (op.t) {
      case 'add': {
        if (!Array.isArray(op.items)) throw new OpError('Bad items');
        for (const it of op.items.slice(0, 200)) {
          if (d.queue.length >= MAX_QUEUE) throw new OpError('The queue is full');
          if (typeof it?.src !== 'string' || !SRC_RE.test(it.src) || it.src.includes('..')) continue;
          const title = String(it.title ?? '').slice(0, 200) || decodeURIComponent(it.src.split('/').pop());
          d.queue.push({ qid: d.nextQid++, src: it.src, title, by: user.id, duration: null });
        }
        if (!d.current && d.queue.length) startTrack(d, d.queue[0].qid);
        break;
      }
      case 'remove': {
        const i = d.queue.findIndex((q) => q.qid === op.qid);
        if (i < 0) return null;
        const wasCurrent = d.queue[i].qid === d.current;
        d.queue.splice(i, 1);
        if (wasCurrent) {
          const next = d.queue[i] ?? null;
          const playing = d.playing;
          startTrack(d, next?.qid ?? null);
          d.playing = playing && !!next;
        }
        break;
      }
      case 'move': {
        const i = d.queue.findIndex((q) => q.qid === op.qid);
        const to = Math.max(0, Math.min(d.queue.length - 1, Number(op.to) | 0));
        if (i < 0) return null;
        const [item] = d.queue.splice(i, 1);
        d.queue.splice(to, 0, item);
        break;
      }
      case 'play':
        if (op.qid !== undefined && op.qid !== d.current) {
          if (!d.queue.some((q) => q.qid === op.qid)) return null;
          startTrack(d, op.qid);
        } else if (d.current) { d.anchorAt = Date.now(); d.playing = true; } else if (d.queue.length) startTrack(d, d.queue[0].qid);
        break;
      case 'pause': if (d.playing) { reanchor(d); d.playing = false; } break;
      case 'seek': {
        const c = cur(d);
        if (!c) return null;
        d.pos = Math.max(0, Math.min(c.duration ?? 1e6, Number(op.pos) || 0));
        d.anchorAt = Date.now();
        break;
      }
      case 'next': case 'prev': {
        const i = idx();
        if (op.t === 'prev' && position(d) > 3) { d.pos = 0; d.anchorAt = Date.now(); break; }
        const j = i + (op.t === 'next' ? 1 : -1);
        const playing = d.playing;
        if (j >= 0 && j < d.queue.length) { startTrack(d, d.queue[j].qid); d.playing = playing || op.t === 'next'; } else if (op.t === 'next') { startTrack(d, null); }
        break;
      }
      case 'ended': {
        // Several clients report the end; only the first one (for the song still playing) counts.
        const c = cur(d);
        if (!c || op.qid !== c.qid || !d.playing) return null;
        if (c.duration && position(d) < c.duration - 3) return null;
        const i = idx();
        const next = d.queue[i + 1];
        startTrack(d, next?.qid ?? null);
        break;
      }
      case 'meta': {
        const q = d.queue.find((x) => x.qid === op.qid);
        const dur = Number(op.duration);
        if (!q || q.duration || !(dur > 0 && dur < 86400)) return null;
        q.duration = Math.round(dur * 10) / 10;
        break;
      }
      case 'fx': {
        if (!op.patch || typeof op.patch !== 'object') return null;
        reanchor(d); // speed may change: keep the timeline continuous
        let lastKey = null;
        for (const [k, v] of Object.entries(op.patch)) {
          const r = FX[k];
          const n = Number(v);
          if (!r || !Number.isFinite(n)) continue;
          d.fx[k] = Math.min(r[1], Math.max(r[0], n));
          lastKey = k;
        }
        if (lastKey) d.touch = { by: user.id, key: lastKey, at: Date.now() };
        break;
      }
      case 'fxReset': reanchor(d); d.fx = defaultFx(); d.touch = { by: user.id, key: 'reset', at: Date.now() }; break;
      case 'viz': if (!VIZ.includes(op.name)) return null; d.viz = op.name; d.touch = { by: user.id, key: 'viz', at: Date.now() }; break;
      case 'theme': if (!THEMES.includes(op.name)) return null; d.theme = op.name; break;
      default: return null;
    }
    if (['fx', 'fxReset', 'viz', 'theme'].includes(op.t)) {
      // Knob turns are frequent: send only the controls and timeline, not the whole queue.
      inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: { t: 'patch', now: Date.now(), playing: d.playing, pos: d.pos, anchorAt: d.anchorAt, fx: d.fx, viz: d.viz, theme: d.theme, touch: d.touch } });
      return null;
    }
    broadcast(inst);
    return null;
  },
};
