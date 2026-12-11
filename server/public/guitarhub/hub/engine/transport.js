// Transport (play/pause/stop/seek, speed, loop, count-in, driven by the audio
// clock) and the metronome click: a port of engine/src/Transport.cpp.
// No allocation in process(): it fills preallocated segment and click arrays.

import { PPQ } from "./song.js";

export const TransportState = { Stopped: "stopped", CountIn: "countin", Playing: "playing", Paused: "paused" };
const MAX_SEGMENTS = 16;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const llround = (v) => Math.sign(v) * Math.round(Math.abs(v));

export class Transport {
  static MIN_SPEED = 0.25;
  static MAX_SPEED = 1.5;

  constructor() {
    this.tl = null;
    this.st = TransportState.Stopped;
    this.pos = 0; this.spd = 1;
    this.loopOn = false; this.loopFirst = 0; this.loopLast = 0;
    this.countInBars = 1;
    this.ciBeats = 0; this.ciPerBar = 4; this.ciBeatSec = 0.5; this.ciElapsed = 0; this.ciNext = 0;
    this.segs = Array.from({ length: MAX_SEGMENTS }, () => ({ offset: 0, length: 0, from: 0, to: 0, jump: false }));
    this.numSegs = 0;
    this.lastPlayed = -1;
  }

  setTimeline(tl) {
    this.tl = tl;
    this.st = TransportState.Stopped;
    this.pos = 0;
    this.loopOn = false; this.loopFirst = this.loopLast = 0;
    this.lastPlayed = -1;
  }

  state() { return this.st; }
  position() { return this.pos; }
  speed() { return this.spd; }
  segments() { return this.segs; }
  numSegments() { return this.numSegs; }

  loopStart() { return this.tl?.measures.length ? this.tl.measures[this.loopFirst].start : 0; }
  loopEnd() { return this.tl?.measures.length ? this.tl.measures[this.loopLast].end : 0; }

  play() {
    const tl = this.tl;
    if (!tl || !tl.measures.length || this.st === TransportState.Playing || this.st === TransportState.CountIn) return;
    const resume = this.st === TransportState.Paused;
    if (this.pos >= tl.duration() - 1e-9) this.pos = 0;
    if (this.loopOn && (this.pos < this.loopStart() || this.pos >= this.loopEnd())) this.pos = this.loopStart();
    if (resume || this.countInBars <= 0) { this.st = TransportState.Playing; return; }
    const m = tl.measures[tl.measureAt(this.pos)];
    this.ciPerBar = Math.max(1, m.numerator);
    const barSec = (m.end - m.start) * Math.trunc(m.numerator * PPQ * 4 / m.denominator) / m.length;
    this.ciBeatSec = barSec / this.ciPerBar / this.spd;
    this.ciBeats = this.countInBars * this.ciPerBar;
    this.ciElapsed = 0;
    this.ciNext = 0;
    this.st = TransportState.CountIn;
  }

  pause() {
    if (this.st === TransportState.Playing) this.st = TransportState.Paused;
    else if (this.st === TransportState.CountIn) this.st = TransportState.Stopped;
  }

  stop() { this.st = TransportState.Stopped; this.pos = this.loopOn ? this.loopStart() : 0; }

  seek(sec) {
    if (!this.tl) return;
    this.pos = clamp(sec, 0, this.tl.duration());
    if (this.st === TransportState.CountIn) this.st = TransportState.Stopped;
  }

  seekMeasure(playIndex) {
    if (!this.tl?.measures.length) return;
    this.seek(this.tl.measures[clamp(playIndex, 0, this.tl.measures.length - 1)].start);
  }

  setSpeed(speed) {
    const s = clamp(speed, Transport.MIN_SPEED, Transport.MAX_SPEED);
    if (this.st === TransportState.CountIn) { this.ciBeatSec *= this.spd / s; this.ciElapsed *= this.spd / s; }
    this.spd = s;
  }

  setLoop(on, first, last) {
    if (!this.tl?.measures.length) { this.loopOn = false; return; }
    const n = this.tl.measures.length;
    this.loopFirst = clamp(Math.min(first, last), 0, n - 1);
    this.loopLast = clamp(Math.max(first, last), 0, n - 1);
    this.loopOn = on;
    if (this.loopOn && this.st === TransportState.Playing && (this.pos < this.loopStart() || this.pos >= this.loopEnd())) this.pos = this.loopStart();
  }

