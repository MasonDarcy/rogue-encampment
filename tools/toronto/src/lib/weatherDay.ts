import { moonState, sunPosition } from './astro';

/*
 * Today's weather in Toronto hour by hour, for the Weather tab's street scene: from
 * Open-Meteo (no key needed), for Yonge & Eglinton, in Toronto time, with the UV index,
 * the air quality (US AQI, from Open-Meteo's air-quality service) and the sun's and
 * moon's height in the sky worked out for each hour (lib/astro).
 */

export const LAT = 43.7069;
export const LON = -79.3985;

export type Sky = 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export interface Hour {
  /** 0–23, Toronto time. */
  hour: number;
  temp: number;
  feels: number;
  /** mm in the hour, and of it, snow in cm. */
  precip: number;
  snowfall: number;
  /** Snow lying on the ground, in metres. */
  snowDepth: number;
  /** 0–100 */
  cloud: number;
  /** km/h */
  wind: number;
  code: number;
  /** The UV index, and the US air quality index (null if the air-quality service didn't answer). */
  uv: number;
  aqi: number | null;
  sky: Sky;
  /** Degrees above the horizon, at the middle of the hour. */
  sunAlt: number;
  moonAlt: number;
}

export interface Day {
  /** "2026-10-14" */
  date: string;
  hours: Hour[];
  /** Minutes after midnight. */
  sunrise: number;
  sunset: number;
  hi: number;
  lo: number;
  /** The moon's lit fraction, 0–1, and whether it is waxing. */
  moonLit: number;
  waxing: boolean;
}

/** The WMO weather code, as the kind of sky the scene draws. */
export function skyOf(code: number, precip: number, snowfall: number): Sky {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86 || snowfall > 0.05) return 'snow';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code === 45 || code === 48) return 'fog';
  if (precip > 0.2) return 'rain';
  return code >= 2 ? 'cloudy' : 'clear';
}

/** Toronto wall-clock time on a date, as a real moment, given the offset Open-Meteo reports. */
const moment = (date: string, minutes: number, offsetSec: number) => new Date(Date.parse(`${date}T00:00:00Z`) + minutes * 60_000 - offsetSec * 1000);

/** The sun's and moon's heights through the day, and the moon's phase. */
export function skyBodies(date: string, offsetSec: number) {
  const alt = (minutes: number) => sunPosition(moment(date, minutes, offsetSec), LAT, LON).altitude;
  const moonAt = (minutes: number) => moonState(moment(date, minutes, offsetSec), LAT, LON);
  return { alt, moonAt };
}

const URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  '&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,snow_depth,weather_code,cloud_cover,wind_speed_10m,uv_index' +
  '&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=America%2FToronto';

interface Raw {
  utc_offset_seconds: number;
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation: number[];
    snowfall: number[];
    snow_depth: number[];
    weather_code: number[];
    cloud_cover: number[];
    wind_speed_10m: number[];
    uv_index: number[];
  };
  daily: { sunrise: string[]; sunset: string[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
}

const minutesOf = (iso: string) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));

/** Build a day from hourly values (the live feed's, or a made-up one's). */
export function makeDay(date: string, offsetSec: number, h: Omit<Hour, 'sky' | 'sunAlt' | 'moonAlt' | 'hour'>[], hi?: number, lo?: number): Day {
  const { alt, moonAt } = skyBodies(date, offsetSec);
  const hours: Hour[] = h.map((x, i) => ({
    ...x,
    hour: i,
    sky: skyOf(x.code, x.precip, x.snowfall),
    sunAlt: alt(i * 60 + 30),
    moonAlt: moonAt(i * 60 + 30).altitude,
  }));
  // Sunrise and sunset: where the sun's height crosses the horizon, found minute by minute.
  let sunrise = 6 * 60;
  let sunset = 18 * 60;
  for (let m = 1; m < 24 * 60; m += 2) {
    const a = alt(m - 2);
    const b = alt(m);
    if (a < -0.833 && b >= -0.833) sunrise = m;
    if (a >= -0.833 && b < -0.833) sunset = m;
  }
  const moon = moonAt(12 * 60);
  return {
    date,
    hours,
    sunrise,
    sunset,
    hi: hi ?? Math.max(...hours.map((x) => x.temp)),
    lo: lo ?? Math.min(...hours.map((x) => x.temp)),
    moonLit: moon.fraction,
    waxing: moon.phase < 0.5,
  };
}

