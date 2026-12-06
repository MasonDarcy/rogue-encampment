/**
 * The stream, crossing the lawn behind the board, and the life along it.
 *
 * Four passes over one path — a bank, the water, a paler middle where it is shallow,
 * and a band of fish-scale pattern — and then the current on top, as ukiyo-e wave
 * crests that appear, drift a short way downstream and fade.
 *
 * The current has been through three forms. Dashes running along the path were wrong
 * in a way that took seeing it to notice: a dash has to follow the path it is drawn
 * on, so it bends with the river and reads as debris being carried rather than as
 * water moving, and a round-capped dash at that width is a lozenge with a tail. Sine
 * waves fixed the movement but read as a diagram. Woodblock crests are the same three
 * nested lines as the sine version, drawn in the one vocabulary that survives being
 * this small — see lib/stream.ts for what of Hokusai does not.
 *
 * `preserveAspectRatio="none"` on a 0..100 square: the route is a fraction of the
 * lawn rather than a fixed shape, so the wind survives any window. It does stretch
 * the stroke, which for water is not a problem — a stream is wider in some places
 * than others anyway.
 *
 * The shore life is *not* in that SVG, and that is the one thing worth knowing about
 * this file. A stretched viewBox would stretch a turtle with it, and a turtle two
 * and a half times wider on a wide monitor is a different animal. So the reeds,
 * pebbles, lilypads and the rest are ordinary HTML positioned in percentages, each
 * holding a small fixed-size drawing: same size on every screen, and the percentages
 * land in exactly the same places as the stretched coordinates because they are
 * measured against the same box.
 *
 * Route and geometry live in lib/stream.ts, so what "on the bank" means is something
 * a test can check rather than something to squint at.
 */

import type { CSSProperties } from 'react';

import type { ScrabbleSeat } from '@baseball/shared';

import { bloomOf } from '../lib/characters.js';
import { mixHex } from '../lib/garden.js';
import {
  CURRENT_MARKS,
  FISH_JUMPS,
  SHORE_LIFE,
  shoreFlowersFor,
  streamPath,
  type ShoreFlower,
  type ShoreThing,
} from '../lib/stream.js';

const PATH = streamPath();

const REED = '#3c6b32';
const REED_DARK = '#2b4f26';
const PAD = '#3d7a3c';

export function LawnStream({ seats = [] }: { seats?: readonly ScrabbleSeat[] }) {
  const flowers = shoreFlowersFor(seats, bloomOf);

  return (
    <div className="lawn-stream" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          {/*
            Seigaiha — the fish-scale wave pattern, as the water's own texture.
            Nested scallops in one tile, repeating in the SVG's user space, painted
            as the stroke of a band down the channel so the shape of the river clips
            it. Static: the crests above it are what moves, and a moving texture
            underneath a moving crest is two things competing.
          */}
          <pattern id="seigaiha" width="5" height="2.5" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#e8ecd8" strokeWidth={0.2}>
              <path d="M 0 2.5 A 2.5 2.5 0 0 1 5 2.5" />
              <path d="M 0.9 2.5 A 1.6 1.6 0 0 1 4.1 2.5" />
              <path d="M 1.75 2.5 A 0.75 0.75 0 0 1 3.25 2.5" />
            </g>
          </pattern>
        </defs>

        {/* Wet earth either side, so the water sits in a channel. */}
        <path className="stream-bank" d={PATH} />
        <path className="stream-water" d={PATH} />
        <path className="stream-shallow" d={PATH} />
        <path className="stream-scales" d={PATH} />

        {CURRENT_MARKS.map((m, i) => (
          <g key={i} transform={`translate(${m.x.toFixed(2)} ${m.y.toFixed(2)}) rotate(${m.angle.toFixed(1)})`}>
            {/*
              The route sits on the attribute transform and the movement on a CSS
              transform inside it. They cannot share an element: a CSS transform
              replaces the attribute outright, which would drop the crest at the
              origin and leave it pointing the wrong way.
            */}
            <g
              className="current-mark"
              style={
                {
                  '--peak': m.peak.toFixed(2),
                  animationDuration: `${m.durationS.toFixed(1)}s`,
                  animationDelay: `${m.delayS.toFixed(1)}s`,
                } as CSSProperties
              }
            >
              <path className="crest-band" d={m.art.ribbon} />
              {m.art.arcs.map((d, k) => (
                <path key={k} className="crest-arc" d={d} />
              ))}
              <path className="crest-curl" d={m.art.curl} />
            </g>
          </g>
        ))}
      </svg>

      {SHORE_LIFE.map((thing, i) => (
        <Thing key={`${thing.kind}${i}`} thing={thing} />
      ))}

      {flowers.map((f, i) => (
        <BankFlower key={`${f.character}:${i}`} flower={f} />
      ))}

      {/*
        Fish, mostly not jumping. Each is invisible for all but a second of a
        long cycle; the timing lives in the data so every spot keeps its own
        schedule, and the CSS only knows how a jump looks.
      */}
      {FISH_JUMPS.map((f, i) => (
        <span
          key={`fish${i}`}
          className={f.flip ? 'shore-thing is-flipped' : 'shore-thing'}
          style={{ left: `${f.x.toFixed(2)}%`, top: `${f.y.toFixed(2)}%` }}
        >
          <Fish periodS={f.period} delayS={f.delay} />
        </span>
      ))}
    </div>
  );
}

