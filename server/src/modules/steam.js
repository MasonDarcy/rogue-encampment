import fs from 'node:fs';
import path from 'node:path';
import { sql } from '../db.js';
import { DATA_DIR } from '../config.js';
import { requireAuth } from '../auth.js';

/**
 * STEAM//NET: live Steam telemetry on a cyberpunk phosphor console, explored together.
 *
 * Everyone in the activity is "jacked in" to the same view (the charts, a game's dossier or a
 * search); anyone can jump and everyone follows, with a shared history for BACK. A shared pin
 * board keeps a few games' live player counts on screen.
 *
 * State: { view: {k:'grid'} | {k:'app', id} | {k:'search', q}, history: [view], by, pins: [appid] }
 * Ops:   { t:'go', view } { t:'back' } { t:'pin', id } { t:'unpin', id }
 *
 * The data comes from Steam's open (keyless) endpoints through the server (steamRoutes below), so
 * the app's CSP stays strict, friends' addresses never reach Valve, and everything is cached.
 * Player counts are sampled every few minutes for games someone looked at recently, which is
 * where the "signal" sparklines come from.
 */

const MAX_PINS = 8;
const isAppId = (v) => Number.isInteger(v) && v > 0 && v < 1e9;
const cleanQ = (q) => (typeof q === 'string' ? q.replace(/\s+/g, ' ').trim().slice(0, 80) : '');

function cleanView(v) {
  if (v?.k === 'app' && isAppId(Number(v.id))) return { k: 'app', id: Number(v.id) };
  if (v?.k === 'search' && cleanQ(v.q)) return { k: 'search', q: cleanQ(v.q) };
  return { k: 'grid' };
}
const sameView = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function stateMsg(inst) {
  const d = inst.data;
  return { t: 'state', view: d.view, by: d.by, canBack: d.history.length > 0, pins: d.pins };
}

function infoOf(d) {
  if (d.view.k === 'app') return { title: names.get(d.view.id) ?? `APP ${d.view.id}` };
  if (d.view.k === 'search') return { title: `search: ${d.view.q}` };
  return { title: 'charts' };
}

export const steamType = {
  load(inst) {
    let s = {};
    try { s = JSON.parse(inst.row.state) ?? {}; } catch { /* fresh */ }
    inst.data = {
      view: cleanView(s.view),
      history: Array.isArray(s.history) ? s.history.slice(-50).map(cleanView) : [],
      by: s.by ?? null,
      pins: Array.isArray(s.pins) ? s.pins.filter(isAppId).slice(0, MAX_PINS) : [],
    };
  },
  save(inst) {
    const d = inst.data;
    sql('UPDATE modules SET state = ? WHERE id = ?').run(JSON.stringify({ view: d.view, history: d.history, by: d.by, pins: d.pins }), inst.id);
  },
  snapshot: (inst) => stateMsg(inst),
  applyOp(inst, op, user) {
    const d = inst.data;
    const fail = (m) => { const e = new Error(m); e.expose = true; throw e; };
    if (op.t === 'go') {
      const view = cleanView(op.view);
      if (sameView(view, d.view)) return null;
      d.history.push(d.view);
      if (d.history.length > 50) d.history.shift();
      d.view = view;
      d.by = user.id;
    } else if (op.t === 'back') {
      if (!d.history.length) return null;
      d.view = d.history.pop();
      d.by = user.id;
    } else if (op.t === 'pin') {
      const id = Number(op.id);
      if (!isAppId(id)) fail('Bad app');
      if (d.pins.includes(id)) return null;
      if (d.pins.length >= MAX_PINS) fail(`The board holds ${MAX_PINS} games: unpin one first`);
      d.pins.push(id);
    } else if (op.t === 'unpin') {
      d.pins = d.pins.filter((p) => p !== Number(op.id));
    } else fail('Unknown op');
    inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op: stateMsg(inst) });
    inst.setInfo(infoOf(d));
    return null;
  },
  onActive(inst) { inst.setInfo(infoOf(inst.data)); },
};

