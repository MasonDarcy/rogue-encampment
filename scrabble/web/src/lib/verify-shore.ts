/**
 * Checks the shore: that the sampler agrees with the path, and that everything
 * standing on the bank is standing on the right side of the waterline.
 *
 * This is the kind of thing that looks fine in code and wrong on screen. A turtle
 * placed with the normal pointing the wrong way is swimming; a lilypad placed with
 * the offset too large is sitting on the grass; a bank flower an eighth of a unit too
 * far in is growing out of the water. All three are one sign or one constant, and all
 * three are only obvious once somebody looks at the lawn.
 *
 * So the test measures each item's real distance to the centre of the water — by
 * sampling the curve, not by trusting the arithmetic that placed it — and asserts
 * which zone it lands in. It draws the whole thing as ASCII too, because a list of
 * coordinates cannot show that one bank is bare.
 *
 *   npx tsx packages/web/src/lib/verify-shore.ts
 */

import { CHARACTER_ART } from './characters.js';
import {
  CREST_REACH,
  CURRENT_MARKS,
  SHORE_LIFE,
  MAX_SHORE_PER_PLAYER,
  POINTS_PER_SHORE_FLOWER,
  STREAM_POINTS,
  WATER_HALF,
  shoreFlowersFor,
  streamAt,
  streamAtX,
  type Point,
} from './stream.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// --- the sampler ---------------------------------------------------------------

const samples = Array.from({ length: 401 }, (_, i) => streamAt(i / 400));

check(
  samples.every((s) => Number.isFinite(s.x) && Number.isFinite(s.y)),
  'the curve samples to real numbers all the way along',
);
check(
  samples.every((s, i) => i === 0 || s.x >= samples[i - 1]!.x - 1e-9),
  'x never goes backwards along the route',
);
check(
  samples.every((s) => Math.abs(Math.hypot(s.nx, s.ny) - 1) < 1e-9),
  'the normals are unit length',
);
check(
  Math.abs(samples[0]!.x - STREAM_POINTS[0]!.x) < 0.01 &&
    Math.abs(samples[0]!.y - STREAM_POINTS[0]!.y) < 0.01,
  'the curve starts at the first point it was given',
);

/*
 * Catmull-Rom is meant to pass *through* its points, not near them. If it did not,
 * everything below would be measuring against a curve nobody drew.
 *
 * Evaluated exactly at the segment boundaries, which is where the waypoints are. The
 * first version of this hunted for the nearest of 400 samples and allowed a
 * tolerance, and failed — because 400 samples do not divide evenly into six segments,
 * so it was measuring the sample spacing rather than the curve. A test whose result
 * depends on how finely you happened to sample is not testing the thing it names.
 */
const segs = STREAM_POINTS.length - 1;
const offBy = STREAM_POINTS.slice(1, -1).map((p, k) => {
  const on = streamAt((k + 1) / segs);
  return Math.hypot(on.x - p.x, on.y - p.y);
});
check(
  Math.max(...offBy) < 1e-9,
  `the curve passes exactly through every waypoint (worst ${Math.max(...offBy).toExponential(1)})`,
);

// Inverting by x has to land where it was asked to.
for (const x of [3, 17, 41, 60, 88, 96]) {
  const on = streamAtX(x);
  check(Math.abs(on.x - x) < 0.05, `finding the water at x=${x} lands at ${on.x.toFixed(3)}`);
}

/** Distance from a point to the centre of the water, measured rather than assumed. */
const toWater = (p: Point): number =>
  samples.reduce((best, s) => Math.min(best, Math.hypot(s.x - p.x, s.y - p.y)), Infinity);

// --- where everything is standing ----------------------------------------------

check(SHORE_LIFE.length >= 15, `${SHORE_LIFE.length} things along the bank`);
check(
  SHORE_LIFE.every((t) => t.x > 1 && t.x < 99 && t.y > 2 && t.y < 98),
  'all of it is on the lawn',
);

/** What each kind is: floating on the water, at the waterline, or on dry land. */
const ZONES: Record<string, 'water' | 'edge' | 'land'> = {
  lilypad: 'water',
  flies: 'water',
  pebbles: 'edge',
  reeds: 'land',
  turtle: 'land',
  frog: 'land',
};

