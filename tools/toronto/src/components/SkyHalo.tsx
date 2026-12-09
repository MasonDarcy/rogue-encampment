/**
 * Toronto's sky, right now, behind the wheel.
 *
 * The wheel stands in for the earth at the horizon: the sun and moon circle it,
 * rising on the left (east), peaking at the top, setting on the right (west)
 * and sinking beneath it when they are below the horizon, where they stay
 * faintly visible. Their place on the circle comes from their real altitude
 * and azimuth over Toronto (astro.ts), and the moon is drawn at its real phase
 * and tilt.
 *
 * The weather fills the ring of sky around the wheel: stars on clear nights,
 * clouds by the reported cover drifting with the real wind, rain, drizzle and
 * snow at the reported rate, fog, and a soft far-off flash in a thunderstorm.
 * Everything moves slowly: it is there to be glanced at, not watched.
 */
import { useEffect, useRef, useState } from 'react';
import { moonState, sunPosition } from '../lib/astro';

const LAT = 43.65;
const LON = -79.38;
const FPS = 30;
const REFRESH_MS = 15 * 60 * 1000;
const WEATHER_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  '&current=weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m,wind_direction_10m&timezone=auto';

/** In the wheel's own units (its viewBox is ±540). */
const SOIL = 446;
const EDGE = 540;
const ORBIT = 493;

export interface SkyWeather {
  code: number;
  cloud: number; // %
  rain: number; // mm in the last hour (rain + showers)
  snow: number; // cm in the last hour
  windSpeed: number; // km/h
  windDir: number; // degrees the wind blows from
}

async function fetchSky(): Promise<SkyWeather> {
  const r = await fetch(WEATHER_URL);
  if (!r.ok) throw new Error(String(r.status));
  const c = (await r.json()).current;
  return {
    code: c.weather_code,
    cloud: c.cloud_cover,
    rain: (c.rain ?? 0) + (c.showers ?? 0),
    snow: c.snowfall ?? 0,
    windSpeed: c.wind_speed_10m,
    windDir: c.wind_direction_10m,
  };
}

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/** Sky colours (zenith, horizon) by the sun's altitude. */
const SKY_KEYS: [number, RGB, RGB][] = [
  [-18, hex('#070d22'), hex('#121d3a')],
  [-10, hex('#121c40'), hex('#3a3560')],
  [-4, hex('#2c3a72'), hex('#c07068')],
  [1, hex('#48609c'), hex('#f0a46c')],
  [8, hex('#5a88c6'), hex('#f3cf9a')],
  [20, hex('#4f8ed6'), hex('#bcdaf0')],
  [60, hex('#3f84d4'), hex('#b0d4f0')],
];

function skyColours(sunAlt: number): [RGB, RGB] {
  if (sunAlt <= SKY_KEYS[0][0]) return [SKY_KEYS[0][1], SKY_KEYS[0][2]];
  for (let i = 1; i < SKY_KEYS.length; i++) {
    const [a1, t1, b1] = SKY_KEYS[i];
    const [a0, t0, b0] = SKY_KEYS[i - 1];
    if (sunAlt <= a1) {
      const t = (sunAlt - a0) / (a1 - a0);
      return [mix(t0, t1, t), mix(b0, b1, t)];
    }
  }
  const last = SKY_KEYS[SKY_KEYS.length - 1];
  return [last[1], last[2]];
}

type Kind = 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';
function kindOf(code: number): Kind {
  if (code <= 3) return code <= 1 ? 'clear' : 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

/** Small seeded random, so stars and clouds stay put between frames. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Where on the circle around the wheel a body sits: straight up at its highest,
 * level with the centre on the horizon, east to the left (we face south).
 */
function orbitAngle(altDeg: number, azDeg: number) {
  const alt = (altDeg * Math.PI) / 180;
  const az = (azDeg * Math.PI) / 180;
  return Math.atan2(Math.sin(alt), Math.sin(az) * Math.cos(alt));
}

/** How visible a body is around the horizon: fully above, faint once beneath. */
const aboveness = (alt: number) => clamp(0.22 + (alt + 4) / 5 * 0.78, 0.22, 1);

interface Cloud { x: number; y: number; s: number; puffs: { dx: number; dy: number; r: number }[] }

function makeClouds(n: number, seed: number): Cloud[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const s = 0.8 + r() * 0.7;
    const puffs = Array.from({ length: 5 + Math.floor(r() * 4) }, (_, k) => ({
      dx: (k - 3) * 22 * s + (r() - 0.5) * 14,
      dy: -Math.abs((r() - 0.3) * 18 * s),
      r: (18 + r() * 16) * s,
    }));
    // Spread around the whole ring, a little more of them up top.
    return { x: -EDGE + ((i + r() * 0.7) / Math.max(1, n)) * EDGE * 2, y: -EDGE + 40 + r() * (EDGE * 1.4), s, puffs };
  });
}

