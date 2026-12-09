import type { StoreTag } from './types';

export type Area = 'Annex' | 'Yonge & Eglinton' | 'North York';

export interface Store {
  id: string;
  name: string;
  area: Area;
  /** Rough cross-streets. Verify before relying on these. */
  near: string;
  tags: StoreTag[];
  /** Flyer or website. */
  url?: string;
  /** What `url` leads to, so the link is labelled honestly. */
  urlKind?: 'flyer' | 'site';
  note?: string;
  nearDe?: string;
  noteDe?: string;
  /** One of her regular stores: always listed first, for every item. */
  favorite?: boolean;
  /** The grocery tracker's name for this store, when its flyer is imported there. */
  tracker?: string;
  /** Colour for this store in price charts. */
  color?: string;
}

/**
 * Starter list. Locations are approximate and should be double-checked;
 * map links search Google Maps rather than asserting an address.
 */
export const STORES: Store[] = [
  // Her regular stores, listed first for every item.
  { id: 'healthy-planet-yonge', name: 'Healthy Planet', area: 'Yonge & Eglinton', near: '2529 Yonge St, north of Eglinton', nearDe: 'Yonge St 2529, nördlich der Eglinton', tags: ['all', 'specialty'], url: 'https://www.healthyplanetcanada.com/', urlKind: 'site', favorite: true, tracker: 'Healthy Planet', color: '#5f9a3a' },
  { id: 'ambrosia-avenue', name: 'Ambrosia', area: 'North York', near: '1725 Avenue Rd, north of Lawrence', nearDe: 'Avenue Rd 1725, nördlich der Lawrence', tags: ['all', 'specialty'], favorite: true, tracker: 'Ambrosia', color: '#8e6bbf' },
  { id: 'nofrills-yeg', name: 'No Frills', area: 'Yonge & Eglinton', near: 'near Yonge & Eglinton', nearDe: 'bei Yonge & Eglinton', tags: ['all'], url: 'https://www.nofrills.ca/print-flyer', favorite: true, tracker: 'No Frills (Yonge & Eglinton)', color: '#e0a72a' },

  // Annex
  { id: 'fiesta', name: 'Fiesta Farms', area: 'Annex', near: 'Christie St, south of Dupont', tags: ['all', 'italian', 'local'], url: 'https://fiestafarms.ca/', urlKind: 'site', note: 'Independent. Strong on Ontario and Italian produce.', nearDe: 'Christie St, südlich der Dupont', noteDe: 'Unabhängiger Laden. Stark bei Ware aus Ontario und Italien.' },
  { id: 'loblaws-dupont', name: 'Loblaws', area: 'Annex', near: 'Dupont & Christie', tags: ['all'], url: 'https://www.loblaws.ca/print-flyer' },
  { id: 'metro-bloor', name: 'Metro', area: 'Annex', near: 'Bloor & Spadina', tags: ['all'], url: 'https://www.metro.ca/en/flyer' },
  { id: 'wf-yorkville', name: 'Whole Foods', area: 'Annex', near: 'Yorkville, Avenue Rd & Bloor', tags: ['all', 'specialty'], url: 'https://www.wholefoodsmarket.com/sales-flyer' },
  { id: 'wychwood', name: "The Stop's Farmers' Market", area: 'Annex', near: 'Wychwood Barns, 601 Christie St', tags: ['local'], note: 'Every Saturday, all year, 8 am to 1 pm.', nearDe: 'Wychwood Barns, Christie St 601', noteDe: 'Jeden Samstag, das ganze Jahr, 8 bis 13 Uhr.' },

  // Yonge & Eglinton
  { id: 'metro-yeg', name: 'Metro', area: 'Yonge & Eglinton', near: 'Yonge Eglinton Centre', tags: ['all'], url: 'https://www.metro.ca/en/flyer' },
  { id: 'loblaws-stclair', name: 'Loblaws', area: 'Yonge & Eglinton', near: 'Yonge & St Clair', tags: ['all'], url: 'https://www.loblaws.ca/print-flyer' },
  { id: 'pusateris', name: "Pusateri's", area: 'Yonge & Eglinton', near: 'Avenue Rd, north of Lawrence', tags: ['italian', 'specialty'], url: 'https://www.pusateris.com/', urlKind: 'site', note: 'Pricey, but reliably carries Italian imports.', nearDe: 'Avenue Rd, nördlich der Lawrence', noteDe: 'Teuer, aber zuverlässig mit italienischen Importen.' },

  // North York
  { id: 'hmart', name: 'H Mart', area: 'North York', near: '5545 Yonge St, at Finch', nearDe: 'Yonge St 5545, an der Finch', tags: ['all', 'korean'], note: 'Korean pears, persimmons, napa cabbage, citrus gift boxes. A second store opened at 5803 Yonge (Cummer) in September 2026.', noteDe: 'Koreanische Birnen, Kakis, Chinakohl, Zitrus-Geschenkboxen. Eine zweite Filiale gibt es seit September 2026 an der Yonge St 5803 (Cummer).' },
  { id: 'nofrills-sheppard', name: "Nick's No Frills", area: 'North York', near: '4771 Yonge St, at Sheppard', nearDe: 'Yonge St 4771, an der Sheppard', tags: ['all'], url: 'https://www.nofrills.ca/print-flyer', note: 'Opened September 2026 in the former Whole Foods.', noteDe: 'Seit September 2026 in der ehemaligen Whole-Foods-Filiale.' },
  { id: 'loblaws-bayview', name: 'Loblaws', area: 'North York', near: 'Bayview Village', tags: ['all'], url: 'https://www.loblaws.ca/print-flyer' },
];

export const AREAS: { area: Area; postal: string }[] = [
  { area: 'Annex', postal: 'M5R' },
  { area: 'Yonge & Eglinton', postal: 'M4P' },
  { area: 'North York', postal: 'M2N' },
];

export function mapUrl(s: Store): string {
  const where = s.near.replace(/^near /, '');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} ${where} Toronto`)}`;
}

/** Flyer search across chains (Flipp). Unverified URL pattern; tweak if it stops working. */
export function flyerSearchUrl(query: string, postal: string): string {
  return `https://flipp.com/en-ca/search/${encodeURIComponent(query)}?postal_code=${postal}`;
}

export const FAVORITES: Store[] = STORES.filter((s) => s.favorite);

/** Other stores worth checking for an item, beyond her favourites. */
export function storesFor(tags: StoreTag[]): Store[] {
  return STORES.filter((s) => !s.favorite && s.tags.some((t) => tags.includes(t)));
}
