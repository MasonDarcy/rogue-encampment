/**
 * Artillery: the rules and the physics, shared by the server (which decides every shot) and the
 * page (which draws the same ground from the same seed, and the same craters in the same order).
 * Pure JavaScript, no DOM, no Node.
 *
 * The field is FIELD metres square, centred on 0,0, x east and z south, y up. Its ground is a
 * GRID x GRID heightmap made from a seed, then lowered by every crater so far.
 * Bearing is in degrees clockwise from north (-z); elevation in degrees above level.
 */

export const FIELD = 1200;
export const GRID = 257;
export const CELL = FIELD / (GRID - 1);
export const G = 9.81;
export const MAX_SPEED = 110;      // m/s at 100% power: about 1.2 km on flat ground at 45°
export const TANK_HP = 100;
export const TANK_REACH = 3.6;     // a shell this close to a tank's middle hits it
export const MUZZLE = 3.6;         // barrel length, from the pivot (the trunnions) to the muzzle
export const PIVOT = 2.0;          // the barrel's pivot, above the ground
export const MAX_WIND = 2.4;       // m/s² of sideways push, at most
export const TURN_SECONDS = 90;
export const MAX_PLAYERS = 8;
export const DT = 1 / 60;
export const SAMPLE_EVERY = 3;     // path points: every 3 steps (20 a second)
export const MOVES = 2;            // relocations each gun gets a game
export const MOVE_RANGE = 150;     // how far one goes, at most (metres)
export const MOVE_CLEAR = 25;      // how close to another gun it may land
export const GUIDE = 35;           // metres of the shell's path shown while aiming
export const WIND_REF = 250;       // the wind given as a game's wind is the wind at this height

/**
 * Fog of war (a lobby option, on by default): nobody knows where the others are until they find
 * them, and each fire-control computer has only a rough model of the ground until it's surveyed.
 * Ways to learn: your own survey round your gun (HOME), anything within SIGHT of it, scout drones
 * (DRONES a game, flown live), every shell you fire (a strip under its flight, a patch where it
 * lands, guns near the impact spotted, the wind measured at its top), and others' muzzle flashes
 * (a rough fix, FLASH_ERR). A weather drone (WEATHER a game) gives the exact winds aloft for
 * WEATHER_TURNS of your turns; otherwise you know the wind at your gun and a forecast aloft.
 */
export const FOG = {
  HOME: 170, SIGHT: 120, MOVE_SCAN: 120,
  DRONES: 3, DRONE_SPEED: 55, DRONE_BOOST: 85, DRONE_BATTERY: 20, DRONE_ALT: 85,
  DRONE_SCAN: 105, DRONE_SPOT: 125, DRONE_HEARD: 260, DRONE_STEP: 30,
  SHELL_SWATH: 32, SHELL_STEP: 40, IMPACT_SCAN: 85, IMPACT_SPOT: 75,
  FLASH_ERR: 90, WEATHER: 2, WEATHER_TURNS: 3,
  FORECAST_ANG: 35, FORECAST_SPD: 0.6,  // how far out the forecast aloft can be (degrees, m/s²)
};

