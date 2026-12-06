/**
 * Everything beyond the outfield: the land, the treeline, the sky, the sun and
 * the stars.
 *
 * The sky is driven by the real solar elevation over the ballpark's location
 * rather than by a day/night flag, because the interesting light is exactly the
 * hour either side of the switch. The sun is drawn where the sun actually is,
 * and the stars come out when they actually would.
 *
 * The park is assumed to face east-north-east, which is what the rulebook
 * recommends so a batter isn't staring into the evening sun. That bearing is
 * what turns a solar azimuth into a direction in the field's own coordinates.
 */

import type { WeatherNow } from '@baseball/shared';
import { daylightFactor, daylightPhase, solarPosition, starVisibility } from '@baseball/shared';

import type { Projector } from './projection.js';
import { isVisible } from './projection.js';
import { mix } from './stadium.js';

/** Compass bearing of the line from home plate to centre field, degrees. */
const FIELD_BEARING = 65;

export interface SkyState {
  elevation: number;
  azimuth: number;
  phase: ReturnType<typeof daylightPhase>;
  /** 0 at night, 1 in full day. */
  daylight: number;
  /** 0 to 1. */
  stars: number;
}

export function skyState(
  latitude: number,
  longitude: number,
  at: Date,
): SkyState {
  const { elevation, azimuth } = solarPosition(latitude, longitude, at);
  return {
    elevation,
    azimuth,
    phase: daylightPhase(elevation),
    daylight: daylightFactor(elevation),
    stars: starVisibility(elevation),
  };
}

/**
 * Screen row where the ground plane meets the sky.
 *
 * Found by projecting a point far enough away that moving it further changes
 * nothing, which is cheaper and less error-prone than re-deriving the camera
 * maths here.
 */
export function horizonY(project: Projector): number {
  const far = project({ x: 0, y: 200_000, z: 0 });
  return Number.isFinite(far.y) ? far.y : 0;
}

// ---------------------------------------------------------------------------
// Sky
// ---------------------------------------------------------------------------

interface SkyBand {
  zenith: string;
  horizon: string;
}

/** Palette anchors for each lighting phase, before weather is applied. */
function bandFor(state: SkyState, darkTheme: boolean): SkyBand {
  switch (state.phase) {
    case 'day':
      return darkTheme
        ? { zenith: '#1d3350', horizon: '#3a5a78' }
        : { zenith: '#5b9bd8', horizon: '#b9d4ea' };
    case 'golden':
      return darkTheme
        ? { zenith: '#1b2436', horizon: '#8a4a2a' }
        : { zenith: '#4a6fa5', horizon: '#e0a06a' };
    case 'civil':
      return darkTheme
        ? { zenith: '#101a2c', horizon: '#43354a' }
        : { zenith: '#2c3f63', horizon: '#8a6b7a' };
    case 'nautical':
      return { zenith: '#080e1c', horizon: '#1b2340' };
    case 'night':
    default:
      return { zenith: '#04060d', horizon: '#0a1020' };
  }
}

export function drawSkyDome(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizon: number,
  state: SkyState,
  weather: WeatherNow | null,
  darkTheme: boolean,
): { zenith: string; horizon: string } {
  const band = bandFor(state, darkTheme);
  let zenith = band.zenith;
  let low = band.horizon;

  if (weather) {
    // Cloud drains colour toward grey; a storm takes it further and darker.
    const overcast = darkTheme ? '#1a1e24' : '#b8bcc2';
    const storm = darkTheme ? '#10131a' : '#8d9298';
    const cloud = Math.min(1, weather.cloudCoverPct / 100);
    const target =
      weather.category === 'thunder' || weather.category === 'rain' ? storm : overcast;
    // Cloud matters most in daylight; at night the sky is dark either way.
    const strength = cloud * (0.35 + 0.55 * state.daylight);
    zenith = mix(zenith, target, strength);
    low = mix(low, target, strength * 0.85);
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, Math.max(horizon, 1));
  gradient.addColorStop(0, zenith);
  gradient.addColorStop(1, low);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, Math.max(0, horizon));

  return { zenith, horizon: low };
}

/**
 * Stars, in screen space above the horizon.
 *
 * The camera never moves, so there is nothing to gain from placing them on a
 * celestial sphere. Positions come from a seeded hash rather than Math.random so
 * the same stars are in the same places every frame; only their twinkle varies.
 */
