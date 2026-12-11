/* Diablo host page: the start menu, drawing, sound, input, and where the MPQ and saves are kept.
 *
 * Runs inside the Campfire "Diablo" activity's iframe (or on its own at /diablo/). The engine
 * itself runs in worker.js. Adapted from diabloweb (github.com/d07RiV/diabloweb): loader.js,
 * sound.js, fs.js and the input handling of App.js, without React or a build step.
 *
 * Storage: IndexedDB "campfire-diablo" on this device. "mpq" holds the DIABDAT.MPQ the person
 * picked (as a Blob, so it's read from disk, not held in memory); "files" holds the saves
 * (single_N.sv) and config.ini the game writes. Nothing is uploaded.
 *
 * The Campfire activity talks to this page with postMessage (same origin only):
 *   in:  {diablo: 'pause', paused}  - freeze the game while the activity is out of sight
 *   window.diabloAudio.set(volume, muted) / .level() - the Campfire mixer's strip for the game
 *   out: {diablo: 'state', playing} - so the activity can warn before closing a running game
 *   window.gamecast - for streaming the game to friends (public/js/activities/gamecast.js):
 *     .stream() the picture and sound as a MediaStream, once a game is running
 *     .input(msg) a friend's mouse or keys: {m: [type 0 move|1 down|2 up, button, x, y, mods]}
 *                 (x, y from 0 to 1 across the picture) or {k: [type 0 down|1 up, keyCode, key, mods]}
 */
'use strict';

const $ = (id) => document.getElementById(id);
const canvas = $('screen');
const ctx2d = canvas.getContext('2d', { alpha: false });
const kbd = $('kbd');

