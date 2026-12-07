"""
Cut characters' animations out of ripped sprite sheets into compact atlases for the Campsite
diorama: server/public/diorama/<name>.png + <name>.json.

Each character is described below: which sheet, which colours are background, and for each
animation where its block is (x, y, column width, row height, frames, directions). Directions
start at "towards the viewer" (south) and turn clockwise on screen (south, west, north, east).
All animations of a character are aligned on the feet, trimmed to one shared cell, and
optionally scaled down.

  python tools/make-sprite-atlas.py            (all characters)
  python tools/make-sprite-atlas.py demon      (just one)
"""
import json, sys
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
OUT = 'server/public/diorama'

CHARACTERS = {
    'amazon': {
        'sheet': 'assets/opensource_creativecommons_amazon.gif',
        'key': [(170, 170, 170), (240, 176, 140), (252, 228, 164)],
        'scale': 1.0,
        'anims': {
            'walk': (1217, 13, 76, 81.9375, 8, 16),   # "Town Walk"
            'idle': (0, 13, 76, 80, 16, 16),          # "Town Neutral"
        },
    },
    'demon': {
        'sheet': 'assets/creativecommons_demon.png',
        'key': [(170, 170, 170), (252, 176, 176)],
        'scale': 0.6,
        'anims': {
            'walk': (0, 15581, 293, 1695 / 9, 12, 8),     # "Walk"
            'idle': (3517, 15581, 263, 1695 / 8, 12, 8),  # "Neutral"
        },
    },
    'valkyrie': {
        'sheet': "assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Classes - Amazon (Heavy).gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (961, 13, 400 / 8, 1311 / 16, 8, 16),
            'idle': (0, 13, 960 / 16, 1279 / 16, 16, 16),
        },
    },
    'assassin': {
        'sheet': "assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Classes - Assassin (Heavy).gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (409, 13, 336 / 8, 1215 / 16, 8, 16),
            'idle': (0, 13, 408 / 12, 1231 / 16, 12, 16),
        },
    },
    'barbarian': {
        'sheet': "assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Classes - Barbarian (Heavy).gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (0, 13, 704 / 8, 1583 / 16, 8, 16),
            'idle': (705, 13, 1248 / 16, 1567 / 16, 16, 16),
        },
    },
    'druid': {
        'sheet': "assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Classes - Druid (Heavy).gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (0, 13, 624 / 8, 1439 / 16, 8, 16),
            'idle': (625, 13, 680 / 10, 1439 / 16, 10, 16),
        },
    },
    'necromancer': {
        'sheet': "assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Classes - Necromancer (Medium).gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (0, 13, 496 / 8, 1215 / 16, 8, 16),
            'idle': (497, 13, 864 / 16, 1183 / 16, 16, 16),
        },
    },
    'sorceress': {
        'sheet': "assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Classes - Sorceress (Heavy).gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (769, 13, 400 / 8, 1343 / 16, 8, 16),
            'idle': (0, 13, 768 / 16, 1295 / 16, 16, 16),
        },
    },
    'paladin': {
        'sheet': "assets/paladin.gif",
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (993, 13, 1040 / 10, 1295 / 16, 10, 16),
            'idle': (0, 13, 992 / 16, 1279 / 16, 16, 16),
        },
    },
    'goatman': {
        'sheet': 'assets/PC _ Computer - Diablo 2 _ Diablo 2_ Lord of Destruction - Enemies & Bosses - Goatman (Halberd).png',
        'key': [(0, 128, 128)],  # teal background and grid lines
        # This sheet starts facing north (N, NE, E, SE, S, SW, W, NW): put it south-first like the rest.
        'dirmap': [4, 5, 6, 7, 0, 1, 2, 3],
        'keygray': True,
        'scale': 1.0,
        'anims': {
            'walk': (2108, 2209, 1009 / 8, 807 / 8, 8, 8),
            'idle': (816, 2209, 1291 / 10, 807 / 8, 10, 8),
        },
    },
    'spirit': {
        'sheet': 'assets/creativecommons_commons.png',
        'key': [(255, 0, 153), (0, 128, 128)],
        'scale': 0.6,
        'anims': {
            'idle': (0, 577, 215, 111, 20, 1),
            'appear': (0, 17, 215, 119, 20, 1),
            'disappear': (0, 297, 215, 119, 20, 1),
        },
    },
}


