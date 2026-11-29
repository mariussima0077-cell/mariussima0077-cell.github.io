// Torque Empire – v16-99 (20 nov 2026, Marius): TIME EVENTS that repeat.
// Two events always run at the same time, each lasts 3 days, then the next one starts:
//   track A: HERO SUMMON → GEAR SUMMON → CREW SUMMON → …   (count summons)
//   track B: ESSENCE SPEND → DIAMOND SPEND → LUCKY WHEEL → KEY ROULETTE → … (count what you spend / spins)
// v16-120 KEY ROULETTE (Marius, 21 nov): like the Lucky Wheel, but it wins ONLY Dungeon keys. Won keys = BONUS keys (G.dg.x): they stack, never expire, used after the daily keys.
// Every event: milestone rewards (diamonds + free summons …) + a live TOP 100 on the server (prizes by Mail when it ends).
// LUCKY WHEEL: wins ONLY diamonds; spins come ONLY from event quests (never sold, never paid with diamonds).
(function(){
const T=()=>window.__TE;
const E0=Date.UTC(2026,10,20),DUR=3*864e5;
const TRK={A:['hero','gear','crew','dgr'],   // v16-161: DUNGEON RUSH added at the END of track A (events A0-A2 stay the same)
B:['ess','dia','wheel','key','cash']};   // v16-129: CASH ROULETTE added at the end (same order as the server)
const TK='<img class="tki" src="img/ticket.webp" alt="">',CT='<img class="tki" src="img/cticket.webp" alt="">',GT='<img class="tki" src="img/gticket.webp" alt="">';
const DM=()=>T().DMI,ES=()=>T().ESI;
const EV={
 hero:{bn:'hero',n:'HERO SUMMON FESTIVAL',ic:'🎟️',col:'#ff7043',d:'Summon Mechanics (Recruit tickets or diamonds). Every summon counts.',u:'summons',tkk:'tk',
   m:[[5,{dm:30}],[10,{dm:50}],[20,{tk:2}],[30,{dm:100}],[50,{tk:3}],[75,{dm:150}],[100,{tk:3}],[150,{dm:200}],[200,{tk:4}],[300,{dm:300,tk:3}],[450,{dm:400,tk:5}],[600,{dm:600,tk:8}]]},
 gear:{bn:'gear',n:'GEAR SUMMON FORGE',ic:'⚙️',col:'#42a5f5',d:'Summon gear (Gear tickets or diamonds). Every piece counts.',u:'summons',tkk:'gt',
   m:[[5,{dm:30}],[10,{dm:50}],[20,{gt:2}],[30,{dm:100}],[50,{gt:3}],[75,{dm:150}],[100,{gt:3}],[150,{dm:200}],[200,{gt:4}],[300,{dm:300,gt:3}],[450,{dm:400,gt:5}],[600,{dm:600,gt:8}]]},
 crew:{bn:'crew',n:'CREW SUMMON RALLY',ic:'🎖️',col:'#ab47bc',d:'Summon Drivers + Guards (Crew tickets or diamonds). Every summon counts.',u:'summons',tkk:'ct',
   m:[[5,{dm:30}],[10,{dm:50}],[20,{ct:2}],[30,{dm:100}],[50,{ct:3}],[75,{dm:150}],[100,{ct:3}],[150,{dm:200}],[200,{ct:4}],[300,{dm:300,ct:3}],[450,{dm:400,ct:5}],[600,{dm:600,ct:8}]]},
 ess:{bn:'ess',n:'ESSENCE RUSH',ic:'💜',col:'#b388ff',d:'Spend Essence on hero LEVEL UP and ASCENSION. Every Essence spent counts.',u:'essence',tkk:'tk',rel:1,
   m:[[3,{dm:40}],[5,{ess:3}],[10,{tk:2}],[15,{dm:100}],[30,{ess:5,tk:1}],[45,{tk:3}],[60,{dm:200}],[100,{dm:100,ess:10}],[130,{tk:4}],[160,{dm:300,ess:5}],[250,{dm:400,ess:20}],[400,{dm:700,tk:8}]]},
 dia:{bn:'dia',n:'DIAMOND SPREE',ic:'💎',col:'#4dd0e1',d:'Spend diamonds anywhere (summons, name change …). Every diamond spent counts.',u:'diamonds',tkk:'tk',
   m:[[150,{dm:20}],[300,{tk:2}],[500,{dm:50}],[800,{gt:2}],[1200,{dm:100}],[1500,{tk:3,gt:2}],[3000,{ct:3}],[4000,{dm:250}],[5000,{tk:5,ct:3}],[8000,{dm:500,tk:3}],[12000,{tk:8,gt:5}],[20000,{dm:1200,tk:10}]]},
 key:{bn:'key',n:'KEY ROULETTE',ic:'🔑',col:'#4fc3f7',d:'Spin the roulette – it gives ONLY Dungeon keys. Won keys are BONUS keys: they stack, never expire and wait for you (daily keys are used first). Free spins come only from the event quests below (no buying). RANKING = most keys WON (same score: who got there first).',u:'spins',tkk:'dm',
   m:[[2,{tk:1}],[3,{dm:50}],[5,{gt:1}],[6,{dm:100}],[8,{ct:1,tk:1}],[9,{tk:2,gt:1}],[11,{dm:150}],[12,{dm:250}],[14,{tk:2,ct:1}],[15,{tk:3,ct:2}]]},
 // v16-173 (Marius 22 nov): MORE milestones (12 per event, 10 for the wheels) and a bit richer (~+30%)
 // v16-161 (Marius 22 nov): DUNGEON RUSH – every Dungeon key used (win or SWEEP) counts
 dgr:{bn:'dgr',n:'DUNGEON RUSH',ic:'🔑',col:'#26a69a',d:'Use Dungeon keys (a victory or a SWEEP). Every key used counts – your stacked bonus keys too!',u:'keys used',tkk:'tk',
   m:[[3,{dm:30}],[5,{dm:50}],[10,{tk:2}],[15,{dm:100}],[20,{gt:2}],[25,{ct:2}],[30,{dm:200}],[40,{tk:4}],[50,{dm:250,gt:2}],[60,{dm:400,gt:3}],[75,{tk:5,ct:3}],[90,{dm:700,tk:6}]]},
 // v16-129 (Marius 21 nov): CASH ROULETTE – NO quests: spins are bought with garage CASH, every spin costs more, max CW_MAX spins per event. Wins garage upgrade parts + Dungeon keys.
 cash:{bn:'cash',n:'CASH ROULETTE',ic:'💰',col:'#ffb300',d:'Spend your garage CASH on spins – win garage upgrade PARTS and Dungeon keys. No quests: every spin costs more than the one before, max 25 spins per event.',u:'spins',tkk:'tk',
   m:[[2,{tk:1}],[3,{dm:50}],[5,{gt:1}],[6,{dm:100}],[8,{ct:2}],[10,{tk:2,gt:1}],[12,{dm:150}],[15,{dm:250}],[18,{tk:2,gt:2}],[20,{tk:3,ct:2}],[23,{dm:300}],[25,{dm:500,tk:5}]]},
 wheel:{bn:'wheel',n:'LUCKY WHEEL',ic:'🎡',col:'#ffd54a',d:'Spin the wheel – it gives ONLY diamonds. Free spins come from the event quests below (no buying). RANKING = most diamonds WON (same score: who got there first).',u:'spins',tkk:'dm',
   m:[[2,{tk:1}],[3,{dm:50}],[5,{gt:1}],[6,{dm:100}],[8,{ct:1,tk:1}],[9,{tk:2,gt:1}],[11,{dm:150}],[12,{dm:250}],[14,{tk:2,ct:1}],[15,{tk:3,ct:2}]]}};
// ranking prizes (sent by Mail by the server when the event ends) – the same table is in server/online.js (EV_RW)
const MED=n=>n<=1?1:n<=3?2:n<=10?3:n<=50?4:5,MDL=(n,t)=>'<i class="rkm" style="background-image:url(img/ui10/rk_'+MED(n)+'.webp)">'+(t||n)+'</i>'; // v16-120 UI11 rank medals
const RANKRW=[[1,1,2000,20],[2,3,1500,15],[4,10,1000,10],[11,50,500,5],[51,100,250,3]];
const WHEEL=[[20,30],[30,25],[50,18],[80,12],[100,8],[150,4.5],[300,2],[1000,.5]];
// KEY ROULETTE slices: [dungeon ('any' = one random dungeon, 'all' = every dungeon), keys, chance %]
const KWH=[['vault',1,17],['mine',1,17],['forge',1,17],['lab',1,17],['any',2,14],['all',1,10],['any',3,6],['all',3,2]];
// v16-214 (Marius 23 nov): GO buttons – event → page where its points are made (index.html GOTO)
const EGO={hero:'hero',gear:'gear',crew:'crew',ess:'ess',dia:'dia',dgr:'dgr'};
const KQ=[['login','Open the game today',1,1],['win','Win 5 battles in the campaign',5,1],['dgk','Use 3 Dungeon keys',3,1],['sum','Summon 10 times (heroes, crew or gear)',10,1],['idle','Collect Idle Rewards 2 times',2,1]];
const DGN={vault:'Vault',mine:'Scrap Mine',forge:'Forge',lab:'Lab'};
// CASH ROULETTE slices: [what, amount, chance %] – rp = random role parts, bk = Builder Kit (both × your campaign stage), key = 1 dungeon key (random), kall = 1 key in every dungeon, jack = parts jackpot
const CWH=[['rp',80,22],['bk',260,20],['rp',160,16],['key',1,14],['bk',520,12],['rp',320,9],['kall',1,5],['jack',600,2]],CW_MAX=25;
const cwBase=()=>{const t=T();return Math.max(5000,Math.round((t.idleRate?t.idleRate():20000)*.5/100)*100);};   // first spin = 30 min of your idle money
const cwPrice=w=>Math.round(((w.base||cwBase())*Math.pow(1.15,w.used||0))/100)*100;   // ×1.15 per spin → 25 spins ≈ 106 h of idle money
const isW=k=>k==='wheel'||k==='key'||k==='cash',RW=k=>k==='wheel'||k==='key',rsc=st=>RW(st.k)?(st.w?st.w.won||0:0):isW(st.k)?(st.w?st.w.used:0):st.sc,   // v16-368 (Marius: "toți au aceleași rotiri → toți la egalitate"): Lucky Wheel / Key Roulette RANK = what you WON (diamonds / keys), milestones stay on spins
QL=k=>k==='key'?KQ:k==='cash'?[]:WQ,SL=k=>k==='key'?KWH:k==='cash'?CWH:WHEEL;
const WQ=[['login','Open the game today',1,1],['win','Win 5 battles in the campaign',5,1],['sum','Summon 10 times (heroes, crew or gear)',10,1],['idle','Collect Idle Rewards 2 times',2,1],['lvl','Level up heroes 10 times',10,1]];
const cur=(tr,t)=>{const i=Math.floor(((t||Date.now())-E0)/DUR);return {i,k:TRK[tr][((i%TRK[tr].length)+TRK[tr].length)%TRK[tr].length],id:tr+i,end:E0+(i+1)*DUR,start:E0+i*DUR};};
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function S(){const G=T().G;if(!G.ev)G.ev={};const s=G.ev;
  for(const tr of ['A','B']){const c=cur(tr);if(!s[tr]||s[tr].id!==c.id){s[tr]={id:c.id,k:c.k,sc:0,cl:[],b:0,sent:0};}}
  for(const tr of ['A','B']){const st=s[tr];if(st.mv!==171){st.mv=171;if(st.cl.length){const og=OLDG[st.k]||[],mx=Math.max(...st.cl.map(i=>og[i]||0));st.cl=EV[st.k].m.map((m,i)=>m[0]<=mx?i:-1).filter(i=>i>=0);}}}  // v16-173: old claims → new milestone list (nothing claimed twice)
  const B=s.B;if(B.k==='ess'&&!B.b)B.b=T().ESS_U?T().ESS_U():300;  // essence goals grow with your stage (fixed for this event)
  if(isW(B.k)){if(!B.w)B.w={sp:0,used:0,won:0,d:'',q:{},got:{}};if(B.k==='cash'&&!B.w.base)B.w.base=cwBase();const w=B.w;if(w.d!==day()){w.d=day();w.q={login:1};w.got={};}}
  return s;}
const OLDG={hero:[10,30,60,100,150,250,400,600],gear:[10,30,60,100,150,250,400,600],crew:[10,30,60,100,150,250,400,600],ess:[5,15,30,60,100,160,250,400],dia:[300,800,1500,3000,5000,8000,12000,20000],key:[3,6,9,12,15],wheel:[3,6,9,12,15],dgr:[5,10,15,20,30,40,60,90],cash:[3,6,10,15,20,25]};
const goal=(st,m)=>EV[st.k].rel?m*st.b:m;
function add(kind,n){if(!n||!T()||!T().G)return;const s=S();for(const tr of ['A','B']){const st=s[tr];if(st.k===kind){st.sc+=n;dirty();}}}
function q(kind,n){if(!T()||!T().G)return;const s=S(),B=s.B;if(!isW(B.k))return;B.w.q[kind]=(B.w.q[kind]||0)+n;dot();}
let dmL=null;
function tick(){const G=T()&&T().G;if(!G)return;const d=G.dm||0;if(dmL!=null&&d<dmL){const x=dmL-d;if(x<2e6)add('dia',x);}dmL=d;}
// ---------------- server: live ranking
let sendT=0,rk={};
function dirty(){dot();clearTimeout(sendT);sendT=setTimeout(send,15000);}
async function send(){if(!window.ONLINE||!ONLINE.call)return;const s=S();for(const tr of ['A','B']){const st=s[tr],sc=rsc(st);if(sc>0&&sc!==st.sent){const r=await ONLINE.call('evsc',{eid:st.id,k:st.k,sc});if(r&&r.ok){st.sent=sc;rk[st.id]={rank:r.rank,t:Date.now()};}}}}
async function rank(tr){const st=S()[tr];if(!window.ONLINE||!ONLINE.call)return null;await send();const r=await ONLINE.call('evrank',{eid:st.id,k:st.k});return r&&r.ok?r:null;}
// ---------------- rewards
// v16-125 (Marius: "nothing in the frames, only text"): rewards as big icons + gold number pictures, the event's own icon in the left box
const NH=(v,em)=>T().numH?T().numH(String(v),'gold',em||1.05):String(v);
const evTabIc=E=>['hero','gear','crew','ess','dia','key','dgr'].includes(E.bn)?evIc(E):E.ic;
// v16-173 (Marius 22 nov: "no tickets in the milestone frames – something else for every event"): each event has its own emblem img/ui13/evg_<event>.webp (old icon only until the picture exists)
const EGI={};Object.keys(EV).forEach(k=>{const i=new Image();i.onload=()=>render();i.src='img/ui13/evg_'+k+'.webp';EGI[k]=i;});
const evGoalIc=E=>{const i=EGI[E.bn];return i&&i.complete&&i.naturalWidth?'<img class="tki evg" src="img/ui13/evg_'+E.bn+'.webp" alt="">':evIc(E);}; // v16-140: one icon per resource (no 🎟/💎 emoji)
const evIc=E=>E.u==='essence'?ES():E.u==='diamonds'?DM():E.bn==='key'||E.bn==='dgr'?'<img class="tki" src="img/wb/key.webp" alt="">':E.tkk==='gt'?GT:E.tkk==='ct'?CT:TK;
function rwBig(r){const a=[];if(r.dm)a.push([DM(),r.dm]);if(r.tk)a.push([TK,r.tk]);if(r.gt)a.push([GT,r.gt]);if(r.ct)a.push([CT,r.ct]);if(r.ess)a.push([ES(),T().nf(r.ess)]);return a.map(([i,v])=>'<span class="evRw">'+i+NH((typeof v==='number'?'×':'')+v,1)+'</span>').join('');}
function rwHtml(r){const a=[];if(r.dm)a.push(DM()+' '+r.dm);if(r.tk)a.push(TK+' '+r.tk);if(r.gt)a.push(GT+' '+r.gt);if(r.ct)a.push(CT+' '+r.ct);if(r.ess)a.push(ES()+' '+T().nf(r.ess));return a.join(' ');}
function realRw(st,r){const o={...r};if(o.ess)o.ess=Math.round(o.ess*(st.b||300));return o;}
function claim(tr,i){const s=S(),st=s[tr],E=EV[st.k],m=E.m[i],sc=isW(st.k)?st.w.used:st.sc;if(!m||st.cl.includes(i)||sc<goal(st,m[0]))return;
  st.cl.push(i);const r=realRw(st,m[1]);T().giveRw(r);T().save();T().toast('🎁 '+E.n+': '+rwHtml(r),2800);render();}
function canClaim(){if(!T()||!T().G)return false;const s=S();for(const tr of ['A','B']){const st=s[tr],E=EV[st.k],sc=isW(st.k)?st.w.used:st.sc;if(E.m.some((m,i)=>!st.cl.includes(i)&&sc>=goal(st,m[0])))return true;
  if(isW(st.k)){const w=st.w;if(w.sp>0)return true;if(QL(st.k).some(x=>!w.got[x[0]]&&(w.q[x[0]]||0)>=x[2]))return true;}}return false;}
// v16-226 (Marius): red dots INSIDE the Events page (tabs, spin, quests, milestones)
const RD_=' <i class="rdd"></i>';
function trTodo(tr){const st=S()[tr],E=EV[st.k],sc=isW(st.k)?st.w.used:st.sc;if(E.m.some((m,i)=>!st.cl.includes(i)&&sc>=goal(st,m[0])))return true;if(isW(st.k)){const w=st.w;if(w.sp>0)return true;if(QL(st.k).some(x=>!w.got[x[0]]&&(w.q[x[0]]||0)>=x[2]))return true;}return false;}
function dot(){const d=document.getElementById('evDot');if(d)d.classList.toggle('on',canClaim());}
// ---------------- wheel
let spinning=0,ang=0;
function spin(){const st=S().B,w=st.w,CR=st.k==='cash';if(spinning)return;if(CR){const G=T().G,p=cwPrice(w);if(w.used>=CW_MAX)return T().toast('💰 Max '+CW_MAX+' spins in this event',2200);if(G.money<p)return T().toast('Not enough cash ('+T().fmt(p)+')',2200);G.money-=p;w.used++;dirty();}else{if(w.sp<1)return;w.sp--;w.used++;dirty();}const KR=st.k==='key',SW=SL(st.k),wi=SW[0].length-1;
  let kd=null,k=T().srun(KR?'kw':'w',()=>{let r=Math.random()*SW.reduce((a,x)=>a+x[wi],0),k=0;for(;k<SW.length;k++){r-=SW[k][wi];if(r<0)break;}k=Math.min(k,SW.length-1);kd=KR||CR?['vault','mine','forge','lab'][Math.floor(Math.random()*4)]:null;return k;}); // v16-101 anti-reroll (the random dungeon too)
  const n=SW.length,seg=360/n,target=360*6+(360-k*seg);const a0=ang%360,t0=performance.now(),D=3600;spinning=1;
  const cv=document.getElementById('evWh');
  const step=now=>{const p=Math.min(1,(now-t0)/D),e=1-Math.pow(1-p,3);ang=a0+(target-a0)*e;drawWheel(cv);if(p<1)requestAnimationFrame(step);else{spinning=0;if(CR){cwGive(SW[k],kd,w);return;}if(KR){const z=SW[k],L=z[0]==='all'?['vault','mine','forge','lab']:[z[0]==='any'?kd:z[0]];L.forEach(d=>{if(window.DGK)DGK.add(d,z[1]);});w.won+=z[1]*L.length;T().save();
      render();winPop(L.map(d=>'<div class="wpI"><img src="img/dg/k_'+d+'.webp" alt=""><b>×'+z[1]+'</b>'+(L.length>1?'':'<span>'+DGN[d]+'</span>')+'</div>').join(''),L.length>1?'<span>+'+z[1]+'</span> <span>key in EVERY dungeon</span>':'<span>'+DGN[L[0]]+'</span> <span>key</span> ×'+z[1]);return;}
    const v=WHEEL[k][0];T().G.dm=(T().G.dm||0)+v;w.won+=v;dmL=T().G.dm;T().save();render();winPop('<div class="wpI wpT">'+DM()+' +'+T().nf(v)+'</div>','');}};
  T().save();requestAnimationFrame(step);}
// v16-100: Marius' wheel picture – wheel.webp = frame (ring, bulbs, hub), wheel_disc.webp = the 8 slices (turns), wheel_pin.webp = pointer
// v16-129: Cash Roulette prize
function cwGive(z,kd,w){const t=T(),U=t.PART_U?t.PART_U():1,a=[];
  if(z[0]==='rp'){const o=t.pkRoles(z[1]*U);for(const q in o){t.pkAdd(q,o[q]);a.push(t.PKI(q)+' +'+t.nf(o[q]));}}
  else if(z[0]==='bk'){const n=Math.round(z[1]*U);t.pkAdd('bk',n);a.push(t.PKI('bk')+' +'+t.nf(n));}
  else if(z[0]==='key'){if(window.DGK)DGK.add(kd,1);a.push('🔑 +1 '+DGN[kd]+' key');}
  else if(z[0]==='kall'){['vault','mine','forge','lab'].forEach(d=>{if(window.DGK)DGK.add(d,1);});a.push('🔑 +1 key in EVERY dungeon');}
  else if(z[0]==='jack'){['tank','warrior','ranger','mage','support'].forEach(q=>t.pkAdd(q,Math.round(z[1]*U)));t.pkAdd('bk',Math.round(z[1]*3.25*U));a.push('JACKPOT! '+t.PKI('tank')+' +'+t.nf(Math.round(z[1]*U))+' of every part + '+t.PKI('bk')+' +'+t.nf(Math.round(z[1]*3.25*U)));}
  w.won++;t.save();render();winPop('<div class="wpI wpT">'+a.join('<br>')+'</div>','');}
// v16-415 (Marius 29 nov): after every spin a big window shows WHAT you won (the "?" mystery key too) – the key pictures are already decoded (KIM)
function winPop(body,sub){let o=document.getElementById('evWin');if(!o){o=document.createElement('div');o.id='evWin';document.body.appendChild(o);o.addEventListener('click',()=>o.classList.remove('on'));
    const c=document.createElement('style');c.textContent='#evWin{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:#000a;will-change:transform}#evWin.on{display:flex}#evWin .wpB{min-width:240px;max-width:86vw;padding:18px 20px 14px;border-radius:18px;text-align:center;color:#fff;font:900 15px Game,system-ui;background:radial-gradient(circle at 50% 0,#4a2a86,#160b2e 75%);box-shadow:0 0 0 3px #e0aa25,0 0 40px #ffcc4d88;animation:wpIn .45s cubic-bezier(.2,1.6,.4,1)}#evWin h3{margin:0 0 10px;font:900 26px Game,system-ui;color:#ffe082;text-shadow:0 3px 0 #000,0 0 14px #ffb300}#evWin .wpR{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}#evWin .wpI{display:flex;flex-direction:column;align-items:center;gap:2px}#evWin .wpI img{width:72px;height:72px;animation:wpSp 1.6s ease-in-out infinite;filter:drop-shadow(0 0 10px #ffd54f)}#evWin .wpI b{font-size:22px;color:#ffe082;text-shadow:0 2px 0 #000}#evWin .wpI span{font-size:13px;color:#e1d4ff}#evWin .wpT{font-size:17px;line-height:1.6}#evWin .wpT img{width:26px;height:26px;vertical-align:middle}#evWin .wpS{margin-top:8px;color:#e1d4ff;font-size:14px}#evWin .wpX{margin-top:12px;font-size:12px;color:#ffffff99}@keyframes wpIn{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes wpSp{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-6px) rotate(6deg)}}';document.head.appendChild(c);}
  o.innerHTML='<div class="wpB"><h3>YOU WON!</h3><div class="wpR">'+body+'</div>'+(sub?'<div class="wpS">'+sub+'</div>':'')+'<div class="wpX">Tap to continue</div></div>';o.classList.add('on');try{if(window.TE_SFX)TE_SFX('reward');}catch(e){}}
window.TE_WIN=winPop; // v16-415: also used by the Grand Prix shop
const WI={};['wheel','wheel_disc','wheel_pin'].forEach(k=>{const i=new Image();i.onload=()=>{if(!spinning)drawWheel(document.getElementById('evWh'));};i.src='img/ui9/'+k+'.webp';WI[k]=i;});
const DMG=new Image();DMG.src='img/ui/diamond.svg';
const CWI={};['tank','warrior','ranger','mage','support','bk'].forEach(k=>{const i=new Image();i.src='img/ui12/pk_'+k+'.webp';CWI[k]=i;});
const KIM={};['vault','mine','forge','lab','pass'].forEach(k=>{const i=new Image();i.src='img/dg/k_'+k+'.webp';KIM[k]=i;});
// v16-120: Key Roulette pictures (optional – until Marius sends them the Lucky Wheel frame/disc are used)
const KWI={};['kwheel','kwheel_disc','kwheel_pin'].forEach(k=>{const i=new Image();i.onload=()=>{if(!spinning)drawWheel(document.getElementById('evWh'));};i.src='img/ui9/'+k+'.webp';KWI[k]=i;});
const WF={w:550,h:601,cx:275,cy:296,r:218.5,top:44};   // frame size + disc centre / radius in the frame picture
let wKind='wheel';
function drawWheel(cv){if(!cv)return;const KR=wKind==='key',SW=SL(wKind),okI=x=>x&&x.complete&&x.naturalWidth,FR=KR&&okI(KWI.kwheel)?KWI.kwheel:WI.wheel,DS=KR&&okI(KWI.kwheel_disc)?KWI.kwheel_disc:WI.wheel_disc;const d=Math.min(2,devicePixelRatio||1),cw=cv.clientWidth||260,ch=cw*(WF.h+WF.top)/WF.w;
  if(cv.width!==Math.round(cw*d)){cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);}
  const g=cv.getContext('2d'),k=cv.width/WF.w,ok=x=>x&&x.complete&&x.naturalWidth;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  const n=SW.length,X=WF.cx*k,Y=(WF.cy+WF.top)*k,R=WF.r*k;
  g.save();g.translate(X,Y);g.rotate(ang*Math.PI/180);
  if(ok(DS)){const D=DS.naturalWidth*k;g.drawImage(DS,-D/2,-D/2,D,D);if(KR&&DS===WI.wheel_disc){g.save();g.globalCompositeOperation='hue';g.fillStyle='#1e88e5';g.beginPath();g.arc(0,0,D/2,0,7);g.fill();g.restore();}}
  else{const cols=['#ff7043','#ffca28','#66bb6a','#29b6f6','#ab47bc','#ef5350','#26c6da','#ffd54a'];for(let i=0;i<n;i++){const a=-Math.PI/2-Math.PI/n+i*2*Math.PI/n;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,a,a+2*Math.PI/n);g.closePath();g.fillStyle=cols[i];g.fill();}}
  for(let i=0;i<n;i++){g.save();g.rotate(i*2*Math.PI/n);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    if(wKind==='cash'){const z=SW[i],lb=z[0]==='kall'?'ALL':z[0]==='jack'?'JACKPOT':'×'+(z[0]==='key'?1:T().nf(Math.round(z[1]*(T().PART_U?T().PART_U():1))));g.font='900 '+(R*(lb.length>5?.1:.14))+'px Game,system-ui';g.lineWidth=R*.045;g.strokeStyle='#1a0d00';g.fillStyle=z[0]==='jack'?'#ffe082':'#fff';g.strokeText(lb,0,-R*.74);g.fillText(lb,0,-R*.74);
      const s=R*.2,ic=z[0]==='key'||z[0]==='kall'?KIM.pass:z[0]==='bk'?CWI.bk:z[0]==='jack'?CWI.tank:CWI[['tank','warrior','ranger','mage','support'][i%5]];if(ok(ic))g.drawImage(ic,-s/2,-R*.5-s/2,s,s);g.restore();continue;}
    if(KR){const z=SW[i],lb=(z[0]==='all'?'ALL ':'')+'×'+z[1];g.font='900 '+(R*(z[0]==='all'?.12:.15))+'px Game,system-ui';g.lineWidth=R*.045;g.strokeStyle='#001a33';g.fillStyle=z[0]==='all'&&z[1]>1?'#ffe082':'#fff';g.strokeText(lb,0,-R*.74);g.fillText(lb,0,-R*.74);
      const s=R*.22,ic=z[0]==='all'||z[0]==='any'?KIM.pass:KIM[z[0]];if(ok(ic))g.drawImage(ic,-s/2,-R*.5-s/2,s,s);if(z[0]==='any'){g.font='900 '+(R*.12)+'px Game,system-ui';g.strokeText('?',R*.07,-R*.45);g.fillStyle='#ffe082';g.fillText('?',R*.07,-R*.45);}g.restore();continue;}
    g.font='900 '+(R*.17)+'px Game,system-ui';g.lineWidth=R*.045;g.strokeStyle='#1a0d00';g.fillStyle='#fff';g.strokeText(WHEEL[i][0],0,-R*.72);g.fillText(WHEEL[i][0],0,-R*.72);
    const s=R*.17;if(ok(DMG))g.drawImage(DMG,-s/2,-R*.53-s/2,s,s);else{g.font='900 '+(R*.1)+'px Game,system-ui';g.fillText('💎',0,-R*.53);}g.restore();}
  g.restore();
  if(ok(FR))g.drawImage(FR,0,WF.top*k,WF.w*k,WF.h*k);
  const PN=KR&&ok(KWI.kwheel_pin)?KWI.kwheel_pin:WI.wheel_pin; // v16-137: Key Roulette has its own key pointer
  if(ok(PN)){const pw=82*k,ph=pw*PN.naturalHeight/PN.naturalWidth;g.drawImage(PN,X-pw/2,4*k,pw,ph);}
  else{g.beginPath();g.moveTo(X-R*.09,Y-R*1.05);g.lineTo(X+R*.09,Y-R*1.05);g.lineTo(X,Y-R*.85);g.closePath();g.fillStyle='#ff1744';g.fill();}}
