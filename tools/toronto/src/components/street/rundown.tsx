import { rng } from '../../lib/rng';
import type { Building, Corner } from './scene';

/*
 * The street gone to seed, for Campfire's Weather tab (WeatherStreet's `rundown`): shops
 * boarded up and to let, graffiti, grime and broken windows, litter and trash bags, a fence
 * round a dead lot, dead streetlights, smog, and the people the street has left out: a few
 * tents and a burn barrel, someone asleep in a doorway, someone asking for change, someone
 * slumped against a wall, a shopping cart with everything they own.
 *
 * Only ordinary shops close: the season page's favourites, Eglinton station and the real
 * Toronto shops on the street stay as they are. The people are drawn plainly, as people.
 */

// The scene's own measures (scene.tsx), repeated so this file needn't import values from it.
const GROUND = 700;
const CURB = 806;
const REAL = new Set(['KINTON RAMEN', 'DEATH IN VENICE', 'BLACKBIRD']);

/** Where the street's people and things are, along it (scene x), clear of the bins, post box, stop and bikes. */
const SLEEPER = 250;
const ASKING = 650;
const SLUMPED = 1470;
const TENTS = [2010, 2120];
const BARREL = 2225;
const CART = 2270;
const FENCE: [number, number] = [380, 520];
const BAGS = [24, 960, 1560, 2340];
/** The street's fires, besides the barrel: a pile of tires and a trash can. Their flames move (Dystopia.tsx). */
export const TIRES = 150;
export const CAN = 880;
/** Where each fire's flames sit: the middle of what's burning, and the height of its top. */
export const FIRES: { x: number; top: number; size: number }[] = [
  { x: BARREL + 17, top: GROUND - 36, size: 1 },
  { x: CAN + 16, top: GROUND - 30, size: 0.9 },
  { x: TIRES + 34, top: GROUND - 22, size: 1.3 },
];

/** Which shops have closed: the ones behind the people, and about half of the rest. */
export function boarded(buildings: Building[]): Set<number> {
  const r = rng(6113);
  const out = new Set<number>();
  const spots = [SLEEPER, ASKING, SLUMPED, ...TENTS, FENCE[0] + 60];
  for (const b of buildings) {
    if (b.fav || b.station || REAL.has(b.shop ?? '')) continue;
    if (spots.some((x) => x > b.x && x < b.x + b.w) || r() < 0.45) out.add(b.x);
  }
  return out;
}

const PAINT = ['#e0409a', '#3fc6e0', '#f0e040', '#f4f4f4', '#e8602a', '#7ae05a', '#b05ae0'];

/** A spray-painted tag: a few fat loops and zigzags in a box. */
function Tag({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) {
  const r = rng(seed);
  const c = PAINT[Math.floor(r() * PAINT.length)];
  const out = PAINT[Math.floor(r() * PAINT.length)];
  let d = `M${x},${y + h * (0.4 + r() * 0.4)}`;
  const n = 4 + Math.floor(r() * 4);
  for (let i = 1; i <= n; i++) {
    const px = x + (w * i) / n;
    d += ` Q${px - w / n / 2},${y + r() * h * 0.2} ${px},${y + h * (0.3 + r() * 0.7)}`;
  }
  return (
    <g>
      <path d={d} stroke={out} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
      <path d={d} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {r() < 0.5 && <circle cx={x + w + 6} cy={y + h * 0.3} r={4} fill={c} />}
    </g>
  );
}

/** Plywood over a hole: planks, nail heads, and a tag or two sprayed on it. */
function Plywood({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }) {
  const r = rng(seed);
  const planks = Math.max(1, Math.round(w / 34));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#a8875a" />
      {Array.from({ length: planks }, (_, k) => (
        <g key={k}>
          <rect x={x + (k * w) / planks} y={y} width={2} height={h} fill="#6e5636" />
          <rect x={x + (k * w) / planks + 4} y={y + 6} width={(w / planks) * 0.6} height={3} fill="#c2a172" opacity={0.6} />
        </g>
      ))}
      <rect x={x} y={y + h * 0.45} width={w} height={4} fill="#000" opacity={0.12} />
      {h > 60 && r() < 0.8 && <Tag x={x + 8} y={y + h * 0.25} w={Math.min(90, w - 24)} h={Math.min(40, h * 0.4)} seed={seed + 3} />}
    </g>
  );
}

