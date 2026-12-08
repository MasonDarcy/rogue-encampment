import { h, add, avatar, toast } from '../util.js';
import { confirmDialog } from '../ui.js';
import { createEngine, QUALITY } from './lootEngine.js';
import { iconKind, itemIcon } from './lootIcons.js';

/**
 * LOOT FORGE: roll classic-ARPG loot on the real item tables and learn what can be on an item.
 *
 * Left: the knobs (monster level, treasure class, magic find, category, tier, a specific base,
 * forced quality) and the odds for the current base. Middle: the drop, with a tooltip like the
 * games show; hover a mod line to see which affix made it and its range. Right: your stash
 * (drag to move, drag onto the brazier to destroy), what can roll on this base, and everyone's
 * notable finds. Rolling happens here; the server only keeps stashes and the feed.
 */

const COLS = 10, ROWS = 8;
const QC = { low: '#8d8d8d', normal: '#e8e8e8', superior: '#e8e8e8', magic: '#8080ff', rare: '#ffff70', set: '#30d830', unique: '#c9ad72' };
const ORDER = ['unique', 'set', 'rare', 'magic', 'superior', 'normal', 'low'];
const PRESETS = [['Act I · 5', 5], ['Nightmare · 45', 45], ['Hell · 85', 85], ['Max · 99', 99]];
const CATS = [['any', 'Any'], ['weapon', 'Weapons'], ['armor', 'Armor'], ['jewelry', 'Rings & amulets'], ['charm', 'Charms'], ['jewel', 'Jewels']];
const TIERS = [['any', 'Any'], ['0', 'Normal'], ['1', 'Exceptional'], ['2', 'Elite']];
const FORCE = [['auto', 'Natural roll'], ['unique', 'Unique'], ['set', 'Set'], ['rare', 'Rare'], ['magic', 'Magic'], ['superior', 'Superior'], ['normal', 'Normal'], ['low', 'Low quality']];
const KNOBS_KEY = 'campfire.loot.knobs';

let dataPromise = null;
const loadData = () => (dataPromise ??= fetch('/js/activities/lootData.json').then((r) => { if (!r.ok) throw new Error('Item tables failed to load'); return r.json(); }));
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const oneIn = (p) => (p <= 0 ? '—' : p >= 1 ? '1 in 1' : `1 in ${(1 / p) < 100 ? (1 / p).toFixed(1) : Math.round(1 / p).toLocaleString()}`);
const pct = (p) => (p >= 0.1 ? `${(p * 100).toFixed(1)}%` : p >= 0.001 ? `${(p * 100).toFixed(2)}%` : `${(p * 100).toFixed(3)}%`);

