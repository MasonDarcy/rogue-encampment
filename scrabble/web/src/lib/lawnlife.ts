/**
 * Life the lawn earns.
 *
 * Ten species that appear as a player's score climbs, scattered on the grass
 * itself rather than kept in the score gardens — the lawn slowly filling with
 * clover, bugs and blooms *is* the scoreboard, the way the gardens are, but
 * ambient: nothing here says a number.
 *
 * The order is a progression from humble to celebrated. Clover at five points
 * because anybody who has played a word deserves clover; fireflies at a hundred
 * and fifty because they only show at dusk and a score like that has usually
 * taken until dusk. The trillium is at hundred thirty for the obvious local
 * reason — it is Ontario's flower, and this lawn is in Madoc.
 *
 * Everything is placed deterministically from the same `wobble` the rest of the
 * garden uses: a poll landing every two seconds must not make a ladybug jump.
 * Positions are percentages of the lawn, same convention as the shore life, and
 * placement is relative to the stream because the stream is the one landmark —
 * bank species sit against the water, water species over it, grass species
 * pushed well clear of it, and shade species up under the hedge.
 *
 *   npx tsx packages/web/src/lib/verify-lawnlife.ts
 */

import { wobble } from './garden.js';
import { streamAtX, WATER_HALF } from './stream.js';

export type LifeKind =
  | 'clover'
  | 'dandelion'
  | 'ladybug'
  | 'snail'
  | 'bee'
  | 'toadstool'
  | 'monarch'
  | 'dragonfly'
  | 'trillium'
  | 'firefly';

export type Habitat = 'grass' | 'bank' | 'water' | 'shade';

export interface LifeSpecies {
  kind: LifeKind;
  /** Points a player needs before the first one appears. */
  at: number;
  /** The most of this species one player can put on the lawn. */
  cap: number;
  /** Points per additional one after the first. */
  per: number;
  habitat: Habitat;
}

/**
 * Thresholds are strictly increasing so the lawn reads as a progression;
 * verify-lawnlife.ts holds that line.
 */
export const LIFE_SPECIES: readonly LifeSpecies[] = [
  { kind: 'clover', at: 5, cap: 5, per: 35, habitat: 'grass' },
  { kind: 'dandelion', at: 15, cap: 4, per: 45, habitat: 'grass' },
  { kind: 'ladybug', at: 30, cap: 3, per: 55, habitat: 'grass' },
  { kind: 'snail', at: 45, cap: 2, per: 70, habitat: 'bank' },
  { kind: 'bee', at: 60, cap: 2, per: 70, habitat: 'grass' },
  { kind: 'toadstool', at: 75, cap: 2, per: 80, habitat: 'grass' },
  { kind: 'monarch', at: 90, cap: 2, per: 80, habitat: 'grass' },
  { kind: 'dragonfly', at: 110, cap: 2, per: 90, habitat: 'water' },
  { kind: 'trillium', at: 130, cap: 3, per: 60, habitat: 'shade' },
  { kind: 'firefly', at: 150, cap: 3, per: 75, habitat: 'grass' },
];

/** How far off the waterline each habitat stands, in half-widths of the water. */
const GRASS_CLEAR = 2.2;
const BANK_NEAR = 1.5;

export interface LawnLifeThing {
  kind: LifeKind;
  /** Percentage across and down the lawn. */
  x: number;
  y: number;
  flip: boolean;
  seed: number;
}

/** How many of a species one seat has earned. */
export function countFor(species: LifeSpecies, score: number): number {
  if (score < species.at) return 0;
  return Math.min(species.cap, 1 + Math.floor((score - species.at) / species.per));
}

/**
 * Where an earned thing stands.
 *
 * X is biased into the outer thirds of the lawn, because the board covers the
 * middle — a critter behind the board is diegetically fine but fifteen of them
 * would make the whole feature invisible on a laptop. Y is taken from the
 * water's own height at that X and pushed off it by habitat, which is what
 * keeps a toadstool from growing mid-stream without anybody checking overlap.
 */
function place(species: LifeSpecies, key: string, i: number): LawnLifeThing {
  const u = (i + wobble(`${key}:x`, i)) / species.cap;
  const x = u < 0.5 ? 4 + u * 2 * 29 : 67 + (u - 0.5) * 2 * 29;

  const on = streamAtX(x);
  const side = wobble(`${key}:side`, i) < 0.5 ? -1 : 1;
  const w = wobble(`${key}:d`, i);

  let y: number;
  if (species.habitat === 'shade') {
    // Under the hedge along the top, where a trillium would actually grow.
    y = 6 + w * 9;
  } else if (species.habitat === 'water') {
    y = on.y + side * WATER_HALF * 0.8 * w;
  } else if (species.habitat === 'bank') {
    y = on.y + side * WATER_HALF * (BANK_NEAR + w * 1.1);
  } else {
    y = on.y + side * (WATER_HALF * GRASS_CLEAR + w * 26);
  }

  // Off the bottom or top: stand on the other bank instead, then hold the edge.
  if (y < 5 || y > 95) {
    y = on.y - side * (species.habitat === 'grass' ? WATER_HALF * GRASS_CLEAR + w * 26 : WATER_HALF * BANK_NEAR);
  }
  y = Math.max(5, Math.min(95, y));

  return {
    kind: species.kind,
    x,
    y,
    flip: wobble(`${key}:f`, i) < 0.5,
    seed: wobble(`${key}:s`, i),
  };
}

/**
 * Everything every seat has earned, ready to stand on the lawn.
 *
 * Per seat rather than per table: two players past thirty points means two
 * sets of ladybugs, which is the point — the lawn is as alive as the game is.
 */
export function lawnLifeFor(
  seats: ReadonlyArray<{ character: string; score: number }>,
): LawnLifeThing[] {
  const out: LawnLifeThing[] = [];
  for (const seat of seats) {
    for (const species of LIFE_SPECIES) {
      const count = countFor(species, seat.score);
      for (let i = 0; i < count; i += 1) {
        out.push(place(species, `${seat.character}:${species.kind}`, i));
      }
    }
  }
  return out;
}