/** The closed shops and the grime on everything: drawn over the buildings, under the lights. */
export function RundownBuildings({ buildings, closed }: { buildings: Building[]; closed: Set<number> }) {
  return (
    <g>
      {buildings.map((b) => {
        if (b.fav === 'burgershack' || b.station) return null;
        const r = rng(b.seed + 77);
        const top = GROUND - b.h;
        const shut = closed.has(b.x);
        const rows = Math.max(1, Math.floor((b.h - 195) / 74));
        const cols = Math.max(2, Math.floor((b.w - 24) / 44));
        const gap = (b.w - 24) / cols;
        return (
          <g key={b.x}>
            {/* soot and rain streaks down from the cornice, and dirt splashed up from the pavement */}
            <rect x={b.x} y={top} width={b.w} height={b.h} fill="#2a2418" opacity={0.3} />
            {Array.from({ length: 3 + Math.floor(r() * 4) }, (_, k) => (
              <rect key={k} x={b.x + r() * (b.w - 10)} y={top + 14} width={3 + r() * 8} height={40 + r() * (b.h - 230)} fill="#1a1612" opacity={0.14 + r() * 0.12} />
            ))}
            <rect x={b.x} y={GROUND - 40} width={b.w} height={40} fill="#1a1612" opacity={0.22} />
            {/* upstairs: some windows broken, some boarded, on a closed building most of them */}
            {Array.from({ length: rows }, (_, row) =>
              Array.from({ length: cols }, (_, col) => {
                const wx = b.x + 12 + col * gap + (gap - 24) / 2;
                const wy = top + 34 + row * 74;
                const k = r();
                if (k < (shut ? 0.45 : 0.08)) return <Plywood key={`${row}-${col}`} x={wx} y={wy} w={24} h={44} seed={b.seed + row * 10 + col} />;
                if (k < (shut ? 0.75 : 0.2))
                  return (
                    <g key={`${row}-${col}`}>
                      <rect x={wx} y={wy} width={24} height={44} fill="#10141a" />
                      <path d={`M${wx + 4},${wy} L${wx + 12},${wy + 18} L${wx + 7},${wy + 26} L${wx + 16},${wy + 44} M${wx + 12},${wy + 18} L${wx + 22},${wy + 14}`} stroke="#c8d6e0" strokeWidth={1.5} fill="none" opacity={0.6} />
                    </g>
                  );
                return null;
              }),
            )}
            {/* a closed shop: sign painted out, window and door boarded */}
            {shut && (
              <g>
                <rect x={b.x + 6} y={GROUND - 192} width={b.w - 12} height={38} fill="#2c2a26" />
                {b.awning && Array.from({ length: Math.floor((b.w - 12) / 16) }, (_, k) => (r() < 0.5 ? <rect key={k} x={b.x + 6 + k * 16} y={GROUND - 140} width={16} height={10 + r() * 14} fill="#000" opacity={0.55} /> : null))}
                <Plywood x={b.x + 12} y={GROUND - 126} w={b.w - 58} h={112} seed={b.seed + 5} />
                <Plywood x={b.x + b.w - 40} y={GROUND - 136} w={30} h={136} seed={b.seed + 6} />
              </g>
            )}
            {/* and tags on the walls: up high, between the windows, and low by the door */}
            {Array.from({ length: 1 + Math.floor(r() * 3) }, (_, k) => {
              const w = 40 + r() * 70;
              const low = r() < 0.4;
              const y = low ? GROUND - 60 - r() * 50 : top + 40 + r() * Math.max(10, b.h - 300);
              return <Tag key={k} x={b.x + 10 + r() * Math.max(1, b.w - w - 20)} y={y} w={w} h={16 + r() * 26} seed={b.seed + 9 + k} />;
            })}
          </g>
        );
      })}
    </g>
  );
}

/* ── people ──────────────────────────────────────────────────────── */

const SKIN = ['#c89a7a', '#8a5a3a', '#e0b896', '#6a4028'];

