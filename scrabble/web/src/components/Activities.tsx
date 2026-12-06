/**
 * The panel under the chat: a whiteboard, and things to play with beside it.
 *
 * It owns everything the activities share, so that each is only its own mathematics:
 *
 *  - which is showing, and the big buttons that change it;
 *  - small under the chat, or opened over the page. The panel lives in one element that is
 *    moved between the two places, rather than drawn again in the other, so a game in
 *    progress carries straight on as it opens;
 *  - keeping. Each activity's state is put by every few seconds in this browser and picked
 *    up next time. Save puts it on the family's shelf, with a picture, for anybody.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';

import {
  ACTIVITY_IDS,
  SAVE_NAME_LENGTH,
  cleanSavedState,
  isActivityId,
  type ActivityId,
  type ActivitySave,
  type PanelState,
  type SavedState,
  type TableId,
  type WhiteboardLive,
} from '@baseball/shared';

import { CharacterSprite } from './CharacterSprite.js';
import { Whiteboard, type BoardFeed } from './Whiteboard.js';
import { ChaosActivity } from './activities/ChaosActivity.js';
import { CirclesActivity } from './activities/CirclesActivity.js';
import { FractalActivity } from './activities/FractalActivity.js';
import { GaltonActivity } from './activities/GaltonActivity.js';
import { GraphActivity } from './activities/GraphActivity.js';
import { LifeActivity } from './activities/LifeActivity.js';
import { PrimesActivity } from './activities/PrimesActivity.js';
import type { ActivityProps, Snapshot } from './activities/kit.js';

const KINDS: Record<ActivityId, { face: string; name: string; short?: string; View?: ComponentType<ActivityProps> }> = {
  board: { face: '✎', name: 'Whiteboard', short: 'Board' },
  life: { face: '▦', name: 'Life', View: LifeActivity },
  graph: { face: '∿', name: 'Graph', View: GraphActivity },
  fractal: { face: '❋', name: 'Fractal', View: FractalActivity },
  chaos: { face: '∞', name: 'Chaos', View: ChaosActivity },
  primes: { face: '#', name: 'Primes', View: PrimesActivity },
  galton: { face: '▲', name: 'Galton', View: GaltonActivity },
  circles: { face: '◎', name: 'Circles', View: CirclesActivity },
};
const STASH_MS = 4_000;
/** How often a change being made (a slider dragged, cells drawn) is shared, at most. */
const SHARE_MS = 150;
/** Somebody else's change waits this long after you last touched the panel, so it is not taken from under you. */
const HANDS_OFF_MS = 1_500;
/** This page, so the changes it shares are not followed back into it. */
const PAGE = Math.random().toString(36).slice(2, 12);

// What is put by in this browser. It may be refused, or emptied, and nothing depends on it.
const stashed = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const stash = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Full or blocked: it just starts afresh next time.
  }
};
const lastState = (id: ActivityId): SavedState => {
  try {
    return cleanSavedState(JSON.parse(stashed(`activity-state-${id}`) ?? '{}')) ?? {};
  } catch {
    return {};
  }
};

