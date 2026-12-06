import { settings, saveSettings } from './settings.js';
import { isDesktop } from './util.js';

/**
 * Hotkeys: push-to-talk, toggle mute, toggle deafen.
 * - Desktop app: bindings are sent to the Electron main process, which listens globally (works while gaming)
 *   and only reports "action down/up" back. The page never sees raw keystrokes.
 * - Browser: works only while the tab is focused.
 * A binding is a key combo: { codes: ['k:ControlLeft', 'k:KeyM'], label: 'Ctrl + M' }.
 */

const ACTIONS = ['ptt', 'mute', 'deafen'];
const platformKey = () => (isDesktop() ? 'desktop' : 'browser');
export const bindingsFor = () => settings.keybinds[platformKey()];

let handler = () => {};

export function initHotkeys(onAction) {
  handler = onAction;
  if (isDesktop()) {
    window.desktop.onHotkey(({ action, state }) => handler(action, state));
    pushDesktopBindings();
  } else {
    initBrowser();
  }
}

function pushDesktopBindings() {
  const b = bindingsFor();
  const out = {};
  for (const a of ACTIONS) out[a] = b[a]?.codes ?? [];
  window.desktop.setBindings(out);
}

export function setBinding(action, binding) {
  settings.keybinds[platformKey()][action] = binding;
  saveSettings('keybinds');
  if (isDesktop()) pushDesktopBindings();
}

/** Resolves to a binding (or null if cancelled with Escape). */
export function recordBinding() {
  if (isDesktop()) {
    return window.desktop.recordBinding();
  }
  return recordBrowser();
}

export function cancelRecording() {
  if (isDesktop()) window.desktop.cancelRecord();
  else browserRecorder?.finish(null);
}

// ---------------- browser implementation ----------------

const pressed = new Set();
const active = new Set();
let browserRecorder = null;

const MOD_CODES = new Set(['k:ControlLeft', 'k:ControlRight', 'k:ShiftLeft', 'k:ShiftRight', 'k:AltLeft', 'k:AltRight', 'k:MetaLeft', 'k:MetaRight']);

function labelFor(code) {
  if (code.startsWith('m:')) return `Mouse ${Number(code.slice(2)) + 1}`;
  const c = code.slice(2);
  return c.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ')
    .replace(/Left$|Right$/, (m) => (/(Control|Shift|Alt|Meta)/.test(c) ? '' : m))
    .replace('Control', 'Ctrl').replace('Backquote', '`');
}

function isTyping(e) {
  const t = e.target;
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
}

function evaluate(e) {
  const b = bindingsFor();
  for (const a of ACTIONS) {
    const codes = b[a]?.codes;
    const down = !!codes?.length && codes.every((c) => pressed.has(c));
    if (down && !active.has(a)) {
      // While typing, ignore single-key bindings without modifiers (so you can still type that letter).
      if (e && isTyping(e) && !codes.some((c) => MOD_CODES.has(c)) && codes.every((c) => c.startsWith('k:'))) continue;
      active.add(a);
      handler(a, 'down');
    } else if (!down && active.has(a)) {
      active.delete(a);
      handler(a, 'up');
    }
  }
}

function initBrowser() {
  const down = (code, e) => {
    if (pressed.has(code)) return;
    pressed.add(code);
    if (browserRecorder) { browserRecorder.peak.add(code); e.preventDefault(); return; }
    evaluate(e);
  };
  const up = (code, e) => {
    pressed.delete(code);
    if (browserRecorder) {
      if (!pressed.size && browserRecorder.peak.size) {
        const codes = [...browserRecorder.peak].sort((a, b) => Number(MOD_CODES.has(b)) - Number(MOD_CODES.has(a)));
        browserRecorder.finish({ codes, label: codes.map(labelFor).join(' + ') });
      }
      return;
    }
    evaluate(e);
  };
  window.addEventListener('keydown', (e) => {
    if (browserRecorder && e.code === 'Escape') { browserRecorder.finish(null); e.preventDefault(); return; }
    down(`k:${e.code}`, e);
  }, true);
  window.addEventListener('keyup', (e) => up(`k:${e.code}`, e), true);
  window.addEventListener('mousedown', (e) => { if (e.button >= 2 || browserRecorder) { if (e.button >= 1) down(`m:${e.button}`, e); } });
  window.addEventListener('mouseup', (e) => { if (e.button >= 1) up(`m:${e.button}`, e); });
  window.addEventListener('blur', () => { pressed.clear(); evaluate(null); });
}

function recordBrowser() {
  browserRecorder?.finish(null);
  return new Promise((resolve) => {
    pressed.clear();
    browserRecorder = {
      peak: new Set(),
      finish(result) { browserRecorder = null; resolve(result); },
    };
  });
}
