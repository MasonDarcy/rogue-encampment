/**
 * The friends' table's war, drawn: the simulation in lib/wc2-sim.ts, on a canvas behind
 * the board.
 *
 * This file is the glue. It measures the lawn into a Terrain (where the board and the
 * panels cover the grass, where the stream runs), hands the game's players and scores to
 * the world, tells it when a word is played, steps it every animation frame and draws
 * what is in it with the game's own sprites. The war itself — gold, food, armies, battles
 * — is all in the simulation, which knows nothing about the page.
 *
 * The sheets are cut once per side in a marker colour where the team colour goes
 * (tools/wc2-extract.py), and painted here into each player's own the first time that
 * player's units or buildings are drawn, then kept: an army is any mix of its side's
 * units, so a sheet per unit per colour would be a hundred files.
 *
 * One canvas rather than an element per unit: a battle is forty-odd sprites changing
 * frame and position every frame, which a canvas draws in one pass, in depth order, with
 * nothing for the layout engine to do. Drawn at one sprite pixel per CSS pixel with
 * smoothing off, so the art stays as hard-edged as the game drew it.
 *
 * With motion reduced the world is set up and drawn once, standing still.
 */

import { useEffect, useRef } from 'react';

import type { ScrabbleMove, ScrabbleSeat } from '@baseball/shared';

import { WATER_HALF, streamAtX } from '../lib/stream.js';
import { TILE, buildable, hash, makeMap, rough, wet, wooded, type WarMap } from '../lib/wc2-map.js';
import { ATLAS_COLUMNS } from '../lib/wc2-tiles.js';
import { zoneFor } from '../lib/azeroth.js';
import {
  ATTACK_MS,
  BUILDING_HP,
  BUILD_MS,
  CORPSE_MS,
  DEATH_MS,
  STATS,
  WALK_MS,
  World,
  classOf,
  deathMs,
  sheetRow,
  statsOf,
  type Terrain,
  type Unit,
  type Vec,
} from '../lib/wc2-sim.js';
import { MARKER, WC2_BUILDINGS, WC2_FX, WC2_MINE, WC2_PEONS, WC2_PEON_FRAMES, WC2_PEON_ROWS, WC2_UNITS } from '../lib/wc2-units.js';
import { COVERS } from './LawnPieces.js';

/** How often the panels covering the lawn are measured again: they grow as a game goes. */
const MEASURE_MS = 1000;

/** A frame of the woodcutter's swing: slower than a walk, as the game's was. */
const CHOP_FRAME_MS = 160;

/** Where the lawn's stream runs, in pixels: the same curve the family's lawn draws. */
function streamOf(width: number, height: number) {
  return {
    y: (x: number) => (streamAtX(Math.min(100, Math.max(0, (x / width) * 100))).y / 100) * height,
    half: (WATER_HALF / 100) * height,
  };
}

/**
 * The lawn as the simulation sees it, in CSS pixels: what the board and panels cover,
 * and, from the map, where the water, the woods and the rock are.
 */
function measure(lawn: HTMLElement, map: WarMap | null): Terrain {
  const area = lawn.getBoundingClientRect();
  const width = Math.max(1, area.width);
  const height = Math.max(1, area.height);
  const margin = 6;
  const covers = [...lawn.querySelectorAll<HTMLElement>(COVERS)]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0)
    .map((r) => ({
      x1: r.left - area.left - margin,
      y1: r.top - area.top - margin,
      x2: r.right - area.left + margin,
      y2: r.bottom - area.top + margin,
    }));
  const stream = streamOf(width, height);
  return {
    width,
    height,
    covers,
    water: (p: Vec) => (map ? wet(map, p.x, p.y) : Math.abs(p.y - stream.y(p.x)) < stream.half),
    rough: (p: Vec) => (map ? rough(map, p.x, p.y) : false),
    wood: (p: Vec) => (map ? wooded(map, p.x, p.y) : false),
    open: (p: Vec, r = 0) =>
      p.x - r >= 0 &&
      p.x + r <= width &&
      p.y - r >= 28 &&
      p.y + r <= height &&
      (map ? buildable(map, p.x, p.y, Math.max(8, r * 0.7)) : Math.abs(p.y - stream.y(p.x)) > stream.half + 6 + r * 0.5) &&
      !covers.some((c) => p.x + r > c.x1 && p.x - r < c.x2 && p.y + r > c.y1 && p.y - r < c.y2),
  };
}

