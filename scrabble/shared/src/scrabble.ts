/**
 * Scrabble, as rules rather than as a UI.
 *
 * Everything here is pure: given a board and a set of placements it says whether
 * the move is legal, which words it makes and what it scores. The server owns the
 * bag, the racks and whose turn it is; this module owns the part that is easy to
 * get subtly wrong, which is why it is separate and why verify-scrabble.ts can
 * exercise it without a game running.
 *
 * The board is a flat array of 225 cells indexed `row * 15 + col`, because every
 * operation here walks it in straight lines and a nested array would mean two
 * lookups per step for no benefit.
 */

import {
  WORDSMITH_BINGO,
  SQUARE_POINTS,
  openingBonus,
  openingsOf,
  wordsmithValue,
  SMITH_CHARMS,
  type OpeningBonus,
  type WordsmithPart,
} from './wordsmith.js';

export const BOARD_SIZE = 15;
export const RACK_SIZE = 7;
export const CENTRE = 7 * BOARD_SIZE + 7;

/** Bonus for laying all seven tiles in one move. */
export const BINGO_BONUS = 50;

/**
 * Premium squares, as the board is actually printed.
 *
 *   T triple word   t triple letter
 *   D double word   d double letter
 *   * centre (counts as a double word on the opening move)
 */
const PREMIUM_ROWS = [
  'T..d...T...d..T',
  '.D...t...t...D.',
  '..D...d.d...D..',
  'd..D...d...D..d',
  '....D.....D....',
  '.t...t...t...t.',
  '..d...d.d...d..',
  'T..d...*...d..T',
  '..d...d.d...d..',
  '.t...t...t...t.',
  '....D.....D....',
  'd..D...d...D..d',
  '..D...d.d...D..',
  '.D...t...t...D.',
  'T..d...T...d..T',
] as const;

export type Premium = '.' | 'd' | 't' | 'D' | 'T' | '*' | 'q' | 'Q' | 'h' | 'H';

export const PREMIUMS: readonly Premium[] = PREMIUM_ROWS.join('').split('') as Premium[];

/**
 * The special squares: one of each, dealt onto the board at the start of every game.
 *
 * Each takes the place of one printed premium, chosen at random. The two good ones
 * upgrade a triple, to a quadruple; the two bad ones spoil a double, to a half. So a
 * game gains a square worth reaching for and loses one that used to be, and a player
 * who plays onto the old colours without looking pays for it.
 *
 *   Q quadruple word, on a triple word    q quadruple letter, on a triple letter
 *   H half word, on a double word         h half letter, on a double letter
 */
export interface SpecialSquare {
  code: Premium;
  /** The printed premium it takes the place of. */
  replaces: Premium;
  name: string;
  good: boolean;
}

export const SPECIAL_SQUARES: readonly SpecialSquare[] = [
  { code: 'Q', replaces: 'T', name: 'Quadruple word score', good: true },
  { code: 'q', replaces: 't', name: 'Quadruple letter score', good: true },
  { code: 'H', replaces: 'D', name: 'Half word score', good: false },
  { code: 'h', replaces: 'd', name: 'Half letter score', good: false },
];

/** The board's premiums for one game: the printed ones, with that game's specials laid over them. */
export function premiumsFor(specials?: Readonly<Record<string, Premium>> | null): Premium[] {
  const layout = [...PREMIUMS];
  for (const [at, code] of Object.entries(specials ?? {})) {
    const i = Number(at);
    if (Number.isInteger(i) && i >= 0 && i < layout.length) layout[i] = code;
  }
  return layout;
}

/** Deal one of each special square onto a random printed premium of the kind it replaces. */
export function dealSpecialSquares(random: () => number = Math.random): Record<string, Premium> {
  const out: Record<string, Premium> = {};
  for (const special of SPECIAL_SQUARES) {
    const spots = PREMIUMS.map((p, i) => (p === special.replaces ? i : -1)).filter((i) => i >= 0);
    out[spots[Math.floor(random() * spots.length)]!] = special.code;
  }
  return out;
}

/*
 * House values, not tournament ones.
 *
 * J is 10 rather than 8 and V is 6 rather than 4. J is a tile people hold and never
 * place, so making it worth more makes finding somewhere to put it the good moment
 * it should be. V is the quiet problem — no two-letter word in English uses it, so
 * a V is dead weight in a way a J is not, and it was priced as though it were an F.
 *
 * Q was 15 for exactly as long as QI was banned. The two went together: raising Q
 * with QI legal makes the two-letter dump *better*, which is the opposite of what
 * the rise was for. QI came back, so Q goes back to 10 with it.
 */
export const LETTER_VALUES: Readonly<Record<string, number>> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 10, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 6, W: 4, X: 8, Y: 4, Z: 10,
};

/**
 * Words this house does not accept, whatever the dictionary says.
 *
 * Empty, and the mechanism stays anyway. ZA and QI were on it — two letters, a
 * premium square, twenty-odd points and a board left with nothing to build on —
 * and they are off it again because the people who play here would rather have
 * them. That is the right way for a house rule to end.
 *
 * The machinery is worth keeping for the next argument. A ban is checked as a rule
 * rather than by deleting words from the list, and checked before the dictionary,
 * so it does not depend on whether a word list loaded, and a polyglot tile cannot
 * smuggle a banned word back in under another language. Add a word here and all of
 * that still holds — verify-scrabble.ts puts one on the list temporarily to prove
 * it, so none of it rots while the list is empty.
 */
export const BANNED_WORDS: ReadonlySet<string> = new Set<string>();

/** '?' is a blank. Two of them, worth nothing, playable as any letter. */
export const TILE_DISTRIBUTION: Readonly<Record<string, number>> = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2,
  N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
  '?': 2,
};

/** A tile sitting on the board. */
export interface BoardTile {
  letter: string;
  /** True when it was played from a blank, and so scores nothing. */
  blank: boolean;
  /** Present when this tile was charmed; the shine stays after the play. */
  charm?: string;
}

export type Board = readonly (BoardTile | null)[];

export interface Placement {
  row: number;
  col: number;
  /** The letter it counts as. For a blank, the letter the player chose. */
  letter: string;
  blank: boolean;
  /**
   * The charm on this tile, if any. The server fills this in from its own
   * rack ledger before scoring — a client's claim about it is never trusted.
   */
  charm?: string;
}

/** One tile's contribution to one word, as it actually scored. */
export interface WordTilePart {
  letter: string;
  /** Points it put into the word, letter premiums and charms included. */
  value: number;
  /** The premium square it sat on, when that fired: d t D T or *, or a special: q Q h H. */
  premium?: string;
  /** The charm that fired on it, when one did. */
  charm?: string;
  blank?: boolean;
}

export interface WordFormed {
  word: string;
  score: number;
  /** The receipt: how each tile contributed, kept so a log can show it. */
  parts?: WordTilePart[];
  /** The combined word multiplier that applied, 1 when none did. */
  multiplier?: number;
  /** In a Wordsmith game: how the word's points came out (see wordsmith.ts). */
  smith?: WordsmithPart;
}

/** A flat charm bonus that landed on the move's total. */
export interface CharmFlat {
  charm: string;
  letter: string;
  amount: number;
  /**
   * For a charm that judges a word: the word it judged. A tile in two words is judged on
   * each, and has a flat for each. Absent on charms about the play as a whole.
   */
  word?: string;
  /** Why it paid or cost, in a few words: "a noun", "no doubled letter". */
  why?: string;
}

export type MoveCheck =
  | {
      ok: true;
      words: WordFormed[];
      score: number;
      flats: CharmFlat[];
      bingo: number;
      opening?: OpeningBonus;
      /** In a Wordsmith game: the premium squares tiles were laid on, and their points. */
      squarePoints?: { squares: string[]; points: number };
    }
  /** `notWords`: the move was laid out fine, but these are not words (see triesFor). */
  | { ok: false; error: string; notWords?: string[] };

export const emptyBoard = (): (BoardTile | null)[] =>
  Array.from({ length: BOARD_SIZE * BOARD_SIZE }, () => null);

/** The full 100-tile bag, unshuffled. */
export function freshBag(): string[] {
  const bag: string[] = [];
  for (const [letter, count] of Object.entries(TILE_DISTRIBUTION)) {
    for (let i = 0; i < count; i++) bag.push(letter);
  }
  return bag;
}

export const idx = (row: number, col: number): number => row * BOARD_SIZE + col;
export const inBounds = (row: number, col: number): boolean =>
  row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;

// ---------------------------------------------------------------------------
// Charmed tiles
// ---------------------------------------------------------------------------

/*
 * A few tiles in each game are charmed — stamped at the start with an effect
 * that fires on the play that places them, the same rule premium squares
 * follow. Charms travel as tokens: a charmed I lives in the bag and the rack
 * as "I#holo", so it is a distinct physical tile rather than a property of
 * the letter — exchange it and somebody else may draw it later, still shiny.
 * Everything that wants the letter goes through letterOf, and only the server
 * ever decides what a charm is worth.
 */

export type TileCharmId =
  | 'holo'
  | 'foil'
  | 'gilded'
  | 'sealed'
  | 'glass'
  | 'negative'
  | 'ember'
  | 'verdant'
  // Gambles: worth having, and worth thinking about before you play them.
  | 'wager'
  | 'frost'
  | 'tide'
  | 'keystone'
  | 'vow'
  | 'thicket'
  | 'totem'
  | 'sinew'
  | 'plume'
  | 'echo'
  | 'bookend'
  | 'compass'
  // Six more, each asking for something specific and fining you when it does not
  // arrive. The thresholds are measured rather than guessed — see the blurbs.
  | 'manner'
  | 'janus'
  | 'serpent'
  | 'thorn'
  | 'mirror'
  | 'ascent'
  // Lets a word run backwards: TAC is fine, because CAT is a word (2026-10-08).
  | 'retrograde'
  /*
   * Three of these five judge the board rather than the word, which nothing before
   * them did: where the tile lands, how many words the play makes, how much of your
   * rack you spent. A charm that reads the position is a different kind of decision
   * from one that reads a dictionary.
   */
  | 'weave'
  | 'sentinel'
  | 'cascade'
  | 'humble'
  | 'hoard'
  /*
   * Ten more. Four read the word or the board (jumble, mute, heartwood, magpie). The
   * other six read the game around the move, which nothing before them did: the last
   * play, the standings, the bag, the clock, and how long the tile has sat on a rack.
   */
  | 'jumble'
  | 'mute'
  | 'heartwood'
  | 'magpie'
  | 'chain'
  | 'rival'
  | 'underdog'
  | 'bloomer'
  | 'potato'
  | 'quickdraw'
  /*
   * The polyglot tiles. Dutch and German are the closest living relatives English
   * has; French is not related in the same way at all and shares more vocabulary than
   * either of them, because half of English came over with the Normans.
   */
  | 'dutch'
  | 'german'
  | 'french'
  | 'spanish'
  | 'italian'
  | 'tagalog'
  /*
   * The batch of 2026-11-24, which replaced every gamble before it: five about numbers,
   * for the table's mathematician, ten about the shape of a word, two about how common
   * it is, and five about where the tile goes.
   */
  | 'prime'
  | 'square'
  | 'triangle'
  | 'fibonacci'
  | 'lucky'
  | 'zigzag'
  | 'lantern'
  | 'duet'
  | 'stepping'
  | 'typewriter'
  | 'rainbow'
  | 'singular'
  | 'balance'
  | 'hush'
  | 'hermit'
  | 'plain'
  | 'scholar'
  | 'rhyme'
  | 'frontier'
  | 'gemini'
  | 'vanguard'
  | 'crossroads'
  // Curses. You want rid of these, and getting rid of them costs you something.
  | 'cursed'
  | 'hex'
  | 'leaden'
  /*
   * Finishes: the second class, and a much simpler one. They do nothing but shine and
   * add a point or two, which is the point — most of the pleasure of a charmed tile
   * is drawing it, and that pleasure does not need a rule attached. The charms with
   * rules stay worth reading; these are the easy ones in between.
   */
  | 'pearl'
  | 'copper'
  | 'jade'
  | 'rose'
  | 'citrine'
  | 'sapphire'
  | 'ruby'
  | 'emerald'
  | 'chrome'
  | 'opal'
  | 'prism'
  | 'aurora';

/**
 * What sort of charm it is, which is really a promise to the player.
 *
 * A boon is always worth something. A gamble depends on the word you put it in and
 * can go either way. A curse only ever costs you — the question is how cheaply you
 * can be rid of it, which is a decision, and decisions are the point.
 */
export type CharmKind = 'boon' | 'gamble' | 'curse' | 'finish';

export interface TileCharm {
  id: TileCharmId;
  name: string;
  /** What it does, in words a rack tooltip can hold. */
  blurb: string;
  kind: CharmKind;
  /**
   * The language this tile allows, as a two-letter code.
   *
   * On the charm rather than in the scorer, for the same reason `worth` is: adding a
   * sixth language should be an entry here and a word list, not another branch in the
   * middle of the rules.
   */
  speaks?: string;
  /**
   * Out of circulation, but not gone.
   *
   * A parked charm keeps its definition, its artwork and its page on /tiles; it
   * simply is not dealt into new bags. Deleting it instead would mean throwing
   * away the word lists and the styling to get it back later, and would break
   * any saved game still holding one.
   */
  parked?: boolean;
  /**
   * The most this charm pays when it lands right. The fox's Devour is worth half of it,
   * and nothing else reads it.
   *
   * For the charms that pay a flat number this is that number. For the ones that
   * multiply a word it is a judgement rather than a promise, because doubling a word is
   * worth whatever the word was. Finishes use their own worth instead, which says the
   * same thing once.
   */
  upside?: number;
  /**
   * Flat points, for finishes.
   *
   * Kept in the table rather than in the scorer so that adding a twelfth pretty tile
   * is one entry here and a few lines of CSS, instead of a thirteenth branch in the
   * middle of the scoring loop.
   */
  worth?: number;
}

