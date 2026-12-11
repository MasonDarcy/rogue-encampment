// Music theory for the Scales & Theory page (Phase 12). Pure functions, no page code: tested in tests/web.
//
// Every scale and chord is a list of interval names ("1", "b3", "#4", "bb7"), so notes are spelled the way
// musicians write them: each scale degree gets its own letter (F# major has E#, not F; Gb major has Cb).
// Strings are numbered as in TAB: 1 = the highest. A tuning is a list of open-string MIDI notes, lowest first.

const LETTERS = "CDEFGAB";
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
export const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "Cb"];

/** Scales: [group, id, name, intervals]. */
export const SCALES = [
  ["Major and minor", "major", "Major (Ionian)", ["1", "2", "3", "4", "5", "6", "7"]],
  ["Major and minor", "minor", "Natural minor (Aeolian)", ["1", "2", "b3", "4", "5", "b6", "b7"]],
  ["Major and minor", "harmonic", "Harmonic minor", ["1", "2", "b3", "4", "5", "b6", "7"]],
  ["Major and minor", "melodic", "Melodic minor", ["1", "2", "b3", "4", "5", "6", "7"]],
  ["Modes", "dorian", "Dorian", ["1", "2", "b3", "4", "5", "6", "b7"]],
  ["Modes", "phrygian", "Phrygian", ["1", "b2", "b3", "4", "5", "b6", "b7"]],
  ["Modes", "lydian", "Lydian", ["1", "2", "3", "#4", "5", "6", "7"]],
  ["Modes", "mixolydian", "Mixolydian", ["1", "2", "3", "4", "5", "6", "b7"]],
  ["Modes", "locrian", "Locrian", ["1", "b2", "b3", "4", "b5", "b6", "b7"]],
  ["Pentatonic and blues", "minorpent", "Minor pentatonic", ["1", "b3", "4", "5", "b7"]],
  ["Pentatonic and blues", "majorpent", "Major pentatonic", ["1", "2", "3", "5", "6"]],
  ["Pentatonic and blues", "blues", "Blues", ["1", "b3", "4", "b5", "5", "b7"]],
  ["Pentatonic and blues", "majorblues", "Major blues", ["1", "2", "b3", "3", "5", "6"]],
  ["More", "phrygdom", "Phrygian dominant", ["1", "b2", "3", "4", "5", "b6", "b7"]],
  ["More", "wholetone", "Whole tone", ["1", "2", "3", "#4", "#5", "b7"]],
  ["More", "dimhw", "Diminished (half-whole)", ["1", "b2", "b3", "3", "#4", "5", "6", "b7"]],
];
/** Chords and arpeggios: [group, id, name, symbol, intervals]. */
export const CHORDS = [
  ["Triads", "maj", "Major", "", ["1", "3", "5"]],
  ["Triads", "min", "Minor", "m", ["1", "b3", "5"]],
  ["Triads", "dim", "Diminished", "dim", ["1", "b3", "b5"]],
  ["Triads", "aug", "Augmented", "aug", ["1", "3", "#5"]],
  ["Triads", "sus2", "Suspended 2nd", "sus2", ["1", "2", "5"]],
  ["Triads", "sus4", "Suspended 4th", "sus4", ["1", "4", "5"]],
  ["Sevenths", "maj7", "Major 7th", "maj7", ["1", "3", "5", "7"]],
  ["Sevenths", "dom7", "Dominant 7th", "7", ["1", "3", "5", "b7"]],
  ["Sevenths", "m7", "Minor 7th", "m7", ["1", "b3", "5", "b7"]],
  ["Sevenths", "m7b5", "Half-diminished", "m7b5", ["1", "b3", "b5", "b7"]],
  ["Sevenths", "dim7", "Diminished 7th", "dim7", ["1", "b3", "b5", "bb7"]],
  ["Sevenths", "mmaj7", "Minor-major 7th", "m(maj7)", ["1", "b3", "5", "7"]],
  ["Other", "pow", "Power chord", "5", ["1", "5"]],
  ["Other", "add9", "Add 9", "add9", ["1", "3", "5", "9"]],
  ["Other", "six", "Major 6th", "6", ["1", "3", "5", "6"]],
  ["Other", "m6", "Minor 6th", "m6", ["1", "b3", "5", "6"]],
];

/** A scale or chord by id: { kind, id, name, symbol, iv, group }. */
export function pattern(id) {
  const s = SCALES.find((x) => x[1] === id);
  if (s) return { kind: "scale", group: s[0], id: s[1], name: s[2], symbol: "", iv: s[3] };
  const c = CHORDS.find((x) => x[1] === id);
  if (c) return { kind: "chord", group: c[0], id: c[1], name: c[2], symbol: c[3], iv: c[4] };
  return null;
}

