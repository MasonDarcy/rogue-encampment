/**
 * Normalized baseball domain model.
 *
 * Everything downstream (store, websocket, UI) speaks these types. Raw shapes
 * from statsapi.mlb.com and baseballsavant.mlb.com are confined to the source
 * adapters and never escape the normalizer.
 *
 * Units, stated once so nothing downstream has to guess:
 *   - distances/positions: feet
 *   - speeds:              mph  (except trajectory v0/a, which are ft/s and ft/s^2)
 *   - angles:              degrees
 *   - spin:                rpm
 *   - times:               seconds; wall-clock timestamps are ISO-8601 UTC strings
 *
 * Coordinate frame for pitch data (MLB/Statcast convention):
 *   - origin at the tip of home plate
 *   - +x toward the catcher's right (i.e. third-base side is negative)
 *   - +y from home plate toward the pitcher's mound
 *   - +z straight up
 * Release is measured at y = 50 ft; plate location (px/pz) at y = 17/12 ft,
 * the front edge of home plate. See trajectory.ts.
 */

export type GameState = 'preview' | 'live' | 'final' | 'other';
export type InningHalf = 'top' | 'bottom';
export type InningState = 'top' | 'middle' | 'bottom' | 'end';

export interface PlayerRef {
  id: number;
  name: string;
}

export interface TeamRef {
  id: number;
  name: string;
  abbreviation: string;
}

// ---------------------------------------------------------------------------
// Games
// ---------------------------------------------------------------------------

export interface GameSummary {
  gamePk: number;
  state: GameState;
  /** Raw MLB detailed state, e.g. "In Progress", "Warmup", "Final". */
  detailedState: string;
  /** Scheduled first pitch, ISO-8601 UTC. */
  startTime: string;
  venue: string;
  /**
   * MLB Stats API venue id, which is what resolves the ballpark's coordinates.
   * Null when the feed omitted it; the name is then matched instead.
   */
  venueId: number | null;
  home: TeamRef;
  away: TeamRef;
  homeScore: number;
  awayScore: number;
  inning: number | null;
  inningState: InningState | null;
  outs: number | null;
  /**
   * True for the synthetic demo game, which replays a real completed game
   * through the live pipeline. Absent on real games.
   */
  isDemo?: boolean;
}

export interface InningLine {
  num: number;
  home: { runs: number | null; hits: number | null; errors: number | null };
  away: { runs: number | null; hits: number | null; errors: number | null };
}

export interface TeamLine {
  runs: number;
  hits: number;
  errors: number;
  leftOnBase: number;
}

/** Who is on base right now. */
export interface Bases {
  first: PlayerRef | null;
  second: PlayerRef | null;
  third: PlayerRef | null;
}

/**
 * A defender. `player` is null when the feed hasn't told us who is there —
 * the position itself is still known, so the fielder is drawn either way.
 */
export interface Defender {
  /** Scorekeeper's position number, 1-9. */
  position: number;
  player: PlayerRef | null;
}

/** The live game situation — everything you need to draw the diamond. */
export interface Situation {
  inning: number;
  half: InningHalf;
  inningState: InningState;
  outs: number;
  balls: number;
  strikes: number;
  bases: Bases;
  batter: PlayerRef | null;
  pitcher: PlayerRef | null;
  onDeck: PlayerRef | null;
  catcher: PlayerRef | null;
  /** Handedness of the batter at the plate, "L" or "R". */
  batSide: string | null;
  /** The nine defenders, by position number. */
  defenders: Defender[];
}

/**
 * Full current state of one game. Sent to a client on subscribe, then resent
 * whenever the upstream feed reports a change.
 */
export interface GameSnapshot {
  gamePk: number;
  /** When the server last observed a change, ISO-8601 UTC. */
  updatedAt: string;
  /** Upstream feed's own change token; used to skip no-op polls. */
  sourceTimestamp: string | null;
  summary: GameSummary;
  linescore: {
    innings: InningLine[];
    home: TeamLine;
    away: TeamLine;
  };
  /** Null before first pitch and after the final out. */
  situation: Situation | null;
  /** Plain-English description of the most recent completed play. */
  lastPlayDescription: string | null;
  /** Count of normalized pitches recorded so far. */
  pitchCount: number;
}

