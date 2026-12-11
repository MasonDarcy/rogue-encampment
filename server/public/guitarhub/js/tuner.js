// Tuner: shows the note the engine hears and how far it is from the nearest string of the
// chosen tuning. Pitch comes from the native engine (MPM detector), ~30 updates per second.

import { on, call } from "./bridge.js";

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const noteName = (m) => NAMES[((m % 12) + 12) % 12];
export const noteFull = (m) => noteName(m) + (Math.floor(m / 12) - 1);

// MIDI notes, 6th (low) string first.
export const TUNINGS = {
  standard:     { name: "Standard (E A D G B E)",        notes: [40, 45, 50, 55, 59, 64] },
  halfDown:     { name: "Half step down (Eb Ab Db Gb Bb Eb)", notes: [39, 44, 49, 54, 58, 63] },
  fullDown:     { name: "Full step down (D G C F A D)",  notes: [38, 43, 48, 53, 57, 62] },
  dropD:        { name: "Drop D (D A D G B E)",          notes: [38, 45, 50, 55, 59, 64] },
  doubleDropD:  { name: "Double drop D (D A D G B D)",   notes: [38, 45, 50, 55, 59, 62] },
  dadgad:       { name: "DADGAD",                        notes: [38, 45, 50, 55, 57, 62] },
  openG:        { name: "Open G (D G D G B D)",          notes: [38, 43, 50, 55, 59, 62] },
  openD:        { name: "Open D (D A D F# A D)",         notes: [38, 45, 50, 54, 57, 62] },
  openE:        { name: "Open E (E B E G# B E)",         notes: [40, 47, 52, 56, 59, 64] },
};

const IN_TUNE_CENTS = 3;        // shown as in tune within +-3 cents ...
const HOLD_MS = 400;            // ... held this long

