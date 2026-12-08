import { h } from '../util.js';
import { voiceById, strike, sing, ring, crackle, setRoom } from '../gem.js';
import { mountGem, setMixLevel as classicLevel, mixPeak as classicPeak } from '../gemClassic.js';
import { setMixLevel as gemLevel, mixPeak as gemPeak } from '../gem.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';

/**
 * Gems: every iteration of the glass instrument, side by side. Opening the activity shows a
 * picker; each person chooses which one they look at (remembered on this device), and a small
 * "Iterations" button in the corner brings the picker back.
 *
 *   The Gem        the first one (js/gemClassic.js): a gem to click through a ghostly tune, twelve
 *                  glass voices, two sliders and a hidden resonance. Just yours.
 *   The Reliquary  below: the candlelit alcove everyone plays together.
 */
const ITERATIONS = [
  { id: 'gem', name: 'The Gem', sub: 'The first one. Click a gem through a ghostly tune, pick from twelve glass voices, and hunt for the hidden resonance. Just for you.', hue: 352, mount: mountClassic },
  { id: 'reliquary', name: 'The Reliquary', sub: 'A candlelit alcove of crystals, played together. Strike, sing and retune them, turn the room, and crack open the six sealed geodes.', hue: 200, mount: mountReliquary, shared: true },
];
const pickKey = (id) => `campfire.gems.pick.${id}`;

export function mount(container, ctx) {
  // One strip in the mixer for whichever gem is out; both sound engines follow it.
  const mix = registerChannel(`gems:${ctx.module.id}`, {
    label: ctx.module.name || 'Gems', icon: 'gem', order: 35,
    apply: (v, m) => { classicLevel(m ? 0 : v); gemLevel(m ? 0 : v); },
    level: () => Math.max(classicPeak(), gemPeak()),
    open: () => setView({ kind: 'module', id: ctx.module.id }),
  });
  const shell = h('div', { class: 'gems-shell' });
  container.appendChild(shell);
  let current = null;
  function show(id) {
    current?.destroy();
    current = null;
    shell.innerHTML = '';
    const it = ITERATIONS.find((x) => x.id === id);
    if (!it) { localStorage.removeItem(pickKey(ctx.module.id)); return chooser(); }
    localStorage.setItem(pickKey(ctx.module.id), id);
    const stage = h('div', { class: 'gems-stage' });
    shell.append(stage, h('button', { class: 'gems-iter-btn', title: 'Choose another iteration', onclick: () => { localStorage.removeItem(pickKey(ctx.module.id)); show(null); } }, '◇ Iterations'));
    current = it.mount(stage, ctx);
  }
  function chooser() {
    shell.append(h('div', { class: 'gems-chooser' },
      h('div', { class: 'gems-chooser-title' }, 'Gems'),
      h('div', { class: 'gems-chooser-sub' }, 'Every iteration of the glass instrument. Pick one; you can switch any time.'),
      h('div', { class: 'gems-cards' }, ITERATIONS.map((it, n) => tint(h('button', {
        class: 'gems-card', onclick: () => show(it.id),
      },
      h('div', { class: 'gems-card-art' }, h('span', { class: 'gems-card-gem' })),
      h('div', { class: 'gems-card-n' }, `Iteration ${n + 1}${it.shared ? ' · together' : ' · solo'}`),
      h('div', { class: 'gems-card-name' }, it.name),
      h('div', { class: 'gems-card-sub' }, it.sub)), it.hue)))));
  }
  const tint = (el, hue) => { el.style.setProperty('--h', hue); return el; };
  show(localStorage.getItem(pickKey(ctx.module.id)));
  return { destroy() { current?.destroy(); shell.remove(); mix.remove(); } };
}

/** Iteration 1: the first gem, as it was. */
function mountClassic(container) {
  const gem = mountGem();
  container.appendChild(gem.el);
  gem.el.focus();
  return { destroy() { gem.destroy(); } };
}

/**
 * Iteration 2, "the Reliquary": a candlelit stone alcove with a cluster of glass crystals on a plinth,
 * played together by everyone in the activity (server/src/modules/gems.js keeps what's shared
 * and judges the puzzle; js/gem.js makes the sounds). Everything is drawn on one canvas.
 *
 * Playing: click a crystal to strike it; hold one of the tall thin ones to make it sing. Drag a
 * crystal up or down to retune it: it settles on pure ratios (3:2, 5:4, 7:4…). Sounds come from
 * where they happen, left to right.
 *
 * The knobs are things in the room: the brass ring round the plinth (shimmer), the candle (pinch
 * it down for a darker, more haunted sound), the water in the glass bowl (how big the room
 * sounds), and the keystone lying across the front: twist it to move everything to another key.
 *
 * The maths, visible: two crystals ringing together throw a beam between them that draws their
 * Lissajous figure (simple ratios make still, closed runes; complex ones knot and churn), and the
 * water's surface shows the sound's standing-wave (Chladni) pattern.
 *
 * The puzzle: six sealed geodes on the shelf. See the parchment on the wall.
 */

