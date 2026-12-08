import { isDm, dmName, dmAvatar, isHiddenDm, hideDm, newDmDialog } from './dms.js';
import { state, call, sortedChannels, voiceMembers, isUnread, user, on } from './state.js';
import { settings, saveSettings, setSetting } from './settings.js';
import { h, iconBtn, avatar, toast, add } from './util.js';
import { icon } from './icons.js';
import { setView, joinVoice } from './app.js';
import { contextMenu, openModal, confirmDialog } from './ui.js';
import { openSettings } from './settingsView.js';
import { openScreenPicker } from './screenPicker.js';
import { showProfile } from './members.js';
import { ACTIVITY_TYPES, createActivityDialog } from './activities.js';
import { liveStreams } from './streamsView.js';
import { sessions, isTuned, listenFeed, stopSession, FEED_KINDS } from './audioHub.js';
import { mixStrip, runMeters, refreshStats, dragGuard, goLiveDialog } from './audioUi.js';
import { isMobile } from './mobile.js';

on('audio', () => renderSidebar());
on('audio-stats', refreshStats);

export function renderSidebar() {
  const el = document.getElementById('sidebar');
  if (!el || !state.me) return;
  if (dragGuard.active) { dragGuard.later(renderSidebar); return; }
  const scrollTop = el.querySelector('.channel-list')?.scrollTop ?? 0;
  el.innerHTML = '';
  const filesActive = state.view?.kind === 'files';
  const list = isMobile() ? h('div', { class: 'channel-list' },
    // Phones: just the light things (see mobile.js).
    h('div', { class: 'cat' }, h('span', null, 'Direct Messages'), iconBtn('add', 'New message', () => newDmDialog())),
    dmEntries(),
    h('div', { class: 'cat' }, h('span', null, 'Watch')),
    streamsEntry(),
    category('Text Channels', 'text'),
    sortedChannels('text').map(textChannel),
    h('div', { class: 'm-lite-note' }, 'Games, voice and the rest are on the desktop app.'))
    : h('div', { class: 'channel-list' },
    h('div', { class: `channel special ${filesActive ? 'active' : ''}`, onclick: () => setView({ kind: 'files', path: '' }) },
      h('span', { class: 'ch-icon' }, icon('folder')), h('span', { class: 'ch-name' }, 'Shared Files')),
    h('div', { class: 'cat' }, h('span', null, 'Direct Messages'), iconBtn('add', 'New message', () => newDmDialog())),
    dmEntries(),
    h('div', { class: 'cat' }, h('span', null, 'Activities'),
      iconBtn('add', 'Start an activity', () => createActivityDialog((m) => setView({ kind: 'module', id: m.id })))),
    streamsEntry(),
    [...state.modules.values()].filter((m) => m.type !== 'music').map(activityEntry),
    category('Text Channels', 'text'),
    sortedChannels('text').map(textChannel),
    category('Voice Channels', 'voice'),
    sortedChannels('voice').map(voiceChannel),
    h('div', { class: 'cat' }, h('span', null, 'Audio'),
      iconBtn('add', 'Go live with audio, or start a music room', (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        contextMenu(r.left, r.bottom + 4, [
          { label: 'Go live with audio… (guitar, mic, movie)', onClick: () => goLiveDialog().catch((err) => toast(err.message, 'error')) },
          { label: 'New music room…', onClick: () => createActivityDialog((m) => setView({ kind: 'module', id: m.id }), 'music') },
        ]);
      })),
    [...state.modules.values()].filter((m) => m.type === 'music').map(musicRoom),
    state.feeds.map(feedEntry),
    !state.feeds.length && ![...state.modules.values()].some((m) => m.type === 'music')
      ? h('div', { class: 'audio-empty' }, 'Music rooms and live audio feeds show up here. Press + to start one.') : null);
  add(el, 
    h('header', { class: 'server-header' }, state.server?.name ?? 'Campfire'),
    list,
    voicePanel(),
    userPanel());
  list.scrollTop = scrollTop;
  applySpeaking();
  runMeters();
}

