/**
 * The Madoc channel.
 *
 * Same world as the ballpark, seen from somewhere else. The sky dome, the solar
 * position, the stars, the distant land, the clouds and the birds are all the
 * field's own code, driven by Madoc's coordinates and Madoc's live weather. What
 * stands on the ground is a cabin, a fire, and the bush around them.
 *
 * There is no game here and nothing to wait for, so unlike the field this view has
 * no state to advance: it just runs, and the only things that change it are the
 * weather and the sun going down.
 */

import { useEffect, useRef } from 'react';

import type { Conditions } from '@baseball/shared';

import {
  drawCabin,
  drawFire,
  drawForest,
  drawUndergrowth,
  treePerches,
} from '../lib/cottage.js';
import { DEFAULT_CAMERA, makeProjector } from '../lib/projection.js';
import {
  drawLand,
  drawSkyDome,
  drawStars,
  drawSun,
  horizonY,
  skyState,
} from '../lib/scenery.js';
import { drawBirds, drawClouds } from '../lib/sky-life.js';
import { drawSongbirds } from '../lib/wildlife.js';

/**
 * Where the birds are allowed to sit, computed once from the forest.
 *
 * Constant because the forest is: it is generated deterministically at module
 * load, so a bird's perches come from the same place the trees do and cannot
 * drift away from them.
 */
const PERCHES = treePerches();

interface Props {
  conditions: Conditions | null;
}

export function CottageView({ conditions }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  // Read by the animation loop each frame, so new weather takes effect without
  // tearing down and restarting the loop.
  const conditionsRef = useRef<Conditions | null>(conditions);
  conditionsRef.current = conditions;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let size = { w: 0, h: 0 };

    const styles = getComputedStyle(wrap);
    const v = (name: string, fallback: string) =>
      styles.getPropertyValue(name).trim() || fallback;
    const grass = v('--field-grass', '#d7e2d2');
    const ink = v('--text-primary', '#0b0b0b');
    const darkTheme = isDark(grass);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(220, Math.round(w * 0.52));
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

    /*
     * The forest is cached to two offscreen layers, one behind the cabin and one
     * in front of it.
     *
     * It costs about five thousand path operations to draw and it never moves —
     * only the light on it changes, and that changes over minutes. Redrawing it
     * sixty times a second is the single most expensive pointless thing this view
     * could do, and this is going to be open for an hour on a tablet. Rebuilt when
     * the size changes or the light moves by more than a fortieth, which is far
     * finer than the eye can follow.
     */
    let cache: { key: string; back: HTMLCanvasElement; front: HTMLCanvasElement } | null = null;

    const forestLayers = (
      daylight: number,
      skyColour: string,
      dpr: number,
    ): { back: HTMLCanvasElement; front: HTMLCanvasElement } => {
      const key = `${size.w}x${size.h}:${dpr}:${Math.round(daylight * 40)}:${skyColour}`;
      if (cache && cache.key === key) return cache;

      const layer = (from: number, to: number, withScrub: boolean): HTMLCanvasElement => {
        const off = document.createElement('canvas');
        off.width = Math.round(size.w * dpr);
        off.height = Math.round(size.h * dpr);
        const octx = off.getContext('2d');
        if (octx) {
          octx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const oproject = makeProjector(DEFAULT_CAMERA, size.w, size.h);
          drawForest(octx, oproject, daylight, skyColour, from, to);
          if (withScrub) drawUndergrowth(octx, oproject, daylight, skyColour);
        }
        return off;
      };

      cache = {
        key,
        back: layer(240, Infinity, true),
        front: layer(-Infinity, 240, false),
      };
      return cache;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);

      const { w, h } = size;
      if (w === 0) return;

      const project = makeProjector(DEFAULT_CAMERA, w, h);
      const place = conditionsRef.current;
      const weather = place?.weather ?? null;
      const sun = skyState(place?.latitude ?? 44.55, place?.longitude ?? -77.4, new Date());
      const horizon = horizonY(project);

      ctx.clearRect(0, 0, w, h);

      // Far to near.
      const sky = drawSkyDome(ctx, w, h, horizon, sun, weather, darkTheme);
      drawStars(ctx, w, horizon, sun.stars, now);
      drawSun(ctx, project, sun, weather);
      drawClouds(ctx, w, horizon, weather, sun.daylight, now, darkTheme);

      drawLand(ctx, w, h, horizon, grass, sun.daylight);

      /*
       * The bush in two cached layers with the cabin between them, so near trees
       * stand in front of it and far ones behind. Drawn in one pass they would all
       * end up on the same side of the building.
       */
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const layers = forestLayers(sun.daylight, sky.horizon, dpr);
      ctx.drawImage(layers.back, 0, 0, size.w, size.h);

      drawCabin(ctx, project, sun.daylight, now);

      ctx.drawImage(layers.front, 0, 0, size.w, size.h);

      drawFire(ctx, project, sun.daylight, now, weather);

      drawBirds(ctx, w, horizon, weather, sun.daylight, now, ink);
      drawSongbirds(ctx, project, sun.daylight, now, PERCHES);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="cottage-wrap" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          conditions?.weather
            ? `The cabin at ${conditions.place}, ${Math.round(
                conditions.weather.temperatureC,
              )} degrees and ${conditions.weather.description.toLowerCase()}`
            : 'The cabin at Madoc'
        }
      />
    </div>
  );
}

/** Same test the field uses, so both views agree on which theme they are in. */
function isDark(colour: string): boolean {
  const clean = colour.replace('#', '').trim();
  const n = Number.parseInt(clean.slice(0, 6), 16);
  if (!Number.isFinite(n)) return false;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
}
