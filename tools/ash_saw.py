"""Rebuild Ashfront's volcanic saw fiend. Requires Pillow. Run from repository root."""
from PIL import Image, ImageDraw
from math import sin, cos, pi
import json,re
from pathlib import Path

W,H,S=218,151,3
DARK='#100b1f'
def frame(row,t):
    im=Image.new('RGBA',(W*S,H*S))
    d=ImageDraw.Draw(im)
    beat=t*2*pi/(6 if row==0 else 8)
    lunge=sin(pi*max(0,min(1,(t-1)/5)))**2 if row==2 else (1 if row==3 else 0)
    fall=max(0,(t-1)/4) if row==5 else 0
    x=109-24*lunge+(12*sin(beat) if row==4 else 0)
    y=75+3*sin(beat)+43*fall
    scale=[1,.89,.89,.88,1,.97][row]*(1-.65*fall)
    def points(coords,a=0):
        return [(round((x+scale*(i*cos(a)-j*sin(a)))*S),round((y+scale*(i*sin(a)+j*cos(a)))*S)) for i,j in coords]
    def p(col,coords,a=0,b=0):
        xy=points(coords,a)
        d.polygon(xy,col)
        if b:d.line(xy+[xy[0]],DARK,width=b*S,joint='curve')
    def oval(col,cx,cy,rx,ry):
        d.ellipse(points([(cx-rx,cy-ry),(cx+rx,cy+ry)]),col)
    if row in (1,2,3):
        for j in range(7):
            h=-41+j*13+3*sin(beat+j)
            length=76+14*sin(j*9+beat)+20*lunge
            p('#ff4218',[(30,h-7),(length,h-6),(31,h+5)])
            p('#ffc435',[(30,h-4),(length-8,h-6),(28,h+2)])
    oval(DARK,0,0,55,55)
    oval('#fc4918',0,0,52,52)
    oval('#ffbc44',0,0,49,49)
    for i in range(10):
        a=i*pi/5+beat*[.1,.4,.5,.5,.12,.1][row]-.09
        p('#292039',[(-17,-44),(-14,-55),(7,-67),(14,-46),(4,-37)],a,3)
        p('#746797',[(-16,-45),(-13,-54),(6,-65),(-5,-48)],a)
        p('#c3b4e1',[(-13,-54),(6,-65),(-5,-55)],a)
        p('#43375e',[(6,-65),(10,-48),(-5,-48)],a)
        p('#ff853c',[(-4,-46),(6,-57),(1,-45),(-5,-42)],a)
    oval(DARK,0,0,45,45)
    oval('#453754',-3,-4,40,39)
    oval('#21162e',0,6,40,34)
    # Forward brow, swept horns, basalt cheek plates.
    for side in (-1,1):
        def z(col,pts,b=0):
            p(col,[(-7+side*i,j) for i,j in pts],0,b)
        z('#6c3022',[(15,-29),(33,-36),(46,-53),(44,-29),(32,-13),(16,-11)],3)
        z('#ef9836',[(15,-29),(34,-35),(45,-51),(39,-31),(23,-19)])
        z('#ffe696',[(16,-29),(34,-35),(44,-49),(35,-32)])
        z('#716289',[(1,-8),(15,-31),(35,-26),(27,-16),(9,-4)],2)
        z('#c7bedc',[(13,-27),(30,-26),(13,-23),(3,-12)])
        z('#110b20',[(0,0),(31,-18),(32,-1),(17,12),(3,7)],2)
        z('#ff3d0c',[(1,0),(28,-13),(24,3),(12,7),(4,5)])
        z('#ffca26',[(4,0),(25,-10),(21,1),(12,5)])
        z('#fffad1',[(6,0),(21,-6),(16,1),(12,3)])
        z('#574866',[(21,10),(40,-4),(33,16),(21,25)],2)
        z('#ac96b9',[(21,10),(40,-4),(32,7)])
    p('#21162c',[(-20,-26),(-7,-44),(6,-26),(-7,-5)],0,2)
    p('#ff7620',[(-15,-26),(-7,-39),(1,-26),(-7,-13)])
    p('#fff4ab',[(-10,-26),(-7,-33),(-4,-26),(-7,-19)])
    jaw=9+9*lunge+2*sin(beat)
    p('#0e0816',[(-34,9),(-8,16),(19,9),(10,18+jaw),(-7,24+jaw),(-23,19+jaw)],0,2)
    p('#f14b1a',[(-23,18+jaw),(-9,18),(10,18+jaw),(-8,22+jaw)])
    for i in range(6):
        X=-31+8*i
        Y=11+4*sin(i*pi/5)
        p('#ffe4ad',[(X,Y),(X+7,Y+1),(X+3,Y+(15 if i in (0,5) else 7))])
    if row==5:
        for i in range(15):
            a=i*2.4
            r=(40+fall*138)*(1 if i%2 else .75)
            xx=r*cos(a)
            yy=r*sin(a)*.5-105*fall
            p('#fa6415' if i%2 else '#645577',[(xx-7,yy),(xx+6,yy-10),(xx+9,yy+7)],0,2)
    return im.resize((W,H),Image.Resampling.LANCZOS)
def build():
    base=Image.new('RGBA',(W*8,H*6))
    extra=Image.new('RGBA',(W*18,H*2))
    seq=json.loads(re.search(r'"gsaw":\{"m":(\{.*?\})\}',Path('battle.js').read_text())[1])['r']
    for row,(stride,ids) in enumerate(seq):
        for k,col in enumerate(ids):
            if k%stride==0:base.paste(frame(row,k//stride),(k//stride*W,row*H))
            if col>=0:extra.paste(frame(row,k/stride),(col%18*W,col//18*H))
    for image,suffix in [(base,''),(extra,'_60')]:
        image.save('img/mon/gsaw'+suffix+'.webp',quality=93,method=5)
if __name__=='__main__':build()
