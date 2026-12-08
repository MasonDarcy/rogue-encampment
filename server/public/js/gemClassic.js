import { state } from './state.js';

/**
 * The gem: a tiny glass instrument. It does nothing useful. (For now it's the Gems activity.)
 *
 * Each click on the gem plays the next note of a slow, ghostly tune (it loops). Below it: glass
 * voices to choose from (each a gem), and two sliders that change the sound only within ranges
 * that stay pretty:
 *   Shimmer: from one clean glass to a slow, wavering chorus with a cold echo.
 *   Haunt:   how long a ghost note a semitone away hangs on each note before it fades and the
 *            real note is left (the dissonance resolves by itself).
 *
 * And a small puzzle: somewhere there's a resonance, a voice and a spot on both sliders. It
 * warms as the sliders get close, and the right voice starts to twinkle. Play a note with all
 * three right and the glass resonates. The first one found wakes a hidden voice; then a new
 * resonance hides somewhere else. Everything is remembered on this device.
 */
const KEY = 'campfire.gem2';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } })();
const S = { voice: 'wine', shimmer: 0.35, haunt: 0.4, step: 0, found: 0, target: null, ...saved };
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
localStorage.removeItem('campfire.gem'); localStorage.removeItem('campfire.gems'); // the earlier gems

// A slow tune in A minor that never quite settles until it comes home.
const TUNE = [81, 84, 88, 86, 84, 83, 79, 81, 76, 79, 83, 81];

/*
 * Glass voices. partials: [frequency ratio, level, decay ×] (struck glass has partials that aren't
 * whole multiples: that's what makes it sound like glass rather than a bell or a pipe).
 * tink: the click of whatever strikes it (0..1). oct: octave shift. attack/decay in seconds.
 * beat: cents between two copies of the glass (real glasses beat slowly).
 */
const VOICES = [
  { id: 'wine', name: 'Wine Glass', hue: 352, sat: 80, oct: 0, attack: 0.003, decay: 2.2, tink: 0.35, beat: 1.5, partials: [[1, 1, 1], [2.7, 0.22, 0.45], [5.1, 0.06, 0.25]] },
  { id: 'bowl', name: 'Crystal Bowl', hue: 200, sat: 30, oct: -1, attack: 0.008, decay: 3.4, tink: 0.15, beat: 0.8, partials: [[1, 1, 1], [2.71, 0.3, 0.6], [5.12, 0.08, 0.3]] },
  { id: 'icicle', name: 'Icicle', hue: 190, sat: 70, oct: 1, attack: 0.001, decay: 0.7, tink: 0.5, beat: 0, partials: [[1, 1, 1], [2.76, 0.45, 0.6], [5.4, 0.2, 0.35], [8.93, 0.08, 0.2]] },
  { id: 'bead', name: 'Glass Bead', hue: 160, sat: 60, oct: 1, attack: 0.001, decay: 0.28, tink: 0.7, beat: 0, partials: [[1, 1, 1], [2.76, 0.3, 0.5], [5.4, 0.12, 0.3]] },
  { id: 'frost', name: 'Frost Bell', hue: 215, sat: 75, oct: 0, attack: 0.002, decay: 1.5, tink: 0.3, beat: 1, partials: [[1, 1, 1], [2.0, 0.18, 0.7], [3.01, 0.14, 0.45], [4.2, 0.07, 0.3]] },
  { id: 'prism', name: 'Prism', hue: 300, sat: 70, oct: 0, attack: 0.002, decay: 1.3, tink: 0.25, beat: 4, partials: [[1, 1, 1], [3, 0.14, 0.5], [6.1, 0.05, 0.3]] },
  { id: 'bottle', name: 'Bottle', hue: 130, sat: 45, oct: -1, attack: 0.004, decay: 0.9, tink: 0.3, beat: 0, partials: [[1, 1, 1], [3, 0.22, 0.5], [5, 0.06, 0.3]] },
  { id: 'harmonica', name: 'Ghost Glass', hue: 265, sat: 55, oct: 0, attack: 0.07, decay: 2.6, tink: 0, beat: 2.5, vibrato: 5, partials: [[1, 1, 1], [2, 0.08, 0.6]] },
  { id: 'musicbox', name: 'Music Box', hue: 42, sat: 85, oct: 1, attack: 0.001, decay: 0.9, tink: 0.4, beat: 0, partials: [[1, 1, 1], [3.9, 0.28, 0.4], [9.1, 0.06, 0.2]] },
  { id: 'rain', name: 'Raindrop', hue: 205, sat: 85, oct: 1, attack: 0.001, decay: 0.38, tink: 0.45, beat: 0, bend: 1.035, partials: [[1, 1, 1], [2.76, 0.25, 0.5]] },
  { id: 'moon', name: 'Moonstone', hue: 230, sat: 15, oct: -1, attack: 0.004, decay: 2, tink: 0.1, beat: 1.2, dark: true, partials: [[1, 1, 1], [2.76, 0.15, 0.5]] },
  { id: 'harp', name: 'Glass Harp', hue: 330, sat: 45, oct: 0, attack: 0.18, decay: 2.2, tink: 0, beat: 1.8, vibrato: 4.2, partials: [[1, 1, 1], [2, 0.2, 0.7], [3, 0.08, 0.5]] },
  // Hidden until the first resonance is found.
  { id: 'spirit', name: 'Spirit Glass', hue: 275, sat: 25, oct: 0, attack: 0.03, decay: 3.2, tink: 0.08, beat: 3, vibrato: 3.2, secret: true, partials: [[1, 1, 1], [1.5, 0.12, 0.8], [2.76, 0.18, 0.5], [5.4, 0.05, 0.3]] },
];
const voiceOf = (id) => VOICES.find((v) => v.id === id && (!v.secret || S.found)) ?? VOICES[0];
const open = () => VOICES.filter((v) => !v.secret || S.found);

