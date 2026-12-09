import { h } from '../util.js';
import { api } from '../api.js';

/**
 * TTC Platform: a Toronto subway platform. A dark platform screen carries the time, the weather in
 * the city and how Lines 1 and 2 are running (the TTC's own service alerts, through /api/ttc);
 * under it a little pixel-art Toronto Rocket calls at Lawrence, Eglinton and Bloor-Yonge in turn.
 * The train follows the real subway: slower through slow zones, a long wait with a blinking amber
 * light when there are delays, and no train at all when service is suspended.
 *
 * Nothing here is shared: everyone sees the same live feeds, so the activity has no server state.
 */

const STOPS = [
  { name: 'Lawrence', line: '1' },
  { name: 'Eglinton', line: '1' },
  { name: 'Bloor-Yonge', line: '1' },
];

const SAID = {
  normal: 'Lines 1 and 2: regular service',
  slow: 'Lines 1 and 2: slow zones, otherwise moving',
  delay: 'Subway delays',
  stopped: 'No subway service on part of the line',
};

const POLL_MS = 60_000;

const clock = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit' }).format(new Date());

export function mount(container, ctx) {
  const timeEl = h('span', { class: 'ttc-clock' }, clock());
  const weatherEl = h('span', { class: 'ttc-weather' }, 'Toronto');
  const subwayText = h('span', { class: 'ttc-subway-text' }, '…');
  const subwayEl = h('span', { class: 'ttc-subway is-normal' },
    h('span', { class: 'ttc-bullet is-1' }, '1'), h('span', { class: 'ttc-bullet is-2' }, '2'), subwayText);
  const canvas = h('canvas', { class: 'ttc-train', role: 'img', 'aria-label': 'A subway train' });
  const planned = h('p', { class: 'ttc-planned' });
  const fine = h('p', { class: 'ttc-fine' },
    h('a', { href: 'https://www.ttc.ca/service-alerts', target: '_blank', rel: 'noopener noreferrer' }, 'All TTC service alerts'));
  const root = h('div', { class: 'ttc-root' },
    h('div', { class: 'ttc-platform' }, h('div', { class: 'ttc-screen', role: 'status' }, timeEl, weatherEl, subwayEl), canvas),
    planned, fine);
  container.append(root);

  let status = 'normal';
  const train = pixelTrain(canvas, STOPS, () => status);

  const show = (d) => {
    const w = d.weather;
    if (w) {
      const t = Math.round(w.tempC), f = Math.round(w.feelsC);
      weatherEl.textContent = `Toronto ${t}° · ${w.description}${f !== t ? ` · feels ${f}°` : ''}`;
    }
    if (d.subway) {
      status = d.subway.status;
      subwayEl.className = `ttc-subway is-${status}`;
      subwayEl.title = d.subway.headline ?? '';
      // The TTC starts headlines with the line ("Line 1 Yonge-University: ..."); the bullets already say it.
      subwayText.textContent = d.subway.headline && status !== 'normal' ? d.subway.headline.replace(/^[^:]{1,40}:\s*/, '') : SAID[status];
      planned.textContent = d.subway.planned ? `Planned: ${d.subway.planned.replace(/^([^:]{1,40}):\s*/, '$1 · ')}` : '';
    } else {
      subwayText.textContent = 'Subway status unavailable';
    }
    canvas.setAttribute('aria-label', `A subway train calling at ${STOPS.map((s) => s.name).join(', ')}. ${d.subway ? SAID[status] : ''}`);
  };

  let alive = true, loaded = false;
  const load = () => api.get('/api/ttc')
    .then((d) => { if (alive) { loaded = true; show(d); } })
    .catch(() => { if (alive && !loaded) subwayText.textContent = 'Can\'t reach Campfire'; });
  load();
  const poll = setInterval(load, POLL_MS);
  const tick = setInterval(() => { timeEl.textContent = clock(); }, 15_000);

  return {
    destroy() {
      alive = false;
      clearInterval(poll);
      clearInterval(tick);
      train.stop();
    },
  };
}

/* ---------- the pixel train ---------- */

/*
 * Drawn at half resolution and scaled up, so every pixel is a crisp 2×2. It pulls in, opens its
 * doors, waits and goes, then the next station.
 */
