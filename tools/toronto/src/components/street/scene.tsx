import { rng } from '../../lib/rng';
import { at, hourAt, type Day } from '../../lib/weatherDay';
import { RundownBuildings, RundownGlow, RundownStreet, Smog, boarded } from './rundown';

/*
 * The Weather tab's street: a stretch of Eglinton Avenue by Yonge, side on, looking south
 * at the shops on its south side (so the CN Tower is on the skyline behind them), that runs
 * through the day from midnight at the left to midnight at the right. Each slice of it
 * shows the sky and the weather of its moment: the light (night, dawn, day, dusk, from
 * the sun's height), the clouds, fog, wet or snowy or frosty pavement, lit windows and
 * streetlights after dark. It is drawn once, as SVG, and crunched into a small bitmap
 * like the TTC model; the falling rain and snow and Jane herself move over it.
 *
 * Jane's favourite shops are on it, wherever they really are: Goûter, Ambrosia and
 * Fiesta Farms. And it's plainly Toronto: the CN Tower on the skyline to the south, a
 * TTC stop at Eglinton, green and blue bins, a red post box, a Bike Share dock, and at
 * night a raccoon in a green bin.
 */

export const W = 2880;
export const H = 900;
/** Scene units per hour. */
export const HOUR = W / 24;
/** Where the buildings meet the pavement, where Jane's feet are, and the curb. */
export const GROUND = 700;
export const FEET = 772;
export const CURB = 806;
/** The top of a streetlight, above the shop signs. */
const LAMP = 456;
const STRIP = 20;

export const xOf = (minutes: number) => (minutes / 1440) * W;
export const minutesOf = (x: number) => (x / W) * 1440;

/* ── colour ───────────────────────────────────────────────────────── */

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const css = (c: RGB) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/** How much daylight there is, 0 (night) to 1 (full day), from the sun's height. */
export const lightOf = (alt: number) => clamp((alt + 7) / 15);

/** The sky's colour at the top and at the horizon, for the sun's height, cloud and rain. */
function skyColours(alt: number, cloud: number, precip: number): [RGB, RGB] {
  const NIGHT: [RGB, RGB] = [hex('#060a1a'), hex('#16204a')];
  const TWILIGHT: [RGB, RGB] = [hex('#26346c'), hex('#e0845a')];
  const GOLDEN: [RGB, RGB] = [hex('#4a6fb0'), hex('#f3b27a')];
  const DAY: [RGB, RGB] = [hex('#3f84d2'), hex('#a8d4f4')];
  const pick = (a: [RGB, RGB], b: [RGB, RGB], t: number): [RGB, RGB] => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  let c: [RGB, RGB];
  if (alt < -10) c = NIGHT;
  else if (alt < -2) c = pick(NIGHT, TWILIGHT, (alt + 10) / 8);
  else if (alt < 6) c = pick(TWILIGHT, GOLDEN, (alt + 2) / 8);
  else if (alt < 16) c = pick(GOLDEN, DAY, (alt - 6) / 10);
  else c = DAY;
  // Cloud greys the sky toward a flat grey as light as the hour; rain darkens it further.
  const L = lightOf(alt);
  const grey: [RGB, RGB] = [mix(hex('#15181f'), hex('#8a95a2'), L), mix(hex('#20242c'), hex('#b8bfc7'), L)];
  const g = clamp((cloud / 100) * 0.85 + Math.min(0.15, precip * 0.1));
  c = pick(c, grey, g);
  const dark = 1 - Math.min(0.35, precip * 0.12);
  return [c[0].map((v) => v * dark) as RGB, c[1].map((v) => v * dark) as RGB];
}

/* ── the buildings along the street ───────────────────────────────── */

const SHOPS = [
  'CAFÉ', 'BOOKS', 'BLACKBIRD', 'FLOWERS', 'KINTON RAMEN', 'PHARMACY', 'RECORDS', 'BUBBLE TEA', 'TAILOR', 'DELI', 'DEATH IN VENICE',
  'OPTICAL', 'SUSHI', 'PIZZA', 'CHEESE', 'TEA HOUSE', 'YARN', 'BIKES', 'NOODLES', 'FRAMING', 'DIM SUM', 'HARDWARE',
];
/** Real Toronto shops among them, kept clear of trees like her favourites. */
const REAL = new Set(['KINTON RAMEN', 'DEATH IN VENICE', 'BLACKBIRD']);
const FACADES = ['#8e4a3a', '#a35a44', '#7a5446', '#b8a58a', '#5e6b72', '#8a6f5a', '#9a4f3f', '#c2b195', '#6d4c41'];
const SIGNS = ['#1f3a5f', '#2f5d3a', '#7a1f2b', '#2b2b2b', '#5a3a7a', '#8a5a1f', '#1f5a5a'];
const AWNINGS: [string, string][] = [['#2f6b4a', '#e9e2d0'], ['#8a2a2a', '#e9e2d0'], ['#1f4a7a', '#e9e2d0'], ['#c08a2a', '#3a2a1a'], ['#5a2a5a', '#e9e2d0']];

export interface Building {
  x: number;
  w: number;
  h: number;
  facade: string;
  shop?: string;
  sign: string;
  awning?: [string, string];
  /** The low glass pavilion over Eglinton station's entrance. */
  station?: boolean;
  /** One of Jane's favourite shops, drawn in its own style. */
  fav?: 'gouter' | 'ambrosia' | 'fiesta' | 'burgershack';
  seed: number;
}

export interface Corner {
  x: number;
  w: number;
  street: string;
}

