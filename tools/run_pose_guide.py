import math,sys
from PIL import Image,ImageDraw,ImageFont
title=sys.argv[1]; out=sys.argv[2]
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
fT,fS,fN=ImageFont.truetype(F,26),ImageFont.truetype(F,17),ImageFont.truetype(F,20)
W=1024;top=90;cw=256;ch=(1114-top)//4
im=Image.new('RGB',(W,top+ch*4),'white');d=ImageDraw.Draw(im)
d.rectangle([0,0,W,top],fill='black');d.text((14,10),title,font=fT,fill=(255,210,40))
d.text((14,52),'facing RIGHT  ·  BLUE = near leg   DARK GRAY = FAR leg (behind, must be VISIBLE)',font=fS,fill='white')
L1,L2=46,46
def leg(phi):
    th=math.radians(38)*math.cos(phi)
    k=math.radians(12+75*max(0,-math.sin(phi)))
    return th,k
for i in range(16):
    phi=2*math.pi*i/16;x0,y0=(i%4)*cw,top+(i//4)*ch;base=y0+ch-22
    d.rectangle([x0,y0,x0+cw,y0+ch],outline=(200,200,200));d.line([x0,base,x0+cw,base],fill=(30,160,30),width=3)
    legs=[]
    for ph in (phi,phi+math.pi):
        th,k=leg(ph);kx,ky=L1*math.sin(th),L1*math.cos(th);fx,fy=kx+L2*math.sin(th-k),ky+L2*math.cos(th-k);legs.append((kx,ky,fx,fy,th-k))
    low=max(l[3] for l in legs);lift=16*max(0,-math.cos(2*phi))
    hx=x0+cw/2-10;hy=base-low-6-lift
    def drawleg(l,col,w):
        kx,ky,fx,fy,a=l;d.line([hx,hy,hx+kx,hy+ky,hx+fx,hy+fy],fill=col,width=w,joint='curve')
        d.line([hx+fx-4,hy+fy+3,hx+fx+20,hy+fy+3],fill=col,width=10)
    drawleg(legs[1],(85,85,85),12)
    # body leaning forward
    bx,by=hx+8,hy-62
    d.rounded_rectangle([hx-22,hy-66,hx+24,hy+4],radius=10,fill=(205,170,130),outline='black')
    d.ellipse([hx-26+10,hy-128,hx+38+10,hy-64],fill=(230,230,235),outline='black');d.ellipse([hx+30,hy-104,hx+38,hy-96],fill=(200,0,0))
    # wrench on shoulder (fixed) + far arm swinging opposite the far leg
    d.line([hx+10,hy-50,hx+30,hy-90,hx+46,hy-120],fill=(220,170,30),width=9)
    sw=-math.radians(40)*math.cos(phi+math.pi)
    d.line([hx-4,hy-56,hx-4+34*math.sin(sw),hy-56+34*math.cos(sw)],fill=(85,85,85),width=10)
    drawleg(legs[0],(40,110,230),14)
    d.text((x0+6,y0+4),str(i+1),font=fN,fill='black')
im.save(out)