/* The sun and moon are drawn as enamel pins, like the produce badges: a gold
   wire rim, glossy enamel, a highlight, and a soft shadow under them. */
const WIRE = '#a8843c';
const WIRE_LIGHT = '#e8c878';

function pinShadow(ctx: CanvasRenderingContext2D, r: number) {
  ctx.fillStyle = 'rgba(20,12,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(3, 6, r, r * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();
}

function shine(ctx: CanvasRenderingContext2D, r: number) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.32, r * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(-r * 0.05, -r * 0.62, r * 0.07, 0, Math.PI * 2);
  ctx.fill();
}

function rim(ctx: CanvasRenderingContext2D, r: number) {
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = WIRE;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = WIRE_LIGHT;
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.6, Math.PI * 1.05, Math.PI * 1.65);
  ctx.stroke();
}

function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, warm: number, alpha: number, spin: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  // Rays: enamel triangles, long and short in turn, turning very slowly.
  ctx.save();
  ctx.rotate(spin);
  for (let i = 0; i < 16; i++) {
    const long = i % 2 === 0;
    const a = (i / 16) * Math.PI * 2;
    const len = r + (long ? 22 : 12);
    const half = long ? 0.16 : 0.12;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - half) * (r + 3), Math.sin(a - half) * (r + 3));
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + half) * (r + 3), Math.sin(a + half) * (r + 3));
    ctx.closePath();
    ctx.fillStyle = css(mix(hex('#f6c14a'), hex('#f08a3c'), warm * 0.8));
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = WIRE;
    ctx.stroke();
  }
  ctx.restore();
  pinShadow(ctx, r);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, css(mix(hex('#fff2b8'), hex('#ffd08a'), warm)));
  g.addColorStop(0.6, css(mix(hex('#f8c548'), hex('#f59a40'), warm)));
  g.addColorStop(1, css(mix(hex('#e8a020'), hex('#d8642a'), warm)));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  shine(ctx, r);
  rim(ctx, r);
  ctx.restore();
}

/** Crater spots on the moon's face, in units of its radius. */
const CRATERS: [number, number, number][] = [
  [0.32, -0.28, 0.17],
  [-0.12, 0.34, 0.13],
  [0.42, 0.3, 0.09],
  [-0.38, -0.05, 0.1],
  [0.05, -0.02, 0.07],
];

/**
 * The moon as a pin: just the lit shape (crescent, half or gibbous) in cream
 * enamel outlined in gold, over a faint ghost of the whole disc. `toward` is
 * the screen angle its lit side faces (the sun's side).
 */
