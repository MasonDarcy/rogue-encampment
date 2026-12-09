import { TRACKER } from './deals';

/** Toronto Public Library events near Jane, as the tracker on the Pi serves them. */
export type Area = 'annex' | 'yonge-eglinton' | 'north-york';

export interface LibraryEvent {
  id: string;
  title: string;
  /** Toronto local time, "2026-10-14T18:00:00" */
  start: string;
  end: string;
  branch: string;
  area: Area;
  audiences: string[];
  types: string[];
  languages: string[];
  recurring: boolean;
  full: boolean;
  url: string;
}

export interface LibraryFeed {
  fetchedAt: string | null;
  /** When the City last published the feed (it is refreshed about weekly). */
  feedModified: string | null;
  stale: boolean;
  events: LibraryEvent[];
}

export async function fetchLibraryEvents(signal?: AbortSignal): Promise<LibraryFeed> {
  const res = await fetch(`${TRACKER}/api/tpl-events`, { signal });
  if (!res.ok) throw new Error(`tracker answered ${res.status}`);
  return (await res.json()) as LibraryFeed;
}

/* What Jane wants from the library: the academic and the artistic, for
   grown-ups. Writers, lectures, history, books and music. Nothing for kids or
   teens, nothing about AI or digital skills, no business or practical help
   sessions, no crafts or socials. */

export type Topic = 'talks' | 'books' | 'music' | 'culture';

/** TPL's event types, sorted into her topics. Music is found by title (below),
    because TPL files concerts under "Culture, Arts & Entertainment". */
const TOPIC_TYPES: Record<Exclude<Topic, 'music'>, string[]> = {
  talks: ['Author Talks & Lectures', 'History & Genealogy', 'Civic & Community Engagement', 'Nature & the Environment'],
  books: ['Book Clubs & Writers Groups', 'Writing Groups'],
  culture: ['Culture, Arts & Entertainment', 'Exhibits', 'Library Visits & Tours'],
};

const MUSIC_TITLE =
  /\b(music\w*|concerts?|recitals?|piano|violin|cello|guitar|jazz|blues|choirs?|choral|opera|orchestras?|symphon\w*|quartets?|trios?|chamber|songs?|songwriters?|singers?|composers?|baroque|classical|Bach|Mozart|Beethoven|Brahms|Schumann|Chopin)\b/i;

/** Any of these types rules an event out, even alongside a wanted one. */
const UNWANTED_TYPES = new Set([
  'Artificial Intelligence', 'Computer Basics & Office Software', 'Coding & Robotics', 'Digital Safety',
  '3D Printing', 'Fabrication Studio', 'Audio & Visual', 'Career & Job Search',
  'Small Business & Entrepreneurship', 'Personal Finance', 'Conversation Circles', 'Games & Sports',
  'Crafts & Hobbies', 'Health & Wellness',
]);

/** Titles about AI, digital skills, business or practical help, whatever type they were filed under.
    Kept narrow on purpose: "Violin Scams and Fraud" and "Jewish Refugees in WWII" are lectures,
    "A Readers' Social" is a book club, and TPL's types already catch the drop-in help sessions. */
const UNWANTED_TITLE = new RegExp(
  [
    // AI and digital skills
    String.raw`\b(AI|A\.I\.|ChatGPT|LLMs?|artificial intelligence|machine learning|digital|tech|computers?|internet|online|cyber\w*`,
    String.raw`smartphones?|iPhones?|iPads?|tablets?|apps?|social media|Excel|PowerPoint|Google|coding|program+ing|websites?|e-?mail|data`,
    // business and money
    String.raw`business\w*|entrepreneur\w*|start-?ups?|marketing|branding|invest\w*|financ\w*|money|tax(es)?|budget\w*|sales`,
    // practical help sessions
    String.raw`jobs?|careers?|resumes?|r[ée]sum[ée]s?|interviews?|networking|newcomers?|housing|benefits|citizenship|information session|info session|crafts?)\b`,
  ].join('|'),
  'i',
);

const ADULT_AUDIENCES = new Set(['Adults (18+)', 'Older Adults', 'Younger Adults (18-24)']);

export function topicsOf(e: LibraryEvent): Topic[] {
  const out: Topic[] = [];
  if (TOPIC_TYPES.talks.some((type) => e.types.includes(type))) out.push('talks');
  if (TOPIC_TYPES.books.some((type) => e.types.includes(type))) out.push('books');
  if (MUSIC_TITLE.test(e.title)) out.push('music');
  if (TOPIC_TYPES.culture.some((type) => e.types.includes(type))) out.push('culture');
  return out;
}

/** For grown-ups only, in one of her topics, and nothing she has ruled out. */
export function isWanted(e: LibraryEvent): boolean {
  if (!e.audiences.length || !e.audiences.every((a) => ADULT_AUDIENCES.has(a))) return false;
  if (e.types.some((t) => UNWANTED_TYPES.has(t))) return false;
  if (UNWANTED_TITLE.test(e.title)) return false;
  return topicsOf(e).length > 0;
}

/** Shorter branch names for buttons and the map; event rows keep TPL's full names. */
const SHORT: Record<string, string> = {
  'Toronto Reference Library': 'Reference Library',
  'North York Central Library': 'North York Central',
};
export const shortBranch = (name: string) => SHORT[name] ?? name;

/** "Now" in Toronto as the feed writes times, so the comparison is like for like. */
export function torontoNow(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return `${v('year')}-${v('month')}-${v('day')}T${v('hour')}:${v('minute')}:${v('second')}`;
}
