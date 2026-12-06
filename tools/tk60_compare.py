"""ÎNAINTE (jocul de acum) | DUPĂ (planșe noi 4×4 + cadre intermediare 60 fps) pentru un erou Mythic.

  python3 tools/tk60_compare.py m5_0 /tmp/sheet_tk_run/f /tmp/sheet_tk_atk/f /tmp/sheet_tk_sk/f
Cadrele noi vin din eternal-ascent/tools/sheet_anim.py (520×400, sol la y=360, piciorul la x=200).
Nimic nu se schimbă în joc.
"""
import sys, os, re, json, glob, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smooth60_hero import cells, warp_err, inter, to_im, apT

ERR_MAX, LOOP_MAX = 8, 12
hid, drun, datk, dsk = sys.argv[1:5]; dfire = sys.argv[5] if len(sys.argv) > 5 else ''
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open('battle.js', encoding='utf8').read()
m = re.search(hid + r':\{a:\[[^\n]*?v8:\{"?cw"?:(\d+),"?uw"?:([\d.]+),"?ax"?:([\d.]+)[^\n]*?"?rows"?:(\[\[.*?\]\])', src)
cw, uw, ax = int(m.group(1)), float(m.group(2)), float(m.group(3)); rows = json.loads(m.group(4))
m16 = re.search(hid + r':\{"?cw"?:(\d+),"?uw"?:([\d.]+),"?ax"?:([\d.]+),"?n"?:16,"?rows"?:(\[\[.*?\]\])', src)
a16 = dict(cw=int(m16.group(1)), uw=float(m16.group(2)), ax=float(m16.group(3)), row=json.loads(m16.group(4))[0])
sp = f'img/hero/sp_{hid}.webp'
OLD = {r: cells(sp, cw, rows[r][0], rows[r][1], 8) for r in (0, 1, 3)}
OAT = cells(f'img/hero/at16_{hid}.webp', a16['cw'], 0, a16['row'][1], 16)
def load(d): return [np.array(Image.open(f).convert('RGBA')).astype(np.float32) / 255 for f in sorted(glob.glob(d + '/*.png'))]
RUN, ATK, SK = load(drun), load(datk), load(dsk)
log = []

def loop(fr, k=3, name=''):
    n = len(fr); e = [warp_err(fr[i], fr[(i + 1) % n]) for i in range(n)]
    if max(e) > LOOP_MAX: log.append(f'{name}: err max {max(e):.1f} → ×1'); k = 1
    out = []
    for i in range(n):
        out.append(fr[i]); out += [inter(fr[i], fr[(i + 1) % n], q / k) for q in range(1, k)]
    log.append(f'{name}: err ' + ' '.join(f'{x:.1f}' for x in e)); return out, k
def once(fr, clean, k=2, name=''):
    out, e = [], []
    for i in range(len(fr)):
        out.append((float(i), fr[i]))
        if i == len(fr) - 1: continue
        x = warp_err(fr[i], fr[i + 1]); e.append(x)
        if i in clean or x > ERR_MAX: continue
        out += [(i + q / k, inter(fr[i], fr[i + 1], q / k)) for q in range(1, k)]
    log.append(f'{name}: err ' + ' '.join(f'{x:.1f}' for x in e) + f' → {len(out)} cadre'); return out

idle_s, ki = loop(OLD[0], 3, 'idle (vechi)')
run_s, kr = loop(RUN, 3, 'run')
if kr == 1: run_s, kr = loop(RUN, 2, 'run ×2')
atk_s = once(ATK, clean=(5, 6, 7), name='attack')   # 6→7→8→9 = lovitura rapidă, curată
sk_s = once(SK, clean=(), name='skill')

# foc pe negru (#TK4): mărit ×1.6 în jurul eroului, în spate + o copie slabă în față jos (flăcările de la picioare)
FS, OX, OY = float(sys.argv[6]) if len(sys.argv) > 6 else 1.6, 240, 500   # King: 1.6 (roata în jurul lui); Lady: 1.0 (jetul pe turbo)
FIRE = []
if dfire:
    for k, f in enumerate(sorted(glob.glob(dfire + '/*.png'))):
        fi = Image.open(f); ha = (np.array(Image.fromarray((SK[k] * 255).astype(np.uint8)))[..., 3]); xs_ = np.where(ha.any(0))[0]; cx = (xs_.min() + xs_.max()) / 2
        L = Image.new('RGBA', (1000, 900)); L.paste(fi.resize((int(520 * FS), int(400 * FS)), Image.LANCZOS), (int(OX + cx - cx * FS), int(OY + 372 - 372 * FS)))
        b = np.array(L).astype(np.float32) / 255; fr_ = b.copy(); yy = np.clip((np.arange(900) - OY) / 400, 0, 1)[:, None]
        fr_[..., 3] *= ((float(os.environ['FXFRONT']) + (.9 - float(os.environ['FXFRONT'])) * np.clip((yy - .78) / .14, 0, 1)) if os.environ.get('FXFRONT') else .45 * yy ** 3); FIRE.append((b, fr_))
