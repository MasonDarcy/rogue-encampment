// PDF TAB import (user-supplied files only): reads guitar TAB that was printed to PDF by Guitar Pro,
// Sibelius, Dorico, MuseScore and the like, from the PDF's vector drawing - no OCR, nothing uploaded.
// pdf.js (Apache-2.0, unmodified, vendor/) supplies the text (fret numbers, tempo, tuning, title)
// and the drawing operations (staff lines, bar lines, stems, beams, flags, dots, music-font glyphs).
// Notes come from the TAB staff; rhythm comes from the stems, beams, flags and dots drawn in the
// notation staff above the TAB or with the TAB itself, checked against the bar length, with note
// spacing as the fallback (reported as a warning). See TAB_FORMATS.md.

let pdfjsLoading = null;

/** Loads vendor/pdf.min.mjs on first use; documents are parsed in the page (no worker thread). */
export function loadPdfJs() {
  pdfjsLoading ??= (async () => {
    const pdfjs = await import("../vendor/pdf.min.mjs");
    globalThis.pdfjsWorker ??= await import("../vendor/pdf.worker.min.mjs");
    return pdfjs;
  })();
  return pdfjsLoading;
}

const PPQ = 960;
const STD = [40, 45, 50, 55, 59, 64];            // MIDI, lowest string first
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// ---------------------------------------------------------------- geometry

/** Glyph-level text from the operator list: every glyph with its own origin, font size and advance. */
function pageGlyphs(OPS, page, ol) {
  const out = [];
  let ctm = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];
  let tm = [1, 0, 0, 1, 0, 0], tlm = [1, 0, 0, 1, 0, 0], fs = 1, tc = 0, tw = 0, th = 1, tl = 0, rise = 0, font = null;
  const fonts = new Map();
  const getFont = (name) => { if (!fonts.has(name)) { let f = null; try { f = page.commonObjs.get(name); } catch { try { f = page.objs.get(name); } catch {} } fonts.set(name, f); } return fonts.get(name); };
  for (let i = 0; i < ol.fnArray.length; i++) {
    const fn = ol.fnArray[i], a = ol.argsArray[i];
    switch (fn) {
      case OPS.save: stack.push(ctm); break;
      case OPS.restore: ctm = stack.pop() ?? ctm; break;
      case OPS.transform: ctm = mul(a, ctm); break;
      case OPS.paintFormXObjectBegin: stack.push(ctm); if (a[0]) ctm = mul(a[0], ctm); break;
      case OPS.paintFormXObjectEnd: ctm = stack.pop() ?? ctm; break;
      case OPS.beginText: tm = [1, 0, 0, 1, 0, 0]; tlm = [1, 0, 0, 1, 0, 0]; break;
      case OPS.setCharSpacing: tc = a[0]; break;
      case OPS.setWordSpacing: tw = a[0]; break;
      case OPS.setHScale: th = a[0] / 100; break;
      case OPS.setLeading: tl = a[0]; break;
      case OPS.setTextRise: rise = a[0]; break;
      case OPS.setFont: fs = a[1]; font = getFont(a[0]); break;
      case OPS.setTextMatrix: { const m = Array.from(a.length === 1 ? a[0] : a); tm = [...m]; tlm = [...m]; break; }
      case OPS.moveText: tlm = mul([1, 0, 0, 1, a[0], a[1]], tlm); tm = [...tlm]; break;
      case OPS.setLeadingMoveText: tl = -a[1]; tlm = mul([1, 0, 0, 1, a[0], a[1]], tlm); tm = [...tlm]; break;
      case OPS.nextLine: tlm = mul([1, 0, 0, 1, 0, -tl], tlm); tm = [...tlm]; break;
      case OPS.showText: case OPS.showSpacedText: case OPS.nextLineShowText: case OPS.nextLineSetSpacingShowText: {
        if (fn === OPS.nextLineShowText || fn === OPS.nextLineSetSpacingShowText) { tlm = mul([1, 0, 0, 1, 0, -tl], tlm); tm = [...tlm]; }
        const glyphs = a[0];
        const fm = font?.fontMatrix ?? [0.001, 0, 0, 0.001, 0, 0];
        const vertical = font?.vertical;
        for (const gl of glyphs) {
          if (typeof gl === "number") { tm = mul([1, 0, 0, 1, (-gl / 1000) * fs * th, 0], tm); continue; }
          const m = mul(tm, ctm);
          const x = m[4] + m[2] * rise, y = m[5] + m[3] * rise;
          const size = fs * Math.hypot(m[2], m[3]);
          const w0 = (gl.width ?? 0) * fm[0];
          const adv = (w0 * fs + tc + (gl.isSpace ? tw : 0)) * th;
          if (gl.unicode && gl.unicode.trim()) out.push({ c: gl.unicode, x, y, size, adv: adv * Math.hypot(m[0], m[1]) });
          if (!vertical) tm = mul([1, 0, 0, 1, adv, 0], tm);
        }
        break;
      }
    }
  }
  return out;
}

