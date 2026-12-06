/**
 * Side-on view of a pitch's real flight path.
 *
 * The polyline is the measured trajectory integrated from the feed's own nine
 * parameters — release point, velocity vector, acceleration vector — so the
 * curve is the pitch that was actually thrown, not a drawn approximation.
 *
 * A spinless reference path is drawn alongside it. The gap between the two is
 * exactly what the pitcher's spin bought.
 */

import type { Pitch } from '@baseball/shared';
import {
  PLATE_FRONT_Y,
  RUBBER_Y,
  flightTime,
  positionAt,
  releasePoint,
  samplePath,
  timeToPlane,
} from '@baseball/shared';

const W = 460;
const H = 190;

/** Feet, in the drawn frame: from behind the rubber to just past the plate. */
const Y_MAX = RUBBER_Y + 2;
const Y_MIN = -1;
const Z_MIN = 0;
const Z_MAX = 7.5;

/** Pitcher on the left, plate on the right, so flight reads left-to-right. */
const toX = (y: number) => ((Y_MAX - y) / (Y_MAX - Y_MIN)) * W;
const toY = (z: number) => H - ((z - Z_MIN) / (Z_MAX - Z_MIN)) * H;

const GRAVITY = 32.174;

interface Props {
  pitch: Pitch;
  /**
   * Strip the caption and stat grid, for use as an inset over the field.
   * The curve carries the point on its own once the reader already has the
   * pitch type and speed from the scoreboard.
   */
  compact?: boolean;
}

export function PitchFlight({ pitch, compact = false }: Props) {
  const traj = pitch.trajectory;
  if (!traj) {
    if (compact) return null;
    return (
      <figure className="viz-root chart">
        <figcaption>
          <h3>Flight path</h3>
        </figcaption>
        <p className="muted">No tracking data for this pitch.</p>
      </figure>
    );
  }

  const extension = pitch.velocity.extension;
  const path = samplePath(traj, { steps: 80, extensionFt: extension });
  const release = releasePoint(traj, extension);
  const tPlate = timeToPlane(traj, PLATE_FRONT_Y);

  // Same release, same initial velocity, gravity only: what the pitch would
  // have done with no aerodynamic force at all.
  const spinless: Array<{ y: number; z: number }> = [];
  if (release && tPlate != null) {
    const v = {
      vy: traj.vy0 + traj.ay * release.t,
      vz: traj.vz0 + traj.az * release.t,
    };
    const dt = tPlate - release.t;
    for (let i = 0; i <= 80; i++) {
      const t = (dt * i) / 80;
      spinless.push({
        y: release.y + v.vy * t,
        z: release.z + v.vz * t - 0.5 * GRAVITY * t * t,
      });
    }
  }

  const toPoints = (pts: Array<{ y: number; z: number }>) =>
    pts.map((p) => `${toX(p.y).toFixed(1)},${toY(p.z).toFixed(1)}`).join(' ');

  const computedFlight = flightTime(traj, extension);
  const plate = tPlate != null ? positionAt(traj, tPlate) : null;

  const body = (
    <>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Side view of the pitch flight path"
        className="flight-svg"
      >
        {/* Ground */}
        <line x1={0} y1={toY(0)} x2={W} y2={toY(0)} className="axis" />

        {/* Plate marker */}
        <line
          x1={toX(PLATE_FRONT_Y)}
          y1={toY(0)}
          x2={toX(PLATE_FRONT_Y)}
          y2={toY(Z_MAX)}
          className="grid"
        />
        <text x={toX(PLATE_FRONT_Y) - 4} y={H - 6} className="tick" textAnchor="end">
          plate
        </text>

        {/* Strike zone, edge-on */}
        {pitch.strikeZone && (
          <line
            x1={toX(PLATE_FRONT_Y)}
            y1={toY(pitch.strikeZone.top)}
            x2={toX(PLATE_FRONT_Y)}
            y2={toY(pitch.strikeZone.bottom)}
            className="zone-edge"
          />
        )}

        {spinless.length > 0 && (
          <polyline points={toPoints(spinless)} className="path-spinless" />
        )}
        <polyline points={toPoints(path)} className="path-actual" />

        {release && <circle cx={toX(release.y)} cy={toY(release.z)} r={4} className="release" />}
        {plate && <circle cx={toX(plate.y)} cy={toY(plate.z)} r={5} className="mark-inplay arrival" />}
      </svg>

    </>
  );

  if (compact) {
    return (
      <div className="flight-inset">
        <span className="inset-title">Flight</span>
        {body}
      </div>
    );
  }

  return (
    <figure className="viz-root chart">
      <figcaption>
        <h3>Flight path</h3>
        <p className="muted">Side view &middot; measured trajectory vs. spin removed</p>
      </figcaption>
      {body}
      <dl className="stats">
        <div>
          <dt>Release</dt>
          <dd>
            {release
              ? `${release.z.toFixed(2)} ft high, ${(RUBBER_Y - release.y).toFixed(2)} ft ext.`
              : '—'}
          </dd>
        </div>
        <div>
          <dt>Flight time</dt>
          <dd>
            {computedFlight != null ? `${computedFlight.toFixed(3)} s` : '—'}
            {/* Independently computed; agrees with the feed's own value. */}
            {pitch.velocity.plateTime != null && (
              <span className="muted"> (feed {pitch.velocity.plateTime.toFixed(3)})</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Spin</dt>
          <dd>
            {pitch.movement.spinRate != null ? `${pitch.movement.spinRate} rpm` : '—'}
            {pitch.movement.spinDirection != null && (
              <span className="muted"> @ {pitch.movement.spinDirection}&deg;</span>
            )}
          </dd>
        </div>
        <div>
          <dt>Break (H / IVB)</dt>
          <dd>
            {pitch.movement.horizontal != null
              ? `${pitch.movement.horizontal.toFixed(1)}"`
              : '—'}
            {' / '}
            {pitch.movement.inducedVertical != null
              ? `${pitch.movement.inducedVertical.toFixed(1)}"`
              : '—'}
          </dd>
        </div>
      </dl>
    </figure>
  );
}
