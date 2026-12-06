/**
 * Where the friends' table is: Kalimdor, in the sidebar where the family's page shows
 * Ontario.
 *
 * Drawn after the old world map: one sheet of aged paper, mottled and browned at the
 * edges, sea and land alike; the continent gilded, burnt darker at its coasts with the
 * paper pale round them; mountain ranges hatched in brown ink, forests inked close-set,
 * rivers and lakes; the major cities marked with a cross and named, and nothing else
 * lettered; the Maelstrom's edge off the east coast, a compass ring and a ship at sea.
 * The land is tinted, faintly, by what grows there, so a snowy zone looks it.
 *
 * The coast follows the game's own map of Kalimdor, from memory and no more exact than
 * that: Teldrassil off the north-west, Darkshore's long shore, Winterspring and Hyjal
 * along the north, Azshara's jagged east, Durotar, Ratchet's bay, Dustwallow and
 * Theramore, Tanaris and Silithus along the south, and up the west by Feralas, Desolace
 * and Stonetalon. Places are given as on that map (onMap: west to east, north to south).
 * Crossed swords and a scroll mark the zone this game is fought in (lib/azeroth.ts).
 *
 * Everything is worked out once, when the module loads, from fixed seeds: the ragged
 * coasts, where each tree and peak goes. The same map every time.
 */

import type React from 'react';

import { MAP_HEIGHT, MAP_WIDTH, onMap, zoneFor, type Zone } from '../lib/azeroth.js';
import { seeded } from '../lib/wc2-map.js';

type Pt = [number, number];

/** A place on the map, as a point. */
const at = (x: number, y: number): Pt => {
  const p = onMap(x, y);
  return [p.x, p.y];
};

/** Kalimdor's mainland, clockwise from the north tip of Darkshore. */
const MAINLAND: Pt[] = (
  [
    [0.4, 0.07], [0.46, 0.05], [0.52, 0.07], [0.58, 0.04], [0.66, 0.05], [0.72, 0.09], // the north coast
    [0.74, 0.16], [0.72, 0.22], [0.78, 0.24], [0.86, 0.26], [0.9, 0.3], [0.86, 0.34], // Winterspring, Azshara
    [0.89, 0.38], [0.8, 0.4], [0.75, 0.38], [0.72, 0.42], [0.75, 0.47], [0.73, 0.53], // Azshara's south, Durotar
    [0.7, 0.57], [0.67, 0.58], [0.68, 0.62], [0.73, 0.63], [0.77, 0.67], [0.75, 0.72], // Ratchet, Dustwallow
    [0.7, 0.74], [0.71, 0.78], [0.75, 0.82], [0.74, 0.89], [0.7, 0.94], [0.64, 0.97], // Dustwallow Bay, Tanaris
    [0.56, 0.96], [0.48, 0.97], [0.4, 0.96], [0.34, 0.92], [0.31, 0.86], [0.27, 0.8], // the south coast, Silithus
    [0.22, 0.74], [0.21, 0.67], [0.19, 0.61], [0.21, 0.54], [0.25, 0.49], [0.29, 0.45], // Feralas, Desolace
    [0.31, 0.39], [0.34, 0.34], [0.36, 0.27], [0.37, 0.2], [0.38, 0.13], // Stonetalon, Ashenvale, Darkshore
  ] as const
).map(([x, y]) => at(x, y));

/** An island, as a rough ellipse of corners round its middle. */
const isle = (x: number, y: number, rx: number, ry: number, n = 8): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return at(x + Math.cos(a) * rx, y + Math.sin(a) * ry);
  });

const TELDRASSIL = isle(0.31, 0.075, 0.045, 0.045, 10);
const ISLES = [
  isle(0.788, 0.708, 0.019, 0.016, 8), // Theramore Isle, off Dustwallow's coast
  isle(0.715, 0.6, 0.012, 0.01, 6), // the Echo Isles
  isle(0.81, 0.93, 0.02, 0.014, 7),
  isle(0.15, 0.45, 0.018, 0.02, 7),
  isle(0.165, 0.735, 0.016, 0.014, 7), // off Feralas: Sardor Isle
  isle(0.175, 0.795, 0.012, 0.01, 6), // and the Isle of Dread
  isle(0.84, 0.55, 0.015, 0.012, 6),
];

/**
 * A coast made ragged: every edge cut into short steps, each nudged in or out a little,
 * so the outline reads as inked by hand rather than ruled. The corners stay put.
 */
function ragged(points: Pt[], seed: number, step = 2.6, wobble = 1): Pt[] {
  const random = seeded(seed);
  const out: Pt[] = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]!;
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    const nx = -(b[1] - a[1]);
    const ny = b[0] - a[0];
    const len = Math.hypot(nx, ny) || 1;
    out.push(a);
    for (let k = 1; k < n; k += 1) {
      const t = k / n;
      const push = (random() - 0.5) * 2 * wobble;
      out.push([a[0] + (b[0] - a[0]) * t + (nx / len) * push, a[1] + (b[1] - a[1]) * t + (ny / len) * push]);
    }
  });
  return out;
}

