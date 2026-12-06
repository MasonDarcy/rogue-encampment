/**
 * Toronto's weather on the friends' page, told the way Warcraft II told things: in a
 * carved stone frame with gold lettering, the game's own spell icons standing for the
 * sky (cut by tools/wc2-extract.py into public/wc2/ui), and the UV index and the air
 * quality as segmented gauges, like a unit's health in the game's side panel.
 *
 * Holy Vision's sky-world is a clear day, the whirlwind is cloud, fog and wind, Blizzard
 * is snow, the mage's lightning a thunderstorm, water is rain, fire a hot day, and the
 * green cloud of Death and Decay is bad air.
 */

import type { Conditions } from '@baseball/shared';
import { aqiBand, uvBand } from '@baseball/shared';

type Icon = 'clear' | 'cloud' | 'rain' | 'snow' | 'storm' | 'heat' | 'air';

/** The icon for a WMO weather code, and a hot clear day its own. */
export function iconFor(code: number, hotC?: number): Icon {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 2) return 'cloud';
  return hotC !== undefined && hotC >= 30 ? 'heat' : 'clear';
}

function Glyph({ icon, size = 1 }: { icon: Icon; size?: number }) {
  return (
    <img
      className="ws-icon"
      src={`/wc2/ui/${icon}.png`}
      width={Math.round(46 * size)}
      height={Math.round(38 * size)}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}

/** A gauge of `segments` cells, `lit` of them lit, each in the colour of its band. */
function Gauge({ lit, segments, colourAt }: { lit: number; segments: number; colourAt: (i: number) => string }) {
  return (
    <span className="ws-gauge" aria-hidden="true">
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className="ws-cell" style={i < lit ? { background: colourAt(i) } : undefined} />
      ))}
    </span>
  );
}

/** Green to yellow to orange to red to violet, as the UV and air scales both go. */
const SCALE = ['#3cb83c', '#3cb83c', '#a8c83c', '#e8d23c', '#e8d23c', '#f0a030', '#f0a030', '#e0502c', '#e0502c', '#c03c3c', '#9a4cc0'];

const dayName = (date: string, timezone: string, i: number): string =>
  i === 0
    ? 'Today'
    : new Date(`${date}T12:00:00`).toLocaleDateString('en-CA', { weekday: 'short', timeZone: timezone });

export function WarSkies({ conditions }: { conditions: Conditions | null }) {
  const now = conditions?.weather ?? null;
  const air = conditions?.air ?? null;
  const days = (conditions?.forecast ?? []).slice(0, 5);
  const uv = air?.uvIndex ?? null;
  const aqi = air?.usAqi ?? null;

  return (
    <section className="war-skies" aria-label={`Weather in ${conditions?.place ?? 'Toronto'}`}>
      <h3 className="ws-title">Skies over Toronto</h3>
      {!now ? (
        <p className="ws-quiet">The scouts have not come back yet…</p>
      ) : (
        <>
          <div className="ws-now">
            <span className="ws-frame">
              <Glyph icon={iconFor(now.code, now.temperatureC)} size={1.5} />
            </span>
            <div className="ws-reading">
              <span className="ws-temp">{Math.round(now.temperatureC)}°</span>
              <span className="ws-desc">{now.description}</span>
              <span className="ws-small">
                feels {Math.round(now.apparentC)}° · wind {Math.round(now.windKph)} km/h
              </span>
            </div>
          </div>

          <dl className="ws-gauges">
            <div className="ws-row">
              <dt>UV</dt>
              <dd>
                <Gauge lit={uv === null ? 0 : Math.min(11, Math.round(uv))} segments={11} colourAt={(i) => SCALE[i]!} />
                <span className="ws-value">{uv === null ? '—' : `${uv.toFixed(0)} ${uvBand(uv).short}`}</span>
              </dd>
            </div>
            <div className="ws-row">
              <dt>Air</dt>
              <dd>
                {/* Ten cells to 300: past that the air is beyond any gauge. */}
                <Gauge
                  lit={aqi === null ? 0 : Math.min(10, Math.ceil(aqi / 30))}
                  segments={10}
                  colourAt={(i) => SCALE[Math.min(10, Math.round(i * 1.1))]!}
                />
                <span className="ws-value">{aqi === null ? '—' : `${Math.round(aqi)} ${aqiBand(aqi).short}`}</span>
              </dd>
            </div>
          </dl>

          {days.length > 0 && (
            <ol className="ws-days">
              {days.map((d, i) => (
                <li key={d.date} className="ws-day">
                  <span className="ws-dayname">{dayName(d.date, conditions!.timezone, i)}</span>
                  <span className="ws-frame">
                    <Glyph icon={iconFor(d.code, d.maxC)} size={0.75} />
                  </span>
                  <span className="ws-hilo">
                    <b>{Math.round(d.maxC)}°</b> {Math.round(d.minC)}°
                  </span>
                  {d.precipitationProbabilityPct != null && d.precipitationProbabilityPct >= 20 && (
                    <span className="ws-small">{d.precipitationProbabilityPct}%</span>
                  )}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