/** The street's layout, the same every day: blocks of shops, and three cross streets. */
export function layout(): { buildings: Building[]; corners: Corner[] } {
  const r = rng(4417);
  const corners: Corner[] = [
    { x: 760, w: 120, street: 'SOUDAN AVE' },
    { x: 1600, w: 150, street: 'EGLINTON AVE E' },
    { x: 2380, w: 120, street: 'ROEHAMPTON AVE' },
  ];
  const buildings: Building[] = [];
  let shop = 0;
  let x = -20;
  while (x < W + 20) {
    const corner = corners.find((c) => x >= c.x - 30 && x < c.x + c.w);
    if (corner) {
      x = corner.x + corner.w;
      continue;
    }
    const next = corners.find((c) => c.x > x);
    let w = 150 + Math.floor(r() * 110);
    if (next && x + w > next.x) w = next.x - x;
    if (w < 70) {
      x += w;
      continue;
    }
    // Eglinton station's entrance, on the corner just north of Eglinton.
    const station = x >= 1750 && x < 1900 && !buildings.some((b) => b.station);
    buildings.push({
      x,
      w,
      h: station ? 170 : 300 + Math.floor(r() * 200),
      facade: FACADES[Math.floor(r() * FACADES.length)],
      shop: station ? undefined : SHOPS[shop++ % SHOPS.length],
      sign: SIGNS[Math.floor(r() * SIGNS.length)],
      awning: r() < 0.55 ? AWNINGS[Math.floor(r() * AWNINGS.length)] : undefined,
      station,
      seed: Math.floor(r() * 1e9),
    });
    x += w;
  }
  // Jane's favourite shops, in place of whichever shops stand nearest these spots: Goûter
  // in the morning, Fiesta Farms (wide, low, with its produce out front) before noon, and
  // Ambrosia in the evening.
  const favour = (fav: NonNullable<Building['fav']>, near: number, minW: number, style: Partial<Building>) => {
    const b = buildings
      .filter((x) => !x.station && !x.fav && x.w >= minW)
      .sort((a, c) => Math.abs(a.x + a.w / 2 - near) - Math.abs(c.x + c.w / 2 - near))[0];
    if (b) Object.assign(b, { fav, ...style });
  };
  favour('gouter', 1060, 150, { shop: 'Goûter', facade: '#ece0cf', sign: '#4a2e2a', awning: ['#e3a0b0', '#f7efe6'], h: 330 });
  favour('fiesta', 1380, 190, { shop: 'FIESTA FARMS', facade: '#d9cdb5', sign: '#c0302a', awning: undefined, h: 300 });
  favour('ambrosia', 2180, 150, { shop: 'AMBROSIA', facade: '#6d5a48', sign: '#2f6b3a', awning: ['#2f6b3a', '#e9e2d0'] });
  // The Burger Shack (Eglinton and Oriole Parkway since 1981): the one-storey corner
  // building just past the last cross street, so in the evening, lit up like a diner.
  const last = corners[corners.length - 1];
  const shack = buildings.find((b) => b.x === last.x + last.w && !b.fav && !b.station);
  if (shack) Object.assign(shack, { fav: 'burgershack', shop: 'THE BURGER SHACK', h: 250, awning: undefined, facade: '#b0643c' });
  return { buildings, corners };
}

/* ── Toronto ─────────────────────────────────────────────────────── */

/** The bins, post box, TTC stop and Bike Share dock along the back of the pavement. */
const BINS = [540, 1290, 2560];
const POSTBOX = 990;
const TTC_STOP = 1915;
const BIKES = 2700;
export const CN_TOWER = 1180;

/** The downtown skyline far off to the south, with the CN Tower, behind the street. */
function Skyline() {
  const r = rng(1793);
  const towers = Array.from({ length: 34 }, (_, i) => ({ x: i * 86 + r() * 40, w: 40 + r() * 46, h: 120 + r() * 170 }));
  const top = 96;
  return (
    <g opacity={0.72}>
      {towers.map((t, i) => (
        <rect key={i} x={t.x} y={GROUND - 110 - t.h} width={t.w} height={t.h + 110} fill={i % 3 ? '#7c8b9a' : '#6f7e8e'} />
      ))}
      {/* the CN Tower: its tapering legs, the pod, the sky pod and the mast */}
      <path d={`M${CN_TOWER - 16},${GROUND - 110} L${CN_TOWER - 5},${top + 250} L${CN_TOWER + 5},${top + 250} L${CN_TOWER + 16},${GROUND - 110} Z`} fill="#7a8796" />
      <rect x={CN_TOWER - 4} y={top + 120} width={8} height={140} fill="#7a8796" />
      <ellipse cx={CN_TOWER} cy={top + 250} rx={26} ry={9} fill="#6a7787" />
      <rect x={CN_TOWER - 22} y={top + 234} width={44} height={14} rx={6} fill="#7a8796" />
      <ellipse cx={CN_TOWER} cy={top + 132} rx={9} ry={5} fill="#6a7787" />
      <rect x={CN_TOWER - 1.5} y={top} width={3} height={130} fill="#8794a3" />
    </g>
  );
}

function Bins({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y={GROUND - 22} width={24} height={36} rx={3} fill="#2e7d32" />
      <rect x={x - 2} y={GROUND - 26} width={28} height={6} rx={2} fill="#245f27" />
      <rect x={x + 28} y={GROUND - 22} width={24} height={36} rx={3} fill="#1f5fa8" />
      <rect x={x + 26} y={GROUND - 26} width={28} height={6} rx={2} fill="#184a84" />
      <circle cx={x + 5} cy={GROUND + 15} r={3} fill="#222" />
      <circle cx={x + 33} cy={GROUND + 15} r={3} fill="#222" />
    </g>
  );
}

