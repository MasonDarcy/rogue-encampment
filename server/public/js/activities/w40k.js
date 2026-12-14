import { h, add, avatar, toast } from '../util.js';
import { confirmDialog } from '../ui.js';
import { rich, plain, oneLine, coreRules, wikiArticle, wikiCaptions } from './w40kHtml.js';
import { ruleBook, findRule, ruleText } from './w40kRules.js';
import { BUILDERS, newId, newUnit, fixUnit, sizesOf, tierLabel, oldModels, regimentSlot, listText } from './w40kBuild.js';

/**
 * 40,000: Warhammer 40,000 and Age of Sigmar rules for every faction, and army lists.
 *
 * Pick a game and edition at the top (40k 11th, 10th, 9th, 8th; Age of Sigmar 4th: every one
 * Wahapedia publishes data for). The rules come from Wahapedia through the server
 * (src/wahapedia/), one pack per faction. Tabs:
 *   UNITS        every datasheet or warscroll: points, stats, weapons, abilities, options; and
 *                for each unit a Lore tab (the datasheet's lore, then the unit's article on the
 *                Warhammer 40k / Age of Sigmar fan wiki) and an Images tab (that article's
 *                pictures; click one to see it big). Server: src/wahapedia/lore.js
 *   DETACHMENTS  (40k 10th/11th) detachment rules, enhancements and stratagems
 *   ARMY RULES   the faction's own rules (traits, relics, lores, formations...) and stratagems
 *   CORE RULES   the edition's core rules, from Wahapedia's page, with a contents list; for 11th
 *                edition also Games Workshop's own copy (every update worked in as soon as it's
 *                out) and its update log: what the latest update changed
 *   ARMY LISTS   everyone's lists (server: src/modules/w40k.js); yours you can edit
 *
 * A weapon's keywords ([PISTOL], [SUSTAINED HITS 1], Crit (Mortal), Rapid Fire 2...) are links to
 * their rules: hover one for the rule in a small window, click it to open the Core rules tab
 * there (w40kRules.js finds them in the edition's core rules: Games Workshop's own for 11th).
 *
 * Browsing is personal, but you can see where everyone else is: their avatars sit on the tab and
 * the unit, detachment or list they're looking at, and their faces sit at the right of the header:
 * click them for who's where, with Go there and Follow (follow: you go wherever they go, until you
 * go somewhere yourself).
 * That's ephemeral messages, never stored: { t: 'view', ed, f, tab, item, label } when you move
 * (hello: 1 asks everyone to say where they are, when you arrive).
 *
 * The army builder works a list out with the edition's rules
 * (w40kBuild.js): points, limits, enhancements, leaders or regiments, shown as warnings. Each unit's
 * wargear, options and enhancements are checkboxes. Wahapedia's text is HTML: w40kHtml.js rebuilds
 * it with plain formatting only.
 */

const ED_KEY = 'campfire.w40k.edition';
const FACTION_KEY = 'campfire.w40k.faction'; // + edition id
const LEGENDS_KEY = 'campfire.w40k.legends';
const CORE_SRC_KEY = 'campfire.w40k.coresrc';
const LORE_PICK_KEY = 'campfire.w40k.lore.'; // + game + '.' + unit name: the article you picked for it

