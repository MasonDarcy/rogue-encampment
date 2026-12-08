import { h, avatar, toast } from '../util.js';
import { icon } from '../icons.js';
import { skinPicker } from './termSkins.js';

/**
 * WIKI//TERM: Wikipedia, browsed together on a phosphor terminal.
 *
 * Everyone in the activity reads the same article. Following a link, searching, going back or
 * rolling a random page moves everyone; scrolling is shared too ("follow the group"), unless you
 * switch to free look. The rail on the right shows where everybody is, like cursors in a doc.
 *
 * Articles come through the server (/api/wiki/*) and are sanitised here: only a whitelist of
 * tags and attributes survives, images go through the server's image proxy.
 */

const KEEP_TAGS = new Set(['P', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'DL', 'DT', 'DD', 'A', 'B', 'I', 'EM', 'STRONG', 'SUP', 'SUB', 'SPAN', 'DIV', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'CAPTION', 'BLOCKQUOTE', 'PRE', 'CODE', 'IMG', 'FIGURE', 'FIGCAPTION', 'BR', 'HR', 'SMALL', 'CITE', 'ABBR', 'Q', 'S', 'U', 'SECTION']);
const DROP_SELECTORS = 'script, style, link, meta, iframe, object, embed, noscript, form, input, button, textarea, select, svg, math, .navbox, .navbox-styles, .vertical-navbox, .sistersitebox, .ambox, .mbox-small, .metadata, .noprint, .mw-editsection, .mw-empty-elt, .portalbox, .authority-control, .shortdescription, .mw-references-wrap .mw-cite-backlink';
const KEEP_CLASSES = new Set(['mw-parser-output', 'infobox', 'thumb', 'wikitable', 'reflist', 'references', 'hatnote', 'reference', 'thumbcaption', 'gallery', 'mw-default-size', 'quotebox']);

