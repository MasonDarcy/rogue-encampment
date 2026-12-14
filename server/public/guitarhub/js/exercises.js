// Built-in exercises and scales (Phase 11): songs generated from patterns, all original.
// An exercise is named by an id like "ex-scale-minorpent-9-8-80" (kind, options, key, notes per bar, bpm),
// so it can be opened on the Play page without being stored in the library.
import * as T from "./theory.js";
import { TUNINGS } from "./tuner.js";
import { bluesParts, FORMS, PARTS, KEY_NAMES } from "./blues.js";

export const KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const SCALES = {
  major: ["Major", [0, 2, 4, 5, 7, 9, 11]], minor: ["Natural minor", [0, 2, 3, 5, 7, 8, 10]],
  harmonic: ["Harmonic minor", [0, 2, 3, 5, 7, 8, 11]], minorpent: ["Minor pentatonic", [0, 3, 5, 7, 10]],
  majorpent: ["Major pentatonic", [0, 2, 4, 7, 9]], blues: ["Blues", [0, 3, 5, 6, 7, 10]],
  dorian: ["Dorian", [0, 2, 3, 5, 7, 9, 10]], mixolydian: ["Mixolydian", [0, 2, 4, 5, 7, 9, 10]],
  arpmaj: ["Major arpeggio", [0, 4, 7]], arpmin: ["Minor arpeggio", [0, 3, 7]], arp7: ["Dominant 7 arpeggio", [0, 4, 7, 10]],
};
/** Notes per 4/4 bar. */
export const LENGTHS = { 4: "Quarters", 8: "Eighths", 12: "Triplets", 16: "Sixteenths" };

const OPEN = [64, 59, 55, 50, 45, 40];              // string 1..6
const BAR = 3840;
const midi = (s, f) => OPEN[s - 1] + f;

/** One position of a scale, low to high: [string, fret], from the root on the 6th string. */
export function scaleShape(scale, key) {
  const root = (key - 4 + 12) % 12, steps = SCALES[scale][1];
  const lo = Math.max(0, root - 1), hi = Math.max(root + 3, 4);
  const out = [];
  for (let s = 6; s >= 1; s--)
    for (let f = lo; f <= hi; f++) {
      const m = midi(s, f);
      if (!steps.includes((((m - key) % 12) + 12) % 12) || m < midi(6, root)) continue;
      if (!out.length || m > midi(...out[out.length - 1])) out.push([s, f]);
    }
  return out;
}

// --- building blocks: steps are [string, fret, tech?] | null (rest) | { chord, notes: [[s, f]...] },
// or { len, step } for a step that lasts len grid slots (a held note, a dotted rhythm). Steps should not cross a bar line.
// band: backing tracks { name, tuning, parts } (blues.js), played by the app's band voice; the bars come from parts.
export function build(title, bpm, parts, tuning = [40, 45, 50, 55, 59, 64], artist = "Exercise", band = []) {
  const song = { format: "gne-song", version: 1, ppq: 960, title, artist, album: "",
    source: { file: "built-in exercise", format: "exercise", importedAt: "" },
    tempos: [{ tick: 0, bpm }], measures: [], tracks: [{ name: "Guitar", tuning: [...tuning], capo: 0, beats: [] }] };
  fill(song, song.tracks[0], parts, tuning, true);
  for (const b of band) {
    const t = { name: b.name, tuning: [...b.tuning], capo: 0, backing: true, beats: [] };
    fill(song, t, b.parts, b.tuning, false);
    song.tracks.push(t);
  }
  return song;
}
function fill(song, track, parts, tuning, measures) {
  const midi = (s, f) => tuning[tuning.length - s] + f;
  const beats = track.beats;
  let tick = 0;
  for (const { name, perBar, steps, swing } of parts) {
    const slot = BAR / perBar;
    let used = 0;                                   // grid slots used so far in this part
    const put = (raw, first) => {
      const held = raw && !Array.isArray(raw) && raw.len, len = held ? raw.len : 1, st = held ? raw.step : raw;
      if (measures && used % perBar === 0)
        song.measures.push({ tick, num: 4, den: 4, ...(first && name ? { section: name } : {}), ...(swing ? { swing } : {}) });
      const b = { tick, dur: slot * len };
      if (st && Array.isArray(st)) b.notes = [{ s: st[0], f: st[1], midi: midi(st[0], st[1]), ...(st[2] ? { tech: [st[2]] } : {}) }];
      else if (st) {
        if (st.chord) b.chord = st.chord;
        b.notes = st.notes.map(([s, f]) => ({ s, f, midi: midi(s, f), ...(st.tech ? { tech: [st.tech] } : {}) }));
      }
      beats.push(b);
      tick += slot * len; used += len;
    };
    steps.forEach((st, i) => put(st, i === 0));
    while (used % perBar) put(null, false);
  }
}
export const shape = (name, frets) => ({ chord: name, notes: [...frets].map((c, i) => [6 - i, c]).filter(([, c]) => c !== "x").map(([s, c]) => [s, Number(c)]) });
export const CH = { G: shape("G", "320003"), C: shape("C", "x32010"), D: shape("D", "xx0232"), Em: shape("Em", "022000"), Am: shape("Am", "x02210"),
  E: shape("E", "022100"), A: shape("A", "x02220"), F: shape("F", "133211"), Bm: shape("Bm", "x24432"),
  E5: shape("E5", "022xxx"), A5: shape("A5", "x022xx"), G5: shape("G5", "355xxx"), C5: shape("C5", "x355xx"), D5: shape("D5", "x577xx"),
  A7: shape("A7", "x02020"), D7: shape("D7", "xx0212"), E7: shape("E7", "020100") };
