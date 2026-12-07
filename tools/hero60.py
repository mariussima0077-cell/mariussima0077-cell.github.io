"""„60 fps” pentru eroii NON-Mythic (Marius, 7 dec 2026: „bagă la toți eroii fps 60 cu ce ai”).
Din planșele existente img/hero/sp_<id>.webp – fără poze noi. Cadre intermediare calculate dinainte cu optical flow
(aceleași reguli ca la monștri / tools/mon60.py): bucle (idle / alergare / victorie) ×3 (×4 la foile vechi de 4 cadre),
atacul ×2 (×3 la foile vechi); o trecere primește intermediare doar dacă warp_err ≤ 8 (≤ 12 în bucle) – altfel cadrul
rămâne ținut (fără fantome). Skill-ul, HIT/KO rămân cum sunt.

  python3 tools/hero60.py            → toți eroii de luptă m0_* … m4_* (Mythic m5_* au deja „60 fps” cu planșe noi)
  python3 tools/hero60.py m4_6 m3_0  → doar aceștia
Ieșire: img/hero/sp60_<id>.webp (DOAR intermediarele) + tools/hero60.json → H60 în battle.js (între /*H60*/ și /*END*/).
"""
import sys, os, json, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smooth60_hero import warp_err, inter
ERR, LOOPERR = 8, 12
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open('battle.js', encoding='utf8').read()
blk = src[src.index('const SPRD={'):src.index('const FXIM=')]

def obj(id):
    i = re.search(r'(?<![\w"])' + id + r':\{', blk).end() - 1; d = 0
    for j in range(i, len(blk)):
        d += {'{': 1, '}': -1}.get(blk[j], 0)
        if d == 0: return blk[i:j + 1]

def spec(id):
    o = obj(id)
    v = re.search(r'v8:\{"?cw"?:(\d+).*?"?rows"?:(\[\[.*?\]\])', o.split('fx8:')[0])
    if v: return {'v8': 1, 'cw': int(v.group(1)), 'rows': json.loads(v.group(2))}
    w = re.match(r'\{w:(\d+)', o); R = re.search(r'\bR:(\[[\d,]+\])', o)
    return {'v8': 0, 'cw': round((int(w.group(1)) if w else 256) * 192 / 256), 'R': json.loads(R.group(1)) if R else [0, 1, 2, 3, 4, 5]}

def build(id, log):
    S = spec(id); im = np.array(Image.open(f'img/hero/sp_{id}.webp').convert('RGBA')).astype(np.float32) / 255
    cw = S['cw']
    if S['v8']:
        rows = S['rows']; CH = max(r[1] for r in rows)
        cell = lambda r, c: im[rows[r][0]:rows[r][0] + rows[r][1], c * cw:(c + 1) * cw]
        plan = {0: (3, 8, 0), 1: (3, 8, 0), 2: (2, 8, None), 5: (3, 8, 0)}
    else:
        CH = 192; R = S['R']
        cell = lambda r, c: im[r * 192:(r + 1) * 192, c * cw:(c + 1) * cw]
        plan = {R[0]: (4, 4, 0), R[1]: (4, 4, 0), R[2]: (3, 4, None), R[5]: (4, 4, 0)}
    CELLS, OUT = [], {}
    for r, (k, n, wrap) in plan.items():
        fr = [cell(r, c) for c in range(n)]
        if any(f.shape[1] < cw or f.shape[0] < 4 for f in fr): continue
        trans = [(i, i + 1) for i in range(n - 1)] + ([(n - 1, wrap)] if wrap is not None else [])
        mp = [-1] * (n * k); lim = LOOPERR if wrap is not None else ERR; ok = 0
        for a, b in trans:
            if fr[a][..., 3].max() < .05 or fr[b][..., 3].max() < .05: continue
            if warp_err(fr[a], fr[b]) > lim: continue
            ok += 1
            for q in range(1, k):
                mp[a * k + q] = len(CELLS); CELLS.append(inter(fr[a], fr[b], q / k))
        if ok: OUT[str(r)] = [k, mp]
        log.append(f'  rând {r}: {ok}/{len(trans)} treceri netezite')
    if not CELLS: return None
    cols = max(1, 4096 // cw); rws = -(-len(CELLS) // cols)
    sh = Image.new('RGBA', (cols * cw, rws * CH))
    for i, a in enumerate(CELLS):
        sh.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA'), ((i % cols) * cw, (i // cols) * CH))
    sh.save(f'img/hero/sp60_{id}.webp', quality=84, method=6)
    log.append(f'  → img/hero/sp60_{id}.webp {sh.size[0]}×{sh.size[1]} ({len(CELLS)} cadre noi, {os.path.getsize(f"img/hero/sp60_{id}.webp")//1024} KB)')
    return {'c': cols, 'h': CH, 'r': OUT}

ids = sys.argv[1:] or sorted(set(re.findall(r'\b(m[0-4]_\d+):\{', blk)), key=lambda x: (x[1], int(x[3:])))
J = json.load(open('tools/hero60.json')) if os.path.exists('tools/hero60.json') else {}
for id in ids:
    if not os.path.exists(f'img/hero/sp_{id}.webp'): continue
    log = [id]
    try: m = build(id, log)
    except Exception as e: log.append('  EROARE ' + str(e)); m = None
    if m: J[id] = m
    else: J.pop(id, None)
    print('\n'.join(log), flush=True)
json.dump(J, open('tools/hero60.json', 'w'), separators=(',', ':'))
s = open('battle.js', encoding='utf8').read()
s = re.sub(r'/\*H60\*/.*?/\*END\*/', lambda _: '/*H60*/' + json.dumps(J, separators=(',', ':')) + '/*END*/', s, flags=re.S)
open('battle.js', 'w', encoding='utf8').write(s)
