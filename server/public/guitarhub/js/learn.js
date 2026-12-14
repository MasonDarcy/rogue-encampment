// Learn (Phase 13): the course index and the lesson pages. Content and rules are in lessons.js.
// Routes: #/learn (index), #/learn/<lesson>/<step>. Progress is saved through the app (getLessonProgress /
// saveLessonProgress: Documents\GuitarNoteEngine\Progress\lessons.json).
import { on, call, isPreview } from "./bridge.js";
import { noteFull } from "./tuner.js";
import { drawTab } from "./song.js";
import { diagram } from "./chords.js";
import * as L from "./lessons.js";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const KIND = { read: "Read", quiz: "Quiz", notes: "Play notes", chord: "Chord", play: "Play along" };

export async function loadProgress() {
  const p = await call("getLessonProgress");
  return p && typeof p === "object" && p.lessons && typeof p.lessons === "object" ? p : L.emptyProgress();
}
export const saveProgress = (prog) => call("saveLessonProgress", JSON.stringify(prog));

/** Home page "Continue" card content. */
export async function renderContinue(el) {
  const prog = await loadProgress(), nx = L.nextLesson(prog);
  if (!el.isConnected) return;
  if (!nx) { el.innerHTML = `<h3>Continue</h3><p>Every lesson is done. Keep practising with <a href="#/exercises">exercises and scales</a> or your own songs.</p>`; return; }
  const n = L.LESSONS.indexOf(nx.lesson) + 1;
  el.innerHTML = `<h3>Continue</h3>
    <p>${nx.status.started ? "Pick up where you left off:" : "Start the first lesson:"} <b>Lesson ${n}: ${esc(nx.lesson.title)}</b>${nx.status.started ? `, step ${nx.step + 1} of ${nx.status.total}` : ""}.</p>
    <div><button class="btn primary" data-go="#/learn/${nx.lesson.id}/${nx.step}">&#9654; ${nx.status.started ? "Continue" : "Start"}</button></div>`;
}

export async function renderLearn(root, lessonId, stepArg) {
  const prog = await loadProgress();
  const lesson = lessonId ? L.lessonById(lessonId) : null;
  if (!lesson) return renderIndex(root, prog);
  const i = Math.max(0, Math.min(lesson.steps.length - 1, Number.isFinite(Number(stepArg)) && stepArg !== undefined ? Number(stepArg) : L.lessonStatus(prog, lesson).next));
  renderLesson(root, prog, lesson, i);
}

