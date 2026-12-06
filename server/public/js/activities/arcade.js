import { h, toast, avatar } from '../util.js';
import { icon } from '../icons.js';
import { state, call } from '../state.js';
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


// ---------- the host's game: lives on while you look at other things ----------

/** moduleId -> HostSession. A game you host keeps running (paused) when you leave the view. */
const hosting = new Map();

class HostSession {
  constructor(id, me, S) {
    this.id = id;
    this.me = me;
    this.S = S;
    this.arcade = null;
    this.stream = new MediaStream();
    this.peers = new Map(); // uid -> { pc, dc, sid }
    this.held = new Map(); // uid -> { seat, mask }
    this.paused = false;
    this.stage = null;
    this.onChange = () => {};
    // The game's frame sits in a page-level dock laid over the activity's stage: moving an
    // iframe in the page reloads it, so it never moves, it's just shown or hidden.
    this.frame = h('iframe', { class: 'ar-frame', src: '/emu/host.html', allow: 'autoplay; gamepad; fullscreen' });
    this.resumeBtn = h('button', { class: 'btn btn-primary ar-resume-btn', onclick: () => this.resume() }, icon('play', 20), 'Resume');
    this.overlay = h('div', { class: 'ar-paused', hidden: true }, h('div', { class: 'ar-paused-title' }, 'Paused'),
      h('div', { class: 'ar-muted' }, 'The game paused while you were away. Friends see a pause screen.'), this.resumeBtn);
    this.dock = h('div', { class: 'ar-dock' }, this.frame, this.overlay);
    document.body.appendChild(this.dock);

    this.onOp = ({ id, op }) => {
      if (id !== this.id || op?.t !== 'state') return;
      this.S = op;
      if (op.host?.userId !== this.me) { this.end(); return; }
      for (const uid of [...this.held.keys()]) if (!Object.values(op.seats).includes(uid)) this.releaseAll(uid);
    };
    this.onPresence = ({ id }) => { if (id === this.id) this.connectPeers(); };
    this.onSignal = ({ id, from, data }) => {
      if (id !== this.id) return;
      // A friend who isn't getting the picture asks for a fresh connection.
      if (data.hello) {
        const old = this.peers.get(from);
        if (old) { old.pc.close(); this.peers.delete(from); this.releaseAll(from); }
        if ((state.modulePresence.get(this.id) ?? []).includes(from)) this.hostPeer(from);
        return;
      }
      const peer = this.peers.get(from);
      if (!peer || data.sid !== peer.sid) return;
      (data.sdp ? peer.pc.setRemoteDescription(data.sdp) : data.ice ? peer.pc.addIceCandidate(data.ice) : Promise.resolve()).catch((e) => console.warn('arcade signal', e));
    };
    this.onMsg = (e) => { if (e.data?.arcade === 'audio' && this.arcade) this.addAudio(); };
    this.onDisconnect = () => this.end();
    state.socket.on('mod:op', this.onOp);
    state.socket.on('mod:presence', this.onPresence);
    state.socket.on('mod:signal', this.onSignal);
    state.socket.on('disconnect', this.onDisconnect);
    window.addEventListener('message', this.onMsg);
    hosting.set(id, this);
  }

  send(op) { return call('mod:op', { id: this.id, op }); }

  async boot(file) {
    await new Promise((res) => this.frame.addEventListener('load', res, { once: true }));
    const arcade = await this.frame.contentWindow.boot({ rom: file.bytes, name: file.name });
    if (this.ended) return;
    this.arcade = arcade;
    const v = arcade.canvas.captureStream(60).getVideoTracks()[0];
    v.contentHint = 'motion';
    this.stream.addTrack(v);
    this.addAudio();
    this.frame.focus();
    this.connectPeers();
    this.onChange();
  }

  /** Show the game over a stage element (the activity view) and keep it lined up. */
  attach(stage) {
    this.stage = stage;
    this.dock.classList.remove('parked');
    const follow = () => {
      if (this.stage !== stage || this.ended) return;
      const r = stage.getBoundingClientRect();
      Object.assign(this.dock.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      this.raf = requestAnimationFrame(follow);
    };
    cancelAnimationFrame(this.raf);
    follow();
    this.overlay.hidden = !this.paused;
  }
  detach() {
    this.stage = null;
    cancelAnimationFrame(this.raf);
    this.dock.classList.add('parked');
  }

  pause() {
    if (this.paused || !this.arcade) return;
    this.paused = true;
    for (const uid of [...this.held.keys()]) this.releaseAll(uid);
    this.arcade.pause();
    this.overlay.hidden = false;
    this.send({ t: 'pause', on: true }).catch(() => {});
  }
  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.overlay.hidden = true;
    this.arcade?.play();
    this.arcade?.resumeAudio();
    this.frame.focus();
    this.send({ t: 'pause', on: false }).catch(() => {});
  }

