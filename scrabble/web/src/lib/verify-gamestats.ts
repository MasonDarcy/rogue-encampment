/**
 * Checks the stat cycle: the arithmetic, and the rule that a card only exists when it
 * has something to say.
 *
 * The arithmetic is worth pinning because every one of these readings is a claim
 * about the game, and a wrong one is worse than no panel at all — nobody checks a
 * statistic against the board, which is the entire reason for showing it. So the
 * scenario below is worked out by hand and the numbers asserted exactly.
 *
 * The other half is the suppressions, which are the part that would rot quietly. A
 * cycle that says "best play: OTTER" and then "longest word: OTTER", or "ahead by 18"
 * and then "biggest lead: 18", has twice as many cards and half as much to say, and
 * that decays into something people learn to ignore. Both rules are tested from both
 * sides: the card must appear when it differs and vanish when it does not.
 *
 *   npx tsx packages/web/src/lib/verify-gamestats.ts
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { PREMIUMS, TILE_DISTRIBUTION, type BoardTile, type ScoreTick, type ScrabbleSeat } from '@baseball/shared';

import { duration, gameStats, type GameStat } from './gamestats.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const seat = (character: string, name: string, score: number): ScrabbleSeat => ({
  character,
  name,
  score,
  tiles: 7,
  connected: true,
  words: 0,
  best: 0,
  barren: 0,
});

function ticks(
  moves: Array<[number, string, ScoreTick['kind'], number, string?, Partial<ScoreTick>?]>,
): ScoreTick[] {
  const running = new Map<string, number>();
  return moves.map(([turn, character, kind, gained, word, extra]) => {
    const total = (running.get(character) ?? 0) + gained;
    running.set(character, total);
    return { turn, character, gained, total, kind, ...(word ? { word } : {}), ...(extra ?? {}) };
  });
}

const find = (stats: GameStat[], id: string): GameStat | undefined =>
  stats.find((s) => s.id === id);

// --- nothing to say ------------------------------------------------------------

check(
  gameStats({ seats: [], scores: [], tilesInBag: 60, phase: 'lobby' }).length === 0,
  'no game, no statistics',
);
check(
  gameStats({
    seats: [seat('owl', 'Owl', 0), seat('frog', 'Frog', 0)],
    scores: [],
    tilesInBag: 86,
    phase: 'playing',
  }).length === 0,
  'seats but no turns yet, still nothing',
);

// --- the scenario ---------------------------------------------------------------
//
//   1  Owl   PINE     20   owl 20
//   2  Frog  OTTER    30   frog 30    frog ahead by 10
//   3  Owl   GRANITE  24   owl 44     owl ahead by 14
//   4  Frog  QUARTZ   14   frog 44    level
//   5  Owl   pass      0   owl 44
//   6  Frog  MOSS      6   frog 50    frog ahead by 6
//   7  Owl   swap      0   owl 44
//   8  Frog  BIRCH    12   frog 62    frog ahead by 18
//
//   Owl 44 over four turns = 11.0 a turn.  Frog 62 over four = 15.5.
//   Six scoring plays: 4+5+7+6+4+5 = 31 letters, 5.2 on average.

const game = ticks([
  [1, 'owl', 'play', 20, 'PINE'],
  [2, 'frog', 'play', 30, 'OTTER'],
  [3, 'owl', 'play', 24, 'GRANITE'],
  [4, 'frog', 'play', 14, 'QUARTZ'],
  [5, 'owl', 'pass', 0],
  [6, 'frog', 'play', 6, 'MOSS'],
  [7, 'owl', 'exchange', 0],
  [8, 'frog', 'play', 12, 'BIRCH'],
]);
const seats = [seat('owl', 'Owl', 44), seat('frog', 'Frog', 62)];
const stats = gameStats({ seats, scores: game, tilesInBag: 12, phase: 'playing' });

check(stats.length >= 6, `${stats.length} readings from an eight-turn game`);
check(
  new Set(stats.map((s) => s.id)).size === stats.length,
  'every reading has its own id, so the cycle cannot show one twice',
);
check(
  stats.every((s) => s.label.length > 0 && s.value.length > 0),
  'and none of them is blank',
);

/*
 * The failure that matters most, because it is the one that reaches the screen
 * looking like a real statistic: a division by nothing, a missing word, an undefined
 * name. Anything of that shape must never make it into a card.
 */
