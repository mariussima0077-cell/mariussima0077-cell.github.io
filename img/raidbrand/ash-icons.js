(() => {
 const glyph={
  home:['M7 15l9-8 9 8v9h-5v-6h-8v6H7Z','M7 15l9-8 9 8M9 15v7m10-4v5'],
  heroes:['M16 6l8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V9Z','M16 7l7 3v5m-7-5v10m-4-6h8'],
  battle:['M6 6l7 2 7 11 2-1 3 3-2 2-3-3-2 1L8 13Z M26 6l-7 2-5 8-3 3-2-1-3 3 2 2 3-3 2 1 11-8Z','M8 8l12 12M24 8l-7 7'],
  summon:['M16 5l7 11-7 11-7-11Z M6 13l2 4-2 3-2-3Zm20 0 2 4-2 3-2-3Z','M16 6v20m-6-10h12'],
  quests:['M9 9h4V6h6v3h4v17H9Z','M12 17l3 3 6-7m-8-5h6'],
  arena:['M16 5l9 4-2 11-7 7-7-7-2-11Z','M11 12h10M16 9v12m-5-3 5 4 5-4'],
  tower:['M10 24l2-13-3-2V6h4v2h2V5h2v3h2V6h4v3l-3 2 2 13h3v2H7v-2Z','M10 24h12m-8-6h4m-5-6h6'],
  class:['M6 22V12l4-5 4 5v10h4V10l4-5 4 5v12h1v3H5v-3Z','M9 14v4m13-5v5M6 23h21'],
  cup:['M10 7h12v8c0 3-2 5-4 5v4l4 2h-12l4-2v-4c-2 0-4-2-4-5Z','M10 9H6v4c0 2 2 3 4 3m12-7h4v4c0 2-2 3-4 3M13 11h6'],
  boss:['M6 6l6 5 4-2 4 2 6-5v9l-3 5-4 2-3 5-3-5-4-2-3-5Z','M9 15l5 2m4 0 5-2m-8 6h2'],
  dg:['M7 25V15c0-6 4-10 9-10s9 4 9 10v10Z','M10 24V15c0-4 3-7 6-7s6 3 6 7v9m-6-14v13m-5-6h10'],
  forge:['M7 12h19l-2 5-6 2v3l4 4H10l4-4v-3l-5-2ZM12 10l1-4h8v4Z','M9 13h15m-4 10h-8'],
  raid:['M16 5l9 4-3 12-6 5-6-5-3-12Z','M16 10l4 6-4 6-4-6Z'],
  check:['M8 9h16v16H8Z','M11 5v7m10-7v7M9 14h14m-11 5 3 2 5-5'],
  next:['M12 8l9 8-9 8 2-8Z','M13 9l8 7-8 7'],
  back:['M20 8l-9 8 9 8-2-8Z','M19 9l-8 7 8 7'],
  menu:['M8 9h16v3H8zm0 6h16v3H8zm0 6h16v3H8z','M9 10h14m-14 6h14m-14 6h14']
 };
 const known={mixHome:'home',heBtn:'heroes',cpBtn:'battle',smBtn:'summon',dqBtn:'quests'};
 const relics=new Set(["home","battle","heroes","arena","summon","quests","events","mail","ranking","chat","discord","check","news","vip","settings","shop","cup","tower","class","boss","dg","forge","raid"]);
 function make(name){
  if(name==='back'){
   const arrow=new Image();arrow.src='img/raidbrand/ash-return.svg';
   arrow.alt='';arrow.className='mixIcon ashReturn';return arrow;
  }
  if(relics.has(name)){const x=new Image();x.src="img/raidbrand/relic-"+name+".webp";x.alt="";x.className="mixIcon riftRelic";x.dataset.relic=name;x.width=x.height=160;x.draggable=false;return x;}const [shape,hi]=glyph[name]||glyph.battle;const t=document.createElement('template');t.innerHTML='<svg class="mixIcon ashForged" viewBox="0 0 32 32" aria-hidden="true"><path class="badgeEdge" d="M8 2h16l6 6v16l-6 6H8l-6-6V8Z"/><path class="badgeLight" d="M8 3h16l5 5v5L4 22V8Z"/><path class="badgeMetal" d="'+shape+'"/><path class="badgeShadow" d="M6 25l3 3h14l3-3"/><path class="badgeGlint" d="'+hi+'"/></svg>';return t.content.firstElementChild;}
 function stamp(root,selector,key){
  const n=root.querySelector(selector);if(!n)return;
  const old=n.querySelector(':scope>.mixIcon,:scope>svg,:scope>img');if(old?.dataset.relic===key)return;
  const icon=make(key);if(old)old.replaceWith(icon);else n.prepend(icon);
 }
 function decorate(base){
  for(const [id,k] of Object.entries(known))stamp(base,'#side #'+id,k);
  for(const n of base.querySelectorAll('#mixRosterDock [data-mix],.motionDock [data-motion]')){
   const old=n.querySelector('.mixIcon');if(old&&!old.classList.contains('ashForged')&&!old.classList.contains('riftRelic'))old.replaceWith(make(n.dataset.mix||n.dataset.motion));
  }
  stamp(base,'#hmGo','battle');stamp(base,'#hud #shopBtn','shop');
  const campaign=base.querySelector('#ashCampaignTitle');if(campaign)title(campaign,'battle');
  stamp(base,'#mixCheck','check');stamp(base,'#mnBtn','menu');
 }
 document.documentElement.classList.toggle('ashLow',!!window.GFX?.low);
 const menu={
  rkBtn:['ranking','RANK'],chBtn:['chat','CHAT'],evBtn:['events','EVENTS'],dcBtn:['discord','DISCORD'],
  ciBtn:['check','CHECK-IN'],nwBtn:['news','NEWS'],mlBtn:['mail','MAIL'],vipBtn:['vip','VIP'],stBtn:['settings','SETTINGS']
 };
 function menuIcons(){
  for(const [id,[key,label]] of Object.entries(menu)){
   const n=document.querySelector('#side2 #'+id);if(!n)continue;
   stamp(n.parentNode,'#'+id,key);n.dataset.riftAction=key;
   let cap=n.querySelector(':scope>small');if(!cap){cap=document.createElement('small');n.append(cap);cap.textContent=(window.__tr||String)(label);}
   if(!n.getAttribute('aria-label'))n.setAttribute('aria-label',(window.__tr||String)(label));
  }
 }
 const online=[['olRank','ranking'],['olChat','chat'],['olArena','arena'],['olCupS','cup']];
 function title(el,key){
  if(!el)return;let cur=el.querySelector(':scope>.ashRiftTitle');
  if(cur?.dataset.relic===key)return;if(cur)cur.remove();
  const im=make(key);im.classList.add('ashRiftTitle');el.prepend(im);
 }
 function decorateTitles(){
  for(const [id,k] of online){
   stamp(document,'#onl #'+id+' .ttl',k);
   stamp(document,'#olNav [data-s="'+id+'"]',k);
  }
  stamp(document,'#olCupB .tw','cup');
  stamp(document,'#stg .sgH','settings');
  title(document.querySelector('.evTop .evTi'),'events');
  const xp=document.getElementById('xp'),k={ci:'check',news:'news',mail:'mail'}[xp?.dataset.riftPage];
  if(k)title(xp.querySelector('.rsTi'),k);
  const vip=document.querySelector('#sheet.sk-vip #shSkT');if(vip)title(vip,'vip');
 }
 function refresh(){decorate(document);menuIcons();decorateTitles();}
 function watch(id,fn,deep=false){
  const n=document.getElementById(id);if(!n)return;
  // Only watch fixed containers whose markup is recreated by the game. A stable badge is never replaced.
  new MutationObserver(fn).observe(n,{childList:true,subtree:deep});
 }
 window.ASH_POLISH={make,decorate,decorateTitles};
 refresh();addEventListener('DOMContentLoaded',refresh,{once:true});
 watch('side2',menuIcons);watch('stg',decorateTitles);watch('olCupB',decorateTitles);
 document.addEventListener('click',e=>{if(e.target.closest('#side2,#mixCheck,#shopBtn'))requestAnimationFrame(decorateTitles);},true);
})();

