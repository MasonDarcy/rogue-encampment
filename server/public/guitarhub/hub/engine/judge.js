// Judge: compares the guitar with the notes that are due (hit / early / late /
// wrong / missed), and the calibration's round-trip estimate. A port of
// engine/src/Judge.cpp; see engine/include/gne/play/Judge.h for the design notes.

import { ChordChecker, defaultChordCheckConfig } from "./chord.js";
import { midiToHz } from "./notemath.js";
import { PitchAnalyzer } from "./pitch.js";
import { Tech } from "./song.js";
import { NoteTracker } from "./tracker.js";

export const Verdict = { Hit: "hit", Early: "early", Late: "late", Wrong: "wrong", Missed: "missed" };
export const ATTACK_DELAY_SEC = 0.028;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const f32 = Math.fround;

export const defaultJudgeConfig = () => ({ goodSec: 0.06, windowSec: 0.15, chordWindowSec: 0.3, roundTripSec: 0, a4Hz: 440 });

/** Input history (stream samples), with cheap appends and front drops. */
class History {
  constructor() { this.buf = new Float32Array(0); this.length = 0; }
  clear() { this.length = 0; }
  append(x, from, n) {
    if (this.length + n > this.buf.length) {
      const b = new Float32Array(Math.max(this.buf.length * 2, this.length + n, 1 << 16));
      b.set(this.buf.subarray(0, this.length));
      this.buf = b;
    }
    this.buf.set(x.subarray(from, from + n), this.length);
    this.length += n;
  }
  drop(k) { this.buf.copyWithin(0, k, this.length); this.length -= k; }
  at(i) { return this.buf[i]; }
  view(from = 0) { return this.buf.subarray(from, this.length); }
}

export class Judge {
  constructor() {
    this.cfg = defaultJudgeConfig();
    this.fs = 0;
    this.events = [];
    this.pending = [];
    this.hist = new History();
    this.histStart = 0;
    this.haveStream = false;
    this.trackerBase = 0;
    this.analyzer = new PitchAnalyzer();
    this.tracker = new NoteTracker();
    this.heard = [];
    this.startsList = [];
  }

  get config() { return this.cfg; }
  starts() { return this.startsList; }
  clearPending() { this.pending = []; }

  prepare(sampleRate) {
    this.fs = sampleRate;
    this.analyzer.prepare(sampleRate);
    this.tracker.reset(this.analyzer.cfg.hopSec);
    this.hist.clear();
    this.heard = [];
    this.startsList = [];
    this.pending = [];
    this.haveStream = false;
  }

  setPart(part) {
    this.events = [];
    this.pending = [];
    for (const n of part.notes) {
      if (!this.events.length || n.sec - this.events[this.events.length - 1].sec > 0.002) this.events.push({ sec: n.sec, midis: [], tech: 0 });
      const e = this.events[this.events.length - 1];
      e.tech |= n.techniques;
      const m = Math.round(n.midi);
      if ((n.techniques & Tech.Dead) === 0 && !e.midis.includes(m)) e.midis.push(m);
    }
  }

