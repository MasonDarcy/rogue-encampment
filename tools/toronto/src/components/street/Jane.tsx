import type { Outfit } from '../../lib/weatherDay';

/*
 * Jane, walking along Eglinton Avenue in profile, facing right: short, with a black bob
 * and bangs and a little backpack, dressed for the weather where she is (with a sun hat
 * when the UV is high, and a mask when the air is bad). Drawn as four frames of a walk,
 * each crunched into a tiny bitmap like the street behind her. Her little red hedgehog
 * trots along behind her, drawn the same way.
 */

export const JANE_W = 60;
export const JANE_H = 120;
/** How tall she stands in the street, in scene units: a head shorter than a shop door. */
export const JANE_SCENE_H = 112;

const SKIN = '#eac2a0';
const HAIR = '#1b1714';

interface Look {
  coat: string;
  /** How far down the coat or top comes. */
  hem: number;
  sleeve: string;
  legs: string;
  shoes: string;
  /** Tall boots, from this far up the leg. */
  boots?: number;
  skirt?: string;
  hands: string;
  /** Her backpack: the everyday one, or the bigger hiking pack. */
  pack: string;
  big?: boolean;
}

const LOOKS: Record<Outfit, Look> = {
  // a grey raincoat, hood up, over dark trousers and rubber boots
  rain: { coat: '#8a9098', hem: 92, sleeve: '#8a9098', legs: '#2a3040', shoes: '#2e3238', boots: 20, hands: SKIN, pack: '#3f6b5a' },
  winter: { coat: '#2c3e66', hem: 96, sleeve: '#2c3e66', legs: '#26262c', shoes: '#5a3a26', boots: 18, hands: '#3a3a40', pack: '#3f6b5a' },
  // business casual: a navy blazer over a white blouse, grey trousers, loafers
  office: { coat: '#3a4256', hem: 76, sleeve: '#3a4256', legs: '#5a5e68', shoes: '#2a1e18', hands: SKIN, pack: '#3f6b5a' },
  // in the warm: a short-sleeved blouse and tailored trousers
  summer: { coat: '#f1ece2', hem: 74, sleeve: SKIN, legs: '#4a5262', shoes: '#2a1e18', hands: SKIN, pack: '#3f6b5a' },
  // hiking: a teal shell, khaki trail trousers, proper boots and a bigger pack
  hike: { coat: '#2f7d74', hem: 78, sleeve: '#2f7d74', legs: '#7a7458', shoes: '#6a4a2a', boots: 12, hands: SKIN, pack: '#d0642a', big: true },
};

/** The four frames of a step: the front leg's swing in degrees, and how much she rises. */
const FRAMES = [
  { leg: 24, bob: 0 },
  { leg: 2, bob: -1.6 },
  { leg: -24, bob: 0 },
  { leg: -2, bob: -1.6 },
];

