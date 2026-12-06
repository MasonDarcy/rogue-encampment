/**
 * Checks what grows from what.
 *
 * The gardens are the only part of this game that makes a claim about a word without
 * naming it. A bed says "somebody has been playing verbs" in the shape of the plants,
 * and nobody can check that against anything — which is exactly the argument for
 * testing it here rather than trusting it.
 *
 * Two things matter. The rules have an order — language, then grammar, then letters —
 * and the order is a rule in itself: a Dutch word carrying a Z is a tulip, and a noun
 * that doubles a letter is a tree rather than a bramble. And every species has to be
 * reachable, because a catalogue entry nothing can grow is a promise the page at
 * /plants makes and the game never keeps.
 *
 *   npx tsx packages/web/src/lib/verify-plants.ts
 */

import type { ScoreTick } from '@baseball/shared';

import {
  SPECIES_BY_ID,
  SPECIES_IDS,
  bedCrowding,
  bedForm,
  gardenFor,
  plantSeed,
  speciesFor,
} from './plants.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

const grows = (word: string, parts?: string, lang?: string): string =>
  speciesFor({ word, parts, lang }).id;

// --- grammar, the everyday case ---------------------------------------------------

check(grows('GRANITE', 'n') === 'oak', `a long noun makes an oak (${grows('GRANITE', 'n')})`);
check(grows('FARM', 'nv') === 'maple', `a short one a maple (${grows('FARM', 'nv')})`);
check(grows('RUN', 'v') === 'bindweed', `a verb climbs (${grows('RUN', 'v')})`);
check(grows('PRESUME', 'v') === 'hop', `a long verb climbs higher (${grows('PRESUME', 'v')})`);
check(grows('LARGE', 'a') === 'peony', `an adjective flowers (${grows('LARGE', 'a')})`);
check(grows('NEARLY', 'r') === 'fern', `an adverb is mostly leaves (${grows('NEARLY', 'r')})`);
check(grows('ZZZ') === 'thistle', 'and a word with no grammar at all still grows something');
check(grows('TAV') === 'daisy', `an unknown word is a daisy (${grows('TAV')})`);

// --- the order of the rules --------------------------------------------------------

/*
 * These are the assertions worth having. Each word below satisfies two rules at once,
 * and the answer is the one that comes first — which is the only place the order is
 * written down other than the code itself.
 */
check(
  grows('HAUS', 'n', 'de') === 'edelweiss',
  `a German noun is German first (${grows('HAUS', 'n', 'de')})`,
);
check(
  grows('QUARTZ') === 'thistle',
  `a Z with no grammar is a thistle (${grows('QUARTZ')})`,
);
check(
  grows('LETTER') === 'bramble',
  `and a doubled letter a bramble (${grows('LETTER')})`,
);
check(
  grows('LEVEL') === 'clover',
  `and coming back to its first letter, a clover (${grows('LEVEL')})`,
);
check(
  grows('ZAKEN', undefined, 'nl') === 'tulip',
  'a Dutch word with a Z is still Dutch, because language is tried first',
);

/*
 * And the other way round, which is the reason the order was changed. Tried before
 * grammar, the letter rules buried it: a doubled letter is enormously common and a Q
 * or a Z is what everybody hunts for, so a garden of what somebody plays had become a
 * garden of what they drew.
 */
check(
  grows('MOSS', 'n') === 'maple',
  `grammar outranks a doubled letter when a word has both (${grows('MOSS', 'n')})`,
);
check(
  grows('QUARTZ', 'n') === 'oak' || grows('QUARTZ', 'n') === 'maple',
  `and outranks a Z as well (${grows('QUARTZ', 'n')})`,
);
check(
  grows('LETTER', 'n') !== grows('LETTER'),
  'so the same word with and without grammar grows differently',
);

// --- everything in the catalogue can actually happen --------------------------------

const REACHABLE: Array<[string, string, string | undefined, string | undefined]> = [
  ['oak', 'GRANITE', 'n', undefined],
  ['maple', 'FARM', 'n', undefined],
  ['bindweed', 'RUN', 'v', undefined],
  ['hop', 'PRESUME', 'v', undefined],
  ['peony', 'LARGE', 'a', undefined],
  ['fern', 'NEARLY', 'r', undefined],
  ['tulip', 'HUIS', undefined, 'nl'],
  ['edelweiss', 'HAUS', undefined, 'de'],
  ['sampaguita', 'SALAMAT', undefined, 'tl'],
  ['lavender', 'MAISON', undefined, 'fr'],
  ['sunflower', 'CASA', undefined, 'es'],
  ['cypress', 'CIELO', undefined, 'it'],
  ['thistle', 'QUARTZ', undefined, undefined],
  ['bramble', 'LETTER', undefined, undefined],
  ['clover', 'LEVEL', undefined, undefined],
  ['daisy', 'TAV', undefined, undefined],
];

for (const [want, word, parts, lang] of REACHABLE) {
  check(grows(word, parts, lang) === want, `${want}: ${word} grows one (${grows(word, parts, lang)})`);
}

