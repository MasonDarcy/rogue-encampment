// Streaming pitch analysis: a port of engine/src/PitchDetectors.cpp,
// engine/src/PitchAnalyzer.cpp and engine/include/gne/dsp/NoteStartDetector.h.
//
//   input -> 45 Hz high-pass -> sliding window -> level gate -> MPM (or YIN) -> frame
//
// NoteStartDetector is ported from Guitar Trainer's noteStarts() (js/rhythm.js),
// https://github.com/ivnvxd/guitar-trainer, MIT License,
// Copyright (c) 2026 Andrey Ivanov. See THIRD_PARTY_NOTICES.md.

import { RealFft, nextPowerOfTwo } from "./fft.js";

const f32 = Math.fround;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const SILENT_ENERGY = 1e-10;

function parabolicOffset(y0, y1, y2) {
  const den = y0 - 2 * y1 + y2;
  if (Math.abs(den) < 1e-12) return 0;
  return clamp(0.5 * (y0 - y2) / den, -1, 1);
}

export const defaultRange = () => ({ minHz: 60, maxHz: 1400 });

//------------------------------------------------------------------------------
export class YinDetector {
  constructor(threshold = 0.15) { this.threshold = f32(threshold); this.name = "YIN"; }

  prepare(sampleRate, windowSize, range) {
    this.fs = sampleRate;
    this.n = windowSize;
    this.tauMax = Math.min(Math.ceil(sampleRate / range.minHz) + 1, Math.floor(windowSize / 2));
    this.tauMin = Math.max(2, Math.floor(sampleRate / range.maxHz));
    this.w = windowSize - this.tauMax;
    const m = nextPowerOfTwo(this.n + this.w);
    this.fft = new RealFft(m);
    this.a = new Float32Array(m);
    this.b = new Float32Array(m);
    this.r = new Float32Array(m);
    this.Are = new Float32Array(m / 2 + 1); this.Aim = new Float32Array(m / 2 + 1);
    this.Bre = new Float32Array(m / 2 + 1); this.Bim = new Float32Array(m / 2 + 1);
    this.diff = new Float32Array(this.tauMax + 2);
    this.cmndf = new Float32Array(this.tauMax + 2).fill(1);
  }

  detect(x) {
    const out = { voiced: false, hz: 0, clarity: 0 };
    const { a, b, w, n, tauMax, tauMin, cmndf, diff } = this;
    a.fill(0); b.fill(0);
    for (let i = 0; i < w; ++i) a[i] = x[i];
    for (let i = 0; i < n; ++i) b[i] = x[i];
    this.fft.forward(a, this.Are, this.Aim);
    this.fft.forward(b, this.Bre, this.Bim);
    const { Are, Aim, Bre, Bim } = this;
    for (let k = 0; k < Are.length; ++k) {
      const ar = Are[k], ai = -Aim[k];
      const re = ar * Bre[k] - ai * Bim[k], im = ar * Bim[k] + ai * Bre[k];
      Are[k] = re; Aim[k] = im;
    }
    this.fft.inverse(Are, Aim, this.r);
    let e1 = 0;
    for (let j = 0; j < w; ++j) e1 += x[j] * x[j];
    if (e1 < SILENT_ENERGY) return out;
    let e2 = e1, runningSum = 0;
    diff[0] = 0; cmndf[0] = 1;
    for (let tau = 1; tau <= tauMax; ++tau) {
      e2 += x[tau + w - 1] * x[tau + w - 1] - x[tau - 1] * x[tau - 1];
      const d = Math.max(0, e1 + e2 - 2 * this.r[tau]);
      diff[tau] = d;
      runningSum += d;
      cmndf[tau] = runningSum > 0 ? d * tau / runningSum : 1;
    }
    let best = 0;
    for (let tau = tauMin; tau < tauMax; ++tau) {
      if (cmndf[tau] < this.threshold) {
        while (tau + 1 < tauMax && cmndf[tau + 1] < cmndf[tau]) ++tau;
        best = tau;
        break;
      }
    }
    if (best === 0) {
      best = tauMin;
      for (let tau = tauMin; tau < tauMax; ++tau) if (cmndf[tau] < cmndf[best]) best = tau;
      out.voiced = false;
    } else out.voiced = true;
    const shift = best > 0 && best + 1 <= tauMax ? parabolicOffset(cmndf[best - 1], cmndf[best], cmndf[best + 1]) : 0;
    out.hz = this.fs / (best + shift);
    out.clarity = clamp(f32(1 - cmndf[best]), 0, 1);
    return out;
  }
}

