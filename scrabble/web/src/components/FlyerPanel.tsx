/**
 * This week at the Foodland in Madoc.
 *
 * Prices are shown exactly as the flyer prints them — see the note in the
 * server's flyer source about why they stay strings. Items with no price at all
 * are dropped here rather than shown with a dash: a grocery list where half the
 * rows say "—" is worse than a shorter list.
 */

import { useMemo, useState } from 'react';

import type { Flyer } from '@baseball/shared';
import { flyerDaysLeft } from '@baseball/shared';

/** Shown before the list is expanded. Enough to browse, not enough to scroll past. */
const PREVIEW = 12;

export function FlyerPanel({ flyer }: { flyer: Flyer | null }) {
  const [expanded, setExpanded] = useState(false);

  const items = useMemo(
    () => (flyer?.items ?? []).filter((i) => i.price),
    [flyer],
  );

  if (!flyer) return null;

  const daysLeft = flyerDaysLeft(flyer);
  const shown = expanded ? items : items.slice(0, PREVIEW);

  return (
    <section className="instrument flyer-panel">
      <div className="instrument-head">
        <span className="instrument-title">{flyer.merchant} · Madoc</span>
        <span className={`instrument-sub${daysLeft < 0 ? ' is-stale' : ''}`}>
          {daysLeft < 0
            ? 'last week’s flyer'
            : daysLeft === 0
              ? 'last day'
              : `${daysLeft} more day${daysLeft === 1 ? '' : 's'}`}
        </span>
      </div>

      <ul className="flyer-list">
        {shown.map((item, i) => (
          <li key={`${item.name}-${i}`}>
            <span className="flyer-name">
              {item.name}
              {item.brand && <span className="flyer-brand">{item.brand}</span>}
            </span>
            <span className="flyer-price">
              {item.price}
              {item.discountPct != null && (
                <span className="flyer-off">−{Math.round(item.discountPct)}%</span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {items.length > PREVIEW && (
        <button type="button" className="ghost-btn" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Show less' : `All ${items.length} deals`}
        </button>
      )}
    </section>
  );
}
