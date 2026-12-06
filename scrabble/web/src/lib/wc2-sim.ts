/**
 * A small Warcraft II, running behind the friends' table and driven by its game.
 *
 * Every player is a faction: a base of their own (a hall with farms, barracks and more
 * around it, and a gold mine a short walk away), their hero, an army of their side's
 * units in their own colour, and peons working the mine and the woods. The Scrabble game
 * is the economy:
 *
 *   - A player is a class (orc warrior, paladin, ...: shared/scrabble.ts), and their
 *     class is their hero on the field: one unit of its kind (a grunt, a knight, ...) but
 *     four times as tough, there from the first turn. In the opening the hero is the only
 *     one out, riding round to see the country; later it leads the patrols. A hero that
 *     falls comes back to its hall a little later (HERO_RESPAWN_MS).
 *   - Points are gold. Every point a player scores pays GOLD_PER_POINT into their
 *     treasury, and their base spends it training units, so a bigger score is,
 *     literally, a bigger army.
 *   - The score also builds the base. The hall grows from great hall to stronghold to
 *     fortress, and buildings go up around it as the points come in (BUILD_ORDER). As in
 *     the game the farms are the food, and food is how big an army can be; and as in the
 *     game each new building is a new kind of soldier (ARMY): footmen from the barracks,
 *     archers once there is a lumber mill, knights from the stables, and so on up to the
 *     gryphons. So an army is a mix, and a richer player's has the stronger kinds in it.
 *   - Peons work the base's own mine, and, once there are a few, the woods: chopping,
 *     and carrying the lumber to the mill when there is one, else the hall. For the look
 *     of the thing: the gold that pays for an army is the score's and nothing else's, so
 *     nothing on the field grows unless somebody plays.
 *   - Every turn taken at the table — a word, a pass, a swap — is the one moment the
 *     factions decide anything. The player who moved spends their gold at once; then each
 *     faction picks something to do with whoever is idle at home: send a scout into
 *     country it has not seen, or a patrol to the open ground between the bases, bigger
 *     for a bigger score. Patrols that meet there fight. Between turns, nothing new is
 *     ordered: whatever is under way plays out and everyone walks home. A game where a
 *     turn takes twelve hours is a field that has been quiet for eleven of them.
 *   - Bases are never attacked during a game. When it ends, the winner's army marches on
 *     each of the others in turn, and their buildings burn and fall — all but the halls.
 *   - And it all comes later, as a game of Scrabble does: the opening turns are for
 *     building, peons and the heroes' exploring; soldiers are trained from turn
 *     ARMS_FROM_TURN, and until then there is a truce — whoever meets passes
 *     by. How many each side may field grows a turn at a time (armyCap). The fighting
 *     belongs to the second half.
 *
 * Every unit has a temper of its own, rolled when it is trained (Mind): how far it will
 * chase, how soon it breaks and runs for home to mend, how restless it is about the base,
 * whether it goes for the nearest enemy or the most wounded, even its stride. So a patrol
 * does not move as one block, and two fights are never quite the same.
 *
 * And it is all fought in view. The board and the panels over the lawn (Terrain.covers)
 * are walked round, never under, and nobody picks a fight with somebody standing beneath
 * one: a skirmish behind the board is a skirmish nobody saw.
 *
 * Getting anywhere is real pathfinding: A* over a grid of the lawn (NAV-pixel squares)
 * on which buildings, mines, the board and the panels are walls for everyone and woods
 * and rock for anyone on foot, and water is crossable but dear, so a ford is preferred.
 * Fliers only go round the board. The path is smoothed into straight runs, and found
 * again when the destination moves or the way turns out blocked.
 *
 * The factions see only what their units have seen (`explored`, `known`): a fog of war
 * for the AI, never drawn. A scout is how a faction finds out where the others are.
 *
 * Units fight whatever enemy comes within sight and within reach of where they were
 * sent (LEASH), so a patrol fights at the middle and a garrison at home rather than both
 * chasing across the map; they swing or throw or cast with their own reach and timing,
 * and die when their hit points run out. Nothing about who wins is decided in advance:
 * the player ahead has more gold, so more of their units are in every fight, which is
 * how the score shows on the field.
 *
 * Pure: no DOM, no clock of its own. The renderer (components/WarcraftField.tsx) tells it
 * the ground (Terrain), the players, and how much time has passed, and draws whatever is
 * in it. That is also what lets verify-wc2-sim.ts run an hour of battles in a second.
 *
 * Distances are in CSS pixels of the lawn, the same pixels the sprites are drawn in, so
 * a unit's reach and speed look the same on any screen.
 */

import { WC2_BUILDINGS, WC2_CLASSES, WC2_MINE, WC2_UNITS, type BuildingKind, type Side, type Wc2Class } from './wc2-units.js';

export interface Vec {
  x: number;
  y: number;
}

/** What the ground is like, as the renderer measures it. */
export interface Terrain {
  width: number;
  height: number;
  /** Open grass for something this many pixels across: not under the board, not in the water. */
  open(p: Vec, radius?: number): boolean;
  /** In the stream: ground units wade through at half speed. */
  water(p: Vec): boolean;
  /** In the woods or on the rocks: as slow going as the water. Optional: open ground if absent. */
  rough?(p: Vec): boolean;
  /** In the woods, rock aside: trees a peon can cut. Optional: no lumber if absent. */
  wood?(p: Vec): boolean;
  /** The board and the panels lying over the lawn: walked round, never under. */
  covers?: readonly Box[];
}

/** A rectangle, by its corners. */
export interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// --- the units ------------------------------------------------------------------

export type MissileKind = 'axe' | 'coil' | 'fireball' | 'arrow' | 'lightning' | 'hammer';

export interface Stats {
  hp: number;
  /** Per hit. */
  damage: number;
  /** Centre to centre, to start an attack. */
  range: number;
  /** Between the end of one attack and the start of the next, in milliseconds. */
  cooldown: number;
  /** Pixels per second. */
  speed: number;
  /** How far away it notices an enemy. */
  sight: number;
  /**
   * What one of these is worth, in food and in gold: an army of dragons is a small army.
   * One is a grunt.
   */
  cost: number;
  flies?: boolean;
  /** Thrown, shot or cast rather than swung: the hit lands when the missile does. */
  missile?: MissileKind;
  /** Goes off on contact, hurting every enemy this close, and dies doing it. */
  blast?: number;
}

/**
 * The game's own character for each — the ogre is the heavy, the troll throws from
 * range, the death knight casts from further still, sappers trade themselves for a
 * crowd, the dragon flies — with hit points and damage tuned so that, at equal points,
 * every kind wins about half its fights. The player with the most points should win
 * because they have more, not because they were dealt dragons.
 *
 * Tuned by measurement, not by eye: every pair fought eight minutes at equal scores,
 * over and over, each kind's toughness and damage nudged towards an even share of the
 * kills until they settled. Proportions that look fair on paper were not: a few heavy
 * hitters beat a crowd that arrives a few at a time, so the grunt needed half again
 * what the arithmetic gave it; and once the fighting moved to patrols meeting in the
 * middle, where they bunch, the sappers' blast had to come down by a third. Tuned again
 * then, in fights paced by turns. verify-wc2-sim.ts holds the balance where it is.
 */
export const STATS: Record<string, Stats> = {
  grunt: { hp: 102, damage: 15, range: 26, cooldown: 900, speed: 30, sight: 150, cost: 1 },
  axethrower: { hp: 49, damage: 9, range: 110, cooldown: 1100, speed: 34, sight: 170, cost: 1, missile: 'axe' },
  ogre: { hp: 115, damage: 17, range: 28, cooldown: 1000, speed: 26, sight: 150, cost: 1.5 },
  sappers: { hp: 24, damage: 27, range: 22, cooldown: 0, speed: 42, sight: 170, cost: 1, blast: 50 },
  deathknight: { hp: 61, damage: 12, range: 120, cooldown: 1400, speed: 36, sight: 190, cost: 1.5, missile: 'coil' },
  dragon: { hp: 96, damage: 12, range: 80, cooldown: 1300, speed: 38, sight: 210, cost: 2, flies: true, missile: 'fireball' },
};

/*
 * The Alliance: each unit exactly its Horde mirror, as in the game, but for what it
 * throws. Mirrored rather than tuned, so the balance above holds across the sides too:
 * a footman is a grunt in shining armour, an elven archer a troll with a bow.
 */
const MIRROR: Record<string, [string, MissileKind?]> = {
  footman: ['grunt'],
  archer: ['axethrower', 'arrow'],
  knight: ['ogre'],
  dwarves: ['sappers'],
  mage: ['deathknight', 'lightning'],
  gryphon: ['dragon', 'hammer'],
};
for (const [unit, [like, missile]] of Object.entries(MIRROR)) {
  STATS[unit] = { ...STATS[like]!, ...(missile ? { missile } : {}) };
}

/**
 * A player's hero: their class on the field, a unit of its kind but this much tougher and
 * harder-hitting, and seeing further. It eats no food and is no part of the army's count.
 */
export const HERO = { hp: 2.5, damage: 1.25, sight: 1.2 } as const;

/** Turns a fallen hero takes to come back to its hall. */
/** How long a fallen hero is gone before it comes back to its hall. */
export const HERO_RESPAWN_MS = 45_000;

/**
 * A player's class, from the piece they sat as: null for anything that is not one. A
 * game begun before the classes, with the friends sat as units, still has its war: each
 * is their own unit as hero, in the side and colour of the class drawn as it (or the
 * first of its side).
 */
export function classOf(id: string): Wc2Class | null {
  const cls = WC2_CLASSES[id];
  if (cls) return cls;
  const unit = WC2_UNITS[id];
  if (!unit) return null;
  const like = Object.values(WC2_CLASSES).find((c) => c.hero === id) ?? Object.values(WC2_CLASSES).find((c) => c.side === unit.side);
  return like ? { ...like, hero: id } : null;
}

/**
 * What each side trains, and the building each kind needs, as in the game's tech tree; and
 * how often it is picked from among those a base can train, so the basic soldier stays the
 * backbone of an army and the dragons are a few.
 */
export const ARMY: Record<Side, readonly { type: string; needs: BuildingKind; weight: number }[]> = {
  orc: [
    { type: 'grunt', needs: 'barracks', weight: 4 },
    { type: 'axethrower', needs: 'mill', weight: 3 },
    { type: 'ogre', needs: 'stables', weight: 2 },
    { type: 'sappers', needs: 'workshop', weight: 1 },
    { type: 'deathknight', needs: 'sanctum', weight: 2 },
    { type: 'dragon', needs: 'aerie', weight: 1 },
  ],
  human: [
    { type: 'footman', needs: 'barracks', weight: 4 },
    { type: 'archer', needs: 'mill', weight: 3 },
    { type: 'knight', needs: 'stables', weight: 2 },
    { type: 'dwarves', needs: 'workshop', weight: 1 },
    { type: 'mage', needs: 'sanctum', weight: 2 },
    { type: 'gryphon', needs: 'aerie', weight: 1 },
  ],
};

/** A unit's fighting numbers: its kind's, and a hero's more. */
const heroStats = new Map<string, Stats>();
export function statsOf(u: { type: string; hero?: boolean }): Stats {
  const base = STATS[u.type]!;
  if (!u.hero) return base;
  let s = heroStats.get(u.type);
  if (!s) {
    s = { ...base, hp: base.hp * HERO.hp, damage: base.damage * HERO.damage, sight: base.sight * HERO.sight, cost: 0 };
    heroStats.set(u.type, s);
  }
  return s;
}

/** Milliseconds per frame of each animation. The game ran its walk quicker than its swing. */
export const WALK_MS = 110;
export const ATTACK_MS = 130;
export const DEATH_MS = 150;
/** A body stays on the grass this long after its death plays out, fading at the end. */
export const CORPSE_MS = 4000;
/** A new building shows its scaffolding this long. */
export const BUILD_MS = 4000;

