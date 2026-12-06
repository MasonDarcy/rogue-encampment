/**
 * The stream that crosses the lawn, and what lives along it.
 *
 * It used to be a straight vertical band down the left-hand edge, which read as a
 * gutter rather than as water — nothing in the woods runs in a perfectly straight
 * line, and a channel that only touches one edge of the frame has to have come from
 * somewhere and be going nowhere. So it crosses instead: in at the left, winding,
 * behind the board, out at the right.
 *
 * Passing *behind* the board is the whole trick, and it costs nothing to draw — the
 * board is opaque, so the stream simply has to be painted underneath it. What that
 * buys is depth: the board stops being a picture of a board pasted onto a picture of
 * a lawn and starts being an object lying on the ground, because something continues
 * behind it and comes out the other side in the right place.
 *
 * The coordinates are a 0..100 square stretched to the lawn, so the wind is always
 * the same fraction of whatever space there is. Everything here works in that space,
 * which means a position in it is also a percentage across the lawn — which is how
 * the shore life gets positioned without knowing anything about pixels.
 */

import { wobble } from './garden.js';

export interface Point {
  x: number;
  y: number;
}

/**
 * Where the water goes.
 *
 * The first and last points sit outside the box on purpose: a stream that starts
 * exactly at the edge has a visible round end cap, which reads as a pipe.
 */
export const STREAM_POINTS: readonly Point[] = [
  { x: -10, y: 64 },
  { x: 14, y: 74 },
  { x: 34, y: 52 },
  { x: 52, y: 63 },
  { x: 72, y: 41 },
  { x: 88, y: 52 },
  { x: 110, y: 38 },
];

export interface Segment {
  a: Point;
  c1: Point;
  c2: Point;
  b: Point;
}

/**
 * The route as cubic segments.
 *
 * Catmull-Rom, which is the cheap way to get a curve that actually goes through the
 * points it was given rather than near them. Hand-authoring the control points would
 * work exactly once: every adjustment to the route would mean recomputing them by
 * eye, and a bad pair shows up as a kink in the water.
 *
 * Built once and shared, because the drawing and everything standing on the bank have
 * to agree about where the water is to within a pixel or two.
 */
export const STREAM_SEGMENTS: readonly Segment[] = (() => {
  const p = STREAM_POINTS;
  const at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]!;
  const out: Segment[] = [];
  for (let i = 0; i < p.length - 1; i += 1) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    out.push({
      a: p1,
      c1: { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
      c2: { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
      b: p2,
    });
  }
  return out;
})();

const n2 = (v: number): number => Number(v.toFixed(2));

/** The whole route as an SVG path. */
export function streamPath(): string {
  let d = `M ${n2(STREAM_SEGMENTS[0]!.a.x)} ${n2(STREAM_SEGMENTS[0]!.a.y)}`;
  for (const s of STREAM_SEGMENTS) {
    d += ` C ${n2(s.c1.x)} ${n2(s.c1.y)} ${n2(s.c2.x)} ${n2(s.c2.y)} ${n2(s.b.x)} ${n2(s.b.y)}`;
  }
  return d;
}

/** A point on the water, and the unit normal pointing off to one side of it. */
export interface OnStream extends Point {
  /** Unit normal. Add a multiple of it to step onto one bank or the other. */
  nx: number;
  ny: number;
}

/**
 * Sample the route, `t` running 0..1 from one end to the other.
 *
 * Segments are treated as equal lengths of `t`, which they are not — the curve is
 * slightly faster through the straighter stretches. It does not matter: nothing here
 * needs to travel at a constant speed, it only needs to land *on* the water.
 */
export function streamAt(t: number): OnStream {
  const clamped = Math.max(0, Math.min(0.999999, t));
  const span = 1 / STREAM_SEGMENTS.length;
  const i = Math.floor(clamped / span);
  const s = STREAM_SEGMENTS[i]!;
  const u = (clamped - i * span) / span;
  const v = 1 - u;

  const x = v * v * v * s.a.x + 3 * v * v * u * s.c1.x + 3 * v * u * u * s.c2.x + u * u * u * s.b.x;
  const y = v * v * v * s.a.y + 3 * v * v * u * s.c1.y + 3 * v * u * u * s.c2.y + u * u * u * s.b.y;

  // Derivative, for the direction the water is running.
  const dx =
    3 * v * v * (s.c1.x - s.a.x) + 6 * v * u * (s.c2.x - s.c1.x) + 3 * u * u * (s.b.x - s.c2.x);
  const dy =
    3 * v * v * (s.c1.y - s.a.y) + 6 * v * u * (s.c2.y - s.c1.y) + 3 * u * u * (s.b.y - s.c2.y);
  const len = Math.hypot(dx, dy) || 1;

  return { x, y, nx: -dy / len, ny: dx / len };
}

