import { createRoot } from 'react-dom/client';
import { useMemo } from 'react';
import { WeatherStreet } from '../components/WeatherStreet';
import { LangProvider, makeLang } from '../i18n/LangContext';
import '../styles.css';
import './campfire.css';

/**
 * Today's weather in Toronto as a street through the day (components/WeatherStreet.tsx), for
 * Campfire's "Toronto Weather" activity (server/public/js/activities/weather.js). The street on
 * its own: nobody walks it here, though the bus still comes by.
 */
function Weather() {
  const L = useMemo(() => makeLang('en'), []);
  return (
    <LangProvider value={L}>
      <div className="model-wrap library-wrap">
        <WeatherStreet nobody />
      </div>
    </LangProvider>
  );
}

export function mount(el: HTMLElement): () => void {
  const root = document.createElement('div');
  root.className = 'season-root cf-toronto cf-weather';
  root.dataset.theme = 'dark';
  el.append(root);
  const r = createRoot(root);
  r.render(<Weather />);
  return () => {
    r.unmount();
    root.remove();
  };
}