function shade(c){const n=parseInt(c.slice(1),16),f=v=>Math.round(v*.45);return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';}
// ---------------- page
const css=`.evGo{display:inline-block;margin-left:4px;padding:1px 8px;border-radius:10px;background:linear-gradient(#ffe36a,#ffb300);color:#3a2300;font:900 11px Game,system-ui;font-style:normal;text-shadow:none;box-shadow:0 2px 0 #7a4b00;cursor:pointer;vertical-align:1px}.evGo:active{transform:scale(.92)}
#ev{position:fixed;inset:0;z-index:58;display:none;background:#0b0716 url(img/ui9/ev_bg.webp) top center/100% auto no-repeat;color:#fff;font-family:Game,system-ui;overflow:hidden}
#ev.open{display:flex;flex-direction:column}#ev:after{content:'';position:absolute;left:0;right:0;top:29vw;bottom:0;background:linear-gradient(#0b071600,#0b0716cc 30vw,#0b0716ee);pointer-events:none;z-index:0}#ev>*{position:relative;z-index:1}
#ev .evTop{position:relative;height:29vw;flex:none;display:flex;align-items:center;justify-content:center;padding-top:env(safe-area-inset-top)}#ev .evTop .evX{position:absolute;left:8px;top:calc(env(safe-area-inset-top) + 6px)}
#ev .evX{width:40px;height:40px;border:0;border-radius:12px;background:linear-gradient(#ffcf4a,#e08a00);font:900 20px Game,system-ui;color:#3a1c00;box-shadow:0 3px 0 #6b3d00}
#ev .evTi{margin-top:-3vw;font:900 min(7vw,34px) Game,system-ui;letter-spacing:1px;text-align:center;color:#ffe082;text-shadow:0 2px 0 #6b3d00,0 0 14px #ffb30088}
#ev .evTabs b,#ev .evM button,#ev .evSpin{position:relative}#ev .evTabs b .rdd{right:-6px;top:-8px}#ev .evM button .rdd{right:-2px;top:-2px}
#ev .evTabs{display:flex;gap:6px;padding:0 10px}#ev .evTabs b{flex:1;text-align:center;padding:9px 4px;border-radius:12px 12px 4px 4px;background:#2a1e40;font:900 12px Game,system-ui;color:#b9a8d8;box-shadow:inset 0 0 0 1.5px #5d4a85}#ev .evTabs b.on{background:linear-gradient(#ffd54a,#e69500);color:#3a1c00;box-shadow:0 0 12px #ffb30077}
#ev .evB{flex:1;overflow:auto;padding:10px 10px calc(env(safe-area-inset-bottom) + 16px)}
#ev .evBan{position:relative;flex:none;box-sizing:border-box;aspect-ratio:900/360;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 50% 0 6.5%;background:linear-gradient(135deg,var(--c),#1a1030 75%) center/100% 100% no-repeat;filter:drop-shadow(0 6px 10px #000a)}
#ev .evBan.pic{background-image:var(--b)}#ev .evBan.pic:before{content:'';position:absolute;left:3%;top:9%;bottom:9%;width:52%;background:radial-gradient(farthest-side at 30% 50%,#000a,#0000);pointer-events:none}
#ev .evBan *{position:relative}#ev .evBan h3{margin:0;font:900 min(4.2vw,19px)/1.1 Game,system-ui;letter-spacing:.5px;text-shadow:0 2px 0 #000,0 0 8px #000}#ev .evD{margin:8px 2px 0;font:700 12px Game,system-ui;color:#f0e6ff;text-align:center;text-shadow:0 1px 2px #000}#ev .evBan p{margin:5px 0 0;font:700 12px Game,system-ui;color:#f0e6ff}
#ev .evT{display:inline-block;margin-top:7px;padding:3px 9px;border-radius:9px;background:#000a;font:900 12px Game,system-ui;color:#ffd54a}
#ev .evSc{margin:10px 0;text-align:center;font:900 15px Game,system-ui;color:#e8dcff}#ev .evSc b{font-size:26px;color:#fff;text-shadow:0 0 10px var(--c)}
#ev .evM{display:flex;align-items:center;gap:8px;margin:7px 0;padding:8px 8px 8px 10px;border-radius:14px;background:linear-gradient(#2a1f44,#150f24);box-shadow:inset 0 0 0 1.5px #6a55a0,0 4px 10px #0008}#ev .evM.ok{box-shadow:inset 0 0 0 2px #ffd54a;background:#2c2140}#ev .evM.done{opacity:.55}
#ev .evM .g{min-width:64px;font:900 13px Game,system-ui;color:#ffe082}#ev .evM .r{flex:1;font:800 13px Game,system-ui}#ev .evM .r .tki{height:1.3em;vertical-align:-.3em}
#ev .evM button{--bh:40px;flex:none;width:92px;height:40px;padding:0 4px;border-style:solid;border-color:transparent;border-width:0;border-image:url(img/ui8/btn_green_s.webp) 0 100 fill/0 calc(var(--bh)*1.08) stretch;background:none;font:900 italic 13px Game,system-ui;color:#062b0c;text-shadow:0 1px 0 #fff6}#ev .evM button.dis{border-image-source:url(img/ui8/btn_grey_s.webp);color:#cfd8dc;text-shadow:0 2px 0 #000}#ev .evM.done button{border-image-source:url(img/ui8/btn_gold_s.webp);color:#2a1600;font-size:16px}
#ev .evPb{height:20px;margin-top:3px;box-sizing:border-box;border-style:solid;border-color:transparent;border-width:6px 14px;border-image:url(img/ui8/bar_empty.webp) 30 72 fill/6px 14px stretch}#ev .evPb i{display:block;height:100%;border-radius:4px;background:linear-gradient(#fff8,#fff0 55%),linear-gradient(90deg,var(--c),#ffe082);box-shadow:0 0 6px var(--c)}
#ev .evRk{width:100%;margin:10px 0;border:0;border-radius:12px;padding:11px;font:900 14px Game,system-ui;background:linear-gradient(#64b5f6,#1565c0);color:#fff;box-shadow:0 3px 0 #0a2a52}
#ev .evL{margin:4px 0;display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;background:#1e1530;font:800 13px Game,system-ui}#ev .evL i{min-width:30px;font-style:normal;color:#ffd54a;font-weight:900}#ev .evL span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ev .evL.me{box-shadow:inset 0 0 0 2px #7CFC9A}
#ev .evS{margin:12px 0 4px;font:900 13px Game,system-ui;letter-spacing:1px;color:#c9b6ff}#ev .evP{font:700 11.5px Game,system-ui;color:#b9a8d8;line-height:1.45}#ev .evP .tki{height:1.25em;vertical-align:-.3em}
#ev .evW{display:flex;flex-direction:column;align-items:center}#ev #evWh{width:min(78vw,300px);height:calc(min(78vw,300px)*645/550);filter:drop-shadow(0 8px 16px #000)}
#ev .evSpin{margin:8px 0;border:0;border-radius:16px;padding:12px 40px;font:900 20px Game,system-ui;background:linear-gradient(#ffe27a,#ffb300 55%,#e08a00);color:#3a1c00;box-shadow:0 4px 0 #6b3d00,0 0 18px #ffb30088}#ev .evSpin.dis{filter:grayscale(1) brightness(.6)}
#ev .evSpin{--bh:52px;height:52px;min-width:220px;padding:0 26px;border-radius:0;box-shadow:none;border-style:solid;border-color:transparent;border-width:0;border-image:url(img/ui8/btn_gold_s.webp) 0 100 fill/0 calc(var(--bh)*1.08) stretch;background:none;color:#3a1c00;font-size:20px;text-shadow:0 1px 0 #fff8}#ev .evSpin.dis{border-image-source:url(img/ui8/btn_grey_s.webp);filter:none;color:#e8e8e8;text-shadow:0 2px 0 #000}   /* v16-126: Marius' button pictures */
#ev .evNx{margin-top:12px;font:800 12px Game,system-ui;color:#9d8cc0;text-align:center}
/* v16-120 UI11 – Marius' pictures (img/ui10) + game font */
#ev .evTi,#ev .evTabs b,#ev .evBan h3,#ev .evSc,#ev .evM .g,#ev .evM .r,#ev .evM button,#ev .evRk,#ev .evS,#ev .evPr,#ev .evL,#ev .evT,#ev .evSpin,#ev .evNx{font-family:Lilita,Game,system-ui;font-weight:400;letter-spacing:.3px}
#ev .evTabs{gap:4px;padding:0 6px}#ev .evTabs b{display:flex;align-items:center;justify-content:center;min-height:50px;box-sizing:border-box;padding:6px 18px 4px;border-radius:0;box-shadow:none;background:none;border-style:solid;border-color:transparent;border-width:14px 34px 10px;border-image:url(img/ui10/ev_tab_off.webp) 70 170 50 fill/14px 34px 10px stretch;margin:0;font-size:13px;line-height:1;color:#d9c8ff;text-shadow:0 2px 0 #000}
#ev .evTabs b{padding:0}#ev .evTabs b.on{border-image-source:url(img/ui10/ev_tab_on.webp);color:#3a1600;text-shadow:0 1px 0 #ffe9a0;filter:drop-shadow(0 0 8px #ffb30088)}
#ev .evSc{position:relative;margin:10px auto 6px;width:100%;aspect-ratio:860/166;display:flex;align-items:center;justify-content:center;gap:10px;background:url(img/ui10/ev_score.webp) center/100% 100% no-repeat;font-size:16px;color:#e8dcff;text-shadow:0 2px 0 #000}
#ev .evSc b{font-size:28px;color:#fff;text-shadow:0 2px 0 #000,0 0 12px var(--c);font-weight:400}
#ev .evS{display:flex;align-items:center;justify-content:center;height:34px;margin:14px 0 6px;box-sizing:border-box;border-style:solid;border-color:transparent;border-width:0 52px;border-image:url(img/ui10/ev_title.webp) 0 150 fill/0 52px stretch;font-size:15px;letter-spacing:1px;color:#ffe082;text-shadow:0 2px 0 #000}
#ev .evSn{margin:-3px 0 6px;text-align:center;font:700 11px Game,system-ui;color:#a998cf}
#ev .evM{position:relative;box-sizing:border-box;width:100%;aspect-ratio:860/182;margin:6px 0;padding:0 5.5% 0 28%;gap:6px;border-radius:0;box-shadow:none!important;opacity:1!important;background:url(img/ui10/ev_row_lock.webp) center/100% 100% no-repeat!important}
#ev .evM.ok{background-image:url(img/ui10/ev_row_ready.webp)!important}#ev .evM.done{background-image:url(img/ui10/ev_row_done.webp)!important}
#ev .evM .g{position:absolute;left:10.6%;width:15.4%;top:19%;bottom:18%;min-width:0;display:flex;align-items:center;justify-content:center;font-size:16px;color:#ffe082;text-shadow:0 2px 0 #000;white-space:nowrap}
#ev .evM .r{min-width:0;font-size:15px;text-shadow:0 2px 0 #000;white-space:nowrap}
#ev .evM .g{flex-direction:column;gap:1px;font-size:15px}#ev .evM .g .tki{height:1.55em;width:auto;filter:drop-shadow(0 2px 2px #000)}#ev .evM .g .numP{font-size:15px}#ev .evM .g .evg{height:2.15em;margin:-4px 0 -2px}
#ev .evRw{display:inline-flex;align-items:center;gap:3px;margin-right:10px;font-size:16px}#ev .evRw .tki{height:1.75em!important;width:auto;vertical-align:middle;filter:drop-shadow(0 2px 2px #000)}#ev .evRw .numP{font-size:16px}#ev .evM.done .r{opacity:.6}
#ev .evM button{width:84px;height:38px;font-size:15px;font-style:normal}#ev .evM.done button{visibility:hidden}
#ev .evRk{display:block;width:100%;aspect-ratio:860/183;height:auto;margin:12px 0 4px;padding:0 6% 0 24%;border-radius:0;box-shadow:none;background:url(img/ui10/ev_rank_btn.webp) center/100% 100% no-repeat;font-size:21px;color:#fff;text-shadow:0 2px 0 #062050,0 0 10px #4fc3ff}
#ev .evRk:active{transform:scale(.97)}
#ev .evPz{display:flex;flex-direction:column;gap:5px}#ev .evPr{display:flex;align-items:center;gap:10px;padding:4px 10px 4px 6px;border-radius:12px;background:linear-gradient(90deg,#2a1f44ee,#150f2499);box-shadow:inset 0 0 0 1px #5d4a8566;font-size:15px;color:#f0e6ff;text-shadow:0 2px 0 #000}
#ev .evPr .tki,#ev .evL .tki{height:1.25em;vertical-align:-.3em}
#ev .evM .r.two .evRw{font-size:13px;margin-right:5px}#ev .evM .r.two .evRw .tki{height:1.45em!important}#ev .evM .r.two .numP{font-size:13px}
#ev .evM .r{overflow:hidden}#ev .evM .r.qt .qtx{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;font-size:12.5px;line-height:1.12}
#ev .evPz{gap:2px}#ev .evPr{position:relative;box-sizing:border-box;width:100%;aspect-ratio:860/150;padding:0 5% 0 28%;border-radius:0;box-shadow:none;background:url(img/ui10/ev_row_lock.webp) center/100% 100% no-repeat}
#ev .evPr .rkm{position:absolute;left:18.3%;top:50%;transform:translate(-50%,-50%) scale(1.15)}#ev .evPr .pz{display:flex;align-items:center;flex-wrap:nowrap}
#ev i.rkm{flex:none;display:flex;align-items:center;justify-content:center;width:46px;height:50px;min-width:0;background:center/contain no-repeat;font:400 13px Lilita,Game,system-ui;font-style:normal;color:#fff;text-shadow:0 0 3px #000,0 1px 0 #000,0 0 6px #000;padding-bottom:4px;box-sizing:border-box}
#ev .evSch{display:block;width:100%;margin:10px 0 4px;padding:11px;border:0;border-radius:14px;background:linear-gradient(#3a2d5c,#1d1533);box-shadow:inset 0 0 0 2px #ffd54a,0 4px 10px #0008;font:400 16px Lilita,Game,system-ui;color:#ffe082;text-shadow:0 2px 0 #000}
#ev .evCal{display:flex;align-items:center;gap:10px;margin:5px 0;padding:8px 10px;border-radius:12px;background:linear-gradient(90deg,#2a1f44,#150f24);box-shadow:inset 4px 0 0 var(--c),inset 0 0 0 1px #5d4a8588}#ev .evCal.on{box-shadow:inset 4px 0 0 var(--c),inset 0 0 0 2px #ffd54a;background:linear-gradient(90deg,#3d2c10,#1a1230)}
#ev .evCal i{flex:none;width:30px;text-align:center;font-style:normal;font-size:20px}#ev .evCal i .tki{height:28px;width:auto}#ev .evCal div{flex:1;min-width:0}#ev .evCal b{display:block;font:400 14.5px Lilita,Game,system-ui;color:#fff;letter-spacing:.3px}#ev .evCal small{display:block;font:700 11px Game,system-ui;color:#c9b6ff}#ev .evCal em{flex:none;font:400 12px Lilita,Game,system-ui;font-style:normal;color:#ffd54a;text-align:right;max-width:30%}
#ev .evL{padding:3px 10px 3px 4px;font-size:15px}#ev .evL b{font-weight:400;color:#ffe082}
#ev .evTabs:empty{display:none}
#ev .evHt{width:100%;margin:0 0 12px;cursor:pointer;transition:transform .1s}#ev .evHt:active{transform:scale(.97)}
#ev .evBan .evHs{margin-top:6px;font:400 12.5px Lilita,Game,system-ui;letter-spacing:.3px;color:#f0e6ff;text-shadow:0 2px 0 #000}#ev .evHs b{font-weight:400;color:#ffe082}
#ev .evBan .evHd,#ev .evGp .evHd{position:absolute;right:5%;top:9%;width:16px;height:16px}
#ev .evGp{position:relative;box-sizing:border-box;aspect-ratio:900/360;border-radius:14px;overflow:hidden;background:url(img/gp/bg.webp) center 30%/cover;box-shadow:inset 0 0 0 3px #ffcf5a,0 0 16px #ffb30077,0 6px 10px #000a}
#ev .evGp img{position:absolute;left:50%;top:44%;height:78%;transform:translate(-50%,-50%);filter:drop-shadow(0 3px 6px #000)}
#ev .evGp span{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:9px;background:#e2213bdd;font:400 12px Lilita,Game,system-ui;color:#fff;letter-spacing:.3px}`;
let el,tab='A',view='hub';   // v16-274 (Marius): EVENTS HUB – like the Battle Hub: one banner per LIVE event, tap = its own page; calendar under them
function build(){if(el)return;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);el=document.createElement('div');el.id='ev';
  el.innerHTML='<div class="evTop"><button class="evX" data-e="x">↩</button><div class="evTi">EVENTS</div></div><div class="evTabs" id="evTabs"></div><div class="evB" id="evBody"></div>';document.body.appendChild(el);
  el.addEventListener('click',e=>{const t=e.target.closest('[data-e]');if(!t)return;const a=t.dataset.e;
    if(a==='x'){if(view==='rank'||view==='sched'){view='main';render();return;}if(view==='main'){view='hub';render();return;}el.classList.remove('open');dot();}
    else if(a==='ev'){tab=t.dataset.t;view='main';render();el.querySelector('.evB').scrollTop=0;}
    else if(a==='gp'){if(window.GPX)GPX.open();}
    else if(a==='tab'){tab=t.dataset.t;view='main';render();}
    else if(a==='cl')claim(t.dataset.t,+t.dataset.i);
    else if(a==='rk'){view='rank';render();showRank();}
    else if(a==='spin')spin();
    else if(a==='sch'){view='sched';render();}
    else if(a==='go'){const tb=tab,w=window.GOTO?GOTO(t.dataset.k,()=>{open(tb);}):null;if(w){el.classList.remove('open');if(window.GPX)GPX.close();}}   // v16-214: GO → the page of the quest, back here when it is closed
    else if(a==='wq'){const B=S().B,w=B.w,x=QL(B.k).find(z=>z[0]===t.dataset.q);if(!x||w.got[x[0]]||(w.q[x[0]]||0)<x[2])return;w.got[x[0]]=1;w.sp+=x[3];T().save();T().toast((B.k==='key'?'🔑':'🎡')+' +'+x[3]+' free spin',1800);render();}});}
