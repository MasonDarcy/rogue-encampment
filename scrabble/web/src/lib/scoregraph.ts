/**
 * The score graph: everybody's running total against the turn it happened on.
 *
 * A game of Scrabble is a step function per player — your score is flat until your
 * turn comes round and then it jumps — so that is what this draws. Straight lines
 * between a player's own plays would be smoother and would be a lie: it would show
 * them gaining points on turns that were somebody else's. The steps are also the
 * thing worth looking at, since the height of a riser *is* the word that was played,
 * and two lines crossing is somebody being overtaken.
 *
 * Layout only, in the graph's own coordinates. Nothing here knows about SVG or
 * React, so verify-scoregraph.ts can check the geometry — including the overtakes,
 * which are the one piece of real analysis in here.
 */

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { bloomOf } from './characters.js';

/**
 * The drawing area, in the graph's own units.
 *
 * The right margin holds each line's endpoint sprite, which is what identifies the
 * lines without relying on their colour. The bottom margin is the axis band — a plot
 * sized without room for it is the classic way to end up with a scrollbar inside a
 * chart card.
 */
export const BOX = {
  width: 240,
  height: 124,
  left: 3,
  right: 218,
  top: 9,
  bottom: 108,
} as const;

/** Below this many turns the axis still shows this many, so an opening move is not a wall. */
const MIN_TURNS = 6;

/**
 * The endpoint sprite, in graph units, and the room two of them need.
 *
 * Small: it is a label, not a portrait. It only has to be enough to tell a cat from
 * an owl, which twelve pixels of deliberately distinct silhouette manages.
 */
export const SPRITE = 10;
const SPRITE_GAP = SPRITE + 1.5;

export interface GraphPoint {
  turn: number;
  total: number;
  gained: number;
  kind: ScoreTick['kind'];
  x: number;
  y: number;
}

export interface GraphSeries {
  character: string;
  name: string;
  colour: string;
  points: GraphPoint[];
  /** The step path: flat until this player's turn, then a riser. */
  path: string;
  end: { x: number; y: number };
  /**
   * Where this line's sprite goes — its own end, nudged clear of the others.
   *
   * A close game ends with the lines a few points apart, which is a couple of units
   * here, and two sprites stacked on the same spot label neither of them. The live
   * game as this was written stood at 218 against 226.
   */
  label: { x: number; y: number };
  final: number;
  leading: boolean;
}

export interface Overtake {
  turn: number;
  /** Who took the lead. */
  character: string;
  /** Who lost it. */
  from: string;
  x: number;
}

export interface ScoreGraphModel {
  /** False before anybody has taken a turn: there is nothing to plot yet. */
  ready: boolean;
  turns: number;
  /** Top of the y axis, rounded to something readable. */
  top: number;
  grid: Array<{ score: number; y: number }>;
  series: GraphSeries[];
  overtakes: Overtake[];
  latest: ScoreTick | null;
  box: typeof BOX;
}

/**
 * A y axis that ends on a round number, in two to five steps.
 *
 * Tried in order, so the smallest step that fits wins — 122 points lands on 150 in
 * fifties rather than on 130 in tens, which would want fourteen gridlines.
 *
 * No 25 in the ladder, though it fits the arithmetic well: it puts the top of the
 * axis on 125 or 175, and a score axis that ends on 125 reads as though the number
 * means something. Fifties and hundreds are what people count Scrabble in.
 */
export function niceTop(peak: number): { top: number; step: number } {
  const raw = Math.max(20, peak * 1.08);
  for (const step of [10, 20, 50, 100, 200, 500]) {
    const n = Math.ceil(raw / step);
    if (n <= 5) return { top: n * step, step };
  }
  const step = 1000;
  return { top: Math.ceil(raw / step) * step, step };
}

/**
 * Who was ahead after every turn, and where that changed hands.
 *
 * Only a *strict* single leader counts, and only a change of hands is an overtake —
 * the first player to score has not overtaken anybody, and two players level are not
 * a lead change waiting to be announced twice. Both of those would put a marker on
 * the chart where nothing happened.
 */
export function overtakesIn(scores: readonly ScoreTick[]): Array<Omit<Overtake, 'x'>> {
  const running = new Map<string, number>();
  const out: Array<Omit<Overtake, 'x'>> = [];
  let leader: string | null = null;

  for (const tick of scores) {
    running.set(tick.character, tick.total);

    let best: string | null = null;
    let bestScore = -Infinity;
    let tied = false;
    for (const [who, total] of running) {
      if (total > bestScore) {
        bestScore = total;
        best = who;
        tied = false;
      } else if (total === bestScore) {
        tied = true;
      }
    }
    if (best == null || tied || bestScore <= 0) continue;

    if (leader != null && best !== leader) {
      out.push({ turn: tick.turn, character: best, from: leader });
    }
    leader = best;
  }

  return out;
}

