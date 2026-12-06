// Torque Empire v16-75 – NEW SHOP (Marius, 18 nov 2026): one-time packs in a chain, diamonds, VIP Pass Silver / Gold / Platinum, Campaign Funds.
// ⚠️ Sells diamonds + tickets for real money → Play "random items" = YES. LIVE stays false until Play Console is updated (see PLAY_RULES.md).
// Until then only the owner's TEST MODE (browser, ?dev=…) sees it.
(function(){
'use strict';
const LIVE = true;                         // ← true only after: Classification "random items" = Oui, IARC redone, Belgium removed, products created
const T = () => window.__TE;
const DMh='<img class="tki" src="img/ui/diamond.svg" alt="">'; // v16-140: the game's diamond icon instead of the 💎 emoji
const DAY = 864e5;
const now = () => (window.SEC && SEC.now ? SEC.now() : Date.now());
const today = () => { const d = new Date(now()); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };

// ---------------- what is sold ----------------
// one-time packs, in a chain (the next opens after the previous one is bought)
const PACKS = [
  {k:'p1', n:'STARTER PACK', rib:'BEST START', cls:'st0', price:'€0.99', val:9, hero:'m4_1', dm:300,  tk:10, pk:{r:300,bk:1000}},   // v16-129: no more cash in packs (cash buys Cash Roulette spins) → garage parts
  {k:'p2', n:'ROOKIE PACK',  cls:'st1', price:'€2.99', val:9, hero:'m4_3', dm:800,  tk:24, gt:10, pk:{r:600,bk:2000}},
  {k:'p3', n:'PRO PACK',     cls:'st2', price:'€5.99', val:10, hero:'m4_0', dm:1500, tk:45, gt:30, pk:{r:1200,bk:4000}},
  {k:'p4', n:'ELITE PACK',   cls:'st3', price:'€9.99', val:11, hero:'m4_5', dm:3000, tk:65, gt:40, ct:25, pk:{r:2500,bk:8000}},
  // v16-143 (Marius 21 nov): bigger one-time packs – ONLY summon tickets + Dungeon keys (key = keys for EACH of the 4 dungeons). Shown after their products exist in Play (NEWP)
  {k:'p5', n:'MASTER PACK',  cls:'st4', price:'€19.99', val:11, tk:170, gt:100, ct:70,  key:5,  nw:1, bnr:'master'},
  {k:'p6', n:'LEGEND PACK',  cls:'st5', price:'€49.99', val:12, tk:450, gt:270, ct:180,  key:12, nw:1, bnr:'legend'},
  {k:'p7', n:'TITAN PACK',   cls:'st6', price:'€99.99', val:13, tk:1000, gt:600, ct:400, key:25, nw:1, bnr:'titan'},
];
// v16-430 (Marius 29 nov 2026): GEAR OFFERS – a 2nd chain of one-time packs, only gear (up to 99.99 €). r = grade (3 Epic · 4 Legendary · 5 Mythic · 6 Ascended),
// pc = pieces (the player picks the SET when opening; for 2/3 pieces also the slots), gt = Gear tickets right away, ch = campaign chapter needed (NORMAL).
// Hidden for players until the 6 products exist in Play Console (GEARP → true); the owner's TEST MODE always sees them.
const GPACK = [
  {k:'g1', n:'EPIC GEAR KIT',      cls:'st2', price:'€1.99',  val:10, r:3, pc:6, gt:10,  ch:2},
  {k:'g2', n:'LEGENDARY HALF SET', cls:'st3', price:'€4.99',  val:10, r:4, pc:3, gt:25,  ch:4},
  {k:'g3', n:'LEGENDARY FULL SET', cls:'st5', price:'€9.99',  val:11, r:4, pc:6, gt:45,  ch:6},
  {k:'g4', n:'MYTHIC FULL SET',    cls:'st6', price:'€19.99', val:12, r:5, pc:6, gt:80,  ch:10},
  {k:'g5', n:'ASCENDED DUO',       cls:'st4', price:'€49.99', val:13, r:6, pc:2, gt:200, ch:15, sr:1},
  {k:'g6', n:'ASCENDED FULL SET',  cls:'st4', price:'€99.99', val:14, r:6, pc:6, gt:450, ch:20, sr:1},
];
// v16-464: own banners img/shop/lk_l1…l5 (Marius, ChatGPT). v16-462 (Marius 4 dec 2026): LAUNCH OFFERS – one-time packs, ONLY summon tickets (Hero + Gear), max 49.99 €, open for the first 7 DAYS of every account
// (S().lb = when this save first started the Shop code). ~20-22 tickets per € (the SPECIAL OFFERS chain gives 13-18). Not a chain: all 5 at once.
// Hidden for players until the 5 products exist in Play Console (LNCHP → true); the owner's TEST MODE always sees them.
const LPACK = [
  {k:'l1', n:'FIRST SPARK',    cls:'st0', price:'€0.99',  tk:10,  gt:10,  bnr:'starter', rib:'BEST START'},
  {k:'l2', n:'HERO RUSH',      cls:'st2', price:'€4.99',  tk:100, gt:0,   bnr:'pro',     note:'100 Hero summons = 1 LEGENDARY hero for sure'},
  {k:'l3', n:'GEAR RUSH',      cls:'st3', price:'€9.99',  tk:50,  gt:150, bnr:'elite',   note:'150 Gear summons = 1 LEGENDARY piece for sure'},
  {k:'l4', n:'SUMMONER CRATE', cls:'st4', price:'€19.99', tk:250, gt:150, bnr:'master'},
  {k:'l5', n:'LAUNCH LEGEND',  cls:'st5', price:'€49.99', tk:650, gt:450, bnr:'legend',  rib:'BEST VALUE', note:'650 Hero summons = 2 MYTHIC heroes for sure'},
];
const LNCHP = () => true;   // v16-463 (4 dec 2026): launch_spark … launch_legend created + ACTIVE in Play Console (Claude, OK Marius)
const L_DAYS = 7;
const lEnd = () => (S().lb||now()) + L_DAYS*DAY;
const lVis = () => (LNCHP() || (window.SEC && SEC.TEST_MODE)) && now() < lEnd() && LPACK.some(p=>!PK()[p.k]);
const lLeft = () => { const ms=Math.max(0,lEnd()-now()), d=ms/DAY|0, h=(ms%DAY)/36e5|0, m=(ms%36e5)/6e4|0; return d?d+'d '+h+'h':h+'h '+String(m).padStart(2,'0')+'m'; };
const GEARP = () => true;    // v16-445: gear_epic … gear_asc_full ACTIVE in Play Console (30 nov 2026)
const GRN = ['Common','Uncommon','Rare','Epic','Legendary','Mythic','Ascended'], GRC = ['#b0bec5','#7CFC9A','#4aa3ff','#b46cff','#ffb300','#ff3b3b','#2ef3ff'];
const gVis = () => GEARP() || (window.SEC && SEC.TEST_MODE);
const gOpen = k => !!(S().go && S().go[k]);                    // pieces already taken
const gTodo = () => gVis() ? GPACK.filter(p=>PK()[p.k] && !gOpen(p.k)).length : 0;
const PACKSV = () => PACKS.filter(p=>!p.nw||NEWP());   // the packs the player can see
const DIAMONDS = [
  {k:'d1', dm:300,   price:'€1.99',  ic:'ui3/v_dm'},
  {k:'d2', dm:800,   price:'€4.99',  ic:'ui3/v_dm'},
  {k:'d3', dm:1700,  price:'€9.99',  ic:'ui3/sp_dm'},
  {k:'d4', dm:3600,  price:'€19.99', ic:'ui3/sp_dm', big:1},
  {k:'d5', dm:9500,  price:'€49.99', ic:'ui3/sp_dm', big:1},
  {k:'d6', dm:20000, price:'€99.99', ic:'ui3/sp_chest', big:1},
];
// VIP Pass tiers – v16-84: they STACK (one of each can be active at once, bonuses add up). gold = the old subscription product vip_pass_monthly (PK.sub = expiry)
// v16-291 (Marius 24 nov): SILVER & GOLD = FOREVER, paid with diamonds that come straight back (a goal for free players) · PLATINUM & DIAMOND = monthly (same prices), much richer.
// All 4 stack. spd = battle speed (2 = ×2, 3 = ×3) · dk = +1 key a day in every dungeon · wk = +1 World Boss key a day · st = tickets of each kind right away
const PASS = {
  sil:  {n:'SILVER PASS',   mult:1, idle:1, cost:1500, perm:1, day:{tk:1, ct:1, gt:1}, spd:2},
  gold: {n:'GOLD PASS',     mult:1, idle:2, cost:3000, perm:1, day:{tk:2, ct:2, gt:2}, spd:2, dk:1},
  plat: {n:'PLATINUM PASS', mult:2, idle:3, price:'€9.99',  start:1000, st:10, day:{dm:250, tk:5, ct:5, gt:5}, spd:3, dk:1, wk:1, auto:1},
  dia:  {n:'DIAMOND PASS',  mult:2, idle:3, price:'€14.99', start:3000, st:30, day:{dm:350, tk:10, ct:10, gt:10}, spd:3, dk:1, wk:1, auto:1},   // v16-408 (Marius 28 nov): the dearer pass gets auto-collect too
};
// Campaign Funds: rewards at every 3rd chapter (NORMAL / HARD) – v16-203, was every 5th 20-stage chapter
const FUND = {
  // v16-232 (Marius 23 nov: "a bit bigger rewards"): NORMAL 11,200 → 17,000 💎 + Gear Tickets · HARD 16,700 → 25,000 💎, more tickets
  fn: {n:'CAMPAIGN FUND · NORMAL', price:'€9.99', hard:0, ms:[1200,1200,1500,1500,1500,1800,1800,1800,2200,2500].map((dm,i)=>({dm, tk:i===9?15:8, gt:i===9?5:2}))},
  fh: {n:'CAMPAIGN FUND · HARD',   price:'€9.99', hard:1, ms:[1800,1800,2200,2200,2200,2700,2700,2700,3200,3500].map((dm,i)=>({dm, tk:i===9?15:8, gt:i===9?10:5}))},
};
const SPC = 30;                           // stages per chapter (battle.js) – v16-203: was 20
const FSTEP = 3;                          // v16-203: a Campaign Fund reward every 3rd chapter (90 stages, was every 5th of 20 = 100 stages → a bit sooner)

// ---------------- state ----------------
const PK = () => T().PK;
const S = () => { const G=T().G; if(!G.shop) G.shop={fx:{}, day:'', ge:0, pe:0, fn:[], fh:[]}; const s=G.shop; s.fx=s.fx||{}; s.fn=s.fn||[]; s.fh=s.fh||[]; return s; };
const on = k => { const v=PK()[k]; return v===true || (v||0) > now(); };   // v16-291: true = forever
// v16-123: Diamond Pass + Founder Pass are shown only after their products exist in Play Console (Marius does it before the opening)
const NEWP = () => true;   // v16-151 (22 nov 2026): founder_pass, vip_pass_diamond, pack_master/legend/titan are now active in Play Console
// v16-155 RAIL PASS (Marius 22 nov 2026): 4.99 €/month for RAIL WARS. NOT a VIP Pass (no VIP bonus, no Idle) – own card in the VIP PASS tab.
// Shown to players only after rail_pass_monthly exists in Play Console (RAILP → true); the owner's TEST MODE always sees it.
const RAILP = () => true;   // v16-317 (25 nov 2026): rail_pass_monthly created + active in Play Console (4,99 €/month)
const RAIL = {start:300, day:100};   // Street Tokens: right away + every day (≈3,300 a month = 6 items in the Street Shop)
const expKey = {sil:'sil', gold:'gpm', plat:'plat', dia:'dia', rail:'rail'};   // v16-291: gold = 'gpm' (forever); the old monthly Gold ('sub') still counts until it ends
function tier(){ if(on('dia')) return 'dia'; if(on('plat')) return 'plat'; if(on('gpm')||on('sub')) return 'gold'; if(on('sil')) return 'sil'; return null; }   // the best active one (name / colour)
const actv = () => ['sil','gold','plat','dia'].filter(k=>on(expKey[k])||(k==='gold'&&on('sub')));                       // v16-84: every active pass
const stackMult = () => { const a=actv(); return a.length ? Math.round((1+a.reduce((x,k)=>x+PASS[k].mult-1,0))*10)/10 : PASS.gold.mult; };  // +20% / +50% / +100% add up
const daysLeft = k => PK()[k]===true ? 9999 : Math.max(1, Math.ceil(((PK()[k]||0)-now())/DAY));

// ---------------- giving things ----------------
function rwText(r){ const a=[];
  if(r.hero){ const h=T().HB[r.hero]; a.push((h?h.n:'Hero')); }
  if(r.dm) a.push(DMh+' '+r.dm.toLocaleString('en')); if(r.tk) a.push(r.tk+' Recruit'); if(r.gt) a.push(r.gt+' Gear'); if(r.ct) a.push(r.ct+' Crew');
  if(r.key) a.push(r.key+' keys for every dungeon'); if(r.money) a.push(T().fmt(r.money)); if(r.pk) a.push(r.pk.r+' of each role part + '+r.pk.bk+' Builder Kit'); return a.join(' + '); }
function give(r, why){
  const t=T(), G=t.G;
  if(r.hero && t.gain){ t.gain(r.hero); if(t.heroRefresh) t.heroRefresh(); }
  t.giveRw({dm:r.dm||0, tk:r.tk||0, gt:r.gt||0, ct:r.ct||0, money:r.money||0, pk:r.pk||null});
  if(r.key && window.DGK) DGK.K.forEach(d=>DGK.add(d, r.key));   // v16-143: Dungeon keys (they stay until used)
  if(window.SEC && SEC.rebase) SEC.rebase();          // big jumps from a purchase are not cheating
  t.save(); if(why) t.toast('🎁 '+why+': '+rwText(r), 4500);
  render();
}
// called after a successful payment (and by SEC.restore for purchases found again)
function grant(k, quiet){
  const gp=GPACK.find(x=>x.k===k); if(gp){ PK()[k]=true; t_save(); give({gt:gp.gt}, quiet?'Restored '+gp.n:gp.n); if(!quiet && !gOpen(k)){ tab='tp'; gpick={k, set:'', sl:[]}; render(); } return; }
  const lp=LPACK.find(x=>x.k===k); if(lp){ PK()[k]=true; t_save(); give({tk:lp.tk, gt:lp.gt}, quiet?'Restored '+lp.n:lp.n); return; }   // v16-462
  const p=PACKS.find(x=>x.k===k); if(p){ PK()[k]=true; t_save(); give(p, quiet?'Restored '+p.n:p.n); return; }
  const d=DIAMONDS.find(x=>x.k===k); if(d){ const s=S(), m=dmX(k); s.fx[k]=(s.fx[k]|0)+1; give({dm:d.dm*m}, m>1?'Diamonds ×'+m+(m===3?' (first time)':' (second time)'):'Diamonds'); return; }   // v16-279 (Marius): 1st ×3 · 2nd ×2 · then normal (each pack on its own)
  if(k==='fn'||k==='fh'){ PK()[k]=true; t_save(); if(!quiet) T().toast('🏁 '+FUND[k].n+' unlocked! Claim your rewards.',4000); render(); return; }
  if(k==='plat'||k==='sub'||k==='dia'){ passTick(); T().vipRefresh(); render(); return; }
  if(k==='rail'){ passTick(); render(); return; }
}
const t_save = () => T().savePacks();
const dmX = k => { const n=S().fx[k]|0; return n===0?3:n===1?2:1; };

// the pass: start bonus once per new period + daily gift + Platinum auto-collect
function passTick(){
  const t=T(); if(!t||!t.G||!api.live) return; const s=S(), tr=tier();
  for(const [k,key,f] of [['plat','plat','pe'],['dia','dia','de']]){
    const e=PK()[key]||0; if(e>now() && e!==s[f]){ s[f]=e; const P=PASS[k]; give({dm:P.start, tk:P.st, ct:P.st, gt:P.st}, P.n); } }
  for(const k of actv()){ s.dd=s.dd||{}; if(s.dd[k]!==today()){ s.dd[k]=today(); if(s.day!==today()+k) give(PASS[k].day, PASS[k].n+' · daily gift'); } }   // v16-84: every active pass gives its own gift (s.day = old one-gift key, so no double gift today)
  if(on('rail') && window.STREET){ const e=PK().rail; if(e!==s.re){ s.re=e; STREET.give(RAIL.start); t.toast('🚆 RAIL PASS: +'+RAIL.start+' Street Tokens',3500); }   // v16-155
    if(s.rd!==today()){ s.rd=today(); STREET.give(RAIL.day); t.toast('🚆 RAIL PASS · daily gift: +'+RAIL.day+' Street Tokens',3500); } }
  if((on('plat')||on('dia')) && t.idleNow && t.claimIdle && t.idleMax){ const I=t.idleNow(); if(I.hrs>=t.idleMax()-0.01 && I.money>0){ t.claimIdle(); } }
}

// ---------------- buying ----------------
let busy=false;
async function buy(k){
  if(busy) return; busy=true;
  try{
    if(k==='sil'||k==='gpm'){                          // v16-291: FOREVER, paid with diamonds that come straight back
      const P=k==='sil'?PASS.sil:PASS.gold, G=T().G, c=P.cost;
      if(PK()[k]===true){ T().toast(P.n+' is already yours.',2500); return; }
      if((G.dm||0)<c){ T().toast(DMh+' You need '+c.toLocaleString('en')+' diamonds ('+(G.dm||0).toLocaleString('en')+' / '+c.toLocaleString('en')+') – you get them all back right away!',3500); return; }
      if(conf!==k){ conf=k; render(); setTimeout(()=>{ if(conf===k){ conf=''; render(); } },4000); return; }
      conf=''; G.dm-=c; PK()[k]=true; t_save(); G.dm+=c; T().save(); T().vipRefresh(); T().toast((k==='sil'?'🥈 ':'🥇 ')+P.n+' is yours forever! '+c.toLocaleString('en')+' diamonds back!',4000); passTick(); render(); return;
    }
    if((k==='sub'||k==='plat'||k==='dia'||k==='rail') && on(k)){ T().toast(k==='rail'?'The Rail Pass is already active.':'This VIP Pass is already active.',3000); return; }   // v16-84: other passes may be active
    const ok = await Promise.race([SEC.buy(k), new Promise(res=>setTimeout(()=>res(false),200e3))]);   // v16-78: the button never stays dead
    if(!ok) return;
    if((k==='sub'||k==='plat'||k==='dia'||k==='rail') && !(PK()[k]>now())) PK()[k]=now()+30*DAY;   // test mode / missing expiry
    t_save(); grant(k);
  } finally { busy=false; }
}
let conf='';

// ---------------- campaign funds ----------------
function chDone(hard){ const G=T().G; const b=hard?((G.cph&&G.cph.best)||0):((G.cp&&G.cp.best)||0); return Math.floor(b/SPC); }
function claimFund(k, i){
  const F=FUND[k], s=S(); if(!PK()[k]||s[k].includes(i)||chDone(F.hard)<(i+1)*FSTEP) return;
  s[k].push(i); give(F.ms[i], F.n+' · '+(F.hard?'H ':'CH ')+((i+1)*FSTEP));
}
const fundReady = k => PK()[k] ? FUND[k].ms.filter((m,i)=>!S()[k].includes(i)&&chDone(FUND[k].hard)>=(i+1)*FSTEP).length : 0;


// ---------------- v16-430: GEAR OFFERS ----------------
let gpick=null;   // {k, set, sl:[slots], res:[items after opening]}
const CAMP = () => window.CAMPAIGN;
const gIcon = (set,sl,r) => { try{ return CAMP().setIcon(set||undefined, sl, r); }catch(e){ return 'img/gticket.webp'; } };
const gSlots = () => { try{ return CAMP().gearSlots(); }catch(e){ return ['tool','helm','vest','glove','boots','chip'].map(k=>({k,n:k})); } };
const gSets = () => { try{ return CAMP().sets(); }catch(e){ return []; } };
function gearHtml(t){
  const pk=PK(), ch=chDone(0)+1, L=GPACK.filter(p=>!(pk[p.k]&&gOpen(p.k)));
  if(!L.length) return '<div class="sec">GEAR OFFERS · ONE TIME ONLY</div><div class="note">✓ You bought all gear offers – thank you!</div>';
  const nxt=GPACK.findIndex(p=>!pk[p.k]);
  let h='<div class="sec">GEAR OFFERS · ONE TIME ONLY</div><div class="chain">'+GPACK.map((p,i)=>'<i class="'+(pk[p.k]||i===nxt?'on':'')+'"></i>').join('')+'</div>';
  L.forEach(p=>{ const i=GPACK.indexOf(p), own=!!pk[p.k], prevOk=i===0||pk[GPACK[i-1].k], chOk=ch>=p.ch, lk=!own&&(!prevOk||!chOk), sl=gSlots();
    const why=!prevOk?'🔒 Opens after the '+GPACK[i-1].n.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):!chOk?'🔒 Opens at campaign chapter '+p.ch+' (you: chapter '+ch+')':'';
    h+='<div class="card gk '+p.cls+(lk?' locked':'')+'"><div class="bn"><img src="'+IMG('shop/gk_'+p.k)+'" alt="'+p.n+'"></div><div class="gkH"><span class="gkG" style="color:'+GRC[p.r]+'">'+GRN[p.r].toUpperCase()+(p.sr?' ★'+p.sr:'')+' · '+p.pc+(p.pc===6?' PIECES · FULL SET':' PIECES')+'</span></div>'+
      '<div class="sub">'+(own?'Bought! Open it and choose your set.':why||(p.pc===6?'A full set of the class you choose (6 pieces). ':'You choose the set and the '+p.pc+' slots. ')+'The set stats roll when you open it.')+'</div><div class="items">'+
      sl.slice(0,p.pc).map(o=>'<div class="it" style="box-shadow:inset 0 0 0 2px '+GRC[p.r]+',0 0 8px '+GRC[p.r]+'88"><img src="'+gIcon('',o.k,p.r)+'" alt=""><span class="lbl">'+(p.pc===6?o.n:'?')+'</span></div>').join('')+
      (own?'':item('img/gticket.webp','×'+p.gt))+
      '</div><div class="foot"><span class="val"><b>×'+p.val+'</b>VALUE</span>'+(own?'<button class="buy own" data-g="open" data-v="'+p.k+'">OPEN 🎁</button>':lk?'<button class="buy lock">🔒 '+P(p.k,p.price)+'</button>':'<button class="buy" data-b="'+p.k+'">'+P(p.k,p.price)+'</button>')+'</div></div>'; });
  return h;
}
function pickHtml(){
  const g=gpick, p=GPACK.find(x=>x.k===g.k); if(!p) return '';
  let h='<div class="gmod"><div class="gbox">';
  if(g.res){
    h+='<h3 style="color:'+GRC[p.r]+'">'+GRN[p.r].toUpperCase()+' GEAR!</h3><div class="gsub">'+g.res.length+' pieces are in your gear bag.</div><div class="gres">'+
      g.res.map((it,n)=>'<div class="gr" style="animation-delay:'+(n*.15)+'s;box-shadow:inset 0 0 0 2px '+GRC[it.r]+',0 0 12px '+GRC[it.r]+'99"><img src="'+it.ic+'" alt=""><b style="color:'+GRC[it.r]+'">'+it.n+'</b><small>SET STAT<br>'+it.sn+' +'+it.pct+'%</small></div>').join('')+
      '</div><div class="gbt"><button class="buy" data-g="equip">EQUIP</button><button class="buy dm" data-g="x">CLOSE</button></div>';
  } else {
    const SL=gSlots(), need=p.pc<6, ok=g.set&&(!need||g.sl.length===p.pc);
    h+='<h3>'+p.n+'</h3><div class="gsub">1 · Choose your SET (the set bonus works on heroes of its class)</div><div class="gsets">'+
      gSets().map(o=>'<button data-g="set" data-v="'+o.k+'" class="'+(g.set===o.k?'on':'')+'" style="--sc:'+o.c+'"><img src="'+(CAMP()&&CAMP().setBadge?CAMP().setBadge(o.k):'')+'" alt=""><b>'+o.n+'</b><small>'+o.cls+'</small></button>').join('')+'</div>';
    if(need) h+='<div class="gsub">2 · Choose '+p.pc+' slots ('+g.sl.length+' / '+p.pc+')</div><div class="gslots">'+
      SL.map(o=>'<button data-g="slot" data-v="'+o.k+'" class="'+(g.sl.includes(o.k)?'on':'')+'"><img src="'+gIcon(g.set,o.k,p.r)+'" alt=""><small>'+o.n+'</small></button>').join('')+'</div>';
    h+='<div class="gbt"><button class="buy'+(ok?'':' lock')+'" data-g="ok">OPEN 🎁</button><button class="buy dm" data-g="x">LATER</button></div>';
  }
  return h+'</div></div>';
}
function gClick(a, v){
  const t=T();
  if(a==='open'){ if(PK()[v] && !gOpen(v)){ gpick={k:v, set:'', sl:[]}; render(); } return; }
  if(!gpick) return; const p=GPACK.find(x=>x.k===gpick.k);
  if(a==='x'){ gpick=null; render(); return; }
  if(a==='equip'){ gpick=null; close(); try{ CAMP().heroes(); }catch(e){} return; }
  if(a==='set'){ gpick.set=v; render(); return; }
  if(a==='slot'){ const i=gpick.sl.indexOf(v); if(i>=0) gpick.sl.splice(i,1); else if(gpick.sl.length<p.pc) gpick.sl.push(v); render(); return; }
  if(a==='ok'){
    if(!gpick.set){ t.toast('Choose a set first.',2000); return; }
    const slots=p.pc===6?gSlots().map(o=>o.k):gpick.sl;
    if(slots.length!==p.pc){ t.toast('Choose '+p.pc+' slots.',2000); return; }
    if(!PK()[p.k]||gOpen(p.k)) { gpick=null; render(); return; }
    const s=S(); s.go=s.go||{}; s.go[p.k]=1; t.save();            // mark first – a pack can never be opened twice
    let res=[]; try{ res=CAMP().giftGear(gpick.set, slots, p.r, p.sr||0); }catch(e){ s.go[p.k]=0; t.save(); t.toast('✖ Try again',2000); return; }
    if(window.SEC && SEC.rebase) SEC.rebase(); try{ CAMP().gRefresh(); }catch(e){}
    gpick.res=res; render(); return; }
}
// pre-decode the set badges once (no flash when the picker opens – Marius 28 nov)
setTimeout(()=>{ try{ if(gVis()) GPACK.forEach(p=>{ const im=new Image(); im.src=IMG('shop/gk_'+p.k); if(im.decode) im.decode().catch(()=>{}); }); gSets().forEach(o=>{ const im=new Image(); im.src=CAMP().setBadge(o.k); if(im.decode) im.decode().catch(()=>{}); }); }catch(e){} }, 6000);
// ---------------- page ----------------
const IMG = p => 'img/'+p+'.webp';
const cssDoc = '#s2{position:fixed;inset:0;z-index:20;display:none;background:linear-gradient(180deg,#1e2a38 0,#111922 30%,#0b1118 100%);overflow-y:auto;-webkit-overflow-scrolling:touch}#s2.open{display:block}#s2 .s2f{max-width:520px;margin:0 auto;padding:0 12px 40px}';
const css0 = `
:host{all:initial;display:block;font-family:Game,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#e8ecf2}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
button{font-family:inherit;cursor:pointer}
#s2 .w{max-width:520px;margin:0 auto;padding-bottom:40px;position:relative}
#s2 .x{position:fixed;left:10px;top:10px;z-index:3;width:51px;height:34px;border:0;padding:0;background:url(img/ui8/ic_back.webp) center/contain no-repeat;color:transparent;font-size:0;filter:drop-shadow(0 2px 3px #000a)}#s2 .x:active{transform:scale(.92)}
#s2 .hd img{display:block;width:100%}
#s2 .bar{display:flex;justify-content:center;gap:8px;margin:-6px 10px 6px;flex-wrap:wrap}
#s2 .cur{display:flex;align-items:center;gap:6px;background:#0d151e;border:1.5px solid #e0aa25;border-radius:999px;padding:4px 12px 4px 6px;font:900 14px Game,system-ui;color:#fff}
#s2 .cur img{width:22px;height:22px;object-fit:contain}
#s2 .tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:6px 8px 10px 62px;position:sticky;top:0;z-index:2;background:#141d27}
#s2 .tabs button{position:relative;border:0;border-radius:12px;padding:8px 2px 6px;font:900 11px Game,system-ui;color:#cfd8e3;background:linear-gradient(#2a3644,#141c26);box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px #5e4a20;display:flex;flex-direction:column;align-items:center;gap:3px}
#s2 .tabs button img{width:30px;height:30px;object-fit:contain}
#s2 .tabs button.on{background:linear-gradient(#5a4210,#2a1c05);color:#ffd54a;box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px #ffcf5a,0 0 12px #ffb30066}
#s2 .tabs i{position:absolute;right:-4px;top:-4px;min-width:17px;height:17px;border-radius:9px;background:radial-gradient(#ff6b5b,#d01b0b);box-shadow:0 0 0 1.5px #fff;font:900 10px/17px Game,system-ui;color:#fff;font-style:normal}
#s2 .pg{padding:0 12px}
#s2 .sec{display:flex;align-items:center;gap:8px;margin:14px 2px 8px;font:900 12px Game,system-ui;letter-spacing:1.5px;color:#ffd54a}
#s2 .sec::after{content:'';flex:1;height:1.5px;background:linear-gradient(90deg,rgba(255,179,0,.55),transparent)}
#s2 .note{font-size:11.5px;color:#9fd3ff;background:#0b2450aa;border:1px solid #4aa3ff66;border-radius:12px;padding:8px 10px;line-height:1.4;margin:10px 0}
#s2 .note a{color:#ffd54a}
#s2 .buy{border:0;border-radius:14px;min-width:84px;padding:10px;font:900 15px Game,system-ui;color:#3a1c00;background:linear-gradient(180deg,#fff0a8 0,#ffcb3d 42%,#ff9d0d 56%,#ee7a00 100%);box-shadow:0 4px 0 #8f4c00,0 8px 14px rgba(0,0,0,.5),inset 0 1.5px 0 rgba(255,255,255,.8)}
#s2 .buy:active{transform:translateY(3px);box-shadow:0 1px 0 #8f4c00}
#s2 .buy.dm{background:linear-gradient(180deg,#bfe9ff,#3fa9ff 55%,#1567d6);color:#fff;box-shadow:0 4px 0 #0d3c78,0 8px 14px rgba(0,0,0,.5);display:flex;align-items:center;gap:4px;justify-content:center}
#s2 .buy.dm img{width:18px;height:18px}
#s2 .buy.cf{background:linear-gradient(#ff8a65,#e53935);color:#fff;box-shadow:0 4px 0 #7a1010}
#s2 .buy.own{background:#1d3b25;color:#7CFC9A;box-shadow:inset 0 0 0 1.5px #3c7a4c;font-size:13px}#s2 .buy{--bh:44px;height:44px;padding:0 12px!important;border-style:solid!important;border-color:transparent!important;border-width:0!important;border-image:url(img/ui8/btn_gold_s.webp) 0 100 fill/0 calc(var(--bh)*1.08) stretch!important;background:none!important;box-shadow:none!important;border-radius:0!important;animation:none}#s2 .buy.dm{border-image-source:url(img/ui8/btn_blue_s.webp)!important;color:#fff;text-shadow:0 1px 0 #0008}#s2 .buy.cf{border-image-source:url(img/ui8/btn_red_s.webp)!important;color:#fff}#s2 .buy.own{border-image-source:url(img/ui8/btn_green_s.webp)!important;color:#fff}#s2 .buy.lock{border-image-source:url(img/ui8/btn_grey_s.webp)!important;color:#e8edf2} /* v16-394 game buttons (Marius) */
#s2 .buy.lock{background:#2a313a;color:#7d8996;box-shadow:inset 0 0 0 1.5px #3d4a5e;font-size:12px}
#s2 .pack{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #1f2a35}
#s2 .pack .th{flex:none;width:74px;height:70px;border-radius:12px;background:#1d2935;border:1.5px solid #ffcf5a;display:flex;align-items:center;justify-content:center}
#s2 .pack .th img{width:62px;height:62px;object-fit:contain}
#s2 .pack .tx{flex:1;font-size:12.5px;color:#a9b8c6;line-height:1.3}#s2 .pack .tx b{display:block;color:#fff;font-size:15px;margin-bottom:3px}
#s2 .pack .tx ins{text-decoration:none;color:#7CFC9A;font-weight:800}
#s2 .card{position:relative;border-radius:18px;margin:0 0 12px;padding:12px;overflow:hidden;box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px var(--c,#e0aa25),0 8px 18px rgba(0,0,0,.55)}
#s2 .card h3{margin:0;font:900 19px Game,system-ui;color:#fff;text-shadow:0 2px 0 #000}
#s2 .card .sub{font-size:11.5px;color:#d7e2ee;opacity:.85;margin:2px 0 8px}
#s2 .rib{position:absolute;right:-34px;top:14px;transform:rotate(35deg);background:#e53935;color:#fff;font:900 10.5px Game,system-ui;padding:3px 40px;box-shadow:0 2px 6px #000}
#s2 .items{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
#s2 .it{position:relative;width:62px;height:66px;border-radius:12px;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font:900 11.5px Game,system-ui;color:#fff;text-shadow:0 1px 2px #000}
#s2 .it img{width:38px;height:38px;object-fit:contain}#s2 .it.hero img{width:56px;height:56px;margin-top:-4px}
#s2 .it .lbl{position:absolute;left:0;right:0;bottom:2px;text-align:center;font-size:11px;white-space:nowrap;overflow:hidden}
#s2 .it.ep{box-shadow:inset 0 0 0 2px #b46cff,0 0 8px #b46cff88}#s2 .it.lg{box-shadow:inset 0 0 0 2px #ffb300,0 0 10px #ffb30099}
#s2 .foot{display:flex;align-items:center;justify-content:space-between;gap:10px}
#s2 .val{font:900 12px Game,system-ui;color:#ffe08a}#s2 .val b{font-size:18px;color:#ff5a5a;display:block;line-height:1}
#s2 .st0{--c:#7CFC9A;background:linear-gradient(135deg,#17442a,#0d1c14 70%)}#s2 .st1{--c:#4aa3ff;background:linear-gradient(135deg,#123a66,#0b1626 70%)}
#s2 .st2{--c:#b46cff;background:linear-gradient(135deg,#3d1d6b,#150c26 70%)}#s2 .st3{--c:#ffb300;background:linear-gradient(135deg,#6b4a0a,#231705 70%)}#s2 .st4{--c:#18ffff;background:linear-gradient(135deg,#0b4a55,#061a1e 70%)}#s2 .st5{--c:#ffd54a;background:linear-gradient(135deg,#7a5a0a,#2a1c03 70%)}#s2 .st6{--c:#ff4d4d;background:linear-gradient(135deg,#6b0d0d,#220505 70%)}
#s2 .locked{filter:grayscale(.75) brightness(.6)}
#s2 .chain{display:flex;justify-content:center;gap:6px;margin:4px 0 10px}#s2 .chain i{width:30px;height:6px;border-radius:3px;background:#2a3644}#s2 .chain i.on{background:#ffd54a;box-shadow:0 0 6px #ffb300}
#s2 .dgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding-top:4px}
#s2 .dp{position:relative;border-radius:16px;padding:10px 4px 8px;text-align:center;background:linear-gradient(#1b3150,#0c1626);box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px #3fa9ff,0 6px 12px rgba(0,0,0,.5)}
#s2 .dp img{width:56px;height:56px;object-fit:contain;filter:drop-shadow(0 3px 6px #000)}#s2 .dp.big img{width:66px;height:66px}
#s2 .dp b{display:block;font:900 18px Game,system-ui;color:#fff;margin:2px 0}
#s2 .dp .x2{position:absolute;left:-4px;top:-6px;background:linear-gradient(#ff6b5b,#d01b0b);color:#fff;font:900 11px Game,system-ui;border-radius:8px;padding:2px 6px;box-shadow:0 0 0 1.5px #fff}
#s2 .dp small{display:block;font-size:10px;color:#9fd3ff;margin-bottom:6px;min-height:12px}
#s2 .dp .buy{min-width:0;width:92%;padding:7px 0;font-size:14px}
#s2 .vp{--c:#9fb0c0;background:linear-gradient(135deg,#2c3542,#11161d 70%)}#s2 .vp.g{--c:#ffcf5a;background:linear-gradient(135deg,#5e430c,#1e1504 70%)}
#s2 .vp.p{--c:#e9c8ff;background:linear-gradient(135deg,#43275e,#170d24 60%,#0d1a2a)}#s2 .vp.d{--c:#7fe8ff;background:linear-gradient(135deg,#0d4a63,#06202e 60%,#0a1424)}#s2 .vp.r{--c:#ffd36b;background:linear-gradient(135deg,#6a1a12,#2a0d08 60%,#141018)}#s2 .vp.r .rbn{display:block;width:calc(100% + 24px);margin:-12px -12px 8px;border-radius:14px 14px 0 0}
#s2 .card .top{display:flex;gap:10px;align-items:center}#s2 .card .top img{width:64px;height:64px;object-fit:contain;flex:none;filter:drop-shadow(0 3px 5px #000)}
#s2 .fund .top img{width:72px;height:72px;margin:-4px 0 -2px}
#s2 .bn{position:relative;margin:-12px -12px 8px;line-height:0}#s2 .bn>img{display:block;width:100%}
#s2 .bn .hp{position:absolute;left:41%;bottom:6%;height:84%;width:auto;filter:drop-shadow(0 2px 4px #000)}
#s2 .lnT{position:absolute;left:0;top:0;bottom:0;width:46%;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 6px;background:linear-gradient(90deg,#0b1220 70%,#0b122000);color:#ffd54a;font:900 17px Game,system-ui;line-height:1.05;text-shadow:0 2px 0 #7a3b00,0 0 8px #000}
#s2 .card.pk .rib{top:auto;bottom:-2px;right:6px;transform:none;padding:2px 8px;border-radius:8px 8px 0 0;font-size:10px}
#s2 .bl{list-style:none;margin:8px 0 10px;padding:0;font-size:12.5px;line-height:1.35}
#s2 .bl li{display:flex;gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.07)}
#s2 .bl li img{width:20px;height:20px;object-fit:contain;flex:none}#s2 .bl li b{margin-left:auto;color:#7CFC9A;white-space:nowrap}
#s2 .bl li.no{opacity:.4}#s2 .bl li.no b{color:#9fb0c0}
#s2 .tot{font:800 11.5px Game,system-ui;color:#ffe08a;margin-bottom:8px}
#s2 .act{display:inline-block;background:#1d3b25;color:#7CFC9A;border-radius:8px;padding:2px 8px;font:900 11px Game,system-ui;margin-left:6px;vertical-align:middle}
#s2 .fund{--c:#4aa3ff;background:linear-gradient(135deg,#123a66,#0b1626 70%)}#s2 .fund.h{--c:#ff5a5a;background:linear-gradient(135deg,#5e1414,#1e0707 70%)}
#s2 .ms{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin:8px 0 10px}
#s2 .ms div{position:relative;border-radius:10px;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.15);text-align:center;padding:4px 1px;font:900 10px Game,system-ui;color:#cfd8e3}
#s2 .ms div b{display:flex;justify-content:center;align-items:center;gap:1px;font-size:12.5px;color:#fff}#s2 .ms div b img{width:13px;height:13px;object-fit:contain}#s2 .ms div small{display:flex;justify-content:center;align-items:center;gap:2px;color:#9fd3ff;font-size:9.5px;flex-wrap:wrap}
#s2 .ms div small img{width:12px;height:12px;object-fit:contain}
#s2 .ms div.rd{box-shadow:inset 0 0 0 2px #7CFC9A;color:#7CFC9A}
#s2 .ms div.cl{background:linear-gradient(#ffcb3d,#ee7a00);color:#3a1c00;box-shadow:0 0 10px #ffb300;animation:s2p 1s infinite alternate}#s2 .ms div.cl b{color:#3a1c00}#s2 .ms div.cl small{color:#3a1c00}
#s2 .ms div.dn{opacity:.45}#s2 .ms div.dn::after{content:'✓';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;color:#7CFC9A;text-shadow:0 2px 3px #000}
@keyframes s2p{to{transform:scale(1.06)}}
#s2 img.tki{height:1.25em;width:auto;vertical-align:-.3em;margin:0 .1em;filter:drop-shadow(0 1px 1px #000)}
#s2 .card.fc{padding:0;margin:0 auto 14px;max-width:440px;aspect-ratio:2/3;border-radius:0;box-shadow:none;background:url(img/shop/fc_n.webp) center/100% 100% no-repeat;overflow:visible;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6))}
#s2 .card.fc.h{background-image:url(img/shop/fc_h.webp)}
#s2 .fc>*{position:absolute}
#s2 .fc .ft{left:41%;right:20%;top:4.5%;height:16%;display:flex;flex-direction:column;justify-content:center}
#s2 .fc .ft h3{font-size:16px;line-height:1.05}#s2 .fc .ft h3 em{display:block;font-style:normal;font-size:26px;color:var(--c)}
#s2 .fc .ft .act{margin:4px 0 0;align-self:flex-start}
#s2 .fc .frb{right:-1%;top:6.5%;transform:rotate(45deg);font:900 11px Game,system-ui;color:#fff;text-shadow:0 1px 2px #000;width:31%;text-align:center}
#s2 .fc .fs{left:7%;right:7%;top:25.5%;padding:4px 8px;border-radius:8px;background:rgba(0,0,0,.55);font-size:11px;line-height:1.3;color:#e8f0f8;text-align:center}
#s2 .fc .ms{left:7.5%;right:7.5%;bottom:20.5%;margin:0;gap:4px}
#s2 .fc .ms div{aspect-ratio:1;background:url(img/shop/ft_n_l.webp) center/100% 100% no-repeat;box-shadow:none;border-radius:0;padding:0;display:flex;flex-direction:column;justify-content:center;color:#ffe08a;text-shadow:0 1px 2px #000,0 0 3px #000;font-size:9.5px}
#s2 .fc.h .ms div{background-image:url(img/shop/ft_h_l.webp)}
#s2 .fc .ms div.cl{background:url(img/shop/ft_n_r.webp) center/112% 112% no-repeat;color:#fff;box-shadow:none;animation:s2p 1s infinite alternate}#s2 .fc.h .ms div.cl{background-image:url(img/shop/ft_h_r.webp)}
#s2 .fc .ms div.cl b,#s2 .fc .ms div.cl small{color:#fff}
#s2 .fc .ms div.dn{opacity:1;background-image:url(img/shop/ft_n_c.webp)}#s2 .fc.h .ms div.dn{background-image:url(img/shop/ft_h_c.webp)}#s2 .fc .ms div.dn::after{content:none}
#s2 .fc .ms div.dn>*{opacity:.55}
#s2 .fc .ms div.no{filter:brightness(.8)}
#s2 .fc .ms div.rd{box-shadow:none;color:#7CFC9A}
#s2 .fc .ms div b{font-size:12px}#s2 .fc .ms div small{font-size:9px;color:#d7ecff;flex-wrap:nowrap;gap:0;letter-spacing:-.3px}#s2 .fc .ms div small img{width:10px;height:10px}
#s2 .fc .ms div>span{align-self:flex-start;margin-left:14%;font-size:9px}#s2 .fc .ms div.cl>span{align-self:center;margin:0}
#s2 .fc .fb{left:13.5%;right:11%;bottom:6.3%;height:10.5%;display:flex;align-items:center;justify-content:space-between;gap:6px}
#s2 .fc .fb .tot{margin:0;font-size:10.5px;line-height:1.3}#s2 .fc .fb .tot small{display:block;color:#cfe3f5;font:700 10px Game,system-ui}
#s2 .fc .fb .val b{font-size:16px}#s2 .fc .fb .buy{flex:none;min-width:0;padding:8px 12px;font-size:15px}
#s2 .gk .gkH{display:flex;flex-direction:column;gap:2px;margin-bottom:2px}#s2 .gk .gkG{font:900 11px Game,system-ui;letter-spacing:.5px}
#s2 .gmod{position:fixed;inset:0;z-index:5;background:rgba(3,6,10,.82);display:flex;align-items:center;justify-content:center;padding:14px;will-change:transform}
#s2 .gbox{width:100%;max-width:440px;max-height:92vh;overflow-y:auto;border-radius:18px;padding:14px 12px;background:linear-gradient(#1e2a38,#0b1118);box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px #ffcf5a,0 10px 30px #000}
#s2 .gbox h3{margin:0 0 4px;text-align:center;font:900 20px Game,system-ui;color:#fff;text-shadow:0 2px 0 #000}
#s2 .gsub{font:800 12px Game,system-ui;color:#ffe08a;margin:10px 2px 6px}
#s2 .gsets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#s2 .gsets button,#s2 .gslots button{border:0;border-radius:12px;padding:6px 2px;background:linear-gradient(#2a3644,#141c26);box-shadow:0 0 0 1.5px #0a0f15,0 0 0 2.5px #3d4a5e;color:#e8ecf2;display:flex;flex-direction:column;align-items:center;gap:2px}
#s2 .gsets button img{width:34px;height:34px;object-fit:contain}#s2 .gsets button b{font:900 11px Game,system-ui}#s2 .gsets button small,#s2 .gslots button small{font-size:9.5px;color:#9fb0c0}
#s2 .gsets button.on{box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px var(--sc,#ffcf5a),0 0 12px var(--sc,#ffcf5a)}
#s2 .gslots{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}#s2 .gslots button img{width:100%;max-width:44px;aspect-ratio:1;border-radius:8px}
#s2 .gslots button.on{box-shadow:0 0 0 1.5px #0a0f15,0 0 0 3px #7CFC9A,0 0 10px #7CFC9A}
#s2 .gbt{display:flex;gap:10px;justify-content:center;margin-top:14px}
#s2 .gres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:8px}
#s2 .gr{border-radius:12px;background:rgba(0,0,0,.4);padding:6px 3px;text-align:center;opacity:0;animation:s2g .45s ease-out forwards}
#s2 .gr img{width:60px;height:60px;border-radius:10px}#s2 .gr b{display:block;font:900 10.5px Game,system-ui;line-height:1.15;margin:3px 0 2px}#s2 .gr small{display:block;font-size:9.5px;color:#9fd3ff}
@keyframes s2g{0%{opacity:0;transform:scale(.4) rotate(-8deg)}70%{opacity:1;transform:scale(1.1)}100%{opacity:1;transform:none}}
`;
const css = css0.replace(/#s2 /g,'').replace(/padding-bottom:40px;/,'');
const st=document.createElement('style'); st.textContent=cssDoc; document.head.appendChild(st);
const el=document.createElement('div'); el.id='s2'; document.body.appendChild(el);
const host=document.createElement('div'); el.appendChild(host); const root=host.attachShadow({mode:'open'}); if(window.__EMO)window.__EMO.watch(root); // v16-: no phone emoji in the Shop either (Marius 6 dec)
const foot=document.createElement('div'); foot.className='s2f'; el.appendChild(foot);
let tab='tp', price={};
const IC = {dm:'<img src="'+IMG('ui3/v_dm')+'" alt="">', tk:'<img src="img/ticket.webp" alt="">', gt:'<img src="img/gticket.webp" alt="">', ct:'<img src="img/cticket.webp" alt="">'};
const P = (k,def) => price[k]||def;
function item(img,lbl,cls){ return '<div class="it '+(cls||'')+'"><img src="'+img+'" alt=""><span class="lbl">'+lbl+'</span></div>'; }

function render(){
  if(!el.classList.contains('open')) return;
  const t=T(), G=t.G, pk=PK(), tr=tier(), sc=el.scrollTop;
  let h='<div class="w"><button class="x" data-a="close">✕</button><div class="hd"><img src="img/ui2/shop_h.webp" alt=""></div>';
  h+='<div class="bar"><span class="cur">'+IC.dm+(G.dm||0).toLocaleString('en')+'</span><span class="cur">'+IC.tk+G.h.tk+'</span><span class="cur">'+IC.gt+((G.gear&&G.gear.tk)||0)+'</span><span class="cur"><img src="'+IMG('ui3/v_crown')+'" alt="">'+(tr?PASS[tr].n.split(' ')[0]:'VIP')+'</span></div>';
  const fr=fundReady('fn')+fundReady('fh');
  h+='<div class="tabs">'+[['tp','ui3/sp_chest','PACKS'],['td','ui3/sp_dm','DIAMONDS'],['tv','ui3/sp_vip','VIP PASS'],['tf','ui3/v_gift','FUNDS']].map(([k,i,n])=>'<button data-t="'+k+'" class="'+(tab===k?'on':'')+'"><img src="'+IMG(i)+'" alt="">'+n+(k==='tf'&&fr?'<i>'+fr+'</i>':'')+(k==='tp'&&gTodo()?'<i>'+gTodo()+'</i>':'')+'</button>').join('')+'</div><div class="pg">';
  if(tab==='tp'){
    if(lVis()){   // v16-462 LAUNCH OFFERS (first 7 days of the account)
      h+='<div class="sec">🚀 LAUNCH OFFERS · ENDS IN '+lLeft()+'</div><div class="note">Only in your first '+L_DAYS+' days · buy each one once · summon tickets only</div>';
      LPACK.forEach(p=>{ if(pk[p.k]) return;
        h+='<div class="card pk '+p.cls+'"><div class="bn"><img src="'+IMG('shop/lk_'+p.k)+'" alt="'+p.n+'" onerror="this.onerror=null;this.src=\'img/shop/pk_elite.webp\'">'+(p.rib?'<div class="rib">'+p.rib+'</div>':'')+'</div>'+(p.note?'<div class="sub">'+p.note+'</div>':'')+'<div class="items">'+
          (p.tk?item('img/ticket.webp','×'+p.tk):'')+(p.gt?item('img/gticket.webp','×'+p.gt):'')+
          '</div><div class="foot"><span class="val"><b>×'+Math.round((p.tk+p.gt)/parseFloat(p.price.slice(1)))+'</b>TICKETS / €</span><button class="buy" data-b="'+p.k+'">'+P(p.k,p.price)+'</button></div></div>'; });
    }
    const PV=PACKSV(), nxt=PV.findIndex(p=>!pk[p.k]);
    if(nxt>=0){
      h+='<div class="sec">SPECIAL OFFERS · ONE TIME ONLY</div><div class="chain">'+PV.map((p,i)=>'<i class="'+(i<=nxt?'on':'')+'"></i>').join('')+'</div>';
      PV.forEach((p,i)=>{ if(pk[p.k]) return; const lk=i>nxt, hb=p.hero&&t.HB[p.hero];
        h+='<div class="card pk '+p.cls+(lk?' locked':'')+'"><div class="bn"><img src="'+IMG('shop/pk_'+(p.bnr||['starter','rookie','pro','elite'][i]))+'" alt="'+p.n+'" onerror="this.onerror=null;this.src=\'img/shop/pk_elite.webp\'">'+(p.hero?'<img class="hp" src="img/hero/'+p.hero+'.webp" alt="">':'')+(p.rib&&!lk?'<div class="rib">'+p.rib+'</div>':'')+'</div><div class="sub">'+(lk?'🔒 Opens after the '+PV[i-1].n.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):(p.key?'Summon tickets + '+p.key+' keys for EACH of the 4 dungeons (keys never expire). ':'')+(i===PV.length-1?'The last offer – buy it once.':'Buy it once – then the next pack opens.'))+'</div><div class="items">'+
          (p.hero?item('img/hero/'+p.hero+'.webp', hb?hb.n.split(' ')[0]+(hb.n.split(' ')[1]&&hb.n.split(' ')[0].length<5?' '+hb.n.split(' ')[1]:''):'Hero', p.hero[1]==='4'?'hero lg':'hero ep'):'')+
          (p.dm?item(IMG('ui3/v_dm'),p.dm.toLocaleString('en')):'')+item('img/ticket.webp','×'+p.tk)+(p.gt?item('img/gticket.webp','×'+p.gt):'')+(p.ct?item('img/cticket.webp','×'+p.ct):'')+(p.money?item(IMG('ui3/v_coins'),t.fmt(p.money)):'')+(p.pk?item('img/ui12/pk_tank.webp','×'+p.pk.r+' each')+item('img/ui12/pk_bk.webp','×'+p.pk.bk):'')+(p.key?item('img/ui2/i_key.webp','×'+p.key+' each'):'')+
          '</div><div class="foot"><span class="val"><b>×'+p.val+'</b>VALUE</span>'+(lk?'<button class="buy lock">🔒 '+P(p.k,p.price)+'</button>':'<button class="buy" data-b="'+p.k+'">'+P(p.k,p.price)+'</button>')+'</div></div>'; });
    } else h+='<div class="note">✓ You bought all special offers – thank you!</div>';
    if(gVis()) h+=gearHtml(t);
    // v16-282 (Marius 24 nov): VIP Truck, VIP Crew Boost and Battle Speed ×3 are no longer sold – players who bought them keep them (OWNED)
    // v16-290 (Marius 24 nov): NO forever packs for sale any more (Founder too) – only passes, funds, diamonds and one-time packs. Owners still see what they have (OWNED ✓).
    const fvOwn=['fdr','car','vip','spd2'].filter(k=>pk[k]);
    // v16-295 (Marius 24 nov): the YOUR FOREVER PACKS list is removed from the Shop – owners keep the effects, nothing is shown
    if(0&&fvOwn.length) h+='<div class="sec">YOUR FOREVER PACKS</div>'+[
      ...(NEWP()?[['fdr','shop/founder','Founder Pass','Forever: Battle Speed ×3 + the FOUNDER frame &amp; title on your profile (ranking, chat, Arena).','€4.99']]:[]),
      ['fdr_old','shop/founder','Founder Pass','Forever: Battle Speed ×3 + the FOUNDER frame &amp; title on your profile (ranking, chat, Arena).','€4.99'],
      ['car','ui3/sp_truck','VIP Truck · Rich Clients','Forever: rich clients, priority in every garage, pay ×2.','€5.99'],
      ['vip','ui3/sp_crew','VIP Crew Boost','Forever: every mechanic +25% speed &amp; money.','€3.99'],
      ['spd2','ui3/sp_speed','Battle Speed ×3','Forever. <ins>Included in the Gold &amp; Platinum Pass.</ins>','€2.99'],
    ].filter(r=>r[0]!=='fdr_old'&&pk[r[0]]).map(([k,i,n,d,pr])=>'<div class="pack"><div class="th"><img src="'+IMG(i)+'" alt=""></div><div class="tx"><b>'+n+'</b>'+d+'</div>'+(pk[k]?'<button class="buy own">OWNED ✓</button>':'<button class="buy" data-b="'+k+'">'+P(k,pr)+'</button>')+'</div>').join('')+
      '';
    h+=(SEC.TEST_MODE?'<div class="note">🧪 TEST MODE (owner): tapping a price gives it without payment.<br>'+(SEC.TEST_ACC?'<a href="?tacc=0" style="color:#ffd54a">↩ Back to my normal account</a>':'<a href="?tacc=1" style="color:#ffd54a">🧪 Open the FULL TEST ACCOUNT (hidden from rankings)</a>')+'</div>':!SEC.STORE_BUILD?'<div class="note">📱 Packs are available in the Torque Empire app on Google Play.</div>':'<div class="note">Payments by Google Play. Bought on another phone? Purchases come back by themselves with the same Google account.</div>');
  }
  if(tab==='td'){
    h+='<div class="sec">DIAMONDS</div><div class="dgrid">'+DIAMONDS.map(d=>{ const m=dmX(d.k);
      return '<div class="dp'+(d.big?' big':'')+'">'+(m>1?'<span class="x2">×'+m+'</span>':'')+'<img src="'+IMG(d.ic)+'" alt=""><b>'+d.dm.toLocaleString('en')+'</b><small>'+(m>1?(m===3?'1st time: ':'2nd time: ')+(d.dm*m).toLocaleString('en'):'')+'</small><button class="buy" data-b="'+d.k+'">'+P(d.k,d.price)+'</button></div>'; }).join('')+'</div>';
    h+='<div class="note">100 '+DMh+' = 1 summon (you are always asked first). Rate Info and the Legendary pity (every 500 summons) stay the same.</div>';
  }
  if(tab==='tv'){
    const row=(ic,n,v,no)=>'<li'+(no?' class="no"':'')+'><img src="'+ic+'" alt="">'+n+'<b>'+v+'</b></li>';
    const btn=(k,label,dm)=>{ const key=expKey[k];
      if(dm){ if(PK()[key]===true) return '<span class="tot">Yours forever</span><button class="buy own">OWNED ✓</button>';
        return '<span class="tot">Forever · all '+PASS[k].cost.toLocaleString('en')+' '+DMh+' come back right away</span><button class="buy dm'+(conf===key?' cf':'')+'" data-b="'+key+'">'+(conf===key?'CONFIRM?':IC.dm+PASS[k].cost.toLocaleString('en'))+'</button>'; }
      if(on(key)) return '<span class="tot">Active – '+daysLeft(key)+' days left</span><button class="buy own">ACTIVE ✓</button>';
      return '<span class="tot">'+label+' / month · cancel anytime</span><button class="buy" data-b="'+key+'">'+P(key,label)+'</button>'; };
    const TK3=(n,w)=>row('img/ticket.webp','Recruit + Crew + Gear tickets '+w,n+' + '+n+' + '+n);
    h+='<div class="sec">VIP PASS'+(actv().length?' · <span style="color:#7CFC9A">'+actv().length+' ACTIVE</span>':'')+'</div>';
    h+='<div class="card vp s"><div class="top"><img src="'+IMG('shop/vp_sil')+'" alt=""><div><h3>SILVER PASS</h3><div class="sub">FOREVER · paid with diamonds – you get them all back</div></div></div><ul class="bl">'+
      TK3(1,'every day')+row(IMG('ui3/v_idle'),'Idle Rewards','+1 h')+row(IMG('ui3/sp_speed'),'Battle Speed','×2')+
      '</ul><div class="foot">'+btn('sil','',1)+'</div></div>';
    h+='<div class="card vp g"><div class="top"><img src="'+IMG('shop/vp_gold')+'" alt=""><div><h3>GOLD PASS</h3><div class="sub">FOREVER · paid with diamonds – you get them all back</div></div></div><ul class="bl">'+
      TK3(2,'every day')+row(IMG('ui2/i_key'),'Dungeon keys every day','+1 each')+row(IMG('ui3/v_idle'),'Idle Rewards','+2 h')+row(IMG('ui3/sp_speed'),'Battle Speed','×2')+
      '</ul>'+(on('sub')&&PK().gpm!==true?'<div class="tot">Your monthly Gold Pass counts until it ends ('+daysLeft('sub')+' days).</div>':'')+'<div class="foot">'+btn('gold','',1)+'</div></div>';
    h+='<div class="card vp p"><div class="rib">POPULAR</div><div class="top"><img src="'+IMG('shop/vp_plat')+'" alt=""><div><h3>PLATINUM PASS</h3><div class="sub">Monthly subscription</div></div></div><ul class="bl">'+
      row(IMG('ui3/v_dm'),'Right away','1,000 '+DMh+' + 10 of each ticket')+row(IMG('ui3/v_dm'),'Diamonds every day','+250')+TK3(5,'every day')+row(IMG('ui2/i_key'),'Dungeon keys every day','+1 each')+row('img/wb/key.webp','World Boss key every day','+1')+row(IMG('ui3/v_crown'),'VIP benefits','×2')+row(IMG('ui3/v_idle'),'Idle Rewards','+3 h')+row(IMG('ui3/sp_speed'),'Battle Speed','×3')+row(IMG('ui3/v_garage'),'Idle Rewards collected by themselves','✓')+
      '</ul><div class="tot">In 30 days: 8,500 '+DMh+' + 480 tickets</div><div class="foot">'+btn('plat','€9.99')+'</div></div>';
    if(NEWP())h+='<div class="card vp d"><div class="rib">BEST</div><div class="top"><img src="'+IMG('shop/vp_dia')+'" alt=""><div><h3>DIAMOND PASS</h3><div class="sub">Monthly subscription · the richest</div></div></div><ul class="bl">'+
      row(IMG('ui3/v_dm'),'Right away','3,000 '+DMh+' + 30 of each ticket')+row(IMG('ui3/v_dm'),'Diamonds every day','+350')+TK3(10,'every day')+row(IMG('ui2/i_key'),'Dungeon keys every day','+1 each')+row('img/wb/key.webp','World Boss key every day','+1')+row(IMG('ui3/v_crown'),'VIP benefits','×2')+row(IMG('ui3/v_idle'),'Idle Rewards','+3 h')+row(IMG('ui3/sp_speed'),'Battle Speed','×3')+row(IMG('ui3/v_garage'),'Idle Rewards collected by themselves','✓')+
      '</ul><div class="tot">In 30 days: 13,500 '+DMh+' + 990 tickets</div><div class="foot">'+btn('dia','€14.99')+'</div></div>';
    if(RAILP()||SEC.TEST_MODE){ const TKI='<img src="img/ui12/st_token.webp" alt="" style="height:1.2em;width:auto;vertical-align:-.25em">';   // v16-155 RAIL PASS
      h+='<div class="card vp r"><img class="rbn" src="img/rw/rail_pass_bnr.webp" alt=""><div class="top"><img src="'+IMG('shop/vp_rail')+'" alt="" onerror="this.onerror=null;this.src=\'img/rw/loco4.webp\'"><div><h3>RAIL PASS</h3><div class="sub">Monthly subscription · for train bosses – works with every VIP Pass</div></div></div><ul class="bl">'+
        row('img/ui12/st_token.webp','Street Tokens right away','300')+row('img/ui12/st_token.webp','Street Tokens every day','+100')+row('img/rw/loco0.webp','Trains a day','4 (+1)')+row('img/rw/loco0.webp','Train fills in','45 min')+row('img/ui12/st_token.webp','Street Tokens per train','×1.3')+row(IMG('ui3/v_gift'),'Refreshes per train','3 (+1)')+row('img/rw/rw_btn.webp','Rail Wars attacks a day','7 (+2)')+row('img/rw/loco3.webp','Your train is robbed: you lose','only half')+row('img/rw/loco4.webp','Golden locomotive + RAIL BARON title','✓')+
        '</ul><div class="tot">In 30 days: ≈3,300 '+TKI+' as gifts + 30% more from every train</div><div class="foot">'+btn('rail','€4.99')+'</div></div>'; }
    h+='<div class="sec">DUNGEON PASS · 30 DAYS</div>'+'<div class="pack"><div class="th"><img src="img/ui2/i_key.webp" alt=""></div><div class="tx"><b>Dungeon Pass · 30 days</b>+2 keys a day in every dungeon + SWEEP.'+(on('dg')?' <ins>Active – '+daysLeft('dg')+' days left.</ins>':'')+'</div><button class="buy" data-a="dg">'+P('dg','€2.99')+'</button></div>';   // v16-290 (Marius): moved here from FOREVER PACKS (it lasts 30 days)
    h+='<div class="note">All VIP Passes stack: every pass gives its own daily gift and its own keys, the Idle hours add up, and the fastest Battle Speed counts. The daily gifts arrive the first time you open the game each day.</div>';
  }
  if(tab==='tf'){
    h+='<div class="sec">CAMPAIGN FUNDS · BUY ONCE</div>';
    for(const k of ['fn','fh']){ const F=FUND[k], own=pk[k], done=chDone(F.hard), s=S()[k];
      const tot=F.ms.reduce((a,m)=>({dm:a.dm+m.dm,tk:a.tk+m.tk,gt:a.gt+(m.gt||0)}),{dm:0,tk:0,gt:0});
      const NM=F.hard?'HARD':'NORMAL', CH=F.hard?'H ':'CH ';   // v16-182: new Campaign Fund cards (Marius' images)
      h+='<div class="card fund fc'+(F.hard?' h':'')+'"><div class="frb">'+(F.hard?'HARD ×1.5':'×6 VALUE')+'</div>'+
        '<div class="ft"><h3>CAMPAIGN FUND<em>'+NM+'</em></h3>'+(own?'<span class="act">OWNED</span>':'')+'</div>'+
        '<div class="fs">'+(F.hard?'Rewards at every 3rd chapter of HARD MODE – bigger rewards.':'Rewards at every 3rd chapter of the NORMAL campaign.')+' Already passed? Claim at once.'+(own?' Tap a glowing reward!':'')+'</div><div class="ms">'+
        F.ms.map((m,i)=>{ const rd=done>=(i+1)*FSTEP, dn=s.includes(i), cl=own&&rd&&!dn;   // v16-232: was (i+1)*5 – the claim uses FSTEP
          return '<div class="'+(dn?'dn':cl?'cl':rd?'rd':'no')+'"'+(cl?' data-c="'+k+':'+i+'"':'')+'><span>'+CH+((i+1)*FSTEP)+'</span><b>'+m.dm+IC.dm+'</b><small>+'+m.tk+IC.tk+(m.gt?' +'+m.gt+IC.gt:'')+'</small></div>'; }).join('')+
        '</div><div class="fb"><div class="tot">Total: '+tot.dm.toLocaleString('en')+' '+DMh+'<small>+ '+tot.tk+' Recruit'+(tot.gt?' + '+tot.gt+' Gear':'')+' · progress: '+CH+done+'</small></div>'+(own?'<button class="buy own">OWNED ✓</button>':'<button class="buy" data-b="'+k+'">'+P(k,F.price)+'</button>')+'</div></div>'; }
  }
  h+='</div>'+(gpick?pickHtml():'')+'</div>';
  root.innerHTML='<style>'+css+'</style>'+h; el.scrollTop=sc;
  if(tab==='tp'){ if(!foot.firstChild){ foot.innerHTML='<div id="s2cloud"></div><div style="opacity:.7;font:11.5px Game,system-ui;color:#9fd3ff;margin:10px 0;line-height:1.4"><span data-a="pid">Player ID: '+SEC.PID.slice(0,8)+'</span> · '+(SEC.TEST_ACC?'<a href="#" data-a="taccoff" style="color:#ffd54a">↩ Back to my account</a> · ':'')+'<a href="privacy.html" target="_blank" style="color:#ffd54a">Privacy policy</a> · <a href="#" data-a="tut" style="color:#ffd54a">Replay tutorial</a></div>'; if(window.CLOUD) CLOUD.mount(document.getElementById('s2cloud')); } foot.style.display=''; }
  else foot.style.display='none';
}
const onClick=e=>{
  const a=e.target.closest('[data-a]'), tb=e.target.closest('[data-t]'), b=e.target.closest('[data-b]'), c=e.target.closest('[data-c]');
  if(a){ e.preventDefault(); const v=a.dataset.a;
    if(v==='close') close();
    else if(v==='tut'){ close(); if(window.__TUT) __TUT.start(); }
    else if(v==='taccoff'){ SEC.taccOff(); }
    else if(v==='pid'){ const n=(onClick.pid=(Date.now()-(onClick.pt||0)<1500?(onClick.pid||0)+1:1)); onClick.pt=Date.now();   // v16-92: 7 taps = owner test account
      if(n>=7){ onClick.pid=0; if(SEC.TEST_ACC){ SEC.taccOff(); return; } const k=window.prompt('Test key'); if(k) SEC.taccOn(k).then(ok=>{ if(!ok) T().toast('✖ Wrong key',2000); }); } }
    else if(v==='dg'){ close(); if(window.CAMPAIGN&&CAMPAIGN.openDG) CAMPAIGN.openDG(); else T().toast('Battle → Dungeons → DUNGEON PASS',3000); }
    return; }
  if(tb){ tab=tb.dataset.t; conf=''; render(); el.scrollTop=0; return; }
  if(c){ const [k,i]=c.dataset.c.split(':'); claimFund(k,+i); return; }
  const gq=e.target.closest('[data-g]'); if(gq){ gClick(gq.dataset.g, gq.dataset.v); return; }
  if(b){ const k=b.dataset.b; if(k==='car'||k==='vip'||k==='spd2'||k==='fdr'){ buyForever(k); return; } buy(k); }
};
root.addEventListener('click',onClick); foot.addEventListener('click',e=>{ if(e.target.closest('[data-a]')) onClick(e); });
// the old forever packs (same logic as the old shop)
async function buyForever(k){ if(busy||PK()[k]) return; busy=true;
  try{ const ok=await SEC.buy(k); if(!ok) return; PK()[k]=true; t_save();
    if(k==='car'&&T().vtStart) T().vtStart();
    T().toast(k==='fdr'?'🏅 Founder Pass: Battle Speed ×3 + FOUNDER frame & title!':k==='vip'?'👑 VIP Crew Boost active – every mechanic +25%!':k==='spd2'?'⏩ Battle Speed ×3 unlocked forever!':'🚚 VIP Truck unlocked! The first rich clients are on their way.',4000); render(); }
  finally{ busy=false; } }

function open(t){ if(t) tab=t; conf=''; el.classList.add('open'); render(); el.scrollTop=0;
  if(SEC.STORE_BUILD && !Object.keys(price).length) SEC.prices().then(o=>{ if(o){ price=o; render(); } }); }
function close(){ el.classList.remove('open'); }

const api = window.SHOP2 = {
  live: LIVE || !!(window.SEC && SEC.TEST_MODE),
  open, close, render, grant, tier,
  mult: stackMult,
  idleH: () => actv().reduce((x,k)=>x+PASS[k].idle,0),
  PASSN: () => actv().map(k=>PASS[k].n.replace(' PASS','')).join(' + ')+(actv().length>1?' PASS':(actv().length?' PASS':'')),
  spd: () => actv().reduce((x,k)=>Math.max(x,PASS[k].spd||0),0),   // v16-291: 0 / 2 / 3
  keys: w => actv().reduce((x,k)=>x+(PASS[k][w]||0),0),             // v16-291: 'dk' dungeon keys · 'wk' World Boss keys
  days: () => { const a=actv().filter(k=>!PASS[k].perm); return a.length?Math.min(...a.map(k=>daysLeft(k==='gold'?'sub':expKey[k]))):0; },
  railVis: () => RAILP() || !!(window.SEC && SEC.TEST_MODE), railOn: () => on('rail'),   // v16-155
};
// start: first check after the save is loaded, then every minute (new day, new subscription period, Platinum auto-collect)
function boot(){ if(!T()||!T().G){ setTimeout(boot,500); return; } if(!api.live) return; try{ const s=S(); if(!s.lb){ s.lb=now(); T().save(); } }catch(e){} T().vipRefresh(); setTimeout(passTick,3000); setInterval(()=>{ passTick(); if(el.classList.contains('open')) render(); },60e3); }
boot();
})();
