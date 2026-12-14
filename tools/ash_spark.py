"""Rebuild the Spark Wraith and its interpolated frames from repository root (Pillow)."""
from PIL import Image, ImageDraw, ImageFilter
from math import sin, cos, pi
from pathlib import Path
import json,re

W,H,S=204,128,3
ink='#070b2a'
blue='#156bf3'
ice='#96ffff'
white='#f3ffff'

def frame(row,t):
    a=2*pi*t/8
    u=sin(a)
    cast=sin(pi*min(1,max(0,(t-1)/6))) if row in (2,3,4) else 0
    x=100+3*cos(a)-12*cast-(5 if row==1 else 0)
    y=62+(5 if row==0 else 3)*u-4*cast
    body=Image.new('RGBA',(W*S,H*S))
    light=Image.new('RGBA',body.size)
    d,g=ImageDraw.Draw(body),ImageDraw.Draw(light)
    def xy(i,j):
        return (round((x+i)*S),round((y+j)*S))
    def poly(c,*points,b=0):
        q=[xy(*p) for p in points]
        d.polygon(q,c)
        if b:d.line(q+[q[0]],ink,b*S,joint='curve')
    def glow(i,j,r):
        g.ellipse([xy(i-r,j-r),xy(i+r,j+r)],(0,193,255,190))
    def gem(i,j,r):
        poly('#0963cd',(i-r,j),(i,j-1.6*r),(i+r,j),(i,j+1.6*r),b=2)
        poly(ice,(i-r*.8,j),(i,j-1.3*r),(i+r*.6,j),(i,j+r))
        poly(white,(i-r*.5,j),(i,j-r),(i,j+.3*r))
    # Three tapered streams, rippling independently behind the face.
    for k in (2,1,0):
        def ribbon(c,width,offset):
            path=[]
            for n in range(25):
                f=n/24
                xx=-10+f*(89+9*sin(a+k)-k*10)
                yy=12+9*k+(8+5*f)*sin(2*pi*f-a+k)-f*19
                path.append((xx,yy+(1-f)**.65*offset,(1-f)**.65*width))
            poly(c,*[(i,j-r) for i,j,r in path],*[(i,j+r) for i,j,r in path[::-1]])
        ribbon(ink,21,0)
        ribbon('#2434a7',18,0)
        ribbon('#008ef1',14,3)
        ribbon('#16e6fa',9,5)
        ribbon('#ceffff',3,8)
    # Backlit hood and curved mantle.
    poly('#172359',(-46,8),(-44,-19),(-25,-39),(2,-43),(26,-31),(34,-14),(51,-18),(38,-1),(54,4),(27,15),(12,34),(-15,40),(-37,28),b=3)
    poly('#445ec4',(-43,-14),(-25,-36),(2,-40),(22,-30),(32,-9),(13,-25),(-12,-27))
    poly('#94d7ff',(-29,-30),(-22,-36),(3,-39),(18,-30),(-3,-34))
    poly('#344098',(9,-18),(30,-6),(45,-12),(22,7),(39,7),(13,22))
    poly('#09122e',(-44,-8),(-28,-26),(-8,-25),(12,-9),(6,12),(-16,28),(-38,20),b=3)
    # Crown of stormglass.
    for side in (-1,1):
        def mirror(c,*ps,b=0):
            poly(c,*[(-20+side*i,j) for i,j in ps],b=b)
        mirror('#844025',(0,-12),(20,-30),(37,-45),(32,-22),(16,-3),(0,0),b=2)
        mirror('#ffb438',(1,-11),(35,-42),(25,-23),(20,-16),(5,-4))
        mirror('#ffefa7',(3,-11),(34,-41),(25,-28))
        mirror('#fadc79',(3,-2),(26,-19),(17,-9))
        # Narrow the eyes on one idle beat.
        h=1-.85*max(0,1-abs(t-4)*3) if row==0 else 1
        mirror('#008fff',(3,5),(21,5-11*h),(17,5+5*h),(6,5+6*h))
        mirror(ice,(4,5),(19,5-8*h),(15,5+3*h),(7,5+4*h))
        mirror(white,(5,5),(16,5-4*h),(12,5+2*h))
    poly('#f5a132',(-32,-22),(-20,-48),(-7,-22),(-20,0),b=2)
    gem(-20,-22,9)
    # Layered golden collar and near shoulder.
    poly('#874020',(-40,16),(-18,24),(16,9),(38,6),(15,28),(-15,39),b=2)
    poly('#ffd663',(-38,17),(-17,25),(35,8),(20,18),(-17,30))
    poly('#fff7ab',(-18,25),(28,11),(-11,26))
    gem(-15,31,6)
    # Crackling focus moves forward as the spell fires.
    xx=-52-12*cast
    yy=17+4*cos(a)-10*cast
    r=7+2*u+5*cast
    glow(xx,yy,r+4)
    for k in range(3):
        q=a+k*2*pi/3
        i,j=xx+cos(q)*r,yy+sin(q)*r
        poly(blue,(i,j),(i+6*cos(q),j+7*sin(q)),(xx,yy))
    for c,f in [(blue,1),('#19eeff',.78),(white,.52)]:
        d.ellipse([xy(xx-r*f,yy-r*f),xy(xx+r*f,yy+r*f)],c)
    for k in range(3):
        i=xx-11+8*k
        j=yy+r+1-3*sin(k)
        poly('#313688',(i-5,j-4),(i+2,j),(i+8,j+1),(i+3,j+7),(i-1,j+6),b=2)
        poly(ice,(i-5,j-4),(i+2,j),(i+4,j+3))
    if cast>.2:
        for k in range([0,0,1,2,3,0][row]):
            path=[xy(xx+(10-x-xx)*n/6,yy+(k-(row-2)/2)*n*4+5*sin(n*3.4+t*4)) for n in range(7)]
            for c,w in [(blue,7),(ice,4),(white,2)]:
                d.line(path,c,w*S,joint='curve')
    for k in range(4):
        i=43+k*11+6*sin(a+k)
        j=-15+9*k+9*cos(a+k)
        poly(ice,(i-3,j),(i,j-6),(i+2,j),(i,j+6))
    # Check every source cell before the glow falloff and antialias filtering.
    l,top,right,bottom=body.getbbox()
    assert min(l,top,W*S-right,H*S-bottom)>=S,(row,t,body.getbbox())
    out=Image.alpha_composite(light.filter(ImageFilter.GaussianBlur(4*S)),body)
    tile=out.resize((W,H),Image.Resampling.LANCZOS)
    ImageDraw.Draw(tile).rectangle((0,0,W-1,H-1),outline=(0,0,0,0))
    return tile

def build():
    meta=json.loads(re.search(r'"gspark":\{"m":(\{.*?\})\}',Path('battle.js').read_text())[1])
    c=meta['c']
    base=Image.new('RGBA',(8*W,6*H))
    extra=Image.new('RGBA',(c*W,3*H))
    for row,(stride,seq) in enumerate(meta['r']):
        for k,col in enumerate(seq):
            if k%stride==0:base.paste(frame(row,k//stride),(k//stride*W,row*H))
            if col>=0:extra.paste(frame(row,k/stride),(col%c*W,col//c*H))
    for image,suffix in [(base,''),(extra,'_60')]:
        image.save('img/mon/gspark'+suffix+'.webp',quality=94,method=5)
if __name__=='__main__':build()
