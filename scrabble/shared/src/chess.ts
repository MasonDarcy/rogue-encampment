/**
 * Chess, the rules and nothing else.
 *
 * No engine, no evaluation, no search: this module knows what moves are legal,
 * what a position's status is, and how to say a move out loud. The server is
 * the authority on the game the way it is for Scrabble — this code runs there
 * to referee, and again in the browser only to light up the squares a piece
 * may go to.
 *
 * Board layout: 64 squares, a1 = 0, h1 = 7, a8 = 56 — rank * 8 + file, from
 * White's side. FEN reads rank 8 first, which the parser handles; everything
 * else in the file thinks in this one indexing and never converts.
 *
 * Legality is done the honest way: generate pseudo-legal moves, apply each to
 * a copy, and reject any that leave the mover's king attacked. Copying a
 * 64-entry array a few dozen times per move is nothing, and it makes pins,
 * discovered checks and en-passant edge cases fall out of one rule instead of
 * five special ones. verify-chess.ts holds this to account with perft counts,
 * which are the only trustworthy test a move generator has.
 *
 * Threefold repetition is not detected — it needs position history the
 * position itself does not carry. The fifty-move rule and dead positions are.
 */

export type ChessColor = 'w' | 'b';
export type ChessPieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface ChessPiece {
  type: ChessPieceType;
  color: ChessColor;
}

/** 64 entries, a1 = 0. */
export type ChessBoard = (ChessPiece | null)[];

export interface ChessPosition {
  board: ChessBoard;
  turn: ChessColor;
  /** King- and queen-side castling rights, per colour. */
  castling: { wk: boolean; wq: boolean; bk: boolean; bq: boolean };
  /** The en-passant target square, or -1. */
  ep: number;
  /** Half-moves since the last capture or pawn move, for the fifty-move rule. */
  halfmove: number;
  fullmove: number;
}

export interface ChessMove {
  from: number;
  to: number;
  /** Present exactly when a pawn reaches the last rank. */
  promo?: ChessPieceType;
}

export const chessFile = (sq: number): number => sq % 8;
export const chessRank = (sq: number): number => Math.floor(sq / 8);
export const chessSq = (file: number, rank: number): number => rank * 8 + file;
export const chessSqName = (sq: number): string =>
  'abcdefgh'[chessFile(sq)]! + String(chessRank(sq) + 1);

/** What a piece is worth when captured; drives the gardens, not any engine. */
export const CHESS_POINTS: Readonly<Record<ChessPieceType, number>> = {
  p: 1, n: 3, b: 3, r: 5, q: 9, k: 0,
};

export const CHESS_GLYPHS: Readonly<Record<ChessColor, Record<ChessPieceType, string>>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

export function initialChessPosition(): ChessPosition {
  return fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
}

/* --- FEN --------------------------------------------------------------------
 *
 * Parsed and produced mostly for the tests — perft positions arrive as FEN —
 * but also the honest way to log a position when something needs diagnosing.
 */

export function fromFEN(fen: string): ChessPosition {
  const [placement, turn, castling, ep, half, full] = fen.trim().split(/\s+/);
  const board: ChessBoard = new Array(64).fill(null);
  let rank = 7;
  let file = 0;
  for (const ch of placement ?? '') {
    if (ch === '/') { rank -= 1; file = 0; continue; }
    if (/[1-8]/.test(ch)) { file += Number(ch); continue; }
    const color: ChessColor = ch === ch.toUpperCase() ? 'w' : 'b';
    board[chessSq(file, rank)] = { type: ch.toLowerCase() as ChessPieceType, color };
    file += 1;
  }
  return {
    board,
    turn: turn === 'b' ? 'b' : 'w',
    castling: {
      wk: (castling ?? '').includes('K'),
      wq: (castling ?? '').includes('Q'),
      bk: (castling ?? '').includes('k'),
      bq: (castling ?? '').includes('q'),
    },
    ep: ep && ep !== '-' ? chessSq('abcdefgh'.indexOf(ep[0]!), Number(ep[1]) - 1) : -1,
    halfmove: Number(half ?? 0) || 0,
    fullmove: Number(full ?? 1) || 1,
  };
}

export function toFEN(pos: ChessPosition): string {
  let placement = '';
  for (let rank = 7; rank >= 0; rank -= 1) {
    let empty = 0;
    for (let file = 0; file < 8; file += 1) {
      const p = pos.board[chessSq(file, rank)];
      if (!p) { empty += 1; continue; }
      if (empty > 0) { placement += empty; empty = 0; }
      placement += p.color === 'w' ? p.type.toUpperCase() : p.type;
    }
    if (empty > 0) placement += empty;
    if (rank > 0) placement += '/';
  }
  const c = pos.castling;
  const rights = `${c.wk ? 'K' : ''}${c.wq ? 'Q' : ''}${c.bk ? 'k' : ''}${c.bq ? 'q' : ''}` || '-';
  const ep = pos.ep >= 0 ? chessSqName(pos.ep) : '-';
  return `${placement} ${pos.turn} ${rights} ${ep} ${pos.halfmove} ${pos.fullmove}`;
}

