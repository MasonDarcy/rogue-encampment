import { h, toast } from '../util.js';
import { state, on } from '../state.js';
import { heroOf } from '../heroes.js';

/**
 * The Campsite: a small explorable diorama. A palisaded camp in a forest clearing, with a river
 * and a bridge out of the main gate. Everyone who's online has a character there; the camera
 * follows yours. Click to walk (it finds a way around walls, trees, props and water); friends in
 * the campsite see where you go. People who come online cross the bridge and walk in through the
 * gate (the Spirit materialises instead); people who leave walk back out.
 *
 * Pick your character at the top left (saved on the server so everyone sees the same).
 *
 * The world is a grid of isometric tiles (N x N). Positions are in tile units (x along one
 * diagonal, y along the other); the screen is an isometric projection of that, centred on you.
 * Art: character atlases and the scenery atlas in public/diorama (see tools/).
 */

const CHARS = {
  amazon: { label: 'Amazon', scale: 1, speed: 2.4, walkFps: 12, idleFps: 9 },
  valkyrie: { label: 'Amazon (Heavy)', scale: 1, speed: 2.4, walkFps: 12, idleFps: 9 },
  assassin: { label: 'Assassin', scale: 1, speed: 2.5, walkFps: 12, idleFps: 9 },
  barbarian: { label: 'Barbarian', scale: 1, speed: 2.3, walkFps: 12, idleFps: 9 },
  druid: { label: 'Druid', scale: 1, speed: 2.3, walkFps: 12, idleFps: 8 },
  necromancer: { label: 'Necromancer', scale: 1, speed: 2.3, walkFps: 12, idleFps: 9 },
  sorceress: { label: 'Sorceress', scale: 1, speed: 2.4, walkFps: 12, idleFps: 9 },
  paladin: { label: 'Paladin', scale: 1, speed: 2.3, walkFps: 14, idleFps: 9 },
  demon: { label: 'Demon', scale: 1.05, speed: 2.1, walkFps: 13, idleFps: 10 },
  goatman: { label: 'Goatman', scale: 1, speed: 2.3, walkFps: 12, idleFps: 9 },
  spirit: { label: 'Spirit', scale: 1.05, speed: 2.8, idleFps: 14, float: true },
};
const DEFAULT_CHAR = 'amazon';

// ---------------- the world ----------------
const N = 46;
const WALL = { x0: 13, x1: 33, y0: 12, y1: 32 }; // palisade, on these tile rows/columns
const GATE = { y0: 21, y1: 23 };                  // main gate in the east wall (x = x1), facing the river
const BACKGATE = { y0: 21, y1: 22 };              // a small gate in the west wall
const RIVER = { x0: 37, x1: 40 };                 // water columns (all rows), the bridge crosses at the gate's rows
const FIRE = { x: 23, y: 22 };
const ENTRY = { x: 44, y: 22 };                   // where arrivals come from / leavers go to

const T_GRASS = 0, T_DIRT = 1, T_PLANTS = 2, T_WATER = 3, T_BRIDGE = 4, T_BANK = 5;
const tile = new Uint8Array(N * N);
const blocked = new Uint8Array(N * N);
const idx = (x, y) => y * N + x;
const inMap = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
function hash(x, y, s = 0) { let v = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; }

const insideCamp = (x, y) => x > WALL.x0 && x < WALL.x1 && y > WALL.y0 && y < WALL.y1;
const isWallTile = (x, y) => (
  ((x === WALL.x0 || x === WALL.x1) && y >= WALL.y0 && y <= WALL.y1) || ((y === WALL.y0 || y === WALL.y1) && x >= WALL.x0 && x <= WALL.x1)
);
const isGate = (x, y) => (x === WALL.x1 && y >= GATE.y0 && y <= GATE.y1) || (x === WALL.x0 && y >= BACKGATE.y0 && y <= BACKGATE.y1);

