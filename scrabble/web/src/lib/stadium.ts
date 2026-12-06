/**
 * The parts of the ballpark that aren't the playing surface: the outfield wall,
 * the videoboard, the sky, and whatever is falling out of it.
 *
 * The board is drawn diegetically — every lit cell is a point in world space put
 * through the same camera as the ball, so it keeps its perspective and sits in
 * the scene. Nothing here is a flat overlay pasted on top.
 */

import type { Pitch, SkyCategory, WeatherNow } from '@baseball/shared';
import { fenceArc } from '@baseball/shared';

import { LED_ROWS, encodeColumns } from './led-font.js';
import { LOGO_SIZE, teamLogo } from './team-logos.js';
import type { Projected, Projector } from './projection.js';
import { isVisible } from './projection.js';

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/** Wall height, feet. A realistic outfield wall, now that it carries no text. */
export const WALL_TOP_FT = 12;

const ARC_SAMPLES = 96;

/** Cached, since the fence never moves. */
let arcCache: Array<{ x: number; y: number }> | null = null;

function arc(): Array<{ x: number; y: number }> {
  if (!arcCache) arcCache = fenceArc(ARC_SAMPLES);
  return arcCache;
}

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = Number.parseInt(full.slice(0, 6), 16);
  return Number.isFinite(n)
    ? [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    : [128, 128, 128];
}

const toHex = (rgb: [number, number, number]) =>
  '#' +
  rgb
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('');

export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  const k = Math.min(1, Math.max(0, t));
  return toHex([ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k]);
}

export interface StadiumPalette {
  sky: string;
  grass: string;
  wall: string;
  wallTrim: string;
  board: string;
  /** Amber, the default LED. */
  led: string;
  ledDim: string;
  /** Cyan, for conditions. */
  ledCool: string;
  /** Green, for headlines and good readings. */
  ledGood: string;
  /** Red, for alerts. */
  ledAlert: string;
  /** Near-white, for the score. */
  ledBright: string;
  ink: string;
}

/**
 * Sky colours for the current weather.
 *
 * The scene's light is tied to the real conditions at the ballpark's location:
 * night darkens it, cloud drains it toward grey, and rain or a thunderstorm
 * drops it further still. The base tone comes from the theme so a light-mode
 * page doesn't suddenly render a midnight sky.
 */
export function skyColours(
  base: string,
  weather: WeatherNow | null,
  darkTheme: boolean,
): { top: string; bottom: string } {
  if (!weather) return { top: base, bottom: base };

  const NIGHT = darkTheme ? '#080c14' : '#1c2434';
  const CLEAR = darkTheme ? '#16283c' : '#a8c8e8';
  const OVERCAST = darkTheme ? '#1c2026' : '#c2c6cb';
  const STORM = darkTheme ? '#14161a' : '#8f949b';

  let top: string;
  if (!weather.isDay) {
    top = NIGHT;
  } else if (weather.category === 'thunder' || weather.category === 'rain') {
    top = STORM;
  } else if (weather.category === 'fog') {
    top = mix(OVERCAST, base, 0.5);
  } else {
    // Cloud cover slides continuously from clear toward overcast.
    top = mix(CLEAR, OVERCAST, Math.min(1, weather.cloudCoverPct / 100));
  }

  // The horizon always sits closer to the ground colour, which is what gives
  // the scene depth rather than a flat wash.
  return { top, bottom: mix(top, base, 0.65) };
}

export function drawSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  top: string,
  bottom: string,
): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

// ---------------------------------------------------------------------------
// Outfield wall
// ---------------------------------------------------------------------------

