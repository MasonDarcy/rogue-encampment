import { settings } from './settings.js';
import { registerChannel, savedChannel } from './audioHub.js';

/**
 * Campfire's sounds, synthesised on the spot (no audio files, nothing to license).
 *
 * Every sound is an *event* (you join voice, a message arrives, …). A *pack* gives every event
 * a voice: its timbre (waveform, attack, overtones, echo) and its scale. You pick a pack, and can
 * override any single event with another pack, Off, or your own uploaded clip
 * (settings.soundPack / soundMap / soundCustom / soundVolume).
 */

export const EVENTS = [
  ['selfJoin', 'You join a voice channel'],
  ['selfLeave', 'You leave voice'],
  ['join', 'Someone joins your voice channel'],
  ['leave', 'Someone leaves your voice channel'],
  ['pttOn', 'Push-to-talk pressed'],
  ['pttOff', 'Push-to-talk released'],
  ['mute', 'You mute'],
  ['unmute', 'You unmute'],
  ['deafen', 'You deafen'],
  ['undeafen', 'You undeafen'],
  ['message', 'New message'],
  ['mention', 'An @mention or a DM'],
  ['streamStart', 'You start streaming'],
  ['streamStop', 'You stop streaming'],
  ['disconnect', 'Connection lost'],
  ['reconnect', 'Back online'],
];

// Musical gestures shared by every pack: [scale degree, start time].
const SHAPES = {
  selfJoin: [[0, 0], [2, 0.09], [4, 0.18]],
  selfLeave: [[4, 0], [2, 0.09], [0, 0.18]],
  join: [[0, 0], [4, 0.09]],
  leave: [[4, 0], [0, 0.09]],
  pttOn: [[4, 0], [6, 0.035]],
  pttOff: [[2, 0]],
  mute: [[3, 0], [1, 0.06]],
  unmute: [[1, 0], [3, 0.06]],
  deafen: [[3, 0], [1, 0.06], [-1, 0.12]],
  undeafen: [[-1, 0], [1, 0.06], [3, 0.12]],
  message: [[5, 0], [7, 0.06]],
  mention: [[5, 0], [7, 0.07], [9, 0.14]],
  streamStart: [[2, 0], [6, 0.08]],
  streamStop: [[6, 0], [2, 0.08]],
  disconnect: [[2, 0], [0, 0.12], [-3, 0.24]],
  reconnect: [[-3, 0], [0, 0.1], [2, 0.2]],
};
// Some events should sit quieter / shorter than others.
const LEVEL = { pttOn: 0.55, pttOff: 0.5, message: 0.7, mute: 0.8, unmute: 0.8 };
const LENGTH = { pttOn: 0.5, pttOff: 0.5, mute: 0.6, unmute: 0.6, message: 0.7, selfJoin: 1.4, selfLeave: 1.3, reconnect: 1.2, disconnect: 1.3 };

const MAJOR_PENTA = [0, 2, 4, 7, 9];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR_PENTA = [0, 3, 5, 7, 10];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];

/**
 * Packs. voice: type (oscillator), attack, decay (s), partials [[multiple, level]], vol,
 * cutoff (low-pass Hz), echo (0..1), bend (start pitch multiple, glides to the note),
 * noise (filtered-noise clicks instead of tones), whoosh (noise sweeps for joins/leaves).
 */
