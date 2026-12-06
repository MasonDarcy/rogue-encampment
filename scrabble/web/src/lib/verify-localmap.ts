/**
 * Checks the local map places real places in the right direction.
 *
 * The projection is the whole feature: if a town lands in the wrong quadrant then every
 * fire drawn beside it is wrong too, and nothing about that is visible from the code.
 * So this asserts against directions anyone in the area would know — Belleville is south
 * of Madoc, Ottawa northeast, Toronto southwest — and against the rings, since a plot
 * whose 100km ring is not at 100km is decoration.
 *
 *   npx tsx packages/web/src/lib/verify-localmap.ts
 */

import { LANDMARKS, distanceKm, landmarksWithin } from '@baseball/shared';

import { localProjector } from './localmap.js';

const MADOC = { lat: 44.511, lon: -77.474 };
const SIZE = 300;
let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const project = localProjector(SIZE, MADOC.lat, MADOC.lon, 300);
const centre = SIZE / 2;
const edge = SIZE / 2 - 16;

const at = (name: string) => {
  const l = LANDMARKS.find((x) => x.name === name)!;
  return { ...project(l.latitude, l.longitude), name };
};

// --- the centre is the centre --------------------------------------------------
const home = project(MADOC.lat, MADOC.lon);
check(Math.abs(home.x - centre) < 0.01 && Math.abs(home.y - centre) < 0.01, 'Madoc is dead centre');
check(home.km < 0.2, 'and zero km from itself');

// --- directions ---------------------------------------------------------------
const belleville = at('Belleville');
check(belleville.y > centre + 8, `Belleville is south of centre (y ${belleville.y.toFixed(0)})`);
check(Math.abs(belleville.x - centre) < 14, 'and close to due south');
check(
  belleville.km > 35 && belleville.km < 50,
  `at ${belleville.km.toFixed(0)}km (want ~40)`,
);

const ottawa = at('Ottawa');
check(ottawa.x > centre && ottawa.y < centre, `Ottawa is northeast (${ottawa.x.toFixed(0)},${ottawa.y.toFixed(0)})`);

const toronto = at('Toronto');
check(toronto.x < centre && toronto.y > centre, 'Toronto is southwest');

const bancroft = at('Bancroft');
check(bancroft.y < centre && bancroft.x < centre, 'Bancroft is northwest');

const kingston = at('Kingston');
check(kingston.x > centre && kingston.y > centre, 'Kingston is southeast');

// --- the rings mean kilometres -------------------------------------------------
// A point 100km due north must land at exactly the 100km ring.
const northLat = MADOC.lat + 100 / 111;
const north = project(northLat, MADOC.lon);
const ringAt100 = (100 / 300) * edge;
check(
  Math.abs((centre - north.y) - ringAt100) < 1.5,
  `100km north lands on the 100km ring (${(centre - north.y).toFixed(1)} vs ${ringAt100.toFixed(1)}px)`,
);
check(Math.abs(north.x - centre) < 0.5, 'and directly above the centre');

// Distance scales linearly, which is what "equidistant" has to mean.
const two = project(MADOC.lat + 200 / 111, MADOC.lon);
check(
  Math.abs((centre - two.y) / (centre - north.y) - 2) < 0.03,
  'twice the distance is twice the radius',
);

// --- the landmark filter -------------------------------------------------------
const close = landmarksWithin(100).map((l) => l.name);
const wide = landmarksWithin(1600).map((l) => l.name);
check(close.includes('Madoc') && close.includes('Tweed'), 'a close plot shows the villages');
check(!close.includes('Thunder Bay'), 'and not Thunder Bay');
check(wide.includes('Thunder Bay') && wide.includes('Timmins'), 'a wide plot reaches the north');
check(wide.length > close.length, `${wide.length} places at 1600km against ${close.length} at 100km`);

// Every landmark has to be where it claims: a typo in a coordinate is invisible
// otherwise, and would put a town in the wrong province.
const misplaced = LANDMARKS.filter(
  (l) => distanceKm(MADOC.lat, MADOC.lon, l.latitude, l.longitude) > l.fromKm + 900,
);
check(misplaced.length === 0, `every landmark is plausibly near its own tier (${misplaced.length} off)`);
for (const l of misplaced) {
  console.log(`     ${l.name}: ${distanceKm(MADOC.lat, MADOC.lon, l.latitude, l.longitude).toFixed(0)}km but tier ${l.fromKm}`);
}

console.log(failed === 0 ? '\nall local map checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
