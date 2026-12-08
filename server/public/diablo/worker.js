/* Diablo game worker: runs the WebAssembly engine off the main thread.
 *
 * Adapted from diabloweb's src/api/game.worker.js (github.com/d07RiV/diabloweb, engine built
 * from github.com/d07RiV/devilution). Changes for Campfire: a plain worker (importScripts, fetch)
 * with no build step, retail only (no shareware), and no network: the engine's online play went
 * through d07RiV's public servers, so it's switched off here until Campfire relays it itself.
 *
 * Messages in:  init {files, mpq (Blob), }  ·  event {func, params}  ·  pause {paused}
 * Messages out: loaded · failed · error · progress · render · audio · audioBatch · fs · cursor ·
 *               keyboard · exit · current_save
 */
/* global Diablo */
importScripts('Diablo.js');

const ENGINE_VERSION = [1, 0, 39]; // diabloweb 1.0.39, which this engine build came from
const WASM_SIZE = 1519717;

let files = null; // Map of lower-case file name -> Uint8Array (diabdat.mpq, saves, config.ini)
let wasm = null;
let renderBatch = null;
let drawBelt = null;
let paused = false;

function onError(err, action = 'error') {
  if (err instanceof Error) postMessage({ action, error: err.toString(), stack: err.stack });
  else postMessage({ action, error: String(err) });
}

const DApi = {
  exit_error(error) { throw Error(error); },
  exit_game() { postMessage({ action: 'exit' }); },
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
    .then((binary) => Diablo({ wasmBinary: binary }).ready);
  // A Blob kept in IndexedDB is read straight from disk, so this is quick after the first time.
  const loadMpq = mpq.arrayBuffer().then((buf) => { mpqLoaded = mpqTotal; update(); return buf; });
  const [engine, data] = await Promise.all([loadWasm, loadMpq]);
  wasm = engine;
  files.set('diabdat.mpq', new Uint8Array(data));

  progress('Starting…');
  wasm._DApi_Init(Math.floor(performance.now()), 0, ...ENGINE_VERSION);

  // The engine's clock: one tick every 50 ms (Diablo runs at 20 game ticks a second).
  setInterval(() => { if (!paused) callApi('DApi_Render', Math.floor(performance.now())); }, 50);
}

self.addEventListener('message', ({ data }) => {
  switch (data.action) {
    case 'init':
      files = data.files;
      initGame(data.mpq).then(() => postMessage({ action: 'loaded' }), (e) => onError(e, 'failed'));
      break;
    case 'event':
      if (wasm) callApi(data.func, ...data.params);
      break;
    case 'pause':
      paused = !!data.paused;
      break;
    default:
  }
});
