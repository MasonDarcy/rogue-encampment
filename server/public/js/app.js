import { addDm, isDm, dmName, dmOthers, unhideDm } from './dms.js';
import { state, emit, on, isUnread, displayName } from './state.js';
import { settings, saveSettings, onSettingsChange } from './settings.js';
import { h, toast, isDesktop } from './util.js';
import { VoiceEngine } from './voice.js';
import { initHotkeys } from './hotkeys.js';
import { sounds } from './sounds.js';
import { stripMarkdown } from './markdown.js';
import { renderSidebar, applySpeaking } from './sidebar.js';
import { renderMembers } from './members.js';
import { mountChat } from './chat.js';
import { mountStage } from './stage.js';
import { mountFiles } from './filesView.js';
import { mountActivity } from './activities.js';
import { mountStreams } from './streamsView.js';
import { initAudioHub } from './audioHub.js';
import { initMixer, renderMixer } from './mixer.js';
import { initActivityChat, renderActivityChat } from './activityChat.js';
import { initMobile, showMain, isMobile, onMobileChange } from './mobile.js';
import { initNetReport } from './netReport.js';
import { initDeviceKey, forgetDeviceKeys, openMessage, initLinking } from './e2ee.js';
import { initCheckupPrompt } from './checkup.js';

let mainView = null; // currently mounted { destroy }
let started = false;

