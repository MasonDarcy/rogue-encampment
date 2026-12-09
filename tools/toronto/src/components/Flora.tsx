import { memo, type ReactElement } from 'react';
import { seasonOf } from '../lib/season';
import { annularSector, rng } from '../lib/geometry';

export interface Plant {
  id: string;
  angle: number;
  fruit: string;
  leaf: string;
}

interface Props {
  soil0: number;
  soil1: number;
  plants: Plant[];
  /** Night mode: snow glows a little and fireflies come out over the summer grass. */
  dark?: boolean;
}

const SOIL = { winter: '#e9eff2', spring: '#6a4a30', summer: '#77583a', autumn: '#6e4a2e' };
const GRASS = {
  winter: ['#8a7a5a', '#9a8a6a', '#7a6a4e'],
  spring: ['#8fcf5a', '#a8dc6a', '#7abf4a', '#b6e27a'],
  summer: ['#4f9a3a', '#3f8a32', '#5fae44', '#6ab84a'],
  autumn: ['#c9a24a', '#b8903a', '#d9b45a', '#a88a3a'],
};
const BLADES = { winter: 12, spring: 30, summer: 44, autumn: 34 };
const HEIGHT: Record<keyof typeof SOIL, [number, number]> = { winter: [4, 9], spring: [10, 22], summer: [20, 40], autumn: [14, 28] };
const FLOWERS = {
  winter: [] as string[],
  spring: ['#b48ad8', '#f2d24a', '#fbf6fb', '#e86a9a', '#8a9ae8'],
  summer: ['#f2c42a', '#e8503a', '#7a8ae0', '#ffffff', '#f08a3a', '#e85a9a'],
  autumn: ['#d9a42a', '#8a6ac8', '#e8c44a'],
};
const LEAVES = ['#d9542a', '#e8962a', '#b8362a', '#c9a22a', '#a8462a'];

/** Places a local element at angle a, standing on radius r, with local -y pointing outward. */
const at = (a: number, r: number) => `rotate(${a.toFixed(2)}) translate(0 ${-r})`;

