import { h, toast, avatar } from '../util.js';
import { icon } from '../icons.js';
import { state } from '../state.js';
import { hifi } from '../audioHub.js';

/**
 * Arcade: SNES games played together.
 *
 * The host runs the emulator (EmulatorJS + snes9x, in /emu/host.html) and streams its picture
 * and sound to everyone in the activity over WebRTC, like a screen share. Players 2-4 take a
 * seat; their keyboard or gamepad presses go to the host over a data channel and are fed into
 * the emulator as that controller. Nobody else needs the game file.
 *
 * Mods: an .ips or .bps patch (ROM hack) is applied to the ROM before it boots.
 */

// SNES buttons in RetroArch's joypad order (what the emulator's simulateInput takes).
const B = { B: 0, Y: 1, SELECT: 2, START: 3, UP: 4, DOWN: 5, LEFT: 6, RIGHT: 7, A: 8, X: 9, L: 10, R: 11 };
// Same keys as the emulator's own defaults, so the host and guests play with the same layout.
const KEYS = {
  KeyX: B.B, KeyS: B.Y, KeyV: B.SELECT, Enter: B.START, ArrowUp: B.UP, ArrowDown: B.DOWN,
  ArrowLeft: B.LEFT, ArrowRight: B.RIGHT, KeyZ: B.A, KeyA: B.X, KeyQ: B.L, KeyE: B.R,
};
// Standard gamepad layout -> SNES (Xbox A = SNES B, the bottom face button, like the real pad).
const PAD = { 0: B.B, 1: B.A, 2: B.Y, 3: B.X, 4: B.L, 5: B.R, 6: B.L, 7: B.R, 8: B.SELECT, 9: B.START, 12: B.UP, 13: B.DOWN, 14: B.LEFT, 15: B.RIGHT };
const LEGEND = 'Arrows move · X = B · Z = A · S = Y · A = X · Q / E = L / R · Enter = Start · V = Select · or plug in a gamepad';

// ---------- mods: IPS / BPS patches ----------

