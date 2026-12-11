// ASCII TAB import: a port of engine/src/AsciiTab.cpp (TAB_FORMATS.md).
// Text TAB has no rhythm: with bar lines each bar is a 4/4 measure and a note's
// column is rounded to a 32nd; without bar lines one column is a 16th note.

import { PPQ, Tech, openMidi, validate } from "./song.js";

const MEASURE = 4 * PPQ, GRID = PPQ / 8, COLUMN_TICKS = PPQ / 4;
const TAB_CHARS = new Set("-0123456789|hpbrsv/\\~xX()<>^.*=:' ");
const isDigit = (c) => c >= "0" && c <= "9";
const isAlpha = (c) => /^[A-Za-z]$/.test(c ?? "");

function asTabLine(raw) {
  let i = 0;
  while (i < raw.length && raw[i] === " ") ++i;
  const t = { label: "", content: "" };
  let j = i;
  while (j < raw.length && j - i < 3 && (isAlpha(raw[j]) || raw[j] === "#")) ++j;
  if (j > i) {
    const label = raw.slice(i, j);
    const first = label[0].toUpperCase();
    const noteName = first >= "A" && first <= "G" && (label.length === 1 || label[1] === "#" || label[1] === "b");
    if (!noteName) return null;
    t.label = label;
    while (j < raw.length && raw[j] === " ") ++j;
    if (j < raw.length && (raw[j] === "|" || raw[j] === ":" || raw[j] === ")")) ++j;
    i = j;
  }
  t.content = raw.slice(i).replace(/[ \r]+$/, "");
  if (t.content.length < 6) return null;
  let dashes = 0, good = 0;
  for (const c of t.content) { if (c === "-") ++dashes; if (TAB_CHARS.has(c)) ++good; }
  if (dashes < 4 || good < 0.9 * t.content.length) return null;
  return t;
}

function pitchClassOf(label) {
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[label[0].toUpperCase()];
  if (base === undefined) return -1;
  let pc = base;
  if (label[1] === "#") ++pc;
  if (label[1] === "b") --pc;
  return (pc + 12) % 12;
}

function defaultTuning(strings) {
  switch (strings) {
    case 4: return [28, 33, 38, 43];
    case 5: return [23, 28, 33, 38, 43];
    case 7: return [35, 40, 45, 50, 55, 59, 64];
    case 8: return [30, 35, 40, 45, 50, 55, 59, 64];
    default: return [40, 45, 50, 55, 59, 64];
  }
}

function tuningFromLabels(lines) {
  const tuning = defaultTuning(lines.length);
  lines.forEach((l, k) => {
    const idx = lines.length - 1 - k;
    if (!l.label) return;
    const pc = pitchClassOf(l.label);
    if (pc < 0) return;
    const ref = tuning[idx];
    let best = ref, bestD = 99;
    for (let m = ref - 6; m <= ref + 6; ++m) if (m % 12 === pc && Math.abs(m - ref) < bestD) { best = m; bestD = Math.abs(m - ref); }
    tuning[idx] = best;
  });
  return tuning;
}

