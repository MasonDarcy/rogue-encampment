/**
 * Checks the meadow beside the board: what grows there, and that it stays put.
 *
 * It grows from the plays now rather than from the scores, which is the change worth
 * testing. A flower every eight points said only "somebody is winning" — the same
 * thing the number beside it said. A plant per word says *what* they played, and that
 * claim can be wrong in a way a count never could: a Dutch word has to put up a tulip
 * beside the board and not an anonymous bloom.
 *
 * The other half is stillness. The panel re-renders on every poll, so anything
 * positioned from Math.random would make the whole lawn twitch every two seconds. The
 * guarantee is weaker than it used to be and worth stating exactly: a plant never
 * moves, though the oldest fall off the end when a long game runs past the cap.
 *
 *   npx tsx packages/web/src/lib/verify-wildflowers.ts
 */

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { CHARACTER_ART } from './characters.js';
import {
  MAX_FLOWERS,
  MAX_PER_PLAYER,
  PATCH_DEPTH,
  PATCH_WIDTH,
  pollinatorsFor,
  wildflowersFor,
  type Side,
  type Wildflower,
} from './wildflowers.js';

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
  words: Math.ceil(score / 20),
  best: 20,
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

// --- what grows -------------------------------------------------------------------

check(wildflowersFor([], []).length === 0, 'no seats, no meadow');
check(
  wildflowersFor([seat('owl', 40)], []).length === 0,
  'and a score with no recorded plays grows nothing: this is a record of words, not points',
);

const one = wildflowersFor([seat('owl', 12)], [tick(1, 'owl', 12, 'FARM', 'n')]);
check(one.length >= 1, `one word puts up at least one plant (${one.length})`);
check(one.every((f) => f.species.id === 'maple'), `and it is what they played (${one[0]?.species.name})`);

/*
 * A good word is worth seeing from across the room. One more flower among forty is
 * not, so a big play puts up a clump.
 */
const big = wildflowersFor([seat('owl', 40)], [tick(1, 'owl', 40, 'GRANITE', 'n')]);
check(big.length > one.length, `a big word grows more of them (${big.length} against ${one.length})`);
check(big.every((f) => f.species.id === 'oak'), 'a long noun is an oak');

const dutch = wildflowersFor([seat('owl', 20)], [tick(1, 'owl', 20, 'HUIS', undefined, 'nl')]);
check(dutch.every((f) => f.species.id === 'tulip'), `and a Dutch word a tulip (${dutch[0]?.species.name})`);

// The colour stays the player's: species says what, colour says who.
check(
  dutch.every((f) => f.bloom === CHARACTER_ART.owl!.bloom),
  "a plant keeps its owner's colour",
);

// --- how many ----------------------------------------------------------------------

const many = Array.from({ length: 40 }, (_, i) => tick(i + 1, 'owl', 30, 'GRANITE', 'n'));
check(
  wildflowersFor([seat('owl', 900)], many).length <= MAX_PER_PLAYER,
  `one player caps at ${MAX_PER_PLAYER} (${wildflowersFor([seat('owl', 900)], many).length})`,
);

const six = ['cat', 'dog', 'fox', 'owl', 'frog', 'raccoon'].map((c) => seat(c, 300));
const sixTicks = six.flatMap((s) =>
  Array.from({ length: 20 }, (_, i) => tick(i + 1, s.character, 25, 'GRANITE', 'n')),
);
check(
  wildflowersFor(six, sixTicks).length <= MAX_FLOWERS,
  `six players share the ${MAX_FLOWERS} cap (${wildflowersFor(six, sixTicks).length})`,
);
const shares = new Set(
  six.map((s) => wildflowersFor(six, sixTicks).filter((f) => f.character === s.character).length),
);
check(shares.size === 1, `and share it evenly (${[...shares].join('/')})`);

// --- stillness -----------------------------------------------------------------------

const key = (f: Wildflower): string =>
  `${f.character}|${f.turn}|${f.side}|${f.x.toFixed(3)}|${f.y.toFixed(3)}|${f.species.id}`;

const early = [tick(1, 'owl', 20, 'FARM', 'n'), tick(3, 'owl', 14, 'MOSS')];
const later = [...early, tick(5, 'owl', 30, 'GRANITE', 'n')];

const before = wildflowersFor([seat('owl', 34)], early).map(key);
const after = wildflowersFor([seat('owl', 64)], later).map(key);
check(
  before.every((k) => after.includes(k)),
  'playing another word does not move the plants already up',
);
check(after.length > before.length, `it adds to them (${before.length} then ${after.length})`);

check(
  wildflowersFor([seat('owl', 34)], early).map(key).join() === before.join(),
  'and two renders of the same game are identical',
);

/*
 * Past the cap the oldest fall away, which is the one thing that *does* change. Newest
 * first: a meadow frozen at somebody's opening move would be the least interesting
 * possible version of this.
 */
