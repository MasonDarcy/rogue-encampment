/**
 * A local map centred on one place, with range rings.
 *
 * Azimuthal equidistant: every point is placed by its true distance and bearing from
 * the centre. That is not an arbitrary choice — it is the projection a range-ring plot
 * already implies. The fire panel was drawing rings and dots this way before it drew
 * any geography at all, so putting coastlines and towns through the same transform
 * makes the rings and the land agree by construction rather than approximately.
 *
 * It distorts badly far from the centre, which does not matter here: at these radii the
 * question is "how far, and which way", and this is the projection that answers it
 * exactly.
 *
 * Coastlines and lakes come from the same simplified Natural Earth outline the
 * continental locator map uses. Towns come from the landmark table, filtered by radius
 * so a wide view is not a mat of labels.
 */

import { NA_LAKES, NA_LAND, bearing, distanceKm, landmarksWithin } from '@baseball/shared';

export interface LocalMapPalette {
  board: string;
  land: string;
  coast: string;
  water: string;
  grid: string;
  town: string;
  label: string;
}

export interface LocalMapOptions {
  ctx: CanvasRenderingContext2D;
  /** Square, in CSS pixels. */
  size: number;
  centreLat: number;
  centreLon: number;
  radiusKm: number;
  rings: readonly number[];
  palette: LocalMapPalette;
  /** Draw town names as well as dots. */
  labels?: boolean;
}

export interface Projected {
  x: number;
  y: number;
  /** True distance from the centre, kilometres. */
  km: number;
}

/**
 * Build a projector for a plot.
 *
 * Returned rather than exported as a bare function so callers place their own markers
 * — fires, shops — through exactly the same transform as the coastline.
 */
export function localProjector(
  size: number,
  centreLat: number,
  centreLon: number,
  radiusKm: number,
): (lat: number, lon: number) => Projected {
  const cx = size / 2;
  const cy = size / 2;
  const scale = (size / 2 - 16) / radiusKm;

  return (lat: number, lon: number): Projected => {
    const km = distanceKm(centreLat, centreLon, lat, lon);
    const rad = (bearing(centreLat, centreLon, lat, lon) * Math.PI) / 180;
    return {
      x: cx + Math.sin(rad) * km * scale,
      y: cy - Math.cos(rad) * km * scale,
      km,
    };
  };
}

/** Draw the land, water, rings and towns. Markers are the caller's job. */
export function drawLocalMap(o: LocalMapOptions): (lat: number, lon: number) => Projected {
  const { ctx, size, centreLat, centreLon, radiusKm, rings, palette: p } = o;
  const project = localProjector(size, centreLat, centreLon, radiusKm);
  const cx = size / 2;
  const cy = size / 2;
  const edge = size / 2 - 16;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = p.board;
  ctx.fillRect(0, 0, size, size);

  /*
   * Everything geographic is clipped to the outer ring. Beyond it the projection is
   * meaningless and a coastline running into the corner of the panel would read as
   * part of the instrument rather than as land.
   */
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, edge, 0, Math.PI * 2);
  ctx.clip();

  // Water below the whole plot, so land reads as land.
  ctx.fillStyle = p.water;
  ctx.fillRect(0, 0, size, size);

  const trace = (ring: readonly number[]): boolean => {
    let drew = false;
    ctx.beginPath();
    for (let i = 0; i < ring.length; i += 2) {
      const lon = ring[i]!;
      const lat = ring[i + 1]!;
      const q = project(lat, lon);
      // A ring wholly outside the plot is skipped; the clip handles partial ones.
      if (i === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
      if (q.km < radiusKm * 2) drew = true;
    }
    ctx.closePath();
    return drew;
  };

  for (const ring of NA_LAND) {
    if (!trace(ring)) continue;
    ctx.fillStyle = p.land;
    ctx.fill();
    ctx.strokeStyle = p.coast;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Lakes punched back out. Around here they are most of the recognisable shape.
  for (const ring of NA_LAKES) {
    if (!trace(ring)) continue;
    ctx.fillStyle = p.water;
    ctx.fill();
    ctx.strokeStyle = p.coast;
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  // --- rings and compass, over the land -------------------------------------
  ctx.font = '9px ui-sans-serif, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  for (const km of rings) {
    const r = (km / radiusKm) * edge;
    ctx.strokeStyle = p.grid;
    ctx.globalAlpha = km === radiusKm ? 0.7 : 0.32;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 0.6;
    ctx.fillStyle = p.grid;
    ctx.fillText(`${km}`, cx + 3, cy - r);
  }

  ctx.strokeStyle = p.grid;
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(a) * edge, cy - Math.cos(a) * edge);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // --- towns ----------------------------------------------------------------
  ctx.textAlign = 'center';
  const placed: { x: number; y: number }[] = [];

  for (const town of landmarksWithin(radiusKm)) {
    const q = project(town.latitude, town.longitude);
    if (q.km > radiusKm) continue;

    ctx.fillStyle = p.town;
    ctx.globalAlpha = town.major ? 0.95 : 0.7;
    ctx.beginPath();
    ctx.arc(q.x, q.y, town.major ? 2.4 : 1.6, 0, Math.PI * 2);
    ctx.fill();

    if (o.labels === false) continue;

    /*
     * Drop a label that would land on one already drawn. Twelve towns crowded into the
     * middle of a wide plot is worse than eight readable ones, and the dot still marks
     * the place.
     */
    const ly = q.y - 5;
    const collides = placed.some((s) => Math.abs(s.x - q.x) < 34 && Math.abs(s.y - ly) < 9);
    if (collides) continue;
    placed.push({ x: q.x, y: ly });

    ctx.font = town.major
      ? '600 9.5px ui-sans-serif, system-ui, sans-serif'
      : '9px ui-sans-serif, system-ui, sans-serif';
    ctx.globalAlpha = town.major ? 0.95 : 0.72;
    // A dark backing so a name over a coastline stays readable.
    const w = ctx.measureText(town.name).width;
    ctx.fillStyle = p.board;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(q.x - w / 2 - 1, ly - 6, w + 2, 9);
    ctx.globalAlpha = town.major ? 0.95 : 0.75;
    ctx.fillStyle = p.label;
    ctx.fillText(town.name, q.x, ly - 1.5);
  }
  ctx.globalAlpha = 1;

  return project;
}
