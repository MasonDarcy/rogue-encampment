import { requireAuth } from './auth.js';

/**
 * TTC Platform: a Toronto subway platform screen (time, weather, how Lines 1 and 2 are running)
 * with a little pixel train under it. Both feeds are public and need no key:
 *
 *   alerts.ttc.ca         the JSON behind ttc.ca/service-alerts (no CORS, hence this relay).
 *                         Not a documented API, so the last good copy is kept and marked stale.
 *   api.open-meteo.com    the weather in Toronto.
 *
 *   GET /api/ttc   { subway: { status: normal|slow|delay|stopped, headline }, weather, fetchedAt, stale }
 */

const ALERTS_URL = 'https://alerts.ttc.ca/api/alerts/live-alerts';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=43.6532&longitude=-79.3832'
  + '&current=temperature_2m,apparent_temperature,weather_code,is_day&timezone=America%2FToronto';
const ALERTS_MAX_AGE = 30_000;
const WEATHER_MAX_AGE = 10 * 60_000;

const LINES = ['1', '2'];
const SLOW = /move slower than usual/i;

// WMO weather codes, as Open-Meteo gives them.
const WMO = {
  0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers',
  85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm, hail', 99: 'Thunderstorm, hail',
};

/** The subway alerts on Lines 1 and 2 that are live now, worst first. Pure, for tests. */
export function subwayNews(feed, now = Date.now()) {
  const live = (a) => {
    const start = a.activePeriod?.start;
    const end = a.activePeriod?.end && !a.activePeriod.end.startsWith('0001') ? a.activePeriod.end : null; // year 1 = no end
    return (!start || Date.parse(start) <= now + 60_000) && (!end || Date.parse(end) > now);
  };
  const ours = (feed?.routes ?? [])
    .filter((a) => a.routeType === 'Subway' && live(a) && a.effect !== 'NO_EFFECT')
    .filter((a) => String(a.route ?? '').split(',').map((r) => r.trim()).some((r) => LINES.includes(r)))
    .map((a) => ({ header: a.headerText || a.customHeaderText || a.description || a.title || '', effect: a.effect, order: a.severityOrder ?? 9, planned: a.alertType === 'Planned' }))
    .sort((x, y) => x.order - y.order);
  // Planned track work (early closures, weekend closures) is posted days ahead and stays "live"
  // the whole time, so it's a notice, not trouble now. Slow zones are planned too, and real.
  const slow = ours.filter((a) => SLOW.test(a.header));
  const serious = ours.filter((a) => !SLOW.test(a.header) && !a.planned);
  const status = serious.some((a) => a.effect === 'NO_SERVICE') ? 'stopped'
    : serious.length ? 'delay'
      : slow.length ? 'slow' : 'normal';
  return { status, headline: serious[0]?.header ?? null, planned: ours.find((a) => a.planned && !SLOW.test(a.header))?.header ?? null };
}

let alerts = null; // { at, subway }
let weather = null; // { at, ... }
let inflight = null;

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12_000), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}

async function refresh() {
  const now = Date.now();
  const jobs = [];
  if (!alerts || now - alerts.at > ALERTS_MAX_AGE) {
    jobs.push(getJson(ALERTS_URL).then((feed) => {
      if (feed.status && feed.status !== 'success') throw new Error(`TTC alerts status ${feed.status}`);
      alerts = { at: Date.now(), subway: subwayNews(feed) };
    }).catch((e) => console.error('ttc:', e.message)));
  }
  if (!weather || now - weather.at > WEATHER_MAX_AGE) {
    jobs.push(getJson(WEATHER_URL).then((w) => {
      const c = w.current;
      weather = { at: Date.now(), tempC: c.temperature_2m, feelsC: c.apparent_temperature, description: WMO[c.weather_code] ?? '', day: !!c.is_day };
    }).catch((e) => console.error('ttc weather:', e.message)));
  }
  await Promise.all(jobs);
}

export function ttcRoutes(app) {
  app.get('/api/ttc', requireAuth, async (_req, res) => {
    inflight ??= refresh().finally(() => { inflight = null; });
    await inflight;
    const { at: wAt, ...w } = weather ?? {};
    res.json({
      subway: alerts?.subway ?? null,
      weather: weather ? w : null,
      fetchedAt: alerts ? new Date(alerts.at).toISOString() : null,
      // Stale: the last good copy of the alerts is over five minutes old.
      stale: !alerts || Date.now() - alerts.at > 5 * 60_000,
    });
  });
}
