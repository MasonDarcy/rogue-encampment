// Timing calibration (Phase 10): pick a string on each click; the app measures how late your picks
// arrive (interface + computer + you) and allows for it when judging.
//
// Sight and sound: a ball hops from beat pad to beat pad and lands exactly when the click reaches your ears
// (the audio clock's position minus the output latency and the display offset, as on the Play page). So
// following the ball, the click, or both gives the same answer. Each pick the app hears is shown on a strip.
import { on, call, isPreview } from "./bridge.js";

const BARS = 7, LEAD_BARS = 1, BEATS = 4;          // matches the click track MainComponent plays (80 bpm)
const CLICKS = BARS * BEATS, ASKED = (BARS - LEAD_BARS) * BEATS;

export async function renderCalibrate(root) {
  const lat = (await call("getLatency")) ?? { calibrated: false, ms: 0 };
  const settings = (await call("getSettings")) ?? {};
  const avOffset = (Number(settings.avOffsetMs) || 0) / 1000;
  root.innerHTML = `
    <div class="page-head"><h1>Calibrate timing</h1>
      <p>Live feedback compares when you play with when the note was due. This measures the delay of your setup so "on time" means on time.</p></div>
    <div class="card cal-card">
      <p>1. Mute the strings lightly or pick any one string. &nbsp; 2. Press Start. &nbsp; 3. The first bar counts you in; then pick once on every click,
        ${ASKED} clicks. <b>Watch the ball, listen to the click, or both:</b> the ball lands on a pad exactly when you hear its click.</p>
      <div class="cal-stage"><canvas id="c-canvas" aria-label="Beat display: a ball lands on a pad on every click; your picks are marked below"></canvas></div>
      <div class="row"><button class="btn primary" id="c-start">Start</button><button class="btn" id="c-stop" disabled>Stop</button>
        <button class="btn primary" id="c-save" disabled>Use this</button><button class="btn" id="c-clear" ${lat.calibrated ? "" : "disabled"}>Forget the calibration</button>
        <button class="btn" data-go="#/settings">Back to Settings</button></div>
      <div class="lcd" id="c-read"><div class="big" id="c-big">${lat.calibrated ? `${lat.ms.toFixed(0)} ms` : "Not calibrated"}</div>
        <div class="small" id="c-small">${lat.calibrated ? "Saved for this interface, sample rate and buffer size." : `Using the driver's figure for now: ${lat.ms.toFixed(0)} ms.`}</div></div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  let timer = 0, result = null, running = false;
  let st = null, stAt = 0;                                  // last transport snapshot of the click track
  let est = { used: 0, medianMs: 0, spreadMs: 0, offsets: [] };
  const seenAt = new Map();                                 // click index -> when its pick appeared (for the flash)
  const show = (kind, big, small) => { $("#c-read").className = "lcd " + kind; $("#c-big").textContent = big; $("#c-small").textContent = small; };
  const takeEstimate = (e) => {
    if (!e) return;
    const now = performance.now();
    (e.offsets ?? []).forEach((v, k) => { if (v !== null && v !== undefined && !seenAt.has(k)) seenAt.set(k, now); });
    est = { ...e, offsets: e.offsets ?? [] };
  };
  const finish = async () => {
    if (!running) return;
    running = false;
    clearInterval(timer);
    $("#c-start").disabled = false; $("#c-stop").disabled = true;
    result = await call("calibrate", "stop");
    takeEstimate(result);
    if (result.used < 12) { show("warn", "Not enough picks", `Heard ${result.used} picks. Is the guitar connected and loud enough (SIGNAL meter)? Try again.`); result = null; }
    else if (result.spreadMs > 25) { show("warn", `${result.medianMs.toFixed(0)} ms, but uneven`, `Your picks varied by about ±${result.spreadMs.toFixed(0)} ms (the strip above). Try again, relaxed: let the ball land and the click sound together with your pick.`); $("#c-save").disabled = false; }
    else { show("pass", `${result.medianMs.toFixed(0)} ms`, `From ${result.used} picks, steady to about ±${result.spreadMs.toFixed(0)} ms.`); $("#c-save").disabled = false; }
  };
  $("#c-start").onclick = async () => {
    result = null; running = true; st = null; seenAt.clear();
    est = { used: 0, medianMs: 0, spreadMs: 0, offsets: [] };
    $("#c-start").disabled = true; $("#c-stop").disabled = false; $("#c-save").disabled = true;
    show("", "Get ready...", "The first bar counts you in. Then pick on every click.");
    await call("calibrate", "start");
    timer = setInterval(async () => {
      if (!root.isConnected) { clearInterval(timer); if (running) call("calibrate", "stop"); running = false; return; }
      const e = await call("calibrate", "poll");
      if (!running) return;
      takeEstimate(e);
      show("", `${e.used} picks`, e.used ? `So far ${e.medianMs.toFixed(0)} ms, ±${e.spreadMs.toFixed(0)} ms` : "Pick once on every click.");
    }, 200);
  };
  $("#c-stop").onclick = finish;
  let seenPlaying = false;
  const off = on("transport", (s) => {
    if (!root.isConnected) { off(); return; }
    if (s.songId !== "calibration") return;
    st = s; stAt = performance.now();
    if (!running) return;
    if (s.state === "playing") seenPlaying = true;
    else if (seenPlaying && s.state === "stopped") { seenPlaying = false; finish(); }
  });
  $("#c-save").onclick = async () => {
    if (!result) return;
    await call("setLatency", result.medianMs);
    $("#c-save").disabled = true; $("#c-clear").disabled = false;
    show("pass", `${result.medianMs.toFixed(0)} ms saved`, "Saved for this interface, sample rate and buffer size.");
  };
  $("#c-clear").onclick = async () => {
    const l = await call("setLatency", null);
    $("#c-clear").disabled = true;
    show("", "Not calibrated", `Using the driver's figure: ${l.ms.toFixed(0)} ms.`);
  };

  // --- the beat display ---
  const canvas = $("#c-canvas"), g = canvas.getContext("2d");
  const css = getComputedStyle(document.documentElement);
  const col = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const C = { pink: col("--vw-pink", "#ff4fb8"), cyan: col("--vw-cyan", "#2de2ff"), yellow: col("--vw-yellow", "#ffe066"),
              ok: col("--vw-ok", "#3cf0b4"), warn: col("--vw-warn", "#ffc94d"), bad: col("--vw-bad", "#ff5c7a"),
              text: col("--vw-text", "#f6efff"), dim: col("--vw-text-dim", "#c3b4e3"), faint: col("--vw-text-faint", "#9585bd") };
  const font = (px, w = 800) => `${w} ${px}px Orbitron, "Segoe UI", sans-serif`;

  // What you HEAR now, in seconds of the click track (negative before the first click is heard).
  const heardSec = () => {
    if (!st) return null;
    if (st.state !== "playing") return st.state === "stopped" && running ? -1 : null;
    return st.sec + (((st.ageMs ?? 0) + performance.now() - stAt) / 1000 - (st.outputLatency ?? 0) - avOffset) * (st.speed || 1);
  };

  const frame = () => {
    if (!root.isConnected) return;
    requestAnimationFrame(frame);
    const dpr = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const now = performance.now();
    const beatSec = 60 / (st?.bpm || 80);
    const t = heardSec();
    const k = t === null ? -1 : Math.floor(t / beatSec + 1e-6);    // the click last heard
    const p = t === null || t < 0 ? 0 : t / beatSec - k;            // 0 at a click, → 1 just before the next

    // pads
    const stripH = Math.max(64, H * 0.3), padY = H - stripH - 44, padW = Math.min(110, W / 7), gap = (W - padW * BEATS) / (BEATS + 1);
    const padX = (b) => gap + b * (padW + gap) + padW / 2;
    for (let b = 0; b < BEATS; b++) {
      const lit = t !== null && t >= 0 && k >= 0 && k % BEATS === b ? Math.max(0, 1 - p * beatSec / 0.18) : 0;   // 180 ms glow
      const accent = b === 0, c = accent ? C.pink : C.cyan;
      g.save();
      g.shadowColor = c; g.shadowBlur = 6 + 26 * lit;
      g.fillStyle = lit > 0 ? c : "rgba(255,255,255,0.06)";
      g.globalAlpha = lit > 0 ? 0.35 + 0.65 * lit : 1;
      roundRect(g, padX(b) - padW / 2, padY, padW, 14, 7); g.fill();
      g.globalAlpha = 1; g.shadowBlur = 0;
      g.strokeStyle = c; g.lineWidth = 2;
      roundRect(g, padX(b) - padW / 2, padY, padW, 14, 7); g.stroke();
      g.fillStyle = lit > 0.3 ? C.text : C.faint; g.font = font(15); g.textAlign = "center";
      g.fillText(String(b + 1), padX(b), padY + 32);
      g.restore();
      // a pick heard for a click on this pad: a short ring under it
      for (const [ck, at] of seenAt) {
        if (ck % BEATS !== b) continue;
        const age = (now - at) / 700;
        if (age >= 1) continue;
        g.save(); g.globalAlpha = 1 - age; g.strokeStyle = C.ok; g.lineWidth = 3;
        g.beginPath(); g.arc(padX(b), padY + 7, padW / 2 * (0.4 + 0.5 * age), 0, Math.PI * 2); g.stroke(); g.restore();
      }
    }

    // ball: hops from the pad of click k to the pad of click k+1, landing on the click
    if (t !== null) {
      const from = k < 0 ? BEATS - 1 : k % BEATS, to = (from + 1) % BEATS;
      const hop = Math.min(padY - 30, H * 0.5) * (to === 0 ? 1.0 : 0.8);
      const x = k < 0 ? padX(0) : padX(from) + (padX(to) - padX(from)) * p;
      const y = k < 0 ? padY - 8 - hop * Math.min(1, -t / beatSec) : padY - 8 - hop * 4 * p * (1 - p);
      const squash = p < 0.06 ? 1 - p / 0.06 : 0;                  // a little squash as it lands
      g.save(); g.shadowColor = C.yellow; g.shadowBlur = 18; g.fillStyle = C.yellow;
      g.beginPath(); g.ellipse(x, y, 9 * (1 + 0.35 * squash), 9 * (1 - 0.3 * squash), 0, 0, Math.PI * 2); g.fill(); g.restore();
    } else {
      g.save(); g.globalAlpha = 0.5; g.fillStyle = C.yellow;
      g.beginPath(); g.arc(padX(0), padY - 8, 9, 0, Math.PI * 2); g.fill(); g.restore();
    }

    // header: where we are
    g.textAlign = "left"; g.font = font(14, 700); g.fillStyle = C.dim;
    let head = "Press Start. Watch the ball and listen: it lands on the click.";
    if (t !== null && running) {
      const bar = Math.max(0, Math.floor(Math.max(0, k) / BEATS));
      head = k < LEAD_BARS * BEATS ? `Get ready: count in ${Math.max(1, (k < 0 ? 0 : k % BEATS) + 1)} of ${BEATS}, then pick on every click`
           : `Pick on every click · bar ${bar + 1 - LEAD_BARS} of ${BARS - LEAD_BARS} · click ${Math.min(ASKED, k + 1 - LEAD_BARS * BEATS)} of ${ASKED}`;
    } else if (est.used) head = `Last run: ${est.used} picks`;
    g.fillText(head, 14, 24);

    // strip: each pick compared with your average (the median), early to the left, late to the right
    const sy = H - stripH + 8, sx0 = 50, sx1 = W - 50, mid = (sx0 + sx1) / 2, range = 150;
    const xOf = (ms) => mid + Math.max(-1, Math.min(1, ms / range)) * (sx1 - sx0) / 2;
    g.fillStyle = "rgba(60,240,180,0.10)"; g.fillRect(xOf(-25), sy, xOf(25) - xOf(-25), stripH - 30);
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(sx0, sy + (stripH - 30) / 2); g.lineTo(sx1, sy + (stripH - 30) / 2); g.stroke();
    g.strokeStyle = C.ok; g.beginPath(); g.moveTo(mid, sy); g.lineTo(mid, sy + stripH - 30); g.stroke();
    g.font = font(11, 600); g.fillStyle = C.faint;
    g.textAlign = "left"; g.fillText("← early", sx0, H - 6);
    g.textAlign = "right"; g.fillText("late →", sx1, H - 6);
    g.textAlign = "center"; g.fillText(est.used ? `your average: ${est.medianMs.toFixed(0)} ms after the click` : "your picks appear here", mid, H - 6);
    const offs = est.offsets ?? [];
    offs.forEach((v, i) => {
      if (v === null || v === undefined) return;
      const d = v - est.medianMs, a = Math.abs(d);
      const age = seenAt.has(i) ? (now - seenAt.get(i)) / 600 : 1;
      const yy = sy + 6 + ((i * 7) % 5) / 4 * (stripH - 42);           // spread the dots vertically so they don't hide each other
      g.save();
      g.fillStyle = a <= 25 ? C.ok : a <= 60 ? C.warn : C.bad;
      g.globalAlpha = i === offs.length - 1 || age < 1 ? 1 : 0.7;
      g.beginPath(); g.arc(xOf(d), yy, 5 + (age < 1 ? 5 * (1 - age) : 0), 0, Math.PI * 2); g.fill();
      g.restore();
    });
  };
  requestAnimationFrame(frame);
  if (isPreview && /[?&]calstart/.test(location.search)) $("#c-start").click();   // design preview screenshots only
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
