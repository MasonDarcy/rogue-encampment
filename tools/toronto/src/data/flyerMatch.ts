/**
 * Which flyer lines are which produce.
 *
 * Flyer names are written for shoppers, not machines: "SWEET POTATOES ACORN,
 * BUTTERNUT, BUTTERCUP or SPAGHETTI SQUA..." is one line covering two of our
 * items, and Healthy Planet's flyer lists "D-Mannose & Cranberry" capsules a
 * few rows from fresh cranberries. So each item gets:
 *
 *   find  short words the tracker narrows its search with (cheap, generous)
 *   re    what a line must actually say to count as this item (strict)
 *   not   what disqualifies it for this item, on top of NOT_PRODUCE below
 *
 * A line may legitimately count for two items (that squash line is both
 * sweet potatoes and winter squash). When in doubt a rule leaves a line out:
 * a missing deal is a shrug, a supplement listed as fruit is a lie.
 */

export interface FlyerRule {
  find: string[];
  re: RegExp;
  not?: RegExp;
}

/** Things that share produce words but are not fresh produce. */
export const NOT_PRODUCE =
  /\b(juices?|juicy drink|smoothies?|frozen|dried|canned|chips|crisps|cereal|granola|bars?|cookies?|muffins?|breads?|loaf|yogh?o?urts?|ice cream|jams?|jelly|preserves?|sauces?|soups?|salsa|ketchup|capsules?|tablets?|softgels?|vitamins?|supplements?|probiotics?|chewables?|powders?|extracts?|oils?|teas?|cleaners?|soaps?|shampoo|lotion|candles?|popcorn|seeds?|pie mix|purees?|pouch(es)?|cand(y|ies)|gumm(y|ies)|kombucha|drinks?|beverages?|wine|cider|vinegar|kefir|cheese|crackers?|pies?(?! pumpkin)|tarts?|cakes?|spread|dressing|dips?|hummus|baby food|flavou?r(ed)?|scented|urinary|bladder|d-mannose|trays?|platters?|ready to cook|glazed|eggnog|toast)\b|\d+\s*ml\b/i;

