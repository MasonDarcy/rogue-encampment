import { LINES, allStations, type Line, type LineId } from '../../lib/network';
import { rng } from '../../lib/rng';

/*
 * The diorama's world: the city laid out on isometric 2:1 tiles, after the
 * forest on Mason's page (c:/dev/mason).
 *
 * The schematic grid of lib/network (x east, y north, about a station apart)
 * becomes ground tiles, two to a grid unit, with north up and to the right.
 * On the ground: Lake Ontario, the Humber and the Don, parks and ravines, and
 * a downtown of small buildings by the lake. On that: every line as raised
 * track, the stations, and the scenery, placed from fixed seeds so the city
 * looks the same on every visit. Nothing tall stands in front of a track, so a
 * train never seems to pass through a tree.
 *
 * Distances along the lines stay in grid units, for the trains.
 */

export const TW = 56;
export const TH = 28;
/**
 * Tiles per grid unit. Three spreads the stations well apart while the trees,
 * buildings and landmarks keep their size, so the city has room to breathe.
 */
export const K = 3;
/** Scenery counts grow with the board's area, and spacings in grid units shrink, as K grows from 2. */
const AREA = (K / 2) ** 2;
const SPACE = 2 / K;
export const BOARD = { x0: -21, x1: 16, y0: -8.5, y1: 18.5 };
/** Thickness of the board's edge. */
export const SLAB = 34;

const LU = (BOARD.x1 - BOARD.x0) * K;
const LV = (BOARD.y1 - BOARD.y0) * K;
/** Room around the board: above for the tallest trees at the back, and at the sides. */
const PAD_TOP = 300;
const PAD = 40;
const OX = LV * (TW / 2) + PAD;
export const SCENE_W = (LU + LV) * (TW / 2) + PAD * 2;
export const SCENE_H = (LU + LV) * (TH / 2) + SLAB + PAD_TOP + PAD;

/** Ground (u, v) in tiles to the scene. */
export function iso(u: number, v: number) {
  return { x: OX + ((u - v) * TW) / 2, y: PAD_TOP + ((u + v) * TH) / 2 };
}
/** Grid (x east, y north) to ground (u, v). */
export const ground = (x: number, y: number) => ({ u: (x - BOARD.x0) * K, v: (BOARD.y1 - y) * K });
/** Grid straight to the scene. */
export const at = (x: number, y: number) => {
  const g = ground(x, y);
  return iso(g.u, g.v);
};

/* ── land and water ─────────────────────────────────────────────── */

export const shoreY = (x: number) => -6.75 + 0.18 * Math.sin(x * 0.9) + (x > 6 ? (x - 6) * 0.14 : 0);
const humberX = (y: number) => -12.6 + 0.4 * Math.sin(y / 1.7);
const donX = (y: number) => 3.6 + 0.45 * Math.sin(y / 2);
const RIVER = 0.42;

export type TileKind = 'grass' | 'park' | 'water' | 'shore' | 'paved';

export function landAt(x: number, y: number): TileKind {
  if (y < shoreY(x)) return 'water';
  if (Math.abs(x - humberX(y)) < RIVER || (y < 12.5 && Math.abs(x - donX(y)) < RIVER)) return 'water';
  if (y < shoreY(x) + 0.35) return 'shore';
  if (Math.abs(x - humberX(y)) < RIVER + 0.35 || (y < 12.5 && Math.abs(x - donX(y)) < RIVER + 0.35)) return 'shore';
  // Toronto Islands, out in the lake
  if (x > -1.6 && x < 0.8 && y > -7.8 && y < -7.15) return 'park';
  if (Math.abs(x - humberX(y)) < 1.6 || (y < 12.5 && Math.abs(x - donX(y)) < 1.5)) return 'park';
  if (x > -10.8 && x < -9.1 && y > -2.8 && y < -0.4) return 'park'; // High Park
  if (x > -1.8 && x < 1.8 && y > -6.2 && y < -2.6) return 'paved'; // downtown
  return 'grass';
}

const isWater = (x: number, y: number) => landAt(x, y) === 'water';

export interface Tile {
  x: number;
  y: number;
  kind: TileKind;
  shade: number;
}

