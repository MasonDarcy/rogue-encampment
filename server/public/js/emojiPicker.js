import { h } from './util.js';
import { CATEGORIES, ALL, searchEmoji, recentEmoji, noteEmoji } from './emoji.js';

/**
 * The emoji picker: a small popover by the button that opened it (a sheet along the bottom on
 * phones). Search, recently used, then each category. Picking calls onPick(emoji) and closes.
 */
let current = null;

export function openEmojiPicker(anchor, onPick) {
  if (current) { const same = current.anchor === anchor; current.close(); if (same) return; }
  const search = h('input', { class: 'ep-search', placeholder: 'Find an emoji', type: 'text', autocomplete: 'off', spellcheck: false });
  const body = h('div', { class: 'ep-body' });
  const nav = h('div', { class: 'ep-nav' });
  const preview = h('div', { class: 'ep-preview' }, ' ');
  const pop = h('div', { class: 'ep-pop', role: 'dialog', 'aria-label': 'Emoji' }, search, nav, body, preview);

  const cell = (e) => h('button', {
    class: 'ep-cell', type: 'button', title: `:${e.name}:`, dataset: { e: e.emoji },
    onmouseenter: () => { preview.textContent = `${e.emoji}  :${e.name}:`; },
    onclick: () => pick(e.emoji),
  }, e.emoji);
  const byEmoji = new Map(ALL.map((e) => [e.emoji, e]));

  function draw() {
    body.innerHTML = '';
    const q = search.value.trim();
    if (q) {
      const found = searchEmoji(q, 120);
      body.append(found.length ? h('div', { class: 'ep-grid' }, found.map(cell)) : h('div', { class: 'ep-none' }, 'No emoji found'));
      return;
    }
    const recent = recentEmoji().map((x) => byEmoji.get(x) ?? { emoji: x, name: 'emoji' });
    if (recent.length) body.append(h('div', { class: 'ep-head', dataset: { cat: 'Recent' } }, 'Recently used'), h('div', { class: 'ep-grid' }, recent.map(cell)));
    for (const [cat] of CATEGORIES) body.append(h('div', { class: 'ep-head', dataset: { cat } }, cat), h('div', { class: 'ep-grid' }, ALL.filter((e) => e.cat === cat).map(cell)));
  }
  nav.append(...[['Recent', '🕘'], ...CATEGORIES.map(([cat, icon]) => [cat, icon])].map(([cat, icon]) => h('button', {
    class: 'ep-tab', type: 'button', title: cat,
    onclick: () => { search.value = ''; draw(); body.querySelector(`.ep-head[data-cat="${cat}"]`)?.scrollIntoView({ block: 'start' }); },
  }, icon)));
  search.addEventListener('input', draw);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const first = body.querySelector('.ep-cell'); if (first) pick(first.dataset.e); }
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });

  function pick(emoji) {
    noteEmoji(emoji);
    close();
    onPick(emoji);
  }
  const outside = (e) => { if (!pop.contains(e.target) && !anchor.contains(e.target)) close(); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  function close() {
    pop.remove();
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', esc);
    window.removeEventListener('resize', place);
    if (current?.pop === pop) current = null;
  }
  function place() {
    if (document.body.classList.contains('mobile')) { pop.classList.add('sheet'); return; }
    const r = anchor.getBoundingClientRect();
    const w = 352, ht = 400;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
    const top = r.top - ht - 8 > 8 ? r.top - ht - 8 : Math.min(window.innerHeight - ht - 8, r.bottom + 8);
    Object.assign(pop.style, { left: `${left}px`, top: `${top}px` });
  }

  draw();
  document.body.appendChild(pop);
  place();
  window.addEventListener('resize', place);
  setTimeout(() => {
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', esc);
    if (!document.body.classList.contains('mobile')) search.focus();
  }, 0);
  current = { pop, anchor, close };
  return current;
}
