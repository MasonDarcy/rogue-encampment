import { useMemo, type MouseEvent } from 'react';
import type { Produce } from '../data/types';
import { PRODUCE } from '../data/produce';
import { itemStatus, monthRuns, seasonOf, type Status } from '../lib/season';
import { useLang } from '../i18n/LangContext';
import { useDeals } from '../lib/DealsContext';
import { isCurrent } from '../lib/deals';
import { annularSector, layoutBand, polar, seasonRuns, type Placed } from '../lib/geometry';
import { Badge } from './Badge';
import { Flora, type Plant } from './Flora';

export const RADII = {
  center: 92,
  yrIn: 98,
  yrOut: 148,
  impIn: 150,
  impOut: 262,
  locIn: 264,
  locOut: 398,
  monthIn: 400,
  monthOut: 430,
  soil0: 430,
  soil1: 446,
};

type Season = 'winter' | 'spring' | 'summer' | 'autumn';
interface WheelTheme {
  band: Record<Season, [string, string]>;
  month: Record<Season, string>;
  year: string;
  base: string;
  divider: string;
  wedge: string;
  wedgeOpacity: number;
  disk: string;
}

const THEMES: Record<'light' | 'dark', WheelTheme> = {
  light: {
    band: {
      winter: ['#e3ebef', '#edf2f4'],
      spring: ['#e2eed3', '#eef4e4'],
      summer: ['#f5e6b8', '#f8efd2'],
      autumn: ['#f1d6b8', '#f6e5d2'],
    },
    month: { winter: '#b9ccd6', spring: '#b5d29a', summer: '#ecc96a', autumn: '#e0a46e' },
    year: '#f1ede2',
    base: '#fbf6ea',
    divider: '#7a5a2a',
    wedge: '#fffdf6',
    wedgeOpacity: 0.35,
    disk: 'center-disk',
  },
  dark: {
    band: {
      winter: ['#1d272e', '#222c32'],
      spring: ['#1e2a1b', '#243021'],
      summer: ['#30281a', '#372f20'],
      autumn: ['#33231b', '#3a2a21'],
    },
    month: { winter: '#46606e', spring: '#4c6b38', summer: '#8a6a26', autumn: '#8a4e2c' },
    year: '#211e19',
    base: '#1c1914',
    divider: '#e8d4a8',
    wedge: '#fff4d6',
    wedgeOpacity: 0.07,
    disk: 'center-disk-dark',
  },
};

interface Props {
  month: number;
  rot: number;
  visible: Set<string>;
  focusId: string | null;
  onHover: (item: Produce, e: MouseEvent | null) => void;
  onMove: (e: MouseEvent) => void;
  onLeave: () => void;
  onPick: (item: Produce) => void;
  onMonth: (m: number) => void;
  dark: boolean;
}

function layoutAll(): Placed[] {
  const local = PRODUCE.filter((p) => p.origin === 'local');
  const imports = PRODUCE.filter((p) => p.origin === 'import');
  const year = PRODUCE.filter((p) => p.origin === 'yearround');
  const yr = year.map((item, i) => {
    const angle = (i * 360) / year.length + 45;
    const [x, y] = polar((RADII.yrIn + RADII.yrOut) / 2, angle);
    return { item, anchor: angle, run: [] as number[], main: true, x, y, r: 13, angle };
  });
  return [
    ...layoutBand(local, [288, 327, 366], 17),
    ...layoutBand(imports, [174, 210, 245], 16),
    ...yr,
  ];
}

/**
 * An item with two seasons has a pin for each, and a pin should only light up
 * in its own season: parsnips' April pin stays dim in October. Outside both,
 * the main pin carries the item's status (from storage, say) and the other rests.
 */
function pinStatus(item: Produce, month: number, run: number[], main: boolean): Status {
  const { status } = itemStatus(item, month);
  if (!run.length || run.includes(month)) return status;
  const inAnotherRun = seasonRuns(item).some((r) => r !== run && r.includes(month));
  if (inAnotherRun) return 'off';
  return main ? status : 'off';
}

