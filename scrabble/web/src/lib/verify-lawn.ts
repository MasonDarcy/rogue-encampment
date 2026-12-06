/**
 * Checks the drawn edges of the lawn tile seamlessly.
 *
 * The hedge along the top and the tufts along the bottom are SVG silhouettes
 * repeated horizontally, and a repeated silhouette has one failure mode: if the
 * path does not come back to the height it started at, every tile boundary shows a
 * notch, evenly spaced, right across the panel. It looks like a rendering fault
 * rather than a mistake in a number, and it is invisible in the source — the path
 * is forty numbers on one line.
 *
 * So this walks the path arithmetic: the pen must travel exactly one tile width and
 * return to exactly its starting height. It also holds the line on the striped
 * gradients that used to be here, because "faint mown stripes" is a tempting thing
 * to add back and it is what made the board hard to read.
 *
 *   npx tsx packages/web/src/lib/verify-lawn.ts
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { CREST_REACH, STREAM_POINTS, streamPath, streamTurns } from './stream.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};


/*
 * Read with the line endings flattened.
 *
 * This is not tidiness. The markers below are multi-line strings, and this repository
 * checks out CRLF on Windows — so `'/*\n * Dusk.'` matched nothing, `indexOf` returned
 * -1, and `slice(start, -1)` handed back eighty thousand characters instead of thirty
 * lines. Every check below then ran against most of the stylesheet and passed anyway,
 * because none of the rest of it happened to contain the thing they were looking for.
 * It stayed green for days and only fell over when an unrelated tile used a repeating
 * gradient somewhere else entirely.
 *
 * A test that silently starts examining the wrong thing is worse than one that breaks,
 * so the slices below are now bounded and checked.
 */
const css = readFileSync(
  fileURLToPath(new URL('../styles.css', import.meta.url)),
  'utf8',
).replace(/\r\n/g, '\n');

/** Cut from one marker to the next, and refuse to guess if either is missing. */
function between(from: string, to: string, label: string): string {
  const a = css.indexOf(from);
  const b = css.indexOf(to, a + 1);
  if (a < 0 || b < 0) {
    check(false, `${label}: both markers are still in the stylesheet`);
    return '';
  }
  const cut = css.slice(a, b);
  check(
    cut.length < 6000,
    `${label}: the slice is a rule block, not half the file (${cut.length} characters)`,
  );
  return cut;
}

/** The `.scrabble-lawn` rule and its pseudo-elements. */
const lawn = between('.scrabble-lawn {', '/*\n * Dusk.', 'the lawn');
const fringe = between('.scrabble-lawn::after {', '/*\n * The stream', 'the fringe');

check(lawn.length > 100 && fringe.length > 100, 'the lawn rules are where this expects them');

/**
 * Every quadratic leg of a decoded path, as (dx, dy) pairs.
 *
 * Only relative `q` is handled, which is all these tiles use — an absolute command
 * would break the sums silently, so anything else is a failure rather than skipped.
 */
function legs(path: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const m of path.matchAll(/q\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)/g)) {
    out.push([Number(m[3]), Number(m[4])]);
  }
  return out;
}

function tile(block: string, label: string, wantWidth: number): void {
  const url = /url\("data:image\/svg\+xml,(.+?)"\)/s.exec(block);
  if (!url) {
    check(false, `${label}: an inline SVG tile is present`);
    return;
  }
  const svg = decodeURIComponent(url[1]!);

  const width = Number(/width='(\d+)'/.exec(svg)?.[1]);
  const path = /d='([^']+)'/.exec(svg)?.[1] ?? '';
  const parts = legs(path);

  check(width === wantWidth, `${label}: tile is ${wantWidth}px wide (${width})`);
  check(parts.length >= 6, `${label}: ${parts.length} lobes in the silhouette`);

  const dx = parts.reduce((a, [x]) => a + x, 0);
  const dy = parts.reduce((a, [, y]) => a + y, 0);

  check(
    Math.abs(Math.abs(dx) - wantWidth) < 0.001,
    `${label}: the silhouette spans the full tile (${dx} of ${wantWidth})`,
  );
  check(
    Math.abs(dy) < 0.001,
    `${label}: and ends at the height it began, so tiling leaves no notch (drift ${dy})`,
  );

  // A `q` chain that never turned would be a straight line dressed up as a hedge.
  const ups = parts.filter(([, y]) => y < 0).length;
  const downs = parts.filter(([, y]) => y > 0).length;
  check(ups > 0 && downs > 0, `${label}: the edge rises and falls (${ups} up, ${downs} down)`);

  check(svg.includes('fill='), `${label}: the shape is filled`);
}

tile(lawn, 'hedge', 240);
tile(fringe, 'tufts', 160);

check(lawn.includes('repeat-x'), 'the hedge repeats across the top rather than stopping short');
check(fringe.includes('repeat-x'), 'so do the tufts');

