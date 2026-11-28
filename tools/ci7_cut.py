# v16-413 NEW SERVER 7-DAY GIFT – Marius' pictures (img/sheets/ci7/*.png): banner, 3 day plates (normal / today / day 7), 9-slice panel
import os, sys, numpy as np
from PIL import Image
T = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(T, '..')
exec(open(os.path.join(T, 'wb_v2.py')).read().split('\nout = {}')[0])   # key()
O = f'{R}/img/ci7'; os.makedirs(O, exist_ok=True)
def crop(im):
    return im.crop(im.getbbox())
a = np.asarray(key(Image.open(f'{R}/img/sheets/ci7/plates.png'))); p = Image.fromarray(a); col = (a[..., 3] > 40).sum(0); W = a.shape[1]
cuts = [0] + [min(range(b - 120, b + 120), key=lambda x: col[x]) for b in (W // 3, 2 * W // 3)] + [W]
for i, n in enumerate(['day', 'now', 'd7']):
    c = crop(p.crop((cuts[i], 0, cuts[i + 1], a.shape[0])))
    c.thumbnail((300, 400), Image.LANCZOS); c.save(f'{O}/{n}.webp', quality=88, method=6); print(n, c.size)
b = crop(Image.fromarray(np.asarray(key(Image.open(f'{R}/img/sheets/ci7/banner.png'))))); b.thumbnail((1100, 400), Image.LANCZOS); b.save(f'{O}/banner.webp', quality=86, method=6); print('banner', b.size)
pn = Image.open(f'{R}/img/sheets/ci7/panel.png').convert('RGB').resize((600, 600), Image.LANCZOS); pn.save(f'{O}/panel.webp', quality=88, method=6)
