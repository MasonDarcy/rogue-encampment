/**
 * Checks the score graph: the steps, the axis, and the overtakes.
 *
 * The overtakes are the part worth testing hardest. Everything else on this chart is
 * arithmetic anybody can check by looking at it — a line goes up when somebody
 * scores — but "who was ahead after each turn" has two cases that produce a marker
 * where nothing happened, and both are invisible until a real game hits them: the
 * first player to score has not overtaken anybody, and two players drawing level is
 * not a lead change. A chart that announces those is worse than one that says
 * nothing, because it is announcing them confidently.
 *
 * The scenario below is played out by hand with the answers worked out in advance,
 * including a tie that must not count and a pass that must not move a line.
 *
 *   npx tsx packages/web/src/lib/verify-scoregraph.ts
 */

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  BOX,
  SPRITE,
  niceTop,
  overtakesIn,
  scoreGraph,
  standingsAt,
  turnAtFraction,
} from './scoregraph.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const seat = (character: string, score: number): ScrabbleSeat => ({
  character,
  name: character,
  score,
  tiles: 7,
  connected: true,
  words: 0,
  best: 0,
  barren: 0,
});

/** Build a tick series the way the server does, running totals and all. */
function ticks(moves: Array<[number, string, ScoreTick['kind'], number]>): ScoreTick[] {
  const running = new Map<string, number>();
  return moves.map(([turn, character, kind, gained]) => {
    const total = (running.get(character) ?? 0) + gained;
    running.set(character, total);
    return { turn, character, gained, total, kind };
  });
}

// --- nothing to draw -----------------------------------------------------------

check(!scoreGraph([], []).ready, 'no game, no graph');
check(
  !scoreGraph([seat('owl', 0), seat('frog', 0)], []).ready,
  'seats but no turns yet, still no graph',
);

// --- the scenario --------------------------------------------------------------
//
//   1  owl   +20   owl 20      owl ahead — the first lead is not an overtake
//   2  frog  +30   frog 30     frog takes it                        OVERTAKE
//   3  owl   +24   owl 44      owl takes it back                    OVERTAKE
//   4  frog  +14   frog 44     level: not a lead change
//   5  owl   pass  owl 44      still level, still nothing
//   6  frog   +6   frog 50     frog takes it                        OVERTAKE
//   7  owl   swap  owl 44      no change, frog still ahead
//   8  frog  +12   frog 62

const game = ticks([
  [1, 'owl', 'play', 20],
  [2, 'frog', 'play', 30],
  [3, 'owl', 'play', 24],
  [4, 'frog', 'play', 14],
  [5, 'owl', 'pass', 0],
  [6, 'frog', 'play', 6],
  [7, 'owl', 'exchange', 0],
  [8, 'frog', 'play', 12],
]);
const seats = [seat('owl', 44), seat('frog', 62)];
const model = scoreGraph(seats, game);

check(model.ready, 'a played game draws');
check(model.turns === 8, `eight turns on the x axis (${model.turns})`);

const overs = model.overtakes;
check(overs.length === 3, `three overtakes (${overs.length})`);
check(
  overs.map((o) => o.turn).join() === '2,3,6',
  `on turns 2, 3 and 6 (${overs.map((o) => o.turn).join(', ')})`,
);
check(
  overs.map((o) => o.character).join() === 'frog,owl,frog',
  'taken by frog, then owl, then frog',
);
check(overs.every((o) => o.from !== o.character), 'and each records who lost the lead');
check(!overs.some((o) => o.turn === 4), 'drawing level is not an overtake: turn 4 unmarked');
check(!overs.some((o) => o.turn === 1), 'and neither is scoring first: turn 1 unmarked');

const dull = ticks([
  [1, 'owl', 'pass', 0],
  [2, 'frog', 'pass', 0],
  [3, 'owl', 'exchange', 0],
]);
check(overtakesIn(dull).length === 0, 'nobody scoring produces no lead changes at all');

// --- the steps -----------------------------------------------------------------

const owl = model.series.find((s) => s.character === 'owl')!;
const frog = model.series.find((s) => s.character === 'frog')!;

check(owl.points.length === 4, `owl took four turns (${owl.points.length})`);
check(
  owl.points.map((p) => p.total).join() === '20,44,44,44',
  `and their total only moves when they score (${owl.points.map((p) => p.total).join(', ')})`,
);
check(frog.points[frog.points.length - 1]!.total === 62, 'frog ends on 62');

