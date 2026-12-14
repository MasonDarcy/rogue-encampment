// Guitar Hub backend: everything the native app (app/MainComponent.cpp) does
// for the web UI, in the browser. bridge.js loads it when the page runs as
// Guitar Hub (hub/boot.js), and sends every call() here.
//
//   page (this file)  settings, library (IndexedDB), lesson progress, player commands
//   worklet.js        audio thread: transport, click, guide notes, monitoring
//   worker.js         analysis: pitch, judge, calibration, Chord Check, level meter
//
// Everything stays in this browser: settings and progress in localStorage,
// songs in IndexedDB, keyed by the Campfire user (?u=<id>) so people sharing a
// PC keep their own. Nothing is uploaded.

import { fromJson, withSwing, Timeline, PPQ } from "./engine/song.js";
import { ATTACK_DELAY_SEC } from "./engine/judge.js";
import { midiName } from "./engine/notemath.js";
import { SongLibrary } from "./library.js";
import { openAudioSetup } from "./setup.js";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const num = (v, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "boolean" ? +v : Number.isFinite(+v) && v !== "" && v !== null ? +v : d);
export const HUB_VERSION = "1.0.0";

export function createBackend(emit) {
  const params = new URLSearchParams(location.search);
  const user = (params.get("u") || "local").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64) || "local";
  const key = (k) => `guitarhub:${user}:${k}`;
  const load = (k, d) => { try { const v = localStorage.getItem(key(k)); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch { /* storage full or blocked */ } };

  const library = new SongLibrary(user);
  const settings = {
    a4Hz: 440, tuning: "standard", reduceMotion: false, avOffsetMs: 0, highwayZoom: 340, playView: "highway",
    feedback: true, clickOn: true, clickDb: -12, guide: "track", guideDb: -12, ...load("settings", {}),
  };
  const audioPrefs = { deviceId: "", channel: 0, gainDb: 0, monitorDb: -6, ...load("audio", {}) };
  let monitorOn = false;   // never switched on automatically: unexpected sound from the speakers is unpleasant

  // ---- audio graph -------------------------------------------------------------------------------------------
  const audio = { ctx: null, node: null, worker: null, stream: null, source: null, deviceLabel: "", channels: 0,
                  state: "Disconnected", error: "", inputLatency: 0, ready: null };
  const state = { worklet: null, receivedAt: 0 };

  // A host page that embeds the hub (Campfire's mixer) sets its volume and reads its level through
  // window.guitarHubAudio; the host must be on the same origin to reach it.
  const mix = { volume: 1, muted: false, buf: new Float32Array(256) };
  globalThis.guitarHubAudio = {
    set(volume, muted) {
      mix.volume = clamp(num(volume, 1), 0, 2);
      mix.muted = !!muted;
      if (audio.master) audio.master.gain.setTargetAtTime(mix.muted ? 0 : mix.volume, audio.ctx.currentTime, 0.02);
    },
    level() {
      if (!audio.analyser) return 0;
      audio.analyser.getFloatTimeDomainData(mix.buf);
      let m = 0;
      for (const v of mix.buf) m = Math.max(m, Math.abs(v));
      return Math.min(1, m);
    },
  };
  let replies = new Map(), nextReq = 1;

  function workerCall(msg) {
    const req = nextReq++;
    return new Promise((res) => { replies.set(req, res); audio.worker.postMessage({ ...msg, req }); });
  }

  function startAudio() {
    if (audio.ready) return audio.ready;
    audio.ready = (async () => {
      audio.ctx = new AudioContext({ latencyHint: "interactive" });
      audio.worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
      audio.worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === "reply") { replies.get(m.req)?.(m.payload); replies.delete(m.req); return; }
        if (m.type === "meter") { meter = m.payload; return; }
        noteEvent(m.type, m.payload);
        emit(m.type, m.payload);
      };
      await audio.ctx.audioWorklet.addModule(new URL("./worklet.js", import.meta.url));
      audio.node = new AudioWorkletNode(audio.ctx, "guitarhub-engine", {
        numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: "explicit", channelInterpretation: "discrete",
      });
      // Everything the hub plays goes through one volume control, which a host page can set (mixer, below).
      audio.master = new GainNode(audio.ctx, { gain: mix.muted ? 0 : mix.volume });
      audio.analyser = new AnalyserNode(audio.ctx, { fftSize: 256 });
      audio.node.connect(audio.master);
      audio.master.connect(audio.ctx.destination);
      audio.master.connect(audio.analyser);
      const ch = new MessageChannel();
      audio.node.port.postMessage({ type: "analysis", port: ch.port1 }, [ch.port1]);
      audio.worker.postMessage({ type: "port", port: ch.port2 }, [ch.port2]);
      audio.node.port.onmessage = (e) => { if (e.data.type === "state") { state.worklet = e.data; state.receivedAt = performance.now(); } };
      audio.ctx.onstatechange = () => sendStatus(true);
      configureWorker();
      sendMetronome(); sendGuide(); sendBand();
      if (loaded) audio.node.port.postMessage({ type: "load", id: loaded.tid, song: loaded.song });
      // Reconnect the input the player chose before, if the browser still allows the microphone without asking.
      try {
        const p = await navigator.permissions?.query({ name: "microphone" });
        if (p?.state === "granted" && audioPrefs.deviceId !== "off") await openInput(audioPrefs.deviceId, audioPrefs.channel);
      } catch { /* permissions API not available: wait for the player to connect */ }
    })();
    return audio.ready;
  }

  /** The browser only starts sound after a click or key press on the page. */
  function resume() {
    startAudio().then(() => { if (audio.ctx.state !== "running") audio.ctx.resume().catch(() => {}); });
  }
  for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, resume, { capture: true });

  async function connectInput(deviceId, channel) {
    await startAudio();
    return openInput(deviceId, channel);
  }

  /** Needs the audio graph; startAudio() calls this directly (awaiting startAudio here would wait on itself). */
  async function openInput(deviceId, channel) {
    disconnectInput(false);
    audio.state = "Connecting";
    sendStatus(true);
    try {
      audio.stream = await navigator.mediaDevices.getUserMedia({ audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined, channelCount: { ideal: 2 },
        echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      audio.state = "Failed";
      audio.error = e?.name === "NotAllowedError" ? "The browser was not allowed to use the microphone / audio input."
                  : e?.name === "OverconstrainedError" || e?.name === "NotFoundError" ? "That input device is not available." : String(e?.message ?? e);
      sendStatus(true);
      return false;
    }
    const track = audio.stream.getAudioTracks()[0];
    const s = track?.getSettings?.() ?? {};
    audio.deviceLabel = track?.label || "Audio input";
    audio.channels = s.channelCount || 1;
    audio.inputLatency = typeof s.latency === "number" ? s.latency : 0;
    audio.source = audio.ctx.createMediaStreamSource(audio.stream);
    audio.source.connect(audio.node);
    const chan = clamp(channel | 0, 0, Math.max(0, Math.min(1, audio.channels - 1)));
    audio.node.port.postMessage({ type: "input", on: true, channel: chan });
    audioPrefs.deviceId = s.deviceId || deviceId || "";
    audioPrefs.channel = chan;
    save("audio", audioPrefs);
    track.onended = () => { disconnectInput(true); audio.state = "Failed"; audio.error = "The input device was unplugged."; sendStatus(true); };
    audio.state = "Connected";
    audio.error = "";
    configureWorker();
    sendMonitor();
    sendStatus(true);
    return true;
  }

  function disconnectInput(remember) {
    if (audio.source) { audio.source.disconnect(); audio.source = null; }
    if (audio.stream) { for (const t of audio.stream.getTracks()) t.stop(); audio.stream = null; }
    audio.node?.port.postMessage({ type: "input", on: false, channel: 0 });
    audio.state = "Disconnected";
    monitorOn = false;
    sendMonitor();
    if (remember) { audioPrefs.deviceId = "off"; save("audio", audioPrefs); }
    configureWorker();
    sendStatus(true);
  }

  const inputConnected = () => audio.state === "Connected" && !!audio.stream;
  const sampleRate = () => audio.ctx?.sampleRate ?? 0;

  function configureWorker() {
    audio.worker?.postMessage({ type: "config", gainDb: audioPrefs.gainDb, a4Hz: settings.a4Hz, roundTripSec: roundTrip(), connected: inputConnected() });
  }
  function sendMonitor() {
    audio.node?.port.postMessage({ type: "monitor", on: monitorOn && inputConnected(), gain: Math.pow(10, (audioPrefs.monitorDb + audioPrefs.gainDb) / 20) });
  }

  // ---- status, latency ----------------------------------------------------------------------------------------
  function status() {
    const connected = inputConnected() && audio.ctx?.state === "running";
    return {
      audio: { connected, state: audio.state === "Connected" && audio.ctx?.state !== "running" ? "Waiting for a click" : audio.state,
               device: audio.deviceLabel, driver: "Browser", sampleRate: sampleRate(), bufferSize: 128, error: audio.error },
      app: { name: "Guitar Hub", version: HUB_VERSION, phase: 13 },
      a4Hz: settings.a4Hz,
    };
  }
  let lastStatus = "", lastStatusAt = 0;
  function sendStatus(force) {
    const st = status(), json = JSON.stringify(st);
    if (force || json !== lastStatus || performance.now() - lastStatusAt > 2000) { lastStatus = json; lastStatusAt = performance.now(); emit("status", st); }
  }

  const latencyKey = () => `latency.${(`Browser_${audio.deviceLabel}`).replace(/[^A-Za-z0-9_]/g, "")}_${Math.round(sampleRate())}_128`;
  function defaultRoundTrip() {
    const c = audio.ctx;
    const out = c ? (c.baseLatency || 0) + (c.outputLatency || 128 / (c.sampleRate || 48000)) : 0.02;
    return out + (audio.inputLatency || 0.01) + ATTACK_DELAY_SEC;
  }
  function roundTrip() {
    const ms = load("latency", {})[latencyKey()];
    return typeof ms === "number" ? ms / 1000 : defaultRoundTrip();
  }

  // ---- player ------------------------------------------------------------------------------------------------
  let loaded = null;          // { tid, id, song, timeline }
  let nextTid = 1;
  let metronome = { on: false, db: -12 }, guide = { mode: -2, db: -12 }, band = { on: true, db: -8 };
  let meter = null;
  const sendMetronome = () => audio.node?.port.postMessage({ type: "metronome", on: metronome.on, db: metronome.db });
  const sendGuide = () => audio.node?.port.postMessage({ type: "guide", mode: guide.mode, db: guide.db });
  const sendBand = () => audio.node?.port.postMessage({ type: "band", on: band.on, db: band.db });

  function loadSong(song, id) {
    loaded = { tid: nextTid++, id, song, timeline: new Timeline(song) };
    run = newRun();
    audio.node?.port.postMessage({ type: "load", id: loaded.tid, song });
    return {
      ok: true, duration: loaded.timeline.duration(),
      measures: loaded.timeline.measures.map((m) => ({ song: m.songMeasure, start: m.start, end: m.end, num: m.numerator, den: m.denominator })),
      tracks: song.tracks.map((t) => ({ beats: t.beats.map((b) => [b.tick, b.duration]) })),
    };
  }

  function snapshot() {
    const tl = loaded?.timeline ?? null, w = state.worklet;
    const current = !!tl && !!w && w.timelineId === loaded.tid && audio.ctx?.state === "running";
    const pos = current ? w.sec : 0;
    const c = audio.ctx;
    const o = {
      loaded: !!tl, songId: loaded?.id ?? "", ready: current, audio: c?.state === "running",
      state: current ? w.state : "stopped", sec: pos, speed: current ? w.speed : 1,
      countInLeft: w?.countInLeft ?? 0, countInBars: w?.countInBars ?? 1,
      metronome: metronome.on, metronomeDb: metronome.db, guideMode: guide.mode, guideDb: guide.db, band: band.on, bandDb: band.db,
      loop: { on: current && !!w.loopOn, first: w?.loopFirst ?? 0, last: w?.loopLast ?? 0 },
      clock: w?.clock ?? 0, ageMs: w ? performance.now() - state.receivedAt : 0,
      outputLatency: c ? (c.outputLatency || c.baseLatency || 0) + 128 / c.sampleRate : 0,
    };
    if (tl && tl.measures.length) {
      const m = tl.measureAt(pos), tm = tl.measures[m];
      const beatSec = (tm.end - tm.start) / Math.max(1, tm.length / (PPQ * 4 / tm.denominator));
      Object.assign(o, { duration: tl.duration(), measure: m, songMeasure: tm.songMeasure, beats: tm.numerator,
        beat: clamp(Math.trunc((pos - tm.start) / Math.max(1e-6, beatSec)), 0, 63), songTick: tl.songTickAt(pos), bpm: tl.bpmAt(pos) });
    }
    return o;
  }

  function command(name, a) {
    const n = (i, d = 0) => num(a[i], d);
    const post = (m) => audio.node?.port.postMessage(m);
    switch (name) {
      case "play": resume(); post({ type: "play" }); break;
      case "pause": post({ type: "pause" }); break;
      case "stop": post({ type: "stop" }); break;
      case "seek": post({ type: "seek", a: n(0) }); break;
      case "seekMeasure": post({ type: "seekMeasure", i: Math.trunc(n(0)) }); break;
      case "speed": post({ type: "speed", a: n(0, 1) }); break;
      case "loop": post({ type: "loop", b: !!a[0], i: Math.trunc(n(1)), j: Math.trunc(n(2)) }); break;
      case "countIn": post({ type: "countIn", i: Math.trunc(n(0, 1)) }); break;
      case "audition": resume(); post({ type: "audition", midi: clamp(n(0, 64), 24, 100), string: clamp(Math.trunc(n(1, 1)), 1, 12) }); break;
      case "metronome": metronome = { on: !!a[0], db: clamp(n(1, -12), -40, 0) }; sendMetronome(); break;
      case "guide": guide = { mode: clamp(Math.trunc(n(0, -2)), -2, 255), db: clamp(n(1, -12), -40, 0) }; sendGuide(); break;
      case "band": band = { on: !!a[0], db: clamp(n(1, -8), -40, 0) }; sendBand(); break;
    }
    return snapshot();
  }

  // Events the native app sends 30 times a second; pitch/judged/chord come from the worker.
  setInterval(() => {
    if (loaded) {
      const t = snapshot();
      // A new run starts when playback starts from stopped, as on the Play page's scoreboard.
      if (lastTransport === "stopped" && (t.state === "countin" || t.state === "playing")) run = newRun();
      lastTransport = t.state;
      emit("transport", t);
    }
    sendStatus(false);
    if (!audio.worker) emit("pitch", { running: false, sounding: false, midi: -1, hz: 0, cents: 0, confidence: 0, levelDb: -120, a4Hz: settings.a4Hz });
  }, 1000 / 30);

  // ---- live session --------------------------------------------------------------------------------------------
  // A summary of what the player is doing, for a page that embeds the hub: Campfire shows the others in the
  // activity what each person is practising. It carries names, positions and scores, never a song's notes:
  // imported songs are the player's own and stay on their computer.
  const newRun = () => ({ hit: 0, early: 0, late: 0, wrong: 0, missed: 0, streak: 0, best: 0 });
  let run = newRun(), lastTransport = "stopped", lastPitch = null, lastChord = null, lessons = null;

  function noteEvent(type, payload) {
    if (type === "pitch") lastPitch = payload;
    else if (type === "chord") lastChord = payload;
    else if (type === "judged" && Array.isArray(payload)) {
      for (const j of payload) {
        if (!(j.v in run) || j.v === "streak" || j.v === "best") continue;
        run[j.v]++;
        run.streak = j.v === "hit" ? run.streak + 1 : 0;
        run.best = Math.max(run.best, run.streak);
      }
    }
  }

  const r1 = (v) => Math.round((v || 0) * 10) / 10;
  function session() {
    // lessons.js is part of the UI, which imports this file through bridge.js: load it once everything is up.
    if (!lessons) { lessons = {}; import("../js/lessons.js").then((m) => { lessons = m; }, () => {}); }
    const [page = "home", ...rest] = (location.hash.replace(/^#\//, "") || "home").split("/").map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
    const p = lastPitch, sounding = !!p?.sounding && p.midi >= 0;
    const s = { v: 1, page: page.slice(0, 24),
      input: { connected: inputConnected(), level: Math.round(p?.levelDb ?? -120), note: sounding ? midiName(p.midi) : "", cents: sounding ? Math.round(p.cents) : 0 } };
    if (page === "play" && loaded && rest[0] === loaded.id) {
      const t = snapshot(), builtIn = String(loaded.id).startsWith("ex-");
      s.play = {
        title: String(loaded.song.title || "Untitled").slice(0, 120), artist: builtIn ? "" : String(loaded.song.artist || "").slice(0, 120),
        id: builtIn ? String(loaded.id).slice(0, 100) : "",       // built-in exercises and lessons: anyone can open the same one
        state: t.state, sec: r1(t.sec), duration: r1(t.duration), bar: (t.measure ?? 0) + 1, bars: loaded.timeline.measures.length,
        bpm: Math.round(t.bpm ?? 0), speed: Math.round((t.speed ?? 1) * 100), loop: t.loop.on ? [t.loop.first + 1, t.loop.last + 1] : null,
        score: { ...run },
      };
      const ls = lessons.parseLessonSongId?.(loaded.id);
      if (ls) s.play.lesson = { id: ls.lesson.id, title: ls.lesson.title, step: ls.step + 1, steps: ls.lesson.steps.length };
    }
    if (page === "learn" && rest[0]) {
      const l = lessons.lessonById?.(rest[0]);
      if (l) s.lesson = { id: l.id, title: l.title, step: Math.trunc(num(rest[1])) + 1, steps: l.steps.length };
    }
    if (page === "chords" && lastChord) {
      const c = lastChord;
      s.chord = { name: String(c.chord?.name ?? ""), selection: c.selection ?? null, headline: String(c.headline ?? "").slice(0, 120), kind: String(c.kind ?? "none") };
    }
    return s;
  }
  globalThis.guitarHubSession = { get: session };

  // Embedded in a page on the same origin: send it the session 4 times a second, and let it open the same
  // built-in exercise, lesson or chord as someone else ("Try it").
  if (window.parent !== window) {
    setInterval(() => {
      try { window.parent.postMessage({ guitarHub: "session", session: session() }, location.origin); } catch { /* host gone */ }
    }, 250);
    window.addEventListener("message", (e) => {
      if (e.source !== window.parent || e.origin !== location.origin || e.data?.guitarHub !== "go") return;
      const route = String(e.data.route ?? "");
      if (!/^#\/(play\/ex-[a-z0-9-]{1,100}|learn(\/[a-z0-9]{1,40}(\/\d{1,3})?)?|chords|tuner|exercises|theory)$/.test(route)) return;
      location.hash = route;
      const c = e.data.chord;
      if (route === "#/chords" && c && [c.root, c.type, c.shape].every(Number.isInteger)) call("selectChord", [c.root, c.type, c.shape]);
    });
  }

  function setSetting(k, v) {
    if (k === "a4Hz") { settings.a4Hz = clamp(num(v, 440), 430, 450); configureWorker(); }
    else if (k === "tuning" && typeof v === "string") settings.tuning = v.slice(0, 32);
    else if (k === "reduceMotion" || k === "feedback" || k === "clickOn") settings[k] = !!v;
    else if (k === "avOffsetMs") settings.avOffsetMs = clamp(num(v), -250, 250);
    else if (k === "highwayZoom") settings.highwayZoom = clamp(num(v, 340), 90, 1200);
    else if (k === "playView" && ["highway", "both", "tab"].includes(v)) settings.playView = v;
    else if (k === "clickDb" || k === "guideDb") settings[k] = clamp(num(v, -12), -40, 0);
    else if (k === "guide" && ["off", "track", "all"].includes(v)) settings.guide = v;
    else return;
    save("settings", settings);
  }

  function audioControls() {
    return { gainDb: audioPrefs.gainDb, monitorOn: monitorOn && inputConnected(), monitorDb: audioPrefs.monitorDb, monitorAvailable: inputConnected() };
  }

  const setup = {
    devices: async () => (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput"),
    connect: (id, ch) => connectInput(id, ch),
    disconnect: () => disconnectInput(true),
    status: () => ({ ...status().audio, channels: audio.channels, channel: audioPrefs.channel, deviceId: audioPrefs.deviceId,
                     running: audio.ctx?.state === "running", meter }),
    controls: audioControls,
    setGain: (db) => { audioPrefs.gainDb = clamp(num(db), -12, 24); save("audio", audioPrefs); configureWorker(); sendMonitor(); },
    setMonitor: (on, db) => { audioPrefs.monitorDb = clamp(num(db, -6), -48, 0); monitorOn = !!on && inputConnected(); save("audio", audioPrefs); sendMonitor(); },
    start: () => startAudio(),
  };

  // ---- calls ---------------------------------------------------------------------------------------------------
  async function call(name, args) {
    switch (name) {
      case "getStatus": return status();
      case "getSettings": return { ...settings };
      case "setSetting": if (args.length !== 2 || typeof args[0] !== "string") return false; setSetting(args[0], args[1]); return true;
      case "openDiagnostics": resume(); openAudioSetup(setup); return true;
      case "getChord": await startAudio(); return workerCall({ type: "getChord" });
      case "selectChord":
        await startAudio();
        return args.length === 3 ? workerCall({ type: "selectChord", root: num(args[0]), type2: num(args[1]), shape: num(args[2]) }) : workerCall({ type: "getChord" });
      case "getAudioControls": return audioControls();
      case "setInputGain": if (args.length === 1) setup.setGain(args[0]); return audioControls();
      case "setMonitor": if (args.length === 2) setup.setMonitor(args[0], args[1]); return audioControls();
      case "playerLoad": {
        startAudio();
        const id = args.length > 0 ? String(args[0]) : "";
        const exercise = args.length > 2 && typeof args[2] === "string";
        let text = exercise ? args[2] : "";
        if (!exercise) { const j = await library.get(id); text = j ? JSON.stringify(j) : ""; }
        const r = text && text.length < 2000000 ? fromJson(text) : { error: "" };
        if (!r.song) return { ok: false, error: r.error || "Song not found." };
        const mode = args.length > 1 ? String(args[1]) : "";
        const out = loadSong(withSwing(r.song, mode === "off" ? "off" : mode === "8" ? "8" : mode === "16" ? "16" : "asWritten"), id);
        configureWorker();
        return out;
      }
      case "judge": {
        const on = args.length > 0 && !!args[0];
        const track = args.length > 1 ? Math.trunc(num(args[1])) : 0;
        if (!audio.worker) await startAudio();
        const part = on && loaded && track >= 0 && track < loaded.song.tracks.length;
        return workerCall({ type: "part", on, song: part ? loaded.song : null, track, songId: loaded?.tid ?? -1 });
      }
      case "calibrate": {
        await startAudio();
        const what = args.length > 0 ? String(args[0]) : "";
        if (what === "start") {
          const s = { title: "", artist: "", album: "", sourceFile: "", sourceFormat: "", importedAt: "", tempos: [{ tick: 0, bpm: 80 }],
                      measures: Array.from({ length: 7 }, (_, i) => ({ tick: i * 3840, numerator: 4, denominator: 4, repeatStart: false, repeatCount: 0, section: "", swing: "" })), tracks: [] };
          loadSong(s, "calibration");
          command("speed", [1]); command("countIn", [0]); command("guide", [-2, -40]);
          command("metronome", [true, Math.max(-18, settings.clickDb ?? -12)]);
          const r = await workerCall({ type: "calibrate", start: true });
          command("play", []);
          return r;
        }
        if (what === "stop") { command("stop", []); command("countIn", [1]); }
        return workerCall({ type: "calibrate", start: false });
      }
      case "getLatency": case "setLatency": {
        if (name === "setLatency") {
          const all = load("latency", {});
          if (args.length > 0 && typeof args[0] === "number" && Number.isFinite(args[0])) all[latencyKey()] = clamp(args[0], -100, 400);
          else delete all[latencyKey()];
          save("latency", all);
        }
        configureWorker();
        const ms = load("latency", {})[latencyKey()];
        return { calibrated: typeof ms === "number", ms: typeof ms === "number" ? ms : defaultRoundTrip() * 1000 };
      }
      case "playerCmd": return command(args.length > 0 ? String(args[0]) : "", args.slice(1));
      case "playerState": return snapshot();
      case "listSongs": return library.list();
      case "importAscii": return library.importAscii(String(args[0] ?? ""), String(args[1] ?? ""));
      case "importSong": return library.importSongJson(String(args[0] ?? ""), String(args[1] ?? ""));
      case "deleteSong": return library.remove(String(args[0] ?? ""));
      case "getSong": return library.get(String(args[0] ?? ""));
      case "getLibraryFolder": return "this browser on this PC only (nothing is uploaded)";
      case "getLessonProgress": return load("lessons", null);
      case "saveLessonProgress": {
        const text = String(args[0] ?? "");
        let parsed;
        try { parsed = JSON.parse(text); } catch { return false; }
        if (text.length > 512 * 1024 || !parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
        save("lessons", parsed);
        return true;
      }
      case "setSongTags": return library.setTags(String(args[0] ?? ""), Array.isArray(args[1]) ? args[1].map(String) : []);
    }
    return null;
  }

  return { call };
}