/** Text items and drawn primitives of one page, in PDF user space (y up). */
export async function pageGeometry(pdfjs, page) {
  const OPS = pdfjs.OPS;
  const [x0v, y0v, x1v, y1v] = page.view;
  const tc = await page.getTextContent();
  const text = [];
  for (const it of tc.items) {
    const s = it.str.trim();
    if (!s || Math.abs(it.transform[1]) > 0.01) continue;      // skip rotated text
    text.push({ s, x: it.transform[4], y: it.transform[5], w: it.width, h: it.height || Math.abs(it.transform[3]) });
  }
  const ol = await page.getOperatorList();
  let ctm = [1, 0, 0, 1, 0, 0], lw = 1;
  const stack = [];
  const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];
  const ap = (x, y) => [ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]];
  const STROKE = new Set([OPS.stroke, OPS.closeStroke, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke]);
  const FILL = new Set([OPS.fill, OPS.eoFill, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke]);
  const segs = [], shapes = [];
  for (let i = 0; i < ol.fnArray.length; i++) {
    const fn = ol.fnArray[i], a = ol.argsArray[i];
    if (fn === OPS.save) stack.push([ctm, lw]);
    else if (fn === OPS.restore) [ctm, lw] = stack.pop() ?? [ctm, lw];
    else if (fn === OPS.transform) ctm = mul(a, ctm);
    else if (fn === OPS.setLineWidth) lw = a[0];
    else if (fn === OPS.paintFormXObjectBegin) { stack.push([ctm, lw]); if (a[0]) ctm = mul(a[0], ctm); }
    else if (fn === OPS.paintFormXObjectEnd) [ctm, lw] = stack.pop() ?? [ctm, lw];
    else if (fn === OPS.constructPath) {
      const op = a[0], stroke = STROKE.has(op), fill = FILL.has(op);
      if (!stroke && !fill) continue;                         // clipping paths
      const w = lw * Math.hypot(ctm[0], ctm[1]);
      for (const d of a[1] ?? []) {
        if (!d) continue;
        let k = 0, cur = null, start = null, sub = 0, curves = 0;
        const pts = [];
        while (k < d.length) {
          const c = d[k++];
          if (c === 0) { cur = ap(d[k], d[k + 1]); start = cur; pts.push(cur); sub++; k += 2; }
          else if (c === 1) { const p = ap(d[k], d[k + 1]); if (cur && stroke) segs.push({ x1: cur[0], y1: cur[1], x2: p[0], y2: p[1], lw: w }); cur = p; pts.push(p); k += 2; }
          else if (c === 2) { cur = ap(d[k + 4], d[k + 5]); pts.push(cur); curves++; k += 6; }
          else if (c === 3) { cur = ap(d[k + 2], d[k + 3]); pts.push(cur); curves++; k += 4; }
          else if (c === 4) { if (cur && start && stroke) segs.push({ x1: cur[0], y1: cur[1], x2: start[0], y2: start[1], lw: w, close: true }); cur = start; }
          else break;
        }
        if (fill && pts.length) {
          let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
          for (const [x, y] of pts) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
          shapes.push({ x0: bx0, x1: bx1, y0: by0, y1: by1, n: pts.length, sub, curves, eo: op === OPS.eoFill || op === OPS.eoFillStroke, pts: pts.length <= 6 ? pts : null });
        }
      }
    }
  }
  return { w: x1v - x0v, h: y1v - y0v, text, segs, shapes, glyphs: pageGlyphs(OPS, page, ol) };
}

/** Horizontal rules: stroked horizontal segments or thin filled boxes. */
export function hLines(g) {
  const out = [];
  for (const s of g.segs) if (!s.close && Math.abs(s.y1 - s.y2) < 0.3 && Math.abs(s.x2 - s.x1) > 1.5) out.push({ y: (s.y1 + s.y2) / 2, x0: Math.min(s.x1, s.x2), x1: Math.max(s.x1, s.x2) });
  for (const f of g.shapes) if (f.y1 - f.y0 < 1.2 && f.x1 - f.x0 > 15 && f.n >= 4 && !f.curves) out.push({ y: (f.y0 + f.y1) / 2, x0: f.x0, x1: f.x1 });
  return out;
}

/** Vertical rules (bar lines, stems): stroked vertical segments or thin filled boxes. */
export function vLines(g) {
  const out = [];
  for (const s of g.segs) if (!s.close && Math.abs(s.x1 - s.x2) < 0.3 && Math.abs(s.y2 - s.y1) > 2.5) out.push({ x: (s.x1 + s.x2) / 2, y0: Math.min(s.y1, s.y2), y1: Math.max(s.y1, s.y2), lw: s.lw });
  for (const f of g.shapes) if (f.x1 - f.x0 < 1.8 && f.y1 - f.y0 > 2.5 && f.n >= 4 && f.n <= 6 && !f.curves) out.push({ x: (f.x0 + f.x1) / 2, y0: f.y0, y1: f.y1, lw: f.x1 - f.x0 });
  return out;
}

// ---------------------------------------------------------------- staves

const FRET_RE = /^(\(?)(\d{1,2}|[xX])(\)?)$|^<(\d{1,2})>$/;
const MAX_FRET = 36;   // the song model's limit; larger numbers are bar numbers or page furniture
const isFret = (s) => { const m = s.match(FRET_RE); return !!m && (/x/i.test(m[2] ?? "") || +(m[2] ?? m[4]) <= MAX_FRET); };

/** Splits text items into single fret tokens ("3 4" -> "3","4"), estimating each token's x. */
function fretTokens(text) {
  const out = [];
  for (const t of text) {
    const parts = t.s.split(/\s+/);
    if (parts.length === 1) { if (isFret(t.s)) out.push({ ...t, cx: t.x + t.w / 2 }); continue; }
    const per = t.w / Math.max(1, t.s.length);
    let at = 0;
    for (const p of t.s.split(/(\s+)/)) {
      if (p.trim() && isFret(p)) out.push({ ...t, s: p, x: t.x + at * per, w: p.length * per, cx: t.x + (at + p.length / 2) * per });
      at += p.length;
    }
  }
  return out;
}

/** Rows of horizontal line pieces (one row per height), then runs of evenly spaced rows. */
export function lineRuns(g) {
  const hs = hLines(g).sort((a, b) => b.y - a.y || a.x0 - b.x0);
  const rows = [];
  for (const h of hs) {
    if (h.x1 - h.x0 > 0.95 * g.w) continue;                 // page frames
    const r = rows.find((r) => Math.abs(r.y - h.y) < 0.35);
    if (r) { r.x0 = Math.min(r.x0, h.x0); r.x1 = Math.max(r.x1, h.x1); r.cover += h.x1 - h.x0; } else rows.push({ ...h, cover: h.x1 - h.x0 });
  }
  // Guitar Pro breaks TAB lines around the fret numbers: text centred on a row counts as covering it.
  for (const r of rows) {
    let tc = 0;
    for (const t of g.text) if (t.h < 14 && Math.abs(t.y + 0.34 * t.h - r.y) < 1.2 && t.x + t.w > r.x0 && t.x < r.x1) tc += t.w + 4;
    r.fill = Math.min(1, (r.cover + tc) / (r.x1 - r.x0));
  }
  rows.sort((a, b) => b.y - a.y);
  const out = [], used = new Set();
  for (let i = 0; i < rows.length; i++) {
    if (used.has(i) || rows[i].fill < 0.5 || rows[i].x1 - rows[i].x0 < 60) continue;
    const run = [i];
    for (let j = i + 1; j < rows.length && run.length < 12; j++) {
      const a = rows[i], b = rows[j], gap = rows[run.at(-1)].y - b.y;
      const ov = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      if (ov < 0.7 * Math.max(a.x1 - a.x0, b.x1 - b.x0) || b.fill < 0.5) continue;
      if (gap < 2.5) continue;
      if (gap > 16) break;
      const want = run.length > 1 ? rows[run[0]].y - rows[run[1]].y : null;
      if (want !== null && Math.abs(gap - want) > 0.5) break;
      run.push(j);
    }
    if (run.length >= 4) {
      run.forEach((k) => used.add(k));
      const r = run.map((k) => rows[k]);
      out.push({ lines: r.map((x) => x.y), x0: Math.min(...r.map((x) => x.x0)), x1: Math.max(...r.map((x) => x.x1)), gap: (r[0].y - r.at(-1).y) / (r.length - 1) });
    }
  }
  return out;
}