/** Cheap update of speaking indicators without re-rendering. */
export function applySpeaking() {
  const speaking = state.engine?.speaking ?? new Set();
  for (const el of document.querySelectorAll('[data-speaking-user]')) {
    el.classList.toggle('speaking', speaking.has(Number(el.dataset.speakingUser)));
  }
}

function category(title, type) {
  return h('div', { class: 'cat' },
    h('span', null, title),
    iconBtn('add', `Create ${type} channel`, () => createChannelDialog(type)));
}

function channelMenu(e, ch) {
  e.preventDefault();
  e.stopPropagation();
  contextMenu(e.clientX, e.clientY, [
    ch.type === 'text' && isUnread(ch.id) ? {
      label: 'Mark as Read',
      onClick: () => { settings.lastRead[ch.id] = state.lastMessageIds.get(ch.id); saveSettings('lastRead'); renderSidebar(); },
    } : null,
    { label: 'Edit Channel', onClick: () => editChannelDialog(ch) },
    state.me.isAdmin ? { sep: true } : null,
    state.me.isAdmin ? {
      label: 'Delete Channel',
      danger: true,
      onClick: async () => {
        if (await confirmDialog({ title: 'Delete Channel', message: `Delete ${ch.type === 'text' ? '#' : ''}${ch.name}? All of its messages and files will be gone for good.`, confirmLabel: 'Delete Channel' })) {
          call('channel:delete', { id: ch.id }).catch((err) => toast(err.message, 'error'));
        }
      },
    } : null,
  ]);
}

function streamsEntry() {
  const live = liveStreams();
  const active = state.view?.kind === 'streams';
  return h('div', {
    class: `channel activity ${active ? 'active' : ''} ${live.length && !active ? 'unread' : ''}`,
    onclick: () => setView({ kind: 'streams' }),
    title: live.length ? `Live now: ${[...new Set(live.map((s) => user(s.v.userId)?.displayName))].join(', ')}` : 'Nobody is streaming',
  },
  h('span', { class: 'ch-icon' }, icon('screen')),
  h('span', { class: 'ch-name' }, 'Live Streams'),
  live.length ? h('span', { class: 'live-badge' }, `${live.length} LIVE`) : null);
}

function musicRoom(m) {
  const active = state.view?.kind === 'module' && state.view.id === m.id;
  const here = state.modulePresence.get(m.id) ?? [];
  const info = state.moduleInfo.get(m.id);
  const key = `m:${m.id}`;
  const sub = info?.title ? `${info.playing ? '♪' : '❚❚'} ${info.title}` : here.length ? 'nothing playing' : 'idle';
  return [
    h('div', {
      class: `channel audio-ch ${active ? 'active' : ''}`,
      onclick: () => setView({ kind: 'module', id: m.id }),
      oncontextmenu: (e) => { e.preventDefault(); musicMenu(e, m); },
      title: here.length ? `Listening: ${here.map((u) => user(u)?.displayName).join(', ')}` : 'Music room',
    },
    h('span', { class: 'ch-icon' }, icon('music')),
    h('div', { class: 'audio-ch-text' }, h('span', { class: 'ch-name' }, m.name), h('span', { class: `audio-ch-sub ${info?.playing ? 'playing' : ''}` }, sub)),
    here.length ? h('span', { class: 'act-here' }, here.slice(0, 3).map((u) => avatar(user(u), 16)), here.length > 3 ? h('span', null, `+${here.length - 3}`) : null) : null),
    isTuned(key) ? mixStrip(key) : null,
  ];
}

