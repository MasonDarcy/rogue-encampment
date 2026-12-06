/**
 * The chess table.
 *
 * Run the way the Scrabble table is, and deliberately so: the same two-second
 * poll, the same claim-a-piece seating with the same tokens, the same lawn
 * around the board with the same stream and the same woman throwing the same
 * ball for the same dog. One cottage, two tables.
 *
 * Interaction is tap-to-move: pick a piece up by tapping it, the squares it
 * may go to light, tap one and the move posts. No drag — a chess move is a
 * choice between at most a couple dozen squares, and lighting them is both
 * the clearer interface and the one that works identically for a mouse, a
 * finger and a screen reader. The legal-move list comes from the server per
 * selection, so the client never has an opinion about the rules; the shared
 * module is on hand but the server's answer is the one that counts.
 */

import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  ChessColor,
  ChessPieceType,
  ChessStateView,
  ScrabbleSeat,
} from '@baseball/shared';
import {
  CHARACTERS,
  CHESS_GLYPHS,
  CHESS_POINTS,
  chessSqName,
  fromFEN,
} from '@baseball/shared';

import { audio } from '../lib/sound.js';

import { CharacterSprite } from './CharacterSprite.js';
import { LawnLife, LawnScenery, LawnWalkers } from './LawnLife.js';
import { LawnStream } from './LawnStream.js';
import { Wildflowers } from './Wildflowers.js';
import { useIsPhone } from './Scrabble.js';

const POLL_MS = 2000;

/** Same per-tab seat memory as Scrabble, under chess's own keys. */
function tokenKey(): string {
  const slot = new URLSearchParams(window.location.search).get('seat');
  return slot && /^[0-9]{1,2}$/.test(slot) ? `chess-token-${slot}` : 'chess-token';
}

const TOKEN_KEY = tokenKey();

function openSecondWindow(): void {
  let slot = 2;
  while (slot < 20 && localStorage.getItem(`chess-token-${slot}`)) slot += 1;
  window.open(`${window.location.pathname}?seat=${slot}`, `chess-seat-${slot}`);
}

/**
 * Chess seats dressed as Scrabble seats, for the lawn.
 *
 * The gardens, wildflowers and shore flowers all grow on `score`, graded by
 * `best` and weeded by `barren` — vocabulary from the other table. Captured
 * material maps on with a ×3 gain so a well-fought middlegame fills a bed the
 * way a good Scrabble evening does, `best` is the finest single capture, and
 * chess has no barren turns: nobody weeds this garden.
 */
function asLawnSeats(state: ChessStateView): ScrabbleSeat[] {
  return state.seats.map((s) => ({
    character: s.character,
    name: s.name,
    score: s.score * 3,
    tiles: s.captured.length,
    connected: s.connected,
    words: s.captured.length,
    best: Math.max(0, ...s.captured.map((p) => CHESS_POINTS[p])) * 3,
    barren: 0,
  }));
}

/**
 * What a move took, if anything.
 *
 * The server records this now, but the moves already in a game's log predate
 * that — so when the record is silent, the position before the move is asked
 * instead: whatever of the other colour was standing on the arrival square.
 * That misses en passant, where the victim is not where the capturer landed,
 * which is exactly why the server records it rather than leaving it to be
 * inferred. An old en-passant capture simply goes unmourned.
 */
function victimOf(
  history: ChessStateView['history'],
  i: number,
): { type: ChessPieceType; color: ChessColor; at: number } | null {
  const m = history[i];
  if (!m) return null;
  const foe: ChessColor = m.color === 'w' ? 'b' : 'w';
  if (m.captured && m.capturedAt != null) {
    return { type: m.captured, color: foe, at: m.capturedAt };
  }
  const before = history[i - 1]?.fen;
  if (!before || m.to == null) return null;
  const stood = fromFEN(before).board[m.to];
  return stood && stood.color === foe ? { type: stood.type, color: foe, at: m.to } : null;
}

/**
 * A small diagram of one position.
 *
 * Built from the FEN the server recorded with the move, so it shows exactly
 * what the board looked like rather than an approximation reconstructed from
 * notation. The squares the move ran between are lit, which is the whole point
 * of the thing: at this size you cannot read a position, but you can always
 * see what just moved and where it went.
 */
