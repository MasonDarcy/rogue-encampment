/** A grapher: y of x, r of theta, or a pair in t, with a slider to change it by. */

import { useMemo, useRef, useState } from 'react';

import { savedFlag, savedNumber, savedText } from '@baseball/shared';

import { readCurve, type Curve } from '../../lib/expr.js';
import { COOL, Controls, FAINT, GROUND, INK, MathText, Press, ROSE, Slider, Stage, WARM, useKeep, wantsMotion, type ActivityProps, type Paint } from './kit.js';

const PRESETS: readonly { name: string; f: string; g?: string; a?: number; span: number; cy?: number; turns?: number }[] = [
  { name: 'Sine', f: 'y = a sin(x)', g: 'cos(x)', a: 2, span: 16 },
  { name: 'Bell curve', f: 'y = e^(-x^2/2)/sqrt(2pi)', span: 8, cy: 0.5 },
  { name: 'sin(x)/x', f: 'y = 4 sin(a x)/x', a: 2, span: 24 },
  { name: 'Cubic', f: 'y = x^3 - a x', a: 2, span: 8 },
  { name: 'Rose', f: 'r = 3 cos(a theta)', a: 4, span: 10, turns: 2 },
  { name: 'Cardioid', f: 'r = a(1 - sin(theta))', a: 2, span: 11, cy: -2 },
  { name: 'Spiral', f: 'r = a theta', a: 0.2, span: 22, turns: 6 },
  { name: 'Butterfly', f: 'r = e^sin(theta) - 2cos(4theta) + sin((2theta - pi)/24)^5', span: 12, turns: 12 },
  { name: 'Lissajous', f: 'x = 4sin(3t); y = 3sin(a t)', a: 2, span: 12 },
  { name: 'Heart', f: 'x = 16sin(t)^3; y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)', span: 50, cy: -2 },
  { name: 'Spirograph', f: 'x = 5cos(t) + 2cos(5t/a); y = 5sin(t) - 2sin(5t/a)', a: 2, span: 20, turns: 2 },
];
const LINE = 110;

/** A tidy distance between grid lines: 1, 2 or 5 times a power of ten. */
function tidy(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough));
  const n = rough / power;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * power;
}
const short = (v: number): string => String(Number(v.toPrecision(4)));

