/**
 * What grows in a garden, and why.
 *
 * The beds under the board used to be a bar chart wearing flowers: so many points, so
 * many stems, graded by the best word. This is the same beds grown from what the words
 * *are* — a noun puts up something woody, a verb something that climbs, an adjective
 * something that flowers, and a word played in another language grows something from
 * where that language is spoken.
 *
 * Which makes a bed readable in a way a count never was. Two players on the same score
 * have visibly different gardens: one has been laying long nouns and has a stand of
 * trees, the other has been finding adjectives and has a border. Nothing here needs a
 * key — you can see that somebody has been doing one thing over and over.
 *
 * The colours are chosen to be pleasant rather than accurate. A real hawthorn is a
 * duller thing than this and a real bramble has smaller berries; the beds are an inch
 * tall on a lawn at dusk, and at that size botanical honesty reads as mud.
 *
 * Every plant is parametric rather than drawn. Twenty bespoke drawings would be
 * twenty things to keep working; a stem style, a leaf, a crown and a palette make the
 * same variety out of parts that can be tested, and adding a species is a row in a
 * table.
 */

import type { ScoreTick } from '@baseball/shared';

export type Stem = 'woody' | 'climbing' | 'slender' | 'tufted' | 'spire';
export type Crown = 'canopy' | 'bloom' | 'spike' | 'frond' | 'cup' | 'star' | 'none';

export interface Species {
  id: string;
  name: string;
  /** Why this one grew — shown on the /plants page, in plain words. */
  because: string;
  stem: Stem;
  crown: Crown;
  /**
   * How big this thing stands, against a full-grown tree at 1.
   *
   * Everything used to be drawn at one size, which is why a daisy in the grass came
   * out the height of a maple and read as a giant. Depth and vigour still scale a
   * plant; this is the part that was missing, and it is a property of the species
   * rather than of how well anyone is playing.
   *
   * It applies out on the lawn, where there is room for the difference to mean
   * something. The beds under the scores ignore it — see `bedForm`.
   */
  stature: number;
  /** Stem, foliage, flower. */
  palette: [string, string, string];
  /**
   * The flower it is given in a bed, for the ones that have no flower of their own.
   *
   * The third palette slot is not always a flower — on a tree it is sunlit foliage,
   * which is why it is green on the oak. Handing that to a six-petal bloom produces a
   * green blob. Species with a non-flowering crown name a real colour here instead;
   * anything that already flowers has no use for it.
   */
  bedFlower?: string;
}

/**
 * The catalogue.
 *
 * Listed in the order the rules try them, which is also the order they are explained
 * on the page at /plants: language, grammar, then the letters for everything the
 * part-of-speech table has never heard of.
 */
/*
 * Declared with `satisfies` rather than annotated as a Record.
 *
 * A Record<string, Species> accepts any key, so `SPECIES.hawthorn` still compiled
 * after the hawthorn was renamed and simply handed back undefined — every noun grew
 * nothing at all, and the only thing that noticed was a test. This way the keys are
 * literal and a stale name will not build.
 */
