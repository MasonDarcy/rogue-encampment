// Builds the twink arena's database changes for the vMaNGOS realm on Mason's PC:
//   - every new character starts in the Gurubashi Arena pit (level 19 and the rest are in mangosd.conf)
//   - with every class spell its trainers teach up to level 19, plus the quest-taught ones
//   - wearing a kit picked from the game's own items: for each class and slot, the best item a
//     level 19 can wear (uncommon or rare, obtainable in 1.12), scored with per-class stat weights,
//     so every class gets the same kind of gear budget
//
// Writes arena.sql (re-runnable) and kits.md (what each class gets) next to this file.
// Run: node build-arena.mjs   then   mysql ... mangos < arena.sql   (and restart mangosd)

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MYSQL = process.env.WOW_MYSQL || 'C:/Program Files/MariaDB 11.8/bin/mysql.exe';
const q = (sql) => execFileSync(MYSQL, ['-h', '127.0.0.1', '-P', process.env.WOW_DB_PORT || '3310', '-u', 'mangos', '-B', '-N', '-e', sql, 'mangos'],
  { env: { ...process.env, MYSQL_PWD: process.env.WOW_DB_PASS || 'mangos' }, maxBuffer: 1 << 28, encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).map((l) => l.split('\t'));

const LEVEL = 19;
const BUILD = 5875;
// The pit floor (the Arena Treasure Chest spot) and spawn points in a ring around it.
const PIT = { map: 0, zone: 33, x: -13202.9, y: 276.76, z: 21.86 };

const CLASS = { 1: 'Warrior', 2: 'Paladin', 3: 'Hunter', 4: 'Rogue', 5: 'Priest', 7: 'Shaman', 8: 'Mage', 9: 'Warlock', 11: 'Druid' };
const RACE = { 1: 'Human', 2: 'Orc', 3: 'Dwarf', 4: 'Night Elf', 5: 'Undead', 6: 'Tauren', 7: 'Gnome', 8: 'Troll' };

// ---------- spells ----------
// Taught by class quests rather than trainers, at or below level 19.
const QUEST_SPELLS = { 1: [71, 355, 7386], 2: [7328], 9: [697], 11: [5487, 6795, 1066] };
// Priest racial spells: given by race only (rank 1 is a quest at 10, rank 2 a trainer at 18).
const PRIEST_RACIAL = { 1: [13908, 19236], 3: [13908, 19236], 4: [10797, 19296], 5: [2652], 8: [9035] };
const RACIAL_NAMES = new Set(['Desperate Prayer', 'Starshards', 'Touch of Weakness', 'Hex of Weakness', 'Shadowguard', 'Feedback', 'Fear Ward', "Elune's Grace", 'Devouring Plague']);

const trainerSpells = {}; // class -> Set(spell)
for (const [cls, spell, name] of q(`
  select distinct c.trainer_class, l.entry, l.name
  from (select distinct trainer_class, trainer_id from creature_template where trainer_type = 0 and trainer_class > 0 and trainer_id > 0) c
  join npc_trainer_template t on t.entry = c.trainer_id and t.reqlevel <= ${LEVEL} and t.build_min <= ${BUILD} and t.build_max >= ${BUILD}
  join spell_template s on s.entry = t.spell and s.effect1 = 36 and s.build = (select max(build) from spell_template x where x.entry = s.entry and x.build <= ${BUILD})
  join spell_template l on l.entry = s.effectTriggerSpell1 and l.build = (select max(build) from spell_template y where y.entry = l.entry and y.build <= ${BUILD})`)) {
  if (RACIAL_NAMES.has(name)) continue;
  (trainerSpells[cls] ??= new Set()).add(+spell);
}
for (const [cls, list] of Object.entries(QUEST_SPELLS)) for (const s of list) trainerSpells[cls].add(s);

// ---------- items ----------
const obtainable = new Set(q(`
  select item from creature_loot_template union select item from reference_loot_template union select item from gameobject_loot_template
  union select item from item_loot_template union select item from npc_vendor union select item from npc_vendor_template
  union select RewChoiceItemId1 from quest_template union select RewChoiceItemId2 from quest_template union select RewChoiceItemId3 from quest_template
  union select RewChoiceItemId4 from quest_template union select RewChoiceItemId5 from quest_template union select RewChoiceItemId6 from quest_template
  union select RewItemId1 from quest_template union select RewItemId2 from quest_template union select RewItemId3 from quest_template union select RewItemId4 from quest_template`).map(([i]) => +i));

// What equip and chance-on-hit spells do: aura type and amount (latest build).
const spellAura = new Map(q(`
  select s.entry, s.effectApplyAuraName1, s.effectBasePoints1 + 1 from spell_template s
  where s.build = (select max(build) from spell_template x where x.entry = s.entry and x.build <= ${BUILD})`).map(([e, a, v]) => [+e, { aura: +a, v: +v }]));

const statCols = Array.from({ length: 10 }, (_, i) => `stat_type${i + 1}, stat_value${i + 1}`).join(', ');
const items = q(`
  select i.entry, i.name, i.quality, i.class, i.subclass, i.inventory_type, i.allowable_class, i.required_level, i.armor, i.delay, i.dmg_min1, i.dmg_max1,
         i.spellid_1, i.spelltrigger_1, i.spellid_2, i.spelltrigger_2, i.spellid_3, i.spelltrigger_3, i.max_count, ${statCols}
  from item_template i
  where i.patch = (select max(patch) from item_template x where x.entry = i.entry and x.patch <= 10)
    and i.quality in (2, 3) and i.required_level between 10 and ${LEVEL} and i.random_property = 0
    and i.required_skill = 0 and i.required_reputation_faction = 0 and i.required_honor_rank = 0 and i.class in (2, 4)
    and i.name not like '%Deprecated%' and i.name not like 'Monster -%' and i.name not like '%[PH]%' and i.name not like '%Test%'`)
  .map((r) => {
    const [entry, name, quality, cls, sub, inv, allow, req, armor, delay, dmin, dmax, s1, t1, s2, t2, s3, t3, maxCount, ...st] = r;
    const stats = {};
    for (let i = 0; i < 20; i += 2) if (+st[i + 1]) stats[+st[i]] = (stats[+st[i]] ?? 0) + +st[i + 1];
    const effects = [[s1, t1], [s2, t2], [s3, t3]].filter(([sp, t]) => +sp && (t === '1' || t === '2')).map(([sp, t]) => ({ ...(spellAura.get(+sp) ?? { aura: 0, v: 0 }), proc: t === '2' }));
    return { entry: +entry, name, quality: +quality, cls: +cls, sub: +sub, inv: +inv, allow: +allow, req: +req, armor: +armor,
      dps: +delay ? ((+dmin + +dmax) / 2) / (+delay / 1000) : 0, stats, effects, unique: +maxCount === 1 };
  })
  .filter((i) => obtainable.has(i.entry));

// Stat ids: 1 health, 3 agility, 4 strength, 5 intellect, 6 spirit, 7 stamina.
const W = {
  1: { 4: 2.0, 3: 1.4, 7: 1.2, 1: 0.1 },
  2: { 4: 2.0, 7: 1.3, 3: 0.9, 5: 0.7, 1: 0.1 },
  3: { 3: 2.0, 7: 1.1, 5: 0.6, 6: 0.2, 4: 0.2, 1: 0.1 },
  4: { 3: 2.0, 4: 1.0, 7: 1.2, 1: 0.1 },
  5: { 5: 1.4, 7: 1.5, 6: 1.0, 1: 0.1 },
  7: { 5: 1.0, 4: 1.2, 7: 1.4, 3: 0.7, 6: 0.4, 1: 0.1 },
  8: { 5: 1.5, 7: 1.5, 6: 0.6, 1: 0.1 },
  9: { 5: 1.2, 7: 1.7, 6: 0.8, 1: 0.1 },
  11: { 3: 1.2, 4: 1.2, 5: 1.0, 7: 1.4, 6: 0.5, 1: 0.1 },
};
const MAX_ARMOR = { 1: 3, 2: 3, 3: 2, 4: 2, 5: 1, 7: 2, 8: 1, 9: 1, 11: 2 }; // 1 cloth, 2 leather, 3 mail
// Weapons each class gets, as options; each part: [slot, inventory types, weapon subclasses, weight per dps].
// Subclasses: 0 axe, 1 axe2h, 2 bow, 3 gun, 4 mace, 5 mace2h, 6 polearm, 7 sword, 8 sword2h, 10 staff, 15 dagger,
// 16 thrown, 18 crossbow, 19 wand; armor subclass 6 = shield, misc 0 = held in off hand.
const TWO_H = [17], ONE_H = [13, 21], OFF = [13, 22];
const WEAPONS = {
  1: { melee: [[['main', TWO_H, [1, 5, 8], 8]]], ranged: [16, 2, 3, 18], rangedW: 0.5 },
  2: { melee: [[['main', TWO_H, [1, 5, 8], 8]]] },
  3: { melee: [[['main', TWO_H, [1, 8, 6, 10], 3]]], ranged: [2, 3, 18], rangedW: 10 },
  4: { melee: [[['main', ONE_H, [15, 7, 4], 8], ['off', OFF, [15, 7, 4], 4]]], ranged: [16, 2, 3, 18], rangedW: 1 },
  5: { melee: [[['main', TWO_H, [10], 0]], [['main', ONE_H, [4, 15], 0], ['held', [23], null, 0]]], ranged: [19], rangedW: 4 },
  7: { melee: [[['main', TWO_H, [10], 3]], [['main', ONE_H, [4, 0, 15], 3], ['shield', [14], [6], 0]]] },
  8: { melee: [[['main', TWO_H, [10], 0]], [['main', ONE_H, [15, 7], 0], ['held', [23], null, 0]]], ranged: [19], rangedW: 4 },
  9: { melee: [[['main', TWO_H, [10], 0]], [['main', ONE_H, [15, 7], 0], ['held', [23], null, 0]]], ranged: [19], rangedW: 4 },
  11: { melee: [[['main', TWO_H, [10, 5], 2]], [['main', ONE_H, [4, 15], 2], ['held', [23], null, 0]]] },
};
const PROFICIENCY = { 0: 196, 1: 197, 4: 198, 5: 199, 6: 200, 7: 201, 8: 202, 10: 227, 15: 1180, 2: 264, 3: 266, 18: 5011, 16: 2567, 19: 5009 };
const ARMOR_SLOTS = { head: [1], neck: [2], shoulder: [3], chest: [5, 20], waist: [6], legs: [7], feet: [8], wrist: [9], hands: [10], back: [16] };

const ROLE = { 1: 'phys', 2: 'phys', 3: 'phys', 4: 'phys', 5: 'caster', 8: 'caster', 9: 'caster', 7: 'hybrid', 11: 'hybrid' };
// Worth of one equip effect to a class, in the same units as the stat weights.
function effectValue({ aura, v, proc }, cls) {
  const r = ROLE[cls];
  const by = (phys, caster, hybrid) => (r === 'phys' ? phys : r === 'caster' ? caster : hybrid);
  if (proc || aura === 42) return by(6, 0, 3);
  switch (aura) {
    case 13: return v * by(0, 1.0, 0.5);                                  // spell damage
    case 135: return v * (cls === 5 ? 0.5 : cls === 2 ? 0.3 : by(0, 0.1, 0.3)); // healing
    case 99: return v * by(0.5, 0, 0.3);                                  // attack power
    case 124: return v * (cls === 3 ? 0.5 : 0);                           // ranged attack power
    case 52: return v * by(14, 0, 7);                                     // crit
    case 57: case 71: return v * by(0, 10, 5);                            // spell crit
    case 54: return v * by(10, 0, 5);                                     // hit
    case 55: return v * by(0, 8, 4);                                      // spell hit
    case 85: case 24: return v * (cls === 2 ? 1 : by(0, 2, 1.5));          // mana per 5
    case 30: return v * by(2, 0, 1);                                      // weapon skill
    default: return 1;
  }
}

const allowed = (it, cls) => it.allow === -1 || (it.allow & (1 << (cls - 1))) !== 0;
const score = (it, cls, dpsW = 0) => {
  let s = 0;
  for (const [k, v] of Object.entries(it.stats)) s += (W[cls][k] ?? 0) * v;
  for (const e of it.effects) s += effectValue(e, cls);
  return s + it.armor * 0.02 + it.dps * dpsW;
};
const best = (cls, pred, dpsW = 0, exclude = new Set()) =>
  items.filter((it) => allowed(it, cls) && pred(it) && !exclude.has(it.entry)).sort((a, b) => score(b, cls, dpsW) - score(a, cls, dpsW) || a.entry - b.entry)[0] ?? null;

const kits = {};
for (const cls of Object.keys(CLASS).map(Number)) {
  const kit = [];
  for (const [slot, invs] of Object.entries(ARMOR_SLOTS)) {
    const it = best(cls, (i) => i.cls === 4 && invs.includes(i.inv) && (slot === 'neck' || slot === 'back' ? true : i.sub >= 1 && i.sub <= MAX_ARMOR[cls]));
    if (it) kit.push({ slot, ...it });
  }
  const r1 = best(cls, (i) => i.cls === 4 && i.inv === 11);
  if (r1) kit.push({ slot: 'ring', ...r1 });
  const r2 = best(cls, (i) => i.cls === 4 && i.inv === 11 && !(r1?.unique && i.entry === r1.entry), 0, new Set(r1 ? [r1.entry] : []));
  if (r2) kit.push({ slot: 'ring', ...r2 });

  // Melee: whichever weapon option scores higher in total.
  let bestOpt = null;
  for (const option of WEAPONS[cls].melee) {
    const parts = [], used = new Set();
    for (const [slot, invs, subs, dpsW] of option) {
      const isArmor = slot === 'shield' || slot === 'held';
      const it = best(cls, (i) => invs.includes(i.inv) && (isArmor ? i.cls === 4 : i.cls === 2) && (!subs || subs.includes(i.sub)), dpsW, used);
      if (!it) { parts.length = 0; break; }
      used.add(it.entry);
      parts.push({ slot, ...it, _s: score(it, cls, dpsW) });
    }
    const total = parts.reduce((a, p) => a + p._s, 0);
    if (parts.length && (!bestOpt || total > bestOpt.total)) bestOpt = { parts, total };
  }
  if (bestOpt) kit.push(...bestOpt.parts);
  if (WEAPONS[cls].ranged) {
    const it = best(cls, (i) => i.cls === 2 && WEAPONS[cls].ranged.includes(i.sub) && [15, 25, 26].includes(i.inv), WEAPONS[cls].rangedW);
    if (it) kit.push({ slot: 'ranged', ...it });
  }
  kits[cls] = kit;
}

// Extras: ammo and a quiver for hunters, totems, shards, potions, bags.
const one = (sql) => q(sql)[0];
const latest = `patch = (select max(patch) from item_template x where x.entry = item_template.entry and x.patch <= 10)`;
const bestAmmo = (sub) => one(`select entry, name from item_template where ${latest} and class = 6 and subclass = ${sub} and required_level <= ${LEVEL} and entry in (select item from npc_vendor) order by dmg_min1 + dmg_max1 desc, entry limit 1`);
const bestQuiver = (sub) => one(`select entry, name from item_template where ${latest} and class = 11 and subclass = ${sub} and required_level <= ${LEVEL} and entry in (select item from npc_vendor) order by container_slots desc, entry limit 1`);
const extras = { all: [[858, 5, 'Lesser Healing Potion'], [4238, 1, 'Linen Bag']] };
const hunterRanged = kits[3].find((k) => k.slot === 'ranged');
if (hunterRanged) {
  const gun = hunterRanged.sub === 3;
  const ammo = bestAmmo(gun ? 3 : 2), quiver = bestQuiver(gun ? 3 : 2);
  extras[3] = [[+quiver[0], 1, quiver[1]], [+ammo[0], 200, ammo[1]], [+ammo[0], 200, ammo[1]]];
}
extras[7] = [[5175, 1, 'Earth Totem'], [5176, 1, 'Fire Totem']];
extras[9] = [[6265, 5, 'Soul Shard']];
for (const c of [2, 5, 7, 8, 9, 11]) (extras[c] ??= []).push([3385, 5, 'Lesser Mana Potion']);

// ---------- action bars: the class's combat spells, ready to press ----------
// Highest rank of each spell (newest first), minus passives and out-of-combat utility.
const NOT_ON_BAR = /^(Track |Conjure |Create |Detect |Slow Fall|Eagle Eye|Eyes of the Beast|Unending Breath|Pick |Resurrection|Ancestral Spirit|Redemption|Mend Pet|Scare Beast|Hibernate|Dampen Magic|Amplify Magic|Cure |Remove Lesser Curse|Purify|Aquatic Form|Dispel Magic|Parry|Dual Wield|Block|Dodge)/;
// What goes on the main bar first (by spell name); everything else follows, newest first.
const MAIN_BAR = {
  1: ['Charge', 'Heroic Strike', 'Rend', 'Hamstring', 'Overpower', 'Thunder Clap', 'Bloodrage', 'Battle Shout', 'Shield Bash', 'Disarm'],
  2: ['Seal of Righteousness', 'Judgement', 'Hammer of Justice', 'Holy Light', 'Blessing of Might', 'Divine Protection', 'Blessing of Freedom', 'Blessing of Protection', 'Lay on Hands', 'Devotion Aura'],
  3: ['Arcane Shot', 'Serpent Sting', 'Concussive Shot', "Hunter's Mark", 'Multi-Shot', 'Raptor Strike', 'Wing Clip', 'Mongoose Bite', 'Aspect of the Hawk', 'Aspect of the Monkey'],
  4: ['Sinister Strike', 'Eviscerate', 'Backstab', 'Gouge', 'Kick', 'Stealth', 'Ambush', 'Garrote', 'Sprint', 'Evasion'],
  5: ['Smite', 'Mind Blast', 'Shadow Word: Pain', 'Power Word: Shield', 'Psychic Scream', 'Renew', 'Heal', 'Lesser Heal', 'Fade', 'Inner Fire'],
  7: ['Lightning Bolt', 'Earth Shock', 'Flame Shock', 'Healing Wave', 'Rockbiter Weapon', 'Lightning Shield', 'Earthbind Totem', 'Stoneclaw Totem', 'Purge', 'Searing Totem'],
  8: ['Fireball', 'Frostbolt', 'Fire Blast', 'Frost Nova', 'Polymorph', 'Arcane Missiles', 'Arcane Explosion', 'Frost Armor', 'Arcane Intellect', 'Flamestrike'],
  9: ['Shadow Bolt', 'Immolate', 'Corruption', 'Curse of Agony', 'Fear', 'Drain Life', 'Life Tap', 'Searing Pain', 'Summon Voidwalker', 'Demon Skin'],
  11: ['Wrath', 'Moonfire', 'Entangling Roots', 'Healing Touch', 'Rejuvenation', 'Regrowth', 'Bear Form', 'Bash', 'Maul', 'Faerie Fire'],
};
const spellInfo = new Map(q(`
  select s.entry, s.name, s.spellLevel, s.attributes from spell_template s
  where s.build = (select max(build) from spell_template x where x.entry = s.entry and x.build <= ${BUILD})`)
  .map(([e, n, lvl, attr]) => [+e, { name: n, level: +lvl, passive: (+attr & 0x40) !== 0 }]));
const bars = {};
for (const cls of Object.keys(CLASS).map(Number)) {
  const byName = new Map();
  for (const id of trainerSpells[cls]) {
    const s = spellInfo.get(id);
    if (!s || s.passive || NOT_ON_BAR.test(s.name)) continue;
    const cur = byName.get(s.name);
    if (!cur || s.level > cur.level) byName.set(s.name, { id, ...s });
  }
  const prio = (s) => { const i = (MAIN_BAR[cls] ?? []).indexOf(s.name); return i < 0 ? 99 : i; };
  const spells = [...byName.values()].sort((a, b) => prio(a) - prio(b) || b.level - a.level || a.name.localeCompare(b.name)).map((s) => s.id);
  const hasWand = kits[cls].some((k) => k.slot === 'ranged' && k.sub === 19);
  const first = cls === 3 ? 75 : hasWand ? 5019 : 6603; // Auto Shot, Shoot (wand) or Attack
  const base = cls === 1 ? 72 : 0;      // warriors: the Battle Stance bar
  const actions = [[base, first, 0]];
  spells.slice(0, 10).forEach((id, i) => actions.push([base + 1 + i, id, 0]));
  actions.push([base + 11, 858, 128]); // Lesser Healing Potion
  spells.slice(10, 22).forEach((id, i) => actions.push([12 + i, id, 0])); // the rest on bar 2
  bars[cls] = actions;
}

// ---------- SQL ----------
const races = q('select distinct race, class from playercreateinfo').map(([r, c]) => [+r, +c]);
const out = [];
out.push('-- Twink arena (generated by tools/wow-arena/build-arena.mjs). Re-runnable.', 'START TRANSACTION;');
out.push(`UPDATE playercreateinfo SET map = ${PIT.map}, zone = ${PIT.zone}, position_x = ${PIT.x}, position_y = ${PIT.y}, position_z = ${PIT.z}, orientation = 0;`);
out.push(`DELETE FROM playercreateinfo_spell WHERE note = 'arena';`);
// Respawn points: a ring around the pit centre, as teleport locations arena1..arena8 (the gate uses them).
out.push(`DELETE FROM game_tele WHERE name LIKE 'arena_';`);
for (let i = 0; i < 8; i++) {
  const ang = (i / 8) * Math.PI * 2, r = 16;
  out.push(`INSERT INTO game_tele (position_x, position_y, position_z, orientation, map, name) VALUES (${(PIT.x + Math.cos(ang) * r).toFixed(2)}, ${(PIT.y + Math.sin(ang) * r).toFixed(2)}, ${PIT.z + 0.6}, ${((ang + Math.PI) % (Math.PI * 2)).toFixed(3)}, ${PIT.map}, 'arena${i + 1}');`);
}
out.push(`DELETE FROM playercreateinfo_item;`);
out.push(`DELETE FROM playercreateinfo_action;`);
for (const [race, cls] of races) {
  const spells = new Set(trainerSpells[cls]);
  if (cls === 5) for (const s of PRIEST_RACIAL[race] ?? []) spells.add(s);
  for (const k of kits[cls]) if (k.cls === 2 && PROFICIENCY[k.sub]) spells.add(PROFICIENCY[k.sub]);
  if (kits[cls].some((k) => k.slot === 'shield')) spells.add(9116);
  for (const s of [...spells].sort((a, b) => a - b)) out.push(`INSERT IGNORE INTO playercreateinfo_spell (race, class, spell, build_min, build_max, note) VALUES (${race}, ${cls}, ${s}, 0, ${BUILD}, 'arena');`);
  for (const k of kits[cls]) out.push(`INSERT INTO playercreateinfo_item (race, class, itemid, amount) VALUES (${race}, ${cls}, ${k.entry}, 1);`);
  for (const [button, action, type] of bars[cls]) out.push(`INSERT INTO playercreateinfo_action (race, class, button, action, type) VALUES (${race}, ${cls}, ${button}, ${action}, ${type});`);
  for (const [id, n] of [...extras.all, ...(extras[cls] ?? [])]) out.push(`INSERT INTO playercreateinfo_item (race, class, itemid, amount) VALUES (${race}, ${cls}, ${id}, ${n});`);
}
out.push('COMMIT;');
fs.writeFileSync(path.join(HERE, 'arena.sql'), out.join('\n') + '\n');

const md = ['# Arena kits (level 19)', '', 'Generated by build-arena.mjs from the realm\'s own item data.', ''];
for (const [cls, kit] of Object.entries(kits)) {
  md.push(`## ${CLASS[cls]} (${trainerSpells[cls].size} spells)`, '');
  md.push(`Action bar: ${bars[cls].filter(([, , t]) => t === 0).map(([, id]) => spellInfo.get(id)?.name ?? id).join(', ')}`, '');
  for (const k of kit) md.push(`- ${k.slot}: **${k.name}** (${k.entry}${k.quality === 3 ? ', rare' : ''}${k.dps ? `, ${k.dps.toFixed(1)} dps` : ''}) ${Object.entries(k.stats).map(([s, v]) => `+${v} ${({ 1: 'hp', 3: 'agi', 4: 'str', 5: 'int', 6: 'spi', 7: 'sta' })[s] ?? 's' + s}`).join(' ')}${k.effects.length ? ' +' + k.effects.map((e) => e.proc || e.aura === 42 ? 'proc' : ({ 13: 'spell dmg ' + e.v, 135: 'healing ' + e.v, 99: 'AP ' + e.v, 124: 'RAP ' + e.v, 52: 'crit ' + e.v + '%', 57: 'spell crit ' + e.v + '%', 71: 'spell crit ' + e.v + '%', 54: 'hit ' + e.v + '%', 85: 'mp5 ' + e.v, 24: 'mp5 ' + e.v })[e.aura] ?? 'effect').join(', ') : ''}`);
  for (const [id, n, name] of [...extras.all, ...(extras[cls] ?? [])]) md.push(`- extra: ${name} x${n} (${id})`);
  md.push('');
}
fs.writeFileSync(path.join(HERE, 'kits.md'), md.join('\n'));
console.log(`arena.sql: ${out.length} lines; ${items.length} candidate items`);
