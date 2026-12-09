import { useEffect, useState } from 'react';

/**
 * A phone, held either way: the page swaps its heavy animated scenes for light, plain ones.
 * Upright Jane's iPhone 13 mini is 375 wide; on its side it's 812 wide but only 375 tall.
 */
const QUERY = '(max-width: 640px), (max-height: 500px) and (pointer: coarse)';

/** Whether the screen is phone-narrow, following it as it changes (a phone turned sideways). */
export function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}