const pathOf = (points: Pt[]): string =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`;

const LANDS = [ragged(MAINLAND, 11), ragged(TELDRASSIL, 12, 2, 0.6), ...ISLES.map((p, i) => ragged(p, 20 + i, 1.6, 0.4))];
const LAND_PATHS = LANDS.map(pathOf);

function inside(p: Pt, poly: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const onLand = (p: Pt): boolean => LANDS.some((land) => inside(p, land));

/** Whether a point of the drawing is on Kalimdor's land: for checking the zones are. */
export const onKalimdor = (x: number, y: number): boolean => onLand([x, y]);

// --- what grows where -------------------------------------------------------------------

type Ground = 'snow' | 'forest' | 'jungle' | 'scrub' | 'desert' | 'marsh' | 'mountain' | 'blight' | 'grass' | 'scorched';

const GROUND: Record<Ground, string> = {
  snow: '#e6ecee',
  forest: '#58733a',
  jungle: '#3f6e30',
  scrub: '#b48e56',
  desert: '#e2c27e',
  marsh: '#66704a',
  mountain: '#8e8370',
  blight: '#5a6a3a',
  grass: '#9fb060',
  scorched: '#8c4c30',
};

/** The country of each zone, washed faintly over the gold. */
const REGIONS: { x: number; y: number; r: number; ground: Ground }[] = (
  [
    [0.64, 0.14, 16, 'snow'], // Winterspring
    [0.57, 0.24, 11, 'snow'], // Hyjal
    [0.52, 0.15, 6, 'forest'], // Moonglade
    [0.4, 0.2, 10, 'forest'], // Darkshore
    [0.48, 0.29, 10, 'blight'], // Felwood
    [0.47, 0.39, 16, 'forest'], // Ashenvale
    [0.79, 0.32, 14, 'forest'], // Azshara
    [0.33, 0.46, 11, 'mountain'], // Stonetalon
    [0.69, 0.48, 11, 'scorched'], // Durotar
    [0.57, 0.56, 20, 'scrub'], // the Barrens
    [0.27, 0.59, 13, 'mountain'], // Desolace
    [0.41, 0.645, 15, 'grass'], // Mulgore's plains
    [0.675, 0.695, 13, 'marsh'], // Dustwallow
    [0.29, 0.74, 15, 'jungle'], // Feralas
    [0.47, 0.79, 14, 'scorched'], // Thousand Needles
    [0.5, 0.88, 9, 'jungle'], // Un'Goro
    [0.4, 0.9, 12, 'desert'], // Silithus
    [0.64, 0.88, 14, 'desert'], // Tanaris
    [0.31, 0.075, 7, 'forest'], // Teldrassil
  ] as const
).map(([x, y, r, ground]) => ({ ...onMap(x, y), r, ground }));

// --- water, and the land's great features ---------------------------------------------

/** Lakes, as the old maps had them; the frozen one pale. */
const LAKES: { x: number; y: number; rx: number; ry: number; tilt: number; frozen?: boolean; oasis?: boolean; bog?: boolean }[] = [
  { ...onMap(0.52, 0.155), rx: 2.6, ry: 2, tilt: 0 }, // Lake Elune'ara, in Moonglade
  { ...onMap(0.63, 0.17), rx: 3.4, ry: 2.2, tilt: -10, frozen: true }, // Lake Kel'Theril
  { ...onMap(0.51, 0.4), rx: 3, ry: 2, tilt: -10 }, // Mystral Lake
  { ...onMap(0.39, 0.42), rx: 2.6, ry: 1.8, tilt: 15 }, // Lake Falathim
  { ...onMap(0.42, 0.68), rx: 2.4, ry: 1.8, tilt: 0 }, // Stonebull Lake
  { ...onMap(0.3, 0.52), rx: 2.6, ry: 1.8, tilt: 20 }, // in Desolace
  { ...onMap(0.33, 0.69), rx: 2.4, ry: 2, tilt: 0 }, // Lake Mennar, in Feralas
  // The Barrens' oases and watering holes, scattered across the dry middle of the land.
  { ...onMap(0.525, 0.47), rx: 2.2, ry: 1.4, tilt: -20, oasis: true }, // the Forgotten Pools
  { ...onMap(0.57, 0.505), rx: 1.3, ry: 0.9, tilt: 10, oasis: true }, // by the Crossroads
  { ...onMap(0.515, 0.555), rx: 2.4, ry: 1.6, tilt: 15, oasis: true }, // Lushwater Oasis
  { ...onMap(0.6, 0.545), rx: 1.2, ry: 0.9, tilt: 0, oasis: true },
  { ...onMap(0.555, 0.62), rx: 2.2, ry: 1.5, tilt: -10, oasis: true }, // the Stagnant Oasis
  { ...onMap(0.5, 0.645), rx: 1.1, ry: 0.8, tilt: 30, oasis: true },
  { ...onMap(0.6, 0.665), rx: 1.6, ry: 1.1, tilt: 20, oasis: true },
  { ...onMap(0.54, 0.705), rx: 1.4, ry: 1, tilt: -15, oasis: true },
  // Dustwallow's bogs: black water lying all through the marsh.
  { ...onMap(0.645, 0.655), rx: 1.8, ry: 1.1, tilt: 20, bog: true },
  { ...onMap(0.69, 0.665), rx: 1.3, ry: 0.9, tilt: -10, bog: true },
  { ...onMap(0.66, 0.705), rx: 2.2, ry: 1.2, tilt: 5, bog: true },
  { ...onMap(0.7, 0.725), rx: 1.2, ry: 0.8, tilt: 30, bog: true },
  { ...onMap(0.625, 0.69), rx: 1.1, ry: 0.8, tilt: 0, bog: true },
  { ...onMap(0.68, 0.74), rx: 1.6, ry: 1, tilt: -20, bog: true },
];

/**
 * Rivers: where each runs from and to, by a few points along its course, and how big it
 * is. A tributary ends where it meets the river it feeds. The course between the points
 * is not drawn straight — see meander.
 */
const RIVER_COURSES: { through: Pt[]; size: number }[] = [
  // The Southfury, from Ashenvale down Durotar's side to the sea at Ratchet; and a stream
  // off the Barrens that joins it.
  { through: [at(0.6, 0.36), at(0.62, 0.42), at(0.63, 0.48), at(0.65, 0.53), at(0.67, 0.58)], size: 1 },
  { through: [at(0.55, 0.44), at(0.585, 0.46), at(0.627, 0.47)], size: 0.55 },
  // Out of Mystral Lake, west through Ashenvale to the sea; and Felwood's stream into it.
  { through: [at(0.51, 0.4), at(0.45, 0.38), at(0.4, 0.37), at(0.34, 0.35)], size: 0.85 },
  { through: [at(0.47, 0.31), at(0.455, 0.34), at(0.448, 0.378)], size: 0.5 },
  // Out of Kel'Theril, east to the Winterspring coast.
  { through: [at(0.63, 0.17), at(0.68, 0.19), at(0.73, 0.21)], size: 0.7 },
  // Out of Lake Mennar, west through Feralas.
  { through: [at(0.33, 0.69), at(0.27, 0.7), at(0.22, 0.71)], size: 0.75 },
  // Out of Lake Falathim, down from Stonetalon to the coast.
  { through: [at(0.39, 0.42), at(0.34, 0.43), at(0.3, 0.44)], size: 0.65 },
  // Into Dustwallow's marsh, and so to its bay.
  { through: [at(0.6, 0.62), at(0.63, 0.66), at(0.66, 0.7)], size: 0.7 },
  // Out of Stonebull Lake, south-east from Mulgore towards the Needles.
  { through: [at(0.42, 0.68), at(0.46, 0.72), at(0.5, 0.75)], size: 0.55 },
];

/**
 * A river's course, winding: the straight line between its points cut into short steps,
 * each pushed aside by a wave whose length and height drift as it goes, with a little
 * noise on top, as a river bends round whatever is in its way. The wave dies away at
 * both ends, so a river leaves its lake and meets the sea or its river exactly there.
 */
function meander(points: Pt[], seed: number, size: number): Pt[] {
  const random = seeded(seed);
  const line: Pt[] = [];
  points.forEach((a, i) => {
    const b = points[i + 1];
    if (!b) return line.push(a);
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2));
    for (let k = 0; k < n; k += 1) line.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
  const lengths = [0];
  for (let i = 1; i < line.length; i += 1) {
    lengths.push(lengths[i - 1]! + Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]));
  }
  const total = lengths[lengths.length - 1] || 1;
  const height = 1.2 + size * 1.4;
  let phase = random() * Math.PI * 2;
  let wavelength = 8 + random() * 6;
  let drift = 0;
  return line.map((p, i) => {
    if (i > 0) {
      const step = lengths[i]! - lengths[i - 1]!;
      phase += (step / wavelength) * Math.PI * 2;
      // The bends lengthen and shorten as the river goes, and it wanders a little.
      wavelength = Math.min(15, Math.max(6, wavelength + (random() - 0.5) * 1.2));
      drift = drift * 0.9 + (random() - 0.5) * 0.5;
    }
    const prev = line[Math.max(0, i - 1)]!;
    const next = line[Math.min(line.length - 1, i + 1)]!;
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const t = lengths[i]! / total;
    const ends = Math.sin(Math.PI * t) ** 0.6;
    const push = (Math.sin(phase) * height + drift) * ends;
    return [p[0] - (dy / len) * push, p[1] + (dx / len) * push];
  });
}

/** A smooth curve through every point: Catmull-Rom, as cubic Béziers. */
function curve(points: Pt[]): string {
  let d = `M${points[0]![0].toFixed(2)} ${points[0]![1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

const RIVERS: Pt[][] = RIVER_COURSES.map((r, i) => meander(r.through, 50 + i, r.size));

/**
 * Each river drawn in three lengths, thin at its source and broadening towards its
 * mouth, overlapping a little so the joins do not show.
 */
const RIVER_STRETCHES: { d: string; width: number }[] = RIVERS.flatMap((points, i) => {
  const size = RIVER_COURSES[i]!.size;
  const third = Math.floor(points.length / 3);
  return [
    { d: curve(points.slice(0, third + 1)), width: 0.45 * size + 0.15 },
    { d: curve(points.slice(third, third * 2 + 1)), width: 0.75 * size + 0.15 },
    { d: curve(points.slice(third * 2)), width: 1.05 * size + 0.15 },
  ];
});

const inLake = (p: Pt): boolean =>
  LAKES.some((l) => ((p[0] - l.x) / (l.rx + 1.5)) ** 2 + ((p[1] - l.y) / (l.ry + 1.5)) ** 2 < 1);
const nearWater = (p: Pt): boolean =>
  inLake(p) ||
  RIVERS.some((river) =>
    river.some((q, i) => {
      const r = river[i + 1];
      if (!r) return false;
      const dx = r[0] - q[0];
      const dy = r[1] - q[1];
      const t = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p[0] - (q[0] + t * dx), p[1] - (q[1] + t * dy)) < 2;
    }),
  );

/** The great forests, inked close-set; Felwood's darker for its blight. */
const FORESTS: { x: number; y: number; rx: number; ry: number; dead?: boolean }[] = [
  { ...onMap(0.47, 0.39), rx: 16, ry: 7 }, // Ashenvale
  { ...onMap(0.4, 0.2), rx: 4, ry: 14 }, // Darkshore
  { ...onMap(0.48, 0.29), rx: 8, ry: 9, dead: true }, // Felwood
  { ...onMap(0.79, 0.31), rx: 12, ry: 6 }, // Azshara
  { ...onMap(0.31, 0.075), rx: 7, ry: 7 }, // Teldrassil
  { ...onMap(0.52, 0.16), rx: 4, ry: 3 }, // Moonglade
];

/** The mountains, inked thick. */
const RANGES: { x: number; y: number; r: number }[] = [
  { ...onMap(0.57, 0.25), r: 9 }, // Hyjal
  { ...onMap(0.66, 0.12), r: 9 }, // Winterspring's peaks
  { ...onMap(0.33, 0.47), r: 9 }, // Stonetalon Peak
  { ...onMap(0.27, 0.57), r: 7 }, // Desolace's ridges
  { ...onMap(0.465, 0.553), r: 6 }, // the bluffs between Mulgore and the Barrens, above Thunder Bluff
  { ...onMap(0.585, 0.39), r: 7 }, // east of Ashenvale, towards the Barrens
  { ...onMap(0.625, 0.33), r: 6 }, // and up towards Azshara
  { ...onMap(0.36, 0.84), r: 6 }, // the Feralas-Silithus heights
  { ...onMap(0.84, 0.33), r: 5 }, // Azshara's hills
];

/** The great features: the Shimmering Flats, Un'Goro's crater and its volcano. */
/**
 * The Shimmering Flats: a great pan of salt in the Thousand Needles, white and cracked,
 * its edge ragged where the salt gives out.
 */
const FLATS = { ...onMap(0.61, 0.805), rx: 13, ry: 5.5 };
const FLATS_EDGE = pathOf(
  ragged(
    Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const wobble = 0.86 + ((i * 37) % 10) / 40;
      return [FLATS.x + Math.cos(a) * FLATS.rx * wobble, FLATS.y + Math.sin(a) * FLATS.ry * wobble] as Pt;
    }),
    41,
    1.4,
    0.5,
  ),
);
const onFlats = (p: Pt): boolean => ((p[0] - FLATS.x) / (FLATS.rx + 1.5)) ** 2 + ((p[1] - FLATS.y) / (FLATS.ry + 1.5)) ** 2 < 1;

