const { contextBridge, ipcRenderer } = require('electron');

// The minimal, privileged API the Campfire web client uses when running inside the desktop app.
contextBridge.exposeInMainWorld('desktop', {
  platform: process.platform,
  version: (process.argv.find((a) => a.startsWith('--campfire-version=')) || '').split('=')[1] || '',

  getSources: () => ipcRenderer.invoke('screen:sources'),
  selectSource: (id, audio) => ipcRenderer.invoke('screen:select', id, audio),

  // Self-update from the server's "Get the app" folder.
  installUpdate: (info) => ipcRenderer.invoke('update:install', info),
  onUpdateProgress: (cb) => {
    const listener = (_e, p) => cb(p);
    ipcRenderer.on('update:progress', listener);
    return () => ipcRenderer.removeListener('update:progress', listener);
  },

  // Desktop audio minus Campfire's own sound (Windows 10 2004+). Data: 48 kHz stereo float32 chunks.
  loopbackStart: () => ipcRenderer.invoke('loopback:start'),
  loopbackStop: () => ipcRenderer.invoke('loopback:stop'),
  onLoopbackData: (cb) => {
    const listener = (_e, chunk) => cb(chunk);
    ipcRenderer.on('loopback:data', listener);
    return () => ipcRenderer.removeListener('loopback:data', listener);
  },

  // Security check-up for NET//WATCH (1.4+): read-only facts about this PC's protection.
  healthCheck: () => ipcRenderer.invoke('health:check'),

  hotkeysMulti: true, // several keybinds per action (1.2+)
  setBindings: (bindings) => ipcRenderer.invoke('hotkeys:set', bindings),
  recordBinding: () => ipcRenderer.invoke('hotkeys:record'),
  cancelRecord: () => ipcRenderer.invoke('hotkeys:cancel'),
  onHotkey: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('hotkey', listener);
    return () => ipcRenderer.removeListener('hotkey', listener);
  },

  // PC games the Arcade launches (1.3+): the program is one picked in a file dialog.
  gameInfo: (id) => ipcRenderer.invoke('games:get', id),
  pickGame: (id, name) => ipcRenderer.invoke('games:pick', id, name),
  launchGame: (id, name) => ipcRenderer.invoke('games:launch', id, name),
  onGameExit: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('games:exit', listener);
    return () => ipcRenderer.removeListener('games:exit', listener);
  },
  // Play it inside Campfire (1.5+, Windows): its window kept over a rectangle of the page (CSS pixels;
  // null hides it). Only a game this app started.
  canDock: process.platform === 'win32',
  dockGame: (id, rect) => ipcRenderer.invoke('games:dock', id, rect),
  undockGame: (id) => ipcRenderer.invoke('games:undock', id),
  focusGame: (id) => ipcRenderer.invoke('games:focus', id),
  onGameUndocked: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('games:undocked', listener);
    return () => ipcRenderer.removeListener('games:undocked', listener);
  },

  saveServer:(url) => ipcRenderer.invoke('app:save-server', url),
  getServer: () => ipcRenderer.invoke('app:get-server'),
  changeServer: () => ipcRenderer.invoke('app:change-server'),
  flashFrame: () => ipcRenderer.invoke('app:flash'),
  retry: () => ipcRenderer.invoke('app:retry'),
  // Times this app couldn't reach the server, not yet reported (1.4.2+; see main.js).
  takeReachReport: () => ipcRenderer.invoke('net:take-reach'),
  getAutoStart: () => ipcRenderer.invoke('app:get-autostart'),
  setAutoStart: (on) => ipcRenderer.invoke('app:set-autostart', on),
});
