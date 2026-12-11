// Lessons (Phase 13): a course of short lessons, each a list of steps, plus the pure logic behind them
// (a run's pass/fail against a step's goal, and lesson progress). The pages are in learn.js.
//
// A step is one of:
//   read   { title, html, fig? }                       - explanation; done when opened
//   quiz   { title, q, options, answer, why }          - done when answered right
//   notes  { title, html, targets: [[s, f]...], fig? } - play each note in turn on the guitar (live pitch)
//   chord  { title, html, chord }                      - strum a chord; done when Chord Check passes it
//   play   { title, html, bpm, parts, goal }           - a play-along on the Play page, scored live;
//            goal = { right | onTime: percent, speed: percent }; done when a full run meets the goal
// fig = { type: "neck", lo, hi, dots: [{ s, f, label, root }] } | { type: "tab", perBar, steps } | { type: "chords", names }
//
// All lesson material is original, apart from one public-domain melody (Beethoven's "Ode to Joy" theme, 1824).
import * as T from "./theory.js";
import { build, CH, rep, spaced } from "./exercises.js";

const STD = [40, 45, 50, 55, 59, 64];
const midiOf = (s, f, tuning = STD) => tuning[tuning.length - s] + f;
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const noteLabel = (s, f) => { const m = midiOf(s, f); return NAMES[m % 12] + (Math.floor(m / 12) - 1); };
export const stringName = (s) => ["", "1st string (high E, thinnest)", "2nd string (B)", "3rd string (G)", "4th string (D)", "5th string (A)", "6th string (low E, thickest)"][s];

/** Chord Check selection for the chords lessons ask for: [root pitch class, type index, shape (1 = open)]. */
export const CHORD_CHECK = { Em: [4, 1, 1], Am: [9, 1, 1], G: [7, 0, 1], C: [0, 0, 1], D: [2, 0, 1], E5: [4, 4, 1], A5: [9, 4, 1] };
/** A chord box for the diagram in chords.js, from the exercise shapes. */
export function chordFigure(name) {
  const sh = CH[name];
  if (!sh) return null;
  const frets = [-1, -1, -1, -1, -1, -1];                  // 6th string first
  for (const [s, f] of sh.notes) frets[6 - s] = f;
  const used = frets.filter((f) => f > 0);
  return { name, shapeName: "open", frets, firstFret: 1, lastFret: Math.max(3, ...used),
    notes: frets.map((f, i) => (f < 0 ? "" : noteLabel(6 - i, f))), fretString: frets.map((f) => (f < 0 ? "x" : f)).join("") };
}

// --- shared material ---
const q = (n) => ({ len: 2, step: n }), dq = (n) => ({ len: 3, step: n }), e = (n) => ({ len: 1, step: n }), h = (n) => ({ len: 4, step: n });
const E4 = [1, 0], F4 = [1, 1], G4 = [1, 3], C4 = [2, 1], D4 = [2, 3];
// "Ode to Joy" theme (Beethoven, 1824 - public domain), on the two thinnest strings, eighth-note grid
const ODE = [q(E4), q(E4), q(F4), q(G4), q(G4), q(F4), q(E4), q(D4), q(C4), q(C4), q(D4), q(E4), dq(E4), e(D4), h(D4),
             q(E4), q(E4), q(F4), q(G4), q(G4), q(F4), q(E4), q(D4), q(C4), q(C4), q(D4), q(E4), dq(D4), e(C4), h(C4)];
const BOX = T.positionNotes(T.pattern("minorpent"), STD, 9, "box", 0).map((n) => [n.s, n.f]);
// An original two-bar phrase in A minor pentatonic box 1: down from G to A, then an answer that settles on A.
const LICK = [[2, 8], [1, 5], [2, 8], [2, 5], [3, 7], [3, 5], q([4, 7]), [3, 5], [3, 7], [2, 5], [3, 7], q([3, 5]), q([4, 7])];
const HAMMER = [[6, 8], [5, 7], [4, 7], [3, 7], [2, 8], [1, 8]].flatMap(([s, f]) => [[s, 5, "hammerPull"], [s, f]]);
const PULL = [[1, 8], [2, 8], [3, 7], [4, 7], [5, 7], [6, 8]].flatMap(([s, f]) => [[s, f, "hammerPull"], [s, 5]]);
const neckDots = (list, rootPc = -1) => list.map(([s, f]) => ({ s, f, label: noteLabel(s, f).replace(/\d+$/, ""), root: midiOf(s, f) % 12 === rootPc }));

