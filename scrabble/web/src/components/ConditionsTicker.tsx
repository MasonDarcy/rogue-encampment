/**
 * Conditions in the top bar.
 *
 * Cycles rather than scrolls. A marquee was tried on the outfield ribbon board
 * earlier in this project and abandoned for the same reason it would fail here:
 * you only ever catch a fragment of a moving sentence, and by the time you have
 * found the start it has gone. Holding each reading still for a few seconds and
 * swapping with a fade means every one of them is readable for its whole turn.
 */

import { useEffect, useMemo, useState } from 'react';

import type { Conditions } from '@baseball/shared';
import { aqiBand, compassPoint, uvBand } from '@baseball/shared';

/** Seconds each reading holds before the next one fades in. */
const HOLD_MS = 5000;
const FADE_MS = 400;

interface Item {
  label: string;
  value: string;
  /** Marks a reading worth noticing, which is coloured rather than just shown. */
  alert?: boolean;
}

function buildItems(conditions: Conditions | null): Item[] {
  if (!conditions) return [];
  const { weather: w, air, forecast } = conditions;
  const items: Item[] = [];

  // Which park these readings belong to. Worth its own turn: the whole point
  // of the change is that the weather follows the game, and naming the park is
  // what makes that legible rather than mysterious.
  if (conditions.venue) {
    items.push({
      label: 'At',
      value:
        conditions.venue.name +
        (conditions.venue.roof === 'open' ? '' : ' · roof'),
    });
  }

  if (w) {
    items.push({
      label: conditions.place,
      value: `${Math.round(w.temperatureC)}°C · ${w.description}`,
    });
    // Only worth its own turn when it differs enough to be news.
    if (Math.abs(w.apparentC - w.temperatureC) >= 2) {
      items.push({ label: 'Feels like', value: `${Math.round(w.apparentC)}°C` });
    }
    items.push({
      label: 'Wind',
      value:
        `${Math.round(w.windKph)} km/h ${compassPoint(w.windDirectionDeg)}` +
        (w.gustKph && w.gustKph > w.windKph + 8
          ? ` · gusts ${Math.round(w.gustKph)}`
          : ''),
    });
    items.push({ label: 'Humidity', value: `${Math.round(w.humidityPct)}%` });
    if (w.pressureHpa) {
      items.push({ label: 'Pressure', value: `${Math.round(w.pressureHpa)} hPa` });
    }
    if (w.visibilityM != null && w.visibilityM < 20000) {
      items.push({
        label: 'Visibility',
        value: `${(w.visibilityM / 1000).toFixed(1)} km`,
        alert: w.visibilityM < 2000,
      });
    }
  }

  if (air?.usAqi != null) {
    const band = aqiBand(air.usAqi);
    items.push({
      label: 'Air quality',
      value: `${Math.round(air.usAqi)} · ${band.label}`,
      alert: band.severity >= 2,
    });
  }
  if (air?.uvIndex != null) {
    const band = uvBand(air.uvIndex);
    items.push({
      label: 'UV index',
      value: `${air.uvIndex.toFixed(1)} · ${band.label}`,
      alert: band.severity >= 2,
    });
  }

  const today = forecast?.[0];
  if (today) {
    items.push({
      label: 'Today',
      value:
        `${today.description} · ${Math.round(today.maxC)}° / ${Math.round(today.minC)}°` +
        (today.precipitationProbabilityPct != null
          ? ` · ${today.precipitationProbabilityPct}% rain`
          : ''),
    });
  }

  // Anything the server flagged as an advisory goes in the rotation too. For a
  // US park these include live National Weather Service alerts for the park's
  // own coordinates, which is why they are worth colouring.
  for (const t of conditions.ticker ?? []) {
    if (t.kind === 'advisory') items.push({ label: 'Alert', value: t.text, alert: true });
  }

  // Local headlines from the ballpark's city.
  for (const t of (conditions.ticker ?? []).filter((i) => i.kind === 'news').slice(0, 4)) {
    items.push({ label: t.source ?? 'News', value: t.text });
  }

  // And the weather where the viewer actually is, which is why this was built
  // in the first place and should not disappear just because the game moved.
  if (conditions.home) {
    items.push({
      label: conditions.home.place,
      value: `${Math.round(conditions.home.temperatureC)}°C · ${conditions.home.description}`,
    });
  }

  return items;
}

export function ConditionsTicker({ conditions }: { conditions: Conditions | null }) {
  const items = useMemo(() => buildItems(conditions), [conditions]);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (items.length <= 1) return;

    // Fade out, swap, fade back in — so a reading never changes mid-glance.
    const hold = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setIndex((i) => (i + 1) % items.length);
        setVisible(true);
      }, FADE_MS);
    }, HOLD_MS);

    return () => window.clearInterval(hold);
  }, [items.length]);

  // The list can shrink when a reading stops being notable.
  const item = items[index % Math.max(1, items.length)];
  if (!item) return null;

  return (
    <div
      className="conditions-ticker"
      aria-live="polite"
      aria-atomic="true"
      title={items.map((i) => `${i.label}: ${i.value}`).join('  ·  ')}
    >
      <span className={`ticker-body${visible ? '' : ' is-fading'}`}>
        <span className="ticker-label">{item.label}</span>
        <span className={`ticker-value${item.alert ? ' is-alert' : ''}`}>{item.value}</span>
      </span>
      <span className="ticker-dots" aria-hidden="true">
        {items.map((_, i) => (
          <i key={i} className={i === index ? 'is-on' : undefined} />
        ))}
      </span>
    </div>
  );
}
