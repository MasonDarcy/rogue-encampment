import { h, toast } from './util.js';
import { openModal } from './ui.js';
import { uploadFile } from './api.js';

/**
 * Make your icon: crop a photo, pick a Warcraft hero portrait or the bonfire, or paint
 * 16×16 pixel art. Whatever you make is rendered to a 256px PNG and uploaded like any
 * other avatar. Animated GIFs can still be used untouched.
 */
const OUT = 256;
const HEROES = [
  ['orcwarrior', 'Orc Warrior'], ['trollhunter', 'Troll Hunter'], ['ogreshaman', 'Ogre Shaman'], ['undeadwarlock', 'Undead Warlock'],
  ['humanwarrior', 'Human Warrior'], ['elfhunter', 'Elf Hunter'], ['paladin', 'Paladin'], ['humanmage', 'Human Mage'],
];
const GALLERY = [...HEROES.map(([id, label]) => ({ src: `/wc2/classes/${id}.png`, label, pixel: true })), { src: '/favicon.svg', label: 'Bonfire', pixel: true, pad: 0.12 }];
const BGS = ['#1e1f22', '#000000', '#5865f2', '#3ba55c', '#ed4245', '#faa61a', '#9b59b6', '#1abc9c', '#e67e22', '#2c3e50', '#f2f3f5'];
const PALETTE = ['#000000', '#ffffff', '#7f7f7f', '#c3c3c3', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#ffaec9', '#b97a57', '#ffc90e', '#b5e61d', '#99d9ea'];
const GRID = 16;

const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load that image')); i.src = src; });

export function openAvatarEditor(me, onSaved) {
  let tab = 'gallery';
  let bg = me.color || BGS[0];
  // Upload tab
  let photo = null, photoFile = null, zoom = 1, panX = 0, panY = 0;
  // Gallery tab
  let pick = 0;
  const galleryImgs = [];
  // Pixel tab
  const pixels = new Array(GRID * GRID).fill(null);
  let ink = PALETTE[0];

  const preview = h('canvas', { class: 'av-preview', width: OUT, height: OUT });
  const small = [40, 24].map((s) => h('canvas', { class: 'av-small', width: OUT, height: OUT, style: { width: `${s}px`, height: `${s}px` } }));
  const pane = h('div', { class: 'av-pane' });
  const tabs = h('div', { class: 'av-tabs' });
  const bgRow = h('div', { class: 'av-bgs' });

  /** Draw the current icon at OUT×OUT. */
  function render(ctx) {
    ctx.clearRect(0, 0, OUT, OUT);
    ctx.imageSmoothingEnabled = true;
    if (tab === 'upload') {
      if (!photo) { ctx.fillStyle = '#2b2d31'; ctx.fillRect(0, 0, OUT, OUT); return; }
      const base = Math.max(OUT / photo.width, OUT / photo.height) * zoom;
      const w = photo.width * base, hh = photo.height * base;
      ctx.drawImage(photo, (OUT - w) / 2 + panX, (OUT - hh) / 2 + panY, w, hh);
      return;
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, OUT, OUT);
    if (tab === 'gallery') {
      const g = GALLERY[pick], img = galleryImgs[pick];
      if (!img) return;
      ctx.imageSmoothingEnabled = !g.pixel;
      const pad = (g.pad ?? 0) * OUT;
      const s = g.pad ? (OUT - pad * 2) / Math.max(img.width, img.height) : Math.max(OUT / img.width, OUT / img.height);
      const w = img.width * s, hh = img.height * s;
      ctx.drawImage(img, (OUT - w) / 2, (OUT - hh) / 2, w, hh);
    } else {
      const c = OUT / GRID;
      pixels.forEach((col, i) => { if (col) { ctx.fillStyle = col; ctx.fillRect((i % GRID) * c, Math.floor(i / GRID) * c, c, c); } });
    }
  }
  function redraw() {
    render(preview.getContext('2d'));
    for (const c of small) { const x = c.getContext('2d'); x.clearRect(0, 0, OUT, OUT); x.drawImage(preview, 0, 0); }
    if (tab === 'pixel') drawGrid();
  }

  function drawTabs() {
    tabs.innerHTML = '';
    for (const [k, label] of [['gallery', 'Heroes & icons'], ['pixel', 'Pixel art'], ['upload', 'Photo']]) {
      tabs.appendChild(h('button', { class: `av-tab ${tab === k ? 'active' : ''}`, onclick: () => { tab = k; drawTabs(); drawPane(); redraw(); } }, label));
    }
  }

  function drawBgs() {
    bgRow.innerHTML = '';
    bgRow.hidden = tab === 'upload';
    bgRow.appendChild(h('span', { class: 'av-label' }, 'Background'));
    for (const c of [...new Set([me.color, ...BGS].filter(Boolean))]) {
      bgRow.appendChild(h('button', { class: `av-swatch ${c === bg ? 'selected' : ''}`, style: { background: c }, title: c, onclick: () => { bg = c; drawBgs(); redraw(); } }));
    }
  }

  // ---- panes ----
  let gridCanvas = null;
  function drawGrid() {
    if (!gridCanvas) return;
    const g = gridCanvas.getContext('2d'), c = gridCanvas.width / GRID;
    g.fillStyle = bg; g.fillRect(0, 0, gridCanvas.width, gridCanvas.height);
    pixels.forEach((col, i) => { if (col) { g.fillStyle = col; g.fillRect((i % GRID) * c, Math.floor(i / GRID) * c, c, c); } });
    g.strokeStyle = 'rgba(255,255,255,.08)';
    g.beginPath();
    for (let i = 1; i < GRID; i++) { g.moveTo(i * c + 0.5, 0); g.lineTo(i * c + 0.5, gridCanvas.height); g.moveTo(0, i * c + 0.5); g.lineTo(gridCanvas.width, i * c + 0.5); }
    g.stroke();
  }

  function drawPane() {
    pane.innerHTML = '';
    gridCanvas = null;
    drawBgs();
    if (tab === 'gallery') {
      const grid = h('div', { class: 'av-gallery' });
      GALLERY.forEach((g, i) => grid.appendChild(h('button', { class: `av-item ${i === pick ? 'selected' : ''}`, title: g.label, onclick: () => { pick = i; drawPane(); redraw(); } },
        h('img', { src: g.src, alt: g.label, draggable: false }))));
      pane.appendChild(grid);
    } else if (tab === 'pixel') {
      gridCanvas = h('canvas', { class: 'av-grid', width: 320, height: 320 });
      let painting = null;
      const cellAt = (e) => {
        const r = gridCanvas.getBoundingClientRect();
        const x = Math.floor(((e.clientX - r.left) / r.width) * GRID), y = Math.floor(((e.clientY - r.top) / r.height) * GRID);
        return x >= 0 && y >= 0 && x < GRID && y < GRID ? y * GRID + x : -1;
      };
      const paint = (e) => { const i = cellAt(e); if (i >= 0 && pixels[i] !== painting.col) { pixels[i] = painting.col; redraw(); } };
      gridCanvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { gridCanvas.setPointerCapture(e.pointerId); } catch { /* fine */ }
        // Right-click (or starting on the same colour) erases.
        const i = cellAt(e);
        painting = { col: e.button === 2 || (i >= 0 && pixels[i] === ink) ? null : ink };
        paint(e);
      });
      gridCanvas.addEventListener('pointermove', (e) => { if (painting) paint(e); });
      gridCanvas.addEventListener('pointerup', () => { painting = null; });
      gridCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
      const pal = h('div', { class: 'av-palette' });
      const drawPal = () => {
        pal.innerHTML = '';
        for (const c of PALETTE) pal.appendChild(h('button', { class: `av-swatch ${c === ink ? 'selected' : ''}`, style: { background: c }, onclick: () => { ink = c; drawPal(); } }));
        const custom = h('input', { type: 'color', class: 'av-custom', value: ink, title: 'Any colour' });
        custom.addEventListener('input', () => { ink = custom.value; });
        pal.appendChild(custom);
      };
      drawPal();
      pane.append(gridCanvas, h('div', { class: 'av-side' }, pal,
        h('p', { class: 'av-hint' }, 'Click or drag to paint. Right-click, or click a pixel with its own colour, to erase.'),
        h('div', { class: 'av-actions' },
          h('button', { class: 'btn', onclick: () => { pixels.fill(null); redraw(); } }, 'Clear'),
          h('button', { class: 'btn', title: 'Trace the selected hero or icon as a starting point', onclick: traceGallery }, 'Start from hero'))));
    } else {
      const input = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', hidden: true });
      input.addEventListener('change', async () => {
        const f = input.files[0];
        if (!f) return;
        if (f.size > 8 * 1024 * 1024) { toast('Pick an image under 8 MB.', 'error'); return; }
        try {
          const url = URL.createObjectURL(f);
          photo = await loadImage(url);
          photoFile = f; zoom = 1; panX = 0; panY = 0;
          drawPane(); redraw();
        } catch (e) { toast(e.message, 'error'); }
      });
      const zoomIn = h('input', { type: 'range', min: 1, max: 5, step: 0.01, value: String(zoom), class: 'av-zoom' });
      zoomIn.addEventListener('input', () => { zoom = Number(zoomIn.value); redraw(); });
      pane.append(input, h('div', { class: 'av-side' },
        h('button', { class: 'btn btn-primary', onclick: () => input.click() }, photo ? 'Choose another image' : 'Choose an image'),
        photo ? h('label', { class: 'av-label' }, 'Zoom', zoomIn) : null,
        photo ? h('p', { class: 'av-hint' }, 'Drag the big preview to position it.') : h('p', { class: 'av-hint' }, 'PNG, JPG, GIF or WebP.'),
        photoFile?.type === 'image/gif' ? h('button', { class: 'btn', onclick: () => finish(photoFile) }, 'Use the GIF as is (keeps animation)') : null));
    }
  }

  // Pan the photo by dragging the preview.
  let drag = null;
  preview.addEventListener('pointerdown', (e) => { if (tab !== 'upload' || !photo) return; drag = { x: e.clientX, y: e.clientY, px: panX, py: panY }; try { preview.setPointerCapture(e.pointerId); } catch { /* fine */ } });
  preview.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = OUT / preview.getBoundingClientRect().width;
    panX = drag.px + (e.clientX - drag.x) * k; panY = drag.py + (e.clientY - drag.y) * k;
    redraw();
  });
  preview.addEventListener('pointerup', () => { drag = null; });
  preview.addEventListener('wheel', (e) => {
    if (tab !== 'upload' || !photo) return;
    e.preventDefault();
    zoom = Math.min(5, Math.max(1, zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)));
    const z = pane.querySelector('.av-zoom'); if (z) z.value = String(zoom);
    redraw();
  }, { passive: false });

  function traceGallery() {
    const img = galleryImgs[pick];
    if (!img) return;
    const c = document.createElement('canvas'); c.width = c.height = GRID;
    const x = c.getContext('2d');
    const s = Math.max(GRID / img.width, GRID / img.height);
    x.drawImage(img, (GRID - img.width * s) / 2, (GRID - img.height * s) / 2, img.width * s, img.height * s);
    const d = x.getImageData(0, 0, GRID, GRID).data;
    for (let i = 0; i < GRID * GRID; i++) pixels[i] = d[i * 4 + 3] < 128 ? null : `#${[0, 1, 2].map((k) => d[i * 4 + k].toString(16).padStart(2, '0')).join('')}`;
    redraw();
  }

  async function finish(file) {
    try {
      if (!file) {
        const blob = await new Promise((res) => preview.toBlob(res, 'image/png'));
        file = new File([blob], 'avatar.png', { type: 'image/png' });
      }
      const att = await uploadFile(file).promise;
      await onSaved(att.id);
      modal?.close?.();
      return true;
    } catch (e) { toast(e.message, 'error'); return false; }
  }

  drawTabs();
  drawPane();
  GALLERY.forEach((g, i) => loadImage(g.src).then((img) => { galleryImgs[i] = img; if (i === pick) redraw(); }).catch(() => {}));
  redraw();

  const modal = openModal({
    title: 'Your icon',
    wide: true,
    body: h('div', { class: 'av-editor' },
      tabs,
      h('div', { class: 'av-main' },
        h('div', { class: 'av-previews' }, preview, h('div', { class: 'av-smalls' }, ...small)),
        h('div', { class: 'av-right' }, pane, bgRow))),
    actions: [{ label: 'Cancel', kind: 'link' }, {
      label: 'Save icon',
      kind: 'primary',
      onClick: () => {
        if (tab === 'upload' && !photo) { toast('Choose an image first.', 'error'); return false; }
        return finish(null);
      },
    }],
  });
}
