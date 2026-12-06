/**
 * Mathematics as somebody would type it, read into a tree the whiteboard can set out.
 *
 *   36/364 ~= 9.9%     a fraction            x^2, a_1, x_i^2   powers and subscripts
 *   sqrt(a^2 + b^2)    a root                choose(14, 3)     a binomial
 *   sum_(i=1)^n i      a sum with its limits pi, theta, inf    by name
 *   <= >= != ~= +- ->  * for a raised dot    "in quotes"       words left as words
 *
 * A bracket round the whole top or bottom of a fraction is only there to group it, so it
 * is not drawn. A function and its brackets are one thing, so sin(x)/x is all of sin(x) over
 * x, and e^sin(x) raises all of it; so are f, g and h. A backslash is ignored, so \sqrt{2} and \frac{1}{2} work as well. Nothing
 * is ever an error: what cannot be read as mathematics comes out as what was typed, since
 * the alternative is refusing to draw a half-finished thought.
 */

export type MathNode =
  | { t: 'num' | 'id' | 'op' | 'text'; s: string }
  | { t: 'row'; of: MathNode[] }
  | { t: 'group'; open: string; close: string; of: MathNode }
  | { t: 'frac'; top: MathNode; bottom: MathNode }
  | { t: 'binom'; top: MathNode; bottom: MathNode }
  | { t: 'root'; of: MathNode }
  | { t: 'script'; base: MathNode; sub?: MathNode; sup?: MathNode };

/** Maps rather than objects: "constructor" is a word somebody could type. */
const NAMES: ReadonlyMap<string, string> = new Map(Object.entries({
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ',
  pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω',
  inf: '∞', infinity: '∞',
}));
/** Names that act as operators, which is how the browser knows to space and stretch them. */
const OPERATORS: ReadonlyMap<string, string> = new Map(Object.entries({
  sum: '∑', prod: '∏', int: '∫', times: '×', cdot: '·', div: '÷', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥',
  ne: '≠', neq: '≠', approx: '≈', to: '→', cap: '∩', cup: '∪', in: '∈', cdots: '⋯', dots: '…',
}));
const SYMBOLS: readonly [string, string][] = [
  ['<=', '≤'], ['>=', '≥'], ['!=', '≠'], ['~=', '≈'], ['+-', '±'], ['->', '→'], ['=>', '⇒'],
  ['*', '·'], ['-', '−'],
];
const CLOSES: ReadonlyMap<string, string> = new Map([['(', ')'], ['[', ']'], ['{', '}']]);

type Token = { k: 'num' | 'word' | 'op' | 'text'; s: string };

function tokens(source: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    const space = /^[\s\\]+/.exec(rest);
    if (space) {
      i += space[0].length;
      continue;
    }
    const quoted = /^"([^"]*)"?/.exec(rest);
    if (quoted) {
      out.push({ k: 'text', s: quoted[1] ?? '' });
      i += quoted[0].length;
      continue;
    }
    // A comma only counts as part of a number before three digits, so choose(14,3) has two.
    const num = /^\d+(?:,\d{3}(?!\d))*(?:\.\d+)?/.exec(rest) ?? /^\.\d+/.exec(rest);
    if (num) {
      out.push({ k: 'num', s: num[0] });
      i += num[0].length;
      continue;
    }
    const word = /^\p{L}+/u.exec(rest);
    if (word) {
      out.push({ k: 'word', s: word[0] });
      i += word[0].length;
      continue;
    }
    const symbol = SYMBOLS.find(([typed]) => rest.startsWith(typed));
    if (symbol) {
      out.push({ k: 'op', s: symbol[1] });
      i += symbol[0].length;
      continue;
    }
    const one = String.fromCodePoint(rest.codePointAt(0)!);
    out.push({ k: 'op', s: one });
    i += one.length;
  }
  return out;
}

const row = (of: MathNode[]): MathNode => (of.length === 1 ? of[0]! : { t: 'row', of });
/** A bracketed group used only to say what belongs together, without its brackets. */
const bare = (node: MathNode): MathNode => (node.t === 'group' && node.open !== '[' ? node.of : node);

/** Names that take brackets and make one thing with them. */
const FUNCTION = /^(?:[fgh]|sin|cos|tan|sec|csc|cot|a(?:sin|cos|tan)|sinh|cosh|tanh|exp|ln|log|cbrt|abs|floor|ceil|round|sign)$/;

/** Nesting as deep as a short line allows is still drawn; this only bounds the reader. */
const MAX_DEPTH = 24;

