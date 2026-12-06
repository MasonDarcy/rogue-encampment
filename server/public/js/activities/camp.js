import { h, toast } from '../util.js';
import { state, on } from '../state.js';

/**
 * The Campsite: a little night-time diorama where everyone who's online has a character
 * hanging around the fire. Arrivals walk in from the treeline (or materialise, for the Spirit),
 * people who leave walk off (or fade away). Everyone wanders and idles; click the ground to walk
 * *your* character there (friends in the campsite see it). Pick your character at the top left:
 * the choice is saved on the server, so everyone sees the same.
 *
 * Art: character atlases (public/diorama/<name>.png + .json, by tools/make-sprite-atlas.py) and
 * the scenery atlas (tiles, trees, camp props; tools/make-scenery-atlas.py). The fire, embers and
 * lighting are drawn here.
 *
 * Positions are "world" units: x and y from 0 to 1 across the clearing (same place on any screen).
 */

const CHARS = {
  amazon: { label: 'Amazon', scale: 1.1, speed: 0.07, walkFps: 12, idleFps: 9 },
  demon: { label: 'Demon', scale: 1.15, speed: 0.06, walkFps: 13, idleFps: 10 },
  spirit: { label: 'Spirit', scale: 1.15, speed: 0.08, idleFps: 14, float: true },
};
const DEFAULT_CHAR = 'amazon';
const FIRE = { x: 0.5, y: 0.52 };

let assetsPromise = null;
function loadImage(src) {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error(`couldn't load ${src}`)); img.src = src; });
}
function loadAssets() {
  assetsPromise ??= Promise.all([
    ...Object.keys(CHARS).map(async (id) => [id, { meta: await (await fetch(`/diorama/${id}.json`)).json(), img: await loadImage(`/diorama/${id}.png`) }]),
    (async () => ['scenery', { meta: await (await fetch('/diorama/scenery.json')).json(), img: await loadImage('/diorama/scenery.png') }])(),
  ]).then((pairs) => Object.fromEntries(pairs));
  return assetsPromise;
}

// Deterministic randomness, so the scenery is the same for everybody.
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

// Trees around the edge of the clearing.
const R = rng(7);
const TREES = [];
for (let i = 0; i < 24; i++) {
  const a = (i / 24) * Math.PI * 2 + R() * 0.2;
  const rx = 0.5 + R() * 0.07, ry = 0.47 + R() * 0.07;
  TREES.push({ x: 0.5 + Math.cos(a) * rx, y: 0.5 + Math.sin(a) * ry, s: 0.75 + R() * 0.4, kind: Math.floor(R() * 6), flip: R() < 0.5 });
}
for (let i = 0; i < 6; i++) TREES.push({ x: 0.08 + R() * 0.84, y: R() < 0.5 ? 0.06 + R() * 0.05 : 0.93 + R() * 0.04, s: 0.65 + R() * 0.35, kind: Math.floor(R() * 6), flip: R() < 0.5 });

// The camp: props around the clearing, each with a footprint characters walk around.
const PROPS = [
  { name: 'tent', x: 0.24, y: 0.3, r: 0.1 },
  { name: 'pots', x: 0.33, y: 0.27, r: 0.025 },
  { name: 'camp', x: 0.75, y: 0.27, r: 0.09 },
  { name: 'dryrack', x: 0.63, y: 0.22, r: 0.03 },
  { name: 'wagon', x: 0.8, y: 0.72, r: 0.1 },
  { name: 'barrelcart', x: 0.87, y: 0.5, r: 0.05 },
  { name: 'crates', x: 0.69, y: 0.8, r: 0.035 },
  { name: 'tent2', x: 0.2, y: 0.74, r: 0.1 },
  { name: 'rack', x: 0.13, y: 0.52, r: 0.03 },
  { name: 'stump', x: 0.36, y: 0.62, r: 0.02 },
  { name: 'firewood', x: 0.42, y: 0.68, r: 0.025 },
  { name: 'logs', x: 0.6, y: 0.62, r: 0.03 },
  { name: 'logpile', x: 0.38, y: 0.4, r: 0.035 },
];

