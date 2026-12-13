"""Bake the Glaring Eye into the three existing Raidshift monster layouts.

Run in the repository root with Chromium on PATH, Playwright and Pillow.
"""
import base64
import io
import shutil
from playwright.sync_api import sync_playwright
from PIL import Image

RIG = r"""([cols,rows,poses])=>{
 const canvas=document.createElement('canvas'), c=canvas.getContext('2d')
 canvas.width=cols*480;canvas.height=rows*306
 const ink='#160f32',gold='#ffd46d',ice='#7bffff'
 function group(x,y,a,sx,sy,draw){
  c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()
 }
 function p(fill,d,edge=ink,width=2){
  const shape=new Path2D(d)
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(shape)}
  c.fillStyle=fill;c.fill(shape)
 }
 function ramp(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function ball(x,y,r,...colors){
  const g=c.createRadialGradient(x-.16*r,y-.23*r,0,x,y,r)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function glow(x,y,r){
  c.save();c.globalCompositeOperation='lighter'
  ball(x,y,r,'#f3ffffeb','#36dbffa0','#6844ff00');c.restore()
 }
 function jewel(x,y,w,h,ang=0){
  group(x,y,ang,w,h,()=>{
   p('#312298','M0 -1L1 0 0 1 -1 0Z',gold,.21)
   p(ice,'M0 -1L.56 0 0 .76 -1 0Z',null)
   p('#4292ff','M0 -.8L.75 0 0 .76Z',null)
   p('white','M0 -.95L0 -.2 -.6 0Z',null)
  })
 }
 function wing(flap,split){
  for(let n=3;n>=0;n--){
   group(0,0,-.27+n*.31+flap*(.36+.055*n)+split*.25,1-n*.125,1-n*.065,()=>{
    p(ramp(0,5,75,-12,'#2f165f','#7042ac','#cc70ff','#65edff'),
      'M0 2Q18 -21 44 -14Q58 -13 77 -23Q61 10 29 11L33 14Q14 15 0 2Z',ink,3)
    p('#472b93','M7 3Q40 6 72 -18Q53 5 28 7Z',null)
    p('#ebdaff','M12 -7Q29 -17 45 -13Q60 -12 74 -20L61 -12Q55 -10 39 -10Z',null)
    p('#6eeaff','M34 0L45 -5 61 -9 48 -3Z',null)
   })
  }
  p(ramp(0,-20,0,20,'#fff8bc','#eba037','#92394e'),
    'M-2 -3Q12 -30 39 -24L28 -13 36 -13 23 0 29 0 8 15Z')
  p('#442268','M4 -2Q14 -21 31 -21L16 -8 24 -9 8 6Z',null)
  jewel(14,-9,4,8,.78)
 }
 function frame(row,f){
  const phase=2*Math.PI*f/(row===0?6:8),flap=Math.sin(phase)
  const hurt=row===4?Math.sin(f*Math.PI/3):0,dead=row===5?f/5:0
  const fire=row===2||row===3,skill=row===3
  const cast=fire?Math.sin(Math.PI*f/7):0
  const x=120+hurt*8+(fire?6*Math.sin(f*1.6)*cast:0)
  const y=77+4*Math.cos(phase)+dead*32
  const tilt=.05*flap-.22*hurt-.92*dead+(row===1?-.13:0)
  const gone=dead*dead
  group(x,y,tilt,1-.45*gone,.9-.42*gone,()=>{
   c.globalAlpha=1-.86*gone
   for(const s of [-1,1]){
    group(s*(20+gone*12),-2+gone*14,0,s*(s===-1?.89:1),1,()=>wing(flap*(1-.5*cast),dead))
   }
   for(const s of [-1,1])group(s*11,25,-.28*s+.13*flap,s,1,()=>{
    p('#5c338e','M-5 0Q-7 12 0 24L9 5Z')
    p('#ebc375','M-3 0L0 19 5 6Z',null)
   })
   jewel(0,41,7,15,.1*flap)
   ball(0,0,37,'#d7c5ff','#8564db','#33196d',ink,ink)
   for(const s of [-1,1])group(0,0,0,s,1,()=>{
    p(ramp(0,-40,15,32,'#fffaba','#ffac45','#8d2b48','#ffe07d'),
      'M1 -20L14 -33 32 -46 31 -29 39 -32 35 -17Q50 11 22 31L7 38 1 32Q39 7 28 -12Z')
    p('#301c60','M10 -21L28 -39 21 -20Z',null)
    jewel(34,-1,6,11,.17)
   })
   group(-8,2,.05,1,1-.42*hurt-.8*gone,()=>{
    p('#392056','M-29 -17Q1 -20 31 -13Q27 18 -1 22Q-27 21 -29 -17Z')
    p(ramp(0,-16,0,19,'#7040b6','#ecedff','#76edff'),
      'M-28 -13Q-5 -15 29 -12Q19 17 -1 18Q-22 16 -28 -13Z')
    ball(-7,1,16,ice,'#27dbff','#1378d9','#261579')
    p(ink,'M-9 -12Q-19 0 -9 14Q0 0 -9 -12Z',null)
    ball(-13,-6,4,'white','white');ball(-3,6,2,'white',ice)
   })
   p(ramp(0,-38,0,-6,'#ffeeb1','#bf7137','#ffdb71'),
    'M-33 -20L-12 -32 -6 -49 5 -34 30 -25 23 -18 -7 -5Z')
   p('#492983','M-31 -20L-5 -32 26 -24 -7 -11Z',null)
   jewel(-6,-27,8,15)
   if(fire)glow(-15,2,cast*29+.1)
  })
  if(fire&&f>0&&f<7){
   const extent=Math.min(1,f*.52),width=(skill?46:10)*Math.pow(cast,.8)+1
   const len=x-20
   group(x-16,y+2,0,extent*len/100,width,()=>{
    p(ramp(-100,0,0,0,'#8055ff00','#895affbe','#67ffff'),
      'M0 0L-100 -1 -91 -.3 -100 .18 -89 .3 -100 1Z',null)
    p('#caffff','M0 0L-98 -.34 -81 0 -100 .36Z',null)
   })
   if(skill)group(x-27,y,0,.48,1,()=>{
    c.beginPath();c.arc(0,0,38*cast,0,Math.PI*2)
    c.strokeStyle=ice;c.lineWidth=2;c.stroke()
   })
  }
  if(hurt||dead)for(let k=0;k<8;k++){
   let a=k*2.4,r=23+dead*64+hurt*13
   jewel(x+Math.cos(a)*r,74+Math.sin(a)*r*.69,3,7,a+f)
  }
 }
 poses.forEach(([r,f],i)=>{if(r<0)return;
  group((i%cols)*480,Math.floor(i/cols)*306,0,2,2,()=>{
   c.beginPath();c.rect(0,0,240,153);c.clip();c.lineJoin='round';frame(r,f)
  })
 })
 return canvas.toDataURL()
}"""

def bake(page, name, cols, rows, poses):
    url=page.evaluate(RIG,[cols,rows,poses])
    image=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
    image=image.resize((cols*240,rows*153),Image.Resampling.LANCZOS)
    for i,pose in enumerate(poses):
        if pose[0]<0:continue
        x,y=i%cols*240,i//cols*153
        mask=image.getchannel('A').crop((x,y,x+240,y+153))
        l,t,r,b=mask.point(lambda alpha:255 if alpha>35 else 0).getbbox()
        assert l and t and r<240 and b<153, (name,pose,l,t,r,b)
    image.save('img/mon/'+name+'.webp',quality=90)

with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium")) as browser:
        page=browser.new_page()
        extra=[(r,k/3) for r,n in enumerate([6,8]) for k in range(n*3) if k%3]
        extra+=[(2,f+.5) for f in range(6)]+[(3,3.5),(5,.5)]
        bake(page,'gdrone',8,6,[(r if f<n else -1,f) for r,n in enumerate([6,8,8,8,4,6]) for f in range(8)])
        bake(page,'gdrone_60',17,3,extra)
        bake(page,'v3_gdrone-attack',5,8,[(2,k/5) for k in range(36)])
