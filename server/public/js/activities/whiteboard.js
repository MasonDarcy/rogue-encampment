import { h, add, toast } from '../util.js';
import { icon } from '../icons.js';
import { uploadFile } from '../api.js';
import { state, call, sortedChannels } from '../state.js';
import { openModal, confirmDialog } from '../ui.js';
import { recognize, rdp } from './shapes.js';

/**
 * A live, shared whiteboard on an infinite canvas.
 *
 * Every drawing is an "item" (stroke, line, arrow, rect, ellipse, poly, text, image) stored in
 * world coordinates. Finished items go to the server as operations, so everyone (and anyone who
 * opens the board later) sees the same thing. While you draw, the half-finished item and your
 * cursor travel as throwaway "ephemeral" messages, so friends watch it appear stroke by stroke.
 *
 * The pen is "smart": it smooths the line, fakes pen pressure from speed for a mouse, and when
 * you hold still at the end of a stroke (or finish a big confident shape with Smart shapes on)
 * it snaps your scribble into a clean line, circle, rectangle or triangle. Ctrl+Z after a snap
 * gives you the original scribble back.
 */

const COLORS = ['#1e1e1e', '#e03131', '#f08c00', '#fab005', '#2f9e44', '#1971c2', '#7048e8', '#c2255c', '#868e96'];
const SIZES = { pen: [2, 4, 8, 16], highlighter: [12, 20, 32, 48], shape: [2, 4, 7, 12], text: [18, 28, 44, 72] };
const TOOLS = [
  { id: 'select', icon: 'wbSelect', key: 'v', label: 'Select' },
  { id: 'hand', icon: 'wbHand', key: 'h', label: 'Pan' },
  { sep: true },
  { id: 'pen', icon: 'wbPen', key: 'p', label: 'Pen' },
  { id: 'highlighter', icon: 'wbMarker', key: 'm', label: 'Highlighter' },
  { id: 'eraser', icon: 'wbEraser', key: 'e', label: 'Eraser' },
  { sep: true },
  { id: 'line', icon: 'wbLine', key: 'l', label: 'Line' },
  { id: 'arrow', icon: 'wbArrow', key: 'a', label: 'Arrow' },
  { id: 'rect', icon: 'wbRect', key: 'r', label: 'Rectangle' },
  { id: 'ellipse', icon: 'wbEllipse', key: 'o', label: 'Ellipse' },
  { id: 'text', icon: 'wbText', key: 't', label: 'Text' },
  { sep: true },
  { id: 'laser', icon: 'wbLaser', key: 'k', label: 'Laser pointer' },
];
const STYLE_GROUP = { pen: 'pen', highlighter: 'highlighter', line: 'shape', arrow: 'shape', rect: 'shape', ellipse: 'shape', text: 'text' };
const PAPER_FONT = '500 {px}px "Segoe UI", system-ui, sans-serif';
const CHALK_FONT = '400 {px}px "Segoe Print", "Comic Sans MS", "Chalkboard SE", cursive';
const PAPER_BG = '#f7f7f5';
const CHALK_BG = '#1f2b26';

/*
 * Themes are a viewing preference: items keep the colours they were drawn with, and the
 * chalkboard maps them to chalk at draw time. So friends can each pick a theme and see the
 * same drawing, and old boards look right in both.
 */
let theme = localStorage.getItem('campfire.wb.theme') || 'chalk';
let FONT = theme === 'chalk' ? CHALK_FONT : PAPER_FONT;
const bgColor = () => (theme === 'chalk' ? CHALK_BG : PAPER_BG);
const CHALK_MAP = {
  '#1e1e1e': '#f2f1ea', '#e03131': '#ff8f8f', '#f08c00': '#ffbb73', '#fab005': '#ffe58a', '#2f9e44': '#a3e6a3',
  '#1971c2': '#90cbff', '#7048e8': '#c7b6ff', '#c2255c': '#ffa3c6', '#868e96': '#bcc2c8',
};
const chalkCache = new Map();
function ink(c) {
  if (theme !== 'chalk' || typeof c !== 'string') return c;
  const k = c.toLowerCase();
  if (CHALK_MAP[k]) return CHALK_MAP[k];
  let v = chalkCache.get(k);
  if (v) return v;
  const m = /^#([\da-f]{6})$/i.exec(k);
  if (!m) return c;
  // Any other colour: lift it towards white, more so the darker it is, so it reads on slate.
  const n = parseInt(m[1], 16);
  const rgb = [n >> 16, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  const t = lum < 0.25 ? 0.75 : lum < 0.5 ? 0.45 : 0.2;
  v = `#${rgb.map((x) => Math.round(x + (255 - x) * t).toString(16).padStart(2, '0')).join('')}`;
  chalkCache.set(k, v);
  return v;
}

/** Chalk grain: speckles punched out of strokes (destination-out). */
const grainCanvas = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const x = c.getContext('2d');
  const d = x.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const r = Math.random();
    d.data[i + 3] = r < 0.22 ? 150 + Math.random() * 105 : r < 0.5 ? Math.random() * 70 : 0;
  }
  x.putImageData(d, 0, 0);
  return c;
})();
/** The slate itself: faint eraser smudges and chalk dust. */
const slateCanvas = (() => {
  const S = 640;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const px = Math.random() * S, py = Math.random() * S, r = 60 + Math.random() * 170;
    const a = 0.012 + Math.random() * 0.022;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
      gr.addColorStop(0, `rgba(255,255,255,${a})`);
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr;
      x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2);
    }
  }
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = `rgba(255,255,255,${Math.random() * 0.07})`;
    x.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random(), 1 + Math.random());
  }
  return c;
})();
const SEL = '#4c6ef5';
const MAX_PUT_BYTES = 600_000;

const userColor = (id) => `hsl(${(id * 137.5) % 360} 70% 45%)`;
const r1 = (v) => Math.round(v * 10) / 10;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

const textCtx = document.createElement('canvas').getContext('2d');
function measureText(it) {
  textCtx.font = FONT.replace('{px}', it.fontSize);
  const lines = (it.text || ' ').split('\n');
  return { w: Math.max(...lines.map((l) => textCtx.measureText(l || ' ').width)), h: lines.length * it.fontSize * 1.25 };
}

