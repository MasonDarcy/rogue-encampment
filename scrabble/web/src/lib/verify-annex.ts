/**
 * Checks the rope on the consignment page's splash screen.
 *
 * The splash is a hang tag on a string, and the string is a verlet rope rather than
 * a keyframed line — fifteen point masses, gravity, and distance constraints solved
 * a few times per frame. Nothing about where it ends up is written down anywhere:
 * it falls out of the constants, and a nudge to gravity or damping moves it.
 *
 * Which is exactly why it needs a test. The failure that matters is not "it looks
 * wrong" but "it never stops", or "it stops somewhere other than under the anchor",
 * or "the constraints blow up and the cord stretches to twice its length" — none of
 * which is visible in a screenshot of the first frame, and all of which a viewer
 * meets as a splash screen that will not go away.
 *
 * It runs the real function rather than a copy: the source is read out of the
 * shipped HTML and evaluated. A reimplementation here would pass while the page was
 * broken, which is the only way this test could be worse than nothing.
 *
 *   npx tsx packages/web/src/lib/verify-annex.ts
 */

import { readFileSync } from 'node:fs';

const PAGE = new URL('../../public/annex/index.html', import.meta.url).pathname.replace(
  /^\/([A-Za-z]:)/,
  '$1',
);

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const html = readFileSync(PAGE, 'utf8').replace(/\r\n/g, '\n');

// --- the settings the page actually ships ------------------------------------------

const ANCHOR = { x: 100, y: 2 };
const SPAN = 320;
const COUNT = 15;
const HOLE = { x: 100, y: 322 };

const call = html.match(/makeRope\((\d+), (\d+), (\d+), (\d+)\)/);
check(call !== null, 'the page builds a rope');
if (call) {
  check(
    Number(call[1]) === ANCHOR.x && Number(call[2]) === ANCHOR.y,
    `tied where the drawing says (${call[1]},${call[2]})`,
  );
  check(Number(call[3]) === SPAN, `and is the length the tag's hole sits at (${call[3]})`);
  check(Number(call[4]) === COUNT, `${call[4]} points`);
}

const stepCall = html.match(/rope\.step\(([\d.]+), ([\d.]+), (\d+)\)/);
check(stepCall !== null, 'and steps it');
const [gravity, damping, relaxations] = stepCall
  ? [Number(stepCall[1]), Number(stepCall[2]), Number(stepCall[3])]
  : [0, 0, 0];

const runFor = Number(html.match(/elapsed < (\d+)\)/)?.[1] ?? 0);
const liftAt = Number(html.match(/window\.setTimeout\(lift, (\d+)\)/)?.[1] ?? 0);
check(runFor > 0 && liftAt > runFor, `the rope stops (${runFor}ms) before the page lifts (${liftAt}ms)`);

// --- the real function, out of the real file ----------------------------------------

const source = html.match(/(function makeRope\([\s\S]*?\n {6}\})\n/);
check(source !== null, 'the simulation can be read out of the page');
if (!source) {
  console.log('\ncannot continue without it');
  process.exit(1);
}

interface Point {
  x: number;
  y: number;
}
interface Rope {
  points: Point[];
  step(gravity: number, damping: number, relaxations: number): void;
  path(): string;
}

const makeRope = new Function(`${source[1]}; return makeRope;`)() as (
  ax: number,
  ay: number,
  span: number,
  count: number,
) => Rope;

const rest = SPAN / (COUNT - 1);
const frames = Math.round(runFor / 16.667);

