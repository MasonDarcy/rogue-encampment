/**
 * How the subway is running, from the TTC's own service alerts.
 *
 * The grocery tracker on this Pi already relays alerts.ttc.ca for Jane's page, and
 * this site proxies the tracker at /grocery, so the same feed serves both. The rule
 * is Jane's page's, cut down: trouble on Line 1 or Line 2, the two lines the train
 * here calls at, is what moves it. Slow zones make it slower, a delay makes it wait,
 * and no service takes it off the track.
 */

export type TripStatus = 'normal' | 'slow' | 'delay' | 'stopped';

export interface TtcAlert {
  id: string;
  kind: string;
  type: string | null;
  routes: string[];
  header: string;
  effect: string | null;
  severityOrder: number;
  start: string | null;
  end: string | null;
}

export interface SubwayNews {
  status: TripStatus;
  /** The worst live subway alert on the two lines, in the TTC's words, if there is one. */
  headline: string | null;
}

const LINES = ['1', '2'];
const SLOW = /move slower than usual/i;

const active = (a: TtcAlert, now: number): boolean =>
  (!a.start || Date.parse(a.start) <= now + 60_000) && (!a.end || Date.parse(a.end) > now);

export function subwayNews(alerts: readonly TtcAlert[], now = Date.now()): SubwayNews {
  const ours = alerts
    .filter((a) => active(a, now) && a.kind === 'route' && a.type === 'Subway' && a.routes.some((r) => LINES.includes(r)))
    .filter((a) => a.effect !== 'NO_EFFECT')
    .sort((x, y) => x.severityOrder - y.severityOrder);
  const serious = ours.filter((a) => !SLOW.test(a.header));
  const status: TripStatus = serious.some((a) => a.effect === 'NO_SERVICE')
    ? 'stopped'
    : serious.length > 0
      ? 'delay'
      : ours.length > 0
        ? 'slow'
        : 'normal';
  const worst = serious[0] ?? null;
  return { status, headline: worst ? worst.header : null };
}

export async function fetchSubway(signal?: AbortSignal): Promise<SubwayNews> {
  const res = await fetch('/grocery/api/ttc-alerts', { signal });
  if (!res.ok) throw new Error(`tracker answered ${res.status}`);
  const feed = (await res.json()) as { alerts?: TtcAlert[] };
  return subwayNews(feed.alerts ?? []);
}
