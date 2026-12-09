import type { ReactElement } from 'react';
import type { Palette } from '../data/types';

/**
 * Cloisonné-style produce art. Every icon lives in a box of roughly ±14 units
 * and is outlined in thin gold "wire" so it reads as an enamel pin.
 */
export type Art =
  | 'apple' | 'peach' | 'plum' | 'tomato' | 'orange' | 'persimmon' | 'onion' | 'pomegranate'
  | 'lychee' | 'lemon' | 'pear' | 'asianpear' | 'fig' | 'strawberry' | 'cherry' | 'berries'
  | 'blueberries' | 'raspberry' | 'grapes' | 'corn' | 'zucchini' | 'cucumber' | 'carrot'
  | 'asparagus' | 'rhubarb' | 'leek' | 'ramp' | 'fiddlehead' | 'pod' | 'lettuce' | 'kale'
  | 'radicchio' | 'cabbage' | 'broccoli' | 'cauliflower' | 'pumpkin' | 'butternut' | 'garlic'
  | 'beet' | 'potato' | 'sweetpotato' | 'chestnut' | 'artichoke' | 'kiwi' | 'citrushalf'
  | 'mango' | 'pomelo' | 'fennel' | 'drop' | 'pepper' | 'mushroom' | 'vinetomato' | 'sprouts'
  | 'eggplant' | 'watermelon' | 'melon' | 'husk' | 'morel' | 'durian' | 'mangosteen' | 'rambutan'
  | 'pricklypear' | 'koreanmelon' | 'dates';

export const WIRE = '#a8843c';
const w = { stroke: WIRE, strokeWidth: 0.9, strokeLinejoin: 'round' as const };
const STEM = '#6b4423';
const GREEN = '#3f8a3a';

const Stem = ({ d = 'M0,-8 Q0.5,-11 2.5,-13.5' }: { d?: string }) => (
  <path d={d} stroke={STEM} strokeWidth={1.6} fill="none" strokeLinecap="round" />
);
const Leaf = ({ c, d = 'M2,-11 Q7,-16 12,-12 Q7,-7.5 2,-11Z' }: { c?: string; d?: string }) => (
  <path d={d} fill={c ?? GREEN} {...w} />
);
const Shine = ({ cx = -4, cy = -4, rx = 2.6, ry = 1.6, rot = -35 }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={0.55} transform={`rotate(${rot} ${cx} ${cy})`} />
);

