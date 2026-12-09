/*
 * The TTC's rapid transit lines, for the model railway at the bottom of the
 * page: every station in order along each line, with a place on a simple
 * schematic grid of the city (x east, y north, about one unit a station).
 *
 * The grid is our own simplification, not the TTC's map: Bloor-Danforth runs
 * along y = 0, Yonge along x = 1, Eglinton along y = 6, Sheppard along y = 10
 * and Finch along y = 13, with the lakeshore just south of Union.
 *
 * Station lists as of October 2026: Line 5 Eglinton opened in February 2026
 * (its Don Mills stop is named Don Valley), and Line 6 Finch West in December
 * 2025. Line 3 Scarborough closed in 2023 and is not here.
 */

export type LineId = '1' | '2' | '4' | '5' | '6';

export interface Station {
  name: string;
  x: number;
  y: number;
}

export interface Line {
  id: LineId;
  name: string;
  colour: string;
  ink: string;
  /** Stations in order, end to end. Interchanges appear on each of their lines. */
  stations: Station[];
  /** How many trains run on the model: one a line, so it stays calm. */
  trains: number;
}

const s = (name: string, x: number, y: number): Station => ({ name, x, y });

export const LINES: Line[] = [
  {
    id: '1',
    name: 'Yonge-University',
    colour: '#f8c300',
    ink: '#2e2618',
    trains: 1,
    stations: [
      s('Vaughan Metropolitan Centre', -7.6, 17.2),
      s('Highway 407', -7.2, 16.2),
      s('Pioneer Village', -6.8, 15.2),
      s('York University', -6.4, 14.2),
      s('Finch West', -6, 13),
      s('Downsview Park', -5.4, 12),
      s('Sheppard West', -5, 11),
      s('Wilson', -4.6, 10),
      s('Yorkdale', -4.2, 9),
      s('Lawrence West', -3.8, 8),
      s('Glencairn', -3.4, 7),
      s('Cedarvale', -3, 6),
      s('St Clair West', -2.6, 4),
      s('Dupont', -2.3, 2),
      s('Spadina', -2, 0),
      s('St George', -1, 0),
      s('Museum', -1, -1),
      s("Queen's Park", -1, -2),
      s('St Patrick', -1, -3),
      s('Osgoode', -1, -4),
      s('St Andrew', -1, -5),
      s('Union', 0, -6),
      s('King', 1, -5),
      s('Queen', 1, -4),
      s('TMU', 1, -3),
      s('College', 1, -2),
      s('Wellesley', 1, -1),
      s('Bloor-Yonge', 1, 0),
      s('Rosedale', 1, 1.5),
      s('Summerhill', 1, 2.8),
      s('St Clair', 1, 4),
      s('Davisville', 1, 5),
      s('Eglinton', 1, 6),
      s('Lawrence', 1, 7.6),
      s('York Mills', 1, 8.8),
      s('Sheppard-Yonge', 1, 10),
      s('North York Centre', 1, 11),
      s('Finch', 1, 12),
    ],
  },
  {
    id: '2',
    name: 'Bloor-Danforth',
    colour: '#00923f',
    ink: '#ffffff',
    trains: 1,
    stations: [
      s('Kipling', -16, 0),
      s('Islington', -15, 0),
      s('Royal York', -14, 0),
      s('Old Mill', -13, 0),
      s('Jane', -12, 0),
      s('Runnymede', -11, 0),
      s('High Park', -10, 0),
      s('Keele', -9, 0),
      s('Dundas West', -8, 0),
      s('Lansdowne', -7, 0),
      s('Dufferin', -6, 0),
      s('Ossington', -5, 0),
      s('Christie', -4, 0),
      s('Bathurst', -3, 0),
      s('Spadina', -2, 0),
      s('St George', -1, 0),
      s('Bay', 0, 0),
      s('Bloor-Yonge', 1, 0),
      s('Sherbourne', 2, 0),
      s('Castle Frank', 3, 0),
      s('Broadview', 4.2, 0),
      s('Chester', 5.2, 0),
      s('Pape', 6.2, 0),
      s('Donlands', 7.2, 0),
      s('Greenwood', 8.2, 0),
      s('Coxwell', 9.2, 0),
      s('Woodbine', 10.2, 0),
      s('Main Street', 11.2, 0),
      s('Victoria Park', 12.2, 0.3),
      s('Warden', 13.2, 0.8),
      s('Kennedy', 14, 1.6),
    ],
  },
  {
    id: '4',
    name: 'Sheppard',
    colour: '#a21a68',
    ink: '#ffffff',
    trains: 1,
    stations: [s('Sheppard-Yonge', 1, 10), s('Bayview', 2.5, 10), s('Bessarion', 3.6, 10), s('Leslie', 4.6, 10), s('Don Mills', 6, 10)],
  },
  {
    id: '5',
    name: 'Eglinton',
    colour: '#f37021',
    ink: '#ffffff',
    trains: 1,
    stations: [
      s('Mount Dennis', -9, 6.6),
      s('Keelesdale', -8, 6.4),
      s('Caledonia', -7, 6.2),
      s('Fairbank', -5.7, 6),
      s('Oakwood', -4.4, 6),
      s('Cedarvale', -3, 6),
      s('Forest Hill', -2, 6),
      s('Chaplin', -1, 6),
      s('Avenue', 0, 6),
      s('Eglinton', 1, 6),
      s('Mount Pleasant', 2, 6),
      s('Leaside', 3, 6),
      s('Laird', 4, 6),
      s('Sunnybrook Park', 5, 6),
      s('Don Valley', 6, 6),
      s('Aga Khan Park & Museum', 7, 6),
      s('Wynford', 8, 6),
      s('Sloane', 9, 5.6),
      s("O'Connor", 10, 5.2),
      s('Pharmacy', 11, 4.8),
      s('Hakimi Lebovic', 12, 4.4),
      s('Golden Mile', 12.8, 4),
      s('Birchmount', 13.4, 3.3),
      s('Ionview', 13.8, 2.4),
      s('Kennedy', 14, 1.6),
    ],
  },
  {
    id: '6',
    name: 'Finch West',
    colour: '#969594',
    ink: '#ffffff',
    trains: 1,
    stations: [
      s('Humber College', -19.6, 14),
      s('Westmore', -18.8, 13.4),
      s('Martin Grove', -18, 13),
      s('Albion', -17.2, 13),
      s('Stevenson', -16.4, 13),
      s('Mount Olive', -15.6, 13),
      s('Rowntree Mills', -14.8, 13),
      s('Pearldale', -14, 13),
      s('Duncanwoods', -13.2, 13),
      s('Milvan-Rumike', -12.4, 13),
      s('Emery', -11.6, 13),
      s('Signet-Arrow', -10.8, 13),
      s('Norfinch-Oakdale', -10, 13),
      s('Jane and Finch', -9.2, 13),
      s('Driftwood', -8.4, 13),
      s('Tobermory', -7.6, 13),
      s('Sentinel', -6.8, 13),
      s('Finch West', -6, 13),
    ],
  },
];