const left=ms=>{const s=Math.max(0,ms/1000|0),d=s/86400|0,h=(s%86400)/3600|0,m=(s%3600)/60|0;return d?d+'d '+h+'h':h+'h '+String(m).padStart(2,'0')+'m';};
function render(){if(!el||!el.classList.contains('open'))return;const s=S();
  document.getElementById('evTabs').innerHTML='';
  if(view==='hub'){const b=document.getElementById('evBody');b.style.removeProperty('--c');b.innerHTML=hubHtml();return;}
  const st=s[tab],E=EV[st.k],c=cur(tab),sc=isW(st.k)?st.w.used:st.sc,body=document.getElementById('evBody');body.style.setProperty('--c',E.col);
  if(view==='sched'){body.innerHTML=schedHtml();return;}
  if(view==='rank'){body.innerHTML='<div class="evBan pic" style="--c:'+E.col+';--b:url(img/ui9/evb_'+E.bn+'.webp)"><h3>'+E.n+'<br>TOP 100</h3><div class="evT">⏳ ends in '+left(c.end-Date.now())+'</div></div><div id="evRkL"><div class="evP" style="text-align:center;margin:20px">Loading the ranking…</div></div>'+rkPrizes(st);return;}
  let h='<div class="evBan pic" style="--c:'+E.col+';--b:url(img/ui9/evb_'+E.bn+'.webp)"><h3>'+E.n+'</h3><div class="evT">⏳ ends in '+left(c.end-Date.now())+'</div></div><div class="evD">'+E.d+'</div>';
  h+='<div class="evSc"><span>'+(RW(st.k)?(st.k==='key'?'KEYS WON':'DIAMONDS WON'):'YOUR '+E.u.toUpperCase())+'</span> <b>'+NH(T().nf(RW(st.k)?rsc(st):sc),1.25)+'</b>'+(rk[st.id]&&rk[st.id].rank?' · RANK <b style="font-size:18px">#'+rk[st.id].rank+'</b>':'')+(EGO[st.k]?' <b class="evGo" data-e="go" data-k="'+EGO[st.k]+'">GO ›</b>':'')+'</div>';
  if(st.k==='cash'){const w=st.w,p=cwPrice(w),can=!spinning&&w.used<CW_MAX&&T().G.money>=p;h+='<div class="evW"><canvas id="evWh"></canvas><button class="evSpin'+(can?'':' dis')+'" data-e="spin">'+(w.used>=CW_MAX?'MAX SPINS':'SPIN · '+T().fmt(p))+'</button><div class="evP">Spins: <b>'+w.used+' / '+CW_MAX+'</b> · your cash: <b>'+T().fmt(T().G.money)+'</b> · next spin costs ×1.15</div><div class="evP">Prizes grow with your campaign stage. Parts upgrade your garages (LV 1-100).</div></div>';}
  else if(isW(st.k)){const w=st.w,can=w.sp>0&&!spinning,KR=st.k==='key';h+='<div class="evW"><canvas id="evWh"></canvas><button class="evSpin'+(can?'':' dis')+'" data-e="spin">SPIN · '+w.sp+' left'+(can?RD_:'')+'</button><div class="evP">Won in this event: '+(KR?'🔑':DM())+' <b>'+T().nf(w.won)+'</b>'+(KR?' keys':'')+'</div>'+(KR&&window.DGK?'<div class="evP">Your bonus keys: '+DGK.K.map(d=>'<img class="tki" src="img/dg/k_'+d+'.webp" alt=""> <b>'+DGK.bon(d)+'</b>').join(' &nbsp;')+(DGK.ok()?'':'<br>🔒 Dungeons open at stage 15 – your keys wait for you')+'</div>':'')+'</div>';
    h+='<div class="evS">TODAY\'S QUESTS · FREE SPINS</div>'+QL(st.k).map(x=>{const v=Math.min(x[2],w.q[x[0]]||0),ok=v>=x[2],got=w.got[x[0]];return '<div class="evM'+(got?' done':ok?' ok':'')+'"><div class="g">'+NH(v+'/'+x[2],1)+'</div><div class="r qt"><span class="qtx">'+x[1]+(!ok&&x[0]!=='login'?' <b class="evGo" data-e="go" data-k="'+x[0]+'">GO ›</b>':'')+'</span><div class="evPb"><i style="width:'+(v/x[2]*100)+'%"></i></div></div><button class="'+(ok&&!got?'':'dis')+'" data-e="wq" data-q="'+x[0]+'">'+(got?'✓':'+'+x[3]+(st.k==='key'?' 🔑':' 🎡'))+(ok&&!got?RD_:'')+'</button></div>';}).join('');}
  h+='<div class="evS">MILESTONE REWARDS</div>'+E.m.map((m,i)=>{const g=goal(st,m[0]),ok=sc>=g,got=st.cl.includes(i);return '<div class="evM'+(got?' done':ok?' ok':'')+'"><div class="g">'+evGoalIc(E)+NH(T().nf(g),T().nf(g).length>5?.85:1.1)+'</div><div class="r'+(Object.values(realRw(st,m[1])).filter(Boolean).length>1?' two':'')+'">'+rwBig(realRw(st,m[1]))+'<div class="evPb"><i style="width:'+Math.min(100,sc/g*100)+'%"></i></div></div><button class="'+(ok&&!got?'':'dis')+'" data-e="cl" data-t="'+tab+'" data-i="'+i+'">'+(got?'✓':'CLAIM')+(ok&&!got?RD_:'')+'</button></div>';}).join('');
  h+='<button class="evRk" data-e="rk">TOP 100 RANKING</button>'+rkPrizes(st);
  const nx=cur(tab,c.end+1000);h+='<div class="evNx">NEXT: '+evTabIc(EV[nx.k])+' '+EV[nx.k].n+' · starts in '+left(nx.start-Date.now())+'</div><button class="evSch" data-e="x">↩ ALL EVENTS</button>';
  body.innerHTML=h;if(isW(st.k)){wKind=st.k;drawWheel(document.getElementById('evWh'));}}