const reachable = new Set(REACHABLE.map(([id]) => id));
const stranded = SPECIES_IDS.filter((id) => !reachable.has(id));
check(stranded.length === 0, `nothing in the catalogue is unreachable (${stranded.join(', ') || 'none'})`);

// Every species has to be drawable, or it grows as nothing at all.
const malformed = SPECIES_IDS.filter((id) => {
  const s = SPECIES_BY_ID[id]!;
  return !s.name || !s.because || s.palette.length !== 3 || s.palette.some((c) => !c.startsWith('#'));
});
check(malformed.length === 0, `every species is fully described (${malformed.join(', ') || 'all of them'})`);

// --- a whole bed --------------------------------------------------------------------

const tick = (
  turn: number,
  character: string,
  gained: number,
  word?: string,
  parts?: string,
  lang?: string,
): ScoreTick => ({
  turn,
  character,
  gained,
  total: 0,
  kind: 'play',
  ...(word ? { word } : {}),
  ...(parts ? { parts } : {}),
  ...(lang ? { lang } : {}),
});

const played: ScoreTick[] = [
  tick(1, 'owl', 24, 'GRANITE', 'n'),
  tick(2, 'frog', 8, 'RUN', 'v'),
  tick(3, 'owl', 0, 'PASS'),
  { turn: 4, character: 'owl', gained: 0, total: 0, kind: 'pass' },
  tick(5, 'owl', 12, 'HAUS', undefined, 'de'),
];

const bed = gardenFor('owl', played);
check(bed.length === 2, `only scoring plays grow anything (${bed.length} of 3 turns)`);
check(
  bed.map((p) => p.species.id).join() === 'oak,edelweiss',
  `in the order they were played (${bed.map((p) => p.species.id).join(', ')})`,
);
check(
  bed[0]!.vigour === 1 && bed[1]!.vigour < 1,
  'and the best word of the game is the most vigorous',
);
check(gardenFor('nobody', played).length === 0, 'a player who has not played has bare earth');
check(
  gardenFor('owl', []).length === 0,
  'and a server that sends no ticks grows nothing rather than throwing',
);

const long = Array.from({ length: 40 }, (_, i) => tick(i + 1, 'owl', 10, 'FARM', 'n'));
check(gardenFor('owl', long).length <= 14, `a long game does not overplant the bed (${gardenFor('owl', long).length})`);
check(
  gardenFor('owl', long)[0]!.turn > 1,
  'keeping the most recent, since a bed can only hold so much',
);

// --- the drawing's own randomness --------------------------------------------------
//
// Every plant takes a lean and a rotation so that a bed of a dozen maples does not
// look stamped. It has to be the *same* lean on every render: the board polls every
// couple of seconds, and a garden seeded from Math.random would be a bed of twitching
// flowers.

check(plantSeed('FARM', 3) === plantSeed('FARM', 3), 'the same plant leans the same way twice');
check(plantSeed('FARM', 3) !== plantSeed('FARM', 4), 'the same word on another turn differs');
check(plantSeed('FARM', 3) !== plantSeed('BARN', 3), 'and so do two words on the same turn');

const seeds = Array.from({ length: 200 }, (_, i) => plantSeed(`W${i}`, i));
check(
  seeds.every((n) => n >= 0 && n < 1),
  'every seed lands in nought to one, which is what the drawing assumes',
);
/*
 * Distinct, not merely spread. The first version of this drew from a thousand buckets
 * and collided fifty times in two hundred plants, which on a board is a visibly
 * repeated lean; the threshold was loosened to fit it before the cause was looked at,
 * which is the wrong way round.
 */
check(
  new Set(seeds).size === seeds.length,
  `two hundred plants get two hundred different leans (${new Set(seeds).size})`,
);

// --- how big each one stands ---------------------------------------------------------

const statures = SPECIES_IDS.map((id) => SPECIES_BY_ID[id]!);
check(
  statures.every((sp) => sp.stature > 0.15 && sp.stature <= 1),
  `every species stands between a clover and a tree (${Math.min(...statures.map((sp) => sp.stature))}..${Math.max(...statures.map((sp) => sp.stature))})`,
);

/*
 * The point of the whole field. A daisy drawn the height of an oak is what made the
 * flowers on the lawn look like giants, so the gap has to be wide enough to read as a
 * difference in kind rather than a rounding error.
 */
check(
  SPECIES_BY_ID.oak!.stature >= SPECIES_BY_ID.daisy!.stature * 3,
  `an oak towers over a daisy (${SPECIES_BY_ID.oak!.stature} against ${SPECIES_BY_ID.daisy!.stature})`,
);
check(
  statures.filter((sp) => sp.stem === 'woody' && sp.crown === 'canopy').every((sp) => sp.stature >= 0.9),
  'anything with a trunk and a canopy is drawn at full height',
);

// --- and how it is grown in a bed -----------------------------------------------------