/** A brook fish mid-leap: body, tail, back line, an eye. */
function Fish({ periodS, delayS }: { periodS: number; delayS: number }) {
  return (
    <svg
      className="fish-jump"
      width="13"
      height="8"
      viewBox="0 0 13 8"
      style={{
        animationDuration: `${periodS.toFixed(1)}s`,
        animationDelay: `${delayS.toFixed(1)}s`,
      }}
    >
      <ellipse cx={6.5} cy={4} rx={4.2} ry={2.1} fill="#8fa8b4" />
      <path d="M 2.8 4 L 0 1.8 L 0.9 4 L 0 6.2 Z" fill="#7a93a0" />
      <path d="M 5 2.4 q 1.6 -1.5 3.1 -0.1 Z" fill="#5d7683" />
      <path d="M 3.4 2.8 Q 6.5 1.6 9.6 3" stroke="#5d7683" strokeWidth={0.6} fill="none" />
      <circle cx={9.7} cy={3.4} r={0.5} fill="#22303a" />
    </svg>
  );
}

/** Rooted things hang from their base; floating ones sit on their middle. */
const ROOTED: ReadonlySet<string> = new Set(['reeds']);

function Thing({ thing }: { thing: ShoreThing }) {
  const style = { left: `${thing.x.toFixed(2)}%`, top: `${thing.y.toFixed(2)}%` };
  const cls = [
    'shore-thing',
    `is-${thing.kind}`,
    ROOTED.has(thing.kind) ? 'is-rooted' : '',
    thing.flip ? 'is-flipped' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={cls} style={style}>
      {thing.kind === 'reeds' && <Reeds seed={thing.seed} />}
      {thing.kind === 'pebbles' && <Pebbles seed={thing.seed} />}
      {thing.kind === 'lilypad' && <Lilypad seed={thing.seed} />}
      {thing.kind === 'turtle' && <Turtle />}
      {thing.kind === 'frog' && <Frog />}
      {thing.kind === 'flies' && <Flies />}
    </span>
  );
}

/** Four blades and a seed head or two. */
function Reeds({ seed }: { seed: number }) {
  const blades = [
    { x: 2, lean: -1.5, h: 17 },
    { x: 5, lean: 1, h: 21 },
    { x: 8, lean: 2.5, h: 15 },
    { x: 10.5, lean: -1, h: 19 },
  ];
  return (
    <svg width="13" height="22" viewBox="0 0 13 22">
      {blades.map((b, i) => (
        <path
          key={i}
          d={`M ${b.x} 22 Q ${b.x + b.lean * 0.4} ${22 - b.h * 0.6} ${b.x + b.lean} ${22 - b.h}`}
          stroke={i % 2 === 0 ? REED : REED_DARK}
          strokeWidth={1.3}
          fill="none"
        />
      ))}
      {seed > 0.4 && <ellipse cx={6} cy={2} rx={1.1} ry={2.4} fill="#7a6236" />}
    </svg>
  );
}

/** Three stones at the waterline. */
function Pebbles({ seed }: { seed: number }) {
  return (
    <svg width="18" height="8" viewBox="0 0 18 8">
      <ellipse cx={4.5} cy={5.5} rx={4} ry={2.3} fill="#7d8079" />
      <ellipse cx={10.5} cy={4.4} rx={3.2} ry={2.6} fill="#93958c" />
      <ellipse cx={14.8} cy={5.8} rx={2.6} ry={1.8} fill="#6c6f68" />
      {seed > 0.55 && <ellipse cx={8} cy={6.8} rx={2} ry={1.2} fill="#5d605a" />}
    </svg>
  );
}

/** A pad with a wedge out of it, and now and then a flower. */
function Lilypad({ seed }: { seed: number }) {
  return (
    <svg width="19" height="10" viewBox="0 0 19 10">
      <ellipse cx={9.5} cy={5.5} rx={9} ry={4.2} fill={PAD} />
      {/* The notch. Cut towards the middle, which is what makes it a lily pad. */}
      <path d="M 9.5 5.5 L 17 3 L 17.6 7.4 Z" fill="#1f4258" />
      <path d="M 9.5 5.5 L 3 3.4" stroke="#4d8f49" strokeWidth={0.7} />
      <path d="M 9.5 5.5 L 4 7.8" stroke="#4d8f49" strokeWidth={0.7} />
      {seed > 0.62 && (
        <>
          <circle cx={6} cy={3.4} r={1.7} fill="#f4e2ee" />
          <circle cx={6} cy={3.4} r={0.7} fill="#e8c46a" />
        </>
      )}
    </svg>
  );
}

