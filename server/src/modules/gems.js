import { sql } from '../db.js';

/**
 * Gems ("the Reliquary"): a candlelit alcove with a cluster of glass crystals, played together.
 * The pictures and sounds are in the browser (public/js/activities/gems.js, js/gem.js); this keeps
 * what everyone shares and judges the puzzle, so every friend sees the same geodes crack.
 *
 * Shared: the knobs (brass ring = shimmer, candle = haunt, water = room, and the keystone, a
 * crystal lying across the plinth that transposes everything), each crystal's
 * tuning (a step on a just-intonation ladder), the glass everyone plays, and six sealed geodes.
 *
 * A geode: tune the room close to its secret (knobs near its target) and strike anything: it
 * cracks. Then, still in tune, meet its challenge and it splits open, freeing a glass voice:
 *   seq:   strike the crystals in the order carved on it (clue: plain, by candlelight, or water)
 *   chord: make two crystals ring together in the ratio drawn on it (a Lissajous figure)
 *   echo:  no carving: it sings the next crystal back to you each time you get one right
 * All six open: the Spirit Glass wakes, and the shelf can be sealed again with new secrets.
 *
 * Ops (from a player):
 *   { t:'knob', k:'dial'|'flame'|'water', v } (0..1)   { t:'knob', k:'key', v } (semitones, -7..7)   { t:'tune', i, step }   { t:'voice', id }
 *   { t:'strike', i }   { t:'sing', i, on }   { t:'reseal' }
 * Events (to everyone): { t:'ev', kind:'crack'|'open'|'echo'|'spirit', g, by, next }
 */

export const CRYSTALS = 7;
// Just intonation over two octaves: [numerator, denominator].
export const LADDER = (() => {
  const one = [[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [7, 5], [3, 2], [8, 5], [5, 3], [7, 4], [15, 8]];
  return [...one, ...one.map(([n, d]) => [n * 2, d]), [4, 1]];
})();
const DEFAULT_TUNE = [0, 3, 5, 7, 10, 12, 15]; // A, C, D, E, G, A, C: a minor pentatonic
const KINDS = ['shard', 'singer', 'shard', 'shard', 'singer', 'shard', 'shard'];
const START_VOICES = ['wine', 'bowl'];
const GEODES = [
  { voice: 'icicle', challenge: 'seq', clue: 'plain', len: 3 },
  { voice: 'frost', challenge: 'chord', clue: 'plain', ratios: [[3, 2], [5, 4], [4, 3]] },
  { voice: 'harmonica', challenge: 'seq', clue: 'candle', len: 3 },
  { voice: 'moon', challenge: 'seq', clue: 'water', len: 4 },
  { voice: 'harp', challenge: 'chord', clue: 'candle', ratios: [[7, 4], [5, 3], [6, 5], [7, 5]] },
  { voice: 'prism', challenge: 'echo', clue: 'none', len: 4 },
];
const ALL_VOICES = ['wine', 'bowl', ...GEODES.map((g) => g.voice), 'spirit'];

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** The ratio between two ladder steps, reduced and with the larger first. */
export function ratioOf(a, b) {
  const [n1, d1] = LADDER[a];
  const [n2, d2] = LADDER[b];
  let p = n1 * d2, q = d1 * n2;
  if (p < q) [p, q] = [q, p];
  const g = gcd(p, q);
  return [p / g, q / g];
}

const rand = (a, b) => a + Math.random() * (b - a);
function seal(old = []) {
  const targets = [];
  return GEODES.map((spec, i) => {
    let target;
    // Spread the secrets out, and away from where the knobs usually sit.
    do target = { dial: rand(0.08, 0.92), flame: rand(0.1, 0.92), water: rand(0.08, 0.92) };
    while (targets.some((t) => Math.hypot(t.dial - target.dial, t.flame - target.flame, t.water - target.water) < 0.4)
      || Math.hypot(target.dial - 0.35, target.flame - 0.7, target.water - 0.3) < 0.3);
    targets.push(target);
    const seq = [];
    while (seq.length < (spec.len ?? 0)) { const c = Math.floor(Math.random() * CRYSTALS); if (c !== seq.at(-1)) seq.push(c); }
    const ratio = spec.ratios ? spec.ratios[Math.floor(Math.random() * spec.ratios.length)] : null;
    return { voice: spec.voice, challenge: spec.challenge, clue: spec.clue, target, seq, ratio, stage: 0, progress: 0, at: 0, by: old[i]?.by ?? null };
  });
}
const fresh = () => ({
  knobs: { dial: 0.35, flame: 0.7, water: 0.3, key: 0 },
  tune: [...DEFAULT_TUNE],
  kinds: [...KINDS],
  voice: 'wine',
  unlocked: [...START_VOICES],
  geodes: seal(),
  cycles: 0,
});

const warmth = (g, k) => Math.max(0, 1 - Math.hypot(g.target.dial - k.dial, g.target.flame - k.flame, g.target.water - k.water) / 0.55);
const CRACK_AT = 0.85;
const HOLD_AT = 0.7;

const stateMsg = (inst) => {
  const d = inst.data;
  return { t: 'state', knobs: d.knobs, tune: d.tune, kinds: d.kinds, voice: d.voice, unlocked: d.unlocked, geodes: d.geodes, cycles: d.cycles, singing: Object.keys(inst.singing ?? {}).map(Number) };
};
const toAll = (inst, op) => inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op });
function saveSoon(inst) {
  clearTimeout(inst.saveTimer);
  inst.saveTimer = setTimeout(() => gemsType.save(inst), 1500);
}

