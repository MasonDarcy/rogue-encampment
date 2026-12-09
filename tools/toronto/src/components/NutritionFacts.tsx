import type { Produce } from '../data/types';
import { NUTRITION, type NutrientKey } from '../data/nutrition';
import { useLang } from '../i18n/LangContext';
import { MiniBadge } from './Badge';

/**
 * Daily Values for adults and children four and older, from Health Canada's
 * Table of Daily Values (Food and Drug Regulations). Percentages below use
 * these, per 100 g of the raw food.
 */
export const DAILY_VALUE: Partial<Record<NutrientKey, number>> = {
  fat: 75, fibre: 28, sugars: 100,
  vitC: 90, vitA: 900, vitK: 120, folate: 400, vitB6: 1.7,
  potassium: 3400, iron: 18, calcium: 1300, magnesium: 420,
};

const UNIT: Record<NutrientKey, string> = {
  kcal: 'kcal', carbs: 'g', sugars: 'g', fibre: 'g', protein: 'g', fat: 'g',
  vitC: 'mg', vitA: 'µg', vitK: 'µg', folate: 'µg', vitB6: 'mg',
  potassium: 'mg', iron: 'mg', calcium: 'mg', magnesium: 'mg',
};

const MICROS: NutrientKey[] = ['vitC', 'vitA', 'vitK', 'folate', 'vitB6', 'potassium', 'magnesium', 'iron', 'calcium'];

export const percentDV = (key: NutrientKey, amount: number | undefined) =>
  amount == null || !DAILY_VALUE[key] ? null : (amount / DAILY_VALUE[key]!) * 100;

function fmt(n: number, lang: string) {
  const digits = n >= 100 ? 0 : n >= 10 ? 1 : n >= 1 ? 1 : 2;
  return n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-CA', { maximumFractionDigits: digits });
}

/** The nutrition panel for one item. */
export function NutritionFacts({ item }: { item: Produce }) {
  const { t, lang } = useLang();
  const n = NUTRITION[item.id];
  if (!n) return <p className="fine">{t.nutrition.none}</p>;
  const v = n.per100g;

  const macros: NutrientKey[] = ['carbs', 'sugars', 'fibre', 'protein', 'fat'];
  // The vitamins and minerals this food is richest in, by share of a day's value.
  const micros = MICROS.map((k) => ({ k, pct: percentDV(k, v[k]) }))
    .filter((x): x is { k: NutrientKey; pct: number } => x.pct != null && x.pct >= 1)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 5);

  return (
    <div className="nutrition">
      <div className="nut-head">
        <span className="nut-kcal">{v.kcal != null ? fmt(v.kcal, lang) : '–'}</span>
        <span className="nut-kcal-unit">kcal</span>
        <span className="nut-per">{t.nutrition.per100}</span>
      </div>

      <dl className="nut-macros">
        {macros.map((k) => (
          <div key={k} className={k === 'sugars' ? 'sub' : ''}>
            <dt>{t.nutrition.names[k]}</dt>
            <dd>{v[k] != null ? `${fmt(v[k]!, lang)} g` : '–'}</dd>
          </div>
        ))}
      </dl>

      {micros.length > 0 && (
        <>
          <h4>{t.nutrition.micros}</h4>
          <ul className="nut-micros">
            {micros.map(({ k, pct }) => (
              <li key={k}>
                <span className="nut-name">{t.nutrition.names[k]}</span>
                <span className="nut-bar" aria-hidden>
                  <i style={{ width: `${Math.min(100, pct)}%` }} />
                </span>
                <span className="nut-pct">
                  {fmt(pct, lang)} %<small> · {fmt(v[k]!, lang)} {UNIT[k]}</small>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {n.standIn && <p className="note">{t.nutrition.standIn(n.usda)}</p>}
      <p className="fine">{t.nutrition.source(n.usda, n.fdcId)}</p>
    </div>
  );
}

/** For the month overview: which in-season items are richest in a few nutrients. */
export function NutritionStars({ items, onPick }: { items: Produce[]; onPick: (p: Produce) => void }) {
  const L = useLang();
  const keys: NutrientKey[] = ['vitC', 'fibre', 'potassium'];
  const rows = keys
    .map((k) => {
      const top = items
        .map((p) => ({ p, pct: percentDV(k, NUTRITION[p.id]?.per100g[k]) }))
        .filter((x): x is { p: Produce; pct: number } => x.pct != null && x.pct > 0)
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 3);
      return { k, top };
    })
    .filter((r) => r.top.length);
  if (!rows.length) return null;

  return (
    <div className="nut-stars">
      {rows.map(({ k, top }) => (
        <div key={k} className="nut-star-row">
          <span className="nut-star-label">{L.t.nutrition.names[k]}</span>
          <div className="chips">
            {top.map(({ p, pct }) => (
              <button key={p.id} className="chip" onClick={() => onPick(p)}>
                <MiniBadge item={p} size={22} />
                {L.item(p).name}
                <span className="chip-price">{fmt(pct, L.lang)} %</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="fine">{L.t.nutrition.starsNote}</p>
    </div>
  );
}
