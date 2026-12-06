import { h } from '../util.js';

/**
 * Pokémon Showdown (self-hosted; see server/src/showdown.js). The official client runs in an
 * iframe at /ps/. It's docked at page level and only hidden when you look elsewhere, so battles
 * and chats carry on (moving an iframe in the page would reload it and drop you from battles).
 */
let dock = null;
let raf = 0;
let owner = null;

function ensureDock() {
  if (dock) return dock;
  const frame = h('iframe', { class: 'sd-frame', src: '/ps/', allow: 'autoplay; fullscreen; clipboard-write' });
  dock = h('div', { class: 'sd-dock parked' }, frame);
  document.body.appendChild(dock);
  return dock;
}

export function mount(container) {
  const stage = h('div', { class: 'sd-stage' }, h('div', { class: 'stage-empty' }, 'Loading Pokémon Showdown…'));
  container.appendChild(stage);
  const d = ensureDock();
  const me = {};
  owner = me;
  d.classList.remove('parked');
  const follow = () => {
    if (owner !== me) return;
    const r = stage.getBoundingClientRect();
    Object.assign(d.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    raf = requestAnimationFrame(follow);
  };
  cancelAnimationFrame(raf);
  follow();
  d.querySelector('iframe').focus();
  return {
    destroy() {
      if (owner === me) { owner = null; cancelAnimationFrame(raf); d.classList.add('parked'); }
      stage.remove();
    },
  };
}
