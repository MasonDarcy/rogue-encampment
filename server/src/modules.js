import { db, sql } from './db.js';
import { whiteboardType } from './modules/whiteboard.js';
import { lifeType } from './modules/life.js';
import { musicType } from './modules/music.js';
import { scrabbleType } from './scrabble.js';
import { arcadeType } from './modules/arcade.js';
import { wikiType } from './modules/wiki.js';
import { steamType } from './modules/steam.js';
import { lootType } from './modules/loot.js';
import { campType, CHARACTERS } from './modules/camp.js';
import { gemsType } from './modules/gems.js';
import { hyruleType } from './modules/hyrule.js';
import { w40kType } from './modules/w40k.js';
import { viewType } from './modules/view.js';
import { gamecastType } from './modules/gamecast.js';
import { artilleryType } from './modules/artillery.js';
import { pinballType } from './modules/pinball.js';
import { dosNetClose } from './dosnet.js';
import { netwatchType, netlog, sources, nameOf, cleanIp } from './netwatch.js';

/**
 * Activities ("modules"): shared interactive things like a whiteboard or the Game of Life.
 *
 * This file owns what every activity needs: creating/renaming/deleting instances, who is in
 * each one, relaying live "ephemeral" messages (cursors, half-drawn strokes) and routing
 * operations to the activity's own server logic. Each activity type then only has to say:
 *   snapshot(inst, userId)    -> what a newcomer receives (made for them, if it matters)
 *   applyOp(inst, op, user)   -> validate/persist an operation; return what to broadcast (or null)
 *   onActive/onIdle(inst)     -> optional, e.g. start/stop a simulation while people are watching
 */

db.exec(`
CREATE TABLE IF NOT EXISTS modules (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  created_by INTEGER,
  created_at INTEGER NOT NULL,
  state TEXT
);
CREATE TABLE IF NOT EXISTS module_items (
  module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (module_id, id)
);
`);

// Characters picked in a Campsite before they were saved per person: carry them over once.
for (const row of db.prepare("SELECT state FROM modules WHERE type = 'camp' ORDER BY id").all()) {
  let picks = {};
  try { picks = JSON.parse(row.state)?.picks ?? {}; } catch { /* none */ }
  for (const [uid, c] of Object.entries(picks)) if (CHARACTERS.includes(c)) db.prepare('UPDATE users SET hero = ? WHERE id = ? AND hero IS NULL').run(c, Number(uid));
}

const TYPES = { whiteboard: whiteboardType, life: lifeType, music: musicType, scrabble: scrabbleType, arcade: arcadeType, wiki: wikiType, steam: steamType, loot: lootType, patchnotes: viewType, diablo: gamecastType, dos: { ...gamecastType, onDelete: dosNetClose }, netwatch: netwatchType, showdown: { snapshot: () => ({}), applyOp: () => null }, gems: gemsType, artillery: artilleryType, pinball: pinballType, camp: campType, hyrule: hyruleType, w40k: w40kType, wow: { snapshot: () => ({}), applyOp: () => null }, guitarhub: { snapshot: () => ({}), applyOp: () => null }, ttc: viewType, season: viewType, weather: viewType };

class ModError extends Error { expose = true; }
export const modFail = (m) => { throw new ModError(m); };
export { ModError };

const isId = (v) => Number.isInteger(v) && v > 0;

/*
 * Side chat, one per activity (the panel under the mixer). Kept in memory only: it lives as long
 * as the activity and is gone when the activity is deleted (or the server restarts). Only people
 * looking at the activity receive it (socket room chat:<id>). NET//WATCH never sees the text.
 */
const chats = new Map(); // activity id -> { seq, msgs: [{ id, uid, text, at }] }
const CHAT_MAX = 200;
const chatRoom = (id) => `chat:${id}`;
const publicModule = (m) => ({ id: m.id, type: m.type, name: m.name, createdBy: m.created_by, createdAt: m.created_at });

