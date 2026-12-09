/* DOS Games host page: the game picker, the LAN, and js-dos (vendored in jsdos/, see SOURCE.txt).
 *
 * Runs inside the Campfire "DOS Games" activity's iframe as /dos/index.html?m=<activity id>.
 *
 * Games: .zip files of a game's folder, or .jsdos bundles (a zip with .jsdos/dosbox.conf), from
 * Shared Files (everyone has them) or from this computer (kept in IndexedDB). Before a game boots
 * its DOSBox config gets IPX switched on; a plain zip gets a config of our own that mounts it as C:.
 * Downloads from Shared Files are kept in the browser cache, so a game is fetched once.
 * Whatever the game writes (saves, setup) is kept per game in IndexedDB through js-dos's
 * fsChanges hooks.
 *
 * LAN: the page keeps a WebSocket to /dosnet (server/src/dosnet.js), which tells it who is
 * hosting what, and carries the IPX packets. js-dos is given `sharedNet`, our stand-in for its
 * WebRTC-NET network: sendBinary/recvBinary over that socket. The host's DOSBox runs the IPX
 * server; everyone else's connects to the host's peer id.
 *
 * The Campfire activity talks to this page with postMessage (same origin only):
 *   in:  {dos: 'pause', paused}  - out of sight: pause, unless it's a LAN game (friends are playing)
 *   window.dosAudio.set(volume, muted) / .level() - the Campfire mixer's strip for the game
 *   out: {dos: 'state', playing, lan} - so the activity can keep the game alive when you look away
 *   window.gamecast - for streaming the game to friends (public/js/activities/gamecast.js):
 *     .stream() the picture and sound as a MediaStream, once a game is running
 *     .input(msg) a friend's mouse or keys: {m: [type 0 move|1 down|2 up, button, x, y, mods]}
 *                 (x, y from 0 to 1 across the picture) or {k: [type 0 down|1 up, keyCode, key, mods, code]}
 *     .title()  the game's name
 */
