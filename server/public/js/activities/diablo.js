import { h } from '../util.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';
import { gamecast } from './gamecast.js';

/**
 * Diablo: the 1996 original, running in the app as WebAssembly (public/diablo/, adapted from
 * diabloweb). Each person points it at their own DIABDAT.MPQ once; the game data and saves stay
 * on their computer. Whoever plays streams it to everyone else in the activity, who can ask for the
 * mouse and keyboard (gamecast.js, like the Arcade).
 *
 * The game lives in an iframe in a page-level dock laid over the activity (moving an iframe
 * reloads it), so looking at another channel pauses the game instead of ending it. The dock is
 * removed only when you leave while no game is running. The server keeps only who's streaming
 * and who holds the controls (server/src/modules/gamecast.js).
 */

let dock = null; // { el, frame, playing, raf, stage, moduleId, mix }

function makeDock() {
  const frame = h('iframe', { class: 'db-frame', src: '/diablo/index.html', allow: 'autoplay; fullscreen' });
  const el = h('div', { class: 'db-dock parked' }, frame);
  document.body.appendChild(el);
  const d = { el, frame, playing: false, raf: 0, stage: null, moduleId: null };
  // A strip in the mixer for as long as the game's frame exists.
  d.mix = registerChannel('diablo', {
    label: 'Diablo', icon: 'flame', order: 40,
    apply: (v, m) => frame.contentWindow?.diabloAudio?.set(v, m),
    level: () => frame.contentWindow?.diabloAudio?.level() ?? 0,
    open: () => d.moduleId && setView({ kind: 'module', id: d.moduleId }),
  });
  frame.addEventListener('load', () => d.mix.reapply());
  d.onMsg = (e) => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || e.data?.diablo !== 'state') return;
    d.playing = !!e.data.playing;
    d.cast?.onPlaying();
  };
  window.addEventListener('message', d.onMsg);
  return d;
}

function post(msg) {
  dock?.frame.contentWindow?.postMessage(msg, location.origin);
}

export function mount(container, ctx) {
  const stage = h('div', { class: 'db-stage' });
  const bar = h('div', { class: 'gc-bar' });
  container.appendChild(h('div', { class: 'gc-root' }, bar, stage));

  if (!dock) dock = makeDock();
  const d = dock;
  d.stage = stage;
  d.moduleId = ctx.module.id;
  const follow = () => {
    if (d.stage !== stage) return;
    const r = stage.getBoundingClientRect();
    Object.assign(d.el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    d.raf = requestAnimationFrame(follow);
  };
  // Your own game (or its menu) over the stage, unless you're watching someone else's stream.
  const showDock = (on) => {
    d.el.classList.toggle('parked', !on);
    cancelAnimationFrame(d.raf);
    if (on) {
      follow();
      post({ diablo: 'pause', paused: false });
      // Keys go to the game straight away, without a click first.
      setTimeout(() => d.frame.focus(), 50);
    }
  };
  d.cast = gamecast({ ctx, dock: d, bar, stage, label: 'Diablo', showDock });

  return {
    destroy() {
      if (d.stage !== stage) return;
      d.cast?.destroy();
      d.cast = null;
      d.stage = null;
      cancelAnimationFrame(d.raf);
      if (d.playing) {
        // A game is running: freeze it out of sight, and pick up where you were when you come back.
        post({ diablo: 'pause', paused: true });
        d.el.classList.add('parked');
      } else {
        window.removeEventListener('message', d.onMsg);
        d.mix.remove();
        d.el.remove();
        dock = null;
      }
    },
  };
}
