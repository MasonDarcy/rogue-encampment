import { state } from './state.js';

/**
 * Glass sounds for the Gems activity (activities/gems.js): struck and sung glass, placed in space.
 * Every note is panned to where it sounded and sent into a stone room whose size the scene sets,
 * so you can hear where things are.
 *
 *   strike(voice, hz, { pan, depth, shimmer, haunt, room, vol, delay })
 *     pan     -1 (left) .. 1 (right)       depth 0 (front) .. 1 (back): further is softer, darker
 *     shimmer two copies of the glass further apart: a slow wavering chorus
 *     haunt   a ghost a semitone above (and, high up, a tritone below) that fades before the note
 *     room    how much of the room you hear: a dry tap … a long cold tail
 *   sing(voice, hz, opts) -> { setHz, stop }   a sung crystal: swells in, holds, fades when let go
 *   ring(voice, hzs, opts)   a slow open chord          crackle(pan, opts)   stone cracking
 */

/*
 * Voices. partials: [frequency ratio, level, decay ×]: struck glass has partials that aren't whole
 * multiples, which is what makes it glass rather than a bell or a pipe. tink: the click of the
 * strike. oct: octave shift. beat: cents between two copies (real glasses beat slowly).
 */
export const VOICES = [
  { id: 'wine', name: 'Wine Glass', hue: 352, sat: 75, oct: 0, attack: 0.003, decay: 2.2, tink: 0.35, beat: 1.5, partials: [[1, 1, 1], [2.7, 0.22, 0.45], [5.1, 0.06, 0.25]] },
  { id: 'bowl', name: 'Crystal Bowl', hue: 195, sat: 35, oct: -1, attack: 0.008, decay: 3.4, tink: 0.15, beat: 0.8, partials: [[1, 1, 1], [2.71, 0.3, 0.6], [5.12, 0.08, 0.3]] },
  { id: 'icicle', name: 'Icicle', hue: 188, sat: 75, oct: 1, attack: 0.001, decay: 0.7, tink: 0.5, beat: 0, partials: [[1, 1, 1], [2.76, 0.45, 0.6], [5.4, 0.2, 0.35], [8.93, 0.08, 0.2]] },
  { id: 'frost', name: 'Frost Bell', hue: 215, sat: 75, oct: 0, attack: 0.002, decay: 1.5, tink: 0.3, beat: 1, partials: [[1, 1, 1], [2.0, 0.18, 0.7], [3.01, 0.14, 0.45], [4.2, 0.07, 0.3]] },
  { id: 'harmonica', name: 'Ghost Glass', hue: 265, sat: 55, oct: 0, attack: 0.07, decay: 2.6, tink: 0, beat: 2.5, vibrato: 5, partials: [[1, 1, 1], [2, 0.08, 0.6]] },
  { id: 'moon', name: 'Moonstone', hue: 230, sat: 20, oct: -1, attack: 0.004, decay: 2, tink: 0.1, beat: 1.2, partials: [[1, 1, 1], [2.76, 0.15, 0.5]] },
  { id: 'harp', name: 'Glass Harp', hue: 330, sat: 50, oct: 0, attack: 0.18, decay: 2.2, tink: 0, beat: 1.8, vibrato: 4.2, partials: [[1, 1, 1], [2, 0.2, 0.7], [3, 0.08, 0.5]] },
  { id: 'prism', name: 'Prism', hue: 300, sat: 70, oct: 0, attack: 0.002, decay: 1.3, tink: 0.25, beat: 4, partials: [[1, 1, 1], [3, 0.14, 0.5], [6.1, 0.05, 0.3]] },
  { id: 'spirit', name: 'Spirit Glass', hue: 275, sat: 30, oct: 0, attack: 0.03, decay: 3.2, tink: 0.08, beat: 3, vibrato: 3.2, partials: [[1, 1, 1], [1.5, 0.12, 0.8], [2.76, 0.18, 0.5], [5.4, 0.05, 0.3]] },
];
export const voiceById = (id) => VOICES.find((v) => v.id === id) ?? VOICES[0];

let ctx = null;
let bus = null;
const peakOf = (an, buf) => { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); };

