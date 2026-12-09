import type { TtcAlert, TtcFeed } from './ttc';

/*
 * Made-up alert feeds, for seeing how the TTC model shows trouble. Only used in
 * development, with ?ttcsim=<name> on the URL. Some set the clock too, so a nightly
 * or weekend closure can be seen both before it starts and while it is on.
 */

/** A moment in Toronto: today (or the next `dow`, 0 being Sunday) at a time of day. */
function torontoAt(hour: number, minute: number, opts: { dow?: number } = {}): number {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
    hourCycle: 'h23',
    timeZone: 'America/Toronto',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  // Toronto's offset from UTC right now, in ms.
  const asUtc = Date.UTC(+get('year'), +get('month') - 1, +get('day'), +get('hour'), +get('minute'));
  const offset = asUtc - Math.floor(now.getTime() / 60_000) * 60_000;
  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday').slice(0, 3));
  const ahead = opts.dow === undefined ? 0 : (opts.dow - today + 7) % 7;
  return Date.UTC(+get('year'), +get('month') - 1, +get('day') + ahead, hour, minute) - offset;
}

const alert = (over: Partial<TtcAlert> & Pick<TtcAlert, 'routes' | 'header'>): TtcAlert => ({
  id: `sim-${Math.random().toString(36).slice(2)}`,
  kind: 'route',
  type: 'Subway',
  effect: 'NO_SERVICE',
  severity: 'Critical',
  severityOrder: 1,
  direction: null,
  stopStart: null,
  stopEnd: null,
  start: null,
  end: null,
  updated: new Date().toISOString(),
  ...over,
});

const DAY = 86_400_000;
const nightly = (at: number) =>
  alert({
    routes: ['1'],
    effect: 'REDUCED_SERVICE',
    stopStart: 'St Clair',
    stopEnd: 'Lawrence',
    start: new Date(at - 2 * DAY).toISOString(),
    end: new Date(at + 2 * DAY).toISOString(),
    header:
      'Line 1 Yonge-University: There will be no subway service between St Clair and Lawrence stations, starting 11:59 p.m., nightly Tuesday to Friday, for track work. Shuttle buses will run.',
  });
const weekend = (at: number) =>
  alert({
    routes: ['2'],
    effect: 'REDUCED_SERVICE',
    stopStart: 'Broadview',
    stopEnd: 'Woodbine',
    start: new Date(at - 3 * DAY).toISOString(),
    end: new Date(at + 3 * DAY).toISOString(),
    header: 'Line 2 Bloor-Danforth: There will be no subway service between Broadview and Woodbine stations this weekend for track work. Shuttle buses will run.',
  });

/** Each sim: its alerts, and the moment to show them at (now, unless it says). */
const TIMED: Record<string, () => { at: number; alerts: TtcAlert[] }> = {
  'nightly-day': () => {
    const at = torontoAt(15, 0);
    return { at, alerts: [nightly(at)] };
  },
  'nightly-night': () => {
    const at = torontoAt(2, 0);
    return { at, alerts: [nightly(at)] };
  },
  'weekend-weekday': () => {
    const at = torontoAt(12, 0, { dow: 3 });
    return { at, alerts: [weekend(at)] };
  },
  'weekend-on': () => {
    const at = torontoAt(12, 0, { dow: 6 });
    return { at, alerts: [weekend(at)] };
  },
};

const SIMS: Record<string, () => TtcAlert[]> = {
  closure: () => [
    alert({
      routes: ['1'],
      stopStart: 'Bloor-Yonge',
      stopEnd: 'Lawrence',
      header: 'Line 1 Yonge-University: No subway service between Bloor-Yonge and Lawrence stations due to a signal problem. Shuttle buses are running.',
    }),
  ],
  delay: () => [
    alert({
      routes: ['2'],
      effect: 'SIGNIFICANT_DELAYS',
      severity: 'Major',
      stopStart: 'St George',
      stopEnd: 'Broadview',
      header: 'Line 2 Bloor-Danforth: Delays of up to 15 minutes between St George and Broadview stations while we clear a disabled train.',
    }),
  ],
  line: () => [
    alert({
      routes: ['4'],
      type: 'Subway',
      header: 'Line 4 Sheppard: No subway service on Line 4 due to a power problem. Shuttle buses are running.',
    }),
  ],
  nightly: () => [
    alert({
      routes: ['2'],
      effect: 'REDUCED_SERVICE',
      stopStart: 'Kipling',
      stopEnd: 'Jane',
      header: 'Line 2 Bloor-Danforth: There will be no subway service between Kipling and Jane stations, starting 11:59 p.m., nightly Tuesday to Friday, for track work.',
    }),
  ],
  mix: () => [
    ...SIMS.closure(),
    ...SIMS.delay(),
    ...SIMS.line(),
    alert({
      routes: ['5'],
      type: 'LRT',
      effect: 'NO_EFFECT',
      severity: 'Minor',
      stopStart: 'Mount Dennis',
      stopEnd: 'Cedarvale',
      header: 'Line 5 Eglinton: Regular service has resumed between Mount Dennis and Cedarvale stations.',
    }),
    alert({
      routes: ['6'],
      type: 'LRT',
      effect: 'REDUCED_SERVICE',
      severity: 'Minor',
      header: 'Line 6 Finch West: Trains every 10 minutes this weekend for maintenance.',
    }),
    alert({ routes: [], kind: 'access', type: 'Elevator', effect: null, header: 'St George: Elevator between concourse and Line 2 platform out of service.' }),
  ],
};

export const simNames = [...Object.keys(SIMS), ...Object.keys(TIMED)];

export function simFeed(name: string): { feed: TtcFeed; now: number } | null {
  const timed = TIMED[name]?.();
  const alerts = timed?.alerts ?? SIMS[name]?.();
  if (!alerts) return null;
  const now = timed?.at ?? Date.now();
  const iso = new Date(now).toISOString();
  return { feed: { fetchedAt: iso, updated: iso, stale: false, alerts }, now };
}
