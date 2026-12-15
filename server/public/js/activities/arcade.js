import { h, toast, avatar } from '../util.js';
import { icon } from '../icons.js';
import { state, call } from '../state.js';
import { hifi, registerChannel } from '../audioHub.js';
import { setView } from '../app.js';
import { readerFor } from './arcadeGames.js';
import { trackPc } from '../netReport.js';
import { keyButton, padMask as controllerMask, openControls, controlsOpen } from './arcadeControls.js';

/**
 * Arcade: SNES games played together.
 *
 * The console: one person's app (the host) runs the emulator (EmulatorJS + snes9x, in
 * /emu/host.html) and streams its picture and sound to everyone in the activity over WebRTC.
 * Nobody else needs the game file or runs the game.
 *
 * Controllers: seats P1-P4, independent of who hosts. Whoever holds a seat plays it with their
 * keyboard or gamepad: guests' presses go to the host over a data channel; the host's own go
 * straight in. The emulator's built-in controls are off, so every player is treated alike.
 *
 * The shared layer on top (server/src/modules/arcade.js, arcadeSaves.js):
 *   - Saves on the server: anyone can continue a game where someone left it. The host makes a
 *     checkpoint every few minutes and when they stop or step away.
 *   - Handoff: the console moves to someone else's computer mid-game. The host saves the exact
 *     moment, the new host loads the same game and that save, and everyone's stream switches.
 *   - Passing controllers and taking turns on P1 (every N minutes, or each time someone dies).
 *   - Game readers (arcadeGames.js): the host reads the game's RAM to show energy/lives and
 *     announce deaths and progress.
 *
 * Mods: an .ips or .bps patch (ROM hack) is applied to the ROM before it boots.
 */

// SNES buttons in RetroArch's joypad order (what the emulator's simulateInput takes).
const B = { B: 0, Y: 1, SELECT: 2, START: 3, UP: 4, DOWN: 5, LEFT: 6, RIGHT: 7, A: 8, X: 9, L: 10, R: 11 };
const LEGEND = 'Keyboard or controller. Controls shows (and changes) which button does what.';

const AUTOSAVE_MS = 3 * 60_000;
/*
 * Games that use the SNES Multitap (the 4-player adapter) for 3-5 players: it's plugged in
 * automatically for these. Others can have it via the checkbox in the library.
 */
const MULTITAP_RE = /secret of mana|seiken densetsu|trials of mana|bomberman|nba jam|nba hang ?time|top gear 3000|street racer|saturday night slam|micro machines|super slam dunk|barkley|fifa|nhl|madden|rugby|international superstar soccer deluxe/i;
/*
 * PC games: not emulated here. Each player runs the game on their own computer, and the
 * Arcade shows who's playing (server op pcStart/pcJoin/pcLeave/pcEnd). The desktop app (1.3+)
 * can start it: the player picks the program once, then Play opens it.
 */
const PC_GAMES = [{
  id: 'soh',
  title: 'Zelda: Ocarina of Time',
  sys: 'PC · Ship of Harkinian',
  exe: 'soh.exe',
  hue: 128,
  blurb: 'Ocarina of Time on PC (Ship of Harkinian), randomizer included. Co-op with Anchor: everyone on a team shares items and progress.',
  how: 'Everyone: SoH 9.3.2 (the official download, so versions match) and your own OoT ROM, which SoH asks for on first launch. '
    + 'In SoH, Network › Anchor: Host 10.62.26.175, Port 43383, your name, and the same Room ID as your friends; same Team ID to share items. Enable it at the file select screen. '
    + 'Randomizer: the host makes a seed and puts its spoiler .json in Shared Files › OoT Randomizer; everyone drags that file into SoH, checks the seed icons match, then makes a new file.',
  get: 'https://github.com/HarbourMasters/Shipwright/releases/tag/9.3.2',
}];
const pcGame = (id) => PC_GAMES.find((g) => g.id === id);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const seatOf = (S, uid) => Number(Object.entries(S?.seats ?? {}).find(([, u]) => u === uid)?.[0] ?? 0);

// ---------- the touch controller (phones and tablets) ----------

/**
 * An on-screen SNES pad: D-pad (with diagonals), A/B/X/Y, L/R, Start/Select. Several fingers at
 * once, and a finger can slide from button to button. Reports the held buttons as a mask.
 */
function buildTouchPad(onMask) {
  const btn = (cls, label, bit) => h('div', { class: `tp-btn ${cls}`, dataset: { bit: String(bit) } }, label);
  const dpad = h('div', { class: 'tp-dpad', dataset: { dpad: '1' } },
    h('span', { class: 'tp-arrow up' }), h('span', { class: 'tp-arrow down' }), h('span', { class: 'tp-arrow left' }), h('span', { class: 'tp-arrow right' }));
  const pad = h('div', { class: 'ar-pad', hidden: true },
    h('div', { class: 'tp-shoulders' }, btn('tp-l', 'L', B.L), btn('tp-r', 'R', B.R)),
    h('div', { class: 'tp-main' },
      dpad,
      h('div', { class: 'tp-mid' }, btn('tp-small', 'SELECT', B.SELECT), btn('tp-small', 'START', B.START)),
      h('div', { class: 'tp-face' }, btn('tp-x', 'X', B.X), btn('tp-y', 'Y', B.Y), btn('tp-a', 'A', B.A), btn('tp-b', 'B', B.B))));
  const touches = new Map(); // pointerId -> mask
  const bitsAt = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-bit], [data-dpad]');
    if (!el || !pad.contains(el)) return 0;
    if (el.dataset.bit) return 1 << Number(el.dataset.bit);
    const r = el.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    const t = r.width * 0.16;
    let m = 0;
    if (dx < -t) m |= 1 << B.LEFT; if (dx > t) m |= 1 << B.RIGHT;
    if (dy < -t) m |= 1 << B.UP; if (dy > t) m |= 1 << B.DOWN;
    return m;
  };
  const update = () => {
    let m = 0;
    for (const v of touches.values()) m |= v;
    onMask(m);
    for (const b of pad.querySelectorAll('[data-bit]')) b.classList.toggle('on', !!(m & (1 << Number(b.dataset.bit))));
    for (const [dir, bit] of [['up', B.UP], ['down', B.DOWN], ['left', B.LEFT], ['right', B.RIGHT]]) dpad.querySelector(`.${dir}`).classList.toggle('on', !!(m & (1 << bit)));
  };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); touches.set(e.pointerId, bitsAt(e.clientX, e.clientY)); update(); });
  pad.addEventListener('pointermove', (e) => { if (!touches.has(e.pointerId)) return; e.preventDefault(); touches.set(e.pointerId, bitsAt(e.clientX, e.clientY)); update(); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, (e) => { if (touches.delete(e.pointerId)) update(); });
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
  pad.release = () => { touches.clear(); update(); };
  return pad;
}
const touchScreen = matchMedia('(pointer: coarse)');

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


// ---------- saves ----------

const gz = async (u8) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
const gunzip = async (buf) => new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

async function listSaves(rom) {
  const res = await fetch(`/api/arcade/saves${rom ? `?rom=${encodeURIComponent(rom)}` : ''}`);
  if (!res.ok) throw new Error('Couldn\'t load the saves');
  return (await res.json()).saves ?? [];
}
async function fetchState(id) {
  const res = await fetch(`/api/arcade/saves/${id}/state`);
  if (!res.ok) throw new Error('That save is gone');
  return gunzip(await res.arrayBuffer());
}

// ---------- the library (Shared Files) ----------

const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const ROM_RE = /\.(sfc|smc|swc|fig|zip)$/i;
let libCache = null;
async function getLibrary(fresh = false) {
  if (!fresh && libCache && Date.now() - libCache.at < 10_000) return libCache.list;
  const res = await fetch('/api/shared/games');
  if (!res.ok) throw new Error('Couldn\'t load the library');
  libCache = { at: Date.now(), list: (await res.json()).results ?? [] };
  return libCache.list;
}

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
  return { name: f.name, path: f.path, bytes: new Uint8Array(await res.arrayBuffer()) };
}

/** A library game ready to boot: the ROM, with its mod applied if it has one. */
async function gameFiles(romPath, modPath) {
  const lib = await getLibrary(true);
  const find = (p) => lib.find((f) => f.path === p) ?? (() => { throw new Error(`${p} isn't in Shared Files anymore`); })();
  const rom = await fetchShared(find(romPath));
  let bytes = rom.bytes, title = tidy(rom.name);
  if (modPath) {
    const mod = await fetchShared(find(modPath));
    bytes = applyPatch(bytes, mod.bytes, mod.name);
    title += ` (${tidy(mod.name)})`;
  }
  return { file: { name: rom.name, bytes }, title };
}

// ---------- the console: the host's game, which lives on while you look at other things ----------

/** moduleId -> HostSession. A game you host keeps running (paused) when you leave the view. */
const hosting = new Map();

