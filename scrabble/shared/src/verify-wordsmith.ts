/**
 * Checks Wordsmith scoring (wordsmith.ts): the formula on the words it was tried on,
 * the stems it finds and the ones it must not, and the scorer using it in place of
 * the letters.
 *
 *   npx tsx packages/shared/src/verify-wordsmith.ts
 */

import { emptyBoard, idx, checkMove, PREMIUMS, TILE_CHARMS, type Placement } from './scrabble.js';
import { stemOf, wordsmithValue, rarityOf, WORDSMITH_BINGO, openingsOf, openingBonus, OPENING_CAP, SMITH_CHARMS } from './wordsmith.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// A small world: these words are playable, with these frequencies (from wordfreq).
const ZIPF: Record<string, number> = {
  BENZENE: 2.8, ROYAL: 4.8, ROYALS: 3.7, WATER: 5.5, WAT: 3.4, SH: 3.9, SHED: 4.2,
  SWEEP: 3.9, SWEEPING: 3.6, SWEEPINGS: 1.6, IDOLATER: 1.6, CAT: 4.8, CATS: 4.3, AT: 6.9,
  HAPPY: 5.5, UNHAPPY: 4.4, DORS: 2, DOR: 2.8, PRESS: 5.2, PRESSER: 2.5, TOAST: 4.2, CRAVE: 3.5, CRAVES: 2.9, CRAVED: 2.9, CRAVER: 1.8, CRAVERS: 0,
  SEE: 5.9, SEED: 4.3, SHE: 6.1, CARE: 5.3, CAREER: 5, AXE: 3.8, AXED: 2.8, WAX: 3.8, WAXER: 1.2, BUILD: 5, REBUILD: 3.9, EVE: 4.1, EVER: 5.6, TIGE: 0, TIGER: 4.4, DINE: 3.8, DINER: 3.7, DIN: 3.5, BAKE: 3.7, BAKED: 3.9, REACT: 4.4, ACT: 4.9, ZA: 3.1, QI: 3.3,
};
const look = { isWord: (w: string) => w in ZIPF, zipf: (w: string) => ZIPF[w] ?? 0 };

console.log('--- the formula ---');
const benzene = wordsmithValue('BENZENE', look, { laid: 6 });
check(Math.round(benzene.value) === 31, `BENZENE, laid 6 of 7, is worth 31 (${benzene.value.toFixed(1)})`);
check(benzene.length === 21 && benzene.rarity === 1.5 && benzene.hard === 2, 'length 21, rare, and +2 for its Z');
const royal = wordsmithValue('ROYAL', look).value;
const royals = wordsmithValue('ROYALS', look).value;
check(royals === royal + 1, `ROYALS is ROYAL and a point for the S (${royal}, ${royals})`);
check(wordsmithValue('ROYALS', look, { extra: true }).hook === true, 'an S on a word already down is a hook');
check(wordsmithValue('ROYALS', look, { extra: true }).value === 1, 'worth 1');
check(wordsmithValue('CAT', look, { extra: true }).value === wordsmithValue('CAT', look).value, 'any other extra word counts in full');
check(rarityOf(0) === 1.5 && rarityOf(2.9) === 1.5, 'never seen counts as rare, and no rarer');
check(rarityOf(5.5) === 1 && rarityOf(4.2) === 1.15 && rarityOf(3.3) === 1.3, 'and the bands in between');
check(wordsmithValue('AT', look).value === 1, 'a two-letter word is worth 1');

console.log('\n--- stems ---');
check(stemOf('SWEEPINGS', look).stem === 'SWEEP', `SWEEPINGS comes down to SWEEP (${stemOf('SWEEPINGS', look).stem})`);
check(stemOf('WATER', look).stem === 'WATER', 'WATER is not WAT with an ER: WAT is the rarer word');
check(stemOf('SHED', look).stem === 'SHED', 'SHED is not SH with an ED');
check(stemOf('BAKED', look).stem === 'BAKE', 'BAKED is BAKE and a D, even though it is the commoner of the two');
check(stemOf('TIGER', look).stem === 'TIGER', 'TIGER is not TIGE and an R: far too much commoner');
check(stemOf('DINER', look).stem === 'DINE', 'DINER is DINE and an R, not DIN and an ER');
check(stemOf('UNHAPPY', look).stem === 'HAPPY', 'UNHAPPY is HAPPY with UN');
check(stemOf('REACT', look).stem === 'REACT', 'REACT is not ACT again: a prefix wants four letters left');
check(stemOf('IDOLATER', look).stem === 'IDOLATER', 'IDOLATER has nothing to peel');
check(stemOf('DORSER', look).stem === 'DORSER', `DORSER is a word, not DORS with an ER (${stemOf('DORSER', look).stem})`);
check(stemOf('PRESSER', look).stem === 'PRESS', 'but PRESSER is PRESS with an ER');

