/**
 * Pitch outcome, as a category.
 *
 * Deliberately not in a component file. React Fast Refresh can only patch a
 * module in place if everything it exports is a component; a stray helper export
 * forces a full page reload on every edit, which is both slow and a good way to
 * end up looking at a blank page mid-session.
 */

import type { Pitch } from '@baseball/shared';

export type Outcome = 'ball' | 'strike' | 'inplay';

export function outcomeOf(pitch: Pitch): Outcome {
  if (pitch.isInPlay) return 'inplay';
  if (pitch.isStrike) return 'strike';
  return 'ball';
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  ball: 'Ball',
  strike: 'Strike',
  inplay: 'In play',
};

/**
 * The call, as it should be announced.
 *
 * `outcomeOf` above is the three-way split the plots colour by. This is the
 * finer reading a person wants: it separates a foul from a strike (both are
 * `isStrike`, and conflating them makes a nine-pitch at-bat look like it ended
 * eight times), and it carries the count the pitch produced rather than the one
 * it started from.
 */
export type Call = 'ball' | 'strike' | 'foul' | 'inplay';

export interface CallDisplay {
  kind: Call;
  /** Short enough to set very large. */
  label: string;
  /** The resulting count, or what the bat did. */
  detail: string;
}

export function callOf(pitch: Pitch): CallDisplay {
  const desc = pitch.call?.description ?? '';
  // A foul tip caught cleanly is a strike like any other and can end the
  // at-bat; every other foul cannot. They differ only in the description.
  const isFoulTip = /foul\s*tip/i.test(desc);
  const isFoul = /foul/i.test(desc) && !isFoulTip;

  const kind: Call = pitch.isInPlay
    ? 'inplay'
    : isFoul
      ? 'foul'
      : pitch.isStrike
        ? 'strike'
        : 'ball';

  // The feed reports the count *before* the pitch; what a viewer wants to see
  // is where it left them.
  let balls = pitch.balls;
  let strikes = pitch.strikes;
  if (kind === 'ball') balls += 1;
  else if (kind === 'strike') strikes += 1;
  else if (kind === 'foul') strikes = Math.min(2, strikes + 1);

  const label =
    kind === 'inplay'
      ? 'IN PLAY'
      : kind === 'foul'
        ? 'FOUL'
        : kind === 'ball'
          ? 'BALL'
          : /swinging|missed/i.test(desc)
            ? 'SWINGING STRIKE'
            : /called/i.test(desc)
              ? 'CALLED STRIKE'
              : 'STRIKE';

  // Only while the at-bat is still going. The pitch that ends one produces a
  // count that is arithmetically right and never spoken: nobody says a walk was
  // 4-1. Past that point the result underneath is the answer, so the count goes.
  let detail = pitch.atBatResult ? '' : `${balls}-${strikes}`;

  if (kind === 'inplay') {
    const ev = pitch.hit?.exitVelocity;
    const dist = pitch.hit?.distance;
    detail = ev != null ? `${Math.round(ev)} mph off the bat` : desc || 'hit';
    if (ev != null && dist != null && dist > 100) detail += ` · ${Math.round(dist)} ft`;
  }

  return { kind, label, detail };
}