// ---------------------------------------------------------------------------
// Pitches
// ---------------------------------------------------------------------------

/**
 * Nine-parameter constant-acceleration trajectory model.
 *
 * This is the actual measured flight of the pitch. Position at time t is
 *   p(t) = p0 + v0*t + 0.5*a*t^2
 * with t = 0 at the release measurement plane (y0, nominally 50 ft).
 * Units: position ft, velocity ft/s, acceleration ft/s^2.
 */
export interface Trajectory {
  x0: number;
  y0: number;
  z0: number;
  vx0: number;
  vy0: number;
  vz0: number;
  ax: number;
  ay: number;
  az: number;
}

export interface PitchVelocity {
  /** Release speed, mph. */
  start: number | null;
  /** Speed crossing the plate, mph. */
  end: number | null;
  /** Release-to-plate flight time, seconds. */
  plateTime: number | null;
  /** Release extension toward the plate, feet. */
  extension: number | null;
}

export interface PitchLocation {
  /** Horizontal plate location, feet from center. Positive = catcher's right. */
  px: number | null;
  /** Height above the ground at the plate, feet. */
  pz: number | null;
  /** MLB zone number 1-9 (in zone) or 11-14 (out of zone). */
  zone: number | null;
}

/** The batter-specific strike zone for this pitch, in feet. */
export interface StrikeZone {
  top: number;
  bottom: number;
  /** Plate width in feet (17 inches). */
  halfWidth: number;
}

export interface PitchMovement {
  /** Horizontal break, inches. */
  horizontal: number | null;
  /** Total vertical break, inches. */
  vertical: number | null;
  /** Vertical break with gravity removed ("induced"), inches. */
  inducedVertical: number | null;
  breakAngle: number | null;
  breakLength: number | null;
  spinRate: number | null;
  /** Spin axis, degrees on a clock face. */
  spinDirection: number | null;
}

export interface BattedBall {
  /** Exit velocity off the bat, mph. */
  exitVelocity: number | null;
  launchAngle: number | null;
  /** Projected total distance, feet. */
  distance: number | null;
  /** e.g. "fly_ball", "line_drive", "ground_ball", "popup". */
  trajectory: string | null;
  hardness: string | null;
  /** Scorer's fielding position where the ball was fielded, e.g. "7". */
  location: string | null;
  /** Landing spot in feet relative to home plate (+x right field, +y center). */
  landing: { x: number; y: number } | null;
  /** Expected batting average on contact, 0-1. From Baseball Savant. */
  expectedBattingAverage: number | null;
  isOut: boolean | null;
}

export interface Pitch {
  /** Stable, deterministic id: `${gamePk}:${atBatIndex}:${pitchNumber}`. */
  id: string;
  gamePk: number;
  atBatIndex: number;
  /** 1-based index of this pitch within its at-bat. */
  pitchNumber: number;
  inning: number;
  half: InningHalf;
  /** When the pitch was thrown, ISO-8601 UTC. */
  timestamp: string | null;

  batter: PlayerRef | null;
  pitcher: PlayerRef | null;
  /** Batter handedness, "L" or "R". */
  batSide: string | null;
  /** Pitcher handedness, "L" or "R". */
  pitchHand: string | null;

  /** Count *before* this pitch was thrown. */
  balls: number;
  strikes: number;
  outs: number;

  pitchType: { code: string; name: string } | null;
  call: { code: string; description: string } | null;
  isStrike: boolean;
  isBall: boolean;
  isInPlay: boolean;

  velocity: PitchVelocity;
  location: PitchLocation;
  strikeZone: StrikeZone | null;
  movement: PitchMovement;
  /** Present when the feed published full tracking data. */
  trajectory: Trajectory | null;
  /** Present only when the pitch was put in play. */
  hit: BattedBall | null;

  /** Outcome of the at-bat, set on the final pitch of a plate appearance. */
  atBatResult: { event: string; description: string; rbi: number } | null;

  /**
   * Baseball Savant play id. Also the key for the free per-play video clip at
   * baseballsavant.mlb.com/sporty-videos?playId=... — carried for later use;
   * nothing in the pipeline depends on it.
   */
  playId: string | null;
}
