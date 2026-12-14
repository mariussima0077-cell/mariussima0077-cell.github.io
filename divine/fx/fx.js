// All distances in hundredths of standing height. t is seconds since action start.
(() => {
  const tau=Math.PI*2, gold='#ffbe49',white='#fffae7',lilac='#aa64ff';
  const {sin,cos,min,max,pow}=Math;
  const blade=[[14,-31,51,-14],[14,-31,51,-10],[16,-33,58,-53],[16,-33,57,-59],[22,-40,59,-77],[22,-42,56,-84],[20,-62,21,-108],[20,-62,21,-108],[2,-71,1,-115],[-8,-81,-54,-105],[-7,-81,-44,-104],[-9,-82,-47,-109],[0,-72,0,-115],[22,-57,52,-104],[30,-49,71,-50],[25,-30,59,-2]];
  const dust=Array.from({length:48},(_,i)=>[.5+.5*sin(i*48.22),.5+.5*sin(i*5.29),.5+.5*cos(i*101.78)]);
  const glows={};
  function init() {
    for(const c of [gold,white,lilac]) {
      const tile=document.createElement('canvas');
      tile.width=tile.height=128;
      const b=tile.getContext('2d'),g=b.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,c);g.addColorStop(.24,c+'88');g.addColorStop(.58,c+'26');g.addColorStop(1,c+'00');
      b.fillStyle=g;b.fillRect(0,0,128,128);glows[c]=tile;
    }
  }
  window.divineFX=function(ctx,state,t,x,y,tx,ty,h,frame) {
    if(t<0||!(h>0)||!['basic','cleave','shield','hit','godfall','victory','summon'].includes(state))return;
    if(!glows[gold])init();
    const X=(tx-x)*100/h, Y=(ty-y)*100/h, b=ctx, alpha=b.globalAlpha;
    b.save();b.translate(x,y);b.scale(h/100,h/100);b.globalCompositeOperation='lighter';
    function opacity(a){b.globalAlpha=alpha*max(0,min(1,a))}
    function glow(x,y,w,h,c,a){
      if(a<=0||w<=0||h<=0)return;
      opacity(a);b.drawImage(glows[c],x-w,y-h,w*2,h*2)
    }
    function line(x,y,x1,y1,w,c,a){
      opacity(a);b.beginPath();b.moveTo(x,y);b.lineTo(x1,y1);b.strokeStyle=c;b.lineWidth=w;b.stroke()
    }
    function star(x,y,r,c,a){
      if(a<=0)return;
      glow(x,y,r*1.6,r*1.6,c,a*.63);
      opacity(a);b.fillStyle=white;b.beginPath();
      for(let i=0;i<8;i++){
        const s=i%2?r*.13:r;
        b.lineTo(x+cos(tau*i/8)*s*.72,y+sin(tau*i/8)*s);
      }
      b.fill()
    }
    function ring(x,y,r,ratio,c,a,w=.8){
      if(r<=0||a<=0)return;
      opacity(a);b.strokeStyle=c;b.lineWidth=w;b.beginPath();b.ellipse(x,y,r,r*ratio,0,0,tau);b.stroke()
    }
    function seal(x,y,r,a){
      glow(x,y,r*1.4,r*.25,lilac,a*.65);
      ring(x,y,r,.195,gold,a);ring(x,y,r*.84,.195,lilac,a,.67);
      for(let i=0;i<16;i++){
        const z=i*tau/16+t*1.31,xx=cos(z)*r,yy=sin(z)*r*.195;
        line(x+xx*.84,y+yy*.84,x+xx,y+yy,i%4?.68:1.75,white,a);
        if(i%4===0)star(x+xx,y+yy,4,gold,a)
      }
    }
    function blast(x,y,u,r,up=false) {
      if(u<0||u>=1)return;
      const a=1-u,d=1-a**3;
      glow(x,y,r*.72,r*.6,lilac,a**4);
      glow(x,y,r,r*.18,gold,a**5);
      ring(x,y,d*r,up?.19:1,gold,a*a,1.8*a);
      star(x,y,24*a**4,gold,a**2);
      for(let i=0;i<(up?36:20);i++) {
        const [q,f,j]=dust[i],z=up?-2.94+2.72*q:tau*q;
        const vx=r*cos(z)*(.32+f*.79),vy=r*sin(z)*(.35+j*.85);
        const xx=x+d*vx, yy=y+d*vy+u*u*r*.36;
        const c=i%3?gold:lilac;
        line(xx,yy,xx-vx*a*a*.2,yy-vy*a*a*.2,.36+j*.84,c,a);
        if(i%4===0)star(xx,yy,3.8*a,c,a)
      }
    }
    function rise(x,y,u,r){
      if(u<0||u>=1)return;
      for(let i=0;i<24;i++){
        const [q,f,j]=dust[i],z=(q+u*1.75)%1;
        const xx=x+(f*2-1)*r+sin(t*3+i)*3, yy=y-z*112;
        star(xx,yy,.8+j*2.7,i%2?gold:lilac,sin(z*Math.PI)*sin(u*Math.PI));
      }
    }
    if(state==='godfall') {
      if(t<.95){
        const p=t/.95;
        seal(0,0,24+10*p,sin(p*2.85));
        rise(0,0,p,38);
        // Accretion around the front gauntlet and the rising sword.
        const k=blade[frame]||blade[Math.min(15,Math.floor(t*16))];
        const [ax,ay,endX,endY]=k,sx=ax+.64*(endX-ax),sy=ay+.64*(endY-ay);
        line(ax,ay,endX,endY,5,lilac,p*.38);
        line(ax,ay,endX,endY,2,gold,p*.72);
        line(ax,ay,endX,endY,.77,white,p);
        star(endX,endY,6*p,white,p);
        for(let i=0;i<18;i++){
          const [q,f,j]=dust[i],r=45*((2+f-p*2)%1);
          star(sx+cos(q*tau+p)*r,sy+sin(q*tau+p)*r,1+2*j,i%2?gold:lilac,p*(1-r/45));
        }
        glow(sx,sy,33,38,lilac,p*.64);
        glow(sx,sy,24,27,gold,p*.8);
        star(sx,sy,12*p,gold,p);
      }
      blast(35,0,(t-.95)/.44,40,true);
      if(t>=.95&&t<1.32){
        const p=(t-.95)/.37;
        for(let i=0;i<14;i++){
          const f=p-i*.026;
          if(f<0)break;
          const sx=35+(X-35)*f, sy=Y*f, k=1-i/14;
          glow(sx,sy,23,10*k,lilac,.45*k);
          glow(sx,sy,12,4*k,gold,.78*k);
          line(sx,sy,sx-4*k,sy-k*(6+9*dust[i][0]),.9,i%2?white:gold,k);
        }
        star(35+(X-35)*p,Y*p,10,gold,1);
      }
      if(t>1.12&&t<1.7)seal(X,Y,35+18*(t-1.12),sin((t-1.12)*Math.PI/.58));
      const u=(t-1.32)/.68;
      if(u>=0&&u<1) {
        const a=1-u;
        blast(X,Y,u,69,true);
        glow(X,Y-38,42,99,lilac,a*.92);
        for(let i=-2;i<=2;i++){
          const shift=i*13, length=(i===0?122:105-16*Math.abs(i))*min(1,.17+u*8);
          const sx=X+shift,sy=Y-length;
          const c=i%2?lilac:gold;
          glow(sx,Y-length*.34,9*a,length*.81,c,.83*a);
          opacity(a*a*.9);
          b.fillStyle=c;b.beginPath();b.moveTo(sx-3*a,Y);b.lineTo(sx,sy);b.lineTo(sx+3*a,Y);b.fill();
          line(sx,Y,sx,sy,1.18*a,white,a);
          star(sx,sy,6*a,c,a);
        }
        rise(X,Y,u,39)
      }
    } else if(state==='shield'){
      const a=sin(Math.PI*t),cx=28;
      if(a>0){
        seal(0,0,35,a);
        glow(cx,-43,18,57,lilac,a*.67);
        for(let i=0;i<6;i++) {
          const z=tau*i/6+tau/4,z1=z+tau/6;
          const ax=cx+cos(z)*16,ay=-45+sin(z)*42;
          line(ax,ay,cx+cos(z1)*16,-45+sin(z1)*42,1.45,gold,a);
          line(ax,ay,cx,-45,.6,lilac,a);
          star(ax,ay,3.6,gold,a)
        }
        star(cx,-45,10,lilac,a);
        blast(cx+10,-45,(t-.4)/.46,33)
      }
    } else if(state==='victory'||state==='summon'){
      const summon=state==='summon',at=summon?1.26:.32,d=t/(summon?2.5:1.6);
      if(d<1){
        rise(0,0,d,49);
        seal(0,0,40+6*sin(3*d),sin(Math.PI*d));
        blast(0,0,(t-at)/.93,80,true);
        if(summon){
          const a=Math.exp(-Math.abs(t-at)*4);
          glow(0,-60,57,125,lilac,.6*a);
          for(let i=-3;i<=3;i++)glow(i*13,-55,4,125,i%2?gold:lilac,a*.66)
        }
      }
    } else if(state==='hit')blast(8,-48,t/.38,28);
    else {
      const big=state==='cleave',u=(t-(big?.52:.34));
      if(u>-.18&&u<.21){
        const p=(u+.18)/.39;
        for(let i=0;i<20;i++){
          const q=p-i*.021;
          if(q<0)break;
          const a=sin(p*Math.PI)*(1-i/20),sx=9+q*(X-6)*1.47,sy=-85+q*79-16*sin(q*3.14);
          glow(sx,sy,big?12:6,big?12:5,big?lilac:gold,a*.26);
          line(sx,sy,sx+(X-6)*.034,sy+1.68-1.08*cos(q*3.14),(big?3.7:1.8)*a,i%2?gold:white,a);
        }
      }
      blast(X,Y-42,u/(big?.46:.34),big?53:33)
    }
    b.restore()
  };
  window.divineFX.phase=t=>t<.76?t/.76*11/24:t<.95?(11+(t-.76)/.19*5)/24:t<1.46?(16+(t-.95)/.51*2)/24:(18+(t-1.46)/.54*6)/24;
  window.divineFX.preload=init;
})();