export const TILE_CHARMS: Readonly<Record<TileCharmId, TileCharm>> = {
  holo: {
    id: 'holo',
    upside: 10,
    name: 'Holographic',
    blurb: 'Scores double its letter value.',
    kind: 'boon',
    parked: true,
  },
  foil: {
    id: 'foil',
    upside: 5,
    name: 'Foil',
    blurb: 'Worth +5 points when played.',
    kind: 'boon',
    parked: true,
  },
  gilded: {
    id: 'gilded',
    upside: 10,
    name: 'Gilded',
    blurb: 'Worth +10 points when played.',
    kind: 'boon',
    parked: true,
  },
  sealed: {
    id: 'sealed',
    upside: 20,
    name: 'Sealed',
    blurb: 'Doubles the whole word it lands in.',
    kind: 'boon',
    parked: true,
  },
  glass: {
    id: 'glass',
    upside: 15,
    name: 'Glass',
    blurb: 'Scores triple its letter value.',
    kind: 'boon',
    parked: true,
  },
  negative: {
    id: 'negative',
    upside: 10,
    name: 'Negative',
    blurb: 'Counts as 10 points, whatever the letter.',
    kind: 'boon',
    parked: true,
  },
  ember: {
    id: 'ember',
    upside: 30,
    name: 'Ember',
    blurb: 'Triples the whole word it lands in.',
    kind: 'boon',
    parked: true,
  },
  verdant: {
    id: 'verdant',
    upside: 8,
    name: 'Verdant',
    blurb: 'Grows: +1 point per letter of your longest word.',
    kind: 'boon',
    parked: true,
  },

  wager: {
    id: 'wager',
    upside: 20,
    name: 'Wager',
    blurb: 'Doubles the word if it runs to five letters. Halves it if not.',
    kind: 'gamble',
    parked: true,
  },
  frost: {
    id: 'frost',
    upside: 15,
    name: 'Frost',
    blurb: 'Halves the word it lands in. Adds 15 if the word runs to four letters.',
    kind: 'gamble',
    parked: true,
  },
  tide: {
    id: 'tide',
    upside: 18,
    name: 'Tide',
    blurb: '+3 for every vowel in your longest word, −3 for every consonant.',
    kind: 'gamble',
    parked: true,
  },

  keystone: {
    id: 'keystone',
    upside: 12,
    name: 'Keystone',
    blurb: 'Worth +4 for every letter past the fourth in your longest word.',
    kind: 'boon',
    parked: true,
  },
  /*
   * The id stays `vow` while the tile is called the Reckoning.
   *
   * Charms are stamped into saved games, so a game in progress on the server has
   * tiles carrying this id in racks and on the board. Renaming the id would leave
   * those tiles pointing at a charm that no longer exists — no name, no blurb, no
   * scoring branch — in the middle of somebody's turn. The name is the part anybody
   * sees; the id is a key, and keys are cheaper to leave alone than to migrate.
   */
  vow: {
    id: 'vow',
    upside: 20,
    name: 'Reckoning',
    blurb:
      'Worth +20, less every point you have scored on a two-letter play this game. Dumping adds up.',
    kind: 'gamble',
    parked: true,
  },
  thicket: {
    id: 'thicket',
    upside: 10,
    name: 'Thicket',
    blurb: '+10 in a word of five letters or more. −10 in one under four.',
    kind: 'gamble',
    parked: true,
  },

  /*
   * The conditional six: each asks something specific of the word it lands in, pays
   * well when it gets it and costs you when it does not. They are the answer to a
   * charm table where everything was a multiplier — a tile that says "put me in a
   * verb" makes you look at your rack differently, which a tile that says "+10" never
   * does.
   */
  totem: {
    id: 'totem',
    upside: 18,
    name: 'Totem',
    blurb: 'A thing, not a doing: +18 in a noun, −8 in a word that is not one. A word the grammar list does not know scores nothing either way.',
    kind: 'gamble',
    parked: true,
  },
  sinew: {
    id: 'sinew',
    upside: 18,
    name: 'Sinew',
    blurb: 'A doing: +18 in a verb, −8 in a word that is not one. A word the grammar list does not know scores nothing either way.',
    kind: 'gamble',
    parked: true,
  },
  plume: {
    id: 'plume',
    upside: 18,
    name: 'Plume',
    blurb: 'A describing: +18 in an adjective, −8 in a word that is not one. A word the grammar list does not know scores nothing either way.',
    kind: 'gamble',
    parked: true,
  },
  echo: {
    id: 'echo',
    upside: 14,
    name: 'Echo',
    blurb: '+14 if the word doubles a letter, as in LETTER. −6 if it never does.',
    kind: 'gamble',
    parked: true,
  },
  bookend: {
    id: 'bookend',
    upside: 16,
    name: 'Bookend',
    blurb: '+16 if the word ends on the letter it began with. −6 if not.',
    kind: 'gamble',
    parked: true,
  },
  compass: {
    id: 'compass',
    upside: 12,
    name: 'Compass',
    blurb: '+12 played downwards, −6 across.',
    kind: 'gamble',
    parked: true,
  },

  /*
   * The second wave, priced off how often each thing actually happens.
   *
   * Every one of these numbers was measured against the real dictionary and the
   * real part-of-speech table rather than chosen because it sounded fair. That
   * matters more than it sounds: the obvious version of the grammar tile here was
   * "pays if the word is only one part of speech", which reads like a nice ask and
   * turns out to be true of 82.6% of words — a bonus that always pays is not a
   * gamble, it is a gilded tile with extra text. Inverting it gives a real one.
   */
  manner: {
    id: 'manner',
    upside: 20,
    name: 'Manner',
    blurb: 'A how, not a what: +20 in an adverb, −7 in a word that is not one. A word the grammar list does not know scores nothing either way.',
    kind: 'gamble',
    parked: true,
  },
  janus: {
    id: 'janus',
    upside: 24,
    name: 'Janus',
    blurb: 'Two-faced: +24 if the word is more than one part of speech, −8 if it is only one. A word the grammar list does not know scores nothing either way.',
    kind: 'gamble',
    parked: true,
  },
  serpent: {
    id: 'serpent',
    upside: 16,
    name: 'Serpent',
    blurb: 'Sheds its skin: +16 if no letter repeats, −7 if any does.',
    kind: 'gamble',
    parked: true,
  },
  thorn: {
    id: 'thorn',
    upside: 18,
    name: 'Thorn',
    blurb: 'A thicket of consonants: +18 for three in a row, −7 without.',
    kind: 'gamble',
    parked: true,
  },
  mirror: {
    id: 'mirror',
    upside: 40,
    name: 'Mirror',
    blurb: 'Reads both ways: +40 for a palindrome, −4 for anything else.',
    kind: 'gamble',
    parked: true,
  },
  ascent: {
    id: 'ascent',
    upside: 30,
    name: 'Ascent',
    blurb: 'Never turns back: +30 if the letters climb in alphabetical order, −5 if not.',
    kind: 'gamble',
    parked: true,
  },

  weave: {
    id: 'weave',
    upside: 16,
    name: 'Weave',
    blurb: 'Rewards crossing: +16 if your play makes more than one word, −8 if it makes only one.',
    kind: 'gamble',
    parked: true,
  },
  sentinel: {
    id: 'sentinel',
    upside: 14,
    name: 'Sentinel',
    blurb: 'Wants high ground: +14 on a premium square, −7 on a plain one.',
    kind: 'gamble',
    parked: true,
  },
  cascade: {
    id: 'cascade',
    upside: 18,
    name: 'Cascade',
    blurb: 'Counts every tile you put down this turn, wherever it sits: +6 for each one past four, −8 for three or fewer.',
    kind: 'gamble',
    parked: true,
  },
  humble: {
    id: 'humble',
    upside: 26,
    name: 'Humble',
    blurb:
      'Common company only: +26 if every other letter in the word is worth one point, −6 if any is dearer. Its own letter never counts.',
    kind: 'gamble',
    parked: true,
  },
  hoard: {
    id: 'hoard',
    upside: 24,
    name: 'Hoard',
    blurb:
      'Wants expensive company: +24 if another letter in the word is a J, Q, X or Z, −6 if none is. Its own letter never counts.',
    kind: 'gamble',
    parked: true,
  },

  /*
   * The ten from the review. Rates are measured over the playable words of two to eight
   * letters, which is the band people actually lay; the ones that read the game rather
   * than the word are priced to be near even played blind and good played on purpose.
   */
  jumble: {
    id: 'jumble',
    upside: 16,
    name: 'Jumble',
    blurb: '+16 if its letters also spell another word, as LISTEN does SILENT. −7 if they do not.',
    kind: 'gamble',
    parked: true,
  },
  mute: {
    id: 'mute',
    upside: 12,
    name: 'Mute',
    blurb: 'No E anywhere: +12 in a word without one, −10 in a word with one.',
    kind: 'gamble',
    parked: true,
  },
  heartwood: {
    id: 'heartwood',
    upside: 15,
    name: 'Heartwood',
    blurb: '+15 as the exact middle letter of its word, −6 anywhere else.',
    kind: 'gamble',
    parked: true,
  },
  magpie: {
    id: 'magpie',
    upside: 20,
    name: 'Magpie',
    blurb:
      'Collects: +5 for each tile already on the board your word runs through after the first. −8 if it runs through one or none.',
    kind: 'gamble',
    parked: true,
  },
  chain: {
    id: 'chain',
    upside: 22,
    name: 'Chain',
    blurb: '+22 if your word starts with the letter the last word played by somebody else started with. −4 if not.',
    kind: 'gamble',
    parked: true,
  },
  rival: {
    id: 'rival',
    upside: 14,
    name: 'Rival',
    blurb: '+14 if your whole play, other charms and all, outscores the last play made by somebody else. −10 if it does not.',
    kind: 'gamble',
    parked: true,
  },
  underdog: {
    id: 'underdog',
    upside: 18,
    name: 'Underdog',
    blurb: '+18 played from last place, −10 played from first. Nothing in between.',
    kind: 'gamble',
    parked: true,
  },
  bloomer: {
    id: 'bloomer',
    upside: 16,
    name: 'Late bloomer',
    blurb: 'Worth more as the bag empties: +16 with it empty, 1 less for every 3 tiles still in it, down to −10.',
    kind: 'gamble',
    parked: true,
  },
  potato: {
    id: 'potato',
    upside: 12,
    name: 'Hot potato',
    blurb: '+12 played on one of your next two turns after you draw it. After that, −5 for every turn you kept it.',
    kind: 'gamble',
    parked: true,
  },
  retrograde: {
    id: 'retrograde',
    upside: 8,
    name: 'Retrograde',
    blurb: 'Its word may be read backwards: TAC counts, because CAT is a word. +8 for a word that only works backwards, −6 for one that only works forwards.',
    kind: 'gamble',
    parked: true,
  },
  quickdraw: {
    id: 'quickdraw',
    upside: 15,
    name: 'Quickdraw',
    blurb: '+15 played within a minute of your turn starting, −10 after two minutes.',
    kind: 'gamble',
    // Parked at Mason's request: a tile that rewards playing fast is the wrong ask at
    // this table, where a turn can sit while somebody makes tea. Parked rather than
    // deleted so a game still holding one goes on scoring it properly.
    parked: true,
  },

  dutch: {
    id: 'dutch',
    upside: 12,
    name: 'Nederlands',
    blurb: 'Your word may be Dutch while this tile is in it. +12 for one English has not got.',
    kind: 'boon',
    speaks: 'nl',
    parked: true,
  },
  german: {
    id: 'german',
    upside: 12,
    name: 'Deutsch',
    blurb: 'Your word may be German while this tile is in it. +12 for one English has not got.',
    kind: 'boon',
    speaks: 'de',
    parked: true,
  },
  french: {
    id: 'french',
    upside: 12,
    name: 'Français',
    blurb: 'Your word may be French while this tile is in it. +12 for one English has not got.',
    kind: 'boon',
    speaks: 'fr',
    parked: true,
  },
  spanish: {
    id: 'spanish',
    upside: 12,
    name: 'Español',
    blurb: 'Your word may be Spanish while this tile is in it. +12 for one English has not got.',
    kind: 'boon',
    speaks: 'es',
    parked: true,
  },
  italian: {
    id: 'italian',
    upside: 12,
    name: 'Italiano',
    blurb: 'Your word may be Italian while this tile is in it. +12 for one English has not got.',
    kind: 'boon',
    speaks: 'it',
    parked: true,
  },
  tagalog: {
    id: 'tagalog',
    upside: 12,
    name: 'Tagalog',
    blurb: 'Your word may be Tagalog while this tile is in it. +12 for one English has not got.',
    kind: 'boon',
    speaks: 'tl',
    parked: true,
  },

  /*
   * The batch of 2026-11-24, which took the place of every gamble above.
   *
   * Those are parked rather than deleted (a game still holding one goes on scoring it),
   * and these are priced the way they were: by how often each thing actually happens,
   * measured over the playable words of two to eight letters and again over the
   * everyday ones among them (Zipf 3 and up), which are closer to what gets played.
   * Pay and cost are set so a tile played blind comes out about even, and one played
   * on purpose comes out well ahead.
   *
   *   prime 33%   square 16%   triangle 22%   Fibonacci 21%   lucky seven 14%
   *   zigzag 10%  lantern 16%  duet 27%       stepping 42%    typewriter 1.5%
   *   rainbow 22% singular 73% balance 15%    hush 10%        hermit 7%
   *
   * The five about numbers all add the word up at face value: the letters as spelled,
   * house values, a blank counted as the letter it stands for, and no square or charm
   * changing it. One sum, so a player only has to learn to do it once.
   *
   * Two ideas did not survive measuring. "Hides a shorter word inside it" is true of
   * 94% of words, a bonus that always pays; and "an odd number of letters" is a coin
   * toss with nothing to decide.
   */
  prime: {
    id: 'prime',
    upside: 14,
    name: 'Prime',
    blurb: 'Add up the letters of its word at face value: +14 if the total is a prime number, −7 if not.',
    kind: 'gamble',
  },
  square: {
    id: 'square',
    upside: 24,
    name: 'Square',
    blurb: 'Add up the letters of its word at face value: +24 if the total is a perfect square (1, 4, 9, 16, 25…), −5 if not.',
    kind: 'gamble',
  },
  triangle: {
    id: 'triangle',
    upside: 20,
    name: 'Triangle',
    blurb: 'Add up the letters of its word at face value: +20 if the total is a triangular number (1, 3, 6, 10, 15, 21…), −6 if not.',
    kind: 'gamble',
  },
  fibonacci: {
    id: 'fibonacci',
    upside: 20,
    name: 'Fibonacci',
    blurb: 'Add up the letters of its word at face value: +20 if the total is a Fibonacci number (1, 2, 3, 5, 8, 13, 21, 34…), −6 if not.',
    kind: 'gamble',
  },
  lucky: {
    id: 'lucky',
    upside: 28,
    name: 'Lucky seven',
    blurb: 'Add up the letters of its word at face value: +28 if the total divides by 7, −5 if not.',
    kind: 'gamble',
  },
  zigzag: {
    id: 'zigzag',
    upside: 30,
    name: 'Zigzag',
    blurb: 'Vowel, consonant, vowel, consonant: +30 if its word of four or more letters never puts two of a kind together (BANANA, TOMATO). −4 if not.',
    kind: 'gamble',
  },
  lantern: {
    id: 'lantern',
    upside: 22,
    name: 'Lantern',
    blurb: '+22 if its word begins with a vowel, −5 if it begins with a consonant.',
    kind: 'gamble',
  },
  duet: {
    id: 'duet',
    upside: 16,
    name: 'Duet',
    blurb: '+16 if its word has two vowels side by side, as in BOAT or RAIN. −6 if not.',
    kind: 'gamble',
  },
  stepping: {
    id: 'stepping',
    upside: 10,
    name: 'Stepping stones',
    blurb: '+10 if two letters side by side in its word are neighbours in the alphabet, as ST in STONE or NO in KNOT. −8 if none are.',
    kind: 'gamble',
  },
  typewriter: {
    id: 'typewriter',
    upside: 36,
    name: 'Typewriter',
    blurb: '+36 if its word of four or more letters can be typed on one row of a keyboard (TYPE, FLAG, PRETTY). −3 if not.',
    kind: 'gamble',
  },
  rainbow: {
    id: 'rainbow',
    upside: 18,
    name: 'Rainbow',
    blurb: '+18 if its word has three different vowels or more, as in EQUATION. −5 if not.',
    kind: 'gamble',
  },
  singular: {
    id: 'singular',
    upside: 6,
    name: 'Singular',
    blurb: 'One of a kind: +6 if its word does not end in S, −14 if it does.',
    kind: 'gamble',
  },
  balance: {
    id: 'balance',
    upside: 22,
    name: 'Balance',
    blurb: '+22 if exactly half the letters of its word are vowels (BEAR, PIANOS). −5 if not.',
    kind: 'gamble',
  },
  hush: {
    id: 'hush',
    upside: 28,
    name: 'Hush',
    blurb: '+28 if its word has SH, CH, TH, PH or WH in it. −4 if not.',
    kind: 'gamble',
  },
  hermit: {
    id: 'hermit',
    upside: 30,
    name: 'Hermit',
    blurb: '+30 if its word runs to five letters or more with only one vowel, as STRENGTH does. −3 if not.',
    kind: 'gamble',
  },
  plain: {
    id: 'plain',
    upside: 12,
    name: 'Plainspoken',
    blurb: '+12 for an everyday word, the kind you would read in a newspaper. −8 for a rarer one.',
    kind: 'gamble',
  },
  scholar: {
    id: 'scholar',
    upside: 18,
    name: 'Scholar',
    blurb: '+18 for a word hardly anybody ever uses, the kind only Scrabble players know. −6 for a more ordinary one.',
    kind: 'gamble',
  },
  rhyme: {
    id: 'rhyme',
    upside: 24,
    name: 'Rhyme',
    blurb: '+24 if its word ends in the same two letters as the last word played by somebody else. −4 if not.',
    kind: 'gamble',
  },
  frontier: {
    id: 'frontier',
    upside: 12,
    name: 'Frontier',
    blurb: '+12 played on a square at the very edge of the board, −6 anywhere else.',
    kind: 'gamble',
  },
  gemini: {
    id: 'gemini',
    upside: 14,
    name: 'Gemini',
    blurb: '+14 if you put down another tile of the same letter this turn, −6 if not.',
    kind: 'gamble',
  },
  vanguard: {
    id: 'vanguard',
    upside: 12,
    name: 'Vanguard',
    blurb: '+12 as the first letter of its word, −5 anywhere else.',
    kind: 'gamble',
  },
  crossroads: {
    id: 'crossroads',
    upside: 14,
    name: 'Crossroads',
    blurb: '+14 if this tile ends up in a word both across and down, −6 if it is in only one.',
    kind: 'gamble',
  },

  cursed: {
    id: 'cursed',
    upside: 0,
    name: 'Cursed',
    blurb: 'Costs you 12 points when played.',
    kind: 'curse',
  },
  hex: {
    id: 'hex',
    upside: 0,
    name: 'Hexed',
    blurb: 'Halves the whole word it lands in.',
    kind: 'curse',
  },
  leaden: {
    id: 'leaden',
    upside: 0,
    name: 'Leaden',
    blurb: 'Counts as nothing, whatever the letter.',
    kind: 'curse',
  },

  pearl: {
    id: 'pearl',
    name: 'Pearl',
    blurb: 'Worth +1 point when played.',
    kind: 'finish',
    worth: 1,
  },
  copper: {
    id: 'copper',
    name: 'Copper',
    blurb: 'Worth +1 point when played.',
    kind: 'finish',
    worth: 1,
  },
  jade: {
    id: 'jade',
    name: 'Jade',
    blurb: 'Worth +1 point when played.',
    kind: 'finish',
    worth: 1,
  },
  rose: {
    id: 'rose',
    name: 'Rose gold',
    blurb: 'Worth +1 point when played.',
    kind: 'finish',
    worth: 1,
  },
  citrine: {
    id: 'citrine',
    name: 'Citrine',
    blurb: 'Worth +1 point when played.',
    kind: 'finish',
    worth: 1,
  },
  sapphire: {
    id: 'sapphire',
    name: 'Sapphire',
    blurb: 'Worth +2 points when played.',
    kind: 'finish',
    worth: 2,
  },
  ruby: {
    id: 'ruby',
    name: 'Ruby',
    blurb: 'Worth +2 points when played.',
    kind: 'finish',
    worth: 2,
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    blurb: 'Worth +2 points when played.',
    kind: 'finish',
    worth: 2,
  },
  chrome: {
    id: 'chrome',
    name: 'Chrome',
    blurb: 'Worth +2 points when played.',
    kind: 'finish',
    worth: 2,
  },
  opal: {
    id: 'opal',
    name: 'Opal',
    blurb: 'Worth +3 points when played.',
    kind: 'finish',
    worth: 3,
  },
  prism: {
    id: 'prism',
    name: 'Prism',
    blurb: 'Worth +3 points when played.',
    kind: 'finish',
    worth: 3,
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora',
    blurb: 'Worth +3 points when played.',
    kind: 'finish',
    worth: 3,
  },
};

