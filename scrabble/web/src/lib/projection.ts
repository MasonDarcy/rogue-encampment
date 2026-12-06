/**
 * A minimal perspective camera.
 *
 * Three.js would do this too, but at roughly four times the bundle for a scene
 * that is a flat field, a few arcs and a moving dot. A pinhole projection is
 * about forty lines and keeps every pixel under direct control, which is what a
 * deliberately minimal look needs.
 *
 * World frame matches the data (see shared/field.ts): +x right field, +y center
 * field, +z up, origin at the tip of home plate.
 */

import type { Point3 } from '@baseball/shared';

export interface Camera {
  /** Camera position in world feet. Behind and above home plate. */
  position: Point3;
  /** Downward tilt from horizontal, degrees. */
  tiltDeg: number;
  /** Rotation about the vertical axis, degrees. 0 looks toward center field. */
  yawDeg: number;
  /** Vertical field of view, degrees. */
  fovDeg: number;
  /**
   * Height the focal length is derived from, if not the viewport height.
   *
   * Lets the canvas grow taller without magnifying the scene: the extra height
   * becomes sky for the scoreboard to occupy, and the field keeps the framing it
   * was tuned for.
   */
  focalHeight?: number;
  /**
   * Shift the horizon down the frame, as a fraction of height.
   *
   * Centring the field wastes the bottom of the frame and clips fly balls off
   * the top. Pushing it down sits home plate near the lower edge and buys
   * headroom for the ball, which is where the interesting part happens.
   */
  verticalOffset?: number;
}

export interface Projected {
  x: number;
  y: number;
  /** Distance along the view axis, feet. Negative means behind the camera. */
  depth: number;
}

export type Projector = (p: Point3) => Projected;

/** Sensible default: the high-home broadcast angle. */
export const DEFAULT_CAMERA: Camera = {
  position: { x: 0, y: -85, z: 45 },
  tiltDeg: 27,
  yawDeg: 0,
  /*
   * Tighter than a wide establishing shot: the infield is where the play is, so
   * the framing favours it and lets the outfield corners crop, as a broadcast
   * camera does.
   *
   * This angle is chosen so the focal length derived from the viewport height
   * matches the framing that was solved for — 660px focal at a 660px canvas —
   * while still being derived from it. An earlier version pinned the focal to a
   * fixed reference height, which meant the scene rendered at one fixed pixel
   * size no matter how large the canvas grew: zoom out and you got a tiny field
   * marooned in an enormous canvas. Deriving it restores proportional scaling.
   */
  // Opened up from 53 degrees: the diamond takes a smaller share of the frame
  // and the foul poles clear the edges with room, so the park sits in its
  // surroundings rather than being cropped by them.
  fovDeg: 58,
  verticalOffset: 0.37,
};

/**
 * Build a projector for a camera and viewport.
 *
 * Points behind the camera come back with negative depth; callers must drop
 * them rather than draw them, since perspective division mirrors them into
 * view as convincing nonsense.
 */
export function makeProjector(
  camera: Camera,
  width: number,
  height: number,
): Projector {
  const tilt = (camera.tiltDeg * Math.PI) / 180;
  const yaw = (camera.yawDeg * Math.PI) / 180;

  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);
  const sinTilt = Math.sin(tilt);
  const cosTilt = Math.cos(tilt);

  // Orthonormal camera basis. At yaw 0 / tilt 0 this is forward=+y, right=+x,
  // up=+z; tilting pitches forward downward and up back by the same angle.
  const forward: Point3 = {
    x: sinYaw * cosTilt,
    y: cosYaw * cosTilt,
    z: -sinTilt,
  };
  const right: Point3 = { x: cosYaw, y: -sinYaw, z: 0 };
  // Perpendicular to forward, in the vertical plane, positive z. Tilting the
  // camera down swings "screen up" toward the far field — which is why the y
  // components are positive here, not negative.
  const up: Point3 = { x: sinYaw * sinTilt, y: cosYaw * sinTilt, z: cosTilt };

  // Focal length in pixels from the vertical field of view.
  const focal =
    (camera.focalHeight ?? height) / 2 / Math.tan((camera.fovDeg * Math.PI) / 360);

  const cx = width / 2;
  const cy = height / 2 + height * (camera.verticalOffset ?? 0);

  return (p: Point3): Projected => {
    const dx = p.x - camera.position.x;
    const dy = p.y - camera.position.y;
    const dz = p.z - camera.position.z;

    const depth = dx * forward.x + dy * forward.y + dz * forward.z;
    if (depth <= 0.01) return { x: NaN, y: NaN, depth };

    const h = dx * right.x + dy * right.y + dz * right.z;
    const v = dx * up.x + dy * up.y + dz * up.z;

    return {
      x: cx + (h / depth) * focal,
      y: cy - (v / depth) * focal,
      depth,
    };
  };
}

/** True when a projected point is in front of the camera and finite. */
export const isVisible = (p: Projected): boolean =>
  p.depth > 0.01 && Number.isFinite(p.x) && Number.isFinite(p.y);

/** Focal length in pixels for a camera at a given viewport height. */
export const focalFor = (camera: Camera, height: number): number =>
  (camera.focalHeight ?? height) / 2 / Math.tan((camera.fovDeg * Math.PI) / 360);
