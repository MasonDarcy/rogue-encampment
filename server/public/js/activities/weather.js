import { mountToronto } from './toronto.js';

/**
 * A "Toronto Weather" activity from before the three Toronto views were one activity: the Toronto
 * activity, opening on its weather street tab. See toronto.js.
 */
export function mount(container, ctx) {
  return mountToronto(container, 'weather', ctx);
}
