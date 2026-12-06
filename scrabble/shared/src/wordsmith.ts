/**
 * Wordsmith scoring: a word is worth how good a word it is, not what its letters add up to.
 *
 * Asked for after the fox laid BENZENE for 21, about what any five-letter word earns,
 * when it was the best word on the board. Here the letters' own values count for
 * nothing. Length counts most, then how unusual the word is in everyday English, then
 * a little for hard letters. Easy additions (an S, an ED, an ING) are worth a point a
 * letter, and a D or an R on a word ending in E a little more (softStep), so pluralizing
 * a long word is not the same as finding one. A word laid mostly
 * from your own rack is worth more than one mostly found on the board. Every other word
 * a play makes scores the same way and in full, except an S hooked onto somebody else's
 * word, which is worth 1, or a D or an R, which is worth what it would add to a word.
 *
 * Tried against the 556 plays on record before it was built: BENZENE went from 281st
 * to 8th, IDOLATER was first, and a typical play came out at 8.
 */

/** All seven tiles in one play: the classic 50 would swamp plays worth 8. */
export const WORDSMITH_BINGO = 15;

/**
 * Three-letter words a D or an R makes into another word entirely, not a tense of it:
 * SHED, PIER, DOER. Bases ending in EE go the same way (SEED, BEER, FEED), by rule.
 */
const DIFFERENT_WORDS = new Set(['SHE', 'PIE', 'DOE']);

/** One charm as a Wordsmith game has it. */
export interface SmithCharm {
  /** The rule in a line, for the rack. */
  blurb: string;
  /** Every outcome, best first, for the help card. */
  ladder: readonly (readonly [number, string])[];
  /** What it pays or costs on one word, and why. Retrograde is the only one to read the dictionary. */
  judge: (word: string, isWord?: (word: string) => boolean) => [number, string];
}

const repeatedLetters = (word: string): number =>
  [...new Set(word)].filter((c) => word.indexOf(c) !== word.lastIndexOf(c)).length;
const longestConsonants = (word: string): number =>
  Math.max(0, ...(word.match(/[^AEIOU]+/g) ?? []).map((run) => run.length));

/*
 * The charms a Wordsmith game deals, and what they are worth in one.
 *
 * Plays here average about 14, so the classic +18 would outweigh the word it sits in.
 * A point or two nudges the choice of word without deciding the game, and grading it
 * means a tile rewards how well the word fits, not just whether it does.
 *
 * Only charms about the shape of the word itself. The grammar charms and Jumble are left
 * out because they lean on word lists that are not complete, and a fine for what a list
 * happens not to know is an argument, not a game. Retrograde reads the dictionary too,
 * but only to say which way round a word is, which is what the tile is for. Mirror is
 * the one past 2: palindromes are too rare to chase for less than 3.
 */
