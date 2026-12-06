const { contextBridge, ipcRenderer } = require('electron');

// The minimal, privileged API the Campfire web client uses when running inside the desktop app.
contextBridge.exposeInMainWorld('desktop', {
  platform: process.platform,
  version: (process.argv.find((a) => a.startsWith('--campfire-version=')) || '').split('=')[1] || '',

  getSources: () => ipcRenderer.invoke('screen:sources'),
  selectSource: (id, audio) => ipcRenderer.invoke('screen:select', id, audio),

  setBindings: (bindings) => ipcRenderer.invoke('hotkeys:set', bindings),
  recordBinding: () => ipcRenderer.invoke('hotkeys:record'),
  cancelRecord: () => ipcRenderer.invoke('hotkeys:cancel'),
  onHotkey: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('hotkey', listener);
    return () => ipcRenderer.removeListener('hotkey', listener);
  },

  saveServer: (url) => ipcRenderer.invoke('app:save-server', url),
  getServer: () => ipcRenderer.invoke('app:get-server'),
  changeServer: () => ipcRenderer.invoke('app:change-server'),
  flashFrame: () => ipcRenderer.invoke('app:flash'),
  getAutoStart: () => ipcRenderer.invoke('app:get-autostart'),
  setAutoStart: (on) => ipcRenderer.invoke('app:set-autostart', on),
});
