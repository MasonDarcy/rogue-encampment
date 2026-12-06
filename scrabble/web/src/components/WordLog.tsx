/**
 * What has been played, and what it means.
 *
 * The log sits on the grass to the left of the board and the definition to the
 * right, both in space that was empty. Clicking a word looks it up; the most recent
 * word is selected by default, so the panel is never blank while a game is going
 * and nobody has to discover that the words are clickable to get any use from it.
 *
 * Definitions come from the server, which proxies and caches them. A word can be
 * perfectly legal Scrabble and absent from an ordinary dictionary, so "no entry" is
 * a normal answer here and is worded as one rather than as an error.
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { ScrabbleMove, WordFormed } from '@baseball/shared';
import { GRAMMAR_CHARMS, TILE_CHARMS, abilityNote, characterById } from '@baseball/shared';

import { CharacterSprite } from './CharacterSprite.js';

interface Sense {
  partOfSpeech: string;
  definition: string;
}

/** Where a hovered word's receipt is showing, and for which word. */
interface Pop {
  move: ScrabbleMove;
  word: WordFormed;
  x: number;
  y: number;
  /** True when the card opens upward because the word is low on the screen. */
  above: boolean;
}

/** The word multiplier's causes, spoken: "double word square", "the ember charm". */
function multSources(word: WordFormed): string[] {
  const out: string[] = [];
  for (const p of word.parts ?? []) {
    if (p.premium === 'D' || p.premium === '*') out.push('double word square');
    else if (p.premium === 'T') out.push('triple word square');
    else if (p.premium === 'Q') out.push('quadruple word square');
    else if (p.premium === 'H') out.push('half word square');
    if (p.charm === 'sealed') out.push('the sealed charm');
    else if (p.charm === 'ember') out.push('the ember charm');
  }
  return out;
}

const chipClass = (p: NonNullable<WordFormed['parts']>[number]): string =>
  [
    'pop-chip',
    p.charm ? `tile is-charm-${p.charm}` : '',
    p.premium === 'd' ? 'is-dl' : '',
    p.premium === 't' ? 'is-tl' : '',
    p.premium === 'D' || p.premium === '*' ? 'is-dw' : '',
    p.premium === 'T' ? 'is-tw' : '',
    p.premium === 'q' ? 'is-ql' : '',
    p.premium === 'Q' ? 'is-qw' : '',
    p.premium === 'h' ? 'is-hl' : '',
    p.premium === 'H' ? 'is-hw' : '',
    p.blank ? 'is-blank' : '',
  ]
    .filter(Boolean)
    .join(' ');