export const PACKS = {
  campfire: { name: 'Campfire', desc: 'The original: warm, quiet chimes and blips.', base: 523.25, scale: MAJOR, voice: { type: 'sine', attack: 0.012, decay: 0.3, partials: [[1, 1], [2, 0.15]], vol: 0.11, cutoff: 3000, echo: 0.12 } },
  chimes: { name: 'Soft Chimes', desc: 'Gentle bells with a long, soft tail.', base: 659.25, scale: MAJOR_PENTA, voice: { type: 'sine', attack: 0.025, decay: 0.9, partials: [[1, 1], [2, 0.2], [3, 0.06]], vol: 0.07, cutoff: 2600, echo: 0.3 } },
  retro: { name: '8-Bit', desc: 'Square-wave bleeps from an old console.', base: 523.25, scale: MAJOR, voice: { type: 'square', attack: 0.002, decay: 0.12, partials: [[1, 1]], vol: 0.035, cutoff: 6000, echo: 0, step: true } },
  marimba: { name: 'Marimba', desc: 'Woody mallet hits, round and short.', base: 392, scale: MAJOR_PENTA, voice: { type: 'sine', attack: 0.003, decay: 0.32, partials: [[1, 1], [4, 0.25], [10, 0.05]], vol: 0.12, cutoff: 4000, echo: 0.08 } },
  kalimba: { name: 'Kalimba', desc: 'Thumb piano: plucky with shimmering overtones.', base: 587.33, scale: MAJOR_PENTA, voice: { type: 'sine', attack: 0.002, decay: 0.6, partials: [[1, 1], [2.76, 0.18], [5.4, 0.06]], vol: 0.1, cutoff: 5000, echo: 0.18 } },
  scifi: { name: 'Sci-Fi', desc: 'Swooping synth chirps from a starship console.', base: 440, scale: LYDIAN, voice: { type: 'sawtooth', attack: 0.005, decay: 0.22, partials: [[1, 1]], vol: 0.035, cutoff: 2200, echo: 0.25, bend: 0.5 } },
  bubbles: { name: 'Bubbles', desc: 'Bloops and pops, like something underwater.', base: 392, scale: MAJOR_PENTA, voice: { type: 'sine', attack: 0.004, decay: 0.14, partials: [[1, 1]], vol: 0.13, cutoff: 3500, echo: 0.1, bend: 0.55, bendTime: 0.07 } },
  typewriter: { name: 'Typewriter', desc: 'Clacks and clicks, with a bell for mentions.', base: 1800, scale: MAJOR, voice: { noise: true, attack: 0.001, decay: 0.035, vol: 0.25, cutoff: 6000, echo: 0 }, bellOn: ['mention', 'selfJoin', 'reconnect'] },
  terminal: { name: 'Terminal', desc: 'Phosphor-green computer beeps.', base: 880, scale: [0, 7, 12, 19, 24, 31, 36], voice: { type: 'square', attack: 0.002, decay: 0.07, partials: [[1, 1]], vol: 0.025, cutoff: 3000, echo: 0, step: true } },
  whoosh: { name: 'Whoosh', desc: 'Airy sweeps for comings and goings, soft tones for the rest.', base: 440, scale: MINOR_PENTA, voice: { type: 'triangle', attack: 0.02, decay: 0.4, partials: [[1, 1]], vol: 0.09, cutoff: 2000, echo: 0.2 }, whoosh: ['selfJoin', 'selfLeave', 'join', 'leave', 'streamStart', 'streamStop', 'disconnect', 'reconnect'] },
  minimal: { name: 'Minimal', desc: 'Barely-there ticks. Just enough to notice.', base: 1760, scale: [0, 12, 24, -12, 7, 19, 31], voice: { type: 'sine', attack: 0.002, decay: 0.04, partials: [[1, 1]], vol: 0.05, cutoff: 8000, echo: 0 } },
  silent: { name: 'Silent', desc: 'No sounds at all.', silent: true },
};

let ctx = null;
// Everything the app plays goes through one master, which the mixer's "App sounds" strip
// controls (on top of the volume in Settings → Sounds).
let master = null, meter = null;
let mix = savedChannel('app');
const mixGain = () => (mix.muted ? 0 : mix.volume);
function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  if (!master) {
    master = new GainNode(ctx, { gain: mixGain() });
    master.connect(ctx.destination);
    const an = new AnalyserNode(ctx, { fftSize: 256 });
    master.connect(an);
    const buf = new Float32Array(256);
    meter = () => { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); };
  }
  return ctx;
}
registerChannel('app', {
  label: 'App sounds', icon: 'campfire', order: 90,
  apply: (volume, muted) => { mix = { volume, muted }; if (master) master.gain.setTargetAtTime(mixGain(), ctx.currentTime, 0.02); },
  level: () => (meter ? meter() : 0),
});

const freqOf = (pack, degree) => {
  const n = pack.scale.length;
  const oct = Math.floor(degree / n);
  const step = pack.scale[((degree % n) + n) % n];
  return pack.base * 2 ** ((step + oct * 12) / 12);
};

