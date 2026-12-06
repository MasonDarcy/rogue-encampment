/**
 * Wildfire watch for a place.
 *
 * Data comes from the Canadian Wildland Fire Information System, run by Natural
 * Resources Canada: satellite hotspot detections, mapped fire perimeters, and the
 * Fire Weather Index from their station network. All of it public, no key.
 *
 * Three separate things, deliberately kept separate because they answer different
 * questions:
 *
 *   - Hotspots are what a satellite saw burning in the last day. Many are small,
 *     some are agricultural, and a few are the first sign of something.
 *   - Perimeters are fires somebody has actually mapped, with an area. Fewer, later,
 *     and far more meaningful.
 *   - The Fire Weather Index says how readily the bush would burn if it were lit,
 *     which on most days is the only one of the three that is not zero.
 */

/** A satellite hotspot detection. */
export interface Hotspot {
  latitude: number;
  longitude: number;
  /** When the satellite saw it, ISO-8601. */
  seenAt: string;
  /** Sensor and platform, e.g. "VIIRS" / "NOAA-20". */
  sensor: string;
  satellite: string;
  /** Kilometres from the place being watched. */
  distanceKm: number;
  /** Compass bearing from the place, degrees from north. */
  bearing: number;
}

/** A mapped fire perimeter. */
export interface FirePerimeter {
  /** Hectares. */
  areaHa: number;
  /** First and most recent detection, ISO-8601. */
  firstSeen: string;
  lastSeen: string;
  /** Centroid. */
  latitude: number;
  longitude: number;
  distanceKm: number;
  bearing: number;
}

/** A Fire Weather Index reading from the nearest reporting station. */
export interface FireWeather {
  station: string;
  distanceKm: number;
  /** Fire Weather Index: the headline number, 0 upward. */
  fwi: number | null;
  /** Fine Fuel Moisture Code — how dry the surface litter is, 0-101. */
  ffmc: number | null;
  /** Duff Moisture Code and Drought Code: deeper, slower-drying layers. */
  dmc: number | null;
  dc: number | null;
  /** Initial Spread Index: how fast a new fire would run. */
  isi: number | null;
  temperatureC: number | null;
  humidityPct: number | null;
  windKph: number | null;
  observedAt: string;
}

export interface FireWatch {
  /** The place being watched. */
  place: string;
  latitude: number;
  longitude: number;
  /** How far out the search went, kilometres. */
  radiusKm: number;
  hotspots: Hotspot[];
  perimeters: FirePerimeter[];
  weather: FireWeather | null;
  updatedAt: string;
  /** Set when the upstream service could not be reached. */
  stale: boolean;
}

/**
 * How far out the fire watch can look, and the rings drawn at each range.
 *
 * The widest is 1600km, which covers Ontario end to end — Hudson Bay to Windsor is
 * about 1700km, and at that range the plot answers "is the province on fire", which
 * in a bad August is a real question. Rings are chosen per level rather than
 * computed, because round numbers are readable and 533km is not.
 */
export const FIRE_RANGES: readonly { radiusKm: number; label: string; rings: readonly number[] }[] = [
  { radiusKm: 100, label: 'Local', rings: [25, 50, 75, 100] },
  { radiusKm: 300, label: 'Region', rings: [50, 100, 200, 300] },
  { radiusKm: 800, label: 'Wide', rings: [100, 250, 500, 800] },
  { radiusKm: 1600, label: 'Ontario', rings: [200, 500, 1000, 1600] },
];

export const ringsFor = (radiusKm: number): readonly number[] =>
  FIRE_RANGES.find((r) => r.radiusKm === radiusKm)?.rings ?? [radiusKm];

const R_EARTH_KM = 6371;
const DEG = Math.PI / 180;

/**
 * Great-circle distance in kilometres.
 *
 * Haversine rather than a flat approximation: at 300km a flat-earth calculation is
 * out by a few kilometres, and the whole point of the panel is telling somebody how
 * far away a fire is.
 */
export function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = (lat2 - lat1) * DEG;
  const dLon = (lon2 - lon1) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLon / 2) ** 2;
  return 2 * R_EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Initial bearing from the first point to the second, degrees from north. */
export function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLon = (lon2 - lon1) * DEG;
  const y = Math.sin(dLon) * Math.cos(lat2 * DEG);
  const x =
    Math.cos(lat1 * DEG) * Math.sin(lat2 * DEG) -
    Math.sin(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.cos(dLon);
  return (Math.atan2(y, x) / DEG + 360) % 360;
}

/** "NNE", "SW" — for saying which way something is. */
export function compass(deg: number): string {
  const points = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return points[Math.round(((deg % 360) / 22.5)) % 16]!;
}

/**
 * Plain-language band for a Fire Weather Index value.
 *
 * Thresholds follow the Canadian Forest Fire Danger Rating System's usual public
 * bands. The numbers alone mean nothing to anybody who has not worked a fire line,
 * and the whole value of showing an index is the word beside it.
 */
export function fireDanger(fwi: number): { label: string; severity: number } {
  if (fwi < 5) return { label: 'Low', severity: 0 };
  if (fwi < 12) return { label: 'Moderate', severity: 1 };
  if (fwi < 21) return { label: 'High', severity: 2 };
  if (fwi < 30) return { label: 'Very high', severity: 3 };
  return { label: 'Extreme', severity: 4 };
}