/** Everybody's total as it stood after a given turn. */
export function standingsAt(
  model: ScoreGraphModel,
  turn: number,
): Array<{ character: string; name: string; colour: string; total: number }> {
  return model.series.map((s) => {
    const seen = s.points.filter((p) => p.turn <= turn);
    return {
      character: s.character,
      name: s.name,
      colour: s.colour,
      total: seen.length > 0 ? seen[seen.length - 1]!.total : 0,
    };
  });
}

export function scoreGraph(
  seats: readonly ScrabbleSeat[],
  scores: readonly ScoreTick[],
): ScoreGraphModel {
  const turns = Math.max(MIN_TURNS, ...scores.map((t) => t.turn), 0);
  const peak = Math.max(0, ...scores.map((t) => t.total), ...seats.map((s) => s.score));
  const { top, step } = niceTop(peak);

  const x = (turn: number): number =>
    BOX.left + (turn / turns) * (BOX.right - BOX.left);
  const y = (score: number): number =>
    BOX.bottom - (Math.max(0, Math.min(top, score)) / top) * (BOX.bottom - BOX.top);

  const best = Math.max(0, ...seats.map((s) => s.score));

  const series: GraphSeries[] = seats.map((seat) => {
    const mine = scores.filter((t) => t.character === seat.character);
    const points: GraphPoint[] = mine.map((t) => ({
      turn: t.turn,
      total: t.total,
      gained: t.gained,
      kind: t.kind,
      x: x(t.turn),
      y: y(t.total),
    }));

    /*
     * Flat at the old total right up to the turn, then straight up. Two commands per
     * point, plus a run out to the right edge so every line ends at the same place —
     * lines that stopped at their owner's last turn would make whoever played most
     * recently look like the only one still in the game.
     */
    let d = `M ${x(0).toFixed(2)} ${y(0).toFixed(2)}`;
    let held = 0;
    for (const p of points) {
      d += ` L ${p.x.toFixed(2)} ${y(held).toFixed(2)} L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
      held = p.total;
    }
    d += ` L ${x(turns).toFixed(2)} ${y(held).toFixed(2)}`;

    return {
      character: seat.character,
      name: seat.name,
      colour: bloomOf(seat.character),
      points,
      path: d,
      end: { x: x(turns), y: y(held) },
      // Filled in below, once every line knows where the others ended.
      label: { x: x(turns) + 3, y: y(held) },
      final: seat.score,
      leading: seat.score > 0 && seat.score === best,
    };
  });

  /*
   * Nudge the sprites apart, top down, then lift the whole column if it has run off
   * the bottom. Order is preserved, so a sprite never crosses a line it does not
   * belong to — being a pixel or two off the exact end is a much smaller lie than
   * being next to the wrong line.
   */
  const byHeight = [...series].sort((a, b) => a.end.y - b.end.y);
  byHeight.forEach((s, i) => {
    const above = byHeight[i - 1];
    s.label = {
      x: s.end.x + 3,
      y: above ? Math.max(s.end.y, above.label.y + SPRITE_GAP) : s.end.y,
    };
  });
  const last = byHeight[byHeight.length - 1];
  const spill = last ? last.label.y - BOX.bottom : 0;
  if (spill > 0) {
    for (const s of byHeight) s.label.y = Math.max(BOX.top, s.label.y - spill);
  }

  const grid: Array<{ score: number; y: number }> = [];
  for (let score = 0; score <= top + 0.001; score += step) grid.push({ score, y: y(score) });

  return {
    ready: scores.length > 0 && seats.length > 0,
    turns,
    top,
    grid,
    series,
    overtakes: overtakesIn(scores).map((o) => ({ ...o, x: x(o.turn) })),
    latest: scores.length > 0 ? scores[scores.length - 1]! : null,
    box: BOX,
  };
}

/** The turn nearest a point across the plot, for the hover readout. */
export function turnAtFraction(model: ScoreGraphModel, fraction: number): number {
  const across = (fraction * BOX.width - BOX.left) / (BOX.right - BOX.left);
  return Math.max(0, Math.min(model.turns, Math.round(across * model.turns)));
}