export const CHARM_IDS = Object.keys(TILE_CHARMS) as TileCharmId[];

/** Every language some tile can call on, from the table rather than a second list. */
export const LANGUAGE_CODES = [
  ...new Set(CHARM_IDS.map((id) => TILE_CHARMS[id].speaks).filter((c): c is string => Boolean(c))),
];

/**
 * The ones with rules attached. Eight of these go in a bag, all different.
 *
 * Every one of them can cost you. That is the house rule for anything with a rule
 * attached: the finishes are the pure bonuses, a point or three and nothing to think
 * about, and everything else is a decision. So the tiles that could only ever help
 * are parked — Ember tripling a word for free, Gilded's flat ten, and Keystone, which
 * reads like a condition and is not one, since it bottoms out at nothing rather than
 * going negative. A tile that can only help is not a choice, it is a lottery win, and
 * eight of them in a bag decided games by who drew them.
 *
 * Parked charms are left out here and nowhere else. They keep their entry in
 * TILE_CHARMS, so a game saved while one was in play still scores it correctly and
 * /tiles still explains it — they are simply never dealt again until the flag comes
 * off. LANGUAGE_CODES deliberately still lists every language: the word lists have
 * to keep loading for exactly that in-flight case.
 */
export const COMPLEX_CHARM_IDS = CHARM_IDS.filter(
  (id) => TILE_CHARMS[id].kind !== 'finish' && !TILE_CHARMS[id].parked,
);

/** The charms a Wordsmith game deals, sized for its points (SMITH_CHARMS). */
export const SMITH_CHARM_IDS = Object.keys(SMITH_CHARMS) as TileCharmId[];

/** The ones that only shine. Drawn with repeats: two pearls in a bag is fine. */
export const FINISH_IDS = CHARM_IDS.filter((id) => TILE_CHARMS[id].kind === 'finish');

/**
 * How many finished tiles a fresh bag carries, on top of the charmed ones.
 *
 * Eight of a hundred, down from fourteen when the charms went up: the bag keeps about
 * the same share of special tiles overall, and more of that share now asks you to think.
 */
export const FINISHES_PER_GAME = 8;

/**
 * How many charmed tiles a fresh bag carries.
 *
 * Was two, which meant most games had none you ever saw, then eight. Fourteen, once the
 * pool reached thirty-five, so each charm turns up in about two games of five and a
 * rack usually holds one that changes how you play.
 */
export const CHARMS_PER_GAME = 14;

/** How far the keeper's slider goes, out of a bag of a hundred. */
export const CHARM_COUNT_MIN = 2;
export const CHARM_COUNT_MAX = 40;

/** The letter a rack or bag token stands for. Plain letters pass through. */
export const letterOf = (t: string): string => t[0] ?? t;

/** The charm on a token, if it carries a real one. */
export const charmOf = (t: string): TileCharmId | null => {
  const hash = t.indexOf('#');
  if (hash === -1) return null;
  const id = t.slice(hash + 1);
  return id in TILE_CHARMS ? (id as TileCharmId) : null;
};

export const charmToken = (letter: string, id: TileCharmId): string => `${letter}#${id}`;

/** What a finish is worth, or zero for anything that is not one. */
/**
 * What eating a charmed tile is worth beyond its letter: half of what the charm pays at
 * its best, rounded up. A finish counts its own worth. A curse is worth nothing, which
 * is its own small mercy: the fox may eat one for the letter alone and be rid of it.
 */
export const devourBonus = (charm: string | null | undefined): number => {
  if (!charm) return 0;
  const entry = TILE_CHARMS[charm as TileCharmId];
  if (!entry) return 0;
  return Math.ceil((entry.upside ?? entry.worth ?? 0) / 2);
};

export const finishWorth = (charm: string | undefined): number => {
  if (!charm) return 0;
  const entry = TILE_CHARMS[charm as TileCharmId];
  return entry?.kind === 'finish' ? (entry.worth ?? 0) : 0;
};

/** Value of a single tile as played. Blanks are worth nothing, always. */
/**
 * A word with the charmed tile's own letter taken out of it.
 *
 * The company a tile keeps, which is what the two letter-value charms judge. One
 * occurrence only, and only if it is there at all: the tile is in this word nearly
 * always, but a play can form a second word it does not sit in, and dropping every
 * matching letter would quietly punish a word for repeating it.
 */
const company = (word: string, letter: string): string => {
  const at = word.indexOf(letter);
  return at < 0 ? word : word.slice(0, at) + word.slice(at + 1);
};

/**
 * A word added up at face value, for the charms about numbers: the house letter values,
 * nothing else. Exported so the rack can show the sum the charm will be judging.
 */
export const letterTotal = (word: string): number =>
  [...word.toUpperCase()].reduce((sum, ch) => sum + (LETTER_VALUES[ch] ?? 0), 0);

const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  for (let k = 2; k * k <= n; k += 1) if (n % k === 0) return false;
  return true;
};
const isSquare = (n: number): boolean => n > 0 && Math.round(Math.sqrt(n)) ** 2 === n;
// n is triangular when 8n + 1 is a square: n = k(k + 1)/2.
const isTriangular = (n: number): boolean => n > 0 && isSquare(8 * n + 1);
const FIBONACCI = new Set([1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]);

/** The rows of a keyboard, for Typewriter. */
const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const VOWEL = /[AEIOU]/;

export const tileValue = (tile: BoardTile): number =>
  tile.blank ? 0 : (LETTER_VALUES[tile.letter] ?? 0);

/**
 * What a charm might need to know beyond the board.
 *
 * Only one charm uses this so far, and it is the reason the parameter exists at all:
 * a Vow pays out on how you have been playing all game, not on this move. Passed in
 * rather than reached for, because scoring a move stays a pure function of its
 * arguments — which is what lets the whole scoring table be checked by hand.
 */
export interface MoveContext {
  /**
   * This game's premium squares, specials included. Absent means the printed board,
   * which is what every game before the specials was played on.
   */
  premiums?: readonly Premium[];
  /**
   * Whether a word exists in another language.
   *
   * Passed in like the dictionary itself, because five word lists are a megabyte and a
   * half and belong on the server. Absent means the polyglot tiles simply do not widen
   * anything — the move is judged in English, which is the safe way to be wrong.
   */
  speaks?: (language: string, word: string) => boolean;
  /**
   * What parts of speech a word has: some of `n`, `v`, `a`, `r`, or null if unknown.
   *
   * Passed in rather than imported, because the table behind it is a third of a
   * megabyte and belongs on the server. Null is a real answer and not a failure: the
   * table covers thirty thousand of the 172,000 playable words, and a
   * charm must not punish somebody for playing a legal word this happens not to know.
   */
  partsOf?: (word: string) => string | null;
  /**
   * This player's earlier turns: the longest word laid, and what the turn scored.
   *
   * Per *play*, not per word: a two-letter cross word formed incidentally while
   * laying a seven-letter one is not a two-letter play, and should not be held
   * against somebody by a charm that is really about dumping Z and A on a triple.
   *
   * The score is the turn's total as the scoreboard recorded it, which is what the
   * Reckoning takes back — the points as they were actually gained, premiums and
   * charms and all, not a recount of the bare letters.
   */
  plays?: readonly { length: number; score: number }[];
  /** Whether a word's letters also spell a different word. For Jumble; absent, it scores nothing. */
  hasAnagram?: (word: string) => boolean;
  /**
   * The last play made by somebody else: its points and the word it is remembered by,
   * its longest. For Rival and Chain. Null or absent before anybody else has played,
   * when neither has anything to go on and both score nothing.
   */
  previousPlay?: { score: number; word: string } | null;
  /** Your score and everybody else's, before this move. For Underdog. */
  standings?: { mine: number; others: readonly number[] };
  /** Tiles left in the bag before this move draws. For Late bloomer. */
  bagCount?: number;
  /**
   * How common a word is in everyday English, as a Zipf frequency (3 is about once in
   * a million words, 6 is "the"); 0 for a word never seen. For Plainspoken and Scholar;
   * absent, they score nothing.
   */
  zipf?: (word: string) => number;
  /** Seconds since this turn began. For Quickdraw. */
  turnSeconds?: number;
  /**
   * For each charmed tile on the rack, which of your own turns this is since you drew
   * it: 1 on the first. For Hot potato; absent, a tile counts as freshly drawn.
   */
  heldTurns?: Partial<Record<TileCharmId, number>>;
  /**
   * Score the move Wordsmith's way (see wordsmith.ts): by the kind of word, not the
   * letters. `zipf` says how common a word is in everyday English.
   */
  wordsmith?: { zipf: (word: string) => number };
}

/*
 * The side-grades whose worth does not depend on the word, as functions of their own,
 * so that scoring a move and the rack's "worth right now" note are the same arithmetic
 * and cannot disagree.
 */

/** Late bloomer: +16 on an empty bag, one less for every three tiles in it, never below −10. */
export const bloomerWorth = (bagCount: number): number => Math.max(-10, 16 - Math.floor(bagCount / 3));

/** Underdog: +18 from last place (sharing it counts), −10 from first, and nothing when everybody is level. */
export const underdogWorth = (mine: number, others: readonly number[]): number => {
  if (others.length === 0 || others.every((o) => o === mine)) return 0;
  if (mine <= Math.min(...others)) return 18;
  if (mine >= Math.max(...others)) return -10;
  return 0;
};

/** Hot potato: +12 on the first or second turn after drawing it, then −5 for each turn past that. */
export const potatoWorth = (turn: number): number => (turn <= 2 ? 12 : -5 * (turn - 2));

/** Quickdraw: +15 inside a minute, −10 past two, nothing between. */
export const quickdrawWorth = (seconds: number): number => (seconds <= 60 ? 15 : seconds > 120 ? -10 : 0);

