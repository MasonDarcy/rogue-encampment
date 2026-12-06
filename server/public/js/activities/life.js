import { h, add, toast } from '../util.js';
import { icon } from '../icons.js';

/**
 * Conway's Game of Life. The server runs the simulation so everyone sees the same world; this
 * draws it and sends edits. Click or drag to draw cells (starting on a live cell erases), or
 * pick a pattern and click to stamp it. The world wraps around at the edges.
 */

// Patterns as rows of '.' (dead) and 'O' (alive).
const PATTERNS = {
  Glider: ['.O.', '..O', 'OOO'],
  'Spaceship': ['.O..O', 'O....', 'O...O', 'OOOO.'],
  Pulsar: [
    '..OOO...OOO..', '.............', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '..OOO...OOO..', '.............',
    '..OOO...OOO..', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '.............', '..OOO...OOO..'],
  'Glider gun': [
    '........................O...........', '......................O.O...........', '............OO......OO............OO',
    '...........O...O....OO............OO', 'OO........O.....O...OO..............', 'OO........O...O.OO....O.O...........',
    '..........O.....O.......O...........', '...........O...O....................', '............OO......................'],
  'R-pentomino': ['.OO', 'OO.', '.O.'],
  Acorn: ['.O.....', '...O...', 'OO..OOO'],
  'Pentadecathlon': ['..O....O..', 'OO.OOOO.OO', '..O....O..'],
};

const cellsOf = (rows) => {
  const out = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'O') out.push([x, y]); }));
  return { cells: out, w: Math.max(...rows.map((r) => r.length)), h: rows.length };
};

