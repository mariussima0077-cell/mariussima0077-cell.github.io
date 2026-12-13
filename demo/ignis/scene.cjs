const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
(async()=>{
const [H,P,B,F]=await Promise.all(['hero.png','phoenix.png','../../img/bbg/bg_neon.webp','../../img/fx/ult_m5_2.webp'].map(p=>loadImage(p)));
const cv=createCanvas(720,720),g=cv.getContext('2d'),{sin,cos,PI,exp,pow}=Math,T=2*PI;
const cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),pulse=(x,w)=>exp(-((x/w)**2));
function line(x,y,a,b,w,col){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function light(x,y,r,A,col='#ff5300'){
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=cl(A);let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,'#fff6b0');l.addColorStop(.24,col);l.addColorStop(1,'#ff200000');g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function ring(x,y,r,rot,a,flat){
 g.save();g.translate(x,y);g.scale(1,flat);g.rotate(rot);g.globalAlpha=cl(a);g.strokeStyle='#ffcb59';
 for(let q of [1,.93,.72]){g.lineWidth=q===1?3:1.5;g.beginPath();g.arc(0,0,r*q,0,T);g.stroke()}
 for(let i=0;i<48;i++){g.rotate(T/48);line(.78*r,0,(i%4?.87:1.05)*r,0,2,'#fff1a0');if(i%8===0){line(.92*r,0,.46*r,r*.797,2,'#ff8b19');line(.96*r,-6,1.14*r,0,3,'#fff5b4');line(.96*r,6,1.14*r,0,3,'#fff5b4')}}
 g.restore()
}
function hero(i,x,y,w,a=1){
 const [sx,sy,sw,sh]=[[82,98,505,512],[678,0,521,612],[0,622,621,632],[626,663,628,576]][i];
 g.save();g.globalAlpha=cl(a);g.drawImage(H,sx,sy,sw,sh,x-w/2,y-w*sh/sw,w,w*sh/sw);g.restore()
}
function bird(x,y,w,rot,a){
 g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=cl(a);g.drawImage(P,-.77*w,-.416*w,w,w*.5335);g.restore()
}
function frame(t){
 const hit=t-3.52,burst=pulse(hit,.12),power=ease(t/1.5),wake=ease((t-1.42)/.26),fly=ease((t-2.45)/.7);
 g.save();g.fillStyle='#080916';g.fillRect(0,0,720,720);
 g.translate(10*burst*sin(t*92),10*burst*cos(t*109));
 g.drawImage(B,-44-30*power,-113,872,1308);g.fillStyle='rgba(6,4,27,'+(.38+.45*wake-.4*ease(hit/.8))+')';g.fillRect(-20,-20,760,760);
 let x=340-122*fly,y=618-127*ease((t-.72)/.87)+22*sin(t*4)*wake+24*fly;
 const charge=ease(t/.85),vanish=1-ease((t-2.87)/.22),rise=ease((t-.67)/.61);
 light(345,599,323,(.5+charge*.42)*vanish);ring(344,594,60+216*charge,t,vanish,.24);
 if(t<3.12){
 light(x,y-180,360,charge*.79*vanish);
 ring(x,y-182,272*wake,-t*.58,wake*vanish,.99);
 for(let i=0;i<28;i++){
 let ang=i*2.4+t*.12,len=225+105*sin(i*817.5);
 g.globalAlpha=cl(wake*vanish*.27);line(x,y-182,x+cos(ang)*len*1.6,y-182+sin(ang)*len*1.6,2+(i%6),'#ffb03d')
 }g.globalAlpha=1;
 if(t<.78){hero(0,x,y,418+16*charge);light(x+111,y-304,48+93*charge,.76)}
 else if(t<1.46){hero(1,x,y,355+64*rise);light(x-38,y-403,90,.63)}
 else if(t<2.53){hero(2,x,y+58,453+44*ease((t-1.46)/.33));light(x+8,y-240,53,.7)}
 else{hero(3,x+124*ease((t-2.53)/.54),y+90,417,vanish);light(x+190,y-155,138,vanish)}
 }
 if(t>2.58&&hit<.1){
 const p=cl((t-2.58)/.94),u=ease(p),px=105+460*u,py=383-74*sin(p*PI)+132*p**4,rot=-.29+.97*p**2;
 const a=ease(p/.2)*(1-ease(hit/.09));
 for(let b=0;b<18;b++){g.globalAlpha=.55*a;line(px-20,py+18*sin(b),px-660,py+(b-9)*28-260*rot,1+b%4,b%2?'#ff8b21':'#ffce65')}g.globalAlpha=1;
 light(px,py,285,a);bird(px,py,180+450*ease(p/.62),rot,a);
 }
 if(hit>=0){
 const q=ease(hit/1.13),fade=1-ease((hit-.55)/.76);
 for(let i=0;i<20;i++){let px=514,py=578;for(let j=1;j<=6;j++){let ang=i*2.4+.28*sin(i*j*73),r=(45+15*sin(i*45))*cl(hit*6),nx=px+r*cos(ang),ny=py+r*sin(ang)*.38;g.globalAlpha=fade;line(px,py,nx,ny,7-j,'#ff6015');line(px,py,nx,ny,2,'#ffe384');px=nx;py=ny}}
 g.globalAlpha=1;
 light(514,540,470,fade);ring(514,578,60+534*(1-(1-cl(hit/.9))**3),0,1-q,.32);
 let frame=3+4*q;
 for(let j=3;j<=7;j++){g.globalAlpha=cl(1-Math.abs(j-frame))*fade;if(g.globalAlpha)g.drawImage(F,j%4*F.width/4,Math.floor(j/4)*F.height/2,F.width/4,F.height/2,195,-133,601,792)}
 g.globalAlpha=1;
 if(hit>.12){let back=ease((hit-.12)/.5);light(192,400,240,back*.55);hero(2,197,517+52*back,347,back);ring(192,603,146,t,.7*back,.24)}
 }
 g.globalCompositeOperation='lighter';
 for(let i=0;i<115;i++){
 let p=(i*.618+t*(.28+i%8*.04))%1,b=i*7.7,z=hit>=0?cl(hit*(.6+i%9*.1)):p;
 let X=hit>=0?514+cos(b)*z*(310+i%11*28):350+sin(b+p*4)*(360-135*p);
 let Y=hit>=0?568-sin(b*.4)*z*544+z*z*232:641-p*642;
 g.globalAlpha=.86*sin(z*PI);line(X,Y,X+sin(b)*4,Y+3+i%9,1+i%3,'#ffb43a')
 }g.restore();
 g.fillStyle='rgba(255,244,200,'+Math.max(.49*pulse(t-.78,.043),.89*pulse(t-1.46,.067),.93*burst)+')';g.fillRect(0,0,720,720);
 g.fillStyle='rgba(5,6,18,'+Math.max(1-ease(t/.25),ease((t-4.8)/.4))+')';g.fillRect(0,0,720,720);
}
if(process.argv[2]){for(let t of [.5,1.1,2,2.7,3.2,3.8,4.6]){frame(t);fs.writeFileSync('/tmp/f'+t+'.png',cv.toBuffer('image/png'))}return}
for(let i=0;i<312;i++){frame(i/60);if(!process.stdout.write(Buffer.from(cv.data())))await new Promise(r=>process.stdout.once('drain',r))}
})()