/**
 * Tanaris: open desert round Gadgetzan, from the Needles to the south coast. Its sand
 * laid on thick, as Winterspring's snow is, and ridged with dunes.
 */
const DESERT = { ...onMap(0.64, 0.885), rx: 21, ry: 16 };

/**
 * Dustwallow Marsh: dark country between the Barrens and the sea, round Theramore's bay.
 * Its murk laid on thick, with bog pools, dead trees, rock, and in its south, in the
 * Wyrmbog, the mouth of Onyxia's Lair.
 */
// Wide enough to run right up to the coast, where Theramore looks across at it.
const MARSH = { ...onMap(0.69, 0.7), rx: 21, ry: 14 };
/** Theramore: a port town on its isle off the marsh, its pier reaching for the mainland. */
const THERAMORE = onMap(0.79, 0.706);
const ONYXIA = onMap(0.655, 0.76);

/**
 * Where the snow lies: all over Winterspring, and on Hyjal's summit. Laid on thick, not
 * tinted like the rest of the country, and every peak in it is capped white.
 */
const SNOWFIELDS: { x: number; y: number; rx: number; ry: number }[] = [
  { ...onMap(0.645, 0.13), rx: 24, ry: 15 }, // Winterspring
  { ...onMap(0.7, 0.21), rx: 9, ry: 6 }, // its eastern reach, to the coast
  { ...onMap(0.57, 0.245), rx: 13, ry: 8 }, // Hyjal's heights, round the World Tree
];
const inSnow = (p: Pt): boolean =>
  SNOWFIELDS.some((f) => ((p[0] - f.x) / f.rx) ** 2 + ((p[1] - f.y) / f.ry) ** 2 < 0.85);

/**
 * Feralas: jungle, south-west of the Barrens on the west coast, south of Desolace. Its
 * green laid on thick, as Winterspring's snow is, and its trees broad-crowned and close.
 */
const JUNGLE = { ...onMap(0.29, 0.745), rx: 17, ry: 15 };

/** Mulgore: green rolling plains round Thunder Bluff, their grass laid on thick. */
const PLAINS = { ...onMap(0.41, 0.648), rx: 16, ry: 12 };

