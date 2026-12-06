/**
 * Checks the call readout against the cases that are easy to get wrong.
 *
 * The count is the part worth testing. The feed reports the count *before* the
 * pitch, so every displayed count is a derivation, and the two derivations that
 * bite are fouls (a strike that cannot be the third) and foul tips (a strike
 * that can).
 *
 *   npx tsx packages/web/src/lib/verify-call.ts
 */

import type { Pitch } from '@baseball/shared';

import { callOf } from './outcome.js';

function pitch(over: Partial<Pitch> & { balls: number; strikes: number }): Pitch {
  return {
    id: 'x',
    gamePk: 1,
    atBatIndex: 0,
    pitchNumber: 1,
    inning: 1,
    half: 'top',
    timestamp: null,
    batter: null,
    pitcher: null,
    batSide: null,
    pitchHand: null,
    outs: 0,
    pitchType: null,
    call: null,
    isStrike: false,
    isBall: false,
    isInPlay: false,
    velocity: {} as Pitch['velocity'],
    location: {} as Pitch['location'],
    strikeZone: null,
    movement: {} as Pitch['movement'],
    trajectory: null,
    hit: null,
    atBatResult: null,
    playId: null,
    ...over,
  } as Pitch;
}

const cases: Array<[string, Pitch, string, string]> = [
  [
    'ball advances the count',
    pitch({ balls: 1, strikes: 2, isBall: true, call: { code: 'B', description: 'Ball' } }),
    'BALL',
    '2-2',
  ],
  [
    'called strike advances strikes',
    pitch({
      balls: 1,
      strikes: 1,
      isStrike: true,
      call: { code: 'C', description: 'Called Strike' },
    }),
    'CALLED STRIKE',
    '1-2',
  ],
  [
    'swinging strike is named as such',
    pitch({
      balls: 0,
      strikes: 0,
      isStrike: true,
      call: { code: 'S', description: 'Swinging Strike' },
    }),
    'SWINGING STRIKE',
    '0-1',
  ],
  [
    'foul with two strikes leaves the count alone',
    pitch({ balls: 3, strikes: 2, isStrike: true, call: { code: 'F', description: 'Foul' } }),
    'FOUL',
    '3-2',
  ],
  [
    'foul with one strike still adds one',
    pitch({ balls: 0, strikes: 1, isStrike: true, call: { code: 'F', description: 'Foul' } }),
    'FOUL',
    '0-2',
  ],
  [
    'foul tip is a strike, and can be the third',
    pitch({ balls: 1, strikes: 2, isStrike: true, call: { code: 'T', description: 'Foul Tip' } }),
    'STRIKE',
    '1-3',
  ],
  [
    'the pitch that ends the at-bat drops the count',
    pitch({
      balls: 3,
      strikes: 1,
      isBall: true,
      call: { code: 'B', description: 'Ball' },
      atBatResult: { event: 'Walk', description: 'Aaron Judge walks.', rbi: 0 },
    }),
    'BALL',
    '',
  ],
  [
    'in play reports the bat, not the count',
    pitch({
      balls: 2,
      strikes: 1,
      isInPlay: true,
      call: { code: 'X', description: 'In play, no out' },
      hit: { exitVelocity: 103.4, distance: 412 } as Pitch['hit'],
    }),
    'IN PLAY',
    '103 mph off the bat · 412 ft',
  ],
];

let failed = 0;
for (const [name, p, label, detail] of cases) {
  const got = callOf(p);
  const ok = got.label === label && got.detail === detail;
  if (!ok) failed += 1;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${name}\n     want ${label} / ${detail}\n     got  ${got.label} / ${got.detail} (${got.kind})`,
  );
}

console.log(failed === 0 ? '\nall call readouts correct' : `\n${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
