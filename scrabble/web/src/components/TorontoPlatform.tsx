/**
 * The crossword's Toronto months: a subway platform above the puzzle.
 *
 * Like the screens on a TTC platform, a dark board carries the time, the weather in
 * the city and how the subway is running; under it Jane's pixel train calls at
 * Lawrence and down Line 1 (PixelTrain, from her page) and runs late, slow or not at all with the real
 * Line 1 and Line 2. The weather is the family server's own Toronto reading, the same
 * one the friends' page uses; the subway is the TTC's alerts, through the grocery
 * tracker that already fetches them for Jane.
 */

import { useEffect, useState } from 'react';

import type { Conditions } from '@baseball/shared';

import { fetchSubway, type SubwayNews } from '../lib/ttc.js';
import { PixelTrain, type TrainStop } from './PixelTrain.js';

// Lawrence first, the family's station, then on down the line.
const STOPS: TrainStop[] = [
  { name: 'Lawrence', line: '1' },
  { name: 'Eglinton', line: '1' },
  { name: 'Bloor-Yonge', line: '1' },
];

const SAID: Record<SubwayNews['status'], string> = {
  normal: 'Lines 1 and 2: regular service',
  slow: 'Lines 1 and 2: slow zones, otherwise moving',
  delay: 'Subway delays',
  stopped: 'No subway service on part of the line',
};

/** The time in Toronto, as the platform clock shows it. */
const clock = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit' }).format(new Date());

export function TorontoPlatform() {
  const [weather, setWeather] = useState<Conditions | null>(null);
  const [subway, setSubway] = useState<SubwayNews | null>(null);
  const [now, setNow] = useState(clock);

  useEffect(() => {
    const ctrl = new AbortController();
    const load = () => {
      fetch('/api/conditions?place=toronto', { signal: ctrl.signal })
        .then((r) => (r.ok ? (r.json() as Promise<Conditions>) : Promise.reject(new Error(String(r.status)))))
        .then(setWeather)
        .catch(() => undefined);
      fetchSubway(ctrl.signal)
        .then(setSubway)
        .catch(() => undefined);
    };
    load();
    // Both sources refresh on the server every few minutes; asking more often learns nothing.
    const data = window.setInterval(load, 5 * 60_000);
    const tick = window.setInterval(() => setNow(clock()), 15_000);
    return () => {
      ctrl.abort();
      window.clearInterval(data);
      window.clearInterval(tick);
    };
  }, []);

  const w = weather?.weather;
  const status = subway?.status ?? 'normal';
  const trainLabel = `A subway train calling at ${STOPS.map((s) => s.name).join(', ')}. ${subway ? SAID[status] : ''}`;

  return (
    <div className="to-platform">
      <div className="to-screen" role="status">
        <span className="to-clock">{now}</span>
        <span className="to-weather">
          {w ? (
            <>
              Toronto {Math.round(w.temperatureC)}° · {w.description}
              {Math.round(w.apparentC) !== Math.round(w.temperatureC) && ` · feels ${Math.round(w.apparentC)}°`}
            </>
          ) : (
            'Toronto'
          )}
        </span>
        <span className={`to-subway is-${status}`} title={subway?.headline ?? undefined}>
          <span className="to-bullet is-1">1</span>
          <span className="to-bullet is-2">2</span>
          {subway ? (subway.headline && status !== 'normal' ? subway.headline.replace(/^[^:]{1,40}:\s*/, '') : SAID[status]) : '…'}
        </span>
      </div>
      <PixelTrain status={status} stops={STOPS} label={trainLabel} />
    </div>
  );
}
