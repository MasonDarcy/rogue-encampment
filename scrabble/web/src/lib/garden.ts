/**
 * Small helpers the gardens share.
 *
 * Both the beds under the board and the wild meadow either side of it need the
 * same two things: a repeatable pseudo-random number, and a way to lighten or
 * darken a player's colour. They lived in ScoreGarden until there were two
 * callers.
 */

/**
 * Deterministic jitter from a string and an index, in 0..1.
 *
 * Deterministic is the whole point. The board polls every couple of seconds and
 * every poll re-renders the scenery; if a flower's position came from
 * `Math.random()` the meadow would twitch on every poll. Seeding from the
 * character id and the flower's index means flower seven belongs where flower
 * seven has always been, and two players on identical scores still get
 * different-looking gardens.
 */
export function wobble(seed: string, i: number): number {
  let h = 2166136261;
  for (const ch of `${seed}:${i}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

/** Mix two hex colours, `t` of the way from `a` to `b`. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => Number.parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => Number.parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i]! - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
