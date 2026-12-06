/**
 * WebSocket client for the telemetry feed.
 *
 * Owns reconnection and the subscribe/unsubscribe lifecycle so components can
 * treat the live game as ordinary state.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  Conditions,
  GameSnapshot,
  GameSummary,
  Pitch,
  ServerMessage,
} from '@baseball/shared';

export interface FeedState {
  connected: boolean;
  games: GameSummary[];
  snapshot: GameSnapshot | null;
  pitches: Pitch[];
  /** Real-world weather and headlines. Independent of any game. */
  conditions: Conditions | null;
}

const MAX_PITCHES = 400;

export function useFeed(gamePk: number | null): FeedState {
  const [connected, setConnected] = useState(false);
  const [games, setGames] = useState<GameSummary[]>([]);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [conditions, setConditions] = useState<Conditions | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const gamePkRef = useRef<number | null>(gamePk);
  const reconnectRef = useRef<number | null>(null);
  const attemptsRef = useRef(0);
  /** Set on unmount so an in-flight reconnect doesn't resurrect the socket. */
  const closedRef = useRef(false);

  gamePkRef.current = gamePk;

  const connect = useCallback(() => {
    if (closedRef.current) return;

    const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => {
      setConnected(true);
      attemptsRef.current = 0;
      // Re-subscribe after a reconnect; the server has no memory of us.
      if (gamePkRef.current != null) {
        socket.send(
          JSON.stringify({ type: 'subscribe', gamePk: gamePkRef.current }),
        );
      }
    };

    socket.onmessage = (event) => {
      let message: ServerMessage;
      try {
        message = JSON.parse(event.data as string) as ServerMessage;
      } catch {
        return;
      }

      switch (message.type) {
        case 'games':
          setGames(message.games);
          break;
        case 'conditions':
          /*
           * Addressed to a game, because two clients on two games are looking
           * at two different cities. A null gamePk is the fallback location,
           * which is only wanted before a game has been chosen — accepting it
           * afterwards would drag the sky back to the wrong hemisphere.
           *
           * Note what is deliberately absent: conditions are *not* cleared when
           * the selected game changes. A null would send the scene back to its
           * default coordinates for the moment before the new city arrives,
           * which flashes a daylit sky over a night game. Holding the previous
           * city is the less wrong of the two.
           */
          if (message.gamePk === null) {
            if (gamePkRef.current == null) setConditions(message.conditions);
            break;
          }
          if (message.gamePk !== gamePkRef.current) break;
          setConditions(message.conditions);
          break;
        case 'snapshot':
          // Ignore late messages for a game we've already navigated away from.
          if (message.gamePk !== gamePkRef.current) break;
          setSnapshot(message.snapshot);
          setPitches(message.pitches);
          break;
        case 'state':
          if (message.gamePk !== gamePkRef.current) break;
          setSnapshot(message.snapshot);
          break;
        case 'pitches':
          if (message.gamePk !== gamePkRef.current) break;
          setPitches((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            const merged = [...prev];
            for (const p of message.pitches) {
              if (!seen.has(p.id)) merged.push(p);
            }
            return merged.slice(-MAX_PITCHES);
          });
          break;
        case 'error':
          console.warn('feed error:', message.message);
          break;
      }
    };

    socket.onclose = () => {
      setConnected(false);
      socketRef.current = null;
      if (closedRef.current) return;

      // Exponential backoff, capped, so a server restart doesn't spin the tab.
      const delay = Math.min(1000 * 2 ** attemptsRef.current++, 15_000);
      reconnectRef.current = window.setTimeout(connect, delay);
    };

    socket.onerror = () => socket.close();
  }, []);

  useEffect(() => {
    closedRef.current = false;
    connect();
    return () => {
      closedRef.current = true;
      if (reconnectRef.current) window.clearTimeout(reconnectRef.current);
      socketRef.current?.close();
    };
  }, [connect]);

  // Switch subscriptions when the selected game changes.
  useEffect(() => {
    const socket = socketRef.current;
    setSnapshot(null);
    setPitches([]);
    if (!socket || socket.readyState !== WebSocket.OPEN || gamePk == null) return;

    socket.send(JSON.stringify({ type: 'subscribe', gamePk }));
    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'unsubscribe', gamePk }));
      }
    };
  }, [gamePk, connected]);

  return { connected, games, snapshot, pitches, conditions };
}
