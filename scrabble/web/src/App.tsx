import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { Conditions, Flyer, GameSummary, Pitch, TableId } from '@baseball/shared';
import { BASEBALL_PARKED, daylightFactor, isWarcraft, solarPosition } from '@baseball/shared';

import { ConditionsTicker } from './components/ConditionsTicker.js';
import { FieldView } from './components/FieldView.js';
import { CottageView } from './components/CottageView.js';
import { FireWatchPanel } from './components/FireWatch.js';
import { GroceryPanel } from './components/GroceryPanel.js';
import { MapPanel } from './components/MapPanel.js';
import { AzerothMap } from './components/AzerothMap.js';
import { WarSkies } from './components/WarSkies.js';
import type { Zone } from './lib/azeroth.js';
import { Chess } from './components/Chess.js';
import { Crossword } from './components/Crossword.js';
import { Scrabble } from './components/Scrabble.js';
import { RadioPlayer } from './components/RadioPlayer.js';
import { Shuttle, shuttleRate } from './components/Shuttle.js';
import { OUTCOME_LABEL, outcomeOf } from './lib/outcome.js';
import { useFeed } from './useFeed.js';

/** Today in US Eastern — the day MLB's schedule is keyed on. */
function easternToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function App({ table = 'a' }: { table?: TableId } = {}) {
  // The friends' and demo tables are in Azeroth; the family's is at the cottage.
  const warcraft = isWarcraft(table);
  const [gamePk, setGamePk] = useState<number | null>(null);
  /*
   * Which channel is on.
   *
   * "madoc" is not a game and deliberately not modelled as one — it has no
   * teams, no innings and nothing to subscribe to. Making it a synthetic
   * GameSummary would have meant a fake gamePk threaded through the poller, the
   * store and the socket to represent a place where no baseball is happening.
   *
   * It is also where the app opens. Landing on an empty panel that says "select
   * a game" asks the viewer to make a decision before they have been shown
   * anything, and on a day with no game on it is all they would ever see. Madoc
   * is always there and needs nothing chosen, so it is the front page; the games
   * are one click away in the tray.
   */
  const [channel, setChannel] = useState<'games' | 'madoc' | 'chess' | 'crossword'>('madoc');
  // Parked: nothing can switch to the games channel, so nothing here reads one.
  const showBaseball = !BASEBALL_PARKED;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [date, setDate] = useState(easternToday);
  // Audio stays off until asked: browsers require a gesture to start it, and
  // a page that makes noise on load is hostile.
  const [soundOn, setSoundOn] = useState(false);
  const [shuttle, setShuttle] = useState(0);
  // Collapsed by choice, remembered: once a game is picked, the list is mostly
  // in the way of the thing you picked it for.
  const [sidebarOpen, setSidebarOpen] = useState(
    () => localStorage.getItem('games-open') !== 'false',
  );
  useEffect(() => {
    localStorage.setItem('games-open', String(sidebarOpen));
  }, [sidebarOpen]);

  /*
   * What a phone is showing: the ballpark or the board.
   *
   * A phone cannot do what the desktop page does — everything at once — without
   * doing all of it badly, so below 700px a tab bar picks one mode and the
   * stylesheet hides the rest. Above 700px the class this sets matches nothing
   * and the combined page is untouched; the state always exists because the
   * same browser window can be resized across the boundary.
   *
   * Scrabble is the default: the reason this app is open on a phone at the
   * cottage is almost always the game, not the telemetry.
   */
  const [phoneMode, setPhoneMode] = useState<'baseball' | 'scrabble' | 'chess' | 'crossword'>(() => {
    const saved = localStorage.getItem('phone-mode');
    // A phone left on the baseball tab before it was parked opens on the table instead.
    if (saved === 'baseball') return BASEBALL_PARKED ? 'scrabble' : 'baseball';
    // The friends' page has no chess tab: its one chess table is the family's.
    if (saved === 'crossword' && !warcraft) return 'crossword';
    return saved === 'chess' && !warcraft ? 'chess' : 'scrabble';
  });
  useEffect(() => {
    localStorage.setItem('phone-mode', phoneMode);
  }, [phoneMode]);

  const {
    connected,
    games: liveGames,
    snapshot,
    pitches,
    conditions,
  } = useFeed(gamePk);

  /*
   * Madoc's own conditions and the grocery flyer.
   *
   * Fetched over REST rather than the socket. The socket sends the fallback
   * location only to clients watching nothing, and only when it next refreshes;
   * switching to this channel should show the weather now, not in ten minutes.
   */
  const [madocConditions, setMadocConditions] = useState<Conditions | null>(null);
  const [flyer, setFlyer] = useState<Flyer | null>(null);

  /*
   * The friends' pages are Toronto's, not the cottage's: its weather and its news, in
   * place of Madoc's and of the cottage's fire watch and grocery flyer. Asked for again
   * every ten minutes, which is as often as the server refreshes it.
   */
  const [torontoConditions, setTorontoConditions] = useState<Conditions | null>(null);
  useEffect(() => {
    if (!warcraft) return undefined;
    let cancelled = false;
    const load = () =>
      fetch('/api/conditions?place=toronto')
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((d: Conditions) => {
          if (!cancelled) setTorontoConditions(d);
        })
        .catch(() => {
          // Kept as it was; the next try may do better.
        });
    void load();
    const every = window.setInterval(load, 10 * 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(every);
    };
  }, [warcraft]);

  /** Where in Azeroth the friends' game is (lib/azeroth.ts), as the table reports it. */
  const [zone, setZone] = useState<Zone | null>(null);

  useEffect(() => {
    // The chess lawn is at the cottage too, so it wants the same sky. The friends'
    // pages have Toronto's instead.
    if (warcraft) return;
    if (channel !== 'madoc' && channel !== 'chess') return;
    let cancelled = false;

    fetch('/api/conditions')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Conditions) => {
        if (!cancelled) setMadocConditions(d);
      })
      .catch(() => {
        // The socket's fallback payload covers this; no need to shout.
      });

    // The flyer is fetched lazily server-side, so the first call of the week
    // can take a moment. Nothing else waits on it.
    fetch('/api/flyer')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Flyer) => {
        if (!cancelled) setFlyer(d);
      })
      .catch(() => setFlyer(null));

    return () => {
      cancelled = true;
    };
  }, [channel]);

  /** What the map, the ticker and the scene should all be looking at. */
  const activeConditions = warcraft
    ? torontoConditions
    : channel === 'games'
      ? conditions
      : (madocConditions ?? conditions);

  /*
   * How light it is where the scene is set, 0 at night and 1 in full day.
   *
   * The same number the canvas above uses, from the same solar position, so the
   * board is lit to match rather than being a separately-chosen "dusk" that only
   * agrees with the scene for an hour a day. Recomputed once a minute: the sun
   * does not move faster than that, and it is a few floating-point operations.
   */
  const [daylight, setDaylight] = useState(1);
  const sceneLat = activeConditions?.latitude ?? 44.55;
  const sceneLon = activeConditions?.longitude ?? -77.4;

  useEffect(() => {
    const update = () =>
      setDaylight(daylightFactor(solarPosition(sceneLat, sceneLon, new Date()).elevation));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [sceneLat, sceneLon]);

  // The socket pushes today's slate automatically; any other date is a one-off
  // REST lookup. Completed games replay in full, so the app is useful between
  // game days rather than only after first pitch.
  const [pastGames, setPastGames] = useState<GameSummary[]>([]);
  const isToday = date === easternToday();

  useEffect(() => {
    if (BASEBALL_PARKED || isToday) return;
    let cancelled = false;
    setPastGames([]);
    fetch(`/api/games?date=${date}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { games: GameSummary[] }) => {
        if (!cancelled) setPastGames(d.games);
      })
      .catch(() => {
        if (!cancelled) setPastGames([]);
      });
    return () => {
      cancelled = true;
    };
  }, [date, isToday]);

  const games = BASEBALL_PARKED ? [] : isToday ? liveGames : pastGames;

  // Default to the newest pitch unless the user has picked one.
  const selected: Pitch | null = useMemo(() => {
    if (selectedId) return pitches.find((p) => p.id === selectedId) ?? null;
    return [...pitches].reverse().find((p) => p.trajectory) ?? null;
  }, [pitches, selectedId]);

  const selectedIndex = useMemo(
    () => (selected ? pitches.findIndex((p) => p.id === selected.id) : -1),
    [pitches, selected],
  );

  const rate = shuttleRate(shuttle);
  const isLive = selectedId === null;

  /*
   * The shuttle moves a fractional cursor and commits whole pitches from it, so
   * slow speeds dwell on a pitch instead of skipping it and fast ones stay
   * smooth. The cursor is a ref because it advances every frame; only the pitch
   * id it resolves to is state.
   */
  const cursorRef = useRef(0);

  useEffect(() => {
    if (rate === 0 || pitches.length === 0) return;

    cursorRef.current = selectedIndex >= 0 ? selectedIndex : pitches.length - 1;
    let frame = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;

      cursorRef.current += rate * dt;
      const limit = pitches.length - 1;

      if (cursorRef.current <= 0 || cursorRef.current >= limit) {
        cursorRef.current = Math.max(0, Math.min(limit, cursorRef.current));
        // Stop at the ends rather than pinning silently against them.
        setShuttle(0);
      }

      const next = pitches[Math.round(cursorRef.current)];
      if (next) setSelectedId(next.id);

      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // selectedIndex is seeded once per shuttle change on purpose: including it
    // would restart the transport on every pitch it advances to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate, pitches]);

  const goLive = useCallback(() => setSelectedId(null), []);

  const sorted = useMemo(
    () =>
      [...games].sort((a, b) => {
        const rank = (s: string) => (s === 'live' ? 0 : s === 'preview' ? 1 : 2);
        return rank(a.state) - rank(b.state) || a.startTime.localeCompare(b.startTime);
      }),
    [games],
  );

  return (
    <div className={`app mode-${phoneMode}`}>
      <header className="topbar">
        {/* Whose table this is, since the two are told apart only by the address. */}
        <h1>{table === 'c' ? 'Warcraft Demo' : warcraft ? 'Friends Scrabble' : 'Family Scrabble'}</h1>
        {/* Madoc's on the family's page, Toronto's on the friends'. */}
        <ConditionsTicker conditions={activeConditions} />
        <div className="topbar-right">
          <button
            type="button"
            className="ghost-btn"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((on) => !on)}
          >
            {soundOn ? '▶ Sound on' : '■ Sound off'}
          </button>
          <span className={connected ? 'status status-on' : 'status status-off'}>
            {connected ? 'connected' : 'reconnecting…'}
          </span>
        </div>
      </header>

      {/* Only exists below 700px; desktop and tablet keep the combined page. */}
      <nav className="phone-tabs" aria-label="Phone mode">
        {showBaseball && (
          <button
            type="button"
            className={phoneMode === 'baseball' ? 'is-on' : undefined}
            aria-pressed={phoneMode === 'baseball'}
            onClick={() => setPhoneMode('baseball')}
          >
            Baseball
          </button>
        )}
        <button
          type="button"
          className={phoneMode === 'scrabble' ? 'is-on' : undefined}
          aria-pressed={phoneMode === 'scrabble'}
          onClick={() => setPhoneMode('scrabble')}
        >
          Scrabble
        </button>
        {!warcraft && (
          <button
            type="button"
            className={phoneMode === 'chess' ? 'is-on' : undefined}
            aria-pressed={phoneMode === 'chess'}
            onClick={() => setPhoneMode('chess')}
          >
            Chess
          </button>
        )}
        {!warcraft && (
          <button
            type="button"
            className={phoneMode === 'crossword' ? 'is-on' : undefined}
            aria-pressed={phoneMode === 'crossword'}
            onClick={() => setPhoneMode('crossword')}
          >
            Crossword
          </button>
        )}
      </nav>

      <div className={sidebarOpen ? 'layout' : 'layout is-collapsed'}>
        <nav className="games" aria-label={showBaseball ? 'Games' : 'Tables'}>
          <div className="games-head">
            <h2>{showBaseball ? <label htmlFor="date">Games</label> : 'Tables'}</h2>
            <button
              type="button"
              className="ghost-btn collapse-btn"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Hide the list' : 'Show the list'}
            >
              {sidebarOpen ? '◀' : '▶'}
            </button>
          </div>
          {showBaseball && (
            <input
              id="date"
              type="date"
              className="date-input"
              value={date}
              max={easternToday()}
              onChange={(e) => {
                setDate(e.target.value || easternToday());
                setGamePk(null);
                setSelectedId(null);
              }}
            />
          )}
          {/*
            The map answers "where is this?" right where the question is asked.
            It takes its position from the conditions payload, which already
            carries the ballpark's coordinates — so it follows the game for the
            same reason the sky does.
          */}
          {warcraft ? (
            <AzerothMap zone={zone} />
          ) : (
            <MapPanel
              marker={
                activeConditions
                  ? {
                      lon: activeConditions.longitude,
                      lat: activeConditions.latitude,
                      label: activeConditions.place,
                      sub: activeConditions.venue?.name ?? 'the cottage',
                    }
                  : null
              }
            />
          )}

          {/*
            Top of the list, above the day's games: the one channel that is on
            no matter what else is or is not being played.
          */}
          <button
            type="button"
            className={channel === 'madoc' ? 'game madoc-tile is-active' : 'game madoc-tile'}
            onClick={() => {
              setChannel('madoc');
              setGamePk(null);
              setSelectedId(null);
            }}
          >
            <span className="teams">
              <span className="badge">HOME</span>
              {warcraft ? (zone?.name ?? 'Kalimdor') : 'Madoc'}
            </span>
            <span className="state state-live">{warcraft ? 'at war' : 'cottage'}</span>
          </button>

          {/* The other table on the same lawn: the family's, so not on the friends' page. */}
          {!warcraft && (
          <button
            type="button"
            className={channel === 'chess' ? 'game madoc-tile is-active' : 'game madoc-tile'}
            onClick={() => {
              setChannel('chess');
              setGamePk(null);
              setSelectedId(null);
            }}
          >
            <span className="teams">
              <span className="badge">HOME</span>
              Chess
            </span>
            <span className="state state-live">table</span>
          </button>
          )}

          {/* The family's crossword, done together: not on the friends' page either. */}
          {!warcraft && (
          <button
            type="button"
            className={channel === 'crossword' ? 'game madoc-tile is-active' : 'game madoc-tile'}
            onClick={() => {
              setChannel('crossword');
              setGamePk(null);
              setSelectedId(null);
            }}
          >
            <span className="teams">
              <span className="badge">HOME</span>
              Crossword
            </span>
            <span className="state state-live">co-op</span>
          </button>
          )}

          {showBaseball && (
            <>
            {sorted.length === 0 && <p className="muted">No games scheduled.</p>}
            <ul>
              {sorted.map((game) => (
                <li key={game.gamePk}>
                  <button
                    type="button"
                    className={game.gamePk === gamePk ? 'game is-active' : 'game'}
                    onClick={() => {
                      setChannel('games');
                      setGamePk(game.gamePk);
                      setSelectedId(null);
                      setShuttle(0);
                    }}
                  >
                    <span className="teams">
                      {game.isDemo && <span className="badge">DEMO</span>}
                      {game.away.abbreviation} @ {game.home.abbreviation}
                    </span>
                    <span className="score">
                      {game.awayScore}&ndash;{game.homeScore}
                    </span>
                    <span className={`state state-${game.state}`}>
                      {game.state === 'live' && game.inning != null
                        ? `${game.inningState === 'bottom' || game.inningState === 'end' ? 'B' : 'T'}${game.inning}`
                        : game.detailedState}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            </>
          )}
        </nav>

        <main className="detail">
          {channel === 'madoc' && (
            <>
              <section className="scoreboard madoc-head">
                <div className="score-line">
                  <strong>{warcraft ? (zone ? `${zone.name}, ${zone.land}` : 'Kalimdor') : (activeConditions?.place ?? 'Madoc, ON')}</strong>
                </div>
                {/* The family's line is the cottage's weather; the friends' heading stands alone. */}
                {!warcraft && (
                  <p className="muted">
                    {activeConditions?.weather
                      ? `${Math.round(activeConditions.weather.temperatureC)}°C · ` +
                        `${activeConditions.weather.description} · ` +
                        `wind ${Math.round(activeConditions.weather.windKph)} km/h`
                      : 'reading the sky…'}
                  </p>
                )}
              </section>

              {/* The cottage is the family's. The friends' scene is the war, just below. */}
              {!warcraft && <CottageView conditions={activeConditions} />}
            </>
          )}

          {/*
            Under the scene, as asked — but in its own slot, outside the channel
            conditional, so a phone can show the table alone whichever channel
            is on. Always mounted, hidden by the stylesheet when it is not
            wanted: unmounting it would drop a half-placed word.
          */}
          <div className={channel === 'madoc' ? 'scrabble-slot' : 'scrabble-slot off-channel'}>
            <Scrabble daylight={daylight} table={table} onZone={setZone} />
          </div>

          {/* The chess table, in a slot of its own for the same reasons: always
              mounted, shown on its channel on wide screens and by its phone
              tab below 700px, so a picked-up piece survives a look away. */}
          <div className={channel === 'chess' ? 'chess-slot' : 'chess-slot off-channel'}>
            <Chess daylight={daylight} />
          </div>

          {/* The crossword, likewise always mounted: a half-typed word survives a look away. */}
          {!warcraft && (
            <div className={channel === 'crossword' ? 'crossword-slot' : 'crossword-slot off-channel'}>
              <Crossword />
            </div>
          )}

          {channel === 'madoc' && (
            <>
              <div className="madoc-panels">
                {/* The cottage's fire watch and flyer are the family's; the friends get Toronto's sky. */}
                {warcraft ? (
                  <WarSkies conditions={activeConditions} />
                ) : (
                  <>
                    <FireWatchPanel />
                    <GroceryPanel />
                  </>
                )}

                {activeConditions && (
                  <section className="instrument">
                    <div className="instrument-head">
                      <span className="instrument-title">{warcraft ? 'Around Toronto' : 'Around Madoc'}</span>
                      <span className="instrument-sub">
                        {activeConditions.ticker.filter((t) => t.kind === 'news').length} stories
                      </span>
                    </div>
                    <ul className="headlines">
                      {activeConditions.ticker
                        .filter((t) => t.kind === 'news' || t.kind === 'advisory')
                        .slice(0, 10)
                        .map((t, i) => (
                          <li key={i}>
                            {t.kind === 'advisory' && <span className="badge">ALERT</span>}
                            <span className="hl-text">{t.text}</span>
                            {t.source && <span className="hl-source">{t.source}</span>}
                          </li>
                        ))}
                    </ul>
                  </section>
                )}
              </div>
            </>
          )}

          {channel === 'games' && !gamePk && (
            <p className="muted">Select a game to start streaming telemetry.</p>
          )}
          {channel === 'games' && gamePk && !snapshot && (
            <p className="muted">Loading game state…</p>
          )}

          {channel === 'games' && snapshot && (
            <>
              <section className="scoreboard">
                <div className="score-line">
                  <strong>{snapshot.summary.away.name}</strong>
                  <span className="runs">{snapshot.summary.awayScore}</span>
                  <span className="at">@</span>
                  <span className="runs">{snapshot.summary.homeScore}</span>
                  <strong>{snapshot.summary.home.name}</strong>
                </div>
                <p className="muted">
                  {snapshot.summary.detailedState}
                  {snapshot.situation &&
                    ` · ${snapshot.situation.inningState} ${snapshot.situation.inning} · ${snapshot.situation.outs} out · ${snapshot.situation.balls}-${snapshot.situation.strikes}`}
                  {` · ${snapshot.pitchCount} pitches recorded`}
                </p>

                {snapshot.situation && (
                  <p className="matchup">
                    {snapshot.situation.pitcher?.name ?? '—'} to{' '}
                    {snapshot.situation.batter?.name ?? '—'}
                    {(() => {
                      const b = snapshot.situation.bases;
                      const on = [
                        b.first && '1st',
                        b.second && '2nd',
                        b.third && '3rd',
                      ].filter(Boolean);
                      return on.length ? ` · runners on ${on.join(', ')}` : ' · bases empty';
                    })()}
                  </p>
                )}

                {snapshot.lastPlayDescription && (
                  <p className="lastplay">{snapshot.lastPlayDescription}</p>
                )}

                {snapshot.summary.isDemo && (
                  <p className="demo-note">
                    <span className="badge">DEMO</span>
                    Replaying a real completed game through the live pipeline at
                    the pace it was actually played — a pitch every 20 seconds or
                    so. Use the shuttle below the field to move through it faster.
                  </p>
                )}
              </section>

              <RadioPlayer suggestFor={snapshot.summary.home.abbreviation} />

              <div className="charts">
                <FieldView
                  pitch={selected}
                  situation={snapshot.situation}
                  linescore={snapshot.linescore}
                  pitches={pitches}
                  soundOn={soundOn}
                  speed={Math.max(1, Math.abs(rate))}
                  title={{
                    away: snapshot.summary.away.abbreviation,
                    home: snapshot.summary.home.abbreviation,
                    awayScore: snapshot.summary.awayScore,
                    homeScore: snapshot.summary.homeScore,
                  }}
                  conditions={conditions}
                >
                  <Shuttle
                    value={shuttle}
                    onChange={setShuttle}
                    position={selectedIndex}
                    total={pitches.length}
                    live={isLive}
                    onLive={goLive}
                  />
                  <section className="table-wrap field-log">
                <h3>Pitch log</h3>
                <table className="pitch-table">
                  <thead>
                    <tr>
                      <th scope="col">Inn</th>
                      <th scope="col">Batter</th>
                      <th scope="col">Pitch</th>
                      <th scope="col">Velo</th>
                      <th scope="col">Spin</th>
                      <th scope="col">Result</th>
                      <th scope="col">Contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...pitches]
                      .reverse()
                      .slice(0, 60)
                      .map((p) => (
                        <tr
                          key={p.id}
                          className={p.id === selected?.id ? 'is-selected' : undefined}
                          onClick={() => setSelectedId(p.id)}
                        >
                          <td>
                            {p.half === 'top' ? 'T' : 'B'}
                            {p.inning}
                          </td>
                          <td>{p.batter?.name ?? '—'}</td>
                          <td>{p.pitchType?.name ?? '—'}</td>
                          <td className="num">
                            {p.velocity.start?.toFixed(1) ?? '—'}
                          </td>
                          <td className="num">{p.movement.spinRate ?? '—'}</td>
                          <td>
                            <span className={`dot mark-${outcomeOf(p)}`} aria-hidden="true" />
                            {p.call?.description ?? OUTCOME_LABEL[outcomeOf(p)]}
                          </td>
                          <td>
                            {p.hit?.exitVelocity != null
                              ? `${p.hit.exitVelocity.toFixed(0)} mph, ${p.hit.launchAngle?.toFixed(0) ?? '—'}°${
                                  p.hit.distance != null ? `, ${p.hit.distance.toFixed(0)} ft` : ''
                                }`
                              : ''}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </section>
                </FieldView>
              </div>

              {conditions && (
                <section className="conditions-panel">
                  <h3>
                    {conditions.place}
                    {conditions.weather && (
                      <span className="cond-now">
                        {Math.round(conditions.weather.temperatureC)}&deg;C
                        <span className="muted"> · {conditions.weather.description}</span>
                      </span>
                    )}
                  </h3>

                  {conditions.forecast.length > 0 && (
                    <ul className="forecast">
                      {conditions.forecast.slice(0, 3).map((d, i) => (
                        <li key={d.date}>
                          <span className="fc-day">
                            {i === 0
                              ? 'Today'
                              : new Date(`${d.date}T12:00:00`).toLocaleDateString(undefined, {
                                  weekday: 'short',
                                })}
                          </span>
                          <span className="fc-temp">
                            {Math.round(d.maxC)}&deg; / {Math.round(d.minC)}&deg;
                          </span>
                          <span className="fc-desc">{d.description}</span>
                          {d.precipitationProbabilityPct != null && (
                            <span className="fc-precip">
                              {d.precipitationProbabilityPct}%
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Static and full-length: a headline you can actually finish
                      reading beats one that scrolls past half-formed. */}
                  <ul className="headlines">
                    {conditions.ticker
                      .filter((t) => t.kind === 'news' || t.kind === 'advisory')
                      .slice(0, 6)
                      .map((t, i) => (
                        <li key={i} className={t.kind === 'advisory' ? 'is-advisory' : undefined}>
                          {t.kind === 'advisory' && <span className="badge">ALERT</span>}
                          <span className="hl-text">{t.text}</span>
                          {t.source && <span className="hl-source">{t.source}</span>}
                        </li>
                      ))}
                  </ul>
                </section>
              )}

            </>
          )}
        </main>
      </div>
    </div>
  );
}