class HostSession {
  /** game: { rom, mod, title } (rom: its Shared Files path; without one, no saves or handoff) */
  constructor(id, me, S, game) {
    this.id = id;
    this.me = me;
    this.S = S;
    this.game = game;
    this.arcade = null;
    this.stream = new MediaStream();
    this.peers = new Map(); // uid -> { pc, dc, sid }
    this.held = new Map(); // uid -> { seat, mask }
    this.paused = false;
    this.away = false;
    this.takingOver = false; // booting a game handed to us; not the host yet
    this.handing = false;
    this.stage = null;
    this.reader = readerFor(game.title);
    this.readerMem = {};
    this.lastHud = 'null';
    this.lastThumb = null;
    this.onChange = () => {};
    // The game's frame sits in a page-level dock laid over the activity's stage: moving an
    // iframe in the page reloads it, so it never moves, it's just shown or hidden.
    this.frame = h('iframe', { class: 'ar-frame', src: '/emu/host.html', allow: 'autoplay; gamepad; fullscreen' });
    this.resumeBtn = h('button', { class: 'btn btn-primary ar-resume-btn', onclick: () => this.resume() }, icon('play', 20), 'Resume');
    this.overlayTitle = h('div', { class: 'ar-paused-title' }, 'Paused');
    this.overlayText = h('div', { class: 'ar-muted' });
    this.overlay = h('div', { class: 'ar-paused', hidden: true }, this.overlayTitle, this.overlayText, this.resumeBtn);
    this.dock = h('div', { class: 'ar-dock parked' }, this.frame, this.overlay);
    document.body.appendChild(this.dock);

    this.onOp = ({ id, op }) => {
      if (id !== this.id || op?.t !== 'state') return;
      this.S = op;
      if (this.takingOver) {
        if (op.host?.userId === this.me) this.tookOver();
        else if (op.pending?.to !== this.me) this.end(); // the handoff was called off
        return;
      }
      if (op.host?.userId !== this.me) { this.end(); return; }
      // Controllers moved (passing, taking turns): let go of anything held on the old seat.
      for (const [uid, held] of [...this.held]) if (seatOf(op, uid) !== held.seat) this.releaseAll(uid);
      if (this.handing === 'sent' && !op.pending) { this.handing = false; this.showPaused(); } // called off
      // Someone asks for the console while we're away: they can just have it.
      if (op.ask && this.paused && this.away && !this.handing && !op.pending) this.handoff(op.ask.uid).catch((e) => console.warn('arcade auto-handoff', e));
    };
    this.onPresence = ({ id }) => { if (id === this.id) this.connectPeers(); };
    this.onSignal = ({ id, from, data }) => {
      if (id !== this.id || this.takingOver) return;
      if (data.rs) { // a friend's memory search
        const res = this.ramSearch(from, data.rs);
        state.socket.emit('mod:signal', { id: this.id, to: from, data: { rsr: { ...res, seq: data.rs.seq } } });
        return;
      }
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
  get canSave() { return !!this.game.rom; }

  /** Start the game; with a save, continue from that moment. */
  async boot(file, saveBytes = null) {
    await new Promise((res) => this.frame.addEventListener('load', res, { once: true }));
    const arcade = await this.frame.contentWindow.boot({ rom: file.bytes, name: file.name, multitap: !!this.game.multitap });
    if (this.ended) return;
    this.arcade = arcade;
    if (saveBytes) {
      // Let the machine come up first, then put it in the saved moment.
      const f0 = arcade.frame();
      for (let i = 0; i < 40 && arcade.frame() - f0 < 20; i++) await sleep(50);
      arcade.loadState(saveBytes);
    }
    this.loadedAt = performance.now();
    if (this.takingOver) { arcade.pause(); this.paused = true; }
    const v = arcade.canvas.captureStream(60).getVideoTracks()[0];
    v.contentHint = 'motion';
    this.stream.addTrack(v);
    this.addAudio();
    this.frame.focus();
    this.connectPeers();
    this.timers = [
      setInterval(() => { if (!this.paused && this.canSave && !this.takingOver) this.save('auto').catch((e) => console.warn('arcade autosave', e)); }, AUTOSAVE_MS),
      setInterval(() => { if (!this.paused) this.grabThumb(); }, 20_000),
      setInterval(() => this.readGame(), 250),
    ];
    setTimeout(() => this.grabThumb(), 3000);
    this.onChange();
  }

  /** The server made us the host: start playing and stream to everyone. */
  tookOver() {
    if (!this.takingOver) return;
    this.takingOver = false;
    this.paused = true; // resume() unpauses and tells everyone
    this.resume();
    this.connectPeers();
    this.onChange();
  }

  /** Show the game over a stage element (the activity view) and keep it lined up. */
  attach(stage, { hidden = false } = {}) {
    this.stage = stage;
    this.dock.classList.toggle('parked', hidden);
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

  showPaused(title = 'Paused', text = 'The game is paused. Friends see a pause screen.', canResume = true) {
    this.overlayTitle.textContent = title;
    this.overlayText.textContent = text;
    this.resumeBtn.hidden = !canResume;
    this.overlay.hidden = !this.paused;
  }

  pause({ away = false } = {}) {
    if (!this.arcade) return;
    const was = this.paused;
    this.paused = true;
    this.away = away;
    for (const uid of [...this.held.keys()]) this.releaseAll(uid);
    this.arcade.pause();
    this.showPaused('Paused', away ? 'The game paused while you were away. Friends see a pause screen, and can ask to take over.' : undefined);
    if (!this.takingOver) this.send({ t: 'pause', on: true, away }).catch(() => {});
    // Stepping away: keep a checkpoint, in case you don't come back.
    if (!was && away && this.canSave) this.save('auto').catch(() => {});
  }
  resume() {
    if (!this.paused || this.handing) return;
    this.paused = false;
    this.away = false;
    this.overlay.hidden = true;
    this.arcade?.play();
    this.arcade?.resumeAudio();
    this.frame.focus();
    this.send({ t: 'pause', on: false }).catch(() => {});
  }

  /** A small JPEG of the current picture, for the save list. */
  async grabThumb() {
    const track = this.stream.getVideoTracks()[0];
    if (!track || track.readyState !== 'live' || typeof ImageCapture === 'undefined') return this.lastThumb;
    try {
      const bmp = await Promise.race([new ImageCapture(track).grabFrame(), sleep(1500).then(() => null)]);
      if (!bmp) return this.lastThumb;
      const c = document.createElement('canvas');
      c.width = 256; c.height = Math.round((256 * bmp.height) / bmp.width) || 224;
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close?.();
      this.lastThumb = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.75));
    } catch { /* keep the last one */ }
    return this.lastThumb;
  }

  /** Save this moment to the server. kind: manual | auto | handoff */
  async save(kind = 'manual', label = '') {
    if (!this.canSave) throw new Error('Only games from the library can be saved');
    if (!this.arcade) throw new Error('The game hasn\'t started yet');
    const body = await gz(this.arcade.saveState());
    const q = new URLSearchParams({ rom: this.game.rom, mod: this.game.mod ?? '', title: this.game.title, kind, label, tap: this.game.multitap ? '1' : '0' });
    const res = await fetch(`/api/arcade/saves?${q}`, { method: 'POST', body, headers: { 'content-type': 'application/octet-stream' } });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || 'Saving failed');
    const thumb = this.paused ? this.lastThumb : await this.grabThumb();
    if (thumb) await fetch(`/api/arcade/saves/${out.save.id}/thumb`, { method: 'PUT', body: thumb, headers: { 'content-type': 'image/jpeg' } }).catch(() => {});
    if (kind !== 'handoff') this.send({ t: 'saved', save: out.save.id }).catch(() => {});
    return out.save;
  }

  /** Put the running game in a saved moment. */
  async load(saveId) {
    const bytes = await fetchState(saveId);
    this.arcade.loadState(bytes);
    this.readerMem = {};
    this.loadedAt = performance.now();
  }

  /** Move the console to someone else's computer: save this exact moment and pass it on. */
  async handoff(to) {
    if (this.handing) return;
    if (!this.canSave) throw new Error('This game isn\'t in the library, so it can\'t move to another computer');
    this.handing = true;
    this.pause({ away: this.away });
    this.showPaused('Handing over', 'Saving this moment and passing the game on…', false);
    try {
      const save = await this.save('handoff');
      await this.send({ t: 'handoff', to, save: save.id });
      this.handing = 'sent';
    } catch (e) {
      this.handing = false;
      this.showPaused();
      throw e;
    }
  }

  /** The RAM, once it's been found (finding it scans the heap, so it's tried every few seconds). */
  ramReady(force = false) {
    if (!this.arcade || this.takingOver) return false;
    if (this.ramOk) return true;
    const now = performance.now();
    if (!force && now - (this.ramTry ?? -1e9) < 3000) return false;
    this.ramTry = now;
    this.ramOk = this.arcade.ram.ready();
    return this.ramOk;
  }