const junk = stats.filter((s) =>
  /NaN|Infinity|undefined|null/.test(`${s.label}${s.value}${s.note ?? ''}`),
);
check(junk.length === 0, `no reading contains a non-number (${junk.map((s) => s.id).join(', ')})`);

check(find(stats, 'margin')?.value === 'Frog by 18', `ahead: ${find(stats, 'margin')?.value}`);
check(find(stats, 'margin')?.note === '62 to 44', 'with both scores under it');

check(
  find(stats, 'best')?.value === 'OTTER · 30',
  `best play: ${find(stats, 'best')?.value}`,
);
check(find(stats, 'best')?.note === 'Frog, turn 2', 'attributed to the player and the turn');

check(
  find(stats, 'longest')?.value === 'GRANITE',
  `longest word: ${find(stats, 'longest')?.value}`,
);
check(find(stats, 'longest')?.note === '7 letters, Owl', 'with its length and its author');

check(
  find(stats, 'pace')?.value === 'Owl 11.0 · Frog 15.5',
  `points per turn: ${find(stats, 'pace')?.value}`,
);
// The readings cut for saying what the scoreboard already says.
const dull = stats.filter((s) => /^(words|total|barren|streak-|quiet-)/.test(s.id));
check(dull.length === 0, `no "on a run", "words down" or "points scored" (${dull.map((s) => s.id).join(', ') || 'none'})`);

check(find(stats, 'swings')?.value === '3', `lead changes: ${find(stats, 'swings')?.value}`);
check(
  find(stats, 'swings')?.note === 'the last on turn 6',
  `the last one: ${find(stats, 'swings')?.note}`,
);

check(find(stats, 'bag')?.value === '12', 'twelve tiles left is worth saying');
check(
  ['clock', 'sources', 'think', 'tiles', 'power'].every((id) => find(stats, id) == null),
  'and a game with no timings, receipts or board says nothing about them',
);

// --- the suppressions ------------------------------------------------------------

check(
  find(stats, 'widest') == null,
  'the biggest lead of the game is the current one, so it is not said twice',
);

{
  /*
   * The same game with the last word smaller, so the widest margin is behind us. The
   * card has to come back — a suppression that never lifts is a deleted feature.
   */
  const narrowed = ticks([
    [1, 'owl', 'play', 20, 'PINE'],
    [2, 'frog', 'play', 44, 'QUARTZES'],
    [3, 'owl', 'play', 30, 'GRANITE'],
  ]);
  const s2 = gameStats({
    seats: [seat('owl', 'Owl', 50), seat('frog', 'Frog', 44)],
    scores: narrowed,
    tilesInBag: 40,
    phase: 'playing',
  });
  check(find(s2, 'widest')?.value === '24', `biggest lead: ${find(s2, 'widest')?.value}`);
  check(find(s2, 'widest')?.note === 'Frog, turn 2', 'held by the player who had it');
  check(find(s2, 'margin')?.value === 'Owl by 6', 'while the lead now is only six');
}

{
  // One word that is both the highest-scoring and the longest: said once.
  const one = ticks([
    [1, 'owl', 'play', 30, 'GRANITE'],
    [2, 'frog', 'play', 8, 'AT'],
  ]);
  const s3 = gameStats({
    seats: [seat('owl', 'Owl', 30), seat('frog', 'Frog', 8)],
    scores: one,
    tilesInBag: 60,
    phase: 'playing',
  });
  check(find(s3, 'best')?.value === 'GRANITE · 30', 'the one big word is the best play');
  check(find(s3, 'longest') == null, 'and is not repeated as the longest word');
}

