import { useEffect, useRef } from 'react';
import type { NetworkView, Stretch } from '../../lib/networkAlerts';
import { SCENE_H, SCENE_W, ground, iso, trainPath, type PathPt, type TrackLine } from './world';

/*
 * The trains on the diorama, drawn each frame onto a canvas over the board at
 * the board's own crunchy resolution, as small isometric boxes that follow the
 * track (the same way as the toy subway on Mason's page).
 *
 * Subway trains (Lines 1, 2 and 4) are six cars, as the TTC's are, in its
 * colours: steel, the red stripe, a dark window band and dark cab ends with
 * headlights and a route sign in the line's colour. LRT trains (Lines 5 and 6)
 * are three white cars with a band in the line's colour.
 *
 * How they run: each line's trains go round a loop, out along one side of the
 * track, round the balloon loop at the end of the line, and back along the other
 * (world.ts's trainPath), evenly spaced, so trains going opposite ways pass side by
 * side and never meet. Each car follows the path on its own, so a train bends
 * round the loop car by car. They glide past stations, easing through slow zones
 * and delays (lib/networkAlerts) and round the turn at each end, and
 * now and then one eases to a stop at a station for a few seconds (more often
 * where there are delays). A block signal keeps each a safe distance behind the
 * one ahead, so when one stops the next waits behind it. Where part of a line
 * has no service, its trains loop on the longest stretch that is still open.
 */

const SPEED = 0.55 / 1000; // grid units per millisecond, at full speed: an unhurried model-railway pace
const CAR_LEN = 0.36; // grid units
const CAR_GAP = 0.04;
const CAR_WID = 0.17;
const HEIGHT = 11; // scene units
/** Room kept between the back of one train and the front of the next. */
const HEADWAY = 0.9;

interface Sim {
  track: TrackLine;
  cars: number;
  /** Position round the loop, in grid units. */
  s: number;
  v: number;
  /** A station it has decided to stop at, as a loop position, and until when it waits. */
  stopAt: number | null;
  waitUntil: number;
  /** The last station passed, so each is considered once. */
  lastStation: number;
}

const covers = (st: Stretch, a: number, b: number) => Math.min(a, b) >= st.from && Math.max(a, b) <= st.to;

type Pt = { x: number; y: number };
type Path = ReturnType<typeof trainPath>;
type Pose = { x: number; y: number; hx: number; hy: number; d: number; dir: PathPt['dir'] };

/** Where on a train's path a loop position is, and which way it faces there. */
function poseAt(path: Path, s: number): Pose {
  const { pts, cum } = path;
  const total = cum[cum.length - 1] || 1;
  const q = ((s % total) + total) % total;
  let lo = 0;
  let hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= q) lo = mid;
    else hi = mid;
  }
  const a = pts[lo];
  const b = pts[(lo + 1) % pts.length];
  const seg = cum[lo + 1] - cum[lo] || 1;
  const f = (q - cum[lo]) / seg;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, hx: (b.x - a.x) / seg, hy: (b.y - a.y) / seg, d: f < 0.5 ? a.d : b.d, dir: f < 0.5 ? a.dir : b.dir };
}

/** The longest run of stations on a line with no closed stretch inside it, as [first, last] indices. */
function openRange(track: TrackLine, stretches: Stretch[]): [number, number] {
  const n = track.cum.length;
  const closed = stretches.filter((s) => s.kind === 'closed');
  let best: [number, number] = [0, n - 1];
  let bestLen = -1;
  let start = 0;
  for (let i = 1; i <= n; i++) {
    const broken = i === n || closed.some((s) => covers(s, i - 1, i));
    if (broken) {
      if (i - 1 - start > bestLen) {
        bestLen = i - 1 - start;
        best = [start, i - 1];
      }
      start = i;
    }
  }
  return best;
}

