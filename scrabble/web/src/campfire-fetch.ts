/**
 * Campfire: every `fetch` in the bundle goes through here (esbuild `inject`), so the
 * vendored UI's `/api/scrabble...` calls reach this game's routes, `/api/sb/<game>...`.
 */
const real = globalThis.fetch.bind(globalThis);
function campfireFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const game = (globalThis as { __sbGame?: number }).__sbGame;
  if (typeof input === 'string' && input.startsWith('/api/scrabble') && game) {
    input = `/api/sb/${game}${input.slice('/api/scrabble'.length)}`;
  }
  return real(input, init);
}
export { campfireFetch as fetch };
