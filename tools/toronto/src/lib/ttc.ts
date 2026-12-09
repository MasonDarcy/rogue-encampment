import { TRACKER } from './deals';

/** One TTC alert, as the tracker on the Pi relays it from alerts.ttc.ca. */
export interface TtcAlert {
  id: string;
  kind: 'route' | 'access' | 'site' | 'general' | 'stop';
  type: string | null; // Subway, Bus, Streetcar, Elevator, Escalator
  routes: string[];
  header: string;
  effect: string | null;
  severity: string | null;
  severityOrder: number;
  direction: string | null;
  stopStart: string | null;
  stopEnd: string | null;
  start: string | null;
  end: string | null;
  updated: string | null;
}

export interface TtcFeed {
  fetchedAt: string | null;
  updated: string | null;
  stale: boolean;
  alerts: TtcAlert[];
}

export async function fetchTtc(signal?: AbortSignal): Promise<TtcFeed> {
  const res = await fetch(`${TRACKER}/api/ttc-alerts`, { signal });
  if (!res.ok) throw new Error(`tracker answered ${res.status}`);
  return (await res.json()) as TtcFeed;
}

/* Jane's TTC: the subway lines through her neighbourhoods, the surface routes
   near them, and the stations she is likely to pass through. */
const MY_LINES = new Set(['1', '2', '5']);
const MY_SURFACE = new Set(['5', '7', '13', '26', '32', '34', '52', '54', '61', '74', '97', '510']);
const MY_STATIONS = new Set([
  // Line 1, Yonge side, Bloor to Sheppard
  'Bloor-Yonge', 'Rosedale', 'Summerhill', 'St Clair', 'Davisville', 'Eglinton', 'Lawrence', 'York Mills', 'Sheppard-Yonge', 'North York Centre',
  // Line 1, University-Spadina side through the Annex
  'Museum', "St George", 'Spadina', 'Dupont', 'St Clair West', 'Cedarvale', 'Glencairn', 'Lawrence West',
  // Line 2 through the Annex, and Line 5 near Yonge & Eglinton
  'Bay', 'Bathurst', 'Chaplin', 'Avenue', 'Mount Pleasant', 'Leaside',
]);

const SURFACE = new Set(['Bus', 'Streetcar']);
const SLOW = /move slower than usual/i;

export interface TtcView {
  /** Disruptions and all-clears on her lines and routes, worst first. */
  mine: TtcAlert[];
  /** Elevator and escalator outages at her stations. */
  access: { station: string; what: string; alert: TtcAlert }[];
  /** Slow zones, counted per line: they last for months and say the same thing. */
  slow: { line: string; count: number }[];
  /** Subway trouble on other lines worth knowing about. */
  elsewhere: TtcAlert[];
}

const active = (a: TtcAlert, now: number) =>
  (!a.start || Date.parse(a.start) <= now + 60_000) && (!a.end || Date.parse(a.end) > now);

export function sortAlerts(feed: TtcFeed, now = Date.now()): TtcView {
  const live = feed.alerts.filter((a) => active(a, now));
  const mine: TtcAlert[] = [];
  const elsewhere: TtcAlert[] = [];
  const slowCount = new Map<string, number>();
  const access: TtcView['access'] = [];

  for (const a of live) {
    if (a.kind === 'access') {
      const station = a.header.split(':')[0].trim();
      if (MY_STATIONS.has(station)) access.push({ station, what: a.type ?? '', alert: a });
      continue;
    }
    if (a.kind !== 'route') continue;
    const subway = a.type === 'Subway';
    if (subway && SLOW.test(a.header)) {
      for (const r of a.routes) slowCount.set(r, (slowCount.get(r) ?? 0) + 1);
      continue;
    }
    const isMine = subway ? a.routes.some((r) => MY_LINES.has(r)) : SURFACE.has(a.type ?? '') && a.routes.some((r) => MY_SURFACE.has(r));
    if (isMine) mine.push(a);
    else if (subway && a.effect !== 'NO_EFFECT') elsewhere.push(a);
  }

  const order = (x: TtcAlert, y: TtcAlert) => x.severityOrder - y.severityOrder || (y.start ?? '').localeCompare(x.start ?? '');
  return {
    mine: mine.sort(order),
    access: access.sort((x, y) => x.station.localeCompare(y.station)),
    slow: [...slowCount.entries()].filter(([l]) => MY_LINES.has(l)).map(([line, count]) => ({ line, count })).sort((x, y) => x.line.localeCompare(y.line)),
    elsewhere: elsewhere.sort(order),
  };
}

/* ── Jane's commute: Line 1 from Eglinton down to Bloor-Yonge, then Line 2 west to Bay ── */

/** Stations in order along the line, as TTC's alerts name them. */
const LINE_1_YONGE = ['Finch', 'North York Centre', 'Sheppard-Yonge', 'York Mills', 'Lawrence', 'Eglinton', 'Davisville', 'St Clair', 'Summerhill', 'Rosedale', 'Bloor-Yonge', 'Wellesley', 'College', 'TMU', 'Queen', 'King', 'Union'];
const LINE_2 = ['Kipling', 'Islington', 'Royal York', 'Old Mill', 'Jane', 'Runnymede', 'High Park', 'Keele', 'Dundas West', 'Lansdowne', 'Dufferin', 'Ossington', 'Christie', 'Bathurst', 'Spadina', 'St George', 'Bay', 'Bloor-Yonge', 'Sherbourne', 'Castle Frank', 'Broadview', 'Chester', 'Pape', 'Donlands', 'Greenwood', 'Coxwell', 'Woodbine', 'Main Street', 'Victoria Park', 'Warden', 'Kennedy'];

