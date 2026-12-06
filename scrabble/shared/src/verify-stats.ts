/**
 * Checks the Scrabble records against three games small enough to add up by hand.
 *
 *   npx tsx packages/shared/src/verify-stats.ts
 *
 * The games are chosen to catch the mistakes this kind of summary makes: a tie at the
 * top counted as two wins, a game abandoned while ahead counted as a win, a best game
 * taken from a game that never finished, and moves from an abandoned game quietly
 * dropped when they should still count.
 */

import {
  builtWords,
  placesOf,
  summariseGames,
  type ArchivedScrabbleGame,
  type ScrabbleMove,
} from './index.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const NAME: Record<string, string> = { cat: 'Cat', fox: 'Fox', owl: 'Owl' };

const play = (character: string, words: string[], score: number, extra: Partial<ScrabbleMove> = {}): ScrabbleMove => ({
  player: NAME[character]!, character, kind: 'play', words, score, at: '2026-09-01T12:00:00.000Z', ...extra,
});
const turn = (character: string, kind: 'pass' | 'exchange'): ScrabbleMove => ({
  player: NAME[character]!, character, kind, words: [], score: 0, at: '2026-09-01T12:00:00.000Z',
});

const game = (
  id: string,
  day: number,
  seats: Array<[string, number]>,
  history: ScrabbleMove[],
  finished = true,
): ArchivedScrabbleGame => ({
  id,
  table: 'a',
  startedAt: `2026-09-0${day}T10:00:00.000Z`,
  endedAt: `2026-09-0${day}T11:00:00.000Z`,
  finished,
  endedBecause: finished ? 'Somebody used every tile.' : null,
  seats: seats.map(([character, score]) => ({ character, name: NAME[character]!, score, words: 0, best: 0, barren: 0 })),
  history,
  scores: [],
  board: [],
});

const g1 = game('g1', 1, [['cat', 120], ['fox', 90]], [
  play('cat', ['QUARTZ'], 60, { detail: { words: [], flats: [], bingo: 50 } }),
  play('fox', ['ZA'], 30),
  turn('cat', 'pass'),
  turn('fox', 'exchange'),
]);
// Cat and Fox tie at the top; Owl is third, not second.
const g2 = game('g2', 2, [['cat', 100], ['fox', 100], ['owl', 80]], [
  play('owl', ['RESOUNDING'], 40, { charms: ['janus'] }),
]);
// Abandoned with Fox far ahead: the moves count, the result does not.
const g3 = game('g3', 3, [['fox', 200], ['cat', 10]], [play('fox', ['AX'], 90)], false);

// Handed over out of order, as a file of appended games might be read.
const stats = summariseGames([g2, g3, g1]);
const who = (id: string) => stats.characters.find((c) => c.character === id)!;

console.log('--- counts ---');
check(stats.finished === 2 && stats.unfinished === 1, `two finished and one unfinished (${stats.finished}, ${stats.unfinished})`);
check(stats.since === g1.startedAt, 'on record since the first game started');

console.log('\n--- results: finished games only ---');
check(who('cat').games === 2 && who('cat').wins === 1 && who('cat').ties === 1, 'Cat: two games, one win, one shared first');
check(who('fox').games === 2 && who('fox').wins === 0 && who('fox').ties === 1, 'Fox: the abandoned game at 200 to 10 is not a win');
check(who('owl').games === 1 && who('owl').wins === 0 && who('owl').ties === 0, 'Owl: third is not a tie');
check(who('cat').points === 220 && who('cat').averageScore === 110, `Cat averages 110 (${who('cat').averageScore})`);
check(who('fox').bestGame?.score === 100, `Fox's best game is 100, not the unfinished 200 (${who('fox').bestGame?.score})`);
check(stats.characters[0]!.character === 'cat', 'most wins first');
check(stats.records.highestGame?.score === 120 && stats.records.highestGame.character === 'cat', 'highest game on record: Cat, 120');
check(stats.records.biggestWin?.margin === 30 && stats.records.biggestWin.over === 'Fox', 'biggest win: 30 over Fox, and the tie is nobody\'s win');

