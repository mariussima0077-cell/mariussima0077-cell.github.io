#!/usr/bin/env python3
"""v16-488 (Marius 6 dec: "merge foarte sacadat" with 6 Mythic in 60 fps).
Each 60 fps hero atlas is ~4000x2500 px = ~38 MB decoded; 6 heroes = ~230 MB of pictures in one fight,
more than the phone keeps decoded -> it re-decodes / re-uploads them while drawing -> stutter.
This makes the STANDARD-quality copies: img/hero/a60s_<id>.webp + a60fs_<id>.webp at S x size
(each cell rounded to whole pixels, same grid). HD graphics keep the full-size a60_ / a60f_.
Usage: python3 tools/a60_small.py            (all heroes in A60 of battle.js)
       python3 tools/a60_small.py m5_7       (one hero – run it after tools/build_a60.py)
"""
import json, re, sys
from PIL import Image

S = 0.7
src = open('battle.js', encoding='utf-8').read()
A60 = json.loads(re.search(r'const A60=(\{.*\}),A60I=', src).group(1))
ids = sys.argv[1:] or list(A60)


def shrink(path, out, cw, ch, cols):
    im = Image.open(path).convert('RGBA')
    rows = round(im.height / ch)
    ncw, nch = max(1, round(cw * S)), max(1, round(ch * S))
    sm = im.resize((cols * ncw, rows * nch), Image.LANCZOS)
    sm.save(out, quality=86, method=6)
    return im.size, sm.size


for hid in ids:
    m = A60[hid]
    a = shrink(f'img/hero/a60_{hid}.webp', f'img/hero/a60s_{hid}.webp', m['cw'], m['ch'], m['cols'])
    f = m['f']
    b = shrink(f'img/hero/a60f_{hid}.webp', f'img/hero/a60fs_{hid}.webp', f['cw'], f['ch'], f['cols'])
    print(hid, a, '->', a[1], '| fire', b[0], '->', b[1])
