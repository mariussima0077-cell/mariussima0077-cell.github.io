// Display-only: consume the visible boss once, never change the battle clock.
(() => {
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const sigil=window.ASH_POLISH?.make('boss');
  const seen=new WeakMap();
  // Each family has a metal, an enamel colour and a different crest geometry.
  const houses=[
    ['#ffd386','#982e25',8,'titan crusher scrap dozer crushk'],
    ['#8ffff1','#116455',5,'kraken tanker sludge'],
    ['#9bddff','#224995',6,'plow frost tows'],
    ['#e1acff','#6330a4',4,'wyrm neonc'],
    ['#ff914b','#ac3010',7,'hydra infp magma golem'],
    ['#ffc0cc','#a8134a',9,'omega mixer']
  ];
  const rageHouse=['#ff7044','#c31812',12];
  function crest(g,light,enamel,points,p,still){
    g.save();
    g.translate(-113,0);
    const turn=still?0:.65*(1-p)**3;
    g.rotate(turn);
    g.strokeStyle=light;
    g.lineWidth=1.2;
    g.fillStyle=enamel;
    g.beginPath();
    for(let i=0;i<points*2;i++){
      const a=i*Math.PI/points-Math.PI/2,r=i%2?26:40;
      g.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    g.closePath();g.fill();g.stroke();
    g.fillStyle='#160f20';
    g.beginPath();g.arc(0,0,29,0,Math.PI*2);g.fill();g.stroke();
    g.rotate(-turn);
    if(sigil?.naturalWidth)g.drawImage(sigil,-26,-26,52,52);
    else{
      g.fillStyle=light;g.beginPath();g.moveTo(0,-20);g.lineTo(13,0);g.lineTo(0,20);g.lineTo(-13,0);g.fill();
    }
    g.restore();
  }
  function boss(g,B,W,H){
    const u=B.bossBar;
    const alert=!!B.banner?.boss;
    if(!u||W<=0||H<=0||u.dead||B.sim||window.__SIM||B.paused||B.phase==='win'||B.phase==='lose')return alert;
    const rage=!!(u.enr||(B.mb===u&&B.enr));
    let entry=seen.get(u);
    if(!entry||entry.rage!==rage){
      const key=String(u.t).split('_')[0];
      const house=rage?rageHouse:houses.find(h=>h[3].split(' ').includes(key))||houses[0];
      entry={start:performance.now(),rage,house};
      seen.set(u,entry);
      window.TE_SFX?.(rage?'ashRage':'ashBoss');
    }
    const p=(performance.now()-entry.start)/820;
    if(p>=1)return alert;
    const still=reduce.matches||document.documentElement.classList.contains('ashLow');
    const [light,enamel,points]=entry.house;
    const k=Math.min(W/370,H/600,1.4);
    const alpha=still?1:Math.min(1,p*16,(1-p)*5);
    const enter=still?0:Math.pow(Math.max(0,1-p*5),3);
    g.save();
    g.translate(W/2,H*.275);
    g.scale(k,k);
    g.translate(0,-14*enter);
    // Fading letterbox behind the engraved panel, restricted to the banner area.
    g.globalAlpha=alpha;
    const strip=g.createLinearGradient(0,-53,0,53);
    strip.addColorStop(0,'#09041000');strip.addColorStop(.5,'#090410d9');strip.addColorStop(1,'#09041000');
    g.fillStyle=strip;g.fillRect(-W/(2*k),-53,W/k,106);
    if(!still){
      g.globalAlpha=alpha*Math.max(0,1-p*1.35);
      for(let i=0;i<points*3;i++){
        const a=i*2.4,r=22+Math.sqrt(p)*(40+(i%5)*16);
        g.fillStyle=i%2?light:'#fff2d6';
        g.fillRect(-113+Math.cos(a)*r,Math.sin(a)*r*.8+16*p*p,2,2+i%4);
      }
      g.globalAlpha=alpha;
    }
    const body=g.createLinearGradient(0,-25,0,25);
    body.addColorStop(0,enamel);
    body.addColorStop(.46,'#201424');
    body.addColorStop(1,'#100d17');
    g.beginPath();g.moveTo(-175,0);
    for(const [x,y] of [[-140,-24],[121,-24],[132,-19],[149,-19],[175,0],[149,19],[132,19],[121,24],[-140,24]])g.lineTo(x,y);
    g.closePath();g.fillStyle=body;g.fill();g.lineWidth=1.4;g.strokeStyle=light;g.stroke();
    g.save();
    g.clip();
    if(!still&&p<.62){
      g.translate(-180+660*p,0);
      const glint=g.createLinearGradient(-30,-12,30,12);
      glint.addColorStop(0,light+'00');glint.addColorStop(.5,light+'55');glint.addColorStop(1,light+'00');
      g.fillStyle=glint;g.fillRect(-48,-24,96,48);
    }
    g.restore();
    crest(g,light,enamel,points,p,still);
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=light;g.font='900 11px Game,system-ui';
    const title=rage?'ENRAGED':B.tw?.rd?'SERVER RAID':B.tw?.fg?'THE FORGE':u.wbB?'WORLD BOSS':B.mb===u?'WARNING':'BOSS';
    g.fillText(title,26,-9);
    const gap=g.measureText(title).width/2+8;
    for(const side of [-1,1]){
      g.fillRect(26+side*gap,-10,side*(76-gap)*(1-enter),1);
      g.beginPath();g.moveTo(26+side*81,-13);g.lineTo(26+side*84,-10);g.lineTo(26+side*81,-7);g.lineTo(26+side*78,-10);g.fill();
    }
    g.fillStyle='#fff7e2';g.font='900 17px Game,system-ui';
    g.fillText(u.name||'',26,8,198);
    g.restore();
    return true;
  }
  window.ASH_IMPACT={boss};
})();
