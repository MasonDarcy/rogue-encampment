/**
 * The lawn's earned life, drawn.
 *
 * Same conventions as the shore: ordinary HTML spans positioned in percentages
 * against the lawn, each holding a small fixed-size SVG, so a bee is the same
 * bee on a phone and a monitor. The layer sits with the stream, under the
 * board — a monarch that flutters behind the board and out the other side is
 * doing exactly what the stream taught everything else to do.
 *
 * The drawings follow the house style: the fewest shapes that still read.
 * A ladybug is a red dome, a black head and three dots; a snail is a spiral
 * and a slug with two stalks; anything more is invisible at fifteen pixels.
 * Movement is reserved for the things that are only recognisable by how they
 * move — the bee bobs, the monarch flutters, the dragonfly darts, the
 * fireflies blink — and the plants hold still, because plants do.
 */

import { useEffect, useRef } from 'react';

import type { ScrabbleSeat } from '@baseball/shared';

import { lawnLifeFor, type LawnLifeThing } from '../lib/lawnlife.js';

/** Rooted things hang from their base; everything else sits on its middle. */
const ROOTED: ReadonlySet<string> = new Set([
  'clover',
  'dandelion',
  'toadstool',
  'trillium',
]);

export function LawnLife({ seats = [] }: { seats?: readonly ScrabbleSeat[] }) {
  const things = lawnLifeFor(seats);
  if (things.length === 0) return null;

  return (
    <div className="lawn-life" aria-hidden="true">
      {things.map((t, i) => (
        <Life key={`${t.kind}:${i}`} thing={t} />
      ))}
    </div>
  );
}

function Life({ thing: t }: { thing: LawnLifeThing }) {
  const cls = [
    'shore-thing',
    `is-${t.kind}`,
    ROOTED.has(t.kind) ? 'is-rooted' : '',
    t.flip ? 'is-flipped' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={cls} style={{ left: `${t.x.toFixed(2)}%`, top: `${t.y.toFixed(2)}%` }}>
      {t.kind === 'clover' && <Clover seed={t.seed} />}
      {t.kind === 'dandelion' && <Dandelion seed={t.seed} />}
      {t.kind === 'ladybug' && <Ladybug />}
      {t.kind === 'snail' && <Snail />}
      {t.kind === 'bee' && <Bee />}
      {t.kind === 'toadstool' && <Toadstool seed={t.seed} />}
      {t.kind === 'monarch' && <Monarch />}
      {t.kind === 'dragonfly' && <Dragonfly />}
      {t.kind === 'trillium' && <Trillium />}
      {t.kind === 'firefly' && <Firefly seed={t.seed} />}
    </span>
  );
}

/** A trefoil on a stem. One in seven is lucky, which is generous, but so is grass. */
function Clover({ seed }: { seed: number }) {
  return (
    <svg width="12" height="11" viewBox="0 0 12 11">
      <path d="M 6 11 Q 6.3 8.6 6 7.2" stroke="#3f7a35" strokeWidth={0.8} fill="none" />
      <circle cx={4.3} cy={5.4} r={2.1} fill="#4c8a3f" />
      <circle cx={7.7} cy={5.4} r={2.1} fill="#417a37" />
      <circle cx={6} cy={3} r={2.1} fill="#549647" />
      {seed > 0.86 && <circle cx={6} cy={7.4} r={1.8} fill="#5da24e" />}
      <circle cx={6} cy={4.8} r={0.5} fill="#2f5c29" />
    </svg>
  );
}

/** In bloom or gone to seed, half and half — a lawn always has both. */
function Dandelion({ seed }: { seed: number }) {
  const puff = seed > 0.5;
  return (
    <svg width="12" height="17" viewBox="0 0 12 17">
      <path d="M 6 17 Q 6.5 12 6 8" stroke="#4f7a35" strokeWidth={1} fill="none" />
      {/* The jagged leaf that names the plant: dent-de-lion. */}
      <path d="M 6 15.5 l -2 -0.6 l 1.2 -0.7 l -1.8 -0.9 l 2.4 -0.2" stroke="#4c8a3f" strokeWidth={0.9} fill="none" />
      {puff ? (
        <>
          <circle cx={6} cy={5.4} r={3} fill="#efe9d6" opacity={0.55} />
          <circle cx={6} cy={5.4} r={1.8} fill="#f5f0e0" opacity={0.75} />
          <circle cx={6} cy={5.4} r={0.7} fill="#c9b98a" />
          {/* A few seeds already off and sailing. */}
          <circle cx={10} cy={2.4} r={0.55} fill="#efe9d6" />
          <circle cx={11} cy={4.8} r={0.45} fill="#efe9d6" />
        </>
      ) : (
        <>
          <circle cx={6} cy={5.6} r={2.6} fill="#f0c62e" />
          <circle cx={6} cy={5.6} r={1.3} fill="#f7dd6d" />
        </>
      )}
    </svg>
  );
}

