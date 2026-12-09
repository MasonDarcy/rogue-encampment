import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { Produce } from '../data/types';
import { PRODUCE } from '../data/produce';
import { itemStatus } from '../lib/season';
import { LangProvider, makeLang } from '../i18n/LangContext';
import { monthCenter } from '../lib/geometry';
import { SvgDefs } from '../components/Badge';
import { Wheel } from '../components/Wheel';
import { Sidebar } from '../components/Sidebar';
import { WeatherCorners } from '../components/WeatherCorners';
import { SkyHalo, useMoonNow } from '../components/SkyHalo';
import { phaseName } from '../lib/astro';
import { DealsProvider } from '../lib/DealsContext';
import { useShared } from './shared';

/**
 * The season wheel (the "In season" tab of App.tsx), for the In Season tab of Campfire's Toronto
 * activity (toronto.tsx): what's in season in Ontario month by month, what's imported and from
 * where, and the stores' current flyer prices. The same as the page's tab, less what belongs to
 * the page itself: no address-bar hash, and the arrow keys work only while the wheel has focus,
 * so they never fight Campfire's chat. The light/dark switch is the whole activity's.
 */

type KindFilter = 'all' | 'fruit' | 'veg';
export type Theme = 'light' | 'dark';

const THEME_KEY = 'campfire-season-theme';
export function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* storage unavailable */
  }
  return 'dark';
}

/** Smoothly animates toward a target number. */
function useTween(target: number, ms = 900) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    const delta = target - from;
    if (Math.abs(delta) < 0.01) return;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      current.current = from + delta * e;
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

/** Remembers the light/dark choice for next time. */
export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable */
  }
}