const FLOWERING = ['bloom', 'cup', 'star', 'spike'];
const bedded = SPECIES_IDS.map((id) => bedForm(SPECIES_BY_ID[id]!));
check(
  bedded.every((sp) => sp.stem !== 'woody' && sp.stem !== 'spire'),
  'no bed puts up a trunk or a conifer: there is no room for either',
);

/*
 * The bed is a scoreboard, and what a play earns you is a flower. Getting here took
 * two wrong answers, both of which were translations of a tree into a smaller plant:
 * a canopy without its trunk is a ball on splayed blades, and fronds in a maple's
 * orange foliage are bare sticks.
 */
check(
  bedded.every((sp) => FLOWERING.includes(sp.crown)),
  `everything in a bed flowers (${[...new Set(bedded.map((sp) => sp.crown))].sort().join(', ')})`,
);
check(
  SPECIES_IDS.filter((id) => FLOWERING.includes(SPECIES_BY_ID[id]!.crown)).every(
    (id) => bedForm(SPECIES_BY_ID[id]!).crown === SPECIES_BY_ID[id]!.crown,
  ),
  'and one that already flowered keeps the flower it had, so beds still differ',
);

check(
  bedded.every((sp) => sp.stature <= 0.4),
  `and nothing in a bed stands taller than a border plant (${Math.max(...bedded.map((sp) => sp.stature))})`,
);
check(
  bedded.every((sp, i) => {
    const from = SPECIES_BY_ID[SPECIES_IDS[i]!]!;
    return sp.id === from.id && sp.name === from.name && sp.palette[0] === from.palette[0];
  }),
  'a bedded plant is still the same species, on its own stem',
);

/*
 * The third palette slot is only a flower on something that flowers. On a tree it is
 * the sunlit top of the canopy, which is green — and a green six-petal bloom is a
 * green blob, which is what the bed looked like before this.
 */
const needsFlower = SPECIES_IDS.filter((id) => !FLOWERING.includes(SPECIES_BY_ID[id]!.crown));
check(
  needsFlower.every((id) => !!SPECIES_BY_ID[id]!.bedFlower),
  `every species with no flower of its own is given one (${needsFlower.join(', ')})`,
);
check(
  needsFlower.every((id) => bedForm(SPECIES_BY_ID[id]!).palette[2] === SPECIES_BY_ID[id]!.bedFlower),
  'and the bed actually uses it',
);
check(
  SPECIES_IDS.filter((id) => FLOWERING.includes(SPECIES_BY_ID[id]!.crown)).every(
    (id) => bedForm(SPECIES_BY_ID[id]!).palette[2] === SPECIES_BY_ID[id]!.palette[2],
  ),
  'while a real flower keeps the colour it always had',
);
check(
  SPECIES_IDS.filter((id) => !['woody', 'spire'].includes(SPECIES_BY_ID[id]!.stem)).every(
    (id) => bedForm(SPECIES_BY_ID[id]!).stem === SPECIES_BY_ID[id]!.stem,
  ),
  'a stem that was already a border plant is left alone',
);
check(
  bedded.every((sp) => sp.stature >= 0.22),
  `and nothing in a bed shrinks to a speck (${Math.min(...bedded.map((sp) => sp.stature))})`,
);
/*
 * The one that caught the cypress: it is a conifer on a spire rather than a trunk, so
 * a rule that only looked at woody stems let it into the bed at four-fifths of a tree.
 */
check(
  bedded.every((sp) => sp.stature <= SPECIES_BY_ID.daisy!.stature * 1.5),
  'no bed plant stands half again over an ordinary flower, whatever its stem is called',
);

/*
 * The lawn keeps its trees. This was briefly wrong: the swap sat inside gardenFor,
 * which also feeds the victory hillside, and quietly debarked every oak on it.
 */
const standing = gardenFor('owl', [
  { turn: 1, character: 'owl', gained: 30, total: 30, kind: 'play', word: 'GRANITE', parts: 'n' },
]);
check(
  standing.every((pl) => pl.species.stem === 'woody'),
  `a long noun still grows a tree everywhere but the bed (${standing[0]?.species.name})`,
);

// --- and a bed that fills up -----------------------------------------------------------

/*
 * The bed is a fixed strip, so the plants share out along it and the spacing halves as
 * the game goes on while the plants stay the size they were. A full bed was putting
 * fourteen plants 15px apart with the widest of them drawing 27px.
 */
check(bedCrowding(60) === 1, 'a bed with room to spare draws its plants full size');
check(bedCrowding(15) < 0.8, `a full bed draws them smaller (${bedCrowding(15).toFixed(2)})`);
check(bedCrowding(1) >= 0.55, 'and never so small that the row disappears');
check(
  [4, 8, 14, 20].every((n, i, all) => i === 0 || bedCrowding(206 / n) <= bedCrowding(206 / all[i - 1]!)),
  'the fuller it gets, the smaller they are drawn',
);

console.log(failed === 0 ? '\nall plant checks passed' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
