// NoteTracker: per-frame pitch estimates -> stable notes. A port of
// engine/src/NoteTracker.cpp (see NoteTracker.h for the design notes).
//
//   Silence --pick--> Onset --3 agreeing frames--> Sustain --level -20 dB--> Decay

import { hzToMidi, midiToHz, noteFromHz } from "./notemath.js";
import { PitchAnalyzer } from "./pitch.js";

const f32 = Math.fround;

export const NoteState = { Silence: "Silence", Onset: "Onset", Sustain: "Sustain", Decay: "Decay" };
export const PickDetector = { Level: "level", NoteStart: "start", Either: "either" };
const Pick = { None: 0, New: 1, Replace: 2 };

export const defaultTrackerConfig = () => ({
  pick: PickDetector.NoteStart,
  a4Hz: 440,
  repickWithinDb: 15, repickCheckSec: 0.03,
  replaceLouderDb: 6,
  repickDipDb: 12, dipRecoverDb: 6, dipMaxSec: 0.03, dipMinHz: 220,
  legatoMinJump: 0.6, legatoJumpSec: 0.15,
  legatoHoldSec: 0.10, legatoCollapseDb: 16,
  confirmFrames: 3, changeFrames: 5, octaveChangeFrames: 10,
  releaseSec: 0.08, onsetTimeoutSec: 0.30,
  onsetRiseDb: 12, onsetMinDb: -50, onsetRefractorySec: 0.08,
  attackCorrectionSec: 0.15, decayBelowPeakDb: 20, silenceDb: -60,
  historySize: 64,
});

const PITCH_HIST = 64, ENV_HOPS = 6, SMOOTH = 7, CENTS_CAP = 2048;

function medianOf(a, count) {
  const n = Math.min(count, a.length);
  const t = Array.prototype.slice.call(a, 0, n).sort((x, y) => x - y);
  return t[n >> 1];
}

export class NoteTracker {
  constructor(config = {}) {
    this.cfg = { ...defaultTrackerConfig(), ...config };
    this.pitchHistT = new Float64Array(PITCH_HIST);
    this.pitchHistM = new Float64Array(PITCH_HIST);
    this.levelHistT = new Float64Array(PITCH_HIST);
    this.levelHistDb = new Float32Array(PITCH_HIST);
    this.hopPeaks = new Float32Array(2 * ENV_HOPS);
    this.recentHz = new Float64Array(SMOOTH);
    this.recentCents = new Float64Array(SMOOTH);
    this.reset(0.005);
  }

  get config() { return this.cfg; }
  get snapshot() { return this.snap; }
  get history() { return this.hist; }

  reset(hopSec) {
    this.hopSec = hopSec;
    this.snap = { timeSec: 0, state: NoteState.Silence, midi: -1, hz: 0, cents: 0, confidence: 0, levelDb: -120, noteStartSec: 0, noteCount: 0 };
    this.current = this.newEvent();
    this.hist = [];
    this.candMidi = -1; this.candCount = 0; this.candStartSec = 0;
    this.unvoicedSec = 0;
    this.onsetAtSec = -1; this.lastOnsetSec = -1;
    this.noteHopPeakDb = -120;
    this.pendingStartSec = -1; this.pendingUntilSec = 0;
    this.dipAtSec = -1; this.dipRefDb = -120;
    this.pitchHistWrite = 0; this.pitchHistCount = 0;
    this.levelHistWrite = 0; this.levelHistCount = 0;
    this.provisionalUntilSec = -1; this.provisionalRefDb = -120;
    this.hopPeaks.fill(-120);
    this.hopWrite = 0; this.hopCount = 0;
    this.recentCount = 0; this.recentWrite = 0;
    this.centsLog = [];
  }

  newEvent() { return { midi: -1, startSec: 0, endSec: 0, cents: 0, hz: 0, peakDb: -120, confidence: 0 }; }

