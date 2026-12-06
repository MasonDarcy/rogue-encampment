/**
 * The long explanation of every charm, for the [?] button beside it.
 *
 * The blurb on a tile is one line, and one line cannot say which word a charm judges,
 * whether a square multiplies it, or what happens on a tie. This says all of that, in
 * the order a player needs it, with worked examples.
 *
 * The examples are not written out as numbers. Each one is a play, described as data,
 * and the card scores it with the game's own scorer (`checkMove`) when it opens, on a
 * board with no premium squares unless the example asks for one. So an example can never
 * disagree with the game: if a rule changes, the example changes with it.
 * verify-charm-help.ts goes one further and checks each example lands on the total its
 * note claims, which catches the case where the rule changed and the words did not.
 */

import {
  BOARD_SIZE,
  TILE_CHARMS,
  checkMove,
  emptyBoard,
  idx,
  type MoveCheck,
  type MoveContext,
  type Placement,
  type Premium,
  type TileCharmId,
} from '@baseball/shared';

export interface HelpExample {
  /** What the example shows, in a sentence. */
  note: string;
  /** The whole word along the line played, letters already on the board included. */
  word: string;
  /** Which letter of `word` is the charmed tile. It must be one placed this turn. */
  charmAt: number;
  /** Played downwards rather than across. */
  down?: boolean;
  /** Which letters of `word` are played from a blank, and so score nothing. */
  blankAt?: number[];
  /** Where the word starts. Defaults to running through the centre square. */
  row?: number;
  col?: number;
  /** Tiles already on the board before this play. */
  board?: { word: string; row: number; col: number; down?: boolean }[];
  /** Premium squares under letters of `word`, by letter index. Everything else is plain. */
  squares?: Record<number, Premium>;
  /** The game around the play, for the charms that read it. */
  context?: Omit<MoveContext, 'partsOf' | 'hasAnagram' | 'premiums' | 'zipf'> & {
    /** Parts of speech the game knows for a word: n, v, a, r. Absent means unknown. */
    parts?: Record<string, string>;
    /** Whether the longest word is an anagram of another word. */
    anagram?: boolean;
    /** How common the game thinks a word is (Zipf); a word left out has never been seen. */
    zipf?: Record<string, number>;
    /** The dictionary, for the charms that ask it: these words and no others. */
    words?: string[];
  };
  /** The total the play should score. Checked by verify-charm-help.ts, not shown. */
  expect: number;
}

export interface CharmHelp {
  /** Exactly how it works, one rule to a line. */
  rules: string[];
  examples: HelpExample[];
}

/*
 * Lines several charms share, written once so they read the same everywhere.
 */
const LONGEST =
  'It judges the longest word your play makes. That is usually your main word, but if a crossing word is longer, the crossing word is the one judged. If two words tie for longest, a crossing word is judged ahead of your main word.';
const FLAT =
  'The points are added once to your turn, after the words are scored. Premium squares do not multiply them.';
const PER_WORD =
  'It works on every word the tile is part of. If your tile sits in your main word and in a crossing word, both are affected.';
const FLOOR = 'Halves are rounded down, at the end of each word.';
const IN_WORD =
  'It judges each word this tile is in. Where the tile sits in two words, the main word and a crossing one, both are judged and both score: it can pay twice, cost twice, or one of each. (The charms about length, such as Thicket, judge the longest word your play makes instead, once.)';
const SUM =
  'It adds up the letters of the word this tile is in at face value, using this table’s values (J and Q are 10, V is 6, X is 8, Z is 10). A blank counts as the letter it stands for. Premium squares and other charms do not change the sum.';
const VOWELS = 'The vowels are A, E, I, O and U. Y counts as a consonant.';
const GRAMMAR =
  "The game's grammar list knows about half the playable words, and most short ones. A word it has never heard of scores nothing either way: no bonus, no penalty. " +
  'A word ending in -s, -ed or -ing also counts as whatever its base word is, so FRINGED is an adjective and, through FRINGE, a verb.';

