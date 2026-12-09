/*
 * Phones get the simple Campfire: just the text channels (/m/, see public/m/m.js). This runs
 * before the full app loads, so a phone doesn't download all of it first. A narrow window on a
 * computer stays on the full app (the check is for a small touch screen).
 *
 * /?full=1 keeps this phone on the full site from then on (linked from the simple version's
 * menu); /?simple=1 goes back to the simple one.
 */
(() => {
  const KEY = 'campfire.fullSite';
  const q = new URLSearchParams(location.search);
  try {
    if (q.has('full')) localStorage.setItem(KEY, '1');
    if (q.has('simple')) localStorage.removeItem(KEY);
    if (localStorage.getItem(KEY) === '1') return;
  } catch { /* no storage: go by the screen alone */ }
  if (matchMedia('(max-width: 760px) and (pointer: coarse)').matches) location.replace('/m/');
})();
