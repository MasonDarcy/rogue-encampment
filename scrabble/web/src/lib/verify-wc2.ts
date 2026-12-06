/**
 * Checks the friends' table's Warcraft II pieces: that every class on the roster has a
 * portrait and a hero, that the files the page asks for exist and are the shape the
 * table says, and that every animation points at a frame that is really there.
 *
 *   npx tsx packages/web/src/lib/verify-wc2.ts
 *
 * The table (wc2-units.ts) and the pictures (public/wc2) are both written by
 * tools/wc2-extract.py, so they should always agree; this is what notices when one was
 * regenerated and the other was not, or a frame list was edited by hand.
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { FRIEND_CHARACTERS, RETIRED_CHARACTERS } from '@baseball/shared';

import { bloomOf, wc2ClassOf } from './characters.js';
import { ARMY } from './wc2-sim.js';
import { MARKER, WC2_BUILDINGS, WC2_CLASSES, WC2_FX, WC2_PEONS, WC2_PEON_FRAMES, WC2_UNITS, type Side } from './wc2-units.js';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'wc2');

let failed = 0;
const check = (ok: boolean, label: string): void => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
};

/** A PNG's width and height, from its header. */
function pngSize(path: string): [number, number] {
  const b = readFileSync(path);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

// Every class on the roster: a portrait, a side, a hero that is a real unit, a colour.
for (const piece of FRIEND_CHARACTERS) {
  const cls = WC2_CLASSES[piece.id];
  check(cls != null, `${piece.label} is a class`);
  if (!cls) continue;
  const portrait = join(PUBLIC, 'classes', `${piece.id}.png`);
  check(existsSync(portrait), `${piece.id}: its portrait is there`);
  if (existsSync(portrait)) {
    const [w, h] = pngSize(portrait);
    check(w === 46 && h === 38, `${piece.id}: the portrait is the game's 46x38 (${w}x${h})`);
  }
  check(WC2_UNITS[cls.hero]?.side === cls.side, `${piece.id}: its hero is one of its own side's units (${cls.hero})`);
  check(cls.name.trim().length > 0, `${piece.id}: its hero has a name (${cls.name})`);
  check(cls.ramp.length === 4 && cls.ramp.every((c) => /^#[0-9a-f]{6}$/.test(c)), `${piece.id}: four shades of team colour`);
  check(!cls.ramp.some((c) => MARKER.includes(c)), `${piece.id}: none of them the marker`);
}

// Every unit: frames in the sheet, and every animation pointing at real ones.
for (const [id, unit] of Object.entries(WC2_UNITS)) {
  const strip = join(PUBLIC, 'units', `${id}.png`);
  check(existsSync(strip), `${id}: its frames are there`);
  if (existsSync(strip)) {
    const [w, h] = pngSize(strip);
    check(w === unit.width * unit.frames && h === unit.height * 5,
      `${id}: the sheet is ${unit.frames} steps by 5 facings of ${unit.width}x${unit.height} (${w}x${h})`);
  }
  for (const [name, frames] of Object.entries({ walk: unit.walk, attack: unit.attack, death: unit.death })) {
    check(frames.length > 0 && frames.every((f) => Number.isInteger(f) && f >= 0 && f < unit.frames),
      `${id}: every ${name} frame is in the strip`);
  }
}

// Each side: its workers, every building it can put up, and an army to train in them.
for (const side of ['orc', 'human'] as Side[]) {
  for (const [kind, size] of Object.entries(WC2_BUILDINGS)) {
    const file = join(PUBLIC, 'bases', `${side}-${kind}.png`);
    check(existsSync(file), `${side}: its ${kind} is there`);
    if (!existsSync(file)) continue;
    const [w, h] = pngSize(file);
    check(w === size.width * 2 && h === size.height, `${side}: its ${kind} is built and building, ${size.width}x${size.height} each (${w}x${h})`);
  }
  const peon = join(PUBLIC, 'peons', `${side}.png`);
  check(existsSync(peon), `${side}: its peons are there`);
  if (existsSync(peon)) {
    const [w, h] = pngSize(peon);
    const size = WC2_PEONS[side];
    check(w === size.width * WC2_PEON_FRAMES && h === size.height * 20,
      `${side}: the peon sheet is 5 steps by 5 facings, four times over: walking, gold, lumber, chopping`);
  }
  check(ARMY[side].every((o) => WC2_UNITS[o.type]?.side === side && o.needs in WC2_BUILDINGS), `${side}: trains only its own units, in buildings it has`);
}

// The mine, and everything thrown, cast or set alight.
check(existsSync(join(PUBLIC, 'mine.png')), 'the gold mine is there');
for (const [name, fx] of Object.entries(WC2_FX)) {
  const file = join(PUBLIC, 'fx', `${name}.png`);
  check(existsSync(file), `fx/${name}.png is there`);
  if (!existsSync(file)) continue;
  const [w, h] = pngSize(file);
  check(w === fx.width * fx.frames && h === fx.height * (fx.facings ? 5 : 1), `fx/${name}.png is the size its table says`);
}

// Their colour is their line on the score graph, so no two can match.
const colours = FRIEND_CHARACTERS.map((c) => bloomOf(c.id));
check(new Set(colours).size === colours.length, `every friend has their own colour (${colours.join(' ')})`);
check(new Set(FRIEND_CHARACTERS.map((c) => WC2_CLASSES[c.id]?.ramp[0])).size === FRIEND_CHARACTERS.length, 'and their own team colour on the field');
check(new Set(FRIEND_CHARACTERS.map((c) => WC2_CLASSES[c.id]?.name)).size === FRIEND_CHARACTERS.length, 'and their own hero, no two named alike');

// A game from before the classes still finds a face and a colour for everyone in it.
check(
  RETIRED_CHARACTERS.every((c) => wc2ClassOf(c.id) !== null && existsSync(join(PUBLIC, 'classes', `${wc2ClassOf(c.id)}.png`))),
  "every retired piece still has a portrait, its nearest class's",
);

console.log(failed === 0 ? '\nall warcraft piece checks passed' : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
