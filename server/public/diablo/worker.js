/* Diablo game worker: runs the WebAssembly engine off the main thread.
 *
 * Adapted from diabloweb's src/api/game.worker.js (github.com/d07RiV/diabloweb, engine built
 * from github.com/d07RiV/devilution). Changes for Campfire: a plain worker (importScripts, fetch)
 * with no build step, retail only (no shareware), and no network: the engine's online play went
 * through d07RiV's public servers, so it's switched off here until Campfire relays it itself.
 *
 * The engine is rebuilt for Campfire from github.com/d07RiV/devilution (branch campfire in
 * C:\dev\devilution; see SOURCE.txt and tools/diablo-engine/) with single-player mods, set by
 * DApi_SetMods: turn-based combat (explore in real time; fights go in rounds, your turn then the
 * enemies'; DApi_CfEndTurn ends yours), monster density, ironman (no way back to town) and article (no town or dungeon: each level
 * is a flat page of a Wikipedia article, with monsters on it).
 *
 * Messages in:  init {files, mpq (Blob), mods}  ·  event {func, params}  ·  pause {paused}  ·
 *               mods {turn, density, ironman, wiki}  ·  page {level, bmp, passages: [{mx, my}]}  ·  test {id, op, a, b}
 * Messages out: loaded {mods: whether this engine has them} · failed · error · progress · render ·
 *               audio · audioBatch · fs · cursor · keyboard · exit · current_save ·
 *               level {level, type, w, h, sx, sy} · portal {level, i} (article pages) · time {state: 0 exploring, 1 your turn playing out, 2 your turn waiting for you, 3 enemy turn;
 *               moves: steps you have left} · testResult
 */
/* global Diablo */
importScripts('Diablo.js');

const ENGINE_VERSION = [1, 0, 39]; // diabloweb 1.0.39, which this engine build came from
let WASM_SIZE = 1300000; // about; the download's own size replaces it

let files = null; // Map of lower-case file name -> Uint8Array (diabdat.mpq, saves, config.ini)
let wasm = null;
let renderBatch = null;
let drawBelt = null;
let paused = false;
let mods = { turn: false, density: 100, ironman: false };
let combatState = 0; // from DApi.time_state: 3 is the enemies' turn, which plays at double speed

function applyMods() {
  if (wasm?._DApi_SetMods) wasm._DApi_SetMods(mods.turn ? 1 : 0, mods.density | 0, (mods.ironman ? 1 : 0) | (mods.wiki ? 2 : 0));
}

function onError(err, action = 'error') {
  if (err instanceof Error) postMessage({ action, error: err.toString(), stack: err.stack });
  else postMessage({ action, error: String(err) });
}

const DApi = {
  exit_error(error) { throw Error(error); },
  exit_game() { postMessage({ action: 'exit' }); },
  // Article pages: a dungeon level (a w x h page, stairs at sx, sy on it) is ready for its page
  // of the article (floortext.js).
  level_ready(level, type, w, h, sx, sy) { postMessage({ action: 'level', level, type, w, h, sx, sy }); },
  // The hero stepped on passage i of this level's page: the next level is where it leads.
  portal(level, i) { postMessage({ action: 'portal', level, i }); },
  time_state(state, moves) { combatState = state; postMessage({ action: 'time', state, moves }); },
  current_save_id(id) { postMessage({ action: 'current_save', name: id >= 0 ? `single_${id}.sv` : null }); },

  get_file_size(path) {
    const data = files.get(path.toLowerCase());
    return data ? data.byteLength : 0;
  },
  get_file_contents(path, array, offset) {
    const data = files.get(path.toLowerCase());
    if (data) array.set(data.subarray(offset, offset + array.byteLength));
  },
  put_file_contents(path, array) {
    path = path.toLowerCase();
    files.set(path, array);
    postMessage({ action: 'fs', func: 'update', params: [path, array] });
  },
  remove_file(path) {
    path = path.toLowerCase();
    files.delete(path);
    postMessage({ action: 'fs', func: 'delete', params: [path] });
  },

  set_cursor(x, y) { postMessage({ action: 'cursor', x, y }); },
  open_keyboard(...args) { postMessage({ action: 'keyboard', rect: [...args] }); },
  close_keyboard() { postMessage({ action: 'keyboard', rect: null }); },

  // Online play: off for now (see the top of this file).
  use_websocket() {},
  websocket_closed() { return false; },
  websocket_send() {},

  // Drawing: the engine hands over dirty rectangles and text; the page paints them.
  draw_begin() {
    renderBatch = { images: [], text: [], clip: null, belt: drawBelt };
    drawBelt = null;
  },
  draw_blit(x, y, w, h, data) { renderBatch.images.push({ x, y, w, h, data: data.slice() }); },
  draw_clip_text(x0, y0, x1, y1) { renderBatch.clip = { x0, y0, x1, y1 }; },
  draw_text(x, y, text, color) { renderBatch.text.push({ x, y, text, color }); },
  draw_end() {
    const transfer = renderBatch.images.map(({ data }) => data.buffer);
    if (renderBatch.belt) transfer.push(renderBatch.belt.buffer);
    postMessage({ action: 'render', batch: renderBatch }, transfer);
    renderBatch = null;
  },
  draw_belt(items) { drawBelt = items.slice(); },
};

