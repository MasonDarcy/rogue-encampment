/** Strange attractors, with a twin begun a hair away to show the two part. Drag to turn it. */

import { useRef, useState } from 'react';

import { savedFlag, savedNumber } from '@baseball/shared';

import { ATTRACTORS, along, type Point3 } from '../../lib/number-play.js';
import { COOL, Controls, GROUND, Press, Says, Slider, Stage, WARM, useKeep, wantsMotion, type ActivityProps } from './kit.js';

export function ChaosActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const [which, setWhich] = useState(() => Math.round(savedNumber(initial, 'which', 0, 0, ATTRACTORS.length - 1)));
  const it = ATTRACTORS[which]!;
  const ordinary = (n: number): number[] => ATTRACTORS[n]!.knobs.map((k) => k.value);
  const [knobs, setKnobs] = useState(() => it.knobs.map((k, i) => savedNumber(initial, `k${i}`, k.value, k.min, k.max)));
  const [twin, setTwin] = useState(() => savedFlag(initial, 'twin', true));
  const [spin, setSpin] = useState(() => savedFlag(initial, 'spin', true));
  const [trail, setTrail] = useState(() => savedNumber(initial, 'trail', 1600, 200, 4000));
  const [pace, setPace] = useState(() => savedNumber(initial, 'pace', 5, 1, 12));
  const [playing, setPlaying] = useState(() => savedFlag(initial, 'playing', true) && wantsMotion());
  const [apart, setApart] = useState(0);

  const turn = useRef({ a: savedNumber(initial, 'turnA', 0.6, -1e6, 1e6), b: savedNumber(initial, 'turnB', 0.25, -1.5, 1.5) });
  const trails = useRef<[Point3[], Point3[]] | null>(null);
  const grip = useRef<{ x: number; y: number; a: number; b: number } | null>(null);
  const shown = useRef(0);

  const begin = (n: number): [Point3[], Point3[]] => {
    const s = ATTRACTORS[n]!;
    return [[s.start], [[s.start[0] + s.reach * 1e-4, s.start[1], s.start[2]]]];
  };
  const step = (steps: number): void => {
    const pair = trails.current!;
    const flow = (p: Point3): Point3 => it.flow(p, knobs);
    for (let n = 0; n < steps; n += 1) {
      for (const line of pair) {
        const next = along(flow, line[line.length - 1]!, it.step);
        // Some settings send it to infinity; it comes back to the start instead.
        line.push(next.every((v) => Math.abs(v) < it.reach * 100) ? next : it.start);
      }
    }
    for (const line of pair) if (line.length > trail) line.splice(0, line.length - trail);
  };
  if (trails.current === null) {
    trails.current = begin(which);
    // Something to look at straight away, moving or not.
    step(900);
  }

  useKeep(keep, () => ({
    name: `${it.name} attractor`,
    state: { playing,
      which, twin, spin, trail, pace, turnA: turn.current.a, turnB: turn.current.b,
      ...Object.fromEntries(knobs.map((v, i) => [`k${i}`, v])),
    },
  }));

  const choose = (n: number): void => {
    setWhich(n);
    setKnobs(ordinary(n));
    trails.current = begin(n);
    setApart(0);
  };

  return (
    <>
      <Stage
        label={`The ${it.name} attractor`}
        running={playing}
        open={open}
        onOpen={onOpen}
        paint={(ctx, w, h, seconds) => {
          if (playing && seconds > 0) {
            step(Math.max(1, Math.round(pace * seconds * 60)));
            if (spin && !grip.current) turn.current.a += seconds * 0.22;
            shown.current += seconds;
            if (shown.current > 0.2) {
              shown.current = 0;
              const [p, q] = trails.current!.map((line) => line[line.length - 1]!) as [Point3, Point3];
              setApart(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
            }
          }
          ctx.fillStyle = GROUND;
          ctx.fillRect(0, 0, w, h);
          const { a, b } = turn.current;
          const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
          const size = (Math.min(w, h / 0.9) * 0.56) / it.reach;
          const flat = (p: Point3): [number, number] => {
            const x = p[0] - it.middle[0];
            const y = p[1] - it.middle[1];
            const z = p[2] - it.middle[2];
            const depth = x * sa + y * ca;
            return [w / 2 + (x * ca - y * sa) * size, h / 2 - (z * cb - depth * sb) * size];
          };
          const lines = twin ? [trails.current![1], trails.current![0]] : [trails.current![0]];
          lines.forEach((line, n) => {
            const colour = n === lines.length - 1 ? WARM : COOL;
            ctx.strokeStyle = colour;
            ctx.lineWidth = Math.max(0.8, w / 620);
            ctx.lineJoin = 'round';
            // Oldest faintest, in a few lengths rather than one a point.
            const parts = 12;
            for (let k = 0; k < parts; k += 1) {
              const from = Math.floor((line.length * k) / parts);
              const to = Math.min(line.length - 1, Math.floor((line.length * (k + 1)) / parts));
              ctx.globalAlpha = 0.15 + 0.85 * ((k + 1) / parts) ** 1.5;
              ctx.beginPath();
              for (let i = from; i <= to; i += 1) {
                const [X, Y] = flat(line[i]!);
                if (i === from) ctx.moveTo(X, Y);
                else ctx.lineTo(X, Y);
              }
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            const [X, Y] = flat(line[line.length - 1]!);
            ctx.fillStyle = colour;
            ctx.beginPath();
            ctx.arc(X, Y, Math.max(2, w / 220), 0, Math.PI * 2);
            ctx.fill();
          });
        }}
        onPoint={(phase, x, y) => {
          if (phase === 'down') grip.current = { x, y, ...turn.current };
          else if (phase === 'up') grip.current = null;
          else if (grip.current) {
            turn.current.a = grip.current.a + (x - grip.current.x) * 5;
            turn.current.b = Math.max(-1.5, Math.min(1.5, grip.current.b + (y - grip.current.y) * 3));
            setApart((v) => v);
          }
        }}
      />
      <Controls
        more={
          <>
            {it.knobs.map((k, i) => (
              <Slider
                key={`${which}${k.name}`}
                label={k.name}
                value={knobs[i] ?? k.value}
                min={k.min}
                max={k.max}
                step={k.step}
                onChange={(v) => setKnobs(knobs.map((old, n) => (n === i ? v : old)))}
              />
            ))}
            <Slider label="Pace" value={pace} min={1} max={12} step={1} onChange={setPace} />
            <Slider label="Trail" value={trail} min={200} max={4000} step={100} onChange={setTrail} />
            <span className="wb-group">
              <Press on={twin} onClick={() => setTwin(!twin)} title="A second one, begun a ten-thousandth of the way across away">
                A twin, a hair away
              </Press>
              <Press on={spin} onClick={() => setSpin(!spin)}>
                Turn slowly
              </Press>
              <Press onClick={() => setKnobs(ordinary(which))}>Ordinary numbers</Press>
            </span>
          </>
        }
      >
        <span className="wb-group">
          <Press onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</Press>
          <Press
            onClick={() => {
              trails.current = begin(which);
              setApart(0);
            }}
          >
            Again
          </Press>
        </span>
        <span className="wb-group act-choice" role="group" aria-label="Attractor">
          {ATTRACTORS.map((s, n) => (
            <Press key={s.name} on={which === n} onClick={() => choose(n)}>
              {s.name}
            </Press>
          ))}
        </span>
      </Controls>
      <Says math={it.says(knobs)}>
        {twin ? `The two began ${(it.reach * 1e-4).toPrecision(1)} apart and are now ${apart.toPrecision(2)} apart. ` : ''}
        {open ? 'Drag to turn it.' : ''}
      </Says>
    </>
  );
}
