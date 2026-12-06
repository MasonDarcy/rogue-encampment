/**
 * Checks that every charmed tile is actually drawn, and that racks show letters.
 *
 * Two failures live here, both silent.
 *
 * There are twenty-nine charms and finishes now. Each needs a rule in the stylesheet,
 * and one without a rule does not break anything — it renders as a plain wooden tile.
 * The player is told they are holding an Aurora, sees an ordinary A, and has no reason
 * to think the software is wrong rather than themselves. Adding a charm and forgetting
 * its CSS is a two-line mistake with no symptom, so the two lists are compared.
 *
 * The other is the bug this file was written after. A rack holds *tokens* — `K#rose`,
 * not `K` — and the spectator view rendered them raw, putting "K#rose" into a tile the
 * size of a thumbnail. Everything that shows a tile has to go through `letterOf`, so
 * the component is scanned for anywhere it does not.
 *
 *   npx tsx packages/web/src/lib/verify-tiles.ts
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { CHARM_IDS, FINISH_IDS, TILE_CHARMS, charmOf, letterOf } from '@baseball/shared';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const read = (name: string): string =>
  readFileSync(fileURLToPath(new URL(name, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');

const css = read('../styles.css');
const board = read('../components/Scrabble.tsx');

// --- every charm is drawn ---------------------------------------------------------

const undrawn = CHARM_IDS.filter((id) => !css.includes(`.is-charm-${id}`));
check(
  undrawn.length === 0,
  `every one of the ${CHARM_IDS.length} charms has a look (${undrawn.join(', ') || 'none missing'})`,
);

/*
 * And nothing is drawn that no longer exists. A style for a charm that has been
 * removed is dead weight rather than a bug, but it is also how a stylesheet doubles in
 * size over a year of changes.
 */
const orphans = [...css.matchAll(/\.is-charm-([a-z]+)\b/g)]
  .map((m) => m[1]!)
  .filter((id, i, all) => all.indexOf(id) === i)
  .filter((id) => !CHARM_IDS.includes(id as (typeof CHARM_IDS)[number]));
check(orphans.length === 0, `and no styles for charms that do not exist (${orphans.join(', ') || 'none'})`);

/*
 * And drawn everywhere a tile appears, not just on the big ones.
 *
 * The rules were written as `.tile.is-charm-x, .sq.is-draft…, .sq.is-settled…`, and a
 * spectator's rack uses neither class — so watching somebody else's hand showed the
 * right letters on entirely plain tiles, while the panel beside them cheerfully named
 * the Emerald they were holding. Nothing was broken enough to notice from the code.
 */
const unstyledForWatchers = CHARM_IDS.filter(
  (id) => css.includes(`.tile.is-charm-${id}`) && !css.includes(`.seat-tile.is-charm-${id}`),
);
check(
  unstyledForWatchers.length === 0,
  `every charm is drawn on a spectator's rack too (${unstyledForWatchers.join(', ') || 'all of them'})`,
);
check(
  css.includes(".seat-tile[class*='is-charm-']::after"),
  'and the shine layer exists on that tile at all',
);

// The three-point finishes are the only ones that move; that is how rarity reads.
const animated = FINISH_IDS.filter((id) => {
  const at = css.indexOf(`.is-charm-${id}::after`);
  return at >= 0 && css.slice(at, at + 400).includes('animation');
});
check(
  animated.every((id) => (TILE_CHARMS[id].worth ?? 0) === 3),
  `only the best finishes move (${animated.join(', ')})`,
);

/*
 * Nothing may be drawn in the bottom-right corner of a tile.
 *
 * That corner belongs to the tile's value, and the middle belongs to its letter — so a
 * charm's own mark has one place left to go. This was learned three times: a flag ran
 * across the middle and hid the letter, moved to the bottom right and hid the number,
 * and a frost highlight and a compass needle were sitting there too. Raising the text
 * above the marks stopped anything disappearing, but a number printed over a German
 * flag is legible only in the narrowest sense.
 *
 * Checked by position rather than by eye, because a mark in the wrong corner looks
 * perfectly fine in the stylesheet and only fails on a tile with a two-digit value.
 */
