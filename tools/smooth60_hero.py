"""„60 fps” pentru un erou Mythic din Torque Empire (metoda din Eternal Ascent, 6 dec 2026).
Cadre intermediare calculate DINAINTE cu optical flow (OpenCV DIS) – telefonul doar afișează cadrele.

  python3 tools/smooth60_hero.py m5_0            → /tmp/s60_m5_0/ : video ÎNAINTE | DUPĂ (normal + încetinit ×4) + check.png
Reguli (aceleași ca în Eternal Ascent, tools/smooth60.py):
- buclele (idle / run): ×3 cadre, doar dacă toate trecerile au warp_err ≤ 12 (altfel originală);
- atacul (at16) și skill-ul (rândul 3): ×2 doar la pregătire și revenire, lovitura rămâne curată,
  nicio trecere cu warp_err > 8 (= fantome: 2 chei, 2 capete) → acolo cadrul rămâne ținut.
Nimic nu intră în joc fără OK-ul lui Marius.
"""
import sys, os, json, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
ERR_MAX, LOOP_MAX = 8, 12

def gray(a):
    rgb = a[..., :3] * a[..., 3:] + .5 * (1 - a[..., 3:])
    return cv2.cvtColor((rgb * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
def pm(a): return np.dstack([a[..., :3] * a[..., 3:], a[..., 3:]])
def unpm(p):
    a = p[..., 3:]; rgb = np.where(a > 1e-4, p[..., :3] / np.maximum(a, 1e-4), 0)
    return np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])
