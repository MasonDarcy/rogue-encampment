// The only place the UI talks to the native app. Message API: docs/UI_API.md.
//
// Inside the app, calls go to JUCE native functions and events arrive from the engine.
// As Guitar Hub (hub/index.html sets GNE_HUB), the engine runs in the browser: calls go to
// hub/backend.js. Opened in a normal browser (design preview), a simulator stands in, so the
// page can be reviewed and screenshotted without the app.

const inApp = typeof window.__JUCE__ !== "undefined" && typeof window.__JUCE__.postMessage === "function";
const juce = inApp ? await import("./juce/index.js") : null;
const hubMode = !inApp && globalThis.GNE_HUB === true;
const preview = !inApp && !hubMode;

const listeners = new Map();
function emitLocal(event, payload) {
  for (const fn of listeners.get(event) ?? []) fn(payload);
}

/** Subscribe to an engine event ("pitch", "status"). Returns an unsubscribe function. */
export function on(event, fn) {
  if (!listeners.has(event)) {
    listeners.set(event, new Set());
    if (inApp) window.__JUCE__.backend.addEventListener(event, (p) => emitLocal(event, p));
  }
  listeners.get(event).add(fn);
  return () => listeners.get(event).delete(fn);
}

const hub = hubMode ? (await import("../hub/backend.js")).createBackend(emitLocal) : null;

/** Call a native function by name; resolves with its result. */
export async function call(name, ...args) {
  if (inApp) return juce.getNativeFunction(name)(...args);
  if (hub) return hub.call(name, args);
  return simulator.call(name, args);
}

export const isPreview = preview;
/** Running as Guitar Hub (in the browser, inside Campfire) rather than the desktop app. */
export const isHub = hubMode;