/** A red dome, a black head and three dots. */
function Ladybug() {
  return (
    <svg width="11" height="9" viewBox="0 0 11 9">
      <ellipse cx={5} cy={5.4} rx={3.8} ry={2.9} fill="#c93a2e" />
      <path d="M 5 2.6 V 8.2" stroke="#7a1f18" strokeWidth={0.5} />
      <circle cx={8.6} cy={5.2} r={1.5} fill="#26201c" />
      <circle cx={3.4} cy={4.4} r={0.6} fill="#26201c" />
      <circle cx={6.4} cy={4} r={0.55} fill="#26201c" />
      <circle cx={4.4} cy={6.6} r={0.55} fill="#26201c" />
      <circle cx={9.4} cy={4.6} r={0.3} fill="#e8e2d2" />
    </svg>
  );
}

/** A spiral and a slug with two stalks. */
function Snail() {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10">
      <path d="M 1.5 9 Q 6 10 11.5 9 Q 13 8.8 13 8 Q 13 7.2 11.8 7.2" fill="#b9a06c" />
      <path d="M 12 7.6 q 0.9 -1.6 0.6 -3.2" stroke="#8a7550" strokeWidth={0.7} fill="none" />
      <circle cx={11.2} cy={2.6} r={0.5} fill="#4a3d28" />
      <circle cx={13.2} cy={3.4} r={0.5} fill="#4a3d28" />
      <path d="M 11.5 7.4 q -0.4 -2.8 1 -3.6 M 12.9 7 q 0.5 -2.4 0.5 -3.2" stroke="#8a7550" strokeWidth={0.55} fill="none" />
      <circle cx={5.5} cy={5.8} r={3.6} fill="#a87f4f" />
      <circle cx={5.5} cy={5.8} r={2.3} fill="#c29a63" />
      <circle cx={5.9} cy={5.4} r={1.1} fill="#8a6437" />
    </svg>
  );
}

/** Fat, striped, and never quite still. The wings are mostly suggestion. */
function Bee() {
  return (
    <svg width="12" height="10" viewBox="0 0 12 10">
      <ellipse cx={4.2} cy={3.4} rx={2.4} ry={1.6} fill="#e9eef2" opacity={0.75} />
      <ellipse cx={7.6} cy={3.2} rx={2.2} ry={1.4} fill="#dfe6ea" opacity={0.65} />
      <ellipse cx={6} cy={6.4} rx={3.6} ry={2.5} fill="#e8b73a" />
      <path d="M 4.4 4.4 q 0.3 2 0 4 M 6.6 4.1 q 0.3 2.3 0 4.6" stroke="#2c2417" strokeWidth={1.1} fill="none" />
      <circle cx={9.2} cy={6} r={1.3} fill="#2c2417" />
      <path d="M 2.4 6.6 q -1 0.4 -1.4 1.2" stroke="#2c2417" strokeWidth={0.5} fill="none" />
    </svg>
  );
}

/** One tall, one small — toadstools keep company. */
function Toadstool({ seed }: { seed: number }) {
  return (
    <svg width="16" height="13" viewBox="0 0 16 13">
      <path d="M 5 13 q -0.4 -3.5 0.3 -5.4 h 2.6 q 0.7 1.9 0.3 5.4 Z" fill="#e8ddc4" />
      <path d="M 1.4 8 Q 6.6 -2.6 11.8 8 Q 6.6 9.6 1.4 8" fill="#c9463a" />
      <circle cx={4.2} cy={5.2} r={0.8} fill="#f2e9d8" />
      <circle cx={7.6} cy={3.6} r={0.9} fill="#f2e9d8" />
      <circle cx={9.6} cy={6} r={0.6} fill="#f2e9d8" />
      {seed > 0.35 && (
        <>
          <path d="M 12.6 13 q -0.2 -1.8 0.1 -2.8 h 1.6 q 0.3 1 0.1 2.8 Z" fill="#e8ddc4" />
          <path d="M 11 10.6 Q 13.5 6.4 16 10.6 Q 13.5 11.5 11 10.6" fill="#d05a4e" />
          <circle cx={13.5} cy={9.2} r={0.5} fill="#f2e9d8" />
        </>
      )}
    </svg>
  );
}

/** Orange panes in black leading, which is all a monarch is at this size. */
function Monarch() {
  return (
    <svg width="14" height="11" viewBox="0 0 14 11">
      <g className="monarch-wings">
        <path d="M 7 6 Q 2.6 0.6 1 3 Q 0.4 5 5.6 7 Z" fill="#e07f28" stroke="#241d16" strokeWidth={0.7} />
        <path d="M 7 6 Q 11.4 0.6 13 3 Q 13.6 5 8.4 7 Z" fill="#e8923c" stroke="#241d16" strokeWidth={0.7} />
        <path d="M 7 6.4 Q 4.4 9.4 5.6 10 Q 6.6 10.3 7 7.4 Z" fill="#e07f28" stroke="#241d16" strokeWidth={0.6} />
        <path d="M 7 6.4 Q 9.6 9.4 8.4 10 Q 7.4 10.3 7 7.4 Z" fill="#e8923c" stroke="#241d16" strokeWidth={0.6} />
      </g>
      <ellipse cx={7} cy={6.2} rx={0.7} ry={2} fill="#241d16" />
      <path d="M 6.6 4.4 Q 6 3 5.2 2.6 M 7.4 4.4 Q 8 3 8.8 2.6" stroke="#241d16" strokeWidth={0.4} fill="none" />
    </svg>
  );
}

