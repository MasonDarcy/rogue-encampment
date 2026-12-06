import { h } from '../util.js';
import { state, on } from '../state.js';

/**
 * The Campsite: a little night-time diorama where everyone who's online has a guy hanging around
 * the fire. People who come online walk in from the edge of the clearing; people who leave walk
 * off. Everyone wanders and idles on their own; click the ground to walk *your* guy there
 * (friends in the campsite see it).
 *
 * Characters come from a sprite atlas (public/diorama/<name>.png + .json, made by
 * tools/make-sprite-atlas.py): 16 facing directions, walk and idle animations.
 * Everything else (ground, trees, logs, fire) is drawn here.
 *
 * Positions are in "world" units: x and y from 0 to 1 across the clearing, so they mean the
 * same place on every screen.
 */

const SPRITE = 'amazon';
const SPEED = 0.07; // world units per second
const WALK_FPS = 12;
const IDLE_FPS = 9;
const FIRE = { x: 0.5, y: 0.52 };

let atlasPromise = null;
function loadAtlas() {
  atlasPromise ??= Promise.all([
    fetch(`/diorama/${SPRITE}.json`).then((r) => r.json()),
    new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error('sprite failed to load')); img.src = `/diorama/${SPRITE}.png`; }),
  ]).then(([meta, img]) => ({ meta, img }));
  return atlasPromise;
}

// Deterministic randomness, so the scenery is the same for everybody.
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

// Scenery: trees around the edge, logs to sit on around the fire.
const R = rng(7);
const TREES = [];
for (let i = 0; i < 26; i++) {
  const a = (i / 26) * Math.PI * 2 + R() * 0.2;
  const rx = 0.47 + R() * 0.08, ry = 0.44 + R() * 0.08;
  TREES.push({ x: 0.5 + Math.cos(a) * rx, y: 0.5 + Math.sin(a) * ry, s: 0.7 + R() * 0.6, hue: R() });
}
for (let i = 0; i < 5; i++) TREES.push({ x: 0.12 + R() * 0.76, y: R() < 0.5 ? 0.07 + R() * 0.06 : 0.9 + R() * 0.05, s: 0.6 + R() * 0.5, hue: R() });
const LOGS = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return { x: FIRE.x + Math.cos(a) * 0.15, y: FIRE.y + Math.sin(a) * 0.1, a }; });

/** Is this a nice place to stand: inside the clearing, not in the fire or a log. */
function walkable(x, y) {
  const dx = (x - 0.5) / 0.4, dy = (y - 0.52) / 0.36;
  if (dx * dx + dy * dy > 1) return false;
  if (Math.hypot((x - FIRE.x) * 1.4, y - FIRE.y) < 0.075) return false;
  return true;
}
function randomSpot() {
  for (let i = 0; i < 50; i++) {
    const x = 0.12 + Math.random() * 0.76, y = 0.2 + Math.random() * 0.64;
    if (walkable(x, y)) return { x, y };
  }
  return { x: 0.5, y: 0.75 };
}
function edgeSpot() {
  const a = Math.random() * Math.PI * 2;
  return { x: 0.5 + Math.cos(a) * 0.62, y: 0.52 + Math.sin(a) * 0.6 };
}
const dirFor = (dx, dy) => ((Math.round((Math.atan2(-dx, dy) / (Math.PI * 2)) * 16) % 16) + 16) % 16;

