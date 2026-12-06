/**
 * The score graph, on the grass beside the board.
 *
 * Everybody's running total against the turn it happened on, as a step per player:
 * flat until your turn comes round, then a riser the height of the word you played.
 * Two lines crossing is somebody being overtaken, which is marked, because it is the
 * moment worth noticing and it is easy to miss while you are staring at your rack.
 *
 * Drawing and interaction only — the geometry is all in lib/scoregraph.ts.
 *
 * Some notes on the choices, since charts have more conventions than scenery does:
 *
 *  - Lines are identified by the sprite at the end of each one, not by their colour
 *    alone. The players' colours are their colours everywhere else on this page and
 *    they are not a palette designed for this — frog's green and raccoon's pink are
 *    close enough under red-green colour blindness to be a coin toss, and fox and
 *    raccoon are close even with full colour vision. The sprites settle it; so does
 *    the standings row, which is a legend and a scoreboard at once.
 *  - No number on any point. The riser's height is the score, the standings row has
 *    the totals, and the readout under it says what a given turn was. The play log on
 *    the other side of the board is the table view: every move, every word, in text.
 *  - Hover is a nearest-turn crosshair rather than a floating tooltip. A tooltip in a
 *    panel this narrow would cover the chart it was explaining.
 */

import { useState } from 'react';

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { BOX, SPRITE, scoreGraph, standingsAt, turnAtFraction } from '../lib/scoregraph.js';
import { CharacterSprite } from './CharacterSprite.js';

export function ScoreGraph({
  seats,
  scores,
}: {
  seats: readonly ScrabbleSeat[];
  scores: readonly ScoreTick[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const model = scoreGraph(seats, scores);

  // Nothing has been played yet. An empty pair of axes says less than no panel.
  if (!model.ready) return null;

  const shown = hover ?? model.latest?.turn ?? model.turns;
  const tick = scores.find((t) => t.turn === shown) ?? null;
  const standing = standingsAt(model, shown);
  const overtake = model.overtakes.find((o) => o.turn === shown) ?? null;
  const crosshairX =
    BOX.left + (shown / model.turns) * (BOX.right - BOX.left);

  const board = [...model.series].sort((a, b) => b.final - a.final);

  const track = (e: React.PointerEvent<SVGSVGElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    setHover(turnAtFraction(model, (e.clientX - rect.left) / rect.width));
  };

  return (
    <section className="score-graph">
      <h4>Scores</h4>

      <svg
        viewBox={`0 0 ${BOX.width} ${BOX.height}`}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`Score by turn. ${board
          .map((s) => `${s.name} ${s.final}`)
          .join(', ')}.`}
      >
        {/* Grid: solid hairlines, a shade off the panel, with the axis rule at zero. */}
        {model.grid.map((g) => (
          <line
            key={g.score}
            className={g.score === 0 ? 'graph-axis' : 'graph-grid'}
            x1={BOX.left}
            x2={BOX.right}
            y1={g.y}
            y2={g.y}
          />
        ))}

        {/*
          Where the lead changed hands: a faint rule and a caret in the colour of
          whoever took it. Drawn under the lines so it never obscures a score.
        */}
        {model.overtakes.map((o) => (
          <g key={`${o.turn}${o.character}`}>
            <line className="graph-overtake" x1={o.x} x2={o.x} y1={BOX.top} y2={BOX.bottom} />
            <path
              className="graph-caret"
              d={`M ${o.x - 2.6} ${BOX.top - 1} L ${o.x} ${BOX.top - 4.4} L ${o.x + 2.6} ${BOX.top - 1} Z`}
              fill={model.series.find((s) => s.character === o.character)?.colour ?? '#fff'}
            />
          </g>
        ))}

        {shown > 0 && (
          <line
            className="graph-crosshair"
            x1={crosshairX}
            x2={crosshairX}
            y1={BOX.top - 5}
            y2={BOX.bottom}
          />
        )}

        {model.series.map((s) => (
          <g key={s.character}>
            <path className="graph-line" d={s.path} stroke={s.colour} />

            {/* A dot on the turns that scored. The flat runs are passes and swaps. */}
            {s.points
              .filter((p) => p.gained > 0)
              .map((p) => (
                <circle
                  key={p.turn}
                  className="graph-dot"
                  cx={p.x}
                  cy={p.y}
                  r={2.2}
                  fill={s.colour}
                />
              ))}

            {/*
              The endpoint sprite, which is what tells the lines apart. Nested SVG,
              so its own 12×12 grid stays square inside this one's coordinates.
            */}
            <g
              transform={`translate(${s.label.x.toFixed(2)} ${(s.label.y - SPRITE / 2).toFixed(2)})`}
            >
              <CharacterSprite character={s.character} size={SPRITE} />
            </g>
          </g>
        ))}

        {/* The hovered turn, marked on every line at once. */}
        {standing.map((p) => {
          const y =
            BOX.bottom - (Math.min(model.top, p.total) / model.top) * (BOX.bottom - BOX.top);
          return (
            <circle
              key={p.character}
              className="graph-mark"
              cx={crosshairX}
              cy={y}
              r={3.1}
              fill={p.colour}
            />
          );
        })}
      </svg>

      {/* Legend and scoreboard in one: identity, in order of who is winning. */}
      <ol className="graph-standings">
        {board.map((s) => (
          /*
            Sprite and number, no name. The name is on the seat list above the board
            and in the readout below, and repeating it here made a legend that was
            mostly text about a chart three inches tall. `title` keeps it reachable.
          */
          <li key={s.character} className={s.leading ? 'is-leading' : ''} title={s.name}>
            <CharacterSprite character={s.character} size={15} className="log-sprite" />
            <span className="graph-total">{s.final}</span>
          </li>
        ))}
      </ol>

      <p className="graph-readout">
        {tick ? (
          <TurnText
            tick={tick}
            who={model.series.find((s) => s.character === tick.character)?.name ?? tick.character}
          />
        ) : (
          `turn ${shown}`
        )}
        {overtake && (
          <span className="graph-flag">
            {' · '}
            {model.series.find((s) => s.character === overtake.character)?.name} took the lead
          </span>
        )}
      </p>
    </section>
  );
}

/** One line of plain English about a turn. */
function TurnText({ tick, who }: { tick: ScoreTick; who: string }) {
  if (tick.kind === 'adjust') {
    return (
      <>
        end of game · {who} {tick.gained > 0 ? `+${tick.gained}` : tick.gained} from the racks
      </>
    );
  }
  if (tick.kind === 'ability') return <>turn {tick.turn} · {who}: {tick.note ?? `a power, ${tick.gained}`}</>;
  if (tick.kind === 'pass') return <>turn {tick.turn} · {who} passed</>;
  if (tick.kind === 'exchange') return <>turn {tick.turn} · {who} swapped tiles</>;
  return (
    <>
      turn {tick.turn} · {who} played {tick.word ?? 'a word'} for {tick.gained}
    </>
  );
}
