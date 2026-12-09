import { PRODUCE } from '../data/produce';
import { FAVORITES } from '../data/stores';
import { FIND_WORDS, matchesProduce } from '../data/flyerMatch';

/**
 * Flyer prices at her stores, from the grocery tracker that reads the Flipp
 * flyers every morning on the Pi (c:\dev\grocery, served under /grocery).
 *
 * In production both apps sit behind the same server, so a root-relative
 * '/grocery' reaches it; in development Vite proxies that path to the Pi.
 */
// In Campfire the tracker on the Pi is relayed by the server (server/src/toronto.js).
export const TRACKER = '/api/toronto';

/** One flyer price as the tracker stores it. */
export interface FlyerRow {
  store: string;
  name: string;
  brand: string | null;
  size_value: number | null;
  size_unit: string | null;
  price_cents: number;
  /** 'lb' or 'ea' when the flyer says; otherwise unknown. */
  price_unit: string | null;
  observed_on: string;
  valid_to: string | null;
}

export type DealsByItem = Map<string, FlyerRow[]>;

const LB_PER: Record<string, number> = { lb: 1, g: 1 / 453.592, kg: 2.20462, oz: 1 / 16 };

/**
 * A price we can line up against others: per pound when the weight is known,
 * per item when the flyer says "each", otherwise not comparable at all (a
 * "$1.29" with no unit could be per pound or per squash, and guessing which
 * would put a wrong number on a chart).
 */
export function comparable(row: FlyerRow): { cents: number; per: 'lb' | 'ea' } | null {
  if (row.price_unit === 'lb') return { cents: row.price_cents, per: 'lb' };
  if (row.size_value && row.size_unit && LB_PER[row.size_unit]) {
    const pounds = row.size_value * LB_PER[row.size_unit];
    return { cents: Math.round(row.price_cents / pounds), per: 'lb' };
  }
  if (row.price_unit === 'ea') return { cents: row.price_cents, per: 'ea' };
  return null;
}

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** "$1.49/lb", "$4.99 · 277 g", or just "$1.29" when the flyer gives no unit. */
export function priceLabel(row: FlyerRow): string {
  const p = money(row.price_cents);
  if (row.price_unit === 'lb') return `${p}/lb`;
  if (row.size_value && row.size_unit) return `${p} · ${row.size_value} ${row.size_unit}`;
  if (row.price_unit === 'ea') return `${p}/ea`;
  return p;
}

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Still running today. */
export const isCurrent = (row: FlyerRow, today = localToday()) => !!row.valid_to && row.valid_to >= today;

/** Fetch a year of her stores' flyer prices and sort them under our produce. */
export async function fetchDeals(signal?: AbortSignal): Promise<DealsByItem> {
  const since = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  const stores = FAVORITES.map((s) => s.tracker).filter((x): x is string => !!x);
  const url =
    `${TRACKER}/api/flyer-prices?stores=${encodeURIComponent(stores.join(','))}` +
    `&match=${encodeURIComponent(FIND_WORDS.join(','))}&since=${since}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`tracker answered ${res.status}`);
  const { rows } = (await res.json()) as { rows: FlyerRow[] };

  const byItem: DealsByItem = new Map();
  for (const p of PRODUCE) {
    const mine = rows.filter((r) => matchesProduce(p.id, `${r.brand ?? ''} ${r.name}`));
    if (mine.length) byItem.set(p.id, mine);
  }
  return byItem;
}
