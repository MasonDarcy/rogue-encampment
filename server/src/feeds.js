import { netlog, nameOf } from './netwatch.js';

/**
 * Live audio feeds: someone broadcasts an audio source (a guitar through an audio interface, a
 * mic, a movie or app's sound) as its own labelled channel, and anyone can tune in alongside
 * voice and music.
 *
 * Audio goes straight from the broadcaster to each listener over WebRTC (ZeroTier gives direct
 * routes), so this file only keeps the list of feeds and relays the connection setup. Feeds live
 * in memory: they end when the broadcaster stops or disconnects.
 */

const KINDS = ['guitar', 'music', 'movie', 'game', 'talk', 'other'];
const MAX_FEEDS_PER_USER = 4;

class FeedError extends Error { expose = true; }
const bad = (m) => { throw new FeedError(m); };
const isFeedId = (v) => Number.isInteger(v) && v > 0;

export function attachFeeds(io) {
  /** id -> { id, ownerId, socketId, kind, title, detail, startedAt, listeners: Map(userId -> socketId) } */
  const feeds = new Map();
  let nextId = 1;

  const pub = (f) => ({ id: f.id, ownerId: f.ownerId, kind: f.kind, title: f.title, detail: f.detail, startedAt: f.startedAt, listeners: [...f.listeners.keys()] });
  const list = () => [...feeds.values()].map(pub);
  const broadcast = () => io.emit('feeds', list());

  function clean(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }

  function stop(f) {
    feeds.delete(f.id);
    netlog('feed-off', `${nameOf(f.ownerId)}'s feed "${f.title}" ended`, { uid: f.ownerId });
    for (const sid of f.listeners.values()) io.to(sid).emit('feed:ended', { id: f.id });
    broadcast();
  }

  return {
    initPayload: () => ({ feeds: list() }),

    register(socket, on) {
      const userId = socket.data.userId;

      on('feed:start', ({ kind, title, detail }) => {
        if (!KINDS.includes(kind)) bad('Pick what kind of feed it is');
        title = clean(title, 60);
        if (!title) bad('Give the feed a name');
        if ([...feeds.values()].filter((f) => f.ownerId === userId).length >= MAX_FEEDS_PER_USER) bad(`You can run up to ${MAX_FEEDS_PER_USER} feeds at once`);
        const f = { id: nextId++, ownerId: userId, socketId: socket.id, kind, title, detail: clean(detail, 120), startedAt: Date.now(), listeners: new Map() };
        feeds.set(f.id, f);
        broadcast();
        netlog('feed-on', `${nameOf(userId)} went live with a ${kind} feed, "${title}"`, { uid: userId });
        return { feed: pub(f) };
      });

      on('feed:update', ({ id, kind, title, detail }) => {
        const f = feeds.get(id);
        if (!f || f.ownerId !== userId) bad('Not your feed');
        if (kind !== undefined) { if (!KINDS.includes(kind)) bad('Bad kind'); f.kind = kind; }
        if (title !== undefined) { title = clean(title, 60); if (title) f.title = title; }
        if (detail !== undefined) f.detail = clean(detail, 120);
        broadcast();
      });

      on('feed:stop', ({ id }) => {
        const f = feeds.get(id);
        if (!f || f.ownerId !== userId) bad('Not your feed');
        stop(f);
      });

      on('feed:listen', ({ id, on: listening }) => {
        const f = isFeedId(id) && feeds.get(id);
        if (!f) bad('That feed has ended');
        if (f.ownerId === userId) bad('That\'s your own feed');
        if (listening) {
          f.listeners.set(userId, socket.id);
          io.to(f.socketId).emit('feed:listener', { id, userId, on: true });
        } else if (f.listeners.get(userId) === socket.id) {
          f.listeners.delete(userId);
          io.to(f.socketId).emit('feed:listener', { id, userId, on: false });
        }
        broadcast();
      });

      // WebRTC setup between the broadcaster and one listener.
      on('feed:signal', ({ id, to, data }) => {
        const f = feeds.get(id);
        if (!f || !data || typeof data !== 'object') return;
        if (f.ownerId === userId && f.socketId === socket.id) {
          const sid = f.listeners.get(to);
          if (sid) io.to(sid).emit('feed:signal', { id, from: userId, data });
        } else if (f.listeners.get(userId) === socket.id && to === f.ownerId) {
          io.to(f.socketId).emit('feed:signal', { id, from: userId, data });
        }
      });

      socket.on('disconnect', () => {
        let changed = false;
        for (const f of [...feeds.values()]) {
          if (f.socketId === socket.id) { stop(f); continue; }
          for (const [uid, sid] of f.listeners) {
            if (sid === socket.id) { f.listeners.delete(uid); io.to(f.socketId).emit('feed:listener', { id: f.id, userId: uid, on: false }); changed = true; }
          }
        }
        if (changed) broadcast();
      });
    },
  };
}
