import { renderMarkdown } from '../js/markdown.js';

/**
 * Campfire on a phone: just the text channels. A list of channels, and a channel's chat with a
 * box to write in (and a photo button). Nothing else is loaded: no voice, activities, files,
 * direct messages or member list; those are in the desktop app (and the full site, linked from
 * the menu). Phones are sent here by /js/phone.js.
 *
 * It talks to the same server as the full app: Socket.IO 'init', 'messages:fetch',
 * 'message:send', 'message:react', 'typing', and the live 'message:*' events; photos go up
 * through POST /api/upload. What you've read is remembered on this phone (localStorage).
 */

const READ_KEY = 'campfire.m.lastRead';
const LAST_KEY = 'campfire.m.channel';
const GROUP_MS = 5 * 60_000;
const QUICK = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

// ---------- little helpers ----------
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
const $app = document.getElementById('app');
const time = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function dayLabel(t) {
  const d = new Date(t), now = new Date();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
}
const size = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
async function api(method, url, body) {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
let toastTimer = 0;
function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast' }, text);
  document.body.append(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 3500);
}

// The keyboard shrinks the visible area on iPhones without resizing the page: follow it.
const vv = window.visualViewport;
const fit = () => document.documentElement.style.setProperty('--vh', `${Math.round(vv ? vv.height : innerHeight)}px`);
vv?.addEventListener('resize', fit);
addEventListener('resize', fit);
fit();

// ---------- state ----------
const S = {
  me: null,
  users: new Map(),
  channels: [],
  lastIds: new Map(),
  read: (() => { try { return JSON.parse(localStorage.getItem(READ_KEY) || '{}'); } catch { return {}; } })(),
  open: null, // { id, msgs: [], hasMore, loading }
  typing: new Map(), // userId -> { channelId, until }
  socket: null,
};
const user = (id) => S.users.get(id);
const nameOf = (id) => user(id)?.displayName || user(id)?.username || 'someone';
const unread = (id) => (S.lastIds.get(id) ?? 0) > (S.read[id] ?? 0);
function markRead(id) {
  const last = S.lastIds.get(id) ?? 0;
  if ((S.read[id] ?? 0) >= last) return;
  S.read[id] = last;
  localStorage.setItem(READ_KEY, JSON.stringify(S.read));
}
function call(event, payload) {
  return new Promise((resolve, reject) => {
    if (!S.socket?.connected) return reject(new Error('Not connected: trying again…'));
    S.socket.timeout(15000).emit(event, payload, (err, res) => {
      if (err) reject(new Error('The server didn\'t answer'));
      else if (res?.error) reject(new Error(res.error));
      else resolve(res);
    });
  });
}

// ---------- signing in ----------
function renderLogin(message = '') {
  const err = h('div', { class: 'login-err', hidden: !message }, message);
  const username = h('input', { class: 'field', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 32, placeholder: 'Username', required: true });
  const password = h('input', { class: 'field', type: 'password', autocomplete: 'current-password', placeholder: 'Password', required: true });
  const go = h('button', { class: 'primary', type: 'submit' }, 'Log in');
  $app.replaceChildren(h('form', {
    class: 'login',
    onsubmit: async (e) => {
      e.preventDefault();
      go.disabled = true;
      err.hidden = true;
      try {
        await api('POST', '/api/login', { username: username.value.trim(), password: password.value });
        start();
      } catch (ex) {
        err.textContent = ex.message;
        err.hidden = false;
        go.disabled = false;
      }
    },
  },
  h('div', { class: 'logo' }, '🔥'),
  h('h1', null, 'Campfire'),
  username, password, err, go,
  h('a', { class: 'small-link', href: '/?full=1' }, 'New here? Make an account on the full site')));
}

// ---------- the channel list ----------
const listView = h('section', { class: 'view list-view' });
const chatView = h('section', { class: 'view chat-view' });
const status = h('div', { class: 'status', hidden: true });