export const SPECIES = {
  oak: {
    id: 'oak',
    name: 'Oak',
    because: 'a noun of seven letters or more',
    stem: 'woody',
    crown: 'canopy',
    stature: 1,
    palette: ['#7d5732', '#4f9a40', '#8fd06a'],
    bedFlower: '#f2c14e',
  },
  maple: {
    id: 'maple',
    name: 'Maple',
    because: 'a noun',
    stem: 'woody',
    /*
     * A tree, and unmistakably one. This was a hawthorn — a trunk with a single
     * blossom on top, which is a lollipop, and then a green canopy with pink on top,
     * which is a tree wearing a hat. A maple in autumn is the same shape as the oak
     * and a completely different colour, so the two read apart at a glance without
     * either of them having to be a strange shape.
     */
    crown: 'canopy',
    stature: 0.92,
    palette: ['#7a5330', '#c1571f', '#f6b02e'],
    bedFlower: '#f6b02e',
  },
  bindweed: {
    id: 'bindweed',
    name: 'Bindweed',
    because: 'a verb — something that climbs, for a word that does something',
    stem: 'climbing',
    crown: 'cup',
    stature: 0.42,
    palette: ['#4f8a3a', '#6fae4c', '#fff0f8'],
  },
  hop: {
    id: 'hop',
    name: 'Hop',
    because: 'a verb of seven letters or more',
    stem: 'climbing',
    crown: 'spike',
    stature: 0.48,
    palette: ['#5a8f3c', '#7fb655', '#ecdf82'],
  },
  peony: {
    id: 'peony',
    name: 'Peony',
    because: 'an adjective — a describing word, so something showy',
    stem: 'slender',
    crown: 'bloom',
    stature: 0.38,
    palette: ['#4f8a3a', '#6fae4c', '#ff77a6'],
  },
  fern: {
    id: 'fern',
    name: 'Fern',
    because: 'an adverb — quiet, and mostly leaves',
    stem: 'tufted',
    crown: 'frond',
    stature: 0.34,
    palette: ['#3f7a34', '#5aa848', '#7cc45c'],
    bedFlower: '#e4e07a',
  },
  tulip: {
    id: 'tulip',
    name: 'Tulip',
    because: 'a word played in Dutch',
    stem: 'slender',
    crown: 'cup',
    stature: 0.32,
    palette: ['#4f8a3a', '#6fae4c', '#f2453d'],
  },
  edelweiss: {
    id: 'edelweiss',
    name: 'Edelweiss',
    because: 'a word played in German',
    stem: 'tufted',
    crown: 'star',
    stature: 0.26,
    palette: ['#7a9068', '#9bb184', '#fffdf2'],
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender',
    because: 'a word played in French',
    stem: 'spire',
    crown: 'spike',
    stature: 0.36,
    palette: ['#7f9070', '#9ab183', '#a77ff0'],
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    because: 'a word played in Spanish',
    stem: 'woody',
    crown: 'star',
    stature: 0.6,
    palette: ['#5a8f3c', '#7fb655', '#ffc21f'],
  },
  cypress: {
    id: 'cypress',
    name: 'Cypress',
    because: 'a word played in Italian',
    stem: 'spire',
    crown: 'none',
    stature: 0.82,
    palette: ['#3f6b3c', '#357a46', '#4f9a5c'],
    bedFlower: '#8fc7e8',
  },
  thistle: {
    id: 'thistle',
    name: 'Thistle',
    because: 'a word with no grammar to it, carrying a J, Q, X or Z',
    stem: 'slender',
    crown: 'spike',
    stature: 0.4,
    palette: ['#6f8060', '#8ea176', '#c58ff0'],
  },
  bramble: {
    id: 'bramble',
    name: 'Bramble',
    because: 'a word with no grammar to it that doubles a letter',
    stem: 'climbing',
    crown: 'bloom',
    stature: 0.5,
    palette: ['#6b5334', '#4f9a40', '#8b4fd0'],
  },
  sampaguita: {
    id: 'sampaguita',
    name: 'Sampaguita',
    because: 'a word played in Tagalog',
    /*
     * A jasmine, so it climbs — which is also what keeps it apart from the edelweiss,
     * the other white star in the catalogue. Species is told by shape first and colour
     * second, and two white flowers on two different plants is fine; two white flowers
     * on the same plant would not be.
     */
    stem: 'climbing',
    crown: 'star',
    stature: 0.38,
    palette: ['#4f8a3a', '#6fae4c', '#fdfff4'],
  },
  clover: {
    id: 'clover',
    name: 'Clover',
    because: 'a word with no grammar to it, ending on the letter it began with',
    stem: 'tufted',
    crown: 'bloom',
    stature: 0.24,
    palette: ['#4f9a40', '#6fbe52', '#ffd9ea'],
  },
  daisy: {
    id: 'daisy',
    name: 'Daisy',
    because: 'anything else',
    stem: 'slender',
    crown: 'bloom',
    stature: 0.3,
    palette: ['#4f9a40', '#6fbe52', '#fff6d8'],
  },
} satisfies Record<string, Species>;

