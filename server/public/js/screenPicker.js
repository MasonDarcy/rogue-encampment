import { state } from './state.js';
import { settings, setSetting } from './settings.js';
import { h, toast, isDesktop } from './util.js';
import { icon } from './icons.js';
import { openModal } from './ui.js';
import { STREAM_QUALITIES } from './voice.js';

export async function openScreenPicker() {
  const engine = state.engine;
  if (!engine.channelId) { toast('Join a voice channel first.'); return; }

  const desktop = isDesktop();
  let quality = settings.streamQuality in STREAM_QUALITIES ? settings.streamQuality : '1080p60';
  let audio = settings.streamAudio;
  let sources = [];
  let selected = null;
  let tab = 'screen';

  if (desktop) {
    try {
      sources = await window.desktop.getSources();
    } catch (e) {
      toast(`Couldn't list screens: ${e.message}`, 'error');
      return;
    }
    selected = sources.find((s) => s.isScreen)?.id ?? sources[0]?.id ?? null;
  }

  const gridSlot = h('div');
  const tabs = h('div', { class: 'picker-tabs' });

  function renderGrid() {
    tabs.innerHTML = '';
    tabs.append(
      h('button', { class: tab === 'screen' ? 'active' : '', onclick: () => { tab = 'screen'; renderGrid(); } }, 'Screens'),
      h('button', { class: tab === 'window' ? 'active' : '', onclick: () => { tab = 'window'; renderGrid(); } }, 'Applications'));
    gridSlot.innerHTML = '';
    const list = sources.filter((s) => (tab === 'screen' ? s.isScreen : !s.isScreen));
    gridSlot.appendChild(h('div', { class: 'picker-grid' },
      list.length ? list.map((s) => h('div', {
        class: `picker-item ${s.id === selected ? 'selected' : ''}`,
        onclick: () => { selected = s.id; renderGrid(); },
        ondblclick: () => { selected = s.id; goLive().then((ok) => { if (ok !== false) modal.close(); }); },
      },
      h('img', { class: 'thumb', src: s.thumbnail, alt: '' }),
      h('div', { class: 'pi-name' }, s.icon ? h('img', { src: s.icon, alt: '' }) : icon(s.isScreen ? 'screen' : 'file', 16), h('span', { title: s.name }, s.name))))
        : h('div', { class: 'hint' }, 'Nothing to show here.')));
  }

  const qualitySelect = h('select', { class: 'input' },
    Object.entries(STREAM_QUALITIES).map(([k, q]) => h('option', { value: k, selected: k === quality }, q.label)));
  qualitySelect.addEventListener('change', () => { quality = qualitySelect.value; });
  const audioBox = h('input', { type: 'checkbox', checked: audio });
  audioBox.addEventListener('change', () => { audio = audioBox.checked; });

  async function goLive() {
    if (desktop && !selected) { toast('Pick something to share.'); return false; }
    setSetting('streamQuality', quality);
    setSetting('streamAudio', audio);
    try {
      await engine.startScreen({ quality, audio, sourceId: selected });
    } catch (e) {
      if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') toast(`Screen share failed: ${e.message}`, 'error');
      return false;
    }
  }

  const q = STREAM_QUALITIES[quality];
  const body = h('div', null,
    desktop ? [tabs, gridSlot] : h('div', { class: 'hint', style: { marginBottom: '8px' } }, 'Your browser will ask which screen, window or tab to share next.'),
    h('div', { class: 'quality-row' },
      h('div', { class: 'field' }, h('label', null, 'Stream Quality'), qualitySelect),
      h('label', { class: 'check' }, audioBox, desktop ? 'Share system audio' : 'Share audio')),
    h('div', { class: 'hint' },
      `Video is only sent to friends who click "Watch Stream". Each viewer uses about ${Math.round(q.bitrate / 1e6)} Mbps of your upload at the highest setting.`,
      desktop && window.desktop.platform === 'win32' ? ' System audio captures everything your PC plays. Use headphones so your friends\' voices aren\'t sent back to them.' : ''));
  if (desktop) renderGrid();

  const modal = openModal({
    title: 'Share Your Screen',
    wide: desktop,
    body,
    actions: [{ label: 'Cancel', kind: 'link' }, { label: 'Go Live', kind: 'primary', onClick: goLive }],
  });
}
