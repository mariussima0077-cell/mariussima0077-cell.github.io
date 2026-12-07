"""„60 fps” pentru pozele skill-urilor de pe ținte (img/fx/ult_<id>.webp) – Marius, 7 dec 2026: „după Mythic … cadre intermediare adevărate”.

  python3 tools/ult60.py                 → toate ult_m5_* din img/fx
  python3 tools/ult60.py ult_m5_11       → doar una

Pentru fiecare trecere cadru i → i+1: dacă warp_err ≤ 20 (efecte: foc, lumină – fără fantome vizibile), 2 cadre intermediare optical flow (×3);
altfel trecerea rămâne pe topirea din joc (XF8). Ieșire: img/fx/<k>_60.webp (doar intermediarele, foaia veche rămâne)
+ tools/ult60.json → ULT60 în battle.js (între /*ULT60*/ și /*END*/). LOWRES = foile vechi.
"""
import sys, os, glob, json, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smooth60_hero import warp_err, inter

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ERR, K = 20, 3   # efecte (foc, lumină): la err 11-22 intermediarele arată curat (test 7 dec), la eroi rămâne 8
GRID = {'ult_m5_11': (8, 3, 17)}          # cols, rows, frames used (atl8 … n:17, cols:8, rows:3)
keys = sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob('img/fx/ult_m5_*.webp')
                              if not f.endswith('_low.webp') and not f.endswith('_60.webp'))
J = json.load(open('tools/ult60.json')) if os.path.exists('tools/ult60.json') else {}
for k in keys:
    cols, rows, n = GRID.get(k, (4, 2, 8))
    im = np.array(Image.open(f'img/fx/{k}.webp').convert('RGBA')).astype(np.float32) / 255
    H, W = im.shape[:2]; cw, ch = W // cols, H // rows
    fr = [im[(i // cols) * ch:(i // cols + 1) * ch, (i % cols) * cw:(i % cols + 1) * cw] for i in range(n)]
    out, t = [], []
    for i in range(n - 1):
        e = warp_err(fr[i], fr[i + 1])
        if e > ERR or (fr[i][..., 3].max() < .02 and fr[i + 1][..., 3].max() < .02): t.append(-1); continue
        t.append(len(out)); out += [inter(fr[i], fr[i + 1], q / K) for q in range(1, K)]
    if not out:
        J.pop(k, None); print(k, 'nicio trecere curată → rămâne topirea'); continue
    c = min(len(out), 8); r = -(-len(out) // c)
    sh = Image.new('RGBA', (c * cw, r * ch))
    for j, a in enumerate(out): sh.paste(Image.fromarray((a * 255).astype(np.uint8), 'RGBA'), ((j % c) * cw, (j // c) * ch))
    SC = .75                                  # intermediarele stau pe ecran ~1/30 s → ¾ din mărime (memorie: ~½)
    sh = sh.resize((round(sh.width * SC), round(sh.height * SC)), Image.LANCZOS)
    sh.save(f'img/fx/{k}_60.webp', quality=86, method=6)
    J[k] = {'c': c, 'w': sh.width / c, 'h': sh.height / r, 't': t}
    print(k, f'{sum(x >= 0 for x in t)}/{n - 1} treceri ×{K}', sh.size)
json.dump(J, open('tools/ult60.json', 'w'), separators=(',', ':'))
src = open('battle.js', encoding='utf8').read()
src = re.sub(r'/\*ULT60\*/.*?/\*END\*/', lambda m: '/*ULT60*/' + json.dumps(J, separators=(',', ':')) + '/*END*/', src, count=1, flags=re.S)
open('battle.js', 'w', encoding='utf8').write(src)