// ---------------- Steam proxy ----------------

const UA = 'CampfireSteamNet/1.0 (self-hosted chat app; steam telemetry activity)';
const cache = new Map(); // url -> { at, data }
const inflight = new Map();
async function steamFetch(url, ttl) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < ttl) return hit.data;
  if (inflight.has(url)) return inflight.get(url);
  const p = (async () => {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(12000), redirect: 'manual' });
      if (!res.ok) throw new Error(`Steam said ${res.status}`);
      const data = await res.json();
      cache.set(url, { at: Date.now(), data });
      if (cache.size > 800) cache.delete(cache.keys().next().value);
      return data;
    } catch (e) {
      if (hit) return hit.data; // stale beats nothing
      throw e;
    } finally {
      inflight.delete(url);
    }
  })();
  inflight.set(url, p);
  return p;
}

const STORE = 'https://store.steampowered.com/api';
const API = 'https://api.steampowered.com';
const MIN = 60_000, HOUR = 60 * MIN;
const img = (u) => (typeof u === 'string' && /^https:\/\/[\w.-]+\.(steamstatic|akamaihd|steampowered)\.(com|net)\//.test(u) ? `/api/unfurl/img?u=${encodeURIComponent(u)}` : null);
const stripHtml = (s) => String(s ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
const stripBB = (s) => stripHtml(String(s ?? '').replace(/\{STEAM_CLAN_IMAGE\}\S*/g, '').replace(/\[img[^\]]*\][^[]*\[\/img\]/gi, '').replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi, '')).replace(/\n{3,}/g, '\n\n');

/** App names, forever (they barely change). */
const names = new Map();

async function appDetails(id) {
  const d = await steamFetch(`${STORE}/appdetails?appids=${id}&cc=us&l=en`, HOUR);
  const entry = d?.[id];
  if (!entry?.success) return null;
  const a = entry.data;
  if (a.name) names.set(id, a.name);
  return a;
}

/** Names for a list of apps, a few requests at a time (the store has no batch name lookup). */
async function nameAll(ids) {
  const todo = ids.filter((id) => !names.has(id));
  let i = 0;
  const worker = async () => {
    while (i < todo.length) {
      const id = todo[i++];
      try { await appDetails(id); } catch { /* leave it unnamed */ }
      if (!names.has(id)) names.set(id, null);
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  return Object.fromEntries(ids.map((id) => [id, names.get(id) ?? null]));
}

// ---- player counts + history (the "signal") ----
const SAMPLE_EVERY = 3 * MIN;
const KEEP = 480; // 24h at 3 minutes
const signal = new Map(); // appid -> { pts: [[t, n]], wanted }

// The history is kept across restarts, so the sparklines fill in over days.
const SIGNAL_FILE = path.join(DATA_DIR, 'steam-signal.json');
try {
  const saved = JSON.parse(fs.readFileSync(SIGNAL_FILE, 'utf8'));
  for (const [id, s] of Object.entries(saved)) if (isAppId(Number(id)) && Array.isArray(s.pts)) signal.set(Number(id), { pts: s.pts.slice(-KEEP), wanted: Number(s.wanted) || 0 });
} catch { /* first run */ }
let signalDirty = false;
function saveSignal() {
  if (!signalDirty) return;
  signalDirty = false;
  const out = Object.fromEntries([...signal].filter(([, s]) => s.pts.length).map(([id, s]) => [id, s]));
  fs.writeFile(SIGNAL_FILE, JSON.stringify(out), () => {});
}
setInterval(saveSignal, 10 * MIN).unref();
process.on('exit', () => { if (signalDirty) try { fs.writeFileSync(SIGNAL_FILE, JSON.stringify(Object.fromEntries(signal))); } catch { /* best effort */ } });

async function players(id, maxAge = MIN) {
  const s = signal.get(id) ?? { pts: [], wanted: 0 };
  signal.set(id, s);
  s.wanted = Date.now();
  const last = s.pts.at(-1);
  if (last && Date.now() - last[0] < maxAge) return s;
  const d = await steamFetch(`${API}/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${id}`, maxAge);
  const n = d?.response?.result === 1 ? d.response.player_count : null;
  if (n != null) {
    const prev = s.pts.at(-1);
    if (!prev || Date.now() - prev[0] > 30_000) s.pts.push([Date.now(), n]);
    else prev[1] = n;
    if (s.pts.length > KEEP) s.pts.splice(0, s.pts.length - KEEP);
    signalDirty = true;
  }
  return s;
}
const sigOut = (s) => ({ now: s.pts.at(-1)?.[1] ?? null, pts: s.pts });

// Keep sampling games someone watched in the last half hour.
setInterval(() => {
  const cutoff = Date.now() - 30 * MIN;
  for (const [id, s] of signal) {
    if (s.wanted < cutoff) { if (s.wanted < Date.now() - 24 * HOUR) signal.delete(id); continue; }
    players(id, SAMPLE_EVERY - 5000).catch(() => {});
  }
}, SAMPLE_EVERY).unref();

async function charts() {
  const d = await steamFetch(`${API}/ISteamChartsService/GetMostPlayedGames/v1/`, 30 * MIN);
  const ranks = (d?.response?.ranks ?? []).slice(0, 30);
  const ids = ranks.map((r) => r.appid);
  const [nm] = await Promise.all([nameAll(ids), Promise.all(ids.map((id) => players(id, 2 * MIN).catch(() => null)))]);
  for (const id of ids) signal.get(id).wanted = Date.now();
  return {
    at: (d?.response?.rollup_date ?? 0) * 1000,
    rows: ranks.map((r) => ({ rank: r.rank, last: r.last_week_rank ?? null, id: r.appid, name: nm[r.appid], peak: r.peak_in_game ?? null, now: signal.get(r.appid)?.pts.at(-1)?.[1] ?? null, pts: (signal.get(r.appid)?.pts ?? []).slice(-60) })),
  };
}

function feedItem(x) {
  return { id: x.id, name: x.name, discount: x.discount_percent ?? 0, price: x.final_price ?? null, orig: x.original_price ?? null, currency: x.currency ?? 'USD', img: img(x.small_capsule_image), big: img(x.large_capsule_image), ends: x.discount_expiration ?? null };
}
async function featured() {
  const d = await steamFetch(`${STORE}/featuredcategories?cc=us&l=en`, 20 * MIN);
  const pick = (k) => { const seen = new Set(); return (d?.[k]?.items ?? []).filter((x) => isAppId(x.id) && !seen.has(x.id) && seen.add(x.id)).slice(0, 24).map(feedItem); };
  for (const k of ['top_sellers', 'new_releases', 'specials', 'coming_soon']) for (const x of d?.[k]?.items ?? []) if (x.id && x.name) names.set(x.id, x.name);
  return { top: pick('top_sellers'), fresh: pick('new_releases'), specials: pick('specials'), soon: pick('coming_soon') };
}

async function dossier(id) {
  const a = await appDetails(id);
  if (!a) return null;
  const hasAch = a.type === 'game';
  const [ach, news, sig] = await Promise.all([
    hasAch ? steamFetch(`${API}/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=${id}`, 6 * HOUR).catch(() => null) : null,
    steamFetch(`${API}/ISteamNews/GetNewsForApp/v2/?appid=${id}&count=8&maxlength=1200`, 30 * MIN).catch(() => null),
    players(id, MIN).catch(() => null),
  ]);
  const dlcIds = (a.dlc ?? []).filter(isAppId).slice(0, 40);
  const base = a.fullgame?.appid ? Number(a.fullgame.appid) : null;
  if (base && a.fullgame.name) names.set(base, a.fullgame.name);
  return {
    id,
    type: a.type,
    name: a.name,
    blurb: stripHtml(a.short_description),
    header: img(a.header_image),
    free: !!a.is_free,
    price: a.price_overview ? { final: a.price_overview.final, initial: a.price_overview.initial, discount: a.price_overview.discount_percent, currency: a.price_overview.currency } : null,
    devs: a.developers ?? [],
    pubs: a.publishers ?? [],
    release: a.release_date ?? null,
    meta: a.metacritic?.score ?? null,
    recs: a.recommendations?.total ?? null,
    age: Number(a.required_age) || 0,
    platforms: a.platforms ?? {},
    controller: a.controller_support ?? null,
    genres: [...new Set((a.genres ?? []).map((g) => g.description))],
    cats: [...new Set((a.categories ?? []).map((c) => c.description))],
    shots: (a.screenshots ?? []).slice(0, 8).map((s) => ({ thumb: img(s.path_thumbnail), full: img(s.path_full) })).filter((s) => s.thumb),
    langs: stripHtml(a.supported_languages).replace(/\*/g, '').split(/,\s*/).filter(Boolean).slice(0, 40),
    achTotal: a.achievements?.total ?? 0,
    ach: (ach?.achievementpercentages?.achievements ?? []).map((x) => ({ name: x.name, pct: Number(x.percent) })),
    dlc: dlcIds.map((d) => ({ id: d, name: names.get(d) ?? null })),
    dlcTotal: (a.dlc ?? []).length,
    base: base ? { id: base, name: a.fullgame.name ?? names.get(base) ?? null } : null,
    site: /^https?:\/\//.test(a.website ?? '') ? a.website : null,
    news: (news?.appnews?.newsitems ?? []).map((n) => ({ gid: n.gid, title: n.title, url: /^https:\/\//.test(n.url) ? n.url : null, author: n.author, feed: n.feedlabel, date: n.date * 1000, text: stripBB(n.contents).slice(0, 1200) })),
    signal: sig ? sigOut(sig) : null,
  };
}

export function steamRoutes(app) {
  const wrap = (fn) => async (req, res) => {
    try { res.json(await fn(req)); } catch (e) { res.status(e.status ?? 502).json({ error: e.message }); }
  };
  const idOf = (req) => {
    const id = Number(req.query.id);
    if (!isAppId(id)) throw Object.assign(new Error('Bad app id'), { status: 400 });
    return id;
  };
  app.get('/api/steam/charts', requireAuth, wrap(() => charts()));
  app.get('/api/steam/featured', requireAuth, wrap(() => featured()));
  app.get('/api/steam/app', requireAuth, wrap(async (req) => {
    const d = await dossier(idOf(req));
    if (!d) throw Object.assign(new Error('NO SUCH APP ON THE NET'), { status: 404 });
    return d;
  }));
  app.get('/api/steam/players', requireAuth, wrap(async (req) => sigOut(await players(idOf(req)))));
  app.get('/api/steam/names', requireAuth, wrap(async (req) => {
    const ids = String(req.query.ids ?? '').split(',').map(Number).filter(isAppId).slice(0, 40);
    return { names: await nameAll(ids) };
  }));
  app.get('/api/steam/search', requireAuth, wrap(async (req) => {
    const q = cleanQ(req.query.q);
    if (!q) return { results: [] };
    const d = await steamFetch(`${STORE}/storesearch/?term=${encodeURIComponent(q)}&cc=us&l=en`, 10 * MIN);
    return {
      results: (d?.items ?? []).filter((x) => isAppId(x.id)).map((x) => {
        names.set(x.id, x.name);
        return { id: x.id, name: x.name, type: x.type, img: img(x.tiny_image), price: x.price ? { final: x.price.final, initial: x.price.initial, currency: x.price.currency } : null, meta: Number(x.metascore) || null, platforms: x.platforms ?? {}, controller: x.controller_support ?? null };
      }),
    };
  }));
}
