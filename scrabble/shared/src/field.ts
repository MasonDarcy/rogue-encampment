/**
 * Field geometry and batted-ball flight.
 *
 * All of this lives in the same coordinate frame as the pitch data, which is
 * what lets a pitch and the ball it becomes be drawn in one continuous 3D
 * scene: origin at the tip of home plate, +x toward right field, +y toward
 * center field, +z up.
 *
 * That the two frames agree is worth stating explicitly, because it is not
 * obvious: pitch coordinates are defined as "+x to the catcher's right", and
 * the catcher faces the outfield, so the catcher's right is the first-base
 * side — the same direction the hit coordinates call +x.
 */

import type { Point3 } from './trajectory.js';

/** Distance between consecutive bases, feet. */
export const BASE_DISTANCE_FT = 90;

/** Tip of home plate to the front of the pitching rubber, feet. */
export const RUBBER_DISTANCE_FT = 60.5;

/** Center of the pitcher's mound, feet from home. The mound is 18 ft across. */
export const MOUND_CENTER_FT = 59;
export const MOUND_RADIUS_FT = 9;

/** Radius of the infield dirt arc, measured from the mound center. */
export const INFIELD_ARC_RADIUS_FT = 95;

/** The bases, in field coordinates (feet). */
const DIAG = BASE_DISTANCE_FT / Math.SQRT2;

export const BASES = {
  home: { x: 0, y: 0 },
  first: { x: DIAG, y: DIAG },
  second: { x: 0, y: BASE_DISTANCE_FT * Math.SQRT2 },
  third: { x: -DIAG, y: DIAG },
} as const;

/** Foul lines run at 45 degrees either side of straightaway center. */
export const FOUL_LINE_ANGLE_DEG = 45;

/**
 * Outfield fence distance at a given spray angle, feet.
 *
 * Real parks all differ, so this is a generic, symmetric outfield: 400 ft to
 * dead center, about 370 to the power alleys, 330 down the lines. It exists to
 * give the eye a boundary and a sense of scale, not to model any one stadium.
 */
export function fenceDistanceAt(angleDeg: number): number {
  const t = Math.min(1, Math.abs(angleDeg) / FOUL_LINE_ANGLE_DEG);
  return 400 - 45 * t - 25 * t * t;
}

/** Points along the outfield fence, foul pole to foul pole. */
export function fenceArc(steps = 48): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const angle = -FOUL_LINE_ANGLE_DEG + (2 * FOUL_LINE_ANGLE_DEG * i) / steps;
    const rad = (angle * Math.PI) / 180;
    const r = fenceDistanceAt(angle);
    out.push({ x: r * Math.sin(rad), y: r * Math.cos(rad) });
  }
  return out;
}

/**
 * The infield dirt boundary: an arc of constant radius about the mound,
 * clipped to the foul lines.
 */
export function infieldArc(steps = 32): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  // Sweep the arc and keep only the portion in fair territory.
  for (let i = 0; i <= steps; i++) {
    const angle = Math.PI * (i / steps);
    const x = INFIELD_ARC_RADIUS_FT * Math.cos(angle);
    const y = MOUND_CENTER_FT + INFIELD_ARC_RADIUS_FT * Math.sin(angle);
    if (Math.abs(x) <= y) out.push({ x, y });
  }
  return out;
}

const GRAVITY_FT_S2 = 32.174;
const MPH_TO_FT_S = 5280 / 3600;

/**
 * Flight path of a batted ball.
 *
 * Unlike a pitch, MLB does not publish a trajectory model for batted balls —
 * only launch angle, exit velocity, and where the ball came down. So this fits
 * the simplest curve consistent with all three: a parabola that leaves the bat
 * at exactly the measured launch angle and touches down at exactly the measured
 * landing point.
 *
 *   z(d) = d * tan(theta) * (1 - d / R)
 *
 * The slope at d = 0 is tan(theta) and z is zero at d = R, so both measurements
 * are honoured by construction. Drag makes a real ball's descent steeper than
 * its ascent, which this does not capture — it is a faithful summary of what was
 * measured, not a full aerodynamic simulation.
 */
export function battedBallPath(
  launchAngleDeg: number | null,
  landing: { x: number; y: number },
  carryFt: number | null = null,
  steps = 48,
): Point3[] {
  const range = Math.hypot(landing.x, landing.y);
  if (range <= 0) return [];

  const ux = landing.x / range;
  const uy = landing.y / range;

  /*
   * MLB's two distance fields measure different things, and conflating them
   * draws the wrong picture:
   *
   *   totalDistance  how far the ball carried before first touching anything
   *   landing        where the ball was actually fielded
   *
   * For a fly ball they agree. For a grounder they diverge wildly — a 104 mph
   * one-hopper carries 9 ft and is fielded 267 ft away. Arcing all the way to
   * the fielder would float that screamer through the air like a lazy fly.
   *
   * So the ball arcs over its carry and then runs along the ground to where it
   * was fielded. A ball caught before it lands reports a carry beyond the catch
   * point, so carry is clamped to the range.
   */
  const carry =
    carryFt != null && carryFt > 0 ? Math.min(carryFt, range) : range;

  // Ground balls leave the bat downward; there is no arc to draw.
  const theta = launchAngleDeg == null ? 0 : Math.max(0, launchAngleDeg);
  const tan = Math.tan((theta * Math.PI) / 180);

  const out: Point3[] = [];

  // Airborne portion, ending exactly at the carry distance.
  const airSteps = Math.max(2, Math.round(steps * (carry / range)));
  for (let i = 0; i <= airSteps; i++) {
    const d = (carry * i) / airSteps;
    out.push({
      x: ux * d,
      y: uy * d,
      z: carry > 0 ? Math.max(0, d * tan * (1 - d / carry)) : 0,
    });
  }

  // Ground portion, out to where the ball was fielded.
  if (range > carry + 0.5) {
    const rollSteps = Math.max(2, steps - airSteps);
    for (let i = 1; i <= rollSteps; i++) {
      const d = carry + ((range - carry) * i) / rollSteps;
      out.push({ x: ux * d, y: uy * d, z: 0 });
    }
  }

  return out;
}

/**
 * Approximate hang time in seconds, for pacing an animation.
 *
 * Vacuum projectile time from the launch angle and exit velocity. It runs a
 * little long against a real ball, so it is clamped to a sane range; this is
 * for timing playback, not for analysis.
 */
export function hangTime(
  exitVelocityMph: number | null,
  launchAngleDeg: number | null,
): number {
  if (exitVelocityMph == null || launchAngleDeg == null) return 1.5;
  if (launchAngleDeg <= 0) return 0.9;

  const v = exitVelocityMph * MPH_TO_FT_S;
  const t = (2 * v * Math.sin((launchAngleDeg * Math.PI) / 180)) / GRAVITY_FT_S2;
  return Math.min(6, Math.max(0.6, t));
}