def build(name, cfg):
    sheet = Image.open(cfg['sheet']).convert('RGBA')
    key = set(cfg.get('key', [(170, 170, 170)]))

    def frame(anim, f, d):
        x, y, cw, rh, frames, dirs = cfg['anims'][anim]
        d = cfg.get('dirmap', list(range(dirs)))[d]  # which sheet row holds this direction
        fx, fy = round(x + f * cw), round(y + d * rh)
        c = sheet.crop((fx, fy, fx + round(cw), fy + round(rh))).copy()
        px = c.load()
        tolerant = cfg.get('keygray')  # these sheets' grey drifts a little (around 170)
        for j in range(c.height):
            for i in range(c.width):
                r, g_, b, _a = px[i, j]
                if (r, g_, b) in key or (tolerant and abs(r - 170) <= 4 and abs(g_ - 170) <= 4 and abs(b - 170) <= 4):
                    px[i, j] = (0, 0, 0, 0)
        return c

    frames = {a: [[frame(a, f, d) for f in range(spec[4])] for d in range(spec[5])] for a, spec in cfg['anims'].items()}

    def feet(anim):  # typical lowest solid row of the south-facing frames
        b = sorted(bb[3] for im in frames[anim][0] if (bb := im.getbbox()))
        return b[len(b) // 2]

    def centre(anim):  # typical horizontal middle of the south-facing frames
        c = sorted((bb[0] + bb[2]) / 2 for im in frames[anim][0] if (bb := im.getbbox()))
        return c[len(c) // 2]

    # Put every frame on one big canvas with the feet at the same point, then trim to the union.
    W = max(round(s[2]) for s in cfg['anims'].values()) * 2
    H = max(round(s[3]) for s in cfg['anims'].values()) * 2
    fx0, fy0 = W // 2, int(H * 0.75)
    placed = {}
    union = None
    for a in frames:
        dx, dy = fx0 - round(centre(a)), fy0 - feet(a)
        for d, row in enumerate(frames[a]):
            for f, im in enumerate(row):
                canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                canvas.paste(im, (dx, dy))
                placed[(a, d, f)] = canvas
                bb = canvas.getbbox()
                if bb:
                    union = bb if not union else (min(union[0], bb[0]), min(union[1], bb[1]), max(union[2], bb[2]), max(union[3], bb[3]))
    l, t, r, b = union
    cw, ch = r - l, b - t
    s = cfg['scale']
    ocw, och = max(1, round(cw * s)), max(1, round(ch * s))
    cols = sum(spec[4] for spec in cfg['anims'].values())
    dirs = max(spec[5] for spec in cfg['anims'].values())
    atlas = Image.new('RGBA', (cols * ocw, dirs * och), (0, 0, 0, 0))
    meta = {'cell': [ocw, och], 'dirs': dirs, 'anims': {}, 'anchor': [round((fx0 - l) * s), round((fy0 - t) * s)]}
    col = 0
    for a, spec in cfg['anims'].items():
        meta['anims'][a] = {'col': col, 'frames': spec[4]}
        for d in range(spec[5]):
            for f in range(spec[4]):
                im = placed[(a, d, f)].crop((l, t, r, b))
                if s != 1:
                    im = im.convert('RGBa').resize((ocw, och), Image.LANCZOS).convert('RGBA')
                atlas.paste(im, ((col + f) * ocw, d * och))
        col += spec[4]
    atlas.save(f'{OUT}/{name}.png', optimize=True)
    json.dump(meta, open(f'{OUT}/{name}.json', 'w'), indent=1)
    print(name, 'atlas', atlas.size, 'cell', meta['cell'], 'anchor', meta['anchor'], 'dirs', dirs)


for n in (sys.argv[1:] or CHARACTERS):
    build(n, CHARACTERS[n])
