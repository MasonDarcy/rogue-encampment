/**
 * The Scrabble table.
 *
 * Polls rather than holding a socket: a board game's state changes about once a
 * minute, and two seconds of latency is invisible to the players. The server is
 * the only authority — this component never scores anything or decides whose turn
 * it is, it just shows what it is told and posts intents. That matters because
 * the rack it holds is the only rack it is allowed to see.
 *
 * Tiles can be dragged or tapped, and both work the same on a mouse and on a
 * finger because the drag is built on Pointer Events rather than HTML5 drag and
 * drop. That is not a preference: `dragstart` never fires from a touch, so an
 * HTML5 implementation would have left the tablet with no way to move a tile at
 * all. Tap-to-select then tap-a-square is kept alongside it — it is the more
 * reliable gesture on a small screen and the only one that works from a keyboard.
 */

import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Placement, ScrabbleState, TableSettings } from '@baseball/shared';
import {
  CHARM_COUNT_MAX,
  CHARM_COUNT_MIN,
  BOT_LEVELS,
  MAX_SEATS,
  parrotAllowed,
  SETTING_LIST,
  SMITH_CHARMS,
  checkMove,
  SQUARE_POINTS,
  NOT_WITH_WORDSMITH,
  BOARD_SIZE,
  LETTER_VALUES,
  TABLE_NAMES,
  bloomerWorth,
  potatoWorth,
  quickdrawWorth,
  underdogWorth,
  TILE_CHARMS,
  abilityFor,
  abilityNote,
  characterById,
  premiumsFor,
  charactersFor,
  isWarcraft,
  pieceName,
  TRIES_PER_TURN,
  type TableId,
  type TileCharmId,
  charmOf,
  idx,
  letterOf,
} from '@baseball/shared';

import { audio } from '../lib/sound.js';

import { CharacterSprite } from './CharacterSprite.js';
import { CharmHelpButton } from './CharmHelp.js';
import { LawnLife, LawnScenery, LawnWalkers } from './LawnLife.js';
import { LawnPieces } from './LawnPieces.js';
import { WarcraftField } from './WarcraftField.js';
import { DemoControls, storedWarSpeed } from './DemoControls.js';
import { LawnStream } from './LawnStream.js';
import { NightLetters } from './NightLetters.js';
import { GameStats } from './GameStats.js';
import { TableChat } from './TableChat.js';
import { Activities } from './Activities.js';
import { ScoreGarden } from './ScoreGarden.js';
import { ScoreGraph } from './ScoreGraph.js';
import { VictoryBloom } from './VictoryBloom.js';
import { Wildflowers } from './Wildflowers.js';
import { Definition, WordLog } from './WordLog.js';
import { zoneFor, type Zone } from '../lib/azeroth.js';

/** How often to ask the server what happened. */
const POLL_MS = 2000;

/**
 * Whether this is a phone-sized screen, kept in sync with the stylesheet's
 * 700px cutoff (the same one the mode tabs use).
 *
 * A hook rather than CSS hiding, because the phone does not just restyle the
 * table — it reorders it. The board and the rack become neighbours, and the
 * word log, the meaning panel and the gardens move below the rack: reading
 * matter yields to playing matter. Those panels render in a different place in
 * the tree, which only React can decide.
 */
export function useIsPhone(): boolean {
  const [phone, setPhone] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)');
    const onChange = () => setPhone(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return phone;
}

/**
 * Where this tab remembers its seat.
 *
 * Normally one key, so a refresh returns you to your own seat. Add `?seat=2` to
 * the URL and the tab uses its own key instead, which makes two ordinary tabs in
 * one browser two different players — the alternative was an incognito window
 * per player, which is a lot of ceremony for testing a two-handed game alone.
 *
 * Harmless in real use: without the parameter nothing changes.
 */
function tokenKey(table: TableId): string {
  // Campfire: one seat per game, keyed by the activity's id (see campfire.tsx).
  if ((globalThis as { __sbGame?: number }).__sbGame) return `campfire-scrabble-${(globalThis as { __sbGame?: number }).__sbGame}`;
  const slot = new URLSearchParams(window.location.search).get('seat');
  const base = slot && /^[0-9]{1,2}$/.test(slot) ? `scrabble-token-${slot}` : 'scrabble-token';
  /*
   * A seat is per table, so the key has to be too. The first table keeps the plain
   * key it has always used, which means anybody already sitting at it stays sitting
   * at it — a new key would have quietly turned both players into spectators of their
   * own game.
   */
  return table === 'a' ? base : `${base}-${table}`;
}

/**
 * The charge meter: how close a player is to their next use of their power.
 *
 * Letters laid fill the bar; a full one is a use in hand, and the meter crackles while
 * any are. Drawn for every seat, so the table can see somebody's power coming.
 */
function ChargeMeter({
  charge,
  ready,
  label,
}: {
  charge: { letters: number; need: number };
  ready: number;
  label: string;
}) {
  const filled = ready > 0 ? 1 : charge.letters / charge.need;
  return (
    <span
      className={ready > 0 ? 'charge is-ready' : 'charge'}
      role="img"
      aria-label={
        ready > 0
          ? `${label}: ${ready} use${ready === 1 ? '' : 's'} charged`
          : `${label}: ${charge.letters} of ${charge.need} letters towards the next use`
      }
    >
      <span className="charge-bar">
        <span className="charge-fill" style={{ width: `${Math.round(filled * 100)}%` }} />
      </span>
      {ready > 0 && <span className="charge-count">{ready > 1 ? `×${ready}` : '✦'}</span>}
    </span>
  );
}

/**
 * Open another window holding its own seat.
 *
 * Seats are remembered per `?seat=` slot, so this walks up to the first slot this
 * browser has not already claimed and opens the app there. It exists because
 * testing a two-handed game alone otherwise means an incognito window, and
 * because two people sharing one tablet is a real way this will get played.
 */
/**
 * The check before the start: who is about to play. A game cannot take on another
 * player once it begins, and people kept starting before everybody had sat down, so
 * the button asks first, showing each seat in play order with anybody who seems to
 * have wandered off marked.
 */
/** What a game is played with, in a sentence: "Plain Scrabble" when nothing is on. */
function settingsSaid(settings: TableSettings): string {
  return (
    gameSaid(settings) +
    (settings.charms ? ` ${settings.charmCount} charmed tiles in the bag.` : '') +
    (settings.fines ? ' Trying a non-word costs a point.' : '')
  );
}

/**
 * How many charmed tiles the next game has. Sent when the slider is let go rather than
 * as it moves: a save disables the settings while it runs, which would end the drag.
 */
