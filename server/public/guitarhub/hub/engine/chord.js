// Chord shapes and the chord checker: a port of engine/src/ChordLibrary.cpp
// and engine/src/ChordChecker.cpp.
//
// Strings are indexed 0..5 = 6th (low E) .. 1st (high E); fret -1 = not played.
// The checker: strum onset -> 0.5 s window (from +80 ms) -> Hann, 32768-point
// FFT -> semitone bands -> non-negative decomposition onto harmonic note
// templates (E2..E6) -> per-string and per-chord-tone verdicts.

import { RealFft, nextPowerOfTwo } from "./fft.js";
import { hzToMidi, midiToHz, midiFromName, midiName } from "./notemath.js";

const f32 = Math.fround;

export const STANDARD_TUNING = [40, 45, 50, 55, 59, 64];
export const Quality = { Major: "maj", Minor: "min", Dominant7: "7", Minor7: "m7", Power: "5", AsPlayed: "played" };
const SUFFIX = { maj: "", min: "m", 7: "7", m7: "m7", 5: "5", played: "" };
const INTERVALS = { maj: [0, 4, 7], min: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], 5: [0, 7], played: [] };
export const qualitySuffix = (q) => SUFFIX[q] ?? "";

const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
export const pcName = (pc, flats = false) => (flats ? FLATS : SHARPS)[((pc % 12) + 12) % 12];

export class ChordShape {
  constructor(name, rootPc, quality, frets, shapeName = "open") {
    this.name = name; this.shapeName = shapeName; this.rootPc = rootPc; this.quality = quality; this.frets = frets.slice();
  }
  notes(tuning = STANDARD_TUNING) { return this.frets.map((f, s) => f < 0 ? -1 : tuning[s] + f); }
  pitchClasses() { return INTERVALS[this.quality].map((i) => (this.rootPc + i) % 12); }
  fretString() { return this.frets.map((f) => f < 0 ? "x" : f < 10 ? String(f) : `(${f})`).join(""); }
  playedStrings() { return this.frets.filter((f) => f >= 0).length; }
}

const Q = Quality;
export function openChords() {
  const m = (n, pc, q, f) => new ChordShape(n, pc, q, f);
  return [
    m("C", 0, Q.Major, [-1, 3, 2, 0, 1, 0]),
    m("D", 2, Q.Major, [-1, -1, 0, 2, 3, 2]),
    m("E", 4, Q.Major, [0, 2, 2, 1, 0, 0]),
    m("G", 7, Q.Major, [3, 2, 0, 0, 0, 3]),
    m("A", 9, Q.Major, [-1, 0, 2, 2, 2, 0]),
    m("Am", 9, Q.Minor, [-1, 0, 2, 2, 1, 0]),
    m("Dm", 2, Q.Minor, [-1, -1, 0, 2, 3, 1]),
    m("Em", 4, Q.Minor, [0, 2, 2, 0, 0, 0]),
    m("C7", 0, Q.Dominant7, [-1, 3, 2, 3, 1, 0]),
    m("D7", 2, Q.Dominant7, [-1, -1, 0, 2, 1, 2]),
    m("E7", 4, Q.Dominant7, [0, 2, 0, 1, 0, 0]),
    m("G7", 7, Q.Dominant7, [3, 2, 0, 0, 0, 1]),
    m("A7", 9, Q.Dominant7, [-1, 0, 2, 0, 2, 0]),
    m("Am7", 9, Q.Minor7, [-1, 0, 2, 0, 1, 0]),
    m("Dm7", 2, Q.Minor7, [-1, -1, 0, 2, 1, 1]),
    m("Em7", 4, Q.Minor7, [0, 2, 0, 0, 0, 0]),
    m("E5", 4, Q.Power, [0, 2, 2, -1, -1, -1]),
    m("A5", 9, Q.Power, [-1, 0, 2, 2, -1, -1]),
  ];
}

export const BarreShape = { E: "E", A: "A" };

export function barreChord(rootPc, q, shape) {
  rootPc = ((rootPc % 12) + 12) % 12;
  const openRoot = shape === BarreShape.E ? 4 : 9;
  let n = (((rootPc - openRoot) % 12) + 12) % 12;
  if (n === 0) n = 12;
  if (q === Q.AsPlayed) return null;
  const E = { maj: [n, n + 2, n + 2, n + 1, n, n], min: [n, n + 2, n + 2, n, n, n], 7: [n, n + 2, n, n + 1, n, n],
              m7: [n, n + 2, n, n, n, n], 5: [n, n + 2, n + 2, -1, -1, -1] };
  const A = { maj: [-1, n, n + 2, n + 2, n + 2, n], min: [-1, n, n + 2, n + 2, n + 1, n], 7: [-1, n, n + 2, n, n + 2, n],
              m7: [-1, n, n + 2, n, n + 1, n], 5: [-1, n, n + 2, n + 2, -1, -1] };
  const f = (shape === BarreShape.E ? E : A)[q];
  if (Math.max(...f) > 17) return null;
  return new ChordShape(pcName(rootPc) + qualitySuffix(q), rootPc, q, f, `${shape}-shape barre at fret ${n}`);
}