function rkPrizes(st){const k=EV[st.k].tkk,ic=k==='gt'?GT:k==='ct'?CT:k==='tk'?TK:'';return '<div class="evS">RANKING PRIZES</div><div class="evSn">sent by Mail when the event ends</div><div class="evPz">'+RANKRW.map(r=>'<div class="evPr">'+MDL(r[0],r[0]===r[1]?r[0]:r[0]+'-'+r[1])+'<span class="pz">'+rwBig(Object.assign({dm:k==='dm'?r[2]*1.5:r[2]},ic?{[k]:r[3]}:{}))+'</span></div>').join('')+'</div>';}
async function showRank(){const r=await rank(tab),L=document.getElementById('evRkL');if(!L)return;if(!r){L.innerHTML='<div class="evP" style="text-align:center;margin:20px">The ranking needs internet. Your score is saved and sent later.</div>';return;}
  rk[S()[tab].id]={rank:r.rank,t:Date.now()};
  L.innerHTML=(r.top.length?r.top.map((p,i)=>'<div class="evL'+(p.uid===r.me?' me':'')+'">'+MDL(i+1)+'<span>'+esc(p.name||'Mechanic')+'</span><b>'+T().nf(p.sc)+'</b></div>').join(''):'<div class="evP" style="text-align:center;margin:20px">Nobody yet – be the first!</div>')+(r.rank?'<div class="evL me">'+MDL(r.rank)+'<span>YOU</span><b>'+T().nf(r.sc)+'</b></div>':'');}
