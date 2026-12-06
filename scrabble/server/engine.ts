/**
 * Campfire's entry into the Friends Scrabble engine (vendored from ../baseball).
 * Bundled by ../build.mjs into server/src/scrabble/engine.js.
 */
import { config } from './config.js';
export { ScrabbleService, isError } from './scrabble.js';
export { ScrabbleArchive } from './scrabble-archive.js';

export function configure(opts: { dataDir: string; wordListDir: string }): void {
  config.dataDir = opts.dataDir;
  config.scrabble.wordListDir = opts.wordListDir;
}
