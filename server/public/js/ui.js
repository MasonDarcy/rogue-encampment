import { h, iconBtn } from './util.js';

// ---------------- modals ----------------

export function openModal({ title, body, actions = [], wide = false, onClose }) {
  const layer = document.getElementById('modals');
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.remove();
    document.removeEventListener('keydown', onKey, true);
    onClose?.();
  };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const footer = actions.length
    ? h('div', { class: 'modal-footer' }, actions.map((a) =>
      h('button', {
        class: `btn ${a.kind ? `btn-${a.kind}` : ''}`,
        onclick: async (e) => {
          if (!a.onClick) return close();
          const btn = e.currentTarget;
          btn.disabled = true;
          try { if ((await a.onClick()) !== false) close(); } finally { if (!closed) btn.disabled = false; }
        },
      }, a.label)))
    : null;
  const modal = h('div', { class: `modal ${wide ? 'wide' : ''}`, role: 'dialog' },
    h('div', { class: 'modal-header' }, h('h2', null, title), iconBtn('close', 'Close', close)),
    h('div', { class: 'modal-body' }, body),
    footer);
  const backdrop = h('div', { class: 'modal-backdrop', onmousedown: (e) => { if (e.target === backdrop) close(); } }, modal);
  layer.appendChild(backdrop);
  document.addEventListener('keydown', onKey, true);
  setTimeout(() => modal.querySelector('input, textarea, select')?.focus(), 30);
  return { close, modal };
}

export function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = true }) {
  return new Promise((resolve) => {
    let ok = false;
    openModal({
      title,
      body: h('p', { style: { margin: '0 0 8px', lineHeight: 1.4 } }, message),
      actions: [
        { label: 'Cancel', kind: 'link' },
        { label: confirmLabel, kind: danger ? 'danger' : 'primary', onClick: () => { ok = true; } },
      ],
      onClose: () => resolve(ok),
    });
  });
}

export function promptDialog({ title, label, value = '', placeholder = '', confirmLabel = 'Save', validate }) {
  return new Promise((resolve) => {
    let result = null;
    const input = h('input', { class: 'input', value, placeholder, maxLength: 100 });
    const err = h('div', { class: 'error-text', hidden: true });
    const submit = async () => {
      const v = input.value.trim();
      const msg = validate ? await validate(v) : null;
      if (msg) { err.textContent = msg; err.hidden = false; return false; }
      result = v;
    };
    const m = openModal({
      title,
      body: h('div', { class: 'field' }, h('label', null, label), input, err),
      actions: [{ label: 'Cancel', kind: 'link' }, { label: confirmLabel, kind: 'primary', onClick: submit }],
      onClose: () => resolve(result),
    });
    input.addEventListener('keydown', async (e) => { if (e.key === 'Enter') { if ((await submit()) !== false) m.close(); } });
  });
}

export function lightbox(src, href) {
  const el = h('div', { class: 'lightbox', onclick: (e) => { if (e.target === el || e.target.tagName === 'IMG') close(); } },
    h('img', { src, alt: '' }),
    h('a', { href, target: '_blank', rel: 'noopener' }, 'Open original'));
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey, true); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  document.getElementById('modals').appendChild(el);
}

// ---------------- context menu ----------------

let openMenu = null;
export function closeContextMenu() {
  openMenu?.remove();
  openMenu = null;
}

/**
 * items: { label, onClick, danger } | { sep: true } | { header } |
 *        { slider: { label, value, min, max, step, format, onInput } } | { checkbox: { label, checked, onChange } }
 */
export function contextMenu(x, y, items) {
  closeContextMenu();
  const menu = h('div', { class: 'ctxmenu', oncontextmenu: (e) => e.preventDefault() });
  for (const it of items) {
    if (!it) continue;
    if (it.sep) menu.appendChild(h('div', { class: 'ctx-sep' }));
    else if (it.header) menu.appendChild(h('div', { class: 'ctx-header' }, it.header));
    else if (it.slider) {
      const s = it.slider;
      const val = h('span', null, s.format(s.value));
      const input = h('input', { type: 'range', min: s.min, max: s.max, step: s.step ?? 1, value: String(s.value) });
      input.addEventListener('input', () => { const v = Number(input.value); val.textContent = s.format(v); s.onInput(v); });
      menu.appendChild(h('div', { class: 'ctx-slider' }, h('div', { class: 'cs-label' }, h('span', null, s.label), val), input));
    } else if (it.checkbox) {
      const c = it.checkbox;
      const box = h('input', { type: 'checkbox', checked: c.checked });
      menu.appendChild(h('div', {
        class: 'ctx-item',
        onclick: () => { box.checked = !box.checked; c.onChange(box.checked); },
      }, h('span', null, c.label), box));
    } else {
      menu.appendChild(h('div', { class: `ctx-item ${it.danger ? 'danger' : ''}`, onclick: () => { closeContextMenu(); it.onClick(); } }, it.label));
    }
  }
  document.getElementById('ctxmenu-layer').appendChild(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = `${Math.min(x, window.innerWidth - r.width - 8)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - r.height - 8)}px`;
  openMenu = menu;
}

document.addEventListener('mousedown', (e) => {
  if (openMenu && !openMenu.contains(e.target)) closeContextMenu();
  if (openPopout && !openPopout.contains(e.target)) closePopout();
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeContextMenu(); closePopout(); } });
window.addEventListener('blur', closeContextMenu);

// ---------------- popouts ----------------

let openPopout = null;
export function closePopout() { openPopout?.remove(); openPopout = null; }
export function popout(anchorRect, content) {
  closePopout();
  const el = h('div', { class: 'popout' }, content);
  document.getElementById('ctxmenu-layer').appendChild(el);
  const r = el.getBoundingClientRect();
  let left = anchorRect.right + 8;
  if (left + r.width > window.innerWidth - 8) left = anchorRect.left - r.width - 8;
  el.style.left = `${Math.max(8, left)}px`;
  el.style.top = `${Math.max(8, Math.min(anchorRect.top, window.innerHeight - r.height - 8))}px`;
  openPopout = el;
}