// ---------------------------------------------------------------------------
// Design-preview simulator: a guitar slowly being tuned up to A2, and one Chord Check result.
const previewSongs = [{
  id: "preview-1", title: "Original Exercise No. 1", artist: "Guitar Note Engine", sourceFile: "exercise1.gp5", sourceFormat: "gp5",
  measures: 16, bpm: 92, tempoChanges: 0, durationSec: 41.7, sections: ["Intro", "Riff", "Outro"], tags: ["warm-up", "picking"],
  tracks: [{ name: "Lead guitar", strings: 6, capo: 0, notes: 118, tuning: ["E2", "A2", "D3", "G3", "B3", "E4"] },
           { name: "Rhythm guitar", strings: 6, capo: 0, notes: 64, tuning: ["D2", "A2", "D3", "G3", "B3", "E4"] }],
}];
// A simulated player for the design preview: 8 bars of an original exercise at 120 bpm (2 s per bar).
const previewPlayer = (() => {
  const beats = [];
  for (let bar = 0; bar < 8; bar++)
    for (let q = 0; q < 4; q++) {
      const tick = bar * 3840 + q * 960, s = 6 - ((bar + q) % 4), f = (bar * 2 + q * 3) % 8;
      beats.push(q === 0 && bar % 2 === 0
        ? { tick, dur: 960, chord: "G", notes: [{ s: 6, f: 3 }, { s: 5, f: 2 }, { s: 4, f: 0 }, { s: 3, f: 0 }, { s: 2, f: 0 }, { s: 1, f: 3 }] }
        : { tick, dur: 960, notes: [{ s, f, tech: q === 2 ? ["hammerPull"] : [] }] });
    }
  const song = { format: "gne-song", version: 1, title: "Preview exercise", artist: "Design preview", source: { file: "preview" },
    tempos: [{ tick: 0, bpm: 120 }],
    measures: Array.from({ length: 8 }, (_, i) => ({ tick: i * 3840, num: 4, den: 4, ...(i % 4 === 0 ? { section: i ? "Verse" : "Intro" } : {}) })),
    tracks: [{ name: "Guitar", tuning: [40, 45, 50, 55, 59, 64], capo: 0, beats }] };
  let measures = song.measures.map((m, i) => ({ song: i, start: i * 2, end: i * 2 + 2, num: 4, den: 4 }));
  let songId = "preview", barSec = 2, bpm = 120, judgeOn = false, cur = song;
  const good = /[?&]player=good/.test(location.search);        // preview: a pretend player who gets every note
  const p = { state: "stopped", sec: 0, speed: 1, loop: { on: false, first: 0, last: 0 }, countInBars: 1, ci: 0, metronome: true, metronomeDb: -12, guideMode: 0, guideDb: -12 };
  let last = performance.now(), lastJudged = -1;
  if (preview) setInterval(() => {      // preview only: never runs inside the app or the hub
    const now = performance.now(), dt = (now - last) / 1000; last = now;
    if (p.state === "countin") { p.ci -= dt * p.speed * 2; if (p.ci <= 0) p.state = "playing"; }
    else if (p.state === "playing") {
      p.sec += dt * p.speed;
      const total = measures.length * barSec, end = p.loop.on ? measures[p.loop.last].end : total;
      if (p.sec >= end) { if (p.loop.on) p.sec = measures[p.loop.first].start + (p.sec - end); else { p.sec = total; p.state = "stopped"; } }
    }
    const snap = snapshot();
    emitLocal("transport", snap);
    if (judgeOn && p.state === "playing" && songId !== "calibration") {     // preview: a pretend player
      const out = [];
      for (const b of cur.tracks[0].beats) {
        const t = (b.tick / 960) * (60 / bpm);
        if (t > lastJudged && t <= p.sec - 0.2 && b.notes) {
          const r = Math.sin(t * 12.9898) * 43758.5453 % 1, v = Math.abs(r);
          const ms = Math.round((v - 0.45) * 220);
          out.push({ sec: t, v: good ? "hit" : v < 0.08 ? "missed" : v > 0.93 ? "wrong" : Math.abs(ms) <= 60 ? "hit" : ms < 0 ? "early" : "late",
                     ms: good ? Math.round(ms / 8) : ms, heardMidi: 57, heard: 0, expected: b.notes.length });
        }
      }
      if (out.length) emitLocal("judged", out);
    }
    lastJudged = p.state === "playing" ? Math.max(lastJudged, p.sec - 0.2) : -1;
  }, 33);
  const snapshot = () => {
    const m = Math.min(measures.length - 1, Math.floor(p.sec / barSec));
    return { loaded: true, songId, ready: true, audio: true, state: p.state, sec: p.sec, duration: measures.length * barSec, speed: p.speed,
      measure: m, songMeasure: m, beat: Math.floor(((p.sec % barSec) / barSec) * 4), beats: 4, bpm, countInLeft: Math.ceil(p.ci), countInBars: p.countInBars,
      metronome: p.metronome, metronomeDb: p.metronomeDb, guideMode: p.guideMode, guideDb: p.guideDb, loop: { ...p.loop }, ageMs: 0, outputLatency: 0 };
  };
  return {
    song,
    setJudge(on) { judgeOn = !!on; },
    // calibration: picks 38 ms after each heard click, give or take
    calibrate(what) {
      if (what === "start") {
        this.load("calibration", JSON.stringify({ tempos: [{ tick: 0, bpm: 80 }], measures: Array.from({ length: 7 }, (_, i) => ({ tick: i * 3840 })), tracks: [{ beats: [] }] }));
        p.countInBars = 0; p.state = "playing"; p.sec = 0;
      }
      if (what === "stop") { p.state = "stopped"; }
      const clicks = songId === "calibration" ? Math.min(28, Math.floor(p.sec / 0.75) + 1) : 0, offsets = [];
      for (let k = 0; k < clicks; k++) offsets.push(k === 2 || p.sec < k * 0.75 + 0.06 ? null : Math.round(38 + Math.sin(k * 7.1) * 14));
      const d = offsets.filter((v) => v !== null).sort((a, b) => a - b), med = d.length ? d[d.length >> 1] : 0;
      const sp = d.length ? d.map((v) => Math.abs(v - med)).sort((a, b) => a - b)[d.length >> 1] : 0;
      return { used: d.length, medianMs: med, spreadMs: sp, offsets };
    },
    load(id, json) {
      const s = json ? JSON.parse(json) : song;
      songId = id; bpm = s.tempos[0].bpm; barSec = 240 / bpm; cur = s.tracks?.[0]?.beats ? s : song;
      measures = s.measures.map((m, i) => ({ song: i, start: i * barSec, end: (i + 1) * barSec, num: 4, den: 4 }));
      Object.assign(p, { state: "stopped", sec: 0, loop: { on: false, first: 0, last: 0 } });
      return { ok: true, duration: measures.length * barSec, measures };
    },
    snapshot,
    cmd(name, a) {
      if (name === "play" && p.state !== "playing") {
        if (p.loop.on && (p.sec < measures[p.loop.first].start || p.sec >= measures[p.loop.last].end)) p.sec = measures[p.loop.first].start;
        if (p.state === "paused" || !p.countInBars) p.state = "playing"; else { p.state = "countin"; p.ci = p.countInBars * 4; }
      }
      if (name === "pause") p.state = p.state === "playing" ? "paused" : "stopped";
      if (name === "stop") { p.state = "stopped"; p.sec = p.loop.on ? measures[p.loop.first].start : 0; }
      if (name === "seek") p.sec = a[0];
      if (name === "seekMeasure") p.sec = measures[Math.max(0, Math.min(measures.length - 1, a[0]))].start;
      if (name === "speed") p.speed = Math.max(0.25, Math.min(1.5, a[0]));
      if (name === "loop") p.loop = { on: !!a[0], first: Math.min(a[1], a[2]), last: Math.max(a[1], a[2]) };
      if (name === "countIn") p.countInBars = a[0];
      if (name === "guide") { p.guideMode = a[0]; p.guideDb = a[1]; }
      if (name === "metronome") { p.metronome = !!a[0]; p.metronomeDb = a[1]; }
      return snapshot();
    },
  };
})();