/* ── tracks ─────────────────────────────────────────────────────── */

export interface TrackLine {
  line: Line;
  /** Points in grid units, nudged apart where two lines share a stretch. */
  pts: { x: number; y: number }[];
  /** Distance along the line at each station, in grid units. */
  cum: number[];
}

/** Where two lines run between the same two stations, each is moved this far to its side. */
const SHARED_NUDGE = 0.2;

function buildTracks(): TrackLine[] {
  const key = (a: string, b: string) => [a, b].sort().join('|');
  const used = new Map<string, LineId[]>();
  for (const l of LINES) {
    for (let i = 1; i < l.stations.length; i++) {
      const k = key(l.stations[i - 1].name, l.stations[i].name);
      used.set(k, [...(used.get(k) ?? []), l.id]);
    }
  }
  return LINES.map((line) => {
    const pts = line.stations.map((st, i) => {
      // Nudge a station sideways if a segment beside it is shared with another line.
      let dx = 0;
      let dy = 0;
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= line.stations.length) continue;
        const other = line.stations[j];
        const share = used.get(key(st.name, other.name)) ?? [];
        if (share.length < 2) continue;
        const sx = other.x - st.x;
        const sy = other.y - st.y;
        const len = Math.hypot(sx, sy) || 1;
        const side = share.indexOf(line.id) === 0 ? 1 : -1;
        dx = (-sy / len) * SHARED_NUDGE * side;
        dy = (sx / len) * SHARED_NUDGE * side;
      }
      return { x: st.x + dx, y: st.y + dy };
    });
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { line, pts, cum };
  });
}

/** The point and direction at a distance along a line's track, in grid units. */
export function alongTrack(t: TrackLine, dist: number) {
  const d = Math.max(0, Math.min(t.cum[t.cum.length - 1], dist));
  let i = 0;
  while (i < t.cum.length - 2 && t.cum[i + 1] < d) i++;
  const a = t.pts[i];
  const b = t.pts[i + 1];
  const seg = t.cum[i + 1] - t.cum[i] || 1;
  const f = (d - t.cum[i]) / seg;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, hx: (b.x - a.x) / seg, hy: (b.y - a.y) / seg };
}

/* ── the trains' path: out on one side, round a loop, back on the other ── */

/** Trains going out run this far to one side of the track's centre, trains coming back the other. */
export const LANE = 0.1;

type Pt2 = { x: number; y: number };

/** A point on a cubic Bézier curve. */
const bez = (a: Pt2, b: Pt2, c: Pt2, d: Pt2, f: number): Pt2 => {
  const g = 1 - f;
  return {
    x: g * g * g * a.x + 3 * g * g * f * b.x + 3 * g * f * f * c.x + f * f * f * d.x,
    y: g * g * g * a.y + 3 * g * g * f * b.y + 3 * g * f * f * c.y + f * f * f * d.y,
  };
};

/**
 * The turn at one end of a run, in grid units: from the lane arriving at distance `d`
 * along the track, out past it and round to the lane going back. `outward` is +1 at the
 * far end of the line and -1 at its start. A big turn is the balloon loop drawn at the
 * end of every line; a small one is a tight turn-back within the track, for a train
 * that has to turn short of a closed stretch.
 */