/** Every coordinate pair in a path, in order. */
const pts = (d: string): Array<{ x: number; y: number }> =>
  [...d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((m) => ({
    x: Number(m[1]),
    y: Number(m[2]),
  }));

for (const s of model.series) {
  const p = pts(s.path);
  check(
    p.every((q, i) => i === 0 || q.x >= p[i - 1]!.x - 1e-9),
    `${s.character}: the line only ever goes forwards in time`,
  );
  check(
    p.every((q) => q.x >= BOX.left - 1e-9 && q.x <= BOX.right + 1e-9),
    `${s.character}: and stays inside the plot horizontally`,
  );
  check(
    p.every((q) => q.y >= BOX.top - 1e-9 && q.y <= BOX.bottom + 1e-9),
    `${s.character}: and vertically`,
  );

  /*
   * Every rise has to be vertical. A step chart whose risers slope is an ordinary
   * line chart, which would show a player gaining points on turns that were somebody
   * else's — the exact thing the steps are for.
   */
  const sloped = p.filter(
    (q, i) => i > 0 && Math.abs(q.y - p[i - 1]!.y) > 1e-9 && Math.abs(q.x - p[i - 1]!.x) > 1e-9,
  );
  check(sloped.length === 0, `${s.character}: every riser is vertical (${sloped.length} sloped)`);

  check(
    Math.abs(p[p.length - 1]!.x - BOX.right) < 1e-9,
    `${s.character}: the line runs to the right edge, not to their last turn`,
  );
  /*
   * Half a hundredth, not an epsilon: the path is written to two decimal places on
   * purpose, so an exact comparison here is a comparison against the rounding rather
   * than against the drawing. It still catches a sprite parked on the wrong line.
   */
  check(
    Math.abs(s.end.y - p[p.length - 1]!.y) < 0.01,
    `${s.character}: and the endpoint sprite sits on the end of the line`,
  );
}

// Higher score, higher on the chart. Easy to invert, and hard to argue with once seen.
check(frog.end.y < owl.end.y, 'the player with more points is drawn higher');
check(
  model.series.every((s) => s.final === s.points[s.points.length - 1]!.total),
  'the number in the standings is the height the line ends at',
);
check(frog.leading && !owl.leading, 'the leader is flagged, and only the leader');

// --- the endpoint sprites -------------------------------------------------------
//
// The sprites are what identify the lines, so where they sit is not decoration. Two
// on top of each other label neither, and one nudged past another labels the wrong
// line — which is worse than not labelling it at all.

/** Labels, top of the chart first. */
const laidOut = (m: ReturnType<typeof scoreGraph>) =>
  [...m.series].sort((a, b) => a.label.y - b.label.y);

{
  const close = scoreGraph(
    [seat('owl', 100), seat('frog', 101), seat('cat', 102), seat('dog', 103)],
    ticks([
      [1, 'owl', 'play', 100],
      [2, 'frog', 'play', 101],
      [3, 'cat', 'play', 102],
      [4, 'dog', 'play', 103],
    ]),
  );
  const order = laidOut(close);
  const gaps = order.slice(1).map((s, i) => s.label.y - order[i]!.label.y);
  check(
    gaps.every((g) => g >= SPRITE - 1e-9),
    `four players within three points still get four separate sprites (gaps ${gaps
      .map((g) => g.toFixed(1))
      .join(', ')})`,
  );
  check(
    order.map((s) => s.character).join() ===
      [...close.series].sort((a, b) => a.end.y - b.end.y).map((s) => s.character).join(),
    "and nudging them apart never reorders them onto each other's lines",
  );
  check(
    close.series.every(
      (s) => s.label.y >= BOX.top - 1e-9 && s.label.y <= BOX.bottom + 1e-9,
    ),
    'every sprite stays inside the plot',
  );
}

{
  // Everybody on nothing: the whole column would run off the bottom, so it lifts.
  const flat = scoreGraph(
    ['owl', 'frog', 'cat', 'dog', 'fox', 'raccoon'].map((c) => seat(c, 0)),
    ticks([[1, 'owl', 'pass', 0]]),
  );
  check(
    flat.series.every((s) => s.label.y <= BOX.bottom + 1e-9 && s.label.y >= BOX.top - 1e-9),
    'six players all on zero still fit, by lifting the column off the baseline',
  );
}

check(
  model.series.every((s) => Math.abs(s.label.y - s.end.y) < 1e-9),
  'lines that end far apart are labelled exactly where they end, unnudged',
);

// --- the stylesheet -------------------------------------------------------------
//
// One rule, checked because getting it wrong is silent and spectacular: written as a
// descendant selector it also matches every character sprite in the panel and
// stretches each to the full width of its row, which is how this shipped the first
// time.

const css = readFileSync(fileURLToPath(new URL('../styles.css', import.meta.url)), 'utf8');
check(css.includes('.score-graph > svg'), 'the chart rule is scoped to the chart');
check(
  !/\.score-graph svg\s*\{/.test(css),
  'and not to every sprite inside the panel',
);

// --- the axis ------------------------------------------------------------------

for (const peak of [0, 7, 30, 122, 340, 999]) {
  const { top, step } = niceTop(peak);
  const steps = top / step;
  check(
    top >= peak && steps >= 2 && steps <= 5 && Number.isInteger(steps),
    `peak ${peak} → axis to ${top} in ${steps} steps of ${step}`,
  );
}
check(
  model.grid.length >= 3 && model.grid[0]!.score === 0,
  `the grid starts at zero and has ${model.grid.length} lines`,
);
check(Math.abs(model.grid[0]!.y - BOX.bottom) < 1e-9, 'with the zero line on the baseline');
check(
  model.grid.every((g) => g.y >= BOX.top - 1e-9 && g.y <= BOX.bottom + 1e-9),
  'and none of them outside the plot',
);

// --- the end of the game -------------------------------------------------------

const ended: ScoreTick[] = [
  ...game,
  { turn: 9, character: 'owl', gained: -5, total: 39, kind: 'adjust' },
  { turn: 9, character: 'frog', gained: 5, total: 67, kind: 'adjust' },
];
const over = scoreGraph([seat('owl', 39), seat('frog', 67)], ended);
check(
  over.series.every((s) => s.points[s.points.length - 1]!.kind === 'adjust'),
  'the end-of-game reckoning lands as the last point on every line',
);
check(
  over.series.every((s) => s.final === s.points[s.points.length - 1]!.total),
  'and the graph agrees with the scoreboard afterwards',
);

// --- reading it ----------------------------------------------------------------

const at3 = standingsAt(model, 3);
check(
  at3.find((p) => p.character === 'owl')!.total === 44 &&
    at3.find((p) => p.character === 'frog')!.total === 30,
  'the standings after turn 3 are owl 44, frog 30',
);
check(
  standingsAt(model, 0).every((p) => p.total === 0),
  'and everybody is on nothing before the first turn',
);

const turnsHit = [0, 0.25, 0.5, 0.75, 1].map((f) => turnAtFraction(model, f));
check(
  turnsHit.every((t) => t >= 0 && t <= model.turns),
  `pointing anywhere across the plot lands on a real turn (${turnsHit.join(', ')})`,
);
check(
  turnsHit.every((t, i) => i === 0 || t >= turnsHit[i - 1]!),
  'and moving right never goes back in time',
);

check(
  JSON.stringify(scoreGraph(seats, game)) === JSON.stringify(model),
  'the same game draws the same graph twice',
);

// --- picture -------------------------------------------------------------------

const COLS = 66;
const ROWS = 17;
const grid = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ' '));
const col = (x: number): number =>
  Math.round(((x - BOX.left) / (BOX.right - BOX.left)) * (COLS - 1));
