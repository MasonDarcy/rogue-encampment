// The song model and its timeline: a port of engine/src/Song.cpp,
// engine/src/SongJson.cpp and engine/src/Timeline.cpp (SONG_DATA_MODEL.md).
//
// Ticks: 960 per quarter note. Strings: 1 = the highest. Tunings: lowest string first.
// The in-memory model uses the C++ field names (numerator, duration, techniques bits);
// toJson/fromJson convert to and from the gne-song file format.

export const PPQ = 960;
export const FORMAT_VERSION = 1;

export const Tech = {
  HammerPull: 1 << 0, Slide: 1 << 1, Bend: 1 << 2, Release: 1 << 3, Vibrato: 1 << 4, PalmMute: 1 << 5,
  Dead: 1 << 6, Harmonic: 1 << 7, LetRing: 1 << 8, Ghost: 1 << 9, Tap: 1 << 10,
};
const TECH_NAMES = [
  [Tech.HammerPull, "hammerPull"], [Tech.Slide, "slide"], [Tech.Bend, "bend"], [Tech.Release, "release"],
  [Tech.Vibrato, "vibrato"], [Tech.PalmMute, "palmMute"], [Tech.Dead, "dead"], [Tech.Harmonic, "harmonic"],
  [Tech.LetRing, "letRing"], [Tech.Ghost, "ghost"], [Tech.Tap, "tap"],
];
const SWING_NAMES = ["", "triplet8", "triplet16", "dotted8", "dotted16", "scottish8", "scottish16"];

export const measureLength = (m) => Math.trunc(PPQ * 4 * m.numerator / m.denominator);
export const openMidi = (track, s) => track.tuning[track.tuning.length - s];

export function endTick(song) {
  let end = 0;
  if (song.measures.length) { const m = song.measures[song.measures.length - 1]; end = m.tick + measureLength(m); }
  for (const t of song.tracks) if (t.beats.length) { const b = t.beats[t.beats.length - 1]; end = Math.max(end, b.tick + b.duration); }
  return end;
}

export function validate(song) {
  const e = [];
  if (!song.tracks.length) e.push("The song has no tracks.");
  if (!song.tempos.length || song.tempos[0].tick !== 0) e.push("The tempo map must start at tick 0.");
  song.tempos.forEach((t, i) => {
    if (!(t.bpm >= 10 && t.bpm <= 1000)) e.push(`Tempo ${i} is outside 10-1000 bpm.`);
    if (i > 0 && t.tick < song.tempos[i - 1].tick) e.push("Tempo changes are not in order.");
  });
  song.measures.forEach((m, i) => {
    if (m.numerator < 1 || m.numerator > 32 || ![1, 2, 4, 8, 16, 32].includes(m.denominator))
      e.push(`Measure ${i + 1} has an invalid time signature.`);
    const p = song.measures[i - 1];
    if (i > 0 && (m.tick <= p.tick || m.tick > p.tick + measureLength(p))) e.push(`Measure ${i + 1} does not follow the previous one.`);
  });
  song.tracks.forEach((t, ti) => {
    const name = `Track ${ti + 1}`;
    if (!t.tuning.length || t.tuning.length > 12) e.push(`${name} has no valid tuning.`);
    if (t.tuning.some((m) => m < 0 || m > 127)) e.push(`${name} has a tuning note outside MIDI 0-127.`);
    if (t.capo < 0 || t.capo > 24) e.push(`${name} has an invalid capo.`);
    let prev = -1;
    for (const b of t.beats) {
      if (b.tick < prev || b.tick < 0 || b.duration < 0) { e.push(`${name} has beats out of order.`); break; }
      prev = b.tick;
      if (b.notes.some((n) => n.string < 1 || n.string > t.tuning.length || n.fret < 0 || n.fret > 36))
        e.push(`${name} has a note on a string or fret that does not exist.`);
    }
  });
  return e;
}

export function tickToSeconds(song, tick) {
  let sec = 0, at = 0, bpm = song.tempos.length ? song.tempos[0].bpm : 120;
  for (const t of song.tempos) {
    if (t.tick >= tick) break;
    sec += (t.tick - at) / PPQ * 60 / bpm;
    at = t.tick;
    bpm = t.bpm;
  }
  return sec + (tick - at) / PPQ * 60 / bpm;
}

export const SwingMode = { AsWritten: "asWritten", Off: "off", Eighths: "8", Sixteenths: "16" };