/** A needle with four slivers of wing, kept over the water where it hunts. */
function Dragonfly() {
  return (
    <svg width="18" height="9" viewBox="0 0 18 9">
      <ellipse cx={6} cy={3} rx={4.2} ry={1.3} fill="#dfe9ee" opacity={0.6} transform="rotate(-18 6 3)" />
      <ellipse cx={6.6} cy={6} rx={4.2} ry={1.3} fill="#dfe9ee" opacity={0.5} transform="rotate(16 6.6 6)" />
      <ellipse cx={10} cy={2.8} rx={3.6} ry={1.1} fill="#e6eef2" opacity={0.6} transform="rotate(14 10 2.8)" />
      <ellipse cx={10.4} cy={5.8} rx={3.6} ry={1.1} fill="#e6eef2" opacity={0.5} transform="rotate(-14 10.4 5.8)" />
      <path d="M 8 4.5 L 17.4 4.2" stroke="#2f7f8e" strokeWidth={1.1} strokeLinecap="round" />
      <circle cx={7.4} cy={4.5} r={1.4} fill="#26707e" />
      <circle cx={6.4} cy={4.1} r={0.5} fill="#12333a" />
    </svg>
  );
}

/** Three petals, three leaves: the provincial flower, growing in the hedge's shade. */
function Trillium() {
  return (
    <svg width="13" height="14" viewBox="0 0 13 14">
      <path d="M 6.5 14 Q 6.9 11 6.5 9" stroke="#3f7035" strokeWidth={0.9} fill="none" />
      <ellipse cx={3.6} cy={9.6} rx={2.6} ry={1.2} fill="#3e7a34" transform="rotate(24 3.6 9.6)" />
      <ellipse cx={9.4} cy={9.6} rx={2.6} ry={1.2} fill="#356c2d" transform="rotate(-24 9.4 9.6)" />
      <ellipse cx={6.5} cy={10.8} rx={1.2} ry={2.2} fill="#468040" />
      <ellipse cx={6.5} cy={2.9} rx={1.7} ry={2.6} fill="#f6f2e6" />
      <ellipse cx={3.9} cy={6.5} rx={2.6} ry={1.6} fill="#efe9da" transform="rotate(28 3.9 6.5)" />
      <ellipse cx={9.1} cy={6.5} rx={2.6} ry={1.6} fill="#f2ecdf" transform="rotate(-28 9.1 6.5)" />
      <circle cx={6.5} cy={5.4} r={0.9} fill="#e3c84e" />
    </svg>
  );
}

/* --- scenery ----------------------------------------------------------------
 *
 * Trees, a boulder, a stump: the fixed furniture of the lawn, before anything
 * that lives on it. Hand-placed like the shore plan — in the gutters, clear of
 * the water, the panels and the fetch scene — because seven things placed by
 * eye beat forty things placed by formula when the things are this large.
 * Painted first in the lawn, so the stream, the bugs and the dog all pass in
 * front of them.
 */

interface SceneryPiece {
  kind: 'pine' | 'maple' | 'birch' | 'bush' | 'boulder' | 'stump';
  x: number;
  y: number;
  /** Size multiplier, so two bushes are not the same bush. */
  s: number;
}

const SCENERY: readonly SceneryPiece[] = [
  { kind: 'pine', x: 95.5, y: 26, s: 1.55 },
  { kind: 'maple', x: 93, y: 66, s: 1.45 },
  { kind: 'birch', x: 4.5, y: 42, s: 1.35 },
  { kind: 'bush', x: 20, y: 36, s: 1.1 },
  { kind: 'bush', x: 78, y: 72, s: 0.9 },
  { kind: 'boulder', x: 80.5, y: 38, s: 1.15 },
  { kind: 'stump', x: 93, y: 89, s: 1.1 },
];

export function LawnScenery() {
  return (
    <div className="lawn-scenery" aria-hidden="true">
      {SCENERY.map((p, i) => (
        <span
          key={`${p.kind}${i}`}
          className="shore-thing is-rooted"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
        >
          {p.kind === 'pine' && <Pine s={p.s} />}
          {p.kind === 'maple' && <Maple s={p.s} />}
          {p.kind === 'birch' && <Birch s={p.s} />}
          {p.kind === 'bush' && <Bush s={p.s} />}
          {p.kind === 'boulder' && <Boulder s={p.s} />}
          {p.kind === 'stump' && <Stump s={p.s} />}
        </span>
      ))}
    </div>
  );
}

