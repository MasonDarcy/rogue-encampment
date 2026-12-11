// App shell: navigation, top bar, and the pages of the dashboard.
import { on, call, isPreview, isHub } from "./bridge.js";
import { icons } from "./icons.js";
import { renderTuner, noteFull, TUNINGS } from "./tuner.js";
import { renderChordCheck } from "./chords.js";
import { renderLibrary } from "./library.js";
import { renderSong } from "./song.js";
import { renderPlay } from "./play.js";
import { renderCalibrate } from "./calibrate.js";
import { renderExercises } from "./exercises.js";
import { renderTheory } from "./theoryPage.js";
import { renderLearn, renderContinue } from "./learn.js";
import { createKnob } from "./knob.js";

// The seven sections of the brief, in order, with the phase that brings each one to life.
const SECTIONS = [
  { id: "play",     title: "Play Along",       icon: "play",     accent: "var(--vw-pink)",   phase: 10,  blurb: "Your TAB as a scrolling six-string highway, with live feedback on every note, slow-down, loops and note playback." },
  { id: "library",  title: "TAB Library",      icon: "library",  accent: "var(--vw-cyan)",   phase: 7,  blurb: "Import your own Guitar Pro and text TAB files, then search, tag and organise them." },
  { id: "learn",    title: "Learn",            icon: "learn",    accent: "var(--vw-purple)", phase: 13, blurb: "Step-by-step lessons, from your first notes and chords to a first lick, each ending in a play-along with live feedback." },
  { id: "theory",   title: "Scales & Theory",  icon: "theory",   accent: "var(--vw-yellow)", phase: 12, blurb: "Scales, modes, arpeggios and chord shapes on an interactive fretboard." },
  { id: "practice", title: "Practice",         icon: "practice", accent: "var(--vw-orange)", phase: 6,  blurb: "Exercises and scales, the tuner and Chord Check." },
  { id: "progress", title: "Progress",         icon: "progress", accent: "var(--vw-ok)",     phase: 14, blurb: "Accuracy, timing and personal bests over time, and the spots that need work." },
  { id: "settings", title: "Settings",         icon: "settings", accent: "var(--vw-text-dim)", phase: 6, blurb: "Audio input, tuning reference, display, and diagnostics." },
];
const CURRENT_PHASE = 13;

const state = { status: null, settings: { a4Hz: 440, tuning: "standard", reduceMotion: false }, note: null };

// ---------------------------------------------------------------------------
function shell() {
  // Physical selector keys on the faceplate (labels short, as engraved on a receiver)
  const KEYS = [["home", "Home", "var(--vw-cyan)"], ["play", "Play", "var(--vw-pink)"], ["library", "Library", "var(--vw-cyan)"],
    ["learn", "Learn", "var(--vw-purple)"], ["theory", "Theory", "var(--vw-yellow)"], ["practice", "Practice", "var(--vw-orange)"],
    ["progress", "Progress", "var(--vw-ok)"]];
  const key = ([id, label, lamp]) => `<a class="key" href="#/${id}" data-key="${id}" style="--lamp: ${lamp}"><span class="lamp"></span>${label}</a>`;
  document.body.innerHTML = `
    <div class="device">
      <div class="cheek left"></div>
      <div class="faceplate">
        <span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>
        <header class="topstrip">
          <div class="brand-plate"><div class="brand-mark"></div>
            <div><div class="brand-name">${isHub ? "Guitar Hub" : "Guitar Note Engine"}</div><div class="model">Practice receiver &middot; ${isHub ? "Campfire edition" : `Phase ${CURRENT_PHASE}`}</div></div></div>
          <button class="display" id="display" title="Audio input and the note heard now - click for settings">
            <span class="seg input" id="input-seg"><span class="row" style="gap:8px"><span class="lamp" id="input-lamp"></span><span class="dev" id="input-text">Input</span></span><span class="fmt" id="input-fmt"></span></span>
            <span class="dial idle" id="dial">
              <span class="dial-scale">${["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].map((n, i) =>
                `<span style="position:absolute; left:${((i + 0.5) / 12) * 100}%; transform:translateX(-50%)">${n}</span>`).join("")}</span>
              <span class="dial-ticks"></span>
              <span class="dial-pointer" id="dial-pointer" style="left: 50%"></span>
            </span>
            <span class="seg note-read" id="live-note">&ndash;</span>
            <span class="knob-read" id="knob-read"></span>
          </button>
          <div class="meters">
            ${vuMeter("m-signal", "Signal", [["-40", -45], ["-30", -22.5], ["-20", 0], ["-10", 22.5], ["0", 45]], 22.5)}
            ${vuMeter("m-tuning", "Tuning", [["-50", -45], ["-25", -22.5], ["0", 0], ["+25", 22.5], ["+50", 45]], null)}
          </div>
        </header>
        <div class="screen-bezel"><main class="screen" id="main"></main><div class="screen-glare"></div></div>
        <nav class="controls" aria-label="Selector">
          <div class="group"><span class="engraved">Selector</span><div class="row-keys">${KEYS.map(key).join("")}${key(["settings", "Settings", "var(--vw-orange)"])}</div></div>
          <div class="grow"></div>
          <div class="knobs" id="knobs-input"></div>
          <div class="knobs" id="knobs-tuner"></div>
          <div class="group"><span class="engraved">Tuner</span><div class="row-keys"><a class="key tune" href="#/tuner" data-key="tuner"><span class="lamp"></span>Tune</a></div></div>
        </nav>
      </div>
      <div class="cheek right"></div>
    </div>
    ${isPreview ? '<span class="pill preview-banner">Design preview &middot; simulated input</span>' : ""}`;
  document.getElementById("display").onclick = () => (location.hash = "#/settings");
}

