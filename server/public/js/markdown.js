import { escapeHtml } from './util.js';

/**
 * Discord-flavoured markdown subset -> safe HTML.
 * Everything is escaped first; only our own tags are introduced afterwards.
 * Supports: ```code blocks```, `inline`, **bold**, *italic*, _italic_, __underline__,
 * ~~strike~~, ||spoiler||, > quotes, auto-links (http/https), @mentions.
 */
export function renderMarkdown(text, { usernames } = {}) {
  const slots = [];
  const stash = (html) => `\u0000${slots.push(html) - 1}\u0000`;
  let s = String(text).replace(/\u0000/g, '');

  s = s.replace(/```(?:([\w+#-]{1,20})\n)?([\s\S]*?)```/g, (_, _lang, code) =>
    stash(`<pre><code>${escapeHtml(code.replace(/^\n+|\n+$/g, ''))}</code></pre>`));
  s = s.replace(/`([^`\n]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

  s = escapeHtml(s);
  // <https://...> (no preview, as on Discord): show it as a plain link without the brackets.
  s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '$1');

  const filesPrefix = typeof location !== 'undefined' ? `${escapeHtml(location.origin)}/#files/` : null;
  // (Stops before an escaped < or >, which are &lt; / &gt; by now.)
  s = s.replace(/\bhttps?:\/\/(?:(?!&[lg]t;)[^\s<])*(?:(?!&[lg]t;)[^\s<.,:;"'!?)\]])/g, (url) => {
    if (filesPrefix && url.startsWith(filesPrefix)) {
      // Show a Shared Files link as a readable path (escaped again, since it's decoded).
      let label;
      try { label = url.slice(filesPrefix.length).replace(/&amp;/g, '&').split('/').map(decodeURIComponent).join(' / '); } catch { label = url; }
      return stash(`<a href="${url}" class="files-link">📁 ${escapeHtml(label)}</a>`);
    }
    return stash(`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
  });

  if (usernames) {
    s = s.replace(/(^|[^\w])@([\w.]{2,32})/g, (m, pre, name) =>
      usernames.has(name.toLowerCase()) ? `${pre}${stash(`<span class="mention">@${name}</span>`)}` : m);
  }
  s = s.replace(/(^|[^\w])@(everyone|here)\b/g, (_, pre, w) => `${pre}${stash(`<span class="mention">@${w}</span>`)}`);

  s = s
    .replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>')
    .replace(/__(.+?)__/gs, '<u>$1</u>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/gs, '$1<em>$2</em>')
    .replace(/(^|[^\w])_(?!\s)(.+?)_(?!\w)/gs, '$1<em>$2</em>')
    .replace(/~~(.+?)~~/gs, '<s>$1</s>')
    .replace(/\|\|(.+?)\|\|/gs, '<span class="spoiler">$1</span>');

  // Block quotes: consecutive lines starting with "&gt; ".
  s = s.replace(/(^|\n)((?:&gt; [^\n]*(?:\n|$))+)/g, (_, pre, block) =>
    `${pre}<blockquote>${block.replace(/(^|\n)&gt; /g, '$1').replace(/\n$/, '')}</blockquote>`);

  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[Number(i)]);
}

/** Plain text (for previews / notifications). */
export function stripMarkdown(text) {
  return String(text).replace(/[*_~|`>]/g, '').slice(0, 200);
}