/**
 * How tall the map is made, whatever the lawn's height: the lawn grows as the panels
 * over it fill up, and a map made to its height would be a new map every time it did.
 * Made this tall once, the lawn growing only shows more of the same country.
 */
const MAP_HEIGHT = 2400;

/** The map for this game, on a lawn this wide: the country of the zone it is fought in. */
function mapFor(lawn: HTMLElement, seed: string): WarMap {
  const area = lawn.getBoundingClientRect();
  const width = Math.max(1, area.width);
  const height = Math.max(MAP_HEIGHT, area.height);
  const stream = streamOf(width, height);
  return makeMap({ width, height, seed: hash(seed), stream: stream.y, streamHalf: stream.half, biome: zoneFor(seed).biome });
}

/**
 * Paint the map, once, onto its own canvas under the war. Whether it could: the tiles
 * may not have loaded yet, and then it is tried again.
 */
function paintMap(canvas: HTMLCanvasElement, map: WarMap, width: number, height: number): boolean {
  const atlas = image(`tiles/${map.biome}.png`);
  const ctx = canvas.getContext('2d');
  if (!atlas || !ctx) return false;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < map.rows; y += 1) {
    for (let x = 0; x < map.cols; x += 1) {
      const t = map.tiles[y * map.cols + x]!;
      if (t < 0) continue;
      ctx.drawImage(atlas, (t % ATLAS_COLUMNS) * TILE, Math.floor(t / ATLAS_COLUMNS) * TILE, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
    }
  }
  return true;
}