export const SMITH_CHARMS: Readonly<Record<string, SmithCharm>> = {
  echo: {
    blurb: 'Doubled letters: +2 for two or more, +1 for one, −1 for none.',
    ladder: [
      [2, 'two or more doubled letters, as in COFFEE'],
      [1, 'one doubled letter, as in LETTER'],
      [-1, 'none, as in CAT'],
    ],
    judge: (w) => {
      const doubles = (w.match(/(.)\1/g) ?? []).length;
      if (doubles >= 2) return [2, `${doubles} doubled letters`];
      return doubles === 1 ? [1, 'a doubled letter'] : [-1, 'no doubled letter'];
    },
  },
  serpent: {
    blurb: 'No letter repeats: +2 at six letters or more, +1 shorter. −1 if one repeats, −2 if more do.',
    ladder: [
      [2, 'no letter repeats, six letters or more, as in PLANET'],
      [1, 'no letter repeats, shorter, as in CAT'],
      [-1, 'one letter repeats, as in APPLE'],
      [-2, 'two or more repeat, as in LETTER'],
    ],
    judge: (w) => {
      const repeats = repeatedLetters(w);
      if (repeats === 0) return w.length >= 6 ? [2, 'no letter repeats, in a long word'] : [1, 'no letter repeats'];
      return repeats === 1 ? [-1, 'a letter repeats'] : [-2, `${repeats} letters repeat`];
    },
  },
  mute: {
    blurb: 'No E: +2 at five letters or more, +1 shorter. −1 with one E, −2 with more.',
    ladder: [
      [2, 'no E, five letters or more, as in STORM'],
      [1, 'no E, shorter, as in CAT'],
      [-1, 'one E, as in CRANE'],
      [-2, 'two or more, as in LETTER'],
    ],
    judge: (w) => {
      const es = [...w].filter((c) => c === 'E').length;
      if (es === 0) return w.length >= 5 ? [2, 'no E, in a long word'] : [1, 'no E'];
      return es === 1 ? [-1, 'an E in it'] : [-2, `${es} Es in it`];
    },
  },
  thorn: {
    blurb: 'Consonants in a row: +2 for four or more, +1 for three, nothing for two, −1 otherwise.',
    ladder: [
      [2, 'four or more consonants in a row, as in LENGTHS'],
      [1, 'three in a row, as in STRONG'],
      [0, 'two in a row, as in BOOKS'],
      [-1, 'no two together, as in CAT'],
    ],
    judge: (w) => {
      const run = longestConsonants(w);
      const said = `${run} consonant${run === 1 ? '' : 's'} in a row`;
      if (run >= 4) return [2, said];
      if (run === 3) return [1, said];
      return run === 2 ? [0, said] : [-1, 'no consonants together'];
    },
  },
  bookend: {
    blurb: 'Begins and ends on the same letter: +2. Otherwise −1.',
    ladder: [
      [2, 'begins and ends on the same letter, as in TILT'],
      [-1, 'anything else'],
    ],
    judge: (w) => (w.length >= 2 && w[0] === w[w.length - 1] ? [2, 'begins and ends alike'] : [-1, 'begins and ends differently']),
  },
  retrograde: {
    blurb: 'Its word may be read backwards: +2 if it only works backwards, nothing both ways, −1 only forwards.',
    ladder: [
      [2, 'only a word backwards: TAC, because CAT is a word'],
      [0, 'a word both ways, as in DOG and GOD, or the same both ways'],
      [-1, 'only a word forwards'],
    ],
    judge: (w, isWord) => {
      if (!isWord) return [0, 'no dictionary to read it in'];
      const back = [...w].reverse().join('');
      if (back === w) return [0, 'the same both ways'];
      const forwards = isWord(w);
      const backwards = isWord(back);
      if (forwards && backwards) return [0, `a word both ways (${back})`];
      return backwards ? [2, `read backwards: ${back}`] : [-1, 'only a word forwards'];
    },
  },
  mirror: {
    blurb: 'A palindrome: +3. Anything else: −1.',
    ladder: [
      [3, 'reads the same backwards, as in LEVEL'],
      [-1, 'anything else'],
    ],
    judge: (w) => (w.length >= 3 && w === [...w].reverse().join('') ? [3, 'reads the same backwards'] : [-1, 'not a palindrome']),
  },
};

/** The letters worth a little extra: the ones that are hard to place. */
const HARD_LETTERS = new Set(['J', 'Q', 'X', 'Z', 'K', 'V']);

export interface WordsmithLookup {
  /** Whether a word is playable. */
  isWord: (word: string) => boolean;
  /** How common it is in everyday English, on the Zipf scale: 7 for THE, 0 never seen. */
  zipf: (word: string) => number;
}

/** How a word's points came out, kept on the word for the log's receipt. */
export interface WordsmithPart {
  /** The word under its easy endings: SWEEP for SWEEPINGS. The word itself when it has none. */
  stem: string;
  /** Points for the stem's length: n(n-1)/2, so 3 for three letters and 21 for seven. */
  length: number;
  /** The multiplier for how unusual the stem is: 1, 1.15, 1.3 or 1.5. */
  rarity: number;
  /** Points for hard letters in the stem. */
  hard: number;
  /** Points for the easy endings and prefixes: one a letter. */
  easy: number;
  /** Points for a D or an R on a word ending in E, when there is one (softStep). */
  soft?: number;
  /** That letter. */
  softLetter?: string;
  /** Tiles the player laid in this word, for the main word only. */
  laid?: number;
  /** The share of the main word worth having laid yourself: one half up to the whole. */
  built: number;
  /** The word already on the board this play built on, when it inflected or changed one. */
  onto?: string;
  /** It turned that word into a different one, and so counts in full as a word of its own. */
  changed?: boolean;
  /** Only an ending added to a word already down: an S for 1, a D or an R for its bonus. */
  hook?: boolean;
  /** The word's worth before the board's word squares. */
  value: number;
}