/**
 * Check a move and score it.
 *
 * `dictionary` is optional. Without one the shape of the move is still fully
 * validated — the words simply are not looked up, which is how the game is
 * played around a kitchen table when nobody can find the dictionary.
 */
export function checkMove(
  board: Board,
  placements: readonly Placement[],
  dictionary?: (word: string) => boolean,
  context?: MoveContext,
): MoveCheck {
  if (placements.length === 0) return { ok: false, error: 'No tiles placed.' };
  if (placements.length > RACK_SIZE) {
    return { ok: false, error: `You cannot place more than ${RACK_SIZE} tiles.` };
  }

  const layout = context?.premiums ?? PREMIUMS;
  const seen = new Set<number>();
  for (const p of placements) {
    if (!inBounds(p.row, p.col)) return { ok: false, error: 'A tile is off the board.' };
    const at = idx(p.row, p.col);
    if (seen.has(at)) return { ok: false, error: 'Two tiles on the same square.' };
    seen.add(at);
    if (board[at]) return { ok: false, error: 'That square is already taken.' };
    if (!/^[A-Z]$/.test(p.letter)) {
      /*
       * A blank arriving as "?" means the client placed one without asking which
       * letter it stands for. Worth its own message: `"?" is not a letter` is
       * true and tells a player nothing they can act on.
       */
      return {
        ok: false,
        error:
          p.blank || p.letter === '?'
            ? 'Choose which letter the blank stands for.'
            : `"${p.letter}" is not a letter.`,
      };
    }
  }

  const rows = new Set(placements.map((p) => p.row));
  const cols = new Set(placements.map((p) => p.col));
  const horizontal = rows.size === 1;
  const vertical = cols.size === 1;
  if (!horizontal && !vertical) {
    return { ok: false, error: 'All tiles must be in one row or one column.' };
  }

  // A board with nothing on it must be opened through the centre.
  const boardEmpty = board.every((cell) => cell === null);
  if (boardEmpty) {
    if (!placements.some((p) => idx(p.row, p.col) === CENTRE)) {
      return { ok: false, error: 'The first word must cover the centre square.' };
    }
  }

  // Merge the placements onto a working copy: everything below reads one board
  // rather than constantly asking "is this square new or old?".
  const next: (BoardTile | null)[] = [...board];
  for (const p of placements) {
    next[idx(p.row, p.col)] = { letter: p.letter, blank: p.blank, ...(p.charm ? { charm: p.charm } : {}) };
  }
  const isNew = (row: number, col: number): boolean => seen.has(idx(row, col));

  /** Every square of the unbroken line through a square, in one direction, on the merged board. */
  const spanThrough = (row: number, col: number, dr: number, dc: number): Array<[number, number]> => {
    let r = row;
    let c = col;
    while (inBounds(r - dr, c - dc) && next[idx(r - dr, c - dc)]) {
      r -= dr;
      c -= dc;
    }
    const cells: Array<[number, number]> = [];
    while (inBounds(r, c) && next[idx(r, c)]) {
      cells.push([r, c]);
      r += dr;
      c += dc;
    }
    return cells;
  };

  /*
   * Contiguity, checked on the merged board so existing tiles can fill the gaps
   * between the new ones. Playing T and E either side of an H already on the
   * board is legal and makes THE; playing T and E with a hole between them is
   * not.
   */
  if (horizontal) {
    const row = placements[0]!.row;
    const from = Math.min(...placements.map((p) => p.col));
    const to = Math.max(...placements.map((p) => p.col));
    for (let c = from; c <= to; c++) {
      if (!next[idx(row, c)]) return { ok: false, error: 'The word has a gap in it.' };
    }
  } else {
    const col = placements[0]!.col;
    const from = Math.min(...placements.map((p) => p.row));
    const to = Math.max(...placements.map((p) => p.row));
    for (let r = from; r <= to; r++) {
      if (!next[idx(r, col)]) return { ok: false, error: 'The word has a gap in it.' };
    }
  }

  // Every move after the first has to touch what is already there.
  if (!boardEmpty) {
    const touches = placements.some(({ row, col }) =>
      [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1],
      ].some(([r, c]) => inBounds(r!, c!) && board[idx(r!, c!)] !== null),
    );
    if (!touches) {
      return { ok: false, error: 'Your word must connect to a tile already on the board.' };
    }
  }

  /**
   * Walk out from a square in one direction to find the whole word through it.
   *
   * Returns null for a lone tile with nothing either side, since a single letter
   * is not a word and should not be scored or looked up as one.
   */
  // How many of each word's tiles were laid this turn, for Wordsmith's credit to the builder.
  const laidIn = new Map<WordFormed, number>();
  // And the longest stretch of each that was already on the board, which is the word it built on.
  const builtOn = new Map<WordFormed, string>();
  const wordThrough = (
    row: number,
    col: number,
    dr: number,
    dc: number,
  ): WordFormed | null => {
    let r = row;
    let c = col;
    while (inBounds(r - dr, c - dc) && next[idx(r - dr, c - dc)]) {
      r -= dr;
      c -= dc;
    }

    let word = '';
    let sum = 0;
    let multiplier = 1;
    let length = 0;
    let wagers = 0;
    let laid = 0;
    let oldRun = '';
    let longestOld = '';
    const parts: WordTilePart[] = [];

    while (inBounds(r, c) && next[idx(r, c)]) {
      const tile = next[idx(r, c)]!;
      const fresh = isNew(r, c);
      if (fresh) laid += 1;
      oldRun = fresh ? '' : oldRun + tile.letter;
      if (oldRun.length > longestOld.length) longestOld = oldRun;
      const premium = fresh ? layout[idx(r, c)]! : '.';
      let value = tileValue(tile);
      /*
       * Charms fire on the play that places them, exactly the rule premium
       * squares follow — so they stack the same way: the letter charms adjust
       * the tile before the square's own multiplier, and the word charms
       * behave like carrying a WORD SCORE square with you.
       */
      if (fresh && tile.charm === 'negative') value = 10;
      if (fresh && tile.charm === 'holo') value *= 2;
      if (fresh && tile.charm === 'glass') value *= 3;
      // Leaden is last of the value charms and wins outright: a leaden tile is worth
      // nothing however it got there, which is the whole of its miserable character.
      if (fresh && tile.charm === 'leaden') value = 0;
      if (fresh && tile.charm === 'sealed') multiplier *= 2;
      if (fresh && tile.charm === 'ember') multiplier *= 3;
      if (fresh && tile.charm === 'hex') multiplier *= 0.5;
      if (fresh && tile.charm === 'frost') multiplier *= 0.5;
      /*
       * Wager cannot be settled here: whether it doubles or halves depends on how long
       * the word turns out to be, and the word is still being walked. Noted now,
       * applied below once the length is known.
       */
      if (fresh && tile.charm === 'wager') wagers += 1;
      // Letter premiums apply only to the tile just placed on them; word
      // premiums multiply the whole word once.
      if (premium === 'd') value *= 2;
      else if (premium === 't') value *= 3;
      else if (premium === 'q') value *= 4;
      // Rounded down: a one-point letter on a half square is worth nothing, which is the point of it.
      else if (premium === 'h') value = Math.floor(value / 2);
      else if (premium === 'D' || premium === '*') multiplier *= 2;
      else if (premium === 'T') multiplier *= 3;
      else if (premium === 'Q') multiplier *= 4;
      else if (premium === 'H') multiplier *= 0.5;

      // The receipt, kept per tile so the log can show where the points came
      // from long after the board has moved on.
      parts.push({
        letter: tile.letter,
        value,
        ...(premium !== '.' ? { premium } : {}),
        ...(fresh && tile.charm ? { charm: tile.charm } : {}),
        ...(tile.blank ? { blank: true } : {}),
      });

      sum += value;
      word += tile.letter;
      length += 1;
      r += dr;
      c += dc;
    }

    if (length < 2) return null;

    /*
     * The gamble, settled now that the word is known. Five letters is the line: below
     * it the word is halved instead, so a wager is a tile you hold back for a long
     * word rather than one you dump in a two-letter join.
     */
    for (let w = 0; w < wagers; w += 1) multiplier *= length >= 5 ? 2 : 0.5;

    /*
     * Floored, because halving charms make this fractional. Integer multipliers are
     * unaffected, which is what keeps every score in the game before these existed
     * exactly what it was.
     */
    const formed: WordFormed = { word, score: Math.floor(sum * multiplier), parts, multiplier };
    laidIn.set(formed, laid);
    builtOn.set(formed, longestOld);
    return formed;
  };

  const words: WordFormed[] = [];

  // The main word, along the axis played.
  const main = horizontal
    ? wordThrough(placements[0]!.row, placements[0]!.col, 0, 1)
    : wordThrough(placements[0]!.row, placements[0]!.col, 1, 0);
  if (main) words.push(main);

  // Cross words, one per placed tile, perpendicular to the play. Kept against the tile
  // that made them as well, for the charms that judge the word their own tile is in.
  const crossOf = new Map<Placement, WordFormed>();
  for (const p of placements) {
    const cross = horizontal
      ? wordThrough(p.row, p.col, 1, 0)
      : wordThrough(p.row, p.col, 0, 1);
    if (cross) crossOf.set(p, cross);
    if (cross) words.push(cross);
  }

  if (words.length === 0) {
    return { ok: false, error: 'A single tile on its own is not a word.' };
  }

  /*
   * The languages on the board for this move, if any.
   *
   * A polyglot tile widens every word the move forms, not only the one it sits in.
   * That is a simplification and a deliberate one: the alternative is telling somebody
   * their German word counted but the two-letter crossing it did not, which is a worse
   * rule than a generous one.
   */
  const spoken = placements
    .map((p) => (p.charm ? TILE_CHARMS[p.charm as TileCharmId]?.speaks : undefined))
    .filter((code): code is string => Boolean(code));

  /*
   * The words a Retrograde tile is in, the main word and the one across it, which may
   * be read backwards. Only those: a backwards word is a stranger thing to be told
   * counted than a German one, and the tile should be in it.
   */
  const backwardsOk = new Set<string>();
  for (const p of placements) {
    if (p.charm !== 'retrograde') continue;
    if (main) backwardsOk.add(main.word);
    const cross = crossOf.get(p);
    if (cross) backwardsOk.add(cross.word);
  }
  const reversed = (word: string): string => [...word].reverse().join('');

  // A banned word stays banned backwards: the tile is not a way to smuggle one in.
  const banned = words
    .map((w) => w.word)
    .filter((w) => BANNED_WORDS.has(w) || (backwardsOk.has(w) && BANNED_WORDS.has(reversed(w))));
  if (banned.length > 0) {
    return {
      ok: false,
      error: `Not in this house: ${[...new Set(banned)].join(', ')}.`,
    };
  }

  if (dictionary) {
    const known = (word: string): boolean =>
      dictionary(word) ||
      (backwardsOk.has(word) && dictionary(reversed(word))) ||
      spoken.some((code) => context?.speaks?.(code, word) ?? false);
    const bad = words.map((w) => w.word).filter((w) => !known(w));
    if (bad.length > 0) {
      return {
        ok: false,
        error: `Not in the dictionary: ${[...new Set(bad)].join(', ')}.`,
        notWords: [...new Set(bad)],
      };
    }
  }

  /*
   * Wordsmith: every word scored again for the kind of word it is (wordsmith.ts), and
   * nothing multiplied: the premium squares are flat points instead (SQUARE_POINTS,
   * below). The main word is the one along the play, or the only word when a single
   * tile made just one across it.
   */
  if (context?.wordsmith) {
    const look = { isWord: (w: string) => (dictionary ? dictionary(w) : false), zipf: context.wordsmith.zipf };
    const first = main ?? words[0];
    for (const w of words) {
      const onto = builtOn.get(w);
      // A Retrograde word is worth what it reads as: TAC is CAT, not a very rare word.
      const backwards = backwardsOk.has(w.word) && !look.isWord(w.word) && look.isWord(reversed(w.word));
      const smith = wordsmithValue(backwards ? reversed(w.word) : w.word, look, {
        ...(w === first ? { laid: laidIn.get(w) ?? 0 } : { extra: true }),
        ...(onto && !backwards ? { onto } : {}),
      });
      w.smith = smith;
      w.score = Math.round(smith.value);
      w.multiplier = 1;
    }
  }

  let score = words.reduce((sum, w) => sum + w.score, 0);

  // And what the play opened up, beyond what one of its size usually does (wordsmith.ts).
  const opening = context?.wordsmith
    ? openingBonus(
        openingsOf((r, c) => board[idx(r, c)] !== null),
        openingsOf((r, c) => next[idx(r, c)] !== null),
        placements.length,
        board.every((cell) => cell === null),
      )
    : null;
  if (opening) score += opening.bonus;

  // The premium squares, as flat points in a Wordsmith game: once a tile, not once a word.
  const squaresHit = context?.wordsmith
    ? placements.map((p) => layout[idx(p.row, p.col)]!).filter((code) => code in SQUARE_POINTS)
    : [];
  const squarePoints =
    squaresHit.length > 0
      ? { squares: squaresHit, points: squaresHit.reduce((sum, code) => sum + SQUARE_POINTS[code]!, 0) }
      : null;
  if (squarePoints) score += squarePoints.points;

  // Flat charm bonuses land once per tile, on the total — they belong to the
  // tile, not to any of the words it happens to sit in. Verdant grows with
  // the move: a point per letter of the longest word it helped form.
  const longest = Math.max(...words.map((w) => w.word.length));
  const longestWord = words.reduce((best, w) => (w.word.length >= best.length ? w.word : best), '');

  /**
   * Every word a placed tile is in: the main word, and the word across it if there is
   * one. A charm that asks about a word asks about each of them, and pays or costs on
   * each: a tile in two words can come out ahead twice, behind twice, or one of each.
   */
  const wordsOf = (pl: Placement): string[] => {
    const out: string[] = [];
    if (main) out.push(main.word);
    const cross = crossOf.get(pl);
    if (cross) out.push(cross.word);
    return out.length > 0 ? out : [longestWord];
  };

  const PART_NAMES: Record<string, string> = { n: 'noun', v: 'verb', a: 'adjective', r: 'adverb', p: 'preposition' };
  const partsSaid = (parts: string): string => [...parts].map((t) => PART_NAMES[t] ?? t).join(' and ');
  const grammar = (word: string, want: string, pay: number, cost: number): [number, string] => {
    const parts = context?.partsOf?.(word) ?? null;
    if (parts == null) return [0, 'not in the grammar list'];
    return parts.includes(want) ? [pay, `a ${PART_NAMES[want]}`] : [cost, `not a ${PART_NAMES[want]}`];
  };

  /*
   * The charms that ask what a word is like, each answering for one word: what it pays
   * or costs, and why. Sizes and odds as they always were (see each charm's notes in
   * TILE_CHARMS); only now a tile in two words is asked about both.
   *
   * Three are about grammar, and have a third outcome the others do not: unknown. The
   * part-of-speech table does not know every playable word, and those score nothing
   * either way, rather than a charm confidently fining somebody for a word it has
   * never heard of.
   */
  /** A charm that adds its word up and asks one thing of the total. */
  const numberJudge = (id: string, test: (n: number) => boolean, pay: number, cost: number, what: string) => ({
    [id]: (w: string): [number, string] => {
      const n = letterTotal(w);
      return test(n) ? [pay, `adds up to ${n}, ${what}`] : [cost, `adds up to ${n}, not ${what}`];
    },
  });

  const WORD_JUDGES: Partial<Record<string, (word: string, letter: string) => [number, string]>> = {
    totem: (w) => grammar(w, 'n', 18, -8),
    sinew: (w) => grammar(w, 'v', 18, -8),
    plume: (w) => grammar(w, 'a', 18, -8),
    // Priced on the grammar list as it now is (WordNet with Moby): adverbs are 6.6% of
    // the words it knows, and words of two parts or more 12.4%.
    // Paid for going backwards, fined for not. A word both ways (DOG, GOD; LEVEL) is neither.
    retrograde: (w) => {
      if (!dictionary) return [0, 'no dictionary to read it in'];
      const back = [...w].reverse().join('');
      if (back === w) return [0, 'the same both ways'];
      const forwards = dictionary(w);
      const backwards = dictionary(back);
      if (forwards && backwards) return [0, `a word both ways (${back})`];
      if (backwards) return [8, `read backwards: ${back}`];
      return [-6, 'only a word forwards'];
    },
    manner: (w) => grammar(w, 'r', 20, -7),
    janus: (w) => {
      // A word wearing more than one hat: RUN is a noun and a verb, LIGHT three things.
      const parts = context?.partsOf?.(w) ?? null;
      if (parts == null) return [0, 'not in the grammar list'];
      return parts.length > 1 ? [24, partsSaid(parts)] : [-8, `only a ${partsSaid(parts)}`];
    },
    // Every letter but its own worth a point (its own excluded, or a Humble K was a dud).
    humble: (w, l) =>
      [...company(w, l)].every((ch) => (LETTER_VALUES[ch] ?? 0) <= 1) ? [26, 'all one-point letters'] : [-6, 'a dearer letter in it'],
    // And its mirror: one of the four dear letters, its own again excluded.
    hoard: (w, l) => (/[JQXZ]/.test(company(w, l)) ? [24, 'a J, Q, X or Z in it'] : [-6, 'no J, Q, X or Z']),
    serpent: (w) => (/(.)\1/.test(w) || new Set(w).size !== w.length ? [-7, 'a letter repeats'] : [16, 'no letter repeats']),
    // Three consonants running: STRAND, SCRAPE, TWELFTH.
    thorn: (w) => (/[^AEIOU]{3}/.test(w) ? [18, 'three consonants running'] : [-7, 'no three consonants running']),
    // A lottery ticket: only about a hundred playable words read the same backwards.
    mirror: (w) => (w.length >= 3 && w === [...w].reverse().join('') ? [40, 'reads the same backwards'] : [-4, 'not a palindrome']),
    // ALMOST, BILLOWY, CHINTZ: never a step back through the alphabet.
    ascent: (w) =>
      w.length >= 3 && [...w].every((ch, i, all) => i === 0 || all[i - 1]! <= ch)
        ? [30, 'its letters climb the alphabet']
        : [-5, 'its letters do not climb'],
    echo: (w) => (/(.)\1/.test(w) ? [14, 'a doubled letter'] : [-6, 'no doubled letter']),
    bookend: (w) => (w.length >= 2 && w[0] === w[w.length - 1] ? [16, 'begins and ends alike'] : [-6, 'begins and ends differently']),
    // About 30% of words are an anagram of another. Without the lookup it is inert.
    jumble: (w) => {
      const other = context?.hasAnagram;
      if (!other) return [0, 'no anagram list'];
      return other(w) ? [16, 'an anagram of another word'] : [-7, 'no anagram'];
    },
    // The commonest letter, and the hardest to go without.
    mute: (w) => (w.includes('E') ? [-10, 'an E in it'] : [12, 'no E']),
    // The batch of 2026-11-24 (see TILE_CHARMS for how each was priced).
    ...numberJudge('prime', isPrime, 14, -7, 'a prime'),
    ...numberJudge('square', isSquare, 24, -5, 'a perfect square'),
    ...numberJudge('triangle', isTriangular, 20, -6, 'a triangular number'),
    ...numberJudge('fibonacci', (n) => FIBONACCI.has(n), 20, -6, 'a Fibonacci number'),
    ...numberJudge('lucky', (n) => n % 7 === 0, 28, -5, 'a multiple of 7'),
    zigzag: (w) =>
      w.length >= 4 && [...w].every((ch, i) => i === 0 || VOWEL.test(ch) !== VOWEL.test(w[i - 1]!))
        ? [30, 'vowels and consonants take turns']
        : [-4, w.length < 4 ? 'under four letters' : 'two of a kind together'],
    lantern: (w) => (VOWEL.test(w[0]!) ? [22, `begins with ${w[0]}`] : [-5, `begins with ${w[0]}`]),
    duet: (w) => (/[AEIOU]{2}/.test(w) ? [16, 'two vowels side by side'] : [-6, 'no two vowels together']),
    // Either way about: ST and TS both count.
    stepping: (w) =>
      [...w].some((ch, i) => i > 0 && Math.abs(ch.charCodeAt(0) - w.charCodeAt(i - 1)) === 1)
        ? [10, 'alphabet neighbours side by side']
        : [-8, 'no alphabet neighbours together'],
    // Four letters at least: otherwise TO, WE and AS would make it a free 36.
    typewriter: (w) =>
      w.length >= 4 && KEY_ROWS.some((row) => [...w].every((ch) => row.includes(ch)))
        ? [36, 'one row of the keyboard']
        : [-3, w.length < 4 ? 'under four letters' : 'more than one row of the keyboard'],
    rainbow: (w) => {
      const n = new Set([...w].filter((ch) => VOWEL.test(ch))).size;
      return n >= 3 ? [18, `${n} different vowels`] : [-5, `${n} different vowel${n === 1 ? '' : 's'}`];
    },
    singular: (w) => (w.endsWith('S') ? [-14, 'ends in S'] : [6, 'does not end in S']),
    balance: (w) => {
      const n = [...w].filter((ch) => VOWEL.test(ch)).length;
      return n * 2 === w.length ? [22, 'half vowels, half not'] : [-5, `${n} vowel${n === 1 ? '' : 's'} in ${w.length}`];
    },
    hush: (w) => {
      const pair = ['SH', 'CH', 'TH', 'PH', 'WH'].find((d) => w.includes(d));
      return pair ? [28, `has ${pair} in it`] : [-4, 'no SH, CH, TH, PH or WH'];
    },
    hermit: (w) => {
      const n = [...w].filter((ch) => VOWEL.test(ch)).length;
      return w.length >= 5 && n === 1 ? [30, 'one vowel, five letters or more'] : [-3, w.length < 5 ? 'under five letters' : `${n} vowels`];
    },
    // Without the frequency list neither knows anything, and neither pays or costs.
    plain: (w) => {
      if (!context?.zipf) return [0, 'no word-frequency list'];
      return context.zipf(w) >= 3.5 ? [12, 'an everyday word'] : [-8, 'a rarer word'];
    },
    scholar: (w) => {
      if (!context?.zipf) return [0, 'no word-frequency list'];
      return context.zipf(w) < 1.5 ? [18, 'a rare word'] : [-6, 'too ordinary'];
    },
    rhyme: (w) => {
      const last = context?.previousPlay?.word.toUpperCase();
      if (!last) return [0, 'nothing to rhyme with yet'];
      return w.length >= 2 && w.slice(-2) === last.slice(-2) ? [24, `ends like ${last}`] : [-4, `does not end like ${last}`];
    },
    tide: (w) => {
      const soft = [...w].filter((c) => 'AEIOU'.includes(c)).length;
      const hard = w.length - soft;
      return [soft * 3 - hard * 3, `${soft} vowel${soft === 1 ? '' : 's'}, ${hard} consonant${hard === 1 ? '' : 's'}`];
    },
  };

  /** Where Rival's entries are in `flats`, to be settled once everything else is. */
  const rivals: number[] = [];
  const flats: CharmFlat[] = [];
  for (const p of placements) {
    // A Wordsmith game has its own, smaller sizes for the charms it deals (SMITH_CHARMS).
    const smithCharm = context?.wordsmith && p.charm ? SMITH_CHARMS[p.charm] : undefined;
    const judge = smithCharm
      ? (word: string): [number, string] => smithCharm.judge(word, dictionary)
      : p.charm
        ? WORD_JUDGES[p.charm]
        : undefined;
    if (judge) {
      for (const word of wordsOf(p)) {
        const [amount, why] = judge(word, p.letter);
        flats.push({ charm: p.charm!, letter: p.letter, amount, word, why });
      }
      continue;
    }
    if (p.charm === 'foil') flats.push({ charm: 'foil', letter: p.letter, amount: 5 });
    else if (p.charm === 'gilded') flats.push({ charm: 'gilded', letter: p.letter, amount: 10 });
    else if (p.charm === 'verdant') flats.push({ charm: 'verdant', letter: p.letter, amount: longest });
    // The gambles and the curse that pay out on the total rather than inside a word.
    /*
     * Frost pays only on a real word, and this is the second cut at it.
     *
     * It was a flat twenty with no condition, which broke in a way the number alone
     * does not show: halving costs you half the word, so the *gain* is largest when
     * the word is worthless. A four-point junk play banked eighteen — better than
     * Gilded, the best pure bonus in the game — and the downside did not arrive until
     * forty points, which most words never reach. It paid you to play badly.
     *
     * Fifteen, gated on four letters, puts the break-even around thirty and takes the
     * two-letter dump off the table entirely. Good on a modest word, bad on a strong
     * one, worthless on a junk one: a decision at last.
     */
    else if (p.charm === 'frost') {
      flats.push({ charm: 'frost', letter: p.letter, amount: longestWord.length >= 4 ? 15 : 0 });
    }
    else if (p.charm === 'cursed') flats.push({ charm: 'cursed', letter: p.letter, amount: -12 });
    /*
     * The three that pull towards longer words.
     *
     * Two-letter plays — JO, XU, AE on a premium — are good arithmetic and bad for
     * the game: they score well, cost nothing, and leave the board a crush of short
     * stubs with nowhere to build. These make length worth something. Keystone pays
     * per letter past the fourth, Thicket punishes the dump directly, and the
     * Reckoning takes back every point the dumps have earned all game.
     */
    else if (p.charm === 'weave') {
      /*
       * The first charm that judges the play rather than the word. `words` holds the
       * main word plus one per crossing, so more than one of them means the play was
       * woven into what was already there instead of hung off the end of it.
       */
      flats.push({ charm: 'weave', letter: p.letter, amount: words.length > 1 ? 16 : -8 });
    } else if (p.charm === 'sentinel') {
      // Where this tile landed, not where the word did. 27% of squares carry a
      // premium, and a player holding this one will be aiming at them.
      // A half square is not high ground.
      const square = layout[idx(p.row, p.col)];
      const high = square !== undefined && square !== '.' && square !== 'h' && square !== 'H';
      flats.push({ charm: 'sentinel', letter: p.letter, amount: high ? 14 : -7 });
    } else if (p.charm === 'cascade') {
      /*
       * Paid on the size of the play, and it has to be a big one.
       *
       * This paid from the second tile and charged only for playing a single one,
       * which almost never happens — so it was a two-sided rule in wording and free
       * points in practice. Now four tiles is break-even, three or fewer costs, and
       * the pay starts at five: a tile that asks you to empty most of your rack.
       */
      const n = placements.length;
      flats.push({ charm: 'cascade', letter: p.letter, amount: n <= 3 ? -8 : (n - 4) * 6 });
    } else if (p.charm === 'compass') {
      // Down pays, across costs. People default to across, and a board that only ever
      // grows sideways runs out of room in one direction while the other sits empty.
      flats.push({ charm: 'compass', letter: p.letter, amount: horizontal ? -6 : 12 });
    } else if (p.charm && TILE_CHARMS[p.charm as TileCharmId]?.speaks) {
      /*
       * A polyglot tile pays for a word English has not got. Playing an ordinary
       * English word with one in hand is not wrong and costs nothing — the tile has
       * already done its job by widening what you were allowed to try — but the twelve
       * points are for the thing it exists for.
       */
      const code = TILE_CHARMS[p.charm as TileCharmId]!.speaks!;
      const inEnglish = dictionary ? dictionary(longestWord) : true;
      const abroad = context?.speaks?.(code, longestWord) ?? false;
      flats.push({ charm: p.charm, letter: p.letter, amount: !inEnglish && abroad ? 12 : 0 });
    } else if (finishWorth(p.charm) > 0) {
      flats.push({ charm: p.charm!, letter: p.letter, amount: finishWorth(p.charm) });
    } else if (p.charm === 'keystone') {
      flats.push({
        charm: 'keystone',
        letter: p.letter,
        amount: Math.max(0, longestWord.length - 4) * 4,
      });
    } else if (p.charm === 'thicket') {
      const amount = longestWord.length >= 5 ? 10 : longestWord.length < 4 ? -10 : 0;
      flats.push({ charm: 'thicket', letter: p.letter, amount });
    } else if (p.charm === 'vow') {
      /*
       * The Reckoning: twenty, minus everything your two-letter plays have earned.
       *
       * The flat −10 this replaces was a fine, and a fine is something you can price
       * in: dump JO for thirty, pay ten, come out twenty ahead. Taking the points
       * themselves cannot be priced in, because the better the dump was, the more it
       * costs — the tile always wipes out exactly the thing that tempted you.
       *
       * A turn that scored nothing or went negative is worth nothing to take back, so
       * each play is clamped at zero. Otherwise a bad two-letter play would *pay*.
       *
       * This move counts too, using the word total before any charm lands: if you
       * play this tile in a two-letter word, it takes that word's points as well, and
       * reading `score` here rather than the finished total keeps it out of its own
       * arithmetic.
       */
      const earlier = (context?.plays ?? [])
        .filter((play) => play.length <= 2)
        .reduce((sum, play) => sum + Math.max(0, play.score), 0);
      const now = longest <= 2 ? Math.max(0, score) : 0;
      flats.push({ charm: 'vow', letter: p.letter, amount: 20 - earlier - now });
    } else if (p.charm === 'frontier') {
      // A quarter of the board's squares are on its edge, and the edges fill last.
      const edge = p.row === 0 || p.col === 0 || p.row === BOARD_SIZE - 1 || p.col === BOARD_SIZE - 1;
      flats.push({ charm: 'frontier', letter: p.letter, amount: edge ? 12 : -6, why: edge ? 'on the edge' : 'not on the edge' });
    } else if (p.charm === 'gemini') {
      // Another tile of the same letter laid this turn; one already on the board does not count.
      const twin = placements.some((other) => other !== p && other.letter === p.letter);
      flats.push({ charm: 'gemini', letter: p.letter, amount: twin ? 14 : -6, why: twin ? `two ${p.letter}s laid` : `one ${p.letter} laid` });
    } else if (p.charm === 'crossroads') {
      const lines = [spanThrough(p.row, p.col, 0, 1), spanThrough(p.row, p.col, 1, 0)].filter((cells) => cells.length >= 2);
      const both = lines.length === 2;
      flats.push({ charm: 'crossroads', letter: p.letter, amount: both ? 14 : -6, why: both ? 'in a word both ways' : 'in a word one way' });
    } else if (p.charm === 'heartwood' || p.charm === 'magpie' || p.charm === 'vanguard') {
      /*
       * Both read the word the tile sits in on the board rather than its letters: the
       * longer of the two lines through the tile. Heartwood asks where along that line
       * the tile is; Magpie asks how much of that line was there before this move.
       */
      // Each line through the tile is a word it is in, and each is judged.
      const lines = [spanThrough(p.row, p.col, 0, 1), spanThrough(p.row, p.col, 1, 0)].filter((cells) => cells.length >= 2);
      for (const line of lines) {
        const word = line.map(([r, c]) => next[idx(r, c)]!.letter.toUpperCase()).join('');
        if (p.charm === 'vanguard') {
          const first = line[0]![0] === p.row && line[0]![1] === p.col;
          flats.push({ charm: 'vanguard', letter: p.letter, amount: first ? 12 : -5, word, why: first ? 'leads its word' : 'not first' });
        } else if (p.charm === 'heartwood') {
          const at = line.findIndex(([r, c]) => r === p.row && c === p.col);
          const middle = line.length % 2 === 1 && at === (line.length - 1) / 2;
          flats.push({ charm: 'heartwood', letter: p.letter, amount: middle ? 15 : -6, word, why: middle ? 'dead centre' : 'off centre' });
        } else {
          const old = line.filter(([r, c]) => !isNew(r, c)).length;
          flats.push({
            charm: 'magpie',
            letter: p.letter,
            amount: old <= 1 ? -8 : (old - 1) * 5,
            word,
            why: `${old} letter${old === 1 ? '' : 's'} already there`,
          });
        }
      }
    } else if (p.charm === 'chain' || p.charm === 'rival') {
      const before = context?.previousPlay;
      if (!before) {
        flats.push({ charm: p.charm, letter: p.letter, amount: 0 });
      } else if (p.charm === 'chain') {
        flats.push({ charm: 'chain', letter: p.letter, amount: longestWord[0] === before.word[0] ? 22 : -4 });
      } else {
        // Judged last of all (below): it weighs the whole play, so every other charm goes first.
        rivals.push(flats.length);
        flats.push({ charm: 'rival', letter: p.letter, amount: 0 });
      }
    } else if (p.charm === 'underdog') {
      const standings = context?.standings;
      flats.push({
        charm: 'underdog',
        letter: p.letter,
        amount: standings ? underdogWorth(standings.mine, standings.others) : 0,
      });
    } else if (p.charm === 'bloomer') {
      const bag = context?.bagCount;
      flats.push({ charm: 'bloomer', letter: p.letter, amount: bag === undefined ? 0 : bloomerWorth(bag) });
    } else if (p.charm === 'potato') {
      flats.push({ charm: 'potato', letter: p.letter, amount: potatoWorth(context?.heldTurns?.potato ?? 1) });
    } else if (p.charm === 'quickdraw') {
      const seconds = context?.turnSeconds;
      flats.push({ charm: 'quickdraw', letter: p.letter, amount: seconds === undefined ? 0 : quickdrawWorth(seconds) });
    }
  }
  score += flats.reduce((sum, f) => sum + f.amount, 0);
  const bingo = placements.length === RACK_SIZE ? (context?.wordsmith ? WORDSMITH_BINGO : BINGO_BONUS) : 0;
  score += bingo;

  /*
   * Rival: this whole play against the whole of theirs, charms and bingo on both sides.
   * Only Rival itself is left out, so that its own fourteen cannot win it the comparison.
   * It used to weigh this play's bare words against everything they scored, which read
   * as unfair because it was: a play worth 25 lost to a 24.
   */
  const weighed = score;
  for (const at of rivals) {
    const amount = weighed > context!.previousPlay!.score ? 14 : -10;
    flats[at]!.amount = amount;
    score += amount;
  }

  return {
    ok: true,
    words,
    score,
    flats,
    bingo,
    ...(opening ? { opening } : {}),
    ...(squarePoints ? { squarePoints } : {}),
  };
}

