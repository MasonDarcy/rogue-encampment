import { h } from '../util.js';

/**
 * 40,000: the rules behind a datasheet's keywords (used by w40k.js). A weapon's [PISTOL],
 * [SUSTAINED HITS 1] or [ANTI-INFANTRY 4+], an Age of Sigmar weapon's Crit (Mortal), an old
 * edition's Rapid Fire 2: each is a rule in the edition's core rules. ruleBook() reads the core
 * rules (as coreRules() in w40kHtml.js made them) into a look-up, findRule() finds a keyword's
 * rule in it and ruleText() copies the rule's text out, for the keyword's hover window.
 *
 * A rule is a heading and what's under it, up to the next heading as big ("24.27 - [PISTOL]" in
 * Games Workshop's 11th edition rules, "Pistol" in Wahapedia's), or a table cell that starts
 * with its name in bold ("Crit (Mortal): ..." in Age of Sigmar's weapon abilities).
 */

const norm = (s) => s.toUpperCase().replace(/[‐-―−]/g, '-').replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();
// "24.27 - [PISTOL]", "3. Weapons 02.04", "20.0 Weapon Abilities": the rule's name alone.
const nameOf = (s) => norm(s.replace(/^\s*\d[\d.]*\s*(-\s*)?/, '').replace(/\s+\d{2}(\.\d{2})*\s*$/, ''));

/** The rules in a core rules page: { el, rules: Map(name -> { name, at, end, cell }) }. */
export function ruleBook(el) {
  const rules = new Map();
  const put = (key, r) => { if (key.length >= 3 && !rules.has(key)) rules.set(key, r); };
  const heads = [...el.querySelectorAll('h1, h2, h3, h4')];
  const level = (x) => Number(x.tagName[1]);
  heads.forEach((hd, i) => {
    const key = nameOf(hd.textContent);
    if (!key) return;
    let end = null;
    for (let j = i + 1; j < heads.length && !end; j++) if (level(heads[j]) <= level(hd)) end = heads[j];
    const r = { name: hd.textContent.replace(/\s+/g, ' ').trim().replace(/^\d[\d.]*\s*-\s*/, ''), at: hd, end, cell: false };
    put(key, r);
    if (/ WEAPONS$/.test(key)) put(key.replace(/ WEAPONS$/, ''), r); // 9th: "Blast Weapons" is Blast
  });
  // Lists of abilities, each "<b>Name:</b> what it does" (Age of Sigmar's weapon abilities).
  let n = 0;
  for (const cell of el.querySelectorAll('td, li')) {
    const b = cell.firstElementChild;
    if (!b || !/^(B|STRONG)$/.test(b.tagName) || cell.textContent.trimStart().indexOf(b.textContent.trim()) !== 0) continue;
    const t = b.textContent.replace(/\s+/g, ' ').trim();
    if (!t.endsWith(':') || t.length > 40) continue;
    if (!cell.id) cell.id = `wk-rc-${++n}`;
    put(nameOf(t.slice(0, -1)), { name: t.slice(0, -1), at: cell, end: null, cell: true });
  }
  return { el, rules };
}

/**
 * The rule a keyword is about, or null: the longest start of it that's a rule's name, so
 * "SUSTAINED HITS 1" is Sustained Hits, "Rapid Fire 2" Rapid Fire and "ANTI-INFANTRY 4+" Anti
 * (Age of Sigmar's "Anti-INFANTRY (+1 Rend)" is its "Anti-X (+1 Rend)").
 */
export function findRule(book, text) {
  const words = norm(text).replace(/\*+$/, '').split(' ').filter(Boolean);
  for (let n = words.length; n > 0; n--) {
    const k = words.slice(0, n).join(' ');
    for (const c of [k, k.replace(/^ANTI-\S+/, 'ANTI-X'), k.replace(/^ANTI-\S+/, 'ANTI')]) {
      const r = book.rules.get(c);
      if (r) return r;
    }
  }
  return null;
}

/** A copy of the rule's text (without its heading), for the hover window. */
export function ruleText(book, r) {
  const out = h('div', null);
  if (r.cell) {
    for (const n of r.at.childNodes) out.appendChild(n.cloneNode(true));
  } else {
    const range = document.createRange();
    range.setStartAfter(r.at);
    if (r.end) range.setEndBefore(r.end);
    else range.setEnd(book.el, book.el.childNodes.length);
    out.appendChild(range.cloneContents());
  }
  for (const x of out.querySelectorAll('[id]')) x.removeAttribute('id'); // the page's own copy keeps them
  return out;
}
