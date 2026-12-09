import type { TtcAlert, TtcFeed } from './ttc';
import { LINES, indexOn, norm, type LineId } from './network';

/*
 * TTC alerts placed on the model railway's lines.
 *
 * Each alert on Lines 1, 2, 4, 5 or 6 becomes a stretch of its line, from the
 * stations it names (or the whole line when it names none), of one kind:
 *
 * - closed:  no service right now (the feed's NO_SERVICE). Trains turn back short of it.
 * - delay:   delays, detours and the like. Trains slow down and wait longer at stations.
 * - slow:    a slow zone ("trains will move slower than usual"). Trains slow down.
 * - notice:  reduced or planned service, such as weekend or nightly work, whose
 *            dates are in the text rather than in the feed's times. Shown, but the
 *            trains carry on, so a closure next Saturday does not stop them today.
 *
 * Planned closures come as reduced service, with times covering the whole week of
 * work, and say when in the text: "no subway service … starting 11:59 p.m., nightly"
 * or "… this weekend". Those count as closed while the text says they are (overnight
 * until the subway opens at 6 a.m., 8 a.m. on Sundays; or all of Saturday and
 * Sunday), and the rest of the time as a notice with a heads-up for the line's chip.
 * - clear:   an all-clear ("regular service has resumed").
 *
 * Elevator and escalator outages are placed at their station.
 */

export type Trouble = 'closed' | 'delay' | 'slow' | 'notice' | 'clear';

export interface Stretch {
  line: LineId;
  /** Station indices on the line, from <= to. */
  from: number;
  to: number;
  kind: Trouble;
  alert: TtcAlert;
}

/** When a planned closure's text says it happens. */
type Plan = { nightly: { from: number; text: string } } | { weekend: true };

export interface Outage {
  station: string;
  what: string;
  alert: TtcAlert;
}

export type LineState = 'normal' | 'slow' | 'delay' | 'part' | 'closed';

export interface NetworkView {
  stretches: Stretch[];
  outages: Outage[];
  state: Record<LineId, LineState>;
  /** A heads-up for a line with a planned closure that has not begun: "Closes 11:59 p.m. tonight". */
  soon: Partial<Record<LineId, string>>;
}

const SLOW = /move slower than usual/i;
const RAPID = new Set(['Subway', 'LRT', 'Light Rail']);

const active = (a: TtcAlert, now: number) =>
  (!a.start || Date.parse(a.start) <= now + 60_000) && (!a.end || Date.parse(a.end) > now);

const NO_SERVICE = /\bno (?:subway |train |lrt )?service\b/i;
const NIGHTLY = /\bnightly\b|\bevery night\b|\beach night\b/i;
const WEEKEND = /\bthis weekend\b|\bSaturday and Sunday\b|\ball weekend\b/i;
const STARTING = /\b(?:starting|beginning|from)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b/i;

function planOf(a: TtcAlert): Plan | null {
  if (a.effect === 'NO_SERVICE' || !NO_SERVICE.test(a.header)) return null;
  if (NIGHTLY.test(a.header)) {
    const m = STARTING.exec(a.header);
    if (!m) return null;
    const h = (Number(m[1]) % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0);
    const min = Number(m[2] ?? 0);
    return { nightly: { from: h * 60 + min, text: `${m[1]}:${m[2] ?? '00'} ${m[3].toLowerCase()}.m.` } };
  }
  if (WEEKEND.test(a.header)) return { weekend: true };
  return null;
}

/** Toronto's minute of the day and day of the week (0 is Sunday) at a moment. */
function torontoClock(now: number): { min: number; dow: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23', timeZone: 'America/Toronto' }).formatToParts(new Date(now));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday').slice(0, 3));
  return { min: Number(get('hour')) * 60 + Number(get('minute')), dow };
}

/** Is a planned closure in effect now? If not, what to tell the line's chip. */
function planNow(plan: Plan, now: number): { closed: boolean; soon: string } {
  const { min, dow } = torontoClock(now);
  if ('weekend' in plan) {
    // Saturday, and Sunday until the end of service (taken as the small hours of Monday).
    const closed = dow === 6 || dow === 0 || (dow === 1 && min < 2 * 60);
    return { closed, soon: 'Closed this weekend' };
  }
  const opens = (dow === 0 ? 8 : 6) * 60;
  const { from, text } = plan.nightly;
  const closed = from > opens ? min >= from || min < opens : min >= from && min < opens;
  return { closed, soon: `Closes ${text} tonight` };
}

function kindOf(a: TtcAlert): Trouble {
  if (a.effect === 'NO_EFFECT') return 'clear';
  if (SLOW.test(a.header)) return 'slow';
  if (a.effect === 'NO_SERVICE') return 'closed';
  if (a.effect === 'REDUCED_SERVICE' || a.effect === 'MODIFIED_SERVICE') return 'notice';
  return 'delay';
}

/** Is this a rapid transit alert, rather than a bus or streetcar route that shares a number? */
const isRapid = (a: TtcAlert) => RAPID.has(a.type ?? '') || /^Line [1-6]\b/i.test(a.header);

export function readNetwork(feed: TtcFeed, now = Date.now()): NetworkView {
  const live = feed.alerts.filter((a) => active(a, now));
  const stretches: Stretch[] = [];
  const soon: NetworkView['soon'] = {};
  for (const a of live) {
    if (a.kind !== 'route' || !isRapid(a)) continue;
    const plan = planOf(a);
    const planned = plan ? planNow(plan, now) : null;
    for (const line of LINES) {
      if (!a.routes.includes(line.id)) continue;
      const last = line.stations.length - 1;
      let from = indexOn(line, a.stopStart ?? a.stopEnd);
      let to = indexOn(line, a.stopEnd ?? a.stopStart);
      if (!a.stopStart && !a.stopEnd) {
        from = 0;
        to = last;
      }
      // Stations we cannot place: show it on the whole line rather than lose it.
      if (from < 0 || to < 0) {
        from = 0;
        to = last;
      }
      const kind = planned?.closed ? 'closed' : kindOf(a);
      if (planned && !planned.closed) soon[line.id] = planned.soon;
      stretches.push({ line: line.id, from: Math.min(from, to), to: Math.max(from, to), kind, alert: a });
    }
  }

  const known = new Map(LINES.flatMap((l) => l.stations).map((st) => [norm(st.name), st.name]));
  const outages: Outage[] = [];
  for (const a of live) {
    if (a.kind !== 'access') continue;
    const name = known.get(norm(a.header.split(':')[0]));
    if (name) outages.push({ station: name, what: a.type ?? '', alert: a });
  }

  const state = {} as Record<LineId, LineState>;
  for (const line of LINES) {
    const mine = stretches.filter((s) => s.line === line.id);
    const whole = (s: Stretch) => s.from === 0 && s.to === line.stations.length - 1;
    state[line.id] = mine.some((s) => s.kind === 'closed' && whole(s))
      ? 'closed'
      : mine.some((s) => s.kind === 'closed')
        ? 'part'
        : mine.some((s) => s.kind === 'delay')
          ? 'delay'
          : mine.some((s) => s.kind === 'slow')
            ? 'slow'
            : 'normal';
  }
  return { stretches, outages, state, soon };
}
