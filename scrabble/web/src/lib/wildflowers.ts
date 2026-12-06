/**
 * The wild meadow either side of the board.
 *
 * The beds under the board are cultivated: they grade a player's plants by their
 * best word, so a bed says something about *how* somebody is winning. This is the
 * other thing — points spilling out into the grass. Every few points puts up one
 * more flower somewhere in the empty green, in that player's colour, and by the
 * end of a game the lawn shows who has been scoring without anybody reading a
 * number.
 *
 * All of it is a pure function of the seats, and that is load-bearing rather than
 * tidy: the panel re-renders on every poll, so anything positioned with
 * `Math.random()` would jump around every two seconds. Flower seven of the owl is
 * always in the same spot, so a re-render is a no-op and the bees keep their
 * animation instead of restarting it.
 *
 * Layout only. Nothing here knows about SVG — see Wildflowers.tsx for the drawing
 * and verify-wildflowers.ts for the checks.
 */

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { bloomOf } from './characters.js';
import { wobble } from './garden.js';
import { gardenFor, type Species } from './plants.js';

/**
 * The patch's own coordinate space.
 *
 * Not quite twice as deep as it is wide. The patch is drawn at the gutter's width
 * and takes its own height from this ratio, and the box it sits in clips the
 * overflow — so a much deeper field would put its far half above the top of the
 * gutter and simply throw those flowers away.
 */
export const PATCH_WIDTH = 100;
export const PATCH_DEPTH = 180;

/**
 * How big anything is drawn, against the patch's coordinates.
 *
 * This is the knob. It is separate from the depth scaling because that one is a
 * perspective cue and this one is a decision about how much of the lawn the
 * flowers should take up — they are scenery beside a board covered in small
 * print, and the first version was drawing them the size of the print.
 *
 * The size on screen is this times the patch's own scale, and the patch is drawn
 * at the gutter's width. That is why the width is capped in the stylesheet: this
 * page has no maximum width, so on a wide monitor the gutters run to several
 * hundred pixels and everything in them was being scaled up to match. A knob
 * tuned on a laptop would have been invisible there and vice versa.
 *
 * Bugs get their own, slightly larger, because a bee shrunk in proportion to a
 * flower this small is a single grey pixel.
 */
export const PLANT_SIZE = 0.26;
export const BUG_SIZE = 0.36;

/**
 * Points per flower.
 *
 * Deliberately coarser than the beds' five, because there are two patches and a
 * flower here is a whole plant in open grass rather than one more stem in a row.
 * A first decent word puts up two or three.
 */
export const POINTS_PER_FLOWER = 8;

/** Per player, before the lawn starts to look like a wildflower catalogue. */
export const MAX_PER_PLAYER = 26;

/**
 * Across everybody.
 *
 * Six players at eighteen each would be over a hundred plants in two gutters. The
 * cap is spread evenly rather than first-come, so nobody's flowers are the ones
 * that get dropped — and because seats cannot change once a game starts, the
 * per-player share never changes mid-game and no flower ever moves.
 */
export const MAX_FLOWERS = 84;

/** Kept off the edges so no bloom is half-clipped by the gutter. */
const X_MIN = 10;
const X_MAX = 90;
const Y_NEAR = PATCH_DEPTH - 6;
const Y_FAR = 16;

export type WildKind = 'daisy' | 'lupin' | 'clover';
export type Side = 'left' | 'right';

export interface Wildflower {
  /** Which gutter it grows in. */
  side: Side;
  character: string;
  /** What this player actually played, and so what came up here. */
  species: Species;
  /** The turn that grew it, for a stable identity across polls. */
  turn: number;
  /** How well that word scored, which decides how vigorous the plant is. */
  vigour: number;
  kind: WildKind;
  /** Where the stem meets the ground. */
  x: number;
  y: number;
  /** Stem length and its lean, before scaling. */
  height: number;
  lean: number;
  /**
   * Nearer flowers are bigger.
   *
   * There is no camera here and no horizon, so this is the only thing making the
   * patch read as ground receding rather than a wall of flowers.
   */
  scale: number;
  /** Where the flower head ends up, which is what a bee needs. */
  bx: number;
  by: number;
  bloom: string;
  /** A stable roll, for whatever the drawing wants to vary. */
  roll: number;
}

export interface Pollinator {
  kind: 'bee' | 'moth';
  /** Flower heads to work, in order, returning to the first. */
  stops: Array<{ x: number; y: number }>;
  /** Seconds for one full round, and a negative offset so they never fly in step. */
  durationS: number;
  delayS: number;
  bobS: number;
}

function kindFor(roll: number): WildKind {
  if (roll < 0.52) return 'daisy';
  if (roll < 0.82) return 'lupin';
  return 'clover';
}

/**
 * Every flower the current scores have earned, far ones first.
 *
 * Sorted by depth so a drawing loop can paint in order and have near flowers
 * overlap far ones.
 */
