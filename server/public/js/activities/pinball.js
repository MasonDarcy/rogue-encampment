import { h, toast } from '../util.js';

/**
 * STARLANE PINBALL: a space pinball table, played in your own browser.
 *
 * The table (world units, 520 x 960, y down): a plunger lane on the right that fires the ball
 * round the top arc; three top lanes; three Pulsar bumpers; a bank of three Comet drop targets
 * on the left and three Beacon targets on the right; the Wormhole saucer in the middle; two
 * slingshots, inlanes, outlanes and two flippers.
 *
 * Rules: sink a lit Wormhole (light it by knocking down all the Comets or rolling all three top
 * lanes) to fly a voyage to the next planet. Each voyage asks for something (so many Pulsar hits,
 * Comets, Beacons, lanes or slingshots); finishing it scores and raises your rank. Every third
 * voyage starts a three-ball multiball with a Wormhole jackpot. Top lanes also raise the bonus
 * multiplier (the flippers move the lit lanes), the Beacons light the Shield (a ball save), and
 * a plunge that drops into the blinking top lane is a skill shot.
 *
 * Shared through the activity: the high-score board (server/src/modules/pinball.js), who is
 * playing right now (ephemeral 'pb'), and a live view of anyone's game: watching sends 'watch'
 * every couple of seconds and the player then streams small 'pf' frames of the table.
 *
 * Keys: Z / Left Shift / ← left flipper, / / Right Shift / → right flipper, Space / ↓ plunger
 * (also starts a game), X / . / ↑ nudge (too much and the table tilts), P pause.
 */

// ---------------------------------------------------------------- the table

const W = 520, H = 960, R = 10;
const G_ACC = 1300;          // gravity down the tilted playfield, units/s²
const STEP = 1 / 720;        // physics step
const MAX_V = 2600;

const segs = [];     // static walls: { ax, ay, bx, by, r, e, kind?, id?, oneway?, nx, ny }
const circles = [];  // posts and bumpers: { x, y, r, e, kind?, id? }
const drawLines = []; // polylines for the static art

function seg(ax, ay, bx, by, o = {}) {
  const s = { ax, ay, bx, by, r: 2, e: 0.45, ...o };
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
  s.nx = dy / l; s.ny = -dx / l; // the side a one-way segment blocks from
  segs.push(s);
  return s;
}
function poly(pts, o = {}) {
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], o);
  if (!o.noDraw) drawLines.push({ pts, style: o.style ?? 'wall' });
}
function arcPts(cx, cy, r, a0, a1, n) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}

// Outer wall: left side with its outlane overhang, the top arc, the right wall of the plunger lane.
const ARC = { cx: 267, cy: 245, r: 233 };
poly([[46, 960], [46, 700], [78, 630], [34, 560], [34, 245], ...arcPts(ARC.cx, ARC.cy, ARC.r, Math.PI, Math.PI * 2, 48).slice(1), [500, 960]]);
// Right side of the playfield, and the plunger lane's inner wall.
poly([[454, 960], [454, 700], [422, 630], [466, 560], [466, 300]]);
poly([[466, 560], [466, 960]]);
// One-way gate at the top of the plunger lane: the ball goes up through it, never back down.
seg(466, 300, 500, 262, { oneway: true, e: 0.3, r: 2 });
drawLines.push({ pts: [[466, 300], [500, 262]], style: 'gate' });
// Inlane / outlane separators and their posts.
poly([[84, 700], [84, 790], [162, 846]], { e: 0.3 });
poly([[416, 700], [416, 790], [338, 846]], { e: 0.3 });
circles.push({ x: 84, y: 700, r: 5, e: 0.6 }, { x: 416, y: 700, r: 5, e: 0.6 });
// Slingshots: the long face kicks.
const SLINGS = [
  { a: [116, 690], b: [116, 778], c: [158, 806] },
  { a: [384, 690], b: [384, 778], c: [342, 806] },
];
SLINGS.forEach((s, i) => {
  seg(s.a[0], s.a[1], s.b[0], s.b[1], { e: 0.4, r: 3 });
  seg(s.b[0], s.b[1], s.c[0], s.c[1], { e: 0.4, r: 3 });
  seg(s.a[0], s.a[1], s.c[0], s.c[1], { e: 0.6, r: 3, kind: 'sling', id: i });
});
// Top lane dividers.
const LANE_X = [200, 250, 300];
for (const x of [175, 225, 275, 325]) seg(x, 80, x, 150, { r: 4, e: 0.5 });
// Pulsar bumpers.
const BUMPERS = [{ x: 185, y: 255 }, { x: 315, y: 255 }, { x: 250, y: 335 }];
BUMPERS.forEach((b, i) => circles.push({ x: b.x, y: b.y, r: 24, e: 0.5, kind: 'bumper', id: i }));
// Comet drop targets (left) and Beacon standups (right).
const COMET_Y = [[420, 446], [452, 478], [484, 510]];
const COMETS = COMET_Y.map(([y0, y1], i) => seg(100, y0, 100, y1, { r: 3, e: 0.3, kind: 'comet', id: i }));
const BEACONS = COMET_Y.map(([y0, y1], i) => seg(400, y0, 400, y1, { r: 3, e: 0.35, kind: 'beacon', id: i }));
// The Wormhole saucer and the sensors (no collision).
const WORM = { x: 250, y: 505 };
const SENSORS = [
  ...LANE_X.map((x, i) => ({ x, y: 122, r: 16, kind: 'lane', id: i })),
  { x: 100, y: 740, r: 13, kind: 'inlane', id: 0 }, { x: 400, y: 740, r: 13, kind: 'inlane', id: 1 },
  { x: 65, y: 780, r: 15, kind: 'outlane', id: 0 }, { x: 435, y: 780, r: 15, kind: 'outlane', id: 1 },
];
// Flippers.
const FL = { len: 74, r0: 11, r1: 6, rest: 0.5, up: -0.45, upSpeed: 30, downSpeed: 17 };
const PIVOTS = [{ x: 160, y: 860, side: 1 }, { x: 340, y: 860, side: -1 }];
// Plunger lane.
const LANE = { x: 483, rest: 892, travel: 34 };

// ---------------------------------------------------------------- rules

const PLANETS = [
  { name: 'Mercury', kind: 'pulsar', need: 12, color: '#b9a89a' },
  { name: 'Venus', kind: 'lane', need: 4, color: '#e8c27a' },
  { name: 'Mars', kind: 'comet', need: 6, color: '#e0603e' },
  { name: 'Jupiter', kind: 'beacon', need: 6, color: '#d9a066' },
  { name: 'Saturn', kind: 'sling', need: 10, color: '#e6d08a' },
  { name: 'Uranus', kind: 'pulsar', need: 25, color: '#8fe0e0' },
  { name: 'Neptune', kind: 'comet', need: 9, color: '#4f7cff' },
  { name: 'Pluto', kind: 'beacon', need: 9, color: '#c8b6d8' },
];
const KIND_TEXT = { pulsar: 'Pulsar hits', lane: 'top lanes', comet: 'Comets', beacon: 'Beacons', sling: 'slingshots' };
const RANKS = ['Deckhand', 'Pilot', 'Navigator', 'Lieutenant', 'Commander', 'Captain', 'Commodore', 'Admiral', 'Fleet Admiral', 'Star Marshal'];
const rankOf = (voyages) => Math.min(RANKS.length - 1, voyages);
const BALLS = 3;
const fmt = (n) => Math.round(n).toLocaleString('en-US');