function musicMenu(e, m) {
  const canDelete = m.createdBy === state.me.id || state.me.isAdmin;
  contextMenu(e.clientX, e.clientY, [
    { label: 'Open console', onClick: () => setView({ kind: 'module', id: m.id }) },
    isTuned(`m:${m.id}`) ? { label: 'Tune out', onClick: () => stopSession(`m:${m.id}`) } : null,
    canDelete ? { sep: true } : null,
    canDelete ? { label: 'Delete Music Room', danger: true, onClick: async () => {
      if (await confirmDialog({ title: 'Delete music room', message: `Delete "${m.name}" and its queue for everyone?`, confirmLabel: 'Delete' })) call('mod:delete', { id: m.id }).catch((err) => toast(err.message, 'error'));
    } } : null,
  ]);
}

function feedEntry(f) {
  const mine = f.ownerId === state.me.id;
  const key = mine ? `b:${f.id}` : `f:${f.id}`;
  const tuned = isTuned(key);
  const kind = FEED_KINDS[f.kind] ?? FEED_KINDS.other;
  const owner = user(f.ownerId);
  const n = f.listeners.length;
  const sub = `${mine ? 'you' : owner?.displayName ?? '?'} · ${kind.label}${n ? ` · ${n} listening` : ''}`;
  return [
    h('div', {
      class: `channel audio-ch feed ${tuned ? 'tuned' : ''}`,
      onclick: () => {
        if (mine) return;
        if (tuned) stopSession(key);
        else listenFeed(f.id).catch((e) => toast(e.message, 'error'));
      },
      title: `${f.title}${f.detail ? `: ${f.detail}` : ''}\n${mine ? 'Your feed' : tuned ? 'Click to stop listening' : 'Click to tune in'}${n ? `\nListening: ${f.listeners.map((u) => user(u)?.displayName).join(', ')}` : ''}`,
    },
    h('span', { class: 'ch-icon' }, icon(kind.icon)),
    h('div', { class: 'audio-ch-text' },
      h('span', { class: 'ch-name' }, f.title),
      h('span', { class: 'audio-ch-sub' }, sub),
      f.detail ? h('span', { class: 'audio-ch-detail' }, f.detail) : null),
    h('span', { class: 'live-badge' }, 'LIVE')),
    tuned ? mixStrip(key) : null,
  ];
}

function activityEntry(m) {
  const active = state.view?.kind === 'module' && state.view.id === m.id;
  const here = state.modulePresence.get(m.id) ?? [];
  const t = ACTIVITY_TYPES[m.type];
  const menu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const canDelete = m.createdBy === state.me.id || state.me.isAdmin;
    contextMenu(e.clientX, e.clientY, [
      { label: 'Open', onClick: () => setView({ kind: 'module', id: m.id }) },
      canDelete ? { sep: true } : null,
      canDelete ? {
        label: 'Delete Activity',
        danger: true,
        onClick: async () => {
          if (await confirmDialog({ title: 'Delete activity', message: `Delete "${m.name}" for everyone? Its contents are gone for good.`, confirmLabel: 'Delete' })) {
            call('mod:delete', { id: m.id }).catch((err) => toast(err.message, 'error'));
          }
        },
      } : null,
    ]);
  };
  return h('div', {
    class: `channel activity ${active ? 'active' : ''}`,
    onclick: () => setView({ kind: 'module', id: m.id }),
    oncontextmenu: menu,
    title: here.length ? `Here now: ${here.map((u) => user(u)?.displayName).join(', ')}` : t?.label,
  },
  h('span', { class: 'ch-icon' }, icon(t?.icon ?? 'activity')),
  h('span', { class: 'ch-name' }, m.name),
  here.length ? h('span', { class: 'act-here' }, here.slice(0, 3).map((u) => avatar(user(u), 16)), here.length > 3 ? h('span', null, `+${here.length - 3}`) : null) : null);
}