/** The song with its beats moved by the swing (Guitar Pro's rule; see Song.h). */
export function withSwing(song, mode) {
  const out = structuredClone(song);
  if (mode === SwingMode.Off) return out;
  for (const t of out.tracks) {
    for (let i = 0; i + 1 < t.beats.length; ++i) {
      const a = t.beats[i], b = t.beats[i + 1];
      let lo = 0, hi = song.measures.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (a.tick < song.measures[mid].tick) hi = mid; else lo = mid + 1; }
      if (lo === 0) continue;
      const bar = song.measures[lo - 1];
      const s = mode === SwingMode.Eighths ? "triplet8" : mode === SwingMode.Sixteenths ? "triplet16" : bar.swing || "";
      if (!s) continue;
      const eighth = s === "triplet8" || s === "dotted8" || s === "scottish8";
      const unit = eighth ? PPQ / 2 : PPQ / 4;
      if (a.duration !== unit || b.duration !== unit || b.tick !== a.tick + unit || (a.tick - bar.tick) % (2 * unit) !== 0) continue;
      const first = s.startsWith("triplet") ? Math.trunc(2 * unit * 2 / 3) : s.startsWith("dotted") ? Math.trunc(2 * unit * 3 / 4) : Math.trunc(2 * unit / 4);
      b.duration = 2 * unit - first;
      b.tick = a.tick + first;
      a.duration = first;
      ++i;
    }
  }
  return out;
}

export const countNotes = (track) => track.beats.reduce((n, b) => n + b.notes.filter((x) => !x.tie).length, 0);

//------------------------------------------------------------------------------
export function toJson(s) {
  return {
    format: "gne-song", version: FORMAT_VERSION, ppq: PPQ,
    title: s.title, artist: s.artist, album: s.album,
    source: { file: s.sourceFile, format: s.sourceFormat, importedAt: s.importedAt },
    tempos: s.tempos.map((t) => ({ tick: t.tick, bpm: t.bpm })),
    measures: s.measures.map((m) => {
      const j = { tick: m.tick, num: m.numerator, den: m.denominator };
      if (m.repeatStart) j.repeatStart = true;
      if (m.repeatCount > 0) j.repeatCount = m.repeatCount;
      if (m.section) j.section = m.section;
      if (m.swing) j.swing = m.swing;
      return j;
    }),
    tracks: s.tracks.map((t) => ({
      name: t.name, tuning: t.tuning.slice(), capo: t.capo, ...(t.backing ? { backing: true } : {}),
      beats: t.beats.map((b) => {
        const j = { tick: b.tick, dur: b.duration };
        if (b.chord) j.chord = b.chord;
        if (b.notes.length) j.notes = b.notes.map((n) => {
          const nj = { s: n.string, f: n.fret, midi: n.midi };
          if (n.tie) nj.tie = true;
          if (n.techniques) nj.tech = TECH_NAMES.filter(([bit]) => n.techniques & bit).map(([, name]) => name);
          return nj;
        });
        return j;
      }),
    })),
  };
}

class SongError extends Error {}
const need = (o, k) => { if (o == null || !(k in o)) throw new SongError(`key '${k}' not found`); return o[k]; };
const int = (v, k) => { if (typeof v !== "number" || !Number.isFinite(v)) throw new SongError(`'${k}' must be a number`); return Math.trunc(v); };
const num = (v, k) => { if (typeof v !== "number" || !Number.isFinite(v)) throw new SongError(`'${k}' must be a number`); return v; };
const str = (o, k) => { const v = o?.[k]; if (v == null) return ""; if (typeof v !== "string") throw new SongError(`'${k}' must be text`); return v; };
const opt = (o, k, fallback, conv) => o?.[k] == null ? fallback : conv(o[k], k);
const bool = (v, k) => { if (typeof v !== "boolean") throw new SongError(`'${k}' must be true or false`); return v; };

/** Parses (text or object) and validates: { song } or { error }. MIDI pitches are recomputed. */
export function fromJson(input) {
  try {
    const j = typeof input === "string" ? JSON.parse(input) : input;
    if (str(j, "format") !== "gne-song") return { error: "Not a song file (format is not gne-song)." };
    if (opt(j, "version", 0, int) > FORMAT_VERSION) return { error: "The song was saved by a newer version of the app." };
    if (opt(j, "ppq", PPQ, int) !== PPQ) return { error: "Unsupported time resolution (ppq must be 960)." };
    const src = j.source && typeof j.source === "object" ? j.source : {};
    const s = {
      title: str(j, "title"), artist: str(j, "artist"), album: str(j, "album"),
      sourceFile: str(src, "file"), sourceFormat: str(src, "format"), importedAt: str(src, "importedAt"),
      tempos: need(j, "tempos").map((t) => ({ tick: int(need(t, "tick"), "tick"), bpm: num(need(t, "bpm"), "bpm") })),
      measures: need(j, "measures").map((m) => ({
        tick: int(need(m, "tick"), "tick"), numerator: int(need(m, "num"), "num"), denominator: int(need(m, "den"), "den"),
        repeatStart: opt(m, "repeatStart", false, bool), repeatCount: opt(m, "repeatCount", 0, int),
        section: str(m, "section"), swing: SWING_NAMES.includes(str(m, "swing")) ? str(m, "swing") : "",
      })),
      tracks: need(j, "tracks").map((tj) => {
        const tuning = need(tj, "tuning");
        if (!Array.isArray(tuning)) throw new SongError("'tuning' must be a list");
        return {
          name: str(tj, "name"), tuning: tuning.map((v) => int(v, "tuning")), capo: opt(tj, "capo", 0, int),
          backing: tj.backing === true,
          beats: need(tj, "beats").map((bj) => ({
            tick: int(need(bj, "tick"), "tick"), duration: int(need(bj, "dur"), "dur"), chord: str(bj, "chord"),
            notes: (bj.notes ?? []).map((nj) => {
              let techniques = 0;
              for (const name of Array.isArray(nj.tech) ? nj.tech : [])
                for (const [bit, tn] of TECH_NAMES) if (name === tn) techniques |= bit;
              return { string: int(need(nj, "s"), "s"), fret: int(need(nj, "f"), "f"), midi: 0, tie: opt(nj, "tie", false, bool), techniques };
            }),
          })),
        };
      }),
    };
    const problems = validate(s);
    if (problems.length) return { error: problems[0] };
    for (const t of s.tracks) for (const b of t.beats) for (const n of b.notes) n.midi = openMidi(t, n.string) + t.capo + n.fret;
    return { song: s };
  } catch (e) {
    return { error: `Invalid song data: ${e.message}` };
  }
}