const MISSILE_SPEED: Record<MissileKind, number> = { axe: 230, coil: 180, fireball: 200, arrow: 280, lightning: 240, hammer: 220 };
const PEON_SPEED = 26;
const IN_MINE_MS = 2200;
const IN_HALL_MS = 900;
/** A woodcutter's time at a tree, between these. */
const CHOP_MS = [5000, 9000] as const;
/** How far from its hall a base's woodcutters will go for trees. */
export const WOODS_REACH = 340;
/** Mending, as a share of full strength a second, for anyone at home and out of a fight. */
const MEND = 0.01;

/** How far a base's mine stands from its hall, centre to centre: a few tiles. */
export const MINE_DISTANCE = 150;

/** How long a war party holds its battleground at least, before going home. */
export const PATROL_HOLD_MS = 45_000;

/**
 * Battles. On a turn, once the war has begun, as like as not every side marches a war
 * party to the same battleground at once: open ground somewhere new each time, clear of
 * every base. They hold it while there is anyone left to fight, up to BATTLE_CAP_MS past
 * their time, and the soldiers fight to the death.
 */
export const BATTLE_CHANCE = 0.6;

/**
 * Once each side has a few soldiers (BATTLE_SOLDIERS), one battle follows another, turns
 * or no turns: when the last is over, the next musters a little after (BATTLE_REST_MS,
 * somewhere between the two). What turns pace is the armies' growth, not the fighting.
 */
export const BATTLE_SOLDIERS = 2;

/**
 * Morale: points won at the table are heart on the field. A side's blows land this much
 * harder or softer by its score against the leader's: the leader at MORALE[1], a side
 * with no points at MORALE[0], the rest in between. At equal scores everyone is equal,
 * so no side or class is favoured; it is only being ahead that counts. Armies are kept at
 * the size their farms feed (the fallen come back), so without this a side far behind
 * fought nearly as well as the leader.
 */
export const MORALE: readonly [number, number] = [0.85, 1.15];
export const moraleOf = (score: number, best: number): number =>
  best <= 0 ? 1 : MORALE[0] + (MORALE[1] - MORALE[0]) * Math.max(0, Math.min(1, score / best));
export const BATTLE_REST_MS: readonly [number, number] = [30_000, 60_000];

/**
 * The fallen come back: a soldier lost in battle is replaced, free, one every this long,
 * at the base's barracks or wherever it trains them. Only what was lost: an army does
 * not grow this way, so a field left alone between turns still settles and goes quiet.
 */
export const REINFORCE_MS = 20_000;
export const BATTLE_CAP_MS = 150_000;

/**
 * The war's place in a game, counted in turns taken at the table. Nobody trains a soldier
 * for the first ARMS_FROM_TURN turns — about two rounds with three players — and nobody
 * fights before then either; after that each side may field one more unit every
 * TURNS_PER_UNIT turns, up to what its farms feed. A game of thirty-odd turns has its
 * fighting in the second half, which is when a game of Scrabble gets interesting too.
 */
export const ARMS_FROM_TURN = 8;
export const TURNS_PER_UNIT = 3;

/** How many units a side may have on the field this far into a game, before food. */
export const armyCap = (turns: number): number =>
  turns < ARMS_FROM_TURN ? 0 : 1 + Math.floor((turns - ARMS_FROM_TURN) / TURNS_PER_UNIT);

/**
 * How far from where it was posted a unit will go after an enemy: a patrol fights at the
 * middle, a garrison round its hall, and neither chases across the map. Anything that
 * comes right up to a unit gets fought, wherever it was posted.
 */
export const LEASH = 200;
const POINT_BLANK = 45;

/**
 * A base's yard: this far round its hall. Paths go round other people's yards where they
 * can, and during a game nobody but the home side fights in one.
 */
export const YARD = 110;
const YARD_MARGIN = 40;

/** The AI's map of what it has seen, in squares this many pixels across. */
export const FOG_CELL = 48;

/** The pathfinding grid's squares, in pixels: fine enough to find the gap between two buildings. */
export const NAV = 16;

/** Hit points of each building: only ever spent at the end of a game, by the winner. */
export const BUILDING_HP: Record<BuildingKind, number> = {
  hall: 1200,
  stronghold: 1600,
  fortress: 2000,
  farm: 400,
  barracks: 800,
  mill: 600,
  smithy: 700,
  tower: 600,
  stables: 700,
  workshop: 700,
  sanctum: 800,
  aerie: 800,
};

// --- what the score buys ----------------------------------------------------------

/** Gold paid into a player's treasury for every point they score. */
export const GOLD_PER_POINT = 10;

/** Gold to train one unit of cost 1. A fifteen-point word pays for a grunt. */
export const UNIT_GOLD = 150;

/** The hall a score has grown: great hall, then stronghold, then fortress. */
export const hallFor = (score: number): 'hall' | 'stronghold' | 'fortress' =>
  score >= 220 ? 'fortress' : score >= 120 ? 'stronghold' : 'hall';

/**
 * What goes up around the hall, in order, and the score each needs. Farms first, as in
 * the game, because farms are food; the barracks so there is somewhere to train; the
 * lumber mill, for the woodcutters and the archers; then up the tech tree a building at
 * a time, more farms between, to the roost or the aviary at the top. A game of Scrabble
 * that ends round three hundred has put up the lot.
 */
export const BUILD_ORDER: readonly { at: number; kind: Exclude<BuildingKind, 'hall' | 'stronghold' | 'fortress'> }[] = [
  { at: 0, kind: 'farm' },
  { at: 20, kind: 'barracks' },
  { at: 40, kind: 'mill' },
  { at: 60, kind: 'farm' },
  { at: 90, kind: 'smithy' },
  { at: 120, kind: 'farm' },
  { at: 150, kind: 'stables' },
  { at: 170, kind: 'tower' },
  { at: 190, kind: 'workshop' },
  { at: 210, kind: 'sanctum' },
  { at: 230, kind: 'farm' },
  { at: 260, kind: 'aerie' },
];

/** The buildings a score has put up around the hall. */
export const buildingsFor = (score: number) => BUILD_ORDER.filter((b) => score >= b.at).map((b) => b.kind);

/**
 * Food: the most cost an army can have alive at once. A farm feeds two and the hall one
 * — fewer than in the game, where a farm fed four, so five players' armies still fit on
 * one lawn.
 */
export const foodFor = (farms: number): number => 1 + 2 * farms;

/** How many units of one kind that much food feeds. */
export const armyLimit = (type: string, farms: number): number =>
  Math.max(1, Math.floor(foodFor(farms) / (STATS[type]?.cost ?? 1) + 1e-9));

/** What one unit of this kind costs to train. */
export const unitGold = (type: string): number => Math.round(UNIT_GOLD * (STATS[type]?.cost ?? 1));

/**
 * Peons working a base: two to start, another every forty points, six at most. They are
 * most of what moves in the opening, so they come quickly.
 */
export const peonsFor = (score: number): number => Math.min(6, 2 + Math.floor(score / 40));

/**
 * Which of a base's peons cut wood rather than mine: the third, the fourth and the
 * sixth, so two peons both mine, and six split evenly.
 */
export const woodcutter = (index: number): boolean => index === 2 || index === 3 || index === 5;

/** How long a unit takes to train: quicker as the hall grows. */
const trainMs = (hall: string): number => 8000 / (hall === 'fortress' ? 1.7 : hall === 'stronghold' ? 1.35 : 1);

// --- facings ----------------------------------------------------------------------

