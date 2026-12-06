/**
 * The end of a game: the winner's garden takes the lawn, and their name goes up.
 *
 * Two rules shape this. It grows *behind* the board — the same layer the stream is on
 * — so the one thing nobody wants covered at the end of a game is the one thing it
 * cannot cover; the board is opaque and hides whatever grows under it. And the lawn
 * gains a band of top padding while the game is over, so the banner has somewhere of
 * its own to sit rather than being laid across the top row of squares.
 *
 * The plants come up staggered from the back, which is the difference between a lawn
 * growing over and a lawn being pasted over.
 */

import type { CSSProperties } from 'react';

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { bloomFor, signatureOf } from '../lib/bloom.js';
import { bloomOf } from '../lib/characters.js';
import { CharacterSprite } from './CharacterSprite.js';
import { PlantArt } from './PlantArt.js';

export function VictoryBloom({
  seats,
  scores,
}: {
  seats: readonly ScrabbleSeat[];
  scores: readonly ScoreTick[];
}) {
  const { winner, blooms } = bloomFor(seats, scores);
  if (!winner) return null;

  const signature = signatureOf(blooms);
  const colour = bloomOf(winner.character);

  return (
    <>
      <div className="victory-bloom" aria-hidden="true">
        {/*
          One viewBox stretched over the lawn, so a plant at 50% is halfway across
          whatever size the lawn happens to be. The plants themselves are drawn in the
          same units, so they stretch with it — which for a meadow seen at a distance
          is no loss, and keeps this to a single element behind the board.
        */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {blooms.map((bloom, i) => (
            <g
              key={i}
              className="bloom-plant"
              style={{ animationDelay: `${bloom.delay.toFixed(2)}s` } as CSSProperties}
              transform={`translate(${bloom.x.toFixed(2)} ${bloom.y.toFixed(2)}) scale(${(
                bloom.scale * 0.09
              ).toFixed(3)})`}
            >
              <PlantArt plant={bloom.plant} x={0} baseY={0} scale={1} />
            </g>
          ))}
        </svg>
      </div>

      <div className="victory-banner" role="status">
        <CharacterSprite character={winner.character} size={30} />
        <span className="victory-who" style={{ color: colour }}>
          {winner.name}
        </span>
        <span className="victory-what">
          wins with {winner.score}
          {signature ? ` · a garden of ${signature.name.toLowerCase()}` : ''}
        </span>
      </div>
    </>
  );
}