//------------------------------------------------------------------------------
/** Play order of the measures: repeats unrolled. */
export function playOrder(song) {
  const order = [], jumps = new Map(), n = song.measures.length;
  let repeatFrom = 0;
  for (let i = 0; i < n && order.length < 20000;) {
    const m = song.measures[i];
    if (m.repeatStart) repeatFrom = i;
    order.push(i);
    const j = jumps.get(i) ?? 0;
    if (m.repeatCount > 1 && j < m.repeatCount - 1) { jumps.set(i, j + 1); i = repeatFrom; continue; }
    if (m.repeatCount > 1) jumps.set(i, 0);
    ++i;
  }
  return order;
}

/** A song in play order (repeats unrolled), in seconds at 1x speed. */
export class Timeline {
  constructor(song) {
    this.measures = [];
    this.beats = [];
    this.tempos = song?.tempos?.length ? song.tempos : [{ tick: 0, bpm: 120 }];
    if (!song) return;
    let t = 0;
    for (const idx of playOrder(song)) {
      const m = song.measures[idx];
      const next = idx + 1 < song.measures.length ? song.measures[idx + 1].tick : m.tick + measureLength(m);
      const tm = { songMeasure: idx, numerator: m.numerator, denominator: m.denominator, songTick: m.tick, length: Math.max(1, next - m.tick), start: t, end: 0 };
      tm.end = t + (this.secondsOfSongTick(m.tick + tm.length) - this.secondsOfSongTick(m.tick));
      t = tm.end;
      const beatTicks = Math.trunc(PPQ * 4 / Math.max(1, m.denominator));
      for (let b = 0; b * beatTicks < tm.length && b < 64; ++b) {
        const bt = m.tick + b * beatTicks;
        this.beats.push({ sec: tm.start + (this.secondsOfSongTick(bt) - this.secondsOfSongTick(m.tick)), accent: b === 0, measure: this.measures.length, beat: b });
      }
      this.measures.push(tm);
    }
  }

  duration() { return this.measures.length ? this.measures[this.measures.length - 1].end : 0; }

  secondsOfSongTick(tick) {
    let sec = 0, at = 0, bpm = this.tempos[0].bpm;
    for (const tp of this.tempos) {
      if (tp.tick >= tick) break;
      sec += (tp.tick - at) / PPQ * 60 / bpm;
      at = tp.tick;
      bpm = tp.bpm;
    }
    return sec + (tick - at) / PPQ * 60 / bpm;
  }

  songTickOfSeconds(songSec) {
    let sec = 0, at = 0, bpm = this.tempos[0].bpm;
    for (const tp of this.tempos) {
      const segEnd = sec + (tp.tick - at) / PPQ * 60 / bpm;
      if (tp.tick > at && segEnd > songSec) break;
      sec = segEnd;
      at = tp.tick;
      bpm = tp.bpm;
    }
    return at + Math.trunc((songSec - sec) * bpm / 60 * PPQ + 0.5);
  }

  measureAt(sec) {
    const ms = this.measures;
    if (!ms.length) return 0;
    let lo = 0, hi = ms.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sec < ms[mid].end) hi = mid; else lo = mid + 1; }
    return Math.min(lo, ms.length - 1);
  }

  firstBeatAtOrAfter(sec) {
    const bs = this.beats;
    let lo = 0, hi = bs.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (bs[mid].sec < sec - 1e-9) lo = mid + 1; else hi = mid; }
    return lo;
  }

  songTickAt(sec) {
    if (!this.measures.length) return 0;
    const m = this.measures[this.measureAt(sec)];
    const into = Math.min(Math.max(sec - m.start, 0), m.end - m.start);
    const tick = this.songTickOfSeconds(this.secondsOfSongTick(m.songTick) + into);
    return Math.min(Math.max(tick, m.songTick), m.songTick + m.length);
  }

  secondsInMeasure(playIndex, songTick) {
    const m = this.measures[playIndex];
    return m.start + (this.secondsOfSongTick(songTick) - this.secondsOfSongTick(m.songTick));
  }

  bpmAt(sec) {
    const tick = this.songTickAt(sec);
    let bpm = this.tempos[0].bpm;
    for (const tp of this.tempos) if (tp.tick <= tick) bpm = tp.bpm;
    return bpm;
  }
}