// Ground.
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    let t = T_GRASS;
    const r = hash(x, y, 1);
    if (x >= RIVER.x0 && x <= RIVER.x1) t = (y >= GATE.y0 && y <= GATE.y1) ? T_BRIDGE : T_WATER;
    else if (x === RIVER.x0 - 1 || x === RIVER.x1 + 1) t = (y >= GATE.y0 && y <= GATE.y1) ? T_DIRT : T_BANK;
    else {
      const dFire = Math.hypot(x - FIRE.x, y - FIRE.y);
      const onMainPath = y >= GATE.y0 && y <= GATE.y1 && x >= FIRE.x && x <= RIVER.x0;
      const onBackPath = y >= BACKGATE.y0 && y <= BACKGATE.y1 && x >= WALL.x0 - 2 && x <= FIRE.x;
      const onNorthPath = Math.abs(x - FIRE.x) <= 1 && y >= WALL.y0 + 2 && y <= FIRE.y;
      const onBankPath = x > RIVER.x1 && y >= GATE.y0 && y <= GATE.y1;
      if (dFire < 3.2 + r || onMainPath || onBankPath) t = T_DIRT;
      else if (onBackPath || onNorthPath) t = r < 0.8 ? T_DIRT : T_PLANTS;
      else if (insideCamp(x, y) && dFire < 6 && r < 0.35) t = T_PLANTS;
      else if (r < 0.07) t = T_PLANTS;
    }
    tile[idx(x, y)] = t;
    if (t === T_WATER || t === T_BANK && r < 0.0) blocked[idx(x, y)] = 1;
  }
}
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (isWallTile(x, y) && !isGate(x, y)) blocked[idx(x, y)] = 1;
blocked[idx(FIRE.x, FIRE.y)] = 1;

// Camp props: tile position and footprint (tiles it blocks).
const PROPS = [
  { name: 'tent', x: 17, y: 15, w: 3, h: 2 },
  { name: 'pots', x: 20, y: 14, w: 1, h: 1 },
  { name: 'camp', x: 29, y: 15, w: 3, h: 2 },
  { name: 'dryrack', x: 26, y: 14, w: 1, h: 1 },
  { name: 'logpile', x: 19, y: 19, w: 2, h: 1 },
  { name: 'rack', x: 15, y: 18, w: 1, h: 1 },
  { name: 'tent2', x: 16, y: 28, w: 3, h: 2 },
  { name: 'stump', x: 21, y: 25, w: 1, h: 1 },
  { name: 'firewood', x: 20, y: 24, w: 1, h: 1 },
  { name: 'logs', x: 26, y: 25, w: 2, h: 1 },
  { name: 'wagon', x: 29, y: 28, w: 3, h: 2 },
  { name: 'crates', x: 26, y: 29, w: 1, h: 1 },
  { name: 'barrelcart', x: 31, y: 18, w: 1, h: 2 },
];
for (const p of PROPS) {
  for (let dy = 0; dy < p.h; dy++) for (let dx = 0; dx < p.w; dx++) {
    const x = p.x - Math.floor(p.w / 2) + dx, y = p.y - Math.floor(p.h / 2) + dy;
    if (inMap(x, y)) blocked[idx(x, y)] = 1;
  }
}
// Trees: the forest outside the walls (kept off paths, the river and the wall's outside edge), a few inside.
const TREES = [];
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    const t = tile[idx(x, y)];
    if (t === T_WATER || t === T_BRIDGE || t === T_BANK || t === T_DIRT || blocked[idx(x, y)]) continue;
    const nearWall = x >= WALL.x0 - 1 && x <= WALL.x1 + 1 && y >= WALL.y0 - 1 && y <= WALL.y1 + 1;
    const r = hash(x, y, 2);
    let p = 0;
    if (!nearWall) p = x > RIVER.x1 ? 0.25 : 0.42;
    else if (insideCamp(x, y)) p = (x <= WALL.x0 + 2 || x >= WALL.x1 - 2) && (y <= WALL.y0 + 2 || y >= WALL.y1 - 2) ? 0.3 : 0;
    if (r < p) {
      TREES.push({ x: x + 0.5, y: y + 0.5, s: 0.8 + hash(x, y, 3) * 0.45, kind: Math.floor(hash(x, y, 4) * 6), flip: hash(x, y, 5) < 0.5 });
      blocked[idx(x, y)] = 1;
    }
  }
}

const walkableTile = (x, y) => inMap(x, y) && !blocked[idx(x, y)];

