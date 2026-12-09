import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TtcDiorama } from '../components/TtcDiorama';
import { WeatherStreet } from '../components/WeatherStreet';
import { TorontoFeed } from './TorontoFeed';
import { LangProvider, makeLang } from '../i18n/LangContext';
import { SeasonWheel, initialTheme, saveTheme, type Theme } from './SeasonWheel';
import '../styles.css';
import './campfire.css';

/**
 * Campfire's Toronto activity (server/public/js/activities/toronto.js): the season page's three
 * views of the city behind tabs, as on the page itself.
 *
 *   The TTC     the subway and LRT network as an isometric model railway, with live alerts
 *   In Season   the season wheel: Ontario and imported produce by month, this week's flyer prices
 *   Weather     today as a street through the day; nobody walks it here
 *
 * Each person picks their own tab; nothing is shared. The light/dark switch on the season tab
 * applies to all three.
 */

export type Tab = 'ttc' | 'season' | 'weather';
const TABS: { id: Tab; label: string }[] = [
  { id: 'ttc', label: 'The TTC' },
  { id: 'season', label: 'In season' },
  { id: 'weather', label: 'Weather' },
];

function Toronto({ root, start }: { root: HTMLElement; start: Tab }) {
  const [tab, setTab] = useState<Tab>(start);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const L = useMemo(() => makeLang('en'), []);

  useEffect(() => {
    root.dataset.theme = theme;
    root.dataset.tab = tab;
    saveTheme(theme);
  }, [root, theme, tab]);
  // Each tab starts at the top.
  useEffect(() => {
    root.scrollTop = 0;
  }, [root, tab]);

  return (
    <LangProvider value={L}>
      <div className="centre-tabs cf-tabs" role="tablist" aria-label="View">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'ttc' && (
        <div className="model-wrap">
          <TtcDiorama dark={theme === 'dark'} />
        </div>
      )}
      {tab === 'season' && <SeasonWheel theme={theme} onTheme={setTheme} />}
      {tab === 'weather' && (
        <div className="model-wrap library-wrap">
          <WeatherStreet nobody rundown />
          <TorontoFeed />
        </div>
      )}
    </LangProvider>
  );
}

export function mount(el: HTMLElement, start: Tab = 'ttc'): () => void {
  const root = document.createElement('div');
  root.className = 'season-root cf-toronto';
  el.append(root);
  const r = createRoot(root);
  r.render(<Toronto root={root} start={start} />);
  return () => {
    r.unmount();
    root.remove();
  };
}
