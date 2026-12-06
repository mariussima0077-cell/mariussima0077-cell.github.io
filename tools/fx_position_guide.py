"""Ghid de poziție pentru o planșă de efect pe negru: planșa eroului (verde) → umbre gri + numere.
  python3 tools/fx_position_guide.py <planșa_erou_verde.png> '<#LO4 POSITION GUIDE – ...>' out.png"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
src, title, out = sys.argv[1:4]
F = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
a = np.array(Image.open(src).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
al = np.clip(1 - (g - np.maximum(r, b) - 30) / 90, 0, 1)
im = Image.fromarray((al[..., None] * np.array([70, 70, 80])).astype(np.uint8)).resize((1024, 1024)); d = ImageDraw.Draw(im)
for i in range(16): d.text(((i % 4) * 256 + 8, (i // 4) * 256 + 4), str(i + 1), font=ImageFont.truetype(F, 20), fill=(255, 255, 255))
d.text((10, 996), title, font=ImageFont.truetype(F, 16), fill=(255, 210, 40)); im.save(out)
