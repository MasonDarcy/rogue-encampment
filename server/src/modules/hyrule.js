import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { DATA_DIR, PUBLIC_DIR, config } from '../config.js';

/**
 * Hyrule Tracker: what friends are doing in Ship of Harkinian co-op, live.
 *
 * Our Anchor server (deploy/anchor, patched with tap.go) offers a read-only feed on
 * 127.0.0.1:43384: a snapshot of every room, then items found, randomizer checks, saves and
 * who's where. This file keeps one connection to it, whether or not anyone has a tracker open,
 * and remembers each room's teams in data/hyrule.json (Anchor forgets a room 5 minutes after
 * everyone leaves; the tracker shouldn't).
 *
 * Per team: the inventory from the last save (SoH sends the whole save when a player saves),
 * the randomizer checks that are done (live), and a feed of what was found by whom. If the
 * seed's spoiler file is in Shared Files › OoT Randomizer, the tracker also knows which checks
 * exist in that seed, so it can show "12 of 40" per area. It never sends anyone the spoiler's
 * item placements.
 *
 * Ops: { t:'forget', room }  remove a room from the tracker.
 */

const TAP = process.env.HYRULE_TAP ?? '127.0.0.1:43384';
const FILE = path.join(DATA_DIR, 'hyrule.json');
const SPOILER_DIR = 'OoT Randomizer';
const FEED_MAX = 150;
const DATA = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'js', 'activities', 'hyruleData.json'), 'utf8'));
const DONE = new Set(DATA.statusDone);
const RC_BY_SPOILER = new Map(DATA.checks.map((c, i) => [c[4], i]).filter(([n]) => n));

// ---------------- state ----------------
// rooms: { [roomId]: { id, updated, players: { [clientId]: player }, teams: { [teamId]: team } } }
let rooms = {};
try { rooms = JSON.parse(fs.readFileSync(FILE, 'utf8')).rooms ?? {}; } catch { /* first run */ }
let tapStatus = { connected: false, since: null, error: null };

let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFile(FILE, JSON.stringify({ rooms }), (e) => { if (e) console.warn('[hyrule] save', e.message); });
  }, 3000);
}

const roomOf = (id) => (rooms[id] ??= { id, updated: Date.now(), players: {}, teams: {} });
const teamOf = (room, id) => (room.teams[id || 'default'] ??= { id: id || 'default', save: null, savedAt: null, done: [], feed: [], complete: false });

function updatePlayer(room, c) {
  if (c?.clientId == null) return;
  const old = room.players[c.clientId] ?? {};
  room.players[c.clientId] = {
    id: c.clientId,
    name: String(c.name ?? old.name ?? 'Someone').slice(0, 40),
    color: c.color ? [c.color.r, c.color.g, c.color.b] : old.color ?? [100, 255, 100],
    team: c.teamId ?? old.team ?? 'default',
    online: c.online !== false,
    saveLoaded: !!c.isSaveLoaded,
    complete: !!c.isGameComplete,
    seed: c.seed || old.seed || 0,
    scene: Number.isInteger(c.sceneNum) && c.sceneNum >= 0 && c.sceneNum < DATA.scenes.length ? c.sceneNum : old.scene ?? null,
    version: String(c.clientVersion ?? old.version ?? '').slice(0, 12),
    seen: Date.now(),
  };
  teamOf(room, room.players[c.clientId].team);
}

// Only what the tracker shows, from SoH's whole save.
function summarize(state) {
  const inv = state?.inventory ?? {};
  const rando = state?.ship?.quest?.data?.randomizer ?? {};
  const locs = state?.rando?.itemLocations;
  return {
    save: {
      items: inv.items ?? [], ammo: inv.ammo ?? [], equipment: inv.equipment ?? 0, upgrades: inv.upgrades ?? 0,
      quest: inv.questItems ?? 0, dungeonItems: inv.dungeonItems ?? [], keys: inv.dungeonKeys ?? [], skulls: inv.gsTokens ?? 0,
      health: state?.healthCapacity ?? 48, magic: state?.isMagicAcquired ? (state?.isDoubleMagicAcquired ? 2 : 1) : 0,
      doubleDefense: !!state?.isDoubleDefenseAcquired, bgs: !!state?.bgsFlag, triforce: rando.triforcePiecesCollected ?? 0,
      rando: Array.isArray(locs),
    },
    done: Array.isArray(locs) ? locs.flatMap((l, rc) => (DONE.has(Array.isArray(l) ? l[0] : l) ? [rc] : [])) : null,
  };
}

function feed(team, entry) {
  team.feed.push({ at: Date.now(), ...entry });
  if (team.feed.length > FEED_MAX) team.feed.splice(0, team.feed.length - FEED_MAX);
}

function applyPacket(room, clientId, type, p) {
  const who = room.players[clientId];
  const team = teamOf(room, p.targetTeamId ?? who?.team);
  switch (type) {
    case 'UPDATE_CLIENT_STATE':
      updatePlayer(room, { ...p.state, clientId });
      break;
    case 'UPDATE_TEAM_STATE': {
      const s = summarize(p.state);
      team.save = s.save;
      team.savedAt = Date.now();
      team.savedBy = who?.name ?? null;
      if (s.done) team.done = s.done;
      break;
    }
    case 'GIVE_ITEM':
      feed(team, { kind: 'item', who: who?.name ?? '?', color: who?.color, mod: p.modId, item: p.getItemId });
      break;
    case 'SET_CHECK_STATUS': {
      const rc = Number(p.rc);
      if (!(rc >= 0 && rc < DATA.checks.length)) break;
      const set = new Set(team.done);
      if (DONE.has(p.status) && !set.has(rc)) { set.add(rc); feed(team, { kind: 'check', who: who?.name ?? '?', color: who?.color, rc }); }
      else if (!DONE.has(p.status)) set.delete(rc);
      team.done = [...set];
      break;
    }
    case 'GAME_COMPLETE':
      team.complete = true;
      feed(team, { kind: 'complete', who: who?.name ?? '?', color: who?.color });
      break;
    default:
      return;
  }
  room.updated = Date.now();
}

