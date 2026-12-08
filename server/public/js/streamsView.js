import { state, on, user } from './state.js';
import { h, add, avatar, toast } from './util.js';
import { icon } from './icons.js';
import { setView } from './app.js';
import { isMobile } from './mobile.js';

/**
 * Live Streams: every screen share and camera that's live right now, in any voice channel.
 * Streams travel over the voice connection, so watching one in another channel moves you
 * into that channel (muted, so you don't barge into the conversation).
 */

export function liveStreams() {
  const out = [];
  for (const v of state.voice.values()) {
    if (v.screen) out.push({ v, kind: 'screen' });
    if (v.camera) out.push({ v, kind: 'camera' });
  }
  // Screens first, then by who started earliest.
  return out.sort((a, b) => (a.kind === b.kind ? a.v.joinedAt - b.v.joinedAt : a.kind === 'screen' ? -1 : 1));
}

export async function watchStream(userId, kind) {
  const engine = state.engine;
  const v = state.voice.get(userId);
  if (!v) return;
  const tileKey = `${kind === 'screen' ? 'screen' : 'user'}:${userId}`;
  if (engine.channelId !== v.channelId) {
    const wasMuted = engine.muted;
    if (!wasMuted) engine.setMuted(true);
    try {
      setView({ kind: 'voice', channelId: v.channelId, focus: tileKey });
      await engine.join(v.channelId, { watchOnly: isMobile() });
    } catch (e) { toast(e.message, 'error'); return; }
    if (!wasMuted && !isMobile()) toast(`Joined ${state.channels.get(v.channelId)?.name ?? 'the channel'} muted: unmute when you want to talk`);
  } else setView({ kind: 'voice', channelId: v.channelId, focus: tileKey });
  if (kind === 'screen' && userId !== state.me.id) engine.watch(userId);
}

export function mountStreams(container) {
  const header = h('div', { class: 'main-header' },
    h('span', { class: 'ch-icon' }, icon('screen', 22)),
    h('span', { class: 'title' }, 'Live Streams'),
    h('span', { class: 'topic' }, 'Everything being streamed right now, in every voice channel'));
  const body = h('div', { class: 'streams-body' });
  add(container, header, body);
  const videos = []; // keep references so we can detach on re-render

  let sig = null;
  function render() {
    // Engine events are frequent; only rebuild when something visible changed (avoids video flicker).
    const engine = state.engine;
    const next = JSON.stringify([engine.channelId, liveStreams().map(({ v, kind }) => [v.userId, kind, v.channelId, v.viewers, engine.watching.has(v.userId),
      !!(kind === 'screen' ? (v.userId === state.me.id ? engine.screenStream : engine.getRemoteStream(v.userId, v.screen)) : (v.userId === state.me.id ? engine.camStream : engine.getRemoteStream(v.userId, v.camera)))])]);
    if (next === sig) return;
    sig = next;
    for (const vid of videos) vid.srcObject = null;
    videos.length = 0;
    body.innerHTML = '';
    const list = liveStreams();
    if (!list.length) {
      add(body, h('div', { class: 'streams-empty' },
        h('div', { class: 'streams-empty-icon' }, icon('screen', 48)),
        h('h2', null, 'Nobody is live'),
        h('p', null, 'Join a voice channel and press the screen or camera button to go live. Streams show up here for everyone.')));
      return;
    }
    const grid = h('div', { class: 'streams-grid' });
    for (const { v, kind } of list) grid.appendChild(card(v, kind));
    body.appendChild(grid);
  }

  function card(v, kind) {
    const engine = state.engine;
    const u = user(v.userId);
    const isMe = v.userId === state.me.id;
    const ch = state.channels.get(v.channelId);
    const sameChannel = engine.channelId === v.channelId;
    const watching = kind === 'screen' && (isMe || engine.watching.has(v.userId));
    // A live preview, when the video is already reaching us.
    let stream = null;
    if (isMe) stream = kind === 'screen' ? engine.screenStream : engine.camStream;
    else if (sameChannel && (kind === 'camera' || watching)) stream = engine.getRemoteStream(v.userId, kind === 'screen' ? v.screen : v.camera);
    const preview = h('div', { class: 'stream-preview' });
    if (stream) {
      const vid = h('video', { autoplay: true, playsInline: true, muted: true });
      vid.srcObject = stream;
      vid.play().catch(() => {});
      videos.push(vid);
      preview.appendChild(vid);
    } else {
      preview.appendChild(h('div', { class: 'stream-art' }, avatar(u, 72), h('div', { class: 'stream-art-sub' }, kind === 'screen' ? 'Sharing their screen' : 'Camera on')));
    }
    const viewers = kind === 'screen' ? (v.viewers ?? []) : [];
    add(preview,
      h('span', { class: 'live-badge stream-live' }, 'LIVE'),
      viewers.length ? h('span', { class: 'stream-viewers', title: viewers.map((id) => user(id)?.displayName).join(', ') }, icon('eye', 14), String(viewers.length)) : null);
    const label = isMe || (sameChannel && (watching || kind === 'camera')) ? 'Open' : 'Watch';
    const el = h('div', { class: 'stream-card', onclick: () => watchStream(v.userId, kind) },
      preview,
      h('div', { class: 'stream-info' },
        avatar(u, 32),
        h('div', { class: 'stream-text' },
          h('div', { class: 'stream-title' }, `${u?.displayName ?? '?'}${isMe ? ' (you)' : ''}`),
          h('div', { class: 'stream-sub' }, icon(kind === 'screen' ? 'screen' : 'camera', 14), kind === 'screen' ? 'Screen' : 'Camera', ' · ', icon('speaker', 14), ch?.name ?? '?')),
        h('button', { class: 'btn btn-sm', onclick: (e) => { e.stopPropagation(); watchStream(v.userId, kind); } }, label)));
    if (viewers.length) {
      el.querySelector('.stream-info').after(h('div', { class: 'stream-watchers' }, viewers.slice(0, 8).map((id) => avatar(user(id), 20)), h('span', null, 'watching')));
    }
    return el;
  }

  const offs = [on('voice', render), on('engine', render), on('users', () => { sig = null; render(); })];
  render();
  return {
    destroy() {
      offs.forEach((f) => f());
      for (const vid of videos) vid.srcObject = null;
    },
  };
}