{
  // A full bag is not news; an empty one is.
  const early = ticks([[1, 'owl', 'play', 12, 'PINE']]);
  const full = gameStats({
    seats: [seat('owl', 'Owl', 12), seat('frog', 'Frog', 0)],
    scores: early,
    tilesInBag: 72,
    phase: 'playing',
  });
  check(find(full, 'bag') == null, 'a full bag says nothing worth a card');

  const done = gameStats({
    seats: [seat('owl', 'Owl', 12), seat('frog', 'Frog', 0)],
    scores: early,
    tilesInBag: 0,
    phase: 'playing',
  });
  check(find(done, 'bag')?.note === 'the bag is empty', 'an empty one does');
}

{
  // A finished game names the score as final rather than as a running lead.
  const over = gameStats({ seats, scores: game, tilesInBag: 0, phase: 'over' });
  check(find(over, 'margin')?.label === 'Final', 'a finished game reads as final');
  check(find(over, 'bag') == null, 'and stops counting the bag');
}

{
  // Level pegging is its own reading, not "ahead by 0".
  const drawn = gameStats({
    seats: [seat('owl', 'Owl', 44), seat('frog', 'Frog', 44)],
    scores: ticks([
      [1, 'owl', 'play', 44, 'PINE'],
      [2, 'frog', 'play', 44, 'MOSS'],
    ]),
    tilesInBag: 40,
    phase: 'playing',
  });
  check(find(drawn, 'margin')?.value === '44 apiece', `level: ${find(drawn, 'margin')?.value}`);
  check(find(drawn, 'swings') == null, 'and drawing level is not a lead change');
}

{
  // A player who has not had a turn cannot divide by their turns.
  const lopsided = gameStats({
    seats: [seat('owl', 'Owl', 20), seat('frog', 'Frog', 0)],
    scores: ticks([[1, 'owl', 'play', 20, 'PINE']]),
    tilesInBag: 60,
    phase: 'playing',
  });
  check(
    find(lopsided, 'pace')?.value === 'Owl 20.0',
    `a player yet to move is left out of the pace (${find(lopsided, 'pace')?.value})`,
  );
  check(
    find(lopsided, 'widest') == null,
    'and being the only one to have scored is not a lead over anybody',
  );
}

check(
  JSON.stringify(gameStats({ seats, scores: game, tilesInBag: 12, phase: 'playing' })) ===
    JSON.stringify(stats),
  'the same game gives the same readings twice',
);

// --- a word somebody else mostly built -------------------------------------------------
//
// The game this was reported from: Frog played MASON, and later a turn laid NILS down
// the board with its S on the end, forming MASONS. MASONS was the longest word that turn
// formed, and was shown as the longest word of the game, credited to a player who had
// laid one of its six tiles.
{
  const hooked = ticks([
    [1, 'frog', 'play', 18, 'MASON', { built: 'MASON' }],
    [2, 'owl', 'play', 30, 'MASONS', { built: 'NILS' }],
    [3, 'frog', 'play', 8, 'CATS', { built: null }],
  ]);
  const s = gameStats({
    seats: [seat('frog', 'Frog', 26), seat('owl', 'Owl', 30)],
    scores: hooked,
    tilesInBag: 60,
    phase: 'playing',
  });
  check(find(s, 'longest')?.value === 'MASON', `the longest word is MASON, not the hook onto it (${find(s, 'longest')?.value})`);
  check(find(s, 'longest')?.note === '5 letters, Frog', 'and it is Frog\'s');
  check(find(s, 'best')?.value === 'NILS · 30', `the hooking play is shown by the word it laid (${find(s, 'best')?.value})`);
}

