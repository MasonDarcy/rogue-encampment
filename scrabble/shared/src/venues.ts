/**
 * Where the games are played.
 *
 * Generated from the MLB Stats API (`/api/v1/venues?hydrate=location,timezone,
 * fieldInfo`) and committed rather than fetched, for two reasons: the scene
 * needs a latitude before it can draw the first frame, and a Stats API outage
 * should not leave the sun rising in the wrong place. The server hydrates
 * anything missing from this table at runtime and caches it, so a new ballpark
 * works without a redeploy.
 *
 * Coordinates are the park itself, not the city centre. That distinction is
 * worth keeping: weather is fetched at these points, and for a coastal park
 * like Oracle Park the difference from downtown is a real one.
 *
 * Includes spring-training sites, which is why there are more entries than
 * clubs.
 */

export type RoofType = 'open' | 'dome' | 'retractable';

export interface Venue {
  /** MLB Stats API venue id. */
  id: number;
  name: string;
  city: string;
  /** State or province abbreviation; empty for venues that report neither. */
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  /** IANA zone, used for local sunrise/sunset and forecast day boundaries. */
  timezone: string;
  /**
   * Whether the sky is in play. A dome means the weather is real but irrelevant
   * to what happens on the field, and the scene should not rain on the players.
   */
  roof: RoofType;
}