// ---------- the puzzle ----------
function newTarget() {
  const pool = open().filter((v) => v.id !== S.target?.voice);
  // Not too close to the ends, and never where the sliders are now.
  let t;
  do t = { voice: pool[Math.floor(Math.random() * pool.length)].id, shimmer: 0.1 + Math.random() * 0.8, haunt: 0.1 + Math.random() * 0.8 };
  while (Math.hypot(t.shimmer - S.shimmer, t.haunt - S.haunt) < 0.35);
  S.target = t;
  save();
}
if (!S.target) newTarget();
/** 0 (far) .. 1 (right on it): how close the sliders are. */
const warmth = () => Math.max(0, 1 - Math.hypot(S.target.shimmer - S.shimmer, S.target.haunt - S.haunt) / 0.45);
const ON_IT = 0.86; // within ~0.06 on both sliders

// ---------- sound ----------
let ctx = null;
let fx = null;
const peakOf = (an, buf) => { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// The Campfire mixer's level for Gems (setMixLevel), and a meter on what comes out.
let mixLevel = 1, out = null, meterBuf = null, meterAn = null;
export function setMixLevel(v) {
  mixLevel = v;
  if (out) out.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}
export const mixPeak = () => (meterAn ? peakOf(meterAn, meterBuf) : 0);
function chain() {
  if (fx) return fx;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 7000;
  out = ctx.createGain();
  out.gain.value = mixLevel;
  meterAn = new AnalyserNode(ctx, { fftSize: 256 });
  meterBuf = new Float32Array(256);
  tone.connect(out).connect(ctx.destination);
  out.connect(meterAn);
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.23;
  const fb = ctx.createGain();
  const dark = ctx.createBiquadFilter();
  dark.type = 'lowpass';
  dark.frequency.value = 2200;
  const wet = ctx.createGain();
  delay.connect(dark).connect(fb).connect(delay);
  dark.connect(wet).connect(tone);
  const dry = ctx.createGain();
  dry.connect(tone);
  dry.connect(delay);
  fx = { dry, fb, wet, tone };
  return fx;
}
let noiseBuf = null;
const noise = () => {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.05), ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
};

