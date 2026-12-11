// Take analysis (wait for a pluck, record it, judge the signal): a port of
// engine/src/TakeAnalyzer.cpp. Envelope-based on 5 ms frame peaks.

import { DEFAULT_CLIP, MIN_DB, linearToDb } from "./level.js";

const f32 = Math.fround;

export const defaultTakeConfig = () => ({
  frameSec: 0.005, preRollSec: 0.25, maxTakeSec: 4.0, waitTimeoutSec: 15.0,
  onsetAboveNoiseDb: 20, onsetMinDb: -50,
  minRingSec: 0.6, ringWindowDb: 30, endBelowPeakDb: 45, endHoldSec: 0.25,
  tooQuietPeakDb: -36, hotPeakDb: -3, minSnrDb: 30, reattackDb: 12,
  envelopeWindowSec: 0.030, reattackRefractorySec: 0.15,
  reanchorRiseDb: 12, reanchorAboveDb: 12, clipThreshold: DEFAULT_CLIP,
  armRiseDb: 0, armRiseWindowSec: 0.05,
});

export const TakeState = { Idle: "Idle", Waiting: "Waiting", Recording: "Recording", Finished: "Finished" };

/** Growable Float32 buffer with cheap push and front erase. */
class Samples {
  constructor(cap) { this.buf = new Float32Array(Math.max(16, cap)); this.length = 0; }
  push(v) {
    if (this.length === this.buf.length) { const b = new Float32Array(this.buf.length * 2); b.set(this.buf); this.buf = b; }
    this.buf[this.length++] = v;
  }
  eraseFront(k) { this.buf.copyWithin(0, k, this.length); this.length -= k; }
  view() { return this.buf.subarray(0, this.length); }
}

export class TakeAnalyzer {
  constructor(config = {}) { this.cfg = { ...defaultTakeConfig(), ...config }; this.st = TakeState.Idle; }

  get config() { return this.cfg; }
  state() { return this.st; }
  cancel() { this.st = TakeState.Idle; }
  samples() { return this.take.view(); }
  result() { return this.res; }
  secondsWaiting() { return this.waited / this.fs; }
  secondsRecorded() { return this.take.length > this.onsetIndex ? (this.take.length - this.onsetIndex) / this.fs : 0; }

  start(sampleRate, noiseFloorDb) {
    const c = this.cfg;
    this.fs = sampleRate;
    this.frameLen = Math.max(1, Math.floor(c.frameSec * sampleRate));
    this.noiseFloorDb = f32(noiseFloorDb);
    this.framePeak = 0; this.frameFill = 0; this.prevFrameDb = MIN_DB;
    this.preRoll = new Float32Array(Math.max(this.frameLen, Math.floor(c.preRollSec * sampleRate)));
    this.preRollWrite = 0; this.preRollCount = 0; this.waited = 0;
    this.take = new Samples(this.preRoll.length + Math.floor((c.maxTakeSec + 0.5) * sampleRate));
    this.onsetIndex = 0; this.framesSinceOnset = 0; this.lastRingFrame = 0; this.decayedFrames = 0; this.lastReattackFrame = 0;
    this.envFrames = Math.max(1, Math.round(c.envelopeWindowSec / c.frameSec));
    this.envHistory = new Float32Array(2 * this.envFrames).fill(MIN_DB);
    this.envWrite = 0; this.envCount = 0;
    this.takePeakDb = MIN_DB;
    this.peakBeforeWindowDb = MIN_DB;
    this.waitHistory = new Float32Array(Math.max(1, Math.round(c.armRiseWindowSec / c.frameSec))).fill(MIN_DB);
    this.waitWrite = 0; this.waitCount = 0;
    this.res = { noteDetected: false, timedOut: false, onsetSec: 0, peakDb: MIN_DB, noiseFloorDb: MIN_DB, snrDb: 0, ringSec: 0,
                 clippedSamples: 0, reattacks: 0, precursorSec: 0, verdict: "FAIL", failures: [], warnings: [] };
    this.st = TakeState.Waiting;
  }