const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf, start = 0, end = buf.length) { let c = 0xffffffff; for (let i = start; i < end; i++) c = crcTable[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

function applyIps(rom, patch) {
  const td = new TextDecoder();
  if (td.decode(patch.subarray(0, 5)) !== 'PATCH') throw new Error('Not an IPS patch');
  let out = new Uint8Array(rom);
  const grow = (n) => { if (n > out.length) { const o = new Uint8Array(n); o.set(out); out = o; } };
  let p = 5;
  while (p + 3 <= patch.length) {
    if (patch[p] === 0x45 && patch[p + 1] === 0x4f && patch[p + 2] === 0x46) { // EOF
      if (p + 6 <= patch.length) { const trunc = (patch[p + 3] << 16) | (patch[p + 4] << 8) | patch[p + 5]; out = out.slice(0, trunc); }
      return out;
    }
    const off = (patch[p] << 16) | (patch[p + 1] << 8) | patch[p + 2];
    const size = (patch[p + 3] << 8) | patch[p + 4];
    p += 5;
    if (size) { grow(off + size); out.set(patch.subarray(p, p + size), off); p += size; } else {
      const run = (patch[p] << 8) | patch[p + 1];
      grow(off + run); out.fill(patch[p + 2], off, off + run); p += 3;
    }
  }
  throw new Error('The IPS patch is cut short');
}

function applyBps(rom, patch) {
  if (new TextDecoder().decode(patch.subarray(0, 4)) !== 'BPS1') throw new Error('Not a BPS patch');
  let p = 4;
  const num = () => { let d = 0, s = 1; for (;;) { const x = patch[p++]; d += (x & 0x7f) * s; if (x & 0x80) break; s *= 128; d += s; } return d; };
  const srcSize = num(), dstSize = num(), metaSize = num();
  p += metaSize;
  const wantSrc = new DataView(patch.buffer, patch.byteOffset + patch.length - 12, 4).getUint32(0, true);
  if (rom.length !== srcSize || crc32(rom) !== wantSrc) throw new Error('This mod was made for a different version of the game');
  const out = new Uint8Array(dstSize);
  let o = 0, srcRel = 0, dstRel = 0;
  const end = patch.length - 12;
  while (p < end) {
    const d = num(), cmd = d & 3, len = (d >> 2) + 1;
    if (cmd === 0) { out.set(rom.subarray(o, o + len), o); o += len; } else if (cmd === 1) { out.set(patch.subarray(p, p + len), o); p += len; o += len; } else {
      const v = num(), delta = (v & 1 ? -1 : 1) * (v >> 1);
      if (cmd === 2) { srcRel += delta; out.set(rom.subarray(srcRel, srcRel + len), o); srcRel += len; o += len; } else { dstRel += delta; for (let i = 0; i < len; i++) out[o++] = out[dstRel++]; }
    }
  }
  return out;
}

/** Apply a mod. SNES dumps sometimes carry a 512-byte copier header that patches don't expect. */
function applyPatch(rom, patch, patchName) {
  const headered = rom.length % 1024 === 512;
  const tries = headered ? [rom.subarray(512), rom] : [rom];
  let lastErr;
  for (const r of tries) {
    try { return /\.bps$/i.test(patchName) ? applyBps(r, patch) : applyIps(r, patch); } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

// ---------- the activity ----------

export function mount(container, ctx) {
  const me = ctx.me.id;
  let S = ctx.snapshot ?? { host: null, seats: {} };
  let destroyed = false;

  const top = h('div', { class: 'ar-top' });
  const stage = h('div', { class: 'ar-stage' });
  const foot = h('div', { class: 'ar-foot' });
  const root = h('div', { class: 'ar-root', tabIndex: 0 }, top, stage, foot);
  container.appendChild(root);

  const mySeat = () => Number(Object.entries(S.seats).find(([, uid]) => uid === me)?.[0] ?? 0);
  const amHost = () => S.host?.userId === me;
  const name = (uid) => ctx.user(uid)?.displayName ?? 'Someone';

  // ---- host side ----
  let host = null; // { frame, arcade, stream, peers: Map(uid -> { pc, dc, mask }), file }
  // ---- guest side ----
  let guest = null; // { pc, hostId, video, dc, stats }

  const signal = (to, data) => state.socket.emit('mod:signal', { id: ctx.module.id, to, data });

  // ---------- top bar ----------
  function renderTop() {
    top.innerHTML = '';
    if (!S.host) {
      top.append(h('div', { class: 'ar-title' }, icon('gamepad', 22), h('span', null, 'Arcade'), h('span', { class: 'ar-sub' }, 'Nobody is playing. Load a game to host it.')));
      return;
    }
    const seatChip = (n) => {
      const uid = n === 1 ? S.host.userId : S.seats[n];
      const mine = uid === me;
      return h('div', { class: `ar-seat ${uid ? 'taken' : ''} ${mine ? 'mine' : ''}` },
        h('span', { class: 'ar-p' }, `P${n}`),
        uid ? avatar(ctx.user(uid), 22) : null,
        h('span', { class: 'ar-seat-name' }, uid ? name(uid) : 'Open'),
        n > 1 && !uid && !amHost() ? h('button', { class: 'ar-btn small', onclick: () => ctx.send({ t: 'sit', seat: n }).catch(fail) }, 'Sit') : null,
        n > 1 && mine ? h('button', { class: 'ar-btn small ghost', onclick: () => ctx.send({ t: 'stand' }).catch(fail) }, 'Stand') : null);
    };
    top.append(...[
      h('div', { class: 'ar-title' }, icon('gamepad', 22), h('span', null, S.host.title), h('span', { class: 'ar-sub' }, amHost() ? 'You are hosting' : `Hosted by ${name(S.host.userId)}`)),
      h('div', { class: 'ar-seats' }, [1, 2, 3, 4].map(seatChip)),
      amHost() ? h('div', { class: 'ar-host-actions' },
        h('button', { class: 'ar-btn ghost', title: 'Restart the game', onclick: () => host?.arcade?.reset() }, 'Reset'),
        h('button', { class: 'ar-btn danger', onclick: stopHosting }, 'Stop')) : null].filter(Boolean));
  }

  function renderFoot(extra = '') {
    foot.innerHTML = '';
    const seat = amHost() ? 1 : mySeat();
    foot.append(
      h('span', { class: 'ar-legend' }, seat ? `You are P${seat}. ${amHost() ? 'Click the game, then: ' : ''}${LEGEND}` : S.host ? 'Watching. Take an open seat above to play.' : 'SNES games: .sfc / .smc (or zipped). Mods: .ips / .bps patches.'),
      h('span', { class: 'ar-stats' }, extra));
  }

  // ---------- load a game ----------
  function renderPicker() {
    stage.innerHTML = '';
    let rom = null, patch = null; // { name, bytes } or File-ish
    const romLabel = h('span', { class: 'ar-file-name' }, 'No game chosen');
    const patchLabel = h('span', { class: 'ar-file-name' }, 'None');
    const romInput = h('input', { type: 'file', accept: '.sfc,.smc,.swc,.fig,.zip', hidden: true });
    const patchInput = h('input', { type: 'file', accept: '.ips,.bps', hidden: true });
    const title = h('input', { class: 'input', placeholder: 'Game name', maxLength: 80 });
    const pickFile = async (f) => ({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
    romInput.onchange = async () => { const f = romInput.files[0]; if (!f) return; rom = await pickFile(f); romLabel.textContent = f.name; title.value ||= tidy(f.name); };
    patchInput.onchange = async () => { const f = patchInput.files[0]; if (!f) return; patch = await pickFile(f); patchLabel.textContent = f.name; };

    const shared = h('div', { class: 'ar-shared' }, h('div', { class: 'ar-muted' }, 'Looking in Shared Files…'));
    fetch('/api/shared/games').then((r) => r.json()).then(({ results }) => {
      shared.innerHTML = '';
      if (!results?.length) { shared.append(h('div', { class: 'ar-muted' }, 'No games in Shared Files yet. Put .sfc/.smc files (and .ips/.bps mods) in there and they show up here for everyone.')); return; }
      for (const f of results) {
        const isPatch = /\.(ips|bps)$/i.test(f.name);
        shared.append(h('button', {
          class: 'ar-shared-item', title: f.path,
          onclick: async () => {
            try {
              const res = await fetch(`/shared/dl/${f.path.split('/').map(encodeURIComponent).join('/')}`);
              if (!res.ok) throw new Error(`Couldn't download ${f.name}`);
              const file = { name: f.name, bytes: new Uint8Array(await res.arrayBuffer()) };
              if (isPatch) { patch = file; patchLabel.textContent = f.name; } else { rom = file; romLabel.textContent = f.name; title.value ||= tidy(f.name); }
            } catch (e) { fail(e); }
          },
        }, icon(isPatch ? 'wbPen' : 'gamepad', 16), h('span', null, f.path), isPatch ? h('span', { class: 'ar-tag' }, 'mod') : null));
      }
    }).catch(() => { shared.innerHTML = ''; });

    const go = h('button', { class: 'btn btn-primary', onclick: async () => {
      if (!rom) { toast('Choose a game first.', 'error'); return; }
      go.disabled = true;
      try {
        let bytes = rom.bytes;
        if (patch) {
          if (/\.zip$/i.test(rom.name)) throw new Error('Unzip the game to apply a mod to it');
          bytes = applyPatch(bytes, patch.bytes, patch.name);
        }
        await startHosting({ name: rom.name, bytes }, title.value.trim() || tidy(rom.name) + (patch ? ` (${tidy(patch.name)})` : ''));
      } catch (e) { fail(e); go.disabled = false; }
    } }, 'Host game');

    stage.append(h('div', { class: 'ar-picker' },
      h('h2', null, 'Load a SNES game'),
      h('p', { class: 'ar-muted' }, 'You host: the game runs on your computer and streams to everyone here. Friends take a seat to play as P2–P4. Use your own game dumps.'),
      h('div', { class: 'ar-row' }, h('button', { class: 'btn', onclick: () => romInput.click() }, 'Choose game…'), romLabel, romInput),
      h('div', { class: 'ar-row' }, h('button', { class: 'btn', onclick: () => patchInput.click() }, 'Add a mod…'), patchLabel, patchInput,
        h('button', { class: 'ar-btn small ghost', onclick: () => { patch = null; patchLabel.textContent = 'None'; } }, 'Clear')),
      h('div', { class: 'ar-row' }, title, go),
      h('h3', null, 'From Shared Files'),
      shared));
  }

  // ---------- hosting ----------
  let starting = false;
  async function startHosting(file, title) {
    starting = true;
    try { await ctx.send({ t: 'host', title }); } catch (e) { starting = false; throw e; }
    stage.innerHTML = '';
    const frame = h('iframe', { class: 'ar-frame', src: '/emu/host.html', allow: 'autoplay; gamepad; fullscreen' });
    stage.append(frame);
    host = { frame, arcade: null, stream: new MediaStream(), peers: new Map(), held: new Map() };
    starting = false;
    await new Promise((res) => frame.addEventListener('load', res, { once: true }));
    const win = frame.contentWindow;
    const arcade = await win.boot({ rom: file.bytes, name: file.name });
    if (destroyed || !host) return;
    host.arcade = arcade;
    const v = arcade.canvas.captureStream(60).getVideoTracks()[0];
    v.contentHint = 'motion';
    host.stream.addTrack(v);
    addAudio();
    frame.focus();
    connectPeers();
    renderFoot();
  }
  // The game's sound appears once the emulator starts playing it.
  function addAudio() {
    const a = host?.arcade?.audio()?.getAudioTracks()[0];
    if (!a || host.stream.getAudioTracks().length) return;
    host.stream.addTrack(a);
    for (const peer of host.peers.values()) peer.pc.addTrack(a, host.stream);
  }
  const onFrameMsg = (e) => { if (e.data?.arcade === 'audio' && host?.arcade) addAudio(); };
  window.addEventListener('message', onFrameMsg);

  function connectPeers() {
    if (!host?.arcade) return;
    const here = new Set(state.modulePresence.get(ctx.module.id) ?? []);
    for (const uid of here) if (uid !== me && !host.peers.has(uid)) hostPeer(uid);
    for (const [uid, peer] of host.peers) if (!here.has(uid)) { peer.pc.close(); host.peers.delete(uid); releaseAll(uid); }
  }

  function hostPeer(uid) {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const dc = pc.createDataChannel('input', { ordered: false, maxRetransmits: 0 });
    const sid = Math.random().toString(36).slice(2);
    const peer = { pc, dc, mask: 0, sid };
    host.peers.set(uid, peer);
    for (const t of host.stream.getTracks()) {
      const sender = pc.addTrack(t, host.stream);
      if (t.kind === 'video') {
        const p = sender.getParameters();
        p.degradationPreference = 'maintain-framerate';
        p.encodings = [{ ...(p.encodings?.[0] ?? {}), maxBitrate: 8_000_000, maxFramerate: 60 }];
        sender.setParameters(p).catch(() => {});
      }
    }
    pc.onicecandidate = (e) => { if (e.candidate) signal(uid, { sid, ice: e.candidate }); };
    pc.onnegotiationneeded = async () => {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription({ type: 'offer', sdp: hifi(offer.sdp) });
        signal(uid, { sid, sdp: pc.localDescription });
      } catch (e) { console.warn('arcade offer', e); }
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { pc.close(); host?.peers.delete(uid); releaseAll(uid); setTimeout(connectPeers, 1000); } };
    dc.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (typeof m.b === 'number') applyMask(uid, m.b >>> 0);
      if (m.ping) dc.readyState === 'open' && dc.send(JSON.stringify({ pong: m.ping }));
    };
  }

  /** Feed a guest's buttons into their controller. */
  function applyMask(uid, mask) {
    const seat = Number(Object.entries(S.seats).find(([, u]) => u === uid)?.[0] ?? 0);
    const prev = host.held.get(uid);
    if (prev && prev.seat !== seat) releaseAll(uid);
    if (!seat || !host.arcade) return;
    const old = host.held.get(uid)?.mask ?? 0;
    if (old === mask) return;
    for (let i = 0; i < 12; i++) {
      const bit = 1 << i;
      if ((old ^ mask) & bit) host.arcade.input(seat - 1, i, mask & bit ? 1 : 0);
    }
    host.held.set(uid, { seat, mask });
  }
  function releaseAll(uid) {
    const held = host?.held.get(uid);
    if (!held || !host.arcade) return;
    for (let i = 0; i < 12; i++) if (held.mask & (1 << i)) host.arcade.input(held.seat - 1, i, 0);
    host.held.delete(uid);
  }

  function stopHosting() {
    ctx.send({ t: 'unhost' }).catch(fail);
    teardownHost();
  }
  function teardownHost() {
    if (!host) return;
    for (const p of host.peers.values()) p.pc.close();
    host.stream.getTracks().forEach((t) => t.stop());
    host.frame.remove();
    host = null;
  }

  // ---------- watching / playing as a guest ----------
  function renderGuest() {
    if (guest?.hostId === S.host.userId) return;
    teardownGuest();
    stage.innerHTML = '';
    const video = h('video', { class: 'ar-video', autoplay: true, playsInline: true });
    const wait = h('div', { class: 'ar-wait' }, `Connecting to ${name(S.host.userId)}'s game…`);
    const soundBtn = h('button', { class: 'ar-btn ar-sound', hidden: true, onclick: () => { video.muted = false; video.play().catch(() => {}); soundBtn.hidden = true; } }, 'Click for sound');
    stage.append(video, wait, soundBtn);
    guest = { pc: null, hostId: S.host.userId, video, dc: null, rtt: null };
    video.addEventListener('playing', () => { wait.remove(); });
    root.focus();
  }

  async function onGuestSignal(from, data) {
    if (!S.host || from !== S.host.userId || amHost()) return;
    if (!guest || guest.hostId !== from) renderGuest();
    let pc = guest.pc;
    if (pc && guest.sid !== data.sid) { pc.close(); pc = null; guest.dc = null; }
    if (!pc || pc.signalingState === 'closed') {
      guest.sid = data.sid;
      pc = guest.pc = new RTCPeerConnection({ iceServers: [] });
      const gsid = data.sid;
      pc.onicecandidate = (e) => { if (e.candidate) signal(from, { sid: gsid, ice: e.candidate }); };
      pc.ontrack = (e) => {
        try { e.receiver.jitterBufferTarget = 0; } catch { /* older */ }
        try { e.receiver.playoutDelayHint = 0; } catch { /* older */ }
        const v = guest.video;
        if (v.srcObject !== e.streams[0]) v.srcObject = e.streams[0];
        v.play().catch(() => { v.muted = true; v.play().catch(() => {}); stage.querySelector('.ar-sound')?.removeAttribute('hidden'); });
      };
      pc.ondatachannel = (e) => {
        guest.dc = e.channel;
        e.channel.onmessage = (m) => { try { const d = JSON.parse(m.data); if (d.pong) guest.rtt = performance.now() - d.pong; } catch { /* ignore */ } };
      };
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
    } catch (e) { console.warn('arcade signal', e); }
  }
  async function onHostSignal(from, data) {
    const peer = host?.peers.get(from);
    if (!peer || data.sid !== peer.sid) return;
    try {
      if (data.sdp) await peer.pc.setRemoteDescription(data.sdp);
      else if (data.ice) await peer.pc.addIceCandidate(data.ice).catch(() => {});
    } catch (e) { console.warn('arcade signal', e); }
  }
  const onSignal = ({ id, from, data }) => {
    if (id !== ctx.module.id) return;
    if (amHost()) onHostSignal(from, data); else onGuestSignal(from, data);
  };
  state.socket.on('mod:signal', onSignal);

  function teardownGuest() {
    if (!guest) return;
    guest.pc?.close();
    guest = null;
  }

  // ---------- your controller (guests) ----------
  let keyMask = 0, padMask = 0, sentMask = -1, lastSend = 0;
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable;
  const onKey = (e) => {
    if (!mySeat() || typing(e) || !(e.code in KEYS)) return;
    if (!root.isConnected || !root.offsetParent) return;
    e.preventDefault();
    const bit = 1 << KEYS[e.code];
    keyMask = e.type === 'keydown' ? keyMask | bit : keyMask & ~bit;
    sendInput(true);
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  const onBlur = () => { keyMask = 0; sendInput(true); };
  window.addEventListener('blur', onBlur);

  function pollPad() {
    let m = 0;
    for (const gp of navigator.getGamepads?.() ?? []) {
      if (!gp) continue;
      gp.buttons.forEach((b, i) => { if (b.pressed && PAD[i] !== undefined) m |= 1 << PAD[i]; });
      const [x = 0, y = 0] = gp.axes;
      if (x < -0.5) m |= 1 << B.LEFT; if (x > 0.5) m |= 1 << B.RIGHT;
      if (y < -0.5) m |= 1 << B.UP; if (y > 0.5) m |= 1 << B.DOWN;
    }
    padMask = m;
  }
  function sendInput(now = false) {
    const dc = guest?.dc;
    if (!dc || dc.readyState !== 'open') return;
    const mask = mySeat() ? keyMask | padMask : 0;
    const t = performance.now();
    // On every change, and again every 100 ms (the channel may drop a packet: never a stuck button).
    if (mask !== sentMask || now || t - lastSend > 100) {
      dc.send(JSON.stringify({ b: mask }));
      sentMask = mask;
      lastSend = t;
    }
  }
  let raf = 0;
  const loop = () => { pollPad(); sendInput(); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);

  // Stats line: round trip for guests, who's connected for the host.
  const statTimer = setInterval(async () => {
    if (guest?.dc?.readyState === 'open') guest.dc.send(JSON.stringify({ ping: performance.now() }));
    if (guest?.pc) {
      let fps = 0;
      try { (await guest.pc.getStats()).forEach((r) => { if (r.type === 'inbound-rtp' && r.kind === 'video') fps = r.framesPerSecond ?? 0; }); } catch { /* fine */ }
      renderFoot(`${guest.rtt != null ? `${Math.round(guest.rtt)} ms` : '…'} · ${Math.round(fps)} fps`);
    } else if (host?.arcade) {
      const n = [...host.peers.values()].filter((p) => p.pc.connectionState === 'connected').length;
      renderFoot(`streaming to ${n} ${n === 1 ? 'friend' : 'friends'}`);
    }
  }, 1000);

  // ---------- state ----------
  function apply() {
    renderTop();
    if (!S.host) { teardownHost(); teardownGuest(); if (!stage.querySelector('.ar-picker')) renderPicker(); }
    else if (amHost()) { if (!host && !starting) { // we were hosting in another window, or reloaded: the game is gone
      ctx.send({ t: 'unhost' }).catch(() => {});
    } else if (host) { for (const uid of [...host.held.keys()]) if (!Object.values(S.seats).includes(uid)) releaseAll(uid); } }
    else { teardownHost(); renderGuest(); }
    renderFoot();
  }
  ctx.onOp((op) => { if (op.t === 'state') { S = op; apply(); } });
  const offPresence = (() => {
    const fn = () => { if (host) connectPeers(); };
    state.socket.on('mod:presence', fn);
    return () => state.socket.off('mod:presence', fn);
  })();
  // Clicking anywhere in the arcade wakes the host's game audio (browsers want a click first).
  root.addEventListener('pointerdown', () => { host?.arcade?.resumeAudio(); });

  function fail(e) { toast(e?.message ?? String(e), 'error'); }
  apply();

  return {
    destroy() {
      destroyed = true;
      if (amHost()) ctx.send({ t: 'unhost' }).catch(() => {});
      teardownHost();
      teardownGuest();
      cancelAnimationFrame(raf);
      clearInterval(statTimer);
      offPresence();
      state.socket.off('mod:signal', onSignal);
      window.removeEventListener('message', onFrameMsg);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
      root.remove();
    },
  };
}

function tidy(name) {
  return name.replace(/\.[^.]{1,5}$/, '').replace(/[_]+/g, ' ').replace(/\s*[([](?:U|USA|E|Europe|J|Japan|!|[a-z]{1,3}\d?)[)\]]/gi, '').trim();
}
