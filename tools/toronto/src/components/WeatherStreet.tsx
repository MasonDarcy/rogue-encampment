import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useLang } from '../i18n/LangContext';
import { crunch } from '../lib/pixelate';
import { Dystopia } from './street/Dystopia';
import { PeerPointers, useShareHover } from '../campfire/PeerPointers';
import { useNarrow } from '../lib/useNarrow';
import {
  AQI_COLOUR,
  UV_COLOUR,
  aqiBand,
  fetchDay,
  hatFor,
  hourAt,
  isWeekend,
  maskFor,
  outfitFor,
  uvBand,
  type Day,
  type Hour,
  type Outfit,
} from '../lib/weatherDay';
import { HOG_H, HOG_SCENE_W, HOG_W, HedgehogArt, JANE_H, JANE_SCENE_H, JANE_W, JaneArt } from './street/Jane';
import { BUS_H, BUS_SCENE_W, BUS_W, BusArt } from './street/Bus';
import { FEET, GROUND, H, StreetArt, StreetLabels, W, lightOf, xOf } from './street/scene';

/*
 * The Weather tab: today's weather in Toronto as a walk along Eglinton Avenue by Yonge. The street
 * runs through the day from midnight to midnight, each part of it showing the weather
 * and the light of its hour (street/scene.tsx); rain and snow fall where and when
 * they're forecast, and Jane walks along it from now on, through the rest of the day
 * and round again, dressed for whatever she's walking through, her little red hedgehog
 * trotting after her and tiny musical notes drifting up from her as she goes. A street
 * clock stands at the present moment; pointing anywhere along the street shows that
 * hour. Under the street, the UV index and the air quality run through the day in their
 * colours, and the street shows them too: a haze when the air is poor, glare in strong
 * sun, and Jane's sun hat and mask.
 */

/** How long Jane takes to walk the whole day. */
const DAY_MS = 150_000;
/** A bus comes along every so often, and takes this long to cross. */
const BUS_EVERY_MS = 42_000;
const BUS_CROSS_MS = 9_000;
/** The street and Jane are crunched to a third and a half of scene size. */
const ART = 3;
const JANE_ART = 2;
const REFETCH_MS = 30 * 60_000;
/** The street clock's height, from the back of the pavement up to its face above the shop signs. */
const CLOCK_H = 250;

const torontoMinutes = () => {
  const p = new Intl.DateTimeFormat('en-CA', {
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
    timeZone: 'America/Toronto',
  }).formatToParts(new Date());
  const v = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return v('hour') * 60 + v('minute');
};

/**
 * `nobody`: the street on its own, with no one walking it (no Jane, no hedgehog, no notes, no
 * weather tag following her); the bus still comes by. `rundown`: the street gone to seed
 * (street/rundown.tsx). Campfire's Weather tab uses both.
 */
