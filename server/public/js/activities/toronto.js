/**
 * Toronto: the season page's three views of the city (the TTC as a model railway, the season
 * wheel, the weather street) behind tabs. Built by tools/toronto (npm run build) into ./toronto/;
 * this loads it and mounts it, opening on the given tab. With the activity's ctx it's looked at
 * together: the tab and where each view is looking are shared (server/src/modules/view.js).
 * It lives in a shadow root with its own copy of the stylesheet, so the season page's styles and
 * Campfire's never touch: both have a .main, a .toggle, a .dot, a .legend and more.
 */
const CSS = '/js/activities/toronto/toronto.css';

export function mountToronto(container, tab, ctx = null) {
  const host = document.createElement('div');
  host.className = 'toronto-host';
  container.append(host);
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: CSS }));
  const mountPoint = document.createElement('div');
  mountPoint.className = 'toronto-mount';
  shadow.append(mountPoint);
  let unmount = null;
  let gone = false;
  import('./toronto/toronto.js')
    .then((m) => { if (!gone) unmount = m.mount(mountPoint, tab, typeof ctx?.send === 'function' ? ctx : null); })
    .catch(() => { mountPoint.textContent = 'Couldn\'t load this activity. Try reloading Campfire.'; });
  return {
    destroy() {
      gone = true;
      unmount?.();
      host.remove();
    },
  };
}
