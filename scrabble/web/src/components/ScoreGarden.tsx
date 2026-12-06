/**
 * Gardens grown from words.
 *
 * Each player gets a bed on the grass and their play grows in it. What grows is
 * decided by the words themselves rather than by the arithmetic: a noun puts up
 * something woody, a verb something that climbs, an adjective something that flowers,
 * a word carrying a Z a thistle, and a word played in another language something from
 * where that language is spoken. The score only decides how well it is doing.
 *
 * Which makes a bed worth looking at. Two players on the same total have visibly
 * different gardens — one has been laying long nouns and has a stand of trees, the
 * other has been finding adjectives and has a border — and nothing about that needs a
 * key. See lib/plants.ts for the mapping, and /plants for it laid out.
 *
 * Everything is a pure function of the seat, so a bed never rearranges itself
 * between polls, and the jitter is seeded from the character id so two players on
 * identical scores still get different-looking beds.
 */

import type { ScoreTick, ScrabbleSeat } from '@baseball/shared';

import { bloomOf } from '../lib/characters.js';
import { BED_STATURE, bedCrowding, bedForm, gardenFor } from '../lib/plants.js';
import { PlantArt } from './PlantArt.js';
import { mixHex, wobble } from '../lib/garden.js';

/** Points per plant. Low enough that a first word puts something up. */
const POINTS_PER_PLANT = 5;

/** Past this the bed is full and plants grow taller rather than more numerous. */
const MAX_PLANTS = 20;

const WIDTH = 230;
const HEIGHT = 92;

/**
 * Which plant a given slot grows.
 *
 * Graded by the player's best word, so a bed reflects their best moment rather
 * than only their arithmetic. Showy plants are rationed: even a good game is
 * mostly ordinary words, and a bed of nothing but dahlias says nothing.
 */
type Plant = 'sprout' | 'daisy' | 'tulip' | 'dahlia';

function plantFor(best: number, roll: number): Plant {
  if (best >= 40) return roll < 0.3 ? 'dahlia' : roll < 0.62 ? 'tulip' : 'daisy';
  if (best >= 24) return roll < 0.34 ? 'tulip' : roll < 0.8 ? 'daisy' : 'sprout';
  if (best >= 12) return roll < 0.68 ? 'daisy' : 'sprout';
  return roll < 0.35 ? 'daisy' : 'sprout';
}

export function ScoreGarden({
  seat,
  leading,
  scores = [],
}: {
  seat: ScrabbleSeat;
  leading: boolean;
  scores?: readonly ScoreTick[];
}) {
  /*
   * What this player has grown. Falls back to nothing rather than to a bar chart: a
   * server too old to send the tick series shows a bed of weeds and bare earth, which
   * is at least honest about knowing nothing.
   */
  const garden = gardenFor(seat.character, scores);
  const bloom = bloomOf(seat.character);
  const pale = mixHex(bloom, '#ffffff', 0.45);
  const deep = mixHex(bloom, '#000000', 0.3);

  const score = Math.max(0, seat.score);
  const plants = Math.min(MAX_PLANTS, Math.floor(score / POINTS_PER_PLANT));
  const surplus = Math.max(0, score - MAX_PLANTS * POINTS_PER_PLANT);
  const extraHeight = Math.min(18, surplus / 7);

  /**
   * One weed per barren turn, and one per try at a word that is not one, capped so a
   * rough patch does not become a lawn.
   */
  const weeds = Math.min(7, seat.barren + (seat.nonWords ?? 0));

  const baseY = HEIGHT - 13;

  return (
    <div className={`score-garden${leading ? ' is-leading' : ''}`}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="garden-svg" aria-hidden="true">
        <rect x={0} y={baseY} width={WIDTH} height={13} fill="#4a3a26" />
        <rect x={0} y={baseY - 1} width={WIDTH} height={2} fill="#5d4a31" />

        {/* Weeds first, so flowers stand in front of them. */}
        {Array.from({ length: weeds }, (_, i) => {
          const t = wobble(`${seat.character}w`, i);
          const x = 12 + ((WIDTH - 24) * (i + 0.35)) / Math.max(1, weeds);
          const height = 14 + t * 12;
          return <Weed key={`w${i}`} x={x} baseY={baseY} height={height} roll={t} />;
        })}

        {garden.map((plant, i) => {
          const t = wobble(seat.character, i);
          const spacing = (WIDTH - 24) / Math.max(1, garden.length);
          const x = 12 + spacing * (i + 0.5);
          /*
           * The bed's own version: no trunks, and heights squeezed into a range a
           * ninety-pixel strip can hold. Against the cap rather than against a tree,
           * so the tallest thing in a bed fills the row and a clover comes up about
           * half of it — the row varies without anything growing out of the top.
           */
          const bedded = bedForm(plant.species);
          return (
            <g key={`${plant.turn}-${i}`}>
              <title>
                {plant.word} — {plant.species.name}
              </title>
              <PlantArt
                plant={{ ...plant, species: bedded }}
                x={x + (t - 0.5) * 4}
                baseY={baseY}
                scale={
                  (0.9 + extraHeight / 60) *
                  (bedded.stature / BED_STATURE) *
                  bedCrowding(spacing)
                }
              />
            </g>
          );
        })}

        {garden.length === 0 && weeds === 0 && (
          <>
            {[0.3, 0.5, 0.7].map((at) => (
              <path
                key={at}
                d={`M ${WIDTH * at} ${baseY} l 0 -7`}
                stroke="#4f7a35"
                strokeWidth={1.5}
              />
            ))}
          </>
        )}
      </svg>

      <div className="garden-label">
        <span className="garden-name">{seat.name}</span>
        <span className="garden-meta">
          {seat.words > 0 && `best ${seat.best}`}
          {weeds > 0 && ` · ${weeds} weed${weeds === 1 ? '' : 's'}`}
        </span>
        <span className="garden-score">{seat.score}</span>
      </div>
    </div>
  );
}

