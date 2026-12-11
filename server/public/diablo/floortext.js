/* Article pages: a Wikipedia article laid out as the floor of the dungeon (see host.js and the
 * engine's campfire.cpp). With an article set, every dungeon level is one flat page of it, drawn
 * upright like a printed page; the stairs at the bottom of the page lead to the next.
 *
 * The engine's page is W x H pixels (CF_PAGE_W x CF_PAGE_H, given with each level), one byte a
 * pixel: 0 paper, 4 * kind + coverage (0..3, quarters) for ink of kind 1 text, 2 link, 3 heading,
 * 4 ornament. The stairs down are drawn at (sx, sy) on the page.
 */
'use strict';

const FloorText = (() => {
  const SERIF = 'Georgia, "Times New Roman", serif';
  const STYLE = {
    title: { font: `bold 30px ${SERIF}`, line: 38, before: 0, after: 10, kind: 3 },
    h2: { font: `bold 21px ${SERIF}`, line: 27, before: 20, after: 8, kind: 3 },
    h3: { font: `bold 16px ${SERIF}`, line: 22, before: 12, after: 2, kind: 3 },
    p: { font: `15px ${SERIF}`, line: 20, before: 0, after: 9, kind: 1 },
    li: { font: `15px ${SERIF}`, line: 20, before: 0, after: 4, kind: 1, indent: 20 },
  };
  const MARGIN = 32;           // left and right
  const TOP = 46;              // first line's top, under the running head
  const BOTTOM = 150;          // kept clear at the foot of the page, for the stairs
  const KIND_COLOR = ['', '#f00', '#0f0', '#00f', '#fff'];

  // Article HTML (from /api/wiki/page) → blocks [{ type: title|h2|h3|p|li, runs: [{ text, link }] }]
  function blocks(html, title) {
    const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
    const root = doc.querySelector('.mw-parser-output') || doc.getElementById('root');
    root.querySelectorAll('sup, table, style, script, figure, .thumb, .infobox, .navbox, .hatnote, .reflist, .references, .mw-editsection, .shortdescription, .metadata, .noprint, .mw-empty-elt').forEach((el) => el.remove());
    const out = [{ type: 'title', runs: [{ text: title, link: false }] }];
    const runsOf = (el) => {
      const runs = [];
      const walk = (node, link) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) runs.push({ text: n.textContent, link });
          else if (n.nodeType === 1) walk(n, link || (n.tagName === 'A' && /^\.?\/|wiki\//.test(n.getAttribute('href') || '')));
        }
      };
      walk(el, false);
      return runs;
    };
    for (const el of root.children) {
      const tag = el.tagName;
      if (el.matches('h2, h3, h4, .mw-heading2, .mw-heading3, .mw-heading4')) {
        const head = el.textContent.trim();
        if (/^(See also|References|Notes|Further reading|External links|Bibliography|Sources|Citations|Footnotes)$/i.test(head)) break;
        out.push({ type: el.matches('h2, .mw-heading2') ? 'h2' : 'h3', runs: [{ text: head, link: false }] });
      } else if (tag === 'P' || tag === 'BLOCKQUOTE') {
        const runs = runsOf(el);
        if (runs.map((r) => r.text).join('').trim()) out.push({ type: 'p', runs });
      } else if (tag === 'UL' || tag === 'OL' || tag === 'DL') {
        for (const it of el.querySelectorAll('li, dd, dt')) {
          const runs = runsOf(it);
          if (runs.map((r) => r.text).join('').trim()) out.push({ type: 'li', runs });
        }
      }
    }
    // A heading with nothing under it (before the next heading of its rank or above) goes.
    return out.filter((b, i) => b.type !== 'h2' && b.type !== 'h3' || (out[i + 1] && !(out[i + 1].type === 'h2' || (b.type === 'h3' && out[i + 1].type === 'h3'))));
  }

  // Blocks → lines [{ style, words: [{ x, text, kind }], gap }] (gap: space above the line).
  function lines(bls, width, ctx) {
    const out = [];
    for (const b of bls) {
      const st = STYLE[b.type];
      ctx.font = st.font;
      const space = ctx.measureText(' ').width;
      const x0 = st.indent || 0;
      // Words split at spaces only: a word can be several pieces of different kinds (a link with
      // a quote mark or a comma right after it).
      const words = [];
      let gap = true;
      for (const r of b.runs) {
        const kind = st.kind === 1 && r.link ? 2 : st.kind;
        for (const t of r.text.split(/(\s+)/)) {
          if (!t) continue;
          if (/^\s/.test(t)) { gap = true; continue; }
          if (gap || !words.length) words.push([]);
          words[words.length - 1].push({ text: t, kind, w: ctx.measureText(t).width });
          gap = false;
        }
      }
      let line = { style: st, words: [], gap: st.before, first: true };
      let x = x0;
      if (b.type === 'li') line.words.push({ x: 4, text: '•', kind: 4 });
      for (const word of words) {
        const ww = word.reduce((n, f) => n + f.w, 0);
        if (x + ww > width && x > x0) {
          out.push(line);
          line = { style: st, words: [], gap: 0 };
          x = x0;
        }
        for (const f of word) {
          line.words.push({ x, text: f.text, kind: f.kind });
          x += f.w;
        }
        x += space;
      }
      line.last = true;
      out.push(line);
    }
    return out;
  }

  // The whole article → pages, each a list of lines placed at { y } (top of the line).
  function paginate(ls, H) {
    const pages = [[]];
    let y = TOP;
    const room = H - BOTTOM;
    for (let i = 0; i < ls.length; i++) {
      const l = ls[i];
      const page = pages[pages.length - 1];
      let need = (page.length ? l.gap : 0) + l.style.line;
      // Keep a heading with the two lines after it.
      if (l.style.kind === 3 && l.first) for (let j = 1; j <= 2 && ls[i + j]; j++) need += ls[i + j].style.line;
      if (y + need > room && page.length) {
        pages.push([]);
        y = TOP;
      }
      const p = pages[pages.length - 1];
      y += p.length ? l.gap : 0;
      p.push({ ...l, y });
      y += l.style.line + (l.last ? l.style.after : 0);
    }
    return pages;
  }

  // An article ready to draw: book.page(n, W, H, sx, sy) → the bitmap of page n (1-based).
  function book(html, title) {
    const bls = blocks(html, title);
    let laid = null;
    const layout = (W, H) => {
      if (!laid || laid.W !== W || laid.H !== H) {
        const ctx = new OffscreenCanvas(8, 8).getContext('2d');
        laid = { W, H, pages: paginate(lines(bls, W - MARGIN * 2, ctx), H) };
      }
      return laid.pages;
    };
    function page(n, W, H, sx, sy) {
      const pages = layout(W, H);
      const cv = new OffscreenCanvas(W, H);
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.textBaseline = 'top';
      const ink = (kind) => { ctx.fillStyle = KIND_COLOR[kind]; ctx.strokeStyle = KIND_COLOR[kind]; };
      const center = (text, y, font, kind) => {
        ctx.font = font;
        ink(kind);
        ctx.fillText(text, (W - ctx.measureText(text).width) / 2, y);
      };
      const rule = (y, x0 = MARGIN, x1 = W - MARGIN) => { ink(4); ctx.fillRect(x0, y, x1 - x0, 1); };

      // Running head.
      center(n <= pages.length ? `${title}  ·  page ${n} of ${pages.length}` : title, 14, `italic 12px ${SERIF}`, 4);
      rule(32);
      const lines = pages[n - 1];
      if (lines) {
        for (const l of lines) {
          ctx.font = l.style.font;
          for (const w of l.words) {
            ink(w.kind);
            ctx.fillText(w.text, MARGIN + w.x, l.y + Math.round((l.style.line - parseInt(/(\d+)px/.exec(l.style.font)[1], 10)) / 2));
          }
          if (l.last && (l.style === STYLE.h2 || l.style === STYLE.title)) rule(l.y + l.style.line + 2);
        }
      } else {
        center('— The end —', 220, `italic 20px ${SERIF}`, 4);
        center(`That was all of “${title}”.`, 260, `15px ${SERIF}`, 1);
        center('The stairs keep going down.', 284, `15px ${SERIF}`, 1);
      }

      // The stairs down: a dark diamond on the tile, and a word under it.
      rule(H - BOTTOM + 20);
      ink(4);
      ctx.beginPath();
      ctx.moveTo(sx, sy - 18);
      ctx.lineTo(sx + 36, sy);
      ctx.lineTo(sx, sy + 18);
      ctx.lineTo(sx - 36, sy);
      ctx.closePath();
      ctx.fill();
      ink(1);
      ctx.beginPath();
      ctx.moveTo(sx, sy - 10);
      ctx.lineTo(sx + 20, sy);
      ctx.lineTo(sx, sy + 10);
      ctx.lineTo(sx - 20, sy);
      ctx.closePath();
      ctx.fill();
      center(n < pages.length ? `Page ${n + 1}  ▼` : 'Deeper  ▼', sy + 28, `italic 14px ${SERIF}`, 4);

      const a = ctx.getImageData(0, 0, W, H).data;
      const bmp = new Uint8Array(W * H);
      for (let i = 0, p = 0; i < bmp.length; i++, p += 4) {
        const al = a[p + 3];
        if (al < 40) continue;
        const r = a[p], g = a[p + 1], b = a[p + 2];
        const kind = r > 128 && g > 128 && b > 128 ? 4 : b > r && b > g ? 3 : g > r ? 2 : 1;
        bmp[i] = kind * 4 + Math.min(3, al >> 6);
      }
      return bmp;
    }
    return { page, count: (W, H) => layout(W, H).length };
  }

  return { blocks, book };
})();