export const FLYER_RULES: Record<string, FlyerRule> = {
  maple: { find: ['maple'], re: /maple syrup/i, not: /table syrup|pancake syrup/i },
  ramps: { find: ['ramp', 'wild leek'], re: /\bramps\b|wild leeks?/i },
  rhubarb: { find: ['rhubarb'], re: /rhubarb/i },
  fiddleheads: { find: ['fiddlehead'], re: /fiddlehead/i },
  asparagus: { find: ['asparagus'], re: /asparagus/i },
  strawberries: { find: ['strawberr'], re: /strawberr/i, not: /tomato/i },
  peas: { find: ['snap pea', 'snow pea', 'green pea', 'sugar snap'], re: /(snap|snow|green|shelling) peas?\b|sugar snaps?/i },
  lettuce: { find: ['lettuce', 'romaine', 'mesclun', 'spring mix', 'arugula'], re: /lettuce|romaine|mesclun|spring mix|arugula/i, not: /kit/i },
  cherries: { find: ['cherr'], re: /\bcherr(y|ies)\b/i, not: /tomato|chile|maraschino|ground/i },
  raspberries: { find: ['raspberr'], re: /raspberr/i },
  blueberries: { find: ['blueberr'], re: /blueberr/i },
  corn: { find: ['corn'], re: /\bcorn\b/i, not: /flakes?|starch|tortilla|corned|syrup|meal|kernels?|dogs?|nuts?/i },
  zucchini: { find: ['zucchini'], re: /zucchini/i, not: /noodles?/i },
  tomatoes: {
    find: ['tomato'],
    re: /\btomato(es)?\b/i,
    not: /vine|grape|cherry|paste|diced|crushed|strained|stewed|sun.?dried|whole peeled/i,
  },
  peaches: { find: ['peach'], re: /\bpeach(es)?\b/i, not: /mango|nectar|cups?/i },
  plums: { find: ['plum'], re: /\bplums?\b/i, not: /tomato/i },
  pears: { find: ['pear'], re: /\bpears?\b/i, not: /asian|nashi|korean|cups?|prickly|cactus/i },
  apples: { find: ['apple'], re: /\bapples?\b/i, not: /applewood|apple ?sauce|crisp|custard/i },
  // Our item is Concord grapes; ordinary seedless table grapes are something else.
  grapes: { find: ['concord', 'niagara grape', 'coronation'], re: /concord|niagara grapes?|coronation grapes?/i },
  garlic: { find: ['garlic'], re: /\bgarlic\b/i, not: /salt|butter|aioli|minced|chopped|naan|breadsticks?|bouillon/i },
  broccoli: { find: ['broccoli'], re: /broccoli/i, not: /slaw|raab|rabe/i },
  cauliflower: { find: ['cauliflower'], re: /cauliflower/i, not: /rice|pizza|crust|bites|wings/i },
  kale: { find: ['kale'], re: /\bkale\b/i },
  carrots: { find: ['carrot'], re: /\bcarrots?\b/i },
  // "Beet root" in the natural-food flyers is usually a powder or juice.
  beets: { find: ['beet'], re: /\bbeets\b/i },
  potatoes: { find: ['potato'], re: /\bpotato(es)?\b/i, not: /sweet|fries|tots|hash|mashed|salad|wedges|skins|gnocchi|perogies|pierogi|betty crocker|scalloped|au gratin|instant/i },
  onions: { find: ['onion'], re: /\bonions?\b/i, not: /rings?|green onion|soup/i },
  leeks: { find: ['leek'], re: /\bleeks?\b/i, not: /wild/i },
  sweetpotato: { find: ['sweet potato', 'sweet-potato'], re: /sweet[- ]potato/i, not: /fries|tots/i },
  pumpkin: { find: ['pumpkin'], re: /pumpkin/i, not: /spice|latte|loaf/i },
  squash: {
    find: ['squash', 'butternut', 'acorn', 'delicata', 'kabocha'],
    re: /squash|butternut|delicata|kabocha|\bacorn\b/i,
    not: /ravioli|pasta|pumpkin/i,
  },
  brussels: { find: ['brussels'], re: /brussels/i },
  cranberries: { find: ['cranberr'], re: /cranberr/i, not: /cocktail|blend/i },
  cabbage: { find: ['cabbage', 'napa', 'savoy'], re: /cabbage|\bnapa\b|savoy/i, not: /rolls?|slaw|kimchi/i },
  parsnips: { find: ['parsnip'], re: /parsnip/i },
  mushrooms: {
    find: ['mushroom'],
    re: /mushroom/i,
    not: /gravy|lion'?s mane|reishi|chaga|cordyceps|turkey tail|coffee|cream of/i,
  },
  cucumbers: { find: ['cucumber'], re: /cucumber/i, not: /pickles?|dill|tzatziki/i },
  peppers: {
    find: ['pepper'],
    re: /\b(bell|sweet|red|yellow|orange|green|mini|field|greenhouse)\b[^,]*\bpeppers?\b|\bpeppers\b/i,
    not: /black pepper|peppercorns?|jalape|chil[ei]|hot pepper|stuffed|roasted red|jack|ground|flakes?/i,
  },
  vinetomatoes: { find: ['vine'], re: /tomato[^,]*\bon (the )?vine\b|\bvine\b[^,]*tomato|\bTOV\b/i },
  figs: { find: ['fig'], re: /\bfigs?\b/i, not: /newton/i },
  persimmons: { find: ['persimmon', 'kaki', 'sharon'], re: /persimmon|\bkaki\b|sharon fruit/i },
  pomegranates: { find: ['pomegranate'], re: /pomegranate/i, not: /molasses/i },
  chestnuts: { find: ['chestnut'], re: /chestnut/i, not: /water chestnut/i },
  asianpears: { find: ['asian pear', 'nashi', 'korean pear', 'singo'], re: /asian pears?|nashi|korean pears?|singo/i },
  clementines: { find: ['clementine', 'mandarin', 'tangerine'], re: /clementines?|mandarins?|tangerines?/i, not: /syrup|cups?|segments/i },
  pomelo: { find: ['pomelo'], re: /pomelo/i },
  radicchio: { find: ['radicchio', 'treviso'], re: /radicchio|treviso/i },
  fennel: { find: ['fennel'], re: /fennel/i },
  chileancherries: { find: ['cherr'], re: /\bcherr(y|ies)\b/i, not: /tomato|maraschino|ground/i },
  kiwi: { find: ['kiwi'], re: /\bkiwis?\b|kiwifruit/i },
  meyer: { find: ['meyer'], re: /meyer lemons?/i },
  caracara: { find: ['cara cara'], re: /cara ?cara/i },
  bloodoranges: { find: ['blood orange'], re: /blood oranges?/i },
  sumo: { find: ['sumo'], re: /\bsumo\b/i },
  artichokes: { find: ['artichoke'], re: /artichokes?/i, not: /hearts|marinated|jar/i },
  ataulfo: { find: ['ataulfo', 'honey mango', 'champagne mango'], re: /ataulfo|honey mangoe?s?|champagne mangoe?s?/i },
  alphonso: { find: ['alphonso'], re: /alphonso/i },
  fava: { find: ['fava', 'broad bean'], re: /\bfava\b|broad beans?/i },
  lychee: { find: ['lychee', 'litchi'], re: /lychees?|litchis?/i },
  apricots: { find: ['apricot'], re: /apricots?/i },
  beans: {
    find: ['green bean', 'yellow bean', 'wax bean', 'string bean', 'french bean', 'runner bean'],
    re: /\b(green|yellow|wax|snap|string|french|runner) beans?\b/i,
    not: /baked|kidney|black|chick|refried|edamame|lima/i,
  },
  radishes: { find: ['radish'], re: /\bradish(es)?\b/i, not: /daikon|korean|oriental|lo bok|kimchi/i },
  spinach: { find: ['spinach'], re: /spinach/i, not: /pasta|wraps?|spanakopita|artichoke|ravioli|tortellini/i },
  eggplant: { find: ['eggplant', 'aubergine'], re: /eggplants?|aubergines?/i, not: /parm|baba/i },
  celery: { find: ['celery'], re: /\bcelery\b/i, not: /salt|root|celeriac/i },
  watermelon: { find: ['watermelon'], re: /watermelon/i },
  cantaloupe: { find: ['cantaloupe', 'muskmelon'], re: /cantaloupes?|muskmelons?/i },
  nectarines: { find: ['nectarine'], re: /nectarines?/i },
  haskap: { find: ['haskap', 'honeyberr'], re: /haskap|honeyberr/i },
  // Plain "currants" on a flyer are usually the dried Zante kind.
  currants: { find: ['currant'], re: /\b(red|white|fresh) currants?\b/i },
  gooseberries: { find: ['gooseberr'], re: /gooseberr/i, not: /cape|golden/i },
  scapes: { find: ['scape'], re: /garlic scapes?/i },
  rutabaga: { find: ['rutabaga', 'turnip'], re: /rutabagas?|waxed turnips?/i },
  bokchoy: { find: ['bok choy', 'pak choi', 'shanghai'], re: /bok ?choy|pak ?choi|shanghai (bok )?choy/i },
  rapini: { find: ['rapini', 'raab', 'rabe'], re: /rapini|broccoli ra(ab|be)/i },
  daikon: { find: ['daikon', 'korean radish', 'lo bok'], re: /daikon|korean radish|lo bok/i, not: /kimchi|pickled/i },
  pawpaw: { find: ['pawpaw', 'paw paw'], re: /\bpaw ?paws?\b/i },
  groundcherries: { find: ['ground cherr', 'groundcherr', 'physalis'], re: /ground ?cherr|physalis/i },
  morels: { find: ['morel'], re: /\bmorels?\b/i },
  chanterelles: { find: ['chanterelle'], re: /chanterelles?/i },
  quince: { find: ['quince'], re: /\bquinces?\b/i, not: /paste|membrillo/i },
  pricklypear: { find: ['prickly pear', 'cactus pear'], re: /prickly pears?|cactus pears?/i },
  // "Jujubes" in a supermarket flyer are almost always the candy.
  jujube: { find: ['jujube'], re: /(fresh|chinese|korean) jujubes?/i },
  cherimoya: { find: ['cherimoya', 'custard apple'], re: /cherimoyas?|custard apples?/i },
  koreanmelon: { find: ['korean melon', 'chamoe'], re: /korean melons?|chamoe/i },
  greenalmonds: { find: ['green almond'], re: /green almonds?/i },
  durian: { find: ['durian'], re: /durians?/i },
  mangosteen: { find: ['mangosteen'], re: /mangosteens?/i },
  rambutan: { find: ['rambutan'], re: /rambutans?/i },
  longan: { find: ['longan'], re: /longans?/i },
  dates: { find: ['barhi', 'barhee', 'fresh date'], re: /barh(i|ee)|fresh dates?|dates on the (branch|vine)/i },
};

/** Chilean cherries are told from Ontario ones by the flyer saying so. */
const CHILE = /chile|chilean/i;

/** Does a flyer line count as this produce item? */
export function matchesProduce(id: string, line: string): boolean {
  const rule = FLYER_RULES[id];
  if (!rule) return false;
  if (!rule.re.test(line)) return false;
  if (NOT_PRODUCE.test(line)) return false;
  if (rule.not?.test(line)) return false;
  if (id === 'chileancherries' && !CHILE.test(line)) return false;
  return true;
}

/** Every narrowing word, once, for the tracker's search. */
export const FIND_WORDS: string[] = [...new Set(Object.values(FLYER_RULES).flatMap((r) => r.find))];
