import { rng } from '../../lib/rng.js';
import { at, hourAt, type Day } from '../../lib/weatherDay.js';

/*
 * Brought over from Jane's page (c:\dev\season, components/street/scene.tsx) for the
 * crossword's Toronto months, with the family's own shops in place of hers.
 *
 * The Weather tab's street: a stretch of Yonge Street by Lawrence, side on, looking west
 * at the shops on its west side, with the towers of midtown behind them, that runs
 * through the day from midnight at the left to midnight at the right. Each slice of it
 * shows the sky and the weather of its moment: the light (night, dawn, day, dusk, from
 * the sun's height), the clouds, fog, wet or snowy or frosty pavement, lit windows and
 * streetlights after dark. It is drawn once, as SVG, and crunched into a small bitmap
 * like the TTC model; the falling rain and snow and the walkers move over it.
 *
 * The family's shops are on it, wherever they really are: Alex Convenience in the
 * morning, Dave Schneider's music school, Narnia, Kristapsons for smoked salmon, and the Metro on the
 * corner in the evening. And it's plainly Toronto: Lawrence station's entrance, a
 * TTC stop for the 97 Yonge, green and blue bins, a red post box, a Bike Share dock, and at
 * night a raccoon in a green bin.
 */

export const W = 2880;
export const H = 900;
/** Scene units per hour. */
export const HOUR = W / 24;
/** Where the buildings meet the pavement, where the walkers' feet are, and the curb. */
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
  'CAFÉ', 'BOOKS', 'BELLY BUSTERS', 'FLOWERS', 'STORKLAND', 'PHARMACY', 'RECORDS', 'BUBBLE TEA', 'TAILOR', 'DELI', 'DEATH IN VENICE',
  'OPTICAL', 'SUSHI', 'PIZZA', 'CHEESE', 'TEA HOUSE', 'YARN', 'BIKES', 'NOODLES', 'FRAMING', 'DIM SUM', 'HARDWARE',
];
/** Real Toronto shops among them, kept clear of trees like the family's. */
const REAL = new Set(['STORKLAND', 'DEATH IN VENICE', 'BELLY BUSTERS']);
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
  /** The low glass pavilion over Lawrence station's entrance. */
  station?: boolean;
  /** One of the family's shops, drawn in its own style. */
  fav?: 'alex' | 'music' | 'narnia' | 'kristapsons' | 'metro';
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
    { x: 1600, w: 150, street: 'LAWRENCE AVE' },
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
    // Lawrence station's entrance, on Yonge just past Lawrence.
    const station = x >= 1750 && x < 1900 && !buildings.some((b) => b.station);
    buildings.push({
      x,
      w,
      h: station ? 170 : 300 + Math.floor(r() * 200),
      facade: FACADES[Math.floor(r() * FACADES.length)]!,
      shop: station ? undefined : SHOPS[shop++ % SHOPS.length],
      sign: SIGNS[Math.floor(r() * SIGNS.length)]!,
      awning: r() < 0.55 ? AWNINGS[Math.floor(r() * AWNINGS.length)] : undefined,
      station,
      seed: Math.floor(r() * 1e9),
    });
    x += w;
  }
  // The family's shops, in place of whichever shops stand nearest these spots: Alex
  // Convenience in the morning, Dave Schneider's music school before
  // noon, Narnia in the afternoon and Kristapsons towards supper.
  const favour = (fav: NonNullable<Building['fav']>, near: number, minW: number, style: Partial<Building>) => {
    const b = buildings
      .filter((x) => !x.station && !x.fav && x.w >= minW)
      .sort((a, c) => Math.abs(a.x + a.w / 2 - near) - Math.abs(c.x + c.w / 2 - near))[0];
    if (b) Object.assign(b, { fav, ...style });
  };
  favour('alex', 1060, 150, { shop: 'ALEX CONVENIENCE', facade: '#b8a58a', sign: '#c8202a', awning: undefined, h: 330 });
  favour('music', 1380, 190, { shop: "DAVE SCHNEIDER'S", facade: '#3e4a5a', sign: '#1c1c22', awning: ['#b8892a', '#1c1c22'], h: 320 });
  favour('narnia', 2010, 150, { shop: 'NARNIA', facade: '#6a5a72', sign: '#33263f', awning: ['#33263f', '#e9e2d0'], h: 360 });
  favour('kristapsons', 2230, 150, { shop: 'KRISTAPSONS', facade: '#4a423c', sign: '#16324f', awning: undefined });
  // The Metro: the low, wide grocery on the corner just past the last cross street, so
  // it is the evening's shop, lit late.
  const last = corners[corners.length - 1]!;
  const metro = buildings.find((b) => b.x === last.x + last.w && !b.fav && !b.station);
  if (metro) Object.assign(metro, { fav: 'metro', shop: 'metro', h: 250, awning: undefined, facade: '#e6e0d4', sign: '#d71920' });
  return { buildings, corners };
}

