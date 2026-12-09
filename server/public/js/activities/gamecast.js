import { h, avatar, toast } from '../util.js';
import { icon } from '../icons.js';
import { state, call } from '../state.js';
import { hifi, registerChannel } from '../audioHub.js';
import { trackPc } from '../netReport.js';

/**
 * Game streaming for Diablo and DOS Games, like the Arcade (server/src/modules/gamecast.js).
 *
 * Whoever starts a game streams it: the picture and sound (from the game frame's
 * window.gamecast.stream()) go straight to each friend over WebRTC, the Pi only passing on the
 * connection setup. Friends who aren't playing see the stream instead of the game menu, and can
 * ask for the controls; the host hands the mouse and keyboard to one of them at a time, whose
 * input travels back over a data channel into the host's game (window.gamecast.input()). Anyone
 * can still play their own game instead ("Play my own"), e.g. for a DOS LAN game.
 *
 * Roles: host (my game is running and I'm streaming it), watching (someone else streams and I'm
 * not playing), own (my own game frame: the menu, or a game while someone else streams).
 */

const RETRY_MS = 4000;

export function gamecast({ ctx, dock, bar, stage, label, showDock }) {
  const me = ctx.me.id;
  const id = ctx.module.id;
  let S = { host: null, control: null, asks: [], ...(ctx.snapshot ?? {}) };
  let ownMode = false; // looking at my own game frame although someone is streaming
  let destroyed = false;
  const name = (uid) => ctx.user(uid)?.displayName ?? 'someone';
  const frameCast = () => dock.frame.contentWindow?.gamecast;
  const amHost = () => S.host?.userId === me;
  const signal = (to, data) => state.socket.emit('mod:signal', { id, to, data });
  const send = (op) => call('mod:op', { id, op });
  const fail = (e) => toast(e?.message ?? String(e), 'error');

  // ---------------- hosting ----------------
  const peers = new Map(); // uid -> { pc, dc, sid, tracks: Set }
  let hostTimer = null;

  function hostPeer(uid) {
    const stream = frameCast()?.stream();
    if (!stream) return;
    peers.get(uid)?.pc.close();
    const pc = new RTCPeerConnection({ iceServers: [] });
    trackPc(pc, `cast-${ctx.module.type}`, uid);
    const dc = pc.createDataChannel('input', { ordered: true });
    const sid = Math.random().toString(36).slice(2);
    const peer = { pc, dc, sid, tracks: new Set() };
    peers.set(uid, peer);
    addTracks(peer, stream);
    pc.onicecandidate = (e) => { if (e.candidate) signal(uid, { sid, ice: e.candidate }); };
    pc.onnegotiationneeded = async () => {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription({ type: 'offer', sdp: hifi(offer.sdp) });
        signal(uid, { sid, sdp: pc.localDescription });
      } catch (e) { console.warn('gamecast offer', e); }
    };
    pc.onconnectionstatechange = () => {
      if (['failed', 'closed'].includes(pc.connectionState) && peers.get(uid) === peer) peers.delete(uid);
      renderBar();
    };
    dc.onmessage = (e) => {
      if (S.control !== uid) return; // only the one holding the controls drives
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m && (Array.isArray(m.m) || Array.isArray(m.k))) frameCast()?.input(m);
    };
  }
  function addTracks(peer, stream) {
    for (const t of stream.getTracks()) {
      if (peer.tracks.has(t.id)) continue;
      peer.tracks.add(t.id);
      const sender = peer.pc.addTrack(t, stream);
      if (t.kind === 'video') {
        const p = sender.getParameters();
        p.degradationPreference = 'maintain-resolution'; // small, sharp game screens: keep every pixel, drop frames if need be
        p.encodings = [{ ...(p.encodings?.[0] ?? {}), maxBitrate: 6_000_000, maxFramerate: 30 }];
        sender.setParameters(p).catch(() => {});
      }
    }
  }
  function startHosting() {
    if (hostTimer) return;
    // The sound can start after the picture (the game's first sound): add it when it appears.
    hostTimer = setInterval(() => {
      const stream = frameCast()?.stream();
      if (!stream) return;
      for (const peer of peers.values()) addTracks(peer, stream);
      const here = new Set(state.modulePresence.get(id) ?? []);
      for (const [uid, peer] of peers) if (!here.has(uid)) { peer.pc.close(); peers.delete(uid); }
      renderBar();
    }, 3000);
  }
  function stopHosting() {
    clearInterval(hostTimer);
    hostTimer = null;
    for (const p of peers.values()) p.pc.close();
    peers.clear();
  }

  // ---------------- watching ----------------
  let guest = null; // { pc, sid, dc, video, retry }
  const video = h('video', { class: 'gc-video', autoplay: true, playsinline: true, tabindex: 0 });
  const soundBtn = h('button', { class: 'btn gc-sound', hidden: true, onclick: () => { video.muted = false; video.play().catch(() => {}); soundBtn.hidden = true; } }, icon('volume', 16), 'Sound on');
  const waitEl = h('div', { class: 'gc-wait' }, 'Connecting to the stream…');
  const watchView = h('div', { class: 'gc-watch', hidden: true }, video, waitEl, soundBtn);
  stage.appendChild(watchView);
  let mixVol = 1, mixMute = false;
  const mix = registerChannel(`cast-${id}`, {
    label: `${label} stream`, icon: 'signal', order: 42,
    apply: (v, m) => { mixVol = v; mixMute = m; video.volume = v; if (m) video.muted = true; else if (soundBtn.hidden) video.muted = false; },
    level: () => 0,
  });

  function startWatching() {
    if (guest) return;
    const hostId = S.host.userId;
    guest = { pc: null, sid: null, dc: null, hostId };
    const g = guest;
    let asks = 0;
    const hello = () => { if (guest === g && !(video.videoWidth > 0 && g.pc?.connectionState === 'connected') && asks++ < 60) signal(hostId, { hello: true }); };
    hello();
    g.retry = setInterval(hello, RETRY_MS);
    waitEl.hidden = false;
  }
  function stopWatching() {
    if (!guest) return;
    clearInterval(guest.retry);
    guest.pc?.close();
    guest = null;
    video.srcObject = null;
  }
  async function onGuestSignal(from, data) {
    if (!guest || from !== guest.hostId) return;
    let pc = guest.pc;
    if (pc && guest.sid !== data.sid) { pc.close(); pc = null; guest.dc = null; }
    if (!pc) {
      guest.sid = data.sid;
      pc = guest.pc = new RTCPeerConnection({ iceServers: [] });
      trackPc(pc, `cast-${ctx.module.type}`, from);
      const sid = data.sid;
      pc.onicecandidate = (e) => { if (e.candidate) signal(from, { sid, ice: e.candidate }); };
      pc.ontrack = (e) => {
        try { e.receiver.jitterBufferTarget = 0; } catch { /* older */ }
        if (video.srcObject !== e.streams[0]) video.srcObject = e.streams[0];
        video.volume = mixVol;
        video.muted = mixMute;
        video.play().catch(() => { video.muted = true; video.play().catch(() => {}); soundBtn.hidden = mixMute; });
      };
      pc.ondatachannel = (e) => { if (guest?.pc === pc) guest.dc = e.channel; };
    }
    try {
      if (data.sdp) {
        await pc.setRemoteDescription(data.sdp);
        if (data.sdp.type === 'offer') {
          const ans = await pc.createAnswer();
          await pc.setLocalDescription({ type: 'answer', sdp: hifi(ans.sdp) });
          signal(from, { sid: data.sid, sdp: pc.localDescription });
        }
      } else if (data.ice) await pc.addIceCandidate(data.ice).catch(() => {});
    } catch (e) { console.warn('gamecast signal', e); }
  }
  video.addEventListener('playing', () => { waitEl.hidden = true; });

  // Driving: my mouse and keys on the picture go to the host's game, while I hold the controls.
  const driving = () => !!guest && S.control === me;
  const sendInput = (m) => { if (driving() && guest.dc?.readyState === 'open') guest.dc.send(JSON.stringify(m)); };
  const mods = (e) => (e.shiftKey ? 1 : 0) + (e.ctrlKey ? 2 : 0) + (e.altKey ? 4 : 0);
  /** Where on the game's picture the pointer is, 0 to 1 (the video is letterboxed to fit). */
  function at(e) {
    const r = video.getBoundingClientRect();
    const vw = video.videoWidth || 4, vh = video.videoHeight || 3;
    const k = Math.min(r.width / vw, r.height / vh);
    const w = vw * k, hh = vh * k;
    const x = (e.clientX - r.left - (r.width - w) / 2) / w;
    const y = (e.clientY - r.top - (r.height - hh) / 2) / hh;
    return [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))];
  }
  let moveQueued = null;
  video.addEventListener('mousemove', (e) => {
    if (!driving()) return;
    const first = !moveQueued;
    moveQueued = [0, 0, ...at(e), mods(e)];
    if (first) requestAnimationFrame(() => { if (moveQueued) sendInput({ m: moveQueued }); moveQueued = null; });
  });
  video.addEventListener('mousedown', (e) => { if (!driving()) return; e.preventDefault(); video.focus(); sendInput({ m: [1, e.button, ...at(e), mods(e)] }); });
  video.addEventListener('mouseup', (e) => { if (!driving()) return; sendInput({ m: [2, e.button, ...at(e), mods(e)] }); });
  video.addEventListener('contextmenu', (e) => { if (driving()) e.preventDefault(); });
  const KEEP = new Set(['Tab', 'Backspace', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F10', 'Slash', 'Quote']);
  const onKey = (type) => (e) => {
    if (!driving()) return;
    if (KEEP.has(e.code) || e.key.length === 1) e.preventDefault();
    if (type === 0 && e.repeat && !['Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) return;
    sendInput({ k: [type, e.keyCode, e.key, mods(e), e.code] });
  };
  video.addEventListener('keydown', onKey(0));
  video.addEventListener('keyup', onKey(1));

  // ---------------- the bar ----------------
  const fresh = (el, ...kids) => { el.replaceChildren(...kids.flat().filter(Boolean)); return el; };
  const face = (uid, size = 20) => { const a = avatar(ctx.user(uid), size); a.title = name(uid); return a; };
  function renderBar() {
    if (destroyed) return;
    const here = (state.modulePresence.get(id) ?? []).filter((u) => u !== me);
    if (amHost()) {
      const watching = [...peers.values()].filter((p) => p.pc.connectionState === 'connected').length;
      const pick = h('select', { class: 'gc-select', title: 'Who drives your game with their mouse and keyboard (you always can too)', onchange: (e) => send({ t: 'give', to: e.target.value ? Number(e.target.value) : null }).catch(fail) },
        h('option', { value: '' }, 'Just me'),
        ...here.map((u) => h('option', { value: u, selected: S.control === u }, name(u))));
      fresh(bar,
        h('span', { class: 'gc-live' }, '● LIVE'),
        h('span', null, `Streaming ${S.host.title || label} to ${watching} ${watching === 1 ? 'friend' : 'friends'}`),
        h('span', { class: 'gc-sep' }),
        h('label', { class: 'gc-ctl' }, 'Controls:', pick),
        ...S.asks.map((u) => h('button', { class: 'btn btn-primary gc-askbtn', onclick: () => send({ t: 'give', to: u }).catch(fail) }, face(u, 18), `Give ${name(u)} the controls`)),
        h('button', { class: 'btn gc-right', title: 'Stop streaming (your game keeps running)', onclick: () => { ownMode = true; send({ t: 'unhost' }).catch(fail); } }, 'Stop streaming'));
    } else if (S.host && !ownMode && !dock.playing) {
      const hostId = S.host.userId;
      const mine = S.control === me;
      const asked = S.asks.includes(me);
      fresh(bar,
        face(hostId),
        h('span', null, `Watching ${name(hostId)} play ${S.host.title || label}`),
        S.control && !mine ? h('span', { class: 'gc-dim' }, `· ${name(S.control)} has the controls`) : null,
        h('span', { class: 'gc-sep' }),
        mine ? h('span', { class: 'gc-drive' }, 'You have the controls: click the picture and play') : null,
        mine ? h('button', { class: 'btn', onclick: () => send({ t: 'drop' }).catch(fail) }, 'Let go')
          : asked ? h('button', { class: 'btn', onclick: () => send({ t: 'askCancel' }).catch(fail) }, 'Asked for the controls… (cancel)')
            : h('button', { class: 'btn btn-primary', onclick: () => send({ t: 'ask' }).catch(fail) }, 'Ask for the controls'),
        h('button', { class: 'btn gc-right', title: `Play your own ${label} game instead`, onclick: () => { ownMode = true; render(); } }, 'Play my own'));
    } else if (S.host && !amHost()) {
      fresh(bar,
        face(S.host.userId),
        h('span', null, `${name(S.host.userId)} is streaming ${S.host.title || label}`),
        h('span', { class: 'gc-sep' }),
        !dock.playing ? h('button', { class: 'btn btn-primary gc-right', onclick: () => { ownMode = false; render(); } }, 'Watch') : h('span', { class: 'gc-dim gc-right' }, 'You\'re playing your own game'));
    } else {
      fresh(bar, h('span', { class: 'gc-dim' }, here.length ? `Start a game and it streams to everyone here (${here.length} ${here.length === 1 ? 'friend' : 'friends'}); they can ask for the controls.` : 'Start a game and it streams to anyone who joins; they can ask for the controls.'));
    }
    video.classList.toggle('driving', driving());
  }

  // ---------------- putting it together ----------------
  function render() {
    if (destroyed) return;
    const watch = !!S.host && !amHost() && !ownMode && !dock.playing;
    if (watch) startWatching(); else stopWatching();
    watchView.hidden = !watch;
    showDock(!watch);
    if (amHost() && dock.playing) startHosting(); else stopHosting();
    renderBar();
  }

  /** The game frame says whether a game is running: start or stop streaming it. */
  let hostAsked = false;
  function onPlaying() {
    if (destroyed) return;
    const title = frameCast()?.title?.() || label;
    if (dock.playing && !S.host && !hostAsked) {
      hostAsked = true;
      // a moment for the game's picture to appear
      setTimeout(() => send({ t: 'host', title }).catch(() => {}).finally(() => { hostAsked = false; }), 1500);
    } else if (!dock.playing && amHost()) send({ t: 'unhost' }).catch(() => {});
    render();
  }

  ctx.onOp((op) => {
    if (op?.t !== 'state') return;
    const wasHost = amHost();
    const hostBefore = S.host?.userId;
    S = op;
    if (S.host?.userId !== hostBefore) { stopWatching(); if (!S.host) ownMode = false; }
    if (wasHost && !amHost()) stopHosting();
    render();
  });
  const onSignal = ({ id: mid, from, data }) => {
    if (mid !== id || !data) return;
    if (amHost()) {
      if (data.hello) { if ((state.modulePresence.get(id) ?? []).includes(from)) hostPeer(from); return; }
      const peer = peers.get(from);
      if (!peer || data.sid !== peer.sid) return;
      (data.sdp ? peer.pc.setRemoteDescription(data.sdp) : data.ice ? peer.pc.addIceCandidate(data.ice) : Promise.resolve()).catch((e) => console.warn('gamecast signal', e));
    } else onGuestSignal(from, data);
  };
  const onPresence = ({ id: mid }) => { if (mid === id) renderBar(); };
  state.socket.on('mod:signal', onSignal);
  state.socket.on('mod:presence', onPresence);
  render();
  // Already playing when the activity opened (came back to it): stream again.
  if (dock.playing) onPlaying();

  return {
    onPlaying,
    destroy() {
      destroyed = true;
      stopHosting();
      stopWatching();
      mix.remove();
      state.socket.off('mod:signal', onSignal);
      state.socket.off('mod:presence', onPresence);
      if (amHost()) send({ t: 'unhost' }).catch(() => {});
    },
  };
}
