/**
 * Things worth knowing about a game in progress, for somebody who has just looked up.
 *
 * The board says what the position is and the graph says how it got there, but both
 * of those want reading. This is for the other case — the game has been on in the
 * corner for an hour and you have glanced over — where one sentence at a time is
 * exactly the right amount, and the next one along will be a different sentence.
 *
 * Everything comes from the tick series, which covers the whole game, and the board,
 * rather than from the move log, which is capped at the last forty. An average
 * computed over the visible tail would be a different number every time the cap bit,
 * and nothing on screen would say so.
 *
 * The rule for what belongs here: a card only exists when it has something to say. No
 * "Lead changes: 0", no "Best word: —". A cycle padded with empty readings teaches
 * people to stop looking at it, and this is the one panel whose whole job is to be
 * glanced at.
 *
 * And the readings should be things you would not otherwise notice. "On a run", "words
 * down" and "points scored" were cut for being true and dull: the scoreboard already
 * says them. What replaced them is what nobody at the table is counting: how long each
 * person takes, where their points actually come from, which letters have not turned
 * up yet, and what is still in the bag worth waiting for.
 *
 * A layer of number theory sat under these readings for a while — that 83 is prime,
 * that there are ten thousand ways to write 33 as a sum. It was removed at the owner's
 * request, and the reason is worth keeping: nobody watching a game can check a claim
 * like that against anything. Everything here is something anybody can check against
 * the board or the clock.
 */

import {
  PREMIUMS,
  TILE_CHARMS,
  TILE_DISTRIBUTION,
  type BoardTile,
  type ScoreTick,
  type ScrabbleSeat,
  type TileCharmId,
} from '@baseball/shared';

export interface GameStat {
  id: string;
  /** What it is, in two or three words. */
  label: string;
  /** The reading itself. Short: this is the part that gets read. */
  value: string;
  /** Context, when the reading alone would be a mystery. */
  note?: string;
  /** Whose stat it is, when it belongs to one player. */
  character?: string;
}

export interface StatInput {
  seats: readonly ScrabbleSeat[];
  scores: readonly ScoreTick[];
  tilesInBag: number;
  phase: string;
  /** The board, for the readings about letters and squares. */
  board?: readonly (BoardTile | null)[];
  /** Whose turn it is, as an index into `seats`. */
  turn?: number;
  /** The time now, in milliseconds, for the clock on the current turn. */
  now?: number;
}

/**
 * A turn longer than this is somebody away from the table, not somebody thinking.
 * Family games here run over days, so a turn that took all night is left out of the
 * averages and reported instead as the longest wait.
 */
export const THINKING_CAP_S = 20 * 60;

/** A player's turns, in order, with the end-of-game reckoning left out. */
function turnsOf(scores: readonly ScoreTick[], character: string): ScoreTick[] {
  return scores.filter((t) => t.character === character && t.kind !== 'adjust' && t.kind !== 'ability');
}

const round1 = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);

const plural = (n: number, one: string, many = `${one}s`): string =>
  `${n} ${n === 1 ? one : many}`;

const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

const charmName = (id: string): string => TILE_CHARMS[id as TileCharmId]?.name ?? id;

/**
 * The word a turn is shown by: the one its player built, falling back to the longest
 * it formed. And the word it can be credited with as "longest", which has no fallback:
 * a turn whose only long word was a hook onto somebody else's has none. Ticks from a
 * server too old to send `built` are taken at their word.
 */
const shownWord = (t: ScoreTick): string | undefined => t.built || t.word;
const builtWord = (t: ScoreTick): string | undefined => (t.built !== undefined ? t.built ?? undefined : t.word);

/** Seconds as a person would say them: 12s, 1m 34s, 3h 05m, 2d 4h. */
export function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
  return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
}