(() => {
'use strict';

// js-dos keeps its sound to itself. To stream it, everything this page connects to the speakers
// is also connected to a stream output (one per AudioContext), before js-dos is loaded.
const castOuts = new Map(); // AudioContext -> MediaStreamAudioDestinationNode
{
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const out = connect.call(this, dest, ...rest);
    if (dest instanceof AudioDestinationNode) {
      let tap = castOuts.get(this.context);
      if (!tap) castOuts.set(this.context, (tap = this.context.createMediaStreamDestination()));
      try { connect.call(this, tap, ...rest); } catch { /* not this one */ }
    }
    return out;
  };
}
// Everything stays inside this function: js-dos.js is a classic script with globals of its own ($, h, …).
const $ = (id) => document.getElementById(id);
const moduleId = Number(new URLSearchParams(location.search).get('m')) || 0;
const PREFIX = '/dos/jsdos/emulators/';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
const mb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(n >= 104857600 ? 0 : 1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const prettyName = (file) => file.replace(/\.(zip|jsdos)$/i, '').replace(/_/g, ' ');

// ---------- storage ----------
const dbReady = new Promise((resolve, reject) => {
  const req = indexedDB.open('campfire-dos', 1);
  req.onupgradeneeded = () => {
    req.result.createObjectStore('games'); // name -> { blob, name, size, added }
    req.result.createObjectStore('saves'); // game key -> Uint8Array (js-dos's changes bundle)
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
async function idb(store, mode, fn) {
  const db = await dbReady;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
async function localGames() {
  const db = await dbReady;
  return new Promise((resolve, reject) => {
    const out = [];
    const req = db.transaction('games').objectStore('games').openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return resolve(out.sort((a, b) => a.name.localeCompare(b.name)));
      out.push(c.value);
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

// ---------- the LAN socket ----------
const lan = { ws: null, peerId: 0, me: 0, state: null, inbox: [], up: false, retry: 0 };
const inLan = () => !!lan.state?.players.some((p) => p.peerId === lan.peerId);
const hosting = () => lan.state?.host === lan.peerId;

function connectLan() {
  if (!moduleId) return;
  const ws = new WebSocket(`wss://${location.host}/dosnet?m=${moduleId}`);
  ws.binaryType = 'arraybuffer';
  lan.ws = ws;
  ws.onopen = () => { lan.up = true; lan.retry = 0; };
  ws.onmessage = (e) => {
    if (typeof e.data !== 'string') {
      const b = new Uint8Array(e.data);
      if (b.length < 5) return;
      const from = new DataView(e.data).getUint32(0, true);
      if (lan.inbox.length < 4096) lan.inbox.push({ data: b.slice(4), peerId: from });
      return;
    }
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    if (m.t === 'hello') { lan.peerId = m.peerId; lan.me = m.me; }
    else if (m.t === 'lan') onLanState(m.lan);
    else if (m.t === 'gone') net.connected.delete(m.peerId);
  };
  ws.onclose = () => {
    lan.up = false;
    if (lan.ws !== ws) return;
    if (game?.mode && game.mode !== 'solo') return showBanner('Lost the connection to Campfire, so the LAN game is over.', true);
    lan.state = null;
    renderLan();
    setTimeout(connectLan, Math.min(15000, 1000 * 2 ** lan.retry++));
  };
}
const lanSend = (obj) => { if (lan.ws?.readyState === 1) lan.ws.send(JSON.stringify(obj)); };

function onLanState(state) {
  const wasIn = inLan();
  lan.state = state;
  if (game?.mode === 'join' && wasIn && !inLan()) showBanner('The host ended the LAN game.', true);
  renderLan();
  renderHud();
  tell();
}

/* js-dos's network, as it calls it (see emulators.js: sendBinary/recvBinary/wait/disconnect). */
const net = {
  peerId: 0,
  connected: new Set(),
  stats: { sent: 0, recv: 0 }, // packets, for a look in the console (window.dosNet)
  wait() {},
  registerAlias: async () => {},
  unregisterAlias() {},
  queryAliases: async () => [],
  sendBinary(data, peerId) {
    if (lan.ws?.readyState !== 1) return 0;
    if (lan.ws.bufferedAmount > 1048576) return 0; // js-dos tries again in a moment
    const b = new Uint8Array(4 + data.length);
    new DataView(b.buffer).setUint32(0, peerId, true);
    b.set(data, 4);
    lan.ws.send(b);
    net.stats.sent++;
    net.connected.add(peerId);
    return data.length;
  },
  recvBinary() {
    const m = lan.inbox.shift();
    if (m) { net.connected.add(m.peerId); net.stats.recv++; }
    return m ?? null;
  },
  disconnect(peerId) { net.connected.delete(peerId); },
  shutdown() {},
};

window.dosNet = net;

// ---------- menu ----------
let sharedGames = null;
let joinPick = false; // picking which of your games to join with (the host's came from their own computer)

function show(panel) {
  for (const id of ['menu', 'loading', 'error']) $(id).hidden = id !== panel;
}

function renderLan() {
  const box = $('lan-box');
  const s = lan.state;
  $('foot').hidden = !!s;
  if (!moduleId) { box.hidden = true; return; }
  box.hidden = false;
  const text = $('lan-text');
  const acts = $('lan-actions');
  text.textContent = '';
  acts.textContent = '';
  if (!s) {
    text.append(lan.up ? 'Nobody is hosting. Pick a game below and press HOST LAN: everyone here can join.' : 'Connecting…');
    joinPick = false;
    renderJoinPick();
    return;
  }
  const host = s.players[0];
  text.append(h('b', {}, host?.name ?? 'Someone'), ' is hosting ', h('b', {}, s.game.name), ` · ${s.players.length} in the game: `,
    s.players.map((p) => p.name).join(', '));
  if (!inLan()) {
    acts.append(h('button', { class: 'btn go', onclick: joinLan }, `JOIN ${s.game.name.toUpperCase()}`));
    if (!s.game.path) acts.append(h('span', { class: 'dim' }, 'Their copy is on their computer: you pick yours.'));
  }
  renderJoinPick();
}

function renderJoinPick() {
  $('join-pick').hidden = !joinPick || !lan.state;
  if (joinPick && lan.state) $('join-pick-text').textContent = `Which of your games is ${lan.state.game.name}? Press JOIN WITH THIS on it.`;
  renderLists();
}

function gameRow(g, src) {
  const acts = h('span', { class: 'acts' });
  const pick = (mode) => () => launch(src === 'shared' ? { kind: 'shared', ...g } : { kind: 'local', ...g }, mode);
  if (joinPick && lan.state) {
    acts.append(h('button', { class: 'btn go', onclick: pick('join') }, 'JOIN WITH THIS'));
  } else {
    acts.append(h('button', { class: 'btn', onclick: pick('solo') }, 'PLAY'));
    if (moduleId && !lan.state) acts.append(h('button', { class: 'btn lan', onclick: pick('host'), title: 'Start a LAN game everyone here can join' }, 'HOST LAN'));
    if (src === 'local') {
      acts.append(h('button', { class: 'btn warn', title: 'Remove it from this computer (its saves stay)', onclick: async () => {
        if (!confirm(`Remove ${g.name} from this computer? Its saves stay.`)) return;
        await idb('games', 'readwrite', (s) => s.delete(g.name));
        renderLists();
      } }, 'X'));
    }
  }
  const folder = src === 'shared' ? g.path.split('/').slice(0, -1).join('/') : 'this computer';
  return h('div', { class: 'item' },
    h('span', { class: 'name', title: g.path ?? g.name }, prettyName(g.name)),
    h('span', { class: 'where' }, folder || 'Shared Files'),
    h('span', { class: 'size' }, mb(g.size)),
    acts);
}

async function renderLists() {
  const sl = $('shared-list');
  sl.textContent = '';
  if (!sharedGames) sl.append(h('div', { class: 'dim' }, 'Looking…'));
  else if (!sharedGames.length) sl.append(h('div', { class: 'dim' }, 'None yet. Upload a game\'s folder as a .zip (or a .jsdos bundle) to Shared Files.'));
  else for (const g of sharedGames) sl.append(gameRow(g, 'shared'));
  const ll = $('local-list');
  const mine = await localGames().catch(() => []);
  ll.textContent = '';
  if (!mine.length) ll.append(h('div', { class: 'dim' }, 'None.'));
  for (const g of mine) ll.append(gameRow(g, 'local'));
}

async function loadShared() {
  try {
    const r = await fetch('/api/shared/dosgames', { credentials: 'same-origin' });
    sharedGames = r.ok ? (await r.json()).results : [];
  } catch { sharedGames = []; }
  renderLists();
}

function joinLan() {
  const s = lan.state;
  if (!s) return;
  if (s.game.path) {
    const g = sharedGames?.find((x) => x.path === s.game.path);
    return launch({ kind: 'shared', name: s.game.path.split('/').pop(), path: s.game.path, size: g?.size ?? s.game.size, mtime: g?.mtime ?? 0 }, 'join');
  }
  joinPick = true;
  renderJoinPick();
}
$('join-cancel').addEventListener('click', (e) => { e.preventDefault(); joinPick = false; renderJoinPick(); });

$('pick').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (!/\.(zip|jsdos)$/i.test(f.name)) return alert('Pick a .zip of the game\'s folder, or a .jsdos bundle.');
  try {
    await idb('games', 'readwrite', (s) => s.put({ blob: f, name: f.name, size: f.size, added: Date.now() }, f.name));
  } catch (err) {
    console.warn('dos: could not keep the game', err);
    return launch({ kind: 'local', blob: f, name: f.name, size: f.size }, 'solo');
  }
  renderLists();
});
$('reload').addEventListener('click', () => location.reload());

// ---------- loading a game ----------
function progress(text, frac) {
  $('load-text').textContent = text;
  $('load-bar').style.width = `${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%`;
}

async function fetchShared(g) {
  const url = `/shared/dl/${g.path.split('/').map(encodeURIComponent).join('/')}`;
  const key = `${url}?v=${g.mtime ?? 0}-${g.size ?? 0}`;
  let cache = null;
  try { cache = await caches.open('campfire-dos-games'); } catch { /* no Cache Storage */ }
  const hit = await cache?.match(key);
  if (hit) { progress('Loading from this computer…', 1); return new Uint8Array(await hit.arrayBuffer()); }
  const r = await fetch(url, { credentials: 'same-origin' });
  if (!r.ok) throw new Error(r.status === 404 ? `${g.path} isn't in Shared Files any more.` : `Download failed (${r.status})`);
  const total = Number(r.headers.get('content-length')) || g.size || 0;
  const reader = r.body.getReader();
  const parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    progress(`Downloading ${prettyName(g.name)}… ${mb(got)}${total ? ` of ${mb(total)}` : ''}`, total ? got / total : 0);
  }
  const bytes = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { bytes.set(p, o); o += p.length; }
  if (cache) {
    // Keep only the newest copy of each game.
    for (const req of await cache.keys()) if (req.url.includes(url + '?')) await cache.delete(req);
    await cache.put(key, new Response(bytes)).catch(() => {});
  }
  return bytes;
}

let emuLoaded = null;
function loadEmulators() {
  emuLoaded ??= new Promise((resolve, reject) => {
    // js-dos sees #emulators-js and uses this copy instead of loading its own.
    const s = document.createElement('script');
    s.id = 'emulators-js';
    s.src = `${PREFIX}emulators.js`;
    s.onload = () => { window.emulators.pathPrefix = PREFIX; window.emulators.pathSuffix = ''; resolve(); };
    s.onerror = () => reject(new Error('Could not load the emulator'));
    document.head.append(s);
  });
  return emuLoaded;
}
let jsdosLoaded = null;
function loadJsDos() {
  jsdosLoaded ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = '/dos/jsdos/js-dos.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load js-dos'));
    document.head.append(s);
  });
  return jsdosLoaded;
}

/** File names in a zip, from its central directory (no unzipping). */
function zipNames(b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return [];
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const names = [];
  const dec = new TextDecoder('latin1');
  for (let n = 0; n < count && p + 46 <= b.length && dv.getUint32(p, true) === 0x02014b50; n++) {
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    names.push(dec.decode(b.subarray(p + 46, p + 46 + nl)).replace(/\\/g, '/'));
    p += 46 + nl + xl + cl;
  }
  return names;
}

const DOS_NAME = /^[A-Z0-9_\-~!#$%&]{1,8}(\.[A-Z0-9_\-~!#$%&]{1,3})?$/i;

/** A DOSBox config for a plain zip: mount it as C:, go into the game's folder, show what to run. */
function defaultConf(names) {
  const files = names.filter((n) => !n.endsWith('/'));
  const tops = new Set(files.map((n) => (n.includes('/') ? n.split('/')[0] : '')));
  const dir = tops.size === 1 && !tops.has('') && DOS_NAME.test([...tops][0]) ? [...tops][0] : '';
  const inDir = files.filter((n) => (dir ? n.startsWith(`${dir}/`) && n.split('/').length === 2 : !n.includes('/'))).map((n) => n.split('/').pop());
  const runnable = inDir.filter((n) => /\.(exe|com|bat)$/i.test(n) && !/^(install|setup|uninst|deice)/i.test(n));
  return [
    '[sdl]', 'autolock=false', '',
    '[dosbox]', 'machine=svga_s3', 'memsize=16', '',
    '[cpu]', 'core=auto', 'cputype=auto', 'cycles=auto', '',
    '[mixer]', 'rate=44100', 'blocksize=1024', 'prebuffer=20', '',
    '[sblaster]', 'sbtype=sb16', 'sbbase=220', 'irq=7', 'dma=1', 'hdma=5', 'oplmode=auto', '',
    '[ipx]', 'ipx=true', '',
    '[autoexec]', '@echo off', 'mount c .', 'c:', dir ? `cd ${dir}` : '', 'cls',
    'echo Campfire DOS. Type the game\'s program name and press Enter to start it.',
    runnable.length ? `echo Programs here: ${runnable.slice(0, 12).join(' ').toUpperCase()}` : 'dir /w',
    'echo.', '',
  ].join('\r\n');
}

/** The bundle's own config, with IPX networking switched on. */
function withIpx(conf) {
  const lines = conf.replace(/\r\n/g, '\n').split('\n');
  const sec = (l) => /^\s*\[([^\]]+)\]/.exec(l)?.[1].toLowerCase() ?? null;
  const ipxAt = lines.findIndex((l) => sec(l) === 'ipx');
  if (ipxAt >= 0) {
    let end = lines.findIndex((l, i) => i > ipxAt && sec(l));
    if (end < 0) end = lines.length;
    const setting = lines.findIndex((l, i) => i > ipxAt && i < end && /^\s*ipx\s*=/i.test(l));
    if (setting >= 0) lines[setting] = 'ipx=true';
    else lines.splice(ipxAt + 1, 0, 'ipx=true');
  } else {
    // [autoexec] runs to the end of the file, so the new section goes before it.
    const auto = lines.findIndex((l) => sec(l) === 'autoexec');
    lines.splice(auto >= 0 ? auto : lines.length, 0, '[ipx]', 'ipx=true', '');
  }
  return lines.join('\n');
}

async function prepare(bytes) {
  await loadEmulators();
  const cfg = await window.emulators.bundleConfig(bytes);
  const next = cfg
    ? { dosboxConf: withIpx(cfg.dosboxConf), jsdosConf: cfg.jsdosConf }
    : { dosboxConf: defaultConf(zipNames(bytes)), jsdosConf: { version: '8' } };
  return window.emulators.bundleUpdateConfig(bytes, next);
}

// ---------- playing ----------
let game = null; // { mode: solo|host|join, name, key, dos, ci }

let launching = false;
async function launch(src, mode) {
  if (game || launching) return;
  if (mode !== 'solo' && !lan.up) return alert('Not connected to Campfire right now, so no LAN. Try again in a moment.');
  if (mode === 'host' && lan.state) return alert('Someone is already hosting here: join their game instead.');
  if (mode === 'join' && !lan.state) return alert('That LAN game has ended.');
  joinPick = false;
  launching = true;
  show('loading');
  progress('Loading…', 0);
  try {
    let bytes;
    if (src.kind === 'shared') bytes = await fetchShared(src);
    else {
      const rec = src.blob ? src : await idb('games', 'readonly', (s) => s.get(src.name));
      if (!rec) throw new Error('That game isn\'t on this computer any more.');
      progress('Reading the game…', 0.3);
      bytes = new Uint8Array(await rec.blob.arrayBuffer());
    }
    if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error(`${src.name} isn't a zip file.`);
    progress('Setting up DOSBox…', 1);
    const bundle = await prepare(bytes);
    await loadJsDos();
    const name = prettyName(src.name);
    // Saves follow the game, wherever it was loaded from.
    const key = `save:${src.kind === 'shared' ? src.path : src.name}`;
    const opts = {
      url: URL.createObjectURL(new Blob([bundle], { type: 'application/zip' })),
      pathPrefix: PREFIX,
      theme: 'dark',
      autoStart: true,
      thinSidebar: true,
      noCloud: true,
      volume: mixMuted ? 0 : mixVolume,
      fsChanges: {
        urlToKey: () => key,
        pull: async (k) => (await idb('saves', 'readonly', (s) => s.get(k)).catch(() => null)) ?? null,
        push: (k, data) => idb('saves', 'readwrite', (s) => s.put(data, k)),
        delete: (k) => idb('saves', 'readwrite', (s) => s.delete(k)),
      },
      onEvent: (ev, ci) => { if (ev === 'ci-ready' && game) game.ci = ci; },
    };
    if (mode !== 'solo') {
      net.peerId = lan.peerId;
      net.connected.clear();
      lan.inbox.length = 0;
      opts.sharedNet = net;
      if (mode === 'host') {
        lanSend({ t: 'host', game: { name, path: src.kind === 'shared' ? src.path : null, size: src.size } });
        opts.startIpxServer = true;
      } else {
        lanSend({ t: 'join' });
        opts.connectIpxAddress = String(lan.state.host);
      }
    }
    game = { mode, name, key, dos: null, ci: null };
    document.body.classList.add('playing');
    show(null);
    game.dos = window.Dos($('dos'), opts);
    $('tips-game').textContent = tipFor(name);
    renderHud();
    tell();
  } catch (e) {
    console.error(e);
    if (mode !== 'solo') lanSend({ t: 'leave' });
    game = null;
    $('error-text').textContent = e?.message ?? String(e);
    show('error');
  } finally {
    launching = false;
  }
}

function tipFor(name) {
  const n = name.toLowerCase();
  // The bundles in Shared Files › DOS Games › Multiplayer (LAN) first, then the general cases.
  if (/^heretic/.test(n)) return 'Heretic (Doom Legacy): Multiplayer in its own menu, IPX. One person starts the game, the others join.';
  if (/quake/.test(n)) return 'Quake: Multiplayer → New Game (host) or Join a Game, then IPX. Mission packs: QUAKE -hipnotic or QUAKE -rogue.';
  if (/magic carpet/.test(n)) return 'Magic Carpet: Network game in its menu (IPX). Everyone picks the same game type.';
  if (/grand theft|gta/.test(n)) return 'GTA: Multiplayer in its menu, IPX. One person hosts, the others join.';
  if (/mechwarrior|mech2/.test(n)) return 'MechWarrior 2: NetMech is a separate program: quit to the C:\\ prompt and type NETB2.';
  if (/abuse/.test(n)) return 'Abuse: Networking in its menu (IPX). One person starts a server, the others join it.';
  if (/indycar/.test(n)) return 'IndyCar Racing II: multiplayer is in its options (Network / IPX). Everyone picks the same track.';
  if (/skynet|powerslave|exhumed|slipstream|wipeout/.test(n)) return 'Multiplayer is in the game\'s own menu: look for Network or IPX. One person hosts, the others join.';
  if (/doom|heretic|hexen|strife/.test(n)) return 'DOOM, Heretic, Hexen: at the C:\\ prompt type IPXSETUP -nodes 2 (the number of players, everyone types the same), plus -deathmatch for deathmatch. Shareware DOOM can do co-op and deathmatch.';
  if (/duke|blood|shadow ?warrior/.test(n)) return 'Build engine games: run SETUP (in Shared Files › DOS Games it\'s called SETMAIN), pick Network game, IPX, the number of players, then Launch.';
  if (/warcraft|war2/.test(n)) return 'Warcraft II: Multi Player Game → IPX Network. One person creates the game, the others join it.';
  if (/command|conquer|red ?alert|c&c/.test(n)) return 'Command & Conquer / Red Alert: Multiplayer Game → Network (IPX). One person creates the game, the others join it.';
  if (/heroes/.test(n)) return 'Heroes of Might and Magic: New Game → Multi-Player → Network (IPX). One person hosts, the others guest.';
  if (/descent/.test(n)) return 'Descent: Multiplayer → Start new game (host) / Join game (everyone else), IPX network.';
  return 'Every game names it differently: look for IPX, Network or LAN in its multiplayer menu (sometimes in its SETUP program).';
}

function renderHud() {
  $('hud').hidden = !game;
  if (!game) return;
  const s = lan.state;
  $('hud-lan').textContent = game.mode === 'solo' ? '' : s && inLan()
    ? `LAN · ${game.name} · ${s.players.map((p) => (p.peerId === s.host ? `${p.name} (host)` : p.name)).join(', ')}`
    : 'LAN · not connected';
  $('hud-tips').hidden = game.mode === 'solo';
}
$('hud-tips').addEventListener('click', () => { $('tips').hidden = !$('tips').hidden; });
$('tips-close').addEventListener('click', () => { $('tips').hidden = true; });
$('hud-quit').addEventListener('click', () => {
  const msg = game?.mode === 'host' ? 'Quit? You\'re the host: this ends the LAN game for everyone.' : 'Quit the game? What the game saved is kept.';
  if (confirm(msg)) quit();
});

async function quit() {
  if (!game) return;
  if (game.mode !== 'solo') lanSend({ t: 'leave' });
  const g = game;
  try { await Promise.race([g.dos?.save(), new Promise((r) => setTimeout(r, 4000))]); } catch (e) { console.warn('dos: save on quit failed', e); }
  try { await g.dos?.stop(); } catch { /* gone anyway */ }
  game = null;
  location.reload();
}

function showBanner(text, offerQuit) {
  const b = $('banner');
  b.textContent = '';
  b.append(h('div', {}, text));
  if (offerQuit) b.append(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: quit }, 'Back to the menu'), h('button', { class: 'btn', onclick: () => { b.hidden = true; } }, 'Keep playing')));
  else b.append(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { b.hidden = true; } }, 'OK')));
  b.hidden = false;
}