  isOnset(f) {
    const c = this.cfg, hp = this.hopPeaks, L = hp.length;
    hp[this.hopWrite] = f.hopPeakDb;
    this.hopWrite = (this.hopWrite + 1) % L;
    ++this.hopCount;
    if (this.hopCount < L) return Pick.None;

    let now = -120, before = -120;
    for (let k = 0; k < L; ++k) {
      const v = hp[(this.hopWrite + L - 1 - k) % L];
      if (k < ENV_HOPS) now = Math.max(now, v); else before = Math.max(before, v);
    }
    const newestIsMax = f.hopPeakDb >= f32(now - f32(0.01));
    const refractoryOver = this.lastOnsetSec < 0 || f.timeSec - this.lastOnsetSec >= c.onsetRefractorySec;
    const levelPick = c.pick !== PickDetector.NoteStart && newestIsMax && now >= c.onsetMinDb && f32(now - before) >= c.onsetRiseDb;
    if (levelPick && refractoryOver) {
      this.lastOnsetSec = f.timeSec;
      this.pendingStartSec = -1;
      return Pick.New;
    }
    if (c.pick === PickDetector.Level) return Pick.None;

    if (c.repickDipDb > 0 && this.snap.midi >= 0 && midiToHz(this.snap.midi, c.a4Hz) >= c.dipMinHz) {
      let before4 = -120;
      for (let k = 1; k <= 4; ++k) before4 = Math.max(before4, hp[(this.hopWrite + L - 1 - k) % L]);
      if (this.dipAtSec < 0) {
        if (f.hopPeakDb <= f32(before4 - c.repickDipDb)) { this.dipAtSec = f.timeSec; this.dipRefDb = before4; }
      } else if (f.hopPeakDb >= f32(this.dipRefDb - c.dipRecoverDb) && refractoryOver) {
        this.dipAtSec = -1;
        this.pendingStartSec = -1;
        this.lastOnsetSec = f.timeSec;
        return Pick.New;
      } else if (f.timeSec - this.dipAtSec > c.dipMaxSec) this.dipAtSec = -1;
    } else this.dipAtSec = -1;

    if (f.noteStart && this.pendingStartSec < 0 && refractoryOver) {
      this.pendingStartSec = f.timeSec;
      this.pendingUntilSec = f.timeSec + c.repickCheckSec;
    }
    if (this.pendingStartSec < 0) return Pick.None;

    const sounding = this.snap.midi >= 0 || this.snap.state === NoteState.Onset;
    const needed = sounding ? f32(this.noteHopPeakDb - c.repickWithinDb) : c.onsetMinDb;
    if (now >= needed && now >= c.onsetMinDb) {
      const at = this.pendingStartSec;
      this.pendingStartSec = -1;
      this.lastOnsetSec = at;
      if (this.snap.midi >= 0 && at - this.snap.noteStartSec <= c.attackCorrectionSec)
        return now >= f32(this.noteHopPeakDb + c.replaceLouderDb) ? Pick.Replace : Pick.None;
      return Pick.New;
    }
    if (f.timeSec > this.pendingUntilSec) this.pendingStartSec = -1;
    return Pick.None;
  }

  levelMaxBetween(t0, t1) {
    let m = -120;
    for (let k = 0; k < this.levelHistCount; ++k) {
      const i = (this.levelHistWrite + PITCH_HIST - 1 - k) % PITCH_HIST;
      if (this.levelHistT[i] < t0) break;
      if (this.levelHistT[i] <= t1) m = Math.max(m, this.levelHistDb[i]);
    }
    return m;
  }

  fastPitchMove(nowMidi, nowSec) {
    let largest = 0;
    for (let k = 0; k < this.pitchHistCount; ++k) {
      const i = (this.pitchHistWrite + PITCH_HIST - 1 - k) % PITCH_HIST;
      if (nowSec - this.pitchHistT[i] > this.cfg.legatoJumpSec + 0.025) break;
      largest = Math.max(largest, Math.abs(nowMidi - this.pitchHistM[i]));
    }
    return largest >= f32(this.cfg.legatoMinJump);
  }

