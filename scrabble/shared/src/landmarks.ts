/**
 * Places to put on a local map, so distances mean something.
 *
 * A plot with range rings and nothing else is arithmetic, not a map: "160km at 71
 * degrees" tells you nothing unless you already know what is 160km northeast. A dozen
 * named towns turn the same plot into somewhere recognisable.
 *
 * `fromKm` is the radius at which a place becomes worth showing. Madoc and Tweed
 * matter on a 100km plot and are noise on a 1600km one; Thunder Bay is the reverse.
 * Without this the wide view is a solid mat of labels and the close view is empty.
 *
 * Coordinates are town centres, rounded to three decimals — about a hundred metres,
 * which is far finer than a label on a 300km plot can express.
 */

export interface Landmark {
  name: string;
  latitude: number;
  longitude: number;
  /** Only draw this when the plot reaches at least this far out, in km. */
  fromKm: number;
  /** Bigger dot and heavier label for places worth finding first. */
  major?: boolean;
}

export const LANDMARKS: readonly Landmark[] = [
  // Immediate neighbours: only useful close in.
  { name: 'Madoc', latitude: 44.511, longitude: -77.474, fromKm: 0 },
  { name: 'Tweed', latitude: 44.476, longitude: -77.312, fromKm: 0 },
  { name: 'Marmora', latitude: 44.484, longitude: -77.681, fromKm: 0 },
  { name: 'Stirling', latitude: 44.298, longitude: -77.548, fromKm: 100 },
  { name: 'Campbellford', latitude: 44.306, longitude: -77.799, fromKm: 100 },
  { name: 'Bancroft', latitude: 45.058, longitude: -77.856, fromKm: 100 },

  // The towns you would actually drive to.
  { name: 'Belleville', latitude: 44.163, longitude: -77.383, fromKm: 0, major: true },
  { name: 'Trenton', latitude: 44.101, longitude: -77.577, fromKm: 100 },
  { name: 'Peterborough', latitude: 44.309, longitude: -78.32, fromKm: 100, major: true },
  { name: 'Kingston', latitude: 44.231, longitude: -76.486, fromKm: 100, major: true },
  { name: 'Napanee', latitude: 44.249, longitude: -76.951, fromKm: 100 },
  { name: 'Cobourg', latitude: 43.96, longitude: -78.166, fromKm: 300 },

  // Cities.
  { name: 'Ottawa', latitude: 45.421, longitude: -75.697, fromKm: 300, major: true },
  { name: 'Toronto', latitude: 43.653, longitude: -79.383, fromKm: 300, major: true },
  { name: 'Oshawa', latitude: 43.897, longitude: -78.865, fromKm: 300 },
  { name: 'Barrie', latitude: 44.389, longitude: -79.69, fromKm: 300 },
  { name: 'Huntsville', latitude: 45.327, longitude: -79.216, fromKm: 300 },
  { name: 'Pembroke', latitude: 45.827, longitude: -77.111, fromKm: 300 },
  { name: 'Montreal', latitude: 45.502, longitude: -73.567, fromKm: 800, major: true },
  { name: 'Sudbury', latitude: 46.49, longitude: -80.991, fromKm: 800, major: true },
  { name: 'North Bay', latitude: 46.309, longitude: -79.461, fromKm: 800 },
  { name: 'Niagara Falls', latitude: 43.09, longitude: -79.075, fromKm: 800 },
  { name: 'London', latitude: 42.984, longitude: -81.246, fromKm: 800 },
  { name: 'Quebec City', latitude: 46.813, longitude: -71.208, fromKm: 800 },
  { name: 'Sault Ste. Marie', latitude: 46.523, longitude: -84.355, fromKm: 800 },

  // Only on the widest view, where the question is "is the province alight".
  { name: 'Timmins', latitude: 48.477, longitude: -81.33, fromKm: 1600, major: true },
  { name: 'Thunder Bay', latitude: 48.38, longitude: -89.247, fromKm: 1600, major: true },
  { name: 'Windsor', latitude: 42.317, longitude: -83.036, fromKm: 1600 },
  { name: 'Moosonee', latitude: 51.278, longitude: -80.647, fromKm: 1600 },
  { name: 'Kapuskasing', latitude: 49.417, longitude: -82.433, fromKm: 1600 },
  { name: 'Kenora', latitude: 49.767, longitude: -94.489, fromKm: 1600 },
  { name: 'Val-d’Or', latitude: 48.097, longitude: -77.797, fromKm: 1600 },
];

/** The landmarks worth drawing on a plot of this radius. */
export const landmarksWithin = (radiusKm: number): Landmark[] =>
  LANDMARKS.filter((l) => radiusKm >= l.fromKm);
