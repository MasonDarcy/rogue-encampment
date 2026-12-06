/**
 * A Warcraft II map for the friends' table, made up fresh for each game.
 *
 * Built the way the game builds its maps: terrain is decided at the corners of a grid of
 * 32-pixel tiles, and each tile is then whichever of the game's own tiles has those four
 * corners (lib/wc2-tiles.ts, cut from the game's tilesets). So where forest meets grass
 * the edge is the game's own ragged treeline, a pond has a shore, and a rock outcrop
 * stands on bare dirt — because those are the only ways the game's tiles fit together:
 *
 *     dark water — shore — grass — forest        (light water off dark water,
 *                    |        |                   light grass off dark grass,
 *                  rock    light grass            rock only on shore)
 *
 * Every map has the stream, along the same curve the rest of the lawn uses (lib/stream)
 * so the units wade where the water is drawn; a treeline across the top; and, scattered
 * by the game's seed, ponds, patches of bare dirt, rocky outcrops, clumps of forest and
 * paler grass. The ground itself comes with the game's own doodads — stones, mushrooms,
 * skulls — at the game's own frequency, since its tile lists repeat the plain tiles.
 *
 * Pure and seeded: the same game on the same size of lawn makes the same map for
 * everybody watching. The renderer (components/WarcraftField.tsx) draws it, and the
 * simulation is told where the water, the forest and the rock are.
 */

import { WC2_TILESETS, type Biome } from './wc2-tiles.js';

export const TILE = 32;

/** The game's terrains, as its tilesets number them. */
export const T = {
  lightWater: 1,
  water: 2,
  lightShore: 3,
  shore: 4,
  lightGrass: 5,
  grass: 6,
  forest: 7,
  rock: 8,
} as const;

export const BIOMES: readonly Biome[] = ['forest', 'winter', 'wasteland', 'swamp'];

export interface WarMap {
  biome: Biome;
  cols: number;
  rows: number;
  /** The terrain at each corner: (cols + 1) by (rows + 1). */
  corners: Uint8Array;
  /** The tile drawn in each square: cols by rows, an index into the biome's atlas. */
  tiles: Int16Array;
}

/** A seeded random, so a map is the same for everybody watching the same game. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number for a string, for seeding: the same text, the same number. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Which terrains may share a tile: the boundaries the game has tiles for. Read from the
 * tileset rather than written down, so it is whatever the game says it is.
 */
function boundaries(biome: Biome): Set<string> {
  const out = new Set<string>();
  for (const key of Object.keys(WC2_TILESETS[biome].mixed)) {
    const [a, b] = key.split('-').map(Number);
    out.add(`${Math.min(a!, b!)}-${Math.max(a!, b!)}`);
  }
  return out;
}

export interface MapOptions {
  /** The lawn, in pixels. */
  width: number;
  height: number;
  seed: number;
  /** Where the stream runs: its middle, in pixels down, at a given distance across. */
  stream: (x: number) => number;
  /** Half the stream's width, in pixels. */
  streamHalf: number;
  /** Override the biome, which is otherwise chosen by the seed. */
  biome?: Biome;
}

