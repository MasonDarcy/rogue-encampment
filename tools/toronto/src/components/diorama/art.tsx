import type { ReactNode } from 'react';
import { rng } from '../../lib/rng';
import { BOARD, K, SCENE_H, SCENE_W, SLAB, TH, TW, alongTrack, at, iso, landAt, type Thing, type Tile, type World, endLoops } from './world';

/*
 * Drawing the diorama: the board, the land and water, the tracks with their
 * bridges, the stations, and the scenery. The trees, lanterns, stones and
 * ferns are the ones from Mason's forest (c:/dev/mason), with a daytime palette
 * for Jane's light theme and Mason's night one for her dark theme, when the
 * lanterns and the windows downtown are lit.
 *
 * Everything here is drawn once into a small crunchy bitmap (lib/pixelate);
 * the trains and the alerts are drawn over it by the page.
 */

const XMLNS = 'http://www.w3.org/2000/svg';

export interface Palette {
  side: string;
  sideDark: string;
  grass: string[];
  park: string[];
  paved: string[];
  shore: string;
  water: string[];
  glint: string;
  gravel: string;
  sleeper: string;
  rail: string;
  bark: string;
  barkLight: string;
  leaf: string;
  leafMid: string;
  leafLight: string;
  leafDot: string;
  leafUnder: string;
  cedar: string;
  cedarLight: string;
  cedarUnder: string;
  moss: string;
  hang: string[];
  rock: string;
  rockDark: string;
  stone: string;
  stoneDark: string;
  fern: string;
  fernLight: string;
  platform: string;
  platformTop: string;
  roof: string;
  wood: string;
  woodDark: string;
  building: string[];
  window: string;
  windowLit: string;
  night: boolean;
}

export const DAY: Palette = {
  side: '#b59a6a',
  sideDark: '#9b8258',
  grass: ['#9fbf6a', '#a6c56f', '#98b864', '#adc977'],
  park: ['#7fa955', '#86b05b', '#78a24f'],
  paved: ['#d8cfbd', '#d1c7b4', '#ddd5c4'],
  shore: '#d9c99a',
  water: ['#6fa6c8', '#77adcd'],
  glint: '#e6f3fb',
  gravel: '#8f8576',
  sleeper: '#6b4a2c',
  rail: '#e1ddd4',
  bark: '#5c4430',
  barkLight: '#77593d',
  leaf: '#3f7a35',
  leafMid: '#4a8a3c',
  leafLight: '#6aa64e',
  leafDot: '#8cc062',
  leafUnder: '#2c5a26',
  cedar: '#2e6331',
  cedarLight: '#3f7d3e',
  cedarUnder: '#214a24',
  moss: '#7bb054',
  hang: ['#8ab868', '#76a056'],
  rock: '#9a9c92',
  rockDark: '#7b7e74',
  stone: '#b4b2a6',
  stoneDark: '#8d8b80',
  fern: '#4d8a3a',
  fernLight: '#68a34a',
  platform: '#9c9a90',
  platformTop: '#c4c1b6',
  roof: '#d6dade',
  wood: '#8a6a44',
  woodDark: '#614a2f',
  building: ['#c9b9a2', '#b7c2c8', '#a8a29a', '#c2a18a', '#9fb1ba'],
  window: '#5a6a78',
  windowLit: '#5a6a78',
  night: false,
};

export const NIGHT: Palette = {
  side: '#1e2418',
  sideDark: '#151a11',
  grass: ['#284f27', '#2d5829', '#22451f', '#33612d'],
  park: ['#1d4122', '#214a25', '#1a3b1e'],
  paved: ['#3a3a36', '#34342f', '#403f3a'],
  shore: '#38472f',
  water: ['#1b3850', '#1f4058'],
  glint: '#8fb5d2',
  gravel: '#4b443a',
  sleeper: '#5a3d24',
  rail: '#c4c0b6',
  bark: '#2a2219',
  barkLight: '#3b3024',
  leaf: '#1a4224',
  leafMid: '#1d4a27',
  leafLight: '#24532c',
  leafDot: '#3a7240',
  leafUnder: '#102818',
  cedar: '#16371f',
  cedarLight: '#1e4627',
  cedarUnder: '#11291a',
  moss: '#42723a',
  hang: ['#5a8048', '#46693a'],
  rock: '#4a514a',
  rockDark: '#363c37',
  stone: '#6b7067',
  stoneDark: '#4b5049',
  fern: '#1e4524',
  fernLight: '#2a5a2e',
  platform: '#55554e',
  platformTop: '#8d8b80',
  roof: '#9aa0a6',
  wood: '#5a4128',
  woodDark: '#3e2c1b',
  building: ['#3a3631', '#33393d', '#2f2c29', '#3b302a', '#2c3438'],
  window: '#1d2228',
  windowLit: '#ffd88a',
  night: true,
};

type Pt = { x: number; y: number };
const pp = (list: Pt[]) => list.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');

/* ── the board ──────────────────────────────────────────────────── */

const diamond = (x: number, y: number) =>
  `M${x},${y - TH / 2 - 0.6} L${x + TW / 2 + 1},${y} L${x},${y + TH / 2 + 0.6} L${x - TW / 2 - 1},${y} Z`;

function tileFill(t: Tile, P: Palette) {
  const pick = (list: string[]) => list[Math.floor(t.shade * list.length)];
  switch (t.kind) {
    case 'water':
      return pick(P.water);
    case 'shore':
      return P.shore;
    case 'park':
      return pick(P.park);
    case 'paved':
      return pick(P.paved);
    default:
      return pick(P.grass);
  }
}

