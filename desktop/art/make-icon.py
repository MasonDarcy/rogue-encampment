import sys
rows = [
 "................",
 ".......o....y...",
 ".......oo..o....",
 "...y..oro..oo...",
 "......orro.oro..",
 ".....orrroorro..",
 "....oorryorrro..",
 "....orryyyrrro..",
 "....oryyYyyrro..",
 "....oryYYYyro...",
 ".....ryYYYyr....",
 "...Bb.yYYy.bB...",
 "....bBbyybBb....",
 "..gG.bBbbBb.Gg..",
 ".gGgg.B..B.ggGg.",
 "................",
]
pal = {'.':'#1f1a2e','o':'#ff8a1f','r':'#e2401b','y':'#ffd23f','Y':'#fff6c2','b':'#9a6331','B':'#5e3b1d','g':'#5d6170','G':'#9aa0ad'}
cut = {(0,0),(1,0),(0,1),(15,0),(14,0),(15,1),(0,15),(1,15),(0,14),(15,15),(14,15),(15,14)}
assert all(len(r)==16 for r in rows), [len(r) for r in rows]
out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">']
for y,r in enumerate(rows):
    x=0
    while x<16:
        c=r[x]; n=1
        while x+n<16 and r[x+n]==c and (x+n,y) not in cut: n+=1
        if (x,y) not in cut:
            out.append(f'<rect x="{x}" y="{y}" width="{n}" height="1" fill="{pal[c]}"/>')
        x+=n
out.append('</svg>')
open(sys.argv[1],'w').write(''.join(out))

# Exact PNG, each art pixel = 16x16 real pixels (256x256)
import zlib, struct
def png(path, scale):
    raw = b''
    for y in range(16*scale):
        raw += b'\x00'
        r = rows[y//scale]
        for x in range(16*scale):
            cx, cy = x//scale, y//scale
            if (cx,cy) in cut: raw += b'\x00\x00\x00\x00'
            else:
                h = pal[r[cx]].lstrip('#'); raw += bytes.fromhex(h) + b'\xff'
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d) & 0xffffffff)
    w = 16*scale
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, w, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    open(path, 'wb').write(data)
png(sys.argv[2], 16)
