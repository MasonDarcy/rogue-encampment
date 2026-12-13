import { h, add, avatar } from '../util.js';
import { skinPicker } from './termSkins.js';

/**
 * PATCH//NOTES: every change to Campfire and to the group's two WoW servers (Runeword, BG3), straight
 * from the git histories, on a phosphor terminal. A tab per project.
 *
 * Left: the build timeline, newest first, grouped by day; NEW marks builds since you last looked,
 * LIVE marks what Campfire's server is running, vN the Runeword client update a build announced.
 * Right: the selected build, its notes and where the code changed. The data comes from
 * /api/patchnotes (server/src/patchnotes.js).
 *
 * Read together, like WIKI//TERM: the selected build is shared (server/src/modules/view.js, key
 * "sel", the build's hash, which also names its tab), so picking one moves everyone following,
 * across tabs too; FREE LOOK reads on your own.
 * Each person's face sits by the build they're on (ephemeral, never stored). The search is yours.
 */

const SEEN_KEY = 'campfire.patchnotes.seen';
const seenKey = (id) => (id === 'campfire' ? SEEN_KEY : `${SEEN_KEY}.${id}`);
const fmtN = (n) => (n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n));
const day = (iso) => iso.slice(0, 10).replace(/-/g, '.');
const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function ago(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} days ago`;
}

const SEND_MS = 120;
const HEARTBEAT_MS = 15000;
const STALE_MS = 45000;

export function mount(container, ctx) {
  let all = null, data = null, sel = 0, query = '';
  let destroyed = false;
  const timers = [];
  const me = ctx.me.id;
  const group = { sel: ctx.snapshot?.view?.sel ?? null, by: ctx.snapshot?.by ?? null };
  let follow = true;
  const others = new Map(); // userId -> { sel, free, at }
  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';
  const followBtn = h('button', { class: 'pn-btn pn-follow', onclick: () => setFollow(!follow) });
  const seenAtOpen = {};              // project id -> the newest hash you'd seen before this visit
  let lastSeen = null;
  const tabs = h('div', { class: 'pn-tabs' });

  const foot = h('div', { class: 'pn-foot' });
  const search = h('input', { class: 'pn-search', placeholder: 'grep the history…', spellcheck: false, maxLength: 60 });
  const head = h('div', { class: 'pn-head' });
  const list = h('div', { class: 'pn-list' });
  const detail = h('div', { class: 'pn-detail' });
  const root = h('div', { class: 'pn-root' },
    h('div', { class: 'pn-top' },
      h('div', { class: 'pn-logo' }, 'PATCH', h('span', null, '//'), 'NOTES'),
      h('div', { class: 'pn-search-wrap' }, h('span', { class: 'pn-prompt' }, 'grep>'), search),
      followBtn,
      h('span', { class: 'pn-skin-slot' })),
    tabs,
    head,
    h('div', { class: 'pn-body' }, list, detail),
    foot,
    h('div', { class: 'pn-scanlines' }));
  const skin = skinPicker(root, 'patchnotes', 'amber', { btnClass: 'pn-btn' });
  root.querySelector('.pn-skin-slot').replaceWith(skin);
  container.appendChild(root);

  const pre = h('pre', { class: 'pn-boot' });
  detail.appendChild(pre);
  ['> ssh campfire', '> git log --stat', '> decoding history…'].forEach((l, i) => timers.push(setTimeout(() => { pre.textContent += `${l}\n`; }, i * 140)));

  fetch('/api/patchnotes').then(async (r) => {
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'No patch notes');
    return d;
  }).then((d) => {
    if (destroyed) return;
    all = d;
    for (const p of d.projects) seenAtOpen[p.id] = localStorage.getItem(seenKey(p.id));
    const found = group.sel ? locate(group.sel) : null;
    show(found ? found.p : 0, { quiet: true, at: found ? found.i : 0 });
  }).catch((e) => { pre.textContent += `> ERROR: ${e.message}\n`; });

  // ---------------- tabs: one project each ----------------
  /** {p: project index, i: build index} of a build hash, in whichever tab has it. */
  function locate(hash) {
    for (let p = 0; p < all.projects.length; p++) {
      const i = all.projects[p].builds.findIndex((b) => b.hash === hash);
      if (i >= 0) return { p, i };
    }
    return null;
  }
  const newIn = (p) => {
    const seen = seenAtOpen[p.id];
    if (!seen) return 0;
    const k = p.builds.findIndex((x) => x.hash.startsWith(seen));
    return k < 0 ? p.builds.length : k;
  };
  function renderTabs() {
    tabs.innerHTML = '';
    all.projects.forEach((p, k) => {
      const n = p === data ? 0 : newIn(p);
      tabs.appendChild(h('button', { class: `pn-tab ${p === data ? 'on' : ''}`, onclick: () => { if (p !== data) show(k); } },
        p.name, n ? h('em', { class: 'pn-tag new' }, `${n} NEW`) : null));
    });
  }
  /** Opens tab k at build `at` (its newest by default); unless quiet, everyone following comes along. */
  function show(k, { quiet = false, at = 0 } = {}) {
    data = all.projects[k];
    lastSeen = seenAtOpen[data.id];
    sel = -1;
    detail.innerHTML = '';
    renderTabs();
    renderHead();
    renderList();
    select(at, { quiet });
    renderFoot();
    if (data.builds[0]) localStorage.setItem(seenKey(data.id), data.builds[0].hash);
  }

  // ---------------- header: the whole history at a glance ----------------
  function renderHead() {
    const b = data.builds;
    const added = b.reduce((s, x) => s + x.added, 0), removed = b.reduce((s, x) => s + x.removed, 0);
    const days = new Set(b.map((x) => day(x.date))).size;
    const newCount = newIn(data);
    const rel = b.find((x) => x.release);
    head.innerHTML = '';
    add(head,
      stat(data.id === 'campfire' ? 'LIVE BUILD' : 'LATEST BUILD', data.live ? data.live.slice(0, 7) : '—', data.dirty ? '+ uncommitted work' : null),
      rel ? stat('CLIENT UPDATE', rel.release, `${ago(rel.date)} · ${data.releases} announced`)
        : stat('SHIPPED', all.generated ? ago(all.generated) : '—'),
      stat('BUILDS', b.length, `over ${days} day${days === 1 ? '' : 's'}`),
      stat('LINES', `+${fmtN(added)}`, `-${fmtN(removed)}`),
      newCount ? stat('NEW FOR YOU', newCount, 'since your last visit', 'hot') : stat('STATUS', 'UP TO DATE', lastSeen ? 'nothing new since last visit' : 'first visit'));
  }
  const stat = (k, v, sub, cls = '') => h('div', { class: `pn-stat ${cls}` }, h('small', null, k), h('b', null, String(v)), sub ? h('i', null, sub) : null);

  // ---------------- timeline ----------------
  const matches = (b) => !query || `${b.title}\n${b.notes.join('\n')}\n${b.short}`.toLowerCase().includes(query);
  const isNew = (i) => lastSeen && (() => { const k = data.builds.findIndex((x) => x.hash.startsWith(lastSeen)); return k < 0 || i < k; })();
  const liveTag = () => (data.id === 'campfire' ? 'LIVE' : 'LATEST');
  function renderList() {
    list.innerHTML = '';
    let lastDay = null, shown = 0;
    const max = Math.max(1, ...data.builds.map((b) => b.added + b.removed));
    data.builds.forEach((b, i) => {
      if (!matches(b)) return;
      shown++;
      if (day(b.date) !== lastDay) { lastDay = day(b.date); list.appendChild(h('div', { class: 'pn-day' }, `── ${lastDay} ──`)); }
      const w = Math.max(2, Math.round((Math.log10(1 + b.added + b.removed) / Math.log10(1 + max)) * 60));
      list.appendChild(h('button', { class: `pn-item ${i === sel ? 'on' : ''}`, 'data-i': i, 'data-hash': b.hash, onclick: () => select(i) },
        h('span', { class: 'pn-hash' }, b.short),
        h('span', { class: 'pn-title' }, h('span', null, b.title),
          b.release ? h('em', { class: 'pn-tag rel', title: `Announced as client update ${b.release}` }, b.release) : null,
          b.repo ? h('em', { class: 'pn-tag repo', title: 'A change to the server core (the AzerothCore fork)' }, b.repo.toUpperCase()) : null,
          b.hash === data.live ? h('em', { class: 'pn-tag live' }, liveTag()) : null,
          isNew(i) ? h('em', { class: 'pn-tag new' }, 'NEW') : null),
        h('span', { class: 'pn-when' }, time(b.date)),
        h('span', { class: 'pn-size', style: { width: `${w}px` }, title: `+${b.added} / -${b.removed} lines` })));
    });
    if (!shown) list.appendChild(h('div', { class: 'pn-dim pn-pad' }, `> no builds match "${query}"`));
    renderFaces();
  }

  // ---------------- one build ----------------
  /** Shows build i; unless quiet (it came from the group), it moves everyone following too. */
  function select(i, { quiet = false } = {}) {
    if (!data?.builds[i]) return;
    const changed = i !== sel || !detail.querySelector('.pn-h1');
    sel = i;
    for (const el of list.querySelectorAll('.pn-item')) el.classList.toggle('on', Number(el.dataset.i) === i);
    list.querySelector('.pn-item.on')?.scrollIntoView({ block: 'nearest' });
    if (changed) renderDetail(data.builds[i], i);
    const hash = data.builds[i].hash;
    announce();
    if (!quiet && follow && group.sel !== hash) {
      group.sel = hash;
      group.by = me;
      share();
      renderFoot();
    }
  }

  // ---------------- reading together ----------------
  let sendTimer = null, lastSent = 0;
  function share() {
    const send = () => { sendTimer = null; lastSent = performance.now(); ctx.send({ t: 'set', key: 'sel', value: group.sel }).catch(() => {}); };
    if (performance.now() - lastSent > SEND_MS) send();
    else if (!sendTimer) sendTimer = setTimeout(send, SEND_MS);
  }
  // Ephemeral messages are "volatile" (one sent while the last is still going out is dropped),
  // so changes made together go out as one.
  let announcing = null;
  function announce() {
    if (announcing) return;
    announcing = setTimeout(() => { announcing = null; ctx.ephemeral({ t: 'me', sel: data?.builds[sel]?.hash ?? null, free: !follow }); }, 40);
  }
  function setFollow(on) {
    follow = on;
    followBtn.textContent = follow ? '◉ FOLLOWING GROUP' : '○ FREE LOOK';
    followBtn.classList.toggle('off', !follow);
    followBtn.title = follow ? 'You see the build the group is on, and picking one moves everyone. Click to read on your own.' : 'You\'re reading on your own. Click to rejoin the group.';
    if (follow && data && group.sel) followTo(group.sel);
    announce();
    renderFoot();
  }
  function renderFoot() {
    const who = group.by && group.by !== me ? ` · LAST PICK :: @${name(group.by).toUpperCase()}` : '';
    foot.textContent = `↑↓ / J K browse · ${follow ? 'FOLLOWING THE GROUP' : 'FREE LOOK'}${who} · every line comes from ${data ? `${data.name.toLowerCase()}'s` : 'the project\'s'} git history`;
  }
  function renderFaces() {
    for (const el of list.querySelectorAll('.pn-faces')) el.remove();
    const at = new Map();
    for (const [uid, o] of others) {
      if (Date.now() - o.at > STALE_MS || !o.sel) continue;
      if (!at.has(o.sel)) at.set(o.sel, []);
      at.get(o.sel).push([uid, o]);
    }
    for (const [hash, who] of at) {
      const item = list.querySelector(`.pn-item[data-hash="${CSS.escape(hash)}"]`);
      if (!item) continue;
      item.querySelector('.pn-title').append(h('span', { class: 'pn-faces' }, ...who.slice(0, 4).map(([uid, o]) => {
        const a = avatar(ctx.user(uid), 16);
        a.title = `${name(uid)}${o.free ? ' (free look)' : ''}`;
        return a;
      })));
    }
  }
  ctx.onOp((op) => {
    if (op?.t !== 'set' || op.key !== 'sel') return;
    group.sel = op.value;
    group.by = op.by ?? null;
    renderFoot();
    if (!follow || !data) return;
    followTo(op.value);
  });
  /** Goes where the group is: its tab, then its build. */
  function followTo(hash) {
    const at = locate(hash);
    if (!at) return;
    if (all.projects[at.p] !== data) show(at.p, { quiet: true, at: at.i });
    else select(at.i, { quiet: true });
  }
  ctx.onEphemeral((d, from) => {
    if (from === me) return;
    if (d?.t === 'bye') others.delete(from);
    else if (d?.t === 'me') {
      if (!others.has(from)) timers.push(setTimeout(announce, 200));
      others.set(from, { sel: typeof d.sel === 'string' ? d.sel : null, free: !!d.free, at: Date.now() });
    } else return;
    renderFaces();
  });
  const beat = setInterval(() => { announce(); renderFaces(); }, HEARTBEAT_MS);
  setFollow(true);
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
      h('div', { class: 'pn-cmd' }, `> cd ${data.path ?? '/srv/campfire'}${b.repo ? '/azerothcore' : ''} && git show ${b.short} --stat`),
      h('div', { class: 'pn-meta' },
        h('span', null, `BUILD ${data.builds.length - i}/${data.builds.length}`),
        h('span', null, `${day(b.date)} ${time(b.date)}`),
        h('span', null, ago(b.date)),
        h('span', null, `by ${b.author}`),
        b.ai ? h('span', { class: 'pn-tag ai', title: 'Written together with Claude, an AI assistant' }, 'AI-ASSISTED') : null,
        b.release ? h('span', { class: 'pn-tag rel', title: 'The friends\' launcher showed this update\'s news' }, `CLIENT UPDATE ${b.release}`) : null,
        b.repo ? h('span', { class: 'pn-tag repo' }, 'SERVER CORE') : null,
        b.hash === data.live ? h('span', { class: 'pn-tag live' }, data.dirty ? `${liveTag()} (+ local changes)` : liveTag()) : null),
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
      clearInterval(beat);
      clearTimeout(announcing);
      clearTimeout(sendTimer);
      document.removeEventListener('keydown', onKey);
      skin.destroy();
      root.remove();
    },
  };
}
