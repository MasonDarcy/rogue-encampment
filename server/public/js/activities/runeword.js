import { h } from '../util.js';
import { api } from '../api.js';

/**
 * Runeword Summit: the guide to the Runeword WoW server (runes, runewords, heroes, nemeses) and the
 * Bestiary (its monsters' tricks), with the server's state on top. Both pages are built on the PC the
 * server runs on and kept by Campfire (server/src/runeword.js), which also posts the server's comings
 * and goings in #general. They link to each other by the same addresses as the tabs here.
 */

const CSS = `
.rw-root { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; background: #000; }
.rw-bar { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 10px; background: #14110d; border-bottom: 1px solid #3a3530; font-size: 13px; color: #c9bfa8; }
.rw-tab { font: inherit; padding: 3px 12px; border: 1px solid #3a3530; border-radius: 4px; background: #1c1a17; color: #c9bfa8; cursor: pointer; }
.rw-tab:hover { border-color: #8a7550; }
.rw-tab.on { border-color: #ffd100; color: #ffd100; }
.rw-state { margin-left: auto; display: flex; align-items: center; gap: 7px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rw-dot { width: 9px; height: 9px; border-radius: 50%; background: #6b6b6b; flex: none; }
.rw-dot.up { background: #3ba55c; box-shadow: 0 0 6px #3ba55c; } .rw-dot.planned { background: #faa61a; } .rw-dot.down { background: #ed4245; }
.rw-frame { flex: 1; width: 100%; min-height: 0; border: 0; display: block; }
.rw-none { margin: auto; color: #8d846f; }
`;
const PAGES = { '/runewords/': 'The Summit', '/tricks/': 'The Bestiary' };

function when(ms) {
  const m = Math.round((Date.now() - ms) / 60_000);
  return m < 1 ? 'just now' : m < 90 ? `for ${m} min` : m < 2880 ? `for ${Math.round(m / 60)} hours` : `for ${Math.round(m / 1440)} days`;
}

export function mount(container) {
  if (!document.getElementById('rw-css')) document.head.append(h('style', { id: 'rw-css' }, CSS));
  let destroyed = false;
  const tabs = Object.entries(PAGES).map(([url, label]) => h('button', { class: 'rw-tab', dataset: { url }, onclick: () => open(url) }, label));
  const dot = h('span', { class: 'rw-dot' }), words = h('span', null, '');
  const body = h('div', { style: { flex: 1, minHeight: 0, display: 'flex' } });
  const root = h('div', { class: 'rw-root' }, h('div', { class: 'rw-bar' }, tabs, h('div', { class: 'rw-state' }, dot, words)), body);
  container.append(root);
  const mark = (url) => tabs.forEach((t) => t.classList.toggle('on', t.dataset.url === url));
  let frame = null;
  function open(url) {
    if (!frame) return;
    mark(url);
    frame.src = url;
  }
  function showPages(there) {
    if (there && !frame) {
      frame = h('iframe', { class: 'rw-frame', title: 'Runeword Summit' });
      // Links inside the pages go between the two as well: keep the tabs right.
      frame.addEventListener('load', () => { try { if (PAGES[frame.contentWindow.location.pathname]) mark(frame.contentWindow.location.pathname); } catch { /* elsewhere */ } });
      body.replaceChildren(frame);
      open('/runewords/');
    } else if (!there && !frame) body.replaceChildren(h('div', { class: 'rw-none' }, 'The Summit\'s pages haven\'t been sent here yet.'));
  }
  async function refresh() {
    let s;
    try { s = await api.get('/api/runeword/status'); } catch { return; }
    if (destroyed) return;
    showPages(s.page);
    dot.className = `rw-dot ${s.up ? 'up' : s.up === false ? (s.planned ? 'planned' : 'down') : ''}`;
    words.textContent = !s.watching ? '' : [s.up ? 'Server up' : s.up === false ? (s.planned ? `Restarting: ${s.planned}` : 'Server offline') : 'Checking the server…',
      s.up !== null && s.since ? when(s.since) : '', s.version ? `· client v${s.version}` : ''].filter(Boolean).join(' ');
  }
  refresh();
  const timer = setInterval(refresh, 20_000);
  return { destroy() { destroyed = true; clearInterval(timer); root.remove(); } };
}