console.log('\n--- a D or an R on a word ending in E ---');
const crave = wordsmithValue('CRAVE', look).value;
const craves = wordsmithValue('CRAVES', look).value;
const craver = wordsmithValue('CRAVER', look);
const craved = wordsmithValue('CRAVED', look);
check(craves === crave + 1, `CRAVES: a point for the S (${crave}, ${craves})`);
check(craver.stem === 'CRAVE' && craver.soft === 4.75 && craver.value === crave + 4.75, `CRAVER: half of the 9.5 it used to add (+${craver.soft})`);
check(craved.value > craves, `CRAVED is worth more than CRAVES (${craved.value}, ${craves})`);
check(craver.value < 24.5, 'and CRAVER far less than a new word of six letters');
const hooked2 = wordsmithValue('CRAVER', look, { extra: true });
check(hooked2.hook === true && hooked2.value === 4.75, `an R hooked onto CRAVE is worth its bonus, not the whole word (${hooked2.value})`);
check(hooked2.value > wordsmithValue('CRAVES', look, { extra: true }).value, 'and still more than an S');
check(wordsmithValue('BAKED', look).soft! >= 2, 'never less than 2, to stay above the S');
check(wordsmithValue('CRAVERS', look).stem === 'CRAVE', 'CRAVERS comes all the way down to CRAVE');
const axed = wordsmithValue('AXED', look, { extra: true, onto: 'AXE' });
check(axed.hook === true && axed.value < 4 && axed.value >= 2, `a D hooked onto AXE is worth its bonus too (${axed.value})`);
check(wordsmithValue('AXED', look).stem === 'AXED', 'but AXED laid as a word of your own stays whole');
check(wordsmithValue('EVER', look, { extra: true, onto: 'EVE' }).changed === true, 'and EVER is not EVE with an R: far too much commoner');
check(wordsmithValue('SEED', look, { onto: 'SEE', laid: 1 }).changed === true, 'SEED is another word, not a tense of SEE');
check(wordsmithValue('SHED', look, { onto: 'SHE', laid: 1 }).changed === true, 'and so is SHED of SHE');
check(wordsmithValue('CAREER', look, { onto: 'CARE', laid: 2 }).changed === true, 'and CAREER of CARE');

console.log('\n--- what the play did to the word already down ---');
const onCrave = (w: string) => wordsmithValue(w, look, { onto: 'CRAVE', laid: 1 });
check(onCrave('CRAVES').value === 1, `CRAVE to CRAVES, as a main word: 1 (${onCrave('CRAVES').value})`);
check(onCrave('CRAVER').value === 4.75 && onCrave('CRAVED').value === 4.75, 'CRAVER and CRAVED: only their bonus');
const waxer = wordsmithValue('WAXER', look, { onto: 'AXE', laid: 2 });
check(waxer.changed === true && waxer.stem === 'WAXER' && waxer.built === 1, 'AXE to WAXER changed the word: it counts whole');
check(waxer.value === 10 * 1.5 + 2, `worth ${waxer.value}, not WAX and an ER`);
check(waxer.value > wordsmithValue('WAXER', look, { laid: 5 }).value, 'and more than WAXER laid from nothing');
check(wordsmithValue('AXED', look, { onto: 'AXE', laid: 1 }).value < 4, 'AXE to AXED is a little, as a main word too');
check(wordsmithValue('EVER', look, { onto: 'EVE', laid: 1 }).changed === true, 'EVE to EVER is a different word');
check(wordsmithValue('REBUILD', look, { onto: 'BUILD', laid: 2 }).value === 2, 'BUILD to REBUILD: two easy letters');

console.log('\n--- in the scorer ---');
const place = (word: string, row: number, col: number): Placement[] =>
  [...word].map((letter, i) => ({ row, col: col + i, letter, blank: false }));
const dict = look.isWord;
const smith = { wordsmith: { zipf: look.zipf } };

