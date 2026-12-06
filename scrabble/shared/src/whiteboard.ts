/**
 * The whiteboard under the chat: what can be on it, and what a browser may ask for.
 *
 * The board is a list of things (strokes, and bits of writing) in its own coordinates, so
 * it draws the same at any size: narrow under the chat, or opened over the whole page.
 * Each thing has an id, so two people drawing at once only ever add to each other, and
 * rubbing out names what is to go rather than painting over it.
 *
 * Like the chat, it is a place where one person's input reaches everybody's screen, so
 * everything is checked here on the way in: numbers are whole and on the board, colours
 * and sizes are picked from a list rather than taken as given, and writing is cleaned as
 * a chat message is and only ever shown as text.
 */

import type { PanelState } from './activities.js';
import { cleanChatText, type TableId } from './scrabble.js';

/** The board's own units. Strokes are kept in these, whatever size it is shown at. */
export const WHITEBOARD_WIDTH = 1000;
export const WHITEBOARD_HEIGHT = 700;

/** The markers, by the index a stroke carries. */
export const WHITEBOARD_COLOURS: readonly { name: string; hex: string }[] = [
  { name: 'Black', hex: '#1f2328' },
  { name: 'Red', hex: '#c8322b' },
  { name: 'Blue', hex: '#1f5fbf' },
  { name: 'Green', hex: '#1c7d46' },
  { name: 'Purple', hex: '#7a3fa8' },
];
/** How wide a marker draws, and how tall writing is, small to large. */
export const WHITEBOARD_WIDTHS: readonly number[] = [4, 9, 18];
export const WHITEBOARD_TEXT_SIZES: readonly number[] = [32, 50, 78];

/** Points in one stroke. A longer line is sent as several, end to end. */
export const WHITEBOARD_MAX_POINTS = 300;
export const WHITEBOARD_MAX_TEXT = 120;
/** Things on the board, and points among all of them. Past either it says it is full. */
export const WHITEBOARD_MAX_ITEMS = 600;
export const WHITEBOARD_MAX_TOTAL_POINTS = 40_000;
/** Things in one request. */
export const WHITEBOARD_MAX_BATCH = 100;

/** The tables with a whiteboard: the family's. */
export const hasWhiteboard = (table: TableId): boolean => table === 'a';

export interface WhiteboardStroke {
  kind: 'stroke';
  colour: number;
  width: number;
  /** x, y, x, y, ... in board units. A single point is a dot. */
  points: number[];
}

export interface WhiteboardText {
  kind: 'text';
  colour: number;
  size: number;
  /** The top left corner of the writing. */
  x: number;
  y: number;
  text: string;
  /** Set out as mathematics (fractions, powers) rather than as typed. */
  math?: true;
}

export type WhiteboardDraft = WhiteboardStroke | WhiteboardText;
export type WhiteboardItem = WhiteboardDraft & {
  id: string;
  /** The piece that put it there, so that Undo takes back only your own. */
  by: string;
};

/**
 * A line somebody is drawing right now, before they lift the pen: shown to everybody
 * else as it grows, and never kept. Once the pen lifts it is an ordinary stroke.
 */
export interface WhiteboardInk {
  /** The piece drawing it, and its name, which rides along at the tip of the pen. */
  by: string;
  name: string;
  colour: number;
  width: number;
  points: number[];
}

/**
 * The answer to a page waiting on the board: whatever changed. The drawing comes only
 * when it has changed since the revision the page has, so a line growing does not send
 * the whole board again with every movement of the pen.
 */
export interface WhiteboardLive {
  /** Goes up with every change, ink included. The page sends it back to wait for the next. */
  tick: number;
  rev: number;
  inks: WhiteboardInk[];
  items?: WhiteboardItem[];
  /** The shared panel, when it has changed since the page was last told (activities.ts). */
  panel?: PanelState;
}

export interface WhiteboardView {
  /** Goes up with every change, and never back, so a late reply can be told from a new one. */
  rev: number;
  items: WhiteboardItem[];
}

/** An index into a list of `length`, or null for anything else. */
const choice = (raw: unknown, length: number): number | null =>
  typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < length ? raw : null;

/** A whole number held to the board's edges, or null for anything that is not a number. */
const along = (raw: unknown, limit: number): number | null =>
  typeof raw === 'number' && Number.isFinite(raw) ? Math.min(limit, Math.max(0, Math.round(raw))) : null;

/**
 * One thing to go on the board, built afresh from what was asked for, or null. Built
 * rather than checked in place, so nothing a browser adds beside the known fields is kept.
 */
export function cleanWhiteboardDraft(raw: unknown): WhiteboardDraft | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const colour = choice(r.colour, WHITEBOARD_COLOURS.length);
  if (colour === null) return null;

  if (r.kind === 'stroke') {
    const width = choice(r.width, WHITEBOARD_WIDTHS.length);
    if (width === null || !Array.isArray(r.points)) return null;
    const given = r.points as unknown[];
    if (given.length < 2 || given.length % 2 !== 0 || given.length > WHITEBOARD_MAX_POINTS * 2) return null;
    const points: number[] = [];
    for (let i = 0; i < given.length; i += 1) {
      const n = along(given[i], i % 2 === 0 ? WHITEBOARD_WIDTH : WHITEBOARD_HEIGHT);
      if (n === null) return null;
      points.push(n);
    }
    return { kind: 'stroke', colour, width, points };
  }

  if (r.kind === 'text') {
    const size = choice(r.size, WHITEBOARD_TEXT_SIZES.length);
    const x = along(r.x, WHITEBOARD_WIDTH);
    const y = along(r.y, WHITEBOARD_HEIGHT);
    const text = [...cleanChatText(r.text)].slice(0, WHITEBOARD_MAX_TEXT).join('').trim();
    if (size === null || x === null || y === null || !text) return null;
    return { kind: 'text', colour, size, x, y, text, ...(r.math === true ? { math: true as const } : {}) };
  }
  return null;
}

/**
 * Whether a rubber at (x, y) would touch this stroke. Any part of the line counts, and not
 * only the points it was drawn through: a straight line has just two. Writing has no
 * measured size here, so the page asks the browser what is under the rubber instead.
 */
export function strokeTouches(stroke: WhiteboardStroke, x: number, y: number, reach: number): boolean {
  const { points } = stroke;
  const near = reach + WHITEBOARD_WIDTHS[stroke.width]! / 2;
  if (points.length === 2) return Math.hypot(points[0]! - x, points[1]! - y) <= near;
  for (let i = 0; i + 3 < points.length; i += 2) {
    const ax = points[i]!;
    const ay = points[i + 1]!;
    const dx = points[i + 2]! - ax;
    const dy = points[i + 3]! - ay;
    const len = dx * dx + dy * dy;
    const t = len === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / len));
    if (Math.hypot(ax + t * dx - x, ay + t * dy - y) <= near) return true;
  }
  return false;
}
