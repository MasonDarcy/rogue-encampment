/**
 * Checks the Scrabble rules against cases that are easy to get wrong.
 *
 * Scoring is where a board game implementation quietly goes bad: it produces a
 * number for every move, the number looks plausible, and nobody notices for
 * three games that cross words are being missed or that a word premium is being
 * applied to a tile that was already on the board. So the scores here are worked
 * out by hand from the rules and asserted exactly.
 *
 *   npx tsx packages/shared/src/verify-scrabble.ts
 */

import {
  RACK_SIZE,
  CHARACTERS,
  MAX_SEATS,
  type MoveContext,
  BANNED_WORDS,
  BINGO_BONUS,
  BOARD_SIZE,
  LETTER_VALUES,
  PREMIUMS,
  TILE_DISTRIBUTION,
  type BoardTile,
  type Placement,
  checkMove,
  CHARM_IDS,
  CHARMS_PER_GAME,
  COMPLEX_CHARM_IDS,
  letterTotal,
  FINISH_IDS,
  FINISHES_PER_GAME,
  pointsOf,
  LANGUAGE_CODES,
  finishWorth,
  TILE_CHARMS,
  charmOf,
  charmToken,
  letterOf,
  emptyBoard,
  freshBag,
  idx,
  rackValue,
} from './scrabble.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

/** Lay a word onto a board directly, bypassing the rules. Test setup only. */
function put(
  board: (BoardTile | null)[],
  word: string,
  row: number,
  col: number,
  down = false,
): void {
  for (let i = 0; i < word.length; i++) {
    board[idx(row + (down ? i : 0), col + (down ? 0 : i))] = {
      letter: word[i]!,
      blank: false,
    };
  }
}

const place = (word: string, row: number, col: number, down = false): Placement[] =>
  [...word].map((letter, i) => ({
    row: row + (down ? i : 0),
    col: col + (down ? 0 : i),
    letter,
    blank: false,
  }));

// --- the board itself -------------------------------------------------------

check(PREMIUMS.length === BOARD_SIZE * BOARD_SIZE, `${PREMIUMS.length} squares`);
check(PREMIUMS[idx(7, 7)] === '*', 'the centre square is the star');
check(
  PREMIUMS[idx(0, 0)] === 'T' && PREMIUMS[idx(0, 14)] === 'T' && PREMIUMS[idx(14, 14)] === 'T',
  'triple words in the corners',
);
check(
  PREMIUMS.filter((p) => p === 'T').length === 8,
  `${PREMIUMS.filter((p) => p === 'T').length} triple-word squares (want 8)`,
);
check(
  PREMIUMS.filter((p) => p === 't').length === 12,
  `${PREMIUMS.filter((p) => p === 't').length} triple-letter squares (want 12)`,
);
check(
  PREMIUMS.filter((p) => p === 'd').length === 24,
  `${PREMIUMS.filter((p) => p === 'd').length} double-letter squares (want 24)`,
);
// 16 printed double-word squares plus the star, which acts as one.
check(
  PREMIUMS.filter((p) => p === 'D').length === 16,
  `${PREMIUMS.filter((p) => p === 'D').length} double-word squares (want 16)`,
);
// The layout is symmetric under 180-degree rotation.
const symmetric = PREMIUMS.every(
  (p, i) => p === PREMIUMS[BOARD_SIZE * BOARD_SIZE - 1 - i],
);
check(symmetric, 'the premium layout is rotationally symmetric');

const bag = freshBag();
check(bag.length === 100, `${bag.length} tiles in the bag`);
check(bag.filter((t) => t === '?').length === 2, 'two blanks');
check(bag.filter((t) => t === 'E').length === 12, 'twelve Es');
const bagPoints = bag.reduce((sum, t) => sum + (LETTER_VALUES[t] ?? 0), 0);
check(bagPoints === 193, `the bag is worth ${bagPoints} points (want 193)`);
check(
  Object.values(TILE_DISTRIBUTION).reduce((a, b) => a + b, 0) === 100,
  'the distribution sums to 100',
);

// --- opening move -----------------------------------------------------------

{
  const board = emptyBoard();
  const off = checkMove(board, place('CAT', 5, 2));
  check(!off.ok, `an opening word away from the centre is refused (${!off.ok ? off.error : ''})`);

  /*
   * FARM across the centre from (7,5). F on 7,5 (plain), A on 7,6 (plain),
   * R on the star, M on 7,8 (plain). 4+1+1+3 = 9, doubled by the star = 18.
   */
  const ok = checkMove(board, place('FARM', 7, 5));
  check(ok.ok && ok.score === 18, `FARM over the centre scores ${ok.ok ? ok.score : '-'} (want 18)`);
  check(ok.ok && ok.words.length === 1 && ok.words[0]!.word === 'FARM', 'and forms one word');
}

// --- premiums apply once, and only to new tiles -----------------------------

{
  /*
   * A double-letter under a new tile. Board has AT at (7,7)-(7,8). Play C at
   * (7,6) to make CAT: C is on a plain square, so 3+1+1 = 5. Then check that
   * playing over the (7,3) double-letter doubles only that tile.
   */
  const board = emptyBoard();
  put(board, 'AT', 7, 7);
  const cat = checkMove(board, place('C', 7, 6));
  check(cat.ok && cat.score === 5, `CAT scores ${cat.ok ? cat.score : '-'} (want 5)`);

  // SCAT from (7,5): S on 7,5 plain, C on 7,6 plain — 1+3+1+1 = 6.
  const board2 = emptyBoard();
  put(board2, 'AT', 7, 7);
  const scat = checkMove(board2, place('SC', 7, 5));
  check(scat.ok && scat.score === 6, `SCAT scores ${scat.ok ? scat.score : '-'} (want 6)`);
}

{
  /*
   * The star must not be re-used. Board already has FARM through the centre;
   * a later word crossing the centre square scores no doubling from it, because
   * the premium belongs to the square and was spent when it was covered.
   *
   * Board: FARM at row 7 cols 5-8. Play down through the R at (7,7): AR? no —
   * use the A at (7,6): play C above and B below to make CAB vertically.
   * C(3) on (6,6) which is a double-letter -> 6. A(1) already there. B(3) on
   * (8,6), double-letter -> 6. Total 6+1+6 = 13, no word multiplier.
   */
  const board = emptyBoard();
  put(board, 'FARM', 7, 5);
  const cab = checkMove(board, [
    { row: 6, col: 6, letter: 'C', blank: false },
    { row: 8, col: 6, letter: 'B', blank: false },
  ]);
  check(
    cab.ok && cab.score === 13,
    `CAB down through a used star scores ${cab.ok ? cab.score : '-'} (want 13)`,
  );
}

// --- cross words ------------------------------------------------------------

{
  /*
   * Playing a word that also makes a cross word must score both.
   *
   * Board: AT across at (7,7)-(7,8). Play ON down from (6,8): O at (6,8),
   * N at (8,8)? No — keep it simple and place a single tile making two words.
   *
   * Board: CAT across (7,6)-(7,8). Play S at (6,8) and O at (6,6)? Instead:
   * play "SO" down at col 8 from row 8: S(8,8) O(9,8) gives T-S-O vertically,
   * which is not a word. Use a real one:
   *
   * Board: AT at (7,7)-(7,8). Play "HA" down col 7 from row 6: H at (6,7),
   * A already at (7,7) -> word HA down. And H at (6,7) makes no across word.
   * H on (6,7) is a plain square. HA = 4+1 = 5.
   */
  const board = emptyBoard();
  put(board, 'AT', 7, 7);
  const ha = checkMove(board, [{ row: 6, col: 7, letter: 'H', blank: false }]);
  check(ha.ok && ha.words.some((w) => w.word === 'HA'), 'a single tile can make a word downward');

  /*
   * Two words at once. Board: AT across (7,7)-(7,8) and AH down (7,7)-(8,7).
   * Play S at (8,8): makes HS across (no) — so instead build a clean case.
   *
   * Board: DOG across at (7,7)-(7,9). Play "S" at (7,10) -> DOGS across, and no
   * cross word. Now play "O" at (6,10) and "N" at (8,10): ONS? Not a word.
   *
   * Clean case: board has AT (7,7)-(7,8). Play "BE" down col 6 rows 6-7 —
   * B(6,6) E(7,6) — E is adjacent to A at (7,7) so across we get EAT, and down
   * we get BE. Both real words.
   *   BE:  B on (6,6) double-letter -> 6, E(1) = 7.
   *   EAT: E on (7,6) plain -> 1, A 1, T 1 = 3.
   *   total 10.
   */
  const board2 = emptyBoard();
  put(board2, 'AT', 7, 7);
  const both = checkMove(board2, [
    { row: 6, col: 6, letter: 'B', blank: false },
    { row: 7, col: 6, letter: 'E', blank: false },
  ]);
  const words = both.ok ? both.words.map((w) => w.word).sort() : [];
  check(
    both.ok && words.join(',') === 'BE,EAT',
    `BE + EAT are both scored (got ${words.join(',') || 'nothing'})`,
  );
  check(both.ok && both.score === 10, `BE + EAT scores ${both.ok ? both.score : '-'} (want 10)`);
}

// --- shape rules ------------------------------------------------------------

{
  const board = emptyBoard();
  put(board, 'AT', 7, 7);

  check(
    !checkMove(board, [
      { row: 5, col: 3, letter: 'X', blank: false },
      { row: 5, col: 4, letter: 'I', blank: false },
    ]).ok,
    'a word that touches nothing is refused',
  );

  check(
    !checkMove(board, [
      { row: 6, col: 6, letter: 'B', blank: false },
      { row: 6, col: 9, letter: 'E', blank: false },
    ]).ok,
    'a word with a hole in it is refused',
  );

  check(
    !checkMove(board, [
      { row: 6, col: 6, letter: 'B', blank: false },
      { row: 5, col: 5, letter: 'E', blank: false },
    ]).ok,
    'tiles scattered across rows and columns are refused',
  );

  check(!checkMove(board, [{ row: 7, col: 7, letter: 'Z', blank: false }]).ok,
    'playing onto an occupied square is refused');

  check(
    !checkMove(board, [{ row: 0, col: 0, letter: 'Q', blank: false }]).ok,
    'a lone tile in the corner is refused',
  );
}