# ultimate GEAR APOCALYPSE (img/fx/wide_<id>.webp): cadre intermediare unde fluxul prinde mișcarea (err ≤ 8), restul cross-fade ca în joc
HASW = os.path.exists(f'img/fx/wide_{hid}.webp')  # Kilowatt etc. fără wide → fără ULTIMATE în video
UW = np.zeros((300, 300, 4), np.float32) if not HASW else np.array(Image.open(f'img/fx/wide_{hid}.webp').convert('RGBA')).astype(np.float32) / 255
UN = round(UW.shape[0] * 3 / UW.shape[1]); UH = UW.shape[0] // UN; UF = [UW[i * UH:(i + 1) * UH] for i in range(UN)]
u_old = [(float(i), UF[i]) for i in range(UN)]
u_new = once(UF, clean=(), name='ultimate') if HASW else u_old
print('\n'.join(log))

PW, PH, FPS = 360, 520, 60
bg = Image.open('img/bbg/bg_factory.webp').convert('RGBA').resize((PW, int(1536 * PW / 1024)))
bg = bg.crop((0, bg.height - PH, PW, bg.height))
FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
fT, fS = ImageFont.truetype(FB, 22), ImageFont.truetype(FB, 15)
SC = 230 / 256; FX, FY = PW / 2 - 30, PH - 40          # punctul picioarelor pe ecran

def bb(a): ys, xs = np.where(a[..., 3] > .5); return xs.min(), ys.min(), xs.max(), ys.max()
# mărimea: eroul nou la fel de înalt ca idle-ul vechi; x: același centru al corpului
o = bb(OLD[0][0]); oh = (o[3] - o[1]) * rows[0][2] / rows[0][1] * SC
ocx = FX + ((o[0] + o[2]) / 2 * uw / cw - ax) * SC
n0 = bb(ATK[0]); NS = oh / (n0[3] - n0[1]); NCX = (n0[0] + n0[2]) / 2

def put(panel, a, alpha=1.0, old=None, off=(0, 0)):
    im = to_im(a)
    if old:   # (uw, ax, R)
        uw_, ax_, R = old; w, h = round(uw_ * SC), round(R[2] * SC); im = im.resize((w, h), Image.LANCZOS)
        x, y = int(FX - ax_ * SC), int(FY - R[3] * SC)
    else:
        w, h = round(im.width * NS), round(im.height * NS); im = im.resize((w, h), Image.LANCZOS)
        x, y = int(ocx - (NCX + off[0]) * NS), int(FY - (360 + off[1]) * NS)
    if alpha < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha)))
    L = Image.new('RGBA', panel.size, (0, 0, 0, 0)); L.paste(im, (x, y)); panel.alpha_composite(L)

RI, RR, RS = rows[0], rows[1], rows[3]
ATK_D, SK_D = .9, .85
def pick(seq, q):
    b = seq[0][1]
    for p, a in seq:
        if p <= q + 1e-6: b = a
    return b
def lp(fr, q):
    n = len(fr); c = int(q) % n; f = q % 1
    return [(fr[c], 1)] + ([(fr[(c + 1) % n], f)] if f > .04 else [])
def idle(t):
    return '', [(a, al, (uw, ax, RI)) for a, al in lp(OLD[0], t * 8)], [(a, al, (uw, ax, RI)) for a, al in lp(idle_s, t * 8 * ki)]
def run(t):
    return f'cadrul {int(t*26)%16+1}', [(a, al, (uw, ax, RR)) for a, al in lp(OLD[1], t * 13)], [(a, al, None) for a, al in lp(run_s, t * 26 * kr)]
