import { h, avatar, toast } from '../util.js';
import { skinPicker, skinColours } from './termSkins.js';

/**
 * STEAM//NET: Steam telemetry on a cyberpunk phosphor console, explored together.
 *
 * Views (shared: whoever jumps moves everyone, BACK walks the shared history):
 *   grid    most-played charts with live player counts + the store's feeds
 *   app     a game's dossier: live signal, store data, achievement rarity, DLC, news, screenshots
 *   search  store search results
 * The pin board on the right is shared too. Hovering a row shows your colour on everyone
 * else's screen (ephemeral "pings"), so you can point at things.
 *
 * Data comes from the server's Steam proxy (/api/steam/*); images through /api/unfurl/img.
 */

const fmt = (n) => (n == null ? '——' : Number(n).toLocaleString('en-US'));
const compact = (n) => (n == null ? '——' : n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1)}K` : String(n));
const money = (cents, cur = 'USD') => (cents == null ? '——' : new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD' }).format(cents / 100));
const hex = (n, w = 8) => Number(n).toString(16).toUpperCase().padStart(w, '0');
const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 3600 ? `${Math.max(1, Math.round(s / 60))}M AGO` : s < 86400 ? `${Math.round(s / 3600)}H AGO` : `${Math.round(s / 86400)}D AGO`; };
const prettyAch = (n) => n.replace(/^(ach(ievement)?|ACH(IEVEMENT)?)_?/i, '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/[_-]+/g, ' ').trim().toUpperCase() || n;
const rarity = (p) => (p < 2 ? ['MYTHIC', 'hot'] : p < 10 ? ['RARE', 'warn'] : p < 40 ? ['UNCOMMON', ''] : ['COMMON', 'dim']);

async function getJSON(url) {
  const res = await fetch(url);
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error || `HTTP ${res.status}`);
  return d;
}

/** Glowing sparkline. pts: [[t, n]]. Returns the drawing's geometry for hover lookups. */
function drawSignal(canvas, pts, { fill = true, grid = false, hover = null } = {}) {
  const C = skinColours(canvas.closest('.sn-root') ?? document.body);
  const color = C.p || '#3ef2ff', rgb = C.prgb || '62,242,255';
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || canvas.width, H = canvas.clientHeight || canvas.height;
  if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  if (grid) {
    g.strokeStyle = `rgba(${rgb},.08)`;
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
  }
  if (!pts?.length) {
    g.fillStyle = `rgba(${rgb},.35)`;
    g.font = '10px monospace';
    g.fillText(grid ? 'AWAITING SAMPLES…' : '···', 4, H / 2 + 3);
    return null;
  }
  if (grid && pts.length < 3) {
    g.fillStyle = `rgba(${rgb},.45)`;
    g.font = '11px monospace';
    g.fillText('ACQUIRING SIGNAL · A SAMPLE A MINUTE WHILE THIS IS OPEN', 12, 20);
  }
  const ns = pts.map((p) => p[1]);
  let lo = Math.min(...ns), hi = Math.max(...ns);
  if (hi - lo < hi * 0.02) { lo -= hi * 0.02 + 1; hi += hi * 0.02 + 1; }
  const pad = grid ? 10 : 2;
  const t0 = pts[0][0], t1 = pts.at(-1)[0];
  const X = (t) => (pts.length < 2 ? W - pad : pad + ((t - t0) / Math.max(1, t1 - t0)) * (W - pad * 2));
  const Y = (n) => H - pad - ((n - lo) / Math.max(1, hi - lo)) * (H - pad * 2);
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))));
  if (pts.length === 1) g.lineTo(X(t0) - 6, Y(pts[0][1]));
  g.strokeStyle = color;
  g.lineWidth = grid ? 2 : 1.4;
  g.shadowColor = color;
  g.shadowBlur = grid ? 10 : 5;
  g.stroke();
  g.shadowBlur = 0;
  if (fill && pts.length > 1) {
    g.lineTo(X(t1), H);
    g.lineTo(X(t0), H);
    g.closePath();
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, `rgba(${rgb},.25)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr;
    g.fill();
  }
  const last = pts.at(-1);
  g.fillStyle = C.pb || '#c8fbff';
  g.beginPath(); g.arc(X(last[0]), Y(last[1]), grid ? 3 : 2, 0, Math.PI * 2); g.fill();
  if (hover != null) {
    const p = pts[hover];
    g.strokeStyle = `rgba(${C.hrgb || '255,61,220'},.7)`;
    g.setLineDash([3, 3]);
    g.beginPath(); g.moveTo(X(p[0]), 0); g.lineTo(X(p[0]), H); g.stroke();
    g.setLineDash([]);
    g.fillStyle = C.hot || '#ff3ddc';
    g.beginPath(); g.arc(X(p[0]), Y(p[1]), 4, 0, Math.PI * 2); g.fill();
  }
  return { X, lo, hi, W };
}