// ---------------------------------------------------------------- sound

function makeSound() {
  let ac = null, master = null, on = localStorage.getItem('pinball-sound') !== 'off';
  const ensure = () => {
    if (!on) return null;
    if (!ac) { try { ac = new AudioContext(); master = ac.createGain(); master.gain.value = 0.25; master.connect(ac.destination); } catch { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  function tone(f0, f1, dur, type = 'square', vol = 0.5, delay = 0) {
    const a = ensure(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.4, hp = 1500) {
    const a = ensure(); if (!a) return;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  const fx = {
    flipper: () => noise(0.05, 0.35, 2500),
    bumper: () => { tone(880, 220, 0.12, 'square', 0.35); tone(1320, 660, 0.08, 'triangle', 0.25); },
    sling: () => tone(520, 180, 0.09, 'sawtooth', 0.3),
    lane: () => tone(1200, 1800, 0.1, 'triangle', 0.35),
    comet: () => { tone(300, 120, 0.12, 'square', 0.35); noise(0.06, 0.2, 800); },
    beacon: () => tone(1500, 1500, 0.08, 'sine', 0.4),
    plunge: () => noise(0.18, 0.4, 300),
    worm: () => { tone(200, 1600, 0.5, 'sawtooth', 0.25); tone(100, 800, 0.5, 'sine', 0.3); },
    award: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 'square', 0.25, i * 0.08)),
    big: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f * 1.01, 0.18, 'square', 0.28, i * 0.09)),
    drain: () => tone(400, 60, 0.7, 'sawtooth', 0.3),
    tilt: () => tone(90, 70, 0.8, 'square', 0.4),
    nudge: () => noise(0.08, 0.25, 200),
  };
  return {
    play: (n) => { try { fx[n]?.(); } catch { /* audio is best effort */ } },
    get on() { return on; },
    toggle() { on = !on; localStorage.setItem('pinball-sound', on ? 'on' : 'off'); if (on) ensure(); return on; },
  };
}

// ---------------------------------------------------------------- the game

function newGame() {
  return {
    mode: 'attract', // attract | play | over
    score: 0, ball: 1, extra: 0, mult: 1, bonus: 0,
    balls: [], queue: [], // queue: times (sim clock) to auto-launch extra balls
    lanes: [0, 0, 0], comets: [0, 0, 0], beacons: [0, 0, 0], cometsResetAt: 0,
    wormLit: false, voyage: null, voyages: 0, jackpot: false, multiball: false,
    saveUntil: 0, tiltMeter: 0, tilted: false, skillLane: -1, skillUntil: 0,
    flip: [{ a: FL.rest, w: 0, held: false }, { a: FL.rest, w: 0, held: false }],
    pull: 0, pulling: false, now: 0, endAt: 0, cool: new Map(),
    fx: { bump: [0, 0, 0], sling: [0, 0], worm: 0 },
    msg: null, // { a, b, until }
  };
}

export function mount(container, ctx) {
  const sound = makeSound();
  let G = newGame();
  let scores = ctx.snapshot?.scores ?? [];
  const players = new Map();  // uid -> { s, b, r, v, at }   who's playing now
  const watchers = new Map(); // uid -> last 'watch' time    who's watching me
  let watching = null;        // uid I'm watching
  let remote = null;          // last frame from them
  let paused = false;
  let lastPb = 0, lastFrame = 0, lastWatchPing = 0;

  // ---------------- DOM
  const style = h('style', null, CSS);
  const canvas = h('canvas', { class: 'pb-canvas' });
  const stage = h('div', { class: 'pb-stage' }, canvas);
  const dmd = h('canvas', { class: 'pb-dmd', width: 384, height: 96 });
  const startBtn = h('button', { class: 'btn btn-primary pb-start', onclick: () => startGame() }, 'Start game');
  const soundBtn = h('button', { class: 'btn pb-sound', onclick: () => { sound.toggle(); soundBtn.textContent = sound.on ? 'Sound on' : 'Sound off'; } }, sound.on ? 'Sound on' : 'Sound off');
  const launchBtn = h('button', { class: 'btn pb-launch', title: 'Hold to pull the plunger back, let go to fire' }, 'Launch');
  const mission = h('div', { class: 'pb-mission' });
  const live = h('div', { class: 'pb-list' });
  const board = h('div', { class: 'pb-list' });
  const watchBar = h('div', { class: 'pb-watchbar', hidden: true });
  const side = h('div', { class: 'pb-side' },
    dmd,
    h('div', { class: 'pb-row' }, startBtn, soundBtn),
    mission,
    h('div', { class: 'pb-h' }, 'Playing now'), live,
    h('div', { class: 'pb-h' }, 'High scores'), board,
    h('div', { class: 'pb-keys' },
      h('div', null, h('b', null, 'Z'), ' / ', h('b', null, 'Left Shift'), ' / ', h('b', null, '←'), ' left flipper'),
      h('div', null, h('b', null, '/'), ' / ', h('b', null, 'Right Shift'), ' / ', h('b', null, '→'), ' right flipper'),
      h('div', null, h('b', null, 'Space'), ' (hold, let go) plunger and start'),
      h('div', null, h('b', null, 'X'), ' / ', h('b', null, '.'), ' / ', h('b', null, '↑'), ' nudge, careful of the tilt'),
      h('div', null, h('b', null, 'P'), ' pause. Tap the left or right half of the table to flip.')));
  const root = h('div', { class: 'pb-root', tabindex: '0' }, style, h('div', { class: 'pb-main' }, watchBar, stage, launchBtn), side);
  container.appendChild(root);
  const g2 = canvas.getContext('2d');
  const dctx = dmd.getContext('2d');

  // ---------------- static art, drawn once per size
  let scale = 1, art = null, dpr = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    scale = Math.min(r.width / W, r.height / H);
    const cw = Math.floor(W * scale), ch = Math.floor(H * scale);
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    canvas.width = Math.floor(cw * dpr); canvas.height = Math.floor(ch * dpr);
    art = document.createElement('canvas');
    art.width = canvas.width; art.height = canvas.height;
    const a = art.getContext('2d');
    a.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    drawArt(a);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  // ---------------- messages and scoring
  function say(a, b = '', ms = 2200) { G.msg = { a, b, until: performance.now() + ms }; }
  function add(points, bonus = 0) {
    if (G.tilted || G.mode !== 'play') return;
    G.score += points;
    G.bonus += bonus;
  }
  function progress(kind, n = 1) {
    const v = G.voyage;
    if (!v || v.kind !== kind || G.mode !== 'play' || G.tilted) return;
    v.have = Math.min(v.need, v.have + n);
    if (v.have >= v.need) completeVoyage();
  }
  function completeVoyage() {
    const v = G.voyage;
    G.voyage = null;
    G.voyages++;
    const award = 50_000 * G.voyages;
    add(award, 10_000);
    sound.play('big');
    say(`${v.name.toUpperCase()} REACHED`, `${fmt(award)}  ${RANKS[rankOf(G.voyages)].toUpperCase()}`, 3000);
    if (G.voyages === 5) { G.extra++; setTimeout(() => say('EXTRA BALL', ''), 3100); }
    if (G.voyages % 3 === 0) startMultiball();
  }
  function startMultiball() {
    G.multiball = true;
    G.jackpot = true;
    G.queue.push(G.now + 1.2, G.now + 2.4);
    G.saveUntil = Math.max(G.saveUntil, G.now + 15);
    setTimeout(() => say('ASTEROID STORM', 'WORMHOLE = JACKPOT', 3000), 3100);
  }
  function lightWorm(why) {
    if (G.wormLit) return;
    G.wormLit = true;
    say(why, 'WORMHOLE LIT');
  }

  function onHit(kind, id, ball, impact) {
    if (G.tilted || G.mode !== 'play') return;
    const key = kind + id;
    const last = G.cool.get(key) ?? -1;
    if (G.now - last < 0.06) return;
    G.cool.set(key, G.now);
    if (kind === 'bumper') {
      G.fx.bump[id] = 1; add(1000, 100); sound.play('bumper'); progress('pulsar');
    } else if (kind === 'sling') {
      if (impact < 70) return;
      G.fx.sling[id] = 1; add(250, 50); sound.play('sling'); progress('sling');
    } else if (kind === 'comet') {
      if (G.comets[id]) return;
      G.comets[id] = 1; add(1500, 500); sound.play('comet'); progress('comet');
      if (G.comets.every(Boolean)) {
        add(15_000, 2000);
        G.cometsResetAt = G.now + 1.2;
        lightWorm('COMETS CLEARED');
        sound.play('award');
      }
    } else if (kind === 'beacon') {
      if (impact < 40) return;
      const was = G.beacons[id];
      G.beacons[id] = 1; add(was ? 500 : 2000, 300); sound.play('beacon'); progress('beacon');
      if (!was && G.beacons.every(Boolean)) {
        add(15_000, 2000);
        G.beacons = [0, 0, 0];
        G.saveUntil = Math.max(G.saveUntil, G.now + 20);
        say('BEACONS LIT', 'SHIELD ON 20s');
        sound.play('award');
      }
    }
  }
  function onSensor(s, ball) {
    if (G.tilted || G.mode !== 'play') return;
    if (s.kind === 'lane') {
      if (G.skillLane === s.id && G.now < G.skillUntil) { add(50_000); say('SKILL SHOT', '50,000'); sound.play('big'); }
      G.skillLane = -1;
      add(2500, 250); progress('lane'); sound.play('lane');
      G.lanes[s.id] = 1;
      if (G.lanes.every(Boolean)) {
        G.lanes = [0, 0, 0];
        add(10_000);
        if (G.mult < 5) { G.mult++; say('LANES COMPLETE', `BONUS ${G.mult}X`); } else say('LANES COMPLETE', '10,000');
        lightWorm('LANES COMPLETE');
        sound.play('award');
      }
    } else if (s.kind === 'inlane') { add(500, 100); sound.play('lane'); }
    else if (s.kind === 'outlane') { add(2000); }
  }
  function onWorm(ball) {
    ball.held = G.now;
    ball.vx = ball.vy = 0;
    ball.x = WORM.x; ball.y = WORM.y;
    G.fx.worm = 1;
    sound.play('worm');
    let hold = 1.0;
    if (G.tilted || G.mode !== 'play') { ball.release = G.now + hold; return; }
    if (G.jackpot && G.multiball) {
      const j = 250_000 + 50_000 * G.voyages;
      add(j); say('JACKPOT', fmt(j), 2500); sound.play('big'); hold = 1.6;
    } else if (G.wormLit && !G.voyage) {
      const p = PLANETS[G.voyages % PLANETS.length];
      const lap = Math.floor(G.voyages / PLANETS.length);
      G.voyage = { name: p.name, kind: p.kind, need: Math.round(p.need * (1 + lap * 0.5)), have: 0, color: p.color };
      G.wormLit = false;
      add(20_000, 2000);
      say(`VOYAGE TO ${p.name.toUpperCase()}`, `${G.voyage.need} ${KIND_TEXT[p.kind].toUpperCase()}`, 3000);
      hold = 2.2;
    } else if (G.wormLit) {
      add(25_000, 1000); say('WORMHOLE', '25,000'); G.wormLit = false; hold = 1.4;
    } else {
      add(5000, 500); hold = 0.8;
    }
    ball.release = G.now + hold;
  }

  // ---------------- balls
  function serveBall(auto = false) {
    const b = { x: LANE.x, y: LANE.rest - R - 1, vx: 0, vy: 0, inside: new Set(), trail: [], held: null, auto: auto ? G.now + 0.5 : null, inLane: true };
    G.balls.push(b);
    if (!auto) {
      G.skillLane = Math.floor(Math.random() * 3);
      G.skillUntil = Infinity;
    }
    return b;
  }
  function startGame() {
    if (watching) stopWatching();
    G = newGame();
    G.mode = 'play';
    serveBall();
    say('READY FOR LAUNCH', 'BALL 1', 2000);
    paused = false;
    startBtn.textContent = 'Restart';
    root.focus();
    sound.play('award');
  }
  function endBall() {
    if (G.mode !== 'play') return;
    const bonus = G.tilted ? 0 : G.bonus * G.mult;
    G.score += bonus;
    say(G.tilted ? 'TILT' : `BONUS ${fmt(G.bonus)} X${G.mult}`, G.tilted ? 'NO BONUS' : fmt(bonus), 2200);
    G.endAt = G.now + 2.2;
    G.mode = 'bonus';
  }
  function nextBall() {
    G.tilted = false; G.tiltMeter = 0; G.bonus = 0; G.mult = 1;
    G.multiball = false; G.jackpot = false;
    if (G.extra > 0) { G.extra--; say('SHOOT AGAIN', `BALL ${G.ball}`); }
    else if (G.ball >= BALLS) { gameOver(); return; }
    else { G.ball++; say(`BALL ${G.ball}`, RANKS[rankOf(G.voyages)].toUpperCase()); }
    G.mode = 'play';
    serveBall();
  }
  function gameOver() {
    G.mode = 'over';
    say('GAME OVER', fmt(G.score), 6000);
    startBtn.textContent = 'Start game';
    sound.play('drain');
    ctx.ephemeral({ t: 'pb', on: false, s: G.score });
    if (G.score > 0) ctx.send({ t: 'score', score: Math.min(2e9, Math.round(G.score)), rank: rankOf(G.voyages), voyages: G.voyages }).catch((e) => toast(e.message, 'error'));
  }
  function nudge(dx) {
    if (G.mode !== 'play' || G.tilted) return;
    for (const b of G.balls) if (b.held == null && !b.inLane) { b.vx += dx * 110; b.vy -= 70; }
    G.tiltMeter += 1;
    sound.play('nudge');
    if (G.tiltMeter > 3) {
      G.tilted = true; say('TILT', '', 3000); sound.play('tilt');
      for (const f of G.flip) f.held = false;
    } else if (G.tiltMeter > 2) say('DANGER', 'CAREFUL', 1200);
  }

  // ---------------- physics
  function collideSeg(b, s) {
    if ((s.kind === 'comet' && G.comets[s.id])) return;
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    let t = ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / (dx * dx + dy * dy);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const cx = s.ax + dx * t, cy = s.ay + dy * t;
    let nx = b.x - cx, ny = b.y - cy;
    const rr = R + s.r, d2 = nx * nx + ny * ny;
    if (d2 >= rr * rr) return;
    if (s.oneway && (b.x - s.ax) * s.nx + (b.y - s.ay) * s.ny < 0) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x += nx * (rr - d); b.y += ny * (rr - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny;
      if (s.kind) {
        onHit(s.kind, s.id, b, -vn);
        if (s.kind === 'sling' && -vn > 70 && !G.tilted) { b.vx += nx * 620; b.vy += ny * 620; }
      }
    }
  }
  function collideCircle(b, c) {
    let nx = b.x - c.x, ny = b.y - c.y;
    const rr = R + c.r, d2 = nx * nx + ny * ny;
    if (d2 >= rr * rr) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x = c.x + nx * rr; b.y = c.y + ny * rr;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + c.e) * vn * nx; b.vy -= (1 + c.e) * vn * ny; }
    if (c.kind === 'bumper' && !G.tilted && (G.now - (G.cool.get('bumper' + c.id) ?? -1)) >= 0.06) {
      b.vx += nx * 560; b.vy += ny * 560;
      onHit('bumper', c.id, b, -vn);
    }
  }
  function flipperGeom(i, f) {
    const p = PIVOTS[i];
    const ang = p.side > 0 ? f.a : Math.PI - f.a;
    return { px: p.x, py: p.y, ex: p.x + Math.cos(ang) * FL.len, ey: p.y + Math.sin(ang) * FL.len, w: p.side > 0 ? f.w : -f.w };
  }
  function collideFlipper(b, i, f) {
    const g = flipperGeom(i, f);
    const dx = g.ex - g.px, dy = g.ey - g.py;
    let t = ((b.x - g.px) * dx + (b.y - g.py) * dy) / (dx * dx + dy * dy);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rad = FL.r0 + (FL.r1 - FL.r0) * t;
    const cx = g.px + dx * t, cy = g.py + dy * t;
    let nx = b.x - cx, ny = b.y - cy;
    const rr = R + rad, d2 = nx * nx + ny * ny;
    if (d2 >= rr * rr) return;
    const d = Math.sqrt(d2) || 1e-4;
    nx /= d; ny /= d;
    b.x += nx * (rr - d); b.y += ny * (rr - d);
    const rx = cx + nx * rad - g.px, ry = cy + ny * rad - g.py;
    const svx = -g.w * ry, svy = g.w * rx;
    const rel = (b.vx - svx) * nx + (b.vy - svy) * ny;
    if (rel < 0) { b.vx -= 1.3 * rel * nx; b.vy -= 1.3 * rel * ny; }
  }
  function collideBalls(a, b) {
    let nx = b.x - a.x, ny = b.y - a.y;
    const d2 = nx * nx + ny * ny;
    if (d2 >= 4 * R * R || d2 === 0) return;
    const d = Math.sqrt(d2); nx /= d; ny /= d;
    const push = (2 * R - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rel < 0) { const j = -0.95 * rel; a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; }
  }

  function step(dt) {
    G.now += dt;
    // Flippers.
    G.flip.forEach((f) => {
      const old = f.a;
      const up = f.held && !G.tilted && G.mode === 'play';
      f.a = up ? Math.max(FL.up, f.a - FL.upSpeed * dt) : Math.min(FL.rest, f.a + FL.downSpeed * dt);
      f.w = (f.a - old) / dt;
    });
    // Plunger.
    if (G.pulling) G.pull = Math.min(1, G.pull + dt * 1.4);
    const plY = LANE.rest + G.pull * LANE.travel;
    // Comets reset after the bank is cleared.
    if (G.cometsResetAt && G.now > G.cometsResetAt && !G.balls.some((b) => b.x < 115 && b.x > 85 && b.y > 405 && b.y < 525)) { G.comets = [0, 0, 0]; G.cometsResetAt = 0; }
    // Auto-launched balls (multiball, saves).
    while (G.queue.length && G.now >= G.queue[0] && G.mode === 'play') { G.queue.shift(); serveBall(true); }

    for (const b of G.balls) {
      if (b.held != null) {
        if (G.now >= b.release) { b.held = null; b.vx = (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 120); b.vy = 260; b.inside.add('worm'); }
        continue;
      }
      if (b.auto != null && G.now >= b.auto) { b.auto = null; b.vy = -1750; sound.play('plunge'); }
      b.vy += G_ACC * dt;
      b.vx *= 1 - 0.12 * dt; b.vy *= 1 - 0.12 * dt;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > MAX_V) { b.vx *= MAX_V / sp; b.vy *= MAX_V / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const s of segs) collideSeg(b, s);
      for (const c of circles) collideCircle(b, c);
      // Plunger face.
      if (b.x > 466 && b.y + R > plY) { b.y = plY - R; if (b.vy > 0) b.vy = -b.vy * 0.15; }
      if (b.inLane && b.x < 460) b.inLane = false;
      for (let i = 0; i < 2; i++) collideFlipper(b, i, G.flip[i]);
      // Sensors: fire once on entering.
      for (const s of SENSORS) {
        const key = s.kind + s.id;
        const inside = (b.x - s.x) ** 2 + (b.y - s.y) ** 2 < s.r * s.r;
        if (inside && !b.inside.has(key)) { b.inside.add(key); onSensor(s, b); } else if (!inside) b.inside.delete(key);
      }
      const dw = (b.x - WORM.x) ** 2 + (b.y - WORM.y) ** 2;
      if (dw < 12 * 12) {
        if (!b.inside.has('worm') && Math.hypot(b.vx, b.vy) < 1250) onWorm(b);
      } else if (dw > 30 * 30) b.inside.delete('worm');
      else if (!b.inside.has('worm')) { // the saucer's lip pulls a passing ball in a little
        b.vx += (WORM.x - b.x) * 6 * dt; b.vy += (WORM.y - b.y) * 6 * dt;
      }
    }
    for (let i = 0; i < G.balls.length; i++) for (let j = i + 1; j < G.balls.length; j++) collideBalls(G.balls[i], G.balls[j]);
    // Drains.
    for (let i = G.balls.length - 1; i >= 0; i--) {
      if (G.balls[i].y > H + 30) {
        G.balls.splice(i, 1);
        if (G.mode !== 'play') continue;
        if (G.now < G.saveUntil && !G.tilted) { G.queue.push(G.now + 0.8); say('SHIELD', 'BALL SAVED', 1500); sound.play('award'); }
      }
    }
    if (G.mode === 'play' && G.multiball && G.balls.length + G.queue.length <= 1) { G.multiball = false; G.jackpot = false; }
    if (G.mode === 'play' && !G.balls.length && !G.queue.length) { sound.play('drain'); endBall(); }
    if (G.mode === 'bonus' && G.now > G.endAt) nextBall();
    G.tiltMeter = Math.max(0, G.tiltMeter - dt * 0.6);
    for (let i = 0; i < 3; i++) G.fx.bump[i] = Math.max(0, G.fx.bump[i] - dt * 6);
    for (let i = 0; i < 2; i++) G.fx.sling[i] = Math.max(0, G.fx.sling[i] - dt * 6);
    G.fx.worm = Math.max(0, G.fx.worm - dt * 2);
  }

  // ---------------- input
  const typing = (e) => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); };
  const LEFT = new Set(['KeyZ', 'ShiftLeft', 'ArrowLeft']);
  const RIGHT = new Set(['Slash', 'ShiftRight', 'ArrowRight']);
  const PLUNGE = new Set(['Space', 'ArrowDown', 'Enter']);
  function flipper(i, down) {
    const f = G.flip[i];
    if (f.held === down) return;
    f.held = down;
    if (down && G.mode === 'play' && !G.tilted) {
      sound.play('flipper');
      // Lane change: the flippers move the lit top lanes along.
      const l = G.lanes;
      G.lanes = i === 0 ? [l[1], l[2], l[0]] : [l[2], l[0], l[1]];
    }
  }
  function plunger(down) {
    if (down) {
      if (G.mode === 'attract' || G.mode === 'over') { if (!watching) startGame(); return; }
      G.pulling = true;
    } else if (G.pulling) {
      G.pulling = false;
      const ball = G.balls.find((b) => b.x > 466 && b.y > LANE.rest - R - 30);
      if (ball) { ball.vy = -(450 + 1550 * G.pull); sound.play('plunge'); if (G.skillLane >= 0) G.skillUntil = G.now + 4; }
      G.pull = 0;
    }
  }
  function keydown(e) {
    if (!root.isConnected || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
    const c = e.code;
    let used = true;
    if (paused && c !== 'KeyP') { paused = false; }
    if (LEFT.has(c)) flipper(0, true);
    else if (RIGHT.has(c)) flipper(1, true);
    else if (PLUNGE.has(c)) { if (!e.repeat) plunger(true); }
    else if (c === 'KeyX') { if (!e.repeat) nudge(1); }
    else if (c === 'Period') { if (!e.repeat) nudge(-1); }
    else if (c === 'ArrowUp') { if (!e.repeat) nudge(0); }
    else if (c === 'KeyP') { if (!e.repeat && G.mode !== 'attract') paused = !paused; }
    else used = false;
    if (used) e.preventDefault();
  }
  function keyup(e) {
    const c = e.code;
    if (LEFT.has(c)) flipper(0, false);
    else if (RIGHT.has(c)) flipper(1, false);
    else if (PLUNGE.has(c)) plunger(false);
  }
  const pointers = new Map();
  canvas.addEventListener('pointerdown', (e) => {
    root.focus();
    paused = false;
    if (G.mode === 'attract' || G.mode === 'over') return;
    const r = canvas.getBoundingClientRect();
    const i = e.clientX - r.left < r.width / 2 ? 0 : 1;
    pointers.set(e.pointerId, i);
    canvas.setPointerCapture(e.pointerId);
    flipper(i, true);
  });
  const pointerUp = (e) => { const i = pointers.get(e.pointerId); if (i == null) return; pointers.delete(e.pointerId); if (![...pointers.values()].includes(i)) flipper(i, false); };
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);
  launchBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); root.focus(); paused = false; plunger(true); });
  launchBtn.addEventListener('pointerup', () => plunger(false));
  launchBtn.addEventListener('pointerleave', () => plunger(false));
  const blur = () => { G.flip.forEach((f) => { f.held = false; }); if (G.pulling) plunger(false); if (G.mode === 'play' || G.mode === 'bonus') paused = true; };
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);

  // ---------------- sharing
  ctx.onOp((op) => {
    if (op.t === 'scores') {
      scores = op.scores;
      renderBoard();
      if (op.last && op.last.uid !== ctx.me.id && op.last.score === scores[0]?.score) toast(`${ctx.user(op.last.uid)?.displayName ?? 'Someone'} set a new Starlane high score: ${fmt(op.last.score)}`);
    }
  });
  ctx.onEphemeral((d, from) => {
    if (d.t === 'pb') {
      if (d.on) players.set(from, { s: d.s, b: d.b, r: d.r, v: d.v, at: Date.now() });
      else { players.delete(from); if (watching === from) { remote = { ...(remote ?? {}), over: true }; } }
      renderLive();
    } else if (d.t === 'watch') {
      if (d.who === ctx.me.id) watchers.set(from, Date.now()); else watchers.delete(from);
    } else if (d.t === 'pf' && from === watching) {
      remote = d;
    } else if (d.t === 'bye') {
      players.delete(from); watchers.delete(from);
      if (watching === from) stopWatching();
      renderLive();
    }
  });
  function watch(uid) {
    if (G.mode === 'play' || G.mode === 'bonus') { toast('Finish your game first'); return; }
    watching = uid; remote = null;
    ctx.ephemeral({ t: 'watch', who: uid });
    lastWatchPing = Date.now();
    watchBar.hidden = false;
    launchBtn.hidden = true;
    watchBar.innerHTML = '';
    watchBar.append(h('span', null, `Watching ${ctx.user(uid)?.displayName ?? 'a friend'}`), h('button', { class: 'btn', onclick: stopWatching }, 'Stop watching'));
    renderLive();
  }
  function stopWatching() {
    if (watching) ctx.ephemeral({ t: 'watch', who: 0 });
    watching = null; remote = null;
    watchBar.hidden = true;
    launchBtn.hidden = false;
    mission.dataset.k = '';
    renderLive();
  }
  function renderLive() {
    live.innerHTML = '';
    const now = Date.now();
    for (const [uid, p] of players) if (now - p.at > 8000) players.delete(uid);
    if (!players.size) { live.append(h('div', { class: 'pb-empty' }, 'Nobody else is playing.')); return; }
    for (const [uid, p] of players) {
      const u = ctx.user(uid);
      live.append(h('div', { class: 'pb-item' },
        h('span', { class: 'pb-name' }, u?.displayName ?? 'Someone'),
        h('span', { class: 'pb-sub' }, `${fmt(p.s)} · ball ${p.b}${p.v ? ` · to ${p.v}` : ''}`),
        watching === uid ? h('button', { class: 'btn pb-mini', onclick: stopWatching }, 'Stop') : h('button', { class: 'btn pb-mini', onclick: () => watch(uid) }, 'Watch')));
    }
  }
  function renderBoard() {
    board.innerHTML = '';
    if (!scores.length) { board.append(h('div', { class: 'pb-empty' }, 'No scores yet. Be the first.')); return; }
    scores.slice(0, 12).forEach((s, i) => {
      board.append(h('div', { class: `pb-item ${s.uid === ctx.me.id ? 'me' : ''}` },
        h('span', { class: 'pb-pos' }, `${i + 1}`),
        h('span', { class: 'pb-name' }, ctx.user(s.uid)?.displayName ?? 'Someone'),
        h('span', { class: 'pb-sub' }, `${RANKS[s.rank] ?? ''}`),
        h('span', { class: 'pb-score' }, fmt(s.score))));
    });
  }
  function renderMission() {
    if (watching) {
      const p = players.get(watching);
      const wk = `w|${watching}|${p?.r}|${p?.v}|${!!remote?.over}`;
      if (mission.dataset.k === wk) return;
      mission.dataset.k = wk;
      mission.innerHTML = '';
      mission.append(h('div', { class: 'pb-rank' }, ctx.user(watching)?.displayName ?? ''), h('div', { class: 'pb-goal' }, p ? `${RANKS[p.r] ?? ''}${p.v ? `, flying to ${p.v}` : ''}` : (remote?.over ? 'Game over' : 'Waiting for their table…')));
      return;
    }
    const key = `${G.mode}|${G.voyages}|${G.voyage?.have}|${G.voyage?.name}|${G.wormLit}|${G.multiball}`;
    if (mission.dataset.k === key) return;
    mission.dataset.k = key;
    mission.innerHTML = '';
    const rank = RANKS[rankOf(G.voyages)];
    const next = PLANETS[G.voyages % PLANETS.length];
    let goal;
    if (G.mode === 'attract' || G.mode === 'over') goal = 'Press Start (or Space). Light the Wormhole by clearing the Comets or the top lanes, then sink it to fly a voyage.';
    else if (G.voyage) goal = `Voyage to ${G.voyage.name}: ${G.voyage.have} / ${G.voyage.need} ${KIND_TEXT[G.voyage.kind]}`;
    else if (G.wormLit) goal = `Wormhole lit: shoot it to fly to ${next.name}.`;
    else goal = `Next: ${next.name}. Clear the Comets or roll the three top lanes to light the Wormhole.`;
    const bar = G.voyage ? h('div', { class: 'pb-bar' }, h('div', { style: `width:${100 * G.voyage.have / G.voyage.need}%;background:${G.voyage.color}` })) : null;
    mission.append(h('div', { class: 'pb-rank' }, `Rank: ${rank}`, G.multiball ? h('span', { class: 'pb-mb' }, 'MULTIBALL') : null), h('div', { class: 'pb-goal' }, goal), bar);
  }
  renderBoard();
  renderLive();

  // A frame of the table for anyone watching, and the same shape the renderer takes.
  function viewOf() {
    let k = 0;
    G.lanes.forEach((v, i) => { if (v) k |= 1 << i; });
    G.comets.forEach((v, i) => { if (v) k |= 1 << (3 + i); });
    G.beacons.forEach((v, i) => { if (v) k |= 1 << (6 + i); });
    if (G.wormLit) k |= 1 << 9;
    if (G.jackpot && G.multiball) k |= 1 << 10;
    if (G.now < G.saveUntil && G.mode === 'play') k |= 1 << 11;
    if (G.tilted) k |= 1 << 12;
    if (G.skillLane >= 0 && G.now < G.skillUntil && G.balls.some((b) => b.inLane)) k |= (1 << 13) | (G.skillLane << 14);
    k |= (G.mult & 7) << 16;
    k |= (G.voyages & 15) << 19;
    if (G.voyage) k |= 1 << 23;
    return {
      b: G.balls.flatMap((b) => [Math.round(b.x), Math.round(b.y)]),
      f: G.flip.map((f) => Math.round(f.a * 1000)),
      p: Math.round(G.pull * 100),
      k,
      x: [...G.fx.bump, ...G.fx.sling, G.fx.worm].map((v) => Math.round(v * 9)),
      d: dmdLines(),
    };
  }
  function dmdLines() {
    if (G.msg && performance.now() < G.msg.until) return [G.msg.a, G.msg.b];
    if (paused) return ['PAUSED', 'PRESS ANY FLIPPER'];
    if (G.mode === 'attract') return ['STARLANE', scores[0] ? `HIGH ${fmt(scores[0].score)}` : 'PRESS START'];
    if (G.mode === 'over') return ['GAME OVER', fmt(G.score)];
    return [`BALL ${G.ball}${G.multiball ? '  MULTIBALL' : ''}`, fmt(G.score)];
  }

  // ---------------- drawing
  function drawArt(a) {
    // Space.
    const bg = a.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a0620'); bg.addColorStop(0.5, '#0b1030'); bg.addColorStop(1, '#05040f');
    a.fillStyle = bg; a.fillRect(0, 0, W, H);
    const neb = (x, y, r, c) => { const g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); a.fillStyle = g; a.fillRect(0, 0, W, H); };
    neb(120, 300, 260, 'rgba(120,40,170,0.28)');
    neb(400, 650, 280, 'rgba(20,90,170,0.25)');
    neb(260, 880, 200, 'rgba(200,60,90,0.15)');
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W, y = rnd() * H, s = rnd();
      a.fillStyle = `rgba(255,255,255,${0.2 + s * 0.7})`;
      a.fillRect(x, y, s > 0.93 ? 2 : 1, s > 0.93 ? 2 : 1);
    }
    // A ringed planet under the Wormhole.
    a.save();
    a.translate(250, 610);
    const pg = a.createRadialGradient(-20, -25, 10, 0, 0, 70);
    pg.addColorStop(0, '#5e7bd6'); pg.addColorStop(0.7, '#283a85'); pg.addColorStop(1, '#141b45');
    a.globalAlpha = 0.55;
    a.beginPath(); a.arc(0, 0, 66, 0, Math.PI * 2); a.fillStyle = pg; a.fill();
    a.strokeStyle = 'rgba(150,200,255,0.55)'; a.lineWidth = 5;
    a.beginPath(); a.ellipse(0, 0, 118, 22, -0.25, 0, Math.PI * 2); a.stroke();
    a.lineWidth = 2; a.strokeStyle = 'rgba(220,180,255,0.4)';
    a.beginPath(); a.ellipse(0, 0, 132, 27, -0.25, 0, Math.PI * 2); a.stroke();
    a.restore();
    // Logo.
    a.save();
    a.font = 'bold 30px "Trebuchet MS", sans-serif';
    a.textAlign = 'center';
    a.shadowColor = '#ff4fd8'; a.shadowBlur = 14;
    a.fillStyle = '#ffd6f6';
    a.fillText('STARLANE', 250, 728);
    a.font = '11px "Trebuchet MS", sans-serif';
    a.shadowBlur = 6; a.fillStyle = '#9fe8ff';
    a.fillText('DEEP SPACE PINBALL', 250, 745);
    a.restore();
    // Plunger lane floor.
    a.fillStyle = 'rgba(255,255,255,0.03)'; a.fillRect(466, 300, 34, 660);
    // Walls.
    a.lineCap = 'round'; a.lineJoin = 'round';
    for (const l of drawLines) {
      a.beginPath();
      l.pts.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)));
      if (l.style === 'gate') { a.strokeStyle = '#ffcf5a'; a.lineWidth = 3; a.stroke(); continue; }
      a.strokeStyle = 'rgba(80,220,255,0.25)'; a.lineWidth = 10; a.stroke();
      a.strokeStyle = '#7fe6ff'; a.lineWidth = 3; a.stroke();
    }
    // Lane dividers.
    for (const x of [175, 225, 275, 325]) {
      a.strokeStyle = '#c9b8ff'; a.lineWidth = 8;
      a.beginPath(); a.moveTo(x, 80); a.lineTo(x, 150); a.stroke();
    }
    // Inlane guide posts.
    for (const c of circles) if (!c.kind) { a.fillStyle = '#ff7ad9'; a.beginPath(); a.arc(c.x, c.y, c.r + 1, 0, Math.PI * 2); a.fill(); }
    // Slingshot bodies.
    for (const s of SLINGS) {
      a.beginPath(); a.moveTo(...s.a); a.lineTo(...s.b); a.lineTo(...s.c); a.closePath();
      a.fillStyle = 'rgba(255,80,180,0.18)'; a.fill();
      a.strokeStyle = '#ff9be0'; a.lineWidth = 3; a.stroke();
    }
    // Wormhole socket and its planet track.
    a.beginPath(); a.arc(WORM.x, WORM.y, 20, 0, Math.PI * 2); a.fillStyle = '#000'; a.fill();
    a.strokeStyle = '#6b4cff'; a.lineWidth = 3; a.stroke();
    // Insert labels.
    a.font = 'bold 9px "Trebuchet MS", sans-serif'; a.textAlign = 'center'; a.fillStyle = 'rgba(255,255,255,0.55)';
    a.save(); a.translate(141, 465); a.rotate(-Math.PI / 2); a.fillText('COMETS', 0, 0); a.restore();
    a.save(); a.translate(359, 465); a.rotate(Math.PI / 2); a.fillText('BEACONS', 0, 0); a.restore();
    a.fillText('WORMHOLE', WORM.x, WORM.y + 36);
    a.fillText('SHIELD', 250, 905);
  }

  function lamp(x, y, r, on, color, blink = false) {
    const t = performance.now() / 1000;
    const lit = on && (!blink || Math.sin(t * 12) > 0);
    g2.beginPath(); g2.arc(x, y, r, 0, Math.PI * 2);
    g2.fillStyle = lit ? color : 'rgba(255,255,255,0.08)';
    if (lit) { g2.shadowColor = color; g2.shadowBlur = 12; }
    g2.fill();
    g2.shadowBlur = 0;
    g2.strokeStyle = 'rgba(255,255,255,0.25)'; g2.lineWidth = 1; g2.stroke();
  }

  function draw(v) {
    if (!art) return;
    g2.setTransform(1, 0, 0, 1, 0, 0);
    g2.drawImage(art, 0, 0);
    g2.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    const t = performance.now() / 1000;
    const k = v.k;
    const bit = (n) => (k >> n) & 1;
    const fx = v.x;
    // Top lanes.
    LANE_X.forEach((x, i) => {
      const skill = bit(13) && ((k >> 14) & 3) === i;
      lamp(x, 165, 7, bit(i) || skill, skill ? '#ffe45a' : '#5affd2', skill);
    });
    // Bumpers.
    BUMPERS.forEach((b, i) => {
      const f = fx[i] / 9;
      g2.beginPath(); g2.arc(b.x, b.y, 24, 0, Math.PI * 2);
      const gr = g2.createRadialGradient(b.x - 6, b.y - 6, 2, b.x, b.y, 24);
      gr.addColorStop(0, f > 0 ? '#ffffff' : '#ffd0ff'); gr.addColorStop(0.5, f > 0 ? '#ff9cf0' : '#b23dd6'); gr.addColorStop(1, '#3a0f5c');
      g2.fillStyle = gr;
      g2.shadowColor = '#ff5ee8'; g2.shadowBlur = 8 + f * 30;
      g2.fill(); g2.shadowBlur = 0;
      g2.strokeStyle = '#ffe1ff'; g2.lineWidth = 3; g2.stroke();
      g2.beginPath(); g2.arc(b.x, b.y, 9, 0, Math.PI * 2); g2.fillStyle = f > 0 ? '#fff' : '#ffe9a8'; g2.fill();
    });
    // Slingshot flash.
    SLINGS.forEach((s, i) => {
      const f = fx[3 + i] / 9;
      if (!f) return;
      g2.beginPath(); g2.moveTo(...s.a); g2.lineTo(...s.c);
      g2.strokeStyle = `rgba(255,255,255,${f})`; g2.lineWidth = 6; g2.stroke();
    });
    // Comets (drop targets) and Beacons.
    COMETS.forEach((s, i) => {
      const down = bit(3 + i);
      g2.fillStyle = down ? 'rgba(255,140,60,0.15)' : '#ff8c3c';
      g2.fillRect(s.ax - 5, s.ay, 10, s.by - s.ay);
      if (!down) { g2.fillStyle = '#ffe0c0'; g2.fillRect(s.ax + 2, s.ay + 2, 3, s.by - s.ay - 4); }
      lamp(s.ax + 26, (s.ay + s.by) / 2, 5, !down, '#ff8c3c');
    });
    BEACONS.forEach((s, i) => {
      const on = bit(6 + i);
      g2.fillStyle = on ? '#6dff8a' : '#1f6b3a';
      if (on) { g2.shadowColor = '#6dff8a'; g2.shadowBlur = 14; }
      g2.fillRect(s.ax - 5, s.ay, 10, s.by - s.ay);
      g2.shadowBlur = 0;
      lamp(s.ax - 26, (s.ay + s.by) / 2, 5, on, '#6dff8a');
    });
    // Wormhole: a spinning swirl, bright when lit, gold for the jackpot.
    const lit = bit(9), jack = bit(10), wf = fx[5] / 9;
    g2.save();
    g2.translate(WORM.x, WORM.y);
    const col = jack ? '255,210,80' : lit ? '170,120,255' : '90,70,160';
    const pulse = lit || jack ? 0.6 + 0.4 * Math.sin(t * 6) : 0.35;
    for (let i = 0; i < 3; i++) {
      g2.rotate(t * 3 + i * 2.1);
      g2.beginPath();
      for (let a = 0; a < 5; a += 0.2) { const r = 3 + a * 3.2; g2.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g2.strokeStyle = `rgba(${col},${pulse})`; g2.lineWidth = 2; g2.stroke();
    }
    g2.restore();
    if (lit || jack || wf) { g2.beginPath(); g2.arc(WORM.x, WORM.y, 24 + wf * 10, 0, Math.PI * 2); g2.strokeStyle = `rgba(${col},${Math.max(pulse, wf)})`; g2.lineWidth = 3; g2.shadowColor = `rgb(${col})`; g2.shadowBlur = 16; g2.stroke(); g2.shadowBlur = 0; }
    // Planet track around the Wormhole: done, current, to come.
    const done = (k >> 19) & 15, flying = bit(23);
    PLANETS.forEach((p, i) => {
      const a = Math.PI * (0.85 + i * (1.3 / (PLANETS.length - 1)));
      const x = WORM.x + Math.cos(a) * 62, y = WORM.y + Math.sin(a) * 50;
      const lap = done % PLANETS.length;
      lamp(x, y, 6, i < lap || (flying && i === lap), p.color, flying && i === lap);
    });
    // Bonus multiplier.
    const mult = (k >> 16) & 7;
    g2.font = 'bold 11px "Trebuchet MS", sans-serif'; g2.textAlign = 'center';
    [2, 3, 4, 5].forEach((m, i) => {
      const x = 205 + i * 30, on = mult >= m;
      g2.fillStyle = on ? '#ffe45a' : 'rgba(255,255,255,0.15)';
      if (on) { g2.shadowColor = '#ffe45a'; g2.shadowBlur = 8; }
      g2.fillText(`${m}X`, x, 790);
      g2.shadowBlur = 0;
    });
    // Shield (ball save).
    lamp(250, 885, 8, bit(11), '#5ad8ff', true);
    // Plunger.
    const py = LANE.rest + (v.p / 100) * LANE.travel;
    g2.fillStyle = '#9aa3b8'; g2.fillRect(472, py, 22, 960 - py);
    g2.fillStyle = '#e8ecf5'; g2.fillRect(470, py, 26, 6);
    // Flippers.
    v.f.forEach((a1000, i) => {
      const p = PIVOTS[i], a = a1000 / 1000;
      const ang = p.side > 0 ? a : Math.PI - a;
      const ex = p.x + Math.cos(ang) * FL.len, ey = p.y + Math.sin(ang) * FL.len;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      g2.beginPath();
      g2.moveTo(p.x + nx * FL.r0, p.y + ny * FL.r0);
      g2.lineTo(ex + nx * FL.r1, ey + ny * FL.r1);
      g2.arc(ex, ey, FL.r1, ang + Math.PI / 2, ang - Math.PI / 2, true);
      g2.lineTo(p.x - nx * FL.r0, p.y - ny * FL.r0);
      g2.arc(p.x, p.y, FL.r0, ang - Math.PI / 2, ang + Math.PI / 2, true);
      g2.closePath();
      g2.fillStyle = '#f2f4ff'; g2.shadowColor = '#7fe6ff'; g2.shadowBlur = 10; g2.fill(); g2.shadowBlur = 0;
      g2.strokeStyle = '#ff4f9a'; g2.lineWidth = 3; g2.stroke();
      g2.beginPath(); g2.arc(p.x, p.y, 3, 0, Math.PI * 2); g2.fillStyle = '#555'; g2.fill();
    });
    // Balls, with a short trail.
    for (let i = 0; i < v.b.length; i += 2) {
      const x = v.b[i], y = v.b[i + 1];
      const gr = g2.createRadialGradient(x - 3, y - 4, 1, x, y, R);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#d7dbe6'); gr.addColorStop(1, '#5a6070');
      g2.beginPath(); g2.arc(x, y, R, 0, Math.PI * 2);
      g2.fillStyle = gr; g2.shadowColor = 'rgba(160,220,255,0.8)'; g2.shadowBlur = 8; g2.fill(); g2.shadowBlur = 0;
    }
    if (bit(12)) {
      g2.font = 'bold 64px "Trebuchet MS", sans-serif'; g2.textAlign = 'center';
      g2.fillStyle = `rgba(255,60,60,${0.5 + 0.5 * Math.sin(t * 10)})`;
      g2.fillText('TILT', 250, 480);
    }
  }

  // The dot-matrix display: text drawn small, then shown as round dots.
  const dmdSrc = document.createElement('canvas');
  dmdSrc.width = 128; dmdSrc.height = 32;
  const dsc = dmdSrc.getContext('2d', { willReadFrequently: true });
  let dmdKey = '';
  function drawDmd(lines) {
    const key = lines.join('|');
    if (key === dmdKey) return;
    dmdKey = key;
    dsc.fillStyle = '#000'; dsc.fillRect(0, 0, 128, 32);
    dsc.fillStyle = '#fff'; dsc.textAlign = 'center'; dsc.textBaseline = 'middle';
    const fit = (text, size, y) => {
      let s = size;
      do { dsc.font = `bold ${s}px "Arial Narrow", Arial, sans-serif`; s--; } while (dsc.measureText(text).width > 124 && s > 6);
      dsc.fillText(text, 64, y);
    };
    fit(String(lines[0] ?? ''), 11, 8);
    fit(String(lines[1] ?? ''), 15, 23);
    const px = dsc.getImageData(0, 0, 128, 32).data;
    dctx.fillStyle = '#120600'; dctx.fillRect(0, 0, dmd.width, dmd.height);
    const c = dmd.width / 128;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) {
      const v = px[(y * 128 + x) * 4];
      dctx.fillStyle = v > 110 ? '#ff9a2e' : v > 50 ? '#7a3a10' : '#2a1204';
      dctx.beginPath(); dctx.arc(x * c + c / 2, y * c + c / 2, c * 0.42, 0, Math.PI * 2); dctx.fill();
    }
  }

  // ---------------- the loop
  let raf = 0, last = performance.now();
  const idleView = () => ({ b: [], f: [FL.rest * 1000, FL.rest * 1000], p: 0, k: 0, x: [0, 0, 0, 0, 0, 0], d: dmdLines() });
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    if (watching) {
      if (Date.now() - lastWatchPing > 2000) { ctx.ephemeral({ t: 'watch', who: watching }); lastWatchPing = Date.now(); }
      const v = remote ?? idleView();
      draw(v);
      drawDmd(remote?.d ?? ['CONNECTING', '']);
      renderMission();
      return;
    }
    if (!paused && (G.mode === 'play' || G.mode === 'bonus')) {
      while (dt > 1e-6) { const s = Math.min(STEP, dt); step(s); dt -= s; }
    }
    const v = viewOf();
    draw(v);
    drawDmd(v.d);
    renderMission();
    // Tell the room.
    const playing = G.mode === 'play' || G.mode === 'bonus';
    const t = Date.now();
    if (playing && t - lastPb > 1000) {
      lastPb = t;
      ctx.ephemeral({ t: 'pb', on: true, s: Math.round(G.score), b: G.ball, r: rankOf(G.voyages), v: G.voyage?.name ?? null });
      renderLive();
    }
    for (const [uid, at] of watchers) if (t - at > 5000) watchers.delete(uid);
    if (watchers.size && t - lastFrame > 33) { lastFrame = t; ctx.ephemeral({ t: 'pf', ...v }); }
  }
  raf = requestAnimationFrame(frame);
  resize();
  root.focus();
  // For tests: run the simulation without waiting for real time.
  root.pbTest = { get G() { return G; }, startGame, step, flipper, plunger, nudge, setPaused: (p) => { paused = p; } };

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      if (G.mode === 'play' || G.mode === 'bonus') ctx.ephemeral({ t: 'pb', on: false, s: G.score });
      if (watching) ctx.ephemeral({ t: 'watch', who: 0 });
    },
  };
}