// ---------------------------------------------------------------------------
function renderIndex(root, prog) {
  const nx = L.nextLesson(prog);
  const done = L.LESSONS.filter((l) => L.lessonStatus(prog, l).complete).length;
  root.innerHTML = `
    <div class="page-head ls-pagehead"><h1>Learn</h1>
      <p>Short lessons, each ending in a play-along on the highway with live feedback. Take them in order, or open any one.</p>
      <span class="ls-total">${done} of ${L.LESSONS.length} lessons done</span></div>
    ${nx ? `<div class="card ls-continue"><div><span class="ls-kicker">${nx.status.started ? "Continue" : "Start here"}</span>
        <h2>Lesson ${L.LESSONS.indexOf(nx.lesson) + 1}: ${esc(nx.lesson.title)}</h2><p>${esc(nx.lesson.summary)}</p></div>
        <button class="btn primary" data-go="#/learn/${nx.lesson.id}/${nx.step}">&#9654; ${nx.status.started ? `Continue at step ${nx.step + 1}` : "Start"}</button></div>`
      : `<div class="card ls-continue done"><div><span class="ls-kicker">All done</span><h2>Every lesson complete</h2>
        <p>Replay any lesson below, or keep going with <a href="#/exercises">exercises and scales</a>.</p></div></div>`}
    <div class="ls-units">${L.UNITS.map((u, ui) => `
      <div class="card ls-unit"><h3>Unit ${ui + 1} &middot; ${esc(u.title)}</h3><p class="ls-blurb">${esc(u.blurb)}</p>
        <div class="ls-list">${L.LESSONS.filter((l) => l.unit === u.id).map((l) => {
          const s = L.lessonStatus(prog, l), n = L.LESSONS.indexOf(l) + 1;
          return `<button class="ls-item${s.complete ? " done" : ""}" data-go="#/learn/${l.id}/${s.complete ? 0 : s.next}">
            <span class="ls-num">${s.complete ? "&#10003;" : n}</span>
            <span class="ls-text"><b>${esc(l.title)}</b><span>${esc(l.summary)}</span></span>
            <span class="ls-meta">${l.minutes} min &middot; ${l.steps.length} steps<span class="ls-bar"><i style="width:${Math.round((100 * s.done) / s.total)}%"></i></span>
              ${s.complete ? "Done" : s.started ? `${s.done} of ${s.total}` : "New"}</span>
          </button>`;
        }).join("")}</div></div>`).join("")}</div>`;
}

// ---------------------------------------------------------------------------
function renderLesson(root, prog, lesson, i) {
  const st = lesson.steps[i], n = L.LESSONS.indexOf(lesson) + 1, unit = L.UNITS.findIndex((u) => u.id === lesson.unit) + 1;
  const nextLesson = L.LESSONS[n];          // the lesson after this one (index n = number n + 1)
  const rec = () => L.stepRecord(prog, lesson.id, i);
  const go = (k) => (location.hash = `#/learn/${lesson.id}/${k}`);
  const mark = async (extra) => { L.recordStep(prog, lesson.id, i, { done: true, ...extra }); paintSteps(); paintNav(); await saveProgress(prog); };
  root.innerHTML = `
    <div class="ls-head">
      <button class="btn" data-go="#/learn">&larr; Lessons</button>
      <div class="ls-title"><span class="ls-kicker">Unit ${unit} &middot; Lesson ${n} &middot; ${lesson.minutes} min</span><h1>${esc(lesson.title)}</h1></div>
    </div>
    <ol class="ls-steps" id="ls-steps"></ol>
    <div class="card ls-body ls-${st.kind}" id="ls-body"></div>
    <div class="ls-nav">
      <button class="btn" id="ls-prev" ${i === 0 ? "disabled" : ""}>&#9664; Back</button>
      <span class="ls-pos" id="ls-pos"></span>
      <button class="btn primary" id="ls-next"></button>
    </div>`;
  const $ = (s) => root.querySelector(s);
  function paintSteps() {
    $("#ls-steps").innerHTML = lesson.steps.map((s, k) => {
      const d = L.stepRecord(prog, lesson.id, k)?.done;
      return `<li><button class="ls-step${d ? " done" : ""}" ${k === i ? 'aria-current="step"' : ""} data-k="${k}" title="${esc(KIND[s.kind])}: ${esc(s.title)}">
        <span class="ls-dot">${d ? "&#10003;" : k + 1}</span><span class="ls-steptitle">${esc(s.title)}</span></button></li>`;
    }).join("");
  }
  function paintNav() {
    const last = i === lesson.steps.length - 1, waiting = ["quiz", "notes", "chord", "play"].includes(st.kind) && !rec()?.done;
    $("#ls-pos").textContent = `Step ${i + 1} of ${lesson.steps.length} · ${KIND[st.kind]}${waiting ? " · you can skip this and come back" : ""}`;
    $("#ls-next").innerHTML = !last ? (waiting ? "Skip &#9654;" : "Next &#9654;") : nextLesson ? "Next lesson &#9654;" : "Finish &#10003;";
    $("#ls-next").classList.toggle("primary", !waiting);
  }
  paintSteps(); paintNav();
  $("#ls-steps").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) go(Number(b.dataset.k)); };
  $("#ls-prev").onclick = () => i > 0 && go(i - 1);
  $("#ls-next").onclick = () => {
    if (i < lesson.steps.length - 1) go(i + 1);
    else location.hash = nextLesson ? `#/learn/${nextLesson.id}/${L.lessonStatus(prog, nextLesson).next}` : "#/learn";
  };
  const body = $("#ls-body");
  ({ read: stepRead, quiz: stepQuiz, notes: stepNotes, chord: stepChord, play: stepPlay })[st.kind](body, st, { prog, lesson, i, rec, mark });
}

