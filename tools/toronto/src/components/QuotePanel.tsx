import { useEffect, useState } from 'react';
import { AUTHORS, QUOTES, ROTATE_HOURS, present, type Quote } from '../data/quotes';
import { Losung } from './Losung';
import { useLang } from '../i18n/LangContext';

const ROTATE_MS = ROTATE_HOURS * 60 * 60 * 1000;
const DECK_KEY = 'season-quote-deck';
const LAST_KEY = 'season-quote-last';
/** Every quote id that existed when the deck was last updated, to spot new ones. */
const POOL_KEY = 'season-quote-pool';

/** A fresh random order of every quote id (Fisher–Yates). */
function shuffled(avoidFirst?: string): string[] {
  const ids = QUOTES.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  // Never start a new deck with the quote that ended the last one.
  if (avoidFirst && ids[0] === avoidFirst && ids.length > 1) [ids[0], ids[1]] = [ids[1], ids[0]];
  return ids;
}

/**
 * Draw the next quote from a shuffled deck kept in this browser, so every quote
 * comes up once before any repeats and a reload never shows the same one again.
 * Without storage (private windows) it is simply a random pick each time.
 */
function draw(previous?: string): Quote {
  const byId = new Map(QUOTES.map((q) => [q.id, q]));
  let deck: string[] = [];
  let last = previous;
  try {
    deck = (JSON.parse(localStorage.getItem(DECK_KEY) ?? '[]') as string[]).filter((id) => byId.has(id));
    // After a reload the page has no memory of what it showed, but storage does.
    last ??= localStorage.getItem(LAST_KEY) ?? undefined;
  } catch {
    /* no storage: fall through to a fresh deck */
  }
  if (!deck.length) {
    deck = shuffled(last);
  } else {
    // Quotes added since this deck was shuffled get slipped in at random,
    // rather than waiting for the whole round to run out.
    // A deck from before the pool was recorded can't say which quotes are new,
    // so everything it is missing goes back in: a few early repeats beat
    // never seeing the new ones until the round runs out.
    let pool: string[] = [...deck];
    try {
      const saved = localStorage.getItem(POOL_KEY);
      if (saved) pool = JSON.parse(saved) as string[];
    } catch {
      /* unreadable record: treat as missing */
    }
    for (const q of QUOTES) {
      if (!pool.includes(q.id) && !deck.includes(q.id)) {
        deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, q.id);
      }
    }
  }
  const id = deck.shift()!;
  try {
    localStorage.setItem(DECK_KEY, JSON.stringify(deck));
    localStorage.setItem(LAST_KEY, id);
    localStorage.setItem(POOL_KEY, JSON.stringify(QUOTES.map((q) => q.id)));
  } catch {
    /* storage unavailable */
  }
  return byId.get(id)!;
}

type Mode = 'losung' | 'quote';
const MODE_KEY = 'season-quote-mode';

function initialMode(): Mode {
  try {
    return localStorage.getItem(MODE_KEY) === 'quote' ? 'quote' : 'losung';
  } catch {
    return 'losung';
  }
}

/**
 * Two things to read: today's Losung (the default), or a random quote that
 * changes every few hours while the page stays open. The choice is remembered.
 */
export function QuotePanel() {
  const { lang, t } = useLang();
  const [q, setQ] = useState<Quote>(() => draw());
  const [mode, setModeState] = useState<Mode>(initialMode);
  const setMode = (m: Mode) => {
    setModeState(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* storage unavailable */
    }
  };

  useEffect(() => {
    const id = setInterval(() => setQ((cur) => draw(cur.id)), ROTATE_MS);
    return () => clearInterval(id);
  }, []);

  const shown = present(q, lang);

  return (
    <aside className={`quote-panel${mode === 'losung' ? ' is-losung' : ''}`} aria-live="polite">
      <div className="quote-tabs" role="tablist">
        <button role="tab" aria-selected={mode === 'losung'} className={mode === 'losung' ? 'on' : ''} onClick={() => setMode('losung')}>
          {t.tabLosung}
        </button>
        <span aria-hidden>·</span>
        <button role="tab" aria-selected={mode === 'quote'} className={mode === 'quote' ? 'on' : ''} onClick={() => setMode('quote')}>
          {t.tabQuote}
        </button>
      </div>

      {mode === 'losung' ? (
        <Losung />
      ) : (
      <>

      <blockquote
        key={q.id + lang}
        className={`quote-text${shown.main.length > 260 ? ' very-long' : shown.main.length > 160 ? ' long' : ''}`}
        lang={shown.mainLang}
      >
        {shown.main}
      </blockquote>
      {shown.credit && <p className="quote-credit">{shown.credit}</p>}

      {shown.extra && (
        <div className="quote-original">
          <p lang={shown.extraLang}>{shown.extra}</p>
          {shown.extraCredit && <p className="quote-credit">{shown.extraCredit}</p>}
        </div>
      )}

      {shown.note && <p className="quote-note">{t.quoteNote[shown.note]}</p>}

      <div className="quote-meta">
        <span className="quote-author">{AUTHORS[q.author][lang]}</span>
        {q.source[lang] && <span className="quote-source">{q.source[lang]}</span>}
      </div>

      <div className="quote-foot">
        <button onClick={() => setQ((cur) => draw(cur.id))} aria-label={t.quoteAnother} title={t.quoteAnother}>
          ↻
        </button>
      </div>
      </>
      )}
    </aside>
  );
}
