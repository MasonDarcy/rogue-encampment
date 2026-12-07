// Stand-in for Campfire's database: the Reliquary's state lives in this browser.
export const KEY = 'reliquary.state';
export const sql = () => ({ run: (json) => { try { localStorage.setItem(KEY, json); } catch { /* private mode */ } } });