// Styles live here (style.css only loads when the app starts, and this may arrive with an update).
const CSS = `
.pb-root{display:flex;flex:1;width:100%;height:100%;min-height:0;gap:14px;padding:12px;box-sizing:border-box;background:radial-gradient(ellipse at 30% 0%,#1a1240 0%,#07060f 70%);outline:none;color:#dfe6ff}
.pb-main{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px}
.pb-stage{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.pb-canvas{border-radius:14px;box-shadow:0 0 0 3px #2a2350,0 0 40px rgba(120,80,255,.35);touch-action:none;cursor:pointer}
.pb-launch{min-width:160px}.pb-launch[hidden]{display:none}
.pb-watchbar{display:flex;gap:10px;align-items:center;font-weight:600;color:#ffcf5a}
.pb-watchbar[hidden]{display:none}
.pb-side{width:300px;flex:none;display:flex;flex-direction:column;gap:10px;overflow:auto}
.pb-dmd{width:100%;aspect-ratio:4/1;border-radius:8px;border:3px solid #2b1a0a;background:#120600;box-shadow:0 0 18px rgba(255,140,40,.25)}
.pb-row{display:flex;gap:8px}.pb-row .btn{flex:1}
.pb-mission{background:rgba(255,255,255,.05);border:1px solid rgba(160,140,255,.25);border-radius:10px;padding:10px;font-size:13px;line-height:1.4}
.pb-rank{font-weight:700;color:#c9b8ff;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center}
.pb-mb{font-size:11px;color:#1a0f00;background:#ffcf5a;border-radius:4px;padding:1px 6px}
.pb-bar{height:6px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:8px;overflow:hidden}.pb-bar>div{height:100%}
.pb-h{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f9bd0;margin-top:4px}
.pb-list{display:flex;flex-direction:column;gap:4px}
.pb-item{display:flex;align-items:center;gap:8px;font-size:13px;padding:5px 8px;border-radius:6px;background:rgba(255,255,255,.04)}
.pb-item.me{background:rgba(120,90,255,.18)}
.pb-pos{width:18px;color:#8f9bd0;text-align:right}
.pb-name{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:110px}
.pb-sub{flex:1;color:#8f9bd0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-score{font-variant-numeric:tabular-nums;font-weight:700;color:#ffcf5a}
.pb-mini{padding:2px 8px;font-size:12px}
.pb-empty{font-size:12px;color:#8f9bd0}
.pb-keys{font-size:12px;color:#8f9bd0;line-height:1.6;margin-top:auto;padding-top:8px}
.pb-keys b{color:#dfe6ff}
`;
