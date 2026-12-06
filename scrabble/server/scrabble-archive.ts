/**
 * Every Scrabble game that has ended, on disk, for the records page.
 *
 * One JSON line per game in data/scrabble-games.jsonl, shared by every table. Appended,
 * never rewritten: a game is written once, when it ends, and a crash part way through
 * a write can cost at most that one line rather than the whole history. A line that
 * will not parse is skipped and counted, not treated as the end of the file.
 *
 * The totals are worked out on request rather than kept. A family plays a handful of
 * games a week, so adding them up again is instant, and a running total is one more
 * thing that can drift from the games it claims to sum.
 */

import { existsSync } from 'node:fs';
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { summariseGames, type ArchivedScrabbleGame, type ScrabbleStats, type TableId } from '@baseball/shared';

import { config } from './config.js';
import { logger } from './log.js';

const looksLikeGame = (value: unknown): value is ArchivedScrabbleGame => {
  const g = value as ArchivedScrabbleGame;
  return (
    typeof g === 'object' && g !== null && typeof g.id === 'string' && typeof g.endedAt === 'string' &&
    Array.isArray(g.seats) && Array.isArray(g.history)
  );
};

export class ScrabbleArchive {
  private games: ArchivedScrabbleGame[] = [];
  private writeChain: Promise<void> = Promise.resolve();

  constructor(private readonly file = join(config.dataDir, 'scrabble-games.jsonl')) {}

  async start(): Promise<void> {
    if (!existsSync(this.file)) {
      logger.info('scrabble: no past games on record yet');
      return;
    }
    const raw = await readFile(this.file, 'utf8');
    let skipped = 0;
    for (const line of raw.split('\n')) {
      if (!line.trim()) continue;
      try {
        const parsed: unknown = JSON.parse(line);
        if (looksLikeGame(parsed) && !this.has(parsed.id)) this.games.push(parsed);
        else skipped += 1;
      } catch {
        skipped += 1;
      }
    }
    logger.info(
      `scrabble: ${this.games.length} past game(s) on record${skipped ? `, ${skipped} unreadable line(s) skipped` : ''}`,
    );
  }

  has(id: string): boolean {
    return this.games.some((g) => g.id === id);
  }

  /** File a game. A game already on record is not filed twice; returns whether it was new. */
  add(game: ArchivedScrabbleGame): boolean {
    if (this.has(game.id)) return false;
    // Copied, so the table that handed it over can go on changing its own state.
    const copy = JSON.parse(JSON.stringify(game)) as ArchivedScrabbleGame;
    this.games.push(copy);
    const line = `${JSON.stringify(copy)}\n`;
    this.writeChain = this.writeChain
      .then(() => appendFile(this.file, line, 'utf8'))
      .catch((err) => logger.warn('scrabble: could not record the game', err));
    const scores = [...copy.seats].sort((a, b) => b.score - a.score).map((s) => `${s.name} ${s.score}`).join(', ');
    logger.info(`scrabble: ${copy.finished ? 'recorded' : 'recorded unfinished'} game on table ${copy.table}: ${scores}`);
    return true;
  }

  /**
   * Take a game back off the record: its ending was rolled back, and it will be filed
   * again when it ends for real. The file is rewritten without it.
   */
  forget(id: string): boolean {
    if (!this.has(id)) return false;
    this.games = this.games.filter((g) => g.id !== id);
    const body = this.games.map((g) => `${JSON.stringify(g)}\n`).join('');
    this.writeChain = this.writeChain
      .then(() => writeFile(this.file, body, 'utf8'))
      .catch((err) => logger.warn('scrabble: could not rewrite the record', err));
    logger.info(`scrabble: game ${id} taken off the record`);
    return true;
  }

  get(id: string): ArchivedScrabbleGame | null {
    return this.games.find((g) => g.id === id) ?? null;
  }

  /**
   * The records, for one table or (with no table named) for every game filed.
   *
   * Each table keeps its own book on purpose. The family's games and the friends'
   * are separate competitions, and a single leaderboard would rank people against
   * opponents they have never played. Games archived before the tables were told
   * apart have no table recorded and count as the family's, which is where they
   * were played.
   */
  stats(table?: TableId): ScrabbleStats {
    return summariseGames(table ? this.games.filter((g) => (g.table ?? 'a') === table) : this.games);
  }

  /** Resolves once everything handed over so far is on disk. */
  flush(): Promise<void> {
    return this.writeChain;
  }
}