function renderList() {
  const rows = S.channels.map((c) => h('button', { class: `ch${unread(c.id) ? ' unread' : ''}`, onclick: () => openChannel(c.id) },
    h('span', { class: 'hash' }, '#'),
    h('span', { class: 'ch-text' }, h('span', { class: 'ch-name' }, c.name), c.topic ? h('span', { class: 'ch-topic' }, c.topic) : null),
    unread(c.id) ? h('span', { class: 'dot' }) : null));
  const menu = h('details', { class: 'menu' },
    h('summary', { 'aria-label': 'Menu' }, '⋯'),
    h('div', { class: 'menu-box' },
      h('div', { class: 'menu-me' }, avatar(S.me?.id, 28), h('span', null, nameOf(S.me?.id))),
      h('a', { href: '/?full=1' }, 'Open the full site'),
      h('button', { onclick: signOut }, 'Sign out')));
  listView.replaceChildren(
    h('header', { class: 'bar' }, h('span', { class: 'title' }, 'Campfire'), menu),
    h('div', { class: 'channels' }, rows.length ? rows : h('p', { class: 'empty' }, 'No channels yet.')));
}

async function signOut() {
  await api('POST', '/api/logout', {}).catch(() => {});
  location.reload();
}

function avatar(uid, px = 34) {
  const u = user(uid);
  const el = h('span', { class: 'av', style: `width:${px}px;height:${px}px;background:${u?.color || '#5865f2'};font-size:${Math.round(px * 0.45)}px` });
  if (u?.avatarId) el.append(h('img', { src: `/files/${u.avatarId}/avatar`, alt: '', loading: 'lazy' }));
  else el.textContent = [...nameOf(uid)][0]?.toUpperCase() ?? '?';
  return el;
}

// ---------- a channel ----------
const msgsEl = h('div', { class: 'msgs' });
const typingEl = h('div', { class: 'typing' });
const input = h('textarea', { class: 'input', rows: 1, placeholder: 'Message', enterkeyhint: 'send' });
const fileIn = h('input', { type: 'file', accept: 'image/*,video/*', multiple: true, hidden: true });
const attachBtn = h('button', { class: 'round ghost', 'aria-label': 'Add a photo', onclick: () => fileIn.click() }, '+');
const sendBtn = h('button', { class: 'round send', 'aria-label': 'Send', onclick: () => send() }, '↑');
const pending = h('div', { class: 'pending', hidden: true });
let files = []; // [{ file, att?, el }]
const chatTitle = h('span', { class: 'title' });
chatView.append(
  h('header', { class: 'bar' }, h('button', { class: 'back', 'aria-label': 'Channels', onclick: () => history.back() }, '‹'), chatTitle),
  msgsEl, typingEl,
  h('div', { class: 'composer' }, pending, h('div', { class: 'row' }, attachBtn, input, sendBtn), fileIn));

function openChannel(id, { push = true } = {}) {
  const ch = S.channels.find((c) => c.id === id);
  if (!ch) return;
  S.open = { id, msgs: [], hasMore: true, loading: false };
  localStorage.setItem(LAST_KEY, String(id));
  chatTitle.textContent = `# ${ch.name}`;
  input.placeholder = `Message #${ch.name}`;
  msgsEl.replaceChildren(h('p', { class: 'empty' }, 'Loading…'));
  typingEl.textContent = '';
  document.body.classList.add('in-chat');
  if (push) history.pushState({ ch: id }, '');
  loadMessages(true);
}
function closeChannel() {
  S.open = null;
  document.body.classList.remove('in-chat');
  renderList();
}
addEventListener('popstate', (e) => { if (e.state?.ch) openChannel(e.state.ch, { push: false }); else closeChannel(); });

async function loadMessages(first = false) {
  const o = S.open;
  if (!o || o.loading || (!first && !o.hasMore)) return;
  o.loading = true;
  try {
    const before = first ? undefined : o.msgs[0]?.id;
    const r = await call('messages:fetch', { channelId: o.id, before });
    if (S.open !== o) return;
    o.hasMore = r.hasMore;
    if (first) {
      o.msgs = r.messages;
      renderMessages();
      toBottom();
    } else {
      const old = msgsEl.scrollHeight - msgsEl.scrollTop;
      o.msgs = [...r.messages, ...o.msgs];
      renderMessages();
      msgsEl.scrollTop = msgsEl.scrollHeight - old;
    }
    markRead(o.id);
  } catch (e) {
    if (first) msgsEl.replaceChildren(h('p', { class: 'empty' }, e.message));
  } finally {
    o.loading = false;
  }
}
msgsEl.addEventListener('scroll', () => { if (msgsEl.scrollTop < 300) loadMessages(); }, { passive: true });

