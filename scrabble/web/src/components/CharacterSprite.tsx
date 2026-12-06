/**
 * A character sprite, as SVG.
 *
 * One `<rect>` per set pixel — about a hundred per sprite, which is nothing, and
 * it buys crispness at every size without a canvas or an image file. The
 * viewBox is the sprite's own 12×12 grid, so callers size it in CSS and the
 * pixels stay square and aligned however large it is drawn.
 *
 * `shape-rendering: crispEdges` matters here: without it the browser antialiases
 * the seams between adjacent rects and a flat colour area shows faint grid lines
 * through it.
 */

import { CHARACTER_ART, SPRITE_SIZE, TRANSPARENT, wc2ClassOf } from '../lib/characters.js';

interface Props {
  character: string;
  /** Rendered size in pixels. Square. */
  size?: number;
  className?: string;
}

export function CharacterSprite({ character, size = 32, className }: Props) {
  /*
   * The friends' table: each class's portrait, one of Warcraft II's own in the class's
   * colour, cut out by tools/wc2-extract.py. They are 46 by 38, so drawn into the same square as an animal
   * they are cropped a little at the sides, which is only background. Scaled up they stay
   * as hard pixels; scaled down, as in a seat chip, they are smoothed instead, since
   * squeezing 38 rows into 22 by dropping rows chews the face up.
   */
  const cls = wc2ClassOf(character);
  if (cls) {
    return (
      <img
        className={['wc2-portrait', className].filter(Boolean).join(' ')}
        src={`/wc2/classes/${cls}.png`}
        width={size}
        height={size}
        style={{ imageRendering: size >= 38 ? 'pixelated' : 'auto' }}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
    );
  }

  const art = CHARACTER_ART[character];
  if (!art) return null;

  const pixels: { x: number; y: number; fill: string }[] = [];
  art.rows.forEach((row, y) => {
    row.split('').forEach((slot, x) => {
      if (slot === TRANSPARENT) return;
      const fill = art.palette[slot];
      if (fill) pixels.push({ x, y, fill });
    });
  });

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={`0 0 ${SPRITE_SIZE} ${SPRITE_SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {pixels.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={1} height={1} fill={p.fill} />
      ))}
    </svg>
  );
}
