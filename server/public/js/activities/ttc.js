import { mountToronto } from './toronto.js';

/**
 * The TTC: the whole subway and LRT network as an isometric model railway, with the TTC's live
 * alerts on the lines (delays glow red, slow zones get amber signs, closed stretches turn trains
 * back). From the season page, built by tools/toronto into ./toronto/. Nothing is shared between
 * people here: everyone sees the same live feed.
 */
export function mount(container) {
  return mountToronto(container, 'ttc');
}