const previewChord = {
  open: true, armed: true, selection: { root: 2, type: 0, shape: 3 },
  chord: { name: "D", shapeName: "A-shape barre", fretString: "x57775", frets: [-1, 5, 7, 7, 7, 5],
           notes: ["", "D3", "A3", "D4", "F#4", "A4"], firstFret: 5, lastFret: 7 },
  status: "Strum again - or keep holding the chord and pick the 1st string (thinnest, high E) on its own to check it.",
  headline: "Correct: D", kind: "pass", checks: 3,
  details: "? 1st string (thinnest, high E) (A4): can't be heard in a strum - it is the same note as the 4th string (A3) an octave up, so the two sound as one. Not counted as a mistake. To check it: keep holding the chord and pick just the 1st string (thinnest, high E).",
  strings: [{ status: "notplayed" }, { status: "heard" }, { status: "heard" }, { status: "heard" }, { status: "heard" }, { status: "covered" }],
};

const simulator = (() => {
  const settings = { a4Hz: 440, tuning: "standard", reduceMotion: false };
  const status = {
    audio: { connected: true, device: "Preview (no app)", driver: "-", sampleRate: 48000, bufferSize: 128 },
    a4Hz: 440,
    app: { name: "Guitar Note Engine", version: "preview", phase: 6 },
  };
  if (preview) {
    let t = 0;
    setInterval(() => {
      t += 1 / 30;
      const cycle = t % 6;
      const sounding = cycle < 4.6;
      const cents = sounding ? Math.max(-38 + cycle * 11, -2) + Math.sin(t * 9) * 1.5 : 0;
      const midi = 45;
      const hz = settings.a4Hz * Math.pow(2, (midi + cents / 100 - 69) / 12);
      emitLocal("pitch", {
        running: true, sounding, midi: sounding ? midi : -1, hz: sounding ? hz : 0,
        cents: sounding ? cents : 0, confidence: sounding ? 0.95 : 0,
        levelDb: sounding ? -18 - cycle * 4 : -70, a4Hz: settings.a4Hz,
      });
    }, 1000 / 30);
    setTimeout(() => emitLocal("status", status), 50);
  }
  return {
    call(name, args) {
      switch (name) {
        case "getStatus": return { ...status, a4Hz: settings.a4Hz };
        case "getSettings": return { ...settings };
        case "setSetting": settings[args[0]] = args[1]; return true;
        case "openDiagnostics": alert("In the app this opens Audio setup & diagnostics."); return true;
        case "getChord": return previewChord;
        case "getSong": return previewPlayer.song;
        case "playerLoad": return previewPlayer.load(args[0], args[2]);
        case "playerState": return previewPlayer.snapshot();
        case "playerCmd": return previewPlayer.cmd(args[0], args.slice(1));
        case "judge": previewPlayer.setJudge(args[0]); return args[0];
        case "getLatency": case "setLatency": return { calibrated: false, ms: 35 };
        case "calibrate": return previewPlayer.calibrate(args[0]);
        case "getAudioControls": case "setInputGain": case "setMonitor": return { gainDb: 0, monitorOn: false, monitorDb: -6, monitorAvailable: true };
        case "listSongs": return previewSongs;
        case "getLibraryFolder": return "(design preview: nothing is stored)";
        case "getLessonProgress": try { return JSON.parse(localStorage.getItem("preview-lessons") ?? "null"); } catch { return null; }
        case "saveLessonProgress": localStorage.setItem("preview-lessons", args[0]); return true;
        case "importAscii": case "importSong": return { ok: false, error: "Design preview: open the app to import." };
        case "deleteSong": case "setSongTags": return true;
        case "selectChord": previewChord.selection = { root: args[0], type: args[1], shape: args[2] }; return previewChord;
        default: return null;
      }
    },
  };
})();
