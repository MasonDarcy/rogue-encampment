import { state, on, call, user } from './state.js';
import { h, avatar, formatTime, toast } from './util.js';
import { renderMarkdown } from './markdown.js';
import { isMobile } from './mobile.js';

/**
 * The activity's side chat, under the mixer in the member column: a few lines with whoever else
 * is in the activity you're looking at. It lives and dies with the activity: the server keeps
 * it in memory only (modules.js, mod:chatWatch / mod:chat) and drops it when the activity is
 * deleted. Shown only while an activity is open.
 */

let el = null, list = null, input = null, title = null;
let watching = null; // activity id whose chat we receive
let msgs = [];
const GROUP_MS = 5 * 60 * 1000;

function build() {
  list = h('div', { class: 'achat-list' });
  input = h('input', { class: 'input achat-input', maxLength: 2000, placeholder: 'Message this activity', 'aria-label': 'Activity chat message' });
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    send();
  });
  // Keys typed here are for the chat, not for a game or a shortcut underneath.
  input.addEventListener('keydown', (e) => e.stopPropagation());
  title = h('span', { class: 'achat-title' });
  el = h('div', { class: 'achat', hidden: true },
    h('div', { class: 'member-cat achat-cat', title: 'Only people in this activity see it, and it\'s gone when the activity is deleted' }, title),
    list, input);
}

async function send() {
  const text = input.value.trim();
  if (!text || watching === null) return;
  input.value = '';
  try {
    await call('mod:chat', { id: watching, text });
  } catch (e) {
    input.value = text;
    toast(e.message, 'error');
  }
}

function row(m, prev) {
  const u = user(m.uid);
  const text = h('div', { class: 'achat-text' });
  text.innerHTML = renderMarkdown(m.text);
  const grouped = prev && prev.uid === m.uid && m.at - prev.at < GROUP_MS;
  if (grouped) return h('div', { class: 'achat-msg grouped', title: formatTime(m.at) }, text);
  return h('div', { class: 'achat-msg' },
    h('div', { class: 'achat-head' },
      avatar(u, 20),
      h('span', { class: 'achat-name', style: { color: u?.color } }, u?.displayName ?? 'Someone'),
      h('span', { class: 'achat-time' }, formatTime(m.at))),
    text);
}

function draw() {
  if (!list) return;
  const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  list.replaceChildren(...(msgs.length
    ? msgs.map((m, i) => row(m, msgs[i - 1]))
    : [h('div', { class: 'achat-empty' }, 'Nothing said here yet. This chat is just for this activity and goes when it\'s deleted.')]));
  if (nearBottom || !draw.done) list.scrollTop = list.scrollHeight;
  draw.done = true;
}

async function watch(id) {
  watching = id;
  msgs = [];
  draw.done = false;
  draw();
  try {
    const r = await call('mod:chatWatch', { id });
    if (watching !== id) return;
    msgs = r.msgs ?? [];
    draw.done = false;
    draw();
  } catch (e) {
    console.warn('activity chat:', e.message);
  }
}

export function renderActivityChat() {
  const col = document.getElementById('members');
  if (!col || !state.me) return;
  if (!el) build();
  // Always last in the column: under the member list and the mixer.
  if (col.lastElementChild !== el) col.appendChild(el);
  const id = !isMobile() && state.view?.kind === 'module' ? state.view.id : null;
  el.hidden = id === null;
  if (id !== null) title.textContent = `Chat · ${state.modules.get(id)?.name ?? 'activity'}`;
  if (id !== watching) watch(id);
}

export function initActivityChat() {
  state.socket.on('mod:chat', ({ id, msg }) => {
    if (id !== watching || msgs.some((m) => m.id === msg.id)) return;
    msgs.push(msg);
    if (msgs.length > 200) msgs.shift();
    draw();
  });
  // After a reconnect the server has forgotten what we watch: ask again.
  on('connection', () => { const id = watching; watching = undefined; if (id !== null) renderActivityChat(); else watching = null; });
  on('modules', renderActivityChat);
  on('users', draw);
  renderActivityChat();
}