function Board({ world, P }: { world: World; P: Palette }) {
  const LU = (BOARD.x1 - BOARD.x0) * K;
  const LV = (BOARD.y1 - BOARD.y0) * K;
  const W = iso(0, LV);
  const S = iso(LU, LV);
  const E = iso(LU, 0);
  const down = (q: Pt) => ({ x: q.x, y: q.y + SLAB });
  const r = rng(91);
  return (
    <g>
      <polygon points={pp([W, S, down(S), down(W)])} fill={P.side} />
      <polygon points={pp([S, E, down(E), down(S)])} fill={P.sideDark} />
      {world.tiles.map((t, i) => {
        const p = at(t.x, t.y);
        return <path key={i} d={diamond(p.x, p.y)} fill={tileFill(t, P)} />;
      })}
      {world.tiles
        .filter((t) => t.kind === 'water' && r() < 0.35)
        .map((t, i) => {
          const p = at(t.x, t.y);
          return <line key={`g${i}`} x1={p.x - 8} y1={p.y + (r() - 0.5) * 6} x2={p.x + 6} y2={p.y + (r() - 0.5) * 6} stroke={P.glint} strokeWidth={2} opacity={0.25 + r() * 0.3} />;
        })}
    </g>
  );
}

/* ── tracks, bridges and stations ───────────────────────────────── */

