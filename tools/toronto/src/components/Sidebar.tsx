import type { Produce, Source } from '../data/types';
import { PRODUCE } from '../data/produce';
import { AREAS, FAVORITES, flyerSearchUrl, mapUrl, storesFor, type Store } from '../data/stores';
import { itemStatus, monthsUntilFresh, sourceStatus } from '../lib/season';
import { useLang } from '../i18n/LangContext';
import { MiniBadge } from './Badge';
import { DealChips, ItemDeals } from './Deals';
import { NutritionFacts, NutritionStars } from './NutritionFacts';
import { FodmapFacts } from './FodmapFacts';

function MonthStrip({ source, month }: { source: Source; month: number }) {
  const { t, months } = useLang();
  return (
    <div className="strip" aria-hidden>
      {months.map((name, i) => {
        const st = sourceStatus(source, i);
        return (
          <div key={name} className={`cell ${st}${i === month ? ' now' : ''}`} title={`${name}: ${t.status[st]}`}>
            {name[0]}
          </div>
        );
      })}
    </div>
  );
}

/* Which items' months come from Foodland Ontario's availability guide. Maple
   syrup, ramps, fiddleheads, pawpaws, ground cherries and wild mushrooms are not in it. */
const NOT_IN_FOODLAND = new Set(['maple', 'ramps', 'fiddleheads', 'pawpaw', 'groundcherries', 'morels', 'chanterelles']);
function seasonSourceKind(item: Produce): 'foodland' | 'local' | 'import' {
  if (item.origin === 'import') return 'import';
  return NOT_IN_FOODLAND.has(item.id) ? 'local' : 'foodland';
}

/** Flyers are in English, so search with the English name regardless of UI language. */
function searchTerm(item: Produce) {
  return item.name.replace(/\s*\(.*\)/, '').toLowerCase();
}

function ItemDetail({ base, month, pinned, onClose }: { base: Produce; month: number; pinned: boolean; onClose: () => void }) {
  const L = useLang();
  const { t, mon, months } = L;
  const item = L.item(base);
  const { status, source } = itemStatus(item, month);
  const next = status === 'off' || status === 'storage' ? monthsUntilFresh(item, month) : null;
  const stores = storesFor(item.where);

  return (
    <div className="detail">
      <div className="detail-head">
        <MiniBadge item={item} size={76} />
        <div>
          <div className="eyebrow">{t.origin[item.origin]}</div>
          <h2>{item.name}</h2>
          <span className={`pill ${status}`}>
            {t.statusIn(t.status[status], mon[month])}
            {status !== 'off' && item.origin !== 'local' ? ` · ${source.region}` : ''}
          </span>
          {next !== null && <span className="next">{t.freshAgain(months[(month + next) % 12])}</span>}
        </div>
        {pinned && (
          <button className="close" onClick={onClose} aria-label={t.closeDetails}>
            ×
          </button>
        )}
      </div>

      <p className="blurb">{item.blurb}</p>

      <section>
        <h3>{t.season}</h3>
        {item.sources.map((s) => (
          <div key={s.region} className="source">
            <div className="source-head">
              <strong>{s.region}</strong>
              <span>
                {L.range(s.months)}
                {s.peak?.length ? ` · ${t.peakWord} ${L.range(s.peak)}` : ''}
              </span>
            </div>
            <MonthStrip source={s} month={month} />
            {s.note && <p className="note">{s.note}</p>}
          </div>
        ))}
        <div className="strip-key">
          <span className="k peak" /> {t.key.peak} <span className="k season" /> {t.key.season} <span className="k storage" /> {t.key.storage}
        </div>
        <p className="fine">{t.seasonSource[seasonSourceKind(item)]}</p>
      </section>

      <section className="two">
        <div>
          <h3>{t.picking}</h3>
          <p>{item.pick}</p>
        </div>
        <div>
          <h3>{t.keeping}</h3>
          <p>{item.keep}</p>
        </div>
      </section>

      <section>
        <h3>{t.nutrition.title}</h3>
        <NutritionFacts item={base} />
      </section>

      <section>
        <h3>{t.fodmap.title}</h3>
        <FodmapFacts item={base} />
      </section>

      <section>
        <h3>{t.deals.title}</h3>
        <ItemDeals item={base} />
      </section>

      <section>
        <h3>{t.whereToLook}</h3>
        {item.where.includes('southasian') && <p className="note">{t.southAsianNote}</p>}

        <div className="area favorites">
          <div className="area-head">
            <strong>{t.yourStores}</strong>
            <a href={flyerSearchUrl(searchTerm(base), 'M4P')} target="_blank" rel="noreferrer">
              {t.flyerDeals}
            </a>
          </div>
          <ul className="stores">
            {FAVORITES.map((raw) => (
              <StoreRow key={raw.id} raw={raw} />
            ))}
          </ul>
        </div>

        <details className="more-stores">
          <summary>{t.moreStores}</summary>
          {AREAS.map(({ area, postal }) => {
            const here = stores.filter((s) => s.area === area);
            if (here.length === 0) return null;
            return (
              <div key={area} className="area">
                <div className="area-head">
                  <strong>{area}</strong>
                  <a href={flyerSearchUrl(searchTerm(base), postal)} target="_blank" rel="noreferrer">
                    {t.flyerDeals}
                  </a>
                </div>
                <ul className="stores">
                  {here.map((raw) => (
                    <StoreRow key={raw.id} raw={raw} />
                  ))}
                </ul>
              </div>
            );
          })}
        </details>
      </section>
    </div>
  );
}

