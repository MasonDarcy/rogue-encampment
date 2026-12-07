import { state, on, call, sortedChannels, displayName } from './state.js';
import { h, add, iconBtn, formatSize, formatTimestamp, toast } from './util.js';
import { icon } from './icons.js';
import { api } from './api.js';
import { openModal, confirmDialog, promptDialog, contextMenu, lightbox } from './ui.js';
import { enqueueUploads, filesFromDrop } from './uploads.js';

const DRAG_TYPE = 'application/x-campfire-path';

export const encodePath = (p) => p.split('/').filter(Boolean).map(encodeURIComponent).join('/');
export const downloadUrl = (p, inline = false) => `/shared/dl/${encodePath(p)}${inline ? '?inline' : ''}`;
export const shareLink = (p) => `${location.origin}/#files/${encodePath(p)}`;

function typeIcon(e) {
  if (e.type === 'dir') return icon('folder');
  if (e.mime?.startsWith('image/')) return icon('image');
  if (e.mime?.startsWith('video/')) return icon('movie');
  if (e.mime?.startsWith('audio/')) return icon('music');
  return icon('file');
}

const previewable = (e) => e.type === 'file' && /^(image|video|audio)\//.test(e.mime ?? '') || e.mime === 'text/plain';

/** The Shared Files browser. */
export function mountFiles(container, initialPath = '') {
  let path = initialPath;
  let entries = [];
  let info = {};
  let sort = { key: 'name', dir: 1 };
  let query = '';
  let searchResults = null;
  let loading = false;
  let searchTimer = 0;
  let highlight = null; // file name to point out after opening a link to it

  const header = h('div', { class: 'main-header files-header' });
  const toolbar = h('div', { class: 'files-toolbar' });
  const list = h('div', { class: 'files-list' });
  const footer = h('div', { class: 'files-footer' });
  const overlay = h('div', { class: 'drop-overlay', hidden: true }, h('div', null, 'Drop files or folders to upload'));
  const storage = h('div', { class: 'files-storage' });
  const body = h('div', { class: 'files-body' }, storage, toolbar, list, footer, overlay);
  add(container, header, body);

  const fileInput = h('input', { type: 'file', multiple: true, hidden: true });
  const folderInput = h('input', { type: 'file', multiple: true, hidden: true, webkitdirectory: true });
  add(body, fileInput, folderInput);
  fileInput.addEventListener('change', () => { enqueueUploads([...fileInput.files].map((file) => ({ file, relpath: file.name })), path); fileInput.value = ''; });
  folderInput.addEventListener('change', () => { enqueueUploads([...folderInput.files].map((file) => ({ file, relpath: file.webkitRelativePath || file.name })), path); folderInput.value = ''; });

  const search = h('input', { class: 'files-search', type: 'search', placeholder: 'Search all shared files', spellcheck: false });
  search.addEventListener('input', () => {
    query = search.value.trim();
    clearTimeout(searchTimer);
    if (query.length < 2) { searchResults = null; renderList(); return; }
    searchTimer = setTimeout(runSearch, 250);
  });

  async function runSearch() {
    try {
      const res = await api.get(`/api/shared/search?q=${encodeURIComponent(query)}`);
      if (search.value.trim() === query) { searchResults = res.results; renderList(); }
    } catch (e) { toast(e.message, 'error'); }
  }

  function go(p) {
    path = p;
    query = '';
    search.value = '';
    searchResults = null;
    history.replaceState(null, '', p ? `#files/${encodePath(p)}` : '#files');
    load();
  }

  // How full the server is, and what of it is ours.
  let storageAt = 0;
  async function refreshStorage(force = false) {
    if (!force && Date.now() - storageAt < 5000) return;
    storageAt = Date.now();
    let st;
    try { st = await api.get('/api/storage'); } catch { return; }
    if (st.total == null) { storage.hidden = true; return; }
    const { free, total, campfire: c } = st;
    const usedOther = Math.max(0, total - free - c.all);
    const pct = (v) => `${Math.max(0, (v / total) * 100).toFixed(2)}%`;
    const freeFrac = free / total;
    storage.className = `files-storage ${freeFrac < 0.05 ? 'critical' : freeFrac < 0.12 ? 'low' : ''}`;
    storage.innerHTML = '';
    storage.append(
      h('div', { class: 'fs-bar', title: `Server disk: ${formatSize(total)}` },
        h('span', { class: 'fs-seg fs-shared', style: { width: pct(c.shared) }, title: `Shared Files: ${formatSize(c.shared)}` }),
        h('span', { class: 'fs-seg fs-uploads', style: { width: pct(c.uploads) }, title: `Files sent in chat: ${formatSize(c.uploads)}` }),
        h('span', { class: 'fs-seg fs-other', style: { width: pct(c.other) }, title: `Database, games, caches: ${formatSize(c.other)}` }),
        h('span', { class: 'fs-seg fs-system', style: { width: pct(usedOther) }, title: `Everything else on the server's disk: ${formatSize(usedOther)}` })),
      h('div', { class: 'fs-text' },
        h('span', { class: 'fs-free' }, `${formatSize(free)} free`), ` of ${formatSize(total)}`,
        h('span', { class: 'fs-legend' },
          h('i', { class: 'fs-dot fs-shared' }), `Shared Files ${formatSize(c.shared)}`,
          h('i', { class: 'fs-dot fs-uploads' }), `Chat files ${formatSize(c.uploads)}`,
          h('i', { class: 'fs-dot fs-other' }), `Campfire data ${formatSize(c.other)}`,
          h('i', { class: 'fs-dot fs-system' }), `Other ${formatSize(usedOther)}`),
        freeFrac < 0.12 ? h('span', { class: 'fs-warn' }, freeFrac < 0.05 ? 'The server is nearly full: uploads will start failing.' : 'Space is getting low.') : null));
  }

  async function load() {
    refreshStorage(true);
    loading = true;
    renderHeader();
    try {
      const res = await api.get(`/api/shared/list?path=${encodeURIComponent(path)}`);
      entries = res.entries;
      info = res;
    } catch (e) {
      if (e.message === 'Not a folder') {
        // A link to a file: open the folder it's in and point at it.
        const segs = path.split('/').filter(Boolean);
        highlight = segs.pop();
        path = segs.join('/');
        history.replaceState(null, '', path ? `#files/${encodePath(path)}` : '#files');
        return load();
      }
      if (path) { toast(`${e.message}: going back to the top folder`, 'error'); go(''); return; }
      toast(e.message, 'error');
      entries = [];
    }
    loading = false;
    renderHeader();
    renderList();
    if (highlight) {
      const name = highlight;
      highlight = null;
      const el = [...list.querySelectorAll('.frow')].find((r) => r.querySelector('.fname')?.textContent === name);
      const entry = entries.find((x) => x.name === name);
      if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('highlight'); el.focus(); setTimeout(() => el.classList.remove('highlight'), 2000); }
      if (entry && previewable(entry)) preview(entry);
    }
  }

  // ---------------- header / toolbar ----------------
  function renderHeader() {
    header.innerHTML = '';
    const segs = path.split('/').filter(Boolean);
    const crumbs = [h('span', { class: 'crumb', dataset: { path: '' }, onclick: () => go('') }, icon('folder', 22), 'Shared Files')];
    segs.forEach((s, i) => {
      const p = segs.slice(0, i + 1).join('/');
      crumbs.push(h('span', { class: 'crumb-sep' }, '/'), h('span', { class: 'crumb', dataset: { path: p }, onclick: () => go(p) }, s));
    });
    for (const c of crumbs) if (c.dataset?.path !== undefined) makeDropTarget(c, c.dataset.path);
    add(header, h('div', { class: 'crumbs' }, crumbs), h('span', { class: 'spacer' }), search);

    toolbar.innerHTML = '';
    add(toolbar,
      segs.length ? h('button', { class: 'btn btn-sm', title: 'Up one folder', onclick: () => go(segs.slice(0, -1).join('/')) }, icon('up', 18)) : null,
      h('button', { class: 'btn btn-sm btn-primary', onclick: () => fileInput.click() }, icon('upload', 18), ' Upload Files'),
      h('button', { class: 'btn btn-sm', onclick: () => folderInput.click() }, icon('upload', 18), ' Upload Folder'),
      h('button', { class: 'btn btn-sm', onclick: newFolder }, icon('newFolder', 18), ' New Folder'),
      path ? h('a', { class: 'btn btn-sm', href: downloadUrl(path), download: '' }, icon('download', 18), ' Download Folder') : null,
      h('span', { class: 'spacer' }),
      h('span', { class: 'files-hint' }, 'Tip: drag files or folders here from your PC'));
  }

  // ---------------- list ----------------
  function sorted(list) {
    const k = sort.key;
    return [...list].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      let r = 0;
      if (k === 'name') r = a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      else if (k === 'size') r = (a.size ?? 0) - (b.size ?? 0);
      else if (k === 'mtime') r = a.mtime - b.mtime;
      else if (k === 'uploader') r = displayName(a.uploaderId).localeCompare(displayName(b.uploaderId));
      return r * sort.dir || a.name.localeCompare(b.name);
    });
  }

  function col(key, label) {
    const active = sort.key === key;
    return h('div', {
      class: `fcol fcol-${key} sortable ${active ? 'active' : ''}`,
      onclick: () => { sort = { key, dir: active ? -sort.dir : 1 }; renderList(); },
    }, label, active ? (sort.dir > 0 ? ' ▲' : ' ▼') : '');
  }

  function renderList() {
    list.innerHTML = '';
    const showing = searchResults ?? entries;
    add(list, h('div', { class: 'frow fhead' }, col('name', 'Name'), col('mtime', 'Modified'), col('size', 'Size'), col('uploader', 'Added by'), h('div', { class: 'fcol fcol-actions' })));
    if (searchResults) list.appendChild(h('div', { class: 'files-note' }, `${searchResults.length} result${searchResults.length === 1 ? '' : 's'} for "${query}"${searchResults.length >= 200 ? ' (showing the first 200)' : ''}`));
    if (!loading && !showing.length) {
      list.appendChild(h('div', { class: 'files-empty' },
        icon('folder', 56),
        h('div', { class: 'fe-title' }, searchResults ? 'Nothing found' : 'This folder is empty'),
        searchResults ? null : h('div', null, 'Drag files or folders here, or use Upload.')));
    }
    for (const e of sorted(showing)) list.appendChild(row(e));
    const files = entries.filter((e) => e.type === 'file');
    footer.textContent = [
      `${entries.length} item${entries.length === 1 ? '' : 's'}`,
      files.length ? `${formatSize(files.reduce((s, e) => s + e.size, 0))} in this folder` : null,
      info.free != null ? `${formatSize(info.free)} free of ${formatSize(info.total)} on the server` : null,
    ].filter(Boolean).join(' · ');
  }

  function canModify(e) {
    return state.me.isAdmin || e.uploaderId === state.me.id;
  }

  function row(e) {
    const el = h('div', {
      class: `frow ${e.type}`,
      draggable: canModify(e) ? 'true' : 'false',
      tabindex: 0,
      ondblclick: () => open(e),
      onkeydown: (ev) => { if (ev.key === 'Enter') open(e); if (ev.key === 'Delete' && canModify(e)) remove(e); },
      oncontextmenu: (ev) => { ev.preventDefault(); menu(ev.clientX, ev.clientY, e); },
    },
    h('div', { class: 'fcol fcol-name' },
      typeIcon(e),
      h('span', { class: 'fname', title: e.path, onclick: (ev) => { ev.stopPropagation(); open(e); } }, e.name),
      searchResults && e.path.includes('/') ? h('span', { class: 'fpath' }, `in ${e.path.split('/').slice(0, -1).join('/')}`) : null),
    h('div', { class: 'fcol fcol-mtime' }, formatTimestamp(e.mtime)),
    h('div', { class: 'fcol fcol-size' }, e.type === 'dir' ? '—' : formatSize(e.size)),
    h('div', { class: 'fcol fcol-uploader' }, e.uploaderId ? displayName(e.uploaderId) : '—'),
    h('div', { class: 'fcol fcol-actions' },
      h('a', { class: 'icon-btn', href: downloadUrl(e.path), download: '', title: e.type === 'dir' ? 'Download as .zip' : 'Download', onclick: (ev) => ev.stopPropagation() }, icon('download')),
      iconBtn('send', 'Share in a channel', (ev) => { ev.stopPropagation(); shareToChat(e); }),
      canModify(e) ? iconBtn('edit', 'Rename', (ev) => { ev.stopPropagation(); rename(e); }) : null,
      canModify(e) ? iconBtn('trash', 'Delete', (ev) => { ev.stopPropagation(); remove(e); }, 'danger') : null));

    el.addEventListener('dragstart', (ev) => {
      ev.dataTransfer.setData(DRAG_TYPE, e.path);
      ev.dataTransfer.effectAllowed = 'move';
    });
    if (e.type === 'dir') makeDropTarget(el, e.path);
    return el;
  }

  /** Folders and breadcrumbs accept rows dragged onto them (move). */
  function makeDropTarget(el, targetPath) {
    el.addEventListener('dragover', (ev) => {
      if (![...ev.dataTransfer.types].includes(DRAG_TYPE)) return;
      ev.preventDefault();
      ev.stopPropagation();
      el.classList.add('drop-target');
    });
    el.addEventListener('dragleave', () => el.classList.remove('drop-target'));
    el.addEventListener('drop', async (ev) => {
      const from = ev.dataTransfer.getData(DRAG_TYPE);
      el.classList.remove('drop-target');
      if (!from) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (from === targetPath || from.split('/').slice(0, -1).join('/') === targetPath) return;
      try { await api.post('/api/shared/move', { path: from, toDir: targetPath }); } catch (err) { toast(err.message, 'error'); }
    });
  }

  // ---------------- actions ----------------
  function open(e) {
    if (e.type === 'dir') return go(e.path);
    if (previewable(e)) return preview(e);
    triggerDownload(e.path);
  }

  function triggerDownload(p) {
    const a = h('a', { href: downloadUrl(p), download: '' });
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function preview(e) {
    const url = downloadUrl(e.path, true);
    if (e.mime.startsWith('image/')) return lightbox(url, downloadUrl(e.path));
    let media;
    if (e.mime.startsWith('video/')) media = h('video', { src: url, controls: true, autoplay: true, class: 'preview-media' });
    else if (e.mime.startsWith('audio/')) media = h('audio', { src: url, controls: true, autoplay: true, style: { width: '100%' } });
    else {
      media = h('pre', { class: 'preview-text' }, 'Loading…');
      fetch(url, { headers: { Range: 'bytes=0-262143' } }).then((r) => r.text()).then((t) => { media.textContent = t + (e.size > 262144 ? '\n\n… (truncated, download to see the whole file)' : ''); });
    }
    openModal({
      title: e.name,
      wide: true,
      body: h('div', null, media, h('div', { class: 'hint' }, `${formatSize(e.size)} · added ${e.uploaderId ? `by ${displayName(e.uploaderId)} ` : ''}${formatTimestamp(e.mtime)}`)),
      actions: [
        { label: 'Share in Channel', onClick: () => { shareToChat(e); } },
        { label: 'Download', kind: 'primary', onClick: () => { triggerDownload(e.path); } },
      ],
      onClose: () => { if (media.pause) media.pause(); },
    });
  }

  function menu(x, y, e) {
    contextMenu(x, y, [
      { label: e.type === 'dir' ? 'Open' : previewable(e) ? 'Preview' : 'Download', onClick: () => open(e) },
      e.type === 'dir' ? { label: 'Download as .zip', onClick: () => triggerDownload(e.path) } : null,
      { label: 'Share in a Channel', onClick: () => shareToChat(e) },
      { label: 'Copy Link', onClick: () => { navigator.clipboard.writeText(shareLink(e.path)); toast('Link copied. Paste it in any channel.'); } },
      searchResults ? { label: 'Show in Folder', onClick: () => go(e.path.split('/').slice(0, -1).join('/')) } : null,
      canModify(e) ? { sep: true } : null,
      canModify(e) ? { label: 'Rename', onClick: () => rename(e) } : null,
      canModify(e) ? { label: 'Move to…', onClick: () => moveDialog(e) } : null,
      canModify(e) ? { label: 'Delete', danger: true, onClick: () => remove(e) } : null,
    ]);
  }

  async function newFolder() {
    const name = await promptDialog({ title: 'New Folder', label: 'Folder name', placeholder: 'Clips', confirmLabel: 'Create' });
    if (!name) return;
    try { const r = await api.post('/api/shared/mkdir', { path, name }); go(r.path); } catch (e) { toast(e.message, 'error'); }
  }

  async function rename(e) {
    const name = await promptDialog({ title: `Rename ${e.type === 'dir' ? 'Folder' : 'File'}`, label: 'New name', value: e.name, confirmLabel: 'Rename' });
    if (!name || name === e.name) return;
    try { await api.post('/api/shared/rename', { path: e.path, name }); } catch (err) { toast(err.message, 'error'); }
  }

  async function remove(e) {
    const what = e.type === 'dir' ? `the folder "${e.name}" and everything in it` : `"${e.name}"`;
    if (!(await confirmDialog({ title: 'Delete', message: `Delete ${what} for everyone? This can't be undone.`, confirmLabel: 'Delete' }))) return;
    try { await api.post('/api/shared/delete', { path: e.path }); } catch (err) { toast(err.message, 'error'); }
  }

  /** Small folder picker for "Move to…". */
  function moveDialog(e) {
    let at = '';
    const listEl = h('div', { class: 'move-list' });
    const where = h('div', { class: 'hint', style: { marginTop: 0 } });
    async function show(p) {
      at = p;
      where.textContent = `Destination: /${p}`;
      listEl.innerHTML = 'Loading…';
      try {
        const res = await api.get(`/api/shared/list?path=${encodeURIComponent(p)}`);
        listEl.innerHTML = '';
        if (p) listEl.appendChild(h('div', { class: 'move-item', onclick: () => show(p.split('/').slice(0, -1).join('/')) }, icon('up', 18), '..'));
        for (const d of res.entries.filter((x) => x.type === 'dir' && x.path !== e.path).sort((a, b) => a.name.localeCompare(b.name))) {
          listEl.appendChild(h('div', { class: 'move-item', onclick: () => show(d.path) }, icon('folder', 18), d.name));
        }
        if (!listEl.children.length) listEl.appendChild(h('div', { class: 'hint' }, 'No sub-folders here.'));
      } catch (err) { listEl.textContent = err.message; }
    }
    show('');
    openModal({
      title: `Move "${e.name}"`,
      body: h('div', null, where, listEl),
      actions: [
        { label: 'Cancel', kind: 'link' },
        {
          label: 'Move Here', kind: 'primary',
          onClick: async () => {
            try { await api.post('/api/shared/move', { path: e.path, toDir: at }); } catch (err) { toast(err.message, 'error'); return false; }
          },
        },
      ],
    });
  }

  function shareToChat(e) {
    const channels = sortedChannels('text');
    const last = Number(localStorage.getItem('campfire.lastText'));
    const selected = channels.some((c) => c.id === last) ? last : channels[0]?.id;
    const sel = h('select', { class: 'input' }, channels.map((c) => h('option', { value: String(c.id), selected: c.id === selected }, `#${c.name}`)));
    const note = h('input', { class: 'input', placeholder: 'Add a message (optional)', maxLength: 500 });
    openModal({
      title: `Share "${e.name}"`,
      body: h('div', null,
        h('div', { class: 'field' }, h('label', null, 'Channel'), sel),
        h('div', { class: 'field' }, h('label', null, 'Message'), note)),
      actions: [
        { label: 'Cancel', kind: 'link' },
        {
          label: 'Share', kind: 'primary',
          onClick: async () => {
            const content = `${note.value.trim() ? `${note.value.trim()}\n` : ''}${shareLink(e.path)}`;
            try {
              await call('message:send', { channelId: Number(sel.value), content });
              toast('Shared', 'success');
            } catch (err) { toast(err.message, 'error'); return false; }
          },
        },
      ],
    });
  }

  // ---------------- drag & drop uploads ----------------
  let dragDepth = 0;
  const external = (ev) => [...(ev.dataTransfer?.types ?? [])].includes('Files');
  body.addEventListener('dragenter', (ev) => { if (!external(ev)) return; ev.preventDefault(); dragDepth++; overlay.hidden = false; });
  body.addEventListener('dragover', (ev) => { if (external(ev)) ev.preventDefault(); });
  body.addEventListener('dragleave', () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) overlay.hidden = true; });
  body.addEventListener('drop', async (ev) => {
    if (!external(ev)) return;
    ev.preventDefault();
    dragDepth = 0;
    overlay.hidden = true;
    const files = await filesFromDrop(ev.dataTransfer);
    if (files.length) enqueueUploads(files, path);
  });

  // ---------------- live updates ----------------
  let reloadTimer = 0;
  const offs = [
    on('shared:changed', ({ path: changedPath }) => {
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(() => {
        if (searchResults) runSearch();
        else if (changedPath === path) load();
      }, 150);
    }),
    on('profiles', () => renderList()),
  ];

  renderHeader();
  load();

  return {
    refreshHeader: () => {},
    navigate: go,
    destroy() { offs.forEach((f) => f()); clearTimeout(reloadTimer); clearTimeout(searchTimer); },
  };
}

