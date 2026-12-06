/**
 * The players' own animals, loose on the lawn while their game is on.
 *
 * One small pixel animal for every piece seated at the table, running about the same
 * lawn as the woman and her dog, and by the same rules: HTML spans positioned in
 * percentages, gliding on CSS transitions that a little state machine sets.
 *
 * Where they go is measured, not authored. The first version kept each animal to a
 * hand-placed corner of the lawn, and on a real screen those corners were underneath
 * the move log and the scores: four animals ran about where nobody could see them.
 * So before every move an animal looks at the lawn as it is actually laid out (the
 * board, the side panels, the gardens) and picks a spot on open grass, clear of them
 * and off the water. That holds on any window size, and on a phone.
 *
 * The stream is in the same percentages (lib/stream.ts), so a leg that would cross it
 * is split at the bank and the crossing is taken as a hop.
 *
 * They each move like themselves: the dog runs and rarely stops; the cat prowls, sits
 * a long while and now and then bolts; the fox trots; the raccoon waddles; the frog
 * only ever hops, and the owl hops about too, slowly, blinking. With motion reduced
 * they sit still where they first land.
 *
 * The friends' table has a war instead (WarcraftField.tsx), which keeps clear of the
 * same COVERS as these.
 */

import { useEffect, useRef } from 'react';

import type { ScrabbleSeat } from '@baseball/shared';

import { CHARACTER_ART, TRANSPARENT } from '../lib/characters.js';
import { RUNNER_ART, RUNNER_HEIGHT, RUNNER_WIDTH } from '../lib/runners.js';
import { WATER_HALF, streamAtX } from '../lib/stream.js';
import { HOP } from './LawnLife.js';

interface Gait {
  /** Percent of the lawn per second. */
  speed: number;
  /** Seconds to wait between moves. */
  pause: readonly [number, number];
  /** Chance a move is a dash at nearly twice the speed. */
  dash: number;
  /** Chance a move goes anywhere on the lawn rather than somewhere nearby. */
  roam: number;
  /** Moves in short hops rather than a run. */
  hops?: boolean;
}

const GAITS: Record<string, Gait> = {
  dog: { speed: 11, pause: [0.4, 1.6], dash: 0.35, roam: 0.3 },
  cat: { speed: 5, pause: [2.5, 7], dash: 0.2, roam: 0.15 },
  fox: { speed: 8, pause: [1, 3], dash: 0.2, roam: 0.25 },
  raccoon: { speed: 3.6, pause: [1.5, 4], dash: 0, roam: 0.12 },
  frog: { speed: 5, pause: [1.5, 5], dash: 0, roam: 0.1, hops: true },
  owl: { speed: 2.5, pause: [4, 12], dash: 0, roam: 0.1, hops: true },
  parrot: { speed: 4, pause: [1, 3.5], dash: 0.1, roam: 0.2, hops: true },
};

/**
 * The things on the lawn nothing should disappear behind: panels, the board, the
 * gardens. The friends' war (WarcraftField.tsx) keeps its bases and battles clear of
 * the same things.
 */
export const COVERS = [
  '.board-column',
  '.score-gardens',
  '.word-log',
  '.table-chat',
  '.whiteboard',
  '.score-graph',
  '.game-stats',
  '.definition',
  '.charm-notes',
  '.charm-peek',
].join(', ');

/** A box in lawn percentages: x1, y1, x2, y2. */
type Box = readonly [number, number, number, number];

/** Everything currently covering the lawn, measured in lawn percentages, with a margin. */
function coversOn(lawn: HTMLElement): Box[] {
  const area = lawn.getBoundingClientRect();
  if (area.width === 0 || area.height === 0) return [];
  const margin = 10;
  return [...lawn.querySelectorAll<HTMLElement>(COVERS)]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0)
    .map((r) => [
      ((r.left - margin - area.left) / area.width) * 100,
      ((r.top - margin - area.top) / area.height) * 100,
      ((r.right + margin - area.left) / area.width) * 100,
      // Feet are the anchor and the sprite stands above them, so keep clear below by its height too.
      ((r.bottom + margin + 18 - area.top) / area.height) * 100,
    ] as const);
}

/** Which side of the stream a point is on: above it is -1, below it is 1. */
const sideOfStream = (x: number, y: number): number => (y < streamAtX(Math.min(100, Math.max(0, x))).y ? -1 : 1);

