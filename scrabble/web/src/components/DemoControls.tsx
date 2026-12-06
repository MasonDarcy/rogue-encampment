/**
 * The demo table's controls (server/src/demo.ts): a fresh game, how often the bots take
 * their turns, and how fast the war behind the board plays out.
 *
 * The turn pace is the server's — it is the bots who wait — so every page watching the
 * demo sees the same game at the same pace. The war's speed is this page's alone: the
 * simulation runs in each browser, so playing it at four times on one screen takes
 * nothing from anybody else's, and it is remembered here between visits.
 */

import { useEffect, useState } from 'react';

const PACE_LABEL: Record<number, string> = { 10_000: '10s', 30_000: '30s', 60_000: '1 min', 120_000: '2 min' };
export const WAR_SPEEDS = [0.5, 1, 2, 4] as const;

/** The war speed this browser last chose, or 1. */
export function storedWarSpeed(): number {
  try {
    const saved = Number(localStorage.getItem('demo-war-speed'));
    return (WAR_SPEEDS as readonly number[]).includes(saved) ? saved : 1;
  } catch {
    return 1;
  }
}

export function DemoControls({ speed, onSpeed }: { speed: number; onSpeed: (speed: number) => void }) {
  const [pace, setPace] = useState<number | null>(null);
  const [paces, setPaces] = useState<number[]>([]);
  const [dealing, setDealing] = useState(false);

  useEffect(() => {
    void fetch('/api/scrabble/demo')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { pace: number; paces: number[] } | null) => {
        if (!d) return;
        setPace(d.pace);
        setPaces(d.paces);
      })
      .catch(() => undefined);
  }, []);

  const send = async (body: { pace?: number; newGame?: boolean }): Promise<void> => {
    const r = await fetch('/api/scrabble/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null);
    const d = r?.ok ? ((await r.json()) as { pace: number }) : null;
    if (d) setPace(d.pace);
  };

  return (
    <div className="demo-controls" role="group" aria-label="Demo controls">
      <button
        type="button"
        className="ghost-btn"
        disabled={dealing}
        onClick={() => {
          setDealing(true);
          void send({ newGame: true }).finally(() => setDealing(false));
        }}
      >
        New game
      </button>

      <span className="demo-setting">
        <span className="demo-label">Turn every</span>
        {paces.map((p) => (
          <button
            key={p}
            type="button"
            className={p === pace ? 'demo-chip is-on' : 'demo-chip'}
            aria-pressed={p === pace}
            onClick={() => void send({ pace: p })}
          >
            {PACE_LABEL[p] ?? `${p / 1000}s`}
          </button>
        ))}
      </span>

      <span className="demo-setting">
        <span className="demo-label">War speed</span>
        {WAR_SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            className={s === speed ? 'demo-chip is-on' : 'demo-chip'}
            aria-pressed={s === speed}
            onClick={() => {
              onSpeed(s);
              try {
                localStorage.setItem('demo-war-speed', String(s));
              } catch {
                // Not remembered, then: it still applies now.
              }
            }}
          >
            {s === 0.5 ? '½×' : `${s}×`}
          </button>
        ))}
      </span>
    </div>
  );
}
