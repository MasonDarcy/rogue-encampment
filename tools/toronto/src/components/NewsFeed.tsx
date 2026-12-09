import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../i18n/LangContext';
import { BranchMap } from './BranchMap';
import { MonthCalendar } from './MonthCalendar';
import { fetchLibraryEvents, isWanted, shortBranch, topicsOf, torontoNow, type Area, type LibraryEvent, type LibraryFeed, type Topic } from '../lib/tpl';

/** Branches are listed by part of town, nearest-to-her first. */
const AREA_ORDER: Area[] = ['annex', 'yonge-eglinton', 'north-york'];


type TopicFilter = 'all' | Topic;
type View = 'calendar' | 'list';

const TOPICS: TopicFilter[] = ['all', 'talks', 'books', 'music', 'culture'];
const PREFS_KEY = 'season-news-prefs';
const REFETCH_MS = 3 * 3600 * 1000;
const FIRST_DAYS = 5;

interface Prefs {
  /** 'all', or a branch as TPL spells it */
  branch: string;
  topic: TopicFilter;
  view: View;
}

function loadPrefs(): Prefs {
  const fallback: Prefs = { branch: 'all', topic: 'all', view: 'calendar' };
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null');
    if (!saved) return fallback;
    return {
      branch: typeof saved.branch === 'string' ? saved.branch : fallback.branch,
      topic: TOPICS.includes(saved.topic) ? saved.topic : fallback.topic,
      view: saved.view === 'list' ? 'list' : 'calendar',
    };
  } catch {
    return fallback;
  }
}

/** Feed times are Toronto wall-clock times; format them without any time-zone shift. */
const wall = (iso: string) => new Date(`${iso.slice(0, 19)}Z`);

