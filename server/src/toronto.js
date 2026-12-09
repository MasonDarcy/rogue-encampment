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
 */

const TRACKER = (process.env.GROCERY_TRACKER || 'http://127.0.0.1:8787/grocery').replace(/\/$/, '');
const ALLOWED = new Set(['ttc-alerts', 'flyer-prices']);

export function torontoRoutes(app) {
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
