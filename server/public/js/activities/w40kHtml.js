import { h } from '../util.js';

/**
 * 40,000: Wahapedia's HTML, made safe to show (used by w40k.js).
 *
 * The rules text comes with HTML in it, and the core rules are a whole Wahapedia page (or, for 11th
 * edition, Games Workshop's own page, already cut down by the server: src/wahapedia/official.js). Nothing of
 * theirs is put in the page as it is: copyNodes() rebuilds it from scratch, keeping only plain
 * formatting tags (no links, pictures, attributes, styles or scripts) and turning a few of their
 * classes into ours.
 */

const KEEP = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'BR', 'P', 'UL', 'OL', 'LI', 'SPAN', 'DIV', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'H4', 'H5', 'SUP', 'SUB']);
const HEADINGS = new Set(['H1', 'H2', 'H3']);
const DROP = new Set(['SCRIPT', 'STYLE', 'IMG', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEMPLATE', 'LINK', 'META', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'VIDEO', 'AUDIO', 'SOURCE', 'NOSCRIPT', 'CANVAS']);

const OURS = new Set(['wk-k', 'wk-fluff', 'wk-sub', 'wk-faq', 'wk-errata', 'wk-box', 'wk-red', 'wk-mode']);
function classFor(c) {
  if (OURS.has(c)) return c; // set by our server (official.js)
  if (/\bkwb\b|\bkwbu\b/.test(c)) return 'wk-k';
  if (/ShowFluff|legend/.test(c)) return 'wk-fluff';
  if (/dsHeader|HeadBlock|str11Name|abHeader|faq_Q\b/.test(c)) return 'wk-sub';
  if (/\bfaq\b|errata\b|faqErrataSpoilerBody/.test(c)) return 'wk-faq';
  if (/frame|Corner|abWrap/.test(c)) return 'wk-box';
  if (/redfont|redPad/.test(c)) return 'wk-red';
  return '';
}

/** Copy `from`'s children into `to`, keeping only safe formatting. headings: keep H1–H3 too (the core rules). */
function copyNodes(from, to, headings = false) {
  for (const n of from.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) { to.appendChild(document.createTextNode(n.nodeValue)); continue; }
    if (n.nodeType !== Node.ELEMENT_NODE || DROP.has(n.tagName)) continue;
    const tag = HEADINGS.has(n.tagName) ? (headings ? n.tagName : 'H4') : n.tagName;
    if (!KEEP.has(tag) && !HEADINGS.has(tag)) { copyNodes(n, to, headings); continue; } // a link or an unknown wrapper: keep its text
    const el = document.createElement(tag.toLowerCase());
    const cls = classFor(n.getAttribute('class') ?? '');
    if (cls) el.className = cls;
    copyNodes(n, el, headings);
    to.appendChild(el);
  }
}

export function rich(html, cls = '') {
  const out = h('div', { class: `wk-rich ${cls}` });
  if (html) copyNodes(new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body, out);
  return out;
}
export const plain = (html) => (html ? new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body.textContent.replace(/\s+/g, ' ').trim() : '');
/** One line of text, list items kept apart: "one of the following: 1 plasma pistol; 1 power fist". */
export const oneLine = (html) => plain((html ?? '').replace(/<li\b/gi, ' $&').replace(/<\/li>/gi, '; </li>').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, ' $&')).replace(/;\s*$/, '').replace(/:\s*;/g, ':');

// The site's own parts of a core rules page: menus, ads, share buttons, hidden tooltips, its contents list.
const JUNK = ['.noprint', '[class*="SiteHeader"]', '[class*="NavWrapper"]', '[class*="NavDropdown"]', '[class*="NavBtn"]', '.armylist_header',
  '.tooltip_templates', '[class*="page_ads"]', '[class*="page_breaker"]', '.social_buttons', '[class*="contents"]', '[class*="Contents"]',
  '.btnFaqErrataToggle', '.FaqErrataToggleText', '.faqErrataEye', '[class*="ShowLegendary"]', '[class*="ya-site"]', '[class*="ezoic"]',
  '[id*="ezoic"]', '[id*="yandex"]', '#siteNav', '.btnShowHistory', '.page_header', '.checkmark', '.ctrlSelect', '[style*="display:none"]',
  '[style*="display: none"]', 'nav', 'header', 'footer'];

/**
 * The core rules out of a Wahapedia page: { el, toc: [{ id, level, text }] }. Headings get ids of
 * ours (wk-r-N) for the contents list. pre: the text's line breaks are part of it (GW's pages).
 */
export function coreRules(html, { pre = false } = {}) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const root = doc.querySelector('#wahMainContent') ?? doc.querySelector('#wrapper') ?? doc.body;
  for (const sel of JUNK) for (const el of root.querySelectorAll(sel)) el.remove();
  // The site's own contents box: a block that's nearly all links to places on the page (we make our own).
  for (const box of root.querySelectorAll('div, table, ul')) {
    if (!box.isConnected) continue;
    const links = box.querySelectorAll('a[href*="#"]');
    if (links.length < 8) continue;
    const linkText = [...links].reduce((s, a) => s + a.textContent.trim().length, 0);
    if (linkText > 0.6 * box.textContent.replace(/\s+/g, '').length) box.remove();
  }
  const books = root.querySelector('#Books'); // the "Books" list of rulebooks at the top
  if (books) {
    const isRules = (el) => /^H[1-3]$/.test(el.tagName) || el.querySelector('h1, h2, h3');
    while (books.nextElementSibling && !isRules(books.nextElementSibling)) books.nextElementSibling.remove();
    books.remove();
  }
  const el = h('div', { class: `wk-rich wk-core${pre ? ' wk-pre' : ''}` });
  copyNodes(root, el, true);
  const toc = [];
  let n = 0;
  for (const hd of el.querySelectorAll('h1, h2, h3')) {
    const text = hd.textContent.replace(/\s+/g, ' ').trim();
    if (!text) { hd.remove(); continue; }
    hd.id = `wk-r-${++n}`;
    if (hd.tagName === 'H1' || /^(FAQ|Errata|FAQ & Errata)$/i.test(text)) continue;
    const prev = toc.at(-1);
    if (hd.tagName === 'H3' && prev?.level === 2 && prev.text.replace(/^\d+\.\s*/, '').toLowerCase() === text.toLowerCase()) continue; // "01. Core Concepts", then "Core Concepts"
    toc.push({ id: hd.id, level: hd.tagName === 'H2' ? 2 : 3, text });
  }
  return { el, toc };
}