let bboxCache = new WeakMap();
function bbox(it) {
  let b = bboxCache.get(it);
  if (b) return b;
  if (it.points) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const [x, y] of it.points) { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
    const pad = (it.size ?? 2) / 2 + (it.type === 'arrow' ? (it.size ?? 2) * 3 + 8 : 0);
    b = { x: x1 - pad, y: y1 - pad, w: x2 - x1 + pad * 2, h: y2 - y1 + pad * 2 };
  } else if (it.type === 'text') {
    const m = measureText(it);
    b = { x: it.x, y: it.y, w: m.w, h: m.h };
  } else {
    const pad = it.type === 'image' ? 0 : (it.size ?? 2) / 2;
    b = { x: it.x - pad, y: it.y - pad, w: it.w + pad * 2, h: it.h + pad * 2 };
  }
  bboxCache.set(it, b);
  return b;
}
const unionBox = (boxes) => {
  if (!boxes.length) return null;
  const x1 = Math.min(...boxes.map((b) => b.x)), y1 = Math.min(...boxes.map((b) => b.y));
  const x2 = Math.max(...boxes.map((b) => b.x + b.w)), y2 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
};
const boxesTouch = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Is world point p on this item (within tol)? */
function hit(it, p, tol) {
  const b = bbox(it);
  if (p[0] < b.x - tol || p[0] > b.x + b.w + tol || p[1] < b.y - tol || p[1] > b.y + b.h + tol) return false;
  const half = (it.size ?? 2) / 2 + tol;
  switch (it.type) {
    case 'stroke': case 'line': case 'arrow': {
      const pts = it.points;
      if (pts.length === 1) return dist(p, pts[0]) <= half;
      for (let i = 1; i < pts.length; i++) if (segDist(p, pts[i - 1], pts[i]) <= half) return true;
      return false;
    }
    case 'poly': {
      const pts = it.points;
      if (it.fill && it.fill !== 'none' && pointInPoly(p, pts)) return true;
      for (let i = 0; i < pts.length; i++) if (segDist(p, pts[i], pts[(i + 1) % pts.length]) <= half) return true;
      return false;
    }
    case 'rect': {
      const inside = p[0] >= it.x && p[0] <= it.x + it.w && p[1] >= it.y && p[1] <= it.y + it.h;
      if (it.fill && it.fill !== 'none') return inside || nearRect(it, p, half);
      return nearRect(it, p, half);
    }
    case 'ellipse': {
      const rx = it.w / 2, ry = it.h / 2;
      const nx = (p[0] - it.x - rx) / Math.max(rx, 1), ny = (p[1] - it.y - ry) / Math.max(ry, 1);
      const r = Math.hypot(nx, ny);
      if (it.fill && it.fill !== 'none' && r <= 1) return true;
      return Math.abs(r - 1) * Math.min(rx, ry) <= half;
    }
    default: return true; // text, image: the box is the thing
  }
}
function nearRect(it, p, tol) {
  const c = [[it.x, it.y], [it.x + it.w, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]];
  for (let i = 0; i < 4; i++) if (segDist(p, c[i], c[(i + 1) % 4]) <= tol) return true;
  return false;
}
function pointInPoly(p, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Apply a move/scale to an item, returning a new item. */
function transformItem(it, { dx = 0, dy = 0, s = 1, ax = 0, ay = 0 }) {
  const fx = (x) => r1(ax + (x - ax) * s + dx);
  const fy = (y) => r1(ay + (y - ay) * s + dy);
  const out = { ...it };
  if (it.points) out.points = it.points.map((p) => (p.length > 2 ? [fx(p[0]), fy(p[1]), p[2]] : [fx(p[0]), fy(p[1])]));
  if (it.x !== undefined) { out.x = fx(it.x); out.y = fy(it.y); }
  if (it.w !== undefined) { out.w = r1(it.w * s); out.h = r1(it.h * s); }
  if (s !== 1) {
    if (it.size && it.type !== 'image') out.size = r1(Math.max(0.5, it.size * s));
    if (it.fontSize) out.fontSize = r1(Math.max(4, it.fontSize * s));
  }
  return out;
}

// ---------- drawing ----------

/** Pen strokes are drawn as runs of round-capped segments, grouped by width, with quadratic smoothing. */
const runCache = new WeakMap();
function strokeRuns(it) {
  let runs = runCache.get(it);
  if (runs) return runs;
  const pts = it.points;
  const size = it.size;
  runs = [];
  if (pts.length === 1) {
    const p = new Path2D();
    p.arc(pts[0][0], pts[0][1], size * 0.5 * (0.4 + 0.6 * (pts[0][2] ?? 1)), 0, Math.PI * 2);
    runs.push({ fill: true, path: p });
  } else if (it.hl) {
    const p = new Path2D();
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    p.lineTo(pts.at(-1)[0], pts.at(-1)[1]);
    runs.push({ w: size, path: p });
  } else {
    const level = (pr) => Math.round((0.35 + 0.65 * (pr ?? 1)) * 10) / 10;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let cur = null;
    for (let i = 1; i < pts.length; i++) {
      const lv = level((pts[i - 1][2] + pts[i][2]) / 2);
      if (!cur || cur.lv !== lv) {
        cur = { lv, w: size * lv, path: new Path2D() };
        const start = i === 1 ? pts[0] : mid(pts[i - 1], pts[i - 2] ?? pts[i - 1]);
        cur.path.moveTo(start[0], start[1]);
        runs.push(cur);
      }
      const end = i === pts.length - 1 ? pts[i] : mid(pts[i], pts[i + 1]);
      cur.path.quadraticCurveTo(pts[i][0], pts[i][1], end[0], end[1]);
    }
  }
  runCache.set(it, runs);
  return runs;
}

function fillStyle(it) {
  if (!it.fill || it.fill === 'none') return null;
  return it.fill === 'solid' ? ink(it.color) : hexAlpha(ink(it.color), theme === 'chalk' ? 0.22 : 0.18);
}
function hexAlpha(hex, a) {
  const m = /^#([\da-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function drawArrowHead(ctx, a, b, size) {
  const len = Math.max(10, size * 3.2);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.beginPath();
  ctx.moveTo(b[0] - len * Math.cos(ang - 0.45), b[1] - len * Math.sin(ang - 0.45));
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(b[0] - len * Math.cos(ang + 0.45), b[1] - len * Math.sin(ang + 0.45));
  ctx.stroke();
}

function drawItem(ctx, it, images) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink(it.color);
  ctx.fillStyle = ink(it.color);
  ctx.globalAlpha = it.hl ? 0.38 : 1;
  switch (it.type) {
    case 'stroke':
      for (const run of strokeRuns(it)) {
        if (run.fill) ctx.fill(run.path);
        else { ctx.lineWidth = run.w; ctx.stroke(run.path); }
      }
      break;
    case 'line': case 'arrow': {
      const [a, b] = it.points;
      ctx.lineWidth = it.size;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (it.type === 'arrow' && dist(a, b) > 1) drawArrowHead(ctx, a, b, it.size);
      break;
    }
    case 'rect': case 'ellipse': case 'poly': {
      ctx.beginPath();
      if (it.type === 'rect') {
        const r = Math.min(8, Math.abs(it.w) / 4, Math.abs(it.h) / 4);
        ctx.roundRect(it.x, it.y, it.w, it.h, r);
      } else if (it.type === 'ellipse') {
        ctx.ellipse(it.x + it.w / 2, it.y + it.h / 2, Math.abs(it.w / 2), Math.abs(it.h / 2), 0, 0, Math.PI * 2);
      } else {
        it.points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
      }
      const f = fillStyle(it);
      if (f) { ctx.fillStyle = f; ctx.fill(); }
      ctx.lineWidth = it.size;
      ctx.stroke();
      break;
    }
    case 'text': {
      ctx.font = FONT.replace('{px}', it.fontSize);
      ctx.textBaseline = 'top';
      it.text.split('\n').forEach((line, i) => ctx.fillText(line, it.x, it.y + i * it.fontSize * 1.25 + it.fontSize * 0.1));
      break;
    }
    case 'image': {
      const img = images.get(it.src);
      if (img?.complete && img.naturalWidth) ctx.drawImage(img, it.x, it.y, it.w, it.h);
      else {
        ctx.fillStyle = '#e9ecef';
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.fillStyle = '#868e96';
        ctx.font = `${Math.max(12, Math.min(it.w, it.h) / 10)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it._uploading ? 'Uploading…' : 'Loading…', it.x + it.w / 2, it.y + it.h / 2);
        ctx.textAlign = 'start';
      }
      break;
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- the board ----------

export function mount(container, ctx) {
  const items = new Map();
  for (const it of ctx.snapshot?.items ?? []) items.set(it.id, it);
  const images = new Map(); // src -> HTMLImageElement
  let sorted = null; // items by z, rebuilt on change
  const touched = () => { sorted = null; dirty(); };

  const camKey = `campfire.wb.cam.${ctx.module.id}`;
  const cam = Object.assign({ x: -80, y: -60, z: 1 }, JSON.parse(localStorage.getItem(camKey) || 'null'));
  const styles = JSON.parse(localStorage.getItem('campfire.wb.styles') || 'null') ?? {
    pen: { color: COLORS[0], size: 1 },
    highlighter: { color: COLORS[3], size: 1 },
    shape: { color: COLORS[5], size: 1, fill: 'none' },
    text: { color: COLORS[0], size: 1 },
  };
  let smart = localStorage.getItem('campfire.wb.smart') !== '0';
  let tool = 'pen';
  let selection = new Set();
  let action = null; // what the current pointer drag is doing
  let localXf = null; // live move/resize preview: { ids:Set, dx, dy, s, ax, ay }
  const remoteXf = new Map(); // userId -> xf
  const remoteLive = new Map(); // userId -> in-progress item
  const cursors = new Map(); // userId -> { x, y, t, tool }
  const lasers = new Map(); // userId -> [{x,y,t}]
  const flashes = new Map(); // item id -> until (snap glow)
  const undoStack = [];
  const redoStack = [];
  let spaceDown = false;
  let lastPointer = null; // world coords of the pointer, for paste placement
  let editingText = null;

  // --- DOM ---
  const canvas = h('canvas', { class: 'wb-canvas', tabIndex: 0 });
  const g = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  const lg = layer.getContext('2d');
  const slatePattern = g.createPattern(slateCanvas, 'repeat');
  const grainPattern = g.createPattern(grainCanvas, 'repeat');
  const toolbar = h('div', { class: 'wb-toolbar wb-float' });
  const stylebar = h('div', { class: 'wb-stylebar wb-float' });
  const zoomLabel = h('button', { class: 'wb-zoom-label', title: 'Reset zoom to 100%', onclick: () => zoomTo(1) });
  const zoombar = h('div', { class: 'wb-zoombar wb-float' },
    btn('remove', 'Zoom out', () => zoomTo(cam.z / 1.25)), zoomLabel, btn('add', 'Zoom in', () => zoomTo(cam.z * 1.25)),
    btn('fit', 'Zoom to fit everything', fitAll));
  const undoBar = h('div', { class: 'wb-undobar wb-float' }, btn('wbUndo', 'Undo (Ctrl+Z)', undo), btn('wbRedo', 'Redo (Ctrl+Shift+Z)', redo));
  const themeBtn = h('button', { class: 'wb-text-btn', onclick: () => toggleTheme() });
  const drawThemeBtn = () => {
    themeBtn.innerHTML = '';
    themeBtn.title = theme === 'chalk' ? 'Switch to a white paper board (just for you)' : 'Switch to the chalkboard (just for you)';
    themeBtn.append(theme === 'chalk' ? 'Paper' : 'Chalk');
  };
  drawThemeBtn();
  const actions = h('div', { class: 'wb-actions wb-float' },
    themeBtn,
    h('button', { class: 'wb-text-btn', title: 'Download the board as an image', onclick: exportPng }, icon('download', 18), 'PNG'),
    h('button', { class: 'wb-text-btn', title: 'Post a picture of the board in a text channel', onclick: sendToChannel }, icon('send', 18), 'Share'),
    h('button', { class: 'wb-text-btn danger', title: 'Erase everything on the board', onclick: clearBoard }, icon('trash', 18)));
  const hint = h('div', { class: 'wb-hint' });
  const root = h('div', { class: `wb-root ${theme === 'chalk' ? 'chalk' : ''}` }, h('div', { class: 'wb-frame' }), canvas, toolbar, stylebar, zoombar, undoBar, actions, hint);
  container.appendChild(root);

  function btn(name, title, onclick, extra = '') {
    return h('button', { class: `wb-btn ${extra}`, title, 'aria-label': title, onclick }, icon(name, 20));
  }

  // --- toolbar & style bar ---
  function renderToolbar() {
    toolbar.innerHTML = '';
    for (const t of TOOLS) {
      if (t.sep) { toolbar.appendChild(h('div', { class: 'wb-sep' })); continue; }
      toolbar.appendChild(btn(t.icon, `${t.label} (${t.key.toUpperCase()})`, () => setTool(t.id), tool === t.id ? 'active' : ''));
    }
  }

  function currentStyleTarget() {
    if (tool === 'select' && selection.size) return 'selection';
    return STYLE_GROUP[tool] ?? null;
  }

  function toggleTheme() {
    theme = theme === 'chalk' ? 'paper' : 'chalk';
    localStorage.setItem('campfire.wb.theme', theme);
    FONT = theme === 'chalk' ? CHALK_FONT : PAPER_FONT;
    bboxCache = new WeakMap(); // text sizes depend on the font
    root.classList.toggle('chalk', theme === 'chalk');
    drawThemeBtn();
    renderStylebar();
    positionTextEditor();
    dirty();
  }

  function renderStylebar() {
    updateCursor();
    stylebar.innerHTML = '';
    const target = currentStyleTarget();
    if (!target) { stylebar.hidden = true; return; }
    stylebar.hidden = false;
    let st;
    let group;
    if (target === 'selection') {
      const first = items.get([...selection][0]);
      group = first ? (first.type === 'text' ? 'text' : first.type === 'stroke' ? (first.hl ? 'highlighter' : 'pen') : first.type === 'image' ? null : 'shape') : null;
      st = first ? { color: first.color, size: -1, fill: first.fill ?? 'none' } : {};
      if (!group) { stylebar.hidden = true; return; }
    } else {
      group = target;
      st = styles[group];
    }
    const setStyle = (patch) => {
      if (target === 'selection') { restyleSelection(patch); return; }
      Object.assign(styles[group], patch);
      localStorage.setItem('campfire.wb.styles', JSON.stringify(styles));
      renderStylebar();
    };
    const colors = h('div', { class: 'wb-colors' }, COLORS.map((c) => h('button', {
      class: `wb-color ${st.color === c ? 'active' : ''}`, style: { background: ink(c) }, title: ink(c), onclick: () => setStyle({ color: c }),
    })));
    const custom = h('input', { type: 'color', class: 'wb-color-input', value: /^#[\da-f]{6}$/i.test(st.color) ? st.color : '#000000', title: 'Custom colour' });
    custom.addEventListener('input', () => setStyle({ color: custom.value }));
    colors.appendChild(h('label', { class: `wb-color custom ${COLORS.includes(st.color) ? '' : 'active'}`, title: 'Custom colour' }, custom));
    const sizes = h('div', { class: 'wb-sizes' }, SIZES[group].map((px, i) => h('button', {
      class: `wb-size ${st.size === i ? 'active' : ''}`, title: ['Small', 'Medium', 'Large', 'Huge'][i], onclick: () => setStyle({ size: i }),
    }, h('span', { style: { width: `${Math.min(22, 3 + i * 5)}px`, height: `${Math.min(22, 3 + i * 5)}px` } }))));
    add(stylebar, h('div', { class: 'wb-label' }, 'Colour'), colors, h('div', { class: 'wb-label' }, 'Size'), sizes);
    if (group === 'shape') {
      const fills = [['none', 'No fill'], ['soft', 'Tinted fill'], ['solid', 'Solid fill']];
      add(stylebar, h('div', { class: 'wb-label' }, 'Fill'), h('div', { class: 'wb-sizes' }, fills.map(([f, label]) => h('button', {
        class: `wb-size wb-fill-${f} ${st.fill === f ? 'active' : ''}`, title: label, onclick: () => setStyle({ fill: f }),
      }, h('span')))));
    }
    if (group === 'pen' && target !== 'selection') {
      const tog = h('button', { class: `wb-smart ${smart ? 'on' : ''}`, title: 'Smart shapes: rough circles, boxes, triangles and lines snap into neat ones when you finish them. Holding still at the end of a stroke always snaps.' },
        icon('wbSmart', 18), h('span', null, 'Smart shapes'));
      tog.onclick = () => { smart = !smart; localStorage.setItem('campfire.wb.smart', smart ? '1' : '0'); renderStylebar(); updateHint(); };
      add(stylebar, tog);
    }
    if (target === 'selection') {
      add(stylebar, h('div', { class: 'wb-label' }, 'Arrange'), h('div', { class: 'wb-sizes' },
        h('button', { class: 'wb-size wb-word', title: 'Bring to front (])', onclick: () => reorder(true) }, 'Front'),
        h('button', { class: 'wb-size wb-word', title: 'Send to back ([)', onclick: () => reorder(false) }, 'Back')));
    }
  }

  function setTool(t) {
    if (editingText) commitText();
    tool = t;
    if (t !== 'select') selection.clear();
    renderToolbar();
    renderStylebar();
    updateCursor();
    updateHint();
    dirty();
  }

  const HINTS = {
    select: 'Click to select · drag to box-select · Shift+click adds · drag the corner to resize · Ctrl+D duplicates',
    hand: 'Drag to move around · Ctrl+scroll to zoom',
    pen: () => (smart ? 'Smart shapes on: draw a rough circle, box or arrow-straight line and it tidies up · hold still at the end to snap anything' : 'Hold still at the end of a stroke to snap it into a shape'),
    highlighter: 'Highlight over anything, including pasted screenshots',
    eraser: 'Drag over things to erase them',
    line: 'Drag to draw · hold Shift to snap the angle',
    arrow: 'Drag to draw an arrow · hold Shift to snap the angle',
    rect: 'Drag to draw · hold Shift for a square',
    ellipse: 'Drag to draw · hold Shift for a circle',
    text: 'Click to type · Ctrl+Enter or click away to finish',
    laser: 'Point at things for everyone: the trail fades away',
  };
  function updateHint() {
    const t = HINTS[tool];
    hint.textContent = `${typeof t === 'function' ? t() : t} · Ctrl+V pastes screenshots`;
  }

  // The system crosshair is a thin dark cross that disappears on the chalkboard, so drawing
  // tools get their own: a dot in your ink colour inside a light ring with a dark outline,
  // visible on both slate and paper.
  const inkCursor = (color) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="7" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="3.5"/><circle cx="12" cy="12" r="7" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="${color}" stroke="#000" stroke-opacity=".6" stroke-width="1"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 12 12, crosshair`;
  };
  function updateCursor() {
    const group = STYLE_GROUP[tool];
    canvas.style.cursor = spaceDown || tool === 'hand' ? (action?.kind === 'pan' ? 'grabbing' : 'grab')
      : tool === 'select' ? 'default' : tool === 'text' ? 'text' : tool === 'eraser' ? 'none' : tool === 'laser' ? 'none'
      : inkCursor(ink(styles[group]?.color ?? '#ffffff'));
  }

  // --- camera ---
  const toWorld = (sx, sy) => [sx / cam.z + cam.x, sy / cam.z + cam.y];
  const toScreen = (wx, wy) => [(wx - cam.x) * cam.z, (wy - cam.y) * cam.z];
  const evWorld = (e) => {
    const r = canvas.getBoundingClientRect();
    return toWorld(e.clientX - r.left, e.clientY - r.top);
  };
  let camSaveTimer = null;
  function camChanged() {
    zoomLabel.textContent = `${Math.round(cam.z * 100)}%`;
    clearTimeout(camSaveTimer);
    camSaveTimer = setTimeout(() => localStorage.setItem(camKey, JSON.stringify(cam)), 400);
    positionTextEditor();
    dirty();
  }
  function zoomAt(z, sx, sy) {
    z = Math.min(8, Math.max(0.1, z));
    const [wx, wy] = toWorld(sx, sy);
    cam.z = z;
    cam.x = wx - sx / z;
    cam.y = wy - sy / z;
    camChanged();
  }
  function zoomTo(z) { zoomAt(z, canvas.clientWidth / 2, canvas.clientHeight / 2); }
  function fitAll() {
    const box = unionBox([...items.values()].map(bbox));
    if (!box) { cam.x = -80; cam.y = -60; cam.z = 1; camChanged(); return; }
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const z = Math.min(2, Math.max(0.1, Math.min((W - 120) / Math.max(box.w, 1), (H - 160) / Math.max(box.h, 1))));
    cam.z = z;
    cam.x = box.x + box.w / 2 - W / 2 / z;
    cam.y = box.y + box.h / 2 - H / 2 / z;
    camChanged();
  }

  // --- rendering ---
  let frame = 0;
  function dirty() { if (!frame) frame = requestAnimationFrame(render); }

  function xfFor(id) {
    if (localXf?.ids.has(id)) return localXf;
    for (const xf of remoteXf.values()) if (xf.ids.has(id)) return xf;
    return null;
  }

  function render() {
    frame = 0;
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const now = performance.now();
    let animate = false;
    const chalk = theme === 'chalk';
    const camM = [dpr * cam.z, 0, 0, dpr * cam.z, -cam.x * cam.z * dpr, -cam.y * cam.z * dpr];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = bgColor();
    g.fillRect(0, 0, W, H);
    if (chalk) {
      // The slate's smudges move with the board, so panning feels like sliding a real board.
      slatePattern.setTransform(new DOMMatrix([1, 0, 0, 1, -cam.x * cam.z, -cam.y * cam.z]));
      g.fillStyle = slatePattern;
      g.fillRect(0, 0, W, H);
    }
    drawGrid(W, H);

    // On the chalkboard, drawings go onto a layer first so chalk grain can be punched out of
    // them; pasted images skip the grain (flushed around them, keeping the stacking order).
    if (chalk && (layer.width !== canvas.width || layer.height !== canvas.height)) { layer.width = canvas.width; layer.height = canvas.height; }
    let pending = false;
    const out = () => (chalk ? lg : g);
    const flush = () => {
      if (!pending) return;
      pending = false;
      lg.save();
      lg.setTransform(1, 0, 0, 1, 0, 0);
      lg.globalCompositeOperation = 'destination-out';
      grainPattern.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(-cam.x * cam.z * dpr), Math.round(-cam.y * cam.z * dpr)]));
      lg.fillStyle = grainPattern;
      lg.fillRect(0, 0, layer.width, layer.height);
      lg.globalCompositeOperation = 'source-over';
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.shadowBlur = 0;
      g.drawImage(layer, 0, 0);
      g.restore();
      lg.clearRect(0, 0, layer.width, layer.height);
      lg.restore();
    };
    const put = (it) => {
      if (chalk && it.type === 'image') { flush(); drawItem(g, it, images); return; }
      if (chalk) pending = true;
      drawItem(out(), it, images);
    };
    if (chalk) { lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, layer.width, layer.height); lg.setTransform(...camM); }

    g.setTransform(...camM);
    const view = { x: cam.x, y: cam.y, w: W / cam.z, h: H / cam.z };
    sorted ??= [...items.values()].sort((a, b) => (a.z ?? 0) - (b.z ?? 0) || (a.id < b.id ? -1 : 1));
    for (const it of sorted) {
      const xf = xfFor(it.id);
      if (!xf && !boxesTouch(bbox(it), view)) continue;
      if (it.type === 'image' && !images.has(it.src)) loadImage(it.src);
      const o = chalk && it.type !== 'image' ? lg : g;
      const glow = flashes.get(it.id);
      if (glow) {
        if (glow > now) { o.shadowColor = '#ffd43b'; o.shadowBlur = 18 * ((glow - now) / 500); animate = true; } else flashes.delete(it.id);
      }
      if (xf) {
        o.save();
        o.translate(xf.ax + xf.dx, xf.ay + xf.dy);
        o.scale(xf.s, xf.s);
        o.translate(-xf.ax, -xf.ay);
        put(it);
        o.restore();
      } else put(it);
      o.shadowBlur = 0;
    }
    for (const it of remoteLive.values()) put(it);
    if (action?.preview) put(action.preview);
    flush();
    g.setTransform(...camM);

    // selection
    if (selection.size) {
      const box = selectionBox();
      if (box) {
        const xb = localXf ? { x: localXf.ax + (box.x - localXf.ax) * localXf.s + localXf.dx, y: localXf.ay + (box.y - localXf.ay) * localXf.s + localXf.dy, w: box.w * localXf.s, h: box.h * localXf.s } : box;
        g.lineWidth = 1.5 / cam.z;
        g.strokeStyle = SEL;
        g.setLineDash([6 / cam.z, 4 / cam.z]);
        g.strokeRect(xb.x - 4 / cam.z, xb.y - 4 / cam.z, xb.w + 8 / cam.z, xb.h + 8 / cam.z);
        g.setLineDash([]);
        const hs = 10 / cam.z;
        g.fillStyle = '#fff';
        g.fillRect(xb.x + xb.w + 4 / cam.z - hs / 2, xb.y + xb.h + 4 / cam.z - hs / 2, hs, hs);
        g.strokeRect(xb.x + xb.w + 4 / cam.z - hs / 2, xb.y + xb.h + 4 / cam.z - hs / 2, hs, hs);
      }
    }
    if (action?.kind === 'marquee') {
      const { a, b } = action;
      g.fillStyle = 'rgba(76,110,245,.08)';
      g.strokeStyle = SEL;
      g.lineWidth = 1 / cam.z;
      g.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
      g.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
    }

    // laser trails
    for (const [uid, trail] of lasers) {
      while (trail.length && now - trail[0].t > 900) trail.shift();
      if (!trail.length) { lasers.delete(uid); continue; }
      animate = true;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const age = (now - trail[i].t) / 900;
        g.strokeStyle = `rgba(255,40,40,${(1 - age) * 0.9})`;
        g.lineWidth = (6 * (1 - age) + 1.5) / cam.z;
        g.shadowColor = 'rgba(255,0,0,.6)';
        g.shadowBlur = 8;
        g.beginPath();
        g.moveTo(trail[i - 1].x, trail[i - 1].y);
        g.lineTo(trail[i].x, trail[i].y);
        g.stroke();
      }
      g.shadowBlur = 0;
      const last = trail.at(-1);
      g.fillStyle = '#ff2b2b';
      g.beginPath();
      g.arc(last.x, last.y, 4.5 / cam.z, 0, Math.PI * 2);
      g.fill();
    }

    // screen-space overlays: eraser ring, other people's cursors
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (tool === 'eraser' && lastPointer && !spaceDown) {
      const [sx, sy] = toScreen(...lastPointer);
      g.strokeStyle = theme === 'chalk' ? '#ced4da' : '#495057';
      g.lineWidth = 1.5;
      g.fillStyle = theme === 'chalk' ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.6)';
      g.beginPath();
      g.arc(sx, sy, 10, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    for (const [uid, c] of cursors) {
      if (now - c.t > 15000) { cursors.delete(uid); continue; }
      const [sx, sy] = toScreen(c.x, c.y);
      if (sx < -20 || sy < -20 || sx > W + 20 || sy > H + 20) continue;
      const col = userColor(uid);
      g.fillStyle = col;
      g.strokeStyle = '#fff';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(sx, sy); g.lineTo(sx, sy + 17); g.lineTo(sx + 4.5, sy + 12.5); g.lineTo(sx + 11.5, sy + 12.5); g.closePath();
      g.fill(); g.stroke();
      const name = ctx.user(uid)?.displayName ?? '?';
      g.font = '600 12px system-ui, sans-serif';
      const tw = g.measureText(name).width;
      g.beginPath();
      g.roundRect(sx + 10, sy + 16, tw + 12, 20, 6);
      g.fill();
      g.fillStyle = '#fff';
      g.textBaseline = 'middle';
      g.fillText(name, sx + 16, sy + 26);
    }
    if (animate) dirty();
  }

  function drawGrid(W, H) {
    let step = 24;
    while (step * cam.z < 14) step *= 2;
    const s = step * cam.z;
    const ox = -((cam.x * cam.z) % s), oy = -((cam.y * cam.z) % s);
    g.fillStyle = theme === 'chalk' ? 'rgba(255,255,255,.07)' : '#d5d8dc';
    const r = Math.min(1.6, Math.max(0.8, cam.z));
    for (let x = ox; x < W; x += s) for (let y = oy; y < H; y += s) g.fillRect(x - r / 2, y - r / 2, r, r);
  }

  function loadImage(src) {
    const img = new Image();
    img.onload = dirty;
    img.onerror = dirty;
    img.src = src;
    images.set(src, img);
  }

  // --- model changes ---
  /** Make a set of changes as one undoable step: changes = [{ id, after }] where after = item or null. */
  function commit(changes, { undoable = true, send = true } = {}) {
    const step = [];
    for (const { id, after } of changes) {
      const before = items.get(id) ?? null;
      if (!before && !after) continue;
      step.push({ id, before, after });
      if (after) items.set(id, after); else { items.delete(id); selection.delete(id); }
    }
    if (!step.length) return;
    if (undoable) { undoStack.push(step); if (undoStack.length > 200) undoStack.shift(); redoStack.length = 0; }
    if (send) sendChanges(step.map((s) => ({ id: s.id, item: s.after })));
    touched();
  }

  function sendChanges(list) {
    const dels = list.filter((c) => !c.item).map((c) => c.id);
    const puts = list.filter((c) => c.item).map((c) => clean(c.item));
    const fail = (e) => toast(`Whiteboard: ${e.message}`, 'error');
    if (dels.length) ctx.send({ t: 'del', ids: dels }).catch(fail);
    let batch = [];
    let bytes = 0;
    for (const it of puts) {
      const n = JSON.stringify(it).length;
      if (batch.length && (bytes + n > MAX_PUT_BYTES || batch.length >= 1000)) { ctx.send({ t: 'put', items: batch }).catch(fail); batch = []; bytes = 0; }
      batch.push(it);
      bytes += n;
    }
    if (batch.length) ctx.send({ t: 'put', items: batch }).catch(fail);
  }
  const clean = (it) => Object.fromEntries(Object.entries(it).filter(([k]) => !k.startsWith('_')));

  function applyStep(step, dir) {
    const changes = step.map((s) => ({ id: s.id, after: dir === 'undo' ? s.before : s.after }));
    commit(changes, { undoable: false });
  }
  function undo() {
    if (editingText) return;
    const step = undoStack.pop();
    if (!step) return;
    applyStep(step, 'undo');
    redoStack.push(step);
    renderStylebar();
  }
  function redo() {
    const step = redoStack.pop();
    if (!step) return;
    applyStep(step, 'redo');
    undoStack.push(step);
    renderStylebar();
  }

  const newId = () => `${ctx.me.id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const topZ = () => { let z = 0; for (const it of items.values()) z = Math.max(z, it.z ?? 0); return z + 1; };

  function selectionBox() {
    return unionBox([...selection].map((id) => items.get(id)).filter(Boolean).map(bbox));
  }

  function restyleSelection(patch) {
    const changes = [];
    for (const id of selection) {
      const it = items.get(id);
      if (!it || it.type === 'image') continue;
      const next = { ...it };
      if (patch.color) next.color = patch.color;
      if (patch.fill && ['rect', 'ellipse', 'poly'].includes(it.type)) next.fill = patch.fill;
      if (patch.size !== undefined) {
        const group = it.type === 'text' ? 'text' : it.type === 'stroke' ? (it.hl ? 'highlighter' : 'pen') : 'shape';
        if (it.type === 'text') next.fontSize = SIZES.text[patch.size];
        else next.size = SIZES[group][patch.size];
      }
      changes.push({ id, after: next });
    }
    commit(changes);
    renderStylebar();
  }

  function reorder(front) {
    let z = front ? topZ() : Math.min(0, ...[...items.values()].map((i) => i.z ?? 0)) - selection.size - 1;
    const ids = [...selection].sort((a, b) => (items.get(a).z ?? 0) - (items.get(b).z ?? 0));
    commit(ids.map((id) => ({ id, after: { ...items.get(id), z: z++ } })));
  }

  function deleteSelection() {
    commit([...selection].map((id) => ({ id, after: null })));
    selection.clear();
    renderStylebar();
  }

  function duplicateSelection(offset = 24) {
    const pasted = placeItems([...selection].map((id) => items.get(id)).filter(Boolean), { offset });
    selection = new Set(pasted);
    renderStylebar();
  }

  /** Add copies of items (new ids, on top), optionally centred on a point. Returns the new ids. */
  function placeItems(list, { offset = 0, at = null } = {}) {
    if (!list.length) return [];
    let dx = offset, dy = offset;
    if (at) {
      const box = unionBox(list.map(bbox));
      dx = at[0] - (box.x + box.w / 2);
      dy = at[1] - (box.y + box.h / 2);
    }
    let z = topZ();
    const out = list.slice().sort((a, b) => (a.z ?? 0) - (b.z ?? 0)).map((it) => ({ ...transformItem(it, { dx, dy }), id: newId(), z: z++, by: ctx.me.id }));
    commit(out.map((it) => ({ id: it.id, after: it })));
    return out.map((it) => it.id);
  }

  // --- live messages ---
  let lastEph = 0;
  let pendingEph = null;
  let ephTimer = null;
  /** Throttle ephemeral updates to ~20/s, always delivering the latest. */
  function ephemeral(data, force = false) {
    // Two pieces of the same live stroke must be joined, not replaced, or the middle goes missing.
    const prev = pendingEph?.live, next = data.live;
    if (prev?.pts && next?.pts && prev.id === next.id) data = { ...data, live: { ...next, from: prev.from, pts: prev.pts.slice(0, Math.max(0, next.from - prev.from)).concat(next.pts) } };
    pendingEph = { ...pendingEph, ...data };
    const now = performance.now();
    const go = () => { ephTimer = null; lastEph = performance.now(); ctx.ephemeral(pendingEph); pendingEph = null; };
    if (force || now - lastEph > 50) { clearTimeout(ephTimer); go(); } else if (!ephTimer) ephTimer = setTimeout(go, 50 - (now - lastEph));
  }

  ctx.onEphemeral((d, from) => {
    if (!d || from === ctx.me.id) return;
    if (d.t === 'bye') { cursors.delete(from); remoteLive.delete(from); remoteXf.delete(from); lasers.delete(from); dirty(); return; }
    if (d.cur) cursors.set(from, { x: d.cur[0], y: d.cur[1], t: performance.now() });
    else if ('cur' in d) cursors.delete(from);
    if ('live' in d) {
      if (!d.live) remoteLive.delete(from);
      else if (d.live.pts) {
        // incremental stroke: { id, base, from, pts }
        let cur = remoteLive.get(from);
        if (!cur || cur.id !== d.live.id) cur = { ...d.live.base, id: d.live.id, points: [] };
        const pts = cur.points.slice(0, d.live.from).concat(d.live.pts);
        remoteLive.set(from, { ...cur, points: pts });
      } else remoteLive.set(from, d.live);
    }
    if ('xf' in d) {
      if (!d.xf) remoteXf.delete(from);
      else remoteXf.set(from, { ...d.xf, ids: new Set(d.xf.ids) });
    }
    if (d.laser) {
      const trail = lasers.get(from) ?? [];
      const now = performance.now();
      for (const [x, y] of d.laser) trail.push({ x, y, t: now });
      lasers.set(from, trail);
    }
    dirty();
  });

  ctx.onOp((op, from) => {
    if (op.t === 'put') {
      for (const it of op.items) {
        items.set(it.id, it);
        for (const [uid, live] of remoteLive) if (live.id === it.id) remoteLive.delete(uid);
      }
      if (remoteXf.has(from)) remoteXf.delete(from);
    } else if (op.t === 'del') {
      for (const id of op.ids) { items.delete(id); selection.delete(id); }
    } else if (op.t === 'clear') {
      items.clear();
      selection.clear();
      undoStack.length = 0;
      redoStack.length = 0;
    }
    touched();
    if (tool === 'select') renderStylebar();
  });

  // --- pointer input ---
  function stylePx(group) { return SIZES[group][styles[group].size] ?? SIZES[group][1]; }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus({ preventScroll: true });
    if (editingText) { commitText(); if (tool === 'text') return; }
    if (action) return;
    const p = evWorld(e);
    lastPointer = p;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic or already-gone pointer */ }

    if (e.button === 1 || spaceDown || tool === 'hand' || (e.button === 2 && tool !== 'select')) {
      action = { kind: 'pan', sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y };
      updateCursor();
      return;
    }
    if (e.button !== 0) return;

    switch (tool) {
      case 'pen': case 'highlighter': {
        const hl = tool === 'highlighter';
        const group = hl ? 'highlighter' : 'pen';
        const size = r1(stylePx(group) / cam.z);
        const pr = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
        const item = { id: newId(), type: 'stroke', color: styles[group].color, size, points: [[r1(p[0]), r1(p[1]), pr]], z: topZ() };
        if (hl) item.hl = 1;
        action = {
          kind: 'draw', item, preview: item, hl, smooth: [...p], pressure: pr, realPressure: e.pointerType === 'pen',
          lastT: performance.now(), lastMove: performance.now(), lastScreen: [e.clientX, e.clientY], sent: 0, snapped: null,
        };
        if (!hl) action.holdTimer = setInterval(checkHold, 80);
        break;
      }
      case 'line': case 'arrow': case 'rect': case 'ellipse': {
        const st = styles.shape;
        const size = r1(stylePx('shape') / cam.z);
        const base = { id: newId(), type: tool, color: st.color, size, z: topZ() };
        if (tool === 'rect' || tool === 'ellipse') base.fill = st.fill;
        action = { kind: 'shape', start: p, base, preview: null };
        break;
      }
      case 'text': {
        startText(p, null);
        break;
      }
      case 'eraser': {
        action = { kind: 'erase', removed: [] };
        eraseAt(p);
        break;
      }
      case 'laser': {
        action = { kind: 'laser' };
        laserPoint(p);
        break;
      }
      case 'select': {
        const box = selectionBox();
        const hs = 10 / cam.z;
        if (box && Math.abs(p[0] - (box.x + box.w + 4 / cam.z)) < hs && Math.abs(p[1] - (box.y + box.h + 4 / cam.z)) < hs) {
          action = { kind: 'resize', box, start: p };
          break;
        }
        const target = topItemAt(p);
        if (target) {
          if (e.shiftKey) {
            if (selection.has(target.id)) selection.delete(target.id); else selection.add(target.id);
          } else if (!selection.has(target.id)) selection = new Set([target.id]);
          if (selection.has(target.id)) action = { kind: 'move', start: p, alt: e.altKey };
          renderStylebar();
        } else if (box && p[0] >= box.x && p[0] <= box.x + box.w && p[1] >= box.y && p[1] <= box.y + box.h) {
          action = { kind: 'move', start: p, alt: e.altKey };
        } else {
          if (!e.shiftKey) selection.clear();
          action = { kind: 'marquee', a: p, b: p, base: new Set(selection) };
          renderStylebar();
        }
        break;
      }
    }
    dirty();
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = evWorld(e);
    lastPointer = p;
    ephemeral({ cur: [r1(p[0]), r1(p[1])] });
    if (!action) { if (tool === 'eraser') dirty(); return; }
    switch (action.kind) {
      case 'pan':
        cam.x = action.cx - (e.clientX - action.sx) / cam.z;
        cam.y = action.cy - (e.clientY - action.sy) / cam.z;
        camChanged();
        break;
      case 'draw': {
        const coalesced = e.getCoalescedEvents?.();
        const events = coalesced?.length ? coalesced : [e];
        for (const ce of events) addDrawPoint(ce);
        if (Math.hypot(e.clientX - action.lastScreen[0], e.clientY - action.lastScreen[1]) > 3) {
          action.lastScreen = [e.clientX, e.clientY];
          action.lastMove = performance.now();
          if (action.snapped) followSnap(p);
        }
        sendLiveStroke();
        break;
      }
      case 'shape': {
        action.preview = shapeFrom(action.start, p, e.shiftKey, action.base);
        ephemeral({ live: action.preview });
        break;
      }
      case 'erase':
        eraseAt(p);
        break;
      case 'laser':
        laserPoint(p);
        break;
      case 'move': {
        if (!localXf && dist(p, action.start) * cam.z < 3) break;
        if (!localXf && action.alt) {
          // Alt+drag: drag out a copy
          const copies = placeItems([...selection].map((id) => items.get(id)).filter(Boolean));
          selection = new Set(copies);
        }
        localXf = { ids: new Set(selection), dx: p[0] - action.start[0], dy: p[1] - action.start[1], s: 1, ax: 0, ay: 0 };
        ephemeral({ xf: { ...localXf, ids: [...localXf.ids] } });
        break;
      }
      case 'resize': {
        const { box, start } = action;
        const s = Math.max(0.05, Math.max((box.w + p[0] - start[0]) / box.w, (box.h + p[1] - start[1]) / box.h));
        localXf = { ids: new Set(selection), dx: 0, dy: 0, s, ax: box.x, ay: box.y };
        ephemeral({ xf: { ...localXf, ids: [...localXf.ids] } });
        break;
      }
      case 'marquee': {
        action.b = p;
        const m = { x: Math.min(action.a[0], p[0]), y: Math.min(action.a[1], p[1]), w: Math.abs(action.a[0] - p[0]), h: Math.abs(action.a[1] - p[1]) };
        selection = new Set(action.base);
        for (const it of items.values()) if (boxesTouch(bbox(it), m)) selection.add(it.id);
        break;
      }
    }
    dirty();
  });

  const endPointer = (e) => {
    if (!action) return;
    const a = action;
    action = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch { /* fine */ }
    switch (a.kind) {
      case 'pan': updateCursor(); break;
      case 'draw': finishStroke(a, e); break;
      case 'shape': {
        ephemeral({ live: null }, true);
        if (a.preview && (bbox(a.preview).w + bbox(a.preview).h) * cam.z > 6) commit([{ id: a.preview.id, after: a.preview }]);
        break;
      }
      case 'erase':
        if (a.removed.length) { undoStack.push(a.removed); redoStack.length = 0; }
        break;
      case 'move': case 'resize': {
        const xf = localXf;
        localXf = null;
        if (xf && (xf.dx || xf.dy || xf.s !== 1)) commit([...xf.ids].filter((id) => items.has(id)).map((id) => ({ id, after: transformItem(items.get(id), xf) })));
        ephemeral({ xf: null }, true);
        break;
      }
      case 'marquee': renderStylebar(); break;
    }
    dirty();
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => { if (!action) { lastPointer = null; dirty(); } });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('dblclick', (e) => {
    if (tool !== 'select') return;
    const it = topItemAt(evWorld(e));
    if (it?.type === 'text') startText([it.x, it.y], it);
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(cam.z * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0025)), e.clientX - r.left, e.clientY - r.top);
    else {
      const k = e.deltaMode ? 20 : 1;
      cam.x += (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k / cam.z;
      cam.y += (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k / cam.z;
      camChanged();
    }
  }, { passive: false });

  function topItemAt(p) {
    const tol = 6 / cam.z;
    sorted ??= [...items.values()].sort((a, b) => (a.z ?? 0) - (b.z ?? 0) || (a.id < b.id ? -1 : 1));
    for (let i = sorted.length - 1; i >= 0; i--) if (hit(sorted[i], p, tol)) return sorted[i];
    return null;
  }

  // --- pen ---
  function addDrawPoint(ev) {
    const a = action;
    const raw = evWorld(ev);
    // Stabilise: the drawn point eases toward the pointer, which irons out hand jitter.
    const k = a.hl ? 0.5 : 0.42;
    a.smooth[0] += (raw[0] - a.smooth[0]) * (1 - k);
    a.smooth[1] += (raw[1] - a.smooth[1]) * (1 - k);
    const pts = a.item.points;
    const last = pts.at(-1);
    if (dist(last, a.smooth) * cam.z < 1.2) return;
    const now = performance.now();
    if (a.realPressure) a.pressure = ev.pressure || a.pressure;
    else {
      // Mouse: thin out when moving fast, like a real pen, and swell a little when slow.
      const speed = (dist(last, a.smooth) * cam.z) / Math.max(1, now - a.lastT);
      const target = Math.max(0.2, Math.min(1, 1.05 - speed * 0.28));
      a.pressure += (target - a.pressure) * 0.25;
    }
    a.lastT = now;
    // Taper in over the first few points.
    const taper = Math.min(1, 0.45 + pts.length * 0.11);
    pts.push([r1(a.smooth[0]), r1(a.smooth[1]), Math.round(a.pressure * taper * 100) / 100]);
    if (!a.snapped) a.item = { ...a.item, points: pts }; // new object so caches refresh
    if (!a.snapped) a.preview = a.item;
  }

  function sendLiveStroke() {
    const a = action;
    if (a.snapped) { ephemeral({ live: a.preview }); return; }
    const pts = a.item.points;
    const from = Math.max(0, a.sent - 1);
    const base = { type: 'stroke', color: a.item.color, size: a.item.size, hl: a.item.hl, z: a.item.z };
    ephemeral({ live: { id: a.item.id, base, from, pts: pts.slice(from) } });
    a.sent = pts.length;
  }

  function checkHold() {
    const a = action;
    if (!a || a.kind !== 'draw' || a.snapped) return;
    if (performance.now() - a.lastMove < 480) return;
    const shape = recognize(a.item.points, { zoom: cam.z, relaxed: true });
    if (!shape) return;
    snapTo(a, shape);
    sendLiveStroke();
  }

  function snapTo(a, shape) {
    a.snapped = shape;
    a.preview = { id: a.item.id, color: a.item.color, size: Math.max(a.item.size * 0.8, 1 / cam.z), z: a.item.z, ...shape };
    if (shape.type === 'rect' || shape.type === 'ellipse' || shape.type === 'poly') a.preview.fill = 'none';
    flashes.set(a.item.id, performance.now() + 500);
    dirty();
  }

  /** After a hold-snap, a line keeps following the pointer so you can aim it. */
  function followSnap(p) {
    const a = action;
    if (a.snapped.type !== 'line') return;
    const start = a.preview.points[0];
    let end = [r1(p[0]), r1(p[1])];
    end = snapAngle(start, end, 4);
    a.preview = { ...a.preview, points: [start, end] };
  }

  function finishStroke(a, e) {
    clearInterval(a.holdTimer);
    const pts = a.item.points;
    if (!a.snapped) {
      const end = evWorld(e);
      if (dist(pts.at(-1), end) * cam.z > 1) pts.push([r1(end[0]), r1(end[1]), pts.at(-1)[2]]);
      // Taper out.
      if (!a.realPressure && pts.length > 4) for (let i = 1; i <= 3; i++) pts.at(-i)[2] = Math.round(pts.at(-i)[2] * (0.4 + 0.2 * (i - 1)) * 100) / 100;
      if (pts.length > 3) a.item.points = rdp(pts, 0.35 / cam.z);
    }
    ephemeral({ live: null }, true);
    const raw = { ...a.item, points: a.item.points };
    if (a.snapped) {
      // Two steps, so Ctrl+Z gives the hand-drawn version back.
      commit([{ id: raw.id, after: raw }], { send: false });
      commit([{ id: raw.id, after: a.preview }]);
      return;
    }
    if (smart && !a.hl) {
      const shape = recognize(raw.points, { zoom: cam.z, relaxed: false });
      if (shape) {
        snapTo(a, shape);
        commit([{ id: raw.id, after: raw }], { send: false });
        commit([{ id: raw.id, after: a.preview }]);
        return;
      }
    }
    commit([{ id: raw.id, after: raw }]);
  }

  // --- shapes ---
  function snapAngle(a, b, degrees = 15) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const step = (Math.PI / 180) * 15;
    const snapped = Math.round(ang / step) * step;
    if (Math.abs(snapped - ang) > (Math.PI / 180) * degrees) return b;
    const len = dist(a, b);
    return [r1(a[0] + Math.cos(snapped) * len), r1(a[1] + Math.sin(snapped) * len)];
  }

  function shapeFrom(a, b, shift, base) {
    if (base.type === 'line' || base.type === 'arrow') {
      const end = shift ? snapAngle(a, b, 90) : [r1(b[0]), r1(b[1])];
      return { ...base, points: [[r1(a[0]), r1(a[1])], end] };
    }
    let w = b[0] - a[0], hgt = b[1] - a[1];
    if (shift) { const m = Math.max(Math.abs(w), Math.abs(hgt)); w = Math.sign(w || 1) * m; hgt = Math.sign(hgt || 1) * m; }
    return { ...base, x: r1(Math.min(a[0], a[0] + w)), y: r1(Math.min(a[1], a[1] + hgt)), w: r1(Math.abs(w)), h: r1(Math.abs(hgt)) };
  }

  // --- eraser & laser ---
  function eraseAt(p) {
    const tol = 10 / cam.z;
    const gone = [];
    for (const it of items.values()) if (hit(it, p, tol)) gone.push(it);
    if (!gone.length) return;
    for (const it of gone) { items.delete(it.id); selection.delete(it.id); action.removed.push({ id: it.id, before: it, after: null }); }
    sendChanges(gone.map((it) => ({ id: it.id, item: null })));
    touched();
  }

  let laserBuf = [];
  function laserPoint(p) {
    const trail = lasers.get(ctx.me.id) ?? [];
    trail.push({ x: p[0], y: p[1], t: performance.now() });
    lasers.set(ctx.me.id, trail);
    laserBuf.push([r1(p[0]), r1(p[1])]);
    // Laser points must not be dropped by the "latest wins" throttle, so they're flushed in batches.
    if (laserBuf.length >= 3) { ctx.ephemeral({ laser: laserBuf }); laserBuf = []; }
    dirty();
  }

  // --- text ---
  function startText(p, existing) {
    const st = styles.text;
    const it = existing ?? { id: newId(), type: 'text', x: r1(p[0]), y: r1(p[1] - stylePx('text') / cam.z / 2), text: '', color: st.color, fontSize: r1(stylePx('text') / cam.z), z: topZ() };
    const ta = h('textarea', { class: 'wb-text-edit', spellcheck: false });
    ta.value = it.text;
    editingText = { item: it, ta, existing: !!existing };
    if (existing) { items.delete(it.id); touched(); }
    root.appendChild(ta);
    positionTextEditor();
    ta.addEventListener('input', positionTextEditor);
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); commitText(); }
    });
    ta.addEventListener('blur', () => setTimeout(() => { if (editingText?.ta === ta) commitText(); }, 0));
    setTimeout(() => ta.focus(), 0);
  }

  function positionTextEditor() {
    if (!editingText) return;
    const { item, ta } = editingText;
    const [sx, sy] = toScreen(item.x, item.y);
    const fs = item.fontSize * cam.z;
    Object.assign(ta.style, {
      left: `${sx}px`, top: `${sy}px`, font: FONT.replace('{px}', fs), color: ink(item.color), lineHeight: '1.25',
    });
    ta.style.height = '0px';
    ta.style.width = '0px';
    ta.style.height = `${Math.max(fs * 1.3, ta.scrollHeight)}px`;
    ta.style.width = `${Math.max(fs * 2, ta.scrollWidth + fs)}px`;
  }

  function commitText() {
    const ed = editingText;
    if (!ed) return;
    editingText = null;
    ed.ta.remove();
    const text = ed.ta.value.replace(/\s+$/, '');
    if (ed.existing) items.set(ed.item.id, ed.item); // put it back so the change is recorded against it
    if (text) commit([{ id: ed.item.id, after: { ...ed.item, text } }]);
    else if (ed.existing) commit([{ id: ed.item.id, after: null }]);
    canvas.focus({ preventScroll: true });
    touched();
  }

  // --- paste / drop / copy ---
  function placementPoint() {
    if (lastPointer) return lastPointer;
    return toWorld(canvas.clientWidth / 2, canvas.clientHeight / 2);
  }

  async function addImageFile(file, at) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { toast('That image couldn\'t be read', 'error'); URL.revokeObjectURL(url); return; }
    // Fit it into ~60% of the view, never bigger than its real pixels at this zoom.
    const maxW = (canvas.clientWidth * 0.6) / cam.z, maxH = (canvas.clientHeight * 0.6) / cam.z;
    const s = Math.min(1 / cam.z, maxW / img.naturalWidth, maxH / img.naturalHeight);
    const w = r1(img.naturalWidth * s), hh = r1(img.naturalHeight * s);
    const id = newId();
    const temp = { id, type: 'image', x: r1(at[0] - w / 2), y: r1(at[1] - hh / 2), w, h: hh, src: url, z: topZ(), _uploading: true };
    images.set(url, img);
    items.set(id, temp);
    touched();
    try {
      const name = file.name && file.name !== 'image.png' ? file.name : `screenshot-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
      const res = await uploadFile(new File([file], name, { type: file.type })).promise;
      const src = `/files/${res.id}/${encodeURIComponent(res.filename)}`;
      images.set(src, img);
      const cur = items.get(id) ?? temp; // it may have been moved meanwhile
      items.delete(id);
      const { _uploading, ...rest } = { ...cur, src };
      commit([{ id, after: rest }]);
      selection = new Set([id]);
      if (tool !== 'select') setTool('select'); else renderStylebar();
    } catch (e) {
      items.delete(id);
      touched();
      toast(`Couldn't upload the image: ${e.message}`, 'error');
    }
  }

  async function copySelection(cut = false) {
    const list = [...selection].map((id) => items.get(id)).filter(Boolean).map(clean);
    if (!list.length) return;
    try { await navigator.clipboard.writeText(`campfire-wb:${JSON.stringify(list)}`); } catch { internalClipboard = list; }
    internalClipboard = list;
    if (cut) deleteSelection();
  }
  let internalClipboard = null;

  function onPaste(e) {
    if (!root.isConnected || editingText || isTyping(e.target)) return;
    const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));
    if (files.length) {
      e.preventDefault();
      const at = placementPoint();
      files.forEach((f, i) => addImageFile(f, [at[0] + i * 30, at[1] + i * 30]));
      return;
    }
    const text = e.clipboardData?.getData('text/plain') ?? '';
    if (text.startsWith('campfire-wb:')) {
      e.preventDefault();
      try {
        const list = JSON.parse(text.slice(12));
        if (Array.isArray(list)) { selection = new Set(placeItems(list.filter((i) => i && i.type), { at: placementPoint() })); setTool('select'); }
      } catch { /* not ours after all */ }
      return;
    }
    if (text.trim()) {
      e.preventDefault();
      const at = placementPoint();
      const st = styles.text;
      const it = { id: newId(), type: 'text', x: r1(at[0]), y: r1(at[1]), text: text.slice(0, 5000), color: st.color, fontSize: r1(stylePx('text') / cam.z), z: topZ() };
      commit([{ id: it.id, after: it }]);
    }
  }
  document.addEventListener('paste', onPaste);

  root.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); root.classList.add('drop'); } });
  root.addEventListener('dragleave', (e) => { if (e.target === root || e.target === canvas) root.classList.remove('drop'); });
  root.addEventListener('drop', (e) => {
    root.classList.remove('drop');
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    e.preventDefault();
    const at = evWorld(e);
    files.forEach((f, i) => addImageFile(f, [at[0] + i * 30, at[1] + i * 30]));
  });

  // --- keyboard ---
  const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  function onKeyDown(e) {
    if (!root.isConnected || isTyping(e.target) || document.getElementById('modals')?.childElementCount) return;
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (e.code === 'Space' && !mod) { if (!spaceDown) { spaceDown = true; updateCursor(); } e.preventDefault(); return; }
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && k === 'y') { e.preventDefault(); redo(); return; }
    if (mod && k === 'a') { e.preventDefault(); setTool('select'); selection = new Set(items.keys()); renderStylebar(); dirty(); return; }
    if (mod && k === 'd') { e.preventDefault(); if (selection.size) duplicateSelection(); return; }
    if (mod && k === 'c') { if (selection.size) { e.preventDefault(); copySelection(); } return; }
    if (mod && k === 'x') { if (selection.size) { e.preventDefault(); copySelection(true); } return; }
    if (mod && k === 'v') {
      // The real paste event follows; if the system clipboard is unreadable, fall back to our own copy.
      if (internalClipboard && !navigator.clipboard) placeItems(internalClipboard, { at: placementPoint() });
      return;
    }
    if (mod && (k === '=' || k === '+')) { e.preventDefault(); zoomTo(cam.z * 1.25); return; }
    if (mod && k === '-') { e.preventDefault(); zoomTo(cam.z / 1.25); return; }
    if (mod && k === '0') { e.preventDefault(); zoomTo(1); return; }
    if (e.shiftKey && k === '1') { fitAll(); return; }
    if (mod || e.altKey) return;
    if ((k === 'delete' || k === 'backspace') && selection.size) { e.preventDefault(); deleteSelection(); return; }
    if (k === 'escape') { selection.clear(); if (tool !== 'select') setTool('select'); else renderStylebar(); dirty(); return; }
    if (k === ']' && selection.size) { reorder(true); return; }
    if (k === '[' && selection.size) { reorder(false); return; }
    if (selection.size && k.startsWith('arrow')) {
      e.preventDefault();
      const d = (e.shiftKey ? 20 : 2) / cam.z;
      const dx = k === 'arrowleft' ? -d : k === 'arrowright' ? d : 0;
      const dy = k === 'arrowup' ? -d : k === 'arrowdown' ? d : 0;
      commit([...selection].map((id) => ({ id, after: transformItem(items.get(id), { dx, dy }) })));
      return;
    }
    const t = TOOLS.find((x) => x.key === k);
    if (t) { setTool(t.id); return; }
    if (/^[1-9]$/.test(k) && STYLE_GROUP[tool]) {
      const group = STYLE_GROUP[tool];
      styles[group].color = COLORS[Number(k) - 1];
      localStorage.setItem('campfire.wb.styles', JSON.stringify(styles));
      renderStylebar();
    }
  }
  function onKeyUp(e) {
    if (e.code === 'Space') { spaceDown = false; updateCursor(); }
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  const onBlur = () => { spaceDown = false; updateCursor(); };
  window.addEventListener('blur', onBlur);

  // --- export / share / clear ---
  function renderToCanvas(scale = 2) {
    const all = [...items.values()].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
    const box = unionBox(all.map(bbox));
    if (!box) return null;
    const pad = 32;
    const s = Math.min(scale, 8000 / (box.w + pad * 2), 8000 / (box.h + pad * 2));
    const c = document.createElement('canvas');
    c.width = Math.ceil((box.w + pad * 2) * s);
    c.height = Math.ceil((box.h + pad * 2) * s);
    const x = c.getContext('2d');
    x.fillStyle = bgColor();
    x.fillRect(0, 0, c.width, c.height);
    if (theme === 'chalk') { x.fillStyle = x.createPattern(slateCanvas, 'repeat'); x.fillRect(0, 0, c.width, c.height); }
    x.setTransform(s, 0, 0, s, (pad - box.x) * s, (pad - box.y) * s);
    for (const it of all) drawItem(x, it, images);
    return c;
  }
  const boardBlob = () => new Promise((resolve) => {
    const c = renderToCanvas();
    if (!c) resolve(null); else c.toBlob(resolve, 'image/png');
  });
  const fileName = () => `${ctx.module.name.replace(/[^\w\- ]+/g, '').trim() || 'whiteboard'}.png`;

  async function exportPng() {
    const blob = await boardBlob();
    if (!blob) { toast('The board is empty'); return; }
    const a = h('a', { href: URL.createObjectURL(blob), download: fileName() });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function sendToChannel() {
    if (!items.size) { toast('The board is empty'); return; }
    const channels = sortedChannels('text');
    if (!channels.length) { toast('There are no text channels'); return; }
    const lastText = Number(localStorage.getItem('campfire.lastText'));
    const select = h('select', { class: 'input' }, channels.map((c) => h('option', { value: c.id, selected: c.id === lastText }, `# ${c.name}`)));
    const note = h('input', { class: 'input', placeholder: 'Say something about it (optional)', maxLength: 500 });
    openModal({
      title: 'Share the board',
      body: h('div', null,
        h('p', { class: 'muted' }, 'Posts a picture of the whole board.'),
        h('div', { class: 'field' }, h('label', null, 'Channel'), select),
        h('div', { class: 'field' }, h('label', null, 'Message'), note)),
      actions: [{ label: 'Cancel', kind: 'link' }, {
        label: 'Post',
        kind: 'primary',
        onClick: async () => {
          try {
            const blob = await boardBlob();
            const res = await uploadFile(new File([blob], fileName(), { type: 'image/png' })).promise;
            await call('message:send', { channelId: Number(select.value), content: note.value.trim(), attachmentIds: [res.id] });
            toast('Posted');
          } catch (e) { toast(e.message, 'error'); return false; }
        },
      }],
    });
  }

  async function clearBoard() {
    if (!items.size) return;
    if (!(await confirmDialog({ title: 'Clear the board', message: 'Erase everything on this board, for everyone? You can undo this until you leave the board.', confirmLabel: 'Clear' }))) return;
    commit([...items.keys()].map((id) => ({ id, after: null })), { send: false });
    ctx.send({ t: 'clear' }).catch((e) => toast(e.message, 'error'));
  }

  // --- sizing ---
  const ro = new ResizeObserver(() => dirty());
  ro.observe(canvas);

  renderToolbar();
  renderStylebar();
  updateHint();
  updateCursor();
  camChanged();
  if (!localStorage.getItem(camKey) && items.size) requestAnimationFrame(fitAll);
  setTimeout(() => canvas.focus({ preventScroll: true }), 0);

  // Testing hook (used by the end-to-end tests).
  root.__wb = { items, cam, setTool, commit, toWorld, selection: () => selection, live: () => [...remoteLive.values()], cursors: () => [...cursors.keys()] };

  return {
    destroy() {
      ctx.ephemeral({ cur: null, live: null, xf: null });
      ro.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(ephTimer);
      clearInterval(action?.holdTimer);
      document.removeEventListener('paste', onPaste);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      localStorage.setItem(camKey, JSON.stringify(cam));
      for (const src of images.keys()) if (src.startsWith('blob:')) URL.revokeObjectURL(src);
    },
  };
}
