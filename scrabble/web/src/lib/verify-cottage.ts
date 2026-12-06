/**
 * Headless check on the Madoc scene, and a look at the forest.
 *
 * Two jobs. The first is the failure mode that actually bites in canvas code: a
 * projected NaN does not throw, it silently discards the draw, so a missing cabin
 * looks identical to a drawn one to anything that only counts calls. So real
 * coordinates are recorded and asserted finite and on screen.
 *
 * The second is that the forest is generated rather than placed, and generated
 * scenery can be structurally perfect and still look wrong. It gets printed as
 * ASCII, which is the only way to judge distribution without seeing the screen —
 * whether there is a hole around the cabin, whether the bands read as depth,
 * whether anything is growing through the fire.
 *
 *   npx tsx packages/web/src/lib/verify-cottage.ts
 */

import type { WeatherNow } from '@baseball/shared';

import { CABIN, FIRE, FOREST, drawCabin, drawFire, drawForest, drawUndergrowth, treePerches } from './cottage.js';
import { DEFAULT_CAMERA, makeProjector } from './projection.js';
import { horizonY, skyState } from './scenery.js';
import { drawSongbirds } from './wildlife.js';

const W = 900;
const H = 470;

interface Rec {
  ctx: CanvasRenderingContext2D;
  points: { x: number; y: number }[];
  counts: Record<string, number>;
  modes: Set<string>;
}

function recorder(): Rec {
  const points: { x: number; y: number }[] = [];
  const counts: Record<string, number> = {};
  const modes = new Set<string>();
  const bump = (k: string) => {
    counts[k] = (counts[k] ?? 0) + 1;
  };
  const at = (k: string, x: number, y: number) => {
    bump(k);
    points.push({ x, y });
  };

  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '',
    get globalCompositeOperation() {
      return 'source-over';
    },
    set globalCompositeOperation(v: string) {
      modes.add(v);
    },
    beginPath: () => bump('beginPath'),
    closePath: () => bump('closePath'),
    moveTo: (x: number, y: number) => at('moveTo', x, y),
    lineTo: (x: number, y: number) => at('lineTo', x, y),
    arc: (x: number, y: number) => at('arc', x, y),
    ellipse: (x: number, y: number) => at('ellipse', x, y),
    fillRect: (x: number, y: number) => at('fillRect', x, y),
    clearRect: () => bump('clearRect'),
    fill: () => bump('fill'),
    stroke: () => bump('stroke'),
    save: () => bump('save'),
    restore: () => bump('restore'),
    bezierCurveTo: (a: number, b: number, c: number, d: number, x: number, y: number) =>
      at('bezierCurveTo', x, y),
    createRadialGradient: () => ({ addColorStop: () => undefined }),
    createLinearGradient: () => ({ addColorStop: () => undefined }),
  } as unknown as CanvasRenderingContext2D;

  return { ctx, points, counts, modes };
}

const weather = (over: Partial<WeatherNow> = {}): WeatherNow =>
  ({
    temperatureC: 22,
    apparentC: 22,
    humidityPct: 60,
    precipitationMm: 0,
    cloudCoverPct: 20,
    windKph: 8,
    windDirectionDeg: 200,
    isDay: true,
    pressureHpa: 1013,
    visibilityM: 24_000,
    gustKph: 12,
    code: 0,
    description: 'Clear',
    shortDescription: 'CLEAR',
    category: 'clear',
    observedAt: new Date().toISOString(),
    ...over,
  }) as WeatherNow;

function scene(at: Date, w: WeatherNow | null): Rec {
  const rec = recorder();
  const project = makeProjector(DEFAULT_CAMERA, W, H);
  const sun = skyState(44.55, -77.4, at);
  const now = 12_345;

  drawForest(rec.ctx, project, sun.daylight, '#a8c4d8');
  drawUndergrowth(rec.ctx, project, sun.daylight, '#a8c4d8');
  drawCabin(rec.ctx, project, sun.daylight, now);
  drawFire(rec.ctx, project, sun.daylight, now, w);
  drawSongbirds(rec.ctx, project, sun.daylight, now, treePerches());
  return rec;
}

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// --- the forest, from above -------------------------------------------------

console.log('The bush, looking down (S spruce, m maple, b birch, ! snag):\n');
{
  const COLS = 96;
  const ROWS = 22;
  const grid: string[][] = Array.from({ length: ROWS }, () => Array<string>(COLS).fill(' '));
  const glyph: Record<string, string> = { spruce: 'S', maple: 'm', birch: 'b', snag: '!' };

  for (const tree of FOREST) {
    const col = Math.round(((tree.x + 540) / 1080) * (COLS - 1));
    const row = Math.round(((470 - tree.y) / 310) * (ROWS - 1));
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;
    grid[row]![col] = glyph[tree.species] ?? '?';
  }

  // Mark the two things that must be in a hole in the trees.
  const mark = (x: number, y: number, ch: string) => {
    const col = Math.round(((x + 540) / 1080) * (COLS - 1));
    const row = Math.round(((470 - y) / 310) * (ROWS - 1));
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) grid[row]![col] = ch;
  };
  mark(CABIN.x, CABIN.y, 'C');
  mark(FIRE.x, FIRE.y, 'F');

  console.log(grid.map((r) => r.join('').replace(/\s+$/, '')).join('\n'));
  console.log('\n(camera is below this, looking up the page)\n');
}