export const UNITS = [
  { id: "first", title: "First notes", blurb: "The strings, reading TAB, and playing in time." },
  { id: "chords", title: "First chords", blurb: "Five open chords and changing between them in time." },
  { id: "lead", title: "First lead guitar", blurb: "The minor pentatonic box, a first lick, hammer-ons and pull-offs." },
];

export const LESSONS = [
  // ---------------------------------------------------------------- Unit 1
  { id: "strings", unit: "first", title: "Your guitar's six strings", minutes: 5,
    summary: "Name and number the strings, play each one, then play them in time with the click.",
    steps: [
      { kind: "read", title: "Six strings",
        html: `<p>Strings are numbered from the <b>thinnest</b>: string 1 is the thin high E, nearest the floor as you play; string 6 is the thick low E, nearest your face.</p>
          <p>In standard tuning, from thickest to thinnest, they are <b>E A D G B E</b>. To remember the order: <i>Every Amp Does Get Better Eventually</i>.</p>`,
        fig: { type: "neck", lo: 0, hi: 4, dots: [6, 5, 4, 3, 2, 1].map((s) => ({ s, f: 0, label: noteLabel(s, 0).replace(/\d+$/, ""), root: false })) } },
      { kind: "quiz", title: "Quick check", q: "Which one is string 1?",
        options: ["The thickest string (low E)", "The thinnest string (high E)", "The G string, in the middle"], answer: 1,
        why: "Strings are counted from the thinnest: string 1 is the high E, string 6 the low E." },
      { kind: "notes", title: "Play each open string",
        html: `<p>Pick each string on its own without pressing any frets, thickest to thinnest. Let it ring until it lights up.</p>
          <p class="hint">If a string won't light up it may be out of tune: <a href="#/tuner">check it with the tuner</a>.</p>`,
        targets: [[6, 0], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0]] },
      { kind: "play", title: "Open strings in time", bpm: 60, goal: { right: 75, speed: 100 },
        html: `<p>The same six strings, one per click: thickest to thinnest, then back. Play each note as it reaches the line on the highway.</p>
          <p class="hint">Press Play and listen to the count-in. Notes on plays each note for you; turn it off once you know the pattern.</p>`,
        parts: [{ name: "Thick to thin", perBar: 4, steps: [6, 5, 4, 3, 2, 1].map((s) => [s, 0]) },
                { name: "Thin to thick", perBar: 4, steps: [1, 2, 3, 4, 5, 6].map((s) => [s, 0]) }] },
    ] },
  { id: "tab", unit: "first", title: "Reading TAB", minutes: 8,
    summary: "How TAB shows strings and frets, how to fret a clean note, and a first melody.",
    steps: [
      { kind: "read", title: "How TAB works",
        html: `<p>TAB (tablature) shows where your fingers go. Each line is a string, and the <b>top line is string 1</b> (the thinnest), as if the guitar lay on your lap and you looked down at it.</p>
          <p>A number is the fret to press on that string; <b>0</b> means play it open. Read left to right.</p>`,
        fig: { type: "tab", perBar: 8, steps: [[1, 0], [1, 1], [1, 3], [2, 0], [2, 1], [2, 3], [3, 0], [3, 2]] } },
      { kind: "quiz", title: "Quick check", q: "In TAB, what does a 3 on the bottom line mean?",
        options: ["String 1, fret 3", "String 6, fret 3", "Play string 3 open"], answer: 1,
        why: "The bottom line is string 6, the thickest. The number is the fret: press just behind the 3rd fret." },
      { kind: "read", title: "Fretting a note",
        html: `<ul><li>Press with your fingertip just <b>behind</b> the fret (the metal bar), not on top of it.</li>
          <li>Keep your thumb on the back of the neck, roughly behind your second finger.</li>
          <li>Press only as hard as you need for a clear note. A buzz means you are too far from the fret or not pressing quite enough.</li>
          <li>One finger per fret: finger 1 plays fret 1, finger 3 plays fret 3.</li></ul>`,
        fig: { type: "neck", lo: 0, hi: 4, dots: neckDots([[1, 0], [1, 1], [1, 3], [2, 1], [2, 3]]) } },
      { kind: "notes", title: "Find these notes",
        html: `<p>Play each note in turn. These five notes are all you need for the melody that comes next.</p>`,
        targets: [[2, 1], [2, 3], [1, 0], [1, 1], [1, 3]] },
      { kind: "play", title: "First melody: Ode to Joy", bpm: 80, goal: { right: 70, speed: 100 },
        html: `<p>A melody by Beethoven (1824, public domain) on the two thinnest strings, using frets 0, 1 and 3.</p>
          <p class="hint">Listen through once first with Notes on. If it's too quick, practise at 75% speed; the goal counts at full speed.</p>`,
        parts: [{ name: "Ode to Joy", perBar: 8, steps: ODE }] },
    ] },
  { id: "time", unit: "first", title: "Playing in time", minutes: 6,
    summary: "Beats, quarter and eighth notes, rests, and how the live feedback scores your timing.",
    steps: [
      { kind: "read", title: "The beat",
        html: `<p>Music has a steady pulse, the <b>beat</b>; the click marks it. In 4/4 a bar has four beats: count them aloud, <b>1 2 3 4</b>.</p>
          <ul><li><b>Quarter notes</b>: one note per beat, one per click.</li>
          <li><b>Eighth notes</b>: two per beat. Count <b>1 &amp; 2 &amp; 3 &amp; 4 &amp;</b>, with the numbers on the clicks and each "&amp;" exactly halfway.</li>
          <li><b>Rests</b>: silence. Keep counting through them.</li></ul>`,
        fig: { type: "tab", perBar: 4, steps: [[4, 0], [4, 0], [4, 0], [4, 0]] } },
      { kind: "quiz", title: "Quick check", q: "How many eighth notes fit in one bar of 4/4?",
        options: ["4", "8", "16"], answer: 1, why: "Four beats, two eighth notes per beat." },
      { kind: "read", title: "How you're scored",
        html: `<p>With Feedback on, every note is marked as you play:</p>
          <ul><li><b class="ok">&#10003; On time</b>: within 60 ms of the beat. The Score counts these.</li>
          <li><b class="warn">&#9664; Early</b> or <b class="warn">&#9654; Late</b>: the right note, off the beat. The meter shows by how much.</li>
          <li><b class="bad">&#10007; Wrong</b>: a different note. <b>&ndash; Missed</b>: nothing heard.</li></ul>
          <p class="hint">If nearly every note comes out early, or nearly every one late, by about the same amount, <a href="#/calibrate">calibrate timing</a>: every setup has its own delay.</p>` },
      { kind: "play", title: "Quarters, eighths and rests", bpm: 70, goal: { onTime: 60, speed: 100 },
        html: `<p>One string, open D (string 4), so all your attention goes on timing. Two bars of quarters, two of eighths, then notes with rests between.</p>
          <p class="hint">This goal counts notes <b>on time</b>, not just right notes.</p>`,
        parts: [{ name: "Quarters", perBar: 4, steps: rep([[4, 0]], 8) }, { name: "Eighths", perBar: 8, steps: rep([[4, 0]], 16) },
                { name: "With rests", perBar: 4, steps: rep([[4, 0], null], 4) }] },
    ] },
  // ---------------------------------------------------------------- Unit 2
  { id: "emam", unit: "chords", title: "First chords: Em and Am", minutes: 8,
    summary: "Read a chord diagram, play E minor and A minor, then switch between them in time.",
    steps: [
      { kind: "read", title: "Reading a chord diagram",
        html: `<p>A chord diagram is the neck standing upright, facing you.</p>
          <ul><li>Vertical lines are strings, <b>string 6 on the left</b>. Horizontal lines are frets; the thick top line is the nut.</li>
          <li>A dot is where a finger goes. <b>&#9675;</b> above a string: play it open. <b>&times;</b>: don't play it.</li></ul>
          <p><b>E minor</b> needs two fingers: fingers 2 and 3 on fret 2 of strings 5 and 4. Strum all six strings.</p>`,
        fig: { type: "chords", names: ["Em"] } },
      { kind: "chord", title: "Strum E minor", chord: "Em",
        html: `<p>Make the shape, strum all six strings once, and let it ring. Every string is checked. If one is marked, adjust that finger and strum again.</p>` },
      { kind: "read", title: "A minor",
        html: `<p><b>A minor</b>: the same two-finger shape moved over by one string (fingers 2 and 3 on fret 2 of strings 4 and 3), plus finger 1 on fret 1 of string 2.</p>
          <p>Strum from string 5: string 6 is not played.</p>`,
        fig: { type: "chords", names: ["Em", "Am"] } },
      { kind: "chord", title: "Strum A minor", chord: "Am",
        html: `<p>Strum strings 5 to 1 and let them ring. Arch your fingers so they don't touch the open strings next to them.</p>` },
      { kind: "play", title: "Em and Am in time", bpm: 70, goal: { right: 70, speed: 100 },
        html: `<p>One chord per bar: strum on beat 1 and let it ring for four beats. Use the ringing beats to get your fingers ready for the next chord.</p>`,
        parts: [{ perBar: 4, steps: spaced(rep([CH.Em, CH.Am], 4), 4) }] },
    ] },
  { id: "gcd", unit: "chords", title: "G, C and D", minutes: 10,
    summary: "Three chords that go together, which strings to strum for each, and a progression.",
    steps: [
      { kind: "read", title: "Three chords that belong together",
        html: `<p>G, C and D are the I, IV and V chords of G major (see <a href="#/theory/major/7">Scales &amp; Theory</a>), and between them they fit an enormous number of songs.</p>
          <ul><li><b>G</b>: strum all six strings.</li><li><b>C</b>: strum from string 5 (&times; on string 6).</li><li><b>D</b>: strum the four thinnest strings, from string 4.</li></ul>`,
        fig: { type: "chords", names: ["G", "C", "D"] } },
      { kind: "quiz", title: "Quick check", q: "Which strings do you strum for D?",
        options: ["All six", "Strings 5 to 1", "Strings 4 to 1"], answer: 2,
        why: "The D shape's lowest note is the open D string (string 4); strings 6 and 5 are not played." },
      { kind: "chord", title: "Strum G", chord: "G", html: `<p>Strum all six strings and let them ring.</p>` },
      { kind: "chord", title: "Strum C", chord: "C", html: `<p>Strum from string 5. Keep finger 1 arched so the open 1st string rings.</p>` },
      { kind: "chord", title: "Strum D", chord: "D", html: `<p>Strum strings 4 to 1 only.</p>` },
      { kind: "play", title: "G, C, D, G", bpm: 70, goal: { right: 65, speed: 100 },
        html: `<p>One chord per bar, strummed on beat 1. Twice through.</p>`,
        parts: [{ perBar: 4, steps: spaced(rep([CH.G, CH.C, CH.D, CH.G], 2), 4) }] },
    ] },
  { id: "changes", unit: "chords", title: "Changing chords in time", minutes: 10,
    summary: "How to change chords smoothly, then faster changes and a strum on every beat.",
    steps: [
      { kind: "read", title: "Smooth changes",
        html: `<ul><li><b>Look ahead</b>: know the next chord before you need it.</li>
          <li><b>Move the fingers together</b>, as one shape, not one at a time.</li>
          <li><b>Keep fingers that don't need to move.</b> From C to Am only finger 3 moves (string 5 to string 3); fingers 1 and 2 stay put.</li>
          <li><b>Practise the change, not the song</b>: switch between two chords for a minute and count the clean changes. Try to beat it next time.</li>
          <li>On the Play page: slow down with Speed, loop the hard bars, and turn on Trainer to speed up a little each time round.</li></ul>`,
        fig: { type: "chords", names: ["C", "Am"] } },
      { kind: "play", title: "C and Am, two beats each", bpm: 60, goal: { right: 65, speed: 100 },
        html: `<p>A chord every two beats: strum on beats 1 and 3.</p>`,
        parts: [{ perBar: 4, steps: spaced(rep([CH.C, CH.Am], 4), 2) }] },
      { kind: "play", title: "Em, Am, C, G", bpm: 60, goal: { right: 60, speed: 100 },
        html: `<p>Four chords, two beats each. The change from C to G moves every finger: look ahead to it.</p>`,
        parts: [{ perBar: 4, steps: spaced(rep([CH.Em, CH.Am, CH.C, CH.G], 2), 2) }] },
      { kind: "play", title: "Strum every beat", bpm: 70, goal: { right: 60, speed: 100 },
        html: `<p>Four down-strums per chord, one on every click. Keep your strumming hand moving even while the other hand changes.</p>`,
        parts: [{ perBar: 4, steps: [CH.G, CH.C, CH.D, CH.G].flatMap((c) => rep([c], 4)) }] },
    ] },
  // ---------------------------------------------------------------- Unit 3
  { id: "pent", unit: "lead", title: "The minor pentatonic scale", minutes: 10,
    summary: "The five-note scale behind countless solos: its first box, and a first lick.",
    steps: [
      { kind: "read", title: "Five notes",
        html: `<p>The <b>minor pentatonic</b> has five notes: the root, &#9837;3, 4, 5 and &#9837;7. In A they are <b>A C D E G</b>.</p>
          <p>Its first box sits at fret 5, two notes on every string. Finger 1 plays every fret-5 note, finger 3 fret 7, finger 4 fret 8. The pink notes are A, the root.</p>
          <p class="hint"><a href="#/theory/minorpent/9/box/0">See it in Scales &amp; Theory</a>, in any key.</p>`,
        fig: { type: "neck", lo: 4, hi: 9, dots: neckDots(BOX, 9) } },
      { kind: "notes", title: "The box, lowest strings",
        html: `<p>Play the box from the bottom, one note at a time: strings 6, 5 and 4.</p>`,
        targets: BOX.slice(0, 6) },
      { kind: "play", title: "The box up and down", bpm: 70, goal: { right: 75, speed: 100 },
        html: `<p>All twelve notes up, then back down, one per beat.</p>`,
        parts: [{ name: "Up", perBar: 4, steps: BOX }, { name: "Down", perBar: 4, steps: [...BOX].reverse() }] },
      { kind: "read", title: "From scale to music",
        html: `<p>A scale turns into music when you leave space, repeat an idea and end on the root.</p>
          <p>This short phrase walks down the box from G to A, then answers itself and settles on A.</p>`,
        fig: { type: "tab", perBar: 8, steps: LICK } },
      { kind: "play", title: "Your first lick", bpm: 70, goal: { right: 65, speed: 100 },
        html: `<p>The phrase twice through, in eighth notes. Let the last A ring.</p>`,
        parts: [{ perBar: 8, steps: [...LICK, ...LICK] }] },
    ] },
  { id: "legato", unit: "lead", title: "Hammer-ons and pull-offs", minutes: 8,
    summary: "Sound notes without picking them, in the pentatonic box.",
    steps: [
      { kind: "read", title: "Notes without picking",
        html: `<ul><li><b>Hammer-on (h)</b>: pick a note, then bring another finger down hard on a higher fret of the same string. The second note sounds without being picked.</li>
          <li><b>Pull-off (p)</b>: the reverse. With both fingers down, pick the higher note, then pull the top finger off with a slight sideways flick so the lower note sounds.</li></ul>
          <p>Hammered and pulled notes are quieter than picked ones: hammer firmly and flick the pull-offs so they ring clearly.</p>
          <p class="hint">For now, feedback checks the note, not how you played it. Technique checks come in a later update.</p>`,
        fig: { type: "tab", perBar: 8, steps: HAMMER.slice(0, 8) } },
      { kind: "notes", title: "Try it",
        html: `<p>Pick fret 5 on string 3 (C), hammer your third finger onto fret 7 (D) without picking again, then pull it off back to fret 5.</p>`,
        targets: [[3, 5], [3, 7], [3, 5]] },
      { kind: "play", title: "Hammer-ons and pull-offs in the box", bpm: 60, goal: { right: 60, speed: 100 },
        html: `<p>Up the box hammering, down it pulling off. Pick only the first note of each pair.</p>`,
        parts: [{ name: "Hammer", perBar: 8, steps: HAMMER }, { name: "Pull", perBar: 8, steps: PULL }] },
    ] },
];

