/*
 * Runs one game for the Arcade activity (EmulatorJS + snes9x), in its own frame so the
 * emulator's globals and teardown stay out of Campfire. The parent page drives it:
 *   boot({ rom: Blob, name })  -> starts the game
 *   window.arcade              -> { canvas, audio (MediaStream), input(player, index, value), ... }
 */

// Everything the emulator plays also goes to a MediaStream, so the host can send the sound
// to friends. Emscripten's audio connects to ctx.destination; tee those connections.
(() => {
  const taps = new WeakMap();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = connect.call(this, dest, ...rest);
    if (dest instanceof AudioDestinationNode) {
      let tap = taps.get(this.context);
      if (!tap) {
        tap = this.context.createMediaStreamDestination();
        taps.set(this.context, tap);
        window.__emuAudio = { stream: tap.stream, ctx: this.context };
        window.parent.postMessage({ arcade: 'audio' }, location.origin);
      }
      connect.call(this, tap);
    }
    return r;
  };
})();

window.boot = ({ rom, name }) => new Promise((resolve, reject) => {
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
  window.EJS_Buttons = { netplay: false };
  window.EJS_onGameStart = () => {
    const emu = window.EJS_emulator;
    window.arcade = {
      canvas: emu.canvas,
      audio: () => window.__emuAudio?.stream ?? null,
      resumeAudio: () => window.__emuAudio?.ctx?.resume?.(),
      input: (player, index, value) => emu.gameManager.simulateInput(player, index, value),
      reset: () => emu.gameManager.restart(),
      pause: () => emu.pause(),
      play: () => emu.play(),
      isPaused: () => !!emu.paused,
    };
    resolve(window.arcade);
  };
  const s = document.createElement('script');
  s.src = '/emu/data/loader.js';
  s.onerror = () => reject(new Error('The emulator failed to load'));
  document.body.appendChild(s);
  setTimeout(() => reject(new Error('The game took too long to start')), 60000);
});
