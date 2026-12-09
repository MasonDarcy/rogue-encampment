import { mountToronto } from './toronto.js';

/**
 * In Season: the season wheel. What's in season in Ontario month by month, what's imported and
 * from where, and this week's flyer prices at the stores. From the season page, built by
 * tools/toronto into ./toronto/. Each person turns their own wheel.
 */
export function mount(container) {
  return mountToronto(container, 'season');
}