const lineOf = (st, t) => {          // index of the staff line a fret token is centred on, or -1
  const c = t.y + 0.34 * t.h;
  let best = -1, bd = Infinity;
  st.lines.forEach((y, i) => { const d = Math.abs(c - y); if (d < bd) { bd = d; best = i; } });
  return bd < 0.3 * st.gap ? best : -1;
};

/** TAB staves on a page: line runs with fret numbers on their lines; `strings` lines each. */
export function tabStaves(g, strings) {
  const toks = fretTokens(g.text);
  const out = [];
  for (const run of lineRuns(g)) {
    if (run.lines.length < strings) continue;
    const inX = toks.filter((t) => t.cx > run.x0 && t.cx < run.x1);
    let best = null;
    for (let k = 0; k + strings <= run.lines.length; k++) {
      const st = { lines: run.lines.slice(k, k + strings), x0: run.x0, x1: run.x1, gap: run.gap };
      const top = st.lines[0] + st.gap * 0.6, bot = st.lines.at(-1) - st.gap * 0.6;
      const inside = inX.filter((t) => t.y + 0.34 * t.h < top && t.y + 0.34 * t.h > bot);
      const on = inside.filter((t) => lineOf(st, t) >= 0).length;
      const score = on - 2 * (inside.length - on);
      if (on > 0 && on >= 0.7 * inside.length && (!best || score > best.score)) best = { ...st, score, on };
    }
    if (best) out.push(best);
  }
  return out;
}

/** How many strings the document's TAB has: the line count that best explains the fret numbers. */
export function guessStrings(pages) {
  let best = 6, bestOn = 0;
  for (const n of [6, 7, 4, 5, 8]) {
    let on = 0;
    for (const g of pages) for (const st of tabStaves(g, n)) on += st.on - (st.lines.length !== n ? 1000 : 0);
    if (on > bestOn * 1.15) { best = n; bestOn = on; }
  }
  return best;
}

// ---------------------------------------------------------------- page reading

/** Bar line x positions crossing a TAB staff. */
function barLines(g, st, vls, nota) {
  const top = st.lines[0], bot = st.lines.at(-1);
  const roof = nota ? nota.lines[0] + 1 : top + 2 * (top - bot);   // bar lines may run through the notation staff too
  const xs = vls.filter((v) => v.x > st.x0 - 2 && v.x < st.x1 + 2 && v.y0 <= bot + 0.8 && v.y1 >= top - 0.8 && v.y0 >= bot - 2 * st.gap && v.y1 <= roof).map((v) => v.x).sort((a, b) => a - b);
  const groups = [];
  for (const x of xs) { const gp = groups.at(-1); if (gp && x - gp.x1 < 4.5) gp.x1 = x; else groups.push({ x0: x, x1: x }); }
  return groups;
}

const tokenNote = (t) => {
  const m = t.s.match(FRET_RE);
  if (m[4] !== undefined) return { f: +m[4], tech: ["harmonic"] };
  if (/x/i.test(m[2])) return { f: 0, dead: true };
  return { f: +m[2], paren: m[1] === "(" };
};

/** Reads one page: TAB systems with their bars, note columns and rhythm marks. */
export function readPage(g, strings) {
  const vls = vLines(g);
  const runs = lineRuns(g);
  const tabs = tabStaves(g, strings).sort((a, b) => b.lines[0] - a.lines[0]);
  const toks = fretTokens(g.text);
  const systems = [];
  for (const st of tabs) {
    const top = st.lines[0], bot = st.lines.at(-1);
    // the notation staff of this system: the nearest 5-line run just above the TAB
    const above = runs.filter((r) => r.lines.length === 5 && r.lines.at(-1) > top && r.lines.at(-1) - top < 16 * st.gap && Math.min(r.x1, st.x1) - Math.max(r.x0, st.x0) > 0.7 * (st.x1 - st.x0));
    const nota = above.sort((a, b) => a.lines.at(-1) - b.lines.at(-1))[0] ?? null;
    if (nota && tabs.some((o) => o !== st && o.lines.at(-1) > top && o.lines.at(-1) < nota.lines.at(-1))) continue;
    const bars = barLines(g, st, vls, nota);
    const notes = [];
    for (const t of toks) {
      if (t.cx < st.x0 || t.cx > st.x1) continue;
      const li = lineOf(st, t);
      if (li < 0 || t.h > 1.6 * st.gap) continue;                // time signatures are big digits
      notes.push({ x: t.cx, s: li + 1, h: t.h, ...tokenNote(t) });
    }
    systems.push({ tab: st, nota, bars, notes });
  }
  return systems;
}

// ---------------------------------------------------------------- rhythm marks

// Music-font characters: Sibelius' Opus font (Sonata layout) and SMuFL fonts (Bravura, Petaluma, ...).
const G_HEAD = { "\u0153": 1, "\uE0A4": 1, "\uE0A9": 1, "\u02D9": 2, "\uE0A3": 2, "w": 4, "\uE0A2": 4 };   // value in quarters
const G_FLAG = { "j": 1, "J": 1, "\uE240": 1, "\uE241": 1, "r": 2, "R": 2, "\uE242": 2, "\uE243": 2, "\uE244": 3, "\uE245": 3 };
const G_REST = { "\u0152": 960, "\u2030": 480, "\u2248": 240, "\u00AE": 120, "\u00D3": 1920, "\uE4E4": 1920, "\uE4E5": 960, "\uE4E6": 480, "\uE4E7": 240, "\uE4E8": 120 };
const G_DOT = new Set(["\u2122", "\uE1E7"]);
const G_TUPLET = { "\uE883": 3, "\uE885": 5, "\uE886": 6 };

