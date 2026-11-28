#!/usr/bin/env python3
"""v16-408 SERVER RAID placeholders (until Marius' pictures): Battle Hub card + Raid Stone icon."""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import os,math
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def font(sz):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f,sz)
    return ImageFont.load_default()
W,H=1100,250
im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
for y in range(H):
    t=y/H;d.line([(0,y),(W,y)],fill=(int(70+60*(1-t)),int(10+10*(1-t)),int(30+20*(1-t)),255))
d.rounded_rectangle([4,4,W-5,H-5],36,outline=(255,92,138,255),width=8)
f=font(96);txt='SERVER RAID';w=d.textlength(txt,font=f)
d.text(((W-w)/2+4,58),txt,font=f,fill=(0,0,0,200));d.text(((W-w)/2,52),txt,font=f,fill=(255,230,240,255))
f2=font(34);t2='CROSS-SERVER BOSS';w2=d.textlength(t2,font=f2);d.text(((W-w2)/2,170),t2,font=f2,fill=(255,140,180,255))
mask=Image.new('L',(W,H),0);ImageDraw.Draw(mask).rounded_rectangle([0,0,W-1,H-1],40,fill=255);im.putalpha(mask)
im.save('img/raid/m_raid.webp',quality=88)
S=128;st=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(st)
pts=[(64,8),(108,44),(94,112),(34,112),(20,44)]
d.polygon(pts,fill=(214,40,110,255),outline=(255,200,225,255),width=5)
d.polygon([(64,8),(64,112),(34,112),(20,44)],fill=(170,20,85,255))
d.polygon([(64,20),(92,46),(64,60),(40,46)],fill=(255,150,195,255))
st.save('img/raid/stone.webp',quality=90)
print('ok')
