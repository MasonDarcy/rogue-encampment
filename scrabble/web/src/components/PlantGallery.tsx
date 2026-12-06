/**
 * Every plant that can grow, and what grows it, at /plants.
 *
 * The beds under the board are grown from the words rather than from the score, which
 * is a nice idea and an invisible one: nobody can tell from a garden that a thistle
 * means somebody played a Z. This is the key, laid out — every species, drawn the way
 * the beds draw it, beside the rule in plain words.
 *
 * The rules are shown in the order they are applied, because the order *is* part of
 * the rule: a Dutch word carrying a Z is a tulip and not a thistle, and a page that
 * listed them alphabetically would quietly imply otherwise.
 */

import { PlantArt } from './PlantArt.js';
import { SPECIES_BY_ID, SPECIES_IDS, speciesFor, type Plant } from '../lib/plants.js';

/** The same words in every visit, so the page is a control rather than a shuffle. */
const EXAMPLES: Record<string, { word: string; parts?: string; lang?: string }> = {
  oak: { word: 'GRANITE', parts: 'n' },
  maple: { word: 'FARM', parts: 'nv' },
  bindweed: { word: 'RUN', parts: 'v' },
  hop: { word: 'PRESUME', parts: 'v' },
  peony: { word: 'QUICK', parts: 'a' },
  fern: { word: 'SOON', parts: 'r' },
  tulip: { word: 'HUIS', lang: 'nl' },
  edelweiss: { word: 'HAUS', lang: 'de' },
  lavender: { word: 'MAISON', lang: 'fr' },
  sunflower: { word: 'CASA', lang: 'es' },
  cypress: { word: 'CIELO', lang: 'it' },
  sampaguita: { word: 'SALAMAT', lang: 'tl' },
  thistle: { word: 'QUARTZ', parts: 'n' },
  bramble: { word: 'LETTER', parts: 'n' },
  clover: { word: 'LEVEL', parts: 'an' },
  daisy: { word: 'ZA' },
};

export function PlantGallery() {
  return (
    <main className="tile-gallery">
      <header>
        <h1>Every plant</h1>
        <p>
          What grows in a garden is decided by the words, not the score. {SPECIES_IDS.length}{' '}
          species, in the order the rules are tried — the first that fits is what comes up.
        </p>
      </header>

      <section>
        {SPECIES_IDS.map((id) => {
          const species = SPECIES_BY_ID[id]!;
          const example = EXAMPLES[id] ?? { word: 'WORD' };

          /*
           * Drawn at three vigours, because that is the other half of the mapping: the
           * word decides the species and the score decides how well it is doing. A page
           * showing one specimen would suggest the score does nothing.
           */
          const specimens: Plant[] = [0.35, 0.7, 1].map((vigour) => ({
            species,
            word: example.word,
            vigour,
            gained: Math.round(vigour * 30),
            length: example.word.length,
            turn: 0,
          }));

          const check = speciesFor(example);
          return (
            <article key={id} className="gallery-charm plant-row">
              <div className="gallery-what">
                <strong>{species.name}</strong>
                <span>{species.because}</span>
                {check.id !== id && (
                  /*
                   * The example does not actually grow this. Shown rather than hidden:
                   * it means the catalogue and the rules disagree, which is exactly the
                   * thing this page exists to make visible.
                   */
                  <span className="plant-wrong">example grows {check.name} instead</span>
                )}
              </div>
              <svg viewBox="0 0 200 84" className="plant-specimen" aria-hidden="true">
                <rect x={0} y={72} width={200} height={12} fill="#4a3a26" />
                {specimens.map((plant, i) => (
                  <PlantArt key={i} plant={plant} x={40 + i * 60} baseY={72} scale={1.15} />
                ))}
              </svg>
              <p className="plant-example">
                from <strong>{example.word}</strong>
                {example.lang ? ` played in ${example.lang.toUpperCase()}` : ''}
                {example.parts ? ` · ${example.parts}` : ''}
              </p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