export const lessonById = (id) => LESSONS.find((l) => l.id === id) ?? null;

// --- play-along songs: "ex-les-<lesson>-<step>-<bpm>" opens a play step on the Play page ---
export const isLessonSong = (id) => String(id).startsWith("ex-les-");
export const lessonSongId = (lessonId, step, bpm) => `ex-les-${lessonId}-${step}-${bpm}`;
export function parseLessonSongId(id) {
  const m = /^ex-les-([a-z0-9]+)-(\d+)-(\d+)$/.exec(String(id));
  if (!m) return null;
  const lesson = lessonById(m[1]), step = Number(m[2]);
  if (!lesson || lesson.steps[step]?.kind !== "play") return null;
  return { lesson, step, bpm: Math.max(30, Math.min(240, Number(m[3]))) };
}
/** The song of a lesson play step id, or null. */
export function lessonSong(id) {
  const p = parseLessonSongId(id);
  if (!p) return null;
  const st = p.lesson.steps[p.step];
  return build(st.title, p.bpm, st.parts, STD, p.lesson.title);
}
/** A short song for a TAB figure. */
export const figureSong = (fig) => build("", 80, [{ perBar: fig.perBar, steps: fig.steps }], STD, "");

/** The notes the judge will score in a run: one per beat with a note that isn't tied, in play order. */
export function expectedEvents(song, track = 0, order = null) {
  const beats = song.tracks[track].beats, ms = song.measures;
  const bars = order ? order.map((m) => m.song) : ms.map((_, i) => i);
  let n = 0;
  for (const i of bars) {
    const a = ms[i].tick, b = ms[i + 1]?.tick ?? Infinity;
    n += beats.filter((x) => x.tick >= a && x.tick < b && (x.notes ?? []).some((nt) => !nt.tie)).length;
  }
  return n;
}