export function startApp() {
  if (started) return;
  started = true;
  const root = document.getElementById('root');
  root.innerHTML = '';
  root.appendChild(h('div', { class: 'layout' },
    h('nav', { class: 'rail', id: 'rail' }),
    h('aside', { class: 'sidebar', id: 'sidebar' }),
    h('main', { class: 'main', id: 'main' }),
    h('aside', { class: `members ${settings.showMembers ? '' : 'hidden-panel'}`, id: 'members' })));
  initMobile(root.querySelector('.layout'));

  const socket = io({ transports: ['websocket'], reconnectionDelayMax: 5000 });
  state.socket = socket;
  initNetReport(socket);
  initLinking(socket);
  // Signed out from another device (Settings, or a password change): back to the sign-in screen.
  // A signed-out device also forgets its DM key.
  socket.on('session:revoked', () => forgetDeviceKeys().finally(() => location.reload()));

  const engine = new VoiceEngine({
    socket,
    getMyId: () => state.me?.id,
    getVoiceState: (uid) => state.voice.get(uid),
  });
  state.engine = engine;
  window.__campfire = state; // handy for debugging from DevTools
  engine.addEventListener('change', () => emit('engine'));
  engine.addEventListener('streams', () => emit('streams'));
  engine.addEventListener('peer-state', () => emit('engine'));
  engine.addEventListener('speaking', () => applySpeaking());
  engine.addEventListener('error', (e) => toast(e.detail.message, 'error'));

  let firstInit = true;
  socket.on('connect_error', (err) => {
    if (err.message === 'unauthorized') location.reload();
  });
  let everConnected = false;
  socket.on('disconnect', () => { state.connected = false; emit('connection'); sounds.disconnect(); });
  socket.on('connect', () => { state.connected = true; emit('connection'); if (everConnected) sounds.reconnect(); everConnected = true; });
  // The desktop app's diary of times it couldn't reach the server (1.4.2+), for NET//WATCH.
  socket.on('connect', () => { window.desktop?.takeReachReport?.().then((list) => { if (list?.length) socket.emit('net:reach', list); }).catch(() => {}); });

  socket.on('init', (data) => {
    state.me = data.me;
    if (firstInit) { initDeviceKey(data.me.id); initCheckupPrompt(); }
    state.server = data.server;
    state.users = new Map(data.users.map((u) => [u.id, u]));
    state.channels = new Map([...data.channels, ...(data.dms ?? [])].map((c) => [c.id, c]));
    state.voice = new Map(data.voice.map((v) => [v.userId, v]));
    state.lastMessageIds = new Map(Object.entries(data.lastMessageIds).map(([k, v]) => [Number(k), v]));
    state.modules = new Map((data.modules ?? []).map((m) => [m.id, m]));
    state.modulePresence = new Map(Object.entries(data.modulePresence ?? {}).map(([k, v]) => [Number(k), v]));
    state.moduleInfo = new Map(Object.entries(data.moduleInfo ?? {}).map(([k, v]) => [Number(k), v]));
    state.feeds = data.feeds ?? [];
    if (firstInit) state.build = data.server.build;
    else if (data.server.build && data.server.build !== state.build) updateAvailable();
    if (firstInit) {
      checkAppUpdate();
      firstInit = false;
      // First run: mark everything as read so a new user doesn't see the whole history as unread.
      if (!Object.keys(settings.lastRead).length) {
        for (const [ch, id] of state.lastMessageIds) settings.lastRead[ch] = id;
        saveSettings('lastRead');
      }
      const fromLink = filesViewFromHash();
      const saved = JSON.parse(localStorage.getItem('campfire.view') || 'null');
      const valid = saved && (saved.kind === 'files' || (saved.kind === 'module' && state.modules.has(saved.id)) || saved.kind === 'streams' || ['text', 'dm'].includes(state.channels.get(saved.channelId)?.type));
      setView(fromLink ?? (valid ? saved : { kind: 'text', channelId: firstTextChannel() }));
    } else {
      // Reconnected: drop cached history (we may have missed messages) and re-render.
      state.messages.clear();
      if (state.view?.kind === 'module' && !state.modules.has(state.view.id)) setView({ kind: 'text', channelId: firstTextChannel() });
      else if (state.view && state.view.kind !== 'files' && state.view.kind !== 'module' && state.view.kind !== 'streams' && !state.channels.has(state.view.channelId)) setView({ kind: 'text', channelId: firstTextChannel() });
      else renderMain();
      engine.rejoin();
    }
    renderAll();
  });

  socket.on('presence', ({ userId, online }) => {
    const u = state.users.get(userId);
    if (u) { u.online = online; emit('users'); }
  });
  socket.on('user:update', (u) => {
    const prev = state.users.get(u.id);
    state.users.set(u.id, { ...prev, ...u, online: prev?.online ?? u.online });
    if (u.id === state.me?.id) state.me = { ...state.me, ...u };
    emit('users');
    emit('profiles');
  });

  socket.on('channel:create', (c) => { state.channels.set(c.id, c); emit('channels'); });
  socket.on('dm:new', (dm) => addDm(dm));
  socket.on('channel:update', (c) => { state.channels.set(c.id, c); emit('channels'); });
  socket.on('channel:delete', ({ id }) => {
    state.channels.delete(id);
    state.messages.delete(id);
    if (state.view?.channelId === id) setView({ kind: 'text', channelId: firstTextChannel() });
    emit('channels');
  });

  socket.on('voice:states', (list) => {
    state.voice = new Map(list.map((v) => [v.userId, v]));
    engine.onVoiceStates();
    emit('voice');
  });

  // Encrypted DMs are opened before anything sees them; one queue keeps events in order.
  let inbox = Promise.resolve();
  const inOrder = (fn) => (m) => { inbox = inbox.then(() => openMessage(m)).then(() => fn(m)).catch((e) => console.error(e)); };
  socket.on('message:new', inOrder(onMessageNew));
  socket.on('message:update', inOrder((m) => {
    const cache = state.messages.get(m.channelId);
    const i = cache?.list.findIndex((x) => x.id === m.id) ?? -1;
    if (i >= 0) cache.list[i] = m;
    emit('message:update', m);
  }));
  socket.on('message:delete', inOrder(({ id, channelId }) => {
    const cache = state.messages.get(channelId);
    if (cache) cache.list = cache.list.filter((x) => x.id !== id);
    emit('message:delete', { id, channelId });
  }));
  socket.on('typing', (t) => emit('typing', t));
  socket.on('shared:changed', (d) => emit('shared:changed', d));
  socket.on('mod:created', (m) => { state.modules.set(m.id, m); emit('modules'); renderSidebar(); });
  socket.on('mod:updated', (m) => { state.modules.set(m.id, m); emit('modules'); renderSidebar(); });
  socket.on('mod:deleted', ({ id }) => {
    state.modules.delete(id);
    state.modulePresence.delete(id);
    if (state.view?.kind === 'module' && state.view.id === id) {
      toast('That activity was deleted');
      setView({ kind: 'text', channelId: firstTextChannel() });
    }
    emit('modules');
    renderSidebar();
  });
  socket.on('mod:info', ({ id, info }) => { if (info) state.moduleInfo.set(id, info); else state.moduleInfo.delete(id); renderSidebar(); });
  socket.on('feeds', (list) => { state.feeds = list; emit('feeds'); renderSidebar(); });
  initAudioHub(socket);
  initMixer();
  initActivityChat();
  onMobileChange(() => { renderSidebar(); renderMembers(); renderMixer(); });
  socket.on('mod:presence', ({ id, userIds }) => {
    if (userIds.length) state.modulePresence.set(id, userIds); else state.modulePresence.delete(id);
    emit('modules');
    renderSidebar();
  });

  // Links like https://<server>/#files/Clips/match.mp4 (pasted in chat) open the Files tab.
  window.addEventListener('hashchange', () => { const v = filesViewFromHash(); if (v) setView(v); });

  on('users', () => { renderSidebar(); renderMembers(); });
  on('channels', () => { renderSidebar(); renderMain({ onlyHeader: true }); });
  on('voice', () => { renderSidebar(); renderMembers(); });
  on('engine', () => renderSidebar());
  on('unread', () => { renderSidebar(); updateTitle(); });
  on('connection', () => renderConnectionBanner());
  onSettingsChange((key) => {
    if (key === 'showMembers') document.getElementById('members').classList.toggle('hidden-panel', !settings.showMembers);
    if (key === 'outputVolume') engine.setOutputVolume(settings.outputVolume);
    if (key === 'outputDevice') engine.applyOutputDevice();
    if (['inputDevice', 'echoCancellation', 'noiseSuppression', 'autoGainControl'].includes(key)) engine.restartMic().catch((e) => toast(e.message, 'error'));
    if (key === 'inputMode') engine.updateTransmit();
  });

  initHotkeys((action, st) => {
    if (action === 'ptt') engine.setPtt(st === 'down');
    else if (st === 'down' && action === 'mute') engine.toggleMute();
    else if (st === 'down' && action === 'deafen') engine.toggleDeafen();
  });

  window.addEventListener('focus', () => markRead(state.view?.channelId));
  window.addEventListener('beforeunload', () => { if (engine.channelId) socket.emit('voice:leave'); });

  if ('Notification' in window && Notification.permission === 'default' && settings.notifications !== 'none') {
    Notification.requestPermission().catch(() => {});
  }
}