/** Scale a figure up about its feet, so the people read at the street's small size. */
const big = (x: number, k = 1.4) => `translate(${x},${GROUND}) scale(${k}) translate(${-x},${-GROUND})`;

/** Asleep on a flattened box in a doorway, in a sleeping bag, a beanie pulled down, a bag for a pillow. */
function Sleeper({ x }: { x: number }) {
  return (
    <g transform={big(x + 60)}>
      <rect x={x - 8} y={GROUND + 6} width={136} height={8} fill="#b08a5a" />
      <rect x={x + 96} y={GROUND - 12} width={30} height={20} rx={6} fill="#2a2a30" />
      <rect x={x} y={GROUND - 16} width={104} height={26} rx={12} fill="#a8452a" />
      {[22, 44, 66, 88].map((dx) => (
        <rect key={dx} x={x + dx} y={GROUND - 14} width={2.5} height={22} fill="#7a2e1a" />
      ))}
      <ellipse cx={x + 50} cy={GROUND - 15} rx={34} ry={6} fill="#c05a3a" />
      <circle cx={x + 108} cy={GROUND - 16} r={11} fill={SKIN[0]} />
      <path d={`M${x + 97},${GROUND - 17} a11,11 0 0 1 22,0 Z`} fill="#3a5a8a" />
      <rect x={x + 103} y={GROUND - 13} width={8} height={2} fill="#2a1a12" opacity={0.6} />
      <rect x={x - 6} y={GROUND - 4} width={10} height={14} rx={3} fill="#2a2018" />
    </g>
  );
}

/** Sitting on cardboard against the wall, knees up, a cup out and a cardboard sign. */
function Asking({ x }: { x: number }) {
  return (
    <g transform={big(x + 30, 1.25)}>
      <rect x={x - 10} y={GROUND + 6} width={84} height={8} fill="#b08a5a" />
      <rect x={x} y={GROUND - 64} width={28} height={60} rx={8} fill="#5a6040" />
      <circle cx={x + 14} cy={GROUND - 74} r={11} fill={SKIN[1]} />
      <path d={`M${x + 3},${GROUND - 76} a11,11 0 0 1 22,0 Z`} fill="#2a3a5a" />
      <path d={`M${x + 22},${GROUND - 10} L${x + 46},${GROUND - 34} L${x + 56},${GROUND + 4}`} stroke="#3a3a48" strokeWidth={13} fill="none" strokeLinejoin="round" />
      <rect x={x + 50} y={GROUND + 0} width={16} height={8} rx={3} fill="#2a2018" />
      <rect x={x + 26} y={GROUND - 60} width={38} height={26} fill="#c8a06a" transform={`rotate(-8 ${x + 45} ${GROUND - 47})`} />
      <path d={`M${x + 31},${GROUND - 52} h26 M${x + 31},${GROUND - 45} h20`} stroke="#2a2018" strokeWidth={2.5} transform={`rotate(-8 ${x + 45} ${GROUND - 47})`} />
      <path d={`M${x + 70},${GROUND - 6} l12,0 l-2,14 l-8,0 Z`} fill="#ece4d4" />
      <rect x={x + 70} y={GROUND - 6} width={12} height={3} fill="#c0302a" />
    </g>
  );
}

/** Sitting against a wall, folded over, hood up, head down on the knees, a bag beside. */
function Slumped({ x }: { x: number }) {
  return (
    <g transform={big(x + 30)}>
      {/* the bag */}
      <path d={`M${x - 30},${GROUND + 10} q-2,-24 12,-26 q14,2 12,26 Z`} fill="#3a6aa8" />
      {/* legs out along the pavement, trainers */}
      <path d={`M${x + 10},${GROUND + 2} L${x + 66},${GROUND + 4}`} stroke="#3a4660" strokeWidth={13} strokeLinecap="round" />
      <rect x={x + 64} y={GROUND - 6} width={14} height={14} rx={4} fill="#e8e4dc" />
      {/* back against the wall, curled forward */}
      <path d={`M${x},${GROUND + 4} L${x},${GROUND - 46} Q${x + 4},${GROUND - 66} ${x + 26},${GROUND - 60} L${x + 40},${GROUND - 30}`} stroke="#1e2a44" strokeWidth={24} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {/* the hood, head hanging down over the knees */}
      <circle cx={x + 34} cy={GROUND - 44} r={13} fill="#182238" />
      <path d={`M${x + 36},${GROUND - 38} a7,6 0 0 0 10,4`} fill={SKIN[3]} />
      {/* arms hanging, a hand on the ground */}
      <path d={`M${x + 22},${GROUND - 40} L${x + 34},${GROUND - 6}`} stroke="#1e2a44" strokeWidth={9} strokeLinecap="round" />
      <circle cx={x + 36} cy={GROUND - 2} r={4.5} fill={SKIN[3]} />
    </g>
  );
}

