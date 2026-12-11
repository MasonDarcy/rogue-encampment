// Scales & Theory (Phase 12): an interactive fretboard for scales, modes, arpeggios and chords, in any key
// and tuning. Click a note to hear it; play your guitar and the note you play lights up; open any position
// on the Play page to practise it with the highway and live feedback.
import { on, call } from "./bridge.js";
import * as T from "./theory.js";
import { TUNINGS } from "./tuner.js";
import { LENGTHS, positionId } from "./exercises.js";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const STORE = "theory";
const COLOURS = { root: "var(--vw-pink)", third: "var(--vw-cyan)", fifth: "var(--vw-yellow)", seventh: "var(--vw-orange)", other: "var(--vw-purple)" };
const role = (iv) => {
  const d = T.parseInterval(iv).degree;
  return iv === "1" ? "root" : d === 3 ? "third" : d === 5 ? "fifth" : d === 7 ? "seventh" : "other";
};

/** link: optional [pattern id, key 0-11, system, position, chord degree 1-7] from #/theory/... */
export function renderTheory(root, settings, link = []) {
  const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
  const [lId, lKey, lSys, lPos, lChord] = link;
  if (T.pattern(lId)) Object.assign(saved, { id: lId, sys: lSys ?? "neck", pos: Number(lPos) || 0 });
  if (lKey !== undefined && Number(lKey) >= 0 && Number(lKey) < 12) saved.key = Number(lKey);
  const st = {
    key: Number.isInteger(saved.key) ? saved.key : 9,
    id: T.pattern(saved.id) ? saved.id : "minorpent",
    tuning: TUNINGS[saved.tuning] ? saved.tuning : (TUNINGS[settings?.tuning] ? settings.tuning : "standard"),
    labels: saved.labels === "iv" ? "iv" : "notes",
    sys: saved.sys ?? "neck", pos: saved.pos ?? 0,
    perBar: LENGTHS[saved.perBar] ? saved.perBar : 8, bpm: saved.bpm ?? 70,
    overlay: Number(lChord) >= 1 && Number(lChord) <= 7 ? Number(lChord) - 1 : null,   // a chord in the key shown on top, or null
  };
  const save = () => localStorage.setItem(STORE, JSON.stringify({ key: st.key, id: st.id, tuning: st.tuning, labels: st.labels, sys: st.sys, pos: st.pos, perBar: st.perBar, bpm: st.bpm }));

  const option = (group, list, kind) => `<optgroup label="${esc(group)}">${list.map((x) =>
    `<option value="${x[1]}">${esc(kind === "chord" && x[3] && x[3] !== x[2] ? `${x[2]} (${x[3]})` : x[2])}</option>`).join("")}</optgroup>`;
  const groups = (list, kind) => [...new Set(list.map((x) => x[0]))].map((g) => option(g, list.filter((x) => x[0] === g), kind)).join("");
  root.innerHTML = `
    <div class="page-head th-head"><h1>Scales &amp; Theory</h1>
      <p>Click a note to hear it. Play your guitar: the note you play lights up.</p></div>
    <div class="card th-controls">
      <div class="th-row">
        <span class="panel-label">Key</span>
        <span class="softkeys th-keys">${T.KEY_NAMES.map((k, i) => `<button class="softkey small" data-key="${i}">${k.replace("/", "<small>/</small>")}</button>`).join("")}</span>
      </div>
      <div class="th-row">
        <span class="panel-label">Show</span>
        <select id="th-pat" aria-label="Scale or chord"><optgroup label="&mdash; Scales &mdash;"></optgroup>${groups(T.SCALES, "scale")}
          <optgroup label="&mdash; Chords and arpeggios &mdash;"></optgroup>${groups(T.CHORDS, "chord")}</select>
        <span class="panel-label">Tuning</span>
        <select id="th-tuning" aria-label="Tuning">${Object.entries(TUNINGS).map(([k, t]) => `<option value="${k}">${esc(t.name)}</option>`).join("")}</select>
        <span class="panel-label">Labels</span>
        <span class="softkeys"><button class="softkey small" data-labels="notes">Notes</button><button class="softkey small" data-labels="iv">Intervals</button></span>
      </div>
      <div class="th-row">
        <span class="panel-label">Position</span>
        <select id="th-sys" aria-label="Position system"></select>
        <span class="softkeys" id="th-posnav"><button class="softkey small" id="th-prev" title="Lower on the neck">&#9664;</button>
          <span class="th-poslabel" id="th-pos"></span><button class="softkey small" id="th-next" title="Higher on the neck">&#9654;</button></span>
        <button class="softkey" id="th-hear" title="Play the notes shown, up and back down">&#9654; Hear it</button>
        <span class="pr-sep"></span>
        <select id="th-len" aria-label="Note length">${Object.entries(LENGTHS).map(([n, l]) => `<option value="${n}">${l}</option>`).join("")}</select>
        <input type="number" id="th-bpm" min="30" max="240" step="5" aria-label="Tempo" /><span class="th-unit">bpm</span>
        <button class="btn primary" id="th-practise">Practise &#9654;</button>
      </div>
    </div>
    <div class="card th-board-card"><svg class="th-board" id="th-board" role="img"></svg>
      <div class="th-legend" id="th-legend"></div></div>
    <div class="th-info">
      <div class="card th-about" id="th-about"></div>
      <div class="card th-chords" id="th-chords"></div>
      <div class="card th-live" id="th-live"><span class="panel-label">You played</span><div class="th-heard" id="th-heard">&ndash;</div><div class="th-heardinfo" id="th-heardinfo">Play a note on your guitar</div></div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  $("#th-pat").value = st.id; $("#th-tuning").value = st.tuning; $("#th-len").value = String(st.perBar); $("#th-bpm").value = st.bpm;

  let heard = null, heardAt = 0, playing = null, sounding = null;
  const tuning = () => TUNINGS[st.tuning].notes;
  const pat = () => T.pattern(st.id);

  function systems() { return T.positionSystems(pat(), tuning(), st.key); }
  function current() {
    const sys = systems().find((s) => s.id === st.sys) ?? systems()[0];
    st.sys = sys.id; st.pos = Math.max(0, Math.min(sys.count - 1, st.pos));
    return { sys, notes: T.positionNotes(pat(), tuning(), st.key, sys.id, st.pos) };
  }

  function paint() {
    save();
    const p = pat(), tun = tuning(), { sys, notes: inPos } = current();
    for (const b of root.querySelectorAll("[data-key]")) b.setAttribute("aria-pressed", String(Number(b.dataset.key) === st.key));
    for (const b of root.querySelectorAll("[data-labels]")) b.setAttribute("aria-pressed", String(b.dataset.labels === st.labels));
    const opts = systems().map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
    if ($("#th-sys").dataset.opts !== opts) { $("#th-sys").innerHTML = opts; $("#th-sys").dataset.opts = opts; }
    if ($("#th-sys").value !== sys.id) $("#th-sys").value = sys.id;
    $("#th-posnav").hidden = sys.id === "neck";
    $("#th-pos").textContent = sys.id === "neck" ? "" : `${sys.label(st.pos)} (${st.pos + 1} of ${sys.count})`;
    $("#th-practise").disabled = sys.id === "neck";
    $("#th-practise").title = sys.id === "neck" ? "Choose a position (CAGED, 3 notes per string, boxes or triads) to practise it"
      : "Practise this position on the Play page (up and back down), with the highway and live feedback";
    paintBoard(p, tun, inPos);
    paintAbout(p);
    paintChords(p);
  }

  // --- the fretboard ---
  function paintBoard(p, tun, inPos) {
    const svg = $("#th-board"), W = svg.clientWidth || 1100, H = svg.clientHeight || 250;
    const maxPosFret = inPos ? Math.max(...inPos.map((n) => n.f)) : 0;
    const frets = maxPosFret > 17 ? 22 : 17, n = tun.length;
    const nameW = 20, openW = 58, right = 12, top = 18, bottom = 26, laneH = (H - top - bottom) / (n - 1);
    // real fret spacing (each fret 2^(-1/12) of the one before), scaled to the width
    const scale = (W - openW - right) / (1 - Math.pow(2, -frets / 12));
    const fx = (f) => openW + scale * (1 - Math.pow(2, -f / 12));
    const cx = (f) => (f === 0 ? (nameW + openW) / 2 - 2 : (fx(f - 1) + fx(f)) / 2);
    const sy = (s) => top + (s - 1) * laneH;
    const all = T.notesOnNeck(tun, st.key, p.iv, frets);
    const inSet = inPos ? new Set(inPos.map((x) => `${x.s}:${x.f}`)) : null;
    const chord = st.overlay !== null ? T.diatonicChords(st.key, p.iv)[st.overlay] : null;
    const chordPcs = chord ? new Set(T.semitones(chordIv(chord)).map((x) => (chord.rootPc + x) % 12)) : null;
    let g = `<defs><linearGradient id="th-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0d2e"/><stop offset="1" stop-color="#120822"/></linearGradient></defs>`;
    g += `<rect x="${openW}" y="${top - 12}" width="${fx(frets) - openW}" height="${H - top - bottom + 24}" rx="4" fill="url(#th-wood)" stroke="rgba(185,140,255,0.25)"/>`;
    for (const f of [3, 5, 7, 9, 15, 17, 19, 21].filter((f) => f <= frets)) g += `<circle cx="${cx(f)}" cy="${top + (H - top - bottom) / 2}" r="5" fill="rgba(255,255,255,0.10)"/>`;
    for (const f of [12, 24].filter((f) => f <= frets)) for (const k of [0.3, 0.7]) g += `<circle cx="${cx(f)}" cy="${top + (H - top - bottom) * k}" r="5" fill="rgba(255,255,255,0.10)"/>`;
    g += `<rect x="${openW - 4}" y="${top - 12}" width="6" height="${H - top - bottom + 24}" fill="#e8dcc0" opacity="0.85"/>`;   // nut
    for (let f = 1; f <= frets; f++) {
      g += `<line x1="${fx(f)}" y1="${top - 12}" x2="${fx(f)}" y2="${H - bottom + 12}" stroke="rgba(200,190,220,0.45)" stroke-width="2"/>`;
      g += `<text x="${cx(f)}" y="${H - 6}" class="th-fretno">${f}</text>`;
    }
    for (let s = 1; s <= n; s++) {
      g += `<line x1="${openW - 2}" y1="${sy(s)}" x2="${fx(frets)}" y2="${sy(s)}" stroke="var(--vw-string-${Math.min(s, 6)})" stroke-opacity="0.55" stroke-width="${1 + s * 0.45}"/>`;
      g += `<text x="4" y="${sy(s) + 4}" class="th-strname">${esc(T.SHARP_NAMES[T.openMidi(tun, s) % 12])}</text>`;
    }
    const r = Math.max(8, Math.min(13, laneH * 0.42, (fx(frets) - fx(frets - 1)) * 0.42));
    for (const x of all) {
      const inside = !inSet || inSet.has(`${x.s}:${x.f}`);
      const rr = inside ? r : r * 0.55, fill = COLOURS[role(x.iv)];
      const lit = heard && Date.now() - heardAt < 1500 && heard.midi === x.midi;
      const now = sounding && sounding.midi === x.midi && sounding.s === x.s;
      const inChord = chordPcs?.has(x.pc);
      g += `<g class="th-note${inside ? "" : " ghost"}" data-midi="${x.midi}" data-s="${x.s}" data-f="${x.f}">`;
      if (inChord && inside) g += `<circle cx="${cx(x.f)}" cy="${sy(x.s)}" r="${rr + 4}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
      if (lit || now) g += `<circle cx="${cx(x.f)}" cy="${sy(x.s)}" r="${rr + 7}" fill="none" stroke="var(--vw-ok)" stroke-width="3" class="th-ring"/>`;
      g += `<circle cx="${cx(x.f)}" cy="${sy(x.s)}" r="${rr}" fill="${fill}" fill-opacity="${inside ? (chordPcs && !inChord ? 0.45 : 1) : 0.28}"/>`;
      if (inside) g += `<text x="${cx(x.f)}" y="${sy(x.s) + 4}" class="th-label">${esc(st.labels === "iv" ? T.intervalLabel(x.iv) : x.name)}</text>`;
      g += `</g>`;
    }
    // a heard note that is NOT in the scale: a red mark where it sounds
    if (heard && Date.now() - heardAt < 1500 && !heard.inScale)
      for (let s = 1; s <= n; s++) {
        const f = heard.midi - T.openMidi(tun, s);
        if (f >= 0 && f <= frets) g += `<g class="th-wrong"><circle cx="${cx(f)}" cy="${sy(s)}" r="${r}" fill="none" stroke="var(--vw-bad)" stroke-width="3"/><text x="${cx(f)}" y="${sy(s) + 4}" class="th-label wrong">&#10007;</text></g>`;
      }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("aria-label", `${spelled().root} ${p.name} on the fretboard`);
    svg.innerHTML = g;
    const roles = ["root", "third", "fifth", "seventh", "other"].filter((k) => p.iv.some((x) => role(x) === k));
    $("#th-legend").innerHTML = roles.map((k) => `<span><i style="background:${COLOURS[k]}"></i>${{ root: "Root", third: "3rd", fifth: "5th", seventh: "7th", other: "Other notes" }[k]}</span>`).join("")
      + (inSet ? `<span><i class="ghost"></i>Outside this position</span>` : "") + (chord ? `<span><i class="ring"></i>${esc(chord.symbol)} chord tones</span>` : "");
  }
  const chordIv = (c) => T.pattern(c.id)?.iv ?? ["1", "3", "5"];
  const spelled = () => T.spellPattern(st.key, pat().iv);

  function paintAbout(p) {
    const sp = spelled();
    const formula = p.iv.map((x) => T.intervalLabel(x)).join("  ");
    $("#th-about").innerHTML = `<h2>${esc(p.kind === "chord" ? `${sp.root}${p.symbol} · ${p.name} ${p.iv.length === 3 ? "triad" : p.iv.length === 2 ? "" : "chord"}` : `${sp.root} ${p.name}`)}</h2>
      <div class="th-notes">${sp.notes.map((nm, i) => `<span class="th-pill" style="--c:${COLOURS[role(p.iv[i])]}">${esc(nm)}<small>${esc(T.intervalLabel(p.iv[i]))}</small></span>`).join("")}</div>
      <p class="th-small"><b>Formula</b> ${esc(formula)}${p.kind === "scale" ? ` &nbsp; <b>Steps</b> ${esc(T.stepPattern(p.iv))}` : ""}</p>`;
  }
  function paintChords(p) {
    const box = $("#th-chords");
    const tri = T.diatonicChords(st.key, p.iv), sev = T.diatonicChords(st.key, p.iv, true);
    if (!tri.length) {
      box.innerHTML = `<span class="panel-label">Chords</span><p class="th-small">${p.kind === "chord"
        ? "This is a chord: the fretboard shows every place its notes are. Try CAGED or the triad string sets for shapes."
        : "Chords on each degree are shown for seven-note scales (major, minor and the modes)."}</p>`;
      return;
    }
    box.innerHTML = `<span class="panel-label">Chords in this key &middot; click to show one</span>
      <div class="th-chordrow">${tri.map((c, i) => `<button class="th-chord" data-deg="${i}" aria-pressed="${st.overlay === i}">
        <span class="rn">${esc(c.roman)}</span><span class="sym">${esc(c.symbol)}</span><span class="sev">${esc(sev[i].symbol)}</span></button>`).join("")}</div>`;
    for (const b of box.querySelectorAll("[data-deg]")) b.onclick = () => { const d = Number(b.dataset.deg); st.overlay = st.overlay === d ? null : d; paint(); };
  }

  // --- controls ---
  for (const b of root.querySelectorAll("[data-key]")) b.onclick = () => { st.key = Number(b.dataset.key); st.overlay = null; paint(); };
  for (const b of root.querySelectorAll("[data-labels]")) b.onclick = () => { st.labels = b.dataset.labels; paint(); };
  $("#th-pat").onchange = (e) => { st.id = e.target.value; st.overlay = null; st.pos = 0; paint(); };
  $("#th-tuning").onchange = (e) => { st.tuning = e.target.value; paint(); };
  $("#th-sys").onchange = (e) => { st.sys = e.target.value; st.pos = 0; paint(); };
  $("#th-prev").onclick = () => { st.pos--; paint(); };
  $("#th-next").onclick = () => { st.pos++; paint(); };
  $("#th-len").onchange = (e) => { st.perBar = Number(e.target.value); save(); };
  $("#th-bpm").onchange = (e) => { st.bpm = Math.max(30, Math.min(240, Number(e.target.value) || 70)); e.target.value = st.bpm; save(); };
  $("#th-practise").onclick = () => { location.hash = `#/play/${positionId(st.id, st.key, st.sys, st.pos, st.tuning, st.perBar, st.bpm)}`; };

  // click a note: hear it
  $("#th-board").addEventListener("click", (e) => {
    const n = e.target.closest(".th-note");
    if (!n) return;
    const midi = Number(n.dataset.midi), s = Number(n.dataset.s);
    call("playerCmd", "audition", midi, s);
    sounding = { midi, s }; paint(); setTimeout(() => { if (sounding?.midi === midi) { sounding = null; paint(); } }, 600);
  });
  // hear the notes shown: the position (or one octave from the lowest root), up and back down
  $("#th-hear").onclick = () => {
    if (playing) { clearInterval(playing); playing = null; sounding = null; $("#th-hear").innerHTML = "&#9654; Hear it"; paint(); return; }
    const { notes } = current();
    let seq = notes;
    if (!seq) {
      const all = T.notesOnNeck(tuning(), st.key, pat().iv, 17).sort((a, b) => a.midi - b.midi || b.s - a.s);
      const start = all.find((x) => x.root);
      seq = [];
      for (const x of all) if (x.midi >= start.midi && x.midi <= start.midi + 12 && (!seq.length || x.midi > seq[seq.length - 1].midi)) seq.push(x);
    }
    if (!seq?.length) return;
    const order = [...seq, ...[...seq].reverse().slice(1)];
    let i = 0;
    $("#th-hear").innerHTML = "&#9632; Stop";
    playing = setInterval(() => {
      if (!root.isConnected || i >= order.length) { clearInterval(playing); playing = null; sounding = null; if (root.isConnected) { $("#th-hear").innerHTML = "&#9654; Hear it"; paint(); } return; }
      const x = order[i++];
      call("playerCmd", "audition", x.midi, x.s);
      sounding = { midi: x.midi, s: x.s }; paint();
    }, 60000 / Math.max(60, st.bpm) / 2);
  };

  // play your guitar: the note you play lights up (green if it is in the scale, a red mark if not)
  let lastMidi = -1;
  const offPitch = on("pitch", (p) => {
    if (!root.isConnected) { offPitch(); return; }
    if (!p.sounding || p.midi < 0 || p.confidence < 0.6) { lastMidi = -1; return; }
    if (p.midi === lastMidi && Date.now() - heardAt < 400) return;
    lastMidi = p.midi;
    const rel = (((p.midi - st.key) % 12) + 12) % 12, k = T.semitones(pat().iv).indexOf(rel);
    heard = { midi: p.midi, inScale: k >= 0 }; heardAt = Date.now();
    const nm = k >= 0 ? spelled().notes[k] : T.SHARP_NAMES[p.midi % 12];
    $("#th-heard").textContent = `${nm}${Math.floor(p.midi / 12) - 1}`;
    $("#th-heard").className = "th-heard " + (k >= 0 ? "in" : "out");
    $("#th-heardinfo").textContent = k >= 0 ? `In ${spelled().root} ${pat().name}: the ${T.intervalLabel(pat().iv[k]) === "R" ? "root" : T.intervalLabel(pat().iv[k])}` : `Not in ${spelled().root} ${pat().name}`;
    paint();
  });
  const fade = setInterval(() => { if (!root.isConnected) { clearInterval(fade); return; } if (heard && Date.now() - heardAt > 1500) { heard = null; paint(); } }, 300);
  const ro = new ResizeObserver(() => { if (root.isConnected) paint(); else ro.disconnect(); });
  ro.observe($("#th-board"));
  paint();
}
