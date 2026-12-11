import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR } from '../config.js';
import { requireAuth } from '../auth.js';
import { UA } from './csv.js';

/**
 * 40,000: lore and pictures for a unit, from the fan wikis on Fandom (the Warhammer 40k Wiki and
 * the Age of Sigmar Lore Wiki), for the Lore and Images tabs of a unit.
 *
 * Wahapedia's data has a line or two of lore per datasheet but no pictures. The wikis have an
 * article for most units, with pictures of the models and art. The server finds the article
 * (an article or redirect with the unit's name; else the wiki's search, keeping the first result
 * that shares a word with the unit's name), keeps a copy for two weeks, and
 * passes the pictures through itself: the page's CSP only allows pictures from here, and friends'
 * addresses never reach Fandom. The page cleans the article up (w40k.js).
 *
 * A unit with no article of its own (a newer character, say) often turns up in another one: then
 * the first of the likely articles whose text names the unit comes back with mention: the words
 * to look for, and the page shows just the parts of it about the unit. Failing that, the faction's
 * own article comes back with faction: true, so there's still lore (the page says whose it is).
 *
 * Routes (signed in):
 *   GET /api/wh/lore/:game?name=&faction=   game 40k or aos: the unit's article, found by name
 *   GET /api/wh/lore/:game?title=           a given article (the "not this one?" choices)
 *   GET /api/wh/lore/:game?q=               search the wiki: { suggestions }
 *     -> { found, title, url, wiki, license, html, images: [{ key, thumb, full, w, h }], suggestions, mention?, faction? }
 *   GET /api/wh/loreimg?u=                  one of those pictures (thumb/full are already these links)
 */

export const WIKIS = {
  '40k': { api: 'https://warhammer40k.fandom.com/api.php', page: 'https://warhammer40k.fandom.com/wiki/', name: 'Warhammer 40k Wiki', path: '/warhammer40k/' },
  aos: { api: 'https://ageofsigmar.fandom.com/api.php', page: 'https://ageofsigmar.fandom.com/wiki/', name: 'Age of Sigmar Lore Wiki', path: '/age-of-sigmar/' },
};
const LICENSE = 'CC BY-SA 3.0';
const IMG_HOST = 'static.wikia.nocookie.net';
const KEEP_FOR = 14 * 24 * 3600 * 1000;
const ROOT = path.join(DATA_DIR, 'wahapedia', 'lore');
const IMG_DIR = path.join(DATA_DIR, 'wahapedia', 'lore-img');
const MAX_IMG = 6 * 1024 * 1024;
const MAX_IMAGES = 40; // the article's pictures, up to this many (it's for the group, not published)

const hash = (s) => crypto.createHash('sha1').update(s).digest('hex');
const memo = new Map(); // key -> { at, value } (also on disk)

/** A kept answer for key, or a fresh one from make() (kept two weeks, in memory and on disk). */
async function kept(key, make) {
  const file = path.join(ROOT, `${hash(key)}.json`);
  let hit = memo.get(key);
  if (!hit) { try { hit = JSON.parse(fs.readFileSync(file, 'utf8')); memo.set(key, hit); } catch { /* not kept */ } }
  if (hit && Date.now() - hit.at < KEEP_FOR) return hit.value;
  try {
    const value = await make();
    const entry = { at: Date.now(), value };
    memo.set(key, entry);
    if (memo.size > 500) memo.delete(memo.keys().next().value);
    fs.mkdirSync(ROOT, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(entry));
    return value;
  } catch (e) {
    if (hit) return hit.value; // the wiki is down: the old copy will do
    throw e;
  }
}

async function wikiApi(w, params) {
  const url = `${w.api}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`;
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`the wiki said ${res.status}`);
  return res.json();
}

const search = (w, q) => wikiApi(w, { action: 'query', list: 'search', srsearch: q, srlimit: '8' }).then((j) => (j.query?.search ?? []).map((x) => x.title));

