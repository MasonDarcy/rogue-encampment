/**
 * Global hotkeys via a low-level keyboard/mouse hook (uiohook-napi).
 * Electron's built-in globalShortcut has no key-up events, which push-to-talk needs.
 *
 * Privacy: raw key events never leave this process. The renderer only receives
 * "action down/up" for the bindings it registered, or a recorded combo while the
 * user is setting a keybind.
 */
const { uIOhook, UiohookKey } = require('uiohook-napi');

const KEY_NAMES = {};
for (const [name, code] of Object.entries(UiohookKey)) KEY_NAMES[code] ??= name;
const MODS = new Set([UiohookKey.Ctrl, UiohookKey.CtrlRight, UiohookKey.Shift, UiohookKey.ShiftRight, UiohookKey.Alt, UiohookKey.AltRight, UiohookKey.Meta, UiohookKey.MetaRight].map((c) => `k:${c}`));
const ESC = `k:${UiohookKey.Escape}`;

let bindings = {}; // action -> combos (codes[][]): any one of them triggers the action
const pressed = new Set();
const active = new Set();
let recorder = null; // { peak: Set, resolve }
let emit = () => {};
let started = false;

function label(code) {
  const [type, n] = code.split(':');
  if (type === 'm') return `Mouse ${n}`;
  const name = KEY_NAMES[Number(n)] ?? `Key ${n}`;
  return name.replace(/Right$/, ' (R)').replace(/^Numpad/, 'Num ').replace('Backquote', '`');
}

function evaluate() {
  for (const [action, combos] of Object.entries(bindings)) {
    const down = combos.some((codes) => codes.length > 0 && codes.every((c) => pressed.has(c)));
    if (down && !active.has(action)) { active.add(action); emit(action, 'down'); }
    else if (!down && active.has(action)) { active.delete(action); emit(action, 'up'); }
  }
}

function finishRecording(result) {
  const r = recorder;
  recorder = null;
  r?.resolve(result);
}

function onDown(code) {
  if (pressed.has(code)) return; // ignore auto-repeat
  pressed.add(code);
  if (recorder) {
    if (code === ESC) return finishRecording(null);
    recorder.peak.add(code);
    return;
  }
  evaluate();
}

function onUp(code) {
  pressed.delete(code);
  if (recorder) {
    if (recorder.peak.size && ![...recorder.peak].some((c) => pressed.has(c))) {
      const codes = [...recorder.peak].sort((a, b) => Number(MODS.has(b)) - Number(MODS.has(a)));
      finishRecording({ codes, label: codes.map(label).join(' + ') });
    }
    return;
  }
  evaluate();
}

function start(onAction) {
  emit = onAction;
  if (started) return;
  uIOhook.on('keydown', (e) => onDown(`k:${e.keycode}`));
  uIOhook.on('keyup', (e) => onUp(`k:${e.keycode}`));
  // Buttons: 1 left, 2 right, 3 middle, 4/5 side buttons. Left/right clicks can't be bound.
  uIOhook.on('mousedown', (e) => { if (e.button >= 3) onDown(`m:${e.button}`); });
  uIOhook.on('mouseup', (e) => { if (e.button >= 3) onUp(`m:${e.button}`); });
  try {
    uIOhook.start();
    started = true;
  } catch (err) {
    console.error('Global hotkeys unavailable:', err);
  }
}

function stop() {
  if (started) { try { uIOhook.stop(); } catch { /* ignore */ } started = false; }
}

function setBindings(b) {
  const clean = {};
  const combo = (codes) => (Array.isArray(codes) ? codes.filter((c) => typeof c === 'string' && /^[km]:\d+$/.test(c)).slice(0, 4) : []);
  for (const action of ['ptt', 'mute', 'deafen']) {
    const v = b?.[action];
    // Either one combo (['k:29', 'k:50'], older pages) or several ([['k:29'], ['m:4']]).
    const combos = Array.isArray(v) && v.some(Array.isArray) ? v.slice(0, 4).map(combo) : [combo(v)];
    clean[action] = combos.filter((c) => c.length);
  }
  // Release anything that's no longer bound so PTT can't get stuck "on".
  for (const action of [...active]) {
    if (!clean[action]?.length) { active.delete(action); emit(action, 'up'); }
  }
  bindings = clean;
  evaluate();
}

function record() {
  finishRecording(null);
  pressed.clear();
  return new Promise((resolve) => { recorder = { peak: new Set(), resolve }; });
}

function cancelRecord() { finishRecording(null); }

module.exports = { start, stop, setBindings, record, cancelRecord };