/** Eight ways round from north: 0 N, 1 NE, 2 E, 3 SE, 4 S, 5 SW, 6 W, 7 NW. */
export const facingOf = (dx: number, dy: number): number =>
  (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8;

/** The sheet only holds north round to south; the west side is the east side mirrored. */
export const sheetRow = (facing: number): { row: number; mirror: boolean } =>
  facing <= 4 ? { row: facing, mirror: false } : { row: 8 - facing, mirror: true };

// --- the world ----------------------------------------------------------------------

export interface Building {
  kind: BuildingKind;
  /** Its middle. Null when there was no room for it on this lawn: it still counts. */
  pos: Vec | null;
  /** When it went up, for its scaffolding. */
  builtAt: number;
  /** Full until the end of a game, when the winner comes. */
  hp: number;
  /** Burnt to the ground. Never the hall. */
  destroyed: boolean;
}

/** Something a faction has sent units to do. */
export interface Order {
  kind: 'scout' | 'patrol' | 'raid';
  /** Where to. */
  to: Vec;
  /** For a raid: whose base. */
  against?: string;
  /** When it turns for home, if it has not already. */
  until: number;
  /** Done, or out of time: on the way back. */
  homeward: boolean;
}

export interface Faction {
  id: string;
  /** Horde or Alliance, and the kind of unit their hero is: from their class. */
  side: Side;
  hero: string;
  /** The turn their hero fell, while it is gone. */
  /** When their hero fell, while it is gone. */
  heroDownAt: number | null;
  score: number;
  /** The hall's middle: where the base is. */
  home: Vec;
  hall: Building;
  /** Everything round the hall, in the order it went up. */
  buildings: Building[];
  /** The base's own gold mine. */
  mine: Vec;
  /** Gold in the treasury: paid in by points, spent on units. */
  gold: number;
  /** The score last paid out, so a rise pays only the difference. */
  paid: number;
  nextUnit: number;
  /** One scout out at a time, and one body of troops: a patrol, or at the end a raid. */
  scout: Order | null;
  squad: Order | null;
  /** The squares of the lawn its units have seen (FOG_CELL), and whose bases it has found. */
  explored: Uint8Array;
  known: Set<string>;
  /** Soldiers lost and not yet replaced (REINFORCE_MS), and when the next is due. */
  owed: number;
  nextReinforce: number;
  /** The game is over and this faction lost: no more units, and its base is burnt. */
  beaten: boolean;
  /** Its base has been laid out, and from then on stays where it is. */
  placed: boolean;
}

export type UnitState = 'idle' | 'walk' | 'attack' | 'dying';

/**
 * A unit's temper, rolled when it is trained: what makes two grunts of the same player
 * behave differently.
 */
export interface Mind {
  /** Below this share of its strength it breaks off and runs home to mend. Zero: never. */
  nerve: number;
  /** How far it will go after an enemy, as a share of LEASH. */
  zeal: number;
  /** Its own stride, as a share of its kind's speed. */
  pace: number;
  /** How often it wanders about the base when idle: once in so many seconds, roughly. */
  idles: number;
  /** Goes for the most wounded enemy in reach, to finish it, rather than the nearest. */
  cunning: boolean;
}

export interface Unit {
  uid: number;
  faction: string;
  type: string;
  pos: Vec;
  hp: number;
  facing: number;
  state: UnitState;
  /** When the state began, for its animation. */
  since: number;
  target: number | null;
  goal: Vec | null;
  /** Out on its faction's orders — scouting, or with the squad — rather than at home. */
  order: 'scout' | 'squad' | null;
  /** The player's hero, not one of their soldiers. */
  hero: boolean;
  mind: Mind;
  /** Broken off, running for home. */
  fleeing: boolean;
  /** When it may next start an attack. */
  ready: number;
  /** Whether this attack's hit has landed yet. */
  struck: boolean;
  /** Swinging at a building, which takes no harm: raiding, for show. */
  raiding: boolean;
  /** The way to where it is going, waypoint by waypoint; and where that was, and when found. */
  path: Vec[];
  pathTo: Vec | null;
  pathAt: number;
  /** How long it has been trying to walk and getting nowhere. */
  stuck: number;
}

export interface Peon {
  uid: number;
  faction: string;
  pos: Vec;
  facing: number;
  /** What it fetches: gold from the mine, or lumber from the woods. */
  job: 'gold' | 'lumber';
  carrying: 'gold' | 'lumber' | null;
  /** At a tree with its axe, until `until`. */
  chopping: boolean;
  /** Out of sight in the mine or the hall (or the mill) until this time. */
  inside: 'mine' | 'hall' | null;
  until: number;
  /** A woodcutter's tree, and where it stands to cut it. */
  tree: Tree | null;
  path: Vec[];
  pathTo: Vec | null;
  pathAt: number;
}

/** A tree at the edge of a wood, and the open ground beside it. */
export interface Tree {
  at: Vec;
  stand: Vec;
}

export interface Missile {
  uid: number;
  kind: MissileKind;
  faction: string;
  pos: Vec;
  /** The unit it is after; or none, for one thrown at a building (`at`). */
  target: number | null;
  at?: { faction: string; building: Building };
  /** A spell from the table (cast): it flies and lands, and harms nothing. */
  harmless?: { boom: boolean };
  damage: number;
  facing: number;
  born: number;
}

export interface Effect {
  kind: 'boom' | 'burn';
  pos: Vec;
  born: number;
  until: number;
}

/** A tally of the war so far, by faction. */
export interface Tally {
  kills: number;
  losses: number;
  /** Peons' trips to the mine: for the look of the thing, worth no gold. */
  trips: number;
  /** And loads of lumber brought in, likewise. */
  lumber: number;
}

export interface Player {
  id: string;
  score: number;
}

/** A box something stands in: its middle and half its size each way. */
interface Footprint {
  x: number;
  y: number;
  hw: number;
  hh: number;
}

/**
 * How much of a building's picture is solid. The game's sprites have room round the
 * building for shadow and scaffolding, which units may walk on.
 */
const SOLID = 0.36;

/**
 * The room left between neighbouring buildings, in pixels. A base is built close, as in
 * the game; what is kept open is the road from the hall to the mine (onRoad).
 */
const LANE = 6;

/**
 * How much of a building a unit bumps into: less than it takes up when the base is laid
 * out, so there is a gap between neighbouring buildings to walk through. Defenders
 * loiter among their buildings, and an attacker that could not get between them could
 * only stand outside and be shot.
 */
const CORE = 0.33;

export class World {
  time = 0;
  units: Unit[] = [];
  peons: Peon[] = [];
  missiles: Missile[] = [];
  effects: Effect[] = [];
  factions = new Map<string, Faction>();
  tally = new Map<string, Tally>();
  /** The open ground between the bases, where patrols meet. */
  middle: Vec = { x: 0, y: 0 };
  private uid = 1;
  private winner: string | null = null;
  /** Where the war parties are marching or fighting, while a battle is on. */
  battleground: Vec | null = null;
  /** When the last turn was played (or the world began), and when the next battle may muster. */
  private nextBattleAt = 0;
  private seenAt = 0;
  /** Turns taken in the game so far, all players' (sync). */
  private turns = 0;
  /** The first look round, a few seconds in: so a page opened mid-game is not dead until the next turn. */
  private firstLook = 6000;

  constructor(
    private terrain: Terrain,
    private random: () => number = Math.random,
  ) {}

  // --- input ----------------------------------------------------------------------

  /**
   * The ground changed size or shape (a resize, the board growing). A base never moves
   * for it: only a change of width rescales what stands on the lawn, all of it alike.
   */
  setTerrain(terrain: Terrain): void {
    // Only a change of width moves anything: the lawn grows downwards as a game goes, and
    // nothing already standing on it should shift when it does.
    const sx = terrain.width / (this.terrain.width || 1);
    const sy = sx;
    const scale = (p: Vec | null): void => {
      if (!p) return;
      p.x *= sx;
      p.y *= sy;
    };
    this.terrain = terrain;
    this.navDirty = true;
    this.woods.clear();
    if (Math.abs(sx - 1) < 1e-9) return;
    this.units.forEach((u) => scale(u.pos));
    this.peons.forEach((p) => scale(p.pos));
    this.missiles.forEach((m) => scale(m.pos));
    this.effects.forEach((e) => scale(e.pos));
    this.factions.forEach((f) => {
      scale(f.home);
      scale(f.mine);
      f.buildings.forEach((b) => scale(b.pos));
      f.explored = this.blankFog();
    });
    scale(this.middle);
  }

  /**
   * The game as it stands: who is playing and their scores, and the winner once it is
   * over. Called whenever the game changes; cheap when nothing has.
   */
  sync(players: readonly Player[], winner: string | null = null, turns = this.turns): void {
    this.turns = turns;
    const ids = new Set(players.map((p) => p.id));
    let newcomer = false;

    for (const id of [...this.factions.keys()]) {
      if (ids.has(id)) continue;
      this.factions.delete(id);
      this.units = this.units.filter((u) => u.faction !== id);
      this.peons = this.peons.filter((p) => p.faction !== id);
    }

    for (const p of players) {
      const cls = classOf(p.id);
      if (!cls) continue;
      let f = this.factions.get(p.id);
      if (!f) {
        const home = { x: 0, y: 0 };
        const hall = hallFor(p.score);
        f = {
          id: p.id,
          side: cls.side,
          hero: cls.hero,
          heroDownAt: null,
          score: p.score,
          home,
          hall: { kind: hall, pos: home, builtAt: -BUILD_MS, hp: BUILDING_HP[hall], destroyed: false },
          buildings: [],
          mine: { x: 0, y: 0 },
          gold: 0,
          paid: 0,
          nextUnit: this.time,
          scout: null,
          squad: null,
          explored: this.blankFog(),
          known: new Set(),
          beaten: false,
          owed: 0,
          nextReinforce: 0,
          placed: false,
        };
        this.factions.set(p.id, f);
        this.tally.set(p.id, this.tally.get(p.id) ?? { kills: 0, losses: 0, trips: 0, lumber: 0 });
        newcomer = true;
      }
      f.score = p.score;
      // Points are gold. Only a rise pays: the end-of-game deduction for tiles left in a
      // rack takes points away, but not gold already spent on an army.
      if (p.score > f.paid) {
        f.gold += (p.score - f.paid) * GOLD_PER_POINT;
        f.paid = p.score;
      }
    }
    if (newcomer) this.place();
    // The score builds the base: a bigger hall, and whatever it has earned around it.
    for (const f of this.factions.values()) this.build(f, newcomer);
    // And every player has their hero, unless it fell lately.
    for (const f of this.factions.values()) this.raiseHero(f);

    // The end of the game: the winner turns on everyone, and everyone else is beaten. The
    // fog lifts for the winner — the war is over, and it knows where everybody lives.
    if (winner !== this.winner) {
      this.winner = winner;
      this.factions.forEach((f) => {
        f.beaten = winner !== null && f.id !== winner;
      });
      const w = winner ? this.factions.get(winner) : null;
      if (w) {
        this.factions.forEach((g) => g !== w && w.known.add(g.id));
        this.decide(w);
      }
    }
    this.factions.forEach((f) => this.staffPeons(f));
  }

  /**
   * A turn was taken at the table: a word, a pass or a swap, by `mover`. The one moment
   * anything is decided. The mover's base spends whatever gold its points have paid in
   * (sync), at once; then every faction looks at who is idle at home and decides what to
   * do with them.
   */
  turn(mover?: string): void {
    const f = mover ? this.factions.get(mover) : undefined;
    if (f && !f.beaten) while (this.canTrain(f)) this.train(f);
    this.muster(f);
    for (const g of this.factions.values()) this.decide(g);
  }

  /**
   * A battle, maybe: two sides march war parties to one battleground at once, each with
   * its hero at its head — the side whose turn it was, if it has soldiers idle at home,
   * and another picked at random (in a game of two, simply both). One soldier and one
   * more for every fifty points, so the side ahead brings more. Not while a battle is on.
   */
  private muster(mover?: Faction, sure = false): void {
    if (this.winner || this.turns < ARMS_FROM_TURN) return;
    const factions = [...this.factions.values()];
    if (factions.some((f) => f.squad)) return;
    const idleOf = (f: Faction) => this.alive(f.id).filter((u) => !u.order && !u.fleeing);
    // A side needs a few soldiers at home to send out: the opening stays quiet.
    const able = factions.filter((f) => !f.beaten && idleOf(f).filter((u) => !u.hero).length >= BATTLE_SOLDIERS);
    if (able.length < 2 || (!sure && this.random() >= BATTLE_CHANCE)) return;
    // Everyone with soldiers ready comes: with three at the table, a three-way fight, and
    // nobody left standing at home while the other two have it out.
    const ready = able;
    void mover;
    const at = this.pickBattleground();
    if (!at) return;
    this.battleground = at;
    for (const f of ready) {
      const idle = idleOf(f);
      const squad = idle.filter((u) => !u.hero).slice(0, 1 + Math.floor(f.score / 50));
      const hero = idle.find((u) => u.hero);
      if (hero) squad.unshift(hero);
      const speed = Math.min(...squad.map((u) => STATS[u.type]!.speed));
      const travel = (dist(f.home, at) / speed) * 1000 * 1.4;
      this.send(f, 'squad', { kind: 'patrol', to: this.near(at, 30), until: this.time + travel + PATROL_HOLD_MS, homeward: false }, squad);
    }
  }

  /**
   * Somewhere new to fight: open ground, out from under the board, well clear of every
   * base's yard; one of the spots most nearly between the bases, so nobody marches the
   * length of the map while the other waits.
   */
  private pickBattleground(): Vec | null {
    const homes = [...this.factions.values()].map((f) => f.home);
    const spots: Vec[] = [];
    for (let tries = 0; tries < 400 && spots.length < 60; tries += 1) {
      const p = { x: 30 + this.random() * (this.terrain.width - 60), y: 40 + this.random() * (this.terrain.height - 70) };
      if (!this.terrain.open(p, 30) || this.inside(p) || this.covered(p, 12)) continue;
      if (homes.some((h) => dist(p, h) < YARD + 70)) continue;
      spots.push(p);
    }
    if (spots.length === 0) return null;
    const reach = (p: Vec) => homes.reduce((s, h) => s + dist(p, h), 0);
    spots.sort((a, b) => reach(a) - reach(b));
    const near = spots.slice(0, Math.max(1, Math.ceil(spots.length * 0.35)));
    return near[Math.floor(this.random() * near.length)]!;
  }

  /**
   * An attack cast at the table (the friends' powers: Death Coil, Hex, Blizzard, Sapper
   * Charge): the caster's hero, or their hall if the hero is down, sends the spell
   * across the map at the target's hall. It is for the look of the thing: bases are
   * never harmed during a game, and this harms nothing.
   */
  cast(from: string, to: string, power: string): void {
    const f = this.factions.get(from);
    const g = this.factions.get(to);
    if (!f || !g || f === g) return;
    const hero = this.units.find((u) => u.faction === from && u.hero && u.state !== 'dying');
    const start = hero ? { x: hero.pos.x, y: hero.pos.y - 18 } : { x: f.home.x, y: f.home.y - 30 };
    const kind: MissileKind = power === 'blizzard' ? 'lightning' : power === 'sapper' ? 'fireball' : 'coil';
    if (hero) hero.facing = facingOf(g.home.x - hero.pos.x, g.home.y - hero.pos.y);
    this.missiles.push({
      uid: this.uid++,
      kind,
      faction: from,
      pos: start,
      target: null,
      at: { faction: to, building: g.hall },
      damage: 0,
      facing: facingOf(g.home.x - start.x, g.home.y - start.y),
      born: this.time,
      harmless: { boom: power === 'sapper' },
    });
  }

  // --- time -----------------------------------------------------------------------

  /**
   * Advance by this many milliseconds, in short steps. No cap: the renderer caps its
   * own frames, so a tab left in the background does not fast-forward a war on return.
   */
  step(ms: number): void {
    let left = ms;
    while (left > 0) {
      const dt = Math.min(left, 50);
      this.time += dt;
      this.tick(dt);
      left -= dt;
    }
  }

  private tick(dt: number): void {
    this.pathBudget = 8;
    for (const f of this.factions.values()) {
      this.produce(f);
      this.oversee(f);
    }
    // While the game is lively, the next battle, once the last has been over a while.
    if (this.time >= this.nextBattleAt && !this.battleground) {
      this.nextBattleAt = this.time + 3000;
      this.muster(undefined, true);
    }
    if (this.firstLook > 0 && this.time >= this.firstLook) {
      this.firstLook = 0;
      for (const f of this.factions.values()) this.decide(f);
    }
    for (const u of this.units) this.behave(u, dt);
    this.separate();
    this.fly(dt);
    for (const p of this.peons) this.work(p, dt);
    if (this.time - this.seenAt >= 500) {
      this.seenAt = this.time;
      this.look();
    }

    this.units = this.units.filter(
      (u) => u.state !== 'dying' || this.time - u.since < deathMs(u.type) + CORPSE_MS,
    );
    this.effects = this.effects.filter((e) => this.time < e.until);
  }

  // --- bases ----------------------------------------------------------------------

  /**
   * Put up whatever the score has earned: a bigger hall, and the next buildings in the
   * build order. A building goes up with its scaffolding showing, except on first sight
   * of a game already under way, when the base is simply there.
   */
  private build(f: Faction, quietly: boolean): void {
    const hall = hallFor(f.score);
    if (hall !== f.hall.kind) {
      f.hall.kind = hall;
      f.hall.builtAt = quietly ? -BUILD_MS : this.time;
      f.hall.hp = BUILDING_HP[hall];
    }
    const want = buildingsFor(f.score);
    for (let i = f.buildings.length; i < want.length; i += 1) {
      const kind = want[i]!;
      const building: Building = { kind, pos: null, builtAt: quietly ? -BUILD_MS : this.time, hp: BUILDING_HP[kind], destroyed: false };
      building.pos = this.slotFor(f, building.kind);
      f.buildings.push(building);
      this.navDirty = true;
      // Anyone standing where it goes steps out of the way.
      for (const u of this.units) if (!this.stats(u).flies) this.pushOut(u.pos, true);
    }
  }

  private farms(f: Faction): number {
    return f.buildings.filter((b) => b.kind === 'farm' && !b.destroyed).length;
  }

  private produce(f: Faction): void {
    if (f.beaten) return;
    // The fallen come back slowly, free, as far as the food and the game allow.
    // And a fallen hero, once its time is up.
    this.raiseHero(f);
    if (f.owed > 0 && this.time >= f.nextReinforce) {
      f.nextReinforce = this.time + REINFORCE_MS;
      if (this.trainable(f, true).length > 0) {
        this.train(f, true);
        f.owed -= 1;
      }
    }
    // Gold buys growth, not replacements: while the fallen are still owed, it waits.
    if (this.time < f.nextUnit || (f.owed > 0 && this.winner !== f.id)) return;
    if (this.winner === f.id) this.raiseHero(f);
    if (!this.canTrain(f)) {
      // Nothing to train with yet: look again shortly, not a whole training time later.
      f.nextUnit = this.time + 500;
      return;
    }
    this.train(f);
    f.nextUnit = this.time + trainMs(f.hall.kind) * (f.id === this.winner ? 0.4 : 1);
  }

  /**
   * The kinds a base could train one of now: it has the building, the gold, and the food.
   * None at all while the game is not far enough along (armyCap) — though once a game is
   * over the winner is not held back.
   */
  private trainable(f: Faction, free = false): (typeof ARMY)[Side][number][] {
    if (f.beaten) return [];
    const cap = this.winner === f.id ? Infinity : armyCap(this.turns);
    const army = this.soldiers(f.id);
    if (army.length >= cap) return [];
    const room = foodFor(this.farms(f)) - army.reduce((s, u) => s + STATS[u.type]!.cost, 0);
    const built = new Set(f.buildings.filter((b) => !b.destroyed).map((b) => b.kind));
    // The winner's war is paid for by the win: it trains on, gold or none.
    const paid = (type: string) => free || this.winner === f.id || f.gold >= unitGold(type);
    return ARMY[f.side].filter((o) => built.has(o.needs) && STATS[o.type]!.cost <= room + 1e-9 && paid(o.type));
  }

  private canTrain(f: Faction): boolean {
    return this.trainable(f).length > 0;
  }

  /** One more soldier, of a kind picked by weight from those the base can train. */
  private train(f: Faction, free = false): void {
    const options = this.trainable(f, free);
    let roll = this.random() * options.reduce((s, o) => s + o.weight, 0);
    const pick = options.find((o) => (roll -= o.weight) < 0) ?? options[options.length - 1]!;
    if (!free) f.gold = Math.max(0, f.gold - unitGold(pick.type));
    this.spawn(f, pick.type, false, f.buildings.find((b) => b.kind === pick.needs && b.pos && !b.destroyed) ?? f.hall);
  }

  /** A player's hero, back at its hall: from the first turn, and again after it falls. */
  private raiseHero(f: Faction): void {
    if (f.beaten || this.units.some((u) => u.faction === f.id && u.hero && u.state !== 'dying')) return;
    if (f.heroDownAt !== null && this.time < f.heroDownAt + HERO_RESPAWN_MS && this.winner !== f.id) return;
    f.heroDownAt = null;
    this.spawn(f, f.hero, true, f.hall);
  }

  /** A unit, out of the side of the building facing where it is going first. */
  private spawn(f: Faction, type: string, hero: boolean, from: Building): void {
    const s = statsOf({ type, hero });
    const goal = this.nearHome(f);
    const door = this.door(f, from, goal);
    this.units.push({
      uid: this.uid++,
      faction: f.id,
      type,
      pos: { x: door.x + (this.random() - 0.5) * 10, y: door.y + (this.random() - 0.5) * 10 },
      hp: s.hp,
      facing: facingOf(goal.x - door.x, goal.y - door.y),
      state: 'idle',
      since: this.time,
      target: null,
      goal,
      order: null,
      hero,
      mind: this.temper(hero),
      fleeing: false,
      ready: this.time,
      struck: false,
      raiding: false,
      path: [],
      pathTo: null,
      pathAt: -Infinity,
      stuck: 0,
    });
  }

  /**
   * A temper, rolled. Everyone fights to the death, heroes too: the fallen come back at
   * the base (REINFORCE_MS, HERO_RESPAWN_MS).
   */
  private temper(hero: boolean): Mind {
    const r = this.random;
    return {
      nerve: 0,
      zeal: 0.75 + r() * 0.5,
      pace: 0.9 + r() * 0.2,
      idles: 3 + r() * 9,
      cunning: hero || r() < 0.35,
    };
  }

  /**
   * Where something goes into a building or comes out: the edge of it, on the side
   * facing `toward`. A peon bound for the mine leaves the hall by the side the mine is
   * on and goes into the mine by the side the hall is on, so the walk between them never
   * crosses either building, and it vanishes as it reaches the wall rather than walking
   * on into the middle of the picture first.
   */
  private door(f: Faction, b: Building, toward: Vec): Vec {
    return edge(b.pos ?? f.home, WC2_BUILDINGS[b.kind], toward);
  }

  /** The hall's door towards the mine, and the mine's towards the hall: a peon's round. */
  private hallDoor(f: Faction): Vec {
    return this.door(f, f.hall, f.mine);
  }

  private mineDoor(f: Faction): Vec {
    return edge(f.mine, WC2_MINE, f.home);
  }

  private nearHome(f: Faction): Vec {
    const r = WC2_BUILDINGS[f.hall.kind].width * 0.6 + 26;
    for (let tries = 0; tries < 16; tries += 1) {
      const a = this.random() * Math.PI * 2;
      const p = { x: f.home.x + Math.cos(a) * r * (0.8 + this.random() * 0.5), y: f.home.y + Math.sin(a) * r * (0.8 + this.random() * 0.4) };
      if (this.terrain.open(p, 8) && !this.inside(p)) return p;
    }
    return this.door(f, f.hall, { x: f.home.x, y: f.home.y + 1 });
  }

  // --- armies -----------------------------------------------------------------------

  /**
   * What a faction does with whoever is idle at home, decided on a turn and only then.
   *
   * During a game: one scout into country it has not seen yet, sometimes; and a patrol to
   * the middle, often, of one unit plus one for every sixty points — so the player ahead
   * sends more, and wins more of what happens there. Bases are not attacked.
   *
   * When the game is over, the winner sends everything at the nearest base still
   * standing, and then the next, until none is.
   */
  private decide(f: Faction): void {
    if (f.beaten) return;
    const idle = this.alive(f.id).filter((u) => !u.order && !u.fleeing);
    if (idle.length === 0) return;

    if (this.winner) {
      if (f.id !== this.winner || f.squad) return;
      const target = this.nextVictim(f);
      if (target) this.send(f, 'squad', { kind: 'raid', to: target.home, against: target.id, until: Infinity, homeward: false }, idle);
      return;
    }

    // Scouting comes first while it knows nobody: a faction has to find the others. In the
    // opening that is the hero's work, riding out alone; later a soldier's, the hero
    // having patrols to lead.
    const hero = idle.find((u) => u.hero);
    const soldiers = idle.filter((u) => !u.hero);
    if (!f.scout && this.random() < (f.known.size === 0 ? 0.9 : 0.4)) {
      const scout =
        soldiers.length < BATTLE_SOLDIERS ? (hero ?? (this.turns >= ARMS_FROM_TURN ? soldiers[0] : undefined)) : soldiers[0];
      const where = scout ? this.unexplored(f) : null;
      if (scout && where) {
        this.send(f, 'scout', { kind: 'scout', to: where, until: this.time + 120_000, homeward: false }, [scout]);
        idle.splice(idle.indexOf(scout), 1);
        if (scout !== hero) soldiers.shift();
      }
    }
    // War parties are sent by muster, all sides together, so that they meet.
    void soldiers;
  }

  private send(f: Faction, slot: 'scout' | 'squad', order: Order, units: Unit[]): void {
    f[slot] = order;
    for (const u of units) {
      u.order = slot;
      u.goal = null;
      u.path = [];
      u.pathTo = null;
    }
  }

  /**
   * An order's end: out of time, it turns for home; with nobody left on it, it is over.
   * And it cannot hang: long past its time, whoever has still not made it home is let off
   * where they stand, so one unit wedged somewhere never keeps its faction from deciding
   * anything again.
   */
  private oversee(f: Faction): void {
    for (const slot of ['scout', 'squad'] as const) {
      const order = f[slot];
      if (!order) continue;
      const on = this.units.filter((u) => u.faction === f.id && u.order === slot && u.state !== 'dying');
      // Long past its time (counted from when it turned for home), whoever is not home yet
      // is let off where they stand.
      const deadline = order.homeward ? order.until + 90_000 : order.until + BATTLE_CAP_MS + 90_000;
      if (on.length === 0 || this.time > deadline) {
        for (const u of on) {
          u.order = null;
          u.goal = this.nearHome(f);
        }
        f[slot] = null;
        // The finale goes on by itself: there are no more turns once the game is over.
        if (slot === 'squad' && this.winner === f.id) this.decide(f);
        continue;
      }
      if (!order.homeward && this.time > order.until) {
        // A war party holds its ground while there is anyone left to fight: to the death,
        // not to the clock (up to BATTLE_CAP_MS past its time).
        const foes =
          order.kind === 'patrol' &&
          this.time < order.until + BATTLE_CAP_MS &&
          this.units.some((e) => e.faction !== f.id && e.state !== 'dying' && !e.fleeing && dist(e.pos, order.to) < LEASH * 1.25);
        if (!foes) {
          order.homeward = true;
          order.until = this.time;
        }
      }
    }
    if (this.battleground && ![...this.factions.values()].some((g) => g.squad)) {
      this.battleground = null;
      this.nextBattleAt = this.time + BATTLE_REST_MS[0] + this.random() * (BATTLE_REST_MS[1] - BATTLE_REST_MS[0]);
    }
  }

  /** The winner's next target: the nearest base with anything left to burn. */
  private nextVictim(f: Faction): Faction | null {
    const standing = [...this.factions.values()].filter(
      (g) => g.id !== f.id && g.beaten && (g.hall.hp > BUILDING_HP[g.hall.kind] * 0.15 || g.buildings.some((b) => b.pos && !b.destroyed)),
    );
    standing.sort((a, b) => dist(f.home, a.home) - dist(f.home, b.home));
    return standing[0] ?? null;
  }

  /**
   * One unit's moment: fight what is near and within its leash, else carry out its orders,
   * else loiter at home.
   */
  private behave(u: Unit, dt: number): void {
    if (u.state === 'dying') return;
    const s = this.stats(u);
    const f = this.factions.get(u.faction);
    if (!f) return;
    let order = u.order ? f[u.order] : null;
    if (u.order && !order) u.order = null;

    // Its nerve gone: off whatever it was doing and home to mend, fighting nothing on the way.
    const raiding = order?.kind === 'raid' && !order.homeward;
    if (!u.fleeing && !raiding && u.hp < s.hp * u.mind.nerve) {
      u.fleeing = true;
      u.order = null;
      order = null;
      u.target = null;
    }
    if (u.fleeing) {
      if (dist(u.pos, f.home) > WC2_BUILDINGS[f.hall.kind].width * 0.9) return this.walk(u, this.door(f, f.hall, u.pos), s, dt);
      u.fleeing = false;
      u.goal = this.nearHome(f);
    }

    // Where it was posted, and how far from there it will go after somebody: a patrol
    // round where it was sent, a garrison only in its own yard. Before the war proper
    // begins, nobody goes after anybody: there is a truce.
    const truce = !this.winner && this.turns < ARMS_FROM_TURN;
    const anchor = raiding ? u.pos : order && !order.homeward && order.kind === 'patrol' ? order.to : order ? null : f.home;
    const reach = raiding ? s.sight : anchor === f.home && !this.winner ? YARD : anchor ? LEASH * u.mind.zeal : 0;
    // Both on open ground, or both in its own yard (an intruder, fought off): nobody
    // fights into or out of a yard, so no base is a fortress to shoot from and none is
    // fought over. With a margin round each yard, so that getting at somebody standing
    // by one does not mean stepping in.
    const here = this.yardOf(u.pos, YARD_MARGIN);
    const yard = (e: Unit) => {
      if (this.winner) return true;
      const there = this.yardOf(e.pos, YARD_MARGIN);
      return there === here && (there === null || there === f);
    };
    const fair = (e: Unit) =>
      !truce &&
      !this.covered(e.pos) &&
      yard(e) &&
      (dist(e.pos, u.pos) <= POINT_BLANK || (anchor !== null && dist(e.pos, anchor) <= reach));

    let t = u.target === null ? null : this.byUid(u.target);
    if (!t || t.state === 'dying' || dist(u.pos, t.pos) > s.sight * 1.6 || !fair(t)) {
      t = this.nearestEnemy(u, s.sight, fair);
      u.target = t?.uid ?? null;
    } else if (u.mind.cunning && u.state !== 'attack') {
      // Between blows, a cunning one looks for somebody nearly finished within reach.
      const weak = this.weakestInReach(u, s, fair);
      if (weak) {
        t = weak;
        u.target = weak.uid;
      }
    }

    if (t) {
      u.raiding = false;
      const d = dist(u.pos, t.pos);
      if (d > s.range && u.state !== 'attack') return this.walk(u, t.pos, s, dt);
      this.attack(u, t.pos, s, () => this.strike(u, t!, s));
      return;
    }

    if (order) {
      // Done or out of time: home, and off its orders once there.
      if (order.homeward) {
        if (dist(u.pos, f.home) > WC2_BUILDINGS[f.hall.kind].width * 0.9) return this.walk(u, this.door(f, f.hall, u.pos), s, dt);
        u.order = null;
        u.goal = this.nearHome(f);
        return this.rest(u);
      }
      if (order.kind === 'raid') {
        // The finale: the nearest of their buildings still standing, struck from its edge.
        const enemy = this.factions.get(order.against ?? '');
        const building = enemy ? this.nearestStanding(enemy, u.pos) : null;
        if (!enemy || !building) {
          // That base is done: straight on to the next, or home when none is left.
          const next = this.nextVictim(f);
          if (next) {
            order.against = next.id;
            order.to = next.home;
          } else {
            order.homeward = true;
            order.until = this.time;
          }
          return this.rest(u);
        }
        const box = footprint(building, enemy);
        const edge = { x: clamp(u.pos.x, box.x - box.hw, box.x + box.hw), y: clamp(u.pos.y, box.y - box.hh, box.y + box.hh) };
        if (dist(u.pos, edge) > Math.max(18, Math.min(s.range, 60)) && u.state !== 'attack') return this.walk(u, edge, s, dt);
        u.raiding = true;
        return this.attack(u, { x: box.x, y: box.y }, s, () => this.strikeBuilding(u, s, enemy, building));
      }
      // A scout or a patrol: there, then (a scout) straight back, or (a patrol) hold. A war
      // party marches together: whoever gets well ahead waits for the rest, so they arrive
      // as one and not one at a time to be picked off.
      if (dist(u.pos, order.to) > 24 && u.state !== 'attack') {
        if (order.kind === 'patrol' && this.aheadOfParty(u, order.to)) return this.rest(u);
        return this.walk(u, order.to, s, dt);
      }
      if (order.kind === 'scout') order.homeward = true;
      return this.rest(u);
    }

    // At home: mending, and drifting about the base now and then, each at its own pace.
    if (u.hp < s.hp) u.hp = Math.min(s.hp, u.hp + s.hp * MEND * (u.hero ? 2 : 1) * (dt / 1000));
    if (u.goal && dist(u.pos, u.goal) > 4) return this.walk(u, u.goal, s, dt);
    u.goal = null;
    if (this.random() < dt / (u.mind.idles * 1000)) u.goal = this.nearHome(f);
    this.rest(u);
  }

  /**
   * One step towards somewhere, along its path: found by A* when the destination is new,
   * has moved on (a target walking away), or the old path is stale, and followed waypoint
   * by waypoint. Close enough to see clearly, it just goes.
   */
  private walk(u: Unit, goal: Vec, s: Stats, dt: number): void {
    const to = this.route(u, goal, !!s.flies);
    const dx = to.x - u.pos.x;
    const dy = to.y - u.pos.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.5) return this.rest(u);
    const step = Math.min(d, (s.speed * u.mind.pace * (s.flies ? 1 : this.going(u.pos)) * dt) / 1000);
    const before = { ...u.pos };
    u.pos.x += (dx / d) * step;
    u.pos.y += (dy / d) * step;
    const blocked = this.pushOut(u.pos, !s.flies);
    this.keepIn(u.pos);
    u.facing = facingOf(dx, dy);
    this.set(u, 'walk');

    // Stuck means something in the way the path did not know of: find the way again.
    const moved = dist(before, u.pos);
    u.stuck = blocked && moved < step * 0.3 ? u.stuck + dt : 0;
    if (u.stuck > 600) {
      u.pathAt = -Infinity;
      u.stuck = 0;
    }
  }

  /**
   * The next point to make for on the way to `goal`: the path is found by A* when the
   * destination is new, has moved on (a target walking away), or the old path is stale,
   * and followed waypoint by waypoint.
   */
  private route(m: { pos: Vec; path: Vec[]; pathTo: Vec | null; pathAt: number }, goal: Vec, flies: boolean): Vec {
    const stale = !m.pathTo || dist(m.pathTo, goal) > 24 || this.time - m.pathAt > 4000;
    if (stale && this.pathBudget > 0) {
      this.pathBudget -= 1;
      m.path = this.clearLine(m.pos, goal, flies) ? [] : this.findPath(m.pos, goal, flies);
      m.pathTo = { ...goal };
      m.pathAt = this.time;
    }
    while (m.path.length > 0 && dist(m.pos, m.path[0]!) < 8) m.path.shift();
    return m.path[0] ?? goal;
  }

  // --- finding the way ----------------------------------------------------------------------

  /** Path searches left this tick: a battle can ask for many at once, and they can wait. */
  private pathBudget = 8;
  private nav: { cols: number; rows: number; ground: Uint8Array; air: Uint8Array; yards: Int8Array } | null = null;
  private navDirty = true;

  /**
   * The grid the paths are found on: for each NAV-pixel square, whether it is open (0),
   * water (1, crossable but dear), or a wall (2); and whose yard it is in, if anybody's
   * (an index into the factions, else -1), for going round other people's bases. One grid for those on foot and one for
   * fliers, who only go round the board and the panels. Built when something changes:
   * a building going up or falling, the board moving, the lawn changing size.
   */
  private grid() {
    if (this.nav && !this.navDirty) return this.nav;
    const cols = Math.ceil(this.terrain.width / NAV);
    const rows = Math.ceil(this.terrain.height / NAV);
    const ground = new Uint8Array(cols * rows);
    const air = new Uint8Array(cols * rows);
    const yards = new Int8Array(cols * rows).fill(-1);
    const homes = [...this.factions.values()].map((f) => f.home);
    const walls = this.footprints(CORE);
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const p = { x: (x + 0.5) * NAV, y: (y + 0.5) * NAV };
        const i = y * cols + x;
        if (this.covered(p, 6) || p.y < 24) {
          ground[i] = 2;
          air[i] = 2;
          continue;
        }
        if (this.terrain.rough?.(p) || walls.some((b) => Math.abs(p.x - b.x) < b.hw + 4 && Math.abs(p.y - b.y) < b.hh + 4)) ground[i] = 2;
        else if (this.terrain.water(p)) ground[i] = 1;
        yards[i] = homes.findIndex((h) => dist(p, h) < YARD);
      }
    }
    this.nav = { cols, rows, ground, air, yards };
    this.navDirty = false;
    return this.nav;
  }

  /**
   * Whether the straight line between two points crosses nothing a walker should go round:
   * a wall, water (there may be a ford), or the yard of a base it is neither leaving nor
   * going to.
   */
  private clearLine(a: Vec, b: Vec, flies: boolean): boolean {
    const g = this.grid();
    const cells = flies ? g.air : g.ground;
    // Fliers go round other people's bases too: a dragon over a hall looks like an attack.
    const ends = [this.yardAt(a), this.yardAt(b)];
    const steps = Math.ceil(dist(a, b) / (NAV / 2));
    for (let i = 1; i <= steps; i += 1) {
      const x = Math.floor((a.x + ((b.x - a.x) * i) / steps) / NAV);
      const y = Math.floor((a.y + ((b.y - a.y) * i) / steps) / NAV);
      if (x < 0 || y < 0 || x >= g.cols || y >= g.rows) return false;
      const c = y * g.cols + x;
      if (cells[c]! >= (flies ? 2 : 1)) return false;
      if (g.yards[c]! >= 0 && !ends.includes(g.yards[c]!)) return false;
    }
    return true;
  }

  /** Whose yard, by index, a point is in on the grid: -1 for nobody's. */
  private yardAt(p: Vec): number {
    const g = this.grid();
    const x = Math.min(g.cols - 1, Math.max(0, Math.floor(p.x / NAV)));
    const y = Math.min(g.rows - 1, Math.max(0, Math.floor(p.y / NAV)));
    return g.yards[y * g.cols + x]!;
  }

  /**
   * A* from one point to another over the grid: eight ways, water dear, walls closed.
   * Starting or ending inside a wall (a unit pressed against a building, a door in its
   * edge) begins or ends at the nearest open square instead. The squares found are then
   * pulled straight wherever there is a clear line, so the unit walks in runs rather
   * than square by square. No way through at all: straight at it, as before.
   */
  private findPath(from: Vec, to: Vec, flies: boolean): Vec[] {
    const g = this.grid();
    const cells = flies ? g.air : g.ground;
    const { cols, rows } = g;
    const cellOf = (p: Vec) =>
      Math.min(rows - 1, Math.max(0, Math.floor(p.y / NAV))) * cols + Math.min(cols - 1, Math.max(0, Math.floor(p.x / NAV)));
    const nearestOpen = (c: number): number => {
      if (cells[c]! < 2) return c;
      const cx = c % cols;
      const cy = Math.floor(c / cols);
      for (let r = 1; r < 12; r += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dx = -r; dx <= r; dx += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const x = cx + dx;
            const y = cy + dy;
            if (x >= 0 && y >= 0 && x < cols && y < rows && cells[y * cols + x]! < 2) return y * cols + x;
          }
        }
      }
      return c;
    };
    const ends = [this.yardAt(from), this.yardAt(to)];
    const start = nearestOpen(cellOf(from));
    const end = nearestOpen(cellOf(to));
    if (start === end) return [to];

    const cost = new Float32Array(cols * rows).fill(Infinity);
    const came = new Int32Array(cols * rows).fill(-1);
    const open = new Heap();
    const ex = end % cols;
    const ey = Math.floor(end / cols);
    const h = (c: number) => {
      const dx = Math.abs((c % cols) - ex);
      const dy = Math.abs(Math.floor(c / cols) - ey);
      return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
    };
    cost[start] = 0;
    open.push(start, h(start));
    let found = false;
    while (open.size > 0) {
      const c = open.pop();
      if (c === end) {
        found = true;
        break;
      }
      const cx = c % cols;
      const cy = Math.floor(c / cols);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (!dx && !dy) continue;
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
          const n = y * cols + x;
          if (cells[n]! >= 2) continue;
          // No cutting a corner between two walls.
          if (dx && dy && (cells[cy * cols + x]! >= 2 || cells[y * cols + cx]! >= 2)) continue;
          const passing = g.yards[n]! >= 0 && !ends.includes(g.yards[n]!);
          const step = (dx && dy ? Math.SQRT2 : 1) * (passing ? 6 : cells[n] === 1 ? 2.5 : 1);
          const next = cost[c]! + step;
          if (next < cost[n]!) {
            cost[n] = next;
            came[n] = c;
            open.push(n, next + h(n));
          }
        }
      }
    }
    if (!found) return [to];

    const squares: Vec[] = [];
    for (let c = end; c !== start && c >= 0; c = came[c]!) {
      squares.push({ x: ((c % cols) + 0.5) * NAV, y: (Math.floor(c / cols) + 0.5) * NAV });
    }
    squares.reverse();
    squares.push(to);
    // Pulled straight: from each point, the furthest square still in a clear line.
    const path: Vec[] = [];
    let at = from;
    let i = 0;
    while (i < squares.length) {
      let j = squares.length - 1;
      while (j > i && !this.clearLine(at, squares[j]!, flies)) j -= 1;
      path.push(squares[j]!);
      at = squares[j]!;
      i = j + 1;
    }
    return path;
  }

  private rest(u: Unit): void {
    if (u.state !== 'attack') this.set(u, 'idle');
  }

  /** Face it and swing (or throw, or cast). `hit` runs once per attack, partway through. */
  private attack(u: Unit, at: Vec, s: Stats, hit: () => void): void {
    u.facing = facingOf(at.x - u.pos.x, at.y - u.pos.y);
    if (u.state !== 'attack') {
      if (this.time < u.ready) return this.set(u, 'idle');
      this.set(u, 'attack');
      u.struck = false;
    }
    const swing = attackMs(u.type);
    if (!u.struck && this.time - u.since >= swing * 0.6) {
      u.struck = true;
      hit();
    }
    if (u.state === 'attack' && this.time - u.since >= swing) {
      this.set(u, 'idle');
      u.ready = this.time + s.cooldown;
    }
  }

  /** How hard a side's blows land just now: its morale, by its score against the leader's. */
  private morale(faction: string): number {
    const best = Math.max(0, ...[...this.factions.values()].map((f) => f.score));
    return moraleOf(this.factions.get(faction)?.score ?? 0, best);
  }

  private strike(u: Unit, t: Unit, s: Stats): void {
    const damage = s.damage * this.morale(u.faction);
    if (s.blast) {
      // A sapper goes off: everything of theirs close by takes it, and so does the sapper.
      for (const e of this.units) {
        if (e.faction !== u.faction && e.state !== 'dying' && dist(e.pos, u.pos) <= s.blast) this.hurt(e, damage, u.faction);
      }
      this.effects.push({ kind: 'boom', pos: { ...u.pos }, born: this.time, until: this.time + 16 * 60 });
      this.kill(u, null);
      return;
    }
    if (s.missile) {
      this.missiles.push({
        uid: this.uid++,
        kind: s.missile,
        faction: u.faction,
        pos: { x: u.pos.x, y: u.pos.y - 18 },
        target: t.uid,
        damage,
        facing: u.facing,
        born: this.time,
      });
      return;
    }
    this.hurt(t, damage, u.faction);
  }

  /** A blow at a building, or a missile thrown at one. */
  private strikeBuilding(u: Unit, s: Stats, f: Faction, b: Building): void {
    if (s.missile && b.pos) {
      this.missiles.push({
        uid: this.uid++,
        kind: s.missile,
        faction: u.faction,
        pos: { x: u.pos.x, y: u.pos.y - 18 },
        target: null,
        at: { faction: f.id, building: b },
        damage: s.damage,
        facing: u.facing,
        born: this.time,
      });
      return;
    }
    this.damage(f, b, s.blast ? s.damage * 3 : s.damage);
    if (s.blast) {
      this.effects.push({ kind: 'boom', pos: { ...u.pos }, born: this.time, until: this.time + 16 * 60 });
      this.kill(u, null);
    }
  }

  /** A building takes it. Anything but a hall falls at nothing left; a hall only burns. */
  private damage(f: Faction, b: Building, amount: number): void {
    if (b.destroyed) return;
    const floor = b === f.hall ? BUILDING_HP[b.kind] * 0.1 : 0;
    b.hp = Math.max(floor, b.hp - amount);
    if (b.hp <= 0 && b !== f.hall) {
      b.destroyed = true;
      this.navDirty = true;
      if (b.pos) this.effects.push({ kind: 'boom', pos: { ...b.pos }, born: this.time, until: this.time + 16 * 60 });
    }
  }

  private nearestStanding(f: Faction, from: Vec): Building | null {
    const standing = [f.hall, ...f.buildings].filter(
      (b) => b.pos && !b.destroyed && (b !== f.hall || b.hp > BUILDING_HP[b.kind] * 0.15),
    );
    standing.sort((a, b) => dist(from, a.pos!) - dist(from, b.pos!));
    return standing[0] ?? null;
  }

  private hurt(t: Unit, damage: number, by: string): void {
    if (t.state === 'dying') return;
    t.hp -= damage;
    if (t.hp <= 0) this.kill(t, by);
  }

  private kill(t: Unit, by: string | null): void {
    t.hp = 0;
    t.target = null;
    t.raiding = false;
    this.set(t, 'dying');
    const f = this.factions.get(t.faction);
    if (t.hero && f) f.heroDownAt = this.time;
    // A soldier fallen is a soldier owed: it comes back, in time (REINFORCE_MS).
    if (!t.hero && f && !f.beaten) {
      if (f.owed === 0) f.nextReinforce = this.time + REINFORCE_MS;
      f.owed += 1;
    }
    const lost = this.tally.get(t.faction);
    if (lost) lost.losses += 1;
    const won = by ? this.tally.get(by) : null;
    if (won) won.kills += 1;
  }

  /** Missiles home in on their target, and land; or fly at a building, and hit it. */
  private fly(dt: number): void {
    this.missiles = this.missiles.filter((m) => {
      if (m.target === null) {
        const at = m.at?.building.pos;
        if (!at || !m.at) return false;
        const d = dist(m.pos, at);
        const step = (MISSILE_SPEED[m.kind] * dt) / 1000;
        if (d <= step + 4) {
          if (m.harmless) {
            if (m.harmless.boom) this.effects.push({ kind: 'boom', pos: { ...at }, born: this.time, until: this.time + 16 * 60 });
            return false;
          }
          const f = this.factions.get(m.at.faction);
          if (f) this.damage(f, m.at.building, m.damage);
          return false;
        }
        m.pos.x += ((at.x - m.pos.x) / d) * step;
        m.pos.y += ((at.y - m.pos.y) / d) * step;
        m.facing = facingOf(at.x - m.pos.x, at.y - m.pos.y);
        return true;
      }
      const t = this.byUid(m.target);
      if (!t || t.state === 'dying') return false;
      const aim = { x: t.pos.x, y: t.pos.y - (this.stats(t).flies ? 30 : 14) };
      const d = dist(m.pos, aim);
      const step = (MISSILE_SPEED[m.kind] * dt) / 1000;
      if (d <= step + 2) {
        this.hurt(t, m.damage, m.faction);
        if (m.kind === 'fireball') this.effects.push({ kind: 'boom', pos: { ...t.pos }, born: this.time, until: this.time + 16 * 40 });
        return false;
      }
      m.pos.x += ((aim.x - m.pos.x) / d) * step;
      m.pos.y += ((aim.y - m.pos.y) / d) * step;
      m.facing = facingOf(aim.x - m.pos.x, aim.y - m.pos.y);
      return true;
    });
  }

  /**
   * Units on the ground keep a little apart, rather than standing in one another: about
   * a body's width, which for an ogre is more than for a goblin. The sprites' frames are
   * wider than the bodies in them (room for the swing), hence the fraction.
   */
  private separate(): void {
    const ground = this.units.filter((u) => u.state !== 'dying' && !this.stats(u).flies);
    const body = (u: Unit) => (WC2_UNITS[u.type]?.width ?? 48) * 0.32;
    for (let i = 0; i < ground.length; i += 1) {
      for (let j = i + 1; j < ground.length; j += 1) {
        const a = ground[i]!;
        const b = ground[j]!;
        const dx = b.pos.x - a.pos.x;
        const dy = b.pos.y - a.pos.y;
        const d = Math.hypot(dx, dy);
        const room = (body(a) + body(b)) / 2;
        if (d >= room || d === 0) continue;
        const push = (room - d) / 4;
        a.pos.x -= (dx / d) * push;
        a.pos.y -= (dy / d) * push;
        b.pos.x += (dx / d) * push;
        b.pos.y += (dy / d) * push;
        // A shove into a wall, or off the edge of the lawn, must not put anyone there.
        this.pushOut(a.pos, true);
        this.pushOut(b.pos, true);
        this.keepIn(a.pos);
        this.keepIn(b.pos);
      }
    }
  }

  // --- buildings as things in the way ------------------------------------------------

  /**
   * Every solid thing on the lawn: halls, the buildings round them, and the mines. At
   * `share` of their size: SOLID for laying a base out, CORE for bumping into.
   */
  private footprints(share = SOLID): Footprint[] {
    const out: Footprint[] = [];
    for (const f of this.factions.values()) {
      out.push(footprint(f.hall, f, share));
      for (const b of f.buildings) if (b.pos) out.push(footprint(b, f, share));
      out.push({ x: f.mine.x, y: f.mine.y, hw: WC2_MINE.width * share, hh: WC2_MINE.height * share });
    }
    return out;
  }

  private inside(p: Vec): boolean {
    return this.footprints(CORE).some((b) => Math.abs(p.x - b.x) < b.hw && Math.abs(p.y - b.y) < b.hh);
  }

  /** Whose yard a point is in, if anybody's: grown by `pad`. */
  private yardOf(p: Vec, pad = 0): Faction | null {
    for (const f of this.factions.values()) if (dist(p, f.home) < YARD + pad) return f;
    return null;
  }

  /** Under the board or a panel (grown by `pad`): out of sight. */
  private covered(p: Vec, pad = 0): boolean {
    return (this.terrain.covers ?? []).some((c) => p.x > c.x1 - pad && p.x < c.x2 + pad && p.y > c.y1 - pad && p.y < c.y2 + pad);
  }


  /**
   * Out of anything it has walked or been shoved into, by the shortest way: the board and
   * the panels for anyone, flier or not, and buildings for those on foot. Whether it had
   * to be.
   */
  private pushOut(p: Vec, buildings: boolean): boolean {
    let pushed = false;
    const covers: Footprint[] = (this.terrain.covers ?? []).map((c) => ({
      x: (c.x1 + c.x2) / 2,
      y: (c.y1 + c.y2) / 2,
      hw: (c.x2 - c.x1) / 2,
      hh: (c.y2 - c.y1) / 2,
    }));
    for (const b of [...covers, ...(buildings ? this.footprints(CORE) : [])]) {
      const ox = b.hw - Math.abs(p.x - b.x);
      const oy = b.hh - Math.abs(p.y - b.y);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) p.x += p.x < b.x ? -ox : ox;
      else p.y += p.y < b.y ? -oy : oy;
      pushed = true;
    }
    return pushed;
  }

  // --- the fog: what each faction has seen ----------------------------------------------

  private blankFog(): Uint8Array {
    return new Uint8Array(Math.ceil(this.terrain.width / FOG_CELL) * Math.ceil(this.terrain.height / FOG_CELL));
  }

  /** Everything each faction's units and buildings can see now joins what it has seen. */
  private look(): void {
    const cols = Math.ceil(this.terrain.width / FOG_CELL);
    const rows = Math.ceil(this.terrain.height / FOG_CELL);
    const see = (f: Faction, p: Vec, r: number) => {
      for (let y = Math.max(0, Math.floor((p.y - r) / FOG_CELL)); y <= Math.min(rows - 1, Math.floor((p.y + r) / FOG_CELL)); y += 1) {
        for (let x = Math.max(0, Math.floor((p.x - r) / FOG_CELL)); x <= Math.min(cols - 1, Math.floor((p.x + r) / FOG_CELL)); x += 1) {
          if (Math.hypot((x + 0.5) * FOG_CELL - p.x, (y + 0.5) * FOG_CELL - p.y) <= r + FOG_CELL / 2) f.explored[y * cols + x] = 1;
        }
      }
    };
    for (const f of this.factions.values()) {
      if (f.explored.length !== cols * rows) f.explored = this.blankFog();
      see(f, f.home, 200);
      for (const u of this.units) if (u.faction === f.id && u.state !== 'dying') see(f, u.pos, this.stats(u).sight);
      for (const g of this.factions.values()) {
        if (g === f || f.known.has(g.id)) continue;
        const cell = Math.floor(g.home.y / FOG_CELL) * cols + Math.floor(g.home.x / FOG_CELL);
        if (f.explored[cell]) f.known.add(g.id);
      }
    }
  }

  /** Somewhere it has not seen, on ground a scout could reach. */
  private unexplored(f: Faction): Vec | null {
    const cols = Math.ceil(this.terrain.width / FOG_CELL);
    const unseen: Vec[] = [];
    f.explored.forEach((seen, i) => {
      if (seen) return;
      const p = { x: ((i % cols) + 0.5) * FOG_CELL, y: (Math.floor(i / cols) + 0.5) * FOG_CELL };
      if (this.terrain.open(p, 8)) unseen.push(p);
    });
    return unseen.length ? unseen[Math.floor(this.random() * unseen.length)]! : null;
  }

  /** A spot near `p`, on open ground: where each member of a patrol ends up standing. */
  private near(p: Vec, r: number): Vec {
    for (let tries = 0; tries < 12; tries += 1) {
      const q = { x: p.x + (this.random() - 0.5) * 2 * r, y: p.y + (this.random() - 0.5) * 2 * r };
      if (this.terrain.open(q, 6) && !this.inside(q)) return q;
    }
    return { ...p };
  }

  // --- workers ----------------------------------------------------------------------

  private staffPeons(f: Faction): void {
    const want = f.beaten ? 0 : peonsFor(f.score);
    const have = this.peons.filter((p) => p.faction === f.id);
    for (let i = have.length; i < want; i += 1) {
      this.peons.push({
        uid: this.uid++,
        faction: f.id,
        pos: this.hallDoor(f),
        facing: 4,
        job: woodcutter(i) ? 'lumber' : 'gold',
        carrying: null,
        chopping: false,
        inside: 'hall',
        until: this.time + i * 1800,
        tree: null,
        path: [],
        pathTo: null,
        pathAt: -Infinity,
      });
    }
    if (have.length > want) {
      const drop = new Set(have.slice(want).map((p) => p.uid));
      this.peons = this.peons.filter((p) => !drop.has(p.uid));
    }
  }

  /**
   * A peon's round, forever. A miner: hall to the base's own mine and back, in for gold
   * and out with a sack of it. A woodcutter: out to a tree at the edge of the woods, a
   * while chopping, and back with the lumber to the mill, or the hall if there is no
   * mill. A base with no woods in reach mines instead.
   */
  private work(p: Peon, dt: number): void {
    const f = this.factions.get(p.faction);
    if (!f) return;
    if (p.inside) {
      if (this.time < p.until) return;
      if (p.inside === 'mine') p.carrying = 'gold';
      else if (p.carrying) {
        // Worth nothing: the army is paid for by the score alone.
        const t = this.tally.get(f.id);
        if (t && p.carrying === 'gold') t.trips += 1;
        if (t && p.carrying === 'lumber') t.lumber += 1;
        p.carrying = null;
      }
      p.inside = null;
    }
    if (p.chopping) {
      if (this.time < p.until) return;
      p.chopping = false;
      p.carrying = 'lumber';
    }

    const lumber = p.job === 'lumber' && p.carrying !== 'gold' && (p.carrying === 'lumber' || (p.tree ??= this.treeFor(f)) !== null);
    if (!lumber) {
      const goal = p.carrying ? this.hallDoor(f) : this.mineDoor(f);
      if (this.walkPeon(p, goal, dt)) {
        p.inside = p.carrying ? 'hall' : 'mine';
        p.until = this.time + (p.inside === 'mine' ? IN_MINE_MS : IN_HALL_MS);
      }
      return;
    }
    if (p.carrying === 'lumber') {
      const depot = this.depot(f);
      const door = this.door(f, depot, p.pos);
      if (this.walkPeon(p, door, dt)) {
        p.inside = 'hall';
        p.until = this.time + IN_HALL_MS;
        // Now and then it tries another tree next time.
        if (this.random() < 0.3) p.tree = null;
      }
      return;
    }
    const tree = p.tree!;
    if (this.walkPeon(p, tree.stand, dt)) {
      p.chopping = true;
      p.facing = facingOf(tree.at.x - p.pos.x, tree.at.y - p.pos.y);
      p.until = this.time + CHOP_MS[0] + this.random() * (CHOP_MS[1] - CHOP_MS[0]);
    }
  }

  /**
   * A step of a peon's walk, round anything in the way. Whether it has arrived. A miner's
   * road between its hall and its mine is laid clear, and it walks it straight, as the
   * game's did; a woodcutter's way into the trees needs finding.
   */
  private walkPeon(p: Peon, goal: Vec, dt: number): boolean {
    const to = this.route(p, goal, false);
    const dx = to.x - p.pos.x;
    const dy = to.y - p.pos.y;
    const d = Math.hypot(dx, dy);
    if (dist(p.pos, goal) < 4) {
      p.path = [];
      p.pathTo = null;
      return true;
    }
    if (d < 0.5) return false;
    const step = Math.min(d, (PEON_SPEED * this.going(p.pos) * dt) / 1000);
    p.pos.x += (dx / d) * step;
    p.pos.y += (dy / d) * step;
    p.facing = facingOf(dx, dy);
    return false;
  }

  /** Where a base's lumber goes: its mill, if it has one standing, else the hall. */
  private depot(f: Faction): Building {
    return f.buildings.find((b) => b.kind === 'mill' && b.pos && !b.destroyed) ?? f.hall;
  }

  /**
   * A tree for a woodcutter: one at the edge of a wood, near the base, with open ground
   * beside it to stand on. One of the nearest few, so the woodcutters do not all queue at
   * one trunk. None if the base has no woods in reach.
   */
  private treeFor(f: Faction): Tree | null {
    let trees = this.woods.get(f.id);
    if (!trees) {
      trees = this.edgeOfWoods(f);
      this.woods.set(f.id, trees);
    }
    if (trees.length === 0) return null;
    const from = this.depot(f).pos ?? f.home;
    const near = [...trees].sort((a, b) => dist(a.stand, from) - dist(b.stand, from)).slice(0, 8);
    return near[Math.floor(this.random() * near.length)]!;
  }

  /** Trees a base's woodcutters might cut, found when first wanted and after the base moves. */
  private woods = new Map<string, Tree[]>();

  private edgeOfWoods(f: Faction): Tree[] {
    const wood = this.terrain.wood;
    if (!wood) return [];
    const g = this.grid();
    const out: Tree[] = [];
    for (let y = 0; y < g.rows; y += 1) {
      for (let x = 0; x < g.cols; x += 1) {
        const at = { x: (x + 0.5) * NAV, y: (y + 0.5) * NAV };
        if (dist(at, f.home) > WOODS_REACH || !wood(at) || this.covered(at, 8)) continue;
        // Open ground beside it, square on, that is not under the board.
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows || g.ground[ny * g.cols + nx] !== 0) continue;
          out.push({ at, stand: { x: (nx + 0.5) * NAV, y: (ny + 0.5) * NAV } });
          break;
        }
      }
    }
    return out;
  }

  /** Whether one of this base's peons is in its mine just now: it lights up when worked. */
  mineBusy(faction: string): boolean {
    return this.peons.some((p) => p.faction === faction && p.inside === 'mine');
  }

  // --- placing things ------------------------------------------------------------------

  /**
   * Where the bases stand, and their mines and buildings round them.
   *
   * Halls go on open grass as far from each other as the ground allows, each with room
   * round it for a base. Then each base's mine, a few tiles off, on whichever side has
   * the room — the outer side by preference, so the ground between the bases stays open
   * for the armies — and then whatever buildings the base already has.
   *
   * A base, once placed, stays where it is for the rest of the game: a new player's base
   * goes on whatever open ground is furthest from the others, and nobody else's moves.
   * If the ground is too crowded to fit a base clear, the clearance shrinks until it
   * does: a base half under the board is better than no base.
   */
  private place(): void {
    const factions = [...this.factions.values()];
    const fresh = factions.filter((f) => !f.placed);
    if (fresh.length === 0) return;
    const half = WC2_BUILDINGS.fortress.width / 2;

    // Room for a hall and its nearest buildings, not the whole base: the strips beside
    // the board are about a base wide, and asking for more crowded every base into the
    // open ground below it, in a heap. Buildings that do not fit round a hall go without.
    const standing = factions.filter((f) => f.placed).map((f) => f.home);
    const sites = plan(this.terrain, fresh.length, [half + 30, half + 12, half * 0.7, 20, 0], standing);
    fresh.forEach((f, i) => {
      const at = sites[i] ?? { x: this.terrain.width * (0.15 + 0.7 * (i / Math.max(1, fresh.length - 1))), y: this.terrain.height * 0.8 };
      f.home.x = at.x;
      f.home.y = at.y;
      f.placed = true;
      f.buildings.forEach((b) => (b.pos = null));
      f.mine = { x: -1e6, y: -1e6 };
    });
    for (const f of fresh) f.mine = this.mineFor(f);
    for (const f of fresh) f.buildings.forEach((b) => (b.pos = this.slotFor(f, b.kind)));
    // The middle: open ground nearest the middle of all the bases, where patrols meet, and
    // well clear of every hall, so that nobody's fights are in somebody's front yard.
    const c = centre(factions.map((f) => f.home));
    const spots = plan(this.terrain, 1, [60, 40, 20, 8, 0]);
    let best: Vec | null = null;
    for (const clearance of [220, 180, 140, 0]) {
      for (let y = 16; y < this.terrain.height; y += 16) {
        for (let x = 16; x < this.terrain.width; x += 16) {
          const q = { x, y };
          if (!this.terrain.open(q, 40) || this.inside(q) || factions.some((f) => dist(q, f.home) < clearance)) continue;
          if (!best || dist(q, c) < dist(best, c)) best = q;
        }
      }
      if (best) break;
    }
    this.middle = best ?? spots[0] ?? c;
    this.navDirty = true;

    // The newcomers' people start at their new home.
    this.woods.clear();
    for (const u of this.units) {
      const f = this.factions.get(u.faction);
      if (f && fresh.includes(f) && !u.order && u.state !== 'dying') u.goal = this.nearHome(f);
    }
    for (const p of this.peons) {
      const f = this.factions.get(p.faction);
      if (f && fresh.includes(f)) {
        p.pos = this.hallDoor(f);
        p.inside = 'hall';
        p.until = this.time + this.random() * 2000;
        p.chopping = false;
        p.tree = null;
        p.path = [];
        p.pathTo = null;
      }
    }
  }

  /**
   * A spot for a base's mine: about MINE_DISTANCE from the hall, clear, and on the side
   * furthest from every other hall, so that a mine is plainly its own base's and the
   * peons' road home does not run through a neighbour's front yard.
   */
  private mineFor(f: Faction): Vec {
    const others = [...this.factions.values()].filter((g) => g !== f).map((g) => g.home);
    const room = (p: Vec) => (others.length ? Math.min(...others.map((o) => dist(o, p))) : 0);
    const r = WC2_MINE.width / 2;
    for (const reach of [MINE_DISTANCE, MINE_DISTANCE * 0.85, MINE_DISTANCE * 1.25, MINE_DISTANCE * 0.7]) {
      const spots = ring(f.home, reach, 16)
        .filter((p) => this.terrain.open(p, r * 0.7) && this.clear(p, r, r))
        .sort((a, b) => room(b) - room(a));
      if (spots[0]) return spots[0];
    }
    const middle = { x: this.terrain.width / 2, y: this.terrain.height / 2 };
    return { x: f.home.x + MINE_DISTANCE * (f.home.x < middle.x ? -0.6 : 0.6), y: f.home.y };
  }

  /**
   * The nearest clear spot round the hall for a building of this kind, or none. As a
   * player would lay a base out: the lumber mill on whichever side is nearest the woods,
   * and everything else round the other sides, to leave the woodcutters their road.
   */
  private slotFor(f: Faction, kind: BuildingKind): Vec | null {
    const size = WC2_BUILDINGS[kind];
    const hall = WC2_BUILDINGS[f.hall.kind];
    const others = [...this.factions.values()].filter((g) => g !== f).map((g) => g.home);
    // Its own base's ground: nearer its own hall than anybody else's, and off the open
    // ground in the middle where the patrols meet.
    const ours = (p: Vec) =>
      others.every((h) => dist(p, h) > dist(p, f.home) + 40) && (others.length === 0 || dist(p, this.middle) > 100);
    const fits = (p: Vec) =>
      ours(p) &&
      this.terrain.open(p, size.width * 0.3) &&
      this.clear(p, size.width * SOLID, size.height * SOLID) &&
      !this.onRoad(f, p, size);
    const trees = this.edgeOfWoods(f);
    const woodsFrom = (p: Vec) => Math.min(...trees.map((t) => dist(t.stand, p)));
    if (kind === 'mill' && trees.length > 0) {
      const spots = [LANE, LANE + 28, LANE + 56].flatMap((extra) => ring(f.home, (hall.width + size.width) * SOLID + extra, 20)).filter(fits);
      if (spots.length > 0) return spots.sort((a, b) => woodsFrom(a) - woodsFrom(b))[0]!;
    }
    for (let extra = LANE; extra <= LANE + 110; extra += 22) {
      const reach = (hall.width + size.width) * SOLID + extra;
      const spots = ring(f.home, reach, Math.round((Math.PI * 2 * reach) / 40)).filter(fits);
      if (spots.length === 0) continue;
      return trees.length > 0 ? spots.sort((a, b) => woodsFrom(b) - woodsFrom(a))[0]! : spots[0]!;
    }
    return null;
  }

  /** Whether a building this size at `p` would stand on the road between the hall and its mine. */
  private onRoad(f: Faction, p: Vec, size: { width: number; height: number }): boolean {
    const a = this.hallDoor(f);
    const b = this.mineDoor(f);
    const hw = size.width * SOLID + 14;
    const hh = size.height * SOLID + 14;
    const steps = Math.ceil(dist(a, b) / 8);
    for (let i = 0; i <= steps; i += 1) {
      const x = a.x + ((b.x - a.x) * i) / steps;
      const y = a.y + ((b.y - a.y) * i) / steps;
      if (Math.abs(x - p.x) < hw && Math.abs(y - p.y) < hh) return true;
    }
    return false;
  }

  /**
   * Whether a box this size at `p` keeps clear of every hall, building and mine. Halls
   * are the same size at every stage, so a base laid out round a great hall still fits
   * round its fortress.
   */
  private clear(p: Vec, hw: number, hh: number): boolean {
    const gap = LANE;
    return this.footprints().every((b) => Math.abs(p.x - b.x) >= hw + b.hw + gap || Math.abs(p.y - b.y) >= hh + b.hh + gap);
  }

  // --- helpers ---------------------------------------------------------------------------

  alive(faction: string): Unit[] {
    return this.units.filter((u) => u.faction === faction && u.state !== 'dying');
  }

  /** The army: everyone alive but the hero. */
  soldiers(faction: string): Unit[] {
    return this.alive(faction).filter((u) => !u.hero);
  }

  /** How much food a faction has, and how much of it its army is eating. A hero eats none. */
  food(faction: string): { fed: number; food: number } {
    const f = this.factions.get(faction);
    const fed = this.soldiers(faction).reduce((s, u) => s + (STATS[u.type]?.cost ?? 1), 0);
    return { fed, food: f ? foodFor(this.farms(f)) : 0 };
  }

  /**
   * Whether a unit marching with its war party has got ahead of the slowest of them, and
   * should wait. Anyone hopelessly far behind (wedged somewhere) is not waited for, or
   * one stuck soldier would keep the whole party from its battle.
   */
  private aheadOfParty(u: Unit, to: Vec): boolean {
    const mine = dist(u.pos, to);
    if (mine < 60) return false;
    let slowest = mine;
    for (const v of this.units) {
      if (v.faction !== u.faction || v.order !== 'squad' || v.state === 'dying' || v === u) continue;
      const theirs = dist(v.pos, to);
      if (theirs - mine < 220) slowest = Math.max(slowest, theirs);
    }
    return slowest - mine > 35;
  }

  /** The most wounded enemy it could hit from where it stands, if any is worth turning to. */
  private weakestInReach(u: Unit, s: Stats, fair: (e: Unit) => boolean): Unit | null {
    let best: Unit | null = null;
    let bestShare = 0.5;
    for (const e of this.units) {
      if (e.faction === u.faction || e.state === 'dying' || dist(u.pos, e.pos) > s.range + 6 || !fair(e)) continue;
      const share = e.hp / this.stats(e).hp;
      if (share < bestShare) {
        best = e;
        bestShare = share;
      }
    }
    return best;
  }

  /**
   * The closest enemy it can see. Anything can fight anything, the dragon included: in
   * the game only archers and other fliers could touch a dragon, but there every player
   * chose their army, and here each is dealt one kind. A grunt player who could never
   * hit back at a dragon player would lose every fight by the luck of the deal.
   */
  private nearestEnemy(u: Unit, sight: number, fair: (e: Unit) => boolean): Unit | null {
    let best: Unit | null = null;
    let bestD = sight;
    for (const e of this.units) {
      if (e.faction === u.faction || e.state === 'dying' || !fair(e)) continue;
      const d = dist(u.pos, e.pos);
      if (d < bestD) {
        best = e;
        bestD = d;
      }
    }
    return best;
  }

  private byUid(uid: number): Unit | null {
    return this.units.find((u) => u.uid === uid) ?? null;
  }

  private stats(u: Unit): Stats {
    return statsOf(u);
  }

  private set(u: Unit, state: UnitState): void {
    if (u.state === state) return;
    u.state = state;
    u.since = this.time;
  }

  /** How fast the ground here lets anyone on foot go: half pace through water, woods or rock. */
  private going(p: Vec): number {
    return this.terrain.water(p) || this.terrain.rough?.(p) ? 0.5 : 1;
  }

  private keepIn(p: Vec): void {
    p.x = Math.min(this.terrain.width - 4, Math.max(4, p.x));
    p.y = Math.min(this.terrain.height - 2, Math.max(24, p.y));
  }

  private between(lo: number, hi: number): number {
    return (lo + this.random() * (hi - lo)) * 1000;
  }
}