for (const kind of Object.keys(ZONES)) {
  const items = SHORE_LIFE.filter((t) => t.kind === kind);
  if (items.length === 0) {
    check(false, `${kind}: at least one of them exists`);
    continue;
  }
  const zone = ZONES[kind]!;
  const dists = items.map((t) => toWater(t));
  const worst = zone === 'water' ? Math.max(...dists) : Math.min(...dists);

  if (zone === 'water') {
    check(worst < WATER_HALF, `${kind}: floating on the water (furthest out ${worst.toFixed(2)} of ${WATER_HALF})`);
  } else if (zone === 'edge') {
    check(
      worst > WATER_HALF * 0.8 && Math.max(...dists) < WATER_HALF * 2.6,
      `${kind}: at the waterline, neither afloat nor up the bank (${worst.toFixed(2)}–${Math.max(...dists).toFixed(2)})`,
    );
  } else {
    check(worst > WATER_HALF, `${kind}: on dry land (closest in ${worst.toFixed(2)} of ${WATER_HALF})`);
  }
}

// Both banks used, or the water has a decorated side and a bare one.
const above = SHORE_LIFE.filter((t) => {
  const on = streamAtX(t.x);
  return t.y < on.y;
}).length;
check(
  above > 2 && SHORE_LIFE.length - above > 2,
  `both banks are used (${above} on the far side, ${SHORE_LIFE.length - above} on the near)`,
);

/*
 * The board covers the middle of the lawn, so the outer thirds are where the bank is
 * actually visible. Both of them need enough on them to look inhabited.
 */
const leftEnd = SHORE_LIFE.filter((t) => t.x < 33).length;
const rightEnd = SHORE_LIFE.filter((t) => t.x > 67).length;
const middle = SHORE_LIFE.filter((t) => t.x >= 33 && t.x <= 67).length;
check(leftEnd >= 5 && rightEnd >= 5, `both visible ends are furnished (${leftEnd} left, ${rightEnd} right)`);
check(middle >= 2, `and a few in the middle for wide windows (${middle})`);

// --- flowers on the bank -------------------------------------------------------

const bloomOf = (c: string) => CHARACTER_ART[c]?.bloom ?? '#e8c46a';
const seat = (character: string, score: number) => ({ character, score });

check(shoreFlowersFor([], bloomOf).length === 0, 'no players, no flowers on the bank');
check(
  shoreFlowersFor([seat('owl', POINTS_PER_SHORE_FLOWER - 1)], bloomOf).length === 0,
  `under ${POINTS_PER_SHORE_FLOWER} points puts nothing on the bank`,
);
check(
  shoreFlowersFor([seat('owl', 9999)], bloomOf).length <= MAX_SHORE_PER_PLAYER,
  `one player is capped at ${MAX_SHORE_PER_PLAYER}`,
);

const bank = shoreFlowersFor([seat('owl', 122), seat('frog', 66)], bloomOf);
check(bank.length >= 4, `owl 122 and frog 66 put ${bank.length} flowers on the bank`);
check(
  bank.every((f) => toWater(f) > WATER_HALF),
  'none of them is growing out of the water',
);
check(
  bank.every((f) => toWater(f) < WATER_HALF * 4),
  'and none has wandered off up the lawn',
);
check(
  bank.every((f) => f.bloom === bloomOf(f.character)),
  "each is in its own player's colour",
);
check(
  new Set(bank.map((f) => f.character)).size === 2,
  'both players are represented',
);

const key = (f: { x: number; y: number }) => `${f.x.toFixed(3)},${f.y.toFixed(3)}`;
const at48 = shoreFlowersFor([seat('owl', 48)], bloomOf).map(key);
const at96 = shoreFlowersFor([seat('owl', 96)], bloomOf).map(key);
check(
  at48.every((k) => at96.includes(k)) && at96.length > at48.length,
  'scoring more adds to the bank without moving what is already there',
);
check(
  shoreFlowersFor([seat('owl', 70)], bloomOf).map(key).join() ===
    shoreFlowersFor([seat('owl', 70), seat('frog', 200)], bloomOf)
      .filter((f) => f.character === 'owl')
      .map(key)
      .join(),
  "and another player scoring does not move anybody else's",
);