function drawMoon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fraction: number, toward: number, alpha: number, glow: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  if (glow > 0) {
    const g = ctx.createRadialGradient(0, 0, r, 0, 0, r * 4);
    g.addColorStop(0, `rgba(240,232,205,${0.32 * glow * Math.max(0.25, fraction)})`);
    g.addColorStop(1, 'rgba(240,232,205,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The ghost of the whole disc, so a thin crescent still reads as a moon.
  ctx.fillStyle = 'rgba(232,224,196,0.14)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(168,132,60,0.45)';
  ctx.stroke();

  if (fraction > 0.02) {
    ctx.rotate(toward); // local +x now points at the lit limb
    const rx = r * (1 - 2 * fraction); // > 0 crescent, < 0 gibbous
    const lit = () => {
      ctx.beginPath();
      ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
      ctx.ellipse(0, 0, Math.max(0.5, Math.abs(rx)), r, 0, Math.PI / 2, -Math.PI / 2, rx > 0);
      ctx.closePath();
    };
    // Shadow, enamel, a crater or two, shine, gold wire.
    ctx.save();
    ctx.translate(2.5, 5);
    lit();
    ctx.fillStyle = 'rgba(20,12,0,0.25)';
    ctx.fill();
    ctx.restore();
    lit();
    ctx.save();
    ctx.clip();
    ctx.rotate(-toward); // keep the light and craters upright
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#fffbea');
    g.addColorStop(1, '#e8d9a6');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    for (const [cx, cy, cr] of CRATERS) {
      ctx.fillStyle = 'rgba(176,156,104,0.35)';
      ctx.beginPath();
      ctx.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2);
      ctx.fill();
    }
    shine(ctx, r);
    ctx.restore();
    lit();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = WIRE;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Development only: ?skyAt=2026-12-21T23:00:00-05:00&skyCode=71&skyCloud=90 shows
 * the sky at another time or in other weather, so every look can be checked.
 */
const DEV_PARAMS = import.meta.env.DEV ? new URLSearchParams(window.location.search) : null;
const DEV_AT = DEV_PARAMS?.get('skyAt') ? Date.parse(DEV_PARAMS.get('skyAt')!) : NaN;
const DEV_START = Date.now();
const skyNow = () => new Date(Number.isNaN(DEV_AT) ? Date.now() : DEV_AT + (Date.now() - DEV_START));
function devWeather(w: SkyWeather | null): SkyWeather | null {
  if (!DEV_PARAMS?.get('skyCode')) return w;
  return {
    code: Number(DEV_PARAMS.get('skyCode')),
    cloud: Number(DEV_PARAMS.get('skyCloud') ?? 80),
    rain: Number(DEV_PARAMS.get('skyRain') ?? 1.5),
    snow: Number(DEV_PARAMS.get('skySnow') ?? 0.8),
    windSpeed: Number(DEV_PARAMS.get('skyWind') ?? 15),
    windDir: Number(DEV_PARAMS.get('skyWindDir') ?? 270),
  };
}

export function useMoonNow() {
  const [m, setM] = useState(() => moonState(skyNow(), LAT, LON));
  useEffect(() => {
    const id = setInterval(() => setM(moonState(skyNow(), LAT, LON)), 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);
  return m;
}

export function SkyHalo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherRef = useRef<SkyWeather | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchSky()
        .then((w) => alive && (weatherRef.current = w))
        .catch(() => undefined);
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvas?.parentElement;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // The canvas sits exactly over the wheel's square, in the wheel's own units.
    let size = 600;
    let dpr = 1;
    const fit = () => {
      const svg = wrap.querySelector('svg.wheel');
      if (!svg) return;
      const a = svg.getBoundingClientRect();
      const b = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.max(100, Math.round(Math.min(a.width, a.height)));
      canvas.style.left = `${a.left - b.left + (a.width - size) / 2}px`;
      canvas.style.top = `${a.top - b.top + (a.height - size) / 2}px`;
      canvas.style.width = canvas.style.height = `${size}px`;
      canvas.width = canvas.height = Math.round(size * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    const svg = wrap.querySelector('svg.wheel');
    if (svg) ro.observe(svg);

    const starRand = rng(7);
    const stars = Array.from({ length: 160 }, () => {
      const a = starRand() * Math.PI * 2;
      const d = SOIL + 8 + starRand() * (EDGE - SOIL - 12);
      return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.8 + starRand() * 1.6, p: starRand() * 6.28 };
    });
    const fallRand = rng(11);
    const drops = Array.from({ length: 360 }, () => ({ x: fallRand(), y: fallRand(), v: 0.8 + fallRand() * 0.4, p: fallRand() * 6.28 }));
    let clouds: Cloud[] = [];
    let cloudCount = -1;
    let flashAt = 0;
    let nextFlash = performance.now() + 8000;
    let shooting: { t0: number; a: number } | null = null;
    let nextShooting = performance.now() + 40_000 + Math.random() * 90_000;
    let astro = { at: -Infinity, sun: sunPosition(skyNow(), LAT, LON), moon: moonState(skyNow(), LAT, LON) };

    let raf = 0;
    let last = 0;
    let lastT = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / (reduced ? 0.02 : FPS)) return;
      const dt = Math.min(0.1, (now - lastT) / 1000);
      last = now;
      lastT = now;
      const t = reduced ? 0 : now / 1000;

      if (now - astro.at > 30_000) astro = { at: now, sun: sunPosition(skyNow(), LAT, LON), moon: moonState(skyNow(), LAT, LON) };
      const { sun, moon } = astro;
      const wx = devWeather(weatherRef.current);
      const kind = wx ? kindOf(wx.code) : 'clear';
      const cover = wx ? clamp(wx.cloud / 100) : 0;
      const wet = kind === 'rain' || kind === 'drizzle' || kind === 'snow' || kind === 'storm';
      const gloom = clamp(cover * (wet ? 0.97 : kind === 'fog' ? 0.9 : 0.6));
      const night = clamp((-sun.altitude - 3) / 12);

      const k = (size * dpr) / (EDGE * 2);
      ctx.setTransform(k, 0, 0, k, size * dpr / 2, size * dpr / 2); // origin at the wheel's centre
      ctx.clearRect(-EDGE, -EDGE, EDGE * 2, EDGE * 2);

      // Everything is clipped to a disc slightly larger than the wheel, with a soft edge.
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, EDGE, 0, Math.PI * 2);
      ctx.clip();

      // ── sky: zenith at the top, the horizon level with the centre, dusk beneath ──
      let [top, horizon] = skyColours(sun.altitude);
      const grey: [RGB, RGB] = night > 0.5 ? [hex('#15171c'), hex('#272a30')] : [hex('#979ca2'), hex('#c9cbcd')];
      top = mix(top, mix(grey[0], top, night * 0.3), gloom);
      horizon = mix(horizon, mix(grey[1], horizon, night * 0.3), gloom);
      const beneath = mix(horizon, hex('#1a1712'), 0.55);
      const g = ctx.createLinearGradient(0, -EDGE, 0, EDGE);
      g.addColorStop(0, css(top));
      g.addColorStop(0.5, css(horizon));
      g.addColorStop(1, css(beneath));
      ctx.fillStyle = g;
      ctx.fillRect(-EDGE, -EDGE, EDGE * 2, EDGE * 2);

      // ── stars, in the upper part of the ring ──
      const starVis = night * (1 - cover) ** 1.5;
      if (starVis > 0.02) {
        ctx.fillStyle = '#fff8e8';
        for (const s of stars) {
          const high = clamp(-s.y / 200 + 0.4);
          ctx.globalAlpha = starVis * high * (0.6 + 0.4 * Math.sin(t * 0.8 + s.p * 3));
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (!reduced && starVis > 0.5 && now > nextShooting) {
          shooting = { t0: now, a: -Math.PI * (0.25 + Math.random() * 0.5) };
          nextShooting = now + 60_000 + Math.random() * 120_000;
        }
        if (shooting) {
          const p = (now - shooting.t0) / 1200;
          if (p >= 1) shooting = null;
          else {
            const a = shooting.a + p * 0.18;
            const x = Math.cos(a) * 500;
            const y = Math.sin(a) * 500;
            const tx = Math.cos(a - 0.1) * 500;
            const ty = Math.sin(a - 0.1) * 500;
            const tail = ctx.createLinearGradient(tx, ty, x, y);
            tail.addColorStop(0, 'rgba(255,248,232,0)');
            tail.addColorStop(1, `rgba(255,248,232,${0.85 * Math.sin(Math.PI * p)})`);
            ctx.strokeStyle = tail;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(x, y);
            ctx.stroke();
          }
        }
      }

      // ── sun ──
      {
        const a = orbitAngle(sun.altitude, sun.azimuth);
        const x = Math.cos(a) * ORBIT;
        const y = -Math.sin(a) * ORBIT;
        // Clouds dim the glow, not the pin: they drift in front of it instead.
        const glowVis = aboveness(sun.altitude) * (sun.altitude > 0 ? 1 - cover * 0.8 : 1);
        const warm = clamp(1 - sun.altitude / 15);
        const core = mix(hex('#fff4d0'), hex('#ffb070'), warm);
        if (sun.altitude > -4) {
          const halo = ctx.createRadialGradient(x, y, 20, x, y, 130);
          halo.addColorStop(0, css(core, 0.55 * glowVis));
          halo.addColorStop(1, css(core, 0));
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(x, y, 130, 0, Math.PI * 2);
          ctx.fill();
        }
        const pinVis = sun.altitude > 0 ? 1 : clamp(0.4 + (sun.altitude + 4) / 4 * 0.6, 0.4, 1);
        drawSun(ctx, x, y, 26, warm, pinVis, reduced ? 0 : t * 0.04);
      }

      // ── moon ──
      // A simplification: the moon rides directly opposite the sun, above the
      // wheel at night and resting beneath it by day. Its phase is the real one.
      {
        const a = orbitAngle(sun.altitude, sun.azimuth) + Math.PI;
        const x = Math.cos(a) * ORBIT;
        const y = -Math.sin(a) * ORBIT;
        const up = Math.sin(a); // > 0 above the horizon line
        const vis = up > 0 ? 1 : clamp(0.4 + (up + 0.07) * 8.5, 0.4, 1);
        // Its lit side faces the sun, across the wheel.
        const toward = Math.atan2(-y, -x);
        drawMoon(ctx, x, y, 24, moon.fraction, toward, vis, up > 0 ? night * (1 - cover) : 0);
      }

      // ── clouds ──
      const nClouds = wx ? Math.round(cover * 14) + (wet ? 3 : 0) : 0;
      if (nClouds !== cloudCount) {
        clouds = makeClouds(nClouds, 3 + nClouds);
        cloudCount = nClouds;
      }
      if (clouds.length && wx) {
        // Wind from the west blows things east, which is leftward when facing south.
        const vx = Math.sin((wx.windDir * Math.PI) / 180) * clamp(wx.windSpeed, 4, 60) * 0.35;
        const lit = mix(hex('#ffffff'), hex('#9aa2ac'), gloom);
        const dark = mix(hex('#3a4256'), hex('#1c2028'), gloom);
        const sunset = clamp(1 - Math.abs(sun.altitude - 2) / 8) * (1 - gloom);
        const col = mix(mix(lit, dark, night), hex('#f0a07a'), sunset * 0.45);
        ctx.fillStyle = css(col, 0.6 + gloom * 0.3);
        for (const c of clouds) {
          c.x += vx * dt * (0.8 + c.s * 0.3);
          if (c.x > EDGE + 150) c.x = -EDGE - 150;
          if (c.x < -EDGE - 150) c.x = EDGE + 150;
          for (const p of c.puffs) {
            ctx.beginPath();
            ctx.arc(c.x + p.dx, c.y + p.dy, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // ── a thunderstorm's flash: soft and far away ──
      if (kind === 'storm' && !reduced) {
        if (now > nextFlash) {
          flashAt = now;
          nextFlash = now + 12_000 + Math.random() * 25_000;
        }
        const since = (now - flashAt) / 1000;
        const f = since < 0.6 ? Math.max(0, Math.sin(since * 18)) * (1 - since / 0.6) : 0;
        if (f > 0) {
          ctx.fillStyle = `rgba(235,235,255,${0.2 * f})`;
          ctx.fillRect(-EDGE, -EDGE, EDGE * 2, EDGE * 2);
        }
      }

      // ── fog ──
      if (kind === 'fog') {
        const fc = night > 0.5 ? '120,128,140' : '226,228,230';
        for (let i = 0; i < 5; i++) {
          const y = -EDGE + 90 + i * 200;
          const off = ((t * (6 + i * 3)) % (EDGE * 2)) - EDGE;
          const fg = ctx.createLinearGradient(0, y - 60, 0, y + 60);
          fg.addColorStop(0, `rgba(${fc},0)`);
          fg.addColorStop(0.5, `rgba(${fc},0.5)`);
          fg.addColorStop(1, `rgba(${fc},0)`);
          ctx.fillStyle = fg;
          ctx.fillRect(off - EDGE * 2, y - 60, EDGE * 4, 120);
        }
      }

      // ── rain, drizzle, snow ──
      if (wx && (kind === 'rain' || kind === 'drizzle' || kind === 'storm')) {
        const n = kind === 'drizzle' ? 90 : Math.round(clamp(80 + wx.rain * 70, 100, 360));
        const slant = Math.sin((wx.windDir * Math.PI) / 180) * clamp(wx.windSpeed, 0, 50) * 0.01;
        const len = kind === 'drizzle' ? 10 : 24;
        ctx.strokeStyle = night > 0.5 ? 'rgba(175,190,215,0.7)' : 'rgba(235,242,250,0.8)';
        ctx.lineWidth = kind === 'drizzle' ? 1.6 : 2.4;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const d = drops[i];
          d.y += dt * d.v * (kind === 'drizzle' ? 0.35 : 0.8);
          if (d.y > 1) d.y -= 1;
          const x = (((d.x + d.y * slant) % 1) + 1) % 1;
          const px = -EDGE + x * EDGE * 2;
          const py = -EDGE + d.y * (EDGE * 2 + len) - len;
          ctx.moveTo(px, py);
          ctx.lineTo(px + slant * len * 2, py + len);
        }
        ctx.stroke();
      }
      if (wx && kind === 'snow') {
        const n = Math.round(clamp(100 + wx.snow * 150, 100, 360));
        const drift = Math.sin((wx.windDir * Math.PI) / 180) * clamp(wx.windSpeed, 0, 40) * 0.004;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        for (let i = 0; i < n; i++) {
          const d = drops[i];
          d.y += dt * d.v * 0.06;
          if (d.y > 1) d.y -= 1;
          const x = (((d.x + d.y * drift + Math.sin(t * 0.6 + d.p) * 0.01) % 1) + 1) % 1;
          ctx.beginPath();
          ctx.arc(-EDGE + x * EDGE * 2, -EDGE + d.y * EDGE * 2, 2.6 + d.v * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Soft outer edge, so the sky melts into the page rather than ending in a hard circle.
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const fade = ctx.createRadialGradient(0, 0, EDGE - 46, 0, 0, EDGE);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = fade;
      ctx.fillRect(-EDGE, -EDGE, EDGE * 2, EDGE * 2);
      ctx.restore();
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-halo" aria-hidden />;
}
