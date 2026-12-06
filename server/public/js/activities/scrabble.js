import { h, toast } from '../util.js';

/**
 * Friends Scrabble (the WC2 table from the baseball project). The table itself is a bundled
 * React app (scrabble-app.js, built by scrabble/build.mjs); this file mounts it into the
 * activity, scoped under .sb-root so its stylesheet stays inside.
 */
let cssLinked = false;
function linkCss() {
  if (cssLinked) return;
  cssLinked = true;
  document.head.appendChild(h('link', { rel: 'stylesheet', href: '/js/activities/scrabble-app.css' }));
}

export function mount(container, ctx) {
  linkCss();
  const game = ctx.module.id;
  const root = h('div', { class: 'sb-root' }, h('div', { class: 'stage-empty' }, 'Setting up the table…'));
  const soundBtn = h('button', { class: 'sb-sound', title: 'Table sounds (tiles, powers)' });
  const wrap = h('div', { class: 'sb-wrap' }, root, soundBtn);
  container.appendChild(wrap);
  let unmount = null;
  let destroyed = false;

  (async () => {
    try {
      // Your seat follows your Campfire account, so restore it before the table first looks.
      const res = await fetch(`/api/sb/${game}/mine`);
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `HTTP ${res.status}`);
      const { token } = await res.json();
      const key = `campfire-scrabble-${game}`;
      if (token) localStorage.setItem(key, token); else localStorage.removeItem(key);
      const app = await import('./scrabble-app.js');
      if (destroyed) return;
      root.innerHTML = '';
      unmount = app.mountScrabble(root, { game });
      const draw = () => { soundBtn.textContent = app.sound.on ? '🔊 Sound on' : '🔇 Sound off'; };
      soundBtn.onclick = async () => { await app.sound.set(!app.sound.on); draw(); };
      draw();
    } catch (e) {
      root.innerHTML = '';
      root.appendChild(h('div', { class: 'stage-empty' }, `Couldn't open the table: ${e.message}`));
      toast(e.message, 'error');
    }
  })();

  return {
    destroy() {
      destroyed = true;
      unmount?.();
      wrap.remove();
    },
  };
}