/**
 * The Thousand Needles: a canyon of tall rock spires, south of Mulgore and east of
 * Feralas, running east to the Shimmering Flats. Its red floor laid on thick, and the
 * needles packed along it.
 */
// From Feralas's edge in the west right along to the Shimmering Flats in the east.
const NEEDLES = { ...onMap(0.47, 0.79), rx: 31, ry: 6.5 };
/** Feralas's sights: the Twin Colossals by its coast, and the ruins of Dire Maul. */
const COLOSSALS = [onMap(0.235, 0.715), onMap(0.25, 0.73)];
const DIRE_MAUL = onMap(0.335, 0.725);

/** Nordrassil, the World Tree, crowning Mount Hyjal. */
const NORDRASSIL = onMap(0.565, 0.232);
/**
 * Un'Goro Crater: a great bowl sunk in the south, between Silithus and Tanaris, its rim
 * an uneven ring of cliffs and its floor all jungle, with Fire Plume Ridge smoking
 * off-centre and the Golakka Hot Springs steaming in the west of it.
 */
const UNGORO = { ...onMap(0.49, 0.874), rx: 14, ry: 10.5 };
/** The rim: a ring of corners at uneven distances, then made ragged like a coast. */
const CRATER_RIM: Pt[] = (() => {
  const random = seeded(61);
  const ring = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const reach = 0.82 + random() * 0.3;
    return [UNGORO.x + Math.cos(a) * UNGORO.rx * reach, UNGORO.y + Math.sin(a) * UNGORO.ry * reach] as Pt;
  });
  return ragged(ring, 62, 1.6, 0.55);
})();
const CRATER_PATH = pathOf(CRATER_RIM);
/** How far a point is from the crater's middle, as a share of its size: under 1 inside. */
const craterReach = (p: Pt): number => Math.hypot((p[0] - UNGORO.x) / UNGORO.rx, (p[1] - UNGORO.y) / UNGORO.ry);
/** The cliffs down from the rim: short strokes outward all the way round. */
const CRATER_CLIFFS: string = CRATER_RIM.filter((_, i) => i % 2 === 0)
  .map(([x, y]) => {
    const dx = x - UNGORO.x;
    const dy = y - UNGORO.y;
    const len = Math.hypot(dx, dy) || 1;
    const out = 1.8 + ((Math.round(x * 7 + y * 3) % 5) / 5) * 1.4;
    return `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + (dx / len) * out).toFixed(1)} ${(y + (dy / len) * out).toFixed(1)}`;
  })
  .join(' ');
const FIRE_PLUME = { x: UNGORO.x + 3.5, y: UNGORO.y - 1.5 };
const GOLAKKA = { x: UNGORO.x - 6.5, y: UNGORO.y + 3.2 };

type Glyph = {
  kind: 'tree' | 'deadtree' | 'jungletree' | 'pine' | 'peak' | 'needle' | 'dune' | 'ridge' | 'cactus' | 'rock' | 'reed' | 'tuft';
  x: number;
  y: number;
};
const GLYPH_OF: Partial<Record<Ground, Glyph['kind']>> = {
  snow: 'pine',
  scrub: 'dune',
  desert: 'dune',
  marsh: 'reed',
  scorched: 'dune',
};

const GLYPHS: Glyph[] = (() => {
  const random = seeded(31);
  const out: Glyph[] = [];
  // Un'Goro's floor, jungle wall to wall, round the volcano and the springs.
  for (let tries = 0; tries < 400; tries += 1) {
    const p: Pt = [UNGORO.x + (random() - 0.5) * 2 * UNGORO.rx, UNGORO.y + (random() - 0.5) * 2 * UNGORO.ry];
    if (craterReach(p) > 0.72) continue;
    if (Math.hypot(p[0] - FIRE_PLUME.x, p[1] - FIRE_PLUME.y) < 5 || Math.hypot(p[0] - GOLAKKA.x, p[1] - GOLAKKA.y) < 3.6) continue;
    if (out.some((g) => Math.hypot(g.x - p[0], g.y - p[1]) < 2.4)) continue;
    out.push({ kind: 'jungletree', x: p[0], y: p[1] });
  }
  const free = (p: Pt, spacing: number) =>
    onLand(p) &&
    !nearWater(p) &&
    // Room round the World Tree for its crown, the Colossals for theirs, and Dire Maul.
    Math.hypot(p[0] - NORDRASSIL.x, p[1] - NORDRASSIL.y) > 9 &&
    COLOSSALS.every((c) => Math.hypot(p[0] - c.x, p[1] - c.y) > 4.5) &&
    Math.hypot(p[0] - DIRE_MAUL.x, p[1] - DIRE_MAUL.y) > 4 &&
    // Nothing stands on the salt, nor on Un'Goro's rim (its floor is planted below).
    !onFlats(p) &&
    craterReach(p) > 1.3 &&
    Math.hypot(p[0] - ONYXIA.x, p[1] - ONYXIA.y) > 4.5 &&
    !out.some((g) => Math.hypot(g.x - p[0], g.y - p[1]) < spacing);
  const scatter = (x: number, y: number, rx: number, ry: number, kind: Glyph['kind'], spacing: number, count: number) => {
    for (let tries = 0, made = 0; made < count && tries < count * 8; tries += 1) {
      const a = random() * Math.PI * 2;
      const d = Math.sqrt(random());
      const p: Pt = [x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry];
      if (!free(p, spacing)) continue;
      out.push({ kind, x: p[0], y: p[1] });
      made += 1;
    }
  };
  for (const r of RANGES) scatter(r.x, r.y, r.r, r.r * 0.8, 'peak', 3.6, Math.round(r.r * 0.9));
  // Feralas's jungle first, close as it will go.
  scatter(JUNGLE.x, JUNGLE.y, JUNGLE.rx * 0.92, JUNGLE.ry * 0.92, 'jungletree', 2.5, 70);
  // Tanaris: dune after dune, and here and there a cactus.
  scatter(DESERT.x, DESERT.y, DESERT.rx * 0.9, DESERT.ry * 0.85, 'ridge', 4.2, 34);
  scatter(DESERT.x, DESERT.y, DESERT.rx * 0.8, DESERT.ry * 0.75, 'cactus', 4.2, 6);
  // Dustwallow: rock breaking through the murk, dead trees, and reeds everywhere.
  scatter(MARSH.x, MARSH.y, MARSH.rx * 0.85, MARSH.ry * 0.85, 'rock', 4, 9);
  scatter(MARSH.x, MARSH.y, MARSH.rx * 0.85, MARSH.ry * 0.85, 'deadtree', 3, 14);
  scatter(MARSH.x, MARSH.y, MARSH.rx * 0.9, MARSH.ry * 0.9, 'reed', 2.6, 16);
  for (const f of FORESTS) scatter(f.x, f.y, f.rx, f.ry, f.dead ? 'deadtree' : 'tree', 2.4, Math.round(f.rx * f.ry * 0.5));
  for (const region of REGIONS) {
    const kind = GLYPH_OF[region.ground];
    if (kind) scatter(region.x, region.y, region.r * 0.85, region.r * 0.7, kind, 4, Math.round(region.r / 2.8));
  }
  // Mulgore's plains: grass, tuft after tuft, across the open country round Thunder Bluff.
  // Here and there a tree on the plains, then grass round them.
  scatter(PLAINS.x, PLAINS.y, PLAINS.rx * 0.85, PLAINS.ry * 0.8, 'tree', 6, 6);
  // The Thousand Needles: spire after spire down the canyon.
  scatter(NEEDLES.x, NEEDLES.y, NEEDLES.rx * 0.97, NEEDLES.ry * 0.9, 'needle', 2.6, 46);
  scatter(PLAINS.x, PLAINS.y, PLAINS.rx * 0.9, PLAINS.ry * 0.85, 'tuft', 2.8, 40);
  // Reeds at the edge of every oasis.
  for (const l of LAKES.filter((lake) => lake.oasis || lake.bog)) {
    for (const a of [0.4, 2.6, 4.4]) {
      const p: Pt = [l.x + Math.cos(a) * (l.rx + 2.2), l.y + Math.sin(a) * (l.ry + 2)];
      if (onLand(p) && !out.some((g) => Math.hypot(g.x - p[0], g.y - p[1]) < 2.4)) out.push({ kind: 'reed', x: p[0], y: p[1] });
    }
  }
  return out.sort((a, b) => a.y - b.y);
})();