  /**
   * Game readers: the status line and happenings, from the console's RAM. Built-in readers
   * (arcadeGames.js) plus the trackers friends made with the memory search (S.watches).
   */
  readGame() {
    const watches = this.S.watches ?? [];
    if ((!this.reader && !watches.length) || !this.ramReady() || this.paused) return;
    const ram = this.arcade.ram;
    const now = performance.now();
    let out = null;
    if (this.reader) { try { out = this.reader.read(ram, this.readerMem); } catch (e) { console.warn('arcade reader', e); } }
    const items = [...(out?.hud ?? [])];
    const events = [...(out?.events ?? [])];
    // Just booted or loaded a save: values jump about, so don't announce anything for a moment.
    const settling = now - (this.loadedAt ?? 0) < 3000;
    this.watchPrev ??= new Map();
    for (const w of watches) {
      const v = (w.size === 2 ? ram.u16(w.addr) : ram.u8(w.addr)) + (w.offset ?? 0);
      items.push([w.label, String(v)]);
      const prev = this.watchPrev.get(w.id);
      this.watchPrev.set(w.id, v);
      if (prev === undefined || prev === v || settling || w.event === 'none') continue;
      const hit = w.event === 'change' || (w.event === 'down' && v < prev) || (w.event === 'up' && v > prev) || (w.event === 'zero' && v === 0 && prev !== 0);
      if (!hit || now - (this.watchAt?.[w.id] ?? 0) < 2000) continue;
      (this.watchAt ??= {})[w.id] = now;
      const text = (w.text || `${w.label}: ${prev} → {v}`).replace(/\{v\}/g, String(v));
      events.push({ text, kind: w.kind });
    }
    const hud = items.length ? { game: this.reader?.name ?? this.game.title, items } : null;
    const json = JSON.stringify(hud);
    if (json !== this.lastHud && now - (this.hudAt ?? 0) > 1000) {
      this.lastHud = json;
      this.hudAt = now;
      this.send({ t: 'hud', hud }).catch(() => {});
    }
    for (const e of events) this.send({ t: 'event', text: e.text, kind: e.kind }).catch(() => {});
  }

  /**
   * Memory search, for finding where a game keeps a number (lives, coins, energy): remember all
   * of RAM, change the number in the game, keep only the bytes that changed the same way, and
   * repeat. Runs here, where the RAM is; friends drive it over the signal channel (data.rs),
   * one search per person.
   *   { op: 'start', size: 1|2 } { op: 'filter', cmp, value } { op: 'peek' } { op: 'stop' }
   *   cmp: down | up | change | same | eq | downBy | upBy
   */
  ramSearch(uid, req) {
    this.searches ??= new Map();
    if (req.op === 'stop') { this.searches.delete(uid); return { count: 0, list: [] }; }
    if (!this.ramReady(true)) return { err: 'The game’s memory isn’t readable yet. Try again in a few seconds.' };
    const now = this.arcade.ram.read(0, 0x20000);
    let st = this.searches.get(uid);
    const val = (buf, a, size) => (size === 2 ? buf[a] | (buf[a + 1] << 8) : buf[a]);
    if (req.op === 'start') {
      st = { size: req.size === 2 ? 2 : 1, prev: now, cands: null, steps: 0 };
      this.searches.set(uid, st);
    } else if (!st) {
      return { err: 'Press Start first' };
    } else if (req.op === 'filter') {
      const n = Number(req.value);
      const tests = {
        down: (p, c) => c < p, up: (p, c) => c > p, change: (p, c) => c !== p, same: (p, c) => c === p,
        eq: (p, c) => c === n, downBy: (p, c) => p - c === n, upBy: (p, c) => c - p === n,
      };
      const test = tests[req.cmp];
      if (!test) return { err: 'Unknown comparison' };
      if (['eq', 'downBy', 'upBy'].includes(req.cmp) && !Number.isFinite(n)) return { err: 'Type a number first' };
      const out = [];
      const end = 0x20000 - st.size + 1;
      const each = (a) => { if (test(val(st.prev, a, st.size), val(now, a, st.size))) out.push(a); };
      if (st.cands) for (const a of st.cands) each(a); else for (let a = 0; a < end; a++) each(a);
      st.cands = Int32Array.from(out);
      st.prev = now;
      st.steps++;
    }
    const count = st.cands ? st.cands.length : 0x20000 - st.size + 1;
    const list = st.cands ? Array.from(st.cands.subarray(0, 30), (a) => [0x7e0000 + a, val(now, a, st.size)]) : [];
    return { count, size: st.size, steps: st.steps, list };
  }

  // The game's sound appears once the emulator starts playing it.
  addAudio() {
    const a = this.arcade?.audio()?.getAudioTracks()[0];
    if (!a || this.stream.getAudioTracks().length) return;
    this.stream.addTrack(a);
    for (const peer of this.peers.values()) peer.pc.addTrack(a, this.stream);
  }

  connectPeers() {
    if (!this.arcade || this.ended || this.takingOver) return;
    const here = new Set(state.modulePresence.get(this.id) ?? []);
    for (const uid of here) if (uid !== this.me && !this.peers.has(uid)) this.hostPeer(uid);
    for (const [uid, peer] of this.peers) if (!here.has(uid)) { peer.pc.close(); this.peers.delete(uid); this.releaseAll(uid); }
  }