/** A cold stone room: a reverb tail made from decaying noise, darker as it fades. */
function impulse(seconds) {
  const n = Math.round(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      lp += ((Math.random() * 2 - 1) - lp) * (0.5 - k * 0.42);
      d[i] = lp * (1 - k) ** 2.6;
    }
  }
  return buf;
}
// The Campfire mixer's level for Gems (setMixLevel), and a meter on what comes out.
let mixLevel = 1, out = null, meterBuf = null, meterAn = null;
export function setMixLevel(v) {
  mixLevel = v;
  if (out) out.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}
export const mixPeak = () => (meterAn ? peakOf(meterAn, meterBuf) : 0);
function getBus() {
  if (bus) return bus;
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 7500;
  out = ctx.createGain();
  out.gain.value = mixLevel;
  meterAn = new AnalyserNode(ctx, { fftSize: 256 });
  meterBuf = new Float32Array(256);
  master.connect(tone).connect(out).connect(ctx.destination);
  out.connect(meterAn);
  const verb = ctx.createConvolver();
  verb.buffer = impulse(3.2);
  const wet = ctx.createGain();
  wet.gain.value = 0.2;
  verb.connect(wet).connect(master);
  bus = { master, verb, wet };
  return bus;
}
let noiseBuf = null;
const noise = () => {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
};
function ready() {
  if (state.engine?.deafened) return false;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    getBus();
    return true;
  } catch { return false; }
}
/** The room's size (0..1): set when the water changes. */
export function setRoom(room) { if (bus) bus.wet.gain.setTargetAtTime(0.04 + room * 0.8, ctx.currentTime, 0.1); }

/** Where a sound sits: panned, further = softer and darker, and some of it into the room. */
function place({ pan = 0, depth = 0, room = 0.3 }, life = 9) {
  const { master, verb } = bus;
  setRoom(room);
  const g = ctx.createGain();
  g.gain.value = 1 - depth * 0.45;
  const far = ctx.createBiquadFilter();
  far.type = 'lowpass';
  far.frequency.value = 9000 - depth * 6000;
  const p = ctx.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  const send = ctx.createGain();
  send.gain.value = 0.35 + depth * 0.4;
  g.connect(far).connect(p);
  p.connect(master);
  p.connect(send).connect(verb);
  const drop = () => { try { g.disconnect(); p.disconnect(); send.disconnect(); far.disconnect(); } catch { /* gone */ } };
  if (life) setTimeout(drop, life * 1000);
  return { node: g, drop };
}

/** One struck (or bowed) glass, into `dest`. */
function glass(v, f, t, vol, shimmer, dest, decayScale = 1) {
  const decay = v.decay * decayScale;
  const spread = v.beat + shimmer * 7;
  const layers = spread > 0.3 ? [[-spread / 2, 0.6], [spread / 2, 0.6]] : [[0, 1]];
  for (const [ratio, amp, dk] of v.partials) {
    for (const [cents, lv] of layers) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f * ratio;
      o.detune.value = cents;
      if (v.vibrato && ratio === 1) {
        const lfo = ctx.createOscillator();
        const d = ctx.createGain();
        lfo.frequency.value = v.vibrato;
        d.gain.setValueAtTime(0, t);
        d.gain.linearRampToValueAtTime(f * 0.004, t + 0.6);
        lfo.connect(d).connect(o.frequency);
        lfo.start(t);
        lfo.stop(t + v.attack + decay + 0.1);
      }
      const len = Math.max(0.08, decay * dk);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * amp * lv, t + v.attack);
      g.gain.exponentialRampToValueAtTime(0.00001, t + v.attack + len);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + v.attack + len + 0.05);
    }
  }
  if (v.tink) {
    const src = ctx.createBufferSource();
    src.buffer = noise();
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(9000, f * 4);
    bp.Q.value = 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * v.tink * 0.9, t);
    g.gain.exponentialRampToValueAtTime(0.00001, t + 0.03);
    src.connect(bp).connect(g).connect(dest);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 0.04);
  }
}

const oct = (v) => 2 ** v.oct;