export function WeatherStreet({ nobody = false, rundown = false }: { nobody?: boolean; rundown?: boolean } = {}) {
  const L = useLang();
  const t = L.t.street;
  const locale = L.lang === 'de' ? 'de-DE' : 'en-CA';
  // On a phone: no street, no Jane, no bus; the hours from now as a plain strip instead.
  const narrow = useNarrow();

  const [day, setDay] = useState<Day | null>(null);
  const [failed, setFailed] = useState(false);
  const [art, setArt] = useState<string | null>(null);
  const [frames, setFrames] = useState<Record<string, string>>({});
  const [nowMin, setNowMin] = useState(torontoMinutes);
  const [hover, setHover] = useState<number | null>(null);
  // Where Jane is, as minutes into the day, and what she's wearing there.
  const [jane, setJane] = useState({
    min: torontoMinutes(),
    outfit: 'office' as Outfit,
    shades: false,
    hat: false,
    mask: false,
  });
  const [hog, setHog] = useState<string[]>([]);
  const [bus, setBus] = useState<string | null>(null);

  const sceneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const janeRef = useRef<HTMLImageElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  const hogRef = useRef<HTMLImageElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);
  const busRef = useRef<HTMLImageElement>(null);

  // Today's weather: the live forecast, or in development a made-up day (?wxsim=…, lib/weatherSim).
  useEffect(() => {
    const sim = import.meta.env.DEV ? new URLSearchParams(location.search).get('wxsim') : null;
    if (sim) {
      void import('../lib/weatherSim').then(({ simDay }) => {
        const d = simDay(sim);
        if (d) setDay(d);
      });
      return;
    }
    let ctrl = new AbortController();
    const load = () => {
      ctrl.abort();
      ctrl = new AbortController();
      fetchDay(ctrl.signal)
        .then((d) => {
          setDay(d);
          setFailed(false);
        })
        .catch((e) => e?.name !== 'AbortError' && setFailed(true));
    };
    load();
    const id = window.setInterval(load, REFETCH_MS);
    const tick = window.setInterval(() => setNowMin(torontoMinutes()), 60_000);
    return () => {
      ctrl.abort();
      window.clearInterval(id);
      window.clearInterval(tick);
    };
  }, []);

  // Where the street is wider than its frame (on a phone), start it scrolled to now.
  const scrolled = useRef(false);
  useEffect(() => {
    const f = frameRef.current;
    if (!f || !art || scrolled.current || f.scrollWidth <= f.clientWidth) return;
    scrolled.current = true;
    f.scrollLeft = (nowMin / 1440) * f.scrollWidth - f.clientWidth / 2;
  }, [art, nowMin]);

  // The street, crunched whenever the day's weather changes.
  useEffect(() => {
    if (!day || narrow) return;
    let alive = true;
    const month = Number(day.date.slice(5, 7)) - 1;
    void crunch(<StreetArt day={day} month={month} rundown={rundown} />, {
      width: W / ART,
      height: H / ART,
      alpha: 'binary',
    }).then((s) => alive && setArt(s));
    return () => {
      alive = false;
    };
  }, [day, narrow, rundown]);

  // Jane's four walking frames in the outfit she has on, crunched as she changes.
  type Dress = { outfit: Outfit; shades: boolean; hat: boolean; mask: boolean };
  const frameKey = (d: Dress, f: number) => `${d.outfit}-${d.shades}-${d.hat}-${d.mask}-${f}`;
  useEffect(() => {
    const need = [0, 1, 2, 3].map((f) => frameKey(jane, f)).filter((k) => !frames[k]);
    if (!need.length || narrow || nobody) return;
    let alive = true;
    const d = jane;
    void Promise.all(
      [0, 1, 2, 3].map((f) =>
        crunch(<JaneArt outfit={d.outfit} frame={f} shades={d.shades} hat={d.hat} mask={d.mask} />, {
          width: JANE_W / JANE_ART,
          height: JANE_H / JANE_ART,
          alpha: 'binary',
        }),
      ),
    ).then((srcs) => {
      if (!alive) return;
      setFrames((prev) => ({
        ...prev,
        ...Object.fromEntries(srcs.map((s, f) => [frameKey(d, f), s])),
      }));
    });
    return () => {
      alive = false;
    };
  }, [jane.outfit, jane.shades, jane.hat, jane.mask, frames, narrow, nobody]);

  // The 32 Eglinton bus, its windows lit whatever the hour.
  useEffect(() => {
    if (narrow) return;
    let alive = true;
    // crunched at about the street's own resolution for its size there
    const size = {
      width: Math.round(BUS_SCENE_W / ART),
      height: Math.round((BUS_SCENE_W / ART) * (BUS_H / BUS_W)),
      alpha: 'binary' as const,
    };
    void crunch(<BusArt />, size).then((s) => alive && setBus(s));
    return () => {
      alive = false;
    };
  }, [narrow]);

  // The hedgehog's two trotting frames.
  useEffect(() => {
    if (narrow || nobody) return;
    let alive = true;
    void Promise.all(
      [0, 1].map((f) =>
        crunch(<HedgehogArt frame={f} />, {
          width: HOG_W / JANE_ART,
          height: HOG_H / JANE_ART,
          alpha: 'binary',
        }),
      ),
    ).then((srcs) => alive && setHog(srcs));
    return () => {
      alive = false;
    };
  }, [narrow, nobody]);

  // What each column of the street is doing, for the falling rain and snow.
  const columns = useMemo(() => {
    if (!day) return null;
    const n = W / ART;
    return Array.from({ length: n }, (_, x) => {
      const h = hourAt(day, (x / n) * 1440);
      const rain = h.sky === 'rain' || h.sky === 'storm' ? Math.min(1, 0.25 + h.precip / 3) : h.sky === 'drizzle' ? 0.15 : 0;
      const snow = h.sky === 'snow' ? Math.min(1, 0.3 + h.snowfall / 1.5) : 0;
      return {
        rain,
        snow,
        wind: h.wind,
        storm: h.sky === 'storm',
        hour: h.hour,
      };
    });
  }, [day]);

  // The animation: Jane walking, and the rain and snow falling, drawn every frame.
  const framesRef = useRef(frames);
  framesRef.current = frames;
  const hogFrames = useRef(hog);
  hogFrames.current = hog;
  const busFrame = useRef(bus);
  busFrame.current = bus;
  const janeState = useRef(jane);
  janeState.current = jane;
  useEffect(() => {
    if (!day || !columns || narrow) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const cw = W / ART;
    const ch = H / ART;
    canvas.width = cw;
    canvas.height = ch;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const ground = FEET / ART + 4;
    const drops = Array.from({ length: 900 }, () => ({
      x: Math.random() * cw,
      y: Math.random() * ground,
      k: Math.random(),
      v: 0.6 + Math.random() * 0.6,
    }));
    const start = performance.now();
    const startMin = torontoMinutes();
    let flash = { until: 0, hour: -1 };
    let raf = 0;
    let lastFrame = -1;
    let lastHour = -1;
    let nextNote = start + 600;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // Jane: from now, on through the day and round again
      const min = still ? startMin : (startMin + ((now - start) / DAY_MS) * 1440) % 1440;
      const x = xOf(min);
      const el = janeRef.current;
      if (el) el.style.left = `${(x / W) * 100}%`;
      if (tagRef.current) tagRef.current.style.left = `${(x / W) * 100}%`;
      const frame = still ? 0 : Math.floor((now - start) / 150) % 4;
      const h = hourAt(day, min);
      if (h.hour !== lastHour) {
        lastHour = h.hour;
        const outfit = outfitFor(h, isWeekend(day.date));
        const shades = h.sky === 'clear' && lightOf(h.sunAlt) > 0.8 && h.cloud < 30;
        setJane({ min, outfit, shades, hat: hatFor(h), mask: maskFor(h) });
      }
      const js = janeState.current;
      const src = framesRef.current[frameKey(js, frame)];
      // the hedgehog, a few steps behind her
      const hog = hogRef.current;
      if (hog) {
        const hx = (x - 78 + W) % W;
        hog.style.left = `${(hx / W) * 100}%`;
        const hs = hogFrames.current[still ? 0 : Math.floor((now - start) / 110) % 2];
        if (hs && hog.getAttribute('src') !== hs) hog.setAttribute('src', hs);
      }
      // the bus along the road now and then
      const coach = busRef.current;
      if (coach && busFrame.current) {
        const k = ((now - start + BUS_EVERY_MS - 6000) % BUS_EVERY_MS) / BUS_CROSS_MS;
        if (still || k > 1) coach.style.opacity = '0';
        else {
          const cx = -BUS_SCENE_W + k * (W + BUS_SCENE_W);
          coach.style.opacity = '1';
          coach.style.left = `${(cx / W) * 100}%`;
        }
      }
      // now and then a tiny musical note drifts up from her
      const notes = notesRef.current;
      if (notes && !still && now > nextNote) {
        nextNote = now + 900 + Math.random() * 900;
        const n = document.createElement('span');
        n.className = 'street-note';
        n.textContent = Math.random() < 0.5 ? '♪' : '♫';
        n.style.left = `${((x + 6) / W) * 100}%`;
        n.style.bottom = `${((H - FEET + JANE_SCENE_H * 0.82) / H) * 100}%`;
        n.style.setProperty('--dx', `${(Math.random() * 16 + 4).toFixed(1)}px`);
        n.addEventListener('animationend', () => n.remove());
        notes.appendChild(n);
      }
      if (el && src && (frame !== lastFrame || el.getAttribute('src') !== src)) {
        el.setAttribute('src', src);
        lastFrame = frame;
      }

      // rain and snow
      ctx.clearRect(0, 0, cw, ch);
      if (still) return;
      for (const d of drops) {
        const col = columns[Math.floor(d.x) % cw];
        if (col.snow > 0) {
          d.y += d.v * 0.5;
          d.x += Math.sin((now / 600) * d.v + d.k * 10) * 0.25 + col.wind / 400;
        } else {
          d.y += d.v * 4.5;
          d.x += col.wind / 120;
        }
        if (d.y > ground || d.x < 0 || d.x >= cw) {
          d.y = Math.random() * -20;
          d.x = Math.random() * cw;
        }
        const here = columns[Math.floor(d.x) % cw];
        if (here.snow > d.k) {
          ctx.fillStyle = 'rgba(250,252,255,0.9)';
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 1);
        } else if (here.rain > d.k) {
          ctx.fillStyle = 'rgba(190,210,235,0.55)';
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 3);
        }
      }
      // now and then, lightning in a stormy hour
      if (now > flash.until && Math.random() < 0.004) {
        const stormy = columns.filter((c) => c.storm);
        if (stormy.length)
          flash = {
            until: now + 90,
            hour: stormy[Math.floor(Math.random() * stormy.length)].hour,
          };
      }
      if (now < flash.until) {
        ctx.fillStyle = 'rgba(255,255,240,0.45)';
        ctx.fillRect((flash.hour / 24) * cw, 0, cw / 24, ground);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [day, columns, narrow]);

  const hourText = (min: number) => {
    const d = new Date(Date.UTC(2000, 0, 1, Math.floor(min / 60) % 24, Math.floor(min % 60)));
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: min % 60 ? '2-digit' : undefined,
      timeZone: 'UTC',
    })
      .format(d)
      .replace(':00', '');
  };
  const describe = (h: Hour) => {
    const day = lightOf(h.sunAlt) > 0.5;
    if (h.sky === 'clear') return day ? t.sky.sunny : t.sky.clear;
    if (h.sky === 'cloudy') return h.cloud < 70 ? t.sky.partly : t.sky.cloudy;
    if (h.sky === 'rain' && h.precip >= 4) return t.sky.heavyRain;
    return t.sky[h.sky];
  };
  const extras = (h: Hour) =>
    [h.uv >= 1 ? `${t.uv} ${Math.round(h.uv)}` : '', h.aqi !== null ? `${t.aqi} ${Math.round(h.aqi)}` : ''].filter(Boolean).join(' · ');
  const line = (h: Hour) => [`${Math.round(h.temp)}°`, describe(h), extras(h)].filter(Boolean).join(' · ');
  const uvMax = day ? Math.max(...day.hours.map((h) => h.uv)) : 0;
  /** A band of colour through the day, one stop per hour, for the UV and the air. */
  const band = (of: (h: Hour) => string) =>
    day ? `linear-gradient(to right, ${day.hours.map((h) => `${of(h)} ${((h.hour + 0.5) / 24) * 100}%`).join(', ')})` : 'none';

  useShareHover(hover);
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = sceneRef.current?.getBoundingClientRect();
    if (!r) return;
    setHover(Math.max(0, Math.min(1439, ((e.clientX - r.left) / r.width) * 1440)));
  };

  const pct = (min: number) => `${(xOf(min) / W) * 100}%`;
  const nowHour = day ? hourAt(day, nowMin) : null;
  const hoverHour = day && hover !== null ? hourAt(day, hover) : null;

  return (
    <section className="news street" aria-labelledby="street-title">
      <div className="news-head">
        <h2 id="street-title">{t.title}</h2>
        <span className="model-sub">{t.sub}</span>
      </div>

      {day && nowHour && (
        <div className="street-facts">
          <span className="street-now-big">{Math.round(nowHour.temp)}°</span>
          <span>
            {describe(nowHour)} · {t.feels} {Math.round(nowHour.feels)}°
          </span>
          <span>
            {t.high} {Math.round(day.hi)}° · {t.low} {Math.round(day.lo)}°
          </span>
          <span>
            {t.sunrise} {hourText(day.sunrise)} · {t.sunset} {hourText(day.sunset)}
          </span>
          <span>
            <i className="street-dot" style={{ background: UV_COLOUR[uvBand(uvMax)] }} />
            {t.uvToday} {Math.round(uvMax)} ({t.uvBands[uvBand(uvMax)]})
          </span>
          {nowHour.aqi !== null && (
            <span>
              <i className="street-dot" style={{ background: AQI_COLOUR[aqiBand(nowHour.aqi)] }} />
              {t.airNow}: {t.aqi} {Math.round(nowHour.aqi)} ({t.aqiBands[aqiBand(nowHour.aqi)]})
            </span>
          )}
        </div>
      )}

      {narrow ? (
        <>
          {/* the hours from now to midnight, each with its temperature, sky, UV and air */}
          {day && (
            <div className="wx-hours" role="list">
              {day.hours
                .filter((h) => h.hour >= Math.floor(nowMin / 60))
                .map((h) => (
                  <div key={h.hour} className="wx-hour" role="listitem">
                    <span className="wx-hour-time">{hourText(h.hour * 60)}</span>
                    <span className="wx-hour-temp">{Math.round(h.temp)}°</span>
                    <span className="wx-hour-sky">{describe(h)}</span>
                    <span className="wx-hour-dots">
                      <i title={`${t.uv} ${Math.round(h.uv)}`} style={{ background: UV_COLOUR[uvBand(h.uv)] }} />
                      {h.aqi !== null && <i title={`${t.aqi} ${Math.round(h.aqi)}`} style={{ background: AQI_COLOUR[aqiBand(h.aqi)] }} />}
                    </span>
                  </div>
                ))}
            </div>
          )}
          {day && (
            <div className="street-bands">
              <span className="street-band-name">{t.uv}</span>
              <span className="street-band" style={{ background: band((h) => UV_COLOUR[uvBand(h.uv)]) }} />
              <span className="street-band-name">{t.air}</span>
              <span className="street-band" style={{ background: band((h) => (h.aqi === null ? '#777' : AQI_COLOUR[aqiBand(h.aqi)])) }} />
            </div>
          )}
          <div className="street-hours" aria-hidden>
            {[0, 6, 12, 18].map((h) => (
              <span key={h} style={{ left: pct(h * 60) }}>
                {hourText(h * 60)}
              </span>
            ))}
          </div>
          {!day && <p className="news-note">{failed ? t.unavailable : t.loading}</p>}
        </>
      ) : (
        <div className="street-frame" ref={frameRef}>
          <div className="street-strip">
            <div
              className={`street-scene${rundown ? ' is-rundown' : ''}`}
              ref={sceneRef}
              style={{ aspectRatio: `${W} / ${H}` }}
              onMouseMove={onMove}
              onMouseLeave={() => setHover(null)}
              role="img"
              aria-label={day && nowHour ? `${t.title}: ${line(nowHour)}` : t.title}
            >
              {art && <img className="street-art" src={art} alt="" draggable={false} />}
              {art && day && <StreetLabels month={Number(day.date.slice(5, 7)) - 1} rundown={rundown} />}
              <canvas className="street-fall" ref={canvasRef} aria-hidden />

              {/* the street clock at the present moment */}
              {day && (
                <div
                  className="street-clock"
                  style={{
                    left: pct(nowMin),
                    bottom: `${((H - GROUND - 10) / H) * 100}%`,
                    height: `${(CLOCK_H / H) * 100}%`,
                  }}
                >
                  <span className="street-clock-face">{hourText(nowMin)}</span>
                  <span className="street-clock-pole" />
                </div>
              )}

              {/* Jane, her hedgehog, and what the weather is where she is */}
              {art && (
                <>
                  {!nobody && (
                  <>
                  <img
                    ref={hogRef}
                    className="street-hog"
                    alt=""
                    src={hog[0]}
                    style={{
                      width: `${(HOG_SCENE_W / W) * 100}%`,
                      bottom: `${((H - FEET - 1) / H) * 100}%`,
                    }}
                  />
                  <div ref={notesRef} className="street-notes" aria-hidden />
                  <img
                    ref={janeRef}
                    className="street-jane"
                    // her first frame, until the walk takes over (and all she shows with reduced motion)
                    src={frames[frameKey(jane, 0)]}
                    alt=""
                    style={{
                      left: pct(jane.min),
                      height: `${(JANE_SCENE_H / H) * 100}%`,
                      bottom: `${((H - FEET) / H) * 100}%`,
                    }}
                  />
                  <span
                    ref={tagRef}
                    className="street-tag"
                    style={{
                      left: pct(jane.min),
                      bottom: `${((H - FEET + JANE_SCENE_H - 14) / H) * 100}%`,
                    }}
                  >
                    {hourText(jane.min - (jane.min % 60))} · {line(hourAt(day!, jane.min))}
                  </span>
                  </>
                  )}
                  {rundown && <Dystopia />}
                  {/* the bus, in the near lane, passes in front of her */}
                  {bus && (
                    <img
                      ref={busRef}
                      className="street-bus"
                      alt=""
                      src={bus}
                      style={{
                        width: `${(BUS_SCENE_W / W) * 100}%`,
                        bottom: `${(2 / H) * 100}%`,
                        opacity: 0,
                      }}
                    />
                  )}
                </>
              )}

              {art && <PeerPointers left={pct} />}
              {hover !== null && hoverHour && (
                <div className="street-hover" style={{ left: pct(hover) }}>
                  <span>
                    {hourText(hover - (hover % 60))} · {line(hoverHour)}
                  </span>
                </div>
              )}

              {!art && <p className="dio-loading">{failed ? t.unavailable : t.loading}</p>}
            </div>

            {/* the UV index and the air quality through the day, in their colours */}
            {day && (
              <div className="street-bands">
                <span className="street-band-name">{t.uv}</span>
                <span className="street-band" style={{ background: band((h) => UV_COLOUR[uvBand(h.uv)]) }} />
                <span className="street-band-name">{t.air}</span>
                <span
                  className="street-band"
                  style={{
                    background: band((h) => (h.aqi === null ? '#777' : AQI_COLOUR[aqiBand(h.aqi)])),
                  }}
                />
              </div>
            )}

            {/* the hours under the street */}
            <div className="street-hours" aria-hidden>
              {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
                <span key={h} style={{ left: pct(h * 60) }}>
                  {hourText(h * 60)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      {!narrow && <p className="news-note small">{t.note}</p>}
    </section>
  );
}
