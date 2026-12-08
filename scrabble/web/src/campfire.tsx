/**
 * Campfire's entry into the Friends Scrabble table (vendored from ../baseball), bundled by
 * ../../build.mjs into server/public/js/activities/scrabble-app.js. One game per activity.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Scrabble } from './components/Scrabble.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { audio } from './lib/sound.js';

export function mountScrabble(el: HTMLElement, { game }: { game: number }): () => void {
  (globalThis as { __sbGame?: number }).__sbGame = game;
  const root = createRoot(el);
  root.render(
    <StrictMode>
      <ErrorBoundary>
        <div className="scrabble-slot">
          <Scrabble table="b" daylight={1} />
        </div>
      </ErrorBoundary>
    </StrictMode>,
  );
  return () => root.unmount();
}

export const sound = {
  get on(): boolean { return audio.isEnabled; },
  set: (on: boolean): Promise<void> => audio.setEnabled(on),
  /** Campfire mixer: the table's level (0..1) and a peak meter. */
  level: (v: number): void => audio.setMixLevel(v),
  peak: (): number => audio.peak(),
};
