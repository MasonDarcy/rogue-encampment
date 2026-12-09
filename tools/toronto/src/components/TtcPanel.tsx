import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../i18n/LangContext';
import { alertText, commute, fetchTtc, lineStyle, sortAlerts, type TtcAlert, type TtcFeed } from '../lib/ttc';
import { PixelTrain, type TrainStop } from './PixelTrain';

const POLL_MS = 60_000;

/** The stations the little train calls at, in the order of her trip. */
const STOPS: TrainStop[] = [
  { name: 'Eglinton', line: '1' },
  { name: 'Bloor-Yonge', line: '1' },
  { name: 'Bay', line: '2' },
];

/**
 * TTC service right now. Her trip comes first (Line 1 Eglinton → Bloor-Yonge,
 * Line 2 → Bay) with a little train that behaves like the line; then the rest
 * of her lines, routes and stations.
 */
export function TtcPanel() {
  const { lang, t } = useLang();
  const tt = t.ttc;
  const [feed, setFeed] = useState<TtcFeed | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let ctrl = new AbortController();
    const load = () => {
      ctrl.abort();
      ctrl = new AbortController();
      fetchTtc(ctrl.signal)
        .then((f) => {
          setFeed(f);
          setFailed(false);
          setNow(Date.now());
        })
        .catch((err) => err?.name !== 'AbortError' && setFailed(true));
    };
    load();
    const id = window.setInterval(load, POLL_MS);
    return () => {
      ctrl.abort();
      window.clearInterval(id);
    };
  }, []);

  const trip = useMemo(() => (feed ? commute(feed, now) : null), [feed, now]);
  const view = useMemo(() => {
    if (!feed || !trip) return null;
    // Leave out what the trip section already shows.
    const shown = new Set([...trip.alerts.map((c) => c.alert.id), ...trip.access.map((x) => x.alert.id)]);
    return sortAlerts({ ...feed, alerts: feed.alerts.filter((a) => !shown.has(a.id)) }, now);
  }, [feed, trip, now]);

  const time = (iso: string | null) =>
    iso ? new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' }).format(new Date(iso)) : '';

  const Badge = ({ a }: { a: TtcAlert }) => {
    const s = lineStyle(a);
    return (
      <span className={`ttc-line${a.type === 'Subway' ? ' subway' : ''}`} style={{ background: s.bg, color: s.fg }}>
        {s.label}
      </span>
    );
  };

  const Row = ({ a, tag }: { a: TtcAlert; tag?: string }) => {
    const clear = a.effect === 'NO_EFFECT';
    return (
      <li className={`ttc-row${clear ? ' clear' : ''}`}>
        <Badge a={a} />
        <span className="ttc-text">
          {clear && <span className="ttc-ok">✓ </span>}
          {tag && <span className="ttc-tag">{tag}</span>}
          {alertText(a)}
          {a.start && <span className="ttc-since"> · {tt.since(time(a.start))}</span>}
        </span>
      </li>
    );
  };

  const trainLabel = trip ? tt.trainLabel(tt.status[trip.status]) : tt.title;
  const slowOnTrip = trip?.alerts.filter((c) => c.slow) ?? [];
  const otherOnTrip = trip?.alerts.filter((c) => !c.slow) ?? [];

  return (
    <section className="ttc-panel" aria-label={tt.title}>
      <h3>
        {tt.title}
        {feed?.fetchedAt && <span className="ttc-updated">{tt.asOf(time(feed.fetchedAt))}</span>}
      </h3>

      {!feed && <p className="fine">{failed ? tt.unavailable : tt.loading}</p>}

      {trip && view && (
        <>
          <div className="ttc-trip">
            <div className="ttc-route">
              <span className="ttc-line subway" style={{ background: '#f8c300', color: '#2e2618' }}>1</span>
              Eglinton → Bloor-Yonge
              <span className="ttc-line subway" style={{ background: '#00923f', color: '#fff' }}>2</span>
              Bay
            </div>
            <p className={`ttc-status ${trip.status}`}>{tt.status[trip.status]}</p>

            {otherOnTrip.length > 0 && (
              <ul className="ttc-list">
                {otherOnTrip.map((c) => (
                  <Row key={c.alert.id} a={c.alert} tag={c.way === 'both' ? undefined : tt.way[c.way]} />
                ))}
              </ul>
            )}

            {slowOnTrip.length > 0 && (
              <p className="ttc-quiet">
                {tt.slowOnTrip}{' '}
                {slowOnTrip.map((c, i) => (
                  <span key={c.alert.id}>
                    {i > 0 && ', '}
                    {c.alert.stopStart} → {c.alert.stopEnd}
                    {c.way !== 'both' && ` (${tt.way[c.way]})`}
                  </span>
                ))}
              </p>
            )}

            {trip.access.length > 0 && (
              <p className="ttc-quiet">
                {tt.access}{' '}
                {trip.access.map((x, i) => (
                  <span key={x.alert.id} title={x.alert.header}>
                    {i > 0 && ', '}
                    {x.station} ({x.what === 'Elevator' ? tt.elevator : tt.escalator})
                  </span>
                ))}
              </p>
            )}

            <PixelTrain status={trip.status} stops={STOPS} label={trainLabel} />
          </div>

          {(view.mine.length > 0 || view.slow.length > 0 || view.access.length > 0 || view.elsewhere.length > 0) && (
            <h4 className="ttc-sub">{tt.more}</h4>
          )}
          {view.mine.length > 0 && (
            <ul className="ttc-list">
              {view.mine.map((a) => (
                <Row key={a.id} a={a} />
              ))}
            </ul>
          )}
          {view.slow.length > 0 && (
            <p className="ttc-quiet">
              {tt.slow}{' '}
              {view.slow.map((s, i) => (
                <span key={s.line}>
                  {i > 0 && ', '}
                  {tt.line(s.line)}: {s.count}
                </span>
              ))}
            </p>
          )}
          {view.access.length > 0 && (
            <p className="ttc-quiet">
              {tt.access}{' '}
              {view.access.map((x, i) => (
                <span key={x.alert.id} title={x.alert.header}>
                  {i > 0 && ', '}
                  {x.station} ({x.what === 'Elevator' ? tt.elevator : tt.escalator})
                </span>
              ))}
            </p>
          )}
          {view.elsewhere.length > 0 && (
            <ul className="ttc-list">
              {view.elsewhere.map((a) => (
                <Row key={a.id} a={a} />
              ))}
            </ul>
          )}

          {feed?.stale && <p className="fine">{tt.stale}</p>}
        </>
      )}

      <p className="fine">
        <a href="https://www.ttc.ca/service-alerts" target="_blank" rel="noopener noreferrer">
          {tt.all}
        </a>
      </p>
    </section>
  );
}
