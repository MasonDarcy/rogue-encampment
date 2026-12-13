# Diablo engine (server/public/diablo/Diablo.js + Diablo.wasm)

Built from https://github.com/d07RiV/devilution (commit 798b512) with `campfire.patch`:

- `Source/campfire.cpp`: the Campfire mods, set from the page with `DApi_SetMods(turn, density, flags)`.
  - **Turn-based combat** (`turn` 1), in rounds: explore in real time; once a monster that has
    noticed you is within 12 tiles, it's a fight (the encounter: monsters within 16 tiles plus any
    that noticed you; the rest stay real time). Your turn: up to 5 steps, then one attack or spell;
    it ends when that has played out and your missiles have landed, or with `DApi_CfEndTurn` (E).
    While you decide, the encounter holds still. Enemy turn: all encounter monsters at once, using
    their own AI, but `DirOK` refuses steps past 4 and AI is only consulted on their turn; a monster
    that knows about you passes after 30 idle ticks, an unaware one at once. Outside its turn a side
    still reacts (hit, block, die). The page plays enemy turns at double speed. The engine calls
    `DApi.time_state(0 exploring | 1 your turn playing | 2 your turn waiting | 3 enemy turn, steps left)`.
  - **Monster density** (`density`, % of normal): scales the ordinary monsters on newly made levels.
  - **Ironman** (`flags` bit 1): no way back to town once you've left (stairs up from level 1,
    shortcut stairs, Town Portal), with the new message `EMSG_IRONMAN`.
  - **Article** (`flags` bit 2): no town and no dungeon. Right after a level is generated
    (`cf_flatten_level`) its map becomes one 1000 x 2200 pixel page of plain floor with solid black
    around it, the stairs down at the bottom, full light, and only chests, barrels and shrines.
    Its monsters are a few of the game's named (unique) monsters from around that depth, about 5
    at 100% density and never more than 7, chosen in `GetLevelMTypes` and placed in `InitMonsters`
    without their minions. Each drops two items, about two in three of them unique: `SpawnItem`
    tries other seeds until one comes out unique, as the odds are left alone so that a hero's
    items, rebuilt from their seeds on load, stay what they were. The hero gets twice the life
    and mana (+30 each), +50% damage, +20 to hit and +15 armour (`CalcPlrItemVals`), and knows
    every spell with a book or a staff except Town Portal at level 1 or more (`ValidatePlayer`
    lets them keep the staff-only ones). Each new game (and each restart after dying) tops the
    belt up with full mana potions and the pack up to 12 more and 10 scrolls of Identify. None of the level art is drawn; each tile paints its part of the page
    (world pixels, so it reads upright) before its sprites. The page lays the article out
    (floortext.js) and hands it over through `DApi_CfPage` / `DApi_CfPageReady` after
    `DApi.level_ready`. A new game skips town and goes straight to the first page. Chests and
    barrels are moved off the ink, and corpses go after about 4 seconds.
    Passages: up to 64 tiles (`DApi_CfPortals`, mx,my pairs) that take you one level deeper when
    you step on them; `DApi.portal(level, i)` says which one. The page puts one at the foot (next
    page, or a random article on the last) and one in the side margins for each linked article,
    with a faint line from the link to it. Depth sets difficulty: the first page is level 1.
  - `DApi_CfTest` is for the automated tests (warp, walk, read state, try the stairs/Town Portal).
- Hooks: `game_logic` (diablo.cpp), `ProcessMonsters`, `DirOK`, `M_WalkDir`, `GetLevelMTypes`, `InitMonsters`,
  `PlaceUniqueMonst` and `MonstStartKill` (monster.cpp), `SpawnItem` and `CalcPlrItemVals` (items.cpp), `ValidatePlayer` (player.cpp),
  `ProcessMissiles` (missiles.cpp), `LoadGameLevel` (diablo.cpp), the per-tile drawing (scrollrt.cpp), `StartWalk/2/3`, `StartNewLvl` and `CheckPlrSpell` (player.cpp), the message
  table (error.cpp/.h, enums.h). Single player only so far; co-op is next.
- `build.js` and `Server/packet.hpp`: fixes for a current Emscripten (tested with 7.0.5).

## Rebuilding

```
git clone https://github.com/d07RiV/devilution C:\dev\devilution
cd C:\dev\devilution && git checkout 798b512 && git apply C:\dev\disc-alt\tools\diablo-engine\campfire.patch
C:\dev\emsdk\emsdk_env.bat && node build.js
copy Diablo.jscc C:\dev\disc-alt\server\public\diablo\Diablo.js
copy Diablo.wasm C:\dev\disc-alt\server\public\diablo\Diablo.wasm
```

(C:\dev\devilution already has this on branch `campfire`.) The engine's source is for
non-commercial use only (see its LICENSE).