const W = 960, H = 600;
// Same ladder as the server: just intonation over two octaves, [numerator, denominator].
const LADDER = (() => {
  const one = [[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [7, 5], [3, 2], [8, 5], [5, 3], [7, 4], [15, 8]];
  return [...one, ...one.map(([n, d]) => [n * 2, d]), [4, 1]];
})();
const KEYS = ['A', 'B♭', 'B', 'C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭'];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function ratioOf(a, b) {
  const [n1, d1] = LADDER[a];
  const [n2, d2] = LADDER[b];
  let p = n1 * d2, q = d1 * n2;
  if (p < q) [p, q] = [q, p];
  const g = gcd(p, q);
  return [p / g, q / g];
}
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
function seeded(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- the room's layout (logical pixels) ----------
const PLINTH = { x: 480, y: 440, rx: 200, ry: 44, h: 70 };
const RINGC = { x: 480, y: 456, rx: 262, ry: 76 };
const CANDLE = { x: 92, y: 528, top: 452 };
const BOWL = { x: 868, rim: 478, rx: 66, ry: 13, bottom: 552 };
const KEYSTONE = { x: 480, y: 507, w: 150, h: 24 };
const SHELF = { x0: 140, x1: 820, y: 150 };
const CRY = Array.from({ length: 7 }, (_, i) => ({ x: 480 + (i - 3) * 52, y: i % 2 ? 428 : 452, back: i % 2 === 1, lean: [-6, 3, -2, 1, 4, -3, 6][i] }));
const GEO = Array.from({ length: 6 }, (_, i) => ({ x: 200 + i * 112, y: SHELF.y - 31 }));
const LOOSE = [{ id: 'wine', x: 160, y: SHELF.y - 9 }, { id: 'bowl', x: 800, y: SHELF.y - 9 }];
const SPIRIT = { x: 480, y: 205 };
const panOf = (x) => clamp((x - 480) / 300, -1, 1);

/*
 * The room's colours (the crystals take theirs from the glass being played). Lights are "r,g,b"
 * so their brightness can change. Everything else about the room stays the same whatever these are.
 */
export const ROOM = {
  bg: '#060508', wall: ['#16131c', '#0e0c12', '#0a090c'], brick: 'rgba(255,255,255,.025)',
  paper: '#c9b48a', ink: '#3a2a18', plank: ['#5b4330', '#2c1f15'], bracket: '#2a1d14',
  stone: ['#3b3640', '#1b181f'], stoneTop: ['#4a4550', '#2a2630'],
  brass: ['#5a4422', '#b08a4a'], brassHi: '255,230,170', brassTick: 'rgba(30,20,8,.8)', knob: ['#f3d79a', '#a57d3c', '#4a3415'],
  rock: ['#6a5e55', '#2b241f'], dark: '4,3,8', light: '255,170,80', halo: ['255,190,90', '255,150,60'],
  flame: ['rgba(120,160,255,.9)', 'rgba(255,210,120,.95)', 'rgba(255,120,40,.1)'], mote: '255,220,170',
  water: ['rgba(40,70,100,.55)', 'rgba(10,20,35,.8)', 'rgba(70,105,140,.55)'],
  wax: ['#b9a98a', '#efe3c6', '#a8977a', '#f6ecd4', '#e8dbbd'], dish: '#3d3226',
};

/*
 * Skins: the same room and game, dressed differently. Each picks a palette (overrides of ROOM) and
 * a style for the crystals, their colours, the shelf, the bowl, the geodes and the walls.
 *   crystal: obelisk | hex | shard | cluster | spire     hues: null (the glass's colour), a hue per
 *   crystal, or 'pitch' (colour from pitch)               shelf: wood | ledge | iron | branch | float
 *   bowl: glass | basin | cauldron | shell | armillary   rock: stone | ice | meteor | moss
 *   decor: null | stalactites | embers | vines | stars
 */
export const SKINS = {
  reliquary: { name: 'The Reliquary', room: {}, crystal: 'obelisk', hues: null, shelf: 'wood', bowl: 'glass', rock: 'stone', decor: null },
  frost: {
    name: 'Frost Cavern', crystal: 'hex', hues: [188, 200, 176, 212, 194, 224, 182], sat: 70, shelf: 'ledge', bowl: 'basin', rock: 'ice', decor: 'stalactites',
    room: { bg: '#04060a', wall: ['#121a24', '#0b1119', '#070a0f'], paper: '#b9c3cc', ink: '#1d2a36', plank: ['#55606c', '#262d36'], bracket: '#1a2026', stone: ['#38424e', '#161b22'], stoneTop: ['#4a5562', '#262e38'], brass: ['#4a525c', '#b9c4d0'], brassHi: '220,235,255', brassTick: 'rgba(10,14,20,.8)', knob: ['#f2f6fb', '#9aa6b4', '#3a424c'], rock: ['#9fb6c8', '#2c3a48'], dark: '2,4,10', light: '150,190,255', halo: ['170,200,255', '120,160,255'], flame: ['rgba(255,255,255,.9)', 'rgba(170,210,255,.95)', 'rgba(90,140,255,.1)'], mote: '200,225,255', water: ['rgba(60,110,150,.55)', 'rgba(8,20,35,.85)', 'rgba(110,160,200,.55)'], wax: ['#a9b2bd', '#e8eef5', '#9aa3ae', '#f4f8fc', '#dfe6ee'], dish: '#2a3038' },
  },
  ember: {
    name: 'Ember Forge', crystal: 'shard', hues: [14, 28, 6, 40, 20, 34, 10], sat: 95, shelf: 'iron', bowl: 'cauldron', rock: 'meteor', decor: 'embers',
    room: { bg: '#090403', wall: ['#1f120e', '#140b09', '#0c0606'], paper: '#c9a27a', ink: '#3a1a0c', plank: ['#3a3d44', '#17181c'], bracket: '#20110a', stone: ['#43302c', '#1d1311'], stoneTop: ['#57403a', '#2e201c'], brass: ['#5a2a14', '#c46a32'], brassHi: '255,200,150', brassTick: 'rgba(30,10,4,.8)', knob: ['#ffc79a', '#b4552a', '#4a1a08'], rock: ['#4a3a34', '#140c0a'], dark: '8,3,2', light: '255,110,40', halo: ['255,140,60', '255,80,20'], flame: ['rgba(255,200,120,.9)', 'rgba(255,150,60,.95)', 'rgba(200,40,10,.1)'], mote: '255,170,110', water: ['rgba(70,45,30,.55)', 'rgba(20,8,5,.85)', 'rgba(140,90,55,.5)'], wax: ['#b08a70', '#ead0b8', '#a07a62', '#f3dcc8', '#e2c4aa'], dish: '#3a2418' },
  },
  grotto: {
    name: 'Verdigris Grotto', crystal: 'cluster', hues: [150, 172, 95, 138, 48, 160, 118], sat: 62, shelf: 'branch', bowl: 'shell', rock: 'moss', decor: 'vines',
    room: { bg: '#030705', wall: ['#0f1a15', '#0a120e', '#060b08'], paper: '#b6b98a', ink: '#24301a', plank: ['#4a3a26', '#1e160c'], bracket: '#1a1a0e', stone: ['#33403a', '#141b17'], stoneTop: ['#44524a', '#232d28'], brass: ['#2c4a40', '#5fa08a'], brassHi: '190,255,220', brassTick: 'rgba(5,20,14,.8)', knob: ['#bff0d8', '#4f8f76', '#173a2e'], rock: ['#6b6a5c', '#23241c'], dark: '2,6,4', light: '190,230,120', halo: ['200,240,140', '150,220,90'], flame: ['rgba(140,255,200,.9)', 'rgba(220,255,150,.95)', 'rgba(80,200,90,.1)'], mote: '200,255,200', water: ['rgba(30,90,70,.55)', 'rgba(5,25,18,.85)', 'rgba(70,150,120,.5)'], wax: ['#a8ad8a', '#e6ead0', '#979c7a', '#f1f4e2', '#dde2c4'], dish: '#2a3022' },
  },
  void: {
    name: 'Amethyst Void', crystal: 'spire', hues: 'pitch', sat: 75, shelf: 'float', bowl: 'armillary', rock: 'meteor', decor: 'stars',
    room: { bg: '#07040b', wall: ['#1d1230', '#120b1f', '#0a0612'], paper: '#c4b2d6', ink: '#2a1640', plank: ['#3d3352', '#191224'], bracket: '#1a1024', stone: ['#3a2e4c', '#191224'], stoneTop: ['#4c3e62', '#281e38'], brass: ['#5a4422', '#d6b25e'], brassHi: '255,235,180', knob: ['#fff0b8', '#c49a40', '#4a3410'], rock: ['#3e3448', '#120c18'], dark: '6,2,12', light: '200,120,255', halo: ['220,150,255', '170,90,255'], flame: ['rgba(255,200,255,.9)', 'rgba(220,150,255,.95)', 'rgba(130,60,255,.1)'], mote: '230,190,255', water: ['rgba(70,40,110,.55)', 'rgba(15,6,30,.85)', 'rgba(130,90,180,.5)'], wax: ['#ad9cb8', '#ebe0f2', '#9c8ba8', '#f5eefa', '#e3d6ec'], dish: '#2c2236' },
  },
};

function mountReliquary(container, ctx) {
  const me = ctx.me.id;
  let SK = SKINS.void; // the look (see SKINS)
  let T = { ...ROOM, ...SK.room };
  const canvas = h('canvas', { class: 'gems-canvas' });
  const root = h('div', { class: 'gems-root', tabIndex: 0 }, canvas);
  container.appendChild(root);
  const g = canvas.getContext('2d');

  let S = { knobs: { dial: 0.35, flame: 0.7, water: 0.3, key: 0 }, tune: [0, 3, 5, 7, 10, 12, 15], kinds: [], voice: 'wine', unlocked: ['wine', 'bowl'], geodes: [], cycles: 0, singing: [], ...(ctx.snapshot ?? {}) };
  const voice = () => voiceById(S.voice);
  const knobs = () => S.knobs;
  const params = () => ({ shimmer: S.knobs.dial, haunt: (1 - S.knobs.flame) * 0.85, room: S.knobs.water });
  const isSinger = (i) => S.kinds[i] === 'singer';
  const freqOf = (i) => {
    const [n, d] = LADDER[S.tune[i]];
    return 440 * 2 ** (S.knobs.key / 12) * (n / d) * (isSinger(i) ? 0.5 : 1);
  };
  const heightOf = (i, step = S.tune[i]) => { const [n, d] = LADDER[step]; return (isSinger(i) ? 1.12 : 1) * (212 - 60 * Math.log2(n / d)); };
  const warmth = (geo) => Math.max(0, 1 - Math.hypot(geo.target.dial - S.knobs.dial, geo.target.flame - S.knobs.flame, geo.target.water - S.knobs.water) / 0.55);
  const colorOf = (uid) => ctx.user(uid)?.color ?? '#ffffff';
  const nameOf = (uid) => ctx.user(uid)?.displayName ?? 'Someone';

  // ---------- what's happening (for drawing) ----------
  const fx = {
    flash: Array(7).fill(0), by: Array(7).fill(null), at: Array(7).fill(0),
    quake: Array(6).fill(0), pulse: Array(6).fill(0), openAt: Array(6).fill(0),
    particles: [], motes: [], phase: 0, spirit: 0, key: 0,
  };
  const rnd = seeded(7);
  for (let i = 0; i < 46; i++) fx.motes.push({ x: rnd() * W, y: rnd() * H, s: 0.4 + rnd() * 1.4, v: 0.15 + rnd() * 0.35, o: rnd() * 6.28 });
  const sings = new Map(); // crystal -> { handle, by }

  function burst(x, y, hue, n = 18, speed = 90) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (0.3 + Math.random());
      fx.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 1, hue, size: 1 + Math.random() * 2 });
    }
  }

  // ---------- sound + light for things that happen (mine or a friend's) ----------
  function sounded(i, by) {
    const c = CRY[i];
    fx.flash[i] = 1; fx.by[i] = by; fx.at[i] = performance.now();
    strike(voice(), freqOf(i), { ...params(), pan: panOf(c.x), depth: c.back ? 0.25 : 0 });
    // Geodes in tune with the room ring back from the shelf, softly: you can hear which side.
    S.geodes.forEach((geo, gi) => {
      if (geo.stage >= 2) return;
      const w = warmth(geo);
      if (w < 0.3) return;
      fx.pulse[gi] = Math.max(fx.pulse[gi], w);
      strike(voiceById(geo.voice), freqOf(i), { ...params(), pan: panOf(GEO[gi].x), depth: 0.85, vol: 0.016 * w * w, delay: 0.22 });
    });
  }
  function startSing(i, by) {
    if (sings.has(i)) return;
    const c = CRY[i];
    sings.set(i, { handle: sing(voice(), freqOf(i), { ...params(), pan: panOf(c.x), depth: c.back ? 0.25 : 0 }), by });
  }
  function stopSing(i) { sings.get(i)?.handle.stop(); sings.delete(i); }
  function onEvent(ev) {
    const gi = ev.g;
    const geo = S.geodes[gi];
    if (ev.kind === 'crack' && geo) {
      fx.quake[gi] = 1;
      crackle(panOf(GEO[gi].x), { room: S.knobs.water });
      burst(GEO[gi].x, GEO[gi].y, 30, 10, 60);
    } else if (ev.kind === 'open' && geo) {
      fx.quake[gi] = 1.4; fx.openAt[gi] = performance.now();
      crackle(panOf(GEO[gi].x), { big: true, room: S.knobs.water });
      const v = voiceById(geo.voice);
      setTimeout(() => ring(v, [1, 5 / 4, 3 / 2, 2, 5 / 2].map((r) => 440 * r * 2 ** (S.knobs.key / 12) / 2), { pan: panOf(GEO[gi].x), room: 0.7 }), 350);
      burst(GEO[gi].x, GEO[gi].y, v.hue, 40, 140);
    } else if (ev.kind === 'echo' && geo) {
      fx.pulse[gi] = 1.2;
      strike(voiceById(geo.voice), freqOf(ev.next), { ...params(), pan: panOf(GEO[gi].x), depth: 0.7, vol: 0.024, delay: 0.45 });
    } else if (ev.kind === 'spirit') {
      fx.spirit = 1;
      setTimeout(() => ring(voiceById('spirit'), [1, 3 / 2, 2, 9 / 4, 3, 4].map((r) => 220 * r * 2 ** (S.knobs.key / 12)), { room: 0.9, gap: 0.3 }), 1200);
      burst(SPIRIT.x, SPIRIT.y, 275, 70, 160);
    }
  }

  ctx.onOp((op) => {
    if (op.t === 'state') {
      const keep = drag?.knob ? { [drag.knob]: S.knobs[drag.knob] } : {};
      S = { ...S, ...op, knobs: { ...op.knobs, ...keep } };
      for (const i of [...sings.keys()]) if (!S.singing.includes(i) && sings.get(i).by !== me) stopSing(i);
      setRoom(S.knobs.water);
    } else if (op.t === 'knob') {
      if (drag?.knob !== op.k) S.knobs[op.k] = op.v;
      if (op.k === 'water') setRoom(op.v);
      if (op.k === 'key') for (const [i, s] of sings) s.handle.setHz(freqOf(i));
    } else if (op.t === 'tune') {
      S.tune[op.i] = op.step;
      sings.get(op.i)?.handle.setHz(freqOf(op.i));
    } else if (op.t === 'strike') sounded(op.i, op.by);
    else if (op.t === 'sing') { if (op.on) startSing(op.i, op.by); else stopSing(op.i); }
    else if (op.t === 'ev') onEvent(op);
  });

  // ---------- friends' hands ----------
  const hands = new Map(); // uid -> { x, y, at }
  ctx.onEphemeral((data, from) => { if (data?.hand && Number.isFinite(data.x) && Number.isFinite(data.y)) hands.set(from, { x: data.x, y: data.y, at: performance.now() }); });
  let lastHand = 0;
  const sendHand = (x, y) => { const now = performance.now(); if (now - lastHand > 60) { lastHand = now; ctx.ephemeral({ hand: 1, x: Math.round(x), y: Math.round(y) }); } };

  // ---------- layout: fit the room in the box ----------
  let sc = 1, ox = 0, oy = 0, dpr = 1;
  function resize() {
    const r = root.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    canvas.style.width = `${r.width}px`;
    canvas.style.height = `${r.height}px`;
    sc = Math.min(r.width / W, r.height / H);
    ox = (r.width - W * sc) / 2;
    oy = (r.height - H * sc) / 2;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / sc, y: (e.clientY - r.top - oy) / sc }; };

  // ---------- shapes ----------
  function crystalPoly(i, step = S.tune[i]) {
    const c = CRY[i];
    const hgt = heightOf(i, step);
    const w = isSinger(i) ? 15 : 28 + (hgt / 212) * 10;
    const top = c.y - hgt;
    const shoulder = isSinger(i) ? 6 : w * 0.8;
    return { c, w, top, tipX: c.x + c.lean, pts: [[c.x - w / 2, c.y], [c.x - w / 2 + 1, top + shoulder], [c.x + c.lean, top], [c.x + w / 2 - 1, top + shoulder], [c.x + w / 2, c.y]] };
  }
  function inPoly(x, y, pts) {
    let inside = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const [xa, ya] = pts[a], [xb, yb] = pts[b];
      if ((ya > y) !== (yb > y) && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
    }
    return inside;
  }
  const geoShape = GEO.map((_, i) => {
    const r = seeded(101 + i * 17 + (S.cycles ?? 0) * 7);
    return Array.from({ length: 18 }, (__, k) => {
      const a = (k / 18) * Math.PI * 2;
      const rad = 1 + (r() - 0.5) * 0.22;
      return [Math.cos(a) * 40 * rad, Math.min(26, Math.sin(a) * 33 * rad)];
    });
  });
  const crackLines = GEO.map((_, i) => {
    const r = seeded(500 + i * 31);
    return Array.from({ length: 3 }, () => {
      let x = (r() - 0.5) * 10, y = (r() - 0.5) * 10;
      const a = r() * Math.PI * 2;
      const pts = [[x, y]];
      for (let k = 0; k < 5; k++) { x += Math.cos(a + (r() - 0.5) * 1.4) * 7; y += Math.sin(a + (r() - 0.5) * 1.4) * 6; pts.push([x, y]); }
      return pts;
    });
  });

  // ---------- drawing helpers ----------
  const path = (pts, close = true) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  function lissajous(cx, cy, r, p, q, phase, alpha, hue, lw = 1.2) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `hsla(${hue} 90% 70% / ${alpha})`;
    g.lineWidth = lw;
    g.shadowColor = `hsla(${hue} 100% 60% / ${alpha})`;
    g.shadowBlur = 8;
    g.beginPath();
    const n = 220;
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * Math.PI * 2;
      const x = cx + r * Math.sin(p * t + phase), y = cy + r * Math.sin(q * t);
      if (k) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke();
    g.restore();
  }
  const harmonyHue = (p, q) => 45 + clamp((p + q - 3) / 18) * 230; // gold (simple) .. violet (knotted)
  /** The order to strike, carved: the cluster's seven spots, joined in order. */
  function carveSeq(cx, cy, seq, alpha, color, s = 0.36) {
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = 1.3;
    const at = (i) => [cx + (CRY[i].x - 480) * s * 0.42, cy + (CRY[i].back ? -4 : 4) * s * 1.5];
    for (let i = 0; i < 7; i++) { const [x, y] = at(i); g.globalAlpha = alpha * 0.45; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }
    g.globalAlpha = alpha;
    g.beginPath();
    seq.forEach((c, k) => { const [x, y] = at(c); if (k) g.lineTo(x, y); else g.moveTo(x, y); });
    g.stroke();
    const [fx0, fy0] = at(seq[0]);
    g.beginPath(); g.arc(fx0, fy0, 3.2, 0, 7); g.stroke(); // where it starts
    const [lx, ly] = at(seq.at(-1));
    g.beginPath(); g.arc(lx, ly, 2.2, 0, 7); g.fill(); // where it ends
    g.restore();
  }

  // ---------- the frame ----------
  let raf = 0;
  let last = performance.now();
  let mouse = { x: W / 2, y: H / 2 };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const K = S.knobs;
    const v = voice();
    fx.phase += dt * (0.3 + K.dial * 1.4);
    for (let i = 0; i < 7; i++) fx.flash[i] = Math.max(sings.has(i) ? 0.75 : 0, fx.flash[i] - dt * 0.55);
    for (let i = 0; i < 6; i++) { fx.quake[i] = Math.max(0, fx.quake[i] - dt * 1.6); fx.pulse[i] = Math.max(0, fx.pulse[i] - dt * 0.9); }
    fx.spirit = Math.max(S.unlocked.includes('spirit') ? 0.35 : 0, fx.spirit - dt * 0.15);
    fx.key += (K.key - fx.key) * Math.min(1, dt * 8);

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = T.bg;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
    g.save();
    g.beginPath(); g.rect(0, 0, W, H); g.clip();

    // -- the wall (it shifts a touch with the mouse: depth)
    const px = (mouse.x / W - 0.5) * -8, py = (mouse.y / H - 0.5) * -5;
    g.save();
    g.translate(px, py);
    const wall = g.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, T.wall[0]); wall.addColorStop(0.7, T.wall[1]); wall.addColorStop(1, T.wall[2]);
    g.fillStyle = wall; g.fillRect(-20, -20, W + 40, H + 40);
    g.strokeStyle = T.brick; g.lineWidth = 1;
    for (let row = 0; row < 12; row++) {
      const y = row * 48 + 12;
      g.beginPath(); g.moveTo(-20, y); g.lineTo(W + 20, y); g.stroke();
      for (let col = 0; col < 14; col++) { const x = col * 82 + (row % 2) * 41; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 48); g.stroke(); }
    }
    // the niche the plinth stands in
    const niche = g.createRadialGradient(480, 380, 40, 480, 330, 330);
    niche.addColorStop(0, 'rgba(0,0,0,.55)'); niche.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = niche;
    g.beginPath(); g.moveTo(250, 470); g.lineTo(250, 260); g.quadraticCurveTo(480, 110, 710, 260); g.lineTo(710, 470); g.closePath(); g.fill();
    // the parchment
    g.save();
    g.translate(84, 272); g.rotate(-0.05);
    g.fillStyle = T.paper;
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
    path([[-66, -76], [64, -72], [67, 70], [-62, 76]]); g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = T.ink;
    g.font = 'italic 10.5px Georgia, serif';
    ['Tune the room till', 'a stone trembles.', 'Strike, and it cracks.', 'Then do what it asks:', 'read it in the light,', 'in the dark, in the', 'water. One will only', 'sing it back to you.'].forEach((line, k) => g.fillText(line, -56, -54 + k * 15));
    g.beginPath(); g.arc(0, -70, 2.5, 0, 7); g.fillStyle = '#6b5a3a'; g.fill(); // the pin
    g.restore();
    drawDecor(now);
    g.restore();

    // -- the shelf and its geodes
    drawShelf(now);
    // the two glasses you start with
    for (const L of LOOSE) {
      const lv = voiceById(L.id);
      const sel = S.voice === L.id;
      g.save();
      g.translate(L.x, L.y);
      if (sel) { g.fillStyle = `hsla(${lv.hue} 90% 60% / .22)`; g.beginPath(); g.ellipse(0, 8, 18, 5, 0, 0, 7); g.fill(); }
      g.fillStyle = `hsl(${lv.hue} ${lv.sat}% ${sel ? 62 : 42}%)`;
      path([[0, -12], [8, -3], [5, 9], [-5, 9], [-8, -3]]); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; path([[0, -12], [3, -3], [0, 9], [-5, 9], [-8, -3]]); g.fill();
      g.restore();
    }
    S.geodes.forEach((geo, i) => drawGeode(geo, i, now));

    // -- the brass ring (back half), the plinth, the crystals
    drawRing(false);
    const stone = g.createLinearGradient(0, PLINTH.y, 0, PLINTH.y + PLINTH.h);
    stone.addColorStop(0, T.stone[0]); stone.addColorStop(1, T.stone[1]);
    g.fillStyle = stone;
    g.beginPath(); g.ellipse(PLINTH.x, PLINTH.y + PLINTH.h, PLINTH.rx, PLINTH.ry, 0, 0, Math.PI); g.lineTo(PLINTH.x - PLINTH.rx, PLINTH.y); g.ellipse(PLINTH.x, PLINTH.y, PLINTH.rx, PLINTH.ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
    const top = g.createRadialGradient(PLINTH.x, PLINTH.y - 10, 20, PLINTH.x, PLINTH.y, PLINTH.rx);
    top.addColorStop(0, T.stoneTop[0]); top.addColorStop(1, T.stoneTop[1]);
    g.fillStyle = top; g.beginPath(); g.ellipse(PLINTH.x, PLINTH.y, PLINTH.rx, PLINTH.ry, 0, 0, 7); g.fill();
    // the glass's name, carved in the plinth's face
    g.fillStyle = 'rgba(0,0,0,.55)'; g.font = '600 11px Georgia, serif'; g.textAlign = 'center';
    g.fillText(v.name.toUpperCase().split('').join(' '), PLINTH.x, PLINTH.y + PLINTH.h + 8);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillText(v.name.toUpperCase().split('').join(' '), PLINTH.x, PLINTH.y + PLINTH.h + 9);
    g.textAlign = 'left';
    for (const i of [1, 3, 5, 0, 2, 4, 6]) drawCrystal(i, v, now);
    drawKeystone(v);
    drawRing(true);
    drawCandleBody();
    drawBowl(now);

    // -- the dark: the candle's light falls off into it
    const fh = flameTip();
    const reach = 140 + K.flame * 560;
    const dark = g.createRadialGradient(CANDLE.x, fh, 10, CANDLE.x, fh, reach);
    const deep = 0.42 + (1 - K.flame) * 0.5;
    dark.addColorStop(0, `rgba(${T.dark},0)`); dark.addColorStop(0.5, `rgba(${T.dark},${deep * 0.55})`); dark.addColorStop(1, `rgba(${T.dark},${deep})`);
    g.fillStyle = dark; g.fillRect(0, 0, W, H);
    const warm = g.createRadialGradient(CANDLE.x, fh, 0, CANDLE.x, fh, 120 + K.flame * 220);
    warm.addColorStop(0, `rgba(${T.light},${0.08 + K.flame * 0.12})`); warm.addColorStop(1, `rgba(${T.light},0)`);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = warm; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';

    // -- things that give off their own light
    drawFlame(now);
    drawGlows(v);
    drawCrystalLight(now);
    drawHarmonies();
    S.geodes.forEach((geo, i) => drawGeodeLight(geo, i, now));
    drawSpirit(now);
    drawMotes(dt, fh);
    drawParticles(dt);
    drawTuning();
    drawHands(now);
    g.restore();
    raf = requestAnimationFrame(frame);
  }

  function drawGeode(geo, i, now) {
    const G = GEO[i];
    const w = warmth(geo);
    const shake = (fx.quake[i] * 3 + (geo.stage < 2 ? w * w * 1.6 : 0)) * Math.sin(now / 22 + i * 3);
    g.save();
    g.translate(G.x + shake, G.y);
    const rock = (ctxPts, ofs = 0, rot = 0, half = 0) => {
      g.save();
      g.translate(ofs, 0); g.rotate(rot);
      if (half) { g.beginPath(); g.rect(half < 0 ? -60 : 0, -60, 60, 120); g.clip(); }
      if (SK.rock !== 'stone') rockSkin(ctxPts, i);
      else {
        const grd = g.createRadialGradient(-10, -14, 4, 0, 0, 46);
        grd.addColorStop(0, T.rock[0]); grd.addColorStop(1, T.rock[1]);
        g.fillStyle = grd; path(ctxPts); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.stroke();
        const r = seeded(900 + i);
        g.fillStyle = 'rgba(255,255,255,.07)';
        for (let k = 0; k < 26; k++) { g.fillRect((r() - 0.5) * 60, (r() - 0.5) * 44, 1.4, 1.4); }
      }
      if (half) { // the cut face, with crystals inside
        const hv = voiceById(geo.voice);
        g.fillStyle = '#120f14'; g.beginPath(); g.ellipse(0, -2, 10, 24, 0, 0, 7); g.fill();
        for (let k = 0; k < 7; k++) {
          const yy = -18 + k * 6, xx = half < 0 ? -2 - (k % 2) * 3 : 2 + (k % 2) * 3;
          g.fillStyle = `hsl(${hv.hue} ${hv.sat}% ${48 + (k % 3) * 10}%)`;
          path([[xx, yy - 5], [xx + (half < 0 ? -6 : 6), yy], [xx, yy + 4]]); g.fill();
        }
      }
      g.restore();
    };
    if (geo.stage >= 2) {
      const k = clamp((now - fx.openAt[i]) / 600);
      const open = fx.openAt[i] ? k : 1;
      rock(geoShape[i], -6 - open * 10, -open * 0.28, -1);
      rock(geoShape[i], 6 + open * 10, open * 0.28, 1);
    } else {
      rock(geoShape[i]);
      // Marks that say how to read it.
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2;
      if (geo.clue === 'water') { for (let k = 0; k < 2; k++) { g.beginPath(); for (let x = -9; x <= 9; x++) g.lineTo(x, 14 + k * 4 + Math.sin(x * 0.7) * 1.4); g.stroke(); } }
      if (geo.clue === 'none') { g.beginPath(); for (let a = 0; a < 12; a += 0.2) g.lineTo(Math.cos(a) * a * 0.9, 2 + Math.sin(a) * a * 0.9); g.stroke(); }
      // Carvings you can read in ordinary light.
      if (geo.clue === 'plain') {
        if (geo.challenge === 'seq') { carveSeq(1, 1, geo.seq, 0.7, 'rgba(255,255,255,.3)'); carveSeq(0, 0, geo.seq, 0.8, 'rgba(0,0,0,.65)'); }
        else if (geo.ratio) { lissajousCarve(0, 0, geo.ratio, 'rgba(0,0,0,.6)', 0.9); }
      }
    }
    g.restore();
  }
  // ---------- skins: shelves ----------
  function drawShelf(now) {
    const { x0, x1, y } = SHELF;
    const r = seeded(77);
    if (SK.shelf === 'wood') {
      const plank = g.createLinearGradient(0, y, 0, y + 14);
      plank.addColorStop(0, T.plank[0]); plank.addColorStop(1, T.plank[1]);
      g.fillStyle = plank; g.fillRect(x0, y, x1 - x0, 14);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0, y + 14, x1 - x0, 6);
      for (const bx of [x0 + 30, x1 - 30]) { g.fillStyle = T.bracket; path([[bx - 4, y + 14], [bx + 4, y + 14], [bx + 4, y + 40], [bx - 4, y + 28]]); g.fill(); }
    } else if (SK.shelf === 'ledge' || SK.shelf === 'float') {
      // a slab of stone: rough front edge; floating ones hang in the air on faint runes
      const pts = [[x0 - 14, y], [x1 + 14, y]];
      for (let x = x1 + 14; x >= x0 - 14; x -= 18) pts.push([x, y + 18 + (r() - 0.5) * 6]);
      const slab = g.createLinearGradient(0, y, 0, y + 22);
      slab.addColorStop(0, T.plank[0]); slab.addColorStop(1, T.plank[1]);
      g.fillStyle = slab; path(pts); g.fill();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x0 - 14, y, x1 - x0 + 28, 2);
      g.fillStyle = 'rgba(0,0,0,.3)';
      for (let k = 0; k < 30; k++) g.fillRect(x0 + r() * (x1 - x0), y + 4 + r() * 12, 2 + r() * 6, 1);
      if (SK.decor === 'stalactites') { // icicles hanging off the ledge
        for (let x = x0 - 6; x < x1 + 10; x += 9 + r() * 14) {
          const len = 6 + r() * 22;
          const ic = g.createLinearGradient(0, y + 16, 0, y + 16 + len);
          ic.addColorStop(0, 'rgba(210,235,255,.75)'); ic.addColorStop(1, 'rgba(210,235,255,0)');
          g.fillStyle = ic; path([[x - 3, y + 16], [x + 3, y + 16], [x + 0.5, y + 16 + len]]); g.fill();
        }
      }
      if (SK.shelf === 'float') {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 9; k++) {
          const x = x0 + 30 + k * ((x1 - x0 - 60) / 8), a = 0.25 + 0.2 * Math.sin(now / 700 + k);
          g.strokeStyle = `rgba(${T.light},${a})`; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(x - 4, y + 8); g.lineTo(x, y + 4); g.lineTo(x + 4, y + 8); g.moveTo(x, y + 4); g.lineTo(x, y + 13); g.stroke();
        }
        g.save();
        g.translate((x0 + x1) / 2, y + 24); g.scale((x1 - x0) / 80, 1);
        const under = g.createRadialGradient(0, 0, 2, 0, 0, 40);
        under.addColorStop(0, `rgba(${T.light},.16)`); under.addColorStop(1, `rgba(${T.light},0)`);
        g.fillStyle = under; g.fillRect(-40, -40, 80, 80);
        g.restore();
        g.restore();
      }
    } else if (SK.shelf === 'iron') {
      // a black iron bar hung on chains, riveted
      for (const cx of [x0 + 40, x1 - 40]) {
        g.strokeStyle = '#2b2d33'; g.lineWidth = 2;
        for (let cy = y - 6; cy > -10; cy -= 11) { g.beginPath(); g.ellipse(cx, cy, (cy / 11) % 2 ? 3.5 : 1.5, 6, 0, 0, 7); g.stroke(); }
      }
      const bar = g.createLinearGradient(0, y, 0, y + 10);
      bar.addColorStop(0, '#4b4f57'); bar.addColorStop(0.4, '#2c2f35'); bar.addColorStop(1, '#141518');
      g.fillStyle = bar; g.fillRect(x0 - 8, y, x1 - x0 + 16, 10);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x0 - 8, y + 10, x1 - x0 + 16, 5);
      for (let x = x0; x <= x1; x += 48) { g.fillStyle = '#5d626c'; g.beginPath(); g.arc(x, y + 5, 2.2, 0, 7); g.fill(); }
    } else if (SK.shelf === 'branch') {
      // a gnarled branch, mossed over
      g.save();
      const bark = g.createLinearGradient(0, y - 2, 0, y + 16);
      bark.addColorStop(0, T.plank[0]); bark.addColorStop(1, T.plank[1]);
      g.fillStyle = bark;
      g.beginPath();
      g.moveTo(x0 - 40, y + 2);
      for (let x = x0 - 40; x <= x1 + 40; x += 20) g.lineTo(x, y - 1 + Math.sin(x / 47) * 3);
      for (let x = x1 + 40; x >= x0 - 40; x -= 20) g.lineTo(x, y + 14 + Math.sin(x / 31) * 4);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1;
      for (let k = 0; k < 18; k++) { const x = x0 + r() * (x1 - x0); g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x + 10, y + 8, x + 24, y + 6); g.stroke(); }
      for (let k = 0; k < 26; k++) { // moss
        const x = x0 - 20 + r() * (x1 - x0 + 40);
        g.fillStyle = `hsla(${95 + r() * 40} 45% ${22 + r() * 14}% / .9)`;
        g.beginPath(); g.ellipse(x, y + 1, 5 + r() * 9, 2.5 + r() * 2, 0, 0, 7); g.fill();
      }
      for (let k = 0; k < 12; k++) { // leaves hanging off it
        const x = x0 + r() * (x1 - x0), len = 6 + r() * 10;
        g.fillStyle = `hsla(${100 + r() * 30} 40% 26% / .9)`;
        g.beginPath(); g.ellipse(x, y + 14 + len / 2, 2.5, len / 2, (r() - 0.5) * 0.6, 0, 7); g.fill();
      }
      g.restore();
    }
  }

  // ---------- skins: what's on the walls ----------
  function drawDecor(now) {
    if (!SK.decor) return;
    const r = seeded(4242);
    g.save();
    if (SK.decor === 'stalactites') {
      for (let x = -10; x < W + 20; x += 14 + r() * 22) {
        const len = 18 + r() * 70, wd = 5 + r() * 9;
        const st = g.createLinearGradient(0, 0, 0, len);
        st.addColorStop(0, 'rgba(120,150,180,.45)'); st.addColorStop(1, 'rgba(160,200,235,.05)');
        g.fillStyle = st; path([[x - wd, -20], [x + wd, -20], [x + 1, len]]); g.fill();
      }
    } else if (SK.decor === 'embers') {
      // glowing cracks in the stone
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 9; k++) {
        let x = r() * W, y = r() * H * 0.7;
        const a = 0.18 + 0.1 * Math.sin(now / 900 + k * 2);
        g.strokeStyle = `rgba(255,${90 + r() * 60},30,${a})`; g.lineWidth = 1 + r();
        g.shadowColor = 'rgba(255,90,20,.8)'; g.shadowBlur = 6;
        g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 40; y += 8 + r() * 16; g.lineTo(x, y); }
        g.stroke();
      }
    } else if (SK.decor === 'vines') {
      for (let k = 0; k < 11; k++) {
        const x = r() * W, len = 60 + r() * 220, sway = Math.sin(now / 2200 + k) * 6;
        g.strokeStyle = `hsla(${100 + r() * 30} 35% 18% / .9)`; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x, -5); g.quadraticCurveTo(x + sway + (r() - 0.5) * 30, len / 2, x + sway, len); g.stroke();
        for (let y = 14; y < len; y += 12 + r() * 10) {
          g.fillStyle = `hsla(${95 + r() * 40} 40% ${18 + r() * 12}% / .95)`;
          g.beginPath(); g.ellipse(x + sway * (y / len) + (r() > 0.5 ? 4 : -4), y, 4, 2.2, r() * 3, 0, 7); g.fill();
        }
      }
    } else if (SK.decor === 'stars') {
      for (const [x, y, rad, col] of [[200, 120, 260, '120,60,200'], [760, 220, 300, '60,80,200'], [480, 80, 200, '180,60,160']]) {
        const neb = g.createRadialGradient(x, y, 10, x, y, rad);
        neb.addColorStop(0, `rgba(${col},.12)`); neb.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = neb; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 140; k++) {
        const x = r() * W, y = r() * H, tw = 0.35 + 0.65 * Math.abs(Math.sin(now / (700 + r() * 1500) + k));
        g.fillStyle = `rgba(230,220,255,${(0.15 + r() * 0.5) * tw})`;
        g.fillRect(x, y, r() > 0.92 ? 2 : 1, r() > 0.92 ? 2 : 1);
      }
    }
    g.restore();
  }

  // ---------- skins: crystals ----------
  const tone = (hue, sat, l, a = 1) => `hsla(${hue} ${sat}% ${Math.max(0, Math.min(100, l))}% / ${a})`;
  function crystalShadow(c, w, lift = 0) {
    g.fillStyle = `rgba(0,0,0,${0.35 - Math.min(0.2, lift / 80)})`;
    g.beginPath(); g.ellipse(c.x + 10, c.y + 2, w * (0.9 - lift / 120), 5, 0, 0, 7); g.fill();
  }
  function singerRim(i, x, y, w, hue) {
    if (!isSinger(i)) return;
    g.strokeStyle = tone(hue, 90, 85, 0.5 + fx.flash[i] * 0.5); g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(x, y, w, 2.5, 0, 0, 7); g.stroke();
  }
  /** Ice: a clear hexagonal prism, three faces showing, a pointed end, a ghost crystal inside. */
  function drawHex(i) {
    const { top, w, tipX, c } = crystalPoly(i);
    const hue = cHue(i), sat = cSat(), fl = fx.flash[i], L = 48 + fl * 28;
    const xl = c.x - w / 2, xr = c.x + w / 2, m1 = c.x - w * 0.17, m2 = c.x + w * 0.17;
    const sh = top + w * 0.95;
    g.save();
    crystalShadow(c, w);
    g.globalAlpha = 0.78;
    g.fillStyle = tone(hue, sat, L * 0.62); path([[xl, c.y], [xl, sh + 4], [m1, sh], [m1, c.y + 2]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 0.95); path([[m1, c.y + 2], [m1, sh], [m2, sh], [m2, c.y + 2]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 1.2); path([[m2, c.y + 2], [m2, sh], [xr, sh + 4], [xr, c.y]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 0.85); path([[xl, sh + 4], [m1, sh], [tipX, top]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 1.25); path([[m1, sh], [m2, sh], [tipX, top]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 1.45); path([[m2, sh], [xr, sh + 4], [tipX, top]]); g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = tone(hue, 40, 92, 0.45); g.lineWidth = 0.8;
    for (const [a, b] of [[[m1, c.y + 2], [m1, sh]], [[m2, c.y + 2], [m2, sh]], [[m1, sh], [tipX, top]], [[m2, sh], [tipX, top]], [[xl, sh + 4], [tipX, top]], [[xr, sh + 4], [tipX, top]]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    // a phantom: a smaller crystal frozen inside
    g.strokeStyle = tone(hue, 50, 90, 0.16 + fl * 0.2);
    const ph = (c.y - top) * 0.5;
    path([[c.x - w * 0.22, c.y - 6], [c.x - w * 0.22, c.y - ph], [tipX * 0.3 + c.x * 0.7, c.y - ph - w * 0.4], [c.x + w * 0.22, c.y - ph], [c.x + w * 0.22, c.y - 6]], false); g.stroke();
    // frosted foot
    const fr = g.createLinearGradient(0, c.y - 16, 0, c.y);
    fr.addColorStop(0, 'rgba(235,245,255,0)'); fr.addColorStop(1, 'rgba(235,245,255,.45)');
    g.fillStyle = fr; g.fillRect(xl, c.y - 16, w, 16);
    singerRim(i, tipX, top + w * 0.95 + 2, w / 2 - 1, hue);
    g.restore();
  }
  /** Obsidian: a jagged black shard; its magma core glows (drawn in the light pass). */
  function shardPts(i) {
    const { top, w, tipX, c } = crystalPoly(i);
    const r = seeded(300 + i * 13);
    const left = [], right = [];
    for (const f of [0.22, 0.48, 0.72, 0.9]) {
      const y = c.y - (c.y - top) * f, k = 1 - f * 0.85;
      left.push([c.x - (w / 2) * k + (r() - 0.5) * w * 0.35, y]);
      right.push([c.x + (w / 2) * k + (r() - 0.5) * w * 0.35, y]);
    }
    return [[c.x - w / 2, c.y], ...left, [tipX, top], ...right.reverse(), [c.x + w / 2, c.y]];
  }
  function drawShard(i) {
    const { top, w, c, tipX } = crystalPoly(i);
    const hue = cHue(i), fl = fx.flash[i];
    const pts = shardPts(i);
    g.save();
    crystalShadow(c, w);
    const body = g.createLinearGradient(c.x - w / 2, 0, c.x + w / 2, 0);
    body.addColorStop(0, tone(hue, 25, 5 + fl * 8)); body.addColorStop(0.55, tone(hue, 30, 12 + fl * 12)); body.addColorStop(1, tone(hue, 20, 7 + fl * 8));
    g.fillStyle = body; path(pts); g.fill();
    // glassy conchoidal facets
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 0.8;
    for (let k = 1; k < pts.length - 1; k += 2) { g.beginPath(); g.moveTo(...pts[k]); g.lineTo(c.x + (k % 4 ? 3 : -3), (pts[k][1] + c.y) / 2); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(tipX, top + 2); g.lineTo(c.x + w * 0.18, c.y - (c.y - top) * 0.45); g.stroke();
    g.strokeStyle = tone(hue, 90, 50, 0.55 + fl * 0.4); g.lineWidth = 1; path(pts); g.stroke();
    singerRim(i, tipX, top + 5, w / 2 - 2, hue);
    g.restore();
  }
  function drawPrism(bx, by, w, hgt, ang, hue, sat, L, alpha = 0.8) {
    g.save();
    g.translate(bx, by); g.rotate(ang);
    const pts = [[-w / 2, 0], [-w / 2 + 1, -hgt + w * 0.8], [0, -hgt], [w / 2 - 1, -hgt + w * 0.8], [w / 2, 0]];
    const body = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    body.addColorStop(0, tone(hue, sat, L * 0.55)); body.addColorStop(0.48, tone(hue, sat, L * 0.85)); body.addColorStop(0.52, tone(hue, sat, L * 1.3)); body.addColorStop(1, tone(hue, sat, L * 1.05));
    g.globalAlpha = alpha; g.fillStyle = body; path(pts); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = tone(hue, 50, 88, 0.4); g.lineWidth = 0.8; g.stroke();
    g.beginPath(); g.moveTo(0, -hgt); g.lineTo(0.5, -2); g.stroke();
    g.restore();
  }
  /** Quartz cluster: the crystal and two small ones growing from its foot. */
  function drawCluster(i) {
    const { top, w, c, tipX } = crystalPoly(i);
    const hue = cHue(i), sat = cSat(), fl = fx.flash[i], L = 42 + fl * 30;
    const hgt = c.y - top;
    g.save();
    crystalShadow(c, w * 1.3);
    drawPrism(c.x - w * 0.45, c.y + 1, w * 0.55, hgt * 0.36, -0.5, (hue + 12) % 360, sat, L * 0.9);
    drawPrism(c.x, c.y, w, hgt, Math.atan2(tipX - c.x, hgt), hue, sat, L);
    drawPrism(c.x + w * 0.42, c.y + 2, w * 0.5, hgt * 0.28, 0.45, (hue + 348) % 360, sat, L * 0.95);
    for (const dx of [-w * 0.75, w * 0.8]) { g.fillStyle = 'hsla(110 40% 22% / .9)'; g.beginPath(); g.ellipse(c.x + dx, c.y + 1, 7, 3, 0, 0, 7); g.fill(); }
    singerRim(i, tipX, top + 4, w / 2 - 1, hue);
    g.restore();
  }
  const spireLift = (i, now) => 12 + Math.sin(now / 1100 + i * 1.7) * 5;
  /** A spire: a double-ended crystal floating above the plinth, turning its light. */
  function drawSpire(i, now) {
    const { top, w, c, tipX } = crystalPoly(i);
    const hue = cHue(i), sat = cSat(), fl = fx.flash[i], L = 45 + fl * 28;
    const lift = spireLift(i, now);
    const bot = c.y - 10 - lift, tp = top - lift + 6, mid = tp + (bot - tp) * 0.62;
    g.save();
    crystalShadow(c, w, lift);
    const hw = w / 2;
    g.globalAlpha = 0.82;
    g.fillStyle = tone(hue, sat, L * 0.7); path([[tipX, tp], [c.x - hw, mid], [c.x, mid + 3]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 1.3); path([[tipX, tp], [c.x, mid + 3], [c.x + hw, mid]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 0.5); path([[c.x - hw, mid], [c.x, mid + 3], [c.x, bot]]); g.fill();
    g.fillStyle = tone(hue, sat, L * 0.95); path([[c.x, mid + 3], [c.x + hw, mid], [c.x, bot]]); g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = tone(hue, 60, 90, 0.5); g.lineWidth = 0.8;
    path([[tipX, tp], [c.x + hw, mid], [c.x, bot], [c.x - hw, mid]]); g.stroke();
    g.beginPath(); g.moveTo(c.x - hw, mid); g.lineTo(c.x, mid + 3); g.lineTo(c.x + hw, mid); g.stroke();
    singerRim(i, tipX, tp + 6, hw - 2, hue);
    g.restore();
  }
  /** Light from inside the crystals: obsidian's magma cores, the glow under floating spires. */
  function drawCrystalLight(now) {
    if (SK.crystal !== 'shard' && SK.crystal !== 'spire') return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const { top, c, tipX } = crystalPoly(i);
      const hue = cHue(i), fl = fx.flash[i];
      if (SK.crystal === 'shard') {
        const r = seeded(700 + i);
        g.strokeStyle = tone(hue, 100, 58, 0.35 + fl * 0.6 + 0.08 * Math.sin(now / 500 + i));
        g.shadowColor = tone(hue, 100, 55); g.shadowBlur = 8 + fl * 10; g.lineWidth = 1.4 + fl;
        g.beginPath(); g.moveTo(c.x, c.y - 3);
        for (let f = 0.15; f < 0.95; f += 0.16) g.lineTo(c.x + (tipX - c.x) * f + (r() - 0.5) * 6, c.y - (c.y - top) * f);
        g.stroke();
      } else {
        const lift = spireLift(i, now);
        const gr = g.createRadialGradient(c.x, c.y - 4, 1, c.x, c.y - 4, 26 + lift);
        gr.addColorStop(0, tone(hue, 90, 65, 0.22 + fl * 0.3)); gr.addColorStop(1, tone(hue, 90, 65, 0));
        g.fillStyle = gr; g.fillRect(c.x - 50, c.y - 50, 100, 70);
      }
    }
    g.restore();
  }

  // ---------- skins: the bowl ----------
  function drawVessel(now, wy, wrx) {
    const B = BOWL;
    const depth = B.bottom - B.rim;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(B.x + 6, B.bottom + 10, 56, 9, 0, 0, 7); g.fill();
    if (SK.bowl === 'shell') { // the back half of the shell, fanned up behind the rim
      const fan = g.createRadialGradient(B.x, B.rim + 4, 6, B.x, B.rim, 84);
      fan.addColorStop(0, '#f3e4d6'); fan.addColorStop(1, '#b49c8c');
      g.fillStyle = fan;
      g.beginPath(); g.moveTo(B.x - B.rx - 4, B.rim + 4);
      const ribs = 9;
      for (let k = 0; k < ribs; k++) { // scalloped edge
        const a0 = Math.PI + (k / ribs) * Math.PI, a1 = Math.PI + ((k + 1) / ribs) * Math.PI, am = (a0 + a1) / 2;
        g.quadraticCurveTo(B.x + Math.cos(am) * (B.rx + 16), B.rim + 4 + Math.sin(am) * 84, B.x + Math.cos(a1) * (B.rx + 4), B.rim + 4 + Math.sin(a1) * 72);
      }
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120,90,80,.4)'; g.lineWidth = 1.2;
      for (let k = 1; k < ribs; k++) { const a = Math.PI + (k / ribs) * Math.PI; g.beginPath(); g.moveTo(B.x, B.rim + 4); g.lineTo(B.x + Math.cos(a) * (B.rx + 4), B.rim + 4 + Math.sin(a) * 72); g.stroke(); }
    }
    if (SK.bowl === 'armillary') { // the back halves of the orbiting rings
      for (const [k, tilt] of [[0, 0.5], [1, -0.7]]) {
        g.strokeStyle = `rgba(${T.brassHi},.35)`; g.lineWidth = 2;
        g.beginPath(); g.ellipse(B.x, B.rim + 20, B.rx + 18, 22 + k * 10, tilt + now / 6000 * (k ? -1 : 1), Math.PI, Math.PI * 2); g.stroke();
      }
    }
    // the body
    const body = g.createLinearGradient(B.x - B.rx, 0, B.x + B.rx, 0);
    const [c0, c1] = SK.bowl === 'cauldron' ? ['#1a1b1f', '#3a3d45'] : SK.bowl === 'shell' ? ['#a8948a', '#ead8c8'] : SK.bowl === 'armillary' ? [T.brass[0], T.brass[1]] : SK.decor === 'stalactites' ? ['#5d6f80', '#c4d6e6'] : [T.stone[1], T.stone[0]];
    body.addColorStop(0, c0); body.addColorStop(0.6, c1); body.addColorStop(1, c0);
    if (SK.bowl === 'basin' || SK.bowl === 'armillary') { // on a pedestal
      g.fillStyle = c0; g.fillRect(B.x - 10, B.bottom - 6, 20, 18);
      g.beginPath(); g.ellipse(B.x, B.bottom + 13, 30, 6, 0, 0, 7); g.fill();
    }
    if (SK.bowl === 'cauldron') { for (const dx of [-38, 0, 38]) { g.fillStyle = '#16171a'; path([[B.x + dx - 5, B.bottom - 8], [B.x + dx + 5, B.bottom - 8], [B.x + dx + 3, B.bottom + 12], [B.x + dx - 3, B.bottom + 12]]); g.fill(); } }
    g.fillStyle = body;
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx, depth * (SK.bowl === 'cauldron' ? 1.05 : 1), 0, 0, Math.PI); g.closePath(); g.fill();
    if (SK.bowl === 'shell') {
      g.strokeStyle = 'rgba(110,80,70,.4)'; g.lineWidth = 1;
      for (let k = 1; k < 10; k++) { const a = (k / 10) * Math.PI; g.beginPath(); g.moveTo(B.x, B.rim + depth); g.lineTo(B.x + Math.cos(a) * B.rx, B.rim + Math.sin(a) * depth * 0.2); g.stroke(); }
    }
    // inside: an opening you look down into; the fuller it is, the wider and higher the water
    const ory = 20, wl = S.knobs.water;
    g.fillStyle = SK.bowl === 'shell' ? '#5a4a46' : 'rgba(0,0,0,.7)';
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx - 3, ory - 2, 0, 0, 7); g.fill();
    g.save();
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx - 4, ory - 3, 0, 0, 7); g.clip();
    const sy = B.rim + 2 + (1 - wl) * 7, srx = (B.rx - 6) * (0.45 + 0.55 * wl);
    g.beginPath(); g.ellipse(B.x, sy, srx, (ory - 4) * (0.45 + 0.55 * wl), 0, 0, 7);
    g.fillStyle = T.water[2]; g.fill();
    g.clip();
    drawReflection(sy, srx);
    drawChladni(sy, srx, now);
    g.restore();
    // the rim
    g.strokeStyle = SK.bowl === 'cauldron' ? '#4a4e57' : SK.bowl === 'shell' ? '#f1e2d4' : SK.bowl === 'armillary' ? T.brass[1] : T.stoneTop[0];
    g.lineWidth = SK.bowl === 'cauldron' ? 5 : 3;
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx, ory, 0, 0, 7); g.stroke();
    if (SK.decor === 'stalactites') { // frost on the rim
      const r = seeded(31);
      g.fillStyle = 'rgba(230,245,255,.7)';
      for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2; g.fillRect(B.x + Math.cos(a) * B.rx - 1, B.rim + Math.sin(a) * 20 - 1, 2, 2); }
    }
    if (SK.bowl === 'cauldron') { g.strokeStyle = '#2a2c31'; g.lineWidth = 2.5; g.beginPath(); g.arc(B.x, B.rim - 4, B.rx - 10, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    if (SK.bowl === 'armillary') { // the front halves of the rings
      for (const [k, tilt] of [[0, 0.5], [1, -0.7]]) {
        g.strokeStyle = T.brass[1]; g.lineWidth = 2;
        g.beginPath(); g.ellipse(B.x, B.rim + 20, B.rx + 18, 22 + k * 10, tilt + now / 6000 * (k ? -1 : 1), 0, Math.PI); g.stroke();
      }
      g.fillStyle = T.knob[0]; g.beginPath(); g.arc(B.x + B.rx + 18, B.rim + 20, 3, 0, 7); g.fill();
    }
    g.restore();
  }

  // ---------- skins: geodes ----------
  /** A geode's outside, in the skin's stone, with light from the top left and a shadowed foot. */
  function rockSkin(pts, i) {
    const r = seeded(900 + i);
    const base = g.createRadialGradient(-12, -16, 3, 0, 2, 48);
    base.addColorStop(0, T.rock[0]); base.addColorStop(1, T.rock[1]);
    if (SK.rock === 'ice') {
      const ice = g.createLinearGradient(-30, -30, 30, 30);
      ice.addColorStop(0, 'rgba(225,240,255,.85)'); ice.addColorStop(0.5, 'rgba(140,180,215,.7)'); ice.addColorStop(1, 'rgba(40,70,100,.85)');
      g.fillStyle = ice; path(pts); g.fill();
      g.save(); path(pts); g.clip();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.8;
      for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo((r() - 0.5) * 70, (r() - 0.5) * 60); g.lineTo((r() - 0.5) * 70, (r() - 0.5) * 60); g.stroke(); }
      g.fillStyle = 'rgba(30,60,90,.35)'; g.beginPath(); g.ellipse(4, 2, 18, 13, 0.3, 0, 7); g.fill(); // something dark frozen inside
      g.restore();
      g.strokeStyle = 'rgba(235,248,255,.6)'; g.lineWidth = 1.2; path(pts); g.stroke();
      return;
    }
    g.fillStyle = base; path(pts); g.fill();
    g.save(); path(pts); g.clip();
    // bands of mineral, like a cut agate seen from outside
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = `rgba(${k % 2 ? '255,255,255' : '0,0,0'},.06)`; g.lineWidth = 3;
      g.beginPath(); g.ellipse(2, 4, 42 - k * 8, 34 - k * 7, 0.2, 0, 7); g.stroke();
    }
    if (SK.rock === 'meteor') {
      for (let k = 0; k < 6; k++) { // craters
        const x = (r() - 0.5) * 56, y = (r() - 0.5) * 36, rad = 3 + r() * 6;
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath(); g.arc(x + 0.8, y + 0.8, rad, 0.2, 2.2); g.stroke();
      }
      if (SK.decor === 'stars') { g.fillStyle = 'rgba(230,220,255,.6)'; for (let k = 0; k < 16; k++) g.fillRect((r() - 0.5) * 60, (r() - 0.5) * 44, 1, 1); }
      else { g.strokeStyle = 'rgba(255,110,30,.4)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { let x = (r() - 0.5) * 40, y = (r() - 0.5) * 30; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 18; y += (r() - 0.5) * 14; g.lineTo(x, y); } g.stroke(); } }
    }
    if (SK.rock === 'moss') {
      for (let k = 0; k < 14; k++) {
        const x = (r() - 0.5) * 70, y = -26 + r() * 22;
        g.fillStyle = `hsla(${90 + r() * 45} 45% ${20 + r() * 16}% / .95)`;
        g.beginPath(); g.ellipse(x, y, 6 + r() * 10, 3 + r() * 5, 0, 0, 7); g.fill();
      }
      g.fillStyle = 'rgba(200,210,120,.5)';
      for (let k = 0; k < 12; k++) { g.beginPath(); g.arc((r() - 0.5) * 60, (r() - 0.2) * 30, 0.8 + r() * 1.6, 0, 7); g.fill(); }
    }
    // speckles, a lit edge up top, and a shadowed foot
    g.fillStyle = 'rgba(255,255,255,.08)';
    for (let k = 0; k < 30; k++) g.fillRect((r() - 0.5) * 70, (r() - 0.5) * 50, 1.2, 1.2);
    const foot = g.createLinearGradient(0, 0, 0, 28);
    foot.addColorStop(0, 'rgba(0,0,0,0)'); foot.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = foot; g.fillRect(-50, 0, 100, 30);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.2;
    g.beginPath(); pts.slice(9, 15).forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.4; path(pts); g.stroke();
  }

  function lissajousCarve(cx, cy, [p, q], color, alpha) {
    g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = 1.1;
    g.beginPath();
    for (let k = 0; k <= 160; k++) { const t = (k / 160) * Math.PI * 2; const x = cx + 15 * Math.sin(p * t + Math.PI / 2 / q), y = cy + 13 * Math.sin(q * t); if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke(); g.restore();
  }
  /** Geode light: tremble glow, cracks leaking light, and carvings that only glow in the dark. */
  function drawGeodeLight(geo, i, now) {
    const G = GEO[i];
    const w = warmth(geo);
    const hv = voiceById(geo.voice);
    g.save();
    g.translate(G.x, G.y);
    g.globalCompositeOperation = 'lighter';
    if (geo.stage < 2) {
      const glow = Math.max(w * w * 0.5, fx.pulse[i] * 0.6);
      if (glow > 0.02) {
        const gr = g.createRadialGradient(0, 0, 4, 0, 0, 60);
        gr.addColorStop(0, `hsla(${hv.hue} 90% 60% / ${glow * 0.35})`); gr.addColorStop(1, 'hsla(0 0% 0% / 0)');
        g.fillStyle = gr; g.fillRect(-60, -60, 120, 120);
      }
      if (geo.stage === 1) {
        g.strokeStyle = `hsla(${hv.hue} 100% 70% / ${0.45 + 0.4 * Math.sin(now / 400 + i) ** 2})`;
        g.shadowColor = `hsl(${hv.hue} 100% 60%)`; g.shadowBlur = 6; g.lineWidth = 1.2;
        for (const line of crackLines[i]) { path(line, false); g.stroke(); }
        g.shadowBlur = 0;
      }
      const dimness = clamp((0.42 - S.knobs.flame) / 0.25);
      if (geo.clue === 'candle' && dimness > 0) {
        const col = `hsla(190 100% 75% / 1)`;
        g.shadowColor = 'hsl(190 100% 60%)'; g.shadowBlur = 6;
        if (geo.challenge === 'seq') carveSeq(0, 0, geo.seq, dimness * 0.9, col);
        else if (geo.ratio) lissajousCarve(0, 0, geo.ratio, col, dimness * 0.9);
        g.shadowBlur = 0;
      }
    } else {
      const sel = S.voice === geo.voice;
      const gr = g.createRadialGradient(0, -2, 2, 0, 0, sel ? 50 : 30);
      gr.addColorStop(0, `hsla(${hv.hue} 90% 65% / ${sel ? 0.5 : 0.22})`); gr.addColorStop(1, 'hsla(0 0% 0% / 0)');
      g.fillStyle = gr; g.fillRect(-60, -60, 120, 120);
    }
    g.restore();
  }

  function ringPoint(theta) { return [RINGC.x + RINGC.rx * Math.cos(theta), RINGC.y + RINGC.ry * Math.sin(theta)]; }
  function drawRing(front) {
    g.save();
    g.lineWidth = 6;
    const grd = g.createLinearGradient(RINGC.x - RINGC.rx, 0, RINGC.x + RINGC.rx, 0);
    grd.addColorStop(0, T.brass[0]); grd.addColorStop(0.5, T.brass[1]); grd.addColorStop(1, T.brass[0]);
    g.strokeStyle = grd;
    g.beginPath(); g.ellipse(RINGC.x, RINGC.y, RINGC.rx, RINGC.ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); g.stroke();
    g.lineWidth = 1; g.strokeStyle = `rgba(${T.brassHi},.25)`;
    g.beginPath(); g.ellipse(RINGC.x, RINGC.y - 2, RINGC.rx, RINGC.ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); g.stroke();
    if (front) {
      // engraved ticks, and the handle
      g.strokeStyle = T.brassTick; g.lineWidth = 1;
      for (let k = 0; k <= 16; k++) { const [x, y] = ringPoint(Math.PI * (1 - k / 16)); g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x, y + 3); g.stroke(); }
      const [hx, hy] = ringPoint(Math.PI * (1 - S.knobs.dial));
      const kn = g.createRadialGradient(hx - 3, hy - 4, 1, hx, hy, 12);
      kn.addColorStop(0, T.knob[0]); kn.addColorStop(0.5, T.knob[1]); kn.addColorStop(1, T.knob[2]);
      g.fillStyle = kn; g.beginPath(); g.arc(hx, hy, 11, 0, 7); g.fill();
      g.fillStyle = `hsl(${voice().hue} 80% ${45 + S.knobs.dial * 25}%)`; g.beginPath(); g.arc(hx, hy, 4, 0, 7); g.fill();
    }
    g.restore();
  }
  /** A crystal's colour: the glass's, or the skin's own (one per crystal, or from its pitch). */
  function cHue(i) {
    if (!SK.hues) return voice().hue;
    if (SK.hues === 'pitch') { const [n, d] = LADDER[S.tune[i]]; return (200 + Math.log2(n / d) * 80) % 360; }
    return SK.hues[i];
  }
  const cSat = () => (SK.hues ? SK.sat : voice().sat);
  function drawCrystal(i, v, now) {
    if (SK.crystal === 'hex') return drawHex(i, now);
    if (SK.crystal === 'shard') return drawShard(i, now);
    if (SK.crystal === 'cluster') return drawCluster(i, now);
    if (SK.crystal === 'spire') return drawSpire(i, now);
    v = { hue: cHue(i), sat: cSat() };
    const { pts, top, w, tipX, c } = crystalPoly(i);
    const fl = fx.flash[i];
    const light = 40 + fl * 30;
    g.save();
    // shadow on the plinth
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(c.x + 10, c.y + 2, w * 0.9, 5, 0, 0, 7); g.fill();
    // left face, right face, the ridge
    const body = g.createLinearGradient(c.x - w / 2, 0, c.x + w / 2, 0);
    body.addColorStop(0, `hsl(${v.hue} ${v.sat}% ${light * 0.55}%)`);
    body.addColorStop(0.48, `hsl(${v.hue} ${v.sat}% ${light * 0.8}%)`);
    body.addColorStop(0.52, `hsl(${v.hue} ${v.sat}% ${light * 1.25}%)`);
    body.addColorStop(1, `hsl(${v.hue} ${v.sat}% ${light}%)`);
    g.fillStyle = body; path(pts); g.globalAlpha = 0.8; g.fill(); g.globalAlpha = 1;
    // light caught inside the glass: a couple of soft streaks
    g.save(); path(pts); g.clip();
    const streak = g.createLinearGradient(c.x - w / 2, top, c.x + w / 2, c.y);
    streak.addColorStop(0, 'rgba(255,255,255,0)'); streak.addColorStop(0.35, `hsla(${v.hue} 60% 90% / ${0.12 + fl * 0.2})`); streak.addColorStop(0.42, 'rgba(255,255,255,0)');
    streak.addColorStop(0.7, 'rgba(255,255,255,0)'); streak.addColorStop(0.76, `hsla(${v.hue} 60% 90% / ${0.08 + fl * 0.15})`); streak.addColorStop(0.8, 'rgba(255,255,255,0)');
    g.fillStyle = streak; g.fillRect(c.x - w, top, w * 2, c.y - top);
    g.restore();
    g.strokeStyle = `hsla(${v.hue} 60% 85% / .35)`; g.lineWidth = 1; g.stroke();
    g.strokeStyle = `hsla(${v.hue} 80% 92% / ${0.35 + fl * 0.5})`;
    g.beginPath(); g.moveTo(tipX, top); g.lineTo(c.x + 1, c.y - 2); g.stroke();
    if (isSinger(i)) { // a rim to rub: these ones sing
      g.strokeStyle = `hsla(${v.hue} 90% 85% / ${0.5 + fl * 0.5})`; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(tipX, top + 4, w / 2 - 1, 2.5, 0, 0, 7); g.stroke();
    }
    g.restore();
  }
  function drawGlows(v) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const fl = fx.flash[i];
      if (fl < 0.02) continue;
      const { top, c, tipX } = crystalPoly(i);
      const midY = (top + c.y) / 2 - (SK.crystal === 'spire' ? spireLift(i, performance.now()) : 0);
      const gr = g.createRadialGradient(tipX, midY, 4, tipX, midY, 90);
      gr.addColorStop(0, `hsla(${cHue(i)} 90% 65% / ${fl * 0.45})`); gr.addColorStop(1, 'hsla(0 0% 0% / 0)');
      g.fillStyle = gr; g.fillRect(tipX - 90, midY - 90, 180, 180);
      // the striker's colour, a thin ring at the base
      if (fx.by[i] != null && fl > 0.3) { g.strokeStyle = colorOf(fx.by[i]); g.globalAlpha = (fl - 0.3) * 0.9; g.lineWidth = 1.5; g.beginPath(); g.ellipse(c.x, c.y, 18, 5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    }
    g.restore();
  }
  /** Beams between crystals ringing together, each drawing its Lissajous figure. */
  function drawHarmonies() {
    const ringing = [...Array(7).keys()].filter((i) => fx.flash[i] > 0.12).sort((a, b) => fx.at[b] - fx.at[a]).slice(0, 4);
    const pairs = [];
    for (let a = 0; a < ringing.length; a++) for (let b = a + 1; b < ringing.length; b++) pairs.push([ringing[a], ringing[b]]);
    pairs.slice(0, 3).forEach(([a, b], k) => {
      const A = crystalPoly(a), B = crystalPoly(b);
      const amp = Math.min(fx.flash[a], fx.flash[b]);
      const [p, q] = ratioOf(S.tune[a], S.tune[b]);
      const hue = harmonyHue(p, q);
      const mx = (A.tipX + B.tipX) / 2, my = Math.min(A.top, B.top) - 48 - k * 16;
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (const T of [A, B]) {
        const ln = g.createLinearGradient(T.tipX, T.top, mx, my);
        ln.addColorStop(0, `hsla(${hue} 90% 70% / ${amp * 0.55})`); ln.addColorStop(1, `hsla(${hue} 90% 70% / ${amp * 0.15})`);
        g.strokeStyle = ln; g.lineWidth = 1; g.beginPath(); g.moveTo(T.tipX, T.top); g.lineTo(mx, my); g.stroke();
      }
      // knotted ratios churn; simple ones stay calm
      const churn = (p + q) > 9 ? Math.sin(fx.phase * 3.1 + k) * 0.12 : 0;
      lissajous(mx, my, 16 + amp * 12, p, q, fx.phase + churn, amp * 0.9, hue);
      g.fillStyle = `hsla(${hue} 80% 80% / ${amp * 0.8})`; g.font = '600 10px Georgia, serif'; g.textAlign = 'center';
      g.fillText(`${p}:${q}`, mx, my + 34 + amp * 6);
      g.restore();
    });
  }
  function drawKeystone(v) {
    const K = KEYSTONE;
    g.save();
    g.translate(K.x, K.y);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(4, 12, K.w / 2, 6, 0, 0, 7); g.fill();
    const pts = [[-K.w / 2, 0], [-K.w / 2 + 16, -K.h / 2], [K.w / 2 - 16, -K.h / 2], [K.w / 2, 0], [K.w / 2 - 16, K.h / 2], [-K.w / 2 + 16, K.h / 2]];
    if (SK.hues) v = { hue: cHue(3), sat: cSat() }; // skins with their own crystal colours
    const gr = g.createLinearGradient(0, -K.h / 2, 0, K.h / 2);
    gr.addColorStop(0, `hsl(${v.hue} ${v.sat * 0.6}% 52%)`); gr.addColorStop(1, `hsl(${v.hue} ${v.sat * 0.6}% 24%)`);
    g.fillStyle = gr; path(pts); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.stroke();
    // facets that roll as it's twisted
    g.save(); path(pts); g.clip();
    for (let k = -8; k <= 8; k++) {
      const x = ((k * 22 + fx.key * 11) % 176 + 176) % 176 - 88;
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x, -K.h / 2); g.lineTo(x + 8, K.h / 2); g.stroke();
    }
    const hl = fx.key / 7 * 50;
    const sh = g.createLinearGradient(hl - 20, 0, hl + 20, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.35)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.fillRect(-K.w / 2, -K.h / 2, K.w, K.h);
    g.restore();
    g.fillStyle = 'rgba(10,6,14,.75)'; g.font = '700 13px Georgia, serif'; g.textAlign = 'center';
    g.fillText(KEYS[((S.knobs.key % 12) + 12) % 12], 0, 5);
    g.restore();
  }
  const flameTip = () => CANDLE.top - 6 - (10 + S.knobs.flame * 40);
  function drawCandleBody() {
    const C = CANDLE;
    g.fillStyle = T.dish; g.beginPath(); g.ellipse(C.x, C.y + 4, 34, 9, 0, 0, 7); g.fill();
    const wax = g.createLinearGradient(C.x - 13, 0, C.x + 13, 0);
    wax.addColorStop(0, T.wax[0]); wax.addColorStop(0.5, T.wax[1]); wax.addColorStop(1, T.wax[2]);
    g.fillStyle = wax; g.fillRect(C.x - 13, C.top, 26, C.y - C.top);
    g.beginPath(); g.ellipse(C.x, C.top, 13, 4, 0, 0, 7); g.fillStyle = T.wax[3]; g.fill();
    g.fillStyle = T.wax[4]; g.beginPath(); g.moveTo(C.x - 13, C.top + 2); g.quadraticCurveTo(C.x - 15, C.top + 22, C.x - 11, C.top + 30); g.lineTo(C.x - 9, C.top + 4); g.fill(); // a drip
    g.strokeStyle = '#1a1410'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(C.x, C.top); g.lineTo(C.x + 1, C.top - 7); g.stroke();
  }
  function drawFlame(now) {
    const C = CANDLE;
    const f = S.knobs.flame;
    const hgt = 10 + f * 40;
    const flick = Math.sin(now / 90) * 1.2 + Math.sin(now / 37) * 0.8;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(C.x, C.top - 6 - hgt * 0.4, 2, C.x, C.top - 6 - hgt * 0.4, 30 + f * 40);
    halo.addColorStop(0, `rgba(${T.halo[0]},${0.25 + f * 0.25})`); halo.addColorStop(1, `rgba(${T.halo[1]},0)`);
    g.fillStyle = halo; g.fillRect(C.x - 80, C.top - 120, 160, 160);
    const fl = g.createLinearGradient(0, C.top - 6, 0, C.top - 6 - hgt);
    fl.addColorStop(0, T.flame[0]); fl.addColorStop(0.25, T.flame[1]); fl.addColorStop(1, T.flame[2]);
    g.fillStyle = fl;
    g.beginPath();
    g.moveTo(C.x, C.top - 4);
    g.quadraticCurveTo(C.x - 6 - f * 2, C.top - 6 - hgt * 0.35, C.x + flick, C.top - 6 - hgt);
    g.quadraticCurveTo(C.x + 6 + f * 2, C.top - 6 - hgt * 0.35, C.x, C.top - 4);
    g.fill();
    g.restore();
  }
  const waterY = () => BOWL.bottom - 10 - S.knobs.water * 54;
  function drawBowl(now) {
    const B = BOWL;
    const wy = waterY();
    const wrx = B.rx * (0.62 + 0.36 * S.knobs.water);
    if (SK.bowl !== 'glass') return drawVessel(now, wy, wrx);
    // the glass body (behind the water), the water, its surface, then the front of the glass
    g.save();
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(B.x + 6, B.bottom + 4, 46, 8, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx, B.bottom - B.rim, 0, 0, Math.PI); g.closePath();
    g.fillStyle = 'rgba(160,190,220,.06)'; g.fill();
    g.save(); g.clip();
    const water = g.createLinearGradient(0, wy, 0, B.bottom);
    water.addColorStop(0, T.water[0]); water.addColorStop(1, T.water[1]);
    g.fillStyle = water; g.fillRect(B.x - B.rx, wy, B.rx * 2, B.bottom - wy);
    g.restore();
    // the surface
    g.save();
    g.beginPath(); g.ellipse(B.x, wy, wrx, 7 + S.knobs.water * 4, 0, 0, 7);
    g.fillStyle = T.water[2]; g.fill();
    g.clip();
    drawReflection(wy, wrx);
    drawChladni(wy, wrx, now);
    g.restore();
    g.strokeStyle = 'rgba(200,225,255,.3)'; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx, B.ry, 0, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(B.x, B.rim, B.rx, B.bottom - B.rim, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(B.x - 30, B.rim + 22, 5, 18, 0.3, 0, 7); g.stroke();
    g.restore();
  }
  /** Water clues: carvings that only show as reflections, when the water's high enough. */
  function drawReflection(wy, wrx) {
    const a = clamp((S.knobs.water - 0.6) / 0.25);
    if (a <= 0) return;
    S.geodes.forEach((geo) => {
      if (geo.clue !== 'water' || geo.stage >= 2) return;
      g.save();
      g.translate(BOWL.x, wy);
      g.scale(1.25, -0.55); // mirrored, squashed by the angle
      g.shadowColor = 'hsl(200 100% 70%)'; g.shadowBlur = 4;
      carveSeq(0, 0, geo.seq, a * 0.9, 'hsla(200 100% 85% / 1)', 0.9);
      g.restore();
    });
  }
  /** The water shows the sound: grains gather on the still lines of a Chladni pattern. */
  function drawChladni(wy, wrx, now) {
    const ringing = [...Array(7).keys()].filter((i) => fx.flash[i] > 0.1).sort((a, b) => fx.at[b] - fx.at[a]);
    if (!ringing.length) return;
    const amp = fx.flash[ringing[0]];
    let n, m;
    if (ringing.length >= 2) [n, m] = ratioOf(S.tune[ringing[0]], S.tune[ringing[1]]);
    else { n = 1 + (S.tune[ringing[0]] % 5); m = n + 1; }
    if (n === m) m += 1;
    n = Math.min(n, 9); m = Math.min(m, 10);
    g.fillStyle = `hsla(${harmonyHue(n, m)} 90% 85% / ${amp * 0.85})`;
    const ry = 7 + S.knobs.water * 4;
    const wob = Math.sin(now / 300) * 0.04;
    for (let a = 0; a < 46; a++) {
      for (let b = 0; b < 14; b++) {
        const u = a / 45, w = b / 13;
        const f = Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * w) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * w);
        if (Math.abs(f) < 0.14 + wob) g.fillRect(BOWL.x + (u * 2 - 1) * wrx * 0.95, wy + (w * 2 - 1) * ry * 0.9, 1.1, 1.1);
      }
    }
  }
  function drawSpirit(now) {
    if (!S.unlocked.includes('spirit')) return;
    const sv = voiceById('spirit');
    const y = SPIRIT.y + Math.sin(now / 900) * 5;
    const sel = S.voice === 'spirit';
    g.save();
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(SPIRIT.x, y, 2, SPIRIT.x, y, 50 + fx.spirit * 80);
    gr.addColorStop(0, `hsla(${sv.hue} 80% 75% / ${0.35 + fx.spirit * 0.5 + (sel ? 0.2 : 0)})`); gr.addColorStop(1, 'hsla(0 0% 0% / 0)');
    g.fillStyle = gr; g.fillRect(SPIRIT.x - 140, y - 140, 280, 280);
    g.fillStyle = `hsla(${sv.hue} 60% 85% / .85)`;
    path([[SPIRIT.x, y - 18], [SPIRIT.x + 9, y], [SPIRIT.x, y + 18], [SPIRIT.x - 9, y]]); g.fill();
    g.restore();
  }
  function drawMotes(dt, fh) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const m of fx.motes) {
      m.y -= m.v * dt * 12; m.x += Math.sin(performance.now() / 2000 + m.o) * dt * 4;
      if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
      const near = clamp(1 - Math.hypot(m.x - CANDLE.x, m.y - fh) / (200 + S.knobs.flame * 300));
      g.fillStyle = `rgba(${T.mote},${0.04 + near * 0.35})`;
      g.fillRect(m.x, m.y, m.s, m.s);
    }
    g.restore();
  }
  function drawParticles(dt) {
    g.save(); g.globalCompositeOperation = 'lighter';
    fx.particles = fx.particles.filter((p) => (p.life -= dt * 0.8) > 0);
    for (const p of fx.particles) {
      p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.fillStyle = `hsla(${p.hue} 90% 70% / ${p.life})`;
      g.fillRect(p.x, p.y, p.size, p.size);
    }
    g.restore();
  }
  /** While retuning: a monochord beside the crystal, the ladder of pure ratios it settles on. */
  function drawTuning() {
    if (drag?.type !== 'crystal' || !drag.moved) return;
    const i = drag.i;
    const c = CRY[i];
    const x = c.x + (i < 3 ? -34 : 34);
    g.save();
    g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, c.y - heightOf(i, 0)); g.lineTo(x, c.y - heightOf(i, LADDER.length - 1)); g.stroke();
    g.font = '9px Georgia, serif';
    LADDER.forEach(([n, d], step) => {
      const y = c.y - heightOf(i, step);
      const cur = step === S.tune[i];
      g.strokeStyle = cur ? 'rgba(255,230,160,1)' : 'rgba(255,240,200,.35)';
      g.beginPath(); g.moveTo(x - (cur ? 8 : 4), y); g.lineTo(x + (cur ? 8 : 4), y); g.stroke();
      if (cur || [0, 7, 12, 19, 24].includes(step)) {
        g.fillStyle = cur ? 'rgba(255,230,160,1)' : 'rgba(255,240,200,.45)';
        g.textAlign = i < 3 ? 'right' : 'left';
        const r = gcd(n, d);
        g.fillText(`${n / r}:${d / r}`, x + (i < 3 ? -11 : 11), y + 3);
      }
    });
    g.restore();
  }
  function drawHands(now) {
    g.save();
    for (const [uid, hd] of hands) {
      const age = (now - hd.at) / 1000;
      if (age > 4) { hands.delete(uid); continue; }
      const a = clamp(1 - (age - 2.5) / 1.5);
      const col = colorOf(uid);
      g.globalAlpha = a;
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(hd.x, hd.y, 0, hd.x, hd.y, 14);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(hd.x - 14, hd.y - 14, 28, 28);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = col; g.font = '600 10px system-ui'; g.fillText(nameOf(uid), hd.x + 9, hd.y - 8);
    }
    g.restore();
  }

  // ---------- touching things ----------
  let drag = null; // { type, ... }
  let lastKnobSend = 0;
  function setKnob(k, v, final = false) {
    S.knobs[k] = v;
    if (k === 'water') setRoom(v);
    if (k === 'key') for (const [i, s] of sings) s.handle.setHz(freqOf(i));
    const now = performance.now();
    if (final || now - lastKnobSend > 70) { lastKnobSend = now; ctx.send({ t: 'knob', k, v }).catch(() => {}); }
  }
  function hit(x, y) {
    if (Math.abs(x - KEYSTONE.x) < KEYSTONE.w / 2 && Math.abs(y - KEYSTONE.y) < KEYSTONE.h / 2 + 4) return { type: 'key' };
    const [hx, hy] = ringPoint(Math.PI * (1 - S.knobs.dial));
    if (Math.hypot(x - hx, y - hy) < 18) return { type: 'dial' };
    if (Math.abs(x - CANDLE.x) < 30 && y > flameTip() - 30 && y < CANDLE.top + 10) return { type: 'flame' };
    if (Math.abs(x - BOWL.x) < BOWL.rx && y > BOWL.rim - 20 && y < BOWL.bottom + 6) return { type: 'water' };
    for (const i of [0, 2, 4, 6, 1, 3, 5]) if (inPoly(x, y, crystalPoly(i).pts)) return { type: 'crystal', i };
    for (let i = 0; i < GEO.length; i++) if (Math.hypot(x - GEO[i].x, (y - GEO[i].y) * 1.2) < 42) return { type: 'geode', i };
    for (const L of LOOSE) if (Math.hypot(x - L.x, y - L.y) < 16) return { type: 'loose', id: L.id };
    if (S.unlocked.includes('spirit') && Math.hypot(x - SPIRIT.x, y - SPIRIT.y) < 26) return { type: 'loose', id: 'spirit' };
    // the ring itself, anywhere along its front
    const dx = (x - RINGC.x) / RINGC.rx, dy = (y - RINGC.y) / RINGC.ry;
    if (dy > -0.1 && Math.abs(Math.hypot(dx, dy) - 1) < 0.08) return { type: 'dial' };
    return null;
  }
  function strikeLocal(i) {
    sounded(i, me);
    ctx.send({ t: 'strike', i }).catch(() => {});
  }
  function pickVoice(id) {
    if (!S.unlocked.includes(id)) return;
    S.voice = id;
    ctx.send({ t: 'voice', id }).catch(() => {});
  }
  canvas.addEventListener('pointerdown', (e) => {
    const p = toWorld(e);
    const t = hit(p.x, p.y);
    root.focus();
    if (!t) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { ...t, x0: p.x, y0: p.y, moved: false };
    if (t.type === 'crystal') {
      drag.step0 = S.tune[t.i];
      drag.h0 = heightOf(t.i);
      if (isSinger(t.i)) { startSing(t.i, me); ctx.send({ t: 'sing', i: t.i, on: true }).catch(() => {}); fx.at[t.i] = performance.now(); fx.by[t.i] = me; }
      else strikeLocal(t.i);
    } else if (t.type === 'geode') {
      const geo = S.geodes[t.i];
      if (geo?.stage >= 2) pickVoice(geo.voice);
      else { crackle(panOf(GEO[t.i].x), { room: S.knobs.water * 0.3 }); fx.quake[t.i] = 0.25; } // a knock on stone
      drag = null;
    } else if (t.type === 'loose') { pickVoice(t.id); drag = null; }
    else if (t.type === 'key') drag.key0 = S.knobs.key;
    else move(p);
  });
  function move(p) {
    if (!drag) return;
    if (Math.hypot(p.x - drag.x0, p.y - drag.y0) > 5) drag.moved = true;
    if (drag.type === 'dial') {
      let th = Math.atan2((p.y - RINGC.y) / RINGC.ry, (p.x - RINGC.x) / RINGC.rx);
      if (th < 0) th = p.x < RINGC.x ? Math.PI : 0;
      drag.knob = 'dial';
      setKnob('dial', clamp(1 - th / Math.PI));
    } else if (drag.type === 'flame') { drag.knob = 'flame'; setKnob('flame', clamp((CANDLE.top - 10 - p.y) / 50)); }
    else if (drag.type === 'water') { drag.knob = 'water'; setKnob('water', clamp((BOWL.bottom - 10 - p.y) / 54)); }
    else if (drag.type === 'key') {
      const k = Math.max(-7, Math.min(7, drag.key0 + Math.round((p.x - drag.x0) / 16)));
      if (k !== S.knobs.key) {
        drag.knob = 'key';
        setKnob('key', k, true);
        strike(voice(), 440 * 2 ** (k / 12), { ...params(), vol: 0.014, haunt: 0 }); // hear the new home note
      }
    } else if (drag.type === 'crystal' && drag.moved) {
      // retune: the height you pull it to, settled on the nearest pure ratio
      const want = drag.h0 + (drag.y0 - p.y);
      let best = 0, bd = Infinity;
      for (let s = 0; s < LADDER.length; s++) { const d = Math.abs(heightOf(drag.i, s) - want); if (d < bd) { bd = d; best = s; } }
      if (best !== S.tune[drag.i]) {
        S.tune[drag.i] = best;
        ctx.send({ t: 'tune', i: drag.i, step: best }).catch(() => {});
        if (isSinger(drag.i)) sings.get(drag.i)?.handle.setHz(freqOf(drag.i));
        else { const c = CRY[drag.i]; strike(voice(), freqOf(drag.i), { ...params(), pan: panOf(c.x), vol: 0.012, haunt: 0 }); fx.flash[drag.i] = Math.max(fx.flash[drag.i], 0.5); fx.at[drag.i] = performance.now(); }
      }
    }
  }
  canvas.addEventListener('pointermove', (e) => {
    const p = toWorld(e);
    mouse = p;
    sendHand(p.x, p.y);
    move(p);
    const t = drag ? drag : hit(p.x, p.y);
    canvas.style.cursor = !t ? 'default' : t.type === 'dial' || t.type === 'key' ? 'ew-resize' : t.type === 'flame' || t.type === 'water' ? 'ns-resize' : t.type === 'crystal' ? (drag?.moved ? 'ns-resize' : 'pointer') : 'pointer';
  });
  const release = () => {
    if (!drag) return;
    if (drag.type === 'crystal' && isSinger(drag.i)) { stopSing(drag.i); ctx.send({ t: 'sing', i: drag.i, on: false }).catch(() => {}); }
    if (drag.knob && drag.knob !== 'key') setKnob(drag.knob, S.knobs[drag.knob], true);
    drag = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  // Keys 1-7 strike the crystals, left to right.
  const onKey = (e) => { const n = Number(e.key); if (n >= 1 && n <= 7 && !e.repeat) { e.preventDefault(); strikeLocal(n - 1); } };
  root.addEventListener('keydown', onKey);

  setRoom(S.knobs.water);
  raf = requestAnimationFrame(frame);
  root.__gems = { setRoomColours: (t) => { T = { ...ROOM, ...t }; }, setSkin: (id) => { SK = SKINS[id] ?? SKINS.reliquary; T = { ...ROOM, ...SK.room }; }, S: () => S, strike: strikeLocal, setKnob, warmth, freqOf, crystalPoly, toScreen: (x, y) => { const r = canvas.getBoundingClientRect(); return { x: r.left + ox + x * sc, y: r.top + oy + y * sc }; }, GEO, KEYSTONE, CANDLE, BOWL, ringPoint };

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      for (const [i, s] of sings) { s.handle.stop(); if (s.by === me) ctx.send({ t: 'sing', i, on: false }).catch(() => {}); }
      root.remove();
    },
  };
}
