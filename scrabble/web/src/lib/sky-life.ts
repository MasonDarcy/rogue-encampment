/**
 * The moving parts of the sky and the land around the park: clouds, birds, a
 * river, and an airship carrying the air-quality board.
 *
 * These are separated from `scenery.ts` because of how they are drawn rather
 * than what they are. Everything in scenery is static for twenty seconds at a
 * time and lives in a cached backdrop; everything here moves every frame, so it
 * is drawn live and kept deliberately cheap — flat fills, no gradients per
 * element, no per-frame allocation beyond a handful of points.
 */

import type { AirQuality, WeatherNow } from '@baseball/shared';
import { aqiBand, uvBand } from '@baseball/shared';

import { LED_ROWS, encodeColumns } from './led-font.js';
import type { Projector } from './projection.js';
import { isVisible } from './projection.js';
import { mix } from './stadium.js';

/** Deterministic hash in [0,1). Keeps every placement stable across frames. */
const hash = (i: number, salt: number): number =>
  (((i * 2654435761 + salt * 40503) >>> 0) % 100000) / 100000;

// ---------------------------------------------------------------------------
// Clouds
// ---------------------------------------------------------------------------

/**
 * Clouds, in screen space above the horizon.
 *
 * Count and opacity follow the real cover fraction, so a clear sky has none and
 * an overcast one is nearly solid. They drift with the real wind: the sign of
 * the crosswind component decides which way, and its strength how fast.
 */
