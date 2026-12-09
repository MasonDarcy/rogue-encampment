import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../i18n/LangContext';
import { TRACKER } from '../lib/deals';

/*
 * A handful of Toronto headlines under the Weather tab's street, picked at random from
 * the newest forty from CBC Toronto and the Toronto Star (the tracker on the Pi relays
 * them: GET /grocery/api/toronto-news). Another handful is a click away.
 */

interface Headline {
  title: string;
  link: string;
  source: string;
  published: string | null;
}

const SHOW = 5;
const REFETCH_MS = 30 * 60_000;

/** A random handful, kept in the order they were published. */
function pick(items: Headline[], n: number): Headline[] {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx
    .slice(0, n)
    .sort((a, b) => a - b)
    .map((i) => items[i]);
}

export function TorontoNews() {
  const L = useLang();
  const t = L.t.headlines;
  const [items, setItems] = useState<Headline[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [roll, setRoll] = useState(0);

  useEffect(() => {
    let ctrl = new AbortController();
    const load = () => {
      ctrl.abort();
      ctrl = new AbortController();
      fetch(`${TRACKER}/api/toronto-news`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((d: { items: Headline[] }) => {
          setItems(d.items ?? []);
          setFailed(false);
        })
        .catch((e) => e?.name !== 'AbortError' && setFailed(true));
    };
    load();
    const id = window.setInterval(load, REFETCH_MS);
    return () => {
      ctrl.abort();
      window.clearInterval(id);
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const shown = useMemo(() => (items ? pick(items, SHOW) : []), [items, roll]);

  const ago = (iso: string | null) => {
    if (!iso) return '';
    const min = Math.round((Date.now() - Date.parse(iso)) / 60_000);
    if (min < 60) return t.minutesAgo(Math.max(1, min));
    const h = Math.round(min / 60);
    if (h < 24) return t.hoursAgo(h);
    return t.daysAgo(Math.round(h / 24));
  };

  return (
    <section className="news headlines" aria-labelledby="headlines-title">
      <div className="news-head">
        <h2 id="headlines-title">{t.title}</h2>
        {!!items?.length && (
          <button className="headlines-more" onClick={() => setRoll((r) => r + 1)}>
            {t.another}
          </button>
        )}
      </div>
      {!items && !failed && <p className="news-note">{t.loading}</p>}
      {(failed && !items?.length) || (items && !items.length) ? <p className="news-note">{t.unavailable}</p> : null}
      {!!shown.length && (
        <ul className="headlines-list">
          {shown.map((h) => (
            <li key={h.link}>
              <a href={h.link} target="_blank" rel="noopener noreferrer">
                {h.title}
              </a>
              <span className="headlines-meta">
                {h.source}
                {h.published && <> · {ago(h.published)}</>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
