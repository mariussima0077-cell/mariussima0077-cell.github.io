#!/usr/bin/env python3
"""v16-409 SERVER RAID – Marius' pictures (img/sheets/raid/*.png) → img/raid/*.webp
green background removed with the World Boss key() (tools/wb_v2.py)."""
import os,sys,numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0,os.path.dirname(__file__))
_src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'wb_v2.py')).read().split('\nout = {}')[0]
exec(_src)
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
S='img/sheets/raid/';O='img/raid/'
def cut(name,maxside,q=88):
    im=Image.open(S+name+'.png');a=key(im)
    A=a[...,3]>20;lab,n=ndimage.label(A)
    if n:  # drop tiny specks
        sz=ndimage.sum(A,lab,range(1,n+1));keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>200]);a[~keep&(a[...,3]>0)]=0
    o=Image.fromarray(a);bb=o.getbbox();o=o.crop(bb)
    k=min(1,maxside/max(o.size));o=o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS)
    o.save(O+name+'.webp',quality=q);print(name,o.size)
for n,m in [('wpn_A',512),('wpn_B',512),('boss_A',640),('boss_B',640),('stone',256),('title',1000)]:cut(n,m)
# page background + battle arena (no transparency)
im=Image.open(S+'bg.png').convert('RGB');k=1024/im.width;im=im.resize((1024,round(im.height*k)),Image.LANCZOS);im.save(O+'raid_bg.webp',quality=82);print('bg',im.size)
im=Image.open(S+'arena.png').convert('RGB');W,H=im.size;t=1024/1536
if W/H>t:nw=round(H*t);im=im.crop(((W-nw)//2,0,(W-nw)//2+nw,H))
else:nh=round(W/t);im=im.crop((0,0,W,nh))
im=im.resize((1024,1536),Image.LANCZOS);im.save(O+'raid_arena.webp',quality=82);print('arena',im.size)
# Battle Hub card: the banner band between the black margins → 1100x250
im=Image.open(S+'card.png').convert('RGB');a=np.asarray(im).astype(int);rows=np.where(a.max(2).max(1)>40)[0];cols=np.where(a.max(2).max(0)>40)[0]
im=im.crop((cols[0],rows[0],cols[-1]+1,rows[-1]+1)).resize((1100,250),Image.LANCZOS)
m=Image.new('L',im.size,255);im=im.convert('RGBA');im.putalpha(m);im.save(O+'m_raid.webp',quality=88);print('card',im.size)