export function mount(container, ctx) {
  const me = ctx.me.id;
  const canvas = h('canvas', { class: 'camp-canvas' });
  const count = h('span', { class: 'camp-count' });
  const root = h('div', { class: 'camp-root' }, canvas,
    h('div', { class: 'camp-hud' }, h('div', { class: 'camp-title' }, 'The Campsite'), count),
    h('div', { class: 'camp-hint' }, 'Click the ground to walk your guy around.'));
  container.appendChild(root);
  const g = canvas.getContext('2d');
  let atlas = null;
  let raf = 0;
  let last = performance.now();
  let ground = null; // pre-drawn background
  let W = 0, H = 0, dpr = 1;
  const walkers = new Map(); // userId -> walker
  const embers = [];

  function spawn(uid, entering) {
    const from = entering ? edgeSpot() : randomSpot();
    const to = randomSpot();
    const w = { uid, x: from.x, y: from.y, tx: to.x, ty: to.y, dir: 0, t: Math.random() * 10, idleUntil: 0, leaving: false, alpha: entering ? 0 : 1 };
    w.dir = dirFor(to.x - from.x, to.y - from.y);
    walkers.set(uid, w);
  }
  function syncPresence() {
    const online = new Set([...state.users.values()].filter((u) => u.online).map((u) => u.id));
    online.add(me);
    for (const uid of online) {
      const w = walkers.get(uid);
      if (!w) spawn(uid, walkers.size > 0);
      else if (w.leaving) { w.leaving = false; const s = randomSpot(); w.tx = s.x; w.ty = s.y; }
    }
    for (const [uid, w] of walkers) if (!online.has(uid) && !w.leaving) { w.leaving = true; const e = edgeSpot(); w.tx = e.x; w.ty = e.y; w.idleUntil = 0; }
    count.textContent = `${online.size} around the fire`;
  }

  // ---------------- drawing ----------------
  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    ground = drawGround();
  }
  const sx = (x) => x * W;
  const sy = (y) => y * H;
  const scale = () => Math.max(0.6, Math.min(1.4, H / 620));

  function drawGround() {
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    const x = c.getContext('2d');
    x.scale(dpr, dpr);
    const bg = x.createRadialGradient(sx(FIRE.x), sy(FIRE.y), 10, sx(FIRE.x), sy(FIRE.y), Math.max(W, H) * 0.75);
    bg.addColorStop(0, '#2b3a22'); bg.addColorStop(0.5, '#18241a'); bg.addColorStop(1, '#070b0a');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // Trodden earth around the fire.
    const dirt = x.createRadialGradient(sx(FIRE.x), sy(FIRE.y), 4, sx(FIRE.x), sy(FIRE.y), H * 0.3);
    dirt.addColorStop(0, 'rgba(92,68,44,.75)'); dirt.addColorStop(1, 'rgba(60,46,30,0)');
    x.fillStyle = dirt;
    x.beginPath(); x.ellipse(sx(FIRE.x), sy(FIRE.y), W * 0.24, H * 0.24, 0, 0, Math.PI * 2); x.fill();
    // Grass tufts and pebbles (seeded, so everyone sees the same).
    const r = rng(42);
    for (let i = 0; i < 900; i++) {
      const px = r() * W, py = r() * H, k = r();
      x.fillStyle = k < 0.8 ? `rgba(${60 + r() * 40},${90 + r() * 50},${50 + r() * 20},${0.25 + r() * 0.35})` : `rgba(150,140,120,${0.2 + r() * 0.2})`;
      if (k < 0.8) { x.fillRect(px, py, 1, 3); x.fillRect(px + 2, py + 1, 1, 2); } else x.fillRect(px, py, 2, 2);
    }
    // Stars above the treeline.
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,240,${0.2 + r() * 0.5})`; x.fillRect(r() * W, r() * H * 0.08, 1, 1); }
    return c;
  }

  function drawTree(t) {
    const s = scale() * t.s;
    const bx = sx(t.x), by = sy(t.y);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.beginPath(); g.ellipse(bx, by, 22 * s, 7 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3b2a1c'; g.fillRect(bx - 4 * s, by - 18 * s, 8 * s, 18 * s);
    const greens = [['#16301f', '#1f4229'], ['#1a3524', '#24492f'], ['#132a1d', '#1c3b26']][Math.floor(t.hue * 3)];
    for (let i = 0; i < 3; i++) {
      const w = (30 - i * 7) * s, top = by - (30 + i * 22) * s - 26 * s, bot = by - (14 + i * 20) * s;
      g.fillStyle = greens[i % 2];
      g.beginPath(); g.moveTo(bx, top); g.lineTo(bx + w, bot); g.lineTo(bx - w, bot); g.closePath(); g.fill();
    }
    // Firelight on the side facing the fire.
    const lit = Math.max(0, 1 - Math.hypot(t.x - FIRE.x, t.y - FIRE.y) / 0.6);
    if (lit > 0) {
      g.fillStyle = `rgba(255,140,50,${0.18 * lit})`;
      const side = t.x < FIRE.x ? 1 : -1;
      g.beginPath(); g.moveTo(bx, by - 96 * s); g.lineTo(bx + side * 24 * s, by - 14 * s); g.lineTo(bx, by - 14 * s); g.closePath(); g.fill();
    }
  }
  function drawLog(l) {
    const s = scale();
    g.save();
    g.translate(sx(l.x), sy(l.y));
    g.rotate(l.a + Math.PI / 2);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-26 * s, -3 * s, 52 * s, 12 * s);
    g.fillStyle = '#5a3d25'; g.fillRect(-26 * s, -7 * s, 52 * s, 12 * s);
    g.fillStyle = '#6e4b2e'; g.fillRect(-26 * s, -7 * s, 52 * s, 4 * s);
    g.fillStyle = '#c49a6c'; g.fillRect(-28 * s, -7 * s, 4 * s, 12 * s); g.fillRect(24 * s, -7 * s, 4 * s, 12 * s);
    g.restore();
  }
  function drawFire(now) {
    const s = scale();
    const fx = sx(FIRE.x), fy = sy(FIRE.y);
    const flick = 0.85 + Math.sin(now / 90) * 0.06 + Math.sin(now / 37) * 0.05;
    // Glow on the ground.
    g.save();
    g.globalCompositeOperation = 'lighter';
    const glow = g.createRadialGradient(fx, fy, 4, fx, fy, 170 * s * flick);
    glow.addColorStop(0, 'rgba(255,150,60,.35)'); glow.addColorStop(1, 'rgba(255,90,20,0)');
    g.fillStyle = glow; g.beginPath(); g.ellipse(fx, fy, 200 * s * flick, 130 * s * flick, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    // Stones and wood.
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.fillStyle = i % 2 ? '#5e5a55' : '#77716a'; g.beginPath(); g.ellipse(fx + Math.cos(a) * 22 * s, fy + Math.sin(a) * 9 * s, 6 * s, 4 * s, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#3a2516'; g.save(); g.translate(fx, fy - 2 * s); g.rotate(0.5); g.fillRect(-16 * s, -3 * s, 32 * s, 6 * s); g.rotate(-1); g.fillRect(-16 * s, -3 * s, 32 * s, 6 * s); g.restore();
    // Flames: stacked, flickering pixel blocks.
    g.save();
    g.globalCompositeOperation = 'lighter';
    const cols = ['#ff3d00', '#ff7a00', '#ffb300', '#ffe08a'];
    for (let layer = 0; layer < 4; layer++) {
      for (let i = -3; i <= 3; i++) {
        const hgt = (34 - Math.abs(i) * 7 - layer * 6) * s * (0.8 + 0.35 * Math.sin(now / (70 + layer * 13) + i * 1.7));
        if (hgt <= 0) continue;
        g.fillStyle = cols[layer];
        g.globalAlpha = 0.55 + layer * 0.1;
        const px = Math.round(fx + i * 4 * s - 2 * s), w = Math.max(2, 4 * s);
        g.fillRect(px, fy - 4 * s - hgt, w, hgt);
      }
    }
    g.restore();
  }
  function stepEmbers(dt) {
    if (Math.random() < dt * 9) embers.push({ x: FIRE.x + (Math.random() - 0.5) * 0.02, y: FIRE.y - 0.03, vx: (Math.random() - 0.5) * 0.02, vy: -0.06 - Math.random() * 0.06, life: 1 });
    for (const e of embers) { e.x += e.vx * dt; e.y += e.vy * dt; e.vx += (Math.random() - 0.5) * 0.05 * dt; e.life -= dt * 0.7; }
    while (embers.length && embers[0].life <= 0) embers.shift();
  }
  function drawEmbers() {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const e of embers) { g.fillStyle = `rgba(255,${120 + e.life * 100},40,${e.life})`; g.fillRect(sx(e.x), sy(e.y), 2, 2); }
    g.restore();
  }

  function drawWalker(w) {
    const { meta, img } = atlas;
    const moving = Math.hypot(w.tx - w.x, w.ty - w.y) > 0.003 && performance.now() > w.idleUntil;
    const anim = moving ? meta.anims.walk : meta.anims.idle;
    const frame = Math.floor(w.t * (moving ? WALK_FPS : IDLE_FPS)) % anim.frames;
    const [cw, ch] = meta.cell;
    const [ax, ay] = meta.anchor;
    const s = scale() * 1.15;
    const px = sx(w.x), py = sy(w.y);
    g.globalAlpha = w.alpha;
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.beginPath(); g.ellipse(px, py, 14 * s, 5 * s, 0, 0, Math.PI * 2); g.fill();
    const u = state.users.get(w.uid);
    if (w.uid === me) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, py, 17 * s, 6.5 * s, 0, 0, Math.PI * 2); g.stroke(); }
    g.imageSmoothingEnabled = false;
    g.drawImage(img, (anim.col + frame) * cw, w.dir * ch, cw, ch, Math.round(px - ax * s), Math.round(py - ay * s), Math.round(cw * s), Math.round(ch * s));
    // Firelight on the character.
    const lit = Math.max(0, 1 - Math.hypot(w.x - FIRE.x, w.y - FIRE.y) / 0.45);
    g.globalAlpha = w.alpha;
    // Name tag.
    const name = u?.displayName ?? 'someone';
    g.font = '600 12px "Segoe UI", system-ui, sans-serif';
    const tw = g.measureText(name).width;
    const ty = py - (ay + 6) * s;
    g.fillStyle = `rgba(10,12,14,${0.55 + 0.2 * (1 - lit)})`;
    g.beginPath(); g.roundRect(px - tw / 2 - 6, ty - 15, tw + 12, 18, 9); g.fill();
    g.fillStyle = u?.color ?? '#fff';
    g.fillText(name, px - tw / 2, ty - 2);
    g.globalAlpha = 1;
  }

  // ---------------- simulation ----------------
  function step(dt, now) {
    for (const [uid, w] of walkers) {
      w.t += dt;
      w.alpha = w.leaving ? Math.max(0, w.alpha - dt * 0.8 * (Math.hypot(w.tx - w.x, w.ty - w.y) < 0.12 ? 1 : 0)) : Math.min(1, w.alpha + dt * 1.5);
      if (now < w.idleUntil) continue;
      const dx = w.tx - w.x, dy = w.ty - w.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.004) {
        if (w.leaving) { if (w.alpha <= 0.01) walkers.delete(uid); continue; }
        // Arrived where someone walked them: stay there (for a couple of minutes, then wander again).
        if (w.manual) { w.manual = false; w.idleUntil = now + 120000; w.dir = dirFor(FIRE.x - w.x, FIRE.y - w.y); continue; }
        // Arrived: idle a while, then wander somewhere else.
        w.idleUntil = now + 2500 + Math.random() * 7000;
        const s = randomSpot(); w.tx = s.x; w.ty = s.y;
        w.dir = dirFor(FIRE.x - w.x, FIRE.y - w.y); // face the fire while resting
        continue;
      }
      const v = Math.min(d, SPEED * dt);
      w.x += (dx / d) * v; w.y += (dy / d) * v;
      w.dir = dirFor(dx, dy);
    }
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!atlas) { raf = requestAnimationFrame(frame); return; }
    step(dt, now);
    stepEmbers(dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(ground, 0, 0, W, H);
    // Everything that stands up, back to front.
    const things = [
      ...TREES.map((t) => ({ y: t.y, draw: () => drawTree(t) })),
      ...LOGS.map((l) => ({ y: l.y, draw: () => drawLog(l) })),
      { y: FIRE.y, draw: () => drawFire(now) },
      ...[...walkers.values()].map((w) => ({ y: w.y, draw: () => drawWalker(w) })),
    ].sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();
    drawEmbers();
    // Night vignette.
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    v.addColorStop(0, 'rgba(0,0,10,0)'); v.addColorStop(1, 'rgba(0,0,10,.55)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    raf = requestAnimationFrame(frame);
  }

  // ---------------- you ----------------
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    let x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (!walkable(x, y)) {
      // Clicked off the clearing (or into the fire): go to the nearest good spot on the way.
      for (let k = 1; k > 0; k -= 0.05) { const nx = 0.5 + (x - 0.5) * k, ny = 0.52 + (y - 0.52) * k; if (walkable(nx, ny)) { x = nx; y = ny; break; } }
    }
    const w = walkers.get(me);
    if (!w) return;
    w.tx = x; w.ty = y; w.idleUntil = 0; w.manual = true;
    ctx.ephemeral({ t: 'go', x, y, fx: w.x, fy: w.y });
  });
  ctx.onEphemeral((d, from) => {
    if (d?.t !== 'go' || from === me) return;
    const w = walkers.get(from);
    if (!w) return;
    const n = (v) => Math.max(0, Math.min(1, Number(v) || 0));
    // Snap to where they really are if this screen had them somewhere else.
    if (Math.hypot(n(d.fx) - w.x, n(d.fy) - w.y) > 0.15) { w.x = n(d.fx); w.y = n(d.fy); }
    w.tx = n(d.x); w.ty = n(d.y); w.idleUntil = 0; w.manual = true;
  });

  root.__camp = { walkers, me }; // for tests and poking around in DevTools
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();
  syncPresence();
  const offUsers = on('users', syncPresence);
  loadAtlas().then((a) => { atlas = a; }).catch((e) => { root.appendChild(h('div', { class: 'stage-empty' }, `Couldn't load the characters: ${e.message}`)); });
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      offUsers();
      root.remove();
    },
  };
}