export function makeMap(o: MapOptions): WarMap {
  const random = seeded(o.seed);
  const biome = o.biome ?? BIOMES[Math.floor(random() * BIOMES.length)]!;
  const set = WC2_TILESETS[biome];
  const cols = Math.ceil(o.width / TILE) + 1;
  const rows = Math.ceil(o.height / TILE) + 1;
  const W = cols + 1;
  const corners = new Uint8Array(W * (rows + 1)).fill(T.grass);
  const at = (x: number, y: number) => corners[y * W + x]!;
  const put = (x: number, y: number, t: number) => {
    if (x >= 0 && y >= 0 && x <= cols && y <= rows) corners[y * W + x] = t;
  };
  const between = (lo: number, hi: number) => lo + random() * (hi - lo);

  /** Every corner within a wobbly circle, measured in tiles. */
  const blob = (cx: number, cy: number, r: number, each: (x: number, y: number, d: number) => void) => {
    const wobble = Array.from({ length: 8 }, () => between(0.8, 1.2));
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y += 1) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x += 1) {
        const a = Math.atan2(y - cy, x - cx);
        const k = wobble[Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 8]!;
        each(x, y, Math.hypot(x - cx, y - cy) / k);
      }
    }
  };
  /** Somewhere for a feature: a corner on the lawn, below the treeline, clear of the stream. */
  const somewhere = (margin: number): { x: number; y: number } | null => {
    for (let tries = 0; tries < 40; tries += 1) {
      const x = between(margin, cols - margin);
      const y = between(4 + margin, rows - margin);
      const clear = Math.abs(y * TILE - o.stream(x * TILE)) > o.streamHalf + (margin + 2) * TILE;
      if (clear) return { x, y };
    }
    return null;
  };

  // Paler grass, in drifts.
  for (let i = 0; i < Math.round((cols * rows) / 120); i += 1) {
    const p = somewhere(1);
    if (p) blob(p.x, p.y, between(1.5, 3.5), (x, y, d) => d < 1 && put(x, y, T.lightGrass));
  }

  // Bare dirt.
  for (let i = 0; i < Math.round((cols * rows) / 260); i += 1) {
    const p = somewhere(2);
    if (p) blob(p.x, p.y, between(1.2, 2.4), (x, y, d) => d < 1 && put(x, y, T.shore));
  }

  // Rock, standing on dirt as it does in the game.
  for (let i = 0; i < Math.max(1, Math.round((cols * rows) / 420)); i += 1) {
    const p = somewhere(3);
    if (!p) continue;
    const r = between(1, 1.8);
    blob(p.x, p.y, r + 1.4, (x, y, d) => d < 1 && put(x, y, T.shore));
    blob(p.x, p.y, r, (x, y, d) => d < 1 && put(x, y, T.rock));
  }

  // Ponds: dark water, a light middle if there is room, and a shore.
  for (let i = 0; i < Math.round((cols * rows) / 500); i += 1) {
    const p = somewhere(3);
    if (!p) continue;
    const r = between(1.3, 2.4);
    blob(p.x, p.y, r + 1.3, (x, y, d) => d < 1 && put(x, y, T.shore));
    blob(p.x, p.y, r, (x, y, d) => d < 1 && put(x, y, T.water));
    if (r > 2) blob(p.x, p.y, r - 1.2, (x, y, d) => d < 1 && put(x, y, T.lightWater));
  }

  // The stream, with its banks: water where the lawn's own stream is, and shore beside it.
  for (let y = 0; y <= rows; y += 1) {
    for (let x = 0; x <= cols; x += 1) {
      const d = Math.abs(y * TILE - o.stream(x * TILE));
      if (d < o.streamHalf) put(x, y, T.water);
      else if (d < o.streamHalf + TILE * 0.9) put(x, y, T.shore);
    }
  }

  // Forest: a ragged treeline across the top, and clumps where there is only grass.
  for (let x = 0; x <= cols; x += 1) {
    const depth = 2 + Math.round(between(0, 1.4));
    for (let y = 0; y <= depth; y += 1) if (at(x, y) === T.grass || at(x, y) === T.lightGrass) put(x, y, T.forest);
  }
  // Big enough to read as woods: a forest corner only shows trees with forest round it.
  for (let i = 0; i < Math.round((cols * rows) / 110); i += 1) {
    const p = somewhere(2);
    if (!p) continue;
    blob(p.x, p.y, between(2.4, 4.4), (x, y, d) => {
      if (d < 1 && (at(x, y) === T.grass || at(x, y) === T.lightGrass)) put(x, y, T.forest);
    });
  }

  repair(corners, cols, rows, boundaries(biome));

  // Each square's tile: the game's tile for its four corners, a variant picked at random.
  const tiles = new Int16Array(cols * rows);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      tiles[y * cols + x] = pick(set, [at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)], random);
    }
  }
  return { biome, cols, rows, corners, tiles };
}

/**
 * Make every tile's corners a combination the game has a tile for: one terrain, or two
 * that share a boundary. Features laid one over another can leave a corner of forest
 * against dirt, or grass against water; each such corner is moved one step along the
 * chain towards plain grass (forest and pale grass back to grass, grass or rock next
 * to water to shore), until nothing is left that the tileset cannot draw.
 */