export function drawWall(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  palette: StadiumPalette,
): void {
  const points = arc();

  ctx.beginPath();
  let started = false;
  for (const p of points) {
    const q = project({ x: p.x, y: p.y, z: WALL_TOP_FT });
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  for (let i = points.length - 1; i >= 0; i--) {
    const p = points[i]!;
    const q = project({ x: p.x, y: p.y, z: 0 });
    if (!isVisible(q)) continue;
    ctx.lineTo(q.x, q.y);
  }
  if (!started) return;
  ctx.closePath();
  ctx.fillStyle = palette.wall;
  ctx.fill();

  // Cap rail along the top, which is what reads as a wall rather than a band.
  ctx.beginPath();
  started = false;
  for (const p of points) {
    const q = project({ x: p.x, y: p.y, z: WALL_TOP_FT });
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  if (started) {
    ctx.strokeStyle = palette.wallTrim;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// Videoboard
// ---------------------------------------------------------------------------

/**
 * The stadium videoboard.
 *
 * Sized for legibility first, and two decisions make that possible.
 *
 * It is a genuine LED grid: text is drawn cell by cell in the same 5x7 font a
 * real board uses, so a character's size on screen is a number that can be
 * checked rather than hoped for.
 *
 * And it leans back 15 degrees. A vertical board viewed from a camera tilted 25
 * degrees down keystones by roughly 1 + (screenHeight / focal) * sin(tilt) —
 * about 20% wider at the top for a board this size. That depends on angular
 * size, not distance, so moving the board further away does not help; only
 * angling it at the crowd does, which is exactly why real ballparks angle
 * theirs.
 *
 * It is bigger than any real board. Legibility from a fixed camera won that
 * argument, and it still reads as a giant videoboard rather than as an error.
 */
export const BOARD = {
  y: 380,
  halfWidth: 221,
  centreZ: 104,
  halfHeight: 104,
  /** Degrees the board leans back, cancelling most of the camera keystone. */
  tiltDeg: 24,
  cols: 200,
  /** Deep enough for the inning-by-inning line score. */
  rows: 84,
} as const;

/** Grid cell (column, row) to a point in world space. */
function cellToWorld(col: number, row: number): { x: number; y: number; z: number } {
  const t = (BOARD.tiltDeg * Math.PI) / 180;
  const across = (col / BOARD.cols - 0.5) * 2 * BOARD.halfWidth;
  // Positive `up` is toward the top of the board.
  const up = (0.5 - row / BOARD.rows) * 2 * BOARD.halfHeight;
  return {
    x: across,
    y: BOARD.y + up * Math.sin(t),
    z: BOARD.centreZ + up * Math.cos(t),
  };
}

/**
 * Layout, in grid cells.
 *
 * The board is divided into labelled panels rather than left as two anonymous
 * columns of text: a real videoboard groups what it shows, and a header plus a
 * rule is what makes "COUNT 3-2" read as game state rather than as one more
 * line among many.
 */
const LAYOUT = {
  /** Team names sit at the outside edges, the score between them, all at 2x. */
  scoreRow: 3,
  scoreScale: 2,
  awayCol: 30,
  homeRightEdge: 170,
  /** Logo boxes at the outside edges, one grid cell per logo pixel. */
  logo: { size: 16, row: 2, awayCol: 5, homeCol: 179 },
  ruleTop: 19,
  /** Inning-by-inning line score. */
  line: { col: 8, headerRow: 24, awayRow: 33, homeRow: 42 },
  ruleMid: 51,
  panelA: { col: 12, headerRow: 55, lines: [63, 72] },
  panelB: { col: 110, headerRow: 55, lines: [63, 72] },
  columnRule: 102,
} as const;

export interface BoardTeam {
  abbreviation: string;
  /** Colour to letter the name in; already checked for contrast. */
  ink: string;
}

/** One row of the line score, pre-formatted. */
export interface BoardLineScore {
  /** e.g. "  1 2 3 4 5 6 7 8 9   R H E" */
  header: string;
  away: string;
  home: string;
}

export interface BoardContent {
  pitch: Pitch | null;
  recent: Pitch[];
  /** Just the runs, e.g. "2 - 4"; the names are drawn separately. */
  score: string;
  /** Left panel: game state. */
  gameLines: string[];
  /** Right panel: real-world conditions. */
  weatherLines: string[];
  /** Set when a reading is bad enough to warrant the alert colour. */
  weatherAlert?: boolean;
  away?: BoardTeam | null;
  home?: BoardTeam | null;
  lineScore?: BoardLineScore | null;
}

/** Draw one line of dot-matrix text anchored at a grid cell. */
function drawCells(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  text: string,
  col: number,
  row: number,
  scale: number,
  colour: string,
  focal: number,
): void {
  const columns = encodeColumns(text);
  const cellWidth = (2 * BOARD.halfWidth) / BOARD.cols;
  const path = new Path2D();
  let any = false;

  for (let c = 0; c < columns.length; c++) {
    const mask = columns[c]!;
    if (mask === 0) continue;
    for (let r = 0; r < LED_ROWS; r++) {
      if ((mask & (1 << r)) === 0) continue;
      // At 2x each font pixel becomes a 2x2 block of board cells.
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const q = project(cellToWorld(col + c * scale + dx, row + r * scale + dy));
          if (!isVisible(q)) continue;
          const size = Math.max(1, (cellWidth * 0.85 * focal) / q.depth);
          path.rect(q.x - size / 2, q.y - size / 2, size, size);
          any = true;
        }
      }
    }
  }
  if (any) {
    ctx.fillStyle = colour;
    ctx.fill(path);
  }
}

function boardQuad(
  project: Projector,
  c0: number,
  r0: number,
  c1: number,
  r1: number,
): Projected[] | null {
  const corners = [
    project(cellToWorld(c0, r0)),
    project(cellToWorld(c1, r0)),
    project(cellToWorld(c1, r1)),
    project(cellToWorld(c0, r1)),
  ];
  return corners.every(isVisible) ? corners : null;
}

function fillQuad(
  ctx: CanvasRenderingContext2D,
  quad: Projected[],
  fill?: string,
  stroke?: string,
  lineWidth = 1,
): void {
  ctx.beginPath();
  ctx.moveTo(quad[0]!.x, quad[0]!.y);
  for (let i = 1; i < quad.length; i++) ctx.lineTo(quad[i]!.x, quad[i]!.y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * A club's mark, one board cell per logo pixel.
 *
 * Drawn cell by cell like everything else on the board, so it keeps the panel's
 * perspective instead of being pasted on flat.
 */
function drawLogo(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  abbreviation: string,
  col: number,
  row: number,
  focal: number,
): void {
  const logo = teamLogo(abbreviation);
  const cellWidth = (2 * BOARD.halfWidth) / BOARD.cols;

  // Field first, so the mark has something to sit on.
  const field = boardQuad(project, col - 1, row - 1, col + LOGO_SIZE + 1, row + LOGO_SIZE + 1);
  if (field) fillQuad(ctx, field, logo.background);

  // One path per colour: two fills rather than 256.
  for (const [key, colour] of [
    ['#', logo.mark],
    ['+', logo.accent ?? logo.mark],
  ] as const) {
    const path = new Path2D();
    let any = false;
    for (let r = 0; r < logo.art.length; r++) {
      const line = logo.art[r] ?? '';
      for (let c = 0; c < line.length; c++) {
        if (line[c] !== key) continue;
        const q = project(cellToWorld(col + c, row + r));
        if (!isVisible(q)) continue;
        const px = Math.max(1, (cellWidth * 0.95 * focal) / q.depth);
        path.rect(q.x - px / 2, q.y - px / 2, px + 0.4, px + 0.4);
        any = true;
      }
    }
    if (any) {
      ctx.fillStyle = colour;
      ctx.fill(path);
    }
  }
}

/** Fill a rectangle of board cells. */
function fillCells(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  c0: number,
  r0: number,
  c1: number,
  r1: number,
  colour: string,
): void {
  const quad = boardQuad(project, c0, r0, c1, r1);
  if (quad) fillQuad(ctx, quad, colour);
}


export function drawVideoBoard(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  content: BoardContent,
  palette: StadiumPalette,
  focal: number,
): void {
  // Support towers, so the board reads as standing in the park.
  for (const col of [BOARD.cols * 0.22, BOARD.cols * 0.78]) {
    const head = cellToWorld(col, BOARD.rows);
    const top = project(head);
    const foot = project({ x: head.x, y: head.y, z: 0 });
    if (!isVisible(top) || !isVisible(foot)) continue;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(foot.x, foot.y);
    ctx.strokeStyle = palette.wall;
    ctx.lineWidth = Math.max(3, (10 * focal) / top.depth);
    ctx.stroke();
  }

  const bezel = boardQuad(project, -7, -7, BOARD.cols + 7, BOARD.rows + 7);
  if (bezel) fillQuad(ctx, bezel, palette.wall, palette.wallTrim, 2);

  const screen = boardQuad(project, 0, 0, BOARD.cols, BOARD.rows);
  if (!screen) return;
  fillQuad(ctx, screen, palette.board);

  // --- team names and score ------------------------------------------------
  // Names at the outside edges in each club's own colour, runs between them.
  // Bigger and plainer than the roundel this replaced, which at this distance
  // was a coloured smudge with unreadable lettering.
  if (content.away) {
    drawLogo(
      ctx,
      project,
      content.away.abbreviation,
      LAYOUT.logo.awayCol,
      LAYOUT.logo.row,
      focal,
    );
    drawCells(
      ctx,
      project,
      content.away.abbreviation,
      LAYOUT.awayCol,
      LAYOUT.scoreRow,
      LAYOUT.scoreScale,
      content.away.ink,
      focal,
    );
  }
  if (content.home) {
    drawLogo(
      ctx,
      project,
      content.home.abbreviation,
      LAYOUT.logo.homeCol,
      LAYOUT.logo.row,
      focal,
    );
    const width = content.home.abbreviation.length * 6 * LAYOUT.scoreScale;
    drawCells(
      ctx,
      project,
      content.home.abbreviation,
      LAYOUT.homeRightEdge - width,
      LAYOUT.scoreRow,
      LAYOUT.scoreScale,
      content.home.ink,
      focal,
    );
  }

  if (content.score) {
    const width = content.score.length * 6 * LAYOUT.scoreScale;
    drawCells(
      ctx,
      project,
      content.score,
      Math.max(2, (BOARD.cols - width) / 2),
      LAYOUT.scoreRow,
      LAYOUT.scoreScale,
      palette.ledBright,
      focal,
    );
  }

  fillCells(ctx, project, 4, LAYOUT.ruleTop, BOARD.cols - 4, LAYOUT.ruleTop + 1, palette.ledDim);

  // --- line score ----------------------------------------------------------
  const ls = content.lineScore;
  if (ls) {
    const { line } = LAYOUT;
    drawCells(ctx, project, ls.header, line.col, line.headerRow, 1, palette.ledDim, focal);
    drawCells(
      ctx,
      project,
      ls.away,
      line.col,
      line.awayRow,
      1,
      content.away?.ink ?? palette.led,
      focal,
    );
    drawCells(
      ctx,
      project,
      ls.home,
      line.col,
      line.homeRow,
      1,
      content.home?.ink ?? palette.led,
      focal,
    );
  }

  fillCells(ctx, project, 4, LAYOUT.ruleMid, BOARD.cols - 4, LAYOUT.ruleMid + 1, palette.ledDim);
  fillCells(ctx, project, LAYOUT.columnRule, LAYOUT.panelA.headerRow, LAYOUT.columnRule + 1, 80, palette.ledDim);

  /*
   * The strike zone used to be drawn here, in world space with the rest of the
   * scene. It has moved to its own instrument panel: faithful to a ballpark, but
   * a diegetic plot is stuck with the board's perspective and LED pitch, which
   * made it a smudge. See ZonePanel.
   */

  // --- panels --------------------------------------------------------------
  drawCells(ctx, project, 'GAME', LAYOUT.panelA.col, LAYOUT.panelA.headerRow, 1, palette.ledDim, focal);
  content.gameLines.slice(0, LAYOUT.panelA.lines.length).forEach((line, i) => {
    drawCells(ctx, project, line, LAYOUT.panelA.col, LAYOUT.panelA.lines[i]!, 1, palette.led, focal);
  });

  drawCells(ctx, project, 'CONDITIONS', LAYOUT.panelB.col, LAYOUT.panelB.headerRow, 1, palette.ledDim, focal);
  const weatherColour = content.weatherAlert ? palette.ledAlert : palette.ledCool;
  content.weatherLines.slice(0, LAYOUT.panelB.lines.length).forEach((line, i) => {
    drawCells(ctx, project, line, LAYOUT.panelB.col, LAYOUT.panelB.lines[i]!, 1, weatherColour, focal);
  });
}

// ---------------------------------------------------------------------------
// Precipitation
// ---------------------------------------------------------------------------

/**
 * Rain and snow, in screen space.
 *
 * Particles are placed by a seeded generator rather than Math.random so their
 * positions are stable frame to frame; only the fall offset advances. Drift
 * follows the real wind bearing, so a southerly at the cottage slants the rain
 * the way it is actually slanting there.
 */
export function drawPrecipitation(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  category: SkyCategory,
  weather: WeatherNow,
  timeMs: number,
  colour: string,
): void {
  const snow = category === 'snow';

  // Heavier codes mean more particles; drizzle stays sparse.
  const intensity =
    category === 'drizzle'
      ? 0.35
      : category === 'thunder'
        ? 1
        : Math.min(1, 0.5 + weather.precipitationMm / 4);
  const count = Math.round((snow ? 160 : 260) * intensity);

  const fallSpeed = snow ? 0.00006 : 0.0009;
  // Screen +x is toward right field; wind bearing is where it blows *from*.
  const windRad = ((weather.windDirectionDeg + 180) * Math.PI) / 180;
  const drift = Math.sin(windRad) * (weather.windKph / 60) * (snow ? 0.45 : 0.28);

  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.globalAlpha = snow ? 0.55 : 0.38;
  ctx.lineWidth = 1;

  for (let i = 0; i < count; i++) {
    // Cheap deterministic hash: stable positions without storing state.
    const seedX = ((i * 9301 + 49297) % 233280) / 233280;
    const seedY = ((i * 4801 + 9973) % 233280) / 233280;
    const speed = 0.6 + seedY * 0.8;

    const progress = (seedY + timeMs * fallSpeed * speed) % 1;
    const y = progress * (h + 40) - 20;
    const x = (((seedX + progress * drift) % 1) + 1) % 1 * w;

    if (snow) {
      ctx.beginPath();
      ctx.arc(x, y, 1 + seedX * 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const len = 7 + seedX * 9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + drift * 26, y + len);
      ctx.stroke();
    }
  }

  ctx.restore();
}