// Every gun starts with the Shell; the rest are found by research (one random weapon a turn spent
// researching, instead of firing), and once found they never run out. Some are much better than
// others, so a lucky first draw is worth a lot. odds (from the tier): how likely research is to
// turn it up, against the others not yet found.
//   split: bursts into that many at the top of its arc (spread: how wide)
//   speed: muzzle speed against a shell's
//   windK: how much of the wind it feels (1 if not given)
//   fuse: bursts this high over the ground, or this close to a gun, coming down
//   bounce: skips off the ground that many times first
//   seek: steers at the nearest gun within this many metres, coming down
//   flare: lights up the ground this far round where it lands (fog: surveyed, and guns there seen)
//   core: full damage anywhere within this many metres (then falling off to the radius)
//   nuke: goes off as a nuclear blast (the page draws a flash, a shockwave and a mushroom cloud)
// tier: how strong (and how rare) it is; research turns up a weapon by its tier's odds.
export const TIERS = [
  { name: 'Standard', color: '#b9b09a', odds: 0 },
  { name: 'Common', color: '#9fd8ff', odds: 12 },
  { name: 'Rare', color: '#7ee08a', odds: 7 },
  { name: 'Epic', color: '#c88cff', odds: 3.5 },
  { name: 'Legendary', color: '#ffb43c', odds: 1.2 },
];
export const WEAPONS = {
  shell: { name: 'Shell', tier: 0, radius: 15, damage: 40, crater: 5, blurb: 'The standard round: a fair blast, a fair crater, pushed about by the wind.' },
  cluster: { name: 'Cluster', tier: 1, radius: 11, damage: 26, crater: 3, split: 6, spread: 10, blurb: 'Bursts into 6 bomblets at the top of its arc, which land in a scatter round where it was going.' },
  airburst: { name: 'Airburst', tier: 1, radius: 24, damage: 44, crater: 1, fuse: 9, blurb: 'Proximity fuse: goes off 9 m over the ground, or as it passes a gun. Wide blast, so near misses count; barely a crater.' },
  skipper: { name: 'Skipper', tier: 1, radius: 16, damage: 48, crater: 4, bounce: 1, blurb: 'Skips off the ground once and carries on, then goes off where it lands again. For guns behind a crest.' },
  flare: { name: 'Star shell', tier: 1, radius: 8, damage: 12, crater: 1, flare: 230, blurb: 'Hardly a bang, but a star hangs over where it lands and lights everything within 230 m: ground surveyed, guns seen.' },
  heavy: { name: 'Heavy shell', tier: 2, radius: 30, damage: 70, crater: 12, blurb: 'Twice the blast of a shell, much more damage, and a deep crater.' },
  sniper: { name: 'Rail slug', tier: 2, radius: 5, damage: 85, crater: 2, speed: 1.6, windK: 0.25, blurb: '1.6 times as fast, a flat path, a quarter of the wind. Tiny blast, so it has to land on them, but it nearly kills.' },
  buster: { name: 'Bunker buster', tier: 2, radius: 10, damage: 95, crater: 18, blurb: 'Small blast, near-total damage close in, and a crater like a quarry.' },
  mirv: { name: 'MIRV', tier: 3, radius: 20, damage: 50, crater: 6, split: 3, spread: 24, blurb: 'Splits into three full warheads at the top of its arc, spread wide: three heavy-ish hits at once.' },
  seeker: { name: 'Seeker', tier: 3, radius: 14, damage: 55, crater: 4, seek: 90, blurb: 'Coming down, it steers itself at the nearest gun within 90 m (it can only turn so hard).' },
  sunburst: { name: 'Sunburst', tier: 3, radius: 48, damage: 85, crater: 16, speed: 0.85, blurb: 'A slow, heavy round and a huge blast: anywhere near is close enough.' },
  nuke: { name: 'Nuke', tier: 4, radius: 115, damage: 100, crater: 34, speed: 0.9, core: 40, nuke: true, blurb: 'A tactical nuclear shell. Slow and heavy, but anything within 40 m is gone, it wrecks everything out to 115 m, and it leaves a crater like a lake. Mind your own gun.' },
};
for (const W of Object.values(WEAPONS)) W.odds = TIERS[W.tier].odds;
export const WEAPON_IDS = Object.keys(WEAPONS);
/** The weapons a gun has: old saved games had the first four, counted. */
export const arsenalOf = (p) => p?.arsenal ?? ['shell', 'heavy', 'cluster', 'sniper'];
/** Research: a weapon not yet found, by the odds (r: a random number 0..1). null when there's none left. */
export function research(have, r) {
  const left = WEAPON_IDS.filter((w) => !have.includes(w) && WEAPONS[w].odds > 0);
  const total = left.reduce((a, w) => a + WEAPONS[w].odds, 0);
  let x = r * total;
  for (const w of left) { x -= WEAPONS[w].odds; if (x < 0) return w; }
  return left.at(-1) ?? null;
}

export const KINDS = ['hills', 'highlands', 'mesas', 'dunes'];
export const KIND_NAMES = { hills: 'Rolling hills', highlands: 'Highlands', mesas: 'Mesas', dunes: 'Dunes' };

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t) => t * t * (3 - 2 * t);

