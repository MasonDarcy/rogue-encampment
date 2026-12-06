/**
 * The co-op crossword: one newspaper puzzle that everybody fills in together.
 *
 * Polled like the other tables. Letters go up one at a time as they are typed and are
 * shown straight away, before the server has answered, so typing never waits on the
 * network; the next poll brings back everybody else's letters and cursors.
 *
 * Typing works the way a newspaper's own online puzzle does: tap a square to put the
 * cursor in it, tap it again to turn from across to down, type, and the cursor walks
 * along the word. On a phone the letters arrive through a hidden text box, which is
 * what raises the keyboard.
 */

import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  CHARACTERS,
  CROSSWORD_INK,
  CROSSWORD_SOURCES,
  type CrosswordClue,
  type CrosswordDirection,
  type CrosswordSource,
  type CrosswordView,
} from '@baseball/shared';

import { homeSeason } from '../lib/home-season.js';

import { CharacterSprite } from './CharacterSprite.js';
import { TorontoPlatform } from './TorontoPlatform.js';
import { WeatherStreet } from './WeatherStreet.js';

const POLL_MS = 1500;

/** Same per-tab seat memory as the other tables, under the crossword's own keys. */
function tokenKey(): string {
  const slot = new URLSearchParams(window.location.search).get('seat');
  return slot && /^[0-9]{1,2}$/.test(slot) ? `crossword-token-${slot}` : 'crossword-token';
}
const TOKEN_KEY = tokenKey();

const inkOf = (by: string): string => CROSSWORD_INK[by] ?? '#555';

/** "1h 12m", "8m": how long the puzzle took. */
function took(from: string | null, to: string | null): string {
  if (!from || !to) return '';
  const minutes = Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 60_000));
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
}

