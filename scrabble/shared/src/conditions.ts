/**
 * Real-world conditions for the ballpark's surroundings.
 *
 * The scene is tied to actual weather at a real place, so the sky, the light and
 * any precipitation on screen reflect what is happening there right now.
 */

export type SkyCategory =
  | 'clear'
  | 'partly'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

export interface WeatherNow {
  temperatureC: number;
  apparentC: number;
  humidityPct: number;
  /** Precipitation in the last hour, mm. */
  precipitationMm: number;
  cloudCoverPct: number;
  windKph: number;
  windDirectionDeg: number;
  isDay: boolean;
  /** Sea-level pressure, hPa. */
  pressureHpa: number | null;
  /** Horizontal visibility, metres. */
  visibilityM: number | null;
  /** Peak gust, km/h. */
  gustKph: number | null;
  /** WMO weather interpretation code. */
  code: number;
  description: string;
  /** Under nine characters, for the videoboard's narrow column. */
  shortDescription: string;
  category: SkyCategory;
  observedAt: string;
}

export interface ForecastDay {
  date: string;
  code: number;
  description: string;
  maxC: number;
  minC: number;
  precipitationProbabilityPct: number | null;
}

/**
 * Air quality and ultraviolet exposure.
 *
 * A separate concern from the weather: different upstream service, different
 * refresh cadence, and it is perfectly normal for one to be available when the
 * other is not.
 */
export interface AirQuality {
  /** US AQI, 0-500. */
  usAqi: number | null;
  europeanAqi: number | null;
  /** Fine particulate, ug/m3. */
  pm25: number | null;
  pm10: number | null;
  ozone: number | null;
  /** UV index, 0-11+. */
  uvIndex: number | null;
  observedAt: string;
}

/** Plain-language band for a US AQI reading, using the EPA's own thresholds. */
export function aqiBand(aqi: number): { label: string; short: string; severity: number } {
  if (aqi <= 50) return { label: 'Good', short: 'GOOD', severity: 0 };
  if (aqi <= 100) return { label: 'Moderate', short: 'MODERATE', severity: 1 };
  if (aqi <= 150) return { label: 'Unhealthy for sensitive groups', short: 'SENSITIVE', severity: 2 };
  if (aqi <= 200) return { label: 'Unhealthy', short: 'UNHEALTHY', severity: 3 };
  if (aqi <= 300) return { label: 'Very unhealthy', short: 'VERY BAD', severity: 4 };
  return { label: 'Hazardous', short: 'HAZARDOUS', severity: 5 };
}

/** The WHO's UV index bands. */
export function uvBand(uv: number): { label: string; short: string; severity: number } {
  if (uv < 3) return { label: 'Low', short: 'LOW', severity: 0 };
  if (uv < 6) return { label: 'Moderate', short: 'MODERATE', severity: 1 };
  if (uv < 8) return { label: 'High', short: 'HIGH', severity: 2 };
  if (uv < 11) return { label: 'Very high', short: 'VERY HIGH', severity: 3 };
  return { label: 'Extreme', short: 'EXTREME', severity: 4 };
}

export type TickerKind = 'weather' | 'forecast' | 'advisory' | 'news' | 'air';

export interface TickerItem {
  kind: TickerKind;
  text: string;
  source?: string;
}

export interface Conditions {
  /** "Seattle, WA" — the place these readings describe. */
  place: string;
  latitude: number;
  longitude: number;
  /** IANA zone, so the board clock shows the ballpark's local time. */
  timezone: string;
  updatedAt: string;
  weather: WeatherNow | null;
  air: AirQuality | null;
  forecast: ForecastDay[];
  /** Ready-to-scroll lines for the outfield board. */
  ticker: TickerItem[];

  /**
   * The ballpark these readings were taken at.
   *
   * Null only for the fallback location used before a game is selected. When
   * set, the scene draws this park's sky: the sun is placed from these
   * coordinates, so a night game in Seattle is dark while an afternoon game in
   * Baltimore three time zones east is not.
   */
  venue: {
    id: number;
    name: string;
    /** Whether the sky is in play; a dome should not rain on the field. */
    roof: 'open' | 'dome' | 'retractable';
  } | null;