  hostPeer(uid) {
    const pc = new RTCPeerConnection({ iceServers: [] });
    trackPc(pc, 'arcade', uid);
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

  /** Feed someone's buttons (a guest's, or the host's own) into the controller they hold. */
  applyMask(uid, mask) {
    const seat = seatOf(this.S, uid);
    const prev = this.held.get(uid);
    if (prev && prev.seat !== seat) this.releaseAll(uid);
    if (!seat || !this.arcade || this.paused || this.takingOver) return;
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

  /** Stop the game for good (Stop, handing it on, the server ending it, or a lost connection). */
  end() {
    if (this.ended) return;
    this.ended = true;
    hosting.delete(this.id);
    cancelAnimationFrame(this.raf);
    for (const t of this.timers ?? []) clearInterval(t);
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
  let S = { pc: null, host: null, seats: {}, pending: null, ask: null, relay: { mode: 'off', minutes: 5, queue: [], turnAt: 0 }, resume: null, hud: null, events: [], plays: {}, ...(ctx.snapshot ?? {}) };

  const top = h('div', { class: 'ar-top' });
  const notice = h('div', { class: 'ar-notice', hidden: true });
  const stage = h('div', { class: 'ar-stage' });
  const side = h('div', { class: 'ar-side', hidden: true });
  const info = h('div', { class: 'ar-info' });
  const tools = h('div', { class: 'ar-tools' });
  side.append(info, tools);
  const foot = h('div', { class: 'ar-foot' });
  let touchMask = 0;
  const touchPad = buildTouchPad((m) => { touchMask = m; });
  const root = h('div', { class: 'ar-root', tabIndex: 0 }, top, notice, h('div', { class: 'ar-body' }, stage, touchPad, side), foot);
  container.appendChild(root);

  const mySeat = () => seatOf(S, me);
  const amHost = () => S.host?.userId === me;
  const name = (uid) => ctx.user(uid)?.displayName ?? 'Someone';
  const fmt = (text) => String(text).replace(/\{(\d+)\}/g, (_, id) => (Number(id) === me ? 'You' : name(Number(id))));
  const here = () => state.modulePresence.get(ctx.module.id) ?? [];
  const sess = () => hosting.get(ctx.module.id) ?? null;
  const fail = (e) => toast(e?.message ?? String(e), 'error');
  const send = (op) => ctx.send(op).catch(fail);
  const run = (fn) => async (...a) => { try { await fn(...a); } catch (e) { fail(e); } };

  // ---- guest side ----
  let guest = null; // { pc, hostId, video, dc, rtt, pausedEl }

  // ---- the mixer strip: how loud the game is for you ----
  // Hosting, it sets your own speakers only (the stream to friends stays full; they each have
  // their own strip). Watching, it sets the stream's volume.
  const mix = registerChannel(`arcade:${ctx.module.id}`, {
    label: ctx.module.name || 'Arcade', icon: 'gamepad', order: 30,
    apply: (v, m) => {
      sess()?.frame.contentWindow?.arcadeVolume?.set(v, m);
      if (guest?.video) guest.video.volume = m ? 0 : Math.min(1, v);
    },
    level: () => sess()?.frame.contentWindow?.arcadeVolume?.level() ?? 0,
    open: () => setView({ kind: 'module', id: ctx.module.id }),
  });
  const onEmuAudio = (e) => { if (e.origin === location.origin && e.data?.arcade === 'audio') mix.reapply(); };
  window.addEventListener('message', onEmuAudio);
  const signal = (to, data) => state.socket.emit('mod:signal', { id: ctx.module.id, to, data });

  const ago = (t) => {
    const s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return 'just now';
    const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
    const hr = Math.round(m / 60); if (hr < 24) return `${hr} h ago`;
    const d = Math.round(hr / 24); return d < 30 ? `${d} d ago` : new Date(t).toLocaleDateString();
  };
  const hue = (str) => { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x % 360; };

  /** A dropdown of the people in the activity. */
  function personPicker(label, onPick, { exclude = [], withMe = false } = {}) {
    const people = here().filter((u) => !exclude.includes(u) && (withMe || u !== me));
    const sel = h('select', { class: 'ar-pick', title: label, disabled: !people.length },
      h('option', { value: '' }, people.length ? label : `${label.replace(/…$/, '')} (nobody else here)`),
      people.map((u) => h('option', { value: String(u) }, u === me ? 'Me' : name(u))));
    sel.onchange = () => { const v = Number(sel.value); sel.value = ''; if (v) onPick(v); };
    return sel;
  }

  // ---------- top bar ----------
  function renderTop() {
    top.innerHTML = '';
    if (!S.host && S.pc) {
      const n = S.pc.players.length;
      top.append(h('div', { class: 'ar-title' }, icon('gamepad', 22), h('span', null, S.pc.title), h('span', { class: 'ar-sub' }, `PC game · ${n} playing`)));
      return;
    }
    if (!S.host) {
      top.append(h('div', { class: 'ar-title' }, icon('gamepad', 22), h('span', null, 'Arcade'), h('span', { class: 'ar-sub' }, 'Nobody is playing. Pick a game to host it.')));
      return;
    }
    const seatChip = (n) => {
      const uid = S.seats[n];
      const mine = uid === me;
      return h('div', { class: `ar-seat ${uid ? 'taken' : ''} ${mine ? 'mine' : ''}` },
        h('span', { class: 'ar-p' }, `P${n}`),
        uid ? avatar(ctx.user(uid), 22) : null,
        h('span', { class: 'ar-seat-name' }, uid ? name(uid) : 'Open'),
        !uid ? h('button', { class: 'ar-btn small', onclick: () => send({ t: 'sit', seat: n }) }, 'Sit') : null,
        mine ? h('button', { class: 'ar-btn small ghost', onclick: () => send({ t: 'stand' }) }, 'Stand') : null,
        uid && (mine || amHost()) ? personPicker('Pass…', (to) => send({ t: 'give', seat: n, to }), { exclude: [uid], withMe: amHost() }) : null);
    };
    const actions = h('div', { class: 'ar-host-actions' });
    const s = sess();
    if (amHost()) {
      if (s?.canSave) {
        actions.append(
          h('button', { class: 'ar-btn ghost', title: 'Save this moment, so anyone can continue from it', onclick: run(saveNow) }, 'Save'),
          h('button', { class: 'ar-btn ghost', onclick: () => openSaves(S.host.rom, S.host.title) }, 'Saves'),
          personPicker('Hand over…', run(handTo)));
      } else actions.append(h('span', { class: 'ar-sub', title: 'Host it from the library to save it or hand it over' }, 'Not in the library: no saves or handoff'));
      actions.append(
        h('button', { class: 'ar-btn ghost', title: 'Restart the game', onclick: () => s?.arcade?.reset() }, 'Reset'),
        h('button', { class: 'ar-btn danger', onclick: run(stopHosting) }, 'Stop'));
    } else if (S.host.rom) {
      actions.append(
        h('button', { class: 'ar-btn ghost', onclick: () => openSaves(S.host.rom, S.host.title) }, 'Saves'),
        h('button', { class: 'ar-btn', disabled: !!(S.pending || S.ask), title: 'Move the console to your computer: you host from this exact moment', onclick: () => send({ t: 'ask' }) }, 'Take over'));
    }
    top.append(
      h('div', { class: 'ar-title' }, icon('gamepad', 22), h('span', null, S.host.title), h('span', { class: 'ar-sub' }, `${amHost() ? 'Running on your computer' : `Running on ${name(S.host.userId)}'s computer`}${S.host.multitap ? ' · Multitap: up to 5 players' : ''}${S.host.paused ? ' · paused' : ''}`)),
      h('div', { class: 'ar-seats' }, [1, 2, 3, 4, 5].slice(0, S.host.multitap ? 5 : 2).map(seatChip)),
      actions);
  }

  // ---------- notices: handoffs, requests, picking a game back up ----------
  function renderNotice() {
    notice.innerHTML = '';
    let content = null;
    const btn = (label, fn, ghost) => h('button', { class: `ar-btn small ${ghost ? 'ghost' : ''}`, onclick: run(fn) }, label);
    if (S.pending && S.host) {
      content = S.pending.to === me ? [h('span', { class: 'ar-spin' }), `${name(S.pending.from)} is handing you the console. Loading the game on your computer…`]
        : [h('span', { class: 'ar-spin' }), `${name(S.pending.from)} is handing the console to ${name(S.pending.to)}…`];
    } else if (S.ask && S.host) {
      if (amHost()) content = [`${name(S.ask.uid)} would like to take over the console.`, btn('Hand it over', () => handTo(S.ask.uid)), btn('Keep it', () => ctx.send({ t: 'askCancel', declined: true }), true)];
      else if (S.ask.uid === me) content = [`Asked ${name(S.host.userId)} for the console…`, btn('Cancel', () => ctx.send({ t: 'askCancel' }), true)];
      else content = [`${name(S.ask.uid)} asked to take over the console.`];
    } else if (!S.host && S.resume) {
      content = [`${S.resume.title}: ${S.resume.by === me ? 'your' : `${name(S.resume.by)}'s`} game stopped. Its last save is from ${ago(S.resume.at)}.`, btn('Pick it up', () => continueFrom(S.resume.save, S.resume.rom))];
    }
    notice.hidden = !content;
    if (content) notice.append(...content);
  }

  // ---------- side panel: the game's status, taking turns, what's happening ----------
  const timeLeft = () => {
    const s = Math.max(0, Math.round((S.relay.turnAt + S.relay.minutes * 60_000 - Date.now()) / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`;
  };
  function renderSide() {
    info.innerHTML = '';
    side.hidden = !S.host;
    if (!S.host) return;
    const panel = (title, ...kids) => h('div', { class: 'ar-panel' }, h('div', { class: 'ar-panel-title' }, title), ...kids);

    if (S.hud?.items?.length) {
      info.append(panel(S.hud.game, h('div', { class: 'ar-hud' }, S.hud.items.map(([k, v]) => h('div', { class: 'ar-hud-row' }, h('span', null, k), h('b', null, v))))));
    }

    const r = S.relay;
    const reader = readerFor(S.host.title);
    const turns = panel('Taking turns on P1');
    if (amHost()) {
      const sel = h('select', { class: 'ar-pick' },
        h('option', { value: 'off' }, 'Off'),
        h('option', { value: 'timer' }, 'Every few minutes'),
        reader?.deaths || (S.watches ?? []).some((w) => w.kind === 'death' && w.event !== 'none') ? h('option', { value: 'death' }, 'Pass on each death') : null);
      sel.value = r.mode;
      const mins = h('input', { type: 'number', min: 1, max: 60, value: String(r.minutes), class: 'ar-mins', hidden: r.mode !== 'timer' });
      const set = () => send({ t: 'relay', mode: sel.value, minutes: Number(mins.value) });
      sel.onchange = set;
      mins.onchange = set;
      turns.append(h('div', { class: 'ar-row' }, sel, mins, r.mode === 'timer' ? h('span', { class: 'ar-sub' }, 'min') : null));
    } else {
      turns.append(h('div', { class: 'ar-sub' }, r.mode === 'off' ? 'Off. The host can turn it on.' : r.mode === 'timer' ? `Every ${r.minutes} min` : 'P1 passes on each death'));
    }
    if (r.mode !== 'off') {
      turns.append(h('ol', { class: 'ar-queue' }, r.queue.map((u) => h('li', { class: u === S.seats[1] ? 'now' : '' },
        h('span', null, name(u)), u === S.seats[1] ? h('span', { class: 'ar-now', dataset: { left: r.mode === 'timer' ? '1' : '' } }, r.mode === 'timer' ? timeLeft() : 'playing') : null))));
      const inQ = r.queue.includes(me);
      turns.append(h('div', { class: 'ar-row' },
        h('button', { class: `ar-btn small ${inQ ? 'ghost' : ''}`, onclick: () => send({ t: 'queue', on: !inQ }) }, inQ ? 'Leave turns' : 'Join turns'),
        (S.seats[1] === me || amHost()) && r.queue.length > 1 ? h('button', { class: 'ar-btn small ghost', onclick: () => send({ t: 'next' }) }, 'Pass turn') : null));
    }
    info.append(turns);

    if (S.events?.length) {
      info.append(panel('What\'s happening', h('ul', { class: 'ar-events' }, S.events.slice(-12).reverse().map((e) =>
        h('li', { class: `ar-ev ${e.kind}` }, h('span', null, fmt(e.text)), h('span', { class: 'ar-ev-t' }, ago(e.at)))))));
    }
  }

  // ---------- trackers + the memory search ----------
  // Its own part of the side panel, redrawn only when it changes, so typing isn't interrupted.
  let finder = null; // { size, res, busy, number } while searching
  let editing = null; // the tracker being made or changed
  let toolsKey = '';
  let rsSeq = 0;
  const rsWait = new Map();
  const hex = (a) => `$${a.toString(16).toUpperCase()}`;
  /** Run a memory search step on the host's computer (here, if that's us). */
  function search(req) {
    const s = sess();
    if (amHost() && s && !s.takingOver) return Promise.resolve(s.ramSearch(me, req));
    if (!S.host) return Promise.reject(new Error('Nobody is hosting'));
    const seq = ++rsSeq;
    signal(S.host.userId, { rs: { ...req, seq } });
    return new Promise((res, rej) => {
      rsWait.set(seq, res);
      setTimeout(() => { if (rsWait.delete(seq)) rej(new Error('The host’s computer didn’t answer')); }, 8000);
    });
  }
  const field = (label, el) => h('label', { class: 'ar-field' }, h('span', null, label), el);

  function renderTools() {
    tools.innerHTML = '';
    toolsKey = JSON.stringify([S.host?.userId, S.watches]);
    if (!S.host) { finder = null; editing = null; return; }
    const ws = S.watches ?? [];
    const EV = { down: 'when it goes down', up: 'when it goes up', change: 'when it changes', zero: 'when it hits 0' };
    const p = h('div', { class: 'ar-panel' }, h('div', { class: 'ar-panel-title' }, 'Trackers'));
    if (!ws.length && !finder && !editing) p.append(h('div', { class: 'ar-sub' }, 'Find a number in the game’s memory (lives, coins, health) so everyone sees it, and announce when it changes.'));
    for (const w of ws) {
      p.append(h('div', { class: 'ar-watch' },
        h('div', { class: 'ar-watch-main' }, h('b', null, w.label),
          h('span', { class: 'ar-sub' }, `${hex(w.addr)}${w.event !== 'none' ? ` · ${w.kind === 'death' ? 'a death' : 'news'} ${EV[w.event]}` : ''}`)),
        h('button', { class: 'ar-x', title: 'Change', onclick: () => { editing = { ...w }; renderTools(); } }, icon('edit', 14)),
        h('button', { class: 'ar-x', title: 'Remove', onclick: () => { if (confirm(`Stop tracking ${w.label}?`)) send({ t: 'unwatch', id: w.id }); } }, icon('trash', 14))));
    }
    if (editing) p.append(editForm());
    else if (finder) p.append(finderUI());
    else p.append(h('button', { class: 'ar-btn small', onclick: () => { finder = { size: 1, res: null, number: '' }; renderTools(); } }, 'Find a value in memory…'));
    tools.append(p);
  }

  function finderUI() {
    const f = finder;
    const act = (req) => async () => {
      if (f.busy) return;
      f.busy = true;
      renderTools();
      try { const r = await search(req); if (r.err) throw new Error(r.err); f.res = r; } catch (e) { fail(e); } finally { f.busy = false; if (finder === f) renderTools(); }
    };
    const size = h('select', { class: 'ar-pick' }, h('option', { value: '1' }, '1 byte (0–255)'), h('option', { value: '2' }, '2 bytes (bigger)'));
    size.value = String(f.size);
    size.onchange = () => { f.size = Number(size.value); };
    const num = h('input', { class: 'ar-mins', type: 'number', placeholder: 'n', value: f.number });
    num.oninput = () => { f.number = num.value; };
    const cmp = (label, c, needsN) => h('button', { class: 'ar-btn small ghost', disabled: f.busy, onclick: () => act({ op: 'filter', cmp: c, value: needsN ? Number(f.number) : undefined })() }, label);
    const box = h('div', { class: 'ar-finder' },
      h('div', { class: 'ar-sub' }, f.res
        ? 'Make the number change in the game, then say how. Press Same a few times while it doesn’t change.'
        : 'Get the number on screen, then press Start: it remembers every byte of the game’s memory.'),
      h('div', { class: 'ar-row' }, size, h('button', { class: 'ar-btn small', disabled: f.busy, onclick: act({ op: 'start', size: f.size }) }, f.res ? 'Start over' : 'Start')));
    if (f.res) {
      const n = f.res.count;
      box.append(
        h('div', { class: 'ar-row' }, cmp('Went down', 'down'), cmp('Went up', 'up'), cmp('Changed', 'change'), cmp('Same', 'same')),
        h('div', { class: 'ar-row' }, num, cmp('Is', 'eq', true), cmp('Down by', 'downBy', true), cmp('Up by', 'upBy', true)),
        h('div', { class: 'ar-count' }, f.busy ? 'Looking…' : n === 0 ? 'Nothing matched. Start over and try 2 bytes, or Changed instead of Went down/up.' : `${n.toLocaleString()} possible place${n === 1 ? '' : 's'}${n > 30 ? '. Keep going' : ''}`));
      if (n > 0 && n <= 30) {
        box.append(h('div', { class: 'ar-cands' }, f.res.list.map(([a, v]) => h('div', { class: 'ar-cand' },
          h('code', null, hex(a)), h('b', null, String(v)),
          h('button', { class: 'ar-btn small', onclick: () => { editing = { addr: a, size: f.res.size, label: '', offset: 0, event: 'none', kind: 'game', text: '' }; renderTools(); } }, 'Track')))),
        h('button', { class: 'ar-btn small ghost', disabled: f.busy, onclick: act({ op: 'peek' }) }, 'Refresh values'));
      }
    }
    box.append(h('button', { class: 'ar-btn small ghost', onclick: () => { search({ op: 'stop' }).catch(() => {}); finder = null; renderTools(); } }, 'Close'));
    return box;
  }

  function editForm() {
    const w = editing;
    const label = h('input', { class: 'ar-input', placeholder: 'e.g. Lives', value: w.label ?? '', maxLength: 30 });
    const offset = h('input', { class: 'ar-mins', type: 'number', value: String(w.offset ?? 0) });
    const ev = h('select', { class: 'ar-pick' }, [['none', 'Never'], ['down', 'When it goes down'], ['up', 'When it goes up'], ['change', 'When it changes'], ['zero', 'When it hits 0']].map(([v, t]) => h('option', { value: v }, t)));
    ev.value = w.event ?? 'none';
    const kind = h('select', { class: 'ar-pick' }, h('option', { value: 'game' }, 'Just news'), h('option', { value: 'death' }, 'A death (passes the turn)'));
    kind.value = w.kind ?? 'game';
    const text = h('input', { class: 'ar-input', placeholder: 'e.g. lost a life', value: w.text ?? '', maxLength: 60 });
    const kindRow = field('It means', kind);
    const textRow = field('Message', text);
    const sync = () => { kindRow.hidden = ev.value === 'none'; textRow.hidden = ev.value === 'none'; };
    ev.onchange = sync;
    sync();
    const save = run(async () => {
      await ctx.send({ t: 'watch', watch: { id: w.id, addr: w.addr, size: w.size, label: label.value, offset: Number(offset.value), event: ev.value, kind: kind.value, text: text.value } });
      if (finder) search({ op: 'stop' }).catch(() => {});
      editing = null;
      finder = null;
      renderTools();
    });
    setTimeout(() => label.focus(), 0);
    return h('div', { class: 'ar-finder' },
      h('div', { class: 'ar-sub' }, `${w.id ? 'Changing' : 'Tracking'} ${hex(w.addr)} (${w.size === 2 ? '2 bytes' : '1 byte'})`),
      field('Name', label),
      field('Shown as value +', offset),
      h('div', { class: 'ar-sub' }, 'Some games store one less than they show (lives): use +1.'),
      field('Tell everyone', ev),
      kindRow,
      textRow,
      h('div', { class: 'ar-row' },
        h('button', { class: 'ar-btn small', onclick: save }, 'Save'),
        h('button', { class: 'ar-btn small ghost', onclick: () => { editing = null; renderTools(); } }, 'Cancel')));
  }

  function renderFoot(extra = '') {
    foot.innerHTML = '';
    const seat = mySeat();
    const showPad = !!(seat && S.host && touchScreen.matches);
    if (touchPad.hidden === showPad) { touchPad.hidden = !showPad; if (!showPad) touchPad.release(); }
    if (!S.host && S.pc) { foot.append(h('span', { class: 'ar-legend' }, `${S.pc.title} runs on each player’s computer. Controls are set in the game.`)); return; }
    const text = !S.host ? 'SNES games: .sfc / .smc (or zipped). Mods: .ips / .bps patches.'
      : seat ? `You are P${seat}. ${touchScreen.matches ? 'Play with the buttons below.' : LEGEND}`
        : amHost() ? 'Your computer runs the game, but you hold no controller: sit in a seat above to play.' : 'Watching. Take an open seat above to play.';
    foot.append(h('span', { class: 'ar-legend' }, text),
      touchScreen.matches ? null : h('button', { class: 'ar-btn small ghost ar-controls-btn', title: 'Keyboard and controller buttons', onclick: openControls }, icon('gamepad', 14), 'Controls'),
      h('span', { class: 'ar-stats' }, extra));
  }

  // ---------- saves ----------
  async function saveNow() {
    await sess().save('manual');
    toast('Saved. Anyone can continue from here (Saves).');
  }
  async function handTo(uid) { await sess().handoff(uid); }

  function openSaves(rom, title) {
    const list = h('div', { class: 'ar-saves' }, h('div', { class: 'ar-sub' }, 'Loading…'));
    const close = () => { modal.remove(); window.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const modal = h('div', { class: 'ar-modal', onclick: (e) => { if (e.target === modal) close(); } },
      h('div', { class: 'ar-modal-box' },
        h('div', { class: 'ar-modal-head' }, h('h3', null, `Saves · ${title}`), h('button', { class: 'ar-x', title: 'Close', onclick: close }, icon('close', 18))),
        h('p', { class: 'ar-sub' }, 'Saves live on the server, so anyone can continue from them. The host\'s game also keeps a checkpoint every few minutes and when it stops.'),
        list));
    document.body.appendChild(modal);
    window.addEventListener('keydown', esc);
    const KIND = { manual: 'Saved', auto: 'Checkpoint', handoff: 'Handoff' };
    const draw = async () => {
      let saves;
      try { saves = await listSaves(rom); } catch (e) { list.textContent = e.message; return; }
      list.innerHTML = '';
      if (!saves.length) { list.append(h('div', { class: 'ar-sub' }, 'No saves yet.')); return; }
      for (const sv of saves) {
        const running = S.host?.rom === sv.rom;
        const mine = sv.by === me;
        list.append(h('div', { class: 'ar-save' },
          sv.thumb ? h('img', { src: `/api/arcade/saves/${sv.id}/thumb`, alt: '', loading: 'lazy' }) : h('div', { class: 'ar-save-blank' }, icon('gamepad', 28)),
          h('div', { class: 'ar-save-info' },
            h('div', { class: 'ar-save-name' }, sv.label || `${KIND[sv.kind]} by ${mine ? 'you' : name(sv.by)}`),
            h('div', { class: 'ar-sub' }, `${KIND[sv.kind]} · ${ago(sv.at)}${sv.mod ? ` · mod: ${tidy(sv.mod.split('/').pop())}` : ''}`)),
          h('div', { class: 'ar-save-actions' },
            amHost() && running ? h('button', { class: 'ar-btn small', onclick: run(async () => {
              if (!confirm('Load this save? The game jumps to that moment for everyone.')) return;
              await sess().load(sv.id); close(); toast('Loaded');
            }) }, 'Load') : null,
            !S.host ? h('button', { class: 'ar-btn small', onclick: run(async () => { close(); await continueFrom(sv.id, sv.rom, sv); }) }, 'Play from here') : null,
            mine && sv.kind !== 'manual' ? h('button', { class: 'ar-btn small ghost', title: 'Keep it: checkpoints are replaced over time', onclick: run(async () => {
              await fetch(`/api/arcade/saves/${sv.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ keep: true }) });
              draw();
            }) }, 'Keep') : null,
            mine || ctx.me.isAdmin ? h('button', { class: 'ar-btn small ghost', title: 'Delete', onclick: run(async () => {
              if (!confirm('Delete this save?')) return;
              await fetch(`/api/arcade/saves/${sv.id}`, { method: 'DELETE' });
              draw();
            }) }, icon('trash', 14)) : null)));
      }
    };
    draw();
  }

  // ---------- the library + loading a game ----------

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

  let pickerMod = null; // { name, path?, bytes } applied to the next game launched
  let pickerTap = false; // plug a Multitap into the next game even if it isn't a known multitap game
  async function launch(file, romPath) {
    let bytes = file.bytes;
    let title = tidy(file.name);
    let mod = '';
    if (pickerMod) {
      if (/\.zip$/i.test(file.name)) throw new Error('Unzip the game to apply a mod to it');
      bytes = applyPatch(bytes, pickerMod.bytes, pickerMod.name);
      title += ` (${tidy(pickerMod.name)})`;
      mod = pickerMod.path ?? '';
      if (!mod) romPath = null; // a mod from your computer: nobody else could rebuild this game
    }
    await startHosting({ name: file.name, bytes }, { title, rom: romPath, mod, multitap: pickerTap || MULTITAP_RE.test(title) });
  }

  /** Host a game from a save: the same ROM (and mod), put in that moment. */
  async function continueFrom(saveId, rom, save = null) {
    save ??= (await listSaves(rom)).find((s) => s.id === saveId);
    if (!save) throw new Error('That save is gone');
    const [{ file, title }, bytes] = await Promise.all([gameFiles(save.rom, save.mod), fetchState(save.id)]);
    await startHosting(file, { title, rom: save.rom, mod: save.mod, save: save.id, multitap: save.tap || MULTITAP_RE.test(title) }, bytes);
  }

  // ---------- PC games ----------
  const canLaunch = () => typeof window.desktop?.launchGame === 'function';
  /** Open the game on this computer (desktop app only). */
  async function openGame(g) {
    if (!canLaunch()) return false;
    const r = await window.desktop.launchGame(g.id, g.exe);
    if (r?.ok) { toast(r.already ? `${g.title} is already open` : `Starting ${g.title}…`); return true; }
    if (r?.reason && r.reason !== 'cancelled') fail(r.reason);
    return false;
  }
  async function playPc(g) {
    if (canLaunch() && !(await openGame(g))) return; // cancelled finding the program: don't announce it
    await ctx.send(S.pc ? { t: 'pcJoin' } : { t: 'pcStart', game: g.id });
  }
  function pcTile(g) {
    const live = S.pc?.game === g.id;
    return h('div', { class: 'ar-tile', role: 'button', tabIndex: 0, title: canLaunch() ? `Click to play ${g.title}` : `Click to show everyone you're playing ${g.title}`, onclick: run(() => playPc(g)) },
      h('div', { class: 'ar-cover', style: { background: `linear-gradient(135deg, hsl(${g.hue} 75% 45%), hsl(${(g.hue + 330) % 360} 70% 22%))` } },
        h('span', { class: 'ar-cover-sys' }, g.sys),
        h('span', { class: 'ar-cover-title' }, g.title),
        h('span', { class: 'ar-play' }, icon('play', 28))),
      h('div', { class: 'ar-tile-name' }, g.title),
      h('div', { class: 'ar-tile-sub' }, live ? `${S.pc.players.length} playing now` : canLaunch() ? 'Opens on your computer' : 'Runs on your computer'));
  }
  /*
   * Playing it inside Campfire (desktop app 1.5+, Windows): the game still runs as its own program, but
   * its window is kept over the stage (.ar-pcdock-area), without its border. The page sends where that
   * area is whenever it changes; the app follows the window itself as it moves.
   */
  const canDock = () => !!window.desktop?.canDock && typeof window.desktop.dockGame === 'function';
  let docked = null; // the PC game docked here
  let dockObs = null;
  const sendDock = () => {
    const el = stage.querySelector('.ar-pcdock-area');
    if (!docked || !el) return null;
    const r = el.getBoundingClientRect();
    return window.desktop.dockGame(docked, r.width > 40 && r.height > 40 ? { x: r.left, y: r.top, width: r.width, height: r.height } : null).catch(() => null);
  };
  async function dockHere(g) {
    if (!(await openGame(g))) return; // starts it if it isn't running
    docked = g.id;
    pcKey = '';
    renderPc();
    const r = await sendDock(); // the app waits for the game's window to appear
    if (docked === g.id && !r?.ok) {
      undockHere();
      pcKey = '';
      if (S.pc) renderPc();
      if (r?.reason && r.reason !== 'cancelled') fail(r.reason);
    }
  }
  function undockHere() {
    dockObs?.disconnect();
    dockObs = null;
    if (!docked) return;
    const id = docked;
    docked = null;
    window.desktop.undockGame(id).catch(() => {});
  }
  const onDockResize = () => { sendDock(); };
  window.addEventListener('resize', onDockResize);
  const offUndocked = window.desktop?.onGameUndocked?.(({ id }) => {
    if (id !== docked) return;
    undockHere();
    pcKey = '';
    if (S.pc && !S.host) renderPc();
  });
  // Closing the game on this computer takes you out of the session.
  const offGameExit = window.desktop?.onGameExit?.(({ id, quick }) => {
    if (id === docked) { undockHere(); pcKey = ''; if (S.pc && !S.host) renderPc(); }
    if (quick || S.pc?.game !== id || !S.pc.players.includes(me)) return;
    send({ t: 'pcLeave' });
  });
  let pcKey = '';
  function renderPc() {
    const g = pcGame(S.pc.game) ?? { title: S.pc.title, hue: 200, sys: 'PC' };
    const key = JSON.stringify([S.pc, canLaunch(), docked]);
    if (pcKey === key && stage.querySelector('.ar-pc, .ar-pcdock')) return;
    pcKey = key;
    const mine = S.pc.players.includes(me);
    if (mine && docked === g.id) {
      // Docked: the stage is the game, with a slim bar above it.
      dockObs?.disconnect();
      stage.innerHTML = '';
      const area = h('div', { class: 'ar-pcdock-area' }, h('span', null, `Starting ${g.title}…`));
      stage.append(h('div', { class: 'ar-pcdock' },
        h('div', { class: 'ar-pcdock-bar' },
          h('b', null, g.title),
          h('span', { class: 'ar-pcdock-who', title: S.pc.players.map((u) => (u === me ? 'You' : name(u))).join(', ') }, S.pc.players.map((u) => avatar(ctx.user(u), 22))),
          h('span', { class: 'ar-sub small ar-pcdock-tip' }, 'Click the game to play it; click anywhere else in Campfire to chat.'),
          h('button', { class: 'ar-btn ghost', title: 'Back to its own window', onclick: () => { undockHere(); pcKey = ''; renderPc(); } }, 'Pop out'),
          h('button', { class: 'ar-btn ghost', onclick: () => { undockHere(); send({ t: 'pcLeave' }); } }, 'I’m done')),
        area));
      dockObs = new ResizeObserver(onDockResize);
      dockObs.observe(area);
      return;
    }
    const where = h('span', { class: 'ar-sub small' });
    if (canLaunch()) {
      window.desktop.gameInfo(g.id).then((i) => {
        where.innerHTML = '';
        where.append(i?.path ? `Opens ${i.path} ` : 'You’ll be asked where the game is the first time. ',
          h('button', { class: 'ar-link', onclick: run(async () => { if (await window.desktop.pickGame(g.id, g.exe)) { pcKey = ''; renderPc(); } }) }, i?.path ? 'Change' : 'Find it now'));
      }).catch(() => {});
    }
    stage.innerHTML = '';
    stage.append(h('div', { class: 'ar-pc' },
      h('div', { class: 'ar-pc-cover', style: { background: `linear-gradient(135deg, hsl(${g.hue} 75% 45%), hsl(${(g.hue + 330) % 360} 70% 22%))` } },
        h('span', { class: 'ar-cover-sys' }, g.sys),
        h('div', { class: 'ar-pc-title' }, g.title),
        h('div', { class: 'ar-pc-live' }, h('span', { class: 'ar-pc-dot' }), `Playing now · started ${ago(S.pc.startedAt)}`)),
      g.blurb ? h('p', { class: 'ar-sub' }, g.blurb) : null,
      h('div', { class: 'ar-pc-players' }, S.pc.players.map((u) => h('div', { class: `ar-pc-player ${u === me ? 'mine' : ''}` }, avatar(ctx.user(u), 32), h('span', null, u === me ? 'You' : name(u))))),
      h('div', { class: 'ar-row' },
        mine
          ? [canDock() ? h('button', { class: 'btn btn-primary', title: 'The game’s window goes in here, in place of this page', onclick: run(() => dockHere(g)) }, 'Play inside Campfire') : null,
            canLaunch() ? h('button', { class: canDock() ? 'ar-btn ghost' : 'btn btn-primary', onclick: run(() => openGame(g)) }, canDock() ? 'Open in its own window' : `Open ${g.title}`) : null,
            h('button', { class: 'ar-btn ghost', onclick: () => send({ t: 'pcLeave' }) }, 'I’m done'),
            h('button', { class: 'ar-btn danger', title: 'End it for everyone', onclick: () => send({ t: 'pcEnd' }) }, 'End')]
          : h('button', { class: 'btn btn-primary', onclick: run(() => playPc(g)) }, canLaunch() ? 'Join · open the game' : 'Join')),
      canLaunch() ? where : h('p', { class: 'ar-sub small' }, `Start ${g.title} yourself. In the Campfire desktop app, Join opens it for you.`),
      g.how ? h('div', { class: 'ar-pc-how' }, h('b', null, `${g.together ?? 'Playing together'}: `), g.how) : null,
      g.get ? h('p', { class: 'ar-sub small' }, 'Don’t have it yet? ', h('a', { href: g.get, target: '_blank', rel: 'noopener' }, `Get ${g.sys.replace(/^PC · /, '')}`), ' (free; bring your own ROM).') : null));
  }

  function renderPicker() {
    stage.innerHTML = '';
    const grid = h('div', { class: 'ar-tiles' }, h('div', { class: 'ar-sub' }, 'Loading the library…'));
    const mods = h('div', { class: 'ar-mods' });
    const modLabel = h('span', { class: 'ar-file-name' });
    const drawModLabel = () => { modLabel.textContent = pickerMod ? `Mod: ${pickerMod.name}` : ''; };
    let library = [];
    let savesByRom = new Map();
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
    const tap = h('input', { type: 'checkbox', checked: pickerTap, onchange: () => { pickerTap = tap.checked; } });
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
        mods.append(h('button', { class: `ar-chip ${pickerMod?.path === f.path ? 'on' : ''}`, title: f.path, onclick: () => guard(async () => { pickerMod = await fetchShared(f); drawModLabel(); drawMods(); }) }, tidy(f.name)));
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
          h('div', { class: 'ar-sub' }, 'Host one from your computer below and it appears here for everyone.')));
        return;
      }
      for (const f of roms) {
        const title = tidy(f.name);
        const p = plays[f.path];
        const saves = savesByRom.get(f.path) ?? [];
        const sub = p ? `${name(p.by)} played ${ago(p.at)}` : f.addedBy ? `Added by ${name(f.addedBy)}` : 'In Shared Files';
        const hh = hue(title);
        const cover = saves.find((s) => s.thumb);
        grid.append(h('div', {
          class: 'ar-tile', role: 'button', tabIndex: 0, title: `${f.path}\nClick to start a new game`,
          onclick: () => guard(async () => launch(await fetchShared(f), f.path)),
        },
        h('div', { class: 'ar-cover', style: { background: cover ? `center / cover url("/api/arcade/saves/${cover.id}/thumb")` : `linear-gradient(135deg, hsl(${hh} 55% 32%), hsl(${(hh + 40) % 360} 60% 16%))` } },
          h('span', { class: 'ar-cover-sys' }, 'SNES'),
          cover ? null : h('span', { class: 'ar-cover-title' }, title),
          h('span', { class: 'ar-play' }, icon('play', 28))),
        h('div', { class: 'ar-tile-name' }, title),
        h('div', { class: 'ar-tile-sub' }, sub),
        saves.length ? h('div', { class: 'ar-tile-saves' },
          h('button', { class: 'ar-btn small', title: `Continue from the latest save (${ago(saves[0].at)})`, onclick: (e) => { e.stopPropagation(); guard(() => continueFrom(saves[0].id, f.path, saves[0])); } }, 'Continue'),
          h('button', { class: 'ar-btn small ghost', onclick: (e) => { e.stopPropagation(); openSaves(f.path, title); } }, `Saves (${saves.length})`)) : null));
      }
    };

    const load = () => Promise.all([getLibrary(true), listSaves().catch(() => [])]).then(([lib, saves]) => {
      library = lib;
      savesByRom = new Map();
      for (const s of saves) { if (!savesByRom.has(s.rom)) savesByRom.set(s.rom, []); savesByRom.get(s.rom).push(s); }
      drawTiles();
      drawMods();
    }).catch(() => { grid.innerHTML = ''; grid.append(h('div', { class: 'ar-sub' }, 'Couldn\'t load the library.')); });
    renderPicker.refresh = drawTiles;
    load();
    drawModLabel();

    stage.append(h('div', { class: 'ar-picker' },
      h('div', { class: 'ar-lib-head' }, h('h2', null, 'Arcade'), h('span', { class: 'ar-sub' }, 'Click a game to host it. It runs on your computer and streams to everyone here. Anyone can sit at a controller, and the console can be handed to someone else mid-game.')),
      grid,
      h('h3', null, 'PC games'),
      h('div', { class: 'ar-tiles' }, PC_GAMES.map((g) => pcTile(g))),
      h('p', { class: 'ar-sub small' }, 'These run on each player\u2019s own computer. The Arcade shows who\u2019s playing, and the desktop app can start the game for you.'),
      h('h3', null, 'Mods (ROM hacks)'),
      mods,
      h('h3', null, 'More than 2 players'),
      h('label', { class: 'ar-check' }, tap, 'Plug in a Multitap (the SNES 4-player adapter): 5 controllers instead of 2'),
      h('p', { class: 'ar-sub small' }, 'Only games made for it use players 3-5 (Secret of Mana, Super Bomberman, NBA Jam…). Those get it automatically.'),
      h('h3', null, 'Host from your computer'),
      h('div', { class: 'ar-row' },
        h('button', { class: 'btn btn-primary', onclick: () => romInput.click() }, 'Choose game…'),
        h('label', { class: 'ar-check' }, save, 'Add it to the library (Shared Files › Games)'),
        romInput, patchInput),
      h('div', { class: 'ar-row' }, modLabel),
      h('p', { class: 'ar-sub small' }, 'SNES games: .sfc / .smc (or zipped). Mods: .ips / .bps patches. Use your own game dumps.')));
  }

  // ---------- hosting ----------
  let starting = false;
  const hostChanged = () => { renderTop(); renderFoot(); };
  /** game: { title, rom, mod, save } */
  async function startHosting(file, game, saveBytes = null) {
    starting = true;
    try { await ctx.send({ t: 'host', title: game.title, rom: game.rom, mod: game.mod, save: game.save, multitap: !!game.multitap }); } catch (e) { starting = false; throw e; }
    stage.innerHTML = '';
    const s = new HostSession(ctx.module.id, me, S, game);
    starting = false;
    s.onChange = hostChanged;
    s.attach(stage);
    await s.boot(file, saveBytes);
  }
  async function stopHosting() {
    const s = sess();
    if (s?.canSave && s.arcade && !s.takingOver) { try { await s.save('auto'); } catch { /* stop anyway */ } }
    ctx.send({ t: 'unhost' }).catch(fail);
    s?.end();
  }

  /** The console is being handed to us: load the game and the save, then take over. */
  let takeoverFor = null;
  async function takeover(p) {
    takeoverFor = p.save;
    try {
      const host = S.host;
      const save = (await listSaves(host.rom)).find((s) => s.id === p.save);
      if (!save) throw new Error('The handoff save is gone');
      const [{ file }, bytes] = await Promise.all([gameFiles(save.rom, save.mod), fetchState(save.id)]);
      if (S.pending?.save !== p.save) return; // called off meanwhile
      const s = new HostSession(ctx.module.id, me, S, { rom: host.rom, mod: host.mod, title: host.title, multitap: !!host.multitap });
      s.takingOver = true;
      s.onChange = hostChanged;
      s.attach(stage, { hidden: true }); // runs out of sight behind the old host's picture until it's ours
      await s.boot(file, bytes);
      if (s.ended) return;
      await ctx.send({ t: 'takeover' });
    } catch (e) {
      if (sess()?.takingOver) sess().end();
      ctx.send({ t: 'handoffCancel', reason: e.message }).catch(() => {});
      fail(e);
    } finally { takeoverFor = null; }
  }

  // ---------- watching / playing as a guest ----------
  function renderGuest() {
    if (guest?.hostId === S.host.userId) return;
    teardownGuest();
    stage.innerHTML = '';
    const video = h('video', { class: 'ar-video', autoplay: true, playsInline: true });
    const wait = h('div', { class: 'ar-wait' }, `Connecting to ${name(S.host.userId)}'s game…`);
    const soundBtn = h('button', { class: 'ar-btn ar-sound', hidden: true, onclick: () => { video.muted = false; video.play().catch(() => {}); soundBtn.hidden = true; } }, 'Click for sound');
    const pausedEl = h('div', { class: 'ar-guest-paused', hidden: true }, h('div', { class: 'ar-paused-title' }, 'Paused'), h('div', { class: 'ar-sub' }, `${name(S.host.userId)} stepped away. Press Take over to carry on yourself.`));
    stage.append(video, wait, soundBtn, pausedEl);
    guest = { pc: null, hostId: S.host.userId, video, dc: null, rtt: null, pausedEl };
    mix.reapply();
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
      trackPc(pc, 'arcade', from);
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
    if (data.rsr) { const res = rsWait.get(data.rsr.seq); rsWait.delete(data.rsr.seq); res?.(data.rsr); return; }
    if (!amHost()) onGuestSignal(from, data); // the host's own game session handles its side
  };
  state.socket.on('mod:signal', onSignal);
  const onPresence = ({ id }) => { if (id === ctx.module.id) renderTop(); };
  state.socket.on('mod:presence', onPresence);

  function teardownGuest() {
    if (!guest) return;
    clearInterval(guest.retry);
    guest.pc?.close();
    guest = null;
  }

  // ---------- your controller (everyone, host included) ----------
  let keyMask = 0, padMask = 0, sentMask = -1, lastSend = 0;
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable;
  const onKey = (e) => {
    const k = keyButton(e.code);
    if (!mySeat() || typing(e) || k === undefined) return;
    if (!root.isConnected || !root.offsetParent || document.querySelector('.ar-modal')) return;
    e.preventDefault();
    const bit = 1 << k;
    keyMask = e.type === 'keydown' ? keyMask | bit : keyMask & ~bit;
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  const onBlur = () => { if (!sess()) keyMask = 0; }; // the host's game frame taking focus isn't leaving
  window.addEventListener('blur', onBlur);

  function pollPad() {
    padMask = controlsOpen() ? 0 : controllerMask(); // nothing reaches the game while binding
  }
  function sendInput(mask) {
    const dc = guest?.dc;
    if (!dc || dc.readyState !== 'open') return;
    const t = performance.now();
    // On every change, and again every 100 ms (the channel may drop a packet: never a stuck button).
    if (mask !== sentMask || t - lastSend > 100) {
      dc.send(JSON.stringify({ b: mask }));
      sentMask = mask;
      lastSend = t;
    }
  }
  let raf = 0;
  const loop = () => {
    pollPad();
    const mask = mySeat() ? keyMask | padMask | touchMask : 0;
    const s = sess();
    if (s && amHost() && !s.takingOver) s.applyMask(me, mask);
    else sendInput(mask);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  // Stats line: round trip for guests, who's connected for the host. Also ticks the turn timer.
  const statTimer = setInterval(async () => {
    const left = side.querySelector('.ar-now[data-left="1"]');
    if (left) left.textContent = timeLeft();
    if (guest?.dc?.readyState === 'open') guest.dc.send(JSON.stringify({ ping: performance.now() }));
    if (guest?.pc) {
      let fps = 0;
      try { (await guest.pc.getStats()).forEach((r) => { if (r.type === 'inbound-rtp' && r.kind === 'video') fps = r.framesPerSecond ?? 0; }); } catch { /* fine */ }
      renderFoot(`${guest.rtt != null ? `${Math.round(guest.rtt)} ms` : '…'} · ${Math.round(fps)} fps`);
    } else if (sess()?.arcade && !sess().takingOver) {
      const n = sess().connectedCount();
      renderFoot(`streaming to ${n} ${n === 1 ? 'friend' : 'friends'}`);
    }
  }, 1000);

  // ---------- state ----------
  function apply() {
    // A docked game goes back to its own window when the session ends, I leave it, or a console starts.
    if (docked && (S.host || S.pc?.game !== docked || !S.pc.players.includes(me))) undockHere();
    renderTop();
    renderNotice();
    renderSide();
    if (!S.host || (!editing && JSON.stringify([S.host?.userId, S.watches]) !== toolsKey)) {
      if (finder && S.host?.userId !== JSON.parse(toolsKey || '[]')[0]) finder = null; // the console moved: start again
      renderTools();
    }
    if (!S.host && S.pc) {
      if (!sess()?.takingOver) sess()?.end();
      teardownGuest();
      renderPc();
    } else if (!S.host) {
      if (!sess()?.takingOver) sess()?.end();
      teardownGuest();
      if (!stage.querySelector('.ar-picker')) renderPicker(); else renderPicker.refresh?.();
    } else if (amHost()) {
      teardownGuest();
      const s = sess();
      if (s?.takingOver) s.tookOver();
      if (!s && !starting) ctx.send({ t: 'unhost' }).catch(() => {}); // reloaded: that game is gone
      else if (s && (s.stage !== stage || s.dock.classList.contains('parked'))) { stage.innerHTML = ''; s.onChange = hostChanged; s.attach(stage); }
    } else {
      renderGuest();
      if (guest) guest.pausedEl.hidden = !S.host.paused;
      if (S.pending?.to === me && takeoverFor !== S.pending.save && !sess()) takeover(S.pending);
    }
    renderFoot();
  }
  ctx.onOp((op) => {
    if (op.t === 'state') {
      const wasP1 = S.seats?.[1];
      S = op;
      apply();
      if (S.seats[1] === me && wasP1 !== me && S.relay.mode !== 'off') toast('Your turn on P1!');
    } else if (op.t === 'hud') { S.hud = op.hud; renderSide(); }
    else if (op.t === 'event') { S.events = [...(S.events ?? []).slice(-19), op.e]; renderSide(); }
  });
  // Clicking anywhere in the arcade wakes the host's game audio (browsers want a click first).
  root.addEventListener('pointerdown', () => { sess()?.arcade?.resumeAudio(); });

  apply();

  return {
    destroy() {
      // Hosting: don't end the game, pause it and keep our place in the activity.
      const s = sess();
      let keepJoined = false;
      if (s && !s.ended && !s.takingOver) { s.pause({ away: true }); s.detach(); s.onChange = () => {}; keepJoined = true; } else if (amHost()) ctx.send({ t: 'unhost' }).catch(() => {});
      if (S.pc?.players.includes(me)) keepJoined = true; // still racing in the other window
      offGameExit?.();
      offUndocked?.();
      undockHere(); // leaving the Arcade: the game goes back to its own window
      window.removeEventListener('resize', onDockResize);
      mix.remove();
      window.removeEventListener('message', onEmuAudio);
      teardownGuest();
      cancelAnimationFrame(raf);
      clearInterval(statTimer);
      state.socket.off('mod:signal', onSignal);
      state.socket.off('mod:presence', onPresence);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
      document.querySelector('.ar-modal')?.remove();
      root.remove();
      return { keepJoined };
    },
  };
}

function tidy(name) {
  return name.replace(/\.[^.]{1,5}$/, '').replace(/[_]+/g, ' ').replace(/\s*[([](?:U|USA|E|Europe|J|Japan|!|[a-z]{1,3}\d?)[)\]]/gi, '').trim();
}