export function attachModules(io) {
  /** In-memory instances for modules someone has open: id -> { row, type, members: Map(socketId -> userId), data } */
  const live = new Map();
  sources.activities = () => [...live.values()].map((i) => ({ type: i.row.type, name: i.row.name, uids: [...new Set(i.members.values())], pc: i.row.type === 'arcade' ? i.data?.pc ?? null : null }));
  /** Short public summary per activity (e.g. what's playing), shown in everyone's sidebar. */
  const info = new Map();

  const roomOf = (id) => `mod:${id}`;

  function load(id) {
    let inst = live.get(id);
    if (inst) return inst;
    const row = sql('SELECT * FROM modules WHERE id = ?').get(id);
    if (!row || !TYPES[row.type]) return null;
    inst = { id, row, type: TYPES[row.type], members: new Map(), data: null, io, room: roomOf(id) };
    inst.setInfo = (v) => {
      if (JSON.stringify(info.get(id) ?? null) === JSON.stringify(v ?? null)) return;
      if (v) info.set(id, v); else info.delete(id);
      io.emit('mod:info', { id, info: v ?? null });
    };
    inst.type.load?.(inst);
    live.set(id, inst);
    return inst;
  }

  function presence(inst) {
    return [...new Set(inst.members.values())];
  }

  function broadcastPresence(inst) {
    io.emit('mod:presence', { id: inst.id, userIds: presence(inst) });
  }

  function leave(inst, socket) {
    if (!inst.members.delete(socket.id)) return;
    socket.leave(inst.room);
    const uid = socket.data.userId;
    if (![...inst.members.values()].includes(uid)) {
      inst.type.onMemberLeave?.(inst, uid);
      netlog('act-leave', `${nameOf(uid)} left ${inst.row.type} "${inst.row.name}"`, { uid });
    }
    io.to(inst.room).emit('mod:ephemeral', { id: inst.id, from: socket.data.userId, data: { t: 'bye' } });
    broadcastPresence(inst);
    if (!inst.members.size) {
      inst.type.onIdle?.(inst);
      inst.type.save?.(inst);
      inst.setInfo(null);
      live.delete(inst.id);
    }
  }

  function snapshotList() {
    return sql('SELECT * FROM modules ORDER BY created_at').all().map(publicModule);
  }

  function presenceMap() {
    const out = {};
    for (const inst of live.values()) out[inst.id] = presence(inst);
    return out;
  }

  // Save running activities periodically (and on shutdown) so nothing much is lost on a crash.
  setInterval(() => { for (const inst of live.values()) inst.type.save?.(inst); }, 15000).unref();
  const saveAll = () => { for (const inst of live.values()) inst.type.save?.(inst); };
  process.on('SIGINT', () => { saveAll(); process.exit(0); });
  process.on('SIGTERM', () => { saveAll(); process.exit(0); });

  return {
    initPayload: () => ({ modules: snapshotList(), modulePresence: presenceMap(), moduleTypes: Object.keys(TYPES), moduleInfo: Object.fromEntries(info) }),

    /** Register handlers on a connected socket. `on` is realtime.js's ack/error wrapper. */
    register(socket, on, me) {
      const userId = socket.data.userId;
      const joined = new Set();
      let chatWatching = null;
      let chatTimes = [];

      // The side chat of the activity you're looking at (id null: none). Returns its messages.
      on('mod:chatWatch', ({ id }) => {
        if (chatWatching) socket.leave(chatRoom(chatWatching));
        chatWatching = null;
        if (id === null || id === undefined) return { msgs: [] };
        if (!isId(id) || !sql('SELECT id FROM modules WHERE id = ?').get(id)) modFail('Unknown activity');
        chatWatching = id;
        socket.join(chatRoom(id));
        return { msgs: chats.get(id)?.msgs ?? [] };
      });

      on('mod:chat', ({ id, text }) => {
        if (!isId(id) || chatWatching !== id) modFail('Open the activity first');
        text = typeof text === 'string' ? text.trim() : '';
        if (!text) modFail('Say something');
        if (text.length > 2000) modFail('Too long: 2000 characters at most');
        const now = Date.now();
        chatTimes = chatTimes.filter((t) => now - t < 5000);
        if (chatTimes.length >= 8) modFail('Slow down a little');
        chatTimes.push(now);
        let c = chats.get(id);
        if (!c) chats.set(id, (c = { seq: 0, msgs: [] }));
        const msg = { id: ++c.seq, uid: userId, text, at: now };
        c.msgs.push(msg);
        if (c.msgs.length > CHAT_MAX) c.msgs.shift();
        io.to(chatRoom(id)).emit('mod:chat', { id, msg });
        return { ok: true };
      });

      on('mod:create', ({ type, name }) => {
        if (!TYPES[type]) modFail('Unknown activity type');
        name = typeof name === 'string' ? name.trim().slice(0, 50) : '';
        if (!name) modFail('Give it a name');
        if (sql('SELECT COUNT(*) AS n FROM modules').get().n >= 100) modFail('Too many activities: delete some first');
        const r = sql('INSERT INTO modules (type, name, created_by, created_at, state) VALUES (?, ?, ?, ?, ?)')
          .run(type, name, userId, Date.now(), JSON.stringify(TYPES[type].initialState?.() ?? null));
        const m = publicModule(sql('SELECT * FROM modules WHERE id = ?').get(Number(r.lastInsertRowid)));
        io.emit('mod:created', m);
        netlog('act-create', `${nameOf(userId)} created a new ${type} activity, "${name}"`, { uid: userId });
        return { module: m };
      });

      on('mod:rename', ({ id, name }) => {
        const row = isId(id) && sql('SELECT * FROM modules WHERE id = ?').get(id);
        if (!row) modFail('Unknown activity');
        name = typeof name === 'string' ? name.trim().slice(0, 50) : '';
        if (!name) modFail('Give it a name');
        sql('UPDATE modules SET name = ? WHERE id = ?').run(name, id);
        const inst = live.get(id);
        if (inst) inst.row.name = name;
        io.emit('mod:updated', publicModule(sql('SELECT * FROM modules WHERE id = ?').get(id)));
      });

      on('mod:delete', ({ id }) => {
        const row = isId(id) && sql('SELECT * FROM modules WHERE id = ?').get(id);
        if (!row) modFail('Unknown activity');
        if (row.created_by !== userId && !me().is_admin) modFail('Only whoever made it (or an admin) can delete it');
        const inst = live.get(id);
        if (inst) { inst.type.onIdle?.(inst); live.delete(id); io.in(inst.room).socketsLeave(inst.room); }
        info.delete(id);
        sql('DELETE FROM modules WHERE id = ?').run(id);
        netlog('act-delete', `${nameOf(userId)} deleted ${row.type} "${row.name}"`, { uid: userId });
        TYPES[row.type]?.onDelete?.(id);
        chats.delete(id);
        io.in(chatRoom(id)).socketsLeave(chatRoom(id));
        io.emit('mod:deleted', { id });
      });

      on('mod:join', ({ id }) => {
        const inst = isId(id) && load(id);
        if (!inst) modFail('Unknown activity');
        const wasEmpty = !inst.members.size;
        if (![...inst.members.values()].includes(userId)) netlog('act-join', `${nameOf(userId)} opened ${inst.row.type} "${inst.row.name}"${wasEmpty ? '' : ` with ${[...new Set(inst.members.values())].map(nameOf).join(', ')}`}`, { uid: userId });
        inst.members.set(socket.id, userId);
        joined.add(id);
        socket.join(inst.room);
        if (wasEmpty) inst.type.onActive?.(inst);
        broadcastPresence(inst);
        return { module: publicModule(inst.row), snapshot: inst.type.snapshot(inst, userId) };
      });

      on('mod:leave', ({ id }) => {
        const inst = live.get(id);
        if (inst) leave(inst, socket);
        joined.delete(id);
      });

      on('mod:op', ({ id, op }) => {
        const inst = live.get(id);
        if (!inst || !inst.members.has(socket.id)) modFail('Open the activity first');
        if (!op || typeof op !== 'object') modFail('Bad operation');
        const out = inst.type.applyOp(inst, op, { id: userId, isAdmin: !!me().is_admin, ip: cleanIp(socket.handshake.address) });
        if (out) socket.to(inst.room).emit('mod:op', { id, from: userId, op: out });
        return { ok: true };
      });

      // Cursors, half-finished strokes, laser pointer: relayed, never stored.
      socket.on('mod:ephemeral', (msg) => {
        const inst = msg && live.get(msg.id);
        if (!inst || !inst.members.has(socket.id) || typeof msg.data !== 'object') return;
        socket.to(inst.room).volatile.emit('mod:ephemeral', { id: msg.id, from: userId, data: msg.data });
      });

      // WebRTC setup between two people in the same activity (e.g. the arcade's game stream).
      socket.on('mod:signal', (msg) => {
        const inst = msg && live.get(msg.id);
        if (!inst || !inst.members.has(socket.id) || !msg.data || typeof msg.data !== 'object') return;
        for (const [sid, uid] of inst.members) if (uid === msg.to) io.to(sid).emit('mod:signal', { id: msg.id, from: userId, data: msg.data });
      });

      socket.on('disconnect', () => {
        for (const id of joined) { const inst = live.get(id); if (inst) leave(inst, socket); }
      });
    },
  };
}
