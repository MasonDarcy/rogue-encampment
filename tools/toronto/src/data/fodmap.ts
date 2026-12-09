/**
 * FODMAP information for each produce item, where Monash University has a
 * published result.
 *
 * Monash's full results (with serving sizes) live in their paid app. What is
 * here comes only from places that publish them openly, each checked against
 * the source's own wording:
 *
 *   monash-list   Monash's "High and low FODMAP foods" page: a low/high verdict
 *                 and the FODMAP type, no serving sizes.
 *   monash-fibre  Monash's blog "Getting enough fibre" (14 January 2021): a
 *                 low FODMAP serve for each food. Older than the app's 2025
 *                 retesting, and it gives no upper limit.
 *   george-eats   George Eats, a dietitian's site quoting the Monash app,
 *                 reviewed August 2026 (after the retesting), page by page.
 *
 * An item with no published result says so rather than borrowing a relative's
 * (Concord grapes are not seedless table grapes; a pawpaw is not a papaya).
 * `upTo` is the largest serve, in grams, that is still low FODMAP; `at` is a
 * serve tested as low when no limit was published.
 */

export type FodmapType = 'fructose' | 'fructans' | 'sorbitol' | 'mannitol' | 'gos';

export type SourceKey =
  | 'monash-list'
  | 'monash-fibre'
  | 'ge-fruit'
  | 'ge-apples'
  | 'ge-celery'
  | 'ge-potatoes'
  | 'ge-kale'
  | 'ge-greenbeans'
  | 'ge-carrots'
  | 'ge-cabbage'
  | 'ge-broccoli';

export const FODMAP_SOURCES: Record<SourceKey, { label: string; url: string; date: string }> = {
  'monash-list': { label: 'Monash University: High and low FODMAP foods', url: 'https://www.monashfodmap.com/about-fodmap-and-ibs/high-and-low-fodmap-foods/', date: '' },
  'monash-fibre': { label: 'Monash University blog: Getting enough fibre', url: 'https://www.monashfodmap.com/blog/getting-enough-fibre/', date: '2021-01' },
  'ge-fruit': { label: 'George Eats: Low FODMAP fruits (Monash app data)', url: 'https://georgeats.com/posts/resources/low-fodmap-fruits-recipes-that-use-them/', date: '2026-08' },
  'ge-apples': { label: 'George Eats: Are apples low FODMAP? (Monash app data)', url: 'https://georgeats.com/posts/resources/are-apples-low-fodmap/', date: '2026-08' },
  'ge-celery': { label: 'George Eats: Is celery low FODMAP? (Monash app data)', url: 'https://georgeats.com/posts/resources/is-celery-low-fodmap/', date: '2026-08' },
  'ge-potatoes': { label: 'George Eats: Are potatoes low FODMAP? (Monash app data)', url: 'https://georgeats.com/posts/resources/are-potatoes-low-fodmap/', date: '2026-08' },
  'ge-kale': { label: 'George Eats: Is kale low FODMAP? (Monash app data)', url: 'https://georgeats.com/posts/resources/is-kale-low-fodmap/', date: '2026-08' },
  'ge-greenbeans': { label: 'George Eats: Low FODMAP green beans (Monash app data)', url: 'https://georgeats.com/recipes/low-fodmap-green-beans/', date: '2026-08' },
  'ge-carrots': { label: 'George Eats: Are carrots low FODMAP? (Monash app data)', url: 'https://georgeats.com/posts/resources/are-carrots-low-fodmap/', date: '2026-08' },
  'ge-cabbage': { label: 'George Eats: Low FODMAP spring roll filling (Monash app data)', url: 'https://georgeats.com/recipes/low-fodmap-spring-roll-filling-vegan/', date: '2026-08' },
  'ge-broccoli': { label: 'George Eats: Low FODMAP broccoli cheddar soup (Monash app data)', url: 'https://georgeats.com/recipes/low-fodmap-broccoli-cheddar-soup/', date: '2026-08' },
};

export interface Fodmap {
  /** low: fine in ordinary serves; limited: only in smaller serves; high: high FODMAP; untested: no published result */
  rating: 'low' | 'limited' | 'high' | 'untested';
  /** Largest serve (g) still low FODMAP. */
  upTo?: number;
  /** A serve (g) tested as low when no upper limit was published. */
  at?: number;
  /** What a larger serve (or the food itself, if high) is high or moderate in. */
  types?: FodmapType[];
  note?: { en: string; de: string };
  src?: SourceKey;
}

const L = (upTo: number, types: FodmapType[] | undefined, src: SourceKey, note?: Fodmap['note']): Fodmap => ({
  rating: upTo >= 150 ? 'low' : 'limited',
  upTo,
  types,
  src,
  note,
});
const HIGH = (types: FodmapType[] | undefined, note?: Fodmap['note']): Fodmap => ({ rating: 'high', types, src: 'monash-list', note });
const LOWLIST: Fodmap = { rating: 'low', src: 'monash-list' };
const AT = (at: number, note?: Fodmap['note']): Fodmap => ({ rating: 'limited', at, src: 'monash-fibre', note });
/** No result for this food; a note may quote a related food's figure, with its source. */
const NONE = (note?: Fodmap['note'], src?: SourceKey): Fodmap => ({ rating: 'untested', note, src });