/** Points left on a rack, counted against a player when the game ends. */
export const rackValue = (rack: readonly string[]): number =>
  rack.reduce((sum, t) => {
    const letter = letterOf(t);
    return sum + (letter === '?' ? 0 : (LETTER_VALUES[letter] ?? 0));
  }, 0);

// ---------------------------------------------------------------------------
// Wire types
// ---------------------------------------------------------------------------

/**
 * The pieces a player can claim.
 *
 * Claiming one is how you sit down: no names to invent, nothing to type, and two
 * people cannot accidentally both be "Dad". The label is what appears in the
 * score list and the move log, so it doubles as the player's name.
 *
 * Ids are stable strings because they are stored in saved games; renaming one
 * would orphan a seat in a game already in progress.
 */
export interface Character {
  id: string;
  label: string;
}

export const CHARACTERS: readonly Character[] = [
  { id: 'cat', label: 'Cat' },
  { id: 'dog', label: 'Dog' },
  { id: 'fox', label: 'Fox' },
  { id: 'owl', label: 'Owl' },
  { id: 'frog', label: 'Frog' },
  { id: 'raccoon', label: 'Raccoon' },
];

/**
 * The computer player at the family's table: a parrot, because a parrot says words
 * without knowing what any of them mean, which is the computer's way with them too.
 *
 * Nobody can sit as it: it is not on CHARACTERS, so the piece picker never offers it and
 * the server's join refuses it. It is seated from the lobby (ScrabbleService.setParrot),
 * at one of three strengths, and plays its own turns on the server.
 */
