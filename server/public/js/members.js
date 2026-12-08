import { openDm } from './dms.js';
import { state, call } from './state.js';
import { h, avatar, add } from './util.js';
import { icon } from './icons.js';
import { popout } from './ui.js';
import { HEROES, heroOf, heroSprite } from './heroes.js';
import { isMobile } from './mobile.js';

export function renderMembers() {
  const col = document.getElementById('members');
  if (!col || !state.me) return;
  // Phones never show the member list: don't build it (its characters are big sprite sheets).
  if (isMobile()) { col.querySelector('.members-list')?.remove(); return; }
  let el = col.querySelector('.members-list');
  if (!el) { el = h('div', { class: 'members-list' }); col.prepend(el); }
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
  h('div', { style: { minWidth: 0, flex: 1 } },
    h('div', { class: 'm-name', style: { color: u.color } }, u.displayName, u.isAdmin ? icon('crown') : null),
    activity(u)),
  // Their character, idling (offline: standing still in grey), like an old game lobby.
  h('div', { class: 'm-hero' }, u.online ? heroSprite(u, { w: 46, h: 60 }) : heroSprite(u, { w: 34, h: 44, still: true })));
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
      heroCard(u),
      u.id !== state.me.id ? h('button', { class: 'btn btn-primary dm-msg-btn', onclick: () => { document.querySelector('.popout')?.remove(); openDm([u.id]); } }, icon('chat', 18), `Message ${u.displayName}`) : null)));
}

/** The profile card's character: big, and for your own card a way to change it. */
function heroCard(u) {
  const mine = u.id === state.me.id;
  const wrap = h('div', { class: 'p-hero' }, heroSprite(u, { w: 64, h: 84, still: !u.online }));
  if (!mine) return h('div', { class: 'p-hero-row' }, wrap, h('div', { class: 'pu' }, HEROES[heroOf(u)].label));
  const sel = h('select', { class: 'input p-hero-pick', title: 'Your character' },
    Object.entries(HEROES).map(([id, x]) => h('option', { value: id, selected: id === heroOf(u) }, x.label)));
  sel.onchange = async () => {
    try {
      await call('profile:hero', { hero: sel.value });
      wrap.replaceChildren(heroSprite({ ...u, hero: sel.value }, { w: 64, h: 84 }));
    } catch (e) { sel.value = heroOf(u); }
  };
  return h('div', { class: 'p-hero-row' }, wrap, h('label', { class: 'pu' }, 'Your character', sel));
}
