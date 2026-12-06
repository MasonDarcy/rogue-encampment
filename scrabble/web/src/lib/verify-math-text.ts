/**
 * Checks how typed mathematics is read (math-text.ts), by writing the tree back out.
 *
 *   npx tsx packages/web/src/lib/verify-math-text.ts
 */

import { readMath, type MathNode } from './math-text.js';

let failed = 0;
const out = (n: MathNode): string => {
  switch (n.t) {
    case 'row':
      return n.of.map(out).join(' ');
    case 'group':
      return `${n.open}${out(n.of)}${n.close}`;
    case 'frac':
      return `[${out(n.top)} over ${out(n.bottom)}]`;
    case 'binom':
      return `[${out(n.top)} choose ${out(n.bottom)}]`;
    case 'root':
      return `root[${out(n.of)}]`;
    case 'script':
      return `${out(n.base)}${n.sub ? `_<${out(n.sub)}>` : ''}${n.sup ? `^<${out(n.sup)}>` : ''}`;
    case 'text':
      return `'${n.s}'`;
    default:
      return n.s;
  }
};
const reads = (source: string, want: string): void => {
  const got = out(readMath(source));
  const ok = got === want;
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${source}  ->  ${got}${ok ? '' : `   (wanted ${want})`}`);
};

reads('36/364 ~= 9.9%', '[36 over 364] ≈ 9.9 %');
reads('choose(14,3) = 364', '[14 choose 3] = 364');
reads('binom{n}{k}', '[n choose k]');
reads('1,000,000 + 1,5', '1,000,000 + 1 , 5');
reads('x_i^2 + 10^-3', 'x_<i>^<2> + 10^<− 3>');
reads('(a+b)/(c+d)', '[a + b over c + d]');
reads('f(x)/2', '[f (x) over 2]');
reads('4sin(a x)/x', '4 [\'sin\' (a x) over x]');
reads('1/sin(x)', "[1 over 'sin' (x)]");
reads('sin^2(x)/x', "['sin'^<2> (x) over x]");
reads('e^sin(x) + 1', "e^<'sin' (x)> + 1");
reads('sin(t)^3', "'sin' (t)^<3>");
reads('2^3^2', '2^<3^<2>>');
reads('x/-2', '[x over − 2]');
reads('e^(-x^2/2)/sqrt(2pi)', "[e^<− [x^<2> over 2]> over root[2 π]]");
reads('1/2/3', '[[1 over 2] over 3]');
reads('x^(n+1)/y^2', '[x^<n + 1> over y^<2>]');
reads('sqrt(a^2+b^2)', 'root[a^<2> + b^<2>]');
reads('\\frac{1}{\\sqrt{2}}', '[1 over root[2]]');
reads('sum_(i=1)^n i', '∑_<i = 1>^<n> i');
reads('pi r^2', 'π r^<2>');
reads('P("Parrot fits") <= 0.1', "P ('Parrot fits') ≤ 0.1");
reads('|x| != [a,b)', '| x | ≠ [a , b )');
// Half-typed, or not mathematics at all: shown as typed, and never an error.
reads('1/', '1 /');
reads('/2', '/ 2');
reads('x^', 'x^<>');
reads('(1+', '(1 +');
reads('choose(14', "'choose' (14");
reads('a)b', 'a ) b');
reads('', '');
reads('constructor __proto__', "'constructor'_<_> 'proto'_<_>");

// Nothing typed may hang it or blow the stack: the preview reads every keystroke.
const started = Date.now();
for (const hard of ['(', '{', '^', '_', '/', 'sqrt', 'choose(', 'frac{', '-', '\\', '"', '^-']) {
  for (const n of [1, 30, 120]) readMath(hard.repeat(n).slice(0, 120));
}
let seed = 7;
const bits = ['(', ')', '{', '}', '[', '^', '_', '/', '-', 'sqrt', 'choose', 'x', '1', ',', '"', ' '];
for (let i = 0; i < 3000; i += 1) {
  let s = '';
  while (s.length < 110) s += bits[(seed = (seed * 48271) % 2147483647) % bits.length];
  readMath(s);
}
const took = Date.now() - started;
const quick = took < 3000;
if (!quick) failed += 1;
console.log(`${quick ? 'ok  ' : 'FAIL'} three thousand lines of nonsense in ${took}ms`);

console.log(failed === 0 ? '\nall math checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
