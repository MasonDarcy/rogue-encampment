import { state } from './state.js';
import { h, toast } from './util.js';
import { icon } from './icons.js';
import { openModal } from './ui.js';
import { sessions, startBroadcast, stopSession, FEED_KINDS, audioSource } from './audioHub.js';

/**
 * Sidebar mixer pieces: one strip per thing you're hearing (mute, volume, live meter, stats),
 * plus the "go live with audio" dialog.
 */

// Re-rendering the sidebar mid-drag would yank the slider out from under the mouse.
export const dragGuard = { active: false, waiting: new Set(), later(fn) { this.waiting.add(fn); } };
window.addEventListener('pointerup', () => {
  if (!dragGuard.active) return;
  dragGuard.active = false;
  const fns = [...dragGuard.waiting];
  dragGuard.waiting.clear();
  for (const fn of fns) fn();
});

export function mixStrip(key, { label = null, onClose = null } = {}) {
  const s = sessions.get(key);
  if (!s) return null;
  const own = s.kind === 'broadcast';
  const slider = h('input', { type: 'range', class: 'mix-slider', min: 0, max: own ? 1 : 1.5, step: 0.01, value: String(own ? (s._mon ?? 0.8) : s.volume), title: own ? 'How loud you hear yourself (when monitoring is on)' : 'Your volume for this' });
  slider.addEventListener('pointerdown', () => { dragGuard.active = true; });
  slider.addEventListener('input', () => s.setVolume(Number(slider.value)));
  const muteBtn = h('button', {
    class: `mix-btn ${s.muted ? 'off' : ''}`,
    title: own ? (s.muted ? 'Unmute your feed' : 'Mute your feed (listeners hear silence)') : (s.muted ? 'Unmute' : 'Mute for me'),
    onclick: (e) => { e.stopPropagation(); s.setMuted(!s.muted); },
  }, icon(own ? (s.muted ? 'micOff' : 'mic') : (s.muted ? 'volumeOff' : 'volume'), 16));
  const extra = own ? h('button', {
    class: `mix-btn ${s.monitoring ? 'on' : ''}`, title: s.monitoring ? 'Stop hearing yourself' : 'Hear yourself (use headphones)', onclick: (e) => { e.stopPropagation(); s.setMonitoring(!s.monitoring); },
  }, icon('headset', 16)) : null;
  return h('div', { class: `mix ${own ? 'own' : ''}`, onclick: (e) => e.stopPropagation() },
    h('div', { class: 'mix-row' },
      muteBtn, extra,
      h('div', { class: 'mix-track' }, slider, h('div', { class: 'mix-meter', dataset: { mixKey: key } })),
      h('button', { class: 'mix-btn', title: own ? 'Stop broadcasting' : 'Stop listening', onclick: (e) => { e.stopPropagation(); (onClose ?? (() => stopSession(key)))(); } }, icon('close', 14))),
    h('div', { class: 'mix-stats', dataset: { mixStats: key } }, label ?? s.stats()));
}

/** Animate every visible meter from its session's level. */
let meterRaf = 0;
export function runMeters() {
  cancelAnimationFrame(meterRaf);
  const tick = () => {
    // Only meters on screen (a hidden member column, e.g. on a phone, costs nothing).
    const els = [...document.querySelectorAll('[data-mix-key]')].filter((el) => el.offsetParent);
    for (const el of els) {
      const s = audioSource(el.dataset.mixKey);
      const lv = s ? s.level() : 0;
      el.style.setProperty('--lv', Math.sqrt(lv).toFixed(3));
    }
    if (els.length) meterRaf = requestAnimationFrame(tick);
  };
  tick();
}
export function refreshStats() {
  for (const el of document.querySelectorAll('[data-mix-stats]')) {
    const s = sessions.get(el.dataset.mixStats);
    if (s) el.textContent = s.stats();
  }
}

export async function goLiveDialog() {
  let kind = 'guitar';
  // Device names are only visible once the app has had microphone permission.
  let devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
  if (devices.length && !devices[0].label) {
    try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop()); } catch { /* names stay hidden */ }
    devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
  }
  const me = state.users.get(state.me.id) ?? state.me;
  const title = h('input', { class: 'input', maxLength: 60 });
  const detail = h('input', { class: 'input', maxLength: 120, placeholder: 'What\'s it for? e.g. "jamming, requests welcome" or "movie night: Alien"' });
  const source = h('select', { class: 'input' },
    devices.filter((d) => d.deviceId !== 'communications').map((d) => h('option', { value: `dev:${d.deviceId}` }, d.label || 'Audio input')),
    h('option', { value: 'computer' }, window.desktop ? 'Computer audio (everything your PC plays)' : 'A tab or window\'s audio'));
  const hint = h('p', { class: 'muted', style: { fontSize: '13px', marginTop: '6px' } });
  const kinds = h('div', { class: 'feed-kinds' });
  const placeholders = { guitar: `${me.displayName}'s guitar`, music: `${me.displayName}'s music`, movie: 'Movie night', game: `${me.displayName}'s game`, talk: `${me.displayName} talking`, other: `${me.displayName}'s feed` };
  const drawKinds = () => {
    kinds.innerHTML = '';
    for (const [k, v] of Object.entries(FEED_KINDS)) {
      kinds.appendChild(h('button', { class: `feed-kind ${k === kind ? 'active' : ''}`, onclick: () => { kind = k; title.placeholder = placeholders[k]; if (k === 'movie' || k === 'game') source.value = 'computer'; drawKinds(); drawHint(); } }, icon(v.icon, 22), h('span', null, v.label)));
    }
  };
  const drawHint = () => {
    hint.textContent = source.value === 'computer'
      ? 'Sends whatever your computer is playing. Wear headphones, or friends\' voices from voice chat can end up in the feed too.'
      : 'Sent untouched: no noise suppression or echo cancelling, in stereo when the input has two channels. Plug a guitar into an audio interface and pick it here.';
  };
  source.addEventListener('change', drawHint);
  title.placeholder = placeholders[kind];
  drawKinds();
  drawHint();
  const err = h('div', { class: 'error-text', hidden: true });
  openModal({
    title: 'Go live with audio',
    body: h('div', null,
      h('div', { class: 'field' }, h('label', null, 'What is it?'), kinds),
      h('div', { class: 'field' }, h('label', null, 'Name'), title),
      h('div', { class: 'field' }, h('label', null, 'About'), detail),
      h('div', { class: 'field' }, h('label', null, 'Source'), source, hint),
      err),
    actions: [{ label: 'Cancel', kind: 'link' }, {
      label: 'Go live',
      kind: 'primary',
      onClick: async () => {
        const v = source.value;
        try {
          await startBroadcast({ kind, title: title.value.trim() || placeholders[kind], detail: detail.value.trim(), source: v === 'computer' ? { type: 'computer' } : { type: 'device', deviceId: v.slice(4) } });
          toast('You\'re live. Friends can tune in from the Audio section.');
        } catch (e) {
          err.textContent = e.name === 'NotAllowedError' ? 'Permission to use that audio was denied.' : e.message;
          err.hidden = false;
          return false;
        }
      },
    }],
  });
}