export const rep = (a, n) => Array.from({ length: n }, () => a).flat();
/** x on the beat, then rests: a chord every perBar/n steps. */
export const spaced = (list, gap) => list.flatMap((c) => [c, ...Array(gap - 1).fill(null)]);

/** The fixed exercises, grouped. make() returns a song. */
export const EXERCISES = [
  // Quick tests: what the live feedback should find easy; good for checking the setup
  { id: "open", group: "Quick tests", name: "Open strings", bpm: 70, about: "Every open string, thick to thin and back. Checks tuning and that each string is heard.",
    make: (bpm) => build("Open strings", bpm, [{ name: "Up", perBar: 4, steps: [6, 5, 4, 3, 2, 1, 1, 2].map((s) => [s, 0]) }, { name: "Down", perBar: 4, steps: [3, 4, 5, 6, 6, 5, 4, 3].map((s) => [s, 0]) }]) },
  { id: "onbeat", group: "Quick tests", name: "One note on the beat", bpm: 80, about: "The same note on every beat. Checks timing: after calibrating, these should be hits.",
    make: (bpm) => build("One note on the beat", bpm, [{ name: "Every beat", perBar: 4, steps: rep([[5, 3]], 16) }]) },
  { id: "everystring", group: "Quick tests", name: "Fret 5 on every string", bpm: 70, about: "Fretted notes across all strings.",
    make: (bpm) => build("Fret 5 on every string", bpm, [{ perBar: 4, steps: [6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 5].map((s) => [s, 5]) }]) },
  { id: "rests", group: "Quick tests", name: "Notes and rests", bpm: 80, about: "Play, rest, play. Nothing should be marked while you rest.",
    make: (bpm) => build("Notes and rests", bpm, [{ perBar: 4, steps: rep([[6, 3], null, [5, 2], null], 4) }]) },
  { id: "ladder", group: "Quick tests", name: "Speed ladder", bpm: 70, about: "Four notes as quarters, eighths, triplets, then sixteenths. Shows where feedback starts to lose you.",
    make: (bpm) => build("Speed ladder", bpm, [[4, "Quarters"], [8, "Eighths"], [12, "Triplets"], [16, "Sixteenths"]].map(([n, name]) =>
      ({ name, perBar: n, steps: Array.from({ length: 2 * n }, (_, i) => [[4, 5], [4, 7], [3, 5], [3, 7]][i % 4]) }))) },
  // Technique
  { id: "spider", group: "Technique", name: "Chromatic 1-2-3-4", bpm: 70, about: "One finger per fret on every string, frets 5 to 8.",
    make: (bpm) => build("Chromatic 1-2-3-4", bpm, [{ name: "Up", perBar: 8, steps: [6, 5, 4, 3, 2, 1].flatMap((s) => [5, 6, 7, 8].map((f) => [s, f])) }, { name: "Down", perBar: 8, steps: [1, 2, 3, 4, 5, 6].flatMap((s) => [8, 7, 6, 5].map((f) => [s, f])) }]) },
  { id: "skip", group: "Technique", name: "String skipping", bpm: 70, about: "Jumps over a string each time.",
    make: (bpm) => build("String skipping", bpm, [{ perBar: 8, steps: rep([[6, 5], [4, 5], [5, 5], [3, 5], [4, 7], [2, 5], [3, 7], [1, 5]], 4) }]) },
  { id: "hammer", group: "Technique", name: "Hammer-ons and pull-offs", bpm: 70, about: "A minor pentatonic: pick the first of each pair, hammer or pull the second.",
    make: (bpm) => build("Hammer-ons and pull-offs", bpm, [{ name: "Hammer", perBar: 8, steps: [[6, 8], [5, 7], [4, 7], [3, 7], [2, 8], [1, 8]].flatMap(([s, f]) => [[s, 5, "hammerPull"], [s, f]]) },
      { name: "Pull", perBar: 8, steps: [[1, 8], [2, 8], [3, 7], [4, 7], [5, 7], [6, 8]].flatMap(([s, f]) => [[s, f, "hammerPull"], [s, 5]]) }]) },
  { id: "slides", group: "Technique", name: "Slides", bpm: 70, about: "Pick the first note and slide to the second.",
    make: (bpm) => build("Slides", bpm, [{ perBar: 4, steps: rep([[4, 5, "slide"], [4, 7], [3, 5, "slide"], [3, 7]], 4) }]) },
  { id: "palm", group: "Technique", name: "Palm-muted eighths", bpm: 90, about: "Steady palm mutes on the low strings.",
    make: (bpm) => build("Palm-muted eighths", bpm, [{ perBar: 8, steps: [...rep([[6, 0, "palmMute"]], 8), ...rep([[6, 3, "palmMute"]], 8), ...rep([[5, 0, "palmMute"]], 8), ...rep([[6, 0, "palmMute"]], 8)] }]) },
  { id: "muted", group: "Technique", name: "Muted strums", bpm: 80, about: "Chord, then three muted strums.",
    make: (bpm) => build("Muted strums", bpm, [{ perBar: 4, steps: rep([CH.Em, { notes: [[6, 0], [5, 0], [4, 0], [3, 0]], tech: "dead" }, { notes: [[6, 0], [5, 0], [4, 0], [3, 0]], tech: "dead" }, { notes: [[6, 0], [5, 0], [4, 0], [3, 0]], tech: "dead" }], 4) }]) },
  // Rhythm
  { id: "swing", group: "Rhythm", name: "Swing eighths", bpm: 90, about: "A blues-scale walk in swing. Try Swing → Straight on the Play page to compare.",
    make: (bpm) => build("Swing eighths", bpm, [{ perBar: 8, swing: "triplet8", steps: [...scaleShape("blues", 9), ...scaleShape("blues", 9).reverse()] }]) },
  { id: "triplets", group: "Rhythm", name: "Triplets", bpm: 70, about: "Three even notes to each beat.",
    make: (bpm) => build("Triplets", bpm, [{ perBar: 12, steps: rep([[5, 5], [5, 7], [4, 5]], 8) }]) },
  // Chords
  { id: "chords1", group: "Chords", name: "Open chords, one per bar", bpm: 80, about: "G, C, D, Em: strum on beat 1 and let it ring.",
    make: (bpm) => build("Open chords, one per bar", bpm, [{ perBar: 4, steps: spaced(rep([CH.G, CH.C, CH.D, CH.Em], 2), 4) }]) },
  { id: "chords2", group: "Chords", name: "Open chords, two per bar", bpm: 80, about: "Em, Am, C, G, changing every two beats.",
    make: (bpm) => build("Open chords, two per bar", bpm, [{ perBar: 4, steps: spaced(rep([CH.Em, CH.Am, CH.C, CH.G], 4), 2) }]) },
  { id: "power", group: "Chords", name: "Power chords", bpm: 80, about: "E5, G5, A5, C5, D5: one per bar, two beats each.",
    make: (bpm) => build("Power chords", bpm, [{ perBar: 4, steps: spaced(rep([CH.E5, CH.G5, CH.A5, CH.C5, CH.D5, CH.A5, CH.G5, CH.E5], 2), 2) }]) },
  { id: "barre", group: "Chords", name: "Barre chords", bpm: 70, about: "F and Bm between open chords, one per bar.",
    make: (bpm) => build("Barre chords", bpm, [{ perBar: 4, steps: spaced([CH.F, CH.C, CH.G, CH.Bm, CH.F, CH.Am, CH.Bm, CH.E], 4) }]) },
];