export function WordLog({
  history,
  selected,
  onSelect,
}: {
  history: ScrabbleMove[];
  selected: string | null;
  onSelect: (word: string) => void;
}) {
  const recent = [...history].reverse();
  const [pop, setPop] = useState<Pop | null>(null);

  /*
   * The receipt card. Hover shows it and focus shows it, which quietly makes
   * it work on a tablet too: tapping a word focuses the button, so the same
   * tap that looks a word up also opens its arithmetic.
   */
  const showPop = (move: ScrabbleMove, wordText: string, el: HTMLElement): void => {
    const word = move.detail?.words.find((w) => w.word === wordText && w.parts);
    if (!word) return;
    const r = el.getBoundingClientRect();
    const above = r.bottom > window.innerHeight - 260;
    setPop({
      move,
      word,
      x: Math.max(8, Math.min(r.left, window.innerWidth - 300)),
      y: above ? r.top - 8 : r.bottom + 8,
      above,
    });
  };

  return (
    <div className="word-log" aria-label="Moves played">
      <h4>Played</h4>
      {recent.length === 0 && <p className="log-empty">Nothing yet.</p>}
      <ol>
        {recent.map((move, i) => (
          <li key={`${move.at}-${i}`}>
            <CharacterSprite character={move.character} size={16} className="log-sprite" />
            {move.kind === 'play' ? (
              <>
                <span className="log-words">
                  {move.words.map((word, w) => (
                    <button
                      key={`${word}-${w}`}
                      type="button"
                      className={word === selected ? 'log-word is-selected' : 'log-word'}
                      onClick={() => onSelect(word)}
                      onMouseEnter={(e) => showPop(move, word, e.currentTarget)}
                      onMouseLeave={() => setPop(null)}
                      onFocus={(e) => showPop(move, word, e.currentTarget)}
                      onBlur={() => setPop(null)}
                      /*
                       * No `title`: the browser's own tooltip drew straight over
                       * the score card this hover exists to open. The hint moves
                       * to the label, which says the same thing to a screen
                       * reader and paints nothing.
                       */
                      aria-label={`${word} — look up its meaning`}
                    >
                      {word}
                    </button>
                  ))}
                </span>
                {/* A charm fired in this play; the log glints about it. */}
                {move.charms && move.charms.length > 0 && (
                  <span className="log-charm" title="A charmed tile was played">
                    ✦
                  </span>
                )}
                <span className="log-score">{move.score}</span>
              </>
            ) : move.kind === 'ability' ? (
              <>
                {/* A power that scored or struck: what it was, and to whom. */}
                <span className="log-note">{abilityNote(move, (c) => characterById(c)?.label ?? c).replace(/ for -?\d+$|, [+-]?\d+$/, '')}</span>
                <span className="log-score">{move.score}</span>
              </>
            ) : (
              <span className="log-note">
                {move.kind === 'pass' ? (move.struckOut ? 'three misses' : move.conceded ? 'passed, conceded' : 'passed') : 'swapped'}
              </span>
            )}
          </li>
        ))}
      </ol>

      {/*
        Through a portal: the lawn's columns form a stacking context pinned at
        z-index 1, and the sticky rack sits above the whole thing at 6 — a
        card rendered in place loses that fight no matter what its own z says.
      */}
      {pop && createPortal(<ScorePop pop={pop} />, document.body)}
    </div>
  );
}

/** A signed number for the ledger: "+20", "−8", "0". */
const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

/** The word multiplier, spoken: "× 2 · double word square". */
const multLabel = (word: WordFormed): string => {
  const m = word.multiplier ?? 1;
  const times = Number.isInteger(m) ? String(m) : m.toFixed(1);
  const why = multSources(word);
  return `× ${times}${why.length ? ` · ${why.join(', ')}` : ''}`;
};

/**
 * The receipt: how one word came to be worth what it was, and how the move added up.
 *
 * A ledger, top to bottom. The hovered word first: a chip per tile showing the points
 * it gave (coloured like the square it sat on or the charm it carried), the letters'
 * sum, the word multiplier and why, and the word's score. Then the other words the
 * move made, each with its score. Then the charms: each with the tile it was on, the
 * word it judged and why it paid or cost — a charm in two words has a line for each.
 * Then the fifty for all seven tiles. And the move's total at the foot, which always
 * equals the number in the log, both written by the same scoring pass.
 */
/** The premium squares by name, for a Wordsmith receipt's line of flat points. */
const SQUARE_SAID: Record<string, string> = {
  d: 'double letter',
  t: 'triple letter',
  q: 'quad letter',
  h: 'half letter',
  D: 'double word',
  '*': 'the star',
  T: 'triple word',
  Q: 'quad word',
  H: 'half word',
};

/** How unusual a Wordsmith word counted as, by its multiplier (rarityOf in the shared module). */
const RARITY_SAID: Record<number, string> = { 1: 'a common word', 1.15: 'a familiar word', 1.3: 'an uncommon word', 1.5: 'a rare word' };

/**
 * A Wordsmith word's receipt: what its length, rarity, hard letters and easy endings were
 * worth, and how much of it the player laid. In place of the letters' sum, which counts
 * for nothing in this mode.
 */