export const VENUES: readonly Venue[] = [
  { id: 1, name: "Angel Stadium", city: "Anaheim", region: "CA", country: "USA", latitude: 33.80019, longitude: -117.8824, timezone: "America/Los_Angeles", roof: "open" },
  { id: 2, name: "Oriole Park at Camden Yards", city: "Baltimore", region: "MD", country: "USA", latitude: 39.28379, longitude: -76.62169, timezone: "America/New_York", roof: "open" },
  { id: 3, name: "Fenway Park", city: "Boston", region: "MA", country: "USA", latitude: 42.34646, longitude: -71.09744, timezone: "America/New_York", roof: "open" },
  { id: 4, name: "Rate Field", city: "Chicago", region: "IL", country: "USA", latitude: 41.83, longitude: -87.63417, timezone: "America/Chicago", roof: "open" },
  { id: 5, name: "Progressive Field", city: "Cleveland", region: "OH", country: "USA", latitude: 41.49586, longitude: -81.68525, timezone: "America/New_York", roof: "open" },
  { id: 7, name: "Kauffman Stadium", city: "Kansas City", region: "MO", country: "USA", latitude: 39.05157, longitude: -94.48048, timezone: "America/Chicago", roof: "open" },
  { id: 12, name: "Tropicana Field", city: "St. Petersburg", region: "FL", country: "USA", latitude: 27.76778, longitude: -82.6525, timezone: "America/New_York", roof: "dome" },
  { id: 14, name: "Rogers Centre", city: "Toronto", region: "ON", country: "Canada", latitude: 43.64155, longitude: -79.38915, timezone: "America/Toronto", roof: "retractable" },
  { id: 15, name: "Chase Field", city: "Phoenix", region: "AZ", country: "USA", latitude: 33.4453, longitude: -112.06669, timezone: "America/Phoenix", roof: "retractable" },
  { id: 17, name: "Wrigley Field", city: "Chicago", region: "IL", country: "USA", latitude: 41.94817, longitude: -87.6555, timezone: "America/Chicago", roof: "open" },
  { id: 19, name: "Coors Field", city: "Denver", region: "CO", country: "USA", latitude: 39.75604, longitude: -104.99414, timezone: "America/Denver", roof: "open" },
  { id: 22, name: "UNIQLO Field at Dodger Stadium", city: "Los Angeles", region: "CA", country: "USA", latitude: 34.07368, longitude: -118.24053, timezone: "America/Los_Angeles", roof: "open" },
  { id: 31, name: "PNC Park", city: "Pittsburgh", region: "PA", country: "USA", latitude: 40.4469, longitude: -80.00575, timezone: "America/New_York", roof: "open" },
  { id: 32, name: "American Family Field", city: "Milwaukee", region: "WI", country: "USA", latitude: 43.02838, longitude: -87.97099, timezone: "America/Chicago", roof: "retractable" },
  { id: 680, name: "T-Mobile Park", city: "Seattle", region: "WA", country: "USA", latitude: 47.59133, longitude: -122.33251, timezone: "America/Los_Angeles", roof: "retractable" },
  { id: 2392, name: "Daikin Park", city: "Houston", region: "TX", country: "USA", latitude: 29.75697, longitude: -95.35551, timezone: "America/Chicago", roof: "retractable" },
  { id: 2394, name: "Comerica Park", city: "Detroit", region: "MI", country: "USA", latitude: 42.33912, longitude: -83.04869, timezone: "America/Detroit", roof: "open" },
  { id: 2395, name: "Oracle Park", city: "San Francisco", region: "CA", country: "USA", latitude: 37.77838, longitude: -122.38945, timezone: "America/Los_Angeles", roof: "open" },
  { id: 2500, name: "Tempe Diablo Stadium", city: "Tempe", region: "AZ", country: "USA", latitude: 33.40092, longitude: -111.9707, timezone: "America/Phoenix", roof: "open" },
  { id: 2507, name: "Hohokam Stadium", city: "Mesa", region: "AZ", country: "USA", latitude: 33.43831, longitude: -111.82973, timezone: "America/Phoenix", roof: "open" },
  { id: 2508, name: "Ed Smith Stadium", city: "Sarasota", region: "FL", country: "USA", latitude: 27.34795, longitude: -82.5174, timezone: "America/New_York", roof: "open" },
  { id: 2511, name: "Publix Field at Joker Marchant Stadium", city: "Lakeland", region: "FL", country: "USA", latitude: 28.07482, longitude: -81.95084, timezone: "America/New_York", roof: "open" },
  { id: 2518, name: "American Family Fields of Phoenix", city: "Phoenix", region: "AZ", country: "USA", latitude: 33.49202, longitude: -112.1727, timezone: "America/Phoenix", roof: "open" },
  { id: 2520, name: "Roger Dean Chevrolet Stadium", city: "Jupiter", region: "FL", country: "USA", latitude: 26.89096, longitude: -80.11637, timezone: "America/New_York", roof: "open" },
  { id: 2523, name: "George M. Steinbrenner Field", city: "Tampa", region: "FL", country: "USA", latitude: 27.97997, longitude: -82.50702, timezone: "America/New_York", roof: "open" },
  { id: 2526, name: "LECOM Park", city: "Bradenton", region: "FL", country: "USA", latitude: 27.48553, longitude: -82.57038, timezone: "America/New_York", roof: "open" },
  { id: 2529, name: "Sutter Health Park", city: "Sacramento", region: "CA", country: "USA", latitude: 38.57994, longitude: -121.51246, timezone: "America/Los_Angeles", roof: "open" },
  { id: 2530, name: "Peoria Stadium", city: "Peoria", region: "AZ", country: "USA", latitude: 33.63187, longitude: -112.23359, timezone: "America/Phoenix", roof: "open" },
  { id: 2532, name: "Scottsdale Stadium", city: "Scottsdale", region: "AZ", country: "USA", latitude: 33.48869, longitude: -111.92099, timezone: "America/Phoenix", roof: "open" },
  { id: 2534, name: "Charlotte Sports Park", city: "Port Charlotte", region: "FL", country: "USA", latitude: 26.99888, longitude: -82.18212, timezone: "America/New_York", roof: "open" },
  { id: 2536, name: "TD Ballpark", city: "Dunedin", region: "FL", country: "USA", latitude: 27.97458, longitude: -82.79133, timezone: "America/New_York", roof: "open" },
  { id: 2602, name: "Great American Ball Park", city: "Cincinnati", region: "OH", country: "USA", latitude: 39.09739, longitude: -84.50661, timezone: "America/New_York", roof: "open" },
  { id: 2603, name: "Surprise Stadium", city: "Surprise", region: "AZ", country: "USA", latitude: 33.62762, longitude: -112.37849, timezone: "America/Phoenix", roof: "open" },
  { id: 2680, name: "Petco Park", city: "San Diego", region: "CA", country: "USA", latitude: 32.70786, longitude: -117.15728, timezone: "America/Los_Angeles", roof: "open" },
  { id: 2681, name: "Citizens Bank Park", city: "Philadelphia", region: "PA", country: "USA", latitude: 39.90539, longitude: -75.16717, timezone: "America/New_York", roof: "open" },
  { id: 2700, name: "BayCare Ballpark", city: "Clearwater", region: "FL", country: "USA", latitude: 27.97159, longitude: -82.73171, timezone: "America/New_York", roof: "open" },
  { id: 2722, name: "Route 66 Stadium", city: "Springfield", region: "MO", country: "USA", latitude: 37.21078, longitude: -93.2797, timezone: "America/Chicago", roof: "open" },
  { id: 2735, name: "Journey Bank Ballpark", city: "Williamsport", region: "PA", country: "USA", latitude: 41.24198, longitude: -77.04751, timezone: "America/New_York", roof: "open" },
  { id: 2856, name: "Clover Park", city: "Port St. Lucie", region: "FL", country: "USA", latitude: 27.32493, longitude: -80.40689, timezone: "America/New_York", roof: "open" },
  { id: 2862, name: "Lee Health Sports Complex", city: "Fort Myers", region: "FL", country: "USA", latitude: 26.5378, longitude: -81.84197, timezone: "America/New_York", roof: "open" },
  { id: 2889, name: "Busch Stadium", city: "St. Louis", region: "MO", country: "USA", latitude: 38.62257, longitude: -90.19287, timezone: "America/Chicago", roof: "open" },
  { id: 3289, name: "Citi Field", city: "Flushing", region: "NY", country: "USA", latitude: 40.75753, longitude: -73.84559, timezone: "America/New_York", roof: "open" },
  { id: 3309, name: "Nationals Park", city: "Washington", region: "DC", country: "USA", latitude: 38.87286, longitude: -77.0075, timezone: "America/New_York", roof: "open" },
  { id: 3312, name: "Target Field", city: "Minneapolis", region: "MN", country: "USA", latitude: 44.98183, longitude: -93.27789, timezone: "America/Chicago", roof: "open" },
  { id: 3313, name: "Yankee Stadium", city: "Bronx", region: "NY", country: "USA", latitude: 40.82919, longitude: -73.9265, timezone: "America/New_York", roof: "open" },
  { id: 3809, name: "Camelback Ranch", city: "Glendale", region: "AZ", country: "USA", latitude: 33.51434, longitude: -112.29612, timezone: "America/Phoenix", roof: "open" },
  { id: 3834, name: "Goodyear Ballpark", city: "Goodyear", region: "AZ", country: "USA", latitude: 33.42892, longitude: -112.39027, timezone: "America/Phoenix", roof: "open" },
  { id: 4169, name: "loanDepot park", city: "Miami", region: "FL", country: "USA", latitude: 25.77796, longitude: -80.21952, timezone: "America/New_York", roof: "retractable" },
  { id: 4249, name: "Salt River Fields at Talking Stick", city: "Scottsdale", region: "AZ", country: "USA", latitude: 33.54523, longitude: -111.88552, timezone: "America/Phoenix", roof: "open" },
  { id: 4309, name: "JetBlue Park", city: "Ft. Myers", region: "FL", country: "USA", latitude: 26.55092, longitude: -81.76225, timezone: "America/New_York", roof: "open" },
  { id: 4629, name: "Sloan Park", city: "Mesa", region: "AZ", country: "USA", latitude: 33.43081, longitude: -111.882, timezone: "America/Phoenix", roof: "open" },
  { id: 4705, name: "Truist Park", city: "Atlanta", region: "GA", country: "USA", latitude: 33.89067, longitude: -84.46764, timezone: "America/New_York", roof: "open" },
  { id: 5000, name: "CACTI Park of the Palm Beaches", city: "West Palm Beach", region: "FL", country: "USA", latitude: 26.75475, longitude: -80.11316, timezone: "America/New_York", roof: "open" },
  { id: 5325, name: "Globe Life Field", city: "Arlington", region: "TX", country: "USA", latitude: 32.7473, longitude: -97.08182, timezone: "America/Chicago", roof: "retractable" },
  { id: 5355, name: "Las Vegas Ballpark", city: "Las Vegas", region: "NV", country: "USA", latitude: 36.15261, longitude: -115.32989, timezone: "America/Los_Angeles", roof: "open" },
  { id: 5380, name: "CoolToday Park", city: "North Port", region: "FL", country: "USA", latitude: 27.04422, longitude: -82.23593, timezone: "America/New_York", roof: "open" },
  { id: 5445, name: "Field of Dreams", city: "Dyersville", region: "IA", country: "USA", latitude: 42.49824, longitude: -91.05649, timezone: "America/Chicago", roof: "open" },
];

const BY_ID = new Map<number, Venue>(VENUES.map((v) => [v.id, v]));

/** Lowercased name, for the fallback path when a feed omits the venue id. */
const BY_NAME = new Map<string, Venue>(VENUES.map((v) => [v.name.toLowerCase(), v]));

export function venueById(id: number | null | undefined): Venue | null {
  if (id == null) return null;
  return BY_ID.get(id) ?? null;
}

export function venueByName(name: string | null | undefined): Venue | null {
  // Type-guarded rather than trusted: the feed's venue field is an object in
  // some payloads and a string in others, and a lookup should return null for
  // the wrong shape rather than throw inside a refresh loop.
  if (typeof name !== 'string' || !name) return null;
  return BY_NAME.get(name.trim().toLowerCase()) ?? null;
}

/** Resolve by id first, then by name. Either may be all the feed gives us. */
export function findVenue(
  id: number | null | undefined,
  name: string | null | undefined,
): Venue | null {
  return venueById(id) ?? venueByName(name);
}

/** "Seattle, WA" — how a place is named on the board and in the ticker. */
export function venuePlace(venue: Venue): string {
  return venue.region ? `${venue.city}, ${venue.region}` : venue.city;
}