/**
 * The easy ways to make a word from a shorter one, tried in order. Each gives the
 * shorter word, the longest stem first so that BAKED tries BAK before BAKE.
 */
const EASY: { kind: string; stems: (w: string) => string[]; min: number; slack?: number }[] = [
  /*
   * A D or an R on a word ending in E: CRAVED, CRAVER. First, so that DINER is DINE and
   * not DIN with an ER. Four letters left at least, or SHED is SHE and SEED is SEE. And a
   * looser test of commonness than the rest (`slack`): LOVER and RECYCLED are commoner
   * than plenty of the words they come from and are as easy for it, but TIGE is a word
   * and TIGER, a thousand times commoner, has nothing to do with it.
   */
  {
    kind: 'soft',
    min: 4,
    slack: 1,
    stems: (w) => (w.endsWith('ED') || w.endsWith('ER') ? [w.slice(0, -1)] : []),
  },
  { kind: 's', min: 2, stems: (w) => (w.endsWith('IES') ? [w.slice(0, -3) + 'Y'] : []) },
  { kind: 's', min: 2, stems: (w) => (w.endsWith('ES') ? [w.slice(0, -2)] : []) },
  { kind: 's', min: 2, stems: (w) => (w.endsWith('S') && !w.endsWith('SS') ? [w.slice(0, -1)] : []) },
  {
    kind: 'ed',
    min: 3,
    stems: (w) =>
      w.endsWith('ED')
        ? [w.slice(0, -2), ...(w.at(-3) === w.at(-4) ? [w.slice(0, -3)] : [])]
        : [],
  },
  {
    kind: 'ing',
    min: 3,
    stems: (w) =>
      w.endsWith('ING')
        ? [w.slice(0, -3), w.slice(0, -3) + 'E', ...(w.at(-4) === w.at(-5) ? [w.slice(0, -4)] : [])]
        : [],
  },
  /*
   * Not off a word ending in E, which takes an R (CARE, CARER): CAREER is another word.
   * Nor off a plural: an ER goes on a verb, never on a word ending in an S of its own, so
   * DORSER is a word, not DORS (and so DOR) with an ER. A double S is a verb's (PRESSER).
   */
  {
    kind: 'er',
    min: 3,
    stems: (w) => {
      const base = w.slice(0, -2);
      const plural = base.endsWith('S') && !base.endsWith('SS');
      return w.endsWith('ER') && w.length > 4 && !base.endsWith('E') && !plural ? [base] : [];
    },
  },
  { kind: 'ness', min: 3, stems: (w) => (w.endsWith('NESS') ? [w.slice(0, -4)] : []) },
  { kind: 'ly', min: 3, stems: (w) => (w.endsWith('LY') ? [w.slice(0, -2)] : []) },
  // A prefix only off a word of four letters or more: REACT is not ACT done again.
  { kind: 're', min: 4, stems: (w) => (w.startsWith('RE') ? [w.slice(2)] : []) },
  { kind: 'un', min: 4, stems: (w) => (w.startsWith('UN') ? [w.slice(2)] : []) },
];

/**
 * The word under its easy endings, and the outermost of them: SWEEPINGS is SWEEP, by
 * way of an S. A stem has to be a playable word, long enough, and at least as common as
 * the word made from it. That last test is what tells ROYALS (ROYAL is commoner) from
 * WATER (WAT is not) and SHED (SH is not, quite).
 */
