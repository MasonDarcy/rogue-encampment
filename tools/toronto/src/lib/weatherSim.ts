import { makeDay, type Day, type Hour } from './weatherDay';

/*
 * Made-up days for trying the Weather tab's street in every kind of weather. Only used
 * in development, with ?wxsim=<name> on the URL: snow-then-sun, rain, storm, hot, fog,
 * frost, smoke, hike (a Saturday, for her hiking gear).
 */

type Base = Omit<Hour, 'sky' | 'sunAlt' | 'moonAlt' | 'hour'>;
const hour = (over: Partial<Base>): Base => ({ temp: 10, feels: 10, precip: 0, snowfall: 0, snowDepth: 0, cloud: 20, wind: 10, code: 1, uv: 0, aqi: 30, ...over });
/** A day's UV, rising to its peak at 1 p.m., less under cloud. */
const uvAt = (h: number, peak: number, cloud = 0) => Math.max(0, Math.round(peak * Math.sin((Math.PI * (h - 7)) / 12) * (1 - cloud / 140) * 10) / 10);

const SIMS: Record<string, (h: number) => Partial<Base>> = {
  // a snowy morning that clears to a bright, cold afternoon, with the snow still lying
  'snow-then-sun': (h) =>
    h < 10
      ? { temp: -4, feels: -9, snowfall: 1.2, precip: 1.2, snowDepth: 0.02 + h * 0.006, cloud: 100, code: 73 }
      : h < 12
        ? { temp: -2, feels: -6, cloud: 70, code: 3, snowDepth: 0.08 }
        : { temp: -1, feels: -5, cloud: 5, code: 0, snowDepth: 0.08, uv: uvAt(h, 2) },
  // rain all morning, a dry grey afternoon, showers again in the evening
  rain: (h) =>
    h >= 6 && h < 12
      ? { temp: 9, feels: 6, precip: 2.5, cloud: 100, code: 63 }
      : h >= 18 && h < 22
        ? { temp: 8, feels: 5, precip: 1, cloud: 95, code: 80 }
        : { temp: 10, feels: 8, cloud: 85, code: 3 },
  // a hot, humid day that breaks in a thunderstorm at teatime
  storm: (h) =>
    h >= 16 && h < 19
      ? { temp: 24, feels: 28, precip: 8, cloud: 100, wind: 40, code: 95 }
      : { temp: h < 7 ? 21 : 29, feels: h < 7 ? 22 : 34, cloud: h > 12 ? 50 : 15, code: h > 12 ? 2 : 0, uv: uvAt(h, 8, h > 12 ? 50 : 15), aqi: 70 },
  hot: (h) => ({ temp: h < 7 ? 22 : 31, feels: h < 7 ? 23 : 35, cloud: 0, code: 0, uv: uvAt(h, 9), aqi: h > 11 && h < 20 ? 85 : 45 }),
  // a wildfire-smoke day: a hazy orange sun and unhealthy air from late morning
  smoke: (h) => ({ temp: 24, feels: 25, cloud: 10, code: 1, uv: uvAt(h, 4), aqi: h < 9 ? 60 : h < 12 ? 120 : 175 }),
  // a fine, mild Saturday: she's out in her hiking gear
  hike: (h) => ({ temp: h < 8 ? 8 : 15, feels: h < 8 ? 6 : 14, cloud: 15, code: 1, uv: uvAt(h, 4) }),
  // fog at dawn that lifts by mid-morning
  fog: (h) => (h >= 4 && h < 10 ? { temp: 6, feels: 4, cloud: 100, code: 45 } : { temp: 12, feels: 11, cloud: 30, code: 1 }),
  // a clear, freezing night and morning, frost on everything until the sun's up
  frost: (h) => ({ temp: h < 10 ? -5 + h * 0.3 : 4, feels: h < 10 ? -9 : 1, cloud: 0, code: 0, uv: uvAt(h, 2) }),
};

export const simNames = Object.keys(SIMS);

export function simDay(name: string): Day | null {
  const sim = SIMS[name];
  if (!sim) return null;
  let date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
  if (name === 'hike') {
    // the coming Saturday
    const d = new Date(`${date}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7));
    date = d.toISOString().slice(0, 10);
  }
  return makeDay(date, -4 * 3600, Array.from({ length: 24 }, (_, h) => hour(sim(h))));
}
