/**
 * The locator map.
 *
 * A small North America in the same dot-matrix idiom as the videoboard: dark
 * board, amber graticule, a coastline that glows, and a target reticle over
 * wherever the game is being played. Its whole job is to answer "where is this?"
 * without the viewer having to know that Chase Field is in Phoenix.
 *
 * Mercator, not equirectangular. At this latitude range equirectangular shears
 * Canada sideways badly enough to be noticeable, and Mercator is the projection
 * every viewer has already seen a thousand times — an unfamiliar one would make
 * a familiar continent look subtly wrong.
 */

import { NA_LAKES, NA_LAND } from '@baseball/shared';

export interface MapCamera {
  centreLon: number;
  centreLat: number;
  /** Degrees of longitude across the viewport. Smaller is closer in. */
  spanLon: number;
}

/** The whole continent, framed. Where the map sits before a game is chosen. */
export const CONTINENT_VIEW: MapCamera = {
  centreLon: -96,
  centreLat: 42,
  spanLon: 116,
};

/** Close enough to read a city as a place rather than a dot on a country. */
export const CITY_SPAN = 26;

export interface MapPalette {
  board: string;
  land: string;
  coast: string;
  grid: string;
  lake: string;
  marker: string;
  label: string;
  dim: string;
}

export function readMapPalette(el: HTMLElement): MapPalette {
  const s = getComputedStyle(el);
  const v = (name: string, fallback: string) =>
    s.getPropertyValue(name).trim() || fallback;

  return {
    board: v('--field-board', '#0d1210'),
    land: v('--field-wall', '#2f3a34'),
    coast: v('--field-led', '#ffb02e'),
    grid: v('--field-led-dim', '#6b4a12'),
    lake: v('--field-led-cool', '#4ec3e0'),
    marker: v('--field-led-alert', '#ff6b5a'),
    label: v('--field-led-bright', '#fff4de'),
    dim: v('--field-led-dim', '#6b4a12'),
  };
}

// --- projection -------------------------------------------------------------

const DEG = Math.PI / 180;

/**
 * Mercator northing, in degree-equivalent units.
 *
 * Returned on the same scale as longitude so one scale factor serves both axes,
 * which is what keeps the projection conformal — shapes stay the right shape.
 */
export function mercatorY(latDeg: number): number {
  const clamped = Math.max(-85, Math.min(85, latDeg));
  return (Math.log(Math.tan(Math.PI / 4 + (clamped * DEG) / 2)) / DEG);
}

export function project(
  lon: number,
  lat: number,
  cam: MapCamera,
  width: number,
  height: number,
): { x: number; y: number } {
  const scale = width / cam.spanLon;
  return {
    x: width / 2 + (lon - cam.centreLon) * scale,
    y: height / 2 - (mercatorY(lat) - mercatorY(cam.centreLat)) * scale,
  };
}

// --- camera movement --------------------------------------------------------

const easeInOut = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/**
 * Interpolate between two views, arcing outward on the way.
 *
 * A straight interpolation of centre and zoom across the continent looks like
 * the map is being dragged; pulling back as it travels and settling in at the
 * far end reads as flying, and — more usefully — keeps both the origin and the
 * destination on screen through the middle of the move, so the viewer can see
 * how far it went.
 */
export function flyCamera(from: MapCamera, to: MapCamera, t: number): MapCamera {
  const e = easeInOut(Math.max(0, Math.min(1, t)));

  const fromY = mercatorY(from.centreLat);
  const toY = mercatorY(to.centreLat);
  const lon = from.centreLon + (to.centreLon - from.centreLon) * e;
  const y = fromY + (toY - fromY) * e;

  // How far the trip is, in units of the destination view's width. A hop across
  // two states barely pulls back; New York to Seattle pulls back a long way.
  const travel = Math.hypot(to.centreLon - from.centreLon, toY - fromY);
  const arc = Math.min(2.2, travel / Math.max(1, to.spanLon)) * 0.85;

  const span =
    (from.spanLon + (to.spanLon - from.spanLon) * e) *
    (1 + arc * Math.sin(Math.PI * e));

  return { centreLon: lon, centreLat: invMercator(y), spanLon: span };
}

/** Inverse of {@link mercatorY}, so a camera can be interpolated in map space. */
export function invMercator(y: number): number {
  return (2 * Math.atan(Math.exp(y * DEG)) - Math.PI / 2) / DEG;
}

export interface MapMarker {
  lon: number;
  lat: number;
  label: string;
  /** Secondary line, e.g. the ballpark's name. */
  sub?: string;
}

export interface DrawMapOptions {
  width: number;
  height: number;
  camera: MapCamera;
  palette: MapPalette;
  marker: MapMarker | null;
  /** Seconds, for the reticle pulse. Monotonic; absolute value is irrelevant. */
  time: number;
  /** Origin of an in-progress flight, for the trail. */
  from?: { lon: number; lat: number } | null;
  /** Flight progress 0..1, or 1 when settled. */
  progress?: number;
}