export function stemOf(
  word: string,
  look: WordsmithLookup,
): { stem: string; how: string | null; soft: { word: string; base: string } | null; chain: string[] } {
  const chain = [word];
  let stem = word;
  let how: string | null = null;
  let soft: { word: string; base: string } | null = null;
  for (;;) {
    let next: string | null = null;
    for (const rule of EASY) {
      const found = rule.stems(stem).find(
        (s) => s.length >= rule.min && look.isWord(s) && look.zipf(s) + (rule.slack ?? 0) >= look.zipf(stem),
      );
      if (found) {
        next = found;
        how ??= rule.kind;
        if (rule.kind === 'soft') soft ??= { word: stem, base: found };
        break;
      }
    }
    if (!next) return { stem, how, soft, chain };
    stem = next;
    chain.push(next);
  }
}

/** A word's worth for its own length, rarity and hard letters, taken as a word in its own right. */
function asWhole(word: string, look: WordsmithLookup): number {
  const hard = 2 * [...word].filter((c) => HARD_LETTERS.has(c)).length;
  return ((word.length * (word.length - 1)) / 2) * rarityOf(look.zipf(word)) + hard;
}

/**
 * What a D or an R on a word ending in E is worth: half of what it would add if the new
 * word were counted as a word of its own, and never less than 2, which keeps it above the
 * 1 for an S. CRAVER is one letter of work, but counted whole it came out 9.5 ahead of
 * CRAVE, and stuck onto somebody else's CRAVE it paid 25 for the one tile.
 */
function softStep(soft: { word: string; base: string }, look: WordsmithLookup): number {
  return Math.max(2, (asWhole(soft.word, look) - asWhole(soft.base, look)) / 2);
}

/**
 * How unusual a word is, as a multiplier. In bands rather than a slope: a word nobody
 * has heard of earns no more than a merely rare one, or the mode turns into a hunt for
 * the oddities only word lists know (ANILS, NOILY), which is the opposite of the point.
 */
export function rarityOf(zipf: number): number {
  return zipf >= 5 ? 1 : zipf >= 4 ? 1.15 : zipf >= 3 ? 1.3 : 1.5;
}

/**
 * What one word is worth. `laid` is how many of its tiles the player put down, for the
 * main word; `extra` marks any other word the play made.
 */
export function wordsmithValue(
  word: string,
  look: WordsmithLookup,
  { laid, extra = false, onto }: { laid?: number; extra?: boolean; onto?: string } = {},
): WordsmithPart {
  /*
   * What the play did to the word already down, if it built on one. Inflecting it is a
   * little work however long the word is: CRAVE to CRAVES, CRAVED or CRAVER pays what was
   * added and no more, as a main word or a hook. Turning it into a different word is the
   * real thing: AXE to WAXER is WAX with an ER to the dictionary, and by itself would be
   * cheap for that, but it is not what happened on the board, so it counts whole, with no
   * discount for the tiles that were already there.
   */
  if (onto && onto.length >= 2) {
    const whole = stemOf(word, look);
    const short =
      word.length === 4 &&
      (word.endsWith('ED') || word.endsWith('ER')) &&
      word.slice(0, -1) === onto &&
      !onto.endsWith('EE') &&
      !DIFFERENT_WORDS.has(onto) &&
      look.zipf(onto) + 1 >= look.zipf(word);
    const part = (stem: string) => ({
      stem,
      length: (stem.length * (stem.length - 1)) / 2,
      rarity: rarityOf(look.zipf(stem)),
      hard: 2 * [...stem].filter((c) => HARD_LETTERS.has(c)).length,
    });
    if (short) {
      const points = softStep({ word, base: onto }, look);
      return { ...part(onto), easy: 0, soft: points, softLetter: word.slice(-1), built: 1, hook: true, onto, value: points };
    }
    if (whole.chain.includes(onto) || stemOf(onto, look).stem === whole.stem) {
      const added = wordsmithValue(word, look).value - wordsmithValue(onto, look).value;
      return { ...part(whole.stem), easy: word.length - onto.length, built: 1, hook: true, onto, value: Math.max(1, added) };
    }
    return { ...part(word), easy: 0, built: 1, onto, changed: true, value: asWhole(word, look) };
  }

  const { stem, how, soft } = stemOf(word, look);
  const length = (stem.length * (stem.length - 1)) / 2;
  const rarity = rarityOf(look.zipf(stem));
  const hard = 2 * [...stem].filter((c) => HARD_LETTERS.has(c)).length;
  // The D or R has its own price, so it is not also one of the easy letters.
  const softPoints = soft ? softStep(soft, look) : 0;
  const softLetter = soft ? soft.word.slice(-1) : undefined;
  const easy = word.length - stem.length - (soft ? 1 : 0);
  const softPart = soft ? { soft: softPoints, softLetter: softLetter! } : {};
  if (extra && how === 's') {
    return { stem, length, rarity, hard, easy, ...softPart, built: 1, hook: true, value: 1 };
  }
  // Hooked onto a word already down, like an S: the letter is all the player added.
  if (extra && how === 'soft') {
    return { stem, length, rarity, hard, easy, ...softPart, built: 1, hook: true, value: softPoints };
  }
  const built = !extra && laid !== undefined ? 0.5 + 0.5 * Math.min(1, laid / word.length) : 1;
  return {
    stem,
    length,
    rarity,
    hard,
    easy,
    ...softPart,
    ...(!extra && laid !== undefined ? { laid } : {}),
    built,
    value: (length * rarity + easy + softPoints + hard) * built,
  };
}

