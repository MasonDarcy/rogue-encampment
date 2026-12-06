/**
 * Where in North America this is.
 *
 * Sits above the game list so that choosing a game and seeing the map move are
 * the same glance. The map flies rather than cuts: a cut leaves you to work out
 * that the shape under the reticle changed, whereas watching it travel from
 * Pittsburgh to Seattle tells you how far apart they are without a word.
 */

import { useEffect, useRef, useState } from 'react';

import {
  CITY_SPAN,
  CONTINENT_VIEW,
  drawMap,
  flyCamera,
  readMapPalette,
  type MapCamera,
  type MapMarker,
} from '../lib/map.js';

/** How long a fly-to takes. Long enough to follow, short enough not to wait. */
const FLIGHT_MS = 1400;

/**
 * Redraw interval once the flight has landed.
 *
 * The reticle breathes, which needs a running clock, but it does not need sixty
 * frames a second on a machine that is also rendering a ballpark. Twelve is
 * plenty for a two-second pulse.
 */
const IDLE_FPS = 12;

export function MapPanel({ marker }: { marker: MapMarker | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // All animation state lives in refs: the draw loop reads it every frame, and
  // routing it through React state would re-render the tree sixty times a
  // second to repaint a canvas React does not manage anyway.
  const cameraRef = useRef<MapCamera>(CONTINENT_VIEW);
  const fromRef = useRef<MapCamera>(CONTINENT_VIEW);
  const toRef = useRef<MapCamera>(CONTINENT_VIEW);
  const originRef = useRef<{ lon: number; lat: number } | null>(null);
  const startedRef = useRef<number>(0);
  const markerRef = useRef<MapMarker | null>(null);
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );

  // Start a flight whenever the target city changes.
  useEffect(() => {
    const previous = markerRef.current;
    markerRef.current = marker;

    const target: MapCamera = marker
      ? { centreLon: marker.lon, centreLat: marker.lat, spanLon: CITY_SPAN }
      : CONTINENT_VIEW;

    const same =
      Math.abs(target.centreLon - toRef.current.centreLon) < 1e-6 &&
      Math.abs(target.centreLat - toRef.current.centreLat) < 1e-6;
    if (same) return;

    fromRef.current = cameraRef.current;
    toRef.current = target;
    originRef.current = previous ? { lon: previous.lon, lat: previous.lat } : null;
    startedRef.current = performance.now();

    // Honour the setting rather than merely shortening the animation: someone
    // who asked for no motion should not get a continent sliding past.
    if (reduced) {
      cameraRef.current = target;
      startedRef.current = 0;
    }
  }, [marker, reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastDraw = 0;
    let size = { w: 0, h: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(120, Math.floor(rect.width));
      /*
       * Taller than it is wide would waste it — the continent is a wide shape —
       * but the first pass was shallow enough that a city view showed almost no
       * latitude either side of the reticle. This is a compromise at four-fifths,
       * with a floor so it stays usable when the tray is narrow.
       */
      const h = Math.max(150, Math.round(w * 0.8));
      size = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const palette = readMapPalette(wrap);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);

      const started = startedRef.current;
      const flying = started > 0 && now - started < FLIGHT_MS;
      const progress = started > 0 ? Math.min(1, (now - started) / FLIGHT_MS) : 1;

      if (flying) {
        cameraRef.current = flyCamera(fromRef.current, toRef.current, progress);
      } else if (started > 0) {
        cameraRef.current = toRef.current;
        startedRef.current = 0;
        originRef.current = null;
      } else if (now - lastDraw < 1000 / IDLE_FPS) {
        // Settled: throttle rather than redrawing every frame.
        return;
      }

      lastDraw = now;
      drawMap(ctx, {
        width: size.w,
        height: size.h,
        camera: cameraRef.current,
        palette,
        marker: markerRef.current,
        time: now / 1000,
        from: originRef.current,
        progress,
      });
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="map-panel" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          marker
            ? `Map of North America centred on ${marker.label}`
            : 'Map of North America'
        }
      />
    </div>
  );
}