export function mount(container, ctx) {
  let W = 96, H = 60;
  let cells = new Uint8Array(W * H);
  let running = false, ms = 120, gen = 0;
  let pattern = null; // name of the pattern being stamped
  let hover = null;
  let paint = null; // { alive, done:Set }

  const canvas = h('canvas', { class: 'life-canvas' });
  const g = canvas.getContext('2d');
  const playBtn = h('button', { class: 'life-btn primary', onclick: () => ctx.send({ t: 'run', on: !running }).catch(fail) });
  const genLabel = h('span', { class: 'life-stat' });
  const popLabel = h('span', { class: 'life-stat' });
  const speed = h('input', { type: 'range', min: 0, max: 100, class: 'life-speed', title: 'Speed' });
  // Slider position -> delay, on a log scale so both ends are useful.
  const toMs = (v) => Math.round(1000 * Math.pow(30 / 1000, v / 100));
  const fromMs = (m) => Math.round((Math.log(m / 1000) / Math.log(30 / 1000)) * 100);
  speed.addEventListener('change', () => ctx.send({ t: 'speed', ms: toMs(Number(speed.value)) }).catch(fail));
  const patternBox = h('div', { class: 'life-patterns' });

  const bar = h('div', { class: 'life-bar' },
    playBtn,
    h('button', { class: 'life-btn', title: 'Advance one generation', onclick: () => ctx.send({ t: 'step' }).catch(fail) }, icon('stepFwd', 18), 'Step'),
    h('button', { class: 'life-btn', title: 'Fill the world randomly', onclick: () => ctx.send({ t: 'random' }).catch(fail) }, icon('shuffle', 18), 'Random'),
    h('button', { class: 'life-btn', title: 'Kill every cell', onclick: () => ctx.send({ t: 'clear' }).catch(fail) }, icon('trash', 18), 'Clear'),
    h('label', { class: 'life-speed-wrap' }, 'Slow', speed, 'Fast'),
    h('div', { style: { flex: 1 } }),
    genLabel, popLabel);
  const side = h('div', { class: 'life-side' },
    h('div', { class: 'wb-label' }, 'Patterns'),
    h('p', { class: 'life-help' }, 'Pick one, then click the world to drop it in. Right-click or Esc to stop.'),
    patternBox,
    h('div', { class: 'wb-label' }, 'Rules'),
    h('p', { class: 'life-help' }, 'A live cell with 2 or 3 live neighbours survives. A dead cell with exactly 3 comes alive. Everything else dies or stays dead.'));
  const root = h('div', { class: 'life-root' }, bar, h('div', { class: 'life-main' }, h('div', { class: 'life-stage' }, canvas), side));
  container.appendChild(root);

  function fail(e) { toast(e.message, 'error'); }

  function renderPatterns() {
    patternBox.innerHTML = '';
    for (const name of Object.keys(PATTERNS)) {
      const p = cellsOf(PATTERNS[name]);
      const thumb = h('canvas', { width: 48, height: 32 });
      const t = thumb.getContext('2d');
      const s = Math.min(44 / p.w, 28 / p.h);
      t.fillStyle = '#57f287';
      for (const [x, y] of p.cells) t.fillRect(24 - (p.w * s) / 2 + x * s, 16 - (p.h * s) / 2 + y * s, Math.max(1, s - 0.5), Math.max(1, s - 0.5));
      patternBox.appendChild(h('button', {
        class: `life-pattern ${pattern === name ? 'active' : ''}`,
        onclick: () => { pattern = pattern === name ? null : name; renderPatterns(); draw(); },
      }, thumb, h('span', null, name)));
    }
  }

  function applyState(s) {
    W = s.w; H = s.h;
    const bytes = Uint8Array.from(atob(s.cells || ''), (c) => c.charCodeAt(0));
    cells = new Uint8Array(W * H);
    for (let i = 0; i < cells.length; i++) cells[i] = (bytes[i >> 3] >> (i & 7)) & 1;
    running = s.running;
    ms = s.ms;
    gen = s.gen;
    renderBar();
    draw();
  }

  function renderBar() {
    playBtn.innerHTML = '';
    add(playBtn, icon(running ? 'pause' : 'play', 18), running ? 'Pause' : 'Play');
    if (document.activeElement !== speed) speed.value = fromMs(ms);
    genLabel.textContent = `Generation ${gen}`;
    let pop = 0;
    for (const c of cells) pop += c;
    popLabel.textContent = `${pop} alive`;
  }

  function layout() {
    const stage = canvas.parentElement;
    const cs = Math.max(2, Math.floor(Math.min(stage.clientWidth / W, stage.clientHeight / H)));
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${cs * W}px`;
    canvas.style.height = `${cs * H}px`;
    canvas.width = cs * W * dpr;
    canvas.height = cs * H * dpr;
    draw();
  }

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const cs = canvas.width / W / dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#111214';
    g.fillRect(0, 0, W * cs, H * cs);
    if (cs >= 6) {
      g.strokeStyle = 'rgba(255,255,255,.045)';
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 1; x < W; x++) { g.moveTo(x * cs + 0.5, 0); g.lineTo(x * cs + 0.5, H * cs); }
      for (let y = 1; y < H; y++) { g.moveTo(0, y * cs + 0.5); g.lineTo(W * cs, y * cs + 0.5); }
      g.stroke();
    }
    g.fillStyle = '#57f287';
    const pad = cs >= 6 ? 1 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cells[y * W + x]) g.fillRect(x * cs + pad, y * cs + pad, cs - pad * 2, cs - pad * 2);
    if (hover) {
      g.fillStyle = 'rgba(255,255,255,.35)';
      for (const [x, y] of stampCells(hover)) g.fillRect(((x % W) + W) % W * cs, ((y % H) + H) % H * cs, cs, cs);
    }
  }

  function stampCells([cx, cy]) {
    if (!pattern) return [[cx, cy]];
    const p = cellsOf(PATTERNS[pattern]);
    const ox = cx - Math.floor(p.w / 2), oy = cy - Math.floor(p.h / 2);
    return p.cells.map(([x, y]) => [ox + x, oy + y]);
  }

  const cellAt = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * W);
    const y = Math.floor(((e.clientY - r.top) / r.height) * H);
    return x >= 0 && y >= 0 && x < W && y < H ? [x, y] : null;
  };
  const idx = ([x, y]) => (((y % H) + H) % H) * W + (((x % W) + W) % W);

  let pending = [];
  let flushTimer = null;
  function queuePaint(list, alive) {
    for (const c of list) { const i = idx(c); cells[i] = alive ? 1 : 0; pending.push(i); }
    draw();
    if (!flushTimer) flushTimer = setTimeout(flush, 40);
  }
  function flush() {
    flushTimer = null;
    if (!pending.length || !paint) return;
    ctx.send({ t: 'paint', cells: pending, alive: paint.alive }).catch(fail);
    pending = [];
  }

  canvas.addEventListener('pointerdown', (e) => {
    const c = cellAt(e);
    if (!c) return;
    if (e.button === 2) { pattern = null; renderPatterns(); draw(); return; }
    if (e.button !== 0) return;
    if (pattern) {
      paint = { alive: true };
      queuePaint(stampCells(c), true);
      flush();
      paint = null;
      return;
    }
    try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    paint = { alive: !cells[idx(c)], last: c };
    queuePaint([c], paint.alive);
  });
  canvas.addEventListener('pointermove', (e) => {
    const c = cellAt(e);
    hover = pattern ? c : null;
    if (paint && c) {
      // Fill in the cells between samples so fast drags make solid lines.
      const [x0, y0] = paint.last, [x1, y1] = c;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      const line = [];
      for (let i = 1; i <= n; i++) line.push([Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
      paint.last = c;
      if (line.length) queuePaint(line, paint.alive);
    } else if (pattern) draw();
  });
  const end = () => { if (paint) { flush(); paint = null; } };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { hover = null; draw(); });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const onKey = (e) => {
    if (!root.isConnected || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Escape' && pattern) { pattern = null; renderPatterns(); draw(); }
  };
  window.addEventListener('keydown', onKey);

  ctx.onOp((op) => { if (op.t === 'state' && !paint) applyState(op); });

  const ro = new ResizeObserver(layout);
  ro.observe(canvas.parentElement);
  renderPatterns();
  applyState(ctx.snapshot);

  return {
    destroy() {
      ro.disconnect();
      clearTimeout(flushTimer);
      window.removeEventListener('keydown', onKey);
    },
  };
}
