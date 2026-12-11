// Chord Check: choose a chord, strum, see which strings rang.
// The checking (strum detection, ChordChecker, single-string follow-up, saving takes) is native;
// this page selects the chord and draws the result it is sent ("chord" event, getChord/selectChord).

import { on, call } from "./bridge.js";

const ROOTS = ["C", "C#/Db", "D", "D#/Eb", "E", "F", "F#/Gb", "G", "G#/Ab", "A", "A#/Bb", "B"];
const TYPES = ["Major", "Minor", "7", "m7", "Power (5)"];
const SHAPES = ["Open", "E-shape barre", "A-shape barre"];
const MARK = { heard: ["✓", "var(--vw-ok)"], weak: ["~", "var(--vw-warn)"], notheard: ["✗", "var(--vw-bad)"], covered: ["?", "var(--vw-text-faint)"] };

export async function renderChordCheck(root) {
  root.innerHTML = `
    <div class="page-head">
      <h1>Chord Check</h1>
      <p>Choose a chord, strum it once and let it ring. Each string is checked on its own.</p>
    </div>
    <div class="card">
      <div class="panel-label">Root</div>
      <div class="softkeys" id="c-root">${ROOTS.map((n, i) => key(n, i, "root")).join("")}</div>
      <div class="row" style="gap: var(--vw-space-6); align-items: flex-start">
        <div><div class="panel-label" style="margin-bottom: var(--vw-space-2)">Type</div>
          <div class="softkeys" id="c-type">${TYPES.map((n, i) => key(n, i, "type")).join("")}</div></div>
        <div><div class="panel-label" style="margin-bottom: var(--vw-space-2)">Shape</div>
          <div class="softkeys" id="c-shape">${SHAPES.map((n, i) => key(n, i + 1, "shape")).join("")}</div></div>
      </div>
    </div>
    <div class="lcd" id="c-status" role="status" aria-live="polite"><span class="small">Connecting...</span></div>
    <div class="chord-layout">
      <div class="card" id="c-diagram"></div>
      <div class="card">
        <div class="lcd" id="c-headline"><div class="big">Waiting for a strum</div></div>
        <h3>Findings</h3>
        <div id="c-details" class="findings"></div>
        <div class="legend">
          <span><b style="color: var(--vw-ok)">✓</b>rang</span><span><b style="color: var(--vw-warn)">~</b>weak</span>
          <span><b style="color: var(--vw-bad)">✗</b>not heard</span><span><b style="color: var(--vw-text-faint)">?</b>can't tell in a strum - pick it alone</span>
        </div>
      </div>
    </div>`;

  let sel = { root: 7, type: 0, shape: 1 };
  const draw = (c) => {
    if (!c || !root.isConnected) return;
    sel = c.selection ?? sel;
    for (const [id, k] of [["c-root", "root"], ["c-type", "type"], ["c-shape", "shape"]])
      for (const b of root.querySelectorAll(`#${id} .softkey`)) b.setAttribute("aria-pressed", String(Number(b.dataset.v) === sel[k]));
    const st = root.querySelector("#c-status");
    st.className = "lcd";
    // Lamp lit while listening for a strum
    st.innerHTML = `<span class="lamp" style="display:inline-block; margin-right:10px; ${c.armed ? "background: var(--vw-ok); box-shadow: 0 0 8px var(--vw-ok)" : ""}"></span>${esc(c.status || "")}`;
    const h = root.querySelector("#c-headline");
    h.className = "lcd " + (c.kind && c.kind !== "none" ? c.kind : "");
    h.innerHTML = `<div class="big">${esc(c.headline || (c.chord ? `Strum ${c.chord.name}` : "Choose a chord"))}</div>
                   ${c.chord ? `<div class="small">${esc(c.chord.shapeName)} &middot; ${esc(c.chord.fretString)}${c.checks ? ` &middot; check ${c.checks}` : ""}</div>` : ""}`;
    const lines = String(c.details || "").split("\n").map((l) => l.trim()).filter(Boolean);
    root.querySelector("#c-details").innerHTML = lines.length
      ? `<ul class="findings">${lines.map((l) => `<li>${esc(l.replace(/^- /, ""))}</li>`).join("")}</ul>` : "";
    root.querySelector("#c-diagram").innerHTML = c.chord ? diagram(c.chord, c.strings || []) : "";
  };

  root.addEventListener("click", async (e) => {
    const b = e.target.closest(".softkey[data-k]");
    if (!b) return;
    sel = { ...sel, [b.dataset.k]: Number(b.dataset.v) };
    draw(await call("selectChord", sel.root, sel.type, sel.shape));
  });
  const off = on("chord", (c) => { if (!root.isConnected) { off(); return; } draw(c); });
  draw(await call("getChord"));
}

const key = (label, v, k) => `<button class="softkey" data-k="${k}" data-v="${v}" aria-pressed="false">${label}</button>`;
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Chord box: 6 strings (6th on the left), frets, dots, open/muted markers, and a result badge per string. */
export function diagram(chord, strings) {
  const W = 360, x0 = 60, dx = (W - 2 * x0 + 40) / 5, y0 = 70, frets = Math.max(4, chord.lastFret - chord.firstFret + 1), dy = 52;
  const xs = (s) => x0 + dx * s;
  let g = "";
  for (let f = 0; f <= frets; f++) {
    const y = y0 + f * dy;
    g += `<line class="${f === 0 && chord.firstFret === 1 ? "nut" : "fret"}" x1="${xs(0)}" y1="${y}" x2="${xs(5)}" y2="${y}"/>`;
  }
  for (let s = 0; s < 6; s++) g += `<line class="string" x1="${xs(s)}" y1="${y0}" x2="${xs(s)}" y2="${y0 + frets * dy}" stroke-width="${1 + (5 - s) * 0.35}"/>`;
  if (chord.firstFret > 1) g += `<text class="fretno" x="${xs(0) - 16}" y="${y0 + dy * 0.5 + 5}">${chord.firstFret}fr</text>`;
  chord.frets.forEach((f, s) => {
    if (f < 0) g += `<text class="mute" x="${xs(s)}" y="${y0 - 18}">×</text>`;
    else if (f === 0) g += `<circle class="open" cx="${xs(s)}" cy="${y0 - 24}" r="8"/>`;
    else g += `<circle class="dot" cx="${xs(s)}" cy="${y0 + (f - chord.firstFret + 0.5) * dy}" r="14"/>`;
  });
  const by = y0 + frets * dy + 38;
  strings.forEach((st, s) => {
    const m = MARK[st.status];
    if (m) g += `<rect class="badge" x="${xs(s) - 19}" y="${by - 19}" width="38" height="38" rx="7" fill="color-mix(in srgb, ${m[1]} 18%, transparent)" stroke="${m[1]}"/>
                 <text class="badge-text" x="${xs(s)}" y="${by}" fill="${m[1]}">${m[0]}</text>`;
  });
  chord.notes.forEach((n, s) => {
    g += `<text class="note" x="${xs(s)}" y="${by + 38}">${n}</text><text class="sno" x="${xs(s)}" y="${by + 54}">str ${6 - s}</text>`;
  });
  return `<svg class="diagram" viewBox="0 0 ${W + 40} ${by + 64}" role="img" aria-label="Chord diagram for ${esc(chord.name)}">${g}</svg>`;
}
