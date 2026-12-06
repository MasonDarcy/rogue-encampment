/**
 * The co-op crossword: one grid that everybody at the cottage fills in together.
 *
 * The puzzles are a newspaper's, fetched on the day: the Universal Crossword (the
 * American daily, 15 by 15) or the Guardian's Quick crossword (British, 13 by 13).
 * Writing clues is the hard part of a crossword and theirs are good, which is why
 * the grids are not generated from the Scrabble word list. Or they are the family's
 * own: clues written for Mom and Dad, half from what she knows and half from what he
 * does, packed into grids beforehand (server/src/build-family-crosswords.ts).
 *
 * Nobody races anybody. Every letter remembers the piece that wrote it and is drawn
 * in that piece's colour, and the end of the puzzle says who filled in how much.
 */

/** Where a puzzle came from. */
export type CrosswordSource = 'family' | 'universal' | 'guardian';

export const CROSSWORD_SOURCES: readonly { id: CrosswordSource; label: string; blurb: string }[] = [
  { id: 'family', label: 'Mom & Dad', blurb: 'made for you two: half hers, half his, easy, 13 by 13' },
  { id: 'universal', label: 'Universal', blurb: 'the American daily, 15 by 15, puns and pop culture' },
  { id: 'guardian', label: 'Guardian Quick', blurb: 'British, 13 by 13, plain definitions' },
];

export type CrosswordDirection = 'across' | 'down';

export interface CrosswordClue {
  number: number;
  direction: CrosswordDirection;
  /** The clue as printed. */
  text: string;
  /** The squares of its answer, in order, as indexes into the grid (row * width + col). */
  cells: number[];
}

/** A whole puzzle, answers included: the server's copy. */
export interface CrosswordPuzzle {
  /** Unique per puzzle: the source and its own id, as `universal-2026-11-21`. */
  id: string;
  source: CrosswordSource;
  /** The puzzle's own date, YYYY-MM-DD. */
  date: string;
  title: string;
  author: string;
  width: number;
  height: number;
  /** Row by row, one letter per square, `.` for a black square. */
  solution: string;
  clues: CrosswordClue[];
}

/** The colour each piece writes in: dark enough to read on the paper. */
export const CROSSWORD_INK: Readonly<Record<string, string>> = {
  frog: '#2e7d32',
  owl: '#8d5a1e',
  fox: '#d0511b',
  cat: '#3d5a99',
  dog: '#a0402f',
  raccoon: '#6a4c93',
};

/** One filled square, as the players see it. */
export interface CrosswordFill {
  letter: string;
  /** The piece that wrote it, or `reveal` when the answer was shown. */
  by: string;
}

export interface CrosswordPlayer {
  character: string;
  name: string;
  connected: boolean;
  /** Where they are typing, for the others to see. */
  cursor: { cell: number; direction: CrosswordDirection } | null;
}

/** The puzzle as a player sees it: no answers until it is solved. */
export interface CrosswordView {
  puzzle: {
    id: string;
    source: CrosswordSource;
    date: string;
    title: string;
    author: string;
    width: number;
    height: number;
    /** True for a black square. */
    blocks: boolean[];
    /** The number printed in each square, 0 for none. */
    numbers: number[];
    clues: CrosswordClue[];
  } | null;
  fills: (CrosswordFill | null)[];
  /** Squares a check found wrong, until somebody changes them. */
  wrong: number[];
  /** Squares whose answer was shown. They cannot be changed. */
  revealed: number[];
  players: CrosswordPlayer[];
  startedAt: string | null;
  solvedAt: string | null;
  /** Once it is solved: the answers, and who wrote how many of them. */
  solution: string | null;
  credit: { character: string; name: string; letters: number }[];
  checks: number;
  reveals: number;
  /** Whether a new puzzle is being fetched right now. */
  loading: boolean;
  you: { character: string; name: string } | null;
}

/**
 * The numbers printed in the squares, worked out from where the black squares are,
 * the same way every crossword numbers itself: a square that starts a word across or
 * down gets the next number, left to right, top to bottom.
 */
export function numberGrid(width: number, height: number, solution: string): number[] {
  const open = (r: number, c: number) => r >= 0 && c >= 0 && r < height && c < width && solution[r * width + c] !== '.';
  const numbers = new Array<number>(width * height).fill(0);
  let next = 1;
  for (let r = 0; r < height; r += 1) {
    for (let c = 0; c < width; c += 1) {
      if (!open(r, c)) continue;
      const across = !open(r, c - 1) && open(r, c + 1);
      const down = !open(r - 1, c) && open(r + 1, c);
      if (across || down) numbers[r * width + c] = next++;
    }
  }
  return numbers;
}

/** The squares of the word that starts at a numbered square, in one direction. */
export function cellsFrom(width: number, height: number, solution: string, start: number, direction: CrosswordDirection): number[] {
  const cells: number[] = [];
  const step = direction === 'across' ? 1 : width;
  for (let at = start; at < width * height && solution[at] !== '.'; at += step) {
    cells.push(at);
    // Across stops at the end of the row, not on the next row's first square.
    if (direction === 'across' && (at + 1) % width === 0) break;
  }
  return cells;
}

