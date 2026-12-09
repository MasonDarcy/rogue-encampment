import { useEffect, useState, type ReactElement } from 'react';
import { useLang } from '../i18n/LangContext';
import type { Lang } from '../i18n/strings';

interface City {
  id: string;
  name: Record<Lang, string>;
  tz: string;
  lat: number;
  lon: number;
}

const CITIES: City[] = [
  { id: 'toronto', name: { de: 'Toronto', en: 'Toronto' }, tz: 'America/Toronto', lat: 43.65, lon: -79.38 },
  { id: 'seoul', name: { de: 'Seoul', en: 'Seoul' }, tz: 'Asia/Seoul', lat: 37.57, lon: 126.98 },
  { id: 'milan', name: { de: 'Mailand', en: 'Milan' }, tz: 'Europe/Rome', lat: 45.46, lon: 9.19 },
];

interface Conditions {
  temp: number;
  feels: number;
  code: number;
  isDay: boolean;
  hi: number;
  lo: number;
  uvMax: number;
  uv: number | null;
  aqi: number | null;
}

const REFRESH_MS = 15 * 60 * 1000;
const lats = CITIES.map((c) => c.lat).join(',');
const lons = CITIES.map((c) => c.lon).join(',');
const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=1&timezone=auto`;
const AIR_URL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=us_aqi,uv_index&timezone=auto`;

