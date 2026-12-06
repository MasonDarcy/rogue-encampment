/**
 * Shape recognition for the whiteboard's smart pen.
 *
 * Given a hand-drawn stroke, decide whether it was "meant" to be a straight line, an ellipse
 * (or circle), a rectangle (or square), a triangle or another simple polygon, and return a clean
 * version of it. `relaxed` is used when the person deliberately holds still at the end of a
 * stroke (they're asking for a snap), so it accepts rougher input than the automatic snap does.
 */

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const r1 = (v) => Math.round(v * 10) / 10;

function perpDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (!len) return dist(p, a);
  return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
}

/** Ramer–Douglas–Peucker simplification. Keeps any extra per-point values (like pressure). */
export function rdp(pts, eps) {
  if (pts.length < 3) return pts.slice();
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let max = 0, idx = -1;
    for (let i = s + 1; i < e; i++) {
      const d = perpDist(pts[i], pts[s], pts[e]);
      if (d > max) { max = d; idx = i; }
    }
    if (max > eps && idx > 0) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

function pathLength(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
  return L;
}

function bounds(pts) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const [x, y] of pts) { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** Interior angle at b (degrees) of the corner a-b-c. */
function angleAt(a, b, c) {
  const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
  const d = Math.hypot(...v1) * Math.hypot(...v2);
  if (!d) return 180;
  return (Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / d))) * 180) / Math.PI;
}

/** Corners of a closed stroke: simplify, then drop near-straight vertices (including at the seam). */
function corners(pts, diag) {
  let poly = rdp(pts, diag * 0.07);
  if (poly.length > 2 && dist(poly[0], poly.at(-1)) < diag * 0.2) poly = poly.slice(0, -1);
  let changed = true;
  while (changed && poly.length > 3) {
    changed = false;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[(i - 1 + poly.length) % poly.length], b = poly[i], c = poly[(i + 1) % poly.length];
      // Too straight to be a corner, or too close to its neighbour to be a separate one.
      if (angleAt(a, b, c) > 145 || dist(a, b) < diag * 0.08) { poly.splice(i, 1); changed = true; break; }
    }
  }
  return poly;
}

/** Mean relative distance of the points from the ellipse inscribed in their bounding box. */
function ellipseError(pts, box) {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const rx = Math.max(box.w / 2, 1e-6), ry = Math.max(box.h / 2, 1e-6);
  let sum = 0;
  for (const [x, y] of pts) sum += Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 1);
  return sum / pts.length;
}

/** How much of the full turn a closed stroke covers, to tell a "C" from an "O". */
function turnCoverage(pts, box) {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const bins = new Uint8Array(16);
  for (const [x, y] of pts) bins[Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (2 * Math.PI)) * 16) % 16] = 1;
  return bins.reduce((a, b) => a + b, 0) / 16;
}

export function recognize(points, { zoom = 1, relaxed = false } = {}) {
  const pts = points.map((p) => [p[0], p[1]]);
  if (pts.length < 3) return null;
  const box = bounds(pts);
  const diag = Math.hypot(box.w, box.h);
  // Too small on screen: probably handwriting, leave it alone.
  if (diag * zoom < (relaxed ? 16 : 60)) return null;
  const L = pathLength(pts);
  const start = pts[0], end = pts.at(-1);
  const gap = dist(start, end);

  // Straight line: ends far apart, nothing strays far from the line between them.
  let maxDev = 0;
  for (const p of pts) maxDev = Math.max(maxDev, perpDist(p, start, end));
  if (gap > L * (relaxed ? 0.75 : 0.9) && maxDev < Math.max(3 / zoom, gap * (relaxed ? 0.1 : 0.045))) {
    return { type: 'line', points: [[r1(start[0]), r1(start[1])], snapEnd(start, end)] };
  }

  const closed = gap < Math.max(20 / zoom, diag * (relaxed ? 0.3 : 0.2)) && L > diag * 1.8;
  if (!closed) {
    // Holding still on an open stroke means "make it straight", like on a tablet app.
    if (relaxed && gap > diag * 0.6) return { type: 'line', points: [[r1(start[0]), r1(start[1])], snapEnd(start, end)] };
    return null;
  }
  if (turnCoverage(pts, box) < 0.85) return null;

  const err = ellipseError(pts, box);
  const poly = corners(pts, diag);
  const k = poly.length;

  if (err < (relaxed ? 0.1 : 0.075) && k !== 3 && !(k === 4 && isRectish(poly))) return ellipse(box);
  if (k === 3) return { type: 'poly', points: poly.map((p) => [r1(p[0]), r1(p[1])]) };
  if (k === 4) {
    if (isRectish(poly)) return rect(poly);
    return { type: 'poly', points: poly.map((p) => [r1(p[0]), r1(p[1])]) };
  }
  if (relaxed && k >= 5 && k <= 6 && err > 0.12) return { type: 'poly', points: poly.map((p) => [r1(p[0]), r1(p[1])]) };
  if (err < (relaxed ? 0.2 : 0.13)) return ellipse(box);
  return null;
}

/** Four corners whose sides all run (roughly) horizontal or vertical. */
function isRectish(poly) {
  for (let i = 0; i < 4; i++) {
    const a = poly[i], b = poly[(i + 1) % 4];
    const ang = (Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0])) * 180) / Math.PI;
    const off = Math.min(ang % 90, 90 - (ang % 90));
    if (off > 16) return false;
  }
  return true;
}

function rect(poly) {
  const xs = poly.map((p) => p[0]).sort((a, b) => a - b);
  const ys = poly.map((p) => p[1]).sort((a, b) => a - b);
  // Average the two left-most / right-most / top / bottom corners: hand-drawn sides aren't exact.
  let x1 = (xs[0] + xs[1]) / 2, x2 = (xs[2] + xs[3]) / 2, y1 = (ys[0] + ys[1]) / 2, y2 = (ys[2] + ys[3]) / 2;
  let w = x2 - x1, h = y2 - y1;
  if (Math.abs(w - h) / Math.max(w, h) < 0.1) { const m = (w + h) / 2; x1 += (w - m) / 2; y1 += (h - m) / 2; w = h = m; }
  return { type: 'rect', x: r1(x1), y: r1(y1), w: r1(w), h: r1(h) };
}

function ellipse(box) {
  let { x, y, w, h } = box;
  if (Math.abs(w - h) / Math.max(w, h) < 0.12) { const m = (w + h) / 2; x += (w - m) / 2; y += (h - m) / 2; w = h = m; }
  return { type: 'ellipse', x: r1(x), y: r1(y), w: r1(w), h: r1(h) };
}

/** Lines within a few degrees of horizontal, vertical or 45° get straightened to it. */
function snapEnd(a, b) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const step = Math.PI / 4;
  const s = Math.round(ang / step) * step;
  if (Math.abs(s - ang) > (5 * Math.PI) / 180) return [r1(b[0]), r1(b[1])];
  const len = dist(a, b);
  return [r1(a[0] + Math.cos(s) * len), r1(a[1] + Math.sin(s) * len)];
}