export function mount(container, ctx) {
  const me = ctx.me.id;
  let E = null;
  let S = ctx.snapshot ?? { stash: {}, feed: [] };
  let destroyed = false;
  let current = null; // { item, log, by? } on the stage
  let viewing = me; // whose stash
  let sideTab = 'stash';
  let poolRare = false;
  let K = { ilvl: 85, tc: 85, tcAuto: true, mf: 0, cat: 'any', tier: 'any', base: '', force: 'auto', autoKeep: true };
  try { K = { ...K, ...JSON.parse(localStorage.getItem(KNOBS_KEY) ?? '{}') }; } catch { /* defaults */ }
  const saveKnobs = () => localStorage.setItem(KNOBS_KEY, JSON.stringify(K));
  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';
  const fail = (e) => toast(e?.message ?? String(e), 'error');

  // ---------------- frame ----------------
  const knobs = h('div', { class: 'lf-knobs' });
  const odds = h('div', { class: 'lf-odds' });
  const stage = h('div', { class: 'lf-stage' });
  const why = h('div', { class: 'lf-why' });
  const side = h('div', { class: 'lf-side' });
  const rollBtn = h('button', { class: 'lf-roll', onclick: () => roll() }, 'ROLL');
  const root = h('div', { class: 'lf-wrap', tabIndex: 0 }, h('div', { class: 'lf-root' },
    h('div', { class: 'lf-left' }, h('div', { class: 'lf-brand' }, 'LOOT', h('span', null, ' FORGE')), rollBtn, h('div', { class: 'lf-hint' }, 'SPACE rolls · K keeps'), knobs, odds),
    h('div', { class: 'lf-mid' }, stage, why),
    side));
  container.appendChild(root);
  stage.appendChild(h('div', { class: 'lf-empty' }, 'Loading the item tables…'));

  loadData().then((D) => {
    if (destroyed) return;
    E = createEngine(D);
    renderKnobs();
    renderOdds();
    renderStage();
    renderSide();
  }).catch((e) => { stage.innerHTML = ''; stage.appendChild(h('div', { class: 'lf-empty' }, e.message)); });

  // ---------------- knobs ----------------
  function slider(label, key, min, max, step, fmt, extra) {
    const out = h('b', null, fmt(K[key]));
    const input = h('input', { type: 'range', min, max, step, value: K[key], oninput: () => { K[key] = Number(input.value); out.textContent = fmt(K[key]); if (key === 'ilvl' && K.tcAuto) K.tc = K.ilvl; changed(); } });
    return h('label', { class: 'lf-k' }, h('span', null, label, out), input, extra ?? null);
  }
  function chips(label, key, opts) {
    return h('div', { class: 'lf-k' }, h('span', null, label), h('div', { class: 'lf-chips' },
      ...opts.map(([v, t]) => h('button', { class: `lf-chip ${String(K[key]) === v ? 'on' : ''}`, onclick: () => { K[key] = v; if (key !== 'force') K.base = ''; changed(true); } }, t))));
  }
  function renderKnobs() {
    knobs.innerHTML = '';
    const bases = E.eligibleBases({ tc: 99, cat: K.cat, tier: K.tier }).slice().sort((a, b) => a.t.localeCompare(b.t) || a.q - b.q);
    const groups = new Map();
    for (const b of bases) {
      const g = E.D.types[b.t]?.n ?? b.t;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(b);
    }
    const sel = h('select', { class: 'lf-select', onchange: () => { K.base = sel.value; changed(); } },
      h('option', { value: '' }, `Random (from ${bases.length})`),
      ...[...groups].map(([g, list]) => h('optgroup', { label: g }, ...list.map((b) => h('option', { value: b.c, selected: K.base === b.c }, `${b.n}  · qlvl ${b.q}`)))));
    const presets = h('div', { class: 'lf-presets' }, ...PRESETS.map(([t, v]) => h('button', { class: 'lf-mini', onclick: () => { K.ilvl = v; if (K.tcAuto) K.tc = v; changed(true); } }, t)));
    const tcAuto = h('label', { class: 'lf-check' }, h('input', { type: 'checkbox', checked: K.tcAuto, onchange: (e) => { K.tcAuto = e.target.checked; if (K.tcAuto) K.tc = K.ilvl; changed(true); } }), 'follow monster level');
    add(knobs, 
      slider('Monster level (item level)', 'ilvl', 1, 99, 1, (v) => v, presets),
      K.tcAuto ? h('div', { class: 'lf-k' }, h('span', null, 'Treasure class', h('b', null, `≤ ${K.tc}`)), tcAuto) : slider('Treasure class (max base level)', 'tc', 1, 99, 1, (v) => `≤ ${v}`, tcAuto),
      slider('Magic find', 'mf', 0, 1000, 10, (v) => `${v}%`),
      chips('Category', 'cat', CATS),
      chips('Tier', 'tier', TIERS),
      h('div', { class: 'lf-k' }, h('span', null, 'Base item'), sel),
      chips('Quality', 'force', FORCE),
      h('label', { class: 'lf-check' }, h('input', { type: 'checkbox', checked: K.autoKeep, onchange: (e) => { K.autoKeep = e.target.checked; saveKnobs(); } }), 'auto-keep sets & uniques'));
  }
  let rerender = 0;
  function changed(full = false) {
    saveKnobs();
    if (full) renderKnobs();
    cancelAnimationFrame(rerender);
    rerender = requestAnimationFrame(() => { renderOdds(); if (sideTab === 'pool') renderSide(); });
  }

  /** The base the odds and the pool talk about: the chosen one, else the item on the stage. */
  const focusBase = () => (K.base ? E.base(K.base) : current ? E.base(current.item.c) : null);

  function renderOdds() {
    if (!E) return;
    odds.innerHTML = '';
    const b = focusBase();
    if (!b) {
      add(odds, h('div', { class: 'lf-h' }, 'DROP ODDS'), h('div', { class: 'lf-dim' }, 'Pick a base item, or roll one, to see its quality odds.'));
      return;
    }
    const o = E.qualityOdds(b, K.ilvl, K.mf);
    const alvl = E.affixLevel(b, K.ilvl);
    const P = E.pool(b, alvl, false), R = E.pool(b, alvl, true);
    add(odds, 
      h('div', { class: 'lf-h' }, `DROP ODDS · ${b.n.toUpperCase()}`),
      ...ORDER.map((q) => h('div', { class: 'lf-orow' },
        h('span', { style: { color: QC[q] } }, QUALITY[q]),
        h('i', null, h('b', { style: { width: `${Math.max(0.5, Math.min(100, o[q] * 100))}%`, background: QC[q] } })),
        h('small', { title: pct(o[q]) }, oneIn(o[q])))),
      h('div', { class: 'lf-facts' },
        fact('Base quality level', b.q), fact('Affix level here', alvl),
        fact('Magic affixes', `${P.pre.length} pre · ${P.suf.length} suf`), fact('Rare affixes', `${R.pre.length} pre · ${R.suf.length} suf`),
        fact('Uniques for this base', E.D.uniques.filter((u) => u.c === b.c).length), fact('Set items', E.D.setItems.filter((u) => u.c === b.c).length)),
      h('div', { class: 'lf-dim' }, 'Checks run unique → set → rare → magic → superior → normal; the first to pass wins. Magic find shrinks each chance (less so for unique, set and rare).'));
  }
  const fact = (k, v) => h('div', null, h('small', null, k), h('b', null, String(v)));

  // ---------------- rolling ----------------
  function roll() {
    if (!E) return;
    const r = E.roll({ ilvl: K.ilvl, tc: K.tcAuto ? K.ilvl : K.tc, mf: K.mf, cat: K.cat, tier: K.tier, base: K.base || null, force: K.force });
    if (!r.item) { toast(r.log[0], 'error'); return; }
    r.item.id = newId();
    current = { item: r.item, log: r.log };
    renderStage(true);
    renderOdds();
    if (sideTab === 'pool') renderSide();
    if (['rare', 'set', 'unique'].includes(r.item.q) && K.force === 'auto') ctx.send({ t: 'found', item: r.item }).catch(() => {});
    if (K.autoKeep && ['set', 'unique'].includes(r.item.q)) keep();
  }
  function keep() {
    if (!current || current.by || current.kept) return;
    current.kept = true;
    ctx.send({ t: 'keep', item: current.item }).then(() => renderStage()).catch((e) => { current.kept = false; fail(e); renderStage(); });
  }

  // ---------------- tooltip ----------------
  function tooltip(item, { onHover } = {}) {
    const d = E.describe(item);
    const c = QC[item.q];
    const tip = h('div', { class: `lf-tip q-${item.q}` });
    d.title.forEach((t) => tip.appendChild(h('div', { class: 'lf-tl', style: { color: c } }, t)));
    for (const s of d.stats) tip.appendChild(h('div', { class: `lf-st ${s.blue ? 'blue' : ''}` }, s.text));
    for (const l of d.lines) {
      const line = h('div', { class: 'lf-mod' }, l.text);
      if (onHover) {
        line.addEventListener('mouseenter', () => onHover(l));
        line.addEventListener('mouseleave', () => onHover(null));
      }
      tip.appendChild(line);
    }
    for (const t of d.tail) tip.appendChild(h('div', { class: 'lf-tail' }, t));
    if (d.set) {
      for (const s of d.set.bonus) tip.appendChild(h('div', { class: 'lf-setb' }, `${s.text} (${s.n} Items)`));
      tip.appendChild(h('div', { class: 'lf-gap' }));
      tip.appendChild(h('div', { class: 'lf-tl', style: { color: QC.unique } }, d.set.name));
      for (const n of d.set.items) tip.appendChild(h('div', { class: `lf-setm ${n === item.n ? 'me' : ''}` }, n));
      if (d.set.partial.length || d.set.full.length) {
        tip.appendChild(h('div', { class: 'lf-gap' }));
        for (const s of d.set.partial) tip.appendChild(h('div', { class: 'lf-setp' }, `${s.text} (${s.n} Items)`));
        for (const t of d.set.full) tip.appendChild(h('div', { class: 'lf-setp' }, `${t} (Full Set)`));
      }
    }
    return tip;
  }
  function icon(item, cell = 26) {
    const b = E.base(item.c);
    const el = itemIcon({ kind: iconKind(E.chain(b.t)), w: b.w, h: b.h, tier: b.tier, seed: [...item.id ?? 'x'].reduce((s, ch) => s + ch.charCodeAt(0), 0), glow: ['normal', 'superior', 'low'].includes(item.q) ? null : QC[item.q], eth: !!item.eth });
    el.style.width = `${b.w * cell}px`;
    el.style.height = `${b.h * cell}px`;
    return el;
  }

  function explain(l) {
    why.innerHTML = '';
    if (!l) { showLog(); return; }
    const m = l.mods[0];
    if (l.mods.length > 1 && l.mods.every((x) => x.k === m.k)) {
      add(why, h('div', { class: 'lf-h' }, 'WHERE THIS LINE CAME FROM'), h('div', { class: 'lf-dim' }, `${l.mods.length} affixes roll the same stat, so the game adds them into one line:`),
        ...l.mods.map((x) => h('div', null, h('b', null, x.s ?? 'Property'), ` · ${x.v}${x.r ? ` (range ${x.r[0]}-${x.r[1]})` : ''}`)));
      return;
    }
    const kind = m.side === 'pre' ? 'Prefix' : m.side === 'suf' ? 'Suffix' : m.side === 'auto' ? 'Automatic class-item mod' : current?.item.q === 'unique' ? 'Unique property' : current?.item.q === 'set' ? 'Set property' : 'Property';
    add(why, h('div', { class: 'lf-h' }, 'WHERE THIS LINE CAME FROM'),
      h('div', null, h('b', null, kind), m.s ? ` · ${m.s}` : ''),
      ...(m.al != null ? [h('div', { class: 'lf-dim' }, `Affix level ${m.al}+ · adds required level ${m.arq || 1}`)] : []),
      m.k.endsWith('/lvl') ? h('div', { class: 'lf-dim' }, `Grows with the wearer's level: ${m.v / 8} per level`)
        : m.r ? h('div', { class: 'lf-dim' }, `Range ${m.r[0]} to ${m.r[1]}: rolled ${m.v}${m.r[1] !== m.r[0] ? ` (${Math.round(((m.v - m.r[0]) / (m.r[1] - m.r[0])) * 100)}% of the way up)` : ''}`) : h('div', { class: 'lf-dim' }, 'Fixed value'),
      h('div', { class: 'lf-dim' }, `Stat code: ${l.mods.map((x) => x.k).join(' + ')}`));
  }
  function showLog() {
    why.innerHTML = '';
    if (!current) return;
    add(why, h('div', { class: 'lf-h' }, current.by ? `FOUND BY ${name(current.by).toUpperCase()}` : 'HOW THIS ROLLED'), ...current.log.map((t) => h('div', { class: 'lf-logl' }, t)), h('div', { class: 'lf-dim' }, 'Hover a blue line to see which affix made it.'));
  }

  function renderStage(fresh = false) {
    stage.innerHTML = '';
    if (!E) return;
    if (!current) {
      stage.appendChild(h('div', { class: 'lf-empty' }, h('div', { class: 'lf-anvil' }, '⚒'), 'Press ROLL (or space) to forge an item.'));
      why.innerHTML = '';
      return;
    }
    const it = current.item;
    const drop = h('div', { class: `lf-drop ${fresh ? 'fresh' : ''} q-${it.q}`, style: { '--qc': QC[it.q] } },
      h('div', { class: 'lf-beam' }),
      h('div', { class: 'lf-art' }, icon(it, 30)),
      tooltip(it, { onHover: explain }),
      h('div', { class: 'lf-actions' },
        current.by ? h('span', { class: 'lf-dim' }, `${name(current.by)}'s find`) :
          h('button', { class: 'lf-btn', disabled: !!current.kept, onclick: keep }, current.kept ? 'IN STASH' : 'KEEP (K)'),
        h('button', { class: 'lf-btn', onclick: () => roll() }, 'ROLL AGAIN')));
    stage.appendChild(drop);
    showLog();
  }

  // ---------------- side: stash, pool, finds ----------------
  function renderSide() {
    hideTip();
    side.innerHTML = '';
    if (!E) return;
    const tabs = h('div', { class: 'lf-tabs' }, ...[['stash', 'STASH'], ['pool', 'CAN ROLL'], ['finds', 'FINDS']].map(([k, t]) => h('button', { class: `lf-tab ${sideTab === k ? 'on' : ''}`, onclick: () => { sideTab = k; renderSide(); } }, t)));
    side.appendChild(tabs);
    if (sideTab === 'stash') renderStash();
    else if (sideTab === 'pool') renderPool();
    else renderFinds();
  }

  let hoverTip = null;
  function floatTip(item, ev) {
    hideTip();
    hoverTip = h('div', { class: 'lf-float' }, tooltip(item));
    const box = root.firstChild;
    box.appendChild(hoverTip);
    const r = box.getBoundingClientRect(), tr = hoverTip.getBoundingClientRect();
    let x = ev.clientX - r.left + 16, y = ev.clientY - r.top + 10;
    if (x + tr.width > r.width) x = ev.clientX - r.left - tr.width - 16;
    if (y + tr.height > r.height) y = Math.max(4, r.height - tr.height - 4);
    hoverTip.style.left = `${Math.max(4, x)}px`;
    hoverTip.style.top = `${y}px`;
  }
  function hideTip() { hoverTip?.remove(); hoverTip = null; }

  function renderStash() {
    const ids = Object.keys(S.stash ?? {}).map(Number).filter((u) => u === me || S.stash[u]?.length);
    if (!ids.includes(me)) ids.unshift(me);
    const who = h('select', { class: 'lf-select', onchange: () => { viewing = Number(who.value); renderSide(); } },
      ...ids.map((u) => h('option', { value: u, selected: u === viewing }, u === me ? 'Your stash' : `${name(u)}'s stash`)));
    const items = S.stash?.[viewing] ?? [];
    const mine = viewing === me;
    const CELL = 29;
    const grid = h('div', { class: 'lf-grid', style: { width: `${COLS * CELL}px`, height: `${ROWS * CELL}px`, '--cell': `${CELL}px` } });
    for (const it of items) {
      if (!E.base(it.c)) continue;
      const el = h('div', { class: `lf-slot q-${it.q}`, style: { left: `${it.x * CELL}px`, top: `${it.y * CELL}px`, width: `${it.w * CELL}px`, height: `${it.h * CELL}px`, '--qc': QC[it.q] } }, icon(it, CELL));
      el.addEventListener('mousemove', (e) => { if (!dragging) floatTip(it, e); });
      el.addEventListener('mouseleave', hideTip);
      el.addEventListener('click', () => { current = { item: it, log: [`From ${mine ? 'your' : `${name(viewing)}'s`} stash.`], kept: true, by: mine ? null : viewing }; renderStage(); renderOdds(); });
      if (mine) el.addEventListener('pointerdown', (e) => startDrag(e, it, el, grid, CELL));
      grid.appendChild(el);
    }
    const used = items.reduce((s, it) => s + it.w * it.h, 0);
    const trash = h('div', { class: 'lf-trash', title: 'Drag an item here to destroy it' }, '🔥 BRAZIER · drop to destroy');
    add(side, h('div', { class: 'lf-row' }, who, h('span', { class: 'lf-dim' }, `${used}/${COLS * ROWS}`)), grid,
      mine ? trash : null,
      mine && items.length ? h('button', { class: 'lf-mini lf-clear', onclick: async () => { if (await confirmDialog({ title: 'Empty stash', message: 'Destroy everything in your stash? It can\'t be undone.', confirmLabel: 'Destroy all' })) ctx.send({ t: 'clear' }).catch(fail); } }, 'Empty stash') : null,
      h('div', { class: 'lf-dim' }, mine ? 'Hover to inspect · click to put it on the anvil · drag to move.' : 'Read-only: only they can rearrange it.'));
  }

  let dragging = null;
  function startDrag(e, it, el, grid, CELL) {
    if (e.button !== 0) return;
    const start = { x: e.clientX, y: e.clientY };
    let ghost = null, moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5) return;
      if (!moved) { moved = true; dragging = it; hideTip(); ghost = el.cloneNode(true); ghost.classList.add('lf-ghost'); document.body.appendChild(ghost); el.style.opacity = '.25'; }
      ghost.style.left = `${ev.clientX - (it.w * CELL) / 2}px`;
      ghost.style.top = `${ev.clientY - (it.h * CELL) / 2}px`;
      const tr = side.querySelector('.lf-trash');
      tr?.classList.toggle('hot', !!tr && inside(tr, ev));
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!moved) return;
      ghost.remove();
      el.style.opacity = '';
      setTimeout(() => { dragging = null; }, 0);
      const tr = side.querySelector('.lf-trash');
      if (tr && inside(tr, ev)) { ctx.send({ t: 'drop', id: it.id }).catch(fail); return; }
      const g = grid.getBoundingClientRect();
      const x = Math.round((ev.clientX - g.left - (it.w * CELL) / 2) / CELL), y = Math.round((ev.clientY - g.top - (it.h * CELL) / 2) / CELL);
      if (x === it.x && y === it.y) return;
      ctx.send({ t: 'move', id: it.id, x, y }).catch(fail);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }
  const inside = (el, ev) => { const r = el.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };

  /** Everything that can roll on the focus base at this level: the learning view. */
  function renderPool() {
    const b = focusBase();
    if (!b) { side.appendChild(h('div', { class: 'lf-dim lf-pad' }, 'Pick a base item on the left, or roll one, to see every affix it can carry.')); return; }
    const alvl = E.affixLevel(b, K.ilvl);
    const P = E.pool(b, alvl, poolRare);
    const list = h('div', { class: 'lf-pool' });
    const rangeText = (a) => a.m.map((row) => {
      const [k, p, lo, hi] = row;
      const m = { k, p, v: lo, v2: hi };
      if (k.endsWith('/lvl')) m.v = p;
      else if (!/#-#/.test(E.D.tips[k] ?? '') && k !== 'dmg-pois' && lo !== hi && lo != null && hi != null && !['charged', 'hit-skill', 'gethit-skill', 'att-skill'].includes(k)) m.v = `${lo}-${hi}`;
      if (lo == null && hi == null) m.v = 1;
      if (k === 'charged') { m.v = hi < 0 ? `≤${-hi}` : hi; m.v2 = Math.abs(lo); }
      if (['hit-skill', 'gethit-skill', 'att-skill'].includes(k)) { m.v = lo; m.v2 = hi; }
      return E.modText(m);
    }).filter(Boolean).join(', ');
    const section = (title, arr) => {
      const total = arr.reduce((s, a) => s + a.f, 0);
      list.appendChild(h('div', { class: 'lf-h' }, `${title} · ${arr.length}`));
      for (const a of [...arr].sort((x, y) => x.g - y.g || x.l - y.l)) {
        list.appendChild(h('div', { class: 'lf-prow' },
          h('span', { class: 'n' }, a.n),
          h('span', { class: 't' }, rangeText(a)),
          h('small', { title: `Affix level ${a.l}${a.ml ? `-${a.ml}` : '+'}, required level ${a.rq}, weight ${a.f} of ${total}` }, `lv ${a.l} · ${pct(a.f / total)}`)));
      }
    };
    section('PREFIXES', P.pre);
    section('SUFFIXES', P.suf);
    const un = E.D.uniques.filter((u) => u.c === b.c), si = E.D.setItems.filter((u) => u.c === b.c);
    if (un.length || si.length) {
      list.appendChild(h('div', { class: 'lf-h' }, 'NAMED ITEMS ON THIS BASE'));
      for (const u of un) list.appendChild(h('button', { class: 'lf-prow lf-named', onclick: () => preview(u, 'unique') }, h('span', { class: 'n', style: { color: QC.unique } }, u.n), h('span', { class: 't' }, u.l <= K.ilvl ? 'can drop here' : `needs item level ${u.l}`), h('small', null, `qlvl ${u.l}`)));
      for (const u of si) list.appendChild(h('button', { class: 'lf-prow lf-named', onclick: () => preview(u, 'set') }, h('span', { class: 'n', style: { color: QC.set } }, u.n), h('span', { class: 't' }, E.D.sets[u.set]?.n ?? u.set), h('small', null, `qlvl ${u.l}`)));
    }
    add(side, 
      h('div', { class: 'lf-row' }, h('b', null, b.n), h('span', { class: 'lf-dim' }, `alvl ${alvl}`)),
      h('div', { class: 'lf-tabs sm' },
        h('button', { class: `lf-tab ${!poolRare ? 'on' : ''}`, onclick: () => { poolRare = false; renderSide(); } }, 'MAGIC POOL'),
        h('button', { class: `lf-tab ${poolRare ? 'on' : ''}`, onclick: () => { poolRare = true; renderSide(); } }, 'RARE POOL')),
      h('div', { class: 'lf-dim lf-pad' }, `% = the chance each one is picked for its slot. Raise the monster level to unlock higher tiers.`),
      list);
  }
  /** Show a unique or set item from the table on the anvil (rolled at the current level). */
  function preview(u, q) {
    const r = E.roll({ ilvl: Math.max(K.ilvl, u.l), base: u.c, force: q });
    // Re-roll until we land on this one (a base can have several).
    let tries = 0;
    while (r.item && r.item.n !== u.n && tries++ < 60) Object.assign(r, E.roll({ ilvl: Math.max(K.ilvl, u.l), base: u.c, force: q }));
    if (!r.item || r.item.n !== u.n) return;
    r.item.id = newId();
    current = { item: r.item, log: [`Preview of ${u.n}: a fresh roll of its ranges.`, ...r.log.slice(0, 1)] };
    renderStage(true);
  }

  function renderFinds() {
    const list = h('div', { class: 'lf-finds' });
    const feed = [...(S.feed ?? [])].reverse();
    if (!feed.length) list.appendChild(h('div', { class: 'lf-dim lf-pad' }, 'Rares, sets and uniques anyone rolls here show up in this feed.'));
    for (const f of feed) {
      if (!E.base(f.item.c)) continue;
      const d = E.describe(f.item);
      list.appendChild(h('button', { class: 'lf-find', onclick: () => { current = { item: f.item, log: [`Rolled by ${name(f.uid)} ${new Date(f.at).toLocaleString()}.`], by: f.uid, kept: true }; renderStage(true); renderOdds(); } },
        avatar(ctx.user(f.uid), 22),
        h('span', null, h('b', { style: { color: QC[f.item.q] } }, d.title[0]), d.title[1] ? h('small', null, ` ${d.title[1]}`) : null),
        h('small', { class: 'lf-dim' }, new Date(f.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))));
    }
    side.appendChild(list);
  }

  // ---------------- keys and server messages ----------------
  const onKey = (e) => {
    if (!root.isConnected || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (e.code === 'Space') { e.preventDefault(); roll(); }
    if (e.key === 'k' || e.key === 'K') keep();
  };
  document.addEventListener('keydown', onKey);
  root.focus();

  ctx.onOp((op) => {
    if (op.t === 'state') { S = op; renderSide(); }
    else if (op.t === 'stash') { S.stash = { ...S.stash, [op.uid]: op.items }; if (sideTab === 'stash') renderSide(); }
    else if (op.t === 'feed') {
      S.feed = [...(S.feed ?? []), op.entry].slice(-40);
      if (sideTab === 'finds') renderSide();
      if (op.entry.uid !== me && ['unique', 'set'].includes(op.entry.item.q) && E) toast(`${name(op.entry.uid)} found ${op.entry.item.n}!`);
    }
  });

  return {
    destroy() {
      destroyed = true;
      document.removeEventListener('keydown', onKey);
      hideTip();
      root.remove();
    },
  };
}
