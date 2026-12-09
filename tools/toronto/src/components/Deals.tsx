import type { Produce } from '../data/types';
import { FAVORITES } from '../data/stores';
import { comparable, isCurrent, money, priceLabel, type FlyerRow } from '../lib/deals';
import { useDeals } from '../lib/DealsContext';
import { useLang } from '../i18n/LangContext';
import { MiniBadge } from './Badge';

/** The tracker's store name -> the name and colour she knows it by. */
const STORE_LOOK: Record<string, { name: string; color: string }> = Object.fromEntries(
  FAVORITES.filter((s) => s.tracker).map((s) => [s.tracker!, { name: s.name, color: s.color ?? '#a8843c' }]),
);
const storeName = (tracker: string) => STORE_LOOK[tracker]?.name ?? tracker;
const storeColor = (tracker: string) => STORE_LOOK[tracker]?.color ?? '#a8843c';

function useDate() {
  const { lang } = useLang();
  const fmt = new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-CA', { day: 'numeric', month: 'short' });
  return (iso: string) => fmt.format(new Date(`${iso}T12:00:00`));
}

/** Price over time for one unit, one colour per store. */
function HistoryChart({ rows, per }: { rows: FlyerRow[]; per: 'lb' | 'ea' }) {
  const date = useDate();
  const pts = rows
    .map((r) => ({ r, c: comparable(r) }))
    .filter((x) => x.c && x.c.per === per)
    .map((x) => ({ store: x.r.store, t: Date.parse(x.r.observed_on), cents: x.c!.cents, day: x.r.observed_on }))
    .sort((a, b) => a.t - b.t);
  if (pts.length < 2) return null;

  const W = 320;
  const H = 120;
  const pad = { l: 40, r: 10, t: 10, b: 22 };
  const t0 = pts[0].t;
  const t1 = Math.max(pts[pts.length - 1].t, t0 + 7 * 864e5);
  const lo = Math.min(...pts.map((p) => p.cents));
  const hi = Math.max(...pts.map((p) => p.cents));
  const span = Math.max(hi - lo, 20);
  const x = (t: number) => pad.l + ((t - t0) / (t1 - t0)) * (W - pad.l - pad.r);
  const y = (c: number) => pad.t + (1 - (c - lo + span * 0.1) / (span * 1.2)) * (H - pad.t - pad.b);

  const stores = [...new Set(pts.map((p) => p.store))];
  return (
    <svg className="deal-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="price history">
      <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} className="axis" />
      <text x={pad.l - 6} y={y(hi) + 4} className="tick" textAnchor="end">{money(hi)}</text>
      {hi !== lo && <text x={pad.l - 6} y={y(lo) + 4} className="tick" textAnchor="end">{money(lo)}</text>}
      <text x={pad.l} y={H - 6} className="tick">{date(pts[0].day)}</text>
      <text x={W - pad.r} y={H - 6} className="tick" textAnchor="end">{date(pts[pts.length - 1].day)}</text>
      {stores.map((s) => {
        const mine = pts.filter((p) => p.store === s);
        return (
          <g key={s}>
            {mine.length > 1 && (
              <polyline
                points={mine.map((p) => `${x(p.t)},${y(p.cents)}`).join(' ')}
                fill="none"
                stroke={storeColor(s)}
                strokeWidth={1.5}
                strokeOpacity={0.7}
              />
            )}
            {mine.map((p, i) => (
              <circle key={i} cx={x(p.t)} cy={y(p.cents)} r={3.2} fill={storeColor(s)} stroke="var(--paper-2)" strokeWidth={1}>
                <title>{`${storeName(s)} · ${date(p.day)} · ${money(p.cents)}/${per}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Deals for one item: what is on now at her stores, and how it has gone before. */
export function ItemDeals({ item }: { item: Produce }) {
  const deals = useDeals();
  const { t } = useLang();
  const date = useDate();

  if (deals.status === 'loading') return <p className="fine">{t.deals.loading}</p>;
  if (deals.status === 'error') return <p className="fine">{t.deals.error}</p>;

  const rows = deals.byItem.get(item.id) ?? [];
  const now = rows.filter((r) => isCurrent(r));
  const seen = new Set<string>();
  const nowUnique = now.filter((r) => {
    const k = `${r.store}|${r.name}|${r.price_cents}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  // Which unit has the most history: that is the one worth charting.
  const units = rows.map((r) => comparable(r)?.per).filter(Boolean) as ('lb' | 'ea')[];
  const per = units.filter((u) => u === 'lb').length >= units.filter((u) => u === 'ea').length ? 'lb' : 'ea';
  const charted = rows.filter((r) => comparable(r)?.per === per);
  const lowest = charted.reduce<FlyerRow | null>(
    (best, r) => (!best || comparable(r)!.cents < comparable(best)!.cents ? r : best),
    null,
  );
  const first = rows.reduce((d, r) => (r.observed_on < d ? r.observed_on : d), rows[0]?.observed_on ?? '');

  return (
    <div className="deals">
      {nowUnique.length === 0 ? (
        <p className="fine">{t.deals.none}</p>
      ) : (
        <ul className="deal-list">
          {nowUnique.map((r) => (
            <li key={`${r.store}|${r.name}|${r.price_cents}`}>
              <span className="deal-store">
                <i style={{ background: storeColor(r.store) }} />
                {storeName(r.store)}
              </span>
              <span className="deal-price">{priceLabel(r)}</span>
              <span className="deal-line">
                {r.name}
                {r.valid_to && ` · ${t.deals.until(date(r.valid_to))}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {nowUnique.some((r) => !comparable(r)) && <p className="fine">{t.deals.unitNote}</p>}

      {rows.length > 0 && (
        <div className="deal-history">
          <h4>{t.deals.history}</h4>
          <HistoryChart rows={rows} per={per} />
          <p className="fine">
            {t.deals.since(rows.length, date(first))}
            {lowest && (
              <>
                {' · '}
                {t.deals.lowest(`${money(comparable(lowest)!.cents)}/${per}`, storeName(lowest.store), date(lowest.observed_on))}
              </>
            )}
          </p>
          {charted.length < 2 && <p className="fine">{t.deals.building}</p>}
        </div>
      )}
    </div>
  );
}

/** Items on sale at her stores right now, for the month overview. */
export function DealChips({ onPick, items }: { onPick: (p: Produce) => void; items: Produce[] }) {
  const deals = useDeals();
  const L = useLang();
  if (deals.status !== 'ready') return <p className="fine">{deals.status === 'loading' ? L.t.deals.loading : L.t.deals.error}</p>;

  const onSale = items
    .map((p) => {
      const now = (deals.byItem.get(p.id) ?? []).filter((r) => isCurrent(r));
      if (!now.length) return null;
      // Cheapest comparable offer first; otherwise the first one listed.
      const best = [...now].sort((a, b) => (comparable(a)?.cents ?? 1e9) - (comparable(b)?.cents ?? 1e9))[0];
      return { p, best };
    })
    .filter(Boolean) as { p: Produce; best: FlyerRow }[];

  if (!onSale.length) return <p className="fine">{L.t.deals.noneThisWeek}</p>;
  return (
    <div className="chips">
      {onSale.map(({ p, best }) => (
        <button key={p.id} className="chip deal-chip" onClick={() => onPick(p)}>
          <MiniBadge item={p} size={26} />
          {L.item(p).name}
          <span className="chip-price">
            {priceLabel(best)} · {storeName(best.store)}
          </span>
        </button>
      ))}
    </div>
  );
}
