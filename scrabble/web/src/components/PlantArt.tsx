/**
 * One plant, drawn from its parts.
 *
 * Five stems and seven crowns, combined by the catalogue in lib/plants.ts. Twenty
 * bespoke drawings would be twenty things to keep working and twenty places for a
 * species to quietly stop appearing; a stem, a crown and three colours make the same
 * variety out of pieces that are each drawn once.
 *
 * The detail is all in service of one thing: telling species apart at forty pixels. A
 * fern is not a fern without pinnae on the fronds, a hawthorn is a lollipop without
 * branches, and a bed of a dozen identical hawthorns looks like a printing error
 * rather than a garden — so every plant takes a lean, a rotation and a scatter from
 * the word that grew it. Same word, same plant, every render; different words, a bed
 * that looks planted rather than stamped.
 *
 * Used by the beds under the board and by the reference page at /plants, so what grows
 * in a game and what the page promises cannot drift apart.
 */

import { mixHex } from '../lib/garden.js';
import { plantSeed, type Plant } from '../lib/plants.js';

export function PlantArt({
  plant,
  x,
  baseY,
  scale = 1,
}: {
  plant: Plant;
  x: number;
  baseY: number;
  scale?: number;
}) {
  const { species, vigour, length } = plant;
  const [bark, leaf, flower] = species.palette;
  const seed = plantSeed(plant.word, plant.turn);

  // Letters make it tall; the score makes it thick and well fed.
  const height = (16 + Math.min(10, length) * 2.2) * (0.7 + vigour * 0.5) * scale;
  const width = (1.2 + vigour * 1.4) * scale;
  const lean = (seed - 0.5) * height * 0.16;
  const tip = baseY - height;
  const crownSize = (3 + vigour * 3) * scale;

  return (
    <g>
      {/* Sitting in the soil rather than on top of it. */}
      <ellipse cx={x} cy={baseY} rx={width * 2.4} ry={width * 0.8} fill="#3a2c1c" opacity={0.55} />
      <Stem
        kind={species.stem}
        x={x}
        baseY={baseY}
        tip={tip}
        lean={lean}
        width={width}
        bark={bark}
        leaf={leaf}
        seed={seed}
      />
      <Crown
        kind={species.crown}
        x={x + lean}
        y={tip}
        size={crownSize}
        leaf={leaf}
        flower={flower}
        seed={seed}
      />
    </g>
  );
}

interface StemProps {
  kind: Plant['species']['stem'];
  x: number;
  baseY: number;
  tip: number;
  lean: number;
  width: number;
  bark: string;
  leaf: string;
  seed: number;
}