/* --- attack detection ------------------------------------------------------- */

const KNIGHT_JUMPS: ReadonlyArray<[number, number]> = [
  [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2],
];
const KING_RING: ReadonlyArray<[number, number]> = [
  [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1],
];
const ROOK_RAYS: ReadonlyArray<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISHOP_RAYS: ReadonlyArray<[number, number]> = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Is `sq` attacked by any piece of colour `by`? */
export function chessAttacked(board: ChessBoard, sq: number, by: ChessColor): boolean {
  const f = chessFile(sq);
  const r = chessRank(sq);
  const at = (df: number, dr: number): ChessPiece | null => {
    const nf = f + df;
    const nr = r + dr;
    if (nf < 0 || nf > 7 || nr < 0 || nr > 7) return null;
    return board[chessSq(nf, nr)] ?? null;
  };

  // Pawns attack towards their opponent, so the probe looks back towards them.
  const pawnDr = by === 'w' ? -1 : 1;
  for (const df of [-1, 1]) {
    const p = at(df, pawnDr);
    if (p && p.color === by && p.type === 'p') return true;
  }
  for (const [df, dr] of KNIGHT_JUMPS) {
    const p = at(df, dr);
    if (p && p.color === by && p.type === 'n') return true;
  }
  for (const [df, dr] of KING_RING) {
    const p = at(df, dr);
    if (p && p.color === by && p.type === 'k') return true;
  }
  const ray = (dirs: ReadonlyArray<[number, number]>, types: string): boolean => {
    for (const [df, dr] of dirs) {
      for (let step = 1; step < 8; step += 1) {
        const p = at(df * step, dr * step);
        if (p === null) {
          const nf = f + df * step;
          const nr = r + dr * step;
          if (nf < 0 || nf > 7 || nr < 0 || nr > 7) break;
          continue;
        }
        if (p.color === by && types.includes(p.type)) return true;
        break;
      }
    }
    return false;
  };
  return ray(ROOK_RAYS, 'rq') || ray(BISHOP_RAYS, 'bq');
}

const kingSquare = (board: ChessBoard, color: ChessColor): number => {
  for (let i = 0; i < 64; i += 1) {
    const p = board[i];
    if (p && p.type === 'k' && p.color === color) return i;
  }
  return -1;
};

export const chessInCheck = (pos: ChessPosition, color: ChessColor): boolean =>
  chessAttacked(pos.board, kingSquare(pos.board, color), color === 'w' ? 'b' : 'w');

/* --- move generation -------------------------------------------------------- */

const PROMOS: readonly ChessPieceType[] = ['q', 'r', 'b', 'n'];

function pseudoMoves(pos: ChessPosition, from: number): ChessMove[] {
  const piece = pos.board[from];
  if (!piece || piece.color !== pos.turn) return [];
  const out: ChessMove[] = [];
  const f = chessFile(from);
  const r = chessRank(from);
  const push = (to: number): void => {
    const toRank = chessRank(to);
    if (piece.type === 'p' && (toRank === 7 || toRank === 0)) {
      for (const promo of PROMOS) out.push({ from, to, promo });
    } else out.push({ from, to });
  };
  const tryTo = (df: number, dr: number, capture = true, quiet = true): boolean => {
    const nf = f + df;
    const nr = r + dr;
    if (nf < 0 || nf > 7 || nr < 0 || nr > 7) return false;
    const to = chessSq(nf, nr);
    const there = pos.board[to] ?? null;
    if (there === null) { if (quiet) push(to); return true; }
    if (there.color !== piece.color && capture) push(to);
    return false;
  };

  if (piece.type === 'p') {
    const dr = piece.color === 'w' ? 1 : -1;
    const home = piece.color === 'w' ? 1 : 6;
    // Pushes never capture; the two-square push needs both squares clear.
    if (r + dr >= 0 && r + dr <= 7 && pos.board[chessSq(f, r + dr)] === null) {
      push(chessSq(f, r + dr));
      if (r === home && pos.board[chessSq(f, r + 2 * dr)] === null) push(chessSq(f, r + 2 * dr));
    }
    for (const df of [-1, 1]) {
      const nf = f + df;
      const nr = r + dr;
      if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
      const to = chessSq(nf, nr);
      const there = pos.board[to] ?? null;
      if (there && there.color !== piece.color) push(to);
      else if (to === pos.ep) out.push({ from, to });
    }
    return out;
  }
  if (piece.type === 'n') {
    for (const [df, dr] of KNIGHT_JUMPS) tryTo(df, dr);
    return out;
  }
  if (piece.type === 'k') {
    for (const [df, dr] of KING_RING) tryTo(df, dr);
    // Castling: rights intact, path empty, and the king neither starts, crosses
    // nor lands on an attacked square. The rook's own path only needs to be
    // empty — b1 may be attacked in a queen-side castle.
    const enemy: ChessColor = piece.color === 'w' ? 'b' : 'w';
    const base = piece.color === 'w' ? 0 : 56;
    const rights = pos.castling;
    const may = piece.color === 'w' ? [rights.wk, rights.wq] : [rights.bk, rights.bq];
    if (from === base + 4 && !chessAttacked(pos.board, from, enemy)) {
      if (
        may[0] &&
        pos.board[base + 5] === null && pos.board[base + 6] === null &&
        !chessAttacked(pos.board, base + 5, enemy) && !chessAttacked(pos.board, base + 6, enemy)
      ) out.push({ from, to: base + 6 });
      if (
        may[1] &&
        pos.board[base + 3] === null && pos.board[base + 2] === null && pos.board[base + 1] === null &&
        !chessAttacked(pos.board, base + 3, enemy) && !chessAttacked(pos.board, base + 2, enemy)
      ) out.push({ from, to: base + 2 });
    }
    return out;
  }
  const rays =
    piece.type === 'r' ? ROOK_RAYS : piece.type === 'b' ? BISHOP_RAYS : [...ROOK_RAYS, ...BISHOP_RAYS];
  for (const [df, dr] of rays) {
    for (let step = 1; step < 8; step += 1) {
      if (!tryTo(df * step, dr * step)) break;
    }
  }
  return out;
}