function repair(corners: Uint8Array, cols: number, rows: number, pairs: Set<string>): void {
  const W = cols + 1;
  const ok = (ts: number[]) => {
    const kinds = [...new Set(ts)];
    return kinds.length === 1 || (kinds.length === 2 && pairs.has(`${Math.min(kinds[0]!, kinds[1]!)}-${Math.max(kinds[0]!, kinds[1]!)}`));
  };
  for (let pass = 0; pass < 12; pass += 1) {
    let changed = false;
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const idx = [y * W + x, y * W + x + 1, (y + 1) * W + x, (y + 1) * W + x + 1];
        const ts = idx.map((i) => corners[i]!);
        if (ok(ts)) continue;
        const has = (...want: number[]) => ts.some((t) => want.includes(t));
        for (const i of idx) {
          const t = corners[i]!;
          let to = t;
          if ((t === T.forest || t === T.lightGrass) && has(T.lightWater, T.water, T.lightShore, T.shore, T.rock)) to = T.grass;
          else if (t === T.grass && has(T.lightWater, T.water, T.rock)) to = T.shore;
          else if (t === T.lightWater && has(T.shore, T.lightShore, T.grass, T.lightGrass)) to = T.water;
          // Rock and water never meet in the game: a rock that ended up at the water's
          // edge (a pond or the river laid over its ring of dirt) wears down to shore.
          else if (t === T.rock && has(T.lightWater, T.water)) to = T.shore;
          else if (t === T.lightShore && !has(T.shore)) to = T.shore;
          else if (t === T.forest && has(T.lightGrass)) to = T.grass;
          if (to !== t) {
            corners[i] = to;
            changed = true;
          }
        }
      }
    }
    if (!changed) break;
  }
}

/** The game's tile for these four corners (top-left, top-right, bottom-left, bottom-right). */
function pick(set: (typeof WC2_TILESETS)[Biome], c: number[], random: () => number): number {
  const kinds = [...new Set(c)];
  const choose = (list: readonly number[] | undefined) => (list && list.length ? list[Math.floor(random() * list.length)]! : -1);
  if (kinds.length === 1) return choose(set.solid[kinds[0]!]);
  if (kinds.length === 2) {
    const [a, b] = kinds as [number, number];
    const mask = (t: number) => (c[0] === t ? 1 : 0) | (c[1] === t ? 2 : 0) | (c[2] === t ? 4 : 0) | (c[3] === t ? 8 : 0);
    const tile = choose(set.mixed[`${a}-${b}-${mask(a)}`] ?? set.mixed[`${b}-${a}-${mask(b)}`]);
    if (tile >= 0) return tile;
  }
  // Nothing fits (the repair should not leave this): whatever most of the corners are.
  const most = kinds.sort((x, y) => c.filter((t) => t === y).length - c.filter((t) => t === x).length)[0]!;
  return choose(set.solid[most]);
}

// --- what the map means for the war ------------------------------------------------

/** The corners of the square a point stands in. */
function cornersAt(m: WarMap, px: number, py: number): number[] {
  const x = Math.min(m.cols - 1, Math.max(0, Math.floor(px / TILE)));
  const y = Math.min(m.rows - 1, Math.max(0, Math.floor(py / TILE)));
  const W = m.cols + 1;
  return [m.corners[y * W + x]!, m.corners[y * W + x + 1]!, m.corners[(y + 1) * W + x]!, m.corners[(y + 1) * W + x + 1]!];
}

/** In the water: ground units wade. */
export const wet = (m: WarMap, px: number, py: number): boolean =>
  cornersAt(m, px, py).filter((t) => t === T.water || t === T.lightWater).length >= 2;

/** In the trees or on the rocks: hard going, and nowhere to build. */
export const rough = (m: WarMap, px: number, py: number): boolean =>
  cornersAt(m, px, py).filter((t) => t === T.forest || t === T.rock).length >= 2;

/** In the trees, rock aside: where a peon goes for lumber. */
export const wooded = (m: WarMap, px: number, py: number): boolean =>
  cornersAt(m, px, py).filter((t) => t === T.forest).length >= 2;

/** Ground a base could stand on: grass or dirt, all of a square round the point. */
export function buildable(m: WarMap, px: number, py: number, r: number): boolean {
  for (let y = py - r; y <= py + r; y += TILE / 2) {
    for (let x = px - r; x <= px + r; x += TILE / 2) {
      if (cornersAt(m, x, y).some((t) => t === T.water || t === T.lightWater || t === T.forest || t === T.rock)) return false;
    }
  }
  return true;
}
