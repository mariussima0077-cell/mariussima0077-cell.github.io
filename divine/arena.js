/* One renderer for the offline duel and frame-accurate recording */
globalThis.assets={bg:'engine/wb_arena.webp',monster:'engine/jtitan.webp'};
for(const k in counts)assets[k]='atlas/'+k+'.webp';
const names=['basic','cleave','shield','godfall'],titles=['Basic Attack','Radiant Cleave','Divine Shield','Godfall'];
for(const k of [...names,'splash','portrait'])assets['i'+k]='art/'+k+'.webp';
const soundNames=[...names,'summon','hit','victory'];
globalThis.sounds=soundNames;
globalThis.duel=function(c,I,sound=()=>{}){
 const W=900,H=1260,Y=773,X=247,T=659,h=282,gold='#ffe4a0',white='#fff7e6',violet='#dfaaff';
 const duration={summon:2.5,run:.82,idle:.64,basic:.7,cleave:1,shield:1,godfall:2,hit:.96,victory:1.6,ko:.8,wait:Infinity};
 const impact={basic:.34,cleave:.52,shield:.4,godfall:1.32,hit:.49};
 const script=['summon','run','idle','basic','hit','cleave','shield','hit','basic','hit','idle','godfall','victory'];
 let b,state,time,total,auto,index,done,events,energy,turn,barrier,paused=false,speed=1,fps=0,last,damage,death,blocked;
 function reset(a=true){b=divineBattle();auto=a;time=total=index=turn=energy=0;events=[];death=Infinity;barrier=false;paused=false;enter('summon')}
 function enter(s){state=s;done=false;blocked=false;time=0;last=0;
 if(s==='hit')blocked=b.hero.shield>=1752;
 if(soundNames.includes(s)&&s!=='hit')sound(s,total)}
 function next(){
 if(b.hero.dead)return enter('ko');
 if(b.enemy.dead)return enter('victory');
 if(auto)return enter(script[++index]);
 if(state==='summon')return enter('run');
 if(state==='run'||state==='hit'||state==='shield')return enter('wait');
 enter('hit')
 }
 function advance(dt){
 if(paused)return;
 dt*=speed;
 while(dt>1e-8){
 let step=Math.min(dt,duration[state]-time);
 time+=step;total+=step;dt-=step;
 if(!done&&time>=impact[state]-1e-8){
 done=true;damage=b.strike(state);
 if(state==='hit')sound('hit',total-(time-impact.hit));
 if(state==='shield')barrier=true;
 if(state==='hit')barrier=false;
 if(state==='godfall')energy=0;
 else if(state!=='hit')energy=Math.min(4,energy+1);
 if(b.enemy.dead)death=total-time+impact[state];
 events.push({state,t:+(total-time+impact[state]).toFixed(4),damage,enemy:b.enemy.hp,hero:b.hero.hp})
 }
 if(time>=duration[state]-1e-8){
 if(state==='victory'||state==='ko'){time=duration[state];break}
 next()
 }
 }
 }
 const clip=p=>Math.max(0,Math.min(1,p)),smooth=p=>clip(p)**2*(3-2*clip(p));
 function text(s,x,y,size,color=white,align='center',serif=false){
 c.font='bold '+size+'px '+(serif?'Georgia, "Liberation Serif",serif':'"Open Sans",Arial,sans-serif');c.textAlign=align;
 c.fillStyle=color;c.shadowColor='#080514';c.shadowBlur=0;c.fillText(s,x,y);c.shadowBlur=0
 }
 function rect(x,y,w,h,col,stroke,r=0){
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.lineTo(x+w,y+r);c.lineTo(x+w,y+h-r);c.lineTo(x+w-r,y+h);c.lineTo(x+r,y+h);c.lineTo(x,y+h-r);c.lineTo(x,y+r);c.closePath();
 if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
 }
 function gradient(y,z,...colors){let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function frame(x,y,d,img){
 c.save();c.translate(x,y);
 const a=total*1.9,g=c.createLinearGradient(Math.cos(a)*d,Math.sin(a)*d,-Math.cos(a)*d,-Math.sin(a)*d);
 [violet,'#7638ae',gold,'white','#ae56ef',gold].forEach((v,i)=>g.addColorStop(i/5,v));
 c.shadowColor='#bc64ff';c.shadowBlur=5+3*Math.cos(a);
 rect(-d/2-7,-d/2-7,d+14,d+14,g,null,20);c.shadowBlur=0;
 rect(-d/2-3,-d/2-3,d+6,d+6,'#150d22',gold,18);
 c.save();rect(-d/2,-d/2,d,d,null,null,16);c.clip();c.drawImage(img,-d/2,-d/2,d,d);c.restore();
 for(let side of [-1,1]){c.save();c.translate(0,side*(d/2+4));c.rotate(.7854);rect(-10,-10,20,20,'#9648ff',gold);rect(-4,-4,8,8,white);c.restore()}c.restore()
 }
 function hud(){
 rect(0,0,W,305,gradient(0,305,'#090817','#0b0917de','#100c1900'));
 text('R A I D S H I F T',450,52,31,gold,'center',true);
 text('DIVINE   /   01',36,49,19,violet,'left');text('BOSS TRIAL',864,49,19,'#ffb99b','right');
 frame(94,147,105,I.iportrait);
 for(let i=0;i<2;i++){
 let u=i?b.enemy:b.hero,x=i?496:175,w=i?365:240;
 text(i?'Junkyard Titan':'Aureon',i?x+w:x,127,34,i?'#ffd0b6':white,i?'right':'left',true);
 rect(x-3,142,w+6,25,'#0e0716','#a78660',6);
 let k=w*clip(u.hp/u.max);
 if(k>0)rect(x,145,k,19,i?gradient(145,164,'#ffac72','#bc2b27'):gradient(145,164,'#eed0ff','#8931e1'),null,Math.min(k/2,4));
 text(Math.ceil(u.hp)+' / '+u.max,i?x+w:x,198,21,white,i?'right':'left')
 }
 text('VS',455,163,23,gold,'center',true)
 }
 function controls(){
 rect(0,820,900,440,gradient(820,1200,'#09061400','#0a0719ec','#090617'));
 const win=state==='victory',end=win||state==='ko',wait=state==='wait';
 let title=end?(win?'Victory':'Defeat'):wait?'Choose an ability':({hit:blocked?'Blocked':'Titan Strike',run:'',idle:'',...Object.fromEntries(names.map((k,i)=>[k,titles[i]]))})[state];
 text(title,450,895,end?58:42,state==='hit'?'#ffbf95':gold,'center',true);
 if(end){text(win?'A U R E O N    /    T H E   F A L L E N   G O D':'J U N K Y A R D   T I T A N',450,979,24,violet)}
 else for(let j=0;j<4;j++){
 const x=141+j*206,key=names[j],on=state===key;
 const locked=key==='godfall'&&energy<4||key==='shield'&&barrier;
 if(locked)c.globalAlpha=.5;
 if(on||j===3&&!locked)frame(x,996,117,I['i'+key]);
 else{rect(x-59,937,118,118,'#0c0914','#b28f69',13);c.save();c.clip();c.drawImage(I['i'+key],x-58,938,116,116);c.restore()}
 c.globalAlpha=1;
 text(j===3&&locked?'Godfall  '+energy+'/4':j===2&&locked?'Guarding':titles[j],x,1101,23,on?gold:white)
 }
 for(let [j,label] of [end?'Replay':paused?'Resume':'Pause',auto?'Manual':'Auto',speed===1?'1×':'0.5×','Summon'].entries()){
 let x=40+j*210;rect(x,1150,190,73,'#1b1529','#846747',12);text(label,x+95,1196,25,gold)
 }
 if(fps)text(fps+' FPS',450,1249,16,'#c7bacf')
 }
 const plate=document.createElement('canvas');
 plate.width=c.canvas.width;plate.height=c.canvas.height;
 const ground=plate.getContext('2d');
 ground.drawImage(I.bg,-8*plate.width/W,-65*plate.height/H,916*plate.width/W,1374*plate.height/H);
 ground.fillStyle='#0a052333';ground.fillRect(0,0,plate.width,plate.height);
 function render(menu=false){
 c.save();c.imageSmoothingEnabled=true;
 if(state==='summon'){
 let t=time,u=smooth((t-.3)/1.07),w=1890*(1.09-.09*u);
 c.fillStyle='#0a041a';c.fillRect(0,0,W,H);
 c.globalAlpha=.15+.85*u;c.drawImage(I.isplash,(W-w)/2,0,w,w*2/3);c.globalAlpha=1;
 rect(0,menu?440:680,W,820,gradient(menu?440:680,menu?965:H,'#0c061600','#0c0616da','#0c0616'));
 if(!menu)divineFX(c,'summon',t,450,920,450,920,670);
 c.globalAlpha=smooth((t-.88)/.48);if(menu)c.translate(0,-222);
 text('D  I  V  I  N  E',450,910,37,violet);text('AUREON',450,1025,116,gold,'center',true);
 text('T H E   F A L L E N   G O D',450,1094,29);if(!menu)text('WARRIOR',450,1187,23,gold);
 c.restore();return
 }
 let t=time,p=clip(t/duration[state]),dt=done?t-impact[state]:-1;
 let shake=state==='godfall'?Math.max(0,1-Math.abs(t-.98)*9,1-Math.abs(t-1.35)*8)*5:0;
 c.save();c.translate(Math.sin(t*173)*shake,Math.cos(t*149)*shake);
 c.drawImage(plate,-6,-6,W+12,H+12);
 let atk=state==='hit',act=state,at=p,x=X,tx=T,y=Y;
 if(state==='wait'||state==='idle'||(atk&&(dt<0||blocked||dt>=.4))){act='idle';at=total%1.6/1.6}
 if(state==='run')x=20+227*p;
 if(atk){tx-=110*Math.sin(Math.PI*p)**2;if(act==='hit')at=clip(dt/.4)}
 if(state==='basic'||state==='cleave'){
 let q=impact[state]/duration[state];x+=(state==='basic'?110:143)*Math.sin(Math.PI*p)**2;
 let a=state==='basic'?.505:.45;at=p<=q?a*p/q:a+(1-a)*(p-q)/(1-q)
 }
 if(state==='godfall')at=divineFX.phase(t)
 let j=Math.min(counts[act]-1,Math.floor(counts[act]*at+1e-7));
 for(let z of [x,tx]){c.fillStyle='#07031192';c.beginPath();c.ellipse(z,y+1,z===x?133:169,24,0,0,Math.PI*2);c.fill()}
 b.drawTitan(c,I.monster,tx,y,362,total,atk?'atk':'idle',p,dt>=0&&!atk&&state!=='shield'?clip(1-dt*4):0,Math.max(0,total-death));
 b.drawHero(c,I[act],x,y,h,j,4,Math.ceil(counts[act]/4));
 if((barrier&&state!=='shield')||atk&&blocked&&dt<.18)divineFX(c,'shield',.63,x,y,tx,y,h);
 if(!atk||dt>=0)divineFX(c,state,atk?dt:t,x,y,tx,y,h,j);
 if(dt>=0&&dt<.68){
 let xx=atk||state==='shield'?x:tx;
 c.globalAlpha=clip((.68-dt)*5);
 text(state==='shield'?'+1 845':blocked?'BLOCK':'−'+damage,xx,425-dt*105,state==='godfall'?72:54,atk?'#ffb78e':state==='shield'?violet:gold)
 }
 c.restore();hud();controls();c.restore()
 }
 function press(x,y){
 if(state==='summon')return;
 if(y>=1130){
 let i=Math.floor((x-30)/210);
 if(i===0){if(['victory','ko'].includes(state))reset(auto);else paused=!paused}
 if(i===1)reset(!auto);
 if(i===2)speed=speed===1?.5:1;
 if(i===3)reset(auto);
 }else if(!paused&&state==='wait'&&y>900){
 let key=names[Math.floor((x-38)/206)];
 if(key&&!(key==='godfall'&&energy<4||key==='shield'&&barrier))enter(key)
 }
 }
 reset();
 return {reset,advance,render,press,setFPS:f=>fps=f,get info(){return {state,time,total,events,auto,paused,speed,energy}}}
}