// --- the newer readings: time, where points came from, letters, squares -------------
//
//   1  Owl   PINE     20   30s     letters 6  squares 14
//   2  Frog  OTTER    30   1m 35s  letters 6  squares 12  charms +12 (Echo +14, Cursed −2)
//   3  Owl   GRANITE  74   4m 00s  letters 8  squares 16  bingo 50   (one blank)
//   4  Frog  pass      0   1h 00m  away from the table, not thinking
//   5  Owl   AX       12   12s     letters 9  squares 3
//
//   Owl thinks 30 + 240 + 12 = 282 over three turns: 94s, 1m 34s. Frog has one turn
//   under the cap, which is not enough for an average.
{
  const start = Date.parse('2026-09-16T10:00:00.000Z');
  const at = (s: number): string => new Date(start + s * 1000).toISOString();
  const timed = ticks([
    [1, 'owl', 'play', 20, 'PINE', { at: at(30), seconds: 30, tiles: 'PINE', points: { face: 6, squares: 14, charms: 0, bingo: 0 } }],
    [2, 'frog', 'play', 30, 'OTTER', {
      at: at(125), seconds: 95, tiles: 'OTTER', points: { face: 6, squares: 12, charms: 12, bingo: 0 },
      flats: [{ charm: 'echo', letter: 'T', amount: 14 }, { charm: 'cursed', letter: 'R', amount: -2 }],
    }],
    [3, 'owl', 'play', 74, 'GRANITE', { at: at(365), seconds: 240, tiles: 'GRAnITE', points: { face: 8, squares: 16, charms: 0, bingo: 50 } }],
    [4, 'frog', 'pass', 0, undefined, { at: at(3965), seconds: 3600 }],
    [5, 'owl', 'play', 12, 'AX', { at: at(3977), seconds: 12, tiles: 'X', points: { face: 9, squares: 3, charms: 0, bingo: 0 } }],
  ]);

  // Twenty-nine tiles along the top row and the middle one: 23 different letters, one E a blank.
  const board: (BoardTile | null)[] = Array.from({ length: 225 }, () => null);
  const cells = [...Array.from({ length: 15 }, (_, c) => c), ...Array.from({ length: 14 }, (_, c) => 105 + c)];
  'EEEEAAASSTRNOLIDGUBCMPHFWYVKJ'.split('').forEach((letter, i) => {
    board[cells[i]!] = { letter, blank: i === 0 };
  });

  const input = {
    seats: [seat('owl', 'Owl', 106), seat('frog', 'Frog', 30)],
    scores: timed,
    tilesInBag: 30,
    phase: 'playing',
    board,
    turn: 1,
    now: start + (3977 + 150) * 1000,
  };
  const s = gameStats(input);
  const say = (id: string): string => `${find(s, id)?.value} (${find(s, id)?.note})`;

  const junk = s.filter((x) => /NaN|Infinity|undefined|null/.test(`${x.label}${x.value}${x.note ?? ''}`));
  check(junk.length === 0, `no reading contains a non-number (${junk.map((x) => x.id).join(', ')})`);
  check(new Set(s.map((x) => x.id)).size === s.length, 'every reading has its own id');

  console.log('\n--- time ---');
  check(duration(12) === '12s' && duration(94) === '1m 34s' && duration(3600) === '1h 00m' && duration(90000) === '1d 1h', 'durations read as people say them');
  check(find(s, 'clock')?.value === 'Frog, 2m 30s' && find(s, 'clock')?.note === 'and counting', `on the clock: ${say('clock')}`);
  check(find(s, 'think')?.value === 'Owl 1m 34s', `thinking time, only for somebody with two turns to average: ${say('think')}`);
  check(find(s, 'slowest')?.value === '4m 00s' && find(s, 'slowest')?.note === 'Owl, before GRANITE', `longest think: ${say('slowest')}`);
  check(find(s, 'quickest')?.value === '12s' && find(s, 'quickest')?.note === 'Owl, AX for 12', `quickest play: ${say('quickest')}`);
  check(find(s, 'wait')?.value === '1h 00m' && find(s, 'wait')?.note === 'for Frog', `the hour away is a wait, not a think: ${say('wait')}`);

  const early = gameStats({ ...input, now: start + (3977 + 20) * 1000 });
  check(find(early, 'clock') == null, 'twenty seconds on the clock is not worth a card');
  const done = gameStats({ ...input, phase: 'over' });
  check(find(done, 'clock') == null && find(done, 'power') == null, 'and a finished game has no clock and nothing still to come');

  console.log('\n--- points ---');
  check(find(s, 'sources')?.value === 'Letters 29 · squares 45' && find(s, 'sources')?.note === 'charms +12 · bingos 50', `where the points came from: ${say('sources')}`);
  check(find(s, 'squares')?.value === 'Owl, 33' && find(s, 'squares')?.note === '31% of their points', `most from squares: ${say('squares')}`);
  check(find(s, 'bingo')?.value === 'Owl, GRANITE' && find(s, 'bingo')?.note === '+50 for all seven tiles', `bingo: ${say('bingo')}`);
  check(
    find(s, 'charms')?.value === '+12 from 2 charms' && find(s, 'charms')?.note === 'best Echo +14 (Frog) · worst Cursed −2 (Frog)',
    `charms: ${say('charms')}`,
  );

  console.log('\n--- letters and squares ---');
  check(find(s, 'tiles')?.value === 'Owl 12 · Frog 5', `tiles put down, a blank included: ${say('tiles')}`);
  check(find(s, 'unplayed')?.value === 'Q, X, Z' && find(s, 'unplayed')?.note === '23 of 26 letters are down', `not on the board: ${say('unplayed')}`);
  check(find(s, 'common')?.value === 'E × 4' && find(s, 'common')?.note === 'then A × 3 · S × 2', `most played letter, the blank E counted as an E: ${say('common')}`);

  const sLeft = (TILE_DISTRIBUTION.S ?? 0) - 2;
  const blanksLeft = (TILE_DISTRIBUTION['?'] ?? 0) - 1;
  const wantPower = `${sLeft} S · ${blanksLeft} ${blanksLeft === 1 ? 'blank' : 'blanks'} · Q, X, Z`;
  check(find(s, 'power')?.value === wantPower, `still to come, the blank E counted as a blank and not an E: ${say('power')}`);

  const taken = (kinds: string) => cells.slice(0, 29).filter((i) => kinds.includes(PREMIUMS[i]!)).length;
  const total = (kinds: string) => PREMIUMS.filter((p) => kinds.includes(p)).length;
  check(
    find(s, 'premiums')?.value === `Triple ${taken('T')} of ${total('T')}` && find(s, 'premiums')?.note === `double ${taken('D*')} of ${total('D*')}`,
    `word squares used: ${say('premiums')}`,
  );

  console.log('\n     the newer cycle, in order:');
  for (const x of s) console.log(`     · ${x.label.padEnd(26)} ${x.value}${x.note ? `   (${x.note})` : ''}`);
}