  /** A segment played; blockStream = stream sample of the block's first sample. */
  played(seg, blockStream, speed) {
    const ev = this.events;
    if (!ev.length || this.fs <= 0) return;
    let lo = 0, hi = ev.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (ev[mid].sec < seg.from - 1e-9) lo = mid + 1; else hi = mid; }
    for (let i = lo; i < ev.length && ev[i].sec < seg.to - 1e-9; ++i) {
      this.pending.push({
        event: i,
        at: (blockStream + seg.offset) / this.fs + (ev[i].sec - seg.from) / speed + this.cfg.roundTripSec,
        gapPrev: i > 0 ? (ev[i].sec - ev[i - 1].sec) / speed : 1e9,
        gapNext: i + 1 < ev.length ? (ev[i + 1].sec - ev[i].sec) / speed : 1e9,
      });
    }
  }

  timing(offset) { return Math.abs(offset) <= this.cfg.goodSec ? Verdict.Hit : offset < 0 ? Verdict.Early : Verdict.Late; }

  collectNotes() {
    const base = this.trackerBase / this.fs, heard = this.heard;
    const note = (midi, start) => {
      if (midi < 0) return;
      const at = base + start;
      for (let k = heard.length - 1; k >= 0 && heard[k].at > at - 1; --k)
        if (Math.abs(heard[k].at - at) < 0.004) { if (!heard[k].used) heard[k].midi = midi; return; }
      heard.push({ midi, at, used: false });
    };
    const h = this.tracker.history;
    for (let i = h.length > 6 ? h.length - 6 : 0; i < h.length; ++i) note(h[i].midi, h[i].startSec);
    const s = this.tracker.snapshot;
    note(s.midi, s.noteStartSec);
    heard.sort((a, b) => a.at - b.at);
    while (heard.length > 128) heard.shift();
  }

  /** Input audio x[from, from+n) starting at stream sample `stream`; appends verdicts to out. */
  audio(x, stream, out, from = 0, n = x.length - from) {
    if (this.fs <= 0 || n === 0) return;
    if (!this.haveStream || stream !== this.histStart + this.hist.length) {
      this.prepare(this.fs);
      this.haveStream = true;
      this.histStart = this.trackerBase = stream;
    }
    this.hist.append(x, from, n);
    if (this.hist.length > Math.trunc(6 * this.fs)) {
      const drop = this.hist.length - Math.trunc(3 * this.fs);
      this.hist.drop(drop);
      this.histStart += drop;
    }
    this.tracker.cfg.a4Hz = this.cfg.a4Hz;
    this.analyzer.process(x, (f) => {
      this.tracker.update(f);
      if (f.noteStart) {
        this.startsList.push(this.trackerBase / this.fs + f.noteStartSec);
        if (this.startsList.length > 256) this.startsList.shift();
      }
    }, from, n);
    this.collectNotes();

    const now = (this.histStart + this.hist.length) / this.fs;
    for (let k = 0; k < this.pending.length;) {
      const p = this.pending[k], e = this.events[p.event];
      const j = { sec: e.sec, verdict: Verdict.Missed, offsetMs: 0, heardMidi: -1, heard: 0, expected: e.midis.length };
      let done = false;
      if (e.midis.length > 1) {
        const need = this.cfg.windowSec + 0.08 + clamp(p.gapNext - 0.1, 0.15, this.cfg.chordWindowSec) + 0.02;
        if (now >= p.at + need) done = this.judgeChord(p, j);
      } else done = this.judgeSingle(p, now >= p.at + Math.min(this.cfg.windowSec, Math.max(0.05, 0.6 * p.gapNext)) + 0.11, j);
      if (!done) { ++k; continue; }
      out.push(j);
      this.pending.splice(k, 1);
    }
  }

  nearestStart(at, before, after) {
    let best = -1;
    for (const s of this.startsList)
      if (s >= at - before && s <= at + after && (best < 0 || Math.abs(s - at) < Math.abs(best - at))) best = s;
    return best;
  }

  judgeSingle(p, final, j) {
    const e = this.events[p.event], c = this.cfg;
    const before = Math.min(c.windowSec, Math.max(0.05, 0.6 * p.gapPrev));
    const after = Math.min(c.windowSec, Math.max(0.05, 0.6 * p.gapNext));
    if (!e.midis.length) {
      const s = this.nearestStart(p.at, before, after);
      if (s < 0 && !final) return false;
      j.verdict = s >= 0 ? this.timing(s - p.at) : Verdict.Missed;
      j.offsetMs = s >= 0 ? (s - p.at) * 1000 : 0;
      return true;
    }
    const want = e.midis[0];
    const bendUp = (e.tech & Tech.Bend) !== 0 ? 3 : 0;
    const harmonic = (e.tech & Tech.Harmonic) !== 0;
    let match = null, other = null;
    for (const h of this.heard) {
      if (h.used || h.at < p.at - before || h.at > p.at + after) continue;
      const ok = (h.midi >= want && h.midi <= want + bendUp) || (harmonic && (h.midi - want) % 12 === 0);
      if (ok) { if (!match || Math.abs(h.at - p.at) < Math.abs(match.at - p.at)) match = h; }
      else if (!other || Math.abs(h.at - p.at) < Math.abs(other.at - p.at)) other = h;
    }
    if (match) {
      if (!final && match.at < p.at - c.goodSec) return false;
      match.used = true;
      j.verdict = this.timing(match.at - p.at);
      j.offsetMs = (match.at - p.at) * 1000;
      j.heard = 1;
      return true;
    }
    if (!final) return false;
    if (other) {
      const belongs = (ev, gap) => ev < this.events.length && gap < 1e8 && this.events[ev].midis.includes(other.midi);
      const prev = p.event > 0 && belongs(p.event - 1, p.gapPrev) && other.at < p.at;
      const next = belongs(p.event + 1, p.gapNext) && other.at > p.at;
      if (!prev && !next) {
        other.used = true;
        j.verdict = Verdict.Wrong;
        j.heardMidi = other.midi;
        return true;
      }
    }
    const rise = this.harmonicRise(want, p.at, before, after);
    if (rise >= 0) {
      j.verdict = this.timing(rise - p.at);
      j.offsetMs = (rise - p.at) * 1000;
      j.heard = 1;
      return true;
    }
    j.verdict = Verdict.Missed;
    return true;
  }

  /** Hann-windowed magnitude at hz over [from, from + len) stream seconds. */
  level(hz, from, len) {
    const fs = this.fs;
    const a = Math.round(from * fs) - this.histStart;
    const n = Math.trunc(len * fs);
    if (a < 0 || a + n > this.hist.length || n < 16) return 0;
    const w = 2 * Math.PI * hz / fs, buf = this.hist.buf;
    let re = 0, im = 0, cr = 1, ci = 0;
    const sr = Math.cos(w), si = Math.sin(w);
    for (let i = 0; i < n; ++i) {
      const v = buf[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));
      re += v * cr;
      im -= v * ci;
      const t = cr * sr - ci * si;
      ci = cr * si + ci * sr;
      cr = t;
    }
    return 2 * Math.hypot(re, im) / n;
  }

  harmonicRise(midi, at, before, after) {
    const s = this.nearestStart(at, before, after);
    if (s < 0) return -1;
    const fs = this.fs, a4 = this.cfg.a4Hz;
    const f = midiToHz(midi, a4);
    const len = clamp(6 / f, 0.03, 0.07);
    let rose = 0;
    for (let h = 1; h <= 5; ++h) {
      if (f * h > fs * 0.4) break;
      const was = this.level(f * h, s - len - 0.005, len), is = this.level(f * h, s + 0.008, len);
      if (is > 0.0006 && is > 2 * was) ++rose;
    }
    if (rose < 3) return -1;
    const fit = (m) => {
      let sum = 0;
      const g = midiToHz(m, a4);
      for (let h = 1; h <= 10; ++h) if (g * h < Math.min(6000, fs * 0.4)) sum += this.level(g * h, s + 0.008, len);
      return sum;
    };
    const here = fit(midi);
    return here > 1.1 * fit(midi - 1) && here > 1.1 * fit(midi + 1) ? s : -1;
  }

  judgeChord(p, j) {
    const e = this.events[p.event], c = this.cfg;
    const before = Math.min(c.windowSec, Math.max(0.05, 0.6 * p.gapPrev));
    const after = Math.min(c.windowSec, Math.max(0.05, 0.6 * p.gapNext));
    const s = this.nearestStart(p.at, before, after);
    if (s < 0) { j.verdict = Verdict.Missed; return true; }
    const cc = { ...defaultChordCheckConfig(), a4Hz: c.a4Hz, windowSec: clamp(p.gapNext - 0.1, 0.15, c.chordWindowSec) };
    const a = Math.round((s - 0.1) * this.fs) - this.histStart;
    if (a < 0) { j.verdict = Verdict.Missed; return true; }
    const act = this.checker(cc).activations(this.hist.view(a), this.fs, 0.1);
    const actOf = (m) => { const i = m - cc.lowestMidi; return i >= 0 && i < act.length ? act[i] : 0; };
    const present = f32(cc.presentRatio), weak = f32(cc.stringWeakRatio), foreignRatio = f32(cc.foreignRatio);
    let checkable = 0, heard = 0;
    for (const m of e.midis) {
      const isPresent = actOf(m) >= present;
      const covered = !isPresent && e.midis.some((lower) => { const d = m - lower; return (d === 12 || d === 19 || d === 24 || d === 31) && actOf(lower) >= present; });
      if (covered || m < cc.lowestMidi || m > cc.highestMidi) continue;
      ++checkable;
      heard += isPresent ? 1 : 0;
    }
    let foreign = 0, foreignMidi = -1;
    for (let m = cc.lowestMidi; m <= cc.highestMidi; ++m) {
      const mine = e.midis.some((x) => {
        if (x % 12 === m % 12) return true;
        for (let h = 2; h <= cc.overtoneHarmonics; ++h)
          if (actOf(x) >= weak && Math.abs(x + 12 * Math.log2(h) - m) <= 0.4) return true;
        return false;
      });
      if (!mine && actOf(m) > foreign) { foreign = actOf(m); foreignMidi = m; }
    }
    j.heard = heard;
    j.expected = checkable;
    const brief = cc.windowSec < 0.25;
    const enough = checkable === 0 || heard * 10 >= checkable * (brief ? 5 : 7);
    if (enough && (brief || foreign < foreignRatio)) {
      j.verdict = this.timing(s - p.at);
      j.offsetMs = (s - p.at) * 1000;
    } else {
      j.verdict = Verdict.Wrong;
      j.heardMidi = foreign >= foreignRatio ? foreignMidi : -1;
    }
    return true;
  }

  /** One checker per window length (the FFT and templates are cached inside). */
  checker(cc) {
    this.checkers ??= new Map();
    let ch = this.checkers.get(cc.windowSec);
    if (!ch || ch.cfg.a4Hz !== cc.a4Hz) { ch = new ChordChecker(cc); this.checkers.set(cc.windowSec, ch); }
    return ch;
  }
}

/** Round trip from a calibration: clicks (stream seconds sent) and pick attacks. */
export function estimateRoundTrip(clicks, starts) {
  const d = [], perClick = [];
  for (const c of clicks) {
    let best = 1e9;
    for (const s of starts) if (s - c > -0.15 && s - c < 0.35 && Math.abs(s - c) < Math.abs(best)) best = s - c;
    if (best < 1e8) d.push(best * 1000);
    perClick.push(best < 1e8 ? best * 1000 : NaN);
  }
  const e = { used: d.length, medianMs: 0, spreadMs: 0, offsetsMs: perClick };
  if (!d.length) return e;
  const median = (v) => { const s = v.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[n >> 1] : 0.5 * (s[n / 2 - 1] + s[n / 2]); };
  e.medianMs = median(d);
  e.spreadMs = median(d.map((x) => Math.abs(x - e.medianMs)));
  return e;
}
