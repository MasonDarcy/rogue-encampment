/**
 * Runs the friends' table's Warcraft simulation headless, for whole games at a time,
 * and checks it behaves: armies stay inside their food, battles happen, the dead stay
 * dead, workers bring gold and lumber home, heroes explore and come back when they fall,
 * nothing wanders off the lawn or turns into NaN — and, over many games, the player
 * ahead wins the war.
 *
 *   npx tsx packages/web/src/lib/verify-wc2-sim.ts
 */

import { WC2_BUILDINGS, WC2_CLASSES, WC2_MINE } from './wc2-units.js';
import {
  GOLD_PER_POINT,
  HERO_RESPAWN_MS,
  REINFORCE_MS,
  WOODS_REACH,
  UNIT_GOLD,
  World,
  BUILD_ORDER,
  ARMS_FROM_TURN,
  BUILDING_HP,
  LEASH,
  armyCap,
  MINE_DISTANCE,
  armyLimit,
  buildingsFor,
  foodFor,
  hallFor,
  facingOf,
  sheetRow,
  unitGold,
  type Player,
  type Terrain,
  type Vec,
} from './wc2-sim.js';

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

/** A seeded random, so a failing game can be played again exactly. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A lawn like the real one: the board in the middle, a stream across, edges all round,
 * and woods down the left side and along the bottom.
 */
function lawn(width = 820, height = 900): Terrain {
  const board = { x1: 220, y1: 40, x2: 600, y2: 460 };
  const streamY = (x: number) => 520 + Math.sin(x / 90) * 40;
  const wood = (p: Vec) => p.x < 40 || p.y > height - 40;
  return {
    width,
    height,
    covers: [board],
    water: (p: Vec) => Math.abs(p.y - streamY(p.x)) < 18,
    rough: wood,
    wood,
    open: (p: Vec, r = 0) =>
      p.x - r >= 40 &&
      p.x + r <= width &&
      p.y - r >= 0 &&
      p.y + r <= height - 40 &&
      !(p.x + r > board.x1 && p.x - r < board.x2 && p.y + r > board.y1 && p.y - r < board.y2) &&
      Math.abs(p.y - streamY(p.x)) > 18 + r * 0.5,
  };
}

// --- the arithmetic -------------------------------------------------------------------

check(hallFor(0) === 'hall' && hallFor(120) === 'stronghold' && hallFor(250) === 'fortress', 'the hall grows: great hall, stronghold, fortress');
check(buildingsFor(0).join() === 'farm' && buildingsFor(20).includes('barracks'), 'a base starts with a farm, and its barracks at twenty points');
check(buildingsFor(1000).length === BUILD_ORDER.length && buildingsFor(1000).filter((b) => b === 'farm').length === 4, 'and in the end has everything, four farms among it');
check(buildingsFor(300).includes('aerie'), 'a game that ends round three hundred has put up the lot');
check(foodFor(1) === 3 && foodFor(4) === 9, 'farms are food: one farm feeds three, four feed nine');
check(armyLimit('grunt', 1) === 3 && armyLimit('grunt', 4) === 9, 'three grunts on one farm, nine on four');
check(armyLimit('dragon', 4) === 4 && armyLimit('dragon', 1) === 1, 'dragons eat more: four on four farms, one on one');
check(unitGold('grunt') === UNIT_GOLD && unitGold('dragon') === UNIT_GOLD * 2, 'a dragon costs two grunts');
check(15 * GOLD_PER_POINT === UNIT_GOLD, 'a fifteen-point word pays for a grunt');
check(
  [[0, -1, 0], [1, -1, 1], [1, 0, 2], [1, 1, 3], [0, 1, 4], [-1, 1, 5], [-1, 0, 6], [-1, -1, 7]].every(
    ([dx, dy, f]) => facingOf(dx!, dy!) === f,
  ),
  'eight facings, north round to north-west',
);
check(
  sheetRow(6).row === 2 && sheetRow(6).mirror && sheetRow(2).row === 2 && !sheetRow(2).mirror && sheetRow(7).row === 1,
  'the west side is the east side mirrored',
);
check(armyCap(0) === 0 && armyCap(ARMS_FROM_TURN - 1) === 0, `no soldiers for the first ${ARMS_FROM_TURN} turns`);
check(armyCap(ARMS_FROM_TURN) === 1 && armyCap(30) > armyCap(15), 'then one, and more as the game goes on');

/** Under the board, in the fake lawn: where nobody should ever be. */
const BOARD = { x1: 220, y1: 40, x2: 600, y2: 460 };
const underBoard = (p: Vec) => p.x > BOARD.x1 && p.x < BOARD.x2 && p.y > BOARD.y1 && p.y < BOARD.y2;