const nearBottom = () => msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 120;
const toBottom = () => { msgsEl.scrollTop = msgsEl.scrollHeight; };

function renderMessages() {
  const o = S.open;
  const out = [];
  if (!o.hasMore) out.push(h('p', { class: 'start' }, `This is the start of #${S.channels.find((c) => c.id === o.id)?.name ?? ''}.`));
  let prev = null;
  for (const m of o.msgs) {
    if (!prev || dayLabel(prev.createdAt) !== dayLabel(m.createdAt)) out.push(h('div', { class: 'day' }, h('span', null, dayLabel(m.createdAt))));
    const grouped = prev && prev.userId === m.userId && m.createdAt - prev.createdAt < GROUP_MS && !m.reply && dayLabel(prev.createdAt) === dayLabel(m.createdAt);
    out.push(msgEl(m, grouped));
    prev = m;
  }
  msgsEl.replaceChildren(...out);
}

const usernames = () => new Set([...S.users.values()].map((u) => u.username.toLowerCase()));
function msgEl(m, grouped) {
  const body = h('div', { class: 'body' });
  if (m.reply) {
    body.append(h('div', { class: 'reply' }, m.reply.deleted ? 'Replying to a deleted message' : `↪ ${nameOf(m.reply.userId)}: ${m.reply.content || 'an attachment'}`));
  }
  if (m.content) body.append(h('div', { class: 'text', html: renderMarkdown(m.content, { usernames: usernames() }) }), m.editedAt ? h('span', { class: 'edited' }, ' (edited)') : '');
  for (const a of m.attachments ?? []) body.append(attachmentEl(a));
  if (m.reactions?.length) {
    body.append(h('div', { class: 'reacts' }, m.reactions.map((r) => {
      const mine = r.users.includes(S.me.id);
      return h('button', { class: `react${mine ? ' mine' : ''}`, onclick: () => call('message:react', { id: m.id, emoji: r.emoji, on: !mine }).catch((e) => toast(e.message)) }, `${r.emoji} ${r.users.length}`);
    })));
  }
  const el = h('div', { class: `msg${grouped ? ' grouped' : ''}`, 'data-id': m.id },
    grouped ? h('span', { class: 'gutter' }) : avatar(m.userId),
    h('div', { class: 'main' },
      grouped ? null : h('div', { class: 'head' }, h('span', { class: 'name', style: `color:${user(m.userId)?.color || '#fff'}` }, nameOf(m.userId)), h('span', { class: 'when' }, time(m.createdAt))),
      body));
  // Hold a message to react to it.
  let hold = 0;
  el.addEventListener('touchstart', () => { hold = setTimeout(() => reactPicker(m), 500); }, { passive: true });
  for (const ev of ['touchend', 'touchmove', 'touchcancel']) el.addEventListener(ev, () => clearTimeout(hold), { passive: true });
  el.addEventListener('contextmenu', (e) => { e.preventDefault(); reactPicker(m); });
  return el;
}
function attachmentEl(a) {
  const url = `/files/${a.id}/${encodeURIComponent(a.filename)}`;
  if (a.mime.startsWith('image/')) {
    const img = h('img', { class: 'att-img', src: url, loading: 'lazy', alt: a.filename });
    img.addEventListener('load', () => { if (S.open && msgsEl.dataset.stick === '1') toBottom(); });
    return h('a', { href: url, target: '_blank', rel: 'noopener' }, img);
  }
  if (a.play ? a.play === 'ok' : a.mime.startsWith('video/')) return h('video', { class: 'att-img', src: a.play ? `${url}?play=2` : url, controls: true, preload: 'metadata', playsinline: true });
  return h('a', { class: 'att-file', href: `${url}?download`, download: a.filename }, `📎 ${a.filename}`, h('small', null, size(a.size), a.play === 'busy' ? ' · getting it ready to play…' : ''));
}
// Keep following new messages (and late-loading pictures) while at the bottom.
msgsEl.addEventListener('scroll', () => { msgsEl.dataset.stick = nearBottom() ? '1' : '0'; }, { passive: true });

