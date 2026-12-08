import { h } from '../util.js';
import { registerChannel } from '../audioHub.js';
import { setView } from '../app.js';

/**
 * Diablo: the 1996 original, running in the app as WebAssembly (public/diablo/, adapted from
 * diabloweb). Each person points it at their own DIABDAT.MPQ once; the game data and saves stay
 * on their computer. Single player for now: co-op over Campfire is the next step.
 *
 * The game lives in an iframe in a page-level dock laid over the activity (moving an iframe
 * reloads it), so looking at another channel pauses the game instead of ending it. The dock is
 * removed only when you leave while no game is running. Nothing is shared, so there's no
 * server-side state.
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
  };
  window.addEventListener('message', d.onMsg);
  return d;
}

function post(msg) {
  dock?.frame.contentWindow?.postMessage(msg, location.origin);
}

export function mount(container, ctx) {
  const stage = h('div', { class: 'db-stage' });
  container.appendChild(stage);

  if (!dock) dock = makeDock();
  const d = dock;
  d.stage = stage;
  d.moduleId = ctx.module.id;
  d.el.classList.remove('parked');
  const follow = () => {
    if (d.stage !== stage) return;
    const r = stage.getBoundingClientRect();
    Object.assign(d.el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    d.raf = requestAnimationFrame(follow);
  };
  cancelAnimationFrame(d.raf);
  follow();
  post({ diablo: 'pause', paused: false });
  // Keys go to the game straight away, without a click first.
  setTimeout(() => d.frame.focus(), 50);

  return {
    destroy() {
      if (d.stage !== stage) return;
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