  /**
   * A compact reading for where the *viewer* is, carried alongside the
   * ballpark's.
   *
   * The scene follows the game, which is the point — but the local weather was
   * why this was built, and losing it entirely to show San Diego's would be a
   * bad trade. It rides along rather than getting its own channel because it is
   * three fields, not a second full set of conditions.
   */
  home: {
    place: string;
    temperatureC: number;
    description: string;
  } | null;
}

/**
 * WMO weather interpretation codes, as published with the forecast.
 *
 * `category` is what the renderer switches on: it collapses the ~28 codes into
 * the handful of visual states the scene can actually depict.
 */
const WMO: Record<number, { description: string; category: SkyCategory }> = {
  0: { description: 'Clear', category: 'clear' },
  1: { description: 'Mainly clear', category: 'clear' },
  2: { description: 'Partly cloudy', category: 'partly' },
  3: { description: 'Overcast', category: 'cloudy' },
  45: { description: 'Fog', category: 'fog' },
  48: { description: 'Freezing fog', category: 'fog' },
  51: { description: 'Light drizzle', category: 'drizzle' },
  53: { description: 'Drizzle', category: 'drizzle' },
  55: { description: 'Heavy drizzle', category: 'drizzle' },
  56: { description: 'Freezing drizzle', category: 'drizzle' },
  57: { description: 'Freezing drizzle', category: 'drizzle' },
  61: { description: 'Light rain', category: 'rain' },
  63: { description: 'Rain', category: 'rain' },
  65: { description: 'Heavy rain', category: 'rain' },
  66: { description: 'Freezing rain', category: 'rain' },
  67: { description: 'Freezing rain', category: 'rain' },
  71: { description: 'Light snow', category: 'snow' },
  73: { description: 'Snow', category: 'snow' },
  75: { description: 'Heavy snow', category: 'snow' },
  77: { description: 'Snow grains', category: 'snow' },
  80: { description: 'Light showers', category: 'rain' },
  81: { description: 'Showers', category: 'rain' },
  82: { description: 'Violent showers', category: 'rain' },
  85: { description: 'Snow showers', category: 'snow' },
  86: { description: 'Heavy snow showers', category: 'snow' },
  95: { description: 'Thunderstorm', category: 'thunder' },
  96: { description: 'Thunderstorm with hail', category: 'thunder' },
  99: { description: 'Thunderstorm with hail', category: 'thunder' },
};

export function describeWeatherCode(code: number): {
  description: string;
  category: SkyCategory;
} {
  return WMO[code] ?? { description: 'Unknown', category: 'cloudy' };
}

/**
 * A short form of the description, for the videoboard.
 *
 * The board fits twelve characters a line, and "Thunderstorm with hail"
 * truncated mid-word reads as a bug rather than as a forecast.
 */
const SHORT: Record<string, string> = {
  Clear: 'CLEAR',
  'Mainly clear': 'CLEAR',
  'Partly cloudy': 'PT CLOUD',
  Overcast: 'OVERCAST',
  Fog: 'FOG',
  'Freezing fog': 'FRZ FOG',
  'Light drizzle': 'DRIZZLE',
  Drizzle: 'DRIZZLE',
  'Heavy drizzle': 'DRIZZLE',
  'Freezing drizzle': 'FRZ DRIZ',
  'Light rain': 'LT RAIN',
  Rain: 'RAIN',
  'Heavy rain': 'HVY RAIN',
  'Freezing rain': 'FRZ RAIN',
  'Light snow': 'LT SNOW',
  Snow: 'SNOW',
  'Heavy snow': 'HVY SNOW',
  'Snow grains': 'SNOW',
  'Light showers': 'SHOWERS',
  Showers: 'SHOWERS',
  'Violent showers': 'DOWNPOUR',
  'Snow showers': 'SNOW SHW',
  'Heavy snow showers': 'SNOW SHW',
  Thunderstorm: 'T-STORM',
  'Thunderstorm with hail': 'T-STORM',
};

export function shortWeather(description: string): string {
  return SHORT[description] ?? description.toUpperCase().slice(0, 8);
}

/** Compass point for a wind bearing, for display. */
export function compassPoint(degrees: number): string {
  const points = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16;
  return points[index] ?? 'N';
}

/** True when the category should put precipitation particles on screen. */
export function isPrecipitating(category: SkyCategory): boolean {
  return (
    category === 'drizzle' ||
    category === 'rain' ||
    category === 'snow' ||
    category === 'thunder'
  );
}
