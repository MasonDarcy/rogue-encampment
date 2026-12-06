/**
 * The Scrabble table.
 *
 * One game at a time, which is the right number for a household. The server owns
 * everything a player must not be able to see or forge: the bag and its order,
 * every rack, and whose turn it is. Clients send intents and are told what
 * happened.
 *
 * Seats are claimed by taking one of the pieces — the cat, the dog, the fox —
 * rather than by typing a name. Nobody has to invent one, nobody has to spell it
 * the same way twice, and two people cannot both be "Dad". Claiming a piece
 * returns a token, so a browser refresh returns you to your own seat and your own
 * tiles rather than handing them to whoever claims that piece next. There are no
 * passwords: the audience is a family on a home network.
 *
 * State is written to disk after every move, and a game is never cleaned up on a
 * timer. Walk away for three days and it is still there — the table keeps the
 * position until somebody resets it, which is how a board on an actual table
 * behaves. The updater restarts this service whenever the repo changes, and losing
 * a game in progress to a deploy would be a poor way to discover that.
 *
 * Reclaiming a piece mid-game returns that seat's token rather than being refused.
 * That is deliberate and it is not access control: it means a player can come back
 * on a different device, and it means somebody can pick up an abandoned hand. On a
 * home network with a family playing, both are features.
 */

import { randomUUID } from 'node:crypto';
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type {
  BoardTile,
  Placement,
  ScrabbleMove,
  ScrabbleState,
  ChatMessage,
  ScoreTick,
  TableId,
  WordEntry,
  WhiteboardView,
} from '@baseball/shared';
import {
  BOARD_SIZE,
  pieceName,
  triesFor,
  COMPLEX_CHARM_IDS,
  CHARM_COUNT_MAX,
  CHARM_COUNT_MIN,
  CHARMS_PER_GAME,
  SMITH_CHARM_IDS,
  FINISH_IDS,
  LANGUAGE_CODES,
  MAX_SEATS,
  FINISHES_PER_GAME,
  TILE_CHARMS,
  characterById,
  charactersFor,
  charmOf,
  type TileCharmId,
  type TableSettings,
  DEFAULT_SETTINGS,
  NOT_WITH_WORDSMITH,
  SETTING_LIST,
  charmToken,
  RACK_SIZE,
  checkMove,
  emptyBoard,
  freshBag,
  letterOf,
  pointsOf,
  longestBuilt,
  cleanChatText,
  CHAT_KEEP,
  rackValue,
  ABILITIES,
  abilityFor,
  abilityNote,
  abilityPack,
  abilityUses,
  ABILITY_CHARGE,
  DEATH_COIL_POINTS,
  HEX_CURSES,
  dealAbilities,
  devourBonus,
  type AbilityId,
  LETTER_VALUES,
  dealSpecialSquares,
  premiumsFor,
  type Premium,
  PARROT,
  isBotLevel,
  parrotAllowed,
  hasWhiteboard,
  type BotLevel,
} from '@baseball/shared';

import { config } from './config.js';
import { logger } from './log.js';
import type { ScrabbleArchive } from './scrabble-archive.js';
import { findMoves } from './scrabble-bot.js';
import { Whiteboard } from './whiteboard.js';

/**
 * How long the parrot waits before it plays: long enough that the move before it can be
 * seen landing, and that a keeper rolling a move back has time to press twice.
 */
const BOT_THINK_MS = 5_000;

/** How far down its list of moves, best first, each strength of computer player may pick. */
const BOT_REACH: Record<BotLevel, number> = { easy: 25, medium: 5, hard: 1 };

/** Consecutive scoreless turns that end a game, as the official rules have it. */
const SCORELESS_LIMIT = 6;

/** No poll for this long and a seat counts as present but idle. */
const AWAY_MS = 30_000;

/**
 * How long a player must be gone before others may pass their turn for them.
 *
 * Longer than AWAY_MS so there is a margin: a player who has merely closed their
 * laptop lid for a moment should not lose a turn, but a game must not be able to
 * sit permanently stuck on somebody who has gone to bed.
 */
const SKIP_AFTER_MS = 75_000;

interface Seat {
  /** Which piece was claimed. Also decides the display name. */
  character: string;
  name: string;
  token: string;
  score: number;
  rack: string[];
  connected: boolean;
  lastSeen: number;
  /** Words laid, best single move, and turns that scored nothing. */
  words: number;
  best: number;
  barren: number;
  /** The power dealt to this seat when the game started. */
  ability?: AbilityId;
  /** Their once-a-game ability is spent. From before abilities could have more than one use. */
  abilityUsed?: boolean;
  /** What Lantern showed them, until their turn ends. */
  peek?: { name: string; character: string; rack: string[] }[];
  /** How many times they have used their ability this game. */
  abilityUses?: number;
  /** A tile frozen by Blizzard, unplayable until their turn ends. */
  frozen?: string;
  /** Behind a Flame Shield: the next attack on them fizzles. */
  shielded?: boolean;
  /** They have conceded, and are out of the game: their turns are skipped. */
  conceded?: boolean;
  /** Tries at words that are not words, in a game with fines: a weed each in their garden. */
  nonWords?: number;
  /** A concession from when conceding was a vote, to this piece. Read once, as `conceded`. */
  concededTo?: string;
  /** The computer plays this seat, at this strength: the parrot. */
  bot?: BotLevel;
}

/**
 * Who keeps each table: the piece whose player gets the keeper's tools (rolling back a
 * move, passing a stuck turn). Whoever sits as the frog at the family's table, which is
 * Mason, nearly always. A table with no keeper has no tools.
 */
const ADMIN_PIECES: Partial<Record<TableId, string>> = { a: 'frog' };

/**
 * Mason's quiet handicap: the pieces whose player gets a kinder game at each table, from
 * the game after it was added. Their draws lean towards a balanced rack and the easy
 * charms (takeTiles). Their words are judged like anyone's: a mistyped word should still
 * be caught, and an appeal is there for a real one the list lacks. Nothing is said about
 * it at the table, and nothing about it is sent to the page.
 */
const HELPED_PIECES: Partial<Record<TableId, string>> = { a: 'owl' };

/** How many tiles off the top of the bag a helped draw chooses among. */
const HELPED_CHOICE = 4;

/** Charms a helped draw passes over: they want a foreign word, or a gamble taken well. */
const HARD_CHARM_KINDS = new Set(['gamble', 'curse']);

/** Words allowed on appeal, one a line, in the data directory. */
const ALLOWED_WORDS_FILE = 'scrabble-words-allowed.txt';

/** The longest word a player can suggest: one that fits across the board. */
const SUGGEST_MAX_LENGTH = 15;
/** How many suggested words one player can have waiting on the keeper at once. */
const SUGGEST_OPEN_MAX = 3;

/** How many steps (moves and powers used) back the keeper can roll a game. */
const UNDO_KEEP = 10;

/** For Fetch. Y counts as a consonant, as it does in the tile bag's own reckoning. */
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

interface Persisted {
  phase: 'lobby' | 'playing' | 'over';
  board: (BoardTile | null)[];
  bag: string[];
  seats: Seat[];
  turn: number;
  history: ScrabbleMove[];
  scoreless: number;
  /** Words tried and refused this turn, for the friends' limit (triesFor). Absent: none. */
  misses?: number;
  /** Who the last attack was aimed at, who cannot be attacked again next (WAR_PACK). */
  lastTarget?: string;
  endedBecause: string | null;
  /**
   * Which game this is, and when it began, for the record filed when it ends. Absent
   * on a game started before records were kept; it is filed all the same.
   */
  gameId?: string;
  startedAt?: string;
  /** Set once the game is on record, so ending it and then resetting does not file it twice. */
  archived?: boolean;
  /** When each charmed tile reached the rack it is on, by the move count then. For Hot potato. */
  drawn?: Record<string, { holder: string; afterTurn: number }>;
  /** This game's special squares, by board index. Absent on a game started before they existed. */
  specials?: Record<string, Premium>;
  /** What this table's games are played with (TableSettings). Absent: everything on. */
  settings?: TableSettings;
  /** This game is scored by the kind of word (wordsmith.ts). Fixed when it starts. */
  mode?: 'wordsmith';
  /** Trying a non-word costs a point in this game (TableSettings.fines). Fixed when it starts. */
  fines?: boolean;
  /** Dealt with the game, for the Warcraft map (ScrabbleView.seed). Absent on older games. */
  seed?: number;
  /** What has been said at this table, kept to the last CHAT_KEEP. Cleared with the table. */
  chat?: ChatMessage[];
  /** This game deals kindly to HELPED_PIECES (see takeTiles). Set when a game starts. */
  helped?: boolean;
}

/** How many times a seat has used its power (older games kept only a flag). */
function usesOf(seat: Seat): number {
  return seat.abilityUses ?? (seat.abilityUsed ? 1 : 0);
}

/**
 * What the keeper's rollback steps back through: every move, and every power used. A
 * power is used before the move that follows it, in the same turn; were it not a step of
 * its own, the game saved before that move would already have the power spent.
 */
function stepsOf(state: Persisted): number {
  return state.history.length + state.seats.reduce((n, s) => n + usesOf(s), 0);
}

/**
 * Wikimedia asks for a real user agent and returns 429s to clients without one.
 * Naming the project is the polite half of the bargain for a free service.
 */
/*
 * Shared across every table: the same words, the same etymologies, loaded once.
 */
let sharedWords: Set<string> | null = null;
/** How many listed words have each set of letters, keyed by the letters sorted. For Jumble. */
let sharedAnagrams: Map<string, number> | null = null;
/**
 * The other languages, by their two-letter code.
 *
 * Loaded eagerly rather than on demand, which is the one thing worth explaining:
 * scoring a move is synchronous, and a rule that has to wait for a file cannot be part
 * of it. A megabyte and a half at startup is the price of the polyglot tiles being
 * ordinary tiles rather than a special case.
 */
const sharedLanguages = new Map<string, Set<string>>();
let sharedParts: Map<string, string> | null = null;
/** How common each word is, Zipf times ten, for Wordsmith scoring (data/scrabble-zipf.txt). */
let sharedZipf: Map<string, number> | null = null;
const sharedDefinitions = new Map<string, WordEntry>();

const WIKI_AGENT = 'cottage-scrabble/1.0 (a family game on a Raspberry Pi)';

/**
 * Wiki and HTML leftovers, out.
 *
 * The tags are the part this missed. Wiktionary's definitions come back as *markup* —
 * every cross-reference is an anchor, every label a span — and this only decoded
 * entities and squeezed whitespace, so the panel showed a paragraph of raw HTML where
 * a definition should have been. Tags go first, and each becomes a space rather than
 * nothing so that "flax</a>, <a>hemp" does not weld into one word.
 */