export function renderTuner(root, settings) {
  const tuning = TUNINGS[settings.tuning] ?? TUNINGS.standard;
  root.innerHTML = `
    <div class="page-head">
      <h1>Tuner</h1>
      <p>Play one string at a time and let it ring. The tuner picks the nearest string of the tuning, or click a string to tune to it.</p>
    </div>
    <div class="tuner idle" id="tuner">
      <div class="card tuner-main">
        <div class="in-tune-lamp"><span class="lamp"></span>In tune</div>
        <div class="led-strip" id="t-leds" role="img" aria-label="Tuning: cents from the target string">${ledsHtml()}</div>
        <div class="led-scale"><span>-50</span><span>-25</span><span>0</span><span>+25</span><span>+50</span></div>
        <div class="tuner-note" id="t-note">&ndash;</div>
        <div class="tuner-hint" id="t-hint" role="status" aria-live="polite">Play a string</div>
        <div class="tuner-readout"><span id="t-hz">&ndash; Hz</span><span id="t-cents">&ndash; cents</span><span id="t-a4">A4 = ${Number(settings.a4Hz).toFixed(1)} Hz</span></div>
      </div>
      <div class="card">
        <div class="field">
          <label for="t-tuning">Tuning</label>
          <select id="t-tuning">${Object.entries(TUNINGS).map(([k, t]) => `<option value="${k}" ${t === tuning ? "selected" : ""}>${t.name}</option>`).join("")}</select>
        </div>
        <h3>Strings</h3>
        <div class="strings" id="t-strings"></div>
        <button class="btn" id="t-auto">Pick the string automatically</button>
      </div>
    </div>`;

  const el = (id) => root.querySelector("#" + id);
  const notes = tuning.notes;
  let pinned = -1;            // index into notes (0 = 6th string), -1 = automatic
  const done = new Set();
  let inTuneSince = 0;
  let lastDrawn = -1;

  const stringsEl = el("t-strings");
  const drawStrings = (target) => {
    stringsEl.innerHTML = notes.map((m, i) => {
      const n = 6 - i;
      const cls = ["string-btn", i === target ? "target" : "", done.has(i) ? "done" : ""].join(" ");
      return `<button class="${cls}" data-i="${i}" style="--c: var(--vw-string-${n})">
        <span class="num">${n}</span><span class="name">${noteFull(m)}</span>
        <span class="state">${done.has(i) ? "in tune &#10003;" : i === pinned ? "selected" : ""}</span></button>`;
    }).reverse().join("");      // 1st string at the top, like the guitar seen from the player
  };
  drawStrings(-1);
  stringsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".string-btn");
    if (!b) return;
    pinned = Number(b.dataset.i);
    drawStrings(pinned); lastDrawn = pinned;
  });
  el("t-auto").addEventListener("click", () => { pinned = -1; drawStrings(-1); lastDrawn = -1; });
  el("t-tuning").addEventListener("change", async (e) => {
    window.gneKnobs?.tuning?.setValue(e.target.value);
    await call("setSetting", "tuning", e.target.value);
    settings.tuning = e.target.value;
    renderTuner(root, settings);
  });

  const tunerEl = el("tuner"), leds = [...root.querySelectorAll(".led")];
  const showLeds = (cents) => {          // one LED per 2.5 cents; the centre one is in tune
    const k = cents === null ? -1 : Math.round((Math.max(-50, Math.min(50, cents)) + 50) / 2.5);
    leds.forEach((led, i) => {
      const on = i === k;
      led.classList.toggle("on", on);
      if (on) led.style.setProperty("--c", Math.abs(cents) <= IN_TUNE_CENTS ? "var(--vw-ok)" : cents < 0 ? "var(--vw-cyan)" : "var(--vw-pink)");
    });
  };
  const off = on("pitch", (p) => {
    if (!root.isConnected) { off(); return; }
    if (!p.sounding || !(p.hz > 0)) {
      tunerEl.classList.add("idle");
      tunerEl.classList.remove("in-tune");
      el("t-hint").textContent = p.running ? "Play a string" : "No audio input - connect it in Settings";
      inTuneSince = 0;
      showLeds(null);
      return;
    }
    tunerEl.classList.remove("idle");
    const a4 = p.a4Hz || settings.a4Hz;
    const mf = 69 + 12 * Math.log2(p.hz / a4);
    let target = pinned;
    if (target < 0) {
      let best = Infinity;
      notes.forEach((m, i) => { const d = Math.abs(mf - m); if (d < best) { best = d; target = i; } });
    }
    const cents = (mf - notes[target]) * 100;
    showLeds(cents);
    const nearest = Math.round(mf);
    el("t-note").innerHTML = `${noteName(nearest)}<sub>${Math.floor(nearest / 12) - 1}</sub>`;
    el("t-hz").textContent = `${p.hz.toFixed(2)} Hz`;
    el("t-cents").textContent = `${cents >= 0 ? "+" : ""}${cents.toFixed(1)} cents`;

    const now = performance.now();
    const close = Math.abs(cents) <= IN_TUNE_CENTS;
    if (close) { if (!inTuneSince) inTuneSince = now; } else inTuneSince = 0;
    const inTune = close && now - inTuneSince >= HOLD_MS;
    tunerEl.classList.toggle("in-tune", inTune);
    const s = `${6 - target}${["th", "th", "th", "rd", "nd", "st"][target]} string (${noteFull(notes[target])})`;
    if (Math.abs(cents) > 100) el("t-hint").textContent = `${s}: ${cents > 0 ? "far too high - tune down" : "far too low - tune up"}`;
    else if (inTune) el("t-hint").textContent = `${s}: in tune`;
    else if (close) el("t-hint").textContent = `${s}: almost - hold it`;
    else el("t-hint").textContent = `${s}: ${cents > 0 ? "too high - tune down" : "too low - tune up"}`;
    if (inTune && !done.has(target)) { done.add(target); lastDrawn = -2; }
    const want = pinned >= 0 ? pinned : target;
    if (want !== lastDrawn) { drawStrings(want); lastDrawn = want; }
  });
}

function ledsHtml() {
  return Array.from({ length: 41 }, (_, i) => `<span class="led ${i === 20 ? "center" : ""}"></span>`).join("");
}
