import { Server } from 'socket.io';
import { config, BUILD_ID } from './config.js';
import { db, sql, publicUser, publicChannel, hydrateMessages, isDmChannel, canSeeChannel, dmMembers, publicDm, dmsOf } from './db.js';
import { parseCookies, userFromToken, hashToken, sessionEvents } from './auth.js';
import { deleteAttachmentFiles } from './files.js';
import { convertLater, startConverting } from './convert.js';
import { sharedEvents } from './shared.js';
import { attachModules } from './modules.js';
import { CHARACTERS } from './modules/camp.js';
import { attachFeeds } from './feeds.js';
import { netlog, sources, nameOf, cleanIp } from './netwatch.js';
import { checkEnvelope, dmKeys, attachLinking } from './e2e.js';

/** One emoji (with its variation selectors, skin tone, flags and ZWJ sequences), nothing else. */
const EMOJI_RE = /^(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)$/u;
const isEmoji = (e) => typeof e === 'string' && e.length <= 32 && EMOJI_RE.test(e);

class UserError extends Error {}
const fail = (msg) => { throw new UserError(msg); };
const isId = (v) => Number.isInteger(v) && v > 0;
const isStreamId = (v) => v === null || (typeof v === 'string' && v.length > 0 && v.length <= 100);

const COLORS = ['#5865f2', '#eb459e', '#3ba55c', '#faa61a', '#ed4245', '#9b59b6', '#1abc9c', '#e67e22', '#3498db', '#e91e63'];
export const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export function attachRealtime(httpServer) {
  const io = new Server(httpServer, {
    maxHttpBufferSize: 2 * 1024 * 1024, // whiteboard strokes can be a few hundred KB
    serveClient: true,
    // Reject cross-origin websocket connections (defence against cross-site websocket hijacking).
    allowRequest: (req, cb) => {
      const origin = req.headers.origin;
      if (!origin) return cb(null, true);
      try { cb(null, new URL(origin).host === req.headers.host); } catch { cb(null, false); }
    },
  });

  /** userId -> Set<socketId> */
  const online = new Map();
  /** userId -> { userId, channelId, socketId, muted, deafened, camera, screen } */
  const voice = new Map();

  sources.voice = () => [...voice.values()];
  sources.channelName = (id) => sql('SELECT name FROM channels WHERE id = ?').get(id)?.name ?? null;
  const voiceSnapshot = () => [...voice.values()].map(({ socketId, watchers, ...rest }) => ({ ...rest, viewers: [...(watchers ?? [])] }));
  const broadcastVoice = () => io.emit('voice:states', voiceSnapshot());

  function leaveVoice(userId, { notifySelf = false } = {}) {
    const v = voice.get(userId);
    if (!v) return;
    voice.delete(userId);
    netlog('voice-leave', `${nameOf(userId)} left voice (#${sources.channelName(v.channelId) ?? '?'}) after ${Math.max(1, Math.round((Date.now() - v.joinedAt) / 60000))} min`, { uid: userId });
    for (const other of voice.values()) other.watchers?.delete(userId);
    const s = io.sockets.sockets.get(v.socketId);
    if (s) {
      s.leave(`voice:${v.channelId}`);
      if (notifySelf) s.emit('voice:kicked');
    }
    io.to(`voice:${v.channelId}`).emit('voice:peer-left', { userId, channelId: v.channelId });
    broadcastVoice();
  }

  // A device was signed out (from Settings, or by a password change): close its live connection.
  sessionEvents.on('revoked', (hashes) => {
    const gone = new Set(hashes);
    for (const s of io.sockets.sockets.values()) if (gone.has(s.data.sid)) { s.emit('session:revoked'); s.disconnect(true); }
  });

  sharedEvents.on('changed', (d) => io.emit('shared:changed', d));
  const modules = attachModules(io);
  const feeds = attachFeeds(io);

  io.use((socket, next) => {
    const token = parseCookies(socket.handshake.headers.cookie).sid;
    const user = userFromToken(token);
    if (!user) return next(new Error('unauthorized'));
    socket.data.userId = user.id;
    socket.data.sid = hashToken(token);
    next();
  });

  /** Send a channel's event to everyone who can see it: the whole server, or just a DM's members. */
  const emitTo = (channelId, event, payload) => {
    if (!isDmChannel(channelId)) { io.emit(event, payload); return; }
    for (const uid of dmMembers(channelId)) io.to(`user:${uid}`).emit(event, payload);
  };

  // A video that needed converting is ready (or can't be): show the message again.
  startConverting((messageId) => {
    const m = sql('SELECT * FROM messages WHERE id = ?').get(messageId);
    if (m) emitTo(m.channel_id, 'message:update', hydrateMessages([m])[0]);
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    socket.join(`user:${userId}`); // private events (DMs) for this user, on all their devices
    const me = () => sql('SELECT * FROM users WHERE id = ?').get(userId);

    function on(event, handler) {
      socket.on(event, async (payload, ack) => {
        if (typeof ack !== 'function') ack = () => {};
        try {
          const result = await handler(payload && typeof payload === 'object' ? payload : {});
          ack(result ?? { ok: true });
        } catch (e) {
          if (e instanceof UserError || e.expose) ack({ error: e.message });
          else { console.error(`[${event}]`, e); ack({ error: 'Internal error' }); }
        }
      });
    }

    // ---- presence ----
    const wasOnline = online.has(userId);
    if (!wasOnline) online.set(userId, new Set());
    online.get(userId).add(socket.id);
    if (!wasOnline) socket.broadcast.emit('presence', { userId, online: true });

    // ---- initial state ----
    const lastIds = {};
    for (const r of sql('SELECT channel_id, MAX(id) AS last FROM messages WHERE channel_id NOT IN (SELECT channel_id FROM dm_members) OR channel_id IN (SELECT channel_id FROM dm_members WHERE user_id = ?) GROUP BY channel_id').all(userId)) lastIds[r.channel_id] = r.last;
    socket.emit('init', {
      me: publicUser(me()),
      server: { name: config.serverName, maxUploadBytes: config.maxUploadBytes, build: BUILD_ID },
      users: sql('SELECT * FROM users ORDER BY display_name').all().map((u) => ({ ...publicUser(u), online: online.has(u.id) })),
      channels: sql('SELECT * FROM channels WHERE id NOT IN (SELECT channel_id FROM dm_members) ORDER BY position, id').all().map(publicChannel),
      dms: dmsOf(userId),
      voice: voiceSnapshot(),
      lastMessageIds: lastIds,
      ...modules.initPayload(),
      ...feeds.initPayload(),
    });

    modules.register(socket, on, me);
    feeds.register(socket, on);
    attachLinking(io, socket, on);

    // ---- messages ----
    on('messages:fetch', ({ channelId, before }) => {
      if (!isId(channelId) || !canSeeChannel(channelId, userId)) fail('Bad channel');
      const rows = before && isId(before)
        ? sql('SELECT * FROM messages WHERE channel_id = ? AND id < ? ORDER BY id DESC LIMIT 50').all(channelId, before)
        : sql('SELECT * FROM messages WHERE channel_id = ? ORDER BY id DESC LIMIT 50').all(channelId);
      return { messages: hydrateMessages(rows.reverse()), hasMore: rows.length === 50 };
    });

    // Which device keys the members of a DM have, so the sender's app can seal a message for them.
    on('dm:keys', ({ channelId }) => {
      if (!isId(channelId) || !isDmChannel(channelId) || !canSeeChannel(channelId, userId)) fail('Unknown DM');
      return dmKeys(channelId);
    });

    on('message:send', ({ channelId, content, attachmentIds, replyTo, e2e }) => {
      const ch = isId(channelId) && sql('SELECT * FROM channels WHERE id = ?').get(channelId);
      if (!ch || ch.type !== 'text' || !canSeeChannel(channelId, userId)) fail('Unknown channel');
      // DMs are end-to-end encrypted: only a sealed envelope is accepted, never plain text.
      const sealed = isDmChannel(channelId) ? checkEnvelope(e2e) : null;
      if (isDmChannel(channelId) && !sealed) fail('Direct messages are end-to-end encrypted now: reload Campfire to send this');
      content = sealed ? '' : typeof content === 'string' ? content.trim() : '';
      if (content.length > 4000) fail('Message too long (4000 max)');
      const ids = Array.isArray(attachmentIds) ? attachmentIds.filter((x) => typeof x === 'string').slice(0, 10) : [];
      if (!content && !ids.length && !sealed) fail('Empty message');
      for (const id of ids) {
        const a = sql('SELECT * FROM attachments WHERE id = ?').get(id);
        if (!a || a.uploader_id !== userId || a.message_id !== null) fail('Invalid attachment');
      }
      const reply = isId(replyTo) ? sql('SELECT id FROM messages WHERE id = ? AND channel_id = ?').get(replyTo, channelId) : null;
      const r = sql('INSERT INTO messages (channel_id, user_id, content, e2e, reply_to, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(channelId, userId, content, sealed, reply ? reply.id : null, Date.now());
      const msgId = Number(r.lastInsertRowid);
      for (const id of ids) {
        sql('UPDATE attachments SET message_id = ? WHERE id = ?').run(msgId, id);
        if (!sealed) convertLater(sql('SELECT * FROM attachments WHERE id = ?').get(id));
      }
      const [msg] = hydrateMessages([sql('SELECT * FROM messages WHERE id = ?').get(msgId)]);
      emitTo(channelId, 'message:new', msg);
      if (!isDmChannel(channelId)) netlog('msg', `${nameOf(userId)} posted in #${ch.name}${ids.length ? ` with ${ids.length} attachment${ids.length > 1 ? 's' : ''}` : ''}`, { uid: userId, ips: [cleanIp(socket.handshake.address)] });
      return { message: msg };
    });

    on('message:edit', ({ id, content, e2e }) => {
      const m = isId(id) && sql('SELECT * FROM messages WHERE id = ?').get(id);
      if (!m || m.bot || m.user_id !== userId) fail('Cannot edit that message');
      if (isDmChannel(m.channel_id)) {
        const sealed = checkEnvelope(e2e);
        if (!sealed) fail('Direct messages are end-to-end encrypted now: reload Campfire to edit this');
        sql('UPDATE messages SET content = \'\', e2e = ?, edited_at = ? WHERE id = ?').run(sealed, Date.now(), id);
        const [msg] = hydrateMessages([sql('SELECT * FROM messages WHERE id = ?').get(id)]);
        emitTo(m.channel_id, 'message:update', msg);
        return;
      }
      content = typeof content === 'string' ? content.trim() : '';
      if (!content || content.length > 4000) fail('Invalid content');
      sql('UPDATE messages SET content = ?, edited_at = ? WHERE id = ?').run(content, Date.now(), id);
      const [msg] = hydrateMessages([sql('SELECT * FROM messages WHERE id = ?').get(id)]);
      emitTo(m.channel_id, 'message:update', msg);
    });

    on('message:delete', ({ id }) => {
      const m = isId(id) && sql('SELECT * FROM messages WHERE id = ?').get(id);
      if (!m || ((m.bot || m.user_id !== userId) && !me().is_admin)) fail('Cannot delete that message');
      const atts = sql('SELECT id FROM attachments WHERE message_id = ?').all(id);
      sql('DELETE FROM attachments WHERE message_id = ?').run(id);
      sql('DELETE FROM messages WHERE id = ?').run(id);
      deleteAttachmentFiles(atts);
      emitTo(m.channel_id, 'message:delete', { id, channelId: m.channel_id });
    });

    // Reactions: toggle one emoji of yours on a message. Everyone gets the updated message.
    on('message:react', ({ id, emoji, on: add }) => {
      const m = isId(id) && sql('SELECT * FROM messages WHERE id = ?').get(id);
      if (!m || !canSeeChannel(m.channel_id, userId)) fail('Unknown message');
      if (!isEmoji(emoji)) fail("That isn't an emoji");
      if (add) {
        const kinds = sql('SELECT COUNT(DISTINCT emoji) AS n FROM reactions WHERE message_id = ?').get(id).n;
        const has = sql('SELECT 1 FROM reactions WHERE message_id = ? AND emoji = ? LIMIT 1').get(id, emoji);
        if (!has && kinds >= 20) fail('That message has plenty of reactions already');
        sql('INSERT OR IGNORE INTO reactions (message_id, user_id, emoji, created_at) VALUES (?, ?, ?, ?)').run(id, userId, emoji, Date.now());
      } else {
        sql('DELETE FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?').run(id, userId, emoji);
      }
      const [msg] = hydrateMessages([sql('SELECT * FROM messages WHERE id = ?').get(id)]);
      emitTo(m.channel_id, 'message:update', msg);
    });

    on('typing', ({ channelId }) => {
      if (!isId(channelId) || !canSeeChannel(channelId, userId)) return;
      if (!isDmChannel(channelId)) { socket.broadcast.emit('typing', { channelId, userId }); return; }
      for (const uid of dmMembers(channelId)) if (uid !== userId) io.to(`user:${uid}`).emit('typing', { channelId, userId });
    });

    // ---- direct messages ----
    // Open (or create) a conversation with one or more people. The same set of people always
    // lands in the same conversation.
    on('dm:open', ({ userIds }) => {
      const others = [...new Set((Array.isArray(userIds) ? userIds : []).filter(isId))].filter((id) => id !== userId);
      if (!others.length) fail('Pick someone to message');
      if (others.length > 9) fail('Group messages can have up to 10 people');
      for (const id of others) if (!sql('SELECT 1 FROM users WHERE id = ?').get(id)) fail('Unknown user');
      const members = [userId, ...others].sort((a, b) => a - b);
      const key = members.join(',');
      const existing = sql('SELECT channel_id, GROUP_CONCAT(user_id) AS m FROM (SELECT channel_id, user_id FROM dm_members WHERE channel_id IN (SELECT channel_id FROM dm_members WHERE user_id = ?) ORDER BY channel_id, user_id) GROUP BY channel_id').all(userId)
        .find((r) => r.m === key);
      if (existing) return { dm: publicDm(existing.channel_id) };
      let dm;
      db.exec('BEGIN');
      try {
        const r = sql('INSERT INTO channels (name, type, topic, position, created_at) VALUES (?, ?, ?, ?, ?)').run('', 'text', '', -1, Date.now());
        const id = Number(r.lastInsertRowid);
        for (const uid of members) sql('INSERT INTO dm_members (channel_id, user_id) VALUES (?, ?)').run(id, uid);
        db.exec('COMMIT');
        dm = publicDm(id);
      } catch (e) { db.exec('ROLLBACK'); throw e; }
      for (const uid of members) io.to(`user:${uid}`).emit('dm:new', dm);
      return { dm };
    });

    // ---- channels ----
    on('channel:create', ({ name, type }) => {
      if (type !== 'text' && type !== 'voice') fail('Bad type');
      name = typeof name === 'string' ? name.trim() : '';
      if (type === 'text') name = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, '');
      if (!name || name.length > 50) fail('Channel name must be 1-50 characters');
      const pos = (sql('SELECT MAX(position) AS p FROM channels').get().p ?? 0) + 1;
      const r = sql('INSERT INTO channels (name, type, position, created_at) VALUES (?, ?, ?, ?)').run(name, type, pos, Date.now());
      const ch = publicChannel(sql('SELECT * FROM channels WHERE id = ?').get(Number(r.lastInsertRowid)));
      io.emit('channel:create', ch);
      return { channel: ch };
    });

    on('channel:update', ({ id, name, topic }) => {
      const ch = isId(id) && sql('SELECT * FROM channels WHERE id = ?').get(id);
      if (!ch || isDmChannel(id)) fail('Unknown channel');
      if (typeof name === 'string') {
        name = name.trim();
        if (ch.type === 'text') name = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, '');
        if (!name || name.length > 50) fail('Channel name must be 1-50 characters');
      } else name = ch.name;
      topic = typeof topic === 'string' ? topic.trim().slice(0, 300) : ch.topic;
      sql('UPDATE channels SET name = ?, topic = ? WHERE id = ?').run(name, topic, id);
      io.emit('channel:update', publicChannel(sql('SELECT * FROM channels WHERE id = ?').get(id)));
    });

    on('channel:delete', ({ id }) => {
      if (!me().is_admin) fail('Only admins can delete channels');
      const ch = isId(id) && sql('SELECT * FROM channels WHERE id = ?').get(id);
      if (!ch || isDmChannel(id)) fail('Unknown channel');
      for (const v of [...voice.values()]) if (v.channelId === id) leaveVoice(v.userId, { notifySelf: true });
      const atts = sql('SELECT a.id FROM attachments a JOIN messages m ON m.id = a.message_id WHERE m.channel_id = ?').all(id);
      db.exec('BEGIN');
      try {
        sql('DELETE FROM attachments WHERE message_id IN (SELECT id FROM messages WHERE channel_id = ?)').run(id);
        sql('DELETE FROM messages WHERE channel_id = ?').run(id);
        sql('DELETE FROM channels WHERE id = ?').run(id);
        db.exec('COMMIT');
      } catch (e) { db.exec('ROLLBACK'); throw e; }
      deleteAttachmentFiles(atts);
      io.emit('channel:delete', { id });
    });

    // ---- profile ----
    on('profile:update', ({ displayName, color, avatarId }) => {
      const u = me();
      let name = u.display_name, col = u.color, av = u.avatar_id;
      if (displayName !== undefined) {
        name = typeof displayName === 'string' ? displayName.trim() : '';
        if (!name || name.length > 32) fail('Display name must be 1-32 characters');
      }
      if (color !== undefined) {
        if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) fail('Bad color');
        col = color;
      }
      if (avatarId !== undefined) {
        if (avatarId === null) av = null;
        else {
          const a = typeof avatarId === 'string' && sql('SELECT * FROM attachments WHERE id = ?').get(avatarId);
          if (!a || a.uploader_id !== userId || !a.mime.startsWith('image/')) fail('Bad avatar');
          av = a.id;
        }
      }
      sql('UPDATE users SET display_name = ?, color = ?, avatar_id = ? WHERE id = ?').run(name, col, av, userId);
      io.emit('user:update', { ...publicUser(me()), online: true });
    });

    // Your character (the member list and the Campsite).
    on('profile:hero', ({ hero }) => {
      if (!CHARACTERS.includes(hero)) fail('Unknown character');
      sql('UPDATE users SET hero = ? WHERE id = ?').run(hero, userId);
      io.emit('user:update', { ...publicUser(me()), online: true });
    });

    // ---- voice ----
    on('voice:join', ({ channelId, muted, deafened }) => {
      const ch = isId(channelId) && sql('SELECT * FROM channels WHERE id = ?').get(channelId);
      if (!ch || ch.type !== 'voice') fail('Unknown voice channel');
      const existing = voice.get(userId);
      if (existing) leaveVoice(userId, { notifySelf: existing.socketId !== socket.id });
      const peers = [...voice.values()].filter((v) => v.channelId === channelId).map((v) => v.userId);
      voice.set(userId, { userId, channelId, socketId: socket.id, muted: !!muted, deafened: !!deafened, camera: null, screen: null, watchers: new Set(), joinedAt: Date.now() });
      socket.join(`voice:${channelId}`);
      socket.to(`voice:${channelId}`).emit('voice:peer-joined', { userId, channelId });
      broadcastVoice();
      netlog('voice-join', `${nameOf(userId)} joined voice in #${ch.name}${peers.length ? ` with ${peers.map(nameOf).join(', ')}` : ' (nobody else there yet)'}`, { uid: userId, ips: [cleanIp(socket.handshake.address)] });
      return { peers };
    });

    on('voice:leave', () => {
      const v = voice.get(userId);
      if (v && v.socketId === socket.id) leaveVoice(userId);
    });

    on('voice:state', ({ muted, deafened, camera, screen }) => {
      const v = voice.get(userId);
      if (!v || v.socketId !== socket.id) return;
      if (muted !== undefined) v.muted = !!muted;
      if (deafened !== undefined) v.deafened = !!deafened;
      if (camera !== undefined) { if (!isStreamId(camera)) fail('bad'); if (!!camera !== !!v.camera) netlog(camera ? 'cam-on' : 'cam-off', `${nameOf(userId)} turned their camera ${camera ? 'on' : 'off'}`, { uid: userId }); v.camera = camera; }
      if (screen !== undefined) { if (!isStreamId(screen)) fail('bad'); if (!!screen !== !!v.screen) netlog(screen ? 'screen-on' : 'screen-off', `${nameOf(userId)} ${screen ? 'started' : 'stopped'} sharing their screen`, { uid: userId }); v.screen = screen; if (!screen) v.watchers.clear(); }
      broadcastVoice();
    });

    // Relay WebRTC signaling (SDP/ICE) between two users in the same voice channel.
    on('voice:signal', ({ to, data }) => {
      const from = voice.get(userId);
      const target = isId(to) && voice.get(to);
      if (!from || from.socketId !== socket.id || !target || target.channelId !== from.channelId) return;
      io.to(target.socketId).emit('voice:signal', { from: userId, data });
    });

    // A viewer opts in/out of receiving someone's screen share (saves the streamer's upload bandwidth).
    on('stream:watch', ({ userId: target, watching }) => {
      const from = voice.get(userId);
      const t = isId(target) && voice.get(target);
      if (!from || !t || t.channelId !== from.channelId) return;
      io.to(t.socketId).emit('stream:viewer', { viewerId: userId, watching: !!watching });
      if (!!watching !== t.watchers.has(userId)) netlog(watching ? 'watch-on' : 'watch-off', `${nameOf(userId)} ${watching ? 'started' : 'stopped'} watching ${nameOf(t.userId)}'s screen`, { uid: userId });
      if (watching) t.watchers.add(userId); else t.watchers.delete(userId);
      broadcastVoice();
    });

    socket.on('disconnect', () => {
      const v = voice.get(userId);
      if (v && v.socketId === socket.id) leaveVoice(userId);
      const set = online.get(userId);
      if (set) {
        set.delete(socket.id);
        if (!set.size) {
          online.delete(userId);
          io.emit('presence', { userId, online: false });
        }
      }
    });
  });

  return {
    io,
    /** A notice from the server in a server channel (by name, else the first one), signed `bot`. */
    postNotice(channel, bot, content) {
      const chans = sql("SELECT * FROM channels WHERE type = 'text' AND id NOT IN (SELECT channel_id FROM dm_members) ORDER BY position, id").all();
      const ch = chans.find((c) => c.name.toLowerCase() === channel) ?? chans[0];
      const owner = sql('SELECT id FROM users ORDER BY is_admin DESC, id LIMIT 1').get();
      if (!ch || !owner) return;
      const r = sql('INSERT INTO messages (channel_id, user_id, content, bot, created_at) VALUES (?, ?, ?, ?, ?)').run(ch.id, owner.id, String(content).slice(0, 4000), bot, Date.now());
      io.emit('message:new', hydrateMessages([sql('SELECT * FROM messages WHERE id = ?').get(Number(r.lastInsertRowid))])[0]);
    },
    onUserCreated(u) { io.emit('user:update', { ...publicUser(u), online: false }); },
  };
}
