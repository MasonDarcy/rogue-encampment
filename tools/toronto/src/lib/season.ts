import type { Produce, Source } from '../data/types';

export type Status = 'peak' | 'season' | 'storage' | 'off';
const RANK: Record<Status, number> = { peak: 3, season: 2, storage: 1, off: 0 };

export function sourceStatus(s: Source, m: number): Status {
  if (s.peak?.includes(m)) return 'peak';
  if (s.months.includes(m)) return 'season';
  if (s.storage?.includes(m)) return 'storage';
  return 'off';
}

export function itemStatus(item: Produce, m: number): { status: Status; source: Source } {
  let best = { status: 'off' as Status, source: item.sources[0] };
  for (const s of item.sources) {
    const st = sourceStatus(s, m);
    if (RANK[st] > RANK[best.status]) best = { status: st, source: s };
  }
  if (item.origin === 'yearround' && best.status === 'off') best.status = 'season';
  return best;
}

/** Months until it is fresh again (season or peak). null if never. */
export function monthsUntilFresh(item: Produce, m: number): number | null {
  for (let k = 1; k < 12; k++) {
    const st = itemStatus(item, (m + k) % 12).status;
    if (st === 'peak' || st === 'season') return k;
  }
  return null;
}

export function seasonOf(m: number): 'winter' | 'spring' | 'summer' | 'autumn' {
  if (m === 11 || m <= 1) return 'winter';
  if (m <= 4) return 'spring';
  if (m <= 7) return 'summer';
  return 'autumn';
}

/** Contiguous circular runs of months: [start, length][] */
export function monthRuns(months: number[]): [number, number][] {
  const set = new Set(months);
  if (set.size === 12) return [[0, 12]];
  const runs: [number, number][] = [];
  for (const m of set) {
    if (set.has((m + 11) % 12)) continue;
    let len = 1;
    while (set.has((m + len) % 12)) len++;
    runs.push([m, len]);
  }
  return runs;
}