/* ── Toronto ─────────────────────────────────────────────────────── */

/** The bins, post box, TTC stop and Bike Share dock along the back of the pavement. */
const BINS = [540, 1290, 2560];
const POSTBOX = 990;
const TTC_STOP = 1915;
const BIKES = 2700;

/** The towers of midtown behind the street. The CN Tower is out of sight from up here. */
function Skyline() {
  const r = rng(1793);
  const towers = Array.from({ length: 34 }, (_, i) => ({ x: i * 86 + r() * 40, w: 40 + r() * 46, h: 120 + r() * 170 }));
  return (
    <g opacity={0.72}>
      {towers.map((t, i) => (
        <rect key={i} x={t.x} y={GROUND - 110 - t.h} width={t.w} height={t.h + 110} fill={i % 3 ? '#7c8b9a' : '#6f7e8e'} />
      ))}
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

/** What stands outside the family's shops: Alex Convenience's OPEN board, Narnia's lamp-post, Metro's carts. */
function ShopFronts({ buildings }: { buildings: Building[] }) {
  return (
    <g>
      {buildings.map((b) => {
        if (b.fav === 'alex') {
          // a sandwich board by the door
          const x = b.x + b.w - 70;
          return (
            <g key="g">
              <path d={`M${x},${GROUND + 14} L${x + 10},${GROUND - 30} L${x + 30},${GROUND - 30} L${x + 40},${GROUND + 14} Z`} fill="#2a2420" />
              <rect x={x + 9} y={GROUND - 26} width={22} height={30} fill="#f4ede0" />
            </g>
          );
        }
        if (b.fav === 'narnia') {
          // the lamp-post in the snowy wood, lit whatever the hour
          const x = b.x + b.w / 2 - 50;
          return (
            <g key="n">
              <rect x={x - 2} y={GROUND - 120} width={4} height={136} fill="#1c1c1c" />
              <rect x={x - 6} y={GROUND + 10} width={12} height={6} fill="#1c1c1c" />
              <path d={`M${x - 9},${GROUND - 122} L${x + 9},${GROUND - 122} L${x + 6},${GROUND - 140} L${x - 6},${GROUND - 140} Z`} fill="#ffd27a" stroke="#1c1c1c" strokeWidth={2} />
              <path d={`M${x - 10},${GROUND - 140} L${x + 10},${GROUND - 140} L${x},${GROUND - 150} Z`} fill="#1c1c1c" />
            </g>
          );
        }
        if (b.fav === 'metro') {
          // two shopping carts by the door
          return (
            <g key="m">
              {[0, 1].map((k) => {
                const x = b.x + b.w - 120 + k * 46;
                return (
                  <g key={k}>
                    <path d={`M${x},${GROUND - 20} L${x + 34},${GROUND - 20} L${x + 30},${GROUND} L${x + 4},${GROUND} Z`} fill="none" stroke="#7a7f86" strokeWidth={3} />
                    <rect x={x - 6} y={GROUND - 24} width={8} height={3} fill="#d71920" />
                    <circle cx={x + 8} cy={GROUND + 8} r={3.5} fill="#2a2a2a" />
                    <circle cx={x + 26} cy={GROUND + 8} r={3.5} fill="#2a2a2a" />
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

export function StreetArt({ day, month }: { day: Day; month: number }) {
  const { buildings, corners } = layout();
  const r = rng(99);
  const strips = Array.from({ length: W / STRIP }, (_, i) => {
    const x = i * STRIP;
    const m = minutesOf(x + STRIP / 2);
    const alt = at(day, m, 'sunAlt');
    const cloud = at(day, m, 'cloud');
    const precip = at(day, m, 'precip');
    const h = hourAt(day, m);
    // wet: any rain in this hour or the two before it
    const recent = [0, 1, 2].map((k) => day.hours[Math.max(0, h!.hour - k)]);
    const wet = clamp(Math.max(...recent.map((q) => (q!.sky === 'snow' ? 0 : q!.precip))) / 1.5);
    const snow = clamp(at(day, m, 'snowDepth') / 0.03);
    const temp = at(day, m, 'temp');
    const frost = snow < 0.2 && temp <= 0.5 && lightOf(alt) < 0.7 ? clamp((1 - temp) / 3, 0.25, 0.6) : 0;
    const aqi = at(day, m, 'aqi') || 0;
    const uv = at(day, m, 'uv');
    return { x, m, alt, cloud, precip, L: lightOf(alt), wet, snow, frost, aqi, uv, fog: [-50, -25, 0, 25, 50].filter((d) => hourAt(day, m + d)!.sky === 'fog').length / 5, hour: h };
  });
  const stripAt = (x: number) => strips[Math.max(0, Math.min(strips.length - 1, Math.floor(x / STRIP)))]!;
  type Strip = (typeof strips)[number];
  // no streetlight in front of a favourite shop's sign
  // Streetlights stand in the gaps between buildings, so no pole runs through a shop sign.
  const edges = buildings.flatMap((b) => [b.x, b.x + b.w]).filter((e) => !corners.some((c) => e > c.x - 40 && e < c.x + c.w + 40));
  const lamps = [
    ...new Set(
      Array.from({ length: 12 }, (_, i) => 250 + i * 240)
        .filter((x) => !corners.some((c) => x > c.x - 20 && x < c.x + c.w + 20))
        .map((x) => edges.reduce((a, e) => (Math.abs(e - x) < Math.abs(a! - x) ? e : a), edges[0])),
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
              <rect x={x! - 3} y={LAMP} width={6} height={GROUND + 14 - LAMP} fill="#2c3036" />
              <path d={`M${x},${LAMP + 5} q24,-10 40,4`} stroke="#2c3036" strokeWidth={5} fill="none" />
              <rect x={x! + 30} y={LAMP + 6} width={22} height={9} rx={3} fill="#3a3f46" />
            </g>
          ))}

          {/* the street sign at the corner by the station: Yonge */}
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

      {/* the towers behind */}
      <Skyline />

      {/* far off down each cross street: a strip of low buildings in the distance */}
      {corners.map((c) => (
        <rect key={c.street} x={c.x} y={GROUND - 120} width={c.w} height={120} fill="#56606a" opacity={0.6} />
      ))}

      {/* the buildings */}
      {buildings.map((b) => (
        <BuildingArt key={b.x} b={b} />
      ))}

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

      <rect x={0} y={0} width={W} height={GROUND} fill="url(#glare)" />
      {/* night puts everything in shadow before the lights go on over it; cloud and rain dim the day */}
      <rect x={0} y={0} width={W} height={H} fill="url(#night)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#dim)" />

      {/* at night: a raccoon at the first bins it's dark at */}
      {(() => {
        const x = bins.find((bx) => stripAt(bx).L < 0.25);
        return x === undefined ? null : <Raccoon x={x} />;
      })()}

      {/* the lights: lit shop windows and upper windows in the dark, and the streetlights */}
      {buildings.map((b) => (
        <Lights key={`w${b.x}`} b={b} at={stripAt} />
      ))}
      {/* in front of the windows: the trees, streetlights and street signs, in the same light */}
      <use href="#fgArt" />
      <rect x={0} y={0} width={W} height={H} fill="url(#night)" mask="url(#fgMask)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#dim)" mask="url(#fgMask)" />
      {lamps.map((x) => {
        const s = stripAt(x! + 40);
        if (s.L > 0.45) return null;
        return (
          <g key={`g${x}`} opacity={1 - s.L * 2}>
            <ellipse cx={x! + 41} cy={GROUND + 40} rx={110} ry={34} fill="url(#glow)" />
            <circle cx={x! + 41} cy={LAMP + 20} r={46} fill="url(#glow)" />
            <rect x={x! + 32} y={LAMP + 14} width={18} height={4} fill="#ffe7a8" />
          </g>
        );
      })}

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

function BuildingArt({ b }: { b: Building }) {
  const r = rng(b.seed);
  const top = GROUND - b.h;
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
      {/* a little of what's in the window: snacks and drinks at Alex Convenience, smoked salmon at Kristapsons,
          coats and sweaters at Narnia, guitars and a drum at the music school, fruit at the Metro */}
      {b.fav === 'alex' ? (
        // shelves of chips and pop
        [0, 1].map((row) =>
          Array.from({ length: Math.floor((b.w - 70) / 12) }, (_, k) => (
            <rect key={`${row}-${k}`} x={b.x + 18 + k * 12} y={GROUND - 96 + row * 40} width={9} height={row ? 22 : 16} rx={1.5} fill={['#e8c62a', '#c8302a', '#2a6ac8', '#3aa05a', '#f08a2a'][(k + row * 2) % 5]} />
          )),
        )
      ) : b.fav === 'kristapsons' ? (
        Array.from({ length: Math.floor((b.w - 70) / 26) }, (_, k) => (
          <g key={k}>
            <rect x={b.x + 20 + k * 26} y={GROUND - 52} width={20} height={30} rx={3} fill={['#f08a5a', '#e8774a', '#f29a6a'][k % 3]} />
            <rect x={b.x + 20 + k * 26} y={GROUND - 46} width={20} height={2} fill="#fff2e0" opacity={0.7} />
            <rect x={b.x + 20 + k * 26} y={GROUND - 36} width={20} height={2} fill="#fff2e0" opacity={0.7} />
          </g>
        ))
      ) : b.fav === 'music' ? (
        <g>
          {/* guitars on the wall, and a bass drum below them */}
          {Array.from({ length: Math.max(2, Math.floor((b.w - 110) / 34)) }, (_, k) => {
            const gx = b.x + 30 + k * 34;
            const col = ['#b8642a', '#d8a050', '#7a2a2a', '#2a2a2a'][k % 4];
            return (
              <g key={k}>
                <rect x={gx - 1.5} y={GROUND - 118} width={3} height={30} fill="#3a2a1a" />
                <ellipse cx={gx} cy={GROUND - 82} rx={9} ry={8} fill={col} />
                <ellipse cx={gx} cy={GROUND - 70} rx={11} ry={10} fill={col} />
                <circle cx={gx} cy={GROUND - 76} r={3} fill="#1a1a1a" />
              </g>
            );
          })}
          <ellipse cx={b.x + b.w - 74} cy={GROUND - 36} rx={20} ry={20} fill="#e8e0d0" stroke="#7a2a2a" strokeWidth={4} />
        </g>
      ) : b.fav === 'narnia' ? (
        Array.from({ length: Math.floor((b.w - 70) / 24) }, (_, k) => (
          <g key={k}>
            <line x1={b.x + 30 + k * 24} y1={GROUND - 112} x2={b.x + 30 + k * 24} y2={GROUND - 102} stroke="#d8d0c0" strokeWidth={1.5} />
            <path d={`M${b.x + 20 + k * 24},${GROUND - 100} L${b.x + 40 + k * 24},${GROUND - 100} L${b.x + 42 + k * 24},${GROUND - 50} L${b.x + 18 + k * 24},${GROUND - 50} Z`} fill={['#7a2e3a', '#2e5a4a', '#c8a060', '#3a3a5a'][k % 4]} />
          </g>
        ))
      ) : b.fav ? (
        Array.from({ length: Math.floor((b.w - 70) / 14) }, (_, k) => (
          <circle key={k} cx={b.x + 22 + k * 14} cy={GROUND - 40 - (k % 2) * 8} r={6} fill={['#c8302a', '#f0a030', '#6aa548', '#e8c62a'][k % 4]} />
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
function Lights({ b, at: stripAt }: { b: Building; at: (x: number) => { L: number; m: number; frost: number } }) {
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
  if (dark > 0.25 && (open || (b.fav === 'metro' && hour < 23 && hour >= 7))) {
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
      const on = r() < (hour >= 1 && hour < 6 ? 0.12 : 0.55);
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

/** A Toronto street-name sign on its pole, at Yonge and Lawrence. */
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

/** Where the street trees stand: every 240, but not at a corner or in front of one of the family's shops. */
function treeXs(buildings: Building[], corners: Corner[]) {
  return Array.from({ length: 12 }, (_, i) => 130 + i * 240).filter(
    (x) => !corners.some((c) => x > c.x - 30 && x < c.x + c.w + 30) && !buildings.some((b) => (b.fav || b.station || REAL.has(b.shop ?? '')) && x > b.x - 50 && x < b.x + b.w + 50),
  );
}

/** Whether the trees are in leaf this month, and so hide the signs behind them. */
const inLeaf = (month: number) => !(month <= 2 || month === 11);

/** Only the middle corner, by the station, has a street sign. */
const signed = (c: Corner) => c.street === 'LAWRENCE AVE';

/** The street sign's blade: Yonge, the street this is. The cross streets go unnamed; the station says where it is. */
const BLADES = [{ text: 'YONGE ST', y: GROUND - 300, w: 150 }];

/* ── the lettering ───────────────────────────────────────────────── */

/**
 * All the street's lettering, drawn over the crunched bitmap as plain SVG so it stays
 * sharp and readable: the shop signs, the street signs, Lawrence station and the TTC stop.
 * It shares the scene's coordinates, so it lines up with the boards it sits on.
 */
export function StreetLabels({ month }: { month: number }) {
  const { buildings, corners } = layout();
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
        if (b.station) {
          return (
            <text key={b.x} x={b.x + b.w / 2} y={GROUND - b.h - 13} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={700} fontSize={19} {...fit('LAWRENCE STATION', 19, b.w - 36)}>
              LAWRENCE STATION
            </text>
          );
        }
        // Narnia and Kristapsons in a serif, Alex Convenience and the Metro in plain bold sans.
        const script = false;
        const serif = b.fav === 'narnia' || b.fav === 'kristapsons' || b.fav === 'music' || !b.fav;
        const size = script ? 31 : b.fav === 'metro' ? 33 : 25;
        // a sign hidden behind a tree in leaf keeps its name hidden too
        const half = Math.min(b.w - 30, (b.shop ?? '').length * size * 0.68) / 2;
        if (trees.some((t) => Math.abs(t - (b.x + b.w / 2)) < half + 40)) return null;
        return (
          <g key={b.x}>
            <text
              x={b.x + b.w / 2}
              y={GROUND - 163}
              textAnchor="middle"
              fill="#f6f1e4"
              fontFamily={serif ? 'Georgia, serif' : sans}
              fontStyle={script ? 'italic' : undefined}
              fontWeight={700}
              fontSize={size}
              letterSpacing={script || b.fav === 'metro' ? 0 : 1}
              {...fit(b.shop ?? '', size, b.w - 30, script ? 0.55 : 0.68)}
            >
              {b.shop}
            </text>
            {b.fav === 'music' && (
              <text x={b.x + 12 + (b.w - 58) / 2} y={GROUND - 108} textAnchor="middle" fill="#f4e2a8" fontFamily={sans} fontWeight={700} fontSize={13} letterSpacing={2} opacity={0.95}>
                MUSIC SCHOOL
              </text>
            )}
            {b.fav === 'kristapsons' && (
              <text x={b.x + 12 + (b.w - 58) / 2} y={GROUND - 108} textAnchor="middle" fill="#f4efe2" fontFamily={sans} fontWeight={700} fontSize={13} letterSpacing={2} opacity={0.92}>
                SMOKED SALMON
              </text>
            )}
            {b.fav === 'alex' && (
              <text x={b.x + b.w - 50} y={GROUND - 4} textAnchor="middle" fill="#c8202a" fontFamily={sans} fontWeight={700} fontSize={8}>
                OPEN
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
        97
      </text>
      <text x={TTC_STOP} y={GROUND - 123} textAnchor="middle" fill="#222" fontFamily={sans} fontWeight={700} fontSize={7.5}>
        YONGE
      </text>
    </svg>
  );
}
