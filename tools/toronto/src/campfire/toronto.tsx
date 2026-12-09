import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TtcDiorama } from '../components/TtcDiorama';
import { WeatherStreet } from '../components/WeatherStreet';
import { TorontoFeed } from './TorontoFeed';
import { LangProvider, makeLang } from '../i18n/LangContext';
import { SeasonWheel, initialTheme, saveTheme, type Theme } from './SeasonWheel';
import { Face, FollowSwitch, Shared, SharedProvider, useShared, useStore, type Ctx } from './shared';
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
 * Looked at together (./shared.tsx): the tab, the month on the wheel and its filters, and where
 * the TTC map is looking are shared, and anyone can move them, unless they switch to free look.
 * Everyone's face shows on the tab they're on. The light/dark switch is each person's own.
 */

export type Tab = 'ttc' | 'season' | 'weather';
const TABS: { id: Tab; label: string }[] = [
  { id: 'ttc', label: 'The TTC' },
  { id: 'season', label: 'In season' },
  { id: 'weather', label: 'Weather' },
];

function Toronto({ root, start }: { root: HTMLElement; start: Tab }) {
  const [tab, setTab] = useShared<Tab>('tab', start);
  const store = useStore();
  const peers = store.livePeers();
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const L = useMemo(() => makeLang('en'), []);

  useEffect(() => {
    root.dataset.theme = theme;
    root.dataset.tab = tab;
    saveTheme(theme);
  }, [root, theme, tab]);
  useEffect(() => store.me({ tab }), [store, tab]);
  // Each tab starts at the top.
  useEffect(() => {
    root.scrollTop = 0;
  }, [root, tab]);

  return (
    <LangProvider value={L}>
      <div className="cf-bar">
        <div className="centre-tabs cf-tabs" role="tablist" aria-label="View">
          {TABS.map((t) => {
            const here = peers.filter((p) => p.tab === t.id);
            return (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
                {t.label}
                {!!here.length && (
                  <span className="cf-faces">
                    {here.slice(0, 4).map((p) => (
                      <Face key={p.id} id={p.id} size={18} title={`${store.name(p.id)}${p.free ? ' (free look)' : ''}`} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <FollowSwitch />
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

export function mount(el: HTMLElement, start: Tab = 'ttc', ctx: Ctx | null = null): () => void {
  const root = document.createElement('div');
  root.className = 'season-root cf-toronto';
  el.append(root);
  const store = new Shared(ctx);
  const r = createRoot(root);
  r.render(
    <SharedProvider store={store}>
      <Toronto root={root} start={start} />
    </SharedProvider>,
  );
  return () => {
    store.destroy();
    r.unmount();
    root.remove();
  };
}