function firstTextChannel() {
  return [...state.channels.values()].filter((c) => c.type === 'text').sort((a, b) => a.position - b.position)[0]?.id ?? null;
}

function renderAll() {
  renderRail();
  renderSidebar();
  renderMembers();
  renderMixer();
  updateTitle();
}

function renderRail() {
  const rail = document.getElementById('rail');
  rail.innerHTML = '';
  const initials = (state.server?.name || 'C').split(/\s+/).map((w) => w[0]).join('').slice(0, 3).toUpperCase();
  rail.append(
    h('div', { class: 'rail-item active', title: state.server?.name }, initials),
    h('div', { class: 'rail-sep' }));
}

function filesViewFromHash() {
  const m = location.hash.match(/^#files(?:\/(.*))?$/);
  if (!m) return null;
  try { return { kind: 'files', path: (m[1] ?? '').split('/').filter(Boolean).map(decodeURIComponent).join('/') }; } catch { return null; }
}

export function setView(view) {
  // Phones are text + streams only (mobile.js): anything else lands on your last text channel.
  if (isMobile() && (view?.kind === 'module' || view?.kind === 'files')) {
    view = { kind: 'text', channelId: Number(localStorage.getItem('campfire.lastText')) || firstTextChannel() };
  }
  showMain();
  if (view?.kind === 'files') {
    // Already in Files: just navigate, keeping the view (and its scroll/search) alive.
    if (state.view?.kind === 'files' && mainView?.navigate) {
      state.view = view;
      mainView.navigate(view.path ?? '');
      return;
    }
    state.view = { kind: 'files', path: view.path ?? '' };
    localStorage.setItem('campfire.view', JSON.stringify({ kind: 'files', path: '' }));
    renderMain();
    renderSidebar();
    return;
  }
  if (location.hash.startsWith('#files')) history.replaceState(null, '', location.pathname);
  if (view?.kind === 'streams') {
    if (state.view?.kind === 'streams') return;
    state.view = { kind: 'streams' };
    localStorage.setItem('campfire.view', JSON.stringify(state.view));
    renderMain();
    renderSidebar();
    return;
  }
  if (view?.kind === 'module') {
    if (state.view?.kind === 'module' && state.view.id === view.id) return;
    state.view = { kind: 'module', id: view.id };
    localStorage.setItem('campfire.view', JSON.stringify(state.view));
    renderMain();
    renderSidebar();
    return;
  }
  if (!view?.channelId) { state.view = null; renderMain(); return; }
  state.view = view;
  if (view.kind === 'text') {
    localStorage.setItem('campfire.view', JSON.stringify(view));
    localStorage.setItem('campfire.lastText', String(view.channelId));
  }
  renderMain();
  renderSidebar();
  if (view.kind === 'text') markRead(view.channelId);
}

function renderMain({ onlyHeader = false } = {}) {
  const main = document.getElementById('main');
  if (onlyHeader && mainView?.refreshHeader) { mainView.refreshHeader(); return; }
  renderActivityChat();
  mainView?.destroy();
  mainView = null;
  main.innerHTML = '';
  const v = state.view;
  if (v?.kind === 'files') { mainView = mountFiles(main, v.path ?? ''); return; }
  if (v?.kind === 'module') { mainView = mountActivity(main, v.id); return; }
  if (v?.kind === 'streams') { mainView = mountStreams(main); return; }
  if (!v || !state.channels.has(v.channelId)) {
    main.appendChild(h('div', { class: 'stage-empty' }, h('h2', null, 'No channel selected'), h('p', null, 'Create a channel from the sidebar.')));
    return;
  }
  mainView = v.kind === 'voice' ? mountStage(main, v.channelId, { focus: v.focus }) : mountChat(main, v.channelId);
}

export function joinVoice(channelId) {
  setView({ kind: 'voice', channelId });
  state.engine.join(channelId).catch((e) => toast(e.message, 'error'));
}

export function markRead(channelId) {
  if (!channelId || state.view?.kind !== 'text' || state.view.channelId !== channelId || !document.hasFocus()) return;
  const last = state.lastMessageIds.get(channelId);
  if (last && (settings.lastRead[channelId] ?? 0) < last) {
    settings.lastRead[channelId] = last;
    saveSettings('lastRead');
    emit('unread');
  }
}

function updateTitle() {
  const anyUnread = [...state.channels.values()].some((c) => (c.type === 'text' || c.type === 'dm') && isUnread(c.id));
  document.title = `${anyUnread ? '• ' : ''}${state.server?.name ?? 'Campfire'}`;
}

export function isMention(m) {
  const me = state.me;
  if (!me || m.bot || m.userId === me.id) return false;
  const re = new RegExp(`(^|[^\\w])@(${me.username.replace(/[.]/g, '\\.')}|everyone|here)(?![\\w.])`, 'i');
  if (re.test(m.content)) return true;
  if (m.reply && m.reply.userId === me.id) return true;
  return false;
}

function onMessageNew(m) {
  state.lastMessageIds.set(m.channelId, m.id);
  const cache = state.messages.get(m.channelId);
  if (cache?.loaded && !cache.list.some((x) => x.id === m.id)) cache.list.push(m);
  if (m.userId === state.me?.id) {
    settings.lastRead[m.channelId] = m.id;
    saveSettings('lastRead');
  }
  emit('message:new', m);
  markRead(m.channelId);
  emit('unread');

  if (m.userId === state.me?.id || m.bot) return; // a server notice marks the channel unread, quietly
  const viewing = state.view?.kind === 'text' && state.view.channelId === m.channelId && document.hasFocus();
  if (viewing) return;
  const ch = state.channels.get(m.channelId);
  if (isDm(ch)) unhideDm(m.channelId);
  // A DM is always for you: it notifies like a mention.
  const mention = isMention(m) || isDm(ch);
  if (settings.notifications === 'all' || (settings.notifications === 'mentions' && mention)) {
    (mention ? sounds.mention : sounds.message)();
    if ('Notification' in window && Notification.permission === 'granted') {
      const n = new Notification(isDm(ch) ? (dmOthers(ch).length > 1 ? `${displayName(m.userId)} (${dmName(ch)})` : displayName(m.userId)) : `${displayName(m.userId)} (#${ch?.name ?? ''})`, {
        body: m.content ? stripMarkdown(m.content) : `Sent ${m.attachments.length} file(s)`,
        silent: true,
        tag: `ch-${m.channelId}`,
      });
      n.onclick = () => { window.focus(); setView({ kind: 'text', channelId: m.channelId }); n.close(); };
    }
    if (isDesktop() && mention) window.desktop.flashFrame?.();
  }
}

function renderConnectionBanner() {
  let el = document.getElementById('conn-banner');
  if (state.connected) { el?.remove(); return; }
  if (!el) {
    el = h('div', { class: 'conn-banner', id: 'conn-banner' }, 'Connection lost. Reconnecting…');
    document.body.appendChild(el);
  }
}

/**
 * The server was updated while this page was open. Reload by ourselves when nobody would
 * notice (not in voice, window in the background); otherwise offer a banner.
 */
let updatePending = false;
function updateAvailable() {
  if (updatePending) return;
  updatePending = true;
  const inVoice = () => !!state.voice.get(state.me?.id);
  const quietReload = () => { if (document.hidden && !inVoice()) location.reload(); };
  quietReload();
  document.addEventListener('visibilitychange', quietReload);
  const bar = h('div', { class: 'update-banner' },
    h('span', null, 'Rogue Encampment has been updated.'),
    h('button', { class: 'btn btn-primary', onclick: () => location.reload() }, 'Reload now'),
    h('button', { class: 'update-later', title: 'Later (it reloads by itself when you switch away and are not in voice)', onclick: () => bar.remove() }, '×'));
  document.body.appendChild(bar);
}

/**
 * A newer desktop app in Shared Files -> "Get the app"? Apps with the self-updater install it
 * with one click; older ones are pointed at the download.
 */
async function checkAppUpdate() {
  const cur = window.desktop?.version;
  if (!cur) return;
  let latest = null;
  try { ({ latest } = await (await fetch('/api/app/latest')).json()); } catch { return; }
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  if (!latest || !newer(latest.version, cur)) return;
  if (sessionStorage.getItem('campfire.skipUpdate') === latest.version) return;
  const status = h('span', null, `Campfire ${latest.version} is available (you have ${cur}).`);
  const later = h('button', { class: 'update-later', title: 'Not now', onclick: () => { sessionStorage.setItem('campfire.skipUpdate', latest.version); bar.remove(); } }, '×');
  const openDownloads = () => { setView({ kind: 'files', path: 'Get the app' }); };
  let btn;
  if (window.desktop.installUpdate) {
    btn = h('button', { class: 'btn btn-primary', onclick: async () => {
      btn.disabled = true;
      later.hidden = true;
      const off = window.desktop.onUpdateProgress(({ got, total }) => { status.textContent = `Downloading Campfire ${latest.version}… ${total ? Math.round((got / total) * 100) : Math.round(got / 1e6)}${total ? '%' : ' MB'}`; });
      const r = await window.desktop.installUpdate(latest).catch((e) => ({ ok: false, reason: e.message }));
      off();
      if (r.ok) { status.textContent = 'Installing… Campfire will restart by itself.'; return; }
      btn.disabled = false;
      later.hidden = false;
      if (r.reason === 'portable') { status.textContent = 'This is the portable version: download the new one from Get the app.'; btn.textContent = 'Open Get the app'; btn.onclick = openDownloads; return; }
      status.textContent = `Update failed: ${r.reason}`;
    } }, 'Update now');
  } else {
    btn = h('button', { class: 'btn btn-primary', onclick: openDownloads }, 'Get it');
    status.textContent = `A new Campfire app (${latest.version}) is out. Download and run it once: after that it updates itself.`;
  }
  const bar = h('div', { class: 'update-banner app-update' }, status, btn, later);
  document.body.appendChild(bar);
}
