/** The Mandelbrot set and its Julia sets. Tap to go in. */

import { useRef, useState } from 'react';

import { savedChoice, savedFlag, savedNumber } from '@baseball/shared';

import { escape, inBulbs } from '../../lib/number-play.js';
import { Choice, Controls, Press, Says, Slider, Stage, useKeep, type ActivityProps } from './kit.js';

type Palette = 'ember' | 'sea' | 'orchid' | 'paper';
const PALETTES: readonly { id: Palette; name: string }[] = [
  { id: 'ember', name: 'Ember' },
  { id: 'sea', name: 'Sea' },
  { id: 'orchid', name: 'Orchid' },
  { id: 'paper', name: 'Paper' },
];
/** Each palette is three waves, one a colour: where each begins in the cycle. */
const WAVES: Record<Palette, readonly [number, number, number]> = {
  ember: [0.0, 0.1, 0.2],
  sea: [0.55, 0.42, 0.3],
  orchid: [0.15, 0.45, 0.0],
  paper: [0.0, 0.0, 0.0],
};

const PLACES: readonly { name: string; cx: number; cy: number; scale: number }[] = [
  { name: 'Seahorses', cx: -0.7453, cy: 0.1127, scale: 0.0065 },
  { name: 'Elephants', cx: 0.2821, cy: 0.0084, scale: 0.02 },
  { name: 'Spirals', cx: -0.761574, cy: -0.0847596, scale: 0.0015 },
  { name: 'A small copy', cx: -1.7685, cy: 0.0017, scale: 0.03 },
  { name: 'Lightning', cx: -0.1011, cy: 0.9563, scale: 0.02 },
];
const JULIAS: readonly { name: string; jx: number; jy: number }[] = [
  { name: 'Rabbit', jx: -0.1226, jy: 0.7449 },
  { name: 'Dragon', jx: -0.8, jy: 0.156 },
  { name: 'Dendrite', jx: 0, jy: 1 },
  { name: 'Galaxies', jx: -0.7269, jy: 0.1889 },
];
const WIDEST = 5;
/** Past this a number has no more digits to give and the picture turns to blocks. */
const FINEST = 2e-13;

