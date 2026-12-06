/** A Galton board: balls bouncing left or right, piling up into the binomial. */

import { useRef, useState } from 'react';

import { savedFlag, savedNumber, savedText } from '@baseball/shared';

import { binomial } from '../../lib/number-play.js';
import { COOL, Controls, GROUND, Press, Says, Slider, Stage, WARM, useKeep, wantsMotion, type ActivityProps } from './kit.js';

interface Ball {
  /** How far down, in rows of pegs, and how many times it has gone right. */
  row: number;
  rights: number;
  from: number;
}
const LOTS = 20_000;

export function GaltonActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const [rows, setRows] = useState(() => Math.round(savedNumber(initial, 'rows', 12, 4, 20)));
  const [p, setP] = useState(() => savedNumber(initial, 'p', 0.5, 0.05, 0.95));
  const [rate, setRate] = useState(() => Math.round(savedNumber(initial, 'rate', 12, 1, 200)));
  const [playing, setPlaying] = useState(() => savedFlag(initial, 'playing', true) && wantsMotion());
  const [, redraw] = useState(0);

  const bins = useRef<number[]>(null as unknown as number[]);
  if (bins.current === null) {
    const had = savedText(initial, 'bins', '').split(' ').map(Number);
    bins.current =
      had.length === rows + 1 && had.every((v) => Number.isInteger(v) && v >= 0 && v <= LOTS) ? had : new Array<number>(rows + 1).fill(0);
  }
  const balls = useRef<Ball[]>([]);
  const due = useRef(0);
  const shown = useRef(0);

  useKeep(keep, () => ({
    name: `Galton, ${bins.current.reduce((a, b) => a + b, 0)} balls`,
    state: { playing, rows, p, rate, bins: bins.current.join(' ') },
  }));

  const empty = (n = rows): void => {
    bins.current = new Array<number>(n + 1).fill(0);
    balls.current = [];
    redraw((v) => v + 1);
  };
  const total = bins.current.reduce((a, b) => a + b, 0);
  const chances = binomial(rows, p);
  const mean = total ? bins.current.reduce((sum, n, k) => sum + n * k, 0) / total : 0;

  /** A ball all the way down at once, for dropping a great many. */
  const fall = (): void => {
    let r = 0;
    for (let i = 0; i < rows; i += 1) if (Math.random() < p) r += 1;
    bins.current[r] = (bins.current[r] ?? 0) + 1;
  };

  return (
    <>
      <Stage
        label={`A Galton board with ${total} balls in it`}
        running={playing}
        open={open}
        onOpen={onOpen}
        paint={(ctx, w, h, seconds) => {
          const held = bins.current.reduce((a, b) => a + b, 0);
          if (playing && held + balls.current.length < LOTS) {
            due.current += seconds * rate;
            for (; due.current >= 1; due.current -= 1) balls.current.push({ row: 0, rights: 0, from: 0 });
          }
          if (playing) {
            for (const ball of balls.current) {
              const before = Math.floor(ball.row);
              ball.row += seconds * 7;
              if (Math.floor(ball.row) > before && before < rows) {
                ball.from = ball.rights;
                // More than one row can go by in a slow frame.
                for (let i = before; i < Math.min(rows, Math.floor(ball.row)); i += 1) {
                  ball.from = ball.rights;
                  if (Math.random() < p) ball.rights += 1;
                }
              }
            }
            balls.current = balls.current.filter((ball) => {
              if (ball.row < rows + 0.6) return true;
              bins.current[ball.rights] = (bins.current[ball.rights] ?? 0) + 1;
              return false;
            });
          }
          ctx.fillStyle = GROUND;
          ctx.fillRect(0, 0, w, h);
          const top = h * 0.04;
          const pegs = h * 0.5;
          const floor = h * 0.97;
          const tall = h * 0.38;
          const gap = w / (rows + 2);
          const px = (row: number, k: number): number => w / 2 + (k - row / 2) * gap;
          ctx.fillStyle = 'rgba(233,240,228,0.45)';
          for (let row = 0; row < rows; row += 1) {
            for (let k = 0; k <= row; k += 1) {
              ctx.beginPath();
              ctx.arc(px(row, k), top + ((row + 0.5) / rows) * pegs, Math.max(1, gap * 0.08), 0, Math.PI * 2);
              ctx.fill();
            }
          }
          const most = Math.max(...bins.current, ...chances.map((c) => c * held), 8);
          ctx.fillStyle = WARM;
          bins.current.forEach((n, k) => {
            const high = (n / most) * tall;
            ctx.fillRect(px(rows, k) - gap * 0.42, floor - high, gap * 0.84, high);
          });
          if (held > 0) {
            // What the sums say it should be, over what it is.
            ctx.strokeStyle = COOL;
            ctx.lineWidth = Math.max(1.5, w / 380);
            ctx.beginPath();
            chances.forEach((c, k) => {
              const y = floor - ((c * held) / most) * tall;
              if (k === 0) ctx.moveTo(px(rows, k), y);
              else ctx.lineTo(px(rows, k), y);
            });
            ctx.stroke();
          }
          ctx.fillStyle = '#fdf3c4';
          for (const ball of balls.current) {
            const row = Math.floor(ball.row);
            const part = ball.row - row;
            const past = Math.min(rows, row);
            const x0 = px(Math.max(0, past - 1), ball.from);
            const x1 = px(past, ball.rights);
            const x = past === 0 ? w / 2 : x0 + (x1 - x0) * Math.min(1, part * 1.6);
            const hop = past > 0 && past <= rows ? Math.sin(Math.min(1, part * 1.6) * Math.PI) * gap * 0.12 : 0;
            ctx.beginPath();
            ctx.arc(x, top + (Math.min(ball.row, rows + 0.6) / rows) * pegs - hop, Math.max(1.4, gap * 0.16), 0, Math.PI * 2);
            ctx.fill();
          }
          shown.current += seconds;
          if (shown.current > 0.25) {
            shown.current = 0;
            redraw((v) => v + 1);
          }
        }}
      />
      <Controls
        more={
          <>
            <Slider
              label="Rows of pegs"
              value={rows}
              min={4}
              max={20}
              step={1}
              onChange={(v) => {
                setRows(v);
                empty(v);
              }}
            />
            <Slider
              label="Chance of right"
              value={p}
              min={0.05}
              max={0.95}
              step={0.05}
              onChange={(v) => {
                setP(v);
                empty();
              }}
              show={(v) => `${Math.round(v * 100)}%`}
            />
            <Slider label="Balls a second" value={rate} min={1} max={200} step={1} onChange={setRate} />
          </>
        }
      >
        <span className="wb-group">
          <Press onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</Press>
          <Press
            onClick={() => {
              for (let i = 0; i < 1000 && bins.current.reduce((a, b) => a + b, 0) < LOTS; i += 1) fall();
              redraw((v) => v + 1);
            }}
          >
            Drop 1000
          </Press>
          <Press onClick={() => empty()}>Empty</Press>
        </span>
      </Controls>
      <Says math={[`P(k) = choose(${rows},k) * ${Number(p.toFixed(2))}^k * ${Number((1 - p).toFixed(2))}^(${rows}-k)`]}>
        {total.toLocaleString('en')} balls. Average {mean.toFixed(2)}, expected {(rows * p).toFixed(2)}.
      </Says>
    </>
  );
}