/** Is this a nice place to stand: inside the clearing, not in the fire or a prop. */
function walkable(x, y) {
  const dx = (x - 0.5) / 0.42, dy = (y - 0.52) / 0.38;
  if (dx * dx + dy * dy > 1) return false;
  if (Math.hypot((x - FIRE.x) * 1.4, y - FIRE.y) < 0.075) return false;
  for (const p of PROPS) if (Math.hypot((x - p.x) * 0.9, (y - p.y) * 1.6) < p.r) return false;
  return true;
}
function randomSpot() {
  for (let i = 0; i < 80; i++) {
    const x = 0.12 + Math.random() * 0.76, y = 0.2 + Math.random() * 0.64;
    if (walkable(x, y)) return { x, y };
  }
  return { x: 0.5, y: 0.78 };
}
function edgeSpot() {
  const a = Math.random() * Math.PI * 2;
  return { x: 0.5 + Math.cos(a) * 0.62, y: 0.52 + Math.sin(a) * 0.6 };
}
/** Which of `dirs` facing directions (south first, clockwise on screen) points along dx, dy. */
const dirFor = (dx, dy, dirs) => (dirs <= 1 ? 0 : ((Math.round((Math.atan2(-dx, dy) / (Math.PI * 2)) * dirs) % dirs) + dirs) % dirs);

