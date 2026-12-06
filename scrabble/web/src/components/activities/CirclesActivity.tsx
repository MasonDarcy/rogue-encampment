/**
 * Fourier's circles: wheels on wheels that add up to a wave, or to anything drawn. Opened,
 * drawing a line on it makes the wheels that follow that line.
 */

import { useMemo, useRef, useState } from 'react';

import { savedChoice, savedFlag, savedNumber, savedText } from '@baseball/shared';

import { circleOf, packPath, resample, turningsOf, unpackPath, type Wave } from '../../lib/number-play.js';
import { COOL, Choice, Controls, GROUND, Press, Says, Slider, Stage, WARM, useKeep, wantsMotion, type ActivityProps } from './kit.js';

type Shape = Wave | 'drawn';
const SAYS: Record<Wave, string> = {
  square: 'f(t) = 4/pi sum_(k odd) sin(k t)/k',
  saw: 'f(t) = 2/pi sum_(k=1)^N (-1)^(k+1) sin(k t)/k',
  triangle: 'f(t) = 8/pi^2 sum_(k odd) (-1)^((k-1)/2) sin(k t)/k^2',
};

/** A heart, to show what drawing one does before anybody has. */
const HEART = packPath(
  Array.from({ length: 96 }, (_, i) => {
    const t = (i / 96) * 2 * Math.PI;
    return [500 + 16 * Math.sin(t) ** 3 * 15, 320 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 15];
  }),
);