//------------------------------------------------------------------------------
export class MpmDetector {
  constructor(k = 0.93) { this.k = f32(k); this.name = "MPM"; }

  prepare(sampleRate, windowSize, range) {
    this.fs = sampleRate;
    this.n = windowSize;
    this.tauMax = Math.min(Math.ceil(sampleRate / range.minHz) + 1, Math.floor(windowSize / 2));
    this.tauMin = Math.max(2, Math.floor(sampleRate / range.maxHz));
    const m = nextPowerOfTwo(2 * this.n);
    this.fft = new RealFft(m);
    this.a = new Float32Array(m);
    this.r = new Float32Array(m);
    this.Are = new Float32Array(m / 2 + 1); this.Aim = new Float32Array(m / 2 + 1);
    this.nsdf = new Float32Array(this.tauMax + 2);
    this.peaks = [];
  }

  detect(x) {
    const out = { voiced: false, hz: 0, clarity: 0 };
    const { a, n, tauMax, tauMin, nsdf, Are, Aim, r } = this;
    a.fill(0);
    for (let i = 0; i < n; ++i) a[i] = x[i];
    this.fft.forward(a, Are, Aim);
    for (let k = 0; k < Are.length; ++k) { Are[k] = Are[k] * Are[k] + Aim[k] * Aim[k]; Aim[k] = 0; }
    this.fft.inverse(Are, Aim, r);

    let m = 0;
    for (let j = 0; j < n; ++j) m += x[j] * x[j];
    if (m < SILENT_ENERGY) return out;
    m *= 2;
    for (let tau = 0; tau <= tauMax; ++tau) {
      if (tau > 0) m -= x[tau - 1] * x[tau - 1] + x[n - tau] * x[n - tau];
      nsdf[tau] = m > SILENT_ENERGY ? 2 * r[tau] / m : 0;
    }

    const peaks = this.peaks;
    peaks.length = 0;
    let tau = 1;
    while (tau < tauMax && nsdf[tau] > 0) ++tau;
    let bestInLobe = 0, inLobe = false;
    for (; tau < tauMax; ++tau) {
      const positive = nsdf[tau] > 0;
      if (positive && !inLobe) { inLobe = true; bestInLobe = tau; }
      if (inLobe) {
        if (positive) { if (nsdf[tau] > nsdf[bestInLobe]) bestInLobe = tau; }
        else { if (bestInLobe >= tauMin) peaks.push(bestInLobe); inLobe = false; }
      }
    }
    if (inLobe && bestInLobe >= tauMin && bestInLobe + 1 < tauMax) peaks.push(bestInLobe);
    if (!peaks.length) return out;

    let highest = 0;
    for (const p of peaks) highest = Math.max(highest, nsdf[p]);
    let chosen = peaks[0];
    const limit = f32(this.k * highest);
    for (const p of peaks) if (nsdf[p] >= limit) { chosen = p; break; }
    const shift = parabolicOffset(nsdf[chosen - 1], nsdf[chosen], nsdf[chosen + 1]);
    out.hz = this.fs / (chosen + shift);
    out.clarity = clamp(nsdf[chosen], 0, 1);
    out.voiced = out.clarity >= 0.5;
    return out;
  }
}

//------------------------------------------------------------------------------
class Biquad {
  constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.z1 = 0; this.z2 = 0; }
  set(highPass, hz, q, fs) {
    const w = 2 * Math.PI * hz / fs, alpha = Math.sin(w) / (2 * q), c = Math.cos(w);
    const a0 = 1 + alpha, k = highPass ? 1 + c : 1 - c;
    this.b0 = k / 2 / a0;
    this.b1 = (highPass ? -k : k) / a0;
    this.b2 = this.b0;
    this.a1 = -2 * c / a0;
    this.a2 = (1 - alpha) / a0;
  }
  run(v) {
    const y = this.b0 * v + this.z1;
    this.z1 = this.b1 * v - this.a1 * y + this.z2;
    this.z2 = this.b2 * v - this.a2 * y;
    return y;
  }
}

