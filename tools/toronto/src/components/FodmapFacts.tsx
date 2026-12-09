import type { Produce } from '../data/types';
import { FODMAP, FODMAP_SOURCES } from '../data/fodmap';
import { useLang } from '../i18n/LangContext';

/** The FODMAP verdict for one item, with its serve limit and source. */
export function FodmapFacts({ item }: { item: Produce }) {
  const { lang, t } = useLang();
  const f = FODMAP[item.id];
  const tf = t.fodmap;
  if (!f) return <p className="fine">{tf.untested}</p>;

  const types = f.types?.map((x) => tf.types[x]).join(', ');
  const src = f.src ? FODMAP_SOURCES[f.src] : null;
  const fmtDate = (d: string) => {
    const [y, m] = d.split('-').map(Number);
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-CA', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
  };

  return (
    <div className="fodmap">
      <p className="fodmap-line">
        <span className={`pill fodmap-${f.rating}`}>{tf.rating[f.rating]}</span>
        {f.upTo != null && f.rating !== 'untested' && (
          <span className="fodmap-serve">
            {tf.upTo(f.upTo)}
            {types && f.rating !== 'high' && <> · {tf.above(types)}</>}
          </span>
        )}
        {f.at != null && <span className="fodmap-serve">{tf.at(f.at)}</span>}
        {f.rating === 'high' && f.upTo == null && types && <span className="fodmap-serve">{types}</span>}
      </p>
      {f.note && <p className="note">{f.note[lang]}</p>}
      {f.rating === 'untested' && !f.note && <p className="fine">{tf.untested}</p>}
      {src && (
        <p className="fine">
          {tf.source}{' '}
          <a href={src.url} target="_blank" rel="noopener noreferrer">
            {src.label}
          </a>
          {src.date && <> ({fmtDate(src.date)})</>}. {tf.perMeal}
        </p>
      )}
    </div>
  );
}
