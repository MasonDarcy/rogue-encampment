/**
 * Scrabble records, at /stats for the family's table and /friends/stats for the
 * friends'.
 *
 * One table's games at a time. The two tables are separate competitions with
 * different people at them, so a leaderboard holding both would rank players
 * against opponents they have never sat down with.
 *
 * Every game that has ended, and what they add up to: who wins, who plays the long
 * words, who beats whom. The numbers are worked out on the server from the games
 * themselves (shared/scrabble-stats.ts); this page only lays them out.
 *
 * Mostly tables, on purpose. These are numbers people compare along a row ("who has the
 * best average?") and look things up in ("what did I score that time?"), which is what
 * a table is for. A chart per statistic would say less and take a screen each. The one
 * chart is a game's own score graph, the same one the table shows during play, drawn
 * when that game is opened.
 */

import { useEffect, useState } from 'react';

import {
  TABLE_NAMES,
  type ArchivedScrabbleGame,
  type ScrabbleCharacterRecord,
  type ScrabbleGameSummary,
  type ScrabbleSeat,
  type ScrabbleStats,
  type TableId,
} from '@baseball/shared';

import { CharacterSprite } from './CharacterSprite.js';
import { ScoreGraph } from './ScoreGraph.js';
import { Definition, WordLog } from './WordLog.js';

const day = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

const percent = (wins: number, games: number): string =>
  games > 0 ? `${Math.round((wins / games) * 100)}%` : '–';

function Who({ character, name, size = 18 }: { character: string; name: string; size?: number }) {
  return (
    <span className="records-who">
      <CharacterSprite character={character} size={size} />
      {name}
    </span>
  );
}

export function ScrabbleRecords({ table = 'a' }: { table?: TableId }) {
  const [stats, setStats] = useState<ScrabbleStats | null>(null);
  const [failed, setFailed] = useState(false);
  // `?game=<id>` opens that game, so one can be linked to from anywhere.
  const [open, setOpen] = useState<string | null>(() => new URLSearchParams(window.location.search).get('game'));

  useEffect(() => {
    document.title = table === 'b' ? 'Scrabble records · friends' : 'Scrabble records';
    fetch(`/api/scrabble/stats?table=${table}`)
      .then((r) => (r.ok ? (r.json() as Promise<ScrabbleStats>) : Promise.reject(new Error(String(r.status)))))
      .then(setStats)
      .catch(() => setFailed(true));
  }, [table]);

  const total = stats ? stats.finished + stats.unfinished : 0;

  return (
    <main className="records">
      <header className="records-head">
        <div>
          <h1>{TABLE_NAMES[table]} records</h1>
          <p>
            {stats === null
              ? failed
                ? 'The records could not be loaded. Try again in a moment.'
                : 'Adding up the games…'
              : total === 0
                ? 'No games on record yet.'
                : `${stats.finished} finished game${stats.finished === 1 ? '' : 's'}` +
                  `${stats.unfinished ? ` and ${stats.unfinished} left unfinished` : ''} since ${day(stats.since)}.`}
          </p>
        </div>
        <a className="records-back" href={table === 'b' ? '/friends' : '/'}>
          Back to the table
        </a>
      </header>

      {stats && total === 0 && (
        <p className="records-empty">
          A game goes on the record when it ends, or when a table is reset part way through.
          Every game from here on is kept.
        </p>
      )}

      {stats && total > 0 && (
        <>
          <RecordTiles stats={stats} />
          <Players characters={stats.characters} />
          <HeadToHead stats={stats} />
          <section aria-labelledby="records-games">
            <h2 id="records-games">Games</h2>
            <ol className="records-games">
              {stats.games.map((game) => (
                <GameRow
                  key={game.id}
                  game={game}
                  open={open === game.id}
                  onToggle={() => setOpen(open === game.id ? null : game.id)}
                />
              ))}
            </ol>
          </section>
        </>
      )}
    </main>
  );
}