export function Trains({ tracks, px, view }: { tracks: TrackLine[]; px: { w: number; h: number }; view: NetworkView | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef(view);
  viewRef.current = view;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = px.w;
    canvas.height = px.h;
    const k = px.w / SCENE_W;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let seed = 1234567;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    // Each line: its trains, and the stretch they loop on (which alerts can shorten).
    const lines = tracks.map((track) => {
      const cars = track.line.id === '5' || track.line.id === '6' ? 3 : 6;
      const n = track.line.trains;
      const span = track.cum[track.cum.length - 1];
      const sims: Sim[] = Array.from({ length: n }, (_, i) => ({
        track,
        cars,
        s: (i * 2 * span) / n,
        v: SPEED,
        stopAt: null,
        waitUntil: 0,
        lastStation: -1,
      }));
      const range: [number, number] = [0, track.cum.length - 1];
      const path = trainPath(track, range);
      const total = path.cum[path.cum.length - 1];
      sims.forEach((sim, i) => (sim.s = (i * total) / n));
      return { track, sims, range, path };
    });

    const toPx = (x: number, y: number, lift = 0): Pt => {
      const g = ground(x, y);
      const p = iso(g.u, g.v);
      return { x: Math.round(p.x * k), y: Math.round((p.y - lift) * k) };
    };
    const quad = (q: Pt[], fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      for (let i = 1; i < q.length; i++) ctx.lineTo(q[i].x, q[i].y);
      ctx.closePath();
      ctx.fill();
    };
    const lerp = (a: Pt, b: Pt, f: number): Pt => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
    const band = (a: Pt, b: Pt, ta: Pt, tb: Pt, f0: number, f1: number, fill: string) =>
      quad([lerp(a, ta, f0), lerp(b, tb, f0), lerp(b, tb, f1), lerp(a, ta, f1)], fill);

    /** A car, centred on its pose and facing along it. */
    const drawCar = (track: TrackLine, p: Pose, lead: boolean, tail: boolean) => {
      const { hx, hy } = p;
      const nx = -hy;
      const ny = hx;
      const L = CAR_LEN / 2;
      const Wd = CAR_WID / 2;
      const c = (al: number, ac: number, lift = 0) => toPx(p.x + hx * al + nx * ac, p.y + hy * al + ny * ac, lift);
      const base = [c(-L, -Wd), c(L, -Wd), c(L, Wd), c(-L, Wd)];
      const top = [c(-L, -Wd, HEIGHT), c(L, -Wd, HEIGHT), c(L, Wd, HEIGHT), c(-L, Wd, HEIGHT)];
      const midY = (base[0].y + base[2].y) / 2;
      const lrt = track.line.id === '5' || track.line.id === '6';
      quad(base.map((b) => ({ x: b.x + 1, y: b.y + 1 })), 'rgba(0,0,0,0.3)');
      for (let i = 0; i < 4; i++) {
        const a = base[i];
        const b = base[(i + 1) % 4];
        if ((a.y + b.y) / 2 < midY) continue;
        const ta = top[i];
        const tb = top[(i + 1) % 4];
        if (i % 2 === 0) {
          quad([a, b, tb, ta], lrt ? '#eef0f1' : '#b9bec4');
          if (lrt) band(a, b, ta, tb, 0.2, 0.34, track.line.colour);
          else band(a, b, ta, tb, 0.28, 0.38, '#da251d');
          band(a, b, ta, tb, 0.48, 0.82, '#262b31');
          for (let w = 0; w < 3; w++) {
            const f0 = 0.12 + w * 0.28;
            band(lerp(a, b, f0), lerp(a, b, f0 + 0.16), lerp(ta, tb, f0), lerp(ta, tb, f0 + 0.16), 0.53, 0.77, '#e9f0f4');
          }
        } else {
          quad([a, b, tb, ta], lrt ? '#d5d8da' : '#9aa0a7');
          const front = i === 1;
          if ((front && lead) || (!front && tail)) {
            band(a, b, ta, tb, 0.15, 0.88, '#1d2126');
            const l1 = lerp(lerp(a, b, 0.25), lerp(ta, tb, 0.25), 0.28);
            const l2 = lerp(lerp(a, b, 0.75), lerp(ta, tb, 0.75), 0.28);
            ctx.fillStyle = front ? '#fff2b0' : '#ff4030';
            ctx.fillRect(l1.x - 1, l1.y - 1, 2, 2);
            ctx.fillRect(l2.x - 1, l2.y - 1, 2, 2);
            if (front) {
              const sgn = lerp(lerp(a, b, 0.5), lerp(ta, tb, 0.5), 0.72);
              ctx.fillStyle = track.line.colour;
              ctx.fillRect(sgn.x - 2, sgn.y - 1, 4, 3);
            }
          }
        }
      }
      quad(top, lrt ? '#f4f5f6' : '#d6dade');
    };

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(100, now - last);
      if (dt < 1000 / 30) return;
      last = now;
      const view = viewRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const drawList: { y: number; draw: () => void }[] = [];

      for (const ln of lines) {
        const { track } = ln;
        const mine = view?.stretches.filter((s) => s.line === track.line.id) ?? [];
        const n = track.cum.length;
        if (mine.some((s) => s.kind === 'closed' && s.from === 0 && s.to === n - 1)) continue;

        // If alerts have changed which stretch is open, rescale the trains onto it.
        const range = openRange(track, mine);
        if (range[0] !== ln.range[0] || range[1] !== ln.range[1]) {
          const oldLoop = ln.path.cum[ln.path.cum.length - 1] || 1;
          ln.path = trainPath(track, range);
          const newLoop = ln.path.cum[ln.path.cum.length - 1] || 1;
          for (const sim of ln.sims) {
            sim.s = (sim.s / oldLoop) * newLoop;
            sim.stopAt = null;
          }
          ln.range = range;
        }
        const path = ln.path;
        const loop = path.cum[path.cum.length - 1] || 1;
        const trainLen = (ln.sims[0]?.cars ?? 1) * (CAR_LEN + CAR_GAP);

        if (!still) {
          // Each train in turn, keeping behind the one ahead round the loop.
          const order = [...ln.sims].sort((a, b) => a.s - b.s);
          order.forEach((sim, i) => {
            const ahead = order[(i + 1) % order.length];
            const gap = order.length > 1 ? (((ahead.s - sim.s) % loop) + loop) % loop : Infinity;
            const pose = poseAt(path, sim.s);
            const d = pose.d;
            // Which segment it is on, for slow zones and delays.
            let seg = 0;
            while (seg < n - 2 && track.cum[seg + 1] < d) seg++;
            const slowHere = mine.some((s) => (s.kind === 'slow' || s.kind === 'delay') && covers(s, seg, seg + 1));
            const delayHere = mine.some((s) => s.kind === 'delay' && covers(s, seg, seg + 1));
            // Ease into the turn at each end, round it at an even pace, and away again.
            const fromEnd = pose.dir === 0 ? 0 : Math.min(d - track.cum[range[0]], track.cum[range[1]] - d);
            let target = SPEED * (slowHere ? 0.45 : 1) * (fromEnd < 0.6 ? 0.55 + fromEnd * 0.75 : 1);

            // Passing a station: now and then decide to stop at the next one.
            const station = track.cum.findIndex((c) => Math.abs(c - d) < 0.05);
            if (station >= 0 && station !== sim.lastStation && pose.dir !== 0) {
              sim.lastStation = station;
              if (sim.stopAt === null && rand() < (delayHere ? 0.3 : 0.07)) {
                // the next station along the loop
                const nextIdx = station + pose.dir;
                if (nextIdx >= range[0] && nextIdx <= range[1]) {
                  const dist = Math.abs(track.cum[nextIdx] - track.cum[station]);
                  sim.stopAt = sim.s + dist;
                }
              }
            }
            if (now < sim.waitUntil) target = 0;
            else if (sim.stopAt !== null) {
              const left = sim.stopAt - sim.s;
              if (left <= 0.01) {
                sim.waitUntil = now + 1800 + rand() * 2200;
                sim.stopAt = null;
                target = 0;
              } else target = Math.min(target, SPEED * Math.max(0.08, left / 1.2));
            }
            // The block signal: never closer than a safe distance to the train ahead.
            const room = gap - trainLen - HEADWAY;
            if (room < 0.8) target = Math.min(target, SPEED * Math.max(0, room / 0.8));

            // Speed changes gently, so it glides rather than jerks.
            sim.v += (target - sim.v) * Math.min(1, dt / 350);
            const step = Math.max(0, Math.min(sim.v * dt, Math.max(0, gap - trainLen - HEADWAY * 0.5)));
            sim.s = (sim.s + step) % loop;
            if (sim.stopAt !== null && sim.stopAt >= loop) sim.stopAt -= loop;
          });
        }

        for (const sim of ln.sims) {
          for (let c = 0; c < sim.cars; c++) {
            const pose = poseAt(path, sim.s - c * (CAR_LEN + CAR_GAP));
            const y = toPx(pose.x, pose.y).y;
            drawList.push({ y, draw: () => drawCar(track, pose, c === 0, c === sim.cars - 1) });
          }
        }
      }
      drawList.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [tracks, px.w, px.h]);

  return <canvas ref={ref} className="dio-trains" aria-hidden style={{ aspectRatio: `${SCENE_W} / ${SCENE_H}` }} />;
}