/** "G", "F#m", "Bb7", "C#m7", "E5" -> { pc, quality } or null. */
export function parseChordName(s) {
  if (!s) return null;
  const m = midiFromName(s[0] + "4");
  if (m < 0) return null;
  let pc = m % 12, i = 1;
  if (s[i] === "#" || s[i] === "b") { pc = (pc + (s[i] === "#" ? 1 : 11)) % 12; ++i; }
  const rest = s.slice(i);
  const q = { "": Q.Major, m: Q.Minor, 7: Q.Dominant7, m7: Q.Minor7, 5: Q.Power }[rest];
  return q === undefined ? null : { pc, quality: q };
}

export function findChord(name, preferBarre = false) {
  const p = parseChordName(name);
  if (!p) return null;
  if (!preferBarre) for (const c of openChords()) if (c.rootPc === p.pc && c.quality === p.quality) return c;
  const e = barreChord(p.pc, p.quality, BarreShape.E), a = barreChord(p.pc, p.quality, BarreShape.A);
  if (e && a) return e.frets[0] <= a.frets[1] ? e : a;
  return e ?? a;
}

//------------------------------------------------------------------------------
export const StringStatus = { NotPlayed: "not played", Heard: "heard", Weak: "weak", NotHeard: "not heard", Covered: "cannot be checked separately" };

export const defaultChordCheckConfig = () => ({
  startAfterOnsetSec: 0.08, windowSec: 0.5, lowestMidi: 40, highestMidi: 88, harmonics: 12,
  harmonicRolloff: 0.9, compress: 0.6, sparsity: 0.1, iterations: 400,
  presentRatio: 0.12, stringWeakRatio: 0.06, foreignRatio: 0.50, overtoneHarmonics: 10, a4Hz: 440,
  stoppedEarlyDb: 30, singleOtherMax: 0.40, singleShapeNoteMax: 0.20,
});

const ordinal = (n) => n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";

export class ChordChecker {
  constructor(cfg = {}) {
    this.cfg = { ...defaultChordCheckConfig(), ...cfg };
    this.ffts = new Map();
    this.templates = new Map();
  }
  get config() { return this.cfg; }

  fft(n) { let f = this.ffts.get(n); if (!f) { f = new RealFft(n); this.ffts.set(n, f); } return f; }

  /** Harmonic templates W (bands x notes) and the decomposition's W'W, cached per band count. */
  templatesFor(bands, bandLo) {
    const key = `${bands}:${bandLo}`;
    let t = this.templates.get(key);
    if (t) return t;
    const c = this.cfg, notes = c.highestMidi - c.lowestMidi + 1;
    const W = new Float32Array(bands * notes);
    const rolloff = f32(c.harmonicRolloff), compress = f32(c.compress);
    for (let j = 0; j < notes; ++j) {
      for (let h = 1; h <= c.harmonics; ++h) {
        const band = Math.round(c.lowestMidi + j + 12 * Math.log2(h)) - bandLo;
        if (band >= bands) break;
        const a = f32(Math.pow(f32(1 / f32(Math.pow(h, rolloff))), compress));
        W[band * notes + j] = Math.max(W[band * notes + j], a);
      }
      let norm = 0;
      for (let b = 0; b < bands; ++b) norm = f32(norm + f32(W[b * notes + j] * W[b * notes + j]));
      norm = f32(Math.sqrt(norm));
      for (let b = 0; b < bands; ++b) W[b * notes + j] = W[b * notes + j] / norm;
    }
    const wtw = new Float32Array(notes * notes);
    for (let i = 0; i < notes; ++i)
      for (let j = 0; j < notes; ++j) {
        let s = 0;
        for (let b = 0; b < bands; ++b) s = f32(s + f32(W[b * notes + i] * W[b * notes + j]));
        wtw[i * notes + j] = s;
      }
    t = { W, wtw };
    this.templates.set(key, t);
    return t;
  }