// --- the clearing is actually clear -----------------------------------------

const nearCabin = FOREST.filter(
  (t) =>
    Math.abs(t.x - CABIN.x) < CABIN.halfW + 8 && Math.abs(t.y - CABIN.y) < CABIN.halfL + 8,
);
check(nearCabin.length === 0, `nothing is growing through the cabin (${nearCabin.length})`);

const nearFire = FOREST.filter(
  (t) => Math.hypot(t.x - FIRE.x, t.y - FIRE.y) < 24,
);
check(nearFire.length === 0, `nothing is growing in the fire (${nearFire.length})`);

// --- the forest is a forest --------------------------------------------------

const kinds = new Set(FOREST.map((t) => t.species));
check(kinds.size >= 3, `${kinds.size} species (${[...kinds].join(', ')})`);
check(FOREST.length > 150, `${FOREST.length} trees`);

const far = FOREST.filter((t) => t.y >= 330).length;
const mid = FOREST.filter((t) => t.y >= 250 && t.y < 330).length;
const near = FOREST.filter((t) => t.y < 250).length;
check(
  far > mid && mid > near,
  `density falls off toward the camera (${far} far, ${mid} mid, ${near} near)`,
);

const heights = FOREST.map((t) => t.height);
check(
  Math.max(...heights) - Math.min(...heights) > 20,
  `heights vary by ${(Math.max(...heights) - Math.min(...heights)).toFixed(0)}ft`,
);

// Sorted far to near, or nearer trees would be painted behind further ones.
const sorted = FOREST.every((t, i) => i === 0 || FOREST[i - 1]!.y >= t.y);
check(sorted, 'the forest is ordered far to near');

// Both sides of the frame are wooded: a clearing open at one edge looks like the
// bush simply stopped being drawn.
const left = FOREST.filter((t) => t.x < -120).length;
const right = FOREST.filter((t) => t.x > 120).length;
check(left > 30 && right > 30, `bush on both sides (${left} left, ${right} right)`);

// --- it draws, and it draws in the right places ------------------------------

console.log('');
const noon = new Date('2026-08-09T16:00:00Z');
const midnight = new Date('2026-08-10T04:00:00Z');

const day = scene(noon, weather());
const night = scene(midnight, weather({ isDay: false }));
const rainy = scene(noon, weather({ precipitationMm: 6, category: 'rain' }));

console.log(`day:   ${day.points.length} points, ${day.counts.fill ?? 0} fills`);
console.log(`night: ${night.points.length} points, ${night.counts.fill ?? 0} fills\n`);

check(day.points.length > 1000, `the scene draws ${day.points.length} primitives`);

const bad = day.points.filter((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y));
check(bad.length === 0, `every drawn point is finite (${bad.length} bad)`);

// Smoke and sparks legitimately leave the frame; an order of magnitude out means a
// projection has gone wrong.
const wild = day.points.filter((p) => p.x < -W || p.x > W * 3 || p.y < -H || p.y > H * 2);
check(wild.length === 0, `nothing is drawn wildly off-canvas (${wild.length} strays)`);

const project = makeProjector(DEFAULT_CAMERA, W, H);
for (const [name, x, y] of [
  ['cabin', CABIN.x, CABIN.y],
  ['fire', FIRE.x, FIRE.y],
] as [string, number, number][]) {
  const p = project({ x, y, z: 0 });
  check(
    p.x > 40 && p.x < W - 40 && p.y > 0 && p.y < H,
    `the ${name} is comfortably inside the frame (${p.x.toFixed(0)},${p.y.toFixed(0)})`,
  );
}

const horizon = horizonY(project);
const cabinFoot = project({ x: CABIN.x, y: CABIN.y, z: 0 });
check(cabinFoot.y > horizon, `the cabin stands below the horizon (${cabinFoot.y.toFixed(0)} > ${horizon.toFixed(0)})`);

// --- it responds to the two things it should ---------------------------------

check(night.modes.has('lighter'), 'night lights the windows and the fire');
check(
  (night.counts.fillRect ?? 0) > (day.counts.fillRect ?? 0),
  `night throws sparks the day does not (${night.counts.fillRect ?? 0} vs ${day.counts.fillRect ?? 0})`,
);
check(
  (rainy.counts.bezierCurveTo ?? 0) === 0 && (day.counts.bezierCurveTo ?? 0) > 0,
  `rain puts the fire out (${rainy.counts.bezierCurveTo ?? 0} flame curves vs ${day.counts.bezierCurveTo ?? 0})`,
);

// --- birds sit in trees ------------------------------------------------------

const perches = treePerches();
check(perches.length >= 2, `${perches.length} perches`);
const stranded = perches.filter((perch) => {
  const tree = FOREST.find((t) => t.x === perch.x && t.y === perch.y);
  if (!tree) return true;
  return perch.z < tree.height * 0.35 || perch.z > tree.height * 0.95;
});
check(stranded.length === 0, `every perch is inside its tree's crown (${stranded.length} stranded)`);

console.log(failed === 0 ? '\nall cottage checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
