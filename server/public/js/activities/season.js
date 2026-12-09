import { mountToronto } from './toronto.js';

/**
 * An "In Season" activity from before the three Toronto views were one activity: the Toronto
 * activity, opening on its season wheel tab. See toronto.js.
 */
export function mount(container, ctx) {
  return mountToronto(container, 'season', ctx);
}