/** How long a unit's attack and death take to play, from its frames. */
export const attackMs = (type: string): number => (WC2_UNITS[type]?.attack.length ?? 4) * ATTACK_MS;
export const deathMs = (type: string): number => (WC2_UNITS[type]?.death.length ?? 3) * DEATH_MS;

/** The solid part of a building, where it stands. */
function footprint(b: Building, f: Faction, share = SOLID): Footprint {
  const at = b.pos ?? f.home;
  const size = WC2_BUILDINGS[b.kind];
  return { x: at.x, y: at.y, hw: size.width * share, hh: size.height * share };
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The open list for A*: a binary heap of squares by estimated cost. */
class Heap {
  private items: number[] = [];
  private keys: number[] = [];
  get size(): number {
    return this.items.length;
  }
  push(item: number, key: number): void {
    this.items.push(item);
    this.keys.push(key);
    let i = this.items.length - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.keys[up]! <= this.keys[i]!) break;
      this.swap(i, up);
      i = up;
    }
  }
  pop(): number {
    const top = this.items[0]!;
    const lastItem = this.items.pop()!;
    const lastKey = this.keys.pop()!;
    if (this.items.length > 0) {
      this.items[0] = lastItem;
      this.keys[0] = lastKey;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < this.items.length && this.keys[l]! < this.keys[m]!) m = l;
        if (r < this.items.length && this.keys[r]! < this.keys[m]!) m = r;
        if (m === i) break;
        this.swap(i, m);
        i = m;
      }
    }
    return top;
  }
  private swap(a: number, b: number): void {
    [this.items[a], this.items[b]] = [this.items[b]!, this.items[a]!];
    [this.keys[a], this.keys[b]] = [this.keys[b]!, this.keys[a]!];
  }
}