export const PARROT: Character = { id: 'parrot', label: 'Parrot' };

/** How well the parrot plays. */
export type BotLevel = 'easy' | 'medium' | 'hard';

export const BOT_LEVELS: readonly { id: BotLevel; label: string; blurb: string }[] = [
  { id: 'easy', label: 'Easy', blurb: 'plays any of its decent words' },
  { id: 'medium', label: 'Medium', blurb: 'picks among its best few' },
  { id: 'hard', label: 'Hard', blurb: 'always plays its best word' },
];

export const isBotLevel = (v: unknown): v is BotLevel => BOT_LEVELS.some((l) => l.id === v);

/** The tables the parrot may sit at: the family's. The friends' and the demo's are heroes. */
export const parrotAllowed = (table: TableId): boolean => table === 'a';

/**
 * The friends' pieces: Warcraft heroes, for the tables at /friends and /demo.
 *
 * A different set rather than the same animals, because the tables have different
 * people at them and nothing to do with each other — and because the friends played
 * Warcraft together. Each is a hero on the Warcraft II field behind the board, drawn as
 * its unit and leading a mixed army of its side (lib/wc2-sim.ts): the Horde's four and
 * the Alliance's four, by the names and faces the game gave them. The ids are the
 * WoW-style classes the pieces began as (orcwarrior, paladin, ...), kept so that games
 * already played still find their pieces; the art is the game's own
 * (tools/wc2-extract.py).
 *
 * Ids are distinct from the animals', which is what lets one lookup serve every table
 * and an archived game keep meaning years later.
 */
export const HORDE: readonly Character[] = [
  { id: 'orcwarrior', label: 'Grom Hellscream' },
  { id: 'trollhunter', label: "Zul'jin" },
  { id: 'ogreshaman', label: "Cho'gall" },
  { id: 'undeadwarlock', label: 'Teron Gorefiend' },
];

export const ALLIANCE: readonly Character[] = [
  { id: 'humanwarrior', label: 'Danath Trollbane' },
  { id: 'elfhunter', label: 'Alleria Windrunner' },
  { id: 'paladin', label: 'Anduin Lothar' },
  { id: 'humanmage', label: 'Khadgar' },
];

export const FRIEND_CHARACTERS: readonly Character[] = [...HORDE, ...ALLIANCE];

/**
 * What the friends sat as before the classes: Warcraft II's units themselves. Nobody can
 * sit as one now, but games played with them are in the records and must still read.
 */
export const RETIRED_CHARACTERS: readonly Character[] = [
  { id: 'grunt', label: 'Grunt' },
  { id: 'axethrower', label: 'Troll Axethrower' },
  { id: 'ogre', label: 'Ogre' },
  { id: 'sappers', label: 'Goblin Sappers' },
  { id: 'deathknight', label: 'Death Knight' },
  { id: 'dragon', label: 'Dragon' },
  { id: 'footman', label: 'Footman' },
  { id: 'archer', label: 'Elven Archer' },
  { id: 'knight', label: 'Knight' },
  { id: 'dwarves', label: 'Dwarven Demolition' },
  { id: 'mage', label: 'Mage' },
  { id: 'gryphon', label: 'Gryphon Rider' },
];

/** Every piece in the game, every table's and every era's — for looking one up by id. */
export const ALL_CHARACTERS: readonly Character[] = [...CHARACTERS, PARROT, ...FRIEND_CHARACTERS, ...RETIRED_CHARACTERS];

/**
 * A piece as a sentence names it: "the fox", but "Grom Hellscream" — an animal is one of
 * its kind, a hero is somebody. `capital` for the start of a sentence.
 */
export function pieceName(id: string, label: string, capital = false): string {
  if (!CHARACTERS.some((c) => c.id === id) && id !== PARROT.id) return label;
  return `${capital ? 'The' : 'the'} ${label.toLowerCase()}`;
}

/**
 * The friends' house rule: three tries a turn at a real word. A play that is laid out
 * properly but spells something that is not a word costs a try, and the third such
 * miss ends the turn, as a pass. Tiles in a bad place cost nothing: that is a slip of
 * the hand, not a guess. The family's table has no limit; null means none.
 */
export const TRIES_PER_TURN = 3;
/**
 * Switched off for now: the friends were losing turns to words the list does not have
 * yet (EW, GI). Back on once the list has caught up with the words they play.
 */
export const TRIES_ON = false;
export const triesFor = (table: TableId): number | null => (TRIES_ON && isWarcraft(table) ? TRIES_PER_TURN : null);

/** Who you may sit as at a given table. */
export const charactersFor = (table: TableId): readonly Character[] =>
  isWarcraft(table) ? FRIEND_CHARACTERS : CHARACTERS;

/**
 * How many can sit at one table.
 *
 * Four was a bare number in the server's join handler and nowhere else, which is
 * why it is here now: the client shows the lobby, the server refuses the fifth
 * player, and a test wants to know the rule — three places that must agree about
 * one number.
 *
 * Five racks is thirty-five tiles out of a hundred, so the bag still holds enough
 * for a real endgame, and there are six characters to choose from either way.
 */
export const MAX_SEATS = 5;

// ---------------------------------------------------------------------------
// Abilities
// ---------------------------------------------------------------------------

export type AbilityId =
  | 'forge'
  | 'leap'
  | 'fetch'
  | 'rummage'
  | 'curiosity'
  | 'devour'
  | 'temper'
  | 'gild'
  | 'seal'
  | 'compost'
  | 'windfall'
  | 'cleanse'
  | 'prospect'
  | 'lantern'
  | 'erase'
  // The friends' attacks, and the shield against them (see WAR_PACK).
  | 'deathcoil'
  | 'sapper'
  | 'hex'
  | 'blizzard'
  | 'flameshield';

/**
 * One thing each player can do that the others cannot, dealt at the start of the game.
 *
 * They used to belong to the pieces, one each, which meant the fox always did the same
 * thing and a game of the same four people was the same four powers every time. They are
 * a pack now: shuffled at the start, one dealt to each seat, never two the same in a
 * game. The piece you pick no longer decides what you can do.
 *
 * Every one is used on your own turn, before you play, and none of them uses the turn
 * up: a power is a nudge to a rack rather than a turn of its own, so the turn order
 * and the six-scoreless-turns rule never see one.
 *
 * Devour is the exception to one thing only. It scores, so it goes into the history as
 * its own kind of entry, which the score graph and the records count and which nothing
 * that counts turns counts.
 *
 * They are small on purpose, and priced against each other: a handful of points, or a
 * tile or two changed, or something known that nobody else knows. Nothing here wins a
 * game on its own, and nothing is so dull that drawing it is a disappointment.
 */
export interface Ability {
  id: AbilityId;
  name: string;
  /** What it does, in a line. */
  blurb: string;
  /** What it does in a few words, for the piece cards in the lobby. */
  short: string;
  /** How many rack tiles it asks you to pick, fewest and most. Zero for none. */
  picks: readonly [number, number];
  /** How many uses it starts a game with. None unless said otherwise: letters charge it. */
  uses?: number;
  /**
   * What it is used on. Most powers ask for tiles off your own rack; `square` asks for
   * one square of the board instead, which the board itself offers up while it is armed.
   */
  target?: 'rack' | 'square' | 'player';
  /** Aimed at another player: something the friends' table's Flame Shield turns aside. */
  attack?: boolean;
  /** Always on, never used: there is no button. */
  passive?: boolean;
}

