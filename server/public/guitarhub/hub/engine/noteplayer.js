// NoteSchedule (one track's notes in timeline seconds, ties joined) and
// PluckSynth (Karplus-Strong plucked strings): a port of engine/src/NotePlayer.cpp.
// PluckSynth allocates in prepare() only.

import { Tech, openMidi } from "./song.js";

const f32 = Math.fround;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const llround = (v) => Math.sign(v) * Math.round(Math.abs(v));

function harmonicInterval(fret) {
  switch (fret) {
    case 12: return 12;
    case 7: case 19: return 19;
    case 5: case 24: return 24;
    case 4: case 9: case 16: return 28;
    default: return fret;
  }
}

export class NoteSchedule {
  constructor(song, trackIndex, tl) {
    this.notes = [];
    if (!song || trackIndex < 0 || trackIndex >= song.tracks.length) return;
    const t = song.tracks[trackIndex];
    const last = new Array(16).fill(-1), legato = new Array(16).fill(false);
    for (let p = 0; p < tl.measures.length; ++p) {
      const m = tl.measures[p];
      let lo = 0, hi = t.beats.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (t.beats[mid].tick < m.songTick) lo = mid + 1; else hi = mid; }
      for (let k = lo; k < t.beats.length && t.beats[k].tick < m.songTick + m.length; ++k) {
        const b = t.beats[k];
        const at = tl.secondsInMeasure(p, b.tick), end = tl.secondsInMeasure(p, b.tick + b.duration);
        for (const n of b.notes) {
          const si = n.string;
          if (n.string < 1 || si >= last.length) continue;
          const dead = (n.techniques & Tech.Dead) !== 0;
          if (n.tie && last[si] >= 0 && Math.abs(this.notes[last[si]].end - at) < 0.02) { this.notes[last[si]].end = end; continue; }
          this.notes.push({
            sec: at, end: Math.max(end, at + 0.02),
            midi: f32((n.techniques & Tech.Harmonic) !== 0 ? openMidi(t, n.string) + t.capo + harmonicInterval(n.fret) : n.midi),
            string: n.string, techniques: n.techniques,
            velocity: f32((n.techniques & Tech.Ghost) !== 0 ? 0.45 : legato[si] ? 0.7 : 1),
          });
          legato[si] = !dead && (n.techniques & Tech.HammerPull) !== 0;
          last[si] = this.notes.length - 1;
        }
      }
    }
  }

  firstAtOrAfter(sec) {
    const ns = this.notes;
    let lo = 0, hi = ns.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (ns[mid].sec < sec - 1e-9) lo = mid + 1; else hi = mid; }
    return lo;
  }
}

const VOICES = 48, MAX_DELAY = 8192;

function newVoice(v = {}) {
  return Object.assign(v, { on: false, lane: 0, string: 0, start: 0, releaseAt: -1, releasing: false, endSec: 0, letRing: false,
    len: 1, pos: 0, lp: 0, damp: 0.5, loopGain: 0.99, apA: 0, apX: 0, apY: 0, amp: 1, env: 1, age: 0 });
}

export class PluckSynth {
  constructor() { this.lines = null; this.voices = Array.from({ length: VOICES }, () => newVoice()); this.rng = 0x9E3779B9; }

  prepare() {
    this.lines = new Float32Array(VOICES * MAX_DELAY);
    for (const v of this.voices) newVoice(v);
  }

  active() { return this.voices.some((v) => v.on); }

  releaseAll(offset = 0) {
    for (const v of this.voices) if (v.on && !v.releasing && v.releaseAt < 0) v.releaseAt = Math.max(0, offset);
  }