/** A* over the tiles (8 directions, no cutting corners). Returns tile centres to walk through. */
function findPath(sx, sy, tx, ty) {
  const s = idx(sx, sy), goal = idx(tx, ty);
  if (s === goal) return [];
  const g = new Float32Array(N * N).fill(Infinity);
  const from = new Int32Array(N * N).fill(-1);
  const open = [s];
  const f = new Float32Array(N * N).fill(Infinity);
  g[s] = 0; f[s] = Math.hypot(tx - sx, ty - sy);
  const closed = new Uint8Array(N * N);
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) break;
    closed[cur] = 1;
    const cx = cur % N, cy = (cur / N) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      if (!walkableTile(nx, ny)) continue;
      if (dx && dy && (!walkableTile(cx + dx, cy) || !walkableTile(cx, cy + dy))) continue;
      const n = idx(nx, ny);
      if (closed[n]) continue;
      const ng = g[cur] + (dx && dy ? 1.414 : 1);
      if (ng < g[n]) { g[n] = ng; from[n] = cur; f[n] = ng + Math.hypot(tx - nx, ty - ny); if (!open.includes(n)) open.push(n); }
    }
  }
  if (from[goal] < 0) return null;
  const path = [];
  for (let c = goal; c !== s; c = from[c]) path.push({ x: (c % N) + 0.5, y: ((c / N) | 0) + 0.5 });
  return path.reverse();
}
function nearestWalkable(x, y) {
  const tx = Math.floor(x), ty = Math.floor(y);
  for (let r = 0; r < 8; r++) {
    let best = null, bd = Infinity;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !walkableTile(tx + dx, ty + dy)) continue;
      const d = Math.hypot(dx, dy);
      if (d < bd) { bd = d; best = { x: tx + dx, y: ty + dy }; }
    }
    if (best) return best;
  }
  return null;
}
function randomCampSpot() {
  for (let i = 0; i < 200; i++) {
    const x = WALL.x0 + 1 + Math.floor(Math.random() * (WALL.x1 - WALL.x0 - 1));
    const y = WALL.y0 + 1 + Math.floor(Math.random() * (WALL.y1 - WALL.y0 - 1));
    if (walkableTile(x, y)) return { x, y };
  }
  return { x: FIRE.x + 2, y: FIRE.y + 2 };
}

// ---------------- assets ----------------
// Art loads on demand: the scenery up front, each character the first time someone is it.
const LOADED = {}; // name -> { meta, img } once loaded
const loading = {};
function loadImage(src) {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => rej(new Error(`couldn't load ${src}`)); img.src = src; });
}
function loadArt(name) {
  loading[name] ??= (async () => { LOADED[name] = { meta: await (await fetch(`/diorama/${name}.json`)).json(), img: await loadImage(`/diorama/${name}.png`) }; return LOADED[name]; })();
  return loading[name];
}

/** Which of `dirs` facing directions (south first, clockwise on screen) points along screen dx, dy. */
const dirFor = (dx, dy, dirs) => (dirs <= 1 ? 0 : ((Math.round((Math.atan2(-dx, dy) / (Math.PI * 2)) * dirs) % dirs) + dirs) % dirs);