/** A dome tent under a tarp held down with whatever's to hand. */
function Tent({ x, cloth, tarp }: { x: number; cloth: string; tarp: string }) {
  return (
    <g transform={big(x + 48, 1.2)}>
      <path d={`M${x},${GROUND + 14} Q${x + 46},${GROUND - 92} ${x + 96},${GROUND + 14} Z`} fill={cloth} />
      <path d={`M${x + 30},${GROUND + 14} Q${x + 48},${GROUND - 34} ${x + 66},${GROUND + 14} Z`} fill="#000" opacity={0.35} />
      <path d={`M${x - 10},${GROUND - 26} L${x + 50},${GROUND - 60} L${x + 108},${GROUND - 20} L${x + 96},${GROUND - 12} L${x + 50},${GROUND - 44} L${x + 2},${GROUND - 16} Z`} fill={tarp} opacity={0.9} />
      <path d={`M${x - 10},${GROUND - 26} L${x - 18},${GROUND + 12} M${x + 108},${GROUND - 20} L${x + 118},${GROUND + 12}`} stroke="#d8d0b8" strokeWidth={2} />
      <rect x={x - 22} y={GROUND + 6} width={10} height={8} fill="#6a6a6a" />
      <rect x={x + 114} y={GROUND + 6} width={12} height={8} fill="#8a3a2a" />
    </g>
  );
}

/** A shopping cart piled with bags and a rolled blanket. */
function Cart({ x }: { x: number }) {
  return (
    <g transform={big(x + 35, 1.2)}>
      <path d={`M${x},${GROUND - 40} L${x + 70},${GROUND - 40} L${x + 62},${GROUND - 2} L${x + 8},${GROUND - 2} Z`} fill="none" stroke="#9aa0a8" strokeWidth={3} />
      {[14, 28, 42, 56].map((dx) => (
        <path key={dx} d={`M${x + dx},${GROUND - 40} L${x + dx - 2},${GROUND - 2}`} stroke="#9aa0a8" strokeWidth={1.5} />
      ))}
      <path d={`M${x + 70},${GROUND - 40} L${x + 82},${GROUND - 56}`} stroke="#9aa0a8" strokeWidth={4} />
      <circle cx={x + 12} cy={GROUND + 8} r={5} fill="#222" />
      <circle cx={x + 58} cy={GROUND + 8} r={5} fill="#222" />
      <path d={`M${x + 8},${GROUND - 2} L${x + 12},${GROUND + 4} M${x + 62},${GROUND - 2} L${x + 58},${GROUND + 4}`} stroke="#9aa0a8" strokeWidth={3} />
      <ellipse cx={x + 22} cy={GROUND - 46} rx={18} ry={14} fill="#1a1a1a" />
      <ellipse cx={x + 48} cy={GROUND - 50} rx={20} ry={16} fill="#3a6aa8" />
      <ellipse cx={x + 36} cy={GROUND - 66} rx={22} ry={9} fill="#8a3a3a" />
      <rect x={x + 54} y={GROUND - 72} width={16} height={22} fill="#e0d8c0" />
    </g>
  );
}