export function stripMarkup(text: string): string {
  return text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Close the gaps that stripping tags leaves behind.
 *
 * Every tag becomes a space, so words never run together — but that also puts a space
 * before every comma and inside every bracket: "granit ( “granite” ) , from". This
 * pulls the punctuation back where it belongs.
 */
/**
 * Whether a piece of prose is Wiktionary telling us about itself rather than the word.
 *
 * A page whose templates fail renders its own error text — "Lua error in
 * Module:etymology/templates at line 71" — and it arrives looking exactly like content.
 * Better to show no origin than to show somebody a stack trace and call it etymology.
 */
export function isBrokenProse(text: string): boolean {
  return /Lua error|Module:|Expression error|Template:|script error/i.test(text);
}

export function tidyProse(text: string): string {
  return text
    .replace(/\s+([,.;:!?)”’])/g, '$1')
    .replace(/([(“‘])\s+/g, '$1')
    .replace(/\s{2,}/g, ' ')
    // The edit link lives inside the heading and survives being cut from it.
    .replace(/^\s*\[\s*edit\s*\]\s*/i, '')
    .trim();
}

/** `notWords`: a play refused only for spelling things that are not words. */
export type ScrabbleError = { error: string; status: number; notWords?: string[] };
const fail = (error: string, status = 400): ScrabbleError => ({ error, status });
export const isError = (v: unknown): v is ScrabbleError =>
  typeof v === 'object' && v !== null && 'error' in v && 'status' in v;

/**
 * One of these per table.
 *
 * The word list, the part-of-speech table and the definition cache are deliberately
 * *not* per table: they are the same 172,000 words either way, and two
 * copies would be a few tens of megabytes on a machine that has a few hundred. They
 * load once, on whichever table starts first, and both tables share them.
 */
export class ScrabbleService {
  /**
   * Which table this is. The first keeps the original save file, so the game that was
   * in progress when a second table arrived is still in progress afterwards.
   */
  constructor(
    private readonly table: TableId = 'a',
    /** Where ended games are filed. Shared by every table; absent, nothing is recorded. */
    private readonly archive: ScrabbleArchive | null = null,
    /** Campfire: each game keeps its own save file. */
    private readonly saveFile: string | null = null,
  ) {
    this.whiteboard = hasWhiteboard(table) ? new Whiteboard(table) : null;
  }

  /** The board under the chat, at a table that has one. Its own file: see whiteboard.ts. */
  readonly whiteboard: Whiteboard | null;

  private state: Persisted = ScrabbleService.blank();
  /**
   * The game as it stood before each of the last few moves, newest last, as saved JSON:
   * what the keeper's rollback restores. Taken where the game is saved (persist), so
   * every kind of move is covered without each one remembering to; kept in a file beside
   * the game's own so a restart does not lose them. Emptied when a table goes back to
   * the lobby.
   */
  private undo: string[] = [];
  /**
   * The game as last saved, and how many steps it had (stepsOf), for telling when a move
   * was made or a power used.
   */
  private lastSaved: string | null = null;
  private lastSteps = 0;
  private get undoFile(): string {
    return this.file.replace(/\.json$/, '') + '-undo.json';
  }
  private get words(): Set<string> | null {
    return sharedWords;
  }
  /**
   * Part of speech per word: some of `n`, `v`, `a`, `r`.
   *
   * Thirty thousand entries, read once. Absent words are absent on purpose — see the
   * charms that use it, which score nothing rather than guessing.
   */
  private get parts(): Map<string, string> | null {
    return sharedParts;
  }
  /** Definitions already looked up, by upper-case word. */
  private get definitions(): Map<string, WordEntry> {
    return sharedDefinitions;
  }
  /** Serialises writes so two quick moves cannot interleave a half-written file. */
  private writeChain: Promise<void> = Promise.resolve();

  private static blank(): Persisted {
    return {
      phase: 'lobby',
      board: emptyBoard(),
      bag: [],
      seats: [],
      turn: -1,
      history: [],
      scoreless: 0,
      endedBecause: null,
    };
  }

  private get file(): string {
    if (this.saveFile) return this.saveFile;
    return join(config.dataDir, this.table === 'a' ? 'scrabble.json' : `scrabble-${this.table}.json`);
  }

  /**
   * Load the dictionary and any game in progress.
   *
   * The word list is read synchronously and once: 172,000 words is a 1.7MB file
   * and a Set of them is a few megabytes, which is a fine trade against doing a
   * file lookup on every word of every move. See data/README.md for what is in it.
   */
  async start(): Promise<void> {
    await this.whiteboard?.start();
    const wordFile = join(config.scrabble.wordListDir, 'scrabble-words.txt');
    if (sharedWords) {
      // Another table already paid for this.
    } else if (existsSync(wordFile)) {
      try {
        const raw = readFileSync(wordFile, 'utf8');
        sharedWords = new Set(
          raw.split('\n').map((w) => w.trim().toUpperCase()).filter(Boolean),
        );
        logger.info(`scrabble: ${sharedWords.size} words loaded`);
        /*
         * And the words allowed on appeal, which live with the games rather than with the
         * word list: the deployed checkout's list belongs to git, and a deploy would undo
         * anything written to it.
         */
        const allowedFile = join(config.dataDir, ALLOWED_WORDS_FILE);
        if (existsSync(allowedFile)) {
          const allowed = readFileSync(allowedFile, 'utf8').split('\n').map((w) => w.trim().toUpperCase()).filter(Boolean);
          for (const w of allowed) sharedWords.add(w);
          logger.info(`scrabble: ${allowed.length} words allowed on appeal`);
        }
        // Built once with the list, so Jumble's question is a lookup rather than a search.
        const anagrams = new Map<string, number>();
        for (const w of sharedWords) {
          const key = [...w].sort().join('');
          anagrams.set(key, (anagrams.get(key) ?? 0) + 1);
        }
        sharedAnagrams = anagrams;
      } catch (err) {
        logger.warn('scrabble: word list unreadable; playing without one', err);
      }
    } else {
      logger.warn(`scrabble: no word list at ${wordFile}; playing without one`);
    }

    /*
     * The part-of-speech table, for the charms that ask for a noun or a verb.
     *
     * Read the same way as the word list and for the same reason: scoring a move must
     * never wait on a network call, and the answer must be the same every time it is
     * asked. Missing file is not an error — those charms simply score nothing, which
     * is exactly what they do for a word the table has never heard of.
     */
    /*
     * How common each word is, for Wordsmith scoring. Read up front like the rest, and
     * optional: without it every word counts as one nobody has seen, which is generous
     * rather than broken.
     */
    const zipfFile = join(config.scrabble.wordListDir, 'scrabble-zipf.txt');
    if (!sharedZipf && existsSync(zipfFile)) {
      try {
        const table = new Map<string, number>();
        for (const line of readFileSync(zipfFile, 'utf8').split('\n')) {
          if (!line || line.startsWith('#')) continue;
          const [word, tenths] = line.trim().split(' ');
          if (word && tenths) table.set(word, Number(tenths));
        }
        sharedZipf = table;
        logger.info(`scrabble: ${table.size} words with a frequency, for Wordsmith`);
      } catch (err) {
        logger.warn('scrabble: word frequencies unreadable; Wordsmith counts every word as rare', err);
      }
    }

    const posFile = join(config.scrabble.wordListDir, 'scrabble-pos.txt');
    if (sharedParts) {
      // Ditto.
    } else if (existsSync(posFile)) {
      try {
        const raw = readFileSync(posFile, 'utf8');
        const table = new Map<string, string>();
        for (const line of raw.split('\n')) {
          if (!line || line.startsWith('#')) continue;
          const [word, flags] = line.trim().split(' ');
          if (word && flags) table.set(word.toUpperCase(), flags);
        }
        /*
         * The Moby list beside it (data/scrabble-pos-moby.txt): WordNet alone knows a
         * sixth of the playable words, the two together half, and most of the short ones.
         * A word gets every tag either list gives it.
         */
        const mobyFile = join(config.scrabble.wordListDir, 'scrabble-pos-moby.txt');
        let fromMoby = 0;
        if (existsSync(mobyFile)) {
          for (const line of readFileSync(mobyFile, 'utf8').split('\n')) {
            if (!line || line.startsWith('#')) continue;
            const [word, flags] = line.trim().split(' ');
            if (!word || !flags) continue;
            const key = word.toUpperCase();
            const had = table.get(key) ?? '';
            table.set(key, [...new Set([...had, ...flags])].sort().join(''));
            fromMoby += 1;
          }
        }
        logger.info(`scrabble: ${fromMoby} words from the Moby part-of-speech list`);
        /*
         * Corrections on top, settled at the table: see data/scrabble-pos-extra.txt.
         * The file is optional and its lines replace a word's tags outright.
         */
        const extraFile = join(config.scrabble.wordListDir, 'scrabble-pos-extra.txt');
        let corrections = 0;
        if (existsSync(extraFile)) {
          for (const line of readFileSync(extraFile, 'utf8').split('\n')) {
            if (!line || line.startsWith('#')) continue;
            const [word, flags] = line.trim().split(' ');
            if (word && flags) {
              table.set(word.toUpperCase(), flags);
              corrections += 1;
            }
          }
        }
        sharedParts = table;
        logger.info(`scrabble: ${table.size} words with a part of speech, ${corrections} corrected by hand`);
      } catch (err) {
        logger.warn('scrabble: part-of-speech table unreadable', err);
      }
    } else {
      logger.warn(`scrabble: no part-of-speech table at ${posFile}`);
    }

    /*
     * The languages the polyglot tiles allow. Missing files are not an error: those
     * tiles then widen nothing, and a move is judged in English, which is the safe way
     * to be wrong.
     */
    if (sharedLanguages.size === 0) {
      for (const code of LANGUAGE_CODES) {
        const path = join(config.scrabble.wordListDir, `words-${code}.txt`);
        if (!existsSync(path)) {
          logger.warn(`scrabble: no ${code} word list at ${path}`);
          continue;
        }
        try {
          const raw = readFileSync(path, 'utf8');
          const set = new Set(
            raw
              .split('\n')
              .map((w) => w.trim().toUpperCase())
              .filter((w) => w && !w.startsWith('#')),
          );
          sharedLanguages.set(code, set);
          logger.info(`scrabble: ${set.size} ${code} words`);
        } catch (err) {
          logger.warn(`scrabble: ${code} word list unreadable`, err);
        }
      }
    }

    try {
      const raw = await readFile(this.file, 'utf8');
      const parsed = JSON.parse(raw) as Persisted;
      // Trust it only as far as its shape: a truncated or hand-edited file should
      // give an empty table, not a crash on the first request.
      const shapeOk =
        Array.isArray(parsed.board) &&
        parsed.board.length === BOARD_SIZE ** 2 &&
        // Saved before seats carried a piece: there is no way to know which
        // player was which, so an empty table beats a table of nameless seats.
        (parsed.seats ?? []).every((s) => typeof s.character === 'string');
      if (shapeOk) {
        this.state = parsed;
        logger.info(
          `scrabble: table ${this.table} resumed ${parsed.phase} with ${parsed.seats.length} seat(s)`,
        );
        /*
         * A game that ended while nothing was keeping records (before they existed, or
         * with the record unwritable) is filed now, dated by its last move rather than
         * by this restart. The flag it gets is saved, so the next restart leaves it be.
         */
        if (parsed.phase === 'over' && !parsed.archived) {
          this.fileGame(parsed.history[parsed.history.length - 1]?.at);
          if (this.state.archived) this.persist();
        }
        this.lastSaved = JSON.stringify(this.state);
        this.lastSteps = stepsOf(this.state);
        try {
          const undo: unknown = JSON.parse(await readFile(this.undoFile, 'utf8'));
          if (Array.isArray(undo)) this.undo = undo.filter((u): u is string => typeof u === 'string').slice(-UNDO_KEEP);
        } catch {
          // None kept yet. Normal.
        }
        /*
         * Conceding was a vote, for a day: a seat saved holding one has conceded. Its
         * tiles go back in the bag as a concession's now do, and if it is on turn the
         * game moves on to somebody still playing.
         */
        if (parsed.phase === 'playing' && this.state.seats.some((s) => s.concededTo)) {
          for (const seat of this.state.seats) {
            if (!seat.concededTo) continue;
            delete seat.concededTo;
            seat.conceded = true;
            this.state.bag = shuffle([...this.state.bag, ...seat.rack]);
            seat.rack = [];
          }
          if (this.state.seats[this.state.turn]?.conceded) this.advance();
          this.persist();
        }
      }
    } catch {
      // No saved game. Normal.
    }
  }

  private persist(): void {
    const snapshot = JSON.stringify(this.state);
    const steps = stepsOf(this.state);
    if (this.state.phase === 'lobby') {
      if (this.undo.length > 0) {
        this.undo = [];
        this.saveUndo();
      }
    } else if (this.lastSaved && steps > this.lastSteps) {
      // A move was made or a power used since the last save: what was saved then is the
      // game before it.
      this.undo.push(this.lastSaved);
      if (this.undo.length > UNDO_KEEP) this.undo.splice(0, this.undo.length - UNDO_KEEP);
      this.saveUndo();
    }
    this.lastSaved = snapshot;
    this.lastSteps = steps;
    this.writeChain = this.writeChain
      .then(() => writeFile(this.file, snapshot, 'utf8'))
      .catch((err) => logger.warn('scrabble: could not save', err));
  }

  private lookup = (word: string): boolean =>
    this.words ? this.words.has(word.toUpperCase()) : true;

  /** Whether this seat is getting the kinder game. */
  private helps(seat: Seat): boolean {
    return this.state.helped === true && HELPED_PIECES[this.table] === seat.character;
  }

  /**
   * Take `n` tiles from the bag for this seat. Off the top for everybody, except a helped
   * seat, which for each tile looks at the top few and takes the one that does its rack
   * most good: vowels when it is short of them, consonants when it has plenty, the
   * everyday letters, a U before a Q, no pile of one letter, the blanks, and the charms
   * that only pay, never the gambles or curses. The bag is shuffled, so the top few are
   * as random as any; the lean is in the choosing.
   */
  private takeTiles(seat: Seat, n: number, rack: readonly string[] = seat.rack): string[] {
    if (!this.helps(seat)) return this.state.bag.splice(0, n);
    const held = [...rack];
    const out: string[] = [];
    const vowel = (t: string) => 'AEIOU'.includes(letterOf(t));
    const worth = (t: string): number => {
      const letter = letterOf(t);
      if (letter === '?') return 6;
      const vowels = held.filter(vowel).length;
      const consonants = held.filter((h) => !vowel(h) && letterOf(h) !== '?').length;
      let w = 0;
      if (vowel(t)) w += vowels < 2 ? 3 : vowels >= 3 ? -3 : 0.5;
      else w += consonants < 3 ? 2 : consonants >= 5 ? -3 : 0.5;
      if ('ESARTLNIOD'.includes(letter)) w += 1.5;
      if (letter === 'Q') w += held.some((h) => letterOf(h) === 'U') ? -1 : -5;
      if ('JXZK'.includes(letter)) w -= 0.5;
      w -= 1.5 * held.filter((h) => letterOf(h) === letter).length;
      const charm = charmOf(t);
      if (charm) {
        const info = TILE_CHARMS[charm];
        w += HARD_CHARM_KINDS.has(info.kind) || info.speaks ? -4 : 3;
      }
      return w;
    };
    for (let k = 0; k < n && this.state.bag.length > 0; k += 1) {
      const look = Math.min(HELPED_CHOICE, this.state.bag.length);
      let best = 0;
      for (let i = 1; i < look; i += 1) if (worth(this.state.bag[i]!) > worth(this.state.bag[best]!)) best = i;
      const [t] = this.state.bag.splice(best, 1);
      held.push(t!);
      out.push(t!);
    }
    return out;
  }

  /**
   * Which language a played word belongs to, if not English.
   *
   * Only ever a language the move actually carried a tile for — a word that happens to
   * exist in Dutch is not a Dutch word unless somebody played it as one. The charms
   * that fired are recorded on the move, so this asks them rather than guessing from
   * the spelling.
   */
  private languageOf(word: string, move: ScrabbleMove): string | null {
    if (this.words?.has(word.toUpperCase())) return null;
    for (const charm of move.charms ?? []) {
      const code = TILE_CHARMS[charm as keyof typeof TILE_CHARMS]?.speaks;
      if (code && this.speaks(code, word)) return code;
    }
    return null;
  }

  /** Whether another language has this word. */
  private speaks = (language: string, word: string): boolean =>
    sharedLanguages.get(language)?.has(word.toUpperCase()) ?? false;

  /**
   * What a word can be used as, or null when the table has never heard of it.
   *
   * An inflected word also counts as whatever its base word is. The list gives each
   * form its own entry and does not join them up: FRINGE is a noun and a verb, while
   * FRINGED is only an adjective, so Janus fined a player for a word that is plainly
   * both an adjective and a verb. Folding the base in fixes the whole family of
   * -s, -ed and -ing words rather than that one case.
   *
   * Only the base's own tags are added, and only when the list actually has the base,
   * so nothing is invented: a word the list has never heard of is still unknown, and
   * the grammar charms still score nothing on it.
   */
  private partsOf = (word: string): string | null => {
    const table = this.parts;
    if (!table) return null;
    const upper = word.toUpperCase();
    const own = table.get(upper) ?? null;
    const bases = new Set<string>();
    const add = (base: string) => {
      if (base.length >= 3 && base !== upper) bases.add(base);
    };
    if (upper.endsWith('IES')) add(`${upper.slice(0, -3)}Y`);
    if (upper.endsWith('ES')) add(upper.slice(0, -2));
    if (upper.endsWith('S')) add(upper.slice(0, -1));
    if (upper.endsWith('ED')) {
      add(upper.slice(0, -1)); // FRINGED -> FRINGE
      add(upper.slice(0, -2)); // WALKED -> WALK
      add(upper.slice(0, -3)); // STOPPED -> STOP
      if (upper.endsWith('IED')) add(`${upper.slice(0, -3)}Y`);
    }
    if (upper.endsWith('ING')) {
      add(upper.slice(0, -3)); // WALKING -> WALK
      add(`${upper.slice(0, -3)}E`); // MAKING -> MAKE
      add(upper.slice(0, -4)); // RUNNING -> RUN
    }
    const letters = new Set(own ?? '');
    let known = own !== null;
    for (const base of bases) {
      const parts = table.get(base);
      if (!parts) continue;
      known = true;
      for (const letter of parts) letters.add(letter);
    }
    if (known) return [...letters].sort().join('');

    /*
     * Last, the words the list has simply never heard of, which is two thirds of what
     * is playable: a grammar charm scores nothing on those, which is right when nothing
     * can be said and a waste when something can. Six endings are plain enough to work
     * out from a word the list does know, and each only ever speaks where the list is
     * silent, so none of them can contradict it.
     *
     * Each was counted over the whole list before it was let in, and the ones that were
     * right only sometimes were left out: -ly from a noun looks like an adjective rule
     * until BARFLY turns up, and -er is a comparative as often as it is a person.
     */
    const has = (w: string, part: string): boolean => (table.get(w) ?? '').includes(part);
    const trim = (n: number, tail = ''): string => `${upper.slice(0, -n)}${tail}`;
    const derive: [boolean, string][] = [
      // BRAVELY, from an adjective
      [
        upper.endsWith('LY') &&
          upper.length >= 6 &&
          // BRAVELY from BRAVE, SIMPLY from SIMPLE, HAPPILY from HAPPY. Only ever the
          // ending itself: letting it cut three and add an E turned BARFLY into BARE.
          (has(trim(2), 'a') || has(trim(1, 'E'), 'a') || has(trim(2, 'E'), 'a') || has(trim(3, 'Y'), 'a')),
        'r',
      ],
      // BAKER, the one who does it
      [upper.endsWith('ER') && upper.length >= 5 && (has(trim(2), 'v') || has(trim(1), 'v') || has(trim(3), 'v')), 'n'],
      // TARTNESS, the state of being it
      [upper.endsWith('NESS') && upper.length >= 7 && (has(trim(4), 'a') || has(trim(4, 'Y'), 'a')), 'n'],
      // TIDELESS, without the thing
      [upper.endsWith('LESS') && upper.length >= 7 && has(trim(4), 'n'), 'a'],
      // SINKABLE, able to be done
      [(upper.endsWith('ABLE') || upper.endsWith('IBLE')) && upper.length >= 7 && (has(trim(4), 'v') || has(trim(4, 'E'), 'v')), 'a'],
      // BALDISH, a bit like it
      [upper.endsWith('ISH') && upper.length >= 7 && has(trim(3), 'a'), 'a'],
    ];
    const derived = derive.filter(([hit]) => hit).map(([, part]) => part);
    return derived.length > 0 ? [...new Set(derived)].sort().join('') : null;
  };

  /** Whether another listed word has exactly these letters. */
  private hasAnagram = (word: string): boolean =>
    (sharedAnagrams?.get([...word.toUpperCase()].sort().join('')) ?? 0) > 1;

  private seatOf(token: string | undefined): Seat | null {
    if (!token) return null;
    return this.state.seats.find((s) => s.token === token) ?? null;
  }

  /** Public view, plus the caller's own rack when they hold a seat. */
  view(token?: string): ScrabbleState {
    this.ensureAbilities();
    const me = this.seatOf(token);
    if (me) me.lastSeen = Date.now();

    /*
     * Nobody in a seat is watching, and watchers see everything. It is the same
     * information anybody standing behind the table has, and a game with no visible
     * racks is a much duller thing to have on in the corner.
     *
     * Worth being plain about the cost: a player who opens a second window without
     * their token becomes a spectator and can see the other racks. This is a game
     * between two people in one house; the alternative is a login, which is a worse
     * trade for them.
     */
    const watching = me === null;

    return {
      phase: this.state.phase,
      board: this.state.board,
      seats: this.state.seats.map((s) => ({
        character: s.character,
        name: s.name,
        score: s.score,
        tiles: s.rack.length,
        ...(watching ? { rack: [...s.rack] } : {}),
        connected: Date.now() - s.lastSeen < AWAY_MS,
        words: s.words ?? 0,
        best: s.best ?? 0,
        barren: s.barren ?? 0,
        ...(s.ability ? { ability: s.ability } : {}),
        ...(s.ability && this.usesLeft(s) === 0 ? { abilityUsed: true } : {}),
        ...(s.ability ? { abilityLeft: this.usesLeft(s) } : {}),
        ...(s.ability ? { abilityCharge: { letters: this.lettersLaid(s) % ABILITY_CHARGE, need: ABILITY_CHARGE } } : {}),
        ...(s.shielded ? { shielded: true } : {}),
        ...(s.conceded ? { conceded: true } : {}),
        ...(s.nonWords ? { nonWords: s.nonWords } : {}),
        ...(s.bot ? { bot: s.bot } : {}),
      })),
      turn: this.state.turn,
      tilesInBag: this.state.bag.length,
      // The log is a panel now rather than three lines, so it gets more scrollback.
      history: this.state.history.slice(-40),
      scores: this.scoreSeries(),
      endedBecause: this.state.endedBecause,
      you: me
        ? {
            name: me.name,
            character: me.character,
            rack: [...me.rack],
            seat: this.state.seats.indexOf(me),
            ...this.dumping(me.character),
            heldTurns: this.heldTurns(me),
            ...(ADMIN_PIECES[this.table] === me.character ? { admin: { undo: this.undo.length } } : {}),
            ...((): { toJudge?: string[] } => {
              const open = (this.state.chat ?? []).filter((m) => m.appeal?.state === 'open' && this.judges(me, m));
              return open.length > 0 ? { toJudge: open.map((m) => m.id) } : {};
            })(),
            ...(me.ability ? { ability: me.ability } : {}),
            ...(me.peek ? { peek: me.peek } : {}),
            ...(me.frozen ? { frozen: me.frozen } : {}),
          }
        : null,
      ...(this.state.lastTarget ? { lastTarget: this.state.lastTarget } : {}),
      dictionaryLoaded: this.words !== null,
      spectating: watching,
      chat: this.state.chat ?? [],
      ...(this.whiteboard ? { whiteboardRev: this.whiteboard.revision } : {}),
      ...(this.state.specials ? { specials: this.state.specials } : {}),
      settings: this.settings(),
      ...(this.state.mode ? { mode: this.state.mode } : {}),
      ...(this.state.seed !== undefined ? { seed: this.state.seed } : {}),
      ...(triesFor(this.table) !== null && this.state.phase === 'playing'
        ? { triesLeft: triesFor(this.table)! - (this.state.misses ?? 0) }
        : {}),
    };
  }

  /**
   * This player's two-letter plays: how many, and what they earned.
   *
   * The same measure the Reckoning scores against, taken from the same history, so
   * what the rack promises and what the board pays cannot drift apart. The points
   * are what the charm takes back, so a player can see the bill before they play the
   * tile rather than after. Clamped per play for the same reason the charm clamps:
   * a turn that scored nothing left nothing to take back.
   */
  private dumping(character: string): { shortPlays: number; shortPoints: number } {
    const short = this.state.history.filter(
      (m) =>
        m.character === character &&
        m.kind === 'play' &&
        Math.max(0, ...m.words.map((w) => w.length)) <= 2,
    );
    return {
      shortPlays: short.length,
      shortPoints: short.reduce((sum, m) => sum + Math.max(0, m.score), 0),
    };
  }

  /**
   * Every turn's running total, rebuilt from the moves.
   *
   * Derived on each view rather than kept as a second log. It is O(a few dozen) and it
   * cannot fall out of step with the history, which a parallel array appended at four
   * call sites certainly would — the fourth is the skip that fires on a player who has
   * gone to bed, and that is exactly the one somebody would miss.
   *
   * Deliberately not truncated the way `history` is. The graph needs the whole game or
   * its totals are wrong, and the whole game is a few dozen small objects.
   */
  private scoreSeries(): ScoreTick[] {
    const running = new Map<string, number>();
    for (const seat of this.state.seats) running.set(seat.character, 0);

    const out: ScoreTick[] = [];
    // A turn runs from the move before it, and the first from the start of the game.
    let previousAt: string | null = this.state.startedAt ?? null;
    const earlierWords: string[] = [];
    this.state.history.forEach((move, i) => {
      const seconds =
        previousAt && !move.skipped
          ? Math.max(0, Math.round((Date.parse(move.at) - Date.parse(previousAt)) / 1000))
          : undefined;
      previousAt = move.at;
      const built = move.kind === 'play' ? longestBuilt(move, earlierWords) : undefined;
      earlierWords.push(...move.words);
      // A move by a piece nobody is sitting on cannot happen inside one game — a reset
      // clears the history along with the seats — but there is no colour to draw it in.
      if (!running.has(move.character)) return;
      const total = (running.get(move.character) ?? 0) + move.score;
      running.set(move.character, total);
      const longest = [...move.words].sort((a, b) => b.length - a.length)[0];

      /*
       * What sort of word it was, for the gardens. Worked out here rather than in the
       * browser because the part-of-speech table is a third of a megabyte and the
       * language lists are five times that; the answer is two short strings.
       */
      const parts = longest ? this.partsOf(longest) : null;
      const lang = longest ? this.languageOf(longest, move) : null;

      out.push({
        turn: i + 1,
        character: move.character,
        gained: move.score,
        total,
        kind: move.kind,
        ...(longest ? { word: longest } : {}),
        ...(parts ? { parts } : {}),
        ...(lang ? { lang } : {}),
        // For the stat cycle: when, how long, where the points came from, and which tiles.
        at: move.at,
        ...(seconds !== undefined ? { seconds } : {}),
        ...(move.detail ? { points: pointsOf(move.detail) } : {}),
        ...(move.detail && move.detail.flats.length > 0 ? { flats: move.detail.flats } : {}),
        ...(move.placed ? { tiles: move.placed } : {}),
        ...(built !== undefined ? { built } : {}),
        ...(move.kind === 'ability' ? { note: abilityNote(move, (c) => this.nameOf(c)) } : {}),
      });
    });

    /*
     * The end-of-game reckoning, which adjusts scores without playing a turn. Taken as
     * whatever is left over between the moves and the scoreboard rather than
     * recomputed here, so this stays right if the rule for it ever changes.
     */
    if (this.state.phase === 'over') {
      const at = this.state.history.length + 1;
      for (const seat of this.state.seats) {
        const drift = seat.score - (running.get(seat.character) ?? 0);
        if (drift !== 0) {
          out.push({
            turn: at,
            character: seat.character,
            gained: drift,
            total: seat.score,
            kind: 'adjust',
          });
        }
      }
    }

    return out;
  }

  /**
   * Take a seat.
   *
   * Only before the game starts — joining halfway through would mean either
   * dealing from a depleted bag or rewriting the turn order mid-game, and both
   * are worse than being told to wait for the next one.
   */
  join(characterId: string): { token: string } | ScrabbleError {
    const piece = characterById(characterId);
    // Each table has its own roster, and asking for the other one's piece by hand
    // (the id travels in the request) must not seat an animal among the Horde.
    if (!piece || !charactersFor(this.table).some((c) => c.id === piece.id)) {
      return fail('No such piece.');
    }

    if (this.state.phase !== 'lobby') {
      const existing = this.state.seats.find((s) => s.character === piece.id);
      // Returning to your own seat after a refresh is not joining.
      if (existing) {
        existing.lastSeen = Date.now();
        return { token: existing.token };
      }
      return fail('That game has already started. Reset it to start a new one.', 409);
    }

    if (this.state.seats.some((s) => s.character === piece.id)) {
      return fail(`${pieceName(piece.id, piece.label, true)} is already taken.`, 409);
    }
    if (this.state.seats.length >= MAX_SEATS) return fail('The table is full.', 409);

    const seat: Seat = {
      character: piece.id,
      name: piece.label,
      token: randomUUID(),
      score: 0,
      rack: [],
      connected: true,
      lastSeen: Date.now(),
      words: 0,
      best: 0,
      barren: 0,
    };
    this.state.seats.push(seat);
    this.persist();
    logger.info(`scrabble: ${piece.label} took a seat (${this.state.seats.length})`);
    return { token: seat.token };
  }

  /** Give up a seat. Only in the lobby; mid-game a player's tiles stay put. */
  leave(token: string): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('You are not seated.', 403);
    if (this.state.phase !== 'lobby') {
      return fail('You cannot leave a game in progress. Reset it instead.');
    }
    this.state.seats = this.state.seats.filter((s) => s !== me);
    this.persist();
    return this.view();
  }

  start_(token: string): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    if (this.state.phase !== 'lobby') return fail('The game is already going.');
    if (this.state.seats.length < 2) return fail('You need at least two players.');

    const settings = this.settings();
    // A Wordsmith game has no powers or shiny tiles: their points are sized for letters.
    if (settings.wordsmith) {
      for (const key of NOT_WITH_WORDSMITH) settings[key] = false;
      this.state.mode = 'wordsmith';
    } else {
      delete this.state.mode;
    }
    if (settings.fines) this.state.fines = true;
    else delete this.state.fines;
    this.state.bag = shuffle(freshBag());
    if (HELPED_PIECES[this.table]) this.state.helped = true;
    else delete this.state.helped;
    if (settings.specials) this.state.specials = dealSpecialSquares();
    else delete this.state.specials;
    this.state.seed = Math.floor(Math.random() * 2 ** 31);
    // A power each, out of the pack, no two the same (see ABILITIES in the shared module).
    // With powers off, nobody is dealt one, and there is nothing to charge.
    const dealt = settings.powers
      ? dealAbilities(this.state.seats.length, Math.random, abilityPack(this.table))
      : [];
    delete this.state.lastTarget;
    for (const seat of this.state.seats) {
      delete seat.frozen;
      delete seat.shielded;
      delete seat.conceded;
      delete seat.concededTo;
      delete seat.nonWords;
    }
    this.state.seats.forEach((seat, i) => {
      if (dealt[i]) seat.ability = dealt[i];
      else delete seat.ability;
      seat.abilityUses = 0;
      delete seat.abilityUsed;
    });
    /*
     * CHARMED TILES: as many tiles as the keeper chose are stamped with a
     * charm — random letters, stamped before the deal so an opening rack can hold
     * one. They travel as tokens (see the shared module), so exchanging one puts it
     * back in circulation still shiny. Nothing announces where they went; finding
     * one on your rack is the moment.
     *
     * They are all *different* charms, drawn without replacement rather than rolled
     * one at a time. Rolling independently is the obvious way and it is worse: a
     * game where three tiles are all Cursed becomes perfectly likely, and that is
     * not a fun game, it is a broken one. Drawing without replacement guarantees a
     * spread, and never more than one of each curse. Only when there are more tiles
     * than charms, as a Wordsmith game's seven soon are, does the list go round again.
     */
    {
      const stampable = this.state.bag
        .map((t, i) => ({ t, i }))
        .filter(({ t }) => /^[A-Z]$/.test(t));

      // Fisher-Yates over a copy, so the source list is never disturbed.
      const effects = [...(this.state.mode === 'wordsmith' ? SMITH_CHARM_IDS : COMPLEX_CHARM_IDS)];
      for (let i = effects.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [effects[i], effects[j]] = [effects[j]!, effects[i]!];
      }

      const wanted = settings.charms ? settings.charmCount : 0;
      for (let n = 0; n < wanted && stampable.length > 0; n += 1) {
        const pick = stampable.splice(Math.floor(Math.random() * stampable.length), 1)[0]!;
        const effect = effects[n % effects.length]!;
        this.state.bag[pick.i] = charmToken(pick.t, effect);
        logger.info(`scrabble: a ${TILE_CHARMS[effect].name.toLowerCase()} ${pick.t} is in the bag`);
      }

      /*
       * And then the finishes, which are a different sort of thing: no rules, a point
       * or two, and drawn *with* repeats because two pearls in a bag is not a problem
       * the way two Cursed tiles would be. Weighted so the good ones stay uncommon —
       * a bag of nothing but Auroras would make the plain tiles feel broken.
       *
       * They only land on tiles nobody has stamped yet, so a charm is never
       * overwritten: a tile carries one thing or the other, which keeps both the
       * scoring and the drawing of it down to a single path.
       */
      const byWorth = (want: number) =>
        FINISH_IDS.filter((id) => (TILE_CHARMS[id].worth ?? 0) === want);
      const common = byWorth(1);
      const uncommon = byWorth(2);
      const rare = byWorth(3);

      for (let n = 0; settings.finishes && n < FINISHES_PER_GAME && stampable.length > 0; n += 1) {
        const roll = Math.random();
        const pool = roll < 0.5 ? common : roll < 0.84 ? uncommon : rare;
        if (pool.length === 0) continue;
        const pick = stampable.splice(Math.floor(Math.random() * stampable.length), 1)[0]!;
        const finish = pool[Math.floor(Math.random() * pool.length)]!;
        this.state.bag[pick.i] = charmToken(pick.t, finish);
      }
      logger.info(
        `scrabble: and ${Math.min(FINISHES_PER_GAME, stampable.length + FINISHES_PER_GAME)} finished tiles`,
      );
    }
    this.state.board = emptyBoard();
    this.state.history = [];
    this.state.scoreless = 0;
    this.state.endedBecause = null;
    this.state.gameId = randomUUID();
    this.state.startedAt = new Date().toISOString();
    this.state.archived = false;
    this.state.drawn = {};
    for (const seat of this.state.seats) {
      seat.score = 0;
      seat.words = 0;
      seat.best = 0;
      seat.barren = 0;
      seat.rack = this.takeTiles(seat, RACK_SIZE, []);
      this.noteDraws(seat, seat.rack);
    }
    // Random first player rather than whoever pressed the button.
    this.state.turn = Math.floor(Math.random() * this.state.seats.length);
    this.state.phase = 'playing';
    this.persist();
    logger.info(
      `scrabble: game started, ${this.state.seats.map((s) => s.name).join(' vs ')}`,
    );
    return this.view(token);
  }

  /**
   * Draw on the whiteboard, or rub out. Only from a seat, as with the chat. It answers
   * with the board and not the game, because the game has not changed.
   */
  draw(token: string, body: Record<string, unknown>): WhiteboardView | ScrabbleError {
    if (!this.whiteboard) return fail('There is no whiteboard at this table.', 404);
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat to draw.', 403);
    me.lastSeen = Date.now();
    return this.whiteboard.change(me.character, body);
  }

  /** A line being drawn on the whiteboard, as it grows. Only from a seat. */
  ink(token: string, body: Record<string, unknown>): { ok: true } | ScrabbleError {
    if (!this.whiteboard) return fail('There is no whiteboard at this table.', 404);
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat to draw.', 403);
    return this.whiteboard.ink(me.character, me.name, body);
  }

  /** The shared panel changed by somebody seated (whiteboard.ts setPanel). */
  setPanel(token: string, body: Record<string, unknown>): { seq: number } | ScrabbleError {
    if (!this.whiteboard) return fail('There is no panel at this table.', 404);
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat to change it.', 403);
    return this.whiteboard.setPanel(me.character, me.name, body);
  }

  /** When each piece last spoke, for the chat's rate limit. In memory: a restart forgives. */
  private chatTimes = new Map<string, number[]>();

  /**
   * Say something at the table.
   *
   * Only from a seat: somebody watching has no piece to speak as, and a chat anybody on
   * the network could post into is a much bigger surface than a family table needs.
   * The text is cleaned (see cleanChatText) and never logged, and each piece may speak
   * at most once a second and eight times in thirty, which is plenty for talk and
   * nothing for a flood. `now` is only passed by the checks.
   */
  say(token: string, raw: unknown, now = Date.now()): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat to chat.', 403);
    const text = cleanChatText(raw);
    if (!text) return fail('Say something first.');

    const recent = (this.chatTimes.get(me.character) ?? []).filter((t) => now - t < 30_000);
    if (recent.length > 0 && now - recent[recent.length - 1]! < 1_000) return fail('Slow down a little.', 429);
    if (recent.length >= 8) return fail('That is a lot of chat. Give it a few seconds.', 429);
    recent.push(now);
    this.chatTimes.set(me.character, recent);

    if (!this.state.chat) this.state.chat = [];
    this.state.chat.push({ id: randomUUID(), character: me.character, name: me.name, text, at: new Date(now).toISOString() });
    if (this.state.chat.length > CHAT_KEEP) this.state.chat.splice(0, this.state.chat.length - CHAT_KEEP);
    me.lastSeen = now;
    this.persist();
    return this.view(token);
  }

  /**
   * Change what a line of chat says. Anybody seated may change anybody's line (the
   * table asked for it that way), and the line then says who did. The new words are
   * cleaned like any message, and an announcement of an ability, which the table wrote
   * and not a player, can be deleted but not reworded.
   */
  editChat(token: string, id: unknown, raw: unknown): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat to chat.', 403);
    const message = this.state.chat?.find((m) => m.id === id);
    if (!message) return fail('That message is gone.', 404);
    if (message.ability || message.notice) return fail('The table wrote that one. It can be deleted, not changed.');
    const text = cleanChatText(raw);
    if (!text) return fail('Say something first, or delete it instead.');
    if (text !== message.text) {
      message.text = text;
      message.editedBy = me.name;
      this.persist();
    }
    me.lastSeen = Date.now();
    return this.view(token);
  }

  /** Take a line of chat away, anybody's, for anybody seated. */
  deleteChat(token: string, id: unknown): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat to chat.', 403);
    const at = this.state.chat?.findIndex((m) => m.id === id) ?? -1;
    if (at < 0) return fail('That message is gone.', 404);
    this.state.chat!.splice(at, 1);
    me.lastSeen = Date.now();
    this.persist();
    return this.view(token);
  }

  /**
   * Turn everybody out of their seats, and leave the game alone.
   *
   * Every seat gets a new token, so whoever was holding it is a spectator until
   * somebody claims that piece again from the list. The board, the scores, the racks,
   * the bag, the chat and whose turn it is are all untouched: this is the fix for a
   * table where the wrong people are on the wrong pieces, which happens because
   * claiming a piece mid-game hands over that hand on purpose (see `join`).
   *
   * `lastSeen` is deliberately left alone. It ages out on its own once the old holder
   * stops polling with a token that no longer works, and zeroing it here would mark
   * every seat away at once, which is an invitation to pass somebody's turn for them.
   */
  bumpSeats(): ScrabbleState {
    for (const seat of this.state.seats) seat.token = randomUUID();
    logger.info(`scrabble: table ${this.table} bumped, ${this.state.seats.length} seat(s) free to claim again`);
    this.persist();
    return this.view();
  }

  /** Everything back to an empty lobby, seats and all. */
  reset(): ScrabbleState {
    logger.info('scrabble: table reset');
    // A game abandoned part way still happened: it goes on record, marked unfinished.
    if (this.state.phase === 'playing' && this.state.history.length > 0) this.fileGame();
    // The table's settings are the keeper's choice, not the game's: they outlast it.
    const settings = this.state.settings;
    // The parrot stays for the next game, as the settings do: it was asked for, and
    // asking again after every game would be a chore. "Off" in the lobby sends it away.
    const parrot = this.state.seats.find((s) => s.bot)?.bot;
    this.state = ScrabbleService.blank();
    if (settings) this.state.settings = settings;
    if (parrot) this.seatParrot(parrot);
    this.whiteboard?.wipe();
    this.persist();
    return this.view();
  }

  /**
   * Seat the parrot, move it to another strength, or send it away ('off'). Any seated
   * player may, in the lobby: the computer is an opponent the players choose between
   * them, not one of the keeper's settings, and a game without the keeper may want it.
   */
  setParrot(token: string, level: unknown): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    if (!parrotAllowed(this.table)) return fail('There is no computer player at this table.');
    if (this.state.phase !== 'lobby') return fail('The parrot can only sit down before a game starts.');
    const seated = this.state.seats.find((s) => s.bot);
    if (level === 'off') {
      this.state.seats = this.state.seats.filter((s) => !s.bot);
    } else if (!isBotLevel(level)) {
      return fail('No such strength.');
    } else if (seated) {
      seated.bot = level;
    } else {
      if (this.state.seats.length >= MAX_SEATS) return fail('The table is full.', 409);
      this.seatParrot(level);
    }
    logger.info(`scrabble: ${me.name} set the parrot on table ${this.table} to ${String(level)}`);
    this.persist();
    return this.view(token);
  }

  private seatParrot(level: BotLevel): void {
    this.state.seats.push({
      character: PARROT.id,
      name: PARROT.label,
      token: randomUUID(),
      score: 0,
      rack: [],
      connected: true,
      lastSeen: Date.now(),
      words: 0,
      best: 0,
      barren: 0,
      bot: level,
    });
  }

  /** When the keeper last rolled a move back: the parrot's thinking time starts again. */
  private rolledBackAt = 0;

  /**
   * The computer's part, called every second: its seat is kept present, and when it is
   * on turn and has thought for long enough, it plays. What it did, or null.
   */
  tickBots(now = Date.now()): string | null {
    const bot = this.state.seats.find((s) => s.bot);
    if (!bot) return null;
    bot.lastSeen = now;
    if (this.state.phase !== 'playing' || this.state.seats[this.state.turn] !== bot) return null;
    const last = this.state.history[this.state.history.length - 1]?.at ?? this.state.startedAt;
    const since = now - Math.max(last ? Date.parse(last) : 0, this.rolledBackAt);
    return since >= BOT_THINK_MS ? this.botMove(bot.token, bot.bot!) : null;
  }

  /**
   * One computer turn for the seat holding this token: a word, chosen by its strength from
   * every move it finds (scrabble-bot.ts), each scored by the game's own rules; else a swap
   * if the bag allows; else a pass. Shared by the parrot and the demo table's bots. It
   * never uses a power: the powers want a judgement of who to hit and when that a move
   * list cannot give.
   */
  botMove(token: string, level: BotLevel): string {
    const view = this.view(token);
    const me = view.you;
    if (!me) return 'not seated';
    const moves = sharedWords
      ? findMoves(view.board, me.rack, sharedWords, (placements) => {
          const judged = this.preview(token, placements);
          return isError(judged) ? { error: judged.error } : judged;
        })
      : [];
    const pick = moves[Math.floor(Math.random() * Math.min(BOT_REACH[level], moves.length))];
    if (pick && !isError(this.play(token, pick.placements))) {
      const said = `${me.name} played ${pick.words.join(', ')} for ${pick.score}`;
      logger.info(`scrabble: ${said} (computer, ${level})`);
      return said;
    }
    // A tile frozen by Blizzard cannot be swapped, so the swap leaves it out.
    const swappable = me.rack.filter((t) => t !== me.frozen);
    if (view.tilesInBag >= 7 && swappable.length > 0 && !isError(this.exchange(token, swappable.slice(0, 4)))) {
      return `${me.name} swapped`;
    }
    this.pass(token);
    return `${me.name} passed`;
  }

  private requireTurn(token: string): Seat | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    if (this.state.phase !== 'playing') return fail('No game is in progress.');
    if (this.state.seats[this.state.turn] !== me) return fail('It is not your turn.');
    return me;
  }

  play(token: string, placements: Placement[]): ScrabbleState | ScrabbleError {
    const me = this.requireTurn(token);
    if (isError(me)) return me;
    const judged = this.judge(me, placements);
    if (isError(judged)) return judged.notWords ? this.miss(me, judged) : judged;
    const { enriched, rack, result } = judged;
    return this.lay(me, enriched, rack, result);
  }

  /**
   * What a move would score, without making it: the same checks and the same scoring as
   * a real play, charms and all, and nothing changes. For the demo table's bots, which
   * weigh their candidate moves by what they would really score.
   */
  preview(token: string, placements: Placement[]): { score: number; words: string[] } | ScrabbleError {
    const me = this.requireTurn(token);
    if (isError(me)) return me;
    const judged = this.judge(me, placements);
    if (isError(judged)) return judged;
    return { score: judged.result.score, words: judged.result.words.map((w) => w.word) };
  }

  /** Every word the game accepts, for anything that has to find moves: the demo's bots. */
  get wordList(): ReadonlySet<string> | null {
    return sharedWords;
  }

  /**
   * Whether a move stands, and what it scores: the tiles are in the rack, the words are
   * words, and the charms have had their say. Changes nothing.
   */
  private judge(
    me: Seat,
    placements: Placement[],
  ): { enriched: Placement[]; rack: string[]; result: Extract<ReturnType<typeof checkMove>, { ok: true }> } | ScrabbleError {
    /*
     * The rack has to actually contain what is being played — checked before
     * the move is scored, because a client that lies about its tiles should
     * get a flat refusal rather than a scored move. A charmed tile arrives as
     * its whole token ("I#holo"), which is the possession check and the charm
     * claim in one: the token either is in the rack or it is not, and the
     * charm the move scores with is read off the server's own copy, never
     * taken from a separate field the client could inflate.
     */
    const rack = [...me.rack];
    const enriched: Placement[] = [];
    for (const p of placements) {
      const want = p.blank ? '?' : p.letter;
      const at = rack.indexOf(want);
      if (at === -1) {
        const shown = letterOf(p.letter);
        return fail(`You do not have ${p.blank ? 'a blank' : `${article(shown)} ${shown}`}.`);
      }
      rack.splice(at, 1);
      const charm = p.blank ? null : charmOf(want);
      enriched.push({
        row: p.row,
        col: p.col,
        letter: p.blank ? p.letter : letterOf(want),
        blank: p.blank,
        ...(charm ? { charm } : {}),
      });
    }

    if (this.usesFrozen(me, placements.map((p) => (p.blank ? '?' : p.letter)))) {
      return fail('That tile is frozen by Blizzard until your turn ends.');
    }

    /*
     * How this player has been playing, for the charms that care. Per play rather
     * than per word: the longest word of each of their turns, so a two-letter cross
     * word picked up while laying a long one does not count as a short play.
     */
    const plays = this.state.history
      .filter((m) => m.character === me.character && m.kind === 'play')
      .map((m) => ({ length: Math.max(0, ...m.words.map((w) => w.length)), score: m.score }));

    /*
     * And the game around the move, for the charms that read it: the last play by
     * somebody else, where everybody stands, the bag, and how long this turn has run.
     * A turn begins when the move before it was made, or when the game started.
     */
    const lastByOther = [...this.state.history]
      .reverse()
      .find((m) => m.kind === 'play' && m.character !== me.character && m.words.length > 0);
    // When this turn began: the last move that was a turn, so a Devour does not reset the clock.
    const turnBegan = [...this.state.history].reverse().find((m) => m.kind !== 'ability')?.at ?? this.state.startedAt;

    const result = checkMove(this.state.board, enriched, this.lookup, {
      premiums: premiumsFor(this.state.specials),
      plays,
      partsOf: this.partsOf,
      speaks: this.speaks,
      ...(sharedAnagrams ? { hasAnagram: this.hasAnagram } : {}),
      previousPlay: lastByOther
        ? { score: lastByOther.score, word: lastByOther.words.reduce((a, b) => (b.length > a.length ? b : a)) }
        : null,
      standings: { mine: me.score, others: this.state.seats.filter((s) => s !== me).map((s) => s.score) },
      bagCount: this.state.bag.length,
      ...(turnBegan ? { turnSeconds: (Date.now() - Date.parse(turnBegan)) / 1000 } : {}),
      heldTurns: this.heldTurns(me),
      ...(this.state.mode === 'wordsmith' ? { wordsmith: { zipf: this.zipf } } : {}),
      // For Plainspoken and Scholar. Without the list loaded they know nothing, and score nothing.
      ...(sharedZipf ? { zipf: this.zipf } : {}),
    });
    if (!result.ok) return { ...fail(result.error), ...(result.notWords ? { notWords: result.notWords } : {}) };
    return { enriched, rack, result };
  }

  /** Make a judged move: the tiles go down, the points go up, the rack is refilled. */
  private lay(
    me: Seat,
    enriched: Placement[],
    rack: string[],
    result: Extract<ReturnType<typeof checkMove>, { ok: true }>,
  ): ScrabbleState | ScrabbleError {
    for (const p of enriched) {
      this.state.board[p.row * BOARD_SIZE + p.col] = {
        letter: p.letter,
        blank: p.blank,
        ...(p.charm ? { charm: p.charm } : {}),
      };
    }
    me.score += result.score;
    me.words += 1;
    me.best = Math.max(me.best, result.score);
    me.rack = rack;
    const drawnNow = this.takeTiles(me, RACK_SIZE - me.rack.length);
    me.rack.push(...drawnNow);

    const fired = enriched.filter((p) => p.charm).map((p) => p.charm!);
    this.state.history.push({
      player: me.name,
      character: me.character,
      kind: 'play',
      words: result.words.map((w) => w.word),
      score: result.score,
      at: new Date().toISOString(),
      ...(fired.length > 0 ? { charms: fired } : {}),
      placed: enriched.map((p) => (p.blank ? p.letter.toLowerCase() : p.letter)).join(''),
      // The receipt: where every point came from, kept with the move.
      detail: {
        words: result.words,
        flats: result.flats,
        bingo: result.bingo,
        ...(result.opening ? { opening: result.opening } : {}),
        ...(result.squarePoints ? { squarePoints: result.squarePoints } : {}),
      },
    });
    this.state.scoreless = 0;
    this.noteDraws(me, drawnNow);

    // Out of tiles with an empty bag ends it, and that player collects what
    // everybody else is still holding.
    if (me.rack.length === 0 && this.state.bag.length === 0) {
      let bonus = 0;
      for (const seat of this.state.seats) {
        // In a Wordsmith game letters are worth nothing, so nothing left on a rack is either.
        if (seat === me || this.state.mode === 'wordsmith') continue;
        const left = rackValue(seat.rack);
        seat.score -= left;
        bonus += left;
      }
      me.score += bonus;
      this.finish(`${me.name} used every tile.`);
    } else {
      this.advance();
    }

    this.persist();
    return this.view(me.token);
  }

  /**
   * A word tried and refused, at a table that limits tries (triesFor): one fewer left,
   * and at none, the turn is over, as a pass. Elsewhere, just the refusal.
   */
  private miss(me: Seat, refused: ScrabbleError): ScrabbleError {
    // A game with fines: a point off for each try at a non-word, however low that takes you.
    const fined = this.state.fines === true;
    if (fined) {
      const words = refused.notWords ?? [];
      me.score -= 1;
      me.nonWords = (me.nonWords ?? 0) + 1;
      const said = this.notice(me, `tried ${words.join(', ')}: −1.`);
      said.appeal = { words, state: 'fined' };
      this.state.history.push({
        player: me.name,
        character: me.character,
        kind: 'ability',
        words: [],
        score: -1,
        at: new Date().toISOString(),
        tried: words,
        chatId: said.id,
      });
      me.lastSeen = Date.now();
      refused = { ...refused, error: `${refused.error} That cost you a point.` };
    }
    const tries = triesFor(this.table);
    if (tries === null) {
      if (fined) this.persist();
      return refused;
    }
    this.state.misses = (this.state.misses ?? 0) + 1;
    const left = tries - this.state.misses;
    if (left > 0) {
      this.persist();
      return fail(`${refused.error} ${left === 1 ? 'One try left.' : `${left} tries left.`}`);
    }
    me.barren += 1;
    this.state.history.push({
      player: me.name,
      character: me.character,
      kind: 'pass',
      words: [],
      score: 0,
      at: new Date().toISOString(),
      struckOut: true,
    });
    this.countScoreless('Six turns went by with nobody scoring.');
    this.persist();
    return fail(`${refused.error} That was your last try: your turn is over.`);
  }

  pass(token: string): ScrabbleState | ScrabbleError {
    const me = this.requireTurn(token);
    if (isError(me)) return me;

    me.barren += 1;
    this.state.history.push({
      player: me.name,
      character: me.character,
      kind: 'pass',
      words: [],
      score: 0,
      at: new Date().toISOString(),
    });
    this.countScoreless(`Six turns went by with nobody scoring.`);
    this.persist();
    return this.view(token);
  }

  exchange(token: string, letters: string[]): ScrabbleState | ScrabbleError {
    const me = this.requireTurn(token);
    if (isError(me)) return me;
    if (letters.length === 0) return fail('Choose tiles to swap.');
    if (this.state.bag.length < RACK_SIZE) {
      return fail(`Not enough tiles left in the bag to swap (${this.state.bag.length}).`);
    }

    const rack = [...me.rack];
    for (const letter of letters) {
      const at = rack.indexOf(letter);
      if (at === -1) return fail('You do not have those tiles.');
      rack.splice(at, 1);
    }
    if (this.usesFrozen(me, letters)) return fail('One of those tiles is frozen by Blizzard until your turn ends.');

    // Returned tiles go back before the draw, then the bag is reshuffled — put
    // them back after and the player could get the same ones straight out again.
    this.state.bag.push(...letters);
    this.state.bag = shuffle(this.state.bag);
    const swappedIn = this.takeTiles(me, letters.length, rack);
    me.rack = [...rack, ...swappedIn];

    me.barren += 1;
    this.state.history.push({
      player: me.name,
      character: me.character,
      kind: 'exchange',
      words: [],
      score: 0,
      at: new Date().toISOString(),
    });
    this.noteDraws(me, swappedIn);
    this.countScoreless('Six turns went by with nobody scoring.');
    this.persist();
    return this.view(token);
  }

  /**
   * Look a word up, and remember the answer.
   *
   * Cached for the life of the process: definitions do not change, and the same
   * word gets asked for repeatedly while a game is argued over. A failed lookup is
   * cached too — as an empty list — so a word the dictionary does not carry is not
   * re-fetched every time somebody clicks it.
   */
  /**
   * Look a word up, and remember the answer.
   *
   * Three things were wrong with the version this replaces, and the first is the one
   * people actually saw: it cached an empty result. One upstream hiccup — and
   * dictionaryapi.dev returns a 502 often enough to notice — and that word was blank
   * for the life of the process, with no way to ask again. Nothing is cached now
   * unless something came back.
   *
   * Second, one source. dictionaryapi.dev is good on ordinary English and thin on the
   * long tail a Scrabble list is full of, so Wiktionary answers when it cannot.
   *
   * Third, no etymology, which is the best part of looking a word up. Wiktionary has
   * it as prose once its templates are rendered, so this asks for the rendered section
   * rather than the raw wikitext: the wikitext version comes out as "en fr granit",
   * where the rendered one is "From French granit, from Italian granito, from granire
   * (to granulate)". That is worth two requests, once, on a word nobody has clicked
   * before.
   *
   * The word is never invented. If every source is silent the answer says so, which is
   * the one thing a dictionary must never fake.
   */
  async define(word: string): Promise<WordEntry> {
    const key = word.toUpperCase();
    const cached = this.definitions.get(key);
    if (cached) return cached;

    const [senses, etymology] = await Promise.all([
      this.sensesFor(word),
      this.etymologyFor(word),
    ]);

    const entry: WordEntry = { word: key, senses, ...(etymology ? { etymology } : {}) };

    /*
     * Only remember an answer that says something. A blank one means a service was
     * down, and pinning that to the word forever is how a definition goes missing and
     * stays missing.
     */
    if (senses.length > 0 || etymology) this.definitions.set(key, entry);
    return entry;
  }

  /** Definitions, from the quick source first and the thorough one second. */
  private async sensesFor(word: string): Promise<{ partOfSpeech: string; definition: string }[]> {
    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`,
        { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } },
      );
      if (res.ok) {
        const body = (await res.json()) as {
          meanings?: { partOfSpeech?: string; definitions?: { definition?: string }[] }[];
        }[];
        const senses = (body[0]?.meanings ?? [])
          .slice(0, 3)
          .map((m) => ({
            partOfSpeech: m.partOfSpeech ?? '',
            definition: m.definitions?.[0]?.definition ?? '',
          }))
          .filter((m) => m.definition);
        if (senses.length > 0) return senses;
      }
    } catch {
      // Down or offline. Wiktionary gets its turn below.
    }

    try {
      const res = await fetch(
        `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word.toLowerCase())}`,
        { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json', 'user-agent': WIKI_AGENT } },
      );
      if (!res.ok) return [];
      const body = (await res.json()) as Record<
        string,
        { partOfSpeech?: string; definitions?: { definition?: string }[] }[]
      >;
      return (body.en ?? [])
        .slice(0, 3)
        .map((m) => ({
          partOfSpeech: (m.partOfSpeech ?? '').toLowerCase(),
          definition: tidyProse(stripMarkup(m.definitions?.[0]?.definition ?? '')),
        }))
        .filter((m) => m.definition);
    } catch {
      return [];
    }
  }

  /**
   * Where a word came from, in Wiktionary's words.
   *
   * Two requests: the section list, to find the Etymology heading *inside the English
   * entry* — a page can carry a dozen languages and the Dutch etymology of a word is
   * not the answer — and then that one section, rendered.
   */
  private async etymologyFor(word: string): Promise<string | null> {
    const page = encodeURIComponent(word.toLowerCase());
    const api = 'https://en.wiktionary.org/w/api.php';
    const opts = {
      signal: AbortSignal.timeout(8000),
      headers: { accept: 'application/json', 'user-agent': WIKI_AGENT },
    };

    try {
      const listed = await fetch(
        `${api}?action=parse&page=${page}&prop=sections&format=json&formatversion=2`,
        opts,
      );
      if (!listed.ok) return null;
      const sections = ((await listed.json()) as {
        parse?: { sections?: { line?: string; index?: string; toclevel?: number }[] };
      }).parse?.sections ?? [];

      let inEnglish = false;
      let index: string | null = null;
      for (const section of sections) {
        if (section.line === 'English') {
          inEnglish = true;
          continue;
        }
        // A new language starts, and with it the end of anything that concerns us.
        if (inEnglish && section.toclevel === 1) break;
        if (inEnglish && (section.line ?? '').startsWith('Etymology')) {
          index = section.index ?? null;
          break;
        }
      }
      if (!index) return null;

      const rendered = await fetch(
        `${api}?action=parse&page=${page}&prop=text&section=${index}&format=json&formatversion=2`,
        opts,
      );
      if (!rendered.ok) return null;
      const html = ((await rendered.json()) as { parse?: { text?: string } }).parse?.text ?? '';

      /*
       * Cut on the headings rather than on the flattened text.
       *
       * A section comes back carrying its own heading and all of its subsections, so
       * flattening first and trimming afterwards gave "Etymology 1 [ edit ] Shortened
       * from pizza . Alternative forms [ edit ] 'za Pronunciation…" — three sections
       * of a page welded into one sentence. Dropping the first heading and stopping at
       * the next one leaves exactly the prose that belongs to this section.
       */
      const body = html.replace(/^[\s\S]*?<\/h[2-6]>/, '').split(/<h[2-6][\s>]/)[0] ?? '';

      const text = tidyProse(
        stripMarkup(
          body
            .replace(/<style[^>]*>[\s\S]*?<\/style>/g, ' ')
            .replace(/<sup[^>]*>[\s\S]*?<\/sup>/g, ' ')
            .replace(/<[^>]+>/g, ' '),
        ),
      );

      if (text.length <= 3 || isBrokenProse(text)) return null;
      return text.slice(0, 600);
    } catch {
      return null;
    }
  }

  /**
   * Put a player's own rack in a given order.
   *
   * The order arrives as indices into their current rack, and is accepted only if
   * it is a permutation of exactly those indices — otherwise a client could
   * duplicate a tile or drop one simply by sending a malformed list. Allowed
   * off-turn: arranging your own tiles while you wait is not a move.
   */
  setRackOrder(token: string, order: number[]): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);

    const n = me.rack.length;
    const valid =
      order.length === n &&
      new Set(order).size === n &&
      order.every((i) => Number.isInteger(i) && i >= 0 && i < n);
    if (!valid) return fail('That is not a rearrangement of your tiles.');

    me.rack = order.map((i) => me.rack[i]!);
    this.persist();
    return this.view(token);
  }

  /**
   * Reorder a player's own rack.
   *
   * Server-side rather than a local shuffle in the browser, because the rack's
   * order comes down with every poll: a client-side reorder would be undone two
   * seconds later, and reconciling a local order against the server's would be a
   * pile of index bookkeeping for a button that only rearranges seven tiles.
   *
   * Deliberately allowed off-turn — tidying your tiles while you wait is not a
   * move and should not need permission.
   */
  shuffleRack(token: string): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    me.rack = shuffle(me.rack);
    this.persist();
    return this.view(token);
  }

  private saveUndo(): void {
    const body = JSON.stringify(this.undo);
    this.writeChain = this.writeChain
      .then(() => writeFile(this.undoFile, body, 'utf8'))
      .catch((err) => logger.warn('scrabble: could not save the rollback history', err));
  }

  /** Settles once every save already started has reached the disk. For shutdown. */
  flush(): Promise<void> {
    return this.writeChain;
  }

  /** The seat holding this token, if it is this table's keeper. */
  private adminOf(token: string): Seat | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    const keeper = ADMIN_PIECES[this.table];
    if (!keeper || me.character !== keeper) return fail('Only the keeper of this table can do that.', 403);
    return me;
  }

  /**
   * The keeper's rollback: the game goes back to how it stood before the last move.
   *
   * For a word that should not have counted, a power that misfired, a turn played by
   * the wrong person. The board, scores, racks, bag and turn all go back. What does
   * not: the chat, which is a conversation rather than the game; who is sitting where,
   * so nobody is turned out of a seat they took since; and the order of the bag, which
   * is shuffled, so the player who goes again cannot draw the tiles they have already
   * seen coming. A game whose ending is rolled back comes off the record, to be filed
   * again when it ends. Each press goes back one more step - a move, or a power used -
   * up to UNDO_KEEP.
   */
  adminUndo(token: string): ScrabbleState | ScrabbleError {
    const me = this.adminOf(token);
    if (isError(me)) return me;
    if (this.state.phase === 'lobby') return fail('No game to roll back.');
    const snap = this.undo.pop();
    if (!snap) return fail('Nothing left to roll back.');
    const prev = JSON.parse(snap) as Persisted;
    const undone = this.state.history.slice(prev.history.length);
    // A power is a step of its own (stepsOf), so rolling one back gives it back.
    const powers = this.state.seats.flatMap((s) => {
      const before = prev.seats.find((p) => p.character === s.character);
      return before && usesOf(s) > usesOf(before)
        ? [`${s.name}'s ${(s.ability ? ABILITIES[s.ability]?.name : undefined) ?? 'power'}`]
        : [];
    });

    const live = new Map(this.state.seats.map((s) => [s.character, s]));
    for (const seat of prev.seats) {
      const now = live.get(seat.character);
      if (now) {
        seat.token = now.token;
        seat.lastSeen = now.lastSeen;
      }
    }
    prev.chat = this.state.chat;
    prev.bag = shuffle(prev.bag);
    if (this.state.archived && this.state.gameId) {
      this.archive?.forget(this.state.gameId);
      prev.archived = false;
    }
    this.state = prev;
    this.rolledBackAt = Date.now();

    const said = powers.concat(undone
      .filter((m) => !m.conceded)
      .map((m) =>
        m.kind === 'play'
          ? `${m.player}'s ${m.words[0] ?? 'play'}`
          : m.kind === 'pass'
            ? `${m.player}'s pass`
            : m.kind === 'exchange'
              ? `${m.player}'s swap`
              : m.tried
                ? `${m.player}'s try at ${m.tried.join(', ')}`
                : `${m.player}'s power`,
      ));
    const onTurn = this.state.seats[this.state.turn]?.name;
    this.notice(me, `rolled back ${said.length ? said.join(', ') : 'the last move'}.${onTurn ? ` ${onTurn} is on turn.` : ''}`);
    this.lastSteps = stepsOf(this.state);
    this.saveUndo();
    logger.info(`scrabble: ${me.name} rolled back ${undone.length} move(s) on table ${this.table}`);
    this.persist();
    return this.view(token);
  }

  /** The keeper passes the turn of whoever is on it, now, away or not. */
  adminPass(token: string): ScrabbleState | ScrabbleError {
    const me = this.adminOf(token);
    if (isError(me)) return me;
    if (this.state.phase !== 'playing') return fail('No game is in progress.');
    const current = this.state.seats[this.state.turn];
    if (!current) return fail('Nobody is on turn.');
    current.barren += 1;
    this.state.history.push({
      player: current.name,
      character: current.character,
      kind: 'pass',
      words: [],
      score: 0,
      at: new Date().toISOString(),
      skipped: true,
    });
    this.notice(me, `passed ${current === me ? 'their own' : `${current.name}'s`} turn.`);
    logger.info(`scrabble: ${me.name} passed ${current.name}'s turn on table ${this.table}`);
    this.countScoreless('Six turns went by with nobody scoring.');
    this.persist();
    return this.view(token);
  }

  /** How common a word is in everyday English, on the Zipf scale; 0 for never seen. */
  private zipf = (word: string): number => (sharedZipf?.get(word.toUpperCase()) ?? 0) / 10;

  /** The table's settings, with anything unsaved (an older save, a new setting) at its default. */
  private settings(): TableSettings {
    return { ...DEFAULT_SETTINGS, ...this.state.settings };
  }

  /**
   * The keeper chooses what the next game is played with. Only in the lobby: a game
   * already going keeps what it started with. Unknown names and anything but true or
   * false are ignored, and the number of charmed tiles is kept to what the slider offers.
   */
  setSettings(token: string, changes: unknown): ScrabbleState | ScrabbleError {
    const me = this.adminOf(token);
    if (isError(me)) return me;
    if (this.state.phase !== 'lobby') return fail('Settings are chosen before a game starts.');
    const next = this.settings();
    if (changes && typeof changes === 'object') {
      for (const key of SETTING_LIST.map((x) => x.id)) {
        const value = (changes as Record<string, unknown>)[key];
        if (typeof value === 'boolean') next[key] = value;
      }
      const count = (changes as Record<string, unknown>).charmCount;
      if (typeof count === 'number' && Number.isFinite(count)) {
        next.charmCount = Math.min(CHARM_COUNT_MAX, Math.max(CHARM_COUNT_MIN, Math.round(count)));
      }
    }
    this.state.settings = next;
    logger.info(
      `scrabble: ${me.name} set table ${this.table} to ${Object.entries(next)
        .map(([k, v]) => `${k} ${typeof v === 'number' ? v : v ? 'on' : 'off'}`)
        .join(', ')}`,
    );
    this.persist();
    return this.view(token);
  }

  /**
   * Concede: leave the game, beaten.
   *
   * Some games fizzle out long before the bag is empty, and nobody should have to play
   * out a game they have given up on. Conceding takes you out: your turns are skipped,
   * your score stays where it is, your tiles go back in the bag for the others, and the
   * rest play on. When only one player is left, they win and the game is over. There is
   * no taking it back, and the one in first on their own has nobody to concede to.
   */
  concede(token: string): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    if (this.state.phase !== 'playing') return fail('No game is in progress.');
    if (me.conceded) return fail('You have already conceded.');
    const top = Math.max(...this.state.seats.map((s) => s.score));
    if (me.score === top && this.state.seats.filter((s) => s.score === top).length === 1) {
      return fail('You are in first: there is nobody to concede to.');
    }

    const onTurn = this.state.seats[this.state.turn] === me;
    me.conceded = true;
    if (me.rack.length > 0) {
      this.state.bag = shuffle([...this.state.bag, ...me.rack]);
      me.rack = [];
    }
    delete me.frozen;
    delete me.peek;
    me.lastSeen = Date.now();

    const left = this.state.seats.filter((s) => !s.conceded);
    if (left.length <= 1) {
      const winner = left[0];
      this.notice(me, winner ? `conceded. ${winner.name} wins.` : 'conceded.');
      this.finish(winner ? `${me.name} conceded. ${winner.name} wins.` : `${me.name} conceded.`);
    } else {
      this.notice(me, 'conceded, and is out of the game.');
      if (onTurn) {
        // Their turn, given up: in the log, and on to the next player still in.
        this.state.history.push({
          player: me.name,
          character: me.character,
          kind: 'pass',
          words: [],
          score: 0,
          at: new Date().toISOString(),
          conceded: true,
        });
        this.advance();
      }
    }
    logger.info(`scrabble: ${me.name} conceded on table ${this.table}`);
    this.persist();
    return this.view(token);
  }

  /** A line in the chat that the table wrote, about this seat. Cannot be reworded. */
  private notice(seat: Seat, text: string): ChatMessage {
    if (!this.state.chat) this.state.chat = [];
    const line: ChatMessage = {
      id: randomUUID(),
      character: seat.character,
      name: seat.name,
      text,
      at: new Date().toISOString(),
      notice: true,
    };
    this.state.chat.push(line);
    if (this.state.chat.length > CHAT_KEEP) this.state.chat.splice(0, this.state.chat.length - CHAT_KEEP);
    return line;
  }

  /**
   * Who decides an appeal: the table's keeper when somebody is sitting as it, the keeper's
   * own appeals included, since the whole table sees the result. With no keeper in the
   * game, anybody else at the table.
   */
  private judges(seat: Seat, line: ChatMessage): boolean {
    const keeper = this.state.seats.find((s) => s.character === ADMIN_PIECES[this.table]);
    return keeper ? seat === keeper : seat.character !== line.character;
  }

  /** The player fined for a non-word asks for it to be looked at again. Once. */
  appeal(token: string, id: unknown): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    if (this.state.phase !== 'playing') return fail('The game is over: there is nothing left to appeal.');
    const line = this.state.chat?.find((m) => m.id === id);
    if (!line?.appeal) return fail('That fine is gone.', 404);
    if (line.character !== me.character) return fail('Only the player who was fined can appeal.', 403);
    if (line.appeal.state !== 'fined') return fail('That has already been appealed.');
    line.appeal.state = 'open';
    me.lastSeen = Date.now();
    logger.info(`scrabble: ${me.name} appealed ${line.appeal.words.join(', ')} on table ${this.table}`);
    this.persist();
    return this.view(token);
  }

  /**
   * A player puts a word to the keeper for the dictionary, without having to be fined for
   * it first. It is an appeal in all but the fine: the same question to the same judge,
   * decided by judgeAppeal, and allowed it joins the dictionary at every table. Any time
   * a seat is taken, lobby included, since a word thought of between games is still worth
   * asking about. A few open at once per player, so the keeper is asked, not buried.
   */
  suggestWord(token: string, word: unknown): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    const w = String(word ?? '').trim().toUpperCase();
    if (!/^[A-Z]+$/.test(w)) return fail('A word is letters only: no spaces, numbers or marks.');
    if (w.length < 2 || w.length > SUGGEST_MAX_LENGTH) {
      return fail(`A word here is 2 to ${SUGGEST_MAX_LENGTH} letters, the most a board row holds.`);
    }
    if (this.words?.has(w)) return fail(`${w} is already a word here: play it.`);
    const open = (this.state.chat ?? []).filter((m) => m.appeal?.suggested && m.appeal.state === 'open');
    if (open.some((m) => m.appeal!.words.includes(w))) return fail(`${w} has already been asked about. Wait for the answer.`);
    if (open.filter((m) => m.character === me.character).length >= SUGGEST_OPEN_MAX) {
      return fail(`You have ${SUGGEST_OPEN_MAX} words waiting already. Wait for an answer before asking about more.`);
    }
    const said = this.notice(me, `suggests ${w} for the dictionary.`);
    said.appeal = { words: [w], state: 'open', suggested: true };
    me.lastSeen = Date.now();
    logger.info(`scrabble: ${me.name} suggested ${w} on table ${this.table}`);
    this.persist();
    return this.view(token);
  }

  /**
   * Decide an appeal. Allowed, the words join the dictionary at every table, for good, and
   * the fine is undone as if it never happened: the point back, the weed gone, and off the
   * history so the score graph agrees. The fine may already be gone, if the keeper rolled
   * it back, in which case the words still count and there is nothing to refund.
   */
  judgeAppeal(token: string, id: unknown, allow: boolean): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    const line = this.state.chat?.find((m) => m.id === id);
    if (!line?.appeal) return fail('That appeal is gone.', 404);
    if (line.appeal.state !== 'open') return fail('That appeal has already been decided.');
    if (!this.judges(me, line)) return fail('That appeal is not yours to decide.', 403);
    const words = line.appeal.words;
    const said = words.join(', ');
    me.lastSeen = Date.now();
    if (!allow) {
      line.appeal.state = 'upheld';
      this.notice(
        me,
        line.appeal.suggested
          ? `turned down ${line.name}'s ${said}: not a word here.`
          : `kept ${line.name}'s fine: ${said} is not a word here.`,
      );
    } else {
      line.appeal.state = 'allowed';
      this.allowWords(words);
      const at = this.state.history.findIndex((m) => m.chatId === line.id);
      const fined = this.state.seats.find((s) => s.character === line.character);
      if (at >= 0 && fined) {
        this.state.history.splice(at, 1);
        fined.score += 1;
        fined.nonWords = Math.max(0, (fined.nonWords ?? 1) - 1);
      }
      this.notice(me, `allowed ${said}: it counts as a word now${at >= 0 ? `, and ${line.name} gets the point back` : ''}.`);
    }
    logger.info(`scrabble: ${me.name} ${allow ? 'allowed' : 'refused'} ${said} on table ${this.table}`);
    this.persist();
    return this.view(token);
  }

  /** New words, for every table, now and after a restart. */
  private allowWords(words: readonly string[]): void {
    const fresh = words.filter((w) => !sharedWords?.has(w));
    for (const w of fresh) {
      sharedWords?.add(w);
      const key = [...w].sort().join('');
      sharedAnagrams?.set(key, (sharedAnagrams.get(key) ?? 0) + 1);
    }
    if (fresh.length === 0) return;
    const body = fresh.map((w) => `${w}\n`).join('');
    this.writeChain = this.writeChain
      .then(() => appendFile(join(config.dataDir, ALLOWED_WORDS_FILE), body, 'utf8'))
      .catch((err) => logger.warn('scrabble: could not save the allowed words', err));
  }

  /**
   * Pass the turn of a player who has gone away.
   *
   * Without this a game stops dead the moment somebody closes their tab on their
   * own turn: nobody else can play, and the only way out is resetting the table
   * and losing the position. Any seated player may do it, and only once the
   * absent player has been gone longer than SKIP_AFTER_MS.
   */
  skipAway(token: string): ScrabbleState | ScrabbleError {
    const me = this.seatOf(token);
    if (!me) return fail('Take a seat first.', 403);
    if (this.state.phase !== 'playing') return fail('No game is in progress.');

    const current = this.state.seats[this.state.turn];
    if (!current) return fail('Nobody is on turn.');
    if (current === me) return fail('It is your own turn.');

    const gone = Date.now() - current.lastSeen;
    if (gone < SKIP_AFTER_MS) {
      const wait = Math.ceil((SKIP_AFTER_MS - gone) / 1000);
      return fail(`${current.name} is still there. Try again in ${wait}s.`);
    }

    current.barren += 1;
    this.state.history.push({
      player: current.name,
      character: current.character,
      kind: 'pass',
      words: [],
      score: 0,
      at: new Date().toISOString(),
      skipped: true,
    });
    logger.info(`scrabble: ${me.name} skipped ${current.name}, away ${Math.round(gone / 1000)}s`);
    this.countScoreless('Six turns went by with nobody scoring.');
    this.persist();
    return this.view(token);
  }

  /**
   * Use this piece's once-a-game ability. See ABILITIES in the shared module for what
   * each does and why they are the size they are.
   *
   * On your own turn only, and it does not end the turn. `picks` are rack positions,
   * as many as the ability asks for. Nothing is spent if the ability is refused.
   */
  useAbility(token: string, picks: number[], square?: number, target?: string): ScrabbleState | ScrabbleError {
    const me = this.requireTurn(token);
    if (isError(me)) return me;
    this.ensureAbilities();
    const ability = me.ability ? abilityFor(me.ability, this.table) : undefined;
    if (!ability) return fail('You have no power this game.');
    if (ability.passive) return fail(`${ability.name} is always on; there is nothing to use.`);
    if (this.usesLeft(me) === 0) {
      const togo = ABILITY_CHARGE - (this.lettersLaid(me) % ABILITY_CHARGE);
      const letters = `${togo} more letter${togo === 1 ? '' : 's'} on the board`;
      // Never charged is not the same as used up, and saying "spent" of a power nobody
      // has used reads as if it went off.
      const used = (me.abilityUses ?? (me.abilityUsed ? 1 : 0)) > 0;
      return fail(
        used
          ? `${ability.name} is spent. ${letters} charges it again.`
          : `${ability.name} is not charged yet. ${letters} charges it.`,
      );
    }

    const chosen = [...new Set(picks)];
    const [fewest, most] = ability.picks;
    const outOfRange = chosen.some((i) => !Number.isInteger(i) || i < 0 || i >= me.rack.length);
    if (chosen.length < fewest || chosen.length > most || outOfRange) {
      if (most === 0) return fail(`${ability.name} needs no tiles.`);
      const count = fewest === most ? `${fewest}` : `${fewest} or ${most}`;
      return fail(`Pick ${count} tile${most > 1 ? 's' : ''} for ${ability.name}.`);
    }
    const tokens = chosen.map((i) => me.rack[i]!);
    if (this.usesFrozen(me, tokens)) return fail('That tile is frozen by Blizzard until your turn ends.');
    let said: string;

    /*
     * An attack is aimed at another player, chosen by piece. In a game of three or more,
     * not the one the last attack was aimed at. A Flame Shield turns it aside: the shield
     * is spent, so is the attack, and nothing else happens.
     */
    let victim: Seat | undefined;
    if (ability.target === 'player') {
      victim = this.state.seats.find((s) => s.character === target);
      if (!victim || victim === me) return fail(`Pick another player to aim ${ability.name} at.`);
      if (victim.conceded) return fail(`${victim.name} has conceded. Pick somebody still playing.`);
      if (ability.attack && this.state.seats.length >= 3 && this.state.lastTarget === victim.character) {
        return fail(`${victim.name} was the last one attacked. Pick somebody else.`);
      }
    }
    const attacked = (score = 0, fizzled = false): void => {
      this.state.history.push({
        player: me.name,
        character: me.character,
        kind: 'ability',
        words: [],
        score,
        at: new Date().toISOString(),
        attack: { power: ability.id, on: victim!.character, ...(fizzled ? { fizzled: true } : {}) },
      });
      this.state.lastTarget = victim!.character;
    };

    if (ability.attack && victim?.shielded) {
      delete victim.shielded;
      attacked(0, true);
      said = 'but a Flame Shield turned it aside';
    } else switch (ability.id) {
      case 'leap': {
        if (this.state.bag.length < tokens.length) return fail('The bag is too low to leap.');
        const kept = me.rack.filter((_, i) => !chosen.includes(i));
        this.state.bag = shuffle([...this.state.bag, ...tokens]);
        const fresh = this.state.bag.splice(0, tokens.length);
        me.rack = [...kept, ...fresh];
        this.noteDraws(me, fresh);
        said = `threw back ${tokens.length === 1 ? 'a tile' : 'two tiles'} for fresh ones`;
        break;
      }
      case 'fetch': {
        const letter = letterOf(tokens[0]!);
        if (!/^[A-Z]$/.test(letter)) return fail('Fetch needs a lettered tile, not a blank.');
        const wantVowel = !VOWELS.has(letter);
        const matches = this.state.bag
          .map((t, i) => ({ t, i }))
          .filter(({ t }) => /^[A-Z]$/.test(letterOf(t)) && VOWELS.has(letterOf(t)) === wantVowel);
        const kind = wantVowel ? 'vowel' : 'consonant';
        if (matches.length === 0) return fail(`There is no ${kind} left in the bag to fetch.`);
        const pick = matches[Math.floor(Math.random() * matches.length)]!;
        this.state.bag.splice(pick.i, 1);
        me.rack[chosen[0]!] = pick.t;
        this.state.bag = shuffle([...this.state.bag, tokens[0]!]);
        this.noteDraws(me, [pick.t]);
        said = `fetched a ${kind}`;
        break;
      }
      case 'rummage': {
        const others = this.state.seats.filter((s) => s !== me && s.rack.length > 0);
        if (others.length === 0) return fail('Nobody else has a tile to trade.');
        const leader = others.reduce((a, b) => (b.score > a.score ? b : a));
        const from = Math.floor(Math.random() * leader.rack.length);
        const taken = leader.rack[from]!;
        leader.rack[from] = tokens[0]!;
        me.rack[chosen[0]!] = taken;
        this.noteDraws(me, [taken]);
        this.noteDraws(leader, [tokens[0]!]);
        said = `rummaged through ${leader.name}'s rack and swapped a tile`;
        break;
      }
      case 'forge': {
        const plain = tokens[0]!;
        if (!/^[A-Z]$/.test(plain)) {
          return fail('Forge needs a plain lettered tile: not a blank, and not one already charmed.');
        }
        /*
         * A gamble that is not already somewhere in this game, so the forge never makes a
         * second copy of a charm that is in a rack, in the bag or on the board. If every
         * gamble is already out, it picks from all of them rather than refusing.
         */
        const inPlay = new Set<string>();
        for (const t of [...this.state.bag, ...this.state.seats.flatMap((seat) => seat.rack)]) {
          const c = charmOf(t);
          if (c) inPlay.add(c);
        }
        for (const t of this.state.board) if (t?.charm) inPlay.add(t.charm);
        const gambles = COMPLEX_CHARM_IDS.filter((id) => TILE_CHARMS[id].kind === 'gamble');
        const fresh = gambles.filter((id) => !inPlay.has(id));
        const pool = fresh.length > 0 ? fresh : gambles;
        const charm = pool[Math.floor(Math.random() * pool.length)]!;
        const charmed = charmToken(plain, charm);
        me.rack[chosen[0]!] = charmed;
        this.noteDraws(me, [charmed]);
        said = `forged a charm onto ${article(plain)} ${plain}`;
        break;
      }
      case 'devour': {
        /*
         * The tile is eaten: it leaves the game rather than going back to the bag, and a
         * replacement is drawn if there is one. The points are the letter, plus half of
         * what the charm on it pays at its best — the charm itself never fires.
         */
        const eaten = tokens[0]!;
        const letter = letterOf(eaten);
        const charm = charmOf(eaten);
        const points = (letter === '?' ? 0 : (LETTER_VALUES[letter] ?? 0)) + devourBonus(charm);
        me.rack.splice(chosen[0]!, 1);
        const drawn = this.state.bag.splice(0, 1);
        me.rack.push(...drawn);
        this.noteDraws(me, drawn);
        me.score += points;
        /*
         * On the record, because it scores. Its own kind, because it is not a turn: the
         * turn does not pass, the scoreless count is not touched, and everything that
         * counts turns skips it.
         */
        this.state.history.push({
          player: me.name,
          character: me.character,
          kind: 'ability',
          words: [],
          score: points,
          at: new Date().toISOString(),
          placed: letter === '?' ? '?' : letter,
          ...(charm ? { charms: [charm] } : {}),
        });
        const what = charm ? `${TILE_CHARMS[charm].name.toLowerCase()} ${letter}` : letter === '?' ? 'blank' : letter;
        said = `ate ${charm || letter !== '?' ? article(letter) : 'a'} ${what} for ${points}${drawn.length ? ' and drew another' : ''}`;
        break;
      }
      case 'temper':
      case 'gild':
      case 'seal': {
        /*
         * Three ways to improve a tile, each an old boon the bag no longer deals: Temper
         * doubles its letter, Gild adds ten to the play, Seal doubles the word it lands
         * in. The scorer has always known how to score them (see TILE_CHARMS).
         */
        const plain = tokens[0]!;
        if (!/^[A-Z]$/.test(plain)) {
          return fail(`${ability.name} needs a plain lettered tile: not a blank, and not one already charmed.`);
        }
        const charm = ability.id === 'temper' ? 'holo' : ability.id === 'gild' ? 'gilded' : 'sealed';
        const charmed = charmToken(plain, charm);
        me.rack[chosen[0]!] = charmed;
        this.noteDraws(me, [charmed]);
        said = `${ability.id === 'temper' ? 'tempered' : ability.id === 'gild' ? 'gilded' : 'sealed'} ${article(plain)} ${plain}`;
        break;
      }
      case 'compost': {
        if (this.state.bag.length < tokens.length) return fail('The bag is too low to compost.');
        const kept = me.rack.filter((_, i) => !chosen.includes(i));
        this.state.bag = shuffle([...this.state.bag, ...tokens]);
        const fresh = this.state.bag.splice(0, tokens.length);
        me.rack = [...kept, ...fresh];
        this.noteDraws(me, fresh);
        said = `composted ${tokens.length === 1 ? 'a tile' : `${tokens.length} tiles`} for fresh ones`;
        break;
      }
      case 'cleanse': {
        const token = tokens[0]!;
        const charm = charmOf(token);
        if (!charm) return fail('Cleanse needs a charmed tile; that one is already plain.');
        me.rack[chosen[0]!] = letterOf(token);
        said = `scrubbed the ${TILE_CHARMS[charm].name.toLowerCase()} off ${article(letterOf(token))} ${letterOf(token)}`;
        break;
      }
      case 'prospect': {
        const worth = (t: string) => (letterOf(t) === '?' ? 0 : (LETTER_VALUES[letterOf(t)] ?? 0));
        if (this.state.bag.length === 0) return fail('The bag is empty.');
        let best = 0;
        this.state.bag.forEach((t, i) => {
          if (worth(t) > worth(this.state.bag[best]!)) best = i;
        });
        const dug = this.state.bag.splice(best, 1)[0]!;
        me.rack[chosen[0]!] = dug;
        this.state.bag = shuffle([...this.state.bag, tokens[0]!]);
        this.noteDraws(me, [dug]);
        said = `dug ${article(letterOf(dug))} ${letterOf(dug)} out of the bag`;
        break;
      }
      case 'erase': {
        /*
         * A square, not a tile. The game's own layout of premiums is a thin overlay on
         * the printed board (see premiumsFor), so rubbing one out is writing a plain
         * square into that overlay: it stays rubbed out for the rest of the game, and
         * the board draws it plain because the board draws that layout.
         */
        if (square === undefined || !Number.isInteger(square) || square < 0 || square >= BOARD_SIZE * BOARD_SIZE) {
          return fail('Pick a square on the board to erase.');
        }
        if (this.state.board[square]) return fail('That square has a tile on it. Pick one nobody has played on.');
        const layout = premiumsFor(this.state.specials);
        const premium = layout[square]!;
        if (premium === '.') return fail('That square is plain already.');
        if (!this.state.specials) this.state.specials = {};
        this.state.specials[String(square)] = '.';
        const names: Record<string, string> = {
          d: 'double letter score', t: 'triple letter score', D: 'double word score', T: 'triple word score',
          '*': 'centre star', q: 'quadruple letter score', Q: 'quadruple word score', h: 'half letter score',
          H: 'half word score',
        };
        said = `rubbed out the ${names[premium] ?? 'bonus'} at row ${Math.floor(square / BOARD_SIZE) + 1}, column ${(square % BOARD_SIZE) + 1}`;
        break;
      }
      case 'lantern': {
        if (me.peek) return fail('Your lantern is already lit this turn.');
        me.peek = this.state.seats
          .filter((seat) => seat !== me)
          .map((seat) => ({ name: seat.name, character: seat.character, rack: [...seat.rack] }));
        said = 'lit a lantern over everybody else\'s tiles';
        break;
      }
      case 'windfall': {
        const points = 12;
        me.score += points;
        this.state.history.push({
          player: me.name,
          character: me.character,
          kind: 'ability',
          words: [],
          score: points,
          at: new Date().toISOString(),
        });
        said = `came into ${points} points`;
        break;
      }
      case 'curiosity': {
        if (this.state.bag.length === 0) return fail('The bag is empty.');
        const drawn = this.state.bag.splice(0, 1);
        me.rack.push(...drawn);
        this.noteDraws(me, drawn);
        said = 'drew an eighth tile';
        break;
      }
      case 'deathcoil': {
        const v = victim!;
        v.score -= DEATH_COIL_POINTS;
        me.score += DEATH_COIL_POINTS;
        attacked(DEATH_COIL_POINTS);
        // What the target lost, on their own line of the record, so their total adds up.
        this.state.history.push({
          player: v.name,
          character: v.character,
          kind: 'ability',
          words: [],
          score: -DEATH_COIL_POINTS,
          at: new Date().toISOString(),
          attack: { power: ability.id, by: me.character },
        });
        said = `drained ${DEATH_COIL_POINTS} points`;
        break;
      }
      case 'sapper': {
        const v = victim!;
        if (v.rack.length === 0) return fail(`${v.name} has no tiles to blow up.`);
        const at = Math.floor(Math.random() * v.rack.length);
        const blown = v.rack.splice(at, 1)[0]!;
        if (v.frozen === blown && !v.rack.includes(blown)) delete v.frozen;
        // Back into the bag, shuffled in before they draw, so the game keeps every tile.
        this.state.bag = shuffle([...this.state.bag, blown]);
        const drawn = this.state.bag.splice(0, 1);
        v.rack.push(...drawn);
        this.noteDraws(v, drawn);
        attacked();
        said = 'blew up one of their tiles';
        break;
      }
      case 'hex': {
        const v = victim!;
        const plain = v.rack.map((t, i) => ({ t, i })).filter(({ t }) => /^[A-Z]$/.test(t));
        if (plain.length === 0) return fail(`${v.name} has no plain tile to curse.`);
        const { t, i } = plain[Math.floor(Math.random() * plain.length)]!;
        const curse = HEX_CURSES[Math.floor(Math.random() * HEX_CURSES.length)]!;
        v.rack[i] = charmToken(t, curse);
        if (v.frozen === t && !v.rack.includes(t)) v.frozen = v.rack[i];
        attacked();
        said = 'laid a curse on one of their tiles';
        break;
      }
      case 'blizzard': {
        const v = victim!;
        if (v.rack.length === 0) return fail(`${v.name} has no tiles to freeze.`);
        v.frozen = v.rack[Math.floor(Math.random() * v.rack.length)]!;
        attacked();
        said = 'froze one of their tiles until their turn ends';
        break;
      }
      case 'flameshield': {
        if (me.shielded) return fail('Your Flame Shield is already up.');
        me.shielded = true;
        said = 'raised a Flame Shield against the next attack';
        break;
      }
    }

    me.abilityUses = (me.abilityUses ?? (me.abilityUsed ? 1 : 0)) + 1;
    me.lastSeen = Date.now();
    if (!this.state.chat) this.state.chat = [];
    this.state.chat.push({
      id: randomUUID(),
      character: me.character,
      name: me.name,
      text: `used ${ability.name}${victim ? ` on ${victim.name}` : ''}: ${said}.`,
      at: new Date().toISOString(),
      ability: ability.id,
    });
    if (this.state.chat.length > CHAT_KEEP) this.state.chat.splice(0, this.state.chat.length - CHAT_KEEP);
    logger.info(`scrabble: ${me.name} used ${ability.name} on table ${this.table}`);
    this.persist();
    return this.view(token);
  }

  /**
   * A power for every seat in a game that started before powers were dealt.
   *
   * The live game at the time of the change had none, and taking everybody's power away
   * mid-game to tidy the code would be a poor trade. Seats that already hold one keep it.
   */
  private ensureAbilities(): void {
    // A game started with powers switched off is meant to have none.
    if (this.state.phase !== 'playing' || !this.settings().powers || this.state.mode === 'wordsmith') return;
    const missing = this.state.seats.filter((seat) => !seat.ability);
    if (missing.length === 0) return;
    const taken = new Set(this.state.seats.map((seat) => seat.ability).filter(Boolean));
    const pack = abilityPack(this.table);
    const spare = dealAbilities(pack.length, Math.random, pack).filter((id) => !taken.has(id));
    missing.forEach((seat, i) => {
      seat.ability = spare[i];
    });
    this.persist();
  }

  /**
   * Whether these tiles, all from this player's rack, would include their frozen one:
   * only if every copy of it on the rack is among them, since Blizzard freezes one tile
   * and an identical one beside it is free.
   */
  private usesFrozen(seat: Seat, tokens: readonly string[]): boolean {
    if (!seat.frozen) return false;
    const using = tokens.filter((t) => t === seat.frozen).length;
    return using > 0 && seat.rack.filter((t) => t === seat.frozen).length - using < 1;
  }

  /** The name a piece is shown by: its player's, or failing that the piece's own. */
  private nameOf(character: string): string {
    return this.state.seats.find((s) => s.character === character)?.name ?? characterById(character)?.label ?? character;
  }

  /** Uses of their ability left this game. */
  private usesLeft(seat: Seat): number {
    const earned = abilityUses(seat.ability ? ABILITIES[seat.ability] : undefined, this.lettersLaid(seat));
    const spent = seat.abilityUses ?? (seat.abilityUsed ? 1 : 0);
    return Math.max(0, earned - spent);
  }

  /**
   * Tiles this player has put on the board all game, which is what charges their power.
   *
   * Counted from the moves rather than kept on the seat: the history already records
   * what each play laid down, and a second tally would be one more thing to keep in
   * step with it. Moves from before plays recorded their tiles count as nothing, which
   * only affects games that were already going when this arrived.
   */
  private lettersLaid(seat: Seat): number {
    return this.state.history
      .filter((m) => m.character === seat.character && m.kind === 'play')
      .reduce((sum, m) => sum + (m.placed?.length ?? 0), 0);
  }

  private countScoreless(reason: string): void {
    this.state.scoreless += 1;
    if (this.state.scoreless >= SCORELESS_LIMIT) {
      if (this.state.mode !== 'wordsmith') {
        for (const seat of this.state.seats) seat.score -= rackValue(seat.rack);
      }
      this.finish(reason);
    } else {
      this.advance();
    }
  }

  /**
   * Remember when charmed tiles reached a rack, for Hot potato.
   *
   * By the move count at the time rather than a clock, because "turns you kept it" is
   * counted in your own turns: a tile drawn before a long lunch is still on its first.
   */
  private noteDraws(seat: Seat, tokens: readonly string[]): void {
    if (!this.state.drawn) this.state.drawn = {};
    for (const token of tokens) {
      if (charmOf(token)) this.state.drawn[token] = { holder: seat.character, afterTurn: this.state.history.length };
    }
  }

  /**
   * For each charmed tile on a rack, which of its holder's own turns this is since it
   * was drawn: 1 on the first. A tile with no note (drawn before notes were kept)
   * counts as fresh, which is the kind way to be wrong.
   */
  private heldTurns(seat: Seat): Partial<Record<TileCharmId, number>> {
    const out: Partial<Record<TileCharmId, number>> = {};
    for (const token of seat.rack) {
      const charm = charmOf(token);
      if (!charm) continue;
      const note = this.state.drawn?.[token];
      const since = note && note.holder === seat.character ? note.afterTurn : this.state.history.length;
      // Devour goes in the history but is not a turn, so it does not age a held tile.
      out[charm] = this.state.history
        .slice(since)
        .filter((m) => m.character === seat.character && m.kind !== 'ability').length + 1;
    }
    return out;
  }

  private advance(): void {
    // What Lantern showed was for the turn it was lit in, and a new turn has all its tries.
    for (const seat of this.state.seats) delete seat.peek;
    delete this.state.misses;
    // A tile frozen by Blizzard thaws when its owner's turn ends.
    const ending = this.state.seats[this.state.turn];
    if (ending) delete ending.frozen;
    // Round to the next player still in the game: one who has conceded has no turns.
    const n = this.state.seats.length;
    let next = this.state.turn;
    for (let i = 0; i < n; i += 1) {
      next = (next + 1) % n;
      if (!this.state.seats[next]!.conceded) break;
    }
    this.state.turn = next;
  }

  private finish(reason: string): void {
    this.state.phase = 'over';
    this.state.turn = -1;
    this.state.endedBecause = reason;
    const best = [...this.state.seats].sort((a, b) => b.score - a.score);
    logger.info(
      `scrabble: game over (${reason}) — ${best
        .map((s) => `${s.name} ${s.score}`)
        .join(', ')}`,
    );
    this.fileGame();
  }

  /**
   * Put this game on the record.
   *
   * Called when a game ends and when one is reset part way through, and safe to call
   * twice: the game carries a flag once filed, saved with the rest of the table, so a
   * finished game that is then reset (or a server restarted between the two) is still
   * only filed once. The callers persist straight after, which is what saves the flag.
   *
   * The score series is taken here rather than rebuilt later, because it is worked out
   * with the part-of-speech and language tables, which a records page should not need.
   */
  private fileGame(endedAt = new Date().toISOString()): void {
    if (!this.archive || this.state.archived || this.state.seats.length === 0) return;
    const id = this.state.gameId ?? randomUUID();
    this.archive.add({
      id,
      table: this.table,
      startedAt: this.state.startedAt ?? this.state.history[0]?.at ?? endedAt,
      endedAt,
      finished: this.state.phase === 'over',
      endedBecause: this.state.endedBecause,
      seats: this.state.seats.map((s) => ({
        character: s.character,
        name: s.name,
        score: s.score,
        words: s.words ?? 0,
        best: s.best ?? 0,
        barren: s.barren ?? 0,
      })),
      history: this.state.history,
      scores: this.scoreSeries(),
      board: this.state.board,
    });
    this.state.gameId = id;
    this.state.archived = true;
  }
}

/**
 * "an F", "a Q".
 *
 * Goes by how the letter is said aloud, not by whether it is a vowel — F, H, L,
 * M, N, R, S and X all begin with a vowel sound when named.
 */
const article = (letter: string): string =>
  'AEFHILMNORSX'.includes(letter) ? 'an' : 'a';

/** Fisher-Yates. Returns a new array; the caller's order is never meaningful. */
function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
