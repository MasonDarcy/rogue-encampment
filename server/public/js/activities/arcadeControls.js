import { h } from '../util.js';
import { icon } from '../icons.js';

/**
 * Arcade controls: which keys and controller buttons press which SNES button, per person (saved
 * in this browser) and per controller model (an Xbox pad, a PlayStation pad and a cheap USB pad
 * number their buttons differently).
 *
 *   keyButton(code)   -> SNES button index for a keyboard key, or undefined
 *   padMask()         -> SNES buttons held on the controller(s) in use, as a bit mask
 *   openControls()    -> the Controls window: bind, unbind, test live, reset
 *
 * SNES buttons are in RetroArch's joypad order (what the emulator's simulateInput takes).
 */
export const SNES = ['B', 'Y', 'SELECT', 'START', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'A', 'X', 'L', 'R'];
const LABEL = { B: 'B', Y: 'Y', SELECT: 'Select', START: 'Start', UP: 'Up', DOWN: 'Down', LEFT: 'Left', RIGHT: 'Right', A: 'A', X: 'X', L: 'L', R: 'R' };
const ORDER = ['UP', 'DOWN', 'LEFT', 'RIGHT', 'A', 'B', 'X', 'Y', 'L', 'R', 'START', 'SELECT'];
const STORE = 'campfire.arcade.controls';

