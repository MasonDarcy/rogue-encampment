/**
 * The Foodland flyer, with whatever price history has accumulated.
 *
 * Two things, in the order they are worth knowing: what moved in price since a previous
 * week, then this week's offers.
 *
 * Six shops were tracked for a while, with a map and a cheapest-of-six comparison. It
 * came out and the reasons are worth keeping: the next nearest shop is forty kilometres
 * away, which is not a trip anybody makes for butter, so the comparison was a number
 * nobody would act on and the map was five pins in another town.
 *
 * Trends cannot exist until a second week has been recorded, and the panel says so
 * plainly rather than showing an empty list that reads as "nothing changed". That
 * distinction matters more here than anywhere else on the page: an empty trend list
 * and a trend list that has not been collected yet look identical.
 */

import { useEffect, useMemo, useRef, useState } from 'react';

import type { GroceryReport, Pricepoint, Trend } from '@baseball/shared';
import { formatCents } from '@baseball/shared';

import { drawLocalMap } from '../lib/localmap.js';

/** How many offers to list before asking. */
const PREVIEW = 14;

export function GroceryPanel() {
  const [report, setReport] = useState<GroceryReport | null>(null);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/grocery')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: GroceryReport) => {
        if (!cancelled) setReport(d);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const offers = useMemo(() => {
    if (!report) return [];
    // Priced things first: an offer with no comparable price is the least useful row.
    return [...report.current].sort(
      (a, b) => Number(b.priceCents != null) - Number(a.priceCents != null),
    );
  }, [report]);

  if (failed && !report) {
    return (
      <section className="instrument grocery">
        <div className="instrument-head">
          <span className="instrument-title">Groceries</span>
        </div>
        <p className="muted">Could not reach the flyer service.</p>
      </section>
    );
  }

  if (!report) {
    return (
      <section className="instrument grocery">
        <div className="instrument-head">
          <span className="instrument-title">Groceries</span>
        </div>
        <p className="muted">Reading this week's flyers…</p>
      </section>
    );
  }

  const shown = expanded ? offers : offers.slice(0, PREVIEW);

  return (
    <section className="instrument grocery">
      <div className="instrument-head">
        <span className="instrument-title">Groceries</span>
        <span className="instrument-sub">
          {report.stores[0]?.label ?? 'Foodland'} ·{' '}
          {report.weeksRecorded < 2
            ? 'first week'
            : `${report.weeksRecorded} weeks of history`}
        </span>
      </div>

      {/* --- what moved -------------------------------------------------- */}
      {report.weeksRecorded < 2 ? (
        <p className="grocery-note">
          Prices are being recorded from this week on. Once a second week is in, this is
          where things that got cheaper or dearer will appear — there is nothing honest
          to show from a single flyer.
        </p>
      ) : (
        <div className="grocery-trends">
          {report.cheaper.length > 0 && (
            <div>
              <h5>Cheaper than last week</h5>
              <ul>
                {report.cheaper.slice(0, 6).map((t) => (
                  <TrendRow key={`${t.storeId}|${t.key}`} trend={t} />
                ))}
              </ul>
            </div>
          )}
          {report.dearer.length > 0 && (
            <div>
              <h5>Gone up</h5>
              <ul>
                {report.dearer.slice(0, 6).map((t) => (
                  <TrendRow key={`${t.storeId}|${t.key}`} trend={t} />
                ))}
              </ul>
            </div>
          )}
          {report.cheaper.length === 0 && report.dearer.length === 0 && (
            <p className="grocery-note">
              Nothing on this week's flyers has been seen at a different price before.
            </p>
          )}
        </div>
      )}

      <ul className="flyer-list">
        {shown.map((item, i) => (
          <li key={`${item.storeId}-${item.key}-${i}`}>
            <span className="flyer-name">
              {item.name}
              {item.brand && <span className="flyer-brand">{item.brand}</span>}
            </span>
            <span className="flyer-price">
              {item.priceText || '—'}
              {item.discountPct != null && (
                <span className="flyer-off">−{Math.round(item.discountPct)}%</span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {offers.length > PREVIEW && (
        <button type="button" className="ghost-btn" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Show less' : `All ${offers.length} offers`}
        </button>
      )}

      <p className="grocery-note is-faint">
        {report.observations.toLocaleString()} prices recorded so far.
      </p>
    </section>
  );
}

function TrendRow({ trend }: { trend: Trend }) {
  const down = trend.changePct < 0;
  return (
    <li>
      <span className="g-name">{trend.name}</span>
      <Sparkline points={trend.points} down={down} />
      <span className="g-price">{formatCents(trend.nowCents)}</span>
      <span className={down ? 'g-delta is-down' : 'g-delta is-up'}>
        {down ? '▼' : '▲'} {Math.abs(Math.round(trend.changePct))}%
      </span>
    </li>
  );
}

/**
 * A price history, as a line.
 *
 * Scaled to its own range rather than to zero: what matters is the shape of the move,
 * and a $4-to-$5 change plotted from zero is a flat line. Two points is enough to draw
 * — the second week is the whole reason this exists.
 */
function Sparkline({ points, down }: { points: Pricepoint[]; down: boolean }) {
  if (points.length < 2) return null;

  const w = 44;
  const h = 14;
  const values = points.map((p) => p.priceCents);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);

  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * (w - 2) + 1;
      const y = h - 1 - ((p.priceCents - min) / span) * (h - 3);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const last = points[points.length - 1]!;
  const lastX = w - 1;
  const lastY = h - 1 - ((last.priceCents - min) / span) * (h - 3);

  return (
    <svg
      className="g-spark"
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      aria-hidden="true"
    >
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.3} opacity={0.75} />
      <circle cx={lastX} cy={lastY} r={1.8} fill={down ? '#1baf7a' : '#eb6834'} />
    </svg>
  );
}
