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
  const a=[];if(r.dm)a.push(DMI+r.dm);if(r.tk)a.push(TKI+r.tk);if(r.ct)a.push(CTI+r.ct);if(r.gt)a.push(GTI+r.gt);return a.join('<br>');}
const css=document.createElement('style');css.textContent=`
.c7{margin:6px 8px 10px;border:22px solid transparent;border-image:url(img/ci7/panel.webp) 90 fill/22px stretch;padding:0 2px 4px;color:#fff;font-family:Game,system-ui;filter:drop-shadow(0 4px 10px #000a);will-change:transform}
.c7bn{position:relative;margin:-14px -14px 2px;aspect-ratio:1100/331;background:url(img/ci7/banner.webp) center/100% 100% no-repeat}
.c7bn h4{position:absolute;left:27%;top:37%;width:46%;height:36%;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.05;font-size:clamp(13px,4.6vw,20px);color:#ffd21a;text-shadow:0 2px 0 #000,0 0 8px #ff9800aa}
.c7bn h4 small{font-size:.5em;color:#fff;letter-spacing:1px}
.c7 p{margin:0 0 6px;font-size:11px;color:#ffe0c8;text-align:center;text-shadow:0 1px 2px #000}
.c7g{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:4px 2%}
.c7d{position:relative;width:23%;aspect-ratio:300/325;background:url(img/ci7/day.webp) center/100% 100% no-repeat;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:9% 11% 8%;box-sizing:border-box;text-align:center;font-size:9px;line-height:1.3;text-shadow:0 1px 2px #000;overflow:hidden;white-space:nowrap}
.c7d b{display:block;font-size:9px;color:#ffcc80;white-space:nowrap}.c7d>span{display:block}.c7d.done>*:not(i){opacity:.45}
.c7d.now{background-image:url(img/ci7/now.webp);aspect-ratio:300/336}.c7d.now b{color:#d4ff7a}
.c7d.big{background-image:url(img/ci7/d7.webp);aspect-ratio:300/338;padding:22% 15% 14%}.c7d.big b{color:#ffd21a}
.c7d i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:24px;color:#7CFC9A;font-style:normal;text-shadow:0 0 6px #000,0 2px 0 #000}
.c7i{height:1.25em;vertical-align:-.3em}
.c7go{display:block;width:100%;margin-top:8px;height:44px;border:0;border-radius:12px;background:linear-gradient(#ffd54a,#e69a00);color:#3a2300;font:900 15px Game,system-ui;position:relative}
.c7go.off{background:#555;color:#ddd}
.c7m{display:flex;gap:6px;margin-top:8px}.c7m button{flex:1;border-radius:12px;border:2px solid #ff3b3b;background:#1b0c0c;color:#fff;padding:4px;font:900 10px Game,system-ui}
.c7m img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block;margin-bottom:3px}
`;document.head.appendChild(css);
let SEL=null;
function html(){const s=S(),rd=ready();let h='<div class="c7" id="c7"><div class="c7bn"><h4><small>NEW SERVER</small><span>7-DAY GIFT</span></h4></div><p><span>Log in 7 days on this server – day 7: a MYTHIC hero of your choice (1 of 3).</span></p><div class="c7g">';
  RW.forEach((r,d)=>{const done=d<s.n,now=rd&&d===s.n;h+='<div class="c7d'+(done?' done':'')+(now?' now':'')+(d===6?' big':'')+'"><b>DAY '+(d+1)+'</b>'+'<span>'+rwHtml(r)+'</span>'+(done?'<i>✔</i>':'')+'</div>';});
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
// v16-413: no flash – Marius' pictures decoded once (rule 28 nov)
const PRE=[];setTimeout(function pl(){if(!window.SEC||!window.__TE){setTimeout(pl,1500);return;}if(!ON()||PRE.length)return;
  ['banner','panel','day','now','d7'].map(n=>'img/ci7/'+n+'.webp').forEach(u=>{const im=new Image();im.decoding='async';im.src=u;PRE.push(im);if(im.decode)im.decode().then(()=>{try{if(window.PAGEFX)PAGEFX.ready.add(new URL(u,location.href).href);}catch(e){}}).catch(()=>{});});},2500);
window.CI7={on:ON,ready,inject};
})();
