// Fixture is injected into the original Campaign module on a disposable copy.
const divineHero={id:'aureon',gr:6,n:'Aureon',cat:'m',sp:'all'};
window.__TE={G:{cp:{auto:true,spd:1},h:{own:{},disc:{}}},SKINS:['#ffc580'],GRADES:Array(7).fill({c:'#ffe8a6',n:'DIVINE'}),HB:{aureon:divineHero},HEROES:[],spd2:()=>false,save(){},toast:console.log,portrait:()=> 'divine/art/portrait.webp',shade:c=>c,hMaxS:()=>0,lvOf:()=>1};
GMUL[6]=GMUL[5]*1.04;RB_LS[6]=RB_LS[5];MYTH_ROLE.aureon='warrior';
MYTH_RK.aureon={...MYTH_RK.m5_11,def:1.2*1.6/1.72};
const sheets={},result=$('result');
window.__SIM=true;
async function trainDivine(){
  await Promise.all(['idle','run','basic','hit','cleave','shield','godfall','ko','victory','portrait'].map(async name=>{
   const im=new Image();im.src=name==='portrait'?'divine/art/portrait.webp':'divine/atlas/'+name+'.webp';await im.decode();
   const h=im.width/5,rows=Math.round(im.height/h);
   sheets[name]={im,n:rows*4,v8:{cw:im.width/4,uw:640,ax:280,rows:Array.from({length:rows},(_,i)=>[i*h,h,512,458])}};
  }));
  const w=[['titan']];
  root.classList.add('open');
  startBattle(0,[divineHero],{demo:1,cb:win=>{
    result.textContent=(win?'VICTORY':'DEFEAT')+' · Replay ↻';result.onclick=()=>location.reload();
  },f:0,w,mod:-1,eq:0,mul:.26,st:{n:'DIVINE · TRAINING',bio:18,w,boss:1}});
  window.training=B;
  const u=B.heroes[0],m=B.mons[0];u.pn=0;u.en=40;m.atk=2600;m.sp1=m.sp2=m.sp3=999;
  B.bossBar=m;B.spd=1;result.textContent='';
}
function divCard(u,x,y,w,h,ready,t){
  const k=Math.min(78,h-6),a=x+w/2-98,b=y+h/2;
  g.fillStyle='#1f1435';g.strokeStyle=ready?'#fff':'#ebc471';g.lineWidth=2;
  rr(g,a-5,b-k/2-2,206,k+4,10);g.fill();g.stroke();
  g.drawImage(sheets.portrait.im,a,b-k/2,k,k);
  g.textAlign='left';g.font='800 14px system-ui';g.fillStyle='#ffe2a0';
  g.fillText('AUREON',a+k+8,b-8);g.fillStyle='#dfbaff';g.font='bold 11px system-ui';g.fillText(ready?'GODFALL ⚡':'DIVINE   '+Math.floor(u.en)+'%',a+k+8,b+10);
  g.fillStyle='#bf84ff';g.fillRect(a+k+8,b+17,u.en,3);return true;
}
function divCast(u,key){
  const m=alive(B.mons)[0];if(!m)return;
  if(key==='godfall')u.en=0;
  u.divFx={key,m,start:B.t,d:key==='godfall'?2:1,hit:{cleave:.52,shield:.4,godfall:1.32}[key]};
  u.act={k:'divine'};u.st='cast';
}
function divUpdate(u,dt){
  const a=u.divFx;if(a){
    const t=B.t-a.start;
    if(!a.slam&&a.key==='godfall'&&t>=.95){a.slam=true;shake(3)}
    if(!a.fired&&t>=a.hit){
      a.fired=true;
      if(a.key==='shield')u.shield=u.max*.17;
      else damage(u,a.m,a.key==='godfall'?3.45:1.85,{skill:true});
      if(a.key==='shield')u.en=100;
    }
    if(t>=a.d){u.divFx=null;u.act=null;u.st='idle';u.cd=.24}
    return true;
  }
  if(B.phase==='fight'&&u.st==='idle'&&u.bsD&&!u.act&&u.stun<=0&&alive(B.mons).length){
    if(!u.cleaveUsed){u.cleaveUsed=true;divCast(u,'cleave');return true}
    if(!u.shieldUsed){u.shieldUsed=true;divCast(u,'shield');return true}
  }
  return false;
}
function divineDraw(g,u,t){
 const a=u.divFx;let key='idle',p=(t/1.6)%1;
 if(u.dead){key='ko';p=(B.phase==='lose'?B.phT:u.deadT)/.8}
 else if(B.phase==='win'){key='victory';p=B.phT/1.6}
 else if(a){key=a.key;p=key==="godfall"?divineFX.phase(B.t-a.start):(B.t-a.start)/a.d}
 else if(u.st==='walk'||u.st==='run'){key='run';p=u.wph/TAU%1}
 else if(u.st==='atk'){key='basic';p=u.ap}
 else if(u.hurt>.01){key='hit';p=1-u.hurt}
 const d=sheets[key],i=clamp(Math.floor(p*d.n),0,d.n-1);
 g.save();g.translate(u.sx,u.sy);g.scale(u.sc,u.sc);
 g.globalAlpha=GA;g.fillStyle='#12092288';ell(g,0,0,28,6);
 sprBlit(g,d,i>>2,i%4,94/390);g.restore()
}
function divEffects(u){
 const a=u.divFx,m=a.m;
 window.divineFX?.(g,a.key,B.t-a.start,u.sx,u.sy,m.sx,m.sy,94*u.sc,Math.floor(divineFX.phase(B.t-a.start)*24));
}
setTimeout(()=>trainDivine().catch(e=>{result.textContent=e.message+e.stack;console.error(e.stack)}),0);
