/**
 * Bidirectional shuttle for scrubbing the game.
 *
 * Modelled on a video editor's shuttle wheel: centre is paused, and the further
 * it is pushed either way the faster play runs in that direction. Signed speed
 * on one axis, which is what "either direction" actually needs — a second axis
 * would have nothing meaningful to control.
 *
 * Built on a native range input so keyboard, touch and screen readers work
 * without reimplementing any of it. Two behaviours are layered on top:
 *
 *   - a detent, so letting go near the middle lands exactly on paused rather
 *     than at a crawl that drifts the game while you aren't looking
 *   - a squared response, so the slow end has most of the travel; picking out
 *     one pitch at a time matters more than the difference between 7x and 8x
 */

const MAX_RATE = 8;
/**
 * Slowest speed once the detent is cleared, in pitches per second.
 *
 * A pure squared curve starts at essentially zero, which means the first
 * quarter of the travel is a dead zone where the game creeps at one pitch every
 * eight seconds. Leaving the detent should immediately do something, so the
 * curve is lifted onto this floor: about one pitch every two and a half
 * seconds, which is roughly a real game's pace.
 */
const MIN_RATE = 0.4;
const DETENT = 9;

interface Props {
  /** Raw slider position, -100..100. */
  value: number;
  onChange: (value: number) => void;
  /** Current position in the game, for the readout. */
  position: number;
  total: number;
  /** True when following the live feed rather than a scrubbed position. */
  live: boolean;
  onLive: () => void;
}

/** Slider position to pitches per second. Sign carries the direction. */
export function shuttleRate(value: number): number {
  if (Math.abs(value) <= DETENT) return 0;
  const t = (Math.abs(value) - DETENT) / (100 - DETENT);
  return Math.sign(value) * (MIN_RATE + t * t * (MAX_RATE - MIN_RATE));
}

export function Shuttle({ value, onChange, position, total, live, onLive }: Props) {
  const rate = shuttleRate(value);

  const label =
    rate === 0
      ? live
        ? 'Live'
        : 'Paused'
      : `${Math.abs(rate).toFixed(1)}x ${rate < 0 ? 'reverse' : 'forward'}`;

  return (
    <div className="shuttle">
      <div className="shuttle-head">
        <span className={`shuttle-readout${rate !== 0 ? ' is-active' : ''}`}>
          {rate < 0 && <span aria-hidden="true">&#9664;&#9664; </span>}
          {label}
          {rate > 0 && <span aria-hidden="true"> &#9654;&#9654;</span>}
        </span>
        <span className="shuttle-pos">
          {total > 0 ? `${Math.min(position + 1, total)} / ${total}` : '—'}
        </span>
      </div>

      <div className="shuttle-track">
        <input
          type="range"
          min={-100}
          max={100}
          step={1}
          value={value}
          aria-label="Replay speed: negative reverses, centre pauses"
          aria-valuetext={label}
          onChange={(e) => {
            const raw = Number(e.target.value);
            // Snap through the detent so the centre is reachable by drag.
            onChange(Math.abs(raw) <= DETENT ? 0 : raw);
          }}
          // Releasing inside the detent settles on exactly paused.
          onPointerUp={() => {
            if (Math.abs(value) <= DETENT) onChange(0);
          }}
        />
        <span className="shuttle-detent" aria-hidden="true" />
      </div>

      <div className="shuttle-foot">
        <span aria-hidden="true">reverse</span>
        <button
          type="button"
          className="ghost-btn shuttle-btn"
          onClick={() => {
            onChange(0);
            onLive();
          }}
          disabled={live && rate === 0}
        >
          Jump to live
        </button>
        <span aria-hidden="true">forward</span>
      </div>
    </div>
  );
}
