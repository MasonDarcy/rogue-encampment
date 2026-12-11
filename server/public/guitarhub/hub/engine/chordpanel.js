// Chord Check state machine: a port of the logic of app/ui/ChordPanel.cpp
// (without its JUCE widgets, and without saving strums to disk). Feed it raw
// input; it reports the same state object as the native toVar().

import { ChordChecker, StringStatus, barreChord, BarreShape, findChord, pcName, qualitySuffix, Quality, STANDARD_TUNING } from "./chord.js";
import { TakeAnalyzer, TakeState } from "./take.js";
import { midiName } from "./notemath.js";

const TYPES = [Quality.Major, Quality.Minor, Quality.Dominant7, Quality.Minor7, Quality.Power];
const TICK = "✓ ";
const chordTakeConfig = () => ({ tooQuietPeakDb: -40, reattackDb: 100, minRingSec: 0, maxTakeSec: 0.8, waitTimeoutSec: 1e9, armRiseDb: 6 });

function stringName(s) {
  const n = 6 - s;
  return `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"} string${n === 1 ? " (thinnest, high E)" : n === 6 ? " (thickest, low E)" : ""}`;
}

function hidingString(c, s) {
  const n = c.notes();
  for (let lo = 0; lo < s; ++lo) {
    const d = n[s] - n[lo];
    if (n[lo] >= 0 && (d === 0 || d === 12 || d === 24 || d === 19 || d === 31)) return lo;
  }
  return -1;
}

export class ChordPanel {
  constructor() {
    this.take = new TakeAnalyzer(chordTakeConfig());
    this.sel = { root: 7, type: 0, shape: 1 };   // G major, open
    this.open = false; this.armed = false; this.fs = 0; this.a4Hz = 440;
    this.status = ""; this.headline = ""; this.kind = "none"; this.details = "";
    this.checks = 0; this.version = 1;
    this.chord = null; this.result = null; this.toConfirm = []; this.confirmed = []; this.strumPeakDb = 0;
    this.selectionChanged();
  }

  changed() { ++this.version; }
  setReferenceA4(hz) { this.a4Hz = hz; }
  checker() { return new ChordChecker({ a4Hz: this.a4Hz }); }

  setDeviceOpen(open) {
    if (open === this.open) return;
    this.open = open;
    if (open) this.arm();
    else { this.armed = false; this.status = "Not connected - connect your guitar in Settings."; }
    this.changed();
  }

  select(root, type, shape) {
    this.sel = { root: Math.min(11, Math.max(0, root | 0)), type: Math.min(4, Math.max(0, type | 0)), shape: Math.min(3, Math.max(1, shape | 0)) };
    this.selectionChanged();
  }

  selectionChanged() {
    const { root: pc, type, shape: sh } = this.sel, q = TYPES[type];
    this.chord = sh === 1 ? findChord(pcName(pc) + qualitySuffix(q), false) : barreChord(pc, q, sh === 2 ? BarreShape.E : BarreShape.A);
    this.result = null;
    this.toConfirm = []; this.confirmed = [];
    this.headline = ""; this.kind = "none"; this.details = "";
    if (this.chord && sh === 1 && this.chord.shapeName !== "open")
      this.details = `There is no common open shape for ${this.chord.name}; showing the ${this.chord.shapeName}.`;
    this.arm();
    this.changed();
  }

  arm() {
    if (!this.open || this.fs <= 0 || !this.chord) {
      this.armed = false;
      if (this.open) this.status = "Waiting for audio...";
      return;
    }
    this.take.start(this.fs, -70);
    this.armed = true;
    this.status = `Strum ${this.chord.name} once and let it ring.`;
    this.changed();
  }

  pushSamples(x, sampleRate) {
    if (sampleRate !== this.fs) { this.fs = sampleRate; this.arm(); }
    if (!this.armed) { if (this.open && this.chord && this.fs > 0) this.arm(); return; }
    this.take.process(x);
    if (this.take.state() === TakeState.Recording && this.status !== "Heard a strum - checking...") {
      this.status = "Heard a strum - checking...";
      this.changed();
    }
    if (this.take.state() === TakeState.Finished) this.finishTake();
  }

  finishTake() {
    this.armed = false;
    const tr = this.take.result();
    if (!tr.noteDetected || (tr.clippedSamples === 0 && tr.peakDb < -40)) {
      this.arm();
      if (tr.noteDetected) this.status = `Heard something very quiet (${Math.round(tr.peakDb)} dBFS) - too quiet to check. Pick or strum a little harder.`;
      this.changed();
      return;
    }
    const s = this.take.samples().slice();
    if (this.toConfirm.length && this.result) {
      const p = this.checker().singlePick(s, this.fs, tr.onsetSec, this.chord, this.toConfirm);
      const quieter = this.strumPeakDb - tr.peakDb;
      if (p.singleNote || quieter >= 15) { this.finishSinglePick(p, s, tr.onsetSec, p.singleNote ? 0 : quieter); return; }
    }
    const r = this.result = this.checker().check(s, this.fs, tr.onsetSec, this.chord);
    ++this.checks;
    this.strumPeakDb = tr.peakDb;
    this.toConfirm = []; this.confirmed = [];
    const heard = r.strings.filter((sc) => sc.status === StringStatus.Heard).length;
    if (r.analysed && !r.stoppedEarly && heard >= 3)
      r.strings.forEach((sc, i) => { if (sc.status === StringStatus.Covered) this.toConfirm.push(i); });
    const unclear = r.strings.some((sc) => sc.status === StringStatus.NotHeard || sc.status === StringStatus.Weak);
    if (r.stoppedEarly) { this.headline = "Let it ring"; this.kind = "warn"; }
    else if (!r.analysed) { this.headline = "Couldn't analyse that strum - try again"; this.kind = "warn"; }
    else if (r.correct && !unclear) { this.headline = `Correct: ${r.chordName}`; this.kind = "pass"; }
    else if (r.correct) { this.headline = `${r.chordName} - but a string wasn't clear`; this.kind = "warn"; }
    else { this.headline = `Not quite ${r.chordName}`; this.kind = "fail"; }
    let text = r.messages.map((m) => `- ${m}\n`).join("") + this.coveredText();
    if (tr.clippedSamples > 0) text += "\nThe input clipped - turn the interface GAIN down a little.\n";
    this.details = text || "Every string sounded.";
    this.arm();
    if (this.toConfirm.length)
      this.status = `Strum again - or keep holding the chord and pick the ${stringName(this.toConfirm[0])} on its own to check it.`;
    this.changed();
  }

