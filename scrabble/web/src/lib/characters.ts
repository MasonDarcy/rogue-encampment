/**
 * The playing pieces.
 *
 * Twelve-by-twelve pixel busts, one per character, in the spirit of the little
 * metal tokens in a Monopoly box: you pick the dog because you always pick the
 * dog, and it saves anybody having to invent a name for themselves.
 *
 * Each sprite is twelve rows of exactly twelve characters. A digit indexes that
 * character's own palette; `.` is transparent. Hand-drawn rather than generated,
 * because a generator that builds six animals from one recipe builds six of the
 * same animal — the ears and the muzzle are precisely what a recipe flattens.
 *
 * Twelve pixels is a chosen size: the sprite has to hold up at about twenty
 * pixels wide in the seat list, and much below twelve there is nothing left to
 * lose. verify-characters.ts prints them as ASCII, which is the only honest way
 * to author pixel art without being able to see the screen.
 */

import { WC2_CLASSES, WC2_UNITS } from './wc2-units.js';

export interface CharacterArt {
  /** Palette indexed by the digits appearing in `rows`. */
  palette: Record<string, string>;
  rows: readonly string[];
  /**
   * The colour this player's flowers grow in.
   *
   * Chosen rather than taken from the sprite: the raccoon's grey and the owl's
   * dun make miserable flowers, and what matters here is that the six beds are
   * told apart at a glance, not that a fox's marigolds match its fur exactly.
   */
  bloom: string;
}

export const SPRITE_SIZE = 12;
export const TRANSPARENT = '.';

/**
 * Outlines are a very dark brown rather than black, and the whites are warm.
 * Shared so the set reads as one hand rather than six.
 */
const INK = '#2a211c';
const EYE = '#241d19';
const WHITE = '#f6f1e4';
const NOSE = '#d98495';

export const CHARACTER_ART: Record<string, CharacterArt> = {
  cat: {
    bloom: '#f2a13c',
    palette: { 1: '#e29a4e', 2: INK, 3: WHITE, 4: NOSE, 5: EYE },
    rows: [
      '..2......2..',
      '.212....212.',
      '.2112..2112.',
      '.2111221112.',
      '221111111122',
      '215111111512',
      '211111111112',
      '211134431112',
      '211133331112',
      '.2111111112.',
      '..22111122..',
      '...222222...',
    ],
  },

  dog: {
    bloom: '#4f8fd0',
    palette: { 1: '#c08a5a', 2: INK, 3: WHITE, 4: '#8a5a34', 5: EYE },
    rows: [
      '...2....2...',
      '..242..242..',
      '.2442..2442.',
      '.2441111442.',
      '.2411111142.',
      '.2151111512.',
      '.2111111112.',
      '.2113333112.',
      '.2133443312.',
      '.2213333122.',
      '..22111122..',
      '...222222...',
    ],
  },

  fox: {
    bloom: '#e2582f',
    palette: { 1: '#d9662f', 2: INK, 4: '#f2e3cd', 5: EYE, 6: '#b04f22' },
    rows: [
      '.2........2.',
      '.212....212.',
      '.2612..2162.',
      '.2611221162.',
      '221111111122',
      '215111111512',
      '211144441112',
      '211444444112',
      '.2144444412.',
      '.2214444122.',
      '..22444422..',
      '...222222...',
    ],
  },

  owl: {
    bloom: '#b483d6',
    palette: { 1: '#9a8468', 2: INK, 3: WHITE, 4: '#e0b64f', 5: EYE, 6: '#7b6851' },
    rows: [
      '..22....22..',
      '.2211..1122.',
      '221111111122',
      '211331133112',
      '213531135312',
      '211331133112',
      '211114411112',
      '216111111612',
      '211611116112',
      '.2111111112.',
      '..22111122..',
      '...24..42...',
    ],
  },

  frog: {
    bloom: '#5fc27e',
    palette: { 1: '#6aa84f', 2: INK, 3: WHITE, 4: '#4f8437', 5: EYE, 6: '#c9d98a' },
    rows: [
      '..2......2..',
      '.2332..2332.',
      '.2352..2532.',
      '221111111122',
      '211111111112',
      '241111111142',
      '224111111422',
      '.2244444422.',
      '.2166666612.',
      '.2216666122.',
      '..222..222..',
      '............',
    ],
  },

  // The computer player: a scarlet macaw, in profile, since a parrot is its hooked beak.
  // Its flowers are a teal none of the animals has, the colour of a screen.
  parrot: {
    bloom: '#2fb5a8',
    palette: { 1: '#d23a2c', 2: INK, 3: WHITE, 4: '#efe3c4', 5: EYE, 6: '#3a302a', 7: '#f2c230', 8: '#2f6cc4' },
    rows: [
      '....22222...',
      '...2111112..',
      '..211111112.',
      '.21111133322',
      '.21111353342',
      '.21111333442',
      '.21111134642',
      '.2111111266.',
      '.21771112.2.',
      '.27788112...',
      '..288812....',
      '...2222.....',
    ],
  },

  raccoon: {
    bloom: '#e8748f',
    palette: { 1: '#9aa0a6', 2: INK, 3: WHITE, 4: '#3f4348', 5: EYE },
    rows: [
      '..2......2..',
      '.212....212.',
      '.2112..2112.',
      '.2111221112.',
      '221111111122',
      '244444444442',
      '243544445342',
      '211444444112',
      '211134431112',
      '.2111111112.',
      '..22111122..',
      '...222222...',
    ],
  },
};

/**
 * The class a friends' piece is, for its portrait and colour: the piece itself, or, for
 * one of the Warcraft units the friends sat as before the classes (shared/scrabble.ts,
 * RETIRED_CHARACTERS), the class drawn as that unit, else the first of its side. Null for
 * an animal.
 */
export function wc2ClassOf(character: string): string | null {
  if (WC2_CLASSES[character]) return character;
  const unit = WC2_UNITS[character];
  if (!unit) return null;
  const classes = Object.entries(WC2_CLASSES);
  return (classes.find(([, c]) => c.hero === character) ?? classes.find(([, c]) => c.side === unit.side))?.[0] ?? null;
}

/**
 * The colour a piece's flowers grow in, whichever table it plays at.
 *
 * The animals carry it on their pixel art; the friends' classes are pictures, so theirs
 * is their player colour (lib/wc2-units.ts). Everything that colours a garden, a graph
 * line or a shoreline asks here rather than reading either table directly.
 */
export const bloomOf = (character: string): string => {
  const cls = wc2ClassOf(character);
  return CHARACTER_ART[character]?.bloom ?? (cls ? WC2_CLASSES[cls]!.colour : '#e8c46a');
};