const SCALE = 2;
const H = 40;

// A tiny bitmap font, five pixels tall.
const GLYPHS = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'], Q: ['.#.', '#.#', '#.#', '#.#', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'], '-': ['...', '...', '###', '...', '...'],
  ' ': ['..', '..', '..', '..', '..'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'],
  '!': ['#', '#', '#', '.', '#'],
};

const textWidth = (s) => [...s.toUpperCase()].reduce((w, c) => w + (GLYPHS[c]?.[0]?.length ?? 3) + 1, -1);

function text(ctx, s, x, y, color) {
  ctx.fillStyle = color;
  let cx = x;
  for (const c of s.toUpperCase()) {
    const g = GLYPHS[c] ?? GLYPHS[' '];
    g.forEach((row, ry) => [...row].forEach((p, rx) => p === '#' && ctx.fillRect(cx + rx, y + ry, 1, 1)));
    cx += g[0].length + 1;
  }
}

const LINE_COLOUR = { 1: '#f8c300', 2: '#00923f' };

const CAR = 56;
const CARS = 3;
const TRAIN = CAR * CARS + (CARS - 1) * 2;
const DOORS = [6, 21, 45];

function drawTrain(ctx, x, y, open) {
  for (let c = 0; c < CARS; c++) {
    const cx = Math.round(x + c * (CAR + 2));
    // Body: brushed steel, a darker roof line and skirt.
    ctx.fillStyle = '#c9ced4';
    ctx.fillRect(cx, y, CAR, 17);
    ctx.fillStyle = '#9aa1a9';
    ctx.fillRect(cx, y, CAR, 2);
    ctx.fillRect(cx, y + 15, CAR, 2);
    ctx.fillStyle = '#e6e9ec';
    ctx.fillRect(cx, y + 2, CAR, 1);
    // Window band, lit inside.
    ctx.fillStyle = '#3a4048';
    ctx.fillRect(cx + 1, y + 4, CAR - 2, 5);
    ctx.fillStyle = '#e8eef2';
    for (let wx = cx + 3; wx < cx + CAR - 4; wx += 6) ctx.fillRect(wx, y + 5, 4, 3);
    // Red stripe.
    ctx.fillStyle = '#da251d';
    ctx.fillRect(cx, y + 10, CAR, 1);
    // Doors, sliding apart when open.
    for (const d of DOORS) {
      const dx = cx + d;
      const gap = Math.round(open * 3);
      ctx.fillStyle = '#20242a';
      ctx.fillRect(dx, y + 3, 6, 12);
      ctx.fillStyle = '#b4bac1';
      ctx.fillRect(dx - gap, y + 3, 3, 12);
      ctx.fillRect(dx + 3 + gap, y + 3, 3, 12);
      ctx.fillStyle = '#e8eef2';
      ctx.fillRect(dx - gap, y + 5, 3, 3);
      ctx.fillRect(dx + 3 + gap, y + 5, 3, 3);
    }
    // The TTC logo on the wide panel between the middle doors.
    const lx = cx + 30;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx - 1, y + 9, 13, 6);
    text(ctx, 'TTC', lx, y + 10, '#da251d');
    // Wheels and couplers.
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(cx + 4, y + 17, 8, 2);
    ctx.fillRect(cx + CAR - 12, y + 17, 8, 2);
    if (c < CARS - 1) ctx.fillRect(cx + CAR, y + 9, 2, 3);
  }
  // Cab ends: a dark windscreen and a headlight, front and back.
  ctx.fillStyle = '#1e2329';
  ctx.fillRect(Math.round(x), y + 3, 2, 7);
  ctx.fillRect(Math.round(x + TRAIN - 2), y + 3, 2, 7);
  ctx.fillStyle = '#fff2b0';
  ctx.fillRect(Math.round(x + TRAIN - 1), y + 12, 1, 2);
  ctx.fillStyle = '#ff5040';
  ctx.fillRect(Math.round(x), y + 12, 1, 2);
}

function phasesFor(status) {
  const slow = status === 'slow' ? 1.5 : 1;
  return [
    { name: 'arrive', ms: 4200 * slow },
    { name: 'open', ms: 700 },
    { name: 'dwell', ms: status === 'delay' ? 9000 : 3200 },
    { name: 'close', ms: 700 },
    { name: 'leave', ms: 3600 * slow },
    { name: 'gap', ms: 2200 },
  ];
}