const HELP: Partial<Record<TileCharmId, CharmHelp>> = {
  wager: {
    rules: [
      'In each word the tile is part of: if that word is 5 letters or longer, the word scores double. If it is 4 letters or shorter, it scores half.',
      PER_WORD + ' Each word is judged on its own length, so one play can win the bet in one word and lose it in another.',
      'It stacks with premium squares: a Wager in a 5-letter word on a double word square scores four times.',
      FLOOR,
    ],
    examples: [
      { note: 'A 6-letter word: the bet wins and the word doubles.', word: 'PLANET', charmAt: 0, expect: 16 },
      { note: 'The same word over a double word square: doubled twice.', word: 'PLANET', charmAt: 0, squares: { 3: 'D' }, expect: 32 },
      { note: 'A 3-letter word: the bet loses and the word halves (5 → 2, rounded down).', word: 'CAT', charmAt: 0, expect: 2 },
    ],
  },
  frost: {
    rules: [
      'Every word the tile is part of scores half. ' + FLOOR,
      'Separately, +15 once, if the longest word your play makes is 4 letters or more. ' + FLAT,
      'So it pays on modest words and costs on big ones: it breaks even when the word is worth about 30.',
    ],
    examples: [
      { note: 'A small 4-letter word: loses 3 to the halving, gains 15.', word: 'TOAD', charmAt: 0, expect: 17 },
      { note: 'A big word: halved from 24 to 12, plus 15. Only just ahead.', word: 'QUARTZ', charmAt: 3, expect: 27 },
      { note: 'Two letters: halved, and too short for the 15.', word: 'OX', charmAt: 0, expect: 4 },
    ],
  },
  tide: {
    rules: [
      '+3 for every vowel and −3 for every consonant in the word this tile is in.',
      'Only A, E, I, O and U are vowels. Y counts as a consonant.',
      'Every letter counts, including ones already on the board and repeats.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'AREA: 3 vowels, 1 consonant. +9 −3 = +6.', word: 'AREA', charmAt: 0, expect: 10 },
      { note: 'STRAND: 1 vowel, 5 consonants. +3 −15 = −12.', word: 'STRAND', charmAt: 0, expect: -5 },
    ],
  },
  vow: {
    rules: [
      'Worth +20, minus every point you have scored this game on two-letter plays.',
      'A two-letter play means a turn where the longest word you made was two letters. A play that scored 0 or less counts as 0; it never adds back.',
      'If you play this tile in a two-letter play, that play’s own word points come off too.',
      'There is no floor: a player who has dumped a lot of two-letter words can lose a great deal. The note under your tiles shows the running total.',
      FLAT,
    ],
    examples: [
      { note: 'You have never played a two-letter word: the full +20.', word: 'PLANE', charmAt: 0, context: { plays: [{ length: 5, score: 30 }] }, expect: 27 },
      {
        note: 'Earlier you played ZA for 22 and QI for 11: +20 −22 −11 = −13.',
        word: 'PLANE',
        charmAt: 0,
        context: { plays: [{ length: 2, score: 22 }, { length: 2, score: 11 }, { length: 6, score: 18 }] },
        expect: -6,
      },
      { note: 'Played in a two-letter word (OX, worth 9) with no earlier ones: +20 −9.', word: 'OX', charmAt: 0, expect: 20 },
    ],
  },
  thicket: {
    rules: [
      'If the longest word your play makes is 5 letters or more: +10.',
      'Exactly 4 letters: nothing.',
      '3 letters or fewer: −10.',
      LONGEST,
      FLAT,
    ],
    examples: [
      { note: '6 letters: +10.', word: 'PLANET', charmAt: 0, expect: 18 },
      { note: '4 letters: nothing either way.', word: 'BOAT', charmAt: 0, expect: 6 },
      { note: '3 letters: −10.', word: 'CAT', charmAt: 0, expect: -5 },
    ],
  },
  totem: {
    rules: [
      'If the longest word your play makes is a noun (a thing): +18. If the game knows the word and it is not a noun: −8.',
      GRAMMAR,
      'A word can be more than one thing. RUN is a noun and a verb, so it pays here.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'TABLE is a noun: +18.', word: 'TABLE', charmAt: 0, context: { parts: { TABLE: 'nv' } }, expect: 25 },
      { note: 'QUICK is not a noun: −8.', word: 'QUICK', charmAt: 0, context: { parts: { QUICK: 'a' } }, expect: 12 },
      { note: 'A word the grammar list has never heard of: nothing.', word: 'QAT', charmAt: 0, expect: 12 },
    ],
  },
  sinew: {
    rules: [
      'If the longest word your play makes is a verb (a doing word): +18. If the game knows the word and it is not a verb: −8.',
      GRAMMAR,
      'A word can be more than one thing. RUN is a noun and a verb, so it pays here.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'JUMP is a verb (and a noun, which does not matter here): +18.', word: 'JUMP', charmAt: 0, context: { parts: { JUMP: 'nv' } }, expect: 35 },
      { note: 'TABLE, as the game knows it, is only a noun: −8.', word: 'TABLE', charmAt: 0, context: { parts: { TABLE: 'n' } }, expect: -1 },
    ],
  },
  plume: {
    rules: [
      'If the longest word your play makes is an adjective (a describing word): +18. If the game knows the word and it is not one: −8.',
      GRAMMAR,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'QUIET is an adjective: +18.', word: 'QUIET', charmAt: 0, context: { parts: { QUIET: 'anv' } }, expect: 32 },
      { note: 'TABLE is not: −8.', word: 'TABLE', charmAt: 0, context: { parts: { TABLE: 'nv' } }, expect: -1 },
    ],
  },
  echo: {
    rules: [
      'If the word this tile is in has the same letter twice in a row (LETTER, BOOK, FEED): +14. Otherwise −6.',
      'The two letters must be side by side. EASE has two Es, but apart, so it does not count.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'BOOK: a double O. +14.', word: 'BOOK', charmAt: 0, expect: 24 },
      { note: 'BAKE: no letter doubled. −6.', word: 'BAKE', charmAt: 0, expect: 4 },
    ],
  },
  bookend: {
    rules: [
      'If the word this tile is in starts and ends with the same letter (TROUT, SHIPS, DEAD): +16. Otherwise −6.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'TROUT: T at both ends. +16.', word: 'TROUT', charmAt: 1, expect: 21 },
      { note: 'TRAIN: T and N. −6.', word: 'TRAIN', charmAt: 1, expect: -1 },
    ],
  },
  compass: {
    rules: [
      'If you place your tiles in a column, reading downwards: +12. In a row, reading across: −6.',
      'It is about the direction you laid your tiles, not about which words formed.',
      'A single tile on its own always counts as across, even when the word it makes runs down.',
      FLAT,
    ],
    examples: [
      { note: 'Played downwards: +12.', word: 'MAPLE', charmAt: 0, down: true, expect: 21 },
      { note: 'The same word across: −6.', word: 'MAPLE', charmAt: 0, expect: 3 },
    ],
  },
  manner: {
    rules: [
      'If the word is an adverb (a how word: QUICKLY, SOON, VERY): +20. If the game knows the word and it is not an adverb: −7.',
      GRAMMAR,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'SOON is an adverb: +20.', word: 'SOON', charmAt: 0, context: { parts: { SOON: 'r' } }, expect: 24 },
      { note: 'MOON is not: −7.', word: 'MOON', charmAt: 0, context: { parts: { MOON: 'nv' } }, expect: -1 },
    ],
  },
  janus: {
    rules: [
      'If the word can be more than one part of speech (RUN is a noun and a verb; LIGHT is a noun, verb and adjective): +24.',
      'If the game knows the word and it is only one part of speech: −8.',
      GRAMMAR,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'LIGHT: noun, verb and adjective. +24.', word: 'LIGHT', charmAt: 0, context: { parts: { LIGHT: 'nva' } }, expect: 33 },
      { note: 'TABLE, as the game knows it, is only a noun: −8.', word: 'TABLE', charmAt: 0, context: { parts: { TABLE: 'n' } }, expect: -1 },
      {
        note: 'MUSH played down onto VELLUM, the charm on the S, making VELLUMS too: the S is in both words, so both are judged. MUSH, noun and verb, +24; VELLUMS, only a noun, −8.',
        word: 'MUSH',
        charmAt: 2,
        down: true,
        row: 5,
        col: 10,
        board: [{ word: 'VELLUM', row: 7, col: 4 }],
        context: { parts: { MUSH: 'nv', VELLUMS: 'n' } },
        expect: 39,
      },
    ],
  },
  serpent: {
    rules: [
      'If no letter appears twice anywhere in the word this tile is in: +16. If any letter repeats, even far apart: −7.',
      'It is roughly the opposite of Echo: a word with a doubled letter always fails here.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'PLANET: six different letters. +16.', word: 'PLANET', charmAt: 0, expect: 24 },
      { note: 'BANANA: A and N repeat. −7.', word: 'BANANA', charmAt: 0, expect: 1 },
    ],
  },
  thorn: {
    rules: [
      'If the word this tile is in has three consonants in a row somewhere (STRAP, SCRAPE, NIGHTS): +18. Otherwise −7.',
      'Y counts as a consonant here, so HYGIENE (H, Y, G) and RHYTHM both have three in a row.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'STRAP: S, T, R in a row. +18.', word: 'STRAP', charmAt: 0, expect: 25 },
      { note: 'PLANE: never three in a row. −7.', word: 'PLANE', charmAt: 0, expect: 0 },
    ],
  },
  mirror: {
    rules: [
      'If the word this tile is in is 3 letters or more and reads the same backwards (LEVEL, KAYAK, POP): +40. Otherwise −4.',
      'Only about a hundred playable words qualify, which is why the prize is big and the fine is small.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'LEVEL reads the same backwards: +40.', word: 'LEVEL', charmAt: 0, expect: 50 },
      { note: 'LEVER does not: −4.', word: 'LEVER', charmAt: 0, expect: 6 },
    ],
  },
  retrograde: {
    rules: [
      'Any word this tile is in may be read backwards: lay down TAC, and it counts, because CAT is a word.',
      'A word that only works backwards: +8. A word that only works forwards: −6, for not using it.',
      'A word both ways (DOG and GOD, or LEVEL): nothing either way.',
      'The word goes in the log as it was laid, TAC. A word this house bans stays banned backwards.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'TAC is CAT backwards: it counts, +8.', word: 'TAC', charmAt: 0, context: { words: ['CAT'] }, expect: 13 },
      { note: 'CAT forwards, the tile wasted: −6.', word: 'CAT', charmAt: 0, context: { words: ['CAT'] }, expect: -1 },
      { note: 'DOG is GOD backwards too: nothing either way.', word: 'DOG', charmAt: 0, context: { words: ['DOG', 'GOD'] }, expect: 5 },
    ],
  },
  ascent: {
    rules: [
      'If the word this tile is in is 3 letters or more and its letters never go backwards through the alphabet (ALMOST, BILLOWY, CHINTZ): +30. Otherwise −5.',
      'A repeated letter is fine: in BILLOWY the second L is not going backwards.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'ALMOST: A, L, M, O, S, T, always onwards. +30.', word: 'ALMOST', charmAt: 0, expect: 38 },
      { note: 'TRAIN: R comes before T. −5.', word: 'TRAIN', charmAt: 0, expect: 0 },
      {
        note: 'ENS played down off EQUINE, making EQUINES: judged on ENS, the word the tile is in. E, N, S climbs, so +30.',
        word: 'ENS',
        charmAt: 0,
        down: true,
        row: 5,
        col: 10,
        blankAt: [2],
        board: [{ word: 'EQUINE', row: 7, col: 4 }],
        expect: 47,
      },
    ],
  },
  weave: {
    rules: [
      'If your play makes more than one word: +16. If it makes only one: −8.',
      'More than one word means your tiles also formed at least one crossing word with what was already on the board, not just a word hung off the end of another.',
      'It counts the whole play, not just the word this tile is in.',
      FLAT,
    ],
    examples: [
      {
        note: 'IT is on the board. SO played down beside it also makes ITS: two words. +16.',
        word: 'SO',
        charmAt: 1,
        down: true,
        row: 7,
        col: 8,
        board: [{ word: 'IT', row: 7, col: 6 }],
        expect: 21,
      },
      { note: 'One word on its own: −8.', word: 'PLANE', charmAt: 0, expect: -1 },
    ],
  },
  sentinel: {
    rules: [
      'If the square this tile lands on has a bonus (double or triple letter, double or triple word, the centre star, or a quad square): +14. On a plain square or a half square: −7.',
      'Only this tile’s own square counts. Where the rest of the word lands does not matter.',
      'The square also does its normal job on the letter or word.',
      FLAT,
    ],
    examples: [
      { note: 'The tile on a double letter square: +14, and the letter doubles too.', word: 'CAT', charmAt: 0, squares: { 0: 'd' }, expect: 22 },
      { note: 'On a plain square: −7.', word: 'CAT', charmAt: 0, expect: -2 },
    ],
  },
  cascade: {
    rules: [
      'Counts the tiles you put down this turn: 3 or fewer: −8. Exactly 4: nothing. 5: +6. 6: +12. 7: +18.',
      'Only tiles you place count, not letters already on the board.',
      'All 7 also earns the usual 50-point bingo on top.',
      FLAT,
    ],
    examples: [
      { note: '5 tiles: +6.', word: 'PLANE', charmAt: 0, expect: 13 },
      { note: '3 tiles: −8.', word: 'CAT', charmAt: 0, expect: -3 },
    ],
  },
  humble: {
    rules: [
      'Looks at every other letter in the word this tile is in. If every one of them is a 1-point letter: +26. If any is worth more: −6.',
      'The 1-point letters are A, E, I, L, N, O, R, S, T and U.',
      'The tile’s own letter is left out (one copy of it), so a Humble Z is judged only on the letters around it.',
      'A blank counts as the letter it stands for.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'ZONE with Humble on the Z: the others (O, N, E) are all 1-pointers. +26.', word: 'ZONE', charmAt: 0, expect: 39 },
      { note: 'BONE with Humble on the O: B is worth 3. −6.', word: 'BONE', charmAt: 1, expect: 0 },
    ],
  },
  hoard: {
    rules: [
      'If another letter in the word this tile is in is a J, Q, X or Z: +24. If none is: −6.',
      'The tile’s own letter is left out (one copy of it), so a Hoard on the Q itself does not count the Q.',
      'A blank counts as the letter it stands for.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'QUIT with Hoard on the I: the Q is there. +24.', word: 'QUIT', charmAt: 2, expect: 37 },
      { note: 'QUIT with Hoard on the Q: its own Q does not count. −6.', word: 'QUIT', charmAt: 0, expect: 7 },
    ],
  },
  jumble: {
    rules: [
      'If the letters of the word this tile is in can be rearranged into a different real word (LISTEN and SILENT, EARTH and HEART): +16. Otherwise −7.',
      'It uses every letter, exactly once each.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'LISTEN also spells SILENT: +16.', word: 'LISTEN', charmAt: 0, context: { anagram: true }, expect: 22 },
      { note: 'RHYTHM spells nothing else: −7.', word: 'RHYTHM', charmAt: 0, context: { anagram: false }, expect: 10 },
    ],
  },
  mute: {
    rules: [
      'If the word this tile is in has no E anywhere in it: +12. If it has one: −10.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'PLANT, no E: +12.', word: 'PLANT', charmAt: 0, expect: 19 },
      { note: 'PLANE has an E: −10.', word: 'PLANE', charmAt: 0, expect: -3 },
    ],
  },
  heartwood: {
    rules: [
      'Looks at the line of tiles through this tile: its row or its column, whichever is longer, counting tiles already on the board. If they are the same length, the row.',
      'If that line has an odd number of letters and this tile is exactly in the middle: +15. Anywhere else: −6.',
      'A line with an even number of letters has no middle, so it always costs.',
      FLAT,
    ],
    examples: [
      { note: 'CAT with Heartwood on the A, the middle of three: +15.', word: 'CAT', charmAt: 1, expect: 20 },
      { note: 'CART has four letters and no middle: −6.', word: 'CART', charmAt: 1, expect: 0 },
    ],
  },
  magpie: {
    rules: [
      'Looks at the line of tiles through this tile (its row or column, whichever is longer) and counts the tiles in it that were already on the board before your turn.',
      '0 or 1 of them: −8. 2: +5. 3: +10. Each one more: another +5.',
      'So it wants you to build through what is already there.',
      FLAT,
    ],
    examples: [
      {
        note: 'ON is on the board. BONE runs through both its tiles: 2 old tiles, +5.',
        word: 'BONE',
        charmAt: 0,
        row: 7,
        col: 6,
        board: [{ word: 'ON', row: 7, col: 7 }],
        expect: 11,
      },
      { note: 'A word on an empty patch of board: −8.', word: 'PLANE', charmAt: 0, expect: -1 },
    ],
  },
  chain: {
    rules: [
      'Looks at the most recent play by somebody else (passes and swaps are skipped) and the longest word it made.',
      'If the longest word your play makes starts with the same letter as that word: +22. If not: −4.',
      'If nobody else has played a word yet this game: nothing.',
      LONGEST,
      FLAT,
    ],
    examples: [
      { note: 'Last play was STONE. SHIP starts with S too: +22.', word: 'SHIP', charmAt: 0, context: { previousPlay: { score: 10, word: 'STONE' } }, expect: 31 },
      { note: 'Last play was STONE. BOAT does not: −4.', word: 'BOAT', charmAt: 0, context: { previousPlay: { score: 10, word: 'STONE' } }, expect: 2 },
    ],
  },
  rival: {
    rules: [
      'Compares your play with the most recent play by somebody else (passes and swaps are skipped).',
      'Both sides are the whole play: words, other charms and the bingo bonus. Only this tile’s own +14 or −10 is left out.',
      'If yours is higher: +14. If it is equal or lower: −10.',
      'If nobody else has played a word yet this game: nothing.',
      FLAT,
    ],
    examples: [
      { note: 'They scored 10. QUARTZ is worth 24: +14.', word: 'QUARTZ', charmAt: 3, context: { previousPlay: { score: 10, word: 'STONE' } }, expect: 38 },
      { note: 'They scored 10. CAT is worth 5: −10.', word: 'CAT', charmAt: 0, context: { previousPlay: { score: 10, word: 'STONE' } }, expect: -5 },
    ],
  },
  underdog: {
    rules: [
      'Compares your score with everybody else’s, as they stand before this play.',
      'If you are last, or tied for last: +18. If you are first, or tied for first: −10. Anywhere in between: nothing.',
      'If every score is the same (the start of a game): nothing.',
      'In a two-player game you are always first or last unless you are tied.',
      FLAT,
    ],
    examples: [
      { note: 'You have 40; the others have 90 and 70. Last: +18.', word: 'CAT', charmAt: 0, context: { standings: { mine: 40, others: [90, 70] } }, expect: 23 },
      { note: 'You have 120; the others 90 and 70. First: −10.', word: 'CAT', charmAt: 0, context: { standings: { mine: 120, others: [90, 70] } }, expect: -5 },
      { note: 'You have 80, between 90 and 70: nothing.', word: 'CAT', charmAt: 0, context: { standings: { mine: 80, others: [90, 70] } }, expect: 5 },
    ],
  },
  bloomer: {
    rules: [
      'Worth 16, minus 1 for every 3 tiles still in the bag (the bag count divided by 3, rounded down), but never less than −10.',
      'So it is at its best once the bag is empty: 0 tiles gives +16, 30 tiles gives +6, 48 tiles gives 0, and 78 or more gives −10.',
      'The count used is the bag as it stands when you play, before you draw.',
      FLAT,
    ],
    examples: [
      { note: 'The bag is empty: +16.', word: 'CAT', charmAt: 0, context: { bagCount: 0 }, expect: 21 },
      { note: '30 tiles left: 16 − 10 = +6.', word: 'CAT', charmAt: 0, context: { bagCount: 30 }, expect: 11 },
      { note: '80 tiles left: bottoms out at −10.', word: 'CAT', charmAt: 0, context: { bagCount: 80 }, expect: -5 },
    ],
  },
  potato: {
    rules: [
      'Counts your own turns since you drew the tile. The turn right after you draw it is turn 1. Other players’ turns do not count.',
      'Played on turn 1 or 2: +12. Turn 3: −5. Turn 4: −10. Each turn after that: another −5.',
      'A tile in your opening rack counts as drawn at the start of the game. The note under your tiles shows which turn you are on.',
      FLAT,
    ],
    examples: [
      { note: 'Played on your first turn holding it: +12.', word: 'CAT', charmAt: 0, context: { heldTurns: { potato: 1 } }, expect: 17 },
      { note: 'Held until your fourth turn: −10.', word: 'CAT', charmAt: 0, context: { heldTurns: { potato: 4 } }, expect: -5 },
    ],
  },
  quickdraw: {
    rules: [
      'Your turn starts when the move before it was made (or when the game started).',
      'Played within 60 seconds of that: +15. Between 60 and 120 seconds: nothing. After 120 seconds: −10.',
      'It is measured when you press Play, so time spent arranging tiles counts.',
      FLAT,
    ],
    examples: [
      { note: 'Played after 40 seconds: +15.', word: 'CAT', charmAt: 0, context: { turnSeconds: 40 }, expect: 20 },
      { note: 'After 90 seconds: nothing.', word: 'CAT', charmAt: 0, context: { turnSeconds: 90 }, expect: 5 },
      { note: 'After 3 minutes: −10.', word: 'CAT', charmAt: 0, context: { turnSeconds: 180 }, expect: -5 },
    ],
  },
  cursed: {
    rules: [
      'Costs 12 points the turn you play it, always. Nothing you do avoids it.',
      'The letter still scores its normal value in the word.',
      'The only choice is when: dump it on a turn where you are scoring well anyway, or where the loss hurts least.',
      FLAT,
    ],
    examples: [
      { note: 'CAT with the curse: 5 − 12.', word: 'CAT', charmAt: 0, expect: -7 },
      { note: 'Inside a big word the fine hurts less: 24 − 12.', word: 'QUARTZ', charmAt: 1, expect: 12 },
    ],
  },
  hex: {
    rules: [
      'Every word the tile is part of scores half.',
      PER_WORD,
      'It stacks with premium squares, so a double word square only brings the word back to normal.',
      FLOOR,
    ],
    examples: [
      { note: 'HOUSE, worth 8, halved to 4.', word: 'HOUSE', charmAt: 0, expect: 4 },
      { note: 'Over a double word square, ×2 × ½: back to 8.', word: 'HOUSE', charmAt: 0, squares: { 2: 'D' }, expect: 8 },
    ],
  },
  leaden: {
    rules: [
      'The tile’s letter is worth 0 points, whatever it is.',
      'A double or triple letter square under it does nothing (twice nothing is nothing).',
      'A word square under it still multiplies the rest of the word as usual.',
      'It is still a letter: it counts towards word length and every other rule.',
    ],
    examples: [
      { note: 'ZEBRA with Leaden on the Z: the Z is worth 0 instead of 10.', word: 'ZEBRA', charmAt: 0, expect: 6 },
      { note: 'Even on a triple letter square, still 0.', word: 'ZEBRA', charmAt: 0, squares: { 0: 't' }, expect: 6 },
    ],
  },
  // The batch of 2026-11-24.
  prime: {
    rules: [
      'If the total is a prime number (2, 3, 5, 7, 11, 13, 17, 19, 23 …): +14. If not: −7.',
      SUM,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'CAT adds up to 3 + 1 + 1 = 5, a prime: +14.', word: 'CAT', charmAt: 0, expect: 19 },
      { note: 'FISH adds up to 4 + 1 + 1 + 4 = 10, not a prime: −7.', word: 'FISH', charmAt: 0, expect: 3 },
    ],
  },
  square: {
    rules: [
      'If the total is a perfect square (1, 4, 9, 16, 25, 36 …): +24. If not: −5.',
      SUM,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'TREE adds up to 4, which is 2 × 2: +24.', word: 'TREE', charmAt: 0, expect: 28 },
      { note: 'CATS adds up to 6: −5.', word: 'CATS', charmAt: 0, expect: 1 },
    ],
  },
  triangle: {
    rules: [
      'If the total is a triangular number (1, 3, 6, 10, 15, 21, 28, 36 …, the sums 1 + 2 + 3 + …): +20. If not: −6.',
      SUM,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'FOXES adds up to 4 + 1 + 8 + 1 + 1 = 15, which is 1 + 2 + 3 + 4 + 5: +20.', word: 'FOXES', charmAt: 0, expect: 35 },
      { note: 'FROG adds up to 8: −6.', word: 'FROG', charmAt: 0, expect: 2 },
    ],
  },
  fibonacci: {
    rules: [
      'If the total is a Fibonacci number (1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, each the sum of the two before): +20. If not: −6.',
      SUM,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'FROG adds up to 4 + 1 + 1 + 2 = 8: +20.', word: 'FROG', charmAt: 0, expect: 28 },
      { note: 'SNAKE adds up to 9: −6.', word: 'SNAKE', charmAt: 0, expect: 3 },
    ],
  },
  lucky: {
    rules: [
      'If the total divides by 7 (7, 14, 21, 28 …): +28. If not: −5.',
      SUM,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'BIRD adds up to 3 + 1 + 1 + 2 = 7: +28.', word: 'BIRD', charmAt: 0, expect: 35 },
      { note: 'FROG adds up to 8: −5.', word: 'FROG', charmAt: 0, expect: 3 },
    ],
  },
  zigzag: {
    rules: [
      'If the word this tile is in has four letters or more, and vowels and consonants take turns all the way along it (never two vowels together, never two consonants): +30. If not: −4.',
      'A word under four letters always costs.',
      VOWELS,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'BANANA: B-A-N-A-N-A, taking turns all the way: +30.', word: 'BANANA', charmAt: 0, expect: 38 },
      { note: 'PLANT starts PL, two consonants together: −4.', word: 'PLANT', charmAt: 0, expect: 3 },
    ],
  },
  lantern: {
    rules: [
      'If the word this tile is in begins with a vowel: +22. If it begins with a consonant: −5.',
      'The tile does not have to be the first letter itself.',
      VOWELS,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'APPLE begins with A: +22.', word: 'APPLE', charmAt: 1, expect: 31 },
      { note: 'PEAR begins with P: −5.', word: 'PEAR', charmAt: 1, expect: 1 },
    ],
  },
  duet: {
    rules: [
      'If the word this tile is in has two vowels side by side somewhere in it: +16. If not: −6.',
      VOWELS,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'BOAT has OA: +16.', word: 'BOAT', charmAt: 0, expect: 22 },
      { note: 'FROG has no two vowels together: −6.', word: 'FROG', charmAt: 0, expect: 2 },
    ],
  },
  stepping: {
    rules: [
      'If two letters side by side in the word this tile is in are next to each other in the alphabet, either way round (ST, TS, NO, ON, DE, HI …): +10. If none are: −8.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'STONE starts with ST: +10.', word: 'STONE', charmAt: 0, expect: 15 },
      { note: 'CAT: C and A are two apart, A and T further: −8.', word: 'CAT', charmAt: 0, expect: -3 },
    ],
  },
  typewriter: {
    rules: [
      'If the word this tile is in has four letters or more, and every one of them is on the same row of a keyboard: +36. If not: −3.',
      'The rows are QWERTYUIOP, ASDFGHJKL and ZXCVBNM.',
      'A word under four letters always costs, or TO and AS would pay every time.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'TYPE is all on the top row: +36.', word: 'TYPE', charmAt: 0, expect: 45 },
      { note: 'CATS takes C from the bottom row and A from the middle: −3.', word: 'CATS', charmAt: 0, expect: 3 },
    ],
  },
  rainbow: {
    rules: [
      'If the word this tile is in has at least three different vowels in it: +18. If not: −5.',
      'Two of the same vowel count once: TREE has only one.',
      VOWELS,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'AUDIO has four: A, U, I and O. +18.', word: 'AUDIO', charmAt: 0, expect: 24 },
      { note: 'TREE has only E: −5.', word: 'TREE', charmAt: 0, expect: -1 },
    ],
  },
  singular: {
    rules: [
      'If the word this tile is in does not end in S: +6. If it does: −14.',
      'It is there to make plurals cost, which are the easiest points in the game.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'CAT: +6.', word: 'CAT', charmAt: 0, expect: 11 },
      { note: 'CATS ends in S: −14.', word: 'CATS', charmAt: 0, expect: -8 },
    ],
  },
  balance: {
    rules: [
      'If exactly half the letters of the word this tile is in are vowels: +22. If not: −5.',
      'A word with an odd number of letters can never be exactly half, so it always costs.',
      VOWELS,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'BEAR: E and A are two vowels of four letters: +22.', word: 'BEAR', charmAt: 0, expect: 28 },
      { note: 'CAT has one vowel of three letters: −5.', word: 'CAT', charmAt: 0, expect: 0 },
    ],
  },
  hush: {
    rules: [
      'If the word this tile is in has SH, CH, TH, PH or WH in it, the two letters side by side: +28. If not: −4.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'SHIP has SH: +28.', word: 'SHIP', charmAt: 0, expect: 37 },
      { note: 'CAT has none of them: −4.', word: 'CAT', charmAt: 0, expect: 1 },
    ],
  },
  hermit: {
    rules: [
      'If the word this tile is in has five letters or more and only one vowel: +30. If not: −3.',
      VOWELS,
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'STRONG: six letters and only the O. +30.', word: 'STRONG', charmAt: 0, expect: 37 },
      { note: 'CAT is under five letters: −3.', word: 'CAT', charmAt: 0, expect: 2 },
    ],
  },
  plain: {
    rules: [
      'If the word this tile is in is an everyday word: +12. If it is a rarer one: −8.',
      'Everyday means common in ordinary writing: about once in every three thousand words or more often, as HOUSE, WATER and FRIEND are. The game keeps a list of how often every word turns up.',
      'It is the opposite of Scholar.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'HOUSE is an everyday word: +12.', word: 'HOUSE', charmAt: 0, context: { zipf: { HOUSE: 5.6 } }, expect: 20 },
      { note: 'JO is not: −8.', word: 'JO', charmAt: 0, context: { zipf: { JO: 1.9 } }, expect: 3 },
    ],
  },
  scholar: {
    rules: [
      'If the word this tile is in is one hardly anybody uses (seen less than about once in thirty million words, or never at all): +18. If it is more ordinary: −6.',
      'QI, ZA, XU and their friends are what it is for. The game keeps a list of how often every word turns up.',
      'It is the opposite of Plainspoken.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'QI is almost never seen outside Scrabble: +18.', word: 'QI', charmAt: 0, context: { zipf: { QI: 1.2 } }, expect: 29 },
      { note: 'HOUSE is far too ordinary: −6.', word: 'HOUSE', charmAt: 0, context: { zipf: { HOUSE: 5.6 } }, expect: 2 },
    ],
  },
  rhyme: {
    rules: [
      'Looks at the most recent play by somebody else (passes and swaps are skipped) and the longest word it made.',
      'If the word this tile is in ends in the same two letters as that word: +24. If not: −4.',
      'If nobody else has played a word yet this game: nothing.',
      IN_WORD,
      FLAT,
    ],
    examples: [
      { note: 'Last play was STONE. BONE ends in NE too: +24.', word: 'BONE', charmAt: 0, context: { previousPlay: { score: 10, word: 'STONE' } }, expect: 30 },
      { note: 'Last play was STONE. BOAT does not: −4.', word: 'BOAT', charmAt: 0, context: { previousPlay: { score: 10, word: 'STONE' } }, expect: 2 },
    ],
  },
  frontier: {
    rules: [
      'If this tile is played on a square on the outside edge of the board (the top or bottom row, or the left or right column): +12. Anywhere else: −6.',
      'Where the rest of the word lands does not matter, only this tile.',
      FLAT,
    ],
    examples: [
      { note: 'AT is on the top row. CAT, with the charm on the new C in the corner of the row: +12.', word: 'CAT', charmAt: 0, row: 0, col: 6, board: [{ word: 'AT', row: 0, col: 7 }], expect: 17 },
      { note: 'CAT in the middle of the board: −6.', word: 'CAT', charmAt: 0, expect: -1 },
    ],
  },
  gemini: {
    rules: [
      'If you put down another tile of the same letter this turn: +14. If not: −6.',
      'The other tile has to be one you lay now; one already on the board does not count. A blank counts as the letter it stands for.',
      FLAT,
    ],
    examples: [
      { note: 'TREE with the charm on one E: the other E is laid too. +14.', word: 'TREE', charmAt: 2, expect: 18 },
      { note: 'CAT has no two letters alike: −6.', word: 'CAT', charmAt: 0, expect: -1 },
    ],
  },
  vanguard: {
    rules: [
      'If this tile is the first letter of its word: +12. Anywhere else: −5.',
      'Where the tile is in two words, across and down, each is judged and each scores.',
      FLAT,
    ],
    examples: [
      { note: 'CAT with the charm on the C: +12.', word: 'CAT', charmAt: 0, expect: 17 },
      { note: 'CAT with the charm on the A: −5.', word: 'CAT', charmAt: 1, expect: 0 },
    ],
  },
  crossroads: {
    rules: [
      'If this tile ends up in a word across and in a word down, counting tiles already on the board: +14. If it is only in one: −6.',
      FLAT,
    ],
    examples: [
      { note: 'AT is across and O is under its T. AN, down from the A, puts the charmed N beside the O, making NO across as well: +14.', word: 'AN', charmAt: 1, down: true, row: 7, col: 7, board: [{ word: 'AT', row: 7, col: 7 }, { word: 'O', row: 8, col: 8 }], expect: 18 },
      { note: 'CAT on an empty board is only across: −6.', word: 'CAT', charmAt: 0, expect: -1 },
    ],
  },
};

