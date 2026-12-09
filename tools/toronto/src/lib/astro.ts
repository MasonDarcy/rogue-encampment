/**
 * Where the sun and moon are, and how full the moon is.
 *
 * The formulas are SunCalc's (Vladimir Agafonkin, BSD-2-Clause), themselves
 * from Astronomy Answers: good to a fraction of a degree, which is far finer
 * than a little sky picture needs, and they run in microseconds.
 */

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
const J1970 = 2440588;
const J2000 = 2451545;
const OBLIQUITY = RAD * 23.4397;

const toDays = (date: Date) => date.valueOf() / DAY_MS - 0.5 + J1970 - J2000;
const rightAscension = (l: number, b: number) =>
  Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY), Math.cos(l));
const declination = (l: number, b: number) =>
  Math.asin(Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l));
const azimuth = (H: number, phi: number, dec: number) =>
  Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi));
const altitude = (H: number, phi: number, dec: number) =>
  Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
const siderealTime = (d: number, lw: number) => RAD * (280.16 + 360.9856235 * d) - lw;

function sunCoords(d: number) {
  const M = RAD * (357.5291 + 0.98560028 * d);
  const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + RAD * 102.9372 + Math.PI;
  return { dec: declination(L, 0), ra: rightAscension(L, 0) };
}

function moonCoords(d: number) {
  const L = RAD * (218.316 + 13.176396 * d);
  const M = RAD * (134.963 + 13.064993 * d);
  const F = RAD * (93.272 + 13.22935 * d);
  const l = L + RAD * 6.289 * Math.sin(M);
  const b = RAD * 5.128 * Math.sin(F);
  return { ra: rightAscension(l, b), dec: declination(l, b), dist: 385001 - 20905 * Math.cos(M) };
}

export interface SkyPosition {
  /** Degrees above the horizon (negative below). */
  altitude: number;
  /** Degrees from south, positive toward the west. */
  azimuth: number;
}

export function sunPosition(date: Date, lat: number, lon: number): SkyPosition {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const c = sunCoords(d);
  const H = siderealTime(d, lw) - c.ra;
  return { altitude: altitude(H, phi, c.dec) / RAD, azimuth: azimuth(H, phi, c.dec) / RAD };
}

export interface MoonState extends SkyPosition {
  /** Lit fraction of the disc, 0..1. */
  fraction: number;
  /** 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter. */
  phase: number;
  /** Radians, clockwise on screen from straight up, toward the lit limb. */
  limbAngle: number;
}

export function moonState(date: Date, lat: number, lon: number): MoonState {
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const d = toDays(date);
  const m = moonCoords(d);
  const H = siderealTime(d, lw) - m.ra;
  let h = altitude(H, phi, m.dec);
  // Refraction lifts objects near the horizon a little.
  if (h > 0) h += 0.0002967 / Math.tan(h + 0.00312536 / (h + 0.08901179));
  const parallactic = Math.atan2(Math.sin(H), Math.tan(phi) * Math.cos(m.dec) - Math.sin(m.dec) * Math.cos(H));

  const s = sunCoords(d);
  const sunDist = 149598000;
  const elong = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const inc = Math.atan2(sunDist * Math.sin(elong), m.dist - sunDist * Math.cos(elong));
  // Position angle of the lit limb, eastward from celestial north.
  const angle = Math.atan2(
    Math.cos(s.dec) * Math.sin(s.ra - m.ra),
    Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra),
  );
  return {
    altitude: h / RAD,
    azimuth: azimuth(H, phi, m.dec) / RAD,
    fraction: (1 + Math.cos(inc)) / 2,
    phase: 0.5 + (0.5 * inc * (angle < 0 ? -1 : 1)) / Math.PI,
    // Measured from the zenith, eastward. Facing south, east is to the left,
    // so on screen that is counter-clockwise: negate for canvas rotation.
    limbAngle: -(angle - parallactic),
  };
}

export type MoonPhaseName = 'new' | 'waxingCrescent' | 'firstQuarter' | 'waxingGibbous' | 'full' | 'waningGibbous' | 'lastQuarter' | 'waningCrescent';

export function phaseName(phase: number): MoonPhaseName {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.03 || p > 0.97) return 'new';
  if (p < 0.22) return 'waxingCrescent';
  if (p < 0.28) return 'firstQuarter';
  if (p < 0.47) return 'waxingGibbous';
  if (p < 0.53) return 'full';
  if (p < 0.72) return 'waningGibbous';
  if (p < 0.78) return 'lastQuarter';
  return 'waningCrescent';
}
