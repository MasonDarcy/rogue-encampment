import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './config.js';
import { requireAuth } from './auth.js';

/**
 * World of Warcraft: the realm runs on Mason's PC (vMaNGOS + VanillaGL), behind the WoW gate
 * (tools/wow-gate/gate.mjs) at https://wow.m450n.lol:9447 over ZeroTier. The activity shows the
 * game from there in a frame; this file only passes two things through, with the gate's key
 * (data/wow-gate.json: { "url": "...", "key": "..." }), so members never see it:
 *
 *   GET  /api/wow/status    { up, online: [{ name, level, race, class, faction, zone }], url, mine }
 *   POST /api/wow/account   { name, password } -> { name, created }   one game account per member;
 *                           posting again changes its password
 */

const CONFIG_FILE = path.join(DATA_DIR, 'wow-gate.json');
function config() {
  try { return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')); } catch { return null; }
}

async function gate(pathname, init = {}) {
  const c = config();
  if (!c?.url || !c?.key) throw Object.assign(new Error('The WoW realm is not set up on this server'), { status: 503 });
  const r = await fetch(new URL(pathname, c.url), {
    ...init,
    headers: { 'x-gate-key': c.key, 'Content-Type': 'application/json', ...init.headers },
    signal: AbortSignal.timeout(8000),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(body.error || `Realm error ${r.status}`), { status: r.status >= 500 ? 502 : r.status });
  return body;
}

const lastAttempt = new Map(); // user id -> time, so the account form can't be hammered

export function wowRoutes(app) {
  app.get('/api/wow/status', requireAuth, async (req, res) => {
    try {
      res.json({ up: true, ...(await gate(`/api/status?owner=${encodeURIComponent(req.user.id)}`)) });
    } catch (e) {
      res.json({ up: false, reason: e.status === 503 ? e.message : 'The realm is offline (Mason\'s PC is off or the realm isn\'t running)' });
    }
  });

  app.post('/api/wow/account', requireAuth, async (req, res) => {
    const now = Date.now();
    if (now - (lastAttempt.get(req.user.id) ?? 0) < 3000) return res.status(429).json({ error: 'One moment…' });
    lastAttempt.set(req.user.id, now);
    const { name, password } = req.body ?? {};
    try {
      res.json(await gate('/api/account', { method: 'POST', body: JSON.stringify({ owner: String(req.user.id), name, password }) }));
    } catch (e) {
      res.status(e.status ?? 502).json({ error: e.name === 'TimeoutError' || e.cause ? 'The realm is offline' : e.message });
    }
  });
}