// ---------- data ----------
async function getJson(url) {
  const r = await fetch(url, { credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
  return j;
}
const cached = new Map(); // url -> promise
function load(url, then = (x) => x) {
  if (!cached.has(url)) cached.set(url, getJson(url).then(then).catch((e) => { cached.delete(url); throw e; }));
  return cached.get(url);
}
let EDS = []; // the games and editions
const edOf = (id) => EDS.find((e) => e.id === id) ?? null;
const builderOf = (ed) => BUILDERS[edOf(ed)?.builder] ?? BUILDERS.forty11;
const edLabel = (ed) => { const e = edOf(ed); return e ? `${e.game} · ${e.edition}` : ed; };
const edShort = (ed) => { const e = edOf(ed); return e ? `${e.game.includes('Sigmar') ? 'AoS' : '40k'} ${e.edition.replace(' edition', '')}` : ed; };
const loadIndex = (ed) => load(`/api/wh/${ed}/index`);
const ready = new Map(); // "ed/faction" -> its prepared pack
// GW's own army-building restrictions from its latest update (editions with an official site): the
// builder puts them over Wahapedia's wording. Not there (the site is down): Wahapedia's alone.
const loadOfficialFixes = (ed) => (edOf(ed)?.official ? load(`/api/wh/${ed}/official/update-log?only=restrictions`).catch(() => null) : Promise.resolve(null));
function loadPack(ed, id) {
  return load(`/api/wh/${ed}/faction/${encodeURIComponent(id)}`, async (P) => {
    P.official = await loadOfficialFixes(ed);
    P.ed = ed;
    P.unit = new Map(P.units.map((u) => [u.id, u]));
    builderOf(ed).prep(P);
    for (const u of P.units) u.search = `${u.name} ${u.keywords.join(' ')} ${u.fkeywords.join(' ')}`.toLowerCase();
    ready.set(`${ed}/${id}`, P);
    return P;
  });
}
const loadRules = (ed) => load(`/api/wh/${ed}/rules`, (r) => coreRules(r.html));
const loadOfficial = (ed, page) => load(`/api/wh/${ed}/official/${page}`, (r) => ({ ...coreRules(r.html, { pre: true }), version: r.version, date: r.date, url: r.url }));
// The rules a datasheet's keywords link to: Games Workshop's own where the edition has them (the
// most accurate), otherwise Wahapedia's (or when GW's site is down). -> { el, rules, src }
const books = new Map(); // edition -> promise
function loadBook(ed) {
  if (!books.has(ed)) {
    const wah = () => loadRules(ed).then((r) => ({ r, src: 'wahapedia' }));
    const job = (edOf(ed)?.official ? loadOfficial(ed, 'core-rules').then((r) => ({ r, src: 'core-rules' }), wah) : wah())
      .then(({ r, src }) => ({ ...ruleBook(r.el), src }));
    job.catch(() => books.delete(ed));
    books.set(ed, job);
  }
  return books.get(ed);
}
// Where the Core rules tab's text comes from (GW's two pages only for editions that have them).
const CORE_SOURCES = [
  { id: 'core-rules', label: 'Official rules', official: true }, // GW's: the most accurate, so the default
  { id: 'wahapedia', label: 'Wahapedia' },
  { id: 'update-log', label: 'Latest update', official: true },
];

// ---------- the activity ----------
export function mount(container, ctx) {
  const me = ctx.me.id;
  let S = { lists: ctx.snapshot?.lists ?? {} };
  let ed = localStorage.getItem(ED_KEY) || '40k-11';
  let B = BUILDERS.forty11;
  let IDX = null;
  let P = null; // the faction being browsed
  let tab = 'units';
  let query = '', addQuery = '', tocQuery = '';
  let selUnit = null, selDet = null, selList = null;
  let draft = null; // your list being edited (saved shortly after each change)
  let saveTimer = 0;
  let showLegends = localStorage.getItem(LEGENDS_KEY) === '1';
  let coreSrc = localStorage.getItem(CORE_SRC_KEY) || 'core-rules';
  let unitView = 'sheet'; // a unit's tab: sheet, lore or images (kept as you go from unit to unit)
  let lightboxKey = null; // the open picture viewer's key handler
  let ruleTarget = null; // a keyword's rule to show when the Core rules tab opens (its heading or cell)
  let ruleBack = null; // where that keyword was, for the Core rules tab's Back button: { tab, view, label, scroll }
  let destroyed = false;
  const openUnits = new Set(); // list units whose options are showing
  const fail = (e) => toast(e?.message ?? String(e), 'error');
  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';

  const edSel = h('select', { class: 'wk-select', title: 'Game and edition', onchange: () => openEdition(edSel.value) });
  const factionSel = h('select', { class: 'wk-select', title: 'Faction', onchange: () => openFaction(factionSel.value) });
  const brandSmall = h('small', null, '');
  const tabsEl = h('div', { class: 'wk-tabs' });
  const stamp = h('div', { class: 'wk-stamp' });
  const crewEl = h('div', { class: 'wk-crew', hidden: true });
  const body = h('div', { class: 'wk-body' });
  const root = h('div', { class: 'wk-root' },
    h('div', { class: 'wk-top' }, h('div', { class: 'wk-brand' }, '40,000', brandSmall), edSel, factionSel, tabsEl, stamp, crewEl),
    body);
  container.appendChild(root);
  // The app loads its stylesheet once, when it starts: if the server was updated since, this
  // activity's code is newer than the styles it needs. Spot that and load the stylesheet again.
  {
    const probe = h('div', { class: 'wk-css-probe' });
    root.appendChild(probe);
    const current = getComputedStyle(probe).getPropertyValue('--wk-css').trim() === '5';
    probe.remove();
    const link = !current && document.querySelector('link[rel="stylesheet"][href^="/style.css"]');
    if (link) link.href = `/style.css?v=${Date.now()}`;
  }
  const say = (text) => { body.textContent = ''; body.appendChild(h('div', { class: 'wk-empty' }, text)); };
  say('Loading…');

  const tabs = () => [['units', B.family === 'aos' ? 'Warscrolls' : 'Units'], B.family === 'forty' ? ['dets', 'Detachments'] : null,
    ['rules', B.family === 'aos' ? 'Faction rules' : 'Army rules'], ['core', 'Core rules'], ['lists', 'Army lists']].filter(Boolean);
  function renderTabs() {
    if (!tabs().some(([k]) => k === tab)) tab = 'units';
    tabsEl.textContent = '';
    for (const [k, label] of tabs()) tabsEl.appendChild(h('button', { class: `wk-tab${tab === k ? ' on' : ''}`, dataset: { tab: k }, onclick: () => { tab = k; ruleBack = null; renderTabs(); render(); } }, label));
    paintPresence();
    announce();
  }

  async function openEdition(id) {
    flushSave();
    try {
      if (!edOf(id)) id = EDS[0].id;
      ed = id;
      B = builderOf(ed);
      localStorage.setItem(ED_KEY, ed);
      edSel.value = ed;
      brandSmall.textContent = edLabel(ed);
      renderTabs();
      P = null;
      IDX = null;
      factionSel.textContent = '';
      say(`Loading ${edLabel(ed)}… (the first time, the server fetches it from Wahapedia: up to a minute)`);
      const idx = await loadIndex(id);
      if (destroyed || ed !== id) return;
      IDX = idx;
      for (const f of IDX.factions) factionSel.appendChild(h('option', { value: f.id }, f.name));
      stamp.textContent = '';
      add(stamp, IDX.updated ? `Rules updated ${IDX.updated.slice(0, 10)} · ` : 'Archived edition · ', h('a', { href: edOf(ed).site, target: '_blank', rel: 'noopener noreferrer' }, 'powered by Wahapedia'));
      const saved = localStorage.getItem(FACTION_KEY + ed);
      await openFaction(IDX.factions.some((f) => f.id === saved) ? saved : IDX.factions[0].id);
    } catch (e) { say(`Couldn't get the rules: ${e.message}`); }
  }

  async function openFaction(id) {
    const want = ed;
    try {
      if (tab !== 'core' && tab !== 'lists') say('Loading the faction…');
      const pack = await loadPack(want, id);
      if (destroyed || ed !== want) return;
      P = pack;
      localStorage.setItem(FACTION_KEY + ed, id);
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
    hideTip();
    body.textContent = '';
    if (tab === 'units') renderUnits();
    else if (tab === 'dets') renderDets();
    else if (tab === 'rules') renderRules();
    else if (tab === 'core') renderCore();
    else renderLists();
    if (scroll) restoreScroll(scroll);
    paintPresence();
    announce();
  }
  function restoreScroll([nav, main]) {
    const n = body.querySelector('.wk-navlist');
    const m = body.querySelector('.wk-main');
    if (n) n.scrollTop = nav;
    if (m) m.scrollTop = main;
  }
  const sizeLabel = (s) => (/points/.test(s.label) ? s.label : `${s.label} (${s.pts} pts)`);
  const pts = (n) => (Number.isFinite(n) ? `${n}` : '—');

  // ---------- UNITS ----------
  function unitNav(onPick, isSel) {
    const search = h('input', { class: 'wk-search', type: 'search', placeholder: 'Search units or keywords…', value: query });
    const listEl = h('div', { class: 'wk-navlist' });
    const fill = () => {
      listEl.textContent = '';
      const q = query.trim().toLowerCase();
      const pool = P.units.filter((u) => (showLegends || !u.legends) && (!q || u.search.includes(q)));
      for (const b of B.buckets) {
        const us = pool.filter((u) => u.bucket === b);
        if (!us.length) continue;
        listEl.appendChild(h('div', { class: 'wk-navhead' }, b));
        for (const u of us) {
          listEl.appendChild(h('button', { class: `wk-navitem${isSel(u) ? ' on' : ''}`, dataset: { pk: `u:${u.id}` }, onclick: () => onPick(u) },
            h('span', null, u.name, u.legends ? h('em', { class: 'wk-tag' }, 'Legends') : null),
            h('span', { class: 'wk-pts' }, pts(u.from))));
        }
      }
      if (!listEl.childNodes.length) listEl.appendChild(h('div', { class: 'wk-dim' }, 'Nothing matches.'));
      paintPresence(listEl);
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
        h('p', { class: 'wk-dim' }, `${edLabel(ed)}. ${P.units.length} ${B.family === 'aos' ? 'warscrolls' : 'units'}${P.detachments.length ? `, ${P.detachments.length} detachments` : ''}. Pick one on the left; the number beside it is its points${B.family === 'forty' ? ' (“from” the smallest unit)' : B.family === 'old' ? ' at its smallest, before wargear' : ''}.`),
        P.subs.length ? h('p', { class: 'wk-dim' }, `Sub-factions in the data: ${P.subs.join(', ')}.`) : null));
      return;
    }
    const views = [['sheet', B.family === 'aos' ? 'Warscroll' : 'Datasheet'], ['lore', 'Lore'], ['images', 'Images']];
    main.appendChild(h('div', { class: 'wk-unittabs' }, views.map(([k, label]) => h('button', {
      class: `wk-tab${unitView === k ? ' on' : ''}`,
      onclick: () => { if (unitView !== k) showUnitView(k); },
    }, label))));
    main.appendChild(unitView === 'lore' ? loreCard(u) : unitView === 'images' ? imagesCard(u) : datasheet(u));
  }

  // ---------- a unit's LORE and IMAGES (the fan wiki's article: src/wahapedia/lore.js) ----------
  const loreGame = () => (B.family === 'aos' ? 'aos' : '40k');
  const pickKey = (u) => `${LORE_PICK_KEY}${loreGame()}.${u.name}`;
  function loreFor(u) {
    const picked = localStorage.getItem(pickKey(u));
    const q = picked ? { title: picked } : { name: u.name, faction: P.name };
    return load(`/api/wh/lore/${loreGame()}?${new URLSearchParams(q)}`);
  }
  const captions = new WeakMap(); // article -> its pictures' captions
  const captionsOf = (L) => { if (!captions.has(L)) captions.set(L, wikiCaptions(L.html)); return captions.get(L); };
  // A unit with no article of its own comes in another article (L.mention: the words that name it):
  // only the pictures whose captions name it are its own.
  const scopedLore = new WeakMap();
  function scoped(L) {
    if (!L.found || !L.mention) return L;
    if (!scopedLore.has(L)) {
      const caps = captionsOf(L);
      const names = new RegExp(L.mention.join('|'), 'i');
      const S = { ...L, images: L.images.filter((im) => names.test(caps.get(im.key) ?? '')) };
      captions.set(S, caps);
      scopedLore.set(L, S);
    }
    return scopedLore.get(L);
  }
  // Not the unit's own article: the parts of another that tell of it (mention), or its faction's (faction).
  const borrowedNote = (u, L) => (L.mention || L.faction ? h('p', { class: 'wk-dim wk-borrowed' }, L.mention
    ? `${u.name} has no article of its own on the ${L.wiki}, but “${L.title}” tells of it: these are the parts about it.`
    : `${u.name} has no article of its own on the ${L.wiki}, so here is the article about its faction, the ${L.title}. “Not the right article?” below can look for another.`) : null);
  const loreTitle = (L) => (L.mention ? `From “${L.title}”` : L.faction ? `About the ${L.title}` : L.title);
  const unitHead = (u, what) => h('div', { class: 'wk-sheethead' },
    h('div', null, h('h2', null, u.name), h('div', { class: 'wk-dim' }, what)),
    u.link ? h('a', { class: 'wk-ext', href: u.link, target: '_blank', rel: 'noopener noreferrer' }, 'On Wahapedia ↗') : null);
  const wikiLink = (L) => h('a', { href: L.url, target: '_blank', rel: 'noopener noreferrer' }, `“${L.title}” on the ${L.wiki} ↗`);
  const credit = (L, what) => h('div', { class: 'wk-credit' }, `${what} from the ${L.wiki} on Fandom (fan-written, ${L.license}): `, wikiLink(L));

  /** "Not the right article?": the other likely articles, a search, and going back to the automatic match. */
  function lorePicker(u, L) {
    const picked = localStorage.getItem(pickKey(u));
    const choose = (title) => { if (title) localStorage.setItem(pickKey(u), title); else localStorage.removeItem(pickKey(u)); render(true); };
    const chips = h('div', { class: 'wk-chips' });
    const fillChips = (titles) => {
      chips.textContent = '';
      for (const t of titles.filter((x) => x !== L.title)) chips.appendChild(h('button', { class: 'wk-chip', onclick: () => choose(t) }, t));
      if (!chips.childNodes.length) chips.appendChild(h('span', { class: 'wk-dim' }, 'Nothing found.'));
    };
    fillChips(L.suggestions ?? []);
    const search = h('input', { class: 'wk-search', type: 'search', placeholder: `Search the ${L.wiki}…`, onkeydown: (e) => {
      if (e.key !== 'Enter' || !search.value.trim()) return;
      load(`/api/wh/lore/${loreGame()}?${new URLSearchParams({ q: search.value.trim() })}`).then((r) => fillChips(r.suggestions)).catch(fail);
    } });
    return h('details', { class: 'wk-lorepick', open: !L.found },
      h('summary', null, L.found ? 'Not the right article?' : 'Pick an article'),
      h('div', { class: 'wk-dim' }, (L.suggestions ?? []).length ? 'Other articles that might be about this unit:' : 'Search for one:'),
      chips, search,
      picked ? h('button', { class: 'wk-mini', onclick: () => choose(null) }, 'Back to the automatic match') : null);
  }

  /** While the article loads, then: fill(L), or a "none found" with the picker. */
  function withArticle(u, card, fill) {
    const slot = h('div', { class: 'wk-dim' }, `Looking for ${u.name} on the fan wiki…`);
    add(card, slot);
    loreFor(u).then((L) => {
      if (!slot.isConnected) return;
      const out = h('div');
      if (L.found) fill(out, scoped(L));
      else out.appendChild(h('p', { class: 'wk-dim' }, `The ${L.wiki} has no article that's clearly about “${u.name}”.`));
      out.appendChild(lorePicker(u, L));
      slot.replaceWith(out);
    }).catch((e) => { if (slot.isConnected) slot.textContent = e.message; });
  }

  function loreCard(u) {
    const card = h('div', { class: 'wk-card wk-lore' }, unitHead(u, 'Lore'));
    if (u.legend) add(card, h('div', { class: 'wk-lorequote' }, rich(u.legend, 'wk-fluff'), h('div', { class: 'wk-lorefrom' }, 'From the datasheet')));
    withArticle(u, card, (out, L) => {
      const { el, facts } = wikiArticle(L.html, { about: L.mention, pictures: { images: L.images, open: (key) => lightbox(L, Math.max(0, L.images.findIndex((im) => im.key === key))) } });
      add(out, h('h3', { class: 'wk-lorehead' }, loreTitle(L)),
        borrowedNote(u, L),
        facts.length ? h('dl', { class: 'wk-facts' }, facts.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])) : null,
        el,
        L.images.length ? h('button', { class: 'wk-btn wk-lorebtn', onclick: () => showUnitView('images') }, `See all ${L.images.length} pictures`) : null,
        credit(L, 'Text'));
    });
    return card;
  }

  /** The datasheet's Lore section: the datasheet's lore, a few pictures and the start of the wiki's article. */
  function loreSection(u) {
    const more = h('div', { class: 'wk-dim' }, 'Looking for more on the fan wiki…');
    loreFor(u).then((found) => {
      if (!more.isConnected) return;
      const L = scoped(found);
      const out = h('div');
      if (!L.found) out.appendChild(h('p', { class: 'wk-dim' }, 'The fan wiki has no article that\'s clearly about this unit: the Lore tab can find one.'));
      else {
        if (L.images.length) {
          out.appendChild(h('div', { class: 'wk-lorestrip' }, L.images.slice(0, 6).map((im, i) => h('button', { class: 'wk-shot', title: 'See it big', onclick: () => lightbox(L, i) },
            h('img', { src: im.thumb, alt: '', loading: 'lazy' })))));
        }
        add(out, borrowedNote(u, L));
        out.appendChild(wikiArticle(L.html, L.mention ? { about: L.mention } : { intro: true }).el);
      }
      out.appendChild(h('div', { class: 'wk-loremore' },
        h('button', { class: 'wk-btn', onclick: () => showUnitView('lore') }, L.found ? 'Read all the lore' : 'Find the lore'),
        L.images?.length ? h('button', { class: 'wk-btn', onclick: () => showUnitView('images') }, `All ${L.images.length} pictures`) : null));
      more.replaceWith(out);
    }).catch((e) => { if (more.isConnected) more.textContent = e.message; });
    return fold('Lore', h('div', { class: 'wk-lore' }, u.legend ? h('div', { class: 'wk-lorequote' }, rich(u.legend, 'wk-fluff'), h('div', { class: 'wk-lorefrom' }, 'From the datasheet')) : null, more), true);
  }
  function showUnitView(k) { unitView = k; render(true); body.querySelector('.wk-main').scrollTop = 0; }

  function imagesCard(u) {
    const card = h('div', { class: 'wk-card wk-lore' }, unitHead(u, 'Images'));
    withArticle(u, card, (out, L) => {
      if (!L.images.length) { out.appendChild(h('p', { class: 'wk-dim' }, L.mention ? `“${L.title}” on the ${L.wiki} tells of ${u.name} but has no pictures of it.` : `“${L.title}” on the ${L.wiki} has no pictures.`)); return; }
      const caps = captionsOf(L);
      add(out, L.faction ? h('p', { class: 'wk-dim wk-borrowed' }, `${u.name} has no article of its own on the ${L.wiki}: these are pictures from the ${L.title} article.`) : null,
        h('div', { class: 'wk-shots' }, L.images.map((im, i) => h('button', { class: 'wk-shot', title: 'See it big', onclick: () => lightbox(L, i) },
        h('img', { src: im.thumb, alt: caps.get(im.key) ?? '', loading: 'lazy' }),
        caps.get(im.key) ? h('span', { class: 'wk-shotcap' }, caps.get(im.key)) : null))),
      credit(L, 'Pictures'));
    });
    return card;
  }

  /** A picture big, with its caption; arrows or the keyboard for the next one, Esc or a click outside to close. */
  function lightbox(L, start) {
    closeLightbox();
    const caps = captionsOf(L);
    let i = start;
    const img = h('img', { alt: '', onload: () => img.classList.remove('wk-lbwait'), onerror: () => img.classList.remove('wk-lbwait') });
    const cap = h('div', { class: 'wk-lbcap' });
    const count = h('div', { class: 'wk-lbcount' });
    const show = () => {
      const im = L.images[i];
      if (img.getAttribute('src') !== im.full) { img.classList.add('wk-lbwait'); img.src = im.full; } // dimmed until it's in
      for (const k of [i + 1, i - 1]) new Image().src = L.images[(k + L.images.length) % L.images.length].full; // the next ones, ready
      img.alt = caps.get(im.key) ?? '';
      cap.textContent = caps.get(im.key) ?? '';
      count.textContent = `${i + 1} / ${L.images.length}`;
    };
    const step = (d) => { i = (i + d + L.images.length) % L.images.length; show(); };
    const many = L.images.length > 1;
    const box = h('div', { class: 'wk-lightbox', onclick: (e) => { if (e.target === box) closeLightbox(); } },
      h('button', { class: 'wk-lbclose', title: 'Close (Esc)', onclick: closeLightbox }, '✕'),
      many ? h('button', { class: 'wk-lbnav wk-lbprev', title: 'Previous (←)', onclick: () => step(-1) }, '‹') : null,
      img, cap, count,
      many ? h('button', { class: 'wk-lbnav wk-lbnext', title: 'Next (→)', onclick: () => step(1) }, '›') : null);
    lightboxKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeLightbox(); } else if (e.key === 'ArrowLeft' && many) step(-1); else if (e.key === 'ArrowRight' && many) step(1);
    };
    document.addEventListener('keydown', lightboxKey, true);
    show();
    root.appendChild(box);
  }
  function closeLightbox() {
    root.querySelector('.wk-lightbox')?.remove();
    if (lightboxKey) document.removeEventListener('keydown', lightboxKey, true);
    lightboxKey = null;
  }

  // A stat is plain text; a few in the data carry stray HTML (e.g. an icon), so keep only their text.
  const statText = (v) => (v && v.includes('<') ? plain(v) : v);
  const stat = (label, v, title = '') => h('div', { class: 'wk-stat', title }, h('span', null, label), h('b', null, statText(v) || '–'));
  // Hit rolls read as the roll needed: 10th/11th edition data gives skill as a bare "3", shown as "3+".
  const ROLL_KEYS = new Set(['BS', 'WS', 'hit', 'wnd']);
  const asRoll = (v) => (/^\d$/.test(v ?? '') ? `${v}+` : v);
  const SKILL_TIPS = {
    BS: 'Ballistic Skill: roll this or higher on a D6 to hit',
    WS: 'Weapon Skill: roll this or higher on a D6 to hit',
    hit: 'Roll this or higher on a D6 to hit',
    wnd: 'Roll this or higher on a D6 to wound',
  };
  function weaponTable(ws, melee) {
    if (!ws.length) return null;
    const cols = P.weaponCols.filter(([k]) => !(melee && k === 'range' && ws.every((w) => !w[k] || /melee/i.test(w[k]))))
      .map(([k, label]) => (label === 'BS/WS' ? [k, melee ? 'WS' : 'BS', melee ? SKILL_TIPS.WS : SKILL_TIPS.BS] : [k, label, SKILL_TIPS[k] ?? '']));
    return h('table', { class: 'wk-weapons' },
      h('thead', null, h('tr', null, h('th', null, melee ? 'Melee weapons' : 'Ranged weapons'), cols.map(([, label, tip]) => h('th', { title: tip }, label)))),
      h('tbody', null, ws.map((w) => h('tr', null,
        h('td', null, h('b', null, w.name), w.kw ? (B.family === 'old' ? rich(w.kw, 'wk-wkw') : kwLine(w.kw)) : null),
        cols.map(([k]) => h('td', null, k === 'type' && w.type ? ruleWord(w.type) : statText(ROLL_KEYS.has(k) ? asRoll(w[k]) : w[k]) ?? ''))))));
  }
  // A keyword with a rule of its own: armRules() makes it a link once the rules are in.
  const ruleWord = (text) => h('span', { class: 'wk-kwi', dataset: { rule: text } }, text);
  /** A weapon's keywords ("ignores cover, torrent"; "Crit (Mortal), Anti-INFANTRY (+1 Rend)"), each its own. */
  const kwLine = (kw) => h('div', { class: 'wk-rich wk-wkw' }, plain(kw).split(/\s*,\s*/).filter(Boolean).map((t, i) => [i ? ', ' : null, ruleWord(t)]));
  const section = (title, ...kids) => h('section', { class: 'wk-sec' }, h('h3', null, title), ...kids);
  const fold = (summary, content, open = false) => h('details', { class: 'wk-fold', open }, h('summary', null, summary), content);
  const unitLink = (id) => {
    const t = P.unit.get(id);
    return t ? h('button', { class: 'wk-link', onclick: () => { tab = 'units'; selUnit = id; renderTabs(); render(); } }, t.name) : null;
  };

  function pointsBlock(u) {
    if (B.family === 'aos') {
      return h('div', { class: 'wk-points' }, h('div', { class: 'wk-ptier' },
        h('span', { class: 'wk-psize' }, `Unit of ${u.size}`, h('b', null, u.cost !== null ? `${u.cost} pts` : 'no points')),
        u.reinforce ? h('span', { class: 'wk-psize' }, `Reinforced: ${u.size * 2}`, h('b', null, u.cost !== null ? `${u.cost * 2} pts` : '')) : null,
        u.unique ? h('span', { class: 'wk-psize' }, 'Unique') : null));
    }
    if (B.family === 'old') {
      return h('div', { class: 'wk-points' },
        u.unitCost !== null ? h('div', { class: 'wk-ptier' }, h('span', { class: 'wk-psize' }, 'Unit', h('b', null, `${u.unitCost} pts`))) : null,
        h('div', { class: 'wk-ptier' },
          u.unitCost === null ? u.models.map((m) => h('span', { class: 'wk-psize', title: m.costNote }, `${m.name} (${m.min === m.max ? m.min : `${m.min}–${m.max}`})`, h('b', null, `${m.cost} pts each`))) : null,
          u.power ? h('span', { class: 'wk-psize' }, 'Power', h('b', null, u.power)) : null),
        u.gear.length ? h('div', { class: 'wk-ptier' }, h('span', { class: 'wk-dim' }, 'Wargear'), u.gear.map((g) => h('span', { class: 'wk-psize' }, g.name, h('b', null, `+${g.cost}`)))) : null);
    }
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
    if (B.family === 'aos') return u.abilities.map(aosAbility);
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
  /** An Age of Sigmar ability: when it's used, what it does. */
  function aosAbility(a) {
    return h('div', { class: 'wk-strat wk-aosab' },
      h('div', { class: 'wk-strathead' }, h('b', null, a.name), a.points ? h('span', { class: 'wk-cp' }, a.points) : null),
      h('div', { class: 'wk-dim' }, [plain(a.cond) || a.phase, a.type, a.reaction ? 'Reaction' : ''].filter(Boolean).join(' · ')),
      rich(a.desc),
      a.kw ? h('div', { class: 'wk-wkw' }, `Keywords: ${plain(a.kw)}`) : null);
  }

  function statlines(u) {
    return u.models.map((m) => h('div', { class: 'wk-statline' },
      u.models.length > 1 && m.name ? h('div', { class: 'wk-mname' }, m.name) : null,
      P.statCols.filter(([k]) => B.family !== 'aos' || k !== 'Ward' || m[k]).map(([k, label]) => stat(label, ROLL_KEYS.has(k) ? asRoll(m[k]) : m[k], SKILL_TIPS[k] ?? '')),
      m.inv ? h('div', { class: 'wk-stat wk-inv', title: plain(m.invNote) }, h('span', null, 'Invuln'), h('b', null, asRoll(m.inv))) : null,
      m.base ? h('div', { class: 'wk-base wk-dim' }, `Base: ${m.base}${m.baseNote ? ` (${plain(m.baseNote)})` : ''}`) : null));
  }

  function datasheet(u) {
    const ranged = u.weapons.filter((w) => !w.melee);
    const melee = u.weapons.filter((w) => w.melee);
    const aos = B.family === 'aos';
    return h('div', { class: 'wk-card wk-sheet' },
      h('div', { class: 'wk-sheethead' },
        h('div', null, h('h2', null, u.name), h('div', { class: 'wk-dim' }, [u.role, u.source].filter(Boolean).join(' · '), u.legends ? h('em', { class: 'wk-tag' }, 'Legends') : null)),
        u.link ? h('a', { class: 'wk-ext', href: u.link, target: '_blank', rel: 'noopener noreferrer' }, 'On Wahapedia ↗') : null),
      pointsBlock(u),
      statlines(u),
      u.damage?.length ? h('table', { class: 'wk-weapons wk-damage' },
        h('thead', null, h('tr', null, u.damage[0].map((c) => h('th', null, c === 'RemainingW' ? 'Wounds left' : c)))),
        h('tbody', null, u.damage.slice(1).map((r) => h('tr', null, r.map((c) => h('td', null, c)))))) : null,
      weaponTable(ranged, false),
      weaponTable(melee, true),
      aos && u.desc ? rich(u.desc, 'wk-sec') : null,
      u.abilities.length ? section('Abilities', aos ? h('div', { class: 'wk-strats' }, abilityList(u)) : abilityList(u)) : null,
      u.damaged ? section(`Damaged: ${u.damagedW} wounds remaining`, rich(u.damaged)) : null,
      aos && u.regOpts.length ? section('Regiment options', h('ul', { class: 'wk-opts' }, u.regOpts.map((o) => h('li', null, `${o.max === null ? 'Any' : o.min === o.max ? o.max : `${o.min}–${o.max}`} ${o.name}`)))) : null,
      aos && u.org?.length ? section('Regiment', h('ul', { class: 'wk-opts' }, u.org.map((o) => h('li', null, `${o.size} × ${o.name}`)))) : null,
      aos && u.notes ? section('Notes', rich(u.notes)) : null,
      u.options?.length ? section('Wargear options', h('ul', { class: 'wk-opts' }, u.options.map((o) => h('li', null, rich(o))))) : null,
      u.comp?.length || u.loadout ? section('Unit composition', (u.comp ?? []).map((c) => rich(c)), u.loadout ? rich(u.loadout) : null) : null,
      u.psyker ? section('Psyker', rich(u.psyker)) : null,
      u.priest ? section('Priest', rich(u.priest)) : null,
      u.transport ? section('Transport', rich(u.transport)) : null,
      u.leads?.length ? section(u.support ? 'Support: can be attached to' : 'Leader: can lead',
        u.leaderHead ? rich(u.leaderHead) : null, h('div', { class: 'wk-links' }, u.leads.map(unitLink)), u.leaderFoot ? rich(u.leaderFoot) : null) : null,
      u.ledBy?.length ? section('Can be led by', h('div', { class: 'wk-links' }, u.ledBy.map(unitLink))) : null,
      aos && u.bases?.length ? section('Base', h('div', { class: 'wk-dim' }, u.bases.join(' · '))) : null,
      section('Keywords', h('div', { class: 'wk-kws' }, u.keywords.map((k) => h('span', null, k))),
        h('div', { class: 'wk-kws wk-fkws' }, u.fkeywords.map((k) => h('span', null, k)))),
      loreSection(u));
  }

  // ---------- DETACHMENTS (40k 10th/11th) ----------
  function stratCard(s) {
    return h('div', { class: 'wk-strat' },
      h('div', { class: 'wk-strathead' }, h('b', null, s.name), h('span', { class: 'wk-cp' }, `${s.cp} CP`)),
      h('div', { class: 'wk-dim' }, [s.sub, s.type, s.turn, s.phase].filter(Boolean).join(' · ')),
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
        weaponTable(e.weapons.filter((w) => !w.melee), false),
        weaponTable(e.weapons.filter((w) => w.melee), true)))) : null,
      d.strats.length ? section('Stratagems', h('div', { class: 'wk-strats' }, d.strats.map(stratCard))) : null);
  }
  function renderDets() {
    const nav = h('div', { class: 'wk-nav' }, h('div', { class: 'wk-navlist' },
      P.detachments.map((d) => h('button', { class: `wk-navitem${d.id === selDet ? ' on' : ''}`, dataset: { pk: `d:${d.id}` }, onclick: () => { selDet = d.id; render(true); body.querySelector('.wk-main').scrollTop = 0; } },
        h('span', null, d.name, h('small', null, d.disp || d.type || '')),
        h('span', { class: 'wk-pts' }, d.dp !== null ? `${d.dp} DP` : '')))));
    const main = h('div', { class: 'wk-main' });
    add(body, h('div', { class: 'wk-cols' }, nav, main));
    const d = P.det.get(selDet);
    main.appendChild(d ? detCard(d) : h('div', { class: 'wk-card' }, h('h2', null, 'Detachments'), h('p', { class: 'wk-dim' }, B.detNote)));
  }

  // ---------- ARMY RULES ----------
  /** Items grouped under their sub-heading (e.g. Warlord traits by Chapter), each folded. */
  function groupedItems(items) {
    const groups = new Map();
    for (const it of items) {
      const g = it.group ?? '';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(it);
    }
    return [...groups].map(([g, its]) => h('div', { class: 'wk-abgroup' }, g ? h('div', { class: 'wk-sub' }, g) : null,
      its.map((it) => fold(it.name, h('div', null, it.legend ? rich(it.legend, 'wk-fluff') : null, rich(it.desc))))));
  }
  function renderRules() {
    const main = h('div', { class: 'wk-main wk-solo' });
    add(body, main);
    if (B.family === 'aos') {
      for (const g of P.groups) {
        const many = g.tables.length > 1 || g.tables[0]?.name !== g.title;
        add(main, h('div', { class: 'wk-card' }, h('h2', null, g.title),
          g.kind === 'aor' ? h('p', { class: 'wk-dim' }, 'An Army of Renown: a variant of the army with its own rules.') : null,
          g.tables.map((t) => (many ? fold(t.name, h('div', { class: 'wk-strats' }, t.items.map(aosAbility)), g.kind === 'battle') : h('div', { class: 'wk-strats' }, t.items.map(aosAbility))))));
      }
      if (!P.groups.length) add(main, h('div', { class: 'wk-card' }, h('p', { class: 'wk-dim' }, 'No faction rules in the data.')));
      return;
    }
    for (const r of P.rules) add(main, h('div', { class: 'wk-card' }, h('h2', null, `${P.name}: ${r.title.toLowerCase()}`), B.family === 'forty' ? r.items.map((it) => h('div', { class: 'wk-ability' }, h('b', null, it.name), rich(it.desc))) : groupedItems(r.items)));
    if (!P.rules.length) add(main, h('div', { class: 'wk-card' }, h('h2', null, P.name), h('p', { class: 'wk-dim' }, 'No army rules in the data.')));
    if (P.strats.length) add(main, h('div', { class: 'wk-card' }, h('h2', null, `${P.name} stratagems`), h('div', { class: 'wk-strats' }, P.strats.map(stratCard))));
    if (IDX.core.strats.length) add(main, h('div', { class: 'wk-card' }, h('h2', null, 'Core stratagems'), h('div', { class: 'wk-strats' }, IDX.core.strats.map(stratCard))));
  }

  // ---------- a keyword's rule: hover it for the rule, click it to read it in the Core rules tab ----------
  const tipEl = h('div', { class: 'wk-tip', role: 'tooltip', hidden: true });
  root.appendChild(tipEl);
  const armed = new WeakMap(); // keyword -> { book, r }
  let tipFor = null, tipTimer = 0;
  /** Make the page's new keywords links to their rules (those that have one in the core rules). */
  function armRules() {
    const ws = [...body.querySelectorAll('.wk-kwi:not([data-armed])')];
    if (!ws.length) return;
    for (const w of ws) w.dataset.armed = '1';
    const want = ed;
    loadBook(want).then((book) => {
      if (destroyed || ed !== want) return;
      for (const w of ws) {
        const r = findRule(book, w.dataset.rule);
        if (!r) continue;
        armed.set(w, { book, r });
        w.classList.add('wk-rule');
        w.tabIndex = 0;
        w.setAttribute('role', 'link');
        w.setAttribute('aria-label', `${w.textContent}: show the rule`);
      }
    }).catch(() => {}); // no core rules to hand: the keywords stay plain text
  }
  let armQueued = false;
  const arming = new MutationObserver(() => {
    if (armQueued) return;
    armQueued = true;
    queueMicrotask(() => { armQueued = false; armRules(); });
  });
  arming.observe(body, { childList: true, subtree: true });

  function showTip(w) {
    const a = armed.get(w);
    if (!a || !w.isConnected) return;
    const { book, r } = a;
    tipFor = w;
    tipEl.textContent = '';
    add(tipEl,
      h('div', { class: 'wk-tiphead' }, h('b', null, r.name), h('span', null, book.src === 'wahapedia' ? 'Core rules · Wahapedia' : 'Core rules · Games Workshop')),
      h('div', { class: `wk-rich wk-core wk-tipbody${book.src === 'wahapedia' ? '' : ' wk-pre'}` }, ruleText(book, r)),
      h('div', { class: 'wk-tipfoot' }, 'Click the keyword to open this in Core rules'));
    tipEl.hidden = false;
    // Below the keyword, or above it when there's more room there; inside the activity.
    const base = root.getBoundingClientRect(), k = w.getBoundingClientRect(), t = tipEl.getBoundingClientRect();
    const left = Math.max(8, Math.min(k.left - base.left, base.width - t.width - 8));
    const room = base.bottom - k.bottom, roomUp = k.top - base.top;
    const top = room >= t.height + 14 || room >= roomUp ? k.bottom - base.top + 6 : Math.max(8, k.top - base.top - 6 - t.height);
    tipEl.style.left = `${left}px`;
    tipEl.style.top = `${top}px`;
  }
  function hideTip() {
    clearTimeout(tipTimer);
    tipTimer = 0;
    tipFor = null;
    tipEl.hidden = true;
  }
  /** Open the keyword's rule in the Core rules tab, with a way back. */
  function openRule(w) {
    const a = armed.get(w);
    if (!a) return;
    hideTip();
    const u = tab === 'units' ? P?.unit.get(selUnit) : null;
    ruleBack = { tab, view: unitView, label: u ? u.name : tabName(tab), scroll: body.querySelector('.wk-main')?.scrollTop ?? 0 };
    ruleTarget = a.r.at;
    if (edOf(ed)?.official) coreSrc = a.book.src; // the copy the rule came from
    tab = 'core';
    tocQuery = '';
    renderTabs();
    render();
  }
  function goBack() {
    const b = ruleBack;
    if (!b) return;
    ruleBack = null;
    tab = b.tab;
    unitView = b.view;
    renderTabs();
    render();
    const m = body.querySelector('.wk-main');
    if (m) m.scrollTop = b.scroll;
  }
  const ruleOf = (e) => e.target.closest?.('.wk-rule') ?? null;
  root.addEventListener('mouseover', (e) => {
    const w = ruleOf(e);
    if (w) {
      clearTimeout(tipTimer);
      if (w !== tipFor) tipTimer = setTimeout(() => showTip(w), 150);
    } else if (tipEl.contains(e.target)) clearTimeout(tipTimer); // reading it (it scrolls)
  });
  root.addEventListener('mouseout', (e) => {
    if (!ruleOf(e) && !tipEl.contains(e.target)) return;
    const to = e.relatedTarget;
    if (to && (tipEl.contains(to) || (tipFor && tipFor.contains(to)))) return;
    clearTimeout(tipTimer);
    tipTimer = setTimeout(hideTip, 200);
  });
  root.addEventListener('focusin', (e) => { const w = ruleOf(e); if (w) { clearTimeout(tipTimer); showTip(w); } });
  root.addEventListener('focusout', (e) => { if (ruleOf(e)) hideTip(); });
  root.addEventListener('click', (e) => { const w = ruleOf(e); if (w) { e.preventDefault(); openRule(w); } });
  root.addEventListener('keydown', (e) => {
    const w = ruleOf(e);
    if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openRule(w); } else if (e.key === 'Escape' && tipFor) hideTip();
  });
  root.addEventListener('scroll', (e) => { if (!tipEl.contains(e.target)) hideTip(); }, true);

  // ---------- CORE RULES ----------
  function renderCore() {
    const want = ed;
    const official = !!edOf(ed).official;
    const src = official ? coreSrc : 'wahapedia';
    const nav = h('div', { class: 'wk-nav' });
    const main = h('div', { class: 'wk-main wk-coremain' }, h('div', { class: 'wk-dim' }, src === 'wahapedia'
      ? 'Loading the core rules… (the first time, the server fetches them from Wahapedia)'
      : 'Loading… (the first time each day, the server fetches it from Games Workshop\'s rules site)'));
    add(body, h('div', { class: 'wk-cols' }, nav, main));
    const bar = official ? h('div', { class: 'wk-srcbar' }, CORE_SOURCES.map((c) => h('button', {
      class: `wk-mini${c.id === src ? ' on' : ''}`,
      title: c.id === 'core-rules' ? 'Games Workshop\'s own copy, the official rules: every update worked in as soon as it\'s out. Where Wahapedia differs, this is right.'
        : c.id === 'update-log' ? 'What the latest update changed: errata and FAQs for the core rules and every faction'
          : 'Wahapedia\'s copy (can take a few days to catch up with an update)',
      onclick: () => { coreSrc = c.id; localStorage.setItem(CORE_SRC_KEY, coreSrc); tocQuery = ''; render(); },
    }, c.label))) : null;
    const job = src === 'wahapedia' ? loadRules(want) : loadOfficial(want, src);
    job.then(({ el, toc, version, date, url }) => {
      if (destroyed || ed !== want || tab !== 'core' || !main.isConnected) return;
      main.textContent = '';
      const title = src === 'update-log' ? `${edLabel(ed)}: update ${version}${date ? ` (${date})` : ''}`
        : `${edLabel(ed)}: core rules${src === 'core-rules' && version ? ` ${version}` : ''}`;
      const link = src === 'wahapedia'
        ? h('a', { class: 'wk-ext', href: edOf(ed).rules, target: '_blank', rel: 'noopener noreferrer' }, 'On Wahapedia (with diagrams) ↗')
        : h('a', { class: 'wk-ext', href: url, target: '_blank', rel: 'noopener noreferrer' }, 'On Games Workshop\'s site (with diagrams) ↗');
      const back = ruleBack ? h('button', { class: 'wk-mini wk-back', onclick: goBack }, `← Back to ${ruleBack.label}`) : null;
      add(main, h('div', { class: 'wk-card' },
        back || bar ? h('div', { class: 'wk-srcrow' }, back, bar) : null,
        h('div', { class: 'wk-sheethead' }, h('h2', null, title), link),
        src === 'update-log' ? h('p', { class: 'wk-dim' }, 'Errata change the rules (the official core rules already include them); FAQs answer questions about them. The army builder already goes by this update\'s army-building restrictions; datasheets, points and detachment text in the other tabs come from Wahapedia, which takes the rest in as it updates. Where they differ, this page is right.') : null,
        el));
      const search = h('input', { class: 'wk-search', type: 'search', placeholder: 'Find a rule…', value: tocQuery });
      const listEl = h('div', { class: 'wk-navlist' });
      const fill = () => {
        listEl.textContent = '';
        const q = tocQuery.trim().toLowerCase();
        for (const t of toc) {
          if (q && !t.text.toLowerCase().includes(q)) continue;
          listEl.appendChild(h('button', { class: `wk-navitem wk-toc${t.level === 3 ? ' wk-toc3' : ''}`, onclick: () => el.querySelector(`#${t.id}`)?.scrollIntoView({ block: 'start' }) }, h('span', null, t.text)));
        }
        if (!listEl.childNodes.length) listEl.appendChild(h('div', { class: 'wk-dim' }, q ? 'No heading matches.' : 'No headings found.'));
      };
      search.addEventListener('input', () => { tocQuery = search.value; fill(); });
      fill();
      add(nav, search, listEl);
      // Opened from a keyword: straight to its rule, lit up for a moment.
      const at = ruleTarget;
      ruleTarget = null;
      if (at && el.contains(at)) {
        at.scrollIntoView({ block: 'start', behavior: 'instant' });
        at.classList.add('wk-flash');
        setTimeout(() => at.classList.remove('wk-flash'), 2600);
      }
    }).catch((e) => { main.textContent = ''; add(main, ruleBack ? h('button', { class: 'wk-mini wk-back', onclick: goBack }, `← Back to ${ruleBack.label}`) : null, bar, h('div', { class: 'wk-empty' }, `Couldn't get the core rules: ${e.message}`)); });
  }

  // ---------- ARMY LISTS ----------
  const allLists = () => Object.values(S.lists).map((l) => (draft?.id === l.id ? draft : l)).sort((a, b) => (b.owner === me) - (a.owner === me) || b.updated - a.updated); // yours first, newest first
  const shown = () => (draft && draft.id === selList ? draft : S.lists[selList] ?? null);
  const listEd = (l) => l.ed ?? '40k-11';
  const readyList = (l) => ({ ...l, ed: listEd(l), units: l.units.map(fixUnit), lores: l.lores ?? {} });

  function renderLists() {
    const nav = h('div', { class: 'wk-nav' },
      h('button', { class: 'wk-btn wk-primary', onclick: newListForm }, '+ New army list'),
      h('div', { class: 'wk-navlist' }, allLists().map((l) => {
        const LP = ready.get(`${listEd(l)}/${l.faction}`);
        const LB = builderOf(listEd(l));
        return h('button', { class: `wk-navitem wk-listitem${l.id === selList ? ' on' : ''}`, dataset: { pk: `l:${l.id}` }, onclick: () => openList(l.id) },
          avatar(ctx.user(l.owner), 22),
          h('span', null, l.name, h('small', null, `${name(l.owner)} · ${edShort(listEd(l))} · ${LP?.name ?? l.faction} · ${LB.sizes[l.size]?.label ?? ''}`)),
          h('span', { class: 'wk-pts' }, `${l.pts}`));
      }), Object.keys(S.lists).length ? null : h('div', { class: 'wk-dim' }, 'No lists yet.')));
    const main = h('div', { class: 'wk-main' });
    add(body, h('div', { class: 'wk-cols' }, nav, main));
    const l = shown();
    if (!l) {
      main.appendChild(h('div', { class: 'wk-card' }, h('h2', null, 'Army lists'),
        h('p', { class: 'wk-dim' }, `Build a list with the + button. It uses the game and edition picked at the top (now ${edLabel(ed)}). ${B.intro} Everyone in this activity can see everyone's lists; only you can change yours.`)));
      return;
    }
    const keep = [listScroll.main, listScroll.nav];
    main.appendChild(h('div', { class: 'wk-dim' }, 'Loading…'));
    loadPack(listEd(l), l.faction).then((LP) => {
      if (destroyed || tab !== 'lists' || shown()?.id !== l.id || !main.isConnected) return;
      main.textContent = '';
      main.appendChild(editor(readyList(l), LP));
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
    openUnits.clear();
    const l = S.lists[id];
    draft = l && l.owner === me ? readyList(structuredClone(l)) : null;
    render();
  }

  function newListForm() {
    const nameIn = h('input', { class: 'wk-input', placeholder: 'Army name', maxLength: 60, value: '' });
    const facIn = h('select', { class: 'wk-select' }, IDX.factions.map((f) => h('option', { value: f.id, selected: f.id === P.id }, f.name)));
    const sizeIn = h('select', { class: 'wk-select' }, Object.entries(B.sizes).map(([k, s]) => h('option', { value: k, selected: k === B.defSize }, sizeLabel(s))));
    const create = () => {
      const l = { id: newId(), owner: me, name: nameIn.value.trim() || 'New army', ed, faction: facIn.value, size: sizeIn.value, dets: [], sub: null, form: null, lores: {}, units: [], notes: '', pts: 0, updated: Date.now() };
      ctx.send({ t: 'save', list: l }).then(() => openList(l.id)).catch(fail);
    };
    const main = body.querySelector('.wk-main');
    main.textContent = '';
    main.appendChild(h('div', { class: 'wk-card wk-form' }, h('h2', null, 'New army list'),
      h('div', { class: 'wk-dim' }, edLabel(ed)),
      h('label', null, 'Name', nameIn), h('label', null, 'Faction', facIn), h('label', null, B.family === 'forty' || ed === '40k-9' ? 'Battle size' : 'Points limit', sizeIn),
      h('div', { class: 'wk-row' }, h('button', { class: 'wk-btn wk-primary', onclick: create }, 'Create'), h('button', { class: 'wk-btn', onclick: () => render() }, 'Cancel'))));
    nameIn.focus();
  }

  // Your changes: re-draw, then save a moment later (one save per burst of clicks).
  let dirty = false;
  function change(fn) {
    fn(draft);
    const LP = ready.get(`${draft.ed}/${draft.faction}`);
    if (LP) draft.pts = builderOf(draft.ed).assess(draft, LP).total;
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
    loadPack(l.ed, l.faction).then((LP) => { l.pts = builderOf(l.ed).assess(l, LP).total; return ctx.send({ t: 'save', list: l }); }).catch(fail);
  }

  function editor(l, LP) {
    const mine = l.owner === me && draft?.id === l.id;
    const LB = builderOf(l.ed);
    const A = LB.assess(l, LP);
    const SZ = LB.sizes[l.size] ?? LB.sizes[LB.defSize];
    const meter = (m) => h('div', { class: `wk-meter${m.max !== null && m.v > m.max ? ' over' : ''}` }, h('span', null, m.label), h('b', null, m.max === null ? `${m.v}` : `${m.v} / ${m.max}`));
    const ro = (text) => h('span', { class: 'wk-chip on' }, text);
    const sel = (title, value, options, onPick, none) => h('select', { class: 'wk-select', title, onchange: (e) => change((d) => onPick(d, e.target.value || null)) },
      none ? h('option', { value: '' }, none) : null, options.map((o) => h('option', { value: o.id, selected: o.id === value }, o.name)));

    const extras = [];
    if (LP.subs.length) {
      extras.push(mine ? sel('Chapter or sub-faction', l.sub, LP.subs.map((s) => ({ id: s, name: s })), (d, v) => { d.sub = v; }, 'Any sub-faction') : l.sub ? ro(l.sub) : null);
    }
    if (LB.family === 'aos') {
      if (LP.formations.length) {
        const f = LP.formations.find((x) => x.id === l.form);
        extras.push(mine ? sel('Battle formation', l.form, LP.formations, (d, v) => { d.form = v; }, 'No battle formation') : f ? ro(f.name) : null);
      }
      for (const [k, label] of [['spell', 'spell lore'], ['prayer', 'prayer lore'], ['manif', 'manifestation lore']]) {
        if (!LP.lores[k].length) continue;
        const cur = LP.lores[k].find((x) => x.id === l.lores[k]);
        extras.push(mine ? sel(label, l.lores[k], LP.lores[k], (d, v) => { d.lores = { ...d.lores, [k]: v }; }, `No ${label}`) : cur ? ro(cur.name) : null);
      }
    }

    const head = h('div', { class: 'wk-card wk-listhead' },
      mine ? h('input', { class: 'wk-input wk-title', value: l.name, maxLength: 60, oninput: (e) => { draft.name = e.target.value; scheduleSave(); } }) : h('h2', null, l.name),
      h('div', { class: 'wk-dim' }, `${edLabel(l.ed)} · ${LP.name} · by ${name(l.owner)}`),
      h('div', { class: 'wk-row' },
        mine ? h('select', { class: 'wk-select', onchange: (e) => change((d) => { d.size = e.target.value; }) }, Object.entries(LB.sizes).map(([k, s]) => h('option', { value: k, selected: k === l.size }, sizeLabel(s)))) : ro(SZ.label),
        extras),
      h('div', { class: 'wk-meters' }, A.meters.map(meter)),
      h('div', { class: 'wk-row' },
        h('button', { class: 'wk-btn', onclick: () => navigator.clipboard.writeText(listText(l, LP, LB, A, edLabel(l.ed))).then(() => toast('Copied the list as text')).catch(fail) }, 'Copy as text'),
        h('button', { class: 'wk-btn', onclick: () => copyList(l) }, mine ? 'Duplicate' : 'Copy to my lists'),
        l.owner === me || ctx.me.isAdmin ? h('button', { class: 'wk-btn wk-danger', onclick: () => deleteList(l) }, 'Delete') : null));

    const issues = h('div', { class: `wk-card wk-issues${A.problems.length ? ' bad' : ' ok'}` },
      A.problems.length ? [h('b', null, `${A.problems.length} problem${A.problems.length === 1 ? '' : 's'}`), h('ul', null, A.problems.map((p) => h('li', null, p)))] : h('b', null, `Legal by ${LB.rulesName}.`),
      A.notes.length ? h('ul', { class: 'wk-dim' }, A.notes.map((n) => h('li', null, n))) : null);

    let dets = null;
    if (LB.family === 'forty') {
      const usable = LP.detachments.filter((d) => d.usable);
      const one = LB.id === 'forty10';
      dets = h('div', { class: 'wk-card' }, h('h3', null, one ? 'Detachment' : 'Detachments'),
        h('div', { class: 'wk-chips' }, (mine ? usable : usable.filter((d) => l.dets.includes(d.id))).map((d) => h('button', {
          class: `wk-chip${l.dets.includes(d.id) ? ' on' : ''}`,
          disabled: !mine,
          title: d.disp,
          onclick: () => change((x) => { x.dets = x.dets.includes(d.id) ? x.dets.filter((i) => i !== d.id) : one ? [d.id] : [...x.dets, d.id]; }),
        }, d.name, d.dp !== null ? h('small', null, ` ${d.dp} DP`) : null))),
        !l.dets.length && !mine ? h('div', { class: 'wk-dim' }, 'None picked.') : null);
    }

    const roster = h('div', { class: 'wk-card' }, h('h3', null, `Units (${l.units.length})`));
    const known = l.units.filter((u) => LP.unit.has(u.ds));
    const row = (u) => unitRow(l, LP, LB, A, u, mine);
    if (LB.family === 'aos') {
      const leaders = known.filter((u) => { const ds = LP.unit.get(u.ds); return ds.hero && !ds.ror && !ds.manif && !u.aux && !u.lead; });
      const placed = new Set();
      leaders.forEach((hh, i) => {
        const members = known.filter((u) => u.lead === hh.k);
        roster.appendChild(h('div', { class: 'wk-regiment' },
          h('div', { class: 'wk-navhead' }, `Regiment ${i + 1}${hh.warlord ? ' · General' : ''}`),
          row(hh), members.map(row)));
        placed.add(hh.k);
        for (const m of members) placed.add(m.k);
      });
      for (const [title, test] of [['Auxiliary units', (u) => u.aux], ['Regiment of Renown', (u) => LP.unit.get(u.ds).ror], ['Faction terrain', (u) => LP.unit.get(u.ds).terrain], ['Manifestations', (u) => LP.unit.get(u.ds).manif], ['Not in a regiment', () => true]]) {
        const us = known.filter((u) => !placed.has(u.k) && test(u));
        if (!us.length) continue;
        roster.appendChild(h('div', { class: 'wk-navhead' }, title));
        for (const u of us) { roster.appendChild(row(u)); placed.add(u.k); }
      }
    } else {
      for (const b of LB.buckets) {
        const us = known.filter((u) => LP.unit.get(u.ds).bucket === b);
        if (!us.length) continue;
        roster.appendChild(h('div', { class: 'wk-navhead' }, b));
        for (const u of us) roster.appendChild(row(u));
      }
    }
    for (const u of l.units.filter((x) => !LP.unit.has(x.ds))) roster.appendChild(h('div', { class: 'wk-unit wk-dim' }, 'A unit that isn\'t in the rules any more', mine ? h('button', { class: 'wk-mini', onclick: () => change((d) => { d.units = d.units.filter((x) => x.k !== u.k); }) }, 'Remove') : null));
    if (!l.units.length) roster.appendChild(h('div', { class: 'wk-dim' }, mine ? 'Add units from the list below.' : 'No units yet.'));

    const notes = mine
      ? h('div', { class: 'wk-card' }, h('h3', null, 'Notes'), h('textarea', { class: 'wk-input wk-notes', maxLength: 2000, placeholder: 'Plans, wargear choices, anything…', oninput: (e) => { draft.notes = e.target.value; scheduleSave(); } }, l.notes))
      : l.notes ? h('div', { class: 'wk-card' }, h('h3', null, 'Notes'), h('p', { class: 'wk-pre' }, l.notes)) : null;

    return h('div', { class: 'wk-editor' }, head, issues, dets, roster, mine ? addPanel(LP, LB) : null, notes);
  }

  /** A checkbox; `count` adds a number box beside it while it's ticked (how many). */
  function checkRow(label, checked, onToggle, { cost = '', count = null, max = 1, onCount = null, title = '', disabled = false } = {}) {
    return h('div', { class: `wk-checkrow${checked ? ' on' : ''}` },
      h('label', { class: 'wk-check', title }, h('input', { type: 'checkbox', checked, disabled, onchange: (e) => onToggle(e.target.checked) }), h('span', null, label)),
      cost ? h('span', { class: 'wk-pts' }, cost) : null,
      checked && count !== null && max > 1 ? h('input', { class: 'wk-input wk-num', type: 'number', min: 1, max, value: count, title: 'How many', disabled, onchange: (e) => onCount(Math.max(1, Math.min(max, Math.round(Number(e.target.value)) || 1))) }) : null);
  }

  function unitRow(l, LP, LB, A, u, mine) {
    const ds = LP.unit.get(u.ds);
    const set = (fn) => change((d) => { const x = d.units.find((y) => y.k === u.k); if (x) fn(x, d); });
    const ro = (text) => h('span', { class: 'wk-chip on' }, text);
    const controls = []; // always shown
    const picks = []; // checkboxes, in the options panel
    const chips = []; // what's ticked, shown when the panel is closed
    const modelsMax = LB.family === 'old' ? oldModels(ds, u) : LB.family === 'forty' ? (sizesOf(ds, u.ctx)[u.size]?.models ?? 1) : ds.size * (u.reinf ? 2 : 1);

    // Unit size and price list
    if (LB.family === 'forty') {
      const sizes = sizesOf(ds, u.ctx);
      if (sizes.length > 1) controls.push(mine ? h('select', { class: 'wk-select', onchange: (ev) => set((x) => { x.size = Number(ev.target.value); }) }, sizes.map((s, i) => h('option', { value: i, selected: i === u.size }, s.label))) : ro(sizes[u.size]?.label ?? ''));
      if (ds.price.ctx.length > 1) controls.push(mine ? h('select', { class: 'wk-select', title: 'Which price list', onchange: (ev) => set((x) => { x.ctx = Number(ev.target.value); x.size = 0; }) }, ds.price.ctx.map((c, i) => h('option', { value: i, selected: i === u.ctx }, c.label || 'Usual price'))) : ro(ds.price.ctx[u.ctx]?.label || 'Usual price'));
    } else if (LB.family === 'old' && ds.unitCost === null) {
      ds.models.forEach((m, i) => {
        if (m.max <= m.min) return;
        const n = Math.min(m.max, Math.max(m.min, u.mc[i] ?? m.min));
        controls.push(mine
          ? h('label', { class: 'wk-stepper', title: `${m.min}–${m.max}, ${m.cost} pts each` }, h('input', { class: 'wk-input wk-num', type: 'number', min: m.min, max: m.max, value: n, onchange: (ev) => set((x) => { x.mc = { ...x.mc, [i]: Math.max(m.min, Math.min(m.max, Math.round(Number(ev.target.value)) || m.min)) }; }) }), m.name)
          : ro(`${n} ${m.name}`));
      });
    } else if (LB.family === 'aos' && ds.reinforce) {
      controls.push(mine ? h('label', { class: 'wk-check', title: `Twice the models (${ds.size * 2}) for twice the points` }, h('input', { type: 'checkbox', checked: u.reinf, onchange: (ev) => set((x) => { x.reinf = ev.target.checked; }) }), 'Reinforced') : u.reinf ? ro('Reinforced') : null);
    }

    // Who it leads / which regiment it's in
    if (LB.family === 'forty' && ds.leads.length) {
      const bodyguards = l.units.filter((x) => x.k !== u.k && ds.leads.includes(x.ds));
      const lead = u.lead && A.names.get(u.lead);
      controls.push(mine ? h('select', { class: 'wk-select', onchange: (ev) => set((x) => { x.lead = ev.target.value || null; }) },
        h('option', { value: '' }, ds.support ? 'Not attached (must be)' : 'Not leading a unit'),
        bodyguards.map((b) => h('option', { value: b.k, selected: b.k === u.lead }, `${ds.support ? 'Supporting' : 'Leading'} ${A.names.get(b.k)}`))) : lead ? ro(`${ds.support ? 'Supporting' : 'Leading'} ${lead}`) : null);
    }
    if (LB.family === 'aos' && !ds.ror && !ds.terrain && !ds.manif) {
      const heroes = l.units.filter((x) => x.k !== u.k && LP.unit.get(x.ds)?.hero && !LP.unit.get(x.ds).ror && !x.lead && !x.aux && (x.k === u.lead || regimentSlot(LP.unit.get(x.ds), ds)));
      const label = (x) => `In ${A.names.get(x.k)}'s regiment`;
      if (!u.aux) {
        const cur = l.units.find((x) => x.k === u.lead);
        controls.push(mine ? h('select', { class: 'wk-select', title: 'Regiment', onchange: (ev) => set((x) => { x.lead = ev.target.value || null; if (x.lead) x.warlord = false; }) },
          h('option', { value: '' }, ds.hero ? 'Leads a regiment' : 'Not in a regiment'),
          heroes.map((x) => h('option', { value: x.k, selected: x.k === u.lead }, label(x)))) : cur ? ro(label(cur)) : ds.hero ? ro('Leads a regiment') : null);
      }
      controls.push(mine ? h('label', { class: 'wk-check', title: 'Not in a regiment. Each auxiliary unit after the first costs +20, +40, +60… points' }, h('input', { type: 'checkbox', checked: u.aux, onchange: (ev) => set((x) => { x.aux = ev.target.checked; if (x.aux) { x.lead = null; x.warlord = false; } }) }), 'Auxiliary') : u.aux ? ro('Auxiliary') : null);
    }

    // Warlord / general
    const canLead = LB.family === 'aos' ? ds.hero && !ds.ror && !u.lead && !u.aux : ds.character;
    if (canLead || u.warlord) {
      const word = LB.family === 'aos' ? 'General' : 'Warlord';
      controls.push(mine
        ? h('label', { class: 'wk-check' }, h('input', { type: 'checkbox', checked: !!u.warlord, onchange: (ev) => set((x, d) => { for (const y of d.units) y.warlord = false; x.warlord = ev.target.checked; if (!x.warlord) x.enh = x.enh.filter((id) => LP.enh.get(id)?.kind !== 'trait' || LB.family !== 'old'); }) }), word)
        : u.warlord ? ro(word) : null);
    }

    // Checkboxes: wargear with points
    const costed = LB.family === 'forty' ? ds.price.gear.map((g) => ({ key: g.name, name: g.name, cost: g.cost })) : LB.family === 'old' ? ds.gear.map((g) => ({ key: g.id, name: g.name, cost: g.cost })) : [];
    if (costed.length) {
      picks.push(h('div', { class: 'wk-sub' }, 'Wargear (points)'));
      for (const g of costed) {
        const n = u.gear[g.key] ?? 0;
        if (n) chips.push(`${n > 1 ? `${n}× ` : ''}${g.name}`);
        picks.push(checkRow(g.name, n > 0, (on) => set((x) => { const gear = { ...x.gear }; if (on) gear[g.key] = 1; else delete gear[g.key]; x.gear = gear; }),
          { cost: `+${g.cost}${modelsMax > 1 ? ' each' : ''}`, count: n || 1, max: Math.max(1, modelsMax), onCount: (c) => set((x) => { x.gear = { ...x.gear, [g.key]: c }; }), disabled: !mine }));
      }
    }
    // Checkboxes: the datasheet's wargear options (a record of what the unit takes)
    if (ds.options?.length) {
      picks.push(h('div', { class: 'wk-sub' }, 'Wargear options'));
      ds.options.forEach((o, i) => {
        const on = u.opts.includes(i);
        const text = oneLine(o);
        if (!text) return;
        if (on) chips.push(text.length > 48 ? `${text.slice(0, 46)}…` : text);
        picks.push(checkRow(text, on, (v) => set((x) => { x.opts = v ? [...x.opts, i] : x.opts.filter((j) => j !== i); }), { disabled: !mine }));
      });
    }
    // Checkboxes: enhancements (one per group)
    const groups = LB.enhChoices(l, LP, ds, u);
    const enhIds = new Set(groups.flatMap((g) => g.items.map((e) => e.id)));
    for (const g of groups) {
      picks.push(h('div', { class: 'wk-sub' }, g.title));
      for (const e of g.items) {
        const on = u.enh.includes(e.id);
        picks.push(checkRow(e.name, on, (v) => set((x) => { const others = x.enh.filter((id) => !g.items.some((it) => it.id === id)); x.enh = v ? [...others, e.id] : others; }),
          { cost: e.cost ? `+${e.cost}` : e.tag, title: plain(e.desc).slice(0, 400), disabled: !mine }));
      }
    }
    for (const id of u.enh) {
      const e = LP.enh.get(id);
      chips.push(e ? `${e.name}${e.cost ? ` +${e.cost}` : ''}` : 'Unknown enhancement');
      if (!enhIds.has(id) && mine) picks.push(checkRow(`${e?.name ?? 'Unknown enhancement'} (not available here)`, true, () => set((x) => { x.enh = x.enh.filter((j) => j !== id); })));
    }

    const open = openUnits.has(u.k);
    const hasPicks = picks.length > 0;
    return h('div', { class: 'wk-unit' },
      h('div', { class: 'wk-unithead' },
        h('button', { class: 'wk-link', title: 'Show the datasheet', onclick: () => showSheet(l.ed, l.faction, ds.id) }, A.names.get(u.k)),
        h('span', { class: 'wk-pts' }, `${A.cost.get(u.k)} pts`),
        hasPicks && (mine || chips.length) ? h('button', { class: `wk-mini${open ? ' on' : ''}`, title: 'Wargear and enhancements', onclick: () => { if (open) openUnits.delete(u.k); else openUnits.add(u.k); redrawList(); } }, `Options${chips.length ? ` (${chips.length})` : ''} ${open ? '▴' : '▾'}`) : null,
        mine ? h('button', { class: 'wk-mini', title: 'Add another', onclick: () => change((d) => { d.units.splice(d.units.findIndex((x) => x.k === u.k) + 1, 0, { ...structuredClone(u), k: newId(), enh: [], warlord: false, lead: LB.family === 'aos' ? u.lead : null }); }) }, '+1') : null,
        mine ? h('button', { class: 'wk-mini wk-danger', title: 'Remove', onclick: () => change((d) => { d.units = d.units.filter((x) => x.k !== u.k); for (const y of d.units) if (y.lead === u.k) y.lead = null; }) }, '×') : null),
      controls.filter(Boolean).length ? h('div', { class: 'wk-row' }, controls) : null,
      open && hasPicks ? h('div', { class: 'wk-optpanel' }, picks) : chips.length ? h('div', { class: 'wk-row wk-picked' }, chips.map((c) => h('span', { class: 'wk-chip' }, c))) : null);
  }

  function addPanel(LP, LB) {
    const box = h('div', { class: 'wk-card' }, h('h3', null, 'Add units'));
    const search = h('input', { class: 'wk-search', type: 'search', placeholder: 'Search units…', value: addQuery });
    const out = h('div', { class: 'wk-addlist' });
    const addUnit = (ds) => change((d) => {
      const u = newUnit(ds);
      if (LB.family === 'aos' && !ds.hero && !ds.ror && !ds.terrain && !ds.manif) {
        // Into the first regiment it fits that has room.
        const heroes = d.units.filter((x) => { const h_ = LP.unit.get(x.ds); return h_?.hero && !h_.ror && !x.lead && !x.aux; });
        const room = heroes.find((x) => regimentSlot(LP.unit.get(x.ds), ds) && d.units.filter((y) => y.lead === x.k && !LP.unit.get(y.ds)?.hero).length < (x.warlord ? 4 : 3));
        if (room) u.lead = room.k;
      }
      if (LB.family === 'aos' && ds.hero && !ds.ror && !d.units.some((x) => x.warlord)) u.warlord = true;
      d.units.push(u);
    });
    const fill = () => {
      out.textContent = '';
      addQuery = search.value;
      const q = addQuery.trim().toLowerCase();
      const sub = draft.sub;
      const pool = LP.units.filter((u) => (showLegends || !u.legends) && (!q || u.search.includes(q)) && (!sub || !u.sub || u.sub === sub));
      for (const b of LB.buckets) {
        const us = pool.filter((u) => u.bucket === b);
        if (!us.length) continue;
        out.appendChild(h('div', { class: 'wk-navhead' }, b));
        for (const u of us) out.appendChild(h('button', { class: 'wk-additem', onclick: () => addUnit(u) }, h('span', null, '+ ', u.name), h('span', { class: 'wk-pts' }, pts(u.from))));
      }
    };
    search.addEventListener('input', fill);
    fill();
    return add(box, search, out);
  }

  async function showSheet(listEdId, factionId, id) {
    flushSave();
    tab = 'units';
    selUnit = id;
    if (ed !== listEdId) {
      localStorage.setItem(FACTION_KEY + listEdId, factionId);
      await openEdition(listEdId);
      selUnit = id;
      render();
      return;
    }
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

  // ---------- where everyone is ----------
  const others = new Map(); // uid -> { ed, f, tab, item, label, at }
  const SEEN_FOR = 75_000; // forget someone not heard from in this long (everyone re-says every 25 s)
  let following = null; // the uid you're following, if any
  let jumping = false; // going to someone: our own moves don't count as wandering off
  let lastSent = '', announceTimer = 0;
  const TAB_IDS = new Set(['units', 'dets', 'rules', 'core', 'lists']);
  const tabName = (k) => tabs().find(([t]) => t === k)?.[1] ?? k;

  /** Where you are, for everyone else. */
  function where() {
    const item = tab === 'units' ? selUnit : tab === 'dets' ? selDet : tab === 'lists' ? selList : tab === 'core' && edOf(ed)?.official ? coreSrc : null;
    const what = tab === 'units' ? P?.unit.get(selUnit)?.name : tab === 'dets' ? P?.det.get(selDet)?.name
      : tab === 'lists' ? (shown()?.name ? `“${shown().name}”` : null) : tab === 'core' && edOf(ed)?.official ? CORE_SOURCES.find((c) => c.id === coreSrc)?.label : null;
    const label = [edShort(ed), tab === 'lists' || tab === 'core' ? null : P?.name, tabName(tab), what].filter(Boolean).join(' · ');
    return { ed, f: P?.id ?? null, tab, item: item ?? null, label };
  }
  const sameView = (a, b) => a.ed === b.ed && a.tab === b.tab && (a.item ?? null) === (b.item ?? null) && (a.tab === 'lists' || a.tab === 'core' || a.f === b.f);

  /** Tell everyone where you are (soon, once things settle; force: even if it hasn't changed). */
  function announce(force = false, hello = false) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      if (destroyed || !EDS.length || !IDX) return;
      const v = where();
      // Following someone and you went somewhere else yourself: stop following.
      if (following && !jumping) { const o = others.get(following); if (o && !sameView(v, o)) setFollowing(null); }
      const key = JSON.stringify(v);
      if (!force && key === lastSent) return;
      lastSent = key;
      ctx.ephemeral?.({ t: 'view', ...v, ...(hello ? { hello: 1 } : {}) });
    }, force ? 0 : 150);
  }
  const heartbeat = setInterval(() => announce(true), 25_000);

  const str = (x, max) => (typeof x === 'string' && x.length <= max ? x : null);
  ctx.onEphemeral?.((data, from) => {
    if (!data || from === me) return;
    if (data.t === 'bye') { others.delete(from); if (following === from) setFollowing(null); paintPresence(); return; }
    if (data.t !== 'view') return;
    const v = { ed: str(data.ed, 20), f: str(data.f, 20), tab: TAB_IDS.has(data.tab) ? data.tab : null, item: str(data.item, 80), label: str(data.label, 200) ?? '', at: Date.now() };
    if (!v.ed || !v.tab) return;
    const before = others.get(from);
    others.set(from, v);
    if (data.hello) setTimeout(() => announce(true), 200 + Math.random() * 400); // someone arrived: say where you are
    if (following === from && (!before || !sameView(before, v))) goTo(v);
    paintPresence();
  });

  /** Go to where someone is. */
  let jumpTo = null;
  async function goTo(v) {
    jumpTo = v;
    if (jumping) return; // the latest one is taken when the current jump ends
    jumping = true;
    try {
      while (jumpTo) {
        const t = jumpTo;
        jumpTo = null;
        if (!edOf(t.ed)) break;
        flushSave();
        if (t.tab === 'units') selUnit = t.item;
        if (t.tab === 'dets') selDet = t.item;
        if (t.tab === 'core' && CORE_SOURCES.some((c) => c.id === t.item)) coreSrc = t.item;
        tab = t.tab;
        ruleBack = null;
        if (t.ed !== ed) {
          if (t.f) localStorage.setItem(FACTION_KEY + t.ed, t.f);
          await openEdition(t.ed);
        } else if (t.f && P?.id !== t.f && t.tab !== 'lists' && t.tab !== 'core') {
          renderTabs();
          await openFaction(t.f);
        }
        if (destroyed) return;
        if (t.tab === 'units') selUnit = t.item;
        if (t.tab === 'dets') selDet = t.item;
        if (t.tab === 'lists' && t.item && S.lists[t.item]) { tab = 'lists'; renderTabs(); openList(t.item); } else { renderTabs(); render(); }
      }
    } finally {
      jumping = false;
      announce();
    }
  }

  function setFollowing(uid) {
    following = uid;
    if (uid && others.has(uid)) goTo(others.get(uid));
    paintPresence();
  }

  /** Avatars on the tabs and on what others are looking at, and the faces in the header. in: just this part of the page. */
  function paintPresence(within = root) {
    const now = Date.now();
    for (const [uid, o] of others) if (now - o.at > SEEN_FOR) { others.delete(uid); if (following === uid) following = null; }
    for (const el of within.querySelectorAll('.wk-ghosts')) el.remove();
    for (const el of within.querySelectorAll('.wk-seen')) { el.classList.remove('wk-seen'); el.style.removeProperty('--c'); }
    const mark = (el, uid) => {
      if (!el) return;
      let box = el.querySelector(':scope > .wk-ghosts');
      if (!box) { box = h('span', { class: 'wk-ghosts' }); el.appendChild(box); }
      const u = ctx.user(uid);
      if (!el.classList.contains('wk-seen')) { el.classList.add('wk-seen'); el.style.setProperty('--c', u?.color ?? '#c9ad72'); }
      box.appendChild(h('span', { class: 'wk-ghost', title: `${name(uid)} is here` }, avatar(u, 16)));
    };
    for (const [uid, o] of others) {
      if (o.ed !== ed) continue;
      const sameFaction = o.tab === 'lists' || o.tab === 'core' || o.f === P?.id;
      if (within === root && sameFaction) mark(tabsEl.querySelector(`[data-tab="${o.tab}"]`), uid);
      if (o.tab !== tab || !sameFaction || !o.item) continue;
      const pk = o.tab === 'units' ? 'u' : o.tab === 'dets' ? 'd' : o.tab === 'lists' ? 'l' : null;
      if (pk) mark(within.querySelector(`[data-pk="${CSS.escape(`${pk}:${o.item}`)}"]`), uid);
    }
    if (within === root) paintCrew();
  }

  // The faces at the right of the header, and the card they open: who's here and where.
  let crewOpen = false;
  const colorOf = (uid) => ctx.user(uid)?.color ?? '#c8a45a';
  function paintCrew() {
    crewEl.textContent = '';
    crewEl.hidden = !others.size;
    if (!others.size) { crewOpen = false; return; }
    const people = [...others];
    if (following) {
      add(crewEl, h('button', { class: 'wk-followchip', style: { '--c': colorOf(following) }, title: 'You go wherever they go. Click to stop following.', onclick: () => setFollowing(null) },
        h('span', { class: 'wk-followdot' }), 'Following ', h('b', null, name(following)), h('span', { class: 'wk-followx' }, '✕')));
    }
    const shown = people.slice(0, 4);
    add(crewEl, h('button', {
      class: `wk-faces${crewOpen ? ' on' : ''}`,
      title: `Here with you: ${people.map(([uid]) => name(uid)).join(', ')}`,
      onclick: (e) => { e.stopPropagation(); crewOpen = !crewOpen; paintCrew(); },
    }, shown.map(([uid]) => h('span', { class: `wk-face${uid === following ? ' on' : ''}`, style: { '--c': colorOf(uid) } }, avatar(ctx.user(uid), 24))),
    people.length > shown.length ? h('span', { class: 'wk-facemore' }, `+${people.length - shown.length}`) : null));
    if (!crewOpen) return;
    add(crewEl, h('div', { class: 'wk-crewcard', onclick: (e) => e.stopPropagation() },
      h('div', { class: 'wk-crewhead' }, `Here with you · ${people.length}`),
      people.map(([uid, o]) => {
        const [edPart, ...rest] = o.label.split(' · ');
        const on = following === uid;
        return h('div', { class: `wk-crewrow${on ? ' on' : ''}`, style: { '--c': colorOf(uid) } },
          h('span', { class: 'wk-face' }, avatar(ctx.user(uid), 30)),
          h('div', { class: 'wk-crewwho' },
            h('div', { class: 'wk-crewname' }, name(uid), edPart ? h('span', { class: 'wk-crewed' }, edPart) : null),
            h('div', { class: 'wk-crewwhere' }, rest.length ? rest.join(' › ') : 'Just arrived')),
          h('div', { class: 'wk-crewact' },
            h('button', { class: 'wk-mini', title: `Go to what ${name(uid)} is looking at, once`, onclick: () => { crewOpen = false; if (on) setFollowing(null); goTo(o); paintCrew(); } }, 'Go there'),
            h('button', { class: `wk-mini${on ? ' on' : ''}`, title: on ? 'Stop following' : `Go wherever ${name(uid)} goes, until you go somewhere yourself`, onclick: () => { crewOpen = false; setFollowing(on ? null : uid); } }, on ? 'Following' : 'Follow')));
      }),
      h('div', { class: 'wk-crewfoot' }, 'Following takes you wherever they go, until you move yourself.')));
  }
  const closeCrew = () => { if (crewOpen) { crewOpen = false; paintCrew(); } };
  const onKey = (e) => { if (e.key === 'Escape') closeCrew(); };
  document.addEventListener('click', closeCrew);
  document.addEventListener('keydown', onKey);
  const presenceTimer = setInterval(() => paintPresence(), 10_000);

  // ---------- start ----------
  load('/api/wh/editions').then((eds) => {
    if (destroyed) return;
    EDS = eds;
    const games = [...new Set(EDS.map((e) => e.game))];
    for (const g of games) edSel.appendChild(h('optgroup', { label: g }, EDS.filter((e) => e.game === g).map((e) => h('option', { value: e.id }, `${e.game.includes('Sigmar') ? 'Age of Sigmar' : '40k'} · ${e.edition}`))));
    openEdition(ed).then(() => announce(true, true)); // arrived: say where, and ask where everyone is
  }).catch((e) => say(`Couldn't get the rules: ${e.message}`));

  return {
    destroy() {
      destroyed = true;
      arming.disconnect();
      hideTip();
      flushSave();
      clearInterval(heartbeat);
      clearInterval(presenceTimer);
      clearTimeout(announceTimer);
      document.removeEventListener('click', closeCrew);
      document.removeEventListener('keydown', onKey);
      closeLightbox();
      root.remove();
    },
  };
}