/** Whether a spot is open grass: not under anything, and not in or at the edge of the water. */
function isOpen(x: number, y: number, covers: readonly Box[]): boolean {
  if (x < 2 || x > 98 || y < 4 || y > 98) return false;
  if (Math.abs(y - streamAtX(x).y) < WATER_HALF + 2.5) return false;
  return !covers.some(([x1, y1, x2, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2);
}

/** One animal, as SVG pixels: both frames drawn, one shown at a time by the stylesheet. */
export function RunnerSprite({ character }: { character: string }) {
  const art = RUNNER_ART[character];
  const base = CHARACTER_ART[character]?.palette;
  if (!art || !base) return null;
  const palette: Record<string, string> = { ...base, ...art.extra };
  const frames = art.frames.map((frame, f) => ({ frame, name: f === 0 ? 'run-a' : 'run-b' }));
  return (
    <svg width={RUNNER_WIDTH} height={RUNNER_HEIGHT} viewBox={`0 0 ${RUNNER_WIDTH} ${RUNNER_HEIGHT}`} shapeRendering="crispEdges">
      {frames.map(({ frame, name }) => (
        <g key={name} className={name}>
          {frame.flatMap((row, y) =>
            [...row].map((slot, x) =>
              slot === TRANSPARENT || !palette[slot] ? null : (
                <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[slot]} />
              ),
            ),
          )}
        </g>
      ))}
    </svg>
  );
}

function LawnPiece({ character, index }: { character: string; index: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    const lawn = el?.closest<HTMLElement>('.scrabble-lawn');
    if (!el || !lawn) return undefined;
    const gait = GAITS[character] ?? GAITS.dog!;
    const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
    const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

    /** An open spot: near here, or anywhere. Null when the lawn has no open grass to offer. */
    const pickSpot = (from: { x: number; y: number } | null, reach: number): { x: number; y: number } | null => {
      const covers = coversOn(lawn);
      for (let tries = 0; tries < 60; tries += 1) {
        const x = from ? from.x + rand(-reach, reach) : rand(2, 98);
        const y = from ? from.y + rand(-reach * 0.7, reach * 0.7) : rand(4, 98);
        if (isOpen(x, y, covers)) return { x, y };
      }
      return null;
    };

    // Everybody starts somewhere different: a spread of starting guesses by seat.
    const start = pickSpot(null, 0) ?? { x: 10 + index * 15, y: 95 };
    const at = { ...start };
    el.style.transitionDuration = '0ms';
    el.style.left = `${at.x.toFixed(2)}%`;
    el.style.top = `${at.y.toFixed(2)}%`;
    el.style.opacity = '1';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let alive = true;

    /** One straight leg, at a speed in percent per second. */
    const leg = async (x: number, y: number, speed: number, moving: string): Promise<void> => {
      const ms = Math.max(120, (Math.hypot(x - at.x, y - at.y) / speed) * 1000);
      el.classList.toggle('face-left', x < at.x);
      el.classList.add('is-moving', moving);
      el.style.transitionDuration = `${Math.round(ms)}ms`;
      el.style.left = `${x.toFixed(2)}%`;
      el.style.top = `${y.toFixed(2)}%`;
      await sleep(ms);
      el.classList.remove('is-moving', moving);
      at.x = x;
      at.y = y;
    };

    /** A run of little hops, the frog's only way of getting anywhere. */
    const hopTo = async (x: number, y: number, speed: number): Promise<void> => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x - at.x, y - at.y) / 3.5));
      const sx = (x - at.x) / steps;
      const sy = (y - at.y) / steps;
      for (let i = 0; i < steps && alive; i += 1) {
        await leg(at.x + sx, at.y + sy, speed, 'is-hopping');
        await sleep(rand(120, 420));
      }
    };

    /** Along the ground at this animal's pace. */
    const travel = async (x: number, y: number, speed: number): Promise<void> => {
      if (gait.hops) return hopTo(x, y, speed * 1.6);
      return leg(x, y, speed, 'is-running');
    };

    /** Get somewhere, hopping the stream at the bank if the way crosses it. */
    const go = async (x: number, y: number, speed: number): Promise<void> => {
      if (sideOfStream(at.x, at.y) === sideOfStream(x, y)) return travel(x, y, speed);
      // Find where the line meets the water, and stop a little short of it on this bank.
      let cross = 0.5;
      for (let t = 0; t <= 1; t += 0.05) {
        if (sideOfStream(at.x + (x - at.x) * t, at.y + (y - at.y) * t) !== sideOfStream(at.x, at.y)) {
          cross = t;
          break;
        }
      }
      const bx = at.x + (x - at.x) * cross;
      const water = streamAtX(bx).y;
      const here = sideOfStream(at.x, at.y);
      await travel(bx, water + here * (WATER_HALF + 2), speed);
      if (!alive) return;
      await leg(bx, water - here * (WATER_HALF + 2), HOP, 'is-hopping');
      if (!alive) return;
      await travel(x, y, speed);
    };

    void (async () => {
      await sleep(rand(0, 2500));
      while (alive) {
        const far = Math.random() < gait.roam;
        const to = pickSpot(far ? null : at, 14);
        if (to) await go(to.x, to.y, Math.random() < gait.dash ? gait.speed * 1.9 : gait.speed);
        await sleep(rand(gait.pause[0], gait.pause[1]) * 1000);
      }
    })();

    return () => {
      alive = false;
    };
  }, [character, index]);

  // Hidden until placed, so it never flashes up in the lawn's top corner first.
  return (
    <span ref={ref} className="lawn-piece" data-character={character} style={{ opacity: 0 }}>
      <span className="facing">
        <RunnerSprite character={character} />
      </span>
    </span>
  );
}

/** Every seated piece, loose on the lawn. */
export function LawnPieces({ seats }: { seats: readonly ScrabbleSeat[] }) {
  const pieces = seats.map((s) => s.character).filter((id) => RUNNER_ART[id]);
  if (pieces.length === 0) return null;
  return (
    <div className="lawn-pieces" aria-hidden="true">
      {pieces.map((id, i) => (
        <LawnPiece key={id} character={id} index={i} />
      ))}
    </div>
  );
}
