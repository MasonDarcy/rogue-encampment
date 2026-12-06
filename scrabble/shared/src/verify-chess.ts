/**
 * Holds the chess rules to account.
 *
 * Perft is the whole ballgame: count every legal move sequence to depth N and
 * compare against the published numbers. A move generator that miscounts by
 * one node somewhere has a castling, en-passant or pin bug — there is no
 * partial credit and no way to pass by luck. The three positions are the
 * standard ones: the initial position, Kiwipete (castling and checks
 * everywhere), and the CPW endgame position (en-passant pins).
 *
 *   npx tsx packages/shared/src/verify-chess.ts
 */

import {
  applyChessMove,
  chessSAN,
  chessStatus,
  fromFEN,
  initialChessPosition,
  legalChessMoves,
  perft,
  toFEN,
} from './chess.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// --- FEN round-trips --------------------------------------------------------

{
  const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  check(toFEN(fromFEN(start)) === start, 'FEN round-trips the initial position');
  const kiwi = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
  check(toFEN(fromFEN(kiwi)) === kiwi, 'FEN round-trips Kiwipete');
}

// --- perft ------------------------------------------------------------------

const cases: Array<{ name: string; fen: string; counts: number[] }> = [
  {
    name: 'initial position',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    counts: [20, 400, 8902, 197281],
  },
  {
    name: 'Kiwipete',
    fen: 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    counts: [48, 2039, 97862],
  },
  {
    name: 'CPW position 3 (en-passant pins)',
    fen: '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
    counts: [14, 191, 2812, 43238],
  },
];

for (const c of cases) {
  const pos = fromFEN(c.fen);
  for (let depth = 1; depth <= c.counts.length; depth += 1) {
    const got = perft(pos, depth);
    const want = c.counts[depth - 1]!;
    check(got === want, `perft(${depth}) ${c.name}: ${got} (want ${want})`);
  }
}

// --- endings ----------------------------------------------------------------

{
  // Fool's mate, the fastest checkmate there is.
  let pos = initialChessPosition();
  const play = (from: string, to: string) => {
    const sq = (s: string) => 'abcdefgh'.indexOf(s[0]!) + (Number(s[1]) - 1) * 8;
    const move = legalChessMoves(pos).find((m) => m.from === sq(from) && m.to === sq(to));
    if (!move) throw new Error(`no move ${from}-${to} in ${toFEN(pos)}`);
    const san = chessSAN(pos, move);
    pos = applyChessMove(pos, move);
    return san;
  };
  play('f2', 'f3');
  play('e7', 'e5');
  play('g2', 'g4');
  const mateSAN = play('d8', 'h4');
  const st = chessStatus(pos);
  check(st.over && st.result === 'checkmate', "fool's mate is checkmate");
  check(mateSAN === 'Qh4#', `the mating move says so: ${mateSAN}`);
}

{
  const st = chessStatus(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'));
  check(st.over && st.result === 'stalemate', 'the classic corner stalemate is stalemate');
}

{
  const st = chessStatus(fromFEN('8/8/4k3/8/8/3NK3/8/8 w - - 0 1'));
  check(st.over && st.result === 'dead position', 'king and knight against king is dead');
}

{
  const st = chessStatus(fromFEN('8/8/4k3/8/8/2NNK3/8/8 w - - 0 1'));
  check(!st.over, 'two knights is still (technically) a game');
}

// --- SAN --------------------------------------------------------------------

{
  // Two knights able to reach the same square must be told apart.
  const pos = fromFEN('k7/8/8/8/8/8/8/N1N1K3 w - - 0 1');
  const move = legalChessMoves(pos, 0).find((m) => m.to === 17)!; // a1 knight to b3
  check(chessSAN(pos, move) === 'Nab3', `knight disambiguation: ${chessSAN(pos, move)}`);
}

{
  const pos = fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const castles = legalChessMoves(pos, 4).filter((m) => Math.abs(m.to - m.from) === 2);
  check(castles.length === 2, 'both castles available on an open rank');
  const sans = castles.map((m) => chessSAN(pos, m)).sort();
  check(sans.join(',') === 'O-O,O-O-O', `castles spoken properly: ${sans.join(' ')}`);
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nall good');