/** Value noise on a lattice of `n` cells across the field, sampled on the grid. */
function noiseLayer(r, n) {
  const L = new Float32Array((n + 1) * (n + 1));
  for (let i = 0; i < L.length; i++) L[i] = r() * 2 - 1;
  const out = new Float32Array(GRID * GRID);
  for (let j = 0; j < GRID; j++) {
    const fy = (j / (GRID - 1)) * n, y0 = Math.min(n - 1, Math.floor(fy)), ty = smooth(fy - y0);
    for (let i = 0; i < GRID; i++) {
      const fx = (i / (GRID - 1)) * n, x0 = Math.min(n - 1, Math.floor(fx)), tx = smooth(fx - x0);
      const a = L[y0 * (n + 1) + x0], b = L[y0 * (n + 1) + x0 + 1], c = L[(y0 + 1) * (n + 1) + x0], d = L[(y0 + 1) * (n + 1) + x0 + 1];
      out[j * GRID + i] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
    }
  }
  return out;
}

/** The ground for a seed and kind, before any craters: heights in metres, row by row (z), GRID x GRID. */
export function makeGround(seed, kind) {
  const r = rng(seed);
  const H = new Float32Array(GRID * GRID);
  const octaves = [[3, 1], [6, 0.5], [12, 0.22], [24, 0.09], [48, 0.035]];
  for (const [n, amp] of octaves) {
    const layer = noiseLayer(r, n);
    for (let k = 0; k < H.length; k++) H[k] += layer[k] * amp;
  }
  const ridge = noiseLayer(r, 5);
  for (let k = 0; k < H.length; k++) {
    let h = H[k];
    switch (kind) {
      case 'highlands': h = h * 95 + (1 - Math.abs(ridge[k])) * 60; break;
      case 'mesas': { const v = h * 70 + 30; h = Math.floor(v / 22) * 22 + Math.max(0, (v % 22) - 17) * 4.4; break; }
      case 'dunes': h = h * 30 + Math.abs(Math.sin((k % GRID) * 0.11 + ridge[k] * 3)) * 14; break;
      default: h = h * 55 + 20;
    }
    H[k] = h;
  }
  // Lower it so the lowest ground is at 0, and ease it down to 0 at the edges, where the plain
  // round the field begins.
  let lo = Infinity;
  for (const v of H) lo = Math.min(lo, v);
  const EDGE = 90;
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const k = j * GRID + i, e = Math.min(i, j, GRID - 1 - i, GRID - 1 - j) * CELL;
      H[k] = (H[k] - lo) * (e < EDGE ? smooth(e / EDGE) : 1);
    }
  }
  return H;
}

/** Ground height at x, z (bilinear). Off the field it's the plain, at 0. */
export function heightAt(H, x, z) {
  if (Math.abs(x) > FIELD / 2 || Math.abs(z) > FIELD / 2) return 0;
  const gx = Math.max(0, Math.min(GRID - 1.0001, (x + FIELD / 2) / CELL));
  const gz = Math.max(0, Math.min(GRID - 1.0001, (z + FIELD / 2) / CELL));
  const i = Math.floor(gx), j = Math.floor(gz), tx = gx - i, tz = gz - j;
  const a = H[j * GRID + i], b = H[j * GRID + i + 1], c = H[(j + 1) * GRID + i], d = H[(j + 1) * GRID + i + 1];
  return (a + (b - a) * tx) * (1 - tz) + (c + (d - c) * tx) * tz;
}

/**
 * Blow a crater at x, z: a bowl `depth` deep with a ragged edge about `radius` out, and a lip of
 * thrown-up earth just outside it. The ragged edge comes from where it is, so the server and
 * every page cut the same shape. Returns the grid cells it changed, with .cuts: how far each
 * went down (negative) or up.
 */
export function crater(H, x, z, radius, depth) {
  const changed = [], cuts = [];
  const r = rng(((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663)) >>> 0);
  const waves = [2, 3, 5, 7].map((n, q) => [n, r() * Math.PI * 2, (0.13 / (q + 1)) * (0.6 + r() * 0.8)]);
  const edge = (a) => 1 + waves.reduce((sum, [n, ph, amp]) => sum + Math.sin(a * n + ph) * amp, 0);
  const ci = (x + FIELD / 2) / CELL, cj = (z + FIELD / 2) / CELL, rc = (radius * 1.7) / CELL + 1;
  for (let j = Math.max(0, Math.floor(cj - rc)); j <= Math.min(GRID - 1, Math.ceil(cj + rc)); j++) {
    for (let i = Math.max(0, Math.floor(ci - rc)); i <= Math.min(GRID - 1, Math.ceil(ci + rc)); i++) {
      const dx = (i - ci) * CELL, dz = (j - cj) * CELL;
      const R = radius * edge(Math.atan2(dz, dx));
      const d = Math.hypot(dx, dz) / R;
      if (d >= 1.6) continue;
      const k = j * GRID + i;
      // Inside: a steep-sided bowl. Outside: a lip that falls away.
      const cut = d < 1 ? -depth * (1 - d ** 2.6) : depth * 0.22 * Math.sin(((d - 1) / 0.6) * Math.PI) ** 2 * (1.6 - d) / 0.6;
      H[k] = Math.max(-30, H[k] + cut);
      changed.push(k);
      cuts.push(cut);
    }
  }
  changed.cuts = cuts;
  return changed;
}