/** Shell, head, two feet. Anything more is invisible at this size. */
function Turtle() {
  return (
    <svg width="15" height="10" viewBox="0 0 15 10">
      <ellipse cx={7} cy={6} rx={5.2} ry={3.4} fill="#4a6b3a" />
      <path d="M 2 6 q 5 -5 10 0" fill="#5d8148" />
      <path d="M 7 2.7 v 3.3 M 4.4 4.2 l 5.2 0" stroke="#3a5430" strokeWidth={0.6} />
      <circle cx={13.2} cy={5.2} r={1.8} fill="#54763f" />
      <circle cx={14} cy={4.7} r={0.45} fill="#20301b" />
      <ellipse cx={4} cy={9} rx={1.5} ry={0.9} fill="#54763f" />
      <ellipse cx={10} cy={9} rx={1.5} ry={0.9} fill="#54763f" />
    </svg>
  );
}

/** Two eyes above a body, which is all a frog needs to be a frog. */
function Frog() {
  return (
    <svg width="11" height="9" viewBox="0 0 11 9">
      <ellipse cx={5.5} cy={6} rx={4.2} ry={2.8} fill="#4e8f45" />
      <ellipse cx={2.2} cy={7.6} rx={1.8} ry={1} fill="#3f7a38" />
      <ellipse cx={8.8} cy={7.6} rx={1.8} ry={1} fill="#3f7a38" />
      <circle cx={3.6} cy={3.2} r={1.5} fill="#5fa653" />
      <circle cx={7.4} cy={3.2} r={1.5} fill="#5fa653" />
      <circle cx={3.6} cy={3.1} r={0.7} fill="#1d2b18" />
      <circle cx={7.4} cy={3.1} r={0.7} fill="#1d2b18" />
    </svg>
  );
}

/**
 * Three specks over the water.
 *
 * Each wanders on its own short loop at its own rate, which is the whole effect —
 * flies are only ever recognisable as flies by how they move.
 */
function Flies() {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14">
      <circle className="fly" cx={5} cy={7} r={0.9} fill="#2c3327" />
      <circle className="fly" cx={10} cy={5} r={0.8} fill="#333a2c" />
      <circle className="fly" cx={8} cy={10} r={0.7} fill="#262c22" />
    </svg>
  );
}

/**
 * A flower on the bank, in a player's colour.
 *
 * Leans away from the water, which is the one thing that makes it look as though it
 * grew where it is standing rather than being placed there.
 */
function BankFlower({ flower: f }: { flower: ShoreFlower }) {
  const pale = mixHex(f.bloom, '#ffffff', 0.42);
  const lean = f.side * 2.6;
  const h = 15 * f.tall;

  return (
    <span className="shore-thing is-rooted is-bankflower" style={{ left: `${f.x.toFixed(2)}%`, top: `${f.y.toFixed(2)}%` }}>
      <svg width="12" height="20" viewBox="0 0 12 20">
        <path
          d={`M 6 20 Q ${6 + lean * 0.4} ${20 - h * 0.6} ${6 + lean} ${20 - h}`}
          stroke="#4f7a35"
          strokeWidth={1.2}
          fill="none"
        />
        <path d={`M ${6 + lean * 0.3} ${20 - h * 0.5} q 2.6 -1.4 3.4 0.5 q -2.6 1.4 -3.4 -0.5`} fill="#5f8f3e" />
        {f.seed > 0.5 ? (
          <>
            {Array.from({ length: 5 }, (_, i) => {
              const a = (i / 5) * Math.PI * 2 + f.seed * 6;
              return (
                <circle
                  key={i}
                  cx={6 + lean + Math.cos(a) * 1.9}
                  cy={20 - h + Math.sin(a) * 1.9}
                  r={1.6}
                  fill={f.bloom}
                />
              );
            })}
            <circle cx={6 + lean} cy={20 - h} r={0.9} fill={pale} />
          </>
        ) : (
          /* A spike, for variety — irises and pickerelweed grow at a waterline. */
          Array.from({ length: 4 }, (_, i) => (
            <ellipse
              key={i}
              cx={6 + lean + (i % 2 === 0 ? 1.2 : -1.2)}
              cy={20 - h + i * 1.9}
              rx={1.4}
              ry={1.1}
              fill={i % 2 === 0 ? f.bloom : pale}
            />
          ))
        )}
      </svg>
    </span>
  );
}
