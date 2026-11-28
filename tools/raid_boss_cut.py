# v16-413 SERVER RAID bosses – Marius' sheets (img/sheets/raid/<A|B>_<idle|walk|attack|skill>.webp, 1536x1024 = 4x2 frames)
# A = IRON COLOSSUS (walk/attack/skill; idle = walk frames) · B = PHANTOM ENGINE (idle/attack/skill; intro = idle, it floats)
# -> img/mon/rdA2.webp / rdB2.webp in the World Boss v2 atlas format (6 cols x 7 rows, same as tools/golem_cut.py)
# -> img/wb/fx_rdA.webp (molten) / fx_rdB.webp (purple) ground shockwave. Prints the MSPR lines for battle.js.
import os, sys, numpy as np
from PIL import Image
T = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(T, 'golem_cut.py')).read()
exec(src.split('\nS = {}')[0])          # key, fade_border, anchor, split8, tint, glow, R, SC
def build(k, sheets, rmap, fxcol):
    S = {}
    for n in sheets:
        a = key(Image.open(f'{R}/img/sheets/raid/{k}_{n}.webp'))
        S[n] = [fade_border(c) for c in split8(a)]
    for want, have in rmap.items(): S[want] = S[have]
    if k == 'A':  # calm stance for idle: the neutral first/last frames of walk / attack / skill (walk frames stomp)
        W, At, Sk = S['walk'], S['attack'], S['skill']; S['idle'] = [W[0], W[0], At[0], At[0], At[7], At[7], Sk[7], Sk[7]]
    P = {'idle': [0, 1, 3, 4, 6, 7], 'attack': [1, 2, 3, 4, 5, 7], 'skill': [0, 2, 3, 4, 5, 6], 'walk': [0, 2, 3, 4, 5, 7]}
    rows = [[S['idle'][i] for i in P['idle']], [S['idle'][i] for i in P['idle']],
            [S['attack'][i] for i in P['attack']], [S['skill'][i] for i in P['skill']]]
    rows.append([tint(S['idle'][i], (255, 60, 40), [.45, .3, .2, .12, .06, 0][j]) for j, i in enumerate(P['idle'])])
    rows.append([glow(tint(S['idle'][i], fxcol, .18), fxcol, 10, .9) for i in P['idle']])
    rows.append([S['walk'][i] for i in P['walk']])
    anc = [anchor(r) for r in rows]; ext = [0, 0, 0, 0]
    for r, (ry, rx) in zip(rows, anc):
        for c in r:
            A = c[..., 3] > 8; ys, xs = np.nonzero(A.any(1))[0], np.nonzero(A.any(0))[0]
            if not len(ys): continue
            ext[0] = max(ext[0], rx - xs.min()); ext[1] = max(ext[1], xs.max() - rx)
            ext[2] = max(ext[2], ry - ys.min()); ext[3] = max(ext[3], ys.max() - ry)
    ax0, ay0 = int(np.ceil(ext[0])) + 4, int(np.ceil(ext[2])) + 4
    CW, CH = ax0 + int(np.ceil(ext[1])) + 4, ay0 + int(np.ceil(ext[3])) + 4
    cw, ch = round(CW * SC), round(CH * SC)
    atlas = Image.new('RGBA', (cw * 6, ch * 7))
    for r, (row, (ry, rx)) in enumerate(zip(rows, anc)):
        for j, c in enumerate(row):
            big = Image.new('RGBA', (CW, CH)); big.paste(Image.fromarray(c), (int(round(ax0 - rx)), int(round(ay0 - ry))))
            atlas.paste(big.resize((cw, ch), Image.LANCZOS), (j * cw, r * ch))
    atlas.save(f'{R}/img/mon/rd{k}2.webp', quality=86, method=6)
    A = np.asarray(atlas)[0:ch, 0:cw, 3] > 128; top = np.nonzero(A.any(1))[0].min()
    print("MSPR.rd%s2={w:%d,h:%d,ax:%.1f,ay:%.1f,ih:%.1f,wb:{v2:1,ni:6,pr:3,fxP:1,fx:{w:1024,h:171,ya:0.9}}};" % (k, cw, ch, ax0 * SC, ay0 * SC, ay0 * SC - top))
    fx = Image.open(f'{R}/img/wb/fx_crusher.webp').convert('RGBA'); f = np.asarray(fx).astype(np.float32)
    lum = f[..., :3].mean(-1, keepdims=True) / 255
    if k == 'A': col = np.concatenate([255 * np.ones_like(lum), 60 + 170 * lum, 20 + 120 * lum ** 2], -1)
    else: col = np.concatenate([150 + 105 * lum, 40 + 160 * lum ** 2, 220 + 35 * lum], -1)
    f[..., :3] = col
    Image.fromarray(f.clip(0, 255).astype(np.uint8)).save(f'{R}/img/wb/fx_rd{k}.webp', quality=84, method=6)
    return atlas
build('A', ['walk', 'attack', 'skill'], {}, (255, 90, 30))
build('B', ['idle', 'attack', 'skill'], {'walk': 'idle'}, (190, 80, 255))
