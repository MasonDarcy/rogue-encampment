/**
 * Strike zone, as an instrument panel.
 *
 * This used to live on the videoboard, drawn in world space with the rest of the
 * scene. That was faithful to a real ballpark and wrong for reading: a diegetic
 * panel is stuck with the board's perspective, its LED grid and its distance, so
 * the plot was a smudge of a dozen cells. Pulled out into its own surface it can
 * be as large and as precise as the data deserves — real plate coordinates, a
 * measured zone, and the numbers beside it.
 *
 * Everything drawn is measured. `px`/`pz` are the ball's centre at the front of
 * the plate in feet; the zone box is the batter-specific top and bottom the feed
 * reports for that pitch; the ball's radius is drawn to scale.
 */

import type { Pitch } from '@baseball/shared';
import { BALL_RADIUS_FT, PLATE_HALF_WIDTH_FT } from '@baseball/shared';

import { outcomeOf } from '../lib/outcome.js';

/** Plate-coordinate window, feet. Wide enough to hold a well-missed pitch. */
const X_HALF = 2.3;
const Z_MIN = 0;
const Z_MAX = 5.2;

const W = 300;
const H = 330;
const PAD = 26;

const plotW = W - PAD * 2;
const plotH = H - PAD * 2;

const toX = (px: number) => PAD + ((px + X_HALF) / (2 * X_HALF)) * plotW;
const toY = (pz: number) => PAD + (1 - (pz - Z_MIN) / (Z_MAX - Z_MIN)) * plotH;
/** Feet to pixels, horizontally — used for drawing the ball to scale. */
const scaleX = plotW / (2 * X_HALF);

interface Props {
  pitch: Pitch | null;
  /** Recent pitches, for the trail. */
  recent: Pitch[];
}