/** A little enamel price tag on the rim of a pin whose item is on sale now. */
function SaleTag({ r }: { r: number }) {
  const cx = r * 0.78;
  const cy = -r * 0.78;
  return (
    <g className="sale-tag" transform={`translate(${cx} ${cy})`}>
      <circle r={5.2} fill="#c8384a" stroke="url(#rim-gold)" strokeWidth={1.4} />
      <text y={2.4} textAnchor="middle" fontSize={6.5} fontWeight={700} fill="#fff">%</text>
    </g>
  );
}

export function Wheel({ month, rot, visible, focusId, onHover, onMove, onLeave, onPick, onMonth, dark }: Props) {
  const placed = useMemo(layoutAll, []);
  const T = THEMES[dark ? 'dark' : 'light'];
  const L = useLang();
  const deals = useDeals();
  const onSale = useMemo(() => {
    const ids = new Set<string>();
    if (deals.status === 'ready') {
      for (const [id, rows] of deals.byItem) if (rows.some((r) => isCurrent(r))) ids.add(id);
    }
    return ids;
  }, [deals]);
  const plants = useMemo<Plant[]>(
    () =>
      placed
        .filter((p) => p.item.origin === 'local')
        .map((p, i) => ({ id: `${p.item.id}-${i}`, angle: p.anchor, fruit: p.item.colors.main, leaf: p.item.colors.leaf ?? '#4a8a3a' })),
    [placed],
  );

  const focus = placed.find((p) => p.item.id === focusId)?.item ?? null;

  const counts = useMemo(() => {
    let local = 0;
    let imp = 0;
    for (const p of PRODUCE) {
      const st = itemStatus(p, month).status;
      if (st !== 'peak' && st !== 'season') continue;
      if (p.origin === 'import') imp++;
      else if (p.origin === 'local') local++;
    }
    return { local, imp };
  }, [month]);

  // sector backgrounds (static, rotate with the wheel)
  const sectors = useMemo(() => {
    const els = [];
    for (let m = 0; m < 12; m++) {
      const s = seasonOf(m);
      const a0 = m * 30;
      const a1 = a0 + 30;
      els.push(
        <path key={`loc${m}`} d={annularSector(RADII.locIn, RADII.locOut, a0, a1)} fill={T.band[s][0]} />,
        <path key={`imp${m}`} d={annularSector(RADII.impIn, RADII.impOut, a0, a1)} fill={T.band[s][1]} />,
        <path key={`yr${m}`} d={annularSector(RADII.yrIn, RADII.yrOut, a0, a1)} fill={T.year} />,
      );
      const [x0, y0] = polar(RADII.yrIn, a0);
      const [x1, y1] = polar(RADII.monthOut, a0);
      els.push(<line key={`div${m}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={T.divider} strokeOpacity={dark ? 0.08 : 0.14} strokeWidth={1} />);
    }
    return els;
  }, [T, dark]);

  const isWinter = (m: number) => seasonOf(m) === 'winter';

  return (
    <svg className="wheel" viewBox="-540 -540 1080 1080" role="img" aria-label={L.t.wheelLabel(L.months[month])}>
      {/* ── rotating layer: sectors, flora, month ring ── */}
      <g transform={`rotate(${rot})`}>
        <circle r={RADII.monthOut} fill={T.base} filter="url(#soft-shadow)" />
        {sectors}
        <circle r={RADII.locIn - 1} fill="none" stroke="#a8843c" strokeOpacity={0.35} strokeWidth={1.2} />
        <circle r={RADII.impIn - 1} fill="none" stroke="#a8843c" strokeOpacity={0.35} strokeWidth={1.2} />
        <circle r={RADII.locOut + 1} fill="none" stroke="#a8843c" strokeOpacity={0.5} strokeWidth={1.5} />

        {Array.from({ length: 12 }, (_, m) => {
          const [tx, ty] = polar((RADII.monthIn + RADII.monthOut) / 2, m * 30 + 15);
          return (
            <g key={`m${m}`} className="month-seg" onClick={() => onMonth(m)}>
              <path
                d={annularSector(RADII.monthIn, RADII.monthOut, m * 30 + 0.4, m * 30 + 29.6)}
                fill={T.month[seasonOf(m)]}
                opacity={m === month ? 1 : 0.7}
              />
              <text
                x={tx}
                y={ty}
                transform={`rotate(${-rot} ${tx} ${ty})`}
                className={`month-label${m === month ? ' current' : ''}${isWinter(m) ? ' cool' : ''}`}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {L.mon[m].toUpperCase()}
              </text>
            </g>
          );
        })}

        <Flora soil0={RADII.soil0} soil1={RADII.soil1} plants={plants} dark={dark} />

        {/* season arcs for the focused item */}
        {focus &&
          focus.sources.map((s, si) => {
            const [r0, r1] = focus.origin === 'local' ? [RADII.locIn, RADII.locOut] : focus.origin === 'import' ? [RADII.impIn, RADII.impOut] : [RADII.yrIn, RADII.yrOut];
            const layers: [number[], number][] = [
              [s.storage ?? [], 0.12],
              [s.months, 0.22],
              [s.peak ?? [], 0.3],
            ];
            return layers.flatMap(([ms, op], li) =>
              monthRuns(ms).map(([start, len]) => (
                <path
                  key={`arc${si}-${li}-${start}`}
                  d={annularSector(r0 + 2, r1 - 2, start * 30 + 1, start * 30 + len * 30 - 1)}
                  fill={focus.colors.main}
                  opacity={op}
                  pointerEvents="none"
                />
              )),
            );
          })}
      </g>

      {/* ── fixed highlight for the selected month (always at the top) ── */}
      <path d={annularSector(RADII.yrIn, RADII.monthOut, -15, 15)} fill={T.wedge} opacity={T.wedgeOpacity} stroke="#a8843c" strokeOpacity={0.55} strokeWidth={1.2} pointerEvents="none" />
      <path d={`M0,${-RADII.monthIn + 6} l-7,-11 l14,0Z`} fill="#a8843c" pointerEvents="none" />

      {/* ── rotating layer: badges, each counter-rotated to stay upright ── */}
      <g transform={`rotate(${rot})`}>
        {placed.map(({ item, x, y, r, run, main }, i) => {
          if (!visible.has(item.id)) return null;
          const status = pinStatus(item, month, run, main);
          const active = item.id === focusId;
          return (
            <g
              key={`${item.id}-${i}`}
              transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${-rot})`}
              className={`pin${active ? ' active' : ''}`}
              tabIndex={0}
              role="button"
              aria-label={`${L.item(item).name}: ${L.t.status[status]}`}
              onMouseEnter={(e) => onHover(item, e)}
              onMouseMove={onMove}
              onMouseLeave={onLeave}
              onFocus={() => onHover(item, null)}
              onBlur={onLeave}
              onClick={() => onPick(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPick(item);
                }
              }}
            >
              {/* Fixed-size hit area: hover must not depend on the zoom or the pulsing peak halo. */}
              <circle className="pin-hit" r={r + 2} fill="none" pointerEvents="all" />
              <g className="pin-inner" pointerEvents="none">
                <Badge item={item} r={r} status={status} />
                {onSale.has(item.id) && <SaleTag r={r} />}
              </g>
            </g>
          );
        })}

        {/* The focused pin is redrawn last so its enlarged version sits above its neighbours. */}
        {placed
          .filter((f) => f.item.id === focusId && visible.has(f.item.id))
          .map((f, i) => (
            <g key={`focus-${i}`} transform={`translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) rotate(${-rot})`} className="pin-overlay" pointerEvents="none">
              <g className="pin-inner">
                <Badge item={f.item} r={f.r} status={pinStatus(f.item, month, f.run, f.main)} />
                {onSale.has(f.item.id) && <SaleTag r={f.r} />}
              </g>
            </g>
          ))}
      </g>

      {/* ── centre medallion ── */}
      <g pointerEvents="none">
        <circle r={RADII.center} fill={`url(#${T.disk})`} stroke="url(#rim-gold)" strokeWidth={5} filter="url(#pin-shadow)" />
        <circle r={RADII.center - 9} fill="none" stroke="#a8843c" strokeOpacity={0.4} strokeWidth={0.8} />
        <text y={-22} className="center-kicker" textAnchor="middle">{L.t.kicker}</text>
        <text y={12} className="center-month" textAnchor="middle">{L.months[month]}</text>
        <text y={38} className="center-counts" textAnchor="middle">
          {L.t.counts(counts.local, counts.imp)}
        </text>
      </g>
    </svg>
  );
}
