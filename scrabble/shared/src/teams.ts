/**
 * Team colours, for uniforms and emblems.
 *
 * The Stats API publishes team names and abbreviations but no colours, so this
 * table is hand-entered from each club's well-known primary and secondary. It
 * exists so a Giants sprite wears black and orange rather than a generic grey.
 *
 * The emblems drawn from this are lettermark roundels — the team's own
 * abbreviation on its own colours. They are deliberately not reproductions of
 * any club's actual logo, which is trademarked artwork.
 */

export interface TeamColours {
  /** Cap and trim. */
  primary: string;
  /** Jersey body. */
  secondary: string;
  /** Lettering on the emblem. */
  accent: string;
}

const TEAMS: Record<string, TeamColours> = {
  ARI: { primary: '#a71930', secondary: '#e3d4ad', accent: '#e3d4ad' },
  ATH: { primary: '#003831', secondary: '#efb21e', accent: '#efb21e' },
  ATL: { primary: '#13274f', secondary: '#ce1141', accent: '#ffffff' },
  BAL: { primary: '#df4601', secondary: '#000000', accent: '#ffffff' },
  BOS: { primary: '#bd3039', secondary: '#0c2340', accent: '#ffffff' },
  CHC: { primary: '#0e3386', secondary: '#cc3433', accent: '#ffffff' },
  CIN: { primary: '#c6011f', secondary: '#000000', accent: '#ffffff' },
  CLE: { primary: '#00385d', secondary: '#e50022', accent: '#ffffff' },
  COL: { primary: '#33006f', secondary: '#c4ced4', accent: '#c4ced4' },
  CWS: { primary: '#27251f', secondary: '#c4ced4', accent: '#c4ced4' },
  DET: { primary: '#0c2340', secondary: '#fa4616', accent: '#ffffff' },
  HOU: { primary: '#002d62', secondary: '#eb6e1f', accent: '#eb6e1f' },
  KC: { primary: '#004687', secondary: '#bd9b60', accent: '#bd9b60' },
  LAA: { primary: '#ba0021', secondary: '#003263', accent: '#ffffff' },
  LAD: { primary: '#005a9c', secondary: '#ffffff', accent: '#ffffff' },
  MIA: { primary: '#00a3e0', secondary: '#000000', accent: '#ffffff' },
  MIL: { primary: '#12284b', secondary: '#ffc52f', accent: '#ffc52f' },
  MIN: { primary: '#002b5c', secondary: '#d31145', accent: '#ffffff' },
  NYM: { primary: '#002d72', secondary: '#ff5910', accent: '#ff5910' },
  NYY: { primary: '#132448', secondary: '#c4ced3', accent: '#ffffff' },
  PHI: { primary: '#e81828', secondary: '#002d72', accent: '#ffffff' },
  PIT: { primary: '#27251f', secondary: '#fdb827', accent: '#fdb827' },
  SD: { primary: '#2f241d', secondary: '#ffc425', accent: '#ffc425' },
  SEA: { primary: '#0c2c56', secondary: '#005c5c', accent: '#c4ced4' },
  SF: { primary: '#27251f', secondary: '#fd5a1e', accent: '#fd5a1e' },
  STL: { primary: '#c41e3a', secondary: '#0c2340', accent: '#ffffff' },
  TB: { primary: '#092c5c', secondary: '#8fbce6', accent: '#8fbce6' },
  TEX: { primary: '#003278', secondary: '#c0111f', accent: '#ffffff' },
  TOR: { primary: '#134a8e', secondary: '#1d2d5c', accent: '#e8291c' },
  WSH: { primary: '#ab0003', secondary: '#14225a', accent: '#ffffff' },
};

/** Neutral fallback for anything not in the table (other levels, demo games). */
const DEFAULT: TeamColours = {
  primary: '#3b4a5a',
  secondary: '#d8dce0',
  accent: '#ffffff',
};

/** Relative luminance, 0-1. */
function luminance(hex: string): number {
  const n = Number.parseInt(hex.replace('#', '').slice(0, 6), 16);
  if (!Number.isFinite(n)) return 0.5;
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

/**
 * The team colour to letter a dark scoreboard in.
 *
 * Several clubs' primaries are near-black — the Giants' is #27251f — which is
 * invisible on an unlit LED panel. So this picks whichever of the club's three
 * colours carries best against a dark ground, and lifts it toward white if even
 * the brightest is too dark to read.
 */
export function boardInk(abbreviation: string | null | undefined): string {
  const c = teamColours(abbreviation);
  const best = [c.secondary, c.accent, c.primary].reduce((a, b) =>
    luminance(a) >= luminance(b) ? a : b,
  );

  const l = luminance(best);
  if (l >= 0.35) return best;

  // Lift toward white by however far short it falls.
  const n = Number.parseInt(best.replace('#', '').slice(0, 6), 16);
  const t = Math.min(0.75, (0.35 - l) * 1.8);
  const lift = (v: number) => Math.round(v + (255 - v) * t);
  return (
    '#' +
    [lift((n >> 16) & 255), lift((n >> 8) & 255), lift(n & 255)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function teamColours(abbreviation: string | null | undefined): TeamColours {
  if (!abbreviation) return DEFAULT;
  return TEAMS[abbreviation.toUpperCase()] ?? DEFAULT;
}

/** True when the table actually has this club, rather than falling back. */
export function hasTeamColours(abbreviation: string | null | undefined): boolean {
  return !!abbreviation && abbreviation.toUpperCase() in TEAMS;
}