/** The living rim of the wheel: soil, grass, flowers, fallen leaves, snow, and a plant for each local crop. */
export const Flora = memo(function Flora({ soil0, soil1, plants, dark = false }: Props) {
  const rand = rng(7);
  const back: ReactElement[] = [];
  const front: ReactElement[] = [];

  for (let m = 0; m < 12; m++) {
    const s = seasonOf(m);
    const a0 = m * 30;
    back.push(<path key={`soil${m}`} d={annularSector(soil0, soil1, a0, a0 + 30)} fill={dark && s === 'winter' ? '#a9bac4' : SOIL[s]} />);

    // grass blades
    for (let i = 0; i < BLADES[s]; i++) {
      const a = a0 + rand() * 30;
      const [h0, h1] = HEIGHT[s];
      const h = h0 + rand() * (h1 - h0);
      const bend = (rand() - 0.5) * h * 0.5;
      const wd = 0.9 + rand() * 0.9;
      const col = GRASS[s][Math.floor(rand() * GRASS[s].length)];
      back.push(
        <g key={`g${m}-${i}`} transform={at(a, soil1 - 1)}>
          <path
            className="sway"
            style={{ animationDelay: `${(-rand() * 4).toFixed(2)}s`, animationDuration: `${(3 + rand() * 2.5).toFixed(2)}s` }}
            d={`M${-wd},0 Q${bend * 0.3 - wd * 0.4},${-h * 0.55} ${bend},${-h} Q${bend * 0.3 + wd * 0.4},${-h * 0.55} ${wd},0Z`}
            fill={col}
          />
        </g>,
      );
    }

    // flowers
    const fl = FLOWERS[s];
    const nFl = s === 'summer' ? 7 : s === 'spring' ? 6 : s === 'autumn' ? 4 : 0;
    for (let i = 0; i < nFl; i++) {
      const a = a0 + 2 + rand() * 26;
      const h = (s === 'summer' ? 24 : 14) + rand() * 16;
      const col = fl[Math.floor(rand() * fl.length)];
      const sunflower = s === 'summer' && rand() < 0.18;
      const pr = sunflower ? 4.4 : 2.4 + rand() * 1.2;
      front.push(
        <g key={`f${m}-${i}`} transform={at(a, soil1 - 1)}>
          <g className="sway" style={{ animationDelay: `${(-rand() * 4).toFixed(2)}s` }}>
            <path d={`M0,0 Q${(rand() - 0.5) * 6},${-h / 2} 0,${-h}`} stroke="#4a8a3a" strokeWidth={1} fill="none" />
            <ellipse cx={2.5} cy={-h * 0.45} rx={2.6} ry={1.1} fill="#5a9a3a" transform={`rotate(-30 2.5 ${-h * 0.45})`} />
            {[0, 72, 144, 216, 288].map((pa) => (
              <ellipse key={pa} cx={0} cy={-h - pr * 0.75} rx={pr * 0.55} ry={pr * 0.85} fill={sunflower ? '#f2c42a' : col} transform={`rotate(${pa} 0 ${-h})`} />
            ))}
            <circle cy={-h} r={pr * 0.45} fill={sunflower ? '#6a3a1a' : '#f6d24a'} />
          </g>
        </g>,
      );
    }

    // fireflies on summer nights
    if (dark && (s === 'summer' || m === 8)) {
      for (let i = 0; i < 7; i++) {
        const a = a0 + rand() * 30;
        const r = soil1 + 10 + rand() * 50;
        front.push(
          <g key={`ff${m}-${i}`} transform={at(a, r)}>
            <circle className="firefly" style={{ animationDelay: `${(-rand() * 4).toFixed(2)}s`, animationDuration: `${(2.5 + rand() * 2.5).toFixed(2)}s` }} r={1.6} fill="#f6e27a" />
          </g>,
        );
      }
    }

    // fallen leaves in autumn
    if (s === 'autumn') {
      for (let i = 0; i < 9; i++) {
        const a = a0 + rand() * 30;
        const rot = rand() * 360;
        const col = LEAVES[Math.floor(rand() * LEAVES.length)];
        front.push(
          <g key={`l${m}-${i}`} transform={`${at(a, soil1 - 2 + rand() * 6)} rotate(${rot.toFixed(0)})`}>
            <path d="M0,-3.5 C2.5,-2 2.5,2 0,3.5 C-2.5,2 -2.5,-2 0,-3.5Z" fill={col} />
            <path d="M0,-3.5 L0,3.5" stroke="#00000033" strokeWidth={0.4} />
          </g>,
        );
      }
    }

    // winter: little snowy pines and falling snow
    if (s === 'winter') {
      for (let i = 0; i < 2; i++) {
        const a = a0 + 6 + i * 14 + rand() * 6;
        const h = 18 + rand() * 12;
        front.push(
          <g key={`p${m}-${i}`} transform={at(a, soil1 - 1)}>
            <rect x={-1} y={-3} width={2} height={3} fill="#5a3a22" />
            {[0, 1, 2].map((t) => {
              const y = -3 - t * (h / 3.4);
              const half = (3 - t) * 3 + 1;
              return (
                <g key={t}>
                  <path d={`M${-half},${y} L0,${y - h / 2.4} L${half},${y}Z`} fill="#2f5a42" />
                  <path d={`M${-half * 0.6},${y - h / 6} L0,${y - h / 2.4} L${half * 0.6},${y - h / 6}`} fill="#f6fafc" opacity={0.9} />
                </g>
              );
            })}
          </g>,
        );
      }
      for (let i = 0; i < 10; i++) {
        const a = a0 + rand() * 30;
        const r = soil1 + 8 + rand() * 50;
        front.push(
          <g key={`s${m}-${i}`} transform={at(a, r)}>
            <circle className="snow" style={{ animationDelay: `${(-rand() * 6).toFixed(2)}s` }} r={0.9 + rand() * 1.3} fill="#ffffff" stroke="#c9d6dd" strokeWidth={0.3} />
          </g>,
        );
      }
    }
  }

  // a small plant for each local crop, standing at its peak
  const plantRand = rng(42);
  const plantEls = plants.map((p) => {
    const a = p.angle + (plantRand() - 0.5) * 8;
    const h = 30 + plantRand() * 18;
    const lean = (plantRand() - 0.5) * 8;
    return (
      <g key={`plant-${p.id}`} transform={at(a, soil1 - 1)}>
        <g className="sway slow" style={{ animationDelay: `${(-plantRand() * 5).toFixed(2)}s` }}>
          <path d={`M0,0 Q${lean},${-h / 2} ${lean * 0.6},${-h}`} stroke={p.leaf} strokeWidth={1.6} fill="none" />
          <path d={`M0,${-h * 0.35} C5,${-h * 0.42} 9,${-h * 0.55} 10,${-h * 0.62} C5,${-h * 0.6} 2,${-h * 0.5} 0,${-h * 0.35}Z`} fill={p.leaf} />
          <path d={`M0,${-h * 0.55} C-5,${-h * 0.62} -9,${-h * 0.75} -10,${-h * 0.82} C-5,${-h * 0.8} -2,${-h * 0.7} 0,${-h * 0.55}Z`} fill={p.leaf} />
          <circle cx={lean * 0.6} cy={-h - 3} r={4.6} fill={p.fruit} stroke="#a8843c" strokeWidth={0.7} />
          <circle cx={lean * 0.6 - 1.4} cy={-h - 4.4} r={1.2} fill="#fff" opacity={0.6} />
        </g>
      </g>
    );
  });

  return (
    <g className="flora" pointerEvents="none">
      {back}
      {plantEls}
      {front}
    </g>
  );
});
