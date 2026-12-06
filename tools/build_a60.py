"""„60 fps” pentru un erou Mythic → foile jocului (Marius, 6 dec 2026: „e ok, poți băga pe live”).

  python3 tools/build_a60.py m5_0 /tmp/sheet_tk_run2/f /tmp/sheet_tk_atk/f /tmp/sheet_tk_sk/f /tmp/tk_fire 1.6 16
  python3 tools/build_a60.py m5_1 /tmp/sheet_lo_run/f /tmp/sheet_lo_atk/f /tmp/sheet_lo_sk/f /tmp/lo_fire 1.35 8 8,12

Intrare: cadrele tăiate cu tools/sheet_anim.py (520×400, sol y=360) din planșele lui Marius (img/sheets/a60/<id>/),
focul aliniat cu tools/fx_align.py, <scara focului>, <ck> = poziția unde se termină cast-ul în planșa skill-ului,
[dash] = intervalul de poziții al țâșnirii (Lady).
Ieșire: img/hero/a60_<id>.webp (idle ×3 din foaia veche, run ×2, atac, skill – cu cadre intermediare optical flow),
img/hero/a60f_<id>.webp (focul skill-ului), img/fx/wide60_<id>.webp (intermediarele ultimate-ului) + JSON pentru A60 / WIDE60 din battle.js.
"""
import sys, os, re, json, glob
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smooth60_hero import cells, warp_err, inter

ERR, LOOPERR = 8, 12
hid, drun, datk, dsk, dfire, FS, CK = sys.argv[1:8]; FS = float(FS); CK = float(CK)
DASH = [float(x) for x in sys.argv[8].split(',')] if len(sys.argv) > 8 else None
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open('battle.js', encoding='utf8').read()
m = re.search(hid + r':\{a:\[[^\n]*?v8:\{"?cw"?:(\d+),"?uw"?:([\d.]+),"?ax"?:([\d.]+)[^\n]*?"?rows"?:(\[\[.*?\]\])', src)
cw0, uw0, ax0 = int(m.group(1)), float(m.group(2)), float(m.group(3)); rows = json.loads(m.group(4))
load = lambda d: [np.array(Image.open(f).convert('RGBA')).astype(np.float32) / 255 for f in sorted(glob.glob(d + '/*.png'))]
RUN, ATK, SK, FIRE = load(drun), load(datk), load(dsk), load(dfire)
def bb(a, t=.5): ys, xs = np.where(a[..., 3] > t); return xs.min(), ys.min(), xs.max(), ys.max()

# scara: eroul nou la fel de înalt ca idle-ul vechi (unități de joc), corpul pe același punct
OLDI = cells(f'img/hero/sp_{hid}.webp', cw0, rows[0][0], rows[0][1], 8); R0 = rows[0]
o = bb(OLDI[0]); upo = uw0 / cw0                                  # unități / px vechi
ohu = (o[3] - o[1]) * upo; ocxu = (o[0] + o[2]) / 2 * upo
n0 = bb(ATK[0]); upx = ohu / (n0[3] - n0[1]); NCX = (n0[0] + n0[2]) / 2
# idle vechi → în pânza nouă (520×400, sol 360): păstrează exact poziția din joc
def old2new(a):
    im = Image.fromarray((a * 255).astype(np.uint8), 'RGBA'); s = upo / upx
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    # colțul celulei vechi: x_u = -ax0, y_u = -R0[3]; noul punct al picioarelor (unități 0,0) = (NCX - (ocxu-ax0)/upx, 360)
    fx, fy = NCX - (ocxu - ax0) / upx, 360
    cv = Image.new('RGBA', (520, 400)); cv.paste(im, (round(fx - ax0 / upx), round(fy - R0[3] / upx)))
    return np.array(cv).astype(np.float32) / 255
IDLE = [old2new(a) for a in OLDI]

log = []
def loop(fr, k, name):
    n = len(fr); e = [warp_err(fr[i], fr[(i + 1) % n]) for i in range(n)]
    if max(e) > LOOPERR: log.append(f'{name}: err max {max(e):.1f} → ×1'); k = 1
    out = []
    for i in range(n): out.append(fr[i]); out += [inter(fr[i], fr[(i + 1) % n], q / k) for q in range(1, k)]
    return out, k
def once(fr, clean, k=2, name=''):
    out, pos = [], []
    for i in range(len(fr)):
        out.append(fr[i]); pos.append(float(i))
        if i == len(fr) - 1 or i in clean: continue
        if warp_err(fr[i], fr[i + 1]) > ERR: continue
        for q in range(1, k): out.append(inter(fr[i], fr[i + 1], q / k)); pos.append(i + q / k)
    log.append(f'{name}: {len(out)} cadre'); return out, pos
idle, ki = loop(IDLE, 3, 'idle'); run, kr = loop(RUN, 2, 'run')
atk, patk = once(ATK, clean=(5, 6, 7), name='attack'); sk, psk = once(SK, clean=(), name='skill')
ALL = idle + run + atk + sk
x0 = min(bb(a, .02)[0] for a in ALL) - 4; y0 = min(bb(a, .02)[1] for a in ALL) - 4
x1 = max(bb(a, .02)[2] for a in ALL) + 5; y1 = max(bb(a, .02)[3] for a in ALL) + 5
x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(520, x1), min(400, y1)
D = min(1.0, (o[3] - o[1]) * 1.25 / (n0[3] - n0[1]))                 # un pic mai clar decât foaia veche
while True:
    cw, ch = int(np.ceil((x1 - x0) * D)), int(np.ceil((y1 - y0) * D)); cols = 4096 // cw; rws = -(-len(ALL) // cols)
    if rws * ch <= 4096: break
    D *= .95
