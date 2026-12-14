(() => {
 'use strict';
 const q=(p,s)=>p.querySelector(s), qa=(p,s)=>[...p.querySelectorAll(s)], ids={heroes:'heBtn',battle:'cpBtn',summon:'smBtn',quests:'dqBtn'};
 const btn=(text,attrs={},className='')=>{const b=document.createElement('button');b.type='button';b.className=className;b.textContent=text;for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);return b;};
 const block=(name,cls,children=[])=>{const n=document.createElement(name);n.className=cls;n.append(...children.filter(Boolean));return n;};
 const label=(s,cls='')=>{const b=document.createElement('span');b.textContent=s;b.className=cls;return b;};
 const clear=n=>{if(!n)return null;n.removeAttribute('style');return n;};
 const enabled=n=>{if(!n)return null;clear(n);if(n.tagName==='BUTTON')return n;if(!n.dataset.a&&!n.dataset.claim&&!n.dataset.all&&!n.dataset.gift&&!n.dataset.dqgo)return n;const b=document.createElement('button');b.type='button';for(const a of n.attributes)b.setAttribute(a.name,a.value);b.append(...n.childNodes);return b;};
 function dock(active){
   const main=document.getElementById('side'),out=block('nav','mixDock motionDock');
   out.setAttribute('aria-label','GAME NAVIGATION');
   if(!main)return out;
   for(const [key,id] of Object.entries({home:'mixHome',...ids})){
     const orig=document.getElementById(id);if(!orig)continue;
     const n=orig.cloneNode(true);n.removeAttribute('id');n.removeAttribute('aria-current');n.dataset.motion=key;
     n.classList.toggle('mixSelected',key===active);if(key===active)n.setAttribute('aria-current','page');
     qa(n,'[id],.teLb').forEach(child=>{if(child.classList.contains('teLb')){child.remove();return;}const ref=document.getElementById(child.id);if(ref&&getComputedStyle(ref).display!=='none'&&child.tagName==='I'){child.classList.add('ashDockBadge');child.setAttribute('aria-hidden','true');}else{child.remove();return;}child.removeAttribute('id');});
     out.append(n);
   }window.ASH_POLISH?.decorate(out);return out;
 }
 function motionTab(n,on){if(!n)return n;n.classList.add('ashTab');n.setAttribute('aria-pressed',on?'true':'false');return n;}
 function setPressed(p,name,target){
   for(const b of qa(p,'['+name+']')){const on=b.getAttribute(name)===target;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);}
 }
 let reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const animKey=new WeakMap();
 function reveal(el,key){
   if(animKey.get(el)===key)return;animKey.set(el,key);
   if(reduce.matches||!el.animate)return;
   el.animate([{opacity:.42,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'cubic-bezier(.22,.62,.3,1)'});
 }
 function summon(box,html,kind){
   if(kind==='c'){box.innerHTML=html;return;}
   const source=document.createElement('div');source.innerHTML=html;
   const close=enabled(q(source,'[data-a=back]'));
   if(close){close.replaceChildren(ASH_POLISH.make('back'));close.setAttribute('aria-label','Back');}
   const method=kind==='gear'?'grates':'rates';
   const cap=block('h1','ashScreenTitle',[label(kind==='gear'?'GEAR SUMMON':'HERO SUMMON')]);
   const money=block('div','ashBalances',qa(source,'.smTop').map(clear));
   const head=block('header','ashScreenHead',[close,cap,money]);
   const t1=motionTab(btn('HEROES',{'data-a':'cat','data-c':'m'}),kind!=='gear'),
         t2=motionTab(btn('GEAR',{'data-a':'cat','data-c':'gear'}),kind==='gear');
   const row=block('div','ashTabs',[t1,t2]);row.setAttribute('aria-label','SUMMON CATEGORY');
   const heroes=qa(source,'.smP').map(clear), order=heroes.length===5?[0,2,4,3,1]:heroes.map((_,i)=>i);
   const portrait=block('div','ashShowcasePortraits',order.map((i,n)=>{const a=heroes[i];a.classList.add(n===2?'ashLead':'ashFlank');return a;}));
   const badge=kind==='gear'?null:window.ASH_POLISH?.make('summon');
   if(badge)badge.classList.add('riftSceneRelic');
   const scene=block('section','ashSummonScene',[badge,portrait]);
   if(kind==='m')window.RAID_RIFT?.warm();
   const rate=btn('RATES',{'data-a':method},'ashChip');
   const guide=kind==='gear'?btn('GUIDE',{'data-a':'gguide'},'ashChip'):null;
   const smallHead=block('div','ashRowHeading',[label(kind==='gear'?'AVAILABLE GEAR':'AVAILABLE HEROES'),guide,rate]);
   const tiers=qa(source,'.smTi').map((tile,j)=>{
     clear(tile);
     const txt=kind==='gear'?['COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHIC','ASCENDED'][j]:qa(source,'.smRar')[j]?.textContent;
     const b=btn('',kind==='gear'?{'data-a':'grates'}:{'data-a':'tier','data-g':String(j)},'ashTier');
     b.append(tile,label(txt||''));return b;
   });
   const pity=qa(source,'.smPity').map(enabled);
   const auto=qa(source,'.smAutoW').map(clear);
   for(const n of auto){
     const old=q(n,'[data-a=auto]'),on=old?.classList.contains('on');
     if(old){const a=btn(on?'STOP AUTO':'AUTO SUMMON',{'data-a':'auto'},'ashChip ashAuto'+(on?' on':''));if(q(old,'.rdd'))a.append(q(old,'.rdd'));old.replaceWith(a);}
   }
   const foot=block('div','ashSummonFoot',[
     block('div','ashPityGrid',pity),
     block('div','ashSummonActions',qa(source,'[data-a=sum],[data-a=gsum]').map(enabled)),
     block('div','ashSummonTools',[...auto,enabled(q(source,'[data-a=coll],[data-a=gbag]'))])
   ]);
   const last=box.firstElementChild,scroll=q(box,'.ashFlowContent')?.scrollTop||0;const section=block('section','ashFlow ashSummon',[head,row,
     block('div','ashFlowContent',[scene,smallHead,block('div','ashTiers',tiers),foot]),dock('summon')]);
   section.dataset.variant=kind;box.classList.add('ashResponsive');box.replaceChildren(section);q(box,'.ashFlowContent').scrollTop=scroll;
   if(last?.dataset.variant!==kind) reveal(scene,kind);
 }
 function quests(box,html){
   const source=document.createElement('div');source.innerHTML=html;
   const clos=clear(q(source,'[data-close]'));clos?.classList.add('ashClose');
   const timer=clear(q(source,'.dqT'));
   const head=block('header','ashScreenHead',[clos,block('h1','ashScreenTitle',[label('DAILY QUESTS')]),timer]);
   const icon=qa(source,'.dqI'), name=qa(source,'.dqN'), progress=qa(source,'.dqB'), reward=qa(source,'.dqR');
   const list=block('div','ashQuestList',icon.map((n,i)=>block('article','ashQuestRow',[enabled(n),block('div','ashQuestText',[clear(name[i]),clear(progress[i])]),enabled(reward[i])])));
   const goals=qa(source,'.dqG').map((a,i)=>block('div','ashGiftCell',[enabled(a),clear(qa(source,'.dqC')[i])]));
   const total=block('div','ashQuestTotal',[label('MILESTONES'),block('div','ashGiftRail',goals),enabled(q(source,'[data-all]'))||label('DAILY REWARDS') ]);
   const scroll=q(box,'.ashFlowContent')?.scrollTop||0;
   box.classList.add('ashResponsive');box.replaceChildren(block('section','ashFlow ashQuests',[head,block('div','ashFlowContent',[list,total]),dock('quests')]));
   q(box,'.ashFlowContent').scrollTop=scroll;
 }
 function battle(box){
   const node=q(box,'.ashHub');if(!node)return;
   const k=box.dataset.scope||'all';
   const tab=block('div','ashTabs ashBattleTabs',[
     btn('ALL MODES',{'data-ash-scope':'all'}),btn('PvE',{'data-ash-scope':'pve'}),btn('PvP',{'data-ash-scope':'pvp'})].map(n=>motionTab(n,n.dataset.ashScope===k)));
   tab.setAttribute('aria-label','BATTLE MODES');
   const camp=q(node,'.ashHubCamp');camp.before(tab);camp.classList.add('ashCampaignPoster');
   const top=q(node,'.ashHubHead');
   const duel=block('section','ashDuelStage',[block('i','ashDuelGlow'),block('div','ashDuelMark',[window.ASH_POLISH?.make('arena')]),block('div','ashDuelTitle',[block('small','',[label('PvP')]),block('strong','',[label('ARENA')])])]);
   duel.hidden=true;duel.firstElementChild.setAttribute('aria-hidden','true');
   const body=block('div','ashHubBody',[tab,camp,duel,q(node,'.ashHubGrid'),q(node,'.ashHubAward')]);
   top.after(body);node.append(dock('battle'));filterBattle(box,k);
 }
 function filterBattle(box,k){
   box.dataset.scope=k;setPressed(box,'data-ash-scope',k);const d=q(box,'.ashDuelStage');if(d)d.hidden=k!=='pvp';q(box,'.ashHubBody')?.classList.toggle('ashPvp',k==='pvp');
   const camp=q(box,'.ashHubCamp');if(camp)camp.hidden=k==='pvp';
   for(const b of qa(box,'.ashHubBtn')){const p=['arena','cup'].includes(b.dataset.hb);b.hidden=(k==='pvp'&&!p)||(k==='pve'&&p);}
   const el=q(box,'.ashHubGrid');if(el)reveal(el,k);
 }
 function roster(box){
   const b=q(box,'#gBody');if(!b||q(b,'.ashHeroTabs'))return;
   const t=block('div','ashTabs ashHeroTabs',[
      btn('ALL HEROES',{'data-ash-roster':'all'}),btn('SQUAD',{'data-ash-roster':'squad'})].map((n,i)=>motionTab(n,i===0)));
   t.setAttribute('aria-label','HEROES VIEW');b.prepend(t);
 }
 document.addEventListener('click',e=>{
   const hit=e.target.closest('button[data-motion],button[data-ash-scope],button[data-ash-roster]');if(!hit)return;
   if(hit.dataset.ashScope){filterBattle(hit.closest('#hubBox'),hit.dataset.ashScope);return;}
   if(hit.dataset.ashRoster){const box=hit.closest('#cpGear');box.classList.toggle('ashSquad',hit.dataset.ashRoster==='squad');setPressed(box,'data-ash-roster',hit.dataset.ashRoster);reveal(q(box,'#gHeroes'),hit.dataset.ashRoster);return;}
   if(hit.hasAttribute('aria-current'))return;
   if(document.getElementById('sm')?.classList.contains('open'))window.ASH_MOTION_CLOSE?.summon();
   if(document.getElementById('dq')?.classList.contains('open'))window.ASH_MOTION_CLOSE?.quests();
   window.CAMPAIGN?.close();
   const id=ids[hit.dataset.motion];if(id)document.getElementById(id)?.click();
 },false);
 const warm=()=>{const T=window.__TE;const p=T?.HEROES?.filter(x=>x.cat==='m'&&x.gr===5).slice(0,5).map(x=>T.portrait(x))||[];
  const urls=['ash-expedition.webp','ash-summon-portal.webp','ash-heroes.webp','ash-pvp-arena.webp'].map(file=>'img/raidbrand/'+file).concat(p);
  for(const u of urls){const im=new Image();im.decoding='async';im.src=u;if(im.decode)im.decode().catch(()=>{});}
 };
 const motion=matchMedia('(prefers-reduced-motion: reduce)');window.ASH_STATIC=motion.matches;motion.addEventListener?.('change',()=>{window.ASH_STATIC=motion.matches;});
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,800));if(document.readyState==='complete')idle(warm,{timeout:1600});else window.addEventListener('load',()=>idle(warm,{timeout:1600}),{once:true});
 window.ASH_MOTION={summon,quests,battle,roster,dock};
})();
