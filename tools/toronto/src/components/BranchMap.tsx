/**
 * A little paper map of midtown that flies to the chosen library branch.
 *
 * The motion is the baseball page's: the camera pulls back as it travels and
 * settles in at the far end, so you see how far apart two branches are rather
 * than watching one dot swap for another. The look is Season's own: paper,
 * gold, a slightly wobbly pen, enamel pins for the branches.
 */
import { useEffect, useRef, useState } from 'react';
import { BRANCH_LOCATIONS, PARKS, STREETS, SUBWAY } from '../data/midtownMap';
import { shortBranch } from '../lib/tpl';

interface Camera {
  lon: number;
  lat: number;
  /** Degrees of longitude across the canvas width. */
  span: number;
}

export interface MapBranch {
  name: string;
  count: number;
}

const FLIGHT_MS = 1300;
const IDLE_FPS = 12;
/** One degree of latitude is this many degrees of longitude, here. */
const LAT_K = 1 / Math.cos((43.71 * Math.PI) / 180);
/** About 2.5 km across when looking at one branch. */
const CLOSE_SPAN = 0.032;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function project(lon: number, lat: number, cam: Camera, w: number, h: number) {
  const s = w / cam.span;
  return { x: w / 2 + (lon - cam.lon) * s, y: h / 2 - (lat - cam.lat) * LAT_K * s };
}

/** Frame every shown branch, with room for the pins. */
function overview(names: string[], w: number, h: number): Camera {
  const pts = names.map((n) => BRANCH_LOCATIONS[n]).filter(Boolean);
  if (!pts.length) return { lon: -79.405, lat: 43.712, span: 0.09 };
  const lons = pts.map((p) => p.lon);
  const lats = pts.map((p) => p.lat);
  const [minLon, maxLon, minLat, maxLat] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
  const pad = 34;
  const spanForW = ((maxLon - minLon) * w) / Math.max(40, w - pad * 2);
  const spanForH = ((maxLat - minLat) * LAT_K * w) / Math.max(40, h - pad * 2);
  return { lon: (minLon + maxLon) / 2, lat: (minLat + maxLat) / 2, span: Math.max(CLOSE_SPAN, spanForW, spanForH) };
}

/** Fly: ease the centre, and widen the view mid-flight in proportion to the trip. */
function fly(from: Camera, to: Camera, t: number): Camera {
  const e = easeInOut(Math.max(0, Math.min(1, t)));
  const travel = Math.hypot(to.lon - from.lon, (to.lat - from.lat) * LAT_K);
  const arc = Math.min(1.6, travel / Math.max(0.01, Math.min(from.span, to.span))) * 0.55;
  return {
    lon: from.lon + (to.lon - from.lon) * e,
    lat: from.lat + (to.lat - from.lat) * e,
    span: (from.span + (to.span - from.span) * e) * (1 + arc * Math.sin(Math.PI * e)),
  };
}

/** Stable per-vertex wobble, so the pen looks hand-held but doesn't shimmer. */
function wobble(i: number, seed: number) {
  const s = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * 1.1;
}

interface Palette {
  paper: string;
  ink: string;
  soft: string;
  line: string;
  park: string;
  gold: string;
  copper: string;
  raised: string;
}

function readPalette(el: HTMLElement): Palette {
  const s = getComputedStyle(el);
  const v = (n: string, f: string) => s.getPropertyValue(n).trim() || f;
  return {
    paper: v('--paper-2', '#fbf6ea'),
    ink: v('--ink', '#2e2618'),
    soft: v('--ink-soft', '#6b5d45'),
    line: v('--line', '#e2d5b8'),
    park: v('--season', '#8cb85a'),
    gold: v('--gold', '#a8843c'),
    copper: v('--copper', '#b8683a'),
    raised: v('--raised', '#fffdf7'),
  };
}

function trace(ctx: CanvasRenderingContext2D, pts: number[], cam: Camera, w: number, h: number, seed: number, close = false) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 2) {
    const { x, y } = project(pts[i], pts[i + 1], cam, w, h);
    const jx = x + wobble(i, seed);
    const jy = y + wobble(i + 1, seed);
    if (i === 0) ctx.moveTo(jx, jy);
    else ctx.lineTo(jx, jy);
  }
  if (close) ctx.closePath();
}

