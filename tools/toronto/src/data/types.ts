import type { Art } from '../components/Icon';

export type Origin = 'local' | 'import' | 'yearround';
export type Kind = 'fruit' | 'veg' | 'other';
export type StoreTag = 'all' | 'italian' | 'korean' | 'local' | 'specialty' | 'southasian';

export interface Source {
  region: string;
  /** 0-based months when it's on shelves fresh */
  months: number[];
  /** 0-based months at its best */
  peak?: number[];
  /** 0-based months available from cold storage (local crops) */
  storage?: number[];
  note?: string;
}

export interface Palette {
  main: string;
  accent?: string;
  leaf?: string;
  dark?: string;
}

export interface Produce {
  id: string;
  name: string;
  kind: Kind;
  origin: Origin;
  art: Art;
  colors: Palette;
  sources: Source[];
  blurb: string;
  pick: string;
  keep: string;
  where: StoreTag[];
}

/** Inclusive month range using 1-12 calendar months, wrapping past December. Returns 0-based months. */
export function R(from: number, to: number): number[] {
  const out: number[] = [];
  let m = from;
  for (;;) {
    out.push(m - 1);
    if (m === to) break;
    m = (m % 12) + 1;
  }
  return out;
}
export const ALL = R(1, 12);