export function JaneArt({ outfit, frame, shades, hat, mask }: { outfit: Outfit; frame: number; shades: boolean; hat: boolean; mask: boolean }) {
  const L = LOOKS[outfit];
  const f = FRAMES[frame % 4];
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
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${JANE_W} ${JANE_H}`}>
      {/* the far leg and arm, behind */}
      {leg(-f.leg, true)}
      {arm(f.leg * 0.8, true)}

      {/* body: coat, or top and skirt */}
      <path d={`M${22},${top + 4} Q${23},${top - 2} ${30},${top - 2} Q${38},${top - 2} ${39},${top + 4} L${41},${L.hem + f.bob} L${20},${L.hem + f.bob} Z`} fill={L.coat} />
      {L.skirt && <path d={`M${21},${68 + f.bob} L${40},${68 + f.bob} L${43},${86 + f.bob} L${18},${86 + f.bob} Z`} fill={L.skirt} />}
      {outfit === 'office' && (
        <g>
          <path d={`M${33},${top - 1} L${38},${top + 1} L${35},${top + 14} Z`} fill="#f4f1ea" />
          <path d={`M${34},${top} L${36},${top + 16}`} stroke="#2a3040" strokeWidth={1.2} />
          <rect x={20} y={L.hem - 1 + f.bob} width={21} height={1.5} fill="#2a3040" />
        </g>
      )}
      {outfit === 'summer' && <rect x={20} y={L.hem - 2 + f.bob} width={21} height={2} fill="#3a4052" />}
      {outfit === 'hike' && (
        <g>
          <rect x={35} y={top + 2} width={1.2} height={L.hem - top - 4} fill="#1f5a52" />
          <rect x={20} y={L.hem - 2 + f.bob} width={21} height={2.5} fill="#5a5a40" />
        </g>
      )}
      {outfit === 'winter' &&
        [58, 68, 78, 88].map((y) => <rect key={y} x={21} y={y + f.bob} width={20} height={1.5} fill="#1e2b4a" />)}
      {outfit === 'rain' && <rect x={34} y={top + 4} width={1.5} height={L.hem - top - 6} fill="#6a7078" />}

      {/* the little backpack, on her back */}
      {L.big ? (
        <g>
          <rect x={8} y={top - 4} width={15} height={34} rx={5} fill={L.pack} />
          <rect x={9} y={top + 12} width={13} height={2} fill="#8a3a14" />
          <rect x={7} y={top - 6} width={12} height={5} rx={2} fill="#3a3a30" />
        </g>
      ) : (
        <g>
          <rect x={12} y={top + 3} width={11} height={24} rx={4} fill={L.pack} />
          <rect x={13} y={top + 14} width={9} height={2} fill="#2c4d40" />
        </g>
      )}
      <path d={`M${21},${top + 2} Q${27},${top + 1} ${31},${top + 6}`} stroke="#2c4d40" strokeWidth={2} fill="none" />

      {/* head, hair, face */}
      <rect x={29} y={39 + f.bob} width={6} height={7} fill={SKIN} />
      <circle cx={head.x} cy={head.y} r={10} fill={SKIN} />
      <path d={`M${head.x + 9.4},${head.y - 1} q2.4,1.6 0.4,3.4`} fill={SKIN} />
      {/* a black bob with bangs, cut at the jaw */}
      <path
        d={`M${head.x - 11},${head.y + 9} Q${head.x - 13},${head.y - 9} ${head.x - 2},${head.y - 12} Q${head.x + 9},${head.y - 13} ${head.x + 10},${head.y - 4} L${head.x + 3},${head.y - 4} Q${head.x - 2},${head.y - 2} ${head.x - 3},${head.y + 4} L${head.x - 4},${head.y + 10} Z`}
        fill={HAIR}
      />
      <circle cx={head.x + 4.5} cy={head.y - 0.5} r={1.3} fill="#2a1e18" />
      <path d={`M${head.x + 6},${head.y + 5} q1.6,0.6 3,0`} stroke="#b0786a" strokeWidth={1} fill="none" />
      {/* her glasses, always; in bright sun the lenses are tinted */}
      <rect x={head.x + 2} y={head.y - 3} width={7} height={4.6} rx={1.4} fill={shades ? '#15171a' : 'none'} stroke="#2a2420" strokeWidth={1.1} />
      <path d={`M${head.x + 2},${head.y - 1.5} L${head.x - 4},${head.y - 1}`} stroke="#2a2420" strokeWidth={1} />
      {/* a mask on a bad-air day: over nose and mouth, its loop round the ear */}
      {mask && (
        <g>
          <path d={`M${head.x + 2},${head.y + 1} L${head.x + 11},${head.y + 1.5} Q${head.x + 11.5},${head.y + 7} ${head.x + 5},${head.y + 8.5} Q${head.x + 2},${head.y + 7} ${head.x + 2},${head.y + 1} Z`} fill="#eef1f3" />
          <path d={`M${head.x + 2},${head.y + 2} Q${head.x - 3},${head.y + 1} ${head.x - 3},${head.y + 4}`} stroke="#d0d6da" strokeWidth={1} fill="none" />
        </g>
      )}
      {/* a wide straw sun hat when the UV is high (not over a hood or toque) */}
      {hat && outfit !== 'rain' && outfit !== 'winter' && (
        <g>
          <ellipse cx={head.x} cy={head.y - 7} rx={17} ry={3.2} fill="#d9b86a" />
          <path d={`M${head.x - 8},${head.y - 7} Q${head.x - 8},${head.y - 17} ${head.x + 1},${head.y - 17} Q${head.x + 9},${head.y - 17} ${head.x + 8},${head.y - 7} Z`} fill="#e4c67a" />
          <rect x={head.x - 8} y={head.y - 10} width={16} height={3} fill="#8a5a3a" />
        </g>
      )}

      {/* hood up in the rain; toque and scarf in the cold */}
      {outfit === 'rain' && (
        <path
          d={`M${head.x - 12},${head.y + 11} Q${head.x - 15},${head.y - 13} ${head.x},${head.y - 14} Q${head.x + 12},${head.y - 14} ${head.x + 11},${head.y - 3} L${head.x + 7},${head.y - 6} Q${head.x - 2},${head.y - 8} ${head.x - 4},${head.y + 4} L${head.x - 5},${head.y + 13} Z`}
          fill={L.coat}
        />
      )}
      {outfit === 'winter' && (
        <g>
          <path d={`M${head.x - 11},${head.y - 3} Q${head.x - 9},${head.y - 17} ${head.x + 1},${head.y - 16} Q${head.x + 11},${head.y - 15} ${head.x + 10},${head.y - 3} Z`} fill="#e8dfcc" />
          <rect x={head.x - 11} y={head.y - 5} width={21} height={4} rx={1.5} fill="#cbbf9f" />
          <circle cx={head.x - 1} cy={head.y - 18} r={4} fill="#e8dfcc" />
          <rect x={25} y={41 + f.bob} width={14} height={6} rx={2} fill="#b8352f" />
          <rect x={25} y={45 + f.bob} width={5} height={14} rx={2} fill="#b8352f" />
        </g>
      )}

      {/* the near leg and arm, in front */}
      {leg(f.leg, false)}
      {arm(-f.leg * 0.8, false)}
    </svg>
  );
}

export const HOG_W = 40;
export const HOG_H = 24;
/** How long the hedgehog is in the street, in scene units. */
export const HOG_SCENE_W = 40;

/**
 * Jane's little hedgehog, rust red, trotting after her: a round body of spines, a pale
 * face with a pointed snout and a black nose, a beady eye, and quick little feet. Two
 * frames of a trot.
 */
export function HedgehogArt({ frame }: { frame: number }) {
  const up = frame % 2 ? -1 : 0;
  const spines = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.95 + (i / 10) * 0.9);
    const x0 = 18 + Math.cos(a) * 11;
    const y0 = 15 + up + Math.sin(a) * 9;
    const x1 = 18 + Math.cos(a - 0.25) * 16;
    const y1 = 15 + up + Math.sin(a - 0.25) * 13;
    return <path key={i} d={`M${x0 - 2},${y0} L${x1},${y1} L${x0 + 2},${y0 + 1} Z`} fill={i % 2 ? '#8e2f20' : '#a83a26'} />;
  });
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${HOG_W} ${HOG_H}`}>
      {/* feet, scurrying */}
      {[8, 13, 21, 26].map((x, i) => (
        <rect key={x} x={x + ((i + frame) % 2 ? 1.5 : -1.5)} y={19 + up} width={3} height={4 - up} rx={1} fill="#5a2a20" />
      ))}
      {/* the spiny back */}
      <ellipse cx={18} cy={15 + up} rx={13} ry={9} fill="#b5442c" />
      {spines}
      {/* the pale face and pointed snout */}
      <path d={`M${26},${10 + up} Q${33},${11 + up} ${37},${16 + up} Q${33},${20 + up} ${26},${20 + up} Z`} fill="#e8c9a8" />
      <circle cx={37.2} cy={16 + up} r={1.6} fill="#1b1714" />
      <circle cx={30} cy={13.5 + up} r={1.2} fill="#1b1714" />
      <ellipse cx={27} cy={10 + up} rx={2} ry={1.6} fill="#c88a6a" />
    </svg>
  );
}
