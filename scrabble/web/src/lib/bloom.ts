/**
 * The winner's garden, spread over the whole lawn.
 *
 * When a game ends, whatever the winner has been growing takes the place over — in the
 * proportions they actually grew it, so a game won on long nouns ends in woodland and
 * one won on Dutch words ends in tulips. It is the garden bed, scaled up to the scene.
 *
 * Layout only, and deterministic: the scatter comes from the winner's name and the
 * index, so the same finished game blooms the same way every time somebody looks at
 * it. A game that ended an hour ago should not be rearranging itself on every poll.
 */

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { gardenFor, plantSeed, type Plant, type Species } from './plants.js';

export interface Bloom {
  plant: Plant;
  /** Percentages across and down the lawn. */
  x: number;
  y: number;
  /** Nearer the front, drawn bigger and later. */
  scale: number;
  /** Seconds before this one comes up. */
  delay: number;
}

/** How many plants a finished game puts on the lawn. */
export const BLOOM_COUNT = 34;

/**
 * The winner's species, in the proportion they grew them.
 *
 * Sampling the bed rather than counting distinct species is the whole point: somebody
 * who played eleven nouns and one Dutch word should get a wood with a single tulip in
 * it, and an even split would tell the opposite story.
 */
export function bloomFor(
  seats: readonly ScrabbleSeat[],
  scores: readonly ScoreTick[],
  count = BLOOM_COUNT,
): { winner: ScrabbleSeat | null; blooms: Bloom[] } {
  const ranked = [...seats].sort((a, b) => b.score - a.score);
  const winner = ranked[0] ?? null;
  if (!winner || winner.score <= 0) return { winner: null, blooms: [] };

  // Their whole game, not the last dozen: this is a summary of how they won.
  const bed = gardenFor(winner.character, scores, 60);
  if (bed.length === 0) return { winner, blooms: [] };

  const blooms: Bloom[] = [];
  for (let i = 0; i < count; i += 1) {
    const source = bed[i % bed.length]!;
    const a = plantSeed(`${winner.character}:x`, i);
    const b = plantSeed(`${winner.character}:y`, i);
    const c = plantSeed(`${winner.character}:s`, i);

    /*
     * Depth decides size and order together, so the ones at the front are bigger and
     * arrive last — a lawn that filled from the front backwards would look like it was
     * being covered over rather than growing.
     */
    const depth = b;
    blooms.push({
      plant: { ...source, vigour: Math.max(0.3, Math.min(1, source.vigour * (0.7 + c * 0.6))) },
      x: 2 + a * 96,
      y: 26 + depth * 70,
      /*
       * Times the species' own size, so a lawn won on short words comes up as a
       * carpet of small flowers and one won on long nouns comes up as a stand of
       * trees. Both are the winner's garden; they should not be the same height.
       */
      scale: (0.55 + depth * 0.85) * source.species.stature,
      delay: 0.15 + depth * 1.6 + a * 0.4,
    });
  }

  // Back to front, so nearer plants overlap the ones behind them.
  return { winner, blooms: blooms.sort((p, q) => p.y - q.y) };
}

/** What the winner mostly grew, for the banner to name. */
export function signatureOf(blooms: readonly Bloom[]): Species | null {
  if (blooms.length === 0) return null;
  const tally = new Map<string, { species: Species; n: number }>();
  for (const bloom of blooms) {
    const at = tally.get(bloom.plant.species.id) ?? { species: bloom.plant.species, n: 0 };
    at.n += 1;
    tally.set(bloom.plant.species.id, at);
  }
  return [...tally.values()].sort((a, b) => b.n - a.n)[0]?.species ?? null;
}
