import { useEffect, useRef } from 'react';
import { Face, useSharedStore, useStore } from './shared';

/*
 * The weather street, looked at together: where everyone else's pointer is on it (a dashed line
 * with their face), and sending where yours is. Pointers are ephemeral, never stored.
 */

const SEND_MS = 80;

/** Sends where your pointer is on the street (minutes into the day, or null when it's off it). */
export function useShareHover(hover: number | null) {
  const s = useSharedStore();
  const last = useRef(0);
  const timer = useRef<number | null>(null);
  const latest = useRef(hover);
  latest.current = hover;
  useEffect(() => {
    const send = () => {
      timer.current = null;
      last.current = performance.now();
      s.me({ hover: latest.current === null ? null : Math.round(latest.current) });
    };
    if (hover === null || performance.now() - last.current > SEND_MS) send();
    else if (!timer.current) timer.current = window.setTimeout(send, SEND_MS);
  }, [hover, s]);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
      s.me({ hover: null });
    },
    [s],
  );
}

/** Everyone else's pointer on the street. `left` places a minute of the day. */
export function PeerPointers({ left }: { left: (min: number) => string }) {
  const s = useStore();
  const here = s.livePeers().filter((p) => p.tab === 'weather' && typeof p.hover === 'number');
  return (
    <>
      {here.map((p) => (
        <div key={p.id} className="cf-peer-hover" style={{ left: left(p.hover!), borderColor: s.ctx?.user(p.id)?.color || '#fff' }} aria-hidden>
          <Face id={p.id} size={20} />
        </div>
      ))}
    </>
  );
}