/** The four records worth a headline, each with who holds it. */
function RecordTiles({ stats }: { stats: ScrabbleStats }) {
  const { highestGame, bestMove, longestWord, biggestWin } = stats.records;
  const tiles: Array<{ label: string; value: string; who: { character: string; name: string }; note: string }> = [];
  if (highestGame) tiles.push({ label: 'Highest game', value: String(highestGame.score), who: highestGame, note: day(highestGame.at) });
  if (bestMove) tiles.push({ label: 'Best single play', value: String(bestMove.score), who: bestMove, note: bestMove.word });
  if (longestWord) {
    tiles.push({ label: 'Longest word', value: longestWord.word, who: longestWord, note: `${longestWord.word.length} letters` });
  }
  if (biggestWin) tiles.push({ label: 'Biggest win', value: `+${biggestWin.margin}`, who: biggestWin, note: `over ${biggestWin.over}` });
  if (tiles.length === 0) return null;

  return (
    <section aria-labelledby="records-best">
      <h2 id="records-best">Records</h2>
      <div className="records-tiles">
        {tiles.map((tile) => (
          <div className="records-tile" key={tile.label}>
            <span className="records-tile-label">{tile.label}</span>
            <span className={tile.value.length > 6 ? 'records-tile-value is-word' : 'records-tile-value'}>{tile.value}</span>
            <span className="records-tile-who">
              <Who character={tile.who.character} name={tile.who.name} size={16} />
              <span className="records-quiet">· {tile.note}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** One row per piece that has played, most wins first. */
function Players({ characters }: { characters: ScrabbleCharacterRecord[] }) {
  return (
    <section aria-labelledby="records-players">
      <h2 id="records-players">Players</h2>
      <div className="records-scroll">
        <table className="records-table">
          <thead>
            <tr>
              <th scope="col">Player</th>
              <th scope="col">Played</th>
              <th scope="col">Won</th>
              <th scope="col">Win rate</th>
              <th scope="col">Average</th>
              <th scope="col">Best game</th>
              <th scope="col">Best play</th>
              <th scope="col">Per play</th>
              <th scope="col">Bingos</th>
              <th scope="col">Longest word</th>
              <th scope="col">Two-letter plays</th>
              <th scope="col">Charms</th>
            </tr>
          </thead>
          <tbody>
            {characters.map((c) => (
              <tr key={c.character}>
                <th scope="row">
                  <Who character={c.character} name={c.name} />
                </th>
                <td>{c.games}</td>
                <td>
                  {c.wins}
                  {c.ties > 0 && <span className="records-quiet"> +{c.ties} tied</span>}
                </td>
                <td>{percent(c.wins, c.games)}</td>
                <td>{c.averageScore ?? '–'}</td>
                <td>{c.bestGame?.score ?? '–'}</td>
                <td>
                  {c.bestMove ? (
                    <>
                      {c.bestMove.word} <b>{c.bestMove.score}</b>
                    </>
                  ) : (
                    '–'
                  )}
                </td>
                <td>{c.averageMove ?? '–'}</td>
                <td>{c.bingos}</td>
                <td>{c.longestWord?.word ?? '–'}</td>
                <td>{c.twoLetterPlays}</td>
                <td>{c.charmsFired}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Wins and losses for every pair that has shared a finished game. */
function HeadToHead({ stats }: { stats: ScrabbleStats }) {
  const people = stats.characters.filter((c) => c.games > 0);
  if (people.length < 2 || stats.headToHead.length === 0) return null;
  const pair = (a: string, b: string) => stats.headToHead.find((h) => h.character === a && h.opponent === b);

  return (
    <section aria-labelledby="records-h2h">
      <h2 id="records-h2h">Head to head</h2>
      <div className="records-scroll">
        <table className="records-table records-h2h">
          <caption className="records-caption">
            Each row&rsquo;s wins and losses against each column, in finished games they both played.
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="records-hidden">Player</span>
              </th>
              {people.map((p) => (
                <th scope="col" key={p.character}>
                  <Who character={p.character} name={p.name} size={16} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map((row) => (
              <tr key={row.character}>
                <th scope="row">
                  <Who character={row.character} name={row.name} />
                </th>
                {people.map((col) => {
                  if (col.character === row.character) {
                    return (
                      <td key={col.character} className="records-quiet" aria-label="Same player">
                        ·
                      </td>
                    );
                  }
                  const h = pair(row.character, col.character);
                  return (
                    <td key={col.character}>
                      {h ? (
                        <>
                          {h.wins}–{h.losses}
                          {h.ties > 0 && <span className="records-quiet"> ({h.ties} tied)</span>}
                        </>
                      ) : (
                        <span className="records-quiet">–</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function GameRow({ game, open, onToggle }: { game: ScrabbleGameSummary; open: boolean; onToggle: () => void }) {
  const leaders = game.seats.filter((s) => s.place === 1).length;
  return (
    <li className="records-game">
      <button type="button" className="records-game-row" aria-expanded={open} onClick={onToggle}>
        <span className="records-game-when">{day(game.endedAt)}</span>
        <span className="records-game-seats">
          {game.seats.map((s) => (
            <span key={s.character}>
              <CharacterSprite character={s.character} size={16} />
              {s.name} <b>{s.score}</b>
              {game.finished && s.place === 1 && (
                <span className="records-won">{leaders > 1 ? 'tied' : 'won'}</span>
              )}
            </span>
          ))}
        </span>
        <span className="records-game-note">
          {game.finished ? `${game.turns} turns` : `Unfinished: reset after ${game.turns} turns`}
          {game.topWord ? ` · best play ${game.topWord.word} for ${game.topWord.score}` : ''}
        </span>
      </button>
      {open && <GameDetail id={game.id} />}
    </li>
  );
}

/** One game, opened: its score graph, every move, and the board as it was left. */
function GameDetail({ id }: { id: string }) {
  const [game, setGame] = useState<ArchivedScrabbleGame | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/api/scrabble/games/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? (r.json() as Promise<ArchivedScrabbleGame>) : Promise.reject(new Error(String(r.status)))))
      .then((g) => {
        if (live) setGame(g);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [id]);

  if (failed || !game) {
    return (
      <div className="records-detail">
        <p>{failed ? 'This game could not be loaded.' : 'Opening the game…'}</p>
      </div>
    );
  }

  // The graph draws seats as the live table has them; a finished game has nobody connected.
  const seats: ScrabbleSeat[] = game.seats.map((s) => ({
    character: s.character,
    name: s.name,
    score: s.score,
    tiles: 0,
    connected: false,
    words: s.words,
    best: s.best,
    barren: s.barren,
  }));

  return (
    <div className="records-detail">
      {game.endedBecause && <p>{game.endedBecause}</p>}
      <div className="records-detail-graph">
        <ScoreGraph seats={seats} scores={game.scores} />
      </div>
      <div className="records-detail-log">
        <WordLog history={game.history} selected={picked} onSelect={setPicked} />
        {picked && <Definition word={picked} />}
      </div>
      <div className="records-board" role="img" aria-label="The board as the game was left">
        {game.board.map((tile, i) => (
          <span key={i} className={tile ? (tile.blank ? 'is-tile is-blank' : 'is-tile') : undefined}>
            {tile?.letter ?? ''}
          </span>
        ))}
      </div>
    </div>
  );
}
