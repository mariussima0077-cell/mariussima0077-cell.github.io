"""Bake the Cinder Golem rig into the legacy battle and Forge atlas layouts.
Run from the repository root with Python, Playwright, Pillow and Chromium.
"""
import base64, io, shutil
from playwright.sync_api import sync_playwright
from PIL import Image

rig = r"""([cols,rows,scale,poses])=>{
const cv=document.createElement('canvas'),c=cv.getContext('2d')
cv.width=196*cols*scale;cv.height=238*rows*scale
const ink='#170f24',gold=['#fff5b1','#ffbc47','#b45724','#61252b'],rock=['#b5c5e0','#68799a','#3e4666','#27233f'],fire=['#fffceb','#ffe544','#ff8017','#ab1922']
function poly(fill,pts,edge=ink,w=1.6){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath()
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 c.fillStyle=fill;c.fill()
}
function group(x,y,a,sx,sy,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()}
function light(x,y,r,m=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffebe');g.addColorStop(.28,'#ffb211bb');g.addColorStop(1,'#ff410000')
 c.save();c.globalAlpha=m;c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function stone(x,y,w,h,a=0,p=rock){group(x,y,a,w/20,h/20,()=>{
 poly(p[3],[-19,-10,-10,-18,8,-20,19,-9,17,11,8,19,-11,17,-20,6],ink,4)
 poly(p[1],[-19,-10,-10,-18,8,-20,19,-9,9,1,-9,8,-20,6],null)
 poly(p[2],[-20,6,-9,-5,10,-10,9,11,-11,17],null)
 poly(p[0],[-19,-10,-10,-18,8,-20,-7,-15],null)
 poly(p[1],[-20,6,-10,1,7,-4,-10,5,-11,17],null)
 poly('#150d233f',[10,-10,19,-9,17,11,12,4],null)
 poly('#ff7234',[18,-8,17,10,14,13],null)
})}
function gem(x,y,w,h,p=fire){group(x,y,0,w,h,()=>{
 poly(p[3],[0,-1,1,0,0,1,-1,0],ink,.22)
 poly(p[1],[0,-1,.6,-.4,0,.7,-1,0],null)
 poly(p[2],[0,-.8,.85,0,0,.9],null)
 poly(p[0],[0,-.95,.15,-.2,-.4,.15,-.8,0],null)
})}
function spike(x,y,a,h){group(x,y,a,h/40,h/40,()=>{
 poly(rock[3],[-11,1,-7,-22,5,-41,11,-11,8,1])
 poly(rock[1],[-11,1,-7,-22,5,-41,-2,-18,-2,-1],null)
 poly('#ffbb50',[-7,-22,5,-41,0,-29,-2,-20,2,-14,-4,-9,0,-14],null)
})}
function fist(x,y,a,z){
 group(x,y,a,z,z,()=>{
 stone(0,0,24,29,.05)
 stone(0,-14,26,10,.05,gold)
 stone(0,-11,26,7,.05)
 gem(0,-13,6,9)
 stone(0,7,23,17,0)
 for(let n=0;n<3;n++)stone(-15+n*15,18-Math.abs(n-1)*3,8.6,11,.05)
 stone(-18,1,9,13,.4)
 poly('#ff6518',[-9,9,-2,0,1,4,10,-2,0,9,-3,5],null)
 })
}
function draw(row,f){
 const t=f*Math.PI/3,b=Math.sin(t),pick=v=>{let k=Math.floor(f);return v[k]+(v[(k+1)%6]-v[k])*(f-k)}
 const slam=row===3,hit=row===2,walk=row===6
 const dy=slam?pick([0,-6,-10,22,18,11]):hit?pick([0,-7,14,20,8,0]):row===4?pick([9,5,0,-2,-1,0]):b*4
 const dx=hit?pick([0,8,-5,-5,-5,0]):row===4?pick([9,6,3,0,0,0]):0
 const pow=slam?pick([0,.6,1,.7,.5,.3]):.23+.14*b
 for(const s of [-1,1]){
 const stride=walk?s*17*b:0,lift=walk?Math.max(0,Math.cos(t)*s)*14:0
 group(98+s*34+stride,198-lift,0,s,1,()=>{
 stone(0,-25,19,29,-.15);stone(1,-10,21,17,.15,gold);stone(4,-11,21,13,.15)
 gem(6,-14,5,7);stone(1,11,23,17)
 for(let n=-1;n<=1;n++)stone(1+n*15,20,9,10,-.1)
 })
 }
 group(98+dx,104+dy,hit?pick([0,.14,-.16,-.16,-.05,0]):0,1,1,()=>{
 stone(0,40,36,32);stone(0,54,38,10,0,gold);gem(-6,53,9,13)
 for(const s of [-1,1]){
 group(0,0,0,s,1,()=>{
 spike(34,-28,.5,46);spike(45,-25,.89,40)
 stone(49,1,20,36,-.45)
 stone(47,-13,28,27,-.28,gold);stone(49,-17,27,25,-.28)
 gem(51,-19,8,15,gold);gem(51,-19,5,10)
 })
 }
 stone(-2,-2,43,43);stone(-4,10,34,32,0,gold);stone(-4,7,30,30)
 for(let i=0;i<8;i++)group(-5,9,i*Math.PI/4,1,1,()=>gem(0,-19,3,7))
 gem(-5,9,15,19,gold);gem(-5,9,11,15)
 light(-5,9,24+pow*24,.6+pow*.35)
 group(-7,-37,0,1,1,()=>{
 stone(0,0,25,26);stone(0,11,16,13,0,gold)
 poly(ink,[-21,-9,0,-2,21,-10,13,9,0,18,-15,8])
 for(const s of [-1,1])group(0,0,0,s,1,()=>{
 spike(18,-6,.34,31)
 poly(gold[1],[0,-1,22,-13,18,-6,0,3])
 poly('#fffbb5',[3,4,15,-2,10,5,4,7],null);light(9,3,11)
 })
 gem(0,-12,9,18,gold);gem(0,-12,5,12)
 })
 })
 for(const s of [-1,1]){
 const front=s===-1
 let x=98+s*(59+2*b),y=147+dy*.7,a=s*-.18,z=1
 if(slam){x=98+s*pick([60,59,58,30,31,43]);y=pick([146,70,50,194,191,174]);a=s*pick([-.2,-2.55,-3,-.08,-.13,-.25]);z=pick([1,1,1.1,1.1,1.08,1])}
 if(hit){x=front?pick([37,44,45,43,44,37]):pick([159,158,158,156,157,159]);y=front?pick([142,127,162,191,167,147]):pick([145,75,97,125,147,147]);a=front?pick([.2,.7,.2,.1,.2,.2]):pick([-.2,-2.6,-1.7,-.9,-.3,-.2]);z=front?pick([1,1,1.17,1.18,1.08,1]):.95}
 if(walk){x-=s*6*b;y+=s*10*b}
 const ax=98+s*53+dx,ay=109+dy
 stone((x+ax)/2,(y+ay)/2,16,Math.hypot(x-ax,y-ay)/2+7,Math.atan2(ax-x,y-ay))
 fist(x,y,a,z)
 }
 if((slam&&f>=3)||(hit&&f===3)){
 const x=slam?98:40,w=slam?89:36
 group(x,220,0,1,.18,()=>light(0,0,w,.72))
 group(x,222,0,w/95,1,()=>{
 for(let j=0;j<15;j++){
 let q=j*12-84,h=6+Math.abs(Math.cos(j*11+f))*35
 poly('#ff8c17',[q-8,1,q*1.12,-h,q+8,1],null)
 }
 poly('#fff7ab',[-94,0,-30,-7,0,-4,45,-8,94,0,0,7],null)
 })
 }
 const glow=row===5?1:row===4?Math.max(0,1-f/4):pow
 light(93+dx,113+dy,72,glow*.42)
 for(let i=0;i<9;i++){
 const h=(i*17+f*10)%60,x=98+(i%2?1:-1)*(26+i*7)
 poly('#ffbf43',[x,87-h,x-2,91-h,x,93-h,x+1,90-h],null)
 }
}
poses.forEach(([r,f],i)=>{
 c.save();c.scale(scale,scale);c.translate(i%cols*196,Math.floor(i/cols)*238)
 c.beginPath();c.rect(0,0,196,238);c.clip();draw(r,f);c.restore()
})
return cv.toDataURL()
}"""
with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which("chromium"), args=['--no-sandbox']) as browser:
        page=browser.new_page()
        def render(cols,rows,poses,scale=2):
            data=page.evaluate(rig,[cols,rows,scale,poses])
            return Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA')
        def sheet(name,cols,rows,poses):
            art=render(cols,rows,poses)
            art.resize((cols*196,rows*238),Image.Resampling.LANCZOS).save('img/mon/'+name+'.webp',quality=90)
        sheet('golem2',6,7,[(r,f) for r in range(7) for f in range(6)])
        extra=[(r,k/3) for r in (0,1) for k in range(18) if k%3]
        extra+=[(3,1.5)]+[(r,f+.5) for r in (4,5) for f in range(5+(r==5))]
        sheet('golem2_60',20,2,extra)
        art=render(1,1,[(0,1)],3)
        icon=Image.new('RGBA',(714,714))
        icon.alpha_composite(art,(63,0))
        icon.resize((512,512),Image.Resampling.LANCZOS).save('img/forge/golem.webp',quality=92)
