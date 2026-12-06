"""Planșa de efect pe NEGRU (4×4) → cadre RGBA aliniate exact ca planșa eroului (aceeași tăiere ca eternal-ascent/tools/sheet_anim.py).
  python3 tools/fx_align.py <planșa_erou_verde.png> <planșa_efect_negru.png> <out_dir>
Fiecare celulă de efect primește aceeași mutare ca celula eroului (sol la y=360, x=200, pânză 520×400). Alpha = luminozitatea (pentru foc / lumină)."""
import sys, os
import numpy as np
from PIL import Image
def gaps(profile, n, size):
    z = np.where(profile < 3)[0]; runs = [r for r in np.split(z, np.where(np.diff(z) > 1)[0] + 1) if len(r)]
    inner = [int((r[0] + r[-1]) / 2) for r in runs if r[0] > 0 and r[-1] < size - 1]
    return [0] + inner + [size] if len(inner) == n - 1 else [round(i * size / n) for i in range(n + 1)]
hero, fx, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
src = np.array(Image.open(hero).convert('RGB')).astype(float); H, W = src.shape[:2]
r, g, b = src[..., 0], src[..., 1], src[..., 2]; alpha = np.clip(1 - (g - np.maximum(r, b) - 30) / 90, 0, 1)
xs = gaps((alpha > .5).sum(0), 4, W); ys = gaps((alpha > .5).sum(1), 4, H)
F = np.array(Image.open(fx).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float) / 255
a = F.max(2); a = np.clip((a - .03) / .97, 0, 1); rgb = np.where(a[..., None] > 1e-3, F / np.maximum(a[..., None], 1e-3), 0)
FA = np.dstack([np.clip(rgb, 0, 1), a])
k = 0
for j in range(4):
    for i in range(4):
        al = alpha[ys[j]:ys[j + 1], xs[i]:xs[i + 1]]; yy, xx = np.where(al > .5)
        bt = yy.max(); fxp = xx[yy > bt - 25].min()
        c = Image.fromarray((FA[ys[j]:ys[j + 1], xs[i]:xs[i + 1]] * 255).astype(np.uint8), 'RGBA')
        cv = Image.new('RGBA', (520, 400), (0, 0, 0, 0)); L = Image.new('RGBA', (520, 400), (0, 0, 0, 0)); L.paste(c, (int(200 - fxp), int(360 - bt))); cv.alpha_composite(L)
        k += 1; cv.save(f'{out}/{k:02d}.png')
print(k, 'cadre ->', out)
