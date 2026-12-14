"""Bake Iron Behemoth's four runtime atlases using Playwright, Chromium and Pillow.
Run in the repository root. Read the tween indices from the actual battle runtime.
"""
import base64
import io
import json
from pathlib import Path
import shutil

from PIL import Image
from playwright.sync_api import sync_playwright

RIG = r"""([cols,rows,poses,compact])=>{
const cv=document.createElement('canvas'),c=cv.getContext('2d')
const w=compact?193:322,h=compact?179:171
cv.width=w*cols*2;cv.height=h*rows*2
const ink='#170f23',ivory='#fff4bf',amber='#ffba36',red='#a93027'
function group(x,y,a,sx,sy,draw){
 c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()
}
function p(fill,d,edge=ink,width=2){
 const shape=new Path2D(d)
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(shape)}
 c.fillStyle=fill;c.fill(shape)
}
function grad(x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function metal(y,h){return grad(0,y,5,y+h,'#e1f3fc','#869eb7','#405076','#24203c','#514464')}
function gold(y,h){return grad(0,y,4,y+h,ivory,'#ffb438','#ba5e28','#693242')}
function glow(x,y,r){
 c.save();c.globalCompositeOperation='lighter'
 const g=c.createRadialGradient(x,y,.1,x,y,r)
 g.addColorStop(0,'#fffadf');g.addColorStop(.28,'#ffba31cb');g.addColorStop(1,'#ff381800')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function horn(x,y,a,s){
 group(x,y,a,s,s,()=>{
  p(grad(-8,-5,9,0,'#71404e','#ffd082','#fffdda','#c08351'),'M-10 2Q-4 -15 -10 -35Q7 -22 10 1L0 6Z')
  p('#99604a','M-8 -31Q-1 -17 -3 -3L-9 0Q-5 -14 -8 -31Z',null)
  p(gold(-6,13),'M-11 -7L12 -3 12 4 0 8 -12 3Z')
 })
}
function gem(x,y,r){
 group(x,y,0,r,r,()=>{
  p('#fb4323','M0 -1L.76 0 0 1 -.76 0Z',ink,.31)
  p('#ffb220','M0 -.98L.64 0 0 .45 -.72 0Z',null)
  p('#fffaca','M0 -.92L-.55 -.04 0 .41Z',null)
 })
}
function plate(x,y,a,s){
 group(x,y,a,s,s,()=>{
  p(gold(-24,43),'M-24 0Q-23 -21 -7 -23Q14 -27 25 -4L18 17 2 26 -20 17Z',ink,3)
  p(metal(-20,41),'M-20 1Q-20 -17 -5 -20Q10 -23 21 -4L14 12 2 21 -16 13Z')
  p('#abc1dc','M-17 -3Q-15 -15 -5 -18L7 -15 -4 -14Z',null)
  p('#1b1b31','M-19 2L0 9 19 -4 13 6 1 17Z',null)
  p('#f29a42','M-17 1L1 8 17 -3 1 12Z',null)
  gem(0,-3,9)
 })
}
function limb(x,y,footX,footY,front,far){
 const dx=footX-x,dy=footY-y,len=Math.hypot(dx,dy)
 group(x,y,-Math.atan2(dx,dy),front?1:.9,len/54,()=>{
  p(grad(-12,0,14,0,'#301727','#81342b','#422139','#271829'),
    front?'M-14 -7Q-26 14 -11 31L-15 51 9 52 15 24 22 0Z':'M-14 -7L-15 18 2 34 -9 51 14 51 21 24 14 -3Z',ink,3)
  p(metal(21,27),'M-14 21L3 25 15 20 12 46 -13 46Z')
  p(gold(23,9),'M-15 21L2 25 16 19 16 26 1 32 -16 28Z')
  p('#9cafc9','M-11 30L-4 33 -10 42Z',null)
 })
 group(footX,footY,0,front?1:.88,1,()=>{
  p(metal(-18,20),'M-21 -1Q-25 -9 -12 -16L11 -17 17 -1Z',ink,3)
  for(let i=0;i<3;i++)group(-16+i*10,-1,0,1,1,()=>{
   p(grad(-5,-5,4,0,ivory,'#c3966f','#503146'),'M-8 0L-2 -10Q4 -11 4 -1Z',ink,1.3)
  })
 })
}
function head(lift,slam,hurt,fall,breath){
 group(-41+hurt*8,-62-lift*.77+slam*12+fall*30+breath,.24*lift/30-.21*slam-.32*fall,1,1,()=>{
  horn(-19,-18,-.34,.9)
  p('#662333','M-30 -17L11 -35 36 -20 29 13 7 28 -28 26 -41 17Z',ink,3)
  p(grad(-7,-23,10,27,'#fe9845','#aa3428','#48172b'),'M-21 -14L13 -31 36 -12 23 -10 31 8 9 24 14 16 -11 21Z',null)
  p('#261227','M-39 12L4 6 -4 24 -34 21Z')
  p('#ea5850','M-35 20Q-18 12 -5 19Z',null)
  p(ivory,'M-24 11L-21 17 -16 10 -12 16 -7 8Z',null)
  p(metal(-8,25),'M-47 4Q-43 -6 -32 -6L-14 2 -17 13 -39 17 -46 13Z')
  p('#181126','M-45 3L-40 1 -37 10 -42 8ZM-33 0L-25 1 -31 9 -34 8Z',null)
  p(metal(-40,37),'M-34 -11L-24 -35 1 -40 18 -31 6 -15 -5 -11 -12 -4 -22 -9Z')
  p(gold(-34,28),'M-34 -11L-26 -34 -19 -35 -25 -16 2 -26 6 -20 -20 -6Z')
  p(ink,'M-23 -6L2 -15 -7 -3 -21 0Z',null)
  p('#fff770','M-20 -5L-5 -10 -12 -4 -19 -3Z',null)
  glow(-14,-6,9)
  horn(-9,-32,.56,1.02)
  p(grad(-21,6,-23,29,ivory,'#ffc471','#834745'),'M-6 15Q-34 25 -41 -8Q-45 25 -17 30L-4 25Z',ink,2.4)
  p('#fffddd','M-40 2Q-33 21 -19 20L-12 17Q-30 20 -40 2Z',null)
  p(gold(3,25),'M-14 13L4 2 10 20 -8 29Z')
  gem(-4,16,7)
 })
}
function frame(row,f){
 const walk=row===1,attack=row===2,skill=row===3
 const t=f*2*Math.PI/(walk?8:6),step=walk?1:0
 const ease=(a,b)=>{let v=Math.min(1,Math.max(0,(f-a)/(b-a)));return v*v*(3-2*v)}
 const pulse=(a,b,d)=>ease(a,b)*(1-ease(b,d))
 const hurt=row===4?pulse(0,1.4,3.3):0,fall=row===5?ease(.25,5):0
 const lift=attack?26*pulse(1,5,8):skill?35*pulse(5,8,11):0
 const slam=attack?pulse(6,8,14):skill?pulse(8.7,11,15):0
 const breath=walk?2.3*Math.cos(t*2):row===0?2.6*Math.sin(t):0
 const chestY=-60-lift*.57+slam*10+fall*33+breath
 const rearY=-53+fall*22+breath*.45
 const impact=attack?pulse(7,8,13):skill?pulse(10,11,15):0
 const striding=(front,far)=>{
  const phase=t+(front?0:Math.PI)+(far?Math.PI:0)
  const x=(front?-9:48)+(far?-13:3)
  limb(x,front?chestY:rearY,x+step*13*Math.cos(phase)-fall*7,
   (far?-6:0)-step*13*Math.max(0,Math.sin(phase))-(front?lift:0),front,far)
 }
 striding(false,true);striding(true,true)
 group(55,rearY,-.15+.18*Math.sin(t),1,1-.6*fall,()=>{
  p('#782f34','M-1 -11Q22 -11 18 14L21 22 12 32 10 19 14 12Q12 -4 -2 -1Z')
 })
 group(13,chestY+.3*(rearY-chestY),Math.atan2(rearY-chestY,60),1,1-.34*fall,()=>{
  p(grad(0,-44,0,29,'#fd9342','#9d312d','#391729','#1c1729'),
   'M-64 4Q-60 -42 -26 -44L36 -32Q72 -20 51 13L26 24 -25 28Z',ink,4)
  for(let k=2;k>=0;k--){
   const x=-8+k*19,y=-35+5*k
   horn(x,y,.62,.75-.12*k)
   plate(x,y+15,.24,.89-.1*k)
  }
  p('#a4322e','M-55 -4L-39 -46 -15 -52 1 -43 -12 -39 9 -29 -1 -26 11 0 -12 -9 -7 8Z')
  p('#ffad45','M-42 -37L-21 -48 -30 -40 -9 -40 -25 -34 -3 -30 -35 -28Z',null)
 })
 striding(false,false)
 plate(46,rearY,-.18,.87-.19*fall)
 head(lift,slam,hurt,fall,breath)
 striding(true,false)
 plate(-6,chestY-5,-.35,1.18-.25*fall)
 if(hurt||impact)glow(-6,chestY-9,8+23*(hurt+impact))
 if(impact>.01){
  group(-19,-1,0,.91,impact,()=>{
   for(let j=0;j<13;j++){
    const x=-66+10*j,hi=(skill?32:17)*(1+.7*Math.sin(13*j+f))
    group(x,0,x*.007,1,1,()=>p(grad(0,-hi,0,0,'#f5311400','#ff9618','#fff5a2'),'M-7 0L0 -'+hi+' 8 0Z',null))
   }
   p('#fffcb4','M-69 0L-50 -6 -15 -2 14 -8 56 0 1 3Z',null)
  })
 }
 if(hurt||fall)for(let k=0;k<8;k++){
  const a=k*2.39
  gem(-17+Math.sin(a)*(44+fall*31),-53+Math.cos(a)*32,2.6)
 }
}
poses.forEach(([r,f],i)=>{
 if(r<0)return
 group(i%cols*w*2,Math.floor(i/cols)*h*2,0,2,2,()=>{
  c.beginPath();c.rect(0,0,w,h);c.clip();c.lineJoin='round'
  const scale=[1.17,.92,.92,.92,1.2,1.19][r]
  group(compact?101:161,compact?159:162,0,scale,scale,()=>frame(r,f))
 })
})
return cv.toDataURL()
}"""

