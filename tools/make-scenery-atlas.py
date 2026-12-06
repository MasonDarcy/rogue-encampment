"""
Build the Campsite's scenery atlas from ripped tile/doodad sheets:
server/public/diorama/scenery.png + scenery.json

- Ground: 160x80 isometric diamonds from the outdoor tile sheet, sorted into grass, plain earth,
  and earth with plants by colour and texture.
- Trees and camp props from the town doodad sheet (cut out by outline; magenta is transparent).

  python tools/make-scenery-atlas.py
"""
import json
import numpy as np
from PIL import Image
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
OUT = 'server/public/diorama'
TILES = 'assets/creative_commons_outdoor_tile.png'
DOODADS = 'assets/creative_commons_town_doodads.png'


def eq(a, c):
    return (a[..., 0] == c[0]) & (a[..., 1] == c[1]) & (a[..., 2] == c[2])


# ---------------- ground tiles ----------------
timg = Image.open(TILES).convert('RGBA')
tim = np.array(timg).astype(np.int16)
H, W, _ = tim.shape
tilepx = ~(eq(tim, (255, 0, 255)) | eq(tim, (255, 255, 255)))
white = eq(tim, (255, 255, 255))
yy, xx = np.mgrid[0:80, 0:160]
dmask = (np.abs(xx - 79.5) / 80 + np.abs(yy - 39.5) / 40) <= 0.97
inner = (np.abs(xx - 79.5) / 80 + np.abs(yy - 39.5) / 40) <= 0.9
tiles = []
for cx0, cx1 in ((0, 800), (801, 1601)):  # the sheet has two columns of sections
    wrow = white[:, cx0:cx1].mean(1) > 0.6
    secs, y = [], 0
    while y < H:
        if not wrow[y]:
            s = y
            while y < H and not wrow[y]:
                y += 1
            if y - s >= 80:
                secs.append((s, y))
        y += 1
    for s, e in secs:  # find each section's grid offset: the one with the most complete diamonds
        best = []
        for oy in range(80):
            found = [(left, top) for top in range(s + oy, e - 79, 80) for left in range(cx0, cx1 - 159, 160)
                     if tilepx[top:top + 80, left:left + 160][dmask].mean() > 0.985]
            if len(found) > len(best):
                best = found
        tiles += best


def stats(t):
    left, top = t
    px = tim[top:top + 80, left:left + 160][inner][:, :3].astype(float)
    r, g, b = px[:, 0].mean(), px[:, 1].mean(), px[:, 2].mean()
    lum = px.mean(1)
    blk = tim[top + 20:top + 60, left + 40:left + 120, :3].mean(2)
    gx, gy = np.abs(np.diff(blk, axis=1)).mean(), np.abs(np.diff(blk, axis=0)).mean()
    return r, g, b, lum.mean(), lum.std(), abs(gx - gy)


S = {t: stats(t) for t in tiles}
grass = sorted(tiles, key=lambda t: S[t][1] - (S[t][0] + S[t][2]) / 2, reverse=True)[:20]
earthy = sorted([t for t in tiles if 30 <= S[t][3] <= 52 and 8 <= S[t][0] - S[t][2] <= 22 and S[t][1] - (S[t][0] + S[t][2]) / 2 < 4 and S[t][4] < 26 and S[t][5] < 2.5],
                key=lambda t: abs(S[t][3] - 42) + abs(S[t][0] - S[t][2] - 15))
dirt = earthy[:4]

def plantiness(t):  # earth with some green in it: a fraction of greenish pixels, no plank stripes
    left, top = t
    px = tim[top:top + 80, left:left + 160][inner][:, :3].astype(float)
    greenish = (px[:, 1] > px[:, 0] + 4) & (px[:, 1] > px[:, 2] + 8)
    return greenish.mean()


soil = [t for t in tiles if t not in dirt and 28 <= S[t][3] <= 55 and S[t][0] - S[t][2] >= 6 and S[t][5] < 2.5 and S[t][4] < 30]
dirt_plants = [t for t in sorted(soil, key=plantiness, reverse=True) if 0.08 < plantiness(t) < 0.45][:5]

# Bridge planks: the warmest mid-brightness tiles are the wooden bridge deck.
planks = sorted([t for t in tiles if 40 <= S[t][3] <= 62], key=lambda t: S[t][0] - S[t][2], reverse=True)[:6]  # the warmest: wood

