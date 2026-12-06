/**
 * Checks the charm help cards: every charm a game can deal has one, and every worked
 * example scores what its note says it does.
 *
 *   npx tsx packages/web/src/lib/verify-charm-help.ts
 *
 * The card scores its examples with the real scorer, so the numbers on screen are always
 * the game's. What this catches is the words drifting from the numbers: a rule changes,
 * the example's total changes with it, and the note beside it is now describing a
 * different game.
 */

import { COMPLEX_CHARM_IDS, FINISH_IDS, TILE_CHARMS } from '@baseball/shared';

import { charmHelp, runExample } from './charm-help.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const dealt = [...COMPLEX_CHARM_IDS, ...FINISH_IDS];
const missing = dealt.filter((id) => !charmHelp(id));
check(missing.length === 0, `every charm a game can deal has a help card${missing.length ? ` (missing: ${missing.join(', ')})` : ''}`);

for (const id of dealt) {
  const help = charmHelp(id);
  if (!help) continue;
  if (help.rules.length === 0 || help.examples.length === 0) check(false, `${id}: has rules and examples`);
  for (const ex of help.examples) {
    const { check: result } = runExample(id, ex);
    if (!result.ok) {
      check(false, `${id}: "${ex.word}" is a legal play (${result.error})`);
      continue;
    }
    const flat = result.flats.filter((f) => f.charm === id).reduce((s, f) => s + f.amount, 0);
    const words = result.words.map((w) => `${w.word} ${w.score}`).join(', ');
    check(
      result.score === ex.expect,
      `${TILE_CHARMS[id].name}: ${ex.word} scores ${result.score}${result.score === ex.expect ? '' : `, expected ${ex.expect}`} [${words}; charm ${flat}]`,
    );
  }
}

console.log(failed === 0 ? '\nall charm help checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
