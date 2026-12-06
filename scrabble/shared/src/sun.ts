/**
 * Solar position, for tying the scene's light to the real sky over the ballpark.
 *
 * Computed rather than fetched. A weather feed's `is_day` flag is a boolean, and
 * a boolean cannot render dusk — the interesting light is exactly the hour
 * either side of the switch. Solar elevation is deterministic given latitude,
 * longitude and time, so it costs nothing to derive and gives a continuous value
 * to drive the sky, the stars and the shadows from.
 *
 * Follows the NOAA low-precision algorithm: good to about a minute of sunrise
 * over the next century, which is far beyond what a sky gradient needs.
 */

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

/** Days since the J2000.0 epoch. */
function julianCenturies(date: Date): number {
  const julianDay = date.getTime() / 86_400_000 + 2440587.5;
  return (julianDay - 2451545) / 36525;
}

export interface SolarPosition {
  /** Degrees above the horizon. Negative is below. */
  elevation: number;
  /** Degrees clockwise from north. */
  azimuth: number;
}

export function solarPosition(
  latitude: number,
  longitude: number,
  date: Date,
): SolarPosition {
  const t = julianCenturies(date);

  // Geometric mean longitude and anomaly of the sun, degrees.
  const meanLongitude = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
  const meanAnomaly = 357.52911 + t * (35999.05029 - 0.0001537 * t);

  // Equation of centre: the correction for the orbit being elliptical.
  const centre =
    Math.sin(meanAnomaly * RAD) * (1.914602 - t * (0.004817 + 0.000014 * t)) +
    Math.sin(2 * meanAnomaly * RAD) * (0.019993 - 0.000101 * t) +
    Math.sin(3 * meanAnomaly * RAD) * 0.000289;

  const trueLongitude = meanLongitude + centre;
  const omega = 125.04 - 1934.136 * t;
  const apparentLongitude = trueLongitude - 0.00569 - 0.00478 * Math.sin(omega * RAD);

  // Obliquity of the ecliptic — the tilt that gives us seasons.
  const meanObliquity =
    23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60;
  const obliquity = meanObliquity + 0.00256 * Math.cos(omega * RAD);

  const declination =
    Math.asin(Math.sin(obliquity * RAD) * Math.sin(apparentLongitude * RAD)) * DEG;

  // Equation of time, minutes: the difference between clock and sundial.
  const y = Math.tan((obliquity / 2) * RAD) ** 2;
  const eccentricity = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const equationOfTime =
    4 *
    DEG *
    (y * Math.sin(2 * meanLongitude * RAD) -
      2 * eccentricity * Math.sin(meanAnomaly * RAD) +
      4 *
        eccentricity *
        y *
        Math.sin(meanAnomaly * RAD) *
        Math.cos(2 * meanLongitude * RAD) -
      0.5 * y * y * Math.sin(4 * meanLongitude * RAD) -
      1.25 * eccentricity * eccentricity * Math.sin(2 * meanAnomaly * RAD));

  // Minutes past UTC midnight.
  const minutes =
    date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;

  // Hour angle: how far the sun is from the local meridian.
  let trueSolarTime = (minutes + equationOfTime + 4 * longitude) % 1440;
  if (trueSolarTime < 0) trueSolarTime += 1440;
  const hourAngle = trueSolarTime / 4 < 0 ? trueSolarTime / 4 + 180 : trueSolarTime / 4 - 180;

  const zenith =
    Math.acos(
      Math.sin(latitude * RAD) * Math.sin(declination * RAD) +
        Math.cos(latitude * RAD) *
          Math.cos(declination * RAD) *
          Math.cos(hourAngle * RAD),
    ) * DEG;

  let azimuth: number;
  const denominator = Math.cos(latitude * RAD) * Math.sin(zenith * RAD);
  if (Math.abs(denominator) > 1e-9) {
    let value =
      (Math.sin(latitude * RAD) * Math.cos(zenith * RAD) - Math.sin(declination * RAD)) /
      denominator;
    value = Math.min(1, Math.max(-1, value));
    azimuth = 180 - Math.acos(value) * DEG;
    if (hourAngle > 0) azimuth = 360 - azimuth;
  } else {
    azimuth = declination > latitude ? 180 : 0;
  }

  return { elevation: 90 - zenith, azimuth: ((azimuth % 360) + 360) % 360 };
}

export type DaylightPhase = 'day' | 'golden' | 'civil' | 'nautical' | 'night';

/**
 * The lighting phase for a solar elevation.
 *
 * Boundaries are the standard twilight definitions, plus a "golden" band just
 * above the horizon where the light is warm and low.
 */
export function daylightPhase(elevation: number): DaylightPhase {
  if (elevation > 6) return 'day';
  if (elevation > -0.833) return 'golden'; // to sunset, refraction included
  if (elevation > -6) return 'civil';
  if (elevation > -18) return 'nautical';
  return 'night';
}

/**
 * How visible the stars are, 0 to 1.
 *
 * They begin to show through civil twilight and are fully out by the end of
 * astronomical twilight, which is what the eye actually does.
 */
export function starVisibility(elevation: number): number {
  if (elevation > -6) return 0;
  if (elevation < -18) return 1;
  return (-elevation - 6) / 12;
}

/**
 * Fraction of full daylight, 0 to 1, for blending the sky and the field.
 *
 * Ramps across the horizon rather than switching, so dusk reads as dusk.
 */
export function daylightFactor(elevation: number): number {
  if (elevation >= 6) return 1;
  if (elevation <= -12) return 0;
  return (elevation + 12) / 18;
}
