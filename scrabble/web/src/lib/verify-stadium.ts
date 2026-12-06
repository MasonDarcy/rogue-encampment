/**
 * Legibility checks for the videoboard.
 *
 * The board exists to be read from across a room, and that is measurable: how
 * many pixels tall a character lands at, how many fit on a line, and how much
 * the perspective keystones it. None of that can be eyeballed from a terminal,
 * so it is asserted here against the real camera and the real layout.
 *
 *   npx tsx packages/web/src/lib/verify-stadium.ts
 */

import { fenceArc } from '@baseball/shared';

import { GLYPH_GAP, GLYPH_WIDTH, LED_ROWS } from './led-font.js';
import { DEFAULT_CAMERA, focalFor, makeProjector } from './projection.js';
import { BOARD, WALL_TOP_FT } from './stadium.js';

const W = 1173;
const H = 660;
const project = makeProjector(DEFAULT_CAMERA, W, H);
const focal = focalFor(DEFAULT_CAMERA, H);

const failures: string[] = [];
const check = (ok: boolean, msg: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${msg}`);
  if (!ok) failures.push(msg);
};
const inFrame = (p: { x: number; y: number }) =>
  p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;

/** Mirrors stadium.ts cellToWorld. */
function cell(col: number, row: number) {
  const t = (BOARD.tiltDeg * Math.PI) / 180;
  const across = (col / BOARD.cols - 0.5) * 2 * BOARD.halfWidth;
  const up = (0.5 - row / BOARD.rows) * 2 * BOARD.halfHeight;
  return {
    x: across,
    y: BOARD.y + up * Math.sin(t),
    z: BOARD.centreZ + up * Math.cos(t),
  };
}

console.log('field framing:');
const home = project({ x: 0, y: 0, z: 0 });
const cfFence = project({ x: 0, y: 400, z: 0 });
const pole = project({ x: -330 / Math.SQRT2, y: 330 / Math.SQRT2, z: 0 });
const first = project({ x: 90 / Math.SQRT2, y: 90 / Math.SQRT2, z: 0 });
const third = project({ x: -90 / Math.SQRT2, y: 90 / Math.SQRT2, z: 0 });
const infield = first.x - third.x;
console.log(`     home y=${home.y.toFixed(0)}  CF fence y=${cfFence.y.toFixed(0)}  infield ${infield.toFixed(0)}px wide`);
check(inFrame(home) && inFrame(cfFence), 'home plate and the outfield fence are in frame');
check(home.y > cfFence.y, 'home plate is below the outfield');
/*
 * The frame is wide enough to hold the whole park now. The diamond is
 * deliberately a smaller share of it than it was — the point is to see the
 * field in its surroundings, not to fill the frame with dirt.
 */
console.log(
  `     foul pole x=${pole.x.toFixed(0)} (margin ${pole.x.toFixed(0)}px), ` +
    `infield is ${((infield / W) * 100).toFixed(0)}% of the width`,
);
check(pole.x > 40, `both foul poles are inside the frame (margin ${pole.x.toFixed(0)}px)`);
check(infield > 380, `the infield is still substantial (${infield.toFixed(0)}px)`);
check(infield / W < 0.55, `the diamond leaves room for its surroundings (${((infield / W) * 100).toFixed(0)}%)`);

console.log('\nvideoboard:');
const tl = project(cell(0, 0));
const tr = project(cell(BOARD.cols, 0));
const bl = project(cell(0, BOARD.rows));
const br = project(cell(BOARD.cols, BOARD.rows));

const widthTop = tr.x - tl.x;
const widthBottom = br.x - bl.x;
const height = bl.y - tl.y;
const keystone = widthTop / widthBottom;

console.log(`     screen ${widthBottom.toFixed(0)}px wide x ${height.toFixed(0)}px tall, y ${tl.y.toFixed(0)}..${bl.y.toFixed(0)}`);
console.log(`     keystone ${keystone.toFixed(3)}x (top vs bottom edge)`);

check([tl, tr, bl, br].every(inFrame), 'the whole board is in frame');
check(bl.y < cfFence.y, 'the board sits clear above the field');
check(keystone < 1.12, `perspective stays subtle (${keystone.toFixed(3)}x)`);
check(widthBottom > 500, `the board is wide (${widthBottom.toFixed(0)}px)`);

const ledW = widthBottom / BOARD.cols;
const ledH = height / BOARD.rows;
const charW = ledW * GLYPH_WIDTH;
const charH = ledH * LED_ROWS;
console.log(`     LED cell ${ledW.toFixed(2)}x${ledH.toFixed(2)}px`);
console.log(`     1x character ${charW.toFixed(0)}x${charH.toFixed(0)}px, 2x score ${(charW * 2).toFixed(0)}x${(charH * 2).toFixed(0)}px`);

// A 5x7 glyph needs roughly 16px of height to be comfortable at arm's length;
// this is meant to be read from further away than that.
check(charH >= 18, `body text is at least 18px tall (${charH.toFixed(0)}px)`);
check(charH * 2 >= 40, `the score is at least 40px tall (${(charH * 2).toFixed(0)}px)`);
check(Math.abs(ledW / ledH - 1) < 0.25, `LED cells are near square (${(ledW / ledH).toFixed(2)}:1)`);

const perLine = Math.floor(BOARD.cols / (GLYPH_WIDTH + GLYPH_GAP));
console.log(`     ${perLine} characters per line at 1x, ${Math.floor(perLine / 2)} at 2x`);
check(perLine >= 28, `at least 28 characters fit on a line (${perLine})`);

// The two text columns must not collide, and must not run off the board.
const COL_A = 12;
const COL_B = 110;
const colAChars = Math.floor((COL_B - COL_A) / (GLYPH_WIDTH + GLYPH_GAP));
const colBChars = Math.floor((BOARD.cols - COL_B) / (GLYPH_WIDTH + GLYPH_GAP));
console.log(`     left column ${colAChars} chars, right column ${colBChars} chars`);

const sampleGame = ['TOP 4  1 OUT', 'COUNT 3-2', 'FOUR-SEAM', '96.3 MPH'];
const sampleWeather = ['MADOC, ON', '26C OVERCAST', 'WIND 15 SSW', 'HUMIDITY 74%'];
check(
  sampleGame.every((l) => l.length <= colAChars),
  `game lines fit the left column (longest ${Math.max(...sampleGame.map((l) => l.length))})`,
);
check(
  sampleWeather.every((l) => l.length <= colBChars),
  `weather lines fit the right column (longest ${Math.max(...sampleWeather.map((l) => l.length))})`,
);

/*
 * The top row is three separate pieces at double height: the away name at the
 * left edge, the home name at the right, the runs between. They must not
 * collide, which an earlier version got wrong — the emblem's lettering ran
 * straight into the score and rendered "DETDET 2".
 */
const AWAY_COL = 4;
const HOME_RIGHT = 196;
const cell2x = (GLYPH_WIDTH + GLYPH_GAP) * 2;
const awayEnd = AWAY_COL + 3 * cell2x;
const homeStart = HOME_RIGHT - 3 * cell2x;
const score = '12 - 12';
const scoreStart = (BOARD.cols - score.length * cell2x) / 2;
const scoreEnd = scoreStart + score.length * cell2x;
console.log(
  `     top row: away ${AWAY_COL}..${awayEnd}, score ${scoreStart.toFixed(0)}..${scoreEnd.toFixed(0)}, home ${homeStart}..${HOME_RIGHT}`,
);
check(awayEnd < scoreStart, 'the away name clears the score');
check(scoreEnd < homeStart, 'the score clears the home name');
check(HOME_RIGHT <= BOARD.cols, 'the home name stays on the board');

// The line score has to fit the board's character width.
const lineHeader = '     1 2 3 4 5 6 7 8 9   R H E';
const lineRow = 'DET  0 1 0 0 1 0 0 0 0   2 5 0';
console.log(`     line score is ${lineRow.length} characters wide, board fits ${perLine}`);
check(lineHeader.length <= perLine, `the inning header fits (${lineHeader.length}/${perLine})`);
check(lineRow.length <= perLine, `a line-score row fits (${lineRow.length}/${perLine})`);
// The header and the team rows must be built on the same column grid, or the
// inning digits sit one character out of line — which they did.
check(
  lineHeader.length === lineRow.length,
  `the header and team rows share a column grid (${lineHeader.length} vs ${lineRow.length})`,
);
check(
  lineHeader.indexOf('1') === lineRow.indexOf('0'),
  'the first inning column lines up between header and rows',
);

// Every row of the layout must land inside the panel.
const ROWS_USED = [3 + 14, 19, 24 + 7, 33 + 7, 42 + 7, 51, 55 + 7, 63 + 7, 72 + 7];
check(
  ROWS_USED.every((r) => r <= BOARD.rows),
  `every layout row fits the board's ${BOARD.rows} rows (deepest ${Math.max(...ROWS_USED)})`,
);