export const isExercise = (id) => String(id).startsWith("ex-");
export const exerciseId = (id, bpm) => `ex-fix-${id}-${bpm}`;
export const scaleId = (scale, key, perBar, bpm) => `ex-scale-${scale}-${key}-${perBar}-${bpm}`;
/** A 12-bar blues with the band: form, key (0-11), your part, choruses, tempo. */
export const bluesId = (form, key, part, choruses, bpm) => `ex-blues-${form}-${key}-${part}-${choruses}-${bpm}`;
/** A position from Scales & Theory: pattern id, key (0-11), system, position, tuning, notes per bar, tempo. */
export const positionId = (id, key, sys, pos, tuning, perBar, bpm) => `ex-pos-${id}-${key}-${sys}-${pos}-${tuning}-${perBar}-${bpm}`;

/** The song of an exercise id, or null. */
export function exerciseSong(id) {
  const [, kind, ...a] = String(id).split("-");
  const tempo = (v) => Math.max(30, Math.min(240, Number(v) || 80));
  if (kind === "fix") return EXERCISES.find((e) => e.id === a[0])?.make(tempo(a[1])) ?? null;
  if (kind === "scale" && SCALES[a[0]] && LENGTHS[a[2]] && KEYS[Number(a[1])]) {
    const up = scaleShape(a[0], Number(a[1])), perBar = Number(a[2]);
    return build(`${KEYS[Number(a[1])]} ${SCALES[a[0]][0]}`, tempo(a[3]), [
      { name: "Up", perBar, steps: up }, { name: "Down", perBar, steps: [...up].reverse() }]);
  }
  if (kind === "blues") {
    const [form, key, part, ch, bpm] = a, k = Number(key), n = Number(ch);
    if (!FORMS[form] || !PARTS[part] || !(k >= 0 && k < 12 && Number.isInteger(k)) || !(n >= 1 && n <= 8 && Number.isInteger(n))) return null;
    const b = bluesParts({ key: k, form, part, choruses: n });
    if (!b) return null;
    return build(`${KEY_NAMES[k]} blues: ${PARTS[part].replace(/:.*/, "")}`, tempo(bpm), b.parts, undefined, `${FORMS[form].name}, ${n} \u00d7 12 bars`, b.band);
  }
  if (kind === "pos") {
    const [pid, key, sys, pos, tkey, perBar, bpm] = a, p = T.pattern(pid), k = Number(key), tun = TUNINGS[tkey];
    if (!p || !tun || !(k >= 0 && k < 12) || !LENGTHS[perBar]) return null;
    const system = T.positionSystems(p, tun.notes, k).find((s) => s.id === sys && s.id !== "neck");
    if (!system || !(Number(pos) >= 0 && Number(pos) < system.count)) return null;
    const name = `${T.spellPattern(k, p.iv).root} ${p.name}`, n = Number(perBar);
    if (sys.startsWith("tri")) {     // every triad shape on the string set, up the neck and back, as arpeggios
      const shapes = Array.from({ length: system.count }, (_, i) => T.positionNotes(p, tun.notes, k, sys, i).map((x) => [x.s, x.f]));
      return build(`${name}: ${system.name}`, tempo(bpm), [{ name: "Up the neck", perBar: n, steps: shapes.flat() },
        { name: "Back down", perBar: n, steps: [...shapes].reverse().flat() }], tun.notes);
    }
    const up = T.positionNotes(p, tun.notes, k, sys, Number(pos)).map((x) => [x.s, x.f]);
    return build(`${name}, ${system.label(Number(pos))}`, tempo(bpm), [
      { name: "Up", perBar: n, steps: up }, { name: "Down", perBar: n, steps: [...up].reverse() }], tun.notes);
  }
  return null;
}