/** Run it, recording what we need to judge it by. */
function run(): {
  tip: Point;
  speed: number;
  worstSegment: number;
  sway: number;
  fell: number;
  trace: string[];
} {
  const rope = makeRope(ANCHOR.x, ANCHOR.y, SPAN, COUNT);
  const before = rope.points.map((p) => ({ ...p }));
  let sway = 0;
  let fell = 0;
  const trace: string[] = [];

  let prevTip = { ...rope.points[COUNT - 1]! };
  let speed = 0;

  for (let f = 0; f < frames; f += 1) {
    rope.step(gravity, damping, relaxations);
    const tip = rope.points[COUNT - 1]!;
    sway = Math.max(sway, Math.abs(tip.x - ANCHOR.x));
    fell = Math.max(fell, tip.y);
    speed = Math.hypot(tip.x - prevTip.x, tip.y - prevTip.y);
    prevTip = { ...tip };
    if (f % 30 === 0) trace.push(`${(f / 60).toFixed(1)}s x=${tip.x.toFixed(0)} y=${tip.y.toFixed(0)}`);
  }

  let worstSegment = 0;
  for (let i = 0; i < COUNT - 1; i += 1) {
    const a = rope.points[i]!;
    const b = rope.points[i + 1]!;
    worstSegment = Math.max(worstSegment, Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - rest));
  }

  void before;
  return { tip: { ...rope.points[COUNT - 1]! }, speed, worstSegment, sway, fell, trace };
}

const r = run();

console.log(`\n    ${r.trace.join('  |  ')}\n`);

// --- does it behave like a rope? ------------------------------------------------------

check(
  Number.isFinite(r.tip.x) && Number.isFinite(r.tip.y),
  'the simulation stays a number: no NaN anywhere in it',
);

/*
 * Where it stops. Not the join — the join is structural now, since the tag is placed
 * from the tip rather than animated alongside it, and the two cannot separate however
 * this comes out. This is about composition: the tag is drawn with its hole at
 * 100,322, and if the rope settles somewhere else then the whole splash hangs off
 * centre or the wordmark ends up too close under it.
 *
 * A couple of units of slack is expected and is not error. A loaded verlet cord rests
 * very slightly stretched — each segment carries the weight of everything below it —
 * so it comes to rest a unit or two past its nominal length, and no number of
 * relaxation passes takes that to zero.
 */
check(
  Math.abs(r.tip.x - HOLE.x) < 2.5,
  `it comes to rest under the anchor (x=${r.tip.x.toFixed(2)}, want ${HOLE.x})`,
);
check(
  Math.abs(r.tip.y - HOLE.y) < 2.5,
  `at its full length (y=${r.tip.y.toFixed(2)}, want ${HOLE.y})`,
);

// And it has actually stopped, rather than still creeping when the page lifts.
check(r.speed < 0.35, `and has stopped moving by then (${r.speed.toFixed(3)} units/frame)`);

/*
 * The constraints hold. Verlet ropes fail loudly when they do not: too few
 * relaxation passes and the cord stretches under the weight below it, which reads
 * as elastic rather than string.
 */
check(
  r.worstSegment < rest * 0.06,
  `no segment stretches (worst ${r.worstSegment.toFixed(2)} against a ${rest.toFixed(1)} rest length)`,
);

// It fell in a heap and swung, rather than descending in a straight line — which is
// the entire reason for replacing the keyframed version.
check(r.sway > 22, `it swings on the way down (${r.sway.toFixed(1)} units off centre)`);
check(r.fell < 340, `and never overshoots its own length by much (${r.fell.toFixed(1)})`);

// --- and does it do the same thing every time? ------------------------------------------

const again = run();
check(
  again.tip.x === r.tip.x && again.tip.y === r.tip.y,
  'two runs are identical: no random numbers, so it looks the same every visit',
);

// --- the path it draws --------------------------------------------------------------------

const rope = makeRope(ANCHOR.x, ANCHOR.y, SPAN, COUNT);
for (let f = 0; f < frames; f += 1) rope.step(gravity, damping, relaxations);
const d = rope.path();
check(/^M[\d.]+ [\d.]+( Q[\d.]+ [\d.]+ [\d.]+ [\d.]+)+ L[\d.]+ [\d.]+$/.test(d), 'it draws a valid path');
check(!/NaN|Infinity/.test(d), 'with no NaN in the path data');
check(d.startsWith(`M${ANCHOR.x}`), `starting at the knot (${d.slice(0, 12)}…)`);

console.log(failed === 0 ? '\nall rope checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
