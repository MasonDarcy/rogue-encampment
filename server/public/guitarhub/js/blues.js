// The blues: 12-bar forms, a backing band (shuffle rhythm guitar and a walking bass), and parts for you that
// follow the changes (roots, arpeggios, guide tones, triads, double stops). Everything here is generated from the
// chord roots, so it works in any key, and is original material.
//
// No imports: exercises.js and lessons.js both use this, and build the songs (build(..., band)).
// A part is { name?, perBar, swing?, steps } as for build(); a band track is { name, tuning, parts }.

const NAMES = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
export const KEY_NAMES = NAMES;
const STD = [40, 45, 50, 55, 59, 64];            // guitar, 6th string first
const BASS = [28, 33, 38, 43];                   // bass guitar, 4th string first
const openOf = (tuning, s) => tuning[tuning.length - s];
const pcOf = (m) => ((m % 12) + 12) % 12;

/** The forms. Bars are degrees: I, IV, V (all dominant 7 chords, as the blues has them). */
export const FORMS = {
  standard: { name: "Standard 12-bar", bars: ["I", "I", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "V"], feel: "shuffle", bpm: 90 },
  quick: { name: "Quick change", bars: ["I", "IV", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "V"], feel: "shuffle", bpm: 90 },
  slow: { name: "Slow blues (12/8)", bars: ["I", "IV", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "V"], feel: "slow", bpm: 60 },
};
/** Grids: shuffle = swung eighths (8 to a bar, a beat is 2), slow = triplets (12 to a bar, a beat is 3). */
const FEEL = { shuffle: { perBar: 8, beat: 2, swing: "triplet8" }, slow: { perBar: 12, beat: 3 } };
const DEGREE = { I: 0, IV: 5, V: 7 };

/** What you play over the band. */
export const PARTS = {
  jam: "Jam: solo over the band",
  roots: "Roots on the one",
  shuffle: "Shuffle rhythm",
  sevenths: "7th chords",
  arps: "Arpeggios (R 3 5 ♭7)",
  guide: "Guide tones (3rds and ♭7s)",
  triads: "Triads (top three strings)",
  be: "Double stops (B and E strings)",
  sixths: "Double stops (6ths)",
  land: "Land on the 3rd (pentatonic runs)",
};

export const chordName = (pc) => `${NAMES[pcOf(pc)]}7`;
/** The chords bar by bar: [{ pc, name, degree }] for n bars, going round the form. */
export function changes(form, key, n = 12) {
  const f = FORMS[form] ?? FORMS.standard;
  return Array.from({ length: n }, (_, i) => {
    const degree = f.bars[i % 12], pc = pcOf(key + DEGREE[degree]);
    return { pc, name: chordName(pc), degree };
  });
}
/** How many bars the parts fill. */
export const partBars = (parts) => parts.reduce((n, p) => n + Math.ceil(p.steps.reduce((k, s) => k + (s && !Array.isArray(s) && s.len ? s.len : 1), 0) / p.perBar), 0);

// --- the fretboard ---------------------------------------------------------------------------------------------
/** Every note of these pitch classes between two frets, one per pitch (the one nearest the middle of the window),
 *  low to high: [{ s, f, m }]. */
function notesIn(pcs, lo, hi, strings = [6, 5, 4, 3, 2, 1], tuning = STD) {
  const mid = (lo + hi) / 2, best = new Map();
  for (const s of strings)
    for (let f = Math.max(0, lo); f <= hi; f++) {
      const m = openOf(tuning, s) + f;
      if (!pcs.includes(pcOf(m))) continue;
      const old = best.get(m);
      if (!old || Math.abs(f - mid) < Math.abs(old.f - mid)) best.set(m, { s, f, m });
    }
  return [...best.values()].sort((a, b) => a.m - b.m);
}
/** The position for a key: the fret of its root on the 6th string (A: 5), like the minor pentatonic box. */
export const keyPosition = (key) => pcOf(key - 4);
const windowOf = (key, pos) => { const p = pos ?? keyPosition(key); return [Math.max(0, p - 1), p + 4]; };
const tones = (pc, ivs) => ivs.map((i) => pcOf(pc + i));
const DOM7 = [0, 4, 7, 10];
const at = (n) => [n.s, n.f];
const hold = (len, step) => ({ len, step });