/** A small needle meter for the faceplate. marks: [label, angle deg]; redFrom: angle where the red zone starts (or null). */
function vuMeter(id, name, marks, redFrom) {
  const cx = 80, cy = 96, r = 70;
  const pt = (deg, rad) => [cx + rad * Math.sin((deg * Math.PI) / 180), cy - rad * Math.cos((deg * Math.PI) / 180)];
  let g = "";
  for (let a = -45; a <= 45; a += 7.5) {
    const [x1, y1] = pt(a, r - 9), [x2, y2] = pt(a, r);
    g += `<line class="tick ${redFrom !== null && a >= redFrom ? "red" : ""}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }
  for (const [label, a] of marks) { const [x, y] = pt(a, r + 9); g += `<text class="lbl" x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}">${label}</text>`; }
  return `<figure class="vu" id="${id}" aria-label="${name} meter">
    <div class="vu-window"><div class="vu-face"><svg viewBox="0 8 160 82">${g}
      <text class="name" x="80" y="78">${name.toUpperCase()}</text>
      <line class="needle" x1="80" y1="96" x2="80" y2="${cy - r + 2}" style="transform: rotate(-45deg)"/></svg></div><div class="vu-base"></div></div>
  </figure>`;
}

function setNeedle(id, deg, lit = false) {
  const m = document.getElementById(id);
  if (!m) return;
  m.querySelector(".needle").style.transform = `rotate(${Math.max(-48, Math.min(48, deg))}deg)`;
  m.classList.toggle("lit", lit);
}

function showStatus() {
  const a = state.status?.audio;
  const lamp = document.getElementById("input-lamp"), text = document.getElementById("input-text");
  if (!lamp) return;
  lamp.className = "lamp " + (a?.connected ? "on" : "err");
  text.textContent = a?.connected ? a.device : "No input";
  document.getElementById("input-fmt").textContent = a?.connected ? `${a.driver} · ${Math.round(a.sampleRate / 100) / 10} kHz · ${a.bufferSize}` : "connect in settings";
  document.getElementById("input-seg").classList.toggle("dim", !a?.connected);
}

function showLiveNote(p) {
  const el = document.getElementById("live-note"), dial = document.getElementById("dial");
  if (!el) return;
  const sounding = p.sounding && p.midi >= 0 && p.hz > 0;
  el.textContent = sounding ? noteFull(p.midi) : "–";
  dial.classList.toggle("idle", !sounding);
  // SIGNAL: input level, -60..0 dBFS over the 90-degree arc (-40 dBFS at the left end mark)
  setNeedle("m-signal", -45 + ((Math.max(-60, Math.min(0, p.levelDb ?? -60)) + 40) / 40) * 90);
  if (sounding) {
    const mf = 69 + 12 * Math.log2(p.hz / (p.a4Hz || 440));
    const pc = (((mf % 12) + 12) % 12);
    document.getElementById("dial-pointer").style.left = `${((pc + 0.5) / 12) * 100}%`;
    // TUNING: cents from the nearest note, centre-zero, +-50 cents full scale
    const cents = (mf - Math.round(mf)) * 100;
    setNeedle("m-tuning", cents * 0.9, Math.abs(cents) <= 3);
  } else setNeedle("m-tuning", 0);
}