const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t ** 3;

function pixelTrain(canvas, stops, getStatus) {
  const ctx = canvas.getContext('2d');
  const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let W = 120;
  const resize = () => {
    W = Math.max(80, Math.floor(canvas.getBoundingClientRect().width / SCALE));
    canvas.width = W;
    canvas.height = H;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let stop = 0;
  let phase = 0;
  let phaseStart = performance.now();
  let raf = 0;
  let last = 0;

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 20) return; // 20 fps is plenty for pixels
    last = now;
    const st = getStatus();
    const phases = phasesFor(st);
    if (!reduced && now - phaseStart > phases[phase].ms) {
      phaseStart = now;
      phase = (phase + 1) % phases.length;
      if (phase === 0) stop = (stop + 1) % stops.length;
    }
    const p = phases[phase];
    const t = reduced ? 1 : Math.min(1, (now - phaseStart) / p.ms);
    const here = stops[stop];

    // Wall: cream tiles with the line's colour band, like a TTC station.
    ctx.fillStyle = '#e9e2d0';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d8cfba';
    for (let ty = 0; ty < 22; ty += 4) for (let tx = (ty / 4) % 2 ? 2 : 0; tx < W; tx += 4) ctx.fillRect(tx, ty, 1, 1);
    ctx.fillStyle = LINE_COLOUR[here.line];
    ctx.fillRect(0, 2, W, 2);

    // Station sign: a dark plate with the line bullet and the name.
    const name = here.name.toUpperCase();
    const sw = textWidth(name) + 14;
    const sx = Math.round((W - sw) / 2);
    ctx.fillStyle = '#23262b';
    ctx.fillRect(sx, 5, sw, 9);
    ctx.fillStyle = LINE_COLOUR[here.line];
    ctx.fillRect(sx + 2, 6, 7, 7);
    ctx.fillRect(sx + 3, 5, 5, 9);
    text(ctx, here.line, sx + 4, 7, here.line === '1' ? '#23262b' : '#ffffff');
    text(ctx, name, sx + 12, 7, '#ffffff');
    // Delays: a blinking amber light by the sign. Suspended: a steady red one.
    if (st === 'delay' && Math.floor(now / 500) % 2 === 0) {
      ctx.fillStyle = '#f0a020';
      ctx.fillRect(sx + sw + 3, 7, 3, 5);
    }
    if (st === 'stopped') {
      ctx.fillStyle = '#d83020';
      ctx.fillRect(sx + sw + 3, 7, 3, 5);
    }

    // Track bed and rails.
    ctx.fillStyle = '#4a4540';
    ctx.fillRect(0, 22, W, 14);
    ctx.fillStyle = '#7d756c';
    ctx.fillRect(0, 33, W, 1);

    // The train, unless service is suspended.
    if (st !== 'stopped') {
      const stopX = Math.round(W / 2 - CAR * 1.5 - 2);
      let x;
      let open = 0;
      if (p.name === 'arrive') x = -TRAIN + (stopX + TRAIN) * easeOut(t);
      else if (p.name === 'leave') x = stopX + (W + 4 - stopX) * easeIn(t);
      else if (p.name === 'gap') x = W + 10;
      else {
        x = stopX;
        open = p.name === 'open' ? t : p.name === 'dwell' ? 1 : p.name === 'close' ? 1 - t : 0;
      }
      if (reduced) { x = stopX; open = 0; }
      drawTrain(ctx, x, 16, open);
    }

    // Platform edge in front: the yellow safety strip with its raised dots.
    ctx.fillStyle = '#f2c200';
    ctx.fillRect(0, 34, W, 3);
    ctx.fillStyle = '#c99d00';
    for (let dx = 1; dx < W; dx += 3) ctx.fillRect(dx, 35, 1, 1);
    ctx.fillStyle = '#b9b2a6';
    ctx.fillRect(0, 37, W, 3);
  };
  raf = requestAnimationFrame(frame);
  return { stop() { cancelAnimationFrame(raf); ro.disconnect(); } };
}