function Stem({ kind, x, baseY, tip, lean, width, bark, leaf, seed }: StemProps) {
  const height = baseY - tip;
  const dark = mixHex(bark, '#000000', 0.35);

  if (kind === 'woody') {
    /*
     * A trunk that flares at the root and tapers to the crown, with two branches that
     * carry leaves of their own. The flare is what stops it reading as a post.
     */
    const branch = (side: number, at: number, len: number) => {
      const y = baseY - height * at;
      const ex = x + lean * at + side * len;
      const ey = y - len * 0.7;
      return (
        <g key={`${side}${at}`}>
          <path
            d={`M ${x + lean * at} ${y} Q ${x + lean * at + side * len * 0.6} ${y - len * 0.2} ${ex} ${ey}`}
            stroke={bark}
            strokeWidth={width * 0.6}
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx={ex} cy={ey} rx={width * 1.5} ry={width * 1.1} fill={leaf} opacity={0.9} />
        </g>
      );
    };

    return (
      <>
        <path
          d={
            `M ${x - width * 1.5} ${baseY} ` +
            `Q ${x - width * 0.9} ${baseY - height * 0.3} ${x + lean - width * 0.45} ${tip} ` +
            `L ${x + lean + width * 0.45} ${tip} ` +
            `Q ${x + width * 0.9} ${baseY - height * 0.3} ${x + width * 1.5} ${baseY} Z`
          }
          fill={bark}
        />
        {/* One shaded side, so it is a trunk and not a silhouette. */}
        <path
          d={`M ${x + width * 0.2} ${baseY} Q ${x + width * 0.6} ${baseY - height * 0.4} ${x + lean + width * 0.3} ${tip} L ${x + lean + width * 0.45} ${tip} Q ${x + width * 0.9} ${baseY - height * 0.3} ${x + width * 1.5} ${baseY} Z`}
          fill={dark}
          opacity={0.45}
        />
        {branch(-1, 0.45, width * 3)}
        {branch(1, 0.66, width * 2.4)}
      </>
    );
  }

  if (kind === 'climbing') {
    // A stem that winds, with leaves alternating up it and a tendril curling off.
    const path =
      `M ${x} ${baseY} C ${x - height * 0.26} ${baseY - height * 0.32}, ` +
      `${x + lean + height * 0.28} ${baseY - height * 0.62}, ${x + lean} ${tip}`;
    return (
      <>
        <path d={path} stroke={bark} strokeWidth={width} fill="none" strokeLinecap="round" />
        {[0.3, 0.52, 0.74].map((at, i) => {
          const side = i % 2 === 0 ? -1 : 1;
          const px = x + lean * at + side * width * 0.8;
          const py = baseY - height * at;
          return (
            <path
              key={at}
              d={`M ${px} ${py} q ${side * width * 2.4} ${-width * 1.6} ${side * width * 3.4} ${width * 0.4} q ${-side * width * 2.4} ${width * 1.6} ${-side * width * 3.4} ${-width * 0.4}`}
              fill={leaf}
            />
          );
        })}
        <path
          d={`M ${x + lean * 0.6} ${baseY - height * 0.6} q ${width * 2.4} ${-width} ${width * 1.6} ${width * 1.8} q ${-width * 1.2} ${width * 0.6} ${-width * 0.6} ${-width * 1.2}`}
          stroke={leaf}
          strokeWidth={width * 0.5}
          fill="none"
        />
      </>
    );
  }

  if (kind === 'tufted') {
    // Blades of different lengths from one crown, the outer ones flopping further.
    const blades = [-1.1, -0.55, 0, 0.6, 1.15];
    return (
      <>
        {blades.map((off, i) => {
          const tall = height * (0.62 + ((i * 7 + seed * 10) % 5) * 0.09);
          return (
            <path
              key={off}
              d={`M ${x} ${baseY} Q ${x + off * height * 0.24} ${baseY - tall * 0.6} ${x + off * height * 0.4} ${baseY - tall}`}
              stroke={i % 2 === 0 ? leaf : bark}
              strokeWidth={width * 0.75}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
      </>
    );
  }

  if (kind === 'spire') {
    /*
     * Two overlapping silhouettes rather than one symmetrical leaf shape — a cypress
     * is never symmetrical, and a single mirrored curve reads as a rocket.
     */
    const body = (dx: number, w: number, h: number, fill: string, opacity: number) => (
      <path
        d={`M ${x + dx} ${baseY} q ${-w} ${-h * 0.55} ${dx * 0.2 - w * 0.1} ${-h} q ${w * 1.1} ${h * 0.1} ${w} ${h} Z`}
        fill={fill}
        opacity={opacity}
      />
    );
    return (
      <>
        <path d={`M ${x} ${baseY} L ${x + lean * 0.4} ${tip}`} stroke={bark} strokeWidth={width * 1.2} />
        {body(-width * 0.4, width * 2.4, height, leaf, 0.9)}
        {body(width * 0.6, width * 1.9, height * 0.86, dark, 0.5)}
      </>
    );
  }

  // slender: one arching stem with a leaf low down and a smaller one opposite
  return (
    <>
      <path
        d={`M ${x} ${baseY} Q ${x + lean + width * 2} ${baseY - height * 0.55} ${x + lean} ${tip}`}
        stroke={bark}
        strokeWidth={width}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${x + width * 0.8} ${baseY - height * 0.42} q ${width * 3} ${-width * 1.7} ${width * 4.2} ${width * 0.6} q ${-width * 3} ${width * 1.7} ${-width * 4.2} ${-width * 0.6}`}
        fill={leaf}
      />
      <path
        d={`M ${x + width * 0.3} ${baseY - height * 0.66} q ${-width * 2.2} ${-width * 1.3} ${-width * 3.1} ${width * 0.4} q ${width * 2.2} ${width * 1.3} ${width * 3.1} ${-width * 0.4}`}
        fill={leaf}
        opacity={0.8}
      />
    </>
  );
}

interface CrownProps {
  kind: Plant['species']['crown'];
  x: number;
  y: number;
  size: number;
  leaf: string;
  flower: string;
  seed: number;
}

function Crown({ kind, x, y, size, leaf, flower, seed }: CrownProps) {
  if (kind === 'none') return null;

  const pale = mixHex(flower, '#ffffff', 0.35);
  const deep = mixHex(leaf, '#000000', 0.3);
  const turn = seed * Math.PI * 2;

  if (kind === 'canopy') {
    /*
     * Seven overlapping masses, dark at the bottom and lit towards the top left: a
     * round crown lit from one side, which is the shorthand every picture-book tree
     * uses.
     *
     * Both halves of that matter. Flat circles in one colour read as a cloud, so the
     * shading is what makes it a tree in daylight. But the puffs also have to overlap
     * hard enough to be a single mass — spread apart they read as a bouquet balanced
     * on a stick, and with a contrasting colour on top, as a tree wearing a hat. The
     * light tones here are the same foliage catching the sun, mixed towards the leaf
     * colour rather than dropped on in a different one.
     */
    const shade = mixHex(leaf, '#12240f', 0.4);
    const lit = mixHex(flower, leaf, 0.35);
    const puffs: Array<[number, number, number, string]> = [
      [-0.72, 0.4, 1.02, shade],
      [0.76, 0.32, 0.96, shade],
      [0, 0.3, 1.1, shade],
      [-0.5, -0.16, 1.04, leaf],
      [0.52, -0.24, 1, leaf],
      [-0.16, -0.62, 0.98, lit],
      [0.34, -0.7, 0.78, flower],
    ];
    return (
      <>
        {puffs.map(([dx, dy, r, fill], i) => (
          <circle key={i} cx={x + dx * size} cy={y + dy * size} r={r * size} fill={fill} />
        ))}
      </>
    );
  }

  if (kind === 'bloom') {
    // Six petals, each a little different, and a seeded eye.
    return (
      <>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + turn;
          const r = size * (0.58 + ((i + seed * 6) % 3) * 0.06);
          return (
            <ellipse
              key={i}
              cx={x + Math.cos(a) * size * 0.78}
              cy={y + Math.sin(a) * size * 0.78}
              rx={r}
              ry={r * 0.78}
              transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * size * 0.78} ${y + Math.sin(a) * size * 0.78})`}
              fill={i % 2 === 0 ? flower : pale}
            />
          );
        })}
        <circle cx={x} cy={y} r={size * 0.36} fill={deep} />
        <circle cx={x - size * 0.1} cy={y - size * 0.1} r={size * 0.14} fill={pale} opacity={0.7} />
      </>
    );
  }

  if (kind === 'spike') {
    // Florets tapering towards the top, which is what a spike actually does.
    return (
      <>
        {Array.from({ length: 6 }, (_, i) => {
          const t = i / 5;
          const r = size * (0.5 - t * 0.22);
          return (
            <ellipse
              key={i}
              cx={x + (i % 2 === 0 ? -1 : 1) * size * 0.3 * (1 - t * 0.5)}
              cy={y + i * size * 0.46}
              rx={r}
              ry={r * 0.78}
              fill={i % 2 === 0 ? flower : pale}
            />
          );
        })}
      </>
    );
  }

  if (kind === 'frond') {
    /*
     * Pinnae along each arc. Without them a frond is a curved line, and a fern is
     * exactly the plant nobody recognises from its outline.
     */
    return (
      <>
        {[-1, 1].map((side) => (
          <g key={side}>
            <path
              d={`M ${x} ${y + size} q ${side * size * 1.5} ${-size * 0.7} ${side * size * 2.1} ${-size * 2.1}`}
              stroke={leaf}
              strokeWidth={size * 0.24}
              fill="none"
              strokeLinecap="round"
            />
            {[0.25, 0.45, 0.65, 0.85].map((t) => {
              const px = x + side * size * 2.1 * t;
              const py = y + size - size * 2.1 * t * t - size * 0.2 * t;
              return (
                <path
                  key={t}
                  d={`M ${px} ${py} l ${side * size * 0.5} ${-size * 0.42}`}
                  stroke={leaf}
                  strokeWidth={size * 0.16}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ))}
        <path
          d={`M ${x} ${y + size} q ${size * 0.1} ${-size} 0 ${-size * 1.9}`}
          stroke={deep}
          strokeWidth={size * 0.2}
          fill="none"
        />
      </>
    );
  }

  if (kind === 'cup') {
    // Three petals, the middle one in front, so it has a front and a back.
    return (
      <>
        <path
          d={`M ${x - size} ${y + size * 0.5} q ${-size * 0.2} ${-size * 1.9} ${size * 0.55} ${-size * 2.2} q ${size * 0.2} ${size * 0.9} ${size * 0.1} ${size * 2.4} Z`}
          fill={mixHex(flower, '#000000', 0.25)}
        />
        <path
          d={`M ${x + size} ${y + size * 0.5} q ${size * 0.2} ${-size * 1.9} ${-size * 0.55} ${-size * 2.2} q ${-size * 0.2} ${size * 0.9} ${-size * 0.1} ${size * 2.4} Z`}
          fill={mixHex(flower, '#000000', 0.25)}
        />
        <path
          d={`M ${x - size * 0.72} ${y + size * 0.6} q 0 ${-size * 1.9} ${size * 0.72} ${-size * 2.2} q ${size * 0.72} ${size * 0.3} ${size * 0.72} ${size * 2.2} q ${-size * 0.72} ${size * 0.5} ${-size * 1.44} 0 Z`}
          fill={flower}
        />
        <path
          d={`M ${x} ${y - size * 1.5} q ${-size * 0.3} ${size} ${-size * 0.16} ${size * 1.9}`}
          stroke={pale}
          strokeWidth={size * 0.16}
          fill="none"
          opacity={0.75}
        />
      </>
    );
  }

  // star: tapering rays and a ring of stamens
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + turn;
        const cx = x + Math.cos(a) * size * 0.95;
        const cy = y + Math.sin(a) * size * 0.95;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={size * 0.62}
            ry={size * 0.24}
            transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`}
            fill={i % 2 === 0 ? flower : pale}
          />
        );
      })}
      <circle cx={x} cy={y} r={size * 0.46} fill={deep} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + turn * 0.5;
        return (
          <circle
            key={i}
            cx={x + Math.cos(a) * size * 0.26}
            cy={y + Math.sin(a) * size * 0.26}
            r={size * 0.1}
            fill={pale}
          />
        );
      })}
    </>
  );
}