/** Rhythm marks of one system: events { x, dur, rest } from stems (notation or under the TAB), whole notes and rests. */
function stemsOf(g, sys, vls) {
  const st = sys.tab, top = st.lines[0], bot = st.lines.at(-1);
  const N = sys.nota, gN = N ? N.gap : st.gap;
  const barX = sys.bars.flatMap((b) => [b.x0, b.x1]);
  const isBar = (v) => barX.some((x) => Math.abs(x - v.x) < 1.2);
  const out = [];
  const band = N ? { lo: Math.max(top + 0.5, N.lines.at(-1) - 9 * gN), hi: N.lines[0] + 7 * gN } : { lo: bot - 8 * st.gap, hi: top + 8 * st.gap };
  const inBand = (y) => y > band.lo && y < band.hi;
  // beams: thin filled quadrilaterals
  const beams = [];
  for (const s of g.shapes) {
    if (!s.pts || s.n < 4 || s.curves || !inBand((s.y0 + s.y1) / 2)) continue;
    const w = s.x1 - s.x0;
    if (w < 0.9 * gN) continue;
    const xs = s.pts.map((p) => p[0]);
    const lx = Math.min(...xs), rx = Math.max(...xs);
    const L = s.pts.filter((p) => p[0] - lx < 0.4), R = s.pts.filter((p) => rx - p[0] < 0.4);
    if (L.length < 2 || R.length < 2) continue;
    const ly = L.map((p) => p[1]), ry = R.map((p) => p[1]);
    const th = (Math.max(...ly) - Math.min(...ly) + Math.max(...ry) - Math.min(...ry)) / 2;
    if (th < 0.25 * gN || th > 0.95 * gN) continue;
    const yl = (Math.max(...ly) + Math.min(...ly)) / 2, yr = (Math.max(...ry) + Math.min(...ry)) / 2;
    if (Math.abs(yr - yl) > 0.6 * w + 2) continue;
    beams.push({ x0: lx, x1: rx, yAt: (x) => yl + ((yr - yl) * (x - lx)) / Math.max(1e-6, rx - lx) });
  }
  // noteheads, flags and dots: drawn as paths (Guitar Pro) or as music-font glyphs
  const small = g.shapes.filter((s) => s.x1 - s.x0 < 3 * gN && s.y1 - s.y0 < 5 * gN && inBand((s.y0 + s.y1) / 2));
  const heads = small.filter((s) => { const w = s.x1 - s.x0, h = s.y1 - s.y0; return w > 0.95 * gN && w < 1.9 * gN && h > 0.65 * gN && h < 1.35 * gN && s.curves; })
    .map((s) => ({ x0: s.x0, x1: s.x1, y: (s.y0 + s.y1) / 2, q: s.sub >= 2 || s.eo ? 2 : 1, shape: s }));
  const music = (g.glyphs ?? []).filter((t) => inBand(t.y) && t.x > st.x0 - 2 && t.x < st.x1 + 2);
  for (const t of music) if (G_HEAD[t.c]) { const w = Math.min(t.adv || 1.3 * gN, 1.45 * gN); heads.push({ x0: t.x, x1: t.x + w, y: t.y, q: G_HEAD[t.c], glyph: true }); }
  const gFlags = music.filter((t) => G_FLAG[t.c]);
  const dots = small.filter((s) => { const w = s.x1 - s.x0, h = s.y1 - s.y0; return w < 0.6 * gN && h < 0.6 * gN && w > 0.15 * gN && Math.abs(w - h) < 0.25 * gN && s.curves; })
    .map((s) => ({ x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 }));
  for (const t of music) if (G_DOT.has(t.c)) dots.push({ x: t.x + 0.3 * gN, y: t.y });
  const dotsRightOf = (x1, y) => {         // a dotted chord has one dot per head: count dot columns, not dots
    const xs = dots.filter((d) => d.x > x1 + 0.1 && d.x < x1 + 2.2 * gN && Math.abs(d.y - y) < 0.75 * gN).map((d) => d.x).sort((a, b) => a - b);
    return xs.filter((x, i) => i === 0 || x - xs[i - 1] > 0.35 * gN).length;
  };
  // tuplet numbers: digits in the notation area, bigger than fingering, or SMuFL tuplet glyphs
  const tuplets = [];
  for (const t of g.text) if (/^[356]$/.test(t.s) && inBand(t.y) && t.h > 1.7 * gN && t.h < 3 * gN && t.x > st.x0 && t.x < st.x1) tuplets.push({ x: t.x + t.w / 2, y: t.y + t.h * 0.35, n: +t.s });
  for (const t of music) if (G_TUPLET[t.c]) tuplets.push({ x: t.x + (t.adv || 0) / 2, y: t.y, n: G_TUPLET[t.c] });

  const mark = (v, freeEnd, head) => {
    const yF = freeEnd === "top" ? v.y1 : v.y0;
    const myBeams = beams.filter((b) => v.x >= b.x0 - 0.8 && v.x <= b.x1 + 0.8 && (freeEnd === "top" ? b.yAt(v.x) < yF + 0.8 && b.yAt(v.x) > yF - 3 * gN : b.yAt(v.x) > yF - 0.8 && b.yAt(v.x) < yF + 3 * gN));
    const nb = myBeams.length;
    let nf = 0;
    if (!nb) {
      const gf = gFlags.filter((t) => Math.abs(t.x - v.x) < 1.2 && Math.abs(t.y - yF) < 2.2 * gN);
      if (gf.length) nf = Math.max(...gf.map((t) => G_FLAG[t.c]));
      else {
        const fl = small.filter((s) => s !== head?.shape && s.curves && s.x0 > v.x - 1.2 && s.x0 < v.x + 1 && s.x1 - s.x0 > 0.6 * gN && (freeEnd === "top" ? s.y1 > yF - 0.5 && s.y1 < yF + 1.5 : s.y0 < yF + 0.5 && s.y0 > yF - 1.5));
        if (fl.length) { const h = Math.max(...fl.map((s) => s.y1 - s.y0)); nf = h > 4.6 * gN ? 3 : h > 3.75 * gN ? 2 : 1; }
      }
    }
    let dur = PPQ / 2 ** (nb + nf);
    if (head && head.q === 2 && !nb && !nf) dur = 2 * PPQ;                    // hollow head: half note
    // dots right of the head (notation) or right of the stem foot (rhythm under the TAB)
    const nd = head ? dotsRightOf(head.x1, head.y) : dotsRightOf(v.x, yF);
    if (nd >= 2) dur *= 1.75; else if (nd === 1) dur *= 1.5;
    return { dur, beam: myBeams[0] ?? null, yF };
  };

  for (const v of vls) {
    if (v.lw > 1.3 || isBar(v)) continue;
    const len = v.y1 - v.y0;
    if (N) {
      if (v.y0 < band.lo || v.y1 > band.hi || len < 1.8 * gN || len > 16 * gN) continue;
      // which end has the notehead? (up stem: head left of the stem at its foot; down stem: head right of it at its top)
      const near = (y, up) => heads.filter((h) => Math.abs(h.y - y) < 0.8 * gN && (up ? Math.abs(h.x1 - v.x) < 0.9 || (h.glyph && v.x - h.x0 > 0.9 * gN && v.x - h.x0 < 1.6 * gN) : Math.abs(h.x0 - v.x) < 0.9));
      const hb = near(v.y0, true), ht = near(v.y1, false);
      let up;
      if (hb.length && !ht.length) up = true; else if (ht.length && !hb.length) up = false;
      else continue;
      const head = (up ? hb : ht)[0];
      const m = mark(v, up ? "top" : "bottom", head);
      out.push({ x: (head.x0 + head.x1) / 2, y: head.y, dur: m.dur, up, beam: m.beam, yF: m.yF });
    } else {
      // rhythm drawn with the TAB: stems hanging below it (Guitar Pro) or standing above it (Sibelius)
      if (len < 1.2 * st.gap) continue;
      let free;
      if (v.y1 >= bot - 0.8 * st.gap && v.y1 <= top && v.y0 < bot - st.gap) free = "bottom";
      else if (v.y0 <= top + 0.8 * st.gap && v.y0 >= bot && v.y1 > top + st.gap) free = "top";
      else continue;
      const m = mark(v, free, null);
      out.push({ x: v.x, dur: m.dur, up: free === "top", beam: m.beam, yF: m.yF });
    }
  }
  // whole notes (no stem) and rests
  const mid = ((N ?? st).lines[0] + (N ?? st).lines.at(-1)) / 2;
  for (const h of heads) if (h.q === 4) out.push({ x: (h.x0 + h.x1) / 2, y: h.y, up: h.y > mid, dur: 4 * PPQ * (dotsRightOf(h.x1, h.y) ? 1.5 : 1) });
  for (const t of music) if (G_REST[t.c]) out.push({ x: t.x + (t.adv || gN) / 2, dur: G_REST[t.c] * (dotsRightOf(t.x + (t.adv || gN), t.y) ? 1.5 : 1), rest: true, y: t.y, up: t.y > mid });
  // tuplets: the stems sharing a beam under/over the number, or the nearest stems
  for (const tp of tuplets) {
    const beamed = out.filter((e) => e.beam && tp.x >= e.beam.x0 - 1 && tp.x <= e.beam.x1 + 1 && Math.abs(e.beam.yAt(tp.x) - tp.y) < 4 * gN);
    const group = beamed.length >= 2 ? beamed : out.filter((e) => !e.rest && Math.abs(e.x - tp.x) < 2.5 * gN * (tp.n === 3 ? 2 : 3) && (e.yF == null || Math.abs(e.yF - tp.y) < 5 * gN));
    const f = tp.n === 3 || tp.n === 6 ? 2 / 3 : 4 / 5;
    for (const e of group) if (!e.tuplet) { e.dur = Math.round(e.dur * f); e.tuplet = tp.n; }
  }
  return out;
}

