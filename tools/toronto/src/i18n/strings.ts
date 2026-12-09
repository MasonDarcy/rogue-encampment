import type { Origin } from '../data/types';
import type { Status } from '../lib/season';

export type Lang = 'de' | 'en';

export const MONTHS_BY: Record<Lang, string[]> = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

export interface Strings {
  title: string;
  prevMonth: string;
  nextMonth: string;
  today: string;
  ontario: string;
  imported: string;
  allYear: string;
  all: string;
  fruit: string;
  veg: string;
  toDark: string;
  toLight: string;
  language: string;
  legend: { outer: string; middle: string; inner: string; glow: string; faded: string };
  moonPhase: Record<import('../lib/astro').MoonPhaseName, string>;
  moonHelp: string;
  tabLosung: string;
  tabQuote: string;
  losungMissing: (year: string) => string;
  ttc: {
    title: string;
    asOf: (time: string) => string;
    since: (time: string) => string;
    allNormal: string;
    slow: string;
    line: (n: string) => string;
    access: string;
    elevator: string;
    escalator: string;
    elsewhere: string;
    status: { normal: string; slow: string; delay: string; stopped: string };
    way: { out: string; back: string };
    slowOnTrip: string;
    more: string;
    trainLabel: (status: string) => string;
    loading: string;
    unavailable: string;
    stale: string;
    all: string;
  };
  fodmap: {
    title: string;
    rating: { low: string; limited: string; high: string; untested: string };
    upTo: (g: number) => string;
    at: (g: number) => string;
    above: (types: string) => string;
    types: Record<import('../data/fodmap').FodmapType, string>;
    untested: string;
    source: string;
    perMeal: string;
  };
  status: Record<Status, string>;
  statusIn: (status: string, mon: string) => string;
  clickPin: string;
  clickUnpin: string;
  origin: Record<Origin, string>;
  freshAgain: (month: string) => string;
  season: string;
  peakWord: string;
  key: { peak: string; season: string; storage: string };
  picking: string;
  keeping: string;
  whereToLook: string;
  southAsianNote: string;
  flyerDeals: string;
  noStore: string;
  yourStores: string;
  moreStores: string;
  map: string;
  flyer: string;
  website: string;
  seasonSource: { foodland: string; local: string; import: string };
  closeDetails: string;
  whatToBuy: string;
  intro: string;
  peakLocal: string;
  alsoLocal: string;
  importsPrime: string;
  fromStorage: string;
  arriving: (month: string) => string;
  nothing: string;
  kicker: string;
  counts: (local: number, imp: number) => string;
  wheelLabel: (month: string) => string;
  quoteAnother: string;
  quoteNote: { noDe: string; noDeEnglish: string; noDeLatin: string; noEn: string; noOriginal: string };
  nutrition: {
    title: string;
    per100: string;
    micros: string;
    none: string;
    standIn: (usda: string) => string;
    source: (usda: string, id: number) => string;
    stars: string;
    starsNote: string;
    names: Record<import('../data/nutrition').NutrientKey, string>;
  };
  deals: {
    title: string;
    overview: string;
    loading: string;
    error: string;
    none: string;
    noneThisWeek: string;
    until: (date: string) => string;
    history: string;
    since: (n: number, date: string) => string;
    lowest: (price: string, store: string, date: string) => string;
    building: string;
    unitNote: string;
  };
  world: {
    title: string;
    feels: string;
    uvMax: string;
    aqiHelp: string;
    uvHelp: string;
    loading: string;
    unavailable: string;
  };
  news: {
    title: string;
    library: string;
    areas: { annex: string; 'yonge-eglinton': string; 'north-york': string };
    branches: string;
    allBranches: string;
    mapAll: string;
    mapOne: (branch: string) => string;
    topics: { all: string; talks: string; books: string; music: string; culture: string };
    loading: string;
    unavailable: string;
    empty: string;
    today: string;
    tomorrow: string;
    full: string;
    fullAsOf: (date: string) => string;
    weekly: string;
    more: string;
    less: string;
    asOf: (date: string) => string;
    types: Record<string, string>;
    list: string;
    calendar: string;
    weekdays: string[];
    moreThatDay: (n: number) => string;
    nothingThatDay: string;
  };
  headlines: {
    title: string;
    another: string;
    loading: string;
    unavailable: string;
    minutesAgo: (n: number) => string;
    hoursAgo: (n: number) => string;
    daysAgo: (n: number) => string;
  };
  street: {
    title: string;
    sub: string;
    feels: string;
    high: string;
    low: string;
    sunrise: string;
    sunset: string;
    loading: string;
    unavailable: string;
    note: string;
    sky: { clear: string; sunny: string; partly: string; cloudy: string; fog: string; drizzle: string; rain: string; heavyRain: string; snow: string; storm: string };
    uv: string;
    aqi: string;
    air: string;
    uvToday: string;
    airNow: string;
    uvBands: { low: string; moderate: string; high: string; veryHigh: string; extreme: string };
    aqiBands: { good: string; moderate: string; sensitive: string; unhealthy: string; veryUnhealthy: string; hazardous: string };
  };
  concerts: {
    title: string;
    all: string;
    presenters: string;
    free: string;
    tickets: string;
    nothing: string;
    next: string;
    note: string;
  };
}

