import { readFileSync } from 'node:fs';
import { daylightPhase, solarPosition, starVisibility } from '@baseball/shared';

const data = JSON.parse(readFileSync(new URL('.sun-fixture.json', import.meta.url), 'utf8')) as {
  daily: { time: string[]; sunrise: string[]; sunset: string[] };
};
const LAT = 44.55, LON = -77.4;
const failures: string[] = [];

/** Find when elevation crosses -0.833 deg (sunrise/sunset with refraction). */
function crossing(day: string, rising: boolean): Date {
  let lo = new Date(`${day}T00:00:00Z`).getTime();
  let hi = lo + 86400000;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const e = solarPosition(LAT, LON, new Date(mid)).elevation;
    const up = e > -0.833;
    if (rising ? up : !up) hi = mid; else lo = mid;
  }
  return new Date((lo + hi) / 2);
}

console.log('solar model vs Open-Meteo (Madoc, ON):');
for (let i = 0; i < data.daily.time.length; i++) {
  const day = data.daily.time[i]!;
  // Open-Meteo's sunrise precedes solar noon; search each half-day separately.
  const noon = new Date(`${day}T17:00:00Z`).getTime();
  let lo = new Date(`${day}T06:00:00Z`).getTime(), hi = noon;
  for (let k = 0; k < 60; k++) { const m=(lo+hi)/2; if (solarPosition(LAT,LON,new Date(m)).elevation > -0.833) hi=m; else lo=m; }
  const rise = new Date((lo+hi)/2);
  lo = noon; hi = new Date(`${day}T06:00:00Z`).getTime() + 86400000;
  for (let k = 0; k < 60; k++) { const m=(lo+hi)/2; if (solarPosition(LAT,LON,new Date(m)).elevation > -0.833) lo=m; else hi=m; }
  const set = new Date((lo+hi)/2);

  const expRise = new Date(data.daily.sunrise[i]! + 'Z');
  const expSet = new Date(data.daily.sunset[i]! + 'Z');
  const dR = Math.abs(rise.getTime()-expRise.getTime())/60000;
  const dS = Math.abs(set.getTime()-expSet.getTime())/60000;
  console.log(`  ${day}  sunrise ${rise.toISOString().slice(11,16)} vs ${expRise.toISOString().slice(11,16)} (${dR.toFixed(1)}min)   sunset ${set.toISOString().slice(11,16)} vs ${expSet.toISOString().slice(11,16)} (${dS.toFixed(1)}min)`);
  if (dR > 3) failures.push(`sunrise off by ${dR.toFixed(1)}min on ${day}`);
  if (dS > 3) failures.push(`sunset off by ${dS.toFixed(1)}min on ${day}`);
}

console.log('\nphases through today (UTC):');
for (const h of [4, 8, 10, 11, 16, 22, 23, 24, 26]) {
  const d = new Date(`${data.daily.time[0]}T00:00:00Z`); d.setUTCHours(h);
  const { elevation } = solarPosition(LAT, LON, d);
  console.log(`  ${String(h % 24).padStart(2,'0')}:00Z  elevation ${elevation.toFixed(1).padStart(6)}°  ${daylightPhase(elevation).padEnd(8)} stars ${starVisibility(elevation).toFixed(2)}`);
}

if (failures.length) { console.error('\nFAIL:\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('\nsolar model agrees with Open-Meteo within 3 minutes');