export function turnLoop(t: TrackLine, d: number, outward: 1 | -1, big: boolean): Pt2[] {
  const p = alongTrack(t, d);
  const u = { x: p.hx * outward, y: p.hy * outward };
  const n = { x: -u.y, y: u.x };
  const P0 = { x: p.x + n.x * LANE, y: p.y + n.y * LANE };
  const P3 = { x: p.x - n.x * LANE, y: p.y - n.y * LANE };
  const out: Pt2[] = [];
  if (!big) {
    // a tight hairpin within the track's own width
    const A = { x: p.x + u.x * 0.28, y: p.y + u.y * 0.28 };
    for (let i = 1; i <= 10; i++) out.push(bez(P0, { x: P0.x + u.x * 0.14, y: P0.y + u.y * 0.14 }, { x: A.x + n.x * LANE, y: A.y + n.y * LANE }, A, i / 10));
    for (let i = 1; i < 10; i++) out.push(bez(A, { x: A.x - n.x * LANE, y: A.y - n.y * LANE }, { x: P3.x + u.x * 0.14, y: P3.y + u.y * 0.14 }, P3, i / 10));
    return out;
  }
  // A balloon loop: a gentle S-bend out from the lane, a half circle, and an S-bend back in.
  const R = 0.5;
  const S = 0.7;
  const C = { x: p.x + u.x * S, y: p.y + u.y * S };
  const B1 = { x: C.x + n.x * R, y: C.y + n.y * R };
  const B2 = { x: C.x - n.x * R, y: C.y - n.y * R };
  const h = S / 2;
  for (let i = 1; i <= 12; i++) out.push(bez(P0, { x: P0.x + u.x * h, y: P0.y + u.y * h }, { x: B1.x - u.x * h, y: B1.y - u.y * h }, B1, i / 12));
  for (let i = 1; i < 24; i++) {
    const ang = Math.PI / 2 - (Math.PI * i) / 24; // from the left side, over the far end, to the right
    out.push({ x: C.x + (u.x * Math.cos(ang) + n.x * Math.sin(ang)) * R, y: C.y + (u.y * Math.cos(ang) + n.y * Math.sin(ang)) * R });
  }
  for (let i = 0; i < 12; i++) out.push(bez(B2, { x: B2.x - u.x * h, y: B2.y - u.y * h }, { x: P3.x + u.x * h, y: P3.y + u.y * h }, P3, i / 12));
  return out;
}

/** One point of a train's path: where it is, and where on the track that is (`dir` 0 in a turn). */
export interface PathPt {
  x: number;
  y: number;
  d: number;
  dir: 1 | -1 | 0;
}

/**
 * The closed path the trains run round between two stations: out along one lane,
 * round the turn at the far end, back along the other lane and round the turn at the
 * near end. Turns at the ends of the line are the big loops; elsewhere, small ones.
 */
export function trainPath(t: TrackLine, range: [number, number]): { pts: PathPt[]; cum: number[] } {
  const lo = t.cum[range[0]];
  const hi = t.cum[range[1]];
  const last = t.cum.length - 1;
  const pts: PathPt[] = [];
  const step = 0.04;
  for (let d = lo; d <= hi + 1e-6; d += step) {
    const p = alongTrack(t, Math.min(d, hi));
    pts.push({ x: p.x - p.hy * LANE, y: p.y + p.hx * LANE, d: Math.min(d, hi), dir: 1 });
  }
  const [loopLo, loopHi] = hasLoop(t);
  for (const q of turnLoop(t, hi, 1, range[1] === last && loopHi)) pts.push({ ...q, d: hi, dir: 0 });
  for (let d = hi; d >= lo - 1e-6; d -= step) {
    const p = alongTrack(t, Math.max(d, lo));
    pts.push({ x: p.x + p.hy * LANE, y: p.y - p.hx * LANE, d: Math.max(d, lo), dir: -1 });
  }
  for (const q of turnLoop(t, lo, -1, range[0] === 0 && loopLo)) pts.push({ ...q, d: lo, dir: 0 });
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  // close the loop back to the start
  cum.push(cum[cum.length - 1] + Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y));
  return { pts, cum };
}

/**
 * Which ends of a line have a balloon loop: those that are not also another line's
 * station, where a loop would run across the other line (Sheppard-Yonge, Finch West,
 * Kennedy). There the trains make the tight turn-back instead.
 */
function hasLoop(t: TrackLine): [boolean, boolean] {
  const shared = (name: string) => LINES.some((l) => l.id !== t.line.id && l.stations.some((st) => st.name === name));
  const st = t.line.stations;
  return [!shared(st[0].name), !shared(st[st.length - 1].name)];
}

/** The balloon loops at the ends of a line, as drawn: each from one lane round to the other. */
export const endLoops = (t: TrackLine): Pt2[][] => {
  const [lo, hi] = hasLoop(t);
  return [lo ? turnLoop(t, 0, -1, true) : null, hi ? turnLoop(t, t.cum[t.cum.length - 1], 1, true) : null].filter((l): l is Pt2[] => l !== null);
};

