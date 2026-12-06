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

export const sounds = {
  join: () => play([[523.25, 0, 0.12], [783.99, 0.09, 0.18]]),
  leave: () => play([[783.99, 0, 0.12], [523.25, 0.09, 0.18]]),
  selfJoin: () => play([[392, 0, 0.1], [523.25, 0.08, 0.1], [783.99, 0.16, 0.2]]),
  mute: () => play([[600, 0, 0.08], [400, 0.06, 0.12]], { type: 'triangle' }),
  unmute: () => play([[400, 0, 0.08], [600, 0.06, 0.12]], { type: 'triangle' }),
  deafen: () => play([[500, 0, 0.08], [350, 0.06, 0.08], [250, 0.12, 0.14]], { type: 'triangle' }),
  undeafen: () => play([[250, 0, 0.08], [350, 0.06, 0.08], [500, 0.12, 0.14]], { type: 'triangle' }),
  message: () => play([[880, 0, 0.08], [1174.66, 0.06, 0.14]], { volume: 0.07 }),
  streamStart: () => play([[659.25, 0, 0.1], [987.77, 0.08, 0.2]], { type: 'triangle' }),
  streamStop: () => play([[987.77, 0, 0.1], [659.25, 0.08, 0.2]], { type: 'triangle' }),
  pttOn: () => play([[1200, 0, 0.04]], { volume: 0.04 }),
};
