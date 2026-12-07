"""Poza de referință pentru prompturile ChatGPT ale bossilor (60 fps, 6 dec 2026).

  python3 tools/boss_ref.py jtitan '#JT1' attack out.png
Sus: boss-ul mare (cadrul 1 din idle, img/sheets/mon/<id>.webp, 8×6); jos: animația VECHE ca ghid de mișcare.
Animații: attack (rândul 2), skill (rândul 3), intro / enrage (img/sheets/boss/<id>/<id>_<anim>.webp, 3×2).
"""
import sys
from PIL import Image, ImageDraw, ImageFont

bid, tag, anim, out = sys.argv[1:5]
name = sys.argv[5] if len(sys.argv) > 5 else bid.upper()
import os.path
src = Image.open(f'img/sheets/mon/{bid}.webp' if os.path.exists(f'img/sheets/mon/{bid}.webp') else f'img/sheets/mon2/{bid}.webp').convert('RGB')   # mon2 = bossii capitolelor 6-9 (dozer, hydra, kraken, mixer)
cw, ch = src.width / 8, src.height / 6
import os
box = os.environ.get('REF')   # x,y,w,h din planșa veche, când boss-ul din idle iese din celulă (ex. Omega Engine: rândul HIT)
if box: x, y, w, h = map(int, box.split(',')); hero = src.crop((x, y, x + w, y + h))
else: hero = src.crop((0, 0, int(src.width / 6), int(ch) + 4))
k = min(900 / hero.width, 472 / hero.height); hero = hero.resize((int(hero.width * k), int(hero.height * k)), Image.LANCZOS)
if anim in ('attack', 'skill'):
    r = 2 if anim == 'attack' else 3
    row = [src.crop((int(i * cw), int(r * ch), int((i + 1) * cw), int((r + 1) * ch))) for i in range(8)]
    sz = (128, 113); dx = 128
else:
    it = Image.open(f'img/sheets/boss/{bid}/{bid}_{anim}.webp').convert('RGB'); s = it.width // 3
    row = [it.crop((c * s, r * s, (c + 1) * s, (r + 1) * s)) for r in range(2) for c in range(3)]
    sz = (170, 170); dx = 170
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f, f2 = ImageFont.truetype(F, 34), ImageFont.truetype(F, 24)
im = Image.new('RGB', (1024, 670 + sz[1] + 10), (0, 255, 0)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, 1024, 100), fill=(20, 20, 20))
d.text((20, 12), f'{tag} – {name} – {anim.upper()}', font=f, fill=(255, 220, 0))
d.text((20, 58), 'character reference (faces LEFT)', font=f2, fill=(255, 255, 255))
im.paste(hero, ((1024 - hero.width) // 2, 115))
d.rectangle((0, 612, 1024, 652), fill=(20, 20, 20))
d.text((20, 618), f'OLD {anim.upper()} ({len(row)} frames) – same motion, make it 16 smooth frames', font=f2, fill=(255, 255, 255))
for i, a in enumerate(row): im.paste(a.resize(sz), (i * dx + 2, 665))
im.save(out)