function Tracks({ world, P }: { world: World; P: Palette }) {
  const parts: ReactNode[] = [];
  world.tracks.forEach((t) => {
    const end = t.cum[t.cum.length - 1];
    const step = 0.12;
    const side = (off: number) => {
      const out: Pt[] = [];
      for (let d = 0; d <= end + 1e-6; d += step) {
        const p = alongTrack(t, d);
        out.push(at(p.x - p.hy * off, p.y + p.hx * off));
      }
      return out;
    };
    // Bridges: a timber deck with piers wherever the track is over water.
    for (let d = 0; d < end; d += step) {
      const p = alongTrack(t, d);
      if (landAt(p.x, p.y) !== 'water') continue;
      const q = alongTrack(t, Math.min(end, d + step));
      const a0 = at(p.x - p.hy * 0.42, p.y + p.hx * 0.42);
      const a1 = at(q.x - q.hy * 0.42, q.y + q.hx * 0.42);
      const b0 = at(p.x + p.hy * 0.42, p.y - p.hx * 0.42);
      const b1 = at(q.x + q.hy * 0.42, q.y - q.hx * 0.42);
      const near = a0.y > b0.y ? [a0, a1] : [b0, b1];
      parts.push(
        <g key={`br${t.line.id}${d.toFixed(2)}`}>
          <polygon points={pp([near[0], near[1], { x: near[1].x, y: near[1].y + 8 }, { x: near[0].x, y: near[0].y + 8 }])} fill={P.woodDark} />
          <polygon points={pp([a0, a1, b1, b0])} fill={P.wood} />
          {Math.round(d / step) % 4 === 0 && <rect x={near[0].x - 1.5} y={near[0].y + 7} width={3} height={14} fill={P.woodDark} />}
        </g>,
      );
    }
    const left = side(0.34);
    const right = side(-0.34);
    parts.push(<polygon key={`bed${t.line.id}`} points={pp([...left, ...right.reverse()])} fill={P.gravel} />);
    // the line's colour along both edges of the bed, so each line can be told apart
    parts.push(<polyline key={`el${t.line.id}`} points={pp(side(0.34))} fill="none" stroke={t.line.colour} strokeWidth={2.5} />);
    parts.push(<polyline key={`er${t.line.id}`} points={pp(side(-0.34))} fill="none" stroke={t.line.colour} strokeWidth={2.5} />);
    for (let d = 0; d <= end; d += 0.16) {
      const p = alongTrack(t, d);
      const a = at(p.x - p.hy * 0.24, p.y + p.hx * 0.24);
      const b = at(p.x + p.hy * 0.24, p.y - p.hx * 0.24);
      parts.push(<line key={`sl${t.line.id}${d.toFixed(2)}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.sleeper} strokeWidth={3.5} />);
    }
    parts.push(<polyline key={`r1${t.line.id}`} points={pp(side(0.12))} fill="none" stroke={P.rail} strokeWidth={1.6} />);
    parts.push(<polyline key={`r2${t.line.id}`} points={pp(side(-0.12))} fill="none" stroke={P.rail} strokeWidth={1.6} />);
  });
  // A balloon loop at each end of every line, so trains turn round rather than stop dead:
  // a round gravel bed with a grassy middle, edged in the line's colour, and one track
  // running round it from one lane of the line to the other.
  world.tracks.forEach((t) => {
    endLoops(t).forEach((loop, e) => {
      const offset = (w: number) =>
        loop.map((q, i) => {
          const a = loop[Math.max(0, i - 1)];
          const b = loop[Math.min(loop.length - 1, i + 1)];
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          // the loop turns to the right, so its outside is to the left
          return at(q.x - ((b.y - a.y) / len) * w, q.y + ((b.x - a.x) / len) * w);
        });
      const k = `lp${t.line.id}${e}`;
      const inner = offset(-0.24).slice(6, -6);
      parts.push(<polygon key={`${k}b`} points={pp(offset(0.24))} fill={P.gravel} />);
      parts.push(<polyline key={`${k}e`} points={pp(offset(0.24))} fill="none" stroke={t.line.colour} strokeWidth={2.5} />);
      if (inner.length > 2) parts.push(<polygon key={`${k}g`} points={pp(inner)} fill={P.grass[0]} />);
      if (inner.length > 2) parts.push(<polyline key={`${k}ie`} points={pp(inner)} fill="none" stroke={t.line.colour} strokeWidth={2} />);
      loop.forEach((q, i) => {
        if (i % 3) return;
        const a = loop[Math.max(0, i - 1)];
        const b = loop[Math.min(loop.length - 1, i + 1)];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const nx = -(b.y - a.y) / len;
        const ny = (b.x - a.x) / len;
        const s0 = at(q.x + nx * 0.13, q.y + ny * 0.13);
        const s1 = at(q.x - nx * 0.13, q.y - ny * 0.13);
        parts.push(<line key={`${k}s${i}`} x1={s0.x} y1={s0.y} x2={s1.x} y2={s1.y} stroke={P.sleeper} strokeWidth={3.5} />);
      });
      parts.push(<polyline key={`${k}r1`} points={pp(offset(0.06))} fill="none" stroke={P.rail} strokeWidth={1.6} />);
      parts.push(<polyline key={`${k}r2`} points={pp(offset(-0.06))} fill="none" stroke={P.rail} strokeWidth={1.6} />);
    });
  });
  return <g>{parts}</g>;
}

const LINE_COLOUR: Record<string, string> = { '1': '#f8c300', '2': '#00923f', '4': '#a21a68', '5': '#f37021', '6': '#969594' };

/**
 * Stations, kept small so close-set ones downtown do not run into each other.
 * An ordinary stop is a short, low platform with its yellow edge and a little
 * marker in its line's colour. Interchanges and the ends of lines are a little
 * grander: a longer platform, a small red-trimmed shelter and a name sign.
 */
function Stations({ world, P }: { world: World; P: Palette }) {
  return (
    <g>
      {world.stations.filter((st) => !st.bare).map((st) => {
        const out = { x: -st.hy * st.side, y: st.hx * st.side };
        const c = (along: number, across: number) =>
          at(st.x + st.hx * (along + st.slide) + out.x * (across + st.shift), st.y + st.hy * (along + st.slide) + out.y * (across + st.shift));
        const up = (q: Pt, dy: number) => ({ x: q.x, y: q.y - dy });
        const L = st.major ? 0.46 : 0.3;
        const H = st.major ? 6 : 4;
        const pl = [c(-L, 0.38), c(L, 0.38), c(L, 0.66), c(-L, 0.66)];
        const platform = (
          <>
            <polygon points={pp([pl[0], pl[1], up(pl[1], H), up(pl[0], H)])} fill={P.platform} />
            <polygon points={pp(pl.map((q) => up(q, H)))} fill={P.platformTop} />
            <polyline points={pp([up(pl[0], H), up(pl[1], H)])} fill="none" stroke="#f2c200" strokeWidth={2} />
          </>
        );
        if (!st.major) {
          const m = c(L * 0.7, 0.55);
          return (
            <g key={st.name}>
              {platform}
              <line x1={m.x} y1={m.y - H} x2={m.x} y2={m.y - H - 9} stroke="#2a2a2a" strokeWidth={1.5} />
              <rect x={m.x - 2.5} y={m.y - H - 13} width={5} height={5} fill={LINE_COLOUR[st.lines[0]]} stroke="#202327" strokeWidth={1} />
            </g>
          );
        }
        const roof = [c(-L * 0.55, 0.47), c(L * 0.55, 0.47), c(L * 0.55, 0.64), c(-L * 0.55, 0.64)];
        const RH = 13;
        const sb = c(-L * 0.85, 0.55);
        return (
          <g key={st.name}>
            {platform}
            {roof.map((q, i) => (
              <line key={i} x1={q.x} y1={q.y - H} x2={q.x} y2={q.y - H - RH} stroke="#3a3f45" strokeWidth={1.5} />
            ))}
            <polygon points={pp(roof.map((q) => up(q, H + RH)))} fill={P.roof} />
            <polyline points={pp([up(roof[0], H + RH), up(roof[1], H + RH)])} fill="none" stroke="#da251d" strokeWidth={1.5} />
            <line x1={sb.x} y1={sb.y - H} x2={sb.x} y2={sb.y - H - 18} stroke="#2a2a2a" strokeWidth={1.5} />
            <rect x={sb.x - 2 - st.lines.length * 2.5} y={sb.y - H - 24} width={st.lines.length * 5 + 4} height={7} fill="#202327" />
            {st.lines.map((l, i) => (
              <rect key={l} x={sb.x - st.lines.length * 2.5 + i * 5} y={sb.y - H - 22.5} width={4} height={4} fill={LINE_COLOUR[l]} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

/* ── scenery, after Mason's forest ──────────────────────────────── */

function hangingMoss(r: () => number, x: number, y: number, spread: number, n: number, P: Palette) {
  return Array.from({ length: n }, (_, i) => {
    const hx = x + (r() - 0.5) * spread;
    const len = 8 + r() * 20;
    return <path key={`h${i}`} d={`M${hx},${y} q${(r() - 0.5) * 6},${len * 0.5} ${(r() - 0.5) * 4},${len}`} stroke={P.hang[i % 2]} strokeWidth={1.6 + r()} fill="none" strokeLinecap="round" />;
  });
}

function Broad({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const { x, y } = at(o.x, o.y);
  const h = o.size;
  const w = h * 0.06;
  const lean = (r() - 0.5) * h * 0.14;
  const tx = x + lean;
  const ty = y - h * 0.5;
  const trunk =
    `M${x - w * 1.1},${y} C${x - w * 0.9},${y - h * 0.18} ${tx - w * 1.1 + lean * 0.2},${y - h * 0.3} ${tx - w * 0.6},${ty} ` +
    `L${tx + w * 0.6},${ty} C${tx + w * 0.9 + lean * 0.2},${y - h * 0.3} ${x + w * 1.0},${y - h * 0.18} ${x + w * 1.1},${y} Z`;
  const roots = Array.from({ length: 4 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const ex = x + side * w * (1.8 + r() * 1.4);
    return <path key={i} d={`M${x + side * w * 0.3},${y - w * 1.2} Q${x + side * w * 1.2},${y - w * 0.4} ${ex},${y + (r() - 0.3) * 5} L${x + side * w * 0.5},${y + 2} Z`} fill={P.bark} />;
  });
  const cx = tx;
  const cy = y - h * 0.72;
  const rx = h * (0.34 + r() * 0.1);
  const ry = h * 0.24;
  const clumps = Array.from({ length: 9 }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    return { x: cx + Math.cos(a) * rx * d * 0.8, y: cy + Math.sin(a) * ry * d * 0.8, r: h * (0.11 + r() * 0.08) };
  }).sort((a, b) => a.y - b.y);
  return (
    <g>
      <ellipse cx={cx + 6} cy={y + 4} rx={rx * 0.85} ry={rx * 0.28} fill="#000" opacity={0.2} />
      {roots}
      <path d={trunk} fill={P.bark} />
      <path d={`M${x - w * 0.3},${y - 6} C${x - w * 0.2},${y - h * 0.2} ${tx - w * 0.3},${y - h * 0.32} ${tx - w * 0.15},${ty + 6}`} stroke={P.barkLight} strokeWidth={w * 0.4} fill="none" />
      <ellipse cx={x - w * 0.4} cy={y - w * 0.9} rx={w * 1.6} ry={w * 0.6} fill={P.moss} />
      {clumps.map((c, i) => (
        <ellipse key={`u${i}`} cx={c.x + 2} cy={c.y + c.r * 0.3} rx={c.r} ry={c.r * 0.8} fill={P.leafUnder} />
      ))}
      {clumps.map((c, i) => (
        <ellipse key={`m${i}`} cx={c.x} cy={c.y} rx={c.r} ry={c.r * 0.78} fill={i % 3 ? P.leaf : P.leafMid} />
      ))}
      {clumps.map((c, i) => (
        <ellipse key={`t${i}`} cx={c.x - c.r * 0.25} cy={c.y - c.r * 0.3} rx={c.r * 0.55} ry={c.r * 0.38} fill={P.leafLight} />
      ))}
      {clumps.map((c, i) => (
        <circle key={`d${i}`} cx={c.x - c.r * 0.35} cy={c.y - c.r * 0.45} r={c.r * 0.12} fill={P.leafDot} />
      ))}
      {hangingMoss(r, cx, cy + ry * 0.75, rx * 1.3, 6, P)}
    </g>
  );
}

function Cedar({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const { x, y } = at(o.x, o.y);
  const h = o.size;
  const w = h * 0.06;
  const trunk = `M${x - w},${y} Q${x - w * 2},${y + 2} ${x - w * 2.6},${y + 5} L${x + w * 2.6},${y + 5} Q${x + w * 2},${y + 2} ${x + w},${y} L${x + w * 0.55},${y - h * 0.86} L${x - w * 0.55},${y - h * 0.86} Z`;
  const pads = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const side = i % 2 ? 1 : -1;
    const cy = y - h * (0.38 + t * 0.58);
    const rw = h * (0.15 - t * 0.08) * (0.85 + r() * 0.35);
    const cx = x + side * rw * (0.35 + r() * 0.3);
    pads.push(
      <g key={i}>
        <path d={`M${cx - rw},${cy} Q${cx},${cy - rw * 0.55} ${cx + rw},${cy} Q${cx + rw * 0.6},${cy + rw * 0.45} ${cx},${cy + rw * 0.35} Q${cx - rw * 0.6},${cy + rw * 0.45} ${cx - rw},${cy} Z`} fill={P.cedarUnder} />
        <ellipse cx={cx} cy={cy - rw * 0.08} rx={rw * 0.92} ry={rw * 0.36} fill={P.cedar} />
        <ellipse cx={cx - rw * 0.25} cy={cy - rw * 0.18} rx={rw * 0.5} ry={rw * 0.18} fill={P.cedarLight} />
      </g>,
    );
  }
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={w * 5} ry={w * 1.6} fill="#000" opacity={0.2} />
      <path d={trunk} fill={P.bark} />
      <ellipse cx={x - w * 0.8} cy={y - 2} rx={w * 2} ry={w * 0.8} fill={P.moss} />
      {pads}
    </g>
  );
}

function isoBox(x: number, y: number, hw: number, height: number, top: string, left: string, right: string, key?: string | number) {
  const hh = hw / 2;
  return (
    <g key={key}>
      <path d={`M${x - hw},${y - hh} L${x},${y} L${x},${y - height} L${x - hw},${y - hh - height} Z`} fill={left} />
      <path d={`M${x + hw},${y - hh} L${x},${y} L${x},${y - height} L${x + hw},${y - hh - height} Z`} fill={right} />
      <path d={`M${x},${y - height} L${x + hw},${y - hh - height} L${x},${y - hw - height} L${x - hw},${y - hh - height} Z`} fill={top} />
    </g>
  );
}

function Lantern({ o, P }: { o: Thing; P: Palette }) {
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  const L = P.stone;
  const D = P.stoneDark;
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx={16 * s} ry={6 * s} fill="#000" opacity={0.2} />
      {isoBox(x, y, 13 * s, 6 * s, L, D, P.rockDark)}
      <rect x={x - 4 * s} y={y - 30 * s} width={8 * s} height={24 * s} fill={D} />
      <rect x={x - 4 * s} y={y - 30 * s} width={4 * s} height={24 * s} fill={L} />
      {isoBox(x, y - 30 * s, 10 * s, 3 * s, L, D, P.rockDark)}
      <rect x={x - 8 * s} y={y - 46 * s} width={16 * s} height={13 * s} fill={D} />
      <rect x={x - 5 * s} y={y - 43 * s} width={10 * s} height={8 * s} fill={P.night ? '#ffcf7a' : '#e8e1cc'} />
      {P.night && <circle cx={x} cy={y - 39 * s} r={26 * s} fill="url(#lantern-glow)" />}
      <path d={`M${x - 17 * s},${y - 46 * s} Q${x},${y - 52 * s} ${x + 17 * s},${y - 46 * s} L${x + 8 * s},${y - 56 * s} L${x - 8 * s},${y - 56 * s} Z`} fill={L} />
      <ellipse cx={x - 2 * s} cy={y - 55 * s} rx={9 * s} ry={3 * s} fill={P.moss} />
      <circle cx={x} cy={y - 59 * s} r={3.5 * s} fill={L} />
    </g>
  );
}

function Stack({ o, P }: { o: Thing; P: Palette }) {
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  return (
    <g>
      {isoBox(x, y, 12 * s, 14 * s, P.rock, P.rockDark, P.stoneDark)}
      <ellipse cx={x - 3 * s} cy={y - 19 * s} rx={8 * s} ry={3 * s} fill={P.moss} />
      <circle cx={x} cy={y - 27 * s} r={10 * s} fill={P.rock} />
      <ellipse cx={x + 1 * s} cy={y - 34 * s} rx={7 * s} ry={3 * s} fill={P.moss} />
      <path d={`M${x - 13 * s},${y - 38 * s} L${x + 13 * s},${y - 38 * s} L${x + 5 * s},${y - 45 * s} L${x - 5 * s},${y - 45 * s} Z`} fill={P.rockDark} />
      <circle cx={x} cy={y - 50 * s} r={5 * s} fill={P.rock} />
    </g>
  );
}

function Boulder({ o, P }: { o: Thing; P: Palette }) {
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  return (
    <g>
      <path d={`M${x - 24 * s},${y} Q${x - 26 * s},${y - 18 * s} ${x - 6 * s},${y - 24 * s} Q${x + 16 * s},${y - 26 * s} ${x + 24 * s},${y - 8 * s} Q${x + 22 * s},${y + 3 * s} ${x},${y + 3 * s} Z`} fill={P.rockDark} />
      <path d={`M${x - 22 * s},${y - 8 * s} Q${x - 20 * s},${y - 22 * s} ${x - 4 * s},${y - 24 * s} Q${x + 14 * s},${y - 25 * s} ${x + 20 * s},${y - 12 * s} Q${x},${y - 6 * s} ${x - 22 * s},${y - 8 * s} Z`} fill={P.moss} />
    </g>
  );
}

function Fern({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => {
        const a = -Math.PI / 2 + (i / 5 - 0.5) * 2.4;
        const len = (13 + r() * 8) * s;
        const ex = x + Math.cos(a) * len;
        const ey = y + Math.sin(a) * len * 0.8;
        return <path key={i} d={`M${x},${y} Q${(x + ex) / 2},${ey - 6 * s} ${ex},${ey}`} stroke={i % 2 ? P.fern : P.fernLight} strokeWidth={4 * s} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
}

/* ── the countryside ────────────────────────────────────────────── */

/** A patch of wildflowers: daisies, buttercups, clover and a little blue, on short stems. */
function Flowers({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  const day = ['#ffffff', '#f6d33c', '#e889b5', '#9b8de0', '#ffffff', '#f2a03d'];
  const night = ['#c9ccd6', '#b9a24a', '#a46a88', '#7468a8', '#c9ccd6', '#b07a3a'];
  const hues = P.night ? night : day;
  const tint = hues[Math.floor(r() * hues.length)];
  return (
    <g>
      {Array.from({ length: 7 + Math.floor(r() * 5) }, (_, i) => {
        const fx = x + (r() - 0.5) * 30 * s;
        const fy = y + (r() - 0.5) * 12 * s;
        const h = (4 + r() * 5) * s;
        const c = r() < 0.7 ? tint : hues[Math.floor(r() * hues.length)];
        return (
          <g key={i}>
            <line x1={fx} y1={fy} x2={fx} y2={fy - h} stroke={P.fern} strokeWidth={1.2} />
            <circle cx={fx} cy={fy - h} r={1.9 * s} fill={c} />
            <circle cx={fx} cy={fy - h} r={0.7 * s} fill={P.night ? '#8a7a3a' : '#e3b02a'} />
          </g>
        );
      })}
    </g>
  );
}

/** A round hay bale on its side, with the swirl on its face. */
function Hay({ o, P }: { o: Thing; P: Palette }) {
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  const side = P.night ? '#8a7440' : '#d8b65e';
  const face = P.night ? '#a08850' : '#e9cd7c';
  const line = P.night ? '#6a5830' : '#b8944a';
  const R = 10 * s;
  const L = 12 * s;
  return (
    <g>
      <ellipse cx={x + L * 0.4} cy={y + 2} rx={R + L * 0.6} ry={R * 0.45} fill="#000" opacity={0.18} />
      {/* the round body, running back to the right */}
      <path d={`M${x},${y - 2 * R} L${x + L},${y - 2 * R - L * 0.5} A${R * 0.55},${R} 0 0 1 ${x + L},${y - L * 0.5} L${x},${y} Z`} fill={side} />
      <path d={`M${x + 2},${y - R * 1.4} L${x + L},${y - R * 1.4 - L * 0.5} M${x + 2},${y - R * 0.7} L${x + L},${y - R * 0.7 - L * 0.5}`} stroke={line} strokeWidth={1} />
      {/* the face toward us */}
      <ellipse cx={x} cy={y - R} rx={R * 0.55} ry={R} fill={face} />
      <path d={`M${x},${y - R} m-1,0 a1.5,2.5 0 1 1 2,0 a3,5 0 1 1 -4,-1 a4.5,7.5 0 1 1 6,1`} fill="none" stroke={line} strokeWidth={0.9} />
    </g>
  );
}

/** A short split-rail fence, running along one of the board's two axes. */
function Fence({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  const wood = P.night ? '#4a3a2c' : '#8a6a48';
  const post = P.night ? '#3a2d22' : '#6e5238';
  const dir = r() < 0.5 ? 1 : -1;
  const n = 3 + Math.floor(r() * 3);
  const step = 13 * s;
  const pt = (k: number) => ({ x: x + (k - n / 2) * step, y: y + (k - n / 2) * step * 0.5 * dir });
  const a = pt(0);
  const b = pt(n);
  return (
    <g>
      {[7, 12].map((h) => (
        <line key={h} x1={a.x} y1={a.y - h * s} x2={b.x} y2={b.y - h * s} stroke={wood} strokeWidth={1.8 * s} />
      ))}
      {Array.from({ length: n + 1 }, (_, k) => {
        const q = pt(k);
        return <rect key={k} x={q.x - 1.2 * s} y={q.y - 15 * s} width={2.4 * s} height={15 * s} fill={post} />;
      })}
    </g>
  );
}

/** A few sheep grazing together. */
function Flock({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const s = o.size;
  const { x, y } = at(o.x, o.y);
  const wool = P.night ? '#b8b8b0' : '#f4f1e6';
  const woolShade = P.night ? '#909088' : '#d9d4c4';
  const face = '#2b2725';
  const n = 2 + Math.floor(r() * 3);
  const sheep = Array.from({ length: n }, () => ({ dx: (r() - 0.5) * 46 * s, dy: (r() - 0.5) * 18 * s, f: r() < 0.5 ? 1 : -1, down: r() < 0.6 }));
  sheep.sort((a, b) => a.dy - b.dy);
  return (
    <g>
      {sheep.map((q, i) => {
        const sx = x + q.dx;
        const sy = y + q.dy;
        const f = q.f;
        return (
          <g key={i}>
            <ellipse cx={sx} cy={sy + 1} rx={9 * s} ry={2.5 * s} fill="#000" opacity={0.18} />
            {[-4, 3].map((lx) => (
              <rect key={lx} x={sx + lx * s * f - 0.8} y={sy - 4 * s} width={1.6 * s} height={4.5 * s} fill={face} />
            ))}
            {/* a fleece of overlapping puffs */}
            <ellipse cx={sx} cy={sy - 7 * s} rx={8 * s} ry={5 * s} fill={woolShade} />
            <circle cx={sx - 4 * s} cy={sy - 9 * s} r={3.6 * s} fill={wool} />
            <circle cx={sx + 1 * s} cy={sy - 10.5 * s} r={3.8 * s} fill={wool} />
            <circle cx={sx + 4.5 * s} cy={sy - 8.5 * s} r={3.2 * s} fill={wool} />
            {/* the head: down to graze, or up and looking about */}
            <ellipse
              cx={sx + 8.5 * s * f}
              cy={q.down ? sy - 3.5 * s : sy - 9.5 * s}
              rx={2.6 * s}
              ry={3.3 * s}
              transform={`rotate(${(q.down ? 35 : -15) * f} ${sx + 8.5 * s * f} ${q.down ? sy - 3.5 * s : sy - 9.5 * s})`}
              fill={face}
            />
          </g>
        );
      })}
    </g>
  );
}

/** A little red barn with a gambrel-ish roof, white trim and a cross-braced door. */
function Barn({ o, P }: { o: Thing; P: Palette }) {
  const { x, y } = at(o.x, o.y);
  const h = o.size;
  const hw = 22;
  const red = P.night ? '#5e2620' : '#a83a2c';
  const redDark = P.night ? '#4a1d18' : '#862c22';
  const roof = P.night ? '#3a3a3e' : '#5d5f66';
  const roofDark = P.night ? '#2c2c30' : '#47494f';
  const trim = P.night ? '#b8b8b0' : '#f2efe6';
  const rise = 18;
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 3} rx={hw * 1.4} ry={hw * 0.55} fill="#000" opacity={0.2} />
      {/* walls: the gable end faces left, the long side right */}
      <path d={`M${x - hw},${y - hw / 2} L${x},${y} L${x},${y - h} L${x - hw / 2},${y - h - hw / 4 - rise} L${x - hw},${y - hw / 2 - h} Z`} fill={red} />
      <path d={`M${x},${y} L${x + hw},${y - hw / 2} L${x + hw},${y - hw / 2 - h} L${x},${y - h} Z`} fill={redDark} />
      {/* the roof over the long side */}
      <path d={`M${x},${y - h} L${x + hw},${y - hw / 2 - h} L${x + hw / 2},${y - h - hw * 0.75 - rise} L${x - hw / 2},${y - h - hw / 4 - rise} Z`} fill={roof} />
      <path d={`M${x - hw / 2},${y - h - hw / 4 - rise} L${x + hw / 2},${y - h - hw * 0.75 - rise}`} stroke={roofDark} strokeWidth={2} />
      {/* trim along the gable and a cross-braced door */}
      <path d={`M${x - hw},${y - hw / 2 - h} L${x - hw / 2},${y - h - hw / 4 - rise} L${x},${y - h}`} fill="none" stroke={trim} strokeWidth={1.5} />
      <path d={`M${x - hw * 0.72},${y - hw * 0.36} L${x - hw * 0.28},${y - hw * 0.14} L${x - hw * 0.28},${y - hw * 0.14 - h * 0.6} L${x - hw * 0.72},${y - hw * 0.36 - h * 0.6} Z`} fill={redDark} stroke={trim} strokeWidth={1.2} />
      <path d={`M${x - hw * 0.72},${y - hw * 0.36} L${x - hw * 0.28},${y - hw * 0.14 - h * 0.6} M${x - hw * 0.28},${y - hw * 0.14} L${x - hw * 0.72},${y - hw * 0.36 - h * 0.6}`} stroke={trim} strokeWidth={1} />
      {/* the hayloft window */}
      <rect x={x - hw / 2 - 2.5} y={y - h - hw / 4 - 4} width={5} height={5} fill={P.night ? '#ffd88a' : '#3e3430'} stroke={trim} strokeWidth={0.8} />
    </g>
  );
}

/** A small downtown building: a box with rows of windows, some lit at night. */
function Building({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const { x, y } = at(o.x, o.y);
  const h = o.size;
  const hw = 18 + r() * 8;
  const body = P.building[Math.floor(r() * P.building.length)];
  const windows = [];
  for (let fy = 10; fy < h - 8; fy += 11) {
    for (let k = 0; k < 3; k++) {
      const lit = P.night && r() < 0.45;
      // left face, then right face
      const lx = x - hw + 4 + k * (hw / 3);
      const ly = y - hw / 2 + (k * (hw / 3)) / 2 - fy + 2;
      windows.push(<rect key={`l${fy}${k}`} x={lx} y={ly - 5} width={3.5} height={5} fill={lit ? P.windowLit : P.window} />);
      const rx = x + 4 + k * (hw / 3);
      const ry = y - (k * (hw / 3)) / 2 - fy - 2;
      windows.push(<rect key={`r${fy}${k}`} x={rx} y={ry - 5} width={3.5} height={5} fill={P.night && r() < 0.45 ? P.windowLit : P.window} opacity={0.85} />);
    }
  }
  return (
    <g>
      {isoBox(x, y, hw, h, body, body, body)}
      {/* shade the two faces */}
      <path d={`M${x + hw},${y - hw / 2} L${x},${y} L${x},${y - h} L${x + hw},${y - hw / 2 - h} Z`} fill="#000" opacity={0.18} />
      <path d={`M${x},${y - h} L${x + hw},${y - hw / 2 - h} L${x},${y - hw - h} L${x - hw},${y - hw / 2 - h} Z`} fill="#fff" opacity={0.15} />
      {windows}
    </g>
  );
}

/** The CN Tower: a tapering shaft, the pod, a smaller pod above, and the antenna. */
function Tower({ o, P }: { o: Thing; P: Palette }) {
  const { x, y } = at(o.x, o.y);
  const h = o.size;
  const shaft = P.night ? '#8d9196' : '#d9dbdc';
  const shade = P.night ? '#6d7176' : '#b9bcbf';
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx={22} ry={8} fill="#000" opacity={0.2} />
      <path d={`M${x - 14},${y} L${x - 3},${y - h * 0.68} L${x + 3},${y - h * 0.68} L${x + 14},${y} Z`} fill={shaft} />
      <path d={`M${x},${y} L${x + 14},${y} L${x + 3},${y - h * 0.68} L${x},${y - h * 0.68} Z`} fill={shade} />
      <ellipse cx={x} cy={y - h * 0.66} rx={15} ry={6} fill={shade} />
      <rect x={x - 14} y={y - h * 0.7} width={28} height={9} rx={4} fill={shaft} />
      <rect x={x - 14} y={y - h * 0.68} width={28} height={2} fill={P.night ? '#ffd88a' : '#5a6a78'} />
      <rect x={x - 2.5} y={y - h * 0.86} width={5} height={h * 0.16} fill={shaft} />
      <rect x={x - 5} y={y - h * 0.86} width={10} height={5} rx={2} fill={shade} />
      <line x1={x} y1={y - h * 0.86} x2={x} y2={y - h} stroke={shade} strokeWidth={2} />
      {P.night && <circle cx={x} cy={y - h} r={2.5} fill="#ff4a3a" />}
    </g>
  );
}

/**
 * A home. Mason's is a small red-brick low-rise with balconies and a rooftop
 * garden; Jane's is a taller building in pale stone with a green trim and a
 * water tower on its roof. Both have warm, lit windows at night.
 */
function Home({ o, P }: { o: Thing; P: Palette }) {
  const r = rng(o.seed);
  const { x, y } = at(o.x, o.y);
  const h = o.size;
  const jane = o.who === 'jane';
  const hw = jane ? 30 : 22;
  const face = jane ? (P.night ? '#8d8574' : '#e8dcc2') : P.night ? '#5a3428' : '#a5543c';
  const trim = jane ? '#3f7a5a' : P.night ? '#3a2018' : '#7a3826';
  const lit = P.night ? '#ffd88a' : '#5a6a78';
  const floors = Math.floor((h - 12) / 12);
  const windows = [];
  for (let f = 0; f < floors; f++) {
    const fy = 10 + f * 12;
    for (let k = 0; k < 3; k++) {
      const on = !P.night || r() < 0.7;
      const lx = x - hw + 5 + k * (hw / 3);
      const ly = y - hw / 2 + (k * (hw / 3)) / 2 - fy;
      windows.push(<rect key={`l${f}${k}`} x={lx} y={ly - 6} width={4} height={6} fill={on ? lit : P.window} />);
      const rx = x + 5 + k * (hw / 3);
      const ry = y - (k * (hw / 3)) / 2 - fy - 3;
      windows.push(<rect key={`r${f}${k}`} x={rx} y={ry - 6} width={4} height={6} fill={!P.night || r() < 0.7 ? lit : P.window} opacity={0.9} />);
      if (!jane) {
        // a little balcony rail under each right-hand window
        windows.push(<line key={`b${f}${k}`} x1={rx - 1} y1={ry + 1} x2={rx + 5} y2={ry - 2} stroke={trim} strokeWidth={1.5} />);
      }
    }
  }
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 3} rx={hw * 1.3} ry={hw * 0.5} fill="#000" opacity={0.2} />
      {isoBox(x, y, hw, h, face, face, face)}
      <path d={`M${x + hw},${y - hw / 2} L${x},${y} L${x},${y - h} L${x + hw},${y - hw / 2 - h} Z`} fill="#000" opacity={0.16} />
      <path d={`M${x},${y - h} L${x + hw},${y - hw / 2 - h} L${x},${y - hw - h} L${x - hw},${y - hw / 2 - h} Z`} fill="#fff" opacity={0.14} />
      {/* a band of trim around the top */}
      <path d={`M${x - hw},${y - hw / 2 - h + 5} L${x},${y - h + 5} L${x + hw},${y - hw / 2 - h + 5}`} fill="none" stroke={trim} strokeWidth={3} />
      {windows}
      {/* the front door, at ground level on the left face */}
      <rect x={x - hw / 2 - 3} y={y - hw / 4 - 10} width={6} height={9} fill={trim} />
      {jane ? (
        // a water tower on the roof
        <g>
          <line x1={x - 4} y1={y - hw / 2 - h} x2={x - 4} y2={y - hw / 2 - h - 12} stroke="#4a3a2a" strokeWidth={1.5} />
          <line x1={x + 4} y1={y - hw / 2 - h} x2={x + 4} y2={y - hw / 2 - h - 12} stroke="#4a3a2a" strokeWidth={1.5} />
          <rect x={x - 6} y={y - hw / 2 - h - 24} width={12} height={13} rx={2} fill="#8a6a44" />
          <path d={`M${x - 7},${y - hw / 2 - h - 24} L${x},${y - hw / 2 - h - 30} L${x + 7},${y - hw / 2 - h - 24} Z`} fill="#5a4a36" />
        </g>
      ) : (
        // a rooftop garden: a few small green clumps
        <g>
          <ellipse cx={x - 6} cy={y - hw / 2 - h - 2} rx={6} ry={3} fill={P.leafLight} />
          <ellipse cx={x + 5} cy={y - hw / 2 - h + 1} rx={5} ry={2.5} fill={P.leaf} />
          <ellipse cx={x} cy={y - hw - h + 3} rx={4} ry={2} fill={P.leafMid} />
        </g>
      )}
    </g>
  );
}

/* ── landmarks: simple, recognisable shapes ─────────────────────── */

/** Trinity-St. Paul's: a brownstone church with a long gabled nave and a square bell tower. */
function TrinityStPauls({ x, y, P }: { x: number; y: number; P: Palette }) {
  const stone = P.night ? '#6a4a3a' : '#a8705a';
  const stoneDark = P.night ? '#553a2e' : '#8a5a48';
  const roof = P.night ? '#3a3a3e' : '#5d5f66';
  const win = P.night ? '#ffcf7a' : '#3e4652';
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 3} rx={44} ry={14} fill="#000" opacity={0.2} />
      {/* the nave: a long box with a pitched roof */}
      {isoBox(x + 8, y, 26, 26, stone, stone, stoneDark)}
      <path d={`M${x + 8 - 26},${y - 13 - 26} L${x + 8},${y - 26} L${x + 8},${y - 26 - 16} L${x + 8 - 26},${y - 13 - 26 - 16} Z`} fill={roof} />
      <path d={`M${x + 8},${y - 26} L${x + 8 + 26},${y - 13 - 26} L${x + 8 + 26},${y - 13 - 26 - 16} L${x + 8},${y - 26 - 16} Z`} fill={stoneDark} opacity={0.9} />
      {/* round-arched windows */}
      {Array.from({ length: 3 }, (_, i) => (
        <path key={i} d={`M${x - 12 + i * 7},${y - 8 + i * 3.5} l0,-9 a2,2 0 0 1 4,0 l0,9 Z`} fill={win} />
      ))}
      {/* the bell tower with its pyramid cap */}
      {isoBox(x - 18, y - 2, 10, 64, stone, stone, stoneDark)}
      <path d={`M${x - 28},${y - 2 - 5 - 64} L${x - 18},${y - 2 - 64 - 26} L${x - 8},${y - 2 - 5 - 64} L${x - 18},${y - 2 - 64} Z`} fill={roof} />
      <path d={`M${x - 20.5},${y - 2 - 40} l0,-10 a2.5,2.5 0 0 1 5,0 l0,10 Z`} fill={win} />
    </g>
  );
}

/** The SkyDome: a low round wall under a white dome of curved roof panels. */
function SkyDome({ x, y, P }: { x: number; y: number; P: Palette }) {
  const wall = P.night ? '#7d8288' : '#cfd3d6';
  const wallDark = P.night ? '#62676d' : '#aeb3b7';
  const roof = P.night ? '#b8bec4' : '#f2f3f4';
  const rx = 58;
  const ry = 26;
  const h = 18;
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 4} rx={rx + 6} ry={ry + 4} fill="#000" opacity={0.2} />
      <path d={`M${x - rx},${y} A${rx},${ry} 0 0 0 ${x + rx},${y} L${x + rx},${y - h} A${rx},${ry} 0 0 1 ${x - rx},${y - h} Z`} fill={wall} />
      <path d={`M${x},${y + ry} A${rx},${ry} 0 0 0 ${x + rx},${y} L${x + rx},${y - h} A${rx},${ry} 0 0 1 ${x},${y - h + ry} Z`} fill={wallDark} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI * (0.06 + (i / 9) * 0.88);
        const lx = x - Math.cos(a) * rx;
        const ly = y + Math.sin(a) * ry;
        return <rect key={i} x={lx - 2} y={ly - h + 4} width={4} height={6} fill={P.night ? '#ffd88a' : '#7c8790'} opacity={0.8} />;
      })}
      {/* the dome: a flattened half-ellipse with the seams of its roof panels */}
      <path d={`M${x - rx},${y - h} A${rx},${ry * 1.9} 0 0 1 ${x + rx},${y - h} A${rx},${ry} 0 0 1 ${x - rx},${y - h} Z`} fill={roof} />
      {[-0.55, -0.15, 0.25, 0.6].map((f, i) => (
        <path
          key={i}
          d={`M${x + f * rx},${y - h + Math.sqrt(1 - f * f) * ry} Q${x + f * rx * 0.7},${y - h - ry * 1.5} ${x + f * rx * 0.2},${y - h - ry * 1.85}`}
          fill="none"
          stroke={P.night ? '#8d949a' : '#c6ccd1'}
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
}

function LandmarkArt({ o, P }: { o: Thing; P: Palette }) {
  const { x, y } = at(o.x, o.y);
  if (o.which === 'dome') return <SkyDome x={x} y={y} P={P} />;
  return <TrinityStPauls x={x} y={y} P={P} />;
}

function ThingArt({ o, P }: { o: Thing; P: Palette }) {
  switch (o.kind) {
    case 'broad':
      return <Broad o={o} P={P} />;
    case 'cedar':
      return <Cedar o={o} P={P} />;
    case 'lantern':
      return <Lantern o={o} P={P} />;
    case 'stack':
      return <Stack o={o} P={P} />;
    case 'boulder':
      return <Boulder o={o} P={P} />;
    case 'fern':
      return <Fern o={o} P={P} />;
    case 'building':
      return <Building o={o} P={P} />;
    case 'tower':
      return <Tower o={o} P={P} />;
    case 'home':
      return <Home o={o} P={P} />;
    case 'landmark':
      return <LandmarkArt o={o} P={P} />;
    case 'flowers':
      return <Flowers o={o} P={P} />;
    case 'hay':
      return <Hay o={o} P={P} />;
    case 'fence':
      return <Fence o={o} P={P} />;
    case 'flock':
      return <Flock o={o} P={P} />;
    case 'barn':
      return <Barn o={o} P={P} />;
  }
}

export function DioramaArt({ world, P }: { world: World; P: Palette }) {
  return (
    <svg xmlns={XMLNS} viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
      <defs>
        <radialGradient id="lantern-glow">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity={0.45} />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Board world={world} P={P} />
      <Tracks world={world} P={P} />
      <Stations world={world} P={P} />
      {world.things
        .filter((o) => o.kind !== 'home' && o.kind !== 'landmark')
        .map((o, i) => (
          <ThingArt key={i} o={o} P={P} />
        ))}
    </svg>
  );
}

/** The homes and landmarks on their own, for the layer drawn above the trains. */
export function HomesArt({ world, P }: { world: World; P: Palette }) {
  return (
    <svg xmlns={XMLNS} viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
      {world.things
        .filter((o) => o.kind === 'home' || o.kind === 'landmark')
        .map((o, i) => (
          <ThingArt key={i} o={o} P={P} />
        ))}
    </svg>
  );
}
