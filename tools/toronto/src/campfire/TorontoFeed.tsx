import { useEffect, useState } from 'react';
import { useShared } from './shared';

/*
 * Toronto's news under the Weather tab's street, newest first: CBC Toronto, Global News and
 * CityNews, which Campfire's server fetches and merges (GET /api/toronto/news, server/src/toronto.js).
 * A page of them shows at first and more are a click away. It refreshes every ten minutes. The
 * source picked is shared with everyone following (./shared.tsx).
 */

interface Story {
  title: string;
  link: string;
  source: string;
  at: number;
  summary: string;
}

const PAGE = 8;
const REFETCH_MS = 10 * 60_000;
const ALL = 'All';

function ago(at: number, now: number): string {
  if (!at) return '';
  const min = Math.round((now - at) / 60_000);
  if (min < 60) return `${Math.max(1, min)} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

export function TorontoFeed() {
  const [items, setItems] = useState<Story[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [source, setSource] = useShared('news.source', ALL);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let ctrl = new AbortController();
    const load = () => {
      ctrl.abort();
      ctrl = new AbortController();
      fetch('/api/toronto/news', { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((d: { items: Story[] }) => {
          setItems(d.items ?? []);
          setFailed(false);
          setNow(Date.now());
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

  const sources = [ALL, ...new Set((items ?? []).map((s) => s.source))];
  const list = (items ?? []).filter((s) => source === ALL || s.source === source);

  return (
    <section className="news headlines cf-feed" aria-labelledby="cf-feed-title">
      <div className="news-head">
        <h2 id="cf-feed-title">Toronto today</h2>
        {sources.length > 2 && (
          <div className="cf-feed-sources" role="group" aria-label="Source">
            {sources.map((s) => (
              <button
                key={s}
                className={`headlines-more${s === source ? ' is-on' : ''}`}
                aria-pressed={s === source}
                onClick={() => {
                  setSource(s);
                  setShown(PAGE);
                }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
      {!items && !failed && <p className="news-note">Loading the headlines…</p>}
      {(failed && !items?.length) || (items && !items.length) ? <p className="news-note">The headlines can't be reached right now.</p> : null}
      {!!list.length && (
        <ul className="headlines-list">
          {list.slice(0, shown).map((s) => (
            <li key={s.link}>
              <a href={s.link} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>
              {s.summary && <span className="cf-feed-summary">{s.summary}</span>}
              <span className="headlines-meta">
                {s.source}
                {s.at ? <> · {ago(s.at, now)}</> : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && (
        <button className="headlines-more cf-feed-more" onClick={() => setShown((n) => n + PAGE)}>
          More headlines
        </button>
      )}
    </section>
  );
}
