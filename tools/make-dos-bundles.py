"""Make one-click .jsdos bundles of the LAN-capable games in Shared Files/dos.

Runs on the Pi:  python3 make-dos-bundles.py <shared dir> [game name ...]
Each bundle = the game's files + .jsdos/dosbox.conf (Campfire's DOS page switches IPX on).
The original dos/ folder is only read, never changed.
"""
import os
import sys
import zipfile

SHARED = sys.argv[1]
ONLY = set(sys.argv[2:])
SRC = os.path.join(SHARED, 'dos')
OUT = os.path.join(SHARED, 'DOS Games', 'Multiplayer (LAN)')

# name, source folder (under dos/), where it sits inside the bundle ('' = the bundle root is C:\),
# folders/files to leave out (other games, the collection's menu), renames, autoexec lines,
# extra config, the line shown at the prompt.
GAMES = [
    dict(name='Duke Nukem 3D', src='DUKE3D', at='DUKE3D', skip=['DUKE2D', 'BACK.EXE', 'BUTTON.EXE', 'DUKE.BAT', 'TOWN.BAT'],
         rename={'GAME_DK.CON': 'GAME.CON'}, cycles='max',
         run=[], say=['Play alone: DUKE3D', 'LAN game: SETMAIN, then Network Game (IPX), same number of players for everyone, Launch']),
    dict(name='Blood', src='BLOOD', at='BLOOD', skip=['SHADOW'], cycles='max',
         run=[], say=['Play alone: BLOOD -quick -nocd', 'LAN game: SETMAIN, then Network Game (IPX), same number of players for everyone, Launch']),
    dict(name='Shadow Warrior', src='BLOOD/SHADOW', at='SHADOW', cycles='max',
         run=[], say=['Play alone: SW -nocd', 'LAN game: SETMAIN, then Network Game (IPX), same number of players for everyone, Launch']),
    dict(name='Descent', src='DESCENT', at='DESCENT', skip=['DESCENT2', 'SLIP5000', 'VELOCITY', 'OCTANE', 'WIPEOUT', 'DESCENT.BAT'], cycles='max',
         run=['DESCENTR -640x480'], say=['LAN game: Multiplayer, Start new game (host) or Join game, IPX']),
    dict(name='Descent 2', src='DESCENT/DESCENT2', at='DESCENT2', cycles='max',
         run=['DESCENT2'], say=['LAN game: Multiplayer, Start new game (host) or Join game, IPX']),
    dict(name='Slipstream 5000', src='DESCENT/SLIP5000', at='SLIP5000', cycles='max',
         run=['SLIPSTRM'], say=['LAN game: Multiplayer, IPX network']),
    dict(name='Quake', src='QUAKE', at='', cycles='max',
         run=['QUAKE'], say=['LAN game: Multiplayer, New Game (host) or Join a Game, IPX', 'Mission packs: QUAKE -hipnotic or QUAKE -rogue']),
    dict(name='Warcraft II', src='WARCRAFT', at='WARCRAFT', skip=['WARBOOT.BAT'], cd='WARCRAFT\\WAR2', cycles='max',
         run=['WAR2'], say=['LAN game: Multi Player Game, IPX Network: one creates the game, the others join']),
    dict(name='Command & Conquer', src='CNQ', at='CNQ', skip=['SYNPLUS', 'CNC.BAT'], cycles='max',
         run=['CNC'], say=['LAN game: Multiplayer Game, Network (IPX): one creates the game, the others join']),
    dict(name='Magic Carpet', src='CARPET/CARPET', at='', cycles='120000', cputype='pentium_slow',
         run=['CARPET'], say=['Hidden Worlds expansion: HIDDEN', 'LAN game: Network game in the menu (IPX)']),
    dict(name='Magic Carpet 2', src='CARPET/CARPET2', at='', cycles='120000', cputype='pentium_slow',
         run=['CARPET2'], say=['LAN game: Network game in the menu (IPX)']),
    dict(name='Heretic', src='HERETIC', at='', skip=['HEXEN', 'HEXETIC.BAT'], cycles='max',
         run=['LEGACY'], say=['(Doom Legacy) LAN game: Multiplayer in the menu, IPX']),
    dict(name='Abuse', src='ALIEN/ABUSE', at='', cycles='max',
         run=['ABUSE'], say=['LAN game: Networking in the menu (IPX)']),
    dict(name='IndyCar Racing II', src='INDYCAR2/INDY', at='INDYCAR2\\INDY', cycles='max',
         run=['INDYCAR -H'], say=['LAN game: Multiplayer / Network (IPX) in the options']),
    dict(name='SkyNET', src='SKYNET', at='', skip=['SHOCK', 'SYSTEM', 'SKYNET.BAT'], cycles='max',
         run=['SKYNET'], say=['LAN game: Multiplayer, Network (IPX)']),
    # With their CD images (music tracks; the game files are installed in the folder).
    dict(name='Grand Theft Auto', src='GTA', at='GTA', skip=['OFFROAD', 'RALLY', 'GTA.BAT'], cd='GTA\\GTADOS', cycles='max',
         pre=['imgmount d GTA/IMG/GTA.CUE -t iso'], run=['GTA'], say=['LAN game: Multiplayer in the menu, IPX']),
    dict(name='MechWarrior 2', src='MECH2', at='MECH2', skip=['MECH2.BAT'], cycles='max',
         pre=['imgmount d MECH2/IMG/MECH2.CUE -t iso'], run=['MECH2'], say=['NetMech (LAN): NETB2']),
    dict(name='PowerSlave', src='POWER', at='POWER', skip=['POWER.BAT'], cycles='75000',
         pre=['imgmount d POWER/IMG/EXHUMED.CUE -t iso'], run=['EX /H'], say=['LAN game: Multiplayer in the menu, IPX']),
    dict(name='Wipeout', src='DESCENT/WIPEOUT', at='WIPEOUT', cycles='max',
         pre=['imgmount d WIPEOUT/IMG/WIPEOUT.CUE -t iso'], run=['WIPEOUT'], say=['2-player LAN race: Two player, Network (IPX)']),
]