function reactPicker(m) {
  navigator.vibrate?.(10);
  document.querySelector('.picker')?.remove();
  const close = () => sheet.remove();
  const sheet = h('div', { class: 'picker', onclick: (e) => { if (e.target === sheet) close(); } },
    h('div', { class: 'picker-box' },
      h('div', { class: 'picker-row' }, QUICK.map((e) => h('button', { class: 'pick', onclick: () => { close(); const mine = m.reactions?.find((r) => r.emoji === e)?.users.includes(S.me.id); call('message:react', { id: m.id, emoji: e, on: !mine }).catch((x) => toast(x.message)); } }, e))),
      m.content ? h('button', { class: 'picker-act', onclick: () => { close(); navigator.clipboard?.writeText(m.content).then(() => toast('Copied'), () => {}); } }, 'Copy text') : null,
      h('button', { class: 'picker-act', onclick: close }, 'Cancel')));
  document.body.append(sheet);
}

// ---------- writing ----------
function grow() {
  input.style.height = 'auto';
  input.style.height = `${Math.min(140, input.scrollHeight)}px`;
}
let typingSent = 0;
input.addEventListener('input', () => {
  grow();
  if (S.open && input.value && Date.now() - typingSent > 3000) {
    typingSent = Date.now();
    S.socket?.emit('typing', { channelId: S.open.id });
  }
});
input.addEventListener('keydown', (e) => {
  // A hardware keyboard's Enter sends; Shift+Enter is a new line. (The on-screen one's return adds a line.)
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); send(); }
});

fileIn.addEventListener('change', () => {
  for (const f of fileIn.files) addFile(f);
  fileIn.value = '';
});
function addFile(file) {
  const item = { file, att: null, failed: false };
  const label = h('span', null, file.name || 'photo');
  const bar = h('i');
  item.el = h('div', { class: 'chip' }, label, h('b', { class: 'prog' }, bar), h('button', { 'aria-label': 'Remove', onclick: () => { item.xhr?.abort(); files = files.filter((x) => x !== item); item.el.remove(); pending.hidden = !files.length; } }, '×'));
  files.push(item);
  pending.append(item.el);
  pending.hidden = false;
  item.done = new Promise((resolve) => {
    const xhr = (item.xhr = new XMLHttpRequest());
    xhr.open('POST', '/api/upload');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) bar.style.width = `${Math.round((e.loaded / e.total) * 100)}%`; };
    xhr.onload = () => {
      let d = {};
      try { d = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status < 300 && d.files?.[0]) { item.att = d.files[0]; bar.style.width = '100%'; item.el.classList.add('ok'); }
      else { item.failed = true; item.el.classList.add('bad'); toast(d.error || 'That upload didn\'t work'); }
      resolve();
    };
    xhr.onerror = () => { item.failed = true; item.el.classList.add('bad'); toast('That upload didn\'t work'); resolve(); };
    const form = new FormData();
    form.append('file', file, file.name || 'photo.jpg');
    xhr.send(form);
  });
}

let sending = false;
async function send() {
  if (!S.open || sending) return;
  const content = input.value.trim();
  if (!content && !files.length) return;
  sending = true;
  sendBtn.disabled = true;
  try {
    await Promise.all(files.map((f) => f.done));
    const ids = files.filter((f) => f.att).map((f) => f.att.id);
    if (!content && !ids.length) throw new Error('Nothing to send');
    await call('message:send', { channelId: S.open.id, content, attachmentIds: ids });
    input.value = '';
    grow();
    files = [];
    pending.replaceChildren();
    pending.hidden = true;
    toBottom();
  } catch (e) {
    toast(e.message);
  } finally {
    sending = false;
    sendBtn.disabled = false;
  }
}

// ---------- typing ----------
function renderTyping() {
  const now = Date.now();
  const who = [...S.typing].filter(([uid, t]) => t.until > now && t.channelId === S.open?.id && uid !== S.me.id).map(([uid]) => nameOf(uid));
  typingEl.textContent = who.length ? `${who.slice(0, 3).join(', ')} ${who.length === 1 ? 'is' : 'are'} typing…` : '';
}
setInterval(renderTyping, 1500);

