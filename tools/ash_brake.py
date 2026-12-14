"""Rebuild the Ashfront charging crystal boar. Run from repository root with Pillow."""
from PIL import Image, ImageDraw
from math import sin, cos, pi
from pathlib import Path
import json,re

W,H,S=210,115,3
ink='#140e26'
def frame(row,t):
    im=Image.new('RGBA',(W*S,H*S))
    draw=ImageDraw.Draw(im)
    a=t*pi/4
    run=row in (1,3)
    charge=sin(pi*max(0,min(1,(t-1)/5)))**2 if row in (2,3) else 0
    fall=min(1,t/7) if row==5 else 0
    x=110-20*charge+(12*sin(a) if row==4 else 0)
    y=58+sin(a)*(2 if not run else 4)+6*charge
    dx=dy=0
    def p(color,pts,b=0):
        xy=[(round((x+i+dx)*S),round((108+(y+j+dy-108)*(1-.68*fall))*S)) for i,j in pts]
        draw.polygon(xy,color)
        if b:draw.line(xy+[xy[0]],ink,width=b*S,joint='curve')
    # Tufted tail
    w=6*sin(a)
    p('#5a3576',[(43,-6),(65,-17),(73,-28+w),(83,-31+w),(76,-15+w),(49,5)],3)
    p('#cf86ff',[(61,-14),(75,-27+w),(81,-29+w),(74,-20+w)])
    def leg(side,near):
        nonlocal dx
        dx=side*29-(0 if near else 13)
        step=a+pi*(near+(side==1))
        toe=11*cos(step) if run else -side*4*charge
        h=49-(max(0,13*sin(step)) if run else 0)
        h+=58-y
        p('#59366f' if near else '#2f214a',[(-16,4),(12,4),(16,22),(8+toe,h-3),(-11+toe,h-4),(-10,26)],3)
        p('#261e42',[(-11+toe,h-11),(7+toe,h-10),(10+toe,h),(-15+toe,h)],3)
        if near:
            p('#ffae52',[(-11+toe,h-14),(9+toe,h-13),(8+toe,h-9),(-12+toe,h-10)])
            p('#a183bb',[(-13+toe,h-2),(-9+toe,h-9),(-5+toe,h-9),(-8+toe,h-3)])
        dx=0
    for side in (-1,1):leg(side,0)
    p('#382044',[(-53,-13),(-22,-29),(34,-28),(56,-12),(57,13),(37,27),(-14,32),(-47,18)],3)
    for side in (-1,1):leg(side,1)
    # Layered crystal mantle
    for i in range(4):
        dx=40-i*21
        dy=abs(2-i)*6
        p('#51357b',[(-22,-17),(17,-47),(12,-23),(24,-6),(6,13),(-17,5)],3)
        p('#9458cf',[(-19,-18),(15,-44),(5,-24),(19,-9),(-5,-4)])
        p('#f3c8ff',[(-17,-18),(15,-44),(-2,-21)])
        p('#321943',[(5,-24),(22,-6),(6,11),(12,-5)])
        p('#7dffff',[(-6,-7),(3,-15),(1,-7),(-8,2)])
    dx=-39-5*charge
    dy=3*charge+2*sin(a+.7)
    p('#54316d',[(-32,2),(-26,-26),(6,-37),(32,-30),(40,-4),(24,21),(-9,27),(-29,17)],3)
    p('#ae69c9',[(-27,-22),(4,-37),(30,-28),(21,-12),(-23,-2)])
    p('#311d45',[(8,-22),(39,-35),(30,-10),(16,-4)],3)
    p('#f27298',[(15,-19),(34,-30),(26,-14)])
    p('#190b25',[(-28,-11),(7,-23),(1,-6),(-16,0),(-26,-2)],2)
    p('#25ecfc',[(-24,-8),(3,-18),(-6,-6),(-19,-4)])
    p('#e7ffff',[(-22,-8),(-7,-13),(-16,-6)])
    p('#eb9951',[(-30,-12),(-28,-20),(13,-30),(-8,-17)],2)
    p('#fff19c',[(-28,-18),(8,-28),(-20,-17)])
    p('#1a0e29',[(-33,11),(6,10),(-13,26+7*charge),(-31,20)],2)
    p('#e15277',[(-29,17),(-12,17),(-15,23+5*charge)])
    p('#dc7493',[(-39,1),(-23,-1),(-10,9),(-19,16),(-40,13)],3)
    p('#ffb38d',[(-37,2),(-24,1),(-16,7),(-32,5)])
    for i in (-36,-27):p(ink,[(i,5),(i+4,6),(i+3,11),(i-1,10)])
    p('#cc7635',[(-7,10),(-16,17),(-30,20),(-15,27),(2,23),(15,10),(19,-7),(7,5)],3)
    p('#ffe095',[(-5,12),(-16,19),(-26,20),(-14,24),(1,20),(14,8),(17,-3),(7,7)])
    p('#fffcd1',[(-19,20),(0,14),(15,1),(3,16)])
    return im.resize((W,H),Image.Resampling.LANCZOS)
def build():
    base=Image.new('RGBA',(W*8,H*6))
    extra=Image.new('RGBA',(W*19,H*3))
    seq=json.loads(re.search(r'"gbrake":\{"m":(\{.*?\})\}',Path('battle.js').read_text())[1])['r']
    for row,(stride,ids) in enumerate(seq):
        for k,col in enumerate(ids):
            if k%stride==0:base.paste(frame(row,k//stride),(k//stride*W,row*H))
            if col>=0:extra.paste(frame(row,k/stride),(col%19*W,col//19*H))
    for image,suffix in [(base,''),(extra,'_60')]:
        image.save('img/mon/gbrake'+suffix+'.webp',quality=93,method=5)
if __name__=='__main__':build()
