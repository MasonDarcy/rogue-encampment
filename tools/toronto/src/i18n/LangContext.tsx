import { createContext, useContext, type ReactNode } from 'react';
import type { Produce } from '../data/types';
import type { Store } from '../data/stores';
import { PRODUCE_DE } from '../data/produce.de';
import { monthRuns } from '../lib/season';
import { MONTHS_BY, STRINGS, type Lang, type Strings } from './strings';

export interface LangValue {
  lang: Lang;
  t: Strings;
  months: string[];
  mon: string[];
  /** Produce with names and texts in the current language. */
  item: (p: Produce) => Produce;
  store: (s: Store) => Store;
  /** "Jul–Oct" style range in the current language. */
  range: (months: number[]) => string;
}

export function makeLang(lang: Lang): LangValue {
  const months = MONTHS_BY[lang];
  const mon = months.map((m) => m.slice(0, 3));
  const t = STRINGS[lang];
  return {
    lang,
    t,
    months,
    mon,
    item: (p) => (lang === 'de' ? (PRODUCE_DE[p.id] ?? p) : p),
    store: (s) => (lang === 'de' ? { ...s, near: s.nearDe ?? s.near, note: s.noteDe ?? s.note } : s),
    range: (ms) =>
      monthRuns(ms)
        .map(([s, l]) => (l === 12 ? t.allYear : l === 1 ? mon[s] : `${mon[s]}–${mon[(s + l - 1) % 12]}`))
        .join(', '),
  };
}

const Ctx = createContext<LangValue>(makeLang('de'));

export function LangProvider({ value, children }: { value: LangValue; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
