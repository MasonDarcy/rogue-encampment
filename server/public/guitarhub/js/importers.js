// TAB import in the page: Guitar Pro / MusicXML / alphaTex files are read with alphaTab
// (MPL-2.0, unmodified) and converted ONCE into our song format (SONG_DATA_MODEL.md).
// The app validates and stores the result; alphaTab's own model is never stored.
// ASCII text TAB is parsed natively (gne::song::parseAsciiTab); PDF TAB with pdf.js (pdftab.js).

let alphaTabLoading = null;

/** Loads vendor/alphaTab.min.js on first use (1.2 MB; only the library page needs it). */
export function loadAlphaTab() {
  if (window.alphaTab) return Promise.resolve(window.alphaTab);
  alphaTabLoading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "vendor/alphaTab.min.js";
    s.onload = () => (window.alphaTab ? resolve(window.alphaTab) : reject(new Error("alphaTab did not load")));
    s.onerror = () => reject(new Error("alphaTab could not be loaded"));
    document.head.appendChild(s);
  });
  return alphaTabLoading;
}

export const FORMATS = {
  gp3: "binary", gp4: "binary", gp5: "binary", gpx: "binary", gp: "binary",
  musicxml: "binary", xml: "binary", mxl: "binary",
  alphatex: "alphatex", atex: "alphatex",
  txt: "ascii", tab: "ascii", crd: "ascii",
  pdf: "pdf",
};
export const ACCEPT = Object.keys(FORMATS).map((e) => "." + e).join(",");
export const extOf = (name) => (name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "");

/** Reads an alphaTab Score from file contents. */
export async function readScore(ext, data) {
  const at = await loadAlphaTab();
  const settings = new at.Settings();
  if (FORMATS[ext] === "alphatex") return at.importer.ScoreLoader.loadAlphaTex(data, settings);
  return at.importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(data), settings);
}

const tech = (note, beat) => {
  const t = [];
  if (note.isHammerPullOrigin) t.push("hammerPull");
  if (note.slideOutType) t.push("slide");
  if (note.hasBend) t.push("bend");
  if (note.vibrato) t.push("vibrato");
  if (note.isPalmMute) t.push("palmMute");
  if (note.isDead) t.push("dead");
  if (note.harmonicType) t.push("harmonic");
  if (note.isLetRing) t.push("letRing");
  if (beat.tap) t.push("tap");
  return t;
};

/** alphaTab Score -> our song (plain object, JSON-ready). Guitar-type tracks only. */
export function scoreToSong(score, fileName, format) {
  const song = {
    format: "gne-song", version: 1, ppq: 960,
    title: score.title || fileName.replace(/\.[^.]+$/, ""), artist: score.artist || "", album: score.album || "",
    source: { file: fileName, format, importedAt: new Date().toISOString() },
    tempos: [], measures: [], tracks: [],
  };
  for (const mb of score.masterBars) {
    const m = { tick: mb.start, num: mb.timeSignatureNumerator, den: mb.timeSignatureDenominator };
    if (mb.isRepeatStart) m.repeatStart = true;
    if (mb.repeatCount > 0) m.repeatCount = mb.repeatCount;
    const swing = ["", "triplet16", "triplet8", "dotted16", "dotted8", "scottish16", "scottish8"][mb.tripletFeel] || "";
    if (swing) m.swing = swing;
    if (mb.section) m.section = mb.section.text || mb.section.marker || "";
    song.measures.push(m);
    for (const a of mb.tempoAutomations ?? []) {
      const tick = mb.start + Math.round((a.ratioPosition || 0) * mb.calculateDuration());
      const last = song.tempos[song.tempos.length - 1];
      if (last && last.tick === tick) last.bpm = a.value;
      else song.tempos.push({ tick, bpm: a.value });
    }
  }
  if (!song.tempos.length || song.tempos[0].tick !== 0) song.tempos.unshift({ tick: 0, bpm: score.tempo || 120 });
  song.tempos.sort((a, b) => a.tick - b.tick);

  for (const track of score.tracks) {
    const staff = track.staves[0];
    if (!staff || staff.isPercussion || !staff.tuning?.length) continue;
    const top = staff.tuning;                        // alphaTab: first = top TAB line (highest string)
    const n = top.length;
    const t = { name: track.name || `Track ${song.tracks.length + 1}`, tuning: [...top].reverse(), capo: staff.capo || 0, beats: [] };
    for (const bar of staff.bars) {
      const voice = bar.voices[0];                   // the main voice; other voices are not used yet
      if (!voice) continue;
      for (const beat of voice.beats) {
        if (beat.isEmpty) continue;
        const b = { tick: bar.masterBar.start + beat.playbackStart, dur: beat.playbackDuration };
        const chord = beat.chordId ? staff.getChord?.(beat.chordId) : null;
        if (chord?.name) b.chord = chord.name;
        const notes = [];
        for (const note of beat.notes) {
          if (!(note.string >= 1 && note.string <= n) || note.fret < 0) continue;   // not a fretted note
          const nt = { s: n - note.string + 1, f: note.fret, midi: 0 };          // our string 1 = highest
          if (note.isTieDestination) nt.tie = true;
          const tt = tech(note, beat);
          if (tt.length) nt.tech = tt;
          notes.push(nt);
        }
        if (notes.length) b.notes = notes;
        t.beats.push(b);
      }
    }
    t.beats.sort((a, b) => a.tick - b.tick);
    // A grace note can share its main note's start: play it first, the main note right after.
    for (let i = 0; i + 1 < t.beats.length; i++) {
      const g = t.beats[i], m = t.beats[i + 1];
      if (g.tick === m.tick && g.dur < m.dur) { m.tick += g.dur; m.dur -= g.dur; }
    }
    if (t.beats.some((b) => b.notes)) song.tracks.push(t);
  }
  return song;
}
