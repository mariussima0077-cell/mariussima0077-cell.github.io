// Ignis. Units in 720 x 800 stage space. Local bone angles in radians.
function ignis(g,atlas,sky,t,bones=false,bird=null,armor=null){
 const {sin,cos,PI,acos,hypot,atan2,exp}=Math, clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)), pulse=(x,w)=>exp(-(((t-x)/w)**2));
 const h=(a,b)=>smooth((t-a)/(b-a)),air=h(1.48,2.24)-h(4.31,5.06),lift=133*air,fire=h(3.21,3.54)-h(3.85,4.52),wind=h(.81,1.52)-h(1.52,1.82),land=pulse(5.09,.16),raise=h(1.44,2.27)-h(3.16,3.58),breath=sin(t*PI*1);
 const phase=2*PI*(t*1.14+.09*sin(t*2)),flap=sin(phase),bend=wind*51+land*43;
 const x=326+12*air-62*fire-18*wind,y=529-lift+bend+4*breath+air*14*flap;
 const lean=.035+.42*wind+.34*land-.13*raise+.26*fire+.024*breath;
 const rig=[],pt=(p,r,x,y)=>[p[0]+x*cos(r)-y*sin(r),p[1]+x*sin(r)+y*cos(r)],hip=[x,y],body=(a,b)=>pt(hip,lean,a,b);
 function line(p,q,w,c){g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(...p);g.lineTo(...q);g.stroke()}
 function dot(p,r,c){g.fillStyle=c;g.beginPath();g.arc(...p,r,0,PI*2);g.fill()}
 function glow(p,r,a){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=clamp(a);const grad=g.createRadialGradient(...p,0,...p,r);grad.addColorStop(0,'#fffacc');grad.addColorStop(.28,'#ff912a');grad.addColorStop(1,'#ff3e0000');g.fillStyle=grad;g.fillRect(p[0]-r,p[1]-r,2*r,2*r);g.restore()}
 const art=[[7,6,407,384,255,339],[474,12,307,402,627,323],[836,0,410,412,1192,319],[120,425,218,400,231,520],[525,430,205,391,601,486],[958,415,182,418,1036,690],[106,843,217,396,212,904],[488,840,250,401,591,898],[819,922,424,280,1196,973]];
 // Covers share the pivot of their bones. The knee follows the bisector.
 function cover(i,p,r,w,h,mirror=false){
  if(!armor)return;
  const [a,b,sw,sh]=[[134,54,407,470],[726,91,407,425],[25,695,584,493],[659,742,558,377]][i];
  g.save();g.translate(...p);g.rotate(r);if(mirror)g.scale(-1,1);
  g.drawImage(armor,a,b,sw,sh,-w/2,-h/2,w,h);g.restore()
 }
 function part(i,p,r,sx,sy=sx,mesh=null){
 const [a,b,w,hh,c,d]=art[i];g.save();g.translate(...p);g.rotate(r);g.scale(sx,sy);
 if(!mesh)g.drawImage(atlas,a,b,w,hh,a-c,b-d,w,hh);
 else{ // Piecewise affine strip mesh. Displacements vanish at the attachment.
  const n=20,step=w/n;
  for(let j=0;j<n;j++){
   let l=j*step,dy=mesh((c-a-l)/w),next=mesh((c-a-l-step)/w);
   g.save();g.translate(a-c+l,dy);g.transform(1,(next-dy)/step,0,1,0,0);
   g.drawImage(atlas,a+l,b,step,hh,0,b-d,step+.72,hh);g.restore();
  }
 }
 g.restore()
 }
 g.save();g.drawImage(sky,-16,-188,752,1128);g.fillStyle='rgba(6,7,28,.67)';g.fillRect(0,0,720,800);
 glow([x,y-100],355,.22+air*.52);
 g.fillStyle='#080313a8';g.beginPath();g.ellipse(x,713,135-air*30,19,0,0,PI*2);g.fill();
 for(let i=0;i<2;i++){g.save();g.translate(x,711);g.scale(1,.19);g.rotate(t*(i?1:-1));g.globalAlpha=.35+.55*air;let radius=145+air*89+i*14+land*40;g.strokeStyle='#ffae49';g.lineWidth=4;g.beginPath();g.arc(0,0,radius,0,PI*2);g.stroke();for(let j=0;j<20;j++){g.rotate(PI/10);line([radius-14,0],[radius+9,0],4,'#ffe68c')}g.restore()}
 function wing(side){
  const p=body(side*32,-102),a=.45-.64*air+.46*air*flap-.54*wind+.09*sin(t*3-.4);
  const sx=.62+.17*air,sy=.68+.105*air*cos(phase);
  part(2,p,-side*a,-side*sx,sy,u=>u*u*(33*sin(phase-1.6*u)*air+17*cos(t*3-u)));
  rig.push([p,pt(p,-side*a,side*sx*270,-sy*220)])
 }
 wing(1);wing(-1);
 part(8,body(-51,-127),-.27+.15*air,.61,.48,u=>u*(48*sin(6*t-6*u)+44*air*sin(phase-4*u)-72*fire));
 // Two-link inverse kinematics. Both soles stay fixed until takeoff.
 function leg(s){
  const p=body(29*s,10),q=[326+s*70+air*(s===1?10:4),675-lift-air*(s===1?48+10*cos(phase):7)];
  const dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy),a=atan2(-dx,dy)-acos(clamp(l/172)),k=pt(p,a,0,86),r=atan2(k[0]-q[0],q[1]-k[1]);
  // The calf and shoe share an atlas cell. Rotate the calf down to the ankle.
  const ankle=pt(k,r,0,hypot(q[0]-k[0],q[1]-k[1]));
  part(6,p,a,.37,.294);
  dot(ankle,21,'#781b16');
  g.save();g.translate(...k);g.rotate(r);g.drawImage(atlas,492,840,245,261,-40,-20,96,118);g.restore();
  g.save();g.translate(...ankle);g.rotate(air*(s===1?.1:.48));g.drawImage(atlas,492,1090,248,152,-32,-17,103,55);g.restore();
  cover(1,pt(ankle,r,-12,-6),r,27,27);
  cover(0,pt(k,(a+r)/2,4,0),(a+r)/2,63,69,true);
  rig.push([p,k],[k,ankle])
 }
 leg(1);
 cover(2,body(0,15),lean*.58,126,82);leg(-1);
 const arm=(s,a,b,staff)=>{
 const p=body(s*54,-111),el=pt(p,a,0,83),hand=pt(el,b,0,82);
 rig.push([p,el],[el,hand]);part(3,p,a-.05,.368,.325);
 if(staff){
  const r=.17+.055*breath-.24*raise+.69*fire-.15*wind;
  part(5,hand,r,-.72,.88);let tip=pt(hand,r,1,-181);
  glow(tip,36+60*raise+43*fire,.55+.25*sin(8*t)+.25*raise);
  for(let j=0;j<18;j++){let v=(t*1.35+j*.618)%1;dot([tip[0]+22*sin(j*77+v*3),tip[1]-v*55],(1-v)*2.5,'#ffdc62')}
  rig.push([hand,tip]);
  if(bird&&t>3.32&&t<3.96){
    const u=clamp((t-3.32)/.64),w=350*smooth(u*2.7);
    g.save();g.globalAlpha=sin(PI*u);g.translate(tip[0]+435*u*u,tip[1]-65*sin(PI*u));
    g.rotate(-.29+.48*u);g.drawImage(bird,-.8*w,-.416*w,w,w*.533);g.restore()
  }
  if(fire>.01){g.save();g.globalCompositeOperation='lighter';for(let j=0;j<12;j++){let v=sin(t*19+j)*fire;line(tip,[860,tip[1]+v*44],3+fire*4,'#ff640a48')}g.restore()}
 }
 part(4,el,b+.18,.36,.32);
 cover(1,el,(a+b)/2,45,46)
 };
 arm(1,-.46-.4*raise-.81*fire,-1.47-.95*raise+.26*wind-.16*fire,true);
 part(1,hip,lean,.478,.457);
 const neck=body(1,-149);
 cover(3,body(0,-134),lean,100,47);
 part(0,neck,lean*.46+.29*wind-.24*raise+.045*sin(t*3-.56),.522);
 rig.push([hip,neck],[neck,pt(neck,lean,0,-94)]);
 dot(body(-51,-110),32,"#871e17");
 arm(-1,.29+.11*breath-.28*wind+.51*raise+.86*fire,-.49+.12*breath-.74*wind+.13*raise+.75*fire,false);
 for(let j=0;j<62;j++){let v=(j*.618+t*(.24+j%8*.023))%1;g.globalAlpha=sin(v*PI);let px=x+sin(j*3.1+v*2)*(240+j%8*8);line([px,717-v*647],[px+3,724-v*647],2,'#ffb239')}
 g.globalAlpha=1;
 if(bones){g.fillStyle='#080e2677';g.fillRect(0,0,720,800);for(const [p,q] of rig){line(p,q,4,'#56fadd');dot(p,7,'white');dot(q,6,'#ffe582')}}
 g.restore()
}
if(typeof module!=='undefined')module.exports=ignis;