/** The ground with every crater so far. */
export function groundWith(seed, kind, craters) {
  const H = makeGround(seed, kind);
  for (const c of craters ?? []) crater(H, c[0], c[1], c[2], c[3]);
  return H;
}

/** Where tanks start: spread round a ring, each on the ground. */
export function placeTanks(seed, n, H) {
  const r = rng(seed ^ 0x9e3779b9);
  const start = r() * Math.PI * 2;
  const ring = n <= 2 ? 420 : 380;
  const out = [];
  for (let k = 0; k < n; k++) {
    const a = start + (k / n) * Math.PI * 2 + (r() - 0.5) * 0.5;
    const d = ring + (r() - 0.5) * 120;
    const x = Math.round(Math.sin(a) * d * 10) / 10, z = Math.round(-Math.cos(a) * d * 10) / 10;
    out.push({ x, z, y: heightAt(H, x, z) });
  }
  return out;
}

export function newWind(r, old) {
  // Mostly a drift from the last turn's, now and then a change of weather.
  const big = !old || r() < 0.25;
  const ang = big ? r() * Math.PI * 2 : Math.atan2(old.x, -old.z) + (r() - 0.5) * 0.9;
  const s = big ? r() * MAX_WIND : Math.max(0, Math.min(MAX_WIND, Math.hypot(old.x, old.z) + (r() - 0.5) * 0.8));
  return { x: Math.round(Math.sin(ang) * s * 100) / 100, z: Math.round(-Math.cos(ang) * s * 100) / 100 };
}

const rad = (d) => (d * Math.PI) / 180;
/** Unit vector of a bearing and elevation. */
export function aimDir(bearing, elevation) {
  const b = rad(bearing), e = rad(elevation);
  return { x: Math.sin(b) * Math.cos(e), y: Math.sin(e), z: -Math.cos(b) * Math.cos(e) };
}
/**
 * Can gun k relocate to x, z? Within MOVE_RANGE of where it is, on the field (not in its last
 * 30 m), and not too close to another gun still in the game. Returns why not, or ''.
 */
export function moveProblem(players, k, x, z) {
  const me = players[k];
  if (!me || !Number.isFinite(x) || !Number.isFinite(z)) return 'Nowhere to go';
  if (Math.hypot(x - me.x, z - me.z) > MOVE_RANGE + 0.01) return `${MOVE_RANGE} m at most`;
  if (Math.abs(x) > FIELD / 2 - 30 || Math.abs(z) > FIELD / 2 - 30) return 'Off the field';
  if (players.some((p, i) => i !== k && p.alive && Math.hypot(p.x - x, p.z - z) < MOVE_CLEAR)) return 'Too close to another gun';
  return '';
}

export function muzzleOf(tank, bearing, elevation) {
  const d = aimDir(bearing, elevation);
  return { x: tank.x + d.x * MUZZLE, y: tank.y + PIVOT + d.y * MUZZLE, z: tank.z + d.z * MUZZLE };
}

/**
 * The wind at height y (metres above the field's lowest ground), from the game's wind (the wind
 * at WIND_REF): near the ground it's under half as strong and backed about 28° (turned
 * anticlockwise, seen from above); it strengthens and veers with height, and keeps on above
 * WIND_REF. So a high lob drifts more, and differently, than a flat shot.
 */
