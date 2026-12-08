/**
 * Everyone's character (the Campsite's sprites, public/diorama), standing next to their name in
 * the member list like an old game lobby: online people idle, offline people stand still in grey.
 *
 * A character is picked in the Campsite or from your profile card (user.hero). People who never
 * picked get one of the player classes from their id, so a list isn't all the same character.
 */

export const HEROES = {
  amazon: { label: 'Amazon', fps: 9 },
  valkyrie: { label: 'Amazon (Heavy)', fps: 9 },
  assassin: { label: 'Assassin', fps: 9 },
  barbarian: { label: 'Barbarian', fps: 9 },
  druid: { label: 'Druid', fps: 8 },
  necromancer: { label: 'Necromancer', fps: 9 },
  sorceress: { label: 'Sorceress', fps: 9 },
  paladin: { label: 'Paladin', fps: 9 },
  demon: { label: 'Demon', fps: 10 },
  goatman: { label: 'Goatman', fps: 9 },
  spirit: { label: 'Spirit', fps: 14 },
};
const CLASSES = ['amazon', 'assassin', 'barbarian', 'druid', 'necromancer', 'sorceress', 'paladin', 'valkyrie'];

/** The character someone shows: their pick, or one from their id. */
export const heroOf = (u) => (u && HEROES[u.hero] ? u.hero : CLASSES[(u?.id ?? 0) % CLASSES.length]);

const art = {};
export function loadHero(name) {
  art[name] ??= (async () => {
    const meta = await (await fetch(`/diorama/${name}.json`)).json();
    const img = new Image();
    img.src = `/diorama/${name}.png`;
    await img.decode();
    return { meta, img };
  })().catch(() => { delete art[name]; return null; });
  return art[name];
}

// Facing down and to the left: towards the chat, a little towards you.
const facing = (dirs) => (dirs <= 1 ? 0 : Math.round(dirs / 8));

const live = new Set(); // canvases on screen
let timer = 0;
function draw(c, now) {
  const A = c.__art;
  if (!A) return;
  const { meta, img } = A;
  const anim = meta.anims.idle;
  const [cw, ch] = meta.cell;
  const [ax, ay] = meta.anchor ?? [cw / 2, ch];
  const frame = c.__still ? 0 : Math.floor((now / 1000) * HEROES[c.__hero].fps + c.__phase) % anim.frames;
  if (frame === c.__frame) return;
  c.__frame = frame;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  // Feet on the bottom edge, about as tall as the box (big monsters a little smaller).
  const s = (c.height * 0.94) / Math.max(ay, 70) * (meta.cell[0] > 120 ? 0.85 : 1);
  const dir = Math.min(facing(meta.dirs), meta.dirs - 1);
  g.imageSmoothingEnabled = s < 1;
  g.drawImage(img, (anim.col + frame) * cw, dir * ch, cw, ch, Math.round(c.width / 2 - ax * s), Math.round(c.height - 1 - ay * s), Math.round(cw * s), Math.round(ch * s));
}
function tick() {
  const now = performance.now();
  for (const c of live) {
    if (!c.isConnected) { live.delete(c); continue; }
    draw(c, now);
  }
  timer = live.size ? setTimeout(tick, 1000 / 30) : 0;
}

/**
 * A small canvas with the user's character idling (or standing still, if `still`).
 * w × h in CSS pixels.
 */
export function heroSprite(u, { w = 40, h = 46, still = false } = {}) {
  const hero = heroOf(u);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const c = document.createElement('canvas');
  c.className = `hero-sprite ${still ? 'still' : ''}`;
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  c.title = HEROES[hero].label;
  c.__hero = hero;
  c.__still = still;
  c.__phase = ((u?.id ?? 0) * 7) % 16; // not everyone in step
  loadHero(hero).then((A) => {
    if (!A) return;
    c.__art = A;
    draw(c, performance.now());
    if (!still) { live.add(c); if (!timer) timer = setTimeout(tick, 0); }
  });
  return c;
}