/** Returns { song, error, warnings, blocks }. */
export function parseAsciiTab(text, options = {}) {
  const res = { song: null, error: "", warnings: [], blocks: 0 };
  const parts = text.split("\n");
  if (parts.length && parts[parts.length - 1] === "") parts.pop();
  const lines = parts.map((l) => l.replace(/\t/g, "    ").replace(/\r/g, ""));

  const song = { title: options.title ?? "", artist: "", album: "", sourceFile: "", sourceFormat: "ascii", importedAt: "",
                 tempos: [], measures: [], tracks: [] };
  let bpm = options.bpm ?? 100, capo = 0, pendingSection = "", titleFromText = false, tuning = [], strings = 0, tick = 0;
  const track = { name: "Guitar", tuning: [], capo: 0, beats: [] };

  const reTitle = /^\s*(title|song)\s*:\s*(.+?)\s*$/i;
  const reArtist = /^\s*(artist|band|by)\s*:\s*(.+?)\s*$/i;
  const reCapo = /capo\s*:?\s*(\d{1,2})/i;
  const reTempo = /(?:tempo\s*:?\s*(\d{2,3}))|(?:(\d{2,3})\s*bpm)/i;
  const reSection = /^\s*\[([^\]]{1,40})\]\s*$|^\s*(intro|verse|pre-?chorus|chorus|bridge|solo|outro|riff|interlude)\s*\d*\s*:?\s*$/i;

  let i = 0;
  while (i < lines.length) {
    if (!asTabLine(lines[i])) {
      const l = lines[i];
      let m;
      if (!titleFromText && (m = reTitle.exec(l))) { song.title = m[2]; titleFromText = true; }
      else if (!song.artist && (m = reArtist.exec(l))) song.artist = m[2];
      if ((m = reCapo.exec(l))) capo = parseInt(m[1], 10);
      if ((m = reTempo.exec(l))) { const b = parseFloat(m[1] ?? m[2]); if (b >= 30 && b <= 300) bpm = b; }
      if ((m = reSection.exec(l))) pendingSection = m[1] ?? m[2];
      ++i;
      continue;
    }
    const block = [];
    while (i < lines.length) { const b = asTabLine(lines[i]); if (!b) break; block.push(b); ++i; }
    ++res.blocks;
    const n = block.length;
    if (n < 4 || n > 8) { res.warnings.push(`Skipped a block of ${n} TAB lines (expected 4-8 strings).`); continue; }
    if (strings === 0) { strings = n; tuning = tuningFromLabels(block); }
    else if (n !== strings) { res.warnings.push(`Skipped a block with ${n} strings (the TAB has ${strings}).`); continue; }

    let width = 0;
    for (const b of block) width = Math.max(width, b.content.length);
    for (const b of block) b.content = b.content.padEnd(width, "-");
    const bar = [];
    for (let c = 0; c < width; ++c) bar.push(block.filter((b) => b.content[c] === "|").length * 2 > n);
    const hasBars = bar.some(Boolean);
    const segs = [];
    for (let c = 0, s = 0; c <= width; ++c)
      if (c === width || bar[c]) { if (c > s) segs.push({ from: s, to: c, repeatStart: false, repeatEnd: false }); s = c + 1; }
    const colIs = (c, ch) => block.filter((b) => b.content[c] === ch).length * 2 > n;
    for (const sg of segs) {
      if (colIs(sg.from, ":")) sg.repeatStart = true;
      if (sg.to > sg.from && colIs(sg.to - 1, ":")) sg.repeatEnd = true;
    }

    for (const sg of segs) {
      const byCol = new Map();
      const add = (col, note) => { if (!byCol.has(col)) byCol.set(col, []); byCol.get(col).push(note); };
      for (let li = 0; li < n; ++li) {
        const s = block[li].content;
        for (let c = sg.from; c < sg.to; ++c) {
          const ch = s[c];
          const at = c;
          let tech = 0;
          if ((ch === "(" || ch === "<") && c + 1 < sg.to && isDigit(s[c + 1])) { tech = ch === "(" ? Tech.Ghost : Tech.Harmonic; ++c; }
          if (ch === "x" || ch === "X") { add(at, { line: li, fret: 0, tech: Tech.Dead }); continue; }
          if (!isDigit(s[c])) continue;
          let fret = +s[c];
          if (c + 1 < sg.to && isDigit(s[c + 1]) && fret * 10 + +s[c + 1] <= 36) fret = fret * 10 + +s[++c];
          if (tech && c + 1 < sg.to && (s[c + 1] === ")" || s[c + 1] === ">")) ++c;
          if (c + 1 < sg.to) {
            const nx = s[c + 1];
            if (nx === "h" || nx === "p") tech |= Tech.HammerPull;
            else if (nx === "/" || nx === "\\" || nx === "s") tech |= Tech.Slide;
            else if (nx === "~" || nx === "v") { tech |= Tech.Vibrato; ++c; }
            else if (nx === "b") {
              tech |= Tech.Bend;
              ++c;
              while (c + 1 < sg.to && isDigit(s[c + 1])) ++c;
              if (c + 1 < sg.to && s[c + 1] === "r") {
                tech |= Tech.Release;
                ++c;
                while (c + 1 < sg.to && isDigit(s[c + 1])) ++c;
              }
            }
          }
          add(at, { line: li, fret, tech });
        }
      }
      const cols = [...byCol.keys()].sort((a, b) => a - b);

      const start = tick;
      let len = MEASURE, lead = 0;
      if (cols.length) lead = Math.min(cols[0] - sg.from, 3);
      let span = sg.to - sg.from - lead;
      if (cols.length >= 2) {
        const gaps = [];
        for (let k = 1; k < cols.length; ++k) gaps.push(cols[k] - cols[k - 1]);
        gaps.sort((a, b) => a - b);
        const g = gaps[gaps.length >> 1];
        const lastRel = cols[cols.length - 1] - sg.from - lead;
        if (span - lastRel <= 2 * g) span = lastRel + g;
      }
      if (!hasBars) len = Math.max(MEASURE, Math.trunc(((sg.to - sg.from) * COLUMN_TICKS + MEASURE - 1) / MEASURE) * MEASURE);

      let prev = -1;
      const beats = [];
      for (const col of cols) {
        let pos;
        if (hasBars) {
          const frac = span > 0 ? (col - sg.from - lead) / span : 0;
          pos = Math.round(Math.max(0, frac) * len / GRID) * GRID;
        } else pos = (col - sg.from - lead) * COLUMN_TICKS;
        if (pos <= prev) pos = prev + GRID;
        if (pos >= len) pos = len - GRID;
        if (pos <= prev) continue;
        prev = pos;
        beats.push({ tick: start + pos, duration: 0, chord: "",
                     notes: byCol.get(col).map((rn) => ({ string: rn.line + 1, fret: rn.fret, midi: 0, tie: false, techniques: rn.tech })) });
      }
      beats.forEach((b, k) => { b.duration = (k + 1 < beats.length ? beats[k + 1].tick : start + len) - b.tick; });

      for (let m = 0; m < len; m += MEASURE) {
        const me = { tick: start + m, numerator: 4, denominator: 4, repeatStart: false, repeatCount: 0, section: "", swing: "" };
        if (m === 0) { me.section = pendingSection; pendingSection = ""; me.repeatStart = sg.repeatStart; }
        if (m + MEASURE >= len && sg.repeatEnd) me.repeatCount = 2;
        song.measures.push(me);
      }
      track.beats.push(...beats);
      tick = start + len;
    }
  }

  if (strings === 0 || !track.beats.length) { res.error = "No guitar TAB found. Expected lines like  e|---0---3---|  for each string."; return res; }
  track.tuning = tuning;
  track.capo = capo;
  for (const b of track.beats) for (const nt of b.notes) nt.midi = openMidi(track, nt.string) + capo + nt.fret;
  song.tempos.push({ tick: 0, bpm });
  song.tracks.push(track);
  const problems = validate(song);
  if (problems.length) { res.error = problems[0]; return res; }
  res.song = song;
  return res;
}
