/**
 * This week's grocery flyer.
 *
 * Foodland's own flyer page is a JavaScript application, but the flyers
 * themselves are served by Flipp (Wishabi), whose backend answers plain JSON for
 * a postal code — so what arrives here is the same data the flyer renders from,
 * without scraping a rendered page that would break the first time they restyle
 * it.
 */

export interface FlyerItem {
  name: string;
  /** Manufacturer, when the flyer names one separately from the product. */
  brand: string | null;
  /**
   * As printed, a string rather than a number.
   *
   * Flyer prices are not all scalars: "2/$5", "$1.99/lb" and "SAVE 40%" all
   * appear, and rounding them into a float would quietly turn a two-for deal
   * into the wrong single-unit price.
   */
  price: string | null;
  /** Percentage off, when the flyer states one. */
  discountPct: number | null;
  /** Cut-out product photo from the flyer. */
  imageUrl: string | null;
}

export interface Flyer {
  merchant: string;
  /** The flyer's own name, e.g. "Weekly eFlyer 08/06 - 08/12". */
  title: string;
  /** ISO dates the flyer is valid between. */
  validFrom: string;
  validTo: string;
  /** Postal code the flyer was looked up for. */
  postalCode: string;
  items: FlyerItem[];
  fetchedAt: string;
}

/** Whether a flyer is still current, on the viewer's clock. */
export function flyerIsCurrent(flyer: Flyer, now = new Date()): boolean {
  const to = Date.parse(flyer.validTo);
  return Number.isFinite(to) && now.getTime() <= to;
}

/**
 * Days until the flyer expires, rounded toward zero.
 *
 * Negative once it has expired, which the UI uses to say so rather than showing
 * stale prices as though they were live.
 */
export function flyerDaysLeft(flyer: Flyer, now = new Date()): number {
  const to = Date.parse(flyer.validTo);
  if (!Number.isFinite(to)) return 0;
  return Math.floor((to - now.getTime()) / 86_400_000);
}