/** A spruce: the one silhouette that reads "conifer" at any size. */
function Pine({ s }: { s: number }) {
  return (
    <svg width={30 * s} height={46 * s} viewBox="0 0 30 46">
      <ellipse cx={15} cy={44.5} rx={9} ry={1.5} fill="rgba(0, 0, 0, 0.18)" />
      <rect x={13.6} y={30} width={2.8} height={14} rx={1} fill="#5a4a32" />
      <path
        d="M 15 2 L 22 12 L 18.5 11 L 25 21 L 20 20 L 27 31 L 3 31 L 10 20 L 5 21 L 11.5 11 L 8 12 Z"
        fill="#2e4d2a"
      />
      <path d="M 15 2 L 22 12 L 18.5 11 L 21 15.5 L 9 15.5 L 11.5 11 L 8 12 Z" fill="#3a5f33" />
    </svg>
  );
}

/** A maple: one big canopy in four greens over a forked trunk. */
function Maple({ s }: { s: number }) {
  return (
    <svg width={32 * s} height={36 * s} viewBox="0 0 32 36">
      <ellipse cx={16} cy={34.5} rx={9.5} ry={1.5} fill="rgba(0, 0, 0, 0.18)" />
      <path
        d="M 14.5 35 L 14.8 22 L 11 16 L 13 16.6 L 15.4 20 L 17.4 15 L 18.4 16 L 16.6 21 L 17 35 Z"
        fill="#5f4630"
      />
      <circle cx={16} cy={12} r={10} fill="#3e6b34" />
      <circle cx={10} cy={14} r={6.5} fill="#356029" />
      <circle cx={22} cy={14} r={6.5} fill="#47763a" />
      <circle cx={13} cy={8.5} r={5} fill="#528445" />
    </svg>
  );
}

/** A birch: the white trunk with its dark dashes is the whole identity. */
function Birch({ s }: { s: number }) {
  return (
    <svg width={24 * s} height={38 * s} viewBox="0 0 24 38">
      <ellipse cx={12} cy={36.5} rx={7} ry={1.4} fill="rgba(0, 0, 0, 0.18)" />
      <rect x={10.6} y={18} width={2.8} height={19} rx={1.2} fill="#e8e4d8" />
      <path
        d="M 10.6 21.5 h 2.2 M 11.6 26 h 1.8 M 10.6 30.5 h 1.6 M 11.8 34 h 1.6"
        stroke="#4a4438"
        strokeWidth={0.8}
      />
      <ellipse cx={12} cy={10.5} rx={9} ry={9} fill="#7fae5d" />
      <circle cx={8.5} cy={8} r={4.5} fill="#93c06f" />
    </svg>
  );
}

/** Three circles low to the ground, which is all a bush has ever been. */
function Bush({ s }: { s: number }) {
  return (
    <svg width={22 * s} height={12 * s} viewBox="0 0 22 12">
      <ellipse cx={11} cy={11} rx={9} ry={1.2} fill="rgba(0, 0, 0, 0.16)" />
      <circle cx={6} cy={7.5} r={4.4} fill="#3c6b32" />
      <circle cx={15.5} cy={7.2} r={4.8} fill="#447538" />
      <circle cx={10.8} cy={5} r={4.6} fill="#4f8340" />
    </svg>
  );
}

/** Shield granite, with a little lichen: this lawn is in Madoc. */
function Boulder({ s }: { s: number }) {
  return (
    <svg width={24 * s} height={14 * s} viewBox="0 0 24 14">
      <ellipse cx={12} cy={13} rx={10.5} ry={1.3} fill="rgba(0, 0, 0, 0.2)" />
      <path d="M 3 13 Q 2 6 8 4 Q 12 0.5 17 3.5 Q 22.5 5 21.5 13 Z" fill="#8d8a84" />
      <path d="M 8 4 Q 12 0.5 17 3.5 L 16 6 Q 11 4.5 8.5 6.3 Z" fill="#a5a29a" />
      <circle cx={7} cy={9} r={1.1} fill="#7c7973" />
      <circle cx={15} cy={8.5} r={0.8} fill="#9b978f" />
      <circle cx={17.5} cy={6.5} r={1} fill="#9aa06b" opacity={0.8} />
    </svg>
  );
}

/** A stump, rings and all — somebody cleared this lawn once. */
function Stump({ s }: { s: number }) {
  return (
    <svg width={16 * s} height={12 * s} viewBox="0 0 16 12">
      <ellipse cx={8} cy={11} rx={7} ry={1.1} fill="rgba(0, 0, 0, 0.18)" />
      <path d="M 2.5 4 v 6 q 5.5 2 11 0 v -6 Z" fill="#6b4f33" />
      <ellipse cx={8} cy={4} rx={5.5} ry={2.6} fill="#cbaa7a" />
      <ellipse cx={8} cy={4} rx={3.6} ry={1.7} fill="none" stroke="#a4855c" strokeWidth={0.7} />
      <ellipse cx={8} cy={4} rx={1.8} ry={0.9} fill="none" stroke="#a4855c" strokeWidth={0.6} />
    </svg>
  );
}

