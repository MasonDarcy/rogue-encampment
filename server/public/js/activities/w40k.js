import { h, add, avatar, toast } from '../util.js';
import { confirmDialog } from '../ui.js';

/**
 * 40,000: Warhammer 40,000 (11th edition) rules for every faction, and army lists.
 *
 * The rules come from Wahapedia's data export through the server (src/w40k.js), one pack per
 * faction. Tabs:
 *   UNITS        every datasheet: points, stats, weapons, abilities, options, who can lead it
 *   DETACHMENTS  detachment rules, enhancements and stratagems, with their Detachment Points
 *   ARMY RULES   the faction's own rules and stratagems, and the core stratagems
 *   ARMY LISTS   everyone's lists (server: src/modules/w40k.js); yours you can edit
 *
 * Browsing is personal. The army builder works the list out here: points (tiered by how many of a
 * unit you take, plus wargear add-ons and enhancements), Detachment Points, unit limits, the
 * Warlord, enhancements and leaders, and shows what breaks the Muster Armies rules as warnings.
 * Wahapedia's text fields are HTML: rich() rebuilds them from scratch, keeping only plain
 * formatting (no links, pictures, attributes or scripts).
 */

const SIZES = {
  incursion: { label: 'Incursion', pts: 1000, dp: 2, enh: 2, units: 2 },
  strike: { label: 'Strike Force', pts: 2000, dp: 3, enh: 4, units: 3 },
};
const BUCKETS = ['Epic Heroes', 'Characters', 'Battleline', 'Infantry', 'Mounted', 'Monsters', 'Vehicles', 'Dedicated Transports', 'Fortifications', 'Other'];
const FACTION_KEY = 'campfire.w40k.faction';
const LEGENDS_KEY = 'campfire.w40k.legends';
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// ---------- data ----------
async function getJson(url) {
  const r = await fetch(url, { credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
  return j;
}
let indexP = null;
const packP = new Map(); // faction id -> promise of its pack
const ready = new Map(); // faction id -> its pack, once loaded
const loadIndex = () => (indexP ??= getJson('/api/w40k/index').catch((e) => { indexP = null; throw e; }));
function loadPack(id) {
  if (!packP.has(id)) {
    packP.set(id, getJson(`/api/w40k/faction/${encodeURIComponent(id)}`).then(prep).catch((e) => { packP.delete(id); throw e; }));
  }
  return packP.get(id);
}
/** Lookups the page needs, added to a faction pack once. */
function prep(P) {
  P.unit = new Map(P.units.map((u) => [u.id, u]));
  P.det = new Map(P.detachments.map((d) => [d.id, d]));
  P.enh = new Map();
  for (const d of P.detachments) for (const e of d.enh) P.enh.set(e.id, { ...e, det: d });
  P.mappedEnh = new Set(P.units.flatMap((u) => u.enh));
  for (const u of P.units) {
    u.bucket = bucket(u);
    u.from = Math.min(...(u.price.ctx[0]?.tiers[0]?.sizes ?? []).map((s) => s.cost), Infinity);
    u.sub = u.fkeywords.find((k) => P.subs.includes(k)) ?? null;
    u.search = `${u.name} ${u.keywords.join(' ')} ${u.fkeywords.join(' ')}`.toLowerCase();
  }
  ready.set(P.id, P);
  return P;
}
function bucket(u) {
  const r = u.role.toLowerCase();
  if (u.epic) return 'Epic Heroes';
  if (u.character) return 'Characters';
  if (u.battleline) return 'Battleline';
  if (u.dedicated) return 'Dedicated Transports';
  if (r.includes('fortification')) return 'Fortifications';
  if (/vehicle|walker|aircraft|titanic|transport/.test(r)) return 'Vehicles';
  if (r.includes('monster')) return 'Monsters';
  if (r.includes('mounted')) return 'Mounted';
  if (/infantry|swarm|beast/.test(r)) return 'Infantry';
  return 'Other';
}

// ---------- Wahapedia's HTML, made safe ----------
const KEEP = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'BR', 'P', 'UL', 'OL', 'LI', 'SPAN', 'DIV', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'H4', 'SUP', 'SUB']);
const DROP = new Set(['SCRIPT', 'STYLE', 'IMG', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEMPLATE', 'LINK', 'META', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'VIDEO', 'AUDIO', 'SOURCE', 'NOSCRIPT']);
function copyNodes(from, to) {
  for (const n of from.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) { to.appendChild(document.createTextNode(n.nodeValue)); continue; }
    if (n.nodeType !== Node.ELEMENT_NODE || DROP.has(n.tagName)) continue;
    if (!KEEP.has(n.tagName)) { copyNodes(n, to); continue; } // a link or an unknown wrapper: keep its text
    const el = document.createElement(n.tagName.toLowerCase());
    const c = n.getAttribute('class') ?? '';
    if (/\bkwb\b/.test(c)) el.className = 'wk-k';
    else if (/ShowFluff|legend/.test(c)) el.className = 'wk-fluff';
    else if (/dsHeader|HeadBlock|str11Name/.test(c)) el.className = 'wk-sub';
    copyNodes(n, el);
    to.appendChild(el);
  }
}
function rich(html, cls = '') {
  const out = h('div', { class: `wk-rich ${cls}` });
  if (html) copyNodes(new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body, out);
  return out;
}
const plain = (html) => (html ? new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body.textContent.replace(/\s+/g, ' ').trim() : '');

// ---------- army list maths ----------
function sizesOf(ds, ctxIdx = 0) { return (ds.price.ctx[ctxIdx] ?? ds.price.ctx[0])?.tiers[0]?.sizes ?? []; }
function unitCost(ds, u, ordinal) {
  const ctx = ds.price.ctx[u.ctx] ?? ds.price.ctx[0];
  if (!ctx) return 0;
  const tier = ctx.tiers.find((t) => ordinal >= t.from && (t.to === null || ordinal <= t.to)) ?? ctx.tiers.at(-1);
  const size = tier.sizes[u.size] ?? tier.sizes.at(-1);
  let c = size?.cost ?? 0;
  for (const g of ds.price.gear) c += (u.gear?.[g.name] ?? 0) * g.cost;
  return c;
}
const ordinalWord = (n) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
const tierLabel = (t) => (t.from === 1 && t.to === null ? 'Each unit' : t.to === null ? `${ordinalWord(t.from)}+ unit` : t.from === t.to ? `${ordinalWord(t.from)} unit` : `${ordinalWord(t.from)}–${ordinalWord(t.to)} units`);

/** Everything the builder shows about a list: costs, totals and what breaks the rules. */
function assess(list, P) {
  const S = SIZES[list.size] ?? SIZES.strike;
  const res = { cost: new Map(), total: 0, dp: 0, enhCount: 0, problems: [], notes: [], names: new Map() };
  const seen = new Map();
  const units = list.units.filter((u) => P.unit.has(u.ds));
  if (units.length < list.units.length) res.notes.push(`${list.units.length - units.length} unit(s) aren't in the current rules any more and are left out.`);
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const n = (seen.get(u.ds) ?? 0) + 1;
    seen.set(u.ds, n);
    res.names.set(u.k, n > 1 || list.units.filter((x) => x.ds === u.ds).length > 1 ? `${ds.name} #${n}` : ds.name);
    let c = unitCost(ds, u, n);
    const e = u.enh && P.enh.get(u.enh);
    if (e) c += e.cost;
    res.cost.set(u.k, c);
    res.total += c;
  }
  const P_ = (m) => res.problems.push(m);
  if (res.total > S.pts) P_(`${res.total - S.pts} points over the ${S.pts} limit.`);

  // Detachments
  const dets = list.dets.map((id) => P.det.get(id)).filter(Boolean);
  res.dp = dets.reduce((s, d) => s + (d.dp ?? 0), 0);
  const soloBig = list.size === 'incursion' && dets.length === 1 && dets[0].dp === 3;
  if (!dets.length) P_('Pick at least one detachment.');
  else if (res.dp > S.dp && !soloBig) P_(`Detachments cost ${res.dp} DP: ${S.label} allows ${S.dp}${list.size === 'incursion' ? ' (or a single 3 DP detachment)' : ''}.`);

  // Unit limits
  for (const [id, n] of seen) {
    const ds = P.unit.get(id);
    const lim = ds.epic ? 1 : (ds.battleline || ds.dedicated ? 2 : 1) * S.units;
    if (n > lim) P_(`${ds.name}: ${n} taken, the limit is ${lim}${ds.epic ? ' (Epic Hero)' : ''}.`);
  }

  // Warlord
  const lords = units.filter((u) => u.warlord);
  if (!lords.length && units.some((u) => P.unit.get(u.ds).character)) P_('Choose a Warlord (one CHARACTER unit).');
  if (lords.length > 1) P_('Only one unit can be the Warlord.');
  for (const u of lords) {
    const ds = P.unit.get(u.ds);
    if (!ds.character) P_(`${res.names.get(u.k)} can't be the Warlord: it isn't a CHARACTER.`);
    else if (!ds.fkeywords.includes(P.keyword)) P_(`${res.names.get(u.k)} can't be the Warlord: it doesn't have the ${P.keyword} keyword.`);
  }

  // Enhancements
  const enhUses = new Map();
  for (const u of units) {
    if (!u.enh) continue;
    const ds = P.unit.get(u.ds);
    const e = P.enh.get(u.enh);
    const who = res.names.get(u.k);
    if (!e) { P_(`${who}: its enhancement isn't in the current rules.`); continue; }
    enhUses.set(e.id, (enhUses.get(e.id) ?? 0) + 1);
    if (!list.dets.includes(e.det.id)) P_(`${e.name} comes from ${e.det.name}, which isn't one of the list's detachments.`);
    if (ds.epic) P_(`${who}: Epic Heroes can't take enhancements.`);
    else if (!e.upgrade && !ds.character) P_(`${who}: only CHARACTER units can take ${e.name} (it isn't an Upgrade).`);
    if (P.mappedEnh.has(e.id) && !ds.enh.includes(e.id)) P_(`${who} can't take ${e.name}.`);
  }
  for (const [id, n] of enhUses) {
    const e = P.enh.get(id);
    if (!e.upgrade && n > 1) P_(`${e.name} is in the list ${n} times: each enhancement only once.`);
    if (e.upgrade && n > 3) P_(`${e.name} is in the list ${n} times: an Upgrade at most 3 times.`);
    res.enhCount += 1 + (e.upgrade ? 0 : n - 1);
  }
  if (res.enhCount > S.enh) P_(`${res.enhCount} enhancements: ${S.label} allows ${S.enh} (repeats of an Upgrade don't count).`);

  // Leaders and support units
  const byKey = new Map(units.map((u) => [u.k, u]));
  for (const u of units) {
    const ds = P.unit.get(u.ds);
    const who = res.names.get(u.k);
    if (u.lead) {
      const body = byKey.get(u.lead);
      if (!body) continue;
      if (!ds.leads.includes(body.ds)) P_(`${who} can't lead ${res.names.get(body.k)}.`);
    } else if (ds.support) P_(`${who} is a support unit: it must be attached to a unit it can lead.`);
  }
  for (const b of units) {
    const attached = units.filter((u) => u.lead === b.k);
    if (!attached.length) continue;
    const leaders = attached.filter((u) => !P.unit.get(u.ds).support).length;
    const supports = attached.length - leaders;
    const name = res.names.get(b.k);
    if (leaders > 1) P_(`${name} has ${leaders} leaders attached: one at most.`);
    if (supports > 1) P_(`${name} has ${supports} support units attached: one at most.`);
    if ([b, ...attached].filter((u) => u.enh).length > 1) P_(`${name} and the units leading it have more than one enhancement between them: one per attached unit.`);
  }

  // Chapters and other sub-factions
  const subs = [...new Set(units.map((u) => P.unit.get(u.ds).sub).filter(Boolean))];
  if (list.sub) {
    for (const s of subs) if (s !== list.sub) P_(`The list is ${list.sub}, but has ${s} units.`);
  } else if (subs.length > 1) {
    // Space Marines' army rules forbid mixing Chapters; other factions' sub-keywords (e.g. Chaos gods) can mix.
    if (P.keyword === 'Adeptus Astartes') P_(`Units from ${subs.join(' and ')}: you cannot include units from more than one Chapter.`);
    else res.notes.push(`Units from ${subs.join(' and ')}: check your army rules allow mixing them.`);
  }
  if (units.some((u) => P.unit.get(u.ds).legends)) res.notes.push('Legends units are usually not allowed in matched play.');
  if (units.some((u) => !P.unit.get(u.ds).price.ctx.length)) res.notes.push('Some units have no points in the data: they count as 0.');
  return res;
}