function dmEntries() {
  const last = (c) => state.lastMessageIds.get(c.id) ?? 0;
  const dms = [...state.channels.values()]
    .filter((c) => isDm(c) && !isHiddenDm(c.id) && (last(c) || (state.view?.kind === 'text' && state.view.channelId === c.id)))
    .sort((a, b) => last(b) - last(a) || b.id - a.id);
  if (!dms.length) return h('div', { class: 'audio-empty' }, 'Message a friend privately: press +, or click someone in the member list.');
  return dms.map((c) => {
    const active = state.view?.kind === 'text' && state.view.channelId === c.id;
    const unread = !active && isUnread(c.id);
    return h('div', {
      class: `channel dm ${active ? 'active' : ''} ${unread ? 'unread' : ''}`,
      onclick: () => setView({ kind: 'text', channelId: c.id }),
      oncontextmenu: (e) => {
        e.preventDefault();
        contextMenu(e.clientX, e.clientY, [
          unread ? { label: 'Mark as Read', onClick: () => { settings.lastRead[c.id] = state.lastMessageIds.get(c.id); saveSettings('lastRead'); renderSidebar(); } } : null,
          { label: 'Close conversation', onClick: () => hideDm(c.id) },
        ]);
      },
    },
    h('span', { class: 'dm-av' }, dmAvatar(c, 28, true)),
    h('span', { class: 'ch-name' }, dmName(c)),
    unread ? h('span', { class: 'dm-dot' }) : null,
    h('span', { class: 'ch-actions' }, iconBtn('close', 'Close conversation', (e) => { e.stopPropagation(); hideDm(c.id); })));
  });
}

function textChannel(ch) {
  const active = state.view?.kind === 'text' && state.view.channelId === ch.id;
  return h('div', {
    class: `channel ${active ? 'active' : ''} ${!active && isUnread(ch.id) ? 'unread' : ''}`,
    onclick: () => setView({ kind: 'text', channelId: ch.id }),
    oncontextmenu: (e) => channelMenu(e, ch),
  },
  h('span', { class: 'ch-icon' }, icon('hash')),
  h('span', { class: 'ch-name' }, ch.name),
  h('span', { class: 'ch-actions' }, iconBtn('gear', 'Edit channel', (e) => channelMenu(e, ch))));
}

function voiceChannel(ch) {
  const members = voiceMembers(ch.id);
  const active = state.view?.kind === 'voice' && state.view.channelId === ch.id;
  return [
    h('div', {
      class: `channel ${active ? 'active' : ''}`,
      onclick: () => {
        if (state.engine.channelId === ch.id) setView({ kind: 'voice', channelId: ch.id });
        else joinVoice(ch.id);
      },
      oncontextmenu: (e) => channelMenu(e, ch),
    },
    h('span', { class: 'ch-icon' }, icon('speaker')),
    h('span', { class: 'ch-name' }, ch.name),
    h('span', { class: 'ch-actions' }, iconBtn('gear', 'Edit channel', (e) => channelMenu(e, ch)))),
    members.length ? h('div', { class: 'voice-users' }, members.map((v) => voiceUser(v, ch))) : null,
  ];
}

function voiceUser(v, ch) {
  const u = user(v.userId);
  const isMe = v.userId === state.me.id;
  const icons = [];
  if (v.screen) icons.push(h('span', { class: 'live-badge' }, 'LIVE'));
  if (v.camera) icons.push(icon('camera'));
  if (!isMe && settings.localMutes[v.userId]) icons.push(icon('volumeOff'));
  if (v.deafened) icons.push(icon('headsetOff'));
  else if (v.muted) icons.push(icon('micOff'));
  return h('div', {
    class: 'voice-user',
    dataset: { speakingUser: v.userId },
    onclick: (e) => {
      e.stopPropagation();
      if (state.engine.channelId === ch.id) setView({ kind: 'voice', channelId: ch.id });
      else showProfile(v.userId, e.currentTarget.getBoundingClientRect());
    },
    oncontextmenu: (e) => { e.preventDefault(); userVoiceMenu(e.clientX, e.clientY, v.userId); },
  },
  avatar(u, 24),
  h('span', { class: 'vu-name' }, u?.displayName ?? '?'),
  h('span', { class: 'vu-icons' }, icons));
}