function CharmCountSlider({ value, onCommit }: { value: number; onCommit: (count: number) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (draft !== value) onCommit(draft);
  };
  return (
    <label className="game-setting-slider" htmlFor="setting-charm-count">
      <span>
        <strong>{draft}</strong> charmed tiles <span className="muted">of about 100 in the bag</span>
      </span>
      <input
        type="range"
        id="setting-charm-count"
        min={CHARM_COUNT_MIN}
        max={CHARM_COUNT_MAX}
        step={2}
        value={draft}
        onChange={(e) => setDraft(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
    </label>
  );
}

function gameSaid(settings: TableSettings): string {
  if (settings.wordsmith) {
    return `Wordsmith scoring: words score for length and rarity, not their letters. ${
      settings.charms ? 'Charmed tiles worth a point or two. No powers' : 'No powers or charmed tiles'
    }${settings.specials ? ', special squares on' : ', the printed board'}.`;
  }
  const classic = SETTING_LIST.filter((x) => x.id !== 'wordsmith' && x.id !== 'fines');
  const on = classic.filter((x) => settings[x.id]).map((x) => x.label.toLowerCase());
  if (on.length === 0) return 'Plain Scrabble: no powers, no charmed or shiny tiles, the printed board.';
  if (on.length === classic.length) return 'Everything on: powers, charmed and shiny tiles, special squares.';
  const off = classic.filter((x) => !settings[x.id]).map((x) => x.label.toLowerCase());
  const list = (xs: string[]) => (xs.length === 1 ? xs[0]! : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  return `With ${list(on)}. No ${list(off)}.`;
}

function StartCheck({
  seats,
  yourSeat,
  settings,
  onStart,
  onClose,
}: {
  seats: ScrabbleState['seats'];
  yourSeat: number;
  settings: TableSettings;
  onStart: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const away = seats.filter((s) => !s.connected).length;

  return (
    <dialog
      ref={ref}
      className="charm-help start-check"
      aria-labelledby="start-check-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="charm-help-card">
        <h3 id="start-check-title">
          Start with these {['two', 'three', 'four', 'five', 'six', 'seven', 'eight'][seats.length - 2] ?? seats.length}?
        </h3>
        <p className="start-check-note">Nobody else can join once the game begins. Is everybody here?</p>
        <p className="start-check-note">{settingsSaid(settings)}</p>
        <ol className="start-check-seats">
          {seats.map((seat, i) => (
            <li key={seat.character} className={seat.connected ? '' : 'is-away'}>
              <CharacterSprite character={seat.character} size={40} />
              <span className="start-check-name">
                {seat.name}
                {i === yourSeat && <span className="start-check-tag">you</span>}
              </span>
              {!seat.connected && <span className="start-check-tag is-away">not here right now</span>}
            </li>
          ))}
        </ol>
        {away > 0 && (
          <p className="start-check-note">
            {away === 1 ? 'One player looks' : `${away} players look`} to have left the page. They can still take
            their turns when they come back.
          </p>
        )}
        <div className="scrabble-actions">
          <button
            type="button"
            onClick={() => {
              onStart();
              ref.current?.close();
            }}
          >
            Start the game
          </button>
          {/* autoFocus: Enter or a quick second tap waits, it does not start. */}
          <button type="button" className="ghost-btn" autoFocus onClick={() => ref.current?.close()}>
            Wait for more players
          </button>
        </div>
      </div>
    </dialog>
  );
}

function openSecondWindow(): void {
  let slot = 2;
  while (slot < 20 && localStorage.getItem(`scrabble-token-${slot}`)) slot += 1;
  window.open(`${window.location.pathname}?seat=${slot}`, `scrabble-seat-${slot}`);
}

/**
 * Which board square is under a screen point, if any.
 *
 * At module scope rather than inside the component because it needs nothing from
 * it, and because a function the drag effect closes over must exist whether or
 * not that render reached the bottom of the component.
 */
/** Which rack slot is under a screen point, if any. */
function rackSlotAt(x: number, y: number): number | null {
  const cell = document.elementFromPoint(x, y)?.closest('[data-rack]');
  if (!cell) return null;
  const slot = Number((cell as HTMLElement).dataset.rack);
  return Number.isInteger(slot) ? slot : null;
}

function squareAt(x: number, y: number): Target | null {
  const cell = document.elementFromPoint(x, y)?.closest('[data-row]');
  if (!cell) return null;
  const row = Number((cell as HTMLElement).dataset.row);
  const col = Number((cell as HTMLElement).dataset.col);
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null;

  // The square's own rect, so the dragged tile can settle onto it rather than
  // hovering somewhere near it.
  const box = cell.getBoundingClientRect();
  return {
    row,
    col,
    cx: box.left + box.width / 2,
    cy: box.top + box.height / 2,
    size: box.width,
  };
}

interface Pending extends Placement {
  /** Index in the rack this came from, so recalling puts it back. */
  fromRack: number;
}

/**
 * Where a dragged tile came from.
 *
 * A tile already on the board but not yet committed can be picked up and moved
 * again, which is the difference between placing a word and typing one — you can
 * change your mind about a letter without taking the whole thing back.
 */
type DragSource =
  | { kind: 'rack'; rackIndex: number }
  | { kind: 'board'; row: number; col: number; rackIndex: number };

/** A square under the pointer, with where it is on screen. */
interface Target {
  row: number;
  col: number;
  cx: number;
  cy: number;
  size: number;
}

/**
 * What React needs to know about a drag.
 *
 * Only things that change a handful of times per drag. The pointer position is
 * deliberately *not* here: putting it in state re-rendered all 225 squares, the
 * rack and the score gardens on every pointermove, which made dragging visibly
 * lag on a machine that has a ballpark to draw as well. Position lives in a ref
 * and is written straight to the element's style.
 */
interface Drag {
  source: DragSource;
  letter: string;
  blank: boolean;
  /** True once the pointer has travelled far enough to be a drag, not a tap. */
  moved: boolean;
}

/** The parts that change every frame, kept out of React entirely. */
interface Live {
  x: number;
  y: number;
  /** Smoothed pointer speed, px per ms. Drives the homing behaviour. */
  speed: number;
  lastAt: number;
  over: Target | null;
  /** When the square under the pointer was last looked up. */
  probedAt: number;
  /** The lifted tile's rendered size in px, measured when the drag began. */
  base: number;
}

/**
 * Fallback rack tile size in pixels.
 *
 * A drag measures the tile it actually lifted, because the stylesheet sizes
 * tiles to the screen — on a phone they are a good deal smaller than on a
 * desktop, and a hardcoded 42 made the floating tile visibly grow the moment
 * it was picked up. This is only the answer when that measurement fails.
 */
const RACK_TILE_PX = 42;

/**
 * Pointer speed at which the tile is drawn full size.
 *
 * Above this the tile is being carried; below it the player is aiming, and it
 * shrinks and lifts clear so they can see the square underneath. Slowing down is
 * what "homing in" actually looks like in the pointer data — proximity to a
 * square is a worse signal, because every point on a fifteen-by-fifteen grid is
 * close to some square.
 */
const CARRY_SPEED = 0.55;

/**
 * How far a settling tile moves onto its square.
 *
 * Not all the way: it stops just short of a perfect fit, so a tile hovering over a
 * square still reads as hovering. An earlier version lifted the tile *above* the
 * square as it shrank, which put the thing being aimed and the thing being aimed
 * at in two different places — the opposite of helpful.
 */
const SETTLE = 0.86;

/**
 * What each premium square says, as the printed board says it.
 *
 * Spelled out over three lines rather than abbreviated to "2xL". That is how the
 * real board reads and it needs no learning — but it does mean very small type at
 * fifteen squares across, which is equally true of the board on the table.
 */
const PREMIUM_WORDS: Record<string, string[]> = {
  d: ['DOUBLE', 'LETTER', 'SCORE'],
  t: ['TRIPLE', 'LETTER', 'SCORE'],
  D: ['DOUBLE', 'WORD', 'SCORE'],
  T: ['TRIPLE', 'WORD', 'SCORE'],
  '*': ['★'],
  q: ['QUAD', 'LETTER', 'SCORE'],
  Q: ['QUAD', 'WORD', 'SCORE'],
  h: ['HALF', 'LETTER', 'SCORE'],
  H: ['HALF', 'WORD', 'SCORE'],
};

/**
 * The premium squares in a Wordsmith game, where nothing is multiplied: flat points for
 * a tile laid on one (SQUARE_POINTS in the shared module), spelled out in the printed
 * board's own small capitals, so it still looks like a Scrabble board. The star stays a
 * star, as it is on the printed board.
 */
const NUMBER_SAID: Record<number, string> = { 1: 'ONE', 2: 'TWO', 3: 'THREE', 5: 'FIVE', 7: 'SEVEN' };
const SMITH_WORDS: Partial<Record<string, string[]>> = Object.fromEntries(
  Object.entries(SQUARE_POINTS).map(([code, n]) => {
    const words = [NUMBER_SAID[Math.abs(n)] ?? String(Math.abs(n)), Math.abs(n) === 1 ? 'POINT' : 'POINTS'];
    return [code, code === '*' ? ['★'] : n < 0 ? ['LOSE', ...words] : words];
  }),
);
const smithSpoken: Partial<Record<string, string>> = Object.fromEntries(
  Object.entries(SQUARE_POINTS).map(([code, n]) => [
    code,
    `${code === '*' ? 'centre star, ' : ''}${n > 0 ? `${n} point${n === 1 ? '' : 's'} for` : `${-n} point${n === -1 ? '' : 's'} off for`} a tile laid here`,
  ]),
);

/** The same thing as a sentence, for a screen reader. */
const premiumSpoken: Record<string, string> = {
  d: 'double letter score',
  t: 'triple letter score',
  D: 'double word score',
  T: 'triple word score',
  '*': 'centre star, double word score',
  q: 'quadruple letter score',
  Q: 'quadruple word score',
  h: 'half letter score, rounded down',
  H: 'half word score',
};

/**
 * What a tile that reads the game is worth right now, said under its rule.
 *
 * Six of the charms depend on something other than the word you are building (the
 * bag, the standings, the clock, the last play), and none of that is on the tile. The
 * rule says how the number moves; this says where it is today, with the same shared
 * arithmetic the server scores with, so the note and the score cannot disagree.
 */
function CharmWorth({ charm, state }: { charm: TileCharmId; state: ScrabbleState }) {
  const you = state.you;
  if (!you) return null;
  const sign = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
  const lastByOther = [...state.history]
    .reverse()
    .find((m) => m.kind === 'play' && m.character !== you.character && m.words.length > 0);
  const lastWord = lastByOther ? lastByOther.words.reduce((a, b) => (b.length > a.length ? b : a)) : null;

  let worth: number | null = null;
  let text: string | null = null;
  switch (charm) {
    case 'bloomer':
      worth = bloomerWorth(state.tilesInBag);
      text = `Worth ${sign(worth)} right now, with ${state.tilesInBag} in the bag.`;
      break;
    case 'underdog': {
      const mine = state.seats[you.seat]?.score ?? 0;
      worth = underdogWorth(mine, state.seats.filter((_, i) => i !== you.seat).map((s) => s.score));
      text =
        worth > 0
          ? 'You are in last place: worth +18 right now.'
          : worth < 0
            ? 'You are in first place: worth −10 right now.'
            : 'Worth nothing right now: you are neither first nor last.';
      break;
    }
    case 'potato': {
      const turn = you.heldTurns?.potato ?? 1;
      worth = potatoWorth(turn);
      text = `Worth ${sign(worth)} this turn, ${sign(potatoWorth(turn + 1))} next turn.`;
      break;
    }
    case 'rival':
      text = lastByOther
        ? `To beat: ${lastByOther.score}, for ${lastWord}. Your other charms count.`
        : 'Nothing to beat yet: worth nothing until somebody else plays.';
      break;
    case 'rhyme':
      text = lastWord
        ? `End your word in ${lastWord.slice(-2)}: the last word played was ${lastWord}.`
        : 'Nothing to rhyme with yet: worth nothing until somebody else plays.';
      break;
    case 'chain':
      text = lastWord
        ? `Start your word with ${lastWord[0]}: the last word played was ${lastWord}.`
        : 'No word to follow yet: worth nothing until somebody else plays.';
      break;
    case 'quickdraw': {
      const began = state.history[state.history.length - 1]?.at;
      if (state.phase !== 'playing' || state.turn !== you.seat) {
        text = 'The clock starts when your turn does.';
      } else if (began) {
        const seconds = Math.max(0, Math.round((Date.now() - Date.parse(began)) / 1000));
        worth = quickdrawWorth(seconds);
        text = `${seconds}s into your turn: worth ${sign(worth)} if you play now.`;
      }
      break;
    }
    default:
      return null;
  }
  if (!text) return null;
  return <span className={worth !== null && worth < 0 ? 'charm-broken' : 'charm-kept'}> {text}</span>;
}

/**
 * The Scrabble panel, at whichever table the address says (main.tsx).
 *
 * The table is fixed for the life of the page. There was once a switcher here showing
 * both tables, and it was a steady source of confusion: somebody would press it by
 * accident and find a board they had never seen, with their game apparently gone. Now
 * the family's table and the friends' are two addresses, and neither page knows the
 * other exists.
 *
 * Still keyed by the table, which costs nothing and says what is true: a different
 * table is a different component, not this one with its state edited.
 */
export function Scrabble({
  daylight = 1,
  table = 'a',
  onZone,
}: {
  daylight?: number;
  table?: TableId;
  /** On the friends' tables, told where in Azeroth the game is (lib/azeroth.ts). */
  onZone?: (zone: Zone) => void;
}) {
  return <ScrabbleTable key={table} table={table} daylight={daylight} onZone={onZone} />;
}

/**
 * The seed a friends' game's war grows from: its map, its zone. Dealt with the game; an
 * older game has none, and falls back on its special squares, which an erased square
 * changes, so not for long.
 */
const warSeedOf = (state: ScrabbleState | null): string =>
  state?.seed !== undefined
    ? `game ${state.seed}`
    : JSON.stringify(Object.entries(state?.specials ?? {}).sort()) || 'friends';

function ScrabbleTable({ daylight, table, onZone }: { daylight: number; table: TableId; onZone?: (zone: Zone) => void }) {
  // The friends' and the demo table play on the Warcraft field; the family's on the lawn.
  const warcraft = isWarcraft(table);
  // The demo table's war can be watched faster or slower (DemoControls).
  const [warSpeed, setWarSpeed] = useState(storedWarSpeed);
  const phone = useIsPhone();

  const [state, setState] = useState<ScrabbleState | null>(null);
  const [startCheck, setStartCheck] = useState(false);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(tokenKey(table)));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** Tiles put on the board but not yet submitted. */
  const [pending, setPending] = useState<Pending[]>([]);
  /** Index into the rack of the tile waiting for a square. */
  const [held, setHeld] = useState<number | null>(null);
  /** Rack indices selected for a swap. */
  const [swapping, setSwapping] = useState<number[]>([]);
  /**
   * Whether the rack is in swap mode.
   *
   * Separate from the selection because it used to be inferred from
   * `swapping.length > 0`, which meant entering the mode had to preselect a tile —
   * so the first tile was always chosen for you, and deselecting it dropped you out
   * of the mode entirely instead of leaving nothing chosen.
   */
  /**
   * The charmed tile the pointer last touched.
   *
   * Kept rather than cleared on the way out, the same way the definition panel keeps
   * the last word looked up. Clearing it would make the panel flicker empty every time
   * somebody crossed the board, and on a tablet there is no hovering at all — a tap
   * has to leave something behind or the feature does not exist there.
   */
  const [peek, setPeek] = useState<{ charm: TileCharmId; letter: string } | null>(null);
  const [swapMode, setSwapMode] = useState(false);
  /** Picking tiles for this piece's ability. The picks share `swapping`, which is only ever one mode's. */
  const [abilityMode, setAbilityMode] = useState(false);

  /**
   * Which square is under a dragged tile, as "row,col".
   *
   * A string rather than the Target object so that setting it to the same square
   * twice is a no-op — the mover runs many times per square crossed, and only the
   * crossing should cost a render.
   */
  const [overKey, setOverKey] = useState<string | null>(null);
  const overKeyRef = useRef<string | null>(null);

  /**
   * The word whose meaning is showing.
   *
   * Null means "whatever was played last", resolved at render. Storing the default
   * as null rather than as a word keeps it following the game — pick a word
   * explicitly and it stays put; otherwise the panel keeps up on its own.
   */
  const [pickedWord, setPickedWord] = useState<string | null>(null);

  /**
   * A blank waiting to be told what it is.
   *
   * The tile is not put on the board until a letter is chosen, so there is never a
   * pending placement carrying "?" — which is exactly what was being submitted, and
   * what the server was rejecting with `"?" is not a letter`.
   */
  const [blankAt, setBlankAt] = useState<
    { row: number; col: number; rackIndex: number } | null
  >(null);

  // Typing a letter is faster than hunting for it, on a keyboard at least.
  useEffect(() => {
    if (!blankAt) return;
    const onKey = (e: KeyboardEvent) => {
      // Typing into the chat box is talking, not choosing the blank's letter.
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea')) return;
      if (e.key === 'Escape') {
        setBlankAt(null);
        return;
      }
      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        e.preventDefault();
        chooseBlankRef.current(key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [blankAt]);

  /*
   * Rejections clear themselves after a few seconds.
   *
   * They used to sit in a line under the action buttons, which on a tablet is below
   * the fold — somebody would tap Play, watch nothing happen, and tap it again. The
   * message has to arrive where the eyes already are, which is the board, and it has
   * to leave on its own: a notice that needs dismissing is one more thing to do while
   * you are trying to take a turn.
   */
  useEffect(() => {
    if (!error) return undefined;
    const timer = window.setTimeout(() => setError(null), 4500);
    return () => window.clearTimeout(timer);
  }, [error]);

  const chooseBlankRef = useRef<(letter: string) => void>(() => undefined);

  /**
   * The tile currently under the pointer, if one is being dragged.
   *
   * `moved` distinguishes a drag from a tap: a finger never presses perfectly
   * still, so a few pixels of travel has to count as a tap or half the taps on a
   * tablet would be read as drags that went nowhere.
   */
  const [drag, setDrag] = useState<Drag | null>(null);

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const refresh = useCallback(async () => {
    try {
      const url = tokenRef.current
        ? `/api/scrabble?table=${table}&token=${encodeURIComponent(tokenRef.current)}`
        : `/api/scrabble?table=${table}`;
      const res = await fetch(url);
      if (!res.ok) return;
      setState((await res.json()) as ScrabbleState);
    } catch {
      // Offline or the server is restarting; the next poll will pick it up.
    }
  }, [table]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  /** Post an action, surface any refusal, and take the returned state. */
  const act = useCallback(
    async (path: string, body: Record<string, unknown> = {}) => {
      setBusy(true);
      setError(null);
      try {
        const res = await fetch(`/api/scrabble/${path}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ token: tokenRef.current, table, ...body }),
        });
        const data = (await res.json()) as ScrabbleState & { error?: string };
        if (!res.ok) {
          setError(data.error ?? 'That did not work.');
          return null;
        }
        setState(data);
        return data;
      } catch {
        setError('Could not reach the server.');
        return null;
      } finally {
        setBusy(false);
      }
    },
    /*
     * `table` is in here because this closure sends it.
     *
     * With an empty list, every action a tab took after switching tables was posted
     * against the table it had started on. Sitting at the second board and then trying
     * to play sent the move to the first one, where that token is not a seat — so the
     * answer came back "take a seat first" from a chair you were visibly sitting in,
     * and the other player's turn never arrived because the move landed elsewhere.
     *
     * The same mistake in `refresh` was fixed once already. The token dodges it by
     * living in a ref; the table does not, so it has to be declared.
     */
    [table],
  );

  // Chat goes through the same action path as a move, so a refusal shows the same way.
  const say = async (text: string): Promise<boolean> => Boolean(await act('say', { text }));
  // Conceding on your turn passes it, so anything laid out and not played goes back.
  const concedeNow = async (): Promise<void> => {
    setPending([]);
    setHeld(null);
    await act('concede');
  };
  const editChat = async (id: string, text: string): Promise<boolean> => Boolean(await act('editChat', { id, text }));
  const deleteChat = async (id: string): Promise<boolean> => Boolean(await act('deleteChat', { id }));
  const suggestWord = async (word: string): Promise<boolean> => Boolean(await act('suggestWord', { word }));

  const join = async (character: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/scrabble/join', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ character, table }),
      });
      const data = (await res.json()) as { token?: string; state?: ScrabbleState; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error ?? 'Could not take a seat.');
        return;
      }
      localStorage.setItem(tokenKey(table), data.token);
      setToken(data.token);
      tokenRef.current = data.token;
      if (data.state) setState(data.state);
    } catch {
      setError('Could not reach the server.');
    } finally {
      setBusy(false);
    }
  };

  /*
   * Turn everybody out of their seats so the pieces can be claimed again, with the game
   * left where it is. For a table where people ended up on each other's pieces.
   */
  const bump = async () => {
    if (!window.confirm('Turn everybody out of their seats so the pieces can be picked again? The board, the scores and the tiles all stay as they are.')) return;
    setPending([]);
    setHeld(null);
    setSwapping([]);
    setAbilityMode(false);
    await fetch('/api/scrabble/bump', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ table }),
    });
    localStorage.removeItem(tokenKey(table));
    setToken(null);
    tokenRef.current = null;
    void refresh();
  };

  const reset = async () => {
    if (!window.confirm('Clear the board and empty every seat?')) return;
    setPending([]);
    setHeld(null);
    setSwapping([]);
    setAbilityMode(false);
    await fetch('/api/scrabble/reset', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ table }),
    });
    localStorage.removeItem(tokenKey(table));
    setToken(null);
    tokenRef.current = null;
    void refresh();
  };

  /*
   * Drag, on window listeners rather than on the tile.
   *
   * These sit here, above the early return below, because hooks must run in the
   * same order on every render. They were originally further down next to the
   * placement code they serve, which read better and was wrong: on the first
   * render `state` is null, the component returned early, and these three hooks
   * never ran — then they did on the next render, and React refused with "more
   * hooks than during the previous render".
   *
   * Two things this arrangement buys beyond legality. Letting go anywhere — off
   * the board, off the window — still ends the drag, where a listener on the tile
   * would leave it stuck to the cursor. And the effect keys on *whether* a drag
   * is happening rather than on the drag itself, so moving the pointer does not
   * tear down and re-register both listeners on every one of sixty frames a
   * second.
   *
   * Live values are read through refs: the handlers are installed once per drag
   * and would otherwise close over the board as it was when the tile was picked
   * up, which a poll landing mid-drag could invalidate.
   */
  const dragRef = useRef(drag);
  dragRef.current = drag;
  /** Live pointer state. Written every move, never rendered from. */
  const liveRef = useRef<Live | null>(null);
  /** The floating tile's element, so its position can be set without React. */
  const floatRef = useRef<HTMLDivElement | null>(null);
  /*
   * Board and pending, for the painter to decide whether a square can take a tile.
   * Initialised empty rather than from `state`, because these are declared above
   * the guard that returns early while state is still null.
   */
  const boardRef = useRef<ScrabbleState['board']>([]);
  const pendingRef = useRef<Pending[]>([]);
  /** Whose turn it is, for the once-per-drag handlers below. Same reason. */
  const myTurnRef = useRef(false);
  const dropRef = useRef<
    (d: Drag, cell: Target | null, rackSlot: number | null) => void
  >(() => undefined);
  /** The painter, so the move handler installed once per drag calls the live one. */
  const paintRef = useRef<() => void>(() => undefined);
  const dragging = drag !== null;

  useEffect(() => {
    if (!dragging) return;
    // The element has just been mounted with no position; place it before the
    // browser paints, or it flashes at the top-left corner for one frame.
    paintRef.current();

    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      const live = liveRef.current;
      if (!d || !live) return;

      const now = performance.now();
      const dt = Math.max(1, now - live.lastAt);
      const travelled = Math.hypot(e.clientX - live.x, e.clientY - live.y);
      // Exponential smoothing, or the tile flickers between sizes on every
      // jittery sample a finger produces.
      live.speed = live.speed * 0.72 + (travelled / dt) * 0.28;
      live.x = e.clientX;
      live.y = e.clientY;
      live.lastAt = now;

      /*
       * Finding the square under the pointer means `elementFromPoint` and a
       * `getBoundingClientRect`, both of which force layout. Pointer events can
       * arrive at 240Hz on some devices, so this is capped at roughly once a frame
       * — the tile still follows the cursor every single event, it is only *which
       * square it is over* that is sampled, and no square is 4ms wide.
       */
      if (now - live.probedAt > 12) {
        live.over = squareAt(e.clientX, e.clientY);
        live.probedAt = now;
      }

      // Straight to the element: no render, no lag.
      paintRef.current();

      /*
       * React only hears about two things, and only when they change: that this
       * became a drag rather than a tap, and which square is under the pointer —
       * the latter because the square itself draws the highlight. Both are rare
       * compared with pointermove.
       */
      if (!d.moved && travelled > 6) setDrag({ ...d, moved: true });

      const key = live.over ? `${live.over.row},${live.over.col}` : null;
      if (key !== overKeyRef.current) {
        overKeyRef.current = key;
        setOverKey(key);
      }
    };

    const finish = (e: PointerEvent) => {
      const d = dragRef.current;
      setDrag(null);
      setOverKey(null);
      overKeyRef.current = null;
      liveRef.current = null;
      if (!d) return;

      if (d.moved) {
        dropRef.current(d, squareAt(e.clientX, e.clientY), rackSlotAt(e.clientX, e.clientY));
      } else if (d.source.kind === 'rack') {
        // Barely moved, so it was a tap: fall through to select-then-place —
        // but only on your own turn, or a tile would lift with nowhere to go.
        if (myTurnRef.current) {
          setHeld((current) =>
            current === (d.source as { rackIndex: number }).rackIndex
              ? null
              : (d.source as { rackIndex: number }).rackIndex,
          );
        }
      } else {
        // A tap on an uncommitted tile takes it back to the rack.
        dropRef.current(d, null, null);
      }
    };

    const cancel = () => {
      setDrag(null);
      setOverKey(null);
      overKeyRef.current = null;
      liveRef.current = null;
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [dragging]);

  // Where the war is, for the page round the table to show.
  const warSeed = warSeedOf(state);
  useEffect(() => {
    if (warcraft) onZone?.(zoneFor(warSeed));
  }, [warcraft, warSeed, onZone]);

  /*
   * Three misses at the friends' table end the turn: the tiles that were being tried go
   * back to the rack, rather than sit on the board through somebody else's turn.
   */
  const lastMove = state?.history[state.history.length - 1];
  const struckOutNow = lastMove?.struckOut === true && lastMove.character === state?.you?.character;
  useEffect(() => {
    if (!struckOutNow) return;
    setPending([]);
    setHeld(null);
  }, [struckOutNow, state?.history.length]);

  if (!state) {
    return (
      <section
        className="instrument scrabble"
        style={{ '--daylight': daylight } as React.CSSProperties}
      >
        <div className="instrument-head">
          <span className="instrument-title">Scrabble</span>
        </div>
        <p className="muted">Setting up the board…</p>
      </section>
    );
  }

  const you = state.you;
  const myTurn = you != null && state.turn === you.seat && state.phase === 'playing';
  myTurnRef.current = myTurn;
  // The rack minus whatever is currently sitting on the board unsubmitted.
  const usedFromRack = new Set(pending.map((p) => p.fromRack));

  /**
   * Move the floating tile to where the pointer is.
   *
   * Written directly to the element rather than through React. Called from the
   * pointermove handler, so it runs at whatever rate the device reports moves —
   * which is the point: the tile should be exactly where the pointer is, not one
   * render behind it.
   */
  const paint = (): void => {
    const el = floatRef.current;
    const d = dragRef.current;
    const live = liveRef.current;
    if (!el || !d || !live) return;

    const homing = Math.max(0, Math.min(1, 1 - live.speed / CARRY_SPEED));
    const target = live.over;

    // Only settle onto a square that could actually take the tile.
    const free =
      target != null &&
      boardRef.current[idx(target.row, target.col)] == null &&
      !pendingRef.current.some(
        (pp) =>
          idx(pp.row, pp.col) === idx(target.row, target.col) &&
          !(d.source.kind === 'board' && pp.row === d.source.row && pp.col === d.source.col),
      );

    const pull = free ? homing * SETTLE : 0;
    const size = live.base + ((target?.size ?? live.base) - live.base) * pull;
    const cx = live.x + ((target?.cx ?? live.x) - live.x) * pull;
    const cy =
      live.y - live.base * 0.55 * (1 - pull) + ((target?.cy ?? live.y) - live.y) * pull;

    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.classList.toggle('is-settling', pull > 0.4);
  };

  /** Begin dragging, from the rack or from an uncommitted tile on the board. */
  const beginDrag = (
    source: DragSource,
    letter: string,
    blank: boolean,
    e: React.PointerEvent,
  ) => {
    e.preventDefault();
    liveRef.current = {
      x: e.clientX,
      y: e.clientY,
      speed: 1,
      lastAt: performance.now(),
      over: squareAt(e.clientX, e.clientY),
      probedAt: performance.now(),
      base: (e.currentTarget as HTMLElement).getBoundingClientRect().width || RACK_TILE_PX,
    };
    setDrag({ source, letter, blank, moved: false });
    audio.play('tile-lift', 0.5);
  };

  /**
   * Move a tile within the rack.
   *
   * Dragging one tile onto another slides it into that position rather than
   * swapping the pair, which is what people expect from a physical rack: you pick a
   * tile up and push it in somewhere, and the rest close up behind it.
   *
   * Server-side, because the rack's order arrives with every poll — a purely local
   * reorder would be undone two seconds later. Same reason the shuffle button is a
   * request rather than a local sort.
   */
  const reorderRack = (from: number, to: number) => {
    if (!you || from === to) return;
    const order = you.rack.map((_, i) => i);
    const [moved] = order.splice(from, 1);
    order.splice(to, 0, moved!);
    void act('reorder', { order });
    /*
     * Staged tiles remember which rack slot they came from, and the slots have
     * just moved underneath them — so carry them through the same permutation.
     * Without this, rearranging while a word is half laid out greys out the
     * wrong tiles: `order` maps new position to old, so its inverse is what a
     * pending placement needs.
     */
    const inverse: number[] = [];
    order.forEach((old, now) => {
      inverse[old] = now;
    });
    setPending((prev) => prev.map((p) => ({ ...p, fromRack: inverse[p.fromRack] ?? p.fromRack })));
    audio.play('tile-set', 0.5);
  };

  /** Put a specific rack tile on a square. Shared by tapping and dragging. */
  const placeFromRack = (rackIndex: number, row: number, col: number) => {
    if (!myTurn || !you) return;
    const at = idx(row, col);
    if (state.board[at]) return;
    if (pending.some((p) => idx(p.row, p.col) === at)) return;
    if (pending.some((p) => p.fromRack === rackIndex)) return;

    const letter = you.rack[rackIndex];
    if (!letter) return;

    if (letter === '?') {
      // Ask first; the tile goes down once it has a letter.
      setBlankAt({ row, col, rackIndex });
      setHeld(null);
      return;
    }
    {
      setPending((prev) => [...prev, { row, col, letter, blank: false, fromRack: rackIndex }]);
    }
    // Sounds go through the same engine the ballpark uses, so the mute in the top
    // bar covers them and nothing ever makes noise unasked.
    audio.play('tile-set', 0.7);
    setHeld(null);
  };

  const placeAt = (row: number, col: number) => {
    if (held == null) return;
    placeFromRack(held, row, col);
  };

  /**
   * Finish a drag.
   *
   * Dropped on an empty square it goes there, whether it came from the rack or
   * from somewhere else on the board. Dropped anywhere else it goes back to the
   * rack — including onto an occupied square, because refusing the drop and
   * leaving the tile where it was is more confusing than simply undoing it.
   */
  const drop = (d: Drag, cell: Target | null, rackSlot: number | null) => {
    // Dropped back on the rack: a reorder, not a placement.
    if (rackSlot != null && d.source.kind === 'rack') {
      reorderRack(d.source.rackIndex, rackSlot);
      return;
    }
    // Off-turn, reordering is the only thing a drag may do; anything else lands
    // the tile back where it started rather than staging a play out of turn.
    if (!myTurn) return;

    const fromBoard = d.source.kind === 'board' ? d.source : null;

    // Lift it off wherever it was first, so a tile can be dropped onto the
    // square it already occupies without being refused as "taken".
    const without = fromBoard
      ? pending.filter((p) => !(p.row === fromBoard.row && p.col === fromBoard.col))
      : pending;

    if (!cell) {
      setPending(without);
      if (fromBoard) audio.play('tile-lift', 0.5);
      return;
    }

    const at = idx(cell.row, cell.col);
    const blocked =
      state.board[at] != null || without.some((p) => idx(p.row, p.col) === at);
    if (blocked) {
      setPending(without);
      return;
    }

    /*
     * A blank dragged from the rack still says "?" — it has never been asked what
     * it stands for. This was the bug: only the tap-to-place path prompted, so
     * dragging a blank submitted "?" and the server refused the whole move. One
     * dropped from elsewhere on the board already carries its chosen letter.
     */
    if (d.blank && !/^[A-Z]$/.test(d.letter)) {
      setPending(without);
      setBlankAt({ row: cell.row, col: cell.col, rackIndex: d.source.rackIndex });
      return;
    }

    setPending([
      ...without,
      {
        row: cell.row,
        col: cell.col,
        letter: d.letter,
        blank: d.blank,
        fromRack: d.source.rackIndex,
      },
    ]);
    audio.play('tile-set', 0.7);
    setHeld(null);
  };

  /** Commit the waiting blank as a given letter. */
  const chooseBlank = (letter: string): void => {
    if (!blankAt) return;
    setPending((prev) => [
      ...prev,
      {
        row: blankAt.row,
        col: blankAt.col,
        letter,
        blank: true,
        fromRack: blankAt.rackIndex,
      },
    ]);
    setBlankAt(null);
    audio.play('tile-set', 0.7);
  };

  chooseBlankRef.current = chooseBlank;

  dropRef.current = drop;
  boardRef.current = state.board;
  pendingRef.current = pending;
  paintRef.current = paint;



  const pickUp = (row: number, col: number) => {
    const at = idx(row, col);
    setPending((prev) => prev.filter((p) => idx(p.row, p.col) !== at));
    audio.play('tile-lift', 0.5);
  };

  const submit = async () => {
    const placements: Placement[] = pending.map(({ row, col, letter, blank }) => ({
      row,
      col,
      letter,
      blank,
    }));
    const before = you ? (state.seats[you.seat]?.score ?? 0) : 0;
    const next = await act('play', { placements });
    if (next) {
      setPending([]);
      setHeld(null);
      /*
       * Loudness from the points actually scored, so a bingo sounds like one.
       * Forty points is taken as a full-intensity word — high enough that an
       * ordinary connector stays modest, low enough to be reachable.
       */
      const gained = you ? (next.seats[you.seat]?.score ?? 0) - before : 0;
      audio.play('word-good', Math.min(1, Math.max(0.15, gained / 40)));
    } else {
      audio.play('word-bad');
      // At the friends' table a miss can end the turn (triesFor): see at once if it did.
      if (state.triesLeft !== undefined) void refresh();
    }
  };

  const doSwap = async () => {
    if (!you) return;
    const letters = swapping.map((i) => you.rack[i]!).filter(Boolean);
    if (await act('exchange', { letters })) {
      setSwapping([]);
      setSwapMode(false);
      audio.play('rattle');
    } else {
      audio.play('word-bad');
    }
  };

  /*
   * This piece's once-a-game ability. One with no tiles to pick fires straight away;
   * the rest put the rack into a picking mode like the swap's, and fire from there.
   */
  const ability = you?.ability ? abilityFor(you.ability, table) : undefined;
  const abilityUsed = you ? Boolean(state.seats[you.seat]?.abilityUsed) : true;
  const useAbility = async (picks: number[], square?: number, target?: string) => {
    if (await act('ability', { picks, ...(square === undefined ? {} : { square }), ...(target ? { target } : {}) })) {
      setSwapping([]);
      setAbilityMode(false);
      audio.play('rattle');
    } else {
      audio.play('word-bad');
    }
  };

  /*
   * Erase asks for a square instead of tiles, so while it is armed the board does the
   * picking: every bonus square nobody has played on is offered, and a tap rubs it out.
   */
  const erasing = abilityMode && myTurn && ability?.target === 'square';
  // Letters laid towards the next use of your power, for the note under the rack.
  const charge = you ? state.seats[you.seat]?.abilityCharge : undefined;

  const leader = [...state.seats].sort((a, b) => b.score - a.score)[0];
  // A Wordsmith game is played at night, in the scriptorium (NightLetters, .is-wordsmith).
  const smith = state.mode === 'wordsmith';
  // A charm's rule as this game has it: a Wordsmith game has its own, smaller sizes.
  const charmBlurb = (id: string): string => (smith ? SMITH_CHARMS[id]?.blurb : undefined) ?? TILE_CHARMS[id as TileCharmId].blurb;
  /*
   * What the charms in the tiles laid so far would do, worked out here with the real
   * scorer so a point or two can be weighed before playing. No dictionary on this side,
   * which only Retrograde reads: it says so rather than guessing.
   */
  const charmsLaid = (() => {
    if (!smith || !pending.some((p) => !p.blank && charmOf(p.letter))) return [];
    const check = checkMove(
      state.board,
      pending.map(({ row, col, letter, blank }) => {
        const charm = blank ? null : charmOf(letter);
        return { row, col, letter: blank ? letter : letterOf(letter), blank, ...(charm ? { charm } : {}) };
      }),
      undefined,
      { premiums: premiumsFor(state.specials), wordsmith: { zipf: () => 0 } },
    );
    return check.ok ? check.flats : [];
  })();
  const night = smith && !warcraft;

  // The printed premiums, with this game's special squares laid over them.
  const layout = premiumsFor(state.specials);

  /*
   * The word being defined: whatever was picked, or else the longest word of the
   * most recent play. Longest rather than first, because a move often makes a long
   * word and a two-letter incidental, and the long one is the interesting one.
   */
  const lastPlay = [...state.history].reverse().find((m) => m.kind === 'play' && m.words.length);
  const latestWord =
    lastPlay?.words.slice().sort((a, b) => b.length - a.length)[0] ?? null;
  const shownWord = pickedWord ?? latestWord;

  /*
   * The diegetic scoreboard, built once. The lawn plants it under the board on
   * wide screens; a phone moves it below the rack, where it stops standing
   * between the board and the tiles about to be played on it.
   */
  /*
   * What your charmed tiles do, spelled out. The rack tooltip says the same
   * thing, but a tooltip needs a mouse and this table is mostly fingers — so
   * whenever you are holding charm, a note appears under the meaning panel:
   * the tile drawn in its own style, its name, and the rule. It vanishes with
   * the tile, which is also how you notice the moment you draw one.
   */
  const charmsHeld = you
    ? you.rack
        .map((token, i) => ({ token, i, charm: charmOf(token) }))
        .filter((t) => t.charm !== null)
    : [];
  /**
   * Show what a tile does, whenever the pointer finds one that does anything.
   *
   * The letter comes along with the charm. The panel used to draw a placeholder,
   * which made the specimen beside the description a different tile from the one
   * under the pointer — near enough to be confusing and no cheaper to draw.
   */
  const peekAt = (token: string | null | undefined): void => {
    const charm = token ? charmOf(token) : null;
    if (charm && token) setPeek({ charm, letter: letterOf(token) });
  };

  const peekPanel = peek && (
    <div className="definition charm-peek">
      <h4>This tile</h4>
      <div className="charm-note">
        <span className={`tile charm-mini is-charm-${peek.charm}`} aria-hidden="true">
          <span className="tile-letter">{peek.letter === '?' ? '' : peek.letter}</span>
          {peek.letter !== '?' && (
            <span className="tile-value">{LETTER_VALUES[peek.letter]}</span>
          )}
        </span>
        <span className="charm-note-text">
          <strong>{TILE_CHARMS[peek.charm].name}.</strong> {charmBlurb(peek.charm)}{' '}
          <CharmHelpButton charm={peek.charm} letter={peek.letter} smith={smith} />
        </span>
      </div>
      <p className="charm-peek-kind">
        {TILE_CHARMS[peek.charm].kind === 'finish'
          ? 'A finish: points, and nothing to think about.'
          : TILE_CHARMS[peek.charm].kind === 'boon'
            ? 'A boon: it can only help.'
            : TILE_CHARMS[peek.charm].kind === 'curse'
              ? 'A curse: it can only cost you. Spend it somewhere cheap.'
              : 'A gamble: it depends on the word you put it in.'}
      </p>
    </div>
  );

  const charmPanel = charmsHeld.length > 0 && (
    <div className="definition charm-notes">
      <h4>Charmed tiles</h4>
      {charmsLaid.length > 0 && (
        <ul className="charms-laid" aria-live="polite">
          {charmsLaid.map((f, i) => (
            <li key={i} className={f.amount < 0 ? 'is-cost' : f.amount > 0 ? 'is-gain' : ''}>
              {TILE_CHARMS[f.charm as TileCharmId].name} in {f.word}:{' '}
              {f.charm === 'retrograde'
                ? 'decided when you play'
                : `${f.amount > 0 ? '+' : f.amount < 0 ? '−' : ''}${Math.abs(f.amount)}, ${f.why}`}
            </li>
          ))}
        </ul>
      )}
      {charmsHeld.map(({ token, i, charm }) => (
        <div className="charm-note" key={i}>
          <span className={`tile charm-mini is-charm-${charm}`} aria-hidden="true">
            <span className="tile-letter">{letterOf(token)}</span>
          </span>
          <span className="charm-note-text">
            <strong>{TILE_CHARMS[charm!].name}.</strong> {charmBlurb(charm!)}{' '}
            <CharmHelpButton charm={charm!} letter={letterOf(token)} smith={smith} />
          </span>
          {charm === 'vow' && (
            /*
              The Reckoning is the one charm whose worth depends on the game rather
              than the move, so the tile alone cannot tell you where you stand. The
              running total is said plainly here instead of letting somebody find out
              by playing it — and it is the number, not just a warning, because the
              tile can still be worth playing at ten and is a disaster at forty.
            */
            <span className={you && you.shortPoints > 0 ? 'charm-broken' : 'charm-kept'}>
              {you && you.shortPoints > 0
                ? ` Worth ${20 - you.shortPoints} to you: ${you.shortPlays} two-letter play${
                    you.shortPlays === 1 ? '' : 's'
                  } have earned you ${you.shortPoints}.`
                : ' Still worth 20 to you.'}
            </span>
          )}
          {charm && <CharmWorth charm={charm} state={state} />}
        </div>
      ))}
    </div>
  );

  // The friends' table is a Warcraft field: its score shows in the armies, not in flowers.
  /*
   * A fined player's appeal, or a word somebody suggested, put to whoever decides it:
   * above the board, where it is seen, and in the lobby, since a word can be suggested
   * between games too.
   */
  // Under the chat wherever the chat is; the server says whether this table has them.
  const activities = state.whiteboardRev !== undefined && (
    <Activities table={table} token={token} rev={state.whiteboardRev} yourPiece={you?.character} onError={setError} />
  );
  const judgeAsks = (state.chat ?? [])
    .filter((m) => you?.toJudge?.includes(m.id))
    .map((m) => (
      <div key={m.id} className="appeal-ask" role="status">
        {m.appeal!.suggested ? (
          <span>
            <strong>{m.name}</strong> suggests <strong>{m.appeal!.words.join(', ')}</strong> for the dictionary. Allowing it
            makes it a word at every table, for good.
          </span>
        ) : (
          <span>
            <strong>{m.name}</strong> appeals <strong>{m.appeal!.words.join(', ')}</strong>. Allowing it adds it to the
            dictionary for good and gives the point back.
          </span>
        )}
        <span className="appeal-ask-actions">
          <button type="button" disabled={busy} onClick={() => void act('judgeAppeal', { id: m.id, allow: true })}>
            Allow it
          </button>
          <button
            type="button"
            className="ghost-btn"
            disabled={busy}
            onClick={() => void act('judgeAppeal', { id: m.id, allow: false })}
          >
            {m.appeal!.suggested ? 'Turn it down' : 'Keep the fine'}
          </button>
        </span>
      </div>
    ));

  const gardens = state.seats.length > 0 && !warcraft && (
    <div className="score-gardens">
      {state.seats.map((seat) => (
        <ScoreGarden
          key={seat.character}
          seat={seat}
          scores={state.scores ?? []}
          leading={
            seat.score > 0 &&
            seat.score === Math.max(...state.seats.map((s) => s.score))
          }
        />
      ))}
    </div>
  );

  return (
    <section
      className="instrument scrabble"
      /* Read by the stylesheet to light the lawn the same way the scene is lit. */
      style={{ '--daylight': daylight } as React.CSSProperties}
    >
      <div className="instrument-head">
        <span className="instrument-title">
          Scrabble
          {/* The demo's games are bots', and not filed: no records to show. */}
          {false && (
            <a className="scrabble-records-link" href={warcraft ? '/friends/stats' : '/stats'}>
              Records
            </a>
          )}
          {/*
            The friends' way to call a game and start again, up here where it can be
            found: the same reset as the button at the foot of the board, which is a whole
            war field's scroll away. It asks first.
          */}
          {table === 'b' && state.phase !== 'lobby' && (
            <button type="button" className="scrabble-records-link scrabble-new-game" onClick={() => void reset()}>
              New game
            </button>
          )}
          {/* Said out loud only at the friends' table, so the family's reads as before. */}
          {warcraft && <span className="table-badge">{TABLE_NAMES[table]}</span>}
        </span>
        <span className="instrument-sub">
          {state.phase === 'lobby' && `${state.seats.length} seated · waiting to start`}
          {state.phase === 'playing' &&
            `${state.tilesInBag} tiles left · ${state.seats[state.turn]?.name ?? '?'} to play` +
              // The friends' three tries, said only once one has been spent.
              (state.triesLeft !== undefined && state.triesLeft < TRIES_PER_TURN
                ? ` · ${state.triesLeft === 1 ? 'last try' : `${state.triesLeft} tries left`}`
                : '')}
          {state.phase === 'over' && `game over · ${leader?.name ?? ''} won`}
          {state.mode === 'wordsmith' && state.phase !== 'lobby' && (
            <span title="Words score for length and rarity, not their letters. Hover a word in the log to see how."> · Wordsmith</span>
          )}
        </span>
      </div>

      {table === 'c' && <DemoControls speed={warSpeed} onSpeed={setWarSpeed} />}

      {/* Scores, always visible: it is the thing people ask about most. */}
      <ol className="scrabble-seats">
        {state.seats.map((seat, i) => (
          <li
            key={seat.name}
            className={
              [
                i === state.turn ? 'is-turn' : '',
                you?.seat === i ? 'is-you' : '',
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
          >
            <span className="seat-name">
              <CharacterSprite character={seat.character} size={22} className="seat-sprite" />
              {seat.name}
              {you?.seat === i && <span className="seat-tag">you</span>}
              {seat.bot && (
                <span className="seat-tag seat-bot" title="The computer plays this seat">
                  computer · {seat.bot}
                  {i === state.turn && state.phase === 'playing' ? ' · thinking' : ''}
                </span>
              )}
              {seat.shielded && (
                <span className="seat-shield" title="Behind a Flame Shield: the next attack on them fizzles">
                  shielded
                </span>
              )}
              {seat.abilityCharge && state.phase === 'playing' && (
                <ChargeMeter
                  charge={seat.abilityCharge}
                  ready={seat.abilityLeft ?? 0}
                  label={`${seat.name}'s power`}
                />
              )}
            </span>
            <span className="seat-tiles">
              {/*
                Watching rather than playing: the letters instead of the count. Shown
                as tiles rather than as text so it reads as a rack across the table.
              */}
              {seat.rack ? (
                /*
                 * A rack is a list of *tokens*, not letters: a charmed tile is `K#rose`.
                 * This rendered the token whole and put "K#rose" in a tile the size of a
                 * thumbnail, which came out as mangled nonsense. Everything that wants
                 * the letter goes through letterOf — including, now, this.
                 *
                 * And since the token carries the charm, a spectator may as well see it:
                 * the pretty tiles are most of what makes a rack worth watching.
                 */
                <span
                  className="seat-rack"
                  aria-label={`holding ${seat.rack.map((t) => letterOf(t)).join(' ')}`}
                >
                  {seat.rack.map((token, k) => (
                    <span
                      key={k}
                      className={`seat-tile${charmOf(token) ? ` is-charm-${charmOf(token)}` : ''}`}
                      title={charmOf(token) ? TILE_CHARMS[charmOf(token)!].name : undefined}
                      onPointerEnter={() => peekAt(token)}
                    >
                      {letterOf(token) === '?' ? '' : letterOf(token)}
                    </span>
                  ))}
                </span>
              ) : (
                `${seat.tiles} tiles`
              )}
              {!seat.connected && state.phase !== 'lobby' && (
                <span className="seat-away" title="Not at the table right now">
                  away
                </span>
              )}
              {seat.conceded && state.phase === 'playing' && (
                <span className="seat-away seat-conceded" title="Conceded: out of the game">
                  conceded
                </span>
              )}
            </span>
            <span className="seat-score">{seat.score}</span>
          </li>
        ))}
        {state.seats.length === 0 && <li className="muted">Nobody is seated yet.</li>}
      </ol>

      {state.phase === 'lobby' && (
        <div className="scrabble-lobby">
          <p className="pick-prompt">
            {you ? (
              <>
                {/* "the fox", but "Cho'gall": only an animal takes the article (pieceName). */}
                You are {pieceName(you.character, you.name).startsWith('the ') ? 'the ' : ''}
                <strong>{you.name}</strong>.{' '}
                {state.seats.length < 2
                  ? 'Waiting for somebody else to sit down.'
                  : 'Start whenever you are ready.'}
              </>
            ) : (
              'Pick a piece to sit down.'
            )}
          </p>


          {/*
            Claimed pieces stay on show rather than disappearing — seeing that the
            dog is taken is how you know somebody else is at the table.
          */}
          <ul className="piece-picker">
            {charactersFor(table).map((piece) => {
              const takenBy = state.seats.find((s) => s.character === piece.id);
              const mine = you?.character === piece.id;
              return (
                <li key={piece.id}>
                  <button
                    type="button"
                    className={[
                      'piece',
                      takenBy ? 'is-taken' : '',
                      mine ? 'is-mine' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => void join(piece.id)}
                    disabled={busy || takenBy != null || you != null}
                    aria-label={
                      mine
                        ? `${piece.label}, your piece`
                        : takenBy
                          ? `${piece.label}, taken`
                          : `Play as ${pieceName(piece.id, piece.label)}`
                    }
                  >
                    <CharacterSprite character={piece.id} size={52} />
                    <span className="piece-name">{piece.label}</span>
                    {takenBy && <span className="piece-flag">{mine ? 'you' : 'taken'}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {/*
            The next game's settings. Everybody sees what it will be played with; only the
            keeper (the frog, at the family's table) can change it.
          */}
          {state.settings && (
            <fieldset className="game-settings" disabled={busy || !you?.admin}>
              <legend>Next game</legend>
              {you?.admin ? (
                SETTING_LIST.map((x) => {
                  // Wordsmith has no powers or shiny tiles: shown off, and left as chosen for later.
                  const barred = state.settings.wordsmith && NOT_WITH_WORDSMITH.includes(x.id);
                  return (
                  <label key={x.id} className={`game-setting${barred ? ' is-barred' : ''}`}>
                    <input
                      type="checkbox"
                      id={`setting-${x.id}`}
                      checked={barred ? false : state.settings[x.id]}
                      disabled={barred}
                      onChange={(e) => void act('settings', { settings: { [x.id]: e.target.checked } })}
                    />
                    <span>
                      <strong>{x.label}</strong>{' '}
                      <span className="muted">{barred ? 'not with Wordsmith scoring' : x.blurb}</span>
                    </span>
                  </label>
                  );
                })
              ) : null}
              {you?.admin && state.settings.charms && (
                <CharmCountSlider
                  value={state.settings.charmCount}
                  onCommit={(charmCount) => void act('settings', { settings: { charmCount } })}
                />
              )}
              {!you?.admin && (
                <p className="muted">{settingsSaid(state.settings)}</p>
              )}
            </fieldset>
          )}
          {/*
            The computer player, the parrot: anybody seated may call it to the table or send
            it away, not only the keeper, since it is an opponent rather than a rule.
          */}
          {parrotAllowed(table) && (() => {
            const parrot = state.seats.find((s) => s.bot);
            const level = parrot?.bot ?? 'off';
            const full = !parrot && state.seats.length >= MAX_SEATS;
            return (
              <fieldset className="game-settings parrot-pick" disabled={busy || !you}>
                <legend>Computer player</legend>
                <div className="parrot-row">
                  <CharacterSprite character="parrot" size={44} />
                  <div className="parrot-levels">
                    {[{ id: 'off', label: 'Off', blurb: '' }, ...BOT_LEVELS].map((l) => (
                      <label key={l.id} className={`parrot-level${level === l.id ? ' is-on' : ''}`}>
                        <input
                          type="radio"
                          name="parrot-level"
                          id={`parrot-${l.id}`}
                          checked={level === l.id}
                          disabled={full && l.id !== 'off'}
                          onChange={() => void act('parrot', { level: l.id })}
                        />
                        {l.label}
                      </label>
                    ))}
                  </div>
                </div>
                <p className="muted">
                  {!you
                    ? 'Sit down first, then you can add the parrot.'
                    : full
                      ? 'The table is full: somebody has to give up a seat first.'
                      : parrot
                        ? `The parrot is in, and ${BOT_LEVELS.find((l) => l.id === parrot.bot)?.blurb ?? 'plays'}. It knows every word in the list and what none of them mean.`
                        : 'Add the parrot to play against the computer. It takes a seat like anybody else and plays its own turns.'}
                </p>
              </fieldset>
            );
          })()}
          <div className="scrabble-actions">
            <button
              type="button"
              onClick={() => setStartCheck(true)}
              disabled={busy || !you || state.seats.length < 2}
            >
              Start game
            </button>
            {startCheck && you && (
              <StartCheck
                seats={state.seats}
                yourSeat={you.seat}
                settings={state.settings}
                onStart={() => void act('start')}
                onClose={() => setStartCheck(false)}
              />
            )}
            {you && (
              <button type="button" className="ghost-btn" onClick={() => void act('leave')}>
                Give up my seat
              </button>
            )}
            <button type="button" className="ghost-btn" onClick={() => void bump()}>
              Pick pieces again
            </button>
            <button type="button" className="ghost-btn" onClick={() => void reset()}>
              Reset table
            </button>
          </div>
          {judgeAsks}
          <TableChat messages={state.chat ?? []} canSend={you != null} onSend={say} onEdit={editChat} onDelete={deleteChat} yourPiece={you?.character} onAppeal={(id) => void act('appeal', { id })} onSuggest={suggestWord} />
          {activities}
        </div>
      )}

      {state.phase !== 'lobby' && (
        <>
          {judgeAsks}
          {/*
            The friends' table plays on a Warcraft II field instead of the cottage lawn:
            the game's own grass and forest (the stylesheet, under .is-wc2), and none of
            the cottage's life — no scenery, no bees and clover, nobody walking a dog.
            Its life is the units fighting. The stream stays, restyled, since the units
            find their way round it.
          */}
          <div
            className={[
              'scrabble-lawn',
              state.phase === 'over' ? 'is-over' : '',
              warcraft ? 'is-wc2' : '',
              // Letters are worth nothing in a Wordsmith game, so the tiles stop saying they are.
              state.mode === 'wordsmith' ? 'is-wordsmith' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {state.phase === 'over' && !warcraft && (
              <VictoryBloom seats={state.seats} scores={state.scores ?? []} />
            )}
            {/* First, so everything that lives or runs passes in front of it. */}
            {!warcraft && !night && <LawnScenery />}
            <LawnStream seats={state.seats} />
            {/* A Wordsmith game's lawn at night: loose letters drifting like moths. */}
            {night && <NightLetters history={state.history} />}
            {/* After the stream so a bee is over the water, before the columns
                so everything is still under the board. */}
            {!warcraft && !night && <LawnLife seats={state.seats} />}
            {!warcraft && !night && <LawnWalkers />}
            {/* The players' own pieces: the family's animals running about, or the
                friends' war, which the game itself is fighting. */}
            <LawnPieces seats={state.seats} />
            {warcraft && (
              <WarcraftField
                seats={state.seats}
                history={state.history}
                over={state.phase === 'over'}
                seed={warSeed}
                speed={table === 'c' ? warSpeed : 1}
                turns={state.scores?.length ?? state.history.length}
              />
            )}
            <div className="lawn-columns">
            {!phone && (
              <div className="lawn-side">
                <WordLog
                  history={state.history}
                  selected={shownWord}
                  onSelect={setPickedWord}
                />
                <TableChat messages={state.chat ?? []} canSend={you != null} onSend={say} onEdit={editChat} onDelete={deleteChat} yourPiece={you?.character} onAppeal={(id) => void act('appeal', { id })} onSuggest={suggestWord} />
                {activities}
                {!warcraft && !night && <Wildflowers seats={state.seats} side="left" scores={state.scores ?? []} />}
              </div>
            )}
            {/*
              The board and the rack, as one column.
              Your own tiles used to sit at the bottom of the whole panel, under the
              gardens and the log, which put a screenful of scenery between the letters
              in your hand and the squares they were going on. They belong together:
              the rack is the thing you read while looking at the board.
            */}
            {/* Watching, there is no rack to give the column its width (styles.css, .is-watching). */}
            <div className={you ? 'board-column' : 'board-column is-watching'}>
            <div className="scrabble-board" role="grid" aria-label="Scrabble board">
            {Array.from({ length: BOARD_SIZE }, (_, row) => (
              <div key={row} className="scrabble-row" role="row">
                {Array.from({ length: BOARD_SIZE }, (_, col) => {
                  const at = idx(row, col);
                  const settled = state.board[at];
                  const draft = pending.find((p) => idx(p.row, p.col) === at);
                  const tile = settled ?? draft ?? null;
                  const premium = layout[at]!;

                  return (
                    <button
                      key={col}
                      type="button"
                      role="gridcell"
                      data-row={row}
                      data-col={col}
                      onPointerEnter={() =>
                        peekAt(settled?.charm ? `${settled.letter}#${settled.charm}` : draft?.letter)
                      }
                      onPointerDown={(e) => {
                        // An uncommitted tile can be picked up and moved again.
                        if (!draft || !myTurn) return;
                        beginDrag(
                          { kind: 'board', row, col, rackIndex: draft.fromRack },
                          draft.letter,
                          draft.blank,
                          e,
                        );
                      }}
                      className={[
                        'sq',
                        `sq-${premium === '.' ? 'plain' : premium}`,
                        settled ? 'is-settled' : '',
                        draft ? 'is-draft' : '',
                        // The shine stays on the board after the play.
                        (settled?.charm ?? (draft && charmOf(draft.letter)))
                          ? `is-charm-${settled?.charm ?? charmOf(draft!.letter)}`
                          : '',
                        overKey === `${row},${col}` && drag?.moved ? 'is-target' : '',
                        erasing && !settled && !draft && layout[at] !== '.' ? 'is-erasable' : '',
                        /*
                         * Emptied as soon as the drag starts, not once the pointer
                         * has travelled. Waiting for movement made a tile picked
                         * up off the board look as though it had simply vanished:
                         * the square dimmed but nothing appeared to be carrying it.
                         */
                        drag?.source.kind === 'board' &&
                        drag.source.row === row &&
                        drag.source.col === col
                          ? 'is-lifted'
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => {
                        if (erasing) {
                          if (!settled && layout[at] !== '.') void useAbility([], at);
                          return;
                        }
                        if (draft) pickUp(row, col);
                        else placeAt(row, col);
                      }}
                      disabled={!myTurn || (settled != null && !erasing)}
                      aria-label={
                        tile
                          ? `${letterOf(tile.letter)} at row ${row + 1} column ${col + 1}`
                          : `empty, row ${row + 1} column ${col + 1}${
                              premium !== '.' ? `, ${(smith && smithSpoken[premium]) || premiumSpoken[premium]}` : ''
                            }`
                      }
                    >
                      {tile ? (
                        <>
                          <span className="sq-letter">{letterOf(tile.letter)}</span>
                          {!tile.blank && (
                            <span className="sq-value">{LETTER_VALUES[letterOf(tile.letter)]}</span>
                          )}
                        </>
                      ) : (
                        premium !== '.' && (
                          <span className="sq-premium" aria-hidden="true">
                            {((smith && SMITH_WORDS[premium]) || PREMIUM_WORDS[premium]!).map((word) => (
                              <span key={word}>{word}</span>
                            ))}
                          </span>
                        )
                      )}
                    </button>
                  );
                })}
                </div>
              ))}
            </div>

          {you && state.phase === 'playing' && (
            <div className="scrabble-hand">
              <div className="rack-row">
              <div className={you.rack.length > 7 ? 'rack is-eight' : 'rack'} aria-label="Your tiles">
                {you.rack.map((letter, i) =>
                  usedFromRack.has(i) ? (
                    <span key={i} className="tile is-spent" aria-hidden="true" />
                  ) : (
                    <button
                      key={i}
                      type="button"
                      data-rack={i}
                      className={[
                        'tile',
                        charmOf(letter) ? `is-charm-${charmOf(letter)}` : '',
                        held === i ? 'is-held' : '',
                        you.frozen && you.rack.indexOf(you.frozen) === i ? 'is-frozen' : '',
                        (swapMode || (abilityMode && myTurn)) && swapping.includes(i) ? 'is-swapping' : '',
                        drag?.source.kind === 'rack' &&
                        drag.source.rackIndex === i &&
                        drag.moved
                          ? 'is-dragging'
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      title={
                        you.frozen && you.rack.indexOf(you.frozen) === i
                          ? 'Frozen by Blizzard: it cannot be played or swapped until your turn ends'
                          : charmOf(letter)
                          ? `${TILE_CHARMS[charmOf(letter)!].name} — ${charmBlurb(charmOf(letter)!)}`
                          : undefined
                      }
                      onPointerEnter={() => peekAt(letter)}
                      onFocus={() => peekAt(letter)}
                      onPointerDown={(e) => {
                        /*
                         * Draggable whosever turn it is: off-turn the drag can
                         * only end in a reorder (drop() refuses everything
                         * else), and putting your rack in order while somebody
                         * else thinks is most of what a rack is for.
                         */
                        if (swapMode || (abilityMode && myTurn)) return;
                        peekAt(letter);
                        beginDrag({ kind: 'rack', rackIndex: i }, letter, letter === '?', e);
                      }}
                      onClick={() => {
                        // Choosing tiles to swap is the one tap-only path; a tap
                        // on a draggable tile is handled by the pointerup above.
                        if (swapMode) {
                          setSwapping((prev) =>
                            prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i],
                          );
                        } else if (abilityMode && myTurn && ability) {
                          /*
                           * A power that takes one tile fires from the tap, after a yes.
                           * It used to light the tile up and wait for a second button,
                           * and Owl lit up a tile for Gild and then tried to drag it to
                           * the board (which picking blocks): the gilding never
                           * happened, and the ten points with it.
                           */
                          if (ability.picks[1] === 1) {
                            if (window.confirm(`${ability.name} this ${letter === '?' ? 'blank' : letterOf(letter)}? ${ability.blurb}`)) {
                              void useAbility([i]);
                            }
                            return;
                          }
                          // At the limit, a new pick replaces the oldest rather than being ignored.
                          const most = ability.picks[1];
                          setSwapping((prev) =>
                            prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i].slice(-most),
                          );
                        }
                      }}
                      aria-pressed={held === i}
                    >
                      <span className="tile-letter">
                        {letter === '?' ? ' ' : letterOf(letter)}
                      </span>
                      {letter !== '?' && (
                        <span className="tile-value">{LETTER_VALUES[letterOf(letter)]}</span>
                      )}
                    </button>
                  ),
                )}
              </div>
              {/*
                On a phone the shuffle moves down among the action buttons: an
                icon button beside the rack was costing every tile five pixels
                of width, and the rack is the thing a finger has to hit.
              */}
              {!phone && (
                <button
                  type="button"
                  className="shuffle-btn"
                  onClick={() => {
                    audio.play('rattle');
                    void act('shuffle');
                  }}
                  disabled={busy || pending.length > 0}
                  title="Rearrange your tiles"
                  aria-label="Shuffle your tiles"
                >
                  ⇄
                </button>
              )}
              </div>

              <div className="scrabble-actions">
                {myTurn ? (
                  <>
                    <button type="button" onClick={() => void submit()} disabled={busy || pending.length === 0}>
                      Play {pending.length > 0 && `(${pending.length})`}
                    </button>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => {
                        setPending([]);
                        setHeld(null);
                      }}
                      disabled={pending.length === 0}
                    >
                      Take back
                    </button>
                    {swapMode ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void doSwap()}
                          disabled={busy || swapping.length === 0}
                        >
                          Swap {swapping.length || ''}
                        </button>
                        <button
                          type="button"
                          className="ghost-btn"
                          onClick={() => {
                            setSwapMode(false);
                            setSwapping([]);
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : abilityMode && ability ? (
                      <>
                        {/* An attack: one button per player it could be aimed at. */}
                        {ability.target === 'player' &&
                          state.seats
                            .filter((seat, i) => i !== you?.seat && !seat.conceded)
                            .map((seat) => {
                              // Nobody is attacked twice running, in a game of three or more.
                              const spared = ability.attack && state.seats.length >= 3 && state.lastTarget === seat.character;
                              return (
                                <button
                                  key={seat.character}
                                  type="button"
                                  className="ability-btn"
                                  onClick={() => void useAbility([], undefined, seat.character)}
                                  disabled={busy || spared}
                                  title={spared ? `${seat.name} was the last one attacked` : undefined}
                                >
                                  {ability.name} on {seat.name}
                                </button>
                              );
                            })}
                        {ability.target !== 'square' && ability.target !== 'player' && ability.picks[1] > 1 && (
                          <button
                            type="button"
                            className="ability-btn"
                            onClick={() => void useAbility(swapping)}
                            disabled={busy || swapping.length < ability.picks[0]}
                          >
                            {ability.name} {swapping.length || ''}
                          </button>
                        )}
                        <button
                          type="button"
                          className="ghost-btn"
                          onClick={() => {
                            setAbilityMode(false);
                            setSwapping([]);
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="ghost-btn"
                          onClick={() => setSwapMode(true)}
                          disabled={pending.length > 0}
                        >
                          Swap tiles
                        </button>
                        {ability && !ability.passive && !abilityUsed && (
                          <button
                            type="button"
                            className="ability-btn"
                            title={
                              pending.length > 0
                                ? `Take your tiles back off the board to use ${ability.name}`
                                : `${ability.name}, once a game: ${ability.blurb}`
                            }
                            onClick={() => {
                              if (ability.picks[1] === 0 && ability.target !== 'square' && ability.target !== 'player') {
                                void useAbility([]);
                              } else {
                                setSwapping([]);
                                setAbilityMode(true);
                              }
                            }}
                            disabled={busy || pending.length > 0}
                          >
                            ✦ {ability.name}
                          </button>
                        )}
                      </>
                    )}
                    <button type="button" className="ghost-btn" onClick={() => void act('pass')} disabled={busy}>
                      Pass
                    </button>
                  </>
                ) : (
                  <>
                    <p className="muted">
                      Waiting for <strong>{state.seats[state.turn]?.name}</strong>
                      {state.seats[state.turn] && !state.seats[state.turn]!.connected
                        ? ', who is away'
                        : ''}
                      .
                    </p>
                    {/*
                      A game must not be able to sit stuck forever on somebody who
                      has closed their tab. The server refuses this until they have
                      really been gone a while, so it cannot be used to steal a
                      turn from somebody who is just thinking.
                    */}
                    {state.seats[state.turn] && !state.seats[state.turn]!.connected && (
                      <button
                        type="button"
                        className="ghost-btn"
                        onClick={() => void act('skip')}
                        disabled={busy}
                      >
                        Pass for {state.seats[state.turn]!.name}
                      </button>
                    )}
                  </>
                )}
                {(() => {
                  /*
                   * Conceding, on or off your turn: out of the game for good. Not for
                   * the one in first on their own, who has nobody to concede to.
                   */
                  if (state.phase !== 'playing' || !you) return null;
                  const mine = state.seats[you.seat];
                  if (!mine) return null;
                  if (mine.conceded) return <span className="muted">You have conceded, and are watching.</span>;
                  const top = Math.max(...state.seats.map((s) => s.score));
                  if (mine.score === top && state.seats.filter((s) => s.score === top).length === 1) return null;
                  const others = state.seats.filter((s) => s !== mine && !s.conceded);
                  return (
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => {
                        const after =
                          others.length === 1
                            ? `${others[0]!.name} wins, and the game is over.`
                            : `Your tiles go back in the bag, your score stays at ${mine.score}, and the rest play on.`;
                        if (window.confirm(`Concede? You are out of the game, for good. ${after}`)) void concedeNow();
                      }}
                      disabled={busy}
                    >
                      🏳️ Concede
                    </button>
                  );
                })()}
                {/* The shuffle that left the rack row. Outside the turn split:
                    rearranging tiles while somebody else thinks is half the game. */}
                {phone && (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => {
                      audio.play('rattle');
                      void act('shuffle');
                    }}
                    disabled={busy || pending.length > 0}
                  >
                    ⇄ Shuffle
                  </button>
                )}
              </div>
              {ability && (
                <p className={`ability-note${abilityUsed && !ability.passive ? ' is-spent' : ''}`}>
                  {ability.passive ? (
                    <>
                      <strong>{ability.name}</strong>, always on: {ability.blurb}
                    </>
                  ) : abilityMode && myTurn ? (
                    <>
                      <strong>
                        {ability.target === 'square'
                          ? `Tap a bonus square on the board to ${ability.name.toLowerCase()} it.`
                          : ability.target === 'player'
                            ? `Pick who to aim ${ability.name} at.`
                          : ability.picks[1] === 1
                            ? `Tap the tile for ${ability.name}.`
                            : `Tap up to ${['', 'one', 'two', 'three'][ability.picks[1]] ?? ability.picks[1]} tiles, then press ${ability.name}.`}
                      </strong>{' '}
                      {ability.blurb}
                    </>
                  ) : (
                    <>
                      {/*
                        What it is, how many uses are in hand, and how close the next one is.
                        Letters laid charge a power, so the count moves as you play.
                      */}
                      <strong>{ability.name}</strong>
                      {(() => {
                        // "Ready after 4 more letters" when there is nothing in hand: never
                        // "0 uses", which reads as if it had been used up.
                        const ready = state.seats[you.seat]?.abilityLeft ?? 0;
                        const togo = charge ? charge.need - charge.letters : null;
                        const after = togo === null ? '' : `${togo} more letter${togo === 1 ? '' : 's'}`;
                        if (ready === 0) return after ? `, ready after ${after}` : ', not charged yet';
                        return (
                          <>
                            {`, ${ready} use${ready === 1 ? '' : 's'} ready`}
                            {after && <span className="ability-charge"> · another after {after}</span>}
                          </>
                        );
                      })()}
                      : {ability.blurb}
                    </>
                  )}
                </p>
              )}
              {you.peek && (
                <div className="peek" aria-label="What the lantern shows">
                  {you.peek.map((seat) => (
                    <div className="peek-seat" key={seat.character}>
                      <span className="peek-name">
                        <CharacterSprite character={seat.character} size={16} className="log-sprite" />
                        {seat.name}
                      </span>
                      <span className="peek-tiles">
                        {seat.rack.map((token, i) => (
                          <span
                            key={i}
                            className={`tile charm-mini${charmOf(token) ? ` is-charm-${charmOf(token)}` : ''}`}
                          >
                            <span className="tile-letter">{token === '?' ? '' : letterOf(token)}</span>
                            {token !== '?' && <span className="tile-value">{LETTER_VALUES[letterOf(token)]}</span>}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {held != null && <p className="muted">Now pick a square.</p>}
            </div>
          )}
            </div>
            {!phone && (
              <div className="lawn-side">
                <ScoreGraph seats={state.seats} scores={state.scores ?? []} />
                <GameStats
                  seats={state.seats}
                  scores={state.scores ?? []}
                  tilesInBag={state.tilesInBag}
                  phase={state.phase}
                  board={state.board}
                  turn={state.turn}
                />
                {peekPanel}
                <Definition word={shownWord} />
                {charmPanel}
                {!warcraft && !night && <Wildflowers seats={state.seats} side="right" scores={state.scores ?? []} />}
              </div>
            )}
            </div>

            {/*
              Scores as gardens, on the grass under the board. Inside the lawn on
              purpose: this is the diegetic scoreboard, and it belongs in the
              scene rather than in a panel beside it.
            */}
            {!phone && gardens}
          </div>


          {/*
            The reading matter, below the playing matter. On a phone the gardens,
            the played words and the meaning panel all follow the rack: what the
            user asked of this screen is a place to play tiles, and everything
            that is merely worth looking at can be scrolled to.
          */}
          {phone && (
            <div className="phone-low">
              {/* Charm notes first on a phone: what your tiles do beats what a
                  word means, when you are lucky enough to be holding one. */}
              {charmPanel}
              {gardens}
              <WordLog history={state.history} selected={shownWord} onSelect={setPickedWord} />
              <TableChat messages={state.chat ?? []} canSend={you != null} onSend={say} onEdit={editChat} onDelete={deleteChat} yourPiece={you?.character} onAppeal={(id) => void act('appeal', { id })} onSuggest={suggestWord} />
              {activities}
              <Definition word={shownWord} />
            </div>
          )}

          {!you && state.phase === 'playing' && (
            <div className="scrabble-rejoin">
              {/*
                Picking a piece that is already in play resumes that hand rather
                than being refused. That is how you come back on another device —
                and how somebody picks up a hand that has been abandoned. Not a
                security boundary, and not meant to be: it is a family on a home
                network, and the alternative is a table nobody can get back into.
              */}
              <p className="pick-prompt">
                This game is already going. Pick up a hand to carry on with it.
              </p>
              <ul className="piece-picker">
                {state.seats.map((seat) => (
                  <li key={seat.character}>
                    <button
                      type="button"
                      className="piece"
                      onClick={() => void join(seat.character)}
                      disabled={busy}
                      aria-label={`Carry on as ${pieceName(seat.character, seat.name)}, ${seat.score} points`}
                    >
                      <CharacterSprite character={seat.character} size={52} />
                      <span className="piece-name">{seat.name}</span>
                      <span className="piece-flag">{seat.score}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {state.phase === 'over' && (
            <p className="scrabble-over">
              {state.endedBecause} Final score:{' '}
              {[...state.seats]
                .sort((a, b) => b.score - a.score)
                .map((s) => `${s.name} ${s.score}`)
                .join(', ')}
              .
            </p>
          )}

          <div className="scrabble-actions">
            <button type="button" className="ghost-btn" onClick={() => void bump()}>
              Pick pieces again
            </button>
            <button type="button" className="ghost-btn" onClick={() => void reset()}>
              Reset table
            </button>
          </div>

          {/* The keeper's tools: only whoever sits as the table's keeper (the frog) sees them. */}
          {you?.admin && (
            <details className="keeper-tools">
              <summary>Keeper's tools</summary>
              <div className="scrabble-actions">
                <button
                  type="button"
                  className="ghost-btn"
                  disabled={busy || you.admin.undo === 0}
                  onClick={() => {
                    const last = [...state.history].reverse().find((m) => !m.conceded);
                    const what = !last
                      ? 'the last move'
                      : last.kind === 'play'
                        ? `${last.player}'s ${last.words[0] ?? 'play'} (${last.score})`
                        : last.kind === 'pass'
                          ? `${last.player}'s pass`
                          : last.kind === 'exchange'
                            ? `${last.player}'s swap`
                            : last.tried
                              ? `${last.player}'s try at ${last.tried.join(', ')} (−1)`
                              : `${last.player}'s power`;
                    if (
                      window.confirm(
                        `Roll back ${what}? The board, scores and tiles go back to before it, the bag is shuffled, and everybody sees it in the chat.`,
                      )
                    ) {
                      setPending([]);
                      setHeld(null);
                      void act('adminUndo');
                    }
                  }}
                >
                  ↶ Roll back the last move ({you.admin.undo} kept)
                </button>
                {state.phase === 'playing' && state.seats[state.turn] && (
                  <button
                    type="button"
                    className="ghost-btn"
                    disabled={busy}
                    onClick={() => {
                      const who = state.seats[state.turn]!.name;
                      if (window.confirm(`Pass ${who}'s turn now?`)) void act('adminPass');
                    }}
                  >
                    Pass {state.seats[state.turn]!.name}'s turn
                  </button>
                )}
              </div>
            </details>
          )}
        </>
      )}

      {/*
        The tile under the pointer. Rendered at the end and positioned fixed so it
        floats over the board rather than being clipped by it, and marked
        pointer-events:none in CSS so it never becomes its own drop target.
      */}
      {/*
        The tile under the pointer.
        ...
      */}
      {/*
        The tile under the pointer.
        Rendered without a position: `paint` writes left, top, width and height
        straight to this element on every pointer move, which is the only way it
        stays exactly under the cursor. Putting the position in React state made it
        trail the pointer by a render, and re-rendered the whole board to do it.
      */}
      {drag && (drag.moved || drag.source.kind === 'board') && (
        <div
          ref={floatRef}
          className={[
            'tile',
            'is-floating',
            charmOf(drag.letter) ? `is-charm-${charmOf(drag.letter)}` : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
        >
          <span className="tile-letter">{drag.blank ? ' ' : letterOf(drag.letter)}</span>
          {!drag.blank && (
            <span className="tile-value">{LETTER_VALUES[letterOf(drag.letter)]}</span>
          )}
        </div>
      )}

      {/*
        Choosing what a blank stands for.
        An inline grid rather than `window.prompt`, which is what this was: a system
        dialog is fiddly on a tablet, cannot be cancelled by tapping away, and gives
        no hint that only a single letter is wanted.
      */}
      {blankAt && (
        <div
          className="blank-picker"
          role="dialog"
          aria-modal="true"
          aria-label="What does the blank stand for?"
        >
          <div className="blank-sheet">
            <p>What is the blank?</p>
            <div className="blank-letters">
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => (
                <button key={letter} type="button" onClick={() => chooseBlank(letter)}>
                  {letter}
                </button>
              ))}
            </div>
            <button type="button" className="ghost-btn" onClick={() => setBlankAt(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/*
        Over the board, not under the page. `role="alert"` so a screen reader says it
        the moment it appears, and clickable so it can be got rid of early.
      */}
      {error && (
        <div className="scrabble-toast" role="alert" onClick={() => setError(null)}>
          {error}
        </div>
      )}

      {state.history.length > 0 && (
        <ul className="scrabble-history">
          {[...state.history].reverse().map((move, i) => (
            <li key={i}>
              <strong>{move.player}</strong>{' '}
              {move.kind === 'play'
                ? `${move.words.join(', ')} for ${move.score}`
                : move.kind === 'ability'
                  ? abilityNote(move, (c) => characterById(c)?.label ?? c)
                  : move.kind === 'pass'
                    ? move.struckOut
                      ? 'missed three times'
                      : 'passed'
                    : 'swapped tiles'}
            </li>
          ))}
        </ul>
      )}

      {!state.dictionaryLoaded && (
        <p className="muted">
          No word list loaded, so anything spells. House rules.
        </p>
      )}
    </section>
  );
}
