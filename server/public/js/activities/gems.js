import { mountGem } from '../gem.js';

/** Gems: the little glass instrument and its hidden resonances (gem.js). Just for you: nothing is shared. */
export function mount(container) {
  const gem = mountGem();
  container.appendChild(gem.el);
  gem.el.focus();
  return { destroy() { gem.destroy(); } };
}