export const ABILITIES: Readonly<Record<AbilityId, Ability>> = {
  forge: {
    id: 'forge',
    name: 'Forge',
    short: 'Once: charm one of your plain tiles',
    blurb: 'Turn one plain tile on your rack into a charmed one. Which charm it gets is the luck of the forge.',
    picks: [1, 1],
  },
  leap: {
    id: 'leap',
    name: 'Leap',
    short: "Once: redraw up to 2 tiles, keep your turn",
    blurb: 'Throw one or two tiles back for fresh ones, and still take your turn.',
    picks: [1, 2],
  },
  fetch: {
    id: 'fetch',
    name: 'Fetch',
    short: "Once: trade a tile for a vowel or consonant",
    blurb: 'Swap one tile for a random one of the other kind: a vowel for a consonant, or a consonant for a vowel.',
    picks: [1, 1],
  },
  rummage: {
    id: 'rummage',
    name: 'Rummage',
    short: "Once: blind-trade a tile with the leader",
    blurb: 'Trade one of your tiles, sight unseen, for a random tile from whoever else has the most points.',
    picks: [1, 1],
  },
  curiosity: {
    id: 'curiosity',
    name: 'Curiosity',
    short: "Once: draw an eighth tile",
    blurb: 'Draw an eighth tile. You hold eight until your next play.',
    picks: [0, 0],
  },
  devour: {
    id: 'devour',
    name: 'Devour',
    short: 'Once: eat a tile for its points',
    blurb: 'Eat one tile off your rack for its points, and draw a replacement. A charmed tile pays half of what its charm is worth at best, on top of the letter.',
    picks: [1, 1],
  },
  temper: {
    id: 'temper',
    name: 'Temper',
    short: 'Once: make one tile score double',
    blurb: 'Work one plain tile until it shines: it scores double its letter whenever you play it.',
    picks: [1, 1],
  },
  gild: {
    id: 'gild',
    name: 'Gild',
    short: 'Once: a tile worth 10 more',
    blurb: 'Gild one plain tile. The play you put it in is worth 10 more.',
    picks: [1, 1],
  },
  seal: {
    id: 'seal',
    name: 'Seal',
    short: 'Once: a tile that doubles its word',
    blurb: 'Seal one plain tile. The word you play it in counts double.',
    picks: [1, 1],
  },
  compost: {
    id: 'compost',
    name: 'Compost',
    short: 'Once: redraw up to 3 tiles, keep your turn',
    blurb: 'Turn up to three tiles back into the bag for fresh ones, and still take your turn.',
    picks: [1, 3],
  },
  windfall: {
    id: 'windfall',
    name: 'Windfall',
    short: 'Once: 12 points, no strings',
    blurb: 'Twelve points, straight onto your score. Nothing to pick and nothing to play.',
    picks: [0, 0],
  },
  cleanse: {
    id: 'cleanse',
    name: 'Cleanse',
    short: 'Once: scrub a charm off a tile',
    blurb: 'Take the charm off one of your tiles and leave the plain letter: the cheapest way to be rid of a curse.',
    picks: [1, 1],
  },
  prospect: {
    id: 'prospect',
    name: 'Prospect',
    short: 'Once: trade a tile for the best in the bag',
    blurb: 'Dig out the highest-scoring letter left in the bag, and put one of your tiles back in its place.',
    picks: [1, 1],
  },
  erase: {
    id: 'erase',
    name: 'Erase',
    short: 'Once: scrub a bonus square off the board',
    blurb: 'Rub out one bonus square nobody has played on yet. A triple word score, a quad letter, a half word: gone for the rest of the game.',
    picks: [0, 0],
    target: 'square',
  },
  lantern: {
    id: 'lantern',
    name: 'Lantern',
    short: "Once: see everyone's tiles this turn",
    blurb: "Hold up a light: every other player's tiles are shown to you until your turn ends.",
    picks: [0, 0],
  },
  deathcoil: {
    id: 'deathcoil',
    name: 'Death Coil',
    short: 'Drain 6 points from a player',
    blurb: 'A coil of death at another player: they lose 6 points and you gain them.',
    picks: [0, 0],
    target: 'player',
    attack: true,
  },
  sapper: {
    id: 'sapper',
    name: 'Sapper Charge',
    short: "Blow up a tile on a player's rack",
    blurb: "Send goblin sappers at another player's rack: one of their tiles, at random, goes up and back into the bag, and they draw another.",
    picks: [0, 0],
    target: 'player',
    attack: true,
  },
  hex: {
    id: 'hex',
    name: 'Hex',
    short: "Curse a tile on a player's rack",
    blurb: "Lay a curse on one of another player's plain tiles, at random: Cursed, Hexed or Leaden. Exorcism lifts it.",
    picks: [0, 0],
    target: 'player',
    attack: true,
  },
  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    short: "Freeze a tile on a player's rack",
    blurb: "Freeze one of another player's tiles, at random: they cannot play it or swap it on their next turn. It thaws when that turn ends.",
    picks: [0, 0],
    target: 'player',
    attack: true,
  },
  flameshield: {
    id: 'flameshield',
    name: 'Flame Shield',
    short: 'Turn aside the next attack',
    blurb: 'Wreathe yourself in fire: the next attack anyone aims at you fizzles. It stays up until something hits it.',
    picks: [0, 0],
  },
};

/**
 * Letters laid for another use of your power.
 *
 * A power starts a game empty and is charged by play: every ten tiles you put on the
 * board earns one use, and they stack. Counted in letters rather than turns on purpose,
 * because a turn is a turn whether you lay one tile or seven: counting turns would pay
 * the same for a two-letter dump as for a long word. Letters make the long word pay, and
 * leave the player picking at the board with a power that rarely comes round.
 *
 * Ten is two or three decent plays, so the first use arrives early in a game and three
 * or four follow it.
 */
export const ABILITY_CHARGE = 10;

/** How many points Death Coil drains from its target to its caster. */
export const DEATH_COIL_POINTS = 6;

/** The curses Hex may lay on a tile: the game's own three. */
export const HEX_CURSES = ['cursed', 'hex', 'leaden'] as const;

/**
 * The friends' powers, for the Warcraft tables: most of the family's, renamed and
 * retold as the game's spells and buildings (the mechanics are the same, and so are
 * their sizes), and in place of Leap and Rummage, four attacks on another player.
 * Attacks are small, as every power is: a few points, or one tile spoiled. In a game of
 * three or more, nobody can be attacked twice running.
 *
 * Taken out at the table's asking, 2026-10-06: Holy Vision (Lantern), Rain of Fire
 * (Erase) and Flame Shield. The first two are still the family's; Flame Shield's
 * working is kept, and comes back by being listed here again.
 */
export const WAR_PACK: readonly AbilityId[] = [
  'windfall', 'seal', 'gild', 'temper', 'forge', 'devour', 'cleanse', 'fetch',
  'prospect', 'compost', 'curiosity', 'deathcoil', 'sapper', 'hex', 'blizzard',
];

/** The family's powers: everything but the friends' attacks and shield. */
export const FAMILY_PACK: readonly AbilityId[] = [
  'forge', 'leap', 'fetch', 'rummage', 'curiosity', 'devour', 'temper', 'gild', 'seal', 'compost',
  'windfall', 'cleanse', 'prospect', 'lantern', 'erase',
];

/** The pack a table deals from. */
export const abilityPack = (table: TableId): readonly AbilityId[] => (isWarcraft(table) ? WAR_PACK : FAMILY_PACK);

/** The family's powers as the friends know them: same work, Warcraft's names for it. */
const WAR_NAMES: Partial<Record<AbilityId, Pick<Ability, 'name' | 'short' | 'blurb'>>> = {
  windfall: {
    name: 'Gold Mine',
    short: 'A sack of gold: 12 points',
    blurb: 'A peon comes back from the mine with a sack of gold: twelve points, straight onto your score.',
  },
  seal: {
    name: 'Bloodlust',
    short: 'Its word counts double',
    blurb: "The ogre-mage's war-frenzy on one plain tile: the word you play it in counts double.",
  },
  gild: {
    name: 'Runes',
    short: 'Its play is worth +10',
    blurb: 'Death knight runes laid under one plain tile: the play you put it in is worth 10 more.',
  },
  temper: {
    name: 'Blacksmith',
    short: 'Its letter scores double',
    blurb: 'One plain tile to the blacksmith: sharpened, it scores double its letter whenever you play it.',
  },
  forge: {
    name: 'Goblin Alchemist',
    short: 'A random charm on a plain tile',
    blurb: "A goblin's potion poured on one plain tile. It comes out charmed; with what is anybody's guess.",
  },
  devour: {
    name: 'Cannibalize',
    short: 'Eat a tile for its points',
    blurb: 'Eat one tile off your rack for its points, and draw a replacement. A charmed tile pays half of what its charm is worth at best, on top of the letter.',
  },
  cleanse: {
    name: 'Exorcism',
    short: 'Lift the charm off a tile',
    blurb: "The paladin's light on one tile: whatever charm is on it, curse or blessing, is gone, and the plain letter is left.",
  },
  fetch: {
    name: 'Polymorph',
    short: 'A vowel for a consonant, or back',
    blurb: 'Turn one tile into something else: a vowel into a random consonant, or a consonant into a random vowel.',
  },
  lantern: {
    name: 'Holy Vision',
    short: "See everyone's tiles this turn",
    blurb: "See the whole map: every other player's tiles are shown to you until your turn ends.",
  },
  erase: {
    name: 'Rain of Fire',
    short: 'Burn a bonus square off the board',
    blurb: 'Rain fire on one bonus square nobody has played on yet. A triple word, a quad letter, a half word: burnt away for the rest of the game.',
  },
  prospect: {
    name: 'Dwarven Miners',
    short: 'Dig the best letter out of the bag',
    blurb: 'The dwarves dig deep: the highest-scoring letter left in the bag is yours, and one of your tiles goes back in its place.',
  },
  compost: {
    name: 'Whirlwind',
    short: 'Up to 3 tiles for fresh ones',
    blurb: 'A whirlwind through your rack: up to three tiles swept back into the bag for fresh ones, and you still take your turn.',
  },
  curiosity: {
    name: 'Raise Dead',
    short: 'Hold an eighth tile',
    blurb: 'A skeleton rises to fight for you: draw an eighth tile, and hold eight until your next play.',
  },
};

/**
 * A power's entry in the history, in a few words: what an attack did and to whom, what
 * Cannibalize or Devour ate, or what Gold Mine or Windfall paid. `nameOf` turns a piece
 * id into the name it is shown by.
 */
export function abilityNote(move: ScrabbleMove, nameOf: (character: string) => string): string {
  const a = move.attack;
  if (a) {
    const power = ABILITIES[a.power]?.name ?? 'an attack';
    if (a.on) {
      if (a.fizzled) return `${power} on ${nameOf(a.on)}, turned aside`;
      return move.score > 0 ? `${power} on ${nameOf(a.on)}, +${move.score}` : `${power} on ${nameOf(a.on)}`;
    }
    if (a.by) return `${power} from ${nameOf(a.by)}, ${move.score}`;
  }
  if (move.tried) return `tried ${move.tried.join(', ')}, ${move.score}`;
  if (move.placed) return `ate ${move.placed === '?' ? 'a blank' : move.placed}${move.charms?.length ? ', charmed' : ''} for ${move.score}`;
  return `came into ${move.score}`;
}

/**
 * The charms that judge a word's part of speech. A word the grammar list does not know
 * scores nothing on them, either way — which looks like a misfire unless it is said.
 */
export const GRAMMAR_CHARMS: readonly string[] = ['totem', 'sinew', 'plume', 'manner', 'janus'];

/** A power as a table knows it: the friends' by Warcraft's names, the family's as they are. */
export const abilityFor = (id: AbilityId, table: TableId): Ability =>
  isWarcraft(table) && WAR_NAMES[id] ? { ...ABILITIES[id], ...WAR_NAMES[id] } : ABILITIES[id];

/**
 * How many uses a power has earned: one per charge of letters laid, plus whatever it
 * starts a game with, which is nothing unless a power says otherwise.
 */
export const abilityUses = (ability: Ability | undefined, letters: number): number =>
  (ability?.uses ?? 0) + Math.floor(Math.max(0, letters) / ABILITY_CHARGE);

/**
 * The powers for one game: shuffled, one to a seat, never two the same.
 *
 * Dealt when the game starts rather than when a seat is taken, so nobody can pick a
 * piece to get a power, and so a table that sits down together is dealt together.
 */
export function dealAbilities(
  seats: number,
  random: () => number = Math.random,
  pack: readonly AbilityId[] = FAMILY_PACK,
): AbilityId[] {
  const pool = [...pack];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  // More seats than powers would mean repeats; with fourteen and five seats it cannot happen.
  return Array.from({ length: seats }, (_, i) => pool[i % pool.length]!);
}

/**
 * What the owl's Wisdom adds to a play: a tenth of the score, rounded up, so any play that
 * scores gets at least a point. Nothing on a play that scored nothing or went negative; a
 * tenth more of a loss is not wisdom.
 *
 * Divided rather than multiplied by 1.1, which in floating point makes 10 * 1.1 come out
 * a hair over 11 and round up to 12.
 */
export const wisdomBonus = (score: number): number => (score > 0 ? Math.ceil(score / 10) : 0);

/**
 * A piece by id, from either table's roster.
 *
 * Deliberately not scoped to a table: the records, the sprites and the archive all
 * meet pieces from both, and a lookup that knew about only one would draw a blank
 * where an old game's player should be. Where it matters that a piece belongs to
 * this table — sitting down — the caller checks charactersFor as well.
 */
export const characterById = (id: string): Character | null =>
  ALL_CHARACTERS.find((c) => c.id === id) ?? null;

export type ScrabblePhase = 'lobby' | 'playing' | 'over';

export interface ScrabbleSeat {
  /** Which piece this player claimed. */
  character: string;
  name: string;
  score: number;
  /** How many tiles they are holding. */
  tiles: number;
  /**
   * The letters themselves, and only for somebody who is not playing.
   *
   * A player sees their own rack and a count for everybody else. Somebody watching
   * sees all of them — which is how watching a game of Scrabble over a shoulder
   * works, and is most of what makes it interesting to watch.
   */
  rack?: string[];
  /**
   * False once they have stopped polling. Their tiles and score stay exactly
   * where they are — a seat is never cleared for being idle.
   */
  connected: boolean;

  /**
   * How the game has gone for them, for the garden to plant.
   *
   * Derived on the server rather than in the browser because `history` is capped
   * at the last dozen moves, and a garden that forgets an eighty-point word after
   * six turns is worse than no garden.
   */
  words: number;
  /** Highest-scoring single move. */
  best: number;
  /** Passes and exchanges: turns that grew nothing. */
  barren: number;
  /** The power this seat was dealt at the start of the game. */
  ability?: AbilityId;
  /** Whether their power is spent: every use of it gone. */
  abilityUsed?: boolean;
  /** Uses left, counting what their letters have charged up. */
  abilityLeft?: number;
  /** Letters they have laid towards the next use, and how many it takes. */
  abilityCharge?: { letters: number; need: number };
  /** Behind a Flame Shield: the next attack on them fizzles. */
  shielded?: boolean;
  /** They have conceded, and are out of the game. */
  conceded?: boolean;
  /** Tries at words that are not words, in a game with fines. Each grows a weed. */
  nonWords?: number;
  /** The computer plays this seat (the parrot), and how well. */
  bot?: BotLevel;
}

/**
 * What a word lookup comes back with.
 *
 * `senses` can be empty and `etymology` absent — some words defeat every source, and
 * saying so plainly is the only honest option. What must never happen is an invented
 * definition, which is why nothing here is ever synthesised from the word itself.
 */
/**
 * The tables. Two games, side by side, so one can be left half-finished while
 * somebody else starts another.
 *
 * `a` is deliberately first and deliberately named nothing: its save file keeps the
 * name it has always had, so the game that was already in progress when this arrived
 * is still there afterwards. A migration would have been the alternative, and a
 * migration that loses somebody's game is a bad trade for a tidier filename.
 */
export const TABLE_IDS = ['a', 'b', 'c'] as const;
export type TableId = (typeof TABLE_IDS)[number];

/**
 * Who each table is for.
 *
 * Not "first" and "second" any more: they are two separate games of Scrabble with
 * different people at them, reached at different addresses, and nobody switches
 * between them. `a` is the family's, which is the plain address and the original
 * save file; `b` is the friends', which lives at /friends.
 */
