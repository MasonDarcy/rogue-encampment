/**
 * Where in Kalimdor a friends' game is fought.
 *
 * Every game is somewhere real — a zone of Kalimdor anybody who played would know — and
 * the country on the field behind the board is that zone's: snow for Winterspring or the
 * heights of Hyjal; forest for Ashenvale, Darkshore, Moonglade, Azshara, Feralas or the
 * grass of Mulgore; the dry country of the Barrens, Durotar, Desolace, Stonetalon, the
 * Thousand Needles, Tanaris or Silithus; the marsh and jungle of Dustwallow, Felwood or
 * Un'Goro. Cities are left out: nobody fights a war in Orgrimmar's streets.
 *
 * The zone comes from the game's seed (dealt once, when the game starts), so it is the
 * same zone for the whole game and for everybody watching, and a different one, as like
 * as not, next game. The map in the sidebar (AzerothMap) marks it.
 */

import { BIOMES, hash, seeded } from './wc2-map.js';
import type { Biome } from './wc2-tiles.js';

/** The map's drawing: Kalimdor is tall, so the map is too. */
export const MAP_WIDTH = 200;
export const MAP_HEIGHT = 250;

/**
 * A place on the map, from where it is on the continent: `x` from the far west coast (0)
 * to the far east (1), `y` from the north (0) to the south (1), as on the game's own map
 * of Kalimdor, which is a little wider than its coasts.
 */
export const onMap = (x: number, y: number): { x: number; y: number } => ({
  x: Math.round((18 + (x - 0.19) * 235) * 10) / 10,
  y: Math.round((6 + y * 238) * 10) / 10,
});

export interface Zone {
  name: string;
  land: 'Kalimdor';
  biome: Biome;
  /** On AzerothMap's drawing (MAP_WIDTH by MAP_HEIGHT). */
  x: number;
  y: number;
}

const zone = (name: string, biome: Biome, x: number, y: number): Zone => ({ name, land: 'Kalimdor', biome, ...onMap(x, y) });

export const ZONES: readonly Zone[] = [
  zone('Winterspring', 'winter', 0.64, 0.14),
  zone('Mount Hyjal', 'winter', 0.57, 0.25),
  zone('Ashenvale', 'forest', 0.47, 0.39),
  zone('Darkshore', 'forest', 0.4, 0.21),
  zone('Moonglade', 'forest', 0.52, 0.15),
  zone('Azshara', 'forest', 0.79, 0.32),
  zone('Feralas', 'forest', 0.29, 0.72),
  zone('Mulgore', 'forest', 0.41, 0.64),
  zone('The Barrens', 'wasteland', 0.57, 0.55),
  zone('Durotar', 'wasteland', 0.69, 0.48),
  zone('Desolace', 'wasteland', 0.27, 0.59),
  zone('Stonetalon Mountains', 'wasteland', 0.33, 0.46),
  zone('Thousand Needles', 'wasteland', 0.55, 0.79),
  zone('Tanaris', 'wasteland', 0.64, 0.88),
  zone('Silithus', 'wasteland', 0.4, 0.89),
  zone('Dustwallow Marsh', 'swamp', 0.67, 0.68),
  zone('Felwood', 'swamp', 0.48, 0.28),
  zone("Un'Goro Crater", 'swamp', 0.5, 0.87),
];

/**
 * A game's zone, from its seed: a kind of country first, each as likely as any other (so
 * snow is not rarer for having fewer zones), then one of that country's zones.
 */
export function zoneFor(seed: string): Zone {
  const random = seeded(hash(`zone ${seed}`));
  const biome = BIOMES[Math.floor(random() * BIOMES.length)]!;
  const zones = ZONES.filter((z) => z.biome === biome);
  return zones[Math.floor(random() * zones.length)]!;
}
