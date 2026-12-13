(() => {
 'use strict';
 const FRAME='img/raidbrand/mythic-rift-forged.webp';
 const label={en:['MYTHIC','Continue'],fr:['MYTHIQUE','Continuer'],ro:['MITIC','Continuă'],es:['MÍTICO','Continuar'],it:['MITICO','Continua'],de:['MYTHISCH','Weiter'],pt:['MÍTICO','Continuar']};
 let frame;
 function warm(src){
  if(!frame){frame=new Image();frame.src=FRAME;}
  if(src){const hero=new Image();hero.src=src;}
 }
 function show(el,name,src,then){
  warm();
  const [tier,cont]=label[(localStorage.getItem('te_lang')||'en').split(/[-_]/)[0]]||label.en;
  const prior=document.activeElement;
  el.innerHTML='<div class="riftShow"><img class="riftHero" alt=""><i class="riftSpark" aria-hidden="true"></i><img class="riftFrameArt" alt=""><b class="spT"></b><div class="spN"><span></span><br><button type="button"></button></div></div>';
  el.querySelector('.riftHero').src=src;el.querySelector('.riftFrameArt').src=FRAME;
  el.querySelector('.spT').textContent=tier;el.querySelector('.spN span').textContent=name;
  const button=el.querySelector('button');button.textContent=cont;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tier+' · '+name);
  el.className='open riftForged';
  let closed=false;
  function close(){if(closed)return;closed=true;el.className='';el.onclick=null;el.onkeydown=null;el.innerHTML='';
   for(const attr of ['role','aria-modal','aria-label'])el.removeAttribute(attr);
   if(prior?.isConnected&&prior!==document.body)prior.focus({preventScroll:true});
   if(then)then();
  }
  button.onclick=e=>{e.stopPropagation();close();};el.onclick=close;
  el.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){e.preventDefault();button.focus();}};
  requestAnimationFrame(()=>{if(button.isConnected)button.focus({preventScroll:true});});
 }
 window.RIFT_FORGED={warm,show};
})();
