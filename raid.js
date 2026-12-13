// =====================================================================
//  TORQUE EMPIRE · SERVER RAID (raid.js) · v16-408 (Marius 28 nov 2026)
//  „ceva diferit de World Boss… cross server… 2 boși, fiecare cu avantaj și dezavantaj la anumite clase (−100% = nu-i folosim)…
//   o armă pentru fiecare boss care apare în spatele formației, level up cu pietre (Lv 200), la fiecare 25 de nivele un slot de stat
//   (6 în total, ultimul la Lv 150), 6 culori de grad, replace cu pietre, pietrele se păstrează de la un boss la altul,
//   paliere gratis, daily quests, pachete cu diamante și cu € (max 3 ori), top ranking cu diamante și cărți de summon”
//  • 2 bosses, one per day (UTC day parity): IRON COLOSSUS (×2 Shocker / Sprayer / Racer, IMMUNE to Bruiser / Scanner / Medic)
//    and PHANTOM ENGINE (the other way round). Same 60 s endless-HP fight as the World Boss (battle.js rdGo / rdFinish).
//  • own AUTO TEAM per boss (the best 6 heroes of the 3 strong classes) – the main battle team is never changed.
//  • RAID WEAPON per boss, behind the team in the fight: Lv 0-200 (+0.5% ATK / HP / DEF per level, only in the Raid),
//    a stat slot every 25 levels (Lv 25 … 150), grades White → Red, REPLACE a slot with Raid Stones (you choose old / new).
//  • RAID STONES: one currency for both weapons – fights, daily tiers, daily missions, channel tiers, VIP 5+, Shop.
//  • CHANNEL = 5 servers (1-5, 6-10 …): one ranking + channel tiers (all attacks of the channel this week). Server: rdhit / rdrank.
//  • ONLY the owner's test account until the Grand Release (rule 28 nov).
//  Save: G.rd = {st, w:{A:{lv,pt,sl:[]},B:{…}}, d:{d,n,dmg,cl,q}, k:{wk,n,dmg,cl}, b:{d,n,wk,n2}, pend:[]}
// =====================================================================
(function(){
'use strict';
const T=()=>window.__TE,$=id=>document.getElementById(id);
const ON=()=>!!(window.SEC&&SEC.TEST_ACC);
const now=()=>(window.SEC&&SEC.now)?SEC.now():Date.now();
const DAY=864e5;
const dayN=()=>Math.floor(now()/DAY);                                    // UTC day number
const wkS=()=>{const d=Math.floor(now()/DAY);return (d-((d+3)%7))*DAY;}; // Monday 00:00 UTC (diamond-shop weekly limit)
// v16-410 (Marius 28 nov): a boss stays 3 days, then 3 days PAUSE, then the other boss (UTC days, the same for every server)
// period P = 3-day block: even = raid on, odd = pause · R = the raid now, or the one that just ended (channel tiers + ranking stay claimable in the pause) · boss = A on P%4==0, B on P%4==2
const EVD=3;const per=()=>{const d=dayN(),P=Math.floor(d/EVD),on=P%2===0,P0=on?P:P+1;return {P,on,P0,R:on?P:P-1,k:(P0/2)%2?'B':'A',st:P0*EVD*DAY,end:(P0+1)*EVD*DAY,day:on?d-P*EVD+1:0};};
const BOSS={
  A:{k:'A',n:'IRON COLOSSUS',m:'rdA',good:['elec','paint','tuning'],bad:['engine','inspect','service'],wn:'COLOSSUS BREAKER',col:'#ff9100',
     d:'A walking fortress of crushed trucks. Electric shocks, paint and speed break its armour – brute force, scanners and medics bounce off.'},
  B:{k:'B',n:'PHANTOM ENGINE',m:'rdB',good:['engine','inspect','service'],bad:['elec','paint','tuning'],wn:'PHANTOM PIERCER',col:'#b388ff',
     d:'A ghost engine that flickers in and out of the smoke. Heavy hits, scanners and medics find it – shocks, paint and racers pass right through.'}};
const curK=()=>per().k;   // boss of the running raid, or of the next one during the pause
// pictures – Marius' images replace the placeholders (IMG.has = picture exists)
const IMG={card:'img/raid/m_raid.webp',stone:'img/raid/stone.webp',bg:'img/raid/raid_bg.webp',arena:'img/raid/raid_arena.webp',
  bossA:'img/raid/boss_A.webp',bossB:'img/raid/boss_B.webp',wA:'img/raid/wpn_A.webp',wB:'img/raid/wpn_B.webp',title:'img/raid/title.webp',score:'img/raid/score.webp',ms0:'img/ci7/day.webp',ms1:'img/ci7/now.webp',ms2:'img/ci7/d7.webp',win:'img/ui5/win.webp',r1:'img/ui5/r1.webp',r2:'img/ui5/r2.webp',r3:'img/ui5/r3.webp',r4:'img/ui5/r4.webp',r5:'img/ui5/r5.webp'};
const HAS={card:1,stone:1,bg:1,arena:1,bossA:1,bossB:1,wA:1,wB:1,title:1,score:1,ms0:1,ms1:1,ms2:1,win:1,r1:1,r2:1,r3:1,r4:1,r5:1}; // v16-425: FORGE SCORE emblem (Marius' picture) // v16-409: Marius' pictures (tools/raid_cut.py) – battle bosses still the chapter-boss drawings until the animation sheets
const FB={bg:'img/forge/forge_bg.webp',arena:'img/wb/wb_arena.webp',bossA:'',bossB:'',wA:'img/forge/tool_m5_3.webp',wB:'img/forge/tool_m5_5.webp',title:''};
const im=k=>HAS[k]?IMG[k]:(FB[k]||'');
// ---------------------------------------------------------------- numbers
const TRY=3;                                   // fights a day
const LVMAX=200,SLOT_AT=[25,50,75,100,125,150];
const ST={atk:'ATK',hp:'HP',def:'DEF',cdm:'CRIT DMG',skd:'SKILL DMG',bos:'BOSS DMG'};
const SK=Object.keys(ST);
const GN=['White','Green','Blue','Purple','Gold','Red'],GC=['#e0e0e0','#4cdc4c','#29b6f6','#d05cff','#ffd21a','#ff3b3b'];
const GW=[40,26,17,10,5,2];                    // grade chances % (shown in the game – Google)
const SV={atk:[2,4,6,9,13,20],hp:[3,5,8,12,17,25],def:[3,5,8,12,17,25],cdm:[5,10,15,22,30,45],skd:[4,7,11,16,22,32],bos:[3,5,8,12,17,25]};
const RR=40;                                   // Raid Stones for one REPLACE
function chB(L){if(L<50)return 100;if(L<100)return 80-(L-50)*.6;if(L<150)return 50-(L-100)*.5;return 25-(L-150)*.3;}  // base chance %
const PITY=5;                                  // every failure +5%
const cost=L=>4+Math.floor(L/10)*2;            // Raid Stones per try
// v16-422 (Marius 29 nov, variant C – „ca în exemplu”): normal levels are SAFE – every UPGRADE fills the bar, a full bar = +1 Lv, no failure.
// Only the GRADE UP (Lv 39→40, 79→80 … 199→200 = new colour + big boost) is a % try: +10% after every failure, a failure costs the stones only.
const need=L=>Math.max(1,Math.round(70/chB(L)));       // UPGRADE taps for one normal level (1 up to Lv 100, then 2 … 7)
const isGU=L=>L<LVMAX&&(L+1)%40===0;                   // the next level is a new grade
const GUC=[80,60,45,35,25],GUP=10;const guCost=L=>cost(L)*3;
const guG=L=>Math.floor((L+1)/40)-1;
// FORGE SCORE (like the example): level + grade bonus + active stats → milestones with rewards, again every raid (reset with the weapon)
const MS=[{s:500,st:3},{s:1500,st:5},{s:3000,st:8},{s:5000,st:10,dm:100},{s:8000,st:12},{s:12000,st:15,dm:200},{s:17000,st:20},{s:22000,st:25,dm:300},{s:27000,st:30,dm:500}];
// LOCK a stat you like – REROLL ALL changes only the unlocked active slots
const RRA=30,LKC=15;
// RAID QUESTS – counted over the whole raid (3 days), like the example's Quest page
// v16-428 (Marius: „verifică să fie toate quests ok, să le putem face până pleacă bossul”): every quest fits in ONE raid (3 days):
// visits 1/2/3 days · attacks 3/6/9 (3 a day × 3 days) · level ups 15/30/50 (Lv 50 ≈ 450 stones, about what the free sources give in a raid) · 1 GRADE UP (Lv 40)
// they stay claimable in the pause and only reset when the next raid starts
const RQ=[{k:'ld',n:1,s:5},{k:'ld',n:2,s:8},{k:'ld',n:3,s:12},{k:'at',n:3,s:5},{k:'at',n:6,s:8},{k:'at',n:9,s:12},{k:'up',n:15,s:6},{k:'up',n:30,s:10},{k:'up',n:50,s:15},{k:'gu',n:1,s:20}];
const RQT={ld:'Visit the raid: # days',at:'Attack the raid boss: # times',up:'Weapon level up: # times',gu:'Weapon GRADE UP: # times'};
const DT=[{b:3,s:3},{b:6,s:3},{b:10,s:4},{b:15,s:5},{b:22,s:5},{b:30,s:6},{b:40,s:7},{b:55,s:8}];    // today's damage (HP bars) → stones
const DQ=[{n:1,s:2,t:'Attack the raid boss once'},{n:3,s:5,t:'Use all 3 attacks today'}];
const CT=[{h:20,s:10},{h:60,s:15},{h:150,s:20},{h:300,s:30},{h:600,s:40},{h:1000,s:60}];                // channel attacks this week → stones
const RW=[[1,1,{dm:4000,tk:30,gt:15,rs:250}],[2,3,{dm:2500,tk:20,gt:10,rs:180}],[4,10,{dm:1500,tk:12,gt:6,rs:120}],[11,50,{dm:800,tk:6,gt:3,rs:80}],[51,100,{dm:400,tk:3,gt:2,rs:50}]]; // v16-427 better + Raid Stones (rs) // weekly, same table in server/online.js (RD_RW)
const SHOPD=[{k:'d1',st:30,dm:300,lim:3,per:'day'},{k:'d2',st:120,dm:1000,lim:3,per:'week'}];
// v16-428 (Marius: „pe lângă stones să primească și diamante… maxim pachetul 49.99”): stones + diamonds, max 3× each PER RAID – needs Play products (SOON)
// value: diamond packs ≈ 180-190 💎/€, the raid diamond shop ≈ 8-10 💎/stone → every pack ≈ 2.5-3× its price in diamonds (a bundle must beat the diamond packs)
const SHOPE=[{k:'e1',st:150,dm:300,price:'€4.99'},{k:'e2',st:350,dm:700,price:'€9.99'},{k:'e3',st:800,dm:1500,price:'€19.99'},{k:'e4',st:2200,dm:4000,price:'€49.99'}];
// ---------------------------------------------------------------- save
function S(){const G=T().G;if(!G.rd)G.rd={st:0,w:{},d:{},k:{},b:{},pend:[]};const r=G.rd;
  ['A','B'].forEach(k=>{if(!r.w[k])r.w[k]={lv:0,pt:0,sl:[]};const w=r.w[k];if(w.xp==null){w.xp=0;w.pt=0;}if(!w.lk)w.lk=[];if(!w.ms)w.ms=[];});if(!r.pend)r.pend=[];if(!r.tm)r.tm={};
  const d=dayN();if(r.d.d!==d)r.d={d,n:0,dmg:0,cl:[],q:[]};
  const E=per();if(r.k.wk!==E.R)r.k={wk:E.R,n:0,dmg:0,cl:[],ch:0,rank:0};if(!r.k.ld)r.k.ld=[];if(!r.k.e)r.k.e={};if(!r.k.q)r.k.q=[];   // channel tiers + ranking = per raid (3 days)
  // a NEW raid starts → the weapon of this boss starts again at Lv 0 with EMPTY stat slots (v16-411 Marius: „statusurile la zero tot timpul”) – only the stones are kept
  if(E.on&&r.ev!==E.P){r.ev=E.P;const w=r.w[E.k];w.lv=0;w.pt=0;w.sl=[];w.xp=0;w.lk=[];w.ms=[];}
  const w=wkS();
  if(r.b.d!==d){r.b.d=d;r.b.n=0;}if(r.b.wk!==w){r.b.wk=w;r.b.n2=0;}if(!r.b.e)r.b.e={};
  if(ON()&&!r.gift){r.gift=1;r.st+=3000;} // test account: something to test with
  return r;}
const save=()=>{try{T().save();}catch(e){}};
function sfx(k){try{if(window.TE_SFX)TE_SFX(k);}catch(e){}}
const SI=h=>'<img class="rdI" src="'+im('stone')+'" alt=""'+(h?' style="height:'+h+'"':'')+'>';
const CI=k=>'<img class="rdC" src="img/ui4/cls_'+k+'.webp" alt="">';
const RN=k=>{try{return CAMPAIGN.roleName?CAMPAIGN.roleName(k):k;}catch(e){return k;}};
const CLN={engine:'Bruiser',tuning:'Racer',inspect:'Scanner',service:'Medic',paint:'Sprayer',elec:'Shocker'};
const fd=n=>{try{return CAMPAIGN.fmtD(n);}catch(e){return String(Math.round(n||0));}};
// HP bar = ½ power of TODAY's raid team, fixed for the day at the first look (like the World Boss) – the bars are fair for every team
const LAY=()=>{const r=S();if(!r.d.L){try{r.d.L=CAMPAIGN.rdLayer(team(curK()));}catch(e){r.d.L=1000;}}return r.d.L||1000;};
const srv=()=>{try{return window.CLOUD&&CLOUD.srv?CLOUD.srv():1;}catch(e){return 1;}};
const chan=()=>Math.ceil((srv()||1)/5);
function give(n){if(!n)return;S().st+=n;save();}
// ---------------------------------------------------------------- weapon maths
function wSum(k){const w=S().w[k],o={atk:0,hp:0,def:0,cdm:0,skd:0,bos:0};(w.sl||[]).forEach((s,i)=>{if(s&&w.lv>=SLOT_AT[i])o[s.k]+=SV[s.k][s.g];});o.lv=w.lv*.5+gB(w.lv);return o;}
// v16-414 (Marius: "la fiecare trecere de grad pentru armă trebuie să avem big boost"): every new colour (Lv 40/80/120/160/200) a big jump in ATK/HP/DEF
// v16-428 (Marius: „să fie diferența între grade, ca whales să vadă diferența la raid boss, nu degeaba”): every grade also MULTIPLIES the raid damage
// White ×1 · Green ×1.25 · Blue ×1.6 · Purple ×2.1 · Gold ×2.8 · Red (Lv 200) ×3.8 – on top of the +% ATK, so a maxed weapon hits ≈ 8× a Lv 50 one
const GDM=[1,1.25,1.6,2.1,2.8,3.8],gM=lv=>GDM[Math.min(5,Math.floor(lv/40))];
const GBST=[0,10,15,20,25,30],gB=lv=>GBST.slice(0,Math.min(5,Math.floor(lv/40))+1).reduce((a,b)=>a+b,0);
function chance(k){const w=S().w[k];if(w.lv>=LVMAX)return 0;if(!isGU(w.lv))return 100;return Math.min(100,GUC[guG(w.lv)]+(w.pt||0));}
const tryCost=L=>isGU(L)?guCost(L):cost(L);
function score(k){const w=S().w[k];let sl=0;(w.sl||[]).forEach((x,i)=>{if(x&&w.lv>=SLOT_AT[i])sl+=SV[x.k][x.g];});return Math.round(w.lv*100+gB(w.lv)*50+sl*20);}
const fK=n=>n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+'K':String(n);
function msOK(k){const w=S().w[k],sc=score(k);return MS.map((m,i)=>i).filter(i=>!w.ms.includes(i)&&sc>=MS[i].s);}
function rqv(q){const r=S();return q.k==='ld'?r.k.ld.length:q.k==='at'?r.k.n:q.k==='up'?(r.k.up||0):(r.k.gu||0);}
function rqOK(){return RQ.map((q,i)=>i).filter(i=>!S().k.q.includes(i)&&rqv(RQ[i])>=RQ[i].n);}
function dqOK(){const r=S();return per().on&&DQ.some((q,i)=>!r.d.q.includes(i)&&r.d.n>=q.n);}
function rollG(){let r=Math.random()*100;for(let g=0;g<GW.length;g++){r-=GW[g];if(r<0)return g;}return 0;}
function rollS(){return {k:SK[Math.floor(Math.random()*SK.length)],g:rollG()};}
let CUR='A';
function mult(role,skill){const B0=BOSS[CUR];if(B0.bad.includes(role))return 0;const s=wSum(CUR);let a=(B0.good.includes(role)?2:1)*(1+(s.lv+s.atk+s.bos)/100)*gM(S().w[CUR].lv);if(skill)a*=1+s.skd/100;return a;}
function critK(){return 1+wSum(CUR).cdm/100;}
function taken(){const s=wSum(CUR);return 1/(1+(s.lv+s.hp+s.def)/100);}
// weapon picture behind the team (battle canvas)
const WIM={};function wImg(k){const u=im('w'+k);if(!u)return null;if(!WIM[u]){WIM[u]=new Image();WIM[u].decoding='async';WIM[u].src=u;}return WIM[u];}
function drawW(g,W,H,t,FY0,FY1){const i=wImg(CUR),w=S().w[CUR];if(!i||!i.complete||!i.naturalWidth)return;
  const sz=Math.min(W*.15,(FY1-FY0)*.3),x=W*.08,y=FY1+sz*.05+Math.sin(t*1.6)*3,gl=g.createRadialGradient(x,y,2,x,y,sz*.62); // v16-414: small, bottom-left floor, never over the heroes
  const c=GC[Math.min(5,Math.floor(w.lv/40))];gl.addColorStop(0,c+'88');gl.addColorStop(1,c+'00');g.save();g.globalAlpha=.85;g.fillStyle=gl;g.beginPath();g.arc(x,y,sz*.62,0,7);g.fill();
  g.globalAlpha=.95;const r=i.naturalWidth/i.naturalHeight,dw=Math.min(sz*r,sz*1.3),dh=dw/r;g.drawImage(i,x-dw/2,y-dh/2,dw,dh);
  g.globalAlpha=1;g.font='900 '+Math.round(sz*.26)+'px Game,system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=c;const tx='Lv '+w.lv;g.strokeText(tx,x,y+sz*.62);g.fillText(tx,x,y+sz*.62);g.restore();}
// v16-414 (Marius: "am nevoie de animație când dăm upgrade la arma de la raid boss")
// success: the weapon jumps + flashes in its grade colour, a ring and sparks burst out, "+1 Lv" flies up, the level number pops;
// every 40 levels (new colour) a bigger burst + "GRADE UP"; a new stat slot flashes. Failure: the weapon shakes red, "FAILED".
function playFx(){if(!FX||TAB!=='weapon')return;const f=FX;FX=null;const W=$('rdW'),box=W&&W.querySelector('.rdWp .f');if(!box)return;
  const c=getComputedStyle(box.closest('.rdBx')).getPropertyValue('--wc')||'#ffd54a';
  box.classList.remove('rdFxOk','rdFxNo','rdFxGr');void box.offsetWidth;box.classList.add(f.ok?(f.gr?'rdFxGr':'rdFxOk'):'rdFxNo');
  const L=document.createElement('div');L.className='rdFxL';L.style.setProperty('--fc',f.ok?c:'#ff5252');
  if(f.ok){const n=f.gr?16:10;let sp='';for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.3,d=(f.gr?70:48)+Math.random()*22;sp+='<i style="--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d)+'px;--dl:'+Math.round(Math.random()*90)+'ms"></i>';}
    L.innerHTML='<b class="rg"></b>'+(f.gr?'<b class="rg r2"></b>':'')+sp+'<em>'+(f.gr?'GRADE UP!':'+1 Lv')+'</em>'+(f.gr?'<em class="b2">×'+gM(f.lv)+' <span>RAID DAMAGE</span></em>':'');}
  else L.innerHTML='<b class="rg"></b><em>FAILED</em>';
  box.appendChild(L);const lv=W.querySelector('.rdWp .t b[style]');if(lv&&f.ok){lv.classList.add('rdFxN');}
  if(f.sl!=null){const b=W.querySelectorAll('.rdSl button')[f.sl];if(b)b.classList.add('rdFxS');}
  setTimeout(()=>{L.remove();box.classList.remove('rdFxOk','rdFxNo','rdFxGr');},f.gr?1700:1300);}
// ---------------------------------------------------------------- team
function autoTeam(k){try{return CAMPAIGN.rdBest(BOSS[k].good);}catch(e){return [];}}
// v16-414 (Marius: "auto team nu se schimbă, nu folosește eroi Mythic"): the raid team is ALWAYS the best 6 of the strong classes right now
// (Mythic heroes by their class) – new / stronger heroes go in by themselves, nothing saved can keep an old team
function team(k){return autoTeam(k).map(h=>h.id);}
// ---------------------------------------------------------------- styles + page
const css=document.createElement('style');css.textContent=`
.rdI{height:1.2em;vertical-align:-.28em;margin:0 1px}.rdC{height:26px;width:26px;object-fit:contain;vertical-align:middle}
#rdP{position:fixed;inset:0;z-index:30;display:none;justify-content:center;background:#07090d;font-family:Game,system-ui,sans-serif;color:#fff}
#rdP.open{display:flex}
#rdW{position:relative;width:min(100vw,480px);height:100%;background:#0b0e14 var(--bg) center top/cover no-repeat;display:flex;flex-direction:column;overflow:hidden;will-change:transform}
#rdW::before{content:'';position:absolute;inset:0;background:linear-gradient(#000a,#000c 45%,#000e);pointer-events:none}
.rdHd{position:relative;padding:calc(env(safe-area-inset-top) + 8px) 8px 4px;display:flex;align-items:center;gap:6px}
.rdHd .tt{flex:1;text-align:center;font-size:24px;font-weight:900;color:#ff5c8a;letter-spacing:1px;text-shadow:0 2px 0 #000,0 0 10px #ff2b6a88}
.rdHd img{flex:1;min-width:0;max-height:62px;object-fit:contain}
.rdBk{width:56px;height:38px;flex:none;border:0;background:url(img/raidbrand/ash-return.svg) center/contain no-repeat;font-size:0}
.rdRb{position:relative;display:flex;justify-content:center;gap:12px;padding:5px 8px;font-size:13px;font-weight:900;background:#0009;border-top:1px solid #ff5c8a44;border-bottom:1px solid #ff5c8a44}
.rdTb{position:relative;display:flex;gap:6px;padding:8px 10px}
.rdTb button{flex:1;height:40px;--bh:40px;border-style:solid;border-color:transparent;border-width:0;border-image:url(img/ui8/btn_grey_s.webp) 0 100 fill/0 calc(var(--bh)*1.08) stretch;background:none;color:#e8edf2;font:900 13px Game,system-ui;position:relative}
.rdTb button.on{border-image-source:url(img/ui8/btn_gold_s.webp);color:#3a2300}
.rdTb i,.rdDot{position:absolute;right:4px;top:4px;width:9px;height:9px;border-radius:50%;background:#ff2b2b;border:1.5px solid #fff}
.rdBd{position:relative;flex:1;overflow:auto;padding:4px 10px calc(env(safe-area-inset-bottom) + 18px)}
.rdBx{margin-top:10px;border-radius:14px;border:1px solid #ff5c8a44;background:#12151cdd;padding:10px}
.rdBx h4{margin:0 0 6px;font-size:13px;color:#ff8fb0;letter-spacing:.5px;display:flex;justify-content:space-between;gap:6px}.rdBx p{margin:0 0 6px;font-size:11px;color:#9aa4ae;line-height:1.35}
.rdBs{position:relative;border-radius:14px;overflow:hidden;border:2px solid var(--bc);box-shadow:0 0 14px var(--bc);height:210px;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(circle at 50% 60%,var(--bc) 0,#000 70%)}
.rdBs img{height:100%;max-width:100%;object-fit:contain;filter:drop-shadow(0 6px 8px #000a)}.rdBs .q{font-size:64px;margin-bottom:40px;opacity:.5}
.rdBs b{position:absolute;top:8px;left:0;right:0;text-align:center;font-size:22px;color:var(--bc);text-shadow:0 2px 4px #000,0 0 8px #000}
.rdBs small{position:absolute;bottom:6px;left:0;right:0;text-align:center;font-size:11px;color:#cfd8dc;text-shadow:0 1px 2px #000}
.rdCl{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:900;margin:4px 0}.rdCl .l{width:96px;flex:none}.rdCl.g .l{color:#66ff99}.rdCl.b .l{color:#ff6b6b}.rdCl span.n{font-size:10px;color:#cfd8dc;margin-right:4px}
.rdTm{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:6px 0}
.rdTm div{position:relative;aspect-ratio:1;border-radius:9px;border:2px solid var(--gc,#444);background:#1b2028;overflow:hidden}.rdTm img{width:100%;height:100%;object-fit:cover}.rdTm div.e{opacity:.35}
.rdRow{display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:3px 0;color:#7b858f}.rdRow.on{color:#ffd54a}.rdRow.ok{color:#66ff99}
.rdGo{width:100%;height:48px;--bh:48px;border-style:solid;border-color:transparent;border-width:0;border-image:url(img/ui8/btn_red_s.webp) 0 100 fill/0 calc(var(--bh)*1.08) stretch;background:none;color:#fff;font:900 16px Game,system-ui;text-shadow:0 2px 0 #0008;margin-top:8px;position:relative}
.rdGo.g{border-image-source:url(img/ui8/btn_gold_s.webp);color:#3a2300;text-shadow:none}.rdGo.bl{border-image-source:url(img/ui8/btn_blue_s.webp)}.rdGo.off{border-image-source:url(img/ui8/btn_grey_s.webp);color:#e8edf2}
.rdSm{height:34px;--bh:34px;font-size:12px;width:auto;padding:0 12px;margin:0}
.rdWs{display:flex;gap:6px}.rdWs button{flex:1}
.rdWp{display:flex;gap:12px;align-items:center}.rdWp .f{width:96px;height:96px;flex:none;border-radius:16px;border:2px solid var(--wc);box-shadow:0 0 12px var(--wc);background:#0d1016;display:flex;align-items:center;justify-content:center}.rdWp .f img{width:100%;height:100%;object-fit:contain}
.rdWp .f{position:relative}.rdFxL{position:absolute;inset:0;pointer-events:none;z-index:3}
.rdFxL .rg{position:absolute;left:50%;top:50%;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;border:3px solid var(--fc);box-shadow:0 0 14px var(--fc),inset 0 0 10px var(--fc);opacity:0;animation:rdRg .7s ease-out forwards}
.rdFxL .rg.r2{animation-delay:.18s;border-width:2px}
.rdFxL i{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 6px 2px var(--fc);opacity:0;animation:rdSp .75s ease-out var(--dl) forwards}
.rdFxL em{position:absolute;left:50%;top:10%;font:900 italic 20px Game,system-ui;white-space:nowrap;color:var(--fc);text-shadow:0 2px 0 #000,0 0 8px #000;transform:translateX(-50%);opacity:0;animation:rdTx 1.2s ease-out forwards}
.rdFxOk{animation:rdPop .55s cubic-bezier(.3,1.6,.5,1)}.rdFxGr{animation:rdPop .8s cubic-bezier(.3,1.8,.5,1)}.rdFxGr .rdFxL em{font-size:22px;color:#fff}.rdFxL em.b2{top:auto;bottom:-14px;font-size:14px;color:var(--fc);animation-duration:1.6s}
.rdFxOk::after,.rdFxGr::after{content:'';position:absolute;inset:-2px;border-radius:16px;background:radial-gradient(#fff,transparent 70%);opacity:0;animation:rdFl .45s ease-out}
.rdFxNo{animation:rdSh .45s linear;border-color:#ff5252!important;box-shadow:0 0 14px #ff5252!important}
.rdFxN{display:inline-block!important;animation:rdNp .5s cubic-bezier(.3,1.8,.5,1)}.rdFxS{animation:rdSl 1.1s ease-out 2}
@keyframes rdRg{0%{opacity:1;transform:scale(.5)}100%{opacity:0;transform:scale(1.9)}}
@keyframes rdSp{0%{opacity:1;transform:translate(0,0) scale(1.2)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}
@keyframes rdTx{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}20%{opacity:1;transform:translate(-50%,-6px) scale(1.15)}70%{opacity:1}100%{opacity:0;transform:translate(-50%,-38px) scale(1)}}
@keyframes rdPop{0%{transform:scale(1)}35%{transform:scale(1.2) rotate(-4deg)}100%{transform:scale(1)}}
@keyframes rdFl{0%{opacity:.9}100%{opacity:0}}
@keyframes rdSh{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px) rotate(-3deg)}40%{transform:translateX(6px) rotate(2deg)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@keyframes rdNp{0%{transform:scale(1)}40%{transform:scale(1.6)}100%{transform:scale(1)}}
@keyframes rdSl{0%{box-shadow:0 0 0 0 #fff}30%{box-shadow:0 0 18px 4px var(--gc);filter:brightness(1.6)}100%{box-shadow:0 0 0 0 transparent;filter:none}}
.rdWp .t b{display:block;font-size:16px}.rdWp .t span{font-size:12px;color:#cfd8dc}
.rdBar{height:8px;border-radius:4px;background:#2a2f36;overflow:hidden;margin:8px 0}.rdBar i{display:block;height:100%;background:var(--wc)}
.rdSt{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.rdSt div{background:#1b2028;border-radius:8px;padding:5px 2px;text-align:center;font-size:10px;color:#9aa4ae}.rdSt b{display:block;font-size:13px;color:#fff}
.rdSl{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:6px}
.rdSl button{position:relative;min-height:50px;border-radius:10px;border:2px solid var(--gc);background:#141820;color:#fff;font:900 12px Game,system-ui;text-align:left;padding:6px 8px}
.rdSl button small{display:block;font-size:9.5px;color:var(--gc)}.rdSl button.lk{border-color:#333;color:#6c757d}
.rdMsg{min-height:18px;text-align:center;font-weight:900;font-size:13px;margin-top:6px}
.rdPk{display:flex;align-items:center;gap:10px;border-radius:12px;background:#171b23;border:1px solid #ffffff1a;padding:8px;margin-top:8px}.rdPk .i{font-size:20px;font-weight:900;flex:1}.rdPk .i small{display:block;font-size:10px;color:#9aa4ae}
#rdP .rdTb button{font-size:12px}
.rdXp{position:relative;height:16px;border-radius:8px;background:#2a2f36;overflow:hidden;margin:6px 0;border:1px solid #ffffff22}.rdXp i{display:block;height:100%;background:linear-gradient(#5dffa5,#16b45e);transition:width .15s}.rdXp b{position:absolute;inset:0;text-align:center;font-size:11px;line-height:15px;text-shadow:0 1px 2px #000}
.rdXp.sm{height:6px;margin:4px 0 0;border:0}
.rdFs{display:flex;gap:10px;align-items:center}.rdFs .sc{position:relative;width:96px;height:112px;flex:none;text-align:center}.rdFs .sc i{position:absolute;left:0;top:0;width:96px;height:96px;filter:drop-shadow(0 0 8px #5ff3ff66)}.rdFs .sc img{width:100%;height:100%;object-fit:contain}
.rdFs .sc b{position:absolute;left:12%;right:12%;top:65px;height:21px;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;text-shadow:0 0 6px #5ff3ff,0 1px 2px #000;z-index:1}
.rdFs .sc small{position:absolute;left:-4px;right:-4px;bottom:0;font-size:9px;font-weight:900;color:#bff9ff;white-space:nowrap}.rdFs .tr{flex:1;min-width:0}
.rdFs .ms{display:flex;gap:3px;overflow-x:auto;padding:4px 0 2px}.rdFs .ms button{position:relative;flex:none;width:56px;height:64px;border:0;border-radius:0;background:url(img/ci7/day.webp) center/100% 100% no-repeat;color:#fff;font:900 12px Game,system-ui;padding:9px 3px 6px;text-align:center;line-height:1.15;text-shadow:0 1px 2px #000}
.rdFs .ms button b{display:block}.rdFs .ms button small{display:block;font-size:9px;color:#9fe8ff}.rdFs .ms button em{display:block;font-style:normal;font-size:9px;color:#9aa4ae}
.rdFs .ms button.can{background-image:url(img/ci7/now.webp)}.rdFs .ms button.top{width:62px;height:76px;background-image:url(img/ci7/d7.webp);padding-top:20px}.rdFs .ms button.got{opacity:.45;filter:grayscale(.6)}.rdFs .ms .rdDot{right:2px;top:2px}
.rdFs .ms button{filter:drop-shadow(0 0 3px #ff9d3a66)}.rdFs .ms button.can{animation:rdGlG 1.6s ease-in-out infinite}.rdFs .ms button.top{animation:rdGlR 1.3s ease-in-out infinite}.rdFs .ms button.got{animation:none}
.rdFs .sc i{animation:rdGlC 2.4s ease-in-out infinite}
@keyframes rdGlG{0%,100%{filter:drop-shadow(0 0 3px #ffd54a99)}50%{filter:drop-shadow(0 0 9px #ffe27a) brightness(1.12)}}
@keyframes rdGlR{0%,100%{filter:drop-shadow(0 0 4px #ff5a1f99)}50%{filter:drop-shadow(0 0 11px #ff7a2a) brightness(1.1)}}
@keyframes rdGlC{0%,100%{filter:drop-shadow(0 0 6px #5ff3ff66)}50%{filter:drop-shadow(0 0 14px #5ff3ffcc)}}
#rdW.lofx .rdFs .ms button,#rdW.lofx .rdFs .sc i{animation:none}@media (prefers-reduced-motion:reduce){.rdFs .ms button,.rdFs .sc i{animation:none!important}}
.rdPk .i .pd{font-size:16px;color:#9fe8ff;margin-left:6px}.rdFs .ms button.got em::after{content:' ✓';color:#66ff99}
.rdSl button.lkd{box-shadow:inset 0 0 0 2px #ffd54a}.rdLk{position:absolute;right:4px;top:4px;width:26px;height:26px;border-radius:8px;background:#0008;font-style:normal;font-size:14px;line-height:26px;text-align:center}.rdLk.on{background:#ffd54a33}
.rdGp{display:flex;align-items:baseline;gap:6px;margin:8px 0 2px;padding:6px 10px;border-radius:10px;border:2px solid var(--gc);background:linear-gradient(90deg,#000a,#0000);box-shadow:0 0 10px var(--gc);font-weight:900;font-size:12px;color:var(--gc)}.rdGp>span{flex:1}.rdGp b{font-size:22px;color:#fff;text-shadow:0 0 8px var(--gc)}.rdGp small{font-size:10px}
.rdRs{margin:12px 2px 0;text-align:center;font-size:12px;font-weight:900;color:#ff5252;text-shadow:0 1px 2px #000}
.rdQ{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #ffffff10;font-size:12px;color:#9aa4ae}.rdQ .t{flex:1}.rdQ.on{color:#ffd54a}.rdQ.ok{color:#66ff99;opacity:.7}.rdQ b{font-size:12px;white-space:nowrap}
.rdPd{display:flex;align-items:flex-end;gap:4px;margin:4px 0 8px}.rdPd>div{flex:1;min-width:0;text-align:center;padding:4px 2px 6px;background:radial-gradient(ellipse at 50% 100%,var(--pc,#fff3) 0,transparent 70%)}
.rdPd .p1{--pc:#ffd21a55}.rdPd .p2{--pc:#c0d4e044;padding-bottom:0}.rdPd .p3{--pc:#cd7f3244;padding-bottom:0}
.rdPd .av{position:relative;width:62px;height:66px;margin:0 auto}.rdPd .p1 .av{width:78px;height:83px}.rdPd .av .f{position:absolute;inset:0;background:center/100% 100% no-repeat;z-index:2}.rdPd .av .p{position:absolute;left:15%;right:15%;top:18%;bottom:27%;border-radius:6px;background:#111 center/cover;z-index:1}
.rdPd em{display:block;font-style:normal;font-size:18px;font-weight:900;color:#ffd21a;margin-top:-4px}.rdPd .p2 em{color:#c0d4e0}.rdPd .p3 em{color:#cd7f32}
.rdPd b{display:block;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rdPd small{font-size:9px;color:#9aa4ae}.rdPd span{display:block;font-size:12px;font-weight:900;color:#66ff99}
#rdX{position:fixed;inset:0;z-index:61;display:none;align-items:center;justify-content:center;background:rgba(2,3,6,.82);font-family:Game,system-ui,sans-serif;color:#fff}
#rdX.open{display:flex}#rdXB{position:relative;width:min(92vw,360px);max-height:90vh;overflow:auto;border-radius:16px;border:2px solid #ff5c8a;background:#12151c;padding:16px;will-change:transform}
#rdXB h3{margin:0 0 8px;font-size:17px;color:#ff8fb0}
#rdXB.winSk{--k:calc(min(100vw - 16px,430px)/948);width:calc(var(--k)*948);max-width:none;max-height:none;padding:0;background:none;border-radius:0;border-style:solid;border-color:transparent;border-width:calc(var(--k)*185) calc(var(--k)*50) calc(var(--k)*95);border-image:url(img/ui5/win.webp) 185 50 95 fill stretch;overflow:visible;filter:drop-shadow(0 12px 30px #000);box-sizing:border-box}
#rdXB.winSk .rdGo{margin-top:10px}#rdXB.winSk .rdCmp{margin:4px 0 6px}#rdXB .wR .wV img,#rdXB .wR em img{height:1.3em}#rdXB .wR .wV{white-space:nowrap;font-size:.95em}#rdXB .wR.rdRw .wV{font-size:.82em}#rdXB .wR.rdRw .wV img{height:1.25em}.rdCmp{display:flex;gap:8px}.rdCmp>div{flex:1;border-radius:10px;border:2px solid var(--gc);padding:8px;text-align:center;font-size:12px}.rdCmp b{display:block;font-size:15px;margin:3px 0}
`;document.head.appendChild(css);
const PG=document.createElement('div');PG.id='rdP';PG.innerHTML='<div id="rdW"></div>';document.body.appendChild(PG);
const PX=document.createElement('div');PX.id='rdX';PX.innerHTML='<div id="rdXB"></div>';document.body.appendChild(PX);
let TAB='raid',WK='A',MSG='',MOK=1,RK=null,RKT=0,FX=null,RRF=null,AU=0; // FX: v16-414 weapon upgrade animation {ok,lv,sl,gr}
// pictures decoded once (rule 28 nov: no flash)
const PRE=[];function preload(){if(PRE.length)return;Object.keys(IMG).forEach(k=>{const u=im(k);if(!u)return;const i=new Image();i.decoding='async';i.src=u;PRE.push(i);if(i.decode)i.decode().then(()=>{try{if(window.PAGEFX)PAGEFX.ready.add(new URL(u,location.href).href);}catch(e){}}).catch(()=>{});});}
function open(tab){if(!ON())return;preload();if(tab)TAB=tab;MSG='';WK=curK(); /* v16-428: the WEAPONS tab opens on the weapon of the boss that is here now */const r0=S();if(per().on&&!r0.k.ld.includes(dayN())){r0.k.ld.push(dayN());save();}sendHits();$('rdW').style.setProperty('--bg','url('+im('bg')+')');PG.classList.add('open');render();sfx('open');fetchRank();}
function closePage(){PG.classList.remove('open');}
function left(ms){ms=Math.max(0,ms);const h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return (h?h+'h ':'')+m+'m';}
function wOn(k){const E=per();return E.on&&E.k===k;}   // only the weapon of the boss that is here NOW can be upgraded
function canUp(k){const w=S().w[k];return wOn(k)&&w.lv<LVMAX&&S().st>=tryCost(w.lv);}
function wDot(k){return canUp(k)||msOK(k).length>0;}
function rDot(){const r=S();return per().on&&r.d.n<TRY||chOK().length>0;}
function qDot(){return dqOK()||rqOK().length>0;}
function todo(){if(!ON())return false;if(rDot()||qDot())return true;return per().on&&(wDot('A')||wDot('B'));}
function chOK(){const r=S();return r.k.n>0?CT.map((q,i)=>i).filter(i=>!r.k.cl.includes(i)&&(r.k.ch||0)>=CT[i].h):[];}
function render(){const r=S(),k=curK(),B0=BOSS[k],W=$('rdW');
  const tt=HAS.title?'<i class="rdPH" data-ph="title" style="flex:1;display:flex;justify-content:center"></i>':'<div class="tt">SERVER RAID</div>';
  let h='<div class="rdHd"><button class="rdBk" data-r="back" aria-label="back">↩</button>'+tt+'<div style="width:56px"></div></div>';
  h+='<div class="rdRb"><span>'+SI()+' '+r.st.toLocaleString('en')+'</span><span><span>CHANNEL</span> '+chan()+' · <span>SERVERS</span> '+((chan()-1)*5+1)+'-'+chan()*5+'</span></div>';
  const wd=wDot('A')||wDot('B');
  h+='<div class="rdTb">'+[['raid','RAID',rDot()],['weapon','WEAPONS',wd],['quest','QUESTS',qDot()],['shop','SHOP',0]].map(([t,n,d])=>'<button data-r="tab" data-t="'+t+'" class="'+(TAB===t?'on':'')+'">'+n+(d?'<i></i>':'')+'</button>').join('')+'</div><div class="rdBd">';
  if(TAB==='raid')h+=raidTab(r,k,B0);else if(TAB==='weapon')h+=wpnTab(r);else if(TAB==='quest')h+=qTab(r);else h+=shopTab(r);
  h+='</div>';W.innerHTML=h;W.classList.toggle('lofx',!!(window.GFX&&GFX.low));W.querySelectorAll('.rdPH').forEach(ph=>{const n=node(ph.dataset.ph);if(n)ph.appendChild(n);});playFx();
  if(RRF&&TAB==='weapon'){const bs=W.querySelectorAll('.rdSl>button');RRF.forEach(i=>{if(bs[i])bs[i].classList.add('rdFxS');});}RRF=null;}
// rule 28 nov (no flash): the big pictures are made ONCE and moved back into the new HTML
const NODES={};function node(k){const u=im(k);if(!u)return null;if(!NODES[k]){const i=new Image();i.decoding='async';i.src=u;i.alt='';if(k==='title')i.style.cssText='max-height:62px;max-width:100%;object-fit:contain';NODES[k]=i;}return NODES[k];}
function raidTab(r,k,B0){const L=LAY(),E=per();let h='';
  const bi=im('boss'+k);
  h+='<div class="rdBs" style="--bc:'+B0.col+'"><b>'+B0.n+'</b>'+(bi?'<i class="rdPH" data-ph="boss'+k+'" style="height:88%;display:flex;align-items:flex-end"></i>':'<div class="q">👹</div>')+'<small>'+(E.on?'<span>RAID DAY</span> '+E.day+'/'+EVD+' · <span>ends in</span> '+left(E.end-now()):'<span>PAUSE · NEXT RAID IN</span> '+left(E.st-now()))+'</small></div>';
  h+='<div class="rdBx"><div class="rdCl g"><span class="l">×2 DAMAGE</span>'+B0.good.map(c=>CI(c)+'<span class="n">'+CLN[c]+'</span>').join('')+'</div><div class="rdCl b"><span class="l">IMMUNE · 0</span>'+B0.bad.map(c=>CI(c)+'<span class="n">'+CLN[c]+'</span>').join('')+'</div><p>'+B0.d+'</p></div>';
  const tm=team(k),HB=T().HB,O=T().G.h.own;let pw=0;try{pw=autoTeam(k).filter(x=>tm.includes(x.id)).reduce((a,x)=>a+x.pw,0);}catch(e){}
  h+='<div class="rdBx"><h4><span>RAID TEAM</span><button class="rdGo bl rdSm" data-r="auto">AUTO TEAM</button></h4><div class="rdTm">'+[0,1,2,3,4,5].map(i=>{const id=tm[i],H=id&&HB[id];if(!H)return '<div class="e"></div>';let u='';try{u=CAMPAIGN.portraitURL(H);}catch(e){}return '<div style="--gc:'+(['#9e9e9e','#4cdc4c','#29b6f6','#d05cff','#ffd21a','#ff3b3b'][H.gr||0])+'"><img src="'+u+'" alt=""></div>';}).join('')+'</div>'+
    '<p>'+(tm.length?'<span>Only for the raid – your battle team does not change.</span>'+(pw?' · <span>POWER</span> '+fd(pw):''):'<span>No heroes of these classes yet – summon some!</span>')+'</p></div>';
  const tl=TRY-r.d.n;
  if(!E.on)h+='<button class="rdGo off" data-r="fight"><span>PAUSE · NEXT RAID IN</span> '+left(E.st-now())+'</button><div class="rdBx"><p><span>Every boss stays 3 days, then 3 days of pause. When a new raid starts, its weapon starts again at Lv 0 with empty stat slots – only your Raid Stones are kept. Save stones in the pause to go higher!</span></p></div>';
  else{h+='<button class="rdGo'+(tl>0&&tm.length?'':' off')+'" data-r="fight">'+(tl>0?'<span>ATTACK · 60 s</span> ('+tl+'/'+TRY+')':'<span>NO ATTACKS LEFT · NEW TOMORROW</span>')+(tl>0&&tm.length?'<i class="rdDot"></i>':'')+'</button>';
  h+='<div class="rdBx"><h4><span>TODAY\'S DAMAGE</span><b>'+fd(r.d.dmg)+'</b></h4><p><span>Every attack:</span> '+SI()+' <span>Raid Stones by damage. Tiers by HP bars – they arrive by themselves.</span></p>'+
    DT.map((q,i)=>{const got=r.d.cl.includes(i);return '<div class="rdRow'+(got?' ok':'')+'"><span><b>'+fd(q.b*L)+'</b> ('+q.b+' <span>bars</span>)</span><b>'+SI()+' +'+q.s+(got?' ✓':'')+'</b></div>';}).join('')+'</div>';
  }
  const ch=r.k.ch||0;
  h+='<div class="rdBx"><h4><span>CHANNEL REWARDS · THIS RAID</span><b>'+ch.toLocaleString('en')+' <span>attacks</span></b></h4><p><span>All players of the 5 servers attack together. Attack at least once in this raid to claim.</span></p>'+
    CT.map((q,i)=>{const got=r.k.cl.includes(i),ok=r.k.n>0&&ch>=q.h;return '<div class="rdRow'+(got?' ok':ok?' on':'')+'"><span><b>'+q.h.toLocaleString('en')+'</b> <span>attacks</span></span>'+(got?'<b>'+SI()+' +'+q.s+' ✓</b>':ok?'<button class="rdGo g rdSm" data-r="ct" data-i="'+i+'">'+SI()+' +'+q.s+'</button>':'<b>'+SI()+' +'+q.s+'</b>')+'</div>';}).join('')+'</div>';
  h+='<div class="rdBx"><h4><span>RANKING · CHANNEL</span> '+chan()+'<b>'+(r.k.rank?'#'+r.k.rank:'–')+'</b></h4><p><span>Total damage of this raid (3 days). Rewards by Mail when it ends.</span></p><button class="rdGo bl" data-r="rank">RANKING</button></div>';
  return h;}
function wpnTab(r){const k=WK,B0=BOSS[k],w=r.w[k],s=wSum(k),c=GC[Math.min(5,Math.floor(w.lv/40))],mx=w.lv>=LVMAX,co=tryCost(w.lv),ch=chance(k),ok=canUp(k);let h='';
  h+='<div class="rdWs">'+['A','B'].map(x=>'<button class="rdGo '+(x===k?'g':'off')+' rdSm" style="height:40px" data-r="wk" data-k="'+x+'">'+BOSS[x].wn+(canUp(x)?'<i class="rdDot"></i>':'')+'</button>').join('')+'</div>';
  {const sc=score(k),ni=MS.findIndex(m=>sc<m.s),nx=ni<0?null:MS[ni],pv=ni<=0?0:MS[ni-1].s,okm=msOK(k);
   h+='<div class="rdBx rdFs" style="--wc:'+c+'"><div class="sc"><i class="rdPH" data-ph="score"></i><b>'+fK(sc)+'</b><small>FORGE SCORE</small></div><div class="tr"><div class="rdXp"><i style="width:'+(nx?Math.min(100,(sc-pv)/(nx.s-pv)*100):100)+'%"></i><b>'+(nx?fK(sc)+' / '+fK(nx.s):'MAX')+'</b></div>'+
     '<div class="ms">'+MS.map((m,i)=>{const got=w.ms.includes(i),can=okm.includes(i);return '<button class="'+(got?'got':can?'can':'')+(i===MS.length-1?' top':'')+'" data-r="ms" data-i="'+i+'">'+SI('1em')+'<b>'+m.st+'</b>'+(m.dm?'<small><img class="rdI" src="img/ui/diamond.svg" alt="">'+m.dm+'</small>':'')+'<em>'+fK(m.s)+'</em>'+(can?'<i class="rdDot"></i>':'')+'</button>';}).join('')+'</div></div></div>';}
  h+='<div class="rdBx" style="--wc:'+c+'"><div class="rdWp"><div class="f"><i class="rdPH" data-ph="w'+k+'" style="width:84%;height:84%;display:flex;align-items:center;justify-content:center"></i></div><div class="t"><b>'+B0.wn+'</b><span><span>for</span> '+B0.n+'</span><br><span>Lv</span> <b style="display:inline;font-size:20px;color:'+c+'">'+w.lv+'</b> / '+LVMAX+'</div></div>';
  h+='<div class="rdBar"><i style="width:'+(w.lv/LVMAX*100)+'%"></i></div>';
  h+='<div class="rdSt"><div>ATK<b>+'+(s.lv+s.atk).toFixed(1)+'%</b></div><div>HP<b>+'+(s.lv+s.hp).toFixed(1)+'%</b></div><div>DEF<b>+'+(s.lv+s.def).toFixed(1)+'%</b></div><div>CRIT DMG<b>+'+s.cdm+'%</b></div><div>SKILL DMG<b>+'+s.skd+'%</b></div><div>BOSS DMG<b>+'+s.bos+'%</b></div></div>';
  h+='<p style="margin-top:6px">'+'<span>Only in the SERVER RAID against this boss. Every level +0.5% ATK / HP / DEF.</span></p>';
  {const g=Math.min(5,Math.floor(w.lv/40));h+='<div class="rdGp" style="--gc:'+c+'"><span><span>GRADE POWER</span> · '+GN[g].toUpperCase()+'</span><b>×'+GDM[g]+'</b><small><span>RAID DAMAGE</span></small></div>';
   h+='<div class="rdRow" style="color:'+c+'"><span><span>GRADE BONUS</span> · '+GN[g].toUpperCase()+'</span><b>+'+gB(w.lv)+'% ATK / HP / DEF</b></div>'+(g<5?'<div class="rdRow" style="color:'+GC[g+1]+'"><span><span>NEXT GRADE</span> · Lv '+(g+1)*40+' · '+GN[g+1].toUpperCase()+'</span><b>×'+GDM[g+1]+' · +'+GBST[g+1]+'%</b></div>':'');}
  if(!wOn(k))h+='<div class="rdRow"><span>'+(per().on?'<span>Only during its own raid – now:</span> '+BOSS[curK()].n:'<span>Pause – upgrades open when the raid starts.</span>')+'</span></div><button class="rdGo off">🔒 <span>UPGRADE</span></button>';
  else if(mx)h+='<button class="rdGo off">MAX LEVEL</button>';
  else if(isGU(w.lv)){const g=guG(w.lv)+1,gc=GC[g];
    h+='<div class="rdRow on" style="color:'+gc+'"><span><span>GRADE UP</span> → Lv '+(w.lv+1)+' · '+GN[g].toUpperCase()+'</span><b>'+Math.round(ch)+'%</b></div><p><span>Base chance</span> '+GUC[g-1]+'%'+(w.pt?' <span>+ '+w.pt+'% from failed tries</span>':'')+'. <span>Every failure: +10% next time. A failed try costs the stones only.</span></p>';
    h+='<button class="rdGo'+(ok?' g':' off')+'" data-r="up">'+(ok?'<span>GRADE UP</span> · '+SI()+' '+co:'<span>NOT ENOUGH</span> · '+SI()+' '+co+' / '+r.st)+'</button>';}
  else{const nd=need(w.lv),xp=w.xp||0;
    h+='<div class="rdRow on"><span><span>LEVEL UP → Lv</span> '+(w.lv+1)+'</span><b><span>SAFE</span> ✓</b></div>';
    h+='<div class="rdXp"><i style="width:'+(xp/nd*100)+'%"></i><b>'+xp+' / '+nd+'</b></div><p><span>Every UPGRADE fills the bar – no failure. Only the GRADE UP (every 40 levels) is a chance.</span></p>';
    h+='<div class="rdWs"><button class="rdGo'+(ok?' g':' off')+'" style="flex:2" data-r="up">'+(ok?'<span>UPGRADE</span> · '+SI()+' '+co:'<span>NOT ENOUGH</span> · '+SI()+' '+co+' / '+r.st)+'</button><button class="rdGo '+(AU?'':(ok?'bl':'off'))+'" style="flex:1" data-r="auto2">'+(AU?'STOP':'AUTO')+'</button></div>';}
  h+='<div class="rdMsg" style="color:'+(MOK?'#66ff99':'#ff6b6b')+'">'+MSG+'</div>';
  const ra=rrIdx(k),rc=rrCost(k);
  h+='<h4 style="margin:10px 0 0;font-size:13px;color:#ff8fb0;display:flex;justify-content:space-between;align-items:center"><span>STAT SLOTS</span>'+(wOn(k)&&ra.length?'<button class="rdGo '+(r.st>=rc?'bl':'off')+' rdSm" data-r="rra"><span>REROLL ALL</span> · '+SI()+' '+rc+'</button>':'')+'</h4><div class="rdSl">'+SLOT_AT.map((L,i)=>{const sl=w.sl[i];if(!sl)return '<button class="lk" data-r="slk" data-i="'+i+'">🔒 <span>SLOT</span> '+(i+1)+'<small>Lv '+L+'</small></button>';
      const act=w.lv>=L,lk=!!w.lk[i];return '<button class="'+(lk?'lkd':'')+'" style="--gc:'+GC[sl.g]+(act?'':';opacity:.45')+'" data-r="sl" data-i="'+i+'"><span>'+ST[sl.k]+'</span> +'+SV[sl.k][sl.g]+'%<small><span>'+GN[sl.g].toUpperCase()+'</span> · '+(act?(lk?'<span>LOCKED</span>':'<span>TAP TO REPLACE</span>'):'🔒 <span>ACTIVE AT Lv</span> '+L)+'</small>'+(act?'<i class="rdLk'+(lk?' on':'')+'" data-r="lk" data-i="'+i+'">'+(lk?'🔒':'🔓')+'</i>':'')+'</button>';}).join('')+'</div>'+
    (w.sl.some(Boolean)?'<p style="margin-top:6px"><span>Lock the stats you like</span> (🔓 → 🔒, '+SI()+' +'+LKC+' <span>each</span>) – <span>REROLL ALL changes only the others.</span></p>':'')+'</div>';
  h+='<div class="rdBx"><h4><span>CHANCES OF A NEW STAT</span></h4>'+GN.map((n,g)=>'<div class="rdRow" style="color:'+GC[g]+'"><span>'+n.toUpperCase()+'</span><b>'+GW[g]+'%</b></div>').join('')+'<p><span>Every stat has the same chance (1 in 6). The same stat can come twice.</span></p></div>';
  h+='<p class="rdRs">⚠ <span>Weapon level, stats and FORGE SCORE reset when a new raid starts – only the Raid Stones are kept.</span></p>';
  return h;}
function qTab(r){const E=per();let h='';
  h+='<div class="rdBx"><h4><span>DAILY MISSIONS</span></h4>'+DQ.map((q,i)=>{const got=r.d.q.includes(i),ok=E.on&&r.d.n>=q.n;return '<div class="rdRow'+(got?' ok':ok?' on':'')+'"><span>'+q.t+' ('+Math.min(r.d.n,q.n)+'/'+q.n+')</span>'+(got?'<b>✓</b>':ok?'<button class="rdGo g rdSm" data-r="dq" data-i="'+i+'">'+SI()+' +'+q.s+'</button>':'<b>'+SI()+' +'+q.s+'</b>')+'</div>';}).join('')+'</div>';
  h+='<div class="rdBx"><h4><span>RAID QUESTS · THIS RAID</span></h4><p><span>Counted over the whole raid (3 days). Claim them before the next raid starts.</span></p>'+RQ.map((q,i)=>{const v=rqv(q),got=r.k.q.includes(i),ok=v>=q.n;
    return '<div class="rdQ'+(got?' ok':ok?' on':'')+'"><div class="t">'+RQT[q.k].replace('#',q.n)+' ('+Math.min(v,q.n)+'/'+q.n+')<div class="rdXp sm"><i style="width:'+Math.min(100,v/q.n*100)+'%"></i></div></div>'+(got?'<b class="ck">✓</b>':ok?'<button class="rdGo g rdSm" data-r="rq" data-i="'+i+'">'+SI()+' +'+q.s+'</button>':'<b>'+SI()+' +'+q.s+'</b>')+'</div>';}).join('')+'</div>';
  return h;}
function shopTab(r){let h='<div class="rdBx"><h4><span>RAID STONES</span><b>'+SI()+' '+r.st.toLocaleString('en')+'</b></h4><p><span>One currency for both raid weapons – keep it from one boss to the other.</span></p>';
  h+=SHOPD.map(p=>{const n=p.per==='day'?r.b.n:r.b.n2,lft=p.lim-n;return '<div class="rdPk"><div class="i">'+SI('1.3em')+' '+p.st+'<small>'+lft+' / '+p.lim+' '+(p.per==='day'?'<span>today</span>':'<span>this week</span>')+'</small></div><button class="rdGo '+(lft>0?'g':'off')+' rdSm" style="height:40px" data-r="buyd" data-k="'+p.k+'"><img class="rdI" src="img/ui/diamond.svg" alt=""> '+p.dm.toLocaleString('en')+'</button></div>';}).join('');
  h+=SHOPE.map(p=>{const n=(r.k.e||{})[p.k]||0;return '<div class="rdPk"><div class="i">'+SI('1.3em')+' '+p.st.toLocaleString('en')+' <span class="pd"><img class="rdI" src="img/ui/diamond.svg" alt=""> '+p.dm.toLocaleString('en')+'</span><small>'+n+' / 3 · <span>max 3 per raid</span></small></div><button class="rdGo off rdSm" style="height:40px" data-r="buye">'+p.price+' · SOON</button></div>';}).join('');
  h+='</div>';return h;}
// ---------------------------------------------------------------- actions
function fight(){const r=S(),k=curK();if(!per().on){T().toast('Pause · the next raid starts soon',2400);return;}if(r.d.n>=TRY){T().toast('No attacks left today · new tomorrow',2400);return;}
  const tm=team(k);if(!tm.length){T().toast('No heroes of these classes yet',2400);return;}
  if(!window.CAMPAIGN||!CAMPAIGN.rdGo)return;CUR=k;r.d.n++;save();closePage();
  if(!CAMPAIGN.rdGo(LAY(),k,tm)){r.d.n--;save();open('raid');}}
function done(dmg,bk){const r=S(),L=LAY(),bars=dmg/L,st=Math.max(1,Math.min(10,Math.round(1+bars/5)));
  r.d.dmg+=dmg;r.k.dmg+=dmg;r.k.n++;r.st+=st;const nt=[];DT.forEach((q,i)=>{if(!r.d.cl.includes(i)&&r.d.dmg>=q.b*L){r.d.cl.push(i);r.st+=q.s;nt.push(q);}});
  if(dmg>0)r.pend.push({d:dmg,t:now(),b:bk||CUR});save();sendHits();
  return {n:BOSS[bk||CUR].n,html:'<div class="wbRL"><span>'+bars.toFixed(1)+' HP BARS</span> · '+SI()+' <span>+'+st+' Raid Stones</span></div>'+nt.map(q=>'<div class="wbRN">🎁 <b>'+fd(q.b*L)+'</b> · '+SI()+' +'+q.s+'</div>').join('')+'<div class="wbRL"><span>TODAY</span> <b>'+fd(r.d.dmg)+'</b> · <span>'+(TRY-r.d.n)+'/'+TRY+' attacks left</span></div>'};}
function lvUp(w,r){const g0=Math.floor(w.lv/40);w.lv++;w.xp=0;w.pt=0;r.k.up=(r.k.up||0)+1;const gr=Math.floor(w.lv/40)>g0;if(gr)r.k.gu=(r.k.gu||0)+1;
  MOK=1;MSG='✔ Lv '+w.lv;FX={ok:1,lv:w.lv,gr};const si=SLOT_AT.indexOf(w.lv);if(si>=0&&!w.sl[si]){w.sl[si]=rollS();FX.sl=si;MSG+=' · 🔓 <span>NEW STAT SLOT</span>';}sfx('upgrade');}
// v16-422 variant C: normal level = safe bar · grade up = % try (+10% after a failure)
function up(auto){const k=WK,r=S(),w=r.w[k];if(!canUp(k))return false;const L=w.lv;
  if(isGU(L)){if(auto)return false;r.st-=guCost(L);if(Math.random()*100<chance(k))lvUp(w,r);else{w.pt=(w.pt||0)+GUP;MOK=0;FX={ok:0};MSG='✖ <span>Failed</span> · <span>+10% chance next time</span>';sfx('deny');}}
  else{r.st-=cost(L);w.xp=(w.xp||0)+1;if(w.xp>=need(L))lvUp(w,r);else{MOK=1;MSG='';sfx('tap');}}
  if(!auto)save();render();return true;}
// AUTO: safe levels one after another; stops before a GRADE UP, at a new stat slot, or when the stones run out
function autoGo(){if(AU){stopA();return;}if(!canUp(WK)||isGU(S().w[WK].lv))return;AU=setInterval(()=>{const w=S().w[WK];
  if(!PG.classList.contains('open')||TAB!=='weapon'||!canUp(WK)||isGU(w.lv)){stopA();return;}const n0=w.sl.filter(Boolean).length;up(1);if(S().w[WK].sl.filter(Boolean).length>n0)stopA();},170);render();}
function stopA(noR){if(!AU)return;clearInterval(AU);AU=0;save();if(!noR&&PG.classList.contains('open'))render();}
function rrIdx(k){const w=S().w[k];return SLOT_AT.map((L,i)=>i).filter(i=>w.sl[i]&&w.lv>=SLOT_AT[i]&&!w.lk[i]);}
function rrCost(k){const w=S().w[k];return rrIdx(k).length*RRA+SLOT_AT.filter((L,i)=>w.sl[i]&&w.lv>=L&&w.lk[i]).length*LKC;}
function rrAll(){const k=WK,r=S(),w=r.w[k],ix=rrIdx(k),c=rrCost(k);if(!wOn(k)||!ix.length)return;if(r.st<c){T().toast('Not enough Raid Stones',2000);return;}
  r.st-=c;ix.forEach(i=>{w.sl[i]=rollS();});RRF=ix;MOK=1;MSG='🎲 <span>REROLL ALL</span> · '+ix.length;save();sfx('upgrade');render();}
let RP=null;
function replace(i){const w=S().w[WK],o=w.sl[i];if(!o)return;if(w.lk[i]){T().toast('🔒 Unlock this stat first',2000);return;}if(!wOn(WK)||w.lv<SLOT_AT[i]){T().toast('🔓 Unlocks at Lv '+SLOT_AT[i],2000);return;}RP={i,o,n:null};repR();PX.classList.add('open');}
// v16-427 (Marius: „la pagini de genul nu poți face nimic?”): the raid windows use the game's own window skin (img/ui5/win.webp, .winSk) + row plates (.wR g0-g6)
function win(t,html,noX){const b=$('rdXB');b.className='winSk';b.innerHTML='<div class="wT">'+t+'</div>'+(noX?'':'<button class="wX" data-x="x" aria-label="close"></button>')+'<div class="wIn">'+html+'</div>';const i=b.querySelector('.wIn');if(i)i.scrollTop=0;}
const row=(g,a,v)=>'<div class="wR g'+g+'"><span>'+a+'</span>'+(v!=null?'<b class="wV">'+v+'</b>':'')+'</div>';
function repR(){const r=S(),q=RP;if(!q)return;const card=(s,t)=>'<div style="--gc:'+GC[s.g]+'"><small>'+t+'</small><b style="color:'+GC[s.g]+'"><span>'+ST[s.k]+'</span> +'+SV[s.k][s.g]+'%</b><span>'+GN[s.g].toUpperCase()+'</span></div>';
  let h='';
  if(!q.n)h+='<div class="rdCmp">'+card(q.o,'NOW')+'</div><div class="wP">A new random stat and grade (chances on the WEAPONS page). Then you choose which one to keep.</div><button class="rdGo'+(r.st>=RR?' g':' off')+'" data-x="roll"><span>REPLACE</span> '+SI()+' '+RR+'</button>';
  else h+='<div class="rdCmp">'+card(q.o,'OLD')+card(q.n,'NEW')+'</div><div class="rdWs"><button class="rdGo bl" data-x="old">KEEP OLD</button><button class="rdGo g" data-x="new">TAKE NEW</button></div>';
  win('<span>REPLACE · SLOT</span> '+(q.i+1),h,!!q.n);}
PX.addEventListener('click',e=>{if(e.target===PX&&!(RP&&RP.n)){PX.classList.remove('open');RP=null;render();return;}const el=e.target.closest('[data-x]');if(!el||!RP)return;const a=el.dataset.x,r=S();
  if(a==='x'){PX.classList.remove('open');RP=null;render();}
  else if(a==='roll'){if(r.st<RR){T().toast('Not enough Raid Stones',2000);return;}r.st-=RR;RP.n=rollS();save();sfx('upgrade');repR();}
  else if(a==='old'||a==='new'){if(a==='new')r.w[WK].sl[RP.i]=RP.n;save();PX.classList.remove('open');RP=null;render();sfx('tap');}});
function buyD(k){const p=SHOPD.find(x=>x.k===k),r=S();if(!p)return;const n=p.per==='day'?r.b.n:r.b.n2;if(n>=p.lim){T().toast('Limit reached',2000);return;}
  const G=T().G;if((G.dm||0)<p.dm){T().toast('Not enough diamonds',2000);return;}
  G.dm-=p.dm;r.st+=p.st;if(p.per==='day')r.b.n++;else r.b.n2++;save();sfx('reward');render();}
PG.addEventListener('click',e=>{const el=e.target.closest('[data-r]');if(!el)return;const a=el.dataset.r,r=S();
  if(a==='back'){stopA(1);closePage();sfx('close');}
  else if(a==='tab'){stopA(1);TAB=el.dataset.t;MSG='';sfx('tap');render();}
  else if(a==='fight')fight();
  else if(a==='auto'){const k=curK();r.tm[k]=autoTeam(k).map(h=>h.id);save();sfx('tap');render();T().toast('AUTO TEAM · the best heroes of the strong classes',2200);}
  else if(a==='dq'){const i=+el.dataset.i,q=DQ[i];if(per().on&&!r.d.q.includes(i)&&r.d.n>=q.n){r.d.q.push(i);r.st+=q.s;save();sfx('reward');render();}}
  else if(a==='ct'){const i=+el.dataset.i;if(chOK().includes(i)){r.k.cl.push(i);r.st+=CT[i].s;save();sfx('reward');render();}}
  else if(a==='rank')rankPop();
  else if(a==='wk'){stopA(1);WK=el.dataset.k;MSG='';sfx('tap');render();}
  else if(a==='up'){stopA(1);up();}
  else if(a==='auto2')autoGo();
  else if(a==='rra'){stopA(1);rrAll();}
  else if(a==='lk'){const i=+el.dataset.i,w=r.w[WK];if(!wOn(WK)){T().toast('Pause – upgrades open when the raid starts.',2000);return;}w.lk[i]=!w.lk[i];save();sfx('tap');render();}
  else if(a==='ms'){const i=+el.dataset.i,w=r.w[WK];if(msOK(WK).includes(i)){w.ms.push(i);r.st+=MS[i].st;if(MS[i].dm)T().G.dm=(T().G.dm||0)+MS[i].dm;save();sfx('reward');render();}else if(!w.ms.includes(i))T().toast('FORGE SCORE '+fK(MS[i].s),1800);}
  else if(a==='rq'){const i=+el.dataset.i;if(rqOK().includes(i)){r.k.q.push(i);r.st+=RQ[i].s;save();sfx('reward');render();}}
  else if(a==='sl')replace(+el.dataset.i);
  else if(a==='slk')T().toast('🔓 Unlocks at Lv '+SLOT_AT[+el.dataset.i],2000);
  else if(a==='buyd')buyD(el.dataset.k);
  else if(a==='buye')T().toast('Coming soon',2000);});
// ---------------------------------------------------------------- server: hits + ranking (cross-server channel)
let SEND=0;
async function sendHits(){const r=S();if(!r.pend.length||!window.ONLINE||!ONLINE.call||SEND)return;SEND=1;
  try{while(r.pend.length){const q=r.pend[0];if(q.t<per().R*EVD*DAY){r.pend.shift();continue;}const x=await ONLINE.call('rdhit',{dmg:q.d,t:q.t,boss:q.b});
      if(x&&x.ok){r.pend.shift();r.k.rank=x.rank||0;r.k.ch=Math.max(r.k.ch||0,x.ch||0);save();}else if(x&&(x.err==='limit'||x.err==='bad'||x.banned)){r.pend.shift();save();}else break;}}
  catch(e){}finally{SEND=0;}}
async function fetchRank(){if(!window.ONLINE||!ONLINE.call)return null;if(RK&&now()-RKT<30e3)return RK;
  try{const x=await ONLINE.call('rdrank',{});if(x&&x.ok){RK=x;RKT=now();const r=S();r.k.rank=x.rank||0;r.k.ch=x.ch||0;save();if(PG.classList.contains('open')&&TAB==='raid')render();}return x;}catch(e){return null;}}
async function rankPop(){const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  win('RANKING','<div class="wP">Loading…</div>');PX.classList.add('open');RP=null;await sendHits();RK=null;const x=await fetchRank();
  let h='<div class="wS"><span>CHANNEL</span> '+chan()+' · <span>SERVERS</span> '+((chan()-1)*5+1)+'-'+chan()*5+'</div>';
  if(!x||!x.ok)h+='<div class="wP">📶 The ranking needs an internet connection.</div>';
  else{const tp=x.top||[],av=(window.ONLINE&&ONLINE.avf)||null;
    if(tp.length)h+='<div class="rdPd">'+[1,0,2].map(i=>{const p=tp[i];if(!p)return '<div class="e"></div>';return '<div class="p'+(i+1)+'"><div class="av">'+(av?av(p.icon,p.frame):'')+'</div><em>'+(i+1)+'</em><b>'+esc(p.name)+'</b><small>S'+p.srv+'</small><span>'+fd(p.dmg)+'</span></div>';}).join('')+'</div>';
    h+=row(4,'<b><span>YOU</span> '+(x.rank?'#'+x.rank:'–')+'</b> '+esc(x.name||''),fd(x.dmg||0));
    h+=tp.length?tp.map((p,i)=>row(i===0?5:i<3?4:i<10?3:i<50?2:1,'<b>#'+(i+1)+'</b> '+esc(p.name)+' <em>S'+p.srv+'</em>',fd(p.dmg))).join(''):'<div class="wP">Nobody has attacked yet this week – be the first!</div>';}
  h+='<div class="wS" style="margin-top:10px">RAID REWARDS · BY MAIL WHEN IT ENDS</div>'+RW.map((q,i)=>row(5-i+' rdRw','<b>'+(q[0]===q[1]?'#'+q[0]:'#'+q[0]+' – '+q[1])+'</b>','<img src="img/ui/diamond.svg" alt=""> '+q[2].dm+' <img src="img/ticket.webp" alt=""> '+q[2].tk+' <img src="img/gticket.webp" alt=""> '+q[2].gt+' <img src="'+im('stone')+'" alt=""> '+q[2].rs)).join('');
  win('RANKING',h);RP={i:-1,o:null,n:null};}
// ---------------------------------------------------------------- API
function sub(){if(!ON())return '';if(!per().on)return 'PAUSE';const r=S();return 'ATTACKS '+(TRY-r.d.n)+'/'+TRY;}
window.RAID={on:ON,open,todo,sub,give,mult,critK,taken,drawW,done,S,boss:k=>BOSS[k||curK()],cur:curK,arena:()=>HAS.arena?IMG.arena:FB.arena,
  ic:h=>SI(h),setCur:k=>{CUR=k;}};
})();
