// Isolated training fixture. No live globals, storage, network or rewards.
// Engine source 85773365c92a2135e12fcd89c3605b2b3693ca7f, copied by build.py.
globalThis.divineBattle=function divineBattle(){
  'use strict';
  const window={},TE=()=>({G:{h:{own:{}}}}),none=()=>0,empty=()=>ZB,
        heroGear=()=>[],gearBon=empty,setBon=empty,collBon=empty,
        sprOf=none,lookOf=none,pasN=none,pasCls=none,talLv=none,
        smoke=none,msprLoad=id=>MSPR[id],msprOK=()=>true,m60=none,frameV3=none,debris=none,shake=none,punch=none,sparks=none,
        S=1,FX2=false,ULT2=false,HM=false,TAU=Math.PI*2,MROWK={jtitan:[.84,1,1,1,1,.903]},
        rnd=(a,b)=>(a+b)/2,headY=none,dsc=()=>1,sxy=u=>[u.x,0],
        B={sim:true,tw:{mul:.2048},si:0,fx:[],heroes:[],nums:[{}],wave:1,deaths:0,t:0},
        num=none,MSPR={jtitan:{w:280,h:187,ax:140,ay:178,ih:176}},MON={
 titan:{n:'JUNK TITAN',hp:12500,atk:130,def:28,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'imp',lc:'#ffea00',desc:'Chapter boss'},
        };
  let MQ=Math.floor;
  MON.titan.sp='jtitan'; MON.titan.h=215; MON.titan.n='JUNKYARD TITAN';
const ROLE={
 engine:{n:'Bruiser',ic:'⚙️',hp:1450,atk:72,def:30,mv:78,rng:34,as:1.15,crit:.08,sk:'PISTON SLAM',skd:'Leaps into the biggest group: 220% damage, stun 1.2s, taunts enemies and gains a shield.'},
 tuning:{n:'Racer',ic:'🏁',hp:1100,atk:96,def:20,mv:118,rng:30,as:.72,crit:.25,sk:'NITRO DASH',skd:'Dashes through every enemy in its lane with blue fire: 260% damage, always critical.'},
 inspect:{n:'Scanner',ic:'🔍',hp:760,atk:84,def:10,mv:80,rng:225,as:1.2,crit:.1,sk:'FULL DIAGNOSTIC',skd:'A scan wave marks all enemies: 120% damage and they take +35% damage for 7s.'},
 service:{n:'Medic',ic:'🔧',hp:820,atk:56,def:12,mv:80,rng:185,as:1.3,crit:.06,sk:'OIL CHANGE',skd:'Heals all mechanics for 32% of their HP + 12% more over 4s. Every 3rd hit heals the weakest ally.'},
 paint:{n:'Sprayer',ic:'🎨',hp:790,atk:68,def:11,mv:80,rng:175,as:1.0,crit:.1,sk:'COLOR STORM',skd:'Paint bomb on the biggest group: 180% damage, 50% slow and burning paint for 4s.'},
 elec:{n:'Shocker',ic:'⚡',hp:730,atk:90,def:10,mv:80,rng:205,as:1.25,crit:.1,sk:'OVERVOLT',skd:'Chain lightning jumps 6 times: 200% damage and stun 1.5s.'},
 all:{n:'Legend',ic:'🌟',hp:1350,atk:112,def:26,mv:92,rng:42,as:.9,crit:.15,sk:'TORQUE STORM',skd:'Giant gears rain on every enemy: 300% damage. All mechanics +30% attack for 6s.'},
 crew:{n:'Crew',ic:'🔩',hp:700,atk:50,def:8,mv:84,rng:30,as:1.1,crit:.06,sk:'WRENCH THROW',skd:'Throws a spinning wrench: 250% damage.'}};
const GMUL=[1,1.68,2.82,4.74,8,6.44]; // v16-223 (Marius 23 nov): every grade +0 > the grade below at max (Common +50 1.6 < Uncommon 1.68 · Uncommon +50 2.69 < Rare 2.82 · Rare +50 4.51 < Epic 4.74 · Epic +50 7.58 < Legendary 8 · Legendary +10 15.6 < Mythic 16.4) // v16-161 (Marius): Mythic +15% (5.6 → 6.44)
const pv=(u,role,i)=>u&&u.hero&&(u.pr||u.role)===role&&u.pn>i?PASV[role][i].v[u.h.gr]:0;
const ZB={atk:0,hp:0,def:0,crit:0,cdmg:0,aspd:0,en:0};
function stars(h){const o=TE().G.h.own[h.id];return o?o.s:0;}
function roleOf(h){return h.crew?'crew':(h.sp||'all');}
const CLS2ROLE={engine:'tank',tuning:'warrior',inspect:'ranger',paint:'mage',elec:'mage',service:'support'},MYTH_ROLE={m5_0:'mage',m5_1:'warrior',m5_2:'support',m5_3:'tank',m5_4:'ranger',m5_5:'ranger',m5_6:'mage',m5_7:'support',m5_8:'warrior',m5_9:'tank',m5_10:'tank',m5_11:'warrior'};
const MYTH_RK={m5_11:{hp:1.2,def:1.2,atk:1.2},m5_10:{hp:1.35,def:1.4,atk:.9},m5_3:{hp:1.35,def:1.4,atk:.8},m5_9:{hp:1.35,def:1.4,atk:.8},m5_1:{hp:1.05,def:1.05,atk:1.15},m5_8:{hp:.85,def:.85,atk:1.2},m5_2:{def:1.15,atk:.85}};
const RB_LS=[6,7,8,9,10,12],RB_BOSS=.2,RB_MAGE=1.2,RB_SUP=1.2;
const MYTH_RNG={m5_0:{rng:195,hp:.85,def:.8,as:1,col:'#ffd54a',w:4},m5_2:{rng:190,hp:.88,def:.8,as:1,col:'#ff7043',w:5},m5_7:{rng:210,hp:.85,def:.8,as:1,col:'#69f0ae',w:4},m5_6:{rng:200,hp:.82,def:.75,as:1,col:'#ff4fd8',w:4},m5_4:{rng:215,hp:.8,def:.75,as:1,col:'#9be7ff',w:3},m5_5:{rng:235,hp:.78,def:.7,as:1.12,col:'#18ffff',w:5}};
function bRoleOf(h){if(!h||h.crew)return null;return MYTH_ROLE[h.id]||CLS2ROLE[roleOf(h)]||null;}
const BK=(u,k,side)=>u&&u.bd&&u.bd.k===k&&(!side||u.bd.side===side)&&u.bd.mate&&!u.bd.mate.dead;
function unitStats(h,ov){const R=ROLE[roleOf(h)],m=h.crew?.85:GMUL[h.gr]*(TE().starK?TE().starK(stars(h),h.gr):1+.2*stars(h))*(TE().heroLvK?TE().heroLvK(h.id):1)/* v16-99: × hero level + ascension */;let b=ZB;if(!h.crew){const its=heroGear(h.id,ov),g1=gearBon(its,h.id),g2=setBon(h,its),g3=collBon();b={};for(const k in g1)b[k]=g1[k]+g2[k]+g3[k];} // fara-garaje: no more Classic Collection / Dyno (Tuning Chips) bonus
  const gk=1; // fara-garaje: garages no longer train heroes (garB removed)
  const MR=Object.assign({},MYTH_RNG[h.id]||{});{const K=MYTH_RK[h.id];if(K){MR.hp=(MR.hp||1)*(K.hp||1);MR.def=(MR.def||1)*(K.def||1);MR.atk=K.atk||1;}} // v16-141: Mythic rangers · v16-349: Mythic role stats
  const FM=!h.crew&&window.TFORGE&&TFORGE.mul?TFORGE.mul(h):null; // v16-388 (Marius 27 nov): SIGNATURE TOOL of the Mythic + TOOL COLLECTION → × ATK/HP/DEF/skill damage
  return {hp:Math.round(R.hp*m*gk*(1+b.hp/100)*(MR.hp||1)*(FM?FM.hp:1)),atk:R.atk*m*gk*(1+b.atk/100)*(MR.atk||1)*(FM?FM.atk:1),def:R.def*(h.crew?1:1+h.gr*.12)*(1+b.def/100)*(MR.def||1)*(FM?FM.def:1),mv:R.mv,rng:MR.rng||R.rng,as:R.as*(MR.as||1)/(1+softCap(b.aspd,60,150)/100),crit:Math.min(CRIT_CAP,R.crit+b.crit/100),cdm:CRIT_DM+softCap(b.cdmg||0,150,300)/100,eg:1,sd:(1+softCap(b.en,80,200)/100)*(!h.crew&&(bRoleOf(h)==='mage'||bRoleOf(h)==='support')?RB_MAGE:1)*(FM?FM.sd:1),b};} // v16-299 (Marius 24 nov): 'en' = SKILL DAMAGE now (skills hit harder), no faster ultimate any more
// v16-98: Attack speed – full value up to +60%, then slower, never above +150% · v16-299: Skill damage full up to +80%, then slower, never above +200%
// v16-294 (Marius 24 nov): CRIT CHANCE max 60% (also with buffs) · CRIT DAMAGE separate: base 180%, gloves / extra stats add more (full up to +150%, then slower, never above +300%)
const CRIT_CAP=.6,CRIT_DM=1.8;
function softCap(x,K,C){return x<=K?x:K+(C-K)*(1-Math.exp(-(x-K)/(C-K)));}
function powS(s,R){return Math.round(s.hp*.25+s.atk*6*(R.as/s.as)*(1+s.crit*((s.cdm||CRIT_DM)-1)-R.crit*(CRIT_DM-1))*(1+((s.sd||1)-1)*.25)+s.def*4);}
function pow(h,ov){return powS(unitStats(h,ov),ROLE[roleOf(h)]);}
function sprBlit(X,d,r,c,k){const v=d.v8;if(v){const R=v.rows[r];X.drawImage(d.im,c*v.cw,R[0],v.cw,R[1],-v.ax*k,-R[3]*k,v.uw*k,R[2]*k);return;}
  const w=d.w||256,cw=w*SPCELL/256;X.drawImage(d.im,c*cw,r*SPCELL,cw,SPCELL,-d.a[0]*k,-d.a[1]*k,w*k,256*k);}
function msprFrame(u,t){const a=u.act,id=MON[u.t].sp;
  const L=MSPR[id].L;if(L){const f8=v=>Math.min(7,MQ(v*8));
    if(u.dead)return L.d>=0?[L.d,Math.min(7,3+MQ(u.deadT/.1))]:[L.i,0];
    if(a&&a.k==='charge'&&a.t<a.dur)return[L.s,MQ(a.t*12)%8];
    if(a)return[L.s,f8(a.t/(a.dur+.4))];
    if(u.st==='atk')return[u.alt?L.s:L.a,f8(u.ap)];
    if(u.st==='walk')return[L.w,MQ(u.wph/TAU*8+80)%8];
    return[L.i,MQ(t*7+u.k)%8];}
  if(u.dead)return[5,Math.min(5,MQ(u.deadT/.1))];
  const WBX=MSPR[id].wb,SZ=!!WBX;
  if(WBX&&WBX.v2){const F=v=>Math.min(5,Math.max(0,MQ(v))); // v16-134 WORLD BOSS v2 (6 frames per row)
    if(u.wbI==null)u.wbI=t;const it=t-u.wbI;if(it<1.5&&!a)return[6,F(it/1.5*6)]; // INTRO when the fight starts
    if(a&&a.k==='pound')return[WBX.pr,F(a.t/a.dur*4)]; // wind-up → hit on frame 4 exactly when the slam lands
    if(u.wbP>0)return[WBX.pr,u.wbP>.18?4:5]; // after the slam
    if(a&&a.k==='laser')return[3,a.t<a.dur?F(a.t/a.dur*3):a.t<a.dur+.45?3+MQ(a.t*10)%2:5];
    if(u.st==='atk')return[2,F(u.ap*6)];
    if(u.enr){if(u.enrT==null)u.enrT=t;const e=t-u.enrT;return[5,e<.9?F(e/.9*6):3+MQ(t*7+u.k)%3];} // ENRAGE stays visible (hits come all the time)
    if(u.hurtS>0)return[4,F((.45-u.hurtS)/.45*6)];
    return[0,MQ(t*7+u.k)%6];} // v16-61: every WORLD BOSS sprite (SCRAPZILLA, CRUSHER KING, INFERNO PISTON, TOW SERPENT)
  const XX=MSPR[id].x;if(XX){const F6=v=>Math.min(5,Math.max(0,MQ(v))); // v16-197 chapter bosses: INTRO (Marius' pictures) when the boss appears, ENRAGE start + loop (img/mon/<id>_x.webp)
    if(u.xI==null)u.xI=t;const it=t-u.xI,N6=MSPR[id].n16,N16=N6&&N6.im&&N6.im.naturalWidth,N16I=N16&&N6.r[100]!=null,N16E=N16&&N6.r[101]!=null;if(it<1.5&&!a&&u.st!=='atk')return[100,N16I?Math.min(15.99,it/1.5*16):F6(it/1.5*6)];
    if(u.enr&&!a&&u.st!=='atk'&&u.st!=='walk'&&!(u.stun>0)&&!(u.hurt>.35)){if(u.enrT==null)u.enrT=t;const e=t-u.enrT;return[101,N16E?(e<.9?e/.9*8:8+(t*10+u.k)%8):e<.9?F6(e/.9*6):3+MQ(t*7+u.k)%3];}}
  if(a&&a.k==='pound')return[SZ?WBX.pr:3,Math.min(7,MQ(a.t/a.dur*8))];
  if(a&&a.k==='laser'){if(id==='ndragon'||SZ)return[3,a.t<a.dur?Math.min(2,MQ(a.t/a.dur*3)):2]; // dragon: open mouth, the game draws the nitro breath
    return[3,Math.min(7,MQ(a.t/(a.dur+.6)*8))];}
  if(a&&a.k==='charge'&&a.t<a.dur)return[3,MQ(a.t*8)%2+1];
  if(u.st==='atk')return[u.alt&&!SZ?3:2,Math.min(7,MQ(u.ap*8))];
  if(SZ){if(u.hurtS>0)return[4,u.hurtS>.3?1:2];if(u.enr)return[5,MQ(t*8+u.k)%6];if(u.st!=='walk')return[0,MQ(t*7+u.k)%WBX.ni];} // v16-60 SCRAPZILLA: hurt only on skills/crits (it is hit all the time), ENRAGE row while enraged
  if(u.stun>0)return[4,3];
  if(u.hurt>.35)return[4,u.hurt>.7?1:2];
  if(u.st==='walk')return[1,MQ(u.wph/TAU*8+80)%8];
  return[0,MQ(t*7+u.k)%6];}
function drawSprMon(g,u,t,id){const M=MON[u.t],d=msprLoad(id);if(!msprOK(id)){MDRAW[M.dr0](g,u,t);return;}
  const S6=m60(id);MQ=S6?MQ6:Math.floor;let [r,c]=msprFrame(u,t),D=d;MQ=Math.floor;let cf=c;c=Math.floor(c);const N=d.n16;let NR=-1,c16=0;if(N&&!u.dead&&n16Im(N,id)){const A=u.act;if(A&&A.k==='pound'&&r===3){c16=Math.min(10.99,A.t/A.dur*11);u.pdE=t;NR=1;}else if(!A&&u.pdE!=null&&t-u.pdE<.45&&u.st!=='atk'&&r<100){r=3;c16=11+(t-u.pdE)/.45*4.99;NR=1;} /* după lovitură: praful și revenirea (cadrele 12-16) */else if(N.r[r]!=null){NR=N.r[r];c16=r>=100?cf:cf*2;}}if(NR<0&&r>=100&&N&&cf>6){c=r===101?3+Math.min(2,Math.floor((cf-8)/8*3)):5;}let k=M.h/d.ih;const RK=MROWK[id];if(RK&&r<100&&RK[r])k*=RK[r]; /* v16-345: same body size in every animation row */const hq=u.dead?0:(u.hurt||0)*(u.hurt||0)*(M.big>1.5||u.boss?.5:1);if(NR>=0){D={im:N.im,w:N.w,h:N.h,ax:N.ax,ay:N.ay};r=NR;c=Math.min(15,Math.floor(c16));cf=c16;}else if(r>=100){const x=d.x;if(!x.im){x.im=new Image();x.im.decoding='async';x.im.src='img/mon/'+id+'_x.webp';}if(x.im.complete&&x.im.naturalWidth){D=x;r-=100;}else{r=0;c=0;cf=0;}}let SI=null,sr=0,sc=0;const S16=NR>=0?m60(id+'_16'):null;if(S16||S6&&NR<0){const X=S16?S16.m:D===d?S6.m:S6.x,im=S16?S16.im:D===d?S6.im:S6.xi;if(X&&im&&im.complete&&im.naturalWidth){const R=X.r[r];if(R&&R[0]>1){const j=Math.max(0,Math.min(R[1].length-1,Math.floor(cf*R[0]+1e-6))),si=R[1][j];if(si>=0){SI={im,w:D.w,h:D.h};sr=Math.floor(si/X.c);sc=si%X.c;}}}}
 const v3=NR>=0?frameV3(S16,id+'_16',r,cf,D):D===d?frameV3(S6,id,r,cf,D):null;
 if(v3){SI=v3;sr=v3.row;sc=v3.col;}
 g.save();g.scale(-1,1);if(hq>0){g.translate(-hq*9,0);g.scale(1+.1*hq,1-.1*hq);} /* v16-319: knocked back + squashed when hit */if(u.st==='atk'&&!u.dead&&!window.__NOMTEL){const p=u.ap,bg=1/Math.max(1,(M.big||1)*(u.boss?1.3:1)),e=p<.4?Math.sin(p/.4*Math.PI/2):p<.55?1-(p-.4)/.15*2:p<.8?-1+(p-.55)/.25:0; /* test 3 dec: monstrul se trage înapoi (pregătire), apoi se aruncă spre erou */
  g.translate(-e*7*bg,0);const q=1+(e>0?.05*e:.07*e)*bg;g.scale(1/q,q);}if(id==='wasp')g.translate(0,-12-Math.sin(t*5+u.k)*3);else if(M.fly)g.translate(0,-38-Math.sin(t*5+u.k)*4);
  if(M.hue!=null&&FILT){const fr=(SI&&tintFr(SI,SI.key||id+(NR>=0?'16_6':D===d?'6':'x6'),M,sr,sc))||tintFr(D,id+(NR>=0?'16':D===d?'':'x'),M,r,c);if(fr){g.drawImage(fr,0,0,D.w,D.h,-D.ax*k,-D.ay*k,D.w*k,D.h*k);g.restore();return;}}
  if(SI)g.drawImage(SI.im,sc*D.w,sr*D.h,D.w,D.h,-D.ax*k,-D.ay*k,D.w*k,D.h*k);else g.drawImage(D.im,c*D.w,r*D.h,D.w,D.h,-D.ax*k,-D.ay*k,D.w*k,D.h*k);g.restore();}
function mkHeroUnit(h,i,n){const s=unitStats(h),r=roleOf(h),gk=(1+(B.grit||0)+(B.nit||0))*(1+(B.trb||0)); // v16-136: TEAM ROLES bonus (+5/10/15% ATK & HP)
  return {hero:1,h,awk:!h.crew&&h.gr===5&&TE().mTier?TE().mTier(stars(h)):0,spr:sprOf(h),land:0,role:r,look:lookOf(h),k:i*1.7,name:h.crew?h.n:h.n,hp:s.hp*gk,max:s.hp*gk,atk:s.atk*gk,def:s.def,mv:s.mv*S,rng:s.rng*S,as:s.as,crit:s.crit,cdm:s.cdm,eg:s.eg,
    skK:h.crew?1:(1+.06*((TE().skLv?TE().skLv(h.id):1)-1))*(s.sd||1),x:0,d:0,face:1,st:'idle',ap:0,cd:rnd(0,.6),wph:rnd(0,6),en:0,stun:0,slow:0,mark:0,buff:0,aspd:0,aspdK:0,defB:0,critB:0,shield:0,flash:0,hurt:0,hot:0,hotT:0,taunt:0,dead:false,deadT:0,hits:0,act:null,slot:i,pn:pasN(h),pr:pasCls(h),br:bRoleOf(h),tl:talLv(h),tc:0,shots:0,fcT:3,ekCd:0,swT:0};}
function mkMon(t,i,k){const M=MON[t];if(M.sp)msprLoad(M.sp);if(HM&&!B.tw){fxImg('hm_ring');fxImg('hm_aura');}const m=B.tw?B.tw.mul:stageMul(B.si)*stEase(B.si);
  return {hero:0,t,k:rnd(0,9),name:M.n,boss:!!M.boss,hp:M.hp*m*1.25,max:M.hp*m*1.25,atk:M.atk*m,def:M.def*(1+Math.min(B.si,19)*.06),mv:M.mv*S,rng:M.rng*S,as:M.as,crit:.05,H:M.h,fly:!!M.fly,
    x:0,d:0,face:-1,st:'walk',ap:0,cd:rnd(.3,1),wph:rnd(0,6),roll:0,stun:0,slow:0,mark:0,weak:0,burn:0,burnT:0,ice:0,tw:0,flash:0,hurt:0,dot:0,dead:false,deadT:0,act:null,
    b:M.b,at:M.at||'',sp1:M.b==='pound'?4:M.b==='crusher'?3:M.b==='titan'?4:0,sp2:M.b==='crusher'?8:M.b==='titan'?9:0,sp3:M.b==='titan'?14:0,pounce:M.pounce?1:0,charge:M.charge?1:0,enr:false};}
const DEF_CAP=.6;
function damage(src,tgt,mult,o){o=o||{};if(!tgt||tgt.dead)return 0;if(tgt.invT>0)return 0; // v16-439 SECOND WIND: immune 1 s
  if(tgt.hero&&!o.sure&&tgt.h&&tgt.h.id==='m5_8'&&!tgt.stun&&Math.random()<.3){pasTxt(tgt,1,'EVADE');tgt.sstep=1;return 0;} // Shade: 30% evade
  if(tgt.hero&&!o.sure){const dg=pv(tgt,'tuning',1);if(dg&&!tgt.stun&&Math.random()*100<dg){pasTxt(tgt,1,'DODGE');return 0;}}
  let a=src.atk*mult*(src.buff>0?1.3:1)*rnd(.9,1.1);if(src.hero&&src.skK>1&&(o.skill||mult>1.15))a*=src.skK; // v16-99: skill level (+6% skill damage per level)
  a*=tgt.hero?Math.max(1-DEF_CAP,100/(100+tgt.def*3)):100/(100+tgt.def*(tgt.abrk>0?.7:1)*3);/* v16-235: hero armor max -60% (DEF_CAP) */if(tgt.mark>0)a*=1.35;if(tgt.mcrown>0)a*=1.15;if(src.gstun>0)a*=.8;if(tgt.nmk>0&&src.hero)a*=1+(tgt.nmv||0);
  if(src.hero){let ld=0;for(const h of B.heroes)if(!h.dead)ld=Math.max(ld,pv(h,'all',0));if(ld)a*=1+ld/100;
    const th=pv(src,'paint',1);if(th&&tgt.slow>0)a*=1+th/100;const pr=pv(src,'inspect',1);if(pr&&tgt.mark>0)a*=1+pr/100;if(src.tl&&src.h&&src.h.id==='m5_11'&&tgt.burn>0)a*=1+TV(src);} // AFTERBURN (Ronin): more damage on burning enemies
  else if(tgt.hero){const ir=pv(tgt,'engine',0);if(ir)a*=1-ir/100;}
  if(tgt.hero&&tgt.h&&tgt.h.id==='m5_10'&&!src.hero&&!src.dead&&!o.skill&&!o.shock&&Math.abs(src.x-tgt.x)<90*S)B.fx.push({type:'call',t:0,d:.01,fn:()=>{if(!src.dead&&!tgt.dead){damage(tgt,src,.4,{noCrit:1,shock:1});if(!B.sim)B.fx.push({type:'bolt',x0:tgt.x,y0:headY(tgt)+20,x1:src.x,y1:headY(src)+16,t:0,d:.16,col:'#40c4ff'});}}}); // KILOWATT STATIC ARMOR: 40% shock back to close attackers
  if(tgt.defB>0)a*=.8;if(tgt.hero&&tgt.tl&&tgt.shield>0&&tgt.h&&tgt.h.id==='m5_9')a*=1-TV(tgt); // CRUMPLE ZONE talent (Anvil)if(src.weak>0)a*=.7;
  if(src.hero&&src.br==='ranger'&&!tgt.hero&&(tgt.boss||tgt.wbB))a*=1+RB_BOSS; // v16-349 ranger role
  if(o.skill&&src.hero&&BK(src,'shelter','b'))a*=1.15; // v16-439 IRON SHELTER: mage +15% skill damage
  if(tgt.wbB&&src.hero&&src.role===B.tw.weak)a*=1.3; // v16-60 WORLD BOSS: the weak class deals +30%
  if(B.tw&&B.tw.rd&&window.RAID){if(tgt.wbB&&src.hero){const k=RAID.mult(src.h?clsOf(src.h):src.role,o.skill||mult>1.15);if(!k){if(!B.sim&&B.t-(src.imT||-9)>1.2){src.imT=B.t;try{num(tgt.x+rnd(-30,30)*S,headY(tgt)+40*S,'IMMUNE','#b0bec5',0);}catch(e){}}return 0;}a*=k;}else if(tgt.hero&&!src.hero)a*=RAID.taken();} // v16-408 SERVER RAID: ×2 strong classes · immune classes deal 0 · raid weapon stats
  let ss=0;if(src.tl&&src.hero&&src.h&&src.h.id==='m5_8'&&!tgt.hero&&tgt.hp<tgt.max*.3)a*=1+TV(src); // EXECUTION talent (Shade)
  if(src.hero&&src.sstep&&!o.skill){ss=1;src.sstep=0;if(!B.sim)talTxt(src,'SHADOW STEP');}
  const crit=o.crit||ss||(src.hero&&tgt.vlock>0)||(!o.noCrit&&Math.random()<Math.min(src.hero?CRIT_CAP:1,src.crit+(src.critB>0?.15:0)+(src.hero&&BK(src,'cover','b')?.12:0)));if(crit)a*=src.cdm||CRIT_DM;if(crit&&B.tw&&B.tw.rd&&tgt.wbB&&src.hero&&window.RAID)a*=RAID.critK();
  if(!o.skill&&!B.sim&&src.h&&HITFX[src.h.id]&&!tgt.hero&&B.t-(src.hfxT||-9)>.2){src.hfxT=B.t;const H=HITFX[src.h.id];atl8(H.k,tgt,0,{d:.32,f0:crit?H.c:H.n0,n:4,hm:crit?.95:.7,min:60,mid:1});}
  a=Math.max(1,Math.round(a));let left=a;
  if(tgt.hero&&!src.hero&&BK(tgt,'shelter','b')){const p=Math.round(left*.3);left-=p;bondHit(tgt.bd.mate,p);} // v16-439 IRON SHELTER: the tank takes 30% for the mage
  if(tgt.shield>0){const s=Math.min(tgt.shield,left);tgt.shield-=s;left-=s;}
  tgt.hp-=left;tgt.flash=1;tgt.hurt=1;if(src.hero&&!tgt.hero)src.bsD=(src.bsD||0)+a;if(tgt.hero)tgt.bsT=(tgt.bsT||0)+a;if(tgt.hero&&tgt.h&&tgt.h.id==='m5_10')tgt.kAbs=(tgt.kAbs||0)+a; // v16-447 OVERLOAD (Kilowatt): damage taken charges his ultimate // v16-350 battle stats
  if(src.hero&&src.br==='warrior'&&!tgt.hero&&!src.dead&&src.hp<src.max){const lh=Math.min(src.max-src.hp,a*RB_LS[src.h.gr||0]/100);src.hp+=lh;src.bsH=(src.bsH||0)+lh;} // v16-349 warrior role: lifesteal
  if(!B.sim&&src.hero&&!tgt.hero&&!o.skill&&!LOWRES&&!(src.h&&HITFX[src.h.id])&&B.t-(tgt.elT||-9)>.12){tgt.elT=B.t;const [ex,ey]=sxy(tgt);elHit(src,ex,ey-(tgt.H||40)*.5*dsc(tgt.d));} // v16-322
  if(!B.sim){if(!tgt.hero&&!LOWRES&&B.t-(tgt.dbT||-9)>.14){tgt.dbT=B.t;const [hx,hy]=sxy(tgt);hitBits(hx,hy-(tgt.H||40)*.45*dsc(tgt.d),crit?4:2);}sfx(tgt.hero?'thud':crit?'crit':'hit');} // v16-319
  if(tgt.wbB){B.wbD+=left;if((o.skill||crit)&&!(tgt.hurtS>-2))tgt.hurtS=.45;if(tgt.hp<1)tgt.hp=tgt.max;} // v16-60: endless HP bars, only the damage counts
  if(ULT2&&o.skill&&src.hero&&!tgt.hero&&!B.sim&&!tgt.wbB&&tgt.hp>0&&B.fx.some(f=>f.type==='wide8'&&f.u===src&&!f.heroes&&f.t>f.ta-.25&&f.t<f.ta+.6)&&0)B.fx.push({type:'kb',m:tgt,t:0,d:.26,v:(tgt.boss?70:330)*S}); // v16-334: pushed back by the ultimate
  const [x]=sxy(tgt);const y=headY(tgt);
  if(FX2&&!B.sim&&!tgt.hero&&(o.skill||crit)){B.hs=Math.max(B.hs,o.skill?.06:.035);fxs('star_04','#ffffff',x,y+22*dsc(tgt.d),{d:.22,s0:20*S,s1:70*S,rot:rnd(0,1),ease:1});}
  num(x,y,(crit?'💥':'')+a,tgt.hero?'#ff8a80':crit?'#ffd54a':'#ffffff',crit?1:0);if(!tgt.hero){const n=B.nums[B.nums.length-1];n.dv=a;n.crit=crit;}
  if(tgt.hero&&!(tgt.enLock>0))tgt.en=Math.min(100,tgt.en+a/tgt.max*55*tgt.eg);
  if(src.hero&&!(src.enLock>0))src.en=Math.min(100,src.en+(o.skill?0:11*src.eg)); // v16-98: no charge for 3 s after an ultimate
  if(tgt.hp<=0&&tgt.hero&&tgt.tl&&tgt.h.id==='m5_2'&&!tgt.phx){tgt.phx=1;tgt.hp=Math.round(tgt.max*TV(tgt));tgt.st='idle';talTxt(tgt,'SECOND IGNITION!');if(!B.sim)B.fx.push({type:'ring',x:tgt.x,y:fy(tgt.d),t:0,d:.6,r:70*S,col:'#ff5252',ground:1});}
  else if(tgt.hp<=0&&tgt.hero&&!tgt.bwU&&BK(tgt,'wind','b')){tgt.bwU=1;tgt.hp=Math.round(tgt.max*.4);tgt.invT=1;tgt.st='idle';bondTxt(tgt,'SECOND WIND!','#69f0ae');} // v16-439
  else if(tgt.hp<=0){kill(tgt);const ad=pv(src,'tuning',0);if(ad&&!tgt.hero){src.aspdK=Math.max(src.aspd>0?(src.aspdK||0):0,ad/100);src.aspd=Math.max(src.aspd,4);pasTxt(src,0);}}
  else if(tgt.hero){if(tgt.hp<tgt.max*.3&&tgt.bgW!==B.wave&&BK(tgt,'guard','b')){tgt.bgW=B.wave;tgt.shield=Math.max(tgt.shield,tgt.max*.35);const T=tgt.bd.mate;T.taunt=Math.max(T.taunt,3);bondTxt(tgt,'BODYGUARD!','#ff8a65');} // v16-439
    const ls=pv(tgt,'engine',1);if(ls&&!tgt.ls&&tgt.hp<tgt.max*.35){tgt.ls=1;tgt.shield=Math.max(tgt.shield,tgt.max*ls/100);tgt.taunt=Math.max(tgt.taunt,3);pasTxt(tgt,1,'LAST STAND!');}
    if(tgt.hp<tgt.max*.3)for(const h of B.heroes){const ek=pv(h,'service',1);if(ek&&!h.dead&&h.ekCd<=0){h.ekCd=15;B.hsrc=h;heal(tgt,tgt.max*ek/100*(h.br==='support'?RB_SUP:1));B.hsrc=null;pasTxt(h,1);if(!B.sim)B.fx.push({type:'plus',u:tgt,t:0,d:.7});break;}}}
  return a;}
function heal(u,amt){if(B.hk>1&&u.hero)amt*=B.hk;if(u.dead||(B.mod==='noheal'&&u.hero))return;const a=Math.round(Math.min(amt,u.max-u.hp));u.hp+=a;if(a>0&&u.hero&&BK(u,'charge','b')&&B.t-(u.bcgT||-9)>.5){u.bcgT=B.t;u.en=Math.min(100,(u.en||0)+8);} /* v16-439 RECHARGE */if(a>0&&u.hero){const s=B.hsrc&&B.hsrc.hero?B.hsrc:null;if(s)s.bsH=(s.bsH||0)+a;}if(a>0){num(u.x,headY(u),'+'+a,'#69f0ae');if(!B.sim&&u.hero)sfx('heal');}}
function kill(u){if(!u.hero&&!B.sim)try{chunks(u);}catch(e){}u.hp=0;u.dead=true;u.deadT=0;u.st='dead';u.act=null;u.sP=null;u.sT=null;
  const [x,y]=sxy(u);
  if(u.hero){B.deaths++;smoke(x,y-20,6);num(x,headY(u)-10,'K.O.','#ff5252',1);if(!B.sim)sfx('ko');}
  else if(!B.sim)sfx(u.boss?'boom':'break');
  else{if(!B.sim){const n=B.t-(B.lastK||-9)<1.1?(B.kn||1)+1:1;B.kn=n;B.lastK=B.t;if(n>=2){B.combo={n,t:0};punch(.03+Math.min(3,n)*.01);}}
    const s=u.boss?3:MON[u.t].big;debris(x,y-u.H*.4*dsc(u.d),Math.round(10*s),['#9ea7ad','#607d8b','#ffca28','#424242','#b0bec5']);smoke(x,y-u.H*.4*dsc(u.d),Math.round(6*s),'rgba(60,60,60,.55)',s);sparks(x,y-u.H*.5*dsc(u.d),Math.round(12*s),'#ffab00',220);
    B.fx.push({type:'boom',x,y:y-u.H*.4*dsc(u.d),t:0,d:.45,r:28*s*S});shake(u.boss?16:4);
    if(FX2){const yy=y-u.H*.4*dsc(u.d);fxs('fire_01','#ff9100',x,yy,{d:.5,s0:20*S,s1:70*s*S,rot:rnd(0,TAU),ease:1});fxBurst(x,yy,'#ffab00',26*s*S);fxSmoke(x,yy,'#4e4e4e',Math.round(3+s),26*s*S);fxScorch(x,y,'#2b1a10',22*s*S);if(u.boss)B.hs=.25;}
    if(u.boss){B.flash=.8;punch(.09);}}}

  // Training only: Ronin profile +4% base ATK/HP, same effective DEF and lifesteal.
  GMUL[6]=GMUL[5]*1.04;
  MYTH_RK.aureon={...MYTH_RK.m5_11,def:1.2*1.6/1.72};
  MYTH_ROLE.aureon='warrior'; RB_LS[6]=RB_LS[5];
  const hero=mkHeroUnit({id:'aureon',gr:6,n:'Aureon',cat:'m',sp:'all'},0,1);
  B.heroes.push(hero);
  const enemy=mkMon('titan',0,1);
  enemy.atk=4375; // tuned sparring dummy; normal chapter HP multiplier also scales ATK
  B.mons=[enemy];
  const compare=['m5_2','m5_8','m5_11','aureon'].map(id=>{
    const h={id,gr:id==='aureon'?6:5,sp:'all'},s=unitStats(h);
    return {id,hp:s.hp,atk:s.atk,def:s.def,power:pow(h)};
  });
  const multipliers=Object.freeze({basic:1,cleave:1.85,godfall:3.45,hit:1});
  function strike(state){
    if(hero.dead||enemy.dead)return 0;
    if(state==='shield'){hero.shield=Math.round(hero.max*.17);return 0}
    if(!Object.hasOwn(multipliers,state))return 0;
    const incoming=state==='hit',target=incoming?hero:enemy;
    const shield=target.shield||0;
    const raw=damage(incoming?enemy:hero,target,multipliers[state],{sure:true,noCrit:true,skill:state==='godfall'||state==='cleave'});
    return Math.max(0,raw-shield);
  }
  // Atlas V8 metadata, one descriptor per decoded image. h = standing height.
  const layouts=new WeakMap();
  function drawHero(ctx,im,x,y,h,frame,cols=4,rows=4){
    let d=layouts.get(im);
    if(!d){
      const cw=im.width/cols,ch=im.height/rows;
      d={im,v8:{cw,uw:640,ax:280,rows:Array.from({length:rows},(_,i)=>[i*ch,ch,512,458])}};
      layouts.set(im,d);
    }
    ctx.save();ctx.translate(x,y);
    sprBlit(ctx,d,Math.floor(frame/cols),frame%cols,h/390);
    ctx.restore();
  }
  const proxy={};
  function drawTitan(ctx,im,x,y,h,t,st='idle',ap=0,hurt=0,deadT=0){
    MSPR.jtitan.im=im;
    Object.assign(proxy,enemy);
    proxy.k=0;proxy.st=st;proxy.ap=ap;proxy.hurt=hurt;proxy.deadT=deadT;
    ctx.save();ctx.translate(x,y);ctx.scale(-h/215,h/215);
    drawSprMon(ctx,proxy,t,'jtitan');
    ctx.restore();
  }
  return {hero,enemy,strike,compare,drawHero,drawTitan,monsterFrame:(t,pose)=>msprFrame({...enemy,k:0,...pose},t)};
};
