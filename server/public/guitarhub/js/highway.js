// The note highway (Phase 9): six horizontal string lanes, notes scrolling right-to-left into the
// NOW line. Original design for this app: neon lanes in the string colours, fret-number gems,
// sustain tails, chord brackets and names, technique marks, bar/beat grid and sections.
//
// Drawn on a canvas every animation frame from precomputed events in timeline seconds (play order,
// repeats unrolled), so the time a note reaches the NOW line is exactly its time on the audio clock.

const STRING_VARS = ["--vw-string-1", "--vw-string-2", "--vw-string-3", "--vw-string-4", "--vw-string-5", "--vw-string-6"];
// Verdicts of the live feedback: colour + symbol + word (never colour alone)
const RESULT = { hit: ["#3cf0b4", "\u2713"], early: ["#ffc94d", "\u25C0"], late: ["#ffc94d", "\u25B6"], wrong: ["#ff5c7a", "\u2717"], missed: ["#a89fd0", "\u2013"] };
const GLYPH = { hammerPull: "h", slide: "/", bend: "b↑", release: "r", vibrato: "~", tap: "T", harmonic: "◇" };

/** Song + track + play-order measures -> events in timeline seconds. */
export function buildEvents(song, trackIndex, measures) {
  const track = song.tracks[trackIndex];
  const beats = track.beats;
  const ev = { notes: [], chords: [], bars: [], grid: [], strings: track.tuning.length, names: [] };
  ev.names = [...track.tuning].reverse().map((m) => ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][m % 12]);
  measures.forEach((m, pi) => {
    const sm = song.measures[m.song];
    const next = song.measures[m.song + 1];
    const full = (960 * 4 * sm.num) / sm.den;
    const len = next ? next.tick - sm.tick : full;
    const spt = (m.end - m.start) / len;                      // seconds per tick in this bar
    ev.bars.push({ t: m.start, n: pi + 1, section: sm.section || "" });
    for (let b = 1; b < sm.num; b++) {
      const t = m.start + ((b * full) / sm.num) * spt;
      if (t < m.end - 1e-6) ev.grid.push(t);
    }
    // beats of this bar (track beats are sorted by tick)
    let lo = 0, hi = beats.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (beats[mid].tick < sm.tick) lo = mid + 1; else hi = mid; }
    for (let i = lo; i < beats.length && beats[i].tick < sm.tick + len; i++) {
      const b = beats[i];
      const t = m.start + (b.tick - sm.tick) * spt, dur = b.dur * spt;
      if (b.chord) ev.chords.push({ t, name: b.chord });
      const notes = b.notes ?? [];
      for (const n of notes) ev.notes.push({ t, dur, s: n.s, f: n.f, tie: !!n.tie, tech: n.tech ?? [], chord: notes.length > 1, bi: i });
    }
  });
  ev.end = measures.length ? measures[measures.length - 1].end : 0;
  return ev;
}

export class Highway {
  constructor(canvas) {
    this.c = canvas;
    this.g = canvas.getContext("2d");
    this.pps = 340;              // pixels per second of song time (zoom)
    this.ev = null;
    this.stats = { frames: 0, worst: 0, since: performance.now(), last: 0, fps: 0 };
    const css = getComputedStyle(document.documentElement);
    this.colors = STRING_VARS.map((v) => css.getPropertyValue(v).trim() || "#fff");
    this.pink = css.getPropertyValue("--vw-pink").trim();
    this.cyan = css.getPropertyValue("--vw-cyan").trim();
    this.yellow = css.getPropertyValue("--vw-yellow").trim();
  }
  setEvents(ev) { this.ev = ev; this.pops = []; }
  /** A verdict { sec, v, ms, heardMidi, heard, expected } for the note(s) due at sec; text is shown at the NOW line. */
  result(j, text) {
    if (!this.ev) return;
    const a = this.ev.notes;
    let best = -1;
    for (let i = lowerBound(a, j.sec - 0.02); i < a.length && a[i].t <= j.sec + 0.02; i++)
      if (!a[i].tie && (best < 0 || Math.abs(a[i].t - j.sec) < Math.abs(a[best].t - j.sec))) best = i;
    if (best < 0) return;
    const bi = a[best].bi;
    const t = a[best].t, hit = a.filter((e) => !e.tie && Math.abs(e.t - t) < 0.003);
    for (const e of hit) e.res = j.v;
    const lane = hit.length > 1 ? 0 : hit[0].s;     // a new verdict replaces the one still showing on its lane
    this.pops = [...(this.pops ?? []).filter((p) => p.s !== lane).slice(-3), { at: performance.now(), v: j.v, text, s: lane }];
    this.flashes = { ...(this.flashes ?? {}) };
    for (const e of hit) this.flashes[e.s] = { at: performance.now(), v: j.v };
    return bi;
  }
  clearResults() { for (const e of this.ev?.notes ?? []) e.res = null; this.pops = []; this.flashes = {}; }
  zoom(f) { this.pps = Math.max(90, Math.min(1200, this.pps * f)); }
  /** Song time under a canvas x (CSS px), from the last frame drawn; null before the first frame. */
  secAt(x) { return this.view ? this.view.sec + (x - this.view.nowX) / this.view.pps : null; }

