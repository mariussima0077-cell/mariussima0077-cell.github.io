"""Bake the Storm Golem with Pillow from the repository root."""
from PIL import Image,ImageDraw
from math import sin,cos,pi
from pathlib import Path
import json,re
W,H,S=250,158,3
ink='#101127'
def frame(row,t):
    im=Image.new('RGBA',(S*W,S*H));d=ImageDraw.Draw(im)
    phase=2*pi*t/(6 if row==0 else 8)
    step=cos(phase) if row==1 else 0
    hit=[0,-.18,.18,.76,1,.75,.22,0][int(t)] if row==2 else 0
    prep=[0,.56,1,0,0,0,0,0][int(t)] if row==3 else 0
    slam=[0,0,0,.65,1,1,.76,0][int(t)] if row==3 else 0
    hurt=sin(t*pi/3) if row==4 else 0
    death=max(0,(t-.5)/4.5) if row==5 else 0
    zoom=[1.11,.96,.96,.96,1.08,1.15][row]
    def pt(x,y):return round((125+zoom*x)*S),round((151+zoom*y)*S)
    def line(c,w,*q):d.line([pt(*v) for v in q],c,width=round(S*w),joint='curve')
    def poly(c,*q,b=0):
        d.polygon([pt(*v) for v in q],c)
        if b:line(ink,b,*q,q[0])
    def rock(x,y,w,h,near=1):
        a,b,c,e=(['#232246','#475080','#8196c3','#c1dcf0'] if near else ['#181937','#33375e','#566497','#8292b5'])
        def shape(col,*q,stroke=0):
            poly(col,*[(x+w*i,y+h*j) for i,j in q],b=stroke)
        shape(a,(-1,-.38),(-.57,-1),(.56,-.92),(1,-.22),(.72,.72),(.15,1),(-.8,.77),stroke=3)
        shape(b,(-.95,-.35),(-.56,-.93),(.27,-.8),(.55,.21),(-.76,.65))
        shape(c,(-.94,-.35),(-.55,-.91),(.51,-.85),(.25,-.55))
        shape(e,(-.9,-.35),(-.55,-.91),(-.23,-.88))
        shape(c,(.43,-.7),(.91,-.21),(.68,.61))
        shape(a,(-.77,.6),(-.16,.11),(-.35,.32),(.03,.31))
    def gem(x,y,w,h,lean=0):
        p=(x+lean,y-h)
        poly('#125eb7',(x-w,y-h*.35),p,(x+w,y-h*.32),(x,y),b=2.5)
        poly('#25ddff',(x-w+1,y-h*.36),p,(x+1,y-h*.26))
        poly('#edffff',(x-w+1,y-h*.36),p,(x-w*.25,y-h*.44))
        poly('#84fcff',(x-w+1,y-h*.33),(x+1,y-h*.26),(x,y-2))
    def bolt(x,y,dx,dy):
        q=[(x,y),(x+dx*.42+5,y+dy*.39),(x+dx*.58-5,y+dy*.55),(x+dx,y+dy)]
        for col,w in [('#1260f0',7),('#28deff',4),('#e2ffff',1.8)]:line(col,w,*q)
    x=-16*hit+12*hurt-5*slam+2*step
    y=-67+2*sin(phase)+4*abs(step)+20*slam+5*hurt+24*death
    for side in (-1,1):
        a=side*17+side*step*15
        lift=10*max(0,side*sin(phase)) if row==1 else 0
        rock(a,-32+12*death,14,17,side>0)
        rock(a-4,-13-lift,18,11,side>0)
        line('#ca8737',3,(a-19,-12-lift),(a+1,-9-lift),(a+11,-13-lift))
    def arm(s):
        ax=x+s*(38+death*14)
        ay=y-10+3*s*step+7*death
        fx=ax+5+s*step*15-hit*(40 if s<0 else 11)+s*9*prep-13*slam+s*16*death
        fy=min(-22,ay+44-79*prep+16*slam-hit*(31 if s<0 else 0))
        rock((ax+fx)/2,(ay+fy)/2,14,18,s>0)
        gem(ax+s*6,ay-8,11,29-18*death,s*11)
        gem(ax+s*16,ay+1,8,22-12*death,s*12)
        rock(ax,ay,23,20,s>0)
        line('#8d461e',6,(ax-19,ay),(ax-3,ay+10),(ax+18,ay+4))
        line('#ffd775',3,(ax-19,ay-1),(ax-3,ay+9),(ax+18,ay+3))
        gem(ax-3,ay+15,6,16)
        rock(fx,fy,21,19,s>0)
        for j in range(3):
            rock(fx-14+j*11,fy+8-abs(j-1)*2,6,10,s>0)
        line('#33eaff',2,(fx-15,fy-6),(fx-6,fy-2),(fx,fy-8),(fx+11,fy-4))
        if (hit>.1 and s<0) or prep or slam:
            bolt(fx-20,fy+6,10,-22);bolt(fx+7,fy-20,13,24)
    arm(-1)
    rock(x,y+21,28,21)
    rock(x,y,39,29)
    for k in (-1,1):
        line('#a7622e',8,(x+k*32,y-15),(x-7,y+6),(x+k*19,y+21))
        line('#ffe590',4,(x+k*32,y-15),(x-7,y+6),(x+k*19,y+21))
    gem(x-9,y+22,13,32)
    bolt(x-7,y-4,-4,20)
    hx=x-10+8*death;hy=y-28+13*death
    rock(hx,hy,23,20)
    poly(ink,(hx-22,hy-2),(hx-5,hy+2),(hx+15,hy-5),(hx+9,hy+11),(hx-15,hy+11))
    for j in (-1,1):
        a=hx-6
        poly('#39deff',(a+j*2,hy+4),(a+j*15,hy),(a+j*11,hy+7),(a+j*4,hy+8))
        line('#f8ffff',2,(a+j*4,hy+5),(a+j*11,hy+3))
    gem(hx-4,hy-1,8,26)
    arm(1)
    if slam:
        for i in range(-3,4):
            bolt(i*21,-4,i*7,-slam*(23+11*sin(i+t)))
    if death:
        for j in range(12):
            q=j*2.4
            rock(sin(q)*(45+death*40),-30-abs(cos(q))*death*60,4,5)
    return im.resize((W,H),Image.Resampling.LANCZOS)
def build():
    base=Image.new('RGBA',(W*8,H*6))
    extra=Image.new('RGBA',(W*16,H*2))
    seq=json.loads(re.search(r'"gbattery":\{"m":(\{.*?\})\}',Path('battle.js').read_text())[1])['r']
    for row,(stride,ids) in enumerate(seq):
        for k,col in enumerate(ids):
            if k%stride==0:base.paste(frame(row,k//stride),(k//stride*W,row*H))
            if col>=0:extra.paste(frame(row,k/stride),(col%16*W,col//16*H))
    for image,suffix in [(base,''),(extra,'_60')]:
        image.save('img/mon/gbattery'+suffix+'.webp',quality=92,method=5)
if __name__=='__main__':build()
