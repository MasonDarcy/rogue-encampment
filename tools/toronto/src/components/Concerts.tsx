import { useMemo, useState } from 'react';
import { CONCERTS, type Concert, type Presenter } from '../data/concerts';
import { useLang } from '../i18n/LangContext';
import { torontoNow } from '../lib/tpl';
import { MonthCalendar, noonOf } from './MonthCalendar';

/*
 * The Concerts tab: the seasons of Toronto's classical orchestras, halls and choirs
 * (src/data/concerts.ts) in a month calendar, each presenter in its own colour. Each
 * concert shows on every day of its run; picking a day lists what is on, with times
 * where known, performers, programme and a link to the presenter's page for tickets.
 * With nothing on that day, it shows what comes next. Chips along the top pick which
 * presenters to show.
 */

/** Each presenter, with the short tag used for its colour. */
const PRESENTERS: { who: Presenter; tone: string }[] = [
  { who: 'TSO', tone: 'tso' },
  { who: 'Tafelmusik', tone: 'taf' },
  { who: 'Royal Conservatory', tone: 'rcm' },
  { who: 'COC', tone: 'coc' },
  { who: 'Music Toronto', tone: 'mt' },
  { who: 'Mendelssohn Choir', tone: 'tmc' },
  { who: 'Toronto Consort', tone: 'tc' },
  { who: 'Chamber Choir', tone: 'tcc' },
];
const toneOf = (who: Presenter) => PRESENTERS.find((p) => p.who === who)?.tone ?? '';
const PREFS_KEY = 'season-concerts-hidden';

/** The presenters switched off, remembered in the browser. */
const loadHidden = (): Presenter[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((w) => PRESENTERS.some((p) => p.who === w)) : [];
  } catch {
    return [];
  }
};

/** Every day from one date to another, inclusive, as "YYYY-MM-DD". */
function daysOf(from: string, to: string): string[] {
  const out: string[] = [];
  for (const d = noonOf(from); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out;
}

export function Concerts() {
  const L = useLang();
  const t = L.t.concerts;
  const locale = L.lang === 'de' ? 'de-DE' : 'en-CA';
  const today = torontoNow().slice(0, 10);

  const [hidden, setHiddenState] = useState<Presenter[]>(loadHidden);
  const setHidden = (h: Presenter[]) => {
    setHiddenState(h);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(h));
    } catch {
      /* storage unavailable */
    }
  };
  const toggle = (w: Presenter) => setHidden(hidden.includes(w) ? hidden.filter((x) => x !== w) : [...hidden, w]);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [picked, setPicked] = useState(today);

  const shown = useMemo(() => CONCERTS.filter((c) => c.to >= today && !hidden.includes(c.who)), [today, hidden]);
  // Each day from today on, its one-off concerts first and then the runs of several
  // weeks (an opera's), shortest run first, so the long runs don't crowd out the rest.
  const byDay = useMemo(() => {
    const m = new Map<string, Concert[]>();
    for (const c of shown) for (const d of daysOf(c.from, c.to)) if (d >= today) m.set(d, [...(m.get(d) ?? []), c]);
    const span = (c: Concert) => noonOf(c.to).getTime() - noonOf(c.from).getTime();
    for (const list of m.values()) list.sort((a, b) => span(a) - span(b));
    return m;
  }, [shown, today]);
  const lastMonth = shown.reduce((m, c) => (c.to.slice(0, 7) > m ? c.to.slice(0, 7) : m), today.slice(0, 7));

  const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' }).format(noonOf(d));
  const run = (c: Concert) =>
    c.from === c.to
      ? fmt(c.from, { weekday: 'short', month: 'short', day: 'numeric' })
      : `${fmt(c.from, { month: 'short', day: 'numeric' })} – ${fmt(c.to, c.from.slice(0, 7) === c.to.slice(0, 7) ? { day: 'numeric' } : { month: 'short', day: 'numeric' })}`;

  const onDay = byDay.get(picked) ?? [];
  const next = shown.filter((c) => c.from > picked).slice(0, 4);

  const card = (c: Concert) => (
    <li key={c.id} className={`concert ${toneOf(c.who)}`}>
      <div className="concert-when">
        <span className="concert-run">{run(c)}</span>
        {c.time && <span className="concert-time">{c.time}</span>}
        <span className="concert-who">{c.who}</span>
        {c.free && <span className="concert-free">{t.free}</span>}
      </div>
      <div className="concert-body">
        <a className="concert-title" href={c.url} target="_blank" rel="noopener noreferrer">
          {c.title}
        </a>
        {c.venue && <span className="concert-venue">{c.venue}</span>}
        {!!c.program.length && (
          <ul className="concert-program">
            {c.program.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        {!!c.performers.length && <p className="concert-performers">{c.performers.slice(0, 4).join(' · ')}{c.performers.length > 4 ? ' …' : ''}</p>}
        <a className="concert-link" href={c.url} target="_blank" rel="noopener noreferrer">
          {t.tickets} ↗
        </a>
      </div>
    </li>
  );

  return (
    <section className="news concerts" aria-labelledby="concerts-title">
      <div className="news-head">
        <h2 id="concerts-title">{t.title}</h2>
      </div>

      <div className="concert-chips" role="group" aria-label={t.presenters}>
        {PRESENTERS.map(({ who, tone }) => (
          <button
            key={who}
            className={`concert-chip ${tone}${hidden.includes(who) ? '' : ' on'}`}
            aria-pressed={!hidden.includes(who)}
            onClick={() => toggle(who)}
          >
            {who}
          </button>
        ))}
        {!!hidden.length && (
          <button className="concert-chip all" onClick={() => setHidden([])}>
            {t.all}
          </button>
        )}
      </div>

      <div className="news-cal">
        <MonthCalendar
          month={month}
          onMonth={setMonth}
          lastMonth={lastMonth}
          today={today}
          picked={picked}
          onPick={setPicked}
          entries={new Map([...byDay].map(([d, cs]) => [d, cs.map((c) => ({ id: c.id, title: c.title, tone: toneOf(c.who) }))]))}
          locale={locale}
          weekdays={L.t.news.weekdays}
          moreThatDay={L.t.news.moreThatDay}
          prevLabel={L.t.prevMonth}
          nextLabel={L.t.nextMonth}
        />

        <div className="news-day cal-day">
          <h3>
            {picked === today ? L.t.news.today : fmt(picked, { weekday: 'long' })}
            <span>{fmt(picked, { month: 'long', day: 'numeric' })}</span>
          </h3>
          {onDay.length ? (
            <ul className="concert-list">{onDay.map(card)}</ul>
          ) : (
            <>
              <p className="news-note">{t.nothing}</p>
              {!!next.length && (
                <>
                  <h4 className="concert-next">{t.next}</h4>
                  <ul className="concert-list">{next.map(card)}</ul>
                </>
              )}
            </>
          )}
        </div>
        <p className="news-note small">{t.note}</p>
      </div>
    </section>
  );
}