export function drawClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizon: number,
  weather: WeatherNow | null,
  daylight: number,
  timeMs: number,
  darkTheme: boolean,
): void {
  if (!weather || horizon <= 0) return;

  const cover = Math.min(1, weather.cloudCoverPct / 100);
  if (cover < 0.12) return;

  const count = Math.round(cover * 14);
  // Screen +x is toward right field; the bearing is where the wind blows from.
  const windRad = ((weather.windDirectionDeg + 180) * Math.PI) / 180;
  const drift = Math.sin(windRad) * Math.max(4, weather.windKph) * 0.35;

  // Lit from above by day, barely visible at night.
  const stormy = weather.category === 'thunder' || weather.category === 'rain';
  const body = darkTheme
    ? mix('#20262e', stormy ? '#151a20' : '#2b323b', stormy ? 0.6 : 0.2)
    : mix('#ffffff', stormy ? '#8d939b' : '#d6dae0', stormy ? 0.8 : 0.35);

  ctx.save();
  ctx.fillStyle = body;

  for (let i = 0; i < count; i++) {
    const band = hash(i, 3);
    const y = horizon * (0.12 + band * 0.72);
    // Higher clouds are nearer, so they slide faster — cheap parallax.
    const speed = 0.35 + band * 0.9;
    const width = 90 + hash(i, 7) * 190;
    const height = width * (0.16 + hash(i, 11) * 0.12);

    const span = w + width * 2;
    const x = (((hash(i, 13) * span + (timeMs / 1000) * drift * speed) % span) + span) % span - width;

    ctx.globalAlpha = (0.18 + cover * 0.5) * (0.35 + daylight * 0.65);

    // Three overlapping lobes read as a cloud; one ellipse reads as a pill.
    ctx.beginPath();
    ctx.ellipse(x, y, width * 0.5, height, 0, 0, Math.PI * 2);
    ctx.ellipse(x - width * 0.26, y + height * 0.22, width * 0.3, height * 0.72, 0, 0, Math.PI * 2);
    ctx.ellipse(x + width * 0.3, y + height * 0.16, width * 0.34, height * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Birds
// ---------------------------------------------------------------------------

/**
 * A few birds, drifting across the sky.
 *
 * They stay in daylight and keep out of heavy weather, which is both what birds
 * do and a convenient way to avoid drawing them into a downpour.
 */
export function drawBirds(
  ctx: CanvasRenderingContext2D,
  w: number,
  horizon: number,
  weather: WeatherNow | null,
  daylight: number,
  timeMs: number,
  ink: string,
): void {
  if (daylight < 0.25 || horizon <= 0) return;
  if (weather && (weather.category === 'thunder' || weather.precipitationMm > 2)) return;

  const flock = 9;
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.45 * daylight;

  for (let i = 0; i < flock; i++) {
    const lane = hash(i, 17);
    const speed = 14 + hash(i, 19) * 22;
    const span = w + 160;
    const x = (((hash(i, 23) * span + (timeMs / 1000) * speed) % span) + span) % span - 80;
    // Gentle bobbing, so the flock isn't a rigid line.
    const y = horizon * (0.15 + lane * 0.5) + Math.sin(timeMs / 1400 + i) * 6;

    const size = 3 + hash(i, 29) * 3.5;
    // Wings flap out of phase per bird.
    const flap = Math.sin(timeMs / 220 + i * 1.9) * 0.5 + 0.5;
    const lift = size * (0.35 + flap * 0.55);

    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.quadraticCurveTo(x - size * 0.4, y - lift, x, y);
    ctx.quadraticCurveTo(x + size * 0.4, y - lift, x + size, y);
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// River
// ---------------------------------------------------------------------------

/** Sampled once; the river does not move. */
let riverCache: Array<{ x: number; y: number; width: number }> | null = null;

function riverCourse(): Array<{ x: number; y: number; width: number }> {
  if (riverCache) return riverCache;

  const out: Array<{ x: number; y: number; width: number }> = [];
  // A course that crosses behind the park from left to right, meandering.
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = -1900 + t * 3800;
    const y =
      760 +
      Math.sin(t * Math.PI * 1.7) * 190 +
      Math.sin(t * Math.PI * 4.3 + 1.1) * 70;
    out.push({ x, y, width: 46 + Math.sin(t * Math.PI * 2.6) * 16 });
  }
  riverCache = out;
  return out;
}

/**
 * A river beyond the outfield.
 *
 * Drawn in world space so it recedes correctly, and tinted from the sky rather
 * than painted a fixed blue — water is mostly a mirror, so at dusk it should go
 * orange and at night nearly black, which is what selling "a river at night"
 * actually depends on.
 */
export function drawRiver(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  skyHorizonColour: string,
  daylight: number,
): void {
  const course = riverCourse();

  const water = mix(mix(skyHorizonColour, '#12212b', 0.45), '#05080c', 1 - daylight);

  ctx.beginPath();
  let started = false;
  for (const p of course) {
    const q = project({ x: p.x, y: p.y + p.width, z: 0 });
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  for (let i = course.length - 1; i >= 0; i--) {
    const p = course[i]!;
    const q = project({ x: p.x, y: p.y - p.width, z: 0 });
    if (!isVisible(q)) continue;
    ctx.lineTo(q.x, q.y);
  }
  if (!started) return;
  ctx.closePath();
  ctx.fillStyle = water;
  ctx.fill();

  // A brighter line along the near bank catches the light.
  ctx.beginPath();
  started = false;
  for (const p of course) {
    const q = project({ x: p.x, y: p.y - p.width, z: 0 });
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  if (started) {
    ctx.strokeStyle = mix(water, skyHorizonColour, 0.45 * daylight + 0.1);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// Blimp
// ---------------------------------------------------------------------------

/**
 * Flight path, solved for the framing.
 *
 * The scoreboard fills most of the sky, so the airship crosses *behind* it —
 * appearing past one edge, sliding out of sight, and emerging the other side.
 * Altitude was chosen to put it in the visible band rather than above the frame,
 * where an earlier guess of 320 ft had it flying entirely off the top.
 */
const BLIMP = {
  altitude: 170,
  distance: 700,
  /** Feet of travel per second. */
  speed: 26,
  /** Full crossing width, feet. */
  span: 3200,
  lengthFt: 190,
  /** Seconds each readout holds before the banner swaps. */
  bannerHold: 6,
} as const;

/**
 * An airship carrying the air-quality readout.
 *
 * Placed in world space and projected like everything else, so it genuinely
 * flies behind the scoreboard and above the treeline rather than sliding across
 * as an overlay. Its banner uses the same dot-matrix font as the scoreboard.
 */
export function drawBlimp(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  focal: number,
  air: AirQuality | null,
  weather: WeatherNow | null,
  timeMs: number,
  hull: string,
  led: string,
): void {
  // Grounded in anything worse than light rain, as a real one would be.
  if (weather && (weather.category === 'thunder' || weather.precipitationMm > 4)) return;

  const cycle = (timeMs / 1000) * BLIMP.speed;
  const x = ((cycle % BLIMP.span) + BLIMP.span) % BLIMP.span - BLIMP.span / 2;

  const nose = project({ x: x + BLIMP.lengthFt / 2, y: BLIMP.distance, z: BLIMP.altitude });
  const tail = project({ x: x - BLIMP.lengthFt / 2, y: BLIMP.distance, z: BLIMP.altitude });
  const centre = project({ x, y: BLIMP.distance, z: BLIMP.altitude });
  if (!isVisible(centre) || !isVisible(nose) || !isVisible(tail)) return;

  const length = Math.abs(nose.x - tail.x);
  if (length < 24) return;
  const height = length * 0.34;

  ctx.save();

  // Envelope.
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y, length / 2, height / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = hull;
  ctx.fill();
  ctx.strokeStyle = mix(hull, '#000000', 0.35);
  ctx.lineWidth = 1;
  ctx.stroke();

  // Tail fin and gondola.
  ctx.beginPath();
  ctx.moveTo(tail.x, centre.y);
  ctx.lineTo(tail.x + length * 0.12, centre.y - height * 0.7);
  ctx.lineTo(tail.x + length * 0.2, centre.y);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y + height * 0.55, length * 0.1, height * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  /*
   * Banner along the envelope.
   *
   * One reading at a time, swapping every few seconds. Both at once would need
   * about thirty characters across an envelope that is under two hundred pixels
   * long, which works out at half a pixel per LED — present, but unreadable.
   */
  const parts: string[] = [];
  if (air?.usAqi != null) {
    parts.push(`AQI ${Math.round(air.usAqi)} ${aqiBand(air.usAqi).short}`);
  }
  if (air?.uvIndex != null) {
    parts.push(`UV ${air.uvIndex.toFixed(1)} ${uvBand(air.uvIndex).short}`);
  }
  const text =
    parts.length === 0
      ? ''
      : parts[Math.floor(timeMs / 1000 / BLIMP.bannerHold) % parts.length]!;
  if (!text) {
    ctx.restore();
    return;
  }

  const columns = encodeColumns(text);
  // Fit the message to the envelope, leaving a nose and tail margin.
  const cell = (length * 0.74) / columns.length;
  if (cell < 0.6) {
    ctx.restore();
    return;
  }

  const left = centre.x - (cell * columns.length) / 2;
  const top = centre.y - (cell * LED_ROWS) / 2;

  const path = new Path2D();
  for (let c = 0; c < columns.length; c++) {
    const mask = columns[c]!;
    if (mask === 0) continue;
    for (let r = 0; r < LED_ROWS; r++) {
      if ((mask & (1 << r)) === 0) continue;
      path.rect(left + c * cell, top + r * cell, cell + 0.4, cell + 0.4);
    }
  }
  ctx.fillStyle = led;
  ctx.fill(path);

  ctx.restore();
  void focal;
}