function listText(list, P, A) {
  const S = SIZES[list.size] ?? SIZES.strike;
  const dets = list.dets.map((id) => P.det.get(id)).filter(Boolean);
  const lines = [`${list.name}: ${A.total} / ${S.pts} pts`, `${P.name}${list.sub ? ` (${list.sub})` : ''} · ${S.label} · ${dets.map((d) => `${d.name} (${d.dp} DP)`).join(', ') || 'no detachment'}`];
  for (const b of BUCKETS) {
    const us = list.units.filter((u) => P.unit.get(u.ds)?.bucket === b);
    if (!us.length) continue;
    lines.push('', b.toUpperCase());
    for (const u of us) {
      const ds = P.unit.get(u.ds);
      const size = sizesOf(ds, u.ctx)[u.size];
      const bits = [`• ${A.names.get(u.k)}${size && sizesOf(ds, u.ctx).length > 1 ? ` (${size.label})` : ''}: ${A.cost.get(u.k)} pts`];
      if (u.warlord) bits.push('Warlord');
      const e = u.enh && P.enh.get(u.enh);
      if (e) bits.push(`${e.name} (+${e.cost})`);
      for (const [g, n] of Object.entries(u.gear ?? {})) if (n) bits.push(`${n}× ${g}`);
      if (u.lead && A.names.has(u.lead)) bits.push(`leading ${A.names.get(u.lead)}`);
      lines.push(bits.join(' · '));
    }
  }
  if (list.notes) lines.push('', list.notes);
  lines.push('', `Built with 40,000 in Campfire · rules data: Wahapedia (${P.updated})`);
  return lines.join('\n');
}

