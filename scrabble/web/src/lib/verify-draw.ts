/**
 * Headless render harness.
 *
 * Records the calls the drawing code makes against a stubbed 2D context, so the
 * question "did the board actually get drawn?" can be answered without a
 * browser. Covers the states the UI passes through — no pitch selected, mid
 * scrub, the moment before the first resize — because those are exactly where a
 * board silently fails to appear.
 *
 *   npx tsx packages/web/src/lib/verify-draw.ts
 */

import type { Pitch, WeatherNow } from '@baseball/shared';

import { DEFAULT_CAMERA, focalFor, makeProjector } from './projection.js';
import { drawLand, drawSkyDome, drawStars, drawSun, drawTreeline, horizonY, skyState } from './scenery.js';
import { AWAY_COLOURS, HOME_COLOURS, drawNameplates, drawPlayers } from './players.js';
import { drawVideoBoard, drawWall } from './stadium.js';

interface Recorder {
  ctx: CanvasRenderingContext2D;
  counts: Record<string, number>;
}

/** Minimal stand-in that counts the operations we care about. */
function recorder(): Recorder {
  const counts: Record<string, number> = {};
  const bump = (k: string) => {
    counts[k] = (counts[k] ?? 0) + 1;
  };

  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    beginPath: () => bump('beginPath'),
    closePath: () => bump('closePath'),
    moveTo: () => bump('moveTo'),
    lineTo: () => bump('lineTo'),
    arc: () => bump('arc'),
    ellipse: () => bump('ellipse'),
    rect: () => bump('rect'),
    fill: () => bump('fill'),
    stroke: () => bump('stroke'),
    fillRect: () => bump('fillRect'),
    clearRect: () => bump('clearRect'),
    save: () => bump('save'),
    restore: () => bump('restore'),
    setLineDash: () => bump('setLineDash'),
    quadraticCurveTo: () => bump('quadraticCurveTo'),
    roundRect: () => bump('roundRect'),
    fillText: () => bump('fillText'),
    measureText: (t: string) => ({ width: t.length * 6 }),
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    createLinearGradient: () => ({ addColorStop: () => undefined }),
  } as unknown as CanvasRenderingContext2D;

  return { ctx, counts };
}

// Path2D isn't in Node; the board batches its LEDs into one, so stub it and
// count the cells that would have been drawn.
let rectCount = 0;
(globalThis as unknown as { Path2D: unknown }).Path2D = class {
  rect() {
    rectCount++;
  }
};

const palette = {
  sky: '#131817',
  grass: '#1d2822',
  wall: '#263029',
  wallTrim: '#3c4a41',
  board: '#0a0d0e',
  led: '#ffb02e',
  ledDim: '#6b4a12',
  ledCool: '#4ec3e0',
  ledGood: '#5fd07a',
  ledAlert: '#ff6b5a',
  ledBright: '#fff4de',
  ink: '#ffffff',
};

const pitch = {
  id: 'p1',
  location: { px: 0.3, pz: 2.4, zone: 5 },
  strikeZone: { top: 3.3, bottom: 1.6, halfWidth: 17 / 24 },
  balls: 2,
  strikes: 1,
  outs: 1,
  inning: 4,
  half: 'top',
  pitchType: { code: 'FF', name: 'Four-Seam Fastball' },
  velocity: { start: 96.3, end: null, plateTime: null, extension: null },
} as unknown as Pitch;