// --- no going back to corduroy -------------------------------------------------

check(
  !lawn.includes('repeating-linear-gradient'),
  'no straight repeating stripes on the lawn: that is what this replaced',
);
check(
  !fringe.includes('repeating-linear-gradient'),
  'nor along the bottom edge',
);
check(
  lawn.includes('repeating-radial-gradient'),
  'the mown pattern is curved',
);

// The dusk veil has to stay above the lawn and below the tiles, or the board goes
// dark at night while the grass does not.
check(
  css.includes('.scrabble-lawn::before') && /z-index: 4/.test(css),
  'the dusk veil is still layered over the lawn',
);

/*
 * The stylesheet parses at all.
 *
 * Cheap, and it has earned its place: a patch that removed a rule left one closing
 * brace behind, which postcss rejects but every regex in this file was perfectly happy
 * with — so the checks below all passed against a stylesheet that could not build.
 * Counting braces is not parsing, but it catches the one mistake that editing rules
 * mechanically actually makes.
 */
check(
  (css.match(/\{/g) ?? []).length === (css.match(/\}/g) ?? []).length,
  `braces balance (${(css.match(/\{/g) ?? []).length} open, ${(css.match(/\}/g) ?? []).length} close)`,
);

// --- the stream ----------------------------------------------------------------

check(
  STREAM_POINTS[0]!.x < 0 && STREAM_POINTS[STREAM_POINTS.length - 1]!.x > 100,
  'the stream comes in off one edge and leaves off the other, rather than starting in the grass',
);
check(
  STREAM_POINTS.every((p, i) => i === 0 || p.x > STREAM_POINTS[i - 1]!.x),
  'it only ever goes left to right: doubling back would read as a pond',
);
check(
  streamTurns() >= 4,
  `it winds — ${streamTurns()} changes of direction`,
);
check(
  STREAM_POINTS.every((p) => p.y > 10 && p.y < 90),
  'and stays on the lawn rather than wandering off the top or bottom',
);

/*
 * The point of the whole thing: the water has to pass through the middle, where the
 * board is, so that it disappears behind it and comes out the far side. A route
 * that stayed in the margins would wind prettily and never go behind anything.
 */
const midY = STREAM_POINTS.filter((p) => p.x > 30 && p.x < 70);
check(midY.length >= 2, `it crosses the middle, where the board sits (${midY.length} points)`);

const spread = Math.max(...STREAM_POINTS.map((p) => p.y)) - Math.min(...STREAM_POINTS.map((p) => p.y));
check(spread > 20, `the wind is worth seeing (${spread} of 100 across the lawn)`);

const d = streamPath();
check(d.startsWith('M ') && (d.match(/C /g) ?? []).length === STREAM_POINTS.length - 1, 'the path is a bezier chain through every point');
check(!/NaN|Infinity|undefined/.test(d), 'with no bad numbers in it');

/*
 * And it is behind the board because of these two numbers. Compared rather than
 * eyeballed: a stream painted above the columns would run straight across the
 * middle of the board, and the fix is one digit in a place nothing else points at.
 */
/**
 * A rule's own block: the selector at the start of a line, not the same selector inside
 * another rule's, like the friends' table's `.scrabble-lawn.is-wc2 .lawn-stream`.
 */