// --- the cycle ------------------------------------------------------------------

const src = readFileSync(
  fileURLToPath(new URL('../components/GameStats.tsx', import.meta.url)),
  'utf8',
);
check(/HOLD_MS = 15_000/.test(src), 'each reading holds for fifteen seconds');
check(
  /% count/.test(src),
  'and the cycle wraps rather than running off the end of the list',
);
check(
  /index % count/.test(src),
  'an index past the end wraps, for when the list changes size mid-game',
);

/*
 * The timer must not depend on the list.
 *
 * With the length as a dependency, every card that appears or disappears tears the
 * interval down and restarts the fifteen seconds — and a game where moves land faster
 * than that would freeze the cycle on one reading forever. Nothing about the panel
 * would look broken; it would just stop.
 */
check(
  /useEffect\([\s\S]*?\}, \[\]\)/.test(src),
  'the cycle runs on its own timer rather than on the length of the list',
);

// It names itself. The first version had no heading, sat directly above the
// definition panel in the same colours, and read as that panel's subtitle — the
// statistics were on screen and could not be found.
check(/<h4>Stats<\/h4>/.test(src), 'and the panel says what it is');

// --- what it actually says --------------------------------------------------------

console.log('\n     the cycle, in order:');
for (const s of stats) {
  console.log(
    `     · ${s.label.padEnd(18)} ${s.value}${s.note ? `   (${s.note})` : ''}`,
  );
}
console.log(`\n     ${stats.length} readings, ${(stats.length * 15) / 60} minutes to come round`);

console.log(failed === 0 ? '\nall game stat checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
