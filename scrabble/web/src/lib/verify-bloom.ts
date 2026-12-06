/**
 * Checks the end-of-game bloom: who wins it, what grows, and where it goes.
 *
 * The rule worth protecting is the one about the board. The plants are drawn on the
 * layer beneath the columns so that the board hides whatever grows under it, and that
 * is a z-index in a stylesheet — exactly the kind of thing a later tidy-up removes
 * without noticing, leaving a lawn of oaks over the top row of squares at the moment
 * somebody is looking to see who won.
 *
 * The rest is proportion. The winner's species have to arrive in the mix they were
 * actually played in: a game won on eleven nouns and one Dutch word should end as a
 * wood with a tulip in it, and an even spread would tell the opposite story.
 *
 *   npx tsx packages/web/src/lib/verify-bloom.ts
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { BLOOM_COUNT, bloomFor, signatureOf } from './bloom.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const seat = (character: string, name: string, score: number): ScrabbleSeat => ({
  character,
  name,
  score,
  tiles: 0,
  connected: true,
  words: 0,
  best: 0,
  barren: 0,
});

const tick = (
  turn: number,
  character: string,
  gained: number,
  word: string,
  parts?: string,
  lang?: string,
): ScoreTick => ({
  turn,
  character,
  gained,
  total: 0,
  kind: 'play',
  word,
  ...(parts ? { parts } : {}),
  ...(lang ? { lang } : {}),
});

// Owl wins on nouns, with one Dutch word among them.
const scores: ScoreTick[] = [
  ...Array.from({ length: 11 }, (_, i) => tick(i * 2 + 1, 'owl', 20, 'GRANITE', 'n')),
  tick(23, 'owl', 14, 'HUIS', undefined, 'nl'),
  ...Array.from({ length: 6 }, (_, i) => tick(i * 2 + 2, 'frog', 10, 'LARGE', 'a')),
];
const seats = [seat('owl', 'Owl', 234), seat('frog', 'Frog', 60)];

// --- who ---------------------------------------------------------------------------

const { winner, blooms } = bloomFor(seats, scores);
check(winner?.character === 'owl', `the winner is the one with the points (${winner?.name})`);
check(blooms.length === BLOOM_COUNT, `${blooms.length} plants come up`);

check(
  bloomFor([], []).blooms.length === 0,
  'no game, no bloom',
);
check(
  bloomFor([seat('owl', 'Owl', 0), seat('frog', 'Frog', 0)], []).winner === null,
  'and nobody wins a game where nobody scored',
);
check(
  bloomFor(seats, []).blooms.length === 0,
  'a winner with no recorded plays gets a bare lawn rather than a guess',
);

// --- what, and in what proportion ----------------------------------------------------

const kinds = new Map<string, number>();
for (const bloom of blooms) {
  kinds.set(bloom.plant.species.id, (kinds.get(bloom.plant.species.id) ?? 0) + 1);
}
check(kinds.has('oak'), 'the nouns show up as oaks');
check(kinds.has('tulip'), 'and the one Dutch word as a tulip');
check(
  (kinds.get('oak') ?? 0) > (kinds.get('tulip') ?? 0) * 5,
  `in the proportion they were played (${kinds.get('oak')} oaks to ${kinds.get('tulip')} tulip)`,
);
check(
  !kinds.has('peony'),
  "and the loser's adjectives are nowhere: it is the winner's garden",
);
check(signatureOf(blooms)?.id === 'oak', `the banner names the commonest (${signatureOf(blooms)?.name})`);

// --- where ---------------------------------------------------------------------------

check(
  blooms.every((b) => b.x >= 0 && b.x <= 100 && b.y >= 0 && b.y <= 100),
  'every plant lands on the lawn',
);
check(
  blooms.every((b, i) => i === 0 || b.y >= blooms[i - 1]!.y),
  'sorted back to front, so the near ones overlap the far ones',
);
check(
  blooms.every((b) => b.delay >= 0 && b.delay < 3),
  'and they all arrive within a few seconds',
);

const far = blooms[0]!;
const near = blooms[blooms.length - 1]!;
check(near.scale > far.scale, `nearer plants are bigger (${near.scale.toFixed(2)} against ${far.scale.toFixed(2)})`);
check(near.delay > far.delay, 'and arrive later, so the lawn fills from the back');

const again = bloomFor(seats, scores).blooms;
check(
  again.map((b) => `${b.x.toFixed(3)},${b.y.toFixed(3)}`).join() ===
    blooms.map((b) => `${b.x.toFixed(3)},${b.y.toFixed(3)}`).join(),
  'a finished game blooms the same way every time it is looked at',
);

// --- the board stays visible ----------------------------------------------------------

const css = readFileSync(fileURLToPath(new URL('../styles.css', import.meta.url)), 'utf8').replace(
  /\r\n/g,
  '\n',
);

const layer = (selector: string): number | null => {
  const at = css.indexOf(selector);
  if (at < 0) return null;
  const block = css.slice(at, css.indexOf('}', at));
  const m = /z-index: (-?\d+)/.exec(block);
  return m ? Number(m[1]) : null;
};

const bloomLayer = layer('.victory-bloom {');
const columns = layer('.lawn-columns {');
check(bloomLayer != null && columns != null, 'both the bloom and the board declare a layer');
check(
  bloomLayer != null && columns != null && bloomLayer < columns,
  `the bloom grows under the board, not over it (bloom ${bloomLayer}, board ${columns})`,
);

/*
 * And the banner has room of its own. It is absolutely positioned at the top of the
 * lawn, which is only safe because the lawn is given extra padding there while the
 * game is over — without that it sits on the first row of squares.
 */
check(css.includes('.scrabble-lawn.is-over'), 'the lawn makes room for the banner');
const over = css.slice(css.indexOf('.scrabble-lawn.is-over'), css.indexOf('}', css.indexOf('.scrabble-lawn.is-over')));
const pad = /padding-top: ([\d.]+)rem/.exec(over);
check(pad != null && Number(pad[1]) >= 3, `a proper band of it (${pad?.[1]}rem)`);

console.log(failed === 0 ? '\nall victory bloom checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