/** The same for every finish: a flat bonus and nothing else. */
const finishHelp = (worth: number): CharmHelp => ({
  rules: [
    `Worth +${worth} ${worth === 1 ? 'point' : 'points'} the turn you play it. Nothing else changes.`,
    'The letter scores normally. Premium squares do not multiply the bonus.',
    'Finishes are mostly for looks: there is no way to play one wrong.',
  ],
  examples: [{ note: `CAT with the finish on the C: 5 + ${worth}.`, word: 'CAT', charmAt: 0, expect: 5 + worth }],
});

/** Everything the card says about one charm. Null for a charm with no help written. */
export function charmHelp(id: string): CharmHelp | null {
  const charm = TILE_CHARMS[id as TileCharmId];
  if (!charm) return null;
  if (charm.kind === 'finish') return finishHelp(charm.worth ?? 0);
  return HELP[id as TileCharmId] ?? null;
}

/** What is true of every charm, said once at the foot of each card. */
export const ALWAYS = [
  'A charm only works on the turn you play the tile. Once it is on the board it is an ordinary tile, and later words through it do not set it off again.',
  'You never have to play it. Swapping it back into the bag is always allowed, and it stays charmed for whoever draws it next.',
];

/** A premium square with no special in it, everywhere. */
const PLAIN: Premium[] = Array.from({ length: BOARD_SIZE * BOARD_SIZE }, () => '.');

