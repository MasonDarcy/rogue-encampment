import { h, toast, isDesktop } from './util.js';
import { openModal } from './ui.js';
import { state, call } from './state.js';
import { assess } from './activities/netwatchHealth.js';

/**
 * A one-time nudge in the desktop app to run the security check-up (the same one as in
 * NET//WATCH): this computer's own settings, read by the desktop app (1.4+), and then how it
 * looks from the network, tested by the Pi. Results are only ever shown to this person.
 *
 * Remembered per computer: done, "not now" (asks again in a week), or "don't ask again".
 */

const KEY = 'campfire.checkup';
const SNOOZE = 7 * 864e5;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = (v) => localStorage.setItem(KEY, JSON.stringify(v));
const hasHealth = () => !!window.desktop?.healthCheck;

export function initCheckupPrompt() {
  if (!isDesktop()) return;
  const s = read();
  if (s.never || s.doneAt || (s.snoozeUntil && Date.now() < s.snoozeUntil)) return;
  setTimeout(showCard, 20_000);
}

function showCard() {
  if (document.querySelector('.checkup-card')) return;
  const close = (v) => { card.remove(); if (v) write(v); };
  const card = h('div', { class: 'checkup-card', role: 'dialog', 'aria-label': 'Security check-up' },
    h('div', { class: 'checkup-title' }, '🛡 Quick security check-up?'),
    h('div', { class: 'checkup-text' }, hasHealth()
      ? 'Checks your firewall, antivirus, shared folders and how Windows treats ZeroTier. A few seconds; nothing leaves your computer.'
      : 'The Pi checks which risky ports on this computer other ZeroTier devices can reach. Only you see the result.'),
    h('div', { class: 'checkup-actions' },
      h('button', { class: 'btn btn-primary', onclick: () => { close({ doneAt: Date.now() }); runCheckup(); } }, 'Run it'),
      h('button', { class: 'btn', onclick: () => close({ snoozeUntil: Date.now() + SNOOZE }) }, 'Not now'),
      h('button', { class: 'btn btn-link', onclick: () => { close({ never: true }); toast('OK. It\'s always in NET//WATCH if you want it.', 'success'); } }, 'Don\'t ask again')));
  document.body.appendChild(card);
}

const MARK = { good: '✓', warn: '!', bad: '✗', info: '·' };
const OUTSIDE = {
  stealth: ['good', 'Nothing answers from the network. Ideal.'],
  closed: ['good', 'Nothing open to the network.'],
  open: ['warn', 'A few low-risk things are open.'],
  risky: ['bad', 'Risky ports are open to every ZeroTier device.'],
};

/** Run the check-up and show it in a window. */
export async function runCheckup() {
  const inside = h('div', { class: 'checkup-list' }, h('div', { class: 'hint' }, hasHealth() ? 'Checking this computer…' : ''));
  const outside = h('div', { class: 'checkup-list' });
  const outsideBtn = h('button', { class: 'btn', onclick: () => checkOutside() }, 'Check again');
  openModal({
    title: 'Security check-up',
    body: h('div', { class: 'checkup-body' },
      h('h3', null, 'This computer\'s settings'),
      inside,
      h('h3', null, 'From the network'),
      h('div', { class: 'hint' }, 'The Pi tries the ports attackers use first, like any ZeroTier device could.'),
      outside,
      outsideBtn,
      h('div', { class: 'hint checkup-foot' }, 'Only you see these results.')),
    actions: [{ label: 'Close' }],
    wide: true,
  });

  if (hasHealth()) {
    let r;
    try { r = assess(await window.desktop.healthCheck()); } catch (e) { r = assess({ error: e.message }); }
    inside.innerHTML = '';
    for (const i of r.items) {
      inside.appendChild(h('div', { class: `checkup-item lvl-${i.lvl}` },
        h('b', null, `${MARK[i.lvl]} ${i.title}`),
        i.lvl === 'good' ? null : h('div', null, i.text),
        i.fix ? h('div', { class: 'checkup-fix' }, `Fix: ${i.fix}`) : null));
    }
  } else {
    inside.innerHTML = '';
    inside.appendChild(h('div', { class: 'hint' }, 'Update the desktop app to 1.4 (Shared Files → Get the app) to check this computer\'s settings too.'));
  }
  checkOutside();

  function checkOutside() {
    outsideBtn.disabled = true;
    outside.innerHTML = '';
    outside.appendChild(h('div', { class: 'hint' }, 'Checking…'));
    const done = (r) => {
      clearTimeout(timer);
      state.socket?.off('net:exposure', done);
      outsideBtn.disabled = false;
      outside.innerHTML = '';
      const [lvl, text] = OUTSIDE[r.verdict] ?? ['info', ''];
      outside.appendChild(h('div', { class: `checkup-item lvl-${lvl}` }, h('b', null, `${MARK[lvl]} ${text}`)));
      for (const o of r.open) {
        const l = o.risk === 'high' ? 'bad' : o.risk === 'medium' ? 'warn' : 'info';
        outside.appendChild(h('div', { class: `checkup-item lvl-${l}` }, h('b', null, `${MARK[l]} ${o.port} · ${o.name}`), h('div', null, o.why)));
      }
      if (r.open.some((o) => o.risk !== 'low')) outside.appendChild(h('div', { class: 'checkup-fix' }, 'Fix: Settings → Network & internet → Advanced network settings → ZeroTier One → Public network, or turn the service off.'));
    };
    const fail = (msg) => {
      clearTimeout(timer);
      state.socket?.off('net:exposure', done);
      outsideBtn.disabled = false;
      outside.innerHTML = '';
      outside.appendChild(h('div', { class: 'hint' }, msg));
    };
    const timer = setTimeout(() => fail('No answer from the Pi. Try again in a minute.'), 30_000);
    state.socket?.on('net:exposure', done);
    call('net:expose').catch((e) => fail(e.message));
  }
}