def remap(p, f, t, sign=-1):
    h, w = f.shape[:2]; gx, gy = np.meshgrid(np.arange(w), np.arange(h))
    return cv2.remap(p, (gx + sign * t * f[..., 0]).astype(np.float32), (gy + sign * t * f[..., 1]).astype(np.float32),
                     cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
def flows(A, B): return DIS.calc(gray(A), gray(B), None), DIS.calc(gray(B), gray(A), None)
def warp_err(A, B):
    fab, _ = flows(A, B); wb = remap(pm(B), fab, 1, +1)
    m = (A[..., 3] > .1) | (B[..., 3] > .1)
    return float(np.abs(wb - pm(A))[m].mean() * 100) if m.any() else 0.
def inter(A, B, t):
    fab, fba = flows(A, B)
    return unpm((1 - t) * remap(pm(A), fab, t) + t * remap(pm(B), fba, 1 - t))

def cells(path, cw, y, h, n):
    im = np.array(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    return [im[y:y + h, c * cw:(c + 1) * cw] for c in range(n)]

def smooth_loop(fr, k=3, log=None, name=''):
    n = len(fr); errs = [warp_err(fr[i], fr[(i + 1) % n]) for i in range(n)]
    if max(errs) > LOOP_MAX:
        log.append(f'{name}: err max {max(errs):.1f} → originală'); return fr, 1, errs
    out = []
    for i in range(n):
        out.append(fr[i]); out += [inter(fr[i], fr[(i + 1) % n], q / k) for q in range(1, k)]
    return out, k, errs

def smooth_once(fr, clean, k=2, log=None, name=''):
    """întoarce lista de (poziție sursă continuă, cadru) – poziția = unde începe cadrul pe axa 0..n."""
    out, errs = [], []
    for i in range(len(fr)):
        out.append((float(i), fr[i]))
        if i == len(fr) - 1: continue
        e = warp_err(fr[i], fr[i + 1]); errs.append(e)
        if i in clean: continue
        if e > ERR_MAX: log.append(f'{name} {i}->{i+1}: err {e:.1f} fără intermediar'); continue
        out += [(i + q / k, inter(fr[i], fr[i + 1], q / k)) for q in range(1, k)]
    return out, errs

# ---------------------------------------------------------------- render (aceeași logică de cadre ca battle.js)
def apT(p): return p*1.2 if p<.25 else .3+(p-.25)*.4 if p<.4 else .36+(p-.4)*(.19/.15) if p<.55 else .55+(p-.55)*(.05/.13) if p<.68 else .6+(p-.68)*(.4/.32)

def to_im(a): return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA')

def main(hid):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
    src = open('battle.js', encoding='utf8').read()
    import re
    m = re.search(hid + r':\{a:\[[^\]]*\],m:\[[^\]]*\][^\n]*?v8:\{cw:(\d+),uw:([\d.]+),ax:([\d.]+)[^\n]*?rows:(\[\[.*?\]\])\}', src)
    cw, uw, ax = int(m.group(1)), float(m.group(2)), float(m.group(3)); rows = json.loads(m.group(4))
    m16 = re.search(hid + r':\{cw:(\d+),uw:([\d.]+),ax:([\d.]+),n:16,rows:(\[\[.*?\]\])\}', src)
    a16 = dict(cw=int(m16.group(1)), uw=float(m16.group(2)), ax=float(m16.group(3)), rows=json.loads(m16.group(4)))
    sp = f'img/hero/sp_{hid}.webp'; log = []
    R = {r: cells(sp, cw, rows[r][0], rows[r][1], 8) for r in (0, 1, 3)}
    AT = cells(f'img/hero/at16_{hid}.webp', a16['cw'], 0, a16['rows'][0][1], 16)
    idle_s, ki, ei = smooth_loop(R[0], 3, log, 'idle'); run_s, kr, er = smooth_loop(R[1], 3, log, 'run')
    # atac: lovitura (5→6→7→8) curată; skill: BURST (4→5) curat
    at_s, ea = smooth_once(AT, clean=(5, 6, 7), log=log, name='attack')
    sk_s, es = smooth_once(R[3], clean=(4,), log=log, name='skill')
    stats = dict(idle=[round(e, 1) for e in ei], run=[round(e, 1) for e in er], attack=[round(e, 1) for e in ea], skill=[round(e, 1) for e in es],
                 frames=dict(idle=len(idle_s), run=len(run_s), attack=len(at_s), skill=len(sk_s)), log=log)
    out = f'/tmp/s60_{hid}'; os.makedirs(out, exist_ok=True)
    json.dump(stats, open(f'{out}/stats.json', 'w'), indent=1); print(json.dumps(stats, indent=1))

    # ---------- video
    PW, PH, FPS = 360, 520, 60
    bg = Image.open('img/bbg/bg_factory.webp').convert('RGBA').resize((PW, int(1536 * PW / 1024)))
    bg = bg.crop((0, bg.height - PH, PW, bg.height))
    FB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
    fT, fS = ImageFont.truetype(FB, 22), ImageFont.truetype(FB, 15)
    SC = 230 / 256  # px pe unitate de celulă (eroul ~ 290 px înalt)
    def blit(panel, a, uw_, ax_, rowR, alpha=1.0, ox=0):
        im = to_im(a); w, h = round(uw_ * SC), round(rowR[2] * SC)
        im = im.resize((w, h), Image.LANCZOS)
        if alpha < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha)))
        x, y = int(PW / 2 - 30 - ax_ * SC + ox), int(PH - 40 - rowR[3] * SC)
        layer = Image.new('RGBA', panel.size, (0, 0, 0, 0)); layer.paste(im, (x, y)); panel.alpha_composite(layer)

    def seq_pick(seq, q):
        best = seq[0][1]
        for pos, a in seq:
            if pos <= q + 1e-6: best = a
        return best

    # scenariul: (nume, durată, funcție(t) → (before_frames, after_frames)) ; frames = [(arr, alpha, rowR, uw, ax)]
    RI, RR, RS = rows[0], rows[1], rows[3]; A16R = a16['rows'][0]
    ATK_D, SK_D = .9, .85
    def idle(t):
        q = t * 8; c = int(q) % 8; fr = q % 1
        b = [(R[0][c], 1, RI, uw, ax)] + ([(R[0][(c + 1) % 8], fr, RI, uw, ax)] if fr > .04 else [])
        n = len(idle_s); q2 = t * 8 * ki; c2 = int(q2) % n; f2 = q2 % 1
        a = [(idle_s[c2], 1, RI, uw, ax)] + ([(idle_s[(c2 + 1) % n], f2, RI, uw, ax)] if f2 > .04 else [])
        return b, a
    def run(t):
        q = t * 13; c = int(q) % 8; fr = q % 1
        b = [(R[1][c], 1, RR, uw, ax)] + ([(R[1][(c + 1) % 8], fr, RR, uw, ax)] if fr > .04 else [])
        n = len(run_s); q2 = t * 13 * kr; c2 = int(q2) % n; f2 = q2 % 1
        a = [(run_s[c2], 1, RR, uw, ax)] + ([(run_s[(c2 + 1) % n], f2, RR, uw, ax)] if f2 > .04 else [])
        return b, a
    def attack(t):
        if t >= ATK_D: return idle(t)
        q = min(15.999, apT(t / ATK_D) * 16)
        return [(AT[int(q)], 1, A16R, a16['uw'], a16['ax'])], [(seq_pick(at_s, q), 1, A16R, a16['uw'], a16['ax'])]
    def skill(t):
        if t >= SK_D: return idle(t)
        q = min(7.999, t / SK_D * 8)
        return [(R[3][int(q)], 1, RS, uw, ax)], [(seq_pick(sk_s, q), 1, RS, uw, ax)]
    scen = [('IDLE', 3, idle), ('RUN', 3, run)] + [('ATTACK', ATK_D + .5, attack)] * 3 + [('SKILL', SK_D + .7, skill)] * 2

    def render(slow, path):
        d = f'{out}/fr'; os.system(f'rm -rf {d}'); os.makedirs(d)
        k = 0
        for name, dur, fn in scen:
            n = int(dur * FPS * slow)
            for i in range(n):
                t = i / (FPS * slow); B, A = fn(t)
                canvas = Image.new('RGBA', (PW * 2 + 6, PH + 60), (14, 14, 18, 255))
                for col, frs, lab, colr in ((0, B, 'ÎNAINTE', (255, 120, 90)), (1, A, 'DUPĂ · 60 fps', (110, 255, 140))):
                    p = bg.copy()
                    for arr, al, rr_, uw_, ax_ in frs: blit(p, arr, uw_, ax_, rr_, al)
                    canvas.alpha_composite(p, (col * (PW + 6), 60))
                    dr = ImageDraw.Draw(canvas); dr.text((col * (PW + 6) + 12, 16), lab, font=fT, fill=colr)
                dr.text((PW * 2 - 150, 22), name + ('  ×4 slow' if slow > 1 else ''), font=fS, fill=(230, 230, 230))
                canvas.convert('RGB').save(f'{d}/{k:05d}.jpg', quality=92); k += 1
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{d}/%05d.jpg', '-c:v', 'libx264',
                        '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'veryfast', path], check=True)
    render(1, f'{out}/before_after.mp4'); render(4, f'{out}/before_after_slow4.mp4')

    # check.png: toate cadrele noi ale atacului și skill-ului (pentru verificare cadru cu cadru)
    for nm, seq, rr_ in (('attack', at_s, A16R), ('skill', sk_s, RS)):
        ims = [to_im(a).resize((a.shape[1] // 2, a.shape[0] // 2)) for _, a in seq]
        W = sum(i.width for i in ims); sh = Image.new('RGBA', (W, ims[0].height + 20), (50, 50, 60, 255)); x = 0
        dr = ImageDraw.Draw(sh)
        for (pos, _), i in zip(seq, ims):
            sh.alpha_composite(i, (x, 20)); dr.text((x + 4, 2), f'{pos:.1f}', font=fS, fill=(255, 255, 0)); x += i.width
        sh.convert('RGB').save(f'{out}/check_{nm}.jpg', quality=85)

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'm5_0')
