import { h } from './util.js';
import { icon } from './icons.js';

/**
 * Phones: one screen at a time. The channel list (server rail + sidebar) is "home"; opening a
 * channel, activity or Files slides to it, and the ☰ button (or the iPhone's swipe-back) returns
 * to the list. The view underneath is kept, not torn down, so a game or a call carries on.
 *
 * Phones get a light version: text channels, direct messages and Live Streams (to watch what
 * friends stream). Activities, voice channels, audio rooms, Files and the member list are
 * left out, so nothing heavy loads or runs (games, sprites, meters).
 *
 * Desktop layout is untouched: all of this only applies while the window is phone-narrow.
 */
const mq = matchMedia('(max-width: 760px)');
let layout = null;

export const isMobile = () => mq.matches;
/** Re-render whatever depends on phone mode when the window crosses the phone width. */
export const onMobileChange = (fn) => mq.addEventListener('change', fn);

export function initMobile(layoutEl) {
  layout = layoutEl;
  const apply = () => document.body.classList.toggle('mobile', mq.matches);
  mq.addEventListener('change', apply);
  apply();
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) document.body.classList.add('standalone');
  layoutEl.appendChild(h('button', { class: 'm-back', 'aria-label': 'Channels', title: 'Channels', onclick: showList }, icon('menu', 24)));
  // Chose the full site over the simple phone version (/m/, see phone.js): a way back to it.
  layoutEl.appendChild(h('a', { class: 'm-simple', href: '/?simple=1' }, 'Simple version'));
  // The swipe-back gesture / browser Back goes from a channel to the list.
  window.addEventListener('popstate', () => { if (layout.classList.contains('m-main')) layout.classList.remove('m-main'); });
}

/** Show the current view (called whenever one is opened). */
export function showMain() {
  if (!layout || layout.classList.contains('m-main')) return;
  layout.classList.add('m-main');
  if (mq.matches) history.pushState({ cfMain: 1 }, '');
}

/** Back to the channel list. */
export function showList() {
  if (!layout) return;
  if (history.state?.cfMain) history.back(); // popstate removes m-main
  else layout.classList.remove('m-main');
}