export function mount(container, ctx) {
  const me = ctx.me.id;
  let S = ctx.snapshot ?? { view: { k: 'grid' }, pins: [], canBack: false };
  let shownKey = null;
  let destroyed = false;
  let viewTimers = [];
  let charts = null; // last charts payload (also feeds the ticker)
  let feedTab = 'top';
  const pinCache = new Map(); // id -> { name, now, pts }

  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';
  const fail = (e) => toast(e?.message ?? String(e), 'error');
  const go = (view) => ctx.send({ t: 'go', view }).catch(fail);
  const openApp = (id) => go({ k: 'app', id });

  // ---------------- frame ----------------
  const search = h('input', { class: 'sn-search', placeholder: 'query the store…', spellcheck: false, maxLength: 80 });
  const backBtn = h('button', { class: 'sn-btn', title: 'Back (for everyone)', onclick: () => ctx.send({ t: 'back' }).catch(fail) }, '◂ BACK');
  const clock = h('span', { class: 'sn-clock' });
  const path = h('div', { class: 'sn-path' });
  const main = h('div', { class: 'sn-main' });
  const board = h('div', { class: 'sn-board-list' });
  const ticker = h('div', { class: 'sn-ticker-track' });
  const status = h('div', { class: 'sn-status-l' });
  const root = h('div', { class: 'sn-root' },
    h('div', { class: 'sn-top' },
      h('div', { class: 'sn-logo', 'data-text': 'STEAM//NET' }, 'STEAM', h('span', null, '//'), 'NET'),
      backBtn,
      h('button', { class: 'sn-btn', title: 'The charts (for everyone)', onclick: () => go({ k: 'grid' }) }, '⌂ GRID'),
      h('form', { class: 'sn-search-wrap', onsubmit: (e) => { e.preventDefault(); const q = search.value.trim(); if (q) { search.value = ''; search.blur(); go({ k: 'search', q }); } } },
        h('span', { class: 'sn-prompt' }, 'QRY>'), search),
      h('span', { class: 'sn-skin-slot' }),
      clock),
    path,
    h('div', { class: 'sn-body' },
      h('div', { class: 'sn-scroll' }, main),
      h('aside', { class: 'sn-board' },
        h('div', { class: 'sn-h' }, '▚ SIGNAL BOARD'),
        board,
        h('div', { class: 'sn-hint' }, 'PIN GAMES FROM THEIR DOSSIER. SHARED WITH EVERYONE HERE. SAMPLED EVERY 3 MIN.'))),
    h('div', { class: 'sn-status' }, status, h('div', { class: 'sn-ticker' }, ticker)),
    h('div', { class: 'sn-scanlines' }),
    h('div', { class: 'sn-noise' }));
  // Canvases drawn in the skin's colours, redrawn when it changes.
  const repaints = new Set();
  const skin = skinPicker(root, 'steam', 'cyan', { btnClass: 'sn-btn', onChange: () => { for (const fn of repaints) fn(); renderBoard(); } });
  root.querySelector('.sn-skin-slot').replaceWith(skin);
  container.appendChild(root);

  const tickClock = () => { const d = new Date(); clock.textContent = `${d.toISOString().slice(11, 19)}Z · ${hex(Math.floor(d / 1000))}`; };
  tickClock();
  const clockTimer = setInterval(tickClock, 1000);

  function boot(lines) {
    main.innerHTML = '';
    const pre = h('pre', { class: 'sn-boot' });
    main.appendChild(pre);
    let i = 0;
    const t = setInterval(() => { if (i < lines.length) pre.textContent += `${lines[i++]}\n`; else clearInterval(t); }, 90);
    viewTimers.push(() => clearInterval(t));
    return { error(msg) { clearInterval(t); pre.textContent += `> ██ LINK FAILURE: ${msg}\n> RETRY OR JACK OUT.`; } };
  }
  function clearView() { for (const stop of viewTimers) stop(); viewTimers = []; repaints.clear(); }
  function every(ms, fn) { const t = setInterval(fn, ms); viewTimers.push(() => clearInterval(t)); }

  function typeOut(el, text) {
    el.textContent = '';
    const glyphs = '#$%&@*+=?/<>01';
    let n = 0;
    const t = setInterval(() => {
      n += Math.max(1, Math.round(text.length / 20));
      const tail = n < text.length ? Array.from({ length: Math.min(4, text.length - n) }, () => glyphs[Math.floor(Math.random() * glyphs.length)]).join('') : '';
      el.textContent = text.slice(0, n) + tail;
      if (n >= text.length) { clearInterval(t); el.textContent = text; }
    }, 35);
    viewTimers.push(() => clearInterval(t));
  }

  const panel = (title, ...kids) => h('section', { class: 'sn-panel' }, h('div', { class: 'sn-h' }, title), ...kids);

  // ---------------- GRID: charts + feeds ----------------
  async function showGrid() {
    path.textContent = '> net://steam/charts/most-played';
    const b = boot(['> HANDSHAKE api.steampowered.com ……… OK', '> PULL ISteamChartsService/GetMostPlayedGames', '> RESOLVING APP IDS → NAMES', '> SAMPLING CONCURRENT USERS ×30']);
    let ch, feeds;
    try {
      [ch, feeds] = await Promise.all([getJSON('/api/steam/charts'), getJSON('/api/steam/featured').catch(() => null)]);
    } catch (e) { b.error(e.message); return; }
    if (destroyed || shownKey !== 'grid') return;
    charts = ch;
    renderTicker();
    main.innerHTML = '';
    const total = ch.rows.reduce((s, r) => s + (r.now ?? 0), 0);
    const max = Math.max(1, ...ch.rows.map((r) => r.now ?? 0));
    const table = h('div', { class: 'sn-chart' },
      h('div', { class: 'sn-row sn-row-h' }, h('span', null, 'RK'), h('span', null, 'Δ7D'), h('span', null, 'TITLE'), h('span', null, 'SIGNAL'), h('span', { class: 'r' }, 'LIVE'), h('span', { class: 'r' }, 'PEAK 24H')));
    for (const r of ch.rows) {
      const d = r.last ? r.last - r.rank : null;
      const delta = d == null ? h('span', { class: 'hot' }, 'NEW') : d > 0 ? h('span', { class: 'up' }, `▲${d}`) : d < 0 ? h('span', { class: 'down' }, `▼${-d}`) : h('span', { class: 'dim' }, '═');
      const spark = h('canvas', { class: 'sn-spark' });
      const row = h('button', { class: 'sn-row', 'data-hk': `app:${r.id}`, onclick: () => openApp(r.id) },
        h('span', { class: 'rk' }, String(r.rank).padStart(2, '0')),
        delta,
        h('span', { class: 'nm' }, r.name ?? `APP_${r.id}`, h('small', null, ` #${hex(r.id, 6)}`)),
        spark,
        h('span', { class: 'r live' }, h('i', { class: 'bar', style: { width: `${((r.now ?? 0) / max) * 100}%` } }), fmt(r.now)),
        h('span', { class: 'r dim' }, fmt(r.peak)));
      table.appendChild(row);
      const draw = () => drawSignal(spark, r.pts, { fill: false });
      repaints.add(draw);
      requestAnimationFrame(draw);
    }
    const feedBox = h('div', { class: 'sn-feed' });
    const tabs = h('div', { class: 'sn-tabs' });
    const FEEDS = [['top', 'TOP SELLERS'], ['fresh', 'NEW'], ['specials', 'SPECIALS'], ['soon', 'INCOMING']];
    const renderFeed = () => {
      tabs.innerHTML = '';
      for (const [k, label] of FEEDS) tabs.appendChild(h('button', { class: `sn-tab ${k === feedTab ? 'on' : ''}`, onclick: () => { feedTab = k; renderFeed(); } }, label));
      feedBox.innerHTML = '';
      const items = feeds?.[feedTab] ?? [];
      if (!items.length) feedBox.appendChild(h('div', { class: 'dim' }, feeds ? '> FEED EMPTY' : '> FEED OFFLINE'));
      for (const x of items) {
        feedBox.appendChild(h('button', { class: 'sn-card', 'data-hk': `app:${x.id}`, onclick: () => openApp(x.id) },
          x.img ? h('img', { src: x.img, alt: '', loading: 'lazy' }) : h('div', { class: 'sn-noimg' }, '▒▒▒'),
          h('div', { class: 'sn-card-n' }, x.name),
          h('div', { class: 'sn-card-p' },
            x.discount ? h('span', { class: 'hot' }, `-${x.discount}% `) : null,
            x.discount ? h('s', { class: 'dim' }, money(x.orig, x.currency)) : null,
            ' ', x.price ? money(x.price, x.currency) : h('span', { class: 'dim' }, 'TBA'))));
      }
    };
    renderFeed();
    main.append(
      h('div', { class: 'sn-stats' },
        stat('TRACKED NODES', ch.rows.length),
        stat('CONCURRENT ∑ TOP 30', fmt(total)),
        stat('#1 SIGNAL', compact(ch.rows[0]?.now)),
        stat('ROLLUP', ch.at ? new Date(ch.at).toISOString().slice(0, 10) : '——')),
      h('div', { class: 'sn-cols' },
        panel('▚ MOST PLAYED // LIVE UPLINK', table),
        panel('▚ MARKET FEEDS', tabs, feedBox)));
    refreshPings();
    every(3 * 60_000, () => { if (shownKey === 'grid') { clearView(); showGrid(); } });
  }
  const stat = (k, v) => h('div', { class: 'sn-stat' }, h('small', null, k), h('b', null, String(v)));

  // ---------------- APP: the dossier ----------------
  async function showApp(id) {
    path.textContent = `> net://steam/app/${id}`;
    const b = boot([`> TARGET LOCK :: APP ${id} [0x${hex(id)}]`, '> PULL store/appdetails', '> PULL ISteamUserStats :: concurrent + achievement rarity', '> PULL ISteamNews', '> COMPILING DOSSIER…']);
    let d;
    try { d = await getJSON(`/api/steam/app?id=${id}`); } catch (e) { b.error(e.message); return; }
    if (destroyed || shownKey !== `app:${id}`) return;
    main.innerHTML = '';
    path.textContent = `> net://steam/app/${id}/${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    renderStatus();

    const title = h('h1', { class: 'sn-title', 'data-text': d.name });
    const pinned = S.pins.includes(id);
    const hero = h('div', { class: 'sn-hero' },
      d.header ? h('div', { class: 'sn-img' }, h('img', { src: d.header, alt: '' })) : null,
      h('div', { class: 'sn-hero-txt' },
        h('div', { class: 'sn-type' }, `[${(d.type ?? 'app').toUpperCase()}] · ID ${id} · 0x${hex(id)}`),
        title,
        h('p', { class: 'sn-blurb' }, d.blurb),
        h('div', { class: 'sn-actions' },
          h('button', { class: `sn-btn sn-pinbtn ${pinned ? 'on' : ''}`, onclick: () => ctx.send({ t: S.pins.includes(id) ? 'unpin' : 'pin', id }).catch(fail) }, pinned ? '★ PINNED' : '☆ PIN TO BOARD'),
          h('a', { class: 'sn-btn', href: `https://store.steampowered.com/app/${id}`, target: '_blank', rel: 'noopener noreferrer' }, 'STORE ↗'),
          d.site ? h('a', { class: 'sn-btn', href: d.site, target: '_blank', rel: 'noopener noreferrer' }, 'SITE ↗') : null,
          d.base ? h('button', { class: 'sn-btn', 'data-hk': `app:${d.base.id}`, onclick: () => openApp(d.base.id) }, `◂ BASE GAME: ${d.base.name ?? d.base.id}`) : null)));
    typeOut(title, d.name);

    // live signal
    const bigNum = h('div', { class: 'sn-big' }, '——');
    const sig = h('canvas', { class: 'sn-sig' });
    const sigTip = h('div', { class: 'sn-sig-tip', hidden: true });
    const sigMeta = h('div', { class: 'sn-sig-meta dim' });
    let pts = d.signal?.pts ?? [];
    let geo = null;
    const paint = (hov = null) => { geo = drawSignal(sig, pts, { grid: true, hover: hov }); };
    repaints.add(() => paint());
    const setNum = (n) => {
      if (n == null) { bigNum.textContent = 'NO SIGNAL'; return; }
      const from = Number(bigNum.dataset.v ?? 0), t0 = performance.now();
      bigNum.dataset.v = n;
      const step = () => { const k = Math.min(1, (performance.now() - t0) / 700); bigNum.textContent = fmt(Math.round(from + (n - from) * (1 - (1 - k) ** 3))); if (k < 1 && !destroyed) requestAnimationFrame(step); };
      step();
    };
    const metaText = () => {
      if (pts.length < 2) return 'SAMPLING STARTED · A POINT EVERY 3 MIN WHILE SOMEONE WATCHES';
      const ns = pts.map((p) => p[1]);
      const first = ns[0], last = ns.at(-1), dd = last - first;
      return `${pts.length} SAMPLES / ${ago(pts[0][0]).replace(' AGO', '')} · MIN ${fmt(Math.min(...ns))} · MAX ${fmt(Math.max(...ns))} · Δ ${dd >= 0 ? '+' : ''}${fmt(dd)} (${first ? ((dd / first) * 100).toFixed(1) : 0}%)`;
    };
    sig.addEventListener('mousemove', (e) => {
      if (!geo || !pts.length) return;
      const x = e.offsetX;
      let best = 0;
      pts.forEach((p, i) => { if (Math.abs(geo.X(p[0]) - x) < Math.abs(geo.X(pts[best][0]) - x)) best = i; });
      paint(best);
      sigTip.hidden = false;
      sigTip.textContent = `${fmt(pts[best][1])} · ${new Date(pts[best][0]).toLocaleTimeString()}`;
      sigTip.style.left = `${Math.min(geo.X(pts[best][0]), geo.W - 150)}px`;
    });
    sig.addEventListener('mouseleave', () => { sigTip.hidden = true; paint(); });
    const signalPanel = panel('▚ LIVE SIGNAL // CONCURRENT USERS',
      h('div', { class: 'sn-sig-top' }, bigNum, h('span', { class: 'sn-blink' }, '● LIVE')),
      h('div', { class: 'sn-sig-wrap' }, sig, sigTip),
      sigMeta);
    setNum(d.signal?.now ?? null);
    sigMeta.textContent = metaText();
    every(60_000, async () => {
      try {
        const s = await getJSON(`/api/steam/players?id=${id}`);
        if (shownKey !== `app:${id}`) return;
        pts = s.pts; setNum(s.now); paint(); sigMeta.textContent = metaText();
      } catch { /* keep the last */ }
    });

    // store data
    const price = d.free ? 'FREE' : d.price ? (d.price.discount ? `${money(d.price.final, d.price.currency)}  (-${d.price.discount}% FROM ${money(d.price.initial, d.price.currency)})` : money(d.price.final, d.price.currency)) : '——';
    const plat = ['windows', 'mac', 'linux'].filter((p) => d.platforms[p]).map((p) => p.toUpperCase()).join(' / ') || '——';
    const kv = (k, v, cls = '') => h('div', { class: 'sn-kv' }, h('small', null, k), h('span', { class: cls }, v));
    const dataPanel = panel('▚ STORE DATA',
      h('div', { class: 'sn-kvs' },
        kv('DEVELOPER', d.devs.join(', ') || '——'),
        kv('PUBLISHER', d.pubs.join(', ') || '——'),
        kv('RELEASE', d.release?.coming_soon ? `INCOMING · ${d.release.date || 'TBA'}` : d.release?.date || '——'),
        kv('PRICE', price, d.price?.discount ? 'hot' : ''),
        kv('METACRITIC', d.meta ?? '——', d.meta >= 85 ? 'up' : d.meta && d.meta < 60 ? 'down' : ''),
        kv('RECOMMENDATIONS', fmt(d.recs)),
        kv('PLATFORMS', plat),
        kv('CONTROLLER', (d.controller ?? 'none').toUpperCase()),
        kv('ACHIEVEMENTS', d.achTotal || '——'),
        kv('DLC', d.dlcTotal || '——'),
        d.age ? kv('AGE GATE', `${d.age}+`, 'warn') : null),
      d.genres.length || d.cats.length ? h('div', { class: 'sn-tags' }, ...d.genres.map((g) => h('span', { class: 'sn-tag g' }, g)), ...d.cats.map((c) => h('span', { class: 'sn-tag' }, c))) : null,
      d.langs.length ? h('div', { class: 'sn-langs dim' }, `LANG: ${d.langs.join(' · ')}`) : null);

    // achievements
    let achPanel = null;
    if (d.ach.length) {
      let showAll = false, sortRare = true;
      const list = h('div', { class: 'sn-ach' });
      const ctl = h('div', { class: 'sn-tabs' });
      const renderAch = () => {
        ctl.innerHTML = '';
        ctl.append(
          h('button', { class: `sn-tab ${sortRare ? 'on' : ''}`, onclick: () => { sortRare = true; renderAch(); } }, 'RAREST'),
          h('button', { class: `sn-tab ${!sortRare ? 'on' : ''}`, onclick: () => { sortRare = false; renderAch(); } }, 'COMMONEST'),
          h('button', { class: 'sn-tab', onclick: () => { showAll = !showAll; renderAch(); } }, showAll ? `COLLAPSE` : `ALL ${d.ach.length}`));
        list.innerHTML = '';
        const sorted = [...d.ach].sort((a, b) => (sortRare ? a.pct - b.pct : b.pct - a.pct));
        for (const a of showAll ? sorted : sorted.slice(0, 10)) {
          const [label, cls] = rarity(a.pct);
          list.appendChild(h('div', { class: 'sn-ach-row', 'data-hk': `ach:${a.name}`, title: a.name },
            h('span', { class: 'nm' }, prettyAch(a.name)),
            h('span', { class: `rar ${cls}` }, label),
            h('span', { class: 'meter' }, h('i', { class: cls, style: { width: `${Math.max(0.5, a.pct)}%` } })),
            h('span', { class: 'r' }, `${a.pct.toFixed(1)}%`)));
        }
      };
      renderAch();
      const avg = d.ach.reduce((s, a) => s + a.pct, 0) / d.ach.length;
      achPanel = panel(`▚ ACHIEVEMENT RARITY // ${d.ach.length} NODES · AVG ${avg.toFixed(1)}%`, ctl, list);
    }

    // DLC
    let dlcPanel = null;
    if (d.dlc.length) {
      const list = h('div', { class: 'sn-dlc' });
      const fill = (nm) => {
        list.innerHTML = '';
        for (const x of d.dlc) list.appendChild(h('button', { class: 'sn-link', 'data-hk': `app:${x.id}`, onclick: () => openApp(x.id) }, `› ${nm[x.id] ?? x.name ?? `APP ${x.id}`}`));
        if (d.dlcTotal > d.dlc.length) list.appendChild(h('div', { class: 'dim' }, `  …+${d.dlcTotal - d.dlc.length} MORE`));
      };
      fill({});
      dlcPanel = panel(`▚ DLC // ${d.dlcTotal}`, list);
      if (d.dlc.some((x) => !x.name)) {
        getJSON(`/api/steam/names?ids=${d.dlc.slice(0, 20).map((x) => x.id).join(',')}`).then((r) => { if (shownKey === `app:${id}`) fill(r.names); }).catch(() => {});
      }
    }

    // news
    let newsPanel = null;
    if (d.news.length) {
      const list = h('div', { class: 'sn-news' });
      for (const n of d.news) {
        const body = h('div', { class: 'sn-news-body', hidden: true }, n.text, n.url ? h('div', null, h('a', { href: n.url, target: '_blank', rel: 'noopener noreferrer' }, 'OPEN TRANSMISSION ↗')) : null);
        list.appendChild(h('div', { class: 'sn-news-item' },
          h('button', { class: 'sn-news-h', 'data-hk': `news:${n.gid}`, onclick: () => { body.hidden = !body.hidden; } },
            h('span', { class: 'dim' }, `${new Date(n.date).toISOString().slice(0, 10)} `), n.title, h('small', { class: 'dim' }, `  // ${n.feed ?? ''}`)),
          body));
      }
      newsPanel = panel('▚ TRANSMISSIONS', list);
    }

    // screenshots
    let shotPanel = null;
    if (d.shots.length) {
      shotPanel = panel('▚ VISUAL INTERCEPTS', h('div', { class: 'sn-shots' },
        ...d.shots.map((s) => h('button', { class: 'sn-shot', onclick: () => lightbox(s.full ?? s.thumb) }, h('img', { src: s.thumb, alt: '', loading: 'lazy' })))));
    }

    main.append(hero, h('div', { class: 'sn-cols' },
      h('div', { class: 'sn-col' }, signalPanel, dataPanel, dlcPanel),
      h('div', { class: 'sn-col' }, achPanel, newsPanel, shotPanel)));
    requestAnimationFrame(() => paint());
    refreshPings();
  }

  function lightbox(src) {
    const box = h('div', { class: 'sn-lightbox', onclick: () => box.remove() }, h('img', { src, alt: '' }), h('div', { class: 'sn-hint' }, 'CLICK TO CLOSE'));
    root.appendChild(box);
  }

  // ---------------- SEARCH ----------------
  async function showSearch(q) {
    path.textContent = `> net://steam/search?q=${encodeURIComponent(q)}`;
    const b = boot([`> QUERY "${q}" → store/storesearch`]);
    let d;
    try { d = await getJSON(`/api/steam/search?q=${encodeURIComponent(q)}`); } catch (e) { b.error(e.message); return; }
    if (destroyed || shownKey !== `search:${q}`) return;
    main.innerHTML = '';
    const list = h('div', { class: 'sn-results' });
    for (const r of d.results) {
      list.appendChild(h('button', { class: 'sn-result', 'data-hk': `app:${r.id}`, onclick: () => openApp(r.id) },
        r.img ? h('img', { src: r.img, alt: '' }) : h('div', { class: 'sn-noimg' }, '▒▒'),
        h('div', null,
          h('div', { class: 'nm' }, r.name),
          h('div', { class: 'dim' }, `[${(r.type ?? 'app').toUpperCase()}] ID ${r.id} · ${['windows', 'mac', 'linux'].filter((p) => r.platforms[p]).join('/').toUpperCase() || '—'}${r.meta ? ` · META ${r.meta}` : ''}`)),
        h('div', { class: 'r' }, r.price ? money(r.price.final, r.price.currency) : 'FREE/—')));
    }
    if (!d.results.length) list.appendChild(h('div', { class: 'dim' }, '> NO MATCHES ON THE NET.'));
    main.append(panel(`▚ QUERY RESULTS // "${q.toUpperCase()}" · ${d.results.length} HITS`, list));
    refreshPings();
  }

  // ---------------- pin board ----------------
  async function refreshBoard() {
    const ids = S.pins;
    const missing = ids.filter((id) => !pinCache.get(id)?.name);
    if (missing.length) {
      try { const r = await getJSON(`/api/steam/names?ids=${missing.join(',')}`); for (const id of missing) pinCache.set(id, { ...pinCache.get(id), name: r.names[id] }); } catch { /* later */ }
    }
    await Promise.all(ids.map(async (id) => {
      try { const s = await getJSON(`/api/steam/players?id=${id}`); pinCache.set(id, { ...pinCache.get(id), now: s.now, pts: s.pts }); } catch { /* keep */ }
    }));
    renderBoard();
  }
  function renderBoard() {
    board.innerHTML = '';
    if (!S.pins.length) board.appendChild(h('div', { class: 'dim sn-empty' }, '> NO PINS'));
    for (const id of S.pins) {
      const c = pinCache.get(id) ?? {};
      const spark = h('canvas', { class: 'sn-spark' });
      board.appendChild(h('div', { class: 'sn-pin', 'data-hk': `app:${id}` },
        h('button', { class: 'sn-pin-main', onclick: () => openApp(id) },
          h('div', { class: 'nm' }, c.name ?? `APP ${id}`),
          h('div', { class: 'sn-pin-n' }, fmt(c.now)),
          spark),
        h('button', { class: 'sn-x', title: 'Unpin (for everyone)', onclick: () => ctx.send({ t: 'unpin', id }).catch(fail) }, '✕')));
      requestAnimationFrame(() => drawSignal(spark, (c.pts ?? []).slice(-80), { fill: false }));
    }
  }
  const boardTimer = setInterval(refreshBoard, 3 * 60_000);

  // ---------------- ticker + status ----------------
  function renderTicker() {
    if (!charts) return;
    const bits = charts.rows.slice(0, 15).map((r) => {
      const d = r.last ? r.last - r.rank : null;
      return `${(r.name ?? `APP ${r.id}`).toUpperCase()} ${compact(r.now)} ${d == null ? '✦' : d > 0 ? '▲' : d < 0 ? '▼' : '═'}`;
    });
    ticker.textContent = `${bits.join('   ///   ')}   ///   `;
    ticker.style.animationDuration = `${Math.max(30, bits.length * 5)}s`;
  }
  function renderStatus() {
    status.textContent = `${S.by ? `LAST JACK :: @${name(S.by).toUpperCase()}` : 'READY'} · ${S.pins.length} PINNED · UPLINK STABLE`;
    backBtn.disabled = !S.canBack;
  }
  // The ticker wants the charts even when nobody is on the grid.
  getJSON('/api/steam/charts').then((c) => { charts ??= c; renderTicker(); }).catch(() => {});

  // ---------------- pings: point at things ----------------
  const pings = new Map(); // uid -> { key, at }
  let myKey = null, pingTimer = null;
  root.addEventListener('mouseover', (e) => {
    const key = e.target.closest('[data-hk]')?.dataset.hk ?? null;
    if (key === myKey) return;
    myKey = key;
    clearTimeout(pingTimer);
    pingTimer = setTimeout(() => ctx.ephemeral({ t: 'ping', key: myKey }), 60);
  });
  root.addEventListener('mouseleave', () => { myKey = null; ctx.ephemeral({ t: 'ping', key: null }); });
  ctx.onEphemeral((data, from) => {
    if (data?.t !== 'ping' || from === me) return;
    if (data.key && typeof data.key === 'string' && data.key.length < 200) pings.set(from, { key: data.key, at: Date.now() });
    else pings.delete(from);
    refreshPings();
  });
  function refreshPings() {
    for (const el of root.querySelectorAll('.sn-ghost')) el.remove();
    for (const el of root.querySelectorAll('.sn-pinged')) { el.classList.remove('sn-pinged'); el.style.removeProperty('--c'); }
    for (const [uid, p] of pings) {
      if (Date.now() - p.at > 60_000) { pings.delete(uid); continue; }
      const el = root.querySelector(`[data-hk="${CSS.escape(p.key)}"]`);
      if (!el) continue;
      const u = ctx.user(uid);
      el.classList.add('sn-pinged');
      el.style.setProperty('--c', u?.color ?? '#ff3ddc');
      el.appendChild(h('span', { class: 'sn-ghost', title: name(uid) }, avatar(u, 18)));
    }
  }

  // ---------------- state ----------------
  function viewKey(v) { return v.k === 'app' ? `app:${v.id}` : v.k === 'search' ? `search:${v.q}` : 'grid'; }
  function apply(st) {
    const prevPins = JSON.stringify(S.pins ?? []);
    S = st;
    const key = viewKey(S.view);
    if (key !== shownKey) {
      shownKey = key;
      clearView();
      root.querySelector('.sn-scroll').scrollTop = 0;
      root.classList.remove('sn-glitch'); void root.offsetWidth; root.classList.add('sn-glitch');
      if (S.view.k === 'app') showApp(S.view.id);
      else if (S.view.k === 'search') showSearch(S.view.q);
      else showGrid();
    } else if (S.view.k === 'app' && prevPins !== JSON.stringify(S.pins)) {
      // Refresh the pin button without reloading the dossier.
      const btn = main.querySelector('.sn-pinbtn');
      if (btn) {
        const pinned = S.pins.includes(S.view.id);
        btn.textContent = pinned ? '★ PINNED' : '☆ PIN TO BOARD';
        btn.classList.toggle('on', pinned);
      }
    }
    if (prevPins !== JSON.stringify(S.pins)) refreshBoard(); else renderBoard();
    renderStatus();
  }
  ctx.onOp((op) => { if (op.t === 'state') apply(op); });
  apply(S);
  refreshBoard();

  return {
    destroy() {
      destroyed = true;
      clearView();
      clearInterval(clockTimer);
      skin.destroy();
      clearInterval(boardTimer);
      clearTimeout(pingTimer);
      ctx.ephemeral({ t: 'ping', key: null });
      root.remove();
    },
  };
}
