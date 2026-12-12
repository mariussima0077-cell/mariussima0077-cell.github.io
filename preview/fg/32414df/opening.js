/* v16-505 (Marius, 7 dec 2026): GRAND OPENING gate.
   The game is already in the Google Play store (Production live since 5 dec), but it must not be playable before the opening.
   Until OPEN_AT everyone sees a full-screen "GRAND OPENING" countdown; at OPEN_AT the page reloads and the game starts.
   • Date: opening.json {"open":"2026-12-09T09:00:00+01:00"} (never cached by sw.js → change it there, no app update needed).
     If opening.json can't be read (offline), the date below is used.
   • Owner (Marius) plays normally: te_dev / te_tacc / te_gate = DEV_H. In the app: tap the logo 7 times → type the secret test key.
   • To remove the gate after the launch: put an old date in opening.json (or delete this script from index.html). */
(function(){
  var OPEN_AT = '2026-12-09T09:00:00+01:00';
  var LSg=function(k){try{return localStorage.getItem(k);}catch(e){return null;}};
  var H = '8c6657646a1b238565301291ff80b48909c3bffdf73b274812a13040a6eb6458';   // = DEV_H in secure.js (inside its closure, not global) – only a SHA-256 hash, not the key
  if(H && (LSg('te_dev')===H || LSg('te_tacc')===H || LSg('te_gate')===H)) return;   // owner
  var T={
    en:['GRAND OPENING','The garage opens its doors in','days','h','min','s','Thank you for installing Torque Empire! Come back at the opening – free gifts are waiting.','Opening','Join our Discord','Opening (your time):'],
    fr:['GRANDE OUVERTURE','Le garage ouvre ses portes dans','jours','h','min','s','Merci d\'avoir installé Torque Empire ! Reviens à l\'ouverture – des cadeaux gratuits t\'attendent.','Ouverture','Rejoins notre Discord','Ouverture (heure locale) :'],
    es:['GRAN INAUGURACIÓN','El taller abre sus puertas en','días','h','min','s','¡Gracias por instalar Torque Empire! Vuelve en la inauguración: te esperan regalos gratis.','Apertura','Únete a nuestro Discord','Apertura (tu hora local):'],
    pt:['GRANDE INAUGURAÇÃO','A oficina abre as portas em','dias','h','min','s','Obrigado por instalar Torque Empire! Volte na inauguração – presentes grátis te esperam.','Abertura','Entre no nosso Discord','Abertura (seu horário local):'],
    ko:['그랜드 오프닝','정비소 오픈까지','일','시간','분','초','Torque Empire를 설치해 주셔서 감사합니다! 오픈 때 다시 오세요 – 무료 선물이 기다리고 있어요.','오픈','디스코드 참여하기','오픈 시간 (현지 시간):'],
    ja:['グランドオープン','ガレージのオープンまで','日','時間','分','秒','Torque Empireをインストールしてくれてありがとう！オープン時にまた来てね – 無料プレゼントが待っています。','オープン','Discordに参加','オープン日時（現地時間）：']
  };
  var L='en';try{var s=LSg('te_lang'),n=(navigator.language||'en').slice(0,2).toLowerCase();L=T[s]?s:(T[n]?n:'en');}catch(e){}
  var t=T[L], at=Date.parse(OPEN_AT), box=null, timer=0;

  var LOC=navigator.language||'en';
  function fmtDate(ms){try{return new Date(ms).toLocaleString(LOC,{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});}catch(e){return new Date(ms).toString();}}
  // the same moment in a few big player regions (city + local day/time)
  var ZONES=[['🇫🇷','Paris','Europe/Paris'],['🇬🇧','London','Europe/London'],['🇺🇸','New York','America/New_York'],['🇺🇸','Los Angeles','America/Los_Angeles'],
             ['🇧🇷','São Paulo','America/Sao_Paulo'],['🇮🇳','New Delhi','Asia/Kolkata'],['🇵🇭','Manila','Asia/Manila'],['🇰🇷🇯🇵','Seoul / Tokyo','Asia/Tokyo'],['🇦🇺','Sydney','Australia/Sydney']];
  function zoneList(ms){return ZONES.map(function(z){var v;try{v=new Date(ms).toLocaleString(LOC,{timeZone:z[2],weekday:'short',hour:'numeric',minute:'2-digit'});}catch(e){return '';}
    return '<div class="ogZ"><span>'+z[0]+' '+z[1]+'</span><b>'+v+'</b></div>';}).join('');}
  function cell(v,u){return '<div class="ogC"><b>'+String(v).padStart(2,'0')+'</b><small>'+u+'</small></div>';}
  function tick(){
    var left=at-Date.now();
    if(left<=0){ if(box){ clearInterval(timer); location.reload(); } return; }
    if(!box) show();
    var s=Math.floor(left/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;
    box.querySelector('#ogT').innerHTML=(d?cell(d,t[2]):'')+cell(h,t[3])+cell(m,t[4])+cell(x,t[5]);
    if(box.__at!==at){box.__at=at;box.querySelector('#ogD').innerHTML=t[9]+'<br>'+fmtDate(at);box.querySelector('#ogZs').innerHTML=zoneList(at);}
  }
  function show(){
    var st=document.createElement('style');
    st.textContent='#ogGate{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 50% 20%,#1b2a44,#05080f 75%);font-family:Game,Lilita,system-ui;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}'
     +'#ogGate:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,#0008 0%,#000d 75%)}'
     +'#ogGate .ogBn{position:relative;width:min(100vw,460px);aspect-ratio:3/2;max-height:34vh;background:url(img/ui9/grand_opening.webp) center/cover no-repeat;-webkit-mask-image:linear-gradient(transparent,#000 8%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 8%,#000 78%,transparent);flex:none}'
     +'#ogGate .ogP{--W:min(94vw,390px);position:relative;width:var(--W);box-sizing:border-box;padding:8px 4px 4px;text-align:center;border-style:solid;border-width:calc(var(--W)*150/871) calc(var(--W)*58/871) calc(var(--W)*75/871);border-image:url(img/ui3/dlg_f.webp) 150 58 75 fill stretch;margin-top:calc(var(--W)*-60/871);filter:drop-shadow(0 10px 30px #000)}'
     +'#ogGate h1{position:absolute;left:0;right:0;top:calc(var(--W)*-123/871);height:calc(var(--W)*100/871);margin:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--W)*.062);font-weight:400;color:#3b2300;letter-spacing:1px;text-shadow:0 1px 0 #ffefb0;white-space:nowrap}'
     +'#ogGate .ogS{font-size:14px;color:#e0c6ad;margin:0 0 10px}'
     +'#ogT{display:flex;gap:7px;justify-content:center;margin-bottom:12px}'
     +'#ogGate .ogC{min-width:60px;padding:8px 4px 6px;border-radius:12px;background:linear-gradient(#2a1a10,#160d07);border:2px solid #ffb300;box-shadow:inset 0 2px 0 #ffffff22}'
     +'#ogGate .ogC b{display:block;font-size:28px;line-height:1;color:#fff}#ogGate .ogC small{font-size:11px;color:#ffd54a}'
     +'#ogD{font-size:13.5px;color:#7dff8a;margin-bottom:8px;line-height:1.3}#ogZs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3px 8px;margin:0 2px 10px;padding:7px 8px;border-radius:10px;background:#0006;border:1px solid #ffb30055}#ogGate .ogZ{min-width:0;overflow:hidden;display:flex;justify-content:space-between;gap:3px;font-size:9.5px;color:#e0c6ad;white-space:nowrap}#ogGate .ogZ b{color:#fff;font-weight:400}#ogGate .ogM{font-size:12.5px;color:#e0c6ad;line-height:1.35;padding:0 12px}'
     +'@media (max-height:740px){#ogGate .ogP{--W:min(88vw,340px)}#ogGate .ogC b{font-size:23px}#ogGate .ogM{display:none}}'
     +'#ogGate .ogK{margin-top:12px;display:none;gap:6px}#ogGate .ogK input{flex:1;min-width:0;padding:9px;border-radius:10px;border:2px solid #ffb300;background:#000a;color:#fff;font:700 14px system-ui}'
     +'#ogGate .ogK button{padding:9px 12px;border:0;border-radius:10px;background:#66bb6a;color:#10240f;font:900 14px Game,system-ui}';
    document.head.appendChild(st);
    box=document.createElement('div');box.id='ogGate';
    box.innerHTML='<div class="ogBn"></div><div class="ogP"><h1 id="ogH">TORQUE EMPIRE</h1><div class="ogS">'+t[1]+'</div><div id="ogT"></div><div id="ogD"></div><div id="ogZs"></div><div class="ogM">'+t[6]+'</div>'
      +'<div class="ogK" id="ogK"><input id="ogI" type="password" autocomplete="off" placeholder="key"><button id="ogB">OK</button></div></div>';
    (document.body||document.documentElement).appendChild(box);
    // block every touch/click from reaching the game underneath
    ['click','touchstart','touchend','pointerdown','pointerup','mousedown','wheel','keydown'].forEach(function(ev){box.addEventListener(ev,function(e){e.stopPropagation();},false);});
    // owner: tap the title 7 times → secret test key
    var taps=0,tapT=0;function tap(){var n=Date.now();if(n-tapT>2500)taps=0;tapT=n;if(++taps>=7){box.querySelector('#ogK').style.display='flex';var i=box.querySelector('#ogI');if(i)i.focus();}}
    box.querySelector('#ogH').addEventListener('click',tap);box.querySelector('.ogBn').addEventListener('click',tap);
    box.querySelector('#ogB').addEventListener('click',function(){
      var v=(box.querySelector('#ogI').value||'').trim(); if(!v||!crypto.subtle||!H) return;
      crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)).then(function(b){
        var h=[].map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0');}).join('');
        if(h===H){try{localStorage.setItem('te_gate',H);}catch(e){} location.reload();} else box.querySelector('#ogI').value='';
      });
    });
    timer=setInterval(tick,1000);
  }
  var bn=new Image();bn.src='img/ui9/grand_opening.webp';var bnOk=(bn.decode?bn.decode():Promise.resolve()).catch(function(){});
  function start(){ Promise.race([bnOk,new Promise(function(r){setTimeout(r,1500);})]).then(tick); }
  if(Date.now()<at){ if(document.body) start(); else document.addEventListener('DOMContentLoaded',start); }
  // the date can be moved without an app update: opening.json (not cached by the service worker)
  try{fetch('opening.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(!j||!j.open) return; var a=Date.parse(j.open); if(!a||a===at) return; at=a;
    if(Date.now()>=at){ if(box){clearInterval(timer);box.remove();location.reload();} return; }
    if(!box){ if(document.body) start(); else document.addEventListener('DOMContentLoaded',start); } else tick();
  }).catch(function(){});}catch(e){}
})();