/** One struck (or bowed) glass note. */
function glass(v, f, t, vol, shimmer, decayScale = 1) {
  const { dry } = chain();
  const decay = v.decay * decayScale;
  // Two copies a few cents apart beat slowly against each other; Shimmer widens the gap.
  const spread = v.beat + shimmer * 6;
  const layers = spread > 0.3 ? [[-spread / 2, 0.6], [spread / 2, 0.6]] : [[0, 1]];
  for (const [ratio, amp, dk] of v.partials) {
    for (const [cents, lv] of layers) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f * ratio;
      o.detune.value = cents;
      if (v.bend) { o.frequency.setValueAtTime(f * ratio * v.bend, t); o.frequency.exponentialRampToValueAtTime(f * ratio, t + 0.06); }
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
      o.connect(g).connect(dry);
      o.start(t);
      o.stop(t + v.attack + len + 0.05);
    }
  }
  // The tink: a tiny, bright click of noise where it's struck.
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
    src.connect(bp).connect(g).connect(dry);
    src.start(t);
    src.stop(t + 0.04);
  }
}

function setup(voice, shimmer) {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  const { fb, wet, tone } = chain();
  fb.gain.value = 0.12 + shimmer * 0.3;
  wet.gain.value = 0.06 + shimmer * 0.3;
  tone.frequency.value = voice.dark ? 2600 : 7000;
}

/** Play tune note `step` with the current voice and knobs (or the ones given). */
function note(step, { at = 0, voice = voiceOf(S.voice), shimmer = S.shimmer, haunt = S.haunt, near = 0 } = {}) {
  if (state.engine?.deafened) return;
  try {
    setup(voice, shimmer);
    const t = (at || ctx.currentTime) + 0.015;
    const m = TUNE[((step % TUNE.length) + TUNE.length) % TUNE.length] + voice.oct * 12;
    const vol = 0.03;
    glass(voice, hz(m), t, vol, shimmer);
    // Haunt: a ghost a semitone above (and, turned up, a faint tritone below) that hangs, then
    // fades before the note does, so it always resolves into the real note.
    if (haunt > 0.05) {
      glass(voice, hz(m + 1), t + 0.004, vol * 0.55 * haunt, shimmer, 0.18 + haunt * 0.32);
      if (haunt > 0.6) glass(voice, hz(m - 6), t + 0.01, vol * 0.35 * (haunt - 0.6) / 0.4, shimmer, 0.15 + haunt * 0.2);
    }
    // Getting close: the octave above starts to sing along, faintly.
    if (near > 0.4) glass(voice, hz(m + 12), t + 0.02, vol * 0.3 * (near - 0.4), shimmer, 0.6);
  } catch { /* no audio: still a gem */ }
}

/** The resonance: the glass blooms into a slow, open chord that rings a long time. */
function resonate(voice) {
  if (state.engine?.deafened) return;
  try {
    setup(voice, 0.6);
    const t = ctx.currentTime + 0.05;
    [57, 64, 69, 71, 76, 83].forEach((m, i) => glass(voice, hz(m + 12 + voice.oct * 12), t + i * 0.16, 0.018, 0.6, 1.6));
  } catch { /* still a gem */ }
}

// ---------- drawing ----------
const NS = 'http://www.w3.org/2000/svg';
// Facets of a cut gem seen from above: [points, shade 0 (dark) .. 1 (light)].
const FACETS = [
  ['12,2 7,7 12,8', 0.95], ['12,2 17,7 12,8', 0.7],
  ['7,7 3,11 8,12 12,8', 0.8], ['17,7 21,11 16,12 12,8', 0.45],
  ['8,12 12,8 16,12 12,15', 1],
  ['3,11 8,12 12,22', 0.5], ['8,12 12,15 12,22', 0.65], ['16,12 12,15 12,22', 0.35], ['21,11 16,12 12,22', 0.2],
];
function gemSvg(size) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  for (const [points, shade] of FACETS) {
    const p = document.createElementNS(NS, 'polygon');
    p.setAttribute('points', points);
    p.style.setProperty('--s', shade);
    svg.appendChild(p);
  }
  const spark = document.createElementNS(NS, 'path');
  spark.setAttribute('class', 'gem-spark');
  spark.setAttribute('d', 'M9 5.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z');
  svg.appendChild(spark);
  return svg;
}
const colour = (el, v) => { el.style.setProperty('--h', v.hue); el.style.setProperty('--sat', `${v.sat}%`); };
function ping(el) {
  if (!el) return;
  el.classList.remove('ring');
  void el.offsetWidth; // restart the glow
  el.classList.add('ring');
}
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/**
 * The instrument: the big gem to play, the glass voices, the two sliders, and the resonances
 * found. Returns { el, destroy }. (Shown as the Gems activity for now.)
 */
