#!/usr/bin/env python3
"""Turn a ChatGPT 4x4 sprite sheet (green #00FF00 background) into aligned frames + a test MP4.

  python3 tools/sheet_anim.py art/sheets/S1_dragonfire_wrath_16.png --name dragonfire --impact 11

Out (in /tmp/sheet_<name>/ unless --out):
  f/01.png ... f/16.png   frames with transparent background, feet on one baseline
  check.png               all frames on a grid with the baseline (check that nothing jumps)
  <name>.mp4              test video: per-frame timing, hit-stop + shake + damage number on --impact

Grid: found from the empty green gaps between cells (falls back to an even split).
Alignment: bottom of the feet -> same baseline; x by the rear foot (so a lunge moves forward).
Timing: --times "1:.10,2:.08,..." overrides the default (slow build-up, fast strike, hold on impact).
Needs Pillow, numpy, ffmpeg. Separate from the game: nothing in index.html / assets is changed.
"""
import argparse, glob, os, random, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def gaps(profile, n_cells, size):
    z = np.where(profile < 3)[0]
    runs = [r for r in np.split(z, np.where(np.diff(z) > 1)[0] + 1) if len(r)]
    inner = [int((r[0] + r[-1]) / 2) for r in runs if r[0] > 0 and r[-1] < size - 1]
    if len(inner) == n_cells - 1:
        return [0] + inner + [size]
    return [round(i * size / n_cells) for i in range(n_cells + 1)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('sheet'); ap.add_argument('--name', default='anim')
    ap.add_argument('--cols', type=int, default=4); ap.add_argument('--rows', type=int, default=4)
    ap.add_argument('--impact', type=int, default=0, help='frame with the hit (hit-stop, shake, damage number)')
    ap.add_argument('--times', default='', help='"n:sec,..." per-frame durations')
    ap.add_argument('--scale', type=float, default=1.25); ap.add_argument('--loops', type=int, default=3)
    ap.add_argument('--out', default='')
    ap.add_argument('--order', default='', help='loop frame order, e.g. "1-8,10-15" (drop duplicate frames)')
    ap.add_argument('--keep-inner', action='store_true', help='6 dec (Doc Volta): green parts INSIDE the character (lenses, vials, glowing cross) stay – only green connected to the background is removed')
    ap.add_argument('--anchor', default='foot', help='foot (back foot fixed: attacks) | head (body fixed: walk/run in place)')
    a = ap.parse_args()
    out = a.out or f'/tmp/sheet_{a.name}'; os.makedirs(out + '/f', exist_ok=True); os.makedirs(out + '/v', exist_ok=True)

    src = np.array(Image.open(a.sheet).convert('RGB')).astype(float)
    r, g, b = src[..., 0], src[..., 1], src[..., 2]
    gk = g - np.maximum(r, b)                       # how green a pixel is
    alpha = np.clip(1 - (gk - 30) / 90, 0, 1)
    gg = np.minimum(g, np.maximum(r, b))
    if a.keep_inner:
        from scipy import ndimage
        lab, n = ndimage.label(alpha < .5); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
        inner = (alpha < .99) & ~np.isin(ndimage.grey_dilation(lab, size=3), list(edge)) & ~np.isin(lab, list(edge))
        alpha = np.where(inner, 1.0, alpha); gg = np.where(inner, g, gg)
    rgba = Image.fromarray(np.dstack([r, gg, b, alpha * 255]).astype(np.uint8), 'RGBA')
    H, W = src.shape[:2]
    xs = gaps((alpha > .5).sum(0), a.cols, W); ys = gaps((alpha > .5).sum(1), a.rows, H)

    fr = []
    for j in range(a.rows):
        for i in range(a.cols):
            c = rgba.crop((xs[i], ys[j], xs[i + 1], ys[j + 1])); al = np.array(c)[..., 3]
            yy, xx = np.where(al > 128)
            if not len(yy): continue
            bt = yy.max(); fx = xx[yy > bt - 25].min()
            if a.anchor == 'head': fx = int(xx[yy < yy.min() + 60].mean()) - 100   # walk/run: keep the head/body still
            fr.append((c, bt, fx))
    n = len(fr)

    CW, CH, BASE, AX = 520, 400, 360, 200           # check sheet
    sheet = Image.new('RGB', (CW * a.cols, CH * a.rows), (28, 24, 36)); d = ImageDraw.Draw(sheet)
    for k, (c, bt, fx) in enumerate(fr):
        cv = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); cv.alpha_composite(c, (int(AX - fx), int(BASE - bt)))
        cv.save(f'{out}/f/{k + 1:02d}.png')
        x, y = (k % a.cols) * CW, (k // a.cols) * CH
        sheet.paste(cv, (x, y), cv); d.line([(x, y + BASE), (x + CW, y + BASE)], fill=(80, 220, 80)); d.text((x + 8, y + 8), f'{k + 1:02d}', fill=(255, 200, 80))
    sheet.save(f'{out}/check.png')

    dur = {k: .07 for k in range(1, n + 1)}
    if a.impact:
        for k in range(1, n + 1):
            if k < a.impact - 2: dur[k] = .08
            elif k < a.impact: dur[k] = .04          # fast strike
            elif k == a.impact: dur[k] = .14         # hit-stop
            else: dur[k] = .065
    for p in filter(None, a.times.split(',')):
        k, v = p.split(':'); dur[int(k)] = float(v)

    fp = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    font = ImageFont.truetype(fp, 40) if os.path.exists(fp) else ImageFont.load_default()
    VW, VH, GY, VX = 720, 560, 440, 140
    for f in glob.glob(out + '/v/*.png'): os.remove(f)
    order = list(range(1, n + 1))
    if a.order:
        order = []
        for p in a.order.split(','):
            lo, _, hi = p.partition('-'); order += list(range(int(lo), int(hi or lo) + 1))
    seq = [(k, dur[k]) for _ in range(a.loops) for k in order + ([1] if a.impact else [])]
    seq = [(k, (.5 if a.impact and i % (len(order) + 1) == len(order) else dd)) for i, (k, dd) in enumerate(seq)]
    idx, T, hit = 0, 0.0, None
    for k, dd in seq:
        c, bt, fx = fr[k - 1]; c2 = c.resize((int(c.width * a.scale), int(c.height * a.scale)), Image.LANCZOS)
        for s in range(max(1, round(dd * 60))):
            im = Image.new('RGB', (VW, VH), (30, 25, 40)); dr = ImageDraw.Draw(im)
            dr.rectangle([0, GY, VW, VH], fill=(35, 30, 44)); dr.line([(0, GY), (VW, GY)], fill=(70, 61, 85), width=3)
            sx = sy = 0
            if a.impact and k == a.impact: sx, sy = random.randint(-6, 6), random.randint(-4, 4)
            im.paste(c2, (int(VX - fx * a.scale) + sx, int(GY - bt * a.scale) + sy), c2)
            if a.impact and k == a.impact and hit is None: hit = T
            if k == 1: hit = None
            if hit is not None and 0 <= T - hit < .8:
                y = 230 - (T - hit) / .8 * 50
                for ox in (-2, 2):
                    for oy in (-2, 2): dr.text((560 + ox, y + oy), '12,840', font=font, fill=(26, 10, 6), anchor='mm')
                dr.text((560, y), '12,840', font=font, fill=(255, 224, 122), anchor='mm')
            im.save(f'{out}/v/{idx:05d}.png'); idx += 1; T += 1 / 60
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '60', '-i', f'{out}/v/%05d.png', '-c:v', 'libx264',
                    '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-crf', '18', f'{out}/{a.name}.mp4'], check=True)
    print(f'{n} cadre -> {out}/f/, {out}/check.png, {out}/{a.name}.mp4')


if __name__ == '__main__':
    main()