const capped = wildflowersFor([seat('owl', 900)], many);
check(
  Math.min(...capped.map((f) => f.turn)) > 1,
  `a long game keeps the recent plays (earliest turn shown: ${Math.min(...capped.map((f) => f.turn))})`,
);

// --- where ---------------------------------------------------------------------------

const mixed = wildflowersFor(
  [seat('owl', 120), seat('frog', 96)],
  [
    ...Array.from({ length: 6 }, (_, i) => tick(i * 2 + 1, 'owl', 20, 'GRANITE', 'n')),
    ...Array.from({ length: 6 }, (_, i) => tick(i * 2 + 2, 'frog', 16, 'LARGE', 'a')),
  ],
);

check(
  mixed.every((f) => f.x >= 0 && f.x <= PATCH_WIDTH && f.y > 0 && f.y <= PATCH_DEPTH),
  'every plant is rooted inside the patch',
);
check(
  mixed.every((f, i) => i === 0 || f.y >= mixed[i - 1]!.y),
  'far plants come first, so near ones overlap them',
);
check(mixed.every((f) => f.by < f.y), 'a plant reaches up from the ground it grows in');

const left = mixed.filter((f) => f.side === 'left').length;
const right = mixed.length - left;
check(left > 0 && right > 0, `both gutters get plants (${left} left, ${right} right)`);

const near = mixed[mixed.length - 1]!;
const far = mixed[0]!;
check(near.scale > far.scale, `nearest is larger than farthest (${near.scale.toFixed(2)} vs ${far.scale.toFixed(2)})`);

const kinds = new Set(mixed.map((f) => f.species.id));
check(kinds.size >= 2, `two players growing different things look different (${[...kinds].join(', ')})`);

// --- pollinators -----------------------------------------------------------------------

const thin = wildflowersFor([seat('owl', 8)], [tick(1, 'owl', 8, 'AT')]);
check(
  (['left', 'right'] as Side[]).every((s) => pollinatorsFor(thin, s).length === 0),
  'fewer than four plants in a patch gets no bee: there is nothing to visit',
);

for (const side of ['left', 'right'] as Side[]) {
  const patch = mixed.filter((f) => f.side === side);
  const bugs = pollinatorsFor(mixed, side);
  const want = patch.length >= 12 ? 2 : patch.length >= 4 ? 1 : 0;
  check(bugs.length === want, `${side}: ${bugs.length} visitor(s) for ${patch.length} plants`);

  const heads = new Set(patch.map((f) => `${f.bx.toFixed(2)},${f.by.toFixed(2)}`));
  check(
    bugs.every((b) => b.stops.every((s) => heads.has(`${s.x.toFixed(2)},${s.y.toFixed(2)}`))),
    `${side}: every stop is a real plant in this patch`,
  );
  check(
    bugs.every((b) => b.stops.length === 4 && new Set(b.stops.map((s) => `${s.x},${s.y}`)).size === 4),
    `${side}: four different plants each, not the same one four times`,
  );
  check(
    bugs.every((b) => b.delayS < 0 && b.durationS > 5),
    `${side}: already mid-flight on load`,
  );
}

// --- how big, out on the lawn ---------------------------------------------------------

/*
 * The complaint that started this: the flowers in the grass were giants. They were not
 * too big for the lawn — they were drawn at exactly the size of the tree beside them,
 * because scale came from depth alone and never from what the plant was.
 *
 * Measured as drawn height, which is what the eye actually compares.
 */
const tall = (word: string, parts: string): number => {
  const grown = wildflowersFor([seat('owl', 30)], [tick(1, 'owl', 30, word, parts)]);
  return Math.max(...grown.map((f) => f.height * f.scale));
};

const treeTop = tall('GRANITE', 'n');
const flowerTop = tall('LARGE', 'a');
check(
  treeTop > flowerTop * 2.5,
  `a tree stands well clear of a flower (${treeTop.toFixed(2)} against ${flowerTop.toFixed(2)})`,
);
check(
  flowerTop < 4,
  `and a flower is small enough to be scenery (${flowerTop.toFixed(2)} in a patch ${PATCH_DEPTH} deep)`,
);
check(treeTop < PATCH_DEPTH / 4, `while the tree stays scenery too (${treeTop.toFixed(2)})`);

// A bee still lands on the head it was aimed at, whatever size that head ended up.
const shrunk = wildflowersFor(
  [seat('owl', 90)],
  Array.from({ length: 9 }, (_, i) => tick(i + 1, 'owl', 10, 'LARGE', 'a')),
);
for (const side of ['left', 'right'] as Side[]) {
  const heads = new Set(
    shrunk.filter((f) => f.side === side).map((f) => `${f.bx.toFixed(2)},${f.by.toFixed(2)}`),
  );
  check(
    pollinatorsFor(shrunk, side).every((b) =>
      b.stops.every((st) => heads.has(`${st.x.toFixed(2)},${st.y.toFixed(2)}`)),
    ),
    `${side}: shrinking the flowers did not leave the bees hovering over bare grass`,
  );
}

console.log(failed === 0 ? '\nall wildflower checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