// --- steps ---
function stepRead(body, st, ctx) {
  body.innerHTML = `<div class="ls-text-col"><h2>${esc(st.title)}</h2>${st.html}</div>${st.fig ? `<div class="ls-fig">${figure(st.fig)}</div>` : ""}`;
  if (!st.fig) body.classList.add("single");
  sizeTab(body);
  if (!ctx.rec()?.done) ctx.mark();
}

function stepQuiz(body, st, ctx) {
  body.classList.add("single");
  const answered = ctx.rec()?.done;
  body.innerHTML = `<div class="ls-text-col"><h2>${esc(st.title)}</h2><p class="ls-q">${esc(st.q)}</p>
    <div class="ls-options">${st.options.map((o, k) => `<button class="ls-option" data-k="${k}" ${answered && k === st.answer ? 'data-res="right"' : ""}>${esc(o)}</button>`).join("")}</div>
    <p class="ls-why" id="ls-why">${answered ? `<b class="ok">&#10003; Right.</b> ${esc(st.why)}` : ""}</p></div>`;
  body.querySelector(".ls-options").onclick = (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const right = Number(b.dataset.k) === st.answer;
    b.dataset.res = right ? "right" : "wrong";
    body.querySelector("#ls-why").innerHTML = right ? `<b class="ok">&#10003; Right.</b> ${esc(st.why)}` : `<b class="bad">&#10007; Not quite.</b> Try another answer.`;
    if (right && !ctx.rec()?.done) ctx.mark();
  };
}

/** Play notes in turn: each one lights when the guitar plays its exact pitch for a moment. */
function stepNotes(body, st, ctx) {
  const T = st.targets, midi = ([s, f]) => [64, 59, 55, 50, 45, 40][s - 1] + f;
  let idx = ctx.rec()?.done ? T.length : 0;
  const lo = Math.min(...T.map((t) => t[1])), hi = Math.max(...T.map((t) => t[1]));
  const fig = () => ({ type: "neck", lo: lo <= 1 ? 0 : lo - 1, hi: Math.max(lo <= 1 ? 4 : lo + 3, hi + 1),
    dots: T.map(([s, f], k) => ({ s, f, label: L.noteLabel(s, f).replace(/\d+$/, ""), state: k < idx ? "done" : k === idx ? "target" : "todo" })) });
  body.innerHTML = `<div class="ls-text-col"><h2>${esc(st.title)}</h2>${st.html}
      <div class="ls-targets" id="ls-targets"></div>
      <div class="lcd ls-listen"><span class="lamp on" id="ls-lamp"></span><span id="ls-status"></span><span class="ls-heard" id="ls-heard">&ndash;</span></div></div>
    <div class="ls-fig" id="ls-neck"></div>`;
  const $ = (s) => body.querySelector(s);
  const where = (t) => `<b>${L.noteLabel(...t)}</b>: ${esc(L.stringName(t[0]))}, ${t[1] ? `fret ${t[1]}` : "open"}`;
  let shown = "";
  const status = (html) => { if (html !== shown) $("#ls-status").innerHTML = shown = html; };
  const paint = () => {
    $("#ls-targets").innerHTML = T.map(([s, f], k) => `<span class="ls-target ${k < idx ? "done" : k === idx ? "now" : ""}">
      <b>${k < idx ? "&#10003; " : ""}${L.noteLabel(s, f)}</b><small>string ${s}, ${f ? `fret ${f}` : "open"}</small></span>`).join("");
    $("#ls-neck").innerHTML = figure(fig());
    status(idx >= T.length ? `<b class="ok">&#10003; All ${T.length} notes heard.</b>` : `Play ${where(T[idx])}.`);
  };
  paint();
  let cur = -1, since = 0, waitRelease = -1;
  const hear = (m) => {
    if (idx >= T.length) return;
    const want = midi(T[idx]);
    if (m === want && m !== waitRelease) {
      idx++; waitRelease = m;
      if (idx >= T.length) ctx.mark();
      paint();
    } else if (m !== want && m !== waitRelease)
      status(m % 12 === want % 12 ? `That's ${noteFull(m)}: the right note in the wrong octave. Play ${where(T[idx])}.`
        : `That's ${noteFull(m)}. Play ${where(T[idx])}.`);
  };
  const off = on("pitch", (p) => {
    if (!body.isConnected) { off(); return; }
    if (!p.sounding || p.midi < 0 || p.confidence < 0.6) { cur = -1; waitRelease = -1; $("#ls-heard").textContent = "–"; return; }
    $("#ls-heard").textContent = noteFull(p.midi);
    if (p.midi !== cur) { cur = p.midi; since = performance.now(); if (p.midi !== waitRelease) waitRelease = -1; return; }
    if (performance.now() - since >= 120) hear(p.midi);        // held for a moment, not a passing slide or harmonic
  });
  // Design preview (?demo): pretend the first notes are played.
  if (isPreview && /[?&]demo/.test(location.search)) T.slice(0, Math.max(1, T.length - 2)).forEach((t, k) => setTimeout(() => { waitRelease = -1; hear(midi(t)); }, 300 + k * 250));
}