/** What a goal asks for, in words. */
export function goalText(goal) {
  const pct = goal.onTime ?? goal.right ?? 70, speed = goal.speed ?? 100;
  return `${pct}% ${goal.onTime ? "on time" : "right notes"}${speed >= 100 ? " at full speed" : ` at ${speed}% speed or faster`}`;
}

/**
 * Did a run meet a goal?
 * run = { counts: { hit, early, late, wrong, missed }, expected, minSpeed (1 = 100 %), complete, looped }
 * A run counts only if it was played from the start to the end without the loop and at the goal's speed or faster.
 * Notes the judge never reported are counted as missed.
 */
export function evaluateRun(run, goal) {
  const c = { hit: 0, early: 0, late: 0, wrong: 0, missed: 0, ...run.counts };
  const judged = c.hit + c.early + c.late + c.wrong + c.missed, n = Math.max(judged, run.expected || 0);
  const pct = (x) => (n ? Math.round((100 * x) / n) : 0);
  const rightPct = pct(c.hit + c.early + c.late), onTimePct = pct(c.hit);
  const kind = goal.onTime ? "onTime" : "right", need = goal.onTime ?? goal.right ?? 70, got = kind === "onTime" ? onTimePct : rightPct;
  const speed = Math.round((run.minSpeed ?? 1) * 100), needSpeed = goal.speed ?? 100;
  let reason = "";
  if (!run.complete || run.looped) reason = "Only a run from the start to the end, with the loop off, counts towards the goal.";
  else if (speed < needSpeed) reason = `You played at ${speed}% speed. The goal counts at ${needSpeed}%.`;
  else if (got < need) reason = `${got}% ${kind === "onTime" ? "on time" : "right notes"}: the goal is ${need}%.`;
  return { passed: !reason, kind, pct: got, need, rightPct, onTimePct, notes: n, speed, reason };
}