/** The major cities, marked with an inked cross as the old maps marked them. */
const CITIES = [
  { name: 'Darnassus', ...onMap(0.3, 0.07) },
  { name: 'Orgrimmar', ...onMap(0.665, 0.415) },
  { name: 'Thunder Bluff', ...onMap(0.39, 0.6) },
  { name: 'Theramore', ...THERAMORE },
  { name: 'Gadgetzan', ...onMap(0.63, 0.86) },
];

function Glyphs() {
  return (
    <g className="az-glyphs">
      {GLYPHS.map((g, i) => {
        const to = `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)})`;
        switch (g.kind) {
          case 'tree':
          case 'deadtree':
            return (
              <g key={i} transform={to} className={g.kind === 'tree' ? 'az-tree' : 'az-tree az-dead'}>
                <path d="M-1.4 0.8 Q-1.6 -1.6 0 -1.8 Q1.6 -1.6 1.4 0.8 Z" />
                <line x1="0" y1="0.8" x2="0" y2="1.8" />
              </g>
            );
          case 'jungletree':
            // Broad and lobed, the jungle's: a crown wider than it is tall, on a leaning trunk.
            return (
              <g key={i} transform={to} className="az-jungle-tree">
                <path d="M0.2 1.8 Q0 0.6 -0.2 -0.2" />
                <path className="az-jungle-crown" d="M-2 0 Q-2.4 -1.4 -1.1 -1.5 Q-0.6 -2.5 0.5 -2 Q1.8 -2.4 2 -1 Q2.6 0 1.4 0.4 Q0 0.8 -1.2 0.4 Q-2.2 0.4 -2 0 Z" />
              </g>
            );
          case 'pine':
            return <path key={i} transform={to} className="az-pine" d="M0 -2.2 L1.4 1.2 L-1.4 1.2 Z M0 1.2 L0 2" />;
          case 'peak':
            return (
              <g key={i} transform={to} className="az-peak">
                <path className="az-peak-shade" d="M0 -3 L3.6 1.8 L0.6 1.8 Z" />
                {/* In the snow, a white cap: the top third of the peak, its lower edge ragged. */}
                {inSnow([g.x, g.y]) && <path className="az-cap" d="M0 -3 L1.5 -1 L0.7 -1.4 L0 -0.8 L-0.7 -1.4 L-1.5 -1 Z" />}
                <path d="M-3.6 1.8 L0 -3 L3.6 1.8" />
                <path className="az-hatch" d="M0.8 -1.6 L1.4 1.6 M1.6 -0.6 L2.4 1.6" />
              </g>
            );
          case 'ridge':
            // A dune's crest and the shadow under it: two sweeping lines.
            return (
              <g key={i} transform={to} className="az-ridge">
                <path d="M-3.2 0.6 Q-1.4 -1.4 0.6 -0.6 Q2 -0.1 3.2 -0.8" />
                <path className="az-ridge-shade" d="M-2.2 1.4 Q-0.4 0.2 1.6 0.8" />
              </g>
            );
          case 'rock':
            // A rock outcrop: two boulders, one leaning on the other.
            return (
              <g key={i} transform={to} className="az-rock">
                <path d="M-2.4 1.2 L-2 -0.6 L-0.8 -1.4 L0.4 -0.6 L0.6 1.2 Z" />
                <path d="M0 1.2 L0.6 -0.2 L1.8 -0.6 L2.6 0.4 L2.4 1.2 Z" />
              </g>
            );
          case 'cactus':
            return (
              <path
                key={i}
                transform={to}
                className="az-cactus"
                d="M0 1.6 L0 -1.8 M0 -0.2 Q-1.2 -0.2 -1.2 -1.2 M0 0.4 Q1.1 0.4 1.1 -0.6"
              />
            );
          case 'dune':
            return <path key={i} transform={to} className="az-dune" d="M-2.4 0.8 Q0 -1.2 2.4 0.8" />;
          case 'needle': {
            // A tall thin spire with a flat top, shaded down one side; every third short.
            const tall = i % 3 !== 0;
            const top = tall ? -5 : -3.2;
            return (
              <g key={i} transform={to} className="az-needle">
                <path d={`M-1 1.8 L-0.5 ${top + 0.4} L0.5 ${top} L1 1.8 Z`} />
                <path className="az-needle-shade" d={`M0.15 ${top + 0.2} L0.5 ${top} L1 1.8 L0.3 1.8 Z`} />
              </g>
            );
          }
          case 'tuft':
            return <path key={i} transform={to} className="az-tuft" d="M-1.4 0.8 Q-1.2 -0.4 -1.8 -1 M0 0.8 L0 -1.4 M1.4 0.8 Q1.2 -0.4 1.8 -1" />;
          case 'reed':
            return <path key={i} transform={to} className="az-reed" d="M-1 1.2 L-1.4 -1 M0 1.2 L0 -1.6 M1 1.2 L1.4 -1" />;
        }
      })}
    </g>
  );
}

// --- the traffic: zeppelins out of Orgrimmar, boats out of Ratchet ----------------------

/**
 * The routes off the map: the zeppelins out of Orgrimmar, north-east for the Undercity
 * and east for Grom'Gol; the boat out of Ratchet's bay, east for Booty Bay. Each a
 * gentle curve from its port to past the map's edge.
 */
