/**
 * Checks for the environment: sky life, team colours, and the blimp.
 *
 *   npx tsx packages/web/src/lib/verify-env.ts
 */
import type { AirQuality, WeatherNow } from '@baseball/shared';
import { aqiBand, hasTeamColours, teamColours, uvBand } from '@baseball/shared';

import { DEFAULT_CAMERA, focalFor, makeProjector } from './projection.js';
import { horizonY } from './scenery.js';
import { drawBirds, drawBlimp, drawClouds, drawRiver } from './sky-life.js';

const W = 900, H = 660;
const project = makeProjector(DEFAULT_CAMERA, W, H);
const focal = focalFor(DEFAULT_CAMERA, H);
const horizon = horizonY(project);

const failures: string[] = [];
const check = (ok: boolean, msg: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${msg}`);
  if (!ok) failures.push(msg);
};

(globalThis as unknown as { Path2D: unknown }).Path2D = class { rect() {} };
function rec() {
  const counts: Record<string, number> = {};
  const bump = (k: string) => { counts[k] = (counts[k] ?? 0) + 1; };
  const ctx = {
    fillStyle:'', strokeStyle:'', lineWidth:1, globalAlpha:1, lineCap:'butt', lineJoin:'miter',
    beginPath:()=>bump('beginPath'), closePath:()=>bump('closePath'), moveTo:()=>bump('moveTo'),
    lineTo:()=>bump('lineTo'), arc:()=>bump('arc'), ellipse:()=>bump('ellipse'), rect:()=>bump('rect'),
    fill:()=>bump('fill'), stroke:()=>bump('stroke'), fillRect:()=>bump('fillRect'),
    clearRect:()=>bump('clearRect'), save:()=>bump('save'), restore:()=>bump('restore'),
    setLineDash:()=>bump('setLineDash'), quadraticCurveTo:()=>bump('quadraticCurveTo'),
    createLinearGradient:()=>({addColorStop:()=>undefined}),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, counts };
}

const weather = (over: Partial<WeatherNow> = {}) => ({
  temperatureC: 22, apparentC: 22, humidityPct: 80, precipitationMm: 0,
  cloudCoverPct: 60, windKph: 15, windDirectionDeg: 200, isDay: true,
  pressureHpa: 1012, visibilityM: 20000, gustKph: 25,
  code: 3, description: 'Overcast', shortDescription: 'OVERCAST',
  category: 'cloudy', observedAt: '',
  ...over,
} as WeatherNow);

console.log('clouds:');
for (const [label, cover, expect] of [['clear', 5, false], ['broken', 60, true], ['overcast', 100, true]] as const) {
  const { ctx, counts } = rec();
  drawClouds(ctx, W, horizon, weather({ cloudCoverPct: cover }), 1, 0, true);
  const drawn = (counts.fill ?? 0) > 0;
  console.log(`     ${label.padEnd(9)} cover ${String(cover).padStart(3)}%  shapes=${counts.fill ?? 0}`);
  check(drawn === expect, `${label}: clouds ${expect ? 'are' : 'are not'} drawn`);
}

console.log('\nbirds:');
{
  const day = rec(); drawBirds(day.ctx, W, horizon, weather(), 1, 0, '#fff');
  const night = rec(); drawBirds(night.ctx, W, horizon, weather(), 0, 0, '#fff');
  const storm = rec(); drawBirds(storm.ctx, W, horizon, weather({ category: 'thunder' }), 1, 0, '#fff');
  console.log(`     day=${day.counts.stroke ?? 0}  night=${night.counts.stroke ?? 0}  storm=${storm.counts.stroke ?? 0}`);
  check((day.counts.stroke ?? 0) > 0, 'birds fly by day');
  check((night.counts.stroke ?? 0) === 0, 'birds roost at night');
  check((storm.counts.stroke ?? 0) === 0, 'birds shelter in a thunderstorm');
}

console.log('\nriver:');
{
  const { ctx, counts } = rec();
  drawRiver(ctx, project, '#3a5a78', 1);
  console.log(`     fills=${counts.fill ?? 0} strokes=${counts.stroke ?? 0}`);
  check((counts.fill ?? 0) > 0, 'the river is drawn');
}

console.log('\nblimp:');
{
  const air: AirQuality = { usAqi: 46, europeanAqi: 54, pm25: 7.7, pm10: 7.9, ozone: 121, uvIndex: 5.55, observedAt: '' };
  /*
   * Sample a full crossing and record where it actually lands on screen.
   * Counting draw calls is not enough: a projection only fails behind the
   * camera, so an airship a thousand feet off to the side still "draws" — it is
   * simply painted outside the frame.
   */
  const BLIMP = { altitude: 170, distance: 700, speed: 26, span: 3200 };
  let onScreen = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let screenY = 0;
  const cycle = Math.round(BLIMP.span / BLIMP.speed);
  for (let t = 0; t < cycle; t++) {
    const x = ((((t * BLIMP.speed) % BLIMP.span) + BLIMP.span) % BLIMP.span) - BLIMP.span / 2;
    const q = project({ x, y: BLIMP.distance, z: BLIMP.altitude });
    if (q.depth <= 0.01) continue;
    minX = Math.min(minX, q.x);
    maxX = Math.max(maxX, q.x);
    if (q.x > -60 && q.x < W + 60 && q.y > 0 && q.y < H) {
      onScreen++;
      screenY = q.y;
    }
  }
  const share = onScreen / cycle;
  console.log(
    `     crossing takes ${cycle}s; on screen for ${onScreen}s (${(share * 100).toFixed(0)}%), ` +
      `sweeping x ${minX.toFixed(0)}..${maxX.toFixed(0)}, at y~${screenY.toFixed(0)}`,
  );
  check(onScreen > 8, `it is visible for a usable stretch (${onScreen}s)`);
  check(share < 0.9, `it does leave the frame rather than parking in it (${(share * 100).toFixed(0)}%)`);
  check(screenY > 0 && screenY < horizon, 'it flies above the horizon, in the sky');

  // Banner legibility, at the size the envelope actually renders.
  const nose = project({ x: 95, y: BLIMP.distance, z: BLIMP.altitude });
  const tail = project({ x: -95, y: BLIMP.distance, z: BLIMP.altitude });
  const lengthPx = Math.abs(nose.x - tail.x);
  const longest = Math.max(
    `AQI ${Math.round(air.usAqi!)} ${aqiBand(air.usAqi!).short}`.length,
    `UV ${air.uvIndex!.toFixed(1)} ${uvBand(air.uvIndex!).short}`.length,
  );
  const cell = (lengthPx * 0.74) / (longest * 6);
  console.log(
    `     envelope ${lengthPx.toFixed(0)}px long; banner cell ${cell.toFixed(2)}px, characters ${(cell * 7).toFixed(0)}px tall`,
  );
  check(cell * 7 >= 10, `the banner is readable (${(cell * 7).toFixed(0)}px characters)`);

  const mid = rec();
  drawBlimp(mid.ctx, project, focal, air, weather(), 0, '#4a5a51', '#fff4de');
  check((mid.counts.fill ?? 0) > 2, 'the envelope and banner both render');

  const storm = rec();
  drawBlimp(storm.ctx, project, focal, air, weather({ category: 'thunder' }), 0, '#4a5a51', '#fff');
  check((storm.counts.fill ?? 0) === 0, 'the blimp is grounded in a thunderstorm');
}

console.log('\nair quality bands:');
for (const [aqi, expect] of [[30,'GOOD'],[75,'MODERATE'],[130,'SENSITIVE'],[180,'UNHEALTHY'],[400,'HAZARDOUS']] as const) {
  const b = aqiBand(aqi);
  console.log(`     AQI ${String(aqi).padStart(3)} -> ${b.short}`);
  check(b.short === expect, `AQI ${aqi} reads ${expect}`);
}
for (const [uv, expect] of [[1,'LOW'],[4,'MODERATE'],[7,'HIGH'],[9,'VERY HIGH'],[12,'EXTREME']] as const) {
  check(uvBand(uv).short === expect, `UV ${uv} reads ${expect}`);
}

console.log('\nteam colours:');
const sample = ['DET','SF','NYY','TOR','ATH'];
for (const t of sample) {
  const c = teamColours(t);
  console.log(`     ${t.padEnd(4)} ${c.primary} / ${c.secondary} / ${c.accent}`);
  check(hasTeamColours(t), `${t} has colours`);
  check(/^#[0-9a-f]{6}$/i.test(c.primary), `${t} primary is a valid hex`);
}
check(!hasTeamColours('ZZZ'), 'an unknown club falls back rather than throwing');
check(teamColours(null).primary.startsWith('#'), 'a null abbreviation still yields a colour');

if (failures.length) { console.error(`\n${failures.length} CHECK(S) FAILED`); process.exit(1); }
console.log('\nall environment checks passed');
