import { sql } from '../db.js';
import { requireAuth } from '../auth.js';

/**
 * WIKI//TERM: browse Wikipedia together. Everyone in the activity is on the same article; any
 * of them can follow a link, search, go back or roll a random page, and scrolling is shared
 * (unless someone switches to free look on their own screen).
 *
 * State: { title, lang, pos: { i, f }, by, history: [titles] }. pos is "block i of the article,
 * fraction f of the way down it", so it means the same place on any screen size.
 *
 * Ops: { t:'go', title } { t:'back' } { t:'scroll', pos }
 * Pages, search and random come from the server (wikiRoutes below), so the app's CSP stays
 * strict and friends' addresses never reach Wikipedia.
 */

const DEFAULT = 'Cyberpunk';
const cleanTitle = (t) => (typeof t === 'string' ? t.replace(/_/g, ' ').replace(/#.*$/, '').trim().slice(0, 250) : '');
const cleanLang = (l) => (/^[a-z]{2,3}(-[a-z]+)?$/.test(l ?? '') ? l : 'en');

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', title: d.title, lang: d.lang, pos: d.pos, by: d.by, canBack: d.history.length > 0 };
}

export const wikiType = {
  initialState: () => ({ title: DEFAULT, lang: 'en', pos: { i: 0, f: 0 }, history: [] }),
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = { title: cleanTitle(s.title) || DEFAULT, lang: cleanLang(s.lang), pos: s.pos ?? { i: 0, f: 0 }, by: s.by ?? null, history: Array.isArray(s.history) ? s.history.slice(-50) : [] };
  },
  save(inst) {
    const d = inst.data;
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify({ title: d.title, lang: d.lang, pos: d.pos, by: d.by, history: d.history }), inst.id);
  },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    const d = inst.data;
    const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
    if (op.t === 'go') {
      const title = cleanTitle(op.title);
      if (!title) fail('No article');
      if (title === d.title && !op.lang) return null;
      d.history.push(d.title);
      if (d.history.length > 50) d.history.shift();
      d.title = title;
      if (op.lang) d.lang = cleanLang(op.lang);
      d.pos = { i: 0, f: 0 };
      d.by = user.id;
    } else if (op.t === 'back') {
      if (!d.history.length) return null;
      d.title = d.history.pop();
      d.pos = { i: 0, f: 0 };
      d.by = user.id;
    } else if (op.t === 'scroll') {
      const i = Math.max(0, Math.min(100000, Math.floor(Number(op.pos?.i) || 0)));
      const f = Math.max(0, Math.min(1, Number(op.pos?.f) || 0));
      d.pos = { i, f };
      d.by = user.id;
      // Scrolls go to the others only (the sender is already there).
      return { t: 'scroll', pos: d.pos, by: user.id };
    } else fail('Unknown op');
    inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
    inst.setInfo({ title: d.title });
    return null;
  },
  onActive(inst) { inst.setInfo({ title: inst.data.title }); },
};

// ---------------- Wikipedia proxy ----------------

const UA = 'CampfireWikiTerminal/1.0 (self-hosted chat app; wiki browsing activity)';
const cache = new Map(); // key -> { at, data }
async function wikiFetch(url, ttl = 30 * 60_000) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < ttl) return hit.data;
  const res = await fetch(url, { headers: { 'user-agent': UA, 'api-user-agent': UA }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Wikipedia said ${res.status}`);
  const data = await res.json();
  cache.set(url, { at: Date.now(), data });
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return data;
}
const api = (lang) => `https://${lang}.wikipedia.org/w/api.php`;

export function wikiRoutes(app) {
  app.get('/api/wiki/page', requireAuth, async (req, res) => {
    const title = cleanTitle(req.query.title);
    const lang = cleanLang(req.query.lang);
    if (!title) return res.status(400).json({ error: 'No article' });
    try {
      const q = new URLSearchParams({ action: 'parse', format: 'json', formatversion: '2', redirects: '1', prop: 'text|displaytitle', disableeditsection: '1', disabletoc: '1', page: title });
      const d = await wikiFetch(`${api(lang)}?${q}`);
      if (d.error) return res.status(404).json({ error: d.error.info ?? 'No such article' });
      res.json({ title: d.parse.title, displayTitle: d.parse.displaytitle, html: d.parse.text, lang });
    } catch (e) {
      res.status(502).json({ error: e.message });
    }
  });

  app.get('/api/wiki/search', requireAuth, async (req, res) => {
    const q = String(req.query.q ?? '').trim().slice(0, 100);
    const lang = cleanLang(req.query.lang);
    if (!q) return res.json({ results: [] });
    try {
      const p = new URLSearchParams({ action: 'opensearch', format: 'json', limit: '8', namespace: '0', search: q });
      const d = await wikiFetch(`${api(lang)}?${p}`, 10 * 60_000);
      res.json({ results: (d[1] ?? []).map((t, i) => ({ title: t, description: d[2]?.[i] ?? '' })) });
    } catch (e) {
      res.status(502).json({ error: e.message });
    }
  });

  app.get('/api/wiki/random', requireAuth, async (req, res) => {
    const lang = cleanLang(req.query.lang);
    try {
      const p = new URLSearchParams({ action: 'query', format: 'json', list: 'random', rnnamespace: '0', rnlimit: '1' });
      const d = await wikiFetch(`${api(lang)}?${p}&_=${Date.now()}`, 0);
      res.json({ title: d.query.random[0].title });
    } catch (e) {
      res.status(502).json({ error: e.message });
    }
  });
}