/** A raccoon in a green bin's lid, out at night: grey, a black mask, a ringed tail. */
function Raccoon({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x + 4},${GROUND - 26} Q${x - 10},${GROUND - 34} ${x - 14},${GROUND - 20}`} stroke="#6a6a6a" strokeWidth={7} fill="none" strokeLinecap="round" />
      {[-12, -7].map((dx) => (
        <circle key={dx} cx={x + dx} cy={GROUND - 26 + (dx === -12 ? 4 : 0)} r={3.4} fill="#2a2a2a" />
      ))}
      <ellipse cx={x + 12} cy={GROUND - 32} rx={13} ry={9} fill="#7a7a7a" />
      <circle cx={x + 24} cy={GROUND - 38} r={8} fill="#8a8a8a" />
      <path d={`M${x + 18},${GROUND - 46} l2,-6 l4,5 Z M${x + 26},${GROUND - 46} l3,-6 l3,6 Z`} fill="#6a6a6a" />
      <rect x={x + 19} y={GROUND - 41} width={13} height={4} rx={2} fill="#1b1b1b" />
      <circle cx={x + 28} cy={GROUND - 39} r={1.3} fill="#f4e6a0" />
      <circle cx={x + 33} cy={GROUND - 36} r={1.6} fill="#1b1b1b" />
      <rect x={x + 22} y={GROUND - 26} width={4} height={6} fill="#5a5a5a" />
    </g>
  );
}

function PostBox({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y={GROUND - 30} width={30} height={46} rx={3} fill="#c8102e" />
      <path d={`M${x},${GROUND - 28} Q${x + 15},${GROUND - 46} ${x + 30},${GROUND - 28} Z`} fill="#c8102e" />
      <rect x={x + 7} y={GROUND - 22} width={16} height={3} fill="#5a0a14" />
      <rect x={x + 5} y={GROUND - 4} width={20} height={9} fill="#f4f4f4" opacity={0.9} />
    </g>
  );
}

/** A TTC stop: a red-and-white sign on a pole. */
function TtcStop({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 2.5} y={GROUND - 170} width={5} height={186} fill="#6a6e74" />
      <rect x={x - 22} y={GROUND - 176} width={44} height={56} rx={3} fill="#f4f4f4" stroke="#da251d" strokeWidth={3} />
      <rect x={x - 22} y={GROUND - 176} width={44} height={18} fill="#da251d" />
    </g>
  );
}

/** A Bike Share dock with three green bikes in it. */
function BikeDock({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 6} y={GROUND - 40} width={8} height={56} fill="#3a3f46" />
      <rect x={x - 10} y={GROUND - 52} width={16} height={14} rx={2} fill="#6aa548" />
      {[0, 1, 2].map((i) => {
        const bx = x + 14 + i * 50;
        return (
          <g key={i}>
            <rect x={bx - 4} y={GROUND + 6} width={6} height={10} fill="#3a3f46" />
            <circle cx={bx + 6} cy={GROUND + 2} r={12} fill="none" stroke="#222" strokeWidth={3} />
            <circle cx={bx + 40} cy={GROUND + 2} r={12} fill="none" stroke="#222" strokeWidth={3} />
            <path d={`M${bx + 6},${GROUND + 2} L${bx + 20},${GROUND - 14} L${bx + 34},${GROUND - 14} L${bx + 40},${GROUND + 2} M${bx + 20},${GROUND - 14} L${bx + 22},${GROUND + 2} L${bx + 34},${GROUND - 14}`} stroke="#6aa548" strokeWidth={4} fill="none" />
            <rect x={bx + 2} y={GROUND - 22} width={12} height={9} rx={2} fill="#6aa548" />
            <path d={`M${bx + 32},${GROUND - 14} l2,-8 l6,0`} stroke="#222" strokeWidth={3} fill="none" />
          </g>
        );
      })}
    </g>
  );
}

/** Goûter's café table and chairs, and Fiesta Farms' crates of produce, out on the pavement. */
function ShopFronts({ buildings }: { buildings: Building[] }) {
  return (
    <g>
      {buildings.map((b) => {
        if (b.fav === 'gouter') {
          const x = b.x + b.w / 2 - 30;
          return (
            <g key="g">
              <rect x={x - 4} y={GROUND - 16} width={6} height={32} fill="#3a2a22" />
              <rect x={x + 54} y={GROUND - 16} width={6} height={32} fill="#3a2a22" />
              <ellipse cx={x + 28} cy={GROUND - 4} rx={18} ry={4} fill="#3a2a22" />
              <rect x={x + 26} y={GROUND - 4} width={4} height={20} fill="#3a2a22" />
              <rect x={x + 22} y={GROUND - 12} width={8} height={7} rx={2} fill="#f4f1ea" />
            </g>
          );
        }
        if (b.fav === 'burgershack') {
          const x = b.x + b.w * 0.55;
          return (
            <g key="bs">
              <rect x={x} y={GROUND - 8} width={64} height={7} rx={2} fill="#8a5a32" />
              <rect x={x} y={GROUND - 22} width={64} height={6} rx={2} fill="#9a6a3a" />
              <rect x={x + 4} y={GROUND - 1} width={4} height={16} fill="#3a2a22" />
              <rect x={x + 56} y={GROUND - 1} width={4} height={16} fill="#3a2a22" />
            </g>
          );
        }
        if (b.fav === 'fiesta') {
          const produce = ['#c8302a', '#f0a030', '#6aa548', '#e8c62a', '#7a3a8a'];
          return (
            <g key="f">
              {[0, 1, 2, 3].map((k) => {
                const cx = b.x + 18 + k * ((b.w - 40) / 4);
                return (
                  <g key={k}>
                    <rect x={cx} y={GROUND - 6} width={(b.w - 40) / 4 - 8} height={22} fill="#a07a4a" />
                    <rect x={cx} y={GROUND - 6} width={(b.w - 40) / 4 - 8} height={3} fill="#7a5a32" />
                    {Array.from({ length: 6 }, (_, j) => (
                      <circle key={j} cx={cx + 6 + j * (((b.w - 40) / 4 - 20) / 5)} cy={GROUND - 9} r={5} fill={produce[(k + j) % produce.length]} />
                    ))}
                  </g>
                );
              })}
            </g>
          );
        }
        return null;
      })}
    </g>
  );
}

/* ── the drawing ─────────────────────────────────────────────────── */

/** `rundown`: the street gone to seed (rundown.tsx), for Campfire's Weather tab. */
export function StreetArt({ day, month, rundown = false }: { day: Day; month: number; rundown?: boolean }) {
  const { buildings, corners } = layout();
  const closed = rundown ? boarded(buildings) : new Set<number>();
  const r = rng(99);
  const strips = Array.from({ length: W / STRIP }, (_, i) => {
    const x = i * STRIP;
    const m = minutesOf(x + STRIP / 2);
    const alt = at(day, m, 'sunAlt');
    const cloud = at(day, m, 'cloud');
    const precip = at(day, m, 'precip');
    const h = hourAt(day, m);
    // wet: any rain in this hour or the two before it
    const recent = [0, 1, 2].map((k) => day.hours[Math.max(0, h.hour - k)]);
    const wet = clamp(Math.max(...recent.map((q) => (q.sky === 'snow' ? 0 : q.precip))) / 1.5);
    const snow = clamp(at(day, m, 'snowDepth') / 0.03);
    const temp = at(day, m, 'temp');
    const frost = snow < 0.2 && temp <= 0.5 && lightOf(alt) < 0.7 ? clamp((1 - temp) / 3, 0.25, 0.6) : 0;
    const aqi = at(day, m, 'aqi') || 0;
    const uv = at(day, m, 'uv');
    return { x, m, alt, cloud, precip, L: lightOf(alt), wet, snow, frost, aqi, uv, fog: [-50, -25, 0, 25, 50].filter((d) => hourAt(day, m + d).sky === 'fog').length / 5, hour: h };
  });
  const stripAt = (x: number) => strips[Math.max(0, Math.min(strips.length - 1, Math.floor(x / STRIP)))];
  type Strip = (typeof strips)[number];
  // no streetlight in front of a favourite shop's sign
  // Streetlights stand in the gaps between buildings, so no pole runs through a shop sign.
  const edges = buildings.flatMap((b) => [b.x, b.x + b.w]).filter((e) => !corners.some((c) => e > c.x - 40 && e < c.x + c.w + 40));
  const lamps = [
    ...new Set(
      Array.from({ length: 12 }, (_, i) => 250 + i * 240)
        .filter((x) => !corners.some((c) => x > c.x - 20 && x < c.x + c.w + 20))
        .map((x) => edges.reduce((a, e) => (Math.abs(e - x) < Math.abs(a - x) ? e : a), edges[0])),
    ),
  ];
  // the bins, moved along past any favourite shop's front so they don't stand in front of it
  const bins = BINS.map((x) => {
    const b = buildings.find((q) => q.fav && x > q.x - 60 && x < q.x + q.w);
    return b ? b.x + b.w + 10 : x;
  });
  /** A gradient across the street, from each slice's colour and opacity. */
  const across = (id: string, of: (s: Strip) => [string, number]) => (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      {strips.map((s, i) => {
        const [c, o] = of(s);
        return <stop key={i} offset={(s.x + STRIP / 2) / W} stopColor={c} stopOpacity={o} />;
      })}
    </linearGradient>
  );

  // Trees by the season: bare in winter, blossom in spring, green in summer, gold in the fall.
  const leaves =
    month <= 2 || month === 11 ? null : month <= 4 ? ['#9cc76a', '#f2c6d4'] : month <= 7 ? ['#4e8a3a', '#6aa548'] : month <= 9 ? ['#d98a2a', '#c4522a'] : ['#b8742a', '#8a5a2a'];

  // The sun at its highest, and the moon at its highest during the night, if they're up.
  const noon = day.hours.reduce((a, b) => (b.sunAlt > a.sunAlt ? b : a));
  const nightHours = day.hours.filter((h) => lightOf(h.sunAlt) < 0.15 && h.moonAlt > 8);
  const moonHour = nightHours.length ? nightHours.reduce((a, b) => (b.moonAlt > a.moonAlt ? b : a)) : null;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        {/* Each of these runs left to right through the day, one stop per slice, so the
            light and weather change smoothly along the street. */}
        {across('skyTop', (s) => [css(skyColours(s.alt, s.cloud, s.precip)[0]), 1])}
        {across('skyLow', (s) => [css(skyColours(s.alt, s.cloud, s.precip)[1]), 1])}
        {across('night', (s) => ['#0a1030', (1 - s.L) * 0.55])}
        {across('dim', (s) => ['#2a3040', s.L > 0.2 && (s.cloud > 60 || s.precip > 0.2) ? Math.min(0.28, (s.cloud - 60) / 160 + s.precip * 0.05) : 0])}
        {across('wet', (s) => ['#1a2230', s.wet * 0.35])}
        {across('frost', (s) => ['#dfeefa', s.frost])}
        {across('snow', (s) => ['#f4f7fb', s.snow > 0.05 ? 0.5 + s.snow * 0.5 : 0])}
        {across('fog', (s) => ['#d8dde2', s.fog * 0.42])}
        {/* poor air as a brownish-yellow haze, and strong sun as a warm glare in the sky */}
        {across('haze', (s) => ['#b89a62', clamp((s.aqi - 50) / 200) * 0.5])}
        {across('glare', (s) => ['#fff4c4', clamp((s.uv - 5) / 6) * 0.35 * s.L])}
        <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.15" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        {/* The trees, streetlights and street signs stand in front of the buildings, so they're
            drawn after the lit windows (which would otherwise show through them), and shaded for
            night and cloud through a mask of their own shapes. */}
        <g id="fgArt">
          {/* trees and streetlights at the back of the pavement */}
          {treeXs(buildings, corners).map((x, i) => (
            <Tree key={`t${i}`} x={x} leaves={leaves} seed={i} />
          ))}
          {lamps.map((x) => (
            <g key={`l${x}`}>
              <rect x={x - 3} y={LAMP} width={6} height={GROUND + 14 - LAMP} fill="#2c3036" />
              <path d={`M${x},${LAMP + 5} q24,-10 40,4`} stroke="#2c3036" strokeWidth={5} fill="none" />
              <rect x={x + 30} y={LAMP + 6} width={22} height={9} rx={3} fill="#3a3f46" />
            </g>
          ))}

          {/* the street sign at the corner by the station: Eglinton */}
          {corners.filter(signed).map((c) => (
            <StreetSign key={`s${c.street}`} x={c.x - 14} />
          ))}
        </g>
        <filter id="whiten" x="0" y="0" width="1" height="1">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <mask id="fgMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <use href="#fgArt" filter="url(#whiten)" />
        </mask>
        <mask id="toHorizon">
          <rect x={0} y={0} width={W} height={CURB} fill="url(#fadeDown)" />
        </mask>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffd88a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffd88a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sunglow">
          <stop offset="0" stopColor="#fff6c8" stopOpacity={0.7} />
          <stop offset="1" stopColor="#fff6c8" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* the sky: its colour overhead, fading into its colour at the horizon */}
      <rect x={0} y={0} width={W} height={CURB} fill="url(#skyTop)" />
      <rect x={0} y={0} width={W} height={CURB} fill="url(#skyLow)" mask="url(#toHorizon)" />

      {/* stars where the night is clear */}
      {Array.from({ length: 260 }, (_, i) => {
        const x = r() * W;
        const y = r() * 420;
        const s = stripAt(x);
        const o = (1 - s.L * 3) * (1 - s.cloud / 100);
        return o > 0.08 ? <rect key={i} x={x} y={y} width={2.5} height={2.5} fill="#fff" opacity={Math.min(0.9, o * (0.4 + r() * 0.6))} /> : null;
      })}

      {/* the sun at midday, behind whatever cloud there is */}
      {noon.sunAlt > 2 && (
        <g opacity={1 - (noon.cloud / 100) * 0.92}>
          <circle cx={xOf(noon.hour * 60 + 30)} cy={560 - noon.sunAlt * 8} r={90} fill="url(#sunglow)" />
          <circle cx={xOf(noon.hour * 60 + 30)} cy={560 - noon.sunAlt * 8} r={34} fill="#fff1b0" />
        </g>
      )}
      {/* the moon at its highest in the night, lit on the side the phase says */}
      {moonHour && day.moonLit > 0.04 && (
        <g opacity={1 - (moonHour.cloud / 100) * 0.9}>
          <circle cx={xOf(moonHour.hour * 60 + 30)} cy={480 - moonHour.moonAlt * 5} r={24} fill="#e8e6dc" />
          {day.moonLit < 0.97 && (
            <circle
              cx={xOf(moonHour.hour * 60 + 30) + (day.waxing ? -1 : 1) * 48 * day.moonLit}
              cy={480 - moonHour.moonAlt * 5}
              r={24}
              fill={css(skyColours(moonHour.sunAlt, 0, 0)[0])}
              opacity={0.92}
            />
          )}
        </g>
      )}

      {/* clouds, as many as each hour's cover, darker when it rains */}
      {day.hours.map((h) => {
        const n = Math.round((h.cloud / 100) * 4);
        const L = lightOf(h.sunAlt);
        const wetDark = h.sky === 'rain' || h.sky === 'storm' || h.sky === 'snow' ? 0.35 : h.sky === 'drizzle' ? 0.2 : 0;
        const base = mix(mix(hex('#2a2f3a'), hex('#f4f6f8'), L), hex('#5a606a'), wetDark * Math.max(0.4, L));
        return Array.from({ length: n }, (_, k) => {
          const cx = xOf(h.hour * 60) + r() * HOUR;
          const cy = 90 + r() * 260;
          const s = 0.7 + r() * 0.7;
          return (
            <g key={`c${h.hour}-${k}`} opacity={0.55 + (h.cloud / 100) * 0.4}>
              <ellipse cx={cx} cy={cy} rx={70 * s} ry={24 * s} fill={css(base)} />
              <ellipse cx={cx - 30 * s} cy={cy - 14 * s} rx={36 * s} ry={24 * s} fill={css(base)} />
              <ellipse cx={cx + 22 * s} cy={cy - 20 * s} rx={42 * s} ry={30 * s} fill={css(mix(base, [255, 255, 255], 0.12 * L))} />
            </g>
          );
        });
      })}

      {/* the city to the south, and the CN Tower over it */}
      <Skyline />

      {/* far off down each cross street: a strip of low buildings in the distance */}
      {corners.map((c) => (
        <rect key={c.street} x={c.x} y={GROUND - 120} width={c.w} height={120} fill="#56606a" opacity={0.6} />
      ))}

      {rundown && <Smog />}

      {/* the buildings */}
      {buildings.map((b) => (
        <BuildingArt key={b.x} b={b} />
      ))}
      {rundown && <RundownBuildings buildings={buildings} closed={closed} />}

      {/* the pavement, the cross streets' crossings, the curb and the road */}
      <rect x={0} y={GROUND} width={W} height={CURB - GROUND} fill="#a9a59c" />
      {Array.from({ length: W / 64 }, (_, i) => (
        <rect key={`j${i}`} x={i * 64} y={GROUND} width={2} height={CURB - GROUND} fill="#8e8a82" />
      ))}
      {corners.map((c) => (
        <g key={`x${c.street}`}>
          <rect x={c.x} y={GROUND} width={c.w} height={CURB - GROUND} fill="#4a4c50" />
          {Array.from({ length: Math.floor(c.w / 22) }, (_, k) => (
            <rect key={k} x={c.x + 6 + k * 22} y={GROUND + 8} width={11} height={CURB - GROUND - 16} fill="#e8e6de" opacity={0.85} />
          ))}
        </g>
      ))}
      <rect x={0} y={CURB} width={W} height={12} fill="#c4c0b6" />
      <rect x={0} y={CURB + 12} width={W} height={H - CURB - 12} fill="#3a3c40" />
      {Array.from({ length: W / 120 }, (_, i) => (
        <rect key={`d${i}`} x={i * 120 + 20} y={866} width={60} height={6} fill="#e8d36a" opacity={0.8} />
      ))}

      {/* Toronto along the back of the pavement */}
      <ShopFronts buildings={buildings} />
      {bins.map((x) => (
        <Bins key={`b${x}`} x={x} />
      ))}
      <PostBox x={POSTBOX} />
      <TtcStop x={TTC_STOP} />
      <BikeDock x={BIKES} />
      {rundown && <RundownStreet corners={corners} />}

      <rect x={0} y={0} width={W} height={GROUND} fill="url(#glare)" />
      {/* night puts everything in shadow before the lights go on over it; cloud and rain dim the day */}
      <rect x={0} y={0} width={W} height={H} fill="url(#night)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#dim)" />

      {/* at night: the CN Tower's lights, and a raccoon at the first bins it's dark at */}
      {(() => {
        const s = stripAt(CN_TOWER);
        if (s.L > 0.5) return null;
        return (
          <g opacity={1 - s.L * 2}>
            <circle cx={CN_TOWER} cy={98} r={4} fill="#ff4030" />
            <circle cx={CN_TOWER} cy={98} r={14} fill="#ff4030" opacity={0.25} />
            <rect x={CN_TOWER - 20} y={96 + 240} width={40} height={4} fill="#d8a8ff" opacity={0.7} />
          </g>
        );
      })()}
      {(() => {
        const x = bins.find((bx) => stripAt(bx).L < 0.25);
        return x === undefined ? null : <Raccoon x={x} />;
      })()}

      {/* the lights: lit shop windows and upper windows in the dark, and the streetlights */}
      {buildings.map((b) => (
        <Lights key={`w${b.x}`} b={b} at={stripAt} closed={closed.has(b.x)} />
      ))}
      {/* in front of the windows: the trees, streetlights and street signs, in the same light */}
      <use href="#fgArt" />
      <rect x={0} y={0} width={W} height={H} fill="url(#night)" mask="url(#fgMask)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#dim)" mask="url(#fgMask)" />
      {lamps.map((x, i) => {
        const s = stripAt(x + 40);
        if (s.L > 0.45) return null;
        // on the rundown street two lamps in three are dead
        if (rundown && i % 3 !== 0) return null;
        return (
          <g key={`g${x}`} opacity={1 - s.L * 2}>
            <ellipse cx={x + 41} cy={GROUND + 40} rx={110} ry={34} fill="url(#glow)" />
            <circle cx={x + 41} cy={LAMP + 20} r={46} fill="url(#glow)" />
            <rect x={x + 32} y={LAMP + 14} width={18} height={4} fill="#ffe7a8" />
          </g>
        );
      })}

      {rundown && <RundownGlow darkAt={(x) => 1 - stripAt(x).L} />}

      {/* the pavement's weather: wet and shining, frosted, or under snow */}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#wet)" />
      <rect x={0} y={GROUND} width={W} height={CURB + 12 - GROUND} fill="url(#frost)" />
      <rect x={0} y={GROUND - 2} width={W} height={CURB + 12 - GROUND} fill="url(#snow)" />
      {/* a snowbank along the curb where the snow lies deep */}
      {strips.map((s, i) => (s.snow > 0.3 ? <rect key={`sb${i}`} x={s.x} y={CURB + 4} width={STRIP} height={14 * s.snow} rx={4} fill="#eef2f8" /> : null))}
      {/* puddles and the lights' reflections in them */}
      {Array.from({ length: 30 }, (_, i) => {
        const x = 40 + i * 97 + (i % 3) * 13;
        const s = stripAt(x);
        if (s.wet < 0.3) return null;
        return <ellipse key={`pd${i}`} cx={x} cy={GROUND + 60 + (i % 4) * 9} rx={34} ry={5} fill={s.L > 0.4 ? '#cfe0ef' : '#ffd88a'} opacity={0.35 * s.wet} />;
      })}
      {/* snow on the roofs and awnings */}
      {buildings.map((b) => {
        const s = stripAt(b.x + b.w / 2);
        if (s.snow < 0.1) return null;
        return (
          <g key={`sr${b.x}`} opacity={0.6 + s.snow * 0.4}>
            <rect x={b.x - 4} y={GROUND - b.h - 8} width={b.w + 8} height={10} rx={4} fill="#f4f7fb" />
            {b.awning && <rect x={b.x + 6} y={GROUND - 157} width={b.w - 12} height={6} rx={3} fill="#f4f7fb" />}
          </g>
        );
      })}
      {/* fog over everything in a foggy hour */}
      <rect x={0} y={0} width={W} height={H} fill="url(#fog)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#haze)" />
    </svg>
  );
}

/**
 * The Burger Shack: one storey, clad in warm cedar planks under a dark roof edge, a wall
 * of dark-framed glass on a red-brick base, red-and-white pendant lamps over the booths
 * inside, and its white sign box (the lettering and burger logo are drawn sharp on top).
 */
function BurgerShack({ b }: { b: Building }) {
  const top = GROUND - b.h;
  const glassTop = GROUND - 150;
  const mullions = Math.max(3, Math.round((b.w - 16) / 34));
  const pane = (b.w - 16) / mullions;
  return (
    <g>
      <rect x={b.x} y={top} width={b.w} height={b.h} fill="#b0643c" />
      {Array.from({ length: Math.floor((glassTop - top) / 9) }, (_, k) => (
        <rect key={k} x={b.x} y={top + 8 + k * 9} width={b.w} height={1.5} fill="#8a4a2a" opacity={0.55} />
      ))}
      <rect x={b.x - 3} y={top - 6} width={b.w + 6} height={10} fill="#2e2e30" />
      {/* the glass, its booths and pendant lamps, and the mullions */}
      <rect x={b.x + 8} y={glassTop} width={b.w - 16} height={150 - 26} fill="#2a3440" />
      <rect x={b.x + 8} y={glassTop} width={b.w - 16} height={150 - 26} fill="#a9c4d4" opacity={0.3} />
      {Array.from({ length: mullions }, (_, k) => {
        const cx = b.x + 8 + pane * (k + 0.5);
        return (
          <g key={k}>
            <rect x={cx - 12} y={GROUND - 64} width={24} height={8} fill="#5a5a60" />
            <rect x={cx - 16} y={GROUND - 78} width={6} height={52} fill="#3a3a40" />
            <line x1={cx} y1={glassTop} x2={cx} y2={glassTop + 22} stroke="#2a2a2a" strokeWidth={1.5} />
            <path d={`M${cx - 9},${glassTop + 32} Q${cx},${glassTop + 18} ${cx + 9},${glassTop + 32} Z`} fill="#c8302a" />
            <rect x={cx - 9} y={glassTop + 30} width={18} height={3} fill="#f4efe2" />
          </g>
        );
      })}
      {Array.from({ length: mullions + 1 }, (_, k) => (
        <rect key={`m${k}`} x={b.x + 6 + pane * k} y={glassTop} width={4} height={150 - 26} fill="#1e1e22" />
      ))}
      <rect x={b.x + 6} y={glassTop - 3} width={b.w - 12} height={5} fill="#1e1e22" />
      <path d={`M${b.x + 20},${GROUND - 30} L${b.x + 56},${glassTop + 6} L${b.x + 66},${glassTop + 6} L${b.x + 30},${GROUND - 30} Z`} fill="#fff" opacity={0.16} />
      {/* the red-brick base */}
      <rect x={b.x} y={GROUND - 26} width={b.w} height={26} fill="#8a3a2a" />
      {Array.from({ length: 3 }, (_, row) =>
        Array.from({ length: Math.ceil(b.w / 22) }, (_, k) => (
          <rect key={`${row}-${k}`} x={b.x + k * 22 + (row % 2) * 11} y={GROUND - 26 + row * 9} width={20} height={1.2} fill="#c2a08a" opacity={0.5} />
        )),
      )}
      {/* the sign box: white, framed in black */}
      <rect x={b.x + 18} y={top + 30} width={b.w - 36} height={52} fill="#f7f6f2" stroke="#151515" strokeWidth={4} />
    </g>
  );
}

function BuildingArt({ b }: { b: Building }) {
  const r = rng(b.seed);
  const top = GROUND - b.h;
  if (b.fav === 'burgershack') return <BurgerShack b={b} />;
  if (b.station) {
    return (
      <g>
        <rect x={b.x} y={top} width={b.w} height={b.h} fill="#8fa3ad" />
        <rect x={b.x} y={top} width={b.w} height={18} fill="#2b2f36" />
        <rect x={b.x + 10} y={top + 30} width={b.w - 20} height={b.h - 30} fill="#5d7380" />
        {Array.from({ length: Math.floor((b.w - 20) / 30) }, (_, k) => (
          <rect key={k} x={b.x + 10 + k * 30} y={top + 30} width={3} height={b.h - 30} fill="#2b2f36" />
        ))}
        <rect x={b.x + 14} y={top - 34} width={b.w - 28} height={26} fill="#1e2125" />
        <rect x={b.x + 14} y={top - 8} width={b.w - 28} height={4} fill="#da251d" />
      </g>
    );
  }
  const rows = Math.max(1, Math.floor((b.h - 195) / 74));
  const cols = Math.max(2, Math.floor((b.w - 24) / 44));
  const gap = (b.w - 24) / cols;
  return (
    <g>
      <rect x={b.x} y={top} width={b.w} height={b.h} fill={b.facade} />
      {/* the cornice */}
      <rect x={b.x - 3} y={top} width={b.w + 6} height={12} fill="#3a2e28" opacity={0.55} />
      <rect x={b.x} y={top + 12} width={b.w} height={4} fill="#000" opacity={0.15} />
      {/* upper windows */}
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const wx = b.x + 12 + col * gap + (gap - 24) / 2;
          const wy = top + 34 + row * 74;
          return (
            <g key={`${row}-${col}`}>
              <rect x={wx - 3} y={wy - 3} width={30} height={50} fill="#000" opacity={0.18} />
              <rect x={wx} y={wy} width={24} height={44} fill="#3a4654" />
              <rect x={wx} y={wy} width={24} height={44} fill="#9fb6c6" opacity={0.25 + r() * 0.2} />
              <rect x={wx + 11} y={wy} width={2} height={44} fill={b.facade} opacity={0.8} />
            </g>
          );
        }),
      )}
      {/* the storefront: sign, window, door */}
      <rect x={b.x + 6} y={GROUND - 192} width={b.w - 12} height={38} fill={b.sign} />
      <rect x={b.x + 6} y={GROUND - 192} width={b.w - 12} height={3} fill="#000" opacity={0.2} />
      {b.awning && (
        <g>
          {Array.from({ length: Math.floor((b.w - 12) / 16) }, (_, k) => (
            <rect key={k} x={b.x + 6 + k * 16} y={GROUND - 154} width={16} height={22} fill={k % 2 ? b.awning![1] : b.awning![0]} />
          ))}
          <rect x={b.x + 6} y={GROUND - 132} width={b.w - 12} height={4} fill="#000" opacity={0.25} />
        </g>
      )}
      <rect x={b.x + 12} y={GROUND - 126} width={b.w - 58} height={112} fill="#2a3440" />
      <rect x={b.x + 12} y={GROUND - 126} width={b.w - 58} height={112} fill="#a9c4d4" opacity={0.35} />
      <path d={`M${b.x + 22},${GROUND - 20} L${b.x + 60},${GROUND - 120} L${b.x + 70},${GROUND - 120} L${b.x + 32},${GROUND - 20} Z`} fill="#fff" opacity={0.18} />
      {/* a little of what's in the window: pastries at Goûter, greens at Ambrosia, fruit at Fiesta Farms */}
      {b.fav === 'gouter' ? (
        [0, 1].map((row) =>
          Array.from({ length: Math.floor((b.w - 70) / 18) }, (_, k) => (
            <ellipse key={`${row}-${k}`} cx={b.x + 24 + k * 18} cy={GROUND - 70 + row * 30} rx={7} ry={4.5} fill={['#d9a05a', '#b8743a', '#f2d7a0', '#e3a0b0'][(k + row) % 4]} />
          )),
        )
      ) : b.fav ? (
        Array.from({ length: Math.floor((b.w - 70) / 14) }, (_, k) => (
          <circle key={k} cx={b.x + 22 + k * 14} cy={GROUND - 40 - (k % 2) * 8} r={6} fill={b.fav === 'ambrosia' ? ['#4e8a3a', '#6aa548', '#8a5a2a'][k % 3] : ['#c8302a', '#f0a030', '#6aa548', '#e8c62a'][k % 4]} />
        ))
      ) : (
        Array.from({ length: 4 }, (_, k) => (
          <rect key={k} x={b.x + 20 + k * ((b.w - 74) / 4)} y={GROUND - 48 - r() * 26} width={(b.w - 74) / 4 - 8} height={34} fill={['#c4522a', '#e2b84a', '#5a8a6a', '#7a5aa8'][(b.seed + k) % 4]} opacity={0.5} />
        ))
      )}
      <rect x={b.x + b.w - 40} y={GROUND - 136} width={30} height={136} fill="#3a2a22" />
      <rect x={b.x + b.w - 36} y={GROUND - 128} width={22} height={64} fill="#a9c4d4" opacity={0.35} />
      <rect x={b.x + 12} y={GROUND - 14} width={b.w - 58} height={14} fill={b.facade} />
    </g>
  );
}

/** Lit windows and shopfronts once it's dark: shops open from 7 a.m. to 10 p.m., homes upstairs any time. */
function Lights({ b, at: stripAt, closed = false }: { b: Building; at: (x: number) => { L: number; m: number; frost: number }; closed?: boolean }) {
  const r = rng(b.seed + 1);
  const s = stripAt(b.x + b.w / 2);
  const dark = 1 - s.L;
  const hour = s.m / 60;
  const open = hour >= 7 && hour < 22;
  const top = GROUND - b.h;
  const out = [];
  if (b.station) {
    if (dark > 0.25) out.push(<rect key="st" x={b.x + 10} y={top + 30} width={b.w - 20} height={b.h - 30} fill="#ffe7a8" opacity={0.55 * dark} />);
    return <g>{out}</g>;
  }
  if (b.fav === 'burgershack') {
    if (dark > 0.25 && (hour >= 10 || hour < 1)) {
      out.push(<rect key="bg" x={b.x + 8} y={GROUND - 150} width={b.w - 16} height={124} fill="#ffd28a" opacity={0.6 * dark} />);
      out.push(<rect key="bs" x={b.x + 18} y={top + 30} width={b.w - 36} height={52} fill="#fffbe8" opacity={0.35 * dark} />);
    }
    return <g>{out}</g>;
  }
  if (dark > 0.25 && open && !closed) {
    out.push(<rect key="sf" x={b.x + 12} y={GROUND - 126} width={b.w - 58} height={112} fill="#ffd88a" opacity={0.75 * dark} />);
    out.push(<rect key="sg" x={b.x + 6} y={GROUND - 192} width={b.w - 12} height={38} fill="#ffe7a8" opacity={0.2 * dark} />);
  }
  const rows = Math.max(1, Math.floor((b.h - 195) / 74));
  const cols = Math.max(2, Math.floor((b.w - 24) / 44));
  const gap = (b.w - 24) / cols;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const wx = b.x + 12 + col * gap + (gap - 24) / 2;
      const wy = top + 34 + row * 74;
      // fewer lights on in the small hours
      const on = r() < (hour >= 1 && hour < 6 ? 0.12 : 0.55) * (closed ? 0.15 : 1);
      if (dark > 0.3 && on) out.push(<rect key={`${row}-${col}`} x={wx} y={wy} width={24} height={44} fill="#ffcf7a" opacity={0.85 * dark} />);
      // frost creeping in from the corners on a freezing morning
      if (s.frost > 0) out.push(<path key={`f${row}-${col}`} d={`M${wx},${wy + 44} l0,-14 q6,8 14,14 Z M${wx + 24},${wy} l0,12 q-6,-6 -12,-12 Z`} fill="#f2f8ff" opacity={s.frost} />);
    }
  }
  return <g>{out}</g>;
}

function Tree({ x, leaves, seed }: { x: number; leaves: string[] | null; seed: number }) {
  const r = rng(seed + 50);
  return (
    <g>
      <rect x={x - 16} y={GROUND + 4} width={32} height={10} fill="#5a4a3a" />
      <path d={`M${x - 4},${GROUND + 6} L${x - 3},${GROUND - 150} L${x + 3},${GROUND - 150} L${x + 4},${GROUND + 6} Z`} fill="#4a3628" />
      <path d={`M${x},${GROUND - 120} L${x - 40},${GROUND - 190} M${x},${GROUND - 140} L${x + 36},${GROUND - 200} M${x},${GROUND - 150} L${x - 6},${GROUND - 230}`} stroke="#4a3628" strokeWidth={5} />
      {leaves &&
        Array.from({ length: 9 }, (_, k) => (
          <circle key={k} cx={x + (r() - 0.5) * 120} cy={GROUND - 200 + (r() - 0.5) * 80} r={26 + r() * 18} fill={leaves[k % 2]} opacity={0.92} />
        ))}
    </g>
  );
}

/** A Toronto street-name sign on its pole, for Eglinton. */
function StreetSign({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 3} y={GROUND - 300} width={6} height={310} fill="#55595f" />
      {BLADES.map((b) => (
        <rect key={b.text} x={x - b.w / 2} y={b.y} width={b.w} height={32} rx={3} fill="#1d4f91" stroke="#f4f4f4" strokeWidth={2} />
      ))}
    </g>
  );
}

/** Where the street trees stand: every 240, but not at a corner or in front of one of her shops. */
function treeXs(buildings: Building[], corners: Corner[]) {
  return Array.from({ length: 12 }, (_, i) => 130 + i * 240).filter(
    (x) => !corners.some((c) => x > c.x - 30 && x < c.x + c.w + 30) && !buildings.some((b) => (b.fav || b.station || REAL.has(b.shop ?? '')) && x > b.x - 50 && x < b.x + b.w + 50),
  );
}

/** Whether the trees are in leaf this month, and so hide the signs behind them. */
const inLeaf = (month: number) => !(month <= 2 || month === 11);

/** Only the middle corner, by the station, has a street sign. */
const signed = (c: Corner) => c.street === 'EGLINTON AVE E';

/** A street sign's blade: just Eglinton (the cross streets go unnamed). */
const BLADES = [{ text: 'EGLINTON AVE', y: GROUND - 300, w: 172 }];

/* ── the lettering ───────────────────────────────────────────────── */

/**
 * All the street's lettering, drawn over the crunched bitmap as plain SVG so it stays
 * sharp and readable: the shop signs, the street signs, Eglinton station and the TTC stop.
 * It shares the scene's coordinates, so it lines up with the boards it sits on.
 */
export function StreetLabels({ month, rundown = false }: { month: number; rundown?: boolean }) {
  const { buildings, corners } = layout();
  const closed = rundown ? boarded(buildings) : new Set<number>();
  const trees = inLeaf(month) ? treeXs(buildings, corners) : [];
  const sans = 'Arial, Helvetica, sans-serif';
  /** Squeeze a name onto its board if it would run over the edges. */
  const fit = (text: string, size: number, room: number, wide = 0.62) => {
    const need = text.length * size * wide;
    return need > room ? { textLength: room, lengthAdjust: 'spacingAndGlyphs' as const } : {};
  };
  return (
    <svg className="street-labels" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      {buildings.map((b) => {
        if (b.fav === 'burgershack') {
          const top = GROUND - b.h;
          const cy = top + 58;
          const mid = b.x + b.w / 2;
          // the spiky, hand-cut letters: a heavy condensed face, leaned a touch
          // each word fitted to its half of the sign, either side of the logo
          const room = (b.w - 36) / 2 - 30;
          const word = (text: string, x: number, anchor: 'end' | 'start') => (
            <text x={x} y={cy + 11} textAnchor={anchor} fill="#151515" fontFamily="Impact, 'Arial Black', sans-serif" fontSize={30} letterSpacing={0.5} {...fit(text, 30, room, 0.5)}>
              {text}
            </text>
          );
          return (
            <g key={b.x}>
              <text x={b.x + 24} y={top + 41} fill="#151515" fontFamily={sans} fontWeight={700} fontSize={9}>
                THE
              </text>
              {word('BURGER', mid - 22, 'end')}
              {word('SHACK', mid + 22, 'start')}
              {/* the logo: a burger before a yellow sunburst and a pink cloud */}
              <path d={`M${mid - 18},${cy + 2} A18,18 0 0 1 ${mid + 18},${cy + 2} Z`} fill="#f2d23a" />
              {Array.from({ length: 7 }, (_, k) => {
                const a = Math.PI * (1 + (k + 0.5) / 7);
                return <line key={k} x1={mid + Math.cos(a) * 10} y1={cy + 2 + Math.sin(a) * 10} x2={mid + Math.cos(a) * 20} y2={cy + 2 + Math.sin(a) * 20} stroke="#e8a82a" strokeWidth={2} />;
              })}
              <ellipse cx={mid} cy={cy - 2} rx={14} ry={7} fill="#f08a9a" />
              <path d={`M${mid - 13},${cy + 4} Q${mid},${cy - 6} ${mid + 13},${cy + 4} Z`} fill="#d8963a" />
              <rect x={mid - 13} y={cy + 4} width={26} height={3} fill="#5aa040" />
              <rect x={mid - 13} y={cy + 7} width={26} height={5} rx={2} fill="#4a2a1a" />
              <rect x={mid - 13} y={cy + 12} width={26} height={5} rx={2} fill="#d8963a" />
              {/* and the red OPEN sign in the window */}
              <rect x={b.x + 24} y={GROUND - 120} width={38} height={16} rx={4} fill="#1a0a0a" stroke="#ff3a2a" strokeWidth={1.5} />
              <text x={b.x + 43} y={GROUND - 108} textAnchor="middle" fill="#ff5a3a" fontFamily={sans} fontWeight={700} fontSize={11}>
                OPEN
              </text>
            </g>
          );
        }
        if (b.station) {
          return (
            <text key={b.x} x={b.x + b.w / 2} y={GROUND - b.h - 13} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={700} fontSize={19} {...fit('EGLINTON STATION', 19, b.w - 36)}>
              EGLINTON STATION
            </text>
          );
        }
        // a closed shop's sign is painted out, a to-let board stuck over it
        if (closed.has(b.x)) {
          return (
            <g key={b.x}>
              <rect x={b.x + b.w / 2 - 54} y={GROUND - 186} width={108} height={26} fill="#f2efe6" />
              <text x={b.x + b.w / 2} y={GROUND - 167} textAnchor="middle" fill="#c0302a" fontFamily={sans} fontWeight={700} fontSize={15} letterSpacing={1}>
                FOR LEASE
              </text>
            </g>
          );
        }
        const gouter = b.fav === 'gouter';
        const size = gouter ? 30 : 25;
        // a sign hidden behind a tree in leaf keeps its name hidden too
        const half = Math.min(b.w - 30, (b.shop ?? '').length * size * 0.68) / 2;
        if (trees.some((t) => Math.abs(t - (b.x + b.w / 2)) < half + 40)) return null;
        return (
          <g key={b.x}>
            <text
              x={b.x + b.w / 2}
              y={GROUND - 163}
              textAnchor="middle"
              fill={gouter ? '#f8e6dc' : '#f6f1e4'}
              fontFamily={gouter ? 'Georgia, serif' : b.fav ? sans : 'Georgia, serif'}
              fontStyle={gouter ? 'italic' : undefined}
              fontWeight={700}
              fontSize={size}
              letterSpacing={gouter ? 0 : 1}
              {...fit(b.shop ?? '', size, b.w - 30, gouter ? 0.55 : 0.68)}
            >
              {b.shop}
            </text>
            {b.fav === 'ambrosia' && (
              <text x={b.x + 12 + (b.w - 58) / 2} y={GROUND - 108} textAnchor="middle" fill="#f4efe2" fontFamily={sans} fontWeight={700} fontSize={14} letterSpacing={2} opacity={0.92}>
                NATURAL FOODS
              </text>
            )}
          </g>
        );
      })}
      {corners.filter(signed).map((c) =>
        BLADES.map((bl) => (
          <text key={c.street + bl.text} x={c.x - 14} y={bl.y + 23} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={700} fontSize={19} {...fit(bl.text, 19, bl.w - 12, 0.66)}>
            {bl.text}
          </text>
        )),
      )}
      <text x={TTC_STOP} y={GROUND - 161} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={700} fontSize={13}>
        TTC
      </text>
      <text x={TTC_STOP} y={GROUND - 136} textAnchor="middle" fill="#da251d" fontFamily={sans} fontWeight={700} fontSize={19}>
        32
      </text>
      <text x={TTC_STOP} y={GROUND - 123} textAnchor="middle" fill="#222" fontFamily={sans} fontWeight={700} fontSize={7.5}>
        EGLINTON
      </text>
    </svg>
  );
}
