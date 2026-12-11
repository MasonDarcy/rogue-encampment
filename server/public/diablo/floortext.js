/* Article pages: a Wikipedia article laid out as the floor of the dungeon (see host.js and the
 * engine's campfire.cpp). With an article set, every dungeon level is one flat page of an article,
 * drawn upright like a printed page: a text column in the middle, open floor either side.
 *
 * The ways down are passages in those margins: one for each article the page links to, level with
 * the link and joined to it by a fine light line, labelled with the article's title; and one at
 * the foot of the page (sx, sy) for the next page. Every passage leads one level deeper.
 *
 * The engine's page is W x H pixels (CF_PAGE_W x CF_PAGE_H, given with each level), one byte a
 * pixel: 0 paper, 4 * kind + coverage (0..3, quarters) for ink of kind 1 text, 2 link, 3 heading,
 * 4 ornament. Page pixel (x, y) is world pixel (x - W/2, y + 1776 - H/2); tile (mx, my)'s middle
 * is world ((mx - my) * 32, (mx + my) * 16 + 16).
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
  const COLUMN = 560;          // the text column, in the middle of the page
  const MAX_PASSAGES = 40;     // links that get a passage, per page (the first of each article)
  const TOP = 46;              // first line's top, under the running head
  const BOTTOM = 150;          // kept clear at the foot of the page, for the stairs
  const KIND_COLOR = ['', '#f00', '#0f0', '#00f', '#fff'];

  // Article HTML (from /api/wiki/page) → blocks [{ type: title|h2|h3|p|li, runs: [{ text, link }] }]
  function blocks(html, title) {
    const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
    const root = doc.querySelector('.mw-parser-output') || doc.getElementById('root');
    root.querySelectorAll('sup, table, style, script, figure, .thumb, .infobox, .navbox, .hatnote, .reflist, .references, .mw-editsection, .shortdescription, .metadata, .noprint, .mw-empty-elt').forEach((el) => el.remove());
    const out = [{ type: 'title', runs: [{ text: title, link: null }] }];
    // The article a link goes to: /wiki/Title (not File:, Help: and so on), or null.
    const target = (a) => {
      const m = /^(?:\/wiki\/|\.\/)([^?#]+)/.exec(a.getAttribute('href') || '');
      if (!m) return null;
      let t;
      try { t = decodeURIComponent(m[1]).replace(/_/g, ' ').trim(); } catch { return null; }
      return t && !t.includes(':') ? t : null;
    };
    const runsOf = (el) => {
      const runs = [];
      const walk = (node, link) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) runs.push({ text: n.textContent, link });
          else if (n.nodeType === 1) walk(n, link || (n.tagName === 'A' ? target(n) : null));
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
        out.push({ type: el.matches('h2, .mw-heading2') ? 'h2' : 'h3', runs: [{ text: head, link: null }] });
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
          words[words.length - 1].push({ text: t, kind, link: kind === 2 ? r.link : null, w: ctx.measureText(t).width });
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
          line.words.push({ x, text: f.text, kind: f.kind, link: f.link, w: f.w });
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

  // Page pixel <-> tile, for a W x H page (see the top of this file).
  const tileMiddle = (mx, my, W, H) => ({ x: (mx - my) * 32 + W / 2, y: (mx + my) * 16 + 16 - (1776 - H / 2) });
  const onPage = (mx, my, W, H) => { const c = tileMiddle(mx, my, W, H); return c.x - 32 >= 0 && c.x + 32 <= W && c.y - 16 >= 0 && c.y + 16 <= H; };

  // An article ready to draw: book.page(n, W, H, sx, sy, deeper) → { bmp, passages } for page n
  // (1-based). passages[i] = { mx, my, to: { title, page } | { random: true } }: the engine numbers
  // them in this order. deeper: false on the deepest level (no way further down).
  function book(html, title) {
    const bls = blocks(html, title);
    let laid = null;
    const layout = (W, H) => {
      if (!laid || laid.W !== W || laid.H !== H) {
        const ctx = new OffscreenCanvas(8, 8).getContext('2d');
        laid = { W, H, pages: paginate(lines(bls, COLUMN, ctx), H) };
      }
      return laid.pages;
    };
    function page(n, W, H, sx, sy, deeper = true) {
      const pages = layout(W, H);
      const left = (W - COLUMN) / 2;
      const cv = new OffscreenCanvas(W, H);
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.textBaseline = 'top';
      const ink = (kind) => { ctx.fillStyle = KIND_COLOR[kind]; ctx.strokeStyle = KIND_COLOR[kind]; };
      const center = (text, y, font, kind) => {
        ctx.font = font;
        ink(kind);
        ctx.fillText(text, (W - ctx.measureText(text).width) / 2, y);
      };
      const rule = (y, x0 = left, x1 = W - left) => { ink(4); ctx.fillRect(x0, y, x1 - x0, 1); };
      const diamond = (x, y, w, h) => { ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.lineTo(x - w, y); ctx.closePath(); ctx.fill(); };
      const passage = (x, y) => { ink(4); diamond(x, y, 30, 15); ink(1); diamond(x, y, 17, 8); };
      const passages = [];

      // Running head.
      center(n <= pages.length ? `${title}  ·  page ${n} of ${pages.length}` : title, 14, `italic 12px ${SERIF}`, 4);
      rule(32);
      const lines = pages[n - 1] ?? [];
      for (const l of lines) {
        ctx.font = l.style.font;
        const dy = Math.round((l.style.line - parseInt(/(\d+)px/.exec(l.style.font)[1], 10)) / 2);
        for (const w of l.words) {
          ink(w.kind);
          ctx.fillText(w.text, left + w.x, l.y + dy);
        }
        if (l.last && (l.style === STYLE.h2 || l.style === STYLE.title)) rule(l.y + l.style.line + 2);
      }
      if (!lines.length) {
        center('— The end —', 220, `italic 20px ${SERIF}`, 4);
        center(`That was all of “${title}”.`, 260, `15px ${SERIF}`, 1);
      }

      // The passage at the foot of the page: the next page, or (on the last) somewhere new.
      if (deeper) {
        const next = n < pages.length ? { title, page: n + 1 } : { random: true };
        const fm = Math.round((sy + (1776 - H / 2) - 16) / 32);
        passages.push({ mx: fm, my: fm, to: next });
        rule(H - BOTTOM + 20);
        passage(sx, sy);
        center(next.random ? 'Somewhere new  ▼' : `Page ${n + 1}  ▼`, sy + 28, `italic 14px ${SERIF}`, 4);
      }

      // A passage for each article the page links to, in the margin on the link's side, level with
      // it (or the next free spot below), joined to the link by a fine line under the text.
      if (deeper) {
        const k = { left: -10, right: 10 }; // tile columns (mx - my) 320 px either side of the middle
        const taken = { left: new Set(), right: new Set() };
        const seen = new Set([title.toLowerCase()]);
        const LABEL = `italic 11px ${SERIF}`;
        for (const l of lines) {
          // Spans: consecutive pieces of one link on this line.
          const spans = [];
          for (const w of l.words) {
            const last = spans.at(-1);
            if (w.link && last?.link === w.link && w.x - last.x1 < 12) last.x1 = w.x + w.w;
            else if (w.link) spans.push({ link: w.link, x0: w.x, x1: w.x + w.w });
          }
          for (const sp of spans) {
            if (passages.length > MAX_PASSAGES || seen.has(sp.link.toLowerCase())) continue;
            const side = (sp.x0 + sp.x1) / 2 < COLUMN / 2 ? 'left' : 'right';
            // The tile row nearest the line's middle, then down until one's free and on the page.
            const want = l.y + l.style.line / 2 + (1776 - H / 2) - 16;
            let s2 = Math.round(want / 32) * 2 + (k[side] & 1); // mx + my, same parity as mx - my
            let spot = null;
            for (let tries = 0; tries < 40 && !spot; tries++, s2 += 2) {
              const mx = (s2 + k[side]) / 2, my = (s2 - k[side]) / 2;
              if (taken[side].has(s2) || taken[side].has(s2 - 2) || !onPage(mx, my, W, H)) continue;
              const c = tileMiddle(mx, my, W, H);
              if (c.y > H - BOTTOM) break; // keep the foot of the page for its own passage
              spot = { mx, my, c, s2 };
            }
            if (!spot) continue;
            taken[side].add(spot.s2);
            seen.add(sp.link.toLowerCase());
            passages.push({ mx: spot.mx, my: spot.my, to: { title: sp.link, page: 1 } });
            // The fine line: just under the link, out to the column's edge, then to the passage.
            const ly = l.y + l.style.line - 2;
            const edge = side === 'left' ? left - 6 : W - left + 6;
            const near = side === 'left' ? spot.c.x + 30 : spot.c.x - 30;
            ctx.save();
            ctx.globalAlpha = 0.45;
            ink(4);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(left + (side === 'left' ? sp.x1 : sp.x0), ly + 0.5);
            ctx.lineTo(left + (side === 'left' ? sp.x0 : sp.x1), ly + 0.5);
            ctx.lineTo(edge, ly + 0.5);
            ctx.lineTo(near, spot.c.y + 0.5);
            ctx.stroke();
            ctx.restore();
            passage(spot.c.x, spot.c.y);
            // Its label, on the outside of the passage.
            ctx.font = LABEL;
            ink(4);
            let label = sp.link;
            const room = side === 'left' ? spot.c.x - 36 - 6 : W - (spot.c.x + 36) - 6;
            while (label.length > 4 && ctx.measureText(label).width > room) label = `${label.slice(0, -2)}…`;
            const lw = ctx.measureText(label).width;
            ctx.fillText(label, side === 'left' ? spot.c.x - 36 - lw : spot.c.x + 36, spot.c.y - 6);
          }
        }
      }

      const a = ctx.getImageData(0, 0, W, H).data;
      const bmp = new Uint8Array(W * H);
      for (let i = 0, p = 0; i < bmp.length; i++, p += 4) {
        const al = a[p + 3];
        if (al < 40) continue;
        const r = a[p], g = a[p + 1], b = a[p + 2];
        const kind = r > 128 && g > 128 && b > 128 ? 4 : b > r && b > g ? 3 : g > r ? 2 : 1;
        bmp[i] = kind * 4 + Math.min(3, al >> 6);
      }
      return { bmp, passages };
    }
    return { page, count: (W, H) => layout(W, H).length };
  }

  return { blocks, book };
})();