export interface ExampleResult {
  check: MoveCheck;
  /** Each square of the played word: its letter, whether it was already down or a blank, and the premium under it. */
  cells: { letter: string; old: boolean; charm: boolean; premium: Premium; blank: boolean }[];
}

/** Score an example exactly as the game would. */
export function runExample(id: string, ex: HelpExample): ExampleResult {
  const board = emptyBoard();
  for (const w of ex.board ?? []) {
    [...w.word].forEach((letter, i) => {
      board[idx(w.row + (w.down ? i : 0), w.col + (w.down ? 0 : i))] = { letter, blank: false };
    });
  }

  const row = ex.row ?? (ex.down ? 7 - Math.floor(ex.word.length / 2) : 7);
  const col = ex.col ?? (ex.down ? 7 : 7 - Math.floor(ex.word.length / 2));
  const premiums = [...PLAIN];
  const placements: Placement[] = [];
  const cells: ExampleResult['cells'] = [];

  [...ex.word].forEach((letter, i) => {
    const r = row + (ex.down ? i : 0);
    const c = col + (ex.down ? 0 : i);
    const square = ex.squares?.[i] ?? '.';
    premiums[idx(r, c)] = square;
    const old = board[idx(r, c)] !== null;
    const blank = (ex.blankAt ?? []).includes(i);
    cells.push({ letter, old, charm: i === ex.charmAt, premium: square, blank });
    if (!old) {
      placements.push({ row: r, col: c, letter, blank, ...(i === ex.charmAt ? { charm: id } : {}) });
    }
  });

  const { parts, anagram, words, zipf, ...rest } = ex.context ?? {};
  const context: MoveContext = {
    ...rest,
    premiums,
    ...(parts ? { partsOf: (word: string) => parts[word] ?? null } : {}),
    ...(anagram !== undefined ? { hasAnagram: () => anagram } : {}),
    ...(zipf ? { zipf: (word: string) => zipf[word] ?? 0 } : {}),
  };
  const dictionary = words ? (word: string) => words.includes(word) : undefined;
  return { check: checkMove(board, placements, dictionary, context), cells };
}
