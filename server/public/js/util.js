import { icon } from './icons.js';

/** Tiny DOM builder. Strings become text nodes (never HTML), so it is XSS-safe by default. */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k in el && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  append(el, children);
  return el;
}

/** Append children like h() does: arrays are flattened, null/false skipped, strings become text. */
export function add(el, ...children) { append(el, children); return el; }

function append(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function iconBtn(name, title, onClick, extraClass = '') {
  return h('button', { class: `icon-btn ${extraClass}`, title, 'aria-label': title, onclick: onClick }, icon(name));
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes, i = -1;
  do { v /= 1024; i++; } while (v >= 1024 && i < units.length - 1);
  return `${v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0)} ${units[i]}`;
}

const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatTimestamp(ts) {
  const d = new Date(ts);
  const now = new Date();
  const yest = new Date(now); yest.setDate(now.getDate() - 1);
  if (sameDay(d, now)) return `Today at ${formatTime(ts)}`;
  if (sameDay(d, yest)) return `Yesterday at ${formatTime(ts)}`;
  return `${d.toLocaleDateString()} ${formatTime(ts)}`;
}

export function formatDate(ts) {
  return new Date(ts).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' });
}

export function isSameDay(a, b) { return sameDay(new Date(a), new Date(b)); }

export function avatar(user, size = 40, { status } = {}) {
  const name = user?.displayName || user?.username || '?';
  const el = h('div', { class: 'avatar', style: { width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.42)}px`, background: user?.color || '#5865f2' } });
  if (user?.avatarId) el.appendChild(h('img', { src: `/files/${user.avatarId}/avatar`, alt: '', draggable: false, loading: 'lazy' }));
  else el.textContent = [...name][0]?.toUpperCase() ?? '?';
  if (status === undefined) return el;
  return h('div', { class: 'avatar-wrap' }, el, h('div', { class: `status-dot ${status ? '' : 'offline'}` }));
}

let toastTimer = 0;
export function toast(message, kind = '') {
  const el = h('div', { class: `toast ${kind}` }, message);
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), kind === 'error' ? 5000 : 3000);
  return toastTimer++;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function throttle(fn, ms) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  };
}

export const isDesktop = () => typeof window.desktop === 'object' && window.desktop !== null;