/** Names alerts use that differ from ours, and how to compare names at all. */
const ALIASES: Record<string, string> = {
  vaughan: 'vaughan metropolitan centre',
  vmc: 'vaughan metropolitan centre',
  'eglinton west': 'cedarvale',
  'toronto metropolitan university': 'tmu',
  dundas: 'tmu',
  sheppard: 'sheppard-yonge',
  'sheppard yonge': 'sheppard-yonge',
  'bloor yonge': 'bloor-yonge',
  'science centre': 'don valley',
  'aga khan park and museum': 'aga khan park & museum',
  'jane & finch': 'jane and finch',
  'milvan rumike': 'milvan-rumike',
  'signet arrow': 'signet-arrow',
  'norfinch oakdale': 'norfinch-oakdale',
  'mount olive (kipling)': 'mount olive',
  'rowntree mills (islington)': 'rowntree mills',
  'emery (weston)': 'emery',
};

export function norm(name: string): string {
  const n = name
    .toLowerCase()
    .replace(/[.'’]/g, '')
    .replace(/ stations?$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return ALIASES[n] ?? n;
}

/** Where a station is on a line, by name, or -1. */
export function indexOn(line: Line, name: string | null): number {
  if (!name) return -1;
  const n = norm(name);
  return line.stations.findIndex((st) => norm(st.name) === n);
}

/** Every station once, with the lines that serve it. */
export function allStations(): (Station & { lines: LineId[] })[] {
  const byName = new Map<string, Station & { lines: LineId[] }>();
  for (const line of LINES) {
    for (const st of line.stations) {
      const have = byName.get(st.name);
      if (have) have.lines.push(line.id);
      else byName.set(st.name, { ...st, lines: [line.id] });
    }
  }
  return [...byName.values()];
}