/** The lowest root of a chord on the 6th, 5th or 4th string: fret = pc - open string; the lowest fret wins. */
function rootPos(pc) {
  let best = null;
  for (const s of [6, 5, 4]) {
    const f = pcOf(pc - openOf(STD, s));
    if (!best || f < best[1]) best = [s, f];
  }
  return best;
}
/** A two-note boogie shape on a root: the root and the note iv semitones up, on the next string. */
const dyad = ([s, f], iv) => ({ notes: [[s, f], [s - 1, f + iv - 5]] });

/** Runs of the same chord: for each bar, its index in the run (0, 1, ...) so patterns can go up then down. */
const runIndex = (bars) => bars.map((c, i) => { let k = 0; while (i - k - 1 >= 0 && bars[i - k - 1].pc === c.pc) k++; return k; });

// --- the band ---------------------------------------------------------------------------------------------------
/** The rhythm guitar: the boogie shuffle (root and 5th, root and 6th; the 7th on beat 3), palm muted, chord names on beat 1. */
function rhythmPart(bars, feel) {
  const g = FEEL[feel], steps = [];
  for (const c of bars) {
    const r = rootPos(c.pc);
    const pat = feel === "slow"
      ? [hold(2, dyad(r, 7)), hold(1, dyad(r, 9)), hold(2, dyad(r, 7)), hold(1, dyad(r, 9)), hold(2, dyad(r, 10)), hold(1, dyad(r, 9)), hold(2, dyad(r, 7)), hold(1, dyad(r, 9))]
      : [dyad(r, 7), dyad(r, 7), dyad(r, 9), dyad(r, 9), dyad(r, 10), dyad(r, 10), dyad(r, 9), dyad(r, 9)];
    for (const x of pat) (x.len ? x.step : x).tech = "palmMute";      // short and punchy: each pair a clear new attack
    const first = pat[0].len ? pat[0].step : pat[0];
    first.chord = c.name;
    steps.push(...pat);
  }
  return { perBar: g.perBar, ...(g.swing ? { swing: g.swing } : {}), steps };
}
/** Where a bass note goes: the highest string it is within 5 frets of, else the highest string it is on at all. */
function bassPos(m) {
  for (const reach of [5, 12])
    for (const s of [1, 2, 3, 4]) {             // 1 = G, the highest
      const f = m - openOf(BASS, s);
      if (f >= 0 && f <= reach) return [s, f];
    }
  return [4, 0];
}
/** A walking bass in quarter notes: up R 3 5 6, then down ♭7 6 5 3 while the chord stays. */
function bassPart(bars, feel) {
  const g = FEEL[feel], run = runIndex(bars), steps = [];
  bars.forEach((c, i) => {
    const root = BASS[0] + pcOf(c.pc - 4);       // E1 to D#2
    const ivs = run[i] % 2 === 0 ? [0, 4, 7, 9] : [10, 9, 7, 4];
    for (const iv of ivs) steps.push(hold(g.beat, bassPos(root + iv)));
  });
  return { perBar: g.perBar, steps };
}
/** The backing band for these bars: rhythm guitar (unless you play it) and bass. */
export function bandTracks(bars, feel, { rhythm = true } = {}) {
  const out = [];
  if (rhythm) out.push({ name: "Rhythm (band)", tuning: STD, parts: [rhythmPart(bars, feel)] });
  out.push({ name: "Bass (band)", tuning: BASS, parts: [bassPart(bars, feel)] });
  return out;
}