export function NewsFeed() {
  const L = useLang();
  const t = L.t.news;
  const locale = L.lang === 'de' ? 'de-DE' : 'en-CA';

  const [feed, setFeed] = useState<LibraryFeed | null>(null);
  const [failed, setFailed] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(() => torontoNow());
  // The calendar's month and picked day: this month and today, to begin with.
  const [month, setMonth] = useState(() => torontoNow().slice(0, 7));
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    let ctrl = new AbortController();
    const load = () => {
      ctrl.abort();
      ctrl = new AbortController();
      fetchLibraryEvents(ctrl.signal)
        .then((f) => {
          setFeed(f);
          setFailed(false);
        })
        .catch((err) => {
          if (err?.name !== 'AbortError') setFailed(true);
        });
    };
    load();
    const refetch = window.setInterval(load, REFETCH_MS);
    const tick = window.setInterval(() => setNow(torontoNow()), 5 * 60 * 1000);
    return () => {
      ctrl.abort();
      window.clearInterval(refetch);
      window.clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* storage unavailable */
    }
  }, [prefs]);

  // Everything she'd want under the current topic, before picking a branch.
  const candidates = useMemo(
    () =>
      (feed?.events ?? []).filter(
        (e) => e.end >= now && isWanted(e) && (prefs.topic === 'all' || topicsOf(e).includes(prefs.topic)),
      ),
    [feed, now, prefs.topic],
  );

  // The branches with something coming up, grouped by part of town, with counts.
  const branches = useMemo(() => {
    const counts = new Map<string, { area: Area; n: number }>();
    for (const e of candidates) counts.set(e.branch, { area: e.area, n: (counts.get(e.branch)?.n ?? 0) + 1 });
    return AREA_ORDER.map((area) => ({
      area,
      list: [...counts.entries()]
        .filter(([, v]) => v.area === area)
        .map(([name, v]) => ({ name, n: v.n }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    })).filter((g) => g.list.length);
  }, [candidates]);

  const mapBranches = useMemo(() => branches.flatMap((g) => g.list.map((b) => ({ name: b.name, count: b.n }))), [branches]);

  // A remembered branch with nothing coming up falls back to all of them.
  const branch = prefs.branch !== 'all' && branches.some((g) => g.list.some((b) => b.name === prefs.branch)) ? prefs.branch : 'all';

  const days = useMemo(() => {
    const shown = candidates.filter((e) => branch === 'all' || e.branch === branch);
    const byDay = new Map<string, LibraryEvent[]>();
    for (const e of shown) {
      const day = e.start.slice(0, 10);
      byDay.set(day, [...(byDay.get(day) ?? []), e]);
    }
    return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [candidates, branch]);

  const today = now.slice(0, 10);
  const tomorrow = wall(`${today}T12:00:00`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const tomorrowIso = tomorrow.toISOString().slice(0, 10);

  const dayName = (day: string) => {
    const date = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(wall(`${day}T12:00:00`));
    if (day === today) return { main: t.today, sub: date };
    if (day === tomorrowIso) return { main: t.tomorrow, sub: date };
    return { main: date, sub: '' };
  };
  const time = (iso: string) =>
    new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(wall(iso));
  const typeName = (type: string) => t.types[type] ?? type;

  const visibleDays = expanded ? days : days.slice(0, FIRST_DAYS);
  const byDay = new Map(days);
  const lastDay = days.length ? days[days.length - 1][0] : today;
  const pickedDay = picked ?? (byDay.has(today) ? today : days.find(([d]) => d.startsWith(month))?.[0] ?? today);

  const eventRow = (e: LibraryEvent) => (
    <li key={e.id}>
      <a className="ev" href={e.url} target="_blank" rel="noopener noreferrer">
        <span className="ev-time">{time(e.start)}</span>
        <span className="ev-body">
          <span className="ev-title">{e.title}</span>
          <span className="ev-meta">
            {e.branch}
            {e.types[0] && <> · {typeName(e.types[0])}</>}
          </span>
          <span className="ev-chips">
            {e.languages.filter((l) => l !== 'English').map((l) => <span key={l} className="chip">{l}</span>)}
            {e.recurring && <span className="chip">{t.weekly}</span>}
            {e.full && <span className="chip full" title={asOf ? t.fullAsOf(asOf) : undefined}>{t.full}</span>}
          </span>
        </span>
      </a>
    </li>
  );
  const asOf = feed?.feedModified
    ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'America/Toronto' }).format(new Date(feed.feedModified))
    : null;

  return (
    <section className="news" aria-labelledby="news-title">
      <div className="news-head">
        <h2 id="news-title">{t.title}</h2>
        <div className="seg news-view" role="group">
          {(['calendar', 'list'] as View[]).map((v) => (
            <button key={v} className={prefs.view === v ? 'on' : ''} aria-pressed={prefs.view === v} onClick={() => setPrefs((p) => ({ ...p, view: v }))}>
              {t[v]}
            </button>
          ))}
        </div>
      </div>

      <div className="news-top">
      <div className="news-controls">
      <div className="news-filters">
        <div className="seg" role="group">
          {TOPICS.map((k) => (
            <button key={k} className={prefs.topic === k ? 'on' : ''} aria-pressed={prefs.topic === k} onClick={() => setPrefs((p) => ({ ...p, topic: k }))}>
              {t.topics[k]}
            </button>
          ))}
        </div>
      </div>

      {!!branches.length && (
        <div className="news-branches" role="group" aria-label={t.branches}>
          <button className={`branch${branch === 'all' ? ' on' : ''}`} aria-pressed={branch === 'all'} onClick={() => setPrefs((p) => ({ ...p, branch: 'all' }))}>
            {t.allBranches} <span className="n">{candidates.length}</span>
          </button>
          {branches.map((g) => (
            <div className="branch-group" key={g.area}>
              <span className="branch-area">{t.areas[g.area]}</span>
              {g.list.map((b) => (
                <button
                  key={b.name}
                  className={`branch${branch === b.name ? ' on' : ''}`}
                  aria-pressed={branch === b.name}
                  onClick={() => setPrefs((p) => ({ ...p, branch: p.branch === b.name ? 'all' : b.name }))}
                >
                  {shortBranch(b.name)} <span className="n">{b.n}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
      </div>
      {!!mapBranches.length && (
        <BranchMap
          branches={mapBranches}
          selected={branch === 'all' ? null : branch}
          onSelect={(name) => setPrefs((p) => ({ ...p, branch: name ?? 'all' }))}
          label={branch === 'all' ? t.mapAll : t.mapOne(branch)}
        />
      )}
      </div>

      {!feed && !failed && <p className="news-note">{t.loading}</p>}
      {!feed && failed && <p className="news-note">{t.unavailable}</p>}
      {feed && !days.length && <p className="news-note">{t.empty}</p>}

      {feed && prefs.view === 'calendar' && (
        <div className="news-cal">
          <MonthCalendar
            month={month}
            onMonth={setMonth}
            lastMonth={lastDay.slice(0, 7)}
            today={today}
            picked={pickedDay}
            onPick={setPicked}
            entries={new Map(days.map(([d, evs]) => [d, evs.map((e) => ({ id: e.id, title: e.title }))]))}
            locale={locale}
            weekdays={t.weekdays}
            moreThatDay={t.moreThatDay}
            prevLabel={L.t.prevMonth}
            nextLabel={L.t.nextMonth}
          />
          <div className="news-day cal-day">
            <h3>
              {dayName(pickedDay).main}
              {dayName(pickedDay).sub && <span>{dayName(pickedDay).sub}</span>}
            </h3>
            {byDay.get(pickedDay)?.length ? <ul>{byDay.get(pickedDay)!.map(eventRow)}</ul> : <p className="news-note">{t.nothingThatDay}</p>}
          </div>
        </div>
      )}

      {!!days.length && prefs.view === 'list' && (
        <div className="news-days">
          {visibleDays.map(([day, events]) => {
            const name = dayName(day);
            return (
              <div className="news-day" key={day}>
                <h3>
                  {name.main}
                  {name.sub && <span>{name.sub}</span>}
                </h3>
                <ul>{events.map(eventRow)}</ul>
              </div>
            );
          })}
        </div>
      )}

      <div className="news-foot">
        {prefs.view === 'list' && days.length > FIRST_DAYS && (
          <button className="news-more" onClick={() => setExpanded((v) => !v)}>
            {expanded ? t.less : t.more}
          </button>
        )}
        {asOf && <p className="news-note small">{t.asOf(asOf)}</p>}
      </div>
    </section>
  );
}