export function drawStars(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizon: number,
  visibility: number,
  timeMs: number,
): void {
  if (visibility <= 0.01 || horizon <= 0) return;

  const count = 220;
  ctx.save();
  ctx.fillStyle = '#ffffff';

  for (let i = 0; i < count; i++) {
    const sx = ((i * 7919 + 104729) % 233280) / 233280;
    const sy = ((i * 6151 + 49157) % 233280) / 233280;
    const mag = ((i * 3571 + 15013) % 233280) / 233280;

    const x = sx * w;
    // Denser toward the top; the band just above the horizon stays clearer.
    const y = sy * sy * horizon;

    // Slow, per-star twinkle.
    const twinkle = 0.75 + 0.25 * Math.sin(timeMs / 900 + i * 1.7);
    ctx.globalAlpha = visibility * (0.25 + mag * 0.75) * twinkle;
    const r = mag > 0.92 ? 1.6 : mag > 0.7 ? 1.1 : 0.8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * The sun, placed where it actually is over the ballpark.
 *
 * Solar azimuth is a compass bearing; the field's own +y axis points along
 * FIELD_BEARING, so the difference is the angle in field coordinates.
 */
export function drawSun(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  state: SkyState,
  weather: WeatherNow | null,
): void {
  if (state.elevation < -2) return;

  const bearing = ((state.azimuth - FIELD_BEARING) * Math.PI) / 180;
  const elevation = (state.elevation * Math.PI) / 180;
  const distance = 40_000;

  const q = project({
    x: Math.sin(bearing) * Math.cos(elevation) * distance,
    y: Math.cos(bearing) * Math.cos(elevation) * distance,
    z: Math.sin(elevation) * distance,
  });
  if (!isVisible(q)) return;

  // Thick cloud hides it entirely, which is honest: you cannot see the sun
  // through an overcast sky.
  const cloud = weather ? Math.min(1, weather.cloudCoverPct / 100) : 0;
  const alpha = Math.max(0, 1 - cloud * 1.15);
  if (alpha <= 0.02) return;

  // Low sun reddens, as it does through more atmosphere.
  const low = Math.max(0, Math.min(1, (8 - state.elevation) / 12));
  const core = mix('#fff6d8', '#ff9a4d', low);

  ctx.save();
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(q.x, q.y, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(q.x, q.y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Land and trees
// ---------------------------------------------------------------------------

/**
 * The ground beyond the outfield.
 *
 * Fills from the horizon down, so the park sits in open country rather than
 * floating on the page. Daylight controls how much of the grass colour survives.
 */
export function drawLand(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizon: number,
  grass: string,
  daylight: number,
): string {
  // Distant land reads darker and flatter than the lit infield.
  const far = mix(mix(grass, '#0a0f0c', 0.45), '#05070a', 1 - daylight);
  const gradient = ctx.createLinearGradient(0, Math.max(0, horizon), 0, h);
  gradient.addColorStop(0, far);
  gradient.addColorStop(1, mix(far, grass, 0.55));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, Math.max(0, horizon - 1), w, h);
  return far;
}

type TreeKind = 'spruce' | 'pine' | 'maple' | 'birch';

interface Tree {
  angle: number;
  distance: number;
  height: number;
  width: number;
  kind: TreeKind;
  /** Slight per-tree tint variation, -1 to 1. */
  shade: number;
  lean: number;
}

let treeCache: Tree[] | null = null;

/**
 * A ring of trees around the park.
 *
 * Generated once from a seeded sequence and placed in world space, so
 * perspective does the work: trees out past centre field are small and high,
 * ones behind the foul poles are large and low. A screen-space silhouette would
 * have to fake that and would fake it wrong.
 */
function trees(): Tree[] {
  if (treeCache) return treeCache;

  const out: Tree[] = [];
  // Deterministic sequence — the treeline should not reshuffle every frame.
  let seed = 20260808;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Eastern Ontario bush: mostly conifer, with hardwoods and the odd birch.
  const KINDS: TreeKind[] = ['spruce', 'spruce', 'pine', 'maple', 'maple', 'birch'];

  for (let i = 0; i < 320; i++) {
    const r = rand();
    const kind = KINDS[Math.floor(rand() * KINDS.length)] ?? 'spruce';
    out.push({
      // Wrap well past the foul poles so the corners of the frame are filled.
      angle: -115 + rand() * 230,
      distance: 500 + r * 950,
      height: (kind === 'birch' ? 26 : 34) + rand() * (kind === 'spruce' ? 52 : 38),
      width: 13 + rand() * 20,
      kind,
      shade: rand() * 2 - 1,
      lean: (rand() - 0.5) * 0.16,
    });
  }

  // Painter's algorithm: far trees first.
  out.sort((a, b) => b.distance - a.distance);
  treeCache = out;
  return out;
}

export function drawTreeline(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  grass: string,
  daylight: number,
): void {
  // Silhouettes: barely more than black at night, dark green by day.
  const near = mix('#050806', mix(grass, '#12200f', 0.72), daylight);
  const far = mix('#04060a', mix(grass, '#1b2a1c', 0.6), daylight);
  const trunk = mix('#04050a', '#2a2015', daylight);
  const birchTrunk = mix('#0a0c10', '#cfd3c8', daylight);

  for (const tree of trees()) {
    const rad = (tree.angle * Math.PI) / 180;
    const x = Math.sin(rad) * tree.distance;
    const y = Math.cos(rad) * tree.distance;

    const base = project({ x, y, z: 0 });
    const top = project({ x, y, z: tree.height });
    if (!isVisible(base) || !isVisible(top)) continue;

    const heightPx = base.y - top.y;
    if (heightPx < 1.5) continue;
    const halfWidth = Math.max(
      0.8,
      ((tree.width / 2) * heightPx) / Math.max(1, tree.height),
    );

    // Depth separation plus a little per-tree variation, so the line reads as
    // woodland rather than as one stamp repeated.
    const body = mix(
      tree.distance < 900 ? near : far,
      tree.shade > 0 ? '#ffffff' : '#000000',
      Math.abs(tree.shade) * 0.09,
    );
    // Lean shifts the crown without moving the base.
    const tipX = base.x + tree.lean * heightPx * 0.35;

    // Trunks only show once a tree is big enough for them to read.
    if (heightPx > 14) {
      ctx.fillStyle = tree.kind === 'birch' ? birchTrunk : trunk;
      const tw = Math.max(1, halfWidth * (tree.kind === 'birch' ? 0.16 : 0.2));
      ctx.fillRect(base.x - tw / 2, base.y - heightPx * 0.42, tw, heightPx * 0.42);
    }

    ctx.fillStyle = body;
    ctx.beginPath();

    if (tree.kind === 'spruce' || tree.kind === 'pine') {
      // Stacked skirts, narrowing toward the tip — a conifer's real profile.
      const tiers = tree.kind === 'spruce' ? 4 : 3;
      const baseY = base.y - heightPx * (tree.kind === 'pine' ? 0.34 : 0.12);
      for (let t = 0; t < tiers; t++) {
        const f = t / tiers;
        const nf = (t + 1) / tiers;
        const spread = halfWidth * (1 - f * 0.72);
        const yLo = baseY - heightPx * f * 0.78;
        const yHi = baseY - heightPx * nf * 0.86;
        const cx = base.x + (tipX - base.x) * nf;
        ctx.moveTo(cx - spread, yLo);
        ctx.lineTo(cx, yHi);
        ctx.lineTo(cx + spread, yLo);
        ctx.closePath();
      }
    } else if (tree.kind === 'birch') {
      // Narrow, upright crown.
      ctx.ellipse(
        tipX,
        base.y - heightPx * 0.68,
        halfWidth * 0.55,
        heightPx * 0.34,
        tree.lean,
        0,
        Math.PI * 2,
      );
    } else {
      // Hardwood: three overlapping lobes make a believable canopy.
      ctx.ellipse(tipX, base.y - heightPx * 0.68, halfWidth * 0.92, heightPx * 0.32, 0, 0, Math.PI * 2);
      ctx.ellipse(tipX - halfWidth * 0.5, base.y - heightPx * 0.54, halfWidth * 0.6, heightPx * 0.22, 0, 0, Math.PI * 2);
      ctx.ellipse(tipX + halfWidth * 0.52, base.y - heightPx * 0.56, halfWidth * 0.58, heightPx * 0.23, 0, 0, Math.PI * 2);
    }

    ctx.fill();
  }
}