/* --- the woman and her dog --------------------------------------------------
 *
 * A woman spending the afternoon on the lawn with her dog. Not earned and not
 * owned by a seat: they are scenery, like the turtle, and the lawn would have
 * them whether anybody was winning or not.
 *
 * This used to be one fixed CSS clock playing fetch in a corner, and the
 * corner was the problem: a scene that never goes anywhere is furniture. Now a
 * small state machine walks them around the map — four camps, hand-authored
 * routes between them with quick hops at the stream's two fords, a stretch
 * where they disappear behind the board and come out the other side — and
 * plays a couple of throws of fetch at each stop, to genuinely random spots
 * inside each camp's safe ground.
 *
 * The machine only ever sets a destination and a duration; CSS transitions do
 * all the moving, so there is still no animation loop — just a handful of
 * timeouts an hour more than the page already runs. Positions are written to
 * the elements directly, the same way the drag layer works: nothing here is
 * state React needs to know about.
 *
 * Drawn in the same pixel hand as the playing pieces — and the dog is
 * coloured like the dog piece, because it is obviously the same dog.
 */

/** A stop on the circuit: where she stands, and safe ground for throws. */
export interface Camp {
  x: number;
  y: number;
  /** Fetch targets land inside this box: x1, y1, x2, y2. */
  zone: readonly [number, number, number, number];
  throws: number;
}

export const CAMPS: readonly Camp[] = [
  { x: 3, y: 80, zone: [7, 84, 13, 95], throws: 2 },
  { x: 6, y: 38, zone: [9, 36, 20, 52], throws: 2 },
  { x: 84, y: 62, zone: [76, 58, 92, 70], throws: 2 },
  { x: 91, y: 86, zone: [88, 82, 95, 93], throws: 1 },
];

/**
 * Waypoints from each camp to the next. Hand-authored, because the routes
 * thread real geography: `hop` legs cross the water where it runs closest to
 * the bank, and the long second route walks behind the board on purpose —
 * vanishing there and emerging on the far side is the lawn's oldest trick.
 */
export const ROUTES: ReadonlyArray<ReadonlyArray<{ x: number; y: number; hop?: boolean }>> = [
  [{ x: 6, y: 75 }, { x: 7.5, y: 63, hop: true }, { x: 6, y: 50 }, { x: 6, y: 38 }],
  [{ x: 30, y: 35 }, { x: 60, y: 37 }, { x: 73, y: 37 }, { x: 77.5, y: 50, hop: true }, { x: 84, y: 62 }],
  [{ x: 89, y: 76 }, { x: 91, y: 86 }],
  [{ x: 60, y: 96 }, { x: 20, y: 94 }, { x: 3, y: 80 }],
];

/** Percent of the lawn per second: her walk, her dog's run, a stream hop. */
export const WALK = 3.1;
export const RUN = 9;
export const HOP = 7;

