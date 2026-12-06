"""„60 fps” pentru MONȘTRI și BOSSI (Marius, 6 dec 2026: „trece toți monștri / bossii la 60 fps”).

  python3 tools/mon60.py                 → toate foile din img/mon/ (cele folosite în joc)
  python3 tools/mon60.py bdozer gomega   → doar acestea
Ieșire: img/mon/<id>_60.webp (DOAR cadrele intermediare, foaia veche rămâne), tools/mon60.json (MON60 pentru battle.js)
și tools/mon60_report.txt (ce rânduri au salturi prea mari pentru intermediare = au nevoie de planșe noi).

Reguli (aceleași ca la eroi, tools/smooth60_hero.py): optical flow DIS, buclele (idle / walk) ×3, restul ×2;
o trecere primește intermediar doar dacă warp_err ≤ 8 (≤ 12 în bucle) – altfel cadrul rămâne ținut (fără fantome).
Rândurile HIT ale foilor vechi (rândul 4) rămân cum sunt.
"""
import sys, os, json, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smooth60_hero import warp_err, inter

ERR, LOOPERR = 8, 12
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open('battle.js', encoding='utf8').read()

def spec(id):
    if id.endswith('_16'):
        m = re.search(r'MSPR\.' + id[:-3] + r'\.n16=\{w:(\d+),h:(\d+)', src); return int(m.group(1)), int(m.group(2))
    m = re.search(r'\b' + id + r':\{w:(\d+),h:(\d+)', src) or re.search(r'MSPR\.' + id + r'=\{w:(\d+),h:(\d+)', src)
    return int(m.group(1)), int(m.group(2))

def xspec(id):
    m = re.search(r'MSPR\.' + id + r'\.x=\{w:(\d+),h:(\d+)', src)
    return (int(m.group(1)), int(m.group(2))) if m else None

def rows_of(id, kind, nrows):
    """[(k, frames, wrap)] pe rând: k = intermediare, frames = câte cadre, wrap = la ce cadru se întoarce bucla (None = o dată)."""
    if kind == 'n16':   # rândurile din MSPR.<id>.n16.r: ENRAGE (101) = 1-8 o dată + buclă 9-16
        R = json.loads(re.sub(r'(\w+):', r'"\1":', re.search(r'MSPR\.' + id[:-3] + r'\.n16=\{[^\n]*?r:(\{[^}]*\})', src).group(1)))
        inv = {v: k for k, v in R.items()}
        return [(2, 16, 8 if inv.get(r) == '101' else None) for r in range(nrows)]
    if kind == 'x': return [(2, 6, None), (2, 6, 3)]
    if kind == 'v2': return [(3, 6, 0), (3, 6, 0), (2, 6, None), (2, 6, None), (2, 6, None), (2, 6, 3), (2, 6, None)][:nrows]
    if kind == 'L':
        L = json.loads(re.sub(r'(\w+):', r'"\1":', re.search(r'\b' + id + r':\{[^{}]*L:(\{[^}]*\})', src).group(1)))
        out = []
        for r in range(nrows):
            if r in (L['i'], L['w']): out.append((3, 8, 0))
            else: out.append((2, 8, None))
        return out
    # foaia veche 8×6: 0 idle (6 cadre în buclă) · 1 walk · 2 atac · 3 skill · 4 hit (neatins) · 5 moarte (6)
    return [(3, 6, 0), (3, 8, 0), (2, 8, None), (2, 8, None), (1, 8, None), (2, 6, None)][:nrows]