// Only visible frames are animated; the state survives the game's DOM morph.
(() => {
 window.ASH_FRAME_SPARKS=grade=>grade<4||grade>5?'':'<div class="ashFrameSparkTrack" aria-hidden="true"><b class="ashFrameSpark"></b>'+(grade===5?'<b class="ashFrameSpark"></b>':'')+'</div>';
 if(!window.IntersectionObserver||!window.MutationObserver)return;
 const selector='.ashGrade[data-grade]';
 const tracker=new WeakSet();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const io=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.toggleAttribute('data-frame-active',e.isIntersecting&&e.intersectionRatio>=.24&&!reduce.matches&&!window.GFX?.low);
 },{threshold:[0,.24]});
 function each(root,cb){if(root.nodeType!==1)return;if(root.matches(selector))cb(root);root.querySelectorAll(selector).forEach(cb);}
 function add(c){if(!tracker.has(c)){tracker.add(c);io.observe(c);}}
 function remove(c){if(!c.isConnected){io.unobserve(c);tracker.delete(c);}}
 function refresh(){document.querySelectorAll(selector).forEach(c=>{io.unobserve(c);io.observe(c);});}
 const root=document.documentElement;
 const scan=()=>each(root,add);
 scan();document.addEventListener('DOMContentLoaded',scan,{once:true});
 new MutationObserver(changes=>{
  for(const rec of changes){rec.removedNodes.forEach(n=>each(n,remove));rec.addedNodes.forEach(n=>each(n,add));}
 }).observe(root,{childList:true,subtree:true});
 reduce.addEventListener?.('change',refresh);
})();
