import { openDm } from './dms.js';
import { state } from './state.js';
import { h, avatar, add } from './util.js';
import { icon } from './icons.js';
import { popout } from './ui.js';

export function renderMembers() {
  const el = document.getElementById('members');
  if (!el || !state.me) return;
  const users = [...state.users.values()].sort((a, b) => a.displayName.localeCompare(b.displayName));
  const online = users.filter((u) => u.online);
  const offline = users.filter((u) => !u.online);
  el.innerHTML = '';
  add(el, 
    h('div', { class: 'member-cat' }, `Online — ${online.length}`),
    online.map(member),
    offline.length ? h('div', { class: 'member-cat' }, `Offline — ${offline.length}`) : null,
    offline.map(member));
}

function activity(u) {
  const v = state.voice.get(u.id);
  if (!v) return null;
  const ch = state.channels.get(v.channelId);
  if (v.screen) return h('div', { class: 'm-sub' }, icon('screen'), `Streaming in ${ch?.name ?? 'voice'}`);
  return h('div', { class: 'm-sub' }, icon('speaker'), `In ${ch?.name ?? 'voice'}`);
}

function member(u) {
  return h('div', {
    class: `member ${u.online ? '' : 'offline'}`,
    onclick: (e) => showProfile(u.id, e.currentTarget.getBoundingClientRect()),
  },
  avatar(u, 32, { status: u.online }),
  h('div', { style: { minWidth: 0 } },
    h('div', { class: 'm-name', style: { color: u.color } }, u.displayName, u.isAdmin ? icon('crown') : null),
    activity(u)));
}

export function showProfile(userId, rect) {
  const u = state.users.get(userId);
  if (!u) return;
  popout(rect, h('div', null,
    h('div', { class: 'pb', style: { background: u.color } }),
    h('div', { class: 'pbody' },
      avatar(u, 80, { status: u.online }),
      h('div', { class: 'pn' }, u.displayName, u.isAdmin ? icon('crown') : null),
      h('div', { class: 'pu' }, `@${u.username}`),
      u.isAdmin ? h('div', { class: 'pu', style: { marginTop: '8px' } }, 'Server admin') : null,
      u.id !== state.me.id ? h('button', { class: 'btn btn-primary dm-msg-btn', onclick: () => { document.querySelector('.popout')?.remove(); openDm([u.id]); } }, icon('chat', 18), `Message ${u.displayName}`) : null)));
}