const DEFAULT_KEYS = {
  ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT',
  KeyX: 'B', KeyZ: 'A', KeyS: 'Y', KeyA: 'X', KeyQ: 'L', KeyE: 'R', Enter: 'START', KeyV: 'SELECT',
};
// A "standard" pad (what browsers report for Xbox/PlayStation/Switch Pro pads): laid out like the
// real SNES pad (the bottom face button is SNES B, the right one SNES A).
const DEFAULT_PAD = {
  buttons: { 0: 'B', 1: 'A', 2: 'Y', 3: 'X', 4: 'L', 5: 'R', 6: 'L', 7: 'R', 8: 'SELECT', 9: 'START', 12: 'UP', 13: 'DOWN', 14: 'LEFT', 15: 'RIGHT' },
  axes: { '0-': 'LEFT', '0+': 'RIGHT', '1-': 'UP', '1+': 'DOWN' },
};
// Names of a standard pad's buttons, for the list.
const STD_NAMES = ['Bottom (A / ✕)', 'Right (B / ○)', 'Left (X / □)', 'Top (Y / △)', 'LB / L1', 'RB / R1', 'LT / L2', 'RT / R2',
  'Back / Share', 'Start / Options', 'Left stick press', 'Right stick press', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Home / Guide'];

let cfg = load();
function load() {
  let c = {};
  try { c = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch { /* reset */ }
  return { keys: c.keys ?? { ...DEFAULT_KEYS }, pads: c.pads ?? {}, deadzone: c.deadzone ?? 0.5, padChoice: c.padChoice ?? 'any' };
}
function save() { localStorage.setItem(STORE, JSON.stringify(cfg)); }

const copyPad = (p) => ({ buttons: { ...p.buttons }, axes: { ...p.axes } });
const profileFor = (gp) => cfg.pads[gp.id] ?? copyPad(DEFAULT_PAD);
const pads = () => [...(navigator.getGamepads?.() ?? [])].filter(Boolean);

export const keyButton = (code) => { const b = cfg.keys[code]; return b ? SNES.indexOf(b) : undefined; };

/** SNES buttons held on one controller. */
function maskOf(gp) {
  const p = profileFor(gp);
  let m = 0;
  gp.buttons.forEach((b, i) => { const s = p.buttons[i]; if (s && (b.pressed || b.value > 0.5)) m |= 1 << SNES.indexOf(s); });
  gp.axes.forEach((v, i) => {
    const s = v <= -cfg.deadzone ? p.axes[`${i}-`] : v >= cfg.deadzone ? p.axes[`${i}+`] : null;
    if (s) m |= 1 << SNES.indexOf(s);
  });
  return m;
}
export function padMask() {
  let m = 0;
  for (const gp of pads()) if (cfg.padChoice === 'any' || cfg.padChoice === gp.id) m |= maskOf(gp);
  return m;
}

// ---------- labels ----------
function keyLabel(code) {
  const arrows = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
  if (arrows[code]) return arrows[code];
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad/.test(code)) return `Num ${code.slice(6)}`;
  return code.replace(/(Left|Right)$/, ' $1').replace(/^Shift /, 'Shift ').trim();
}
function padInputLabel(gp, kind, key) {
  if (kind === 'axis') {
    const [, i, dir] = key.match(/^(\d+)([+-])$/);
    if (gp?.mapping === 'standard' && i < 4) return `${i < 2 ? 'Left' : 'Right'} stick ${i % 2 ? (dir === '-' ? 'up' : 'down') : (dir === '-' ? 'left' : 'right')}`;
    return `Axis ${i} ${dir}`;
  }
  return gp?.mapping === 'standard' ? STD_NAMES[key] ?? `Button ${key}` : `Button ${key}`;
}
const shortName = (id) => id.replace(/\s*\(.*?Vendor.*?\)\s*/i, ' ').replace(/\s+/g, ' ').trim().slice(0, 48) || 'Controller';

// ---------- the Controls window ----------
let openWin = null;
export const controlsOpen = () => !!openWin;

export function openControls() {
  if (openWin) return;
  let tab = 'pad';
  let editing = pads()[0]?.id ?? null; // which controller's buttons the list shows
  let capture = null; // { snes, kind: 'key'|'pad', baseline }
  const list = h('div', { class: 'ac-list' });
  const tabs = h('div', { class: 'ac-tabs' });
  const extra = h('div', { class: 'ac-extra' });
  const hint = h('div', { class: 'ac-hint' });
  const close = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', trackKeys);
    window.removeEventListener('keyup', trackKeys);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('gamepadconnected', redraw);
    window.removeEventListener('gamepaddisconnected', redraw);
    modal.remove();
    openWin = null;
  };
  const modal = h('div', { class: 'ar-modal', onclick: (e) => { if (e.target === modal) close(); } },
    h('div', { class: 'ar-modal-box ac-box' },
      h('div', { class: 'ar-modal-head' }, h('h3', null, 'Controls'), h('button', { class: 'ar-x', title: 'Close', onclick: close }, icon('close', 18))),
      h('p', { class: 'ar-sub' }, 'What presses each SNES button when you hold a controller seat. Saved on this computer. Press something to test it: its row lights up.'),
      tabs, hint, list, extra));
  document.body.appendChild(modal);
  openWin = modal;

  function bindingsFor(snes) {
    if (tab === 'keys') return Object.entries(cfg.keys).filter(([, s]) => s === snes).map(([code]) => ({ kind: 'key', key: code, label: keyLabel(code) }));
    const gp = pads().find((p) => p.id === editing);
    const prof = gp ? profileFor(gp) : DEFAULT_PAD;
    return [
      ...Object.entries(prof.buttons).filter(([, s]) => s === snes).map(([i]) => ({ kind: 'button', key: i, label: padInputLabel(gp, 'button', Number(i)) })),
      ...Object.entries(prof.axes).filter(([, s]) => s === snes).map(([k]) => ({ kind: 'axis', key: k, label: padInputLabel(gp, 'axis', k) })),
    ];
  }
  function editProfile(fn) {
    const gp = pads().find((p) => p.id === editing);
    if (!gp) return;
    const prof = copyPad(profileFor(gp));
    fn(prof);
    cfg.pads[gp.id] = prof;
    save();
  }
  function remove(snes, b) {
    if (b.kind === 'key') delete cfg.keys[b.key];
    else editProfile((p) => { delete (b.kind === 'axis' ? p.axes : p.buttons)[b.key]; });
    save();
    redraw();
  }
  function startCapture(snes) {
    const gp = pads().find((p) => p.id === editing);
    capture = { snes, kind: tab === 'keys' ? 'key' : 'pad', baseline: gp ? { buttons: gp.buttons.map((b) => b.pressed), axes: [...gp.axes] } : null };
    redraw();
  }
  // Keys: while capturing, the next key binds (Esc cancels); otherwise Esc closes.
  const onKey = (e) => {
    if (!capture) { if (e.key === 'Escape') { e.preventDefault(); close(); } return; }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') { capture = null; redraw(); return; }
    if (capture.kind !== 'key') return;
    cfg.keys[e.code] = capture.snes; // a key presses one SNES button: rebinding moves it
    save();
    capture = null;
    redraw();
  };
  window.addEventListener('keydown', onKey, true);

  function redraw() {
    if (editing && !pads().some((p) => p.id === editing)) editing = pads()[0]?.id ?? null;
    if (!editing) editing = pads()[0]?.id ?? null;
    tabs.innerHTML = '';
    tabs.append(
      h('button', { class: `ar-chip ${tab === 'pad' ? 'on' : ''}`, onclick: () => { tab = 'pad'; capture = null; redraw(); } }, 'Controller'),
      h('button', { class: `ar-chip ${tab === 'keys' ? 'on' : ''}`, onclick: () => { tab = 'keys'; capture = null; redraw(); } }, 'Keyboard'));
    hint.innerHTML = '';
    if (tab === 'pad') {
      const connected = pads();
      if (!connected.length) hint.append(h('div', { class: 'ac-warn' }, 'No controller found. Plug one in (or turn it on) and press any button on it.'));
      else {
        const pick = h('select', { class: 'ar-pick' }, connected.map((p) => h('option', { value: p.id }, shortName(p.id))));
        pick.value = editing;
        pick.onchange = () => { editing = pick.value; capture = null; redraw(); };
        hint.append(h('label', { class: 'ac-field' }, h('span', null, 'Setting up'), pick));
      }
    }
    list.innerHTML = '';
    for (const snes of ORDER) {
      const binds = bindingsFor(snes);
      const capturing = capture?.snes === snes;
      list.append(h('div', { class: 'ac-row', dataset: { snes } },
        h('div', { class: `ac-snes s-${snes.toLowerCase()}` }, LABEL[snes]),
        h('div', { class: 'ac-binds' },
          binds.map((b) => h('span', { class: 'kb-chip' }, b.label, h('button', { class: 'kb-x', title: 'Remove', onclick: () => remove(snes, b) }, icon('close', 14)))),
          capturing ? h('span', { class: 'ac-capture' }, tab === 'keys' ? 'Press a key… (Esc to cancel)' : 'Press a button or move a stick…')
            : h('button', { class: 'ar-btn small ghost', disabled: tab === 'pad' && !editing, onclick: () => startCapture(snes) }, '+ Add'))));
    }
    extra.innerHTML = '';
    if (tab === 'pad') {
      const dz = h('input', { type: 'range', min: '0.15', max: '0.9', step: '0.05', value: String(cfg.deadzone) });
      const dzv = h('b', null, `${Math.round(cfg.deadzone * 100)}%`);
      dz.oninput = () => { cfg.deadzone = Number(dz.value); dzv.textContent = `${Math.round(cfg.deadzone * 100)}%`; save(); };
      const which = h('select', { class: 'ar-pick' }, h('option', { value: 'any' }, 'Any controller'), pads().map((p) => h('option', { value: p.id }, `Only ${shortName(p.id)}`)));
      which.value = pads().some((p) => p.id === cfg.padChoice) ? cfg.padChoice : 'any';
      which.onchange = () => { cfg.padChoice = which.value; save(); };
      extra.append(
        h('label', { class: 'ac-field' }, h('span', null, 'Stick dead zone (how far you push before it counts) '), dzv, dz),
        h('label', { class: 'ac-field' }, h('span', null, 'Play with'), which),
        h('div', { class: 'ar-row' }, h('button', { class: 'ar-btn small ghost', disabled: !editing, onclick: () => { if (editing) { delete cfg.pads[editing]; save(); redraw(); } } }, 'Reset this controller')));
    } else {
      extra.append(h('div', { class: 'ar-row' }, h('button', { class: 'ar-btn small ghost', onclick: () => { cfg.keys = { ...DEFAULT_KEYS }; save(); redraw(); } }, 'Reset keyboard')));
    }
  }
  window.addEventListener('gamepadconnected', redraw);
  window.addEventListener('gamepaddisconnected', redraw);
  redraw();

  // Live: light up the rows being pressed, and catch the next controller input while binding.
  const held = new Set();
  const keyHeld = new Set();
  const trackKeys = (e) => { if (e.type === 'keydown') keyHeld.add(e.code); else keyHeld.delete(e.code); };
  window.addEventListener('keydown', trackKeys);
  window.addEventListener('keyup', trackKeys);
  let raf = 0;
  const tick = () => {
    if (!modal.isConnected) { window.removeEventListener('keydown', trackKeys); window.removeEventListener('keyup', trackKeys); return; }
    const gp = pads().find((p) => p.id === editing);
    if (capture?.kind === 'pad' && gp) {
      const base = capture.baseline ?? { buttons: [], axes: [] };
      const bi = gp.buttons.findIndex((b, i) => b.pressed && !base.buttons[i]);
      const ai = gp.axes.findIndex((v, i) => Math.abs(v) > 0.6 && Math.abs(base.axes[i] ?? 0) < 0.3);
      if (bi >= 0 || ai >= 0) {
        const snes = capture.snes;
        editProfile((p) => {
          if (bi >= 0) p.buttons[bi] = snes;
          else p.axes[`${ai}${gp.axes[ai] < 0 ? '-' : '+'}`] = snes;
        });
        capture = null;
        redraw();
      } else if (capture.baseline) {
        // something already held when binding started: let go of it before it can count
        capture.baseline = { buttons: gp.buttons.map((b, i) => b.pressed && base.buttons[i]), axes: gp.axes.map((v, i) => (Math.abs(base.axes[i] ?? 0) >= 0.3 ? v : 0)) };
      }
    }
    let m = 0;
    if (tab === 'pad' && gp) m = maskOf(gp);
    if (tab === 'keys') for (const c of keyHeld) { const b = keyButton(c); if (b !== undefined) m |= 1 << b; }
    for (const row of list.children) {
      const on = !!(m & (1 << SNES.indexOf(row.dataset.snes)));
      if (on !== held.has(row)) { row.classList.toggle('pressed', on); if (on) held.add(row); else held.delete(row); }
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