// --- your part ------------------------------------------------------------------------------------------------------
const OPEN7 = { 9: "x02020", 2: "xx0212", 4: "020100", 7: "320001", 0: "x32310", 11: "x21202" };   // A7 D7 E7 G7 C7 B7
const frets = (pattern) => [...pattern].map((c, i) => [6 - i, c]).filter(([, c]) => c !== "x").map(([s, c]) => [s, Number(c)]);
/** A 7th chord to strum: the open shape where there is one, else the E-shape or A-shape barre. */
function seventh(pc) {
  if (OPEN7[pc]) return frets(OPEN7[pc]);
  const e = pcOf(pc - 40) || 12, a = pcOf(pc - 45) || 12;       // the root's fret on the 6th and 5th strings
  return e <= a ? [[6, e], [5, e + 2], [4, e], [3, e + 1], [2, e], [1, e]] : [[5, a], [4, a + 2], [3, a], [2, a + 2], [1, a]];
}
/** Major triads (R 3 5) on the top three strings, frets 0 to 15, within a stretch of 3 frets. */
function triadVoicings(pc) {
  const want = tones(pc, [0, 4, 7]), out = [];
  for (let a = 0; a <= 15; a++) for (let b = Math.max(0, a - 3); b <= Math.min(15, a + 3); b++) for (let c = Math.max(0, a - 3); c <= Math.min(15, a + 3); c++) {
    const ps = [pcOf(55 + a), pcOf(59 + b), pcOf(64 + c)];
    if (Math.max(a, b, c) - Math.min(a, b, c) > 3 || new Set(ps).size !== 3 || !ps.every((p) => want.includes(p))) continue;
    out.push([a, b, c]);
  }
  return out;
}
const moveCost = (x, y) => x.reduce((n, v, i) => n + Math.abs(v - y[i]), 0);
/** 6ths on the G and high E strings from a dominant 7 chord: (3rd, root), (5th, 3rd), (♭7, 5th). Low to high. */
function sixthPairs(pc) {
  const ct = tones(pc, DOM7), out = [];
  for (let g = 0; g <= 15; g++) for (let e = Math.max(0, g - 2); e <= Math.min(15, g + 1); e++) {
    const lo = 55 + g, hi = 64 + e;
    if ((hi - lo === 8 || hi - lo === 9) && ct.includes(pcOf(lo)) && ct.includes(pcOf(hi))) out.push([g, e]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

/** Your part over these bars. */
function yourPart(kind, bars, key, feel, pos) {
  const g = FEEL[feel], P = g.perBar, B = g.beat, half = P / 2, [lo, hi] = windowOf(key, pos), run = runIndex(bars);
  const steps = [];
  const base = { perBar: P, ...(g.swing ? { swing: g.swing } : {}) };
  if (kind === "jam") { for (let i = 0; i < bars.length; i++) steps.push(hold(P, null)); return { ...base, steps }; }
  if (kind === "shuffle") return rhythmPart(bars, feel);
  if (kind === "roots") {
    for (const c of bars) {
      const r = notesIn([c.pc], lo, hi, [6, 5, 4])[0] ?? notesIn([c.pc], lo, hi + 3)[0];
      steps.push(hold(P, at(r)));
    }
    return { ...base, steps };
  }
  if (kind === "sevenths") {
    for (const c of bars) { const ch = { chord: c.name, notes: seventh(c.pc) }; steps.push(hold(half, ch), hold(half, { notes: ch.notes })); }
    return { ...base, steps };
  }
  if (kind === "arps") {
    bars.forEach((c, i) => {
      const r = notesIn([c.pc], lo, hi, [6, 5, 4])[0] ?? notesIn([c.pc], lo, hi + 2)[0];
      const seq = [r];
      for (const iv of [4, 7, 10]) {
        const want = pcOf(c.pc + iv), prev = seq[seq.length - 1].m;
        seq.push(notesIn([want], lo, hi + 2).find((n) => n.m > prev) ?? notesIn([want], lo - 2, hi + 4).find((n) => n.m > prev));
      }
      (run[i] % 2 === 0 ? seq : [...seq].reverse()).forEach((n) => steps.push(hold(B, at(n))));
    });
    return { ...base, steps };
  }
  if (kind === "guide") {
    let prev = null;
    for (const c of bars) {
      const third = pcOf(c.pc + 4), choices = notesIn([third, pcOf(c.pc + 10)], lo, hi + 1, [5, 4, 3, 2]);
      const pick = !prev ? choices.filter((n) => n.m % 12 === third && n.s <= 4)[0] ?? choices[0]
        : [...choices].sort((a, b) => Math.abs(a.m - prev.m) - Math.abs(b.m - prev.m) || (b.m % 12 === third) - (a.m % 12 === third))[0];
      steps.push(hold(P, at(pick)));
      prev = pick;
    }
    return { ...base, steps };
  }
  if (kind === "triads") {
    let prev = null;
    const p = pos ?? keyPosition(key);
    for (const c of bars) {
      const vs = triadVoicings(c.pc);
      const v = !prev ? [...vs].sort((a, b) => Math.abs(Math.min(...a) - p) - Math.abs(Math.min(...b) - p))[0] : [...vs].sort((a, b) => moveCost(a, prev) - moveCost(b, prev))[0];
      const ch = { chord: c.name.replace(/7$/, ""), notes: [[3, v[0]], [2, v[1]], [1, v[2]]] };
      steps.push(hold(half, ch), hold(half, { notes: ch.notes }));
      prev = v;
    }
    return { ...base, steps };
  }
  if (kind === "sixths") {
    let prev = null;
    const p = pos ?? keyPosition(key);
    bars.forEach((c, i) => {
      const pairs = sixthPairs(c.pc);
      const near = (x) => (prev ? Math.abs(x[0] - prev[0]) : Math.abs(x[0] - (p + 1)));
      const a = [...pairs].sort((x, y) => near(x) - near(y))[0], k = pairs.indexOf(a);
      const b = run[i] % 2 === 0 ? pairs[k + 1] ?? pairs[k - 1] : pairs[k - 1] ?? pairs[k + 1];
      const ds = (x) => ({ notes: [[3, x[0]], [1, x[1]]] });
      steps.push(hold(B, ds(a)), hold(B, ds(b)), hold(half, ds(a)));
      prev = a;
    });
    return { ...base, steps };
  }
  if (kind === "land") {
    // The new chord's 3rd on beat 1, held for two beats, then four notes of the key's minor pentatonic stepping
    // towards the next chord's 3rd. None of the three 3rds is in the box, which is why landing on them is heard.
    const near = (c, prevM) => {
      const ns = notesIn([pcOf(c.pc + 4)], lo, hi + 1);
      return prevM === undefined ? ns.find((n) => n.s <= 4) ?? ns[0] : [...ns].sort((a, b) => Math.abs(a.m - prevM) - Math.abs(b.m - prevM))[0];
    };
    const scale = notesIn(tones(key, [0, 3, 5, 7, 10]), lo, hi);              // the box at the hand position
    const runLens = feel === "slow" ? [2, 1, 2, 1] : [1, 1, 1, 1];
    let t = near(bars[0]);
    bars.forEach((c, i) => {
      const next = i + 1 < bars.length ? near(bars[i + 1], t.m) : null;
      if (!next) { steps.push(hold(P, at(t))); return; }
      const above = scale.filter((n) => n.m > next.m).slice(0, 4).reverse();          // down onto the target
      const below = scale.filter((n) => n.m < next.m).slice(-4);                      // up onto the target
      const run = (t.m >= next.m ? [above, below] : [below, above]).find((r) => r.length === 4) ?? above;
      steps.push(hold(P - runLens.reduce((a, b) => a + b, 0), at(t)));
      run.forEach((n, k) => steps.push(hold(runLens[k], at(n))));
      t = next;
    });
    return { ...base, steps };
  }
  if (kind === "be") {
    // The root on the high E string with the 5th beside it on the B string, then the ♭7 and ♭3 three frets up.
    for (const c of bars) {
      const f = pcOf(c.pc - 4) || 12, ds = (x) => ({ notes: [[2, x], [1, x]] });
      steps.push(hold(1, ds(f)), hold(1, ds(f)), hold(B, ds(f + 3)), hold(B, ds(f)), hold(P - 2 - 2 * B, null));
    }
    return { ...base, steps };
  }
  return null;
}

/**
 * A blues song: { parts, band } for build().
 * opts: { key (pitch class), form, part, pos (fret of the hand position; default the key's box), bars (default 12 x choruses),
 *         choruses }
 */
export function bluesParts({ key = 9, form = "standard", part = "jam", pos, bars, choruses = 1 } = {}) {
  const f = FORMS[form], k = pcOf(key);
  if (!f || !PARTS[part]) return null;
  const n = Math.max(1, Math.min(96, bars ?? 12 * Math.max(1, Math.min(8, choruses))));
  const list = changes(form, k, n);
  const mine = yourPart(part, list, k, f.feel, pos);
  if (!mine) return null;
  return { parts: [{ name: `${NAMES[k]} blues`, ...mine }], band: bandTracks(list, f.feel, { rhythm: part !== "shuffle" && part !== "sevenths" }) };
}
/** The band for hand-written parts (lessons): opts { key, form, rhythm }. */
export function bandFor(parts, { key = 9, form = "standard", rhythm = true } = {}) {
  const f = FORMS[form] ?? FORMS.standard;
  return bandTracks(changes(form, pcOf(key), partBars(parts)), f.feel, { rhythm });
}

// --- the changes, for the Play page ---------------------------------------------------------------------------------
const QUALITY = { "": [0, 4, 7], maj: [0, 4, 7], m: [0, 3, 7], min: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 5: [0, 7], 9: [0, 4, 7, 10, 2], 6: [0, 4, 7, 9], dim: [0, 3, 6], aug: [0, 4, 8] };
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "A7", "Bbm7", "F#" -> { root, tones: [pitch classes], degrees: ["R", "3", ...] } or null. */
export function parseChord(name) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(String(name ?? "").trim());
  if (!m || !(m[3] in QUALITY)) return null;
  const root = pcOf(LETTER[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0)), ivs = QUALITY[m[3]];
  const DEG = { 0: "R", 2: "9", 3: "♭3", 4: "3", 6: "♭5", 7: "5", 8: "♯5", 9: "6", 10: "♭7", 11: "7" };
  return { name: String(name).trim(), root, letter: m[1], tones: ivs.map((i) => pcOf(root + i)), degrees: ivs.map((i) => DEG[i]) };
}
const STEPS = { R: 0, "♭9": 1, 9: 1, "♭3": 2, 3: 2, 4: 3, "♭5": 4, 5: 4, "♯5": 4, "♭6": 5, 6: 5, "♭7": 6, 7: 6 };
/** A note's name spelled from the chord: the 3 of A7 is C♯, the ♭7 of C7 is B♭. */
export function spell(pc, chord, degree) {
  const L = "CDEFGAB", i = L.indexOf(chord.letter ?? "C"), letter = L[(i + (STEPS[degree] ?? 0)) % 7];
  const acc = ((pcOf(pc - LETTER[letter]) + 6) % 12) - 6;
  return letter + (["𝄫", "♭", "", "♯", "𝄪"][acc + 2] ?? "");
}
/** The chord symbols of a song in time order: [{ tick, name }]. The band's names win (they say A7 where your triad says A). */
export function chordTimeline(song) {
  const seen = new Map(), tracks = [...(song.tracks ?? [])].sort((a, b) => !!b.backing - !!a.backing);
  for (const t of tracks)
    for (const b of t.beats ?? []) if (b.chord && !seen.has(b.tick) && parseChord(b.chord)) seen.set(b.tick, b.chord);
  return [...seen].map(([tick, name]) => ({ tick, name })).sort((a, b) => a.tick - b.tick);
}
const INTERVAL = ["R", "♭9", "9", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7"];
/**
 * How a note sounds over a chord in a blues: "chord" (a chord tone), "blue" (in the key's blues scale or the chord's
 * major pentatonic: a good note to pass through), or "outside". Returns { kind, degree } (degree from the chord root).
 */
export function noteOverChord(midi, chord, keyPc) {
  const pc = pcOf(midi), iv = pcOf(pc - chord.root);
  if (chord.tones.includes(pc)) return { kind: "chord", degree: chord.degrees[chord.tones.indexOf(pc)] };
  const blues = [0, 3, 5, 6, 7, 10].map((i) => pcOf(keyPc + i)), majPent = [0, 2, 4, 7, 9].map((i) => pcOf(chord.root + i));
  return { kind: blues.includes(pc) || majPent.includes(pc) ? "blue" : "outside", degree: INTERVAL[iv] };
}