// --- one game, watched closely --------------------------------------------------------

/** Leader first, last place last: two of each side. */
const ROSTER = ['orcwarrior', 'paladin', 'trollhunter', 'humanmage'];

/**
 * A game: a turn every minute, somebody playing a word (the leader a little more often,
 * and bigger) or now and then passing. Watched second by second for anything that should
 * never happen.
 */
function game(seed: number, scores: number[], minutes: number, every = 60) {
  const random = seeded(seed);
  const terrain = lawn();
  const world = new World(terrain, random);
  const players: Player[] = ROSTER.slice(0, scores.length).map((id, i) => ({ id, score: scores[i]! }));
  let turns = 0;
  world.sync(players, null, turns);

  let bad = '';
  let overFood = '';
  let walledIn = 0;
  let peonsWalledIn = 0;
  let damaged = '';
  let trespass = 0;
  let hidden = 0;
  let early = '';
  let truceBroken = '';
  let heroOut = false;
  let fled = 0;
  const battlegrounds: Vec[] = [];
  const kinds = new Map<string, Set<string>>();
  const died = new Set<number>();
  let diedHidden = 0;
  for (let s = 0; s < minutes * 60; s += 1) {
    world.step(1000);
    if (s % every === every - 1) {
      const who = random() < 0.4 ? 0 : Math.floor(random() * players.length);
      if (random() > 0.2) players[who]!.score += Math.round(8 + random() * (who === 0 ? 30 : 20));
      turns += 1;
      world.sync(players, null, turns);
      world.turn(players[who]!.id);
    }
    if (turns < ARMS_FROM_TURN && world.units.some((u) => !u.hero)) early = `a soldier at turn ${turns}`;
    if (turns < ARMS_FROM_TURN && world.units.some((u) => u.hero && u.order === 'scout')) heroOut = true;
    if (turns < ARMS_FROM_TURN && [...world.tally.values()].some((t) => t.kills > 0)) truceBroken = `a kill at turn ${turns}`;
    const bg = world.battleground;
    if (bg && !battlegrounds.some((b) => b.x === bg.x && b.y === bg.y)) battlegrounds.push({ ...bg });
    for (const u of world.units) {
      if (u.fleeing && !died.has(u.uid)) fled += 1;
      if (!u.hero) kinds.set(u.faction, (kinds.get(u.faction) ?? new Set()).add(u.type));
    }
    if (turns < ARMS_FROM_TURN && [...world.factions.values()].some((f) => f.squad)) early = `a war party at turn ${turns}`;
    for (const u of world.units) {
      if (u.state === 'dying') {
        if (!died.has(u.uid) && underBoard(u.pos)) diedHidden += 1;
        died.add(u.uid);
        continue;
      }
      if (underBoard(u.pos)) hidden += 1;
    }
    for (const u of world.units) {
      if (u.state !== 'dying' && u.type !== 'dragon' && u.type !== 'gryphon' && insideABuilding(world, u.pos)) walledIn += 1;
    }
    for (const p of world.peons) {
      if (!p.inside && insideABuilding(world, p.pos)) peonsWalledIn += 1;
    }
    for (const u of world.units) {
      if (!Number.isFinite(u.pos.x) || !Number.isFinite(u.pos.y)) bad = `unit ${u.uid} at NaN`;
      if (u.pos.x < 0 || u.pos.x > terrain.width || u.pos.y < 0 || u.pos.y > terrain.height) bad = `unit ${u.uid} off the lawn`;
      // Only a scout has any business at somebody else's base during a game (and one
      // that lost its nerve out there may run home past it).
      if (u.state !== 'dying' && u.order !== 'scout' && !u.fleeing) {
        for (const g of world.factions.values()) if (g.id !== u.faction && Math.hypot(u.pos.x - g.home.x, u.pos.y - g.home.y) < 90) trespass += 1;
      }
    }
    for (const f of world.factions.values()) {
      const { fed, food } = world.food(f.id);
      if (fed > food) overFood = `${f.id}: eating ${fed}, food for ${food}`;
      for (const b of [f.hall, ...f.buildings]) if (b.hp < BUILDING_HP[b.kind] || b.destroyed) damaged = `${f.id} ${b.kind}`;
    }
  }
  return { world, players, bad, overFood, walledIn, damaged, trespass, hidden, diedHidden, early, turns, peonsWalledIn, truceBroken, heroOut, fled, kinds, battlegrounds };
}