  setCountInBars(bars) { this.countInBars = clamp(bars, 0, 2); }

  countInBeatsLeft() {
    if (this.st !== TransportState.CountIn) return 0;
    return this.ciBeats - Math.trunc(this.ciElapsed / this.ciBeatSec + 1e-9);
  }

  /** Advances by numSamples at fs; fills clicks (array of {offset, accent}); returns how many. */
  process(numSamples, fs, clicks, maxClicks) {
    this.numSegs = 0;
    const tl = this.tl;
    if (!tl || fs <= 0 || numSamples <= 0) return 0;
    let done = 0, nc = 0;
    const addSegment = (offset, length, from, to) => {
      if (this.numSegs < MAX_SEGMENTS && length > 0) {
        const s = this.segs[this.numSegs++];
        s.offset = offset; s.length = length; s.from = from; s.to = to; s.jump = Math.abs(from - this.lastPlayed) > 1e-9;
      }
      this.lastPlayed = to;
    };
    const addClick = (offset, accent) => {
      if (nc < maxClicks) { const c = clicks[nc++]; c.offset = clamp(offset, 0, numSamples - 1); c.accent = accent; }
    };
    for (let guard = 0; done < numSamples && guard < 64; ++guard) {
      const remain = numSamples - done;
      if (this.st === TransportState.CountIn) {
        const total = this.ciBeats * this.ciBeatSec, blockSec = remain / fs;
        for (; this.ciNext < this.ciBeats; ++this.ciNext) {
          const at = this.ciNext * this.ciBeatSec;
          if (at >= this.ciElapsed + blockSec - 1e-9) break;
          addClick(done + llround((at - this.ciElapsed) * fs), this.ciNext % this.ciPerBar === 0);
        }
        if (this.ciElapsed + blockSec < total) { this.ciElapsed += blockSec; return nc; }
        done += clamp(llround((total - this.ciElapsed) * fs), 0, remain);
        this.st = TransportState.Playing;
        continue;
      }
      if (this.st !== TransportState.Playing) break;
      const limit = this.loopOn ? this.loopEnd() : tl.duration();
      const dt = remain / fs * this.spd;
      const end = Math.min(this.pos + dt, limit);
      const beats = tl.beats;
      for (let i = tl.firstBeatAtOrAfter(this.pos); i < beats.length && beats[i].sec < end - 1e-9; ++i)
        addClick(done + llround((beats[i].sec - this.pos) / this.spd * fs), beats[i].accent);
      if (this.pos + dt < limit) {
        addSegment(done, remain, this.pos, this.pos + dt);
        this.pos += dt;
        return nc;
      }
      const used = clamp(llround((limit - this.pos) / this.spd * fs), 0, remain);
      addSegment(done, Math.min(Math.max(used, 1), remain), this.pos, limit);
      done += Math.max(used, 1);
      if (this.loopOn) this.pos = this.loopStart();
      else { this.pos = tl.duration(); this.st = TransportState.Stopped; }
    }
    return nc;
  }
}

/** The metronome sound: a short decaying tone, higher for the accent. */
export class ClickSynth {
  constructor() { this.phase = 0; this.freq = 1000; this.env = 0; this.left = 0; }
  trigger(accent) { this.freq = accent ? 2000 : 1400; this.phase = 0; this.env = accent ? 1 : 0.7; this.left = -1; }
  active() { return this.left > 0; }
  /** Adds into out[from, from + n) with linear gain. */
  renderAdd(out, n, fs, gain, from = 0) {
    if (this.left === 0 || fs <= 0) return;
    if (this.left < 0) this.left = Math.trunc(0.04 * fs);
    const decay = Math.exp(-1 / (0.008 * fs)), inc = 2 * Math.PI * this.freq / fs;
    for (let i = 0; i < n && this.left > 0; ++i, --this.left) {
      out[from + i] += Math.fround(Math.sin(this.phase) * this.env) * gain;
      this.phase += inc;
      this.env *= decay;
    }
  }
}
