// The score display in the backbox over the table: seven-segment digits for the score, ball and
// bonus, a dot-matrix line for messages, and backlit lamps for the big events, the way the
// displays on a real machine look. Drawn on its own canvas, in the table's display colour.

import { fmt } from './pinballEngine.js';

const BW = 720, BH = 168;

// Segments a-g, as in a seven-segment display.
const DIGITS = {
  0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '',
};

function rgb(c) {
  const h = c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1, 7);
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function createBoard(canvas) {
  const g = canvas.getContext('2d');
  // The message line is drawn as text on a small canvas, then shown as dots.
  const COLS = 150, ROWS = 11;
  const src = document.createElement('canvas'); src.width = COLS; src.height = ROWS;
  const sc = src.getContext('2d', { willReadFrequently: true });
  let msgKey = '', msgPx = null;
  let frame = null, frameKey = '';
  let cssW = 0;

  function size() {
    const w = canvas.clientWidth;
    if (!w) return false;
    if (w === cssW) return true;
    cssW = w;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(w * dpr * BH / BW);
    frameKey = '';
    return true;
  }

  // One digit: seven slanted segments, the unlit ones faintly visible like real glass.
  function digit(x, y, w, h, ch, on, off, dot = false) {
    const segs = DIGITS[ch] ?? '';
    const t = Math.max(2.4, w * 0.17), sl = h * 0.08;
    const half = h / 2;
    const P = {
      a: [[x + t * 0.6, y], [x + w - t * 0.6, y]],
      b: [[x + w, y + t * 0.6], [x + w, y + half - t * 0.4]],
      c: [[x + w, y + half + t * 0.4], [x + w, y + h - t * 0.6]],
      d: [[x + t * 0.6, y + h], [x + w - t * 0.6, y + h]],
      e: [[x, y + half + t * 0.4], [x, y + h - t * 0.6]],
      f: [[x, y + t * 0.6], [x, y + half - t * 0.4]],
      g: [[x + t * 0.6, y + half], [x + w - t * 0.6, y + half]],
    };
    const skew = (px, py) => [px + (y + h - py) / h * sl, py];
    for (const k of 'abcdefg') {
      const lit = segs.includes(k);
      const [[x0, y0], [x1, y1]] = P[k];
      const [ax, ay] = skew(x0, y0), [bx, by] = skew(x1, y1);
      const horiz = y0 === y1;
      g.beginPath();
      if (horiz) {
        g.moveTo(ax, ay); g.lineTo(ax + t / 2, ay - t / 2); g.lineTo(bx - t / 2, by - t / 2); g.lineTo(bx, by); g.lineTo(bx - t / 2, by + t / 2); g.lineTo(ax + t / 2, ay + t / 2);
      } else {
        g.moveTo(ax, ay); g.lineTo(ax + t / 2, ay + t / 2); g.lineTo(bx + t / 2, by - t / 2); g.lineTo(bx, by); g.lineTo(bx - t / 2, by - t / 2); g.lineTo(ax - t / 2, ay + t / 2);
      }
      g.closePath();
      g.fillStyle = lit ? on : off;
      g.fill();
    }
    if (dot) { const [dx, dy] = skew(x + w + t * 1.2, y + h); g.beginPath(); g.arc(dx, dy, t * 0.55, 0, Math.PI * 2); g.fillStyle = on; g.fill(); }
  }
  function digits(x, y, w, h, gap, text, n, on, off, commas) {
    const s = String(text).padStart(n, ' ').slice(-n);
    const lastIdx = s.length - 1;
    for (let i = 0; i < n; i++) {
      const fromRight = lastIdx - i;
      const comma = commas && fromRight > 0 && fromRight % 3 === 0 && s[i] !== ' ';
      digit(x + i * (w + gap), y, w, h, s[i], on, off, comma);
    }
  }
  function label(text, x, y, color, size = 11, align = 'center') {
    g.font = `700 ${size}px "Trebuchet MS", Arial, sans-serif`;
    g.textAlign = align; g.textBaseline = 'middle';
    g.fillStyle = color; g.fillText(text, x, y);
  }
  function lamp(text, x, y, w, h, on, color, t) {
    g.save();
    g.beginPath(); g.roundRect(x, y, w, h, 3);
    if (on) {
      const k = 0.75 + 0.25 * Math.sin(t * 8);
      g.fillStyle = color; g.globalAlpha = k; g.shadowColor = color; g.shadowBlur = 14; g.fill();
      g.shadowBlur = 0; g.globalAlpha = 1;
    } else { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fill(); }
    g.strokeStyle = on ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.12)'; g.lineWidth = 1; g.stroke();
    label(text, x + w / 2, y + h / 2 + 0.5, on ? '#120a02' : 'rgba(255,255,255,0.28)', 9.5);
    g.restore();
  }

  // The glass, bezel and printed labels: redrawn only when the size or colour changes.
  function drawFrame(color, name) {
    const f = document.createElement('canvas'); f.width = canvas.width; f.height = canvas.height;
    const a = f.getContext('2d');
    const k = canvas.width / BW;
    a.setTransform(k, 0, 0, k, 0, 0);
    const [r, gg, b] = rgb(color);
    // Cabinet wood/metal bezel.
    const bez = a.createLinearGradient(0, 0, 0, BH);
    bez.addColorStop(0, '#3a3a42'); bez.addColorStop(0.5, '#1b1b20'); bez.addColorStop(1, '#2c2c33');
    a.fillStyle = bez; a.beginPath(); a.roundRect(0, 0, BW, BH, 14); a.fill();
    // The glass.
    a.fillStyle = '#060506'; a.beginPath(); a.roundRect(8, 8, BW - 16, BH - 16, 9); a.fill();
    const tint = a.createRadialGradient(BW / 2, BH * 0.4, 20, BW / 2, BH * 0.4, BW * 0.6);
    tint.addColorStop(0, `rgba(${r},${gg},${b},0.07)`); tint.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = tint; a.fillRect(8, 8, BW - 16, BH - 16);
    // Windows round each display.
    const win = (x, y, w, h) => {
      a.fillStyle = '#000'; a.beginPath(); a.roundRect(x, y, w, h, 5); a.fill();
      a.strokeStyle = `rgba(${r},${gg},${b},0.22)`; a.lineWidth = 1; a.stroke();
    };
    win(18, 30, 76, 82); win(104, 30, 392, 82); win(506, 30, 196, 82); win(18, 120, 470, 36);
    // Printed captions.
    a.font = '700 11px "Trebuchet MS", Arial, sans-serif'; a.textBaseline = 'middle'; a.textAlign = 'center';
    a.fillStyle = 'rgba(255,255,255,0.55)';
    a.fillText('BALL', 56, 20); a.fillText('BONUS', 604, 20);
    a.fillStyle = `rgba(${r},${gg},${b},0.85)`; a.font = 'italic 700 12px "Trebuchet MS", Arial, sans-serif';
    a.fillText(`★  ${name.toUpperCase()}  ★`, 300, 20);
    // A glass reflection.
    const gl = a.createLinearGradient(0, 8, 0, BH * 0.55);
    gl.addColorStop(0, 'rgba(255,255,255,0.07)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    a.fillStyle = gl; a.beginPath(); a.roundRect(8, 8, BW - 16, BH * 0.45, 9); a.fill();
    return f;
  }

  function message(text) {
    if (text === msgKey) return;
    msgKey = text;
    sc.fillStyle = '#000'; sc.fillRect(0, 0, COLS, ROWS);
    sc.fillStyle = '#fff'; sc.textAlign = 'center'; sc.textBaseline = 'middle';
    let s = 10;
    do { sc.font = `bold ${s}px "Arial Narrow", Arial, sans-serif`; s--; } while (sc.measureText(text).width > COLS - 4 && s > 6);
    sc.fillText(text, COLS / 2, ROWS / 2 + 0.5);
    msgPx = sc.getImageData(0, 0, COLS, ROWS).data;
  }

  /** v: a game view (or a spectator's copy of one). extra: { high, attract, paused }. */
  function draw(v, color, name, extra = {}) {
    if (!size()) return;
    const key = color + name + canvas.width;
    if (key !== frameKey) { frame = drawFrame(color, name); frameKey = key; }
    const k = canvas.width / BW, t = performance.now() / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(frame, 0, 0);
    g.setTransform(k, 0, 0, k, 0, 0);
    const [r, gg, b] = rgb(color);
    const on = color, off = `rgba(${r},${gg},${b},0.07)`;
    const hud = v.hud ?? {};
    const idle = extra.attract || !hud.mo || hud.mo === 'attract';
    g.save();
    g.shadowColor = color; g.shadowBlur = 8;
    // Ball in play.
    digits(38, 40, 34, 62, 0, idle ? ' ' : String(hud.bl ?? 1), 1, on, off, false);
    // Score (or the high score between games, blinking).
    const score = idle ? (extra.high ?? 0) : hud.s ?? 0;
    const showScore = !idle || !extra.high || Math.sin(t * 3) > -0.6;
    digits(118, 40, 26, 62, 10.5, showScore && (score || !idle) ? String(score) : '', 10, on, off, true);
    // Bonus and multiplier.
    digits(516, 48, 16, 30, 6.5, idle ? '' : String(hud.bo ?? 0), 6, on, off, true);
    const mult = (v.k >> 8) & 7 || 1;
    g.shadowBlur = 0;
    label('×', 667, 63, idle ? off : on, 16);
    g.shadowBlur = 8;
    digit(678, 48, 16, 30, idle ? ' ' : String(mult), on, off);
    g.restore();
    // Under the bonus: extra balls and balls left.
    const left = Math.max(0, (hud.of ?? 3) - (hud.bl ?? 1));
    label(idle ? '' : `${left} BALL${left === 1 ? '' : 'S'} LEFT${hud.xb ? `  +${hud.xb} EXTRA` : ''}`, 604, 97, `rgba(${r},${gg},${b},0.75)`, 10);
    // Message line: the table's own messages, or what the current mode needs.
    let text = '';
    if (extra.paused) text = 'PAUSED: PRESS ANY FLIPPER';
    else if (v.d && v.d[0]) {
      const [a, bb] = v.d;
      text = bb && !/^[\d,]+$/.test(bb) ? `${a}  ·  ${bb}` : a;
    }
    if (!idle && hud.md && !extra.msgActive) text = `${hud.md.toUpperCase()}  ${hud.mh}  ·  ${hud.mt}s`;
    if (extra.msgActive && v.d) text = v.d[1] && !/^[\d,]+$/.test(v.d[1]) ? `${v.d[0]}  ·  ${v.d[1]}` : v.d[0];
    message(text);
    const cw = 470 / COLS, x0 = 18, y0 = 120 + (36 - ROWS * cw) / 2;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const p = msgPx[(y * COLS + x) * 4];
      g.fillStyle = p > 110 ? on : p > 50 ? `rgba(${r},${gg},${b},0.5)` : `rgba(${r},${gg},${b},0.06)`;
      g.fillRect(x0 + x * cw + cw * 0.12, y0 + y * cw + cw * 0.12, cw * 0.76, cw * 0.76);
    }
    // Backlit lamps.
    const L = (text, i, lit, c) => lamp(text, 498 + (i % 2) * 104, 120 + Math.floor(i / 2) * 19, 98, 16, lit, c, t);
    L('SHOOT AGAIN', 0, !!(v.k & 4), '#5ad8ff');
    L('MULTIBALL', 1, !!hud.mb, '#ffd23f');
    L('EXTRA BALL', 2, (hud.xb ?? 0) > 0, '#7dff8a');
    L(hud.wz ? 'WIZARD' : 'TILT', 3, hud.wz ? true : !!(v.k & 8), hud.wz ? '#ff6bf0' : '#ff3b30');
  }

  return { draw };
}

export { fmt };
