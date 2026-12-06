/**
 * Checks the mathematics behind the activities: Life, formulas, primes, the rest.
 *
 *   npx tsx packages/web/src/lib/verify-activities.ts
 */

import { compile, readCurve } from './expr.js';
import { PATTERNS, RULES, alive, emptyLife, packLife, patternLife, printOf, randomLife, readRule, stepLife, unpackLife, type Life } from './life.js';
import {
  ATTRACTORS, along, binomial, circleOf, escape, factors, inBulbs, packPath, resample, sieve, spiralIndex, turningsOf, unpackPath,
  type Point2, type Point3, type Wave,
} from './number-play.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};
const near = (a: number, b: number, by = 1e-9): boolean => Math.abs(a - b) <= by;

console.log('--- life ---');
const run = (life: Life, n: number, wrap = true): Life => {
  let l = life;
  for (let i = 0; i < n; i += 1) l = stepLife(l, undefined, wrap);
  return l;
};
const blinker = patternLife(9, 9, ['OOO']);
check(printOf(run(blinker, 1)) !== printOf(blinker) && printOf(run(blinker, 2)) === printOf(blinker), 'a blinker blinks');
const glider = patternLife(12, 12, ['.O.', '..O', 'OOO']);
check(alive(run(glider, 4)) === 5 && printOf(run(glider, 4)) !== printOf(glider), 'a glider glides');
check(printOf(run(glider, 48)) === printOf(glider), 'and is back where it began after 12 cells, round the edges');
check(alive(run(glider, 200, false)) === 4, 'where the edges do not meet it ends as a block in the corner');
const named = (n: string) => PATTERNS.find((p) => p.name === n)!.rows;
const gun = patternLife(120, 84, named('Glider gun'));
check(alive(gun) === 36 && alive(run(gun, 30)) === 41 && alive(run(gun, 60)) === 46, 'the gun fires a glider every 30');
check(printOf(run(patternLife(40, 40, named('Pulsar')), 3)) === printOf(patternLife(40, 40, named('Pulsar'))), 'the pulsar repeats every 3');
check(alive(run(patternLife(500, 500, named('R-pentomino')), 1103)) === 116, 'the R-pentomino settles at 1103, with 116 alive');
check(alive(patternLife(120, 84, named('Acorn'))) === 7, 'the acorn is seven cells');
const ships = patternLife(120, 84, named('Spaceships'));
check(alive(ships) === alive(run(ships, 4)) && alive(ships) === 18, 'the spaceships sail');
const soup = randomLife(120, 84, 5);
check(alive(soup) > 2400 && alive(soup) < 3300 && printOf(randomLife(120, 84, 5)) === printOf(soup), 'a random start is as full as asked, and can be had again');
check(packLife(soup).length < 1800 && printOf(unpackLife(120, 84, packLife(soup))!) === printOf(soup), 'it packs and unpacks');
check(unpackLife(120, 84, 'AAAA') === null && unpackLife(120, 84, '!') === null, 'and what is not a board is refused');
check(readRule('B36/S23').born === 72 && RULES.every((r) => r.rule === 'B2/S' || readRule(r.rule).stays > 0), 'the rules are read');
check(alive(stepLife(run(emptyLife(9, 9), 1), readRule('B3/S23'))) === 0, 'nothing comes of nothing');
let hl = patternLife(200, 200, ['..OOO', '.O..O', 'O...O', 'O..O.', 'OOO..']);
for (let i = 0; i < 12; i += 1) hl = stepLife(hl, readRule('B36/S23'));
check(alive(hl) === 24, 'HighLife’s replicator is two of itself after 12');

console.log('\n--- formulas ---');
const value = (s: string, env: Record<string, number> = {}): number => {
  const c = compile(s, ['x', 'a', 't', 'theta']);
  return 'error' in c ? NaN : c.run(env);
};
for (const [s, want] of [
  ['1+2*3', 7], ['2^3^2', 512], ['-2^2', -4], ['2^-1', 0.5], ['(1+2)(3+4)', 21], ['1/2x', 2], ['2x^2', 32], ['10-3-2', 5], ['8/4/2', 1],
  ['sin(pi/2)', 1], ['sin^2(x)+cos^2(x)', 1], ['e^ln(5)', 5], ['|x-9|', 5], ['|-3|x', 12], ['2|x|', 8], ['sqrt(x)', 2], ['ax', 12], ['2pix', 8 * Math.PI],
  ['x sin(0)', 0], ['xsin(0)+1', 1], ['3 − 1', 2], ['2·x÷4', 2], ['log(1000)', 3], ['sin(0)/x', 0], ['x/-2', -2], ['.5x', 2], ['theta', 7],
] as const) {
  check(near(value(s, { x: 4, a: 3, theta: 7 }), want), `${s} = ${want}`);
}
for (const bad of ['', '1+', '(1', '1)', 'sin x', 'foo(x)', 'x..2.3.4)', '2 ^', '|x', 'alert(1)', 'x;y', 'constructor', '__proto__', 'this', 'x[0', 'x=1', '"x"']) {
  check('error' in compile(bad, ['x']), `refused: ${bad || 'nothing'}`);
}
check('error' in compile('('.repeat(190), ['x']) && 'error' in compile('x'.repeat(5000), ['x']), 'and what is too deep or too long');
check(!('error' in compile('('.repeat(90) + 'x' + ')'.repeat(90), ['x'])), 'ninety brackets are fine');
const t0 = Date.now();
for (const s of ['xa', 'sx', 'ax', 'sin']) compile(s.repeat(Math.floor(199 / s.length)), ['x', 'a']);
compile('axaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaxaq', ['x', 'a', 'ax', 'xa', 'axa']);
check(Date.now() - t0 < 1500, `a long run of letters is read quickly (${Date.now() - t0}ms)`);
const kind = (s: string) => {
  const c = readCurve(s);
  return 'error' in c ? 'error' : c.kind;
};
check(kind('x^2') === 'y' && kind('Y = x') === 'y' && kind('r = theta') === 'polar' && kind('r=cos(4θ)') === 'polar', 'curves are told apart');
check(kind('x = cos(t); y = sin(t)') === 'parametric' && kind('y = sin(t); x = cos(t)') === 'parametric', 'a pair, either way about');
check(kind('z = 3') === 'error' && kind('x = t') === 'error' && kind('x=t;x=t') === 'error' && kind('') === 'error', 'and nothing else');