// The opening play crosses the centre star, a double word square.
const opening = checkMove(emptyBoard(), place('BENZENE', 7, 4), dict, smith);
check(opening.ok && opening.words[0]!.smith?.laid === 7, 'every tile laid');
check(opening.ok && opening.words[0]!.score === 34 && opening.words[0]!.multiplier === 1, `BENZENE on the star: 33.5, not doubled (${opening.ok ? opening.words[0]!.score : opening.error})`);
check(opening.ok && opening.squarePoints?.points === 3, 'the star is 3 points instead');
check(opening.ok && opening.bingo === WORDSMITH_BINGO && opening.score === 34 + 3 + 15, `and 15 for all seven tiles (${opening.ok ? opening.score : ''})`);

const classic = checkMove(emptyBoard(), place('CAT', 7, 6), dict);
const smithCat = checkMove(emptyBoard(), place('CAT', 7, 6), dict, smith);
check(classic.ok && classic.score === 10 && !classic.words[0]!.smith, 'a classic game scores the letters as ever');
check(smithCat.ok && smithCat.score === 3 + 3, `a Wordsmith CAT on the star: 3 for the word, 3 for the star (${smithCat.ok ? smithCat.score : ''})`);

// An S on the end of CAT, already down, making CATS with AT across it: CATS is the main
// word, the player laid one of its four tiles.
const board = emptyBoard();
[...'CAT'].forEach((letter, i) => (board[idx(7, 6 + i)] = { letter, blank: false }));
const hooked = checkMove(board, [{ row: 7, col: 9, letter: 'S', blank: false }], dict, smith);
const cats = hooked.ok ? hooked.words.find((w) => w.word === 'CATS') : undefined;
check(cats?.smith?.onto === 'CAT' && cats.smith.hook === true && cats.score === 1, `CATS on a CAT already down is worth 1 (${JSON.stringify(cats?.smith)})`);
const front = checkMove(board, [{ row: 7, col: 5, letter: 'S', blank: false }], (w) => w === 'SCAT' || look.isWord(w), smith);
const scat = front.ok ? front.words.find((w) => w.word === 'SCAT') : undefined;
check(scat?.smith?.changed === true && (scat.score ?? 0) > 5, `SCAT from CAT is a different word, and counts whole (${scat?.score})`);

console.log('\n--- opening up the board ---');
const lone = (r: number, c: number) => r === 7 && c === 7;
check(openingsOf(lone) === 4, `one tile in the middle has four openings (${openingsOf(lone)})`);
const corner = (r: number, c: number) => r === 0 && c === 0;
check(openingsOf(corner) === 2, 'one in the corner has two');
// A square hemmed in on both lines is not an opening: room for no word through it.
const hemmed = (r: number, c: number) => (r === 0 && (c === 0 || c === 2)) || (r === 1 && c === 1);
check(openingsOf(hemmed) < 5, `a square with no room is not counted (${openingsOf(hemmed)} openings)`);
check(openingBonus(0, 9, 4, true) === null, 'the first play of a game gets no opening bonus');
check(openingBonus(10, 19, 5, false)!.bonus === 4, 'five tiles opening nine: about 5 is usual, +4');
check(openingBonus(10, 6, 3, false)!.bonus === 0, 'closing the board costs nothing; it just earns nothing');
check(openingBonus(0, 40, 7, false)!.bonus === OPENING_CAP, `and the bonus stops at ${OPENING_CAP}`);

// TOAST down from the T of CAT, into the empty bottom half of the board.
const down = emptyBoard();
[...'CAT'].forEach((letter, i) => (down[idx(7, 6 + i)] = { letter, blank: false }));
const toast = checkMove(down, [...'OAST'].map((letter, i) => ({ row: 8 + i, col: 8, letter, blank: false })), dict, smith);
check(toast.ok && (toast.opening?.bonus ?? 0) >= 1, `a word sent out into open space earns a bonus (${toast.ok ? JSON.stringify(toast.opening) : toast.error})`);
check(toast.ok && toast.score === toast.words.reduce((n, w) => n + w.score, 0) + (toast.opening?.bonus ?? 0) + (toast.squarePoints?.points ?? 0), 'which is in the total, with the double letter square its O landed on');
const classicToast = checkMove(down, [...'OAST'].map((letter, i) => ({ row: 8 + i, col: 8, letter, blank: false })), dict);
check(classicToast.ok && !classicToast.opening && !classicToast.squarePoints, 'a classic game has neither the opening bonus nor flat square points');

