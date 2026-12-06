/**
 * The whiteboard under the chat: draw, write, set out a bit of mathematics, rub it out.
 *
 * Nothing is drawn until a marker is picked up. The board sits in a page people scroll
 * with a finger, and one that drew whenever it was touched would be covered in the tracks
 * of everybody scrolling past it. With no marker held, it is only something to look at.
 *
 * What this player draws shows at once and is sent behind it, in one queue, so a quick
 * hand sends a few batches rather than a request a stroke. Everybody else's arrives with
 * the table's poll, which carries only the board's revision; the board itself is fetched
 * when that changes.
 *
 * Writing reaches everybody's screen, so it is held to the chat's rule: it is only ever
 * rendered as text, mathematics included (activities/kit.tsx), where each piece is a text
 * child of its element.
 */

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';

import {
  WHITEBOARD_COLOURS,
  WHITEBOARD_HEIGHT,
  WHITEBOARD_MAX_BATCH,
  WHITEBOARD_MAX_POINTS,
  WHITEBOARD_MAX_TEXT,
  WHITEBOARD_TEXT_SIZES,
  WHITEBOARD_WIDTH,
  WHITEBOARD_WIDTHS,
  strokeTouches,
  type TableId,
  type WhiteboardDraft,
  type WhiteboardInk,
  type WhiteboardItem,
  type WhiteboardStroke,
  type WhiteboardText,
  type WhiteboardView,
} from '@baseball/shared';

import { MathText } from './activities/kit.js';

type Tool = 'pen' | 'line' | 'text' | 'math' | 'rubber';

const TOOLS: readonly { id: Tool; face: string; name: string }[] = [
  { id: 'pen', face: '✎', name: 'Draw' },
  { id: 'line', face: '╱', name: 'Straight line' },
  { id: 'text', face: 'T', name: 'Write' },
  { id: 'math', face: '√x', name: 'Write mathematics' },
  { id: 'rubber', face: '⌫', name: 'Rub out' },
];
const SIZE_NAMES = ['Small', 'Medium', 'Large'];
/** How far from the rubber's middle it rubs, in board units. A fingertip, about. */
const RUBBER = 16;
/** A drawn point closer than this to the last says nothing new. */
const STEP = 3;

/** A stroke as an SVG path. One point is a line to itself, which a round cap makes a dot. */
function pathOf(points: readonly number[]): string {
  const ends = points.length === 2 ? [...points, ...points] : points;
  let d = '';
  for (let i = 0; i + 1 < ends.length; i += 2) d += `${i === 0 ? 'M' : 'L'}${ends[i]} ${ends[i + 1]}`;
  return d;
}

