/**
 * Wildfires near the cottage.
 *
 * A range plot rather than a geographic map. At 300km the continental outline this
 * project already has is one straight coastline and a corner of a lake — useless.
 * What is actually wanted is "how far, and which way", and concentric rings with a
 * compass answer that far better than a map at this scale ever could.
 *
 * Three things are shown because they answer three different questions: the Fire
 * Weather Index says how readily the bush would burn today, mapped perimeters say
 * where something is actually burning, and satellite hotspots say what was seen in
 * the last day — most of which are small or agricultural, so they are drawn small
 * and quietly.
 */

import { useEffect, useRef, useState } from 'react';

import type { FireWatch as Watch } from '@baseball/shared';
import { FIRE_RANGES, compass, fireDanger, ringsFor } from '@baseball/shared';

import { drawLocalMap } from '../lib/localmap.js';

export function FireWatchPanel() {
  const [watch, setWatch] = useState<Watch | null>(null);
  const [failed, setFailed] = useState(false);
  /**
   * How far out to look.
   *
   * Each range is a separate query rather than a filter on a wider one, and the
   * server caches each — so flipping back and forth is instant after the first look
   * at a range. Kept in state rather than derived from the response so the buttons
   * stay responsive while a wider query is still running.
   */
  const [radiusKm, setRadiusKm] = useState(300);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      fetch(`/api/fires?radiusKm=${radiusKm}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((d: Watch) => {
          if (!cancelled) {
            setWatch(d);
            setFailed(false);
          }
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    load();
    // Satellites pass a few times a day; the server caches for half an hour.
    const timer = window.setInterval(load, 10 * 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [radiusKm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !watch) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(150, Math.floor(wrap.getBoundingClientRect().width));
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const styles = getComputedStyle(wrap);
      const v = (name: string, fallback: string) =>
        styles.getPropertyValue(name).trim() || fallback;
      const hot = v('--field-led-alert', '#e5533f');
      const warm = v('--field-led', '#ffa41f');
      const ink = v('--field-led-bright', '#fff4de');

      /*
       * Land, lakes, rings and towns, all through one projection. The returned
       * projector is then used for the fires themselves, so a hotspot sitting on Lake
       * Ontario is sitting on Lake Ontario rather than approximately near it.
       */
      const project = drawLocalMap({
        ctx,
        size,
        centreLat: watch.latitude,
        centreLon: watch.longitude,
        radiusKm: watch.radiusKm,
        rings: ringsFor(watch.radiusKm),
        palette: {
          board: v('--field-board', '#0d1210'),
          land: v('--field-wall', '#2f3a34'),
          coast: v('--field-led', '#ffa41f'),
          water: v('--field-board', '#0d1210'),
          grid: v('--field-led-dim', '#6b4a12'),
          town: v('--field-led-cool', '#4ec3e0'),
          label: ink,
        },
      });

      const cx = size / 2;
      const cy = size / 2;

      // Hotspots: small and dim. Most are nothing.
      for (const h of watch.hotspots) {
        const { x, y } = project(h.latitude, h.longitude);
        ctx.fillStyle = warm;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Mapped fires: sized by area, with a halo so they are the thing you see.
      for (const f of watch.perimeters) {
        const { x, y } = project(f.latitude, f.longitude);
        // Square root, so a fire ten times the size is about three times as wide
        // rather than ten — area is what the number is, and radius is what is drawn.
        const r = Math.max(3, Math.min(11, Math.sqrt(f.areaHa) * 0.18));
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
        g.addColorStop(0, 'rgba(229,83,63,0.55)');
        g.addColorStop(1, 'rgba(229,83,63,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = hot;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Home, last, on top of everything.
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [watch]);

  if (failed && !watch) {
    return (
      <section className="instrument fire-watch">
        <div className="instrument-head">
          <span className="instrument-title">Fire watch</span>
        </div>
        <p className="muted">
          Cannot reach the fire service. That is not the same as no fires, so this is
          saying so rather than showing an empty map.
        </p>
      </section>
    );
  }

  if (!watch) {
    return (
      <section className="instrument fire-watch">
        <div className="instrument-head">
          <span className="instrument-title">Fire watch</span>
        </div>
        <p className="muted">Asking Natural Resources Canada…</p>
      </section>
    );
  }

  const nearest = watch.perimeters[0];
  const band = watch.weather?.fwi != null ? fireDanger(watch.weather.fwi) : null;

  return (
    <section className="instrument fire-watch">
      <div className="instrument-head">
        <span className="instrument-title">Fire watch</span>
        <span className="instrument-sub">
          {watch.stale ? 'last known · ' : ''}
          {watch.radiusKm} km
          {watch.radiusKm !== radiusKm && ' · loading…'}
        </span>
      </div>

      {/*
        The headline: how readily the bush would burn today.
        The fire codes come from a noon observation, so overnight the nearest stations
        carry nulls and there is genuinely nothing to report. Saying so is better than
        omitting the line, which would look like the panel had failed to load.
      */}
      {!band && (
        <p className="fire-danger sev-0">
          <span className="fire-fine">
            No fire-weather station within {watch.radiusKm} km has posted an index yet
            today. The codes are worked out from a midday reading.
          </span>
        </p>
      )}
      {band && watch.weather && (
        <p className={`fire-danger sev-${band.severity}`}>
          <strong>{band.label}</strong> fire danger
          <span className="fire-fine">
            index {watch.weather.fwi?.toFixed(1)} at {watch.weather.station.toLowerCase()},{' '}
            {watch.weather.distanceKm.toFixed(0)} km
          </span>
        </p>
      )}

      <div className="fire-zoom" role="group" aria-label="How far to look">
        {FIRE_RANGES.map((range) => (
          <button
            key={range.radiusKm}
            type="button"
            className={range.radiusKm === radiusKm ? 'is-on' : undefined}
            onClick={() => setRadiusKm(range.radiusKm)}
            aria-pressed={range.radiusKm === radiusKm}
            title={`${range.radiusKm} km`}
          >
            {range.label}
          </button>
        ))}
      </div>

      <div className="fire-plot" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            nearest
              ? `Fire map: nearest mapped fire ${nearest.distanceKm.toFixed(0)} kilometres ${compass(nearest.bearing)}`
              : `Fire map: no mapped fires within ${watch.radiusKm} kilometres`
          }
        />
      </div>

      <ul className="fire-facts">
        <li>
          {/* The window is on the label, because "mapped fires" without one invites
              the reading that a perimeter last seen in spring is burning today. */}
          <span>Burning, 10d</span>
          <strong>{watch.perimeters.length}</strong>
        </li>
        <li>
          <span>Hotspots, 24h</span>
          <strong>{watch.hotspots.length}</strong>
        </li>
        {nearest ? (
          <li>
            <span>Nearest</span>
            <strong>
              {nearest.distanceKm.toFixed(0)} km {compass(nearest.bearing)}
            </strong>
          </li>
        ) : (
          <li>
            <span>Nearest</span>
            <strong>none</strong>
          </li>
        )}
      </ul>

      {nearest && (
        <p className="fire-note">
          The closest is {formatArea(nearest.areaHa)} and was last seen burning{' '}
          {ago(nearest.lastSeen)}.
        </p>
      )}

      {!nearest && watch.hotspots.length > 0 && (
        <p className="fire-note">
          Nothing has been mapped as burning nearby in the last ten days. The{' '}
          {watch.hotspots.length} hotspot
          {watch.hotspots.length === 1 ? '' : 's'} are satellite detections, most of
          which are small or agricultural.
        </p>
      )}

      {watch.stale && (
        <p className="fire-note is-stale">
          Could not reach the service on the last try, so this may be out of date.
        </p>
      )}
    </section>
  );
}

/** Hectares, or square kilometres once that stops being readable. */
function formatArea(ha: number): string {
  if (ha >= 10_000) return `${(ha / 100).toFixed(0)} km²`;
  if (ha >= 1000) return `${(ha / 100).toFixed(1)} km²`;
  return `${Math.round(ha)} ha`;
}

function ago(iso: string): string {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return 'recently';
  const hours = (Date.now() - then) / 3_600_000;
  if (hours < 1.5) return 'within the hour';
  if (hours < 36) return `${Math.round(hours)} hours ago`;
  return `${Math.round(hours / 24)} days ago`;
}