sheet = Image.new('RGBA', (cols * cw, rws * ch))
for i, a in enumerate(ALL):
    im = Image.fromarray((a[y0:y1, x0:x1] * 255).astype(np.uint8), 'RGBA').resize((cw, ch), Image.LANCZOS)
    sheet.paste(im, ((i % cols) * cw, (i // cols) * ch))
sheet.save(f'img/hero/a60_{hid}.webp', quality=86, method=6)
axn = (NCX - x0) * upx - (ocxu - ax0)
meta = {'cw': cw, 'ch': ch, 'cols': cols, 'uw': round((x1 - x0) * upx, 1), 'uh': round((y1 - y0) * upx, 1), 'ax': round(axn, 1), 'ay': round((360 - y0) * upx, 1),
        'idle': [0, len(idle), 8 * ki], 'run': [len(idle), len(run)],
        'atk': {'s': len(idle) + len(run), 'p': [round(p, 3) for p in patk]},
        'sk': {'s': len(idle) + len(run) + len(atk), 'p': [round(p, 3) for p in psk]}, 'ck': CK}
if DASH: meta['dash'] = DASH

# focul (în spatele eroului, mărit FS în jurul corpului) – 16 cadre, cross-fade în joc
OX, OY = 240, 500; FL = []
for k, f in enumerate(FIRE):
    hb = bb(SK[k], .5); cx = (hb[0] + hb[2]) / 2
    fi = Image.fromarray((f * 255).astype(np.uint8), 'RGBA').resize((int(520 * FS), int(400 * FS)), Image.LANCZOS)
    L = Image.new('RGBA', (1000, 900)); L.paste(fi, (int(OX + cx - cx * FS), int(OY + 372 - 372 * FS))); FL.append(np.array(L).astype(np.float32) / 255)
FN = [a for a in FL if (a[..., 3] > .02).any()]   # cadrele goale (ex. domul lui Goliath 1-4) nu intră în cadraj
fx0 = min(bb(a, .02)[0] for a in FN) - 2; fy0 = min(bb(a, .02)[1] for a in FN) - 2; fx1 = max(bb(a, .02)[2] for a in FN) + 3; fy1 = max(bb(a, .02)[3] for a in FN) + 3
fcw, fch = int(np.ceil((fx1 - fx0) * D * .8)), int(np.ceil((fy1 - fy0) * D * .8)); fcols = max(1, min(16, 4096 // fcw)); frows = -(-16 // fcols)
fs = Image.new('RGBA', (fcols * fcw, frows * fch))
for i, a in enumerate(FL):
    fs.paste(Image.fromarray((a[fy0:fy1, fx0:fx1] * 255).astype(np.uint8), 'RGBA').resize((fcw, fch), Image.LANCZOS), ((i % fcols) * fcw, (i // fcols) * fch))
fs.save(f'img/hero/a60f_{hid}.webp', quality=82, method=6)
ox0, oy0 = fx0 - OX, fy0 - OY                                           # în coordonatele pânzei 520×400
meta['f'] = {'cw': fcw, 'ch': fch, 'cols': fcols, 'uw': round((fx1 - fx0) * upx, 1), 'uh': round((fy1 - fy0) * upx, 1),
             'ax': round(axn - (ox0 - x0) * upx, 1), 'ay': round((360 - y0) * upx - (oy0 - y0) * upx, 1),
             'fb': round(max(0, (360 - 110 - oy0) / (fy1 - fy0)), 3)}   # de unde (fracție din înălțime) se desenează focul și în față
if os.environ.get('FXFRONT'):   # Kilowatt (v16-472): domul ÎN JURUL eroului – tot efectul slab în față (fa) + inelul de pe jos aproape plin (fr = de unde începe inelul)
    meta['f']['fa'] = float(os.environ['FXFRONT']); meta['f']['fr'] = round(max(0, (360 - 48 - oy0) / (fy1 - fy0)), 3)

# ultimate: doar cadrele intermediare (foaia veche rămâne), T[c] = indexul intermediarului dintre c și c+1 sau -1
HASW = os.path.exists(f'img/fx/wide_{hid}.webp')   # Kilowatt: fără planșă wide → fără wide60
UW = np.array(Image.open(f'img/fx/wide_{hid}.webp').convert('RGBA')).astype(np.float32) / 255 if HASW else np.zeros((3, 3, 4), np.float32)
UN = round(UW.shape[0] * 3 / UW.shape[1]); UH = UW.shape[0] // UN; UF = [UW[i * UH:(i + 1) * UH] for i in range(UN)]
T, TW = [], []
for c in range(UN - 1 if HASW else 0):
    if warp_err(UF[c], UF[c + 1]) <= ERR: T.append(len(TW)); TW.append(inter(UF[c], UF[c + 1], .5))
    else: T.append(-1)
ws = Image.new('RGBA', (UW.shape[1], UH * max(1, len(TW))))
for i, a in enumerate(TW): ws.paste(Image.fromarray((a * 255).astype(np.uint8), 'RGBA'), (0, i * UH))
if TW: ws.save(f'img/fx/wide60_{hid}.webp', quality=86, method=6)
wmeta = {'n': len(TW), 't': T} if TW else None   # Chroma (v16-470): nicio trecere curată → fără wide60, ultimate-ul rămâne cum e (cross-fade)

print('\n'.join(log), file=sys.stderr)
print(f'a60 {sheet.size}  fire {fs.size}  wide60 {ws.size}  D={D:.2f}', file=sys.stderr)
print(json.dumps({'A60': meta, 'WIDE60': wmeta}, separators=(',', ':')))