const failures: string[] = [];
const check = (ok: boolean, msg: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${msg}`);
  if (!ok) failures.push(msg);
};

interface Case {
  name: string;
  w: number;
  h: number;
  content: Parameters<typeof drawVideoBoard>[2];
}

const full = {
  pitch,
  recent: [pitch],
  score: '2 - 4',
  gameLines: ['T4 1OUT 2-1', 'FF 96.3 MPH'],
  weatherLines: ['16:15 26C', 'OVERCAST UV4'],
  away: { abbreviation: 'DET', ink: '#ffffff' },
  home: { abbreviation: 'SF', ink: '#fd5a1e' },
  lineScore: {
    header: '   1 2 3 4 5 6 7 8 9   R H E',
    away: 'DET 0 1 0 0 1 0 0 0 0   2 5 0',
    home: 'SF  0 0 2 0 2 0 0 0 -   4 8 1',
  },
};

const cases: Case[] = [
  { name: 'normal, live', w: 900, h: 660, content: full },
  // The ref's initial size, used for any frame drawn before ResizeObserver fires.
  { name: 'pre-resize size (900x520)', w: 900, h: 520, content: full },
  { name: 'narrow viewport (600x440)', w: 600, h: 440, content: full },
  { name: 'wide viewport (1400x1026)', w: 1400, h: 1026, content: full },
  // Scrubbing to a pitch that has fallen out of the client's history leaves the
  // selection null; the board must still render.
  {
    name: 'no pitch selected',
    w: 900,
    h: 660,
    content: { ...full, pitch: null, recent: [], gameLines: [] },
  },
  {
    name: 'no conditions yet',
    w: 900,
    h: 660,
    content: { ...full, weatherLines: [] },
  },
  {
    name: 'everything empty',
    w: 900,
    h: 660,
    content: {
      pitch: null,
      recent: [],
      score: '',
      gameLines: [],
      weatherLines: [],
      away: null,
      home: null,
      lineScore: null,
    },
  },
  // A club with no artwork must fall back rather than blow up.
  {
    name: 'unknown club',
    w: 900,
    h: 660,
    content: {
      ...full,
      away: { abbreviation: 'ZZZ', ink: '#ffffff' },
      home: { abbreviation: '', ink: '#ffffff' },
    },
  },
];

console.log('videoboard render:');
for (const c of cases) {
  const { ctx, counts } = recorder();
  rectCount = 0;
  const project = makeProjector(DEFAULT_CAMERA, c.w, c.h);
  const focal = focalFor(DEFAULT_CAMERA, c.h);

  let threw: string | null = null;
  try {
    drawVideoBoard(ctx, project, c.content, palette, focal);
  } catch (err) {
    threw = err instanceof Error ? err.message : String(err);
  }

  const panelDrawn = (counts.fill ?? 0) > 0;
  console.log(
    `     ${c.name.padEnd(26)} fills=${counts.fill ?? 0} strokes=${counts.stroke ?? 0} ledCells=${rectCount}${threw ? `  THREW: ${threw}` : ''}`,
  );
  check(!threw, `${c.name}: does not throw`);
  check(panelDrawn, `${c.name}: the board panel is drawn`);

  const expectsText =
    c.content.score !== '' ||
    c.content.gameLines.length > 0 ||
    c.content.weatherLines.length > 0;
  if (expectsText) check(rectCount > 0, `${c.name}: text cells are drawn`);
}

console.log('\nwall render:');
{
  const { ctx, counts } = recorder();
  drawWall(ctx, makeProjector(DEFAULT_CAMERA, 900, 660), palette);
  check((counts.fill ?? 0) > 0, 'the wall is filled');
}

console.log('\nplayers and nameplates:');
{
  const situation = {
    half: 'top',
    batSide: 'R',
    bases: { first: { id: 2, name: 'A Runner' }, second: null, third: null },
    batter: { id: 1, name: 'Heliot Ramos' },
    pitcher: { id: 3, name: 'Devin Williams' },
    onDeck: { id: 4, name: 'On Deck' },
    defenders: Array.from({ length: 9 }, (_, i) => ({ position: i + 1, player: null })),
  } as unknown as Parameters<typeof drawPlayers>[3]['situation'];

  const project = makeProjector(DEFAULT_CAMERA, 900, 660);
  const focal = focalFor(DEFAULT_CAMERA, 660);

  const { ctx, counts } = recorder();
  let threw: string | null = null;
  let plates: ReturnType<typeof drawPlayers> = [];
  try {
    plates = drawPlayers(ctx, project, focal, {
      situation,
      fieldedBy: 7,
      homeColours: HOME_COLOURS,
      awayColours: AWAY_COLOURS,
    });
    drawNameplates(ctx, plates, '#0a0d0e', '#fff4de');
  } catch (err) {
    threw = err instanceof Error ? err.message : String(err);
  }

  console.log(
    `     fills=${counts.fill ?? 0} shadows=${counts.ellipse ?? 0} ` +
      `plates=${counts.roundRect ?? 0} labels=${counts.fillText ?? 0}` +
      (threw ? `  THREW: ${threw}` : ''),
  );
  check(!threw, 'drawing the players does not throw');
  check((counts.fill ?? 0) > 20, 'the cast is drawn');
  // Exactly two, by design: naming all thirteen would be a wall of text.
  check(counts.roundRect === 2, `exactly two nameplates (${counts.roundRect ?? 0})`);
  check(counts.fillText === 2, `both nameplates are lettered (${counts.fillText ?? 0})`);
  check((counts.stroke ?? 0) > 0, 'the fielded-by highlight is drawn');

  // The batter's tag goes to the side he stands on; the pitcher's stays above.
  const batterPlate = plates.find((p) => p.text === 'Heliot Ramos');
  const pitcherPlate = plates.find((p) => p.text === 'Devin Williams');
  console.log(
    `     batter anchor=${batterPlate?.anchor ?? '-'}  pitcher anchor=${pitcherPlate?.anchor ?? '-'}`,
  );
  check(pitcherPlate?.anchor === 'above', 'the pitcher is labelled above his head');
  check(
    batterPlate?.anchor === 'left' || batterPlate?.anchor === 'right',
    `the batter is labelled to the side (${batterPlate?.anchor ?? 'none'})`,
  );

  const noBatter = recorder();
  const fewer = drawPlayers(noBatter.ctx, project, focal, {
    situation: { ...situation, batter: null },
    fieldedBy: null,
    homeColours: HOME_COLOURS,
    awayColours: AWAY_COLOURS,
  });
  drawNameplates(noBatter.ctx, fewer, '#0a0d0e', '#fff4de');
  check(
    noBatter.counts.roundRect === 1,
    'with no batter there is one nameplate, not a crash',
  );
}

console.log('\nscenery:');
{
  const weather = {
    isDay: true,
    cloudCoverPct: 86,
    category: 'cloudy',
    windDirectionDeg: 200,
    windKph: 15,
    precipitationMm: 0,
  } as WeatherNow;

  const project = makeProjector(DEFAULT_CAMERA, 900, 660);
  const horizon = horizonY(project);
  console.log(`     horizon at y=${horizon.toFixed(0)} of 660`);
  check(horizon > 100 && horizon < 400, 'the horizon sits inside the frame');

  // Fixed instants over Madoc, so the check does not drift with the clock.
  const noon = skyState(44.55, -77.4, new Date('2026-08-08T16:00:00Z'));
  const night = skyState(44.55, -77.4, new Date('2026-08-08T05:00:00Z'));
  console.log(
    `     noon  elevation ${noon.elevation.toFixed(1)}° phase=${noon.phase} stars=${noon.stars.toFixed(2)}`,
  );
  console.log(
    `     night elevation ${night.elevation.toFixed(1)}° phase=${night.phase} stars=${night.stars.toFixed(2)}`,
  );
  check(noon.phase === 'day', 'local noon reads as day');
  check(night.phase === 'night', 'local midnight reads as night');
  check(noon.stars === 0 && night.stars === 1, 'stars come out only at night');

  for (const [label, state] of [
    ['day', noon],
    ['night', night],
  ] as const) {
    const { ctx, counts } = recorder();
    drawSkyDome(ctx, 900, 660, horizon, state, weather, true);
    drawStars(ctx, 900, horizon, state.stars, 0);
    drawSun(ctx, project, state, weather);
    drawLand(ctx, 900, 660, horizon, '#1d2822', state.daylight);
    drawTreeline(ctx, project, '#1d2822', state.daylight);
    console.log(
      `     ${label.padEnd(5)} fillRects=${counts.fillRect ?? 0} shapes=${counts.fill ?? 0} arcs=${counts.arc ?? 0}`,
    );
    check((counts.fillRect ?? 0) >= 2, `${label}: sky and land are both filled`);
    check((counts.fill ?? 0) > 40, `${label}: the treeline is drawn (${counts.fill ?? 0} trees)`);
  }

  const starry = recorder();
  drawStars(starry.ctx, 900, horizon, 1, 0);
  check((starry.counts.arc ?? 0) > 100, `stars are drawn (${starry.counts.arc ?? 0})`);

  const starless = recorder();
  drawStars(starless.ctx, 900, horizon, 0, 0);
  check((starless.counts.arc ?? 0) === 0, 'no stars in daylight');
}

if (failures.length > 0) {
  console.error(`\n${failures.length} CHECK(S) FAILED`);
  process.exit(1);
}
console.log('\nall draw checks passed');
