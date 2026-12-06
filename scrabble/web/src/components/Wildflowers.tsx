/**
 * Wildflowers in the grass beside the board, and the things that visit them.
 *
 * One patch per gutter, filling whatever green is left under the log and the
 * definition panel. Where the beds under the board are a scoreboard you can read,
 * this is closer to weather: the lawn gradually fills with whoever has been
 * scoring, in their colour, and nobody has to look at it for it to work.
 *
 * Drawing only — every position comes from lib/wildflowers.ts, so this file has no
 * numbers in it that a test cannot reach. The bees are animated in CSS with the
 * flower coordinates handed over as custom properties, which keeps the movement on
 * transforms and off the main thread: this page sits open on a tablet for an hour
 * and a JavaScript animation loop for two bees would be a poor trade.
 */

import type { CSSProperties } from 'react';

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { PlantArt } from './PlantArt.js';
import {
  BUG_SIZE,
  PATCH_DEPTH,
  PATCH_WIDTH,
  pollinatorsFor,
  wildflowersFor,
  type Pollinator,
  type Side,
  type Wildflower,
} from '../lib/wildflowers.js';

const STEM = '#4f7a35';
const LEAF = '#5f8f3e';

export function Wildflowers({
  seats,
  side,
  scores = [],
}: {
  seats: readonly ScrabbleSeat[];
  side: Side;
  scores?: readonly ScoreTick[];
}) {
  /*
   * The whole meadow, then this half of it. Both patches compute the full set
   * because a flower's side is part of its seed rather than a consequence of the
   * order things are laid out in — which is what stops a flower from hopping
   * gutters when somebody else scores.
   */
  const all = wildflowersFor(seats, scores);
  const flowers = all.filter((f) => f.side === side);
  if (flowers.length === 0) return null;

  const visitors = pollinatorsFor(all, side);

  return (
    <div className={`wildflowers is-${side}`} aria-hidden="true">
      <svg viewBox={`0 0 ${PATCH_WIDTH} ${PATCH_DEPTH}`}>
        {flowers.map((f, i) => (
          <Plant key={`${f.character}:${i}`} flower={f} />
        ))}
        {visitors.map((p, i) => (
          <Visitor key={`${p.kind}${i}`} bug={p} />
        ))}
      </svg>
    </div>
  );
}

/**
 * One plant, in the scene.
 *
 * The same drawing the beds and the victory lawn use, so a word puts the *same* thing
 * in the grass beside the board as it puts in its owner's bed. It used to be three
 * generic shapes chosen by a dice roll, which looked pleasant and said nothing.
 *
 * The player's colour is kept, though. Species tells you what somebody played and
 * colour tells you who played it, and losing the second to gain the first would be a
 * poor trade in a two-player game.
 */
function Plant({ flower: f }: { flower: Wildflower }) {
  const tinted = {
    ...f.species,
    palette: [f.species.palette[0], f.species.palette[1], f.bloom] as [string, string, string],
  };

  return (
    <g transform={`translate(${f.x.toFixed(2)} ${f.y.toFixed(2)})`}>
      <PlantArt
        plant={{
          species: tinted,
          word: f.character,
          vigour: f.vigour,
          gained: Math.round(f.vigour * 30),
          length: Math.round(f.height / 3),
          turn: f.turn,
        }}
        x={0}
        baseY={0}
        scale={f.scale * 3.4}
      />
    </g>
  );
}

/**
 * A bee or a moth, working four flowers.
 *
 * The route is four `--x`/`--y` pairs and the keyframes in styles.css walk them,
 * pausing at each. `px` on an SVG element's CSS transform is one user unit, so the
 * stops arrive in the same coordinates the flowers were laid out in and the whole
 * thing scales with the patch.
 *
 * The inline transform is the resting position: with animations off — a reduced
 * motion setting — the bug simply sits on the first flower rather than collecting
 * in the corner at 0,0.
 */
function Visitor({ bug }: { bug: Pollinator }) {
  const route: Record<string, string> = {};
  bug.stops.forEach((s, i) => {
    route[`--x${i}`] = `${s.x.toFixed(2)}px`;
    route[`--y${i}`] = `${s.y.toFixed(2)}px`;
  });

  const style = {
    ...route,
    animationDuration: `${bug.durationS.toFixed(1)}s`,
    animationDelay: `${bug.delayS.toFixed(1)}s`,
    transform: 'translate(var(--x0), var(--y0))',
  } as CSSProperties;

  return (
    <g className="pollinator" style={style}>
      <g className="bug-bob" style={{ animationDuration: `${bug.bobS.toFixed(2)}s` } as CSSProperties}>
        {/*
          The art is scaled here rather than in the route: the route is in the
          patch's own coordinates, because that is where the flowers are, and
          scaling it would move every stop.
        */}
        <g transform={`scale(${BUG_SIZE})`}>{bug.kind === 'bee' ? <Bee /> : <Moth />}</g>
      </g>
    </g>
  );
}

/** Drawn just above the flower head, so it reads as hovering rather than perched. */
function Bee() {
  return (
    <g transform="translate(0 -3.2)">
      <ellipse className="bug-wing" cx={-0.6} cy={-1.5} rx={2} ry={1.2} fill="#dceaf2" opacity={0.6} />
      <ellipse className="bug-wing" cx={1} cy={-1.7} rx={1.7} ry={1} fill="#dceaf2" opacity={0.5} />
      <ellipse cx={0} cy={0} rx={2.3} ry={1.5} fill="#e8b13c" />
      <path d="M -0.9 -1.4 v 2.8" stroke="#2a211c" strokeWidth={0.8} />
      <path d="M 0.7 -1.3 v 2.6" stroke="#2a211c" strokeWidth={0.8} />
      <circle cx={2.1} cy={-0.2} r={0.9} fill="#2a211c" />
    </g>
  );
}

/** A cabbage white. Paler and rounder, so the two are told apart at four pixels. */
function Moth() {
  return (
    <g transform="translate(0 -3.6)">
      <ellipse className="bug-wing" cx={-1.5} cy={-0.4} rx={2.2} ry={1.8} fill="#f2f0e2" opacity={0.85} />
      <ellipse className="bug-wing" cx={1.5} cy={-0.4} rx={2.2} ry={1.8} fill="#e6e4d2" opacity={0.85} />
      <ellipse cx={0} cy={0} rx={0.7} ry={1.6} fill="#6b6152" />
    </g>
  );
}
