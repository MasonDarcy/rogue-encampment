// Input level measurement: a port of engine/src/LevelMeter.cpp.

const f32 = Math.fround;
export const MIN_DB = -120;
export const DEFAULT_CLIP = f32(0.9995);

export const linearToDb = (lin) => lin > f32(1e-6) ? f32(20 * Math.log10(lin)) : MIN_DB;
export const dbToLinear = (db) => f32(Math.pow(10, db / 20));

export function measureBlock(x, from = 0, n = x.length - from, clip = DEFAULT_CLIP) {
  const s = { peak: 0, sumSquares: 0, numSamples: n, clippedSamples: 0 };
  for (let i = from, end = from + n; i < end; ++i) {
    const v = x[i], a = Math.abs(v);
    if (a > s.peak) s.peak = a;
    s.sumSquares += v * v;
    if (a >= clip) ++s.clippedSamples;
  }
  return s;
}

export const defaultLevelMeterConfig = () => ({
  peakDecayDbPerSec: 26, peakHoldSec: 2, rmsTimeConstSec: 0.3, clipHoldSec: 2,
  noSignalBelowDb: -60, tooWeakBelowDb: -32, hotAboveDb: -3,
});

export class LevelMeter {
  constructor(config = {}) { this.cfg = { ...defaultLevelMeterConfig(), ...config }; this.reset(); }
  reset() { this.peakLin = 0; this.heldLin = 0; this.holdTimer = 0; this.meanSquare = 0; this.clipTimer = 0; this.totalClipped = 0; }
  process(block, sampleRate) {
    if (!block.numSamples || sampleRate <= 0) return;
    const c = this.cfg, dt = block.numSamples / sampleRate;
    this.peakLin = Math.max(block.peak, this.peakLin * dbToLinear(-c.peakDecayDbPerSec * dt));
    if (block.peak >= this.heldLin) { this.heldLin = block.peak; this.holdTimer = c.peakHoldSec; }
    else {
      this.holdTimer -= dt;
      if (this.holdTimer <= 0) this.heldLin = Math.max(this.peakLin, block.peak);
    }
    const alpha = 1 - Math.exp(-dt / c.rmsTimeConstSec);
    this.meanSquare += alpha * (block.sumSquares / block.numSamples - this.meanSquare);
    if (block.clippedSamples > 0) { this.clipTimer = c.clipHoldSec; this.totalClipped += block.clippedSamples; }
    else if (this.clipTimer > 0) this.clipTimer = Math.max(0, this.clipTimer - dt);
  }
  peakDb() { return linearToDb(this.peakLin); }
  heldPeakDb() { return linearToDb(this.heldLin); }
  rmsDb() { return linearToDb(Math.sqrt(this.meanSquare)); }
  clipIndicator() { return this.clipTimer > 0; }
  clearClip() { this.clipTimer = 0; }
  quality() {
    if (this.clipIndicator()) return "Clipping";
    const held = this.heldPeakDb(), c = this.cfg;
    if (held < c.noSignalBelowDb) return "No signal";
    if (held < c.tooWeakBelowDb) return "Too weak";
    if (held > c.hotAboveDb) return "Hot";
    return "Good";
  }
}