function draw(art: Art, c: Palette): ReactElement {
  const main = c.main;
  const acc = c.accent ?? main;
  const leaf = c.leaf ?? GREEN;
  const dark = c.dark ?? '#00000055';

  switch (art) {
    case 'apple':
      return (
        <>
          <path d="M0,-6 C5,-11 12,-7 11,1 C10,9 5,12 0,10 C-5,12 -11,9 -11,1 C-12,-7 -5,-11 0,-6Z" fill={main} {...w} />
          <path d="M6,-3 C8,1 7,5 4,8" fill="none" stroke={acc} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
          <Stem d="M0,-6 Q0.5,-10 2.5,-13" />
          <Leaf c={leaf} d="M2,-10 Q7,-15 11,-11 Q7,-7 2,-10Z" />
          <Shine cx={-5} cy={-3} />
        </>
      );
    case 'peach':
      return (
        <>
          <circle cy={1} r={11} fill={main} {...w} />
          <ellipse cx={4} cy={2} rx={6.5} ry={8} fill={acc} opacity={0.6} />
          <path d="M0,-9 Q-5,1 -1,12" fill="none" stroke={dark} strokeWidth={1} opacity={0.5} />
          <Stem d="M0,-9 L0.5,-12" />
          <Leaf c={leaf} d="M0.5,-11 Q6,-16 10,-12 Q5,-8 0.5,-11Z" />
          <Shine cx={-5} cy={-3} />
        </>
      );
    case 'plum':
      return (
        <>
          <ellipse cy={1} rx={10} ry={11.5} fill={main} {...w} />
          <path d="M1,-9 Q-4,1 0,12" fill="none" stroke="#00000044" strokeWidth={1} />
          <ellipse cx={4} cy={-2} rx={3.5} ry={6} fill={acc} opacity={0.45} />
          <Stem d="M1,-10 Q1,-13 3,-14" />
          <Leaf c={leaf} d="M2,-12 Q7,-16 11,-12 Q6,-9 2,-12Z" />
        </>
      );
    case 'tomato':
      return (
        <>
          <ellipse cy={1.5} rx={12.5} ry={10.5} fill={main} {...w} />
          <ellipse cx={5} cy={4} rx={4} ry={5} fill={acc} opacity={0.5} />
          <path d="M0,-9 L2,-12 L2.5,-8.5 L6.5,-9 L3,-6.5 L4.5,-4 L0,-6 L-4.5,-4 L-3,-6.5 L-6.5,-9 L-2.5,-8.5 L-2,-12Z" fill={leaf} {...w} />
          <Shine cx={-6} cy={-2} />
        </>
      );
    case 'orange':
      return (
        <>
          <circle cy={1.5} r={11} fill={main} {...w} />
          {[[-4, 3], [3, 6], [5, -2], [-1, -3], [-5, 8], [7, 4]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={0.7} fill={acc} />
          ))}
          <Stem d="M0,-9 L0.5,-11" />
          <Leaf c={leaf} d="M0.5,-10 Q6,-16 11,-12 Q6,-7.5 0.5,-10Z" />
          <Shine cx={-5} cy={-2} />
        </>
      );
    case 'persimmon':
      return (
        <>
          <ellipse cy={2} rx={12.5} ry={10} fill={main} {...w} />
          <ellipse cx={4} cy={4} rx={5} ry={5} fill={acc} opacity={0.5} />
          <path d="M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z" fill={leaf} {...w} />
          <Stem d="M0,-7 L0,-10" />
          <Shine cx={-6} cy={1} />
        </>
      );
    case 'onion':
      return (
        <>
          <path d="M0,-13 C2,-8 12,-4 11,3 C10,10 5,12 0,12 C-5,12 -10,10 -11,3 C-12,-4 -2,-8 0,-13Z" fill={main} {...w} />
          <path d="M-4,-6 Q-8,3 -4,11 M4,-6 Q8,3 4,11 M0,-9 L0,12" fill="none" stroke={acc} strokeWidth={0.8} opacity={0.6} />
          <path d="M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2" stroke={acc} strokeWidth={0.8} />
          <Shine cx={-5} cy={0} />
        </>
      );
    case 'pomegranate':
      return (
        <>
          <circle cy={2} r={11} fill={main} {...w} />
          <path d="M-4,-7 L-3.5,-13 L-1.5,-10 L0,-14 L1.5,-10 L3.5,-13 L4,-7Z" fill={main} {...w} />
          <ellipse cx={4} cy={4} rx={5} ry={5.5} fill={acc} opacity={0.45} />
          <Shine cx={-5} cy={-1} />
        </>
      );
    case 'lychee':
      return (
        <>
          <circle cy={1} r={10.5} fill={main} {...w} />
          {[-6, -2, 2, 6].flatMap((x) => [-5, -1, 3, 7].map((y) => (
            Math.hypot(x, y - 1) < 9.5 ? <circle key={`${x}${y}`} cx={x + (y % 2 ? 1 : 0)} cy={y} r={1.1} fill={acc} opacity={0.55} /> : null
          )))}
          <Stem d="M0,-9 Q-1,-12 -3,-14" />
          <Leaf c={leaf} d="M-2,-12 Q-8,-16 -12,-11 Q-7,-9 -2,-12Z" />
        </>
      );
    case 'lemon':
      return (
        <>
          <path d="M-13,0 C-13,-2 -11,-2 -10,-3 C-8,-9 8,-9 10,-3 C11,-2 13,-2 13,0 C13,2 11,2 10,3 C8,9 -8,9 -10,3 C-11,2 -13,2 -13,0Z" fill={main} {...w} />
          <ellipse cx={3} cy={3} rx={6} ry={3} fill={acc} opacity={0.6} />
          <Leaf c={leaf} d="M-2,-6 Q2,-14 9,-12 Q5,-6 -2,-6Z" />
          <Shine cx={-4} cy={-3} rx={3.5} ry={1.4} rot={-10} />
        </>
      );
    case 'pear':
      return (
        <>
          <path d="M0,-11 C3,-11 4,-6 5,-3 C10,1 10,12 0,12 C-10,12 -10,1 -5,-3 C-4,-6 -3,-11 0,-11Z" fill={main} {...w} />
          <ellipse cx={4} cy={5} rx={4} ry={5} fill={acc} opacity={0.45} />
          <Stem d="M0,-11 Q0,-13 2,-14.5" />
          <Leaf c={leaf} d="M1,-13 Q6,-17 10,-13 Q5,-10 1,-13Z" />
          <Shine cx={-4} cy={2} />
        </>
      );
    case 'asianpear':
      return (
        <>
          <circle cy={1.5} r={11.5} fill={main} {...w} />
          {[[-5, 0], [2, -4], [5, 3], [-2, 6], [-6, -5], [7, -2], [0, 2], [3, 8], [-8, 5]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={0.6} fill={acc} />
          ))}
          <Stem d="M0,-10 L0.5,-13" />
          <Shine cx={-5} cy={-3} />
        </>
      );
    case 'fig':
      return (
        <>
          <path d="M0,-12 C2,-8 11,-3 10,5 C9,11 4,13 0,13 C-4,13 -9,11 -10,5 C-11,-3 -2,-8 0,-12Z" fill={main} {...w} />
          <path d="M3,-5 C8,0 8,7 4,11" fill="none" stroke={acc} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
          <path d="M0,-12 L0,-14.5" stroke={leaf} strokeWidth={2} strokeLinecap="round" />
          <Shine cx={-5} cy={3} />
        </>
      );
    case 'strawberry':
      return (
        <>
          <path d="M0,13 C-6,10 -12,2 -11,-3 C-10,-8 -4,-8 0,-7 C4,-8 10,-8 11,-3 C12,2 6,10 0,13Z" fill={main} {...w} />
          {[[-6, -2], [-2, -3], [3, -3], [7, -2], [-7, 3], [-3, 2], [1, 2], [5, 3], [-4, 7], [0, 7], [3, 8], [0, 11]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={0.6} ry={0.9} fill={acc} />
          ))}
          <path d="M0,-7 L-3,-11 L-1,-8.5 L0,-13 L1,-8.5 L3,-11 L1.5,-7.5 L6,-8 L2,-6 Z M0,-7 L-6,-8 L-2,-6Z" fill={leaf} {...w} />
        </>
      );
    case 'cherry':
      return (
        <>
          <path d="M-5,0 Q-3,-8 2,-13 M6,-1 Q5,-8 2,-13" fill="none" stroke={STEM} strokeWidth={1.3} strokeLinecap="round" />
          <Leaf c={leaf} d="M2,-13 Q8,-16 12,-11 Q7,-9 2,-13Z" />
          <circle cx={-5} cy={5} r={6.5} fill={main} {...w} />
          <circle cx={6} cy={4.5} r={6.2} fill={main} {...w} />
          <circle cx={-7} cy={3} r={1.6} fill={acc} opacity={0.8} />
          <circle cx={4} cy={2.5} r={1.5} fill={acc} opacity={0.8} />
        </>
      );
    case 'berries':
    case 'sprouts':
    case 'blueberries': {
      const pts: [number, number, number][] = [[-6, 5, 6], [6, 5, 6], [0, -4, 6.2], [-1, 9, 4.5]];
      return (
        <>
          {art === 'sprouts' && <Leaf c={GREEN} d="M-12,-4 Q-10,-13 0,-12 Q-8,-7 -12,-4Z" />}
          {pts.map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={main} {...w} />
              {art === 'blueberries' && (
                <path d={`M${x - 1.5},${y - r + 2.3} l1.5,1.2 l1.5,-1.2`} stroke={c.dark ?? '#222'} strokeWidth={0.9} fill="none" />
              )}
              {art === 'sprouts' && <path d={`M${x - r * 0.6},${y} Q${x},${y - r * 0.6} ${x + r * 0.6},${y}`} stroke={acc} fill="none" strokeWidth={0.8} />}
              <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill={art === 'blueberries' ? acc : '#fff'} opacity={0.55} />
            </g>
          ))}
        </>
      );
    }
    case 'raspberry': {
      const rows: [number, number[]][] = [[-5, [-6, -2, 2, 6]], [0, [-7, -3.5, 0, 3.5, 7]], [5, [-5, -1.7, 1.7, 5]], [9.5, [-2.5, 2.5]]];
      return (
        <>
          {rows.flatMap(([y, xs]) => xs.map((x) => (
            <g key={`${x},${y}`}>
              <circle cx={x} cy={y} r={2.9} fill={main} {...w} strokeWidth={0.6} />
              <circle cx={x - 0.8} cy={y - 0.8} r={0.8} fill={acc} />
            </g>
          )))}
          <path d="M0,-8 L-5,-11 L-1.5,-10 L0,-14 L1.5,-10 L5,-11Z" fill={leaf} {...w} />
        </>
      );
    }
    case 'grapes': {
      const g: [number, number][] = [[-6, -4], [0, -4], [6, -4], [-3, 2], [3, 2], [0, 8]];
      return (
        <>
          <Stem d="M0,-8 Q1,-12 4,-14" />
          <Leaf c={leaf} d="M1,-9 Q-6,-17 -12,-10 Q-6,-6 1,-9Z" />
          {g.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={3.6} fill={main} {...w} />
              <circle cx={x - 1.1} cy={y - 1.1} r={0.9} fill={acc} />
            </g>
          ))}
        </>
      );
    }
    case 'corn':
      return (
        <g transform="rotate(-30)">
          <ellipse rx={5.5} ry={12.5} fill={main} {...w} />
          {[-8, -4, 0, 4, 8].map((y) => (
            <path key={y} d={`M-5,${y} Q0,${y + 1.2} 5,${y}`} stroke={acc} strokeWidth={0.7} fill="none" />
          ))}
          <path d="M0,-12 L0,12" stroke={acc} strokeWidth={0.6} />
          <path d="M-1,13 C-10,6 -10,-4 -6,-11 C-6,-2 -4,6 1,12Z" fill={leaf} {...w} />
          <path d="M1,13 C10,6 10,-2 7,-8 C6,0 4,6 -1,12Z" fill={leaf} {...w} />
        </g>
      );
    case 'zucchini':
    case 'cucumber':
      return (
        <g transform="rotate(-40)">
          <rect x={-5} y={-12} width={10} height={25} rx={5} fill={main} {...w} />
          {art === 'zucchini' ? (
            <path d="M-2,-10 L-2,11 M2,-10 L2,11" stroke={acc} strokeWidth={0.9} opacity={0.7} />
          ) : (
            [[-2, -6], [2, -2], [-2, 3], [2, 7]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.8} fill={acc} />)
          )}
          <rect x={-2} y={-15} width={4} height={4} rx={1} fill="#6a8a3a" {...w} />
          <ellipse cx={-2.5} cy={-2} rx={1} ry={6} fill="#fff" opacity={0.35} />
        </g>
      );
    case 'carrot':
      return (
        <g transform="rotate(-25)">
          <path d="M0,-6 Q-4,-12 -6,-15 M0,-6 Q0,-12 1,-16 M0,-6 Q4,-11 7,-13" stroke={leaf} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <path d="M-5,-6 Q0,-8 5,-6 Q3,4 0,14 Q-3,4 -5,-6Z" fill={main} {...w} />
          <path d="M-3,-1 l2.5,0.5 M1,3 l2,0.3 M-2,7 l2,0.3" stroke={acc} strokeWidth={0.8} strokeLinecap="round" />
        </g>
      );
    case 'asparagus':
      return (
        <>
          {[-5, 0, 5].map((x, i) => (
            <g key={x} transform={`rotate(${(i - 1) * 8} ${x} 12)`}>
              <path d={`M${x - 2},13 L${x - 2},-7 Q${x},-14 ${x + 2},-7 L${x + 2},13Z`} fill={main} {...w} />
              <path d={`M${x - 2},-6 Q${x},-14 ${x + 2},-6 Q${x},-8 ${x - 2},-6Z`} fill={acc} />
              <path d={`M${x - 2},0 l2,-1.5 M${x + 2},5 l-2,-1.5`} stroke={acc} strokeWidth={0.8} />
            </g>
          ))}
          <rect x={-8} y={6} width={16} height={3} fill="#c43a3a" {...w} />
        </>
      );
    case 'rhubarb':
      return (
        <>
          <path d="M-9,-6 C-15,-13 -3,-18 1,-12 C7,-17 16,-8 7,-5 C10,0 -12,0 -9,-6Z" fill={leaf} {...w} />
          {[-4, 0, 4].map((x, i) => (
            <path key={x} d={`M${x - 1.8},-3 L${x - 1.5 + i},14 L${x + 1.5 + i},14 L${x + 1.8},-3Z`} fill={main} {...w} />
          ))}
          <path d="M-4,-1 L-4,4 M0,-1 L0.5,4" stroke={acc} strokeWidth={1.2} opacity={0.8} />
        </>
      );
    case 'leek':
      return (
        <g transform="rotate(-20)">
          <path d="M-3,-2 C-8,-10 -9,-13 -10,-15 L-6,-15 L-1,-6 L1,-14 L4,-15 L3,-4 C6,-9 9,-13 11,-14 L9,-9 L3,-2Z" fill={leaf} {...w} />
          <rect x={-3.5} y={-4} width={7} height={17} rx={2} fill={main} {...w} />
          <rect x={-3.5} y={-4} width={7} height={5} fill={acc} opacity={0.7} />
          <path d="M-2,13 l-1,2 M0,13 l0,2.5 M2,13 l1,2" stroke="#a89878" strokeWidth={0.8} />
        </g>
      );
    case 'ramp':
      return (
        <>
          <path d="M-2,4 C-12,-2 -12,-12 -7,-15 C-4,-9 -3,-3 -2,4Z" fill={leaf} {...w} />
          <path d="M2,4 C12,-2 12,-11 8,-15 C5,-9 3,-3 2,4Z" fill={leaf} {...w} />
          <path d="M-1.5,3 L-1.5,9 M1.5,3 L1.5,9" stroke={acc} strokeWidth={2.4} />
          <ellipse cy={11} rx={3.5} ry={3} fill={main} {...w} />
        </>
      );
    case 'fiddlehead':
      return (
        <>
          <path d="M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5" fill="none" stroke={WIRE} strokeWidth={4.4} strokeLinecap="round" />
          <path d="M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5" fill="none" stroke={main} strokeWidth={3} strokeLinecap="round" />
          <path d="M-7,-8 l-2,-1.5 M-4,4 l-2,1" stroke={acc} strokeWidth={1.2} strokeLinecap="round" />
        </>
      );
    case 'pod':
      return (
        <g transform="rotate(-30)">
          <path d="M-13,2 C-6,-7 6,-7 13,-2 C6,5 -6,7 -13,2Z" fill={main} {...w} />
          {[-7, -2.5, 2, 6.5].map((x) => <circle key={x} cx={x} cy={0} r={2.4} fill={acc} {...w} strokeWidth={0.5} />)}
          <path d="M13,-2 q2,-2 1,-4" stroke={main} strokeWidth={1.4} fill="none" />
        </g>
      );
    case 'lettuce':
      return (
        <>
          <path d="M0,12 C-10,12 -14,4 -12,-2 C-14,-8 -8,-12 -4,-10 C-2,-14 4,-14 5,-10 C10,-12 14,-6 12,-1 C14,5 9,12 0,12Z" fill={main} {...w} />
          <path d="M0,10 C-6,10 -8,4 -7,0 C-8,-5 -3,-7 0,-5 C3,-7 8,-5 7,0 C8,4 6,10 0,10Z" fill={acc} {...w} />
          <path d="M0,10 L0,-4 M0,4 L-4,0 M0,6 L4,2" stroke={leaf} strokeWidth={0.8} fill="none" />
        </>
      );
    case 'kale':
      return (
        <>
          <path d="M0,14 C-1,6 -2,0 -1,-6 C-6,-6 -10,-10 -8,-13 C-5,-12 -4,-14 -1,-14 C1,-15 3,-13 5,-13 C8,-14 10,-11 8,-9 C11,-7 10,-3 6,-3 C9,0 7,4 2,3 C2,7 1,10 0,14Z" fill={main} {...w} />
          <path d="M-8,-1 C-12,-1 -13,4 -9,5 C-11,9 -5,10 -2,6Z" fill={main} {...w} />
          <path d="M0,14 Q0,0 2,-12 M1,-3 L6,-7 M0,3 L-6,2" stroke={acc} strokeWidth={1} fill="none" />
        </>
      );
    case 'radicchio':
      return (
        <>
          <circle cy={1} r={11.5} fill={main} {...w} />
          <path d="M-7,8 Q-2,0 -6,-8 M0,11 Q2,1 0,-10 M7,8 Q3,0 7,-7" stroke={acc} strokeWidth={1.4} fill="none" />
          <path d="M-11,1 Q-6,-2 -3,4" stroke={acc} strokeWidth={0.8} fill="none" />
          <Shine cx={-5} cy={-5} />
        </>
      );
    case 'cabbage':
      return (
        <>
          <circle cy={1} r={11.5} fill={main} {...w} />
          <path d="M-11,2 C-9,-8 -2,-10 2,-10 C-4,-6 -6,2 -4,11" fill="none" stroke={acc} strokeWidth={1} />
          <path d="M11,1 C9,-7 4,-10 0,-10 C5,-6 7,2 5,11" fill="none" stroke={acc} strokeWidth={1} />
          <path d="M0,-10 L0,11 M0,-2 L-3,-5 M0,3 L3,0" stroke={acc} strokeWidth={0.8} opacity={0.8} />
        </>
      );
    case 'broccoli':
      return (
        <>
          <path d="M-3,2 L-4,14 L4,14 L3,2Z" fill={acc} {...w} />
          {[[-7, -2, 5], [0, -6, 6], [7, -2, 5], [-3, -10, 4], [4, -10, 4], [0, 1, 4.5]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={main} {...w} />
          ))}
          {[[-7, -3], [0, -7], [7, -3], [3, -10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1} fill={acc} />)}
        </>
      );
    case 'cauliflower':
      return (
        <>
          <path d="M-13,6 C-12,-2 -8,2 -6,6 Z M13,6 C12,-2 8,2 6,6Z" fill={acc} {...w} />
          <path d="M-12,6 C-6,14 6,14 12,6 L0,9Z" fill={acc} {...w} />
          {[[-6, 0, 5], [0, -4, 6], [6, 0, 5], [-2, 4, 4], [3, 4, 4], [0, -9, 3.5]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={main} {...w} />
          ))}
        </>
      );
    case 'pumpkin':
      return (
        <>
          <ellipse cx={-5.5} cy={2} rx={7} ry={10} fill={main} {...w} />
          <ellipse cx={5.5} cy={2} rx={7} ry={10} fill={main} {...w} />
          <ellipse cx={0} cy={2} rx={5.5} ry={10.5} fill={main} {...w} />
          <path d="M0,-8 Q0,-12 3,-14" stroke={STEM} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d="M3,-10 q5,-3 7,1" stroke={leaf} strokeWidth={1} fill="none" />
          <ellipse cx={-1.5} cy={-2} rx={1.2} ry={5} fill="#fff" opacity={0.3} />
        </>
      );
    case 'butternut':
      return (
        <g transform="rotate(-20)">
          <path d="M-3.5,-11 Q0,-13 3.5,-11 L4,-3 C10,0 10,13 0,13 C-10,13 -10,0 -4,-3Z" fill={main} {...w} />
          <path d="M-5,3 Q0,1 5,3" stroke={acc} strokeWidth={0.8} fill="none" />
          <path d="M0,-12 L0,-15" stroke={STEM} strokeWidth={2.2} strokeLinecap="round" />
          <ellipse cx={-3} cy={4} rx={1.4} ry={4} fill="#fff" opacity={0.35} />
        </g>
      );
    case 'garlic':
      return (
        <>
          <path d="M0,-13 C1,-8 11,-4 10,4 C9,10 5,12 0,12 C-5,12 -9,10 -10,4 C-11,-4 -1,-8 0,-13Z" fill={main} {...w} />
          <path d="M0,-8 Q-6,2 -2,12 M0,-8 Q6,2 2,12 M-4,-4 Q-10,4 -6,11 M4,-4 Q10,4 6,11" fill="none" stroke={acc} strokeWidth={0.8} opacity={0.75} />
          <path d="M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2" stroke="#a89878" strokeWidth={0.8} />
        </>
      );
    case 'beet':
      return (
        <>
          <path d="M-1,-4 L-6,-13 M1,-4 L5,-14" stroke={acc} strokeWidth={1.4} />
          <path d="M-6,-13 C-12,-12 -11,-5 -6,-6 Z M5,-14 C11,-14 12,-7 6,-7Z" fill={leaf} {...w} />
          <path d="M0,-5 C7,-5 10,0 9,4 C8,8 4,9 1,10 L0,15 L-1,10 C-4,9 -8,8 -9,4 C-10,0 -7,-5 0,-5Z" fill={main} {...w} />
          <Shine cx={-4} cy={0} />
        </>
      );
    case 'potato':
      return (
        <>
          <path d="M-12,0 C-13,-7 -3,-10 3,-9 C10,-8 13,-2 11,4 C9,10 -2,11 -7,8 C-10,6 -12,4 -12,0Z" fill={main} {...w} />
          {[[-5, -3], [3, -4], [6, 3], [-2, 4]].map(([x, y], i) => (
            <path key={i} d={`M${x - 1},${y} q1,-1 2,0`} stroke={acc} strokeWidth={0.9} fill="none" />
          ))}
          <Shine cx={-5} cy={-5} />
        </>
      );
    case 'sweetpotato':
      return (
        <g transform="rotate(-25)">
          <path d="M-14,0 C-8,-7 6,-8 14,-1 C6,6 -8,7 -14,0Z" fill={main} {...w} />
          <path d="M-6,-2 l3,0.5 M2,1 l3,0.4 M-2,3 l2,0" stroke={acc} strokeWidth={0.9} strokeLinecap="round" />
          <ellipse cx={-2} cy={-3} rx={5} ry={1.2} fill="#fff" opacity={0.3} />
        </g>
      );
    case 'chestnut':
      return (
        <>
          <path d="M-11,4 C-11,-6 -3,-12 0,-13 C3,-12 11,-6 11,4 C11,9 -11,9 -11,4Z" fill={main} {...w} />
          <path d="M-11,4 C-11,10 11,10 11,4 C6,6 -6,6 -11,4Z" fill={acc} {...w} />
          <path d="M0,-13 l0,-1.5" stroke={acc} strokeWidth={2} strokeLinecap="round" />
          <Shine cx={-4} cy={-4} rx={3.5} ry={1.6} />
        </>
      );
    case 'artichoke':
      return (
        <>
          <path d="M-1.5,10 L-2,15 L2,15 L1.5,10Z" fill={main} {...w} />
          <ellipse cy={0} rx={10} ry={11} fill={main} {...w} />
          {[[-6, 6], [0, 7], [6, 6], [-7, 0], [-2, 1], [3, 1], [8, 0], [-5, -5], [0, -5], [5, -5], [-2, -10], [2, -10]].map(([x, y], i) => (
            <path key={i} d={`M${x - 3},${y + 1} Q${x},${y - 4} ${x + 3},${y + 1}`} fill="none" stroke={acc} strokeWidth={1.1} />
          ))}
        </>
      );
    case 'kiwi':
      return (
        <>
          <circle r={12.5} fill={c.dark ?? '#6a4a2a'} {...w} />
          <circle r={10.5} fill={main} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return <ellipse key={i} cx={Math.sin(a) * 5.5} cy={-Math.cos(a) * 5.5} rx={0.6} ry={1.3} transform={`rotate(${i * 30} ${Math.sin(a) * 5.5} ${-Math.cos(a) * 5.5})`} fill="#1a1a1a" />;
          })}
          <ellipse rx={3.5} ry={2.5} fill={acc} />
        </>
      );
    case 'citrushalf':
      return (
        <>
          <circle r={12.5} fill={main} {...w} />
          <circle r={11} fill="#f8eedc" />
          <circle r={9.8} fill={acc} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * 45 * Math.PI) / 180;
            return <line key={i} x1={0} y1={0} x2={Math.sin(a) * 10} y2={-Math.cos(a) * 10} stroke="#f8eedc" strokeWidth={1.1} />;
          })}
          <circle r={1.6} fill="#f8eedc" />
          <circle r={12.5} fill="none" {...w} />
        </>
      );
    case 'mango':
      return (
        <>
          <path d="M-11,4 C-13,-6 -3,-13 5,-11 C13,-8 13,4 7,9 C1,13 -8,12 -11,4Z" fill={main} {...w} />
          <path d="M-9,3 C-11,-4 -4,-9 1,-9 C-3,-5 -5,1 -9,3Z" fill={acc} opacity={0.75} />
          <Stem d="M5,-11 L6,-13.5" />
          <Leaf c={leaf} d="M6,-13 Q12,-16 14,-11 Q9,-10 6,-13Z" />
        </>
      );
    case 'pomelo':
      return (
        <>
          <path d="M0,-12 C7,-12 13,-6 13,2 C13,9 7,13 0,13 C-7,13 -13,9 -13,2 C-13,-6 -7,-12 0,-12Z" fill={main} {...w} />
          <ellipse cx={4} cy={5} rx={6} ry={5} fill={acc} opacity={0.35} />
          <Leaf c={leaf} d="M0,-11 Q5,-17 11,-13 Q6,-9 0,-11Z" />
          <Shine cx={-6} cy={-3} />
        </>
      );
    case 'fennel':
      return (
        <>
          <path d="M-3,-3 L-6,-12 M0,-3 L0,-13 M3,-3 L6,-12" stroke={acc} strokeWidth={2} />
          {[[-6, -12], [0, -13], [6, -12]].map(([x, y], i) => (
            <path key={i} d={`M${x},${y} l-3,-2 M${x},${y} l3,-2 M${x},${y + 2} l-3,-1 M${x},${y + 2} l3,-1`} stroke={leaf} strokeWidth={1} />
          ))}
          <path d="M-4,-4 C-12,-2 -12,10 -4,12 C-1,13 1,13 4,12 C12,10 12,-2 4,-4Z" fill={main} {...w} />
          <path d="M0,-3 Q-3,4 -1,12 M0,-3 Q3,4 1,12" stroke={acc} strokeWidth={0.8} fill="none" opacity={0.6} />
        </>
      );
    case 'drop':
      return (
        <>
          <path d="M0,-13 C4,-6 10,-1 10,4 C10,10 5,13 0,13 C-5,13 -10,10 -10,4 C-10,-1 -4,-6 0,-13Z" fill={main} {...w} />
          <path d="M-5,2 C-5,-1 -3,-4 -1,-6" stroke={acc} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <path d="M3,6 l1,-3 l1,2 l2,-1 l-1,3 l2,1 l-3,0 l0,2 l-2,-2 l-2,1 l1,-2 l-2,-1Z" fill="#c43a2a" opacity={0.85} />
        </>
      );
    case 'pepper':
      return (
        <>
          <path d="M-9,-5 C-12,4 -8,12 -3,11 C-1,13 1,13 3,11 C8,12 12,4 9,-5 C6,-8 -6,-8 -9,-5Z" fill={main} {...w} />
          <path d="M0,-6 Q-1,4 0,11" stroke="#00000033" strokeWidth={1} fill="none" />
          <path d="M-4,-7 Q0,-9 4,-7 L2,-5 L-2,-5Z" fill={acc} {...w} />
          <path d="M0,-8 Q0,-12 3,-14" stroke={acc} strokeWidth={2} fill="none" strokeLinecap="round" />
          <Shine cx={-5} cy={-1} rx={1.5} ry={3.5} rot={10} />
        </>
      );
    case 'mushroom':
      return (
        <>
          <path d="M-4,1 L-5,12 Q0,14 5,12 L4,1Z" fill={acc} {...w} />
          <path d="M-13,2 C-13,-10 13,-10 13,2 Q0,4.5 -13,2Z" fill={main} {...w} />
          <ellipse cx={-5} cy={-4} rx={3} ry={1.4} fill="#fff" opacity={0.35} />
        </>
      );
    case 'vinetomato':
      return (
        <>
          <path d="M-12,-10 Q0,-14 12,-9 M-6,-11 L-6,-6 M3,-12 L4,-4" stroke={acc} strokeWidth={1.5} fill="none" strokeLinecap="round" />
          {[[-6, 0, 6], [5, 2, 6.5], [-1, 9, 5]].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={main} {...w} />
              <circle cx={x - r * 0.4} cy={y - r * 0.4} r={r * 0.22} fill="#fff" opacity={0.5} />
            </g>
          ))}
        </>
      );
    case 'eggplant':
      return (
        <g transform="rotate(-30)">
          <path d="M0,-8 C6,-8 8,-2 8,4 C8,11 4,14 0,14 C-4,14 -8,11 -8,4 C-8,-2 -6,-8 0,-8Z" fill={main} {...w} />
          <path d="M-5,-8 Q0,-12 5,-8 L3,-5 L0,-7 L-3,-5Z" fill={leaf} {...w} />
          <path d="M0,-11 L0,-15" stroke={leaf} strokeWidth={2.2} strokeLinecap="round" />
          <ellipse cx={-3.5} cy={2} rx={1.4} ry={5} fill="#fff" opacity={0.35} />
        </g>
      );
    case 'watermelon':
      return (
        <>
          <path d="M-13,-2 A13,13 0 0 0 13,-2Z" fill={main} {...w} />
          <path d="M-11,-2 A11,11 0 0 0 11,-2Z" fill="#f4f0d8" />
          <path d="M-10,-2 A10,10 0 0 0 10,-2Z" fill={acc} />
          {[[-5, 1], [0, 3], [5, 1], [-2, 6], [3, 6]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={0.8} ry={1.3} fill={c.dark ?? '#1a1a1a'} />
          ))}
          <path d="M-13,-2 L13,-2" {...w} />
        </>
      );
    case 'melon':
      return (
        <>
          <circle cy={1} r={12} fill={main} {...w} />
          <path d="M-9,-6 Q0,-2 9,-6 M-11,1 Q0,5 11,1 M-9,8 Q0,11 9,8 M-4,-10 Q-1,1 -5,12 M4,-10 Q1,1 5,12" stroke={acc} strokeWidth={0.9} fill="none" opacity={0.8} />
          <path d="M0,-11 L1,-14" stroke={leaf} strokeWidth={2} strokeLinecap="round" />
        </>
      );
    case 'husk':
      return (
        <>
          <path d="M0,-13 C7,-9 12,-1 9,6 C7,11 3,13 0,13 C-3,13 -7,11 -9,6 C-12,-1 -7,-9 0,-13Z" fill={acc} {...w} />
          <path d="M0,-13 L0,13 M0,-13 C-5,-5 -6,5 -3,12 M0,-13 C5,-5 6,5 3,12" stroke="#c9b07a" strokeWidth={0.8} fill="none" />
          <circle cy={4} r={5} fill={main} {...w} />
          <circle cx={-1.6} cy={2.4} r={1.2} fill="#fff" opacity={0.6} />
        </>
      );
    case 'morel':
      return (
        <>
          <path d="M-3,5 L-4,13 Q0,14.5 4,13 L3,5Z" fill="#efe4d2" {...w} />
          <path d="M0,-14 C7,-12 9,-2 7,6 Q0,8 -7,6 C-9,-2 -7,-12 0,-14Z" fill={main} {...w} />
          {[[-3, -8], [2, -9], [-4, -2], [1, -3], [5, -2], [-2, 3], [3, 3]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={1.6} ry={2.2} fill={acc} />
          ))}
        </>
      );
    case 'durian':
      return (
        <>
          <ellipse cy={1} rx={11} ry={12} fill={main} {...w} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i * 360) / 14;
            return <path key={i} d="M-1.6,-11.5 L0,-15 L1.6,-11.5Z" fill={main} {...w} transform={`rotate(${a} 0 1)`} />;
          })}
          {[[-4, -3], [3, -5], [5, 3], [-3, 5], [0, 0]].map(([x, y], i) => (
            <path key={i} d={`M${x - 1.5},${y + 1} L${x},${y - 1.5} L${x + 1.5},${y + 1}Z`} fill={acc} />
          ))}
          <path d="M0,-11 L0,-15" stroke="#6b4423" strokeWidth={2} strokeLinecap="round" />
        </>
      );
    case 'mangosteen':
      return (
        <>
          <circle cy={2} r={11} fill={main} {...w} />
          <path d="M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z" fill={leaf} {...w} />
          <path d="M0,-8 L0,-12" stroke={leaf} strokeWidth={2} strokeLinecap="round" />
          <circle cx={-4} cy={-1} r={1.8} fill="#fff" opacity={0.35} />
        </>
      );
    case 'rambutan':
      return (
        <>
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i * 360) / 18;
            return <path key={i} d="M0,-9.5 Q2,-13 0.5,-15" stroke={acc} strokeWidth={1.2} fill="none" strokeLinecap="round" transform={`rotate(${a} 0 1)`} />;
          })}
          <circle cy={1} r={10} fill={main} {...w} />
          {[[-4, -3], [3, -4], [5, 4], [-3, 5], [0, 0]].map(([x, y], i) => (
            <path key={i} d={`M${x},${y} q1.5,-2 0.5,-3.5`} stroke={acc} strokeWidth={1} fill="none" />
          ))}
        </>
      );
    case 'pricklypear':
      return (
        <>
          <path d="M0,-12 C7,-12 10,-4 9,4 C8,10 4,13 0,13 C-4,13 -8,10 -9,4 C-10,-4 -7,-12 0,-12Z" fill={main} {...w} />
          <ellipse cx={4} cy={4} rx={4.5} ry={6} fill={acc} opacity={0.5} />
          {[[-4, -6], [2, -8], [5, -2], [-6, 1], [-1, 0], [3, 5], [-4, 7], [1, 10]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={0.9} fill="#f4e8b0" />
              <path d={`M${x},${y} l1.2,-1.2 M${x},${y} l-1.2,-1.2`} stroke="#f4e8b0" strokeWidth={0.5} />
            </g>
          ))}
        </>
      );
    case 'koreanmelon':
      return (
        <g transform="rotate(-20)">
          <ellipse rx={9.5} ry={13} fill={main} {...w} />
          {[-5, 0, 5].map((x) => (
            <path key={x} d={`M${x},-12.5 Q${x * 1.3},0 ${x},12.5`} stroke={acc} strokeWidth={1.4} fill="none" />
          ))}
          <path d="M0,-13 L0,-15.5" stroke="#5a7a3a" strokeWidth={1.8} strokeLinecap="round" />
        </g>
      );
    case 'dates':
      return (
        <>
          <path d="M-11,-12 Q0,-8 11,-13" stroke="#8a6a3a" strokeWidth={1.4} fill="none" />
          {[[-7, -9], [-1, -8], [6, -10], [-4, -1], [3, -2], [0, 6]].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y + 4} rx={3.6} ry={5.2} fill={i > 3 ? acc : main} {...w} />
              <ellipse cx={x - 1.2} cy={y + 2} rx={0.9} ry={1.8} fill="#fff" opacity={0.4} />
            </g>
          ))}
        </>
      );
  }
}

export function Icon({ art, colors }: { art: Art; colors: Palette }) {
  return draw(art, colors);
}
