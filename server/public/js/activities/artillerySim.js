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

// ammo: how many each tank starts with (-1: no limit).
export const WEAPONS = {
  shell: { name: 'Shell', key: '1', radius: 15, damage: 40, crater: 5, ammo: -1, blurb: 'The standard round. As many as you like.' },
  heavy: { name: 'Heavy shell', key: '2', radius: 28, damage: 70, crater: 11, ammo: 2, blurb: 'A big blast and a deep crater.' },
  cluster: { name: 'Cluster', key: '3', radius: 11, damage: 24, crater: 3, ammo: 2, split: 6, blurb: 'Bursts into 6 bomblets at the top of its arc.' },
  sniper: { name: 'Rail slug', key: '4', radius: 5, damage: 85, crater: 2, ammo: 1, speed: 1.6, blurb: 'Half again as fast and barely touched by wind. Small blast, huge damage.' },
};
export const WEAPON_IDS = Object.keys(WEAPONS);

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

/** A shell's acceleration in flight: gravity, and the wind's push (a rail slug feels a quarter of it). */
export function shellAccel(weaponId, wind) {
  const k = WEAPONS[weaponId]?.speed ? 0.25 : 1;
  return { x: (wind?.x ?? 0) * k, y: -G, z: (wind?.z ?? 0) * k };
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
  const acc = shellAccel(weaponId, wind);
  const m = muzzleOf(tanks[shooter], aim.bearing, aim.elevation);
  const shells = [{ p: m, v: { x: d.x * speed, y: d.y * speed, z: d.z * speed }, t: 0, path: [], split: !!W.split }];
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
        impacts.push({ x: round1(s.p.x), y: round1(s.p.y), z: round1(s.p.z), t: r3(s.t), tank: -1 });
        done = true;
        break;
      }
      // A cluster bursts at the top of its arc.
      if (s.split && vy0 > 0 && s.v.y <= 0) {
        note(s);
        for (let b = 0; b < W.split; b++) {
          const a = (b / W.split) * Math.PI * 2 + r() * 0.6, k = 7 + r() * 6;
          shells.push({ p: { ...s.p }, v: { x: s.v.x + Math.sin(a) * k, y: s.v.y + r() * 3, z: s.v.z - Math.cos(a) * k }, t: s.t, path: [], split: false });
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
  return Math.round(W.damage * (1 - d / W.radius) ** 1.3);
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
