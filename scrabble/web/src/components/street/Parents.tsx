import type { Outfit } from '../../lib/weatherDay.js';

/*
 * Mom and Dad, walking along the street together in profile, facing right: the family's
 * own two in place of Jane on her page (c:\dev\season, components/street/Jane.tsx), and
 * drawn the same way, as four frames of a walk crunched into tiny bitmaps.
 *
 * Mom has dark, shoulder-length hair, a long coat and a handbag on her arm. Dad is a little
 * taller, his hair faintly orange under a flat cap, in a parka. Both dress for the weather where they are:
 * raincoats in the rain, toques and scarves in the cold, lighter things in the warm, a sun
 * hat when the UV is high and a mask when the air is bad.
 */

export const WALKER_W = 60;
export const WALKER_H = 120;
/** How tall each stands in the street, in scene units: Dad a little taller. */
export const MOM_SCENE_H = 110;
export const DAD_SCENE_H = 120;

export type Walker = 'mom' | 'dad';

const SKIN = '#e8bf9c';
const MOM_HAIR = '#2a1c16';
// Faintly orange: ginger gone soft, not grey.
const DAD_HAIR = '#cf9a6c';

interface Look {
  coat: string;
  /** How far down the coat comes. */
  hem: number;
  sleeve: string;
  legs: string;
  shoes: string;
  /** Tall boots, from this far up the leg. */
  boots?: number;
  hands: string;
}

/* The weather-day's outfits are Jane's: rain, winter, office, summer, hike. Here "office"
   and "hike" are just a mild day out, in a jacket. */
const LOOKS: Record<Walker, Record<Outfit, Look>> = {
  mom: {
    rain: { coat: '#6d7b5a', hem: 98, sleeve: '#6d7b5a', legs: '#2a2a30', shoes: '#2e2a28', boots: 18, hands: SKIN },
    winter: { coat: '#5a2a32', hem: 102, sleeve: '#5a2a32', legs: '#26262c', shoes: '#3a2a22', boots: 20, hands: '#2a2a2e' },
    office: { coat: '#a27a52', hem: 96, sleeve: '#a27a52', legs: '#3a3a44', shoes: '#2a1e18', hands: SKIN },
    summer: { coat: '#4f7aa6', hem: 78, sleeve: SKIN, legs: '#e8e0cf', shoes: '#8a5a3a', hands: SKIN },
    hike: { coat: '#a27a52', hem: 96, sleeve: '#a27a52', legs: '#3a3a44', shoes: '#2a1e18', hands: SKIN },
  },
  dad: {
    rain: { coat: '#2f4a5a', hem: 88, sleeve: '#2f4a5a', legs: '#3a3a40', shoes: '#2a2420', hands: SKIN },
    winter: { coat: '#3e4a3a', hem: 90, sleeve: '#3e4a3a', legs: '#2c3040', shoes: '#3a2a1e', boots: 12, hands: '#4a3a2a' },
    office: { coat: '#6a5a46', hem: 84, sleeve: '#6a5a46', legs: '#4a4e5a', shoes: '#2a1e18', hands: SKIN },
    summer: { coat: '#d8d2c4', hem: 74, sleeve: SKIN, legs: '#6a6650', shoes: '#4a3a2a', hands: SKIN },
    hike: { coat: '#6a5a46', hem: 84, sleeve: '#6a5a46', legs: '#4a4e5a', shoes: '#2a1e18', hands: SKIN },
  },
};

/** The four frames of a step: the front leg's swing in degrees, and how much they rise. */
const FRAMES = [
  { leg: 22, bob: 0 },
  { leg: 2, bob: -1.4 },
  { leg: -22, bob: 0 },
  { leg: -2, bob: -1.4 },
];