export const FODMAP: Record<string, Fodmap> = {
  // ── Ontario ──
  maple: LOWLIST,
  ramps: NONE({ en: 'Not tested. Ramps are alliums, like garlic and onion, which are high in fructans.', de: 'Nicht getestet. Bärlauch-Verwandte sind Lauchgewächse wie Knoblauch und Zwiebel, und die sind reich an Fruktanen.' }),
  rhubarb: L(500, undefined, 'ge-fruit'),
  fiddleheads: NONE(),
  asparagus: HIGH(undefined),
  strawberries: L(74, ['fructose'], 'ge-fruit'),
  peas: HIGH(undefined, { en: 'Monash lists green peas as high.', de: 'Monash führt grüne Erbsen als FODMAP-reich.' }),
  lettuce: LOWLIST,
  cherries: HIGH(['fructose', 'sorbitol']),
  raspberries: L(74, ['fructose'], 'ge-fruit'),
  blueberries: L(500, undefined, 'ge-fruit'),
  corn: AT(38, { en: 'Half a cob (38 g, fresh) tested low.', de: 'Ein halber Kolben (38 g, frisch) wurde als arm getestet.' }),
  zucchini: { rating: 'limited', upTo: 65, src: 'ge-apples' },
  tomatoes: NONE({ en: 'Published figures disagree, so none is shown here.', de: 'Die veröffentlichten Werte widersprechen sich, daher steht hier keiner.' }),
  peaches: HIGH(['sorbitol']),
  plums: HIGH(['sorbitol']),
  pears: HIGH(['fructose']),
  apples: {
    rating: 'limited',
    upTo: 42,
    types: ['sorbitol', 'fructose'],
    src: 'ge-apples',
    note: {
      en: 'Depends on the variety: unpeeled Granny Smith up to 42 g, unpeeled pink apples only 20 g. A whole apple is high in sorbitol and fructose.',
      de: 'Je nach Sorte: Granny Smith mit Schale bis 42 g, rosa Äpfel mit Schale nur 20 g. Ein ganzer Apfel ist reich an Sorbit und Fruktose.',
    },
  },
  grapes: NONE({
    en: 'Concord grapes have not been tested. Seedless table grapes are low FODMAP only up to about 14 g (fructose).',
    de: 'Concord-Trauben wurden nicht getestet. Kernlose Tafeltrauben sind nur bis etwa 14 g FODMAP-arm (Fruktose).',
  }, 'ge-fruit'),
  garlic: HIGH(['fructans']),
  broccoli: {
    rating: 'low',
    upTo: 207,
    types: ['fructose'],
    src: 'ge-broccoli',
    note: { en: 'Florets. The stalks are low only up to 42 g.', de: 'Röschen. Die Stiele sind nur bis 42 g FODMAP-arm.' },
  },
  cauliflower: NONE(),
  kale: L(221, ['gos'], 'ge-kale', { en: 'Monash has tested Tuscan kale (cavolo nero) only.', de: 'Monash hat nur Schwarzkohl (Cavolo nero) getestet.' }),
  carrots: L(500, undefined, 'ge-carrots'),
  beets: NONE(),
  potatoes: L(500, undefined, 'ge-potatoes', { en: 'White and purple, unpeeled.', de: 'Weiße und violette, ungeschält.' }),
  onions: HIGH(['fructans']),
  leeks: HIGH(['fructans']),
  sweetpotato: L(149, ['fructans'], 'ge-potatoes', { en: 'Orange and purple sweet potatoes; white ones up to 139 g.', de: 'Orange und violette Süßkartoffeln; weiße bis 139 g.' }),
  pumpkin: NONE(),
  squash: NONE(),
  brussels: NONE(),
  cranberries: NONE(),
  cabbage: L(193, ['fructans'], 'ge-cabbage', { en: 'Common cabbage; 75 g is a typical low FODMAP serve.', de: 'Weißkohl; 75 g sind eine übliche FODMAP-arme Portion.' }),
  parsnips: AT(75, { en: 'One medium parsnip (75 g) tested low.', de: 'Eine mittlere Pastinake (75 g) wurde als arm getestet.' }),
  mushrooms: HIGH(['mannitol'], { en: 'Common mushrooms.', de: 'Gewöhnliche Champignons.' }),
  cucumbers: LOWLIST,
  peppers: HIGH(undefined, { en: 'Monash lists red bell peppers as high and green ones as low.', de: 'Monash führt rote Paprika als FODMAP-reich, grüne als arm.' }),
  vinetomatoes: NONE({ en: 'Published figures disagree, so none is shown here.', de: 'Die veröffentlichten Werte widersprechen sich, daher steht hier keiner.' }),
  beans: L(119, ['sorbitol'], 'ge-greenbeans'),
  radishes: NONE(),
  spinach: AT(75, { en: 'Baby spinach, 1½ cups (75 g), tested low.', de: 'Babyspinat, 1½ Tassen (75 g), wurde als arm getestet.' }),
  eggplant: LOWLIST,
  celery: L(74, ['mannitol'], 'ge-celery', { en: 'Stalks. The leaves are low up to 243 g.', de: 'Stangen. Die Blätter sind bis 243 g arm.' }),
  watermelon: { rating: 'high', upTo: 23, types: ['fructose'], src: 'ge-fruit', note: { en: 'Low FODMAP only up to 23 g.', de: 'Nur bis 23 g FODMAP-arm.' } },
  cantaloupe: L(149, ['fructans'], 'ge-fruit'),
  nectarines: HIGH(undefined),
  haskap: NONE(),
  currants: NONE(),
  gooseberries: NONE(),
  scapes: NONE({ en: 'Not tested. Garlic itself is high in fructans.', de: 'Nicht getestet. Knoblauch selbst ist reich an Fruktanen.' }),
  rutabaga: NONE(),
  bokchoy: LOWLIST,
  rapini: NONE(),
  daikon: NONE(),
  pawpaw: NONE({ en: 'Not tested. (Not the same fruit as papaya, which is low.)', de: 'Nicht getestet. (Nicht dieselbe Frucht wie Papaya, die arm ist.)' }),
  groundcherries: NONE(),
  morels: NONE(),
  chanterelles: NONE(),

  // ── imports ──
  figs: HIGH(['fructose']),
  persimmons: L(64, ['fructans'], 'ge-fruit'),
  pomegranates: L(52, ['fructans'], 'ge-fruit'),
  chestnuts: NONE(),
  asianpears: HIGH(['fructose', 'sorbitol']),
  clementines: NONE({
    en: 'Monash removed its clementine entry. Mandarins are low up to 96 g (fructose above).',
    de: 'Monash hat den Eintrag für Clementinen entfernt. Mandarinen sind bis 96 g arm (darüber Fruktose).',
  }, 'ge-fruit'),
  pomelo: NONE({ en: 'Not tested. Grapefruit is low up to 120 g.', de: 'Nicht getestet. Grapefruit ist bis 120 g arm.' }, 'ge-fruit'),
  radicchio: NONE(),
  fennel: NONE(),
  chileancherries: HIGH(['fructose', 'sorbitol']),
  kiwi: { rating: 'low', upTo: 275, types: ['fructans'], src: 'ge-fruit', note: { en: 'Green kiwi up to 275 g; gold up to 178 g.', de: 'Grüne Kiwi bis 275 g, gelbe bis 178 g.' } },
  meyer: NONE({ en: 'Not tested as a fruit. Lemon juice is low up to 177 g.', de: 'Als Frucht nicht getestet. Zitronensaft ist bis 177 g arm.' }, 'ge-fruit'),
  caracara: L(151, ['fructose'], 'ge-fruit', { en: 'Cara Cara is a navel orange; navel oranges are low up to 151 g.', de: 'Cara Cara ist eine Navelorange; Navelorangen sind bis 151 g arm.' }),
  bloodoranges: NONE({ en: 'Not tested. Navel oranges are low up to 151 g.', de: 'Nicht getestet. Navelorangen sind bis 151 g arm.' }, 'ge-fruit'),
  sumo: NONE({ en: 'Not tested. Mandarins are low up to 96 g.', de: 'Nicht getestet. Mandarinen sind bis 96 g arm.' }, 'ge-fruit'),
  artichokes: HIGH(['fructans']),
  ataulfo: { rating: 'high', upTo: 8, types: ['fructose'], src: 'ge-fruit', note: { en: 'Mango is low FODMAP only up to 8 g.', de: 'Mango ist nur bis 8 g FODMAP-arm.' } },
  alphonso: { rating: 'high', upTo: 8, types: ['fructose'], src: 'ge-fruit', note: { en: 'Mango is low FODMAP only up to 8 g.', de: 'Mango ist nur bis 8 g FODMAP-arm.' } },
  fava: NONE(),
  lychee: NONE(),
  apricots: NONE(),
  quince: NONE(),
  pricklypear: { rating: 'low', at: 166, src: 'ge-fruit' },
  jujube: NONE(),
  cherimoya: NONE(),
  koreanmelon: NONE(),
  greenalmonds: NONE(),
  durian: L(500, undefined, 'ge-fruit'),
  mangosteen: L(102, ['fructans'], 'ge-fruit'),
  rambutan: NONE({ en: 'Published sources disagree, so none is shown here.', de: 'Die veröffentlichten Quellen widersprechen sich, daher steht hier keine.' }),
  longan: NONE(),
  dates: NONE({ en: 'Fresh dates have not been tested. Dried pitted dates are low up to 45 g.', de: 'Frische Datteln wurden nicht getestet. Getrocknete, entsteinte sind bis 45 g arm.' }, 'ge-fruit'),
};