const row = (y: number): number =>
  Math.round(((y - BOX.top) / (BOX.bottom - BOX.top)) * (ROWS - 1));

for (const g of model.grid) {
  const r = row(g.y);
  for (let c = 0; c < COLS; c += 1) grid[r]![c] = '.';
}
for (const s of model.series) {
  const mark = s.character === 'owl' ? 'O' : 'F';
  const p = pts(s.path);
  for (let i = 1; i < p.length; i += 1) {
    const a = p[i - 1]!;
    const b = p[i]!;
    const legs = Math.max(Math.abs(col(b.x) - col(a.x)), Math.abs(row(b.y) - row(a.y)), 1);
    for (let k = 0; k <= legs; k += 1) {
      const c = Math.round(col(a.x) + ((col(b.x) - col(a.x)) * k) / legs);
      const r = Math.round(row(a.y) + ((row(b.y) - row(a.y)) * k) / legs);
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS) grid[r]![c] = mark;
    }
  }
}
for (const o of model.overtakes) {
  const c = col(o.x);
  if (c >= 0 && c < COLS) grid[0]![c] = 'v';
}

console.log(`\n     owl 44 · frog 62 — axis to ${model.top}, v marks an overtake`);
console.log('     +' + '-'.repeat(COLS) + '+');
for (const line of grid) console.log('     |' + line.join('') + '|');
console.log('     +' + '-'.repeat(COLS) + '+');
console.log('      turn 0' + ' '.repeat(COLS - 14) + `turn ${model.turns}`);

console.log(failed === 0 ? '\nall score graph checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
