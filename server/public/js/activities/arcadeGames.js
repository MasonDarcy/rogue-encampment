/**
 * Game readers: what the Arcade knows about particular games, read straight from the console's
 * work RAM while the host plays. They turn bytes into a status line everyone sees (energy,
 * lives, where you are) and into happenings ("died in Norfair") that drive taking turns.
 *
 * Each reader:
 *   match    which games it's for (tested against the game's title)
 *   deaths   true if it can tell when the player dies (for "pass on each death")
 *   read(ram, mem) -> null when not in play (title screen, menus), otherwise
 *            { hud: [[label, value], ...], events: [{ text, kind }] }
 *            `mem` is the reader's own scratch space, kept between reads.
 *
 * Addresses are SNES work RAM ($7E0000-$7FFFFF), from the games' community RAM maps. Each
 * reader checks the values look sane before trusting them, so a ROM hack or another game on
 * the same cartridge just shows nothing instead of nonsense.
 */

const AREAS = ['Crateria', 'Brinstar', 'Norfair', 'Wrecked Ship', 'Maridia', 'Tourian', 'Ceres', 'Debug'];

export const GAMES = [
  {
    id: 'super-metroid',
    name: 'Super Metroid',
    match: /super metroid/i,
    deaths: true,
    read(r, mem) {
      const mode = r.u8(0x7e0998); // 0x08 = playing, 0x13-0x1A = the death sequence
      const prev = mem.mode;
      mem.mode = mode;
      if (mode < 0x06 || mode > 0x1b) return null;
      const hp = r.u16(0x7e09c2), maxHp = r.u16(0x7e09c4);
      const mi = r.u16(0x7e09c6), maxMi = r.u16(0x7e09c8);
      const sup = r.u16(0x7e09ca), maxSup = r.u16(0x7e09cc);
      const pb = r.u16(0x7e09ce), maxPb = r.u16(0x7e09d0);
      const area = AREAS[r.u8(0x7e079f)];
      if (!area || maxHp < 99 || maxHp > 2099 || hp > maxHp || mi > maxMi || maxMi > 999) return null;
      const events = [];
      if (prev === 0x08 && mode >= 0x13 && mode <= 0x1a) events.push({ text: `died in ${area}`, kind: 'death' });
      if (mem.area && area !== mem.area && mode === 0x08) events.push({ text: `made it to ${area}`, kind: 'game' });
      if (mode === 0x08) mem.area = area;
      if (mem.maxHp && maxHp > mem.maxHp) events.push({ text: 'found an Energy Tank', kind: 'game' });
      if (mem.maxMi != null && maxMi > mem.maxMi) events.push({ text: `found missiles (${maxMi} max)`, kind: 'game' });
      mem.maxHp = maxHp; mem.maxMi = maxMi;
      const hud = [['Energy', `${hp} / ${maxHp}`]];
      if (maxMi) hud.push(['Missiles', `${mi} / ${maxMi}`]);
      if (maxSup) hud.push(['Supers', `${sup} / ${maxSup}`]);
      if (maxPb) hud.push(['Power Bombs', `${pb} / ${maxPb}`]);
      hud.push(['Area', area]);
      return { hud, events };
    },
  },
  {
    id: 'super-mario-world',
    name: 'Super Mario World',
    match: /super mario world/i,
    deaths: true,
    read(r, mem) {
      const mode = r.u8(0x7e0100); // 0x0E = the map, 0x14 = in a level
      if (mode < 0x0b || mode > 0x16) { mem.anim = 0; return null; }
      const lives = r.u8(0x7e0dbe) + 1, coins = r.u8(0x7e0dbf);
      const power = ['Small', 'Super', 'Cape', 'Fire'][r.u8(0x7e0019)];
      const exits = r.u8(0x7e1f2e);
      const anim = r.u8(0x7e0071); // 0x09 = the death animation
      if (!power || lives > 100 || coins > 99 || exits > 120) return null;
      const events = [];
      if (mode === 0x14 && anim === 0x09 && mem.anim !== 0x09) events.push({ text: `lost a life (${Math.max(0, lives - 1)} left)`, kind: 'death' });
      mem.anim = anim;
      if (mem.exits != null && exits > mem.exits) events.push({ text: `found an exit (${exits} so far)`, kind: 'game' });
      mem.exits = exits;
      return { hud: [['Lives', String(lives)], ['Coins', String(coins)], ['Power', power], ['Exits', String(exits)]], events };
    },
  },
];

export const readerFor = (title) => GAMES.find((g) => g.match.test(title ?? '')) ?? null;