let noiseBuf = null;
function noise(c) {
  if (noiseBuf) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

function synth(packId, event, gain = 1) {
  const pack = PACKS[packId] ?? PACKS.campfire;
  if (pack.silent) return;
  const c = audio();
  const v = pack.voice;
  const t0 = c.currentTime + 0.01;
  const level = (LEVEL[event] ?? 1) * gain;
  const length = LENGTH[event] ?? 1;
  const out = new GainNode(c, { gain: level });
  const lp = new BiquadFilterNode(c, { type: 'lowpass', frequency: v.cutoff ?? 3000, Q: 0.5 });
  lp.connect(out).connect(master);
  if (v.echo) {
    const delay = new DelayNode(c, { delayTime: 0.15 });
    const fb = new GainNode(c, { gain: 0.3 });
    const wet = new GainNode(c, { gain: v.echo });
    lp.connect(delay).connect(fb).connect(delay);
    delay.connect(wet).connect(out);
  }
  const shape = SHAPES[event] ?? SHAPES.message;
  let end = 0;

  if (pack.whoosh?.includes(event)) {
    // A filtered-noise sweep: up for arrivals, down for departures.
    const up = ['selfJoin', 'join', 'streamStart', 'reconnect'].includes(event);
    const src = new AudioBufferSourceNode(c, { buffer: noise(c) });
    const bp = new BiquadFilterNode(c, { type: 'bandpass', Q: 1.2, frequency: up ? 300 : 2400 });
    const g = new GainNode(c, { gain: 0 });
    const dur = 0.45 * length;
    bp.frequency.exponentialRampToValueAtTime(up ? 2400 : 300, t0 + dur);
    g.gain.linearRampToValueAtTime(0.35, t0 + dur * 0.4);
    g.gain.linearRampToValueAtTime(0, t0 + dur);
    src.connect(bp).connect(g).connect(lp);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
    end = dur;
  } else {
    for (const [deg, at] of shape) {
      const f = freqOf(pack, deg);
      const start = t0 + at;
      const decay = v.decay * length;
      if (v.noise) {
        // A click: a very short burst of band-passed noise, pitched by the scale.
        const src = new AudioBufferSourceNode(c, { buffer: noise(c), playbackRate: 1 });
        const bp = new BiquadFilterNode(c, { type: 'bandpass', frequency: f, Q: 4 });
        const g = new GainNode(c, { gain: 0 });
        g.gain.setValueAtTime(v.vol, start);
        g.gain.exponentialRampToValueAtTime(0.0001, start + decay);
        src.connect(bp).connect(g).connect(lp);
        src.start(start, Math.random() * 0.5);
        src.stop(start + decay + 0.02);
      } else {
        for (const [mult, amp] of v.partials ?? [[1, 1]]) {
          const osc = new OscillatorNode(c, { type: v.type ?? 'sine', frequency: f * mult });
          if (v.bend) {
            osc.frequency.setValueAtTime(f * mult * v.bend, start);
            osc.frequency.exponentialRampToValueAtTime(f * mult, start + (v.bendTime ?? 0.05));
          }
          const g = new GainNode(c, { gain: 0 });
          g.gain.setValueAtTime(0, start);
          g.gain.linearRampToValueAtTime(v.vol * amp, start + v.attack);
          if (v.step) g.gain.setValueAtTime(v.vol * amp, start + decay * 0.8);
          g.gain.exponentialRampToValueAtTime(0.0001, start + decay);
          osc.connect(g).connect(lp);
          osc.start(start);
          osc.stop(start + decay + 0.05);
        }
      }
      end = Math.max(end, at + decay);
    }
    // The typewriter's bell.
    if (pack.bellOn?.includes(event)) {
      const at = shape.at(-1)[1] + 0.06;
      for (const [mult, amp] of [[1, 1], [2.4, 0.3], [5.9, 0.1]]) {
        const osc = new OscillatorNode(c, { type: 'sine', frequency: 2093 * mult });
        const g = new GainNode(c, { gain: 0 });
        g.gain.setValueAtTime(0.05 * amp, t0 + at);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.9);
        osc.connect(g).connect(out);
        osc.start(t0 + at);
        osc.stop(t0 + at + 1);
      }
      end = Math.max(end, at + 1);
    }
  }
  setTimeout(() => { out.disconnect(); lp.disconnect(); }, (end + 2) * 1000);
}

// Your own clips, per event.
const clipEls = new Map();
function playClip(id, gain) {
  let el = clipEls.get(id);
  if (!el) { el = new Audio(`/files/${encodeURIComponent(id)}/clip`); el.preload = 'auto'; clipEls.set(id, el); }
  el.volume = Math.max(0, Math.min(1, gain * mixGain()));
  el.currentTime = 0;
  el.play().catch(() => {});
}

/** Which source an event uses right now: a pack id, 'off' or 'custom'. */
export function sourceFor(event) {
  const m = settings.soundMap?.[event];
  if (m === 'off' || m === 'custom' || PACKS[m]) return m === 'custom' && !settings.soundCustom?.[event] ? settings.soundPack : m;
  return settings.soundPack ?? 'campfire';
}

/** Play an event (or preview a specific source for it). */
export function playEvent(event, { source = null, force = false } = {}) {
  if (!force && !settings.sounds) return;
  try {
    const src = source ?? sourceFor(event);
    const gain = settings.soundVolume ?? 1;
    if (src === 'off' || gain <= 0) return;
    if (src === 'custom') { const id = settings.soundCustom?.[event]; if (id) playClip(id, gain); return; }
    synth(src, event, gain);
  } catch (e) { window.__soundErrors?.push(`${event}: ${e.message}`); /* audio not available */ }
}

/** A few events in a row, to hear what a pack is like. */
export function previewPack(packId) {
  [['selfJoin', 0], ['message', 700], ['pttOn', 1250], ['pttOff', 1600], ['mention', 2000]].forEach(([e, ms]) => setTimeout(() => playEvent(e, { source: packId, force: true }), ms));
}

export const sounds = Object.fromEntries(EVENTS.map(([e]) => [e, () => playEvent(e)]));