console.log('\n--- primes ---');
const seen = new Set<number>();
const place = new Map<number, [number, number]>();
for (let x = -20; x <= 20; x += 1) for (let y = -20; y <= 20; y += 1) {
  seen.add(spiralIndex(x, y));
  place.set(spiralIndex(x, y), [x, y]);
}
check(seen.size === 41 * 41 && Math.max(...seen) === 41 * 41 - 1, 'the spiral visits every square once');
let joined = true;
for (let i = 1; i < 41 * 41; i += 1) {
  const [a, b] = [place.get(i - 1)!, place.get(i)!];
  if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) joined = false;
}
check(joined, 'each beside the last');
const ps = sieve(100_000);
check(ps.reduce((a, b) => a + b, 0) === 9592 && ps[1] === 0 && ps[2] === 1, 'there are 9592 primes to a hundred thousand');
check(factors(360).map(([p, k]) => p ** k).join() === '8,9,5' && factors(97).join() === '97,1' && factors(1).length === 0, 'numbers come apart');

console.log('\n--- the balls ---');
check(near(binomial(12, 0.3).reduce((a, b) => a + b, 0), 1) && near(binomial(4, 0.5)[2]!, 6 / 16), 'the chances are the binomial’s');

console.log('\n--- circles ---');
const sum = (w: Wave, t: number): number => {
  let v = 0;
  for (let n = 1; n <= 4000; n += 1) {
    const { turns, size } = circleOf(w, n);
    v += size * Math.sin(turns * t);
  }
  return v;
};
check(near(sum('square', 1), 1, 0.01) && near(sum('square', -2), -1, 0.01), 'they add up to a square wave');
check(near(sum('saw', 1), 1 / Math.PI, 0.01) && near(sum('saw', -2), -2 / Math.PI, 0.01), 'and a saw');
check(near(sum('triangle', Math.PI / 2), 1, 0.01) && near(sum('triangle', Math.PI / 4), 0.5, 0.01), 'and a triangle');
const square: Point2[] = [[100, 100], [500, 100], [500, 500], [100, 500]];
const even = resample(square, 64);
check(even.length === 64 && even.every(([x, y]) => [100, 500].some((e) => near(x, e, 1e-6) || near(y, e, 1e-6))), 'a drawn line is evenly spaced, and still on the line');
check(resample([[5, 5], [5, 5]], 8).every(([x]) => x === 5), 'even one that goes nowhere');
const [middle, ...turning] = turningsOf(even);
const back = (u: number): Point2 => turning.reduce<Point2>(([x, y], w) => [x + w.size * Math.cos(2 * Math.PI * w.turns * u + w.phase), y + w.size * Math.sin(2 * Math.PI * w.turns * u + w.phase)], [middle.x, middle.y]);
check(even.every((p, i) => near(back(i / 64)[0], p[0], 1e-6) && near(back(i / 64)[1], p[1], 1e-6)), 'its circles draw it again');
check(unpackPath(packPath(even))!.length === 64 && unpackPath('1,2 x') === null && unpackPath('') === null, 'it packs and unpacks');

console.log('\n--- chaos ---');
for (const s of ATTRACTORS) {
  const k = s.knobs.map((x) => x.value);
  let p: Point3 = s.start;
  let far = 0;
  for (let i = 0; i < 20_000; i += 1) {
    p = along((q) => s.flow(q, k), p, s.step);
    if (i > 500) far = Math.max(far, Math.hypot(p[0] - s.middle[0], p[1] - s.middle[1], p[2] - s.middle[2]));
  }
  check(far > s.reach * 0.5 && far < s.reach * 1.7, `${s.name} fills its picture and stays in it (${far.toFixed(1)} of ${s.reach})`);
  check(s.knobs.every((x) => x.value >= x.min && x.value <= x.max) && s.says(k).length === 3, `and ${s.name}’s numbers are in range`);
}

console.log('\n--- fractals ---');
check(escape(0, 0, 0, 0, 500) === -1 && escape(0, 0, -1, 0, 500) === -1 && escape(0, 0, 1, 1, 500) >= 0, 'in and out are told apart');
let agree = true;
for (let x = -2; x < 0.6; x += 0.037) for (let y = -1.2; y < 1.2; y += 0.041) if (inBulbs(x, y) && escape(0, 0, x, y, 800) !== -1) agree = false;
check(agree, 'the two big parts are inside, as counting says');

console.log(failed === 0 ? '\nall activity checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