export interface Leg {
  line: '1' | '2';
  from: string;
  to: string;
  /** How the direction of travel reads in TTC's alerts, going and coming back. */
  out: RegExp;
  back: RegExp;
}

export const COMMUTE: Leg[] = [
  { line: '1', from: 'Eglinton', to: 'Bloor-Yonge', out: /south/i, back: /north/i },
  { line: '2', from: 'Bloor-Yonge', to: 'Bay', out: /west/i, back: /east/i },
];
export const COMMUTE_STATIONS = ['Eglinton', 'Bloor-Yonge', 'Bay'];

const ORDER: Record<string, string[]> = { '1': LINE_1_YONGE, '2': LINE_2 };

/** Does this alert touch the stretch of line she rides? */
function onLeg(a: TtcAlert, leg: Leg): boolean {
  if (a.type !== 'Subway' || !a.routes.includes(leg.line)) return false;
  // No stops given: the whole line is affected.
  if (!a.stopStart && !a.stopEnd) return true;
  const order = ORDER[leg.line];
  const lo = Math.min(order.indexOf(leg.from), order.indexOf(leg.to));
  const hi = Math.max(order.indexOf(leg.from), order.indexOf(leg.to));
  const s = order.indexOf(a.stopStart ?? a.stopEnd ?? '');
  const e = order.indexOf(a.stopEnd ?? a.stopStart ?? '');
  // An end we can't place is on another branch (the University side, say).
  if (s < 0 || e < 0) return false;
  if (s === e) return s >= lo && s <= hi;
  return Math.max(s, e) > lo && Math.min(s, e) < hi;
}

export type Way = 'out' | 'back' | 'both';

export interface CommuteAlert {
  alert: TtcAlert;
  /** The leg of her trip it falls on, or null when it is elsewhere on one of her lines. */
  leg: Leg | null;
  way: Way;
  slow: boolean;
}

/** How her trip is going, for the little train. */
export type TripStatus = 'normal' | 'slow' | 'delay' | 'stopped';

export interface CommuteView {
  alerts: CommuteAlert[];
  access: { station: string; what: string; alert: TtcAlert }[];
  status: TripStatus;
}

/** The lines she watches as a whole: a delay anywhere on them can reach her train. */
export const WATCHED_LINES = ['1', '2', '5'];

export function commute(feed: TtcFeed, now = Date.now()): CommuteView {
  const live = feed.alerts.filter((a) => active(a, now));
  const alerts: CommuteAlert[] = [];
  for (const a of live) {
    if (a.kind !== 'route' || a.type !== 'Subway') continue;
    const slow = SLOW.test(a.header);
    const leg = COMMUTE.find((l) => onLeg(a, l)) ?? null;
    // Slow zones only matter on the stretch she rides; anything else on her
    // three lines (delays, closures, all-clears) shows wherever it is.
    if (slow ? !leg : !a.routes.some((r) => WATCHED_LINES.includes(r))) continue;
    const dir = a.direction ?? '';
    const way: Way = !leg ? 'both' : leg.out.test(dir) && !leg.back.test(dir) ? 'out' : leg.back.test(dir) && !leg.out.test(dir) ? 'back' : 'both';
    alerts.push({ alert: a, leg, way, slow });
  }
  alerts.sort((x, y) => Number(x.slow) - Number(y.slow) || Number(!x.leg) - Number(!y.leg) || x.alert.severityOrder - y.alert.severityOrder);
  const access = live
    .filter((a) => a.kind === 'access')
    .map((a) => ({ station: a.header.split(':')[0].trim(), what: a.type ?? '', alert: a }))
    .filter((x) => COMMUTE_STATIONS.includes(x.station));
  // The train reacts only to trouble on her own stretch.
  const serious = alerts.filter((c) => c.leg && !c.slow && c.alert.effect !== 'NO_EFFECT');
  const status: TripStatus = serious.some((c) => c.alert.effect === 'NO_SERVICE')
    ? 'stopped'
    : serious.length
      ? 'delay'
      : alerts.some((c) => c.slow)
        ? 'slow'
        : 'normal';
  return { alerts, access, status };
}

/** "Line 1 Yonge-University: Delays …" → "Delays …"; "87 Cosburn: Detour …" → "Detour …". */
export const alertText = (a: TtcAlert) => a.header.replace(/^[^:]{1,40}:\s*/, '');

/** Official line colours; surface routes share TTC red. */
export function lineStyle(a: TtcAlert): { bg: string; fg: string; label: string } {
  const r = a.routes[0] ?? '';
  if (a.type === 'Subway') {
    const c: Record<string, [string, string]> = {
      '1': ['#f8c300', '#2e2618'],
      '2': ['#00923f', '#ffffff'],
      '4': ['#a21a68', '#ffffff'],
      '5': ['#f37021', '#ffffff'],
      '6': ['#969594', '#ffffff'],
    };
    const [bg, fg] = c[r] ?? ['#6b5d45', '#ffffff'];
    return { bg, fg, label: r };
  }
  return { bg: '#da251d', fg: '#ffffff', label: r };
}
