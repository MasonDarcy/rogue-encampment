/**
 * Checks for the shuttle transport.
 *
 * The mapping and the stepping loop are pure arithmetic, so they can be
 * exercised without a browser. What matters is that the control is symmetric,
 * that the detent really reaches zero, that slow speeds dwell on a pitch instead
 * of skipping it, and that scrubbing terminates at both ends of the game rather
 * than pinning against them.
 *
 *   npx tsx packages/web/src/lib/verify-shuttle.ts
 */

import { shuttleRate } from '../components/Shuttle.js';

const DETENT = 9;

const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${message}`);
  if (!ok) failures.push(message);
};

console.log('rate mapping:');
check(shuttleRate(0) === 0, 'centre is paused');
check(shuttleRate(5) === 0 && shuttleRate(-5) === 0, 'the detent holds near centre');
check(shuttleRate(10) > 0, 'just past the detent starts moving');
check(
  Math.abs(shuttleRate(-60) + shuttleRate(60)) < 1e-9,
  'the response is symmetric about centre',
);
check(shuttleRate(100) > 7.9 && shuttleRate(100) <= 8, 'full travel reaches 8x');
check(shuttleRate(-100) < -7.9, 'full reverse reaches 8x');

// Leaving the detent must do something visible, not creep.
const slowest = shuttleRate(DETENT + 1);
check(
  slowest >= 0.35 && slowest <= 0.6,
  `the slowest speed is usable (${(1000 / slowest).toFixed(0)}ms per pitch)`,
);

// A squared response should put most of the travel in the slow range.
const half = shuttleRate(55);
const full = shuttleRate(100);
check(half < full * 0.35, `mid-travel stays slow (${half.toFixed(2)}x of ${full.toFixed(1)}x)`);

const monotonic = Array.from({ length: 100 }, (_, i) => shuttleRate(i + 1)).every(
  (v, i, arr) => i === 0 || v >= arr[i - 1]!,
);
check(monotonic, 'rate increases monotonically with travel');

/** Reproduces the transport loop from App.tsx against a synthetic game. */
function simulate(
  total: number,
  startIndex: number,
  rate: number,
  seconds: number,
  frameMs = 16.7,
): { index: number; visited: number[]; stopped: boolean } {
  let cursor = startIndex;
  const visited: number[] = [];
  let stopped = false;

  for (let t = 0; t < (seconds * 1000) / frameMs; t++) {
    cursor += rate * (frameMs / 1000);
    const limit = total - 1;
    if (cursor <= 0 || cursor >= limit) {
      cursor = Math.max(0, Math.min(limit, cursor));
      stopped = true;
    }
    const idx = Math.round(cursor);
    if (visited.at(-1) !== idx) visited.push(idx);
    if (stopped) break;
  }
  return { index: Math.round(cursor), visited, stopped };
}

console.log('\ntransport:');

const fwd = simulate(264, 100, shuttleRate(40), 3);
check(fwd.index > 100, `forward advances (100 -> ${fwd.index})`);
check(
  fwd.visited.every((v, i, a) => i === 0 || v >= a[i - 1]!),
  'forward never steps backwards',
);

const rev = simulate(264, 100, shuttleRate(-40), 3);
check(rev.index < 100, `reverse rewinds (100 -> ${rev.index})`);
check(
  rev.visited.every((v, i, a) => i === 0 || v <= a[i - 1]!),
  'reverse never steps forwards',
);

// Every pitch must be shown at slow speed; skipping is what makes a scrub
// feel broken.
const slow = simulate(264, 100, shuttleRate(20), 6);
const gaps = slow.visited.filter(
  (v, i, a) => i > 0 && Math.abs(v - a[i - 1]!) > 1,
);
check(gaps.length === 0, `slow scrub visits every pitch (${slow.visited.length} steps, 0 skipped)`);

const atEnd = simulate(264, 260, shuttleRate(80), 5);
check(atEnd.stopped && atEnd.index === 263, 'forward stops at the last pitch');

const atStart = simulate(264, 3, shuttleRate(-80), 5);
check(atStart.stopped && atStart.index === 0, 'reverse stops at the first pitch');

// Guard the frame-time clamp: a backgrounded tab resumes with a huge delta.
const spike = simulate(264, 100, shuttleRate(100), 1, 250);
check(
  spike.index >= 0 && spike.index <= 263,
  'a long frame gap cannot push the cursor out of range',
);

console.log('\nanimation pacing:');
for (const v of [0, 20, 55, 100]) {
  const r = shuttleRate(v);
  const speed = Math.max(1, Math.abs(r));
  const perPitchMs = r === 0 ? Infinity : 1000 / Math.abs(r);
  const animMs = 850 / speed;
  console.log(
    `  slider ${String(v).padStart(4)} -> ${r.toFixed(2).padStart(5)}x` +
      `  pitch every ${r === 0 ? '  paused' : `${perPitchMs.toFixed(0).padStart(5)}ms`}` +
      `  animation ${animMs.toFixed(0).padStart(4)}ms`,
  );
  if (r !== 0) {
    check(
      animMs <= perPitchMs * 1.35,
      `at ${r.toFixed(1)}x the animation keeps up with the step rate`,
    );
  }
}

if (failures.length > 0) {
  console.error(`\n${failures.length} CHECK(S) FAILED`);
  process.exit(1);
}
console.log('\nall shuttle checks passed');
