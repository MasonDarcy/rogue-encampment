import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { alertText, fetchTtc, type TtcAlert, type TtcFeed } from '../lib/ttc';
import { LINES, type Line, type LineId } from '../lib/network';
import { readNetwork, type LineState, type Stretch, type Trouble } from '../lib/networkAlerts';
import { crunch } from '../lib/pixelate';
import { useRemote, useSharedStore } from '../campfire/shared';
import { useNarrow } from '../lib/useNarrow';
import { DAY, DioramaArt, HomesArt, NIGHT } from './diorama/art';
import { Bird } from './diorama/Bird';
import { Trains } from './diorama/Trains';
import { SCENE_H, SCENE_W, at, buildWorld, type TrackLine } from './diorama/world';

/*
 * The TTC as an isometric model railway: the whole subway and LRT network laid
 * out across a little city of moss, ravines and lanterns (the look of Mason's
 * page), with live alerts shown on the lines.
 *
 * The city is far bigger than the screen, so the board pans and zooms: drag to
 * move about, use the buttons (or pinch, or Ctrl and the wheel) to zoom, and
 * click a line above the board to fly to it. It opens on Jane's part of town.
 *
 * Alerts: a stretch with delays glows red and its trains slow down and wait
 * longer; a slow zone is a faint amber dotted line with a small diamond sign
 * (one sign where zones in both directions share a stretch); where there is no service the trains
 * turn back short of it. Each has a signal lamp on a post, red, blue for
 * planned or reduced service, green for an all-clear, and broken elevators and
 * escalators are small blue markers at their stations. Clicking any of them
 * opens the alert. Checked once a minute from the TTC relay on the Pi.
 */

const POLL_MS = 60_000;
/** CSS pixels per scene unit at zoom 1. */
const BASE = 0.72;
const CRUNCH = 2.2;
const Z_MIN = 0.3;
const Z_MAX = 1.8;
/** Where the view opens: between Bloor-Yonge and Eglinton. */
const HOME = { x: 0.2, y: 3 };

const STATE_TEXT: Record<LineState, string> = {
  normal: 'Running normally',
  slow: 'Slow zones',
  delay: 'Delays',
  part: 'Part closed',
  closed: 'No service',
};

const KIND_TEXT: Record<Trouble, string> = {
  closed: 'No service',
  delay: 'Delays',
  slow: 'Slow zone',
  notice: 'Planned or reduced service',
  clear: 'All clear',
};

const time = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' })
        .format(new Date(iso))
        .replace(/\./g, '')
    : '';
const day = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'America/Toronto' }).format(
        new Date(iso),
      )
    : '';

type Pop = { x: number; y: number; title: string; items: { line?: Line; alert: TtcAlert; text: string }[] };
type Viewport = { tx: number; ty: number; z: number };
/** Where the map is looking, the same on any screen: the scene point at the middle, and the zoom. */
type Cam = { x: number; y: number; z: number };
const isCam = (v: unknown): v is Cam =>
  !!v && typeof v === 'object' && ['x', 'y', 'z'].every((k) => Number.isFinite((v as Record<string, unknown>)[k]));

const pct = (x: number, y: number) => ({ left: `${(x / SCENE_W) * 100}%`, top: `${(y / SCENE_H) * 100}%` });

/**
 * The TTC tab. On a phone, just the lines and how they're running (the model railway is
 * too much for a small screen); otherwise the whole model.
 */
export function TtcDiorama({ dark }: { dark: boolean }) {
  return useNarrow() ? <TtcLines /> : <TtcModel dark={dark} />;
}