/**
 * The same catalogue, widened, for lookups by a string that is only known at run time —
 * a language code, or an id read back out of SPECIES_IDS.
 */
export const SPECIES_BY_ID: Record<string, Species> = SPECIES;

export const SPECIES_IDS = Object.keys(SPECIES);

/** What one turn grew. */
export interface Plant {
  species: Species;
  /** The word that grew it, for the caption. */
  word: string;
  /** 0..1, from what the word scored against this player's best. */
  vigour: number;
  /**
   * What the word actually scored.
   *
   * Kept alongside `vigour` because they answer different questions and one cannot
   * stand in for the other: vigour is relative to the player's own best word, so a
   * lone opening play has a vigour of one however small it was. Anything deciding
   * *how much* to grow needs the real number.
   */
  gained: number;
  /** Letters, which sets how tall it stands. */
  length: number;
  turn: number;
}

const LANGUAGE_PLANT: Record<string, string> = {
  nl: 'tulip',
  de: 'edelweiss',
  fr: 'lavender',
  es: 'sunflower',
  it: 'cypress',
  tl: 'sampaguita',
};

/**
 * Which plant a word grows.
 *
 * The order is the rule: language, then grammar, then the letters, then a daisy.
 *
 * Grammar sits above the letters, and it took a test to see why. The letter rules look
 * like a small flourish and they are not: a doubled letter is enormously common —
 * SOON, MOSS, GREEN, LETTER — and a Q or a Z is exactly what people hunt for. Tried
 * first, they buried the grammar entirely; an adjective could hardly ever flower, and
 * a garden meant to show what *kind* of words somebody plays would have shown what
 * letters they happened to draw.
 *
 * They still fire constantly, because the part-of-speech table knows only a third of
 * what is playable. Everything obscure falls past grammar and lands on them, which is
 * a good division of labour: words with grammar show their grammar, and the strange
 * ones show what is strange about them.
 *
 * Language stays on top. A word played as Dutch is a tulip whatever else is true of
 * it, because that is the most surprising thing anybody did that turn.
 */
export function speciesFor(tick: Pick<ScoreTick, 'word' | 'parts' | 'lang'>): Species {
  const word = (tick.word ?? '').toUpperCase();

  if (tick.lang && LANGUAGE_PLANT[tick.lang]) return SPECIES_BY_ID[LANGUAGE_PLANT[tick.lang]!]!;

  const parts = tick.parts ?? '';
  const long = word.length >= 7;
  if (parts.includes('n')) return long ? SPECIES.oak! : SPECIES.maple!;
  if (parts.includes('v')) return long ? SPECIES.hop! : SPECIES.bindweed!;
  if (parts.includes('a')) return SPECIES.peony!;
  if (parts.includes('r')) return SPECIES.fern!;

  if (/[JQXZ]/.test(word)) return SPECIES.thistle!;
  if (/(.)\1/.test(word)) return SPECIES.bramble!;
  if (word.length >= 3 && word[0] === word[word.length - 1]) return SPECIES.clover!;
  return SPECIES.daisy!;
}

/**
 * Everything one player has grown, oldest first.
 *
 * Only scoring plays: a pass grows nothing, which is why the weeds exist separately.
 * Capped, because a long game would otherwise put forty plants in a bed three inches
 * wide and none of them would be visible.
 */