/* ── scenery ────────────────────────────────────────────────────── */

export type ThingKind =
  | 'broad'
  | 'cedar'
  | 'lantern'
  | 'boulder'
  | 'fern'
  | 'stack'
  | 'building'
  | 'tower'
  | 'home'
  | 'landmark'
  | 'flowers'
  | 'hay'
  | 'fence'
  | 'flock'
  | 'barn';

export interface Thing {
  kind: ThingKind;
  /** Grid position. */
  x: number;
  y: number;
  /** Height for trees and buildings (scene units); a scale for the rest. */
  size: number;
  seed: number;
  /** For a home: whose it is, which picks its look. */
  who?: 'mason' | 'jane';
  /** For a landmark: which one. */
  which?: Landmark;
}

export type Landmark = 'tsp' | 'dome';

export interface StationSpot {
  name: string;
  lines: LineId[];
  /** Grid position of the station's centre, and its platform's along-track direction and side. */
  x: number;
  y: number;
  hx: number;
  hy: number;
  side: 1 | -1;
  /** How much further out than usual the platform stands, to keep clear of a neighbouring line. */
  shift: number;
  /** How far along the track from the station the platform's centre is, clear of a crossing line. */
  slide: number;
  major: boolean;
  /** No platform is drawn: there is no room for one clear of the tracks. */
  bare: boolean;
  /** Where its name tag's centre sits, in scene units from the track point: placed to cover as little track as it can. */
  label: { dx: number; dy: number };
}

export interface World {
  tiles: Tile[];
  tracks: TrackLine[];
  stations: StationSpot[];
  things: Thing[];
  /** Lantern flames, in scene units, for the flicker at night. */
  lights: { x: number; y: number }[];
  /** The homes and landmarks, for their name tags: the top of each building, in scene units. */
  homes: { who: string; label: string; x: number; y: number; landmark?: boolean }[];
  /** Rooftops a bird can land on, in scene units. */
  perches: { x: number; y: number }[];
}

/** How tall, in scene units, something of this kind stands: for keeping it out of the trains' way. */
function heightOf(kind: ThingKind, size: number) {
  switch (kind) {
    case 'broad':
    case 'cedar':
    case 'building':
    case 'tower':
    case 'home':
    case 'landmark':
    case 'barn':
      return size;
    case 'lantern':
      return 62 * size;
    case 'stack':
      return 58 * size;
    case 'boulder':
      return 26 * size;
    default:
      return 18 * size;
  }
}
const widthOf = (kind: ThingKind, size: number) =>
  kind === 'landmark' || kind === 'barn'
    ? 90
    : kind === 'home'
    ? size * 0.45
    : kind === 'broad' ? size * 0.5 : kind === 'cedar' ? size * 0.22 : kind === 'building' ? 46 : kind === 'tower' ? 26 : 28 * size;

/** Stations drawn without a platform, only their name. */
const NO_PLATFORM = new Set(['Bloor-Yonge']);