const corner: string[] = [];
for (const rule of css.matchAll(/\.is-charm-([a-z]+)::after \{([^}]*)\}/g)) {
  const [, charm, block] = rule as unknown as [string, string, string];
  for (const spot of block.matchAll(/circle at (\d+)% (\d+)%/g)) {
    if (Number(spot[1]) > 60 && Number(spot[2]) > 60) corner.push(`${charm} (${spot[0]})`);
  }
  for (const spot of block.matchAll(/background-position: (\d+)% (\d+)%/g)) {
    if (Number(spot[1]) > 60 && Number(spot[2]) > 60) corner.push(`${charm} (${spot[0]})`);
  }
}
check(corner.length === 0, `no charm puts its mark over the tile's value (${corner.join(', ') || 'clear'})`);

/*
 * Nor in the top left, which is where the letter sits on the tile sheet (/tiles) and
 * close to it everywhere else. Every mark began there, and on a small tile it covered
 * the letter; the top right is the one corner nothing else wants.
 */
const overLetter: string[] = [];
for (const rule of css.matchAll(/\.is-charm-([a-z]+)::after \{([^}]*)\}/g)) {
  const [, charm, block] = rule as unknown as [string, string, string];
  for (const spot of block.matchAll(/(?:circle at|background-position:) (\d+)% (\d+)%/g)) {
    if (Number(spot[1]) < 40 && Number(spot[2]) < 40) overLetter.push(`${charm} (${spot[0]})`);
  }
}
check(overLetter.length === 0, `and none puts it over the letter (${overLetter.join(', ') || 'clear'})`);

/*
 * And the text is above the marks regardless, which is the belt to that pair of
 * braces: an ::after with `inset: 0` paints over its element's own content, so without
 * this every charm hides the letter it is attached to.
 */
for (const which of ['.tile-letter {', '.tile-value {', '.sq-letter {', '.sq-value {']) {
  /*
   * Anchored to the start of a line. Searching for the bare selector found
   * `.tile.charm-mini .tile-letter {` first — a different rule that happens to end in
   * the same characters — and reported the wrong one as broken. The same substring
   * mistake as the lawn slices, in a new place.
   */
  const at = css.indexOf(`
${which}`);
  const block = at >= 0 ? css.slice(at, css.indexOf('}', at)) : '';
  check(at >= 0, `${which.replace(' {', '')} has a rule of its own`);
  check(/z-index: [1-9]/.test(block), `${which.replace(' {', '')} is drawn above the charm`);
}

// --- a rack shows letters, not tokens ---------------------------------------------

check(letterOf('K#rose') === 'K', 'letterOf takes the letter off a token');
check(charmOf('K#rose') === 'rose', 'and charmOf takes the charm');
check(letterOf('K') === 'K' && charmOf('K') === null, 'a plain tile is unaffected');

/*
 * Every rack rendering in the component. `seat.rack` is what a spectator sees and
 * `you.rack` is your own; both are lists of tokens and both have to be unwrapped.
 * Checked by reading the source because the failure is visual and silent: the letter
 * is simply wrong, and everything else about the page looks fine.
 */
for (const [what, source, span] of [
  ['a spectator’s view of a rack', 'seat.rack.map(', 900],
  // The player's own rack carries a great deal of drag handling between the map and
  // the letter it finally draws, so its window has to be much wider. The first
  // version of this used one length for both and reported the wrong thing. Wider again
  // since a tile can be frozen by Blizzard, which it says on the tile.
  ['your own rack', 'you.rack.map((letter', 3800],
] as const) {
  const at = board.indexOf(source);
  check(at >= 0, `${what} is rendered somewhere`);
  if (at < 0) continue;
  const block = board.slice(at, at + span);

  check(
    block.includes('letterOf('),
    `${what} goes through letterOf rather than printing the token`,
  );

  /*
   * And the precise failure, rather than the proxy: a token interpolated straight into
   * the markup. `{letter}` or `{token}` as JSX text is exactly what put "K#rose" on
   * screen, and it is possible to have letterOf elsewhere in the block and still do it.
   */
  const raw = /[>{]\s*\{(letter|token)\}/.exec(block);
  check(raw == null, `${what} never prints a token straight into the markup`);
}

console.log(failed === 0 ? '\nall tile checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