const ORGRIMMAR_TOWER = onMap(0.672, 0.405);
const RATCHET_DOCK = onMap(0.7, 0.585);
const ROUTES = {
  undercity: `M${ORGRIMMAR_TOWER.x} ${ORGRIMMAR_TOWER.y} Q${MAP_WIDTH - 40} 80 ${MAP_WIDTH + 14} 52`,
  gromgol: `M${MAP_WIDTH + 14} 112 Q${MAP_WIDTH - 30} 112 ${ORGRIMMAR_TOWER.x} ${ORGRIMMAR_TOWER.y}`,
  bootyBay: `M${RATCHET_DOCK.x} ${RATCHET_DOCK.y} Q${MAP_WIDTH - 22} 150 ${MAP_WIDTH + 14} 170`,
  bootyBayHome: `M${MAP_WIDTH + 14} 176 Q${MAP_WIDTH - 20} 160 ${RATCHET_DOCK.x} ${RATCHET_DOCK.y + 1}`,
};

/**
 * Something on its way: drawn at the start of its route and carried along it, forever,
 * fading in as it leaves port and out as it passes the edge. With motion reduced, it
 * waits halfway along instead.
 */
function Traveller({
  route,
  seconds,
  delay,
  still,
  stillAt,
  children,
}: {
  route: string;
  seconds: number;
  delay: number;
  still: boolean;
  stillAt: { x: number; y: number };
  children: React.ReactNode;
}) {
  if (still) return <g transform={`translate(${stillAt.x} ${stillAt.y})`}>{children}</g>;
  return (
    <g opacity="0">
      <animateMotion dur={`${seconds}s`} begin={`${delay}s`} repeatCount="indefinite" path={route} />
      <animate
        attributeName="opacity"
        values="0;1;1;0"
        keyTimes="0;0.08;0.88;1"
        dur={`${seconds}s`}
        begin={`${delay}s`}
        repeatCount="indefinite"
      />
      {children}
    </g>
  );
}

/** A Horde zeppelin: a striped balloon, fins at its tail, the gondola slung under it. */
function Zeppelin({ facing }: { facing: 1 | -1 }) {
  return (
    <g className="az-zeppelin" transform={`scale(${facing} 1)`}>
      <path className="az-zep-fin" d="M-6.4 -3.2 L-8.6 -5.4 L-7.6 -3 L-8.6 -0.6 L-6.4 -2.6 Z" />
      <ellipse className="az-zep-balloon" cx="0" cy="-3" rx="6.8" ry="2.9" />
      <path className="az-zep-stripes" d="M-3.4 -5.6 Q-4 -3 -3.4 -0.4 M0 -5.9 L0 -0.1 M3.4 -5.6 Q4 -3 3.4 -0.4" />
      <path className="az-zep-rig" d="M-2 -0.3 L-1.4 1.2 M2 -0.3 L1.4 1.2" />
      <rect className="az-zep-gondola" x="-1.8" y="1" width="3.6" height="1.3" rx="0.4" />
    </g>
  );
}

/** A sailing ship: hull, mast, and its two sails. */
function Ship() {
  return (
    <g className="az-ship">
      <path d="M-5 0 Q0 3 5 0 L4 -0.6 L-4 -0.6 Z" />
      <path d="M0 -0.6 L0 -8 M-0.4 -7.4 L-3.6 -2.2 L-0.4 -2.2 M0.4 -6.6 L3.2 -2.2 L0.4 -2.2" />
    </g>
  );
}

