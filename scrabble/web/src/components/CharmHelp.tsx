/**
 * The [?] beside a charm, and the card it opens: exactly how that charm works, with
 * worked examples scored by the game's own scorer. See lib/charm-help.ts for the words.
 *
 * A dialog rather than a hover tooltip. The explanation runs to a screen, it has to work
 * on a tablet where nothing hovers, and a dialog gives Escape, a backdrop to tap away,
 * and focus handling for nothing.
 */

import { useEffect, useRef, useState } from 'react';

import { LETTER_VALUES, SMITH_CHARMS, TILE_CHARMS, devourBonus, type Premium, type TileCharmId } from '@baseball/shared';

import { ALWAYS, charmHelp, runExample, type HelpExample } from '../lib/charm-help.js';

const KIND: Record<string, string> = {
  gamble: 'A gamble: it can pay or cost, depending on how you play it.',
  curse: 'A curse: it only ever costs. The skill is spending it cheaply.',
  finish: 'A finish: a small bonus, and nothing to think about.',
  boon: 'A boon: it only ever helps.',
};

/** What a premium square is called on an example tile. */
const SQUARE: Partial<Record<Premium, string>> = {
  d: 'DL', t: 'TL', D: 'DW', T: 'TW', '*': '★', q: 'QL', Q: 'QW', h: '½L', H: '½W',
};

const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const times = (m: number): string => (m === 0.5 ? '½' : m === 0.25 ? '¼' : String(m));

function Example({ charm, example }: { charm: string; example: HelpExample }) {
  const { check, cells } = runExample(charm, example);
  return (
    <figure className="charm-help-example">
      <figcaption>{example.note}</figcaption>
      <div className="charm-help-word" aria-hidden="true">
        {cells.map((cell, i) => (
          <span
            key={i}
            className={[
              'tile',
              'charm-mini',
              cell.charm ? `is-charm-${charm}` : '',
              cell.old ? 'is-old' : '',
              cell.blank ? 'is-blank' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className="tile-letter">{cell.letter}</span>
            <span className="tile-value">{cell.blank ? 0 : LETTER_VALUES[cell.letter]}</span>
            {SQUARE[cell.premium] && <span className="charm-help-square">{SQUARE[cell.premium]}</span>}
          </span>
        ))}
        {example.down && <span className="charm-help-dir">played downwards</span>}
      </div>
      {check.ok ? (
        <ul className="charm-help-sum">
          {check.words.map((word, i) => {
            const letters = (word.parts ?? []).reduce((sum, p) => sum + p.value, 0);
            const multiplier = word.multiplier ?? 1;
            return (
              <li key={`w${i}`}>
                <span>{word.word}</span>
                <span>
                  {multiplier === 1 ? letters : `${letters} × ${times(multiplier)} = ${word.score}`}
                </span>
              </li>
            );
          })}
          {check.flats.map((flat, i) => (
            <li key={`f${i}`} className={flat.amount < 0 ? 'is-cost' : flat.amount > 0 ? 'is-gain' : ''}>
              <span>{TILE_CHARMS[flat.charm as TileCharmId]?.name ?? flat.charm}</span>
              <span>{signed(flat.amount)}</span>
            </li>
          ))}
          {check.bingo > 0 && (
            <li>
              <span>Bingo</span>
              <span>+{check.bingo}</span>
            </li>
          )}
          <li className="charm-help-total">
            <span>Total</span>
            <span>{check.score < 0 ? `−${-check.score}` : check.score}</span>
          </li>
        </ul>
      ) : (
        <p className="muted">{check.error}</p>
      )}
    </figure>
  );
}

function CharmHelpCard({ charm, letter, smith, onClose }: { charm: string; letter?: string; smith?: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const info = TILE_CHARMS[charm as TileCharmId]!;
  const help = charmHelp(charm);
  // In a Wordsmith game the classic numbers and worked examples would be wrong.
  const smithCharm = smith ? SMITH_CHARMS[charm] : undefined;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="charm-help"
      aria-labelledby="charm-help-title"
      onClose={onClose}
      // A tap on the backdrop lands on the dialog itself, not on the card inside it.
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="charm-help-card">
        <header className="charm-help-head">
          <span className={`tile charm-mini is-charm-${charm}`} aria-hidden="true">
            <span className="tile-letter">{letter && letter !== '?' ? letter : ''}</span>
          </span>
          <div>
            <h3 id="charm-help-title">{info.name}</h3>
            <p className="charm-help-kind">{KIND[info.kind]}</p>
          </div>
          <button type="button" className="charm-help-close" onClick={() => ref.current?.close()} aria-label="Close">
            ×
          </button>
        </header>
        <p className="charm-help-blurb">{smithCharm?.blurb ?? info.blurb}</p>

        {smithCharm ? (
          <>
            <h4>In a Wordsmith game</h4>
            <dl className="charm-help-ladder">
              {smithCharm.ladder.map(([points, said]) => (
                <div key={said}>
                  <dt>{points > 0 ? `+${points}` : points < 0 ? `−${-points}` : '0'}</dt>
                  <dd>{said}</dd>
                </div>
              ))}
            </dl>
            <p className="charm-help-aside">If the tile is in two words, each of them is judged, and both count.</p>
          </>
        ) : help ? (
          <>
            <h4>Exactly how it works</h4>
            <ul className="charm-help-rules">
              {help.rules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
            <h4>Examples</h4>
            <p className="charm-help-aside">
              Scored by the game itself, on a board with no premium squares unless the example shows one.
            </p>
            {help.examples.map((example, i) => (
              <Example key={i} charm={charm} example={example} />
            ))}
          </>
        ) : (
          <p className="muted">This tile is no longer dealt into new games, so it has no worked examples.</p>
        )}

        {!smithCharm && (
        <>
        <p className="charm-help-aside">
          {devourBonus(charm) > 0
            ? `If the fox eats this tile, it is worth its letter plus ${devourBonus(charm)}: half of what this charm pays at its best.`
            : 'If the fox eats this tile, it is worth its letter alone: a curse pays nothing, even eaten.'}
        </p>

        <h4>For every charm</h4>
        <ul className="charm-help-rules">
          {ALWAYS.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        </>
        )}
      </div>
    </dialog>
  );
}

/** The [?] button. Opens the card; stops the tap from reaching the tile or rack underneath. */
export function CharmHelpButton({ charm, letter, smith }: { charm: string; letter?: string; smith?: boolean }) {
  const [open, setOpen] = useState(false);
  const info = TILE_CHARMS[charm as TileCharmId];
  if (!info) return null;
  return (
    <>
      <button
        type="button"
        className="charm-help-btn"
        aria-label={`How ${info.name} works`}
        title={`How ${info.name} works`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
      >
        ?
      </button>
      {open && <CharmHelpCard charm={charm} letter={letter} smith={smith} onClose={() => setOpen(false)} />}
    </>
  );
}