// --- the current -------------------------------------------------------------

check(CURRENT_MARKS.length >= 8, `${CURRENT_MARKS.length} current marks along the water`);
/*
 * Measured against the exact point at that x, not against the nearest of 400 samples.
 * Sampling would put a floor under this of half a sample's spacing — the same mistake
 * as the waypoint check above, which is apparently easy to make twice.
 */
const offWater = CURRENT_MARKS.map((m) => {
  const on = streamAtX(m.x);
  return Math.hypot(on.x - m.x, on.y - m.y);
});
check(
  Math.max(...offWater) < 1e-6,
  `every mark is centred on the water (worst ${Math.max(...offWater).toExponential(1)})`,
);

/*
 * Each mark points the way the water is going.
 *
 * Checked against a tangent measured from the curve itself rather than against the
 * expression that produced the angle, which would only prove the expression equals
 * itself. A sign error here turns the river around.
 */
/** Smallest angle between two bearings, in degrees. */
const apart = (a: number, b: number): number => {
  const d = (((a - b + 180) % 360) + 360) % 360 - 180;
  return Math.abs(d);
};
const wrong = CURRENT_MARKS.filter((m) => {
  const before = streamAtX(Math.max(1, m.x - 0.4));
  const after = streamAtX(Math.min(99, m.x + 0.4));
  const want = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
  return apart(m.angle, want) > 3;
});
check(wrong.length === 0, `every mark lies along the flow (${wrong.length} off by more than 3 degrees)`);

/*
 * The shape of a crest, checked from its path strings.
 *
 * Three nested things — the heavy band and two finer arcs inside it — which is what
 * makes it a crest rather than a bracket. Nesting is the property that matters: get
 * the radii out of order and the "inner" arcs are drawn outside the band, which looks
 * like a mistake rather than like water.
 */
/** Every radius mentioned by an elliptical-arc command in a path. */
const radii = (d: string): number[] =>
  [...d.matchAll(/A\s*([\d.]+)\s+([\d.]+)/g)].map((m) => Number(m[1]));

check(
  CURRENT_MARKS.every((m) => m.art.arcs.length === 2),
  'a crest is a band with two finer arcs inside it',
);
check(
  CURRENT_MARKS.every((m) => m.art.ribbon.trimEnd().endsWith('Z')),
  'the band is a closed shape, so it can be filled',
);
check(
  CURRENT_MARKS.every((m) => radii(m.art.ribbon).length === 2),
  'built from an arc out and a smaller arc back',
);

for (const m of CURRENT_MARKS.slice(0, 3)) {
  const [outer, inner] = radii(m.art.ribbon) as [number, number];
  const nested = m.art.arcs.map((d) => radii(d)[0]!);
  check(outer > inner, `the band has width (${outer.toFixed(2)} down to ${inner.toFixed(2)})`);
  check(
    nested.every((r) => r < inner) && nested[0]! > nested[1]!,
    `and the arcs nest inside it, decreasing (${nested.map((r) => r.toFixed(2)).join(' then ')})`,
  );
}

/*
 * The curl turns inwards.
 *
 * Sampled off a shrinking spiral for exactly this reason: an SVG arc with the wrong
 * sweep flag curls outward and there is nothing in the path string to show it. With
 * equal angular steps and a shrinking radius, each step of the polyline must be
 * shorter than the one before — which is a property of curling inwards, and one a
 * test can hold.
 */
for (const m of CURRENT_MARKS.slice(0, 3)) {
  const pts = [...m.art.curl.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((p) => ({
    x: Number(p[1]),
    y: Number(p[2]),
  }));
  check(pts.length >= 8, `the curl is drawn from ${pts.length} points`);
  const steps = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y));
  check(
    steps.every((len, i) => i === 0 || len <= steps[i - 1]! + 1e-9),
    'and tightens all the way round rather than opening out',
  );
  check(
    pts.every((p) => Math.abs(p.y) <= CREST_REACH + 1e-9),
    'without reaching past what the crest is declared to reach',
  );
}