// Words that say nothing about which unit it is, or are shared by too many (Guard, Lord, Knight).
const FILLER = new Set(['squad', 'squads', 'unit', 'units', 'with', 'the', 'and', 'of', 'on', 'in', 'pattern', 'battle', 'team', 'band',
  'guard', 'guards', 'lord', 'lords', 'knight', 'knights', 'warrior', 'warriors', 'champion', 'champions', 'retinue', 'host', 'command', 'sister', 'sisters']);
const words = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
  .filter((x) => x.length >= 3 && !FILLER.has(x)).map((x) => x.replace(/(?<=...)s$/, '')); // plurals: Warriors, Battlesuits
const related = (name, title) => { const a = new Set(words(name)); return words(title.replace(/\(.*?\)/g, ' ')).some((x) => a.has(x)); };
/** The words that pick the unit out in another article's text ("vahl", "stormdrake"). */
const telling = (name) => [...new Set(words(name).filter((x) => x.length >= 4))];
const textOf = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').toLowerCase();

/** The article with this title (or a redirect to one), or null: Intercessor Squad -> Intercessor. */
async function titled(w, ...names) {
  const j = await wikiApi(w, { action: 'query', titles: [...new Set(names)].join('|'), redirects: '1' });
  return (j.query?.pages ?? []).find((p) => !p.missing && !p.invalid)?.title ?? null;
}
// Titles that start like the unit's name (the wiki's own suggestions as you type).
const titlesLike = (w, q) => wikiApi(w, { action: 'opensearch', search: q, limit: '6' }).then((j) => j[1] ?? []).catch(() => []);

/** The unit's article title, or null, and other likely articles. */
async function find(w, name, faction) {
  const exact = await titled(w, name, name.replace(/s$/, '')).catch(() => null);
  const hits = [...new Set([...(await search(w, name)), ...(await titlesLike(w, name))])];
  let title = exact ?? hits.find((t) => related(name, t)) ?? null;
  let more = hits;
  if (!title && faction) {
    more = await search(w, `${name} ${faction}`);
    title = more.find((t) => related(name, t)) ?? null;
  }
  const suggestions = [...new Set([...hits, ...more])].filter((t) => t !== title).slice(0, 8);
  return { title, suggestions };
}

const scaled = (url, width) => (/\/scale-to-width-down\/\d+/.test(url) ? url.replace(/\/scale-to-width-down\/\d+/, `/scale-to-width-down/${width}`)
  : url.replace(/\/revision\/latest(?=\?|$)/, `/revision/latest/scale-to-width-down/${width}`));
const proxied = (url) => `/api/wh/loreimg?u=${encodeURIComponent(url)}`;

/** One article: its HTML (as the wiki renders it; the page cleans it) and its pictures. */
async function article(w, title) {
  const p = (await wikiApi(w, { action: 'parse', page: title, prop: 'text|images|displaytitle', redirects: '1', disablelimitreport: '1', disableeditsection: '1' })).parse;
  if (!p) throw new Error('no such article');
  const html = p.text ?? '';
  // Pictures in the order the article shows them, then the rest.
  const order = [...html.matchAll(/data-image-key="([^"]+)"/g)].map((m) => m[1]);
  const files = [...new Set([...order, ...(p.images ?? [])])].filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).slice(0, 80);
  const images = [];
  for (let i = 0; i < files.length && images.length < MAX_IMAGES; i += 20) {
    const batch = files.slice(i, i + 20);
    const j = await wikiApi(w, { action: 'query', titles: batch.map((f) => `File:${f}`).join('|'), prop: 'imageinfo', iiprop: 'url|size|mime' });
    const info = new Map((j.query?.pages ?? []).map((pg) => [pg.title.replace(/^File:/, '').replace(/ /g, '_'), pg.imageinfo?.[0]]));
    for (const f of batch) {
      const ii = info.get(f.replace(/ /g, '_'));
      if (!ii || !/^image\/(jpeg|png|webp)$/.test(ii.mime) || ii.width < 200 || ii.height < 150) continue; // icons and logos
      images.push({ key: f.replace(/ /g, '_'), thumb: proxied(scaled(ii.url, 400)), full: proxied(scaled(ii.url, Math.min(1400, ii.width))), w: ii.width, h: ii.height });
      if (images.length >= MAX_IMAGES) break;
    }
  }
  const t = p.title ?? title;
  return { found: true, title: t, url: `${w.page}${encodeURIComponent(t.replace(/ /g, '_'))}`, wiki: w.name, license: LICENSE, html, images };
}