  /** Note activations lowestMidi..highestMidi (0..1) of the window after onsetSec. */
  activations(x, fs, onsetSec) {
    const c = this.cfg, n = x.length;
    const notes = c.highestMidi - c.lowestMidi + 1;
    const act = new Float32Array(notes);
    const start = Math.floor(Math.max(0, (onsetSec + c.startAfterOnsetSec) * fs));
    const len = Math.floor(c.windowSec * fs);
    if (start >= n || n - start < Math.floor(len / 2)) return act;
    const use = Math.min(len, n - start);

    const fftN = nextPowerOfTwo(Math.max(use, 32768));
    const buf = new Float32Array(fftN);
    for (let i = 0; i < use; ++i) buf[i] = x[start + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (use - 1)));
    const re = new Float32Array(fftN / 2 + 1), im = new Float32Array(fftN / 2 + 1);
    this.fft(fftN).forward(buf, re, im);

    const bandLo = c.lowestMidi;
    const bandHi = Math.min(c.highestMidi + Math.ceil(12 * Math.log2(c.harmonics)), Math.floor(hzToMidi(fs * 0.45, c.a4Hz)));
    const bands = bandHi - bandLo + 1;
    const y = new Float32Array(bands);
    const binHz = fs / fftN, compress = f32(c.compress);
    for (let b = 0; b < bands; ++b) {
      const lo = midiToHz(bandLo + b - 0.5, c.a4Hz), hi = midiToHz(bandLo + b + 0.5, c.a4Hz);
      let peak = 0;
      for (let k = Math.ceil(lo / binHz), kEnd = Math.floor(hi / binHz); k <= kEnd && k < re.length; ++k)
        peak = Math.max(peak, f32(Math.hypot(re[k], im[k])));
      y[b] = Math.pow(peak, compress);
    }
    let yMax = 0;
    for (const v of y) yMax = Math.max(yMax, v);
    if (!(yMax > 0)) return act;
    for (let b = 0; b < bands; ++b) y[b] = y[b] / yMax;