/** The phone's TTC tab: each line and how it's running, from the same alerts as the model. */
function TtcLines() {
  const [feed, setFeed] = useState<TtcFeed | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    let ctrl = new AbortController();
    const load = () => {
      ctrl.abort();
      ctrl = new AbortController();
      fetchTtc(ctrl.signal)
        .then((f) => {
          setFeed(f);
          setNow(Date.now());
        })
        .catch(() => {});
    };
    load();
    const id = window.setInterval(load, POLL_MS);
    return () => {
      ctrl.abort();
      window.clearInterval(id);
    };
  }, []);
  const network = useMemo(() => (feed ? readNetwork(feed, now) : null), [feed, now]);
  return (
    <section className="model dio dio-lines" aria-labelledby="dio-title">
      <div className="news-head">
        <h2 id="dio-title">The TTC</h2>
        <span className="model-sub">
          How each line is running
          {feed?.fetchedAt && <> · as of {time(feed.fetchedAt)}</>}
        </span>
      </div>
      <div className="model-lines" role="list" aria-label="Lines">
        {LINES.map((l) => (
          <div key={l.id} className="model-line" role="listitem">
            <span className="model-bullet" style={{ background: l.colour, color: l.ink }}>
              {l.id}
            </span>
            <span className="model-line-name">{l.name}</span>
            {network && network.soon[l.id] && (network.state[l.id] === 'normal' || network.state[l.id] === 'slow') ? (
              <span className="model-state soon">{network.soon[l.id]}</span>
            ) : (
              <span className={`model-state ${network?.state[l.id] ?? 'normal'}`}>{network ? STATE_TEXT[network.state[l.id]] : '…'}</span>
            )}
          </div>
        ))}
      </div>
      <p className="news-note">
        The details are under “TTC now”.{' '}
        <a href="https://www.ttc.ca/service-alerts" target="_blank" rel="noopener noreferrer">
          All TTC alerts
        </a>
      </p>
    </section>
  );
}