  pushVoiced(midi) {
    if (midi === this.candMidi) ++this.candCount;
    else { this.candMidi = midi; this.candCount = 1; this.candStartSec = this.snap.timeSec; }
  }

  recordForCurrent(midi, hz, cents, clarity) {
    const s = this.snap;
    const offset = s.midi >= 0 ? hzToMidi(hz, this.cfg.a4Hz) - s.midi : 99;
    if (s.midi >= 0 && (midi === s.midi || Math.abs(offset) <= 1.5)) {
      cents = 100 * offset;
      this.recentHz[this.recentWrite] = hz;
      this.recentCents[this.recentWrite] = cents;
      this.recentWrite = (this.recentWrite + 1) % SMOOTH;
      this.recentCount = Math.min(this.recentCount + 1, SMOOTH);
      if (this.centsLog.length < CENTS_CAP) this.centsLog.push(cents);
      s.confidence = f32(s.confidence + f32(0.25 * f32(clarity - s.confidence)));
    } else if (s.midi >= 0) {
      s.confidence = f32(s.confidence + f32(0.25 * f32(0 - s.confidence)));
    }
  }

  startNote(midi, startSec) {
    const s = this.snap;
    if (s.midi >= 0) this.endNote(startSec);
    this.current = this.newEvent();
    this.current.midi = midi;
    this.current.startSec = startSec;
    s.midi = midi;
    s.noteStartSec = startSec;
    s.state = NoteState.Sustain;
    s.confidence = f32(0.8);
    ++s.noteCount;
    this.recentCount = this.recentWrite = 0;
    this.centsLog = [];
    this.onsetAtSec = -1;
  }

  correctNote(midi) {
    this.current.midi = midi;
    this.snap.midi = midi;
    this.recentCount = this.recentWrite = 0;
    this.centsLog = [];
  }

  endNote(endSec) {
    const s = this.snap, cur = this.current;
    if (s.midi < 0) return;
    cur.endSec = endSec;
    if (this.centsLog.length) {
      const sorted = this.centsLog.slice().sort((a, b) => a - b);
      cur.cents = sorted[sorted.length >> 1];
    }
    cur.hz = midiToHz(cur.midi + cur.cents / 100, this.cfg.a4Hz);
    cur.confidence = s.confidence;
    if (this.hist.length >= this.cfg.historySize) this.hist.shift();
    this.hist.push({ ...cur });
    s.midi = -1; s.hz = 0; s.cents = 0; s.confidence = 0;
  }