/** A rusty oil drum with a fire in it; the flames move (Dystopia.tsx) and glow after dark (RundownGlow). */
function Barrel({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y={GROUND - 36} width={34} height={50} rx={3} fill="#8a4a2a" />
      <ellipse cx={x + 17} cy={GROUND - 36} rx={17} ry={4} fill="#ffb040" />
      <rect x={x + 22} y={GROUND - 34} width={8} height={40} fill="#e07030" opacity={0.45} />
      {[GROUND - 26, GROUND - 6].map((y) => (
        <rect key={y} x={x - 1} y={y} width={36} height={4} fill="#4a2414" />
      ))}
      <rect x={x + 4} y={GROUND - 30} width={6} height={36} fill="#8a5a32" opacity={0.6} />
    </g>
  );
}

/** A pile of old tires, burning. */
function Tires({ x }: { x: number }) {
  return (
    <g>
      {[[0, 0], [26, 0], [52, 0], [13, -16], [39, -16], [26, -30]].map(([dx, dy], i) => (
        <g key={i}>
          <ellipse cx={x + 12 + dx} cy={GROUND + 6 + dy} rx={16} ry={9} fill="#151515" />
          <ellipse cx={x + 12 + dx} cy={GROUND + 4 + dy} rx={7} ry={3.5} fill="#2e2a26" />
        </g>
      ))}
      <ellipse cx={x + 38} cy={GROUND + 12} rx={46} ry={5} fill="#000" opacity={0.3} />
    </g>
  );
}

