/**
 * Conway's Game of Life, on a board whose edges meet.
 *
 * Each cell holds its age rather than only whether it is alive: 0 is dead, and a living
 * one counts the generations it has lived, so the page can tell what has just been born
 * from what has settled.
 */

import { mulberry } from './activity-rng.js';

export interface Life {
  width: number;
  height: number;
  cells: Uint8Array;
  generation: number;
}

/** Old enough to look old. Ages stop here, which is also what keeps them in a byte. */
export const OLDEST = 200;

export const emptyLife = (width: number, height: number): Life => ({
  width,
  height,
  cells: new Uint8Array(width * height),
  generation: 0,
});

export function randomLife(width: number, height: number, seed: number, share = 0.28): Life {
  const life = emptyLife(width, height);
  const random = mulberry(seed);
  for (let i = 0; i < life.cells.length; i += 1) life.cells[i] = random() < share ? 1 : 0;
  return life;
}

export const alive = (life: Life): number => life.cells.reduce((n, age) => n + (age > 0 ? 1 : 0), 0);

/** Conway's rule and some relations of it, by how many living neighbours do what. */
export const RULES: readonly { rule: string; name: string; says: string }[] = [
  { rule: 'B3/S23', name: 'Conway', says: 'born beside 3, lives on beside 2 or 3.' },
  { rule: 'B36/S23', name: 'HighLife', says: 'Conway’s, and 6 also give birth: some patterns copy themselves.' },
  { rule: 'B3678/S34678', name: 'Day and Night', says: 'the living and the dead behave alike.' },
  { rule: 'B2/S', name: 'Seeds', says: 'born beside 2, and nothing ever lives on.' },
  { rule: 'B3/S12345', name: 'Maze', says: 'grows corridors.' },
  { rule: 'B3/S012345678', name: 'No death', says: 'born beside 3, and nothing ever dies.' },
];

/** Bits: whether n neighbours bear a cell, and whether they keep one. */
export interface Rule {
  born: number;
  stays: number;
}
export function readRule(text: string): Rule {
  const m = /^B(\d*)\/S(\d*)$/.exec(text);
  const bits = (digits: string): number => [...digits].reduce((n, d) => n | (1 << Number(d)), 0);
  return m ? { born: bits(m[1]!), stays: bits(m[2]!) } : { born: 1 << 3, stays: (1 << 2) | (1 << 3) };
}

/** The next generation. `wrap`: the edges meet; otherwise past them everything is dead. */
export function stepLife({ width, height, cells, generation }: Life, rule: Rule = readRule('B3/S23'), wrap = true): Life {
  const next = new Uint8Array(cells.length);
  if (!wrap) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let beside = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const nx = x + dx;
            const ny = y + dy;
            if ((dx || dy) && nx >= 0 && ny >= 0 && nx < width && ny < height && cells[ny * width + nx]! > 0) beside += 1;
          }
        }
        const age = cells[y * width + x]!;
        if (((age > 0 ? rule.stays : rule.born) >> beside) & 1) next[y * width + x] = Math.min(OLDEST, age + 1);
      }
    }
    return { width, height, cells: next, generation: generation + 1 };
  }
  for (let y = 0; y < height; y += 1) {
    const up = ((y + height - 1) % height) * width;
    const here = y * width;
    const down = ((y + 1) % height) * width;
    for (let x = 0; x < width; x += 1) {
      const left = (x + width - 1) % width;
      const right = (x + 1) % width;
      const beside =
        +(cells[up + left]! > 0) + +(cells[up + x]! > 0) + +(cells[up + right]! > 0) +
        +(cells[here + left]! > 0) + +(cells[here + right]! > 0) +
        +(cells[down + left]! > 0) + +(cells[down + x]! > 0) + +(cells[down + right]! > 0);
      const age = cells[here + x]!;
      if (((age > 0 ? rule.stays : rule.born) >> beside) & 1) next[here + x] = Math.min(OLDEST, age + 1);
    }
  }
  return { width, height, cells: next, generation: generation + 1 };
}

/** A number for a pattern of living cells, whatever their ages: for noticing a repeat. */
export function printOf(life: Life): number {
  let h = 2166136261;
  for (let i = 0; i < life.cells.length; i += 1) {
    if (life.cells[i]! > 0) h = Math.imul(h ^ (i + 1), 16777619);
  }
  return h >>> 0;
}

/** The living cells as text, a bit each. Ages are not kept: everything comes back newborn. */
export function packLife(life: Life): string {
  const bytes = new Uint8Array(Math.ceil(life.cells.length / 8));
  life.cells.forEach((age, i) => {
    if (age > 0) bytes[i >> 3]! |= 1 << (i & 7);
  });
  return btoa(String.fromCharCode(...bytes));
}

/** A board from that text, or null if it is not one of this size. */
export function unpackLife(width: number, height: number, text: string, generation = 0): Life | null {
  let raw: string;
  try {
    raw = atob(text);
  } catch {
    return null;
  }
  if (raw.length !== Math.ceil((width * height) / 8)) return null;
  const life = emptyLife(width, height);
  for (let i = 0; i < life.cells.length; i += 1) life.cells[i] = (raw.charCodeAt(i >> 3) >> (i & 7)) & 1;
  life.generation = Math.floor(generation);
  return life;
}

/** Well-known starts, drawn as rows: O is alive, anything else is not. */
export const PATTERNS: readonly { name: string; rows: readonly string[] }[] = [
  {
    name: 'Glider gun',
    rows: [
      '........................O...........',
      '......................O.O...........',
      '............OO......OO............OO',
      '...........O...O....OO............OO',
      'OO........O.....O...OO..............',
      'OO........O...O.OO....O.O...........',
      '..........O.....O.......O...........',
      '...........O...O....................',
      '............OO......................',
    ],
  },
  { name: 'R-pentomino', rows: ['.OO', 'OO.', '.O.'] },
  { name: 'Acorn', rows: ['.O.....', '...O...', 'OO..OOO'] },
  {
    name: 'Pulsar',
    rows: [
      '..OOO...OOO..', '.............', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '..OOO...OOO..', '.............',
      '..OOO...OOO..', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '.............', '..OOO...OOO..',
    ],
  },
  { name: 'Spaceships', rows: ['.O..O..........', 'O..............', 'O...O..........', 'OOOO...........', '...............', '...............', '...............', '........O..O...', '.......O.......', '.......O...O...', '.......OOOO....'] },
];

/** A fresh board with one pattern on it: a gun at the corner, anything else in the middle. */
export function patternLife(width: number, height: number, rows: readonly string[]): Life {
  const life = emptyLife(width, height);
  const across = Math.max(...rows.map((r) => r.length));
  const gun = across > 30;
  const left = gun ? 4 : Math.floor((width - across) / 2);
  const top = gun ? 4 : Math.floor((height - rows.length) / 2);
  rows.forEach((r, y) => {
    [...r].forEach((c, x) => {
      if (c === 'O') life.cells[((top + y + height) % height) * width + ((left + x + width) % width)] = 1;
    });
  });
  return life;
}