export function windAt(w, y) {
  const f = Math.max(0, Math.min(1.5, (y ?? 0) / WIND_REF));
  const k = 0.42 + 0.58 * f, a = ((1 - f) * 28 * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  const x = w?.x ?? 0, z = w?.z ?? 0;
  // Anticlockwise seen from above (x east, z south): bearing goes down.
  return { x: (x * c + z * s) * k, z: (-x * s + z * c) * k };
}

/** A shell's acceleration in flight at height y: gravity, and the wind there (a rail slug feels a quarter of it). */
export function shellAccel(weaponId, wind, y = WIND_REF) {
  const k = WEAPONS[weaponId]?.windK ?? 1;
  const w = windAt(wind, y);
  return { x: w.x * k, y: -G, z: w.z * k };
}

/**
 * Fly a shot. tanks: [{x, y, z, alive}] (the shooter included: its own shell can hit it, but not
 * for the first half second). Returns { paths: [[t, x, y, z, ...]], impacts: [{x, y, z, t, tank}] }:
 * one path per shell (a cluster's bomblets each have their own, starting where it split). Doesn't
 * change the ground: the caller blows the craters.
 */
export function flyShot(H, tanks, shooter, aim, wind, weaponId, seed) {
  const W = WEAPONS[weaponId] ?? WEAPONS.shell;
  const r = rng(seed);
  const d = aimDir(aim.bearing, aim.elevation);
  const speed = MAX_SPEED * (aim.power / 100) * (W.speed ?? 1);
  const m = muzzleOf(tanks[shooter], aim.bearing, aim.elevation);
  const shells = [{ p: m, v: { x: d.x * speed, y: d.y * speed, z: d.z * speed }, t: 0, path: [], split: !!W.split, bounces: W.bounce ?? 0 }];
  const paths = [], impacts = [];
  // Times to the millisecond and places to the centimetre: the page flies the shell between
  // these points on the true arc (see shellAccel), so they have to be exact enough for that.
  const round1 = (v) => Math.round(v * 10) / 10;
  const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
  const note = (s) => s.path.push(r3(s.t), r2(s.p.x), r2(s.p.y), r2(s.p.z));
  while (shells.length) {
    const s = shells.shift();
    note(s);
    let step = 0, done = false;
    while (!done) {
      const prev = { ...s.p }, vy0 = s.v.y;
      const acc = shellAccel(weaponId, wind, s.p.y);
      // A seeker, coming down, pulls itself towards the nearest gun in reach.
      if (W.seek && s.v.y < 0) {
        let best = null, bd = W.seek;
        tanks.forEach((tk, k) => { if (k === shooter || !tk.alive) return; const dd = Math.hypot(tk.x - s.p.x, tk.z - s.p.z); if (dd < bd) { bd = dd; best = tk; } });
        if (best) {
          // Steer for the velocity that would bring it down on the gun, in the time it has left.
          const hh = Math.max(1, s.p.y - heightAt(H, s.p.x, s.p.z));
          const left = Math.max(0.4, (s.v.y + Math.sqrt(s.v.y * s.v.y + 2 * G * hh)) / G);
          const cap = (v) => Math.max(-11, Math.min(11, v));
          acc.x += cap(((best.x - s.p.x) / left - s.v.x) * 2.5);
          acc.z += cap(((best.z - s.p.z) / left - s.v.z) * 2.5);
        }
      }
      s.v.x += acc.x * DT;
      s.v.z += acc.z * DT;
      s.v.y += acc.y * DT;
      s.p = { x: s.p.x + s.v.x * DT, y: s.p.y + s.v.y * DT, z: s.p.z + s.v.z * DT };
      s.t += DT;
      step++;
      // Far off the field, or gone on too long: lost.
      if (Math.abs(s.p.x) > FIELD / 2 + 300 || Math.abs(s.p.z) > FIELD / 2 + 300 || s.t > 60) { note(s); done = true; break; }
      // A tank in the way?
      for (let k = 0; k < tanks.length; k++) {
        const tk = tanks[k];
        if (!tk.alive || (k === shooter && s.t < 0.5)) continue;
        if (Math.hypot(s.p.x - tk.x, s.p.y - (tk.y + 1.2), s.p.z - tk.z) < TANK_REACH) {
          note(s);
          impacts.push({ x: round1(s.p.x), y: round1(s.p.y), z: round1(s.p.z), t: r3(s.t), tank: k });
          done = true;
          break;
        }
      }
      if (done) break;
      const g = heightAt(H, s.p.x, s.p.z);
      // A proximity fuse, coming down: near the ground, or near a gun.
      if (W.fuse && s.v.y < 0 && s.t > 1 && (s.p.y - g <= W.fuse || tanks.some((tk, k) => k !== shooter && tk.alive && Math.hypot(s.p.x - tk.x, s.p.y - tk.y, s.p.z - tk.z) <= W.fuse * 1.5))) {
        note(s);
        impacts.push({ x: round1(s.p.x), y: round1(s.p.y), z: round1(s.p.z), t: r3(s.t), tank: -1 });
        done = true;
        break;
      }
      if (s.p.y <= g) {
        // Back up to where it met the ground.
        let lo = 0, hi = 1;
        for (let it = 0; it < 12; it++) {
          const mid = (lo + hi) / 2;
          const q = { x: prev.x + (s.p.x - prev.x) * mid, y: prev.y + (s.p.y - prev.y) * mid, z: prev.z + (s.p.z - prev.z) * mid };
          if (q.y <= heightAt(H, q.x, q.z)) hi = mid; else lo = mid;
        }
        s.p = { x: prev.x + (s.p.x - prev.x) * hi, y: 0, z: prev.z + (s.p.z - prev.z) * hi };
        s.p.y = heightAt(H, s.p.x, s.p.z);
        s.t -= DT * (1 - hi);
        note(s);
        if (s.bounces > 0) {
          // Skip: off the slope there, losing most of its way.
          s.bounces -= 1;
          const e = 2, nx = heightAt(H, s.p.x - e, s.p.z) - heightAt(H, s.p.x + e, s.p.z), nz = heightAt(H, s.p.x, s.p.z - e) - heightAt(H, s.p.x, s.p.z + e);
          const nl = Math.hypot(nx, 2 * e, nz), n = { x: nx / nl, y: (2 * e) / nl, z: nz / nl };
          const dot = s.v.x * n.x + s.v.y * n.y + s.v.z * n.z;
          s.v = { x: (s.v.x - 2 * dot * n.x) * 0.6, y: Math.max(6, (s.v.y - 2 * dot * n.y) * 0.45), z: (s.v.z - 2 * dot * n.z) * 0.6 };
          s.p.y += 0.3;
          continue;
        }
        impacts.push({ x: round1(s.p.x), y: round1(s.p.y), z: round1(s.p.z), t: r3(s.t), tank: -1 });
        done = true;
        break;
      }
      // A cluster bursts at the top of its arc.
      if (s.split && vy0 > 0 && s.v.y <= 0) {
        note(s);
        for (let b = 0; b < W.split; b++) {
          const a = (b / W.split) * Math.PI * 2 + r() * 0.6, k = (W.spread ?? 10) * (0.7 + r() * 0.6);
          shells.push({ p: { ...s.p }, v: { x: s.v.x + Math.sin(a) * k, y: s.v.y + r() * 3, z: s.v.z - Math.cos(a) * k }, t: s.t, path: [], split: false, bounces: 0 });
        }
        done = true;
        break;
      }
      if (step % SAMPLE_EVERY === 0) note(s);
    }
    paths.push(s.path);
  }
  return { paths, impacts };
}

/** Damage from a blast at p to a tank: the blast's damage, less with distance, nothing past its radius. */
export function blastDamage(weaponId, p, tank, direct) {
  const W = WEAPONS[weaponId] ?? WEAPONS.shell;
  if (direct) return W.damage;
  const d = Math.hypot(p.x - tank.x, p.y - (tank.y + 1), p.z - tank.z);
  if (d >= W.radius) return 0;
  const core = W.core ?? 0;
  if (d <= core) return W.damage;
  return Math.round(W.damage * (1 - (d - core) / (W.radius - core)) ** 1.3);
}

/**
 * The spotter's call for a shot landing at p, from a tank at `from`, against `target`:
 * "120 m long, 30 m left of Bob". Along the line from the shooter to the target, and across it.
 */
export function spot(from, target, p) {
  const dx = target.x - from.x, dz = target.z - from.z, L = Math.hypot(dx, dz) || 1;
  const ux = dx / L, uz = dz / L;
  const rx = p.x - target.x, rz = p.z - target.z;
  const along = rx * ux + rz * uz;          // + long, - short
  const across = rx * -uz + rz * ux;        // + right, - left (as the shooter looks)
  const parts = [];
  if (Math.abs(along) >= 3) parts.push(`${Math.round(Math.abs(along))} m ${along > 0 ? 'long' : 'short'}`);
  if (Math.abs(across) >= 3) parts.push(`${Math.round(Math.abs(across))} m ${across > 0 ? 'right' : 'left'}`);
  return parts.length ? parts.join(', ') : 'on target';
}

// ---------- scouting ----------

/**
 * Add survey circles [x, z, r] to a list, skipping any already inside one there (so flying over
 * the same ground again doesn't grow it). Returns the ones added.
 */
export function addScan(list, circles) {
  const added = [];
  for (const c of circles) {
    const r3 = [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])];
    if (list.some((o) => Math.hypot(o[0] - r3[0], o[1] - r3[1]) + r3[2] <= o[2] + 2)) continue;
    list.push(r3);
    added.push(r3);
  }
  return added;
}

