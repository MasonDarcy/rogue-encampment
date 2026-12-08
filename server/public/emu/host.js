/*
 * Runs one game for the Arcade activity (EmulatorJS + snes9x), in its own frame so the
 * emulator's globals and teardown stay out of Campfire. The parent page drives it:
 *   boot({ rom: Blob, name })  -> starts the game
 *   window.arcade              -> { canvas, audio (MediaStream), input(player, index, value), ... }
 */

// Everything the emulator plays also goes to a MediaStream, so the host can send the sound
// to friends. Emscripten's audio connects to ctx.destination; tee those connections. What the
// host hears goes through a gain the Campfire mixer sets (window.arcadeVolume); the stream to
// friends stays at full level, since each of them has their own slider.
(() => {
  const taps = new WeakMap();
  const connect = AudioNode.prototype.connect;
  let mix = { volume: 1, muted: false };
  let local = null, levelFn = null;
  window.arcadeVolume = {
    set(volume, muted) {
      mix = { volume, muted };
      if (local) local.gain.setTargetAtTime(muted ? 0 : volume, local.context.currentTime, 0.02);
    },
    level: () => (levelFn ? levelFn() : 0),
  };
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (!(dest instanceof AudioDestinationNode)) return connect.call(this, dest, ...rest);
    let tap = taps.get(this.context);
    if (!tap) {
      const ctx = this.context;
      tap = { stream: ctx.createMediaStreamDestination(), local: new GainNode(ctx, { gain: mix.muted ? 0 : mix.volume }) };
      connect.call(tap.local, dest);
      const an = new AnalyserNode(ctx, { fftSize: 256 });
      connect.call(tap.local, an);
      const buf = new Float32Array(256);
      levelFn = () => { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m); };
      local = tap.local;
      taps.set(ctx, tap);
      window.__emuAudio = { stream: tap.stream.stream, ctx };
      window.parent.postMessage({ arcade: 'audio' }, location.origin);
    }
    connect.call(this, tap.stream);
    return connect.call(this, tap.local, ...rest);
  };
})();

/*
 * Extra RetroArch settings for this game, added to the config file the emulator writes at
 * start. Used to plug a Multitap (SNES 4-player adapter) into port 2: players 2-5 then go
 * through it, which games like Secret of Mana and Super Bomberman need for 3+ players.
 */
let extraCfg = '';
const NL = String.fromCharCode(10);
let GM;
Object.defineProperty(window, 'EJS_GameManager', {
  configurable: true,
  get: () => GM,
  set(v) {
    GM = v;
    const orig = v.prototype.getRetroArchCfg;
    v.prototype.getRetroArchCfg = function () {
      // Newer RetroArch keeps each port's device type in a "remap" file: write one for
      // snes9x too, in a folder of our own, so the Multitap is plugged in at start.
      if (extraCfg) {
        try {
          this.FS.mkdirTree('/campfire-remaps/Snes9x');
          this.FS.writeFile('/campfire-remaps/Snes9x/Snes9x.rmp', extraCfg);
        } catch (e) { console.warn('arcade remap', e); }
        return orig.call(this) + extraCfg + ['input_remapping_directory = "/campfire-remaps"', 'auto_remaps_enable = "true"', ''].join(NL);
      }
      return orig.call(this);
    };
  },
});

window.boot = ({ rom, name, multitap = false }) => new Promise((resolve, reject) => {
  // 257 = RETRO_DEVICE_JOYPAD_MULTITAP
  extraCfg = multitap ? ['input_max_users = "5"', 'input_libretro_device_p2 = "257"', ''].join(NL) : '';
  // The bytes come from the parent page: rebuild them with this frame's own types, since the
  // emulator checks `instanceof Blob` against this window's Blob.
  rom = new Blob([new Uint8Array(rom)]);
  window.EJS_player = '#game';
  window.EJS_core = 'snes';
  window.EJS_gameUrl = rom;
  window.EJS_gameName = name.replace(/\.[^.]+$/, '');
  window.EJS_pathtodata = '/emu/data/';
  window.EJS_DEBUG_XX = true; // the npm package ships unminified sources
  window.EJS_startOnLoaded = true;
  window.EJS_language = 'en-US';
  window.EJS_disableAutoLang = true;
  window.EJS_color = '#5865f2';
  window.EJS_backgroundColor = '#000000';
  window.EJS_Buttons = { netplay: false, gamepad: false }; // controls are Campfire's (Controls in the Arcade)
  window.EJS_onGameStart = () => {
    const emu = window.EJS_emulator;
    const gm = emu.gameManager;
    takeOverControls(emu);
    const ram = gameMemory(emu);
    window.arcade = {
      canvas: emu.canvas,
      audio: () => window.__emuAudio?.stream ?? null,
      resumeAudio: () => window.__emuAudio?.ctx?.resume?.(),
      input: (player, index, value) => gm.simulateInput(player, index, value),
      reset: () => gm.restart(),
      pause: () => emu.pause(),
      play: () => emu.play(),
      isPaused: () => !!emu.paused,
      frame: () => Number(gm.getFrameNum()),
      /** The whole machine at this moment (a save state), and back. */
      saveState: () => new Uint8Array(gm.getState()),
      loadState: (bytes) => gm.loadState(new Uint8Array(bytes)),
      ram,
    };
    resolve(window.arcade);
  };
  const s = document.createElement('script');
  s.src = '/emu/data/loader.js';
  s.onerror = () => reject(new Error('The emulator failed to load'));
  document.body.appendChild(s);
  setTimeout(() => reject(new Error('The game took too long to start')), 60000);
});