/** Printed time signatures where they are text (music-font digits on a staff): [{ x, num, den, len }]. */
function timeSigs(g, sys) {
  const out = [];
  for (const S of [sys.nota, sys.tab]) {
    if (!S) continue;
    const gp = S.gap, minSize = S === sys.tab ? 2.2 * gp : 3.2 * gp;
    const digit = (t) => { const c = t.c.codePointAt(0); return c >= 0xE080 && c <= 0xE089 ? c - 0xE080 : /^[0-9]$/.test(t.c) && t.size > minSize ? +t.c : null; };
    const ds = (g.glyphs ?? []).filter((t) => digit(t) != null && t.x > S.x0 - 2 && t.x < S.x1 + 2 && t.y <= S.lines[0] + 0.5 && t.y >= S.lines.at(-1) - 0.5);
    for (const up of ds) {
      const lo = ds.filter((t) => up.y - t.y > 1.2 * gp && up.y - t.y < 2.6 * gp && Math.abs(t.x - up.x) < 1.5 * gp);
      if (!lo.length || ds.some((t) => t.y - up.y > 1.2 * gp && t.y - up.y < 2.6 * gp && Math.abs(t.x - up.x) < 1.5 * gp)) continue;
      const row = (y, x) => ds.filter((t) => Math.abs(t.y - y) < 0.3 && Math.abs(t.x - x) < 2.2 * gp).sort((a, b) => a.x - b.x).map(digit).join("");
      const num = +row(up.y, up.x), den = +row(lo[0].y, lo[0].x);
      if (!num || num > 32 || ![1, 2, 4, 8, 16].includes(den) || out.some((o) => Math.abs(o.x - up.x) < 3 * gp)) continue;
      out.push({ x: up.x, num, den, len: (num * 4 * PPQ) / den });
    }
  }
  return out.sort((a, b) => a.x - b.x);
}

// ---------------------------------------------------------------- timing

// durations in ticks (960 per quarter) and how likely each is before any evidence
const PRIOR = { 120: 2, 160: 2.5, 240: 0, 320: 1.5, 360: 1.5, 480: 0, 640: 1.2, 720: 0.4, 960: 0, 1280: 2, 1440: 0.4, 1920: 0.2, 2560: 3, 2880: 0.6, 3840: 0.5, 5760: 2, 7680: 2 };
const DURS = Object.keys(PRIOR).map(Number);

/**
 * Onset durations for a bar's columns (time to the next column; the last runs to the bar end).
 * ev[i]: the shortest stem duration at column i (or null); gaps[i]: x distance to the next column.
 * Exact sum `len`; returns null if impossible.
 */
