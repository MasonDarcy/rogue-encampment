import { requireAuth } from './auth.js';

/**
 * Data for the Toronto activities, "The TTC" (the model railway) and "In Season" (the season
 * wheel), both built from the season page in tools/toronto. They read the grocery tracker that
 * already runs on this Pi (the "Annex Grocery Tracker", grocery.service), which relays the TTC's
 * service alerts and the stores' flyer prices. Browsers can't reach it directly, so this passes a
 * few of its read-only answers through:
 *
 *   GET /api/toronto/api/ttc-alerts    the TTC's live alerts (alerts.ttc.ca, cached by the tracker)
 *   GET /api/toronto/api/flyer-prices  this week's flyer prices for the given ?stores=
 *
 * The tracker's address can be changed with GROCERY_TRACKER (default http://127.0.0.1:8787/grocery).
 *
 * And Toronto's news, for under the weather street: the local feeds of CBC, Global and CityNews,
 * fetched here (they don't let browsers read them), merged newest first, and kept for 10 minutes.
 *
 *   GET /api/toronto/news  { items: [{ title, link, source, at, summary }], sources: [names that answered] }
 */

const TRACKER = (process.env.GROCERY_TRACKER || 'http://127.0.0.1:8787/grocery').replace(/\/$/, '');
const ALLOWED = new Set(['ttc-alerts', 'flyer-prices']);

const FEEDS = [
  { source: 'CBC Toronto', url: 'https://www.cbc.ca/webfeed/rss/rss-canada-toronto' },
  { source: 'Global News', url: 'https://globalnews.ca/toronto/feed/' },
  { source: 'CityNews', url: 'https://toronto.citynews.ca/feed/' },
];
const NEWS_FOR_MS = 10 * 60_000;
const NEWS_ITEMS = 40;
let news = null; // { at, body }
let newsLoading = null;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(t) {
  return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const c = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(c) && c > 0 && c < 0x110000 ? String.fromCodePoint(c) : '';
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** An element's text: CDATA unwrapped, tags stripped, entities decoded, space collapsed. */
function text(item, tag) {
  const m = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
  if (!m) return '';
  const raw = m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  return decode(raw.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function parseFeed(xml, source) {
  const out = [];
  for (const [, item] of xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)) {
    const title = text(item, 'title');
    const link = text(item, 'link');
    const at = Date.parse(text(item, 'pubDate'));
    if (!title || !/^https:\/\//.test(link)) continue;
    let summary = text(item, 'description');
    if (summary.length > 220) summary = summary.slice(0, 220).replace(/\s+\S*$/, '') + '…';
    out.push({ title, link: link.replace(/\?cmp=rss$/, ''), source, at: Number.isFinite(at) ? at : 0, summary });
  }
  return out;
}

async function loadNews() {
  const got = await Promise.all(
    FEEDS.map(async (f) => {
      try {
        const r = await fetch(f.url, { signal: AbortSignal.timeout(12_000), headers: { 'user-agent': 'Campfire/1.0 (news reader)', accept: 'application/rss+xml, application/xml, text/xml' } });
        if (!r.ok) return null;
        return { source: f.source, items: parseFeed(await r.text(), f.source) };
      } catch {
        return null;
      }
    }),
  );
  const seen = new Set();
  const items = got
    .flatMap((g) => g?.items ?? [])
    .sort((a, b) => b.at - a.at)
    .filter((i) => {
      const k = i.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, NEWS_ITEMS);
  return { items, sources: got.filter((g) => g?.items.length).map((g) => g.source) };
}

export function torontoRoutes(app) {
  app.get('/api/toronto/news', requireAuth, async (_req, res) => {
    if (!news || Date.now() - news.at > NEWS_FOR_MS) {
      newsLoading ??= loadNews()
        .then((body) => {
          // keep the last good batch if every feed failed this time
          if (body.items.length || !news) news = { at: Date.now(), body };
        })
        .finally(() => (newsLoading = null));
      await newsLoading;
    }
    res.json(news.body);
  });

  app.get('/api/toronto/api/:what', requireAuth, async (req, res) => {
    if (!ALLOWED.has(req.params.what)) return res.status(404).json({ error: 'Not found' });
    const q = req.originalUrl.indexOf('?');
    const url = `${TRACKER}/api/${req.params.what}${q >= 0 ? req.originalUrl.slice(q) : ''}`;
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15_000), headers: { accept: 'application/json' } });
      res.status(r.ok ? 200 : 502).type('application/json').send(await r.text());
    } catch {
      res.status(502).json({ error: 'The Toronto data service is not answering' });
    }
  });
}
