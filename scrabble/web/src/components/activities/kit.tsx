/**
 * What every activity is made from: a stage to draw on, and the buttons and sliders under
 * it.
 *
 * An activity is a component given a saved state to begin from, which keeps a way of
 * taking that state back out of it (`keep`). Saving, loading, picking up where it was
 * left, and moving between small and opened are all the panel's (Activities.tsx), so an
 * activity only has to know its own mathematics.
 */

import { createElement, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';

import type { SavedState } from '@baseball/shared';

import { readMath, type MathNode } from '../../lib/math-text.js';

export interface Snapshot {
  state: SavedState;
  /** What a save of it is called until somebody renames it. */
  name: string;
}

export interface ActivityProps {
  initial: SavedState;
  /** Opened over the page. Small, a tap anywhere opens it, so only then is it touched. */
  open: boolean;
  onOpen: () => void;
  keep: MutableRefObject<(() => Snapshot) | null>;
}

/** Leave the panel a way to take this activity's state, kept current with every render. */
export function useKeep(keep: ActivityProps['keep'], take: () => Snapshot): void {
  useEffect(() => {
    keep.current = take;
  });
  useEffect(
    () => () => {
      keep.current = null;
    },
    [keep],
  );
}

export const INK = '#e9f0e4';
export const GROUND = '#0f1512';
export const FAINT = 'rgba(233, 240, 228, 0.16)';
export const WARM = '#f3c14b';
export const COOL = '#6cc4e8';
export const LEAF = '#7fd08a';
export const ROSE = '#f0788c';

/** Somebody who has asked for less motion gets it still, with the play button there to press. */
export const wantsMotion = (): boolean => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number, seconds: number) => void;

/**
 * A canvas the shape of the board, repainted every frame while `running` and once for
 * every change when not. Off the screen, or in a hidden tab, it does nothing at all: it
 * is an ornament on a page people leave open all day.
 */
export function Stage({
  paint,
  running,
  open,
  onOpen,
  onPoint,
  label,
}: {
  paint: Paint;
  running: boolean;
  open: boolean;
  onOpen: () => void;
  /** Touched while opened, at shares of the width and height. */
  onPoint?: (phase: 'down' | 'move' | 'up', x: number, y: number) => void;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const paintRef = useRef(paint);
  paintRef.current = paint;
  const [seen, setSeen] = useState(true);
  const pointer = useRef<number | null>(null);

  const once = (seconds: number): void => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || el.width === 0) return;
    const ratio = el.width / Math.max(1, el.clientWidth);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintRef.current(ctx, el.clientWidth, el.clientHeight, seconds);
  };
  const onceRef = useRef(once);
  onceRef.current = once;

  useEffect(() => {
    const el = canvas.current!;
    const size = (): void => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(el.clientWidth * ratio);
      const h = Math.round(el.clientHeight * ratio);
      if (w === 0 || h === 0 || (el.width === w && el.height === h)) return;
      el.width = w;
      el.height = h;
      onceRef.current(0);
    };
    size();
    const resized = new ResizeObserver(size);
    resized.observe(el);
    const scrolled = new IntersectionObserver(([entry]) => setSeen(entry?.isIntersecting ?? true));
    scrolled.observe(el);
    return () => {
      resized.disconnect();
      scrolled.disconnect();
    };
  }, []);

  // Still: painted again for whatever changed.
  useEffect(() => {
    if (!running) onceRef.current(0);
  });

  useEffect(() => {
    if (!running || !seen) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number): void => {
      // A tab left and come back to carries on from where it was, and does not catch up.
      onceRef.current(Math.min(0.05, Math.max(0, (now - last) / 1000)));
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, seen]);

  const point = (phase: 'down' | 'move' | 'up', e: React.PointerEvent): void => {
    const box = canvas.current!.getBoundingClientRect();
    onPoint!(phase, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  };

  const live = open && onPoint !== undefined;
  return (
    <div
      className={live ? 'wb-surface act-stage is-live' : open ? 'wb-surface act-stage is-open-stage' : 'wb-surface act-stage'}
      onClick={open ? undefined : onOpen}
      onPointerDown={(e) => {
        if (!live || pointer.current !== null || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        pointer.current = e.pointerId;
        point('down', e);
      }}
      onPointerMove={(e) => {
        if (live && pointer.current === e.pointerId) point('move', e);
      }}
      onPointerUp={(e) => {
        if (pointer.current !== e.pointerId) return;
        pointer.current = null;
        if (live) point('up', e);
      }}
      onPointerCancel={() => {
        pointer.current = null;
      }}
    >
      <canvas ref={canvas} role="img" aria-label={label} />
    </div>
  );
}

// ---- the controls ----------------------------------------------------------------------

export function Press({
  on,
  children,
  ...rest
}: { on?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...(on === undefined ? {} : { 'aria-pressed': on })} {...rest}>
      {children}
    </button>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  show,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  show?: (v: number) => string;
}) {
  return (
    <label className="act-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{show ? show(value) : String(value)}</output>
    </label>
  );
}