export function ZonePanel({ pitch, recent }: Props) {
  const zone = pitch?.strikeZone ?? null;
  const trail = recent.slice(-12);

  const left = toX(-PLATE_HALF_WIDTH_FT);
  const right = toX(PLATE_HALF_WIDTH_FT);

  return (
    <div className="instrument zone-panel">
      <div className="instrument-head">
        <span className="instrument-title">Strike zone</span>
        <span className="instrument-sub">
          {pitch?.batSide ? `${pitch.batSide}HH` : ''}
          {pitch?.location.zone != null ? ` · zone ${pitch.location.zone}` : ''}
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="instrument-svg" role="img"
        aria-label="Strike zone plot with pitch locations">
        <defs>
          {/* One-foot graticule, so the plot reads as measured space. */}
          <pattern id="zoneGrid" width={scaleX / 2} height={scaleX / 2} patternUnits="userSpaceOnUse">
            <path d={`M ${scaleX / 2} 0 L 0 0 0 ${scaleX / 2}`} className="grid-fine" />
          </pattern>
          <radialGradient id="zoneGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" className="glow-in" />
            <stop offset="100%" className="glow-out" />
          </radialGradient>
        </defs>

        <rect x={PAD} y={PAD} width={plotW} height={plotH} fill="url(#zoneGrid)" />
        <rect x={PAD} y={PAD} width={plotW} height={plotH} className="instrument-field" />

        {/* Corner brackets rather than a full border — reads as a viewport. */}
        {[
          [PAD, PAD, 1, 1],
          [PAD + plotW, PAD, -1, 1],
          [PAD, PAD + plotH, 1, -1],
          [PAD + plotW, PAD + plotH, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <path
            key={i}
            d={`M ${x! + sx! * 16} ${y!} L ${x!} ${y!} L ${x!} ${y! + sy! * 16}`}
            className="bracket"
          />
        ))}

        {/* Height ticks, one per foot. */}
        {[1, 2, 3, 4, 5].map((ft) => (
          <g key={ft}>
            <line x1={PAD} y1={toY(ft)} x2={PAD + 6} y2={toY(ft)} className="tick-line" />
            <text x={PAD - 4} y={toY(ft) + 3} className="tick-label" textAnchor="end">
              {ft}
            </text>
          </g>
        ))}

        {zone && (
          <>
            <rect
              x={left}
              y={toY(zone.top)}
              width={right - left}
              height={toY(zone.bottom) - toY(zone.top)}
              className="zone-box"
            />
            {[1, 2].map((i) => (
              <g key={i} className="zone-thirds">
                <line
                  x1={left + ((right - left) * i) / 3}
                  y1={toY(zone.top)}
                  x2={left + ((right - left) * i) / 3}
                  y2={toY(zone.bottom)}
                />
                <line
                  x1={left}
                  y1={toY(zone.top) + ((toY(zone.bottom) - toY(zone.top)) * i) / 3}
                  x2={right}
                  y2={toY(zone.top) + ((toY(zone.bottom) - toY(zone.top)) * i) / 3}
                />
              </g>
            ))}
            <text x={right + 5} y={toY(zone.top) + 4} className="tick-label">
              {zone.top.toFixed(2)}
            </text>
            <text x={right + 5} y={toY(zone.bottom) + 4} className="tick-label">
              {zone.bottom.toFixed(2)}
            </text>
          </>
        )}

        {/* Home plate, to scale, edge on. */}
        <polygon
          className="plate-mark"
          points={[
            `${left},${toY(0.34)}`,
            `${right},${toY(0.34)}`,
            `${right},${toY(0.2)}`,
            `${toX(0)},${toY(0.08)}`,
            `${left},${toY(0.2)}`,
          ].join(' ')}
        />

        {trail.map((p, i) => {
          if (p.location.px == null || p.location.pz == null) return null;
          const current = p.id === pitch?.id;
          return (
            <circle
              key={p.id}
              cx={toX(p.location.px)}
              cy={toY(p.location.pz)}
              // The ball's real radius, so "caught the corner" is visible.
              r={BALL_RADIUS_FT * scaleX}
              className={`zone-dot mark-${outcomeOf(p)}${current ? ' is-current' : ''}`}
              opacity={current ? 1 : 0.2 + (i / trail.length) * 0.45}
            />
          );
        })}

        {/* Crosshair on the pitch being shown. */}
        {pitch?.location.px != null && pitch.location.pz != null && (
          <g className="crosshair">
            <circle
              cx={toX(pitch.location.px)}
              cy={toY(pitch.location.pz)}
              r={BALL_RADIUS_FT * scaleX + 7}
              fill="url(#zoneGlow)"
            />
            <line x1={PAD} y1={toY(pitch.location.pz)} x2={PAD + plotW} y2={toY(pitch.location.pz)} />
            <line x1={toX(pitch.location.px)} y1={PAD} x2={toX(pitch.location.px)} y2={PAD + plotH} />
            <text x={toX(pitch.location.px) + 6} y={PAD + 12} className="tick-label">
              {pitch.location.px.toFixed(2)}
            </text>
          </g>
        )}
      </svg>

      <dl className="instrument-readout">
        <div>
          <dt>Velo</dt>
          <dd>{pitch?.velocity.start != null ? `${pitch.velocity.start.toFixed(1)}` : '—'}</dd>
        </div>
        <div>
          <dt>Spin</dt>
          <dd>{pitch?.movement.spinRate ?? '—'}</dd>
        </div>
        <div>
          <dt>HB / IVB</dt>
          <dd>
            {pitch?.movement.horizontal != null ? pitch.movement.horizontal.toFixed(1) : '—'}
            {' / '}
            {pitch?.movement.inducedVertical != null
              ? pitch.movement.inducedVertical.toFixed(1)
              : '—'}
          </dd>
        </div>
        <div>
          <dt>xBA</dt>
          <dd>
            {pitch?.hit?.expectedBattingAverage != null
              ? pitch.hit.expectedBattingAverage.toFixed(3).replace(/^0/, '')
              : '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
