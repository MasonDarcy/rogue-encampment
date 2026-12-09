import { mountToronto } from './toronto.js';

/**
 * Toronto (type "ttc", its first name): the TTC as a model railway, the season wheel and the
 * weather street behind tabs, opening on the TTC. See toronto.js. Nothing is shared between people
 * here: each picks their own tab, and everyone sees the same live feeds.
 */
export function mount(container) {
  return mountToronto(container, 'ttc');
}