    const { W, wtw } = this.templatesFor(bands, bandLo);
    const wty = new Float32Array(notes);
    for (let j = 0; j < notes; ++j) {
      let s = 0;
      for (let b = 0; b < bands; ++b) s = f32(s + f32(W[b * notes + j] * y[b]));
      wty[j] = s;
    }
    const a = new Float32Array(notes).fill(0.1);
    const sparsity = f32(c.sparsity);
    for (let it = 0; it < c.iterations; ++it)
      for (let i = 0; i < notes; ++i) {
        let den = sparsity;
        const row = i * notes;
        for (let j = 0; j < notes; ++j) den = f32(den + f32(wtw[row + j] * a[j]));
        a[i] = a[i] * f32(wty[i] / Math.max(den, f32(1e-12)));
      }
    let aMax = 0;
    for (const v of a) aMax = Math.max(aMax, v);
    if (aMax > 0) for (let i = 0; i < notes; ++i) act[i] = a[i] / aMax;
    return act;
  }

  /** Was x one string picked on its own, and is it one of `candidates` (string indices)? */
  singlePick(x, fs, onsetSec, shape, candidates) {
    const c = this.cfg, p = { singleNote: false, midi: -1, stringIndex: -1 };
    const act = this.activations(x, fs, onsetSec);
    let top = 0;
    for (let i = 1; i < act.length; ++i) if (act[i] > act[top]) top = i;
    if (!act.length || act[top] <= 0) return p;
    p.midi = c.lowestMidi + top;
    const notes = shape.notes();
    let otherShapeNotes = 0;
    for (let i = 0; i < act.length; ++i) {
      const m = c.lowestMidi + i;
      if (m === p.midi) continue;
      if (act[i] >= f32(c.singleOtherMax)) return p;
      if (act[i] >= f32(c.singleShapeNoteMax) && notes.includes(m)) ++otherShapeNotes;
    }
    if (otherShapeNotes > 1) return p;
    p.singleNote = true;
    for (const s of candidates) if (s >= 0 && s < 6 && notes[s] === p.midi) p.stringIndex = s;
    return p;
  }

  check(x, fs, onsetSec, shape) {
    const c = this.cfg, n = x.length;
    const r = { analysed: false, stoppedEarly: false, correct: false, chordName: shape.name,
                shape: `${shape.shapeName} (${shape.fretString()})`, strings: [], missingPitchClasses: [], wrongNotes: [],
                strongestForeign: [-1, 0], activations: [], lowestMidi: c.lowestMidi, messages: [] };
    const peakIn = (a, b) => {
      const i0 = Math.floor(Math.max(0, a * fs)), i1 = Math.min(n, Math.floor(Math.max(0, b * fs)));
      let p = 0;
      for (let i = i0; i < i1; ++i) p = Math.max(p, Math.abs(x[i]));
      return p;
    };
    const attack = peakIn(onsetSec, onsetSec + c.startAfterOnsetSec);
    const win = peakIn(onsetSec + c.startAfterOnsetSec, onsetSec + c.startAfterOnsetSec + c.windowSec);
    if (attack > 0 && win < f32(attack * f32(Math.pow(10, -c.stoppedEarlyDb / 20)))) {
      r.stoppedEarly = true;
      r.messages.push("The chord stopped ringing straight away - strum it and let it ring for at least half a second.");
      return r;
    }
    r.activations = Array.from(this.activations(x, fs, onsetSec));
    let total = 0;
    for (const v of r.activations) total = f32(total + v);
    r.analysed = total > 0;
    if (!r.analysed) { r.messages.push("Not enough sound after the strum to analyse."); return r; }
    const actOf = (midi) => { const i = midi - c.lowestMidi; return i >= 0 && i < r.activations.length ? r.activations[i] : 0; };
    const present = f32(c.presentRatio), weak = f32(c.stringWeakRatio), foreign = f32(c.foreignRatio);

    const expected = shape.notes();
    for (let s = 0; s < 6; ++s) {
      const sc = { stringNumber: 6 - s, fret: shape.frets[s], expectedMidi: expected[s], activation: 0, status: StringStatus.NotPlayed };
      if (sc.expectedMidi >= 0) {
        sc.activation = actOf(sc.expectedMidi);
        sc.status = sc.activation >= present ? StringStatus.Heard : sc.activation >= weak ? StringStatus.Weak : StringStatus.NotHeard;
        if (sc.status !== StringStatus.Heard)
          for (let o = 0; o < 6; ++o) {
            const lower = expected[o];
            if (o === s || lower < 0 || lower > sc.expectedMidi) continue;
            const d = sc.expectedMidi - lower;
            if ((d === 0 || d === 12 || d === 24) && (lower < sc.expectedMidi || o < s)) sc.status = StringStatus.Covered;
            if ((d === 19 || d === 31) && actOf(lower) >= present) sc.status = StringStatus.Covered;
          }
      }
      r.strings.push(sc);
    }

    const pcs = shape.pitchClasses();
    const played = [];
    for (const m of expected) if (m >= 0 && !played.includes(m % 12)) played.push(m % 12);
    for (const pc of played) if (!pcs.includes(pc)) pcs.push(pc);
    for (const pc of played) {
      const checkable = r.strings.some((sc) => sc.expectedMidi >= 0 && sc.expectedMidi % 12 === pc && sc.status !== StringStatus.Covered);
      if (!checkable) continue;
      let best = 0;
      for (let m = c.lowestMidi; m <= c.highestMidi; ++m) if (m % 12 === pc) best = Math.max(best, actOf(m));
      if (best < present) r.missingPitchClasses.push(pc);
    }

    const isOvertone = (m) => r.strings.some((sc) => {
      if (sc.expectedMidi < 0 || sc.status === StringStatus.NotHeard) return false;
      for (let h = 2; h <= c.overtoneHarmonics; ++h) if (Math.abs(sc.expectedMidi + 12 * Math.log2(h) - m) <= 0.4) return true;
      return false;
    });
    for (let m = c.lowestMidi; m <= c.highestMidi; ++m)
      if (!pcs.includes(m % 12) && !isOvertone(m)) {
        if (actOf(m) > r.strongestForeign[1]) r.strongestForeign = [m, actOf(m)];
        if (actOf(m) >= foreign) r.wrongNotes.push([m, actOf(m)]);
      }
    r.wrongNotes.sort((a, b) => b[1] - a[1]);
    r.correct = !r.missingPitchClasses.length && !r.wrongNotes.length;

    for (const pc of r.missingPitchClasses) r.messages.push(`Chord tone ${pcName(pc)} was not heard.`);
    for (const [m] of r.wrongNotes) r.messages.push(`Wrong note: ${midiName(m)} is not in ${shape.name}.`);
    for (const sc of r.strings)
      if (sc.status === StringStatus.NotHeard || sc.status === StringStatus.Weak)
        r.messages.push(`${sc.stringNumber}${ordinal(sc.stringNumber)} string (${midiName(sc.expectedMidi)}, fret ${sc.fret}) `
          + `${sc.status === StringStatus.Weak ? "is weak" : "was not heard"} - pressed firmly? muted by another finger?`);
    return r;
  }
}