/*
 * Mouse capture. Games whose DOSBox config says autolock=true make js-dos show "Click to capture
 * mouse" until the pointer is locked. If locking is refused (Campfire desktop apps before 1.4.1
 * don't allow it), that sign would stay over the game for good: switch capture off instead, so
 * the mouse works as a normal pointer. js-dos's sidebar still has the Mouse lock switch.
 */
let lockRefusedTold = false;
// Once a lock has worked, a later error is Chromium's short cooldown after Esc, not a refusal.
let lockWorked = false;
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) lockWorked = true; });
document.addEventListener('pointerlockerror', () => {
  if (!game?.dos || lockWorked) return;
  game.dos.setMouseCapture(false);
  if (lockRefusedTold) return;
  lockRefusedTold = true;
  showBanner('This window can\'t capture the mouse, so the game uses it as a normal pointer. Update the Campfire app (Shared Files › Get the app) for mouse capture.', false);
});

// ---------- streaming to friends (window.gamecast) ----------
// DOM KeyboardEvent.code -> js-dos's key codes (GLFW's)
const KEYS = (() => {
  const k = { Space: 32, Quote: 39, Comma: 44, Minus: 45, Period: 46, Slash: 47, Semicolon: 59, Equal: 61, BracketLeft: 91, Backslash: 92, BracketRight: 93, Backquote: 96,
    Escape: 256, Enter: 257, Tab: 258, Backspace: 259, Insert: 260, Delete: 261, ArrowRight: 262, ArrowLeft: 263, ArrowDown: 264, ArrowUp: 265, PageUp: 266, PageDown: 267, Home: 268, End: 269,
    CapsLock: 280, ScrollLock: 281, NumLock: 282, PrintScreen: 283, Pause: 284, NumpadDecimal: 330, NumpadDivide: 331, NumpadMultiply: 332, NumpadSubtract: 333, NumpadAdd: 334, NumpadEnter: 335,
    ShiftLeft: 340, ControlLeft: 341, AltLeft: 342, ShiftRight: 344, ControlRight: 345, AltRight: 346 };
  for (let i = 0; i < 26; i++) k[`Key${String.fromCharCode(65 + i)}`] = 65 + i;
  for (let i = 0; i < 10; i++) { k[`Digit${i}`] = 48 + i; k[`Numpad${i}`] = 320 + i; }
  for (let i = 1; i <= 12; i++) k[`F${i}`] = 289 + i;
  return k;
})();
let castStream = null, castCanvas = null;
window.gamecast = {
  title: () => game?.name ?? '',
  stream() {
    const cv = game && $('dos').querySelector('canvas');
    if (!cv) return null;
    if (castCanvas !== cv) {
      castCanvas = cv;
      castStream = cv.captureStream(30);
    }
    if (!castStream.getAudioTracks().length) {
      for (const tap of castOuts.values()) { const a = tap.stream.getAudioTracks()[0]; if (a) { castStream.addTrack(a); break; } }
    }
    return castStream;
  },
  input(msg) {
    const ci = game?.ci;
    if (!ci) return;
    if (msg.m) {
      const [type, button, fx, fy] = msg.m;
      ci.sendMouseMotion(Math.max(0, Math.min(1, fx)), Math.max(0, Math.min(1, fy)));
      if (type === 1 || type === 2) ci.sendMouseButton(button === 0 ? 0 : 1, type === 1); // js-dos: 0 left, 1 right
    } else if (msg.k) {
      const code = KEYS[msg.k[4]];
      if (code) ci.sendKeyEvent(code, msg.k[0] === 0);
    }
  },
};

// ---------- Campfire ----------
function tell() {
  if (parent !== window) parent.postMessage({ dos: 'state', playing: !!game, lan: !!game && game.mode !== 'solo' }, location.origin);
}
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== parent) return;
  if (e.data?.dos === 'pause' && game?.dos) {
    // A LAN game keeps running out of sight: pausing the host would freeze everyone.
    if (game.mode === 'solo') game.dos.setPaused(!!e.data.paused);
  }
});
let mixVolume = 1, mixMuted = false;
window.dosAudio = {
  set(volume, muted) {
    mixVolume = volume;
    mixMuted = muted;
    game?.dos?.setVolume(muted ? 0 : volume);
  },
  level: () => 0,
};

show('menu');
renderLan();
renderLists();
loadShared();
connectLan();
})();
