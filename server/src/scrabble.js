import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './config.js';
import { sql } from './db.js';
import { requireAuth } from './auth.js';
import { ScrabbleService, ScrabbleArchive, isError, configure } from './scrabble/engine.js';

/**
 * Friends Scrabble: the WC2-skinned table from the baseball project, one game per activity.
 *
 * The game engine is vendored and bundled (scrabble/build.mjs -> scrabble/engine.js). Its UI
 * talks plain HTTP: it polls GET /api/sb/<game> and posts actions with the seat token it was
 * handed when it sat down. This file maps those routes onto one ScrabbleService per activity,
 * and remembers which Campfire user holds which seat, so your seat follows you to any device.
 *
 * Seat tokens are credentials: never logged.
 */

const DIR = path.join(DATA_DIR, 'scrabble');
fs.mkdirSync(DIR, { recursive: true });
configure({ dataDir: DIR, wordListDir: path.join(import.meta.dirname, 'scrabble', 'words') });

const archive = new ScrabbleArchive();
const archiveReady = archive.start().catch((e) => console.warn('scrabble: archive', e.message));

/** id -> { svc, ready, seats: { [userId]: token } } */
const games = new Map();
const seatsFile = (id) => path.join(DIR, `game-${id}-seats.json`);

function isScrabble(id) {
  const row = sql('SELECT type FROM modules WHERE id = ?').get(id);
  return row?.type === 'scrabble';
}

function game(id) {
  let g = games.get(id);
  if (g) return g;
  if (!isScrabble(id)) return null;
  const svc = new ScrabbleService('b', archive, path.join(DIR, `game-${id}.json`));
  let seats = {};
  try { seats = JSON.parse(fs.readFileSync(seatsFile(id), 'utf8')); } catch { /* none yet */ }
  g = { svc, seats, ready: archiveReady.then(() => svc.start()) };
  games.set(id, g);
  return g;
}

function saveSeats(id, g) {
  fs.writeFile(seatsFile(id), JSON.stringify(g.seats), () => {});
}

// Bots (the parrot) and away-players' turns tick here, for every game that's been opened.
setInterval(() => {
  for (const g of games.values()) { try { g.svc.tickBots(); } catch (e) { console.warn('scrabble: tick', e.message); } }
}, 1000).unref();

const flushAll = () => Promise.all([...games.values()].map((g) => g.svc.flush?.()));
process.on('beforeExit', flushAll);

/** The activity type: the game itself lives in the routes below, not in socket ops. */
export const scrabbleType = {
  snapshot: () => ({}),
  applyOp: () => null,
  onDelete(id) {
    const g = games.get(id);
    games.delete(id);
    const files = [`game-${id}.json`, `game-${id}-undo.json`, `game-${id}-seats.json`];
    (g ? Promise.resolve(g.svc.flush?.()).catch(() => {}) : Promise.resolve()).then(() => {
      for (const f of files) fs.rm(path.join(DIR, f), { force: true }, () => {});
    });
  },
};

// Actions that need a seat: name -> how to call the service.
const ACTIONS = {
  start: (s, t) => s.start_(t),
  leave: (s, t) => s.leave(t),
  pass: (s, t) => s.pass(t),
  say: (s, t, b) => s.say(t, b.text),
  appeal: (s, t, b) => s.appeal(t, b.id),
  judgeAppeal: (s, t, b) => s.judgeAppeal(t, b.id, b.allow === true),
  suggestWord: (s, t, b) => s.suggestWord(t, b.word),
  editChat: (s, t, b) => s.editChat(t, b.id, b.text),
  deleteChat: (s, t, b) => s.deleteChat(t, b.id),
  shuffle: (s, t) => s.shuffleRack(t),
  reorder: (s, t, b) => s.setRackOrder(t, Array.isArray(b.order) ? b.order.map(Number) : []),
  skip: (s, t) => s.skipAway(t),
  concede: (s, t) => s.concede(t),
  adminUndo: (s, t) => s.adminUndo(t),
  adminPass: (s, t) => s.adminPass(t),
  settings: (s, t, b) => s.setSettings(t, b.settings),
  parrot: (s, t, b) => s.setParrot(t, b.level),
  ability: (s, t, b) => s.useAbility(
    t,
    Array.isArray(b.picks) ? b.picks.map(Number) : [],
    b.square === undefined ? undefined : Number(b.square),
    typeof b.target === 'string' ? b.target : undefined,
  ),
  play: (s, t, b) => s.play(t, Array.isArray(b.placements) ? b.placements : []),
  exchange: (s, t, b) => s.exchange(t, Array.isArray(b.letters) ? b.letters.map(String) : []),
};