export function userVoiceMenu(x, y, userId) {
  const eng = state.engine;
  if (userId === state.me.id) {
    contextMenu(x, y, [
      { label: eng.muted ? 'Unmute' : 'Mute', onClick: () => eng.toggleMute() },
      { label: eng.deafened ? 'Undeafen' : 'Deafen', onClick: () => eng.toggleDeafen() },
      { label: 'Voice Settings', onClick: () => openSettings('voice') },
    ]);
    return;
  }
  const st = state.voice.get(userId);
  contextMenu(x, y, [
    { header: user(userId)?.displayName ?? 'User' },
    {
      slider: {
        label: 'User Volume', value: Math.round((settings.userVolumes[userId] ?? 1) * 100), min: 0, max: 200,
        format: (v) => `${v}%`, onInput: (v) => eng.setUserVolume(userId, v / 100),
      },
    },
    st?.screen ? {
      slider: {
        label: 'Stream Volume', value: Math.round((settings.streamVolumes[userId] ?? 1) * 100), min: 0, max: 200,
        format: (v) => `${v}%`, onInput: (v) => eng.setStreamVolume(userId, v / 100),
      },
    } : null,
    { checkbox: { label: 'Mute', checked: !!settings.localMutes[userId], onChange: (m) => { eng.setLocalMute(userId, m); renderSidebar(); } } },
  ]);
}

function voicePanel() {
  const eng = state.engine;
  if (!eng?.channelId) return null;
  const ch = state.channels.get(eng.channelId);
  const connecting = eng.status === 'connecting';
  const peerStates = [...eng.peers.values()].map((p) => p.pc.connectionState);
  const anyFailed = peerStates.some((s) => s === 'failed');
  const anyConnecting = peerStates.some((s) => s === 'new' || s === 'connecting');
  const title = connecting ? 'Connecting…' : anyFailed ? 'Connection Issues' : anyConnecting ? 'Connecting peers…' : 'Voice Connected';
  return h('div', { class: 'voice-panel' },
    h('div', { class: 'vp-row' },
      h('div', { class: 'vp-status' },
        h('div', { class: `vp-title ${connecting || anyConnecting ? 'connecting' : ''} ${anyFailed ? 'failed' : ''}` }, icon('signal', 16), title),
        h('div', { class: 'vp-sub', onclick: () => setView({ kind: 'voice', channelId: eng.channelId }) }, `${ch?.name ?? 'Voice'} / ${state.server?.name ?? ''}`)),
      iconBtn('hangup', 'Disconnect', () => eng.leave())),
    h('div', { class: 'vp-buttons' },
      h('button', {
        class: eng.camStream ? 'active' : '',
        onclick: () => (eng.camStream ? eng.stopCamera() : eng.startCamera().catch((e) => toast(`Camera: ${e.message}`, 'error'))),
      }, icon(eng.camStream ? 'camera' : 'cameraOff', 18), 'Video'),
      h('button', {
        class: eng.screenStream ? 'active' : '',
        onclick: () => (eng.screenStream ? eng.stopScreen() : openScreenPicker()),
      }, icon('screen', 18), eng.screenStream ? 'Stop' : 'Screen')),
    voiceVolume());
}

/** Voice volume right in the panel, so it can be balanced against music and feeds. */
function voiceVolume() {
  const slider = h('input', { type: 'range', class: 'mix-slider', min: 0, max: 2, step: 0.01, value: String(settings.outputVolume), title: 'Voice chat volume (everyone in voice)' });
  slider.addEventListener('pointerdown', () => { dragGuard.active = true; });
  const pct = h('span', { class: 'mix-pct' }, `${Math.round(settings.outputVolume * 100)}%`);
  slider.addEventListener('input', () => { setSetting('outputVolume', Number(slider.value)); pct.textContent = `${Math.round(Number(slider.value) * 100)}%`; });
  return h('div', { class: 'mix voice-mix' }, h('div', { class: 'mix-row' }, h('span', { class: 'mix-label', title: 'Voice chat volume' }, icon('headset', 16)), h('div', { class: 'mix-track' }, slider), pct));
}