export function fitBar(ev, gaps, len, model, hasMarks) {
  const k = ev.length, U = 40, T = Math.round(len / U);
  if (!k) return [];
  const cost = (i, d) => {
    let c = PRIOR[d];
    const e = ev[i];
    if (e != null) {
      if (d === e) c += 0;
      else if (Math.abs(d - (e * 2) / 3) < 1) c += 1.2;       // triplet
      else if (d < e) c += 2.2;                                // another voice moves first
      else c += 2.6;                                           // a rest follows
    } else if (hasMarks) c += d >= 1920 ? 0 : 1.5;              // no stem in a score that has stems: long note
    if (model && gaps[i] != null) {
      const want = model.a + model.b * Math.log2(d / 960);
      const z = (gaps[i] - want) / model.s;
      c += Math.min(9, z * z) * (i === k - 1 ? 0.35 : 1);
    }
    return c;
  };
  // dp over (column, ticks used) with back-pointers
  if (k > 64 || T > 400) return null;
  const INF = 1e18;
  let cur = new Float64Array(T + 1).fill(INF);
  cur[0] = 0;
  const back = [];
  for (let i = 0; i < k; i++) {
    const nx = new Float64Array(T + 1).fill(INF), bp = new Int32Array(T + 1).fill(-1);
    const cs = DURS.map((d) => cost(i, d));
    for (let t = 0; t <= T; t++) {
      if (cur[t] >= INF) continue;
      for (let j = 0; j < DURS.length; j++) {
        const t2 = t + DURS[j] / U;
        if (t2 > T || (i === k - 1 && t2 !== T)) continue;
        const c = cur[t] + cs[j];
        if (c < nx[t2]) { nx[t2] = c; bp[t2] = j; }
      }
    }
    back.push(bp);
    cur = nx;
  }
  if (cur[T] >= INF) return null;
  const path = [];
  for (let i = k - 1, t = T; i >= 0; i--) { const d = DURS[back[i][t]]; path.unshift(d); t -= d / U; }
  return path;
}

/**
 * Onsets from two voices read separately (stems up / stems down, rests by height), for bars where
 * the voices are offset sideways or overlap. Each voice must fill the bar; null if they do not.
 */
function voiceTimes(b, len) {
  const evs = b.evs.filter((e) => e.up !== undefined);
  const voices = [evs.filter((e) => e.up), evs.filter((e) => !e.up)].filter((v) => v.length).map((v) => {
    v.sort((p, q) => p.x - q.x);
    const merged = [];
    for (const e of v) { const m = merged.at(-1); if (m && Math.abs(m.x - e.x) < 0.5 * b.tol) m.dur = Math.min(m.dur, e.dur); else merged.push({ ...e }); }
    return merged;
  });
  if (!voices.length) return null;
  const total = (v) => v.reduce((a, e) => a + e.dur, 0);
  const full = voices.filter((v) => total(v) === len);
  if (!full.length) return null;
  const ref = full[0];
  { let t = 0; for (const e of ref) { e.t = t; t += e.dur; } }
  const tl = [...ref];
  for (const v of voices) {
    if (v === ref) continue;
    if (total(v) === len) { let t = 0; for (const e of v) { e.t = t; t += e.dur; } tl.push(...v); continue; }
    if (total(v) > len) return null;
    // a voice with hidden rests (Guitar Pro hides them): anchor it on the full voice
    const anchors = [...ref, { x: b.hi, t: len }];
    let end = 0, lastX = b.lo;
    for (const e of v) {
      const same = ref.find((r) => Math.abs(r.x - e.x) < b.tol);
      let t;
      if (same) t = same.t;
      else {
        const between = anchors.filter((r) => r.x > lastX + 0.5 * b.tol && r.x < e.x && r.t >= end);
        if (!between.length) t = end;
        else {
          const A = between.at(-1), B = anchors.find((r) => r.x > e.x) ?? { x: b.hi, t: len };
          t = A.t + Math.round(((e.x - A.x) / Math.max(1, B.x - A.x)) * (B.t - A.t) / 240) * 240;
        }
      }
      if (t < end || t + e.dur > len) return null;
      e.t = t; end = t + e.dur; lastX = e.x;
    }
    tl.push(...v);
  }
  const at = [];
  for (const c of b.cols) {
    let best = null;
    for (const e of tl) { const d = Math.abs(e.x - c.x); if (d < b.tol * 1.2 && (!best || d < best.d)) best = { d, t: e.t }; }
    if (!best) { if (c.notes.length) return null; at.push(0); continue; }
    at.push(best.t);
  }
  return at;
}

/** Least-squares spacing model gap = a + b*log2(dur/480) from (gap, dur) samples. */
function fitSpacing(samples) {
  if (samples.length < 6) return null;
  let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const [gp, d] of samples) { const x = Math.log2(d / 960); n++; sx += x; sy += gp; sxx += x * x; sxy += x * gp; }
  const den = n * sxx - sx * sx;
  if (Math.abs(den) < 1e-6) return null;
  const b = (n * sxy - sx * sy) / den, a = (sy - b * sx) / n;
  if (!(b > 0.5)) return null;
  let r = 0;
  for (const [gp, d] of samples) r += (gp - (a + b * Math.log2(d / 960))) ** 2;
  return { a, b, s: Math.max(0.3 * b, Math.sqrt(r / n), 1.2) };
}

// ---------------------------------------------------------------- text

