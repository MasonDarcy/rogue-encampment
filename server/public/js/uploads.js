import { h, add, iconBtn, formatSize, toast } from './util.js';

/**
 * Upload queue for Shared Files. Lives outside any view, so uploads keep going while you
 * switch channels or join voice. Each file is its own request: progress, cancel and errors
 * are per file, and a failed file doesn't take a whole folder upload down with it.
 */

const MAX_PARALLEL = 3;
const items = []; // { id, file, dir, relpath, loaded, state, xhr, error }
let nextId = 1;
let panel = null;
let collapsed = false;
let speedSamples = []; // [time, totalLoaded]

/** files: [{ file, relpath }] where relpath is e.g. "Holiday/day1/img.jpg" (or just the file name). */
export function enqueueUploads(files, dir) {
  for (const { file, relpath } of files) {
    items.push({ id: nextId++, file, dir, relpath: relpath || file.name, loaded: 0, state: 'queued' });
  }
  collapsed = false;
  pump();
  render();
}

export function hasActiveUploads() { return items.some((i) => i.state === 'queued' || i.state === 'uploading'); }

function pump() {
  while (items.filter((i) => i.state === 'uploading').length < MAX_PARALLEL) {
    const next = items.find((i) => i.state === 'queued');
    if (!next) break;
    start(next);
  }
}

function start(item) {
  item.state = 'uploading';
  const xhr = new XMLHttpRequest();
  item.xhr = xhr;
  xhr.open('POST', `/api/shared/upload?path=${encodeURIComponent(item.dir)}`);
  xhr.upload.onprogress = (e) => { if (e.lengthComputable) { item.loaded = Math.min(e.loaded, item.file.size); scheduleRender(); } };
  xhr.onload = () => {
    let data = {};
    try { data = JSON.parse(xhr.responseText); } catch { /* ignore */ }
    if (xhr.status >= 200 && xhr.status < 300 && !(data.errors?.length && !data.uploaded?.length)) {
      item.state = 'done';
      item.loaded = item.file.size;
    } else {
      item.state = 'error';
      item.error = data.error || data.errors?.[0] || `Failed (${xhr.status})`;
      toast(`${item.file.name}: ${item.error}`, 'error');
    }
    finish();
  };
  xhr.onerror = () => { item.state = 'error'; item.error = 'Network error'; finish(); };
  xhr.onabort = () => { item.state = 'canceled'; finish(); };
  const form = new FormData();
  form.append('relpath', item.relpath); // must come before the file part
  form.append('file', item.file, item.file.name);
  xhr.send(form);
}

function finish() {
  pump();
  render();
  if (!hasActiveUploads()) {
    const done = items.filter((i) => i.state === 'done').length;
    const failed = items.filter((i) => i.state === 'error').length;
    if (done) toast(`Uploaded ${done} file${done === 1 ? '' : 's'}${failed ? `, ${failed} failed` : ''}`, failed ? 'error' : 'success');
    // All good: tidy the panel away after a moment. Failures stay so they can be retried.
    if (!failed) setTimeout(() => { if (!hasActiveUploads() && !items.some((i) => i.state === 'error')) clearFinished(); }, 6000);
  }
}

function cancel(item) {
  if (item.state === 'uploading') item.xhr.abort();
  else if (item.state === 'queued') { item.state = 'canceled'; render(); }
}

function retry(item) {
  item.state = 'queued';
  item.loaded = 0;
  item.error = null;
  pump();
  render();
}

function clearFinished() {
  for (let i = items.length - 1; i >= 0; i--) if (!['queued', 'uploading'].includes(items[i].state)) items.splice(i, 1);
  render();
}

let renderQueued = false;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  setTimeout(() => { renderQueued = false; render(); }, 200);
}

function speed() {
  const now = performance.now();
  const total = items.reduce((s, i) => s + i.loaded, 0);
  speedSamples.push([now, total]);
  speedSamples = speedSamples.filter(([t]) => now - t < 3000);
  const [t0, l0] = speedSamples[0];
  return now - t0 > 300 ? ((total - l0) / (now - t0)) * 1000 : 0;
}

function render() {
  if (!items.length) { panel?.remove(); panel = null; return; }
  if (!panel) {
    panel = h('div', { class: 'upload-panel' });
    document.body.appendChild(panel);
  }
  const active = items.filter((i) => i.state === 'queued' || i.state === 'uploading');
  const totalBytes = active.reduce((s, i) => s + i.file.size, 0);
  const loadedBytes = active.reduce((s, i) => s + i.loaded, 0);
  const bps = active.length ? speed() : 0;
  const eta = bps > 0 ? Math.round((totalBytes - loadedBytes) / bps) : null;
  const title = active.length
    ? `Uploading ${active.length} file${active.length === 1 ? '' : 's'} · ${formatSize(bps)}/s${eta !== null ? ` · ${eta > 90 ? `${Math.round(eta / 60)} min` : `${eta}s`} left` : ''}`
    : 'Uploads finished';

  panel.innerHTML = '';
  add(panel,
    h('div', { class: 'up-head', onclick: () => { collapsed = !collapsed; render(); } },
      h('span', null, title),
      !active.length ? iconBtn('close', 'Close', (e) => { e.stopPropagation(); clearFinished(); }) : null),
    active.length ? h('div', { class: 'up-total' }, h('div', { style: { width: `${totalBytes ? (loadedBytes / totalBytes) * 100 : 0}%` } })) : null,
    collapsed ? null : h('div', { class: 'up-list' }, items.slice(-200).reverse().map((i) => h('div', { class: `up-item ${i.state}` },
      h('div', { class: 'up-name', title: i.relpath }, i.relpath),
      h('div', { class: 'up-sub' },
        i.state === 'error' ? i.error
          : i.state === 'done' ? `${formatSize(i.file.size)} · done`
            : i.state === 'canceled' ? 'Canceled'
              : `${formatSize(i.loaded)} of ${formatSize(i.file.size)}`),
      i.state === 'uploading' || i.state === 'queued'
        ? h('div', { class: 'up-bar' }, h('div', { style: { width: `${i.file.size ? (i.loaded / i.file.size) * 100 : 0}%` } }))
        : null,
      i.state === 'uploading' || i.state === 'queued' ? iconBtn('close', 'Cancel', () => cancel(i), 'up-x')
        : i.state === 'error' || i.state === 'canceled' ? iconBtn('upload', 'Retry', () => retry(i), 'up-x') : null))));
}

window.addEventListener('beforeunload', (e) => {
  if (hasActiveUploads()) { e.preventDefault(); e.returnValue = ''; }
});

/** Collect files from a drop, walking into dropped folders. Returns [{ file, relpath }]. */
export async function filesFromDrop(dataTransfer) {
  const entries = [...dataTransfer.items].map((it) => it.webkitGetAsEntry?.()).filter(Boolean);
  if (!entries.length) return [...dataTransfer.files].map((file) => ({ file, relpath: file.name }));
  const out = [];
  const walk = async (entry, prefix) => {
    if (entry.isFile) {
      const file = await new Promise((res, rej) => entry.file(res, rej));
      out.push({ file, relpath: prefix + file.name });
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise((res, rej) => reader.readEntries(res, rej));
        for (const child of batch) await walk(child, `${prefix}${entry.name}/`);
      } while (batch.length);
    }
  };
  for (const e of entries) await walk(e, '');
  return out;
}