function onLine(line) {
  let m;
  try { m = JSON.parse(line); } catch { return; }
  if (!m?.room) return;
  const room = roomOf(String(m.room).slice(0, 80));
  if (m.ev === 'room') {
    for (const p of Object.values(room.players)) p.online = false;
    for (const c of m.clients ?? []) updatePlayer(room, c);
    for (const t of m.teams ?? []) {
      const team = teamOf(room, t.id);
      if (t.state && Object.keys(t.state).length) {
        const s = summarize(t.state);
        team.save = s.save;
        team.savedAt ??= Date.now();
        if (s.done) team.done = s.done;
      }
      // Checks done since that save are in the queue; items there are already in the feed if we saw them live.
      for (const q of t.queue ?? []) if (q.type === 'SET_CHECK_STATUS') applyPacket(room, q.clientId, q.type, q);
    }
  } else if (m.ev === 'clients') {
    const ids = new Set();
    for (const c of m.clients ?? []) { updatePlayer(room, c); ids.add(String(c.clientId)); }
    for (const [id, p] of Object.entries(room.players)) if (!ids.has(id)) p.online = false;
  } else if (m.ev === 'packet') {
    applyPacket(room, m.clientId, m.type, m.packet ?? {});
  } else return;
  room.updated = Date.now();
  persist();
  changed();
}

// ---------------- the tap connection ----------------
function connect() {
  const [host, port] = TAP.split(':');
  const sock = net.connect(Number(port), host);
  let buf = '';
  sock.setEncoding('utf8');
  sock.on('connect', () => { tapStatus = { connected: true, since: Date.now(), error: null }; changed(); });
  sock.on('data', (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) { onLine(buf.slice(0, i)); buf = buf.slice(i + 1); }
    if (buf.length > 16 * 1024 * 1024) buf = ''; // never hold a runaway line
  });
  sock.on('error', (e) => { tapStatus.error = e.code ?? e.message; });
  sock.on('close', () => {
    if (tapStatus.connected) { tapStatus = { connected: false, since: Date.now(), error: tapStatus.error }; changed(); }
    setTimeout(connect, 5000);
  });
}
if (TAP !== 'off') connect();

// ---------------- spoiler files: which checks exist in a seed ----------------
const spoilerCache = new Map(); // file -> { mtime, seed, checks }
function seedChecks(seed) {
  if (!seed) return null;
  const dir = path.join(config.sharedDir, SPOILER_DIR);
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.json')); } catch { return null; }
  for (const f of files) {
    const full = path.join(dir, f);
    let st;
    try { st = fs.statSync(full); } catch { continue; }
    if (st.size > 20 * 1024 * 1024) continue;
    let c = spoilerCache.get(full);
    if (!c || c.mtime !== st.mtimeMs) {
      c = { mtime: st.mtimeMs, seed: null, checks: null };
      try {
        const j = JSON.parse(fs.readFileSync(full, 'utf8'));
        c.seed = Number(j.finalSeed) || null;
        c.checks = Object.keys(j.locations ?? {}).map((n) => RC_BY_SPOILER.get(n)).filter((rc) => rc != null);
        c.file = f;
      } catch { /* not a spoiler */ }
      spoilerCache.set(full, c);
    }
    if (c.seed === seed) return { file: c.file, checks: c.checks };
  }
  return null;
}

// ---------------- to the browsers ----------------
function view() {
  const out = [];
  for (const r of Object.values(rooms)) {
    const teams = Object.values(r.teams).map((t) => {
      const seeds = Object.values(r.players).filter((p) => p.team === t.id && p.seed).map((p) => p.seed);
      const seed = seeds.sort((a, b) => seeds.filter((x) => x === b).length - seeds.filter((x) => x === a).length)[0] ?? 0;
      return { ...t, seed, spoiler: seedChecks(seed) };
    });
    out.push({ id: r.id, updated: r.updated, players: Object.values(r.players), teams });
  }
  return { t: 'state', tap: tapStatus, rooms: out.sort((a, b) => b.updated - a.updated) };
}

const live = new Set();
let pushTimer = null;
function changed() {
  if (pushTimer || !live.size) return;
  pushTimer = setTimeout(() => {
    pushTimer = null;
    const op = view();
    for (const inst of live) inst.io.to(inst.room).emit('mod:op', { id: inst.id, from: 0, op });
  }, 400);
}

export const hyruleType = {
  load(inst) { live.add(inst); },
  onIdle(inst) { live.delete(inst); },
  onDelete(id) { for (const inst of live) if (inst.id === id) live.delete(inst); },
  snapshot: () => view(),
  applyOp(inst, op) {
    if (op?.t === 'forget' && typeof op.room === 'string' && rooms[op.room]) {
      delete rooms[op.room];
      persist();
      changed();
      return null;
    }
    return null;
  },
};
