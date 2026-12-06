"""
Cut a character's walk and idle animations out of a ripped sprite sheet into a compact atlas
for the Campsite diorama (server/public/diorama/<name>.png + .json).

The sheet: animation blocks on a grey (170,170,170) background, each with a header strip on top;
columns are frames, rows are the 16 facing directions starting from "towards the viewer" (south)
and turning clockwise on screen (south, west, north, east).

  python tools/make-sprite-atlas.py assets/opensource_creativecommons_amazon.gif amazon
"""
import json, sys
from PIL import Image

src, name = sys.argv[1], sys.argv[2]
sheet = Image.open(src).convert('RGBA')

# x, y, width, height, frames, directions of each block (measured from the sheet's header strips).
BLOCKS = {
    'idle': (0, 13, 1216, 1280, 16, 16),     # "Town Neutral" (80px rows)
    'walk': (1217, 13, 608, 1311, 8, 16),    # "Town Walk"
}
KEY = [(170, 170, 170), (240, 176, 140), (252, 228, 164)]  # background, header, outside
CW, CH = 76, 82

def cell(block, frame, d):
    x, y, w, h, frames, dirs = BLOCKS[block]
    rh = round(h / dirs)  # this block's own row height
    fx = x + round(frame * w / frames)
    fy = y + round(d * h / dirs)
    c = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    c.paste(sheet.crop((fx, fy, fx + CW, fy + min(CH, rh))), (0, 0))
    px = c.load()
    for j in range(CH):
        for i in range(CW):
            r, g, b, a = px[i, j]
            if (r, g, b) in KEY:
                px[i, j] = (0, 0, 0, 0)
    return c

meta = {'cell': [CW, CH], 'dirs': 16, 'order': 'south-first, clockwise on screen (S, W, N, E)', 'anims': {}}
col = 0
cells = {}
for block in ('walk', 'idle'):
    frames = BLOCKS[block][4]
    meta['anims'][block] = {'col': col, 'frames': frames}
    for d in range(16):
        for f in range(frames):
            cells[(col + f, d)] = cell(block, f, d)
    col += frames

def feet(col0, frames):
    # The typical lowest solid row across an animation's south-facing frames.
    b = sorted(bb[3] for f in range(frames) if (bb := cells[(col0 + f, 0)].getbbox()))
    return b[len(b) // 2]

# Line every animation's feet up with the walk's, so switching animations doesn't jump.
ref = feet(meta['anims']['walk']['col'], meta['anims']['walk']['frames'])
atlas = Image.new('RGBA', (col * CW, 16 * CH), (0, 0, 0, 0))
for anim in meta['anims'].values():
    shift = ref - feet(anim['col'], anim['frames'])
    for d in range(16):
        for f in range(anim['frames']):
            atlas.paste(cells[(anim['col'] + f, d)], ((anim['col'] + f) * CW, d * CH + shift))
meta['anchor'] = [CW // 2, ref - 1]
atlas.save(f'server/public/diorama/{name}.png', optimize=True)
json.dump(meta, open(f'server/public/diorama/{name}.json', 'w'), indent=1)
print('atlas', atlas.size, 'anchor', meta['anchor'], meta['anims'])
