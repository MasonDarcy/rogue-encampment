// Guitar Hub analysis worker: what app/audio/PitchEngine, JudgeEngine and the
// Chord Check panel do natively, off the audio thread. Input arrives from the
// audio worklet in batches, with what the transport played in each block.

import { PitchAnalyzer } from "./engine/pitch.js";
import { NoteTracker } from "./engine/tracker.js";
import { Judge, estimateRoundTrip } from "./engine/judge.js";
import { ChordPanel } from "./engine/chordpanel.js";
import { LevelMeter, measureBlock, dbToLinear } from "./engine/level.js";
import { Timeline } from "./engine/song.js";
import { NoteSchedule } from "./engine/noteplayer.js";

let fs = 0, connected = false, lastDataMs = -1e9;
let gainDb = 0, a4Hz = 440, roundTripSec = 0.03;
const analyzer = new PitchAnalyzer(), tracker = new NoteTracker();
const judge = new Judge();
let judgeOn = false, partSongId = -1, newPart = null;
let calibrating = false, calClicks = [], calStarts = [], lastStart = -1;
let results = [];
const chord = new ChordPanel();
let chordVersionSent = 0;
const meter = new LevelMeter();
let work = new Float32Array(4096);

function prepare(rate) {
  fs = rate;
  analyzer.prepare(fs);
  tracker.reset(analyzer.cfg.hopSec);
  judge.prepare(fs);
  lastStart = -1;
}

function onBatch({ samples, records }) {
  lastDataMs = performance.now();
  let at = 0;
  for (const r of records) {
    const raw = samples.subarray(at, at + r.samples);
    at += r.samples;
    if (r.fs !== fs) prepare(r.fs);
    if (newPart) { judge.setPart(newPart.part); partSongId = newPart.songId; newPart = null; }
    judge.config.roundTripSec = roundTripSec;
    judge.config.a4Hz = a4Hz;
    if (judgeOn && r.songId === partSongId) for (const seg of r.segments) judge.played(seg, r.stream, r.speed);
    else judge.clearPending();

    // Raw input: the level meter and Chord Check (as natively, before the software gain)
    meter.process(measureBlock(raw), fs);
    chord.pushSamples(raw, fs);

    // Software gain applies to the pitch display and the judge
    const gain = dbToLinear(gainDb);
    if (work.length < raw.length) work = new Float32Array(raw.length);
    const x = work.subarray(0, raw.length);
    for (let i = 0; i < raw.length; ++i) x[i] = raw[i] * gain;
    tracker.cfg.a4Hz = a4Hz;
    analyzer.process(x, (f) => tracker.update(f));
    const out = [];
    judge.audio(x, r.stream, out);
    if (out.length && r.songId === partSongId && !newPart) results.push(...out);
    if (calibrating) {
      for (const off of r.clicks) calClicks.push((r.stream + off) / fs);
      for (const s of judge.starts()) if (s > lastStart) calStarts.push(s);
    }
    const st = judge.starts();
    if (st.length) lastStart = st[st.length - 1];
  }
}

// Events to the page, 30 times a second (as the native app sends them)
setInterval(() => {
  const running = connected && performance.now() - lastDataMs < 300;
  const s = tracker.snapshot;
  const sounding = running && s.midi >= 0;
  postMessage({ type: "pitch", payload: { running, sounding, midi: sounding ? s.midi : -1, hz: sounding ? s.hz : 0, cents: sounding ? s.cents : 0,
    confidence: s.confidence, levelDb: s.levelDb, a4Hz } });
  postMessage({ type: "meter", payload: { running, peakDb: meter.peakDb(), heldDb: meter.heldPeakDb(), rmsDb: meter.rmsDb(), clip: meter.clipIndicator(), quality: meter.quality() } });
  if (results.length) { postMessage({ type: "judged", payload: results.map((v) => ({ sec: v.sec, v: v.verdict, ms: v.offsetMs, heardMidi: v.heardMidi, heard: v.heard, expected: v.expected })) }); results = []; }
  if (chord.version !== chordVersionSent) { chordVersionSent = chord.version; postMessage({ type: "chord", payload: chord.toVar() }); }
}, 1000 / 30);

function calibrationResult() {
  const e = estimateRoundTrip(calClicks, calStarts);
  return { used: e.used, medianMs: e.medianMs, spreadMs: e.spreadMs, offsets: e.offsetsMs.map((v) => Number.isNaN(v) ? null : Math.round(v * 10) / 10) };
}

onmessage = (e) => {
  const m = e.data;
  let reply;
  switch (m.type) {
    case "port": m.port.onmessage = (ev) => onBatch(ev.data); break;
    case "config":
      if (m.gainDb !== undefined) gainDb = m.gainDb;
      if (m.a4Hz !== undefined) { a4Hz = m.a4Hz; chord.setReferenceA4(a4Hz); }
      if (m.roundTripSec !== undefined) roundTripSec = m.roundTripSec;
      if (m.connected !== undefined) { connected = m.connected; chord.setDeviceOpen(connected); if (!connected) meter.reset(); }
      break;
    case "part": {
      judgeOn = !!m.on;
      results = [];
      if (m.on && m.song) {
        const tl = new Timeline(m.song);
        newPart = { part: new NoteSchedule(m.song, m.track, tl), songId: m.songId };
      }
      reply = judgeOn;
      break;
    }
    case "calibrate":
      if (m.start) { calibrating = true; calClicks = []; calStarts = []; }
      reply = calibrationResult();
      break;
    case "getChord": reply = chord.toVar(); break;
    case "selectChord": chord.select(m.root, m.type2, m.shape); chordVersionSent = chord.version; reply = chord.toVar(); break;
  }
  if (m.req !== undefined) postMessage({ type: "reply", req: m.req, payload: reply });
};