// ---------- storage ----------
const dbReady = new Promise((resolve, reject) => {
  const req = indexedDB.open('campfire-diablo', 1);
  req.onupgradeneeded = () => {
    req.result.createObjectStore('mpq');
    req.result.createObjectStore('files');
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
const getMpq = () => idb('mpq', 'readonly', (s) => s.get('diabdat'));
const setMpq = (file) => idb('mpq', 'readwrite', (s) => s.put({ blob: file, name: file.name, size: file.size }, 'diabdat'));
const forgetMpq = () => idb('mpq', 'readwrite', (s) => s.delete('diabdat'));
async function allFiles() {
  const db = await dbReady;
  return new Promise((resolve, reject) => {
    const out = new Map();
    const req = db.transaction('files').objectStore('files').openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return resolve(out);
      out.set(c.key, c.value);
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
}
const putFile = (name, data) => idb('files', 'readwrite', (s) => s.put(data, name));
const delFile = (name) => idb('files', 'readwrite', (s) => s.delete(name));

// ---------- menu ----------
function show(panel) {
  for (const id of ['menu', 'loading', 'error']) $(id).hidden = id !== panel;
}
async function refreshMenu() {
  const mpq = await getMpq().catch(() => null);
  $('have-mpq').hidden = !mpq;
  $('need-mpq').hidden = !!mpq;
  if (mpq) $('mpq-name').textContent = `${mpq.name} (${Math.round(mpq.size / 1048576)} MB)`;
  const saves = [...(await allFiles().catch(() => new Map())).keys()].filter((n) => /\.sv$/.test(n));
  $('save-count').textContent = saves.length ? `${saves.length} saved hero${saves.length > 1 ? 'es' : ''} on this computer` : 'No saved heroes yet';
  $('export-wrap').hidden = !saves.length;
  if (mpq) $('play').focus();
}

async function useMpq(file) {
  if (!file) return;
  if (!/\.mpq$/i.test(file.name)) return alert('That isn\'t an MPQ file. Look for DIABDAT.MPQ in the folder where Diablo is installed.');
  if (/^spawn\.mpq$/i.test(file.name) || file.size < 200 * 1048576) {
    return alert('That looks like the shareware demo\'s data. This needs DIABDAT.MPQ from the full game (about 500 MB).');
  }
  show('loading');
  $('load-text').textContent = 'Keeping a copy in the app…';
  try {
    await setMpq(file);
  } catch (e) {
    console.warn('diablo: could not keep the MPQ', e);
    // Storage refused (quota, private mode): still playable, it just asks again next time.
    return start({ blob: file, name: file.name, size: file.size });
  }
  start(await getMpq());
}

$('pick').addEventListener('change', (e) => useMpq(e.target.files[0]));
$('forget').addEventListener('click', async (e) => {
  e.preventDefault();
  if (confirm('Forget the game data? Your saved heroes stay.')) { await forgetMpq(); refreshMenu(); }
});
$('play').addEventListener('click', async () => {
  const mpq = await getMpq();
  if (mpq) start(mpq);
});
$('reload').addEventListener('click', () => location.reload());
$('import').addEventListener('change', async (e) => {
  for (const f of e.target.files) {
    if (!/^(single_\d+\.sv)$/i.test(f.name)) { alert(`${f.name}: save files are named like single_0.sv`); continue; }
    await putFile(f.name.toLowerCase(), new Uint8Array(await f.arrayBuffer()));
  }
  e.target.value = '';
  refreshMenu();
});
$('export').addEventListener('click', async (e) => {
  e.preventDefault();
  for (const [name, data] of await allFiles()) {
    if (!/\.sv$/.test(name)) continue;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
});

// Drag and drop the MPQ onto the menu.
let dragDepth = 0;
document.addEventListener('dragenter', (e) => { if (!game) { e.preventDefault(); $('drop').hidden = ++dragDepth <= 0; } });
document.addEventListener('dragleave', () => { if (!game) $('drop').hidden = --dragDepth <= 0; });
document.addEventListener('dragover', (e) => { if (!game) e.preventDefault(); });
document.addEventListener('drop', (e) => {
  if (game) return;
  e.preventDefault();
  dragDepth = 0;
  $('drop').hidden = true;
  const f = e.dataTransfer.files[0];
  if (f && /\.sv$/i.test(f.name)) return f.arrayBuffer().then((b) => putFile(f.name.toLowerCase(), new Uint8Array(b))).then(refreshMenu);
  useMpq(f);
});

// ---------- mods (the Campfire build of the engine, see worker.js) ----------
// turn: turn-based combat (explore in real time; in a fight, time stops while you're idle).
// density: % of the usual monsters on each newly made dungeon level. ironman: no way back to town
// once you've left it. wiki: an article's title: no town or dungeon, each level a page of it.
// Kept on this device.
const MODS_KEY = 'campfire-diablo-mods';
const DENSITIES = [100, 75, 50, 25];
let gameMods = { turn: false, density: 100, ironman: false, wiki: '' };
try { gameMods = { ...gameMods, ...JSON.parse(localStorage.getItem(MODS_KEY) || '{}') }; } catch (e) { /* defaults */ }
if (!DENSITIES.includes(gameMods.density)) gameMods.density = 100;

function showMods() {
  $('turn-mode').checked = !!gameMods.turn;
  $('ironman').checked = !!gameMods.ironman;
  if (document.activeElement !== $('wiki')) $('wiki').value = gameMods.wiki || '';
  $('density').value = String(gameMods.density);
  $('turn').classList.toggle('on', !!gameMods.turn);
  $('turn').title = gameMods.turn
    ? 'Turn-based combat is on: in a fight, time stops while you stand still. Click for real time.'
    : 'Real time. Click for turn-based combat: in a fight, time stops while you stand still.';
  if (!gameMods.turn) showTime(0);
}
function setMods(change) {
  gameMods = { ...gameMods, ...change };
  try { localStorage.setItem(MODS_KEY, JSON.stringify(gameMods)); } catch (e) { /* not kept */ }
  worker?.postMessage({ action: 'mods', mods: gameMods });
  showMods();
}
$('turn-mode').addEventListener('change', (e) => setMods({ turn: e.target.checked }));
$('ironman').addEventListener('change', (e) => setMods({ ironman: e.target.checked }));
$('wiki').addEventListener('change', (e) => setMods({ wiki: e.target.value.trim() }));
$('density').addEventListener('change', (e) => setMods({ density: Number(e.target.value) }));
$('turn').addEventListener('click', (e) => { e.currentTarget.blur(); setMods({ turn: !gameMods.turn }); });
// ---------- article: each dungeon level a flat page of a Wikipedia article (floortext.js) ----------
// Level 1 is the article you picked. Every passage on a page leads one level deeper: a link's
// article, or the next page. Which page each level shows is kept on this device (PATH_KEY), so a
// saved game comes back to the same pages.
const PATH_KEY = 'campfire-diablo-path';
let wikiPath = { root: '', levels: {}, passages: {} };
try { wikiPath = { ...wikiPath, ...JSON.parse(localStorage.getItem(PATH_KEY) || '{}') }; } catch (e) { /* a fresh path */ }
const savePath = () => { try { localStorage.setItem(PATH_KEY, JSON.stringify(wikiPath)); } catch (e) { /* not kept */ } };
const articles = new Map(); // title -> Promise of a book
function article(title) {
  if (!articles.has(title)) {
    articles.set(title, fetch(`/api/wiki/page?title=${encodeURIComponent(title)}&lang=en`)
      .then((r) => r.json().then((d) => { if (!r.ok) throw new Error(d.error || r.status); return FloorText.book(d.html, d.title); }))
      .catch((e) => { articles.delete(title); throw e; }));
  }
  return articles.get(title);
}
async function articlePage({ level, type, w, h, sx, sy }) {
  const root = gameMods.wiki;
  if (!root || !level || type === 0) return;
  if (level === 1 || wikiPath.root !== root) wikiPath = { root, levels: {}, passages: {} }; // a new descent
  let where = level === 1 ? { title: root, page: 1 } : wikiPath.levels[level] ?? { title: root, page: 1 };
  try {
    if (where.random) {
      const d = await (await fetch('/api/wiki/random?lang=en')).json();
      where = { title: d.title, page: 1 };
    }
    wikiPath.levels[level] = where;
    let book;
    try { book = await article(where.title); } catch (e) {
      console.warn('diablo: article', where.title, e);
      book = FloorText.book('<p>The pages this passage leads to are torn out: the article couldn’t be read. The passages below lead on.</p>', where.title);
    }
    const { bmp, passages } = book.page(where.page, w, h, sx, sy, level < 16);
    wikiPath.passages[level] = passages; // { mx, my, to }
    savePath();
    worker?.postMessage({ action: 'page', level, bmp, passages: passages.map(({ mx, my }) => ({ mx, my })) }, [bmp.buffer]);
  } catch (e) {
    console.warn('diablo: article', e);
  }
}
function tookPassage({ level, i }) {
  const to = wikiPath.passages[level]?.[i]?.to;
  if (!to) return;
  wikiPath.levels[level + 1] = to;
  savePath();
}

// The engine's combat state: 0 exploring, 1 your turn (playing out), 2 your turn (waiting for
// you), 3 the enemies' turn. moves: steps you have left this turn.
let combatState = 0;
function showTime(state, moves = 0) {
  combatState = state;
  document.body.classList.toggle('combat', state > 0);
  document.body.classList.toggle('still', state === 2);
  document.body.classList.toggle('enemy', state === 3);
  $('still').textContent = state === 3 ? 'enemy turn'
    : state === 2 ? `your turn · ${moves ? `${moves} step${moves > 1 ? 's' : ''} left` : 'no steps left'} · E ends it`
    : 'your turn';
}
showMods();

// ---------- sound ----------
// The Campfire mixer sets the game's volume through window.diabloAudio (same origin).
let mixVolume = 1, mixMuted = false, master = null, levelFn = null;
// Everything the game plays goes through bus: to the speakers (through master, the mixer's
// volume) and, unaffected by that volume, to castOut for anyone watching the stream.
let bus = null, castOut = null;
window.diabloAudio = {
  set(volume, muted) {
    mixVolume = volume;
    mixMuted = muted;
    if (master) master.gain.setTargetAtTime(muted ? 0 : volume, master.context.currentTime, 0.02);
  },
  level: () => (levelFn ? levelFn() : 0),
};

function initSound() {
  let ac = null;
  try { ac = new AudioContext(); ac.resume(); } catch (e) { /* no sound */ }
  if (ac) {
    master = new GainNode(ac, { gain: mixMuted ? 0 : mixVolume });
    master.connect(ac.destination);
    bus = new GainNode(ac, { gain: 1 });
    bus.connect(master);
    castOut = ac.createMediaStreamDestination();
    bus.connect(castOut);
    const an = new AnalyserNode(ac, { fftSize: 256 });
    master.connect(an);
    const buf = new Float32Array(256);
    levelFn = () => { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); };
  }
  const sounds = new Map();
  const node = () => ({ gain: ac.createGain(), panner: new StereoPannerNode(ac, { pan: 0 }) });
  return {
    context: () => ac,
    create_sound_raw(id, data, length, channels, rate) {
      if (!ac) return;
      const buffer = ac.createBuffer(channels, length, rate);
      for (let i = 0; i < channels; ++i) buffer.getChannelData(i).set(data.subarray(i * length, i * length + length));
      sounds.set(id, { buffer: Promise.resolve(buffer), ...node() });
    },
    create_sound(id, data) {
      if (!ac) return;
      sounds.set(id, { buffer: ac.decodeAudioData(data.buffer), ...node() });
    },
    duplicate_sound(id, srcId) {
      const src = ac && sounds.get(srcId);
      if (src) sounds.set(id, { buffer: src.buffer, ...node() });
    },
    play_sound(id, volume, pan, loop) {
      const src = sounds.get(id);
      if (!src) return;
      if (src.source) src.source.then((s) => s.stop());
      src.gain.gain.value = Math.pow(2, volume / 1000);
      src.panner.pan.value = 1 - 2 / (1 + Math.pow(2, pan / 1000));
      src.source = src.buffer.then((buffer) => {
        const s = ac.createBufferSource();
        s.buffer = buffer;
        s.loop = !!loop;
        s.connect(src.gain).connect(src.panner).connect(bus);
        s.start();
        return s;
      });
    },
    set_volume(id, volume) {
      const src = sounds.get(id);
      if (src) src.gain.gain.value = Math.pow(2, volume / 1000);
    },
    stop_sound(id) {
      const src = sounds.get(id);
      if (src?.source) { src.source.then((s) => s.stop()); delete src.source; }
    },
    delete_sound(id) {
      const src = sounds.get(id);
      if (src?.source) src.source.then((s) => s.stop());
      sounds.delete(id);
    },
    stop_all() {
      for (const [, s] of sounds) if (s.source) s.source.then((x) => x.stop());
      sounds.clear();
    },
  };
}

// ---------- the game ----------
let game = null; // (func, ...params) => void, once the engine is running
let worker = null;
let audio = null;
let typing = null; // the on-screen text box, while the game asks for a name: { max }
let failed = false;

function tellParent(msg) {
  if (window.parent !== window) window.parent.postMessage({ diablo: msg.t, ...msg }, location.origin);
}

function paint({ images, text, clip }) {
  for (const { x, y, w, h, data } of images) {
    const img = ctx2d.createImageData(w, h);
    img.data.set(data);
    ctx2d.putImageData(img, x, y);
  }
  if (!text.length) return;
  ctx2d.save();
  ctx2d.font = 'bold 13px Times New Roman';
  if (clip) {
    ctx2d.beginPath();
    ctx2d.rect(clip.x0, clip.y0, clip.x1 - clip.x0, clip.y1 - clip.y0);
    ctx2d.clip();
  }
  for (const { x, y, text: str, color } of text) {
    ctx2d.fillStyle = `rgb(${(color >> 16) & 255}, ${(color >> 8) & 255}, ${color & 255})`;
    ctx2d.fillText(str, x, y + 22);
  }
  ctx2d.restore();
}

function fail(message, stack) {
  if (failed) return;
  failed = true;
  audio?.stop_all();
  worker?.terminate();
  game = null;
  document.body.classList.remove('playing');
  $('tools').hidden = true;
  $('error-text').textContent = message + (stack ? `\n\n${stack}` : '');
  show('error');
  tellParent({ t: 'state', playing: false });
}

async function start(mpq) {
  show('loading');
  $('load-text').textContent = 'Loading…';
  audio = initSound(); // made on the click, so the browser lets it play
  const files = await allFiles().catch(() => new Map());
  worker = new Worker('worker.js');
  worker.addEventListener('error', (e) => fail(e.message || 'The game engine failed to start.'));
  worker.addEventListener('message', ({ data }) => {
    switch (data.action) {
      case 'loaded':
        $('turn').hidden = !data.mods; // an engine without the Campfire mods
        began();
        break;
      case 'level': articlePage(data); break;
      case 'portal': tookPassage(data); break;
      case 'time': showTime(gameMods.turn ? data.state : 0, data.moves); break;
      case 'render': paint(data.batch); break;
      case 'audio': audio[data.func](...data.params); break;
      case 'audioBatch': for (const { func, params } of data.batch) audio[func](...params); break;
      case 'fs':
        if (data.func === 'update') putFile(data.params[0], data.params[1]).catch((e) => console.warn('diablo save', e));
        else if (data.func === 'delete') delFile(data.params[0]).catch(() => {});
        break;
      case 'cursor': warpCursor(data.x, data.y); break;
      case 'keyboard': openKeyboard(data.rect); break;
      case 'progress':
        $('load-text').textContent = data.text;
        $('load-bar').style.width = data.total ? `${Math.round((100 * data.loaded) / data.total)}%` : '0';
        break;
      case 'error': fail(data.error, data.stack); break;
      case 'failed': fail(data.error, data.stack); break;
      case 'exit': if (!failed) location.reload(); break; // Quit Diablo: back to our menu
      default:
    }
  });
  worker.postMessage({ action: 'init', files, mpq: mpq.blob, mods: gameMods });
}

function began() {
  game = (func, ...params) => worker.postMessage({ action: 'event', func, params });
  show(null);
  document.body.classList.add('playing');
  $('tools').hidden = false;
  window.focus();
  tellParent({ t: 'state', playing: true });
}

// ---------- input ----------
let cursor = { x: 0, y: 0 };
const locked = () => document.pointerLockElement === canvas;

function gamePos(e) {
  const r = canvas.getBoundingClientRect();
  if (locked()) {
    cursor.x = Math.max(r.left, Math.min(r.right, cursor.x + e.movementX));
    cursor.y = Math.max(r.top, Math.min(r.bottom, cursor.y + e.movementY));
  } else {
    cursor = { x: e.clientX, y: e.clientY };
  }
  return {
    x: Math.max(0, Math.min(Math.round(((cursor.x - r.left) / r.width) * 640), 639)),
    y: Math.max(0, Math.min(Math.round(((cursor.y - r.top) / r.height) * 480), 479)),
  };
}
// The game moved its own cursor (e.g. onto a menu item): follow it.
function warpCursor(x, y) {
  const r = canvas.getBoundingClientRect();
  cursor = { x: r.left + (r.width * x) / 640, y: r.top + (r.height * y) / 480 };
  setTimeout(() => game?.('DApi_Mouse', 0, 0, 0, x, y));
}
const BUTTONS = { 0: 1, 1: 4, 2: 2, 3: 5, 4: 6 };
const mods = (e) => (e.shiftKey ? 1 : 0) + (e.ctrlKey ? 2 : 0) + (e.altKey ? 4 : 0);

document.addEventListener('mousemove', (e) => {
  if (!game) return;
  const { x, y } = gamePos(e);
  game('DApi_Mouse', 0, 0, mods(e), x, y);
}, true);
document.addEventListener('mousedown', (e) => {
  if (!game || e.target.closest('#tools')) return;
  if (document.fullscreenElement && !locked()) canvas.requestPointerLock();
  const { x, y } = gamePos(e);
  game('DApi_Mouse', 1, BUTTONS[e.button] ?? 1, mods(e), x, y);
  if (e.target !== kbd) e.preventDefault();
}, true);
document.addEventListener('mouseup', (e) => {
  if (!game) return;
  const { x, y } = gamePos(e);
  game('DApi_Mouse', 2, BUTTONS[e.button] ?? 1, mods(e), x, y);
}, true);
document.addEventListener('contextmenu', (e) => { if (game) e.preventDefault(); }, true);

document.addEventListener('keydown', (e) => {
  if (!game) return;
  // E ends your turn in turn-based combat (the game itself doesn't use E).
  if (e.keyCode === 69 && !typing && (combatState === 1 || combatState === 2)) game('DApi_CfEndTurn');
  game('DApi_Key', 0, mods(e), e.keyCode);
  if (!typing && e.keyCode >= 32 && e.key.length === 1) game('DApi_Char', e.key.charCodeAt(0));
  else if (e.keyCode === 8 || e.keyCode === 13) game('DApi_Char', e.keyCode);
  if (typing) kbd.setSelectionRange(kbd.value.length, kbd.value.length);
  // Keep Backspace, Tab and F1-F8 for the game instead of the browser.
  else if (e.keyCode === 8 || e.keyCode === 9 || (e.keyCode >= 112 && e.keyCode <= 119)) e.preventDefault();
}, true);
document.addEventListener('keyup', (e) => {
  if (game) game('DApi_Key', 1, mods(e), e.keyCode);
}, true);

// Leaving fullscreen with Esc also releases the mouse; give the game its Esc too.
document.addEventListener('pointerlockchange', () => {
  if (game && document.fullscreenElement && !locked()) { game('DApi_Key', 0, 0, 27); game('DApi_Key', 1, 0, 27); }
});
window.addEventListener('resize', () => { if (locked()) document.exitPointerLock(); });

// Typing a hero's name: the game says where its text box is, we put a real one there.
function openKeyboard(rect) {
  if (rect) {
    typing = { max: rect[4] };
    const box = canvas.getBoundingClientRect();
    Object.assign(kbd.style, {
      left: `${box.left + (box.width * (rect[0] - 10)) / 640}px`,
      top: `${box.top + (box.height * (rect[1] - 10)) / 480}px`,
      width: `${(box.width * (rect[2] - rect[0] + 20)) / 640}px`,
      height: `${(box.height * (rect[3] - rect[1] + 20)) / 480}px`,
    });
    document.body.classList.add('typing');
    kbd.focus();
  } else {
    typing = null;
    document.body.classList.remove('typing');
    kbd.blur();
    kbd.value = '';
  }
}
function syncText(flags) {
  if (!typing || !game) return;
  let text = kbd.value;
  if (typing.max > 0) {
    text = (text.match(/[\x20-\x7E]/g) || []).join('').substring(0, typing.max);
  } else {
    const n = /^\d+$/.test(text) ? Math.min(parseInt(text, 10), -typing.max) : 0;
    text = n ? String(n) : '';
  }
  if (kbd.value !== text) kbd.value = text;
  game('text', text, flags);
}
kbd.addEventListener('input', () => syncText(0));
kbd.addEventListener('blur', () => syncText(1));

$('fullscreen').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
});

// ---------- streaming to friends (window.gamecast) ----------
let castStream = null;
window.gamecast = {
  stream() {
    if (!game) return null;
    if (!castStream) {
      castStream = canvas.captureStream(30);
      const a = castOut?.stream.getAudioTracks()[0];
      if (a) castStream.addTrack(a);
    }
    return castStream;
  },
  input(msg) {
    if (!game) return;
    if (msg.m) {
      const [type, button, fx, fy, md] = msg.m;
      const x = Math.max(0, Math.min(639, Math.round(fx * 640)));
      const y = Math.max(0, Math.min(479, Math.round(fy * 480)));
      const r = canvas.getBoundingClientRect();
      cursor = { x: r.left + (r.width * x) / 640, y: r.top + (r.height * y) / 480 };
      game('DApi_Mouse', type === 1 ? 1 : type === 2 ? 2 : 0, type ? BUTTONS[button] ?? 1 : 0, md & 7, x, y);
    } else if (msg.k) {
      const [type, keyCode, key, md] = msg.k;
      if (!Number.isInteger(keyCode)) return;
      if (typing && type === 0 && (keyCode === 8 || (typeof key === 'string' && key.length === 1))) {
        // naming a hero: type into the same box the host's keys go to
        kbd.value = keyCode === 8 ? kbd.value.slice(0, -1) : kbd.value + key;
        syncText(0);
        return;
      }
      game('DApi_Key', type ? 1 : 0, md & 7, keyCode);
      if (type === 0 && !typing) {
        if (keyCode >= 32 && typeof key === 'string' && key.length === 1) game('DApi_Char', key.charCodeAt(0));
        else if (keyCode === 8 || keyCode === 13) game('DApi_Char', keyCode);
      }
    }
  },
};

// ---------- from the Campfire activity ----------
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== window.parent || !e.data) return;
  if (e.data.diablo === 'pause' && worker) {
    worker.postMessage({ action: 'pause', paused: !!e.data.paused });
    const ac = audio?.context();
    if (ac) (e.data.paused ? ac.suspend() : ac.resume()).catch(() => {});
  }
});

refreshMenu();
