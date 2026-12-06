/** Conway's Game of Life, and a few of its relations. Drag to draw cells. */

import { useRef, useState } from 'react';

import { savedChoice, savedFlag, savedNumber, savedText } from '@baseball/shared';

import { PATTERNS, RULES, alive, emptyLife, packLife, patternLife, printOf, randomLife, readRule, stepLife, unpackLife, type Life } from '../../lib/life.js';
import { Choice, Controls, GROUND, Press, Says, Slider, Stage, useKeep, wantsMotion, type ActivityProps } from './kit.js';

const W = 120;
const H = 84;
/** Colours by age, newest first: a birth flares, and what has settled cools. */
const AGES = ['#fdf3c4', '#f9d866', '#b9dd6a', '#7fd08a', '#52b69a', '#3a94ad', '#3b76a8'];
const colourOf = (age: number): string => AGES[Math.min(AGES.length - 1, Math.floor(Math.log2(age) * 1.2))]!;

const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

export function LifeActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const [speed, setSpeed] = useState(() => savedNumber(initial, 'speed', 10, 1, 40));
  const [density, setDensity] = useState(() => savedNumber(initial, 'density', 28, 5, 60));
  const [wrap, setWrap] = useState(() => savedFlag(initial, 'wrap', true));
  const [rule, setRule] = useState(() => savedChoice(initial, 'rule', RULES.map((r) => r.rule), RULES[0]!.rule));
  const [again, setAgain] = useState(() => savedFlag(initial, 'again', true));
  const [playing, setPlaying] = useState(() => savedFlag(initial, 'playing', true) && wantsMotion());
  const [, redraw] = useState(0);

  const life = useRef<Life>(null as unknown as Life);
  if (life.current === null) {
    const cells = savedText(initial, 'cells', '');
    life.current =
      (cells ? unpackLife(W, H, cells, savedNumber(initial, 'generation', 0, 0, 1e9)) : null) ?? randomLife(W, H, newSeed(), density / 100);
  }
  const due = useRef(0);
  const shown = useRef(0);
  /** The last few patterns, and how long they have only been repeating. */
  const prints = useRef<number[]>([]);
  const stale = useRef(0);
  const drawing = useRef<number | null>(null);

  useKeep(keep, () => ({
    name: `Life, generation ${life.current.generation}`,
    state: { playing, speed, density, wrap, rule, again, cells: packLife(life.current), generation: life.current.generation },
  }));

  const put = (next: Life): void => {
    life.current = next;
    prints.current = [];
    stale.current = 0;
    redraw((n) => n + 1);
  };

  const step = (): void => {
    life.current = stepLife(life.current, readRule(rule), wrap);
    const print = printOf(life.current);
    // Still lifes, blinkers and pulsars all repeat within a dozen generations.
    stale.current = prints.current.includes(print) ? stale.current + 1 : 0;
    prints.current = [...prints.current.slice(-11), print];
    if (again && stale.current > 60) put(randomLife(W, H, newSeed(), density / 100));
  };

  return (
    <>
      <Stage
        label={`Game of Life, generation ${life.current.generation}`}
        running={playing}
        open={open}
        onOpen={onOpen}
        paint={(ctx, w, h, seconds) => {
          if (playing && drawing.current === null) {
            due.current += seconds * speed;
            for (let n = 0; due.current >= 1 && n < 4; n += 1) {
              due.current -= 1;
              step();
            }
            if (due.current > 1) due.current = 0;
          }
          ctx.fillStyle = GROUND;
          ctx.fillRect(0, 0, w, h);
          const cw = w / W;
          const ch = h / H;
          const gap = cw > 5 ? 1 : 0;
          const { cells } = life.current;
          for (let i = 0; i < cells.length; i += 1) {
            if (cells[i] === 0) continue;
            ctx.fillStyle = colourOf(cells[i]!);
            ctx.fillRect((i % W) * cw, Math.floor(i / W) * ch, cw - gap + (gap ? 0 : 0.5), ch - gap + (gap ? 0 : 0.5));
          }
          shown.current += seconds;
          if (shown.current > 0.25) {
            shown.current = 0;
            redraw((n) => n + 1);
          }
        }}
        onPoint={(phase, x, y) => {
          const cx = Math.floor(x * W);
          const cy = Math.floor(y * H);
          if (phase === 'up') {
            drawing.current = null;
            redraw((n) => n + 1);
            return;
          }
          if (cx < 0 || cy < 0 || cx >= W || cy >= H) return;
          const at = cy * W + cx;
          // The first cell touched says whether this drag draws or rubs out.
          if (phase === 'down') drawing.current = life.current.cells[at]! > 0 ? 0 : 1;
          if (drawing.current === null) return;
          life.current.cells[at] = drawing.current;
          prints.current = [];
          stale.current = 0;
          redraw((n) => n + 1);
        }}
      />
      <Controls
        more={
          <>
            <Choice label="Rule" value={rule} options={RULES.map((r) => ({ id: r.rule, name: r.name }))} onChange={setRule} />
            <Slider label="Speed" value={speed} min={1} max={40} step={1} onChange={setSpeed} show={(v) => `${v} a second`} />
            <Slider label="Random fill" value={density} min={5} max={60} step={1} onChange={setDensity} show={(v) => `${v}%`} />
            <span className="wb-group">
              <Press on={wrap} onClick={() => setWrap(!wrap)}>
                Edges meet
              </Press>
              <Press on={again} onClick={() => setAgain(!again)} title="When nothing new happens, begin again">
                Start over when settled
              </Press>
            </span>
            <span className="wb-group act-choice" role="group" aria-label="Patterns">
              {PATTERNS.map((p) => (
                <Press key={p.name} onClick={() => put(patternLife(W, H, p.rows))}>
                  {p.name}
                </Press>
              ))}
            </span>
          </>
        }
      >
        <span className="wb-group">
          <Press onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Play'}</Press>
          <Press
            onClick={() => {
              setPlaying(false);
              step();
              redraw((n) => n + 1);
            }}
          >
            Step
          </Press>
        </span>
        <span className="wb-group">
          <Press onClick={() => put(randomLife(W, H, newSeed(), density / 100))}>⚄ Random</Press>
          <Press
            onClick={() => {
              setPlaying(false);
              put(emptyLife(W, H));
            }}
          >
            Clear
          </Press>
        </span>
      </Controls>
      <Says>
        Rule {rule}: {RULES.find((r) => r.rule === rule)?.says} Generation {life.current.generation}, {alive(life.current)} alive.
        {open ? ' Drag to draw.' : ''}
      </Says>
    </>
  );
}
