/**
 * Scrabble records: what each game leaves behind when it ends, and what they add up to.
 *
 * Kept apart from the rules in scrabble.ts because nothing here decides a move. It only
 * reads games that are already over, so it is a pure function of them, checked by
 * verify-stats.ts, and the server and any page can agree on every number.
 *
 * Two kinds of game go on the record, and they count differently:
 *
 *  - A finished game counts for everything: who won, the averages, the head-to-heads.
 *  - A game reset part way through still happened, so its moves count (a best word is
 *    a best word, whenever it was played) but its result does not. A game abandoned at
 *    forty to twelve was not won by anybody, and counting it would reward walking away
 *    from a table while ahead.
 */

import { ALL_CHARACTERS, type BoardTile, type ScoreTick, type ScrabbleMove, type TableId } from './scrabble.js';

/** One player's line in a game that has ended. */
export interface ArchivedScrabbleSeat {
  character: string;
  name: string;
  score: number;
  words: number;
  best: number;
  barren: number;
}

/** A whole game as it stood when it ended: enough to replay the log and redraw the graph. */
export interface ArchivedScrabbleGame {
  id: string;
  table: TableId;
  startedAt: string;
  endedAt: string;
  /** False for a game reset before it ended. */
  finished: boolean;
  endedBecause: string | null;
  seats: ArchivedScrabbleSeat[];
  history: ScrabbleMove[];
  scores: ScoreTick[];
  board: (BoardTile | null)[];
}

/** Who did something worth remembering, in which game, and when. */
export interface RecordMoment {
  character: string;
  name: string;
  gameId: string;
  at: string;
}

/** A game in the list: the result and its headline, without the move-by-move. */
export interface ScrabbleGameSummary {
  id: string;
  table: TableId;
  startedAt: string;
  endedAt: string;
  finished: boolean;
  endedBecause: string | null;
  /** Best first. Equal scores share a place. */
  seats: Array<ArchivedScrabbleSeat & { place: number }>;
  turns: number;
  topWord: { word: string; score: number; character: string } | null;
}

export interface ScrabbleCharacterRecord {
  character: string;
  /** As it was last shown at a table. */
  name: string;
  /** Finished games only, as are wins, ties, points and the average. */
  games: number;
  wins: number;
  /** Shared first place. */
  ties: number;
  points: number;
  averageScore: number | null;
  bestGame: (RecordMoment & { score: number }) | null;
  /** Every game, finished or not. */
  plays: number;
  averageMove: number | null;
  bestMove: (RecordMoment & { word: string; score: number }) | null;
  longestWord: (RecordMoment & { word: string }) | null;
  bingos: number;
  charmsFired: number;
  twoLetterPlays: number;
  /** Includes turns skipped for somebody who had wandered off. */
  passes: number;
  exchanges: number;
  lastPlayed: string | null;
}

/** How one piece has done against another, in finished games they both played. */
export interface ScrabbleHeadToHead {
  character: string;
  opponent: string;
  wins: number;
  losses: number;
  ties: number;
}

export interface ScrabbleStats {
  finished: number;
  unfinished: number;
  /** When the earliest game on record started. */
  since: string | null;
  /** Most wins first. */
  characters: ScrabbleCharacterRecord[];
  headToHead: ScrabbleHeadToHead[];
  records: {
    highestGame: (RecordMoment & { score: number }) | null;
    bestMove: (RecordMoment & { word: string; score: number }) | null;
    longestWord: (RecordMoment & { word: string }) | null;
    biggestWin: (RecordMoment & { margin: number; over: string }) | null;
  };
  /** Newest first. */
  games: ScrabbleGameSummary[];
}

/** Competition ranking: equal scores share a place, and the place after them is skipped. */
export function placesOf<T extends { score: number }>(seats: readonly T[]): Array<T & { place: number }> {
  return seats
    .map((seat) => ({ ...seat, place: 1 + seats.filter((other) => other.score > seat.score).length }))
    .sort((a, b) => a.place - b.place);
}

/** The longest word a move formed, and the first of those. What the Reckoning measures. */
const mainWord = (move: ScrabbleMove): string | null =>
  move.words.reduce<string | null>((best, w) => (best === null || w.length > best.length ? w : best), null);