// ---------- live ----------
function connect() {
  const socket = (S.socket = io({ transports: ['websocket', 'polling'] }));
  socket.on('connect', () => { status.hidden = true; });
  socket.on('disconnect', () => { status.textContent = 'Reconnecting…'; status.hidden = false; });
  socket.on('connect_error', (e) => {
    if (e.message === 'unauthorized') { socket.close(); renderLogin(); return; }
    status.textContent = 'Can\'t reach Campfire. Trying again…';
    status.hidden = false;
  });
  socket.on('session:revoked', () => { socket.close(); renderLogin('This phone was signed out.'); });
  socket.on('init', (d) => {
    const first = !S.me;
    S.me = d.me;
    S.users = new Map(d.users.map((u) => [u.id, u]));
    S.channels = d.channels.filter((c) => c.type === 'text');
    S.lastIds = new Map(Object.entries(d.lastMessageIds ?? {}).map(([k, v]) => [Number(k), v]));
    if (first) {
      $app.replaceChildren(listView, chatView, status);
      renderList();
      // Back where you left off (with the list underneath, for Back).
      const last = Number(localStorage.getItem(LAST_KEY));
      if (history.state?.ch && S.channels.some((c) => c.id === history.state.ch)) openChannel(history.state.ch, { push: false });
      else if (last && S.channels.some((c) => c.id === last) && matchMedia('(display-mode: standalone)').matches) openChannel(last);
    } else {
      renderList();
      if (S.open) { const id = S.open.id; S.open = null; openChannel(id, { push: false }); } // catch up after a reconnect
    }
  });
  socket.on('message:new', (m) => {
    if (!S.channels.some((c) => c.id === m.channelId)) return; // a DM: not on the phone page
    S.lastIds.set(m.channelId, Math.max(S.lastIds.get(m.channelId) ?? 0, m.id));
    S.typing.delete(m.userId);
    if (S.open?.id === m.channelId && document.visibilityState === 'visible') {
      const stick = nearBottom() || m.userId === S.me.id;
      if (!S.open.msgs.some((x) => x.id === m.id)) S.open.msgs.push(m);
      renderMessages();
      renderTyping();
      if (stick) toBottom();
      markRead(m.channelId);
    } else if (S.open?.id === m.channelId) {
      if (!S.open.msgs.some((x) => x.id === m.id)) S.open.msgs.push(m);
      renderMessages();
    }
    if (!S.open) renderList();
  });
  socket.on('message:update', (m) => {
    if (S.open?.id !== m.channelId) return;
    const i = S.open.msgs.findIndex((x) => x.id === m.id);
    if (i >= 0) { S.open.msgs[i] = m; renderMessages(); }
  });
  socket.on('message:delete', ({ id, channelId }) => {
    if (S.open?.id !== channelId) return;
    S.open.msgs = S.open.msgs.filter((x) => x.id !== id);
    renderMessages();
  });
  socket.on('typing', ({ channelId, userId }) => {
    S.typing.set(userId, { channelId, until: Date.now() + 5000 });
    renderTyping();
  });
  socket.on('user:update', (u) => { if (u?.id) S.users.set(u.id, { ...S.users.get(u.id), ...u }); });
  const sortChannels = () => S.channels.sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || a.id - b.id);
  socket.on('channel:create', (c) => { if (c?.type === 'text' && !S.channels.some((x) => x.id === c.id)) { S.channels.push(c); sortChannels(); if (!S.open) renderList(); } });
  socket.on('channel:update', (c) => {
    const i = S.channels.findIndex((x) => x.id === c?.id);
    if (i < 0) return;
    S.channels[i] = c;
    sortChannels();
    if (S.open?.id === c.id) { chatTitle.textContent = `# ${c.name}`; input.placeholder = `Message #${c.name}`; }
    if (!S.open) renderList();
  });
  socket.on('channel:delete', ({ id }) => {
    S.channels = S.channels.filter((x) => x.id !== id);
    if (S.open?.id === id) history.back();
    else if (!S.open) renderList();
  });
}
// Came back to the app: mark what's on screen as read.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && S.open) { markRead(S.open.id); if (nearBottom()) toBottom(); }
});

async function start() {
  try {
    await api('GET', '/api/me');
  } catch (e) {
    renderLogin(e.message === 'Not logged in' ? '' : 'Can\'t reach Campfire right now. Check that ZeroTier is on.');
    return;
  }
  $app.replaceChildren(h('p', { class: 'empty' }, 'Connecting…'));
  connect();
}
start();