export function mountGem() {
  const el = make('div', 'gem-box gem-stage');
  const ruby = make('button', 'gem gem-ruby gem-main');
  ruby.setAttribute('aria-label', 'Play the next note');
  ruby.appendChild(gemSvg(72));
  const voiceName = make('div', 'gem-box-name');
  const stars = make('div', 'gem-box-found');
  const grid = make('div', 'gem-box-voices');
  const voiceBtns = new Map();

  function drawVoices() {
    for (const v of open()) {
      if (voiceBtns.has(v.id)) continue;
      const b = make('button', `gem ${v.secret ? 'gem-secret' : ''}`);
      b.title = v.name;
      b.setAttribute('aria-label', v.name);
      colour(b, v);
      b.appendChild(gemSvg(22));
      b.addEventListener('click', () => { S.voice = v.id; save(); drawVoices(); play(b); });
      voiceBtns.set(v.id, b);
      grid.appendChild(b);
    }
    for (const [id, b] of voiceBtns) b.classList.toggle('lit', id === voiceOf(S.voice).id);
    voiceName.textContent = voiceOf(S.voice).name;
    stars.textContent = S.found ? '✦'.repeat(Math.min(S.found, 24)) : '';
    stars.title = S.found ? `${S.found} resonance${S.found === 1 ? '' : 's'} found` : '';
    colour(ruby, voiceOf(S.voice));
    drawWarmth();
  }
  /** It warms as the sliders near the resonance; close enough, the right voice twinkles. */
  function drawWarmth() {
    const w = warmth();
    el.style.setProperty('--warm', w.toFixed(3));
    ruby.style.setProperty('--warm', w.toFixed(3));
    for (const [id, b] of voiceBtns) b.classList.toggle('hint', w > 0.55 && id === S.target.voice);
  }
  function slider(label, key, hint) {
    const input = make('input', `gem-slider-${key}`);
    Object.assign(input, { type: 'range', min: '0', max: '1', step: '0.01', value: String(S[key]), title: hint });
    input.addEventListener('input', () => { S[key] = Number(input.value); save(); drawWarmth(); });
    input.addEventListener('change', () => play()); // hear where you left it
    const row = make('label', 'gem-box-slider');
    row.append(make('span', null, label), input);
    return row;
  }

  /** Play the next note, light up whatever was pressed and the big gem; maybe it resonates. */
  const timers = [];
  function play(pressed) {
    const w = warmth();
    const voice = voiceOf(S.voice);
    const hit = w >= ON_IT && voice.id === S.target.voice;
    note(S.step, { near: voice.id === S.target.voice ? w : 0 });
    S.step = (S.step + 1) % TUNE.length;
    ping(ruby);
    if (pressed) ping(pressed);
    if (hit) {
      timers.push(setTimeout(() => resonate(voice), 450));
      const first = !S.found;
      S.found += 1;
      newTarget();
      el.classList.add('resonate');
      timers.push(setTimeout(() => { el.classList.remove('resonate'); drawVoices(); }, 3200));
      if (first) timers.push(setTimeout(() => { drawVoices(); ping(voiceBtns.get('spirit')); }, 1800)); // a new voice wakes
    } else if (S.step === 0) {
      el.classList.add('sing');
      timers.push(setTimeout(() => el.classList.remove('sing'), 2400)); // the tune came home
    }
    save();
  }
  ruby.addEventListener('click', () => play());
  // Space or Enter anywhere on the stage plays too.
  el.tabIndex = 0;
  el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && e.target === el) { e.preventDefault(); play(); } });

  el.append(
    make('div', 'gem-stage-hint', 'Click the gem. Something is hidden in here.'),
    ruby,
    voiceName,
    grid,
    slider('Shimmer', 'shimmer', 'One clean glass … a wavering chorus with a cold echo'),
    slider('Haunt', 'haunt', 'How long a ghost note hangs before each note resolves'),
    stars);
  drawVoices();
  return { el, destroy() { timers.forEach(clearTimeout); el.remove(); } };
}

// For the preview and tests.
export const GEM = { VOICES, TUNE, note, resonate, S, warmth };
