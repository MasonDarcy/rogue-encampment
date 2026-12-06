/**
 * The call, said plainly.
 *
 * The board carries the count and the log carries the history, but neither
 * answers the question you actually have a second after the ball arrives: was
 * that a ball, a strike, or did he hit it? Reading it off a 0-2 in small amber
 * LEDs means knowing that the second digit is strikes and that it changed. This
 * says the word instead, in the largest type on the page, colour-coded, sitting
 * on the field where the eye already is.
 *
 * It holds until the next pitch rather than fading. A message that has to be
 * caught within a second is no use to someone who looked away.
 */

import { useEffect, useRef, useState } from 'react';

import type { Pitch } from '@baseball/shared';

import { callOf } from '../lib/outcome.js';

export function CallFlash({ pitch }: { pitch: Pitch | null }) {
  // Bumped per pitch and used as a key, which remounts the node and so restarts
  // the entry animation. Two identical calls in a row still register as two.
  const [pulse, setPulse] = useState(0);
  const lastId = useRef<string | null>(null);

  useEffect(() => {
    if (!pitch || pitch.id === lastId.current) return;
    lastId.current = pitch.id;
    setPulse((n) => n + 1);
  }, [pitch]);

  if (!pitch) return null;

  const call = callOf(pitch);
  // Set on the last pitch of a plate appearance: what the whole at-bat came to.
  const result = pitch.atBatResult;

  return (
    <div key={pulse} className={`call-flash kind-${call.kind}`} aria-live="polite">
      <span className="call-word">{call.label}</span>
      {call.detail && <span className="call-detail">{call.detail}</span>}
      {result && <span className="call-result">{result.event}</span>}
    </div>
  );
}