function SmithRows({ word }: { word: WordFormed }) {
  const s = word.smith!;
  if (s.hook) {
    return (
      <div className="pop-row">
        <dt>
          {s.onto ? `only added to ${s.onto}` : `${s.softLetter ? `a ${s.softLetter}` : 'an S'} hooked onto ${s.stem}`}
        </dt>
        <dd>{Math.round(s.value)}</dd>
      </div>
    );
  }
  const n = s.stem.length;
  return (
    <>
      {s.changed && (
        <div className="pop-row is-gain">
          <dt>
            turned {s.onto} into a new word
          </dt>
          <dd>counts whole</dd>
        </div>
      )}
      <div className="pop-row">
        <dt>{s.stem === word.word ? `${n} letters long` : `${s.stem}, ${n} letters long`}</dt>
        <dd>{s.length}</dd>
      </div>
      <div className={`pop-row${s.rarity > 1 ? ' is-gain' : ''}`}>
        <dt>{RARITY_SAID[s.rarity] ?? 'rarity'}</dt>
        <dd>× {s.rarity}</dd>
      </div>
      {s.hard > 0 && (
        <div className="pop-row is-gain">
          <dt>hard letters ({[...s.stem].filter((c) => 'JQXZKV'.includes(c)).join(' ')})</dt>
          <dd>+{s.hard}</dd>
        </div>
      )}
      {s.easy > 0 && (
        <div className="pop-row">
          <dt>
            {s.easy} easy letter{s.easy === 1 ? '' : 's'} on {s.stem}
          </dt>
          <dd>+{s.easy}</dd>
        </div>
      )}
      {s.soft !== undefined && (
        <div className="pop-row">
          <dt>
            a {s.softLetter} on {s.stem}
          </dt>
          <dd>+{Math.round(s.soft * 10) / 10}</dd>
        </div>
      )}
      {s.laid !== undefined && s.built < 1 && (
        <div className="pop-row is-cost">
          <dt>
            you laid {s.laid} of {word.word.length}
          </dt>
          <dd>× {s.built.toFixed(2)}</dd>
        </div>
      )}
    </>
  );
}

function ScorePop({ pop }: { pop: Pop }) {
  const { move, word } = pop;
  const detail = move.detail!;
  const others = detail.words.filter((w) => w !== word);
  const letters = (word.parts ?? []).reduce((sum, p) => sum + p.value, 0);
  const multiplied = (word.multiplier ?? 1) !== 1;
  const charmName = (id: string): string => (TILE_CHARMS as Record<string, { name: string }>)[id]?.name ?? id;
  // Older moves carry no reason; a grammar charm's nothing is the one that needs one.
  // A charm about the play rather than a word says what it does instead.
  const reason = (f: (typeof detail.flats)[number]): string | undefined =>
    f.why ??
    (f.amount === 0 && GRAMMAR_CHARMS.includes(f.charm)
      ? 'not in the grammar list'
      : (TILE_CHARMS as Record<string, { blurb?: string }>)[f.charm]?.blurb);

  return (
    <div
      className="score-pop"
      style={{
        left: pop.x,
        top: pop.y,
        transform: pop.above ? 'translateY(-100%)' : undefined,
      }}
      role="tooltip"
    >
      <div className="pop-word">
        <strong>{word.word}</strong>
        <span className="pop-word-score">{word.score}</span>
      </div>
      <div className="pop-chips">
        {(word.parts ?? []).map((p, i) => (
          <span key={i} className={chipClass(p)} title={p.blank ? 'a blank — worth nothing' : undefined}>
            <span className="pop-chip-letter">{p.letter}</span>
            {!word.smith && <span className="pop-chip-value">{p.value}</span>}
          </span>
        ))}
      </div>
      <dl className="pop-ledger">
        {word.smith ? (
          <SmithRows word={word} />
        ) : (
          <div className="pop-row">
            <dt>letters</dt>
            <dd>{letters}</dd>
          </div>
        )}
        {multiplied && (
          <div className="pop-row">
            <dt>{multLabel(word)}</dt>
            <dd>{word.score}</dd>
          </div>
        )}
      </dl>

      {(others.length > 0 || detail.flats.length > 0 || detail.bingo > 0 || (detail.opening?.bonus ?? 0) > 0 || detail.squarePoints) && (
        <>
          {others.length > 0 && (
            <dl className="pop-ledger pop-section">
              <div className="pop-head">also made</div>
              {others.map((w, i) => (
                <div key={i} className="pop-row">
                  <dt>{w.word}</dt>
                  <dd>{signed(w.score)}</dd>
                </div>
              ))}
            </dl>
          )}
          {detail.flats.length > 0 && (
            <dl className="pop-ledger pop-section">
              <div className="pop-head">charms</div>
              {detail.flats.map((f, i) => (
                <div key={i} className={`pop-row${f.amount < 0 ? ' is-cost' : f.amount > 0 ? ' is-gain' : ''}`}>
                  <dt>
                    <span className="pop-charm">
                      {charmName(f.charm)} {f.letter}
                    </span>
                    {(f.word || reason(f)) && (
                      <span className="pop-why">
                        {f.word && <>{f.word}</>}
                        {f.word && reason(f) && ': '}
                        {reason(f)}
                      </span>
                    )}
                  </dt>
                  <dd>{signed(f.amount)}</dd>
                </div>
              ))}
            </dl>
          )}
          {detail.squarePoints && (
            <dl className="pop-ledger pop-section">
              <div className={`pop-row${detail.squarePoints.points < 0 ? ' is-cost' : ' is-gain'}`}>
                <dt>
                  {detail.squarePoints.squares
                    .map((code) => SQUARE_SAID[code] ?? code)
                    .join(', ')}
                </dt>
                <dd>{signed(detail.squarePoints.points)}</dd>
              </div>
            </dl>
          )}
          {detail.opening && detail.opening.bonus > 0 && (
            <dl className="pop-ledger pop-section">
              <div className="pop-head">opening up the board</div>
              <div className="pop-row is-gain">
                <dt>
                  opened {detail.opening.gained} squares; {detail.opening.laid} tile
                  {detail.opening.laid === 1 ? '' : 's'} usually open {Math.max(0, Math.round(detail.opening.usual))}
                </dt>
                <dd>{signed(detail.opening.bonus)}</dd>
              </div>
            </dl>
          )}
          {detail.bingo > 0 && (
            <dl className="pop-ledger pop-section">
              <div className="pop-row is-gain">
                <dt>all seven tiles</dt>
                <dd>{signed(detail.bingo)}</dd>
              </div>
            </dl>
          )}
          <div className="pop-row pop-total">
            <dt>move total</dt>
            <dd>{move.score}</dd>
          </div>
        </>
      )}
    </div>
  );
}

