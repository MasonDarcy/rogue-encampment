/**
 * The players, as chunky little sprites.
 *
 * Drawn from a pixel grid rather than as vector shapes: at 300 feet a figure is
 * only a dozen pixels tall, and blocky reads far better than a smoothly scaled
 * outline. Each sprite pixel is a rect sized from the figure's distance, so the
 * whole cast scales with perspective — infielders are chunky, the centre
 * fielder is a few blocks.
 *
 * On what is and isn't real: MLB's free feeds publish no fielder coordinates,
 * so standing positions are a textbook alignment (see shared/fielders.ts).
 * Everything else is from the feed — who plays each position, who is on each
 * base, who is batting and from which side, and which fielder actually fielded
 * the ball.
 */

import type { Defender, PlayerRef, Situation } from '@baseball/shared';
import { BASE_POSITIONS, ON_DECK, alignment, batterBox } from '@baseball/shared';

import type { Projector } from './projection.js';
import { isVisible } from './projection.js';

/** Sprite rows, '.' transparent, 'S' skin, 'J' jersey, 'C' cap/trim. */
const FIGURE = [
  '..CC..',
  '..CC..',
  '..SS..',
  '.JJJJ.',
  'JJJJJJ',
  'JJJJJJ',
  '.JJJJ.',
  '.J..J.',
  '.J..J.',
  '.C..C.',
];

/** A batter, leaning in with a bat. */
const BATTER = [
  '..CC.B',
  '..CC.B',
  '..SS.B',
  '.JJJJB',
  'JJJJJB',
  'JJJJJ.',
  '.JJJJ.',
  '.J..J.',
  '.J..J.',
  '.C..C.',
];

const SPRITE_WIDTH = 6;
const SPRITE_HEIGHT = 10;

/**
 * Figure height in feet.
 *
 * A shade over life-size on purpose: at true height the centre fielder is about
 * ten pixels tall and reads as a speck. This keeps him legible without making
 * the infield look like a giants' convention.
 */
const FIGURE_HEIGHT_FT = 7.5;

export interface TeamColours {
  jersey: string;
  cap: string;
  skin: string;
  bat: string;
}

export const HOME_COLOURS: TeamColours = {
  jersey: '#e8e8e6',
  cap: '#2f3c6e',
  skin: '#c98d63',
  bat: '#b07a3c',
};

export const AWAY_COLOURS: TeamColours = {
  jersey: '#8d939c',
  cap: '#6b1f2a',
  skin: '#c98d63',
  bat: '#b07a3c',
};

function drawSprite(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  x: number,
  y: number,
  colours: TeamColours,
  focal: number,
  rows: string[],
  highlight: boolean,
): { x: number; y: number; scale: number } | null {
  const feet = project({ x, y, z: 0 });
  if (!isVisible(feet)) return null;

  // One sprite pixel, in screen pixels.
  const scale = (FIGURE_HEIGHT_FT / SPRITE_HEIGHT / feet.depth) * focal;
  if (scale < 0.35) return null;

  const left = feet.x - (SPRITE_WIDTH * scale) / 2;
  const top = feet.y - SPRITE_HEIGHT * scale;

  // A soft contact shadow, which is what stops them looking pasted on.
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(feet.x, feet.y, SPRITE_WIDTH * scale * 0.42, scale * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (highlight) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#ffb02e';
    ctx.lineWidth = Math.max(1, scale * 0.5);
    ctx.beginPath();
    ctx.ellipse(feet.x, feet.y, SPRITE_WIDTH * scale * 0.7, scale * 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const paint: Record<string, string> = {
    C: colours.cap,
    J: colours.jersey,
    S: colours.skin,
    B: colours.bat,
  };

  // Batch by colour: four fills instead of one per pixel.
  for (const [key, colour] of Object.entries(paint)) {
    let any = false;
    ctx.beginPath();
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r]!;
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== key) continue;
        // Half-pixel overlap, so neighbouring blocks don't show seams.
        ctx.rect(left + c * scale, top + r * scale, scale + 0.5, scale + 0.5);
        any = true;
      }
    }
    if (any) {
      ctx.fillStyle = colour;
      ctx.fill();
    }
  }

  return { x: feet.x, y: feet.y, scale };
}

export interface PlayersOptions {
  situation: Situation;
  /** Position number that fielded the ball, from the feed. Gets a highlight. */
  fieldedBy: number | null;
  homeColours: TeamColours;
  awayColours: TeamColours;
}

/**
 * Where a name tag sits relative to its figure.
 *
 * The batter is the reason this exists. A tag above his head lands exactly where
 * the pitch arrives, so the ball's trail runs straight through it; putting his
 * to the side — on the side he is standing, away from the plate — keeps both
 * readable.
 */
export type PlateAnchor = 'above' | 'left' | 'right';

export interface Nameplate {
  /** Screen position of the figure's feet. */
  x: number;
  y: number;
  /** Screen height of the sprite, in pixels. */
  height: number;
  text: string;
  anchor: PlateAnchor;
}

/**
 * Draw the name tags.
 *
 * A separate pass on purpose, run after the ball and its trail. Drawing them
 * with the sprites put them underneath the flight path, which then crossed out
 * whichever name it happened to pass over.
 *
 * Only the pitcher and the batter get one. Labelling all thirteen people on the
 * field turns the infield into a wall of text, and those two are the ones the
 * play is actually between. The text does not scale with distance the way the
 * sprites do — a name rendered at four pixels is decoration, not information.
 */