// v16-161 (Marius 22 nov): EVENT CALENDAR – the next events of both tracks with their exact dates (phone time)
const DTF=t=>new Date(t).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function schedHtml(){const now=Date.now(),L=[];for(const tr of ['A','B']){let t=now;for(let n=0;n<6;n++){const c=cur(tr,t);L.push({tr,...c});t=c.end+1000;}}
  L.sort((a,b)=>a.start-b.start||a.tr.localeCompare(b.tr));
  return '<div class="evS">EVENT CALENDAR</div><div class="evSn">2 events at the same time · each one lasts 3 days · your phone time</div>'+L.map(e=>{const E=EV[e.k],on=e.start<=now;return '<div class="evCal'+(on?' on':'')+'" style="--c:'+E.col+'"><i>'+evTabIc(E)+'</i><div><b>'+E.n+'</b><small>'+DTF(e.start)+' → '+DTF(e.end)+'</small></div><em>'+(on?'NOW · '+left(e.end-now)+' left':'in '+left(e.start-now))+'</em></div>';}).join('')+'<button class="evSch" data-e="x">↩ BACK</button>';}
// v16-274 EVENTS HUB: Grand Prix (only once it has started) + the 2 live time events, each with its own banner; then the calendar
const gpOn=()=>{const G=window.GPX;if(!G)return false;const a=G.T0,b=G.T1,n=Date.now();return a!==Infinity&&n>=a&&n<b+7*864e5;};
function tileHtml(tr){const st=S()[tr],E=EV[st.k],c=cur(tr),sc=isW(st.k)?st.w.used:st.sc,r=rk[st.id]&&rk[st.id].rank;
  return '<div class="evBan pic evHt" data-e="ev" data-t="'+tr+'" style="--c:'+E.col+';--b:url(img/ui9/evb_'+E.bn+'.webp)"><h3>'+E.n+'</h3><div class="evT">⏳ '+left(c.end-Date.now())+' left</div><div class="evHs">'+E.u.toUpperCase()+': <b>'+T().nf(sc)+'</b>'+(r?' · #'+r:'')+'</div>'+(trTodo(tr)?'<i class="rdd evHd"></i>':'')+'</div>';}