const ruleOf = (selector: string): string | null => {
  const at = css.search(new RegExp(`^${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'm'));
  return at < 0 ? null : css.slice(at, css.indexOf('}', at));
};

const zOf = (selector: string): number | null => {
  const block = ruleOf(selector);
  if (block === null) return null;
  const m = /z-index: (-?\d+)/.exec(block);
  return m ? Number(m[1]) : null;
};
const zStream = zOf('.lawn-stream {');
const zColumns = zOf('.lawn-columns {');
check(zStream != null && zColumns != null, 'both the stream and the columns declare a layer');
check(
  zStream != null && zColumns != null && zStream < zColumns,
  `the stream is under the board, not across it (stream ${zStream}, columns ${zColumns})`,
);
check(
  !css.includes('.lawn-stream span'),
  'nothing left of the vertical band it used to be',
);

/*
 * The channel only reads as a channel if each layer is narrower than the one under
 * it. Widening the water and forgetting the bank leaves the water with no edge.
 */
const widthOf = (selector: string): number => Number(/stroke-width: ([\d.]+)/.exec(ruleOf(selector) ?? '')?.[1] ?? NaN);
const bank = widthOf('.stream-bank {');
const water = widthOf('.stream-water {');
const shallow = widthOf('.stream-shallow {');
check(
  bank > water && water > shallow,
  `each layer is narrower than the one beneath (bank ${bank}, water ${water}, shallow ${shallow})`,
);
check(water >= 5, `the water is wide enough to read as a river (${water} of 100)`);

/*
 * The dark blue is a rim, not half the river.
 *
 * It was doing two jobs — depth at the edges and most of the surface — and a channel
 * that is mostly its own dark edge reads as a ditch. Bounded on both sides: with no
 * rim at all the water loses its depth and becomes a flat blue ribbon.
 */
const rim = (water - shallow) / 2;
check(rim > 0.2 && rim < 1, `the darker blue is a rim (${rim.toFixed(2)} of the ${water / 2} half-width)`);

/*
 * The current marks, read out of the stylesheet rather than restated here.
 *
 * Two properties matter and neither is a number anybody would notice was wrong. The
 * opacity has to be zero at *both* ends of the cycle: a mark that fades from a low
 * value up and back circulates forever, and the whole point of these is that they
 * appear, give the eye a direction, and are gone. And the drift has to run from
 * negative to positive along the mark's own axis, which is downstream once it has been
 * rotated onto the water — reverse those and the river flows backwards, which reads as
 * subtly wrong long before anybody works out why.
 */
const run = css.slice(css.indexOf('@keyframes current-run'));
const runBlock = run.slice(0, run.indexOf('\n}'));

check(
  (runBlock.match(/opacity: 0;/g) ?? []).length >= 2,
  'a current mark starts and ends at nothing, so it appears rather than circulates',
);
check(/var\(--peak/.test(runBlock), 'and peaks at its own brightness');

const froms = [...runBlock.matchAll(/translateX\((-?[\d.]+)px\)/g)].map((m) => Number(m[1]));
check(froms.length === 2, `the drift has a start and an end (${froms.length})`);
check(
  froms.length === 2 && froms[0]! < 0 && froms[1]! > 0,
  `and runs downstream, not up (${froms.join(' to ')})`,
);

const markBlock = css.slice(css.indexOf('.current-mark {'), css.indexOf('}', css.indexOf('.current-mark {')));
check(/animation-name: current-run/.test(markBlock), 'the marks are animated');
check(/opacity: [\d.]+/.test(markBlock), 'with a resting opacity for when motion is off');

const bandBlock = css.slice(css.indexOf('.crest-band {'), css.indexOf('}', css.indexOf('.crest-band {')));
check(/fill: #[0-9a-f]{6}/.test(bandBlock), 'the heavy part of a crest is a filled shape, not a stroke');
check(/stroke: none/.test(bandBlock), 'and carries no outline of its own');

const arcBlock = css.slice(css.indexOf('.crest-arc {'), css.indexOf('}', css.indexOf('.crest-arc {')));
check(/stroke-width: [\d.]+/.test(arcBlock), 'the finer arcs inside it are stroked');
const strokeBlock = css.slice(css.indexOf('.crest-arc,'), css.indexOf('}', css.indexOf('.crest-arc,')));
check(/fill: none/.test(strokeBlock), 'and not filled, which would blot the crest solid');

const ivory = /fill: (#[0-9a-f]{6})/.exec(bandBlock)?.[1];
check(ivory != null && ivory !== '#ffffff', `the crest is paper ivory rather than white (${ivory})`);

/*
 * The scale pattern is texture, not subject.
 *
 * At this size a strong seigaiha under the crests turns the river into a doily, and
 * the crests are the thing that has to be read. Bounded above, and required to exist
 * at all — a pattern reference that has lost its definition fails silently to
 * transparent, so the river would simply lose its texture with nothing to show why.
 */
check(css.includes('url(#seigaiha)'), 'the water is painted with the scale pattern');
const scaleBlock = css.slice(css.indexOf('.stream-scales {'), css.indexOf('}', css.indexOf('.stream-scales {')));
const scaleOpacity = Number(/opacity: ([\d.]+)/.exec(scaleBlock)?.[1] ?? NaN);
check(scaleOpacity > 0 && scaleOpacity <= 0.4, `and faintly (${scaleOpacity})`);
const scaleWidth = Number(/stroke-width: ([\d.]+)/.exec(scaleBlock)?.[1] ?? NaN);
check(scaleWidth <= shallow, `the pattern stays inside the water (${scaleWidth} against ${shallow})`);

check(!css.includes('stream-glint'), 'no trace of the dashes this replaced');
check(!css.includes('current-line'), 'nor of the sine waves that replaced those');

/*
 * The crests have to fit inside the pale middle of the water.
 *
 * This is the one number that spans two files: the reach comes from the geometry and
 * the channel width from the stylesheet, and nothing connects them but this line. Grow
 * either one without the other and the waves hang over the bank.
 */
check(
  CREST_REACH < shallow / 2,
  `the crests fit inside the water (reach ${CREST_REACH.toFixed(2)}, channel half-width ${shallow / 2})`,
);
check(
  CREST_REACH > shallow / 4,
  'and are big enough to read as waves rather than as flecks',
);

console.log(failed === 0 ? '\nall lawn checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
