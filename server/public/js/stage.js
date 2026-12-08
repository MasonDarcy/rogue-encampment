import { state, on, voiceMembers, user } from './state.js';
import { settings } from './settings.js';
import { h, avatar, toast, add } from './util.js';
import { icon } from './icons.js';
import { joinVoice } from './app.js';
import { applySpeaking, userVoiceMenu } from './sidebar.js';
import { openScreenPicker } from './screenPicker.js';
import { isMobile } from './mobile.js';

/** The voice channel "stage": participant tiles, camera feeds and screen shares. */
export function mountStage(container, channelId, { focus = null } = {}) {
  const engine = state.engine;
  const header = h('div', { class: 'main-header' });
  const grid = h('div', { class: 'stage-grid' });
  const controls = h('div', { class: 'stage-controls' });
  const stage = h('div', { class: 'stage' }, header, grid, controls);
  container.appendChild(stage);

  const tiles = new Map(); // key -> tile
  let focusKey = focus; // e.g. opened from Live Streams on someone's screen
  let layoutSig = '';

  function wantedTiles() {
    const members = voiceMembers(channelId);
    const screens = members.filter((v) => v.screen).map((v) => ({ key: `screen:${v.userId}`, type: 'screen', userId: v.userId }));
    const people = members.map((v) => ({ key: `user:${v.userId}`, type: 'user', userId: v.userId }));
    return [...screens, ...people];
  }

  // ---------------- tiles ----------------
  function setVideo(tile, stream, { mirror = false } = {}) {
    if (!stream) {
      if (tile.video) { tile.video.srcObject = null; tile.video.remove(); tile.video = null; }
      return;
    }
    if (!tile.video) {
      tile.video = h('video', { autoplay: true, playsInline: true, muted: true });
      tile.video.addEventListener('dblclick', (e) => { e.stopPropagation(); toggleFullscreen(tile.el); });
      tile.el.prepend(tile.video);
    }
    if (tile.video.srcObject !== stream) {
      tile.video.srcObject = stream;
      tile.video.play().catch(() => {});
    }
    tile.video.classList.toggle('mirror', mirror);
  }

  function createTile(w) {
    const el = h('div', { class: `tile ${w.type === 'screen' ? 'screen' : ''}` });
    const layer = h('div', { style: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' } });
    el.appendChild(layer);
    const tile = { ...w, el, layer, video: null };
    if (w.type === 'user') el.dataset.speakingUser = w.userId;
    el.addEventListener('click', (e) => {
      if (e.target.closest('button, input')) return;
      focusKey = focusKey === w.key ? null : w.key;
      render();
    });
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); userVoiceMenu(e.clientX, e.clientY, w.userId); });
    return tile;
  }

  function updateUserTile(t) {
    const v = state.voice.get(t.userId);
    const u = user(t.userId);
    const isMe = t.userId === state.me.id;
    const cam = isMe ? engine.camStream : engine.getRemoteStream(t.userId, v?.camera);
    setVideo(t, cam, { mirror: isMe });
    t.el.classList.toggle('camera', !!cam);
    t.layer.innerHTML = '';
    if (!cam) t.layer.appendChild(h('div', { class: 'tile-avatar' }, avatar(u, 80)));
    const muteIcon = v?.deafened ? icon('headsetOff') : v?.muted ? icon('micOff') : (!isMe && settings.localMutes[t.userId]) ? icon('volumeOff') : null;
    t.layer.appendChild(h('div', { class: 'tile-name' }, h('span', null, u?.displayName ?? '?'), muteIcon));
  }

  function updateScreenTile(t) {
    const v = state.voice.get(t.userId);
    const u = user(t.userId);
    const isMe = t.userId === state.me.id;
    const name = u?.displayName ?? '?';
    t.layer.innerHTML = '';
    const tools = h('div', { class: 'tile-tools', style: { pointerEvents: 'auto' } });
    const fsBtn = h('button', { class: 'icon-btn', title: 'Fullscreen', onclick: () => toggleFullscreen(t.el) }, icon('fullscreen'));

    if (isMe) {
      setVideo(t, engine.screenStream);
      const n = engine.viewers.size;
      add(tools, 
        h('span', { style: { fontSize: '13px', padding: '0 6px', color: '#fff' } }, `${n} watching`),
        h('button', { class: 'icon-btn', title: 'Stop Streaming', onclick: () => engine.stopScreen() }, icon('screenOff')),
        fsBtn);
      add(t.layer, h('div', { class: 'tile-name' }, h('span', null, 'Your stream')));
    } else if (engine.watching.has(t.userId)) {
      const stream = engine.getRemoteStream(t.userId, v?.screen);
      setVideo(t, stream);
      if (!stream) t.layer.appendChild(h('div', { class: 'tile-placeholder' }, h('div', { class: 'ph-sub' }, 'Connecting to stream…')));
      const hasAudio = !!stream?.getAudioTracks().length;
      if (hasAudio) {
        const vol = h('input', { type: 'range', min: 0, max: 200, value: String(Math.round((settings.streamVolumes[t.userId] ?? 1) * 100)), title: 'Stream volume' });
        vol.addEventListener('input', () => engine.setStreamVolume(t.userId, Number(vol.value) / 100));
        add(tools, icon('volume'), vol);
      }
      add(tools, 
        h('button', { class: 'icon-btn', title: 'Stop Watching', onclick: () => { engine.unwatch(t.userId); if (focusKey === t.key) focusKey = null; } }, icon('close')),
        fsBtn);
      add(t.layer, h('div', { class: 'tile-name' }, h('span', null, `${name}'s screen`)));
    } else {
      setVideo(t, null);
      const joined = engine.channelId === channelId;
      add(t.layer, h('div', { class: 'tile-placeholder', style: { pointerEvents: 'auto' } },
        h('div', { class: 'ph-title' }, `${name} is streaming`),
        joined
          ? h('button', { class: 'btn btn-sm', onclick: () => { engine.watch(t.userId); focusKey = t.key; render(); } }, 'Watch Stream')
          : h('div', { class: 'ph-sub' }, 'Join the channel to watch')));
    }
    add(t.layer, h('div', { class: 'tile-badge' }, h('span', { class: 'live-badge' }, 'LIVE')), tools);
  }

  function toggleFullscreen(el) {
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => {});
  }

  // ---------------- layout ----------------
  function fit() {
    if (focusKey) return;
    const list = [...tiles.values()];
    const n = list.length;
    if (!n) return;
    const W = grid.clientWidth - 32;
    const H = grid.clientHeight - 16;
    let best = 0;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const w = Math.min((W - (cols - 1) * 8) / cols, ((H - (rows - 1) * 8) / rows) * 16 / 9);
      if (w > best) best = w;
    }
    best = Math.max(160, Math.floor(best));
    for (const t of list) { t.el.style.width = `${best}px`; t.el.style.height = `${Math.floor(best * 9 / 16)}px`; }
  }

  function layout(order) {
    const sig = `${focusKey}|${order.join(',')}`;
    if (sig === layoutSig) { fit(); return; }
    layoutSig = sig;
    grid.innerHTML = '';
    grid.classList.toggle('focus-mode', !!focusKey);
    if (focusKey) {
      const focus = tiles.get(focusKey);
      focus.el.style.width = ''; focus.el.style.height = '';
      const strip = h('div', { class: 'stage-strip' });
      for (const k of order) if (k !== focusKey) strip.appendChild(tiles.get(k).el);
      add(grid, h('div', { class: 'stage-focus' }, focus.el), strip.children.length ? strip : null);
      for (const k of order) if (k !== focusKey) { tiles.get(k).el.style.width = ''; tiles.get(k).el.style.height = ''; }
    } else {
      for (const k of order) grid.appendChild(tiles.get(k).el);
      fit();
    }
    // Moving a <video> in the DOM pauses it; resume.
    for (const v of grid.querySelectorAll('video')) if (v.paused) v.play().catch(() => {});
  }

  // ---------------- render ----------------
  function render() {
    const ch = state.channels.get(channelId);
    const joined = engine.channelId === channelId;
    header.innerHTML = '';
    add(header, h('span', { class: 'ch-icon' }, icon('speaker', 24)), h('span', { class: 'title', style: { color: '#fff' } }, ch?.name ?? 'Voice'));

    const want = wantedTiles();
    const keys = want.map((w) => w.key);
    for (const [k, t] of tiles) if (!keys.includes(k)) { setVideo(t, null); tiles.delete(k); }
    if (focusKey && !keys.includes(focusKey)) focusKey = null;
    for (const w of want) {
      let t = tiles.get(w.key);
      if (!t) { t = createTile(w); tiles.set(w.key, t); }
      if (t.type === 'user') updateUserTile(t); else updateScreenTile(t);
    }

    if (!want.length) {
      layoutSig = '';
      grid.innerHTML = '';
      grid.appendChild(h('div', { class: 'stage-empty' }, h('h2', null, ch?.name ?? 'Voice'), h('p', null, 'No one is here yet.')));
    } else {
      layout(keys);
    }
    renderControls(joined);
    applySpeaking();
  }

  function renderControls(joined) {
    controls.innerHTML = '';
    if (!joined) {
      controls.appendChild(h('button', { class: 'ctrl-btn join', onclick: () => joinVoice(channelId) }, icon('speaker'), 'Join Voice'));
      return;
    }
    const muted = engine.muted || engine.deafened;
    add(controls, 
      // Phones only watch (mobile.js): no camera or screen sharing from there.
      isMobile() ? null : h('button', { class: `ctrl-btn ${engine.camStream ? 'on' : ''}`, title: engine.camStream ? 'Turn Off Camera' : 'Turn On Camera', onclick: () => (engine.camStream ? engine.stopCamera() : engine.startCamera().catch((e) => toast(`Camera: ${e.message}`, 'error'))) }, icon(engine.camStream ? 'camera' : 'cameraOff')),
      isMobile() ? null : h('button', { class: `ctrl-btn ${engine.screenStream ? 'on' : ''}`, title: engine.screenStream ? 'Stop Streaming' : 'Share Your Screen', onclick: () => (engine.screenStream ? engine.stopScreen() : openScreenPicker()) }, icon(engine.screenStream ? 'screenOff' : 'screen')),
      h('button', { class: `ctrl-btn ${muted ? 'off' : ''}`, title: muted ? 'Unmute' : 'Mute', onclick: () => engine.toggleMute() }, icon(muted ? 'micOff' : 'mic')),
      h('button', { class: `ctrl-btn ${engine.deafened ? 'off' : ''}`, title: engine.deafened ? 'Undeafen' : 'Deafen', onclick: () => engine.toggleDeafen() }, icon(engine.deafened ? 'headsetOff' : 'headset')),
      h('button', { class: 'ctrl-btn hangup', title: 'Disconnect', onclick: () => engine.leave() }, icon('hangup')));
  }

  const ro = new ResizeObserver(() => fit());
  ro.observe(grid);
  const offs = [on('voice', render), on('streams', render), on('engine', render), on('users', render)];
  render();

  return {
    refreshHeader: render,
    destroy() {
      offs.forEach((f) => f());
      ro.disconnect();
      for (const t of tiles.values()) setVideo(t, null);
    },
  };
}
