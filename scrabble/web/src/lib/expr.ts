/**
 * Formulas as somebody would type them, made into something to plot.
 *
 * Read here rather than handed to the browser to run: a formula is text from a box, and
 * nothing typed into a box is ever run as code. Each piece becomes a small function, so
 * plotting a few thousand points is quick.
 *
 * The rules match how the same text is set out (math-text.ts), which is what makes the
 * picture of the formula a promise about the curve: powers bind tightest and to the right,
 * -x^2 is -(x^2), and a product without a sign, as in 2x, is an ordinary product, so 1/2x
 * is half of x. A function takes brackets: sin(x).
 */

export type Env = Readonly<Record<string, number>>;
export type Compiled = (env: Env) => number;

const CONSTANTS: ReadonlyMap<string, number> = new Map([
  ['pi', Math.PI], ['π', Math.PI], ['e', Math.E], ['tau', 2 * Math.PI], ['phi', (1 + Math.sqrt(5)) / 2],
]);
const FUNCTIONS: ReadonlyMap<string, (v: number) => number> = new Map([
  ['sin', Math.sin], ['cos', Math.cos], ['tan', Math.tan],
  ['sec', (v: number) => 1 / Math.cos(v)], ['csc', (v: number) => 1 / Math.sin(v)], ['cot', (v: number) => 1 / Math.tan(v)],
  ['asin', Math.asin], ['acos', Math.acos], ['atan', Math.atan],
  ['sinh', Math.sinh], ['cosh', Math.cosh], ['tanh', Math.tanh],
  ['exp', Math.exp], ['ln', Math.log], ['log', Math.log10], ['sqrt', Math.sqrt], ['cbrt', Math.cbrt],
  ['abs', Math.abs], ['floor', Math.floor], ['ceil', Math.ceil], ['round', Math.round], ['sign', Math.sign],
]);

type Token = { k: 'num'; v: number } | { k: 'name' | 'op'; s: string };

/** No name is longer than this, so nothing longer is looked for. */
const LONGEST = 8;

class Unreadable extends Error {}

/**
 * A run of letters as the names in it: "ax" is a times x, "xsin" is x times sin. Worked out
 * from the end back, once for each place it could be cut, because trying every way of
 * cutting a long run would hang the page on it.
 */
function names(word: string, variables: ReadonlySet<string>): string[] {
  const letters = [...word];
  const known = (w: string): boolean => variables.has(w) || CONSTANTS.has(w) || FUNCTIONS.has(w);
  /** The longest name that can start at each place, with the rest still readable; 0 if none. */
  const best = new Array<number>(letters.length + 1).fill(0);
  for (let i = letters.length - 1; i >= 0; i -= 1) {
    for (let n = Math.min(LONGEST, letters.length - i); n > 0; n -= 1) {
      if (known(letters.slice(i, i + n).join('')) && (i + n === letters.length || best[i + n]! > 0)) {
        best[i] = n;
        break;
      }
    }
  }
  if (best[0] === 0) throw new Unreadable(`“${word.slice(0, 20)}” is not something I know`);
  const out: string[] = [];
  for (let i = 0; i < letters.length; i += best[i]!) out.push(letters.slice(i, i + best[i]!).join(''));
  return out;
}

function tokens(source: string, variables: ReadonlySet<string>): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    const space = /^\s+/.exec(rest);
    if (space) {
      i += space[0].length;
      continue;
    }
    const num = /^(?:\d+\.?\d*|\.\d+)/.exec(rest);
    if (num) {
      out.push({ k: 'num', v: Number(num[0]) });
      i += num[0].length;
      continue;
    }
    const word = /^\p{L}+/u.exec(rest);
    if (word) {
      for (const s of names(word[0], variables)) out.push({ k: 'name', s });
      i += word[0].length;
      continue;
    }
    if (rest.startsWith('**')) {
      out.push({ k: 'op', s: '^' });
      i += 2;
      continue;
    }
    const typed = String.fromCodePoint(rest.codePointAt(0)!);
    const s = ({ '−': '-', '·': '*', '×': '*', '÷': '/', '[': '(', ']': ')', '{': '(', '}': ')' } as Record<string, string>)[typed] ?? typed;
    if (!'+-*/^()|'.includes(s)) throw new Unreadable(`“${typed}” is not something I know`);
    out.push({ k: 'op', s });
    i += typed.length;
  }
  return out;
}

const MAX_LENGTH = 200;