export function SeasonWheel({ theme, onTheme }: { theme: Theme; onTheme: (theme: Theme) => void }) {
  const today = new Date().getMonth();
  // shared with everyone in the activity (./shared.tsx): the month, what's pinned, the filters
  const [month, setMonthShared] = useShared('season.month', today);
  const [rotTarget, setRotTarget] = useState(-monthCenter(month));
  const rot = useTween(rotTarget);

  const [hovered, setHovered] = useState<Produce | null>(null);
  const [pinnedId, setPinnedId] = useShared<string | null>('season.pinned', null);
  const pinned = useMemo(() => PRODUCE.find((p) => p.id === pinnedId) ?? null, [pinnedId]);
  const setPinned = useCallback((p: Produce | null) => setPinnedId(p?.id ?? null), [setPinnedId]);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);

  const [showLocal, setShowLocal] = useShared('season.local', true);
  const [showImport, setShowImport] = useShared('season.import', true);
  const [showYear, setShowYear] = useShared('season.year', true);
  const [kind, setKind] = useShared<KindFilter>('season.kind', 'all');
  const L = useMemo(() => makeLang('en'), []);
  const moon = useMoonNow();
  const { t } = L;

  const setMonth = useCallback((m: number) => setMonthShared(((m % 12) + 12) % 12), [setMonthShared]);
  // the wheel turns the short way round to the month, whoever chose it
  useEffect(() => {
    setRotTarget((cur) => {
      const target = -monthCenter(month);
      const diff = ((((target - cur) % 360) + 540) % 360) - 180;
      return cur + diff;
    });
  }, [month]);

  const onKey = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight') setMonth(month + 1);
    else if (e.key === 'ArrowLeft') setMonth(month - 1);
    else if (e.key === 'Escape') setPinned(null);
    else return;
    e.preventDefault();
  };

  const visible = useMemo(
    () =>
      new Set(
        PRODUCE.filter((p) => {
          if (p.origin === 'local' && !showLocal) return false;
          if (p.origin === 'import' && !showImport) return false;
          if (p.origin === 'yearround' && !showYear) return false;
          if (kind === 'fruit' && p.kind !== 'fruit') return false;
          if (kind === 'veg' && p.kind !== 'veg') return false;
          return true;
        }).map((p) => p.id),
      ),
    [showLocal, showImport, showYear, kind],
  );

  // Touch screens fake a hover on every tap and never end it; there, a tap pins instead.
  const canHover = useMemo(() => !!window.matchMedia?.('(hover: hover)').matches, []);
  const onHover = useCallback(
    (item: Produce, e: MouseEvent | null) => {
      if (!canHover) return;
      setHovered(item);
      setTip(e ? { x: e.clientX, y: e.clientY } : null);
    },
    [canHover],
  );
  const onMove = useCallback((e: MouseEvent) => setTip({ x: e.clientX, y: e.clientY }), []);
  const onLeave = useCallback(() => {
    setHovered(null);
    setTip(null);
  }, []);
  const onPick = useCallback((item: Produce) => setPinnedId((id) => (id === item.id ? null : item.id)), [setPinnedId]);

  const shown = hovered ?? pinned;
  const tipInfo = hovered ? itemStatus(hovered, month) : null;

  return (
    <LangProvider value={L}>
      <DealsProvider>
        <div className="app" tabIndex={0} onKeyDown={onKey}>
          <SvgDefs />
          <header className="top">
            <div className="brand">
              <h1>{t.title}</h1>
            </div>

            <div className="month-nav">
              <button onClick={() => setMonth(month - 1)} aria-label={t.prevMonth}>‹</button>
              <span className="month-name">{L.months[month]}</span>
              <button onClick={() => setMonth(month + 1)} aria-label={t.nextMonth}>›</button>
              {month !== today && (
                <button className="today" onClick={() => setMonth(today)}>
                  {t.today}
                </button>
              )}
            </div>

            <div className="filters">
              <button className={`toggle gold${showLocal ? ' on' : ''}`} onClick={() => setShowLocal((v) => !v)}>
                <span className="dot" /> {t.ontario}
              </button>
              <button className={`toggle copper${showImport ? ' on' : ''}`} onClick={() => setShowImport((v) => !v)}>
                <span className="dot" /> {t.imported}
              </button>
              <button className={`toggle silver${showYear ? ' on' : ''}`} onClick={() => setShowYear((v) => !v)}>
                <span className="dot" /> {t.allYear}
              </button>
              <button
                className="theme-toggle"
                onClick={() => onTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={theme === 'dark' ? t.toLight : t.toDark}
                title={theme === 'dark' ? t.toLight : t.toDark}
              >
                {theme === 'dark' ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                    <circle cx="12" cy="12" r="4.5" fill="currentColor" />
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                      <line key={a} x1="12" y1="2.5" x2="12" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />
                    ))}
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor" />
                  </svg>
                )}
              </button>
              <div className="seg">
                {(['all', 'fruit', 'veg'] as KindFilter[]).map((k) => (
                  <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
                    {k === 'all' ? t.all : k === 'fruit' ? t.fruit : t.veg}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <main className="main cf-season-main">
            <div className="wheel-wrap">
              <SkyHalo />
              <Wheel
                month={month}
                rot={rot}
                visible={visible}
                focusId={shown?.id ?? null}
                onHover={onHover}
                onMove={onMove}
                onLeave={onLeave}
                onPick={onPick}
                onMonth={setMonth}
                dark={theme === 'dark'}
              />
              <WeatherCorners />
              <div className="legend">
                <span><i className="sw gold" /> {t.legend.outer}</span>
                <span><i className="sw copper" /> {t.legend.middle}</span>
                <span><i className="sw silver" /> {t.legend.inner}</span>
                <span><i className="sw glow" /> {t.legend.glow}</span>
                <span><i className="sw faded" /> {t.legend.faded}</span>
                <span className="legend-moon" title={t.moonHelp}>
                  <i className="sw moon" /> {t.moonPhase[phaseName(moon.phase)]} · {Math.round(moon.fraction * 100)} %
                </span>
              </div>
            </div>
            <Sidebar item={shown} pinned={!!pinned && shown?.id === pinned.id} month={month} visible={visible} onPick={(p) => setPinned(p)} onClose={() => setPinned(null)} />
          </main>

          {hovered && tip && tipInfo && (
            <div className="tooltip" style={{ left: tip.x + 16, top: tip.y + 16 }}>
              <strong>{L.item(hovered).name}</strong>
              <span className={`pill ${tipInfo.status}`}>{t.status[tipInfo.status]}</span>
              <span className="tip-sub">
                {L.item(hovered).sources[hovered.sources.indexOf(tipInfo.source)]?.region ?? tipInfo.source.region} · {L.range(tipInfo.source.months)}
              </span>
              <span className="tip-hint">{pinned?.id === hovered.id ? t.clickUnpin : t.clickPin}</span>
            </div>
          )}
        </div>
      </DealsProvider>
    </LangProvider>
  );
}