/**
 * The endpoint of every command in a path.
 *
 * Tokenised rather than pattern-matched. Reaching for a regex over path data is what
 * broke the first version of the check below: `A 1.83 1.83 0 0 1 x y` contains a pair
 * of numbers that looks exactly like a coordinate and is a pair of radii, so the test
 * read the crest as reaching a third further across the channel than it does and
 * failed on a drawing that was correct.
 */
const endpoints = (d: string): Point[] => {
  const tokens = d.match(/[MLAZ]|-?[\d.]+/g) ?? [];
  const out: Point[] = [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i];
    i += 1;
    const take = cmd === 'A' ? 7 : cmd === 'Z' ? 0 : 2;
    const nums = tokens.slice(i, i + take).map(Number);
    i += take;
    if (take > 0) out.push({ x: nums[take - 2]!, y: nums[take - 1]! });
  }
  return out;
};

/*
 * The declared reach has to cover the drawing.
 *
 * Endpoints are enough: these arcs span a little either side of straight downstream,
 * so their furthest point across the channel is where they end. An arc that swung past
 * ninety degrees would bulge further than its endpoints and this would need the
 * extremum, which is worth knowing if the span is ever widened.
 */
const overreach = CURRENT_MARKS.filter(
  (m) => Math.max(...endpoints(m.art.ribbon).map((p) => Math.abs(p.y))) > m.art.reach + 1e-9,
);
check(overreach.length === 0, `the declared reach covers the drawing (${overreach.length} over)`);
check(
  CURRENT_MARKS.every((m) => endpoints(m.art.ribbon).length === 4),
  'the band is four commands: out, across, back, close',
);

// Crests are not stamped from one die.
const sizes = new Set(CURRENT_MARKS.map((m) => m.art.radius.toFixed(3)));
check(sizes.size >= CURRENT_MARKS.length - 1, `each crest is its own size (${sizes.size} of ${CURRENT_MARKS.length})`);
check(
  new Set(CURRENT_MARKS.map((m) => m.art.curl.slice(0, 24))).size > 1,
  'and they do not all curl the same way',
);

const durs = CURRENT_MARKS.map((m) => m.durationS);
check(
  new Set(durs.map((d) => d.toFixed(2))).size >= CURRENT_MARKS.length - 1,
  'they run at their own rates, so the river never pulses as one thing',
);
check(
  CURRENT_MARKS.every((m) => m.delayS < 0),
  'and all start mid-cycle, so the lawn is never blank on load',
);
check(
  CURRENT_MARKS.filter((m) => m.x < 33).length >= 3 &&
    CURRENT_MARKS.filter((m) => m.x > 67).length >= 3,
  'both visible ends of the water have current on them',
);

// --- picture -------------------------------------------------------------------

const COLS = 78;
const ROWS = 26;
const grid = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ' '));
const put = (x: number, y: number, ch: string): void => {
  const c = Math.round((x / 100) * (COLS - 1));
  const r = Math.round((y / 100) * (ROWS - 1));
  if (c >= 0 && c < COLS && r >= 0 && r < ROWS) grid[r]![c] = ch;
};

for (const s of samples) put(s.x, s.y, '~');
const MARK: Record<string, string> = {
  reeds: 'W',
  pebbles: 'o',
  lilypad: '@',
  turtle: 'T',
  frog: 'f',
  flies: '"',
};
for (const t of SHORE_LIFE) put(t.x, t.y, MARK[t.kind] ?? '?');
for (const f of bank) put(f.x, f.y, f.character === 'owl' ? 'O' : 'F');
for (const m of CURRENT_MARKS) put(m.x, m.y, '≈');

console.log('\n     the lawn, 0..100 across and down — board covers roughly the middle third');
console.log('     ~ water   ≈ current   W reeds   o pebbles   @ lilypad   T turtle   f frog   " flies   O/F flowers');
console.log('     +' + '-'.repeat(COLS) + '+');
for (const row of grid) console.log('     |' + row.join('') + '|');
console.log('     +' + '-'.repeat(COLS) + '+');

console.log(failed === 0 ? '\nall shore checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