// ---------------------------------------------------------------------------
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function renderExercises(root) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem("exercises") ?? "{}"); } catch { return {}; } })();
  const o = { scale: "minorpent", key: 9, perBar: 4, bpm: 80, ...saved };
  if (!SCALES[o.scale] || !LENGTHS[o.perBar] || !KEYS[o.key]) Object.assign(o, { scale: "minorpent", key: 9, perBar: 4, bpm: 80 });
  const savedB = (() => { try { return JSON.parse(localStorage.getItem("bluesTrack") ?? "{}"); } catch { return {}; } })();
  const b = { key: 9, form: "standard", part: "jam", choruses: 2, bpm: 90, ...savedB };
  if (!FORMS[b.form] || !PARTS[b.part] || !KEY_NAMES[b.key] || ![1, 2, 4].includes(Number(b.choruses))) Object.assign(b, { key: 9, form: "standard", part: "jam", choruses: 2, bpm: 90 });
  const groups = [...new Set(EXERCISES.map((e) => e.group))];
  const opts = (list, sel) => list.map(([v, t]) => `<option value="${v}" ${String(v) === String(sel) ? "selected" : ""}>${esc(t)}</option>`).join("");
  root.innerHTML = `
    <div class="page-head"><h1>Exercises &amp; scales</h1>
      <p>Each opens on the Play page with the highway, TAB, slow-down, loop, note playback and live feedback. Start with the quick tests to check that feedback hears you correctly.</p></div>
    <div class="card"><h3>12-bar blues with a backing band</h3>
      <p class="hint">A band (shuffle rhythm guitar and walking bass) plays the changes. Pick a part that follows them, or <b>Jam</b> to solo: the Play page shows the chord as it changes and tells you whether each note you play is a chord tone. New to it? Start with the lessons in <a href="#/learn">Learn &rsaquo; The blues</a>.</p>
      <div class="pr-row">
        <select id="b-key" aria-label="Key">${opts(KEY_NAMES.map((k, i) => [i, k]), b.key)}</select>
        <select id="b-form" aria-label="Form">${opts(Object.entries(FORMS).map(([k, v]) => [k, v.name]), b.form)}</select>
        <select id="b-part" aria-label="Your part">${opts(Object.entries(PARTS), b.part)}</select>
        <select id="b-ch" aria-label="Choruses">${opts([[1, "Once round"], [2, "Twice round"], [4, "4 times round"]], b.choruses)}</select>
        <input type="number" id="b-bpm" min="30" max="240" value="${b.bpm}" aria-label="Tempo" /><span class="tp-val">bpm</span>
        <button class="btn primary" id="b-go">&#9654; Play</button>
      </div></div>
    <div class="card"><h3>Scales and arpeggios</h3>
      <div class="pr-row">
        <select id="e-key" aria-label="Key">${opts(KEYS.map((k, i) => [i, k]), o.key)}</select>
        <select id="e-scale" aria-label="Scale">${opts(Object.entries(SCALES).map(([k, v]) => [k, v[0]]), o.scale)}</select>
        <select id="e-len" aria-label="Note length">${opts(Object.entries(LENGTHS), o.perBar)}</select>
        <input type="number" id="e-bpm" min="30" max="240" value="${o.bpm}" aria-label="Tempo" /><span class="tp-val">bpm</span>
        <button class="btn primary" id="e-go">&#9654; Play</button>
        <span class="hint" id="e-info"></span>
      </div></div>
    ${groups.map((g) => `<div class="card"><h3>${g}</h3><div class="ex-list">${EXERCISES.filter((e) => e.group === g).map((e) => `
      <button class="ex-item" data-go="#/play/${exerciseId(e.id, e.bpm)}"><b>${esc(e.name)}</b><span>${esc(e.about)}</span><span class="ex-bpm">${e.bpm} bpm &#9654;</span></button>`).join("")}</div></div>`).join("")}`;
  const $ = (s) => root.querySelector(s);
  const read = () => Object.assign(o, { key: Number($("#e-key").value), scale: $("#e-scale").value, perBar: Number($("#e-len").value),
    bpm: Math.max(30, Math.min(240, Number($("#e-bpm").value) || 80)) });
  const show = () => {
    read();
    const sh = scaleShape(o.scale, o.key), f = sh.map((x) => x[1]);
    $("#e-info").textContent = `${sh.length} notes, frets ${Math.min(...f)}–${Math.max(...f)}, up and down`;
  };
  for (const id of ["#e-key", "#e-scale", "#e-len", "#e-bpm"]) $(id).onchange = show;
  $("#b-form").onchange = () => { $("#b-bpm").value = FORMS[$("#b-form").value].bpm; };
  $("#b-go").onclick = () => {
    Object.assign(b, { key: Number($("#b-key").value), form: $("#b-form").value, part: $("#b-part").value, choruses: Number($("#b-ch").value),
      bpm: Math.max(30, Math.min(240, Number($("#b-bpm").value) || 90)) });
    localStorage.setItem("bluesTrack", JSON.stringify(b));
    location.hash = `#/play/${bluesId(b.form, b.key, b.part, b.choruses, b.bpm)}`;
  };
  $("#e-go").onclick = () => { read(); localStorage.setItem("exercises", JSON.stringify(o)); location.hash = `#/play/${scaleId(o.scale, o.key, o.perBar, o.bpm)}`; };
  show();
}