/**
 * What a shell's telemetry surveys: a strip FOG.SHELL_SWATH wide under its flight (a circle every
 * FOG.SHELL_STEP metres of ground covered) and FOG.IMPACT_SCAN round where each part lands.
 * [x, z, r, t] with t the time it's surveyed, so the page can show it as the shell goes.
 */
export function shotSurvey(paths, impacts) {
  const out = [];
  for (const path of paths) {
    let lx = null, lz = null;
    for (let i = 0; i < path.length; i += 4) {
      const x = path[i + 1], z = path[i + 3];
      if (Math.abs(x) > FIELD / 2 || Math.abs(z) > FIELD / 2) continue;
      if (lx == null || Math.hypot(x - lx, z - lz) >= FOG.SHELL_STEP) { out.push([x, z, FOG.SHELL_SWATH, path[i]]); lx = x; lz = z; }
    }
  }
  for (const im of impacts) out.push([im.x, im.z, FOG.IMPACT_SCAN, im.t]);
  return out;
}

/** The top of a shell's flight (its first path): { t, x, y, z }. */
export function apexOf(path) {
  let best = 1;
  for (let i = 1; i < path.length / 4; i++) if (path[i * 4 + 2] > path[best * 4 + 2]) best = i;
  const b = Math.min(best, path.length / 4 - 1) * 4;
  return { t: path[b], x: path[b + 1], y: path[b + 2], z: path[b + 3] };
}

