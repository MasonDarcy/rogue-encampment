import { settings } from './settings.js';

export const state = {
  me: null,
  server: null,
  users: new Map(), // id -> user (with .online)
  channels: new Map(), // id -> channel
  voice: new Map(), // userId -> { userId, channelId, muted, deafened, camera, screen, joinedAt }
  lastMessageIds: new Map(), // channelId -> last message id
  messages: new Map(), // channelId -> { list: [], hasMore: bool, loaded: bool }
  view: null, // { kind: 'text' | 'voice', channelId }
  socket: null,
  engine: null,
  connected: false,
  modules: new Map(), // activity id -> { id, type, name, createdBy, createdAt }
  modulePresence: new Map(), // activity id -> [userId]
  moduleInfo: new Map(), // activity id -> short public summary (e.g. what's playing)
  feeds: [], // live audio feeds
};

const bus = new EventTarget();
export function on(event, fn) {
  const l = (e) => fn(e.detail);
  bus.addEventListener(event, l);
  return () => bus.removeEventListener(event, l);
}
export function emit(event, detail) { bus.dispatchEvent(new CustomEvent(event, { detail })); }

export const user = (id) => state.users.get(id);
export const displayName = (id) => state.users.get(id)?.displayName ?? 'Unknown';

export function sortedChannels(type) {
  return [...state.channels.values()].filter((c) => c.type === type).sort((a, b) => a.position - b.position || a.id - b.id);
}

export function voiceMembers(channelId) {
  return [...state.voice.values()].filter((v) => v.channelId === channelId).sort((a, b) => a.joinedAt - b.joinedAt);
}

export function isUnread(channelId) {
  return (state.lastMessageIds.get(channelId) ?? 0) > (settings.lastRead[channelId] ?? 0);
}

/** Emit a socket event and await its ack; rejects with the server's error message. */
export function call(event, payload = {}) {
  return new Promise((resolve, reject) => {
    if (!state.socket?.connected) return reject(new Error('Not connected'));
    state.socket.timeout(15000).emit(event, payload, (err, res) => {
      if (err) reject(new Error('Server did not respond'));
      else if (res?.error) reject(new Error(res.error));
      else resolve(res);
    });
  });
}
