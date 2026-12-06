/** The primes, in Ulam's spiral or in rows. Tap a square to see what the number is made of. */

import { useMemo, useState } from 'react';

import { savedChoice, savedNumber } from '@baseball/shared';

import { factors, sieve, spiralIndex } from '../../lib/number-play.js';
import { Choice, Controls, GROUND, LEAF, Press, ROSE, Says, Slider, Stage, WARM, useKeep, type ActivityProps } from './kit.js';

type Layout = 'spiral' | 'rows';
type Mark = 'none' | 'twins' | 'euler';

const SIZES = [21, 41, 71, 121, 201] as const;

export function PrimesActivity({ initial, open, onOpen, keep }: ActivityProps) {
  const [layout, setLayout] = useState(() => savedChoice<Layout>(initial, 'layout', ['spiral', 'rows'], 'spiral'));
  const [size, setSize] = useState(() => Math.round(savedNumber(initial, 'size', 2, 0, SIZES.length - 1)));
  const [start, setStart] = useState(() => Math.round(savedNumber(initial, 'start', 1, 0, 200)));
  const [across, setAcross] = useState(() => Math.round(savedNumber(initial, 'across', 30, 5, 120)));
  const [mark, setMark] = useState(() => savedChoice<Mark>(initial, 'mark', ['none', 'twins', 'euler'], 'none'));
  const [picked, setPicked] = useState<number | null>(null);

  useKeep(keep, () => ({
    name: layout === 'spiral' ? `Prime spiral from ${start}` : `Primes in rows of ${across}`,
    state: { layout, size, start, across, mark },
  }));

  const cols = layout === 'spiral' ? SIZES[size]! : across;
  const rows = layout === 'spiral' ? Math.round((cols * 0.7 - 1) / 2) * 2 + 1 : Math.max(1, Math.floor(across * 0.7));
  const numberAt = (col: number, row: number): number =>
    start + (layout === 'spiral' ? spiralIndex(col - (cols - 1) / 2, (rows - 1) / 2 - row) : row * cols + col);
  const most = start + cols * cols + 2 * cols + 10;
  const prime = useMemo(() => sieve(most), [most]);
  /** The numbers n^2 + n + 41: prime for every n from 0 to 39, as Euler noticed. */
  const euler = useMemo(() => {
    const set = new Set<number>();
    for (let n = 0; n * n + n + 41 <= most; n += 1) set.add(n * n + n + 41);
    return set;
  }, [most]);

  const says = (n: number): string => {
    if (n < 2) return String(n);
    const parts = factors(n);
    if (parts.length === 1 && parts[0]![1] === 1) return `${n}`;
    return `${n} = ${parts.map(([p, k]) => (k > 1 ? `${p}^${k}` : String(p))).join(' times ')}`;
  };

  return (
    <>
      <Stage
        label="The prime numbers, laid out in a pattern"
        running={false}
        open={open}
        onOpen={onOpen}
        paint={(ctx, w, h) => {
          ctx.fillStyle = GROUND;
          ctx.fillRect(0, 0, w, h);
          const cw = w / cols;
          const ch = h / rows;
          const numbers = cw > 22;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `${Math.floor(Math.min(cw, ch) * 0.36)}px system-ui, sans-serif`;
          for (let row = 0; row < rows; row += 1) {
            for (let col = 0; col < cols; col += 1) {
              const n = numberAt(col, row);
              const is = prime[n] === 1;
              const marked =
                (mark === 'twins' && is && ((n > 1 && prime[n - 2] === 1) || prime[n + 2] === 1)) || (mark === 'euler' && euler.has(n));
              if (is || marked || n === start) {
                ctx.fillStyle = marked ? (is ? ROSE : '#6d3a44') : is ? WARM : '#3c4a42';
                const r = Math.min(cw, ch) * (numbers ? 0.46 : 0.42);
                ctx.beginPath();
                ctx.arc((col + 0.5) * cw, (row + 0.5) * ch, r, 0, Math.PI * 2);
                ctx.fill();
              }
              if (n === picked) {
                ctx.strokeStyle = LEAF;
                ctx.lineWidth = Math.max(1.5, cw * 0.12);
                ctx.strokeRect(col * cw + 1, row * ch + 1, cw - 2, ch - 2);
              }
              if (numbers) {
                ctx.fillStyle = is ? '#1d1a10' : 'rgba(233,240,228,0.45)';
                ctx.fillText(String(n), (col + 0.5) * cw, (row + 0.5) * ch);
              }
            }
          }
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
        }}
        onPoint={(phase, x, y) => {
          if (phase === 'up') return;
          const col = Math.floor(x * cols);
          const row = Math.floor(y * rows);
          if (col >= 0 && row >= 0 && col < cols && row < rows) setPicked(numberAt(col, row));
        }}
      />
      <Controls
        more={
          <>
            <Slider label="Begin at" value={start} min={0} max={200} step={1} onChange={setStart} />
            {layout === 'rows' && <Slider label="Numbers in a row" value={across} min={5} max={120} step={1} onChange={setAcross} />}
            <Choice
              label="Mark"
              value={mark}
              options={[
                { id: 'none', name: 'Just primes' },
                { id: 'twins', name: 'Twin primes' },
                { id: 'euler', name: 'Euler’s n² + n + 41' },
              ]}
              onChange={(m) => {
                setMark(m);
                // From 41 they run in one straight line, which is the thing to see.
                if (m === 'euler') {
                  setLayout('spiral');
                  setStart(41);
                }
              }}
            />
          </>
        }
      >
        <Choice
          label="Layout"
          value={layout}
          options={[
            { id: 'spiral', name: 'Spiral' },
            { id: 'rows', name: 'Rows' },
          ]}
          onChange={setLayout}
        />
        {layout === 'spiral' && (
          <span className="wb-group">
            <Press disabled={size === 0} onClick={() => setSize(size - 1)}>
              + Closer
            </Press>
            <Press disabled={size === SIZES.length - 1} onClick={() => setSize(size + 1)}>
              − Further
            </Press>
          </span>
        )}
      </Controls>
      <Says math={picked === null ? (mark === 'euler' ? ['n^2 + n + 41'] : []) : [says(picked)]}>
        {picked === null
          ? open
            ? 'Tap a square to see what its number is made of.'
            : `${layout === 'spiral' ? 'Counting outward' : 'Counting along'} from ${start}; the primes are gold.`
          : prime[picked] === 1
            ? 'A prime.'
            : ''}
      </Says>
    </>
  );
}
