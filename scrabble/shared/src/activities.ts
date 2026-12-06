/**
 * The activities in the panel under the chat, and the shelf their saves are kept on.
 *
 * A save is a handful of settings: numbers, switches and short plain strings, flat, with a
 * small picture to know it by. What they mean is each activity's own business, on the
 * page, where anything that makes no sense falls back to the ordinary start. All the
 * server has to know is that it is small and plain. The whiteboard is the exception: it
 * belongs to everybody, so the server takes the copy and puts it back itself.
 */

import { cleanChatText } from './scrabble.js';

export const ACTIVITY_IDS = ['board', 'life', 'graph', 'fractal', 'chaos', 'primes', 'galton', 'circles'] as const;
export type ActivityId = (typeof ACTIVITY_IDS)[number];
export const isActivityId = (v: unknown): v is ActivityId => ACTIVITY_IDS.some((id) => id === v);

export type SavedState = Record<string, number | string | boolean>;

/** Saves the shelf holds. Then something has to come off before anything goes on. */
export const SHELF_KEEP = 60;
export const SAVE_NAME_LENGTH = 40;
const STATE_KEYS = 24;
const STATE_STRING = 4000;
const PICTURE_LENGTH = 24_000;

export interface ActivitySave {
  id: string;
  activity: ActivityId;
  name: string;
  /** The piece that saved it, and by what name. */
  by: string;
  byName: string;
  at: string;
  /** A small picture, as a data URL. Only ever shown as an image. */
  picture?: string;
  /** Absent for the whiteboard, whose copy stays with the server. */
  state?: SavedState;
  /** The whiteboard as it was before the last wipe, kept without being asked for. */
  auto?: true;
}

/**
 * The panel as the table shares it: which activity is showing and how it is set, as the
 * last person to touch it left it. Everybody's panel follows it.
 */
export interface PanelState {
  /** Goes up with every change, across restarts too (it starts from the clock). */
  seq: number;
  activity: ActivityId;
  state: SavedState;
  /** Who changed it, by piece and name, for the note that says so. */
  by: string;
  name: string;
  /** The page it came from, so that page does not follow itself. */
  from: string;
}

export const cleanSaveName = (raw: unknown): string => [...cleanChatText(raw)].slice(0, SAVE_NAME_LENGTH).join('').trim();

/** A raster picture small enough to keep, or nothing. Never SVG, which can hold more than a picture. */
export function cleanPicture(raw: unknown): string | undefined {
  return typeof raw === 'string' && raw.length <= PICTURE_LENGTH && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(raw)
    ? raw
    : undefined;
}

/** The settings, built afresh, or null if there is anything in them that is not plain. */
export function cleanSavedState(raw: unknown): SavedState | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const entries = Object.entries(raw);
  if (entries.length > STATE_KEYS) return null;
  const out: SavedState = {};
  for (const [key, value] of entries) {
    if (!/^[a-z][a-zA-Z0-9]{0,15}$/.test(key) || key === 'constructor') return null;
    if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) out[key] = value;
    // Printable ASCII, and the few letters a formula has that are not.
    else if (typeof value === 'string' && value.length <= STATE_STRING && /^[\x20-\x7eθπ−·×÷]*$/.test(value)) out[key] = value;
    else return null;
  }
  return out;
}

// What a page reads back out of a save. Each gives the ordinary value for anything amiss.
export const savedNumber = (s: SavedState, key: string, ordinary: number, min: number, max: number): number => {
  const v = s[key];
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : ordinary;
};
export const savedFlag = (s: SavedState, key: string, ordinary: boolean): boolean => {
  const v = s[key];
  return typeof v === 'boolean' ? v : ordinary;
};
export const savedText = (s: SavedState, key: string, ordinary: string): string => {
  const v = s[key];
  return typeof v === 'string' ? v : ordinary;
};
export const savedChoice = <T extends string>(s: SavedState, key: string, choices: readonly T[], ordinary: T): T =>
  choices.find((c) => c === s[key]) ?? ordinary;