/** Something just sounded: does any geode crack, or open? */
function judge(inst, user, struck) {
  const d = inst.data;
  const now = Date.now();
  let changed = false;
  // What's ringing now: crystals struck in the last moment, and those being sung.
  inst.recent = (inst.recent ?? []).filter((r) => now - r.at < 1400);
  const sounding = new Set([...inst.recent.map((r) => r.i), ...Object.keys(inst.singing ?? {}).map(Number)]);
  d.geodes.forEach((g, gi) => {
    if (g.stage >= 2) return;
    const w = warmth(g, d.knobs);
    if (g.stage === 0) {
      if (struck != null && w >= CRACK_AT) {
        g.stage = 1; g.progress = 0; changed = true;
        toAll(inst, { t: 'ev', kind: 'crack', g: gi, by: user.id });
      }
      return;
    }
    if (w < HOLD_AT) { if (g.progress) { g.progress = 0; changed = true; } return; }
    let open = false;
    if (g.challenge === 'chord') {
      const list = [...sounding];
      for (let a = 0; a < list.length && !open; a++) {
        for (let b = a + 1; b < list.length && !open; b++) {
          const [p, q] = ratioOf(d.tune[list[a]], d.tune[list[b]]);
          if (p === g.ratio[0] && q === g.ratio[1]) open = true;
        }
      }
    } else if (struck != null) {
      if (now - g.at > 6000) g.progress = 0;
      g.at = now;
      if (struck === g.seq[g.progress]) g.progress += 1;
      else g.progress = struck === g.seq[0] ? 1 : 0;
      changed = true;
      if (g.progress >= g.seq.length) open = true;
      else if (g.challenge === 'echo') toAll(inst, { t: 'ev', kind: 'echo', g: gi, next: g.seq[g.progress] });
    }
    if (open) {
      g.stage = 2; g.progress = 0; g.by = user.id; changed = true;
      if (!d.unlocked.includes(g.voice)) d.unlocked.push(g.voice);
      toAll(inst, { t: 'ev', kind: 'open', g: gi, by: user.id });
      if (d.geodes.every((x) => x.stage >= 2) && !d.unlocked.includes('spirit')) {
        d.unlocked.push('spirit');
        toAll(inst, { t: 'ev', kind: 'spirit', by: user.id });
      }
    }
  });
  if (changed) { toAll(inst, stateMsg(inst)); saveSoon(inst); }
}

const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const isCrystal = (i) => Number.isInteger(i) && i >= 0 && i < CRYSTALS;

export const gemsType = {
  initialState: () => fresh(),
  load(inst) {
    let s = null;
    try { s = JSON.parse(inst.row.state); } catch { /* fresh */ }
    inst.data = s?.geodes?.length === GEODES.length ? { ...fresh(), ...s } : fresh();
    inst.data.knobs = { ...fresh().knobs, ...inst.data.knobs };
    inst.singing = {};
    inst.recent = [];
  },
  save(inst) {
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify(inst.data), inst.id);
  },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    const d = inst.data;
    const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
    switch (op.t) {
      case 'knob': {
        if (!['dial', 'flame', 'water', 'key'].includes(op.k)) fail('Bad knob');
        d.knobs[op.k] = op.k === 'key' ? Math.max(-7, Math.min(7, Math.round(Number(op.v) || 0))) : clamp01(op.v);
        saveSoon(inst);
        return { t: 'knob', k: op.k, v: d.knobs[op.k], by: user.id };
      }
      case 'tune': {
        if (!isCrystal(op.i) || !Number.isInteger(op.step) || op.step < 0 || op.step >= LADDER.length) fail('Bad tuning');
        d.tune[op.i] = op.step;
        saveSoon(inst);
        if (inst.singing[op.i]) judge(inst, user, null);
        return { t: 'tune', i: op.i, step: op.step, by: user.id };
      }
      case 'voice': {
        if (!d.unlocked.includes(op.id) || !ALL_VOICES.includes(op.id)) fail('That glass is still sealed');
        d.voice = op.id;
        saveSoon(inst);
        toAll(inst, stateMsg(inst));
        return null;
      }
      case 'strike': {
        if (!isCrystal(op.i)) fail('Bad crystal');
        const now = Date.now();
        inst.strikes = (inst.strikes ?? []).filter((t) => now - t < 1000);
        if (inst.strikes.length > 30) return null; // someone's mashing: let the glass rest
        inst.strikes.push(now);
        inst.recent.push({ i: op.i, at: now });
        judge(inst, user, op.i);
        return { t: 'strike', i: op.i, by: user.id };
      }
      case 'sing': {
        if (!isCrystal(op.i) || d.kinds[op.i] !== 'singer') fail('That crystal doesn\'t sing');
        if (op.on) inst.singing[op.i] = user.id; else delete inst.singing[op.i];
        if (op.on) judge(inst, user, null);
        return { t: 'sing', i: op.i, on: !!op.on, by: user.id };
      }
      case 'reseal': {
        if (!d.geodes.every((g) => g.stage >= 2)) fail('Some geodes are still sealed');
        d.geodes = seal(d.geodes);
        d.cycles += 1;
        saveSoon(inst);
        toAll(inst, stateMsg(inst));
        return null;
      }
      default:
        fail('Unknown operation');
    }
    return null;
  },
  /** Someone left: stop anything they were singing. */
  onMemberLeave(inst, userId) {
    for (const [i, uid] of Object.entries(inst.singing ?? {})) {
      if (uid === userId) { delete inst.singing[i]; toAll(inst, { t: 'sing', i: Number(i), on: false, by: userId }); }
    }
  },
  onIdle(inst) {
    clearTimeout(inst.saveTimer);
    gemsType.save(inst);
    inst.singing = {};
  },
};