export const STRINGS: Record<Lang, Strings> = {
  de: {
    title: 'Saison',
    prevMonth: 'Vorheriger Monat',
    nextMonth: 'Nächster Monat',
    today: 'Heute',
    ontario: 'Ontario',
    imported: 'Importiert',
    allYear: 'Ganzjährig',
    all: 'Alle',
    fruit: 'Obst',
    veg: 'Gemüse',
    toDark: 'Zum dunklen Modus wechseln',
    toLight: 'Zum hellen Modus wechseln',
    language: 'Sprache',
    legend: {
      outer: 'Außenring: aus Ontario',
      middle: 'Mittelring: importiert',
      inner: 'Innenring: ganzjährig',
      glow: 'leuchtend: Hochsaison',
      faded: 'blass: keine Saison',
    },
    moonPhase: {
      new: 'Neumond', waxingCrescent: 'Zunehmende Sichel', firstQuarter: 'Erstes Viertel', waxingGibbous: 'Zunehmender Mond',
      full: 'Vollmond', waningGibbous: 'Abnehmender Mond', lastQuarter: 'Letztes Viertel', waningCrescent: 'Abnehmende Sichel',
    },
    tabLosung: 'Die Losungen',
    tabQuote: 'Zitat',
    losungMissing: (y) => `Die Losungen für ${y} sind noch nicht eingetragen.`,
    ttc: {
      title: 'TTC jetzt',
      asOf: (x) => `Stand ${x}`,
      since: (x) => `seit ${x}`,
      allNormal: 'Auf deinen Linien läuft alles normal.',
      slow: 'Langsamfahrstellen:',
      line: (n) => `Linie ${n}`,
      access: 'Außer Betrieb:',
      elevator: 'Aufzug',
      escalator: 'Rolltreppe',
      elsewhere: 'Anderswo in der U-Bahn',
      status: {
        normal: '✓ Dein Weg läuft normal.',
        slow: 'Läuft, mit Langsamfahrstellen.',
        delay: 'Verspätungen auf deinem Weg.',
        stopped: 'Auf deinem Weg ist der Betrieb unterbrochen.',
      },
      way: { out: 'hin', back: 'zurück' },
      slowOnTrip: 'Langsamer:',
      more: 'Weitere Meldungen',
      trainLabel: (s) => `Ein kleiner Zug fährt Eglinton, Bloor-Yonge und Bay an. ${s}`,
      loading: 'TTC-Meldungen werden geladen …',
      unavailable: 'Die TTC-Meldungen sind gerade nicht erreichbar.',
      stale: 'Diese Meldungen sind älter als fünf Minuten; die TTC antwortet gerade nicht.',
      all: 'Alle Meldungen auf ttc.ca ↗',
    },
    fodmap: {
      title: 'FODMAP',
      rating: { low: 'FODMAP-arm', limited: 'In kleinen Mengen arm', high: 'FODMAP-reich', untested: 'Keine Testdaten' },
      upTo: (g) => `arm bis ${g} g pro Mahlzeit`,
      at: (g) => `${g} g als arm getestet, Obergrenze unbekannt`,
      above: (x) => `darüber: ${x}`,
      types: { fructose: 'Fruktose', fructans: 'Fruktane', sorbitol: 'Sorbit', mannitol: 'Mannit', gos: 'GOS' },
      untested: 'Monash hat dazu kein Ergebnis veröffentlicht.',
      source: 'Quelle:',
      perMeal: 'Laborwerte der Monash University; Mengen gelten pro Mahlzeit. Die Monash-App hat die vollständigen, aktuellen Daten.',
    },
    moonHelp: 'Die Sonne kreist hinter dem Rad, so wie sie gerade über Toronto steht: links geht sie auf, rechts unter, unter dem Rad ist Nacht. Der Mond steht vereinfacht immer gegenüber, in seiner echten Phase. Das Wetter dahinter ist das aktuelle Wetter in Toronto.',
    status: { peak: 'Hochsaison', season: 'Saison', storage: 'Aus dem Lager', off: 'Keine Saison' },
    statusIn: (s, mon) => `${s} im ${mon}`,
    clickPin: 'Klicken zum Anheften',
    clickUnpin: 'Klicken zum Lösen',
    origin: { local: 'Aus Ontario', import: 'Importiert', yearround: 'Ontario, ganzjährig' },
    freshAgain: (m) => `Wieder frisch ab ${m}`,
    season: 'Saison',
    peakWord: 'Höhepunkt',
    key: { peak: 'Hochsaison', season: 'Saison', storage: 'Lager' },
    picking: 'Worauf achten',
    keeping: 'Aufbewahrung',
    whereToLook: 'Wo kaufen',
    southAsianNote: 'Am besten in einem südasiatischen Lebensmittelgeschäft. Davon steht noch keines in der Liste.',
    flyerDeals: 'Prospekt-Angebote ↗',
    noStore: 'Hier ist noch kein Fachgeschäft eingetragen.',
    yourStores: 'Deine Läden',
    moreStores: 'Weitere Läden',
    map: 'Karte',
    flyer: 'Prospekt',
    website: 'Webseite',
    seasonSource: {
      foodland: 'Monate laut Verfügbarkeitsliste von Foodland Ontario; die Hochsaison ist unsere Einschätzung.',
      local: 'Nicht in der Foodland-Ontario-Liste; die Monate sind ein Richtwert.',
      import: 'Import-Saisons sind Richtwerte und verschieben sich von Jahr zu Jahr.',
    },
    closeDetails: 'Details schließen',
    whatToBuy: 'Was kaufen',
    intro: 'Fahr mit der Maus über einen Pin, um Details zu sehen, oder klick ihn an, damit sie offen bleiben. Ein Klick auf einen Monat im Ring springt dorthin.',
    peakLocal: 'Ontario in Hochsaison',
    alsoLocal: 'Ebenfalls frisch aus Ontario',
    importsPrime: 'Importe auf ihrem Höhepunkt',
    fromStorage: 'Aus Ontario, vom Lager',
    arriving: (m) => `Neu ab ${m}`,
    nothing: 'Diesen Monat nichts.',
    kicker: 'TORONTO · SAISON',
    counts: (l, i) => `${l} lokal · ${i} importiert`,
    wheelLabel: (m) => `Saisonrad für Obst und Gemüse, ${m}`,
    quoteAnother: 'Anderes Zitat zeigen',
    quoteNote: {
      noDe: 'Keine veröffentlichte deutsche Übersetzung gefunden – daher im Original.',
      noDeEnglish: 'Keine veröffentlichte deutsche Übersetzung gefunden – daher in der englischen Übersetzung.',
      noDeLatin: 'Keine veröffentlichte deutsche Übersetzung gefunden – Latein mit englischer Übersetzung.',
      noEn: 'No published English translation found – shown in the original.',
      noOriginal: 'Den deutschen Originalwortlaut konnten wir nicht prüfen – daher in der veröffentlichten englischen Übersetzung.',
    },
    nutrition: {
      title: 'Nährwerte',
      per100: 'pro 100 g, roh',
      micros: 'Vitamine & Mineralstoffe (% des Tageswerts)',
      none: 'Frisch und roh hat dieses Lebensmittel keinen Eintrag in der USDA-Datenbank.',
      standIn: (u) => `Für diese Sorte gibt es keinen eigenen Eintrag; die Werte gelten für „${u}“.`,
      source: (u, id) => `Quelle: USDA FoodData Central (SR Legacy), Nr. ${id}, „${u}“. Tageswerte nach Health Canada.`,
      stars: 'Nährstoff-Stars der Saison',
      starsNote: 'Anteil am Tageswert pro 100 g, roh; nur was diesen Monat Saison hat.',
      names: {
        kcal: 'Energie', carbs: 'Kohlenhydrate', sugars: 'davon Zucker', fibre: 'Ballaststoffe', protein: 'Eiweiß', fat: 'Fett',
        vitC: 'Vitamin C', vitA: 'Vitamin A', vitK: 'Vitamin K', folate: 'Folat', vitB6: 'Vitamin B6',
        potassium: 'Kalium', iron: 'Eisen', calcium: 'Calcium', magnesium: 'Magnesium',
      },
    },
    deals: {
      title: 'Angebote bei deinen Läden',
      overview: 'Diese Woche im Angebot',
      loading: 'Prospekte werden geladen …',
      error: 'Die Prospektdaten sind gerade nicht erreichbar.',
      none: 'Diese Woche in keinem Prospekt deiner Läden.',
      noneThisWeek: 'Diese Woche ist nichts davon im Angebot.',
      until: (d) => `bis ${d}`,
      history: 'Preisverlauf',
      since: (n, d) => `${n} ${n === 1 ? 'Angebot' : 'Angebote'} seit ${d}`,
      lowest: (p, s, d) => `Tiefstpreis ${p} (${s}, ${d})`,
      building: 'Der Verlauf wächst mit jeder Prospektwoche.',
      unitNote: 'Preise ohne Einheit stehen so im Prospekt; ob pro Stück oder pro Pfund, steht dort nicht.',
    },
    world: {
      title: 'Zeit & Wetter',
      feels: 'gefühlt',
      uvMax: 'max.',
      aqiHelp: 'Luftqualitätsindex (US-Skala), aktuell',
      uvHelp: 'UV-Index jetzt und Tageshöchstwert',
      loading: 'Wetter wird geladen …',
      unavailable: 'Wetter gerade nicht verfügbar.',
    },
    news: {
      title: 'Bibliothek',
      library: 'Bibliothek (TPL)',
      areas: { annex: 'Annex', 'yonge-eglinton': 'Yonge & Eglinton', 'north-york': 'North York' },
      branches: 'Filialen',
      allBranches: 'Alle Filialen',
      mapAll: 'Karte von Midtown Toronto mit allen Filialen',
      mapOne: (b) => `Karte von Midtown Toronto, gezoomt auf ${b}`,
      topics: { all: 'Alles', talks: 'Lesungen & Vorträge', books: 'Bücher & Schreiben', music: 'Musik', culture: 'Kultur' },
      loading: 'Veranstaltungen werden geladen …',
      unavailable: 'Die Veranstaltungen der Bibliothek sind gerade nicht erreichbar.',
      empty: 'Nichts gefunden – vielleicht einen Filter lockern?',
      today: 'Heute',
      tomorrow: 'Morgen',
      full: 'war ausgebucht',
      fullAsOf: (d) => `Laut Liste vom ${d} ausgebucht. Inzwischen kann wieder etwas frei sein, und Restplätze gibt es oft vor Ort.`,
      weekly: 'regelmäßig',
      more: 'Weitere Tage zeigen',
      list: 'Liste',
      calendar: 'Kalender',
      weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
      moreThatDay: (n) => `+${n} weitere`,
      nothingThatDay: 'An diesem Tag nichts.',
      less: 'Weniger zeigen',
      asOf: (d) => `Veranstaltungsliste der Toronto Public Library, Stand ${d}. Einzelheiten und Anmeldung auf der TPL-Seite.`,
      types: {
        'Crafts & Hobbies': 'Basteln & Hobbys',
        'Culture, Arts & Entertainment': 'Kultur & Unterhaltung',
        'Reading Programs & Storytimes': 'Lesen & Vorlesen',
        'Science & Engineering': 'Wissenschaft & Technik',
        'Coding & Robotics': 'Programmieren & Robotik',
        'Games & Sports': 'Spiele & Sport',
        'Personal Development': 'Persönliche Entwicklung',
        'Book Clubs & Writers Groups': 'Buchclub',
        'Computer Basics & Office Software': 'Computerkurs',
        'Civic & Community Engagement': 'Gesellschaft & Engagement',
        'Conversation Circles': 'Gesprächsrunde',
        'Health & Wellness': 'Gesundheit',
        'Personal Finance': 'Finanzen',
        'Writing Groups': 'Schreibgruppe',
        'Small Business & Entrepreneurship': 'Gründen & Kleinunternehmen',
        'Artificial Intelligence': 'Künstliche Intelligenz',
        'Author Talks & Lectures': 'Lesung & Vortrag',
        'Audio & Visual': 'Audio & Video',
        'Nature & the Environment': 'Natur & Umwelt',
        '3D Printing': '3D-Druck',
        'Career & Job Search': 'Beruf & Jobsuche',
        'Language Learning': 'Sprachen lernen',
        'Exhibits': 'Ausstellung',
        'History & Genealogy': 'Geschichte & Ahnenforschung',
        'Digital Safety': 'Sicherheit im Netz',
        'Library Visits & Tours': 'Führung',
        'Fabrication Studio': 'Werkstatt',
      },
    },
    headlines: {
      title: 'Toronto heute',
      another: 'Andere Schlagzeilen',
      loading: 'Schlagzeilen werden geladen …',
      unavailable: 'Die Schlagzeilen sind gerade nicht zu bekommen.',
      minutesAgo: (n) => `vor ${n} Min.`,
      hoursAgo: (n) => `vor ${n} Std.`,
      daysAgo: (n) => (n === 1 ? 'gestern' : `vor ${n} Tagen`),
    },
    street: {
      title: 'Wetter',
      sub: 'Yonge & Eglinton, heute Stunde für Stunde',
      feels: 'gefühlt',
      high: 'Höchst',
      low: 'Tiefst',
      sunrise: 'Sonnenaufgang',
      sunset: 'Sonnenuntergang',
      loading: 'Das Wetter wird geladen …',
      unavailable: 'Das Wetter ist gerade nicht zu bekommen.',
      note: 'Die Straße zeigt den ganzen Tag, von Mitternacht links bis Mitternacht rechts: Jede Stelle hat das Wetter und das Licht ihrer Stunde. Die Uhr steht bei jetzt; mit der Maus über die Straße fahren zeigt jede Stunde. Vorhersage von Open-Meteo.',
      sky: { clear: 'Klar', sunny: 'Sonnig', partly: 'Teils bewölkt', cloudy: 'Bewölkt', fog: 'Nebel', drizzle: 'Nieselregen', rain: 'Regen', heavyRain: 'Starker Regen', snow: 'Schnee', storm: 'Gewitter' },
      uv: 'UV',
      aqi: 'AQI',
      air: 'Luft',
      uvToday: 'UV heute bis',
      airNow: 'Luft jetzt',
      uvBands: { low: 'niedrig', moderate: 'mäßig', high: 'hoch', veryHigh: 'sehr hoch', extreme: 'extrem' },
      aqiBands: { good: 'gut', moderate: 'mäßig', sensitive: 'ungesund für Empfindliche', unhealthy: 'ungesund', veryUnhealthy: 'sehr ungesund', hazardous: 'gefährlich' },
    },
    concerts: {
      title: 'Konzerte',
      all: 'Alle zeigen',
      presenters: 'Veranstalter',
      free: 'Eintritt frei',
      tickets: 'Zeiten & Karten',
      nothing: 'An diesem Tag kein Konzert.',
      next: 'Als Nächstes',
      note: 'Klassische Konzerte in Toronto, Saison 2026/27. Bei Konzertreihen wird der ganze Zeitraum gezeigt; genaue Tage und Uhrzeiten stehen auf der Seite des Veranstalters.',
    },
  },
  en: {
    title: 'Season',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    today: 'Today',
    ontario: 'Ontario',
    imported: 'Imported',
    allYear: 'All year',
    all: 'All',
    fruit: 'Fruit',
    veg: 'Veg',
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
    language: 'Language',
    legend: {
      outer: 'outer ring: Ontario-grown',
      middle: 'middle ring: imported',
      inner: 'inner ring: all year',
      glow: 'glowing: at its peak',
      faded: 'faded: out of season',
    },
    moonPhase: {
      new: 'New moon', waxingCrescent: 'Waxing crescent', firstQuarter: 'First quarter', waxingGibbous: 'Waxing gibbous',
      full: 'Full moon', waningGibbous: 'Waning gibbous', lastQuarter: 'Last quarter', waningCrescent: 'Waning crescent',
    },
    tabLosung: 'Die Losungen',
    tabQuote: 'Quotes',
    losungMissing: (y) => `The Losungen for ${y} haven’t been added yet.`,
    ttc: {
      title: 'TTC now',
      asOf: (x) => `as of ${x}`,
      since: (x) => `since ${x}`,
      allNormal: 'All normal on your lines.',
      slow: 'Slow zones:',
      line: (n) => `Line ${n}`,
      access: 'Out of service:',
      elevator: 'elevator',
      escalator: 'escalator',
      elsewhere: 'Elsewhere on the subway',
      status: {
        normal: '✓ Your trip is running normally.',
        slow: 'Running, with slow zones.',
        delay: 'Delays on your trip.',
        stopped: 'Service is suspended on your trip.',
      },
      way: { out: 'there', back: 'back' },
      slowOnTrip: 'Slower:',
      more: 'Other alerts',
      trainLabel: (s) => `A little train calling at Eglinton, Bloor-Yonge and Bay. ${s}`,
      loading: 'Loading TTC alerts…',
      unavailable: 'TTC alerts can’t be reached right now.',
      stale: 'These alerts are over five minutes old; the TTC isn’t answering right now.',
      all: 'All alerts on ttc.ca ↗',
    },
    fodmap: {
      title: 'FODMAP',
      rating: { low: 'Low FODMAP', limited: 'Low in small serves', high: 'High FODMAP', untested: 'Not tested' },
      upTo: (g) => `low up to ${g} g per meal`,
      at: (g) => `${g} g tested low; no upper limit published`,
      above: (x) => `above that: ${x}`,
      types: { fructose: 'fructose', fructans: 'fructans', sorbitol: 'sorbitol', mannitol: 'mannitol', gos: 'GOS' },
      untested: 'Monash has not published a result for this.',
      source: 'Source:',
      perMeal: 'Monash University lab results; amounts are per meal. The Monash app has the full, current data.',
    },
    moonHelp: 'The sun circles behind the wheel as it stands over Toronto right now: rising on the left, setting on the right, beneath the wheel at night. The moon, simplified, always rides opposite it, in its real phase. The weather behind it is Toronto’s current weather.',
    status: { peak: 'Peak now', season: 'In season', storage: 'From storage', off: 'Out of season' },
    statusIn: (s, mon) => `${s} in ${mon}`,
    clickPin: 'Click to pin',
    clickUnpin: 'Click to unpin',
    origin: { local: 'Ontario-grown', import: 'Imported', yearround: 'Ontario, all year' },
    freshAgain: (m) => `Fresh again in ${m}`,
    season: 'Season',
    peakWord: 'peak',
    key: { peak: 'peak', season: 'in season', storage: 'storage' },
    picking: 'Picking',
    keeping: 'Keeping',
    whereToLook: 'Where to look',
    southAsianNote: 'Best bet is a South Asian grocer. None are in the starter store list yet.',
    flyerDeals: 'Flyer deals ↗',
    noStore: 'No specialist store listed here yet.',
    yourStores: 'Your stores',
    moreStores: 'More stores',
    map: 'Map',
    flyer: 'Flyer',
    website: 'Website',
    seasonSource: {
      foodland: 'Months from Foodland Ontario’s availability guide; the peak is our own judgement.',
      local: 'Not in Foodland Ontario’s guide; the months are a guide only.',
      import: 'Import seasons are approximate and shift from year to year.',
    },
    closeDetails: 'Close details',
    whatToBuy: 'What to buy',
    intro: 'Hover a pin on the wheel for details, or click it to keep it open. Click a month on the ring to jump there.',
    peakLocal: 'Peak Ontario right now',
    alsoLocal: 'Also local and fresh',
    importsPrime: 'Imports in their prime',
    fromStorage: 'Local, from storage',
    arriving: (m) => `Arriving in ${m}`,
    nothing: 'Nothing here this month.',
    kicker: 'TORONTO · IN SEASON',
    counts: (l, i) => `${l} local · ${i} imported`,
    wheelLabel: (m) => `Seasonal produce wheel, showing ${m}`,
    quoteAnother: 'Show another quote',
    quoteNote: {
      noDe: 'No published German translation found – shown in the original.',
      noDeEnglish: 'No published German translation found – shown in English.',
      noDeLatin: 'No published German translation found – Latin with English translation.',
      noEn: 'No published English translation found – shown in the original German.',
      noOriginal: 'The German original could not be checked, so the published English translation is shown.',
    },
    nutrition: {
      title: 'Nutrition',
      per100: 'per 100 g, raw',
      micros: 'Vitamins & minerals (% Daily Value)',
      none: 'The USDA database has no entry for this food fresh and raw.',
      standIn: (u) => `This variety has no entry of its own; the values are for “${u}”.`,
      source: (u, id) => `Source: USDA FoodData Central (SR Legacy) #${id}, “${u}”. Daily Values from Health Canada.`,
      stars: 'Nutrient stars of the season',
      starsNote: 'Share of the Daily Value per 100 g, raw; only what is in season this month.',
      names: {
        kcal: 'Energy', carbs: 'Carbohydrate', sugars: 'of which sugars', fibre: 'Fibre', protein: 'Protein', fat: 'Fat',
        vitC: 'Vitamin C', vitA: 'Vitamin A', vitK: 'Vitamin K', folate: 'Folate', vitB6: 'Vitamin B6',
        potassium: 'Potassium', iron: 'Iron', calcium: 'Calcium', magnesium: 'Magnesium',
      },
    },
    deals: {
      title: 'Deals at your stores',
      overview: 'On sale this week',
      loading: 'Loading flyers…',
      error: 'Flyer data is unavailable right now.',
      none: 'Not in any of your stores’ flyers this week.',
      noneThisWeek: 'None of it is on sale this week.',
      until: (d) => `until ${d}`,
      history: 'Price history',
      since: (n, d) => `${n} ${n === 1 ? 'deal' : 'deals'} since ${d}`,
      lowest: (p, s, d) => `lowest ${p} (${s}, ${d})`,
      building: 'The history grows with every flyer week.',
      unitNote: 'A price without a unit is as printed; the flyer does not say whether it is each or per pound.',
    },
    world: {
      title: 'Time & weather',
      feels: 'feels',
      uvMax: 'max',
      aqiHelp: 'Air quality index (US scale), current',
      uvHelp: 'UV index now and today’s peak',
      loading: 'Loading weather…',
      unavailable: 'Weather unavailable right now.',
    },
    news: {
      title: 'Library events',
      library: 'Library (TPL)',
      areas: { annex: 'Annex', 'yonge-eglinton': 'Yonge & Eglinton', 'north-york': 'North York' },
      branches: 'Branches',
      allBranches: 'All branches',
      mapAll: 'Map of midtown Toronto showing every branch',
      mapOne: (b) => `Map of midtown Toronto, zoomed to ${b}`,
      topics: { all: 'Everything', talks: 'Talks & lectures', books: 'Books & writing', music: 'Music', culture: 'Culture' },
      loading: 'Loading events…',
      unavailable: 'The library’s events can’t be reached right now.',
      empty: 'Nothing found. Try loosening a filter?',
      today: 'Today',
      tomorrow: 'Tomorrow',
      full: 'was full',
      fullAsOf: (d) => `Full as of the ${d} list. Spots may have opened since, and leftover seats are often given out at the door.`,
      weekly: 'regular',
      more: 'Show more days',
      list: 'List',
      calendar: 'Calendar',
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      moreThatDay: (n) => `+${n} more`,
      nothingThatDay: 'Nothing that day.',
      less: 'Show fewer',
      asOf: (d) => `Toronto Public Library events list as of ${d}. Details and registration on the TPL page.`,
      types: {
        'Book Clubs & Writers Groups': 'Book club',
        'Culture, Arts & Entertainment': 'Arts & culture',
      },
    },
    headlines: {
      title: 'Toronto today',
      another: 'Other headlines',
      loading: 'Fetching the headlines…',
      unavailable: 'The headlines can’t be reached just now.',
      minutesAgo: (n) => `${n} min ago`,
      hoursAgo: (n) => `${n} h ago`,
      daysAgo: (n) => (n === 1 ? 'yesterday' : `${n} days ago`),
    },
    street: {
      title: 'Weather',
      sub: 'Yonge & Eglinton, today hour by hour',
      feels: 'feels like',
      high: 'High',
      low: 'Low',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      loading: 'Fetching the weather…',
      unavailable: 'The weather can’t be reached just now.',
      note: 'The street runs through the whole day, from midnight at the left to midnight at the right, each part of it with the weather and light of its hour. The clock stands at now; point anywhere along the street to see that hour. Forecast from Open-Meteo.',
      sky: { clear: 'Clear', sunny: 'Sunny', partly: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', heavyRain: 'Heavy rain', snow: 'Snow', storm: 'Thunderstorm' },
      uv: 'UV',
      aqi: 'AQI',
      air: 'Air',
      uvToday: 'UV today up to',
      airNow: 'Air now',
      uvBands: { low: 'low', moderate: 'moderate', high: 'high', veryHigh: 'very high', extreme: 'extreme' },
      aqiBands: { good: 'good', moderate: 'moderate', sensitive: 'unhealthy for sensitive groups', unhealthy: 'unhealthy', veryUnhealthy: 'very unhealthy', hazardous: 'hazardous' },
    },
    concerts: {
      title: 'Concerts',
      all: 'Show all',
      presenters: 'Presenters',
      free: 'Free',
      tickets: 'Times & tickets',
      nothing: 'No concert that day.',
      next: 'Coming up',
      note: 'Toronto’s classical concerts, 2026/27 season. A concert with several performances shows across its run of dates; the exact days and times are on the presenter’s page.',
    },
  },
};