export const TABLE_NAMES: Record<TableId, string> = {
  a: 'Family table',
  b: 'Friends table',
  c: 'Demo table',
};

/**
 * Whether a table is played on the Warcraft field rather than the cottage lawn: the
 * friends' table, and the demo table where bots play so the war can be watched. One
 * question, asked everywhere the two looks differ, so a table's look is decided once.
 */
export const isWarcraft = (table: TableId): boolean => table !== 'a';

/** Anything else is table `a`, so an old link or an old client still works. */
export const asTableId = (value: unknown): TableId =>
  TABLE_IDS.includes(value as TableId) ? (value as TableId) : 'a';

export interface WordEntry {
  word: string;
  senses: { partOfSpeech: string; definition: string }[];
  /** Where the word came from, in Wiktionary's words. */
  etymology?: string;
}

export interface ScrabbleMove {
  player: string;
  /** Which piece played it, so the log can show their sprite. */
  character: string;
  /**
   * `ability` is the fox's Devour. It scores, so the graph and the records have to see
   * it, but it is not a turn: nothing that counts turns counts one.
   */
  kind: 'play' | 'pass' | 'exchange' | 'ability';
  words: string[];
  score: number;
  at: string;
  /** Charms that fired in this play, for the log to glint at. */
  charms?: string[];
  /** The tiles put down, in order, a blank as its letter in lower case. Absent on older moves. */
  placed?: string;
  /** A pass made for somebody who had wandered off, so their "thinking time" was not theirs. */
  skipped?: boolean;
  /** A pass made for somebody who has conceded: nobody waits on a player who has given up. */
  conceded?: boolean;
  /**
   * An attack at the friends' table (WAR_PACK): `on` is who it was aimed at, on the
   * caster's entry; `by` is who cast it, on the entry for what the target lost. `fizzled`
   * when a Flame Shield turned it aside.
   */
  attack?: { power: AbilityId; on?: string; by?: string; fizzled?: boolean };
  /** A pass forced by the friends' rule: three tries at a word, and none of them was one. */
  struckOut?: boolean;
  /**
   * A point lost for trying words that are not words (TableSettings.fines): these. Kept
   * as a move that is not a turn, like a power's, so the score graph keeps in step.
   */
  tried?: string[];
  /** On a fine: the chat line that announced it, which is what an appeal is made from. */
  chatId?: string;
  /**
   * The receipt, recorded when the move scored. Absent on moves played
   * before receipts were kept, which the log simply has nothing to say about.
   */
  detail?: {
    words: WordFormed[];
    flats: CharmFlat[];
    bingo: number;
    /** In a Wordsmith game: what the play opened up, and what that was worth. */
    opening?: OpeningBonus;
    /** In a Wordsmith game: the premium squares tiles were laid on, and their points. */
    squarePoints?: { squares: string[]; points: number };
  };
}

// ---------------------------------------------------------------------------
// Table chat
// ---------------------------------------------------------------------------

/**
 * What a table's games are played with, chosen by its keeper in the lobby.
 *
 * Every augmentation can be switched off, all the way down to an ordinary game of
 * Scrabble: a plain bag, the printed board, no powers. They are read once, when a game
 * starts, so changing them never alters a game already being played.
 */
export interface TableSettings {
  /** A power each, dealt at the start. */
  powers: boolean;
  /** Tiles with a rule attached: the boons, gambles and curses. */
  charms: boolean;
  /** Shiny tiles worth a point or three and nothing else. */
  finishes: boolean;
  /** The extra squares laid over the printed board (quad word, half word, ...). */
  specials: boolean;
  /**
   * Score by the kind of word rather than its letters (wordsmith.ts). Powers and shiny
   * tiles are sized for the classic points, so a Wordsmith game has neither. Its charms
   * are its own, and smaller (SMITH_CHARMS).
   */
  wordsmith: boolean;
  /** Trying a word that is not one costs a point, and the chat says so. */
  fines: boolean;
  /** How many charmed tiles go in the bag, when there are any. */
  charmCount: number;
}

/** The settings that are on or off, which is all of them but the slider. */
export type SwitchSetting = Exclude<keyof TableSettings, 'charmCount'>;

export const DEFAULT_SETTINGS: TableSettings = {
  powers: true,
  charms: true,
  finishes: true,
  specials: true,
  wordsmith: false,
  fines: true,
  charmCount: CHARMS_PER_GAME,
};

/** The settings a Wordsmith game cannot have: their points are sized for classic scoring. */
export const NOT_WITH_WORDSMITH: readonly SwitchSetting[] = ['powers', 'finishes'];

/** The settings in the order the lobby shows them, with what each is called there. */
export const SETTING_LIST: readonly { id: SwitchSetting; label: string; blurb: string }[] = [
  { id: 'powers', label: 'Powers', blurb: 'a power each, charged by playing letters' },
  { id: 'charms', label: 'Charmed tiles', blurb: 'tiles with rules: boons, gambles and curses' },
  { id: 'finishes', label: 'Shiny tiles', blurb: 'a few tiles worth a point or three extra' },
  { id: 'specials', label: 'Special squares', blurb: 'quad word, half word and the rest' },
  {
    id: 'wordsmith',
    label: 'Wordsmith scoring',
    blurb: 'words score for length and rarity, not their letters; plurals count for little, opening up the board pays, charmed tiles are worth a point or two',
  },
  { id: 'fines', label: '−1 for a non-word', blurb: 'trying a word that is not one costs a point, and the chat says so' },
];

/** The longest message, in characters as people count them rather than UTF-16 units. */
export const CHAT_MAX_LENGTH = 200;
/** How many messages a table keeps. Older ones fall off the front. */
export const CHAT_KEEP = 80;

export interface ChatMessage {
  id: string;
  character: string;
  name: string;
  text: string;
  at: string;
  /** Set when the table wrote this line, announcing an ability, rather than the player. */
  ability?: AbilityId;
  /** Set when the table wrote this line about something else, such as a concession. */
  notice?: boolean;
  /**
   * On the line announcing a fine for a non-word: the words, and how the appeal stands.
   * `fined` until the player appeals; then `open` until it is decided.
   *
   * Also on the line where a player suggests a word for the dictionary unprompted, with
   * `suggested` set: that starts `open`, with no fine behind it and so nothing to refund.
   */
  appeal?: { words: string[]; state: 'fined' | 'open' | 'allowed' | 'upheld'; suggested?: true };
  /**
   * Who last changed the words, when somebody has. Anybody seated may edit or delete
   * anybody's line, so the line says who did; the old words are not kept.
   */
  editedBy?: string;
}

/**
 * A chat message made safe to keep and show: one line of plain text, nothing hidden.
 *
 * Chat is the one place on the table where one person's text reaches everybody else's
 * screen, so it is cleaned on the way in rather than trusted. Showing it is safe on its
 * own terms, because the table only ever renders it as text (never as markup), which is
 * what defeats a message like `<img onerror>`. What is removed here is the other kind of
 * trouble, text that displays differently from what it is:
 *
 *  - control characters, newlines and tabs, which become single spaces;
 *  - the invisible ones: zero-width spaces and joiners, and the direction overrides and
 *    isolates that can make a message read backwards or hide part of itself;
 *  - lone surrogates, half a character that renders as garbage;
 *  - stacks of combining marks past two, the "zalgo" text that spills over the lines
 *    around it.
 *
 * Then whitespace collapses, and it is cut to the length limit by whole characters, so an
 * emoji is never sliced in half. What comes back can be empty, which the caller refuses.
 */
export function cleanChatText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .normalize('NFC')
    .replace(/[ --]/g, ' ')
    .replace(/[​-‏‪-‮⁠-⁯﻿￹-￻]/g, '')
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '')
    .replace(/(\p{M}{2})\p{M}+/gu, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return [...cleaned].slice(0, CHAT_MAX_LENGTH).join('').trim();
}

/** Where a play's points came from. The four always add up to what the play scored. */
export interface PointSources {
  /** The letters at face value, blanks being worth nothing. */
  face: number;
  /**
   * What the squares added on top: letter and word premiums, and the charms that work
   * inside a word (Wager, Frost, Hexed) because they change the word rather than add
   * to the move. Can be negative when one of those halves a word.
   */
  squares: number;
  /** Charms and finishes that add to the move as a whole. */
  charms: number;
  bingo: number;
}

/** Take a play's receipt apart into where its points came from. */
export function pointsOf(detail: { words: readonly WordFormed[]; flats: readonly CharmFlat[]; bingo: number }): PointSources {
  let face = 0;
  let words = 0;
  for (const word of detail.words) {
    words += word.score;
    // A Wordsmith word's points are all the word's: its letters are worth nothing.
    if (word.smith) continue;
    for (const part of word.parts ?? []) face += part.blank ? 0 : (LETTER_VALUES[part.letter] ?? 0);
  }
  return {
    face,
    squares: words - face,
    charms: detail.flats.reduce((sum, f) => sum + f.amount, 0),
    bingo: detail.bingo,
  };
}

/**
 * One completed turn, as the score graph reads it.
 *
 * Derived from the move history rather than recorded alongside it. That is the whole
 * design: the history is already appended at every point a turn can end — a play, a
 * pass, an exchange, and the skip that fires when somebody has walked away — and a
 * parallel log would be one more place to forget. There is no way for this to drift
 * out of step with the moves, because it *is* the moves.
 */
export interface ScoreTick {
  /** 1-based, counting every turn in the game in the order they were taken. */
  turn: number;
  character: string;
  /** Points from this turn. Zero for a pass or an exchange. */
  gained: number;
  /** That player's running total once it was over. */
  total: number;
  /**
   * `adjust` is the end of the game, where whoever went out collects what everybody
   * else was still holding. It never passes through the move history, so it is added
   * as its own tick — otherwise the graph's last point disagrees with the scoreboard.
   */
  kind: 'play' | 'pass' | 'exchange' | 'adjust' | 'ability';
  /** For a power's tick: what it was, in a few words (abilityNote). */
  note?: string;
  /** When the turn was taken. Absent on the end-of-game reckoning. */
  at?: string;
  /**
   * How long the turn took, in seconds: from the move before it, or from the start of
   * the game. Absent when that is unknown, and for a turn skipped for somebody who had
   * wandered off, which was nobody's thinking.
   */
  seconds?: number;
  /** Where a play's points came from, when its receipt was kept. */
  points?: PointSources;
  /** Each charm and finish that fired, and what it was worth. */
  flats?: CharmFlat[];
  /** The tiles put down, a blank as its letter in lower case. */
  tiles?: string;
  /**
   * The longest word the player built themselves, at least half its tiles theirs; null
   * when every word the turn formed was mostly somebody else's. `word` is the longest
   * the turn formed at all, which for a hook onto another word is the other word.
   */
  built?: string | null;
  /**
   * What the word is, grammatically: some of `n`, `v`, `a`, `r`, or absent if the
   * part-of-speech table has never heard of it.
   *
   * Sent because the gardens are grown from it. A bed used to be a bar chart made of
   * flowers — so many points, so many stems — and this is what lets it be a record of
   * the *kind* of words somebody played instead.
   */
  parts?: string;
  /** The language the word was played in, when a polyglot tile allowed another. */
  lang?: string;
  /**
   * The longest word the turn made, when it made one.
   *
   * Carried here rather than looked up in `history` by index: the history is capped
   * at forty moves, so an index into it is only meaningful after working out how many
   * turns fell off the front. Two dozen bytes to not have that arithmetic anywhere.
   */
  word?: string;
}

/**
 * What every client is allowed to see.
 *
 * Deliberately does not carry anyone's rack — `you` is filled in per request
 * from the caller's token, so one player cannot read another's tiles by watching
 * the network. The bag is a count for the same reason: which letters remain is
 * information players are not supposed to have.
 */
export interface ScrabbleState {
  phase: ScrabblePhase;
  board: (BoardTile | null)[];
  seats: ScrabbleSeat[];
  /** Index into `seats`, or -1 outside a game. */
  turn: number;
  tilesInBag: number;
  history: ScrabbleMove[];
  /**
   * Every turn's running total, for the graph.
   *
   * Sent whole while `history` is capped: forty moves is plenty of reading but a graph
   * that begins in the middle of a long game is a graph of the wrong game.
   */
  scores: ScoreTick[];
  /** Set when the game is over: why it ended. */
  endedBecause: string | null;
  /**
   * The requesting player, when they hold a seat.
   *
   * `shortPlays` counts the turns where the longest word they laid was two letters,
   * and `shortPoints` is what those turns scored. They exist so the Reckoning can say
   * on screen what it is worth right now, which is the whole of that charm: a number
   * that only moves when you dump. The client cannot work this out for itself —
   * `history` is capped at the last forty moves, so the ZA that started the bill may
   * have fallen off the front, and a warning that quietly stops being true is worse
   * than none.
   */
  you: {
    name: string;
    character: string;
    rack: string[];
    seat: number;
    /** The open appeals this player decides, by the id of the chat line each is on. */
    toJudge?: string[];
    /** Present for the table's keeper (ADMIN_PIECES): how many moves can be rolled back. */
    admin?: { undo: number };
    shortPlays: number;
    shortPoints: number;
    /** Which of your own turns this is since you drew each charmed tile you hold. For Hot potato's note. */
    heldTurns?: Partial<Record<TileCharmId, number>>;
    /** The power you were dealt this game. */
    ability?: AbilityId;
    /** What Lantern showed: everybody else's tiles, for the rest of this turn. */
    peek?: { name: string; character: string; rack: string[] }[];
    /** A tile frozen by Blizzard: it cannot be played or swapped until your turn ends. */
    frozen?: string;
  } | null;
  /** The last player an attack was aimed at, who cannot be attacked again next (WAR_PACK). */
  lastTarget?: string;
  /** Whether this server is checking words against a dictionary. */
  dictionaryLoaded: boolean;
  /**
   * True when the caller holds no seat.
   *
   * The server cannot tell a spectator from a player who has lost their token, and
   * does not try: either way the answer to "may I see the racks" is the same.
   */
  spectating: boolean;
  /** This game's special squares by board index, laid over the printed premiums. */
  specials?: Record<string, Premium>;
  /** What the table's games are played with: the next game's, while in the lobby. */
  settings: TableSettings;
  /** Set when this game is scored Wordsmith's way, by the kind of word. */
  mode?: 'wordsmith';
  /**
   * At a table with a limit on tries (triesFor): how many the player on turn has left.
   * Absent where there is no limit.
   */
  triesLeft?: number;
  /**
   * A number dealt with the game and fixed for all of it: what the friends' Warcraft map
   * grows from, so it is the same map all game for everyone. Absent on older games.
   */
  seed?: number;
  /** The table's chat, oldest first, already cleaned on the way in. Always shown as text. */
  chat?: ChatMessage[];
  /**
   * At a table with a whiteboard: which revision of it this is. The board itself is asked
   * for only when this changes, so a full one is not sent again with every poll.
   */
  whiteboardRev?: number;
}