export function drawMap(ctx: CanvasRenderingContext2D, o: DrawMapOptions): void {
  const { width: w, height: h, camera: cam, palette: p } = o;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = p.board;
  ctx.fillRect(0, 0, w, h);

  drawGraticule(ctx, o);

  // Land, then lakes punched back out of it.
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1;
  for (const ring of NA_LAND) {
    tracePath(ctx, ring, cam, w, h);
    ctx.fillStyle = p.land;
    ctx.fill();
    ctx.strokeStyle = p.coast;
    ctx.globalAlpha = 0.85;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  for (const ring of NA_LAKES) {
    tracePath(ctx, ring, cam, w, h);
    ctx.fillStyle = p.board;
    ctx.fill();
    ctx.strokeStyle = p.lake;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  if (o.from && (o.progress ?? 1) < 1) drawTrail(ctx, o);
  if (o.marker) drawReticle(ctx, o, o.marker);

  drawScanlines(ctx, w, h);
  drawVignette(ctx, w, h, p);

  ctx.restore();
}

function tracePath(
  ctx: CanvasRenderingContext2D,
  ring: readonly number[],
  cam: MapCamera,
  w: number,
  h: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < ring.length; i += 2) {
    const { x, y } = project(ring[i]!, ring[i + 1]!, cam, w, h);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Latitude and longitude lines.
 *
 * Spacing adapts to the zoom so the grid stays a texture rather than becoming
 * either a solid wash when close in or two lonely lines when pulled back.
 */
function drawGraticule(ctx: CanvasRenderingContext2D, o: DrawMapOptions): void {
  const { width: w, height: h, camera: cam, palette: p } = o;
  const step = cam.spanLon > 70 ? 20 : cam.spanLon > 30 ? 10 : 5;

  ctx.strokeStyle = p.grid;
  ctx.globalAlpha = 0.32;
  ctx.lineWidth = 1;
  ctx.beginPath();

  const halfLon = cam.spanLon / 2 + step;
  for (
    let lon = Math.floor((cam.centreLon - halfLon) / step) * step;
    lon <= cam.centreLon + halfLon;
    lon += step
  ) {
    const { x } = project(lon, 0, cam, w, h);
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, h);
  }

  // Latitude lines are found by walking outward from the centre, because their
  // screen spacing is not uniform under Mercator.
  for (let lat = -80; lat <= 80; lat += step) {
    const { y } = project(0, lat, cam, w, h);
    if (y < -step || y > h + step) continue;
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(w, Math.round(y) + 0.5);
  }

  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Dashed line from where the map was to where it is going. */
function drawTrail(ctx: CanvasRenderingContext2D, o: DrawMapOptions): void {
  const { width: w, height: h, camera: cam, palette: p, marker } = o;
  if (!marker || !o.from) return;

  const a = project(o.from.lon, o.from.lat, cam, w, h);
  const b = project(marker.lon, marker.lat, cam, w, h);

  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.lineDashOffset = -o.time * 24;
  ctx.strokeStyle = p.marker;
  ctx.globalAlpha = 0.55 * (1 - (o.progress ?? 0));
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  // Bowed toward the top of the screen, so it reads as a hop rather than a
  // ruler line laid between two dots.
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 - Math.hypot(b.x - a.x, b.y - a.y) * 0.18;
  ctx.quadraticCurveTo(mx, my, b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

/** Target reticle plus label over the marked city. */
function drawReticle(
  ctx: CanvasRenderingContext2D,
  o: DrawMapOptions,
  marker: MapMarker,
): void {
  const { width: w, height: h, camera: cam, palette: p } = o;
  const { x, y } = project(marker.lon, marker.lat, cam, w, h);
  const settled = (o.progress ?? 1) >= 1;

  ctx.save();

  // Crosshair across the full frame: the eye finds the intersection instantly,
  // which a bare dot on a busy coastline does not manage.
  ctx.strokeStyle = p.marker;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(0, Math.round(y) + 0.5);
  ctx.lineTo(w, Math.round(y) + 0.5);
  ctx.moveTo(Math.round(x) + 0.5, 0);
  ctx.lineTo(Math.round(x) + 0.5, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // Two rings: one fixed, one breathing outward. The pulse only runs once the
  // flight has landed, so movement means one thing at a time.
  const pulse = settled ? (o.time % 2) / 2 : 0;
  ctx.globalAlpha = 1;
  ctx.strokeStyle = p.marker;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.stroke();

  if (settled) {
    ctx.globalAlpha = 0.55 * (1 - pulse);
    ctx.beginPath();
    ctx.arc(x, y, 5 + pulse * 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = p.marker;
  ctx.beginPath();
  ctx.arc(x, y, 2, 0, Math.PI * 2);
  ctx.fill();

  drawLabel(ctx, o, marker, x, y);
  ctx.restore();
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  o: DrawMapOptions,
  marker: MapMarker,
  x: number,
  y: number,
): void {
  const { width: w, height: h, palette: p } = o;

  ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textBaseline = 'top';
  const title = marker.label.toUpperCase();
  const sub = marker.sub ?? '';
  const titleW = ctx.measureText(title).width;
  ctx.font = '500 10px ui-sans-serif, system-ui, sans-serif';
  const subW = sub ? ctx.measureText(sub).width : 0;

  const padX = 6;
  const boxW = Math.max(titleW, subW) + padX * 2;
  const boxH = sub ? 30 : 18;

  // Flip to whichever side keeps the plate inside the frame.
  let bx = x + 12;
  if (bx + boxW > w - 4) bx = x - 12 - boxW;
  let by = y + 10;
  if (by + boxH > h - 4) by = y - 10 - boxH;

  ctx.globalAlpha = 0.82;
  ctx.fillStyle = p.board;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = p.marker;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);

  ctx.fillStyle = p.label;
  ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(title, bx + padX, by + 3);
  if (sub) {
    ctx.fillStyle = p.dim;
    ctx.font = '500 10px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(sub, bx + padX, by + 17);
  }
}

/** Every other row darkened. Cheap, and it is what sells the whole idiom. */
function drawScanlines(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#000';
  for (let y = 0; y < h; y += 2) ctx.fillRect(0, y, w, 1);
  ctx.restore();
}

function drawVignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: MapPalette,
): void {
  const g = ctx.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.25,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.72,
  );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = p.grid;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  ctx.globalAlpha = 1;
}
