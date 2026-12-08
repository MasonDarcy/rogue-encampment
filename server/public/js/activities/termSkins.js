import { h } from '../util.js';

/**
 * Skins for the terminal-style activities (WIKI//TERM, STEAM//NET).
 *
 * A skin is only a set of CSS variables (see the "terminal skins" block in style.css, keyed by
 * data-skin on the activity's root), so the activities don't know about individual skins. Skins
 * are personal: each person picks their own look, saved in this browser. Each activity has its
 * own default.
 *
 * swatch: [background, primary, accent] for the picker.
 */
export const SKINS = [
  { id: 'green', name: 'P1 GREEN', blurb: 'Classic green phosphor', swatch: ['#020a05', '#33ff66', '#b8ffc9'] },
  { id: 'cyan', name: 'NEON CYAN', blurb: 'Ice-blue with magenta alarms', swatch: ['#01080a', '#3ef2ff', '#ff3ddc'] },
  { id: 'amber', name: 'P3 AMBER', blurb: 'Warm amber monochrome', swatch: ['#0a0600', '#ffb000', '#ffe2a8'] },
  { id: 'synth', name: 'SYNTHWAVE', blurb: 'Hot pink on a purple dusk', swatch: ['#0b0418', '#ff5ce1', '#2de2ff'] },
  { id: 'red', name: 'RED ALERT', blurb: 'Emergency-lighting red', swatch: ['#0a0101', '#ff3b3b', '#ffaa33'] },
  { id: 'mono', name: 'P4 WHITE', blurb: 'Cold white phosphor', swatch: ['#050607', '#e8eef2', '#ff5f5f'] },
  { id: 'paper', name: 'BROADSHEET', blurb: 'Ink on paper: no glow, no scanlines', swatch: ['#f3efe4', '#1f2a30', '#c2185b'] },
];
const byId = (id) => SKINS.find((s) => s.id === id);

/**
 * Applies the saved skin (or the default) to root and returns the picker button.
 * onChange(id) runs after the skin changes, for anything drawn with the colours (canvases).
 */
export function skinPicker(root, activity, defaultId, { btnClass, onChange } = {}) {
  const key = `campfire.skin.${activity}`;
  let current = byId(localStorage.getItem(key))?.id ?? defaultId;
  root.dataset.skin = current;

  const menu = h('div', { class: 'ts-menu', hidden: true });
  const btn = h('button', { class: `${btnClass} ts-btn`, title: 'Skin (just for you)', onclick: (e) => { e.stopPropagation(); toggle(); } }, '◐ SKIN');
  const wrap = h('div', { class: 'ts-wrap' }, btn, menu);

  function render() {
    menu.innerHTML = '';
    menu.appendChild(h('div', { class: 'ts-h' }, 'SKIN // ONLY YOU SEE THIS'));
    for (const s of SKINS) {
      menu.appendChild(h('button', { class: `ts-item ${s.id === current ? 'on' : ''}`, onclick: () => set(s.id) },
        h('span', { class: 'ts-sw', style: { background: s.swatch[0] } },
          h('i', { style: { background: s.swatch[1], boxShadow: `0 0 6px ${s.swatch[1]}` } }),
          h('i', { style: { background: s.swatch[2] } })),
        h('span', { class: 'ts-name' }, s.name, s.id === defaultId ? h('small', null, ' · DEFAULT') : null, h('small', { class: 'ts-blurb' }, s.blurb))));
    }
  }
  function set(id) {
    current = id;
    root.dataset.skin = id;
    if (id === defaultId) localStorage.removeItem(key); else localStorage.setItem(key, id);
    render();
    onChange?.(id);
  }
  const close = (e) => { if (!wrap.contains(e.target)) { menu.hidden = true; document.removeEventListener('pointerdown', close); } };
  function toggle() {
    menu.hidden = !menu.hidden;
    if (!menu.hidden) { render(); document.addEventListener('pointerdown', close); }
  }
  wrap.destroy = () => document.removeEventListener('pointerdown', close);
  return wrap;
}

/** The current skin's colours, for canvases. */
export function skinColours(root) {
  const cs = getComputedStyle(root);
  const v = (n) => cs.getPropertyValue(n).trim();
  return { p: v('--p'), pb: v('--pb'), prgb: v('--prgb'), hot: v('--hot'), hrgb: v('--hrgb') };
}