export function GraphActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const first = PRESETS[0]!;
  const [f, setF] = useState(() => savedText(initial, 'f', first.f).slice(0, LINE * 2));
  const [g, setG] = useState(() => savedText(initial, 'g', first.g ?? '').slice(0, LINE * 2));
  const [a, setA] = useState(() => savedNumber(initial, 'a', first.a ?? 1, -10, 10));
  const [span, setSpan] = useState(() => savedNumber(initial, 'span', first.span, 1e-4, 1e6));
  const [cx, setCx] = useState(() => savedNumber(initial, 'cx', 0, -1e7, 1e7));
  const [cy, setCy] = useState(() => savedNumber(initial, 'cy', 0, -1e7, 1e7));
  const [turns, setTurns] = useState(() => savedNumber(initial, 'turns', 1, 1, 12));
  const [slope, setSlope] = useState(() => savedFlag(initial, 'slope', false));
  const [moving, setMoving] = useState(() => savedFlag(initial, 'moving', false) && wantsMotion());
  const [spot, setSpot] = useState<[number, number] | null>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);
  /** The slider, while it is moving by itself, and which way it is going. */
  const sweep = useRef({ a, up: 1, shown: 0 });

  const fCurve = useMemo(() => readCurve(f), [f]);
  const gCurve = useMemo(() => (g.trim() ? readCurve(g) : null), [g]);

  useKeep(keep, () => ({ name: f.slice(0, 36), state: { f, g, a, span, cx, cy, turns, slope, moving } }));

  const curve = (ctx: CanvasRenderingContext2D, c: Curve, at: number, colour: string, w: number, h: number, dashed = false): void => {
    const scale = w / span;
    const px = (x: number): number => w / 2 + (x - cx) * scale;
    const py = (y: number): number => h / 2 - (y - cy) * scale;
    ctx.strokeStyle = colour;
    ctx.lineWidth = Math.max(1.2, w / 420);
    ctx.setLineDash(dashed ? [w / 90, w / 110] : []);
    ctx.beginPath();
    let down = false;
    let last: [number, number] = [0, 0];
    const to = (x: number, y: number): void => {
      const X = px(x);
      const Y = py(y);
      // A gap where there is no value, and where it leaps from one edge to past the other.
      const leaps = down && Math.abs(Y - last[1]) > h * 2;
      if (!Number.isFinite(X) || !Number.isFinite(Y) || leaps) {
        down = false;
        if (!leaps) return;
      }
      const held = Math.max(-h * 4, Math.min(h * 5, Y));
      if (down) ctx.lineTo(X, held);
      else ctx.moveTo(X, held);
      down = true;
      last = [X, Y];
    };
    if (c.kind === 'y') {
      const n = Math.ceil(w * 1.5);
      for (let i = 0; i <= n; i += 1) {
        const x = cx + (i / n - 0.5) * span;
        to(x, c.y({ x, a: at }));
      }
    } else {
      const n = 900 * turns;
      for (let i = 0; i <= n; i += 1) {
        const t = (i / n) * turns * 2 * Math.PI;
        if (c.kind === 'polar') {
          const r = c.r({ theta: t, 'θ': t, a: at });
          to(r * Math.cos(t), r * Math.sin(t));
        } else {
          to(c.x({ t, a: at }), c.y({ t, a: at }));
        }
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const paint: Paint = (ctx, w, h, seconds) => {
    let at = a;
    if (moving) {
      const s = sweep.current;
      s.a += s.up * seconds * 0.8;
      if (s.a > 5) s.up = -1;
      if (s.a < -5) s.up = 1;
      at = s.a;
      s.shown += seconds;
      if (s.shown > 0.1) {
        s.shown = 0;
        setA(Math.round(s.a * 100) / 100);
      }
    }
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, w, h);
    const scale = w / span;
    const gap = tidy(span / 10);
    const numbers = w > 260;
    ctx.font = `${Math.max(9, w / 70)}px system-ui, sans-serif`;
    ctx.lineWidth = 1;
    const tall = (span * h) / w;
    for (let x = Math.ceil((cx - span / 2) / gap) * gap; x <= cx + span / 2; x += gap) {
      const X = w / 2 + (x - cx) * scale;
      const axis = Math.abs(x) < gap / 2;
      ctx.strokeStyle = axis ? 'rgba(233,240,228,0.55)' : FAINT;
      ctx.beginPath();
      ctx.moveTo(X, 0);
      ctx.lineTo(X, h);
      ctx.stroke();
      if (numbers && !axis) {
        ctx.fillStyle = 'rgba(233,240,228,0.6)';
        ctx.fillText(short(x), X + 3, Math.min(h - 5, Math.max(12, h / 2 + cy * scale - 4)));
      }
    }
    for (let y = Math.ceil((cy - tall / 2) / gap) * gap; y <= cy + tall / 2; y += gap) {
      const Y = h / 2 - (y - cy) * scale;
      const axis = Math.abs(y) < gap / 2;
      ctx.strokeStyle = axis ? 'rgba(233,240,228,0.55)' : FAINT;
      ctx.beginPath();
      ctx.moveTo(0, Y);
      ctx.lineTo(w, Y);
      ctx.stroke();
      if (numbers && !axis) {
        ctx.fillStyle = 'rgba(233,240,228,0.6)';
        ctx.fillText(short(y), Math.min(w - 34, Math.max(3, w / 2 - cx * scale + 4)), Y - 3);
      }
    }
    if (gCurve && !('error' in gCurve)) curve(ctx, gCurve, at, COOL, w, h);
    if (!('error' in fCurve)) {
      if (slope && fCurve.kind === 'y') {
        const { y } = fCurve;
        const d = span / 4000;
        curve(ctx, { kind: 'y', y: ({ x, a: s }) => (y({ x: x! + d, a: s! }) - y({ x: x! - d, a: s! })) / (2 * d) }, at, ROSE, w, h, true);
      }
      curve(ctx, fCurve, at, WARM, w, h);
    }
    if (spot) {
      // On the curve, when it is one that has a height everywhere; else just where it is.
      const [x] = spot;
      const y = !('error' in fCurve) && fCurve.kind === 'y' ? fCurve.y({ x, a: at }) : spot[1];
      const X = w / 2 + (x - cx) * scale;
      const Y = h / 2 - (y - cy) * scale;
      if (Number.isFinite(Y)) {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(X, Y, Math.max(3, w / 200), 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = X > w * 0.75 ? 'right' : 'left';
        ctx.font = `${Math.max(11, w / 55)}px system-ui, sans-serif`;
        ctx.fillText(`(${short(x)}, ${short(y)})`, X + (X > w * 0.75 ? -8 : 8), Math.max(14, Math.min(h - 6, Y - 8)));
        ctx.textAlign = 'left';
      }
    }
  };

  const error = 'error' in fCurve ? fCurve.error : gCurve && 'error' in gCurve ? `Second: ${gCurve.error}` : null;
  const zoom = (by: number): void => setSpan(Math.min(1e6, Math.max(1e-4, span * by)));

  return (
    <>
      <Stage
        label={`Graph of ${f}`}
        running={moving}
        open={open}
        onOpen={onOpen}
        paint={paint}
        onPoint={(phase, x, y) => {
          if (phase === 'down') {
            drag.current = { x, y, cx, cy, moved: false };
            return;
          }
          const d = drag.current;
          if (!d) return;
          if (Math.hypot(x - d.x, y - d.y) > 0.015) d.moved = true;
          if (phase === 'move' && d.moved) {
            setCx(d.cx - (x - d.x) * span);
            setCy(d.cy + (y - d.y) * span * 0.7);
          }
          if (phase === 'up') {
            if (!d.moved) setSpot([cx + (x - 0.5) * span, cy - (y - 0.5) * span * 0.7]);
            drag.current = null;
          }
        }}
      />
      <Controls
        more={
          <>
            <label className="act-formula">
              <span>And</span>
              <input value={g} onChange={(e) => setG(e.target.value.slice(0, LINE))} placeholder="a second curve, in blue" spellCheck={false} autoComplete="off" autoCapitalize="off" />
            </label>
            <span className="wb-group">
              <Press on={slope} onClick={() => setSlope(!slope)} title="Its derivative, dashed, for y = …">
                Show its slope
              </Press>
              <Press
                onClick={() => {
                  setCx(0);
                  setCy(0);
                  setSpan(16);
                  setSpot(null);
                }}
              >
                Back to the middle
              </Press>
            </span>
            <Slider label="Turns of θ and t" value={turns} min={1} max={12} step={1} onChange={setTurns} />
            <span className="wb-group act-choice" role="group" aria-label="Curves">
              {PRESETS.map((p) => (
                <Press
                  key={p.name}
                  on={p.f === f}
                  onClick={() => {
                    setF(p.f);
                    setG(p.g ?? '');
                    setA(p.a ?? 1);
                    setSpan(p.span);
                    setCx(0);
                    setCy(p.cy ?? 0);
                    setTurns(p.turns ?? 1);
                    setSpot(null);
                    setMoving(false);
                  }}
                >
                  {p.name}
                </Press>
              ))}
            </span>
          </>
        }
      >
        <label className="act-formula">
          <input
            value={f}
            onChange={(e) => setF(e.target.value.slice(0, LINE))}
            aria-label="Formula"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
        </label>
        <Slider label="a" value={a} min={-5} max={5} step={0.01} onChange={setA} show={(v) => v.toFixed(2)} />
        <span className="wb-group">
          <Press
            onClick={() => {
              sweep.current.a = a;
              setMoving(!moving);
            }}
          >
            {moving ? '❚❚ Hold a' : '▶ Move a'}
          </Press>
          <Press onClick={() => zoom(0.6)} aria-label="Closer">
            +
          </Press>
          <Press onClick={() => zoom(1 / 0.6)} aria-label="Further">
            −
          </Press>
        </span>
      </Controls>
      <div className="act-says">
        {f.split(';').map((line, i) => (
          <span className="act-math" key={i}>
            <MathText text={line} />
          </span>
        ))}
        <span className={error ? 'act-words is-wrong' : 'act-words'}>
          {error ?? (open ? 'Drag to move about, tap for a point. Try r = … or x = …; y = …' : '')}
        </span>
      </div>
    </>
  );
}