/**
 * The words in a play that its player actually built: at least half of the tiles theirs.
 *
 * A play forms its main word along the tiles laid, and a cross word for each tile that
 * touches something already there. The longest of those is often not the player's own:
 * NILS laid down the board with its S on the end of MASON makes MASONS, and MASONS is
 * five letters somebody else's. Crediting it as the player's longest word is exactly
 * the complaint.
 *
 * A cross word always has exactly one new tile. The main word (always listed first) has
 * all of them, when the move recorded which tiles it laid. For moves from before that,
 * a main word containing an earlier word of the game is counted as only the letters it
 * added, which is what an extension like SOUND to SOUNDING is.
 */
export function builtWords(move: ScrabbleMove, earlier: readonly string[]): string[] {
  if (move.kind !== 'play') return [];
  return move.words.filter((word, i) => {
    let mine: number;
    if (i > 0) {
      mine = 1;
    } else if (move.placed) {
      mine = Math.min(move.placed.length, word.length);
    } else {
      const inside = earlier
        .filter((w) => w.length < word.length && word.includes(w))
        .reduce((most, w) => Math.max(most, w.length), 0);
      mine = word.length - inside;
    }
    return mine * 2 >= word.length;
  });
}

/** The longest word a play's player built, or null when every word it formed was mostly somebody else's. */
export function longestBuilt(move: ScrabbleMove, earlier: readonly string[]): string | null {
  return builtWords(move, earlier).reduce<string | null>(
    (best, w) => (best === null || w.length > best.length ? w : best),
    null,
  );
}

const oneDecimal = (n: number): number => Math.round(n * 10) / 10;
const characterOrder = (id: string): number => {
  const at = ALL_CHARACTERS.findIndex((c) => c.id === id);
  return at === -1 ? ALL_CHARACTERS.length : at;
};

