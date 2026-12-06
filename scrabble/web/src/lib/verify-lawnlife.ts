/**
 * Checks the lawn's earned life stays on the lawn, off the water, and put.
 *
 * The failure modes worth arithmetic: a species table whose thresholds are not
 * a progression (the lawn stops telling a story), a grass placement that lands
 * a toadstool mid-stream (nothing visually checks overlap — the clearance IS
 * the check), a position that drifts between calls (a poll every two seconds
 * would make the ladybugs crawl), and counts that jump past their caps.
 *
 *   npx tsx packages/web/src/lib/verify-lawnlife.ts
 */

import { LIFE_SPECIES, countFor, lawnLifeFor } from './lawnlife.js';
import { WATER_HALF, streamAtX } from './stream.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// --- the table itself -------------------------------------------------------

check(LIFE_SPECIES.length === 10, 'ten species, as advertised');

check(
  LIFE_SPECIES.every((s, i) => i === 0 || s.at > LIFE_SPECIES[i - 1]!.at),
  'thresholds strictly increase: the lawn is a progression',
);

check(
  LIFE_SPECIES.every((s) => s.cap >= 1 && s.per > 0),
  'every species can appear and grows at a finite rate',
);

// --- counts -----------------------------------------------------------------

for (const s of LIFE_SPECIES) {
  check(countFor(s, s.at - 1) === 0, `${s.kind}: absent below ${s.at} points`);
  check(countFor(s, s.at) === 1, `${s.kind}: one at exactly ${s.at}`);
  check(countFor(s, 100_000) === s.cap, `${s.kind}: capped at ${s.cap}`);
}

// Monotone: more points never means less life.
{
  let ok = true;
  for (const s of LIFE_SPECIES) {
    let prev = 0;
    for (let score = 0; score <= 600; score += 1) {
      const n = countFor(s, score);
      if (n < prev) ok = false;
      prev = n;
    }
  }
  check(ok, 'counts never fall as a score rises');
}

// --- placement --------------------------------------------------------------

const seats = [
  { character: 'owl', score: 500 },
  { character: 'frog', score: 500 },
];
const things = lawnLifeFor(seats);

check(
  things.length === 2 * LIFE_SPECIES.reduce((n, s) => n + s.cap, 0),
  'a maxed table fields every cap for every seat',
);

check(
  things.every((t) => t.x >= 2 && t.x <= 98 && t.y >= 4 && t.y <= 96),
  'everything stands on the lawn',
);

const habitatOf = new Map(LIFE_SPECIES.map((s) => [s.kind, s.habitat]));

check(
  things
    .filter((t) => habitatOf.get(t.kind) === 'grass')
    .every((t) => Math.abs(t.y - streamAtX(t.x).y) >= WATER_HALF * 1.4),
  'grass species keep clear of the water',
);

check(
  things
    .filter((t) => habitatOf.get(t.kind) === 'water')
    .every((t) => Math.abs(t.y - streamAtX(t.x).y) <= WATER_HALF),
  'the dragonfly stays over the water',
);

check(
  things.filter((t) => habitatOf.get(t.kind) === 'shade').every((t) => t.y <= 16),
  'trilliums grow in the shade of the hedge',
);

// Determinism: the same table twice is the same lawn twice.
{
  const again = lawnLifeFor(seats);
  check(
    JSON.stringify(things) === JSON.stringify(again),
    'positions are deterministic across renders',
  );
}

// The current real game, roughly: mid-game scores land a sensible population.
{
  const mid = lawnLifeFor([
    { character: 'owl', score: 122 },
    { character: 'frog', score: 66 },
  ]);
  check(mid.length >= 10 && mid.length <= 40, `a mid-game lawn is lively, not crowded (${mid.length})`);
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nall good');