export function Definition({ word }: { word: string | null }) {
  const [senses, setSenses] = useState<Sense[] | null>(null);
  const [etymology, setEtymology] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  /** Guards against an earlier lookup landing after a later one. */
  const wantedRef = useRef<string | null>(null);

  useEffect(() => {
    wantedRef.current = word;
    if (!word) {
      setSenses(null);
      return;
    }

    setLoading(true);
    setEtymology(null);
    fetch(`/api/scrabble/define?word=${encodeURIComponent(word)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { senses: Sense[]; etymology?: string }) => {
        // Ignore anything that is no longer the word being asked about.
        if (wantedRef.current === word) {
          setSenses(d.senses);
          setEtymology(d.etymology ?? null);
        }
      })
      .catch(() => {
        if (wantedRef.current === word) {
          setSenses([]);
          setEtymology(null);
        }
      })
      .finally(() => {
        if (wantedRef.current === word) setLoading(false);
      });
  }, [word]);

  if (!word) {
    return (
      <div className="definition" aria-live="polite">
        <h4>Meaning</h4>
        <p className="log-empty">Tap a word in the log.</p>
      </div>
    );
  }

  return (
    <div className="definition" aria-live="polite">
      <h4>{word}</h4>
      {loading && <p className="log-empty">Looking it up…</p>}

      {/*
        Nothing at all, from either dictionary. Said plainly rather than left blank:
        an empty panel looks like something broke, and the honest answer is that two
        sources were asked and neither had it. What is never done here is invent one.
      */}
      {!loading && senses?.length === 0 && !etymology && (
        <p className="log-empty">
          Neither dictionary has it. That happens with a Scrabble list — plenty of
          words are legal and absent from anything that defines them.
        </p>
      )}

      {!loading &&
        senses?.map((sense, i) => (
          <p key={i} className="sense">
            {sense.partOfSpeech && <em>{sense.partOfSpeech}</em>}
            {sense.definition}
          </p>
        ))}

      {/* Where the word came from, which is usually the better half of looking it up. */}
      {!loading && etymology && (
        <p className="etymology">
          <em>origin</em>
          {etymology}
        </p>
      )}
    </div>
  );
}