class Riser {
  prepare(fs, hop, hold, rise, floor, cfg) {
    this.ring = new Float64Array(Math.ceil(hold * fs / hop) + 1);
    this.fade = Math.pow(0.5, hop / fs);
    this.rise = f32(rise);
    this.floor = f32(floor);
    this.c = cfg;
  }
  reset() {
    this.ring.fill(0);
    this.at = 0; this.turns = 0;
    this.peak = 0; this.recent = 0;
    this.noise = -1;
    this.limit = 1e30;
  }
  see(a) { if (a > this.peak) this.peak = a; }
  turn() {
    const ring = this.ring;
    ring[this.at] = this.peak;
    this.at = (this.at + 1) % ring.length;
    let held = 0;
    for (let i = 0; i < ring.length; ++i) if (ring[i] > held) held = ring[i];
    this.recent = Math.max(this.peak, this.recent * this.fade);
    if (++this.turns >= ring.length) this.noise = this.noise < 0 ? held : Math.min(this.noise * 1.00007, held);
    this.limit = this.noise < 0 ? 1e30
      : Math.max(this.rise * held, f32(this.c.noise) * this.noise, f32(this.c.share) * this.recent, this.floor);
    this.peak = 0;
  }
}

export const defaultNoteStartConfig = () => ({
  cutHz: 2000, brightHz: 700, rise: 1.3, riseBright: 1.8, noise: 4, share: 0.12, floor: 0.003,
  holdSec: 0.06, gapSec: 0.08, overrideRatio: 4, bodySec: 0.03, lowestHz: 60,
});

export class NoteStartDetector {
  prepare(sampleRate, c = defaultNoteStartConfig()) {
    this.cfg = c;
    this.fs = sampleRate;
    this.hop = Math.max(1, Math.round(sampleRate * 0.002));
    const qs = [0.5176, 0.7071, 1.9319];
    this.low = qs.map((q) => { const b = new Biquad(); b.set(false, c.cutHz, q, sampleRate); return b; });
    this.high = new Biquad();
    this.high.set(true, c.brightHz, 0.7071, sampleRate);
    this.all = new Riser();
    this.all.prepare(sampleRate, this.hop, Math.max(c.holdSec, 1 / c.lowestHz), c.rise, c.floor, c);
    this.bright = new Riser();
    this.bright.prepare(sampleRate, this.hop, c.holdSec, c.riseBright, f32(f32(c.floor) * 2 / 3), c);
    this.gap = Math.round(sampleRate * c.gapSec);
    this.body = Math.round(sampleRate * c.bodySec);
    this.overrideRatio = f32(c.overrideRatio);
    this.reset();
  }

  reset() {
    for (const f of this.low) f.z1 = f.z2 = 0;
    this.high.z1 = this.high.z2 = 0;
    this.all.reset();
    this.bright.reset();
    this.lastIn = 0; this.lastOut = 0;
    this.wait = 0; this.k = 0; this.bodyLeft = 0;
    this.startLevel = 0;
  }

  /** One sample in; true if a note starts at this sample. */
  process(x) {
    let v = x - this.lastIn + 0.995 * this.lastOut;
    this.lastIn = x;
    this.lastOut = v;
    v = this.low[0].run(v); v = this.low[1].run(v); v = this.low[2].run(v);
    const a = Math.abs(v), b = Math.abs(this.high.run(v));
    let start = false;
    if (this.bodyLeft > 0) {
      --this.bodyLeft;
      this.startLevel = Math.max(this.startLevel, a);
    }
    if (this.wait > 0) {
      --this.wait;
      if (this.bodyLeft === 0 && a > this.overrideRatio * this.startLevel && (a > this.all.limit || b > this.bright.limit)) {
        start = true; this.wait = this.gap; this.bodyLeft = this.body; this.startLevel = a;
      }
    } else if (a > this.all.limit || b > this.bright.limit) {
      start = true; this.wait = this.gap; this.bodyLeft = this.body; this.startLevel = a;
    }
    this.all.see(a);
    this.bright.see(b);
    if (++this.k >= this.hop) { this.k = 0; this.all.turn(); this.bright.turn(); }
    return start;
  }
}

//------------------------------------------------------------------------------
export const defaultPitchConfig = () => ({
  algorithm: "mpm", windowSec: 0.043, hopSec: 0.005, range: defaultRange(), highPassHz: 45,
  minLevelDb: -60, minClarity: 0.70, yinThreshold: 0.15, mpmK: 0.93, detectNoteStarts: true,
});

