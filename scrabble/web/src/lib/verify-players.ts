/**
 * Checks for the players on the field.
 *
 * Two things worth asserting. First that the alignment is sane — nobody in foul
 * territory, nobody past the wall, the battery where the rules put them.
 * Second, and more importantly, that the sprites are actually visible: a
 * fielder rendered at a third of a pixel is not a fielder.
 *
 *   npx tsx packages/web/src/lib/verify-players.ts
 */
import type { Situation } from '@baseball/shared';
import { BASE_POSITIONS, alignment, fenceDistanceAt, sprayAngle } from '@baseball/shared';

import { DEFAULT_CAMERA, focalFor, makeProjector } from './projection.js';

const W = 1173, H = 660;
const project = makeProjector(DEFAULT_CAMERA, W, H);
const focal = focalFor(DEFAULT_CAMERA, H);
const FIGURE_FT = 7.5, SPRITE_ROWS = 10;

const failures: string[] = [];
const check = (ok: boolean, msg: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${msg}`);
  if (!ok) failures.push(msg);
};

console.log('alignment (neutral hitter):');
for (const spot of alignment(null)) {
  const p = project({ x: spot.x, y: spot.y, z: 0 });
  const scale = (FIGURE_FT / SPRITE_ROWS / p.depth) * focal;
  const px = scale * SPRITE_ROWS;
  const angle = spot.code >= 3 ? sprayAngle(spot.x, spot.y) : 0;
  const dist = Math.hypot(spot.x, spot.y);
  console.log(
    `     ${spot.abbreviation.padEnd(3)} (${spot.x.toFixed(0).padStart(4)},${spot.y.toFixed(0).padStart(4)})ft  ` +
      `${dist.toFixed(0).padStart(3)}ft out  screen (${p.x.toFixed(0).padStart(4)},${p.y.toFixed(0).padStart(3)})  ` +
      `${px.toFixed(0).padStart(2)}px tall`,
  );
  check(p.x >= -40 && p.x <= W + 40 && p.y >= 0 && p.y <= H, `${spot.abbreviation}: on screen`);
  check(px >= 9, `${spot.abbreviation}: sprite is at least 9px tall (${px.toFixed(0)}px)`);
  if (spot.code >= 3) {
    check(Math.abs(angle) <= 45, `${spot.abbreviation}: in fair territory (${angle.toFixed(0)}°)`);
    check(dist < fenceDistanceAt(angle), `${spot.abbreviation}: inside the fence`);
  }
}

console.log('\nhandedness shading:');
const left = alignment('L'), right = alignment('R');
const lf = left.find((s) => s.code === 9)!, rf = right.find((s) => s.code === 9)!;
console.log(`     RF against a lefty x=${lf.x.toFixed(0)}ft, against a righty x=${rf.x.toFixed(0)}ft`);
check(lf.x > rf.x, 'the defence shades toward a left-hander’s pull side');
check(
  left.find((s) => s.code === 1)!.x === right.find((s) => s.code === 1)!.x,
  'the pitcher does not move',
);
check(
  alignment('L').every((s) => Math.abs(sprayAngle(s.x, s.y)) <= 45 || s.code <= 2),
  'shading never pushes a fielder into foul ground',
);

console.log('\nbaserunners:');
for (const [name, base] of Object.entries(BASE_POSITIONS)) {
  const p = project({ x: base.x, y: base.y, z: 0 });
  console.log(`     ${name.padEnd(6)} screen (${p.x.toFixed(0)},${p.y.toFixed(0)})`);
  check(p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H, `${name} base is on screen`);
}

console.log('\nsituation shape:');
const situation = {
  half: 'top', batSide: 'R', bases: { first: null, second: null, third: null },
  batter: { id: 1, name: 'X' }, onDeck: null,
  defenders: Array.from({ length: 9 }, (_, i) => ({ position: i + 1, player: null })),
} as unknown as Situation;
check(situation.defenders.length === 9, 'nine defenders are modelled');
check(
  alignment(situation.batSide).length === 9,
  'the alignment supplies a spot for every one of them',
);

if (failures.length) { console.error(`\n${failures.length} CHECK(S) FAILED`); process.exit(1); }
console.log('\nall player checks passed');