def attack(t):
    if t >= ATK_D: return idle(t)
    p = apT(t / ATK_D)
    return f'cadrul {min(15, int(p*16))+1}', [(OAT[min(15, int(p * 16))], 1, (a16['uw'], a16['ax'], a16['row']))], [(pick(atk_s, min(15.99, p * 16)), 1, None)]
def skill(t):
    if t >= SK_D: return idle(t)
    if FIRE:
        q = min(15.99, t / SK_D * 16); c = int(q); f = q - c; n = min(15, c + 1)
        back = [(FIRE[c][0], 1 - f * f, 'F'), (FIRE[n][0], min(1, f * 1.6), 'F')]; front = [(FIRE[c][1], 1 - f * f, 'F'), (FIRE[n][1], min(1, f * 1.6), 'F')]
        return f'cadrul {c+1}', [(OLD[3][min(7, int(t / SK_D * 8))], 1, (uw, ax, RS))], back + [(pick(sk_s, q), 1, None)] + front
    return f'cadrul {min(15, int(t/SK_D*16))+1}', [(OLD[3][min(7, int(t / SK_D * 8))], 1, (uw, ax, RS))], [(pick(sk_s, min(15.99, t / SK_D * 16)), 1, None)]
U_TA, U_TB, U_IP = .9, 1.0, 11
def putU(panel, a, al):
    im = to_im(a); w = int(PW * 1.05); h = int(w * im.height / im.width * 1.25); im = im.resize((w, h), Image.LANCZOS)
    if al < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * al)))
    L = Image.new('RGBA', panel.size, (0, 0, 0, 0)); L.paste(im, (int(PW / 2 - w / 2 + 20), int(FY + 10 - h * .97))); panel.alpha_composite(L)
def xf(seq, q):
    i = max(k for k, (p, _) in enumerate(seq) if p <= q + 1e-6); j = min(i + 1, len(seq) - 1)
    f = 0 if j == i else (q - seq[i][0]) / (seq[j][0] - seq[i][0])
    return [(seq[i][1], 1 - f * f if j != i else 1, 'U')] + ([(seq[j][1], min(1, f * 1.6), 'U')] if f > 0 and j != i else [])
def ult(t):
    q = min(UN - 1.001, U_IP * t / U_TA if t < U_TA else U_IP + (UN - U_IP) * (t - U_TA) / U_TB)
    return '', xf(u_old, q), xf(u_new, q)
scen = [('IDLE', 3, idle), ('RUN', 3, run)] + [('ATTACK', ATK_D + .5, attack)] * 3 + [('SKILL', SK_D + .7, skill)] * 2 + ([('ULTIMATE', U_TA + U_TB + .3, ult)] * 2 if HASW else [])

out = f'/tmp/tk60_{hid}'; os.makedirs(out, exist_ok=True)
def render(slow, path):
    d = f'{out}/fr'; os.system(f'rm -rf {d}'); os.makedirs(d); k = 0
    for name, dur, fn in scen:
        for i in range(int(dur * FPS * slow)):
            t = i / (FPS * slow); r = fn(t); lab_ = r[0] if isinstance(r[0], str) else ''; B, A = r[-2:]
            cv = Image.new('RGBA', (PW * 2 + 6, PH + 60), (14, 14, 18, 255))
            for col, frs, lab, c in ((0, B, 'ÎNAINTE', (255, 120, 90)), (1, A, 'DUPĂ · 60 fps', (110, 255, 140))):
                p = bg.copy()
                for a, al, old in frs:
                    if old == 'F': put(p, a, al, None, (OX, OY))
                    elif old == 'U': putU(p, a, al)
                    else: put(p, a, al, old)
                cv.alpha_composite(p, (col * (PW + 6), 60)); ImageDraw.Draw(cv).text((col * (PW + 6) + 12, 16), lab, font=fT, fill=c)
            ImageDraw.Draw(cv).text((PW * 2 - 150, 22), name + ('  ×4 slow' if slow > 1 else ''), font=fS, fill=(230, 230, 230))
            if slow > 1 and lab_: ImageDraw.Draw(cv).text((PW + 18, PH + 20), lab_, font=fT, fill=(255, 230, 80))
            cv.convert('RGB').save(f'{d}/{k:05d}.jpg', quality=92); k += 1
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{d}/%05d.jpg', '-c:v', 'libx264',
                    '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'veryfast', path], check=True)
render(1, f'{out}/before_after.mp4')
print(out)