function StoreRow({ raw }: { raw: Store }) {
  const L = useLang();
  const { t } = L;
  const s = L.store(raw);
  return (
    <li>
      <div>
        <span className="store-name">
          {s.favorite && <span className="fav" aria-hidden>♥ </span>}
          {s.name}
        </span>
        <span className="store-near">{s.near}</span>
        {s.note && <span className="store-note">{s.note}</span>}
      </div>
      <div className="store-links">
        <a href={mapUrl(raw)} target="_blank" rel="noreferrer">
          {t.map}
        </a>
        {s.url && (
          <a href={s.url} target="_blank" rel="noreferrer">
            {s.urlKind === 'site' ? t.website : t.flyer}
          </a>
        )}
      </div>
    </li>
  );
}

function Chips({ items, onPick }: { items: Produce[]; onPick: (p: Produce) => void }) {
  const L = useLang();
  if (!items.length) return <p className="fine">{L.t.nothing}</p>;
  return (
    <div className="chips">
      {items.map((p) => (
        <button key={p.id} className="chip" onClick={() => onPick(p)}>
          <MiniBadge item={p} size={26} />
          {L.item(p).name}
        </button>
      ))}
    </div>
  );
}

function Overview({ month, visible, onPick }: { month: number; visible: Set<string>; onPick: (p: Produce) => void }) {
  const { t, months } = useLang();
  const list = PRODUCE.filter((p) => visible.has(p.id));
  const by = (pred: (p: Produce) => boolean) => list.filter(pred);
  const st = (p: Produce, m = month) => itemStatus(p, m).status;
  const nextM = (month + 1) % 12;

  const peakLocal = by((p) => p.origin === 'local' && st(p) === 'peak');
  const local = by((p) => p.origin === 'local' && st(p) === 'season');
  const imports = by((p) => p.origin === 'import' && (st(p) === 'peak' || st(p) === 'season'));
  const storage = by((p) => p.origin === 'local' && st(p) === 'storage');
  const coming = by((p) => p.origin !== 'yearround' && (st(p) === 'off' || st(p) === 'storage') && ['peak', 'season'].includes(st(p, nextM)));

  return (
    <div className="overview">
      <div className="eyebrow">{t.whatToBuy}</div>
      <h2>{months[month]}</h2>
      <p className="blurb">{t.intro}</p>

      <section>
        <h3>{t.deals.overview}</h3>
        <DealChips items={list} onPick={onPick} />
      </section>
      <section>
        <h3>{t.peakLocal}</h3>
        <Chips items={peakLocal} onPick={onPick} />
      </section>
      <section>
        <h3>{t.alsoLocal}</h3>
        <Chips items={local} onPick={onPick} />
      </section>
      <section>
        <h3>{t.importsPrime}</h3>
        <Chips items={imports} onPick={onPick} />
      </section>
      <section>
        <h3>{t.fromStorage}</h3>
        <Chips items={storage} onPick={onPick} />
      </section>
      <section>
        <h3>{t.nutrition.stars}</h3>
        <NutritionStars items={[...peakLocal, ...local, ...imports]} onPick={onPick} />
      </section>
      <section>
        <h3>{t.arriving(months[nextM])}</h3>
        <Chips items={coming} onPick={onPick} />
      </section>
    </div>
  );
}

interface Props {
  item: Produce | null;
  pinned: boolean;
  month: number;
  visible: Set<string>;
  onPick: (p: Produce) => void;
  onClose: () => void;
}

export function Sidebar({ item, pinned, month, visible, onPick, onClose }: Props) {
  return (
    <aside className={`sidebar${item ? ' has-item' : ''}${item && pinned ? ' is-pinned' : ''}`}>
      {item ? <ItemDetail key={item.id} base={item} month={month} pinned={pinned} onClose={onClose} /> : <Overview month={month} visible={visible} onPick={onPick} />}
    </aside>
  );
}