// ---------------------------------------------------------------------------
const chip = (s) => (s.phase <= CURRENT_PHASE ? `<span class="chip ready">Ready</span>` : `<span class="chip soon">Phase ${s.phase}</span>`);

const pages = {
  home(main) {
    const a = state.status?.audio;
    main.innerHTML = `
      <div class="page">
        <section class="hero">
          <div class="hero-sun"></div><div class="hero-grid"></div>
          <div class="hero-text">
            <h1>Plug in.<br/>Tune up.<br/>Play.</h1>
            <p>Your guitar practice space. It listens to what you play and tells you what it hears.</p>
            <div class="hero-actions">
              <button class="btn primary" data-go="#/tuner">${icons.tuner}Tune your guitar</button>
              <button class="btn" data-go="#/library">${icons.upload}Import a TAB</button>
            </div>
          </div>
        </section>
        <div class="status-row">
          <div class="card">
            <h3>Audio input</h3>
            <div class="row"><span class="dot ${a?.connected ? "ok" : "bad"}"></span><b>${a?.connected ? "Connected" : "Not connected"}</b></div>
            <dl class="kv">
              <dt>Device</dt><dd>${a?.connected ? esc(a.device) : "&ndash;"}</dd>
              <dt>Driver</dt><dd>${a?.connected ? esc(a.driver) : "&ndash;"}</dd>
              <dt>Format</dt><dd>${a?.connected ? `${a.sampleRate} Hz, ${a.bufferSize} samples` : "&ndash;"}</dd>
            </dl>
            ${a?.connected ? "" : `<button class="btn" data-go="#/settings">Set up audio input</button>`}
          </div>
          <div class="card" id="home-continue">
            <h3>Continue</h3>
          </div>
        </div>
        <div class="grid">
          ${SECTIONS.map((s) => `
            <a class="card tile" href="#/${s.id}" style="--vw-accent: ${s.accent}">
              <div class="tile-head"><div class="tile-icon">${icons[s.icon]}</div><h2>${s.title}</h2>${chip(s)}</div>
              <p>${s.blurb}</p>
            </a>`).join("")}
        </div>
      </div>`;
    renderContinue(main.querySelector("#home-continue"));
  },

  play(main, id, mode) {
    main.innerHTML = `<div class="page" id="play-page"></div>`;
    renderPlay(main.querySelector("#play-page"), id, mode);
  },

  library(main) {
    main.innerHTML = `<div class="page" id="library-page"></div>`;
    renderLibrary(main.querySelector("#library-page"));
  },

  learn(main, lessonId, step) {
    main.innerHTML = `<div class="page" id="learn-page"></div>`;
    renderLearn(main.querySelector("#learn-page"), lessonId, step);
  },

  theory(main, ...link) {
    main.innerHTML = `<div class="page" id="theory-page"></div>`;
    renderTheory(main.querySelector("#theory-page"), state.settings, link);
  },

  progress: (main) => comingSoon(main, "progress", "No practice recorded yet", "Everything stays on this computer: sessions, accuracy, timing and personal bests.", [
    ["Phase 14", "Session history, accuracy and timing trends, weak spots, personal bests"]]),

  practice(main) {
    main.innerHTML = `
      <div class="page">
        <div class="page-head"><h1>Practice</h1><p>Tools for the practice session.</p></div>
        <div class="grid">
          <a class="card tile" href="#/tuner" style="--vw-accent: var(--vw-orange)">
            <div class="tile-head"><div class="tile-icon">${icons.tuner}</div><h2>Tuner</h2><span class="chip ready">Ready</span></div>
            <p>Standard and alternate tunings, with a live meter.</p></a>
          <a class="card tile" href="#/chords" style="--vw-accent: var(--vw-cyan)">
            <div class="tile-head"><div class="tile-icon">${icons.chord}</div><h2>Chord Check</h2><span class="chip ready">Ready</span></div>
            <p>Pick a chord, strum it, and see which strings rang - string by string.</p></a>
          <a class="card tile" href="#/exercises" style="--vw-accent: var(--vw-pink)">
            <div class="tile-head"><div class="tile-icon">${icons.play}</div><h2>Exercises &amp; scales</h2><span class="chip ready">Ready</span></div>
            <p>Quick tests, technique, rhythm and chord drills, and scales in any key, with live feedback.</p></a>
        </div>
      </div>`;
  },

  song(main, id) {
    main.innerHTML = `<div class="page" id="song-page"></div>`;
    renderSong(main.querySelector("#song-page"), id);
  },

  exercises(main) {
    main.innerHTML = `<div class="page" id="ex-page"></div>`;
    renderExercises(main.querySelector("#ex-page"));
  },

  calibrate(main) {
    main.innerHTML = `<div class="page" id="cal-page"></div>`;
    renderCalibrate(main.querySelector("#cal-page"));
  },

  chords(main) {
    main.innerHTML = `<div class="page" id="chord-page"></div>`;
    renderChordCheck(main.querySelector("#chord-page"));
  },

  tuner(main) {
    main.innerHTML = `<div class="page" id="tuner-page"></div>`;
    renderTuner(main.querySelector("#tuner-page"), state.settings);
  },

  settings(main) {
    const a = state.status?.audio;
    const s = state.settings;
    main.innerHTML = `
      <div class="page">
        <div class="page-head"><h1>Settings</h1><p>Settings are saved on this computer${isHub ? ", in this browser" : ""}.</p></div>
        <div class="two-col">
          <div class="card">
            <h3>Audio input</h3>
            <div class="row"><span class="dot ${a?.connected ? "ok" : "bad"}"></span><b>${a?.connected ? esc(a.device) : "Not connected"}</b></div>
            <dl class="kv">
              <dt>Driver</dt><dd>${a?.connected ? esc(a.driver) : "&ndash;"}</dd>
              <dt>Sample rate</dt><dd>${a?.connected ? a.sampleRate + " Hz" : "&ndash;"}</dd>
              <dt>Buffer</dt><dd>${a?.connected ? a.bufferSize + " samples" : "&ndash;"}</dd>
            </dl>
            <p>${isHub ? "Choose your audio interface (or microphone) and its input channel, check the level, and set the gain and monitoring in Audio setup." : "Choose the interface, driver and input channel, check the input level, and run the guided recognition tests in Audio setup &amp; diagnostics."}</p>
            <div><button class="btn primary" id="s-diag">${icons.wrench}${isHub ? "Audio setup" : "Audio setup &amp; diagnostics"}</button></div>
          </div>
          <div class="card">
            <h3>Tuning</h3>
            <div class="field">
              <label for="s-a4">Reference pitch: A4 = <span id="s-a4v" class="mono">${Number(s.a4Hz).toFixed(1)}</span> Hz</label>
              <input type="range" id="s-a4" min="430" max="450" step="0.5" value="${s.a4Hz}"/>
              <span class="hint">440 Hz is standard. Used by the tuner and all note recognition.</span>
            </div>
            <div class="field">
              <label for="s-tuning">Guitar tuning</label>
              <select id="s-tuning">${Object.entries(TUNINGS).map(([k, t]) => `<option value="${k}" ${k === s.tuning ? "selected" : ""}>${t.name}</option>`).join("")}</select>
              <span class="hint">Used by the tuner now, and by the fretboard and TAB import later.</span>
            </div>
          </div>
          <div class="card">
            <h3>Play Along</h3>
            <p>Live feedback needs to know your setup's delay.</p>
            <div><button class="btn primary" data-go="#/calibrate">Calibrate timing</button></div>
            <div class="field">
              <label for="s-av">Display offset: <span id="s-avv" class="mono">${Number(s.avOffsetMs ?? 0)}</span> ms</label>
              <input type="range" id="s-av" min="-150" max="150" step="5" value="${Number(s.avOffsetMs ?? 0)}"/>
              <span class="hint">The highway already allows for your interface's output latency. If notes still seem to reach the NOW line before you hear the click, move this right (later); if after, left. This moves only the picture; feedback timing has its own calibration above.</span>
            </div>
          </div>
          <div class="card">
            <h3>Display</h3>
            <label class="toggle"><input type="checkbox" id="s-motion" ${s.reduceMotion ? "checked" : ""}/> Reduce motion (no moving backgrounds or animations)</label>
          </div>
          <div class="card">
            <h3>About</h3>
            <p>${isHub ? `Guitar Hub ${esc(state.status?.app?.version ?? "")}, the Guitar Note Engine in your browser. Your songs, settings and progress stay on this PC: nothing you import or play is uploaded.` : `Guitar Note Engine ${esc(state.status?.app?.version ?? "")} &middot; Phase ${CURRENT_PHASE}. Runs fully offline: nothing is sent over the internet.`}</p>
            <div class="licences">
              <span>JUCE 9 (AGPLv3) &middot; Microsoft WebView2 SDK (BSD-style)</span>
              <span>Orbitron typeface &copy; The Orbitron Project Authors (SIL Open Font License 1.1)</span>
              <span>Full list: THIRD_PARTY_NOTICES.md</span>
            </div>
          </div>
        </div>
      </div>`;
    main.querySelector("#s-diag").onclick = () => window.gneOpenDiagnostics();
    const a4 = main.querySelector("#s-a4");
    a4.oninput = () => (main.querySelector("#s-a4v").textContent = Number(a4.value).toFixed(1));
    a4.onchange = async () => { s.a4Hz = Number(a4.value); knobs.a4?.setValue(s.a4Hz); await call("setSetting", "a4Hz", s.a4Hz); };
    main.querySelector("#s-tuning").onchange = async (e) => { s.tuning = e.target.value; knobs.tuning?.setValue(s.tuning); await call("setSetting", "tuning", s.tuning); };
    const av = main.querySelector("#s-av");
    av.oninput = () => (main.querySelector("#s-avv").textContent = av.value);
    av.onchange = async () => { s.avOffsetMs = Number(av.value); await call("setSetting", "avOffsetMs", s.avOffsetMs); };
    main.querySelector("#s-motion").onchange = async (e) => { s.reduceMotion = e.target.checked; applyMotion(); await call("setSetting", "reduceMotion", s.reduceMotion); };
  },
};

