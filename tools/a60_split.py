"""„60 fps” eroi: foaia a60 împărțită pe stări (idle / run / atk / sk) + spațiul gol tăiat (Marius, 6 dec: „terminăm eroii și facem la sfârșit”).

  python3 tools/a60_split.py            → toți eroii din A60 (battle.js)
  python3 tools/a60_split.py m5_11      → doar unul (rulează-l DUPĂ build_a60.py + a60_small.py)

Din img/hero/a60_<id>.webp (HD) → img/hero/a60_<id>_<st>.webp (HD) și a60s_<id>_<st>.webp (STANDARD, ×0.7),
fiecare ≤ 2048 px lățime (telefoanele ieftine au textura max 4096; foile întregi aveau ~4000 px), cadrele tăiate la
cutia comună a stării (~30 % memorie mai puțin). În A60[id].S: {st: {c: coloane, w, h: celula HD, x, y: unde începe celula
tăiată în celula veche}} – jocul desenează exact în același loc. Foaia întreagă rămâne doar ca sursă.
"""
import sys, os, re, json
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S_SMALL, MAXW = .7, 2048
src = open('battle.js', encoding='utf8').read()
mm = re.search(r'const A60=(\{.*\}),A60I=', src); A = json.loads(mm.group(1))
for hid in (sys.argv[1:] or list(A)):
    m = A[hid]; cw, ch, cols = m['cw'], m['ch'], m['cols']
    im = Image.open(f'img/hero/a60_{hid}.webp').convert('RGBA'); al = np.array(im)[..., 3]
    ST = {'idle': (0, m['idle'][1]), 'run': (m['run'][0], m['run'][1]),
          'atk': (m['atk']['s'], len(m['atk']['p'])), 'sk': (m['sk']['s'], len(m['sk']['p']))}
    meta = {}
    for st, (s0, L) in ST.items():
        cells = [im.crop(((j % cols) * cw, (j // cols) * ch, (j % cols + 1) * cw, (j // cols + 1) * ch)) for j in range(s0, s0 + L)]
        x0 = y0 = 10 ** 9; x1 = y1 = 0
        for c in cells:
            a = np.array(c)[..., 3]; ys, xs = np.where(a > 2)
            if len(xs): x0, x1, y0, y1 = min(x0, xs.min()), max(x1, xs.max()), min(y0, ys.min()), max(y1, ys.max())
        x0, y0 = max(0, x0 - 2), max(0, y0 - 2); x1, y1 = min(cw - 1, x1 + 2), min(ch - 1, y1 + 2)
        w, h = x1 - x0 + 1, y1 - y0 + 1
        # STANDARD: celula mică trebuie să fie număr întreg de px → w/h aleși ca w*0.7 să fie aproape întreg nu contează: păstrăm raportul cu w_s/h_s reale
        c_ = max(1, min(L, MAXW // w)); r_ = -(-L // c_)
        sh = Image.new('RGBA', (c_ * w, r_ * h))
        for j, c in enumerate(cells): sh.paste(c.crop((x0, y0, x1 + 1, y1 + 1)), ((j % c_) * w, (j // c_) * h))
        NS = os.environ.get('NOSAVE')
        if not NS: sh.save(f'img/hero/a60_{hid}_{st}.webp', quality=88, method=4)
        ws, hs = round(w * S_SMALL), round(h * S_SMALL)
        sm = Image.new('RGBA', (c_ * ws, r_ * hs))
        for j in range(L):
            cc = sh.crop(((j % c_) * w, (j // c_) * h, (j % c_ + 1) * w, (j // c_ + 1) * h)).resize((ws, hs), Image.LANCZOS)
            sm.paste(cc, ((j % c_) * ws, (j // c_) * hs))
        if not NS: sm.save(f'img/hero/a60s_{hid}_{st}.webp', quality=88, method=4)
        meta[st] = {k: int(v) for k, v in {'c': c_, 'w': w, 'h': h, 'ws': ws, 'hs': hs, 'x': x0, 'y': y0}.items()}
        print(hid, st, L, sh.size, sm.size)
    m['S'] = meta
src = src[:mm.start(1)] + json.dumps(A, separators=(',', ':')) + src[mm.end(1):]
open('battle.js', 'w', encoding='utf8').write(src)
