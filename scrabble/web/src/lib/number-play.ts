/**
 * The arithmetic behind the number activities: the prime spiral, the falling balls, the
 * circles that add up to a wave, and the systems that never repeat.
 */

/** How far round Ulam's spiral a square is, the middle being 0: right, then up, then left. */
export function spiralIndex(x: number, y: number): number {
  const k = Math.max(Math.abs(x), Math.abs(y));
  if (k === 0) return 0;
  const first = (2 * k - 1) ** 2;
  if (x === k && y > -k) return first + (y + k - 1);
  if (y === k) return first + 2 * k + (k - 1 - x);
  if (x === -k) return first + 4 * k + (k - 1 - y);
  return first + 6 * k + (x + k - 1);
}

/** Which of 0..limit are prime, as ones. */
export function sieve(limit: number): Uint8Array {
  const prime = new Uint8Array(limit + 1).fill(1);
  prime[0] = 0;
  if (limit >= 1) prime[1] = 0;
  for (let p = 2; p * p <= limit; p += 1) {
    if (prime[p]) for (let m = p * p; m <= limit; m += p) prime[m] = 0;
  }
  return prime;
}

/** A number as its primes and their powers: 360 is 2^3 * 3^2 * 5. */
export function factors(n: number): [number, number][] {
  const out: [number, number][] = [];
  let left = n;
  for (let p = 2; p * p <= left; p += 1) {
    let power = 0;
    while (left % p === 0) {
      left /= p;
      power += 1;
    }
    if (power > 0) out.push([p, power]);
  }
  if (left > 1) out.push([left, 1]);
  return out;
}

/** The chance of each number of rights in `rows` bounces, when right has chance p. */
export function binomial(rows: number, p: number): number[] {
  let line = [1];
  for (let i = 0; i < rows; i += 1) {
    const next = new Array<number>(line.length + 1).fill(0);
    line.forEach((v, k) => {
      next[k]! += v * (1 - p);
      next[k + 1]! += v * p;
    });
    line = next;
  }
  return line;
}

export type Wave = 'square' | 'saw' | 'triangle';

/** The nth circle of a wave: how many times round for each one of the wave, and how big. */
export function circleOf(wave: Wave, n: number): { turns: number; size: number } {
  if (wave === 'square') return { turns: 2 * n - 1, size: 4 / (Math.PI * (2 * n - 1)) };
  if (wave === 'saw') return { turns: n, size: ((n % 2 === 1 ? 1 : -1) * 2) / (Math.PI * n) };
  const k = 2 * n - 1;
  return { turns: k, size: ((n % 2 === 1 ? 1 : -1) * 8) / (Math.PI ** 2 * k ** 2) };
}

export type Point3 = readonly [number, number, number];

