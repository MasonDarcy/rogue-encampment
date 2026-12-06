/**
 * Prints the character sprites as ASCII, and checks they are well formed.
 *
 * Pixel art authored without being able to see it is guesswork, so this renders
 * every sprite to the terminal — a cat that came out looking like a bin bag still
 * typechecks, still has valid rows, and no numeric assertion catches it. The
 * picture is the point; the assertions merely stop malformed data reaching the
 * browser.
 *
 *   npx tsx packages/web/src/lib/verify-characters.ts
 */

import { ALL_CHARACTERS, CHARACTERS, PARROT } from '@baseball/shared';

import { CHARACTER_ART, SPRITE_SIZE, TRANSPARENT } from './characters.js';

/** Distinct glyphs per palette slot, so shapes are separable in a terminal. */
const GLYPH: Record<string, string> = {
  1: '█',
  2: '▓',
  3: '·',
  4: '▒',
  5: '@',
  6: '▚',
};

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

// --- the pictures -----------------------------------------------------------

const ids = Object.keys(CHARACTER_ART);

// Side by side, so the set can be compared as a set.
for (let start = 0; start < ids.length; start += 3) {
  const batch = ids.slice(start, start + 3);
  console.log(batch.map((id) => id.toUpperCase().padEnd(SPRITE_SIZE + 4)).join(''));
  for (let row = 0; row < SPRITE_SIZE; row++) {
    const line = batch
      .map((id) => {
        const rows = CHARACTER_ART[id]!.rows;
        const chars = (rows[row] ?? '').split('');
        return chars.map((c) => (c === TRANSPARENT ? ' ' : (GLYPH[c] ?? '?'))).join('').padEnd(SPRITE_SIZE + 4);
      })
      .join('');
    console.log(line);
  }
  console.log('');
}

// --- shape ------------------------------------------------------------------

for (const [id, art] of Object.entries(CHARACTER_ART)) {
  const wrongHeight = art.rows.length !== SPRITE_SIZE;
  const wrongWidth = art.rows.filter((r) => r.length !== SPRITE_SIZE);
  check(
    !wrongHeight && wrongWidth.length === 0,
    `${id} is ${SPRITE_SIZE}x${SPRITE_SIZE}` +
      (wrongHeight ? ` (has ${art.rows.length} rows)` : '') +
      (wrongWidth.length ? ` (${wrongWidth.length} rows of the wrong width)` : ''),
  );
  for (const row of wrongWidth) console.log(`     "${row}" is ${row.length} wide`);

  const used = new Set(art.rows.join('').split('').filter((c) => c !== TRANSPARENT));
  const missing = [...used].filter((c) => !art.palette[c]);
  check(missing.length === 0, `${id} uses only colours it defines`);
  for (const c of missing) console.log(`     "${c}" has no palette entry`);

  const unused = Object.keys(art.palette).filter((c) => !used.has(c));
  check(unused.length === 0, `${id} defines no unused colours${unused.length ? ` (${unused.join(', ')})` : ''}`);

  check(
    /^#[0-9a-f]{6}$/i.test(art.bloom),
    `${id} has a bloom colour (${art.bloom})`,
  );

  const badHex = Object.entries(art.palette).filter(([, hex]) => !/^#[0-9a-f]{6}$/i.test(hex));
  check(badHex.length === 0, `${id} palette is all valid hex`);
  for (const [slot, hex] of badHex) console.log(`     ${slot}: ${JSON.stringify(hex)}`);

  /*
   * Every one of these is a front-facing animal, so every row should mirror.
   * Asserted rather than reported: the first draft had a doubled outline down the
   * right-hand side of the cat, the fox and the raccoon, which is invisible in the
   * source and obvious the moment the sprite is drawn.
   */
  // All but the parrot, which is in profile on purpose: face on, a parrot has no beak to see.
  const flipped = art.rows.map((r) => r.split('').reverse().join(''));
  const lopsided = art.rows.filter((r, i) => r !== flipped[i]);
  if (id !== 'parrot') check(lopsided.length === 0, `${id} is symmetric (${lopsided.length} rows off)`);
  for (const row of lopsided) console.log(`     "${row}"`);

  const filled = art.rows.join('').split('').filter((c) => c !== TRANSPARENT).length;
  check(filled > 60, `${id} is actually drawn (${filled} pixels set)`);
}

// --- the roster and the art agree -------------------------------------------

console.log('');
// The animals are pixel art; the friends' table is Warcraft II's art, checked in verify-wc2.ts.
// The parrot too: nobody sits as it, but it plays at the family's table and needs a face.
const rosterIds = [...CHARACTERS, PARROT].map((c) => c.id);
const noArt = rosterIds.filter((id) => !CHARACTER_ART[id]);
check(noArt.length === 0, `every character on the roster has art${noArt.length ? `: missing ${noArt.join(', ')}` : ''}`);

const noSeat = ids.filter((id) => !rosterIds.includes(id));
check(noSeat.length === 0, `every sprite is on the roster${noSeat.length ? `: stray ${noSeat.join(', ')}` : ''}`);

check(CHARACTERS.length >= 4, `${CHARACTERS.length} characters for up to 4 seats`);
check(
  new Set(ALL_CHARACTERS.map((c) => c.label)).size === ALL_CHARACTERS.length,
  'every character has a distinct name',
);
/*
 * Ids are unique across both rosters, not just within one. An archived game records
 * the piece by id and nothing else, so a shared id would make a friends' game and a
 * family game indistinguishable years later — and characterById would answer with
 * whichever came first.
 */
check(
  new Set(ALL_CHARACTERS.map((c) => c.id)).size === ALL_CHARACTERS.length,
  'every character has a distinct id, across both tables',
);

/*
 * Blooms have to be distinguishable, since the gardens are the scoreboard: two
 * players with near-identical flowers would make the one thing that is readable
 * from across the room unreadable.
 */
const blooms = ids.map((id) => CHARACTER_ART[id]!.bloom);
check(new Set(blooms).size === blooms.length, 'every bloom colour is distinct');

const rgb = (hex: string): [number, number, number] => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];
let closest = Infinity;
let pair = '';
for (let i = 0; i < blooms.length; i++) {
  for (let j = i + 1; j < blooms.length; j++) {
    const a = rgb(blooms[i]!);
    const b = rgb(blooms[j]!);
    const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    if (d < closest) {
      closest = d;
      pair = `${ids[i]}/${ids[j]}`;
    }
  }
}
check(closest > 60, `the closest two blooms are far enough apart (${pair}, ${closest.toFixed(0)})`);

console.log(failed === 0 ? '\nall character checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