/** Turn `&quot;` and friends back into the characters they stand for. */
export function unescapeHtml(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
}

/**
 * A Universal puzzle, from the JSON its own web player loads.
 *
 * The answers come as one string with `-` for the black squares, and the clues as
 * lines of `number|clue`, URL-encoded, in order. The squares each clue covers are not
 * given: they follow from the numbering.
 */
export function parseUniversal(data: Record<string, unknown>, date: string): CrosswordPuzzle {
  const text = (key: string): string => {
    const raw = String(data[key] ?? '');
    try {
      return unescapeHtml(decodeURIComponent(raw.replace(/\+/g, ' ')));
    } catch {
      return unescapeHtml(raw);
    }
  };
  const width = Number(data.Width);
  const height = Number(data.Height);
  const solution = String(data.AllAnswer ?? '').replace(/-/g, '.').toUpperCase();
  if (!width || !height || solution.length !== width * height || /[^A-Z.]/.test(solution)) {
    throw new Error('Universal: the grid did not come through');
  }
  const numbers = numberGrid(width, height, solution);
  const clues: CrosswordClue[] = [];
  for (const [key, direction] of [['AcrossClue', 'across'], ['DownClue', 'down']] as const) {
    for (const line of text(key).split(/\r?\n/)) {
      const bar = line.indexOf('|');
      if (bar < 0) continue;
      const number = Number(line.slice(0, bar));
      const start = numbers.indexOf(number);
      if (!number || start < 0) continue;
      const cells = cellsFrom(width, height, solution, start, direction);
      if (cells.length < 2) continue;
      clues.push({ number, direction, text: line.slice(bar + 1).trim(), cells });
    }
  }
  checkClues(width, height, solution, clues, 'Universal');
  return {
    id: `universal-${date}`,
    source: 'universal',
    date,
    title: text('Title') || 'Universal Crossword',
    author: [text('Author').replace(/^By\s+/i, ''), text('Editor') && `edited by ${text('Editor')}`].filter(Boolean).join(', '),
    width,
    height,
    solution,
    clues,
  };
}

/**
 * A Guardian Quick puzzle, from the data its page hands its own crossword player.
 *
 * Every answer comes with where it starts, so the grid is built from the answers: a
 * square nobody's answer covers is black.
 */
export function parseGuardian(data: Record<string, unknown>): CrosswordPuzzle {
  const dims = data.dimensions as { cols?: number; rows?: number } | undefined;
  const width = Number(dims?.cols);
  const height = Number(dims?.rows);
  const entries = (data.entries ?? []) as {
    number?: number;
    clue?: string;
    direction?: string;
    length?: number;
    position?: { x?: number; y?: number };
    solution?: string;
  }[];
  if (!width || !height || entries.length === 0) throw new Error('Guardian: the grid did not come through');
  const grid = new Array<string>(width * height).fill('.');
  const clues: CrosswordClue[] = [];
  for (const e of entries) {
    const direction: CrosswordDirection = e.direction === 'down' ? 'down' : 'across';
    const answer = String(e.solution ?? '').toUpperCase().replace(/[^A-Z]/g, '');
    const x = Number(e.position?.x);
    const y = Number(e.position?.y);
    if (!answer || answer.length !== e.length) throw new Error('Guardian: an answer is missing');
    const cells = [...answer].map((_, i) => (direction === 'across' ? y * width + x + i : (y + i) * width + x));
    cells.forEach((cell, i) => (grid[cell] = answer[i]!));
    clues.push({ number: Number(e.number), direction, text: unescapeHtml(String(e.clue ?? '')), cells });
  }
  const solution = grid.join('');
  checkClues(width, height, solution, clues, 'Guardian');
  const date = new Date(Number(data.date) || Date.now()).toISOString().slice(0, 10);
  return {
    id: `guardian-${data.number ?? date}`,
    source: 'guardian',
    date,
    title: String(data.name ?? 'Quick crossword'),
    author: 'The Guardian',
    width,
    height,
    solution,
    clues: clues.sort((a, b) => (a.direction === b.direction ? a.number - b.number : a.direction === 'across' ? -1 : 1)),
  };
}

/** A puzzle whose clues and numbering disagree is not one anybody can finish. */
export function checkClues(width: number, height: number, solution: string, clues: CrosswordClue[], source: string): void {
  const numbers = numberGrid(width, height, solution);
  for (const clue of clues) {
    if (numbers[clue.cells[0]!] !== clue.number) throw new Error(`${source}: clue ${clue.number} ${clue.direction} is not where its number is`);
  }
  const covered = new Set(clues.flatMap((c) => c.cells));
  const open = [...solution].filter((ch) => ch !== '.').length;
  if (covered.size !== open) throw new Error(`${source}: ${open - covered.size} squares have no clue`);
}