/**
 * Where the water is at a given distance across the lawn.
 *
 * Placing things by `x` rather than by `t` is the whole reason this exists. The board
 * covers the middle of the lawn, so anything on the bank between roughly a third and
 * two thirds of the way across is hidden behind it — and `t` gives no control over
 * that, because the curve does not advance evenly. Binary search is fine: `x` is
 * strictly increasing along the route, which verify-lawn.ts checks.
 */
export function streamAtX(x: number): OnStream {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2;
    if (streamAt(mid).x < x) lo = mid;
    else hi = mid;
  }
  return streamAt((lo + hi) / 2);
}

/** Half the width of the water, in these coordinates. Keep in step with the CSS. */
export const WATER_HALF = 2.8;

export type ShoreKind = 'pebbles' | 'reeds' | 'lilypad' | 'turtle' | 'frog' | 'flies';

export interface ShoreThing {
  kind: ShoreKind;
  /** Percentage across and down the lawn. */
  x: number;
  y: number;
  /** Facing, so a row of turtles does not look stamped. */
  flip: boolean;
  seed: number;
}

/**
 * What sits along the bank, and where.
 *
 * Placed by hand rather than scattered, and weighted towards the outer thirds of the
 * lawn: the middle is behind the board. A few are left in the middle anyway, because
 * on a wide window the board covers less of it and an empty stretch of bank in the
 * one place the water is most visible would be worse than a couple of items nobody
 * sees on a laptop.
 *
 * The offset is a multiple of the water's half-width. Zero is mid-channel, so
 * lilypads sit at a third or so — floating, but out of the current. Anything above
 * one is on dry land.
 */
const PLAN: ReadonlyArray<[ShoreKind, number, number]> = [
  ['reeds', 3, -1.35],
  ['pebbles', 8, 1.25],
  ['lilypad', 12, -0.42],
  ['flies', 15, 0.3],
  ['turtle', 18, 1.3],
  ['reeds', 21, -1.4],
  ['lilypad', 25, 0.38],
  ['pebbles', 28, -1.2],
  ['frog', 31, 1.25],
  ['reeds', 41, 1.35],
  ['lilypad', 50, -0.4],
  ['pebbles', 59, 1.2],
  ['flies', 66, -0.28],
  ['turtle', 70, -1.3],
  ['reeds', 74, 1.4],
  ['lilypad', 78, 0.36],
  ['pebbles', 82, -1.25],
  ['frog', 86, -1.2],
  ['reeds', 90, 1.35],
  ['pebbles', 95, -1.2],
];

export const SHORE_LIFE: readonly ShoreThing[] = PLAN.map(([kind, x, off], i) => {
  const on = streamAtX(x);
  /*
   * A little wobble on the offset so a row of pebbles does not sit on a ruled line
   * parallel to the water. Seeded, so it is the same wobble every render.
   */
  const jitter = 0.8 + wobble(`shore:${kind}`, i) * 0.45;
  const d = off * WATER_HALF * jitter;
  return {
    kind,
    x: on.x + on.nx * d,
    y: on.y + on.ny * d,
    flip: wobble(`shore:flip`, i) < 0.5,
    seed: wobble(`shore:seed`, i),
  };
}).filter((t) => t.x > 1 && t.x < 99 && t.y > 2 && t.y < 98);

/** A flower on the bank, in a player's colour. */
export interface ShoreFlower extends Point {
  character: string;
  bloom: string;
  /** Which bank, for the drawing to lean away from the water. */
  side: -1 | 1;
  tall: number;
  seed: number;
}

/** Points per flower on the shore. Coarser than the meadow: there is less room. */
export const POINTS_PER_SHORE_FLOWER = 24;
export const MAX_SHORE_PER_PLAYER = 4;

/**
 * Flowers along the water, earned the same way the meadow is.
 *
 * A separate allowance rather than a slice of the meadow's, which keeps the two
 * independent: adding the shore did not move a single flower already growing in the
 * gutters, and a change to either one cannot disturb the other.
 */
