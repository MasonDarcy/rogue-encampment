import { settings } from './settings.js';

let ctx = null;
function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Notes are [frequencyHz, startOffsetSec, durationSec].
function play(notes, { type = 'sine', volume = 0.12 } = {}) {
  if (!settings.sounds) return;
  try {
    const c = audio();
    const t0 = c.currentTime + 0.01;
    for (const [freq, at, dur] of notes) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t0 + at);
      gain.gain.linearRampToValueAtTime(volume, t0 + at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(t0 + at);
      osc.stop(t0 + at + dur + 0.05);
    }
  } catch { /* audio not available */ }
}

/**
 * Soft chimes: a slow-ish attack, a quiet octave partial for warmth, a low-pass to take the
 * edge off, and a faint echo tail, so they sit gently under voices.
 * Notes are [frequencyHz, startOffsetSec, decaySec].
 */
function chime(notes, { volume = 0.05, attack = 0.018, cutoff = 2600, echo = 0.18 } = {}) {
  if (!settings.sounds) return;
  try {
    const c = audio();
    const t0 = c.currentTime + 0.01;
    const lp = new BiquadFilterNode(c, { type: 'lowpass', frequency: cutoff, Q: 0.5 });
    const out = new GainNode(c, { gain: 1 });
    lp.connect(out).connect(c.destination);
    if (echo) {
      const delay = new DelayNode(c, { delayTime: 0.16 });
      const fb = new GainNode(c, { gain: 0.28 });
      const wet = new GainNode(c, { gain: echo });
      lp.connect(delay).connect(fb).connect(delay);
      delay.connect(wet).connect(c.destination);
    }
    let end = 0;
    for (const [freq, at, dur] of notes) {
      for (const [mult, amp] of [[1, 1], [2, 0.18], [3, 0.05]]) {
        const osc = new OscillatorNode(c, { type: 'sine', frequency: freq * mult });
        const g = new GainNode(c, { gain: 0 });
        g.gain.setValueAtTime(0, t0 + at);
        g.gain.linearRampToValueAtTime(volume * amp, t0 + at + attack);
        g.gain.setTargetAtTime(0, t0 + at + attack, dur / 4);
        osc.connect(g).connect(lp);
        osc.start(t0 + at);
        osc.stop(t0 + at + dur + 0.1);
      }
      end = Math.max(end, at + dur);
    }
    setTimeout(() => { out.disconnect(); lp.disconnect(); }, (end + 1.5) * 1000);
  } catch { /* audio not available */ }
}

export const sounds = {
  join: () => play([[523.25, 0, 0.12], [783.99, 0.09, 0.18]]),
  leave: () => play([[783.99, 0, 0.12], [523.25, 0.09, 0.18]]),
  // You joined voice: a warm rising C-E-G.
  selfJoin: () => chime([[523.25, 0, 0.7], [659.25, 0.09, 0.7], [783.99, 0.18, 0.9]], { volume: 0.045 }),
  mute: () => play([[600, 0, 0.08], [400, 0.06, 0.12]], { type: 'triangle' }),
  unmute: () => play([[400, 0, 0.08], [600, 0.06, 0.12]], { type: 'triangle' }),
  deafen: () => play([[500, 0, 0.08], [350, 0.06, 0.08], [250, 0.12, 0.14]], { type: 'triangle' }),
  undeafen: () => play([[250, 0, 0.08], [350, 0.06, 0.08], [500, 0.12, 0.14]], { type: 'triangle' }),
  message: () => play([[880, 0, 0.08], [1174.66, 0.06, 0.14]], { volume: 0.07 }),
  streamStart: () => play([[659.25, 0, 0.1], [987.77, 0.08, 0.2]], { type: 'triangle' }),
  streamStop: () => play([[987.77, 0, 0.1], [659.25, 0.08, 0.2]], { type: 'triangle' }),
  // Push to talk: a soft two-note bloom when you key up, one lower note when you let go.
  pttOn: () => chime([[880, 0, 0.22], [1318.5, 0.035, 0.3]], { volume: 0.028, attack: 0.008, cutoff: 3200, echo: 0.08 }),
  pttOff: () => chime([[659.25, 0, 0.25]], { volume: 0.022, attack: 0.01, cutoff: 2200, echo: 0.06 }),
};
