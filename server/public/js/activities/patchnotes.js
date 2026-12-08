import { h, add } from '../util.js';
import { skinPicker } from './termSkins.js';

/**
 * PATCH//NOTES: every change to Campfire, straight from the git history, on a phosphor terminal.
 *
 * Left: the build timeline, newest first, grouped by day; NEW marks builds since you last looked,
 * LIVE marks what the server is running. Right: the selected build, its notes and where the code
 * changed. The data comes from /api/patchnotes (server/src/patchnotes.js). Nothing here is shared
 * between viewers, so there's no server-side state.
 */

const SEEN_KEY = 'campfire.patchnotes.seen';
const fmtN = (n) => (n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n));
const day = (iso) => iso.slice(0, 10).replace(/-/g, '.');
const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function ago(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} days ago`;
}

export function mount(container, ctx) {
  let data = null, sel = 0, query = '';
  let destroyed = false;
  const timers = [];
  const lastSeen = localStorage.getItem(SEEN_KEY);

  const search = h('input', { class: 'pn-search', placeholder: 'grep the history…', spellcheck: false, maxLength: 60 });
  const head = h('div', { class: 'pn-head' });
  const list = h('div', { class: 'pn-list' });
  const detail = h('div', { class: 'pn-detail' });
  const root = h('div', { class: 'pn-root' },
    h('div', { class: 'pn-top' },
      h('div', { class: 'pn-logo' }, 'PATCH', h('span', null, '//'), 'NOTES'),
      h('div', { class: 'pn-search-wrap' }, h('span', { class: 'pn-prompt' }, 'grep>'), search),
      h('span', { class: 'pn-skin-slot' })),
    head,
    h('div', { class: 'pn-body' }, list, detail),
    h('div', { class: 'pn-foot' }, '↑↓ / J K browse · every line comes from the project\'s git history'),
    h('div', { class: 'pn-scanlines' }));
  const skin = skinPicker(root, 'patchnotes', 'amber', { btnClass: 'pn-btn' });
  root.querySelector('.pn-skin-slot').replaceWith(skin);
  container.appendChild(root);

  const pre = h('pre', { class: 'pn-boot' });
  detail.appendChild(pre);
  ['> ssh campfire', '> cd /srv/campfire && git log --stat', '> decoding history…'].forEach((l, i) => timers.push(setTimeout(() => { pre.textContent += `${l}\n`; }, i * 140)));

  fetch('/api/patchnotes').then(async (r) => {
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'No patch notes');
    return d;
  }).then((d) => {
    if (destroyed) return;
    data = d;
    renderHead();
    renderList();
    select(0);
    if (d.builds[0]) localStorage.setItem(SEEN_KEY, d.builds[0].hash);
  }).catch((e) => { pre.textContent += `> ERROR: ${e.message}\n`; });

  // ---------------- header: the whole history at a glance ----------------
  function renderHead() {
    const b = data.builds;
    const added = b.reduce((s, x) => s + x.added, 0), removed = b.reduce((s, x) => s + x.removed, 0);
    const days = new Set(b.map((x) => day(x.date))).size;
    const fresh = lastSeen ? b.findIndex((x) => x.hash.startsWith(lastSeen)) : -1;
    const newCount = lastSeen ? (fresh < 0 ? b.length : fresh) : 0;
    head.innerHTML = '';
    add(head,
      stat('LIVE BUILD', data.live ? data.live.slice(0, 7) : '—', data.dirty ? '+ uncommitted work' : null),
      stat('SHIPPED', data.generated ? ago(data.generated) : '—'),
      stat('BUILDS', b.length, `over ${days} day${days === 1 ? '' : 's'}`),
      stat('LINES', `+${fmtN(added)}`, `-${fmtN(removed)}`),
      newCount ? stat('NEW FOR YOU', newCount, 'since your last visit', 'hot') : stat('STATUS', 'UP TO DATE', lastSeen ? 'nothing new since last visit' : 'first visit'));
  }
  const stat = (k, v, sub, cls = '') => h('div', { class: `pn-stat ${cls}` }, h('small', null, k), h('b', null, String(v)), sub ? h('i', null, sub) : null);

  // ---------------- timeline ----------------
  const matches = (b) => !query || `${b.title}\n${b.notes.join('\n')}\n${b.short}`.toLowerCase().includes(query);
  const isNew = (i) => lastSeen && (() => { const k = data.builds.findIndex((x) => x.hash.startsWith(lastSeen)); return k < 0 || i < k; })();
  function renderList() {
    list.innerHTML = '';
    let lastDay = null, shown = 0;
    const max = Math.max(1, ...data.builds.map((b) => b.added + b.removed));
    data.builds.forEach((b, i) => {
      if (!matches(b)) return;
      shown++;
      if (day(b.date) !== lastDay) { lastDay = day(b.date); list.appendChild(h('div', { class: 'pn-day' }, `── ${lastDay} ──`)); }
      const w = Math.max(2, Math.round((Math.log10(1 + b.added + b.removed) / Math.log10(1 + max)) * 60));
      list.appendChild(h('button', { class: `pn-item ${i === sel ? 'on' : ''}`, 'data-i': i, onclick: () => select(i) },
        h('span', { class: 'pn-hash' }, b.short),
        h('span', { class: 'pn-title' }, h('span', null, b.title),
          b.hash === data.live ? h('em', { class: 'pn-tag live' }, 'LIVE') : null,
          isNew(i) ? h('em', { class: 'pn-tag new' }, 'NEW') : null),
        h('span', { class: 'pn-when' }, time(b.date)),
        h('span', { class: 'pn-size', style: { width: `${w}px` }, title: `+${b.added} / -${b.removed} lines` })));
    });
    if (!shown) list.appendChild(h('div', { class: 'pn-dim pn-pad' }, `> no builds match "${query}"`));
  }

  // ---------------- one build ----------------
  function select(i) {
    if (!data?.builds[i]) return;
    sel = i;
    for (const el of list.querySelectorAll('.pn-item')) el.classList.toggle('on', Number(el.dataset.i) === i);
    list.querySelector('.pn-item.on')?.scrollIntoView({ block: 'nearest' });
    renderDetail(data.builds[i], i);
  }
  function renderDetail(b, i) {
    for (const t of timers.splice(0)) clearTimeout(t);
    detail.innerHTML = '';
    const title = h('h1', { class: 'pn-h1' });
    const areas = Object.entries(b.areas).sort((x, y) => (y[1][0] + y[1][1]) - (x[1][0] + x[1][1]));
    const amax = Math.max(1, ...areas.map(([, [a, r]]) => a + r));
    const bar = (a, r) => {
      const cells = 24, total = Math.max(1, Math.round((Math.log10(1 + a + r) / Math.log10(1 + amax)) * cells));
      const plus = a + r ? Math.round((total * a) / (a + r)) : 0;
      return [h('span', { class: 'pn-plus' }, '█'.repeat(plus)), h('span', { class: 'pn-minus' }, '█'.repeat(total - plus)), h('span', { class: 'pn-dim' }, '·'.repeat(cells - total))];
    };
    const prev = data.builds[i + 1];
    add(detail,
      h('div', { class: 'pn-cmd' }, `> git show ${b.short} --stat`),
      h('div', { class: 'pn-meta' },
        h('span', null, `BUILD ${data.builds.length - i}/${data.builds.length}`),
        h('span', null, `${day(b.date)} ${time(b.date)}`),
        h('span', null, ago(b.date)),
        h('span', null, `by ${b.author}`),
        b.ai ? h('span', { class: 'pn-tag ai', title: 'Written together with Claude, an AI assistant' }, 'AI-ASSISTED') : null,
        b.hash === data.live ? h('span', { class: 'pn-tag live' }, data.dirty ? 'LIVE (+ local changes)' : 'LIVE') : null),
      title,
      b.notes.length ? h('ul', { class: 'pn-notes' }, ...b.notes.map((n) => h('li', null, n))) : h('div', { class: 'pn-dim' }, '> no extended notes for this build'),
      h('div', { class: 'pn-sec' }, `WHERE THE CODE CHANGED · ${b.files} file${b.files === 1 ? '' : 's'} · +${b.added} -${b.removed}`),
      h('div', { class: 'pn-areas' }, ...areas.map(([k, [a, r]]) => h('div', { class: 'pn-area' },
        h('span', { class: 'pn-ak' }, k.toUpperCase()), h('span', { class: 'pn-bar' }, ...bar(a, r)), h('span', { class: 'pn-av' }, `+${fmtN(a)} -${fmtN(r)}`)))),
      prev ? h('div', { class: 'pn-dim pn-pad' }, `${Math.max(1, Math.round((new Date(b.date) - new Date(prev.date)) / 3600000))} h after the previous build · `, h('button', { class: 'pn-link', onclick: () => select(i + 1) }, `◂ ${prev.short} ${prev.title}`)) : h('div', { class: 'pn-dim pn-pad' }, '> the first build. it all started here.'));
    typeOut(title, b.title);
  }
  function typeOut(el, text) {
    let n = 0;
    const step = () => {
      n += Math.max(1, Math.round(text.length / 30));
      el.textContent = text.slice(0, n) + (n < text.length ? '█' : '');
      if (n < text.length) timers.push(setTimeout(step, 18));
    };
    step();
  }

  // ---------------- search + keys ----------------
  search.addEventListener('input', () => {
    query = search.value.trim().toLowerCase();
    if (!data) return;
    renderList();
    const first = data.builds.findIndex(matches);
    if (first >= 0 && !matches(data.builds[sel])) select(first);
  });
  const onKey = (e) => {
    if (!data || !root.isConnected || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const vis = data.builds.map((b, i) => (matches(b) ? i : -1)).filter((i) => i >= 0);
    const at = vis.indexOf(sel);
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); select(vis[Math.min(vis.length - 1, at + 1)] ?? sel); }
    if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); select(vis[Math.max(0, at - 1)] ?? sel); }
  };
  document.addEventListener('keydown', onKey);

  return {
    destroy() {
      destroyed = true;
      for (const t of timers) clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      skin.destroy();
      root.remove();
    },
  };
}
