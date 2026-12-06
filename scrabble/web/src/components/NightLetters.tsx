/**
 * The night scriptorium: what lives on the lawn in a Wordsmith game.
 *
 * Loose letters drift about in the dark like moths, glowing faintly and guttering, with
 * a few fireflies among them. When somebody plays a word, its letters come up off the
 * board and float away to join them: in a game scored by the words, the words are what
 * haunts the place. Drawn on one canvas under the board, like the stream, so it shows
 * only in the open ground around it.
 *
 * With reduced motion asked for, it is a still: the letters where they are, and a new
 * word's letters simply appear.
 */

import { useEffect, useRef } from 'react';

import type { ScrabbleMove } from '@baseball/shared';

/** Pale gold, ghost green, lilac: candlelight, marsh light, and something stranger. */
const HUES = ['246, 231, 168', '189, 245, 208', '217, 200, 255'];
/** Letters as they turn up in English, so the drifting ones read like spilled type. */
const COMMON = 'EEEEEEAAAARRRIIIOOOTTTNNNSSSLLCCUUDDPMHGBFYWKVXZJQ';

interface Wisp {
  letter: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: string;
  phase: number;
  /** Seconds old, for a word's letters rising and then settling into the drift. */
  age: number;
  rising: boolean;
}

interface Fly {
  x: number;
  y: number;
  phase: number;
  speed: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function wisp(w: number, h: number, letter?: string): Wisp {
  return {
    letter: letter ?? COMMON[Math.floor(Math.random() * COMMON.length)]!,
    x: rand(0, w),
    y: rand(h * 0.08, h),
    vx: rand(-6, 6),
    vy: rand(-4, 4),
    size: rand(10, 17),
    hue: HUES[Math.floor(Math.random() * HUES.length)]!,
    phase: rand(0, Math.PI * 2),
    age: 0,
    rising: false,
  };
}

export function NightLetters({ history }: { history: readonly ScrabbleMove[] }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const wisps = useRef<Wisp[]>([]);
  const flies = useRef<Fly[]>([]);
  const heard = useRef<number | null>(null);
  const still = useRef(false);
  const draw = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;

    const fit = () => {
      const box = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = box.width;
      h = box.height;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // As many as the lawn has room for, so a phone is not crowded and a wide screen not bare.
      const want = Math.max(10, Math.min(28, Math.round((w * h) / 20000)));
      while (wisps.current.length < want) wisps.current.push(wisp(w, h));
      wisps.current.length = Math.min(wisps.current.length, want + 14);
      while (flies.current.length < 12) flies.current.push({ x: rand(0, w), y: rand(0, h), phase: rand(0, 9), speed: rand(0.6, 1.4) });
    };

    const paint = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flies.current) {
        const blink = Math.max(0, Math.sin(t * f.speed + f.phase));
        if (blink < 0.05) continue;
        ctx.fillStyle = `rgba(214, 255, 160, ${0.75 * blink})`;
        ctx.shadowColor = 'rgba(214, 255, 160, 0.9)';
        ctx.shadowBlur = 6 * blink;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const s of wisps.current) {
        // Guttering, like a candle: mostly dim, now and then flaring.
        const flicker = 0.5 + 0.5 * Math.sin(t * 1.3 + s.phase) * Math.sin(t * 0.37 + s.phase * 2);
        const fresh = s.rising ? Math.max(0, 1 - s.age / 4) : 0;
        const alpha = Math.min(0.95, 0.18 + 0.4 * flicker + 0.5 * fresh);
        ctx.font = `italic 600 ${s.size + fresh * 8}px Georgia, 'Times New Roman', serif`;
        ctx.fillStyle = `rgba(${s.hue}, ${alpha})`;
        ctx.shadowColor = `rgba(${s.hue}, ${Math.min(1, alpha + 0.2)})`;
        ctx.shadowBlur = 8 + fresh * 10;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(Math.sin(t * 0.5 + s.phase) * 0.25);
        ctx.fillText(s.letter, 0, 0);
        ctx.restore();
      }
      ctx.shadowBlur = 0;
    };

    let last = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      for (const s of wisps.current) {
        s.age += dt;
        if (s.rising && s.age > 4) s.rising = false;
        // A slow wander, a moth's: the heading turns gently and never quite settles.
        s.vx += Math.sin(t * 0.7 + s.phase) * 3 * dt;
        s.vy += Math.cos(t * 0.53 + s.phase * 1.7) * 3 * dt - (s.rising ? 9 * dt : 0);
        const speed = Math.hypot(s.vx, s.vy);
        const top = s.rising ? 40 : 10;
        if (speed > top) {
          s.vx *= top / speed;
          s.vy *= top / speed;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        // Round the edges rather than off them: what drifts out one side comes back.
        if (s.x < -20) s.x = w + 20;
        if (s.x > w + 20) s.x = -20;
        if (s.y < -20) s.y = h + 10;
        if (s.y > h + 20) s.y = -10;
      }
      for (const f of flies.current) {
        f.x += Math.sin(t * 0.8 + f.phase) * 8 * dt;
        f.y += Math.cos(t * 0.6 + f.phase) * 6 * dt;
      }
      paint(t);
      frame = requestAnimationFrame(step);
    };

    fit();
    draw.current = () => paint(performance.now() / 1000);
    const watch = new ResizeObserver(() => {
      fit();
      if (still.current) draw.current?.();
    });
    watch.observe(el);
    if (still.current) paint(0);
    else frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      draw.current = null;
    };
  }, []);

  // A word played: its letters rise off the board and join the drift.
  useEffect(() => {
    if (heard.current === null) {
      heard.current = history.length;
      return;
    }
    const fresh = history.slice(heard.current);
    heard.current = history.length;
    const el = canvas.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    for (const move of fresh) {
      if (move.kind !== 'play' || move.words.length === 0) continue;
      const word = move.words.reduce((a, b) => (b.length > a.length ? b : a));
      const x0 = rand(width * 0.3, width * 0.7);
      [...word].forEach((letter, i) => {
        const s = wisp(width, height, letter);
        s.x = x0 + (i - word.length / 2) * 14;
        s.y = height * 0.55;
        s.vx = rand(-8, 8);
        s.vy = rand(-30, -18);
        s.rising = true;
        s.size = 15;
        wisps.current.push(s);
      });
      // The oldest drift off for good, so the lawn does not fill up over a long game.
      const extra = wisps.current.length - 42;
      if (extra > 0) wisps.current.splice(0, extra);
    }
    if (still.current) draw.current?.();
  }, [history]);

  return <canvas ref={canvas} className="night-letters" aria-hidden="true" />;
}