/** Every picture the war needs, loaded once and shared. */
const images = new Map<string, HTMLImageElement>();
function image(path: string): HTMLImageElement | null {
  let img = images.get(path);
  if (!img) {
    img = new Image();
    img.src = `/wc2/${path}`;
    images.set(path, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/** The marker colours as numbers, to find in a sheet's pixels. */
const MARKER_RGB = MARKER.map(rgbOf);
function rgbOf(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * A sheet in a player's colour: its marker pixels repainted in their ramp, made the first
 * time it is wanted and kept. Null until the picture has loaded.
 */
const paintedSheets = new Map<string, HTMLCanvasElement>();
function painted(path: string, ramp: readonly string[] | undefined): HTMLCanvasElement | HTMLImageElement | null {
  const img = image(path);
  if (!img || !ramp) return img;
  const key = `${path} ${ramp.join()}`;
  let sheet = paintedSheets.get(key);
  if (!sheet) {
    sheet = document.createElement('canvas');
    sheet.width = img.naturalWidth;
    sheet.height = img.naturalHeight;
    const c = sheet.getContext('2d', { willReadFrequently: true });
    if (!c) return img;
    c.drawImage(img, 0, 0);
    const data = c.getImageData(0, 0, sheet.width, sheet.height);
    const px = data.data;
    const to = ramp.map(rgbOf);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] === 0 || px[i + 1] !== 0) continue;
      const shade = MARKER_RGB.findIndex(([r, , b]) => r === px[i] && b === px[i + 2]);
      if (shade < 0) continue;
      const [r, g, b] = to[shade]!;
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
    }
    c.putImageData(data, 0, 0);
    paintedSheets.set(key, sheet);
  }
  return sheet;
}

/** How much bigger a hero is drawn than the rest of its kind, so it stands out in a crowd. */
const HERO_SCALE = 1.25;

/**
 * A frame from a sheet: `col` along, `row` down, each `w` by `h`, standing on `foot`;
 * drawn `scale` times its size, still standing there.
 */
function sprite(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource | null,
  col: number,
  row: number,
  w: number,
  h: number,
  foot: Vec,
  mirror = false,
  lift = 0,
  scale = 1,
): void {
  if (!img) return;
  const dw = Math.round(w * scale);
  const dh = Math.round(h * scale);
  const x = Math.round(foot.x - dw / 2);
  const y = Math.round(foot.y - (h - 6) * scale - lift);
  if (!mirror) {
    ctx.drawImage(img, col * w, row * h, w, h, x, y, dw, dh);
    return;
  }
  ctx.save();
  ctx.translate(Math.round(foot.x) * 2, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(img, col * w, row * h, w, h, x, y, dw, dh);
  ctx.restore();
}

/** Which column of its sheet a unit shows just now. */
function column(u: Unit, time: number): number {
  const meta = WC2_UNITS[u.type]!;
  const at = (frames: readonly number[], ms: number) => frames[Math.min(frames.length - 1, Math.floor((time - u.since) / ms))]!;
  const loop = (frames: readonly number[]) => frames[Math.floor(time / WALK_MS) % frames.length]!;
  if (u.state === 'dying') return at(meta.death, DEATH_MS);
  if (u.state === 'attack') return at(meta.attack, ATTACK_MS);
  // A dragon keeps its wings going, standing or not.
  if (u.state === 'walk' || STATS[u.type]?.flies) return loop(meta.walk);
  return meta.walk[0]!;
}

/**
 * Fire on a damaged building: one blaze below four-fifths of its strength, two below
 * half, three below a quarter. Always in the same places on the same building, and there
 * until the building falls — a fire that came and went at random looked like flickering
 * rather than burning.
 */
const BLAZES = [
  { x: -0.18, y: -0.05 },
  { x: 0.2, y: 0.08 },
  { x: 0.02, y: -0.24 },
] as const;
function burning(ctx: CanvasRenderingContext2D, health: number, at: Vec, size: { width: number; height: number }, time: number): void {
  const blazes = health < 0.25 ? 3 : health < 0.5 ? 2 : health < 0.8 ? 1 : 0;
  const fx = WC2_FX.burn;
  for (let i = 0; i < blazes; i += 1) {
    const spot = BLAZES[i]!;
    // Each blaze a few frames out of step with the next, so they do not flicker in unison.
    const frame = (Math.floor(time / 100) + i * 2) % fx.frames;
    sprite(ctx, image('fx/burn.png'), frame, 0, fx.width, fx.height, {
      x: at.x + spot.x * size.width,
      y: at.y + spot.y * size.height + fx.height * 0.5,
    });
  }
}

function draw(ctx: CanvasRenderingContext2D, world: World, terrain: Terrain): void {
  const time = world.time;
  ctx.clearRect(0, 0, terrain.width, terrain.height);

  // Everything standing on the ground — halls, buildings, mines, units, peons — in one
  // order by depth: further up the lawn is further away, so a unit behind a building is
  // drawn behind it, and one in front, in front. A building's depth is its front wall,
  // not its middle. Bodies go under everything.
  const ground: { y: number; dead?: boolean; paint: () => void }[] = [];
  const front = (y: number, height: number) => y + height * 0.22;
  const rampOf = (faction: string) => classOf(faction)?.ramp;
  for (const f of world.factions.values()) {
    const mine = f.mine;
    ground.push({
      y: front(mine.y, WC2_MINE.height),
      paint: () =>
        sprite(ctx, image('mine.png'), world.mineBusy(f.id) ? 1 : 0, 0, WC2_MINE.width, WC2_MINE.height, {
          x: mine.x,
          y: mine.y + WC2_MINE.height / 2 - 6,
        }),
    });
    for (const b of [f.hall, ...f.buildings]) {
      const at = b.pos;
      if (!at || b.destroyed) continue;
      const size = WC2_BUILDINGS[b.kind];
      // Scaffolding while it goes up, then the building.
      const frame = time - b.builtAt < BUILD_MS ? 1 : 0;
      ground.push({
        y: front(at.y, size.height),
        paint: () => {
          sprite(ctx, painted(`bases/${f.side}-${b.kind}.png`, rampOf(f.id)), frame, 0, size.width, size.height, {
            x: at.x,
            y: at.y + size.height / 2 - 6,
          });
          burning(ctx, b.hp / BUILDING_HP[b.kind], at, size, time);
        },
      });
    }
  }

  // Then the living and the dead.
  const things = ground;
  for (const u of world.units) {
    const meta = WC2_UNITS[u.type]!;
    const flies = STATS[u.type]?.flies ?? false;
    const { row, mirror } = sheetRow(u.facing);
    const dead = u.state === 'dying';
    things.push({
      y: u.pos.y + (flies ? 40 : 0),
      dead,
      paint: () => {
        if (dead) {
          const gone = time - u.since - deathMs(u.type) - (CORPSE_MS - 1000);
          ctx.globalAlpha = gone > 0 ? Math.max(0, 1 - gone / 1000) : 1;
        }
        if (flies && !dead) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(u.pos.x, u.pos.y + 2, 18, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // A hero is drawn a size up, and stands in a ring of gold, the way the game marked
        // whatever you had picked. The ring goes round its feet, which are about a third
        // of the way up its frame: the game drew its units in the middle of their cells.
        const scale = u.hero ? HERO_SCALE : 1;
        if (u.hero && !dead) {
          ctx.strokeStyle = 'rgba(244, 204, 72, 0.9)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const feet = u.pos.y + 6 - meta.height * 0.3 * scale - (flies ? 26 : 0);
          ctx.ellipse(Math.round(u.pos.x), Math.round(feet), meta.width * 0.3 * scale, meta.width * 0.12 * scale, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        sprite(ctx, painted(`units/${u.type}.png`, rampOf(u.faction)), column(u, time), row, meta.width, meta.height, u.pos, mirror, flies && !dead ? 26 : 0, scale);
        ctx.globalAlpha = 1;
        // The game showed health on the units you had selected; here, on the wounded.
        const max = statsOf(u).hp;
        if (!dead && u.hp < max) {
          const w = 18;
          const top = u.pos.y - meta.height * 0.62 * scale - (flies ? 26 : 0);
          const share = Math.max(0, u.hp / max);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.fillRect(Math.round(u.pos.x - w / 2) - 1, Math.round(top) - 1, w + 2, 4);
          ctx.fillStyle = share > 0.5 ? '#3cd23c' : share > 0.25 ? '#e8d23c' : '#e03c2c';
          ctx.fillRect(Math.round(u.pos.x - w / 2), Math.round(top), Math.round(w * share), 2);
        }
        // A hero is named, over its head, in the parchment yellow the game wrote names in.
        const name = u.hero && !dead ? classOf(u.faction)?.name : undefined;
        if (name) {
          const top = u.pos.y - meta.height * 0.62 * scale - (flies ? 26 : 0) - 5;
          ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.strokeText(name, Math.round(u.pos.x), Math.round(top));
          ctx.fillStyle = '#f4e2a4';
          ctx.fillText(name, Math.round(u.pos.x), Math.round(top));
        }
      },
    });
  }
  for (const p of world.peons) {
    if (p.inside) continue;
    const side = world.factions.get(p.faction)?.side;
    if (!side) continue;
    const { row, mirror } = sheetRow(p.facing);
    const size = WC2_PEONS[side];
    // Walking empty-handed, with gold, with lumber; or at a tree, swinging the axe.
    const run = p.chopping
      ? WC2_PEON_ROWS.chop
      : p.carrying === 'gold'
        ? WC2_PEON_ROWS.gold
        : p.carrying === 'lumber'
          ? WC2_PEON_ROWS.lumber
          : WC2_PEON_ROWS.walk;
    things.push({
      y: p.pos.y,
      dead: false,
      paint: () =>
        sprite(
          ctx,
          painted(`peons/${side}.png`, rampOf(p.faction)),
          Math.floor(time / (p.chopping ? CHOP_FRAME_MS : WALK_MS)) % WC2_PEON_FRAMES,
          run + row,
          size.width,
          size.height,
          p.pos,
          mirror,
        ),
    });
  }
  things.sort((a, b) => Number(!!b.dead) - Number(!!a.dead) || a.y - b.y).forEach((t) => t.paint());

  // Missiles in flight, then fire and explosions over everything.
  for (const m of world.missiles) {
    const fx = WC2_FX[m.kind];
    // An axe or a hammer turns over as it flies; an arrow, a coil or a bolt points the way it goes.
    if (!fx.facings) {
      sprite(ctx, image(`fx/${m.kind}.png`), Math.floor((time - m.born) / 70) % fx.frames, 0, fx.width, fx.height, { x: m.pos.x, y: m.pos.y + fx.height / 2 });
    } else {
      const { row, mirror } = sheetRow(m.facing);
      sprite(ctx, image(`fx/${m.kind}.png`), 0, row, fx.width, fx.height, { x: m.pos.x, y: m.pos.y + fx.height / 2 }, mirror);
    }
  }
  for (const e of world.effects) {
    const fx = WC2_FX[e.kind];
    const col =
      e.kind === 'boom'
        ? Math.min(fx.frames - 1, Math.floor(((time - e.born) / (e.until - e.born)) * fx.frames))
        : Math.floor((time - e.born) / 100) % fx.frames;
    sprite(ctx, image(`fx/${e.kind}.png`), col, 0, fx.width, fx.height, { x: e.pos.x, y: e.pos.y + (e.kind === 'boom' ? fx.height / 2 : 0) });
  }
}

/** The winner, once the game is over: the highest score. */
const winnerOf = (seats: readonly ScrabbleSeat[]): string | null =>
  seats.length === 0 ? null : seats.reduce((a, b) => (b.score > a.score ? b : a)).character;

export function WarcraftField({
  seats,
  history,
  over,
  seed,
  speed,
  turns,
}: {
  seats: readonly ScrabbleSeat[];
  history: readonly ScrabbleMove[];
  over: boolean;
  /** Something that is the same all game and different every game: the map grows from it. */
  seed: string;
  /** How fast the war runs: 1 is real time. The demo table lets a watcher change it. */
  speed?: number;
  /** Turns taken in the game so far: the war comes later in a game (wc2-sim armyCap). */
  turns: number;
}) {
  // Read by the running loop each frame, so a change of speed does not restart the war.
  const pace = useRef(speed ?? 1);
  pace.current = speed ?? 1;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const ground = useRef<HTMLCanvasElement | null>(null);
  const world = useRef<World | null>(null);
  const terrain = useRef<Terrain | null>(null);
  /** How much of the move log the world has already been told about. */
  const heard = useRef<number | null>(null);

  // The world, and the loop that runs it and draws it.
  useEffect(() => {
    const el = canvas.current;
    const under = ground.current;
    const lawn = el?.parentElement;
    const ctx = el?.getContext('2d');
    if (!el || !under || !lawn || !ctx) return undefined;

    // The map comes first: where the bases can go depends on it.
    let map = mapFor(lawn, seed);
    let painted = paintMap(under, map, lawn.clientWidth, lawn.clientHeight);
    terrain.current = measure(lawn, map);
    const w = new World(terrain.current);
    world.current = w;

    const fit = (): void => {
      // A lawn of a different width gets a map made for it: the same game, so the same
      // kind of country, laid out to fit. One that has only grown taller keeps its map,
      // repainted to show more of it.
      const size = lawn.getBoundingClientRect();
      if (Math.round(size.width) !== Math.round(terrain.current?.width ?? 0) || size.height > map.rows * TILE) {
        map = mapFor(lawn, seed);
        painted = false;
      } else if (Math.round(size.height) !== Math.round(terrain.current?.height ?? 0)) {
        painted = false;
      }
      if (!painted) painted = paintMap(under, map, size.width, size.height);
      const t = measure(lawn, map);
      terrain.current = t;
      w.setTerrain(t);
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(t.width * dpr);
      el.height = Math.round(t.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    fit();
    const resized = new ResizeObserver(fit);
    resized.observe(lawn);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Set the scene and hold it: a few minutes of training, nobody moving after.
      const still = window.setInterval(() => {
        if (!painted) painted = paintMap(under, map, terrain.current!.width, terrain.current!.height);
        draw(ctx, w, terrain.current!);
      }, 1000);
      return () => {
        window.clearInterval(still);
        resized.disconnect();
        world.current = null;
      };
    }

    let frame = 0;
    let last = performance.now();
    let measured = last;
    const run = (now: number): void => {
      frame = requestAnimationFrame(run);
      const t = terrain.current!;
      if (t.width < 2) return;
      if (now - measured > MEASURE_MS) {
        measured = now;
        if (!painted) painted = paintMap(under, map, t.width, t.height);
        const fresh = measure(lawn, map);
        terrain.current = fresh;
        w.setTerrain(fresh);
      }
      w.step(Math.min(250, now - last) * pace.current);
      last = now;
      draw(ctx, w, terrain.current!);
    };
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      world.current = null;
    };
  }, [seed]);

  // The game, told to the world: players and scores, the winner, and every word played.
  useEffect(() => {
    const w = world.current;
    if (!w) return;
    w.sync(
      seats.map((s) => ({ id: s.character, score: s.score })),
      over ? winnerOf(seats) : null,
      turns,
    );
    // Only turns taken while the page is open count: on first sight the log is history,
    // already paid for in the score.
    if (heard.current === null) {
      heard.current = history.length;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) w.step(60_000);
      return;
    }
    if (history.length < heard.current) heard.current = history.length;
    // Every turn taken, whatever it was, is when the war decides what to do next. A power
    // is not a turn; an attack is cast across the field instead.
    for (const move of history.slice(heard.current)) {
      if (move.kind !== 'ability') w.turn(move.character);
      else if (move.attack?.on && !move.attack.fizzled) w.cast(move.character, move.attack.on, move.attack.power);
    }
    heard.current = history.length;
  }, [seats, history, over, turns]);

  return (
    <>
      <canvas ref={ground} className="wc2-field wc2-terrain" aria-hidden="true" />
      <canvas ref={canvas} className="wc2-field" aria-hidden="true" />
    </>
  );
}
