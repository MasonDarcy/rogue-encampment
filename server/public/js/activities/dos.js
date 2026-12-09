import { h } from '../util.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';
import { gamecast } from './gamecast.js';

/**
 * DOS Games: DOS games in the app (js-dos, public/dos/), from Shared Files or your own computer,
 * and LAN games with everyone in the activity: the page passes the games' IPX network packets
 * through Campfire (server/src/dosnet.js). Whoever plays streams it to everyone else in the activity,
 * who can ask for the mouse and keyboard (gamecast.js, like the Arcade).
 *
 * Like Diablo, the game lives in an iframe in a page-level dock laid over the activity (moving an
 * iframe reloads it). Look at another channel and a solo game pauses; a LAN game keeps running,
 * since pausing would freeze it for everyone. One dock per activity; it's removed when you leave
 * while no game is running.
 */

const docks = new Map(); // activity id -> { el, frame, playing, lan, raf, stage, mix, onMsg }

function makeDock(moduleId, name) {
  const frame = h('iframe', { class: 'db-frame', src: `/dos/index.html?m=${moduleId}`, allow: 'autoplay; fullscreen; keyboard-map' });
  const el = h('div', { class: 'db-dock parked' }, frame);
  document.body.appendChild(el);
  const d = { el, frame, playing: false, lan: false, raf: 0, stage: null };
  d.mix = registerChannel(`dos-${moduleId}`, {
    label: name || 'DOS Games', icon: 'floppy', order: 41,
    apply: (v, m) => frame.contentWindow?.dosAudio?.set(v, m),
    level: () => frame.contentWindow?.dosAudio?.level() ?? 0,
    open: () => setView({ kind: 'module', id: moduleId }),
  });
  frame.addEventListener('load', () => d.mix.reapply());
  d.onMsg = (e) => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || e.data?.dos !== 'state') return;
    d.playing = !!e.data.playing;
    d.lan = !!e.data.lan;
    d.cast?.onPlaying();
    // Quit while looking elsewhere (can't happen today, but cheap to handle): tidy up.
    if (!d.playing && !d.stage) removeDock(moduleId);
  };
  window.addEventListener('message', d.onMsg);
  docks.set(moduleId, d);
  return d;
}

function removeDock(moduleId) {
  const d = docks.get(moduleId);
  if (!d) return;
  cancelAnimationFrame(d.raf);
  window.removeEventListener('message', d.onMsg);
  d.mix.remove();
  d.el.remove();
  docks.delete(moduleId);
}

const post = (d, msg) => d.frame.contentWindow?.postMessage(msg, location.origin);

export function mount(container, ctx) {
  const stage = h('div', { class: 'db-stage' });
  const bar = h('div', { class: 'gc-bar' });
  container.appendChild(h('div', { class: 'gc-root' }, bar, stage));
  const id = ctx.module.id;

  const d = docks.get(id) ?? makeDock(id, ctx.module.name);
  d.stage = stage;
  const follow = () => {
    if (d.stage !== stage) return;
    const r = stage.getBoundingClientRect();
    Object.assign(d.el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    d.raf = requestAnimationFrame(follow);
  };
  // Your own game (or the menu) over the stage, unless you're watching someone else's stream.
  const showDock = (on) => {
    d.el.classList.toggle('parked', !on);
    cancelAnimationFrame(d.raf);
    if (on) {
      follow();
      post(d, { dos: 'pause', paused: false });
      setTimeout(() => d.frame.focus(), 50);
    }
  };
  d.cast = gamecast({ ctx, dock: d, bar, stage, label: 'DOS Games', showDock });

  return {
    destroy() {
      if (d.stage !== stage) return;
      d.cast?.destroy();
      d.cast = null;
      d.stage = null;
      cancelAnimationFrame(d.raf);
      if (d.playing) {
        // Keep it alive out of sight: a solo game pauses, a LAN game carries on.
        post(d, { dos: 'pause', paused: true });
        d.el.classList.add('parked');
      } else {
        removeDock(id);
      }
    },
  };
}