function TtcModel({ dark }: { dark: boolean }) {
  const world = useMemo(() => buildWorld(), []);
  const [art, setArt] = useState('');
  const [homesArt, setHomesArt] = useState('');
  const [feed, setFeed] = useState<TtcFeed | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [view, setView] = useState<Viewport | null>(null);
  const [gliding, setGliding] = useState(false);
  const [pop, setPop] = useState<Pop | null>(null);
  // The legend card in the corner of the board, open unless she has folded it away.
  const [legend, setLegend] = useState(() => {
    try {
      // open unless she closed it; on a phone, closed unless she opened it, as it'd cover the map
      const saved = localStorage.getItem('season-ttc-legend');
      return saved ? saved !== 'closed' : window.innerWidth > 640;
    } catch {
      return window.innerWidth > 640;
    }
  });
  const toggleLegend = () =>
    setLegend((v) => {
      try {
        localStorage.setItem('season-ttc-legend', v ? 'closed' : 'open');
      } catch {
        /* storage unavailable */
      }
      return !v;
    });
  const box = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; y: number; tx: number; ty: number; moved: boolean } | null>(null);

  const worldW = SCENE_W * BASE;
  const worldH = SCENE_H * BASE;
  const px = { w: Math.round(worldW / CRUNCH), h: Math.round(worldH / CRUNCH) };

  // The board, drawn once per theme.
  useEffect(() => {
    let alive = true;
    setArt('');
    void crunch(<DioramaArt world={world} P={dark ? NIGHT : DAY} />, { width: px.w, height: px.h, alpha: 'binary' }).then(
      (s) => alive && setArt(s),
    );
    void crunch(<HomesArt world={world} P={dark ? NIGHT : DAY} />, { width: px.w, height: px.h, alpha: 'binary' }).then(
      (s) => alive && setHomesArt(s),
    );
    return () => {
      alive = false;
    };
  }, [world, dark, px.w, px.h]);

  useEffect(() => {
    let ctrl = new AbortController();
    // In development, ?ttcsim=<name> swaps the live feed for a made-up one (src/lib/ttcSim.ts).
    const sim = import.meta.env.DEV ? new URLSearchParams(location.search).get('ttcsim') : null;
    if (sim) {
      void import('../lib/ttcSim').then(({ simFeed }) => {
        const s = simFeed(sim);
        if (!s) return;
        setFeed(s.feed);
        setNow(s.now);
      });
      return;
    }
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

  const network = useMemo(() => (feed ? readNetwork(feed, now) : null), [feed, now]);

  /* ── panning and zooming ── */

  const clamp = useCallback(
    (v: Viewport): Viewport => {
      const el = box.current;
      if (!el) return v;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const z = Math.max(Z_MIN, Math.min(Z_MAX, v.z));
      const ww = worldW * z;
      const wh = worldH * z;
      // keep at least a third of the view on the board
      const tx = Math.max(w / 3 - ww, Math.min((w * 2) / 3, v.tx));
      const ty = Math.max(h / 3 - wh, Math.min((h * 2) / 3, v.ty));
      return { tx, ty, z };
    },
    [worldW, worldH],
  );

  /** Centre the view on a point in the scene, at a zoom. */
  const lookAt = useCallback(
    (sx: number, sy: number, z: number, glide = true) => {
      const el = box.current;
      if (!el) return;
      setGliding(glide);
      setView(clamp({ tx: el.clientWidth / 2 - sx * BASE * z, ty: el.clientHeight / 2 - sy * BASE * z, z }));
    },
    [clamp],
  );

  const home = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const p = at(HOME.x, HOME.y);
    lookAt(p.x, p.y, Math.max(Z_MIN, Math.min(1.1, el.clientWidth / (worldW * 0.42))), view !== null);
  }, [lookAt, worldW, view]);

  /* ── looking together (in Campfire): where the map looks is shared, see campfire/shared.tsx ── */
  const shared = useSharedStore();
  // the next view change came from the group (or is the first one), so isn't sent back
  const fromGroup = useRef(false);
  const camOf = useCallback(
    (v: Viewport): Cam | null => {
      const el = box.current;
      if (!el) return null;
      const r = (n: number) => Math.round(n * 100) / 100;
      return { x: r((el.clientWidth / 2 - v.tx) / (BASE * v.z)), y: r((el.clientHeight / 2 - v.ty) / (BASE * v.z)), z: r(v.z) };
    },
    [],
  );
  useRemote('ttc.cam', (c) => {
    if (!isCam(c)) return;
    fromGroup.current = true;
    lookAt(c.x, c.y, c.z, true);
  });
  useEffect(() => {
    if (!view) return;
    if (fromGroup.current) {
      fromGroup.current = false;
      return;
    }
    const c = camOf(view);
    if (c) shared.set('ttc.cam', c);
  }, [view, camOf, shared]);

  useEffect(() => {
    if (view) return;
    const c = shared.get('ttc.cam');
    fromGroup.current = true;
    if (isCam(c)) lookAt(c.x, c.y, c.z, false);
    else home();
  }, [view, home, lookAt, shared]);

  const zoomBy = (f: number, cx?: number, cy?: number) => {
    const el = box.current;
    if (!el || !view) return;
    const ox = cx ?? el.clientWidth / 2;
    const oy = cy ?? el.clientHeight / 2;
    const z = Math.max(Z_MIN, Math.min(Z_MAX, view.z * f));
    const k = z / view.z;
    setGliding(cx === undefined);
    setView(clamp({ z, tx: ox - (ox - view.tx) * k, ty: oy - (oy - view.ty) * k }));
  };

  const fitLine = (id: LineId) => {
    const el = box.current;
    const t = world.tracks.find((x) => x.line.id === id);
    if (!el || !t) return;
    const pts = t.pts.map((p) => at(p.x, p.y));
    const x0 = Math.min(...pts.map((p) => p.x));
    const x1 = Math.max(...pts.map((p) => p.x));
    const y0 = Math.min(...pts.map((p) => p.y));
    const y1 = Math.max(...pts.map((p) => p.y));
    const z = Math.min(Z_MAX, (el.clientWidth * 0.85) / ((x1 - x0 + 120) * BASE), (el.clientHeight * 0.8) / ((y1 - y0 + 160) * BASE));
    lookAt((x0 + x1) / 2, (y0 + y1) / 2 - 20, z);
    setPop(null);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!view || (e.target as Element).closest('button, a, .dio-pop, .dio-legend')) return;
    drag.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setGliding(false);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !view) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    setView(clamp({ z: view.z, tx: d.tx + dx, ty: d.ty + dy }));
  };
  const onUp = () => {
    if (drag.current && !drag.current.moved) setPop(null);
    drag.current = null;
  };

  // Ctrl and the wheel (which is also what a trackpad pinch sends) zooms; a plain wheel still scrolls the page.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomBy(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  useEffect(() => {
    if (!pop) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPop(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [pop]);

  /* ── alerts on the board ── */

  const trackOf = (id: LineId): TrackLine => world.tracks.find((t) => t.line.id === id)!;
  const stretchPts = (st: Stretch) =>
    trackOf(st.line)
      .pts.slice(st.from, st.to + 1)
      .map((p) => at(p.x, p.y))
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  const stretchMid = (st: Stretch) => {
    const pts = trackOf(st.line).pts;
    if (st.from === st.to) return at(pts[st.from].x, pts[st.from].y);
    const i = Math.floor((st.from + st.to) / 2);
    const a = pts[i];
    const b = pts[Math.min(st.to, i + 1)];
    return at((a.x + b.x) / 2, (a.y + b.y) / 2);
  };
  const lineOf = (id: LineId) => LINES.find((l) => l.id === id)!;

  const open = (e: MouseEvent<Element>, p: Omit<Pop, 'x' | 'y'>) => {
    e.stopPropagation();
    const s = section.current?.getBoundingClientRect();
    const r = (e.currentTarget as Element).getBoundingClientRect();
    if (!s) return;
    setPop({ ...p, x: r.left + r.width / 2 - s.left, y: r.top - s.top });
  };

  const lamps = network?.stretches.filter((s) => s.kind !== 'slow') ?? [];
  // A barrier across the track at each end of a closed stretch, a third of the way
  // in from the last open station, so it reads as "the line is shut beyond here".
  const closedEnds = (network?.stretches ?? [])
    .filter((s) => s.kind === 'closed')
    .flatMap((st) => {
      const pts = trackOf(st.line).pts;
      const ends: [number, number][] =
        st.from === st.to
          ? [[st.from, st.from]]
          : [
              [st.from, st.from + 1],
              [st.to, st.to - 1],
            ];
      return ends.map(([i, j]) => {
        const a = pts[i];
        const b = pts[j];
        return { st, ...at(a.x + (b.x - a.x) * 0.3, a.y + (b.y - a.y) * 0.3) };
      });
    });
  const slow = network?.stretches.filter((s) => s.kind === 'slow') ?? [];
  // One sign per stretch: slow zones often come in pairs, one each way.
  const slowSigns = [
    ...slow
      .reduce((m, st) => {
        const key = `${st.line}:${st.from}-${st.to}`;
        m.set(key, [...(m.get(key) ?? []), st]);
        return m;
      }, new Map<string, Stretch[]>())
      .values(),
  ];
  const z = view?.z ?? 1;

  return (
    <section className="model dio" ref={section} aria-labelledby="dio-title">
      <div className="news-head">
        <h2 id="dio-title">The TTC</h2>
        <span className="model-sub">
          Every subway and LRT stop, live
          {feed?.fetchedAt && <> · as of {time(feed.fetchedAt)}</>}
        </span>
      </div>

      <div className="model-lines" role="group" aria-label="Lines">
        {LINES.map((l) => (
          <button key={l.id} className="model-line" onClick={() => fitLine(l.id)} title={`Go to Line ${l.id} ${l.name}`}>
            <span className="model-bullet" style={{ background: l.colour, color: l.ink }}>
              {l.id}
            </span>
            <span className="model-line-name">{l.name}</span>
            {network && network.soon[l.id] && (network.state[l.id] === 'normal' || network.state[l.id] === 'slow') ? (
              <span className="model-state soon">{network.soon[l.id]}</span>
            ) : (
              <span className={`model-state ${network?.state[l.id] ?? 'normal'}`}>{network ? STATE_TEXT[network.state[l.id]] : '…'}</span>
            )}
          </button>
        ))}
      </div>

      <div
        className="dio-view"
        ref={box}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        role="img"
        aria-label="A model railway of the TTC subway and LRT lines. Drag to move about; use the buttons to zoom."
      >
        {view && (
          <div
            className={`dio-world${gliding ? ' gliding' : ''}`}
            style={{
              width: worldW,
              height: worldH,
              transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.z})`,
              ['--inv' as string]: 1 / z,
            }}
          >
            {art && <img className="dio-art" src={art} alt="" draggable={false} />}
            {art && <Trains tracks={world.tracks} px={px} view={network} />}
            {/* the two homes stand above the trains, so a train behind one passes out of sight */}
            {art && homesArt && <img className="dio-art" src={homesArt} alt="" draggable={false} />}

            {dark &&
              art &&
              world.lights.map((l, i) => <i key={i} className="dio-flame" style={{ ...pct(l.x, l.y), animationDelay: `${-i * 0.37}s` }} />)}

            <svg className="dio-overlay" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="none">
              <defs>
                <pattern id="dio-stripes" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width={10} height={10} fill="#f4f1ea" />
                  <rect width={5} height={10} fill="#d0281c" />
                </pattern>
              </defs>
              {network?.stretches.map((st, i) => (
                <polyline key={`t${i}`} points={stretchPts(st)} className={`dio-trouble ${st.kind}`} />
              ))}
              {closedEnds.map((b, i) => (
                <g
                  key={`b${i}`}
                  className="dio-barrier"
                  transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}
                  onClick={(e) =>
                    open(e, {
                      title: `No service, Line ${b.st.line}`,
                      items: [{ line: lineOf(b.st.line), alert: b.st.alert, text: alertText(b.st.alert) }],
                    })
                  }
                >
                  <title>{alertText(b.st.alert)}</title>
                  <ellipse cx={0} cy={2} rx={24} ry={6} fill="#000" opacity={0.25} />
                  <rect x={-17} y={-16} width={3} height={18} fill="#3a3a3a" />
                  <rect x={14} y={-16} width={3} height={18} fill="#3a3a3a" />
                  <rect x={-22} y={-24} width={44} height={10} rx={1.5} fill="url(#dio-stripes)" stroke="#5a1410" strokeWidth={1} />
                </g>
              ))}
              {slow.map((st, i) => (
                <polyline
                  key={`z${i}`}
                  points={stretchPts(st)}
                  className="dio-slow-hit"
                  onClick={(e) =>
                    open(e, {
                      title: `Slow zone, Line ${st.line}`,
                      items: [{ line: lineOf(st.line), alert: st.alert, text: alertText(st.alert) }],
                    })
                  }
                >
                  <title>{alertText(st.alert)}</title>
                </polyline>
              ))}
            </svg>

            {world.stations.map((st) => {
              const p = at(st.x, st.y);
              return (
                <span key={st.name} className={`dio-stn${st.major ? ' major' : ''}`} style={pct(p.x, p.y - 34)}>
                  <span className="dio-stn-name" style={{ left: st.label.dx * BASE, top: (st.label.dy + 34) * BASE }}>
                    {st.lines.map((l) => (
                      <i key={l} className="dio-dot" style={{ background: lineOf(l).colour }} />
                    ))}
                    {st.name}
                  </span>
                </span>
              );
            })}

            {art && <Bird perches={world.perches} species="jay" />}
            {art && <Bird perches={world.perches} species="cardinal" />}

            {world.homes
              .filter((h) => h.label)
              .map((h) => (
                <span key={h.who} className={`dio-home ${h.who}${h.landmark ? ' landmark' : ''}`} style={pct(h.x, h.y)}>
                  <span className="dio-home-tag">{h.label}</span>
                </span>
              ))}

            {lamps.map((st, i) => {
              const p = stretchMid(st);
              return (
                <button
                  key={`l${i}`}
                  className={`dio-lamp ${st.kind}`}
                  style={pct(p.x, p.y - 46)}
                  onClick={(e) =>
                    open(e, {
                      title: `${KIND_TEXT[st.kind]}, Line ${st.line}`,
                      items: [{ line: lineOf(st.line), alert: st.alert, text: alertText(st.alert) }],
                    })
                  }
                  aria-label={`${KIND_TEXT[st.kind]} on Line ${st.line}: ${alertText(st.alert)}`}
                />
              );
            })}

            {slowSigns.map((group, i) => {
              const st = group[0];
              const p = stretchMid(st);
              return (
                <button
                  key={`s${i}`}
                  className="dio-slow-sign"
                  style={pct(p.x, p.y - 30)}
                  onClick={(e) =>
                    open(e, {
                      title: `Slow zone${group.length > 1 ? 's' : ''}, Line ${st.line}`,
                      items: group.map((g) => ({ line: lineOf(g.line), alert: g.alert, text: alertText(g.alert) })),
                    })
                  }
                  aria-label={`Slow zone on Line ${st.line}: ${alertText(st.alert)}`}
                  title="Slow zone"
                />
              );
            })}

            {network?.outages.map((o, i) => {
              const st = world.stations.find((s) => s.name === o.station);
              if (!st) return null;
              // on the station's platform, at its far end, so it stays off the rails
              const across = st.bare ? 0 : 0.52 + st.shift;
              const along = (st.major ? 0.3 : 0.15) - st.slide;
              // with no platform, just under the station's name tag instead, off the tracks
              const t = at(st.x, st.y);
              const p = st.bare
                ? { x: t.x + st.label.dx, y: t.y + st.label.dy + 26 }
                : at(st.x - st.hy * st.side * across - st.hx * along, st.y + st.hx * st.side * across - st.hy * along);
              return (
                <button
                  key={`o${i}`}
                  className="dio-outage"
                  style={pct(p.x, p.y - 6)}
                  onClick={(e) =>
                    open(e, {
                      title: `${o.station}: ${o.what.toLowerCase()} out of service`,
                      items: [{ alert: o.alert, text: o.alert.header }],
                    })
                  }
                  aria-label={`${o.what} out of service at ${o.station}`}
                />
              );
            })}
          </div>
        )}

        {!art && <p className="dio-loading">Laying the track…</p>}

        {/* What the signs on the board mean, drawn with the same symbols. */}
        <div className={`dio-legend${legend ? ' open' : ''}`}>
          <button className="dio-legend-toggle" onClick={toggleLegend} aria-expanded={legend}>
            {legend ? 'Legend ▾' : 'Legend ▸'}
          </button>
          {legend && (
            <ul>
              <li>
                <i className="sym lamp red" /> Delays or no service
              </li>
              <li>
                <i className="sym barrier" /> Closed: no trains past here
              </li>
              <li>
                <i className="sym lamp blue" /> Planned or reduced service
              </li>
              <li>
                <i className="sym lamp green" /> All clear
              </li>
              <li>
                <i className="sym diamond" /> Slow zone: trains run slower
              </li>
              <li>
                <i className="sym square" /> Elevator or escalator out
              </li>
              <li className="dio-legend-note">Click any sign for the details.</li>
            </ul>
          )}
        </div>

        <div className="dio-controls">
          <button onClick={() => zoomBy(1.35)} aria-label="Zoom in" title="Zoom in">
            +
          </button>
          <button onClick={() => zoomBy(1 / 1.35)} aria-label="Zoom out" title="Zoom out">
            −
          </button>
          <button onClick={home} aria-label="Back to the start" title="Back to the start">
            ⌂
          </button>
        </div>
      </div>

      {pop && (
        <div
          className="model-pop dio-pop"
          style={{ left: pop.x, top: pop.y }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label={pop.title}
        >
          <button className="model-pop-close" onClick={() => setPop(null)} aria-label="Close">
            ×
          </button>
          <strong>{pop.title}</strong>
          {pop.items.map((it, i) => (
            <div key={i} className="model-pop-item">
              {it.line && (
                <span className="model-bullet small" style={{ background: it.line.colour, color: it.line.ink }}>
                  {it.line.id}
                </span>
              )}
              <span>
                {it.text}
                {it.alert.direction && <span className="model-pop-meta"> · {it.alert.direction}</span>}
                {it.alert.start && (
                  <span className="model-pop-meta">
                    {' '}
                    · since {day(it.alert.start)}, {time(it.alert.start)}
                  </span>
                )}
                {it.alert.end && (
                  <span className="model-pop-meta">
                    {' '}
                    · until {day(it.alert.end)}, {time(it.alert.end)}
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      <p className="model-hint">
        {network ? (
          <>
            Drag to look around and zoom with the buttons or a pinch; click a line above to go to it. The legend in the corner explains the
            signs.
          </>
        ) : failed ? (
          'The TTC alerts could not be reached; the trains run as usual. Trying again in a minute.'
        ) : (
          'Asking the TTC…'
        )}
        {feed?.stale && ' The TTC has not answered for a while, so this may be out of date.'}{' '}
        <a href="https://www.ttc.ca/service-alerts" target="_blank" rel="noopener noreferrer">
          All TTC alerts
        </a>
      </p>
    </section>
  );
}