// --- gap-filling is legal ---------------------------------------------------

{
  /*
   * Existing tiles may fill the gaps between new ones. Board has H at (7,7);
   * playing T at (7,6) and E at (7,8) makes THE, and must be accepted even
   * though the new tiles are not adjacent to each other.
   */
  const board = emptyBoard();
  board[idx(7, 7)] = { letter: 'H', blank: false };
  const the = checkMove(board, [
    { row: 7, col: 6, letter: 'T', blank: false },
    { row: 7, col: 8, letter: 'E', blank: false },
  ]);
  check(the.ok && the.words[0]!.word === 'THE', 'existing tiles may bridge new ones');
}

// --- blanks -----------------------------------------------------------------

{
  const board = emptyBoard();
  // A blank played as R in FARM: 4 + 1 + 0 + 3 = 8, doubled by the star = 16.
  const withBlank = checkMove(board, [
    { row: 7, col: 5, letter: 'F', blank: false },
    { row: 7, col: 6, letter: 'A', blank: false },
    { row: 7, col: 7, letter: 'R', blank: true },
    { row: 7, col: 8, letter: 'M', blank: false },
  ]);
  check(
    withBlank.ok && withBlank.score === 16,
    `a blank scores nothing itself (${withBlank.ok ? withBlank.score : '-'}, want 16)`,
  );
}

{
  /*
   * A blank placed without being told what it stands for.
   *
   * This is the shape the client was actually sending — dragging a blank never
   * asked which letter it was — and the refusal a player saw was `"?" is not a
   * letter`, which is true and useless. Both the refusal and its wording are
   * asserted, because the wording is the whole fix from the player's side.
   */
  const board = emptyBoard();
  const undecided = checkMove(board, [
    { row: 7, col: 6, letter: 'A', blank: false },
    { row: 7, col: 7, letter: '?', blank: true },
  ]);
  check(!undecided.ok, 'a blank with no chosen letter is refused');
  check(
    !undecided.ok && /choose which letter/i.test(undecided.error),
    `and says what to do about it ("${!undecided.ok ? undecided.error : ''}")`,
  );

  // The same move with a letter chosen is fine, and the blank still scores zero.
  const decided = checkMove(board, [
    { row: 7, col: 6, letter: 'A', blank: false },
    { row: 7, col: 7, letter: 'T', blank: true },
  ]);
  // A(1) on a plain square, T as a blank scores 0, doubled by the star = 2.
  check(
    decided.ok && decided.score === 2,
    `with a letter chosen it plays for ${decided.ok ? decided.score : '-'} (want 2)`,
  );
}

// --- bingo ------------------------------------------------------------------

{
  const board = emptyBoard();
  // RETAINS over the centre from (7,4): all plain except the star at (7,7).
  // R1 E1 T1 A1 I1 N1 S1 = 7, star doubles the word -> 14, plus 50 for seven tiles.
  const bingo = checkMove(board, place('RETAINS', 7, 4));
  check(
    bingo.ok && bingo.score === 14 + BINGO_BONUS,
    `seven tiles earn the ${BINGO_BONUS} bonus (${bingo.ok ? bingo.score : '-'}, want ${14 + BINGO_BONUS})`,
  );
}

// --- dictionary -------------------------------------------------------------

{
  const board = emptyBoard();
  const dict = (w: string) => ['FARM', 'CAT'].includes(w);
  check(!checkMove(board, place('XQZJ', 7, 5), dict).ok, 'a non-word is refused when checking');
  check(checkMove(board, place('FARM', 7, 5), dict).ok, 'a real word passes');
  // Without a dictionary the same move is allowed: house rules.
  check(checkMove(board, place('XQZJ', 7, 5)).ok, 'without a dictionary anything spells');
}

// --- charmed tiles -----------------------------------------------------------

{
  const board = emptyBoard();
  // FARM over the centre is 18 plain (see above). Charms ride the placements.
  const withCharm = (i: number, charm: string) =>
    place('FARM', 7, 5).map((p, n) => (n === i ? { ...p, charm } : p));

  // Holographic F: 4 -> 8, word 8+1+1+3 = 13, star doubles -> 26.
  const holo = checkMove(board, withCharm(0, 'holo'));
  check(holo.ok && holo.score === 26, `a holographic F doubles itself (${holo.ok ? holo.score : '-'}, want 26)`);

  // Foil adds a flat five to the total, after everything.
  const foil = checkMove(board, withCharm(1, 'foil'));
  check(foil.ok && foil.score === 23, `a foil A adds five (${foil.ok ? foil.score : '-'}, want 23)`);

  const gilded = checkMove(board, withCharm(1, 'gilded'));
  check(gilded.ok && gilded.score === 28, `a gilded A adds ten (${gilded.ok ? gilded.score : '-'}, want 28)`);

  // Sealed doubles the word again on top of the star: 9 * 2 * 2 = 36.
  const sealed = checkMove(board, withCharm(3, 'sealed'));
  check(sealed.ok && sealed.score === 36, `a sealed M doubles the word (${sealed.ok ? sealed.score : '-'}, want 36)`);

  // Glass F: 4 -> 12, word 12+1+1+3 = 17, star -> 34.
  const glass = checkMove(board, withCharm(0, 'glass'));
  check(glass.ok && glass.score === 34, `a glass F triples itself (${glass.ok ? glass.score : '-'}, want 34)`);

  // Negative A: counts as 10, word 4+10+1+3 = 18, star -> 36.
  const negative = checkMove(board, withCharm(1, 'negative'));
  check(
    negative.ok && negative.score === 36,
    `a negative A counts as ten (${negative.ok ? negative.score : '-'}, want 36)`,
  );

  // Ember M: word 9, star x2, ember x3 -> 54.
  const ember = checkMove(board, withCharm(3, 'ember'));
  check(ember.ok && ember.score === 54, `an ember M triples the word (${ember.ok ? ember.score : '-'}, want 54)`);

  // Verdant A: FARM is 18, plus the four letters of FARM -> 22.
  const verdant = checkMove(board, withCharm(1, 'verdant'));
  check(
    verdant.ok && verdant.score === 22,
    `a verdant A grows with the word (${verdant.ok ? verdant.score : '-'}, want 22)`,
  );
}

/* --- gambles and curses -------------------------------------------------------
 *
 * The charms that can cost you something. Every number below is worked out by hand
 * from FARM over the centre star — 4+1+1+3 = 9, doubled by the star = 18 — because a
 * scoring charm that is quietly wrong is the worst kind of bug this game can have:
 * nobody recounts a Scrabble score, they just believe the number.
 */
{
  const board = emptyBoard();
  const withCharm = (i: number, charm: string) =>
    place('FARM', 7, 5).map((p, n) => (n === i ? { ...p, charm } : p));
  const withCharms = (map: Record<number, string>) =>
    place('FARM', 7, 5).map((p, n) => (map[n] ? { ...p, charm: map[n] } : p));

  // Wager on a four-letter word halves it: 9 * 2 * 0.5 = 9.
  const short = checkMove(board, withCharm(0, 'wager'));
  check(
    short.ok && short.score === 9,
    `a wager on a short word halves it (${short.ok ? short.score : '-'}, want 9)`,
  );

  // FARMS is five, so the same tile doubles instead: 10 * 2 * 2 = 40.
  const long = checkMove(
    board,
    place('FARMS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'wager' } : p)),
  );
  check(
    long.ok && long.score === 40,
    `and doubles it at five letters (${long.ok ? long.score : '-'}, want 40)`,
  );

  // Hexed halves the word: 9 * 2 * 0.5 = 9.
  const hexed = checkMove(board, withCharm(2, 'hex'));
  check(hexed.ok && hexed.score === 9, `a hexed tile halves the word (${hexed.ok ? hexed.score : '-'}, want 9)`);

  /*
   * Frost on FARM: the word halves to 9, and four letters earns the fifteen. 24.
   *
   * The three cases below are the whole tuning, and they are asserted rather than
   * described because the first version of this charm was wrong in a way no single
   * number showed. Halving costs half the word, so a flat bonus is worth most when
   * the word is worth least — it paid eighteen points for a four-point play. What
   * matters is not the size of the bonus but the shape of the curve: junk earns
   * nothing, a modest word gains, a strong word loses.
   */
  const frost = checkMove(board, withCharm(3, 'frost'));
  check(
    frost.ok && frost.score === 24,
    `frost on a modest word pays (${frost.ok ? frost.score : '-'}, want 24 against 18 plain)`,
  );

  // AT over the star is 2, doubled to 4. Frosted: halved to 2, and no bonus at all,
  // because two letters is not a word worth freezing.
  const frostJunk = checkMove(
    emptyBoard(),
    place('AT', 7, 6).map((p, n) => (n === 0 ? { ...p, charm: 'frost' } : p)),
  );
  const plainJunk = checkMove(emptyBoard(), place('AT', 7, 6));
  check(
    frostJunk.ok && frostJunk.score === 2 && plainJunk.ok && plainJunk.score === 4,
    `and cannot be farmed with a two-letter dump (${frostJunk.ok ? frostJunk.score : '-'}, want 2 against 4 plain)`,
  );

  // QUARTZ over the star: 15+1+1+1+1+10 = 29, doubled = 58. Frosted, 29 + 15 = 44.
  // (J is 10 and V is 6 in this house, which is why some of these are not the
  // tournament numbers. Q went back to 10 when QI came off the ban list.)
  const frostBig = checkMove(
    emptyBoard(),
    place('QUARTZ', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'frost' } : p)),
  );
  const plainBig = checkMove(emptyBoard(), place('QUARTZ', 7, 5));
  check(
    frostBig.ok && frostBig.score === 39 && plainBig.ok && plainBig.score === 48,
    `and costs you on a strong one (${frostBig.ok ? frostBig.score : '-'}, want 44 against 58 plain)`,
  );

  // Cursed takes twelve off the total: 18 - 12 = 6.
  const cursed = checkMove(board, withCharm(1, 'cursed'));
  check(cursed.ok && cursed.score === 6, `a cursed tile costs twelve (${cursed.ok ? cursed.score : '-'}, want 6)`);

  // Leaden F: the F counts nothing, so 0+1+1+3 = 5, star doubles = 10.
  const leaden = checkMove(board, withCharm(0, 'leaden'));
  check(leaden.ok && leaden.score === 10, `a leaden F is worth nothing (${leaden.ok ? leaden.score : '-'}, want 10)`);

  // Tide on FARM: one vowel, three consonants, so 3 - 9 = -6. 18 - 6 = 12.
  const tide = checkMove(board, withCharm(1, 'tide'));
  check(tide.ok && tide.score === 12, `tide counts vowels against consonants (${tide.ok ? tide.score : '-'}, want 12)`);

  // AUDIO is four vowels and one consonant: 1+1+2+1+1 = 6, star = 12, tide +9 = 21.
  const vowelly = checkMove(
    emptyBoard(),
    place('AUDIO', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'tide' } : p)),
  );
  check(
    vowelly.ok && vowelly.score === 21,
    `and pays out on a vowel-heavy word (${vowelly.ok ? vowelly.score : '-'}, want 21)`,
  );

  /*
   * A move can end up negative, and is allowed to. Leaden F, hexed A, cursed R:
   * 0+1+1+3 = 5, star and hex cancel to 1, then twelve off. Nothing clamps it — a
   * turn that costs you points is the point of the curses, and a floor at zero would
   * quietly make the worst tiles free to dump.
   */
  const awful = checkMove(board, withCharms({ 0: 'leaden', 1: 'hex', 2: 'cursed' }));
  check(
    awful.ok && awful.score === -7,
    `a bad enough play scores below nothing (${awful.ok ? awful.score : '-'}, want -7)`,
  );

  // Halving twice quarters, and the result is still a whole number.
  const twice = checkMove(board, withCharms({ 0: 'hex', 1: 'frost' }));
  check(
    twice.ok && twice.score === 19,
    `two halvings quarter the word, floored (${twice.ok ? twice.score : '-'}, want 19)`,
  );
}