function userPanel() {
  const me = state.users.get(state.me.id) ?? state.me;
  const eng = state.engine;
  const muted = eng.muted || eng.deafened;
  return h('div', { class: 'user-panel' },
    h('div', { class: 'up-info', onclick: (e) => showProfile(me.id, e.currentTarget.getBoundingClientRect()) },
      avatar(me, 32, { status: state.connected }),
      h('div', { class: 'up-text' },
        h('div', { class: 'up-name' }, me.displayName),
        h('div', { class: 'up-sub' }, settings.inputMode === 'ptt' ? 'Push to Talk' : `@${me.username}`))),
    iconBtn(muted ? 'micOff' : 'mic', muted ? 'Unmute' : 'Mute', () => eng.toggleMute(), muted ? 'off' : ''),
    iconBtn(eng.deafened ? 'headsetOff' : 'headset', eng.deafened ? 'Undeafen' : 'Deafen', () => eng.toggleDeafen(), eng.deafened ? 'off' : ''),
    iconBtn('gear', 'User Settings', () => openSettings()));
}

function createChannelDialog(type) {
  let selected = type;
  const name = h('input', { class: 'input', placeholder: 'new-channel', maxLength: 50 });
  const err = h('div', { class: 'error-text', hidden: true });
  const opt = (t, title, sub, ic) => {
    const radio = h('input', { type: 'radio', name: 'chtype', checked: selected === t });
    const card = h('label', { class: `radio-card ${selected === t ? 'selected' : ''}` }, icon(ic, 24),
      h('div', { style: { flex: 1 } }, h('div', { class: 'rc-title' }, title), h('div', { class: 'rc-sub' }, sub)), radio);
    radio.addEventListener('change', () => {
      selected = t;
      card.parentElement.querySelectorAll('.radio-card').forEach((c) => c.classList.toggle('selected', c === card));
    });
    return card;
  };
  const submit = async () => {
    try {
      const { channel } = await call('channel:create', { name: name.value, type: selected });
      if (channel.type === 'text') setView({ kind: 'text', channelId: channel.id });
    } catch (e) {
      err.textContent = e.message;
      err.hidden = false;
      return false;
    }
  };
  const m = openModal({
    title: 'Create Channel',
    body: h('div', null,
      h('div', { class: 'field' }, h('label', null, 'Channel Type'),
        h('div', null,
          opt('text', 'Text', 'Send messages, images, files, and links', 'hash'),
          opt('voice', 'Voice', 'Hang out with voice, video, and screen share', 'speaker'))),
      h('div', { class: 'field' }, h('label', null, 'Channel Name'), name, err)),
    actions: [{ label: 'Cancel', kind: 'link' }, { label: 'Create Channel', kind: 'primary', onClick: submit }],
  });
  name.addEventListener('keydown', async (e) => { if (e.key === 'Enter' && (await submit()) !== false) m.close(); });
}

async function editChannelDialog(ch) {
  const name = h('input', { class: 'input', value: ch.name, maxLength: 50 });
  const topic = h('input', { class: 'input', value: ch.topic ?? '', maxLength: 300, placeholder: 'Let everyone know what this channel is about' });
  const err = h('div', { class: 'error-text', hidden: true });
  openModal({
    title: 'Edit Channel',
    body: h('div', null,
      h('div', { class: 'field' }, h('label', null, 'Channel Name'), name),
      ch.type === 'text' ? h('div', { class: 'field' }, h('label', null, 'Topic'), topic) : null,
      err),
    actions: [
      { label: 'Cancel', kind: 'link' },
      {
        label: 'Save', kind: 'primary',
        onClick: async () => {
          try { await call('channel:update', { id: ch.id, name: name.value, topic: topic.value }); } catch (e) {
            err.textContent = e.message; err.hidden = false; return false;
          }
        },
      },
    ],
  });
}