export function AzerothMap({ zone }: { zone: Zone | null }) {
  // The traffic sails and flies unless motion is reduced.
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const home = zone ?? zoneFor('friends');
  // The scroll, sized to its words and kept on the map: to the left of the swords when
  // the zone is in the east, below the top edge in the far north.
  const width = Math.max(home.name.length * 4.7, home.land.length * 3.8) + 12;
  const left = home.x + 10 + width > MAP_WIDTH - 3;
  const boxX = left ? Math.max(3, home.x - 10 - width) : home.x + 10;
  const boxY = Math.min(MAP_HEIGHT - 22, Math.max(3, home.y - 10));
  // A city's label where the scroll is not.
  const covered = (x: number, y: number, size: number, text: string) => {
    const half = (text.length * size * 0.62) / 2;
    const hitsBox = x + half > boxX - 2 && x - half < boxX + width + 2 && y > boxY - 2 && y - size < boxY + 21;
    return hitsBox || Math.hypot(x - home.x, y - home.y) < 12;
  };
  const compass = onMap(0.215, 0.93);
  const ship = onMap(0.83, 0.8);
  return (
    <div className="map-panel azeroth-map">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={`Map of Kalimdor, marking ${home.name}`}>
        <defs>
          {/* Old paper: mottled by noise, browned towards the edges. */}
          <filter id="az-mottle" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.32  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 1.4 -0.55" />
          </filter>
          <filter id="az-fibre" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.08  0 0 0 0.9 -0.42" />
          </filter>
          <radialGradient id="az-vignette" cx="50%" cy="50%" r="72%">
            <stop offset="0.55" stopColor="#3a2a12" stopOpacity="0" />
            <stop offset="1" stopColor="#2a1c0a" stopOpacity="0.75" />
          </radialGradient>
          <radialGradient id="az-sea" cx="50%" cy="50%" r="75%">
            <stop offset="0" stopColor="#a4ab8e" />
            <stop offset="1" stopColor="#6f7a62" />
          </radialGradient>
          <linearGradient id="az-gold" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#f2cf6a" />
            <stop offset="0.6" stopColor="#e3ad48" />
            <stop offset="1" stopColor="#c98a32" />
          </linearGradient>
          {/* Salt, crazed: cracks running every way across the flats. */}
          <pattern id="az-salt" width="5" height="4.4" patternUnits="userSpaceOnUse">
            <path d="M0 2.2 L1.4 0.4 L3.6 0.6 L5 2.2 L3.4 4 L1.2 3.8 Z M1.4 0.4 L1.6 -1 M3.6 0.6 L3.8 -1" fill="none" stroke="#a8946a" strokeWidth="0.25" />
          </pattern>
          <clipPath id="az-land-clip">
            {LAND_PATHS.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </clipPath>
          <filter id="az-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <filter id="az-glow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        {/* The sea: the same old paper, greyed and greened. */}
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#az-sea)" />

        {/* Round every coast, the paper paler, as if the ink had lifted it. */}
        <g className="az-halo" filter="url(#az-glow)">
          {LAND_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g className="az-ripple">
          {LAND_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        {/* The land: gold, burnt darker at its edges, faintly tinted by what grows there. */}
        <g className="az-land">
          {LAND_PATHS.map((d, i) => (
            <path key={i} d={d} fill="url(#az-gold)" />
          ))}
        </g>
        <g clipPath="url(#az-land-clip)">
          <g filter="url(#az-soft)" opacity="0.34">
            {REGIONS.map((r, i) => (
              <ellipse key={i} cx={r.x} cy={r.y} rx={r.r} ry={r.r * 0.8} fill={GROUND[r.ground]} />
            ))}
          </g>
          {/* Dustwallow's murk, laid on thick and dark. */}
          <g filter="url(#az-soft)">
            <ellipse className="az-marsh" cx={MARSH.x} cy={MARSH.y} rx={MARSH.rx} ry={MARSH.ry} />
          </g>
          {/* Tanaris's sand, laid on thick. */}
          <g filter="url(#az-soft)">
            <ellipse className="az-desert" cx={DESERT.x} cy={DESERT.y} rx={DESERT.rx} ry={DESERT.ry} />
          </g>
          {/* The Thousand Needles' canyon floor, red rock laid on thick. */}
          <g filter="url(#az-soft)">
            <ellipse className="az-canyon" cx={NEEDLES.x} cy={NEEDLES.y} rx={NEEDLES.rx} ry={NEEDLES.ry} />
          </g>
          {/* Mulgore's plains, green laid on thick. */}
          <g filter="url(#az-soft)">
            <ellipse className="az-plains" cx={PLAINS.x} cy={PLAINS.y} rx={PLAINS.rx} ry={PLAINS.ry} />
          </g>
          {/* Feralas's jungle, its green laid on thick. */}
          <g filter="url(#az-soft)">
            <ellipse className="az-jungle" cx={JUNGLE.x} cy={JUNGLE.y} rx={JUNGLE.rx} ry={JUNGLE.ry} />
          </g>
          {/* The snow, laid on thick, with a little blue in its shadows. */}
          <g filter="url(#az-soft)">
            {SNOWFIELDS.map((f, i) => (
              <ellipse key={i} className="az-snow" cx={f.x} cy={f.y} rx={f.rx} ry={f.ry} />
            ))}
          </g>
          <g className="az-burn" filter="url(#az-soft)">
            {LAND_PATHS.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </g>

        {/* The ink: the coasts, the great features, then the country's marks. */}
        <g className="az-coast">
          {LAND_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g className="az-features">
          <path className="az-flats" d={FLATS_EDGE} />
          <path className="az-flats-cracks" d={FLATS_EDGE} />
          {/* Un'Goro: cliffs down from the rim, then the sunken jungle floor inside it. */}
          <path className="az-crater-cliffs" d={CRATER_CLIFFS} />
          <path className="az-crater" d={CRATER_PATH} />
          <ellipse
            className="az-crater-shade"
            cx={UNGORO.x}
            cy={UNGORO.y - UNGORO.ry * 0.35}
            rx={UNGORO.rx * 0.85}
            ry={UNGORO.ry * 0.45}
          />
        </g>
        <Glyphs />

        {/* The Twin Colossals: two giant trees over Feralas's jungle, near its coast. */}
        {COLOSSALS.map((c, i) => (
          <g key={i} className="az-worldtree az-colossal" transform={`translate(${c.x} ${c.y}) scale(0.55)`}>
            <path className="az-trunk" d="M-1.6 5 Q-1 1 -1.4 -2 L1.4 -2 Q1 1 1.6 5 Z" />
            <circle className="az-crown" cx="-3" cy="-3.4" r="3.4" />
            <circle className="az-crown" cx="3" cy="-3.4" r="3.4" />
            <circle className="az-crown az-crown-top" cx="0" cy="-5.6" r="3.8" />
          </g>
        ))}

        {/* Dire Maul: the broken columns of an old elven city, in the jungle. */}
        <g className="az-ruins" transform={`translate(${DIRE_MAUL.x} ${DIRE_MAUL.y})`}>
          <path d="M-2.6 1.6 L-2.6 -1.6 L-1.8 -1.6 L-1.8 1.6 M-0.4 1.6 L-0.4 -2.6 L0.4 -2.6 L0.4 1.6 M1.8 1.6 L1.8 -0.8 L2.6 -1.2 L2.6 1.6 M-3.2 1.6 L3.2 1.6" />
        </g>

        {/* Nordrassil: the World Tree on Hyjal's summit, its roots spread over the mountain. */}
        <g className="az-worldtree" transform={`translate(${NORDRASSIL.x} ${NORDRASSIL.y})`}>
          <path className="az-roots" d="M-1.2 4.6 Q-4 5.4 -6.4 6.6 M1.2 4.6 Q4 5.4 6.4 6.6 M0 4.8 L0 7 M-0.8 4.8 Q-2.4 6.4 -3.4 7.4 M0.8 4.8 Q2.4 6.4 3.4 7.4" />
          <path className="az-trunk" d="M-1.6 5 Q-1 1 -1.4 -2 L1.4 -2 Q1 1 1.6 5 Z" />
          <circle className="az-crown" cx="-4.2" cy="-3.4" r="3.6" />
          <circle className="az-crown" cx="4.2" cy="-3.4" r="3.6" />
          <circle className="az-crown" cx="-2.4" cy="-6.6" r="3.8" />
          <circle className="az-crown" cx="2.6" cy="-6.8" r="3.8" />
          <circle className="az-crown" cx="0" cy="-4" r="4.2" />
          <circle className="az-crown az-crown-top" cx="0" cy="-8.6" r="3.2" />
        </g>

        {/* Water: rivers and lakes, kept to the land so a river meets the sea at the coast. */}
        <g className="az-water" clipPath="url(#az-land-clip)">
          {RIVER_STRETCHES.map((r, i) => (
            <path key={i} className="az-river" d={r.d} strokeWidth={r.width} />
          ))}
          {LAKES.map((l, i) => (
            <ellipse
              key={i}
              className={l.frozen ? 'az-lake az-frozen' : l.oasis ? 'az-lake az-oasis' : l.bog ? 'az-lake az-bog' : 'az-lake'}
              cx={l.x}
              cy={l.y}
              rx={l.rx}
              ry={l.ry}
              transform={`rotate(${l.tilt} ${l.x} ${l.y})`}
            />
          ))}
        </g>

        {/* Theramore: the walled port on its isle, keep and flag, a pier out towards the
            marsh and a ship tied up at it. */}
        <g className="az-port" transform={`translate(${THERAMORE.x} ${THERAMORE.y})`}>
          <path className="az-pier" d="M-2.6 1 L-7.4 2.6 M-3.4 1.4 L-3 2.2 M-5 1.9 L-4.6 2.7 M-6.6 2.4 L-6.2 3.2" />
          <g transform="translate(-6 5) scale(0.55)" className="az-ship">
            <path d="M-5 0 Q0 3 5 0 L4 -0.6 L-4 -0.6 Z" />
            <path d="M0 -0.6 L0 -8 M-0.4 -7.4 L-3.6 -2.2 L-0.4 -2.2 M0.4 -6.6 L3.2 -2.2 L0.4 -2.2" />
          </g>
          <path className="az-wall" d="M-3 1.6 L-3 -0.4 L3 -0.4 L3 1.6 Z" />
          <path className="az-keep" d="M-1.2 -0.4 L-1.2 -3.6 L-0.6 -3.6 L-0.6 -3.2 L0 -3.2 L0 -3.6 L0.6 -3.6 L0.6 -3.2 L1.2 -3.2 L1.2 -0.4 Z" />
          <path className="az-keep" d="M1.6 -0.4 L1.6 -2 L2.6 -2 L2.6 -0.4 Z M-2.6 -0.4 L-2.6 -1.6 L-1.6 -1.6 L-1.6 -0.4 Z" />
          <path className="az-flagpole" d="M0 -3.6 L0 -6" />
          <path className="az-flag" d="M0 -6 L2 -5.4 L0 -4.8 Z" />
        </g>

        {/* Onyxia's Lair: a cave mouth in the rock of the Wyrmbog, black inside. */}
        <g className="az-lair" transform={`translate(${ONYXIA.x} ${ONYXIA.y})`}>
          <path className="az-lair-rock" d="M-4 2 L-3.4 -0.6 L-1.8 -2.6 L0.4 -3 L2.4 -2 L3.8 0 L4 2 Z" />
          <path className="az-lair-mouth" d="M-1.6 2 Q-1.6 -1.2 0 -1.4 Q1.6 -1.2 1.6 2 Z" />
        </g>

        {/* The Golakka Hot Springs, steaming in the crater's west. */}
        <g transform={`translate(${GOLAKKA.x} ${GOLAKKA.y})`}>
          <ellipse className="az-lake az-spring" rx="2.4" ry="1.5" />
          <path className="az-steam" d="M-0.8 -1.4 Q-1.4 -2.4 -0.8 -3.2 M0.8 -1.4 Q0.2 -2.4 0.8 -3.4" />
        </g>

        {/* Fire Plume Ridge: Un'Goro's volcano, lava down its side and smoke rising. */}
        <g className="az-volcanoes" transform={`translate(${FIRE_PLUME.x} ${FIRE_PLUME.y})`}>
          <path className="az-cone" d="M-4.4 2.6 L-1.2 -3 L1.2 -3 L4.4 2.6 Z" />
          <path className="az-cone-shade" d="M0.4 -3 L1.2 -3 L4.4 2.6 L2 2.6 Z" />
          <path className="az-lava" d="M-0.4 -3 Q-0.8 -1 -1.6 0.4 Q-2 1.6 -2.6 2.6 M0.6 -2.8 Q1 -1 1.4 0.6" />
          <ellipse className="az-lava" cx="0" cy="-3" rx="1.2" ry="0.4" />
          <path className="az-smoke" d="M0 -3.6 Q-1.6 -5.6 0.2 -7.2 Q1.8 -8.8 0.4 -10.6 Q-0.6 -11.8 0.6 -13" />
        </g>

        {/* The Maelstrom's edge, churning off the east coast. */}
        <g className="az-maelstrom" transform={`translate(${MAP_WIDTH + 2} 126)`}>
          <path d="M0 0 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0 a9 9 0 1 1 18 0 a11 11 0 1 1 -22 0" />
        </g>

        {/* A compass ring in the south-west sea, and a ship off Tanaris. */}
        <g className="az-compass" transform={`translate(${compass.x} ${compass.y})`}>
          <circle r="7" />
          <circle r="4.5" />
          <path d="M0 -10 L0 10 M-10 0 L10 0" />
          <path className="az-compass-north" d="M0 -10 L1.6 -4 L-1.6 -4 Z" />
        </g>
        <g transform={`translate(${ship.x} ${ship.y})`}>
          <Ship />
        </g>

        {/* The sea lane to Booty Bay, and the boats on it, out of Ratchet and home again. */}
        <path className="az-lane" d={ROUTES.bootyBay} />
        <text className="az-lane-name" x={MAP_WIDTH - 4} y="181" textAnchor="end">
          to Booty Bay
        </text>
        <Traveller route={ROUTES.bootyBay} seconds={70} delay={0} still={still} stillAt={{ x: MAP_WIDTH - 26, y: 155 }}>
          <Ship />
        </Traveller>
        <Traveller route={ROUTES.bootyBayHome} seconds={70} delay={-35} still={still} stillAt={{ x: MAP_WIDTH - 12, y: 168 }}>
          <Ship />
        </Traveller>

        {/* Zeppelins out of Orgrimmar's tower: one off for the Undercity, one in from Grom'Gol. */}
        <Traveller route={ROUTES.undercity} seconds={48} delay={-6} still={still} stillAt={{ x: MAP_WIDTH - 30, y: 70 }}>
          <Zeppelin facing={1} />
        </Traveller>
        <Traveller route={ROUTES.gromgol} seconds={48} delay={-30} still={still} stillAt={{ x: MAP_WIDTH - 14, y: 110 }}>
          <Zeppelin facing={-1} />
        </Traveller>

        <g className="az-cities">
          {CITIES.filter(
            (c) => Math.hypot(c.x - home.x, c.y - home.y) > 14 && !covered(c.x + 2.6 + c.name.length * 1.6, c.y + 1.6, 4.6, c.name),
          ).map((c) => {
            // Theramore is drawn as its town (below) and named under its isle. Elsewhere a
            // cross, and in the east the name to its left, to stay on the map.
            if (c.name === 'Theramore') {
              return (
                <text key={c.name} x={c.x} y={c.y + 8.4} textAnchor="middle">
                  {c.name}
                </text>
              );
            }
            const east = c.x > MAP_WIDTH * 0.62;
            return (
              <g key={c.name} transform={`translate(${c.x} ${c.y})`}>
                <path className="az-cross" d="M-1.6 0 L1.6 0 M0 -1.6 L0 1.6" />
                <text x={east ? -2.6 : 2.6} y="1.6" textAnchor={east ? 'end' : 'start'}>
                  {c.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* The war: crossed swords inked on its zone, and its name on a scroll. */}
        <g className="az-war">
          <circle className="az-war-ring" cx={home.x} cy={home.y} r="6" />
          <g transform={`translate(${home.x} ${home.y})`} className="az-swords">
            <path d="M-4 -4 L3.2 3.2 M4 -4 L-3.2 3.2" />
            <path className="az-hilts" d="M1.6 3.6 L3.6 1.6 M-1.6 3.6 L-3.6 1.6" />
          </g>
          <rect className="az-banner" x={boxX} y={boxY} width={width} height="19" rx="2" />
          <text className="az-war-name" x={boxX + 5} y={boxY + 8.5}>
            {home.name}
          </text>
          <text className="az-war-sub" x={boxX + 5} y={boxY + 15.8}>
            {home.land}
          </text>
        </g>

        {/* Old paper over it all: mottled, fibred, and browned at the edges. */}
        <rect className="az-paper" width={MAP_WIDTH} height={MAP_HEIGHT} filter="url(#az-mottle)" />
        <rect className="az-paper" width={MAP_WIDTH} height={MAP_HEIGHT} filter="url(#az-fibre)" />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#az-vignette)" />
      </svg>
    </div>
  );
}
