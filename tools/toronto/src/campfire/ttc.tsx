import { createRoot } from 'react-dom/client';
import { TtcDiorama } from '../components/TtcDiorama';
import '../styles.css';
import './campfire.css';

/**
 * The TTC as an isometric model railway (components/TtcDiorama.tsx), for Campfire's "The TTC"
 * activity (server/public/js/activities/ttc.js). Mounted in the season page's own wrapper, so its
 * scoped styles apply (see vite.config.ts) and nothing leaks into the rest of Campfire.
 */
export function mount(el: HTMLElement): () => void {
  const root = document.createElement('div');
  root.className = 'season-root cf-toronto cf-ttc';
  root.dataset.theme = 'dark';
  el.append(root);
  const r = createRoot(root);
  r.render(
    <div className="model-wrap">
      <TtcDiorama dark />
    </div>,
  );
  return () => {
    r.unmount();
    root.remove();
  };
}
