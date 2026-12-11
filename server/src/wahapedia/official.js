/**
 * 40,000: Games Workshop's own rules site for an edition (11th edition: 40k-rules.warhammer-community.com).
 *
 * GW publishes the core rules there with every update already worked in (errata and FAQs in
 * place), plus an update log of what the latest update changed. Wahapedia's core rules page can
 * lag behind an update by days, so for 11th edition the Core rules tab can show GW's copy too.
 *
 * The pages are server-rendered (the text is in the HTML). officialPage() cuts a page down to its
 * rules: no scripts, buttons, pictures or menus, no attributes, and only a few classes of ours
 * (FAQ and errata boxes, stratagem boxes, sub-headings), which the page's HTML cleaner keeps
 * (public/js/activities/w40kHtml.js). Headings are shifted so sections and rules make the
 * contents list: h2 for a section, h3 for a rule.
 */

export const OFFICIAL_PAGES = {
  'core-rules': { path: 'core-rules', title: 'Core rules' },
  'update-log': { path: 'update-log', title: 'Update log' },
};

const decode = (s) => s.replace(/&#x27;/g, '\'').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/** Our class for one of the site's class lists ('' for none). */
function classFor(c) {
  if (/border-t-purple-/.test(c)) return 'wk-faq';
  if (/border-t-orange-/.test(c)) return 'wk-errata';
  if (/border-t-green-/.test(c)) return 'wk-box';
  if (/bg-teal-/.test(c)) return 'wk-mode';
  if (/\btext-xl\b/.test(c) && /\bfont-bold\b/.test(c)) return 'wk-sub';
  return '';
}

// An opening tag, attributes quoted (Tailwind class lists can hold a ">").
const TAG = /<([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;

/**
 * { version, date, html } out of one of the site's pages: version "v1.7", date the update's date
 * where the page says it ("December 9, 2026"), html the rules only.
 */
export function officialPage(page, kind) {
  let body = page.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? page;
  const version = body.match(/<h2[^>]*>\s*(v\d+(?:\.\d+)*)\s*<\/h2>/)?.[1] ?? '';
  body = body
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/<button\b[\s\S]*?<\/button>/gi, '')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  // The rules: from the page's title heading to the end of <main>.
  const start = body.search(kind === 'update-log' ? /<h1[^>]*>\s*UPDATE LOG\s*<\/h1>/i : /<h1[^>]*>\s*CORE RULES\s*<\/h1>/i);
  if (start < 0) throw new Error('the page has changed: no rules found in it');
  const end = body.indexOf('</main>', start);
  let html = body.slice(start, end < 0 ? undefined : end).replace(/^<h1[^>]*>[\s\S]*?<\/h1>/i, '');
  html = html
    .replace(/<(img|input|source|picture|iframe|select|option|textarea|a)\b[^>]*\/?>/gi, '') // links keep their text
    .replace(/<\/(a|picture|select|option|textarea|iframe)>/gi, '')
    .replace(TAG, (_m, tag, attrs, self) => {
      const cls = classFor(decode(attrs.match(/\sclass\s*=\s*"([^"]*)"/)?.[1] ?? ''));
      return `<${tag.toLowerCase()}${cls ? ` class="${cls}"` : ''}${self ? ' /' : ''}>`;
    });
  let date = '';
  if (kind === 'update-log') {
    // "v1.7 - December 9, 2026" is the update's title; the rest: h3 a part (Core Rules, a faction),
    // h2 a book, h3 Errata / FAQs.
    const title = html.match(/<h2>\s*(v[\d.]+)\s*-\s*([^<]+?)\s*<\/h2>/);
    if (title) { date = title[2]; html = html.replace(title[0], ''); }
    html = html
      .replace(/<h3>(\s*(?:Errata|FAQs?|Designer[’']?s Commentary)\s*)<\/h3>/gi, '<h5>$1</h5>')
      .replace(/<h2>([\s\S]*?)<\/h2>/g, '<h4>$1</h4>')
      .replace(/<h3>([\s\S]*?)<\/h3>/g, '<h2>$1</h2>')
      .replace(/<h4>([\s\S]*?)<\/h4>/g, '<h3>$1</h3>')
      .replace(/<h5>([\s\S]*?)<\/h5>/g, '<h4>$1</h4>');
  } else {
    // h1 "01. Core Concepts" a section, h2 "01.01 - Armies" a rule, h3 "01.01.01 - You" a part of one.
    html = html
      .replace(/<h3>([\s\S]*?)<\/h3>/g, '<h4>$1</h4>')
      .replace(/<h2>([\s\S]*?)<\/h2>/g, '<h3>$1</h3>')
      .replace(/<h1>([\s\S]*?)<\/h1>/g, '<h2>$1</h2>');
  }
  // Empty wrappers left behind.
  for (let i = 0; i < 3; i++) html = html.replace(/<(div|span)>\s*<\/\1>/g, '');
  return { version, date, html };
}

const textOf = (html) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

/**
 * The army-building restrictions in an update log, for the army builder, which takes them over
 * Wahapedia's wording (GW's site is the official source):
 *   noEnh: [{ unit, ability }]  units that can't be given enhancements ("A Class of Their Own")
 *   dets:  [{ name, noWarlord, ownEnh }]  detachment rules GW rewrote with a restriction in them:
 *          the keyword whose models can't be the Warlord, and the keyword whose units can only
 *          take this detachment's enhancements (null: not in the new wording; an errata entry
 *          can rewrite just one section of a rule, so a missing one doesn't clear Wahapedia's)
 */
export function restrictionsOf(html) {
  const out = { noEnh: [], dets: [] };
  const entry = /<div class="wk-errata"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/div>/g;
  for (const [, head, body] of html.matchAll(entry)) {
    const where = textOf(head);
    const text = textOf(body);
    const ability = text.match(/^Add new ability:\s*'?\s*([^:]+?):\s*This unit cannot be given (?:an |any )?enhancements?/i)?.[1];
    if (ability) { out.noEnh.push({ unit: where.split(',')[0].trim(), ability: ability.trim() }); continue; }
    const det = where.match(/^(.+?) Detachment,/)?.[1];
    if (det && /Detachment Rule/i.test(where) && /^Change to:/i.test(text)) {
      const noWarlord = text.match(/cannot select an? ([A-Z][A-Z' -]*[A-Z]) model to be your WARLORD/)?.[1] ?? null;
      const ownEnh = text.match(/([A-Z][A-Z' -]*[A-Z]) units can only (?:contain|be given|take) enhancements (?:taken )?from this detachment/)?.[1] ?? null;
      if (noWarlord || ownEnh) out.dets.push({ name: det.trim(), noWarlord, ownEnh });
    }
  }
  return out;
}
