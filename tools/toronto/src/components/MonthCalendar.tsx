/*
 * A month calendar, Monday first, shared by the Library and Concerts tabs. Each day shows
 * its first couple of entries and how many more; clicking a day picks it, and the tab
 * shows that day's entries in full below.
 */

/** A date-only day ("2026-10-14") as a Date at noon UTC, for formatting without time-zone shifts. */
export const noonOf = (day: string) => new Date(`${day}T12:00:00Z`);

/** "2026-10" plus some months, as "YYYY-MM". */
export const addMonths = (ym: string, n: number) => {
  const d = noonOf(`${ym}-01`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
};

/** The weeks of a month, Monday first, as "YYYY-MM-DD" (null outside the month). */
function monthWeeks(ym: string): (string | null)[][] {
  const first = noonOf(`${ym}-01`);
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export interface CalendarEntry {
  id: string;
  title: string;
  /** An extra class for the entry's chip, to colour it. */
  tone?: string;
}

export function MonthCalendar({
  month,
  onMonth,
  lastMonth,
  today,
  picked,
  onPick,
  entries,
  locale,
  weekdays,
  moreThatDay,
  prevLabel,
  nextLabel,
}: {
  month: string;
  onMonth: (month: string) => void;
  /** The last month worth paging to. */
  lastMonth: string;
  today: string;
  picked: string;
  onPick: (day: string) => void;
  entries: Map<string, CalendarEntry[]>;
  locale: string;
  weekdays: string[];
  moreThatDay: (n: number) => string;
  prevLabel: string;
  nextLabel: string;
}) {
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(noonOf(`${month}-01`));
  const dayLabel = (d: string) => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(noonOf(d));
  return (
    <>
      <div className="cal-head">
        <button className="cal-nav" onClick={() => onMonth(addMonths(month, -1))} disabled={month <= today.slice(0, 7)} aria-label={prevLabel}>
          ‹
        </button>
        <h3>{monthName}</h3>
        <button className="cal-nav" onClick={() => onMonth(addMonths(month, 1))} disabled={month >= lastMonth} aria-label={nextLabel}>
          ›
        </button>
      </div>
      <div className="cal-grid">
        {weekdays.map((w) => (
          <span key={w} className="cal-wd">
            {w}
          </span>
        ))}
        {monthWeeks(month)
          .flat()
          .map((d, i) => {
            if (!d) return <span key={`x${i}`} className="cal-cell empty" />;
            const list = entries.get(d) ?? [];
            return (
              <button
                key={d}
                className={`cal-cell${d === today ? ' today' : ''}${d === picked ? ' on' : ''}${d < today ? ' past' : ''}${list.length ? ' has' : ''}`}
                onClick={() => onPick(d)}
                aria-pressed={d === picked}
                aria-label={`${dayLabel(d)}: ${list.map((e) => e.title).join(', ') || '–'}`}
              >
                <span className="cal-num">{Number(d.slice(8))}</span>
                {list.slice(0, 2).map((e) => (
                  <span key={e.id} className={`cal-ev${e.tone ? ` ${e.tone}` : ''}`}>
                    {e.title}
                  </span>
                ))}
                {list.length > 2 && <span className="cal-more">{moreThatDay(list.length - 2)}</span>}
              </button>
            );
          })}
      </div>
    </>
  );
}
