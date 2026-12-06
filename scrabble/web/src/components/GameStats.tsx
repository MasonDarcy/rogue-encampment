/**
 * The stat cycle, under the score graph.
 *
 * One reading at a time, held for fifteen seconds, then a fade to the next. Cycling
 * rather than listing: the panel is a few inches wide and a list of ten statistics in
 * it would be a wall nobody reads, where one sentence at a time gets read every time.
 *
 * Fifteen seconds is longer than it sounds — the conditions ticker in the top bar
 * holds for five — and it is deliberate. That one is glanceable weather; this is a
 * sentence about a game you may not have been watching, and it wants long enough to
 * finish reading, notice it is interesting, and look at the board.
 *
 * The dots say how many more there are, which is the one thing a cycling panel has to
 * admit to: without them it looks like a single fact that keeps changing its mind.
 */

import { useEffect, useState } from 'react';

import type { BoardTile, ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { gameStats } from '../lib/gamestats.js';
import { CharacterSprite } from './CharacterSprite.js';

/** How long each reading holds. */
export const HOLD_MS = 15_000;

export function GameStats({
  seats,
  scores,
  tilesInBag,
  phase,
  board,
  turn,
}: {
  seats: readonly ScrabbleSeat[];
  scores: readonly ScoreTick[];
  tilesInBag: number;
  phase: string;
  board?: readonly (BoardTile | null)[];
  turn?: number;
}) {
  const [index, setIndex] = useState(0);
  // `now` is read at render, and the table re-renders on every poll, so the clock card keeps time.
  const stats = gameStats({ seats, scores, tilesInBag, phase, board, turn, now: Date.now() });
  const count = stats.length;

  /*
   * The timer knows nothing about the list, and that is deliberate.
   *
   * It was set up with the list length as its dependency, which reads as the obvious
   * thing and is a trap: the list grows and shrinks as the game gives it more to say —
   * a streak begins, the bag drops under twenty — and every one of those changes tore
   * the interval down and started a fresh fifteen seconds. Two quick moves in a row
   * and the cycle would simply stop advancing, with nothing to show why.
   *
   * So the index counts up forever and the modulo below maps it onto whatever the
   * list currently holds.
   */
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => i + 1), HOLD_MS);
    return () => window.clearInterval(timer);
  }, []);

  if (count === 0) return null;

  const at = index % count;
  const stat = stats[at]!;

  return (
    <section className="game-stats">
      {/*
        Named, and with the dots in the heading rather than under the card.
        Without a heading this panel sat directly above the definition panel in the
        same colours and read as its subtitle — the first person to see it could not
        find the statistics that were on the screen in front of them. The dots beside
        the name are what say the reading will change.
      */}
      <header className="stat-head">
        <h4>Stats</h4>
        <ol className="stat-dots" aria-hidden="true">
          {stats.map((s, i) => (
            <li key={s.id} className={i === at ? 'is-on' : ''} />
          ))}
        </ol>
      </header>

      {/* Keyed, so each reading fades in on its own rather than the text swapping. */}
      <div className="stat-card" key={stat.id}>
        {stat.character && (
          <CharacterSprite character={stat.character} size={16} className="log-sprite" />
        )}
        <div className="stat-body">
          <span className="stat-label">{stat.label}</span>
          <span className="stat-value">{stat.value}</span>
          {stat.note && <span className="stat-note">{stat.note}</span>}
          {/*
            The layer underneath: what the number itself is. Only ever present when
            there is something to say about it, so most readings do not carry one.
          */}
        </div>
      </div>
    </section>
  );
}
