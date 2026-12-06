/**
 * Checks the friends' table's made-up maps: that every square is a tile the game has,
 * that every tile's corners are a pairing the game has a tile for, that the river runs
 * where the lawn's stream does, and that there is ground left to build on.
 *
 *   npx tsx packages/web/src/lib/verify-wc2-map.ts
 */

import { BIOMES, T, TILE, buildable, makeMap, wet } from './wc2-map.js';
import { WC2_TILESETS } from './wc2-tiles.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const stream = (h: number) => (x: number) => h * (0.55 + 0.06 * Math.sin(x / 140));
const sizes: [number, number][] = [[820, 960], [1300, 1100], [390, 1400], [600, 700]];

for (const biome of BIOMES) {
  const set = WC2_TILESETS[biome];
  const pairs = new Set(Object.keys(set.mixed).map((k) => k.split('-').slice(0, 2).map(Number).sort((a, b) => a - b).join('-')));
  let squares = 0;
  let missing = 0;
  let unfit = 0;
  let dry = 0;
  let wetBanks = 0;
  let room = 0;
  for (let seed = 1; seed <= 12; seed += 1) {
    for (const [w, h] of sizes) {
      const m = makeMap({ width: w, height: h, seed, biome, stream: stream(h), streamHalf: 22 });
      const W = m.cols + 1;
      for (let y = 0; y < m.rows; y += 1) {
        for (let x = 0; x < m.cols; x += 1) {
          squares += 1;
          const t = m.tiles[y * m.cols + x]!;
          if (t < 0 || t >= set.count) missing += 1;
          const c = [m.corners[y * W + x]!, m.corners[y * W + x + 1]!, m.corners[(y + 1) * W + x]!, m.corners[(y + 1) * W + x + 1]!];
          const kinds = [...new Set(c)].sort((a, b) => a - b);
          if (kinds.length > 2 || (kinds.length === 2 && !pairs.has(kinds.join('-')))) unfit += 1;
        }
      }
      // The river, along the stream: its middle wet all the way across, its banks dry.
      for (let x = TILE; x < w - TILE; x += TILE) {
        if (!wet(m, x, stream(h)(x))) dry += 1;
        if (wet(m, x, stream(h)(x) + 22 + TILE * 1.5)) wetBanks += 1;
      }
      for (let y = 160; y < h - 64; y += 48) for (let x = 64; x < w - 64; x += 48) if (buildable(m, x, y, 40)) room += 1;
      // The top is a treeline.
      if (seed === 1 && w === 820) check(m.corners[1 * W + 5] === T.forest, `${biome}: woods along the top`);
    }
  }
  check(missing === 0, `${biome}: every square is a tile the game has (${squares} squares)`);
  check(unfit === 0, `${biome}: every tile's corners are a pairing the game draws${unfit ? ` (${unfit} are not)` : ''}`);
  check(dry === 0, `${biome}: the river runs where the stream does${dry ? ` (${dry} dry crossings)` : ''}`);
  check(wetBanks < 4, `${biome}: and its banks are dry ground (${wetBanks} wet)`);
  check(room > 200, `${biome}: there is plenty of ground to build on (${room} open spots)`);
}

// The same seed, the same map: everybody watching a game sees one war.
const a = makeMap({ width: 820, height: 960, seed: 42, stream: stream(960), streamHalf: 22 });
const b = makeMap({ width: 820, height: 960, seed: 42, stream: stream(960), streamHalf: 22 });
check(a.biome === b.biome && a.tiles.every((t, i) => t === b.tiles[i]), 'the same game makes the same map for everybody');
const biomes = new Set(Array.from({ length: 40 }, (_, s) => makeMap({ width: 400, height: 400, seed: s, stream: () => 200, streamHalf: 20 }).biome));
check(biomes.size === 4, `and different games land in all four kinds of country (${[...biomes].join(', ')})`);

// --- where in Azeroth -------------------------------------------------------------------

{
  const { ZONES, zoneFor, MAP_WIDTH, MAP_HEIGHT } = await import('./azeroth.js');
  const { onKalimdor } = await import('../components/AzerothMap.js');
  check(BIOMES.every((b) => ZONES.some((z) => z.biome === b)), 'every kind of country is some zone of Kalimdor');
  check(ZONES.every((z) => z.x >= 0 && z.x <= MAP_WIDTH && z.y >= 0 && z.y <= MAP_HEIGHT), 'and every zone is on the map');
  const wet = ZONES.filter((z) => !onKalimdor(z.x, z.y)).map((z) => z.name);
  check(wet.length === 0, `on Kalimdor's land, not out at sea${wet.length ? ` (${wet.join(', ')})` : ''}`);
  check(!ZONES.some((z) => /orgrimmar|stormwind|ironforge|undercity|thunder bluff/i.test(z.name)), 'and none is a city');
  check(zoneFor('game 42') === zoneFor('game 42'), "a game's zone is the same every time it is asked");
  const seen = new Set(Array.from({ length: 200 }, (_, i) => zoneFor(`game ${i}`).biome));
  check(seen.size === BIOMES.length, `and games are fought in every kind of country (${[...seen].join(', ')})`);
  const named = new Set(Array.from({ length: 400 }, (_, i) => zoneFor(`game ${i}`).name));
  check(named.size === ZONES.length, `in every zone, given games enough (${named.size} of ${ZONES.length})`);
}

console.log(failed === 0 ? '\nall map checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