/** The formula ready to work out, or why it cannot be read, in words for the person typing. */
export function compile(source: string, variables: readonly string[]): { run: Compiled } | { error: string } {
  try {
    if (source.length > MAX_LENGTH) throw new Unreadable('That is too long');
    const known = new Set(variables);
    const list = tokens(source, known);
    if (list.length === 0) throw new Unreadable('Type a formula');
    let at = 0;
    const op = (s: string): boolean => {
      const t = list[at];
      return t?.k === 'op' && t.s === s;
    };
    const need = (s: string): void => {
      if (!op(s)) throw new Unreadable(`There is a ${s} missing`);
      at += 1;
    };
    /** Inside |…|, a bar closes rather than opens. */
    let bars = 0;

    const sum = (): Compiled => {
      let left = product();
      while (op('+') || op('-')) {
        const minus = op('-');
        at += 1;
        const l = left;
        const r = product();
        left = minus ? (e) => l(e) - r(e) : (e) => l(e) + r(e);
      }
      return left;
    };
    const starts = (): boolean => {
      const t = list[at];
      if (!t) return false;
      return t.k !== 'op' || t.s === '(' || (t.s === '|' && bars === 0);
    };
    const product = (): Compiled => {
      let left = signed();
      for (;;) {
        const l = left;
        if (op('*')) {
          at += 1;
          const r = signed();
          left = (e) => l(e) * r(e);
        } else if (op('/')) {
          at += 1;
          const r = signed();
          left = (e) => l(e) / r(e);
        } else if (starts()) {
          const r = power();
          left = (e) => l(e) * r(e);
        } else {
          return left;
        }
      }
    };
    const signed = (): Compiled => {
      if (op('-')) {
        at += 1;
        const v = signed();
        return (e) => -v(e);
      }
      if (op('+')) {
        at += 1;
        return signed();
      }
      return power();
    };
    const raised = (base: Compiled): Compiled => {
      if (!op('^')) return base;
      at += 1;
      const to = signed();
      return (e) => Math.pow(base(e), to(e));
    };
    const power = (): Compiled => raised(atom());
    const atom = (): Compiled => {
      const t = list[at];
      if (!t) throw new Unreadable('It stops part way');
      at += 1;
      if (t.k === 'num') return () => t.v;
      if (t.k === 'name') {
        if (known.has(t.s)) return (e) => e[t.s] ?? NaN;
        const constant = CONSTANTS.get(t.s);
        if (constant !== undefined) return () => constant;
        const f = FUNCTIONS.get(t.s)!;
        // sin^2(x), as it is written, is the square of sin(x).
        let to: Compiled | null = null;
        if (op('^')) {
          at += 1;
          to = op('-') ? signed() : atom();
        }
        if (!op('(')) throw new Unreadable(`${t.s} needs brackets: ${t.s}(x)`);
        at += 1;
        const was = bars;
        bars = 0;
        const of = sum();
        bars = was;
        need(')');
        const p = to;
        return p ? (e) => Math.pow(f(of(e)), p(e)) : (e) => f(of(e));
      }
      if (t.s === '(') {
        const was = bars;
        bars = 0;
        const of = sum();
        bars = was;
        need(')');
        return of;
      }
      if (t.s === '|' && bars === 0) {
        bars = 1;
        const of = sum();
        bars = 0;
        need('|');
        return (e) => Math.abs(of(e));
      }
      throw new Unreadable(`I did not expect “${t.s}” there`);
    };

    const run = sum();
    if (at < list.length) {
      const t = list[at]!;
      throw new Unreadable(t.k === 'op' ? `I did not expect “${t.s}” there` : 'I could not read all of that');
    }
    return { run };
  } catch (err) {
    return { error: err instanceof Unreadable ? err.message : 'I could not read that' };
  }
}

export type Curve =
  | { kind: 'y'; y: Compiled }
  | { kind: 'polar'; r: Compiled }
  | { kind: 'parametric'; x: Compiled; y: Compiled };

/**
 * A curve from a line of text: "sin(x)" or "y = sin(x)"; "r = cos(4 theta)"; or a pair,
 * "x = cos(t); y = sin(t)". `a` is the slider's, in all of them.
 */
export function readCurve(source: string): Curve | { error: string } {
  const parts = source.split(';').map((p) => p.trim()).filter(Boolean);
  const split = (part: string): [string, string] => {
    const m = /^\s*([\p{L}]+)\s*=\s*(.*)$/u.exec(part);
    return m ? [m[1]!.toLowerCase(), m[2]!] : ['', part];
  };
  if (parts.length === 2) {
    const named = new Map(parts.map(split));
    const x = named.get('x');
    const y = named.get('y');
    if (x === undefined || y === undefined) return { error: 'A pair is x = …; y = …, both in t' };
    const cx = compile(x, ['t', 'a']);
    const cy = compile(y, ['t', 'a']);
    if ('error' in cx) return cx;
    if ('error' in cy) return cy;
    return { kind: 'parametric', x: cx.run, y: cy.run };
  }
  if (parts.length !== 1) return { error: 'Type a formula' };
  const [name, body] = split(parts[0]!);
  if (name === 'r') {
    const c = compile(body, ['theta', 'θ', 'a']);
    return 'error' in c ? c : { kind: 'polar', r: c.run };
  }
  if (name === '' || name === 'y') {
    const c = compile(body, ['x', 'a']);
    return 'error' in c ? c : { kind: 'y', y: c.run };
  }
  return { error: 'Start with y = …, r = …, or x = …; y = …' };
}