/** "b3" -> { degree: 3, semis: 3 }. Degrees above 7 fold into the octave (9 -> 2). */
export function parseInterval(name) {
  const m = /^(b{1,2}|#{1,2})?(\d+)$/.exec(name);
  if (!m) throw new Error(`bad interval ${name}`);
  const acc = m[1] ? (m[1][0] === "b" ? -m[1].length : m[1].length) : 0;
  const degree = ((Number(m[2]) - 1) % 7) + 1;
  return { degree, semis: (((MAJOR_STEPS[degree - 1] + acc) % 12) + 12) % 12 };
}
export const semitones = (iv) => iv.map((n) => parseInterval(n).semis);

/** Interval name -> the name used on the neck ("1" is shown as "R"). */
export const intervalLabel = (n) => (n === "1" ? "R" : n);

/** Spell a note: letter index (0 = C) plus the pitch class it must sound. */
function spell(letter, pc) {
  let acc = pc - LETTER_PC[letter];
  acc = ((acc + 18) % 12) - 6;                      // -6..5
  if (Math.abs(acc) > 2) return null;               // not writable with up to double accidentals
  return LETTERS[letter] + (acc > 0 ? "#".repeat(acc) : "b".repeat(-acc));
}
const accidentals = (name) => (name ? name.length - 1 : 99);

/** The root spellings worth trying for a pitch class (never Fb or Cb). */
const rootSpellings = (pc) => [...new Set([SHARP_NAMES[pc], FLAT_NAMES[pc]])].filter((n) => n !== "Fb" && n !== "Cb");
function spellFrom(rootName, iv) {
  const letter = LETTERS.indexOf(rootName[0]);
  const rootPc = (LETTER_PC[letter] + (rootName.includes("#") ? rootName.length - 1 : -(rootName.length - 1)) + 12) % 12;
  return iv.map((n) => {
    const { degree, semis } = parseInterval(n);
    return spell((letter + degree - 1) % 7, (rootPc + semis) % 12);
  });
}

/** Note names of a scale or chord on a root pitch class, spelled with the fewest accidentals
    (F# major, not Gb major, on a tie; Eb minor rather than D# minor). Returns { root, notes }. */
export function spellPattern(rootPc, iv) {
  let best = null;
  for (const r of rootSpellings(((rootPc % 12) + 12) % 12)) {
    const notes = spellFrom(r, iv);
    const cost = notes.reduce((a, n) => a + accidentals(n), 0);
    const tieFlat = cost === best?.cost && rootPc === 3 && r.includes("b");
    if (!best || cost < best.cost || tieFlat) best = { root: r, notes, cost };
  }
  return { root: best.root, notes: best.notes };
}

/** The key names a user picks from, one per pitch class. */
export const KEY_NAMES = ["C", "C#/Db", "D", "Eb", "E", "F", "F#/Gb", "G", "Ab", "A", "Bb", "B"];

/** Steps between neighbouring notes: "W W H W W W H" (and "W+H" for 3 semitones). */
export function stepPattern(iv) {
  const s = semitones(iv);
  const names = { 1: "H", 2: "W", 3: "W+H", 4: "2W" };
  return s.map((v, i) => names[((s[(i + 1) % s.length] - v) + 12) % 12 || 12] ?? "?").join(" ");
}

// --- chords built on each degree of a seven-note scale --------------------------------------
const QUALITIES = [
  ["maj", [0, 4, 7], "", (r) => r.toUpperCase()], ["min", [0, 3, 7], "m", (r) => r.toLowerCase()],
  ["dim", [0, 3, 6], "dim", (r) => r.toLowerCase() + "°"], ["aug", [0, 4, 8], "aug", (r) => r.toUpperCase() + "+"],
];
const SEVENTHS = [
  ["maj7", [0, 4, 7, 11], "maj7", (r) => r.toUpperCase() + "maj7"], ["dom7", [0, 4, 7, 10], "7", (r) => r.toUpperCase() + "7"],
  ["m7", [0, 3, 7, 10], "m7", (r) => r.toLowerCase() + "7"], ["m7b5", [0, 3, 6, 10], "m7b5", (r) => r.toLowerCase() + "ø7"],
  ["dim7", [0, 3, 6, 9], "dim7", (r) => r.toLowerCase() + "°7"], ["mmaj7", [0, 3, 7, 11], "m(maj7)", (r) => r.toLowerCase() + "(maj7)"],
  ["augmaj7", [0, 4, 8, 11], "maj7#5", (r) => r.toUpperCase() + "+maj7"],
];
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii"];

/** For a seven-note scale: the triad and seventh chord on each degree. [] for other scales. */
export function diatonicChords(rootPc, iv, sevenths = false) {
  if (iv.length !== 7) return [];
  const s = semitones(iv), names = spellPattern(rootPc, iv).notes;
  const out = [];
  for (let d = 0; d < 7; d++) {
    const n = sevenths ? 4 : 3;
    const tones = Array.from({ length: n }, (_, k) => (s[(d + 2 * k) % 7] - s[d] + 12) % 12);
    const q = (sevenths ? SEVENTHS : QUALITIES).find(([, t]) => t.every((v, i) => v === tones[i]));
    // roman numeral with the degree's own accidental against the major scale (bIII, bVI, ...)
    const acc = s[d] - MAJOR_STEPS[d];
    const pre = acc < 0 ? "b".repeat(-acc) : "#".repeat(acc);
    out.push({
      degree: d + 1, rootPc: (rootPc + s[d]) % 12, root: names[d],
      id: q?.[0] ?? null, symbol: q ? names[d] + q[2] : names[d] + "?",
      roman: q ? pre + q[3](ROMAN[d]) : pre + ROMAN[d],
    });
  }
  return out;
}

// --- the neck --------------------------------------------------------------------------------
export const openMidi = (tuning, s) => tuning[tuning.length - s];

/** Every note of the pattern on the neck, frets 0..frets: [{ s, f, midi, pc, iv, name, root }]. */
export function notesOnNeck(tuning, rootPc, iv, frets = 15) {
  const s = semitones(iv), names = spellPattern(rootPc, iv).notes, out = [];
  for (let str = 1; str <= tuning.length; str++)
    for (let f = 0; f <= frets; f++) {
      const midi = openMidi(tuning, str) + f, rel = (((midi - rootPc) % 12) + 12) % 12, k = s.indexOf(rel);
      if (k >= 0) out.push({ s: str, f, midi, pc: midi % 12, iv: iv[k], name: names[k], root: k === 0 });
    }
  return out;
}

/** Is the tuning shaped like standard tuning (fourths with a third between G and B)? CAGED needs it. */
export function isStandardShape(tuning) {
  if (tuning.length !== 6) return false;
  const d = tuning.slice(1).map((m, i) => m - tuning[i]);
  return d.join() === "5,5,5,4,5";
}

/** One position played n notes per string from scale degree `start`, low string to high, each pitch once,
    starting on the lowest string at or above the pitch `from` (default: the open string). Frets stay at or
    above 0 (shifted up an octave when needed). Returns [{ s, f, midi }], low to high. */
export function notesPerString(tuning, rootPc, iv, start, n, from = tuning[0]) {
  const s = semitones(iv), len = s.length;
  const pitch = (k) => rootPc + 12 * Math.floor(k / len) + s[((k % len) + len) % len];
  let k0 = start - 24 * len;
  while (pitch(k0) < from) k0 += len;
  for (let tries = 0; tries < 4; tries++, k0 += len) {
    const out = [];
    let k = k0, ok = true;
    for (let str = tuning.length; str >= 1 && ok; str--)
      for (let j = 0; j < n; j++, k++) {
        const f = pitch(k) - openMidi(tuning, str);
        if (f < 0) { ok = false; break; }
        out.push({ s: str, f, midi: pitch(k) });
      }
    if (ok) return out;
  }
  return [];
}

/** The CAGED positions for a root (standard-shaped tunings): five fret windows named by the chord shape
    whose root they hold, in order up the neck from the C shape. Each: { name, lo, hi }. */
export function cagedWindows(tuning, rootPc) {
  const fretOn = (s) => (((rootPc - openMidi(tuning, s)) % 12) + 12) % 12;
  const a5 = fretOn(5), e6 = fretOn(6), d4 = fretOn(4);
  const raw = [["C", a5 - 3, a5], ["A", a5 - 1, a5 + 2], ["G", e6 - 4, e6], ["E", e6 - 1, e6 + 2], ["D", d4 - 1, d4 + 3]];
  // each window low on the neck (a window may start one fret "below" the nut: it then starts at the nut)
  const wins = raw.map(([name, lo, hi]) => { while (lo < -1) { lo += 12; hi += 12; } while (lo > 10) { lo -= 12; hi -= 12; } return { name, lo, hi }; });
  // the cycle C-A-G-E-D, starting from the shape lowest on the neck, each one above the one before
  const first = wins.reduce((b, w, i) => (w.lo < wins[b].lo ? i : b), 0);
  const out = wins.slice(first).concat(wins.slice(0, first));
  for (let i = 1; i < out.length; i++) while (out[i].lo < out[i - 1].lo) { out[i].lo += 12; out[i].hi += 12; }
  return out.map((w) => ({ name: w.name, lo: Math.max(0, w.lo), hi: w.hi }));
}

/** The notes of a fret window, low to high, each pitch once (lower strings first). */
export function windowNotes(tuning, rootPc, iv, lo, hi) {
  const s = semitones(iv), out = [];
  for (let str = tuning.length; str >= 1; str--)
    for (let f = Math.max(0, lo); f <= hi; f++) {
      const midi = openMidi(tuning, str) + f;
      if (!s.includes((((midi - rootPc) % 12) + 12) % 12)) continue;
      if (!out.length || midi > out[out.length - 1].midi) out.push({ s: str, f, midi });
    }
  return out;
}

/** Triad shapes on three neighbouring strings (top = the highest of them): one chord tone per string,
    all three tones, within 4 frets. Sorted up the neck. Each: { notes: [{ s, f, midi, iv }], inversion }. */
export function triadShapes(tuning, rootPc, iv, top, frets = 15) {
  if (iv.length !== 3 || top < 1 || top + 2 > tuning.length) return [];
  const s = semitones(iv), out = [];
  const tonesOn = (str) => {
    const list = [];
    for (let f = 0; f <= frets; f++) {
      const midi = openMidi(tuning, str) + f, k = s.indexOf((((midi - rootPc) % 12) + 12) % 12);
      if (k >= 0) list.push({ s: str, f, midi, iv: iv[k], k });
    }
    return list;
  };
  const [A, B, C] = [tonesOn(top + 2), tonesOn(top + 1), tonesOn(top)];   // low, middle, high
  for (const a of A) for (const b of B) for (const c of C) {
    if (new Set([a.k, b.k, c.k]).size !== 3) continue;
    const fs = [a.f, b.f, c.f], fretted = fs.filter((f) => f > 0);
    if (fretted.length && Math.max(...fretted) - Math.min(...fretted) > 3) continue;
    if (Math.max(...fs) - Math.min(...fs) > 4) continue;
    // the bass note names it: the root -> root position, the 3rd -> 1st inversion, the 5th -> 2nd inversion
    out.push({ notes: [a, b, c], inversion: ["Root position", "1st inversion", "2nd inversion"][a.k], lo: Math.min(...fs) });
  }
  out.sort((x, y) => x.lo - y.lo || x.notes[0].f - y.notes[0].f);
  return out.map(({ notes, inversion }) => ({ notes: notes.map(({ s, f, midi, iv }) => ({ s, f, midi, iv })), inversion }));
}

/** The position systems a pattern offers in a tuning: [{ id, name, count, label(i) }]. */
export function positionSystems(p, tuning, rootPc) {
  const sys = [{ id: "neck", name: "Whole neck", count: 1, label: () => "All" }];
  if (isStandardShape(tuning)) {
    const w = cagedWindows(tuning, rootPc);
    sys.push({ id: "caged", name: "CAGED", count: 5, label: (i) => `${w[i].name} shape` });
  }
  if (p.kind === "scale" && p.iv.length === 7) sys.push({ id: "nps", name: "3 notes per string", count: 7, label: (i) => `Pattern ${i + 1}` });
  if (p.kind === "scale" && p.iv.length === 5) sys.push({ id: "box", name: "Boxes", count: 5, label: (i) => `Box ${i + 1}` });
  if (p.kind === "chord" && p.iv.length === 3)
    for (const top of [1, 2, 3, 4].filter((t) => t + 2 <= tuning.length && triadShapes(tuning, rootPc, p.iv, t).length))
    {
      const shapes = triadShapes(tuning, rootPc, p.iv, top);
      sys.push({ id: `tri${top}`, name: `Triads, strings ${top}-${top + 2}`, count: shapes.length,
        label: (i) => `${shapes[i].inversion}, fret ${Math.min(...shapes[i].notes.map((x) => x.f))}` });
    }
  return sys;
}

/** The notes of one position, low to high (for display and for practice). */
export function positionNotes(p, tuning, rootPc, system, index, frets = 15) {
  if (system === "neck") return null;
  if (system === "caged") { const w = cagedWindows(tuning, rootPc)[index]; return w ? windowNotes(tuning, rootPc, p.iv, w.lo, w.hi) : []; }
  if (system === "nps") return patternsFromRoot(tuning, rootPc, p.iv, 3)[index] ?? [];
  if (system === "box") return patternsFromRoot(tuning, rootPc, p.iv, 2)[index] ?? [];
  if (system.startsWith("tri")) return triadShapes(tuning, rootPc, p.iv, Number(system.slice(3)), frets)[index]?.notes ?? [];
  return [];
}
/** One pattern from each scale degree. Pattern 1 starts on the root on the lowest string; each next one starts
    on the next degree, further up the neck, wrapping down an octave once it would start above fret 12. */
export function patternsFromRoot(tuning, rootPc, iv, n) {
  const low = tuning[0], rootFret = (((rootPc - low) % 12) + 12) % 12;
  return iv.map((_, d) => {
    let from = low + rootFret;
    let p = notesPerString(tuning, rootPc, iv, d, n, from);
    if (p.length && p[0].f > 12) p = notesPerString(tuning, rootPc, iv, d, n, from - 12);
    return p;
  });
}