export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { id: T; name: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <span className="wb-group act-choice" role="group" aria-label={label}>
      {options.map(({ id, name }) => (
        <Press key={id} on={value === id} onClick={() => onChange(id)}>
          {name}
        </Press>
      ))}
    </span>
  );
}

/** The few buttons always there, and the rest in a drawer that opens under them. */
export function Controls({ children, more }: { children: ReactNode; more?: ReactNode }) {
  const [out, setOut] = useState(false);
  return (
    <div className="act-controls">
      <div className="wb-tools">
        {children}
        {more && (
          <Press on={out} aria-expanded={out} onClick={() => setOut(!out)} title="More to play with">
            ⚙ Settings
          </Press>
        )}
      </div>
      {more && out && <div className="act-more">{more}</div>}
    </div>
  );
}

// ---- mathematics, set out -----------------------------------------------------------------

/** One MathML element. React 18's types do not know them, though React itself does. */
const el = (name: string, key: number | undefined, ...children: ReactNode[]): ReactNode =>
  createElement(name, key === undefined ? null : { key }, ...children);

const BIG = new Set(['∑', '∏']);

function mathOf(node: MathNode, key?: number): ReactNode {
  switch (node.t) {
    case 'num':
      return el('mn', key, node.s);
    case 'id':
      return el('mi', key, node.s);
    case 'op':
      return el('mo', key, node.s);
    case 'text':
      // A word stands clear of its neighbours: "a sin(x)" set close reads as "asin(x)".
      return el(
        'mrow',
        key,
        createElement('mspace', { width: '0.17em' }),
        el('mtext', undefined, node.s),
        createElement('mspace', { width: '0.17em' }),
      );
    case 'row':
      return el('mrow', key, node.of.map((n, i) => mathOf(n, i)));
    case 'group':
      return el('mrow', key, node.open ? el('mo', undefined, node.open) : null, mathOf(node.of), node.close ? el('mo', undefined, node.close) : null);
    case 'frac':
      return el('mfrac', key, mathOf(node.top), mathOf(node.bottom));
    case 'binom':
      return el(
        'mrow',
        key,
        el('mo', undefined, '('),
        createElement('mfrac', { linethickness: '0' }, mathOf(node.top), mathOf(node.bottom)),
        el('mo', undefined, ')'),
      );
    case 'root':
      return el('msqrt', key, mathOf(node.of));
    case 'script': {
      // A sum carries its limits under and over it; everything else, beside it.
      const limits = node.base.t === 'op' && BIG.has(node.base.s);
      const base = mathOf(node.base);
      if (node.sub && node.sup) return el(limits ? 'munderover' : 'msubsup', key, base, mathOf(node.sub), mathOf(node.sup));
      if (node.sub) return el(limits ? 'munder' : 'msub', key, base, mathOf(node.sub));
      return el(limits ? 'mover' : 'msup', key, base, node.sup ? mathOf(node.sup) : null);
    }
  }
}

/** Typed mathematics, set out. Each piece is a text child, so it is never markup. */
export const MathText = ({ text }: { text: string }) =>
  createElement('math', { displaystyle: 'true' }, mathOf(readMath(text)));

/** What is going on, under the stage: the equations, and whatever the numbers are just now. */
export function Says({ math, children }: { math?: readonly string[]; children?: ReactNode }) {
  return (
    <div className="act-says">
      {math?.map((line) => (
        <span className="act-math" key={line}>
          <MathText text={line} />
        </span>
      ))}
      {children !== undefined && <span className="act-words">{children}</span>}
    </div>
  );
}