export function gameStats({ seats, scores, tilesInBag, phase, board, turn, now }: StatInput): GameStat[] {
  // Turns only: the end-of-game reckoning is not one, and neither is the fox eating a tile.
  const played = scores.filter((t) => t.kind !== 'adjust' && t.kind !== 'ability');
  if (seats.length === 0 || played.length === 0) return [];

  const nameOf = (character: string): string =>
    seats.find((s) => s.character === character)?.name ?? character;

  const out: GameStat[] = [];
  const ranked = [...seats].sort((a, b) => b.score - a.score);
  const leader = ranked[0];
  const second = ranked[1];

  // --- where it stands ---------------------------------------------------------

  if (leader && second) {
    const margin = leader.score - second.score;
    out.push(
      margin === 0
        ? {
            id: 'margin',
            label: 'Level',
            value: `${leader.score} apiece`,
            note: `${nameOf(leader.character)} and ${nameOf(second.character)}`,
          }
        : {
            id: 'margin',
            label: phase === 'over' ? 'Final' : 'Ahead',
            value: `${nameOf(leader.character)} by ${margin}`,
            note: `${leader.score} to ${second.score}`,
            character: leader.character,
          },
    );
  }

  /*
   * The clock on the turn being taken now. Only once it has run a minute: a count of
   * twelve seconds is not news, a count of four minutes is a gentle nudge.
   */
  const lastAt = [...played].reverse().find((t) => t.at)?.at;
  const onTurn = turn != null && turn >= 0 ? seats[turn] : undefined;
  if (phase === 'playing' && onTurn && lastAt && now != null) {
    const waiting = (now - Date.parse(lastAt)) / 1000;
    if (waiting >= 60) {
      out.push({
        id: 'clock',
        label: 'On the clock',
        value: `${nameOf(onTurn.character)}, ${duration(waiting)}`,
        note: waiting > THINKING_CAP_S ? 'the table has gone quiet' : 'and counting',
        character: onTurn.character,
      });
    }
  }

  // --- the best thing anybody has done -----------------------------------------

  const best = played.reduce<ScoreTick | null>(
    (top, t) => (t.gained > (top?.gained ?? 0) ? t : top),
    null,
  );
  if (best && best.gained > 0) {
    out.push({
      id: 'best',
      label: 'Best play',
      value: shownWord(best) ? `${shownWord(best)} · ${best.gained}` : `${best.gained} points`,
      note: `${nameOf(best.character)}, turn ${best.turn}`,
      character: best.character,
    });
  }

  /*
   * The longest word, unless it is also the highest-scoring one — in which case the
   * card above has already said it, and a cycle that tells you the same thing twice
   * in different words is how a ticker starts feeling like filler.
   *
   * And only a word the player built. Adding an S to somebody's MASON forms MASONS, and
   * calling that your longest word takes credit for five letters you did not play.
   */
  const longest = played.reduce<ScoreTick | null>(
    (top, t) => ((builtWord(t)?.length ?? 0) > (top ? (builtWord(top)?.length ?? 0) : 0) ? t : top),
    null,
  );
  const longestWord = longest ? builtWord(longest) : undefined;
  if (longest && longestWord && longestWord.length >= 5 && longestWord !== (best ? shownWord(best) : undefined)) {
    out.push({
      id: 'longest',
      label: 'Longest word',
      value: longestWord,
      note: `${longestWord.length} letters, ${nameOf(longest.character)}`,
      character: longest.character,
    });
  }

  // --- where the points come from ------------------------------------------------

  const itemised = played.filter((t) => t.points);
  if (itemised.length >= 3) {
    const sum = { face: 0, squares: 0, charms: 0, bingo: 0 };
    for (const t of itemised) {
      sum.face += t.points!.face;
      sum.squares += t.points!.squares;
      sum.charms += t.points!.charms;
      sum.bingo += t.points!.bingo;
    }
    const rest = [
      sum.charms !== 0 ? `charms ${signed(sum.charms)}` : null,
      sum.bingo > 0 ? `bingos ${sum.bingo}` : null,
    ].filter((x): x is string => x !== null);
    out.push({
      id: 'sources',
      label: 'Where the points came from',
      value: `Letters ${sum.face} · squares ${sum.squares}`,
      ...(rest.length > 0 ? { note: rest.join(' · ') } : {}),
    });

    // Who is working the premium squares hardest, in points rather than share.
    const bySeat = seats
      .map((seat) => {
        const mine = itemised.filter((t) => t.character === seat.character);
        return {
          seat,
          squares: mine.reduce((a, t) => a + t.points!.squares, 0),
          gained: mine.reduce((a, t) => a + t.gained, 0),
        };
      })
      .filter((x) => x.squares > 0 && x.gained > 0)
      .sort((a, b) => b.squares - a.squares);
    const top = bySeat[0];
    if (top && seats.length > 1) {
      out.push({
        id: 'squares',
        label: 'Most from squares',
        value: `${nameOf(top.seat.character)}, ${top.squares}`,
        note: `${Math.round((100 * top.squares) / top.gained)}% of their points`,
        character: top.seat.character,
      });
    }
  }

  const bingos = itemised.filter((t) => t.points!.bingo > 0);
  if (bingos.length === 1) {
    const b = bingos[0]!;
    out.push({
      id: 'bingo',
      label: 'Bingo',
      value: `${nameOf(b.character)}, ${shownWord(b) ?? 'all seven'}`,
      note: `+${b.points!.bingo} for all seven tiles`,
      character: b.character,
    });
  } else if (bingos.length > 1) {
    out.push({
      id: 'bingo',
      label: 'Bingos',
      value: String(bingos.length),
      note: bingos.map((b) => `${nameOf(b.character)} ${shownWord(b) ?? ''}`.trim()).join(' · '),
    });
  }

  const fired = played.flatMap((t) => (t.flats ?? []).map((f) => ({ ...f, character: t.character })));
  if (fired.length > 0) {
    const net = fired.reduce((a, f) => a + f.amount, 0);
    const high = fired.reduce((a, f) => (f.amount > a.amount ? f : a));
    const low = fired.reduce((a, f) => (f.amount < a.amount ? f : a));
    const parts = [`best ${charmName(high.charm)} ${signed(high.amount)} (${nameOf(high.character)})`];
    if (low !== high && low.amount < 0) {
      parts.push(`worst ${charmName(low.charm)} ${signed(low.amount)} (${nameOf(low.character)})`);
    }
    out.push({
      id: 'charms',
      label: 'Charms',
      value: `${signed(net)} from ${plural(fired.length, 'charm')}`,
      note: parts.join(' · '),
    });
  }

  // --- how everybody is scoring -------------------------------------------------

  const pace = seats
    .map((seat) => {
      const mine = turnsOf(scores, seat.character);
      return { seat, turns: mine.length, per: mine.length > 0 ? seat.score / mine.length : 0 };
    })
    .filter((p) => p.turns > 0);

  if (pace.length > 0) {
    out.push({
      id: 'pace',
      label: 'Points per turn',
      value: pace
        .map((p) => `${nameOf(p.seat.character)} ${round1(p.per)}`)
        .join(' · '),
      note: `over ${plural(played.length, 'turn')}`,
    });
  }

  // --- time ------------------------------------------------------------------------

  const timed = played.filter((t) => t.seconds != null);
  const thinking = timed.filter((t) => t.seconds! <= THINKING_CAP_S);

  const averages = seats
    .map((seat) => {
      const mine = thinking.filter((t) => t.character === seat.character);
      return { seat, n: mine.length, avg: mine.length > 0 ? mine.reduce((a, t) => a + t.seconds!, 0) / mine.length : 0 };
    })
    .filter((a) => a.n >= 2)
    .sort((a, b) => b.avg - a.avg);
  if (averages.length > 0) {
    out.push({
      id: 'think',
      label: 'Thinking time',
      value: averages.map((a) => `${nameOf(a.seat.character)} ${duration(a.avg)}`).join(' · '),
      note: 'a turn, on average',
    });
  }

  const slowest = thinking.reduce<ScoreTick | null>((a, t) => (t.seconds! > (a?.seconds ?? -1) ? t : a), null);
  if (slowest && slowest.seconds! >= 60) {
    out.push({
      id: 'slowest',
      label: 'Longest think',
      value: duration(slowest.seconds!),
      note: `${nameOf(slowest.character)}, ${
        slowest.kind === 'play' && shownWord(slowest)
          ? `before ${shownWord(slowest)}`
          : slowest.kind === 'exchange'
            ? 'before swapping'
            : 'before passing'
      }`,
      character: slowest.character,
    });
  }

  const quickest = thinking
    .filter((t) => t.kind === 'play' && t.gained > 0)
    .reduce<ScoreTick | null>((a, t) => (t.seconds! < (a?.seconds ?? Infinity) ? t : a), null);
  if (quickest && quickest !== slowest && thinking.length >= 3) {
    out.push({
      id: 'quickest',
      label: 'Quickest play',
      value: duration(quickest.seconds!),
      note: `${nameOf(quickest.character)}, ${shownWord(quickest) ?? 'a play'} for ${quickest.gained}`,
      character: quickest.character,
    });
  }

  const wait = timed
    .filter((t) => t.seconds! > THINKING_CAP_S)
    .reduce<ScoreTick | null>((a, t) => (t.seconds! > (a?.seconds ?? -1) ? t : a), null);
  if (wait) {
    out.push({
      id: 'wait',
      label: 'Longest wait',
      value: duration(wait.seconds!),
      note: `for ${nameOf(wait.character)}`,
      character: wait.character,
    });
  }

  // --- letters -------------------------------------------------------------------

  const laid = seats
    .map((seat) => ({
      seat,
      letters: played
        .filter((t) => t.character === seat.character && t.tiles)
        .map((t) => t.tiles!)
        .join(''),
    }))
    .filter((x) => x.letters.length > 0)
    .sort((a, b) => b.letters.length - a.letters.length);
  if (laid.length > 0) {
    // A favourite letter needs to have come up a few times to be anybody's favourite.
    let favourite: { character: string; letter: string; count: number } | null = null;
    for (const x of laid) {
      const counts = new Map<string, number>();
      for (const ch of x.letters) if (ch >= 'A' && ch <= 'Z') counts.set(ch, (counts.get(ch) ?? 0) + 1);
      const top = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      if (top && top[1] >= 3 && (!favourite || top[1] > favourite.count)) {
        favourite = { character: x.seat.character, letter: top[0], count: top[1] };
      }
    }
    out.push({
      id: 'tiles',
      label: 'Tiles put down',
      value: laid.map((x) => `${nameOf(x.seat.character)} ${x.letters.length}`).join(' · '),
      ...(favourite
        ? { note: `${nameOf(favourite.character)}'s favourite: ${favourite.letter} × ${favourite.count}` }
        : {}),
    });
  }

  if (board) {
    const down = board.filter((t): t is BoardTile => t !== null);

    if (down.length >= 20) {
      // A blank counts as the letter it is standing in for: that is what the board shows.
      const counts = new Map<string, number>();
      for (const t of down) counts.set(t.letter, (counts.get(t.letter) ?? 0) + 1);
      const missing = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((ch) => !counts.has(ch));
      if (missing.length === 0) {
        out.push({ id: 'alphabet', label: 'Every letter', value: 'All 26 are down', note: `on a board of ${down.length} tiles` });
      } else if (missing.length <= 8) {
        out.push({
          id: 'unplayed',
          label: 'Not on the board',
          value: missing.join(', '),
          note: `${26 - missing.length} of 26 letters are down`,
        });
      }

      const common = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      if (down.length >= 25 && common[0]) {
        const then = common.slice(1, 3).map(([l, n]) => `${l} × ${n}`);
        out.push({
          id: 'common',
          label: 'Most played letter',
          value: `${common[0][0]} × ${common[0][1]}`,
          ...(then.length > 0 ? { note: `then ${then.join(' · ')}` } : {}),
        });
      }
    }

    /*
     * What is still worth waiting for: the S's, the blanks and the big four, counted
     * against the full bag. "Not on the board" rather than "in the bag", because some of
     * them are sitting on racks, and saying which would be telling.
     */
    if (phase === 'playing' && down.length >= 10) {
      const onBoard = (letter: string): number =>
        down.filter((t) => (letter === '?' ? t.blank : !t.blank && t.letter === letter)).length;
      const sLeft = (TILE_DISTRIBUTION.S ?? 0) - onBoard('S');
      const blanksLeft = (TILE_DISTRIBUTION['?'] ?? 0) - onBoard('?');
      const big = ['J', 'Q', 'X', 'Z'].filter((l) => (TILE_DISTRIBUTION[l] ?? 0) - onBoard(l) > 0);
      const bits = [
        sLeft > 0 ? `${sLeft} S` : null,
        blanksLeft > 0 ? plural(blanksLeft, 'blank') : null,
        big.length > 0 ? big.join(', ') : null,
      ].filter((x): x is string => x !== null);
      if (bits.length > 0) {
        out.push({ id: 'power', label: 'Still to come', value: bits.join(' · '), note: 'not on the board yet' });
      }
    }

    const covered = (kinds: string): { total: number; taken: number } => {
      let total = 0;
      let taken = 0;
      PREMIUMS.forEach((p, i) => {
        if (kinds.includes(p)) {
          total += 1;
          if (board[i]) taken += 1;
        }
      });
      return { total, taken };
    };
    const triple = covered('T');
    const double = covered('D*');
    if (triple.taken + double.taken > 0) {
      out.push({
        id: 'premiums',
        label: 'Word squares used',
        value: `Triple ${triple.taken} of ${triple.total}`,
        note: `double ${double.taken} of ${double.total}`,
      });
    }
  }

  // --- the swings ---------------------------------------------------------------

  const changes = leadChanges(played);
  if (changes.count > 0) {
    out.push({
      id: 'swings',
      label: 'Lead changes',
      value: String(changes.count),
      note: changes.lastTurn != null ? `the last on turn ${changes.lastTurn}` : undefined,
    });
  }
  /*
   * Only when the game has since narrowed. If the biggest lead of the game is the one
   * showing right now, the card above has already said it — and "biggest lead: 18"
   * directly after "ahead: Frog by 18" reads as a panel with nothing to say.
   */
  const current = leader && second ? leader.score - second.score : 0;
  const stale =
    changes.widest != null &&
    !(changes.widest.margin === current && changes.widest.character === leader?.character);
  if (changes.widest && changes.widest.margin > 0 && stale) {
    out.push({
      id: 'widest',
      label: 'Biggest lead',
      value: String(changes.widest.margin),
      note: `${nameOf(changes.widest.character)}, turn ${changes.widest.turn}`,
      character: changes.widest.character,
    });
  }

  // --- how much game is left -----------------------------------------------------

  if (phase !== 'over' && tilesInBag <= 20) {
    out.push({
      id: 'bag',
      label: 'Tiles left',
      value: String(tilesInBag),
      note: tilesInBag === 0 ? 'the bag is empty' : 'the bag is nearly out',
    });
  }

  return out;
}

