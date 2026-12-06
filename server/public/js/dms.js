import { state, call, user, emit } from './state.js';
import { h, avatar, toast } from './util.js';
import { icon } from './icons.js';
import { openModal } from './ui.js';
import { setView } from './app.js';

/**
 * Direct messages: private conversations with one or more people. On the server a DM is a text
 * channel only its members can see; here it lives in state.channels with type 'dm' and a member
 * list, so the chat view, unread markers and notifications all work as for channels.
 */

export const isDm = (ch) => ch?.type === 'dm';
export const dmOthers = (ch) => (ch?.members ?? []).filter((id) => id !== state.me?.id);
export const dmName = (ch) => dmOthers(ch).map((id) => user(id)?.displayName ?? 'Someone').join(', ') || 'Just you';

/** A DM's picture: the other person's avatar, or a group icon. */
export function dmAvatar(ch, size = 32, withStatus = false) {
  const others = dmOthers(ch);
  if (others.length === 1) {
    const u = user(others[0]);
    return withStatus ? avatar(u, size, { status: u?.online }) : avatar(u, size);
  }
  return h('div', { class: 'avatar dm-group', style: { width: `${size}px`, height: `${size}px` } }, icon('people', Math.round(size * 0.6)));
}

// Conversations you've closed stay out of the sidebar until something new arrives in them.
const HIDDEN_KEY = 'campfire.hiddenDms';
const hidden = () => new Set(JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]'));
export const isHiddenDm = (id) => hidden().has(id);
export function hideDm(id) { const s = hidden(); s.add(id); localStorage.setItem(HIDDEN_KEY, JSON.stringify([...s])); emit('channels'); }
export function unhideDm(id) { const s = hidden(); if (s.delete(id)) { localStorage.setItem(HIDDEN_KEY, JSON.stringify([...s])); emit('channels'); } }

export function addDm(dm) {
  state.channels.set(dm.id, dm);
  emit('channels');
}

export async function openDm(userIds) {
  try {
    const { dm } = await call('dm:open', { userIds });
    addDm(dm);
    unhideDm(dm.id);
    setView({ kind: 'text', channelId: dm.id });
  } catch (e) { toast(e.message, 'error'); }
}

/** Pick one or more people to message. */
export function newDmDialog() {
  const picked = new Set();
  const search = h('input', { class: 'input', placeholder: 'Find a friend', maxLength: 40 });
  const list = h('div', { class: 'dm-pick-list' });
  const count = h('span', { class: 'hint' });
  const draw = () => {
    const q = search.value.trim().toLowerCase();
    list.innerHTML = '';
    const people = [...state.users.values()]
      .filter((u) => u.id !== state.me.id && (!q || u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)))
      .sort((a, b) => Number(b.online) - Number(a.online) || a.displayName.localeCompare(b.displayName));
    for (const u of people.slice(0, 200)) {
      const on = picked.has(u.id);
      list.appendChild(h('label', { class: `dm-pick ${on ? 'on' : ''}` },
        h('input', { type: 'checkbox', checked: on, onchange: () => { if (on) picked.delete(u.id); else if (picked.size < 9) picked.add(u.id); draw(); } }),
        avatar(u, 32, { status: u.online }),
        h('span', { class: 'dm-pick-name' }, u.displayName, h('span', { class: 'dm-pick-user' }, `@${u.username}`))));
    }
    if (!people.length) list.appendChild(h('div', { class: 'hint' }, 'Nobody by that name.'));
    count.textContent = picked.size ? `${picked.size} selected${picked.size > 1 ? ' (a group message)' : ''}` : 'Pick one person, or several for a group.';
  };
  search.addEventListener('input', draw);
  draw();
  openModal({
    title: 'New message',
    body: h('div', null, search, list, count),
    actions: [{ label: 'Cancel', kind: 'link' }, {
      label: 'Message',
      kind: 'primary',
      onClick: async () => {
        if (!picked.size) { toast('Pick someone to message.', 'error'); return false; }
        await openDm([...picked]);
      },
    }],
  });
}