export function shoreFlowersFor(
  seats: ReadonlyArray<{ character: string; score: number }>,
  bloomOf: (character: string) => string,
): ShoreFlower[] {
  const out: ShoreFlower[] = [];

  for (const seat of seats) {
    const count = Math.min(
      MAX_SHORE_PER_PLAYER,
      Math.floor(Math.max(0, seat.score) / POINTS_PER_SHORE_FLOWER),
    );
    for (let i = 0; i < count; i += 1) {
      /*
       * Spread across the lawn by index, then nudged — so two flowers of the same
       * player never land on top of each other, and two players' flowers interleave
       * instead of one taking the left half.
       */
      const spread = wobble(`${seat.character}:sfx`, i);
      const x = 4 + ((i + spread) / MAX_SHORE_PER_PLAYER) * 92;
      const on = streamAtX(Math.max(2, Math.min(98, x)));
      const side: -1 | 1 = wobble(`${seat.character}:sfs`, i) < 0.5 ? -1 : 1;
      const d = WATER_HALF * (1.5 + wobble(`${seat.character}:sfd`, i) * 0.8) * side;

      const px = on.x + on.nx * d;
      const py = on.y + on.ny * d;
      if (px < 1 || px > 99 || py < 3 || py > 97) continue;

      out.push({
        x: px,
        y: py,
        character: seat.character,
        bloom: bloomOf(seat.character),
        side,
        tall: 0.85 + wobble(`${seat.character}:sft`, i) * 0.5,
        seed: wobble(`${seat.character}:sfr`, i),
      });
    }
  }

  return out;
}

/* --- fish -------------------------------------------------------------------
 *
 * Now and then a fish clears the water. Three spots on the visible stretches
 * of the river, each on its own long period with its own phase, so the jumps
 * arrive singly and a watcher can never quite predict the next one — the
 * whole pleasure of a fish jumping being that you nearly missed it.
 */

export interface FishJump extends Point {
  flip: boolean;
  /** Seconds between jumps at this spot. */
  period: number;
  /** Phase offset, negative so the cycle is already underway on load. */
  delay: number;
}

export const FISH_JUMPS: readonly FishJump[] = [9, 24, 84].map((x, i) => {
  const on = streamAtX(x);
  return {
    x: on.x,
    y: on.y,
    flip: wobble('fish:flip', i) < 0.5,
    period: 13 + wobble('fish:period', i) * 9,
    delay: -wobble('fish:delay', i) * 20,
  };
});

/* --- the current ------------------------------------------------------------
 *
 * Wave crests in the ukiyo-e manner: a bold ivory band curling downstream, two
 * finer arcs nested inside it, and a spiral curl at the tip. They appear along the
 * water, drift a short way and fade.
 *
 * This is the third attempt and the reference was Hokusai, so it is worth writing
 * down what of that survives at this size and what does not. The river is about
 * thirty pixels tall on screen. The Great Wave works by fractal foam — claws that
 * split into smaller claws — and none of that reads below a few hundred pixels; an
 * attempt at it produces mud. What does read, and what the woodblock prints are
 * mostly made of anyway, is the vocabulary underneath: concentric crescents, one
 * heavy ivory line against deep indigo, and a spiral where the crest breaks. Three
 * shapes, all of which hold up at ten pixels.
 *
 * So this draws that vocabulary rather than imitating the painting. It is still a
 * trident — three nested arcs, heaviest in the middle of the channel — which is
 * what the sine version was, only now the lines are arcs of a circle with a curl on
 * the end instead of a sine wave, which is the difference between a diagram of a
 * current and a picture of water.
 */

