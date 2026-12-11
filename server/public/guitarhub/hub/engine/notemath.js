// Frequency <-> note conversion: a port of engine/include/gne/pitch/NoteMath.h
// and NoteSequence.h.

export const hzToMidi = (hz, a4 = 440) => 69 + 12 * Math.log2(hz / a4);
export const midiToHz = (midi, a4 = 440) => a4 * Math.pow(2, (midi - 69) / 12);

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const pitchClassName = (pc) => NAMES[((pc % 12) + 12) % 12];

export function noteFromHz(hz, a4 = 440) {
  const n = { midi: -1, cents: 0, pitchClass: 0, octave: 0, name: "" };
  if (!(hz > 0) || !Number.isFinite(hz)) return n;
  const m = hzToMidi(hz, a4);
  n.midi = Math.floor(m + 0.5);
  n.cents = 100 * (m - n.midi);
  n.pitchClass = ((n.midi % 12) + 12) % 12;
  n.octave = Math.trunc(n.midi / 12) - 1;
  n.name = NAMES[n.pitchClass];
  return n;
}

export const fullName = (n) => n.midi < 0 ? "-" : n.name + n.octave;
export const midiName = (midi) => midi < 0 ? "-" : NAMES[((midi % 12) + 12) % 12] + (Math.trunc(midi / 12) - 1);

/** "E2", "F#3", "Bb1" -> MIDI number; -1 if not a note name. */
export function midiFromName(s) {
  const m = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(s ?? "");
  if (!m) return -1;
  const base = { A: 9, B: 11, C: 0, D: 2, E: 4, F: 5, G: 7 }[m[1].toUpperCase()];
  const pc = base + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return (parseInt(m[3], 10) + 1) * 12 + pc;
}

export function parseExpectedSequence(text) {
  const e = { notes: [], slide: false, valid: false };
  let t = text;
  const arrow = t.indexOf(">");
  if (arrow >= 0) { e.slide = true; t = t.slice(0, arrow) + " " + t.slice(arrow + 1); }
  for (const tok of t.split(/\s+/).filter(Boolean)) {
    const m = midiFromName(tok);
    if (m < 0) return { notes: [], slide: false, valid: false };
    e.notes.push(m);
  }
  e.valid = e.notes.length > 0 && (!e.slide || e.notes.length === 2);
  return e;
}

export const sequenceToString = (midis) => midis.length ? midis.map(midiName).join(" ") : "(none)";

export function sequenceMatches(e, detected) {
  if (!e.valid || !detected.length) return false;
  if (e.slide) return detected[0] === e.notes[0] && detected[detected.length - 1] === e.notes[e.notes.length - 1];
  return detected.length === e.notes.length && detected.every((m, i) => m === e.notes[i]);
}