def conf(g):
    cd = g.get('cd', g['at'])
    lines = ['[sdl]', 'autolock=true', '',
             '[dosbox]', 'machine=svga_s3', 'memsize=32', '',
             '[cpu]', 'core=auto', f"cputype={g.get('cputype', 'auto')}", f"cycles={g.get('cycles', 'auto')}", '',
             '[mixer]', 'rate=44100', 'blocksize=1024', 'prebuffer=25', '',
             '[sblaster]', 'sbtype=sb16', 'sbbase=220', 'irq=7', 'dma=1', 'hdma=5', 'oplmode=auto', '',
             '[ipx]', 'ipx=true', '',
             '[autoexec]', '@echo off']
    lines += g.get('pre', [])
    lines += ['mount c .', 'c:']
    if cd:
        lines.append(f'cd \\{cd}')
    lines.append('cls')
    lines += [f'echo {g["name"]}'] + [f'echo   {s}' for s in g['say']] + ['echo.']
    if g['run']:
        lines.append('echo Starting... (quit the game to get back here)')
        lines += g['run']
    return '\r\n'.join(lines) + '\r\n'


def build(g):
    src = os.path.join(SRC, g['src'])
    if not os.path.isdir(src):
        print(f'SKIP {g["name"]}: {src} missing')
        return
    skip = {s.upper() for s in g.get('skip', [])}
    rename = {k.upper(): v for k, v in g.get('rename', {}).items()}
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f'{g["name"]}.jsdos')
    tmp = out + '.part'
    n = size = 0
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr('.jsdos/dosbox.conf', conf(g))
        # js-dos makes folders one level at a time: every folder needs its own entry, or a game
        # whose files are all two levels down (WARCRAFT/WAR2/...) can't be unpacked.
        made = set()
        def folder(arc_dir):
            parts = arc_dir.split('/')
            for i in range(1, len(parts) + 1):
                d = '/'.join(parts[:i]) + '/'
                if d != '/' and d not in made:
                    made.add(d)
                    z.writestr(zipfile.ZipInfo(d), b'')
        for root, dirs, files in os.walk(src):
            rel = os.path.relpath(root, src)
            if rel == '.':
                dirs[:] = [d for d in dirs if d.upper() not in skip]
                files = [f for f in files if f.upper() not in skip]
            dirs.sort()
            for f in sorted(files):
                full = os.path.join(root, f)
                name = rename.get(f.upper(), f) if rel == '.' else f
                arc = '/'.join(p for p in [g['at'].replace('\\', '/'), '' if rel == '.' else rel.replace(os.sep, '/'), name] if p)
                if '/' in arc:
                    folder(arc.rsplit('/', 1)[0])
                # Music tracks and already-compressed files: store, don't squeeze.
                kind = zipfile.ZIP_STORED if f.lower().endswith(('.ogg', '.mp3', '.zip')) else zipfile.ZIP_DEFLATED
                z.write(full, arc, compress_type=kind)
                n += 1
                size += os.path.getsize(full)
    os.replace(tmp, out)
    print(f'{g["name"]}: {n} files, {size // 1048576} MB -> {os.path.getsize(out) // 1048576} MB')


for g in GAMES:
    if not ONLY or g['name'] in ONLY:
        build(g)