function sanitize(html, lang) {
  const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
  const root = doc.getElementById('root');
  root.querySelectorAll(DROP_SELECTORS).forEach((el) => el.remove());
  const walk = (el) => {
    for (const child of [...el.children]) {
      if (!KEEP_TAGS.has(child.tagName)) {
        // Unknown wrapper: keep its text and children, drop the element itself.
        if (['MAP', 'AREA', 'SOURCE', 'VIDEO', 'AUDIO', 'PICTURE'].includes(child.tagName)) { child.remove(); continue; }
        walk(child);
        child.replaceWith(...child.childNodes);
        continue;
      }
      const keep = {};
      if (child.tagName === 'A') {
        const href = child.getAttribute('href') ?? '';
        const wiki = /^\/wiki\/([^?#]+)(#.*)?$/.exec(href);
        if (wiki && !decodeURIComponent(wiki[1]).includes(':')) keep['data-wiki'] = decodeURIComponent(wiki[1]).replace(/_/g, ' ');
        else if (href.startsWith('#')) keep['data-anchor'] = href.slice(1);
        else if (/^(https?:)?\/\//.test(href)) { keep.href = href.startsWith('//') ? `https:${href}` : href; keep.target = '_blank'; keep.rel = 'noopener noreferrer'; }
      } else if (child.tagName === 'IMG') {
        let src = child.getAttribute('src') ?? '';
        if (src.startsWith('//')) src = `https:${src}`;
        if (!/^https:\/\/upload\.wikimedia\.org\//.test(src)) { child.remove(); continue; }
        keep.src = `/api/unfurl/img?u=${encodeURIComponent(src)}`;
        keep.alt = child.getAttribute('alt') ?? '';
        keep.loading = 'lazy';
        const w = Number(child.getAttribute('width'));
        if (w) keep.width = String(Math.min(w, 400));
      } else if (['TD', 'TH'].includes(child.tagName)) {
        for (const a of ['colspan', 'rowspan']) if (/^\d+$/.test(child.getAttribute(a) ?? '')) keep[a] = child.getAttribute(a);
      }
      if (child.id && /^[\w-]{1,80}$/.test(child.id)) keep['data-id'] = child.id;
      const classes = [...child.classList].filter((c) => KEEP_CLASSES.has(c));
      if (classes.length) keep.class = classes.join(' ');
      for (const a of [...child.attributes]) child.removeAttribute(a.name);
      for (const [k, v] of Object.entries(keep)) child.setAttribute(k, v);
      walk(child);
    }
  };
  walk(root);
  void lang;
  return root;
}

export function mount(container, ctx) {
  const me = ctx.me.id;
  let S = ctx.snapshot ?? { title: 'Cyberpunk', lang: 'en', pos: { i: 0, f: 0 } };
  let follow = true;
  let loadedTitle = null;
  let blocks = [];
  let destroyed = false;
  const others = new Map(); // userId -> { frac, at }

  const search = h('input', { class: 'wt-search', placeholder: 'search wikipedia…', spellcheck: false, maxLength: 100 });
  const results = h('div', { class: 'wt-results', hidden: true });
  const backBtn = h('button', { class: 'wt-btn', title: 'Back (for everyone)', onclick: () => ctx.send({ t: 'back' }).catch(fail) }, '◂ BACK');
  const followBtn = h('button', { class: 'wt-btn', onclick: () => setFollow(!follow) });
  const path = h('div', { class: 'wt-path' });
  const status = h('div', { class: 'wt-status' });
  const article = h('div', { class: 'wt-article' });
  const scroller = h('div', { class: 'wt-scroll' }, article);
  const rail = h('div', { class: 'wt-rail' });
  const root = h('div', { class: 'wt-root' },
    h('div', { class: 'wt-top' },
      h('div', { class: 'wt-logo' }, 'WIKI', h('span', null, '//'), 'TERM'),
      backBtn,
      h('button', { class: 'wt-btn', title: 'A random article (for everyone)', onclick: random }, '⟲ RANDOM'),
      h('div', { class: 'wt-search-wrap' }, h('span', { class: 'wt-prompt' }, '>'), search, results),
      followBtn,
      h('span', { class: 'wt-skin-slot' })),
    path,
    h('div', { class: 'wt-body' }, scroller, rail),
    status,
    h('div', { class: 'wt-scanlines' }));
  const skin = skinPicker(root, 'wiki', 'green', { btnClass: 'wt-btn' });
  root.querySelector('.wt-skin-slot').replaceWith(skin);
  container.appendChild(root);

  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';
  function fail(e) { toast(e?.message ?? String(e), 'error'); }

  // ---------------- loading articles ----------------
  async function load(title) {
    loadedTitle = title;
    blocks = [];
    article.innerHTML = '';
    const boot = h('pre', { class: 'wt-boot' });
    article.appendChild(boot);
    const lines = [`> ESTABLISHING UPLINK :: ${S.lang}.wikipedia.org`, `> REQUEST /wiki/${title.replace(/ /g, '_')}`, '> DECRYPTING…'];
    let li = 0;
    const tick = setInterval(() => { if (li < lines.length) boot.textContent += `${lines[li++]}\n`; }, 140);
    try {
      const res = await fetch(`/api/wiki/page?title=${encodeURIComponent(title)}&lang=${S.lang}`);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Article unavailable');
      if (destroyed || loadedTitle !== title) return;
      clearInterval(tick);
      const body = sanitize(d.html, S.lang);
      article.innerHTML = '';
      const heading = h('h1', { class: 'wt-title' }, '');
      article.append(heading, h('div', { class: 'wt-sub' }, `FROM WIKIPEDIA, THE FREE ENCYCLOPEDIA · ${S.lang.toUpperCase()}`), body);
      typeOut(heading, d.title);
      restyle(body);
      const out = body.querySelector('.mw-parser-output') ?? body;
      blocks = [...out.children].filter((el) => el.offsetHeight > 0 || el.tagName !== 'DIV');
      blocks.forEach((el, i) => { el.dataset.i = i; });
      path.textContent = `> /wiki/${d.title.replace(/ /g, '_')}`;
      for (const img of article.querySelectorAll('img')) img.addEventListener('load', () => { if (follow) applyPos(S.pos, false); }, { once: true });
      applyPos(S.pos, false);
      renderStatus();
    } catch (e) {
      clearInterval(tick);
      boot.textContent += `> ERROR: ${e.message}\n> TRY ANOTHER ARTICLE.`;
    }
  }

  function typeOut(el, text) {
    let n = 0;
    const cur = h('span', { class: 'wt-cursor' }, '█');
    el.append(cur);
    const t = setInterval(() => {
      n += Math.max(1, Math.round(text.length / 25));
      el.firstChild?.nodeType === 3 ? (el.firstChild.textContent = text.slice(0, n)) : el.prepend(document.createTextNode(text.slice(0, n)));
      if (n >= text.length) clearInterval(t);
    }, 30);
  }

  /** The phosphor reinterpretation: section headings as ##, the infobox as a data panel. */
  function restyle(body) {
    for (const hd of body.querySelectorAll('h2, h3, h4')) {
      const lvl = Number(hd.tagName[1]);
      hd.textContent = `${'#'.repeat(lvl)} ${hd.textContent.trim().toUpperCase().replace(/\s+/g, '_')}`;
    }
    for (const box of body.querySelectorAll('.infobox')) box.prepend(h('caption', { class: 'wt-panel-cap' }, '[ DATA PANEL ]'));
    for (const ref of body.querySelectorAll('.reflist, .references')) ref.classList.add('wt-dim');
  }

  // ---------------- shared scrolling ----------------
  // pos = block i, fraction f down it: the same place on any screen.
  function currentPos() {
    const top = scroller.scrollTop;
    for (const el of blocks) {
      const y = el.offsetTop - article.offsetTop;
      if (y + el.offsetHeight > top) return { i: Number(el.dataset.i), f: Math.max(0, Math.min(1, (top - y) / Math.max(1, el.offsetHeight))) };
    }
    return { i: Math.max(0, blocks.length - 1), f: 1 };
  }
  function targetTop(pos) {
    const el = blocks[pos?.i ?? 0];
    if (!el) return 0;
    return el.offsetTop - article.offsetTop + (pos.f ?? 0) * el.offsetHeight;
  }
  let animating = 0;
  function applyPos(pos, smooth = true) {
    const to = targetTop(pos);
    cancelAnimationFrame(animating);
    if (!smooth || Math.abs(to - scroller.scrollTop) > scroller.clientHeight * 3) { quiet(() => { scroller.scrollTop = to; }); return; }
    const from = scroller.scrollTop, t0 = performance.now(), dur = 220;
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / dur);
      quiet(() => { scroller.scrollTop = from + (to - from) * (1 - (1 - k) ** 3); });
      if (k < 1) animating = requestAnimationFrame(step);
    };
    animating = requestAnimationFrame(step);
  }
  let quietUntil = 0;
  const quiet = (fn) => { quietUntil = performance.now() + 80; fn(); };

  let sendTimer = null, lastSent = 0;
  scroller.addEventListener('scroll', () => {
    sendMyPos();
    if (performance.now() < quietUntil || !follow || !blocks.length) return;
    // You scrolled: lead the group (throttled).
    const send = () => { lastSent = performance.now(); sendTimer = null; const pos = currentPos(); S.pos = pos; ctx.send({ t: 'scroll', pos }).catch(() => {}); };
    if (performance.now() - lastSent > 120) send();
    else if (!sendTimer) sendTimer = setTimeout(send, 120);
  });

  function setFollow(on) {
    follow = on;
    followBtn.textContent = follow ? '◉ FOLLOWING GROUP' : '○ FREE LOOK';
    followBtn.classList.toggle('off', !follow);
    followBtn.title = follow ? 'Scrolling is shared. Click to read on your own.' : 'You\'re reading on your own. Click to rejoin the group.';
    if (follow) applyPos(S.pos);
  }
  setFollow(true);

  // Everyone's position, for the rail.
  let lastFrac = -1;
  function sendMyPos() {
    const frac = scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    if (Math.abs(frac - lastFrac) < 0.004) return;
    lastFrac = frac;
    ctx.ephemeral({ t: 'pos', frac, free: !follow });
    renderRail();
  }
  ctx.onEphemeral((data, from) => {
    if (data?.t === 'pos') { others.set(from, { frac: Math.max(0, Math.min(1, Number(data.frac) || 0)), free: !!data.free, at: Date.now() }); renderRail(); }
    if (data?.t === 'bye') { others.delete(from); renderRail(); }
  });
  function renderRail() {
    rail.innerHTML = '';
    const mine = scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const mark = (uid, frac, you, free) => {
      const u = ctx.user(uid);
      rail.appendChild(h('div', { class: `wt-mark ${you ? 'you' : ''} ${free ? 'free' : ''}`, style: { top: `calc(${(frac * 100).toFixed(2)}% - 11px)`, '--c': u?.color ?? '#33ff66' }, title: `${you ? 'You' : name(uid)}${free ? ' (free look)' : ''}` },
        avatar(u, 22)));
    };
    for (const [uid, o] of others) if (Date.now() - o.at < 60000) mark(uid, o.frac, false, o.free);
    mark(me, mine, true, !follow);
  }
  const railTimer = setInterval(renderRail, 5000);

  // ---------------- links, search, random ----------------
  article.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.dataset.wiki) { e.preventDefault(); ctx.send({ t: 'go', title: a.dataset.wiki }).catch(fail); return; }
    if (a.dataset.anchor) {
      e.preventDefault();
      const target = article.querySelector(`[data-id="${CSS.escape(a.dataset.anchor)}"]`);
      if (target) scroller.scrollTop = target.offsetTop - article.offsetTop - 40;
    }
  });

  let searchTimer = null, lastResults = [];
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const q = search.value.trim();
    if (!q) { results.hidden = true; return; }
    searchTimer = setTimeout(async () => {
      try {
        const d = await (await fetch(`/api/wiki/search?q=${encodeURIComponent(q)}&lang=${S.lang}`)).json();
        lastResults = d.results ?? [];
        results.innerHTML = '';
        for (const r of lastResults) results.appendChild(h('button', { class: 'wt-result', onmousedown: (e) => { e.preventDefault(); go(r.title); } }, h('span', null, r.title), r.description ? h('small', null, r.description) : null));
        if (!lastResults.length) results.appendChild(h('div', { class: 'wt-result none' }, 'NO MATCHES'));
        results.hidden = false;
      } catch { results.hidden = true; }
    }, 220);
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const q = search.value.trim(); if (q) go(lastResults[0]?.title ?? q); }
    if (e.key === 'Escape') { results.hidden = true; search.blur(); }
  });
  search.addEventListener('blur', () => setTimeout(() => { results.hidden = true; }, 150));
  function go(title) {
    search.value = '';
    results.hidden = true;
    ctx.send({ t: 'go', title }).catch(fail);
  }
  async function random() {
    try {
      const d = await (await fetch(`/api/wiki/random?lang=${S.lang}`)).json();
      if (d.title) ctx.send({ t: 'go', title: d.title }).catch(fail);
    } catch (e) { fail(e); }
  }

  // ---------------- state from the server ----------------
  function renderStatus() {
    status.textContent = `${S.by ? `LAST JUMP :: @${name(S.by).toUpperCase()}` : 'READY'}  ·  ${blocks.length} BLOCKS  ·  ${follow ? 'SCROLL LINKED' : 'FREE LOOK'}  ·  LINK STABLE`;
    backBtn.disabled = !S.canBack;
  }
  function apply(st) {
    const changed = st.title !== loadedTitle;
    S = st;
    if (changed) load(S.title);
    else if (follow) applyPos(S.pos);
    renderStatus();
  }
  ctx.onOp((op) => {
    if (op.t === 'state') apply(op);
    else if (op.t === 'scroll') { S.pos = op.pos; S.by = op.by; if (follow) applyPos(op.pos); renderStatus(); }
  });
  apply(S);

  return {
    destroy() {
      destroyed = true;
      skin.destroy();
      clearInterval(railTimer);
      clearTimeout(sendTimer);
      cancelAnimationFrame(animating);
      root.remove();
    },
  };
}