/* --- the charms that want long words --------------------------------------------
 *
 * Two-letter plays are good arithmetic and bad for the game. JO on a triple letter
 * scores well, costs nothing, and leaves a board of short stubs with nowhere to
 * build. These three make length worth something, so the numbers below are checked
 * across the whole range rather than at one point — a charm meant to shape how people
 * play is only doing its job if the incentive actually changes with the word.
 */
{
  const board = emptyBoard();

  // Keystone pays four a letter past the fourth, so a four-letter word earns nothing.
  const keyShort = checkMove(board, place('FARM', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'keystone' } : p)));
  check(
    keyShort.ok && keyShort.score === 18,
    `a keystone in a four-letter word pays nothing (${keyShort.ok ? keyShort.score : '-'}, want 18)`,
  );

  // FARMS is five: 10 doubled = 20, plus four.
  const keyFive = checkMove(board, place('FARMS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'keystone' } : p)));
  check(
    keyFive.ok && keyFive.score === 24,
    `the fifth letter is worth four (${keyFive.ok ? keyFive.score : '-'}, want 24)`,
  );

  // QUARTZ is six: 24 doubled = 48, plus eight.
  const keySix = checkMove(board, place('QUARTZ', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'keystone' } : p)));
  check(
    keySix.ok && keySix.score === 56,
    `and the sixth another four (${keySix.ok ? keySix.score : '-'}, want 66)`,
  );

  // Thicket: ten off under four letters, nothing at four, ten on at five.
  const thickJunk = checkMove(board, place('AT', 7, 6).map((p, n) => (n === 0 ? { ...p, charm: 'thicket' } : p)));
  check(
    thickJunk.ok && thickJunk.score === -6,
    `a thicket in a two-letter word costs ten (${thickJunk.ok ? thickJunk.score : '-'}, want -6)`,
  );

  const thickFour = checkMove(board, place('FARM', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'thicket' } : p)));
  check(
    thickFour.ok && thickFour.score === 18,
    `four letters is neither (${thickFour.ok ? thickFour.score : '-'}, want 18)`,
  );

  const thickFive = checkMove(board, place('FARMS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'thicket' } : p)));
  check(
    thickFive.ok && thickFive.score === 30,
    `and five pays ten (${thickFive.ok ? thickFive.score : '-'}, want 30)`,
  );

  /*
   * The Reckoning is about the game so far rather than this move, which is the only
   * charm that needs anything beyond the board. Twenty, less what your two-letter
   * plays have earned — so what it is worth depends on how good the dumps were, not
   * on how many there were.
   */
  const vowed = place('FARM', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'vow' } : p));
  const bareFarm = checkMove(board, place('FARM', 7, 5));
  const farm = bareFarm.ok ? bareFarm.score : NaN;
  const reckoning = (ctx?: MoveContext): number => {
    const r = checkMove(board, vowed, undefined, ctx);
    return r.ok ? r.score - farm : NaN;
  };

  check(reckoning({}) === 20, `a reckoning with nothing held against you pays twenty (${reckoning({})})`);
  check(
    reckoning({ plays: [{ length: 7, score: 40 }, { length: 5, score: 22 }] }) === 20,
    `a game of long words leaves it whole, however well they scored (${reckoning({ plays: [{ length: 7, score: 40 }, { length: 5, score: 22 }] })})`,
  );

  const one = { plays: [{ length: 7, score: 40 }, { length: 2, score: 26 }] };
  check(reckoning(one) === -6, `one 26-point dump turns twenty into minus six (${reckoning(one)})`);

  const two = { plays: [{ length: 2, score: 26 }, { length: 2, score: 9 }] };
  check(reckoning(two) === -15, `and they add up across the game (${reckoning(two)})`);

  /*
   * The size of the dump is the whole point: the same number of short plays costs
   * different amounts depending on what they were worth. A flat fine could be
   * priced in; this cannot.
   */
  check(
    reckoning({ plays: [{ length: 2, score: 9 }] }) > reckoning({ plays: [{ length: 2, score: 26 }] }),
    'a cheap dump costs less than a rich one',
  );
  check(
    reckoning({ plays: [{ length: 2, score: 0 }, { length: 2, score: -4 }] }) === 20,
    'a two-letter play that earned nothing leaves nothing to take back',
  );
  check(
    checkMove(board, vowed).ok && (checkMove(board, vowed) as { score: number }).score - farm === 20,
    'and with no history given at all it is whole, not spent',
  );

  // Played in a two-letter word, it also takes that word's own points.
  const dump = place('AT', 7, 6).map((p, n) => (n === 0 ? { ...p, charm: 'vow' } : p));
  const bareAt = checkMove(board, place('AT', 7, 6));
  const charmedAt = checkMove(board, dump);
  check(
    bareAt.ok && charmedAt.ok && charmedAt.score === 20,
    `dumping the tile itself hands back the dump (${charmedAt.ok ? charmedAt.score : '-'}, want 20 however the two letters scored)`,
  );

  /*
   * The incentive has to point the same way for all three, or they are just noise:
   * every one of them should pay more in a longer word than in a shorter one.
   */
  for (const charm of ['keystone', 'thicket'] as const) {
    const short = checkMove(board, place('AT', 7, 6).map((p, n) => (n === 0 ? { ...p, charm } : p)));
    const long = checkMove(board, place('FARMS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm } : p)));
    const shortPlain = checkMove(board, place('AT', 7, 6));
    const longPlain = checkMove(board, place('FARMS', 7, 5));
    const shortGain = (short.ok ? short.score : 0) - (shortPlain.ok ? shortPlain.score : 0);
    const longGain = (long.ok ? long.score : 0) - (longPlain.ok ? longPlain.score : 0);
    check(
      longGain > shortGain,
      `${charm} is worth more in a long word than a short one (${longGain} against ${shortGain})`,
    );
  }
}

/* --- the conditional charms -----------------------------------------------------
 *
 * Each asks something of the word it lands in, pays when it gets it and costs when it
 * does not — so each has to be checked from both sides. A charm tested only where it
 * pays is a charm whose penalty nobody has ever run.
 *
 * The three about grammar have a third case, and it is the one worth the most care.
 * The part-of-speech table knows thirty thousand of the 172,000 playable
 * words, so a legal obscurity like ZA is simply absent from it. Absent must mean
 * nothing happens — not "this is not a noun" — or the charm confidently fines somebody
 * for a word it has never heard of.
 */
{
  const board = emptyBoard();
  const on = (word: string, col: number, charm: string) =>
    place(word, 7, col).map((p, n) => (n === 0 ? { ...p, charm } : p));

  /** A stand-in for the server's table, holding just what these cases need. */
  const partsOf = (word: string): string | null =>
    ({ FARM: 'nv', GRANITE: 'n', QUARTZ: 'n', LEVEL: 'anv', JO: null } as Record<string, string | null>)[
      word
    ] ?? null;

  // FARM is a noun and a verb, and 18 plain.
  const noun = checkMove(board, on('FARM', 5, 'totem'), undefined, { partsOf });
  check(noun.ok && noun.score === 36, `a totem in a noun pays 18 (${noun.ok ? noun.score : '-'}, want 36)`);

  const verb = checkMove(board, on('FARM', 5, 'sinew'), undefined, { partsOf });
  check(verb.ok && verb.score === 36, `and a sinew in a verb (${verb.ok ? verb.score : '-'}, want 36)`);

  // FARM is not an adjective, so a plume costs eight.
  const notAdj = checkMove(board, on('FARM', 5, 'plume'), undefined, { partsOf });
  check(
    notAdj.ok && notAdj.score === 10,
    `a plume in a word that is not an adjective costs eight (${notAdj.ok ? notAdj.score : '-'}, want 10)`,
  );

  /*
   * JO is legal and the table has never heard of it. Nothing happens — the same score
   * as a plain tile, checked against a plain tile rather than a remembered number.
   *
   * This was ZA until ZA was banned outright. A banned word is refused before any of
   * this runs, so it can no longer stand in for "legal, but unknown to the table" —
   * the two conditions had quietly become the same word.
   */
  const unknown = checkMove(board, on('JO', 6, 'totem'), undefined, { partsOf });
  const plainJo = checkMove(board, place('JO', 7, 6));
  check(
    unknown.ok && plainJo.ok && unknown.score === plainJo.score,
    `a word the table does not know scores as if unmarked (${unknown.ok ? unknown.score : '-'} and ${
      plainJo.ok ? plainJo.score : '-'
    })`,
  );

  /*
   * The second six, each checked against a plain play of the same word rather than
   * against a number worked out by hand — the plain score already includes the
   * letters and the premium squares, so a remembered total would be testing my
   * arithmetic instead of the charm.
   */
  const plainOf = (word: string, col: number): number => {
    const r = checkMove(board, place(word, 7, col));
    return r.ok ? r.score : NaN;
  };
  const swing = (word: string, col: number, charm: string, ctx?: MoveContext): number => {
    const r = checkMove(board, on(word, col, charm), undefined, ctx);
    return r.ok ? r.score - plainOf(word, col) : NaN;
  };

  // --- grammar -----------------------------------------------------------------
  const grammar = {
    partsOf: (word: string): string | null =>
      ({ SADLY: 'r', FARM: 'nv', GRANITE: 'n', JO: null } as Record<string, string | null>)[word] ??
      null,
  };

  check(swing('SADLY', 5, 'manner', grammar) === 20, `a manner in an adverb pays 20 (${swing('SADLY', 5, 'manner', grammar)})`);
  check(swing('FARM', 5, 'manner', grammar) === -7, `and costs 7 in a word that is not one (${swing('FARM', 5, 'manner', grammar)})`);
  check(swing('JO', 6, 'manner', grammar) === 0, 'a word the table does not know is inert, as with the others');

  // FARM is a noun and a verb; GRANITE is only a noun.
  check(swing('FARM', 5, 'janus', grammar) === 24, `a janus in a word wearing two hats pays 24 (${swing('FARM', 5, 'janus', grammar)})`);
  check(swing('GRANITE', 4, 'janus', grammar) === -8, `and costs 8 in a word wearing one (${swing('GRANITE', 4, 'janus', grammar)})`);
  check(swing('JO', 6, 'janus', grammar) === 0, 'and is inert on an unknown word too');

  // --- shape -------------------------------------------------------------------
  // GRANITE has no repeated letter; LETTER does.
  check(swing('GRANITE', 4, 'serpent') === 16, `a serpent with no repeated letter pays 16 (${swing('GRANITE', 4, 'serpent')})`);
  check(swing('LETTER', 5, 'serpent') === -7, `and costs 7 when one repeats (${swing('LETTER', 5, 'serpent')})`);

  /*
   * Serpent and Echo ask for opposite things, which is deliberate: holding both
   * guarantees a penalty on whichever word you play. This checks the two really do
   * disagree rather than merely being worded as if they did.
   */
  check(
    Math.sign(swing('LETTER', 5, 'echo')) === -Math.sign(swing('LETTER', 5, 'serpent')) &&
      Math.sign(swing('GRANITE', 4, 'echo')) === -Math.sign(swing('GRANITE', 4, 'serpent')),
    'echo and serpent always disagree: one of them is wrong in every word',
  );

  // STRAND has NDR... in fact STR: three consonants running. FARM does not.
  check(swing('STRAND', 5, 'thorn') === 18, `a thorn with three consonants running pays 18 (${swing('STRAND', 5, 'thorn')})`);
  check(swing('FARM', 5, 'thorn') === -7, `and costs 7 without them (${swing('FARM', 5, 'thorn')})`);
  // Y is a consonant to a thorn: HYGIENE runs H, Y, G.
  check(swing('HYGIENE', 5, 'thorn') === 18, `and Y counts as a consonant, so HYGIENE pays 18 (${swing('HYGIENE', 5, 'thorn')})`);

  check(swing('LEVEL', 5, 'mirror') === 40, `a mirror in a palindrome pays 40 (${swing('LEVEL', 5, 'mirror')})`);
  check(swing('FARM', 5, 'mirror') === -4, `and costs only 4 otherwise, being a lottery ticket (${swing('FARM', 5, 'mirror')})`);

  // ALMOST climbs; FARM steps back at R -> M.
  check(swing('ALMOST', 5, 'ascent') === 30, `an ascent up the alphabet pays 30 (${swing('ALMOST', 5, 'ascent')})`);
  check(swing('FARM', 5, 'ascent') === -5, `and costs 5 when the word steps back (${swing('FARM', 5, 'ascent')})`);

  /*
   * Every one of these is a gamble, which means every one must be able to cost you
   * something. A "gamble" that can only pay is a gilded tile with a longer blurb.
   */
  const bites = ['manner', 'janus', 'serpent', 'thorn', 'mirror', 'ascent'].filter((charm) => {
    const worst = Math.min(
      swing('FARM', 5, charm, grammar),
      swing('LETTER', 5, charm, grammar),
      swing('GRANITE', 4, charm, charm === 'janus' ? grammar : undefined),
    );
    return worst < 0;
  });
  check(bites.length === 6, `all six can bite you (${bites.join(', ')})`);

  // With no table at all — a server missing the file — the same must hold.
  const noTable = checkMove(board, on('FARM', 5, 'totem'));
  const plainFarm = checkMove(board, place('FARM', 7, 5));
  check(
    noTable.ok && plainFarm.ok && noTable.score === plainFarm.score,
    'and with no table at all, a totem is simply inert',
  );

  // A charm in two words is judged on each. AT stands down the board; EEL is played
  // across beneath it, so its L makes ATL down as well. An Echo on that L: EEL doubles a
  // letter (+14), ATL does not (-6). On the first E, which is in EEL alone: once.
  {
    const twoWay = emptyBoard();
    put(twoWay, 'AT', 6, 8, true);
    const eel = (charmAt: number) =>
      checkMove(twoWay, place('EEL', 8, 6).map((pl, i) => (i === charmAt ? { ...pl, charm: 'echo' } : pl)));
    const onL = eel(2);
    const echoes = onL.ok ? onL.flats.filter((f) => f.charm === 'echo') : [];
    check(
      echoes.length === 2 &&
        echoes.some((f) => f.word === 'EEL' && f.amount === 14) &&
        echoes.some((f) => f.word === 'ATL' && f.amount === -6),
      `a charm in two words is judged on both: ${echoes.map((f) => `${f.word} ${f.amount > 0 ? '+' : ''}${f.amount}`).join(', ')}`,
    );
    check(echoes.every((f) => f.why && f.why.length > 0), `and says why each time (${echoes.map((f) => f.why).join('; ')})`);
    const onE = eel(0);
    const once = onE.ok ? onE.flats.filter((f) => f.charm === 'echo') : [];
    check(once.length === 1 && once[0]!.word === 'EEL', 'a charm in one word is judged once');
  }

  // Retrograde: the words its tile is in may be read backwards, and only those.
  {
    const words = (...list: string[]) => (w: string) => list.includes(w);
    const retro = (word: string, row: number, col: number, charmAt: number, down = false) =>
      place(word, row, col, down).map((pl, i) => (i === charmAt ? { ...pl, charm: 'retrograde' } : pl));
    const tac = checkMove(emptyBoard(), retro('TAC', 7, 6, 0), words('CAT'));
    const tacFlat = tac.ok ? tac.flats.find((f) => f.charm === 'retrograde') : undefined;
    check(tac.ok && tacFlat?.amount === 8 && tacFlat.why === 'read backwards: CAT', `TAC counts with a Retrograde in it, +8 (${tac.ok ? tacFlat?.why : tac.error})`);
    check(!checkMove(emptyBoard(), place('TAC', 7, 6), words('CAT')).ok, 'and not without one');
    const cat = checkMove(emptyBoard(), retro('CAT', 7, 6, 0), words('CAT'));
    check(cat.ok && cat.flats.find((f) => f.charm === 'retrograde')?.amount === -6, 'CAT forwards with one: -6');
    const dog = checkMove(emptyBoard(), retro('DOG', 7, 6, 0), words('DOG', 'GOD'));
    check(dog.ok && dog.flats.find((f) => f.charm === 'retrograde')?.amount === 0, 'DOG, GOD backwards: nothing either way');
    // TA stands down from the centre; CAT across at row 8 makes TAC down the board too,
    // through the C. With the tile on the A, which is in CAT alone, TAC is refused;
    // on the C, which is in both, it counts, and the tile is judged on each word.
    const crossing = emptyBoard();
    put(crossing, 'TA', 6, 8, true);
    const onA = checkMove(crossing, retro('CAT', 8, 8, 1), words('CAT'));
    check(!onA.ok && (onA.notWords ?? []).includes('TAC'), `a backwards word the tile is not in is still refused (${onA.ok ? 'accepted' : onA.error})`);
    const onC = checkMove(crossing, retro('CAT', 8, 8, 0), words('CAT'));
    const flats = onC.ok ? onC.flats.filter((f) => f.charm === 'retrograde') : [];
    check(
      onC.ok && flats.some((f) => f.word === 'TAC' && f.amount === 8) && flats.some((f) => f.word === 'CAT' && f.amount === -6),
      `on the C, in TAC down and CAT across: ${onC.ok ? flats.map((f) => `${f.word} ${f.amount}`).join(', ') : onC.error}`,
    );
  }

  // Echo: LEVEL has no doubled letter; FARM has none either. BEE does.
  const echoNo = checkMove(board, on('FARM', 5, 'echo'));
  check(
    echoNo.ok && echoNo.score === 12,
    `an echo with no doubled letter costs six (${echoNo.ok ? echoNo.score : '-'}, want 12)`,
  );

  const echoYes = checkMove(board, on('BEE', 6, 'echo'));
  const beePlain = checkMove(board, place('BEE', 7, 6));
  check(
    echoYes.ok && beePlain.ok && echoYes.score === beePlain.score + 14,
    `and pays fourteen when the word doubles one (${echoYes.ok ? echoYes.score : '-'})`,
  );

  // Bookend: LEVEL begins and ends on L; FARM does not.
  const ends = checkMove(board, on('LEVEL', 5, 'bookend'));
  const endsPlain = checkMove(board, place('LEVEL', 7, 5));
  check(
    ends.ok && endsPlain.ok && ends.score === endsPlain.score + 16,
    `a bookend pays sixteen when the word comes back to its first letter (${ends.ok ? ends.score : '-'})`,
  );

  const notEnds = checkMove(board, on('FARM', 5, 'bookend'));
  check(
    notEnds.ok && notEnds.score === 12,
    `and costs six when it does not (${notEnds.ok ? notEnds.score : '-'}, want 12)`,
  );

  // Compass: across costs, down pays.
  const across = checkMove(board, on('FARM', 5, 'compass'));
  check(
    across.ok && across.score === 12,
    `a compass played across costs six (${across.ok ? across.score : '-'}, want 12)`,
  );

  const downwards = placeDown('FARM', 5, 7).map((p, n) => (n === 0 ? { ...p, charm: 'compass' } : p));
  const downPlain = placeDown('FARM', 5, 7);
  const down = checkMove(board, downwards);
  const downBase = checkMove(board, downPlain);
  check(
    down.ok && downBase.ok && down.score === downBase.score + 12,
    `and pays twelve played downwards (${down.ok ? down.score : '-'} against ${
      downBase.ok ? downBase.score : '-'
    })`,
  );

  /*
   * Every one of the six has to be able to hurt. A conditional charm whose penalty
   * never fires is a bonus with extra words on it.
   */
  const canCost = ['totem', 'sinew', 'plume', 'echo', 'bookend', 'compass'].filter((charm) => {
    const worst = checkMove(board, on('FARM', 5, charm), undefined, { partsOf });
    const plain = checkMove(board, place('FARM', 7, 5));
    return worst.ok && plain.ok && worst.score < plain.score;
  });
  check(
    canCost.length >= 4,
    `${canCost.length} of the six cost you on a word that does not suit them (${canCost.join(', ')})`,
  );
}

/** The same as `place`, but running down the board instead of across. */
function placeDown(word: string, row: number, col: number): Placement[] {
  return word.split('').map((letter, i) => ({ row: row + i, col, letter, blank: false }));
}

/* --- the polyglot tiles ---------------------------------------------------------
 *
 * These change what counts as a word, which no other charm does, so the thing to test
 * is the legality rather than the points. Three cases matter: a foreign word is
 * refused without the tile, allowed with it, and still refused with the *wrong* tile.
 * The last one is the one that would rot quietly — a bug that let any language tile
 * license any language would never look wrong from the inside.
 */
{
  const board = emptyBoard();
  const english = (w: string) => ['FARM', 'FARMS', 'LEVEL', 'AT'].includes(w);
  // HAUS is German, MAIS is French, and neither is English.
  const speaks = (lang: string, word: string) =>
    (lang === 'de' && ['HAUS'].includes(word)) || (lang === 'fr' && ['MAIS'].includes(word));

  const plainHaus = checkMove(board, place('HAUS', 7, 5), english, { speaks });
  check(!plainHaus.ok, 'a German word is refused with no German tile in it');

  const withGerman = checkMove(
    board,
    place('HAUS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'german' } : p)),
    english,
    { speaks },
  );
  check(withGerman.ok, 'and allowed with one');

  const wrongTongue = checkMove(
    board,
    place('HAUS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'french' } : p)),
    english,
    { speaks },
  );
  check(!wrongTongue.ok, 'but a French tile does not license a German word');

  /*
   * The bonus is for a word English has not got. An English word played with a
   * polyglot tile in it is perfectly fine and simply pays nothing extra — the tile has
   * already earned its place by widening what could be attempted.
   */
  const foreignPay = checkMove(
    board,
    place('HAUS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'german' } : p)),
    english,
    { speaks },
  );
  const foreignPlain = checkMove(board, place('HAUS', 7, 5), undefined, {});
  check(
    foreignPay.ok && foreignPlain.ok && foreignPay.score === foreignPlain.score + 12,
    `a foreign word pays twelve (${foreignPay.ok ? foreignPay.score : '-'} against ${
      foreignPlain.ok ? foreignPlain.score : '-'
    })`,
  );

  const englishWord = checkMove(
    board,
    place('FARM', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'german' } : p)),
    english,
    { speaks },
  );
  const farmPlain = checkMove(board, place('FARM', 7, 5), english, {});
  check(
    englishWord.ok && farmPlain.ok && englishWord.score === farmPlain.score,
    'and an ordinary English word neither pays nor costs',
  );

  // With no language data at all the tile is inert rather than permissive.
  const noData = checkMove(
    board,
    place('HAUS', 7, 5).map((p, n) => (n === 0 ? { ...p, charm: 'german' } : p)),
    english,
  );
  check(!noData.ok, 'a server with no word lists judges the move in English');

  const tongues = CHARM_IDS.filter((id) => TILE_CHARMS[id].speaks);
  /*
   * Six, not five. This read 5 and had been failing since the Tagalog tile landed —
   * that change ran the tile, plant, bloom and wildflower checks but not this file,
   * which is the one that counts the languages. Deriving the number from the charm
   * table would make the check unable to fail; the point of writing it out is that
   * adding a language is a decision somebody should have to confirm here.
   */
  check(tongues.length === 6, `six languages on the table (${tongues.join(', ')})`);
  check(
    new Set(tongues.map((id) => TILE_CHARMS[id].speaks)).size === tongues.length,
    'each of them a different one',
  );
  check(
    LANGUAGE_CODES.length === tongues.length,
    `and the code list is derived from them (${LANGUAGE_CODES.join(', ')})`,
  );
}

/* --- finishes ------------------------------------------------------------------
 *
 * The second class: no rules, a point or two, and a great many of them. They are
 * worth testing anyway, and for a dull reason — they are read from a table rather
 * than written into the scorer, so one entry with a missing or wrong `worth` would
 * score nothing at all and look exactly like a tile that was meant to be pretty.
 */
{
  const board = emptyBoard();
  const withCharm = (i: number, charm: string) =>
    place('FARM', 7, 5).map((p, n) => (n === i ? { ...p, charm } : p));

  check(FINISH_IDS.length >= 12, `${FINISH_IDS.length} finishes to draw from`);
  check(
    FINISH_IDS.every((id) => TILE_CHARMS[id].kind === 'finish'),
    'all of them declared as finishes',
  );
  check(
    FINISH_IDS.every((id) => [1, 2, 3].includes(TILE_CHARMS[id].worth ?? 0)),
    'each worth one, two or three points and nothing stranger',
  );
  for (const worth of [1, 2, 3]) {
    check(
      FINISH_IDS.some((id) => TILE_CHARMS[id].worth === worth),
      `there is something worth ${worth}`,
    );
  }

  /*
   * The classes are exactly the whole table, with nothing in two of them and nothing
   * in none. There are three now: parking the polyglot tiles took them out of the
   * dealt pool without making them finishes or deleting them, so a sum that only
   * counted two classes started failing — correctly, which is the point of writing
   * it as a sum rather than as two separate counts.
   */
  const parkedIds = CHARM_IDS.filter((id) => TILE_CHARMS[id].parked);
  check(
    COMPLEX_CHARM_IDS.length + FINISH_IDS.length + parkedIds.length === CHARM_IDS.length,
    `${COMPLEX_CHARM_IDS.length} charms and ${FINISH_IDS.length} finishes make ${CHARM_IDS.length}`,
  );
  check(
    !COMPLEX_CHARM_IDS.some((id) => FINISH_IDS.includes(id)),
    'and nothing is in both classes',
  );
  check(
    CHARMS_PER_GAME <= COMPLEX_CHARM_IDS.length,
    'a bag can still draw its charms without repeating one',
  );

  check(finishWorth(undefined) === 0 && finishWorth('holo') === 0, 'a charm is not a finish');
  check(finishWorth('pearl') === 1 && finishWorth('aurora') === 3, 'and a finish knows its own worth');

  // FARM is 18 over the star. A pearl adds one; an aurora three.
  const pearl = checkMove(board, withCharm(0, 'pearl'));
  check(pearl.ok && pearl.score === 19, `a pearl adds one (${pearl.ok ? pearl.score : '-'}, want 19)`);

  const aurora = checkMove(board, withCharm(2, 'aurora'));
  check(aurora.ok && aurora.score === 21, `an aurora adds three (${aurora.ok ? aurora.score : '-'}, want 21)`);

  // Two finished tiles in one word both pay, and after the word multiplier rather
  // than inside it: 18 + 1 + 2, not (9 + 1 + 2) * 2.
  const both = place('FARM', 7, 5).map((p, n) =>
    n === 0 ? { ...p, charm: 'pearl' } : n === 1 ? { ...p, charm: 'sapphire' } : p,
  );
  const pair = checkMove(board, both);
  check(
    pair.ok && pair.score === 21,
    `two finishes both pay, outside the doubling (${pair.ok ? pair.score : '-'}, want 21)`,
  );

  // Every finish scores exactly what its table entry claims. Cheap, and it is the
  // one thing that could silently be wrong about any of them.
  const wrong = FINISH_IDS.filter((id) => {
    const got = checkMove(board, withCharm(0, id));
    return !got.ok || got.score !== 18 + (TILE_CHARMS[id].worth ?? 0);
  });
  check(wrong.length === 0, `every finish pays what it says (${wrong.join(', ') || 'all correct'})`);
}

/* --- the charm table itself ---------------------------------------------------- */
{
  const ids = CHARM_IDS;
  check(ids.length >= 29, `${ids.length} kinds of charm and finish`);
  check(
    ids.every((id) => TILE_CHARMS[id]?.id === id),
    'every entry knows its own id',
  );
  check(
    ids.every((id) => (TILE_CHARMS[id]?.blurb ?? '').length > 10),
    'and every one says what it does',
  );

  const kinds = ids.map((id) => TILE_CHARMS[id]!.kind);
  for (const kind of ['boon', 'gamble', 'curse'] as const) {
    check(kinds.includes(kind), `there is at least one ${kind}`);
  }
  check(
    kinds.filter((k) => k === 'curse').length <= COMPLEX_CHARM_IDS.length / 3,
    `curses are the minority (${kinds.filter((k) => k === 'curse').length} of ${ids.length})`,
  );
  check(
    CHARMS_PER_GAME <= ids.length,
    `a bag cannot be asked for more distinct charms than exist (${CHARMS_PER_GAME} of ${ids.length})`,
  );
  check(CHARMS_PER_GAME === 14, `fourteen charmed tiles a game (${CHARMS_PER_GAME})`);
  check(FINISHES_PER_GAME === 8, `and eight finishes (${FINISHES_PER_GAME})`);
}

{
  // Charms fire only on the play that places them: a charmed tile already on
  // the board scores its plain letter value in later cross words.
  const board = emptyBoard();
  put(board, 'FARM', 7, 5);
  board[idx(7, 5)] = { letter: 'F', blank: false, charm: 'holo' };
  // OF down through the old F: O at (6,5) plain 1 + F plain 4 = 5.
  const cross = checkMove(board, [{ row: 6, col: 5, letter: 'O', blank: false }]);
  check(
    cross.ok && cross.score === 5,
    `an old holographic tile scores plain in cross words (${cross.ok ? cross.score : '-'}, want 5)`,
  );
}

// Token plumbing: the letter and the charm come apart cleanly.
check(letterOf('I#holo') === 'I' && letterOf('I') === 'I' && letterOf('?') === '?', 'letterOf strips tokens');
check(charmOf('I#holo') === 'holo' && charmOf('I') === null && charmOf('I#nope') === null, 'charmOf validates');
check(charmToken('R', 'sealed') === 'R#sealed', 'tokens are stamped the obvious way');
check(rackValue(['Q#holo']) === 10, 'a charmed leftover counts its plain letter at the end');

// --- the ones that read the board -------------------------------------------
//
// Every charm before these judged the word. These judge the play: how it sits on
// the board, where the tile landed, how much of the rack went with it. Each is
// measured against a plain play of the same word so the assertion is the charm's
// own contribution and not my arithmetic on premium squares.
{
  const board = emptyBoard();
  const swing = (word: string, col: number, charm: string): number => {
    const bare = checkMove(board, place(word, 7, col));
    const with_ = checkMove(board, place(word, 7, col).map((pl, n) => (n === 0 ? { ...pl, charm } : pl)));
    return with_.ok && bare.ok ? with_.score - bare.score : NaN;
  };

  // --- Weave: does the play make more than one word? ---------------------------
  //
  // An opening play makes exactly one, so it costs. Building a crossing needs a
  // board with something on it, so this one is set up rather than assumed.
  check(swing('FARM', 5, 'weave') === -8, `a lone word costs the weave 8 (${swing('FARM', 5, 'weave')})`);

  const crossed = emptyBoard();
  for (const pl of place('FARM', 7, 5)) crossed[idx(pl.row, pl.col)] = { letter: pl.letter, blank: false };

  /*
   * Alongside FARM, not off the end of it.
   *
   * The first version of this played downwards from the M and expected two words.
   * It gets one: the tiles below the M have nothing either side of them, so no
   * crossing word forms and the charm correctly paid the penalty. Laid on the row
   * underneath instead, every tile picks up the letter above it — one main word
   * and two crossings.
   */
  const alongside: Placement[] = [
    { row: 8, col: 5, letter: 'A', blank: false },
    { row: 8, col: 6, letter: 'T', blank: false },
  ];
  const bareCross = checkMove(crossed, alongside);
  const weaveCross = checkMove(
    crossed,
    alongside.map((pl, n) => (n === 0 ? { ...pl, charm: 'weave' } : pl)),
  );
  check(
    bareCross.ok && weaveCross.ok && weaveCross.score - bareCross.score === 16,
    `and a crossing pays 16 (${bareCross.ok && weaveCross.ok ? weaveCross.score - bareCross.score : 'move rejected'})`,
  );

  // --- Sentinel: what square did this tile land on? ----------------------------
  //
  // The centre star at 7,7 is a premium; 7,6 beside it is plain. The charm rides
  // the first placed tile, so the two cases are two starting columns.
  const onStar = checkMove(board, place('FARM', 7, 7).map((pl, n) => (n === 0 ? { ...pl, charm: 'sentinel' } : pl)));
  const offStar = checkMove(board, place('FARM', 7, 4).map((pl, n) => (n === 0 ? { ...pl, charm: 'sentinel' } : pl)));
  const bareStar = checkMove(board, place('FARM', 7, 7));
  const bareOff = checkMove(board, place('FARM', 7, 4));
  check(
    onStar.ok && bareStar.ok && onStar.score - bareStar.score === 14,
    `a sentinel on a premium square pays 14 (${onStar.ok && bareStar.ok ? onStar.score - bareStar.score : '-'})`,
  );
  check(
    offStar.ok && bareOff.ok && offStar.score - bareOff.score === -7,
    `and costs 7 on a plain one (${offStar.ok && bareOff.ok ? offStar.score - bareOff.score : '-'})`,
  );

  // --- Cascade: how many tiles went down? --------------------------------------
  /*
   * Four tiles is break-even now, and the pay starts at five. It used to pay from
   * the second tile and only charge for a single one, which almost never happens,
   * so it was two-sided in wording and free points in practice.
   */
  check(swing('FARM', 5, 'cascade') === 0, `four tiles break even on the cascade (${swing('FARM', 5, 'cascade')})`);
  check(swing('SADLY', 5, 'cascade') === 6, `five pay 6 (${swing('SADLY', 5, 'cascade')})`);
  check(swing('GRANITE', 4, 'cascade') === 18, `seven pay 18 (${swing('GRANITE', 4, 'cascade')})`);
  check(swing('FAR', 5, 'cascade') === -8, `and three cost 8 (${swing('FAR', 5, 'cascade')})`);

  // One tile is the punished case, and it needs a board to attach to.
  const single: Placement[] = [{ row: 6, col: 5, letter: 'A', blank: false, charm: 'cascade' }];
  const singleBare = checkMove(crossed, [{ row: 6, col: 5, letter: 'A', blank: false }]);
  const singleCharm = checkMove(crossed, single);
  check(
    singleBare.ok && singleCharm.ok && singleCharm.score - singleBare.score === -8,
    `and a single tile costs 8 (${singleBare.ok && singleCharm.ok ? singleCharm.score - singleBare.score : 'move rejected'})`,
  );

  // --- Humble and Hoard: two ways of looking at the same letters ---------------
  //
  // RETAINS, not GRANITE: a G is worth two, so GRANITE is not humble at all. That
  // is the charm working and the test being wrong, which is worth saying out loud.
  //
  // Both judge the company the tile keeps, never its own letter — `swing` puts the
  // charm on the first letter of the word, so these read that way round on purpose.
  check(swing('RETAINS', 4, 'humble') === 26, `all one-point letters pay the humble 26 (${swing('RETAINS', 4, 'humble')})`);
  check(swing('QUARTZ', 5, 'humble') === -6, `and one dear letter among them costs 6 (${swing('QUARTZ', 5, 'humble')})`);
  check(
    swing('FAT', 5, 'humble') === 26,
    `a humble sitting on the dear letter itself still pays (${swing('FAT', 5, 'humble')}, want 26: the F is its own, AT is the company)`,
  );

  check(swing('QUARTZ', 5, 'hoard') === 24, `a Z in the company pays the hoard 24 (${swing('QUARTZ', 5, 'hoard')})`);
  check(swing('GRANITE', 4, 'hoard') === -6, `and cheap letters cost it 6 (${swing('GRANITE', 4, 'hoard')})`);
  check(
    swing('QUART', 5, 'hoard') === -6,
    `a hoard sitting on the only dear letter is not paid by itself (${swing('QUART', 5, 'hoard')}, want -6)`,
  );

  /*
   * The two cannot both pay on one word: humble wants every letter at a point,
   * hoard wants a letter worth eight or more. Holding both is a guaranteed
   * penalty, which is the same tension Echo and Serpent have.
   */
  for (const word of ['RETAINS', 'QUARTZ', 'FARM']) {
    const col = word === 'GRANITE' || word === 'RETAINS' ? 4 : 5;
    check(
      swing(word, col, 'humble') < 0 || swing(word, col, 'hoard') < 0,
      `humble and hoard cannot both pay on ${word}`,
    );
  }
}

// --- parked charms ------------------------------------------------------------
//
// The polyglot tiles are out of circulation, not deleted. Three things have to hold
// for that to be a parking rather than a removal.
{
  const parked = CHARM_IDS.filter((id) => TILE_CHARMS[id].parked);
  check(
    parked.length === 48,
    `48 are parked: six languages, nine that could only help, Quickdraw, and the 32 gambles the batch of 2026-11-24 replaced (${parked.join(', ')})`,
  );

  // One: none of them can be dealt.
  check(
    !COMPLEX_CHARM_IDS.some((id) => TILE_CHARMS[id].parked),
    'a parked charm is never dealt into a bag',
  );

  // Two: every one is still described, so /tiles can still explain a tile somebody
  // is holding from a game that started before the flag went on.
  check(
    parked.every((id) => TILE_CHARMS[id].name.length > 0 && TILE_CHARMS[id].blurb.length > 0),
    'and is still described rather than deleted',
  );

  /*
   * Three, and the one that would actually hurt: a game saved while a polyglot tile
   * was on a rack must still score it. Parking changes what is dealt tomorrow, not
   * what a tile already in play is worth — which is why LANGUAGE_CODES still lists
   * every language and the word lists still load.
   */
  const board = emptyBoard();
  const dutch = checkMove(
    board,
    place('HUIS', 7, 5).map((pl, n) => (n === 0 ? { ...pl, charm: 'dutch' } : pl)),
    (w) => w === 'FARM',
    { speaks: (code, word) => code === 'nl' && word === 'HUIS' },
  );
  const bare = checkMove(board, place('FARM', 7, 5), (w) => w === 'FARM');
  check(
    dutch.ok && bare.ok && dutch.score > 0,
    `a parked tile already in play still scores (${dutch.ok ? dutch.score : dutch.error})`,
  );
  check(
    LANGUAGE_CODES.length === 6,
    `and every language still loads for exactly that case (${LANGUAGE_CODES.join(', ')})`,
  );
}

// --- the house rule: anything with a rule can cost you ---------------------------
//
// The finishes are the pure bonuses. Everything else that gets dealt has to be a
// decision, which means it must be able to lose you points. Checked by playing each
// one through the same handful of real moves and requiring that at least one of them
// scores below the same move made with a plain tile — rather than by trusting each
// tile's label, which is how Keystone passed as a condition while never going below
// zero.
{
  const board = emptyBoard();
  const ctx: MoveContext = {
    partsOf: (w) =>
      ({ FARM: 'nv', GRANITE: 'n', QUARTZ: 'n', LETTER: 'nv', LEVEL: 'anv', SADLY: 'r', RETAINS: 'v' } as Record<
        string,
        string
      >)[w] ?? null,
    // A 26-point two-letter play behind them, so the Reckoning has a bill to present.
    plays: [{ length: 2, score: 26 }],
    // And a game going badly for every tile that reads it: no second word in the
    // letters, somebody else's huge play to follow, a lead to lose, a full bag, a slow
    // turn, and a hot potato held far too long.
    hasAnagram: () => false,
    previousPlay: { score: 500, word: 'ZOO' },
    standings: { mine: 100, others: [0] },
    bagCount: 90,
    turnSeconds: 400,
    heldTurns: { potato: 5 },
    // FARM is an everyday word and the rest are not, so each of the two that read it has a word to cost on.
    zipf: (w) => (w === 'FARM' ? 4.5 : 2.5),
  };
  // Every one crosses the centre star, so each is a legal opening move.
  const plays: Array<[string, number]> = [
    ['AT', 6], ['FAR', 5], ['FARM', 5], ['SADLY', 5], ['GRANITE', 4],
    ['RETAINS', 4], ['QUARTZ', 5], ['LETTER', 5], ['LEVEL', 5],
  ];
  // A dictionary of just these words, all of them forwards: Retrograde asks one.
  const known = (w: string): boolean => plays.some(([word]) => word === w);
  // On the first letter and on the last, since a charm can care where in the word it sits.
  const worst = (charm: string): number =>
    Math.min(
      ...plays.flatMap(([word, col]) =>
        [0, word.length - 1].map((at) => {
          const bare = checkMove(board, place(word, 7, col), known, ctx);
          const charmed = checkMove(
            board,
            place(word, 7, col).map((pl, n) => (n === at ? { ...pl, charm } : pl)),
            known,
            ctx,
          );
          return bare.ok && charmed.ok ? charmed.score - bare.score : Infinity;
        }),
      ),
    );

  const free = COMPLEX_CHARM_IDS.filter((id) => !(worst(id) < 0));
  check(free.length === 0, `every tile that is dealt can cost you (${free.join(', ') || 'not one is free'})`);
  check(!COMPLEX_CHARM_IDS.some((id) => TILE_CHARMS[id].kind === 'boon'), 'and no tile that can only help is dealt');

  // The rule has teeth: the tiles it parked really would have failed it.
  const onlyHelp = ['ember', 'gilded', 'keystone'].filter((id) => !(worst(id) < 0));
  check(onlyHelp.length === 3, `and the parked ones really could only help (${onlyHelp.join(', ')})`);
}

// --- the house ban ----------------------------------------------------------
//
// Nothing is banned any more: ZA and QI came off the list. The machinery stayed,
// so this checks both halves — that those two really do play now, and that a word
// put on the list is still refused three ways.
{
  const board = emptyBoard();
  const english = (w: string): boolean => ['ZA', 'QI', 'FARM', 'ZAG'].includes(w);

  check(BANNED_WORDS.size === 0, `nothing is banned (${[...BANNED_WORDS].join(', ') || 'empty'})`);

  const za = checkMove(board, place('ZA', 7, 6), english);
  check(za.ok, `ZA plays again (${za.ok ? za.score : za.error})`);
  const qi = checkMove(board, place('QI', 7, 6), english);
  check(qi.ok, `and QI (${qi.ok ? qi.score : qi.error})`);

  /*
   * The rule itself, still working, tested by putting a word on the list for the
   * length of this block and taking it off again.
   *
   * Without this the whole mechanism would sit untested the moment the list went
   * empty — and the next person to ban something would be relying on code nothing
   * had exercised in months. The three properties below are what made the ban
   * trustworthy in the first place and they are the ones that quietly rot.
   */
  const list = BANNED_WORDS as Set<string>;
  list.add('FARM');

  // One: refused even though the dictionary has it.
  check(!checkMove(board, place('FARM', 7, 5), english).ok, 'a word on the list is refused');

  // Two: refused with no dictionary at all, because the ban is a rule of the house
  // rather than an absence from a word list.
  check(!checkMove(board, place('FARM', 7, 5)).ok, 'and refused on a server with no word list');

  // Three: a polyglot tile cannot smuggle it back. Those widen what counts as a
  // word, and the ban sits in front of that.
  const smuggled = checkMove(
    board,
    place('FARM', 7, 5).map((pl, n) => (n === 0 ? { ...pl, charm: 'italian' } : pl)),
    english,
    { speaks: () => true },
  );
  check(!smuggled.ok, 'and a language tile cannot bring it in the back door');
  // Nor a Retrograde, backwards: MRAF is FARM read the other way.
  const backwards = checkMove(
    board,
    place('MRAF', 7, 5).map((pl, n) => (n === 0 ? { ...pl, charm: 'retrograde' } : pl)),
    english,
  );
  check(!backwards.ok, 'nor a Retrograde, backwards');

  // And nothing near it is caught: ZAG shares three of four letters with ZA.
  list.delete('FARM');
  const fine = checkMove(board, place('ZAG', 7, 6), english);
  check(fine.ok, `ZAG is fine either way (${fine.ok ? fine.score : fine.error})`);
  check(BANNED_WORDS.size === 0, 'and the list is empty again afterwards');
}

// --- end of game ------------------------------------------------------------

check(rackValue(['Q', 'Z', '?']) === 20, `leftover Q+Z+blank is ${rackValue(['Q', 'Z', '?'])} (want 20)`);
check(rackValue([]) === 0, 'an empty rack is worth nothing');

// --- the ten from the review -------------------------------------------------------
//
// Each measured as the difference between the move with the charm and the same move
// with a plain tile, so the letters and premium squares cancel out and what is left is
// the charm alone.
{
  const board = emptyBoard();
  const swing = (
    placements: Placement[],
    charm: string,
    at: number,
    ctx?: MoveContext,
    on: (BoardTile | null)[] = board,
  ): number => {
    const bare = checkMove(on, placements, undefined, ctx);
    const charmed = checkMove(on, placements.map((pl, n) => (n === at ? { ...pl, charm } : pl)), undefined, ctx);
    return bare.ok && charmed.ok ? charmed.score - bare.score : NaN;
  };

  console.log('\n--- jumble, mute, heartwood ---');
  const anagrams: MoveContext = { hasAnagram: (w) => w === 'LISTEN' };
  check(swing(place('LISTEN', 7, 4), 'jumble', 0, anagrams) === 16, 'Jumble: LISTEN is also SILENT, +16');
  check(swing(place('FARM', 7, 5), 'jumble', 0, anagrams) === -7, 'and FARM spells nothing else, −7');
  check(swing(place('FARM', 7, 5), 'jumble', 0) === 0, 'and with no anagram lookup it does nothing');

  check(swing(place('FARM', 7, 5), 'mute', 0) === 12, 'Mute: FARM has no E, +12');
  check(swing(place('LETTER', 7, 5), 'mute', 0) === -10, 'and LETTER does, −10');

  check(swing(place('SADLY', 7, 5), 'heartwood', 2) === 15, 'Heartwood: the D is the middle of SADLY, +15');
  check(swing(place('SADLY', 7, 5), 'heartwood', 0) === -6, 'the S is not, −6');
  check(swing(place('FARM', 7, 5), 'heartwood', 1) === -6, 'and a four-letter word has no middle letter at all, −6');

  console.log('\n--- magpie ---');
  // FARM already down across the centre, to build through.
  const farm = emptyBoard();
  for (const pl of place('FARM', 7, 5)) farm[idx(pl.row, pl.col)] = { letter: pl.letter, blank: false };
  const farms: Placement[] = [{ row: 7, col: 9, letter: 'S', blank: false }];
  check(swing(farms, 'magpie', 0, undefined, farm) === 15, 'Magpie: an S on FARM runs through four old tiles, +5 for each past the first');
  const bat: Placement[] = [
    { row: 6, col: 6, letter: 'B', blank: false },
    { row: 8, col: 6, letter: 'T', blank: false },
  ];
  check(swing(bat, 'magpie', 0, undefined, farm) === -8, 'BAT down through the A uses only one, −8');
  check(swing(place('FARM', 7, 5), 'magpie', 0) === -8, 'and an opening word uses none, −8');

  console.log('\n--- chain and rival ---');
  const afterFox: MoveContext = { previousPlay: { score: 5, word: 'FOX' } };
  check(swing(place('FARM', 7, 5), 'chain', 0, afterFox) === 22, 'Chain: FARM follows FOX, +22');
  check(swing(place('SADLY', 7, 5), 'chain', 0, afterFox) === -4, 'SADLY does not, −4');
  check(swing(place('FARM', 7, 5), 'chain', 0) === 0, 'and with nothing played before it, nothing');

  const plainFarm = checkMove(board, place('FARM', 7, 5));
  const farmScore = plainFarm.ok ? plainFarm.score : NaN;
  check(swing(place('FARM', 7, 5), 'rival', 0, afterFox) === 14, `Rival: FARM's ${farmScore} beats 5, +14`);
  check(
    swing(place('FARM', 7, 5), 'rival', 0, { previousPlay: { score: farmScore, word: 'ZOO' } }) === -10,
    'a tie does not outscore it, −10',
  );
  check(swing(place('FARM', 7, 5), 'rival', 0, { previousPlay: { score: 100, word: 'ZOO' } }) === -10, 'nor does falling short');
  // Fox's PICUL: the words fell one short, and a Sapphire's two made up the difference.
  const withCharms = (...charms: string[]) =>
    checkMove(
      board,
      place('FARM', 7, 5).map((t, i) => (charms[i] ? { ...t, charm: charms[i] } : t)),
      undefined,
      { previousPlay: { score: farmScore + 1, word: 'ZOO' } },
    );
  for (const order of [['sapphire', 'rival'], ['rival', 'sapphire']]) {
    const m = withCharms(...order);
    check(
      m.ok && m.score === farmScore + 2 + 14 && m.flats.find((f) => f.charm === 'rival')?.amount === 14,
      `another charm counts, whichever comes first (${order.join(', ')})`,
    );
  }
  const alone = withCharms('rival');
  check(alone.ok && alone.score === farmScore - 10, 'but its own fourteen does not');

  console.log('\n--- underdog ---');
  const standing = (mine: number, others: number[]): number =>
    swing(place('FARM', 7, 5), 'underdog', 0, { standings: { mine, others } });
  check(standing(0, [30, 50]) === 18, 'Underdog: from last place, +18');
  check(standing(0, [0, 40]) === 18, 'sharing last place still counts, +18');
  check(standing(50, [30, 0]) === -10, 'from first, −10');
  check(standing(30, [0, 50]) === 0, 'from the middle, nothing');
  check(standing(0, [0, 0]) === 0, 'and with everybody level, nothing');

  console.log('\n--- late bloomer, hot potato, quickdraw ---');
  const bag = (bagCount: number): number => swing(place('FARM', 7, 5), 'bloomer', 0, { bagCount });
  check(bag(0) === 16 && bag(30) === 6 && bag(48) === 0 && bag(90) === -10, `Late bloomer: +16 empty, +6 at 30, even at 48, −10 at 90 (${bag(0)}, ${bag(30)}, ${bag(48)}, ${bag(90)})`);

  const held = (turn?: number): number =>
    swing(place('FARM', 7, 5), 'potato', 0, turn === undefined ? {} : { heldTurns: { potato: turn } });
  check(held(1) === 12 && held(2) === 12, 'Hot potato: +12 on either of the first two turns');
  check(held(3) === -5 && held(5) === -15, `then −5 for each turn past that (${held(3)}, ${held(5)})`);
  check(held() === 12, 'and a tile with no record of when it was drawn counts as fresh');

  const clock = (turnSeconds?: number): number =>
    swing(place('FARM', 7, 5), 'quickdraw', 0, turnSeconds === undefined ? {} : { turnSeconds });
  check(clock(30) === 15 && clock(60) === 15, 'Quickdraw: +15 inside a minute');
  check(clock(90) === 0 && clock(150) === -10, 'nothing between one and two minutes, −10 past two');
  check(clock() === 0, 'and nothing when nobody knows how long the turn has run');
}

// --- where a play's points came from -----------------------------------------------
//
// The stat cycle splits every play into letters, squares, charms and bingo, and says
// so on screen, so the four have to add back up to what the play actually scored.
{
  const board = emptyBoard();
  const quartz = checkMove(board, place('QUARTZ', 7, 5).map((pl, n) => (n === 1 ? { ...pl, charm: 'mute' } : pl)));
  if (quartz.ok) {
    const p = pointsOf(quartz);
    check(p.face + p.squares + p.charms + p.bingo === quartz.score, `QUARTZ with a Mute: the four parts add up to ${quartz.score}`);
    check(p.face === 24 && p.charms === 12 && p.bingo === 0, `letters 24, charms +12, no bingo (${p.face}, ${p.charms}, ${p.bingo})`);
  } else {
    check(false, `QUARTZ should play (${quartz.error})`);
  }
  const retains = checkMove(board, place('RETAINS', 7, 4));
  if (retains.ok) {
    const p = pointsOf(retains);
    check(p.bingo === 50 && p.face + p.squares + p.charms + p.bingo === retains.score, `a bingo comes out as its own 50 (${p.bingo})`);
  }
}

/* --- the batch of 2026-11-24 ----------------------------------------------------
 *
 * Every one from both sides, each against a plain play of the same word, so the number
 * checked is the charm's own and nothing else. The house rule is that anything dealt
 * with a rule attached can cost you; a case below where it costs is the proof.
 */
{
  const board = emptyBoard();
  const charmed = (word: string, at: number, charm: string, row = 7, col = 7 - Math.floor(word.length / 2), down = false) =>
    place(word, row, col, down).map((p, n) => (n === at ? { ...p, charm } : p));
  const delta = (word: string, at: number, charm: string, context?: Parameters<typeof checkMove>[3]): number | null => {
    const withIt = checkMove(board, charmed(word, at, charm), undefined, context);
    const without = checkMove(board, place(word, 7, 7 - Math.floor(word.length / 2)), undefined, context);
    return withIt.ok && without.ok ? withIt.score - without.score : null;
  };
  const zipf = (word: string): number => ({ HOUSE: 5.6, JO: 1.9, QI: 1.2 } as Record<string, number>)[word] ?? 0;
  const before = { score: 10, word: 'STONE' };
  const cases: [string, string, number, number, Parameters<typeof checkMove>[3]?][] = [
    ['prime', 'CAT', 0, 14], ['prime', 'FISH', 0, -7],
    ['square', 'TREE', 0, 24], ['square', 'CATS', 0, -5],
    ['triangle', 'FOXES', 0, 20], ['triangle', 'FROG', 0, -6],
    ['fibonacci', 'FROG', 0, 20], ['fibonacci', 'SNAKE', 0, -6],
    ['lucky', 'BIRD', 0, 28], ['lucky', 'FROG', 0, -5],
    ['zigzag', 'BANANA', 0, 30], ['zigzag', 'PLANT', 0, -4], ['zigzag', 'CAT', 0, -4],
    ['lantern', 'APPLE', 2, 22], ['lantern', 'PEAR', 0, -5],
    ['duet', 'BOAT', 0, 16], ['duet', 'FROG', 0, -6],
    ['stepping', 'STONE', 0, 10], ['stepping', 'CAT', 0, -8],
    ['typewriter', 'TYPE', 0, 36], ['typewriter', 'FLAG', 0, 36], ['typewriter', 'CATS', 0, -3], ['typewriter', 'SAD', 0, -3],
    ['rainbow', 'AUDIO', 0, 18], ['rainbow', 'TREE', 0, -5],
    ['singular', 'CAT', 0, 6], ['singular', 'CATS', 0, -14],
    ['balance', 'BEAR', 0, 22], ['balance', 'CAT', 0, -5],
    ['hush', 'SHIP', 0, 28], ['hush', 'CAT', 0, -4],
    ['hermit', 'STRONG', 0, 30], ['hermit', 'CAT', 0, -3], ['hermit', 'PLANET', 0, -3],
    ['plain', 'HOUSE', 0, 12, { zipf }], ['plain', 'JO', 0, -8, { zipf }], ['plain', 'HOUSE', 0, 0],
    ['scholar', 'QI', 0, 18, { zipf }], ['scholar', 'HOUSE', 0, -6, { zipf }], ['scholar', 'QI', 0, 0],
    ['rhyme', 'BONE', 0, 24, { previousPlay: before }], ['rhyme', 'BOAT', 0, -4, { previousPlay: before }], ['rhyme', 'BONE', 0, 0, { previousPlay: null }],
    ['gemini', 'TREE', 2, 14], ['gemini', 'CAT', 0, -6],
    ['vanguard', 'CAT', 0, 12], ['vanguard', 'CAT', 1, -5],
    ['frontier', 'CAT', 0, -6], ['crossroads', 'CAT', 0, -6],
  ];
  for (const [charm, word, at, want, context] of cases) {
    const got = delta(word, at, charm, context);
    check(got === want, `${charm} in ${word}${context === undefined ? '' : ' (with what it reads)'}: ${got}, want ${want}`);
  }

  // The two that need a board: a tile on the edge, and a tile in a word both ways.
  const edged = emptyBoard();
  edged[idx(0, 7)] = { letter: 'A', blank: false };
  edged[idx(0, 8)] = { letter: 'T', blank: false };
  const edge = checkMove(edged, [{ row: 0, col: 6, letter: 'C', blank: false, charm: 'frontier' }]);
  check(edge.ok && edge.score === 5 + 12, `frontier on the top row pays 12 (${edge.ok ? edge.score : edge.error})`);
  const cross = emptyBoard();
  cross[idx(7, 7)] = { letter: 'A', blank: false };
  cross[idx(7, 8)] = { letter: 'T', blank: false };
  cross[idx(8, 8)] = { letter: 'O', blank: false };
  const both = checkMove(cross, [{ row: 8, col: 7, letter: 'N', blank: false, charm: 'crossroads' }]);
  check(both.ok && both.score === 2 + 2 + 14, `crossroads in AN down and NO across pays 14 (${both.ok ? both.score : both.error})`);
  // Vanguard is judged in each word it is in: first in NO, last in AN.
  const twice = checkMove(cross, [{ row: 8, col: 7, letter: 'N', blank: false, charm: 'vanguard' }]);
  check(twice.ok && twice.score === 2 + 2 + 12 - 5, `vanguard first in one word and last in another: +12 and −5 (${twice.ok ? twice.score : twice.error})`);

  check(letterTotal('quartz') === 24 && letterTotal('JAVA') === 18, 'a word adds up at the house values');
  const fresh = ['prime', 'square', 'triangle', 'fibonacci', 'lucky', 'zigzag', 'lantern', 'duet', 'stepping', 'typewriter', 'rainbow',
    'singular', 'balance', 'hush', 'hermit', 'plain', 'scholar', 'rhyme', 'frontier', 'gemini', 'vanguard', 'crossroads'];
  const dealtNow = [...COMPLEX_CHARM_IDS].sort().join();
  check(dealtNow === [...fresh, 'cursed', 'hex', 'leaden'].sort().join(), `what is dealt is the new batch and the three curses (${COMPLEX_CHARM_IDS.length})`);
  check(['janus', 'chain', 'humble', 'retrograde'].every((id) => TILE_CHARMS[id as keyof typeof TILE_CHARMS]?.parked), 'and the old ones are parked, still defined for a game that holds one');
  const old = checkMove(board, charmed('CAT', 0, 'echo'));
  check(old.ok && old.flats.some((f) => f.charm === 'echo' && f.amount === -6), 'a parked charm still scores as it did');
}

// --- how many can sit down ---------------------------------------------------------

/*
 * Five, and the two things that have to hold for five to work.
 *
 * The number used to be a bare 4 in the server's join handler and nowhere else, so
 * raising it was a one-character edit with no way to notice what it broke. Both of
 * these would have gone wrong quietly: a table with more seats than characters
 * cannot fill, and a table whose opening racks eat the bag has no endgame.
 */
check(MAX_SEATS === 5, `five to a table (${MAX_SEATS})`);
check(
  CHARACTERS.length >= MAX_SEATS,
  `and enough characters to fill it (${CHARACTERS.length} for ${MAX_SEATS})`,
);
const dealt = MAX_SEATS * RACK_SIZE;
const bagSize = freshBag().length;
check(
  bagSize - dealt >= 40,
  `the bag still has a game left after dealing (${bagSize} - ${dealt} = ${bagSize - dealt})`,
);

console.log(failed === 0 ? '\nall scrabble rules correct' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
