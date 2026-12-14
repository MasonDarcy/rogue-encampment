// Play Along (Phase 8): plays a song from the library on the audio clock with a metronome,
// count-in, speed and A-B loop, and follows it with a cursor on the TAB. The note highway and
// live judging arrive in Phases 9-10; the transport here is what they will run on.
//
// The native transport is the clock. The page receives its position ~30 times a second
// ("transport" event) and moves the cursor smoothly between updates from the same speed.

import { on, call } from "./bridge.js";
import { drawTab } from "./song.js";
import { Highway, buildEvents } from "./highway.js";
import { noteFull } from "./tuner.js";
import { isExercise, exerciseSong } from "./exercises.js";
import { isLessonSong, lessonSong, parseLessonSongId, evaluateRun, goalText, expectedEvents, recordStep, stepRecord } from "./lessons.js";
import { loadProgress, saveProgress, neck } from "./learn.js";
import { chordTimeline, parseChord, noteOverChord, spell, keyPosition } from "./blues.js";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const PPQ = 960;

export async function renderPlay(root, id, mode) {
  if (!id) return renderPicker(root);
  root.innerHTML = `<div class="lcd"><span class="small">Loading...</span></div>`;
  const swingKey = `swing:${id}`;             // per song, remembered on this computer
  const swing = localStorage.getItem(swingKey) ?? "";
  const exercise = isLessonSong(id) ? lessonSong(id) : isExercise(id) ? exerciseSong(id) : null;
  const lessonRef = parseLessonSongId(id);   // a lesson's play step: { lesson, step }
  const goal = lessonRef ? lessonRef.lesson.steps[lessonRef.step].goal : null;
  const [song, loaded, settings, progress] = await Promise.all([exercise ?? call("getSong", id),
    exercise ? call("playerLoad", id, swing, JSON.stringify(exercise)) : call("playerLoad", id, swing), call("getSettings"),
    lessonRef ? loadProgress() : null]);
  if (!song?.tracks || !loaded?.ok) {
    root.innerHTML = `<div class="card empty"><h2>Could not load this song</h2><p>${esc(loaded?.error ?? "")}</p>
      <div><button class="btn" data-go="#/play">Choose another song</button></div></div>`;
    return;
  }
  const measures = loaded.measures;          // play order: { song, start, end, num, den }
  // The notes as played (swing applied natively), for the highway; the TAB shows them as written.
  const asPlayed = !loaded.tracks ? song : { ...song, tracks: song.tracks.map((t, i) => ({ ...t,
    beats: t.beats.map((b, k) => ({ ...b, tick: loaded.tracks[i].beats[k][0], dur: loaded.tracks[i].beats[k][1] })) })) };
  // sections in play order: each runs to the next one
  const sections = measures.map((m, i) => ({ name: song.measures[m.song].section, a: i })).filter((x) => x.name);
  sections.forEach((x, i) => (x.b = (sections[i + 1]?.a ?? measures.length) - 1));
  const writtenSwing = song.measures.find((m) => m.swing)?.swing;
  let track = 0, st = null, stAt = 0, layout = [];
  // A backing band (tracks marked "backing"): its own sound control, never scored. A jam (the first track has no
  // notes: you improvise) swaps the scoreboard for the changes panel.
  const hasBand = song.tracks.some((t) => t.backing);
  const playable = song.tracks.filter((t) => !t.backing).length;
  const timeline = hasBand ? chordTimeline(song).map((c) => ({ ...c, chord: parseChord(c.name) })) : [];
  const jam = hasBand && timeline.length > 0 && !song.tracks[0].beats.some((b) => b.notes?.length);
  // The changes in play order: [{ sec, name, chord }] (a new entry only when the chord changes), and each bar's chord.
  const ROMAN = ["I", "♭II", "II", "♭III", "III", "IV", "♯IV", "V", "♭VI", "VI", "♭VII", "VII"];
  const keyPc = timeline[0]?.chord.root ?? 0;
  const chordAtTick = (tick) => { let lo = 0, hi = timeline.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (timeline[mid].tick <= tick) lo = mid + 1; else hi = mid; } return timeline[lo - 1] ?? timeline[0]; };
  const playChanges = [], barChord = [];
  if (timeline.length) measures.forEach((m, i) => {
    const sm = song.measures[m.song], end = song.measures[m.song + 1]?.tick ?? sm.tick + (PPQ * 4 * sm.num) / sm.den;
    const add = (tick, c) => { if (c && playChanges.at(-1)?.name !== c.name) playChanges.push({ sec: m.start + ((tick - sm.tick) / (end - sm.tick || 1)) * (m.end - m.start), ...c }); };
    barChord[i] = chordAtTick(sm.tick);
    add(sm.tick, barChord[i]);
    for (const c of timeline) if (c.tick > sm.tick && c.tick < end) add(c.tick, c);
  });
  const changeAt = (sec) => { let lo = 0, hi = playChanges.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (playChanges[mid].sec <= sec + 1e-4) lo = mid + 1; else hi = mid; } return Math.max(0, lo - 1); };

  root.innerHTML = `
    <div class="play-head" title="Space: play / pause    [ ]: speed    L: loop    Drag on the highway: loop those bars">
      ${lessonRef ? `<button class="btn" data-go="#/learn/${lessonRef.lesson.id}/${lessonRef.step}">&larr; Lesson</button>`
        : exercise ? (String(id).startsWith("ex-pos-") ? '<button class="btn" data-go="#/theory">&larr; Theory</button>' : '<button class="btn" data-go="#/exercises">&larr; Exercises</button>') : '<button class="btn" data-go="#/play">&larr; Songs</button>'}
      <div class="play-title"><h1>${esc(song.title || song.source?.file)}</h1></div>
      ${goal ? `<span class="goal-chip" id="p-goal" title="Play it from the start to the end, loop off, to count towards the goal"></span>` : ""}
      <span class="softkeys" id="p-view"><button class="softkey" data-view="highway" aria-pressed="true">Highway</button><button class="softkey" data-view="both" aria-pressed="false" title="Highway and TAB together">Both</button><button class="softkey" data-view="tab" aria-pressed="false">TAB</button></span>
      <span class="softkeys" id="p-zoom"><button class="softkey small" data-zoom="0.8" title="Show more of the song">Zoom &minus;</button><button class="softkey small" data-zoom="1.25" title="Spread the notes out">Zoom +</button></span>
      ${song.tracks.length > 1 ? `<span class="softkeys" id="p-tracks">${song.tracks.map((t, i) =>
        `<button class="softkey${t.backing ? " band-track" : ""}" data-t="${i}" aria-pressed="${i === 0}"${t.backing ? ' title="The backing band: it plays along and is not scored"' : ""}>${esc(t.name || "Track " + (i + 1))}</button>`).join("")}</span>` : ""}
    </div>
    <div class="tp-strip">
      <span class="softkeys">
        <button class="softkey" data-cmd="start" title="Back to the start (or the loop start)">&#9198;</button>
        <button class="softkey tp-play" data-cmd="toggle" id="p-play">&#9654; Play</button>
        <button class="softkey" data-cmd="stop">&#9632; Stop</button>
      </span>
      <div class="lcd tp-inline">
        <span class="beat-lamp" id="p-beat"></span><span class="tp-state" id="p-state">STOPPED</span>
        <span><span class="tp-k">Bar</span> <span class="tp-v" id="p-bar">1</span></span>
        <span><span class="tp-k">Beat</span> <span class="tp-v" id="p-beatno">1</span></span>
        <span><span class="tp-k">Time</span> <span class="tp-v" id="p-time">0:00</span></span>
        <span><span class="tp-k">Tempo</span> <span class="tp-v" id="p-bpm">&ndash;</span></span>
        ${timeline.length && !jam ? '<span title="The chord now, and the next change"><span class="tp-k">Chord</span> <span class="tp-v" id="p-chord">&ndash;</span> <span class="tp-k" id="p-chnext"></span></span>' : ""}
        <span class="tp-count" id="p-count"></span>
      </div>
    </div>
    <div class="lcd scoreboard" id="p-sb" title="Live feedback. Score: notes played right and on time (within 60 ms).">
      <div class="sb-score"><span class="tp-k">Score</span><b id="sb-pct">&ndash;</b></div>
      <div class="sb-counts" id="sb-counts"></div>
      <div class="sb-meter"><canvas id="sb-canvas" aria-label="Timing of your last notes: early on the left, late on the right"></canvas></div>
      <div class="sb-last" id="sb-last"><span class="sb-verdict" id="sb-verdict">Play along to be scored</span><span class="sb-trend" id="sb-trend"></span></div>
    </div>
    ${jam ? `<div class="lcd changes" id="p-ch" title="The changes: the chord now, the next one, and where you are in the form. Your notes are checked against the chord.">
      <div class="ch-now"><span class="tp-k">Now</span><b id="ch-name">&ndash;</b><span class="ch-rn" id="ch-rn"></span></div>
      <div class="ch-tones" id="ch-tones"></div>
      <div class="ch-next"><span class="tp-k">Next</span><span class="ch-nx" id="ch-next">&ndash;</span><span class="ch-in" id="ch-in"></span></div>
      <div class="ch-map" id="ch-map"></div>
      <div class="ch-heard"><span class="ch-you" id="ch-you">Solo over the changes: aim for the chord tones</span><span class="ch-tally" id="ch-tally"></span></div>
    </div>` : ""}
    <div class="card practice">
      <div class="pr-row">
        <span class="panel-label">Speed</span>
        <button class="softkey small" data-step="-5" title="Slower ( [ )">&minus;5</button>
        <input type="range" id="p-speed" min="25" max="150" step="5" value="100" aria-label="Speed" />
        <button class="softkey small" data-step="5" title="Faster ( ] )">+5</button>
        <span class="tp-val big" id="p-speedv">100%</span>
        <span class="softkeys">${[50, 75, 100].map((v) => `<button class="softkey small" data-speed="${v}">${v}</button>`).join("")}</span>
        <span class="pr-sep"></span>
        <span class="panel-label">Loop</span>
        <button class="softkey small" id="p-loop" aria-pressed="false" title="Loop on/off ( L ). Or drag across bars on the highway.">Off</button>
        <input type="number" id="p-la" min="1" max="${measures.length}" value="1" aria-label="Loop from bar" title="From bar" />
        <span class="tp-val">&ndash;</span>
        <input type="number" id="p-lb" min="1" max="${measures.length}" value="${Math.min(4, measures.length)}" aria-label="Loop to bar" title="To bar" />
        <button class="softkey small" id="p-la-here" title="Loop from the current bar">From here</button>
        <button class="softkey small" id="p-lb-here" title="Loop to the current bar">To here</button>
        ${sections.length ? `<select id="p-section" aria-label="Loop a section" title="Loop a section"><option value="">Section...</option>${sections.map((x, i) => `<option value="${i}">${esc(x.name)} (${x.a + 1}–${x.b + 1})</option>`).join("")}</select>` : ""}
      </div>
      <div class="pr-row">
        <span class="panel-label">Trainer</span>
        <button class="softkey small" id="p-trainer" aria-pressed="false" title="Each time the loop comes round, play a little faster">Off</button>
        <input type="number" id="p-tstep" min="1" max="20" value="5" aria-label="Speed step per loop pass (%)" />
        <span class="tp-val">% a pass to</span><input type="number" id="p-ttarget" min="30" max="150" value="100" aria-label="Target speed (%)" /><span class="tp-val">%</span>
        <span class="tp-val pass" id="p-tpass"></span>
        <span class="pr-sep"></span>
        <span class="panel-label">Count-in</span>
        <span class="softkeys">${[0, 1, 2].map((v) => `<button class="softkey small" data-ci="${v}" aria-pressed="${v === 1}">${v ? v + (v === 1 ? " bar" : " bars") : "Off"}</button>`).join("")}</span>
        <span class="pr-sep"></span>
        <span class="panel-label">Swing</span>
        <select id="p-swing" aria-label="Swing" title="Plays pairs of eighths or sixteenths long-short">
          <option value="">As written (${writtenSwing ? (/16/.test(writtenSwing) ? "swing 16ths" : "swing 8ths") : "straight"})</option>
          <option value="off">Straight</option><option value="8">Swing 8ths</option><option value="16">Swing 16ths</option>
        </select>
      </div>
      <div class="pr-row">
        <span class="panel-label">Click</span>
        <button class="softkey small" id="p-metro" aria-pressed="true">On</button>
        <input type="range" id="p-metvol" min="-40" max="0" step="1" value="-12" aria-label="Click volume" title="Click volume" />
        <span class="tp-val" id="p-metvolv">-12 dB</span>
        <span class="pr-sep"></span>
        <span class="panel-label">Notes</span>
        <span class="softkeys" id="p-guide">
          <button class="softkey small" data-guide="off" aria-pressed="false">Off</button>
          <button class="softkey small" data-guide="track" aria-pressed="false" title="Hear the track shown on the highway">This track</button>
          ${playable > 1 ? '<button class="softkey small" data-guide="all" aria-pressed="false" title="Hear every imported track">All tracks</button>' : ""}
        </span>
        <input type="range" id="p-guidevol" min="-40" max="0" step="1" value="-12" aria-label="Notes volume" title="Notes volume" />
        <span class="tp-val" id="p-guidevolv">-12 dB</span>
        ${hasBand ? `<span class="pr-sep"></span>
        <span class="panel-label">Band</span>
        <button class="softkey small" id="p-band" aria-pressed="true" title="The backing band: rhythm guitar and bass">On</button>
        <input type="range" id="p-bandvol" min="-40" max="0" step="1" value="-8" aria-label="Band volume" title="Band volume" />
        <span class="tp-val" id="p-bandvolv">-8 dB</span>` : ""}
        <span class="pr-sep"></span>
        <span class="panel-label">Feedback</span>
        <button class="softkey small" id="p-fb" aria-pressed="false" title="Listens to your guitar and marks each note: hit, early, late, wrong or missed">Off</button>
      </div>
    </div>
    <div class="run-result" id="p-result" hidden role="status" aria-live="polite"></div>
    <div class="hw-wrap" id="p-hw"><canvas class="highway" id="p-canvas" aria-label="Note highway"></canvas>
      ${jam ? `<div class="jam-neck" id="p-neck" hidden>
        <div class="jn-head"><span class="jn-title" id="jn-title"></span>
          <span class="jn-legend"><i class="ct-r">R</i><i class="ct-3">3</i><i class="ct-5">5</i><i class="ct-7">&#9837;7</i><i class="nx">next</i></span>
          <span class="softkeys"><button class="softkey small" data-neck="-2" title="Show lower frets">&#9664; Frets</button><button class="softkey small" data-neck="2" title="Show higher frets">Frets &#9654;</button></span></div>
        <div class="jn-svg" id="jn-svg"></div></div>` : ""}</div>
    <div class="card tabview play-tab" id="p-tab" hidden><div class="tab-cursor" id="p-cursor"></div><div id="p-svgs"></div></div>`;

  const $ = (s) => root.querySelector(s);
  const cmd = (...a) => call("playerCmd", ...a);
  const hw = new Highway($("#p-canvas"));
  hw.pps = Number(settings?.highwayZoom) || 340;
  hw.showStats = String(mode).startsWith("autoplay-silent");
  const avOffset = (Number(settings?.avOffsetMs) || 0) / 1000;
  let view = settings?.playView ?? "highway";
  const silent = String(mode).startsWith("autoplay-silent");     // development: autoplay-silent[-both|-tab]
  if (silent) view = mode.split("-")[2] || "highway";
  // In a jam your track has no notes: the chord tones on the neck take the highway's place.
  const neckOn = () => jam && track === 0;
  const showHw = () => view !== "tab" && !neckOn(), showTab = () => view !== "highway" && !neckOn();
  const applyView = () => {
    for (const k of root.querySelectorAll("#p-view .softkey")) k.setAttribute("aria-pressed", String(k.dataset.view === view));
    $("#p-hw").hidden = !showHw() && !neckOn();
    $("#p-tab").hidden = !showTab();
    $("#p-zoom").hidden = !showHw();
    $("#p-view").hidden = neckOn();
    $("#p-tab").classList.toggle("strip", view === "both");
    hw.compact = view === "both";
    if (jam) { $("#p-neck").hidden = !neckOn(); $("#p-canvas").hidden = neckOn(); }
  };
  applyView();
  let lastRow = -1, curBeat = -1;
  const drawTrack = () => {
    const ev = buildEvents(asPlayed, track, measures);
    // Your part over a band, without chord names of its own: show the band's changes on the highway.
    if (hasBand && !ev.chords.length && !song.tracks[track].backing) ev.chords = playChanges.map((c) => ({ t: c.sec, name: c.name, band: true }));
    hw.setEvents(ev);
    if (!showTab()) return;
    layout = []; lastRow = -1; curBeat = -1;
    $("#p-svgs").innerHTML = drawTab(song, song.tracks[track], Math.max(600, $("#p-tab").clientWidth - 32), layout, view === "both");
    paintLoop();
  };
  drawTrack();
  $("#p-view").addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]"); if (!b) return;
    view = b.dataset.view;
    applyView();
    drawTrack();
    call("setSetting", "playView", view);
  });
  $("#p-zoom").addEventListener("click", (e) => {
    const b = e.target.closest("[data-zoom]"); if (!b) return;
    hw.zoom(Number(b.dataset.zoom));
    call("setSetting", "highwayZoom", hw.pps);
  });
  $("#p-tracks")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    track = Number(b.dataset.t);
    for (const k of root.querySelectorAll("#p-tracks .softkey")) k.setAttribute("aria-pressed", String(k === b));
    applyView();
    if (neckOn()) paintNeck();
    drawTrack();
    sendGuide();       // "This track" follows the track shown
    sendFeedback();
  });

  // --- controls ---
  const toggle = () => cmd(st?.state === "playing" || st?.state === "countin" ? "pause" : "play").then(take);
  root.addEventListener("click", async (e) => {
    const c = e.target.closest("[data-cmd]");
    if (c?.dataset.cmd === "toggle") return toggle();
    if (c?.dataset.cmd === "stop") return take(await cmd("stop"));
    if (c?.dataset.cmd === "start") { await cmd("stop"); return take(await cmd("seekMeasure", st?.loop?.on ? st.loop.first : 0)); }
    const stp = e.target.closest("[data-step]");
    if (stp) return nudgeSpeed(Number(stp.dataset.step));
    const sp = e.target.closest("[data-speed]");
    if (sp) { setSpeedUi(Number(sp.dataset.speed)); return take(await cmd("speed", Number(sp.dataset.speed) / 100)); }
    const ci = e.target.closest("[data-ci]");
    if (ci) { for (const k of root.querySelectorAll("[data-ci]")) k.setAttribute("aria-pressed", String(k === ci)); return take(await cmd("countIn", Number(ci.dataset.ci))); }
  });
  const nudgeSpeed = (d) => {
    const v = Math.max(25, Math.min(150, Number($("#p-speed").value) + d));
    setSpeedUi(v); cmd("speed", v / 100).then(take);
  };
  const setSpeedUi = (v) => { $("#p-speed").value = v; $("#p-speedv").textContent = `${v}%`; };
  $("#p-speed").oninput = () => { setSpeedUi(Number($("#p-speed").value)); cmd("speed", Number($("#p-speed").value) / 100).then(take); };
  // Sound: click and notes, each with its own volume (remembered). The bottom of a slider is silence.
  const dB = (v) => (v <= -40 ? "silent" : `${v} dB`);
  const save = (k, v) => call("setSetting", k, v);
  const metro = () => cmd("metronome", $("#p-metro").getAttribute("aria-pressed") === "true", Number($("#p-metvol").value)).then(take);
  $("#p-metro").onclick = () => {
    const on = $("#p-metro").getAttribute("aria-pressed") !== "true";
    $("#p-metro").setAttribute("aria-pressed", String(on)); $("#p-metro").textContent = on ? "On" : "Off";
    metro(); save("clickOn", on);
  };
  $("#p-metvol").oninput = () => { $("#p-metvolv").textContent = dB(Number($("#p-metvol").value)); metro(); };
  $("#p-metvol").onchange = () => save("clickDb", Number($("#p-metvol").value));
  let guide = settings?.guide ?? "track";
  if (guide === "all" && playable < 2) guide = "track";
  const paintGuide = () => { for (const k of root.querySelectorAll("[data-guide]")) k.setAttribute("aria-pressed", String(k.dataset.guide === guide)); };
  const sendGuide = () => { paintGuide(); return cmd("guide", guide === "off" ? -2 : guide === "all" ? -1 : track, Number($("#p-guidevol").value)).then(take); };
  $("#p-guide").onclick = (e) => {
    const b = e.target.closest("[data-guide]"); if (!b) return;
    guide = b.dataset.guide; sendGuide(); save("guide", guide);
  };
  $("#p-guidevol").oninput = () => { $("#p-guidevolv").textContent = dB(Number($("#p-guidevol").value)); sendGuide(); };
  $("#p-guidevol").onchange = () => save("guideDb", Number($("#p-guidevol").value));
  // The band (remembered on this computer)
  const bandSaved = (() => { try { return JSON.parse(localStorage.getItem("band")) ?? {}; } catch { return {}; } })();
  const sendBand = () => {
    const on = $("#p-band").getAttribute("aria-pressed") === "true", db = Number($("#p-bandvol").value);
    $("#p-band").textContent = on ? "On" : "Off"; $("#p-bandvolv").textContent = dB(db);
    if (!silent) localStorage.setItem("band", JSON.stringify({ on, db }));
    return cmd("band", on, db).then(take);
  };
  if (hasBand) {
    $("#p-band").onclick = () => { $("#p-band").setAttribute("aria-pressed", String($("#p-band").getAttribute("aria-pressed") !== "true")); sendBand(); };
    $("#p-bandvol").oninput = sendBand;
  }
  $("#p-swing").value = swing;
  $("#p-swing").onchange = () => {
    localStorage.setItem(swingKey, $("#p-swing").value);
    window.dispatchEvent(new HashChangeEvent("hashchange"));   // reload the song with the new swing
  };

  if ($("#p-section")) $("#p-section").onchange = () => {
    const x = sections[Number($("#p-section").value)];
    if ($("#p-section").value === "" || !x) return;
    $("#p-la").value = x.a + 1; $("#p-lb").value = x.b + 1;
    sendLoop(true);
    cmd("seekMeasure", x.a).then(take);
    $("#p-section").value = "";
  };
  const beatEls = (i) => root.querySelectorAll(`#p-svgs .tab-fret[data-b="${i}"]`);

  // Live feedback
  let feedback = lessonRef ? true : (settings?.feedback ?? true), score = null;     // a lesson step is always scored
  const newScore = () => ({ hit: 0, early: 0, late: 0, wrong: 0, missed: 0, streak: 0, best: 0, timed: [], last: null });
  const COUNTS = [["hit", "&#10003;", "On time"], ["early", "&#9664;", "Early"], ["late", "&#9654;", "Late"], ["wrong", "&#10007;", "Wrong"], ["missed", "&ndash;", "Missed"]];
  const paintScore = () => {
    $("#p-sb").hidden = !feedback || jam;
    if (!feedback) return;
    const n = score.hit + score.early + score.late + score.wrong + score.missed;
    $("#sb-pct").textContent = n ? `${Math.round((100 * score.hit) / n)}%` : "\u2013";
    $("#sb-counts").innerHTML = COUNTS.map(([k, sym, label]) =>
      `<span class="sb-c c-${k}"><span class="sb-n">${sym} ${score[k]}</span><span class="sb-l">${label}</span></span>`).join("")
      + `<span class="sb-c c-streak"><span class="sb-n">${score.streak}</span><span class="sb-l">Streak (best ${score.best})</span></span>`;
    const L = score.last, v = $("#sb-verdict");
    if (!L) { v.className = "sb-verdict"; v.textContent = n ? "" : "Play along to be scored"; }
    else if (v.dataset.key !== String(L.key)) {
      v.dataset.key = String(L.key);
      v.className = "sb-verdict"; void v.offsetWidth; v.className = `sb-verdict v-${L.v} flash`;
      v.textContent = L.text;
    }
    // the trend over the last 8 timed notes: are you rushing or dragging?
    const recent = score.timed.slice(-8).map((t) => t.ms);
    const avg = recent.length >= 3 ? recent.reduce((a, b) => a + b, 0) / recent.length : null;
    $("#sb-trend").textContent = avg === null ? "" : Math.abs(avg) < 15 ? "Timing: right on the beat"
      : `Timing: ${Math.round(Math.abs(avg))} ms ${avg < 0 ? "early (rushing)" : "late (dragging)"} on average`;
  };
  // Timing meter: each right note as a tick, early to the left, late to the right; green = on time (±60 ms).
  const meter = $("#sb-canvas"), mg = meter.getContext("2d");
  const drawMeter = () => {
    if (!feedback || !score) return;
    const dpr = window.devicePixelRatio || 1, W = meter.clientWidth, H = meter.clientHeight;
    if (!W || !H) return;
    if (meter.width !== Math.round(W * dpr) || meter.height !== Math.round(H * dpr)) { meter.width = Math.round(W * dpr); meter.height = Math.round(H * dpr); }
    mg.setTransform(dpr, 0, 0, dpr, 0, 0); mg.clearRect(0, 0, W, H);
    const pad = 8, x = (ms) => pad + ((Math.max(-150, Math.min(150, ms)) + 150) / 300) * (W - 2 * pad), y0 = 13, y1 = H - 3;
    mg.fillStyle = "rgba(255,201,77,0.13)"; mg.fillRect(x(-150), y0, x(150) - x(-150), y1 - y0);
    mg.fillStyle = "rgba(60,240,180,0.22)"; mg.fillRect(x(-60), y0, x(60) - x(-60), y1 - y0);
    mg.fillStyle = "#3cf0b4"; mg.fillRect(x(0) - 1, y0 - 2, 2, y1 - y0 + 2);
    mg.font = "700 9px Orbitron, sans-serif"; mg.textBaseline = "top"; mg.fillStyle = "#9585bd";
    mg.textAlign = "left"; mg.fillText("EARLY", pad, 1); mg.textAlign = "right"; mg.fillText("LATE", W - pad, 1);
    mg.textAlign = "center"; mg.fillStyle = "#3cf0b4"; mg.fillText("ON TIME", x(0), 1);
    const now = performance.now(), list = score.timed.slice(-16);
    list.forEach((t, i) => {
      const newest = i === list.length - 1, age = Math.min(1, (now - t.at) / 8000);
      mg.globalAlpha = newest ? 1 : Math.max(0.25, 0.8 - age * 0.55);
      mg.fillStyle = Math.abs(t.ms) <= 60 ? "#3cf0b4" : "#ffc94d";
      mg.fillRect(x(t.ms) - (newest ? 2 : 1), y0 + 2, newest ? 4 : 2, y1 - y0 - 4);
      if (newest) { mg.beginPath(); mg.moveTo(x(t.ms) - 6, y0 - 1); mg.lineTo(x(t.ms) + 6, y0 - 1); mg.lineTo(x(t.ms), y0 + 6); mg.closePath(); mg.fill(); }
    });
    mg.globalAlpha = 1;
  };
  const sendFeedback = () => {
    $("#p-fb").setAttribute("aria-pressed", String(feedback)); $("#p-fb").textContent = feedback ? "On" : "Off";
    score = newScore(); hw.clearResults(); paintScore();
    return call("judge", feedback, track);
  };
  $("#p-fb").onclick = () => { feedback = !feedback; sendFeedback(); call("setSetting", "feedback", feedback); };
  const offJudged = on("judged", (list) => {
    if (!root.isConnected) { offJudged(); return; }
    if (!feedback) return;
    for (const j of list) {
      if (!(j.v in score)) continue;
      score[j.v]++;
      score.streak = j.v === "hit" ? score.streak + 1 : 0;
      score.best = Math.max(score.best, score.streak);
      const ms = Math.round(j.ms), abs = `${Math.abs(ms)} ms`;
      const timed = j.v === "hit" || j.v === "early" || j.v === "late";
      if (timed) score.timed = [...score.timed.slice(-31), { ms, at: performance.now() }];
      const text = j.v === "hit" ? "ON TIME"
        : j.v === "early" ? `EARLY ${abs}` : j.v === "late" ? `LATE ${abs}`
        : j.v === "missed" ? "MISSED" : j.heardMidi >= 0 ? `WRONG: ${noteFull(j.heardMidi)}` : j.expected > 1 ? `${j.heard} OF ${j.expected} NOTES` : "WRONG NOTE";
      const detail = j.v === "hit" && Math.abs(ms) >= 15 ? ` · ${Math.abs(ms)} ms ${ms < 0 ? "early" : "late"}` : "";
      score.last = { v: j.v, text: `${{ hit: "\u2713", early: "\u25C0", late: "\u25B6", wrong: "\u2717", missed: "\u2013" }[j.v]} ${text}${detail}`, key: (score.last?.key ?? 0) + 1 };
      const bi = hw.result(j, text);
      if (bi !== undefined) for (const t of beatEls(bi)) t.setAttribute("data-res", j.v);
    }
    paintScore();
  });
  const sendLoop = (on) => {
    const a = Math.max(1, Math.min(measures.length, Number($("#p-la").value) || 1)), b = Math.max(1, Math.min(measures.length, Number($("#p-lb").value) || 1));
    $("#p-loop").setAttribute("aria-pressed", String(on)); $("#p-loop").textContent = on ? "On" : "Off";
    cmd("loop", on, a - 1, b - 1).then((s) => { take(s); paintLoop(); });
  };
  $("#p-loop").onclick = () => sendLoop($("#p-loop").getAttribute("aria-pressed") !== "true");
  $("#p-la").onchange = $("#p-lb").onchange = () => sendLoop($("#p-loop").getAttribute("aria-pressed") === "true");
  $("#p-la-here").onclick = () => { $("#p-la").value = (st?.measure ?? 0) + 1; sendLoop(true); };
  $("#p-lb-here").onclick = () => { $("#p-lb").value = (st?.measure ?? 0) + 1; sendLoop(true); };
  // click a bar: jump to its next occurrence in play order
  $("#p-svgs").addEventListener("click", (e) => {
    const svg = e.target.closest("svg[data-row]"); if (!svg) return;
    const r = svg.getBoundingClientRect(), k = Number(svg.dataset.vbw) / r.width, vx = (e.clientX - r.left) * k, row = Number(svg.dataset.row);
    const songM = layout.findIndex((L) => L && L.row === row && vx >= L.x && vx < L.x + L.w);
    if (songM < 0) return;
    const cur = st?.measure ?? 0;
    let target = measures.findIndex((m, i) => i >= cur && m.song === songM);
    if (target < 0) target = measures.findIndex((m) => m.song === songM);
    if (target >= 0) cmd("seekMeasure", target).then(take);
  });
  const barAt = (sec) => { let i = 0; while (i + 1 < measures.length && measures[i + 1].start <= sec) i++; return i; };
  let drag = null;
  const canvas = $("#p-canvas");
  canvas.addEventListener("pointerdown", (e) => {
    const sec = hw.secAt(e.offsetX);
    if (sec === null) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.offsetX, a: barAt(sec), b: barAt(sec), moved: false };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (Math.abs(e.offsetX - drag.x) > 6) drag.moved = true;
    if (!drag.moved) return;
    drag.b = barAt(hw.secAt(e.offsetX) ?? 0);
    const lo = Math.min(drag.a, drag.b), hi = Math.max(drag.a, drag.b);
    hw.selection = { a: measures[lo].start, b: measures[hi].end };
  });
  canvas.addEventListener("pointerup", () => {
    if (!drag) return;
    hw.selection = null;
    if (drag.moved) {
      $("#p-la").value = Math.min(drag.a, drag.b) + 1; $("#p-lb").value = Math.max(drag.a, drag.b) + 1;
      sendLoop(true);
      cmd("seekMeasure", Math.min(drag.a, drag.b)).then(take);
    } else cmd("seekMeasure", drag.a).then(take);
    drag = null;
  });

  // Speed trainer: each completed loop pass raises the speed by the step, up to the target.
  let passes = 0, prevMeasure = -1;
  $("#p-trainer").onclick = () => {
    const on = $("#p-trainer").getAttribute("aria-pressed") !== "true";
    $("#p-trainer").setAttribute("aria-pressed", String(on)); $("#p-trainer").textContent = on ? "On" : "Off";
    passes = 0; $("#p-tpass").textContent = "";
    if (on && $("#p-loop").getAttribute("aria-pressed") !== "true") sendLoop(true);
  };
  const trainerTick = (s) => {
    if ($("#p-trainer").getAttribute("aria-pressed") !== "true" || !s.loop?.on || s.state !== "playing") { prevMeasure = s.measure; return; }
    if (prevMeasure === s.loop.last && s.measure === s.loop.first) {
      passes++;
      const target = Math.max(25, Math.min(150, Number($("#p-ttarget").value) || 100));
      const next = Math.min(target, Math.round(s.speed * 100) + Math.max(1, Number($("#p-tstep").value) || 5));
      if (next !== Math.round(s.speed * 100)) { setSpeedUi(next); cmd("speed", next / 100); }
      $("#p-tpass").textContent = `pass ${passes} → ${next}%${next >= target ? " (target reached)" : ""}`;
    }
    prevMeasure = s.measure;
  };

  // A run: from pressing Play at the start to the end of the song. A full run (from bar 1, no loop, no jumps)
  // is summed up at the end; in a lesson it is checked against the step's goal and saved as progress.
  let run = null;
  const paintGoal = () => {
    if (!goal) return;
    const r = stepRecord(progress, lessonRef.lesson.id, lessonRef.step);
    $("#p-goal").innerHTML = `<span class="tp-k">Goal</span> ${esc(goalText(goal))}${r?.done ? ' <b class="ok">&#10003;</b>' : r?.best !== undefined ? ` <span class="dim">best ${r.best}%</span>` : ""}`;
  };
  paintGoal();
  const trackRun = (prev, s) => {
    const going = s.state === "playing" || s.state === "countin";
    if (going && (!prev || prev.state === "stopped")) {
      run = { fromStart: (s.measure ?? 0) === 0 && !s.loop?.on, looped: !!s.loop?.on, jumped: false, minSpeed: s.speed, last: s.measure ?? 0 };
      $("#p-result").hidden = true;
      return;
    }
    if (!run) return;
    if (s.loop?.on) run.looped = true;
    if (going) run.minSpeed = Math.min(run.minSpeed, s.speed);
    const m = s.measure ?? 0;
    if ((s.state === "playing" || s.state === "paused") && (m < run.last || m > run.last + 1)) run.jumped = true;      // a seek
    run.last = m;
    if (s.state === "stopped" && prev?.state !== "stopped") {
      const done = s.sec >= (s.duration ?? loaded.duration) - 0.05, r = run;
      run = null;
      if (done && jam) setTimeout(() => root.isConnected && finishJam(), 700);
      else if (done && feedback) setTimeout(() => root.isConnected && finishRun(r), 700);       // let the last notes be judged
    }
  };
  async function finishRun(r) {
    const res = evaluateRun({ counts: score, expected: expectedEvents(song, track, measures), minSpeed: r.minSpeed,
      complete: r.fromStart && !r.jumped, looped: r.looped }, goal ?? { right: 0, speed: 0 });
    if (!res.notes || (!lessonRef && (!r.fromStart || r.jumped || r.looped))) return;
    const box = $("#p-result"), L = lessonRef, steps = L?.lesson.steps ?? [];
    const nums = `<div class="rr-nums"><span><b>${res.onTimePct}%</b>on time</span><span><b>${res.rightPct}%</b>right notes</span>
      <span><b>${score.best}</b>best streak</span>${res.speed !== 100 ? `<span><b>${res.speed}%</b>speed</span>` : ""}</div>`;
    let head, actions;
    if (L) {
      const valid = r.fromStart && !r.jumped && !r.looped && res.speed >= (goal.speed ?? 100);
      if (valid || res.passed) { recordStep(progress, L.lesson.id, L.step, { done: res.passed, best: res.pct }); await saveProgress(progress); paintGoal(); }
      const nextStep = L.step + 1 < steps.length ? `#/learn/${L.lesson.id}/${L.step + 1}` : `#/learn/${L.lesson.id}/${L.step}`;
      head = res.passed ? `<div class="rr-head ok">&#10003; Goal reached</div><p>${res.pct}% ${res.kind === "onTime" ? "on time" : "right notes"}: the goal was ${res.need}%.</p>`
        : `<div class="rr-head warn">Not yet</div><p>${esc(res.reason)}${res.speed >= 100 && res.pct < res.need ? " Slow it down to practise (Speed 75%), loop the hard bars, then try again at full speed." : ""}</p>`;
      actions = res.passed ? `<button class="btn primary" data-go="${nextStep}">${L.step + 1 < steps.length ? "Next step &#9654;" : "Back to the lesson &#9654;"}</button><button class="btn" data-rr="again">Play again</button>`
        : `<button class="btn primary" data-rr="again">Try again</button><button class="btn" data-go="#/learn/${L.lesson.id}/${L.step}">Back to the lesson</button>`;
    } else {
      head = `<div class="rr-head">Run complete</div><p>${res.notes} notes${res.onTimePct >= 90 ? ": excellent timing." : res.rightPct >= 90 ? ": the notes are there; now tighten the timing." : "."}</p>`;
      actions = `<button class="btn primary" data-rr="again">Play again</button>`;
    }
    box.innerHTML = `${head}${nums}<div class="rr-actions">${actions}<button class="btn" data-rr="close">Close</button></div>`;
    box.hidden = false;
  }
  // A jam has no notes to score: sum up how the solo sat on the changes.
  function finishJam() {
    const n = tally.chord + tally.blue + tally.outside;
    if (!n) return;
    const pc = (k) => Math.round((100 * tally[k]) / n);
    const box = $("#p-result");
    // The headline is about the changes (the point of a jam), then the notes in between.
    const rate = caught.n ? caught.hit / caught.n : -1;
    const head = rate >= 0.75 ? `You played the changes: ${caught.hit} of ${caught.n} chord changes landed on a chord tone${caught.third ? ` (${caught.third} on the 3rd)` : ""}.`
      : rate >= 0 ? `${caught.hit} of ${caught.n} chord changes landed on a chord tone. Watch the rings on the neck: they show the next chord's 3rd and &#9837;7 before it arrives, so you can aim for one.`
      : "";
    const body = pc("outside") > 20 ? "Quite a few notes sat outside the chords: loop one change (bars 4 to 5, say) and find the new chord's 3rd."
      : pc("chord") >= 50 ? "Over half your notes were chord tones." : "Plenty of blues notes in between, which is what they are for.";
    box.innerHTML = `<div class="rr-head">Chorus done</div><p>${head} ${body}</p>
      <div class="rr-nums">${caught.n ? `<span><b>${caught.hit}/${caught.n}</b>changes caught</span>` : ""}<span><b>${pc("chord")}%</b>chord tones</span><span><b>${pc("blue")}%</b>blues notes</span><span><b>${pc("outside")}%</b>outside</span><span><b>${n}</b>notes</span></div>
      <div class="rr-actions"><button class="btn primary" data-rr="again">Play again</button><button class="btn" data-rr="close">Close</button></div>`;
    box.hidden = false;
  }
  $("#p-result").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rr]"); if (!b) return;
    $("#p-result").hidden = true;
    if (b.dataset.rr === "again") { await cmd("stop"); await cmd("seekMeasure", 0); take(await cmd("play")); }
  });

  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener("keydown", onKey); return; }
    if (e.target.closest("input, select")) return;
    if (e.code === "Space" && !e.target.closest("button")) { e.preventDefault(); toggle(); }
    if (e.key === "[") nudgeSpeed(-5);
    if (e.key === "]") nudgeSpeed(5);
    if (e.key === "l" || e.key === "L") sendLoop($("#p-loop").getAttribute("aria-pressed") !== "true");
  };
  document.addEventListener("keydown", onKey);

  // --- the changes: the chord now and next (from the chord symbols, in play order), and your notes against them ---
  let chordNow = null, chKey = "", tally = { chord: 0, blue: 0, outside: 0 }, heard = null;
  // Catching the changes: the first note after each change (within a beat or so), on a chord tone of the new chord?
  let caught = { n: 0, hit: 0, third: 0 }, waitChange = null, prevCi = -1, prevName = "", nowSec = 0, beatNow = 0.5;
  // The neck: frets around the key's box; the current chord's tones, the next chord's 3rd and ♭7 as rings.
  let neckLo = Math.max(0, keyPosition(keyPc) - 1), neckView = null;
  const OPEN = [64, 59, 55, 50, 45, 40], DEGCLS = { R: "ct-r", 3: "ct-3", 5: "ct-5", "♭7": "ct-7" };
  function paintNeck() {
    if (!jam || !neckView || !neckOn()) return;
    const { cur, nx } = neckView, lo = neckLo, hi = neckLo + 6, dots = [], hm = heard && performance.now() - heard.at < 1500 ? heard.midi : -1;
    for (let s = 1; s <= 6; s++) for (let f = lo; f <= hi; f++) {
      const m = OPEN[s - 1] + f, pc = m % 12, i = cur.chord.tones.indexOf(pc), lit = m === hm ? " heard" : "";
      if (i >= 0) { dots.push({ s, f, label: cur.chord.degrees[i], state: (DEGCLS[cur.chord.degrees[i]] ?? "ct-5") + lit }); continue; }
      const j = nx ? nx.chord.tones.indexOf(pc) : -1, d = j >= 0 ? nx.chord.degrees[j] : "";
      if (d === "3" || d === "♭7") dots.push({ s, f, label: d, state: "nx" + lit });
      else if (lit) dots.push({ s, f, label: heard.name, state: `heard k-${heard.kind}` });
    }
    $("#jn-svg").innerHTML = neck({ lo, hi, dots });
    $("#jn-title").innerHTML = `<b>${esc(cur.name)}</b> chord tones, frets ${lo || 1}&ndash;${hi}${nx ? ` &middot; rings: <b>${esc(nx.name)}</b>'s 3rd and &#9837;7, coming next` : ""}`;
  }
  root.querySelector("#p-neck")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-neck]"); if (!b) return;
    neckLo = Math.max(0, Math.min(14, neckLo + Number(b.dataset.neck)));
    paintNeck();
  });
  root.querySelector("#ch-map")?.addEventListener("click", (e) => {        // a bar of the map: go there
    const b = e.target.closest("[data-bar]"); if (b) cmd("seekMeasure", Number(b.dataset.bar)).then(take);
  });
  const tones = (c) => c.tones.map((pc, i) => `<span><b>${spell(pc, c, c.degrees[i])}</b><i>${c.degrees[i]}</i></span>`).join("");
  function paintChanges(sec, mi) {
    const ci = changeAt(sec), cur = playChanges[ci];
    let nx = playChanges[ci + 1] ?? null, at = nx?.sec;
    if (st?.loop?.on) {                       // at the end of a loop the next chord is the loop's first
      const a = measures[st.loop.first].start, b = measures[st.loop.last].end;
      if (!nx || nx.sec >= b - 1e-4) { const f = playChanges[changeAt(a)]; nx = f.name !== cur.name ? f : null; at = b; }
    }
    const m = measures[mi], beatSec = (m.end - m.start) / (st?.beats || song.measures[m.song].num || 4);
    const left = nx ? Math.max(1, Math.ceil((at - sec) / beatSec - 0.05)) : 0;
    chordNow = cur; nowSec = sec; beatNow = beatSec;
    if (ci !== prevCi) {
      if (st?.state === "playing" && prevCi >= 0 && cur.name !== prevName) { caught.n++; waitChange = { until: sec + beatSec + 0.25 }; paintTally(); }
      prevCi = ci; prevName = cur.name;
    }
    if (waitChange && sec > waitChange.until) waitChange = null;      // no note on that change
    const key = `${ci}|${nx?.name}|${left}|${mi}|${st?.state}`;
    if (key === chKey) return;
    chKey = key;
    const perBar = st?.beats || 4;
    const bars = Math.round(left / perBar);
    const inText = !nx ? "" : left <= perBar ? `in ${left} beat${left === 1 ? "" : "s"}` : `in ${bars} bar${bars === 1 ? "" : "s"}`;
    if (!jam) { $("#p-chord").textContent = cur.name; $("#p-chnext").textContent = nx && left <= perBar ? `→ ${nx.name} in ${left}` : ""; return; }
    $("#ch-name").textContent = cur.name;
    $("#ch-rn").textContent = ROMAN[(cur.chord.root - keyPc + 12) % 12];
    $("#ch-tones").innerHTML = tones(cur.chord);
    $("#ch-next").textContent = nx ? nx.name : "–";
    $("#ch-in").textContent = inText;
    $("#p-ch").classList.toggle("soon", !!nx && left <= 2 && st?.state === "playing");
    const g = Math.floor(mi / 12) * 12;
    $("#ch-map").innerHTML = barChord.slice(g, g + 12).map((c, k) =>
      `<span class="${g + k === mi ? "on" : ""}" data-bar="${g + k}" title="Bar ${g + k + 1}: ${esc(c.name)} (click to go there)">${ROMAN[(c.chord.root - keyPc + 12) % 12]}</span>`).join("");
    const nv = { cur, nx: nx && left <= perBar ? nx : null };
    if (!neckView || neckView.cur.name !== nv.cur.name || neckView.nx?.name !== nv.nx?.name) { neckView = nv; paintNeck(); }
  }
  function paintTally() {
    if (!jam) return;
    const n = tally.chord + tally.blue + tally.outside;
    $("#ch-tally").innerHTML = (caught.n ? `<span class="k-caught">${caught.hit}/${caught.n} changes</span> &middot; ` : "")
      + (n ? `<span class="k-chord">${tally.chord} chord</span> <span class="k-blue">${tally.blue} blues</span> <span class="k-outside">${tally.outside} outside</span>` : "");
    if (heard) {
      const y = $("#ch-you");
      y.className = `ch-you k-${heard.kind}${heard.change ? " caught" : ""}`;
      y.textContent = `${heard.change === "hit" ? "\u2713 On the change: " : ""}${heard.name}: ${heard.kind === "chord" ? `the ${heard.degree} of ${heard.over}` : heard.kind === "blue" ? `a blues note (${heard.degree} of ${heard.over})` : `outside ${heard.over} (${heard.degree})`}`;
    }
  }
  // Your notes, as heard: each new note (held a moment) is checked against the chord sounding now.
  let pitchCur = -1, pitchSince = 0, counted = -1, heardFade = 0;
  const offPitch = jam ? on("pitch", (p) => {
    if (!root.isConnected) { offPitch(); return; }
    if (!p.sounding || p.midi < 0 || p.confidence < 0.6) { pitchCur = -1; counted = -1; return; }
    if (p.midi !== pitchCur) { pitchCur = p.midi; pitchSince = performance.now(); return; }
    if (counted === p.midi || performance.now() - pitchSince < 80 || !chordNow) return;
    counted = p.midi;
    const c = chordNow.chord, r = noteOverChord(p.midi, c, keyPc);
    heard = { ...r, midi: p.midi, at: performance.now(), name: spell(p.midi % 12, c, r.degree), over: chordNow.name };
    if (st?.state === "playing") {
      tally[r.kind]++;
      if (waitChange && nowSec <= waitChange.until) {
        if (r.kind === "chord") { caught.hit++; if (r.degree === "3") caught.third++; heard.change = "hit"; } else heard.change = "miss";
        waitChange = null;
      }
    }
    paintTally();
    paintNeck();
    clearTimeout(heardFade); heardFade = setTimeout(() => root.isConnected && paintNeck(), 1600);
  }) : null;
  if (playChanges.length) paintChanges(0, 0);
  applyView();

  // --- state ---
  let lastBeat = -1;
  function take(s) {
    if (!s || s.songId !== id) return;
    if (st && st.state === "stopped" && (s.state === "countin" || s.state === "playing")) { tally = { chord: 0, blue: 0, outside: 0 }; caught = { n: 0, hit: 0, third: 0 }; waitChange = null; paintTally(); }
    if (st && st.state === "stopped" && (s.state === "countin" || s.state === "playing") && score) { score = newScore(); hw.clearResults(); paintScore(); for (const t of root.querySelectorAll("[data-res]")) t.removeAttribute("data-res"); }
    trackRun(st, s);
    st = s; stAt = performance.now();
    trainerTick(s);
    $("#p-state").textContent = !s.audio ? "NO AUDIO INPUT" : !s.ready ? "WAITING FOR AUDIO" : s.state === "countin" ? "COUNT-IN" : s.state.toUpperCase();
    $("#p-play").innerHTML = s.state === "playing" || s.state === "countin" ? "&#10074;&#10074; Pause" : "&#9654; Play";
    $("#p-play").setAttribute("aria-pressed", String(s.state === "playing"));
    $("#p-bar").textContent = `${(s.measure ?? 0) + 1} / ${measures.length}`;
    $("#p-beatno").textContent = `${Math.min(s.beat ?? 0, (s.beats ?? 4) - 1) + 1} / ${s.beats ?? 4}`;     // (at the very end the clock reports the beat after the last)
    $("#p-time").textContent = `${clock(s.sec)} / ${clock(s.duration ?? loaded.duration)}`;
    $("#p-bpm").textContent = s.bpm ? `${Math.round(s.bpm * s.speed)} bpm${s.speed !== 1 ? ` (${Math.round(s.speed * 100)}%)` : ""}` : "–";
    $("#p-count").textContent = s.state === "countin" ? String(s.countInLeft) : "";
    const beatKey = s.state === "countin" ? -100 - s.countInLeft : s.state === "playing" ? (s.measure ?? 0) * 64 + (s.beat ?? 0) : -1;
    if (beatKey !== lastBeat && beatKey !== -1) {
      const lamp = $("#p-beat");
      lamp.classList.remove("flash", "accent"); void lamp.offsetWidth;
      lamp.classList.add("flash"); if (s.beat === 0 || s.state === "countin") lamp.classList.add("accent");
    }
    lastBeat = beatKey;
    // controls follow the app's state (it is the source of truth)
    const metroBtn = $("#p-metro");
    if (String(!!s.metronome) !== metroBtn.getAttribute("aria-pressed")) { metroBtn.setAttribute("aria-pressed", String(!!s.metronome)); metroBtn.textContent = s.metronome ? "On" : "Off"; }
    for (const k of root.querySelectorAll("[data-ci]")) k.setAttribute("aria-pressed", String(Number(k.dataset.ci) === s.countInBars));
    if (document.activeElement !== $("#p-speed") && s.ready) setSpeedUi(Math.round(s.speed * 100));
    if (document.activeElement !== $("#p-metvol")) { $("#p-metvol").value = Math.round(s.metronomeDb); $("#p-metvolv").textContent = dB(Math.round(s.metronomeDb)); }
    if (document.activeElement !== $("#p-guidevol") && s.guideDb !== undefined) { $("#p-guidevol").value = Math.round(s.guideDb); $("#p-guidevolv").textContent = dB(Math.round(s.guideDb)); }
    if (hasBand && s.band !== undefined) {
      if (String(!!s.band) !== $("#p-band").getAttribute("aria-pressed")) { $("#p-band").setAttribute("aria-pressed", String(!!s.band)); $("#p-band").textContent = s.band ? "On" : "Off"; }
      if (document.activeElement !== $("#p-bandvol")) { $("#p-bandvol").value = Math.round(s.bandDb); $("#p-bandvolv").textContent = dB(Math.round(s.bandDb)); }
    }
    if (s.loop.on !== ($("#p-loop").getAttribute("aria-pressed") === "true")) paintLoop();
  }
  const off = on("transport", (s) => { if (!root.isConnected) { off(); return; } take(s); });
  // Saved sound settings (the silent test mode below overrides them and saves nothing).
  if (!silent) {
    $("#p-guidevol").value = settings?.guideDb ?? -12;
    await cmd("metronome", settings?.clickOn ?? true, settings?.clickDb ?? -12);
    await sendGuide();
    if (hasBand) { $("#p-band").setAttribute("aria-pressed", String(bandSaved.on ?? true)); $("#p-bandvol").value = bandSaved.db ?? -8; await sendBand(); }
  }
  await sendFeedback();
  take(await call("playerState"));
  // Development (GNE_WEBUI_ROUTE=play/<id>/autoplay-silent): metronome and notes off, then play - for automated checks, never audible.
  if (silent) { await cmd("metronome", false, -40); await cmd("guide", -2, -40); await cmd("band", false, -40); take(await cmd("play")); }

  // smooth cursor: extrapolate between transport updates
  const cursor = $("#p-cursor");
  const frame = () => {
    if (!root.isConnected) {                       // left the page: don't keep playing out of sight
      if (st?.state === "playing" || st?.state === "countin") call("playerState").then((s) => { if (s?.songId === id) cmd("pause"); });
      return;
    }
    drawMeter();
    if (st && measures.length) {
      const playing = st.state === "playing";
      // The audio clock's position now = reported position + its age + time since it arrived. What you HEAR is
      // older by the output latency (and the user's A/V offset), so that is what both views show.
      const sec = playing
        ? Math.max(0, Math.min(st.duration ?? loaded.duration,
            st.sec + (((st.ageMs ?? 0) + performance.now() - stAt) / 1000 - (st.outputLatency ?? 0) - avOffset) * st.speed))
        : st.sec;
      hw.loop = st.loop?.on ? { a: measures[st.loop.first].start, b: measures[st.loop.last].end } : null;
      if (showHw()) hw.draw(sec, st.state, st.countInLeft);
      let mi = st.measure ?? 0;
      while (mi + 1 < measures.length && measures[mi + 1].start <= sec) mi++;
      while (mi > 0 && measures[mi].start > sec) mi--;
      if (playChanges.length) paintChanges(sec, mi);
      const m = measures[mi], L = layout[m.song];
      const svg = L && root.querySelector(`#p-svgs svg[data-row="${L.row}"]`);
      if (svg && showTab()) {
        const frac = Math.max(0, Math.min(1, (sec - m.start) / (m.end - m.start || 1)));
        // the beat sounding now, lit in the TAB
        const sm = song.measures[m.song], nextM = song.measures[m.song + 1];
        const tick = sm.tick + frac * ((nextM ? nextM.tick : sm.tick + (PPQ * 4 * sm.num) / sm.den) - sm.tick);
        const bs = asPlayed.tracks[track].beats;
        let lo = 0, hi = bs.length;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (bs[mid].tick <= tick + 1) lo = mid + 1; else hi = mid; }
        const now = lo - 1 >= 0 && bs[lo - 1].tick >= sm.tick && st.state !== "stopped" ? lo - 1 : -1;
        if (now !== curBeat) {
          for (const t of root.querySelectorAll("#p-svgs .tab-fret.now")) t.classList.remove("now");
          if (now >= 0) for (const t of beatEls(now)) { t.classList.add("now"); t.removeAttribute("data-res"); }
          curBeat = now;
        }
        const box = $("#p-tab");
        if (L.row !== lastRow) {
          const r0 = svg.getBoundingClientRect(), h0 = box.getBoundingClientRect();
          box.scrollTo({ top: box.scrollTop + r0.top - h0.top - (view === "both" ? 2 : 12), behavior: lastRow < 0 ? "auto" : "smooth" });
          lastRow = L.row;
        }
        const r = svg.getBoundingClientRect(), host0 = box.getBoundingClientRect(), host = { left: host0.left - box.scrollLeft, top: host0.top - box.scrollTop }, k = r.width / Number(svg.dataset.vbw);
        cursor.style.transform = `translate(${r.left - host.left + (L.x + L.pad + frac * (L.w - 2 * L.pad)) * k}px, ${r.top - host.top + 8}px)`;
        cursor.style.height = `${r.height - 4}px`;
        cursor.classList.toggle("live", playing);
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  function paintLoop() {
    for (const el of root.querySelectorAll(".loop-band")) el.remove();
    if (!st?.loop?.on) return;
    const songBars = new Set(measures.slice(st.loop.first, st.loop.last + 1).map((m) => m.song));
    for (const sm of songBars) {
      const L = layout[sm]; if (!L) continue;
      const svg = root.querySelector(`#p-svgs svg[data-row="${L.row}"]`); if (!svg) continue;
      const band = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      band.setAttribute("class", "loop-band"); band.setAttribute("x", L.x); band.setAttribute("y", 4);
      band.setAttribute("width", L.w); band.setAttribute("height", Number(svg.viewBox.baseVal.height) - 8);
      svg.insertBefore(band, svg.firstChild);
    }
  }
}

async function renderPicker(root) {
  const songs = (await call("listSongs")) ?? [];
  root.innerHTML = `
    <div class="page-head"><h1>Play Along</h1>
      <p>Choose a song, or try the built-in <a href="#/exercises">exercises and scales</a>.</p></div>
    ${songs.length ? `<div class="song-list">${songs.filter((s) => !s.error).map((s) => `
      <div class="card song"><div class="song-head"><div><h2>${esc(s.title || s.sourceFile)}</h2>
        <div class="song-meta">${esc(s.artist || "")} &middot; ${Math.round(s.bpm)} bpm &middot; ${s.measures} bars</div></div>
        <button class="btn primary" data-go="#/play/${encodeURIComponent(s.id)}">&#9654; Play</button></div></div>`).join("")}</div>`
      : `<div class="card empty"><h2>No songs yet</h2><p>Import a TAB in the library first.</p><div><button class="btn" data-go="#/library">Go to the library</button></div></div>`}`;
}