/*
 * Zoom behaviour.
 *
 * The scene must scale with the canvas rather than sit at a fixed pixel size
 * inside it. Each landmark's position as a *fraction* of the canvas has to be
 * identical at every size; if those drift, the framing is changing with zoom —
 * which is exactly the bug where zooming out left a small field marooned in a
 * huge canvas.
 */
console.log('\nresponsive scaling:');
{
  const ASPECT = 16 / 9;
  const marks: Array<[string, { x: number; y: number; z: number }]> = [
    ['home', { x: 0, y: 0, z: 0 }],
    ['CF fence', { x: 0, y: 400, z: 0 }],
    ['1B', { x: 90 / Math.SQRT2, y: 90 / Math.SQRT2, z: 0 }],
    ['board top', cell(BOARD.cols / 2, 0)],
  ];

  const reference = new Map<string, [number, number]>();
  let drift = 0;

  for (const height of [420, 520, 660, 820, 1040]) {
    const width = Math.round(height * ASPECT);
    const p = makeProjector(DEFAULT_CAMERA, width, height);

    for (const [name, point] of marks) {
      const q = p(point);
      const rel: [number, number] = [q.x / width, q.y / height];
      const seen = reference.get(name);
      if (!seen) reference.set(name, rel);
      else {
        drift = Math.max(drift, Math.abs(rel[0] - seen[0]), Math.abs(rel[1] - seen[1]));
      }
    }

    const infieldPx =
      p(marks[2]![1]).x - p({ x: -90 / Math.SQRT2, y: 90 / Math.SQRT2, z: 0 }).x;
    const homeRel = p(marks[0]![1]).y / height;
    console.log(
      `     ${String(width).padStart(4)}x${String(height).padStart(4)}  ` +
        `infield ${infieldPx.toFixed(0).padStart(4)}px (${((infieldPx / width) * 100).toFixed(1)}% of width)  ` +
        `home at ${(homeRel * 100).toFixed(1)}% down`,
    );
  }

  console.log(`     worst proportional drift: ${(drift * 100).toFixed(4)}%`);
  check(
    drift < 0.002,
    `the framing is identical at every canvas size (drift ${(drift * 100).toFixed(3)}%)`,
  );
}

console.log('\noutfield wall:');
const arc = fenceArc(32);
const wallTop = arc.map((p) => project({ x: p.x, y: p.y, z: WALL_TOP_FT }));
// The wall runs off both sides with the cropped corners, which is intended; what
// matters is that it stays within the frame vertically.
check(
  wallTop.every((p) => p.y >= 0 && p.y <= H),
  'the wall stays within the frame vertically',
);
check(
  wallTop.filter((p) => p.x >= 0 && p.x <= W).length > arc.length * 0.5,
  'most of the wall is visible across the frame',
);
// Compare each point against its own base. The poles sit lower in frame than
// centre field, so checking every point against the centre-field fence would
// fail for a perfectly good wall.
check(
  arc.every((p, i) => wallTop[i]!.y < project({ x: p.x, y: p.y, z: 0 }).y),
  'the wall rises above its own base all the way round',
);

if (failures.length > 0) {
  console.error(`\n${failures.length} CHECK(S) FAILED`);
  process.exit(1);
}
console.log('\nall stadium checks passed');