// ---------- the activity ----------
export function mount(container, ctx) {
  const me = ctx.me.id;
  let S = { lists: ctx.snapshot?.lists ?? {} };
  let IDX = null;
  let P = null; // the faction being browsed
  let tab = 'units';
  let query = '', addQuery = '';
  let selUnit = null, selDet = null, selList = null;
  let draft = null; // your list being edited (saved shortly after each change)
  let saveTimer = 0;
  let showLegends = localStorage.getItem(LEGENDS_KEY) === '1';
  let destroyed = false;
  const fail = (e) => toast(e?.message ?? String(e), 'error');
  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';

  const factionSel = h('select', { class: 'wk-select', onchange: () => openFaction(factionSel.value) });
  const tabsEl = h('div', { class: 'wk-tabs' });
  const stamp = h('div', { class: 'wk-stamp' });
  const body = h('div', { class: 'wk-body' });
  const root = h('div', { class: 'wk-root' },
    h('div', { class: 'wk-top' },
      h('div', { class: 'wk-brand' }, '40,000', h('small', null, 'Warhammer 40,000 · 11th edition')),
      factionSel, tabsEl, stamp),
    body);
  container.appendChild(root);
  const say = (text) => { body.textContent = ''; body.appendChild(h('div', { class: 'wk-empty' }, text)); };
  say('Loading the rules… (the very first time, the server fetches them from Wahapedia: about half a minute)');

  const TABS = [['units', 'Units'], ['dets', 'Detachments'], ['rules', 'Army rules'], ['lists', 'Army lists']];
  function renderTabs() {
    tabsEl.textContent = '';
    for (const [k, label] of TABS) tabsEl.appendChild(h('button', { class: `wk-tab${tab === k ? ' on' : ''}`, onclick: () => { tab = k; renderTabs(); render(); } }, label));
  }

  async function openFaction(id) {
    try {
      say('Loading the faction…');
      P = await loadPack(id);
      if (destroyed) return;
      localStorage.setItem(FACTION_KEY, id);
      factionSel.value = id;
      if (!P.unit.has(selUnit)) selUnit = null;
      if (!P.det.has(selDet)) selDet = null;
      render();
    } catch (e) { say(`Couldn't load the faction: ${e.message}`); }
  }

  /** Draw the tab. keep: put the scroll positions back (a re-draw after a change, not a new page). */
  function render(keep = false) {
    if (!P) return;
    const scroll = keep ? [body.querySelector('.wk-navlist')?.scrollTop ?? 0, body.querySelector('.wk-main')?.scrollTop ?? 0] : null;
    body.textContent = '';
    if (tab === 'units') renderUnits();
    else if (tab === 'dets') renderDets();
    else if (tab === 'rules') renderRules();
    else renderLists();
    if (scroll) restoreScroll(scroll);
  }
  function restoreScroll([nav, main]) {
    const n = body.querySelector('.wk-navlist');
    const m = body.querySelector('.wk-main');
    if (n) n.scrollTop = nav;
    if (m) m.scrollTop = main;
  }

  // ---------- UNITS ----------
  function unitNav(onPick, isSel) {
    const search = h('input', { class: 'wk-search', type: 'search', placeholder: 'Search units or keywords…', value: query });
    const listEl = h('div', { class: 'wk-navlist' });
    const fill = () => {
      listEl.textContent = '';
      const q = query.trim().toLowerCase();
      const pool = P.units.filter((u) => (showLegends || !u.legends) && (!q || u.search.includes(q)));
      for (const b of BUCKETS) {
        const us = pool.filter((u) => u.bucket === b);
        if (!us.length) continue;
        listEl.appendChild(h('div', { class: 'wk-navhead' }, b));
        for (const u of us) {
          listEl.appendChild(h('button', { class: `wk-navitem${isSel(u) ? ' on' : ''}`, onclick: () => onPick(u) },
            h('span', null, u.name, u.legends ? h('em', { class: 'wk-tag' }, 'Legends') : null),
            h('span', { class: 'wk-pts' }, Number.isFinite(u.from) ? `${u.from}` : '—')));
        }
      }
      if (!listEl.childNodes.length) listEl.appendChild(h('div', { class: 'wk-dim' }, 'Nothing matches.'));
    };
    search.addEventListener('input', () => { query = search.value; fill(); });
    const legends = h('label', { class: 'wk-check' }, h('input', { type: 'checkbox', checked: showLegends, onchange: (e) => { showLegends = e.target.checked; localStorage.setItem(LEGENDS_KEY, showLegends ? '1' : '0'); fill(); } }), 'Show Legends');
    fill();
    return h('div', { class: 'wk-nav' }, search, legends, listEl);
  }

  function renderUnits() {
    const main = h('div', { class: 'wk-main' });
    const nav = unitNav((u) => { selUnit = u.id; render(true); body.querySelector('.wk-main').scrollTop = 0; }, (u) => u.id === selUnit);
    add(body, h('div', { class: 'wk-cols' }, nav, main));
    const u = P.unit.get(selUnit);
    if (!u) {
      main.appendChild(h('div', { class: 'wk-card' },
        h('h2', null, P.name),
        h('p', { class: 'wk-dim' }, `${P.units.length} units, ${P.detachments.length} detachments. Pick a unit on the left. Points are shown as “from” the smallest unit.`),
        P.subs.length ? h('p', { class: 'wk-dim' }, `Sub-factions in the data: ${P.subs.join(', ')}.`) : null));
      return;
    }
    main.appendChild(datasheet(u));
  }

  const stat = (label, v) => h('div', { class: 'wk-stat' }, h('span', null, label), h('b', null, v || '–'));
  function weaponTable(ws, melee) {
    if (!ws.length) return null;
    return h('table', { class: 'wk-weapons' },
      h('thead', null, h('tr', null, h('th', null, melee ? 'Melee weapons' : 'Ranged weapons'), h('th', null, 'Range'), h('th', null, 'A'), h('th', null, melee ? 'WS' : 'BS'), h('th', null, 'S'), h('th', null, 'AP'), h('th', null, 'D'))),
      h('tbody', null, ws.map((w) => h('tr', null,
        h('td', null, h('b', null, w.name), w.kw ? rich(w.kw, 'wk-wkw') : null),
        h('td', null, w.range), h('td', null, w.A), h('td', null, w.BS), h('td', null, w.S), h('td', null, w.AP), h('td', null, w.D)))));
  }
  const section = (title, ...kids) => h('section', { class: 'wk-sec' }, h('h3', null, title), ...kids);
  const fold = (summary, content, open = false) => h('details', { class: 'wk-fold', open }, h('summary', null, summary), content);
  const unitLink = (id) => {
    const t = P.unit.get(id);
    return t ? h('button', { class: 'wk-link', onclick: () => { tab = 'units'; selUnit = id; renderTabs(); render(); } }, t.name) : null;
  };

  function pointsBlock(u) {
    if (!u.price.ctx.length) return h('p', { class: 'wk-dim' }, 'No points in the data.');
    return h('div', { class: 'wk-points' },
      u.price.ctx.map((c) => h('div', { class: 'wk-pctx' },
        c.label ? h('div', { class: 'wk-sub' }, c.label) : null,
        c.tiers.map((t) => h('div', { class: 'wk-ptier' },
          c.tiers.length > 1 || t.from !== 1 || t.to !== null ? h('span', { class: 'wk-dim' }, tierLabel(t)) : null,
          t.sizes.map((s) => h('span', { class: 'wk-psize', title: s.comp ?? '' }, s.label, h('b', null, `${s.cost} pts`))))))),
      u.price.gear.length ? h('div', { class: 'wk-ptier' }, h('span', { class: 'wk-dim' }, 'Wargear'), u.price.gear.map((g) => h('span', { class: 'wk-psize' }, `per ${g.name}`, h('b', null, `+${g.cost}`)))) : null);
  }

  function abilityList(u) {
    const groups = new Map();
    for (const a of u.abilities) {
      const type = /^Core/.test(a.type) ? 'Core' : /^Faction/.test(a.type) ? 'Faction' : /^Wargear/.test(a.type) ? 'Wargear' : 'Datasheet';
      if (!groups.has(type)) groups.set(type, []);
      groups.get(type).push(a);
    }
    const out = [];
    for (const type of ['Core', 'Faction', 'Datasheet', 'Wargear']) {
      const as = groups.get(type);
      if (!as) continue;
      out.push(h('div', { class: 'wk-abgroup' }, h('div', { class: 'wk-sub' }, type),
        as.map((a) => {
          const ref = a.ref && P.abilities[a.ref];
          const title = `${a.name}${a.param ? ` ${a.param}` : ''}${a.model ? ` (${a.model})` : ''}`;
          const desc = ref ? ref.desc : a.desc;
          if (type === 'Core' || type === 'Faction') return fold(title, rich(desc));
          return h('div', { class: 'wk-ability' }, h('b', null, title), rich(desc));
        })));
    }
    return out;
  }

  function datasheet(u) {
    const ranged = u.weapons.filter((w) => !/melee/i.test(w.type));
    const melee = u.weapons.filter((w) => /melee/i.test(w.type));
    return h('div', { class: 'wk-card wk-sheet' },
      h('div', { class: 'wk-sheethead' },
        h('div', null, h('h2', null, u.name), h('div', { class: 'wk-dim' }, [u.role, u.source].filter(Boolean).join(' · '), u.legends ? h('em', { class: 'wk-tag' }, 'Legends') : null)),
        u.link ? h('a', { class: 'wk-ext', href: u.link, target: '_blank', rel: 'noopener noreferrer' }, 'On Wahapedia ↗') : null),
      pointsBlock(u),
      u.models.map((m) => h('div', { class: 'wk-statline' },
        u.models.length > 1 ? h('div', { class: 'wk-mname' }, m.name) : null,
        stat('M', m.M), stat('T', m.T), stat('Sv', m.Sv), stat('W', m.W), stat('Ld', m.Ld), stat('OC', m.OC),
        m.inv ? h('div', { class: 'wk-stat wk-inv', title: plain(m.invNote) }, h('span', null, 'Invuln'), h('b', null, m.inv)) : null,
        m.base ? h('div', { class: 'wk-base wk-dim' }, `Base: ${m.base}${m.baseNote ? ` (${plain(m.baseNote)})` : ''}`) : null)),
      weaponTable(ranged, false),
      weaponTable(melee, true),
      u.abilities.length ? section('Abilities', abilityList(u)) : null,
      u.damaged ? section(`Damaged: ${u.damagedW} wounds remaining`, rich(u.damaged)) : null,
      u.options.length ? section('Wargear options', h('ul', { class: 'wk-opts' }, u.options.map((o) => h('li', null, rich(o))))) : null,
      u.comp.length || u.loadout ? section('Unit composition', u.comp.map((c) => rich(c)), u.loadout ? rich(u.loadout) : null) : null,
      u.transport ? section('Transport', rich(u.transport)) : null,
      u.leads.length ? section(u.support ? 'Support: can be attached to' : 'Leader: can lead',
        u.leaderHead ? rich(u.leaderHead) : null, h('div', { class: 'wk-links' }, u.leads.map(unitLink)), u.leaderFoot ? rich(u.leaderFoot) : null) : null,
      u.ledBy.length ? section('Can be led by', h('div', { class: 'wk-links' }, u.ledBy.map(unitLink))) : null,
      section('Keywords', h('div', { class: 'wk-kws' }, u.keywords.map((k) => h('span', null, k))),
        h('div', { class: 'wk-kws wk-fkws' }, u.fkeywords.map((k) => h('span', null, k)))),
      u.legend ? fold('Background', rich(u.legend, 'wk-fluff')) : null);
  }

  // ---------- DETACHMENTS ----------
  function stratCard(s) {
    return h('div', { class: 'wk-strat' },
      h('div', { class: 'wk-strathead' }, h('b', null, s.name), h('span', { class: 'wk-cp' }, `${s.cp} CP`)),
      h('div', { class: 'wk-dim' }, [s.type, s.turn, s.phase].filter(Boolean).join(' · ')),
      rich(s.desc));
  }
  function detCard(d) {
    return h('div', { class: 'wk-card' },
      h('h2', null, d.name),
      h('div', { class: 'wk-dim' }, [d.dp !== null ? `${d.dp} Detachment Point${d.dp === 1 ? '' : 's'}` : null, d.disp, d.type].filter(Boolean).join(' · ')),
      d.legend ? rich(d.legend, 'wk-fluff') : null,
      d.rules.length ? section('Detachment rules', d.rules.map((r) => h('div', { class: 'wk-ability' }, h('b', null, r.name), rich(r.desc)))) : null,
      d.enh.length ? section('Enhancements', d.enh.map((e) => h('div', { class: 'wk-ability' },
        h('div', { class: 'wk-strathead' }, h('b', null, e.name, e.upgrade ? h('em', { class: 'wk-tag' }, 'Upgrade') : null), h('span', { class: 'wk-cp' }, `${e.cost} pts`)),
        e.restrict ? rich(e.restrict, 'wk-dim') : null,
        rich(e.desc),
        weaponTable(e.weapons.filter((w) => !/melee/i.test(w.type)), false),
        weaponTable(e.weapons.filter((w) => /melee/i.test(w.type)), true)))) : null,
      d.strats.length ? section('Stratagems', h('div', { class: 'wk-strats' }, d.strats.map(stratCard))) : null);
  }
  function renderDets() {
    const nav = h('div', { class: 'wk-nav' }, h('div', { class: 'wk-navlist' },
      P.detachments.map((d) => h('button', { class: `wk-navitem${d.id === selDet ? ' on' : ''}`, onclick: () => { selDet = d.id; render(true); body.querySelector('.wk-main').scrollTop = 0; } },
        h('span', null, d.name, h('small', null, d.disp || d.type || '')),
        h('span', { class: 'wk-pts' }, d.dp !== null ? `${d.dp} DP` : '')))));
    const main = h('div', { class: 'wk-main' });
    add(body, h('div', { class: 'wk-cols' }, nav, main));
    const d = P.det.get(selDet);
    main.appendChild(d ? detCard(d) : h('div', { class: 'wk-card' }, h('h2', null, 'Detachments'),
      h('p', { class: 'wk-dim' }, `${SIZES.incursion.label} gives ${SIZES.incursion.dp} Detachment Points (or one 3 DP detachment), ${SIZES.strike.label} ${SIZES.strike.dp}. Detachments without points are for other game types, such as Boarding Actions.`)));
  }

  // ---------- ARMY RULES ----------
  function renderRules() {
    add(body, h('div', { class: 'wk-main wk-solo' },
      h('div', { class: 'wk-card' }, h('h2', null, `${P.name}: army rules`),
        P.armyRules.length ? P.armyRules.map((r) => h('div', { class: 'wk-ability' }, h('b', null, r.name), rich(r.desc))) : h('p', { class: 'wk-dim' }, 'No army rules in the data.')),
      P.strats.length ? h('div', { class: 'wk-card' }, h('h2', null, `${P.name} stratagems`), h('div', { class: 'wk-strats' }, P.strats.map(stratCard))) : null,
      h('div', { class: 'wk-card' }, h('h2', null, 'Core stratagems'), h('div', { class: 'wk-strats' }, IDX.core.strats.map(stratCard))),
      h('div', { class: 'wk-card' }, h('h2', null, 'Core rules'),
        h('p', null, 'The core rules aren\'t in Wahapedia\'s data export: read them on ', h('a', { href: 'https://wahapedia.ru/wh40k11ed/the-rules/core-rules/', target: '_blank', rel: 'noopener noreferrer' }, 'Wahapedia ↗'), '.'))));
  }

  // ---------- ARMY LISTS ----------
  const allLists = () => Object.values(S.lists).map((l) => (draft?.id === l.id ? draft : l)).sort((a, b) => (b.owner === me) - (a.owner === me) || b.updated - a.updated); // yours first, newest first
  const shown = () => (draft && draft.id === selList ? draft : S.lists[selList] ?? null);

  function renderLists() {
    const nav = h('div', { class: 'wk-nav' },
      h('button', { class: 'wk-btn wk-primary', onclick: newListForm }, '+ New army list'),
      h('div', { class: 'wk-navlist' }, allLists().map((l) => {
        const f = IDX.factions.find((x) => x.id === l.faction);
        return h('button', { class: `wk-navitem wk-listitem${l.id === selList ? ' on' : ''}`, onclick: () => openList(l.id) },
          avatar(ctx.user(l.owner), 22),
          h('span', null, l.name, h('small', null, `${name(l.owner)} · ${f?.name ?? l.faction} · ${SIZES[l.size]?.label ?? ''}`)),
          h('span', { class: 'wk-pts' }, `${l.pts}`));
      }), Object.keys(S.lists).length ? null : h('div', { class: 'wk-dim' }, 'No lists yet.')));
    const main = h('div', { class: 'wk-main' });
    add(body, h('div', { class: 'wk-cols' }, nav, main));
    const l = shown();
    if (!l) {
      main.appendChild(h('div', { class: 'wk-card' }, h('h2', null, 'Army lists'),
        h('p', { class: 'wk-dim' }, 'Build a list with the + button: pick a faction, a battle size and detachments, then add units. Points, Detachment Points, unit limits, the Warlord, enhancements and leaders are checked as you go. Everyone in this activity can see everyone\'s lists; only you can change yours.')));
      return;
    }
    const keep = [listScroll.main, listScroll.nav];
    main.appendChild(h('div', { class: 'wk-dim' }, 'Loading…'));
    loadPack(l.faction).then((LP) => {
      if (destroyed || tab !== 'lists' || shown()?.id !== l.id || !main.isConnected) return;
      main.textContent = '';
      main.appendChild(editor(l, LP));
      main.scrollTop = keep[0];
      const n = body.querySelector('.wk-navlist');
      if (n) n.scrollTop = keep[1];
    }).catch((e) => { main.textContent = ''; main.appendChild(h('div', { class: 'wk-empty' }, `Couldn't load the faction: ${e.message}`)); });
  }
  // The editor appears a moment after the rest (its faction may need loading), so its scroll is kept here.
  const listScroll = { main: 0, nav: 0 };
  function redrawList() {
    listScroll.main = body.querySelector('.wk-main')?.scrollTop ?? 0;
    listScroll.nav = body.querySelector('.wk-navlist')?.scrollTop ?? 0;
    render();
    listScroll.main = listScroll.nav = 0;
  }

  function openList(id) {
    flushSave();
    selList = id;
    const l = S.lists[id];
    draft = l && l.owner === me ? structuredClone(l) : null;
    render();
  }

  function newListForm() {
    const nameIn = h('input', { class: 'wk-input', placeholder: 'Army name', maxLength: 60, value: '' });
    const facIn = h('select', { class: 'wk-select' }, IDX.factions.map((f) => h('option', { value: f.id, selected: f.id === P.id }, f.name)));
    const sizeIn = h('select', { class: 'wk-select' }, Object.entries(SIZES).map(([k, s]) => h('option', { value: k, selected: k === 'strike' }, `${s.label} (${s.pts} pts)`)));
    const create = () => {
      const l = { id: newId(), owner: me, name: nameIn.value.trim() || 'New army', faction: facIn.value, size: sizeIn.value, dets: [], sub: null, units: [], notes: '', pts: 0, updated: Date.now() };
      ctx.send({ t: 'save', list: l }).then(() => openList(l.id)).catch(fail);
    };
    const main = body.querySelector('.wk-main');
    main.textContent = '';
    main.appendChild(h('div', { class: 'wk-card wk-form' }, h('h2', null, 'New army list'),
      h('label', null, 'Name', nameIn), h('label', null, 'Faction', facIn), h('label', null, 'Battle size', sizeIn),
      h('div', { class: 'wk-row' }, h('button', { class: 'wk-btn wk-primary', onclick: create }, 'Create'), h('button', { class: 'wk-btn', onclick: () => render() }, 'Cancel'))));
    nameIn.focus();
  }

  // Your changes: re-draw, then save a moment later (one save per burst of clicks).
  let dirty = false;
  function change(fn) {
    fn(draft);
    const LP = ready.get(draft.faction);
    if (LP) draft.pts = assess(draft, LP).total;
    redrawList();
    scheduleSave();
  }
  function scheduleSave() {
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 600);
  }
  function flushSave() {
    clearTimeout(saveTimer);
    if (!draft || !dirty) return;
    dirty = false;
    const l = structuredClone(draft);
    loadPack(l.faction).then((LP) => { l.pts = assess(l, LP).total; return ctx.send({ t: 'save', list: l }); }).catch(fail);
  }

  function editor(l, LP) {
    const mine = l.owner === me && draft?.id === l.id;
    const A = assess(l, LP);
    const SZ = SIZES[l.size] ?? SIZES.strike;
    const meter = (label, v, max, over) => h('div', { class: `wk-meter${over ? ' over' : ''}` }, h('span', null, label), h('b', null, `${v} / ${max}`));
    const soloBig = l.size === 'incursion' && l.dets.length === 1 && A.dp === 3; // Incursion allows one 3 DP detachment
    const dpMax = soloBig ? 3 : SZ.dp;
    const dpOver = A.dp > dpMax;

    const head = h('div', { class: 'wk-card wk-listhead' },
      mine ? h('input', { class: 'wk-input wk-title', value: l.name, maxLength: 60, oninput: (e) => { draft.name = e.target.value; scheduleSave(); } }) : h('h2', null, l.name),
      h('div', { class: 'wk-dim' }, `${LP.name} · by ${name(l.owner)}`),
      h('div', { class: 'wk-row' },
        mine ? h('select', { class: 'wk-select', onchange: (e) => change((d) => { d.size = e.target.value; }) }, Object.entries(SIZES).map(([k, s]) => h('option', { value: k, selected: k === l.size }, `${s.label} (${s.pts} pts)`))) : h('span', { class: 'wk-chip on' }, SZ.label),
        LP.subs.length ? (mine
          ? h('select', { class: 'wk-select', title: 'Chapter or sub-faction', onchange: (e) => change((d) => { d.sub = e.target.value || null; }) },
            h('option', { value: '' }, 'Any sub-faction'), LP.subs.map((s) => h('option', { value: s, selected: s === l.sub }, s)))
          : l.sub ? h('span', { class: 'wk-chip on' }, l.sub) : null) : null),
      h('div', { class: 'wk-meters' },
        meter('Points', A.total, SZ.pts, A.total > SZ.pts),
        meter('Detachment Points', A.dp, dpMax, dpOver),
        meter('Enhancements', A.enhCount, SZ.enh, A.enhCount > SZ.enh)),
      h('div', { class: 'wk-row' },
        h('button', { class: 'wk-btn', onclick: () => navigator.clipboard.writeText(listText(l, LP, A)).then(() => toast('Copied the list as text')).catch(fail) }, 'Copy as text'),
        h('button', { class: 'wk-btn', onclick: () => copyList(l) }, mine ? 'Duplicate' : 'Copy to my lists'),
        l.owner === me || ctx.me.isAdmin ? h('button', { class: 'wk-btn wk-danger', onclick: () => deleteList(l) }, 'Delete') : null));

    const issues = h('div', { class: `wk-card wk-issues${A.problems.length ? ' bad' : ' ok'}` },
      A.problems.length ? [h('b', null, `${A.problems.length} problem${A.problems.length === 1 ? '' : 's'}`), h('ul', null, A.problems.map((p) => h('li', null, p)))] : h('b', null, 'Legal by the Muster Armies rules this builder checks.'),
      A.notes.length ? h('ul', { class: 'wk-dim' }, A.notes.map((n) => h('li', null, n))) : null);

    const usable = LP.detachments.filter((d) => d.dp !== null);
    const dets = h('div', { class: 'wk-card' }, h('h3', null, 'Detachments'),
      h('div', { class: 'wk-chips' }, (mine ? usable : usable.filter((d) => l.dets.includes(d.id))).map((d) => h('button', {
        class: `wk-chip${l.dets.includes(d.id) ? ' on' : ''}`,
        disabled: !mine,
        title: d.disp,
        onclick: () => change((x) => { x.dets = x.dets.includes(d.id) ? x.dets.filter((i) => i !== d.id) : [...x.dets, d.id]; }),
      }, d.name, h('small', null, ` ${d.dp} DP`)))),
      !l.dets.length && !mine ? h('div', { class: 'wk-dim' }, 'None picked.') : null);

    const roster = h('div', { class: 'wk-card' }, h('h3', null, `Units (${l.units.length})`));
    for (const b of BUCKETS) {
      const us = l.units.filter((u) => LP.unit.get(u.ds)?.bucket === b);
      if (!us.length) continue;
      roster.appendChild(h('div', { class: 'wk-navhead' }, b));
      for (const u of us) roster.appendChild(unitRow(l, LP, A, u, mine));
    }
    const lost = l.units.filter((u) => !LP.unit.has(u.ds));
    for (const u of lost) roster.appendChild(h('div', { class: 'wk-unit wk-dim' }, 'A unit that isn\'t in the rules any more', mine ? h('button', { class: 'wk-mini', onclick: () => change((d) => { d.units = d.units.filter((x) => x.k !== u.k); }) }, 'Remove') : null));
    if (!l.units.length) roster.appendChild(h('div', { class: 'wk-dim' }, mine ? 'Add units from the list below.' : 'No units yet.'));

    const notes = mine
      ? h('div', { class: 'wk-card' }, h('h3', null, 'Notes'), h('textarea', { class: 'wk-input wk-notes', maxLength: 2000, placeholder: 'Plans, wargear choices, anything…', oninput: (e) => { draft.notes = e.target.value; scheduleSave(); } }, l.notes))
      : l.notes ? h('div', { class: 'wk-card' }, h('h3', null, 'Notes'), h('p', { class: 'wk-pre' }, l.notes)) : null;

    return h('div', { class: 'wk-editor' }, head, issues, dets, roster, mine ? addPanel(LP) : null, notes);
  }

  function unitRow(l, LP, A, u, mine) {
    const ds = LP.unit.get(u.ds);
    const sizes = sizesOf(ds, u.ctx);
    const set = (fn) => change((d) => { const x = d.units.find((y) => y.k === u.k); if (x) fn(x, d); });
    const enhOpts = l.dets.flatMap((id) => LP.det.get(id)?.enh ?? []).filter((e) => !ds.epic && (e.upgrade || ds.character) && (!LP.mappedEnh.has(e.id) || ds.enh.includes(e.id)));
    const bodyguards = l.units.filter((x) => x.k !== u.k && ds.leads.includes(x.ds));
    const e = u.enh && LP.enh.get(u.enh);
    const lead = u.lead && A.names.get(u.lead);
    const ro = (text) => h('span', { class: 'wk-chip on' }, text);
    const controls = [];
    if (sizes.length > 1) controls.push(mine ? h('select', { class: 'wk-select', onchange: (ev) => set((x) => { x.size = Number(ev.target.value); }) }, sizes.map((s, i) => h('option', { value: i, selected: i === u.size }, s.label))) : ro(sizes[u.size]?.label ?? ''));
    if (ds.price.ctx.length > 1) controls.push(mine ? h('select', { class: 'wk-select', title: 'Which price list', onchange: (ev) => set((x) => { x.ctx = Number(ev.target.value); x.size = 0; }) }, ds.price.ctx.map((c, i) => h('option', { value: i, selected: i === u.ctx }, c.label || `Price ${i + 1}`))) : ro(ds.price.ctx[u.ctx]?.label ?? ''));
    for (const g of ds.price.gear) {
      const n = u.gear?.[g.name] ?? 0;
      if (!mine && !n) continue;
      controls.push(h('span', { class: 'wk-stepper', title: `+${g.cost} pts each` }, mine ? h('button', { class: 'wk-mini', onclick: () => set((x) => { x.gear = { ...x.gear, [g.name]: Math.max(0, n - 1) }; if (!x.gear[g.name]) delete x.gear[g.name]; }) }, '−') : null,
        `${n}× ${g.name}`, mine ? h('button', { class: 'wk-mini', onclick: () => set((x) => { x.gear = { ...x.gear, [g.name]: Math.min(30, n + 1) }; }) }, '+') : null));
    }
    if (enhOpts.length || e) controls.push(mine ? h('select', { class: 'wk-select', onchange: (ev) => set((x) => { x.enh = ev.target.value || null; }) },
      h('option', { value: '' }, 'No enhancement'), enhOpts.map((o) => h('option', { value: o.id, selected: o.id === u.enh }, `${o.name}${o.upgrade ? ' (Upgrade)' : ''} +${o.cost}`)),
      e && !enhOpts.includes(e) ? h('option', { value: e.id, selected: true }, `${e.name} +${e.cost}`) : null) : e ? ro(`${e.name} +${e.cost}`) : null);
    if (ds.leads.length) controls.push(mine ? h('select', { class: 'wk-select', onchange: (ev) => set((x) => { x.lead = ev.target.value || null; }) },
      h('option', { value: '' }, ds.support ? 'Not attached (must be)' : 'Not leading a unit'),
      bodyguards.map((b) => h('option', { value: b.k, selected: b.k === u.lead }, `${ds.support ? 'Supporting' : 'Leading'} ${A.names.get(b.k)}`))) : lead ? ro(`${ds.support ? 'Supporting' : 'Leading'} ${lead}`) : null);
    if (ds.character) controls.push(mine
      ? h('label', { class: 'wk-check' }, h('input', { type: 'checkbox', checked: !!u.warlord, onchange: (ev) => set((x, d) => { for (const y of d.units) y.warlord = false; x.warlord = ev.target.checked; }) }), 'Warlord')
      : u.warlord ? ro('Warlord') : null);
    return h('div', { class: 'wk-unit' },
      h('div', { class: 'wk-unithead' },
        h('button', { class: 'wk-link', title: 'Show the datasheet', onclick: () => showSheet(l.faction, ds.id) }, A.names.get(u.k)),
        h('span', { class: 'wk-pts' }, `${A.cost.get(u.k)} pts`),
        mine ? h('button', { class: 'wk-mini', title: 'Add another', onclick: () => change((d) => { d.units.splice(d.units.findIndex((x) => x.k === u.k) + 1, 0, { ...structuredClone(u), k: newId(), enh: null, lead: null, warlord: false }); }) }, '+1') : null,
        mine ? h('button', { class: 'wk-mini wk-danger', title: 'Remove', onclick: () => change((d) => { d.units = d.units.filter((x) => x.k !== u.k); for (const y of d.units) if (y.lead === u.k) y.lead = null; }) }, '×') : null),
      controls.length ? h('div', { class: 'wk-row' }, controls) : null);
  }

  function addPanel(LP) {
    const box = h('div', { class: 'wk-card' }, h('h3', null, 'Add units'));
    const search = h('input', { class: 'wk-search', type: 'search', placeholder: 'Search units…', value: addQuery });
    const out = h('div', { class: 'wk-addlist' });
    const fill = () => {
      out.textContent = '';
      addQuery = search.value;
      const q = addQuery.trim().toLowerCase();
      const sub = draft.sub;
      const pool = LP.units.filter((u) => (showLegends || !u.legends) && (!q || u.search.includes(q)) && (!sub || !u.sub || u.sub === sub));
      for (const b of BUCKETS) {
        const us = pool.filter((u) => u.bucket === b);
        if (!us.length) continue;
        out.appendChild(h('div', { class: 'wk-navhead' }, b));
        for (const u of us) {
          out.appendChild(h('button', { class: 'wk-additem', onclick: () => change((d) => { d.units.push({ k: newId(), ds: u.id, size: 0, ctx: 0, gear: {}, enh: null, lead: null, warlord: false }); }) },
            h('span', null, '+ ', u.name), h('span', { class: 'wk-pts' }, Number.isFinite(u.from) ? `${u.from}` : '—')));
        }
      }
    };
    search.addEventListener('input', fill);
    fill();
    return add(box, search, out);
  }

  function showSheet(factionId, id) {
    flushSave();
    tab = 'units';
    selUnit = id;
    renderTabs();
    if (P?.id === factionId) render(); else openFaction(factionId);
  }

  function copyList(l) {
    const c = { ...structuredClone(l), id: newId(), owner: me, name: `${l.name} (copy)`.slice(0, 60), updated: Date.now() };
    ctx.send({ t: 'save', list: c }).then(() => openList(c.id)).catch(fail);
  }

  async function deleteList(l) {
    if (!(await confirmDialog({ title: 'Delete army list', message: `Delete "${l.name}"? It can't be undone.`, confirmLabel: 'Delete' }))) return;
    if (draft?.id === l.id) { clearTimeout(saveTimer); draft = null; }
    ctx.send({ t: 'delete', id: l.id }).catch(fail);
  }

  ctx.onOp((op, from) => {
    if (op.t === 'state') S = { lists: op.lists ?? {} };
    else if (op.t === 'list') {
      S.lists = { ...S.lists, [op.list.id]: op.list };
      if (from === me && draft?.id === op.list.id) return; // our own save: the draft is already ahead
    } else if (op.t === 'gone') {
      const { [op.id]: _gone, ...rest } = S.lists;
      S.lists = rest;
      if (selList === op.id) { selList = null; if (draft?.id === op.id) draft = null; }
    } else return;
    if (tab === 'lists') redrawList();
  });

  // ---------- start ----------
  renderTabs();
  loadIndex().then((idx) => {
    if (destroyed) return;
    IDX = idx;
    for (const f of IDX.factions) factionSel.appendChild(h('option', { value: f.id }, f.name));
    stamp.textContent = '';
    add(stamp, `Rules updated ${IDX.updated.slice(0, 10)} · `, h('a', { href: 'https://wahapedia.ru/', target: '_blank', rel: 'noopener noreferrer' }, 'powered by Wahapedia'));
    const saved = localStorage.getItem(FACTION_KEY);
    openFaction(IDX.factions.some((f) => f.id === saved) ? saved : IDX.factions[0].id);
  }).catch((e) => say(`Couldn't get the rules: ${e.message}`));

  return {
    destroy() {
      destroyed = true;
      flushSave();
      root.remove();
    },
  };
}