/**
 * The same species as it is grown in a bed rather than out on the lawn.
 *
 * A bed is a strip ninety pixels tall under a scoreline, and a tree does not fit in
 * one — nor should it, because the beds are a scoreboard and a tree is scenery. The
 * woody stem is swapped out and the stature is dropped, so a long noun still shows
 * its own foliage and its own colour in the row without putting up a trunk.
 *
 * What survives is the species' own colours and, where it already had one, its own
 * kind of flower — so two beds on the same score still look different.
 *
 * Applied by the bed and by nothing else. It was briefly done inside gardenFor, which
 * also feeds the victory lawn — and that is a whole hillside, where an oak is the
 * right answer and a bush pretending to be one is not.
 */
export const BED_STATURE = 0.4;

/** Crowns that already read as a flower. Everything else is given one. */
const FLORAL: readonly Crown[] = ['bloom', 'cup', 'star', 'spike'];

export function bedForm(species: Species): Species {
  return {
    ...species,
    /*
     * Trunks and conifer spires both go. A bed is a strip ninety pixels tall and the
     * stem is most of what makes a thing read as a tree, so what is left is the two
     * shapes a border plant actually has: a stem, or a tuft.
     */
    stem: species.stem === 'woody' || species.stem === 'spire' ? 'slender' : species.stem,
    /*
     * And anything that is not already a flower is given one.
     *
     * This took two goes. Dropping the trunk but keeping the canopy gave an orange
     * ball on splayed blades — a lollipop on legs. Swapping the canopy for fronds
     * fixed the ball and produced bare orange sticks instead, because a frond is thin
     * strokes in the foliage colour and a maple's foliage is orange.
     *
     * The mistake both times was translating a tree into a smaller plant. These beds
     * are a scoreboard: the thing a play earns you is a flower, and which flower is
     * where the species still shows. A maple puts up a gold one, an oak a green one,
     * and neither of them puts up a twig.
     */
    crown: FLORAL.includes(species.crown) ? species.crown : 'bloom',
    palette: species.bedFlower
      ? [species.palette[0], species.palette[1], species.bedFlower]
      : species.palette,
    /*
     * Capped for everything, not only the things with trunks — the cypress is a
     * conifer on a spire, and a rule that only looked at woody stems let it into the
     * bed at four-fifths of a full tree. Floored as well, so the row still varies
     * without anything in it shrinking to a speck.
     */
    stature: Math.max(0.22, Math.min(species.stature, BED_STATURE)),
  };
}

export const BED_ROOM = 20;

export function bedCrowding(spacing: number): number {
  return Math.max(0.55, Math.min(1, spacing / BED_ROOM));
}

export function gardenFor(
  character: string,
  scores: readonly ScoreTick[],
  limit = 14,
): Plant[] {
  const mine = scores.filter(
    (t) => t.character === character && t.kind === 'play' && t.gained > 0 && t.word,
  );
  const best = Math.max(1, ...mine.map((t) => t.gained));

  return mine.slice(-limit).map((tick) => ({
    species: speciesFor(tick),
    word: tick.word ?? '',
    vigour: Math.max(0.25, Math.min(1, tick.gained / best)),
    gained: tick.gained,
    length: (tick.word ?? '').length,
    turn: tick.turn,
  }));
}

/**
 * A repeatable number in 0..1 for one plant.
 *
 * The drawing needs a lean, a rotation and a scatter, and it needs the same ones every
 * render — the board polls every couple of seconds, and a garden that reshuffled itself
 * on each poll would be a bed of twitching flowers. Seeded from the word and the turn,
 * so two hawthorns from different words lean differently and the same hawthorn never
 * moves.
 */
export function plantSeed(word: string, turn: number): number {
  let h = 2166136261;
  for (const ch of `${word}:${turn}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  /*
   * The whole 32-bit range rather than a thousand buckets. A thousand sounds ample and
   * is not: two hundred plants drawn from it collide about fifty times, which on a
   * board means visibly repeated leans. This costs nothing and makes them all distinct.
   */
  return (h >>> 0) / 4294967296;
}
