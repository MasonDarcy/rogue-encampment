/**
 * Today's Losung, from Die Losungen of the Herrnhuter Brüdergemeine.
 *
 * Shown under their terms for websites (NUTZUNGSBEDINGUNGEN, November 2023):
 * the name "Die Losungen", both verses with their references, the texts
 * unchanged, only the previous, current and next year, and the copyright
 * notice with its two links. The data is losungen.de's free XML, converted by
 * scripts/make_losungen.py into public/losungen/<year>.json.
 *
 * The texts mark editorial lead-ins with /…/ (printed in italics) and
 * emphasised words with #…# (printed letter-spaced); they are drawn that way
 * here, not altered.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { useLang } from '../i18n/LangContext';

interface Day {
  day: string;
  sunday: string | null;
  losung: string;
  losungRef: string;
  lehr: string;
  lehrRef: string;
}

/** Today's date in Toronto, as YYYY-MM-DD. */
const torontoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());

const cache = new Map<string, Promise<Record<string, Day> | null>>();
function loadYear(year: string) {
  if (!cache.has(year)) {
    cache.set(
      year,
      fetch(`./losungen/${year}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    );
  }
  return cache.get(year)!;
}

/** Render the Losungen's own marks: /…/ in italics, #…# letter-spaced. */
function marked(text: string): ReactNode[] {
  return text.split(/(\/[^/]+\/|#[^#]+#)/).map((part, i) => {
    if (part.startsWith('/') && part.endsWith('/') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith('#') && part.endsWith('#') && part.length > 2) return <span key={i} className="losung-emph">{part.slice(1, -1)}</span>;
    return part;
  });
}

export function Losung() {
  const { t } = useLang();
  const [today, setToday] = useState(torontoToday);
  const [entry, setEntry] = useState<Day | null | undefined>(undefined);

  // Roll over at midnight in Toronto.
  useEffect(() => {
    const id = setInterval(() => setToday(torontoToday()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let alive = true;
    loadYear(today.slice(0, 4)).then((year) => alive && setEntry(year?.[today] ?? null));
    return () => {
      alive = false;
    };
  }, [today]);

  const date = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${today}T12:00:00Z`));

  return (
    <div className="losung" lang="de">
      <p className="losung-head">
        {entry && (
          <span className="losung-date">
            {entry.day}, {date}
            {entry.sunday && <> · {entry.sunday}</>}
          </span>
        )}
      </p>

      {entry === undefined && <p className="fine">…</p>}
      {entry === null && <p className="fine" lang={undefined}>{t.losungMissing(today.slice(0, 4))}</p>}

      {entry && (
        <>
          <blockquote className={`quote-text${entry.losung.length > 160 ? ' long' : ''}`}>{marked(entry.losung)}</blockquote>
          <p className="losung-ref">{entry.losungRef}</p>
          <blockquote className="losung-lehr">{marked(entry.lehr)}</blockquote>
          <p className="losung-ref">{entry.lehrRef}</p>
        </>
      )}

      <p className="losung-copy">
        <a href="https://www.herrnhuter.de" target="_blank" rel="noopener noreferrer">
          © Evangelische Brüder-Unität – Herrnhuter Brüdergemeine
        </a>
        <br />
        <a href="https://www.losungen.de" target="_blank" rel="noopener noreferrer">
          Weitere Informationen finden Sie hier.
        </a>
      </p>
    </div>
  );
}