export function readMath(source: string): MathNode {
  const list = tokens(source);
  let at = 0;
  const peek = (): Token | undefined => list[at];
  const isOp = (s: string): boolean => peek()?.k === 'op' && peek()?.s === s;

  /** Two arguments, as name(a, b) or name{a}{b}. Null, and nothing read, if not there. */
  const pair = (depth: number): [MathNode, MathNode] | null => {
    const from = at;
    if (isOp('(')) {
      at += 1;
      const a = run(depth + 1, [',', ')']);
      if (isOp(',')) {
        at += 1;
        const b = run(depth + 1, [')']);
        if (isOp(')')) {
          at += 1;
          return [a, b];
        }
      }
    } else if (isOp('{')) {
      const a = atom(depth + 1);
      if (isOp('{')) return [bare(a), bare(atom(depth + 1))];
    }
    at = from;
    return null;
  };

  const atom = (depth: number): MathNode => {
    const token = list[at];
    if (!token) return { t: 'row', of: [] };
    at += 1;
    if (token.k === 'num') return { t: 'num', s: token.s };
    if (token.k === 'text') return { t: 'text', s: token.s };
    if (token.k === 'word') {
      if (depth < MAX_DEPTH) {
        if (token.s === 'sqrt') return { t: 'root', of: bare(scripted(depth + 1)) };
        if (token.s === 'choose' || token.s === 'binom' || token.s === 'frac') {
          const two = pair(depth);
          if (two) return { t: token.s === 'frac' ? 'frac' : 'binom', top: two[0], bottom: two[1] };
        }
      }
      const name = NAMES.get(token.s);
      if (name) return { t: 'id', s: name };
      const operator = OPERATORS.get(token.s);
      if (operator) return { t: 'op', s: operator };
      return [...token.s].length === 1 ? { t: 'id', s: token.s } : { t: 'text', s: token.s };
    }
    if (token.s === '√' && depth < MAX_DEPTH) return { t: 'root', of: bare(scripted(depth + 1)) };
    const close = CLOSES.get(token.s);
    if (close && depth < MAX_DEPTH) {
      const of = run(depth + 1, [close]);
      const shut = isOp(close);
      if (shut) at += 1;
      // Curly brackets only ever group. Any other left open is drawn open, as typed.
      if (token.s === '{') return { t: 'group', open: '', close: '', of };
      return { t: 'group', open: token.s, close: shut ? close : '', of };
    }
    return { t: 'op', s: token.s };
  };

  /** Something, with whatever is raised above it or tucked below it. */
  const scripted = (depth: number): MathNode => {
    const named = peek()?.k === 'word' && FUNCTION.test(peek()!.s);
    const done = withScripts(depth);
    if (!named || depth >= MAX_DEPTH || !isOp('(')) return done;
    // sin(x)^2, as typed, squares the whole; the power is drawn after the brackets.
    return { t: 'row', of: [done, withScripts(depth + 1)] };
  };
  const withScripts = (depth: number): MathNode => {
    const base = atom(depth);
    let sub: MathNode | undefined;
    let sup: MathNode | undefined;
    while (depth < MAX_DEPTH && ((isOp('^') && !sup) || (isOp('_') && !sub))) {
      const up = isOp('^');
      at += 1;
      // A sign belongs to the power: 10^-3.
      const minus = isOp('−');
      if (minus) at += 1;
      // A power goes on up: 2^3^2 is 2 to the (3 to the 2). Nothing under it does, so
      // x_1^2 is still both on the x.
      let raised = powered(depth + 1, up);
      if (!minus) raised = bare(raised);
      const part: MathNode = minus ? { t: 'row', of: [{ t: 'op', s: '−' }, raised] } : raised;
      if (up) sup = part;
      else sub = part;
    }
    return sub || sup ? { t: 'script', base, ...(sub ? { sub } : {}), ...(sup ? { sup } : {}) } : base;
  };

  /** What is in a power or a subscript. */
  function powered(depth: number, up: boolean): MathNode {
    if (!up || depth >= MAX_DEPTH) return atom(depth);
    const named = peek()?.k === 'word' && FUNCTION.test(peek()!.s);
    const base = atom(depth);
    if (named && isOp('(')) return { t: 'row', of: [base, atom(depth + 1)] };
    if (!isOp('^')) return base;
    at += 1;
    return { t: 'script', base, sup: bare(powered(depth + 1, true)) };
  }

  function run(depth: number, until: readonly string[]): MathNode {
    const of: MathNode[] = [];
    while (at < list.length) {
      const token = peek()!;
      if (token.k === 'op' && until.includes(token.s)) break;
      if (token.k === 'op' && token.s === '/' && of.length > 0 && of[of.length - 1]!.t !== 'op' && depth < MAX_DEPTH) {
        at += 1;
        const next = peek();
        if (!next || (next.k === 'op' && until.includes(next.s))) {
          of.push({ t: 'op', s: '/' });
          break;
        }
        const top = of.pop()!;
        const minus = isOp('−');
        if (minus) at += 1;
        const under = scripted(depth + 1);
        of.push({ t: 'frac', top: bare(top), bottom: minus ? { t: 'row', of: [{ t: 'op', s: '−' }, under] } : bare(under) });
        continue;
      }
      of.push(scripted(depth));
    }
    return row(of);
  }

  return run(0, []);
}