function MiniBoard({
  fen,
  from,
  to,
  flipped,
  nonce,
  victim,
}: {
  fen: string;
  from?: number;
  to?: number;
  flipped: boolean;
  /** Bumped to play the movement again without changing which move is shown. */
  nonce: number;
  /** What this move took, and where it was standing when it happened. */
  victim?: { type: ChessPieceType; color: ChessColor; at: number } | null;
}) {
  const board = fromFEN(fen).board;
  const ranks = flipped ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  /** Where a square sits on screen, in columns and rows from the top left. */
  const place = (sq: number) => ({
    col: flipped ? 7 - (sq % 8) : sq % 8,
    row: flipped ? Math.floor(sq / 8) : 7 - Math.floor(sq / 8),
  });

  const a = from != null ? place(from) : null;
  const b = to != null ? place(to) : null;
  const moved = b ? board[to!] : null;
  const animating = a != null && b != null && moved != null;

  /*
   * The slide is run by hand rather than by a CSS class.
   *
   * A declarative animation restarts whenever React happens to rebuild the
   * element, so a poll landing mid-glide sent the piece back to the start —
   * intermittently, which is the worst kind. Driven from an effect keyed on
   * the move (and the replay button), it plays exactly once per move and
   * re-renders cannot touch it.
   */
  const ghostRef = useRef<HTMLSpanElement | null>(null);
  const victimRef = useRef<HTMLSpanElement | null>(null);
  const burstRef = useRef<HTMLSpanElement | null>(null);
  const dx = a && b ? (a.col - b.col) * 100 : 0;
  const dy = a && b ? (a.row - b.row) * 100 : 0;
  useEffect(() => {
    const el = ghostRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const anim = el.animate(
      [
        { transform: `translate(${dx}%, ${dy}%)` },
        { transform: 'translate(0, 0)' },
      ],
      { duration: 900, easing: 'cubic-bezier(0.4, 0.1, 0.25, 1)', fill: 'both' },
    );
    // The piece already standing on the destination waits for the slide.
    const landing = el.parentElement?.querySelector<HTMLElement>('.mini-sq.is-to .mini-piece');
    const hide = landing?.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], {
      duration: 900,
      easing: 'steps(2, end)',
      fill: 'both',
    });
    /*
     * The victim, dying on the beat the capturer arrives — it stands its
     * ground for most of the slide, takes the hit at 78%, and bursts. Timed
     * off the same 900ms so the pop always lands with the piece rather than
     * near it.
     */
    /*
     * Linear at the animation level, easing per keyframe: an easing in the
     * options warps the whole timeline, which puts the offsets in eased space
     * rather than wall-clock — the first cut of this struck the piece a
     * quarter of a second before the capturer reached it.
     */
    const struck = victimRef.current?.animate(
      [
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0 },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.74 },
        { opacity: 1, transform: 'scale(1.3) rotate(-8deg)', offset: 0.82, easing: 'ease-out' },
        { opacity: 0, transform: 'scale(0.25) rotate(22deg)', offset: 1 },
      ],
      { duration: 900, easing: 'linear', fill: 'both' },
    );
    const burst = burstRef.current?.animate(
      [
        { opacity: 0, transform: 'scale(0.3)', offset: 0 },
        { opacity: 0, transform: 'scale(0.3)', offset: 0.76 },
        { opacity: 0.85, transform: 'scale(0.9)', offset: 0.86, easing: 'ease-out' },
        { opacity: 0, transform: 'scale(2.1)', offset: 1 },
      ],
      { duration: 900, easing: 'linear', fill: 'both' },
    );
    return () => {
      anim.cancel();
      hide?.cancel();
      struck?.cancel();
      burst?.cancel();
    };
  }, [nonce, dx, dy]);

  return (
    <div
      className={animating ? 'mini-board is-animating' : 'mini-board'}
      aria-hidden="true"
      key={nonce}
    >
      {ranks.map((rank) => (
        <div key={rank} className="mini-row">
          {files.map((file) => {
            const sq = rank * 8 + file;
            const piece = board[sq];
            return (
              <span
                key={sq}
                className={[
                  'mini-sq',
                  (rank + file) % 2 === 0 ? 'is-dark' : 'is-light',
                  sq === from ? 'is-from' : '',
                  sq === to ? 'is-to' : '',
                  piece ? `is-${piece.color}` : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {piece && <span className="mini-piece">{CHESS_GLYPHS.b[piece.type]}</span>}
              </span>
            );
          })}
        </div>
      ))}

      {/*
        The move itself, twice over: a red arrow that stays, and the piece
        sliding it once. The arrow answers "what happened" at a glance long
        after the animation has finished — which matters, because this panel
        sits there between moves rather than being opened and watched.
      */}
      {a && b && (
        <svg className="mini-arrow" viewBox="0 0 100 100">
          <defs>
            <marker
              id="mini-arrowhead"
              markerWidth="4"
              markerHeight="4"
              refX="2.6"
              refY="2"
              orient="auto"
            >
              <path d="M 0 0 L 4 2 L 0 4 z" fill="#e8503f" />
            </marker>
          </defs>
          <line
            x1={(a.col + 0.5) * 12.5}
            y1={(a.row + 0.5) * 12.5}
            x2={(b.col + 0.5) * 12.5}
            y2={(b.row + 0.5) * 12.5}
            stroke="#e8503f"
            strokeWidth={2.4}
            strokeLinecap="round"
            markerEnd="url(#mini-arrowhead)"
            opacity={0.9}
          />
        </svg>
      )}

      {/* The piece that was taken, still standing until it is struck. */}
      {victim && (
        <>
          <span
            ref={victimRef}
            className="mini-victim"
            style={{
              left: `${place(victim.at).col * 12.5}%`,
              top: `${place(victim.at).row * 12.5}%`,
              color: victim.color === 'w' ? '#f8f3e6' : '#2b241d',
            }}
          >
            {CHESS_GLYPHS.b[victim.type]}
          </span>
          <span
            ref={burstRef}
            className="mini-burst"
            style={{
              left: `${place(victim.at).col * 12.5}%`,
              top: `${place(victim.at).row * 12.5}%`,
            }}
          />
        </>
      )}

      {animating && (
        <span
          ref={ghostRef}
          className="mini-ghost"
          style={{
            left: `${b!.col * 12.5}%`,
            top: `${b!.row * 12.5}%`,
            color: moved!.color === 'w' ? '#f8f3e6' : '#2b241d',
          }}
        >
          {CHESS_GLYPHS.b[moved!.type]}
        </span>
      )}
    </div>
  );
}

/**
 * The bed a chess player fills.
 *
 * Same frame as the Scrabble gardens — the soil strip, the name, the number —
 * but what grows in it is what you have taken: the captured pieces stood up in
 * the earth like trophies, shortest to tallest, a pawn ankle-high and a queen
 * towering. It reads at a glance the way the flowers do, and it says more:
 * two players on the same points look quite different when one of them got
 * there by taking a queen.
 */
const TROPHY_HEIGHT: Readonly<Record<ChessPieceType, number>> = {
  p: 21, n: 30, b: 31, r: 33, q: 42, k: 44,
};

function ChessGarden({ seat, leading }: { seat: ChessStateView['seats'][number]; leading: boolean }) {
  const W = 230;
  const H = 92;
  const baseY = H - 13;
  // What you captured belongs to the other side, so it is drawn in their wood.
  const foe = seat.color === 'w' ? 'b' : 'w';
  const taken = [...seat.captured].sort((a, b) => CHESS_POINTS[a] - CHESS_POINTS[b]);

  return (
    <div className={`score-garden${leading ? ' is-leading' : ''}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="garden-svg" aria-hidden="true">
        <rect x={0} y={baseY} width={W} height={13} fill="#4a3a26" />
        <rect x={0} y={baseY - 1} width={W} height={2} fill="#5d4a31" />

        {taken.map((type, i) => {
          const size = TROPHY_HEIGHT[type];
          const x = 12 + ((W - 24) * (i + 0.5)) / Math.max(1, taken.length);
          return (
            <g key={i}>
              <ellipse cx={x} cy={baseY + 1.5} rx={size * 0.26} ry={2.2} fill="rgba(0,0,0,0.28)" />
              <text
                x={x}
                y={baseY + 1}
                fontSize={size}
                textAnchor="middle"
                fill={foe === 'w' ? '#f6f1e4' : '#241d17'}
                stroke={foe === 'w' ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.35)'}
                strokeWidth={0.9}
                paintOrder="stroke"
              >
                {CHESS_GLYPHS.b[type]}
              </text>
            </g>
          );
        })}

        {/* An empty bed still shows it is a bed. */}
        {taken.length === 0 &&
          [0.3, 0.5, 0.7].map((at) => (
            <path key={at} d={`M ${W * at} ${baseY} l 0 -6`} stroke="#4f7a35" strokeWidth={1.5} />
          ))}
      </svg>

      <div className="garden-label">
        <span className="garden-name">{seat.name}</span>
        <span className="garden-meta">
          {seat.captured.length > 0
            ? `${seat.captured.length} taken`
            : seat.color === 'w'
              ? 'White'
              : 'Black'}
        </span>
        <span className="garden-score">{seat.score}</span>
      </div>
    </div>
  );
}

export function Chess({ daylight = 1 }: { daylight?: number }) {
  const phone = useIsPhone();
  const [state, setState] = useState<ChessStateView | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** The square whose piece is picked up, and where it may go. */
  const [picked, setPicked] = useState<number | null>(null);
  const [targets, setTargets] = useState<Map<number, boolean>>(new Map());
  /** A pawn waiting to be told what it becomes. */
  const [promoAt, setPromoAt] = useState<{ from: number; to: number } | null>(null);
  /** Which move the replay board is parked on; null follows the latest. */
  const [replayAt, setReplayAt] = useState<number | null>(null);
  /** Bumped to play the movement again without changing the move shown. */
  const [replayNonce, setReplayNonce] = useState(0);

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const refresh = useCallback(async () => {
    try {
      const url = tokenRef.current
        ? `/api/chess?token=${encodeURIComponent(tokenRef.current)}`
        : '/api/chess';
      const res = await fetch(url);
      if (!res.ok) return;
      setState((await res.json()) as ChessStateView);
    } catch {
      // Offline or restarting; the next poll will pick it up.
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const act = useCallback(async (path: string, body: Record<string, unknown> = {}) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/chess/${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: tokenRef.current, ...body }),
      });
      const data = (await res.json()) as ChessStateView & { error?: string };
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
  }, []);

  const join = async (character: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/chess/join', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ character }),
      });
      const data = (await res.json()) as { token?: string; state?: ChessStateView; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error ?? 'Could not take a seat.');
        return;
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      tokenRef.current = data.token;
      if (data.state) setState(data.state);
    } catch {
      setError('Could not reach the server.');
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!window.confirm('Clear the board and empty both seats?')) return;
    setPicked(null);
    setTargets(new Map());
    await fetch('/api/chess/reset', { method: 'POST' });
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    tokenRef.current = null;
    void refresh();
  };

  if (!state) {
    return (
      <section
        className="instrument scrabble chess"
        style={{ '--daylight': daylight } as React.CSSProperties}
      >
        <div className="instrument-head">
          <span className="instrument-title">Chess</span>
        </div>
        <p className="muted">Setting up the board…</p>
      </section>
    );
  }

  const you = state.you;
  const myTurn = you != null && state.turn === you.color && state.phase === 'playing';

  /*
   * Castling, as an offer you can see. The rules have always allowed it — the
   * king's two-square move comes back from the server like any other — but a
   * lit square two files away says nothing about what it is, so the
   * destinations get labelled and the rook you would grab becomes a way to
   * ask for it.
   */
  const pickedPiece = picked !== null ? state.board[picked] : null;
  const kingPicked = pickedPiece?.type === 'k' && pickedPiece.color === you?.color;
  /** Rook square → where the king lands, for the castles actually on offer. */
  const castleRooks = new Map<number, number>();
  if (kingPicked && you) {
    const base = you.color === 'w' ? 0 : 56;
    if (targets.has(base + 6)) castleRooks.set(base + 7, base + 6);
    if (targets.has(base + 2)) castleRooks.set(base + 0, base + 2);
  }
  const lawnSeats = asLawnSeats(state);

  const pickUp = async (sq: number) => {
    setPicked(sq);
    setTargets(new Map());
    try {
      const res = await fetch(
        `/api/chess/moves?token=${encodeURIComponent(tokenRef.current ?? '')}&from=${sq}`,
      );
      if (!res.ok) return;
      const data = (await res.json()) as { moves: { to: number; promo: boolean }[] };
      setTargets(new Map(data.moves.map((m) => [m.to, m.promo])));
      if (data.moves.length > 0) audio.play('tile-lift', 0.4);
    } catch {
      // The highlight list is a nicety; a failed fetch just means no lights.
    }
  };

  const playMove = async (from: number, to: number, promo?: ChessPieceType) => {
    setPicked(null);
    setTargets(new Map());
    const before = state.seats.find((s) => s.character === you?.character)?.score ?? 0;
    const next = await act('move', { from, to, ...(promo ? { promo } : {}) });
    if (next) {
      const after = next.seats.find((s) => s.character === you?.character)?.score ?? 0;
      // A capture lands with a little more weight than a quiet move.
      audio.play('tile-set', after > before ? 0.9 : 0.6);
      if (next.phase === 'over') audio.play('word-good', 0.9);
      else if (next.check) audio.play('word-bad', 0.35);
    }
  };

  const tapSquare = (sq: number) => {
    if (!myTurn || !you) return;
    const piece = state.board[sq];
    /*
     * Castle by tapping your rook, which is how it is done at a board — the
     * king's two-square walk is available too, but nobody reaches for that
     * first. Checked before the "your own piece, pick it up" branch below, or
     * tapping the rook would simply select the rook instead.
     */
    if (picked !== null && castleRooks.has(sq)) {
      void playMove(picked, castleRooks.get(sq)!);
      return;
    }
    if (picked !== null && targets.has(sq)) {
      if (targets.get(sq)) {
        setPromoAt({ from: picked, to: sq });
        return;
      }
      void playMove(picked, sq);
      return;
    }
    if (piece && piece.color === you.color) {
      if (picked === sq) {
        setPicked(null);
        setTargets(new Map());
      } else void pickUp(sq);
      return;
    }
    setPicked(null);
    setTargets(new Map());
  };

  /*
   * The board from your own side: your colour along the bottom rank. A
   * spectator gets White's view, which is what a diagram is.
   */
  const flipped = you?.color === 'b';
  const ranks = flipped ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  /** The edges the coordinates are written along, whichever way the board sits. */
  const nearRank = ranks[ranks.length - 1];
  const leftFile = files[0];

  const winner =
    state.phase === 'over' && state.endedBecause?.includes('wins')
      ? state.seats.find((s) => state.endedBecause!.includes(`${s.name} wins`))
      : null;

  /**
   * The move list as numbered pairs, White's move opening each row. Each half
   * carries its index into the history so clicking it can replay that moment.
   */
  type Half = { san: string; i: number };
  const rows: { n: number; w?: Half; b?: Half }[] = [];
  state.history.forEach((m, i) => {
    const half: Half = { san: m.san, i };
    if (m.color === 'w' || rows.length === 0) rows.push({ n: rows.length + 1, [m.color]: half });
    else rows[rows.length - 1]![m.color] = half;
  });

  const capturedTray = (color: 'w' | 'b') => {
    const seat = state.seats.find((s) => s.color === color);
    if (!seat) return null;
    return (
      <div className="chess-tray" key={color}>
        <h4>
          <CharacterSprite character={seat.character} size={18} className="log-sprite" />
          {seat.name} took
        </h4>
        {seat.captured.length === 0 ? (
          <p className="log-empty">Nothing yet.</p>
        ) : (
          <p className="chess-prisoners">
            {seat.captured.map((p, i) => (
              <span key={i} className={`chess-glyph is-${color === 'w' ? 'b' : 'w'}`}>
                {CHESS_GLYPHS.b[p]}
              </span>
            ))}
            <span className="chess-tray-points">+{seat.score}</span>
          </p>
        )}
      </div>
    );
  };

  /** One half-move in the list: a button when it can be replayed. */
  const half = (h: Half | undefined, placeholder: string) => {
    if (!h) return <span className="chess-move">{placeholder}</span>;
    const canReplay = state.history[h.i]?.fen != null;
    if (!canReplay) return <span className="chess-move">{h.san}</span>;
    return (
      <button
        type="button"
        className={replayAt === h.i ? 'chess-move is-replaying' : 'chess-move'}
        onClick={() => setReplayAt(h.i)}
        aria-label={`Replay move ${h.san}`}
      >
        {h.san}
      </button>
    );
  };

  const moveLog = (
    <div className="word-log chess-log">
      <h4>Moves</h4>
      {rows.length === 0 ? (
        <p className="log-empty">Nothing played yet. White begins.</p>
      ) : (
        <ol>
          {rows.slice(-40).map((r) => (
            <li key={r.n}>
              <span className="chess-move-no">{r.n}.</span>
              {half(r.w, '…')}
              {half(r.b, '')}
            </li>
          ))}
        </ol>
      )}
    </div>
  );

  /*
   * The replay: a small board showing the position a move produced, with the
   * squares it ran between lit. Idle it sits on the latest move — so the panel
   * is a running diagram of what just happened rather than a thing you have to
   * go and open — and the arrows walk back through the game from there.
   */
  const replayable = state.history.map((m, i) => (m.fen ? i : -1)).filter((i) => i >= 0);
  const shownIdx =
    replayAt != null && state.history[replayAt]?.fen
      ? replayAt
      : (replayable[replayable.length - 1] ?? null);
  const shown = shownIdx != null ? state.history[shownIdx] : null;
  const posInReplayable = shownIdx != null ? replayable.indexOf(shownIdx) : -1;
  const stepTo = (n: number) => {
    const next = replayable[n];
    if (next != null) setReplayAt(next);
  };

  const replayPanel = shown?.fen && (
    <div className="definition chess-replay">
      <h4>Replay</h4>
      <MiniBoard
        fen={shown.fen}
        from={shown.from}
        to={shown.to}
        flipped={flipped}
        nonce={shownIdx! * 1000 + replayNonce}
        victim={victimOf(state.history, shownIdx!)}
      />
      <p className="replay-caption">
        <CharacterSprite character={shown.character} size={16} className="log-sprite" />
        <strong>{shown.san}</strong>
        <span className="muted">
          {' '}
          — {shown.player}
          {shown.from != null && shown.to != null
            ? ` (${chessSqName(shown.from)}→${chessSqName(shown.to)})`
            : ''}
        </span>
      </p>
      <div className="replay-controls">
        <button
          type="button"
          className="ghost-btn"
          onClick={() => stepTo(posInReplayable - 1)}
          disabled={posInReplayable <= 0}
          aria-label="Previous move"
        >
          ◀
        </button>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => setReplayNonce((n) => n + 1)}
          title="Play the move again"
          aria-label="Play the move again"
        >
          ↻
        </button>
        <span className="replay-count">
          {posInReplayable + 1} / {replayable.length}
        </span>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => stepTo(posInReplayable + 1)}
          disabled={posInReplayable >= replayable.length - 1}
          aria-label="Next move"
        >
          ▶
        </button>
        {replayAt != null && (
          <button type="button" className="ghost-btn" onClick={() => setReplayAt(null)}>
            Latest
          </button>
        )}
      </div>
    </div>
  );

  const gardens = state.seats.length > 0 && (
    <div className="score-gardens">
      {state.seats.map((seat) => (
        <ChessGarden
          key={seat.character}
          seat={seat}
          leading={seat.score > 0 && seat.score === Math.max(...state.seats.map((s) => s.score))}
        />
      ))}
    </div>
  );

  return (
    <section
      className="instrument scrabble chess"
      style={{ '--daylight': daylight } as React.CSSProperties}
    >
      <div className="instrument-head">
        <span className="instrument-title">Chess</span>
        <span className="instrument-sub">
          {state.phase === 'lobby' &&
            `${state.seats.length} seated · ${state.seats.length < 2 ? 'waiting for both sides' : 'ready to start'}`}
          {state.phase === 'playing' &&
            `${state.turn === 'w' ? 'White' : 'Black'} to move${state.check ? ' · check' : ''}`}
          {state.phase === 'over' && `game over${winner ? ` · ${winner.name} won` : ''}`}
        </span>
      </div>

      <ol className="scrabble-seats">
        {state.seats.map((seat) => (
          <li
            key={seat.name}
            className={
              [
                state.phase === 'playing' && seat.color === state.turn ? 'is-turn' : '',
                you?.character === seat.character ? 'is-you' : '',
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
          >
            <span className="seat-name">
              <CharacterSprite character={seat.character} size={22} className="seat-sprite" />
              {seat.name}
              <span className={`chess-color is-${seat.color}`}>
                {seat.color === 'w' ? 'White' : 'Black'}
              </span>
              {you?.character === seat.character && <span className="seat-tag">you</span>}
            </span>
            <span className="seat-tiles">
              {seat.captured.length > 0 ? `${seat.captured.length} taken` : 'none taken'}
              {!seat.connected && state.phase !== 'lobby' && (
                <span className="seat-away" title="Not at the table right now">
                  away
                </span>
              )}
            </span>
            <span className="seat-score">+{seat.score}</span>
          </li>
        ))}
        {state.seats.length === 0 && <li className="muted">Nobody is seated yet.</li>}
      </ol>

      {state.phase === 'lobby' && (
        <div className="scrabble-lobby">
          <p className="pick-prompt">
            {you ? (
              <>
                You are the <strong>{you.name}</strong>, playing{' '}
                <strong>{you.color === 'w' ? 'White' : 'Black'}</strong>.{' '}
                {state.seats.length < 2
                  ? 'Waiting for an opponent to sit down.'
                  : 'Start whenever you are ready.'}
              </>
            ) : (
              'Pick a piece to sit down. First seated plays White.'
            )}
          </p>
          <ul className="piece-picker">
            {CHARACTERS.map((piece) => {
              const takenBy = state.seats.find((s) => s.character === piece.id);
              const mine = you?.character === piece.id;
              return (
                <li key={piece.id}>
                  <button
                    type="button"
                    className={['piece', takenBy ? 'is-taken' : '', mine ? 'is-mine' : '']
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => void join(piece.id)}
                    disabled={busy || takenBy != null || you != null}
                    aria-label={
                      mine
                        ? `${piece.label}, your piece`
                        : takenBy
                          ? `${piece.label}, taken`
                          : `Play as the ${piece.label}`
                    }
                  >
                    <CharacterSprite character={piece.id} size={52} />
                    <span className="piece-name">{piece.label}</span>
                    {takenBy && (
                      <span className="piece-flag">
                        {mine ? 'you' : takenBy.color === 'w' ? 'White' : 'Black'}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="scrabble-actions">
            <button
              type="button"
              onClick={() => void act('start')}
              disabled={busy || !you || state.seats.length < 2}
            >
              Start game
            </button>
            {you && (
              <button type="button" className="ghost-btn" onClick={() => void act('leave')}>
                Give up my seat
              </button>
            )}
            <button type="button" className="ghost-btn" onClick={() => void reset()}>
              Reset table
            </button>
            <button type="button" className="ghost-btn" onClick={openSecondWindow}>
              Add a player on this device
            </button>
          </div>
        </div>
      )}

      {state.phase !== 'lobby' && (
        <>
          <div className="scrabble-lawn">
            {/* The same lawn: scenery first, then water, life, and the pair. */}
            <LawnScenery />
            <LawnStream seats={lawnSeats} />
            <LawnLife seats={lawnSeats} />
            <LawnWalkers />
            <div className="lawn-columns">
              {!phone && (
                <div className="lawn-side">
                  {moveLog}
                  <Wildflowers seats={lawnSeats} side="left" />
                </div>
              )}
              <div
                className={myTurn ? 'chess-board is-my-turn' : 'chess-board'}
                role="grid"
                aria-label="Chess board"
              >
                {ranks.map((rank) => (
                  <div key={rank} className="chess-row" role="row">
                    {files.map((file) => {
                      const sq = rank * 8 + file;
                      const piece = state.board[sq];
                      const dark = (rank + file) % 2 === 0;
                      const isTarget = picked !== null && targets.has(sq);
                      // A king landing two files from home is a castle.
                      const isCastle =
                        isTarget && kingPicked && Math.abs(file - (picked % 8)) === 2;
                      const isCastleRook = castleRooks.has(sq);
                      return (
                        <button
                          key={sq}
                          type="button"
                          role="gridcell"
                          className={[
                            'csq',
                            dark ? 'csq-dark' : 'csq-light',
                            piece ? `csq-${piece.color}` : '',
                            picked === sq ? 'is-picked' : '',
                            isTarget ? (piece ? 'is-prey' : 'is-target') : '',
                            state.lastMove && (state.lastMove.from === sq || state.lastMove.to === sq)
                              ? 'is-last'
                              : '',
                            state.check && piece?.type === 'k' && piece.color === state.turn
                              ? 'is-check'
                              : '',
                            isCastle ? 'is-castle' : '',
                            isCastleRook ? 'is-castle-rook' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          onClick={() => tapSquare(sq)}
                          disabled={state.phase !== 'playing'}
                          aria-label={`${chessSqName(sq)}${
                            piece
                              ? `, ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}`
                              : ', empty'
                          }${
                            isCastle
                              ? `, castle ${file === 6 ? 'kingside' : 'queenside'}`
                              : isCastleRook
                                ? ', tap to castle'
                                : isTarget
                                  ? ', legal move'
                                  : ''
                          }`}
                        >
                          {piece && (
                            /*
                             * Always the filled glyph, coloured by CSS: the
                             * outline set renders hairline-thin at board size,
                             * and a hollow king reads as a missing texture.
                             */
                            <span className="chess-piece">{CHESS_GLYPHS.b[piece.type]}</span>
                          )}
                          {isTarget && !piece && !isCastle && (
                            <span className="csq-dot" aria-hidden="true" />
                          )}
                          {isCastle && (
                            <span className="csq-castle" aria-hidden="true">
                              {file === 6 ? 'O-O' : 'O-O-O'}
                            </span>
                          )}
                          {/*
                            Coordinates in the margins of the edge squares, the
                            way a printed diagram does it — files along the near
                            rank, ranks up the left-hand file. Inside the squares
                            rather than in gutters around the board, so the board
                            stays one clean grid and the labels flip with it when
                            Black sits down. aria-hidden: every square already
                            announces its own name.
                          */}
                          {rank === nearRank && (
                            <span className="csq-file" aria-hidden="true">
                              {'abcdefgh'[file]}
                            </span>
                          )}
                          {file === leftFile && (
                            <span className="csq-rank" aria-hidden="true">
                              {rank + 1}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              {!phone && (
                <div className="lawn-side">
                  {replayPanel}
                  <div className="definition chess-trays">
                    <h4>Prisoners</h4>
                    {capturedTray('w')}
                    {capturedTray('b')}
                  </div>
                  <Wildflowers seats={lawnSeats} side="right" />
                </div>
              )}
            </div>
            {!phone && gardens}
          </div>

          <div className="scrabble-actions">
            {state.phase === 'playing' && you && (
              <>
                {/*
                  Whose move it is, said plainly and out loud: aria-live so a
                  screen reader announces the handover, and a class the board
                  and the badge both dress from. Polling means your turn can
                  arrive while you are looking elsewhere, so it has to be
                  visible from across the room rather than inferred from which
                  seat chip is outlined.
                */}
                <p
                  className={[
                    'chess-turn-note',
                    myTurn ? 'is-yours' : 'is-waiting',
                    myTurn && state.check ? 'is-check' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-live="polite"
                >
                  <span className="turn-dot" aria-hidden="true" />
                  {myTurn ? (
                    <>
                      <strong>Your move</strong>
                      {state.check ? ' — you are in check' : ''}
                    </>
                  ) : (
                    <>
                      Waiting for{' '}
                      <strong>
                        {state.seats.find((s) => s.color === state.turn)?.name ?? 'the other side'}
                      </strong>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => {
                    if (window.confirm('Resign the game?')) void act('resign');
                  }}
                  disabled={busy}
                >
                  Resign
                </button>
              </>
            )}
            <button type="button" className="ghost-btn" onClick={() => void reset()}>
              Reset table
            </button>
          </div>

          {phone && (
            <div className="phone-low">
              {replayPanel}
              {gardens}
              {moveLog}
              <div className="definition chess-trays">
                <h4>Prisoners</h4>
                {capturedTray('w')}
                {capturedTray('b')}
              </div>
            </div>
          )}

          {!you && state.phase === 'playing' && (
            <div className="scrabble-rejoin">
              <p className="pick-prompt">
                This game is already going. Pick up a side to carry on with it.
              </p>
              <ul className="piece-picker">
                {state.seats.map((seat) => (
                  <li key={seat.character}>
                    <button
                      type="button"
                      className="piece"
                      onClick={() => void join(seat.character)}
                      disabled={busy}
                      aria-label={`Carry on as the ${seat.name}, playing ${
                        seat.color === 'w' ? 'White' : 'Black'
                      }`}
                    >
                      <CharacterSprite character={seat.character} size={52} />
                      <span className="piece-name">{seat.name}</span>
                      <span className="piece-flag">{seat.color === 'w' ? 'White' : 'Black'}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {state.phase === 'over' && <p className="scrabble-over">{state.endedBecause}</p>}
        </>
      )}

      {/* What the pawn becomes: the same sheet the blank tile uses. */}
      {promoAt && (
        <div
          className="blank-picker"
          role="dialog"
          aria-modal="true"
          aria-label="What does the pawn become?"
        >
          <div className="blank-sheet">
            <p>What does the pawn become?</p>
            <div className="blank-letters chess-promos">
              {(['q', 'r', 'b', 'n'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    const move = promoAt;
                    setPromoAt(null);
                    void playMove(move.from, move.to, p);
                  }}
                >
                  <span className={`chess-glyph is-${you?.color ?? 'w'}`}>{CHESS_GLYPHS.b[p]}</span>
                </button>
              ))}
            </div>
            <button type="button" className="ghost-btn" onClick={() => setPromoAt(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && <p className="scrabble-error">{error}</p>}
    </section>
  );
}