export function mount(container, ctx) {
  const me = ctx.me.id;
  let picks = { ...(ctx.snapshot?.picks ?? {}) };
  // Their character (the member list shows the same one): saved on them, else this camp's pick.
  const charOf = (uid) => { const u = state.users.get(Number(uid)); return CHARS[u?.hero] ? u.hero : CHARS[picks[uid]] ? picks[uid] : CHARS[heroOf(u ?? { id: Number(uid) })] ? heroOf(u ?? { id: Number(uid) }) : DEFAULT_CHAR; };

  const canvas = h('canvas', { class: 'camp-canvas' });
  const mini = h('canvas', { class: 'camp-mini', width: 200, height: 104 });
  const count = h('span', { class: 'camp-count' });
  const picker = h('div', { class: 'camp-picker' });
  const root = h('div', { class: 'camp-root' }, canvas,
    h('div', { class: 'camp-hud' }, h('div', { class: 'camp-title' }, 'The Campsite'), count, picker),
    mini,
    h('div', { class: 'camp-hint' }, 'Click to walk · scroll to zoom. Explore the camp, the woods and the river.'));
  container.appendChild(root);
  const g = canvas.getContext('2d');
  const mg = mini.getContext('2d');
  const A = LOADED; // art loaded so far (shared by every campsite on the page)
  let raf = 0;
  let last = performance.now();
  let W = 0, H = 0, dpr = 1;
  const cam = { x: 0, y: 0, ready: false };
  const walkers = new Map();
  const embers = [];

  // Projection: tile coords -> world pixels -> screen.
  // Zoom (screen pixels per sprite pixel): close in by default; the mouse wheel changes it,
  // remembered on this computer.
  let zoom = Math.max(0.35, Math.min(1.8, Number(localStorage.getItem('campfire.camp.zoom2')) || 1.15));
  const U = () => zoom * Math.max(0.75, Math.min(1.25, H / 850));
  const TW = () => 160 * U(), TH = () => 80 * U();
  const wx = (x, y) => (x - y) * TW() / 2;
  const wy = (x, y) => (x + y) * TH() / 2;
  const scrX = (x, y) => wx(x, y) - cam.x + W / 2;
  const scrY = (x, y) => wy(x, y) - cam.y + H / 2;
  function screenToTile(px, py) {
    const X = px - W / 2 + cam.x, Y = py - H / 2 + cam.y;
    const a = X / (TW() / 2), b = Y / (TH() / 2);
    return { x: (a + b) / 2, y: (b - a) / 2 };
  }

  let pickerOpen = false;
  function drawPicker() {
    picker.innerHTML = '';
    const cur = CHARS[charOf(me)];
    picker.append(h('span', { class: 'camp-pick-label' }, 'You are'),
      h('button', { class: 'camp-pick on', title: 'Pick your character', onclick: () => { pickerOpen = !pickerOpen; drawPicker(); } }, `${cur.label} ▾`));
    if (!pickerOpen) return;
    picker.append(h('div', { class: 'camp-pick-menu' }, Object.entries(CHARS).map(([id, c]) => h('button', {
      class: `camp-pick ${charOf(me) === id ? 'on' : ''}`,
      onclick: () => {
        pickerOpen = false;
        drawPicker();
        loadArt(id).catch(() => {});
        if (charOf(me) !== id) ctx.send({ t: 'pick', char: id }).catch((e) => toast(e.message, 'error'));
      },
    }, c.label))));
  }

  // ---------------- people ----------------
  function walkTo(w, tx, ty) {
    const goal = nearestWalkable(tx, ty);
    if (!goal) return;
    const sx = Math.floor(w.x), sy = Math.floor(w.y);
    const start = walkableTile(sx, sy) ? { x: sx, y: sy } : nearestWalkable(w.x, w.y);
    if (!start) return;
    if (CHARS[w.char].float && !w.leaving) { // the Spirit glides straight there
      w.path = [{ x: goal.x + 0.5, y: goal.y + 0.5 }];
    } else {
      const p = findPath(start.x, start.y, goal.x, goal.y);
      if (!p) return;
      w.path = p.length ? p : [{ x: goal.x + 0.5, y: goal.y + 0.5 }];
    }
    w.idleUntil = 0;
  }
  function spawn(uid, entering) {
    const char = charOf(uid);
    const floats = CHARS[char].float;
    const spot = randomCampSpot();
    const w = { uid, char, x: spot.x + 0.5, y: spot.y + 0.5, path: [], dir: 0, t: Math.random() * 10, idleUntil: 0, leaving: false, alpha: 1, fx: null };
    if (entering) {
      if (floats) w.fx = { anim: 'appear', t: 0 };
      else { w.x = ENTRY.x + 0.5; w.y = ENTRY.y + 0.5; w.alpha = 0; walkTo(w, spot.x, spot.y); }
    } else {
      w.idleUntil = performance.now() + Math.random() * 4000;
    }
    walkers.set(uid, w);
    if (uid === me && !cam.ready) { cam.x = wx(w.x, w.y); cam.y = wy(w.x, w.y); cam.ready = true; }
  }
  function syncPresence() {
    const online = new Set([...state.users.values()].filter((u) => u.online).map((u) => u.id));
    online.add(me);
    for (const uid of online) {
      const w = walkers.get(uid);
      if (!w) spawn(uid, walkers.size > 0 && uid !== me);
      else if (w.leaving) { w.leaving = false; w.fx = null; w.alpha = 1; const s = randomCampSpot(); walkTo(w, s.x, s.y); }
    }
    for (const [uid, w] of walkers) {
      if (online.has(uid) || w.leaving) continue;
      w.leaving = true;
      if (CHARS[w.char].float) { w.fx = { anim: 'disappear', t: 0 }; w.path = []; } else walkTo(w, ENTRY.x, ENTRY.y);
    }
    count.textContent = `${online.size} in camp`;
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
  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  }
  const shadow = (x, y, rx, ry, a = 0.38) => { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  function sprite(rect, x, y, s, flip = false, ay = rect.ay) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (flip) g.scale(-1, 1);
    g.drawImage(A.scenery.img, rect.x, rect.y, rect.w, rect.h, -rect.ax * s, -ay * s, rect.w * s, rect.h * s);
    g.restore();
  }
  function diamond(cx, cy, tw, th) {
    g.beginPath(); g.moveTo(cx, cy - th / 2); g.lineTo(cx + tw / 2, cy); g.lineTo(cx, cy + th / 2); g.lineTo(cx - tw / 2, cy); g.closePath();
  }

  function drawGround(now) {
    const { meta, img } = A.scenery;
    const tw = TW(), th = TH();
    // Only the tiles on screen: find the tile range covering the four screen corners.
    const c = [screenToTile(0, 0), screenToTile(W, 0), screenToTile(0, H), screenToTile(W, H)];
    const minX = Math.max(0, Math.floor(Math.min(...c.map((p) => p.x))) - 1), maxX = Math.min(N - 1, Math.ceil(Math.max(...c.map((p) => p.x))) + 1);
    const minY = Math.max(0, Math.floor(Math.min(...c.map((p) => p.y))) - 1), maxY = Math.min(N - 1, Math.ceil(Math.max(...c.map((p) => p.y))) + 1);
    // The front faces of the map (a little cliff), so it floats like a diorama.
    g.fillStyle = '#1d140c';
    for (let i = 0; i < N; i++) {
      for (const [x, y] of [[N - 1, i], [i, N - 1]]) {
        const cx = scrX(x + 0.5, y + 0.5), cy = scrY(x + 0.5, y + 0.5);
        if (cx < -tw || cx > W + tw || cy < -th || cy > H + th * 3) continue;
        g.beginPath();
        if (x === N - 1) { g.moveTo(cx + tw / 2, cy); g.lineTo(cx, cy + th / 2); g.lineTo(cx, cy + th / 2 + 60 * U()); g.lineTo(cx + tw / 2, cy + 60 * U()); }
        else { g.moveTo(cx - tw / 2, cy); g.lineTo(cx, cy + th / 2); g.lineTo(cx, cy + th / 2 + 60 * U()); g.lineTo(cx - tw / 2, cy + 60 * U()); }
        g.closePath(); g.fill();
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cx = scrX(x + 0.5, y + 0.5), cy = scrY(x + 0.5, y + 0.5);
        if (cx < -tw || cx > W + tw || cy < -th || cy > H + th) continue;
        const t = tile[idx(x, y)];
        if (t === T_WATER) {
          const ph = Math.sin(now / 900 + x * 0.7 + y * 0.45);
          g.fillStyle = `rgb(${14 + ph * 3},${30 + ph * 5},${40 + ph * 8})`;
          diamond(cx, cy, tw + 1, th + 1); g.fill();
          g.strokeStyle = `rgba(150,190,210,${0.07 + 0.05 * Math.sin(now / 600 + x + y * 1.3)})`;
          g.lineWidth = 1;
          g.beginPath(); g.moveTo(cx - tw * 0.25, cy + Math.sin(now / 700 + y) * th * 0.1); g.lineTo(cx + tw * 0.15, cy - th * 0.2 + Math.sin(now / 700 + y) * th * 0.1); g.stroke();
          continue;
        }
        const set = t === T_DIRT ? meta.dirt : t === T_PLANTS || t === T_BANK ? meta.dirtPlants : t === T_BRIDGE ? meta.planks : meta.grass;
        const r = set[Math.floor(hash(x, y, 9) * set.length)];
        g.drawImage(img, r.x, r.y, r.w, r.h, cx - tw / 2, cy - th / 2, tw + 1, th + 1);
        if (t === T_BANK) { g.fillStyle = 'rgba(20,35,45,.25)'; diamond(cx, cy, tw, th); g.fill(); }
      }
    }
  }

  // Everything that stands up, in one list sorted by depth (x + y).
  function wallSprites() {
    const out = [];
    const props = A.scenery.meta.props;
    for (let y = WALL.y0; y <= WALL.y1; y++) for (let x = WALL.x0; x <= WALL.x1; x++) {
      if (!isWallTile(x, y) || isGate(x, y)) continue;
      const corner = (x === WALL.x0 || x === WALL.x1) && (y === WALL.y0 || y === WALL.y1);
      const gateSide = (x === WALL.x1 && (y === GATE.y0 - 1 || y === GATE.y1 + 1)) || (x === WALL.x0 && (y === BACKGATE.y0 - 1 || y === BACKGATE.y1 + 1));
      let rect;
      if (corner || gateSide) rect = props[(x + y) % 2 ? 'post' : 'post2'];
      else if (y === WALL.y0 || y === WALL.y1) rect = props[(x % 2) ? 'wallBack1' : 'wallBack2'];
      else rect = props[(y % 2) ? 'wallSlash1' : 'wallSlash2'];
      out.push({ x: x + 0.5, y: y + 0.5, depth: x + y + 1, rect, wall: true });
    }
    return out;
  }
  let WALLS = null;

  function drawFire(now, fx, fy) {
    const s = U();
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.fillStyle = i % 2 ? '#56514b' : '#6d675f'; g.beginPath(); g.ellipse(fx + Math.cos(a) * 24 * s, fy + Math.sin(a) * 11 * s, 7 * s, 4.5 * s, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#2e1d10'; g.save(); g.translate(fx, fy - 2 * s); g.rotate(0.5); g.fillRect(-18 * s, -3 * s, 36 * s, 6 * s); g.rotate(-1); g.fillRect(-18 * s, -3 * s, 36 * s, 6 * s); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter';
    const cols = ['#ff3d00', '#ff7a00', '#ffb300', '#ffe08a'];
    for (let layer = 0; layer < 4; layer++) for (let i = -3; i <= 3; i++) {
      const hgt = (40 - Math.abs(i) * 8 - layer * 6) * s * (0.8 + 0.35 * Math.sin(now / (70 + layer * 13) + i * 1.7));
      if (hgt <= 0) continue;
      g.fillStyle = cols[layer]; g.globalAlpha = 0.55 + layer * 0.1;
      g.fillRect(Math.round(fx + i * 4.5 * s - 2 * s), fy - 4 * s - hgt, Math.max(2, 4.5 * s), hgt);
    }
    g.restore();
  }

  function drawWalker(w, now) {
    const c = CHARS[w.char];
    if (!A[w.char]) { loadArt(w.char).catch(() => {}); return; } // shows up as soon as its art arrives
    const { meta, img } = A[w.char];
    const s = U() * c.scale;
    const px = scrX(w.x, w.y), py = scrY(w.x, w.y);
    const moving = !c.float && w.path.length > 0 && now > w.idleUntil;
    let anim = moving ? meta.anims.walk : meta.anims.idle;
    let frame = Math.floor(w.t * (moving ? c.walkFps : c.idleFps)) % anim.frames;
    if (w.fx && meta.anims[w.fx.anim]) { anim = meta.anims[w.fx.anim]; frame = Math.min(anim.frames - 1, Math.floor(w.fx.t * 16)); }
    const lift = c.float ? (26 + Math.sin(w.t * 2.2) * 5) * s : 0;
    const [cw, ch] = meta.cell;
    const [ax, ay] = meta.anchor;
    g.globalAlpha = w.alpha;
    shadow(px, py, 15 * s * (c.float ? 0.8 : 1), 5 * s, c.float ? 0.22 : 0.42);
    if (w.uid === me) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, py, 18 * s, 6.5 * s, 0, 0, Math.PI * 2); g.stroke(); }
    g.drawImage(img, (anim.col + frame) * cw, Math.min(w.dir, meta.dirs - 1) * ch, cw, ch, Math.round(px - ax * s), Math.round(py - ay * s - lift), Math.round(cw * s), Math.round(ch * s));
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

  function drawScene(now) {
    const s = U();
    const visible = (x, y, pad = 220) => { const px = scrX(x, y), py = scrY(x, y); return px > -pad && px < W + pad && py > -pad && py < H + pad * 1.6; };
    const items = [];
    for (const t of TREES) if (visible(t.x, t.y)) items.push({ d: t.x + t.y, draw: () => {
      const rect = A.scenery.meta.trees[t.kind % A.scenery.meta.trees.length];
      const px = scrX(t.x, t.y), py = scrY(t.x, t.y), ts = s * t.s;
      shadow(px + 18 * ts, py + 2, 46 * ts, 14 * ts, 0.32);
      sprite(rect, px, py, ts, t.flip);
    } });
    for (const wl of WALLS) if (visible(wl.x, wl.y)) items.push({ d: wl.depth, draw: () => {
      sprite(wl.rect, scrX(wl.x, wl.y), scrY(wl.x, wl.y), s, false, wl.rect.h - wl.rect.w * 0.22);
    } });
    for (const p of PROPS) {
      const rect = A.scenery.meta.props[p.name];
      const x = p.x + 0.5, y = p.y + 0.5;
      if (!rect || !visible(x, y)) continue;
      items.push({ d: x + y, draw: () => { shadow(scrX(x, y), scrY(x, y), rect.w * 0.32 * s, rect.w * 0.1 * s, 0.3); sprite(rect, scrX(x, y), scrY(x, y), s); } });
    }
    if (visible(FIRE.x + 0.5, FIRE.y + 0.5)) items.push({ d: FIRE.x + FIRE.y + 1, draw: () => drawFire(now, scrX(FIRE.x + 0.5, FIRE.y + 0.5), scrY(FIRE.x + 0.5, FIRE.y + 0.5)) });
    for (const w of walkers.values()) if (visible(w.x, w.y)) items.push({ d: w.x + w.y, draw: () => drawWalker(w, now) });
    items.sort((a, b) => a.d - b.d);
    for (const it of items) it.draw();
  }

  function lighting(now) {
    const s = U();
    const fx = scrX(FIRE.x + 0.5, FIRE.y + 0.5), fy = scrY(FIRE.x + 0.5, FIRE.y + 0.5);
    const flick = 0.88 + Math.sin(now / 90) * 0.05 + Math.sin(now / 37) * 0.04;
    g.save(); g.globalCompositeOperation = 'lighter';
    const glow = g.createRadialGradient(fx, fy - 10 * s, 6, fx, fy - 10 * s, 330 * s * flick);
    glow.addColorStop(0, 'rgba(255,150,60,.45)'); glow.addColorStop(0.4, 'rgba(255,110,40,.15)'); glow.addColorStop(1, 'rgba(255,80,20,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    for (const e of embers) { g.fillStyle = `rgba(255,${120 + e.life * 100},40,${e.life})`; g.fillRect(scrX(e.x, e.y), scrY(e.x, e.y) - e.h * s, 2, 2); }
    g.restore();
    // Night: darker away from the middle of the screen (you).
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
    v.addColorStop(0, 'rgba(0,0,12,0.05)'); v.addColorStop(1, 'rgba(0,0,12,.68)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  }

  function drawMini() {
    const mw = mini.width, mh = mini.height;
    mg.clearRect(0, 0, mw, mh);
    const k = mw / (2 * N); // px per half tile width
    const mx = (x, y) => (x - y) * k + mw / 2;
    const my = (x, y) => (x + y) * k / 2 + 2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const t = tile[idx(x, y)];
      mg.fillStyle = t === T_WATER ? '#1d4a63' : t === T_BRIDGE ? '#8a6a3c' : t === T_DIRT ? '#6b5236' : blocked[idx(x, y)] && !isWallTile(x, y) ? '#1c3320' : '#2d4a2a';
      mg.fillRect(mx(x, y) - k, my(x, y), k * 2, k);
    }
    mg.strokeStyle = '#c9a36a'; mg.lineWidth = 1.5;
    mg.beginPath();
    mg.moveTo(mx(WALL.x0, WALL.y0), my(WALL.x0, WALL.y0)); mg.lineTo(mx(WALL.x1 + 1, WALL.y0), my(WALL.x1 + 1, WALL.y0));
    mg.lineTo(mx(WALL.x1 + 1, WALL.y1 + 1), my(WALL.x1 + 1, WALL.y1 + 1)); mg.lineTo(mx(WALL.x0, WALL.y1 + 1), my(WALL.x0, WALL.y1 + 1)); mg.closePath();
    mg.stroke();
    mg.fillStyle = '#ffb347'; mg.beginPath(); mg.arc(mx(FIRE.x + 0.5, FIRE.y + 0.5), my(FIRE.x + 0.5, FIRE.y + 0.5), 2.5, 0, Math.PI * 2); mg.fill();
    for (const w of walkers.values()) {
      mg.fillStyle = w.uid === me ? '#fff' : (state.users.get(w.uid)?.color ?? '#ccc');
      mg.beginPath(); mg.arc(mx(w.x, w.y), my(w.x, w.y), w.uid === me ? 3 : 2.2, 0, Math.PI * 2); mg.fill();
    }
  }

  // ---------------- simulation ----------------
  function step(dt, now) {
    for (const [uid, w] of walkers) {
      const c = CHARS[w.char];
      w.t += dt;
      if (w.fx) {
        w.fx.t += dt;
        const frames = A?.[w.char]?.meta.anims[w.fx.anim]?.frames ?? 20;
        if (w.fx.t * 16 >= frames) { if (w.fx.anim === 'disappear') { walkers.delete(uid); continue; } w.fx = null; } else continue;
      }
      if (!w.leaving) w.alpha = Math.min(1, w.alpha + dt * 1.5);
      if (now < w.idleUntil) continue;
      const dirs = A?.[w.char]?.meta.dirs ?? 8;
      if (!w.path.length) {
        if (w.leaving) { w.alpha = Math.max(0, w.alpha - dt * 1.5); if (w.alpha <= 0.01) walkers.delete(uid); continue; }
        w.dir = dirFor(wx(FIRE.x + 0.5, FIRE.y + 0.5) - wx(w.x, w.y), wy(FIRE.x + 0.5, FIRE.y + 0.5) - wy(w.x, w.y), dirs);
        if (w.manual) { w.manual = false; w.idleUntil = now + 120000; continue; }
        if (uid === me) { w.idleUntil = now + 1e9; continue; } // you only move when you click
        w.idleUntil = now + 3000 + Math.random() * 8000;
        // Wander: mostly around camp, sometimes out to the bridge or the woods.
        if (Math.random() < 0.15) { const s = nearestWalkable(RIVER.x1 + 2 + Math.random() * 2, GATE.y0 + Math.random() * 3); if (s) walkTo(w, s.x, s.y); }
        else { const s = randomCampSpot(); walkTo(w, s.x, s.y); }
        w.idleUntil = now + 3000 + Math.random() * 8000;
        continue;
      }
      const target = w.path[0];
      const dx = target.x - w.x, dy = target.y - w.y;
      const d = Math.hypot(dx, dy);
      const v = c.speed * dt;
      if (d <= v) { w.x = target.x; w.y = target.y; w.path.shift(); }
      else { w.x += (dx / d) * v; w.y += (dy / d) * v; }
      w.dir = dirFor(wx(dx, dy), wy(dx, dy), dirs);
      if (w.leaving && w.path.length < 3) w.alpha = Math.max(0, w.alpha - dt * 1.2);
    }
    // Embers rise from the fire.
    if (Math.random() < dt * 10) embers.push({ x: FIRE.x + 0.5 + (Math.random() - 0.5) * 0.3, y: FIRE.y + 0.5, h: 30, vh: 40 + Math.random() * 40, vx: (Math.random() - 0.5) * 0.2, life: 1 });
    for (const e of embers) { e.h += e.vh * dt; e.x += e.vx * dt; e.life -= dt * 0.7; }
    while (embers.length && embers[0].life <= 0) embers.shift();
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    raf = requestAnimationFrame(frame);
    if (!A.scenery || !W || !H) return;
    WALLS ??= wallSprites();
    step(dt, now);
    const meW = walkers.get(me);
    if (meW) { // the camera follows you, smoothly
      const tx = wx(meW.x, meW.y), ty = wy(meW.x, meW.y) - 30 * U();
      if (!cam.ready) { cam.x = tx; cam.y = ty; cam.ready = true; }
      const k = Math.min(1, dt * 5);
      cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = true;
    g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H);
    drawGround(now);
    drawScene(now);
    lighting(now);
    drawMini();
  }

  // ---------------- you ----------------
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.max(0.35, Math.min(1.8, zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
    localStorage.setItem('campfire.camp.zoom2', zoom.toFixed(3));
    const me0 = walkers.get(me);
    if (me0) { cam.x = wx(me0.x, me0.y); cam.y = wy(me0.x, me0.y) - 30 * U(); } // stay centred on you
  }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const t = screenToTile(e.clientX - r.left, e.clientY - r.top);
    const w = walkers.get(me);
    if (!w || w.fx) return;
    const from = { x: w.x, y: w.y };
    walkTo(w, t.x, t.y);
    w.manual = true;
    const dest = w.path.at(-1);
    if (dest) ctx.ephemeral({ t: 'go', x: dest.x, y: dest.y, fx: from.x, fy: from.y });
  });
  ctx.onEphemeral((d, from) => {
    if (d?.t !== 'go' || from === me) return;
    const w = walkers.get(from);
    if (!w) return;
    const n = (v) => Math.max(0, Math.min(N - 0.01, Number(v) || 0));
    if (Math.hypot(n(d.fx) - w.x, n(d.fy) - w.y) > 2) { w.x = n(d.fx); w.y = n(d.fy); }
    walkTo(w, n(d.x), n(d.y));
    w.manual = true;
  });
  ctx.onOp((op) => { if (op.t === 'state') { picks = { ...op.picks }; applyPicks(); } });

  root.__camp = { walkers, me, picks: () => picks, findPath, walkableTile, N, toScreen: (x, y) => ({ x: scrX(x, y), y: scrY(x, y) }) }; // for tests / DevTools
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();
  syncPresence();
  drawPicker();
  const offUsers = on('users', () => { syncPresence(); applyPicks(); });
  loadArt('scenery').catch((e) => { root.appendChild(h('div', { class: 'stage-empty' }, `Couldn't load the campsite art: ${e.message}`)); });
  for (const id of new Set([charOf(me), ...Object.values(picks)])) if (CHARS[id]) loadArt(id).catch(() => {});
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
