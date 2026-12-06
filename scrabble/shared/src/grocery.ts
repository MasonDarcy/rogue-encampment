/**
 * Grocery flyers, kept over time.
 *
 * A flyer is a snapshot: it says what a thing costs this week and nothing about
 * whether that is cheap. Recording every week turns it into something more useful —
 * whether the price moved, which shop has it cheapest, and whether "sale" means
 * anything this time.
 *
 * Prices are kept twice on purpose: as printed, and as cents where that is
 * unambiguous. Flyers say "2/$5.00" and "$1.99/lb" as often as they say "$2.99", and
 * a number invented from those would quietly wreck every trend built on it. Anything
 * not a plain single price has `priceCents` null and simply does not appear in the
 * trends.
 */

export interface GroceryStore {
  /** Stable id, e.g. "foodland-madoc". */
  id: string;
  merchant: string;
  /** How it should be named on screen, e.g. "Foodland, Madoc". */
  label: string;
  postalCode: string;
}

/** One item seen on one flyer. */
export interface Observation {
  storeId: string;
  /** Normalised identity of the product, for matching week to week. */
  key: string;
  name: string;
  brand: string | null;
  /** As printed. */
  priceText: string;
  /** Cents, when the printed price is a single unambiguous amount. */
  priceCents: number | null;
  discountPct: number | null;
  /** The flyer's own validity window, ISO dates. */
  validFrom: string;
  validTo: string;
  /** When this observation was recorded. */
  seenAt: string;
}

/** A product's price at one store over time. */
export interface Pricepoint {
  validFrom: string;
  priceCents: number;
  priceText: string;
}

export interface Trend {
  key: string;
  name: string;
  brand: string | null;
  storeId: string;
  storeLabel: string;
  /** Latest and previous price in cents. */
  nowCents: number;
  wasCents: number;
  /** Positive means dearer, negative means cheaper. */
  changePct: number;
  points: Pricepoint[];
}

export interface GroceryReport {
  stores: GroceryStore[];
  /** Everything currently on offer, newest flyer first. */
  current: Observation[];
  /** Products that moved in price since a previous week. */
  cheaper: Trend[];
  dearer: Trend[];
  /** How many weeks of history exist, and how many observations in total. */
  weeksRecorded: number;
  observations: number;
  updatedAt: string;
}

/**
 * A product's identity for matching across weeks and shops.
 *
 * Flyers are not consistent: the same tin is "Compliments Diced Tomatoes 796ml" one
 * week and "COMPLIMENTS Diced Tomatoes, 796 mL" the next. This lowercases, drops
 * punctuation and collapses whitespace, which catches most of it. It will not catch
 * a genuine rename, and that is accepted: a missed match shows up as a product with
 * no history, which is honest, whereas an over-eager match would invent a price
 * change that never happened.
 */
export function productKey(name: string, brand: string | null): string {
  const norm = (s: string): string =>
    s
      .toLowerCase()
      // Split a number from the unit stuck to it, so "796ml" and "796 mL" agree.
      // Without this the same tin fails to match itself week to week, which is the
      // single most likely way this whole record quietly stops working.
      .replace(/(\d)([a-z])/g, '$1 $2')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const b = brand ? norm(brand.split('|')[0] ?? '') : '';
  return `${b}|${norm(name)}`;
}

/**
 * Cents from a printed flyer price, or null if it is not a single amount.
 *
 * Deliberately strict. "2/$5.00" could be halved into 250, and "$1.99/lb" could be
 * treated as 199 — both would compare cleanly against a later week and both would be
 * comparing different things. Null keeps them out of the trends and out of the
 * cheapest-shop comparison, where a wrong number is worse than no number.
 */
export function priceToCents(printed: string): number | null {
  const text = printed.trim();
  // A single amount, optionally with a currency sign. Nothing else on the line.
  const m = /^\$?(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(text);
  if (!m) return null;

  const dollars = Number(m[1]);
  // One decimal digit is tenths: "$8.5" is eight fifty, not eight and five cents.
  const fraction = m[2] ?? '';
  const cents = fraction.length === 1 ? Number(fraction) * 10 : Number(fraction || 0);
  if (!Number.isFinite(dollars) || !Number.isFinite(cents)) return null;

  const total = dollars * 100 + cents;
  /*
   * A ceiling, because a flyer price in the thousands is a parse gone wrong. Set at
   * $2000 rather than something tighter: the general-merchandise banners here carry
   * televisions and appliances, and silently dropping those would make the record
   * look complete when it was not.
   */
  return total > 0 && total <= 200_000 ? total : null;
}

/** "$4.99" from 499. */
export const formatCents = (cents: number): string =>
  `$${(cents / 100).toFixed(2)}`;

/** ISO week-start for grouping, so a flyer's own dates decide the week. */
export const weekOf = (iso: string): string => iso.slice(0, 10);