function tuningFrom(pages, strings, warnings) {
  const g = pages[0];
  const tuning = strings === 6 ? [...STD] : strings === 7 ? [35, ...STD] : strings === 4 ? [28, 33, 38, 43] : [...STD].slice(0, strings);
  const all = g.text.map((t) => t.s).join(" ");
  // a column of string names left of the first TAB staff (Sibelius): E B G D A E, top string first
  const st = tabStaves(g, strings)[0];
  if (st) {
    const names = st.lines.map((y) => g.text.find((t) => /^[A-G][#b♯♭]?$/.test(t.s) && t.x < st.x0 + 40 && Math.abs(t.y + 0.34 * t.h - y) < 0.35 * st.gap));
    if (names.every(Boolean)) {
      const pcs = names.map((t) => (NOTE[t.s[0]] + (/[#♯]/.test(t.s) ? 1 : /[b♭]/.test(t.s) ? -1 : 0) + 12) % 12).reverse();
      return pcs.map((pc, i) => nearest(tuning[i], pc));
    }
  }
  // "6 = D" style lists (Guitar Pro prints the circled string number as a drawing)
  const eq = g.text.filter((t) => /^(\d\s*)?=\s*[A-G][#b♯♭]?$/.test(t.s)).map((t) => ({ t, m: t.s.match(/^(?:(\d)\s*)?=\s*([A-G])([#b♯♭]?)$/) }));
  const sixC = /6th String = ([A-G])/i.exec(all);
  if (eq.length && eq.length <= strings) {
    const free = new Set(tuning.map((_, i) => i));
    for (const { m } of eq) {
      const pc = (NOTE[m[2]] + (/[#♯]/.test(m[3]) ? 1 : /[b♭]/.test(m[3]) ? -1 : 0) + 12) % 12;
      let idx;
      if (m[1]) idx = strings - +m[1];
      else {
        // the string this most plausibly retunes: smallest move, downward preferred, lower strings first
        let best = Infinity;
        for (const i of free) {
          if (tuning[i] % 12 === pc) continue;
          const to = nearest(tuning[i], pc), mv = Math.abs(to - tuning[i]) + (to > tuning[i] ? 0.5 : 0) + i * 0.1;
          if (mv < best) { best = mv; idx = i; }
        }
      }
      if (idx == null || idx < 0 || idx >= strings) continue;
      free.delete(idx);
      tuning[idx] = nearest(tuning[idx], pc);
    }
    warnings.push(`Tuning read as ${tuning.map(noteName).join(" ")} - check it.`);
    return tuning;
  }
  if (sixC) tuning[0] = nearest(tuning[0], NOTE[sixC[1]]);
  if (/drop(ped)?\s*d/i.test(all) && strings === 6) tuning[0] = 38;
  return tuning;
}
const nearest = (from, pc) => { let best = from; for (let m = from - 6; m <= from + 6; m++) if ((m % 12 + 12) % 12 === pc && Math.abs(m - from) < Math.abs(best - from) + (best % 12 === pc ? 0 : 99)) best = m; return best; };
const noteName = (m) => ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][m % 12];

function tempoFrom(g) {
  for (const t of g.text) {
    const m = t.s.match(/(?:^|[^\d])=\s*(\d{2,3})\s*$/);
    if (m) { const bpm = +m[1]; if (bpm >= 20 && bpm <= 400) return /q\.\s*=|\.\s*=/.test(t.s) ? Math.round(bpm * 1.5) : bpm; }
  }
  return null;
}

function titleFrom(g, fileName) {
  const top = g.text.filter((t) => t.y > g.h * 0.75 && !/^\d+$/.test(t.s));
  if (!top.length) return fileName.replace(/\.pdf$/i, "");
  const hMax = Math.max(...top.map((t) => t.h));
  const big = top.filter((t) => t.h > hMax * 0.9).sort((a, b) => b.y - a.y || a.x - b.x);
  const line = big.filter((t) => Math.abs(t.y - big[0].y) < 2).map((t) => t.s).join(" ").trim();
  return line.length >= 2 && hMax >= 12 ? line : fileName.replace(/\.pdf$/i, "");
}

// ---------------------------------------------------------------- song

/**
 * Reads a TAB PDF (its bytes) into a gne-song: { song, warnings, stats }.
 * Throws if the PDF has no TAB staff with fret numbers (notation only, or a scan).
 */
export async function readPdfTab(data, fileName = "tab.pdf", pdfjs = null) {
  pdfjs ??= await loadPdfJs();
  const task = pdfjs.getDocument({ data: data instanceof Uint8Array ? data : new Uint8Array(data), isEvalSupported: false, disableFontFace: true, useWorkerFetch: false, verbosity: 0 });
  try {
    const doc = await task.promise;
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) pages.push(await pageGeometry(pdfjs, await doc.getPage(p)));
    return songFromPages(pages, fileName);
  } finally {
    await task.destroy();
  }
}

/** The song from page geometry (pageGeometry() per page, or hand-made in tests). */
export function songFromPages(pages, fileName = "tab.pdf") {
  const warnings = [];
  const strings = guessStrings(pages);
  const found = pages.flatMap((g, pi) => readPage(g, strings).map((sys) => ({ ...sys, page: pi })));
  // A document's TAB staves share one line spacing. A notation staff plus a ledger line can pass for a TAB
  // when bar numbers sit on the ledger line; its spacing is the notation staff's, so it is dropped here.
  const weight = (gap) => found.filter((s) => Math.abs(s.tab.gap / gap - 1) < 0.05).reduce((w, s) => w + s.notes.length, 0);
  const mainGap = found.reduce((best, s) => (best === null || weight(s.tab.gap) > weight(best) ? s.tab.gap : best), null);
  const systems = found.filter((s) => Math.abs(s.tab.gap / mainGap - 1) <= 0.15);
  const vlsOf = pages.map((g) => vLines(g));
  for (const sys of systems) { const g = pages[sys.page]; sys.stems = stemsOf(g, sys, vlsOf[sys.page]); sys.sigs = timeSigs(g, sys); }
  if (!systems.length || !systems.some((s) => s.notes.length)) throw new Error("No guitar TAB found in this PDF (only notation, or a scanned image?).");
  const hasMarks = systems.some((s) => s.stems.length > 0);

  // bars: spans between bar lines, each with its note columns and their rhythm evidence
  const bars = [];
  let pendingSig;
  for (const sys of systems) {
    const st = sys.tab;
    const xs = sys.bars.map((b) => b.x1);
    if (!xs.length || xs[0] - st.x0 > 12) xs.unshift(st.x0);
    if (st.x1 - xs.at(-1) > 12) xs.push(st.x1);
    const tol = sys.nota ? 0.9 * sys.nota.gap : 2.2;
    for (let i = 0; i + 1 < xs.length; i++) {
      const lo = xs[i], closed = sys.bars.find((b) => b.x1 === xs[i + 1]), hi = closed?.x0 ?? xs[i + 1];
      const ns = sys.notes.filter((n) => n.x > lo && n.x < hi).sort((a, b) => a.x - b.x);
      const cols = [];
      for (const n of ns) { const c = cols.at(-1); if (c && n.x - c.x < 2.6) { c.notes.push(n); c.x = (c.x * (c.notes.length - 1) + n.x) / c.notes.length; } else cols.push({ x: n.x, notes: [n] }); }
      const evs = sys.stems.filter((e) => e.x > lo && e.x < hi);
      for (const c of cols) {
        const near = evs.filter((e) => Math.abs(e.x - c.x) < tol);
        near.forEach((e) => (e.used = true));
        c.ev = near.length ? Math.min(...near.map((e) => e.dur)) : null;
      }
      // a rest, or a tied note the TAB leaves out, where no TAB note starts: a column without notes
      for (const e of evs) if (!e.used && !cols.some((c) => Math.abs(c.x - e.x) < 1.6 * tol)) { e.used = true; cols.push({ x: e.x, notes: [], ev: e.dur, rest: e.rest }); }
      cols.sort((a, b) => a.x - b.x);
      const sig = sys.sigs.find((t) => t.x > lo - 3 && t.x < hi && !cols.some((c) => c.x < t.x));
      // an empty stretch before the first bar line or after the last one (clef, key or time change) is not a bar
      const edge = (i === 0 && lo === st.x0) || (i + 2 === xs.length && !closed);
      if (!cols.length && (edge || hi - lo < 25)) { if (sig) pendingSig = sig; continue; }
      bars.push({ sys, lo, hi, cols, evs, tol, empty: !cols.some((c) => c.notes.length), sig: sig ?? pendingSig });
      pendingSig = undefined;
    }
  }
  const real = bars;

  // bar lengths: the evidence sum where every column has a stem
  const sums = real.map((b) => (b.cols.length && b.cols.every((c) => c.ev != null) ? b.cols.reduce((a, c) => a + c.ev, 0) : null));
  const tally = {};
  sums.forEach((s, i) => { if (s && i > 0 && i < real.length - 1 && s % 960 === 0 && s >= 2 * PPQ && s <= 6 * PPQ) tally[s] = (tally[s] || 0) + 1; });
  const common = +Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] || 4 * PPQ;
  const printedSigs = real.some((b) => b.sig);

  // the meter of every bar: printed time signatures where the PDF has them as text, else inferred
  const meters = [];
  let meter = real.find((b) => b.sig)?.sig.len ?? null;
  if (!meter) for (let i = 0; i + 1 < real.length; i++) if (sums[i] && sums[i] % 480 === 0 && sums[i] >= 1.5 * PPQ && sums[i] <= 6 * PPQ && sums[i] === sums.slice(i + 1).find((x) => x)) { meter = sums[i]; break; }
  meter ??= common;
  real.forEach((b, i) => {
    if (b.sig) meter = b.sig.len;
    else if (!printedSigs) {
      const s = sums[i];
      const ok = (x) => x && x % 480 === 0 && x >= 1.5 * PPQ && x <= 6 * PPQ;
      const agree = [sums[i - 1], sums[i + 1], sums[i + 2]].filter((x) => x === s).length;
      if (ok(s) && s !== meter && i > 0 && i < real.length - 1 && (agree >= 2 || (s % 960 === 0 && agree >= 1))) meter = s;
    }
    meters.push(meter);
  });

  // spacing model from bars whose stems add up to their meter
  const samples = [];
  real.forEach((b, i) => {
    if (sums[i] !== meters[i]) return;
    b.cols.forEach((c, j) => { if (j + 1 < b.cols.length) samples.push([b.cols[j + 1].x - c.x, c.ev]); });
  });
  const model = fitSpacing(samples);

  let estimated = 0, exact = 0, tick = 0;
  const measures = [], beats = [];
  const lastFret = {};
  real.forEach((b, i) => {
    let len = meters[i];
    const s = sums[i];
    if (s && s < len && (i === 0 || i === real.length - 1)) len = s;       // pickup / short last bar
    // onset of every note column within the bar
    let at = null;
    if (s === len) { at = []; let t = 0; for (const c of b.cols) { at.push(t); t += c.ev; } exact++; }
    else if ((at = voiceTimes(b, len))) exact++;
    else if (b.cols.length) {
      const gaps = b.cols.map((c, j) => (j + 1 < b.cols.length ? b.cols[j + 1].x - c.x : b.hi - c.x));
      const durs = fitBar(b.cols.map((c) => c.ev), gaps, len, model, hasMarks) ?? b.cols.map(() => Math.floor(len / b.cols.length / 40) * 40);
      at = []; let t = 0; for (const d of durs) { at.push(t); t += d; }
      estimated++;
    }
    // the signature is the meter's (a pickup or short last bar is shorter than its signature)
    const m = meters[i], sg = b.sig ?? real.slice(0, i).reverse().find((x) => x.sig)?.sig;
    measures.push(sg && sg.len === m ? { tick, num: sg.num, den: sg.den } : { tick, num: m % 960 === 0 ? m / 960 : Math.ceil(m / 480), den: m % 960 === 0 ? 4 : 8 });
    const order = b.cols.map((c, j) => ({ c, t: at[j] })).filter((o) => o.c.notes.length).sort((p, q) => p.t - q.t || p.c.x - q.c.x);
    order.forEach((o, j) => {
      const next = order.slice(j + 1).find((p) => p.t > o.t);
      const notes = [];
      for (const n of o.c.notes) {
        const nt = { s: n.s, f: n.f, midi: 0 };
        if (n.dead) nt.tech = ["dead"];
        if (n.tech) nt.tech = n.tech;
        if (n.paren) { if (lastFret[n.s] === n.f) nt.tie = true; else nt.tech = [...(nt.tech ?? []), "ghost"]; }
        lastFret[n.s] = n.f;
        if (!notes.some((p) => p.s === nt.s)) notes.push(nt);
      }
      const prev = beats.at(-1);
      if (prev && prev.tick === tick + o.t) { for (const n of notes) if (!prev.notes.some((p) => p.s === n.s)) prev.notes.push(n); return; }
      beats.push({ tick: tick + o.t, dur: (next ? next.t : len) - o.t, notes });
    });
    tick += len;
  });
  const tuning = tuningFrom(pages, strings, warnings);
  const bpm = tempoFrom(pages[0]);
  if (!bpm) warnings.push("No tempo found - set to 100 bpm.");
  if (estimated) warnings.push(`Rhythm in ${estimated} of ${real.length} bars was estimated from note spacing - check it while playing.`);
  if (!hasMarks) warnings.push("This PDF has no rhythm marks (stems) - all rhythm comes from note spacing.");
  const song = {
    format: "gne-song", version: 1, ppq: PPQ,
    title: titleFrom(pages[0], fileName), artist: "", album: "",
    source: { file: fileName, format: "pdf", importedAt: new Date().toISOString() },
    tempos: [{ tick: 0, bpm: bpm ?? 100 }],
    measures,
    tracks: [{ name: "Guitar", tuning, capo: 0, beats }],
  };
  return { song, warnings, stats: { strings, systems: systems.length, bars: real.length, exact, estimated, notes: beats.reduce((a, b) => a + b.notes.length, 0), model } };
}