console.log('\n--- letter squares ---');
// BENZENE from column 1 crosses the double letter square at column 3 and the star at 7.
const onDouble = checkMove(emptyBoard(), place('BENZENE', 7, 1), dict, smith);
check(onDouble.ok && onDouble.squarePoints?.points === 4 && onDouble.squarePoints.squares.sort().join() === '*,d', 'a double letter square +1, and the star +3');
check(onDouble.ok && onDouble.score === 34 + 4 + 15, `on top of the word and the seven tiles (${onDouble.ok ? onDouble.score : ''})`);
const triple = [...PREMIUMS];
triple[idx(7, 8)] = 'T';
const onTriple = checkMove(emptyBoard(), place('CAT', 7, 6), dict, { ...smith, premiums: triple });
check(onTriple.ok && onTriple.score === 3 + 3 + 5, `a triple word square is 5 points, not three times the word (${onTriple.ok ? onTriple.score : ''})`);
const halfBoard = [...PREMIUMS];
halfBoard[idx(7, 8)] = 'h';
const onHalf = checkMove(emptyBoard(), place('CAT', 7, 6), dict, { ...smith, premiums: halfBoard });
check(onHalf.ok && onHalf.squarePoints?.points === 3 - 1 && onHalf.score === 3 + 3 - 1, `a half-letter square costs a point (${onHalf.ok ? onHalf.score : ''})`);

console.log('\n--- charms ---');
const graded = (id: string, word: string, isWord?: (w: string) => boolean) => SMITH_CHARMS[id]!.judge(word, isWord)[0];
const table: [string, string, number][] = [
  ['echo', 'COFFEE', 2], ['echo', 'LETTER', 1], ['echo', 'CAT', -1],
  ['serpent', 'PLANET', 2], ['serpent', 'CAT', 1], ['serpent', 'APPLE', -1], ['serpent', 'LETTER', -2],
  ['mute', 'STORM', 2], ['mute', 'CAT', 1], ['mute', 'CRANE', -1], ['mute', 'LETTER', -2],
  ['thorn', 'LENGTHS', 2], ['thorn', 'STRONG', 1], ['thorn', 'BOOKS', 0], ['thorn', 'CAT', -1],
  ['bookend', 'TILT', 2], ['bookend', 'CAT', -1],
  ['mirror', 'LEVEL', 3], ['mirror', 'CAT', -1],
];
for (const [id, word, want] of table) check(graded(id, word) === want, `${id} on ${word}: ${want} (${graded(id, word)})`);
const known = (w: string) => ['CAT', 'DOG', 'GOD', 'STOP'].includes(w);
check(graded('retrograde', 'TAC', known) === 2 && graded('retrograde', 'DOG', known) === 0 && graded('retrograde', 'CAT', known) === -1, 'retrograde: backwards +2, both ways 0, forwards -1');
for (const [id, charm] of Object.entries(SMITH_CHARMS)) {
  // CLAUDE.md: everything dealt must be able to cost points.
  check(charm.ladder.some(([p]) => p < 0) && charm.ladder.some(([p]) => p > 0), `${id} can pay and can cost`);
  check((TILE_CHARMS as Record<string, unknown>)[id] !== undefined, `${id} is a real charm`);
}
const charmedCat = [...place('CAT', 7, 6)];
charmedCat[0] = { ...charmedCat[0]!, charm: 'echo' };
const smithEcho = checkMove(emptyBoard(), charmedCat, dict, smith);
check(smithEcho.ok && smithEcho.flats[0]?.amount === -1 && smithEcho.score === 3 + 3 - 1, `an Echo in CAT costs a point in Wordsmith (${smithEcho.ok ? smithEcho.score : ''})`);
const classicEcho = checkMove(emptyBoard(), charmedCat, dict);
check(classicEcho.ok && classicEcho.flats[0]?.amount === -6, 'and still -6 in a classic game');
const tac: Placement[] = place('TAC', 7, 6);
tac[0] = { ...tac[0]!, charm: 'retrograde' };
const smithTac = checkMove(emptyBoard(), tac, (w) => w === 'CAT', smith);
check(smithTac.ok && smithTac.words[0]!.smith?.stem === 'CAT' && smithTac.words[0]!.score === 3, `TAC is scored as CAT, not as a very rare word (${smithTac.ok ? smithTac.words[0]!.score : smithTac.error})`);
check(smithTac.ok && smithTac.flats[0]?.amount === 2, 'and its Retrograde pays +2');

console.log(failed === 0 ? '\nall wordsmith checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