const toDb = (peak) => peak > 0 ? f32(20 * Math.log10(peak)) : -120;

export class PitchAnalyzer {
  prepare(sampleRate, config = {}) {
    const cfg = this.cfg = { ...defaultPitchConfig(), ...config };
    this.fs = sampleRate;
    this.n = Math.max(256, Math.round(cfg.windowSec * sampleRate));
    this.hop = Math.max(1, Math.round(cfg.hopSec * sampleRate));
    this.detector = cfg.algorithm === "yin" ? new YinDetector(cfg.yinThreshold) : new MpmDetector(cfg.mpmK);
    this.detector.prepare(sampleRate, this.n, cfg.range);
    this.starts = new NoteStartDetector();
    this.starts.prepare(sampleRate, { ...defaultNoteStartConfig(), lowestHz: cfg.range.minHz });
    this.ring = new Float32Array(this.n);
    this.work = new Float32Array(this.n);
    this.minLevelDb = f32(cfg.minLevelDb);
    this.minClarity = f32(cfg.minClarity);
    this.hpOn = cfg.highPassHz > 0;
    if (this.hpOn) {
      const w0 = 2 * Math.PI * cfg.highPassHz / sampleRate, q = 1 / Math.SQRT2;
      const alpha = Math.sin(w0) / (2 * q), cw = Math.cos(w0), a0 = 1 + alpha;
      this.b0 = (1 + cw) / 2 / a0; this.b1 = -(1 + cw) / a0; this.b2 = this.b0;
      this.a1 = -2 * cw / a0; this.a2 = (1 - alpha) / a0;
    }
    this.reset();
  }

  get windowSize() { return this.n; }
  get hopSize() { return this.hop; }
  get sampleRate() { return this.fs; }

  reset() {
    this.ring.fill(0);
    this.write = 0; this.sinceHop = 0; this.total = 0;
    this.hopPeak = 0;
    this.starts.reset();
    this.startInHop = false; this.startAt = 0;
    this.z1 = 0; this.z2 = 0;
  }

  /** Feeds x[from..from+count); calls onFrame(frame) for each completed hop. */
  process(x, onFrame, from = 0, count = x.length - from) {
    const n = this.n, ring = this.ring, detectStarts = this.cfg.detectNoteStarts;
    for (let i = from, end = from + count; i < end; ++i) {
      const s = x[i];
      if (detectStarts && this.starts.process(s) && !this.startInHop) { this.startInHop = true; this.startAt = this.total; }
      let y = s;
      if (this.hpOn) {
        const o = this.b0 * s + this.z1;
        this.z1 = this.b1 * s - this.a1 * o + this.z2;
        this.z2 = this.b2 * s - this.a2 * o;
        y = o;
      }
      ring[this.write] = y;
      const ay = Math.abs(ring[this.write]);
      if (ay > this.hopPeak) this.hopPeak = ay;
      this.write = (this.write + 1) % n;
      ++this.total;
      if (++this.sinceHop >= this.hop && this.total >= n) {
        this.sinceHop = 0;
        const frame = this.analyze();
        frame.hopPeakDb = toDb(this.hopPeak);
        this.hopPeak = 0;
        frame.noteStart = this.startInHop;
        frame.noteStartSec = this.startAt / this.fs;
        this.startInHop = false;
        onFrame(frame);
      }
    }
  }

  analyze() {
    const n = this.n, w = this.write, work = this.work, ring = this.ring;
    work.set(ring.subarray(w), 0);
    work.set(ring.subarray(0, w), n - w);
    const f = this.analyzeWindow(work);
    f.timeSec = this.total / this.fs;
    return f;
  }

  analyzeWindow(w) {
    const f = { timeSec: 0, voiced: false, hz: 0, clarity: 0, levelDb: -120, hopPeakDb: -120, noteStart: false, noteStartSec: 0 };
    let peak = 0;
    for (let i = 0; i < this.n; ++i) { const a = Math.abs(w[i]); if (a > peak) peak = a; }
    f.levelDb = toDb(peak);
    if (f.levelDb < this.minLevelDb) return f;
    const c = this.detector.detect(w);
    f.hz = c.hz;
    f.clarity = c.clarity;
    f.voiced = c.voiced && c.clarity >= this.minClarity && c.hz >= this.cfg.range.minHz && c.hz <= this.cfg.range.maxHz;
    return f;
  }
}
