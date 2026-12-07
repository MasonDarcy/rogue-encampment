/**
 * Arcade saves: snapshots of a running game (emulator save states), kept on the server so
 * anyone can pick a game up where someone else left it, and so the host can be handed to
 * someone else mid-game (the old host saves, the new one loads the same moment).
 *
 *   data/arcade-saves/index.json      [{ id, rom, mod, title, kind, label, by, at, size, thumb }]
 *   data/arcade-saves/<id>.state.gz   the save state, gzipped by the browser that made it
 *   data/arcade-saves/<id>.jpg        a small picture of that moment
 *
 * kind: 'manual' (someone pressed Save), 'auto' (a checkpoint every few minutes), 'handoff'
 * (made to pass the game to someone). Old autos and handoffs are pruned per game.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import { DATA_DIR } from './config.js';
import { requireAuth } from './auth.js';

const DIR = path.join(DATA_DIR, 'arcade-saves');
const INDEX = path.join(DIR, 'index.json');
const KEEP = { auto: 6, handoff: 3, manual: 40 };
const MAX_STATE = 4 * 1024 * 1024;
const MAX_THUMB = 64 * 1024;

fs.mkdirSync(DIR, { recursive: true });
let saves = [];
try { saves = JSON.parse(fs.readFileSync(INDEX, 'utf8')); } catch { /* none yet */ }
let writing = Promise.resolve();
const persist = () => { writing = writing.then(() => fsp.writeFile(INDEX, JSON.stringify(saves))).catch((e) => console.error('arcade saves index', e)); };

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const okPath = (p) => !!p && p.length < 500 && !p.includes('..') && !p.includes('\0');
const fileOf = (id, ext) => path.join(DIR, `${id}.${ext}`);
const pub = (s) => ({ ...s });

export const getSave = (id) => saves.find((s) => s.id === id) ?? null;

function prune(rom, kind) {
  const keep = KEEP[kind] ?? 10;
  const mine = saves.filter((s) => s.rom === rom && s.kind === kind).sort((a, b) => b.at - a.at);
  for (const s of mine.slice(keep)) drop(s);
}
function drop(s) {
  saves = saves.filter((x) => x !== s);
  fsp.rm(fileOf(s.id, 'state.gz'), { force: true }).catch(() => {});
  fsp.rm(fileOf(s.id, 'jpg'), { force: true }).catch(() => {});
}

export function arcadeSaveRoutes(app) {
  /** Every save's details (small): the library groups them by game. ?rom= for one game. */
  app.get('/api/arcade/saves', requireAuth, (req, res) => {
    const rom = str(req.query.rom, 500);
    const list = (rom ? saves.filter((s) => s.rom === rom) : saves).slice().sort((a, b) => b.at - a.at);
    res.set('cache-control', 'no-store');
    res.json({ saves: list.map(pub) });
  });

  /** A new save: the body is the gzipped state, details in the query string. */
  app.post('/api/arcade/saves', requireAuth, express.raw({ type: '*/*', limit: MAX_STATE }), async (req, res) => {
    const rom = str(req.query.rom, 500);
    const kind = ['manual', 'auto', 'handoff'].includes(req.query.kind) ? req.query.kind : 'manual';
    if (!okPath(rom)) return res.status(400).json({ error: 'Saves need a game from the library' });
    const body = req.body;
    if (!Buffer.isBuffer(body) || body.length < 100 || body[0] !== 0x1f || body[1] !== 0x8b) return res.status(400).json({ error: 'That isn\'t a save' });
    const mod = str(req.query.mod, 500);
    const s = {
      id: crypto.randomBytes(8).toString('hex'),
      rom, mod: okPath(mod) ? mod : '', kind,
      title: str(req.query.title, 80) || 'A game',
      label: str(req.query.label, 80),
      tap: req.query.tap === '1',
      by: req.user.id, at: Date.now(), size: body.length, thumb: false,
    };
    await fsp.writeFile(fileOf(s.id, 'state.gz'), body);
    saves.push(s);
    prune(rom, kind);
    persist();
    res.json({ save: pub(s) });
  });

  /** Its picture (a JPEG from the game's screen), sent after the save itself. */
  app.put('/api/arcade/saves/:id/thumb', requireAuth, express.raw({ type: '*/*', limit: MAX_THUMB }), async (req, res) => {
    const s = getSave(req.params.id);
    if (!s) return res.status(404).json({ error: 'No such save' });
    if (s.by !== req.user.id) return res.status(403).json({ error: 'Not your save' });
    if (!Buffer.isBuffer(req.body) || req.body[0] !== 0xff || req.body[1] !== 0xd8) return res.status(400).json({ error: 'Pictures are JPEGs' });
    await fsp.writeFile(fileOf(s.id, 'jpg'), req.body);
    s.thumb = true;
    persist();
    res.json({ ok: true });
  });

  app.get('/api/arcade/saves/:id/state', requireAuth, (req, res) => {
    const s = getSave(req.params.id);
    if (!s) return res.status(404).json({ error: 'That save is gone' });
    res.set('content-type', 'application/octet-stream');
    res.set('cache-control', 'private, max-age=31536000, immutable');
    res.sendFile(fileOf(s.id, 'state.gz'));
  });

  app.get('/api/arcade/saves/:id/thumb', requireAuth, (req, res) => {
    const s = getSave(req.params.id);
    if (!s?.thumb) return res.status(404).end();
    res.set('content-type', 'image/jpeg');
    res.set('cache-control', 'private, max-age=31536000, immutable');
    res.sendFile(fileOf(s.id, 'jpg'));
  });

  /** Rename (label) or keep a save: only its maker or an admin. Keeping turns an auto into a manual save. */
  app.patch('/api/arcade/saves/:id', requireAuth, (req, res) => {
    const s = getSave(req.params.id);
    if (!s) return res.status(404).json({ error: 'That save is gone' });
    if (s.by !== req.user.id && !req.user.is_admin) return res.status(403).json({ error: 'Only whoever made it can change it' });
    if (typeof req.body?.label === 'string') s.label = str(req.body.label, 80);
    if (req.body?.keep) s.kind = 'manual';
    persist();
    res.json({ save: pub(s) });
  });

  app.delete('/api/arcade/saves/:id', requireAuth, (req, res) => {
    const s = getSave(req.params.id);
    if (!s) return res.json({ ok: true });
    if (s.by !== req.user.id && !req.user.is_admin) return res.status(403).json({ error: 'Only whoever made it can delete it' });
    drop(s);
    persist();
    res.json({ ok: true });
  });
}
