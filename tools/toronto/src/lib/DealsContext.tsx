import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchDeals, type DealsByItem } from './deals';

export type DealsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; byItem: DealsByItem };

const Ctx = createContext<DealsState>({ status: 'loading' });

/** Flyers change once a week; checking every few hours is plenty. */
const REFRESH_MS = 3 * 60 * 60 * 1000;

export function DealsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DealsState>({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    const ctrl = new AbortController();
    const load = () =>
      fetchDeals(ctrl.signal)
        .then((byItem) => alive && setState({ status: 'ready', byItem }))
        // Keep showing what we had if a later refresh fails.
        .catch(() => alive && setState((s) => (s.status === 'ready' ? s : { status: 'error' })));
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      ctrl.abort();
      clearInterval(id);
    };
  }, []);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useDeals = () => useContext(Ctx);