  /** Feed every frame in order; returns the updated snapshot. */
  update(f) {
    const c = this.cfg, s = this.snap;
    s.timeSec = f.timeSec;
    s.levelDb = f.levelDb;
    this.levelHistT[this.levelHistWrite] = f.timeSec;
    this.levelHistDb[this.levelHistWrite] = f.levelDb;
    this.levelHistWrite = (this.levelHistWrite + 1) % PITCH_HIST;
    this.levelHistCount = Math.min(this.levelHistCount + 1, PITCH_HIST);

    const pick = this.isOnset(f);
    const onset = pick !== Pick.None;
    const silent = f.levelDb < c.silenceDb;

    if (onset) {
      if (pick === Pick.Replace) { s.midi = -1; --s.noteCount; }
      else if (s.midi >= 0) this.endNote(f.timeSec);
      this.noteHopPeakDb = f.hopPeakDb;
      this.provisionalUntilSec = -1;
      s.state = NoteState.Onset;
      this.onsetAtSec = f.timeSec;
      this.candMidi = -1;
      this.candCount = 0;
    }
    if (s.midi >= 0 || s.state === NoteState.Onset) this.noteHopPeakDb = Math.max(this.noteHopPeakDb, f.hopPeakDb);

    let midi = -1, cents = 0;
    if (f.voiced && !silent) {
      const n = noteFromHz(f.hz, c.a4Hz);
      midi = n.midi; cents = n.cents;
      this.unvoicedSec = 0;
      this.pushVoiced(midi);
      this.pitchHistT[this.pitchHistWrite] = f.timeSec;
      this.pitchHistM[this.pitchHistWrite] = hzToMidi(f.hz, c.a4Hz);
      this.pitchHistWrite = (this.pitchHistWrite + 1) % PITCH_HIST;
      this.pitchHistCount = Math.min(this.pitchHistCount + 1, PITCH_HIST);
    } else {
      this.unvoicedSec += this.hopSec;
      this.candMidi = -1;
      this.candCount = 0;
    }

    switch (s.state) {
      case NoteState.Silence: break;
      case NoteState.Onset:
        if (this.candCount >= c.confirmFrames) this.startNote(this.candMidi, this.onsetAtSec >= 0 ? this.onsetAtSec : this.candStartSec);
        else if (this.onsetAtSec >= 0 && f.timeSec - this.onsetAtSec > c.onsetTimeoutSec) s.state = NoteState.Silence;
        break;
      case NoteState.Sustain:
      case NoteState.Decay: {
        if (this.provisionalUntilSec >= 0) {
          if (f.levelDb < f32(this.provisionalRefDb - c.legatoCollapseDb)) {
            this.provisionalUntilSec = -1;
            s.midi = -1;
            --s.noteCount;
            s.state = NoteState.Silence;
            break;
          }
          if (f.timeSec > this.provisionalUntilSec) this.provisionalUntilSec = -1;
        }
        if (silent || this.unvoicedSec >= c.releaseSec) {
          this.endNote(f.timeSec - (silent ? 0 : this.unvoicedSec));
          s.state = NoteState.Silence;
          break;
        }
        if (this.candMidi >= 0 && this.candMidi !== s.midi) {
          const octave = Math.abs(this.candMidi - s.midi) % 12 === 0;
          const early = f.timeSec - s.noteStartSec <= c.attackCorrectionSec;
          if (this.candCount >= (octave ? c.octaveChangeFrames : c.changeFrames)
              && (early || this.fastPitchMove(hzToMidi(f.hz, c.a4Hz), f.timeSec))) {
            if (early) this.correctNote(this.candMidi);
            else if (s.state === NoteState.Sustain) {
              const ref = this.levelMaxBetween(this.candStartSec - 0.15, this.candStartSec - 0.05);
              this.startNote(this.candMidi, this.candStartSec);
              this.provisionalUntilSec = f.timeSec + c.legatoHoldSec;
              this.provisionalRefDb = ref;
            } else {
              this.endNote(this.candStartSec);
              s.state = NoteState.Silence;
            }
            break;
          }
        }
        this.current.peakDb = Math.max(this.current.peakDb, f.levelDb);
        s.state = f.levelDb < f32(this.current.peakDb - c.decayBelowPeakDb) ? NoteState.Decay : NoteState.Sustain;
        break;
      }
    }

    if (midi >= 0) this.recordForCurrent(midi, f.hz, cents, f.clarity);
    else if (s.midi >= 0) s.confidence = f32(s.confidence + f32(0.25 * f32(0 - s.confidence)));

    if (s.midi >= 0 && this.recentCount > 0) {
      s.hz = medianOf(this.recentHz, this.recentCount);
      s.cents = medianOf(this.recentCents, this.recentCount);
    }
    return s;
  }
}

/** Offline: analyzer + tracker over a whole recording; every note, the last one closed. */
export function trackNotes(x, sampleRate, tc = {}, pc = {}) {
  const a = new PitchAnalyzer();
  a.prepare(sampleRate, pc);
  const base = { ...defaultTrackerConfig(), ...tc };
  const t = new NoteTracker({ ...base, historySize: Math.max(base.historySize, Math.floor(x.length / sampleRate * 50) + 64) });
  t.reset(a.cfg.hopSec);
  a.process(x, (f) => t.update(f));
  const end = { timeSec: 0, voiced: false, hz: 0, clarity: 0, levelDb: -120, hopPeakDb: -120, noteStart: false, noteStartSec: 0 };
  for (let i = 0; i < 40; ++i) {
    end.timeSec = x.length / sampleRate + i * a.cfg.hopSec;
    t.update(end);
  }
  return t.history;
}
