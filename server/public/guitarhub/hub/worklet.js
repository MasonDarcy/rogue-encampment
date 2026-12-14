// Guitar Hub audio worklet: the real-time part (the browser's audio thread).
// What app/audio/PlayEngine does natively: transport on the audio clock,
// metronome clicks, guide notes, audition, input monitoring. Each block of
// input goes to the analysis worker with what the transport played in it.

import { Timeline } from "./engine/song.js";
import { NoteSchedule, PluckSynth } from "./engine/noteplayer.js";
import { Transport, ClickSynth } from "./engine/transport.js";

const BATCH = 512;             // samples per message to the analysis worker
const STATE_EVERY = 1 / 30;    // seconds between transport reports to the page
const toGain = (db) => db <= -40 ? 0 : Math.pow(10, db / 20);   // -40 = silent

class GuitarHubEngine extends AudioWorkletProcessor {
  constructor() {
    super();
    this.transport = new Transport();
    this.click = new ClickSynth();
    this.pluck = new PluckSynth(); this.pluck.prepare();
    this.band = new PluckSynth(); this.band.prepare();          // the backing tracks
    this.audition = new PluckSynth(); this.audition.prepare();
    this.clicks = Array.from({ length: 64 }, () => ({ offset: 0, accent: false }));
    this.song = null;            // { timeline, tracks: NoteSchedule[] }
    this.timelineId = 0;
    this.metronomeOn = false; this.metronomeDb = -12;
    this.guideMode = -2; this.guideDb = -12; this.lastGuideMode = -2;
    this.bandOn = true; this.bandDb = -8; this.lastBandOn = true;
    this.channel = 0; this.inputOn = false;
    this.monitorOn = false; this.monitorGain = 0;
    this.mono = new Float32Array(128);
    this.analysis = null;
    this.batch = new Float32Array(BATCH * 2); this.batchFill = 0; this.records = [];
    this.sinceState = 1;
    this.port.onmessage = (e) => this.command(e.data);
  }

  command(m) {
    const t = this.transport;
    switch (m.type) {
      case "analysis": this.analysis = m.port; break;
      case "input": this.inputOn = !!m.on; this.channel = m.channel | 0; break;
      case "monitor": this.monitorOn = !!m.on; this.monitorGain = m.gain; break;
      case "load": {
        const timeline = new Timeline(m.song);
        this.song = { timeline, tracks: m.song.tracks.map((_, i) => new NoteSchedule(m.song, i, timeline)),
                      backing: m.song.tracks.map((tr) => tr.backing === true) };
        t.setTimeline(timeline);
        this.pluck.releaseAll();
        this.band.releaseAll();
        this.timelineId = m.id;
        break;
      }
      case "play": t.play(); break;
      case "pause": t.pause(); break;
      case "stop": t.stop(); break;
      case "seek": t.seek(m.a); break;
      case "seekMeasure": t.seekMeasure(m.i); break;
      case "speed": t.setSpeed(m.a); break;
      case "loop": t.setLoop(m.b, m.i, m.j); break;
      case "countIn": t.setCountInBars(m.i); break;
      case "metronome": this.metronomeOn = !!m.on; this.metronomeDb = m.db; break;
      case "guide": this.guideMode = m.mode; this.guideDb = m.db; break;
      case "band": this.bandOn = !!m.on; this.bandDb = m.db; break;
      case "audition": this.audition.strike({ sec: 0, end: 0, midi: m.midi, string: m.string, velocity: 0.9, techniques: 0 }, 0, 0, sampleRate); break;
    }
    this.sinceState = 1;   // report the change straight away
  }