/**
 * Opening up the board: the second thing Wordsmith pays for, after the word.
 *
 * An opening is an empty square beside a tile with room for a word to run through it:
 * at least two more empty squares in a row along one line. Those are where the next
 * plays can go. A play that sends a word into open space makes many; one squeezed in
 * beside the words already down can close some.
 *
 * Most of what a play opens is just its size. Measured on the 504 plays that could be
 * put back on their boards, a play of k tiles opens about 5k/3 - 3, and length is
 * already paid for, so the bonus is for what a play opens beyond that: a point for
 * each, from nothing to six. That came out at nothing for about half of all plays and
 * 1 to 4 for the rest. The first play of a game gets none: on an empty board, every
 * word opens it.
 */
export interface OpeningBonus {
  /** Openings the play made, less any it closed. */
  gained: number;
  /** What a play of that many tiles usually opens. */
  usual: number;
  /** Tiles laid. */
  laid: number;
  bonus: number;
}

export const OPENING_CAP = 6;

/** Openings on a board, given which squares are filled. */
export function openingsOf(filled: (row: number, col: number) => boolean, size = 15): number {
  const empty = (r: number, c: number) => r >= 0 && r < size && c >= 0 && c < size && !filled(r, c);
  let count = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!empty(r, c)) continue;
      const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => {
        const rr = r + dr!;
        const cc = c + dc!;
        return rr >= 0 && rr < size && cc >= 0 && cc < size && filled(rr, cc);
      });
      if (!beside) continue;
      // Room along either line: this square and at least two more empty ones, counting
      // both ways, three squares out at most.
      const roomy = [[0, 1], [1, 0]].some(([dr, dc]) => {
        let room = 1;
        for (const sign of [1, -1]) {
          let rr = r + sign * dr!;
          let cc = c + sign * dc!;
          while (empty(rr, cc) && room < 4) {
            room += 1;
            rr += sign * dr!;
            cc += sign * dc!;
          }
        }
        return room >= 3;
      });
      if (roomy) count += 1;
    }
  }
  return count;
}

/** The bonus for a play, from the openings before and after it; null for the first play. */
export function openingBonus(before: number, after: number, laid: number, firstPlay: boolean): OpeningBonus | null {
  if (firstPlay) return null;
  const gained = after - before;
  const usual = (5 * laid) / 3 - 3;
  return { gained, usual, laid, bonus: Math.max(0, Math.min(OPENING_CAP, Math.round(gained - usual))) };
}

/**
 * The board's premium squares, as flat points in a Wordsmith game, once for each tile
 * laid on one. A tile on a square that sits in two words is still one tile on one square.
 *
 * In a classic game they multiply a letter or a word. Here a letter has no value to
 * multiply, and doubling a word would make the squares worth more than the words, the
 * opposite of the mode: a typical play is worth 8. So a ladder of points instead, the
 * word squares above the letter squares, and the specials that halve costing.
 */
export const SQUARE_POINTS: Readonly<Record<string, number>> = {
  d: 1,
  t: 2,
  q: 3,
  D: 3,
  '*': 3,
  T: 5,
  Q: 7,
  h: -1,
  H: -3,
};
