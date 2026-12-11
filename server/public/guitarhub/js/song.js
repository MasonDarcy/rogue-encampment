// Song view: opens a song from the library and draws its TAB straight from the stored song
// (gne-song JSON) - exactly what play-along will use, so an import can be checked by eye.
// Notes are placed by their time in the bar, so the spacing shows the rhythm.

import { call } from "./bridge.js";
import { noteFull } from "./tuner.js";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const PPQ = 960;
const TECH_MARK = { hammerPull: "h", slide: "/", bend: "b", release: "r", vibrato: "~", tap: "t" };

export async function renderSong(root, id) {
  root.innerHTML = `<div class="lcd"><span class="small">Loading...</span></div>`;
  const song = await call("getSong", id);
  if (!song || !song.tracks) {
    root.innerHTML = `<div class="card empty"><h2>Song not found</h2><p>It may have been deleted.</p>
      <div><button class="btn" data-go="#/library">Back to the library</button></div></div>`;
    return;
  }
  let trackIndex = 0;
  const secs = songSeconds(song);
  const tempoText = song.tempos.map((t, i) => (i === 0 ? `${round(t.bpm)} bpm` : `${round(t.bpm)} from bar ${barOf(song, t.tick)}`)).join(", ");
  const sigs = [...new Set(song.measures.map((m) => `${m.num}/${m.den}`))].join(", ");

  root.innerHTML = `
    <div class="row" style="justify-content: space-between">
      <button class="btn" data-go="#/library">&larr; Library</button>
      <button class="btn primary" data-go="#/play/${encodeURIComponent(id)}">&#9654; Play along</button>
    </div>
    <div class="page-head">
      <h1>${esc(song.title || song.source?.file)}</h1>
      <p>${esc(song.artist || "Unknown artist")}</p>
    </div>
    <div class="card">
      <div class="kv-row">
        <span>Length <b>${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, "0")}</b></span>
        <span>Bars <b>${song.measures.length}</b></span>
        <span>Tempo <b>${esc(tempoText)}</b></span>
        <span>Time <b>${esc(sigs)}</b></span>
        <span>From <b>${esc(song.source?.file ?? "")}</b></span>
      </div>
      <div class="softkeys" id="s-tracks">${song.tracks.map((t, i) =>
        `<button class="softkey" data-t="${i}" aria-pressed="${i === 0}">${esc(t.name || "Track " + (i + 1))}</button>`).join("")}</div>
      <div class="kv-row" id="s-track-info"></div>
    </div>
    <div class="card tabview" id="s-tab"></div>
    <p class="hint">Text TAB has no rhythm: for those songs the spacing shows the estimated timing. Play-along will use exactly this data.</p>`;

  const draw = () => {
    const t = song.tracks[trackIndex];
    const notes = t.beats.reduce((n, b) => n + (b.notes ?? []).filter((x) => !x.tie).length, 0);
    root.querySelector("#s-track-info").innerHTML = `
      <span>Tuning <b>${[...t.tuning].reverse().map(noteFull).join(" ")}</b> (1st string first)</span>
      ${t.capo ? `<span>Capo <b>${t.capo}</b></span>` : ""}
      <span>Notes <b>${notes}</b></span>`;
    const tab = root.querySelector("#s-tab");
    tab.innerHTML = drawTab(song, t, Math.max(600, tab.clientWidth - 40));
  };
  root.querySelector("#s-tracks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    trackIndex = Number(b.dataset.t);
    for (const k of root.querySelectorAll("#s-tracks .softkey")) k.setAttribute("aria-pressed", String(k === b));
    draw();
  });
  draw();
}

const round = (x) => Math.round(x * 10) / 10;
function barOf(song, tick) { let i = 0; while (i + 1 < song.measures.length && song.measures[i + 1].tick <= tick) i++; return i + 1; }
function songSeconds(song) {
  const last = song.measures[song.measures.length - 1];
  const end = last ? last.tick + (PPQ * 4 * last.num) / last.den : 0;
  let sec = 0, at = 0, bpm = song.tempos[0]?.bpm ?? 120;
  for (const t of song.tempos) { if (t.tick >= end) break; sec += ((t.tick - at) / PPQ) * (60 / bpm); at = t.tick; bpm = t.bpm; }
  return sec + ((end - at) / PPQ) * (60 / bpm);
}