/** Strum a chord: Chord Check listens, string by string. */
async function stepChord(body, st, ctx) {
  const [r, t, sh] = L.CHORD_CHECK[st.chord];
  body.innerHTML = `<div class="ls-text-col"><h2>${esc(st.title)}</h2>${st.html}
      <div class="lcd ls-listen"><span class="lamp" id="ls-lamp"></span><span id="ls-status">Connecting&hellip;</span></div>
      <div class="lcd ls-verdict" id="ls-verdict"></div><ul class="findings ls-findings" id="ls-details"></ul></div>
    <div class="ls-fig ls-chordfig" id="ls-diagram">${diagram(L.chordFigure(st.chord), [])}</div>`;
  const $ = (s) => body.querySelector(s);
  let passed = !!ctx.rec()?.done;
  const draw = (c) => {
    if (!c || !body.isConnected) return;
    $("#ls-lamp").classList.toggle("on", !!c.armed);
    $("#ls-status").textContent = c.open === false ? "No audio input: connect your interface in Settings." : c.status || (c.armed ? "Listening: strum when ready." : "");
    if (c.chord && c.chord.name !== st.chord) c = { ...c, chord: null, headline: "", details: "", kind: "none" };   // another chord's result
    const ok = c.kind === "pass" && c.chord?.name === st.chord;
    const v = $("#ls-verdict");
    v.className = `lcd ls-verdict ${c.kind && c.kind !== "none" ? c.kind : ""}`;
    v.innerHTML = c.headline ? `<b>${esc(c.headline)}</b>` : passed ? `<b class="ok">&#10003; Done: you've played ${esc(st.chord)}.</b>` : `Waiting for a strum`;
    const lines = String(c.details || "").split("\n").map((l) => l.trim().replace(/^- /, "")).filter(Boolean);
    $("#ls-details").innerHTML = lines.slice(0, 3).map((l) => `<li>${esc(l)}</li>`).join("");
    if (c.chord) $("#ls-diagram").innerHTML = diagram(c.chord, c.strings || []);
    if (ok && !passed) { passed = true; ctx.mark(); }
  };
  const off = on("chord", (c) => { if (!body.isConnected) { off(); return; } draw(c); });
  draw(await call("selectChord", r, t, sh));
}