  // The game's sound appears once the emulator starts playing it.
  addAudio() {
    const a = this.arcade?.audio()?.getAudioTracks()[0];
    if (!a || this.stream.getAudioTracks().length) return;
    this.stream.addTrack(a);
    for (const peer of this.peers.values()) peer.pc.addTrack(a, this.stream);
  }

  connectPeers() {
    if (!this.arcade || this.ended) return;
    const here = new Set(state.modulePresence.get(this.id) ?? []);
    for (const uid of here) if (uid !== this.me && !this.peers.has(uid)) this.hostPeer(uid);
    for (const [uid, peer] of this.peers) if (!here.has(uid)) { peer.pc.close(); this.peers.delete(uid); this.releaseAll(uid); }
  }

  hostPeer(uid) {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const dc = pc.createDataChannel('input', { ordered: false, maxRetransmits: 0 });
    const sid = Math.random().toString(36).slice(2);
    this.peers.set(uid, { pc, dc, sid });
    const signal = (data) => state.socket.emit('mod:signal', { id: this.id, to: uid, data });
    for (const t of this.stream.getTracks()) {
      const sender = pc.addTrack(t, this.stream);
      if (t.kind === 'video') {
        const p = sender.getParameters();
        p.degradationPreference = 'maintain-framerate';
        p.encodings = [{ ...(p.encodings?.[0] ?? {}), maxBitrate: 8_000_000, maxFramerate: 60 }];
        sender.setParameters(p).catch(() => {});
      }
    }
    pc.onicecandidate = (e) => { if (e.candidate) signal({ sid, ice: e.candidate }); };
    pc.onnegotiationneeded = async () => {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription({ type: 'offer', sdp: hifi(offer.sdp) });
        signal({ sid, sdp: pc.localDescription });
      } catch (e) { console.warn('arcade offer', e); }
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { pc.close(); this.peers.delete(uid); this.releaseAll(uid); setTimeout(() => this.connectPeers(), 1000); } };
    dc.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (typeof m.b === 'number') this.applyMask(uid, m.b >>> 0);
      if (m.ping && dc.readyState === 'open') dc.send(JSON.stringify({ pong: m.ping }));
    };
  }

  /** Feed a guest's buttons into their controller. */
  applyMask(uid, mask) {
    const seat = Number(Object.entries(this.S.seats).find(([, u]) => u === uid)?.[0] ?? 0);
    const prev = this.held.get(uid);
    if (prev && prev.seat !== seat) this.releaseAll(uid);
    if (!seat || !this.arcade || this.paused) return;
    const old = this.held.get(uid)?.mask ?? 0;
    if (old === mask) return;
    for (let i = 0; i < 12; i++) {
      const bit = 1 << i;
      if ((old ^ mask) & bit) this.arcade.input(seat - 1, i, mask & bit ? 1 : 0);
    }
    this.held.set(uid, { seat, mask });
  }
  releaseAll(uid) {
    const held = this.held.get(uid);
    if (!held || !this.arcade) return;
    for (let i = 0; i < 12; i++) if (held.mask & (1 << i)) this.arcade.input(held.seat - 1, i, 0);
    this.held.delete(uid);
  }

  connectedCount() { return [...this.peers.values()].filter((p) => p.pc.connectionState === 'connected').length; }

  /** Stop the game for good (Stop, the server ending it, or a lost connection). */
  end() {
    if (this.ended) return;
    this.ended = true;
    hosting.delete(this.id);
    cancelAnimationFrame(this.raf);
    for (const p of this.peers.values()) p.pc.close();
    this.stream.getTracks().forEach((t) => t.stop());
    this.dock.remove();
    state.socket.off('mod:op', this.onOp);
    state.socket.off('mod:presence', this.onPresence);
    state.socket.off('mod:signal', this.onSignal);
    state.socket.off('disconnect', this.onDisconnect);
    window.removeEventListener('message', this.onMsg);
    this.onChange();
  }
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
      h('div', { class: 'ar-title' }, icon('gamepad', 22), h('span', null, S.host.title), h('span', { class: 'ar-sub' }, `${amHost() ? 'You are hosting' : `Hosted by ${name(S.host.userId)}`}${S.host.paused ? ' · paused' : ''}`)),
      h('div', { class: 'ar-seats' }, [1, 2, 3, 4].map(seatChip)),
      amHost() ? h('div', { class: 'ar-host-actions' },
        h('button', { class: 'ar-btn ghost', title: 'Restart the game', onclick: () => sess()?.arcade?.reset() }, 'Reset'),
        h('button', { class: 'ar-btn danger', onclick: stopHosting }, 'Stop')) : null].filter(Boolean));
  }

  function renderFoot(extra = '') {
    foot.innerHTML = '';
    const seat = amHost() ? 1 : mySeat();
    foot.append(
      h('span', { class: 'ar-legend' }, seat ? `You are P${seat}. ${amHost() ? 'Click the game, then: ' : ''}${LEGEND}` : S.host ? 'Watching. Take an open seat above to play.' : 'SNES games: .sfc / .smc (or zipped). Mods: .ips / .bps patches.'),
      h('span', { class: 'ar-stats' }, extra));
  }

  // ---------- the library + loading a game ----------
  const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
  const ROM_RE = /\.(sfc|smc|swc|fig|zip)$/i;

  /** A Shared Files game, from this machine's cache when it's been fetched before. */
  async function fetchShared(f) {
    const key = `/arcade-cache/${enc(f.path)}?v=${f.size}-${f.mtime}`;
    let cache = null;
    try { cache = await caches.open('campfire-arcade'); } catch { /* no Cache API */ }
    let res = await cache?.match(key);
    if (!res) {
      res = await fetch(`/shared/dl/${enc(f.path)}`);
      if (!res.ok) throw new Error(`Couldn't download ${f.name}`);
      if (cache) {
        // Drop older copies of the same file, then keep this one.
        for (const k of await cache.keys()) if (new URL(k.url).pathname === `/arcade-cache/${enc(f.path)}`) await cache.delete(k);
        await cache.put(key, res.clone());
      }
    }
    return { name: f.name, bytes: new Uint8Array(await res.arrayBuffer()) };
  }

  /** Upload a game from your computer into Shared Files › Games (unless it's already there). */
  async function addToLibrary(file, library) {
    const same = library.find((f) => f.name === file.name && f.size === file.bytes.length);
    if (same) return same.path;
    const fd = new FormData();
    fd.append('relpath', `Games/${file.name}`);
    fd.append('file', new Blob([file.bytes]), file.name);
    const res = await fetch('/api/shared/upload?path=', { method: 'POST', body: fd });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.uploaded?.length) throw new Error(out.error || 'Saving to the library failed');
    return out.uploaded[0];
  }

  const ago = (t) => {
    const s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return 'just now';
    const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
    const hr = Math.round(m / 60); if (hr < 24) return `${hr} h ago`;
    const d = Math.round(hr / 24); return d < 30 ? `${d} d ago` : new Date(t).toLocaleDateString();
  };
  const hue = (str) => { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x % 360; };

  let pickerMod = null; // { name, bytes } applied to the next game launched
  async function launch(file, romPath) {
    let bytes = file.bytes;
    let title = tidy(file.name);
    if (pickerMod) {
      if (/\.zip$/i.test(file.name)) throw new Error('Unzip the game to apply a mod to it');
      bytes = applyPatch(bytes, pickerMod.bytes, pickerMod.name);
      title += ` (${tidy(pickerMod.name)})`;
    }
    await startHosting({ name: file.name, bytes }, title, romPath);
  }

  function renderPicker() {
    stage.innerHTML = '';
    const grid = h('div', { class: 'ar-tiles' }, h('div', { class: 'ar-muted' }, 'Loading the library…'));
    const mods = h('div', { class: 'ar-mods' });
    const modLabel = h('span', { class: 'ar-file-name' });
    const drawModLabel = () => { modLabel.textContent = pickerMod ? `Mod: ${pickerMod.name}` : ''; };
    let library = [];
    let busy = false;
    const guard = async (fn) => {
      if (busy) return;
      busy = true;
      stage.classList.add('ar-busy');
      try { await fn(); } catch (e) { fail(e); } finally { busy = false; stage.classList.remove('ar-busy'); }
    };

    const romInput = h('input', { type: 'file', accept: '.sfc,.smc,.swc,.fig,.zip', hidden: true });
    const patchInput = h('input', { type: 'file', accept: '.ips,.bps', hidden: true });
    const save = h('input', { type: 'checkbox', checked: true });
    romInput.onchange = () => guard(async () => {
      const f = romInput.files[0];
      romInput.value = '';
      if (!f) return;
      const file = { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) };
      let romPath = null;
      if (save.checked) {
        try { romPath = await addToLibrary(file, library); } catch (e) { toast(`Not saved to the library: ${e.message}`, 'error'); }
      }
      await launch(file, romPath);
    });
    patchInput.onchange = () => guard(async () => {
      const f = patchInput.files[0];
      patchInput.value = '';
      if (!f) return;
      pickerMod = { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) };
      drawModLabel(); drawMods();
    });

    const drawMods = () => {
      mods.innerHTML = '';
      const list = library.filter((f) => /\.(ips|bps)$/i.test(f.name));
      mods.append(h('button', { class: `ar-chip ${pickerMod ? '' : 'on'}`, onclick: () => { pickerMod = null; drawModLabel(); drawMods(); } }, 'No mod'));
      for (const f of list) {
        mods.append(h('button', { class: `ar-chip ${pickerMod?.name === f.name ? 'on' : ''}`, title: f.path, onclick: () => guard(async () => { pickerMod = await fetchShared(f); drawModLabel(); drawMods(); }) }, tidy(f.name)));
      }
      mods.append(h('button', { class: 'ar-chip add', onclick: () => patchInput.click() }, '+ Mod from your computer'));
    };

    const drawTiles = () => {
      grid.innerHTML = '';
      const plays = S.plays ?? {};
      const roms = library.filter((f) => ROM_RE.test(f.name))
        .sort((a, b) => (plays[b.path]?.at ?? 0) - (plays[a.path]?.at ?? 0) || b.mtime - a.mtime);
      if (!roms.length) {
        grid.append(h('div', { class: 'ar-empty' }, h('div', { class: 'ar-empty-title' }, 'No games in the library yet'),
          h('div', { class: 'ar-muted' }, 'Host one from your computer below and it appears here for everyone.')));
        return;
      }
      for (const f of roms) {
        const title = tidy(f.name);
        const p = plays[f.path];
        const sub = p ? `${name(p.by)} played ${ago(p.at)}` : f.addedBy ? `Added by ${name(f.addedBy)}` : 'In Shared Files';
        const hh = hue(title);
        grid.append(h('button', {
          class: 'ar-tile', title: `${f.path}\nClick to host`,
          onclick: () => guard(async () => launch(await fetchShared(f), f.path)),
        },
        h('div', { class: 'ar-cover', style: { background: `linear-gradient(135deg, hsl(${hh} 55% 32%), hsl(${(hh + 40) % 360} 60% 16%))` } },
          h('span', { class: 'ar-cover-sys' }, 'SNES'),
          h('span', { class: 'ar-cover-title' }, title),
          h('span', { class: 'ar-play' }, icon('play', 28))),
        h('div', { class: 'ar-tile-name' }, title),
        h('div', { class: 'ar-tile-sub' }, sub)));
      }
    };

    const load = () => fetch('/api/shared/games').then((r) => r.json()).then(({ results }) => {
      library = results ?? [];
      drawTiles();
      drawMods();
    }).catch(() => { grid.innerHTML = ''; grid.append(h('div', { class: 'ar-muted' }, 'Couldn\'t load the library.')); });
    renderPicker.refresh = drawTiles;
    load();
    drawModLabel();

    stage.append(h('div', { class: 'ar-picker' },
      h('div', { class: 'ar-lib-head' }, h('h2', null, 'Arcade'), h('span', { class: 'ar-muted' }, 'Click a game to host it. It runs on your computer and streams to everyone here; friends sit as P2–P4.')),
      grid,
      h('h3', null, 'Mods (ROM hacks)'),
      mods,
      h('h3', null, 'Host from your computer'),
      h('div', { class: 'ar-row' },
        h('button', { class: 'btn btn-primary', onclick: () => romInput.click() }, 'Choose game…'),
        h('label', { class: 'ar-check' }, save, 'Add it to the library (Shared Files › Games)'),
        romInput, patchInput),
      h('div', { class: 'ar-row' }, modLabel),
      h('p', { class: 'ar-muted small' }, 'SNES games: .sfc / .smc (or zipped). Mods: .ips / .bps patches. Use your own game dumps.')));
  }

  // ---------- hosting ----------
  let starting = false;
  const sess = () => hosting.get(ctx.module.id) ?? null;
  async function startHosting(file, title, rom = null) {
    starting = true;
    try { await ctx.send({ t: 'host', title, rom }); } catch (e) { starting = false; throw e; }
    stage.innerHTML = '';
    const s = new HostSession(ctx.module.id, me, S);
    starting = false;
    s.onChange = () => renderFoot();
    s.attach(stage);
    await s.boot(file);
  }
  function stopHosting() {
    ctx.send({ t: 'unhost' }).catch(fail);
    sess()?.end();
  }

  // ---------- watching / playing as a guest ----------
  function renderGuest() {
    if (guest?.hostId === S.host.userId) return;
    teardownGuest();
    stage.innerHTML = '';
    const video = h('video', { class: 'ar-video', autoplay: true, playsInline: true });
    const wait = h('div', { class: 'ar-wait' }, `Connecting to ${name(S.host.userId)}'s game…`);
    const soundBtn = h('button', { class: 'ar-btn ar-sound', hidden: true, onclick: () => { video.muted = false; video.play().catch(() => {}); soundBtn.hidden = true; } }, 'Click for sound');
    const pausedEl = h('div', { class: 'ar-guest-paused', hidden: true }, h('div', { class: 'ar-paused-title' }, 'Paused'), h('div', { class: 'ar-muted' }, `${name(S.host.userId)} stepped away. The game carries on when they're back.`));
    stage.append(video, wait, soundBtn, pausedEl);
    guest = { pc: null, hostId: S.host.userId, video, dc: null, rtt: null, pausedEl };
    // No picture after a few seconds (a lost offer, a hiccup)? Ask the host to connect again.
    const g = guest;
    let asks = 0;
    g.retry = setInterval(() => {
      if (guest !== g) { clearInterval(g.retry); return; }
      const ok = g.pc && ['connected', 'connecting', 'new'].includes(g.pc.connectionState) && g.video.videoWidth > 0;
      if (!ok && asks++ < 20) signal(g.hostId, { hello: true });
      if (ok) asks = 0;
    }, 5000);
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
  const onSignal = ({ id, from, data }) => {
    if (id !== ctx.module.id) return;
    if (!amHost()) onGuestSignal(from, data); // the host's own game session handles its side
  };
  state.socket.on('mod:signal', onSignal);

  function teardownGuest() {
    if (!guest) return;
    clearInterval(guest.retry);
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
    } else if (sess()?.arcade) {
      const n = sess().connectedCount();
      renderFoot(`streaming to ${n} ${n === 1 ? 'friend' : 'friends'}`);
    }
  }, 1000);

  // ---------- state ----------
  function apply() {
    renderTop();
    if (!S.host) { sess()?.end(); teardownGuest(); if (!stage.querySelector('.ar-picker')) renderPicker(); else renderPicker.refresh?.(); }
    else if (amHost()) {
      const s = sess();
      if (!s && !starting) ctx.send({ t: 'unhost' }).catch(() => {}); // reloaded: that game is gone
      else if (s && s.stage !== stage) { stage.innerHTML = ''; s.onChange = () => renderFoot(); s.attach(stage); }
    } else { renderGuest(); if (guest) guest.pausedEl.hidden = !S.host.paused; }
    renderFoot();
  }
  ctx.onOp((op) => { if (op.t === 'state') { S = op; apply(); } });
  // Clicking anywhere in the arcade wakes the host's game audio (browsers want a click first).
  root.addEventListener('pointerdown', () => { sess()?.arcade?.resumeAudio(); });

  function fail(e) { toast(e?.message ?? String(e), 'error'); }
  apply();

  return {
    destroy() {
      destroyed = true;
      // Hosting: don't end the game, pause it and keep our place in the activity.
      const s = sess();
      let keepJoined = false;
      if (s && !s.ended) { s.pause(); s.detach(); s.onChange = () => {}; keepJoined = true; } else if (amHost()) ctx.send({ t: 'unhost' }).catch(() => {});
      teardownGuest();
      cancelAnimationFrame(raf);
      clearInterval(statTimer);
      state.socket.off('mod:signal', onSignal);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
      root.remove();
      return { keepJoined };
    },
  };
}

function tidy(name) {
  return name.replace(/\.[^.]{1,5}$/, '').replace(/[_]+/g, ' ').replace(/\s*[([](?:U|USA|E|Europe|J|Japan|!|[a-z]{1,3}\d?)[)\]]/gi, '').trim();
}
