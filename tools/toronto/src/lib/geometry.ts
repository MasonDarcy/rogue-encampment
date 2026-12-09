import type { Produce } from '../data/types';
import { monthRuns } from './season';

/** Angle in degrees, clockwise from 12 o'clock. */
export function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
}

export const monthCenter = (m: number) => m * 30 + 15;

export function annularSector(r0: number, r1: number, a0: number, a1: number): string {
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = polar(r1, a0);
  const [x1, y1] = polar(r1, a1);
  const [x2, y2] = polar(r0, a1);
  const [x3, y3] = polar(r0, a0);
  return `M${x0},${y0} A${r1},${r1} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${large} 0 ${x3},${y3} Z`;
}

/** Circular mean of month centres, in degrees. */
export function meanAngle(months: number[]): number {
  let sx = 0;
  let sy = 0;
  for (const m of months) {
    const a = (monthCenter(m) * Math.PI) / 180;
    sx += Math.sin(a);
    sy += Math.cos(a);
  }
  const deg = (Math.atan2(sx, sy) * 180) / Math.PI;
  return (deg + 360) % 360;
}

/**
 * Where an item's pins go: one per separate stretch of its best months, so a
 * crop with two seasons (parsnips: fall, and again dug in spring) appears in
 * both places rather than averaged into a month where it is not fresh at all.
 */
export function anchorAngles(item: Produce): number[] {
  return seasonRuns(item).map((run) => meanAngle(run));
}

/** The separate stretches of an item's best months, longest first. */
export function seasonRuns(item: Produce): number[][] {
  const s = item.sources[0];
  const ms = s.peak?.length ? s.peak : s.months;
  return monthRuns(ms)
    .sort((a, b) => b[1] - a[1])
    .map(([start, len]) => Array.from({ length: len }, (_, i) => (start + i) % 12));
}

export interface Placed {
  item: Produce;
  /** The season this pin stands for, as an angle; an item can have several pins. */
  anchor: number;
  /** Months of that season, and whether this is the item's main (longest) one. */
  run: number[];
  main: boolean;
  x: number;
  y: number;
  r: number;
  angle: number;
}

/** Places badges near their anchor angle across radial lanes, nudging sideways to avoid overlap. */
export function layoutBand(items: Produce[], lanes: number[], r: number): Placed[] {
  const placed: Placed[] = [];
  const entries = items.flatMap((item) =>
    seasonRuns(item).map((run, i) => ({ item, anchor: meanAngle(run), run, main: i === 0 })),
  );
  const sorted = entries.sort((a, b) => a.anchor - b.anchor);
  const offsets = [0];
  for (let d = 3; d <= 45; d += 3) offsets.push(d, -d);
  for (const { item, anchor, run, main } of sorted) {
    const base = anchor;
    let done = false;
    for (const off of offsets) {
      for (const lane of lanes) {
        const angle = base + off;
        const [x, y] = polar(lane, angle);
        if (placed.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + r + 4)) {
          placed.push({ item, anchor, run, main, x, y, r, angle });
          done = true;
          break;
        }
      }
      if (done) break;
    }
    if (!done) {
      const [x, y] = polar(lanes[0], base);
      placed.push({ item, anchor, run, main, x, y, r, angle: base });
    }
  }
  return placed;
}

/** Deterministic PRNG so the flora is the same on every render. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