function hubHtml(){let h='<div class="evS">LIVE NOW</div>';
  if(gpOn()){const G=GPX,L=G.live();h+='<div class="evBan pic evHt" data-e="gp" style="--c:#ffb300;--b:url(img/ui9/evb_gp.webp)"><h3>TORQUE<br>GRAND PRIX</h3><div class="evT">'+(L?'🏁 LIVE NOW':'🏁 FINISHED')+'</div><div class="evHs">'+(L?'ONE TIME ONLY':'claim your rewards')+'</div>'+(G.todo&&G.todo()?'<i class="rdd evHd"></i>':'')+'</div>';}   // Marius' Grand Prix banner (24 nov)
  h+=tileHtml('A')+tileHtml('B');
  return h+calHtml();}
function calHtml(){const now=Date.now(),L=[];for(const tr of ['A','B']){let t=cur(tr).end+1000;for(let n=0;n<4;n++){const c=cur(tr,t);L.push({tr,...c});t=c.end+1000;}}
  L.sort((a,b)=>a.start-b.start||a.tr.localeCompare(b.tr));
  return '<div class="evS">📅 EVENT CALENDAR</div><div class="evSn">coming next · each event lasts 3 days · your phone time</div>'+L.map(e=>{const E=EV[e.k];return '<div class="evCal" style="--c:'+E.col+'"><i>'+evTabIc(E)+'</i><div><b>'+E.n+'</b><small>'+DTF(e.start)+' → '+DTF(e.end)+'</small></div><em>in '+left(e.start-now)+'</em></div>';}).join('');}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function open(tr){build();S();if(typeof tr==='string'){tab=tr;view='main';}else view='hub';el.classList.add('open');render();clearInterval(open.t);open.t=setInterval(()=>{if(!el.classList.contains('open')){clearInterval(open.t);return;}if(!spinning&&(view==='main'||view==='hub'))render();},30000);}
window.EVT={add,q,tick,open,dot,state:S,cur};
function boot(){if(!T()||!T().G){setTimeout(boot,500);return;}S();dmL=T().G.dm||0;const b=document.getElementById('evBtn');if(b)b.onclick=()=>open();dot();setInterval(()=>{S();dot();},60000);setTimeout(send,8000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