export function summariseGames(games: readonly ArchivedScrabbleGame[]): ScrabbleStats {
  const people = new Map<string, ScrabbleCharacterRecord>();
  const playPoints = new Map<string, number>();
  const pairs = new Map<string, ScrabbleHeadToHead>();

  const recordFor = (character: string, name: string): ScrabbleCharacterRecord => {
    let record = people.get(character);
    if (!record) {
      record = {
        character, name, games: 0, wins: 0, ties: 0, points: 0, averageScore: null, bestGame: null,
        plays: 0, averageMove: null, bestMove: null, longestWord: null, bingos: 0, charmsFired: 0,
        twoLetterPlays: 0, passes: 0, exchanges: 0, lastPlayed: null,
      };
      people.set(character, record);
    }
    record.name = name;
    return record;
  };

  const records: ScrabbleStats['records'] = { highestGame: null, bestMove: null, longestWord: null, biggestWin: null };

  /*
   * Oldest first, so the name a piece is shown under is the latest one and a record that
   * is only equalled stays with whoever set it first.
   */
  const oldestFirst = [...games].sort((a, b) => a.endedAt.localeCompare(b.endedAt));

  for (const game of oldestFirst) {
    const names = new Map(game.seats.map((s) => [s.character, s.name]));
    for (const seat of game.seats) recordFor(seat.character, seat.name).lastPlayed = game.endedAt;

    if (game.finished && game.seats.length > 0) {
      const placed = placesOf(game.seats);
      const leaders = placed.filter((s) => s.place === 1).length;

      for (const seat of placed) {
        const record = recordFor(seat.character, seat.name);
        record.games += 1;
        record.points += seat.score;
        if (seat.place === 1) {
          if (leaders === 1) record.wins += 1;
          else record.ties += 1;
        }
        const moment = { character: seat.character, name: seat.name, gameId: game.id, at: game.endedAt };
        if (!record.bestGame || seat.score > record.bestGame.score) record.bestGame = { ...moment, score: seat.score };
        if (!records.highestGame || seat.score > records.highestGame.score) {
          records.highestGame = { ...moment, score: seat.score };
        }
      }

      // A win needs somebody to have lost: a one-player table and a tie at the top are not wins.
      if (leaders === 1 && placed.length > 1) {
        const [first, second] = placed as [(typeof placed)[0], (typeof placed)[0]];
        const margin = first.score - second.score;
        if (!records.biggestWin || margin > records.biggestWin.margin) {
          records.biggestWin = {
            character: first.character, name: first.name, gameId: game.id, at: game.endedAt, margin, over: second.name,
          };
        }
      }

      for (const a of game.seats) {
        for (const b of game.seats) {
          if (a.character === b.character) continue;
          const key = `${a.character}>${b.character}`;
          const row = pairs.get(key) ?? { character: a.character, opponent: b.character, wins: 0, losses: 0, ties: 0 };
          if (a.score > b.score) row.wins += 1;
          else if (a.score < b.score) row.losses += 1;
          else row.ties += 1;
          pairs.set(key, row);
        }
      }
    }

    const earlier: string[] = [];
    for (const move of game.history) {
      const built = longestBuilt(move, earlier);
      earlier.push(...move.words);
      const name = names.get(move.character);
      if (name === undefined) continue;
      const record = recordFor(move.character, name);
      if (move.kind === 'pass') {
        record.passes += 1;
        continue;
      }
      if (move.kind === 'exchange') {
        record.exchanges += 1;
        continue;
      }

      record.plays += 1;
      playPoints.set(move.character, (playPoints.get(move.character) ?? 0) + move.score);
      record.charmsFired += move.charms?.length ?? 0;
      if ((move.detail?.bingo ?? 0) > 0) record.bingos += 1;

      const word = mainWord(move);
      if (!word) continue;
      if (word.length <= 2) record.twoLetterPlays += 1;
      const moment = { character: move.character, name, gameId: game.id, at: move.at };
      // A play is remembered by the word its player built; the longest word must be theirs.
      const shown = built ?? word;
      if (!record.bestMove || move.score > record.bestMove.score) record.bestMove = { ...moment, word: shown, score: move.score };
      if (!records.bestMove || move.score > records.bestMove.score) records.bestMove = { ...moment, word: shown, score: move.score };
      if (built && (!record.longestWord || built.length > record.longestWord.word.length)) {
        record.longestWord = { ...moment, word: built };
      }
      if (built && (!records.longestWord || built.length > records.longestWord.word.length)) {
        records.longestWord = { ...moment, word: built };
      }
    }
  }

  for (const record of people.values()) {
    record.averageScore = record.games > 0 ? oneDecimal(record.points / record.games) : null;
    record.averageMove = record.plays > 0 ? oneDecimal((playPoints.get(record.character) ?? 0) / record.plays) : null;
  }

  const rate = (r: ScrabbleCharacterRecord): number => (r.games > 0 ? r.wins / r.games : 0);
  const characters = [...people.values()].sort(
    (a, b) =>
      b.wins - a.wins ||
      rate(b) - rate(a) ||
      b.points - a.points ||
      characterOrder(a.character) - characterOrder(b.character),
  );

  const headToHead = [...pairs.values()].sort(
    (a, b) =>
      characterOrder(a.character) - characterOrder(b.character) ||
      characterOrder(a.opponent) - characterOrder(b.opponent),
  );

  const newestFirst = [...games].sort((a, b) => b.endedAt.localeCompare(a.endedAt));
  const summaries: ScrabbleGameSummary[] = newestFirst.map((game) => {
    let topWord: ScrabbleGameSummary['topWord'] = null;
    const earlier: string[] = [];
    for (const move of game.history) {
      const built = longestBuilt(move, earlier);
      earlier.push(...move.words);
      if (move.kind !== 'play') continue;
      const word = built ?? mainWord(move);
      if (word && (!topWord || move.score > topWord.score)) topWord = { word, score: move.score, character: move.character };
    }
    return {
      id: game.id,
      table: game.table,
      startedAt: game.startedAt,
      endedAt: game.endedAt,
      finished: game.finished,
      endedBecause: game.endedBecause,
      seats: placesOf(game.seats),
      turns: game.history.length,
      topWord,
    };
  });

  return {
    finished: games.filter((g) => g.finished).length,
    unfinished: games.filter((g) => !g.finished).length,
    since: games.length > 0 ? games.map((g) => g.startedAt).sort()[0]! : null,
    characters,
    headToHead,
    records,
    games: summaries,
  };
}
