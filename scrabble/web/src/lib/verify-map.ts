/**
 * Renders the map outline as ASCII so a human can confirm it is, in fact,
 * North America.
 *
 * Simplification is destructive and silent: too aggressive a tolerance leaves a
 * blob that still typechecks, still draws, and is unrecognisable. No numeric
 * assertion catches that — but a picture does, and a picture is cheap.
 *
 * Also checks the projection round-trips and that the fly-to keeps both ends of
 * a long trip on screen, which is the entire justification for arcing it.
 *
 *   npx tsx packages/web/src/lib/verify-map.ts
 */

import { NA_BOUNDS, NA_LAKES, NA_LAND, findVenue, VENUES } from '@baseball/shared';

import {
  CITY_SPAN,
  CONTINENT_VIEW,
  flyCamera,
  invMercator,
  mercatorY,
  project,
  type MapCamera,
} from './map.js';

const COLS = 104;
const ROWS = 40;

function render(cam: MapCamera, pins: { lon: number; lat: number; ch: string }[]): string {
  const grid: string[][] = Array.from({ length: ROWS }, () => Array<string>(COLS).fill(' '));

  const plot = (lon: number, lat: number, ch: string) => {
    const { x, y } = project(lon, lat, cam, COLS, ROWS * 2);
    const col = Math.round(x);
    const row = Math.round(y / 2);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    grid[row]![col] = ch;
  };

  // Rings are drawn as line segments so a coastline reads as continuous rather
  // than as a scatter of vertices.
  const stroke = (ring: readonly number[], ch: string) => {
    for (let i = 0; i < ring.length; i += 2) {
      const j = (i + 2) % ring.length;
      const [x1, y1] = [ring[i]!, ring[i + 1]!];
      const [x2, y2] = [ring[j]!, ring[j + 1]!];
      const steps = Math.max(
        2,
        Math.ceil(Math.hypot(x2 - x1, mercatorY(y2) - mercatorY(y1)) * 2),
      );
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        plot(x1 + (x2 - x1) * t, invMercator(mercatorY(y1) + (mercatorY(y2) - mercatorY(y1)) * t), ch);
      }
    }
  };

  for (const ring of NA_LAND) stroke(ring, '#');
  for (const ring of NA_LAKES) stroke(ring, '~');
  for (const pin of pins) plot(pin.lon, pin.lat, pin.ch);

  return grid.map((r) => r.join('').replace(/\s+$/, '')).join('\n');
}

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// --- the picture ------------------------------------------------------------

console.log('North America, continent view (# coast, ~ lakes, letters = parks):\n');
console.log(
  render(CONTINENT_VIEW, [
    { lon: -122.333, lat: 47.591, ch: 'S' }, // T-Mobile Park
    { lon: -71.097, lat: 42.346, ch: 'B' }, // Fenway
    { lon: -80.006, lat: 40.447, ch: 'P' }, // PNC
    { lon: -118.24, lat: 34.074, ch: 'L' }, // Dodger Stadium
    { lon: -77.4, lat: 44.55, ch: 'M' }, // Madoc
  ]),
);

console.log('\n\nZoomed to Madoc, Ontario (M) — Lake Ontario should be beneath it:\n');
console.log(
  render({ centreLon: -77.4, centreLat: 44.55, spanLon: CITY_SPAN }, [
    { lon: -77.4, lat: 44.55, ch: 'M' },
    { lon: -79.389, lat: 43.641, ch: 'T' }, // Rogers Centre
  ]),
);

// --- assertions -------------------------------------------------------------

console.log('');
check(NA_LAND.length > 10, `${NA_LAND.length} land rings survived simplification`);
check(NA_LAKES.length > 5, `${NA_LAKES.length} lake rings`);

const pts = NA_LAND.reduce((n, r) => n + r.length / 2, 0);
check(pts > 300 && pts < 3000, `${pts} coastline points (detailed but not heavy)`);

check(
  NA_LAND.every((r) => r.length % 2 === 0),
  'every ring is a whole number of lon/lat pairs',
);

const inBounds = NA_LAND.every((r) => {
  for (let i = 0; i < r.length; i += 2) {
    const lon = r[i]!;
    const lat = r[i + 1]!;
    if (lon < NA_BOUNDS.west - 0.01 || lon > NA_BOUNDS.east + 0.01) return false;
    if (lat < NA_BOUNDS.south - 0.01 || lat > NA_BOUNDS.north + 0.01) return false;
  }
  return true;
});
check(inBounds, 'all points lie inside the declared bounds');

// Mercator must round-trip, or camera interpolation drifts.
const worst = [-60, -20, 0, 25, 44.55, 60, 70].reduce(
  (m, lat) => Math.max(m, Math.abs(invMercator(mercatorY(lat)) - lat)),
  0,
);
check(worst < 1e-9, `mercator round-trips (worst error ${worst.toExponential(1)}°)`);

// Every ballpark must land inside the drawn map, or the reticle points at
// nothing. This is the check that would have caught dropping Puerto Rico.
const outside = VENUES.filter(
  (v) =>
    v.longitude < NA_BOUNDS.west ||
    v.longitude > NA_BOUNDS.east ||
    v.latitude < NA_BOUNDS.south ||
    v.latitude > NA_BOUNDS.north,
);
check(outside.length === 0, `all ${VENUES.length} venues fall within the map`);
for (const v of outside) console.log(`     ${v.name}: ${v.latitude},${v.longitude}`);

check(findVenue(3, null)?.city === 'Boston', 'venue lookup still resolves Fenway');

// The arc exists so a long trip shows both ends. Halfway from Seattle to
// Boston, the span must exceed the raw distance between them.
const seattle: MapCamera = { centreLon: -122.333, centreLat: 47.591, spanLon: CITY_SPAN };
const boston: MapCamera = { centreLon: -71.097, centreLat: 42.346, spanLon: CITY_SPAN };
const mid = flyCamera(seattle, boston, 0.5);
check(
  mid.spanLon > Math.abs(boston.centreLon - seattle.centreLon),
  `mid-flight span ${mid.spanLon.toFixed(0)}° covers the ${Math.abs(
    boston.centreLon - seattle.centreLon,
  ).toFixed(0)}° gap`,
);

const landed = flyCamera(seattle, boston, 1);
check(
  Math.abs(landed.centreLon - boston.centreLon) < 1e-6 &&
    Math.abs(landed.centreLat - boston.centreLat) < 1e-6 &&
    Math.abs(landed.spanLon - boston.spanLon) < 1e-6,
  'the flight lands exactly on its destination',
);

// A short hop should barely pull back, or every game change looks like a
// transcontinental journey.
const nyy: MapCamera = { centreLon: -73.926, centreLat: 40.829, spanLon: CITY_SPAN };
const nym: MapCamera = { centreLon: -73.846, centreLat: 40.757, spanLon: CITY_SPAN };
const hop = flyCamera(nyy, nym, 0.5);
check(hop.spanLon < CITY_SPAN * 1.1, `Yankee->Mets hop stays close in (${hop.spanLon.toFixed(1)}°)`);

console.log(failed === 0 ? '\nall map checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