/** A number in the equations that can be turned. */
export interface Knob {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

export interface Attractor {
  name: string;
  knobs: readonly Knob[];
  /** The equations, as math-text reads them. */
  says: (k: readonly number[]) => string[];
  flow: (p: Point3, k: readonly number[]) => Point3;
  start: Point3;
  step: number;
  /** Where its middle is, and how far it reaches from there, for fitting it in the picture. */
  middle: Point3;
  reach: number;
}

/** A number as it is written in an equation: no tail of noughts. */
const n2 = (v: number | undefined): string => String(Number((v ?? 0).toFixed(3)));

export const ATTRACTORS: readonly Attractor[] = [
  {
    name: 'Lorenz',
    knobs: [
      { name: 'σ', value: 10, min: 1, max: 20, step: 0.5 },
      { name: 'ρ', value: 28, min: 0, max: 60, step: 0.5 },
      { name: 'β', value: 2.667, min: 0.2, max: 6, step: 0.001 },
    ],
    says: ([s, r, b]) => [`dx/dt = ${n2(s)}(y - x)`, `dy/dt = x(${n2(r)} - z) - y`, `dz/dt = x y - ${n2(b)} z`],
    flow: ([x, y, z], [s, r, b]) => [s! * (y - x), x * (r! - z) - y, x * y - b! * z],
    start: [1, 1, 20],
    step: 0.006,
    middle: [0, 0, 25],
    reach: 30,
  },
  {
    name: 'Rössler',
    knobs: [
      { name: 'a', value: 0.2, min: 0.05, max: 0.35, step: 0.005 },
      { name: 'b', value: 0.2, min: 0.05, max: 1, step: 0.01 },
      { name: 'c', value: 5.7, min: 1, max: 14, step: 0.1 },
    ],
    says: ([a, b, c]) => ['dx/dt = -y - z', `dy/dt = x + ${n2(a)} y`, `dz/dt = ${n2(b)} + z(x - ${n2(c)})`],
    flow: ([x, y, z], [a, b, c]) => [-y - z, x + a! * y, b! + z * (x - c!)],
    start: [1, 1, 0],
    step: 0.03,
    middle: [0, 0, 6],
    reach: 15,
  },
  {
    name: 'Thomas',
    knobs: [{ name: 'b', value: 0.19, min: 0.02, max: 0.4, step: 0.005 }],
    says: ([b]) => [`dx/dt = sin(y) - ${n2(b)} x`, `dy/dt = sin(z) - ${n2(b)} y`, `dz/dt = sin(x) - ${n2(b)} z`],
    flow: ([x, y, z], [b]) => [Math.sin(y) - b! * x, Math.sin(z) - b! * y, Math.sin(x) - b! * z],
    start: [1.1, 1.1, -0.01],
    step: 0.12,
    middle: [0, 0, 0],
    reach: 4.6,
  },
  {
    name: 'Aizawa',
    knobs: [
      { name: 'a', value: 0.95, min: 0.6, max: 1.1, step: 0.01 },
      { name: 'd', value: 3.5, min: 1, max: 6, step: 0.1 },
    ],
    says: ([a, d]) => [
      `dx/dt = x(z - 0.7) - ${n2(d)} y`,
      `dy/dt = ${n2(d)} x + y(z - 0.7)`,
      `dz/dt = 0.6 + ${n2(a)} z - z^3/3 - (x^2 + y^2)(1 + 0.25 z) + 0.1 z x^3`,
    ],
    flow: ([x, y, z], [a, d]) => [
      (z - 0.7) * x - d! * y,
      d! * x + (z - 0.7) * y,
      0.6 + a! * z - z ** 3 / 3 - (x * x + y * y) * (1 + 0.25 * z) + 0.1 * z * x ** 3,
    ],
    start: [0.1, 0, 0],
    step: 0.012,
    middle: [0, 0, 0.6],
    reach: 1.8,
  },
];

/** One step along a flow, by the classical Runge-Kutta rule. */
export function along(flow: (p: Point3) => Point3, p: Point3, h: number): Point3 {
  const go = (k: Point3, f: number): Point3 => [p[0] + k[0] * f, p[1] + k[1] * f, p[2] + k[2] * f];
  const k1 = flow(p);
  const k2 = flow(go(k1, h / 2));
  const k3 = flow(go(k2, h / 2));
  const k4 = flow(go(k3, h));
  return [
    p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    p[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
  ];
}

/**
 * How many steps z goes to z^2 + c before it escapes, smoothed so the colours have no
 * bands; or -1 if it has not escaped in `limit`.
 */
export function escape(zx: number, zy: number, cx: number, cy: number, limit: number): number {
  let x = zx;
  let y = zy;
  for (let n = 0; n < limit; n += 1) {
    const xx = x * x;
    const yy = y * y;
    if (xx + yy > 256) return n + 1 - Math.log2(Math.log(xx + yy) / 2 / Math.LN2);
    y = 2 * x * y + cy;
    x = xx - yy + cx;
  }
  return -1;
}

/** Whether c is in the two big parts of the Mandelbrot set, known without counting. */
export function inBulbs(cx: number, cy: number): boolean {
  const q = (cx - 0.25) ** 2 + cy * cy;
  return q * (q + cx - 0.25) <= 0.25 * cy * cy || (cx + 1) ** 2 + cy * cy <= 0.0625;
}

export type Point2 = readonly [number, number];

/** A drawn line as so many points, evenly spaced along it and back to where it began. */
export function resample(line: readonly Point2[], count: number): Point2[] {
  const loop = [...line, line[0]!];
  const runs = loop.slice(1).map((p, i) => Math.hypot(p[0] - loop[i]![0], p[1] - loop[i]![1]));
  const whole = runs.reduce((a, b) => a + b, 0);
  const out: Point2[] = [];
  let i = 0;
  let before = 0;
  for (let n = 0; n < count; n += 1) {
    const at = (whole * n) / count;
    while (i < runs.length - 1 && before + runs[i]! < at) {
      before += runs[i]!;
      i += 1;
    }
    const part = runs[i]! > 0 ? Math.min(1, (at - before) / runs[i]!) : 0;
    const [a, b] = [loop[i]!, loop[i + 1]!];
    out.push([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]);
  }
  return out;
}

export const packPath = (line: readonly Point2[]): string => line.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' ');

/** The points of a packed line, or null if it is not one. */
export function unpackPath(text: string): Point2[] | null {
  const points = text.split(' ').map((pair) => pair.split(',').map(Number));
  if (points.length < 8 || points.length > 256) return null;
  if (!points.every((p) => p.length === 2 && p.every((v) => Number.isFinite(v) && v >= 0 && v <= 1000))) return null;
  return points as unknown as Point2[];
}

export interface Turning {
  turns: number;
  size: number;
  phase: number;
}

/**
 * The circles that draw a line: its Fourier series, the biggest circles first. The one
 * that does not turn comes before them all, as where the line's middle is.
 */
export function turningsOf(line: readonly Point2[]): [{ x: number; y: number } & Turning, ...Turning[]] {
  const n = line.length;
  const at = (k: number): { re: number; im: number } => {
    let re = 0;
    let im = 0;
    line.forEach(([x, y], i) => {
      const a = (-2 * Math.PI * k * i) / n;
      re += x * Math.cos(a) - y * Math.sin(a);
      im += x * Math.sin(a) + y * Math.cos(a);
    });
    return { re: re / n, im: im / n };
  };
  const middle = at(0);
  const rest: Turning[] = [];
  for (let k = -Math.floor((n - 1) / 2); k <= Math.floor(n / 2); k += 1) {
    if (k === 0) continue;
    const { re, im } = at(k);
    rest.push({ turns: k, size: Math.hypot(re, im), phase: Math.atan2(im, re) });
  }
  rest.sort((a, c) => c.size - a.size);
  return [{ x: middle.re, y: middle.im, turns: 0, size: 0, phase: 0 }, ...rest];
}