export function FractalActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const [cx, setCx] = useState(() => savedNumber(initial, 'cx', -0.65, -3, 3));
  const [cy, setCy] = useState(() => savedNumber(initial, 'cy', 0, -3, 3));
  const [scale, setScale] = useState(() => savedNumber(initial, 'scale', 3.6, FINEST, WIDEST));
  const [julia, setJulia] = useState(() => savedFlag(initial, 'julia', false));
  const [jx, setJx] = useState(() => savedNumber(initial, 'jx', -0.8, -2, 2));
  const [jy, setJy] = useState(() => savedNumber(initial, 'jy', 0.156, -2, 2));
  const [palette, setPalette] = useState(() => savedChoice(initial, 'palette', PALETTES.map((p) => p.id), 'ember'));
  const [detail, setDetail] = useState(() => savedNumber(initial, 'detail', 1, 1, 6));
  const [busy, setBusy] = useState(true);
  const closer = Number((3.6 / scale).toPrecision(3)).toLocaleString('en');

  useKeep(keep, () => ({
    name: julia ? `Julia ${jx.toFixed(3)}, ${jy.toFixed(3)}` : scale > 2 ? 'Mandelbrot' : `Mandelbrot, ${closer} times closer`,
    state: { cx, cy, scale, julia, jx, jy, palette, detail },
  }));

  const limit = Math.round(Math.min(6000, (140 + 70 * Math.max(0, Math.log2(3.6 / scale))) * detail));
  /** The picture being worked out: a rough pass of big squares, then a fine one. */
  const job = useRef<{ key: string; image: HTMLCanvasElement; pass: number; row: number; done: boolean } | null>(null);

  const work = (w: number, h: number): HTMLCanvasElement => {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    const key = [iw, ih, cx, cy, scale, julia, jx, jy, palette, limit].join();
    if (job.current?.key !== key) {
      const image = document.createElement('canvas');
      image.width = iw;
      image.height = ih;
      // The last picture stays under the new one until it is covered, rather than a blank.
      if (job.current) image.getContext('2d')!.drawImage(job.current.image, 0, 0, iw, ih);
      job.current = { key, image, pass: 0, row: 0, done: false };
    }
    const j = job.current;
    if (j.done) return j.image;
    const ctx = j.image.getContext('2d')!;
    const wave = WAVES[palette];
    const until = performance.now() + 14;
    while (performance.now() < until && !j.done) {
      const size = j.pass === 0 ? 6 : 1;
      const strip = ctx.createImageData(iw, Math.min(size, ih - j.row));
      const data = new Uint32Array(strip.data.buffer);
      for (let x = 0; x < iw; x += size) {
        const re = cx + ((x + size / 2) / iw - 0.5) * scale;
        const im = cy - ((j.row + size / 2) / ih - 0.5) * scale * (ih / iw);
        const n = julia ? escape(re, im, jx, jy, limit) : inBulbs(re, im) ? -1 : escape(0, 0, re, im, limit);
        let colour = 0xff0b0806;
        if (n >= 0) {
          const t = palette === 'paper' ? Math.log(n + 1.5) * 0.22 : Math.log(n + 1.5) * 0.36;
          const part = (at: number): number => Math.round(255 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (t + at)))) & 255;
          colour = 0xff000000 | (part(wave[2]) << 16) | (part(wave[1]) << 8) | part(wave[0]);
        }
        for (let dy = 0; dy < strip.height; dy += 1) {
          for (let dx = 0; dx < size && x + dx < iw; dx += 1) data[dy * iw + x + dx] = colour;
        }
      }
      ctx.putImageData(strip, 0, j.row);
      j.row += size;
      if (j.row >= ih) {
        j.row = 0;
        j.pass += 1;
        j.done = j.pass > 1;
      }
    }
    return j.image;
  };

  const go = (x: number, y: number, s: number): void => {
    setCx(Math.min(3, Math.max(-3, x)));
    setCy(Math.min(3, Math.max(-3, y)));
    setScale(Math.min(WIDEST, Math.max(FINEST, s)));
  };
  const home = (): void => (julia ? go(0, 0, 3.6) : go(-0.65, 0, 3.6));

  return (
    <>
      <Stage
        label={julia ? 'A Julia set' : 'The Mandelbrot set'}
        running={busy}
        open={open}
        onOpen={onOpen}
        paint={(ctx, w, h) => {
          ctx.drawImage(work(w, h), 0, 0, w, h);
          const still = !job.current!.done;
          if (still !== busy) setBusy(still);
        }}
        onPoint={(phase, x, y) => {
          if (phase === 'down') go(cx + (x - 0.5) * scale * 0.7, cy - (y - 0.5) * scale * 0.7 * 0.7, scale * 0.4);
        }}
      />
      <Controls
        more={
          <>
            <Choice label="Colours" value={palette} options={PALETTES} onChange={setPalette} />
            <Slider label="Detail" value={detail} min={1} max={6} step={1} onChange={setDetail} show={() => `${limit} steps`} />
            {julia && (
              <>
                <Slider label="c, across" value={jx} min={-1.5} max={1.5} step={0.001} onChange={setJx} show={(v) => v.toFixed(3)} />
                <Slider label="c, up" value={jy} min={-1.5} max={1.5} step={0.001} onChange={setJy} show={(v) => v.toFixed(3)} />
              </>
            )}
            <span className="wb-group act-choice" role="group" aria-label="Places">
              {julia
                ? JULIAS.map((p) => (
                    <Press
                      key={p.name}
                      onClick={() => {
                        setJx(p.jx);
                        setJy(p.jy);
                        go(0, 0, 3.6);
                      }}
                    >
                      {p.name}
                    </Press>
                  ))
                : PLACES.map((p) => (
                    <Press key={p.name} onClick={() => go(p.cx, p.cy, p.scale)}>
                      {p.name}
                    </Press>
                  ))}
            </span>
          </>
        }
      >
        <span className="wb-group">
          <Press onClick={() => go(cx, cy, scale * 0.5)}>+ In</Press>
          <Press onClick={() => go(cx, cy, scale * 2)}>− Out</Press>
          <Press onClick={home}>Start</Press>
        </span>
        <span className="wb-group">
          {julia ? (
            <Press
              onClick={() => {
                setJulia(false);
                go(-0.65, 0, 3.6);
              }}
            >
              Mandelbrot
            </Press>
          ) : (
            <Press
              title="The Julia set of the point in the middle"
              onClick={() => {
                // From far out the middle is inside the set, whose Julia sets are mostly plain.
                if (scale < 1) {
                  setJx(Math.min(2, Math.max(-2, cx)));
                  setJy(Math.min(2, Math.max(-2, cy)));
                }
                setJulia(true);
                go(0, 0, 3.6);
              }}
            >
              Its Julia set
            </Press>
          )}
        </span>
      </Controls>
      <Says math={['z_(n+1) = z_n^2 + c']}>
        {julia ? `c = ${jx.toFixed(3)} ${jy < 0 ? '−' : '+'} ${Math.abs(jy).toFixed(3)}i. ` : ''}
        {scale < 3 ? `${closer} times closer. ` : ''}
        {open ? 'Tap to go in.' : ''}
      </Says>
    </>
  );
}
