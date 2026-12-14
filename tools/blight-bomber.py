"""Bake the Blight Bomber into the three existing Raidshift monster layouts.

Run in the repository root with Chromium on PATH, Playwright and Pillow.
"""
import base64
import io
import shutil
from playwright.sync_api import sync_playwright
from PIL import Image

RIG = r"""([cols,rows,poses])=>{
 const canvas=document.createElement('canvas'), c=canvas.getContext('2d')
 canvas.width=cols*658;canvas.height=rows*284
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
 function bulb(x,y,s,a){
  group(x,y,a,s,s,()=>{
   p('#294955','M-5 13L-24 -2L-10 -1L4 -21L11 1L23 -4L10 15Z')
   ball(0,-5,18,'#ffffcd','#eeff56','#7cde19','#29923a','#184941',ink)
   p('#eaffbd','M-13 -6Q-10 -20 3 -19Q-7 -16 -13 -6',null)
   p('#22575c','M-20 1L-5 7L0 0L6 8L20 2L8 16L-6 15Z')
   p('#a8ce37','M-18 3L-5 9L0 2L5 10L0 6L-4 12Z',null)
  })
 }
 function leg(x,y,a,hind){
  group(x,y,a,hind?1.12:.85,1,()=>{
   p(ramp(4,-36,10,-3,'#ce85ef','#7642af','#44216e','#1c193e'),
    'M-14 -8Q-29 -44 3 -46Q28 -46 18 -13L12 -7L23 -1L-29 -1Q-32 -9 -14 -8Z',ink,4)
   p('#9d61cc','M-11 -16Q-24 -35 2 -43Q-16 -32 -11 -16Z',null)
   for(let j=0;j<3;j++)group(-27+j*10,-1,0,1,1,()=>{
    p('#fff4bd','M-6 1Q-3 -8 6 -7L6 0Z')
   })
  })
 }
 function frame(row,f){
  const ph=2*Math.PI*f/(row===0?6:8),walk=row===1,magic=row===3
  const hit=row===4?Math.sin(f*Math.PI/3):0,dead=row===5?f/5:0
  const cast=row===2||magic?Math.sin(Math.PI*f/7):0
  const spit=cast*Math.exp(-((f-4.2)**2)/.8)
  const stride=walk?Math.sin(ph):0,breath=Math.sin(ph)
  const x=165+hit*12+cast*9-spit*22,y=85+(walk?-7*Math.abs(stride):3*breath)+dead*21
  function foot(s,back){
   const t=s*(back?-1:1)
   leg(165+(back?41:-33)+s*12+stride*t*14,133-(s<0?6:0)-Math.max(0,t*(walk?Math.cos(ph):0))*13,
    .08*stride*t,back)
  }
  c.globalAlpha=1-.91*dead**3
  foot(-1,true);foot(-1,false)
  group(x,y,.10*stride-.18*hit-.14*cast+.29*spit,1+.12*dead,1-dead*.54,()=>{
   p(ramp(20,-40,30,39,'#cc8def','#9d51bf','#552879','#251634'),
     'M-49 -1Q-38 -53 21 -49Q59 -47 68 -11Q92 -8 98 -24Q110 9 73 19Q43 45 -36 32Z',ink,4)
   p('#ffaa65','M-44 4Q-4 29 41 13Q17 40 -37 29Z')
   for(const [u,v,s] of [[48,-28,.96],[22,-40,1.42],[-3,-36,.85],[65,-12,.6]]){
    bulb(u,v,s*(1+.07*breath+.12*cast),u*.009+.08*breath)
   }
   for(const [u,v,r] of [[17,-12,5],[31,-14,3],[37,-3,6],[59,-4,3],[21,1,3]])
    ball(u,v,r,'#ffd9fc','#d182ed','#8740ba')
   group(-29,-4,.09*breath-.18*cast,1,1,()=>{
    p(ramp(-7,-55,0,19,'#e3acfa','#a65cce','#682c92','#403062'),
      'M-45 0Q-48 -15 -31 -22L-35 -51L-10 -39Q1 -45 15 -37L38 -52L30 -21Q48 -8 29 12L-9 24Q-43 24 -45 0Z',ink,4)
    p('#402455','M-41 -1Q-14 3 19 -7Q4 16 -34 11Z')
    group(0,0,0,1,1+1.1*cast,()=>{
     p('#230e31','M-43 0Q-8 6 21 -8Q21 23 -18 19Q-39 18 -43 0Z')
     p('#e3587d','M-30 13Q-17 5 7 11Q-8 21 -30 13Z',null)
     p('#ffcb75','M-43 5Q-16 29 23 0Q16 25 -15 24Q-43 21 -43 5Z')
    })
    p('#fff1cd','M-35 1L-29 12L-24 2ZM-4 0L3 13L9 -4Z')
    for(const s of [-1,1])group(s<0?-27:0,-20,s<0?-.3:.3,s<0?.65:1,1-.75*hit-.88*dead,()=>{
     ball(0,0,16,'#f8ff79','#bcff40','#77d128','#341247',ink)
     p('#231531','M-5 -11Q-14 1 -5 11Q4 0 -5 -11Z',null)
     ball(-9,-5,3,'white','white')
    })
    p('#d692f4','M-35 -46L-15 -28L33 -46L15 -27L-14 -18L-29 -30Z',ink,3)
    p('#ffe99e','M-2 -26L30 -44L18 -32Z',null)
   })
  })
  foot(1,true);foot(1,false)
  if(cast>.03){
   const power=magic?1:.73, t=Math.max(0,(f-3)/4)
   const bx=x-72-75*t,by=y-4-36*Math.sin(Math.PI*t)
   const size=(t?1:cast)*power*(1-.83*t**4)
   for(let k=4;k>=0;k--){
    const r=size*18/(1+.53*k)
    ball(bx+k*9*t,by+9*Math.sin(k*2)*t,r,'#fffff8','#f4ff4e','#91ec12','#2caf57','#123937')
   }
   ball(bx,by,31*size,'#f5ffb6aa','#caff4155','#c6ff3600')
   for(let j=0;j<7;j++){
    const a=ph+j*2.7
    ball(bx+Math.cos(a)*24*size,by+Math.sin(a)*24*size,3.8*size,'#fffada','#95fa17','#2c9c24')
   }
  }
  if(hit||dead)for(let k=0;k<8;k++){
   let a=k*2.4,r=29+dead*51+hit*12
   ball(x+Math.cos(a)*r,74+Math.sin(a)*r*.69,4,'#ffff8e','#67ed21','#3f6013')
  }
 }
 poses.forEach(([r,f],i)=>{if(r<0)return;
  group((i%cols)*658,Math.floor(i/cols)*284,0,2,2,()=>{
   c.beginPath();c.rect(0,0,329,142);c.clip();c.lineJoin='round';frame(r,f)
  })
 })
 return canvas.toDataURL()
}"""
def bake(page, name, cols, rows, poses):
    url=page.evaluate(RIG,[cols,rows,poses])
    image=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
    image=image.resize((cols*329,rows*142),Image.Resampling.LANCZOS)
    for i,pose in enumerate(poses):
        if pose[0]<0:continue
        x,y=i%cols*329,i//cols*142
        mask=image.getchannel('A').crop((x,y,x+329,y+142))
        l,t,r,b=mask.point(lambda alpha:255 if alpha>35 else 0).getbbox()
        assert l and t and r<329 and b<142, (name,pose,l,t,r,b)
    image.save('img/mon/'+name+'.webp',quality=90)

with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium")) as browser:
        page=browser.new_page()
        extra=[(r,k/3) for r,n in enumerate([6,8]) for k in range(n*3) if k%3]
        extra+=[(2,4.5),(2,6.5),(3,.5),(3,4.5),(5,.5)]
        bake(page,'gcan',8,6,[(r if f<n else -1,f) for r,n in enumerate([6,8,8,8,4,6]) for f in range(8)])
        bake(page,'gcan_60',12,3,extra)
        bake(page,'v3_gcan-skill',5,9,[(3,k*7/41) for k in range(42)])