function comingSoon(main, id, emptyTitle, emptyText, plan) {
  const s = SECTIONS.find((x) => x.id === id);
  main.innerHTML = `
    <div class="page">
      <div class="page-head"><h1>${s.title}</h1><p>${s.blurb}</p></div>
      <div class="card empty">${icons[s.icon]}<h2>${emptyTitle}</h2><p>${emptyText}</p></div>
      <div class="card"><h3>Coming up</h3>
        <ul class="plan">${plan.map(([when, what]) => `<li><span class="chip soon">${when}</span><b>${what}</b></li>`).join("")}</ul>
      </div>
    </div>`;
}

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const applyMotion = () => document.documentElement.setAttribute("data-reduce-motion", String(!!state.settings.reduceMotion));

function route() {
  const [id, ...rest] = (location.hash.replace(/^#\//, "") || "home").split("/");
  const page = pages[id] ?? pages.home;
  const owner = { chords: "practice", song: "library", calibrate: "settings", exercises: "practice" }[id] ?? id;   // pages reached from a section light that key
  for (const k of document.querySelectorAll(".key[data-key]"))
    if (k.dataset.key === owner) k.setAttribute("aria-current", "page"); else k.removeAttribute("aria-current");
  const main = document.getElementById("main");
  page(main, ...rest.map(decodeURIComponent));
  main.scrollTop = 0;
}

window.gneOpenDiagnostics = () => call("openDiagnostics");

// ---------------------------------------------------------------------------
// Faceplate knobs. Each controls a real setting; the dial window shows the value while turning.
const knobs = {};
let knobReadTimer = 0;
function knobDisplay(text) {
  const d = document.getElementById("display"), r = document.getElementById("knob-read");
  if (!d) return;
  if (text) { r.textContent = text; d.classList.add("showing"); }
  else d.classList.remove("showing");
}
const debounce = (fn, ms) => { let t = 0; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

async function setupKnobs() {
  const ctl = (await call("getAudioControls")) ?? { gainDb: 0, monitorOn: false, monitorDb: -6, monitorAvailable: false };
  const rerenderIf = (...ids) => { const id = (location.hash.replace(/^#\//, "") || "home").split("/")[0]; if (ids.includes(id)) route(); };

  knobs.gain = createKnob({ id: "gain", label: "Gain", min: -12, max: 24, step: 0.5, value: ctl.gainDb, def: 0,
    format: (v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} dB`, marks: [[-12, "-12"], [0, "0"], [24, "+24"]],
    title: "Input gain (software, before recognition)", onDisplay: knobDisplay,
    onChange: debounce((v) => call("setInputGain", v), 60) });
  // MONITOR: fully left = off; above that the level of your guitar through the outputs
  const monOff = -49;
  knobs.monitor = createKnob({ id: "monitor", label: "Monitor", min: monOff, max: 0, step: 0.5, value: ctl.monitorOn ? ctl.monitorDb : monOff, def: monOff,
    format: (v) => (v <= monOff ? "OFF" : `${v.toFixed(1)} dB`), marks: [[monOff, "OFF"], [0, "0"]],
    title: "Hear your guitar through the interface outputs (fully left = off)", onDisplay: knobDisplay,
    onChange: debounce((v) => call("setMonitor", v > monOff, v > monOff ? v : -48), 60) });
  knobs.monitor.setDisabled(!ctl.monitorAvailable, "Monitoring needs an output: choose one in Settings > Audio setup & diagnostics");

  knobs.a4 = createKnob({ id: "a4", label: "A4 Ref", min: 430, max: 450, step: 0.5, value: state.settings.a4Hz, def: 440,
    format: (v) => `A4 ${v.toFixed(1)} Hz`, marks: [[430, "430"], [440, "440"], [450, "450"]],
    title: "Reference pitch for the tuner and all recognition", onDisplay: knobDisplay,
    onChange: (v) => { state.settings.a4Hz = v; saveA4(v); } });
  const saveA4 = debounce(async (v) => { await call("setSetting", "a4Hz", v); rerenderIf("tuner", "settings"); }, 250);

  const T = Object.entries(TUNINGS);
  const SHORT = { standard: "STD" };   // other positions are dots; the dial window names the tuning while turning
  knobs.tuning = createKnob({ id: "tuning", label: "Tuning", detents: T.map(([k, t]) => ({ value: k, short: SHORT[k] ?? "", long: t.name })),
    value: state.settings.tuning, def: "standard", title: "Guitar tuning (tuner, fretboard and import)", onDisplay: knobDisplay,
    onChange: async (k) => { state.settings.tuning = k; await call("setSetting", "tuning", k); rerenderIf("tuner", "settings"); } });

  document.getElementById("knobs-input").append(knobs.gain.el, knobs.monitor.el);
  document.getElementById("knobs-tuner").append(knobs.tuning.el, knobs.a4.el);
}
window.gneKnobs = knobs;   // pages keep the knobs in step when a setting changes there

/** Power-on: lamps and the screen wake up, both needles sweep across and back. */
function powerOn() {
  const reduce = state.settings.reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  document.body.classList.add("booting");
  setTimeout(() => { setNeedle("m-signal", 45); setNeedle("m-tuning", 45); }, 150);
  setTimeout(() => { setNeedle("m-signal", -45); setNeedle("m-tuning", -45); }, 650);
  setTimeout(() => { setNeedle("m-tuning", 0); document.body.classList.remove("booting"); }, 1100);
}

async function start() {
  shell();
  state.settings = { ...state.settings, ...((await call("getSettings")) ?? {}) };
  state.status = await call("getStatus");
  applyMotion();
  powerOn();
  await setupKnobs();
  showStatus();
  on("status", (st) => {
    const was = JSON.stringify(state.status?.audio);
    state.status = st;
    showStatus();
    if (knobs.monitor) call("getAudioControls").then((c) => c && knobs.monitor.setDisabled(!c.monitorAvailable,
      "Monitoring needs an output: choose one in Settings > Audio setup & diagnostics"));
    const id = (location.hash.replace(/^#\//, "") || "home");
    if (JSON.stringify(st.audio) !== was && (id === "home" || id === "settings")) route();
  });
  on("pitch", showLiveNote);
  // One click handler for data-go (navigate) and data-action (native actions); inline handlers are blocked by the CSP.
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { location.hash = go.dataset.go; return; }
    const act = e.target.closest("[data-action]");
    if (act?.dataset.action === "diagnostics") { e.preventDefault(); window.gneOpenDiagnostics(); }
  });
  window.addEventListener("hashchange", route);
  route();
}
start();