export function LawnWalkers() {
  const womanRef = useRef<HTMLSpanElement | null>(null);
  const dogRef = useRef<HTMLSpanElement | null>(null);
  const ballRef = useRef<HTMLSpanElement | null>(null);
  const mowerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    // Motion off: they stand at the first camp, her with the ball, dog beside.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const woman = womanRef.current;
    const dog = dogRef.current;
    const ball = ballRef.current;
    if (!woman || !dog || !ball) return;

    let alive = true;
    const sleep = (msN: number) => new Promise<void>((r) => window.setTimeout(r, msN));
    const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

    // Where everybody is, tracked here because transitions do not say.
    const at = { wx: CAMPS[0]!.x, wy: CAMPS[0]!.y, dx: CAMPS[0]!.x + 3, dy: CAMPS[0]!.y + 3 };

    const glide = (
      el: HTMLElement,
      x: number,
      y: number,
      durMs: number,
      ease = 'linear',
    ): void => {
      el.style.transitionTimingFunction = ease;
      el.style.transitionDuration = `${Math.max(80, Math.round(durMs))}ms`;
      el.style.left = `${x.toFixed(2)}%`;
      el.style.top = `${y.toFixed(2)}%`;
    };
    const legMs = (x1: number, y1: number, x2: number, y2: number, speed: number) =>
      (Math.hypot(x2 - x1, y2 - y1) / speed) * 1000;
    const faceDog = (towardX: number) => dog.classList.toggle('face-left', towardX < at.dx);
    const faceWoman = (towardX: number) =>
      woman.classList.toggle('face-left', towardX < at.wx);
    const pose = (p: 'hold' | 'wind' | 'thrown' | 'empty') => {
      woman.dataset.pose = p;
    };

    /** The dog drifts somewhere near a point — sniffing is not standing. */
    const dogWander = (x: number, y: number, spread = 2.5) => {
      const tx = x + rand(-spread, spread);
      const ty = y + rand(-spread, spread * 0.6);
      faceDog(tx);
      glide(dog, tx, ty, legMs(at.dx, at.dy, tx, ty, RUN * 0.5));
      at.dx = tx;
      at.dy = ty;
    };

    /** One throw from wherever she stands, to a random spot in the zone. */
    const throwOnce = async (camp: Camp): Promise<void> => {
      const [zx1, zy1, zx2, zy2] = camp.zone;
      const tx = rand(zx1, zx2);
      const ty = rand(zy1, zy2);

      faceWoman(tx);
      pose('wind');
      await sleep(450);
      if (!alive) return;

      // Release: the ball leaves her hand, rises, then falls to the target —
      // two legs because a transition cannot turn a corner mid-air.
      pose('thrown');
      const hx = at.wx + (tx >= at.wx ? 1.2 : 0.2);
      const hy = at.wy + 0.6;
      ball.style.transitionDuration = '0ms';
      ball.style.left = `${hx}%`;
      ball.style.top = `${hy}%`;
      ball.style.opacity = '1';
      /*
       * Commit the teleport before the flight. Without this read the browser
       * coalesces both writes into one style update, and the transition runs
       * from wherever the ball previously landed — a throw that starts across
       * the lawn and swings back to her, which is not how arms work.
       */
      void ball.offsetWidth;
      const flight = 550 + Math.hypot(tx - hx, ty - hy) * 28;
      glide(ball, (hx + tx) / 2, Math.min(hy, ty) - 5, flight * 0.45, 'ease-out');

      // The dog left on the wind-up, before the ball did. Dogs do.
      faceDog(tx);
      glide(dog, tx - 1.2, ty - 1.6, legMs(at.dx, at.dy, tx, ty, RUN));
      at.dx = tx - 1.2;
      at.dy = ty - 1.6;

      await sleep(flight * 0.45);
      if (!alive) return;
      glide(ball, tx, ty, flight * 0.55, 'ease-in');
      await sleep(flight * 0.55);
      if (!alive) return;
      pose('empty');

      // Nosing about at it. The ball sits in the grass where it fell.
      await sleep(rand(700, 1400));
      if (!alive) return;

      // The carry: the grass-ball goes dark, the mouth-ball takes over.
      ball.style.opacity = '0';
      dog.classList.add('has-ball');
      const backX = at.wx + 1.4;
      const backY = at.wy + 1.8;
      faceDog(backX);
      glide(dog, backX, backY, legMs(at.dx, at.dy, backX, backY, RUN * 0.8));
      await sleep(legMs(at.dx, at.dy, backX, backY, RUN * 0.8));
      at.dx = backX;
      at.dy = backY;
      if (!alive) return;

      // Nose to hand.
      dog.classList.remove('has-ball');
      pose('hold');
      await sleep(rand(500, 1100));
    };

    /** Walk one leg of a route; the dog ranges around her line, not on it. */
    const walkLeg = async (x: number, y: number, hop?: boolean): Promise<void> => {
      const dur = legMs(at.wx, at.wy, x, y, hop ? HOP : WALK);
      faceWoman(x);
      woman.classList.add('is-walking');
      glide(woman, x, y, dur);

      // The dog takes its own line: a sniff somewhere off the path, then a
      // catch-up, timed to land beside her as she arrives.
      const sniffX = (at.wx + x) / 2 + rand(-4, 4);
      const sniffY = (at.wy + y) / 2 + rand(-3, 3);
      faceDog(sniffX);
      glide(dog, sniffX, sniffY, dur * 0.4);
      at.wx = x;
      at.wy = y;
      window.setTimeout(() => {
        if (!alive) return;
        const hx = x + rand(1.5, 3.5);
        const hy = y + rand(1, 3);
        faceDog(hx);
        glide(dog, hx, hy, dur * 0.5);
        at.dx = hx;
        at.dy = hy;
      }, dur * 0.45);

      await sleep(dur);
      woman.classList.remove('is-walking');
    };

    /** The afternoon: fetch at a camp, stroll to the next, forever. */
    const run = async (): Promise<void> => {
      let campIndex = 0;
      while (alive) {
        const camp = CAMPS[campIndex]!;
        for (let i = 0; i < camp.throws && alive; i += 1) {
          await throwOnce(camp);
          if (alive) dogWander(at.wx + 3, at.wy + 2);
          await sleep(rand(800, 2200));
        }
        if (!alive) break;
        for (const wp of ROUTES[campIndex]!) {
          if (!alive) break;
          await walkLeg(wp.x, wp.y, wp.hop);
        }
        campIndex = (campIndex + 1) % CAMPS.length;
      }
    };

    /*
     * The groundskeeper's rounds, on the same transition machinery as the
     * walk. This began life as pure CSS keyframes on left/top, which laid the
     * element out correctly and never painted a pixel of it — transitions,
     * already proven by the whole fetch scene, do not have that problem.
     * Boustrophedon passes across the bottom field, a rest, again forever.
     */
    const mower = mowerRef.current;
    const mowRun = async (): Promise<void> => {
      if (!mower) return;
      const passes = [
        { y: 84, from: -6, to: 101 },
        { y: 88.5, from: 101, to: -6 },
        { y: 95.5, from: -6, to: 101 },
      ];
      while (alive) {
        for (const p of passes) {
          if (!alive) return;
          mower.classList.toggle('face-left', p.to < p.from);
          mower.style.transitionDuration = '0ms';
          mower.style.left = `${p.from}%`;
          mower.style.top = `${p.y}%`;
          // Commit the teleport before the pass — the thrown ball taught us.
          void mower.offsetWidth;
          // Mowing pace, not racing pace: a shade under her walking speed,
          // which is what a riding mower actually does.
          const dur = (Math.abs(p.to - p.from) / 2.7) * 1000;
          mower.style.transitionDuration = `${Math.round(dur)}ms`;
          mower.style.left = `${p.to}%`;
          await sleep(dur + 700);
        }
        // The rest of the yard does not mow itself, but it can wait.
        await sleep(15000);
      }
    };

    void run();
    void mowRun();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="lawn-walkers" aria-hidden="true">
      <span
        ref={womanRef}
        className="fetch-woman"
        data-pose="hold"
        style={{ left: `${CAMPS[0]!.x}%`, top: `${CAMPS[0]!.y}%` }}
      >
        {/*
          Four poses stacked, one visible at a time. The ball is drawn into the
          poses that hold it, which is what "holding" means at this size — a
          separate ball hovering near a hand never quite touches it.
        */}
        <span className="facing">
          <span className="pose pose-hold">
            <PixelWoman arm="down" ball />
          </span>
          <span className="pose pose-wind">
            <PixelWoman arm="out" ball />
          </span>
          <span className="pose pose-thrown">
            <PixelWoman arm="out" />
          </span>
          <span className="pose pose-empty">
            <PixelWoman arm="down" />
          </span>
        </span>
      </span>
      <span
        ref={dogRef}
        className="fetch-dog"
        style={{ left: `${CAMPS[0]!.x + 3}%`, top: `${CAMPS[0]!.y + 3}%` }}
      >
        <span className="facing">
          <PixelDog />
        </span>
      </span>
      {/* The ball only exists in the air and in the grass; held, it belongs
          to whoever is holding it and is drawn there. */}
      <span ref={ballRef} className="fetch-ball" style={{ left: '4.5%', top: '81%' }}>
        <svg width="4" height="4" viewBox="0 0 4 4">
          <circle cx={2} cy={2} r={1.7} fill={BALL} />
          <circle cx={1.4} cy={1.4} r={0.5} fill="#f0876a" />
        </svg>
      </span>

      {/*
        The groundskeeper. Somebody has been mowing those stripes all along;
        now he is visible doing it — three full passes across the bottom
        field, boustrophedon like an honest mowing job, then home along the
        outside of the hem (the route runs below the lawn's clipped edge, so
        the ride back is off stage). Pure CSS clock, because mowing is the one
        job on this lawn that SHOULD look mechanical.
      */}
      <span ref={mowerRef} className="lawn-mower" style={{ left: '-6%', top: '84%' }}>
        <span className="facing">
          <PixelMower />
        </span>
      </span>
    </div>
  );
}