/**
 * The ground as a fire-control computer has it before a survey: the real ground seen very
 * coarsely (a sample every 150 m or so, smoothed between), so the big hills are there and
 * everything smaller isn't.
 */
export function estimateGround(H) {
  const N = 9, step = (GRID - 1) / (N - 1), C = new Float32Array(N * N);
  // Each coarse sample is the average of the ground round it.
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    let sum = 0, n = 0;
    const ci = Math.round(a * step), cj = Math.round(b * step), R = Math.round(step / 2);
    for (let j = Math.max(0, cj - R); j <= Math.min(GRID - 1, cj + R); j += 2) for (let i = Math.max(0, ci - R); i <= Math.min(GRID - 1, ci + R); i += 2) { sum += H[j * GRID + i]; n++; }
    C[b * N + a] = sum / n;
  }
  const E = new Float32Array(GRID * GRID);
  for (let j = 0; j < GRID; j++) {
    const fy = j / step, y0 = Math.min(N - 2, Math.floor(fy)), ty = smooth(fy - y0);
    for (let i = 0; i < GRID; i++) {
      const fx = i / step, x0 = Math.min(N - 2, Math.floor(fx)), tx = smooth(fx - x0);
      const a = C[y0 * N + x0], b = C[y0 * N + x0 + 1], c = C[(y0 + 1) * N + x0], d = C[(y0 + 1) * N + x0 + 1];
      E[j * GRID + i] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
    }
  }
  return E;
}

/** A forecast of the wind aloft: ea and es (-1..1, the server's dice) say how far out its direction and strength are. */
export function forecastWind(w, ea, es) {
  const sp = Math.hypot(w.x, w.z);
  if (sp <= 0.01) return { x: Math.round(Math.abs(es) * FOG.FORECAST_SPD * 50) / 100, z: 0 };
  const a = (ea * FOG.FORECAST_ANG * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const k = Math.max(0, sp + es * FOG.FORECAST_SPD) / sp;
  const x = (w.x * c - w.z * s) * k, z = (w.x * s + w.z * c) * k;
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
}
