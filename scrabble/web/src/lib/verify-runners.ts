/**
 * Prints the lawn animals, both frames side by side, and checks they are well formed.
 *
 *   npx tsx packages/web/src/lib/verify-runners.ts
 *
 * The pictures are the point, as with the seat sprites: a fox that came out as a
 * sausage still passes every assertion below.
 */

import { CHARACTERS } from '@baseball/shared';

import { CHARACTER_ART } from './characters.js';
import { RUNNER_ART, RUNNER_HEIGHT, RUNNER_WIDTH } from './runners.js';

const GLYPH: Record<string, string> = { 1: '█', 2: '▓', 3: '·', 4: '▒', 5: '@', 6: '▚', 7: '░' };

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

for (const id of Object.keys(RUNNER_ART)) {
  const [a, b] = RUNNER_ART[id]!.frames;
  console.log(`\n${id.toUpperCase()}`);
  for (let row = 0; row < RUNNER_HEIGHT; row += 1) {
    const draw = (line: string | undefined) => [...(line ?? '')].map((ch) => (ch === '.' ? ' ' : (GLYPH[ch] ?? '?'))).join('');
    console.log(`  ${draw(a[row]).padEnd(RUNNER_WIDTH)}    ${draw(b[row])}`);
  }
}
console.log('');

check(
  CHARACTERS.every((c) => RUNNER_ART[c.id]),
  `every animal is out on the lawn (${CHARACTERS.map((c) => c.id).join(', ')})`,
);

for (const [id, art] of Object.entries(RUNNER_ART)) {
  const palette = { ...CHARACTER_ART[id]?.palette, ...art.extra };
  const all = art.frames;
  const shapeOk = all.every((f) => f.length === RUNNER_HEIGHT && f.every((row) => row.length === RUNNER_WIDTH));
  check(shapeOk, `${id}: every frame ${RUNNER_WIDTH} by ${RUNNER_HEIGHT}`);
  const unknown = all.flatMap((f) => f.join('').split('')).filter((ch) => ch !== '.' && !(ch in palette));
  check(unknown.length === 0, `${id}: every pixel is a colour in its own palette ${unknown.length ? `(stray: ${[...new Set(unknown)].join('')})` : ''}`);
  check(art.frames[0].join('') !== art.frames[1].join(''), `${id}: the two frames differ, so it moves`);
  const bottom = (f: readonly string[]) => Math.max(...f.map((row, i) => (/[^.]/.test(row) ? i : -1)));
  check(bottom(art.frames[0]) >= RUNNER_HEIGHT - 3, `${id}: stands on the ground in its first frame`);
}

console.log(failed === 0 ? '\nall lawn animal checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
