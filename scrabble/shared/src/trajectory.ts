/**
 * Pitch flight reconstruction from the nine-parameter Statcast trajectory.
 *
 * MLB publishes each pitch as a constant-acceleration model measured over the
 * flight. That is enough to reproduce the ball's real path to within a fraction
 * of an inch, so any visualization built on this is showing the actual pitch,
 * not an artist's impression.
 *
 *   p(t) = p0 + v0*t + (1/2)*a*t^2
 *
 * t = 0 sits at the release measurement plane y = y0 (nominally 50 ft from the
 * tip of home plate). Negative t is therefore valid and meaningful: it walks the
 * model backwards toward the pitcher's actual release point, which is closer to
 * the plate than 50 ft whenever extension is good.
 */

import type { Trajectory } from './types.js';

/** Front edge of home plate, feet from the tip. Where px/pz are measured. */
export const PLATE_FRONT_Y = 17 / 12;

/** The plane at which MLB reports release parameters, feet. */
export const RELEASE_PLANE_Y = 50;

/** Front edge of the pitching rubber, feet from the tip of home plate. */
export const RUBBER_Y = 60.5;

const FT_PER_S_TO_MPH = 3600 / 5280;

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

export interface Vector3 {
  vx: number;
  vy: number;
  vz: number;
}

/** Position of the ball at time `t`, in feet. */
export function positionAt(traj: Trajectory, t: number): Point3 {
  return {
    x: traj.x0 + traj.vx0 * t + 0.5 * traj.ax * t * t,
    y: traj.y0 + traj.vy0 * t + 0.5 * traj.ay * t * t,
    z: traj.z0 + traj.vz0 * t + 0.5 * traj.az * t * t,
  };
}

/** Velocity of the ball at time `t`, in ft/s. */
export function velocityAt(traj: Trajectory, t: number): Vector3 {
  return {
    vx: traj.vx0 + traj.ax * t,
    vy: traj.vy0 + traj.ay * t,
    vz: traj.vz0 + traj.az * t,
  };
}

/** Scalar speed at time `t`, in mph. */
export function speedMphAt(traj: Trajectory, t: number): number {
  const { vx, vy, vz } = velocityAt(traj, t);
  return Math.sqrt(vx * vx + vy * vy + vz * vz) * FT_PER_S_TO_MPH;
}

/**
 * Time at which the ball crosses the plane y = `targetY`.
 *
 * Solves (1/2)*ay*t^2 + vy0*t + (y0 - targetY) = 0 and returns the root that
 * happens first along the flight. Returns null when the ball never reaches the
 * plane (negative discriminant) or the model is degenerate.
 *
 * The ball travels toward decreasing y, so vy0 is negative; drag makes ay
 * positive. Both roots are real in practice, and the physically meaningful one
 * is the earlier crossing.
 */
export function timeToPlane(traj: Trajectory, targetY: number): number | null {
  const a = 0.5 * traj.ay;
  const b = traj.vy0;
  const c = traj.y0 - targetY;

  // Degenerate: no drag term, falls back to linear motion.
  if (Math.abs(a) < 1e-9) {
    if (Math.abs(b) < 1e-9) return null;
    return -c / b;
  }

  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);

  // Pick the earlier crossing along the direction of travel.
  return Math.min(t1, t2);
}

/**
 * Where and when the pitch crosses the front of home plate.
 *
 * `x` and `z` here should agree with the feed's reported px/pz to within
 * rounding — a useful self-check that the model was parsed correctly.
 */
export function plateCrossing(
  traj: Trajectory,
): { x: number; z: number; t: number } | null {
  const t = timeToPlane(traj, PLATE_FRONT_Y);
  if (t === null) return null;
  const p = positionAt(traj, t);
  return { x: p.x, z: p.z, t };
}

/**
 * The pitcher's actual release point, derived from extension.
 *
 * Extension is how far in front of the rubber the ball leaves the hand, so
 * release happens at y = 60.5 - extension. That is usually *behind* the 50 ft
 * measurement plane, which is why `t` comes back negative.
 */
export function releasePoint(
  traj: Trajectory,
  extensionFt: number | null,
): (Point3 & { t: number }) | null {
  const releaseY =
    extensionFt === null || !Number.isFinite(extensionFt)
      ? traj.y0
      : RUBBER_Y - extensionFt;
  const t = timeToPlane(traj, releaseY);
  if (t === null) return null;
  return { ...positionAt(traj, t), t };
}

/**
 * Total flight time from the hand to the front of the plate, in seconds.
 *
 * This reproduces the feed's own `plateTime` field. Computing it independently
 * is a cheap way to validate a parsed trajectory: the two should agree to about
 * a millisecond.
 */
export function flightTime(
  traj: Trajectory,
  extensionFt: number | null,
): number | null {
  const release = releasePoint(traj, extensionFt);
  const plate = timeToPlane(traj, PLATE_FRONT_Y);
  if (release === null || plate === null) return null;
  return plate - release.t;
}

export interface SampleOptions {
  /** Number of points to generate. Default 60. */
  steps?: number;
  /**
   * Start the path at the true release point using this extension, rather than
   * at the 50 ft measurement plane.
   */
  extensionFt?: number | null;
  /** Plane to stop at. Defaults to the front of home plate. */
  toY?: number;
}

/**
 * Sample the flight path as a polyline, ready to hand to a renderer.
 *
 * Points are evenly spaced in *time*, not distance, so a renderer that steps
 * through them at a fixed rate animates the pitch at true relative speed —
 * the ball visibly decelerates on its way in.
 */
export function samplePath(traj: Trajectory, options: SampleOptions = {}): Point3[] {
  const { steps = 60, extensionFt = null, toY = PLATE_FRONT_Y } = options;

  const release = releasePoint(traj, extensionFt);
  const tStart = release ? release.t : 0;
  const tEnd = timeToPlane(traj, toY);
  if (tEnd === null || tEnd <= tStart) return [];

  const out: Point3[] = [];
  for (let i = 0; i <= steps; i++) {
    out.push(positionAt(traj, tStart + ((tEnd - tStart) * i) / steps));
  }
  return out;
}

/**
 * Movement attributable to spin, in inches, relative to a hypothetical
 * spinless pitch thrown with the same release and velocity.
 *
 * This is the "pfx" pair: horizontal break and induced vertical break. Gravity
 * is removed from the vertical component, which is why a good four-seamer shows
 * positive induced vertical break ("rise") despite falling the whole way.
 */
export function spinInducedMovement(
  traj: Trajectory,
  extensionFt: number | null = null,
): { horizontal: number; vertical: number } | null {
  const release = releasePoint(traj, extensionFt);
  const tPlate = timeToPlane(traj, PLATE_FRONT_Y);
  if (release === null || tPlate === null) return null;

  const dt = tPlate - release.t;
  if (dt <= 0) return null;

  const vRelease = velocityAt(traj, release.t);
  const actual = positionAt(traj, tPlate);

  // Where the ball would land with gravity only, no aerodynamic force.
  const driftX = release.x + vRelease.vx * dt;
  const driftZ = release.z + vRelease.vz * dt - 0.5 * 32.174 * dt * dt;

  return {
    horizontal: (actual.x - driftX) * 12,
    vertical: (actual.z - driftZ) * 12,
  };
}