  /** sec: timeline seconds (already corrected for output latency); state: transport state. */
  draw(sec, state, countInLeft) {
    const now = performance.now();
    if (this.stats.last) {
      const dt = now - this.stats.last;
      this.stats.worst = Math.max(this.stats.worst, dt);
      this.stats.frames++;
      if (now - this.stats.since > 1000) { this.stats.fps = (this.stats.frames * 1000) / (now - this.stats.since); this.stats.frames = 0; this.stats.since = now; this.stats.worstShown = this.stats.worst; this.stats.worst = 0; }
    }
    this.stats.last = now;

    const c = this.c, g = this.g, dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const ev = this.ev;
    if (!ev) return;

    const n = ev.strings, top = this.compact ? 36 : 50, bottom = H - (this.compact ? 6 : 12), laneH = (bottom - top) / n;
    const nowX = Math.round(W * 0.28), pps = this.pps;
    const xOf = (t) => nowX + (t - sec) * pps;
    this.view = { sec, nowX, pps };
    const t0 = sec - nowX / pps - 0.5, t1 = sec + (W - nowX) / pps + 0.5;
    const laneY = (s) => top + (s - 0.5) * laneH;
    const col = (s) => this.colors[Math.min(s, 6) - 1];

    // background: lane bands and the "past" side dimmed
    const bg = g.createLinearGradient(0, top, 0, bottom);
    bg.addColorStop(0, "rgba(45, 226, 255, 0.04)"); bg.addColorStop(1, "rgba(255, 79, 184, 0.05)");
    g.fillStyle = bg; g.fillRect(0, top - 6, W, bottom - top + 12);
    for (let s = 1; s <= n; s += 2) { g.fillStyle = "rgba(255,255,255,0.018)"; g.fillRect(0, top + (s - 1) * laneH, W, laneH); }

    // the A-B loop
    if (this.loop) {
      const a = xOf(this.loop.a), b = xOf(this.loop.b);
      g.fillStyle = "rgba(255, 79, 184, 0.07)"; g.fillRect(a, top - 6, b - a, bottom - top + 12);
      g.strokeStyle = "rgba(255, 79, 184, 0.6)"; g.setLineDash([5, 4]); g.lineWidth = 1.5;
      line(g, a, top - 6, a, bottom + 6); line(g, b, top - 6, b, bottom + 6); g.setLineDash([]);
    }
    // a loop being dragged out
    if (this.selection) {
      const a = xOf(this.selection.a), b = xOf(this.selection.b);
      g.fillStyle = "rgba(45, 226, 255, 0.12)"; g.fillRect(a, top - 6, b - a, bottom - top + 12);
      g.strokeStyle = "rgba(45, 226, 255, 0.8)"; g.lineWidth = 2; line(g, a, top - 6, a, bottom + 6); line(g, b, top - 6, b, bottom + 6);
    }
    // beat and bar grid, bar numbers, sections
    g.lineWidth = 1;
    for (const t of ev.grid) if (t > t0 && t < t1) { const x = xOf(t); g.strokeStyle = "rgba(200,190,255,0.10)"; line(g, x, top, x, bottom); }
    g.textBaseline = "alphabetic";
    for (const b of ev.bars) {
      if (b.t < t0 - 2 || b.t > t1) continue;
      const x = xOf(b.t);
      g.strokeStyle = "rgba(200,190,255,0.38)"; g.lineWidth = 1.5; line(g, x, top - 6, x, bottom + 6);
      g.fillStyle = "rgba(200,190,255,0.55)"; g.font = "600 11px 'Segoe UI', sans-serif"; g.fillText(String(b.n), x + 4, top - 10);
      if (b.section) { g.fillStyle = this.pink; g.font = "800 12px Orbitron, sans-serif"; g.fillText(b.section.toUpperCase(), x + (this.compact ? 26 : 4), top - (this.compact ? 10 : 30)); }
    }

    // strings
    for (let s = 1; s <= n; s++) {
      g.strokeStyle = col(s); g.globalAlpha = 0.5; g.lineWidth = 1 + (s - 1) * 0.45;
      line(g, 0, laneY(s), W, laneY(s));
    }
    g.globalAlpha = 1;

    // events in view
    const notes = ev.notes;
    let i = lowerBound(notes, t0 - 8);   // include long tails that started earlier
    const gemW = Math.max(30, Math.min(46, laneH * 0.95)), gemH = laneH * (this.compact ? 0.86 : 0.74), r = gemH * 0.3;
    const strikes = new Array(n + 1).fill(0);
    // chord brackets first (behind gems)
    for (const ch of ev.chords) {
      if (ch.t < t0 || ch.t > t1) continue;
      const x = xOf(ch.t);
      if (!ch.band) {          // the band's changes (over a part without chord names) are labelled only
        g.fillStyle = "rgba(255, 224, 102, 0.07)"; g.strokeStyle = "rgba(255, 224, 102, 0.35)"; g.lineWidth = 1;
        roundRect(g, x - gemW / 2 - 5, top + 2, gemW + 10, bottom - top - 4, 8); g.fill(); g.stroke();
      }
      g.fillStyle = ch.band ? "#7ff8ff" : this.yellow; g.font = "700 14px Orbitron, sans-serif"; g.textAlign = ch.band ? "left" : "center"; g.fillText(ch.name, ch.band ? x + 8 : x, top - 12 - (ev.bars.some((b) => Math.abs(b.t - ch.t) < 0.01 && b.section) ? (this.compact ? 10 : 18) : 0)); g.textAlign = "start";
    }
    for (; i < notes.length && notes[i].t <= t1; i++) {
      const e = notes[i];
      const x = xOf(e.t), y = laneY(e.s), color = col(e.s);
      const tailEnd = xOf(e.t + e.dur);
      if (tailEnd < -10) continue;
      const past = x < nowX - 2;
      // sustain tail
      if (e.dur * pps > gemW * 0.9) {
        g.fillStyle = color; g.globalAlpha = past ? 0.22 : 0.4;
        roundRect(g, x, y - gemH * 0.13, Math.max(0, tailEnd - x - 4), gemH * 0.26, gemH * 0.13); g.fill();
        g.globalAlpha = 1;
      }
      if (e.tie) continue;                       // a tie continues the tail; no new gem
      // gem
      if (e.res && e.t > sec + 0.3) e.res = null;      // coming round again (loop, seek): not judged yet
      const hit = Math.abs(e.t - sec) < 0.09;
      if (hit) strikes[e.s] = 1 - Math.abs(e.t - sec) / 0.09;
      g.globalAlpha = past ? Math.max(e.res ? 0.45 : 0.15, 1 - (nowX - x) / (nowX * 0.9)) : 1;
      g.shadowColor = color; g.shadowBlur = hit ? 26 : 10;
      g.fillStyle = color;
      roundRect(g, x - gemW / 2, y - gemH / 2, gemW, gemH, r); g.fill();
      g.shadowBlur = 0;
      g.fillStyle = "rgba(255,255,255,0.28)";
      roundRect(g, x - gemW / 2 + 2, y - gemH / 2 + 2, gemW - 4, gemH * 0.38, r * 0.7); g.fill();
      g.fillStyle = "#12052b"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `800 ${Math.round(gemH * (this.compact ? 0.82 : 0.56))}px Orbitron, sans-serif`;
      g.fillText(e.tech.includes("dead") ? "X" : String(e.f), x, y + 1);
      if (e.res) {
        const [rc, sym] = RESULT[e.res];
        g.strokeStyle = rc; g.lineWidth = 3;
        roundRect(g, x - gemW / 2 - 2, y - gemH / 2 - 2, gemW + 4, gemH + 4, r + 2); g.stroke();
        g.fillStyle = rc; g.beginPath(); g.arc(x + gemW / 2, y - gemH / 2, 11, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#12052b"; g.font = "900 14px 'Segoe UI', sans-serif"; g.fillText(sym, x + gemW / 2, y - gemH / 2 + 0.5);
      }
      // technique marks
      const marks = e.tech.map((t) => GLYPH[t]).filter(Boolean).join(" ");
      if (marks) { g.fillStyle = this.cyan; g.font = "700 12px 'Segoe UI', sans-serif"; g.fillText(marks, x + gemW / 2 + 10, y - gemH / 2 + 2); }
      if (e.tech.includes("palmMute")) { g.fillStyle = "#ffa24c"; g.font = "700 10px 'Segoe UI', sans-serif"; g.fillText("PM", x, y + gemH / 2 + 8); }
      g.textAlign = "start"; g.textBaseline = "alphabetic"; g.globalAlpha = 1;
    }

    // NOW line and strike rings
    const glow = g.createLinearGradient(nowX - 14, 0, nowX + 14, 0);
    glow.addColorStop(0, "rgba(255,79,184,0)"); glow.addColorStop(0.5, "rgba(255,79,184,0.35)"); glow.addColorStop(1, "rgba(255,79,184,0)");
    g.fillStyle = glow; g.fillRect(nowX - 14, top - 6, 28, bottom - top + 12);
    g.strokeStyle = this.pink; g.lineWidth = 2.5; g.shadowColor = this.pink; g.shadowBlur = 14; line(g, nowX, top - 6, nowX, bottom + 6); g.shadowBlur = 0;
    for (let s = 1; s <= n; s++) {
      const y = laneY(s), k = strikes[s];
      g.strokeStyle = col(s); g.lineWidth = 2; g.globalAlpha = 0.55 + 0.45 * k;
      g.beginPath(); g.arc(nowX, y, gemH * 0.42 + k * 8, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = 1;
      // a judged note: the ring flashes in the verdict colour and fills briefly
      const f = this.flashes?.[s], fk = f ? (now - f.at) / 450 : 1;
      if (fk < 1) {
        const rc = RESULT[f.v][0];
        g.globalAlpha = (1 - fk) * 0.35; g.fillStyle = rc;
        g.beginPath(); g.arc(nowX, y, gemH * 0.5 + fk * 10, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1 - fk; g.strokeStyle = rc; g.lineWidth = 4; g.shadowColor = rc; g.shadowBlur = 16;
        g.beginPath(); g.arc(nowX, y, gemH * 0.5 + fk * 14, 0, Math.PI * 2); g.stroke();
        g.shadowBlur = 0; g.globalAlpha = 1;
      }
    }
    // verdicts by the NOW line: large, on a dark pill, rising and fading
    const POP = 1300;
    this.pops = (this.pops ?? []).filter((p) => now - p.at < POP);
    g.textAlign = "right"; g.textBaseline = "middle";
    const popPx = Math.round(Math.max(16, Math.min(22, (bottom - top) / n * 0.62)));
    g.font = `800 ${popPx}px Orbitron, sans-serif`;
    for (const p of this.pops) {
      const k = (now - p.at) / POP, py = (p.s ? laneY(Math.min(p.s, n)) : (top + bottom) / 2) - k * 12;
      const label = `${RESULT[p.v][1]} ${p.text}`, w = g.measureText(label).width, xr = nowX - 26;
      g.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
      g.fillStyle = "rgba(10,3,28,0.82)"; roundRect(g, xr - w - 12, py - popPx * 0.78, w + 22, popPx * 1.56, popPx * 0.5); g.fill();
      g.strokeStyle = RESULT[p.v][0]; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = RESULT[p.v][0]; g.shadowColor = RESULT[p.v][0]; g.shadowBlur = 10;
      g.fillText(label, xr, py + 1);
      g.shadowBlur = 0;
    }
    g.globalAlpha = 1; g.shadowBlur = 0; g.textAlign = "start"; g.textBaseline = "alphabetic";
    // string names at the left edge
    g.font = "700 12px Orbitron, sans-serif"; g.textBaseline = "middle";
    for (let s = 1; s <= n; s++) { g.fillStyle = col(s); g.fillText(ev.names[s - 1] ?? "", 8, laneY(s)); }
    g.textBaseline = "alphabetic";

    // count-in number
    if (state === "countin" && countInLeft > 0) {
      g.fillStyle = this.pink; g.shadowColor = this.pink; g.shadowBlur = 30; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `900 ${Math.round(H * 0.42)}px Orbitron, sans-serif`; g.fillText(String(countInLeft), (nowX + W) / 2, (top + bottom) / 2);
      g.shadowBlur = 0; g.textAlign = "start"; g.textBaseline = "alphabetic";
    }
    if (this.showStats) {
      g.fillStyle = "rgba(127,248,255,0.8)"; g.font = "600 11px Consolas, monospace";
      g.fillText(`${this.stats.fps.toFixed(1)} fps  worst frame ${(this.stats.worstShown ?? 0).toFixed(1)} ms`, W - 250, H - 4);
    }
  }
}

function lowerBound(a, t) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m].t < t) lo = m + 1; else hi = m; } return lo; }
function line(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, Math.max(0, w), h, Math.max(0, Math.min(r, h / 2, w / 2))); }
