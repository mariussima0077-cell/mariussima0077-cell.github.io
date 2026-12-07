"""Planșele 4×4 ale bossilor (ChatGPT, fond verde) → cadre aliniate (6 dec 2026, „60 fps” bossi).

  python3 tools/boss16_cut.py img/sheets/a60/jtitan/JT2_skill_16.png /tmp/jt_sk
Diferit de sheet_anim.py: bossii au efecte pe jos (foc, praf) care stricau alinierea după picioare.
Aici: celula din planșă rămâne pivotul (ChatGPT ține boss-ul pe loc), x = centrul corpului din cadrul 1
pe toate cadrele (aceeași poziție în celulă), y = baza pe fiecare rând al planșei (cea mai sus „talpă” din rând – efectele de jos nu o mută).
FLY=1: zburători – aceeași bază pe toate rândurile (acul cozii nu e talpă). Verde scos + despill (praful verzui). Ieșire: <out>/01..16.png (520×400, sol y=360) + check.png.
"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet_anim import gaps

src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
a = np.array(Image.open(src).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
if os.environ.get('BG') == 'mag':                             # fond MAGENTA (#FF00FF) – ACID TANKER: acidul e verde
    mk = np.minimum(r, b) - g
    al = np.clip(1 - (mk - 25) / 80, 0, 1)
    sp = np.clip(np.minimum(r, b) - g, 0, None) * (1 - al)     # despill doar pe margini (fără tentă roz)
    rgba = np.dstack([r - sp, g, b - sp, al * 255]).clip(0, 255).astype(np.uint8)
else:
    gk = g - np.maximum(r, b)
    al = np.clip(1 - (gk - 25) / 80, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b) + 6)                   # despill: fără tentă verde pe margini / praf
    rgba = np.dstack([r, g2, b, al * 255]).astype(np.uint8)
H, W = al.shape
xs = gaps((al > .5).sum(0), 4, W); ys = gaps((al > .5).sum(1), 4, H)
cells = [rgba[ys[j]:ys[j + 1], xs[i]:xs[i + 1]] for j in range(4) for i in range(4)]
# baza: cel mai de jos rând cu „multe” pixeli opaci (tălpile), mediana pe toate cadrele
bots = []
for c in cells:
    m = c[..., 3] > 160; rows = np.where(m.sum(1) > m.shape[1] * .06)[0]; bots.append(rows.max() if len(rows) else c.shape[0] - 1)
rowb = [min(bots[j * 4:j * 4 + 4]) for j in range(4)]           # baza pe rândul planșei (efectele de jos doar coboară „tălpile”)
if os.environ.get('FLY'): rowb = [rowb[0]] * 4                  # zburători (Turbo Wasp, 7 dec): fără „tălpi” – poziția din celulă, aceeași pe toate rândurile
CW, CH, BASE = 520, 400, 360
if os.environ.get('FLY'): BASE = 250                                # zburătorii coboară sub „bază” (acul, praful) – loc dedesubt
sheet = Image.new('RGB', (CW * 4, CH * 4), (28, 24, 36)); d = ImageDraw.Draw(sheet)
cx0 = None
for k, c in enumerate(cells):
    im = Image.fromarray(c, 'RGBA')
    if cx0 is None:
        m = c[..., 3] > 160; xx = np.where(m.any(0))[0]; cx0 = (xx.min() + xx.max()) / 2
    cv = Image.new('RGBA', (CW, CH)); cv.alpha_composite(im, (int(CW / 2 - cx0), int(BASE - rowb[k // 4])))
    cv.save(f'{out}/{k + 1:02d}.png')
    x, y = (k % 4) * CW, (k // 4) * CH
    sheet.paste(cv, (x, y), cv); d.line([(x, y + BASE), (x + CW, y + BASE)], fill=(80, 220, 80)); d.line([(x + CW // 2, y), (x + CW // 2, y + CH)], fill=(80, 80, 220)); d.text((x + 8, y + 8), f'{k + 1:02d}', fill=(255, 200, 80))
sheet.save(f'{out}/check.png')
print('base', rowb)