  process(inputs, outputs) {
    const out = outputs[0], n = out[0].length, fs = sampleRate, t = this.transport;
    const nc = t.process(n, fs, this.clicks, 64);
    const ins = inputs[0];
    const x = this.inputOn && ins && ins.length ? ins[Math.min(this.channel, ins.length - 1)] : null;

    // Input and what was played in this block, to the analysis worker (batched)
    if (x && this.analysis) {
      const segs = [];
      for (let k = 0; k < Math.min(4, t.numSegments()); ++k) { const s = t.segments()[k]; segs.push({ offset: s.offset, length: s.length, from: s.from, to: s.to, jump: s.jump }); }
      const clickOffsets = [];
      for (let k = 0; k < Math.min(4, nc); ++k) clickOffsets.push(this.clicks[k].offset);
      this.records.push({ stream: currentFrame, samples: n, fs, speed: t.speed(), songId: this.timelineId, segments: segs, clicks: clickOffsets });
      this.batch.set(x, this.batchFill);
      this.batchFill += n;
      if (this.batchFill >= BATCH) {
        const samples = this.batch.slice(0, this.batchFill);
        this.analysis.postMessage({ samples, records: this.records }, [samples.buffer]);
        this.batchFill = 0;
        this.records = [];
      }
    }

    const mono = this.mono.length === n ? this.mono : (this.mono = new Float32Array(n));
    mono.fill(0);
    let any = false;
    if ((nc > 0 && this.metronomeOn) || this.click.active()) {
      any = true;
      const gain = this.metronomeOn ? toGain(this.metronomeDb) : 0;
      let at = 0;
      for (let k = 0; k < nc && this.metronomeOn; ++k) {
        this.click.renderAdd(mono, this.clicks[k].offset - at, fs, gain, at);
        this.click.trigger(this.clicks[k].accent);
        at = this.clicks[k].offset;
      }
      this.click.renderAdd(mono, n - at, fs, gain, at);
    }
    // The guide (the song's notes) and the backing band, each on its own voice and volume (as PlayEngine.cpp)
    const mode = this.guideMode, bandOn = this.bandOn, st = t.state(), halted = st === "paused" || st === "countin";
    if (mode !== this.lastGuideMode || halted || (t.numSegments() === 0 && this.pluck.active())) this.pluck.releaseAll();
    if (bandOn !== this.lastBandOn || halted || (t.numSegments() === 0 && this.band.active())) this.band.releaseAll();
    this.lastGuideMode = mode;
    this.lastBandOn = bandOn;
    for (let k = 0; k < t.numSegments() && this.song; ++k) {
      const seg = t.segments()[k];
      if (seg.jump) { this.pluck.releaseAll(seg.offset); this.band.releaseAll(seg.offset); }
      this.song.tracks.forEach((sched, ti) => {
        if (this.song.backing[ti]) { if (bandOn) this.band.schedule(sched, ti, seg, t.speed(), fs); }
        else if (mode === -1 || mode === ti) this.pluck.schedule(sched, ti, seg, t.speed(), fs);
      });
    }
    if (this.pluck.active()) { any = true; this.pluck.renderAdd(mono, n, fs, t.speed(), t.segments(), t.numSegments(), toGain(this.guideDb) * 1.6); }
    if (this.band.active()) { any = true; this.band.renderAdd(mono, n, fs, t.speed(), t.segments(), t.numSegments(), toGain(this.bandDb) * 1.6); }
    if (this.audition.active()) { any = true; this.audition.renderAdd(mono, n, fs, 1, [], 0, toGain(-10) * 1.6); }
    if (x && this.monitorOn && this.monitorGain > 0) {
      any = true;
      for (let i = 0; i < n; ++i) mono[i] += x[i] * this.monitorGain;
    }
    if (any) for (const ch of out) for (let i = 0; i < n; ++i) ch[i] = mono[i];

    this.sinceState += n / fs;
    if (this.sinceState >= STATE_EVERY) {
      this.sinceState = 0;
      this.port.postMessage({ type: "state", timelineId: this.timelineId, state: st, sec: t.position(), speed: t.speed(),
        countInLeft: t.countInBeatsLeft(), countInBars: t.countInBars, loopOn: t.loopOn, loopFirst: t.loopFirst, loopLast: t.loopLast,
        clock: currentFrame + n, metronome: this.metronomeOn, metronomeDb: this.metronomeDb, guideMode: this.guideMode, guideDb: this.guideDb, band: this.bandOn, bandDb: this.bandDb });
    }
    return true;
  }
}

registerProcessor("guitarhub-engine", GuitarHubEngine);
