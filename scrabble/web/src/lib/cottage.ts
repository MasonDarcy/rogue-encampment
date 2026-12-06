/**
 * The Madoc scene: a cabin in a clearing, a fire, and a lot of bush.
 *
 * Rewritten small. Earlier versions grew into a surveyed property — eight
 * buildings, a garage, a raised bed, a basketball court, three vehicles, a river,
 * a terrace and a retaining wall — chasing a likeness of a real place from
 * photographs. It was accurate and it was never right: too busy to read at a
 * glance, and every pass spent its effort on things twenty pixels wide. None of
 * that is kept. This is a cabin, a fire, and the forest around them, and the
 * forest is where the effort goes, because it is most of what you actually see.
 *
 * Everything above the ground — sky, sun, stars, clouds, rain — is still the
 * ballpark's own code, driven by Madoc's real weather and solar position.
 *
 * World axes match the field: +x right, +y away from the camera, +z up, in feet.
 */

import type { WeatherNow } from '@baseball/shared';

import type { Projected, Projector } from './projection.js';

/** The cabin: small, one room, gable end facing the camera. */
export const CABIN = {
  x: 34,
  y: 236,
  halfW: 17,
  halfL: 14,
  wallTop: 13,
  ridge: 23,
} as const;

/** The fire pit, out in the clearing to the west of the cabin. */
export const FIRE = { x: -30, y: 168 } as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Deterministic value noise, so the scene is identical on every frame. */
function noise(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function parseHex(c: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (!m) {
    const rgb = /rgba?\(([^)]+)\)/i.exec(c);
    if (rgb) {
      const parts = rgb[1]!.split(',').map((n) => Number(n.trim()));
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
    }
    return [0, 0, 0];
  }
  const n = Number.parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(pa[0] + (pb[0] - pa[0]) * k)},${Math.round(
    pa[1] + (pb[1] - pa[1]) * k,
  )},${Math.round(pa[2] + (pb[2] - pa[2]) * k)})`;
}

/** A colour as it appears at this time of day. */
const lit = (colour: string, daylight: number): string =>
  mix('#0a0d12', colour, 0.2 + daylight * 0.8);

function pt(project: Projector, x: number, y: number, z: number): Projected | null {
  const p = project({ x, y, z });
  return Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
}

function poly(
  ctx: CanvasRenderingContext2D,
  points: (Projected | null)[],
  fill: string,
): boolean {
  const ok = points.filter((p): p is Projected => p !== null);
  if (ok.length < 3) return false;
  ctx.beginPath();
  ctx.moveTo(ok[0]!.x, ok[0]!.y);
  for (let i = 1; i < ok.length; i++) ctx.lineTo(ok[i]!.x, ok[i]!.y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  return true;
}

/** Horizontal scale in pixels per foot at a given distance. */
function scaleAt(project: Projector, x: number, y: number): number {
  const a = pt(project, x, y, 0);
  const b = pt(project, x + 10, y, 0);
  return a && b ? Math.abs(b.x - a.x) / 10 : 1;
}

// ---------------------------------------------------------------------------
// The forest
// ---------------------------------------------------------------------------

export type Species = 'spruce' | 'maple' | 'birch' | 'snag';

export interface Tree {
  x: number;
  y: number;
  height: number;
  species: Species;
  /** Per-tree variation, 0..1, so no two are quite the same green. */
  tint: number;
  seed: number;
}

/**
 * Where the clearing is.
 *
 * Trees are refused inside it. Without this the generator plants a spruce through
 * the cabin, and cutting them afterwards leaves a suspiciously straight edge to
 * the bush.
 */
function inClearing(x: number, y: number): boolean {
  if (y > 300) return false;
  const dx = (x - 6) / 150;
  const dy = (y - 195) / 115;
  return dx * dx + dy * dy < 1;
}

/**
 * Build the bush once, deterministically.
 *
 * Three bands rather than one scatter: a dense far wall, a middle layer, and a
 * handful of big trees near the camera. Depth in a forest is carried by density
 * and haze far more than by size, and an evenly-spread scatter of trees reads as
 * an orchard.
 */
function buildForest(): Tree[] {
  const trees: Tree[] = [];
  let seed = 0;

  const bands = [
    { count: 150, from: 330, to: 470, minH: 34, maxH: 62 },
    { count: 70, from: 250, to: 340, minH: 30, maxH: 58 },
    { count: 22, from: 175, to: 255, minH: 26, maxH: 54 },
  ];

  for (const band of bands) {
    for (let i = 0; i < band.count; i++) {
      seed += 1;
      const x = -520 + noise(seed * 1.7) * 1040;
      const y = band.from + noise(seed * 3.3) * (band.to - band.from);
      if (inClearing(x, y)) continue;

      const r = noise(seed * 5.1);
      const species: Species =
        r < 0.46 ? 'spruce' : r < 0.82 ? 'maple' : r < 0.95 ? 'birch' : 'snag';

      trees.push({
        x,
        y,
        height: band.minH + noise(seed * 7.9) * (band.maxH - band.minH),
        species,
        tint: noise(seed * 11.3),
        seed,
      });
    }
  }

  // Far to near, so nearer trees overlap correctly whatever order they were made.
  return trees.sort((a, b) => b.y - a.y);
}

export const FOREST: readonly Tree[] = buildForest();

/**
 * Draw the bush, optionally only a slice of it by distance.
 *
 * Colour is mixed toward the sky with distance. Aerial perspective is the single
 * most effective depth cue available here and it costs one `mix` per tree.
 */
export function drawForest(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  daylight: number,
  skyColour: string,
  minY = -Infinity,
  maxY = Infinity,
): void {
  for (const tree of FOREST) {
    if (tree.y < minY || tree.y >= maxY) continue;

    const foot = pt(project, tree.x, tree.y, 0);
    const top = pt(project, tree.x, tree.y, tree.height);
    if (!foot || !top) continue;

    const h = foot.y - top.y;
    if (h < 2) continue;

    // 0 near, 1 far. Everything about how a tree is drawn keys off this.
    const depth = Math.min(1, Math.max(0, (tree.y - 170) / 300));
    drawTree(ctx, tree, foot, h, scaleAt(project, tree.x, tree.y), daylight, skyColour, depth * 0.72);
  }
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  tree: Tree,
  foot: Projected,
  h: number,
  s: number,
  daylight: number,
  skyColour: string,
  haze: number,
): void {
  /*
   * Greens: varied per tree, then hazed toward the sky. The order matters —
   * varying after hazing would give distant trees as much colour spread as near
   * ones, which is exactly what distance takes away.
   */
  const green = (base: string, shade: number): string =>
    mix(lit(mix(base, '#c9d98a', tree.tint * 0.22), daylight), skyColour, haze * shade);

  const trunk = mix(lit('#3a2a1c', daylight), skyColour, haze * 0.8);

  switch (tree.species) {
    case 'spruce': {
      // Stacked skirts, narrowing upward, each slightly ragged: real spruce are
      // lumpy, and a clean triangle is the giveaway of a drawn tree.
      const halfW = Math.max(1.5, s * tree.height * 0.26);
      const tiers = 5;
      for (let i = tiers - 1; i >= 0; i--) {
        const t = i / tiers;
        const yTop = foot.y - h * (0.18 + 0.78 * (1 - t));
        const yBot = yTop + h * 0.3;
        const w = halfW * (0.28 + t * 0.85);
        ctx.fillStyle = green(i % 2 === 0 ? '#24401f' : '#1b3018', 0.9 + t * 0.1);
        ctx.beginPath();
        ctx.moveTo(foot.x, yTop);
        ctx.lineTo(foot.x - w, yBot);
        ctx.lineTo(foot.x - w * 0.45, yBot - h * 0.03);
        ctx.lineTo(foot.x, yBot);
        ctx.lineTo(foot.x + w * 0.45, yBot - h * 0.03);
        ctx.lineTo(foot.x + w, yBot);
        ctx.closePath();
        ctx.fill();
      }
      if (haze < 0.5) {
        ctx.strokeStyle = trunk;
        ctx.lineWidth = Math.max(1, s * 1.6);
        ctx.beginPath();
        ctx.moveTo(foot.x, foot.y);
        ctx.lineTo(foot.x, foot.y - h * 0.2);
        ctx.stroke();
      }
      break;
    }

    case 'maple':
    case 'birch': {
      const birch = tree.species === 'birch';
      const halfW = Math.max(2, s * tree.height * 0.4);
      const crownY = foot.y - h * 0.68;

      ctx.strokeStyle = birch
        ? mix(lit('#d6d2c4', daylight), skyColour, haze * 0.8)
        : trunk;
      ctx.lineWidth = Math.max(1, s * (birch ? 1.5 : 2.2));
      ctx.beginPath();
      ctx.moveTo(foot.x, foot.y);
      ctx.lineTo(foot.x + (tree.tint - 0.5) * halfW * 0.3, crownY + h * 0.1);
      ctx.stroke();

      /*
       * The crown as overlapping blobs at two shades. A single ellipse reads as a
       * lollipop, and the ragged silhouette is the whole reason to draw a
       * broadleaf differently from a conifer. Distant crowns get fewer blobs,
       * since nobody can count them and it halves the work on the far band.
       */
      const blobs = haze > 0.55 ? 4 : 7;
      for (let i = 0; i < blobs; i++) {
        const a = (i / blobs) * Math.PI * 2 + tree.seed;
        const rr = halfW * (0.42 + noise(tree.seed + i * 3.1) * 0.34);
        ctx.fillStyle = green(
          i % 2 === 0 ? (birch ? '#5f8f3e' : '#3f6b2c') : birch ? '#4c7a33' : '#2b4d1f',
          0.85 + (i % 3) * 0.05,
        );
        ctx.beginPath();
        ctx.ellipse(
          foot.x + Math.cos(a) * halfW * 0.44,
          crownY + Math.sin(a) * halfW * 0.3,
          rr,
          rr * 0.82,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      break;
    }

    case 'snag': {
      // A dead standing trunk. Five in a hundred, and they do more for "this is
      // real bush" than another spruce would.
      ctx.strokeStyle = mix(lit('#6b6154', daylight), skyColour, haze * 0.8);
      ctx.lineWidth = Math.max(1, s * 1.8);
      ctx.beginPath();
      ctx.moveTo(foot.x, foot.y);
      ctx.lineTo(foot.x + (tree.tint - 0.5) * 6, foot.y - h * 0.8);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, s * 0.9);
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(foot.x, foot.y - h * 0.55);
        ctx.lineTo(foot.x + dir * h * 0.16, foot.y - h * 0.72);
        ctx.stroke();
      }
      break;
    }
  }
}

/**
 * Scrub along the foot of the bush.
 *
 * A treeline meeting mown grass in a clean line looks like a golf course. This is
 * the ragged metre of ferns and saplings that actually grows there, and it is what
 * gives the forest a floor.
 */
export function drawUndergrowth(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  daylight: number,
  skyColour: string,
): void {
  ctx.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = -420 + noise(i * 2.3) * 840;
    const y = 232 + noise(i * 4.7) * 130;
    if (inClearing(x, y)) continue;

    const foot = pt(project, x, y, 0);
    if (!foot) continue;
    const s = scaleAt(project, x, y);
    const height = (2.5 + noise(i * 9.1) * 5) * s;
    if (height < 1) continue;

    const depth = Math.min(1, Math.max(0, (y - 200) / 200));
    ctx.strokeStyle = mix(
      lit(noise(i * 5.5) > 0.5 ? '#3f6b2c' : '#2b4d1f', daylight),
      skyColour,
      depth * 0.6,
    );
    ctx.lineWidth = Math.max(1, s * 1.1);

    // Three fronds from one point, splayed.
    for (const lean of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(foot.x, foot.y);
      ctx.lineTo(foot.x + lean * height, foot.y - height);
      ctx.stroke();
    }
  }
}

/** Where the birds may sit: crowns of the nearer broadleaf trees. */
export function treePerches(): { x: number; y: number; z: number }[] {
  return FOREST.filter(
    (t) => t.y < 280 && (t.species === 'maple' || t.species === 'birch') && t.height > 30,
  )
    .slice(0, 8)
    .map((t) => ({ x: t.x, y: t.y, z: t.height * 0.66 }));
}

// ---------------------------------------------------------------------------
// The cabin
// ---------------------------------------------------------------------------

/**
 * The cabin: one room, gable facing the camera, windows lit after dark.
 *
 * Deliberately small and plain. Every earlier attempt at this building grew wings,
 * additions, porches, a chimney and a wrap-around deck trying to match
 * photographs of a much larger house, and none of it survived being drawn a couple
 * of hundred pixels wide.
 */
export function drawCabin(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  daylight: number,
  timeMs: number,
): void {
  const { x, y, halfW, halfL, wallTop, ridge } = CABIN;
  const lamp = Math.max(0, 1 - daylight * 1.6);

  const x0 = x - halfW;
  const x1 = x + halfW;
  const yF = y - halfL;
  const yB = y + halfL;

  const logs = lit('#8a6540', daylight);
  const roof = lit('#454b4e', daylight);

  // Visible side wall, then both roof planes, then the near gable over the lot.
  poly(
    ctx,
    [
      pt(project, x0, yF, 0),
      pt(project, x0, yB, 0),
      pt(project, x0, yB, wallTop),
      pt(project, x0, yF, wallTop),
    ],
    mix(logs, '#000000', 0.32),
  );

  poly(
    ctx,
    [
      pt(project, x, yF, ridge),
      pt(project, x, yB, ridge),
      pt(project, x0, yB, wallTop),
      pt(project, x0, yF, wallTop),
    ],
    roof,
  );
  poly(
    ctx,
    [
      pt(project, x, yF, ridge),
      pt(project, x, yB, ridge),
      pt(project, x1, yB, wallTop),
      pt(project, x1, yF, wallTop),
    ],
    mix(roof, '#ffffff', 0.05),
  );

  poly(
    ctx,
    [
      pt(project, x0, yF, 0),
      pt(project, x1, yF, 0),
      pt(project, x1, yF, wallTop),
      pt(project, x0, yF, wallTop),
    ],
    logs,
  );
  poly(
    ctx,
    [pt(project, x0, yF, wallTop), pt(project, x, yF, ridge), pt(project, x1, yF, wallTop)],
    mix(logs, '#000000', 0.14),
  );

  // Log courses: a few horizontal lines are all it takes to read as timber.
  ctx.strokeStyle = mix(logs, '#000000', 0.35);
  ctx.lineWidth = 1;
  for (let z = 2; z < wallTop; z += 2.6) {
    const a = pt(project, x0, yF, z);
    const b = pt(project, x1, yF, z);
    if (!a || !b) continue;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Roof overhang, which is most of what stops it looking like a box.
  ctx.strokeStyle = mix(roof, '#000000', 0.4);
  ctx.lineWidth = Math.max(1.5, scaleAt(project, x, yF) * 1.2);
  const eaveL = pt(project, x0 - 2, yF - 2, wallTop - 0.5);
  const peak = pt(project, x, yF - 2, ridge + 1);
  const eaveR = pt(project, x1 + 2, yF - 2, wallTop - 0.5);
  if (eaveL && peak && eaveR) {
    ctx.beginPath();
    ctx.moveTo(eaveL.x, eaveL.y);
    ctx.lineTo(peak.x, peak.y);
    ctx.lineTo(eaveR.x, eaveR.y);
    ctx.stroke();
  }

  // Door, and a window either side of it.
  poly(
    ctx,
    [
      pt(project, x - 3, yF - 0.3, 0),
      pt(project, x + 3, yF - 0.3, 0),
      pt(project, x + 3, yF - 0.3, 8),
      pt(project, x - 3, yF - 0.3, 8),
    ],
    mix(logs, '#000000', 0.62),
  );

  const glass =
    lamp > 0.02
      ? mix('#243040', '#ffcf82', lamp * (0.94 + Math.sin(timeMs / 900) * 0.06))
      : mix('#243040', '#9fb4c4', 0.75);

  for (const wx of [x - 10, x + 10]) {
    const a = pt(project, wx - 3.2, yF - 0.3, 5);
    const b = pt(project, wx + 3.2, yF - 0.3, 5);
    const c = pt(project, wx + 3.2, yF - 0.3, 10);
    const d = pt(project, wx - 3.2, yF - 0.3, 10);
    if (!poly(ctx, [a, b, c, d], glass)) continue;

    if (lamp > 0.05 && a && c) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cx = (a.x + c.x) / 2;
      const cy = (a.y + c.y) / 2;
      const r = Math.max(10, Math.abs(c.x - a.x) * 3.4);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(255,196,110,${0.3 * lamp})`);
      g.addColorStop(1, 'rgba(255,196,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // A step at the door.
  poly(
    ctx,
    [
      pt(project, x - 4, yF - 4, 1.2),
      pt(project, x + 4, yF - 4, 1.2),
      pt(project, x + 4, yF - 0.4, 1.2),
      pt(project, x - 4, yF - 0.4, 1.2),
    ],
    lit('#5d4b38', daylight),
  );
}