def bake(page, name, cols, rows, poses, compact=False):
    w,h=(193,179) if compact else (322,171)
    url=page.evaluate(RIG,[cols,rows,poses,compact])
    image=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
    image=image.resize((cols*w,rows*h),Image.Resampling.LANCZOS)
    mask=image.getchannel('A')
    for i,pose in enumerate(poses):
        if pose[0]<0:continue
        x,y=i%cols*w,i//cols*h
        l,t,r,b=mask.crop((x,y,x+w,y+h)).point(lambda alpha:255 if alpha>35 else 0).getbbox()
        assert l and t and r<w and b<h, (name,pose,l,t,r,b)
    image.save('img/mon/'+name+'.webp',quality=90)

def motion(row,f):
    return row, f*2 if row in (2,3) else f

def tween(name,compact=False):
    manifest=json.JSONDecoder().raw_decode(Path('battle.js').read_text().split('/*MON60*/')[1])[0]
    result={}
    for row,(sub,indices) in enumerate(manifest[name]['m']['r']):
        for i,k in enumerate(indices):
            if k>=0:
                result[k]=(row+2,i/sub) if compact else motion(row,i/sub)
    return [result[i] for i in range(len(result))]

with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium")) as browser:
        page=browser.new_page()
        bake(page,'bdozer',8,6,[motion(r if f<n else -1,f) for r,n in enumerate([6,8,8,8,4,6]) for f in range(8)])
        bake(page,'bdozer_60',12,3,tween('bdozer'))
        bake(page,'bdozer_16',16,2,[(r,f) for r in (2,3) for f in range(16)],True)
        bake(page,'bdozer_16_60',21,2,tween('bdozer_16',True),True)