const MOWER_BLUE = '#3d6db0';
const MOWER_BLUE_LIT = '#5f8ccb';
const MOWER_HAIR = '#cc4f22';
const MOWER_SHIRT = '#b0483c';
const MOWER_STEEL = '#4a4a44';

/** A little guy with red hair on a riding mower, facing right. */
function PixelMower() {
  return (
    <svg width="22" height="15" viewBox="0 0 22 15" shapeRendering="crispEdges">
      {/* the putt-putt */}
      <circle className="mow-puff" cx={2.2} cy={4.5} r={1.3} fill="#b9b4a6" />
      {/* the rider */}
      <rect x={7} y={0} width={3} height={1} fill={MOWER_HAIR} />
      <rect x={7} y={1} width={1} height={2} fill={MOWER_HAIR} />
      <rect x={8} y={1} width={2} height={2} fill={SKIN} />
      <rect x={9} y={1} width={1} height={1} fill={INK} />
      <rect x={7} y={3} width={3} height={3} fill={MOWER_SHIRT} />
      <rect x={10} y={4} width={3} height={1} fill={SKIN} />
      <rect x={10} y={6} width={3} height={1} fill={MOWER_SHIRT} />
      <rect x={12} y={7} width={1} height={2} fill={MOWER_SHIRT} />
      <rect x={12} y={9} width={2} height={1} fill={INK} />
      {/* the machine */}
      <rect x={5} y={3} width={1} height={4} fill={MOWER_STEEL} />
      <rect x={5} y={6} width={3} height={1} fill={MOWER_STEEL} />
      <rect x={13} y={3} width={1} height={4} fill={INK} />
      <rect x={12} y={2} width={3} height={1} fill={INK} />
      <rect x={3} y={5} width={1} height={2} fill={MOWER_STEEL} />
      <rect x={4} y={7} width={12} height={3} fill={MOWER_BLUE} />
      <rect x={14} y={6} width={5} height={3} fill={MOWER_BLUE} />
      <rect x={14} y={6} width={5} height={1} fill={MOWER_BLUE_LIT} />
      <rect x={6} y={10} width={11} height={2} fill={MOWER_STEEL} />
      {/* wheels */}
      <rect x={3} y={9} width={4} height={1} fill={INK} />
      <rect x={2} y={10} width={6} height={4} fill={INK} />
      <rect x={3} y={14} width={4} height={1} fill={INK} />
      <rect x={4} y={11} width={2} height={2} fill="#8a8578" />
      <rect x={16} y={11} width={3} height={3} fill={INK} />
      <rect x={17} y={12} width={1} height={1} fill="#8a8578" />
    </svg>
  );
}