export function Activities({
  table,
  token,
  rev,
  yourPiece,
  onError,
}: {
  table: TableId;
  token: string | null;
  /** The whiteboard's revision as the table last reported it. */
  rev: number;
  /** Absent when only watching: anybody may play, and only a seat may draw or save. */
  yourPiece?: string;
  onError: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => {
    const last = stashed('activity');
    const id: ActivityId = isActivityId(last) ? last : 'board';
    return { id, n: 0, initial: lastState(id) };
  });
  /** The shelf, while it is showing. */
  const [shelf, setShelf] = useState<ActivitySave[] | null>(null);
  const [everything, setEverything] = useState(false);
  const [naming, setNaming] = useState<{ id: string; name: string } | null>(null);
  const [note, setNote] = useState<{ text: string; id?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  /** The whiteboard as it was last looked at, so that something new on it can be pointed out. */
  const [seen, setSeen] = useState(rev);

  /** What the socket last said of the whiteboard, for it to draw. */
  const [feed, setFeed] = useState<BoardFeed | null>(null);
  /** The last shared change followed, and when this page's own hands were last on the panel. */
  const followed = useRef(0);
  const touched = useRef(0);
  /** A shared change that arrived while hands were on the panel, to be followed once they are off. */
  const held = useRef<PanelState | null>(null);
  /** A finger or the mouse is down on the panel right now. */
  const pressing = useRef(false);
  const sharing = useRef({ timer: 0, last: 0 });

  const keep = useRef<(() => Snapshot) | null>(null);
  /** The whiteboard's own picture of itself, which is drawn and not a canvas. */
  const boardPicture = useRef<(() => string | undefined) | null>(null);
  const slot = useRef<HTMLDivElement | null>(null);
  const tokenRef = useRef(token);
  tokenRef.current = token;

  const [host] = useState(() => {
    const el = document.createElement('div');
    el.className = 'wb-host';
    return el;
  });
  useLayoutEffect(() => {
    const place = slot.current!;
    if (!open) {
      place.style.minHeight = '';
      place.append(host);
      return undefined;
    }
    // The gap is kept while it is away, so the page does not jump under it.
    place.style.minHeight = `${place.offsetHeight}px`;
    const over = document.createElement('div');
    over.className = 'wb-over';
    over.append(host);
    document.body.append(over);
    return () => over.remove();
  }, [open, host]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      // Escape while writing puts the writing away, and only that.
      if (e.key === 'Escape' && !(e.target as HTMLElement | null)?.closest?.('input, textarea')) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (now.id === 'board' && !shelf) setSeen(rev);
  }, [rev, now.id, shelf]);

  useEffect(() => {
    if (!note) return undefined;
    const timer = window.setTimeout(() => setNote(null), 6000);
    return () => window.clearTimeout(timer);
  }, [note]);

  const id = now.id;
  const putBy = useCallback((): void => {
    const snap = keep.current?.();
    if (snap && id !== 'board') stash(`activity-state-${id}`, JSON.stringify(snap.state));
  }, [id]);
  useEffect(() => {
    const timer = window.setInterval(putBy, STASH_MS);
    window.addEventListener('pagehide', putBy);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', putBy);
    };
  }, [putBy]);

  /** Tell the table what this panel is showing now, so everybody's follows. Only from a seat. */
  const share = useCallback(
    (activity: ActivityId, state: SavedState): void => {
      if (!yourPiece || !tokenRef.current) return;
      void fetch('/api/scrabble/panel', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: tokenRef.current, table, activity, state, from: PAGE }),
      }).catch(() => undefined);
    },
    [table, yourPiece],
  );

  const show = (next: ActivityId, initial = lastState(next), shared = true): void => {
    putBy();
    stash('activity', next);
    setShelf(null);
    setNote(null);
    setNow((had) => ({ id: next, n: had.n + 1, initial }));
    if (shared) {
      touched.current = Date.now();
      share(next, initial);
    }
  };

  /*
   * Hands on the panel: a setting changed, a button pressed, cells drawn. Once the change
   * has landed, the activity's settings are shared; while it goes on (a slider dragged)
   * no more than one every SHARE_MS. The whiteboard shares only which activity is
   * showing: its drawing has its own way to everybody (Whiteboard.tsx).
   */
  const handsOn = (): void => {
    touched.current = Date.now();
    if (id === 'board' || !yourPiece) return;
    const s = sharing.current;
    if (s.timer) return;
    s.timer = window.setTimeout(() => {
      s.timer = 0;
      s.last = Date.now();
      const snap = keep.current?.();
      if (snap) share(id, snap.state);
    }, Math.max(60, SHARE_MS - (Date.now() - s.last)));
  };

  /**
   * Whether this page's own hands are on the panel: pressing on it, just let go, or typing
   * in one of its boxes (a formula half written). Not merely focused on a slider, which
   * keeps the focus after being touched and would otherwise hold everything back forever.
   */
  const handsBusy = useCallback((): boolean => {
    if (pressing.current || Date.now() - touched.current < HANDS_OFF_MS) return true;
    const active = document.activeElement;
    return active instanceof HTMLElement && host.contains(active) && active.matches('input:not([type]), input[type="text"], textarea');
  }, [host]);

  // Letting go anywhere counts, since a drag can end outside the panel.
  useEffect(() => {
    const up = (): void => {
      if (!pressing.current) return;
      pressing.current = false;
      touched.current = Date.now();
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  /** Follow somebody else's change, unless this page's own hands are on the panel. */
  const follow = useCallback((panel: PanelState): void => {
    if (panel.seq <= followed.current) return;
    if (handsBusy()) {
      held.current = panel;
      return;
    }
    followed.current = panel.seq;
    held.current = null;
    if (panel.from === PAGE) return;
    putBy();
    stash('activity', panel.activity);
    setShelf(null);
    setNow((had) => ({ id: panel.activity, n: had.n + 1, initial: panel.state }));
    setNote({ text: `${panel.name} ${panel.activity === id ? 'changed' : 'switched to'} ${KINDS[panel.activity].name}` });
  }, [id, putBy, handsBusy]);
  const followRef = useRef(follow);
  followRef.current = follow;

  // A change held back while hands were on the panel is followed once they come off.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (held.current) followRef.current(held.current);
    }, 500);
    return () => window.clearInterval(timer);
  }, []);

  /*
   * One socket for the whole panel: the whiteboard's drawing and the lines being drawn,
   * and the shared panel itself (routes.ts says why a socket). It comes back by itself
   * if it drops; the table's own poll still carries the whiteboard's revision behind it.
   */
  useEffect(() => {
    let socket: WebSocket | null = null;
    let retry = 0;
    let closed = false;
    const connect = (): void => {
      if (closed) return;
      socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/whiteboard?table=${table}`);
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(String(event.data)) as WhiteboardLive;
          setFeed({ inks: data.inks, ...(data.items ? { board: { rev: data.rev, items: data.items } } : {}) });
          if (data.panel && isActivityId(data.panel.activity)) followRef.current({ ...data.panel, state: cleanSavedState(data.panel.state) ?? {} });
        } catch {
          // Not something this page understands: ignored.
        }
      };
      socket.onclose = () => {
        setFeed((had) => (had ? { inks: [] } : had));
        if (!closed) retry = window.setTimeout(connect, 3000);
      };
    };
    connect();
    return () => {
      closed = true;
      window.clearTimeout(retry);
      socket?.close();
    };
  }, [table]);

  const ask = useCallback(
    async (body: Record<string, unknown>): Promise<{ saves: ActivitySave[]; saved?: string } | null> => {
      try {
        const res = await fetch('/api/scrabble/shelf', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ token: tokenRef.current, table, ...body }),
        });
        const data = (await res.json()) as { saves: ActivitySave[]; saved?: string; error?: string };
        if (res.ok) return data;
        onError(data.error ?? 'That did not work.');
      } catch {
        onError('Could not reach the server.');
      }
      return null;
    },
    [table, onError],
  );

  const picture = (): string | undefined => {
    if (id === 'board') return boardPicture.current?.();
    const from = host.querySelector<HTMLCanvasElement>('.act-stage canvas');
    if (!from || from.width === 0) return undefined;
    const small = document.createElement('canvas');
    small.width = 240;
    small.height = 168;
    const ctx = small.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(from, 0, 0, 240, 168);
    return small.toDataURL('image/jpeg', 0.72);
  };

  const save = async (): Promise<void> => {
    if (busy) return;
    const snap = id === 'board' ? { name: 'Whiteboard', state: undefined } : keep.current?.();
    if (!snap) return;
    const name = snap.name.slice(0, SAVE_NAME_LENGTH);
    setBusy(true);
    putBy();
    const done = await ask({ op: 'save', activity: id, name, state: snap.state, picture: picture() });
    setBusy(false);
    if (done) {
      setNote({ text: `Saved “${name}”`, id: done.saved });
      if (shelf) setShelf(done.saves);
    }
  };
  // A wipe is for everybody, so what was there goes on the shelf first. True once it has.
  const beforeWipe = async (): Promise<boolean> =>
    Boolean(await ask({ op: 'save', activity: 'board', auto: true, name: 'Before the last wipe', picture: boardPicture.current?.() }));

  const openShelf = async (rename?: string): Promise<void> => {
    try {
      const res = await fetch(`/api/scrabble/shelf?table=${table}`);
      const data = (await res.json()) as { saves: ActivitySave[] };
      if (!res.ok) return;
      setShelf(data.saves);
      setEverything(false);
      setOpen(true);
      const named = data.saves.find((s) => s.id === rename);
      setNaming(named ? { id: named.id, name: named.name } : null);
    } catch {
      onError('Could not reach the server.');
    }
  };

  const load = async (item: ActivitySave): Promise<void> => {
    if (item.activity !== 'board') {
      show(item.activity, item.state ?? {});
      return;
    }
    if (!yourPiece) return;
    if (!window.confirm(`Put “${item.name}” on the whiteboard, for everybody, in place of what is there?`)) return;
    if (await ask({ op: 'restore', id: item.id })) show('board');
  };

  const rename = async (): Promise<void> => {
    if (!naming) return;
    const done = naming.name.trim() ? await ask({ op: 'rename', ...naming }) : null;
    setNaming(null);
    if (done) setShelf(done.saves);
  };
  const remove = async (item: ActivitySave): Promise<void> => {
    if (!window.confirm(`Take “${item.name}” off the shelf, for everybody?`)) return;
    const done = await ask({ op: 'remove', id: item.id });
    if (done) setShelf(done.saves);
  };

  const { name, View } = KINDS[id];
  const fresh = rev !== seen && id !== 'board';
  const listed = shelf?.filter((s) => everything || s.activity === id) ?? [];

  const panel = (
    <section className={open ? 'whiteboard is-open' : 'whiteboard'} aria-label="Activities">
      <div className="wb-head">
        <h4>{shelf ? 'Saved' : name}</h4>
        <span className="wb-group act-actions">
          {note && (
            <span className="act-note" role="status">
              {note.text}
              {note.id && (
                <button type="button" onClick={() => void openShelf(note.id)}>
                  Rename
                </button>
              )}
            </span>
          )}
          {yourPiece && !shelf && (
            <button type="button" className="act-wide" disabled={busy} onClick={() => void save()} title="Put this on the family’s shelf">
              ★ Save
            </button>
          )}
          <button
            type="button"
            className="act-wide"
            aria-pressed={shelf !== null}
            onClick={() => (shelf ? setShelf(null) : void openShelf())}
            title="What has been saved"
          >
            {shelf ? 'Back' : '☰ Shelf'}
          </button>
          <button type="button" onClick={() => setOpen(!open)} title={open ? 'Make it small again' : 'Make it bigger'}>
            {open ? 'Close' : 'Bigger'}
          </button>
        </span>
      </div>

      <div className="act-picker" role="group" aria-label="Activity">
        {ACTIVITY_IDS.map((k) => (
          <button key={k} type="button" aria-pressed={id === k} aria-label={KINDS[k].name} title={KINDS[k].name} onClick={() => show(k)}>
            <span aria-hidden="true">{KINDS[k].face}</span>
            <b className="act-label">{KINDS[k].short ?? KINDS[k].name}</b>
            {k === 'board' && fresh && <i className="act-fresh" title="Something new is on it" />}
          </button>
        ))}
      </div>

      {shelf && (
        <div className="act-shelf">
          <span className="wb-group" role="group" aria-label="Which to show">
            <button type="button" aria-pressed={!everything} onClick={() => setEverything(false)}>
              {name} only
            </button>
            <button type="button" aria-pressed={everything} onClick={() => setEverything(true)}>
              Everything ({shelf.length})
            </button>
          </span>
          {listed.length === 0 && (
            <p className="chat-empty">
              {shelf.length === 0 ? 'Nothing saved yet. ★ Save puts whatever is showing here, for everybody.' : `Nothing of ${name} yet.`}
            </p>
          )}
          <ul>
            {listed.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="act-card"
                  disabled={item.activity === 'board' && !yourPiece}
                  onClick={() => void load(item)}
                  title={item.activity === 'board' ? 'Put it back on the whiteboard' : 'Open it'}
                >
                  {item.picture ? <img src={item.picture} alt="" /> : <span className="act-blank">{KINDS[item.activity].face}</span>}
                  <span className="act-kind">
                    {KINDS[item.activity].face} {KINDS[item.activity].name}
                  </span>
                </button>
                {naming?.id === item.id ? (
                  <input
                    value={naming.name}
                    maxLength={SAVE_NAME_LENGTH}
                    aria-label="Its name"
                    autoFocus
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setNaming({ id: item.id, name: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void rename();
                      if (e.key === 'Escape') setNaming(null);
                    }}
                    onBlur={() => void rename()}
                  />
                ) : (
                  <span className="act-name">{item.name}</span>
                )}
                <span className="act-by">
                  <CharacterSprite character={item.by} size={14} className="log-sprite" />
                  {item.byName}, {new Date(item.at).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}
                  {yourPiece && (
                    <span className="chat-tools">
                      <button type="button" aria-label={`Rename ${item.name}`} title="Rename" onClick={() => setNaming({ id: item.id, name: item.name })}>
                        ✎
                      </button>
                      <button type="button" aria-label={`Take ${item.name} off the shelf`} title="Take it off" onClick={() => void remove(item)}>
                        ×
                      </button>
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Under the shelf it is put out of sight rather than away, so Back is exactly back. */}
      <div
        className="act-body"
        hidden={shelf !== null}
        onClickCapture={handsOn}
        onInputCapture={handsOn}
        onPointerUpCapture={handsOn}
        onPointerDownCapture={() => {
          pressing.current = true;
          touched.current = Date.now();
        }}
        onPointerMoveCapture={(e) => {
          if (e.buttons) handsOn();
        }}
      >
        {View ? (
          <View key={`${id}${now.n}`} initial={now.initial} open={open} onOpen={() => setOpen(true)} keep={keep} />
        ) : (
          <Whiteboard
            table={table}
            token={token}
            rev={rev}
            yourPiece={yourPiece}
            onError={onError}
            open={open}
            onOpen={() => setOpen(true)}
            onWipe={beforeWipe}
            picture={boardPicture}
            feed={feed}
          />
        )}
      </div>
    </section>
  );

  return (
    <div className="wb-inline" ref={slot}>
      {createPortal(panel, host)}
    </div>
  );
}