/** Streets grouped by label, with whether each runs mostly north-south. */
const LABELLED = (() => {
  const byLabel = new Map<string, { lines: number[][]; major: boolean }>();
  for (const s of STREETS) {
    const g = byLabel.get(s.label) ?? { lines: [], major: s.major };
    g.lines.push(s.pts);
    byLabel.set(s.label, g);
  }
  return [...byLabel.entries()].map(([label, g]) => {
    const lons = g.lines.flatMap((l) => l.filter((_, i) => i % 2 === 0));
    const lats = g.lines.flatMap((l) => l.filter((_, i) => i % 2 === 1));
    const vertical = (Math.max(...lats) - Math.min(...lats)) * LAT_K > Math.max(...lons) - Math.min(...lons);
    return { label: label.toUpperCase(), lines: g.lines, major: g.major, vertical };
  });
})();

/**
 * Where to write each street's name: where the street crosses one of a few
 * label rows (north-south streets) or columns (east-west streets), trying each
 * until the name fits without touching another name or a pin.
 */
function streetLabels(ctx: CanvasRenderingContext2D, cam: Camera, w: number, h: number, pins: { x: number; y: number }[]) {
  const placed: { x: number; y: number; w: number; h: number }[] = pins.map((p) => ({ x: p.x - 9, y: p.y - 9, w: 18, h: 18 }));
  const out: { label: string; x: number; y: number }[] = [];
  const clash = (b: { x: number; y: number; w: number; h: number }) =>
    b.x < 4 || b.y < 4 || b.x + b.w > w - 4 || b.y + b.h > h - 4 ||
    placed.some((o) => b.x < o.x + o.w + 4 && b.x + b.w + 4 > o.x && b.y < o.y + o.h + 2 && b.y + b.h + 2 > o.y);
  const wide = cam.span > 0.06;

  for (const s of LABELLED) {
    if (wide && !s.major) continue;
    const tw = ctx.measureText(s.label).width;
    const tries = s.vertical ? [0.1, 0.3, 0.55, 0.8].map((f) => f * h) : [0.06, 0.3, 0.55].map((f) => f * w);
    let done = false;
    for (const target of tries) {
      for (const l of s.lines) {
        for (let i = 2; i < l.length && !done; i += 2) {
          const a = project(l[i - 2], l[i - 1], cam, w, h);
          const b = project(l[i], l[i + 1], cam, w, h);
          const [ka, kb] = s.vertical ? [a.y, b.y] : [a.x, b.x];
          if ((ka - target) * (kb - target) > 0 || ka === kb) continue;
          const t = (target - ka) / (kb - ka);
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const box = s.vertical ? { x: x + 4, y: y - 9, w: tw, h: 11 } : { x, y: y - 14, w: tw, h: 11 };
          if (clash(box)) continue;
          placed.push(box);
          out.push({ label: s.label, x: box.x, y: box.y + 9 });
          done = true;
        }
        if (done) break;
      }
      if (done) break;
    }
  }
  return out;
}

