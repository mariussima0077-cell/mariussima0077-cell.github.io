import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
# v16-432 VIP DAILY PRIVILEGE: Marius' pictures (img/sheets/vdp/) -> img/vdp/*.webp
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
U, O = R + '/img/sheets/vdp/', R + '/img/vdp/'
os.makedirs(O, exist_ok=True)

# same green key as tools/forge_cut.py (copied: importing forge_cut would re-cut the Forge pictures)
def key(path, pockets=True):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    # distance from pure chroma green
    d = np.sqrt(r**2 + (255 - g)**2 + b**2)
    bgish = d < 150
    lab, k = ndimage.label(bgish)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    pure = d < 30
    lp, kp = ndimage.label(pure)
    if kp and pockets:
        sz = ndimage.sum(pure, lp, range(1, kp + 1))
        big = np.isin(lp, np.where(sz > 150)[0] + 1)
        bg = bg | big
    # soft edge: only near the background region
    near = ndimage.binary_dilation(bg, iterations=3)
    a = np.where(bg, 0.0, 1.0)
    soft = near & ~bg
    a = np.where(soft, np.clip((d - 60) / 140, 0, 1), a)
    a = np.where(bg, np.clip((d - 110) / 60, 0, 1) * 0, a)
    gsp = np.where(near, np.minimum(g, np.maximum(r, b) + 15), g)
    out = np.dstack([r, gsp, b, a * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def save(im, name, w):
    im = im.crop(im.getbbox()); h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(O + name + '.webp', quality=88, method=6); print(name, w, h)
def despill(im):
    # glow mixed with the green screen (yellow-green halo behind the crown): turn it into see-through gold
    x = np.asarray(im).astype(np.float32); r, g, b, a = x[..., 0], x[..., 1], x[..., 2], x[..., 3]
    mx = np.maximum(r, b); m = g > mx + 12
    na = np.where(m, np.minimum(a, np.clip((mx - 60) / 190, 0, 1) ** 1.4 * 255), a)
    k = np.where(m, 255 / np.maximum(na, 1), 1)
    r2 = np.where(m, np.minimum(255, r * np.minimum(k, 2.2)), r); b2 = np.where(m, np.minimum(255, b * np.minimum(k, 2.2)), b)
    g2 = np.where(m, np.minimum(g, np.maximum(r2, b2) * .86), g)
    return Image.fromarray(np.dstack([r2, g2, b2, na]).astype(np.uint8), 'RGBA')
save(despill(key(U + 'banner.png')), 'banner', 1020)
save(key(U + 'icon.png'), 'icon', 256)
fr = key(U + 'frames.png', pockets=False); a = np.asarray(fr)[..., 3] > 128
lab, n = ndimage.label(a); sz = ndimage.sum(a, lab, range(1, n + 1)); big = np.argsort(sz)[::-1][:3] + 1
boxes = sorted([ndimage.find_objects((lab == k).astype(int))[0] for k in big], key=lambda s: s[0].start)
for nm, s in zip(['row_cur', 'row_ok', 'row_off'], boxes):
    save(fr.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)), nm, 1020)