/** A point at radius `r`, `deg` around from downstream. */
function polar(r: number, deg: number): Point {
  const a = (deg * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
}

/**
 * A crescent ribbon: an arc out and a smaller arc back, closed.
 *
 * Filled rather than stroked, because a stroked arc has a uniform weight and the
 * heavy ivory line in a woodblock wave does not — it swells through the middle of
 * the crest. Two radii and a closed path give that for free.
 */
function ribbon(outer: number, width: number, span: number): string {
  const a1 = polar(outer, -span);
  const a2 = polar(outer, span);
  const b2 = polar(outer - width, span);
  const b1 = polar(outer - width, -span);
  return (
    `M ${a1.x.toFixed(2)} ${a1.y.toFixed(2)}` +
    ` A ${outer.toFixed(2)} ${outer.toFixed(2)} 0 0 1 ${a2.x.toFixed(2)} ${a2.y.toFixed(2)}` +
    ` L ${b2.x.toFixed(2)} ${b2.y.toFixed(2)}` +
    ` A ${(outer - width).toFixed(2)} ${(outer - width).toFixed(2)} 0 0 0 ${b1.x.toFixed(2)} ${b1.y.toFixed(2)}` +
    ' Z'
  );
}

/** One of the finer arcs nested inside the crest. */
function nestedArc(r: number, span: number): string {
  const a1 = polar(r, -span);
  const a2 = polar(r, span);
  return (
    `M ${a1.x.toFixed(2)} ${a1.y.toFixed(2)}` +
    ` A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${a2.x.toFixed(2)} ${a2.y.toFixed(2)}`
  );
}

/**
 * The curl where the crest breaks.
 *
 * Sampled off a spiral rather than written as an SVG arc, for a plain reason: an arc
 * command with the wrong sweep flag curls the wrong way, and "the wrong way" is not
 * something you can see in a path string — but a spiral whose radius shrinks along
 * its length can only curl inwards, and a test can check that it does.
 */
function curl(at: Point, from: number, turns: number, dir: number): string {
  const steps = 10;
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const r = from * (1 - 0.72 * u);
    const ang = from * 0 + dir * u * turns * 360 - 90;
    const p = polar(r, ang);
    const x = at.x + p.x - polar(from, -90).x;
    const y = at.y + p.y - polar(from, -90).y;
    d += `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return d.trim();
}

export interface CrestArt {
  /** The heavy ivory band, filled. */
  ribbon: string;
  /** Finer arcs inside it, stroked. */
  arcs: readonly string[];
  /** The spiral at the tip. */
  curl: string;
  /** Furthest any part of it reaches across the channel. */
  reach: number;
  radius: number;
}

const CREST_SPAN = 52;
const CREST_RADIUS = 1.9;
const CREST_WEIGHT = 0.4;
const CURL_FROM = 0.42;

function crest(seed: string): CrestArt {
  const grow = 0.88 + wobble(seed, 0) * 0.24;
  const outer = CREST_RADIUS * grow;
  const span = CREST_SPAN * (0.92 + wobble(seed, 1) * 0.16);
  const inner1 = outer - CREST_WEIGHT - 0.34;
  const inner2 = inner1 - 0.42;
  const tip = polar(outer - CREST_WEIGHT / 2, -span);

  return {
    ribbon: ribbon(outer, CREST_WEIGHT, span),
    arcs: [nestedArc(inner1, span * 0.86), nestedArc(inner2, span * 0.7)],
    curl: curl(tip, CURL_FROM, 0.8, wobble(seed, 2) < 0.5 ? 1 : -1),
    /*
     * Analytic, not measured off the path: an arc spanning ±span reaches
     * `outer * sin(span)` across the channel, and the curl adds its own radius on
     * top. The CSS cross-check in verify-lawn.ts compares this against the width of
     * the pale water, which is the only thing keeping the crests off the bank.
     */
    reach: outer * Math.sin((span * Math.PI) / 180) + CURL_FROM,
    radius: outer,
  };
}

/** One crest, and how it comes and goes. */
export interface CurrentMark {
  /** Centre of the crest, on the water. */
  x: number;
  y: number;
  /** Which way downstream is, in degrees. */
  angle: number;
  art: CrestArt;
  durationS: number;
  delayS: number;
  peak: number;
}

/**
 * Where the crests sit.
 *
 * Placed by distance across the lawn rather than along the curve, for the same reason
 * the shore life is: the board covers the middle, and this is the one thing on the
 * lawn whose whole job is to be noticed.
 */
const MARK_XS = [5, 12, 20, 27, 43, 57, 70, 77, 85, 93];

export const CURRENT_MARKS: readonly CurrentMark[] = MARK_XS.map((x, i) => {
  const on = streamAtX(x);
  const seed = `crest:${i}`;
  return {
    x: on.x,
    y: on.y,
    /*
     * The angle is taken in the stream's own coordinates, which the lawn stretches
     * unevenly — so a crest on a steep stretch sits a couple of degrees off the
     * direction the water visually appears to run. At this size, that is not
     * something anybody can see.
     */
    angle: (Math.atan2(-on.nx, on.ny) * 180) / Math.PI,
    art: crest(seed),
    durationS: 7 + wobble(`${seed}:dur`, 0) * 6,
    delayS: -wobble(`${seed}:del`, 0) * 11,
    peak: 0.5 + wobble(`${seed}:op`, 0) * 0.35,
  };
});

/** The furthest any crest reaches from the centreline. */
export const CREST_REACH = Math.max(...CURRENT_MARKS.map((m) => m.art.reach));

/** How many times the water changes direction. Zero would be a canal. */
export function streamTurns(points: readonly Point[] = STREAM_POINTS): number {
  let turns = 0;
  for (let i = 2; i < points.length; i += 1) {
    const a = points[i - 1]!.y - points[i - 2]!.y;
    const b = points[i]!.y - points[i - 1]!.y;
    if (a * b < 0) turns += 1;
  }
  return turns;
}
