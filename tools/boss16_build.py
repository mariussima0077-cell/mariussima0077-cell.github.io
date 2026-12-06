"""Planșele noi 16 cadre ale unui boss → img/mon/<id>_16.webp + MSPR.<id>.n16 (6 dec 2026, „60 fps” bossi).

  python3 tools/boss16_build.py jtitan /tmp/c_JT1_attack /tmp/c_JT2_skill /tmp/c_JT3_intro /tmp/c_JT4_enrage
  python3 tools/boss16_build.py ndragon attack=/tmp/c_ND1 skill=/tmp/c_ND2 intro=/tmp/c_ND3   (fără enrage → rămâne cel vechi)
Intrare: cadrele tăiate cu tools/boss16_cut.py (520×400, sol y=360, corpul centrat pe x=260 ca în cadrul 1).
Rânduri: 0 ATTACK (în loc de rândul 2) · 1 SKILL (rândul 3) · 2 INTRO (100) · 3 ENRAGE (101: 1-8 o dată, 9-16 buclă).
Mărimea: corpul din cadrul 1 al atacului = corpul din cadrul 1 al rândului ATTACK vechi (aceeași mărime în joc),
pus pe același punct al picioarelor. Apoi: python3 tools/mon60.py <id>_16 (intermediarele) și JSON-ul în battle.js.
"""
import sys, os, re, json, glob
import numpy as np
from PIL import Image

bid = sys.argv[1]; KEYS = {'attack': '2', 'skill': '3', 'intro': '100', 'enrage': '101'}
args = sys.argv[2:]
if all('=' in a for a in args): pairs = [a.split('=', 1) for a in args]
else: pairs = list(zip(['attack', 'skill', 'intro', 'enrage'], args))
assert pairs[0][0] == 'attack', 'primul rând trebuie să fie attack (de la el se ia mărimea)'
dirs = [d for _, d in pairs]
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open('battle.js', encoding='utf8').read()
m = re.search(r'\b' + bid + r':\{w:(\d+),h:(\d+),ax:([\d.]+),ay:([\d.]+)', src)
w0, h0, ax0, ay0 = int(m.group(1)), int(m.group(2)), float(m.group(3)), float(m.group(4))
old = np.array(Image.open(f'img/mon/{bid}.webp').convert('RGBA'))
oc = old[2 * h0:3 * h0, 0:w0, 3] > 128                              # rândul ATTACK vechi, cadrul 1
ys, xs = np.where(oc); hO = ys.max() - ys.min(); cxO = (xs.min() + xs.max()) / 2; yO = ys.max()
FR = [[np.array(Image.open(f).convert('RGBA')) for f in sorted(glob.glob(d + '/[0-9][0-9].png'))] for d in dirs]
a1 = FR[0][0][..., 3] > 128; ys, xs = np.where(a1); hN = ys.max() - ys.min(); cxN = (xs.min() + xs.max()) / 2; yN = ys.max()
RKm = re.search(r'"' + bid + r'":\[([\d.]+)', src); rk0 = float(RKm.group(1)) if RKm else 1
oi = old[0:h0, 0:w0, 3] > 128; yi = np.where(oi)[0]; hI = (yi.max() - yi.min()) * rk0   # idle vechi, la mărimea din joc
s = (hO + hI) / 2 / hN   # media atac / idle: un cadru vechi singur poate fi ghemuit (dragonul: −9 %)
ALL = [f for row in FR for f in row]
al = np.max([f[..., 3] for f in ALL], axis=0) > 6
ys, xs = np.where(al); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
cw, ch = int(np.ceil((x1 - x0) * s)), int(np.ceil((y1 - y0) * s))
sheet = Image.new('RGBA', (cw * 16, ch * len(FR)))
for r, row in enumerate(FR):
    for c, f in enumerate(row):
        im = Image.fromarray(f[y0:y1, x0:x1], 'RGBA').resize((cw, ch), Image.LANCZOS)
        sheet.paste(im, (c * cw, r * ch))
sheet.save(f'img/mon/{bid}_16.webp', quality=86, method=6)
# același punct al corpului / picioarelor ca în foaia veche
ax = (cxN - x0) * s - (cxO - ax0); ay = (yN - y0) * s - (yO - ay0)
meta = {'w': cw, 'h': ch, 'ax': round(ax, 1), 'ay': round(ay, 1), 'r': {KEYS[k]: i for i, (k, _) in enumerate(pairs)}}
print(f'scale {s:.3f}  sheet {sheet.size}', file=sys.stderr)
print(json.dumps(meta, separators=(',', ':')))