const SKIN = '#e8b48a';
const HAIR = '#4a3320';
const SHIRT = '#4f8fd0';
const SKIRT = '#3b3f5c';
const INK = '#2a211c';
const BALL = '#d9542e';
const DOG_COAT = '#c08a5a';
const DOG_PATCH = '#8a5a34';

/**
 * The thrower, facing right. The arm is either at her side or out level with
 * her shoulder, and the ball — when she has it — sits in whichever hand the
 * arm puts there.
 */
function PixelWoman({ arm, ball = false }: { arm: 'down' | 'out'; ball?: boolean }) {
  return (
    <svg width="15" height="16" viewBox="0 0 15 16" shapeRendering="crispEdges">
      <rect x={4} y={0} width={4} height={1} fill={HAIR} />
      <rect x={3} y={1} width={6} height={1} fill={HAIR} />
      <rect x={3} y={2} width={1} height={3} fill={HAIR} />
      {/* The ponytail, which is most of what reads as her at this size. */}
      <rect x={2} y={3} width={1} height={4} fill={HAIR} />
      <rect x={4} y={2} width={4} height={3} fill={SKIN} />
      <rect x={6} y={3} width={1} height={1} fill={INK} />
      <rect x={5} y={5} width={2} height={1} fill={SKIN} />
      <rect x={4} y={6} width={5} height={1} fill={SHIRT} />
      <rect x={3} y={7} width={6} height={3} fill={SHIRT} />
      {arm === 'out' ? (
        <>
          <rect x={9} y={6} width={3} height={1} fill={SKIN} />
          {ball && <rect x={12} y={5} width={2} height={2} fill={BALL} />}
        </>
      ) : (
        <>
          <rect x={9} y={7} width={1} height={3} fill={SKIN} />
          {ball && <rect x={9} y={10} width={2} height={2} fill={BALL} />}
        </>
      )}
      <rect x={4} y={10} width={4} height={1} fill={SKIRT} />
      <rect x={3} y={11} width={6} height={1} fill={SKIRT} />
      <rect x={4} y={12} width={1} height={3} fill={SKIN} />
      <rect x={7} y={12} width={1} height={3} fill={SKIN} />
      <rect x={3} y={15} width={2} height={1} fill={INK} />
      <rect x={6} y={15} width={2} height={1} fill={INK} />
    </svg>
  );
}

/**
 * The dog piece's dog, at a trot, facing right. The ball in its mouth is part
 * of the sprite, shown only on the carry home — inside the sprite it flips
 * with the facing and moves with the run, so it is held by construction
 * rather than by two animations agreeing.
 */
function PixelDog() {
  return (
    <svg width="14" height="9" viewBox="0 0 14 9" shapeRendering="crispEdges">
      <rect x={1} y={1} width={1} height={2} fill={DOG_COAT} />
      <rect x={2} y={3} width={7} height={3} fill={DOG_COAT} />
      <rect x={4} y={3} width={2} height={2} fill={DOG_PATCH} />
      <rect x={8} y={0} width={1} height={2} fill={DOG_PATCH} />
      <rect x={8} y={1} width={3} height={3} fill={DOG_COAT} />
      <rect x={11} y={2} width={1} height={1} fill={DOG_PATCH} />
      <rect x={10} y={1} width={1} height={1} fill={INK} />
      <g className="mouth-ball">
        <rect x={12} y={2} width={2} height={2} fill={BALL} />
      </g>
      <g className="stride-a">
        <rect x={2} y={6} width={1} height={2} fill={DOG_COAT} />
        <rect x={7} y={6} width={1} height={2} fill={DOG_PATCH} />
      </g>
      <g className="stride-b">
        <rect x={4} y={6} width={1} height={2} fill={DOG_PATCH} />
        <rect x={6} y={6} width={1} height={2} fill={DOG_COAT} />
      </g>
    </svg>
  );
}

/**
 * Two sparks and the dark specks carrying them.
 *
 * The glow is run from the same daylight number that lights the lawn, in CSS:
 * near-invisible at noon, bright at dusk. The blink is two circles on offset
 * timers, staggered further by the seed so no two clusters pulse together.
 */
function Firefly({ seed }: { seed: number }) {
  const delay = (n: number) => `${(-(seed * 3 + n)).toFixed(2)}s`;
  return (
    <svg width="14" height="12" viewBox="0 0 14 12">
      <circle className="firefly-glow" cx={4} cy={4} r={2.6} fill="#ffe97a" style={{ animationDelay: delay(0) }} />
      <circle className="firefly-glow" cx={10} cy={8} r={2.2} fill="#ffe97a" style={{ animationDelay: delay(1.3) }} />
      <circle cx={4} cy={4} r={0.6} fill="#3a3524" />
      <circle cx={10} cy={8} r={0.55} fill="#3a3524" />
    </svg>
  );
}