export function scrabbleRoutes(app) {
  // Resolve the game for every /api/sb/:game route, after login.
  app.use('/api/sb/:game', requireAuth, async (req, res, next) => {
    const id = Number(req.params.game);
    const g = Number.isInteger(id) && id > 0 ? game(id) : null;
    if (!g) return res.status(404).json({ error: 'No such Scrabble game.' });
    try { await g.ready; } catch (e) { return res.status(500).json({ error: `The game could not load: ${e.message}` }); }
    req.sb = g;
    req.sbId = id;
    res.set('cache-control', 'no-store');
    next();
  });

  const send = (res, result) => (isError(result) ? res.status(result.status).json({ error: result.error }) : res.json(result));

  app.get('/api/sb/:game', (req, res) => {
    res.json(req.sb.svc.view(typeof req.query.token === 'string' ? req.query.token : undefined));
  });

  // Your seat at this game, if you have one (so it follows you between devices).
  app.get('/api/sb/:game/mine', (req, res) => {
    const token = req.sb.seats[req.user.id];
    res.json({ token: token && req.sb.svc.view(token).you ? token : null });
  });

  app.post('/api/sb/:game/join', (req, res) => {
    const g = req.sb;
    const result = g.svc.join(String(req.body?.character ?? ''));
    if (isError(result)) return send(res, result);
    g.seats[req.user.id] = result.token;
    saveSeats(req.sbId, g);
    res.json({ token: result.token, state: g.svc.view(result.token) });
  });

  // No seat needed: somebody has to be able to clear an abandoned table.
  app.post('/api/sb/:game/bump', (req, res) => {
    req.sb.seats = {};
    saveSeats(req.sbId, req.sb);
    res.json(req.sb.svc.bumpSeats());
  });
  app.post('/api/sb/:game/reset', (req, res) => {
    req.sb.seats = {};
    saveSeats(req.sbId, req.sb);
    res.json(req.sb.svc.reset());
  });

  app.get('/api/sb/:game/define', async (req, res) => {
    const word = String(req.query.word ?? '').trim().toUpperCase();
    if (!/^[A-Z]{2,15}$/.test(word)) return res.status(400).json({ error: 'not a word' });
    try { res.json(await req.sb.svc.define(word)); } catch { res.json(null); }
  });

  app.post('/api/sb/:game/:action', (req, res) => {
    const run = Object.hasOwn(ACTIONS, req.params.action) && ACTIONS[req.params.action];
    if (!run) return res.status(404).json({ error: 'Unknown action.' });
    const token = String(req.body?.token ?? '');
    if (!token) return res.status(403).json({ error: 'Take a seat first.' });
    const out = run(req.sb.svc, token, req.body ?? {});
    if (req.params.action === 'leave' && !isError(out)) {
      for (const [uid, t] of Object.entries(req.sb.seats)) if (t === token) delete req.sb.seats[uid];
      saveSeats(req.sbId, req.sb);
    }
    send(res, out);
  });

  // The table's whiteboard, shelf and panel belong to the family table only.
  app.all('/api/sb/:game/*', (_req, res) => res.status(404).json({ error: 'Not at this table.' }));
}