/**
 * How far out a building's walls are, as a share of its picture: the picture has room
 * round the building for its shadow and its scaffolding.
 */
const WALLS = 0.4;

/** Where the line from a building's middle towards `toward` meets its walls. */
function edge(at: Vec, size: { width: number; height: number }, toward: Vec): Vec {
  const dx = toward.x - at.x;
  const dy = toward.y - at.y;
  if (dx === 0 && dy === 0) return { x: at.x, y: at.y + size.height * WALLS };
  const hw = size.width * WALLS;
  const hh = size.height * WALLS;
  const t = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
  return { x: at.x + dx * t, y: at.y + dy * t };
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

const centre = (ps: readonly Vec[]): Vec => ({
  x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
  y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
});

/** Points round a circle, starting below (where a base's front is) and working round. */
const ring = (c: Vec, r: number, n: number): Vec[] =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + (i % 2 === 0 ? 1 : -1) * Math.ceil(i / 2) * ((Math.PI * 2) / n);
    return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
  });

/**
 * `count` spots on open grass, spread as far apart as possible, trying each clearance
 * in turn until enough fit. Greedy: the first spot is the one with the most room round
 * it from the left; each after is the open spot furthest from all those already taken.
 */
export function plan(terrain: Terrain, count: number, clearances: readonly number[], standing: readonly Vec[] = []): Vec[] {
  const stepX = Math.max(16, terrain.width / 40);
  const stepY = Math.max(16, terrain.height / 30);
  for (const r of clearances) {
    const open: Vec[] = [];
    for (let y = stepY; y < terrain.height - 8; y += stepY) {
      for (let x = stepX; x < terrain.width - 8; x += stepX) {
        const p = { x, y };
        if (terrain.open(p, r)) open.push(p);
      }
    }
    if (open.length < count) continue;
    // Furthest from whatever already stands, if anything does; else the first open spot.
    const far = (p: Vec) => (standing.length ? Math.min(...standing.map((t) => dist(t, p))) : 0);
    const taken: Vec[] = [...standing, standing.length ? open.reduce((a, b) => (far(b) > far(a) ? b : a)) : open[0]!];
    while (taken.length < standing.length + count) {
      let best = open[0]!;
      let bestD = -1;
      for (const p of open) {
        const d = Math.min(...taken.map((t) => dist(t, p)));
        if (d > bestD) {
          best = p;
          bestD = d;
        }
      }
      taken.push(best);
    }
    return taken.slice(standing.length);
  }
  return [];
}
