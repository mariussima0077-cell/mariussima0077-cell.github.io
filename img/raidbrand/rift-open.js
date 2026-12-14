(() => {
 'use strict';
 const url='img/raidbrand/rift-summon-atlas.webp',motion=matchMedia('(prefers-reduced-motion: reduce)'),pic=new Image(),N=272;
 let busy=false;
 const ready=()=>pic.complete&&pic.naturalWidth===N*6;
 function warm(){if(pic.getAttribute('src'))return;pic.src=url}
 function play(best,done){
  if(busy||!ready()||motion.matches||document.hidden)return false;
  const dialog=document.createElement('dialog');if(!dialog.showModal)return false;
  const lang=(localStorage.getItem('te_lang')||'en').toLowerCase();
  const labels={en:['Skip animation','Summoning portal'],fr:['Passer l’animation','Portail d’invocation'],ro:['Sari peste animație','Portal de invocare']};
  const [skip,name]=labels[lang]||labels.en;
  dialog.className='riftPlay';dialog.dataset.tier=best>=5?'mythic':best>=4?'legendary':'normal';
  dialog.setAttribute('aria-label',name);
  dialog.innerHTML='<div class="riftCine"><div class="riftBloom"></div><canvas width="'+N+'" height="'+N+'" aria-hidden="true"></canvas></div><button type="button" class="riftSkip"></button>';
  const ctl=dialog.querySelector('button');ctl.textContent=skip;
  const cv=dialog.querySelector('canvas'),ctx=cv.getContext('2d',{alpha:true});if(!ctx)return false;
  document.body.append(dialog);
  try{dialog.showModal()}catch{dialog.remove();return false}
  busy=true;window.TE_SFX?.('rift_charge');
  const DURATION=1430,start=performance.now(),bloom=dialog.querySelector('.riftBloom');
  let ticket=-1,last=-1,ended=false,hit=false,timeout;
  function finish(){if(ended)return;ended=true;cancelAnimationFrame(ticket);clearTimeout(timeout);document.removeEventListener('visibilitychange',hidden);motion.removeEventListener?.('change',changed);dialog.close();dialog.remove();busy=false;done()}
  function hidden(){if(document.hidden)finish()}
  function changed(){if(motion.matches)finish()}
  ctl.onclick=finish;dialog.addEventListener('cancel',e=>{e.preventDefault();finish()});
  document.addEventListener('visibilitychange',hidden);motion.addEventListener?.('change',changed);
  function paint(now){
   const t=Math.max(0,Math.min(1,(now-start)/DURATION));const f=Math.min(35,Math.floor(t*36));
   if(f!==last){last=f;ctx.clearRect(0,0,N,N);ctx.drawImage(pic,N*(f%6),N*Math.floor(f/6),N,N,0,0,N,N);
    const alpha=t<.18?t/.18:Math.min(1,(1-t)/.18);
    cv.style.opacity=String(Math.max(0,alpha));
    bloom.style.opacity=String(Math.sin(t*Math.PI)*(.31+Math.exp(-((t-.62)**2)/.016)*.38));
    bloom.style.transform='scale('+(0.27+t*.87)+')';
   }
   if(!hit&&t>=.60){hit=true;window.TE_SFX?.('rift_break')}
   if(t>=1)finish();else ticket=requestAnimationFrame(paint);
  }
  timeout=setTimeout(finish,DURATION+350);ticket=requestAnimationFrame(paint);return true;
 }
 window.RAID_RIFT={warm,play,get ready(){return ready()},get busy(){return busy}};
})();