const Stroke = ({ stroke }: { stroke: WhiteboardStroke }) => (
  <path
    d={pathOf(stroke.points)}
    fill="none"
    stroke={WHITEBOARD_COLOURS[stroke.colour]?.hex}
    strokeWidth={WHITEBOARD_WIDTHS[stroke.width]}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** Where writing sits, as shares of the board, so it keeps its place at any size. */
const placed = (text: { x: number; y: number; size: number; colour: number }): React.CSSProperties => ({
  left: `${(text.x / WHITEBOARD_WIDTH) * 100}%`,
  top: `${(text.y / WHITEBOARD_HEIGHT) * 100}%`,
  fontSize: `${(WHITEBOARD_TEXT_SIZES[text.size]! / WHITEBOARD_WIDTH) * 100}cqw`,
  color: WHITEBOARD_COLOURS[text.colour]?.hex,
});

const Words = ({ item, id }: { item: WhiteboardText; id?: string }) => (
  <div className="wb-words" style={placed(item)} data-wb={id}>
    {item.math ? <MathText text={item.text} /> : item.text}
  </div>
);

/**
 * The board small, as a picture for the shelf. Drawn plainly on a canvas, mathematics as it
 * was typed: at that size it is only something to know the board by.
 */
function pictureOf(items: readonly WhiteboardDraft[]): string | undefined {
  if (items.length === 0) return undefined;
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 168;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fdfdfb';
  ctx.fillRect(0, 0, 240, 168);
  ctx.scale(240 / WHITEBOARD_WIDTH, 168 / WHITEBOARD_HEIGHT);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'top';
  for (const item of items) {
    const colour = WHITEBOARD_COLOURS[item.colour]!.hex;
    if (item.kind === 'stroke') {
      ctx.strokeStyle = colour;
      ctx.lineWidth = WHITEBOARD_WIDTHS[item.width]!;
      ctx.stroke(new Path2D(pathOf(item.points)));
    } else {
      ctx.fillStyle = colour;
      ctx.font = `${WHITEBOARD_TEXT_SIZES[item.size]}px system-ui, sans-serif`;
      ctx.fillText(item.text, item.x, item.y);
    }
  }
  return canvas.toDataURL('image/jpeg', 0.72);
}

export interface BoardFeed {
  board?: WhiteboardView;
  inks: WhiteboardInk[];
}

export function Whiteboard({
  table,
  token,
  rev,
  yourPiece,
  onError,
  open,
  onOpen,
  onWipe,
  picture,
  feed,
}: {
  table: TableId;
  token: string | null;
  /** The board's revision as the table last reported it. */
  rev: number;
  /** Absent when only watching: anybody may look, and only a seat may draw. */
  yourPiece?: string;
  onError: (message: string) => void;
  open: boolean;
  onOpen: () => void;
  /** Put what is there by, before a wipe. False stops the wipe. */
  onWipe: () => Promise<boolean>;
  /** Left for the panel: a picture of the board as it stands. */
  picture: MutableRefObject<(() => string | undefined) | null>;
  /** What the panel's socket last said of the board: the drawing when it changed, and the lines being drawn. */
  feed: BoardFeed | null;
}) {
  const [view, setView] = useState<WhiteboardView | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [colour, setColour] = useState(0);
  const [size, setSize] = useState(0);
  /** The stroke under the pointer. */
  const [live, setLive] = useState<number[] | null>(null);
  /** Drawn here and not yet taken by the server. */
  const [waiting, setWaiting] = useState<WhiteboardDraft[]>([]);
  /** Rubbed out here and not yet taken by the server. */
  const [rubbed, setRubbed] = useState<ReadonlySet<string>>(new Set());
  const [writing, setWriting] = useState<{ x: number; y: number; math: boolean; text: string } | null>(null);
  /** Lines other people are drawing right now. */
  const [inks, setInks] = useState<WhiteboardInk[]>([]);

  const surface = useRef<HTMLDivElement | null>(null);
  const pointer = useRef<number | null>(null);
  const points = useRef<number[]>([]);
  const queue = useRef<{ add: WhiteboardDraft[]; erase: string[] }>({ add: [], erase: [] });
  const sending = useRef(false);
  const tokenRef = useRef(token);
  tokenRef.current = token;
  /**
   * This page's number for the line under the pen, and the last one finished. From the
   * clock, so they keep going up across a reload, which the server relies on to drop a
   * late update for a line already done.
   */
  const stroke = useRef(0);
  const done = useRef(0);
  /** The line being sent to everybody else: whether a send is out, whether it has moved since, and a send waiting its turn. */
  const inkOut = useRef({ busy: false, moved: false, last: 0, later: 0 });

  const canDraw = yourPiece !== undefined;
  // Giving up a seat puts the marker down.
  const held = canDraw ? tool : null;

  // Replies can arrive out of order; an older board never replaces a newer one.
  const take = useCallback((next: WhiteboardView) => {
    setView((had) => (had && had.rev > next.rev ? had : next));
  }, []);

  useEffect(() => {
    if (view && view.rev >= rev) return undefined;
    let off = false;
    void (async () => {
      try {
        const res = await fetch(`/api/scrabble/whiteboard?table=${table}`);
        if (res.ok && !off) take((await res.json()) as WhiteboardView);
      } catch {
        // Offline or the server is restarting; the next poll will bring us back here.
      }
    })();
    return () => {
      off = true;
    };
    // Asked again only when the table reports a change, not when a reply arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rev, table]);

  // Everybody else's drawing, as it happens, from the panel's socket (Activities.tsx).
  useEffect(() => {
    if (!feed) return;
    if (feed.board) take(feed.board);
    setInks(feed.inks);
  }, [feed, take]);

  /** The line under the pen, to everybody else: at most one send out, and one every 80ms. */
  const sendInk = useCallback(function sendInk(): void {
    const out = inkOut.current;
    out.moved = true;
    if (out.busy || pointer.current === null) return;
    // Too soon after the last: send once it is time, so the newest part is never left behind.
    const wait = 80 - (Date.now() - out.last);
    if (wait > 0) {
      if (!out.later) {
        out.later = window.setTimeout(() => {
          out.later = 0;
          if (out.moved) sendInk();
        }, wait);
      }
      return;
    }
    out.busy = true;
    out.moved = false;
    out.last = Date.now();
    const line = points.current;
    void fetch('/api/scrabble/whiteboard/ink', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: tokenRef.current, table, stroke: stroke.current, colour: colourRef.current, width: sizeRef.current, points: line }),
    })
      .catch(() => undefined)
      .finally(() => {
        out.busy = false;
        // It moved while that was out: send where it has got to now.
        if (out.moved && pointer.current !== null) sendInk();
      });
  }, [table]);
  const colourRef = useRef(colour);
  colourRef.current = colour;
  const sizeRef = useRef(size);
  sizeRef.current = size;

  /** Send everything waiting, a batch at a time, one request at a time. */
  const flush = useCallback(async (): Promise<void> => {
    if (sending.current) return;
    sending.current = true;
    try {
      while (queue.current.add.length > 0 || queue.current.erase.length > 0) {
        const add = queue.current.add.splice(0, WHITEBOARD_MAX_BATCH);
        const erase = queue.current.erase.splice(0);
        try {
          const res = await fetch('/api/scrabble/whiteboard', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ token: tokenRef.current, table, add, erase, done: done.current }),
          });
          const data = (await res.json()) as WhiteboardView & { error?: string };
          if (res.ok) take(data);
          else onError(data.error ?? 'That could not be drawn.');
        } catch {
          onError('Could not reach the server, so that was not drawn.');
        }
        // Taken or refused, it is no longer waiting: the board now shows how it came out.
        setWaiting((list) => list.filter((d) => !add.includes(d)));
        setRubbed((set) => new Set([...set].filter((id) => !erase.includes(id))));
      }
    } finally {
      sending.current = false;
    }
  }, [table, take, onError]);

  const put = (draft: WhiteboardDraft): void => {
    queue.current.add.push(draft);
    setWaiting((list) => [...list, draft]);
    void flush();
  };
  const rub = (ids: string[]): void => {
    if (ids.length === 0) return;
    queue.current.erase.push(...ids);
    setRubbed((set) => new Set([...set, ...ids]));
    void flush();
  };

  const items = (view?.items ?? []).filter((item) => !rubbed.has(item.id));
  const lastMine = [...items].reverse().find((item) => item.by === yourPiece);

  const clear = async (): Promise<void> => {
    if (!window.confirm('Wipe the whole whiteboard, for everybody? What is on it goes on the shelf.')) return;
    if (!(await onWipe())) return;
    try {
      const res = await fetch('/api/scrabble/whiteboard', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: tokenRef.current, table, clear: true }),
      });
      const data = (await res.json()) as WhiteboardView & { error?: string };
      if (res.ok) take(data);
      else onError(data.error ?? 'That did not work.');
    } catch {
      onError('Could not reach the server.');
    }
  };

  useEffect(() => {
    picture.current = () => pictureOf(items);
  });
  useEffect(
    () => () => {
      picture.current = null;
    },
    [picture],
  );

  // Closing puts the marker down, as the small board may have nowhere to show it is held.
  useEffect(() => {
    if (!open) setTool(null);
  }, [open]);

  /** The pointer in board units. */
  const where = (e: React.PointerEvent | React.MouseEvent): [number, number] => {
    const box = surface.current!.getBoundingClientRect();
    const at = (v: number, from: number, across: number, limit: number) =>
      Math.min(limit, Math.max(0, Math.round(((v - from) / across) * limit)));
    return [at(e.clientX, box.left, box.width, WHITEBOARD_WIDTH), at(e.clientY, box.top, box.height, WHITEBOARD_HEIGHT)];
  };

  const rubAt = (e: React.PointerEvent): void => {
    const [x, y] = where(e);
    const ids = items.filter((item) => item.kind === 'stroke' && strokeTouches(item, x, y, RUBBER)).map((item) => item.id);
    // Writing is as big as the browser made it, so the browser says whether this is on it.
    for (const under of document.elementsFromPoint(e.clientX, e.clientY)) {
      const id = under.closest<HTMLElement>('[data-wb]')?.dataset.wb;
      if (id && !ids.includes(id) && items.some((item) => item.id === id)) ids.push(id);
    }
    rub(ids);
  };

  const down = (e: React.PointerEvent): void => {
    if (!held || pointer.current !== null || e.button !== 0) return;
    if (held === 'text' || held === 'math') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = e.pointerId;
    if (held === 'rubber') {
      rubAt(e);
      return;
    }
    points.current = where(e);
    stroke.current = Math.max(Date.now(), stroke.current + 1);
    setLive(points.current);
    sendInk();
  };

  const move = (e: React.PointerEvent): void => {
    if (pointer.current !== e.pointerId) return;
    if (held === 'rubber') {
      rubAt(e);
      return;
    }
    const [x, y] = where(e);
    if (held === 'line') {
      points.current = [points.current[0]!, points.current[1]!, x, y];
    } else {
      const lx = points.current[points.current.length - 2]!;
      const ly = points.current[points.current.length - 1]!;
      if (Math.hypot(x - lx, y - ly) < STEP) return;
      points.current = [...points.current, x, y];
      // Too long for one stroke: put this much down and carry on from its end.
      if (points.current.length >= WHITEBOARD_MAX_POINTS * 2) {
        done.current = stroke.current;
        put({ kind: 'stroke', colour, width: size, points: points.current });
        points.current = [x, y];
        stroke.current = Math.max(Date.now(), stroke.current + 1);
      }
    }
    setLive(points.current);
    sendInk();
  };

  const up = (e: React.PointerEvent): void => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    if (live) {
      done.current = stroke.current;
      put({ kind: 'stroke', colour, width: size, points: points.current });
    }
    setLive(null);
  };

  const write = (): void => {
    if (!writing) return;
    const text = writing.text.trim();
    setWriting(null);
    if (text) put({ kind: 'text', colour, size, x: writing.x, y: writing.y, text, ...(writing.math ? { math: true as const } : {}) });
  };

  // Your own line is drawn from the pen, not from what the server says of it.
  const theirs = inks.filter((ink) => ink.by !== yourPiece && ink.points.length >= 2);

  const shown: { item: WhiteboardDraft; id?: string }[] = [
    ...items.map((item: WhiteboardItem) => ({ item, id: item.id })),
    ...waiting.map((item) => ({ item })),
  ];

  return (
    <>
      <div
        ref={surface}
        className={held ? `wb-surface is-${held}` : 'wb-surface'}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={(e) => {
          // With nothing in hand, a tap is somebody wanting a better look.
          if (!held && !open) onOpen();
          if (held !== 'text' && held !== 'math') return;
          if ((e.target as HTMLElement).closest('.wb-writing')) return;
          const [x, y] = where(e);
          setWriting({ x, y, math: held === 'math', text: '' });
        }}
      >
        <svg viewBox={`0 0 ${WHITEBOARD_WIDTH} ${WHITEBOARD_HEIGHT}`} aria-hidden="true">
          {shown.map(({ item, id }, i) => (item.kind === 'stroke' ? <Stroke key={id ?? `w${i}`} stroke={item} /> : null))}
          {theirs.map((ink) => (
            <Stroke key={ink.by} stroke={{ kind: 'stroke', colour: ink.colour, width: ink.width, points: ink.points }} />
          ))}
          {live && <Stroke stroke={{ kind: 'stroke', colour, width: size, points: live }} />}
        </svg>
        {/* Whose pen it is, at its tip. A name is text, like everything else on the board. */}
        {theirs.map((ink) => (
          <span
            key={ink.by}
            className="wb-pen"
            style={{
              left: `${(ink.points[ink.points.length - 2]! / WHITEBOARD_WIDTH) * 100}%`,
              top: `${(ink.points[ink.points.length - 1]! / WHITEBOARD_HEIGHT) * 100}%`,
              background: WHITEBOARD_COLOURS[ink.colour]?.hex,
            }}
          >
            {ink.name}
          </span>
        ))}
        {shown.map(({ item, id }, i) => (item.kind === 'text' ? <Words key={id ?? `w${i}`} item={item} id={id} /> : null))}
        {shown.length === 0 && !live && !writing && <p className="wb-empty">{canDraw ? 'Pick a marker and draw something.' : 'Nothing drawn yet.'}</p>}
        {writing && (
          <div
            className="wb-writing"
            style={{ top: `${Math.min(70, (writing.y / WHITEBOARD_HEIGHT) * 100)}%` }}
          >
            {writing.math && writing.text.trim() && (
              <div className="wb-preview" style={{ color: WHITEBOARD_COLOURS[colour]?.hex }}>
                <MathText text={writing.text} />
              </div>
            )}
            <input
              type="text"
              value={writing.text}
              onChange={(e) => setWriting({ ...writing, text: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') write();
                if (e.key === 'Escape') setWriting(null);
              }}
              onBlur={write}
              maxLength={WHITEBOARD_MAX_TEXT}
              placeholder={writing.math ? '36/364 ~= 9.9%' : 'Write something'}
              aria-label={writing.math ? 'Mathematics to write on the whiteboard' : 'Something to write on the whiteboard'}
              autoComplete="off"
              enterKeyHint="done"
              autoFocus
            />
          </div>
        )}
      </div>
      {canDraw ? (
        <div className="wb-tools">
          <span className="wb-group" role="group" aria-label="Tool">
            {TOOLS.map(({ id, face, name }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tool === id}
                aria-label={name}
                title={name}
                onClick={() => setTool(tool === id ? null : id)}
              >
                {face}
              </button>
            ))}
          </span>
          <span className="wb-group" role="group" aria-label="Colour">
            {WHITEBOARD_COLOURS.map(({ name, hex }, i) => (
              <button
                key={name}
                type="button"
                className="wb-colour"
                aria-pressed={colour === i}
                aria-label={name}
                title={name}
                onClick={() => setColour(i)}
              >
                <span style={{ background: hex }} />
              </button>
            ))}
          </span>
          <span className="wb-group" role="group" aria-label="Size">
            {SIZE_NAMES.map((name, i) => (
              <button key={name} type="button" aria-pressed={size === i} aria-label={name} title={name} onClick={() => setSize(i)}>
                <span className="wb-dot" style={{ width: 4 + i * 4, height: 4 + i * 4 }} />
              </button>
            ))}
          </span>
          <span className="wb-group">
            <button type="button" disabled={!lastMine} onClick={() => lastMine && rub([lastMine.id])} title="Take back the last thing you drew">
              Undo
            </button>
            <button type="button" disabled={items.length === 0} onClick={() => void clear()} title="Wipe the whole board">
              Wipe
            </button>
          </span>
        </div>
      ) : (
        <p className="chat-empty">Take a seat to draw.</p>
      )}
    </>
  );
}