/** One SVG per row of bars. layout[songMeasure] receives { row, x, w, pad } (viewBox units) for cursors. Bars are as wide as their content needs, then rows are stretched to the width. */
export function drawTab(song, track, width, layout = [], compact = false) {
  const n = track.tuning.length;
  const names = [...track.tuning].reverse().map((m) => noteFull(m).replace(/-?\d+$/, ""));   // 1st string first
  const LEFT = 28, TOP = compact ? 34 : 56, GAP = compact ? 12 : 14, PAD = 14;
  const ySection = TOP - (compact ? 22 : 42), yNum = TOP - (compact ? 10 : 26), yChord = TOP - (compact ? 10 : 10), xSection = compact ? 22 : 3;   // rows above the staff: section (TOP-42), bar number and repeat (TOP-26), chord names (TOP-10)
  const H = TOP + GAP * (n - 1) + (compact ? 12 : 16);
  const index = new Map(track.beats.map((b, i) => [b, i]));
  // beats per measure
  const measures = song.measures.map((m, i) => ({ ...m, index: i, len: song.measures[i + 1] ? song.measures[i + 1].tick - m.tick : (PPQ * 4 * m.num) / m.den, beats: [] }));
  let mi = 0;
  for (const b of track.beats) {
    while (mi + 1 < measures.length && measures[mi + 1].tick <= b.tick) mi++;
    if (measures[mi]) measures[mi].beats.push(b);
  }
  for (const m of measures) m.want = Math.max(110, 34 + 26 * m.beats.filter((b) => b.notes).length, (m.len / PPQ) * 34);
  // rows
  const rows = [];
  let row = [], used = 0;
  for (const m of measures) {
    if (row.length && used + m.want > width - LEFT) { rows.push(row); row = []; used = 0; }
    row.push(m); used += m.want;
  }
  if (row.length) rows.push(row);

  return rows.map((r, ri) => {
    const total = r.reduce((s, m) => s + m.want, 0);
    const scale = ri === rows.length - 1 && total < (width - LEFT) * 0.7 ? 1 : (width - LEFT) / total;   // last row is not stretched
    let x = LEFT, g = "";
    const y = (s) => TOP + GAP * (s - 1);                      // s: 1 = top line = highest string
    for (let s = 1; s <= n; s++) g += `<text class="tab-name" x="${LEFT - 8}" y="${y(s)}">${esc(names[s - 1])}</text>`;
    for (const m of r) {
      const w = m.want * scale;
      layout[m.index] = { row: ri, x, w, pad: PAD };
      for (let s = 1; s <= n; s++) g += `<line class="tab-line" x1="${x}" y1="${y(s)}" x2="${x + w}" y2="${y(s)}"/>`;
      g += `<line class="tab-bar ${m.repeatStart ? "repeat" : ""}" x1="${x}" y1="${y(1)}" x2="${x}" y2="${y(n)}"/>`;
      if (m.repeatStart) g += dots(x + 6, y, n);
      if (m.repeatCount) {
        g += `<line class="tab-bar repeat" x1="${x + w}" y1="${y(1)}" x2="${x + w}" y2="${y(n)}"/>` + dots(x + w - 6, y, n);
        g += `<text class="tab-repeat" x="${x + w - 2}" y="${ySection}">x${m.repeatCount}</text>`;
      }
      g += `<text class="tab-num" x="${x + 3}" y="${yNum}">${m.index + 1}</text>`;
      if (m.section) g += `<text class="tab-section" x="${x + xSection}" y="${ySection}">${esc(m.section)}</text>`;
      for (const b of m.beats) {
        const bx = x + PAD + ((b.tick - m.tick) / m.len) * (w - 2 * PAD);
        if (b.chord) g += `<text class="tab-chord" x="${bx - 4}" y="${yChord}">${esc(b.chord)}</text>`;
        let pm = false;
        for (const nt of b.notes ?? []) {
          const tech = nt.tech ?? [];
          const label = tech.includes("dead") ? "x" : nt.tie || tech.includes("ghost") ? `(${nt.f})` : tech.includes("harmonic") ? `<${nt.f}>` : String(nt.f);
          const tw = 7 * label.length + 4;
          g += `<rect class="tab-mask" x="${bx - tw / 2}" y="${y(nt.s) - 7}" width="${tw}" height="14"/>`;
          g += `<text class="tab-fret ${nt.tie ? "tie" : ""}" data-b="${index.get(b)}" x="${bx}" y="${y(nt.s)}">${esc(label)}</text>`;
          const marks = tech.map((t) => TECH_MARK[t]).filter(Boolean).join("");
          if (marks) g += `<text class="tab-tech" x="${bx + tw / 2 + 5}" y="${y(nt.s) - 3}">${esc(marks)}</text>`;
          pm ||= tech.includes("palmMute");
        }
        if (pm) g += `<text class="tab-pm" x="${bx}" y="${y(n) + 13}">PM</text>`;
      }
      x += w;
    }
    const last = r[r.length - 1];
    if (!last.repeatCount) g += `<line class="tab-bar" x1="${x}" y1="${y(1)}" x2="${x}" y2="${y(n)}"/>`;
    return `<svg data-row="${ri}" data-vbw="${x + 2}" viewBox="0 0 ${x + 2} ${H}" style="max-width:${x + 2}px" role="img" aria-label="TAB bars ${r[0].index + 1} to ${last.index + 1}">${g}</svg>`;
  }).join("");
}

function dots(x, y, n) {
  const mid = (n + 1) / 2;
  return `<circle class="tab-dot" cx="${x}" cy="${(y(Math.floor(mid)) + y(Math.floor(mid) + (n % 2 ? 0 : 1))) / 2 - 7}" r="2"/>` +
         `<circle class="tab-dot" cx="${x}" cy="${(y(Math.floor(mid)) + y(Math.floor(mid) + (n % 2 ? 0 : 1))) / 2 + 7}" r="2"/>`;
}