export function mount(container, ctx) {
  const me = ctx.me.id;
  let picks = { ...(ctx.snapshot?.picks ?? {}) };
  const charOf = (uid) => (CHARS[picks[uid]] ? picks[uid] : DEFAULT_CHAR);

  const canvas = h('canvas', { class: 'camp-canvas' });
  const count = h('span', { class: 'camp-count' });
  const picker = h('div', { class: 'camp-picker' });
  const root = h('div', { class: 'camp-root' }, canvas,
    h('div', { class: 'camp-hud' }, h('div', { class: 'camp-title' }, 'The Campsite'), count, picker),
    h('div', { class: 'camp-hint' }, 'Click the ground to walk your character around.'));
  container.appendChild(root);
  const g = canvas.getContext('2d');
  let A = null; // loaded assets
  let raf = 0;
  let last = performance.now();
  let ground = null;
  let W = 0, H = 0, dpr = 1;
  const walkers = new Map(); // userId -> walker
  const embers = [];

  function drawPicker() {
    picker.innerHTML = '';
    picker.append(h('span', { class: 'camp-pick-label' }, 'You are'));
    for (const [id, c] of Object.entries(CHARS)) {
      picker.append(h('button', {
        class: `camp-pick ${charOf(me) === id ? 'on' : ''}`,
        onclick: () => { if (charOf(me) !== id) ctx.send({ t: 'pick', char: id }).catch((e) => toast(e.message, 'error')); },
      }, c.label));
    }
  }

  function spawn(uid, entering) {
    const char = charOf(uid);
    const floats = CHARS[char].float;
    const to = randomSpot();
    // Walkers come in from the treeline; the Spirit materialises where it'll stand.
    const from = entering && !floats ? edgeSpot() : to;
    const w = { uid, char, x: from.x, y: from.y, tx: to.x, ty: to.y, dir: 0, t: Math.random() * 10, idleUntil: 0, leaving: false, alpha: entering && !floats ? 0 : 1, fx: entering && floats ? { anim: 'appear', t: 0 } : null };
    if (!entering) { w.idleUntil = performance.now() + Math.random() * 4000; }
    walkers.set(uid, w);
  }
  function syncPresence() {
    const online = new Set([...state.users.values()].filter((u) => u.online).map((u) => u.id));
    online.add(me);
    for (const uid of online) {
      const w = walkers.get(uid);
      if (!w) spawn(uid, walkers.size > 0);
      else if (w.leaving) { w.leaving = false; w.fx = null; w.alpha = 1; const s = randomSpot(); w.tx = s.x; w.ty = s.y; }
    }
    for (const [uid, w] of walkers) {
      if (online.has(uid) || w.leaving) continue;
      w.leaving = true;
      w.idleUntil = 0;
      if (CHARS[w.char].float) { w.fx = { anim: 'disappear', t: 0 }; w.tx = w.x; w.ty = w.y; } else { const e = edgeSpot(); w.tx = e.x; w.ty = e.y; }
    }
    count.textContent = `${online.size} around the fire`;
  }
  function applyPicks() {
    for (const [uid, w] of walkers) {
      const c = charOf(uid);
      if (c === w.char) continue;
      w.char = c;
      w.fx = CHARS[c].float ? { anim: 'appear', t: 0 } : null;
      w.alpha = 1;
    }
    drawPicker();
  }

  // ---------------- drawing ----------------
  const sx = (x) => x * W;
  const sy = (y) => y * H;
  const unit = () => Math.max(0.55, Math.min(1.3, H / 680)); // screen pixels per sprite pixel

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    ground = null;
  }

  /** The ground: isometric tiles, earth around the fire blending out into grass. */
  function drawGround() {
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    const x = c.getContext('2d');
    x.scale(dpr, dpr);
    x.fillStyle = '#0c120d'; x.fillRect(0, 0, W, H);
    const { meta, img } = A.scenery;
    const tw = 160 * unit(), th = 80 * unit();
    const r = rng(1234);
    for (let j = -1; j * th / 2 < H + th; j++) {
      for (let i = -1; i * tw < W + tw; i++) {
        const cx = i * tw + (j % 2 ? tw / 2 : 0), cy = j * th / 2;
        const d = Math.hypot((cx / W - FIRE.x) * 1.15, cy / H - FIRE.y);
        const roll = r();
        let set = meta.grass;
        if (d < 0.17 + roll * 0.05) set = meta.dirt;
        else if (d < 0.26 && roll < 0.35) set = meta.dirtPlants;
        else if (roll < 0.06) set = meta.dirtPlants;
        const t = set[Math.floor(r() * set.length)];
        x.drawImage(img, t.x, t.y, t.w, t.h, cx - tw / 2, cy - th / 2, tw + 1, th + 1);
      }
    }
    // Soften the edge of the bare earth into the grass.
    const earth = x.createRadialGradient(sx(FIRE.x), sy(FIRE.y), H * 0.05, sx(FIRE.x), sy(FIRE.y), H * 0.36);
    earth.addColorStop(0, 'rgba(78,58,38,.35)'); earth.addColorStop(0.6, 'rgba(70,52,34,.22)'); earth.addColorStop(1, 'rgba(60,46,30,0)');
    x.fillStyle = earth;
    x.beginPath(); x.ellipse(sx(FIRE.x), sy(FIRE.y), H * 0.42, H * 0.3, 0, 0, Math.PI * 2); x.fill();
    // Night: darker towards the edges.
    const shade = x.createRadialGradient(sx(FIRE.x), sy(FIRE.y), H * 0.15, sx(FIRE.x), sy(FIRE.y), Math.max(W, H) * 0.7);
    shade.addColorStop(0, 'rgba(0,0,8,0.05)'); shade.addColorStop(1, 'rgba(0,0,8,0.7)');
    x.fillStyle = shade; x.fillRect(0, 0, W, H);
    return c;
  }

  function sprite(rect, x, y, s, flip = false) {
    const { img } = A.scenery;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (flip) g.scale(-1, 1);
    g.drawImage(img, rect.x, rect.y, rect.w, rect.h, -rect.ax * s, -rect.ay * s, rect.w * s, rect.h * s);
    g.restore();
  }
  function shadow(x, y, rx, ry, a = 0.38) {
    g.fillStyle = `rgba(0,0,0,${a})`;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  function drawTree(t) {
    const rect = A.scenery.meta.trees[t.kind % A.scenery.meta.trees.length];
    const s = unit() * t.s;
    shadow(sx(t.x) + 18 * s, sy(t.y) + 2, 46 * s, 14 * s, 0.32);
    sprite(rect, sx(t.x), sy(t.y), s, t.flip);
  }
  function drawProp(p) {
    const rect = A.scenery.meta.props[p.name];
    if (!rect) return;
    const s = unit();
    shadow(sx(p.x), sy(p.y), rect.w * 0.32 * s, rect.w * 0.1 * s, 0.3);
    sprite(rect, sx(p.x), sy(p.y), s);
  }
  function drawFire(now) {
    const s = unit();
    const fx = sx(FIRE.x), fy = sy(FIRE.y);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.fillStyle = i % 2 ? '#56514b' : '#6d675f'; g.beginPath(); g.ellipse(fx + Math.cos(a) * 22 * s, fy + Math.sin(a) * 10 * s, 7 * s, 4.5 * s, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#2e1d10'; g.save(); g.translate(fx, fy - 2 * s); g.rotate(0.5); g.fillRect(-17 * s, -3 * s, 34 * s, 6 * s); g.rotate(-1); g.fillRect(-17 * s, -3 * s, 34 * s, 6 * s); g.restore();
    g.save();
    g.globalCompositeOperation = 'lighter';
    const cols = ['#ff3d00', '#ff7a00', '#ffb300', '#ffe08a'];
    for (let layer = 0; layer < 4; layer++) {
      for (let i = -3; i <= 3; i++) {
        const hgt = (38 - Math.abs(i) * 8 - layer * 6) * s * (0.8 + 0.35 * Math.sin(now / (70 + layer * 13) + i * 1.7));
        if (hgt <= 0) continue;
        g.fillStyle = cols[layer];
        g.globalAlpha = 0.55 + layer * 0.1;
        g.fillRect(Math.round(fx + i * 4.5 * s - 2 * s), fy - 4 * s - hgt, Math.max(2, 4.5 * s), hgt);
      }
    }
    g.restore();
  }
  function firelight(now) {
    const s = unit();
    const flick = 0.88 + Math.sin(now / 90) * 0.05 + Math.sin(now / 37) * 0.04;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const fx = sx(FIRE.x), fy = sy(FIRE.y);
    const glow = g.createRadialGradient(fx, fy - 10 * s, 6, fx, fy - 10 * s, 260 * s * flick);
    glow.addColorStop(0, 'rgba(255,150,60,.42)'); glow.addColorStop(0.4, 'rgba(255,110,40,.14)'); glow.addColorStop(1, 'rgba(255,80,20,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.restore();
  }
  function stepEmbers(dt) {
    if (Math.random() < dt * 10) embers.push({ x: FIRE.x + (Math.random() - 0.5) * 0.02, y: FIRE.y - 0.035, vx: (Math.random() - 0.5) * 0.02, vy: -0.06 - Math.random() * 0.06, life: 1 });
    for (const e of embers) { e.x += e.vx * dt; e.y += e.vy * dt; e.vx += (Math.random() - 0.5) * 0.05 * dt; e.life -= dt * 0.7; }
    while (embers.length && embers[0].life <= 0) embers.shift();
  }
  function drawEmbers() {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const e of embers) { g.fillStyle = `rgba(255,${120 + e.life * 100},40,${e.life})`; g.fillRect(sx(e.x), sy(e.y), 2, 2); }
    g.restore();
  }

  function drawWalker(w, now) {
    const c = CHARS[w.char];
    const { meta, img } = A[w.char];
    const s = unit() * c.scale;
    const px = sx(w.x), py = sy(w.y);
    const moving = !c.float && Math.hypot(w.tx - w.x, w.ty - w.y) > 0.003 && now > w.idleUntil;
    let anim = moving ? meta.anims.walk : meta.anims.idle;
    let frame = Math.floor(w.t * (moving ? c.walkFps : c.idleFps)) % anim.frames;
    if (w.fx && meta.anims[w.fx.anim]) {
      anim = meta.anims[w.fx.anim];
      frame = Math.min(anim.frames - 1, Math.floor(w.fx.t * 16));
    }
    const lift = c.float ? (26 + Math.sin(w.t * 2.2) * 5) * s : 0;
    const [cw, ch] = meta.cell;
    const [ax, ay] = meta.anchor;
    g.globalAlpha = w.alpha;
    shadow(px, py, 15 * s * (c.float ? 0.8 : 1), 5 * s, c.float ? 0.22 : 0.42);
    if (w.uid === me) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, py, 18 * s, 6.5 * s, 0, 0, Math.PI * 2); g.stroke(); }
    const dir = Math.min(w.dir, meta.dirs - 1);
    g.drawImage(img, (anim.col + frame) * cw, dir * ch, cw, ch, Math.round(px - ax * s), Math.round(py - ay * s - lift), Math.round(cw * s), Math.round(ch * s));
    // Name tag above the head.
    const u = state.users.get(w.uid);
    const name = u?.displayName ?? 'someone';
    g.font = '600 12px "Segoe UI", system-ui, sans-serif';
    const tw = g.measureText(name).width;
    const ty = py - (ay + 4) * s - lift;
    g.fillStyle = 'rgba(10,12,14,.7)';
    g.beginPath(); g.roundRect(px - tw / 2 - 6, ty - 15, tw + 12, 18, 9); g.fill();
    g.fillStyle = u?.color ?? '#fff';
    g.fillText(name, px - tw / 2, ty - 2);
    g.globalAlpha = 1;
  }

  // ---------------- simulation ----------------
  function step(dt, now) {
    for (const [uid, w] of walkers) {
      const c = CHARS[w.char];
      w.t += dt;
      if (w.fx) {
        w.fx.t += dt;
        const frames = A?.[w.char]?.meta.anims[w.fx.anim]?.frames ?? 20;
        if (w.fx.t * 16 >= frames) {
          if (w.fx.anim === 'disappear') { walkers.delete(uid); continue; }
          w.fx = null;
        } else continue; // hold still while appearing/disappearing
      }
      if (w.leaving && !c.float) w.alpha = Math.max(0, w.alpha - dt * 0.8 * (Math.hypot(w.tx - w.x, w.ty - w.y) < 0.12 ? 1 : 0));
      else if (!w.leaving) w.alpha = Math.min(1, w.alpha + dt * 1.5);
      if (now < w.idleUntil) continue;
      const dx = w.tx - w.x, dy = w.ty - w.y;
      const d = Math.hypot(dx, dy);
      const dirs = A?.[w.char]?.meta.dirs ?? 8;
      if (d < 0.004) {
        if (w.leaving) { if (w.alpha <= 0.01) walkers.delete(uid); continue; }
        if (w.manual) { w.manual = false; w.idleUntil = now + 120000; w.dir = dirFor(FIRE.x - w.x, FIRE.y - w.y, dirs); continue; }
        w.idleUntil = now + 2500 + Math.random() * 7000;
        const s = randomSpot(); w.tx = s.x; w.ty = s.y;
        w.dir = dirFor(FIRE.x - w.x, FIRE.y - w.y, dirs); // face the fire while resting
        continue;
      }
      const v = Math.min(d, c.speed * dt);
      w.x += (dx / d) * v; w.y += (dy / d) * v;
      w.dir = dirFor(dx, dy, dirs);
    }
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    raf = requestAnimationFrame(frame);
    if (!A || !W || !H) return;
    if (!ground) ground = drawGround();
    step(dt, now);
    stepEmbers(dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(ground, 0, 0, W, H);
    const things = [
      ...TREES.map((t) => ({ y: t.y, draw: () => drawTree(t) })),
      ...PROPS.map((p) => ({ y: p.y, draw: () => drawProp(p) })),
      { y: FIRE.y, draw: () => drawFire(now) },
      ...[...walkers.values()].map((w) => ({ y: w.y, draw: () => drawWalker(w, now) })),
    ].sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();
    firelight(now);
    drawEmbers();
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.38, W / 2, H / 2, Math.max(W, H) * 0.78);
    v.addColorStop(0, 'rgba(0,0,12,0)'); v.addColorStop(1, 'rgba(0,0,12,.6)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  }

  // ---------------- you ----------------
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    let x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (!walkable(x, y)) {
      // Off the clearing, in the fire or a prop: head for the nearest good spot towards it.
      for (let k = 1; k > 0; k -= 0.04) { const nx = 0.5 + (x - 0.5) * k, ny = 0.52 + (y - 0.52) * k; if (walkable(nx, ny)) { x = nx; y = ny; break; } }
    }
    const w = walkers.get(me);
    if (!w) return;
    const from = { x: w.x, y: w.y };
    w.tx = x; w.ty = y; w.idleUntil = 0; w.manual = true;
    if (CHARS[w.char].float) { w.x = x; w.y = y; } // the Spirit just floats over
    ctx.ephemeral({ t: 'go', x, y, fx: from.x, fy: from.y });
  });
  ctx.onEphemeral((d, from) => {
    if (d?.t !== 'go' || from === me) return;
    const w = walkers.get(from);
    if (!w) return;
    const n = (v) => Math.max(0, Math.min(1, Number(v) || 0));
    if (Math.hypot(n(d.fx) - w.x, n(d.fy) - w.y) > 0.15) { w.x = n(d.fx); w.y = n(d.fy); }
    w.tx = n(d.x); w.ty = n(d.y); w.idleUntil = 0; w.manual = true;
    if (CHARS[w.char].float) { w.x = w.tx; w.y = w.ty; }
  });
  ctx.onOp((op) => { if (op.t === 'state') { picks = { ...op.picks }; applyPicks(); } });

  root.__camp = { walkers, me, picks: () => picks }; // for tests and poking around in DevTools
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();
  syncPresence();
  drawPicker();
  const offUsers = on('users', syncPresence);
  loadAssets().then((a) => { A = a; ground = null; }).catch((e) => { root.appendChild(h('div', { class: 'stage-empty' }, `Couldn't load the campsite art: ${e.message}`)); });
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
