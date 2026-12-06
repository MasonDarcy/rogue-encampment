/**
 * Wire protocol shared by the server and any client.
 *
 * The contract is deliberately small: subscribe to a game, receive one snapshot
 * with recent history, then receive incremental messages. A client should be
 * able to render purely from what arrives here, without calling REST.
 */

import type { Conditions } from './conditions.js';
import type { GameSnapshot, GameSummary, Pitch } from './types.js';

// --- client -> server ------------------------------------------------------

export interface SubscribeMessage {
  type: 'subscribe';
  gamePk: number;
  /** How many recent pitches to include in the opening snapshot. Default 40. */
  history?: number;
}

export interface UnsubscribeMessage {
  type: 'unsubscribe';
  gamePk: number;
}

export interface PingMessage {
  type: 'ping';
}

export type ClientMessage = SubscribeMessage | UnsubscribeMessage | PingMessage;

// --- server -> client ------------------------------------------------------

/** Sent once on subscribe, and again after a reconnect or upstream reset. */
export interface SnapshotMessage {
  type: 'snapshot';
  gamePk: number;
  snapshot: GameSnapshot;
  /** Most recent pitches, oldest first. */
  pitches: Pitch[];
}

/** Game state changed (score, count, baserunners, inning). */
export interface StateMessage {
  type: 'state';
  gamePk: number;
  snapshot: GameSnapshot;
}

/** One or more new pitches were recorded, oldest first. */
export interface PitchesMessage {
  type: 'pitches';
  gamePk: number;
  pitches: Pitch[];
}

/** The list of games for the active date changed. Sent to every client. */
export interface GamesMessage {
  type: 'games';
  games: GameSummary[];
}

/**
 * Weather and local headlines for a game's ballpark.
 *
 * Addressed to a game rather than broadcast to everyone, because two clients
 * watching different games are looking at different cities. `gamePk` is null
 * for the fallback location sent before a game has been chosen.
 */
export interface ConditionsMessage {
  type: 'conditions';
  gamePk: number | null;
  conditions: Conditions;
}

export interface PongMessage {
  type: 'pong';
}

export interface ErrorMessage {
  type: 'error';
  message: string;
  gamePk?: number;
}

export type ServerMessage =
  | SnapshotMessage
  | StateMessage
  | PitchesMessage
  | GamesMessage
  | ConditionsMessage
  | PongMessage
  | ErrorMessage;
