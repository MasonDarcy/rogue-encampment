/**
 * Where the nine defenders stand.
 *
 * An important caveat, since it determines how much these positions can be
 * trusted: **MLB's free feeds publish no fielder coordinates.** Player tracking
 * exists in Statcast but is not exposed, so nothing here is measured.
 *
 * What the feeds *do* give, exactly, is:
 *   - who is playing each of the nine positions, by name (`linescore.defense`)
 *   - who is standing on each base (`linescore.offense`)
 *   - who is at bat, and which side they hit from
 *   - which fielder actually fielded each batted ball (`hitData.location`)
 *
 * So the identities, the baserunners and the play outcomes are real; only the
 * standing positions are nominal — a textbook alignment, adjusted for batter
 * handedness. They are honest to within where a fielder would ordinarily be,
 * and should not be read as where anyone actually stood.
 */

export type PositionCode = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface FieldingSpot {
  code: PositionCode;
  abbreviation: string;
  name: string;
  /** Feet, +x toward right field, +y toward centre field. */
  x: number;
  y: number;
}

/** Textbook alignment against a neutral hitter. */
export const FIELDING_POSITIONS: Record<PositionCode, FieldingSpot> = {
  1: { code: 1, abbreviation: 'P', name: 'Pitcher', x: 0, y: 58 },
  2: { code: 2, abbreviation: 'C', name: 'Catcher', x: 0, y: -7 },
  3: { code: 3, abbreviation: '1B', name: 'First base', x: 74, y: 92 },
  4: { code: 4, abbreviation: '2B', name: 'Second base', x: 42, y: 147 },
  5: { code: 5, abbreviation: '3B', name: 'Third base', x: -74, y: 92 },
  6: { code: 6, abbreviation: 'SS', name: 'Shortstop', x: -44, y: 147 },
  7: { code: 7, abbreviation: 'LF', name: 'Left field', x: -196, y: 238 },
  8: { code: 8, abbreviation: 'CF', name: 'Centre field', x: 0, y: 318 },
  9: { code: 9, abbreviation: 'RF', name: 'Right field', x: 196, y: 238 },
};

/**
 * The alignment, shaded for batter handedness.
 *
 * Defences shade toward a hitter's pull side, which is the one adjustment
 * general enough to make without pretending to know a specific team's
 * positioning card. Left-handed hitters pull to right field, so everyone slides
 * that way, and vice versa. The battery does not move.
 */
export function alignment(batSide: string | null): FieldingSpot[] {
  const shift = batSide === 'L' ? 1 : batSide === 'R' ? -1 : 0;

  return (Object.keys(FIELDING_POSITIONS) as unknown as PositionCode[])
    .map((key) => Number(key) as PositionCode)
    .sort((a, b) => a - b)
    .map((code) => {
      const spot = FIELDING_POSITIONS[code];
      // Pitcher and catcher are fixed by the rules; nobody else is.
      if (code === 1 || code === 2 || shift === 0) return spot;

      const outfield = code >= 7;
      const slide = outfield ? 26 : 12;
      return { ...spot, x: spot.x + shift * slide };
    });
}

/** Base positions, feet. */
export const BASE_POSITIONS = {
  first: { x: 90 / Math.SQRT2, y: 90 / Math.SQRT2 },
  second: { x: 0, y: 90 * Math.SQRT2 },
  third: { x: -90 / Math.SQRT2, y: 90 / Math.SQRT2 },
} as const;

/** Where a batter stands, by the side they hit from. */
export function batterBox(batSide: string | null): { x: number; y: number } {
  // Boxes sit either side of the plate, a little in front of its tip.
  return { x: batSide === 'L' ? 3.2 : -3.2, y: 1.5 };
}

/** On-deck circle, on the same side as the batter's dugout-facing box. */
export const ON_DECK = { x: -26, y: -16 } as const;