export function buildWorld(): World {
  const r = rng(51015);
  const tracks = buildTracks();

  const tiles: Tile[] = [];
  for (let u = 0; u < LU; u++) {
    for (let v = 0; v < LV; v++) {
      const x = BOARD.x0 + (u + 0.5) / K;
      const y = BOARD.y1 - (v + 0.5) / K;
      tiles.push({ x, y, kind: landAt(x, y), shade: r() });
    }
  }

  const place = (kind: ThingKind, n: number, size: () => number, gap: number, where: (x: number, y: number) => boolean, tries = 60) => {
    for (let k = 0, placed = 0; placed < n && k < n * tries; k++) {
      const x = BOARD.x0 + 0.4 + r() * (BOARD.x1 - BOARD.x0 - 0.8);
      const y = BOARD.y0 + 0.4 + r() * (BOARD.y1 - BOARD.y0 - 0.8);
      const land = landAt(x, y);
      if (land === 'water' || land === 'shore') continue;
      if (!where(x, y) || !free(x, y, gap * SPACE) || nearTrack(x, y, 0.45) || nearStation(x, y, 0.6)) continue;
      const sz = size();
      if (blocksTrack(kind, x, y, sz)) continue;
      things.push({ kind, x, y, size: sz, seed: Math.floor(r() * 1e9) });
      placed++;
    }
  };

  // Every bit of track, sampled finely, on the scene: for keeping tall things from standing in front.
  const samples: { x: number; y: number; gx: number; gy: number }[] = [];
  for (const t of tracks) {
    const end = t.cum[t.cum.length - 1];
    for (let d = 0; d <= end; d += 0.2) {
      const p = alongTrack(t, d);
      const s = at(p.x, p.y);
      samples.push({ x: s.x, y: s.y, gx: p.x, gy: p.y });
    }
    for (const loop of endLoops(t)) {
      for (let i = 0; i < loop.length; i += 3) {
        const s = at(loop[i].x, loop[i].y);
        samples.push({ x: s.x, y: s.y, gx: loop[i].x, gy: loop[i].y });
      }
    }
  }
  // How far a point is from the nearest track's centre line, in grid units, measured exactly.
  const segDist = (x: number, y: number, a: Pt2, b: Pt2) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const f = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(a.x + dx * f - x, a.y + dy * f - y);
  };
  const trackLines = tracks.flatMap((t) => [{ id: t.line.id, main: true, ps: t.pts }, ...endLoops(t).map((ps) => ({ id: t.line.id, main: false, ps }))]);
  /** Distance to the nearest track, leaving out one line's own main track if asked. */
  const trackDist = (x: number, y: number, skip?: LineId) =>
    Math.min(
      ...trackLines
        .filter((l) => !(l.main && l.id === skip))
        .map(({ ps }) => ps.slice(1).reduce((m, b, i) => Math.min(m, segDist(x, y, ps[i], b)), Infinity)),
    );
  const nearTrack = (x: number, y: number, gap: number) => samples.some((s) => Math.abs(s.gx - x) < gap && Math.abs(s.gy - y) < gap && Math.hypot(s.gx - x, s.gy - y) < gap);
  const blocksTrack = (kind: ThingKind, x: number, y: number, size: number) => {
    const base = at(x, y);
    const h = heightOf(kind, size);
    const w = widthOf(kind, size);
    return samples.some((s) => s.y < base.y + 4 && s.y > base.y - h - 10 && Math.abs(s.x - base.x) < w / 2 + 14);
  };

  const things: Thing[] = [];
  const free = (x: number, y: number, gap: number) => things.every((o) => Math.hypot(o.x - x, o.y - y) > gap);
  const stationsList = allStations();
  const nearStation = (x: number, y: number, gap: number) => stationsList.some((s) => Math.hypot(s.x - x, s.y - y) < gap);

  // Downtown: the CN Tower by the lake, and a cluster of buildings around Union and King.
  things.push({ kind: 'tower', x: -1.55, y: -6.25, size: 300, seed: 1 });

  // The two homes: Mason's, a small low-rise north of Bloor just west of the line up
  // from Spadina, and Jane's,
  // a taller building on the northeast corner of Yonge and Eglinton. Each starts at
  // its corner and is nudged away only as far as it takes to keep clear of the
  // tracks, the stations and the water. They are drawn in their own layer above
  // the trains (see HomesArt), so they may stand in front of a track: a train
  // behind Jane's building disappears behind it, as it should.
  const homes: World['homes'] = [];
  const placeHome = (who: 'mason' | 'jane', label: string, x: number, y: number, size: number, steps: [number, number][]) => {
    for (const [dx, dy] of [[0, 0], ...steps]) {
      const hx = x + dx;
      const hy = y + dy;
      const land = landAt(hx, hy);
      if (land === 'water' || land === 'shore' || nearTrack(hx, hy, 0.45) || nearStation(hx, hy, 0.55)) continue;
      things.push({ kind: 'home', x: hx, y: hy, size, seed: who === 'mason' ? 7 : 11, who });
      const top = at(hx, hy);
      homes.push({ who, label, x: top.x, y: top.y - size - 18 });
      return;
    }
  };
  const nudges = (ax: number, ay: number): [number, number][] => Array.from({ length: 14 }, (_, i) => [ax * (i + 1) * 0.15, ay * (i + 1) * 0.15]);
  // Mason's has no name tag; Jane's does.
  placeHome('mason', '', -2.9, 1.0, 72, nudges(-0.4, 1));
  // East of the corner, so the Yonge line north of Eglinton passes behind her roof, not her front door.
  placeHome('jane', '', 2.6, 6.9, 112, nudges(0.6, 1));

  // A few landmarks, drawn in the same layer as the homes and placed the same way:
  // Casa Loma on its rise above Davenport, east of the line up from Dupont; Roy
  // Thomson Hall, the Toronto Symphony's home, downtown by St Andrew; and Trinity-
  // St. Paul's, Tafelmusik's home, on Bloor between Bathurst and Spadina.
  const placeLandmark = (which: Landmark, label: string, x: number, y: number, size: number, steps: [number, number][]) => {
    for (const [dx, dy] of [[0, 0], ...steps]) {
      const lx = x + dx;
      const ly = y + dy;
      const land = landAt(lx, ly);
      if (land === 'water' || land === 'shore' || nearTrack(lx, ly, 0.45) || nearStation(lx, ly, 0.55) || !free(lx, ly, 0.6)) continue;
      things.push({ kind: 'landmark', x: lx, y: ly, size, seed: 3, which });
      return;
    }
  };
  placeLandmark('tsp', "Trinity-St. Paul's · Tafelmusik", -2.55, -0.6, 78, nudges(-0.2, -0.6));
  // The SkyDome, beside the CN Tower by the lake.
  placeLandmark('dome', 'SkyDome', -2.55, -6.05, 40, nudges(-0.3, 0.2));
  place('building', Math.round(26 * AREA), () => 40 + r() * 120, 0.42, (x, y) => landAt(x, y) === 'paved', 200);

  // Woods thick in the ravines and parks, thinner across the rest of the city.
  const inPark = (x: number, y: number) => landAt(x, y) === 'park';
  place('broad', Math.round(150 * AREA), () => 90 + r() * 70, 0.5, inPark);
  place('cedar', Math.round(40 * AREA), () => 120 + r() * 70, 0.5, inPark);
  place('broad', Math.round(80 * AREA), () => 80 + r() * 60, 0.8, (x, y) => landAt(x, y) === 'grass');
  place('cedar', Math.round(15 * AREA), () => 110 + r() * 60, 0.9, (x, y) => landAt(x, y) === 'grass');
  // The open grass is farmland and meadow: a few barns, rail fences, hay bales, sheep
  // grazing and patches of wildflowers.
  const onGrass = (x: number, y: number) => landAt(x, y) === 'grass';
  place('barn', Math.round(5 * AREA), () => 30 + r() * 8, 1.4, onGrass, 300);
  place('fence', Math.round(22 * AREA), () => 0.9 + r() * 0.5, 0.7, onGrass);
  place('flock', Math.round(10 * AREA), () => 0.85 + r() * 0.3, 1.0, onGrass);
  place('hay', Math.round(22 * AREA), () => 0.8 + r() * 0.3, 0.5, onGrass);
  place('flowers', Math.round(110 * AREA), () => 0.7 + r() * 0.6, 0.35, (x, y) => landAt(x, y) !== 'paved');
  place('boulder', Math.round(70 * AREA), () => 0.6 + r() * 0.7, 0.5, () => true);
  place('stack', Math.round(14 * AREA), () => 0.7 + r() * 0.4, 0.6, inPark);
  place('fern', Math.round(160 * AREA), () => 0.7 + r() * 0.6, 0.3, () => true);

  // Stations: each platform beside its track on the side away from us, so trains pass in front.
  const stations: StationSpot[] = [];
  const seen = new Set<string>();
  for (const t of tracks) {
    t.line.stations.forEach((st, i) => {
      if (seen.has(st.name)) return;
      seen.add(st.name);
      const p = alongTrack(t, t.cum[i]);
      const lines = stationsList.find((s) => s.name === st.name)?.lines ?? [t.line.id];
      // Away from us means toward the north and west: on screen, up.
      const out = { x: -p.hy, y: p.hx };
      const a = at(p.x + out.x * 0.5, p.y + out.y * 0.5);
      const b = at(p.x - out.x * 0.5, p.y - out.y * 0.5);
      const up: 1 | -1 = a.y < b.y ? 1 : -1;
      const terminus = i === 0 || i === t.line.stations.length - 1;
      const major = lines.length > 1 || terminus;
      // Where two lines run side by side, the usual spot can be on the other line's rails:
      // try the far side, then the near side, then a little further out on each.
      const L = major ? 0.46 : 0.3;
      // A platform may not touch any track's bed (0.34 either side of its centre). Where
      // no spot fits, as at the crossing at Bloor-Yonge, the station has no platform.
      const clear = (side: number, shift: number, slide: number) => {
        const cx = p.x + p.hx * slide - p.hy * side * (0.52 + shift);
        const cy = p.y + p.hy * slide + p.hx * side * (0.52 + shift);
        if (isWater(cx, cy)) return false;
        for (const along of [-L, -L / 2, 0, L / 2, L]) {
          for (const across of [0.38, 0.52, 0.66]) {
            const d = across + shift;
            const qx = p.x + p.hx * (along + slide) - p.hy * side * d;
            const qy = p.y + p.hy * (along + slide) + p.hx * side * d;
            // its own line may come a little closer where it bends; every other track keeps clear
            if (trackDist(qx, qy, t.line.id) < 0.35 || trackDist(qx, qy) < 0.27) return false;
          }
        }
        return true;
      };
      const down = -up as 1 | -1;
      // Beside the station first; failing that (where another line crosses right through
      // it), slid a little way along its own track, away from the crossing.
      const tries: [1 | -1, number, number][] = [0, L + 0.4, -(L + 0.4)].flatMap((sl) =>
        [0, 0.2, 0.35, 0.5, 0.7].flatMap((sh): [1 | -1, number, number][] => [
          [up, sh, sl],
          [down, sh, sl],
        ]),
      );
      // Bloor-Yonge sits on the crossing of Lines 1 and 2, with nowhere tidy to put one.
      const fit = NO_PLATFORM.has(st.name) ? undefined : tries.find(([sd, sh, sl]) => clear(sd, sh, sl));
      const [side, shift, slide] = fit ?? [up, 0, 0];
      stations.push({ name: st.name, lines, x: p.x, y: p.y, hx: p.hx, hy: p.hy, side, shift, slide, major, bare: !fit, label: { dx: 0, dy: -42 } });
    });
  }

  // Name tags. A tag is drawn at a fixed size on screen, so its size in scene units
  // depends on the zoom: this lays them out for about the opening zoom. Each tries a
  // ring of spots around its station, the interchanges and ends of lines first, and
  // takes the one that covers the least track, platform and other tags.
  const LABEL = 1 / (0.72 * 0.62);
  const tagW = (st: StationSpot) => (st.name.length * 7.4 + st.lines.length * 10 + 12) * LABEL;
  const tagH = 16 * LABEL;
  type Box = { x0: number; y0: number; x1: number; y1: number };
  const taken: Box[] = homes
    .filter((h) => h.label)
    .map((h) => ({ x0: h.x - 30 * LABEL, y0: h.y - 18 * LABEL, x1: h.x + 30 * LABEL, y1: h.y }));
  const platformPts = stations.filter((st) => !st.bare).flatMap((st) =>
    [-0.3, 0, 0.3].map((along) => {
      const d = 0.52 + st.shift;
      return at(st.x + st.hx * (along + st.slide) - st.hy * st.side * d, st.y + st.hy * (along + st.slide) + st.hx * st.side * d);
    }),
  );
  // The track, sampled finely, in scene units: both rails of each line, as well as its middle.
  const railPts = tracks.flatMap((t) => {
    const end = t.cum[t.cum.length - 1];
    const pts: { x: number; y: number }[] = [];
    for (let d = 0; d <= end; d += 0.04) {
      const q = alongTrack(t, d);
      for (const off of [-0.18, 0, 0.18]) pts.push(at(q.x - q.hy * off, q.y + q.hx * off));
    }
    for (const loop of endLoops(t)) for (const q of loop) pts.push(at(q.x, q.y));
    return pts;
  });
  const order = [...stations].sort((a, b) => Number(b.major) - Number(a.major));
  for (const st of order) {
    const p = at(st.x, st.y);
    const w = tagW(st);
    const h = tagH;
    const ring: [number, number][] = [];
    for (const far of [1, 1.7]) {
      ring.push(
        [0, -(30 * far + h / 2)],
        [w / 2 + 14 * far, -(18 * far + h / 2)],
        [-(w / 2 + 14 * far), -(18 * far + h / 2)],
        [w / 2 + 22 * far, 0],
        [-(w / 2 + 22 * far), 0],
        [w / 2 + 14 * far, 18 * far + h / 2],
        [-(w / 2 + 14 * far), 18 * far + h / 2],
        [0, 30 * far + h / 2],
      );
    }
    let best = ring[0];
    let bestScore = Infinity;
    ring.forEach(([dx, dy], k) => {
      const box = { x0: p.x + dx - w / 2 - 4, y0: p.y + dy - h / 2 - 4, x1: p.x + dx + w / 2 + 4, y1: p.y + dy + h / 2 + 4 };
      const inside = (q: { x: number; y: number }) => q.x > box.x0 && q.x < box.x1 && q.y > box.y0 && q.y < box.y1;
      let score = k * 2;
      for (const q of railPts) if (inside(q)) score += 1;
      for (const q of platformPts) if (inside(q)) score += 10;
      for (const t of taken) if (box.x0 < t.x1 && box.x1 > t.x0 && box.y0 < t.y1 && box.y1 > t.y0) score += 60;
      if (score < bestScore) {
        bestScore = score;
        best = [dx, dy];
      }
    });
    st.label = { dx: best[0], dy: best[1] };
    taken.push({ x0: p.x + best[0] - w / 2, y0: p.y + best[1] - h / 2, x1: p.x + best[0] + w / 2, y1: p.y + best[1] + h / 2 });
  }

  // Lanterns at about one station in three, at the end of the platform.
  for (const st of stations) {
    if (r() > 0.35 || st.bare) continue;
    const out = { x: -st.hy * st.side, y: st.hx * st.side };
    const x = st.x + out.x * (0.62 + st.shift) + st.hx * (0.75 + st.slide);
    const y = st.y + out.y * (0.62 + st.shift) + st.hy * (0.75 + st.slide);
    if (!isWater(x, y) && !blocksTrack('lantern', x, y, 0.8)) things.push({ kind: 'lantern', x, y, size: 0.8, seed: 0 });
  }
  place('lantern', Math.round(30 * AREA), () => 0.8 + r() * 0.25, 0.8, inPark);

  // Back to front, so nearer things are drawn over further ones.
  things.sort((p, q) => at(p.x, p.y).y - at(q.x, q.y).y);

  const lights = things
    .filter((o) => o.kind === 'lantern')
    .map((o) => {
      const s = at(o.x, o.y);
      return { x: s.x, y: s.y - 39 * o.size };
    });

  // Where the blue jay may land: the rooftops downtown, the CN Tower's pod, the top of
  // the SkyDome, the church, the barns and Mason's roof. Jane's roof is left out, as
  // her name tag would hide the bird.
  const perches = things.flatMap((o) => {
    const p = at(o.x, o.y);
    if (o.kind === 'building') return [{ x: p.x, y: p.y - o.size - 11 }];
    if (o.kind === 'tower') return [{ x: p.x + 9, y: p.y - o.size * 0.7 }];
    if (o.kind === 'home' && o.who === 'mason') return [{ x: p.x, y: p.y - o.size - 13 }];
    if (o.kind === 'landmark' && o.which === 'dome') return [{ x: p.x, y: p.y - 66 }];
    if (o.kind === 'landmark' && o.which === 'tsp') return [{ x: p.x + 8, y: p.y - 44 }];
    if (o.kind === 'barn') return [{ x: p.x, y: p.y - o.size - 22 }];
    return [];
  });

  return { tiles, tracks, stations, things, lights, homes, perches };
}