export function Crossword() {
  const [view, setView] = useState<CrosswordView | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [cell, setCell] = useState<number | null>(null);
  const [dir, setDir] = useState<CrosswordDirection>('across');
  /** Letters typed here that the server has not confirmed yet: square to letter, '' for rubbed out. */
  const [pending, setPending] = useState<Map<number, string>>(new Map());
  const [source, setSource] = useState<CrosswordSource>('family');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const typing = useRef<HTMLInputElement | null>(null);
  const tokenRef = useRef(token);
  tokenRef.current = token;

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/crossword${tokenRef.current ? `?token=${encodeURIComponent(tokenRef.current)}` : ''}`);
      if (!res.ok) return;
      const next = (await res.json()) as CrosswordView;
      setView(next);
      // A token the table no longer knows (it got up somewhere else) is dropped.
      if (tokenRef.current && !next.you) {
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // Storage refused: the token just lasts as long as the page.
        }
        setToken(null);
      }
    } catch {
      // Offline or restarting; the next poll will pick it up.
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  // Drop what the server now agrees with, so a later change by somebody else shows.
  useEffect(() => {
    if (!view || pending.size === 0) return;
    const left = new Map([...pending].filter(([at, l]) => (view.fills[at]?.letter ?? '') !== l));
    if (left.size !== pending.size) setPending(left);
  }, [view, pending]);

  const post = useCallback(async (name: string, body: Record<string, unknown>): Promise<CrosswordView | null> => {
    try {
      const res = await fetch(`/api/crossword/${name}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: tokenRef.current, ...body }),
      });
      const data = (await res.json()) as CrosswordView | { error: string };
      if ('error' in data) {
        setError(data.error);
        return null;
      }
      setError(null);
      setView(data);
      return data;
    } catch {
      setError('The table could not be reached. Try again in a moment.');
      return null;
    }
  }, []);

  const join = async (character: string) => {
    setBusy(true);
    try {
      const res = await fetch('/api/crossword/join', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ character }),
      });
      const data = (await res.json()) as { token: string; state: CrosswordView } | { error: string };
      if ('error' in data) return setError(data.error);
      try {
        localStorage.setItem(TOKEN_KEY, data.token);
      } catch {
        // Storage refused: seated for as long as the page is open.
      }
      setToken(data.token);
      setView(data.state);
      setError(null);
    } finally {
      setBusy(false);
    }
  };

  const p = view?.puzzle ?? null;
  const solved = Boolean(view?.solvedAt);

  /** What is in a square right now, with what was typed here on top. */
  const letterAt = (at: number): string => {
    if (pending.has(at)) return pending.get(at)!;
    return view?.fills[at]?.letter ?? '';
  };

  const clueAt = useCallback(
    (at: number, d: CrosswordDirection): CrosswordClue | undefined =>
      p?.clues.find((c) => c.direction === d && c.cells.includes(at)),
    [p],
  );
  const current = cell !== null ? (clueAt(cell, dir) ?? clueAt(cell, dir === 'across' ? 'down' : 'across')) : undefined;
  const word = new Set(current?.cells ?? []);
  // The other way through the square you are on, if a word runs that way too.
  const crossing = cell !== null && current ? clueAt(cell, current.direction === 'across' ? 'down' : 'across') : undefined;

  // Tell the others where this cursor is: only when it moves.
  useEffect(() => {
    if (!token || cell === null || solved) return;
    void fetch('/api/crossword/cursor', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, cell, direction: current?.direction ?? dir }),
    }).catch(() => undefined);
  }, [token, cell, dir, current?.direction, solved]);

  // A new puzzle puts the cursor back at the start.
  const puzzleId = p?.id;
  useEffect(() => {
    setCell(null);
    setPending(new Map());
  }, [puzzleId]);

  const select = (at: number, d?: CrosswordDirection) => {
    if (!p || p.blocks[at]) return;
    if (d) setDir(d);
    else if (at === cell) {
      // Tapping the square you are on turns the other way, if there is a word that way.
      const other = dir === 'across' ? 'down' : 'across';
      if (clueAt(at, other)) setDir(other);
    } else if (!clueAt(at, dir)) {
      setDir(dir === 'across' ? 'down' : 'across');
    }
    setCell(at);
    typing.current?.focus({ preventScroll: true });
  };

  const write = (at: number, letter: string) => {
    if (!token || solved || view?.revealed.includes(at)) return;
    setPending((prev) => new Map(prev).set(at, letter));
    void post('fill', { cell: at, letter });
  };

  /** Along the word from here, the next square: the next empty one if there is one ahead. */
  const advance = (from: number, back = false) => {
    const clue = current;
    if (!clue) return;
    const i = clue.cells.indexOf(from);
    if (back) {
      if (i > 0) setCell(clue.cells[i - 1]!);
      return;
    }
    const ahead = clue.cells.slice(i + 1);
    const empty = ahead.find((c) => !letterAt(c));
    if (ahead.length > 0) setCell(empty ?? ahead[0]!);
  };

  const nextClue = (step: 1 | -1) => {
    if (!p) return;
    const list = p.clues;
    const i = current ? list.indexOf(current) : -1;
    const next = list[(i + step + list.length) % list.length]!;
    setDir(next.direction);
    setCell(next.cells.find((c) => !letterAt(c)) ?? next.cells[0]!);
  };

  const move = (dr: number, dc: number) => {
    if (!p || cell === null) return;
    const want: CrosswordDirection = dc !== 0 ? 'across' : 'down';
    // An arrow across the grain turns the cursor first, the way the papers' own do.
    if (want !== dir && clueAt(cell, want)) return setDir(want);
    let r = Math.floor(cell / p.width) + dr;
    let c = (cell % p.width) + dc;
    while (r >= 0 && c >= 0 && r < p.height && c < p.width) {
      const at = r * p.width + c;
      if (!p.blocks[at]) return setCell(at);
      r += dr;
      c += dc;
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (cell === null) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (letterAt(cell)) write(cell, '');
      else {
        const clue = current;
        const i = clue ? clue.cells.indexOf(cell) : -1;
        if (clue && i > 0) {
          setCell(clue.cells[i - 1]!);
          write(clue.cells[i - 1]!, '');
        }
      }
    } else if (e.key === 'ArrowLeft') (e.preventDefault(), move(0, -1));
    else if (e.key === 'ArrowRight') (e.preventDefault(), move(0, 1));
    else if (e.key === 'ArrowUp') (e.preventDefault(), move(-1, 0));
    else if (e.key === 'ArrowDown') (e.preventDefault(), move(1, 0));
    else if (e.key === 'Tab' || e.key === 'Enter') (e.preventDefault(), nextClue(e.shiftKey ? -1 : 1));
    else if (e.key === ' ') (e.preventDefault(), select(cell));
    else if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      write(cell, e.key.toUpperCase());
      advance(cell);
    }
  };

  /*
   * A phone keyboard sends no useful key codes, only text. The box always holds one
   * space, so a letter arrives as the second character and a backspace as an empty box.
   */
  const onInput = (e: React.FormEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    e.currentTarget.value = ' ';
    if (cell === null) return;
    if (value === '') {
      if (letterAt(cell)) write(cell, '');
      else advance(cell, true);
      return;
    }
    const letter = value.replace(/[^a-z]/gi, '').slice(-1).toUpperCase();
    if (letter) {
      write(cell, letter);
      advance(cell);
    }
  };

  const others = useMemo(
    () => (view?.players ?? []).filter((x) => x.cursor && x.character !== view?.you?.character),
    [view],
  );

  const act = async (name: 'check' | 'reveal', scope: 'square' | 'word' | 'puzzle') => {
    if (cell === null && scope !== 'puzzle') return setError('Pick a square first.');
    if (name === 'reveal' && !window.confirm(`Show the answer to this ${scope}? Everybody will see it was revealed.`)) return;
    setBusy(true);
    await post(name, { scope, cell, direction: current?.direction ?? dir });
    setBusy(false);
  };

  const fresh = async () => {
    const filled = view?.fills.filter(Boolean).length ?? 0;
    const paper = CROSSWORD_SOURCES.find((s) => s.id === source)!.label;
    if (p && !solved && filled > 0 && !window.confirm(`Put away this puzzle, unfinished, for ${source === 'family' ? `the next ${paper}` : `today's ${paper}`}?`)) return;
    setBusy(true);
    setError(null);
    await post('new', { source });
    setBusy(false);
  };

  const squares = p ? p.blocks.filter((b) => !b).length : 0;
  const filled = p ? p.blocks.reduce((n, b, i) => n + (!b && letterAt(i) ? 1 : 0), 0) : 0;
  const clueDone = (c: CrosswordClue) => c.cells.every((at) => letterAt(at));
  const label = (c: CrosswordClue) => `${c.number}${c.direction === 'across' ? 'A' : 'D'}`;

  if (!view) return <section className="xw"><p className="muted">Laying out the paper…</p></section>;
  const toronto = homeSeason() === 'toronto';

  return (
    <section className={`xw${toronto ? ' is-toronto' : ''}`} aria-label="Co-op crossword">
      <header className="xw-head">
        <div>
          <h2>
            The Crossword{toronto && <span className="xw-edition"> · Toronto edition</span>}
          </h2>
          <p className="muted">
            {p ? (
              <>
                <strong>{p.title}</strong> · {p.author} · {p.date}
              </>
            ) : (
              'No puzzle on the table yet.'
            )}
          </p>
        </div>
        <div className="xw-folks" aria-label="At the puzzle">
          {view.players
            .filter((x) => x.connected)
            .map((x) => (
              <span key={x.character} className="xw-folk" style={{ color: inkOf(x.character) }} title={`${x.name} is here`}>
                <CharacterSprite character={x.character} size={22} />
              </span>
            ))}
        </div>
      </header>

      {/* Out of cottage season the family is in the city, and the puzzle is done on the subway. */}
      {toronto && <TorontoPlatform />}

      {!view.you && (
        <div className="xw-join">
          <p>Pick your animal to start writing in. Your letters will be in your colour.</p>
          <div className="xw-join-row">
            {CHARACTERS.map((c) => (
              <button key={c.id} type="button" className="xw-join-btn" disabled={busy} onClick={() => void join(c.id)} style={{ borderColor: inkOf(c.id) }}>
                <CharacterSprite character={c.id} size={32} />
                <span style={{ color: inkOf(c.id) }}>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="xw-error" role="alert">
          {error}
        </p>
      )}

      {p && (
        <div className="xw-body">
          <div className="xw-board-col">
            <div className="xw-clue-bar" aria-live="polite">
              {current ? (
                <>
                  <span className="xw-clue-bar-no">{label(current)}</span>
                  <span>{current.text}</span>
                </>
              ) : (
                <span className="muted">{view.you ? 'Tap a square to start.' : 'Watching.'}</span>
              )}
            </div>

            <div
              className={`xw-paper${solved ? ' is-solved' : ''}`}
              style={{ '--xw-cols': p.width } as React.CSSProperties}
              onMouseDown={(e) => {
                // Keep the hidden box focused, or the keyboard drops on every tap.
                if (view.you) e.preventDefault();
              }}
            >
              <div className="xw-grid" role="grid" aria-label={`${p.width} by ${p.height} grid`}>
                {p.blocks.map((block, at) => {
                  if (block) return <div key={at} className="xw-sq is-block" aria-hidden="true" />;
                  const fill = view.fills[at];
                  const letter = letterAt(at);
                  const by = pending.has(at) ? (view.you?.character ?? '') : (fill?.by ?? '');
                  const there = others.filter((x) => x.cursor!.cell === at);
                  const classes = [
                    'xw-sq',
                    at === cell ? 'is-cursor' : word.has(at) ? 'is-word' : '',
                    view.wrong.includes(at) ? 'is-wrong' : '',
                    by === 'reveal' ? 'is-revealed' : '',
                    by && by !== 'reveal' && letter ? 'has-ink' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <div
                      key={at}
                      className={classes}
                      role="gridcell"
                      aria-label={`${p.numbers[at] ? `${p.numbers[at]}, ` : ''}${letter || 'empty'}`}
                      onClick={() => view.you && select(at)}
                      style={
                        {
                          // The writer's colour, which the stylesheet turns into pencil and a wash.
                          ...(by && by !== 'reveal' ? { '--ink': inkOf(by) } : {}),
                          ...(there.length > 0 ? { '--other': inkOf(there[0]!.character) } : {}),
                        } as React.CSSProperties
                      }
                      data-other={there.length > 0 ? there[0]!.name : undefined}
                      title={there.length > 0 ? `${there.map((x) => x.name).join(' and ')} ${there.length > 1 ? 'are' : 'is'} here` : undefined}
                    >
                      {(p.numbers[at] ?? 0) > 0 && <span className="xw-no">{p.numbers[at]}</span>}
                      {letter && (
                        <span className="xw-letter">{letter}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {view.you && (
              <input
                ref={typing}
                className="xw-typing"
                id="xw-typing"
                aria-label="Type a letter"
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                defaultValue=" "
                onKeyDown={onKey}
                onInput={onInput}
              />
            )}

            <p className="xw-progress muted">
              {solved
                ? `Solved in ${took(view.startedAt, view.solvedAt)}.`
                : `${filled} of ${squares} squares filled.`}
              {view.checks > 0 && ` ${view.checks} check${view.checks === 1 ? '' : 's'}.`}
              {view.reveals > 0 && ` ${view.reveals} reveal${view.reveals === 1 ? '' : 's'}.`}
            </p>

            {view.you && !solved && (
              <div className="xw-tools">
                <span className="xw-tools-label">Check</span>
                <button type="button" disabled={busy} onClick={() => void act('check', 'square')}>Square</button>
                <button type="button" disabled={busy} onClick={() => void act('check', 'word')}>Word</button>
                <button type="button" disabled={busy} onClick={() => void act('check', 'puzzle')}>Puzzle</button>
                <span className="xw-tools-label">Reveal</span>
                <button type="button" disabled={busy} onClick={() => void act('reveal', 'square')}>Square</button>
                <button type="button" disabled={busy} onClick={() => void act('reveal', 'word')}>Word</button>
              </div>
            )}

            {view.credit.length > 0 && (
              <div className="xw-credit">
                <h3>{solved ? 'Who wrote what' : 'So far'}</h3>
                {view.credit.map((c) => (
                  <div key={c.character} className="xw-credit-row">
                    <CharacterSprite character={c.character} size={18} />
                    <span className="xw-credit-name">{c.name}</span>
                    <span className="xw-credit-bar">
                      <span style={{ width: `${(100 * c.letters) / squares}%`, background: inkOf(c.character) }} />
                    </span>
                    <span className="xw-credit-n">{c.letters}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="xw-side">
          <div className="xw-clues">
            {(['across', 'down'] as const).map((d) => (
              <div key={d} className="xw-clue-list">
                <h3>{d === 'across' ? 'Across' : 'Down'}</h3>
                <ol>
                  {p.clues
                    .filter((c) => c.direction === d)
                    .map((c) => (
                      <li
                        key={label(c)}
                        className={[c === current ? 'is-current' : '', clueDone(c) ? 'is-done' : ''].filter(Boolean).join(' ')}
                      >
                        <button type="button" disabled={!view.you} onClick={() => select(c.cells.find((at) => !letterAt(at)) ?? c.cells[0]!, d)}>
                          <span className="xw-clue-no">{c.number}</span>
                          <span>{c.text}</span>
                        </button>
                      </li>
                    ))}
                </ol>
              </div>
            ))}
          </div>

          {/*
            The clue in hand, large: the lists are a lot of small print to search for
            the one you are on, and this is the one that matters. Its answer's squares
            under it as they stand, and the clue that crosses here, a tap away.
          */}
          {current && (
            <div className="xw-now" aria-live="polite">
              <p className="xw-now-label">
                {current.number} {current.direction === 'across' ? 'Across' : 'Down'}
                <span className="xw-now-length"> · {current.cells.length} letters</span>
              </p>
              <p className="xw-now-clue">{current.text}</p>
              <div className="xw-now-answer" style={{ '--n': current.cells.length } as React.CSSProperties}>
                {current.cells.map((at) => (
                  <button
                    key={at}
                    type="button"
                    className={at === cell ? 'is-here' : undefined}
                    disabled={!view.you}
                    onClick={() => select(at, current.direction)}
                    aria-label={letterAt(at) || 'empty'}
                  >
                    {letterAt(at)}
                  </button>
                ))}
              </div>
              {cell !== null && crossing && (
                <button type="button" className="xw-now-cross" disabled={!view.you} onClick={() => select(cell, crossing.direction)}>
                  <span className="xw-now-cross-label">
                    Crossing: {crossing.number} {crossing.direction === 'across' ? 'Across' : 'Down'}
                  </span>{' '}
                  {crossing.text}
                </button>
              )}
            </div>
          )}
          </div>
        </div>
      )}

      {/* And the day's weather in the city, with Mom and Dad out walking in it. */}
      {toronto && <WeatherStreet />}

      {view.you && (
        <div className="xw-new">
          <label htmlFor="xw-source">New puzzle from</label>
          <select id="xw-source" value={source} onChange={(e) => setSource(e.target.value as CrosswordSource)}>
            {CROSSWORD_SOURCES.map((s) => (
              <option key={s.id} value={s.id} title={s.blurb}>
                {s.label}
              </option>
            ))}
          </select>
          <span className="muted xw-new-blurb">{CROSSWORD_SOURCES.find((s) => s.id === source)!.blurb}</span>
          <button type="button" disabled={busy || view.loading} onClick={() => void fresh()}>
            {view.loading ? 'Fetching…' : source === 'family' ? 'Next puzzle' : p ? "Get today's" : "Get today's puzzle"}
          </button>
          <button
            type="button"
            className="xw-leave"
            onClick={() => {
              void post('leave', {});
              try {
                localStorage.removeItem(TOKEN_KEY);
              } catch {
                // Nothing saved to remove.
              }
              setToken(null);
            }}
          >
            Not {view.you.name}?
          </button>
        </div>
      )}
    </section>
  );
}