def build(id, path, kind, w, h, out_name, log):
    im = np.array(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    nr = im.shape[0] // h; nc = im.shape[1] // w
    cell = lambda r, c: im[r * h:(r + 1) * h, c * w:(c + 1) * w]
    CELLS, R, bad = [], [], []
    for r, (k, n, wrap) in enumerate(rows_of(id, kind, nr)):
        n = min(n, nc)
        fr = [cell(r, c) for c in range(n)]
        while n > 1 and fr[n - 1][..., 3].max() < .05: n -= 1     # cadre goale la capăt
        if k == 1 or n < 2: R.append([1, [-1] * n]); continue
        trans = [(i, i + 1) for i in range(n - 1)] + ([(n - 1, wrap)] if wrap is not None else [])
        mp = [-1] * (n * k if wrap is not None else (n - 1) * k + 1)
        lim = LOOPERR if wrap is not None else ERR
        for a, b in trans:
            if fr[a][..., 3].max() < .05 or fr[b][..., 3].max() < .05: continue
            e = warp_err(fr[a], fr[b])
            if e > lim: bad.append((r, a, b, round(e, 1))); continue
            for q in range(1, k):
                mp[a * k + q] = len(CELLS); CELLS.append(inter(fr[a], fr[b], q / k))
        R.append([k, mp])
        tot = len(trans); nb = sum(1 for x in bad if x[0] == r)
        log.append(f'  {out_name} rând {r}: {n} cadre, {tot - nb}/{tot} treceri netezite')
    if not CELLS: return None, bad
    cols = max(1, 4096 // w); rws = -(-len(CELLS) // cols)
    sh = Image.new('RGBA', (cols * w, rws * h))
    for i, a in enumerate(CELLS):
        sh.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA'), ((i % cols) * w, (i // cols) * h))
    sh.save(f'img/mon/{out_name}.webp', quality=84, method=6)
    log.append(f'  → img/mon/{out_name}.webp {sh.size[0]}×{sh.size[1]} ({len(CELLS)} cadre noi)')
    return {'c': cols, 'r': R}, bad

USED = ['cbrute', 'crawler', 'esnake', 'hound', 'jtitan', 'ndragon', 'pimp', 'rat', 'towking', 'wasp', 'gbattery', 'gdrone', 'gcan',
        'gmantis', 'gsaw', 'ggolem', 'gtanker', 'gbat', 'ghorn', 'gomega', 'nhopper', 'ncrab', 'nscorp', 'ngoblin', 'nmoth', 'gspark',
        'gbrake', 'gairbag', 'nmslug', 'npbeetle', 'nwraptor', 'noslime', 'nrtoad', 'nghedge', 'nbrhino', 'bdozer', 'bhydra', 'bkraken',
        'bmixer', 'scrapzilla2', 'crusher2', 'inferno2', 'tow2', 'golem2', 'rdA2', 'rdB2']
ids = sys.argv[1:] or USED
J = json.load(open('tools/mon60.json')) if os.path.exists('tools/mon60.json') else {}
REP = {}
for id in ids:
    log = [id]; w, h = spec(id)
    kind = 'n16' if id.endswith('_16') else 'v2' if re.search(r'MSPR\.' + id + r'=\{[^\n]*v2:1', src) else 'L' if re.search(r'\b' + id + r':\{[^{}]*L:\{', src) else 'old'
    m, bad = build(id, f'img/mon/{id}.webp', kind, w, h, id + '_60', log)
    ent = {}
    if m: ent['m'] = m
    xs = None if kind == 'n16' or re.search(r'MSPR\.' + id + r'\.n16=', src) else xspec(id); xbad = []   # bossii cu planșe noi nu mai folosesc _x60
    if xs:
        mx, xbad = build(id, f'img/mon/{id}_x.webp', 'x', xs[0], xs[1], id + '_x60', log)
        if mx: ent['x'] = mx
    if ent: J[id] = ent
    else: J.pop(id, None)
    REP[id] = {'kind': kind, 'bad': bad, 'xbad': xbad}
    print('\n'.join(log), file=sys.stderr)
json.dump(J, open('tools/mon60.json', 'w'), separators=(',', ':'))
old = json.load(open('tools/mon60_report.json')) if os.path.exists('tools/mon60_report.json') else {}
old.update(REP); json.dump(old, open('tools/mon60_report.json', 'w'), indent=0)