/** The head of a flower. Four shapes, graded by how well the player has done. */
function Bloom({
  kind,
  x,
  y,
  bloom,
  pale,
  deep,
  roll,
}: {
  kind: Plant;
  x: number;
  y: number;
  bloom: string;
  pale: string;
  deep: string;
  roll: number;
}) {
  switch (kind) {
    /** Barely started: two leaves and no flower at all. */
    case 'sprout':
      return (
        <>
          <path d={`M ${x} ${y + 5} q -6 -4 -7 -8 q 6 0 7 6`} fill="#5f8f3e" />
          <path d={`M ${x} ${y + 5} q 6 -4 7 -8 q -6 0 -7 6`} fill="#4f7a35" />
        </>
      );

    /** The ordinary flower: five round petals and an eye. */
    case 'daisy':
      return (
        <>
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2 + roll;
            return (
              <circle
                key={i}
                cx={x + Math.cos(a) * 3.6}
                cy={y + Math.sin(a) * 3.6}
                r={3.1}
                fill={bloom}
              />
            );
          })}
          <circle cx={x} cy={y} r={1.9} fill={pale} />
        </>
      );

    /** A cup on a stem: three pointed petals. */
    case 'tulip':
      return (
        <>
          <path
            d={`M ${x - 4.6} ${y + 3} q 0 -9 4.6 -11 q 4.6 2 4.6 11 q -4.6 3 -9.2 0`}
            fill={bloom}
          />
          <path d={`M ${x} ${y - 8} q -2.4 4 -1.6 10 q 1.6 -3 1.6 -10`} fill={pale} />
          <path d={`M ${x - 4.6} ${y + 3} q 4.6 2 9.2 0 q -4.6 3 -9.2 0`} fill={deep} />
        </>
      );

    /**
     * The showy one: two rings of petals and a dark centre. Only appears once a
     * player has laid something substantial, which is what makes it worth seeing.
     */
    case 'dahlia':
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + roll;
            return (
              <ellipse
                key={`o${i}`}
                cx={x + Math.cos(a) * 5.2}
                cy={y + Math.sin(a) * 5.2}
                rx={3}
                ry={1.9}
                transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * 5.2} ${y + Math.sin(a) * 5.2})`}
                fill={deep}
              />
            );
          })}
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2 + roll + 0.4;
            return (
              <ellipse
                key={`i${i}`}
                cx={x + Math.cos(a) * 2.9}
                cy={y + Math.sin(a) * 2.9}
                rx={2.6}
                ry={1.7}
                transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * 2.9} ${y + Math.sin(a) * 2.9})`}
                fill={bloom}
              />
            );
          })}
          <circle cx={x} cy={y} r={2.1} fill={pale} />
        </>
      );
  }
}

/**
 * A weed, grown by a pass, an exchange, or a try at a word that is not one.
 *
 * Two kinds, both recognisable at eight pixels: a thistle, and a dandelion gone to
 * seed. Drawn in dull green and grey so a bed full of them reads as neglected
 * rather than as an unusual flower.
 */
function Weed({
  x,
  baseY,
  height,
  roll,
}: {
  x: number;
  baseY: number;
  height: number;
  roll: number;
}) {
  const stem = '#6b7a52';
  const tipY = baseY - height;

  if (roll < 0.5) {
    // Thistle: a spiky head on a straight stalk.
    return (
      <g opacity={0.85}>
        <path d={`M ${x} ${baseY} L ${x + (roll - 0.25) * 6} ${tipY}`} stroke={stem} strokeWidth={1.4} />
        {Array.from({ length: 6 }, (_, i) => {
          const a = -Math.PI / 2 + (i - 2.5) * 0.42;
          return (
            <path
              key={i}
              d={`M ${x} ${tipY + 2} l ${Math.cos(a) * 5} ${Math.sin(a) * 5}`}
              stroke="#8e7fa0"
              strokeWidth={1.3}
            />
          );
        })}
        {/* Prickly leaves partway down. */}
        <path d={`M ${x} ${baseY - height * 0.5} l -5 -1 l 3 2 l -4 1`} stroke={stem} strokeWidth={1} fill="none" />
      </g>
    );
  }

  // Dandelion clock: a puffball of thin rays.
  return (
    <g opacity={0.8}>
      <path d={`M ${x} ${baseY} L ${x} ${tipY + 3}`} stroke={stem} strokeWidth={1.3} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={x}
            y1={tipY + 3}
            x2={x + Math.cos(a) * 4.4}
            y2={tipY + 3 + Math.sin(a) * 4.4}
            stroke="#cfd3c8"
            strokeWidth={0.9}
          />
        );
      })}
      <circle cx={x} cy={tipY + 3} r={1.2} fill="#b9b5a0" />
    </g>
  );
}