const AIR_URL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&hourly=us_aqi&forecast_days=1&timezone=America%2FToronto`;

export async function fetchDay(signal?: AbortSignal): Promise<Day> {
  const [res, air] = await Promise.all([
    fetch(URL, { signal }),
    // the air quality is a nice-to-have: the street still shows without it
    fetch(AIR_URL, { signal })
      .then((a) => (a.ok ? (a.json() as Promise<{ hourly: { us_aqi: (number | null)[] } }>) : null))
      .catch(() => null),
  ]);
  if (!res.ok) throw new Error(`Open-Meteo answered ${res.status}`);
  const r = (await res.json()) as Raw;
  const aqi = air?.hourly?.us_aqi ?? [];
  const H = r.hourly;
  const date = H.time[0].slice(0, 10);
  const day = makeDay(
    date,
    r.utc_offset_seconds,
    H.time.slice(0, 24).map((_, i) => ({
      temp: H.temperature_2m[i],
      feels: H.apparent_temperature[i],
      precip: H.precipitation[i] ?? 0,
      snowfall: H.snowfall[i] ?? 0,
      snowDepth: H.snow_depth[i] ?? 0,
      cloud: H.cloud_cover[i] ?? 0,
      wind: H.wind_speed_10m[i] ?? 0,
      code: H.weather_code[i] ?? 0,
      uv: H.uv_index[i] ?? 0,
      aqi: aqi[i] ?? null,
    })),
    r.daily.temperature_2m_max[0],
    r.daily.temperature_2m_min[0],
  );
  // Open-Meteo's own sunrise and sunset, where it gives them.
  if (r.daily.sunrise[0]) day.sunrise = minutesOf(r.daily.sunrise[0]);
  if (r.daily.sunset[0]) day.sunset = minutesOf(r.daily.sunset[0]);
  return day;
}

/** A value of the day at a moment, eased between the hours either side of it. */
export function at<K extends keyof Hour>(day: Day, minutes: number, key: K): number {
  const f = Math.max(0, Math.min(23, minutes / 60 - 0.5));
  const i = Math.floor(f);
  const j = Math.min(23, i + 1);
  const a = day.hours[i][key] as number;
  const b = day.hours[j][key] as number;
  return a + (b - a) * (f - i);
}

/** The hour a moment falls in. */
export const hourAt = (day: Day, minutes: number) => day.hours[Math.max(0, Math.min(23, Math.floor(minutes / 60)))];

/** The UV index's band: low, moderate, high, very high, extreme. */
export type UvBand = 'low' | 'moderate' | 'high' | 'veryHigh' | 'extreme';
export const uvBand = (uv: number): UvBand => (uv < 3 ? 'low' : uv < 6 ? 'moderate' : uv < 8 ? 'high' : uv < 11 ? 'veryHigh' : 'extreme');
export const UV_COLOUR: Record<UvBand, string> = { low: '#4caf50', moderate: '#e8c62a', high: '#f28c28', veryHigh: '#d8342c', extreme: '#8e44ad' };

/** The US AQI's band, from good to hazardous. */
export type AqiBand = 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'veryUnhealthy' | 'hazardous';
export const aqiBand = (aqi: number): AqiBand =>
  aqi <= 50 ? 'good' : aqi <= 100 ? 'moderate' : aqi <= 150 ? 'sensitive' : aqi <= 200 ? 'unhealthy' : aqi <= 300 ? 'veryUnhealthy' : 'hazardous';
export const AQI_COLOUR: Record<AqiBand, string> = {
  good: '#4caf50',
  moderate: '#e8c62a',
  sensitive: '#f28c28',
  unhealthy: '#d8342c',
  veryUnhealthy: '#8e44ad',
  hazardous: '#7a1f2b',
};

/**
 * What Jane wears, from the weather where she is: a grey raincoat in the rain, a warm
 * coat in snow or cold, and otherwise business casual on a weekday (a blazer when it's
 * mild, a blouse when it's warm) and proper hiking gear in the daytime at the weekend.
 */
export type Outfit = 'rain' | 'winter' | 'office' | 'summer' | 'hike';
export function outfitFor(h: Hour, weekend: boolean): Outfit {
  if ((h.sky === 'rain' || h.sky === 'drizzle' || h.sky === 'storm') && h.temp > 1) return 'rain';
  if (h.sky === 'snow' || h.feels < 4) return 'winter';
  if (weekend && h.hour >= 8 && h.hour < 19) return 'hike';
  return h.feels < 18 ? 'office' : 'summer';
}

/** Saturday or Sunday, for a date like "2026-10-14". */
export const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay());

/** A sun hat when the UV is high and it's dry; a mask when the air is unhealthy. */
export const hatFor = (h: Hour) => h.uv >= 6 && h.sky !== 'rain' && h.sky !== 'drizzle' && h.sky !== 'storm' && h.sky !== 'snow';
export const maskFor = (h: Hour) => (h.aqi ?? 0) > 150;