# ---------------- trees and props ----------------
dimg = Image.open(DOODADS).convert('RGBA')
darr = np.array(dimg)
dkey = eq(darr, (255, 0, 255)) | eq(darr, (255, 255, 255))
obj = ~dkey
obj[obj.mean(1) > 0.6, :] = False  # separator lines
lab, n = ndimage.label(obj, structure=np.ones((3, 3)))
found = []
for i, sl in enumerate(ndimage.find_objects(lab)):
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
    area = int((lab[sl] == i + 1).sum())
    if area >= 600:
        found.append({'x': sl[1].start, 'y': sl[0].start, 'w': w, 'h': h, 'area': area})
upper = sorted([o for o in found if o['y'] < 960], key=lambda t: (t['y'] // 320, t['x']))
lower = sorted([o for o in found if o['y'] >= 960], key=lambda t: (t['y'] // 300, t['x']))
trees_all = [o for o in lower if o['h'] >= 150 and o['w'] >= 100]
trees = [trees_all[i] for i in (0, 1, 4, 5, 8, 11)]  # the complete ones (others are cut at block edges)
PROPS = {'wagon': 39, 'barrelcart': 50, 'tent': 64, 'tent2': 63, 'stump': 66, 'firewood': 67, 'logpile': 74,
         'logs': 75, 'crates': 53, 'pots': 83, 'rack': 70, 'dryrack': 69, 'camp': 84,
         # Palisade: '/' runs lower-left to upper-right on screen, '\' upper-left to lower-right.
         'wallSlash1': 21, 'wallSlash2': 22, 'wallBack1': 19, 'wallBack2': 18, 'post': 23, 'post2': 15}
props = {k: upper[i] for k, i in PROPS.items()}
darr[dkey] = [0, 0, 0, 0]
dclean = Image.fromarray(darr)

# ---------------- pack ----------------
pieces = []  # (kind, name, image)
for i, t in enumerate(grass):
    pieces.append(('grass', i, timg.crop((t[0], t[1], t[0] + 160, t[1] + 80))))
for i, t in enumerate(dirt):
    pieces.append(('dirt', i, timg.crop((t[0], t[1], t[0] + 160, t[1] + 80))))
for i, t in enumerate(planks):
    pieces.append(('planks', i, timg.crop((t[0], t[1], t[0] + 160, t[1] + 80))))
for i, t in enumerate(dirt_plants):
    pieces.append(('dirtPlants', i, timg.crop((t[0], t[1], t[0] + 160, t[1] + 80))))
for i, t in enumerate(trees):
    pieces.append(('trees', i, dclean.crop((t['x'], t['y'], t['x'] + t['w'], t['y'] + t['h']))))
for k, t in props.items():
    pieces.append(('props', k, dclean.crop((t['x'], t['y'], t['x'] + t['w'], t['y'] + t['h']))))


def clear_key(im):  # magenta corners of the tile diamonds -> transparent
    a = np.array(im)
    a[eq(a, (255, 0, 255))] = [0, 0, 0, 0]
    return Image.fromarray(a)


SHEET_W = 2048
x = y = row_h = 0
placed = []
for kind, name, im in pieces:
    im = clear_key(im)
    if x + im.width > SHEET_W:
        x, y, row_h = 0, y + row_h + 2, 0
    placed.append((kind, name, im, x, y))
    x += im.width + 2
    row_h = max(row_h, im.height)
atlas = Image.new('RGBA', (SHEET_W, y + row_h), (0, 0, 0, 0))
meta = {'tileSize': [160, 80], 'grass': [], 'dirt': [], 'dirtPlants': [], 'planks': [], 'trees': [], 'props': {}}
for kind, name, im, px, py in placed:
    atlas.paste(im, (px, py))
    rect = {'x': px, 'y': py, 'w': im.width, 'h': im.height}
    if kind in ('trees', 'props'):
        bb = im.getbbox()
        rect['ax'], rect['ay'] = im.width // 2, (bb[3] if bb else im.height) - 4  # stands on its bottom middle
    if kind == 'props':
        meta['props'][name] = rect
    else:
        meta[kind].append(rect)
atlas.save(f'{OUT}/scenery.png', optimize=True)
json.dump(meta, open(f'{OUT}/scenery.json', 'w'), indent=1)
print('scenery', atlas.size, {k: len(v) for k, v in meta.items() if isinstance(v, (list, dict)) and k != 'tileSize'})