// Sound: batched per engine call, so a sound created and played in the same tick arrives together.
let audioBatch = null, audioTransfer = null;
let maxSoundId = 0, maxBatchId = 0;
['create_sound_raw', 'create_sound', 'duplicate_sound'].forEach((func) => {
  DApi[func] = function (...params) {
    if (audioBatch) {
      maxBatchId = params[0] + 1;
      audioBatch.push({ func, params });
      if (func !== 'duplicate_sound') audioTransfer.push(params[1].buffer);
    } else {
      maxSoundId = params[0] + 1;
      postMessage({ action: 'audio', func, params }, func !== 'duplicate_sound' ? [params[1].buffer] : []);
    }
  };
});
['play_sound', 'set_volume', 'stop_sound', 'delete_sound'].forEach((func) => {
  DApi[func] = function (...params) {
    if (audioBatch && params[0] >= maxSoundId) audioBatch.push({ func, params });
    else postMessage({ action: 'audio', func, params });
  };
});

self.DApi = DApi;

function callApi(func, ...params) {
  try {
    const nested = audioBatch != null;
    if (!nested) { audioBatch = []; audioTransfer = []; }
    if (func !== 'text') {
      wasm['_' + func](...params);
    } else {
      // On-screen text entry (character names): copy the string into the engine's buffer.
      const ptr = wasm._DApi_SyncTextPtr();
      const text = params[0];
      const length = Math.min(text.length, 255);
      const heap = wasm.HEAPU8;
      for (let i = 0; i < length; ++i) heap[ptr + i] = text.charCodeAt(i);
      heap[ptr + length] = 0;
      wasm._DApi_SyncText(params[1]);
    }
    if (!nested) {
      if (audioBatch.length) {
        maxSoundId = maxBatchId;
        postMessage({ action: 'audioBatch', batch: audioBatch }, audioTransfer);
      }
      audioBatch = null;
      audioTransfer = null;
    }
  } catch (e) {
    audioBatch = null;
    audioTransfer = null;
    onError(e);
  }
}

const progress = (text, loaded, total) => postMessage({ action: 'progress', text, loaded, total });

async function fetchWasm(onProgress) {
  const res = await fetch('Diablo.wasm');
  if (!res.ok) throw Error(`Couldn't load the game engine (${res.status})`);
  WASM_SIZE = Number(res.headers.get('content-length')) || WASM_SIZE;
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(loaded);
  }
  const out = new Uint8Array(loaded);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.byteLength; }
  return out.buffer;
}

async function initGame(mpq) {
  let mpqLoaded = 0, wasmLoaded = 0;
  const mpqTotal = mpq.size, wasmWeight = 5;
  const update = () => progress('Loading…', mpqLoaded + wasmLoaded * wasmWeight, mpqTotal + WASM_SIZE * wasmWeight);
  update();

  const loadWasm = fetchWasm((n) => { wasmLoaded = Math.min(n, WASM_SIZE); update(); })
    .then((binary) => {
      // The original diabloweb build hands back a module with a `ready` promise; a current
      // Emscripten build's factory returns the promise itself.
      const m = Diablo({ wasmBinary: binary });
      return m.ready || m;
    });
  // A Blob kept in IndexedDB is read straight from disk, so this is quick after the first time.
  const loadMpq = mpq.arrayBuffer().then((buf) => { mpqLoaded = mpqTotal; update(); return buf; });
  const [engine, data] = await Promise.all([loadWasm, loadMpq]);
  wasm = engine;
  files.set('diabdat.mpq', new Uint8Array(data));

  progress('Starting…');
  wasm._DApi_Init(Math.floor(performance.now()), 0, ...ENGINE_VERSION);
  applyMods();

  // The engine's clock: one tick every 50 ms (Diablo runs at 20 game ticks a second).
  // On the enemies' turn in turn-based combat it runs two ticks per beat, so their turn goes quicker.
  setInterval(() => {
    if (paused) return;
    callApi('DApi_Render', Math.floor(performance.now()));
    if (combatState === 3) callApi('DApi_Render', Math.floor(performance.now()));
  }, 50);
}

self.addEventListener('message', ({ data }) => {
  switch (data.action) {
    case 'init':
      files = data.files;
      if (data.mods) mods = { ...mods, ...data.mods };
      initGame(data.mpq).then(() => postMessage({ action: 'loaded', mods: !!wasm._DApi_SetMods }), (e) => onError(e, 'failed'));
      break;
    case 'event':
      if (wasm) callApi(data.func, ...data.params);
      break;
    case 'test': {
      // DApi_CfTest (campfire.cpp): op 3 returns a pointer to the state ints.
      let result = null;
      if (wasm?._DApi_CfTest) {
        try {
          result = wasm._DApi_CfTest(data.op, data.a | 0, data.b | 0);
          if ((data.op === 3 || data.op === 8) && result) result = Array.from(new Int32Array(wasm.HEAPU8.buffer, result, data.op === 3 ? 16 + 8 * 64 : 3));
        } catch (e) {
          result = String(e);
        }
      }
      postMessage({ action: 'testResult', id: data.id, result });
      break;
    }
    case 'page':
      if (wasm?._DApi_CfPage) {
        const p = wasm._DApi_CfPage();
        wasm.HEAPU8.set(data.bmp, p);
        const ps = data.passages ?? [];
        const q = wasm._DApi_CfPortals();
        const at = new Int32Array(wasm.HEAPU8.buffer, q, 2 * 64);
        ps.slice(0, 64).forEach((x, i) => { at[2 * i] = x.mx; at[2 * i + 1] = x.my; });
        wasm._DApi_CfPageReady(data.level, Math.min(ps.length, 64));
      }
      break;
    case 'mods':
      mods = { ...mods, ...data.mods };
      applyMods();
      break;
    case 'pause':
      paused = !!data.paused;
      break;
    default:
  }
});
