// Display-only: consume the visible boss once, never change the battle clock.
(() => {
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const sigil=window.ASH_POLISH?.make('boss');
  const seen=new WeakMap();
  function boss(g,B,W,H){
    const u=B.bossBar;
    const alert=!!B.banner?.boss;
    if(!u||u.dead||B.sim||window.__SIM||B.paused||B.phase==='win'||B.phase==='lose')return alert;
    const rage=!!(u.enr||(B.mb===u&&B.enr));
    let entry=seen.get(u);
    if(!entry||entry.rage!==rage){
      entry={start:performance.now(),rage};
      seen.set(u,entry);
      window.TE_SFX?.(rage?'ashRage':'ashBoss');
    }
    const p=(performance.now()-entry.start)/820;
    if(p>=1)return alert;
    const still=reduce.matches;
    const k=Math.min(W/370,H/600,1.4);
    g.save();
    g.translate(W/2,H*.275);
    g.scale(k,k);
    if(!still){
      g.globalAlpha=Math.min(1,p*16,(1-p)*5);
      g.translate(0,-18*Math.pow(Math.max(0,1-p*6),2));
      // Two rings of incandescent fragments burst out from behind the crest.
      for(let i=0;i<20;i++){
        const a=i*2.4,r=22+Math.sqrt(p)*(64+(i%5)*20);
        g.fillStyle=i%2?'#ff8b38':'#ffe6a5';
        g.globalAlpha=Math.max(0,1-p*1.6);
        g.fillRect(Math.cos(a)*r,Math.sin(a)*r*.55+32*p*p,3,2+i%4);
      }
      g.globalAlpha=Math.min(1,p*16,(1-p)*5);
    }
    const body=g.createLinearGradient(0,-22,0,26);
    body.addColorStop(0,rage?'#e45321':'#8c2431');
    body.addColorStop(.45,'#2d0b19');
    body.addColorStop(1,'#100d17');
    g.beginPath();g.moveTo(-175,0);
    for(const [x,y] of [[-140,-19],[-52,-23],[0,-30],[52,-23],[140,-19],[175,0],[140,19],[0,26],[-140,19]])g.lineTo(x,y);
    g.closePath();g.fillStyle=body;g.fill();g.lineWidth=2;g.strokeStyle=rage?'#ff7850':'#edb265';g.stroke();
    if(sigil?.naturalWidth)g.drawImage(sigil,-155,-38,76,76);
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#ffbe86';g.font='900 11px Game,system-ui';
    g.fillText(rage?'ENRAGED':u.wbB?'WORLD BOSS':B.mb===u?'MINI BOSS':'BOSS',24,-9);
    g.fillStyle='#fff7e2';g.font='900 17px Game,system-ui';
    g.fillText(u.name||'',24,8,198);
    g.restore();
    return true;
  }
  window.ASH_IMPACT={boss};
})();