  process(x, from = 0, n = x.length - from) {
    for (let i = from, end = from + n; i < end; ++i) {
      if (this.st !== TakeState.Waiting && this.st !== TakeState.Recording) return;
      const s = x[i];
      if (this.st === TakeState.Waiting) {
        this.preRoll[this.preRollWrite] = s;
        this.preRollWrite = (this.preRollWrite + 1) % this.preRoll.length;
        this.preRollCount = Math.min(this.preRollCount + 1, this.preRoll.length);
        ++this.waited;
      } else this.take.push(s);
      const a = Math.abs(s);
      if (a > this.framePeak) this.framePeak = a;
      if (++this.frameFill >= this.frameLen) this.onFrameComplete();
      if (this.st === TakeState.Waiting && this.secondsWaiting() >= this.cfg.waitTimeoutSec) this.finish(true);
    }
  }

  envAt(framesAgo) {
    let m = MIN_DB;
    const h = this.envHistory, L = h.length;
    for (let k = 0; k < this.envFrames; ++k) {
      const age = framesAgo + k;
      if (age >= this.envCount || age >= L) break;
      m = Math.max(m, h[(this.envWrite + L - 1 - age) % L]);
    }
    return m;
  }

  onFrameComplete() {
    const c = this.cfg;
    const frameDb = linearToDb(this.framePeak);
    this.framePeak = 0;
    this.frameFill = 0;

    if (this.st === TakeState.Waiting) {
      const threshold = Math.max(f32(this.noiseFloorDb + c.onsetAboveNoiseDb), c.onsetMinDb);
      let rose = true;
      if (c.armRiseDb > 0) {
        const wh = this.waitHistory;
        let before = 1e9;
        if (this.waitCount >= wh.length) { before = -Infinity; for (const v of wh) before = Math.max(before, v); }
        rose = frameDb >= f32(before + c.armRiseDb);
        wh[this.waitWrite] = frameDb;
        this.waitWrite = (this.waitWrite + 1) % wh.length;
        this.waitCount = Math.min(this.waitCount + 1, wh.length);
      }
      if (frameDb >= threshold && rose) {
        const pr = this.preRoll, L = pr.length;
        const start = (this.preRollWrite + L - this.preRollCount) % L;
        for (let k = 0; k < this.preRollCount; ++k) this.take.push(pr[(start + k) % L]);
        this.onsetIndex = this.take.length >= this.frameLen ? this.take.length - this.frameLen : 0;
        this.st = TakeState.Recording;
        this.takePeakDb = frameDb;
        this.peakBeforeWindowDb = frameDb;
        this.framesSinceOnset = 0;
        this.lastRingFrame = 0;
      }
      this.prevFrameDb = frameDb;
      return;
    }

    ++this.framesSinceOnset;
    this.takePeakDb = Math.max(this.takePeakDb, frameDb);
    const h = this.envHistory, L = h.length;
    h[this.envWrite] = frameDb;
    this.envWrite = (this.envWrite + 1) % L;
    ++this.envCount;
    const env = this.envAt(0);
    const envBefore = this.envAt(this.envFrames);
    if (this.envCount > this.envFrames)
      this.peakBeforeWindowDb = Math.max(this.peakBeforeWindowDb, h[(this.envWrite + L - 1 - this.envFrames) % L]);

    const sinceOnsetSec = this.framesSinceOnset * c.frameSec;
    const settled = sinceOnsetSec > 0.08 && this.envCount > 2 * this.envFrames;
    const rise = f32(env - envBefore);
    const sharpRise = settled && rise >= c.reattackDb;
    const anchorRise = settled && rise >= c.reanchorRiseDb;

    if (anchorRise && env >= f32(this.peakBeforeWindowDb + c.reanchorAboveDb)) {
      const windowLen = this.envFrames * this.frameLen;
      const newOnset = this.take.length >= windowLen ? this.take.length - windowLen : 0;
      const preRollLen = this.preRoll.length;
      const keepFrom = newOnset > preRollLen ? newOnset - preRollLen : 0;
      this.res.precursorSec += (newOnset - Math.min(newOnset, this.onsetIndex)) / this.fs;
      this.take.eraseFront(keepFrom);
      this.onsetIndex = newOnset - keepFrom;
      this.framesSinceOnset = this.envFrames;
      this.takePeakDb = env;
      this.peakBeforeWindowDb = env;
      this.lastRingFrame = this.framesSinceOnset;
      this.decayedFrames = 0;
      this.lastReattackFrame = 0;
      this.res.reattacks = 0;
      this.prevFrameDb = frameDb;
      return;
    }

    if (env >= f32(this.takePeakDb - c.ringWindowDb)) this.lastRingFrame = this.framesSinceOnset;
    const sinceReattackSec = (this.framesSinceOnset - this.lastReattackFrame) * c.frameSec;
    if (sharpRise && env >= f32(this.takePeakDb - 20)
        && (this.lastReattackFrame === 0 || sinceReattackSec >= c.reattackRefractorySec)) {
      ++this.res.reattacks;
      this.lastReattackFrame = this.framesSinceOnset;
    }
    this.prevFrameDb = frameDb;
    const decayed = env < f32(this.takePeakDb - c.endBelowPeakDb) || env < f32(this.noiseFloorDb + 6);
    this.decayedFrames = decayed ? this.decayedFrames + 1 : 0;
    if (sinceOnsetSec >= c.maxTakeSec || this.decayedFrames * c.frameSec >= c.endHoldSec) this.finish(false);
  }