  coveredText() {
    if (!this.chord || (!this.toConfirm.length && !this.confirmed.length)) return "";
    const notes = this.chord.notes();
    let t = "";
    for (const s of this.confirmed) t += `\n${TICK}${stringName(s)} (${midiName(notes[s])}): rings - confirmed by picking it on its own.\n`;
    for (const s of this.toConfirm) {
      const lo = hidingString(this.chord, s);
      t += `\n? ${stringName(s)} (${midiName(notes[s])}): can't be heard in a strum`;
      if (lo >= 0)
        t += ` - it is the same note as the ${stringName(lo)} (${midiName(notes[lo])}) ${notes[s] - notes[lo] === 19 ? "an octave and a fifth up" : "an octave up"}, so the two sound as one`;
      t += `. Not counted as a mistake. To check it: keep holding the chord and pick just the ${stringName(s)}.\n`;
    }
    return t;
  }

  finishSinglePick(p, samples, onsetSec, faintDb) {
    ++this.checks;
    const r = this.result, c = this.chord;
    const picked = p.midi >= 0 ? midiName(p.midi) : "?";
    let text = "";
    if (faintDb > 0) {
      const s = this.toConfirm[0], want = c.notes()[s];
      this.headline = `The ${stringName(s)} barely sounded`; this.kind = "warn";
      text += `That was ${Math.round(faintDb)} dB quieter than your strum, and no clear ${midiName(want)} was heard - mostly a low thump. `
        + "Picked on its own, a ringing string gives a clear note here.\n"
        + "- Pick it firmly, as hard as in a strum, and let it ring.\n"
        + `- If it still only thuds, something is damping it: the barre may not be pressing it fully onto fret ${c.frets[s]}, `
        + "or a finger fretting the next string may be resting on it.\n"
        + "- To see what that string plays, the tuner shows a single picked note live.\n";
    } else if (p.stringIndex >= 0) {
      const s = p.stringIndex;
      r.strings[s].status = StringStatus.Heard;
      this.toConfirm = this.toConfirm.filter((k) => k !== s);
      this.confirmed.push(s);
      this.headline = `${TICK}${stringName(s)} rings (${picked})`; this.kind = "pass";
    } else {
      const s = this.toConfirm[0], want = c.notes()[s];
      this.headline = `Heard ${picked}, not the ${stringName(s)}'s ${midiName(want)}`; this.kind = "warn";
      for (let k = 0; k < 6; ++k)
        if (k !== s && p.midi === STANDARD_TUNING[k] && c.frets[k] <= 0)
          text += `${picked} is the open ${stringName(k)}. The string to pick is the ${stringName(s)} - it should sound ${midiName(c.notes()[s])}.\n\n`;
      text += `If you picked the ${stringName(s)} on its own: it sounded ${picked} instead - is it pressed at fret ${c.frets[s]}, and is no other finger touching it?\n`
        + `If you strummed the chord: only ${picked} rang clearly - strum it again.\n`;
    }
    text += this.coveredText();
    this.details = text;
    this.arm();
    this.status = this.toConfirm.length ? `Pick the ${stringName(this.toConfirm[0])} on its own to check it, or strum again.`
                                        : `Strum ${c.name} again whenever you like.`;
    this.changed();
  }

  toVar() {
    const o = { selection: { ...this.sel }, open: this.open, armed: this.armed, status: this.status, headline: this.headline,
                kind: this.headline ? this.kind : "none", details: this.details, checks: this.checks, strings: [] };
    if (this.chord) {
      const c = this.chord, notes = c.notes();
      let lo = 99, hi = 0;
      for (const f of c.frets) if (f > 0) { lo = Math.min(lo, f); hi = Math.max(hi, f); }
      const openPos = hi <= 4;
      o.chord = { name: c.name, shapeName: c.shapeName, fretString: c.fretString(), frets: c.frets.slice(),
                  notes: notes.map((m) => m >= 0 ? midiName(m) : ""), firstFret: openPos ? 1 : lo, lastFret: openPos ? Math.max(4, hi) : hi };
    }
    if (this.result)
      o.strings = this.result.strings.map((sc) => ({ status: sc.status === StringStatus.Heard ? "heard" : sc.status === StringStatus.Weak ? "weak"
        : sc.status === StringStatus.NotHeard ? "notheard" : sc.status === StringStatus.Covered ? "covered" : "notplayed" }));
    return o;
  }
}