/** Whether a point is well inside a hall, a building or a mine: deep in, not grazing an edge. */
function insideABuilding(world: World, p: Vec): boolean {
  const boxes: { x: number; y: number; hw: number; hh: number }[] = [];
  for (const f of world.factions.values()) {
    for (const b of [f.hall, ...f.buildings]) {
      if (!b.pos || b.destroyed) continue;
      const size = WC2_BUILDINGS[b.kind];
      boxes.push({ x: b.pos.x, y: b.pos.y, hw: size.width * 0.25, hh: size.height * 0.25 });
    }
    boxes.push({ x: f.mine.x, y: f.mine.y, hw: WC2_MINE.width * 0.25, hh: WC2_MINE.height * 0.25 });
  }
  return boxes.some((b) => Math.abs(p.x - b.x) < b.hw && Math.abs(p.y - b.y) < b.hh);
}

const one = game(7, [220, 150, 90, 40], 25, 40);
check(one.early === '', `no soldiers before their time${one.early ? ` (${one.early})` : ''}`);
check(one.heroOut, 'but the heroes ride out exploring in the opening');
check(one.truceBroken === '', `and nobody fights before the patrols start${one.truceBroken ? ` (${one.truceBroken})` : ''}`);
check(
  [...one.kinds.values()].some((k) => k.size >= 3),
  `armies are a mix (${[...one.kinds.entries()].map(([f, k]) => `${f}: ${[...k].join('/')}`).join('; ')})`,
);
check(one.fled === 0, `everyone fights to the death, heroes too: none runs${one.fled ? ` (${one.fled} unit-seconds one did)` : ''}`);
check(one.battlegrounds.length >= 3, `battles break out in different places (${one.battlegrounds.length} battlegrounds)`);
check(
  one.battlegrounds.every((b) => [...one.world.factions.values()].every((f) => Math.hypot(b.x - f.home.x, b.y - f.home.y) > 150)),
  "and never in anybody's yard",
);
check(one.hidden === 0, `nobody stands under the board${one.hidden ? ` (${one.hidden} unit-seconds there)` : ''}`);
check(one.diedHidden === 0, `and nobody dies there, out of sight${one.diedHidden ? ` (${one.diedHidden} did)` : ''}`);
check(one.bad === '', `nothing wanders off the lawn or turns into NaN${one.bad ? ` (${one.bad})` : ''}`);
check(one.overFood === '', `no army outgrows its food${one.overFood ? ` (${one.overFood})` : ''}`);
const tally = [...one.world.tally.entries()];
const kills = tally.reduce((s, [, t]) => s + t.kills, 0);
const losses = tally.reduce((s, [, t]) => s + t.losses, 0);
check(kills >= 6, `patrols meet and fight: ${kills} kills in ${one.turns} turns`);
check(losses >= kills, `every kill is somebody's loss (${losses} lost, ${kills} killed; sappers die by their own hand)`);
check(one.damaged === '', `no base is attacked during a game${one.damaged ? ` (${one.damaged} was)` : ''}`);
check(one.trespass === 0, `nobody but a scout goes near another base${one.trespass ? ` (${one.trespass} seconds somebody did)` : ''}`);
check(tally.every(([, t]) => t.trips > 0), "every faction's peons work their mine");
{
  // The woods on the fake lawn: down the left side and along the bottom.
  const woodsFrom = (p: Vec) => Math.min(p.x - 40, 900 - 40 - p.y);
  const wooded = [...one.world.factions.values()].filter((f) => woodsFrom(f.home) < WOODS_REACH - 40);
  check(
    wooded.length > 0 && wooded.every((f) => one.world.tally.get(f.id)!.lumber > 0),
    `and every base with woods in reach cuts wood (${tally.map(([id, t]) => `${id} ${t.lumber}`).join(', ')} loads)`,
  );
  const bases = wooded.filter((f) => f.buildings.some((b) => b.kind === 'mill' && b.pos));
  // Nearer the woods than its hall is — unless the hall is already at the trees' edge,
  // and the mill goes wherever it fits.
  const woodsSide = (f: (typeof bases)[number]) =>
    woodsFrom(f.home) < 120 || woodsFrom(f.buildings.find((b) => b.kind === 'mill')!.pos!) < woodsFrom(f.home);
  check(bases.length > 0 && bases.every(woodsSide), 'a lumber mill goes up on the side of its base nearest the woods');
}
check(
  one.world.units.every((u) => u.state !== 'dying' || one.world.time - u.since < 10_000),
  'the dead are cleared away',
);
check(one.walledIn === 0, `nobody stands inside a building${one.walledIn ? ` (${one.walledIn} times somebody did)` : ''}`);
check(one.peonsWalledIn === 0, `and no peon walks through one${one.peonsWalledIn ? ` (${one.peonsWalledIn} times one did)` : ''}`);
{
  // The road from each hall to its mine stays open: nothing built across it.
  const blocked: string[] = [];
  for (const f of one.world.factions.values()) {
    for (const b of f.buildings) {
      if (!b.pos) continue;
      const size = WC2_BUILDINGS[b.kind];
      for (let t = 0.3; t <= 0.7; t += 0.05) {
        const x = f.home.x + (f.mine.x - f.home.x) * t;
        const y = f.home.y + (f.mine.y - f.home.y) * t;
        if (Math.abs(x - b.pos.x) < size.width * 0.36 && Math.abs(y - b.pos.y) < size.height * 0.36) blocked.push(`${f.id} ${b.kind}`);
      }
    }
  }
  check(blocked.length === 0, `nothing is built between a hall and its mine${blocked.length ? ` (${[...new Set(blocked)].join(', ')})` : ''}`);
}
check(
  [...one.world.factions.values()].every((f) => f.known.size > 0),
  `scouts find the others (${[...one.world.factions.values()].map((f) => `${f.id} knows ${f.known.size}`).join(', ')})`,
);
const factions = [...one.world.factions.values()];
const homes = factions.map((f) => f.home);
const apart = Math.min(...homes.flatMap((a, i) => homes.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
check(apart > 200, `the bases stand well apart (closest ${apart.toFixed(0)}px)`);
check(homes.every((h) => lawn().open(h, 20)), 'every hall is on open grass');
const mineGaps = factions.map((f) => Math.hypot(f.mine.x - f.home.x, f.mine.y - f.home.y));
check(
  mineGaps.every((d) => d > MINE_DISTANCE * 0.6 && d < MINE_DISTANCE * 1.4),
  `every base has its own mine a few tiles off (${mineGaps.map((d) => d.toFixed(0)).join(', ')}px)`,
);
check(
  factions.every((f) => factions.every((g) => g === f || Math.hypot(f.mine.x - g.home.x, f.mine.y - g.home.y) > Math.hypot(f.mine.x - f.home.x, f.mine.y - f.home.y))),
  "and each mine is nearer its own hall than anybody else's",
);
// Every building, every hall and every mine, as boxes: none of them overlapping.
const boxes = factions.flatMap((f) => [
  ...[f.hall, ...f.buildings].filter((b) => b.pos).map((b) => ({ at: b.pos!, size: WC2_BUILDINGS[b.kind], what: `${f.id} ${b.kind}` })),
  { at: f.mine, size: WC2_MINE, what: `${f.id} mine` },
]);
const overlaps = boxes.flatMap((a, i) =>
  boxes.slice(i + 1).filter((b) =>
    Math.abs(a.at.x - b.at.x) < (a.size.width + b.size.width) * 0.3 && Math.abs(a.at.y - b.at.y) < (a.size.height + b.size.height) * 0.3,
  ).map((b) => `${a.what} / ${b.what}`),
);
check(overlaps.length === 0, `no two buildings stand on each other${overlaps.length ? ` (${overlaps.join('; ')})` : ''}`);
const placed = factions.reduce((n, f) => n + f.buildings.filter((b) => b.pos).length, 0);
const earned = factions.reduce((n, f) => n + f.buildings.length, 0);
// Four bases round a board this size are crowded on purpose, so "most" is two in three.
check(placed >= earned * 0.65, `most of what the bases have earned found room on the lawn (${placed} of ${earned})`);
for (const [id, t] of tally) console.log(`     ${id.padEnd(12)} ${String(t.kills).padStart(3)} kills ${String(t.losses).padStart(3)} lost`);

// --- bases stay where they are ---------------------------------------------------------------

/*
 * Once a base is laid out it stays there all game. The lawn grows taller as the panels
 * fill, panels grow over the grass, a player joins late: none of it moves anybody's base.
 */
{
  const world = new World(lawn(), seeded(17));
  world.sync([{ id: 'orcwarrior', score: 120 }, { id: 'paladin', score: 90 }], null, 10);
  world.step(5000);
  const where = () =>
    [...world.factions.values()].map((f) => [f.id, f.home.x, f.home.y, f.mine.x, f.mine.y, ...f.buildings.flatMap((b) => [b.pos?.x, b.pos?.y])].join());
  const before = where();
  const taller = lawn(820, 1100);
  world.setTerrain({ ...taller, covers: [{ x1: 220, y1: 40, x2: 600, y2: 520 }] });
  world.step(5000);
  world.sync([{ id: 'orcwarrior', score: 120 }, { id: 'paladin', score: 90 }, { id: 'humanmage', score: 0 }], null, 11);
  world.step(5000);
  const after = where();
  check(before.every((b, i) => b === after[i]), 'no base moves when the lawn grows, the board grows, or a player joins');
  const late = world.factions.get('humanmage')!;
  const others = [...world.factions.values()].filter((f) => f !== late);
  check(others.every((f) => Math.hypot(f.home.x - late.home.x, f.home.y - late.home.y) > 200), 'and a latecomer builds well away from the others');
}

// --- a spell cast at the table crosses the field, and harms nothing ---------------------------

{
  const world = new World(lawn(), seeded(23));
  world.sync([{ id: 'undeadwarlock', score: 80 }, { id: 'paladin', score: 80 }], null, 10);
  world.step(2000);
  world.cast('undeadwarlock', 'paladin', 'deathcoil');
  check(world.missiles.some((m) => m.kind === 'coil' && m.faction === 'undeadwarlock'), 'a Death Coil cast at the table flies across the field');
  world.cast('paladin', 'undeadwarlock', 'sapper');
  for (let s = 0; s < 20; s += 1) world.step(500);
  check(world.missiles.length === 0, 'and lands');
  check(
    [...world.factions.values()].every((f) => [f.hall, ...f.buildings].every((b) => b.hp === BUILDING_HP[b.kind] && !b.destroyed)),
    'without harming any base',
  );
}

// --- a long game between two: the war parties keep meeting -----------------------------

/*
 * Two players, a turn every few minutes, as at the friends' table: the war parties must
 * meet and fight again and again, not pass each other by.
 */
{
  const random = seeded(29);
  const world = new World(lawn(), random);
  const players = [{ id: 'ogreshaman', score: 150 }, { id: 'trollhunter', score: 120 }];
  let turns = 14;
  world.sync(players, null, turns);
  let kills = 0;
  for (let t = 0; t < 16; t += 1) {
    const who = players[t % 2]!;
    who.score += 12;
    turns += 1;
    world.sync(players, null, turns);
    world.turn(who.id);
    for (let s = 0; s < 180; s += 1) world.step(1000);
  }
  kills = [...world.tally.values()].reduce((n, t) => n + t.kills, 0);
  check(kills >= 15, `two players, a turn every three minutes: they keep fighting (${kills} kills in 16 turns)`);
}

// --- three at the table: everyone in the fight, and war parties arrive together -------------

{
  const world = new World(lawn(), seeded(43));
  const players = [{ id: 'ogreshaman', score: 220 }, { id: 'trollhunter', score: 180 }, { id: 'paladin', score: 160 }];
  world.sync(players, null, 24);
  for (let t = 0; t < 4; t += 1) world.turn(players[t % 3]!.id);
  const fought = new Set<string>();
  let worst = 0;
  const arrived = new Set<string>();
  for (let s = 0; s < 15 * 60; s += 1) {
    world.step(1000);
    for (const f of world.factions.values()) {
      if (f.squad) fought.add(f.id);
      // When the first of a party reaches its battleground, how far back is the last?
      const party = world.units.filter((u) => u.faction === f.id && u.order === 'squad' && u.state !== 'dying' && !u.hero);
      const order = f.squad;
      if (!order || order.homeward || party.length < 2) continue;
      const key = `${f.id} ${order.to.x.toFixed(0)}`;
      const near = party.map((u) => Math.hypot(u.pos.x - order.to.x, u.pos.y - order.to.y));
      if (!arrived.has(key) && Math.min(...near) < 40) {
        arrived.add(key);
        worst = Math.max(worst, Math.max(...near) - Math.min(...near));
      }
    }
  }
  check(fought.size === 3, `with three at the table, all three go to war (${[...fought].join(', ')})`);
  check(arrived.size > 0 && worst < 110, `a war party arrives together, not one at a time (the last at most ${worst.toFixed(0)}px behind the first)`);
}

// --- the fallen come back, slowly ---------------------------------------------------------

{
  const world = new World(lawn(), seeded(31));
  world.sync([{ id: 'paladin', score: 200 }, { id: 'orcwarrior', score: 10 }], null, 40);
  for (let t = 0; t < 4; t += 1) world.turn('paladin');
  world.step(5000);
  const army = world.soldiers('paladin');
  const gold = world.factions.get('paladin')!.gold;
  world.factions.get('paladin')!.gold = 0;
  const lost = army.slice(0, 3);
  for (const u of lost) (world as unknown as { kill(u: unknown, by: string | null): void }).kill(u, null);
  world.step(1000);
  check(world.soldiers('paladin').length === army.length - 3, `three soldiers fall (${army.length} to ${army.length - 3})`);
  world.step(REINFORCE_MS - 2000);
  check(world.soldiers('paladin').length === army.length - 3, 'and are not back at once');
  world.step(REINFORCE_MS * 3 + 2000);
  check(world.soldiers('paladin').length === army.length, `but come back, one every ${REINFORCE_MS / 1000}s, with no gold to pay for them`);
  world.step(REINFORCE_MS * 6);
  check(world.soldiers('paladin').length === army.length, 'and only as many as were lost');
  void gold;
}

// --- between turns, while the game is lively, battle follows battle -----------------------

{
  const world = new World(lawn(), seeded(37));
  const players = [{ id: 'ogreshaman', score: 300 }, { id: 'trollhunter', score: 250 }];
  world.sync(players, null, 22);
  world.turn('ogreshaman');
  world.step(30_000);
  const at = (w: World) => [...w.tally.values()].reduce((n, t) => n + t.kills, 0);
  const grounds = new Set<string>();
  for (let s = 0; s < 12 * 60; s += 1) {
    world.step(1000);
    if (world.battleground) grounds.add(`${Math.round(world.battleground.x)},${Math.round(world.battleground.y)}`);
  }
  check(grounds.size >= 4, `one turn, then twelve minutes of nothing played: battle after battle (${grounds.size} battlegrounds)`);
  check(at(world) >= 10, `and they fight (${at(world)} kills)`);
}

// --- with nobody playing, the war goes on but does not grow ------------------------------------

/*
 * A turn can take twelve hours. The fighting goes on, the fallen coming back at their
 * bases, but nothing is paid for and no army grows: that waits for the next turn. And no
 * building is touched until the game is over.
 */
{
  const { world } = game(9, [180, 120, 60], 15, 40);
  world.step(5 * 60_000);
  const largest = new Map([...world.factions.keys()].map((id) => [id, world.soldiers(id).length + world.factions.get(id)!.owed]));
  const gold = [...world.factions.values()].map((f) => f.gold).join();
  const kills = [...world.tally.values()].reduce((s, t) => s + t.kills, 0);
  let grew = '';
  for (let m = 0; m < 120; m += 1) {
    world.step(60_000);
    for (const [id, most] of largest) if (world.soldiers(id).length > most) grew = `${id} grew to ${world.soldiers(id).length}`;
  }
  check(grew === '', `two hours with no turns: no army grows${grew ? ` (${grew})` : ''}`);
  check([...world.factions.values()].map((f) => f.gold).join() === gold, 'and no gold is spent: the fallen come back free');
  check([...world.tally.values()].reduce((s, t) => s + t.kills, 0) > kills, 'but the fighting goes on');
  check(
    [...world.factions.values()].every((f) => [f.hall, ...f.buildings].every((b) => b.hp === BUILDING_HP[b.kind] && !b.destroyed)),
    'and no building is touched',
  );
}

// --- the opening is quiet --------------------------------------------------------------------

{
  const world = new World(lawn(), seeded(41));
  const players = [{ id: 'orcwarrior', score: 30 }, { id: 'paladin', score: 30 }];
  world.sync(players, null, 3);
  for (let s = 0; s < 10 * 60; s += 1) world.step(1000);
  check(world.battleground === null && [...world.tally.values()].every((t) => t.kills === 0), 'in the opening, with no soldiers yet, nobody fights');
}

// --- fog: nobody knows where anybody is, at first -------------------------------------------------

{
  const world = new World(lawn(), seeded(4));
  world.sync([{ id: 'orcwarrior', score: 100 }, { id: 'humanwarrior', score: 100 }], null, ARMS_FROM_TURN + 2);
  world.step(500);
  check([...world.factions.values()].every((f) => f.known.size === 0), 'a faction starts knowing only where it lives');
  check(
    [...world.factions.values()].every((f) => world.units.filter((u) => u.faction === f.id && u.hero).length === 1),
    'and with its hero, one each',
  );
  world.step(20_000);
  world.turn('orcwarrior');
  const scouts = world.units.filter((u) => u.order === 'scout').length;
  check(scouts <= 2, `a turn sends at most one scout each (${scouts} out)`);
}

// --- the score sends the bigger patrol ---------------------------------------------------------------

{
  const world = new World(lawn(), seeded(8));
  world.sync([{ id: 'orcwarrior', score: 240 }, { id: 'humanwarrior', score: 40 }], null, 30);
  world.step(60_000);
  let leader = 0;
  let trailer = 0;
  for (let t = 0; t < 12; t += 1) {
    world.turn(t % 2 ? 'orcwarrior' : 'humanwarrior');
    leader = Math.max(leader, world.units.filter((u) => u.faction === 'orcwarrior' && u.order === 'squad').length);
    trailer = Math.max(trailer, world.units.filter((u) => u.faction === 'humanwarrior' && u.order === 'squad').length);
    world.step(30_000);
  }
  check(leader > trailer, `the player ahead sends bigger patrols (${leader} against ${trailer})`);
  const middle = world.middle;
  check(lawn().open(middle, 20), `patrols meet on open ground (${middle.x.toFixed(0)}, ${middle.y.toFixed(0)})`);
}

// --- a score past 120: the hall grows --------------------------------------------------------------

{
  const world = new World(lawn(), seeded(3));
  world.sync([{ id: 'orcwarrior', score: 60 }, { id: 'ogreshaman', score: 60 }], null, 20);
  world.step(1000);
  world.sync([{ id: 'orcwarrior', score: 120 }, { id: 'ogreshaman', score: 60 }], null, 21);
  const grew = world.factions.get('orcwarrior')!;
  check(grew.hall.kind === 'stronghold' && grew.hall.builtAt === world.time, 'a score past 120 turns the great hall into a stronghold, scaffolding first');
  check(grew.buildings.some((b) => b.kind === 'smithy' && b.builtAt === world.time), 'and puts up what the points have earned, the smithy among it');
  const before = world.soldiers('orcwarrior').length;
  world.turn('orcwarrior');
  check(world.soldiers('orcwarrior').length > before, `the player who moved spends their gold at once (${before} to ${world.soldiers('orcwarrior').length})`);
}

// --- the end of the game --------------------------------------------------------------------------

{
  const world = new World(lawn(), seeded(5));
  const players = [{ id: 'orcwarrior', score: 300 }, { id: 'ogreshaman', score: 200 }, { id: 'paladin', score: 150 }];
  world.sync(players, null, 36);
  world.step(60_000);
  world.sync(players, 'orcwarrior', 36);
  check(world.factions.get('orcwarrior')!.known.size === 2, 'when the game ends, the winner knows where everybody lives');
  for (let s = 0; s < 600; s += 1) world.step(1000);
  const losers = ['ogreshaman', 'paladin'].map((id) => world.factions.get(id)!);
  check(losers.every((f) => world.alive(f.id).length === 0), 'its army wipes out the others');
  const fallen = losers.reduce((n, f) => n + f.buildings.filter((b) => b.destroyed).length, 0);
  check(fallen > 0, `their buildings fall (${fallen} burnt to the ground)`);
  check(losers.every((f) => !f.hall.destroyed), 'but never a hall');
  check(losers.some((f) => f.hall.hp < BUILDING_HP[f.hall.kind] * 0.5), 'though halls are left burning');
  check(world.factions.get('orcwarrior')!.buildings.every((b) => !b.destroyed && b.hp === BUILDING_HP[b.kind]), "and the winner's own base is untouched");
}

// --- over many games, the score wins the war ----------------------------------------------

let leaderAhead = 0;
const games = 24;
const started = Date.now();
for (let seed = 100; seed < 100 + games; seed += 1) {
  const { world } = game(seed, [240, 140, 90, 40], 20, 30);
  const t = (id: string) => world.tally.get(id)!;
  // Ahead of last place on kills less losses: the leader's army does the damage.
  if (t('orcwarrior').kills - t('orcwarrior').losses > t('humanmage').kills - t('humanmage').losses) leaderAhead += 1;
}
const seconds = (Date.now() - started) / 1000;
check(leaderAhead >= games * 0.7, `the leader out-fights last place in ${leaderAhead} of ${games} games`);
// Battles follow one another while a game is lively, so there is more to simulate.
check(seconds < 90, `${games * 20} minutes of war simulated in ${seconds.toFixed(1)}s`);

// --- no class wins by itself ------------------------------------------------------------

/*
 * Every pair of classes, at equal scores, a turn every twenty seconds for eight minutes:
 * each class's share of the kills across its pairings should be near half, and each
 * side's. The armies of a side are the same whatever the class; what differs is the hero,
 * and a hero that won or lost for its player whatever the Scrabble said would be the one
 * thing the war must not do.
 */
{
  const classes = Object.keys(WC2_CLASSES);
  const share = new Map<string, number[]>();
  const sides = { orc: 0, human: 0 };
  for (let i = 0; i < classes.length; i += 1) {
    for (let j = i + 1; j < classes.length; j += 1) {
      const a = classes[i]!;
      const b = classes[j]!;
      let ka = 0;
      let kb = 0;
      for (let seed = 1; seed <= 2; seed += 1) {
        const world = new World(lawn(), seeded(seed * 31 + i * 7 + j));
        const pair = [{ id: a, score: 200 }, { id: b, score: 200 }];
        world.sync(pair, null, 20);
        for (let s = 0; s < 480; s += 1) {
          world.step(1000);
          if (s % 20 === 19) {
            world.sync(pair, null, 20 + Math.floor(s / 20));
            world.turn(s % 40 === 19 ? a : b);
          }
        }
        ka += world.tally.get(a)!.kills;
        kb += world.tally.get(b)!.kills;
      }
      sides[WC2_CLASSES[a]!.side] += ka;
      sides[WC2_CLASSES[b]!.side] += kb;
      const r = ka / Math.max(1, ka + kb);
      share.set(a, [...(share.get(a) ?? []), r]);
      share.set(b, [...(share.get(b) ?? []), 1 - r]);
    }
  }
  const average = [...share.entries()].map(([k, rs]) => [k, rs.reduce((x, y) => x + y, 0) / rs.length] as const);
  check(
    average.every(([, r]) => r > 0.33 && r < 0.67),
    `at equal points no class wins on its own (${average.map(([k, r]) => `${k} ${(r * 100).toFixed(0)}%`).join(', ')})`,
  );
  const horde = sides.orc / Math.max(1, sides.orc + sides.human);
  check(horde > 0.42 && horde < 0.58, `nor either side (the Horde takes ${(horde * 100).toFixed(0)}% of the kills)`);
}

// --- a hero falls, and comes back ---------------------------------------------------------------

{
  const world = new World(lawn(), seeded(21));
  const pair = [{ id: 'paladin', score: 50 }, { id: 'trollhunter', score: 50 }];
  world.sync(pair, null, 20);
  world.step(1000);
  const hero = world.units.find((u) => u.faction === 'paladin' && u.hero)!;
  (world as unknown as { hurt(u: unknown, d: number, by: string): void }).hurt(hero, hero.hp + 1, 'trollhunter');
  check(hero.state === 'dying', 'a hero can fall');
  world.step(HERO_RESPAWN_MS - 5000);
  check(!world.units.some((u) => u.faction === 'paladin' && u.hero && u.state !== 'dying'), `and is gone a while (${HERO_RESPAWN_MS / 1000}s)`);
  world.step(6000);
  check(world.units.some((u) => u.faction === 'paladin' && u.hero && u.state !== 'dying'), 'then is back at its hall');
}

// --- every unit its own temper -------------------------------------------------------------------

{
  const world = new World(lawn(), seeded(12));
  world.sync([{ id: 'humanwarrior', score: 400 }, { id: 'orcwarrior', score: 10 }], null, 60);
  for (let t = 0; t < 6; t += 1) world.turn('humanwarrior');
  const minds = world.soldiers('humanwarrior').map((u) => u.mind);
  check(minds.length >= 4 && new Set(minds.map((m) => m.pace.toFixed(4))).size === minds.length, `no two soldiers alike (${minds.length} tempers)`);
  check(minds.every((m) => m.nerve === 0), 'every soldier fights to the death');
  const hero = world.units.find((u) => u.faction === 'humanwarrior' && u.hero);
  check(hero !== undefined && hero.mind.nerve === 0, 'and so does the hero');
}

// --- no barracks, no army -------------------------------------------------------------------

{
  const world = new World(lawn(), seeded(11));
  world.sync([{ id: 'orcwarrior', score: 15 }, { id: 'ogreshaman', score: 15 }], null, 20);
  world.step(30_000);
  check(world.soldiers('orcwarrior').length === 0, 'below twenty points there is no barracks, so no army, however much gold');
  world.sync([{ id: 'orcwarrior', score: 25 }, { id: 'ogreshaman', score: 15 }], null, 21);
  world.step(10_000);
  check(world.soldiers('orcwarrior').length > 0, 'and the barracks going up starts the training');
  check(world.soldiers('orcwarrior').every((u) => u.type === 'grunt'), 'grunts only, with nothing but a barracks');
}

void LEASH;
console.log(failed === 0 ? '\nall simulation checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