  finish(timedOut) {
    const c = this.cfg, r = this.res;
    this.st = TakeState.Finished;
    r.timedOut = timedOut;
    r.noteDetected = !timedOut;
    r.noiseFloorDb = this.noiseFloorDb;
    if (timedOut) {
      r.verdict = "FAIL";
      r.failures.push(`No note detected within ${c.waitTimeoutSec.toFixed(0)} s. Check the cable, the selected input channel and the INST switch, or play a little harder.`);
      return;
    }
    let peak = 0;
    const t = this.take.view();
    for (let i = 0; i < t.length; ++i) {
      const a = Math.abs(t[i]);
      if (a > peak) peak = a;
      if (a >= c.clipThreshold) ++r.clippedSamples;
    }
    r.peakDb = linearToDb(peak);
    r.snrDb = f32(r.peakDb - this.noiseFloorDb);
    r.onsetSec = this.onsetIndex / this.fs;
    r.ringSec = this.lastRingFrame * c.frameSec;
    if (r.clippedSamples > 0)
      r.failures.push(`Clipping: ${r.clippedSamples} samples hit full scale. Turn the GAIN knob on the interface down - software gain cannot undo this.`);
    if (r.peakDb < c.tooQuietPeakDb)
      r.failures.push(`Too quiet: peak ${r.peakDb.toFixed(1)} dBFS. Turn the interface GAIN up so pick attacks reach about -18 to -6 dBFS.`);
    if (r.peakDb > c.hotPeakDb && r.clippedSamples === 0)
      r.warnings.push(`Very hot: peak ${r.peakDb.toFixed(1)} dBFS, close to clipping. Consider a little less GAIN.`);
    if (r.snrDb < c.minSnrDb)
      r.warnings.push(`Low signal-to-noise: ${r.snrDb.toFixed(0)} dB above the noise floor (want ${c.minSnrDb.toFixed(0)}+).`);
    if (r.ringSec < c.minRingSec)
      r.warnings.push(`The note died away after ${r.ringSec.toFixed(2)} s. Let it ring for at least ${c.minRingSec.toFixed(1)} s (don't mute it).`);
    if (r.reattacks > 0)
      r.warnings.push(`${r.reattacks} extra attack(s) detected. Play the note once and keep other strings quiet.`);
    r.verdict = r.failures.length ? "FAIL" : r.warnings.length ? "WARNING" : "PASS";
  }
}
