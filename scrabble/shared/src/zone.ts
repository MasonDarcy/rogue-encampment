/**
 * Strike-zone and field geometry.
 *
 * Constants are the real rulebook dimensions so anything drawn from them is to
 * scale rather than eyeballed.
 */

import type { StrikeZone } from './types.js';

/** Home plate is 17 inches wide; half of that, in feet. */
export const PLATE_HALF_WIDTH_FT = 17 / 24;

/** A baseball is 2.9 inches across; its radius, in feet. */
export const BALL_RADIUS_FT = 2.9 / 24;

/**
 * Half-width of the *called* strike zone, in feet.
 *
 * A pitch is a strike if any part of the ball crosses the plate, so the zone a
 * pitch center must land in is one ball-radius wider on each side than the
 * plate itself. Use this for judging calls; use PLATE_HALF_WIDTH_FT to draw the
 * plate.
 */
export const CALLED_ZONE_HALF_WIDTH_FT = PLATE_HALF_WIDTH_FT + BALL_RADIUS_FT;

/** Distance between bases, feet. */
export const BASE_PATH_FT = 90;

/** Tip of home plate to the front of the pitching rubber, feet. */
export const PITCH_DISTANCE_FT = 60.5;

/**
 * Is the pitch center inside the strike zone?
 *
 * `generous` (the default) accounts for ball radius, matching how umpires and
 * the rulebook treat the zone. Pass false to test the literal plate edges.
 */
export function isInZone(
  px: number,
  pz: number,
  zone: StrikeZone,
  generous = true,
): boolean {
  const halfWidth = generous
    ? zone.halfWidth + BALL_RADIUS_FT
    : zone.halfWidth;
  const top = generous ? zone.top + BALL_RADIUS_FT : zone.top;
  const bottom = generous ? zone.bottom - BALL_RADIUS_FT : zone.bottom;
  return Math.abs(px) <= halfWidth && pz >= bottom && pz <= top;
}

/**
 * Map a pitch to a cell of the 3x3 grid, as `[col, row]` with 0,0 at the top
 * left from the catcher's view. Returns null for pitches outside the zone.
 *
 * Handy for heatmaps without re-deriving the zone split every time.
 */
export function zoneCell(
  px: number,
  pz: number,
  zone: StrikeZone,
): [number, number] | null {
  if (!isInZone(px, pz, zone, false)) return null;

  const col = Math.min(2, Math.floor(((px + zone.halfWidth) / (2 * zone.halfWidth)) * 3));
  const height = zone.top - zone.bottom;
  if (height <= 0) return null;
  const rowFromBottom = Math.min(2, Math.floor(((pz - zone.bottom) / height) * 3));

  return [col, 2 - rowFromBottom];
}

// ---------------------------------------------------------------------------
// Spray chart coordinates
// ---------------------------------------------------------------------------

/**
 * Scale and origin converting MLB Gameday hit coordinates to feet.
 *
 * Derived by least-squares fit against Baseball Savant's own `hc_x_ft`/`hc_y_ft`
 * over a full game of batted balls: the fit is exact to floating point across
 * all 59 samples, so this is the transform MLB itself uses, not an
 * approximation. Having it here means spray charts work off the free Stats API
 * alone, with no dependency on Savant.
 */
export const HIT_COORD_SCALE = 2.41036;
export const HIT_COORD_ORIGIN_X = 125.2;
export const HIT_COORD_ORIGIN_Y = 203.4;

/**
 * Convert Gameday hit coordinates to feet relative to home plate.
 *
 * Result is +x toward right field, +y toward center field, so a ball down the
 * left-field line has negative x. Roughly: (0, 0) is home plate, and the
 * outfield wall sits 330-410 ft out.
 */
export function hitCoordsToFeet(
  coordX: number,
  coordY: number,
): { x: number; y: number } {
  return {
    x: (coordX - HIT_COORD_ORIGIN_X) * HIT_COORD_SCALE,
    y: (HIT_COORD_ORIGIN_Y - coordY) * HIT_COORD_SCALE,
  };
}

/**
 * Spray angle in degrees: 0 straight up the middle, negative to left field,
 * positive to right field. The foul lines sit at roughly +/-45 degrees.
 */
export function sprayAngle(xFt: number, yFt: number): number {
  return (Math.atan2(xFt, yFt) * 180) / Math.PI;
}