export function WalkerArt({
  who,
  outfit,
  frame,
  shades,
  hat,
  mask,
}: {
  who: Walker;
  outfit: Outfit;
  frame: number;
  shades: boolean;
  hat: boolean;
  mask: boolean;
}) {
  const L = LOOKS[who][outfit];
  const f = FRAMES[frame % 4]!;
  const mom = who === 'mom';
  const hip = { x: 30, y: 80 + f.bob };
  const shoulder = { x: 31, y: 50 + f.bob };
  const leg = (angle: number, back: boolean) => (
    <g transform={`rotate(${-angle} ${hip.x} ${hip.y})`} opacity={back ? 0.82 : 1}>
      <rect x={hip.x - 3.5} y={hip.y} width={7} height={36} rx={3} fill={L.legs} />
      {L.boots && <rect x={hip.x - 4} y={hip.y + 36 - L.boots} width={8} height={L.boots} rx={2} fill={L.shoes} />}
      <rect x={hip.x - 4} y={hip.y + 33} width={13} height={6} rx={2.5} fill={L.shoes} />
    </g>
  );
  const arm = (angle: number, back: boolean) => (
    <g transform={`rotate(${-angle} ${shoulder.x} ${shoulder.y})`} opacity={back ? 0.82 : 1}>
      <rect x={shoulder.x - 3.5} y={shoulder.y} width={7} height={L.sleeve === SKIN ? 8 : 26} rx={3} fill={L.coat} />
      {L.sleeve === SKIN && <rect x={shoulder.x - 3} y={shoulder.y + 7} width={6} height={19} rx={3} fill={SKIN} />}
      <circle cx={shoulder.x} cy={shoulder.y + 27} r={3.6} fill={L.hands} />
    </g>
  );
  const top = 46 + f.bob;
  const head = { x: 32, y: 30 + f.bob };
  const cold = outfit === 'winter';
  const wet = outfit === 'rain';
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${WALKER_W} ${WALKER_H}`}>
      {/* the far leg and arm, behind */}
      {leg(-f.leg, true)}
      {arm(f.leg * 0.7, true)}

      {/* the coat: Mom's long and a little flared, Dad's parka square and quilted */}
      {mom ? (
        <path d={`M${22},${top + 4} Q${23},${top - 2} ${30},${top - 2} Q${38},${top - 2} ${39},${top + 4} L${43},${L.hem + f.bob} L${18},${L.hem + f.bob} Z`} fill={L.coat} />
      ) : (
        <path d={`M${20},${top + 3} Q${21},${top - 3} ${30},${top - 3} Q${40},${top - 3} ${41},${top + 3} L${42},${L.hem + f.bob} L${19},${L.hem + f.bob} Z`} fill={L.coat} />
      )}
      {mom && outfit !== 'summer' && (
        <g>
          {/* a belt, and buttons down the front */}
          <rect x={20} y={70 + f.bob} width={22} height={2.5} fill="#000" opacity={0.25} />
          {[58, 66, 78].map((y) => (
            <circle key={y} cx={37} cy={y + f.bob} r={1} fill="#000" opacity={0.35} />
          ))}
        </g>
      )}
      {!mom && outfit !== 'summer' && (
        <g>
          {/* the parka's quilting and its zip */}
          {[60, 70, 80].map((y) => (
            <rect key={y} x={20} y={y + f.bob} width={21} height={1.4} fill="#000" opacity={0.22} />
          ))}
          <rect x={35} y={top + 2} width={1.3} height={L.hem - top - 4} fill="#000" opacity={0.3} />
          {cold && <rect x={19} y={top - 4} width={23} height={6} rx={3} fill="#8a7a62" />}
        </g>
      )}

      {/* head and neck */}
      <rect x={29} y={39 + f.bob} width={6} height={7} fill={SKIN} />
      <circle cx={head.x} cy={head.y} r={10} fill={SKIN} />
      <path d={`M${head.x + 9.4},${head.y - 1} q2.4,1.6 0.4,3.4`} fill={SKIN} />
      {mom ? (
        // dark hair to the shoulders, parted, falling behind the ear
        <path
          d={`M${head.x - 12},${head.y + 15} Q${head.x - 14},${head.y - 10} ${head.x - 1},${head.y - 12} Q${head.x + 10},${head.y - 13} ${head.x + 10},${head.y - 3} L${head.x + 4},${head.y - 5} Q${head.x - 1},${head.y - 4} ${head.x - 3},${head.y + 3} L${head.x - 4},${head.y + 15} Z`}
          fill={MOM_HAIR}
        />
      ) : (
        // faintly orange at the back and sides, under the cap
        <path d={`M${head.x - 10},${head.y + 5} Q${head.x - 11},${head.y - 6} ${head.x - 4},${head.y - 8} L${head.x - 2},${head.y + 2} Q${head.x - 5},${head.y + 4} ${head.x - 6},${head.y + 7} Z`} fill={DAD_HAIR} />
      )}
      <circle cx={head.x + 4.5} cy={head.y - 0.5} r={1.3} fill="#2a1e18" />
      <path d={`M${head.x + 6},${head.y + 5} q1.6,0.6 3,0`} stroke="#b0786a" strokeWidth={1} fill="none" />
      {!mom && <path d={`M${head.x + 3},${head.y - 3.5} l4,-0.6`} stroke={DAD_HAIR} strokeWidth={1.4} />}
      {shades && <rect x={head.x + 2} y={head.y - 3} width={7} height={4.2} rx={1.3} fill="#15171a" />}
      {mask && (
        <path d={`M${head.x + 2},${head.y + 1} L${head.x + 11},${head.y + 1.5} Q${head.x + 11.5},${head.y + 7} ${head.x + 5},${head.y + 8.5} Q${head.x + 2},${head.y + 7} ${head.x + 2},${head.y + 1} Z`} fill="#eef1f3" />
      )}

      {/* what's on their heads: Dad's flat cap always, a hood in the rain, a toque in the cold, a sun hat in strong sun */}
      {!mom && !wet && (
        <g>
          <path d={`M${head.x - 11},${head.y - 4} Q${head.x - 10},${head.y - 14} ${head.x + 1},${head.y - 13} Q${head.x + 10},${head.y - 12} ${head.x + 11},${head.y - 5} Z`} fill={cold ? '#5a4a3a' : '#7a6a52'} />
          <path d={`M${head.x + 6},${head.y - 6} L${head.x + 16},${head.y - 4} L${head.x + 10},${head.y - 3} Z`} fill={cold ? '#4a3a2c' : '#6a5a44'} />
        </g>
      )}
      {wet && (
        <path
          d={`M${head.x - 12},${head.y + 11} Q${head.x - 15},${head.y - 13} ${head.x},${head.y - 14} Q${head.x + 12},${head.y - 14} ${head.x + 11},${head.y - 3} L${head.x + 7},${head.y - 6} Q${head.x - 2},${head.y - 8} ${head.x - 4},${head.y + 4} L${head.x - 5},${head.y + 13} Z`}
          fill={L.coat}
        />
      )}
      {mom && cold && (
        <g>
          <path d={`M${head.x - 11},${head.y - 3} Q${head.x - 9},${head.y - 17} ${head.x + 1},${head.y - 16} Q${head.x + 11},${head.y - 15} ${head.x + 10},${head.y - 3} Z`} fill="#d8cdb8" />
          <rect x={head.x - 11} y={head.y - 5} width={21} height={4} rx={1.5} fill="#bcae94" />
        </g>
      )}
      {mom && hat && !cold && !wet && (
        <g>
          <ellipse cx={head.x} cy={head.y - 7} rx={16} ry={3} fill="#d9b86a" />
          <path d={`M${head.x - 8},${head.y - 7} Q${head.x - 8},${head.y - 16} ${head.x + 1},${head.y - 16} Q${head.x + 9},${head.y - 16} ${head.x + 8},${head.y - 7} Z`} fill="#e4c67a" />
        </g>
      )}
      {cold && (
        // a scarf
        <g>
          <rect x={25} y={41 + f.bob} width={14} height={6} rx={2} fill={mom ? '#c8a24a' : '#7a2a2a'} />
          <rect x={26} y={45 + f.bob} width={5} height={13} rx={2} fill={mom ? '#c8a24a' : '#7a2a2a'} />
        </g>
      )}

      {/* the near leg and arm, in front, and Mom's handbag on that arm */}
      {leg(f.leg, false)}
      {arm(-f.leg * 0.7, false)}
      {mom && (
        <g transform={`rotate(${f.leg * 0.7} ${shoulder.x} ${shoulder.y})`}>
          <path d={`M${shoulder.x - 3},${shoulder.y + 20} Q${shoulder.x + 3},${shoulder.y + 12} ${shoulder.x + 9},${shoulder.y + 20}`} stroke="#3a2418" strokeWidth={1.6} fill="none" />
          <rect x={shoulder.x - 4} y={shoulder.y + 20} width={14} height={11} rx={2} fill="#5a3422" />
          <rect x={shoulder.x - 4} y={shoulder.y + 23} width={14} height={1.5} fill="#3a2418" />
        </g>
      )}
    </svg>
  );
}