console.log('\n--- moves: every game ---');
check(who('cat').bingos === 1 && who('cat').plays === 1 && who('cat').passes === 1, 'Cat: one play, one bingo, one pass');
check(who('fox').exchanges === 1 && who('fox').twoLetterPlays === 2, 'Fox: an exchange, and two two-letter plays, one from the abandoned game');
check(who('owl').charmsFired === 1, 'Owl fired a charm');
check(stats.records.bestMove?.word === 'AX' && stats.records.bestMove.score === 90, 'best move counts the abandoned game: AX for 90');
check(stats.records.longestWord?.word === 'RESOUNDING', 'longest word: RESOUNDING');
check(who('fox').averageMove === 60, `Fox averages 60 a play, (30 + 90) / 2 (${who('fox').averageMove})`);

console.log('\n--- head to head: finished games only ---');
const pair = (a: string, b: string) => stats.headToHead.find((h) => h.character === a && h.opponent === b);
check(pair('cat', 'fox')?.wins === 1 && pair('cat', 'fox')?.ties === 1 && pair('cat', 'fox')?.losses === 0, 'Cat against Fox: one win, one tie');
check(pair('fox', 'cat')?.losses === 1 && pair('fox', 'cat')?.ties === 1, 'and the same from Fox\'s side');
check(pair('cat', 'owl')?.wins === 1 && pair('owl', 'cat')?.losses === 1, 'Cat beat Owl');
check(!pair('fox', 'owl') || pair('fox', 'owl')!.wins === 1, 'Fox beat Owl in the one game they shared');

console.log('\n--- the game list ---');
check(stats.games.map((g) => g.id).join() === 'g3,g2,g1', 'newest first');
check(stats.games[1]!.seats.map((s) => s.place).join() === '1,1,3', 'a shared first place skips second');
check(stats.games[2]!.topWord?.word === 'QUARTZ', 'each game remembers its top word');
check(placesOf([{ score: 5 }, { score: 9 }]).map((s) => s.place).join() === '1,2', 'places sort best first');

console.log('\n--- a word somebody else mostly built ---');
{
  // Cat plays MASON. Fox lays NILS down the board, its S making MASONS.
  const hooked = summariseGames([
    game('h1', 5, [['cat', 18], ['fox', 30]], [play('cat', ['MASON'], 18), play('fox', ['NILS', 'MASONS'], 30)]),
  ]);
  check(
    hooked.records.longestWord?.word === 'MASON' && hooked.records.longestWord.character === 'cat',
    `the longest word is Cat's MASON, not Fox's hook onto it (${hooked.records.longestWord?.word})`,
  );
  check(hooked.records.bestMove?.word === 'NILS', `and Fox's play is remembered by the word it laid (${hooked.records.bestMove?.word})`);
  check(hooked.games[0]!.topWord?.word === 'NILS', 'in the game list too');

  // Where a move recorded its tiles, they are read directly.
  check(builtWords(play('fox', ['SOUNDING'], 50, { placed: 'ING' }), []).length === 0, 'three tiles of SOUNDING is not building it');
  check(builtWords(play('cat', ['RESOUNDING'], 60, { placed: 'RESOUNDI' }), []).join() === 'RESOUNDING', 'eight of ten is');
  check(builtWords(play('fox', ['SOUNDING'], 50), ['SOUND']).length === 0, 'and without them, SOUND to SOUNDING counts only the ING');
  check(builtWords(play('owl', ['AX', 'XU'], 20), []).join() === 'AX,XU', 'a two-letter cross word is half the player\'s, which counts');
}

console.log('\n--- nothing on record yet ---');
const empty = summariseGames([]);
check(empty.finished === 0 && empty.characters.length === 0 && empty.since === null && empty.records.bestMove === null, 'an empty record is empty, not an error');

console.log(failed === 0 ? '\nall stats checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