/** A picture from the wiki's image server, kept on disk. */
async function picture(u) {
  let url;
  try { url = new URL(u); } catch { return null; }
  if (url.protocol !== 'https:' || url.hostname !== IMG_HOST || !Object.values(WIKIS).some((w) => url.pathname.startsWith(w.path))) return null;
  const id = hash(url.href);
  const file = path.join(IMG_DIR, id);
  try { return { type: fs.readFileSync(`${file}.type`, 'utf8'), body: fs.readFileSync(file) }; } catch { /* not kept */ }
  const res = await fetch(url.href, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000), redirect: 'error' });
  const type = (res.headers.get('content-type') ?? '').split(';')[0].trim();
  if (!res.ok || !/^image\/(jpeg|png|webp)$/.test(type)) throw new Error(`the wiki's image server said ${res.status} ${type}`);
  const body = Buffer.from(await res.arrayBuffer());
  if (body.length > MAX_IMG) throw new Error('picture too big');
  fs.mkdirSync(IMG_DIR, { recursive: true });
  fs.writeFileSync(file, body);
  fs.writeFileSync(`${file}.type`, type);
  return { type, body };
}

const clean = (s, max = 120) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');

export function loreRoutes(app) {
  app.get('/api/wh/lore/:game', requireAuth, async (req, res) => {
    const w = WIKIS[req.params.game];
    if (!w) return res.status(404).json({ error: 'No such game' });
    const name = clean(req.query.name), faction = clean(req.query.faction), title = clean(req.query.title, 250), q = clean(req.query.q);
    try {
      if (q) return res.json({ suggestions: await kept(`${req.params.game}/search/${q.toLowerCase()}`, () => search(w, q)) });
      if (title) return res.json({ ...(await kept(`${req.params.game}/page/${title}`, () => article(w, title))), suggestions: [] });
      if (!name) return res.status(400).json({ error: 'Which unit?' });
      const hit = await kept(`${req.params.game}/find/${name.toLowerCase()}/${faction.toLowerCase()}`, () => find(w, name, faction));
      if (!hit.title) {
        // No article of its own: the first likely one that names it, for the parts about it.
        const look = telling(name);
        for (const t of look.length ? hit.suggestions.slice(0, 5) : []) {
          const a = await kept(`${req.params.game}/page/${t}`, () => article(w, t)).catch(() => null);
          const text = a && textOf(a.html);
          if (text && look.every((x) => text.includes(x))) return res.json({ ...a, mention: look, suggestions: hit.suggestions.filter((x) => x !== t) });
        }
        // Still nothing: the faction's own article, so there's lore all the same.
        const own = faction && await kept(`${req.params.game}/title/${faction.toLowerCase()}`, () => titled(w, faction)).catch(() => null);
        const a = own && await kept(`${req.params.game}/page/${own}`, () => article(w, own)).catch(() => null);
        if (a) return res.json({ ...a, faction: true, suggestions: hit.suggestions.filter((x) => x !== own) });
        return res.json({ found: false, wiki: w.name, suggestions: hit.suggestions });
      }
      res.json({ ...(await kept(`${req.params.game}/page/${hit.title}`, () => article(w, hit.title))), suggestions: hit.suggestions });
    } catch (e) {
      res.status(502).json({ error: `Couldn't get the lore from the ${w.name}: ${e.message}` });
    }
  });
  app.get('/api/wh/loreimg', requireAuth, async (req, res) => {
    try {
      const pic = await picture(String(req.query.u ?? ''));
      if (!pic) return res.status(400).json({ error: 'Not a wiki picture' });
      res.set('Cache-Control', 'private, max-age=604800').type(pic.type).send(pic.body);
    } catch (e) {
      res.status(502).json({ error: e.message });
    }
  });
}
