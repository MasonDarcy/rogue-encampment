/**
 * Every tile in the game, on one page, at /tiles.
 *
 * A sweep sheet rather than a feature: thirty-five charms and finishes is more than
 * anybody can hold in their head, and the only way to see that one of them has gone
 * wrong — a missing style, a mark sitting over the letter, two that look the same —
 * is to put them side by side and look.
 *
 * Two things make it useful rather than decorative. It uses the *same* classes the
 * board uses, so what is on this page is exactly what is dealt in a game; a mock-up
 * with its own styles would sweep nothing. And the letters are fixed rather than
 * random, so the page looks identical on every visit and any difference between two
 * looks at it is a real change rather than a new shuffle.
 */

import {
  ABILITIES,
  CHARM_IDS,
  LETTER_VALUES,
  TILE_CHARMS,
  type CharmKind,
  type TileCharmId,
} from '@baseball/shared';

import { CharmHelpButton } from './CharmHelp.js';

/** Nine letters per charm, picked once and never again. */
const SAMPLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function lettersFor(id: string, count = 9): string[] {
  // A tiny hash, so each charm gets its own nine and gets them every time.
  let h = 2166136261;
  for (const ch of id) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  const out: string[] = [];
  for (let i = 0; i < count; i += 1) {
    h = Math.imul(h ^ (h >>> 13), 16777619);
    out.push(SAMPLE[(h >>> 0) % SAMPLE.length]!);
  }
  return out;
}

const GROUPS: { kind: CharmKind; title: string; note: string }[] = [
  {
    kind: 'boon',
    title: 'Boons',
    note: 'They can only help. Play them wherever they land.',
  },
  {
    kind: 'gamble',
    title: 'Gambles',
    note: 'They ask something of the word. Get it and they pay well; miss and they cost you.',
  },
  {
    kind: 'curse',
    title: 'Curses',
    note: 'They can only cost you. The decision is where to spend one, not whether.',
  },
  {
    kind: 'finish',
    title: 'Finishes',
    note: 'No rules, one to three points, and a great many of them.',
  },
];

const PARKED = CHARM_IDS.filter((id) => TILE_CHARMS[id].parked);

export function TileGallery() {
  return (
    <main className="tile-gallery">
      <header>
        <h1>Every tile</h1>
        <p>
          {CHARM_IDS.length - PARKED.length} charms and finishes in the bag, drawn with the
          same styles the board uses. Nine letters each, the same nine every time.
        </p>
      </header>

      {/* A plain tile first, as the thing everything else is a departure from. */}
      <section>
        <h2>Plain</h2>
        <p className="gallery-note">What most of the bag is.</p>
        <div className="gallery-row">
          <Tiles letters={lettersFor('plain')} />
        </div>
      </section>

      {GROUPS.map((group) => {
        // Parked tiles are shown on their own below. Left in their groups, a
        // "Boons" heading would sit over fifteen tiles nobody can draw.
        const ids = CHARM_IDS.filter((id) => TILE_CHARMS[id].kind === group.kind && !TILE_CHARMS[id].parked);
        if (ids.length === 0) return null;
        return (
          <section key={group.kind}>
            <h2>
              {group.title} <span className="gallery-count">{ids.length}</span>
            </h2>
            <p className="gallery-note">{group.note}</p>
            {ids.map((id) => (
              <article key={id} className="gallery-charm">
                <div className="gallery-what">
                  <strong>{TILE_CHARMS[id].name}</strong>
                  <span>
                    {TILE_CHARMS[id].blurb} <CharmHelpButton charm={id} />
                  </span>
                  {TILE_CHARMS[id].worth != null && (
                    <span className="gallery-worth">worth +{TILE_CHARMS[id].worth}</span>
                  )}
                </div>
                <div className="gallery-row">
                  <Tiles letters={lettersFor(id)} charm={id} />
                </div>
              </article>
            ))}
          </section>
        );
      })}

      {PARKED.length > 0 && (
        <section>
          <h2>
            Parked <span className="gallery-count">{PARKED.length}</span>
          </h2>
          <p className="gallery-note">
            Out of the bag for now. Kept so a game that already holds one still scores it.
          </p>
          {PARKED.map((id) => (
            <article key={id} className="gallery-charm">
              <div className="gallery-what">
                <strong>{TILE_CHARMS[id].name}</strong>
                <span>{TILE_CHARMS[id].blurb}</span>
              </div>
              <div className="gallery-row">
                <Tiles letters={lettersFor(id)} charm={id} />
              </div>
            </article>
          ))}
        </section>
      )}
      <section id="powers">
        <h2>
          Powers <span className="gallery-count">{Object.keys(ABILITIES).length}</span>
        </h2>
        <p className="gallery-note">
          One is dealt to each player when a game starts, never two the same. Each is used once, on your own
          turn, and none of them uses the turn up.
        </p>
        {Object.values(ABILITIES).map((power) => (
          <article key={power.id} className="gallery-charm">
            <div className="gallery-what">
              <strong>{power.name}</strong>
              <span>{power.blurb}</span>
            </div>
          </article>
        ))}
      </section>

    </main>
  );
}

/** The real tile, in both the sizes the game draws it at. */
function Tiles({ letters, charm }: { letters: string[]; charm?: TileCharmId }) {
  return (
    <>
      {letters.map((letter, i) => (
        <span key={i} className={`tile${charm ? ` is-charm-${charm}` : ''}`}>
          <span className="tile-letter">{letter}</span>
          <span className="tile-value">{LETTER_VALUES[letter]}</span>
        </span>
      ))}
      {/*
        And the small one a spectator sees. Its styles are a separate set of selectors,
        which is exactly how they came to be missing once — so they are swept too.
      */}
      <span className="gallery-small">
        {letters.slice(0, 4).map((letter, i) => (
          <span key={i} className={`seat-tile${charm ? ` is-charm-${charm}` : ''}`}>
            {letter}
          </span>
        ))}
      </span>
    </>
  );
}
