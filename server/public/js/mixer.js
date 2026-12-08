import { state, on, user } from './state.js';
import { h } from './util.js';
import { icon } from './icons.js';
import { setView } from './app.js';
import { sessions, channels } from './audioHub.js';
import { runMeters, dragGuard } from './audioUi.js';
import { isMobile } from './mobile.js';

/**
 * The mixer under the member list: one strip per thing you can hear besides voice (music rooms
 * you're tuned into, feeds you're listening to, and every activity making sound: games, Gems,
 * Scrabble, the app's own sounds). Each has mute, a volume slider and, where it can be
 * measured, a live meter. Strips come and go as those things start and stop; volumes are
 * remembered per channel on this computer (audioHub.js registerChannel).
 */

let el = null;

function items() {
  const out = [];
  for (const s of sessions.values()) {
    if (!s?.key) continue;
    if (s.kind === 'music') {
      out.push({ s, label: state.modules.get(s.id)?.name ?? 'Music', icon: 'music', max: 1.5, order: 10, open: () => setView({ kind: 'module', id: s.id }) });
    } else if (s.kind === 'listen') {
      const f = state.feeds.find((x) => x.id === s.id);
      out.push({ s, label: f ? `${f.title || 'Feed'} · ${user(f.ownerId)?.displayName ?? ''}` : 'Feed', icon: 'feedWave', max: 1.5, order: 20 });
    }
  }
  for (const c of channels.values()) out.push({ s: c, label: c.label, icon: c.icon, max: c.max, order: c.order, open: c.open, meter: c.hasMeter });
  return out.sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
}

function strip({ s, label, icon: ic, max, open, meter = true }) {
  const pct = h('span', { class: 'mx-pct' });
  const showPct = () => { pct.textContent = s.muted ? 'muted' : `${Math.round(s.volume * 100)}%`; };
  const slider = h('input', { type: 'range', class: 'mix-slider', min: 0, max, step: 0.01, value: String(s.volume), title: `Your volume for ${label}`, 'aria-label': `${label} volume` });
  slider.addEventListener('pointerdown', () => { dragGuard.active = true; });
  slider.addEventListener('input', () => {
    s.setVolume(Number(slider.value));
    if (s.muted && Number(slider.value) > 0) s.setMuted(false); // dragging it up means you want to hear it
    showPct();
  });
  slider.addEventListener('dblclick', () => { slider.value = '1'; s.setVolume(1); showPct(); });
  showPct();
  return h('div', { class: `mx-strip ${s.muted ? 'muted' : ''}` },
    h('div', { class: `mx-head ${open ? 'link' : ''}`, onclick: open ?? null, title: open ? `Open ${label}` : label },
      h('span', { class: 'mx-icon' }, icon(ic, 14)),
      h('span', { class: 'mx-name' }, label),
      pct),
    h('div', { class: 'mix-row' },
      h('button', {
        class: `mix-btn ${s.muted ? 'off' : ''}`, title: s.muted ? 'Unmute' : 'Mute for me',
        onclick: () => s.setMuted(!s.muted),
      }, icon(s.muted ? 'volumeOff' : 'volume', 16)),
      h('div', { class: 'mix-track' }, slider, meter ? h('div', { class: 'mix-meter', dataset: { mixKey: s.key } }) : null)));
}

export function renderMixer() {
  const col = document.getElementById('members');
  if (!col) return;
  if (!el || !col.contains(el)) {
    el = h('div', { class: 'mixer' });
    col.appendChild(el);
  }
  // Rebuilding mid-drag would pull the slider out from under the mouse: wait for the release.
  if (dragGuard.active) { dragGuard.later(renderMixer); return; }
  if (isMobile()) { el.replaceChildren(); return; } // phones don't show the member column
  const list = items();
  el.replaceChildren(...(list.length ? [h('div', { class: 'member-cat mx-cat' }, 'Sound'), ...list.map(strip)] : []));
  runMeters();
}

export function initMixer() {
  on('audio', renderMixer);
  on('modules', renderMixer);
  renderMixer();
}