/**
 * Apply a move and return the position after it.
 *
 * Trusts its input to be at least pseudo-legal — callers get moves from the
 * generator or validate through legalChessMoves. Handles the three moves that
 * are more than "piece goes there": the castle's rook, the en-passant victim,
 * and promotion.
 */
export function applyChessMove(pos: ChessPosition, move: ChessMove): ChessPosition {
  const board = pos.board.slice();
  const piece = board[move.from]!;
  const target = board[move.to] ?? null;
  const next: ChessPosition = {
    board,
    turn: pos.turn === 'w' ? 'b' : 'w',
    castling: { ...pos.castling },
    ep: -1,
    halfmove: piece.type === 'p' || target ? 0 : pos.halfmove + 1,
    fullmove: pos.turn === 'b' ? pos.fullmove + 1 : pos.fullmove,
  };

  board[move.from] = null;
  board[move.to] = move.promo ? { type: move.promo, color: piece.color } : piece;

  if (piece.type === 'p') {
    if (move.to === pos.ep && target === null && chessFile(move.from) !== chessFile(move.to)) {
      // En passant: the captured pawn is behind the arrival square.
      board[chessSq(chessFile(move.to), chessRank(move.from))] = null;
    }
    if (Math.abs(chessRank(move.to) - chessRank(move.from)) === 2) {
      next.ep = chessSq(chessFile(move.from), (chessRank(move.from) + chessRank(move.to)) / 2);
    }
  }
  if (piece.type === 'k') {
    if (piece.color === 'w') { next.castling.wk = false; next.castling.wq = false; }
    else { next.castling.bk = false; next.castling.bq = false; }
    const gap = chessFile(move.to) - chessFile(move.from);
    if (Math.abs(gap) === 2) {
      const base = chessRank(move.from) * 8;
      const rookFrom = base + (gap > 0 ? 7 : 0);
      const rookTo = base + (gap > 0 ? 5 : 3);
      board[rookTo] = board[rookFrom] ?? null;
      board[rookFrom] = null;
    }
  }
  // A rook moving or being captured retires its right, whoever caused it.
  for (const sq of [move.from, move.to]) {
    if (sq === 0) next.castling.wq = false;
    if (sq === 7) next.castling.wk = false;
    if (sq === 56) next.castling.bq = false;
    if (sq === 63) next.castling.bk = false;
  }
  return next;
}

/** Every legal move, or every legal move from one square. */
export function legalChessMoves(pos: ChessPosition, from?: number): ChessMove[] {
  const squares = from !== undefined ? [from] : Array.from({ length: 64 }, (_, i) => i);
  const out: ChessMove[] = [];
  for (const sq of squares) {
    for (const move of pseudoMoves(pos, sq)) {
      const after = applyChessMove(pos, move);
      if (!chessInCheck(after, pos.turn)) out.push(move);
    }
  }
  return out;
}

export type ChessStatus =
  | { over: false; check: boolean }
  | { over: true; result: 'checkmate' | 'stalemate' | 'fifty-move rule' | 'dead position' };

