import { h } from './util.js';
import { settings } from './settings.js';

/**
 * Preview cards for links in a message (title, description, picture), fetched through the
 * server (/api/unfurl), which also proxies the picture. Up to 3 per message; links to this
 * server itself are skipped.
 */
const cache = new Map(); // url -> Promise<preview|null>
const URL_RE = /\bhttps?:\/\/[^\s<>]+[^\s<>.,:;"'!?)\]]/g;

function get(url) {
  let p = cache.get(url);
  if (!p) {
    p = fetch(`/api/unfurl?url=${encodeURIComponent(url)}`).then((r) => (r.ok ? r.json() : { preview: null })).then((d) => d.preview).catch(() => null);
    cache.set(url, p);
  }
  return p;
}

function previewUrls(content) {
  if (!settings.linkPreviews || !content) return [];
  // `<https://...>` (angle brackets) means "no preview", like Discord.
  const suppressed = new Set([...content.matchAll(/<(https?:\/\/[^\s>]+)>/g)].map((m) => m[1]));
  return [...new Set(content.replace(/`[^`]*`/g, '').match(URL_RE) ?? [])]
    .filter((u) => !suppressed.has(u))
    .filter((u) => { try { return new URL(u).origin !== location.origin; } catch { return false; } })
    .slice(0, 3);
}

/**
 * For end-to-end encrypted messages: fetching a preview would show the link to the Pi, so it
 * waits for a click.
 */
export function linkPreviewsOnClick(content, onLoad = () => {}) {
  if (!previewUrls(content).length) return null;
  const btn = h('button', { class: 'lp-reveal', title: 'The Pi fetches the preview, so it will see this link' }, 'Show link preview');
  btn.addEventListener('click', () => { btn.replaceWith(linkPreviews(content, onLoad) ?? ''); onLoad(); });
  return btn;
}

export function linkPreviews(content, onLoad = () => {}) {
  const urls = previewUrls(content);
  if (!urls.length) return null;
  const wrap = h('div', { class: 'link-previews' });
  for (const url of urls) {
    const slot = h('div');
    wrap.appendChild(slot);
    get(url).then((p) => {
      if (!p || (!p.title && !p.image)) { slot.remove(); return; }
      const img = p.image ? h('img', { src: p.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }) : null;
      if (img) {
        img.addEventListener('load', onLoad);
        img.addEventListener('error', () => img.remove());
      }
      const onlyImage = !p.title && !p.description;
      const card = h('div', { class: `lp-card ${p.large || onlyImage ? 'large' : ''} ${onlyImage ? 'image-only' : ''}`, style: p.color ? { borderLeftColor: p.color } : null },
        h('div', { class: 'lp-text' },
          h('div', { class: 'lp-site' }, p.site),
          p.title ? h('a', { class: 'lp-title', href: url, target: '_blank', rel: 'noopener noreferrer' }, p.title) : null,
          p.description ? h('div', { class: 'lp-desc' }, p.description) : null),
        img ? h('a', { class: 'lp-img', href: url, target: '_blank', rel: 'noopener noreferrer' }, img) : null);
      slot.replaceWith(card);
      onLoad();
    });
  }
  return wrap;
}
