// =====================================================================
//  TORQUE EMPIRE · NEW SERVER 7-DAY GIFT (ci7.js) · v16-408 (Marius 28 nov 2026)
//  „pentru fiecare server nou avem nevoie de ceva special: check in 7 days, la sfârșit un erou mythic random”
//  • once per account on EACH server (G.ci7[srv]) · one day a day (local day) · missing a day only pauses it
//  • day 4 = a Legendary hero · day 7 = a MYTHIC hero: 3 random Mythics are shown, you choose 1
//    (the 3 are fixed with srun – no re-rolling by reinstalling)
//  • shown at the top of the CHECK-IN page · red dot on the Check-in button when a day is ready
//  • ONLY the owner's test account until the Grand Release (rule 28 nov)
// =====================================================================
(function(){
'use strict';
const T=()=>window.__TE,$=id=>document.getElementById(id);
const ON=()=>!!(window.SEC&&SEC.TEST_ACC);
const srv=()=>{try{return window.CLOUD&&CLOUD.srv?CLOUD.srv():1;}catch(e){return 1;}};
const dk=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
const RW=[{dm:300,tk:10},{gt:10,ct:10},{dm:500,tk:15},{leg:1},{tk:20,gt:15},{dm:1000,ct:20},{myth:1}];
const DMI='<img class="c7i" src="img/ui/diamond.svg" alt="">',TKI='<img class="c7i" src="img/ticket.webp" alt="">',CTI='<img class="c7i" src="img/cticket.webp" alt="">',GTI='<img class="c7i" src="img/gticket.webp" alt="">';
function S(){const G=T().G;if(!G.ci7)G.ci7={};const k='s'+srv();if(!G.ci7[k])G.ci7[k]={n:0,day:'',pk:null,got:null};return G.ci7[k];}
function ready(){if(!ON())return false;const s=S();return s.n<7&&s.day!==dk();}
function heroes(gr){const HB=T().HB;return Object.keys(HB).filter(id=>{const h=HB[id];return h&&h.cat==='m'&&!h.soon&&!h.crew&&h.gr===gr;});}
function three(){const s=S();if(s.pk&&s.pk.length)return s.pk;const L=heroes(5);
  const ids=T().srun('ci7M'+srv(),()=>{const a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,3);});
  s.pk=(ids||[]).filter(id=>T().HB[id]);return s.pk;}
function rwHtml(r){if(r.leg)return '<b style="color:#ffd21a">LEGENDARY</b>';if(r.myth)return '<b style="color:#ff3b3b">MYTHIC</b>';
  const a=[];if(r.dm)a.push(DMI+r.dm);if(r.tk)a.push(TKI+r.tk);if(r.ct)a.push(CTI+r.ct);if(r.gt)a.push(GTI+r.gt);return a.join(' ');}
const css=document.createElement('style');css.textContent=`
.c7{margin:6px 8px 10px;border-radius:14px;border:2px solid #ffd21a;background:linear-gradient(#3a1a08,#1a0c06);padding:10px;color:#fff;font-family:Game,system-ui;box-shadow:0 0 12px #ffb30055}
.c7 h4{margin:0 0 2px;font-size:15px;color:#ffd21a;text-align:center}.c7 p{margin:0 0 8px;font-size:11px;color:#cfd8dc;text-align:center}
.c7g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.c7d{position:relative;border-radius:8px;background:#2a1c12;border:1.5px solid #6b4a2a;padding:4px 1px;text-align:center;font-size:9px;min-height:58px}
.c7d b{display:block;font-size:9px;color:#ffcc80}.c7d.done{opacity:.5}.c7d.now{border-color:#7CFC9A;box-shadow:0 0 6px #7CFC9A}.c7d.big{border-color:#ff3b3b;background:#3a1010}
.c7d i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px;color:#7CFC9A;font-style:normal}
.c7i{height:1.25em;vertical-align:-.3em}
.c7go{display:block;width:100%;margin-top:8px;height:44px;border:0;border-radius:12px;background:linear-gradient(#ffd54a,#e69a00);color:#3a2300;font:900 15px Game,system-ui;position:relative}
.c7go.off{background:#555;color:#ddd}
.c7m{display:flex;gap:6px;margin-top:8px}.c7m button{flex:1;border-radius:12px;border:2px solid #ff3b3b;background:#1b0c0c;color:#fff;padding:4px;font:900 10px Game,system-ui}
.c7m img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block;margin-bottom:3px}
`;document.head.appendChild(css);
let SEL=null;
function html(){const s=S(),rd=ready();let h='<div class="c7" id="c7"><h4>🎉 NEW SERVER · 7-DAY GIFT</h4><p><span>Log in 7 days on this server – day 7: a MYTHIC hero of your choice (1 of 3).</span></p><div class="c7g">';
  RW.forEach((r,d)=>{const done=d<s.n,now=rd&&d===s.n;h+='<div class="c7d'+(done?' done':'')+(now?' now':'')+(d===6?' big':'')+'"><b>DAY '+(d+1)+'</b>'+rwHtml(r)+(done?'<i>✔</i>':'')+'</div>';});
  h+='</div>';
  if(s.n>=7)h+='<button class="c7go off" disabled>ALL 7 DAYS COLLECTED</button>';
  else if(rd&&s.n===6){const L=three(),HB=T().HB;h+='<div class="c7m">'+L.map(id=>{let u='';try{u=CAMPAIGN.portraitURL(HB[id]);}catch(e){}return '<button data-c7="m" data-id="'+id+'" style="'+(SEL===id?'border-color:#7CFC9A;box-shadow:0 0 8px #7CFC9A':'')+'"><img src="'+u+'" alt="">'+String(HB[id].n).split(',')[0]+'</button>';}).join('')+'</div>'+
    '<button class="c7go'+(SEL?'':' off')+'" data-c7="claim">'+(SEL?'TAKE THIS MYTHIC':'CHOOSE 1 MYTHIC')+'</button>';}
  else h+='<button class="c7go'+(rd?'':' off')+'" data-c7="claim"'+(rd?'':' disabled')+'>'+(rd?'CLAIM DAY '+(s.n+1)+'<i class="rdd" style="right:4%;top:8%"></i>':'COME BACK TOMORROW')+'</button>';
  return h+'</div>';}
function inject(B){if(!ON()||!B)return;const o=$('c7');if(o)o.remove();B.insertAdjacentHTML('afterbegin',html());}
function claim(){const s=S(),t=T();if(!ready())return;const r=RW[s.n];
  if(r.myth){if(!SEL||!three().includes(SEL))return;const g=t.gain(SEL);try{t.G.h.hist.unshift({c:'m',id:g.id,r:g.r,t:Date.now()});}catch(e){}s.got=SEL;try{if(window.ONLINE&&ONLINE.brag)ONLINE.brag('hero',{ids:[SEL],src:'ci7'});}catch(e){}
    t.toast('🔴 MYTHIC: '+t.HB[SEL].n+'!',4000);SEL=null;}
  else if(r.leg){const L=heroes(4),id=t.srun('ci7L'+srv(),()=>L[Math.floor(Math.random()*L.length)]);if(id&&t.HB[id]){const g=t.gain(id);try{t.G.h.hist.unshift({c:'m',id:g.id,r:g.r,t:Date.now()});}catch(e){}t.toast('🟡 LEGENDARY: '+t.HB[id].n+'!',3500);}}
  else{t.giveRw(r);t.toast('🎉 Day '+(s.n+1)+' collected!',2500);}
  s.n++;s.day=dk();try{t.heroRefresh&&t.heroRefresh();}catch(e){}t.save();
  const c=$('c7');if(c)c.outerHTML=html();try{const d=$('ciDot');if(d)d.classList.toggle('on',ready()||d.classList.contains('on'));}catch(e){}}
document.addEventListener('click',e=>{const el=e.target.closest('[data-c7]');if(!el)return;
  if(el.dataset.c7==='m'){SEL=el.dataset.id;const c=$('c7');if(c)c.outerHTML=html();}
  else if(el.dataset.c7==='claim')claim();},true);
window.CI7={on:ON,ready,inject};
})();
