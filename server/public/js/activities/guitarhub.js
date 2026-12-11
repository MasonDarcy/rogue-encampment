import { h } from '../util.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';

/**
 * Guitar Hub: guitar practice that listens to you play (a tuner, lessons, exercises, Chord Check,
 * and play-along with your own TAB files). It is the Guitar Note Engine app, running in the
 * browser: public/guitarhub/ is a static export of it (see SOURCE.txt there), with the engine
 * ported to JavaScript and run in an AudioWorklet and a Worker.
 *
 * Everything is personal and stays on your computer. Songs you import are converted in the
 * browser and kept in IndexedDB; settings and lesson progress go in localStorage. All of it is
 * keyed by your user id (?u=), so people sharing a PC keep their own. Nothing is sent to the
 * server, so there's no server-side state.
 *
 * The page runs in an iframe inside the activity. Leaving the activity closes it, which stops
 * its sound and lets go of the microphone; coming back reconnects the input you chose.
 */

// Styled here rather than in style.css: the app loads style.css once at startup, and a new
// activity can arrive with a server update while people still have the old one.
const STAGE_STYLE = { flex: '1', minWidth: '0', display: 'flex', background: '#120b24' };
const FRAME_STYLE = { flex: '1', width: '100%', height: '100%', border: '0', display: 'block' };

export function mount(container, ctx) {
  const uid = String(ctx.me?.id ?? 'local');
  const frame = h('iframe', {
    class: 'gh-frame',
    style: FRAME_STYLE,
    src: `/guitarhub/index.html?u=${encodeURIComponent(uid)}`,
    allow: 'microphone; autoplay',
    title: 'Guitar Hub',
  });
  container.appendChild(h('div', { style: STAGE_STYLE }, frame));

  // A strip in the mixer for the click, the guide notes and monitoring (the page's
  // window.guitarHubAudio, same origin).
  const mix = registerChannel('guitarhub', {
    label: 'Guitar Hub', icon: 'feedGuitar', order: 42,
    apply: (v, m) => frame.contentWindow?.guitarHubAudio?.set(v, m),
    level: () => frame.contentWindow?.guitarHubAudio?.level() ?? 0,
    open: () => setView({ kind: 'module', id: ctx.module.id }),
  });
  // The hook appears once the page's modules have loaded, which can be after its load event.
  let tries = 0;
  const timer = setInterval(() => {
    if (frame.contentWindow?.guitarHubAudio || ++tries > 40) { clearInterval(timer); mix.reapply(); }
  }, 250);
  // Keys go to the hub straight away, without a click first.
  setTimeout(() => frame.focus(), 50);

  return {
    destroy() {
      clearInterval(timer);
      mix.remove();
      frame.remove();
    },
  };
}