/** A dented metal trash can, burning. */
function Can({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x},${GROUND - 30} L${x + 32},${GROUND - 30} L${x + 29},${GROUND + 14} L${x + 3},${GROUND + 14} Z`} fill="#8e9296" />
      {[GROUND - 18, GROUND - 2].map((y) => (
        <rect key={y} x={x + 1} y={y} width={30} height={3} fill="#4e5256" />
      ))}
      <rect x={x - 2} y={GROUND - 33} width={36} height={4} fill="#3a3c40" />
      <ellipse cx={x + 16} cy={GROUND - 33} rx={16} ry={3.5} fill="#ffb040" />
      <rect x={x + 20} y={GROUND - 29} width={8} height={42} fill="#e07030" opacity={0.4} />
      <path d={`M${x + 8},${GROUND - 10} l6,4 l-3,6`} stroke="#3a3c40" strokeWidth={2} fill="none" />
    </g>
  );
}

function Bags({ x, seed }: { x: number; seed: number }) {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: 3 + Math.floor(r() * 3) }, (_, k) => {
        const cx = x + k * 18 + r() * 6;
        const ry = 12 + r() * 6;
        return (
          <g key={k}>
            <ellipse cx={cx} cy={GROUND + 4 - ry + 6} rx={14 + r() * 4} ry={ry} fill="#15161a" />
            <ellipse cx={cx - 4} cy={GROUND - ry + 4} rx={4} ry={3} fill="#5a5e68" opacity={0.6} />
            <path d={`M${cx - 3},${GROUND - 2 * ry + 8} l3,-6 l3,6`} stroke="#15161a" strokeWidth={3} fill="none" />
          </g>
        );
      })}
    </g>
  );
}

/** A chain-link fence round a dead lot, a "no trespassing" board on it. */
function Fence({ from, to }: { from: number; to: number }) {
  const top = GROUND - 90;
  return (
    <g>
      <rect x={from} y={top} width={to - from} height={104} fill="url(#chain)" />
      {[from, (from + to) / 2, to].map((px) => (
        <rect key={px} x={px - 3} y={top - 4} width={6} height={108} fill="#7a7e84" />
      ))}
      <rect x={from} y={top - 4} width={to - from} height={4} fill="#7a7e84" />
      <rect x={from + 30} y={top + 22} width={46} height={26} fill="#e8e4d8" />
      <rect x={from + 30} y={top + 22} width={46} height={7} fill="#c0302a" />
    </g>
  );
}

/** The pavement's state, the litter, the people and their things. Drawn with the street furniture. */
export function RundownStreet({ corners }: { corners: Corner[] }) {
  const r = rng(3301);
  const onRoad = (x: number) => corners.some((c) => x > c.x - 6 && x < c.x + c.w + 6);
  return (
    <g>
      <defs>
        <pattern id="chain" width={12} height={12} patternUnits="userSpaceOnUse">
          <path d="M0,0 L12,12 M12,0 L0,12" stroke="#9aa0a6" strokeWidth={1.6} />
        </pattern>
      </defs>
      {/* the pavement dirty all over, cracked and stained, and a broken-up curb */}
      <rect x={0} y={GROUND} width={2880} height={CURB - GROUND} fill="#3a3428" opacity={0.22} />
      {Array.from({ length: 34 }, (_, i) => {
        const x = r() * 2860;
        if (onRoad(x)) return null;
        const y = GROUND + 20 + r() * 70;
        return <path key={`k${i}`} d={`M${x},${y} l${10 + r() * 14},${-4 + r() * 8} l${8 + r() * 12},${-6 + r() * 12} l${10 + r() * 10},${-3 + r() * 6}`} stroke="#5e5a52" strokeWidth={2.5} fill="none" />;
      })}
      {Array.from({ length: 22 }, (_, i) => {
        const x = r() * 2860;
        return onRoad(x) ? null : <ellipse key={`st${i}`} cx={x} cy={GROUND + 30 + r() * 60} rx={12 + r() * 26} ry={4 + r() * 6} fill="#3a362e" opacity={0.25} />;
      })}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`cb${i}`} x={r() * 2860} y={CURB - 2} width={18 + r() * 30} height={6} fill="#7a766c" />
      ))}
      <Fence from={FENCE[0]} to={FENCE[1]} />
      {BAGS.map((x, i) => (
        <Bags key={x} x={x} seed={i + 40} />
      ))}
      <Sleeper x={SLEEPER} />
      <Asking x={ASKING} />
      <Slumped x={SLUMPED} />
      <Tent x={TENTS[0]} cloth="#3a6a8a" tarp="#2f5fa8" />
      <Tent x={TENTS[1]} cloth="#8a7a3a" tarp="#5a6a4a" />
      <Tires x={TIRES} />
      <Cart x={CART} />
      {/* litter: cups, wrappers, papers, a few bottles */}
      {Array.from({ length: 70 }, (_, i) => {
        const x = r() * 2870;
        const y = GROUND + 10 + r() * 92;
        const kind = r();
        const c = ['#ece6d8', '#c8c2b4', '#c0302a', '#3a6aa8', '#e0c040', '#6a8a3a'][Math.floor(r() * 6)];
        if (kind < 0.4) return <rect key={`l${i}`} x={x} y={y} width={6 + r() * 6} height={4 + r() * 3} fill={c} transform={`rotate(${r() * 60 - 30} ${x} ${y})`} />;
        if (kind < 0.7) return <path key={`l${i}`} d={`M${x},${y} l7,-2 l3,5 l-8,3 Z`} fill={c} />;
        if (kind < 0.85) return <rect key={`l${i}`} x={x} y={y} width={12} height={4} rx={2} fill="#3a6a3a" opacity={0.85} />;
        return <rect key={`l${i}`} x={x} y={y - 6} width={6} height={9} fill="#ece6d8" />;
      })}
    </g>
  );
}

/** The fires: what is burning, and after dark their light. Drawn over the night's shade and the lit windows behind them. */
export function RundownGlow({ darkAt }: { darkAt: (x: number) => number }) {
  return (
    <g>
      <Barrel x={BARREL} />
      <Can x={CAN} />
      {FIRES.map((f) => {
        const dark = darkAt(f.x);
        if (dark < 0.2) return null;
        return <ellipse key={f.x} cx={f.x} cy={f.top + 10} rx={130 * f.size} ry={70 * f.size} fill="url(#fire)" opacity={Math.min(1, dark * 1.4)} />;
      })}
    </g>
  );
}

/** A smoggy brown wash over the whole sky, day and night. */
export function Smog() {
  return (
    <g>
      <defs>
        <linearGradient id="smog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a5a3a" stopOpacity={0.28} />
          <stop offset="1" stopColor="#8a7448" stopOpacity={0.55} />
        </linearGradient>
        <radialGradient id="fire">
          <stop offset="0" stopColor="#ff9a3a" stopOpacity={0.5} />
          <stop offset="1" stopColor="#ff9a3a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={2880} height={GROUND} fill="url(#smog)" />
    </g>
  );
}
