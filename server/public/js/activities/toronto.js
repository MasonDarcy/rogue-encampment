/**
 * Loads one of the Toronto bundles (tools/toronto: npm run build -> ./toronto/) and mounts it.
 * It lives in a shadow root with its own copy of the stylesheet, so the season page's styles and
 * Campfire's never touch: both have a .main, a .toggle, a .dot, a .legend and more.
 */
const CSS = '/js/activities/toronto/toronto.css';

export function mountToronto(container, which) {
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
  import(`./toronto/${which}.js`)
    .then((m) => { if (!gone) unmount = m.mount(mountPoint); })
    .catch(() => { mountPoint.textContent = 'Couldn\'t load this activity. Try reloading Campfire.'; });
  return {
    destroy() {
      gone = true;
      unmount?.();
      host.remove();
    },
  };
}