// --- progress: { version, lessons: { <id>: { steps: { <i>: { done, best, at } }, completedAt } } } ---
export const emptyProgress = () => ({ version: 1, lessons: {} });
/** Today on this computer, YYYY-MM-DD. */
export const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const stepRecord = (prog, lessonId, i) => prog?.lessons?.[lessonId]?.steps?.[i] ?? null;
/** Record a step result (keeps the best score and the first completion). Returns the same progress object. */
export function recordStep(prog, lessonId, i, { done = false, best, at = localDate() } = {}) {
  prog.lessons ??= {};
  const L = (prog.lessons[lessonId] ??= { steps: {} }), old = L.steps[i] ?? {};
  const rec = { done: !!(old.done || done), at: old.done && !done ? old.at : at };
  const b = Math.max(old.best ?? -1, best ?? -1);
  if (b >= 0) rec.best = b;
  L.steps[i] = rec;
  const lesson = lessonById(lessonId);
  if (lesson && !L.completedAt && lesson.steps.every((_, k) => L.steps[k]?.done)) L.completedAt = at;
  return prog;
}
export function lessonStatus(prog, lesson) {
  const done = lesson.steps.filter((_, i) => stepRecord(prog, lesson.id, i)?.done).length;
  const next = lesson.steps.findIndex((_, i) => !stepRecord(prog, lesson.id, i)?.done);
  return { done, total: lesson.steps.length, complete: done === lesson.steps.length, started: done > 0, next: next < 0 ? 0 : next };
}
/** The lesson to continue: the first started and unfinished one, else the first not complete. */
export function nextLesson(prog) {
  const st = LESSONS.map((l) => [l, lessonStatus(prog, l)]);
  const hit = st.find(([, s]) => s.started && !s.complete) ?? st.find(([, s]) => !s.complete);
  return hit ? { lesson: hit[0], step: hit[1].next, status: hit[1] } : null;
}
