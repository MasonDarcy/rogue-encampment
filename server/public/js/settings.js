// Local, per-device settings (persisted in localStorage).
const KEY = 'campfire.settings.v1';

const DEFAULTS = {
  inputDevice: '',
  outputDevice: '',
  videoDevice: '',
  inputMode: 'vad', // 'vad' | 'ptt'
  vadThreshold: -50, // dB
  pttReleaseDelay: 200, // ms
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
  outputVolume: 1,
  // A binding is { codes: string[], label: string }; desktop uses native key codes, browser uses KeyboardEvent.code.
  keybinds: {
    desktop: { ptt: null, mute: null, deafen: null },
    browser: { ptt: null, mute: null, deafen: null },
  },
  userVolumes: {}, // userId -> 0..2
  streamVolumes: {}, // userId -> 0..2
  localMutes: {}, // userId -> true
  streamQuality: '1080p60',
  streamAudio: true,
  notifications: 'mentions', // 'all' | 'mentions' | 'none'
  sounds: true,
  soundPack: 'campfire', // see sounds.js PACKS
  soundVolume: 1,
  soundMap: {}, // event -> pack id | 'off' | 'custom'
  soundCustom: {}, // event -> uploaded clip (attachment id)
  linkPreviews: true,
  showMembers: true,
  lastRead: {}, // channelId -> messageId
};

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      ...structuredClone(DEFAULTS),
      ...s,
      keybinds: {
        desktop: { ...DEFAULTS.keybinds.desktop, ...s.keybinds?.desktop },
        browser: { ...DEFAULTS.keybinds.browser, ...s.keybinds?.browser },
      },
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export const settings = load();
const listeners = new Set();

let saveTimer = 0;
export function saveSettings(changedKey) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(settings)), 150);
  for (const fn of listeners) fn(changedKey);
}

export function setSetting(key, value) {
  settings[key] = value;
  saveSettings(key);
}

export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