interface DrawState {
  cam: Camera;
  branches: MapBranch[];
  selected: string | null;
  from: { lon: number; lat: number } | null;
  progress: number;
  time: number;
  hover: string | null;
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, p: Palette, grain: CanvasPattern | null, st: DrawState) {
  const { cam } = st;
  ctx.save();
  ctx.fillStyle = p.paper;
  ctx.fillRect(0, 0, w, h);

  // Parks and cemeteries: soft washes.
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = p.park;
  PARKS.forEach((park, i) => {
    trace(ctx, park.pts, cam, w, h, i + 100, true);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Streets: two weights of a slightly shaky pen.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const major of [false, true]) {
    ctx.strokeStyle = major ? p.soft : p.line;
    ctx.lineWidth = major ? 1.6 : 1.1;
    ctx.globalAlpha = major ? 0.55 : 0.95;
    STREETS.forEach((s, i) => {
      if (s.major !== major) return;
      trace(ctx, s.pts, cam, w, h, i);
      ctx.stroke();
    });
  }
  ctx.globalAlpha = 1;

  // Subway: Line 1 in gold, Line 2 in green, dashed like a tunnel on an old map.
  ctx.setLineDash([5, 3]);
  ctx.lineWidth = 2;
  SUBWAY.forEach((l, i) => {
    ctx.strokeStyle = l.line === 1 ? p.gold : p.park;
    ctx.globalAlpha = l.line === 1 ? 0.85 : 0.7;
    trace(ctx, l.pts, cam, w, h, i + 200);
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Street names, small and quiet.
  ctx.font = '600 9px "Work Sans", system-ui, sans-serif';
  ctx.fillStyle = p.soft;
  ctx.globalAlpha = 0.85;
  ctx.textBaseline = 'alphabetic';
  const pins = st.branches.map((b) => BRANCH_LOCATIONS[b.name]).filter(Boolean).map((l) => project(l.lon, l.lat, cam, w, h));
  for (const l of streetLabels(ctx, cam, w, h, pins)) ctx.fillText(l.label, l.x, l.y);
  ctx.globalAlpha = 1;

  // Flight trail.
  const sel = st.selected ? BRANCH_LOCATIONS[st.selected] : null;
  if (sel && st.from && st.progress < 1) {
    const a = project(st.from.lon, st.from.lat, cam, w, h);
    const b = project(sel.lon, sel.lat, cam, w, h);
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.lineDashOffset = -st.time * 20;
    ctx.strokeStyle = p.copper;
    ctx.globalAlpha = 0.7 * (1 - st.progress);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - Math.hypot(b.x - a.x, b.y - a.y) * 0.2;
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }

  // Branch pins: small enamel dots, the chosen one larger with a breathing ring.
  for (const b of st.branches) {
    const loc = BRANCH_LOCATIONS[b.name];
    if (!loc) continue;
    const { x, y } = project(loc.lon, loc.lat, cam, w, h);
    const chosen = b.name === st.selected;
    const hover = b.name === st.hover;
    const r = chosen ? 6 : hover ? 5 : 4;
    ctx.beginPath();
    ctx.arc(x, y + 1, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = chosen ? p.copper : p.raised;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = p.gold;
    ctx.stroke();
    if (chosen && st.progress >= 1) {
      const pulse = (st.time % 2) / 2;
      ctx.globalAlpha = 0.6 * (1 - pulse);
      ctx.beginPath();
      ctx.arc(x, y, r + 2 + pulse * 12, 0, Math.PI * 2);
      ctx.strokeStyle = p.copper;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // A name plate for the chosen (or hovered) branch.
  const plateFor = st.hover ?? (st.progress >= 1 ? st.selected : null);
  const loc = plateFor ? BRANCH_LOCATIONS[plateFor] : null;
  if (plateFor && loc) {
    const { x, y } = project(loc.lon, loc.lat, cam, w, h);
    const title = shortBranch(plateFor);
    ctx.font = '600 12px Fraunces, Georgia, serif';
    const tw = ctx.measureText(title).width;
    ctx.font = '500 10px "Work Sans", system-ui, sans-serif';
    const sw = ctx.measureText(loc.address).width;
    const bw = Math.max(tw, sw) + 14;
    const bh = 32;
    let bx = x + 11;
    if (bx + bw > w - 4) bx = x - 11 - bw;
    let by = y - bh - 8;
    if (by < 4) by = y + 10;
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = p.raised;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = p.ink;
    ctx.font = '600 12px Fraunces, Georgia, serif';
    ctx.textBaseline = 'top';
    ctx.fillText(title, bx + 7, by + 4);
    ctx.fillStyle = p.soft;
    ctx.font = '500 10px "Work Sans", system-ui, sans-serif';
    ctx.fillText(loc.address, bx + 7, by + 18);
  }

  // Paper grain and a soft edge.
  if (grain) {
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(60,40,10,0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** A small tile of speckle, tiled over the map as paper grain. */
function makeGrain(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 96;
  const t = tile.getContext('2d');
  if (!t) return null;
  const img = t.createImageData(96, 96);
  let seed = 7;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed % 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v > 128 ? 255 : 0;
    img.data[i + 3] = v % 9 === 0 ? 22 : 0;
  }
  t.putImageData(img, 0, 0);
  return ctx.createPattern(tile, 'repeat');
}

export function BranchMap({
  branches,
  selected,
  onSelect,
  label,
}: {
  branches: MapBranch[];
  selected: string | null;
  onSelect: (name: string | null) => void;
  label: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useRef({ w: 300, h: 240 });
  const cam = useRef<Camera | null>(null);
  const fromCam = useRef<Camera | null>(null);
  const toCam = useRef<Camera | null>(null);
  const started = useRef(0);
  const dirtyRef = useRef(true);
  const origin = useRef<{ lon: number; lat: number } | null>(null);
  const state = useRef({ branches, selected, hover: null as string | null });
  const [hover, setHover] = useState<string | null>(null);
  const [reduced] = useState(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  state.current.branches = branches;
  state.current.selected = selected;
  state.current.hover = hover;

  const targetFor = (sel: string | null): Camera => {
    const loc = sel ? BRANCH_LOCATIONS[sel] : null;
    if (loc) return { lon: loc.lon, lat: loc.lat, span: CLOSE_SPAN };
    return overview(state.current.branches.map((b) => b.name), size.current.w, size.current.h);
  };

  // Fly whenever the choice (or the set of branches, for the overview) changes.
  const branchKey = branches.map((b) => b.name).join('|');
  const prevSelected = useRef<string | null>(selected);
  useEffect(() => {
    const target = targetFor(selected);
    if (!cam.current) {
      cam.current = target;
      prevSelected.current = selected;
      return;
    }
    const prev = prevSelected.current ? BRANCH_LOCATIONS[prevSelected.current] : null;
    origin.current = prev && selected ? { lon: prev.lon, lat: prev.lat } : null;
    prevSelected.current = selected;
    fromCam.current = cam.current;
    toCam.current = target;
    started.current = reduced ? 0 : performance.now();
    if (reduced) cam.current = target;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, branchKey, reduced]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grain = makeGrain(ctx);
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(160, Math.floor(wrap.getBoundingClientRect().width));
      const h = Math.round(Math.min(260, Math.max(180, w * 0.78)));
      size.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Re-frame a settled overview for the new shape.
      if (!started.current) cam.current = targetFor(state.current.selected);
      dirtyRef.current = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Theme changes swap the palette.
    let palette = readPalette(wrap);
    const mo = new MutationObserver(() => {
      palette = readPalette(wrap);
      dirtyRef.current = true;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const t0 = started.current;
      const progress = t0 ? Math.min(1, (now - t0) / FLIGHT_MS) : 1;
      if (t0 && fromCam.current && toCam.current) {
        cam.current = progress < 1 ? fly(fromCam.current, toCam.current, progress) : toCam.current;
        if (progress >= 1) {
          started.current = 0;
          origin.current = null;
        }
      } else if (!dirtyRef.current && (!state.current.selected || reduced) && !state.current.hover) {
        return; // nothing moving: don't redraw
      } else if (!dirtyRef.current && now - last < 1000 / IDLE_FPS) {
        return;
      }
      last = now;
      dirtyRef.current = false;
      if (!cam.current) return;
      const { w, h } = size.current;
      draw(ctx, w, h, palette, grain, {
        cam: cam.current,
        branches: state.current.branches,
        selected: state.current.selected,
        from: origin.current,
        progress,
        time: reduced ? 0 : now / 1000,
        hover: state.current.hover,
      });
    };
    raf = requestAnimationFrame(frame);
    // A redraw when fonts arrive, so labels use the right face.
    document.fonts?.ready.then(() => (dirtyRef.current = true));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw on prop changes even when idle.
  useEffect(() => {
    dirtyRef.current = true;
  }, [branches, selected, hover]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!cam.current) return null;
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let best: string | null = null;
    let bestD = 12;
    for (const b of state.current.branches) {
      const loc = BRANCH_LOCATIONS[b.name];
      if (!loc) continue;
      const { x, y } = project(loc.lon, loc.lat, cam.current, size.current.w, size.current.h);
      const d = Math.hypot(x - mx, y - my);
      if (d < bestD) {
        bestD = d;
        best = b.name;
      }
    }
    return best;
  };

  return (
    <div className="branch-map" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        style={{ cursor: hover ? 'pointer' : 'default' }}
        onMouseMove={(e) => setHover(hit(e))}
        onMouseLeave={() => setHover(null)}
        onClick={(e) => {
          const name = hit(e);
          if (name) onSelect(name === selected ? null : name);
        }}
      />
      <span className="map-credit">© OpenStreetMap</span>
    </div>
  );
}