  pluck(v, index, note, fs) {
    const dead = (note.techniques & Tech.Dead) !== 0, mute = (note.techniques & Tech.PalmMute) !== 0;
    const f = 440 * Math.pow(2, (note.midi - 69) / 12);
    const line = this.lines.subarray(index * MAX_DELAY, (index + 1) * MAX_DELAY);
    const damp = dead ? 0.5 : mute ? 0.5 : 0.28;
    const t60 = dead ? 0.05 : mute ? 0.35 : clamp(5.5 * Math.pow(110 / f, 0.45), 1.2, 7.0);
    const w = 2 * Math.PI * f / fs;
    const lpDelay = Math.atan2(damp * Math.sin(w), (1 - damp) + damp * Math.cos(w)) / w;
    const total = clamp(fs / f - lpDelay, 4, MAX_DELAY - 2);
    const len = Math.floor(total - 0.5);
    const d = total - len;
    const ap = Math.sin((1 - d) * w * 0.5) / Math.sin((1 + d) * w * 0.5);
    const lpGain = Math.sqrt((1 - damp) * (1 - damp) + damp * damp + 2 * damp * (1 - damp) * Math.cos(w));
    const age = v.age;
    newVoice(v);
    v.age = age;
    v.on = true;
    v.string = note.string;
    v.len = len;
    v.damp = f32(damp);
    v.loopGain = Math.min(f32(Math.min(0.99995, Math.pow(10, -3 / (f * t60)) / lpGain)), f32(0.9999));
    v.apA = f32(ap);
    v.endSec = note.end;
    v.letRing = (note.techniques & Tech.LetRing) !== 0;

    let prev = 0, mean = 0;
    const soft = f32(dead ? 0.35 : mute ? 0.75 : 0.45);
    for (let i = 0; i < len; ++i) {
      this.rng = (Math.imul(this.rng, 1664525) + 1013904223) >>> 0;
      const white = f32((this.rng | 0) / 2147483648);
      prev = f32(f32(soft * prev) + f32(f32(1 - soft) * white));
      line[i] = prev;
    }
    const pick = Math.max(1, Math.trunc(len * 0.18));
    for (let i = len - 1; i >= pick; --i) line[i] -= f32(0.8) * line[i - pick];
    for (let i = 0; i < len; ++i) mean = f32(mean + line[i]);
    mean = f32(mean / len);
    let energy = 0;
    for (let i = 0; i < len; ++i) { line[i] -= mean; energy = f32(energy + f32(line[i] * line[i])); }
    const rms = f32(Math.sqrt(energy / len));
    const target = f32(f32(dead ? 0.07 : mute ? 0.16 : 0.14) * note.velocity);
    v.amp = rms > 1e-6 ? f32(target / rms) : 0;
  }

  schedule(s, lane, seg, speed, fs) {
    if (!this.lines) return;
    const notes = s.notes;
    for (let i = s.firstAtOrAfter(seg.from); i < notes.length && notes[i].sec < seg.to - 1e-9; ++i) {
      const n = notes[i];
      this.strike(n, lane, seg.offset + clamp(llround((n.sec - seg.from) / speed * fs), 0, Math.max(0, seg.length - 1)), fs);
    }
  }

  strike(n, lane, offset, fs) {
    if (!this.lines) return;
    let pickVoice = -1, oldest = 0;
    for (let k = 0; k < VOICES; ++k) {
      const v = this.voices[k];
      if (!v.on) { if (pickVoice < 0) pickVoice = k; continue; }
      if (v.lane === lane && v.string === n.string && !v.releasing && v.releaseAt < 0) v.releaseAt = offset;
      if (v.age > this.voices[oldest].age) oldest = k;
    }
    if (pickVoice < 0) pickVoice = oldest;
    const v = this.voices[pickVoice];
    this.pluck(v, pickVoice, n, fs);
    v.lane = lane;
    v.start = Math.max(0, offset);
    v.age = 0;
  }

  /** Adds all voices into out[0, n); segments give the note-offs. */
  renderAdd(out, n, fs, speed, segs, numSegs, gain) {
    const releaseMul = f32(Math.exp(-1 / (0.018 * fs)));
    for (let k = 0; k < VOICES; ++k) {
      const v = this.voices[k];
      if (!v.on) continue;
      if (!v.letRing && !v.releasing && v.releaseAt < 0)
        for (let s = 0; s < numSegs; ++s)
          if (v.endSec > segs[s].from && v.endSec <= segs[s].to) {
            const at = segs[s].offset + llround((v.endSec - segs[s].from) / speed * fs);
            if (at > v.start) { v.releaseAt = Math.min(at, n); break; }
          }
      const line = this.lines, base = k * MAX_DELAY;
      let { pos, lp: vlp, apX, apY, env } = v;
      const { damp, apA, loopGain, len, amp } = v;
      for (let i = v.start; i < n; ++i) {
        if (v.releaseAt >= 0 && i >= v.releaseAt) { v.releasing = true; v.releaseAt = -1; }
        const x = line[base + pos];
        const lp = f32(f32((1 - damp) * x) + f32(damp * vlp));
        vlp = x;
        const y = f32(f32(apA * lp) + apX - f32(apA * apY));
        apX = lp;
        apY = y;
        line[base + pos] = y * loopGain;
        if (++pos >= len) pos = 0;
        if (v.releasing) env = f32(env * releaseMul);
        out[i] += x * amp * env * gain;
      }
      v.pos = pos; v.lp = vlp; v.apX = apX; v.apY = apY; v.env = env;
      v.age += n - v.start;
      v.start = 0;
      if (v.releaseAt >= n) v.releaseAt = 0;
      if (v.env < 0.001 || v.age > Math.trunc(12 * fs)) v.on = false;
    }
  }
}