/**
 * Lead changes and the widest margin anybody has held.
 *
 * Same rule as the graph's overtake markers, and for the same reason: only a strict
 * single leader counts, and taking the lead from nobody is not taking it from
 * somebody. The two are computed separately because they answer different questions —
 * this one wants a count over the whole game, the graph wants a position for each.
 */
function leadChanges(played: readonly ScoreTick[]): {
  count: number;
  lastTurn: number | null;
  widest: { margin: number; character: string; turn: number } | null;
} {
  const running = new Map<string, number>();
  let leader: string | null = null;
  let count = 0;
  let lastTurn: number | null = null;
  let widest: { margin: number; character: string; turn: number } | null = null;

  for (const tick of played) {
    running.set(tick.character, tick.total);

    const totals = [...running.entries()].sort((a, b) => b[1] - a[1]);
    const top = totals[0];
    if (!top || top[1] <= 0) continue;
    const tied = totals.length > 1 && totals[1]![1] === top[1];

    if (!tied) {
      if (leader != null && top[0] !== leader) {
        count += 1;
        lastTurn = tick.turn;
      }
      leader = top[0];

      /*
       * Only once somebody has somebody to be ahead *of*. With one player on the
       * board the difference from nothing is their whole score, which would report
       * the opening word as the biggest lead of the game.
       */
      if (totals.length > 1) {
        const margin = top[1] - totals[1]![1];
        if (!widest || margin > widest.margin) {
          widest = { margin, character: top[0], turn: tick.turn };
        }
      }
    }
  }

  return { count, lastTurn, widest };
}