function stepPlay(body, st, ctx) {
  const id = L.lessonSongId(ctx.lesson.id, ctx.i, st.bpm), song = L.lessonSong(id), r = ctx.rec();
  const bars = song.measures.length, notes = L.expectedEvents(song);
  body.innerHTML = `<div class="ls-text-col"><h2>${esc(st.title)}</h2>${st.html}
      <div class="ls-goal ${r?.done ? "done" : ""}">
        <span class="ls-kicker">Goal</span><b>${esc(L.goalText(st.goal))}</b>
        <span>${r?.done ? `&#10003; Reached${r.best !== undefined ? ` (best ${r.best}%)` : ""}` : r?.best !== undefined ? `Best so far: ${r.best}%` : "Not tried yet"}</span>
      </div>
      <div class="row"><button class="btn primary ls-go" data-go="#/play/${id}">&#9654; Play along</button>
        <span class="hint">${st.bpm} bpm &middot; ${bars} bars &middot; ${notes} notes${song.tracks[0].beats.some((b) => b.chord) ? " and chords" : ""}</span></div></div>
    <div class="ls-fig ls-tabfig" id="ls-tab"></div>`;
  const box = body.querySelector("#ls-tab");
  box.innerHTML = drawTab(song, song.tracks[0], Math.max(420, box.clientWidth - 8), [], true);
}

// --- figures ---
function figure(fig) {
  if (fig.type === "neck") return neck(fig);
  if (fig.type === "chords") return `<div class="ls-chords">${fig.names.map((n) => `<div><b class="ls-chordname">${esc(n)}</b>${diagram(L.chordFigure(n), [])}</div>`).join("")}</div>`;
  if (fig.type === "tab") return `<div class="ls-tabsnip" data-tab='${esc(JSON.stringify(fig))}'></div>`;
  return "";
}
/** TAB figures are drawn once their box has a width. */
function sizeTab(body) {
  for (const el of body.querySelectorAll(".ls-tabsnip")) {
    const fig = JSON.parse(el.dataset.tab), song = L.figureSong(fig);
    el.innerHTML = drawTab(song, song.tracks[0], Math.max(360, el.clientWidth - 4), [], true);
  }
}
/** A short stretch of the neck, string 1 at the top (as in TAB), with labelled dots. (The Play page's jam uses it too.) */
export function neck({ lo, hi, dots }) {
  const open = lo === 0, first = open ? 1 : lo, frets = hi - first + 1;
  const W = 560, left = open ? 74 : 40, right = 14, top = 18, gap = 26, H = top + gap * 5 + 34;
  const fw = (W - left - right) / frets;
  const x = (f) => (f === 0 ? left - 26 : left + (f - first + 0.5) * fw), y = (s) => top + (s - 1) * gap;
  let g = "";
  for (let k = 0; k <= frets; k++) g += `<line class="${k === 0 && open ? "ls-nut" : "ls-fret"}" x1="${left + k * fw}" y1="${y(1)}" x2="${left + k * fw}" y2="${y(6)}"/>`;
  for (let s = 1; s <= 6; s++) g += `<line class="ls-string" x1="${open ? left - 44 : left}" y1="${y(s)}" x2="${W - right}" y2="${y(s)}" stroke-width="${0.9 + (s - 1) * 0.32}"/>
    <text class="ls-sno" x="10" y="${y(s) + 4}">${s}</text>`;
  for (let f = first; f <= hi; f++) {
    g += `<text class="ls-fno" x="${x(f)}" y="${H - 8}">${f}</text>`;
    if ([3, 5, 7, 9, 15, 17].includes(f)) g += `<circle class="ls-inlay" cx="${x(f)}" cy="${(y(3) + y(4)) / 2}" r="5"/>`;
    if (f === 12) g += `<circle class="ls-inlay" cx="${x(f)}" cy="${(y(2) + y(3)) / 2}" r="5"/><circle class="ls-inlay" cx="${x(f)}" cy="${(y(4) + y(5)) / 2}" r="5"/>`;
  }
  for (const d of dots) {
    const cls = d.state ? `ls-n ${d.state}` : d.root ? "ls-n root" : "ls-n";
    g += `<g class="${cls}"><circle cx="${x(d.f)}" cy="${y(d.s)}" r="11"/><text x="${x(d.f)}" y="${y(d.s) + 4}">${esc(d.label)}</text></g>`;
  }
  return `<svg class="ls-neck" viewBox="0 0 ${W} ${H}" role="img" aria-label="Fretboard, frets ${first} to ${hi}">${g}</svg>`;
}
