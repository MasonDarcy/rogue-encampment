/**
 * Finding Scrabble moves, for the demo table's bots.
 *
 * Not the classic move generator: these bots play once a minute for an audience
 * watching a war, not to win tournaments, so they look for the moves anyone would see
 * first — a word made from the rack and one letter already on the board — and miss the
 * cleverer ones that thread two board letters at once or lay a word alongside another.
 * That still finds dozens of good moves a turn.
 *
 *   1. Every word in the list the rack could make with one more letter (blanks standing
 *      in for whatever is short).
 *   2. Each laid across or down through every square on the board holding a letter it
 *      shares, so long as it fits the board, runs into nothing at either end, and
 *      matches any board letters it crosses on the way.
 *   3. Any it makes across the other way — a tile laid beside another — must be words
 *      too: checked here, cheaply, before anything else is asked.
 *   4. The best-looking of what is left are scored by the game itself (`judge`), exactly
 *      as a real play would be, charms and all, and come back best first.
 *
 * On an empty board the first word goes across the middle square.
 */

import { BOARD_SIZE, LETTER_VALUES, letterOf, type BoardTile, type Placement } from '@baseball/shared';

export interface Candidate {
  placements: Placement[];
  score: number;
  words: string[];
}

/** Scores a move as the game would, without making it; or says why it cannot be made. */
export type Judge = (placements: Placement[]) => { score: number; words: string[] } | { error: string };

const CENTRE = Math.floor(BOARD_SIZE / 2);

/** How many of the best-looking moves are scored properly. Enough to find the good ones. */
const JUDGED = 150;

export function findMoves(
  board: readonly (BoardTile | null)[],
  rack: readonly string[],
  words: ReadonlySet<string>,
  judge: Judge,
): Candidate[] {
  const blanks = rack.filter((t) => t === '?').length;
  const have = new Map<string, number>();
  for (const t of rack) if (t !== '?') have.set(letterOf(t), (have.get(letterOf(t)) ?? 0) + 1);

  const at = (r: number, c: number): BoardTile | null | undefined =>
    r < 0 || c < 0 || r >= BOARD_SIZE || c >= BOARD_SIZE ? undefined : board[r * BOARD_SIZE + c];
  const empty = board.every((t) => !t);

  // Where each letter lies on the board.
  const lying = new Map<string, number[]>();
  board.forEach((t, i) => {
    if (t) lying.set(t.letter, [...(lying.get(t.letter) ?? []), i]);
  });

  const seen = new Set<string>();
  const found: { placements: Placement[]; guess: number }[] = [];

  /** Lay `w` with its letter `i` on (r0, c0), across or down; keep it if it could stand. */
  const attempt = (w: string, i: number, r0: number, c0: number, down: boolean) => {
    const dr = down ? 1 : 0;
    const dc = down ? 0 : 1;
    const r = r0 - i * dr;
    const c = c0 - i * dc;
    const endR = r + (w.length - 1) * dr;
    const endC = c + (w.length - 1) * dc;
    if (at(r, c) === undefined || at(endR, endC) === undefined) return;
    // Nothing touching either end, or the word would be longer than this one.
    if (at(r - dr, c - dc) || at(endR + dr, endC + dc)) return;

    const left = new Map(have);
    let blanksLeft = blanks;
    const rackLeft = [...rack];
    const placements: Placement[] = [];
    let crossed = false;
    for (let k = 0; k < w.length; k += 1) {
      const rr = r + k * dr;
      const cc = c + k * dc;
      const there = at(rr, cc);
      const letter = w[k]!;
      if (there) {
        if (there.letter !== letter) return;
        crossed = true;
        continue;
      }
      if ((left.get(letter) ?? 0) > 0) {
        left.set(letter, left.get(letter)! - 1);
        const token = rackLeft.findIndex((t) => t !== '?' && letterOf(t) === letter);
        placements.push({ row: rr, col: cc, letter: rackLeft[token]!, blank: false });
        rackLeft.splice(token, 1);
      } else if (blanksLeft > 0) {
        blanksLeft -= 1;
        rackLeft.splice(rackLeft.indexOf('?'), 1);
        placements.push({ row: rr, col: cc, letter, blank: true });
      } else return;
    }
    if (placements.length === 0 || (!empty && !crossed)) return;

    // The other way: every tile laid beside another makes a word that must be one.
    for (const p of placements) {
      let word = letterOf(p.letter);
      for (let k = 1; at(p.row - k * dc, p.col - k * dr); k += 1) word = at(p.row - k * dc, p.col - k * dr)!.letter + word;
      for (let k = 1; at(p.row + k * dc, p.col + k * dr); k += 1) word += at(p.row + k * dc, p.col + k * dr)!.letter;
      if (word.length > 1 && !words.has(word)) return;
    }

    const key = placements.map((p) => `${p.row},${p.col},${p.letter}`).sort().join(' ');
    if (seen.has(key)) return;
    seen.add(key);
    // A guess at its worth, to choose which to score properly: the letters, and a bingo.
    const guess = [...w].reduce((s, ch) => s + (LETTER_VALUES[ch] ?? 0), 0) * (1 + w.length / 10) + (placements.length === 7 ? 50 : 0);
    found.push({ placements, guess });
  };

  for (const w of words) {
    if (w.length < 2 || w.length > (empty ? 7 : 8)) continue;
    // What the rack is short of, for this word, after the blanks have stood in.
    const counts = new Map<string, number>();
    for (const ch of w) counts.set(ch, (counts.get(ch) ?? 0) + 1);
    let short = -blanks;
    const shortOf: string[] = [];
    for (const [ch, n] of counts) {
      const gap = n - (have.get(ch) ?? 0);
      if (gap > 0) {
        short += gap;
        shortOf.push(ch);
      }
    }
    if (empty) {
      if (short > 0) continue;
      // Across the middle: once ending on it, once starting on it.
      for (const start of new Set([CENTRE - w.length + 1, CENTRE - Math.floor(w.length / 2), CENTRE])) {
        if (start >= 0 && start + w.length <= BOARD_SIZE) attempt(w, CENTRE - start, CENTRE, CENTRE, false);
      }
      continue;
    }
    if (short > 1) continue;
    // One letter from the board: any the word has, or the one the rack is short of.
    for (let i = 0; i < w.length; i += 1) {
      if (short === 1 && !shortOf.includes(w[i]!)) continue;
      for (const sq of lying.get(w[i]!) ?? []) {
        const r0 = Math.floor(sq / BOARD_SIZE);
        const c0 = sq % BOARD_SIZE;
        attempt(w, i, r0, c0, false);
        attempt(w, i, r0, c0, true);
      }
    }
  }

  // The best-looking, scored for real; whatever the game will not have is dropped.
  return found
    .sort((a, b) => b.guess - a.guess)
    .slice(0, JUDGED)
    .flatMap((f) => {
      const judged = judge(f.placements);
      return 'error' in judged ? [] : [{ placements: f.placements, score: judged.score, words: judged.words }];
    })
    .sort((a, b) => b.score - a.score);
}