export function drawNameplates(
  ctx: CanvasRenderingContext2D,
  plates: Nameplate[],
  background: string,
  ink: string,
): void {
  if (plates.length === 0) return;

  ctx.save();
  ctx.font = '600 12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';

  for (const plate of plates) {
    if (!plate.text) continue;

    const label =
      plate.text.length > 18 ? `${plate.text.slice(0, 17)}\u2026` : plate.text;
    const width = ctx.measureText(label).width + 12;
    const height = 17;

    // Where the tag sits, and where its stem attaches to the figure.
    let left: number;
    let top: number;
    let stemFrom: [number, number];
    let stemTo: [number, number];

    if (plate.anchor === 'above') {
      const headY = plate.y - plate.height;
      left = plate.x - width / 2;
      top = headY - height - 6;
      stemFrom = [plate.x, top + height];
      stemTo = [plate.x, headY - 1];
    } else {
      const side = plate.anchor === 'left' ? -1 : 1;
      // Level with the torso, clear of the sprite by a few pixels.
      const midY = plate.y - plate.height * 0.55;
      const gap = 10;
      left =
        side < 0
          ? plate.x - gap - width - plate.height * 0.18
          : plate.x + gap + plate.height * 0.18;
      top = midY - height / 2;
      stemFrom = [side < 0 ? left + width : left, midY];
      stemTo = [plate.x + side * plate.height * 0.16, midY];
    }

    ctx.globalAlpha = 0.88;
    ctx.fillStyle = background;
    ctx.beginPath();
    ctx.roundRect(left, top, width, height, 4);
    ctx.fill();

    // A stem back to the figure, so a plate never floats free of its owner.
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(stemFrom[0], stemFrom[1]);
    ctx.lineTo(stemTo[0], stemTo[1]);
    ctx.strokeStyle = background;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(label, left + width / 2, top + height / 2 + 0.5);
  }

  ctx.restore();
}

/**
 * Draw both sides.
 *
 * Painted back to front so nearer figures overlap further ones correctly: the
 * outfield first, the battery and baserunners last.
 */
export function drawPlayers(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  focal: number,
  options: PlayersOptions,
): Nameplate[] {
  const { situation, fieldedBy, homeColours, awayColours } = options;

  // The home side takes the field in the top of the inning.
  const fielding = situation.half === 'top' ? homeColours : awayColours;
  const batting = situation.half === 'top' ? awayColours : homeColours;

  const spots = alignment(situation.batSide);
  const byPosition = new Map<number, Defender>(
    situation.defenders.map((d) => [d.position, d]),
  );

  interface Figure {
    x: number;
    y: number;
    colours: TeamColours;
    rows: string[];
    highlight: boolean;
    /** Set for the two figures that get a name tag. */
    label?: string | null;
    anchor?: PlateAnchor;
  }
  const figures: Figure[] = [];

  for (const spot of spots) {
    if (!byPosition.has(spot.code) && situation.defenders.length > 0) {
      // The feed knows the alignment but not this slot; still draw the spot.
    }
    figures.push({
      x: spot.x,
      y: spot.y,
      colours: fielding,
      rows: FIGURE,
      highlight: fieldedBy === spot.code,
      // The pitcher is half the matchup, so he is named.
      label: spot.code === 1 ? (situation.pitcher?.name ?? null) : null,
      anchor: 'above',
    });
  }

  // Baserunners: real positions, straight from the feed.
  const runners: Array<[PlayerRef | null, { x: number; y: number }]> = [
    [situation.bases.first, BASE_POSITIONS.first],
    [situation.bases.second, BASE_POSITIONS.second],
    [situation.bases.third, BASE_POSITIONS.third],
  ];
  for (const [runner, base] of runners) {
    if (!runner) continue;
    // A stride off the bag toward the next one, as a leadoff.
    figures.push({
      x: base.x * 0.93,
      y: base.y * 0.93 + 4,
      colours: batting,
      rows: FIGURE,
      highlight: false,
    });
  }

  if (situation.batter) {
    const box = batterBox(situation.batSide);
    figures.push({
      ...box,
      colours: batting,
      rows: BATTER,
      highlight: false,
      label: situation.batter.name,
      // Out to the side he stands on, away from the plate and out from under
      // the incoming pitch.
      anchor: box.x < 0 ? 'left' : 'right',
    });
  }
  if (situation.onDeck) {
    figures.push({ ...ON_DECK, colours: batting, rows: FIGURE, highlight: false });
  }

  // Far to near.
  figures.sort((a, b) => b.y - a.y);

  // Nameplates are returned rather than drawn, so the caller can put them on
  // top of the ball and its trail.
  const plates: Nameplate[] = [];

  for (const f of figures) {
    const placed = drawSprite(
      ctx,
      project,
      f.x,
      f.y,
      f.colours,
      focal,
      f.rows,
      f.highlight,
    );
    if (placed && f.label) {
      plates.push({
        x: placed.x,
        y: placed.y,
        height: SPRITE_HEIGHT * placed.scale,
        text: f.label,
        anchor: f.anchor ?? 'above',
      });
    }
  }

  return plates;
}

/** Position number credited with fielding a batted ball, or null. */
export function fieldedBy(location: string | null | undefined): number | null {
  if (!location) return null;
  const n = Number(location);
  return Number.isInteger(n) && n >= 1 && n <= 9 ? n : null;
}