/**
 * Everything growing in the gutters, far ones first.
 *
 * Grown from the plays rather than from the scores, which is the change that makes
 * this worth looking at. It used to put up an anonymous flower every eight points, so
 * the meadow said only "somebody is winning" — the same thing the number said. Now a
 * word puts its own plant in the scene: play a long noun and an oak appears beside the
 * board, play a Dutch word and it is a tulip, and the lawn ends up being a record of
 * how the game went rather than a bar chart lying on its side.
 *
 * A good word puts up more than one, too. A thirty-point play should be visible from
 * across the room as something having happened, and one more flower among forty is
 * not.
 */
export function wildflowersFor(
  seats: readonly ScrabbleSeat[],
  scores: readonly ScoreTick[] = [],
): Wildflower[] {
  if (seats.length === 0) return [];
  const share = Math.min(MAX_PER_PLAYER, Math.floor(MAX_FLOWERS / seats.length));
  const out: Wildflower[] = [];

  for (const seat of seats) {
    const bloom = bloomOf(seat.character);
    const bed = gardenFor(seat.character, scores, 40);

    /*
     * Newest first, so that when a long game runs past the cap it is the recent plays
     * that are on show. A meadow frozen at somebody's opening move would be the least
     * interesting possible version of this.
     */
    const recent = [...bed].reverse();
    let n = 0;

    for (const plant of recent) {
      if (n >= share) break;
      /*
       * One plant for a word, up to three for a good one — off the points it actually
       * scored, not off vigour. Vigour is measured against the player's own best word,
       * so an opening play always has a vigour of one and a twelve-point word would
       * have clumped exactly like a forty-point one.
       */
      const clump = 1 + Math.min(2, Math.floor(plant.gained / 16));

      for (let k = 0; k < clump && n < share; k += 1, n += 1) {
        const key = `${seat.character}:${plant.turn}:${k}`;
        /*
         * Seeded from the plant's own identity, never from its position in the list.
         * Using the running index meant every plant shifted the moment somebody played
         * another word, because the new one goes on the front — the whole meadow
         * rearranged itself once a turn.
         */
        const across = wobble(`${key}:x`, k);
        const depth = wobble(`${key}:y`, k);
        const roll = wobble(`${key}:r`, k);
        const side: Side = wobble(`${key}:s`, k) < 0.5 ? 'left' : 'right';

        const x = X_MIN + across * (X_MAX - X_MIN);
        const y = Y_FAR + depth * (Y_NEAR - Y_FAR);
        /*
         * Depth, then the species' own size. Without the second term a daisy came out
         * as tall as the maple beside it, which is what made the flowers look giant —
         * they were not too big for the lawn, they were too big for being daisies.
         */
        const near = 0.62 + 0.62 * ((y - Y_FAR) / (Y_NEAR - Y_FAR));
        const scale = near * PLANT_SIZE * plant.species.stature;
        const height = 15 + roll * 11;
        const lean = (across - 0.5) * 7;

        out.push({
          side,
          character: seat.character,
          species: plant.species,
          turn: plant.turn,
          vigour: plant.vigour,
          kind: kindFor(roll),
          x,
          y,
          height,
          lean,
          scale,
          bx: x + lean * scale,
          by: y - height * scale,
          bloom,
          roll,
        });
      }
    }
  }

  return out.sort((a, b) => a.y - b.y);
}

/**
 * Bees and moths for one patch.
 *
 * They work real flowers — every stop is a flower head that exists, which is why
 * the stops are picked here rather than scattered by the CSS. A bee hovering over
 * bare grass is worse than no bee.
 *
 * Four stops, spread through the patch by striding rather than by taking the first
 * four, so a bee crosses the meadow instead of fussing over one corner. Below four
 * flowers there is nothing to commute between and the patch gets none.
 */
export function pollinatorsFor(flowers: readonly Wildflower[], side: Side): Pollinator[] {
  const patch = flowers.filter((f) => f.side === side);
  if (patch.length < 4) return [];

  const many = patch.length >= 12 ? 2 : 1;
  const stride = Math.max(1, Math.floor(patch.length / 4));
  const out: Pollinator[] = [];

  for (let b = 0; b < many; b += 1) {
    const seed = `${side}:bug`;
    const start = Math.floor(wobble(seed, b) * patch.length);
    const stops: Array<{ x: number; y: number }> = [];

    for (let s = 0; s < 4; s += 1) {
      const f = patch[(start + s * stride) % patch.length]!;
      stops.push({ x: f.bx, y: f.by });
    }

    out.push({
      /* One bee is the default; a second visitor is a moth, for variety. */
      kind: b === 0 ? 'bee' : 'moth',
      stops,
      durationS: 11 + wobble(seed, b + 40) * 7,
      delayS: -wobble(seed, b + 80) * 12,
      bobS: 0.32 + wobble(seed, b + 120) * 0.2,
    });
  }

  return out;
}
