import { mountToronto } from './toronto.js';

/**
 * Toronto (type "ttc", its first name): the TTC as a model railway, the season wheel and the
 * weather street behind tabs, opening on the TTC. See toronto.js. Looked at together: the tab and
 * where each view is looking are shared, unless you switch to free look.
 */
export function mount(container, ctx) {
  return mountToronto(container, 'ttc', ctx);
}