export function CirclesActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const [shape, setShape] = useState(() => savedChoice<Shape>(initial, 'shape', ['square', 'saw', 'triangle', 'drawn'], 'square'));
  const [count, setCount] = useState(() => Math.round(savedNumber(initial, 'count', 5, 1, 64)));
  const [pace, setPace] = useState(() => savedNumber(initial, 'pace', 1, 0.1, 3));
  const [path, setPath] = useState(() => savedText(initial, 'path', HEART));
  const [playing, setPlaying] = useState(() => savedFlag(initial, 'playing', true) && wantsMotion());
  const [sketch, setSketch] = useState<number[][] | null>(null);
  const time = useRef(0);

  const points = useMemo(() => unpackPath(path) ?? unpackPath(HEART)!, [path]);
  const wheels = useMemo(() => turningsOf(points), [points]);

  useKeep(keep, () => ({
    name: shape === 'drawn' ? `A drawing in ${count} circles` : `${shape[0]!.toUpperCase()}${shape.slice(1)} wave, ${count} circles`,
    state: { playing, shape, count, pace, path },
  }));

  const choose = (s: Shape): void => {
    setShape(s);
    time.current = 0;
    if (s === 'drawn' && count < 12) setCount(24);
  };

  return (
    <>
      <Stage
        label="Circles turning on circles"
        running={playing && !sketch}
        open={open}
        onOpen={onOpen}
        paint={(ctx, w, h, seconds) => {
          time.current += seconds * pace;
          const t = time.current;
          ctx.fillStyle = GROUND;
          ctx.fillRect(0, 0, w, h);
          const thin = Math.max(0.6, w / 900);
          const line = (from: readonly [number, number][], colour: string, width: number): void => {
            ctx.strokeStyle = colour;
            ctx.lineWidth = width;
            ctx.beginPath();
            from.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
            ctx.stroke();
          };
          const wheel = (x: number, y: number, r: number, nx: number, ny: number): void => {
            ctx.strokeStyle = 'rgba(108,196,232,0.38)';
            ctx.lineWidth = thin;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
            line([[x, y], [nx, ny]], 'rgba(233,240,228,0.7)', thin);
          };

          if (sketch) {
            line(sketch.map(([x, y]) => [(x! / 1000) * w, (y! / 700) * h]), WARM, Math.max(1.5, w / 300));
            return;
          }
          if (shape === 'drawn') {
            const s = w / 1000;
            // A lap takes a little longer the more there is of it, but never long.
            const turn = (t / 9) % 1;
            const at = (u: number, draw: boolean): [number, number] => {
              let x = wheels[0]!.x * s;
              let y = wheels[0]!.y * s;
              for (const { turns, size, phase } of wheels.slice(1, count + 1)) {
                const angle = 2 * Math.PI * turns * u + phase;
                const nx = x + size * s * Math.cos(angle);
                const ny = y + size * s * Math.sin(angle);
                if (draw) wheel(x, y, size * s, nx, ny);
                x = nx;
                y = ny;
              }
              return [x, y];
            };
            line([...points, points[0]!].map(([x, y]) => [x * s, y * s]), 'rgba(233,240,228,0.16)', thin * 2);
            // All of what these circles draw, up to where they have got to.
            const n = 400;
            const done: [number, number][] = [];
            for (let i = 0; i <= n * turn; i += 1) done.push(at(i / n, false));
            done.push(at(turn, false));
            line(done, WARM, Math.max(1.5, w / 320));
            const [x, y] = at(turn, true);
            ctx.fillStyle = '#fdf3c4';
            ctx.beginPath();
            ctx.arc(x, y, Math.max(2, w / 200), 0, Math.PI * 2);
            ctx.fill();
            return;
          }
          const r = Math.min(w * 0.19, h * 0.3);
          let x = w * 0.26;
          let y = h / 2;
          for (let n = 1; n <= count; n += 1) {
            const { turns, size } = circleOf(shape, n);
            const nx = x + r * size * Math.cos(turns * t);
            const ny = y - r * size * Math.sin(turns * t);
            wheel(x, y, Math.abs(r * size), nx, ny);
            x = nx;
            y = ny;
          }
          const left = w * 0.55;
          // The wave so far, worked out rather than remembered, so it is right at any size.
          const wave: [number, number][] = [];
          const reach = w - left;
          for (let i = 0; i <= 260; i += 1) {
            const back = t - (i / 260) * 4 * Math.PI;
            let v = 0;
            for (let n = 1; n <= count; n += 1) {
              const { turns, size } = circleOf(shape, n);
              v += size * Math.sin(turns * back);
            }
            wave.push([left + (i / 260) * reach, h / 2 - r * v]);
          }
          line([[x, y], [left, y]], 'rgba(243,193,75,0.5)', thin);
          line(wave, WARM, Math.max(1.5, w / 320));
          ctx.fillStyle = COOL;
          ctx.beginPath();
          ctx.arc(left, y, Math.max(2, w / 200), 0, Math.PI * 2);
          ctx.fill();
        }}
        onPoint={(phase, x, y) => {
          const at = [Math.max(0, Math.min(1000, x * 1000)), Math.max(0, Math.min(700, y * 700))];
          if (phase === 'down') setSketch([at]);
          else if (phase === 'move') setSketch((s) => (s ? [...s, at] : s));
          else {
            // A tap is not a drawing.
            const long = sketch && sketch.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0]! - sketch[i - 1]![0]!, p[1]! - sketch[i - 1]![1]!) : 0), 0);
            if (sketch && long && long > 80) {
              setPath(packPath(resample(sketch.map(([px, py]) => [px!, py!]), 128)));
              choose('drawn');
            }
            setSketch(null);
          }
        }}
      />
      <Controls
        more={
          <>
            <Slider label="Pace" value={pace} min={0.1} max={3} step={0.1} onChange={setPace} show={(v) => `${v.toFixed(1)}x`} />
            <span className="wb-group act-choice">
              {[1, 2, 3, 5, 10, 25, 64].map((n) => (
                <Press key={n} on={count === n} onClick={() => setCount(n)}>
                  {n}
                </Press>
              ))}
            </span>
          </>
        }
      >
        <span className="wb-group">
          <Press onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</Press>
        </span>
        <Choice
          label="Shape"
          value={shape}
          options={[
            { id: 'square', name: 'Square' },
            { id: 'saw', name: 'Saw' },
            { id: 'triangle', name: 'Triangle' },
            { id: 'drawn', name: 'Drawn' },
          ]}
          onChange={choose}
        />
        <Slider label="Circles" value={count} min={1} max={64} step={1} onChange={setCount} />
      </Controls>
      <Says math={shape === 'drawn' ? ['z(t) = sum_(k) c_k e^(2pi i k t)'] : [SAYS[shape]]}>
        {open ? 'Draw any shape on it, in one line, and the circles will follow it.' : ''}
      </Says>
    </>
  );
}