async function fetchAll(): Promise<Conditions[]> {
  const [w, a] = await Promise.all([
    fetch(WEATHER_URL).then((r) => (r.ok ? r.json() : Promise.reject(r.status))),
    // air quality is a nice-to-have; weather still shows if it fails
    fetch(AIR_URL)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);
  const weather: any[] = Array.isArray(w) ? w : [w];
  const air: any[] | null = a ? (Array.isArray(a) ? a : [a]) : null;
  return weather.map((x, i) => ({
    temp: x.current.temperature_2m,
    feels: x.current.apparent_temperature,
    code: x.current.weather_code,
    isDay: x.current.is_day === 1,
    hi: x.daily.temperature_2m_max[0],
    lo: x.daily.temperature_2m_min[0],
    uvMax: x.daily.uv_index_max[0],
    uv: air?.[i]?.current?.uv_index ?? null,
    aqi: air?.[i]?.current?.us_aqi ?? null,
  }));
}

type Sky = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

function skyOf(code: number): Sky {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

const SKY_LABEL: Record<Lang, Record<Sky, string>> = {
  de: { clear: 'Klar', partly: 'Teils bewölkt', cloudy: 'Bewölkt', fog: 'Nebel', drizzle: 'Nieselregen', rain: 'Regen', snow: 'Schnee', storm: 'Gewitter' },
  en: { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', storm: 'Thunderstorm' },
};

/** US AQI bands, coloured from green to maroon. */
function aqiBand(aqi: number, lang: Lang): { label: string; color: string } {
  const de = lang === 'de';
  if (aqi <= 50) return { label: de ? 'Gut' : 'Good', color: '#4f9a3a' };
  if (aqi <= 100) return { label: de ? 'Mäßig' : 'Moderate', color: '#d9a62a' };
  if (aqi <= 150) return { label: de ? 'Ungesund für Empfindliche' : 'Unhealthy for sensitive groups', color: '#e0762a' };
  if (aqi <= 200) return { label: de ? 'Ungesund' : 'Unhealthy', color: '#c8382e' };
  if (aqi <= 300) return { label: de ? 'Sehr ungesund' : 'Very unhealthy', color: '#7a3a8a' };
  return { label: de ? 'Gefährlich' : 'Hazardous', color: '#6a1a2a' };
}

/** WHO UV index bands. */
function uvBand(uv: number, lang: Lang): { label: string; color: string } {
  const de = lang === 'de';
  if (uv < 3) return { label: de ? 'Niedrig' : 'Low', color: '#4f9a3a' };
  if (uv < 6) return { label: de ? 'Mäßig' : 'Moderate', color: '#d9a62a' };
  if (uv < 8) return { label: de ? 'Hoch' : 'High', color: '#e0762a' };
  if (uv < 11) return { label: de ? 'Sehr hoch' : 'Very high', color: '#c8382e' };
  return { label: de ? 'Extrem' : 'Extreme', color: '#7a3a8a' };
}

function SkyIcon({ sky, day }: { sky: Sky; day: boolean }) {
  const sun = <circle cx="11" cy="11" r="5" fill="#f2b632" stroke="#a8843c" strokeWidth="0.8" />;
  const moon = <path d="M14 4.5a6.5 6.5 0 1 0 5 9.5 5.2 5.2 0 0 1-5-9.5Z" fill="#e8dcb4" stroke="#a8843c" strokeWidth="0.8" />;
  const cloud = (dy = 0, fill = '#e6e2da') => (
    <path d={`M8 ${20 + dy}h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4-1.6A3.8 3.8 0 0 0 8 ${20 + dy}Z`} fill={fill} stroke="#8a8478" strokeWidth="0.8" />
  );
  const drops = (n: number, color: string) =>
    Array.from({ length: n }, (_, i) => <line key={i} x1={9 + i * 4} y1={22} x2={8 + i * 4} y2={25} stroke={color} strokeWidth="1.4" strokeLinecap="round" />);
  const body = (() => {
    switch (sky) {
      case 'clear':
        return day ? (
          <>
            {sun}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="11" y1="2.5" x2="11" y2="4.2" stroke="#f2b632" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${a} 11 11)`} />
            ))}
          </>
        ) : (
          moon
        );
      case 'partly':
        return (
          <>
            {day ? sun : moon}
            {cloud(2)}
          </>
        );
      case 'cloudy':
        return cloud(-2);
      case 'fog':
        return (
          <>
            {cloud(-4)}
            <path d="M5 20h16M7 23h12" stroke="#8a8478" strokeWidth="1.4" strokeLinecap="round" />
          </>
        );
      case 'drizzle':
        return (
          <>
            {cloud(-3)}
            {drops(3, '#6a9ac8')}
          </>
        );
      case 'rain':
        return (
          <>
            {cloud(-3, '#c9c4ba')}
            {drops(4, '#3f7ab8')}
          </>
        );
      case 'snow':
        return (
          <>
            {cloud(-3)}
            {[9, 13, 17].map((x) => (
              <circle key={x} cx={x} cy={23.5} r="1.3" fill="#fff" stroke="#8aa4b8" strokeWidth="0.6" />
            ))}
          </>
        );
      case 'storm':
        return (
          <>
            {cloud(-3, '#a8a296')}
            <path d="M14 18l-3 5h3l-2 4" stroke="#e8b62a" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
          </>
        );
    }
  })();
  return (
    <svg viewBox="0 0 28 28" width="34" height="34" aria-hidden>
      {body}
    </svg>
  );
}

function useClock(ms = 15_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function useWeather() {
  const [data, setData] = useState<Conditions[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchAll()
        .then((d) => {
          if (!alive) return;
          setData(d);
          setFailed(false);
        })
        .catch(() => alive && setFailed(true));
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return { data, failed };
}

/** Where each city sits in the empty corners around the wheel. */
const CORNER: Record<string, 'tl' | 'tr' | 'br'> = { toronto: 'tl', seoul: 'tr', milan: 'br' };

/** Below this wheel size the corners are too small, and the cities sit in a row under the wheel. */
const MIN_CORNER_SIZE = 600;

/**
 * Time and weather for Toronto, Seoul and Milan, tucked into the empty corners
 * around the wheel: the time, temperature and sky, with air quality and UV in a
 * quiet line beneath. Feels-like and the day's range are in the tooltip.
 */
export function WeatherCorners() {
  const { lang, t } = useLang();
  const now = useClock();
  const { data, failed } = useWeather();
  const [box, setBox] = useState<{ left: number; top: number; size: number } | null>(null);
  const [host, setHost] = useState<HTMLDivElement | null>(null);

  // Follow the wheel's square, like the sky behind it does.
  useEffect(() => {
    const wrap = host?.parentElement;
    const svg = wrap?.querySelector('svg.wheel');
    if (!wrap || !svg) return;
    const fit = () => {
      const a = svg.getBoundingClientRect();
      const b = wrap.getBoundingClientRect();
      const size = Math.min(a.width, a.height);
      setBox({ left: a.left - b.left + (a.width - size) / 2, top: a.top - b.top + (a.height - size) / 2, size });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [host]);

  const locale = lang === 'de' ? 'de-DE' : 'en-CA';
  const corners = !!box && box.size >= MIN_CORNER_SIZE;

  const city = (c: City, i: number): ReactElement => {
    const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: c.tz }).format(now);
    const w = data?.[i];
    const sky = w ? skyOf(w.code) : null;
    const aqi = w?.aqi != null ? aqiBand(w.aqi, lang) : null;
    const uv = w ? uvBand(Math.round(Math.max(w.uv ?? 0, w.uvMax)), lang) : null;
    const tip = w
      ? `${c.name[lang]} · ${t.world.feels} ${Math.round(w.feels)}° · ↑${Math.round(w.hi)}° ↓${Math.round(w.lo)}°` +
        (w.aqi != null && aqi ? ` · AQI ${Math.round(w.aqi)} (${aqi.label})` : '') +
        (uv ? ` · UV ${w.uv != null ? Math.round(w.uv) : '–'}, ${t.world.uvMax} ${Math.round(w.uvMax)} (${uv.label})` : '')
      : c.name[lang];
    return (
      <div key={c.id} className={`wx-city${corners ? ` wx-${CORNER[c.id]}` : ''}`} title={tip}>
        <div className="wx-head">
          <span className="wx-name">{c.name[lang]}</span>
          <span className="wx-time">{time}</span>
        </div>
        {w && sky ? (
          <>
            <div className="wx-now">
              <SkyIcon sky={sky} day={w.isDay} />
              <span className="wx-temp">{Math.round(w.temp)}°</span>
              <span className="wx-sky">{SKY_LABEL[lang][sky]}</span>
            </div>
            <div className="wx-air">
              {aqi && w.aqi != null && (
                <span>
                  <i style={{ background: aqi.color }} />
                  AQI {Math.round(w.aqi)}
                </span>
              )}
              {uv && (
                <span>
                  <i style={{ background: uv.color }} />
                  UV {w.uv != null ? Math.round(w.uv) : '–'}
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="wx-air">{failed ? t.world.unavailable : t.world.loading}</div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={setHost}
      className={corners ? 'wx-box' : 'wx-row'}
      style={corners && box ? { left: box.left, top: box.top, width: box.size, height: box.size } : undefined}
      aria-label={t.world.title}
      role="group"
    >
      {CITIES.map(city)}
    </div>
  );
}