// ---------------------------------------------------------------------------
// The fire
// ---------------------------------------------------------------------------

/**
 * The fire pit.
 *
 * Flames are filled, layered shapes in screen space: a wide dim outer body, a
 * brighter one inside it, and a small near-white core, sharing a base and
 * breathing on different periods. An earlier version stroked tapered curves
 * upward, which gave four rubbery columns waving independently of each other —
 * real fire is one mass with a hot centre and a ragged edge. Screen space because
 * a flame is a flat shape that always faces the viewer, and projecting every
 * vertex bought nothing but wobble.
 */
export function drawFire(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  daylight: number,
  timeMs: number,
  weather: WeatherNow | null,
): void {
  const centre = pt(project, FIRE.x, FIRE.y, 0);
  if (!centre) return;

  const r = Math.max(4, scaleAt(project, FIRE.x, FIRE.y) * 8);

  const stone = lit('#7b776e', daylight);
  const dark = lit('#4b4842', daylight);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? stone : dark;
    ctx.beginPath();
    ctx.ellipse(
      centre.x + Math.cos(a) * r,
      centre.y + Math.sin(a) * r * 0.38,
      r * 0.19,
      r * 0.13,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  // Logs, crossed. There whether or not it is lit.
  ctx.strokeStyle = lit('#3a2b1d', daylight);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, r * 0.17);
  for (const [dx, dy] of [
    [-0.62, 0.12],
    [0.58, -0.1],
    [-0.15, -0.3],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(centre.x - dx * r, centre.y - dy * r * 0.4 + r * 0.1);
    ctx.lineTo(centre.x + dx * r * 0.9, centre.y + dy * r * 0.4 + r * 0.1);
    ctx.stroke();
  }

  if (weather && weather.precipitationMm > 1.5) return;

  const t = timeMs / 1000;
  const breathe = 0.86 + Math.sin(t * 3.1) * 0.08 + Math.sin(t * 5.7) * 0.06;
  const strength = breathe * (0.4 + (1 - daylight) * 0.6);
  const baseY = centre.y + r * 0.05;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const glow = ctx.createRadialGradient(centre.x, baseY, 0, centre.x, baseY, r * 9);
  glow.addColorStop(0, `rgba(255,152,54,${0.36 * strength})`);
  glow.addColorStop(0.45, `rgba(255,104,28,${0.14 * strength})`);
  glow.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(centre.x, baseY, r * 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255,138,44,${0.5 * strength})`;
  ctx.beginPath();
  ctx.ellipse(centre.x, baseY, r * 0.62, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  const body = (
    width: number,
    height: number,
    sway: number,
    colour: string,
    alpha: number,
  ): void => {
    const tipX = centre.x + sway;
    const tipY = baseY - height;
    ctx.beginPath();
    ctx.moveTo(centre.x - width, baseY);
    ctx.bezierCurveTo(
      centre.x - width * 0.95,
      baseY - height * 0.45,
      tipX - width * 0.5,
      baseY - height * 0.72,
      tipX,
      tipY,
    );
    ctx.bezierCurveTo(
      tipX + width * 0.5,
      baseY - height * 0.72,
      centre.x + width * 0.95,
      baseY - height * 0.45,
      centre.x + width,
      baseY,
    );
    ctx.closePath();
    ctx.globalAlpha = alpha * strength;
    ctx.fillStyle = colour;
    ctx.fill();
  };

  body(r * 0.72, r * (2.05 + Math.sin(t * 2.3) * 0.3), Math.sin(t * 1.9) * r * 0.28, '#ff5a12', 0.34);
  body(r * 0.5, r * (1.5 + Math.sin(t * 3.3 + 0.7) * 0.26), Math.sin(t * 2.7 + 1.1) * r * 0.22, '#ff9526', 0.42);
  body(r * 0.28, r * (0.86 + Math.sin(t * 4.7 + 1.4) * 0.18), Math.sin(t * 3.9 + 2.2) * r * 0.14, '#ffdc8c', 0.5);

  if (daylight < 0.4) {
    for (let i = 0; i < 14; i++) {
      const age = (t * 0.42 + noise(i * 11.3)) % 1;
      ctx.globalAlpha = 0.8 * (1 - age) * strength;
      ctx.fillStyle = '#ffcf7a';
      ctx.fillRect(
        centre.x + Math.sin(t * 1.7 + i * 2.1) * r * age * 2.2,
        baseY - r * (1.2 + age * 4.4),
        1.7,
        1.7,
      );
    }
  }

  ctx.restore();
}
