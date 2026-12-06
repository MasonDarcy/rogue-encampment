/**
 * Where the family is: at the cottage for the summer, in Toronto the rest of the year.
 *
 * The pages that dress for it ask this. Thanksgiving to the Victoria Day weekend is
 * the city, near enough; the dates are a rule of thumb, so a link can say otherwise
 * with ?home=toronto or ?home=cottage, which is also how to look at the other one.
 */
export type Home = 'toronto' | 'cottage';

export function homeSeason(now = new Date()): Home {
  const asked = new URLSearchParams(window.location.search).get('home');
  if (asked === 'toronto' || asked === 'cottage') return asked;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const city = m >= 11 || m <= 4 || (m === 10 && d >= 15) || (m === 5 && d < 20);
  return city ? 'toronto' : 'cottage';
}