export function strike(voice, f, { pan = 0, depth = 0, shimmer = 0.3, haunt = 0.3, room = 0.3, vol = 0.03, delay = 0 } = {}) {
  if (!ready()) return;
  const { node } = place({ pan, depth, room });
  const t = ctx.currentTime + 0.015 + delay;
  const hz = f * oct(voice);
  glass(voice, hz, t, vol, shimmer, node);
  if (haunt > 0.05) {
    glass(voice, hz * 2 ** (1 / 12), t + 0.004, vol * 0.55 * haunt, shimmer, node, 0.18 + haunt * 0.32);
    if (haunt > 0.6) glass(voice, hz * 2 ** (-6 / 12), t + 0.01, vol * 0.35 * (haunt - 0.6) / 0.4, shimmer, node, 0.15 + haunt * 0.2);
  }
}

/**
 * A sung crystal: like a wet finger round a glass rim. Swells in slowly, holds with a gentle
 * waver, glides when its pitch changes, and fades out when let go.
 */
export function sing(voice, f, { pan = 0, depth = 0, shimmer = 0.3, room = 0.4, vol = 0.022 } = {}) {
  if (!ready()) return { setHz() {}, stop() {} };
  const { node, drop } = place({ pan, depth, room }, 0);
  const t = ctx.currentTime + 0.01;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(vol, t + 0.45);
  env.connect(node);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 4.6;
  const wob = ctx.createGain();
  wob.gain.value = 0;
  wob.gain.linearRampToValueAtTime(3, t + 1.2); // cents of waver, creeping in
  lfo.connect(wob);
  lfo.start(t);
  const spread = 2 + shimmer * 7;
  const oscs = [];
  for (const [ratio, amp] of [[1, 1], [2, 0.14], [3, 0.05], [2.76, 0.04]]) {
    for (const cents of [-spread / 2, spread / 2]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f * oct(voice) * ratio;
      o.detune.value = cents;
      wob.connect(o.detune);
      g.gain.value = amp * 0.5;
      o.connect(g).connect(env);
      o.start(t);
      oscs.push([o, ratio]);
    }
  }
  let stopped = false;
  return {
    setHz(nf) { for (const [o, r] of oscs) o.frequency.setTargetAtTime(nf * oct(voice) * r, ctx.currentTime, 0.06); },
    stop() {
      if (stopped) return;
      stopped = true;
      const now = ctx.currentTime;
      env.gain.cancelScheduledValues(now);
      env.gain.setValueAtTime(env.gain.value, now);
      env.gain.exponentialRampToValueAtTime(0.00001, now + 1.4);
      for (const [o] of oscs) o.stop(now + 1.5);
      lfo.stop(now + 1.5);
      setTimeout(drop, 6000);
    },
  };
}

/** A slow, open chord: a geode opening, everything waking. */
export function ring(voice, hzs, { pan = 0, room = 0.5, vol = 0.018, gap = 0.16 } = {}) {
  if (!ready()) return;
  const { node } = place({ pan, room });
  const t = ctx.currentTime + 0.05;
  hzs.forEach((f, i) => glass(voice, f * oct(voice), t + i * gap, vol, 0.5, node, 1.5));
}

/** Stone cracking: a few dry, tiny ticks. */
export function crackle(pan = 0, { big = false, room = 0.3, depth = 0.6 } = {}) {
  if (!ready()) return;
  const { node } = place({ pan, depth, room: room * 0.5 });
  const t0 = ctx.currentTime + 0.01;
  const n = big ? 16 : 7;
  for (let i = 0; i < n; i++) {
    const t = t0 + (big ? i * 0.03 : i * 0.045) + Math.random() * 0.02;
    const src = ctx.createBufferSource();
    src.buffer = noise();
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 3500;
    bp.Q.value = 6;
    const g = ctx.createGain();
    const v = (big ? 0.11 : 0.07) * (0.5 + Math.random() * 0.5);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012 + Math.random() * 0.02);
    src.connect(bp).connect(g).connect(node);
    src.start(t, Math.random() * 0.8);
    src.stop(t + 0.05);
  }
}