/*
 * Campfire decides who controls what, so the emulator's own keyboard and gamepad handling is
 * switched off: keys pressed in this frame go up to the page (which maps them to whatever
 * controller you hold), and the page polls gamepads itself.
 */
function takeOverControls(emu) {
  const mute = () => { for (const k of ['buttondown', 'buttonup', 'axischanged']) if (emu.gamepad?.listeners) delete emu.gamepad.listeners[k]; };
  mute();
  setTimeout(mute, 2000);
  const forward = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.code)) return; // shortcuts still work
    e.stopImmediatePropagation();
    e.preventDefault();
    window.parent.dispatchEvent(new window.parent.KeyboardEvent(e.type, { code: e.code, key: e.key, repeat: e.repeat, bubbles: true }));
  };
  window.addEventListener('keydown', forward, true);
  window.addEventListener('keyup', forward, true);
}

/*
 * The console's work RAM (128 KB at $7E0000-$7FFFFF), read and written live.
 *
 * It lives somewhere in the emulator's heap. To find it, take a save state (which carries a
 * copy of the RAM in its "RAM:" block) and look for the heap region that matches it exactly at
 * that same instant. Nothing runs in between, so the live RAM is a perfect match.
 */
function gameMemory(emu) {
  const SIZE = 0x20000;
  let base = -1;
  let tries = 0;
  const heap = () => emu.Module.HEAPU8;
  const marker = new TextEncoder().encode('RAM:131072:');

  function indexOf(hay, needle, from = 0, to = hay.length) {
    const first = needle[0];
    outer: for (let i = hay.indexOf(first, from); i !== -1 && i < to - needle.length; i = hay.indexOf(first, i + 1)) {
      for (let j = 1; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
      return i;
    }
    return -1;
  }

  function locate() {
    tries++;
    const info = emu.gameManager.functions.saveStateInfo().split('|');
    if (info[2] !== '1') return false;
    const size = parseInt(info[0], 10), ds = parseInt(info[1], 10);
    const H = heap();
    const st = H.subarray(ds, ds + size);
    const at = indexOf(st, marker);
    if (at < 0) return false;
    const copy = st.subarray(at + marker.length, at + marker.length + SIZE);
    // A 64-byte stretch with plenty of different values, to search the heap for.
    let probe = -1;
    for (let i = 0; i < SIZE - 64; i += 64) if (new Set(copy.subarray(i, i + 64)).size > 24) { probe = i; break; }
    if (probe < 0) return false;
    const pat = copy.slice(probe, probe + 64);
    const found = [];
    for (let i = indexOf(H, pat); i !== -1; i = indexOf(H, pat, i + 1)) {
      const b = i - probe;
      if (b < 0 || (b + SIZE > ds && b < ds + size)) continue; // the save state's own copy
      let same = true;
      for (let k = 0; k < SIZE; k += 1) if (H[b + k] !== copy[k]) { same = false; break; }
      if (same) found.push(b);
      if (found.length > 1) break;
    }
    if (found.length !== 1) return false;
    base = found[0];
    return true;
  }

  const addr = (a) => a & 0x1ffff; // $7E0000-based or plain offsets both work
  const api = {
    /** True once the RAM has been found (tries a few times: a blank screen may not be distinctive). */
    ready() {
      if (base >= 0) return true;
      if (tries > 40) return false;
      try { return locate(); } catch { return false; }
    },
    u8: (a) => (base < 0 ? 0 : heap()[base + addr(a)]),
    u16: (a) => (base < 0 ? 0 : heap()[base + addr(a)] | (heap()[base + addr(a) + 1] << 8)),
    read: (a, n) => (base < 0 ? new Uint8Array(n) : heap().slice(base + addr(a), base + addr(a) + n)),
    write(a, v) { if (base >= 0) heap()[base + addr(a)] = v & 255; },
  };
  return api;
}