/** What the position says about the game, for the side to move. */
export function chessStatus(pos: ChessPosition): ChessStatus {
  const check = chessInCheck(pos, pos.turn);
  if (legalChessMoves(pos).length === 0) {
    return { over: true, result: check ? 'checkmate' : 'stalemate' };
  }
  if (pos.halfmove >= 100) return { over: true, result: 'fifty-move rule' };

  // Dead positions, conservatively: bare kings, or one minor piece in total.
  let minors = 0;
  let other = 0;
  for (const p of pos.board) {
    if (!p || p.type === 'k') continue;
    if (p.type === 'n' || p.type === 'b') minors += 1;
    else other += 1;
  }
  if (other === 0 && minors <= 1) return { over: true, result: 'dead position' };
  return { over: false, check };
}

/**
 * A move in algebraic notation, spoken from the position it is played in.
 *
 * Real SAN including disambiguation ("Nbd7"), which needs the legal-move list
 * — two knights that can both reach a square must say which one went.
 */
export function chessSAN(pos: ChessPosition, move: ChessMove): string {
  const piece = pos.board[move.from]!;
  const target = pos.board[move.to];
  const isEp =
    piece.type === 'p' && move.to === pos.ep && chessFile(move.from) !== chessFile(move.to);
  const captures = target !== null || isEp;

  let text: string;
  const gap = chessFile(move.to) - chessFile(move.from);
  if (piece.type === 'k' && Math.abs(gap) === 2) {
    text = gap > 0 ? 'O-O' : 'O-O-O';
  } else if (piece.type === 'p') {
    text = captures
      ? `${'abcdefgh'[chessFile(move.from)]}x${chessSqName(move.to)}`
      : chessSqName(move.to);
    if (move.promo) text += `=${move.promo.toUpperCase()}`;
  } else {
    // Which siblings could also have made this landing?
    const rivals = legalChessMoves(pos).filter(
      (m) =>
        m.to === move.to &&
        m.from !== move.from &&
        pos.board[m.from]?.type === piece.type,
    );
    let disambig = '';
    if (rivals.length > 0) {
      const sameFile = rivals.some((m) => chessFile(m.from) === chessFile(move.from));
      const sameRank = rivals.some((m) => chessRank(m.from) === chessRank(move.from));
      if (!sameFile) disambig = 'abcdefgh'[chessFile(move.from)]!;
      else if (!sameRank) disambig = String(chessRank(move.from) + 1);
      else disambig = chessSqName(move.from);
    }
    text = `${piece.type.toUpperCase()}${disambig}${captures ? 'x' : ''}${chessSqName(move.to)}`;
  }

  const after = applyChessMove(pos, move);
  const status = chessStatus(after);
  if (status.over && status.result === 'checkmate') text += '#';
  else if (chessInCheck(after, after.turn)) text += '+';
  return text;
}

/** Node counts for the verifier; the only honest test a move generator has. */
export function perft(pos: ChessPosition, depth: number): number {
  if (depth === 0) return 1;
  let nodes = 0;
  for (const move of legalChessMoves(pos)) {
    nodes += depth === 1 ? 1 : perft(applyChessMove(pos, move), depth - 1);
  }
  return nodes;
}

/* --- the table's state, shared between server and client ------------------- */

export type ChessPhase = 'lobby' | 'playing' | 'over';

export interface ChessSeatView {
  character: string;
  name: string;
  color: ChessColor;
  /** Material captured, in points — what the gardens grow on. */
  score: number;
  captured: ChessPieceType[];
  connected: boolean;
}

export interface ChessMoveRecord {
  player: string;
  character: string;
  san: string;
  color: ChessColor;
  at: string;
  /**
   * The position this move produced, and the squares it ran between.
   *
   * Recorded as it happens: a position cannot be reconstructed after the fact
   * from a list of SAN without replaying the whole game, and the log is
   * truncated to the last sixty moves anyway. Absent on moves played before
   * the board started keeping them, which the replay simply skips.
   */
  fen?: string;
  from?: number;
  to?: number;
  /**
   * What this move took, and the square it was standing on — which is not the
   * arrival square when a pawn is taken en passant, the one case where the
   * victim cannot be found by looking where the capturer landed.
   */
  captured?: ChessPieceType;
  capturedAt?: number;
}

export interface ChessStateView {
  phase: ChessPhase;
  /** FEN-free wire form: the raw 64 squares. */
  board: (ChessPiece | null)[];
  turn: ChessColor;
  seats: ChessSeatView[];
  history: ChessMoveRecord[];
  check: boolean;
  /** Squares of the last move, for the board to tint. */
  lastMove: { from: number; to: number } | null;
  endedBecause: string | null;
  you: { character: string; name: string; color: ChessColor } | null;
}
