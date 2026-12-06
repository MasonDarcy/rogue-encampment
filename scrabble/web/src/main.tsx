import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.js';
import { asTableId, type TableId } from '@baseball/shared';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { PlantGallery } from './components/PlantGallery.js';
import { ScrabbleRecords } from './components/ScrabbleRecords.js';
import { LogsPage } from './components/LogsPage.js';
import { TileGallery } from './components/TileGallery.js';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('missing #root');

/*
 * One path that is not the app: /tiles, a sweep sheet of every charm and finish.
 *
 * Chosen here rather than inside App on purpose. A page swap decided among App's own
 * hooks would mean a component that runs a different number of them depending on the
 * URL, which is the one thing React will not have — and this is a debugging page, so
 * it should not be able to break the game by existing.
 */
const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();

/*
 * Which table, decided by the address rather than by a control in the app.
 *
 * `/friends` is the friends' table and everything else is the family's. There used
 * to be a switcher in the panel showing both, which meant the family could land on
 * a board that was not theirs and not understand why their game had vanished. An
 * address each cannot be pressed by accident: the link in your bookmarks is the
 * table you play at, and the other one does not exist as far as the page is
 * concerned — no switch, nothing remembered, no wrong board to get stuck on.
 */
const friends = path === '/friends' || path.startsWith('/friends/');
// And /demo: bots playing on the Warcraft field, to watch the war (server/src/demo.ts).
const demo = path === '/demo';
const table: TableId = asTableId(demo ? 'c' : friends ? 'b' : 'a');

// And the records, which are kept per table: /stats and /friends/stats.
const records = path === '/stats' || path === '/friends/stats';

const page =
  path === '/tiles' ? (
    <TileGallery />
  ) : path === '/plants' ? (
    <PlantGallery />
  ) : records ? (
    <ScrabbleRecords table={table} />
  ) : path === '/logs' ? (
    <LogsPage />
  ) : (
    <App table={table} />
  );

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>{page}</ErrorBoundary>
  </StrictMode>,
);
