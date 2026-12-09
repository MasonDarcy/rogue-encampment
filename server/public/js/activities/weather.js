import { mountToronto } from './toronto.js';

/**
 * Toronto Weather: today in Toronto as a street through the day, midnight to midnight, each
 * stretch with the weather and light of its hour, rain and snow falling where they're forecast,
 * and the UV and air quality underneath. From the season page, built by tools/toronto into
 * ./toronto/; nobody walks the street here.
 */
export function mount(container) {
  return mountToronto(container, 'weather');
}
