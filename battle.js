// =====================================================================
//  TORQUE EMPIRE · CAMPAIGN (battle.js) · v14
//  Up to 5 mechanics fight monsters built from car parts.
//  v14: 50 chapters (10 acts × 5 worlds) · v16-139: 75 chapters = 1500 stages (acts 11-15), gear art for every grade, Gear Summon with blue Gear Tickets.
//  Everything here is drawn from code (except the frames, tickets and portraits frames from img/).
// =====================================================================
(function(){
'use strict';
const TE=()=>window.__TE;
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// v16-42: update a page WITHOUT recreating its pictures (re-creating every <img> made them blink for a frame on cheap phones)
function morph(el,html){const t=document.createElement('template');t.innerHTML=html;mKids(el,t.content);}
function mKids(a,b){const an=a.childNodes,bn=[...b.childNodes];
  for(let i=0;i<bn.length;i++){const o=an[i],n=bn[i];if(!o){a.appendChild(n);continue;}
    if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){a.replaceChild(n,o);continue;}
    if(o.nodeType!==1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;continue;}
    for(const at of [...o.attributes])if(!n.hasAttribute(at.name))o.removeAttribute(at.name);
    for(const at of n.attributes)if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value);
    mKids(o,n);}
  while(an.length>bn.length)a.removeChild(a.lastChild);}
const $m=id=>({set innerHTML(v){morph($(id),v);}}); // $m('x').innerHTML=… = same as $('x') but without blinking
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;

// ---------------------------------------------------------------- styles
const css=document.createElement('style');
css.textContent=`
#cp{position:fixed;inset:0;z-index:20;display:none;background:#0a0e14;color:#fff;font-family:Game,system-ui,-apple-system,Roboto,sans-serif;overflow:hidden;touch-action:none}
#cp.open{display:block}
#cpMap{position:absolute;inset:0;overflow-y:auto;touch-action:pan-y;background:linear-gradient(#2a1608 0%,#4a2410 30%,#1d1410 70%,#0c0a09 100%)}
#cpTop{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:10px 10px 8px;background:linear-gradient(#0d0907f0,#0d090700)}
.cpB{border:0;border-radius:12px;background:#24170f;color:#ffd54a;font-weight:900;font-size:18px;height:40px;min-width:44px;border:1px solid #ffb30066}
#cpTitle{flex:1;text-align:center;line-height:1.05}
#cpTitle b{display:block;font-size:19px;letter-spacing:1px;color:#ffcc80;text-shadow:0 2px 0 #000,0 0 10px #ff6d00}
#cpTitle small{font-size:11px;color:#c8a27c;font-weight:800;letter-spacing:1.5px}
#cpTk{background:#24170f;border:1px solid #ffb30066;border-radius:12px;padding:8px 10px;font-weight:900;color:#ffd54a;font-size:14px}
#cpPath{position:relative;height:1180px;margin:0 auto;max-width:520px}
#cpPath canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.node{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:3px solid #ffb300;background:radial-gradient(circle at 50% 35%,#6d3b12,#2a1406);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:24px;color:#ffe0b2;box-shadow:0 6px 0 #000a,0 0 18px #ff6d0066;text-shadow:0 2px 0 #000}
.node.lock{filter:grayscale(1) brightness(.45);box-shadow:0 6px 0 #000a}
.node.cur{animation:cpPulse 1.1s infinite}
.node.boss{width:92px;height:92px;margin:-46px 0 0 -46px;border-color:#ff3d00;background:radial-gradient(circle at 50% 35%,#b71c1c,#3a0606);font-size:38px}
.node .st{position:absolute;bottom:-17px;left:50%;transform:translateX(-50%);font-size:13px;white-space:nowrap;letter-spacing:-1px}
.node .nm{position:absolute;top:-20px;left:50%;transform:translateX(-50%);font-size:10px;white-space:nowrap;background:#000a;padding:1px 6px;border-radius:6px;color:#ffcc80;letter-spacing:.5px}
@keyframes cpPulse{0%,100%{transform:scale(1);box-shadow:0 6px 0 #000a,0 0 10px #ff6d00}50%{transform:scale(1.08);box-shadow:0 6px 0 #000a,0 0 30px #ffab00}}
#cpCard,#cpTeam,#cpRes{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;background:rgba(4,6,9,.78)}
#cpCard.open,#cpTeam.open,#cpRes.open{display:flex}
.bsBtn{position:absolute;top:calc(env(safe-area-inset-top,0px) + 64px);right:10px;z-index:8;box-shadow:0 3px 10px rgba(0,0,0,.6);padding:7px 16px;border:2px solid #ffd54a;border-radius:10px;background:linear-gradient(#3a2a08,#1c1404);color:#ffd54a;font:900 13px system-ui;letter-spacing:1px}
#bsOv{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72)}#bsOv.open{display:flex}
#bsOv .bsBox{width:min(94vw,440px);max-height:86vh;overflow:auto;background:linear-gradient(#1d2330,#0d1018);border:2px solid #ffd54a;border-radius:14px;padding:10px;color:#fff;font-family:system-ui}
#bsOv .bsS{margin:8px 2px 2px;font-weight:900;font-size:12px;letter-spacing:1.5px;color:#9fe8ff}#bsOv .bsH{text-align:center;font-weight:900;font-size:18px;letter-spacing:2px;color:#ffd54a;margin-bottom:6px}
#bsOv .bsR{display:flex;gap:8px;align-items:flex-start;padding:6px;margin:5px 0;background:rgba(255,255,255,.05);border-radius:10px}#bsOv .bsR.ko{opacity:.7}
#bsOv .bsR>img{width:46px;height:46px;border-radius:8px;border:2px solid;object-fit:cover;flex:none}
#bsOv .bsI{flex:1;min-width:0}#bsOv .bsI>b{font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bsOv .bsI em{color:#ffd54a;font-style:normal;font-size:11px;border:1px solid #ffd54a;border-radius:5px;padding:0 4px}#bsOv .bsI i{color:#ff5252;font-style:normal;font-size:11px}
#bsOv .bsI small{display:block;color:#aab;font-size:10.5px;margin-bottom:2px}
#bsOv .bsB{display:flex;align-items:center;gap:5px;font-size:10px;margin:2px 0}#bsOv .bsB span{width:52px;color:#ccd;font-weight:800}#bsOv .bsB>div{flex:1;height:7px;background:rgba(255,255,255,.1);border-radius:4px;overflow:hidden}#bsOv .bsB>div>i{display:block;height:100%;border-radius:4px}#bsOv .bsB b{width:58px;text-align:right}
#bsOv .bsX{display:block;margin:8px auto 2px;padding:6px 18px;border:2px solid #889;border-radius:10px;background:#222833;color:#fff;font:900 12px system-ui}
.cpBox{width:min(92vw,420px);max-height:90vh;overflow-y:auto;touch-action:pan-y;background:linear-gradient(#2b1a10,#140c08);border:2px solid #ffb300;border-radius:18px;padding:16px;box-shadow:0 0 40px #ff6d0055;box-sizing:border-box}
.cpBox h2{margin:0 0 4px;font-size:22px;color:#ffcc80;text-align:center;text-shadow:0 2px 0 #000}
.cpBox .sub{text-align:center;color:#c8a27c;font-size:12px;font-weight:800;letter-spacing:1px}
.cpSec{margin:12px 0 6px;font-size:12px;font-weight:900;color:#ffb300;letter-spacing:1.5px}
.mons{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.mon{width:76px;background:#0008;border:1px solid #ffffff22;border-radius:10px;padding:4px;text-align:center;font-size:10px;font-weight:800;color:#ffccbc}
.mon canvas{width:68px;height:58px;display:block;margin:0 auto}
.rw{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.rw span{background:#0008;border:1px solid #ffd54a55;border-radius:10px;padding:6px 10px;font-weight:900;color:#ffd54a;font-size:14px}
.cpGo{display:block;width:100%;margin-top:14px;height:52px;border:0;border-radius:14px;font-size:20px;font-weight:900;color:#2a1000;background:linear-gradient(#ffe082,#ffa000 60%,#e65100);box-shadow:0 5px 0 #7a2e00;letter-spacing:1px}
.cpGo.alt{background:linear-gradient(#5d4a3a,#3a2c22);color:#ffd9b0;box-shadow:0 5px 0 #1a120c}
.cpRow{display:flex;gap:8px}.cpRow .cpGo{flex:1}.cpRow.n3{flex-wrap:wrap;row-gap:0}.cpRow.n3 .cpGo{flex:1 1 40%;min-width:0}.cpRow.n3 .cpGo.nf{flex:1 1 100%}
.anx{display:flex;align-items:center;gap:8px;margin:12px 0 -4px;padding:8px 12px;border-radius:12px;border:1.5px solid #ffb30055;background:#1e140d;font-weight:900;font-size:13px;color:#ffd9b0;letter-spacing:.5px}
.anx i{flex:1;text-align:right;font-style:normal;font-size:12px;color:#ffe082}.anx b{min-width:42px;text-align:center;padding:4px 0;border-radius:9px;background:#3a2c22;color:#a1887f;font-size:12px}
.anx.on{border-color:#66bb6a;box-shadow:0 0 12px #66bb6a44}.anx.on b{background:linear-gradient(#81c784,#388e3c);color:#fff}
.slots{display:flex;gap:5px;justify-content:center}
.slot{width:62px;flex:0 1 62px;min-width:0;height:84px;border-radius:12px;border:2px dashed #ffb30088;background:#0007;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#ffb30099;font-size:26px;font-weight:900}
.slot img,.pick img{width:100%;height:62px;object-fit:cover;display:block}
.slot .n,.pick .n{position:absolute;bottom:0;left:0;right:0;font-size:8.5px;font-weight:900;text-align:center;background:#000c;padding:2px 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
.slot .r,.pick .r{position:absolute;top:2px;left:3px;font-size:9px;font-weight:900;text-shadow:0 1px 0 #000}
.slot.f{border-style:solid}
.tFl{display:flex;gap:5px;margin-top:6px}.tFb{flex:1;height:34px;border-radius:8px;border:2px solid #6d5a2a;background:#1d2430;color:#ffd54a;font:900 12px Game,system-ui;padding:2px;display:flex;align-items:center;justify-content:center}.tFb img{height:26px;width:26px;object-fit:contain}.tFb.on{border-color:#ffd54a;background:#3a2f12;box-shadow:0 0 8px #ffb30088}.pool{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:6px}
.pick{position:relative;border-radius:10px;border:2px solid #444;overflow:hidden;background:#000;height:84px}
.pick.on{outline:3px solid #fff;filter:brightness(.55)}
.pick .rl{position:absolute;top:2px;right:3px;font-size:12px}
#cpPow{text-align:center;font-weight:900;color:#ffd54a;margin-top:8px;font-size:15px}
#bt{position:absolute;inset:0;z-index:4;display:none}
#bt.open{display:block}
#btcv{position:absolute;inset:0;width:100%;height:100%;display:block}
#cpRes .stars{font-size:46px;text-align:center;letter-spacing:4px;margin:6px 0}
#cpRes .big{font-size:30px;text-align:center;font-weight:900;letter-spacing:2px}
#cpTop{flex-direction:column;align-items:stretch;gap:6px;background:linear-gradient(#0d0907 70%,#0d0907d0)}
#cpTop .tr1{display:flex;align-items:center;gap:8px}
.cpB.gb{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 6px;line-height:1}.cpB.gb small{font-size:8px;letter-spacing:.5px;margin-top:1px}
.cpB.sm{font-size:11px;height:30px;padding:0 8px;display:inline-flex;align-items:center;gap:3px}
#cpChap{display:flex;align-items:center;gap:8px;background:#000a;border:1px solid #ffb30044;border-radius:12px;padding:4px}
#cpChN{flex:1;text-align:center;line-height:1.1}#cpChN b{display:block;font-size:15px;letter-spacing:.5px;text-shadow:0 1px 0 #000}#cpChN small{font-size:10px;color:#c8a27c;font-weight:800}
.chA{width:40px;height:34px;border-radius:10px;border:1px solid #ffb30088;background:linear-gradient(#3a2614,#1d120a);color:#ffd54a;font-size:22px;font-weight:900;padding:0}.chA.off{opacity:.45}
#cpPath{height:3340px} .dvBox{background:linear-gradient(135deg,#3a2f0e,#120d03)!important;border-color:#ffe08aaa!important;margin-top:10px}.dvI{font-size:34px;line-height:1;flex:none;width:52px;text-align:center;filter:drop-shadow(0 0 6px #ff3b3b)}.dvN{margin-top:4px;font:900 13px Game,system-ui;color:#ffd54a} .talB{margin:6px 2px;padding:7px 8px;border-radius:10px;background:linear-gradient(135deg,#3a0808,#150303);border:2px solid #ff5252aa;text-align:left}.talH{display:flex;align-items:center;gap:6px;color:#ffd0c8;font-size:13px}.talH img{width:30px;height:30px;object-fit:contain}.talH span{margin-left:auto;color:#ffd54a;font-weight:900}.talD{font-size:12px;color:#fff;margin:4px 0}.talP{display:flex;gap:4px}.talP i{flex:1;font-style:normal;font-size:10px;text-align:center;padding:3px 2px;border-radius:6px;background:rgba(0,0,0,.45);color:#aaa}.talP i.on{background:#7a1010;color:#ffe0dc}.talP i.nx{box-shadow:0 0 0 1.5px #ffd54a inset;color:#ffe082} img.mcI,img.mcRb,img.mcBi,.talH img{background:transparent!important;box-shadow:none!important} img.mcI{display:inline-block!important;position:static!important;width:1.2em!important;height:1.2em!important;min-width:0!important;max-width:none!important;padding:0!important;margin:0 .08em!important;border:0!important;border-radius:0!important;vertical-align:-.24em;object-fit:contain;filter:drop-shadow(0 0 .15em #ff3b30aa)} .mcT{display:block;width:92%;max-width:330px;margin:-4px auto 2px} .mcRb{width:1.4em;height:1.4em;vertical-align:-.35em} .gmsL>div img{width:18px;height:18px;flex:none} .mcB{display:inline-block;width:auto;padding:2px 8px;margin:0 0 0 4px;font-size:11px;min-height:0} .mcBox{display:flex;gap:8px;align-items:center;margin:8px 0;padding:6px 10px 6px 6px;border-style:solid;border-width:26px 28px;border-image:url(img/ui9/mc_card.webp) 112 115 fill / 26px 28px stretch;filter:drop-shadow(0 0 8px #ff525266)}.mcBox>div{margin:-16px -14px}.mcBi{width:78px;height:78px;flex:none;object-fit:contain;filter:drop-shadow(0 0 8px #ff3b30)} .mcPk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}.mcP{text-align:center;padding:4px;border-radius:9px;background:rgba(0,0,0,.4);border:2px solid #ff525288;cursor:pointer}.mcP img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:7px}.mcP b{display:block;font-size:10px;line-height:1.1;color:#ffd0c8}.mcP small{font-size:9px;color:#ffb3a6}.mcP.sel{border-color:#ffd54a;box-shadow:0 0 10px #ffd54a}.mcP.dis{opacity:.35;pointer-events:none} .gmsL{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 0 8px}.gmsL>div{display:flex;align-items:center;gap:5px;padding:4px 6px;border-radius:7px;background:rgba(0,0,0,.35);font-size:11px;color:#9aa;opacity:.75}.gmsL>div b{color:#ccc;min-width:28px}.gmsL>div span{flex:1;line-height:1.1}.gmsL>div i{font-style:normal;font-size:10px}.gmsL>div.on{opacity:1;color:#e8ffe8;background:rgba(46,125,50,.45)}.gmsL>div.on b{color:#7CFC9A}.gmsL>div.nx{opacity:1;color:#fff3c4;box-shadow:0 0 0 1.5px #ffd54a inset}.gmsL>div.nx b{color:#ffd54a}
.node img{width:62%;height:62%;object-fit:contain;pointer-events:none}
.node.mini{width:78px;height:78px;margin:-39px 0 0 -39px;background:radial-gradient(circle at 50% 35%,#8a3a12,#2a0a04);border-width:4px}
.mon.bossm{width:100px;border-color:#ff525288}
.chUn{margin:10px 0 0;padding:8px;border-radius:12px;background:linear-gradient(90deg,#4a2a00,#7a4a00,#4a2a00);text-align:center;font-weight:900;color:#ffe082;letter-spacing:1px}.chUn small{color:#fff;letter-spacing:0;font-weight:700}
.rw img{vertical-align:-.28em}
.pick .rl,.slot .rl{position:absolute;top:2px;right:2px;width:17px;height:17px}
.roles{margin-top:10px;display:grid;grid-template-columns:1fr;gap:3px;font-size:11.5px;color:#c8a27c;font-weight:800}.roles b{color:#ffcc80;letter-spacing:.5px}
#cpPop.out{position:fixed;z-index:40;color:#fff;font-family:Game,system-ui,-apple-system,Roboto,sans-serif}#cpPop{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:rgba(2,3,5,.8)}#cpPop.open{display:flex}
#cpPop .cpBox{max-height:92vh}
.pT{font-size:20px;font-weight:900;color:#ffcc80;text-align:center;text-shadow:0 2px 0 #000}
.pD{font-size:12px;color:#d7b994;text-align:center;margin:4px 0 8px;line-height:1.4}
.pR{background:#0007;border:1px solid #ffffff1a;border-radius:12px;margin:5px 0;padding:4px 6px;font-weight:800;font-size:13px;color:#ffe0b2}
.pR>span{display:block;text-align:center;padding:6px}
.hl{display:flex;align-items:center;gap:8px}.hl span{flex:1;line-height:1.25;font-size:13px}.hl small{color:#c8a27c;font-size:11px}.hl em{font-style:normal;text-align:right;font-size:13px;line-height:1.1}
.mp{width:40px;height:40px;border-radius:10px;border:2px solid;object-fit:cover;background:#000}
.up{color:#69f0ae!important}.dn{color:#ff6e6e!important}
.cmp{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0}
.mc{width:110px;text-align:center}.mc b{display:block;font-size:12px;margin-top:3px}.mc small{font-size:10px;color:#c8a27c;font-weight:900;letter-spacing:1px}
.mcI{position:relative;width:84px;height:94px;margin:0 auto;border:3px solid;border-radius:14px;overflow:hidden;background:#000}.mcI img{width:100%;height:100%;object-fit:cover}.mcI .rb{position:absolute;right:3px;top:3px;width:24px;height:24px}
.mcI.empty{border:3px dashed #ffb30066;display:flex;align-items:center;justify-content:center;color:#ffb30088;font-size:30px}
.cmA{font-size:26px;color:#ffd54a;font-weight:900}
.ct{background:#0008;border:1px solid #ffffff1a;border-radius:12px;padding:4px 8px;margin:8px 0;font-size:12px}
.ct>div{display:grid;grid-template-columns:1.45fr .95fr .95fr 1.35fr;gap:4px;align-items:center;padding:5px 0;border-bottom:1px solid #ffffff10}.ct>div>b:nth-child(4){font-size:10.5px;white-space:nowrap}
.ct.tx>div{grid-template-columns:.8fr 1.6fr 1.6fr}
.ct>div:last-child{border-bottom:0}.ct span{color:#e0c6ad;font-weight:800}.ct b{text-align:center;color:#fff}.ct .ch b,.ct .ch span{color:#ffb300;font-size:10px;letter-spacing:1px}
.ct .pw{background:#ffb30014;border-radius:8px}
.pc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;margin:6px 0}
.pc>div{border-radius:12px;padding:6px 8px;font-size:11.5px;line-height:1.35}.pc h4{margin:0 0 4px;font-size:11px;letter-spacing:1px}
.pc .pro{background:#0e3a1e;border:1px solid #69f0ae55}.pc .pro h4{color:#69f0ae}.pc .con{background:#3a0e0e;border:1px solid #ff6e6e55}.pc .con h4{color:#ff8a80}
.pc p{margin:0 0 3px;color:#fff}.pc p.no{opacity:.5}
.tpw{text-align:center;font-weight:900;color:#ffcc80;font-size:13px;margin:6px 0}.tpw small{color:#ff8a80}
.cpGo img{vertical-align:-.22em}.cpGo.dis{filter:grayscale(1) brightness(.7)}
#cpGear{position:absolute;inset:0;z-index:7;display:none;overflow-y:auto;touch-action:pan-y;background:radial-gradient(ellipse at 50% 20%,#3a2414,#140c08 70%);padding-bottom:30px}
#cpGear.open{display:block}
#gSum{position:absolute;inset:0;z-index:8;display:none;overflow-y:auto;touch-action:pan-y;background:radial-gradient(ellipse at 50% 10%,#16264d,#07060a 70%);padding-bottom:28px}#gSum.open{display:block}
#gSum .gTitle b{color:#90caf9}.gsTkP{background:#0d1a33;border:1px solid #64b5f699;border-radius:12px;padding:8px 10px;font-weight:900;color:#e3f2ff;font-size:15px;white-space:nowrap}
#gsHeroCv{display:block;width:calc(100% - 20px);height:230px;margin:4px 10px 10px;border-radius:16px;border:2px solid #64b5f6aa;box-shadow:0 0 30px #2962ff55}
#gsTiles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin:0 8px}.gsT{text-align:center}.gsT b{display:block;font-size:9px;font-weight:900;margin-top:1px;white-space:nowrap;overflow:hidden}
#gsPity{margin:10px 12px 0;padding:8px 10px;border-radius:12px;background:#0b1428;border:1px solid #64b5f655;color:#bbdefb;font-size:12px;font-weight:700;line-height:1.6;text-align:center}#gsPity b{color:#fff}
.gsBtns{display:flex;gap:8px;margin:12px 10px 0}.gsBtn{flex:1;height:70px;border:0;border-radius:16px;background:linear-gradient(#64b5f6,#1e64d0 60%,#0d3a8a);box-shadow:0 5px 0 #08224f,0 0 18px #2962ff66;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
.gsBtn b{font-size:19px;font-weight:900;letter-spacing:1px;text-shadow:0 2px 0 #0a1f4d}.gsBtn span{font-size:14px;font-weight:900}.gsBtn i{font-style:normal;color:#ffe082;font-size:11px}
.gsBtn.big{background:linear-gradient(#ffe082,#ffa000 60%,#e65100);box-shadow:0 5px 0 #7a2e00,0 0 18px #ffb30066;color:#2a1000}.gsBtn.big b{text-shadow:none}.gsBtn.big i{color:#7a2e00}.gsBtn.dis{filter:grayscale(1) brightness(.65)}
.gsLinks{display:flex;gap:6px;justify-content:center;margin:12px 8px 0;flex-wrap:wrap}
.cpB.gsb{border-color:#64b5f699;background:#0d1a33;color:#e3f2ff;min-width:52px;padding:0 5px}.cpB.gsb span{white-space:nowrap}.cpB.gsb b{font-size:13px}
.gsGo{display:block;margin:2px 12px 6px;width:calc(100% - 24px);height:40px;border:0;border-radius:12px;background:linear-gradient(#64b5f6,#1e64d0);box-shadow:0 4px 0 #08224f;color:#fff;font-weight:900;font-size:14px;letter-spacing:.5px}.gsGo span{font-size:11px;color:#e3f2ff;opacity:.85}
.gsRes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0}.gsR{animation:gsIn .45s both;text-align:center}.gsR i{display:block;font-style:normal;font-size:9px;font-weight:900;color:#ffe0b2;line-height:1.15;margin-top:1px}
.gsR.r3 .fc{filter:drop-shadow(0 0 6px #b04dff)}.gsR.r4 .fc{filter:drop-shadow(0 0 9px #ffc400)}.gsR.r5 .fc{filter:drop-shadow(0 0 12px #ff1744)}
@keyframes gsIn{0%{opacity:0;transform:scale(.3) rotateY(90deg)}70%{opacity:1;transform:scale(1.12)}100%{transform:scale(1)}}
.gsRates div{display:flex;align-items:baseline;gap:8px;padding:6px 4px;border-bottom:1px solid #ffffff14}.gsRates span{margin-left:auto;font-weight:900;color:#fff}.gsRates small{color:#a1887f;font-size:10px;width:110px;text-align:right}
.chL{max-height:62vh;overflow-y:auto;margin:8px 0}.chAct{font-size:11px;font-weight:900;letter-spacing:1px;color:#ffb74d;margin:10px 2px 4px}.chI{display:flex;align-items:center;gap:10px;padding:6px 8px;margin:4px 0;border-radius:10px;border:1px solid;border-left-width:5px;background:#1e140d}
.chI b{font-size:18px;font-weight:900;width:28px;text-align:center}.chI span{font-size:13px;font-weight:900;color:#ffe0b2;display:flex;flex-direction:column}.chI small{font-size:10px;color:#a1887f;font-weight:700}.chI.lk{opacity:.5}.chI.on{background:#3a2412;box-shadow:0 0 10px #ffb30055}
#cpChN{cursor:pointer}
.gsHist{max-height:50vh;overflow-y:auto;margin:8px 0}.gsHist div{display:flex;align-items:center;gap:8px;padding:3px 0;border-bottom:1px solid #ffffff10}.gsHist img{width:30px;height:30px;border-radius:6px}.gsHist b{font-size:12px}.gsHist small{margin-left:auto;color:#a1887f;font-size:10px}
.gTop{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:10px;background:linear-gradient(#0d0907f5,#0d0907c0)}
.gTitle{flex:1;text-align:center;line-height:1.05}.gTitle b{display:block;font-size:20px;color:#ffcc80;letter-spacing:1px;text-shadow:0 2px 0 #000}.gTitle small{font-size:10px;color:#69f0ae;font-weight:900;letter-spacing:1px}
#gMoney{background:#24170f;border:1px solid #ffb30066;border-radius:12px;padding:7px 9px;font-weight:900;color:#ffd54a;font-size:13px;white-space:nowrap}
#gHeroes{display:flex;gap:7px;overflow-x:auto;padding:6px 10px 8px;touch-action:pan-x}
.gh{position:relative;flex:0 0 62px;height:80px;border:2px solid;border-radius:12px;overflow:hidden;background:#000;opacity:.6}.gh.on{opacity:1;box-shadow:0 0 0 2px #fff,0 0 14px #ffb300}
.gh>img{width:100%;height:58px;object-fit:cover;display:block}.gh .rr{position:absolute;left:2px;top:2px;width:17px;height:17px;filter:drop-shadow(0 1px 1px #000)}.rTag{display:inline-flex;align-items:center;gap:3px;margin-top:2px;padding:1px 7px 1px 2px;border-radius:10px;background:#0009;box-shadow:0 0 0 1px var(--rc);color:var(--rc);font:400 11px Lilita,Game,system-ui;letter-spacing:.6px;text-shadow:0 1px 0 #000;width:max-content}.gtR{display:flex;align-items:center;gap:8px;margin-top:6px;padding:4px 6px;background:#0007;border-radius:8px}.gtRi{display:flex;gap:3px;flex:none}.gtBd{margin-top:5px;padding:4px 6px;background:#0007;border-radius:8px;font-size:11px;color:#e8dcc0}.gtBd summary{cursor:pointer;list-style:none;line-height:1.3}.gtBd summary::-webkit-details-marker{display:none}.gtBd summary b{color:#ffd54a;margin-right:4px}.bdR{display:flex;gap:6px;align-items:flex-start;margin-top:5px;opacity:.55;line-height:1.2}.bdR.on{opacity:1}.bdR small{color:#c9b88a}.bdI{display:flex;flex:none;gap:1px}.bdI img{width:18px;height:18px}.bdI img:only-child{width:30px;height:30px}.bdN{display:block;margin-top:4px;color:#c9b88a}.bdS{white-space:nowrap}.bdS img{width:16px;height:16px;vertical-align:-3px;margin-right:2px}.gtRi img{width:26px;height:26px;filter:grayscale(1) brightness(.45);opacity:.7}.gtRi img.on{filter:drop-shadow(0 0 4px #ffd54a99);opacity:1}.gtRt{display:flex;flex-direction:column;min-width:0;line-height:1.15}.gtRt b{font:400 12px Lilita,Game,system-ui;color:#ffe082;letter-spacing:.4px}.gtRt em{font:400 12px Lilita,Game,system-ui;color:#7dff8a;font-style:normal}.gtRt em.no{color:#c9b88a}.gtRt small{font:400 10px Game,system-ui;color:#c9b88a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gh .rb{position:absolute;right:2px;top:2px;width:16px;height:16px}
.gh i{position:absolute;left:2px;top:2px;font-style:normal;font-size:7px;font-weight:900;background:#ffb300;color:#2a1000;border-radius:4px;padding:1px 3px}
.gh span{position:absolute;bottom:0;left:0;right:0;font-size:8.5px;font-weight:900;text-align:center;background:#000c;padding:3px 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gMain{display:flex;align-items:center;justify-content:center;gap:8px;padding:4px 10px}
.gCol{display:flex;flex-direction:column;gap:6px;width:78px}
.gsl{text-align:center}.gsl{position:relative}.slvB{position:absolute;right:-4px;top:-6px;z-index:3;min-width:26px;padding:2px 5px;border-radius:8px;font:900 12px/14px system-ui,sans-serif;color:#111;background:var(--c);border:1.5px solid #1a1206;box-shadow:0 0 6px var(--c);pointer-events:none;text-align:center}.slvB.mx{background:linear-gradient(90deg,#ffd54a,#fff3b0,#ffb300,#ffd54a);background-size:200% 100%;animation:slvMx 1.6s linear infinite}@keyframes slvMx{to{background-position:-200% 0}}.slvN{margin:6px 0;font-size:11px;text-align:left}.gsl small{display:block;font-size:9px;font-weight:900;color:#c8a27c;letter-spacing:.5px;margin-top:-2px}
.gse{aspect-ratio:220/236;border:2px dashed #ffb30055;border-radius:14px;background:#0006;display:flex;align-items:center;justify-content:center}.gse img{width:55%}.gse.sm{width:56px;font-size:20px;color:#ffb30088}
.gMid{flex:1;max-width:170px;text-align:center}.gPor{width:130px;margin:0 auto}.gMid>b{display:block;font-size:15px;margin-top:2px}.gMid>small{display:block;font-size:10.5px;color:#c8a27c;font-weight:800;margin-top:2px}
.gPow{margin-top:6px;display:inline-block;background:#000a;border:1px solid #ffd54a66;border-radius:10px;padding:4px 10px;font-weight:900;color:#ffd54a;font-size:16px}
#gStats{margin:8px 12px;background:#0008;border:1px solid #ffffff1a;border-radius:14px;padding:6px 10px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:2px 12px}
#gStats>div{display:flex;align-items:center;gap:4px;font-size:11.5px;padding:3px 0;white-space:nowrap}#gStats span{flex:1;color:#e0c6ad;font-weight:800}#gStats b{color:#fff}#gStats em{font-style:normal;color:#69f0ae;font-weight:900;font-size:10.5px;min-width:42px;text-align:right}
#gStats .gNote{grid-column:1/3;justify-content:center;color:#c8a27c;font-size:11px;border-top:1px solid #ffffff12;margin-top:3px;padding-top:5px}
#gBtns{display:flex;gap:8px;margin:0 12px}#gBtns .cpGo{flex:1;margin-top:4px;height:44px;font-size:15px}
#gFil{display:flex;gap:5px;overflow-x:auto;padding:12px 12px 4px;touch-action:pan-x}
.gf{flex:0 0 auto;display:flex;align-items:center;gap:3px;height:32px;border-radius:16px;border:1px solid #ffb30066;background:#24170f;color:#ffd54a;font-weight:900;font-size:11px;padding:0 10px 0 6px}.gf img{width:20px;height:20px}.gf.on{background:linear-gradient(#ffe082,#ffa000);color:#2a1000}
#gInv{padding:0 12px}.gIh{font-size:11px;font-weight:900;color:#ffb300;letter-spacing:1.5px;margin:6px 0}
.gGrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.gi{position:relative}.gi.mine{filter:drop-shadow(0 0 5px #69f0ae)}.gi .own{position:absolute;right:0;top:0;width:20px;height:20px;border-radius:50%;border:2px solid;object-fit:cover;background:#000}
.gi.used{opacity:.75}
.gEmpty{text-align:center;color:#c8a27c;font-weight:800;padding:24px 10px;font-size:13px}
.gDrop{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.gDrop .gi{width:76px}.gDrop i{display:block;font-style:normal;font-size:10px;font-weight:900;text-align:center;color:#ffe0b2}
.iTop{display:flex;gap:10px;align-items:flex-start}.iTop>.gi{flex:0 0 92px}.iTop>div:last-child{flex:1}
.iSt{font-size:12.5px;color:#e0c6ad;font-weight:800;margin:3px 0}.iSt b{color:#fff}.iSt.main{font-size:14px}.iSt.main b{color:#ffd54a}
.iUp{text-align:center;font-weight:900;color:#ffe0b2;font-size:13px;margin:4px 0}.iUp small{color:#c8a27c}
#upFx{position:absolute;left:0;right:0;top:0;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;z-index:3;animation:ufOut 1.8s ease forwards;background:radial-gradient(ellipse 62% 56% at 50% 52%,rgba(4,3,2,.9) 0,rgba(4,3,2,.72) 55%,transparent 100%)}
#upFx .ufRays{position:absolute;left:50%;top:44%;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--c) 0 7deg,transparent 7deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 66%);mask:radial-gradient(circle,#000 18%,transparent 66%);opacity:.55;animation:ufRay 1.8s linear forwards}
#upFx .ufIc{position:relative;width:96px;height:96px;border-radius:18px;box-shadow:0 0 0 3px var(--c),0 0 34px var(--c);overflow:hidden;animation:ufPop .55s cubic-bezier(.2,1.6,.4,1) both}#upFx .ufIc img{width:100%;height:100%;display:block}
#upFx .ufIc:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.85) 50%,transparent 70%);transform:translateX(-120%);animation:ufShine .7s .25s ease-out forwards}
#upFx .ufSp{position:absolute;left:50%;top:44%}#upFx .ufSp i{position:absolute;width:7px;height:7px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 8px 2px var(--c);animation:ufSpk .8s var(--d) ease-out forwards;opacity:0}
#upFx .ufT{position:relative;margin-top:10px;font-size:24px;font-weight:900;letter-spacing:1px;color:#fff3c4;-webkit-text-stroke:1px #6a3a00;text-shadow:0 0 14px var(--c),0 3px 0 #3a1c00;animation:ufPop .5s .1s cubic-bezier(.2,1.6,.4,1) both}
#upFx .ufL,#upFx .ufS,#upFx .ufP{position:relative;margin-top:4px;padding:3px 12px;border-radius:12px;background:rgba(10,8,6,.82);font-weight:900;color:#ffe0b2;font-size:15px;animation:ufUp .45s .2s ease-out both}
#upFx .ufS{font-size:13px;animation-delay:.28s}#upFx .ufP{font-size:13px;color:#ffd54a;animation-delay:.34s}#upFx b{color:#ffb300}#upFx span{color:#69f0ae}
@keyframes ufOut{0%,75%{opacity:1}100%{opacity:0}}@keyframes ufRay{from{transform:rotate(0) scale(.4)}to{transform:rotate(80deg) scale(1.1)}}
@keyframes ufPop{0%{transform:scale(.2);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes ufUp{0%{transform:translateY(12px);opacity:0}100%{transform:none;opacity:1}}
@keyframes ufShine{to{transform:translateX(120%)}}@keyframes ufSpk{0%{transform:translate(0,0) scale(1.4);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
.gi.upHit{animation:upHit .6s ease-out}@keyframes upHit{0%{transform:scale(1);filter:brightness(1)}25%{transform:scale(1.16);filter:brightness(2) drop-shadow(0 0 10px #ffd54a)}100%{transform:scale(1);filter:brightness(1)}}
.upHit2{animation:upHit2 .9s ease-out}@keyframes upHit2{0%,40%{color:#69f0ae;text-shadow:0 0 10px #69f0ae}100%{text-shadow:none}}
.aeL>div{display:grid;grid-template-columns:62px 56px 20px 56px;align-items:center;gap:6px;justify-content:center;margin:4px 0}.aeL small{font-size:10px;font-weight:900;color:#c8a27c;text-align:right}.aeL span{color:#ffd54a;font-weight:900;text-align:center}

/* ===== v15: campaign map like the player's picture ===== */
#cpMap{background:#3a281c}
#cpTop{background:linear-gradient(#07090d 0%,#0d1016 78%,#0d1016e6)!important;border-bottom:2px solid #e0a82e;box-shadow:0 3px 0 #5e3d00,0 8px 18px #000c;padding-top:4px!important}
#cpLogo{display:block;height:44px;margin:0 auto -4px;filter:drop-shadow(0 2px 4px #000)}
.cpB,#cpTk,.chA{background:linear-gradient(#2c3340,#10141b)!important;border:2px solid #d79b22!important;box-shadow:inset 0 1px 0 #ffffff30,0 3px 0 #000a,0 0 8px #ffb30033;border-radius:12px!important}
.cpB.gsb{background:linear-gradient(#1f4f9c,#0b1d44)!important;border-color:#5ab0ff!important;box-shadow:inset 0 1px 0 #ffffff40,0 0 12px #2f8cff88!important}
#cpTitle b{font-size:22px!important;color:#ffcf4a!important;text-shadow:0 2px 0 #5a2c00,0 0 12px #ff9800aa!important;letter-spacing:.5px}
#cpTitle small{color:#cfd3da!important}
#cpChap{background:linear-gradient(#171a20,#0b0d11)!important;border:2px solid #d79b22!important;border-radius:14px!important;box-shadow:0 0 14px #ffb30044,inset 0 0 0 1px #0008}
#cpChN b{font-size:18px!important;color:#ffc93a!important;text-shadow:0 2px 0 #000,0 0 8px #ff9800aa!important}#cpChN small{color:#e8e8e8!important;font-size:11.5px!important}
.chA{width:44px!important;height:38px!important;color:#ffc93a!important}
.node{width:100px!important;height:86px!important;margin:-43px 0 0 -50px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;animation:none!important;filter:none!important;display:block!important}
.node .pad{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 5px #000a)}
.node .no{position:absolute;left:0;right:0;top:20%;text-align:center;font-size:34px;font-weight:900;color:#eceff1;text-shadow:0 3px 2px #000,0 0 6px #0008;font-family:Game,system-ui;line-height:1}
.node .ic{position:absolute;left:50%;top:44%;width:42%!important;height:auto!important;transform:translate(-50%,-50%);filter:drop-shadow(0 2px 2px #000)}
.node.cur .pad{filter:drop-shadow(0 6px 5px #000a) drop-shadow(0 0 10px #ffb300)}.node.cur::before{content:'';position:absolute;left:8%;right:8%;top:14%;bottom:8%;border-radius:50%;background:radial-gradient(#ffc40088,#ffab0000 70%);animation:padHalo 1.3s ease-in-out infinite;will-change:opacity,transform;pointer-events:none}@keyframes padHalo{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
.node.cur .no{color:#fff;text-shadow:0 3px 2px #6a3500,0 0 10px #fff6}
@keyframes padGlow{0%,100%{filter:drop-shadow(0 6px 5px #000a) drop-shadow(0 0 6px #ffab00)}50%{filter:drop-shadow(0 6px 5px #000a) drop-shadow(0 0 20px #ffc400)}}
.node.lock .pad{filter:brightness(.8) drop-shadow(0 6px 5px #000a)}.node.lock .no{color:#9ea4ab}
.node .lk{position:absolute;right:16%;bottom:24%;width:18px;height:18px;border-radius:50%;background:#000c url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23ffc93a" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>') center/12px no-repeat;border:1px solid #d79b22}
.node.boss{width:126px!important;height:108px!important;margin:-54px 0 0 -63px!important}.node.boss .pad{filter:sepia(1) saturate(5) hue-rotate(-38deg) brightness(.8) drop-shadow(0 0 12px #ff1744)}
.node.mini{width:112px!important;height:96px!important;margin:-48px 0 0 -56px!important}.node.mini .pad{filter:sepia(1) saturate(3.5) hue-rotate(-14deg) brightness(.85) drop-shadow(0 0 9px #ff6d00)}
.node.boss.cur .pad,.node.mini.cur .pad{filter:drop-shadow(0 6px 5px #000a) drop-shadow(0 0 10px #ffb300)}
.node .nm{top:-21px!important;font-size:12px!important;font-weight:800;color:#fff!important;background:linear-gradient(#2a2e35,#0c0d10)!important;border:2px solid #8f969f;border-radius:7px!important;padding:2px 9px!important;box-shadow:0 2px 0 #000,inset 0 1px 0 #ffffff25;letter-spacing:.2px!important;font-family:Game,system-ui}
.node.cur .nm{border-color:#e0a82e;background:linear-gradient(#3a2a10,#140c02)!important;box-shadow:0 0 10px #ffb30088}
.node .st{bottom:-12px!important;letter-spacing:0!important;font-size:0!important;background:#000b;border-radius:9px;padding:0 4px;border:1px solid #d79b2288}
.node .st em{font-style:normal;font-size:14px;color:#555;text-shadow:0 1px 0 #000}.node .st em.on{color:#ffc93a;text-shadow:0 0 5px #ff9800}

/* ===== v15: pages like the player's pictures (navy + gold, blue glow) ===== */
.cpBox{background:linear-gradient(#141c2b,#0a0e17)!important;border:2px solid #e0a82e!important;box-shadow:0 0 0 1px #000,0 0 26px #ffb30044,inset 0 0 0 1px #ffffff10!important}
.cpBox h2,.pT{color:#ffd54a!important;text-shadow:0 2px 0 #4a2a00,0 0 10px #ff980066!important}
.pR,.ct,.mon,.rw span{background:linear-gradient(#1b2436,#0e1420)!important;border-color:#3d5a8a66!important}
.cpGo{background:linear-gradient(#ffe27a,#ffb300 55%,#e08a00)!important;box-shadow:0 4px 0 #8a4a00,0 0 14px #ffb30044,inset 0 1px 0 #fff8!important;border-radius:14px!important;color:#2a1600!important}
.cpGo.alt{background:linear-gradient(#3d78d8,#1c47a0 60%,#12337a)!important;box-shadow:0 4px 0 #0a1f4f,0 0 12px #2f8cff55,inset 0 1px 0 #ffffff55!important;color:#fff!important;text-shadow:0 2px 0 #0a1f4d}
.gTop{background:linear-gradient(#05070b,#0b1019 85%,#0b1019e0)!important;border-bottom:2px solid #e0a82e;box-shadow:0 3px 0 #5e3d00,0 6px 16px #000c}
.gTitle.pic img{display:block;height:64px;margin:0 auto;max-width:100%;object-fit:contain}
.gTop .cpB{width:52px;height:44px;font-size:22px}
#cpGear,#gSum{background:radial-gradient(ellipse at 50% 18%,#1a3466,#0a1222 55%,#05070c)!important}
#gMoney,.gsTkP{background:linear-gradient(#2c3340,#10141b)!important;border:2px solid #d79b22!important;border-radius:14px!important;box-shadow:inset 0 1px 0 #ffffff30,0 0 8px #ffb30033;color:#ffd54a!important}
.gsTkP{border-color:#d79b22!important}
.gsGo{height:50px!important;border-radius:14px!important;background:linear-gradient(#5ab4ff,#1f6fe0 55%,#0f3f9c)!important;box-shadow:0 0 0 2px #8fd0ff,0 4px 0 #082a66,0 0 18px #2f8cff88!important;font-size:18px!important;letter-spacing:1px;margin:8px 12px 8px!important}
.gsGo span{color:#bfe3ff!important;font-size:14px!important;opacity:1!important}
#gHeroes{padding:6px 10px 10px!important}
/* stage card team row */
.ctm{display:flex;align-items:center;gap:5px;justify-content:center}.ctm img{width:40px;height:40px;border-radius:9px;border:2px solid;object-fit:cover;background:#000}.ctm .cpB{margin-left:6px}
/* v16-46 HEROES hub: one page for battle team · all heroes · skills · gear · stars */
.gSumRow{display:flex;gap:7px;padding:0 10px}.gSumRow .gsGo{flex:1;margin:0!important;font-size:13px!important;padding:9px 4px!important}.gSumRow .gsGo span{display:block;font-size:10px}
.gSumRow .gsGo.hs{background:linear-gradient(#ffcf5a,#e08a00)!important;color:#2a1000!important;border-color:#fff3!important}
#gTeam{margin:10px 10px 4px;border-radius:16px;padding:9px 8px 8px;background:linear-gradient(#3a2a10,#1a1208);box-shadow:0 0 0 1.5px #ffc23a,0 0 16px #ffb30044,inset 0 1px 0 #fff3}
#gTeam .gtH{display:flex;align-items:center;justify-content:space-between;font:900 12px Game,system-ui;color:#ffd54a;letter-spacing:1px;margin:0 2px 7px}
#gTeam .gtH button{border:0;border-radius:9px;padding:5px 9px;font:900 10.5px Game,system-ui;background:linear-gradient(#fff1a8,#ffb300);color:#2a1000;box-shadow:0 2px 0 #7a4a00}
#gTeam .gtS{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#gTeam .gts{position:relative;aspect-ratio:.78;border:2px solid;border-radius:11px;overflow:hidden;background:#000}
#gTeam .gts>img{width:100%;height:76%;object-fit:cover;display:block}#gTeam .gts .rb{position:absolute;right:2px;top:2px;width:15px;height:15px}
#gTeam .gts span{position:absolute;left:0;right:0;bottom:0;font:900 8.5px Game,system-ui;text-align:center;background:#000c;padding:3px 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gTeam .gts i{position:absolute;left:2px;top:2px;font:900 8px Game,system-ui;font-style:normal;background:#000b;border-radius:4px;padding:1px 3px}
#gTeam .gts.on{box-shadow:0 0 0 2px #fff,0 0 12px #ffb300}
#gTeam .gts.e{border-style:dashed;border-color:#ffc23a77!important;display:flex;align-items:center;justify-content:center;color:#ffc23a;font:900 22px Game,system-ui;background:#0006}
#gTeam .gtP{display:flex;justify-content:space-between;align-items:center;margin-top:7px;font:900 12.5px Game,system-ui;color:#ffe27a}#gTeam .gtP small{font:800 10px Game,system-ui;color:#c9b88a}
.gSecH{display:flex;align-items:center;gap:6px;margin:10px 12px 0;font:900 12px Game,system-ui;color:#ffd54a;letter-spacing:1px}.gSecH #gCnt{color:#c9b88a;font-size:10px}.gSecH .gSort{margin-left:auto;display:flex;gap:4px}
.gSecH .gSort b{font:900 9.5px Game,system-ui;letter-spacing:0;padding:4px 7px;border-radius:7px;background:#1b2330;color:#8fa0b4;border:1px solid #2c3746}.gSecH .gSort b.on{background:linear-gradient(#fff1a8,#ffb300);color:#2a1000;border-color:#7a4a00}.gSecH .gSort b.gAB{white-space:nowrap;cursor:pointer}
#gHeroes{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;overflow:visible!important;padding:7px 10px 10px!important;touch-action:pan-y!important}
#gHeroes .gh{flex:none;height:auto;aspect-ratio:.74;opacity:1}#gHeroes .gh>img{height:74%}#gHeroes .gh>img.rr{position:absolute;right:4px;left:auto;top:23px;width:22px!important;height:22px!important;object-fit:contain;filter:drop-shadow(0 1px 2px #000)}
#gHeroes .gh.on{box-shadow:0 0 0 2.5px #fff,0 0 16px #ffb300;transform:scale(1.04)}
#gHeroes .gh .pw{position:absolute;left:0;right:0;bottom:15px;font:900 8.5px Game,system-ui;color:#ffe27a;text-align:center;text-shadow:0 1px 2px #000}
#gHeroes .gh .st{position:absolute;right:2px;bottom:28px;font:900 9px Game,system-ui;color:#fff;background:#000a;border-radius:5px;padding:0 3px}
#gHeroes .gh .gc{position:absolute;left:2px;bottom:28px;font:900 8px Game,system-ui;color:#9fe3ff;background:#000a;border-radius:5px;padding:0 3px}
#gHeroes .gh .up{position:absolute;left:50%;top:17px;transform:translateX(-50%);font:900 7.5px Game,system-ui;color:#fff;background:#2e9d3a;border-radius:0 0 5px 5px;padding:1px 4px;white-space:nowrap}
.gDet{margin:4px 10px 0;font:900 12px Game,system-ui;color:#ffd54a;letter-spacing:1px;display:flex;align-items:center;gap:6px}.gDet:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#ffd54a88,transparent)}
#gBtns .cpGo.tm{background:linear-gradient(#7dff8a,#2e9d3a)!important;color:#062a0a!important}#gBtns .cpGo.tmo{background:linear-gradient(#56657a,#334)!important;color:#fff!important}
#gBtns{display:flex;flex-wrap:wrap;gap:6px}#gBtns .cpGo{flex:1 1 45%;margin:0!important;font-size:13.5px!important;padding:11px 4px!important;line-height:1.15}

.gh{flex:0 0 66px!important;height:84px!important;border-width:3px!important;border-radius:12px!important;opacity:.85!important;box-shadow:0 0 10px currentColor}
.gh.on{opacity:1!important;box-shadow:0 0 0 2px #fff,0 0 16px #ffb300!important}
.gh .rb{width:20px!important;height:20px!important}
.gse{border:2px solid #d79b22!important;border-radius:14px!important;background:linear-gradient(#1b2232,#0b0f17)!important;box-shadow:inset 0 0 12px #000,0 0 6px #ffb30033;position:relative;flex-direction:column}
.gse img{width:62%!important;filter:grayscale(1) brightness(1.5) contrast(.8);opacity:.5}
.gse:after{content:'+';position:absolute;right:-6px;top:-6px;width:20px;height:20px;border-radius:50%;background:radial-gradient(#ffe27a,#e09a00);color:#3a2000;font-weight:900;font-size:17px;line-height:19px;text-align:center;box-shadow:0 0 0 2px #5e3d00}
.gsl small{color:#fff!important;font-size:10px!important;margin-top:2px!important}
.gPow{background:linear-gradient(#2a2410,#0c0a04)!important;border:2px solid #e0a82e!important;font-size:22px!important;padding:3px 16px!important;border-radius:14px!important;color:#ffd54a!important;font-style:italic;box-shadow:0 0 12px #ffb30044}
.gMid>b{font-size:19px!important;text-shadow:0 2px 0 #000}
.gMid>small{display:inline-block!important;background:#0008;border-radius:12px;padding:3px 10px;color:#fff!important}
#gStats{background:linear-gradient(#141c2b,#0a0e17)!important;border:2px solid #e0a82e!important;box-shadow:0 0 14px #ffb30033!important}
#gStats span{color:#fff!important}#gStats b{color:#fff!important}
#gStats .gNote{grid-column:1/3;background:linear-gradient(90deg,#0b2a5a,#123a7a,#0b2a5a);border:1px solid #4aa3ff88;border-radius:10px;color:#9fd3ff!important;padding:6px!important;margin-top:6px!important}
#gBtns .cpGo{height:52px!important;font-size:18px!important;font-style:italic}
.gf{background:linear-gradient(#2c3340,#10141b);border-color:#d79b22!important;color:#ffd54a}.gf.on{background:linear-gradient(#ffe082,#ffa000)!important;color:#2a1000}
#gsHeroCv{aspect-ratio:824/560;height:auto!important;border:0!important;box-shadow:0 0 30px #2962ff66!important;border-radius:14px!important;width:calc(100% - 16px)!important;margin:6px 8px 10px!important}
#gsTiles{gap:5px!important}
.gsT b{font-size:11px!important;text-shadow:0 1px 0 #000}
.gsT .fs{font-size:12px!important}
.gpBar{position:relative;height:24px;border-radius:12px;background:#05080e;box-shadow:inset 0 0 0 1.5px #6b5420;overflow:hidden}.gpBar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#b8860b,#ffd54a)}.gpBar span{position:relative;line-height:24px;text-shadow:0 1px 2px #000}
#gsPity{background:linear-gradient(#141c2b,#0a0e17)!important;border:2px solid #e0a82e!important;color:#fff!important;font-size:14px!important;font-weight:800!important;box-shadow:0 0 12px #ffb30033}
.gsBtn{height:78px!important;border-radius:16px!important;background:linear-gradient(#5ab4ff,#1f6fe0 55%,#0f3f9c)!important;box-shadow:0 0 0 2px #8fd0ff,0 5px 0 #082a66,0 0 18px #2f8cff88!important}
.gsBtn b{font-size:22px!important;font-style:italic}
.gsBtn span{background:#0b1a3acc;border-radius:12px;padding:2px 14px;color:#fff}
.gsBtn.big{background:linear-gradient(#ffe27a,#ffb300 55%,#e08a00)!important;box-shadow:0 0 0 2px #fff0b0,0 5px 0 #8a4a00,0 0 18px #ffb30088!important}
.gsBtn.big span{background:#5a2e00cc;color:#fff}.gsBtn.big i{background:#d32f2f;color:#fff!important;padding:1px 6px;border-radius:4px;font-style:italic}
.gsLinks .cpB.sm{height:40px!important;font-size:13px!important;padding:0 12px!important;color:#fff!important}
.ii{display:inline-flex;width:18px;height:18px;border-radius:50%;border:2px solid #ffd54a;color:#ffd54a;font-style:normal;font-size:11px;align-items:center;justify-content:center;font-family:Georgia,serif;font-weight:900}
.pT.pic{margin:-6px -6px 4px}.pT.pic img{display:block;width:100%;height:auto}
.pSub{display:block;margin:-6px auto 8px;width:fit-content;max-width:94%;padding:5px 22px;border-radius:6px;background:linear-gradient(#ffe27a,#ffb300 60%,#d88a00);color:#2a1600;font-weight:900;font-style:italic;font-size:15px;letter-spacing:1px;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%);text-align:center}
.pSub.blue{background:linear-gradient(#123a7a,#0b2450);color:#fff;box-shadow:inset 0 0 0 2px #4aa3ff;font-style:italic}
.gsHist div{background:linear-gradient(90deg,#141c2b,#0d1320);border:1px solid #3d5a8a44!important;border-radius:8px;padding:5px 8px!important;margin:4px 0}
.gsHist img{width:38px!important;height:38px!important;border-radius:8px!important}
.gsHist b{font-size:15px!important}.gsHist small{font-size:13px!important;font-weight:800}
.gsRates div{background:linear-gradient(90deg,#141c2b,#0d1320);border:1px solid #3d5a8a44;border-radius:10px;margin:4px 0;padding:8px!important}

.grit{margin-top:8px;padding:7px 10px;border-radius:12px;background:linear-gradient(90deg,#4a1500,#7a2a00,#4a1500);border:1px solid #ff9800;color:#ffe0b2;font-size:12px;font-weight:800;text-align:center}.grit b{color:#fff;font-size:14px}
`;
document.head.appendChild(css);

// v16-49: new pictures from Marius (img/ui3): campaign header, stage card, battle buttons, gear summon header
const css3=document.createElement('style');css3.textContent=`
#cpTop{position:sticky!important;top:0;display:block!important;padding:0!important;aspect-ratio:900/443;width:100%;max-width:560px;margin:0 auto;background:url(img/ui3/camp_h.webp) 0 0/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;filter:drop-shadow(0 6px 10px #000c)}
#cpTop .tr1,#cpTop #cpChap{display:contents!important}#cpLogo,#cpTitle,#cpTk{display:none!important}
#cpBack{position:absolute!important;left:2.82%;top:27.44%;width:13.9%;height:28.24%;background:none!important;border:0!important;box-shadow:none!important;border-radius:50%!important;margin:0!important;padding:0!important;min-width:0!important;color:#ffd54a!important;font-size:min(8vw,34px)!important;text-shadow:0 2px 0 #000,0 0 10px #ffb300}
#cpGearB{position:absolute!important;left:75.48%;top:29.28%;width:10.4%;height:21.81%;background:none!important;border:0!important;box-shadow:none!important;border-radius:12%!important;margin:0!important;padding:0!important;min-width:0!important;justify-content:flex-end!important;color:#ffe27a!important}
#cpGSB{position:absolute!important;left:87.06%;top:29.28%;width:10.4%;height:21.81%;background:none!important;border:0!important;box-shadow:none!important;border-radius:12%!important;margin:0!important;padding:0!important;min-width:0!important;justify-content:center!important}
#cpGearB>img{display:none}#cpGearB small,#cpGSB small{font:900 min(2vw,9px) Game,system-ui!important;color:#ffe27a;text-shadow:0 1px 0 #000,0 0 3px #000;margin-bottom:6%}
#cpGSB span{display:flex;flex-direction:column;align-items:center;gap:0}#cpGSB span img{height:min(7.5vw,34px)!important;width:auto;filter:drop-shadow(0 2px 2px #000)}#cpGSB b{font-size:min(3vw,13px)!important;color:#fff;text-shadow:0 1px 0 #000;margin-top:-2px}#cpGSB small{display:none}
#cpPrev{position:absolute!important;left:6.78%;top:67.62%;width:11.92%;height:24.23%;background:none!important;border:0!important;box-shadow:none!important;border-radius:14%!important;margin:0!important;padding:0!important;min-width:0!important;color:transparent!important}
#cpNext{position:absolute!important;left:81.36%;top:67.62%;width:11.92%;height:24.23%;background:none!important;border:0!important;box-shadow:none!important;border-radius:14%!important;margin:0!important;padding:0!important;min-width:0!important;color:transparent!important}
#cpPrev.off,#cpNext.off{opacity:1!important;background:#0009!important}#cpNext img{display:block;margin:auto;width:40%!important;height:auto!important}
#cpChN{position:absolute!important;left:21.92%;top:66.82%;width:56.21%;height:25.83%;display:flex;flex-direction:column;justify-content:center;align-items:center}
#cpCardBox.prepSk{position:relative;width:min(96vw,calc(94vh*1010/1525),470px);aspect-ratio:1010/1525;max-height:none;overflow:visible;padding:0;border:0!important;border-radius:0;box-shadow:none!important;background:url(img/ui3/prep.webp) 0 0/100% 100% no-repeat!important;container-type:inline-size;filter:drop-shadow(0 10px 30px #000)}
#cpCardBox.prepSk>*{position:absolute;box-sizing:border-box}
#cpCardBox .ppT{position:absolute!important;left:18.12%;top:6.03%;width:63.86%;height:8.85%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.1}
#cpCardBox .ppT b{font:900 5.4cqw Game,system-ui;color:#ffd54a;text-shadow:0 2px 0 #000,0 0 8px #ff9800aa}#cpCardBox .ppT small{font:800 2.9cqw Game,system-ui;color:#cfe3ff;letter-spacing:.5px;margin-top:2px}
#cpCardBox .mons{position:absolute!important;left:15.64%;top:21.44%;width:68.81%;height:13.11%;display:flex!important;justify-content:space-between;gap:0;margin:0;padding:0}
#cpCardBox .mons .mon{width:28.6%;height:100%;margin:0;padding:0;background:none;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:none}#cpCardBox .mons .monInfo b{font:900 7cqw Game,system-ui;color:#ffd54a;text-shadow:0 2px 0 #000}#cpCardBox .mons .monInfo div{font:900 2.6cqw Game,system-ui;color:#cfe0f2}
#cpCardBox .mons .mon canvas{width:100%;height:auto;max-height:78%}#cpCardBox .mons .mon div{font:900 2.5cqw Game,system-ui;color:#fff;text-shadow:0 1px 0 #000;white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis}
#cpCardBox .ppE{position:absolute!important;left:9.21%;top:38.62%;width:31.68%;height:5.77%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding-left:4%;font:900 4.4cqw Game,system-ui;color:#fff;text-shadow:0 2px 0 #000}
#cpCardBox .ppP{position:absolute!important;left:59.7%;top:38.62%;width:31.68%;height:5.77%;display:flex;flex-direction:column;justify-content:center;align-items:flex-end;padding-right:4%;font:900 4.4cqw Game,system-ui;text-shadow:0 2px 0 #000,0 0 6px #000}
#cpCardBox .ppE small,#cpCardBox .ppP small{font:900 2.2cqw Game,system-ui;color:#fff;opacity:.85;letter-spacing:1px}
#cpCardBox .grit{position:absolute!important;left:14.16%;top:35.21%;width:71.78%;height:3.15%;margin:0;padding:0 2%;display:flex;align-items:center;justify-content:center;font-size:2.5cqw;border-radius:2cqw}
#cpCardBox .ppRT{position:absolute!important;left:36.93%;top:49.64%;width:25.74%;height:1.97%;text-align:center;font:900 2.4cqw Game,system-ui;color:#ffe27a;letter-spacing:1px;text-shadow:0 1px 0 #000;z-index:1;pointer-events:none;display:none}
#cpCardBox .ppR0{position:absolute!important;left:19.6%;top:52.79%;width:13.47%;height:8.79%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2%}
#cpCardBox .ppR1{position:absolute!important;left:35.45%;top:52.79%;width:13.47%;height:8.79%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2%}
#cpCardBox .ppR2{position:absolute!important;left:51.29%;top:52.79%;width:13.47%;height:8.79%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2%}
#cpCardBox .ppR3{position:absolute!important;left:66.93%;top:52.79%;width:13.47%;height:8.79%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2%}
#cpCardBox .ppR span{line-height:1}#cpCardBox .ppR span img{max-height:7cqw}#cpCardBox .ppR b{font:900 3cqw Game,system-ui;color:#fff;text-shadow:0 1px 0 #000,0 0 4px #000;white-space:nowrap}
#cpCardBox .ppG{position:absolute!important;left:50%;transform:translateX(-50%);top:61.2%;width:auto;max-width:76%;height:2.6%;box-sizing:border-box;padding:0 2.2cqw;border-radius:2cqw;background:#0a0f1ae8;box-shadow:0 0 0 1px #e0a82e66;display:flex;justify-content:center;align-items:center;gap:1.4cqw;flex-wrap:nowrap;white-space:nowrap;font:900 2.1cqw Game,system-ui;text-shadow:0 1px 0 #000;z-index:2}
#cpCardBox .ppS0{position:absolute!important;left:12.60%;top:71.22%;width:9.86%;height:6.51%;display:flex;align-items:center;justify-content:center;cursor:pointer}
#cpCardBox .ppS1{position:absolute!important;left:25.59%;top:71.22%;width:9.86%;height:6.51%;display:flex;align-items:center;justify-content:center;cursor:pointer}
#cpCardBox .ppS2{position:absolute!important;left:38.67%;top:71.22%;width:9.77%;height:6.51%;display:flex;align-items:center;justify-content:center;cursor:pointer}
#cpCardBox .ppS3{position:absolute!important;left:51.66%;top:71.22%;width:9.77%;height:6.51%;display:flex;align-items:center;justify-content:center;cursor:pointer}
#cpCardBox .ppS4{position:absolute!important;left:64.55%;top:71.22%;width:9.86%;height:6.51%;display:flex;align-items:center;justify-content:center;cursor:pointer}
#cpCardBox .ppS5{position:absolute!important;left:77.44%;top:71.22%;width:10.06%;height:6.51%;display:flex;align-items:center;justify-content:center;cursor:pointer}
#cpCardBox .ppS img{width:88%;height:88%;object-fit:cover;border-radius:1.4cqw;background:#000}#cpCardBox .ppS i{font:900 7cqw Game,system-ui;color:#ffd54a55;font-style:normal}
#cpCardBox .ppEd{position:absolute!important;left:33%;top:65.4%;width:34%;height:4.1%;border:0;border-radius:2cqw;background:linear-gradient(#64b5f6,#1565c0);box-shadow:0 0 0 .4cqw #0a2a52,0 .6cqw 0 #0a2a52;color:#fff;font:900 2.9cqw Game,system-ui;letter-spacing:.3px;text-shadow:0 1px 0 #000}
#cpCardBox .ppB{position:absolute!important;left:4.46%;top:83.61%;width:21.78%;height:11.15%;background:none;border:0;border-radius:3cqw}
#cpCardBox .ppF{position:absolute!important;left:29.01%;top:83.87%;width:65.94%;height:10.75%;background:none;border:0;border-radius:3cqw;padding-left:20%;font:900 7.5cqw Game,system-ui;font-style:italic;color:#3a1c00;text-shadow:0 2px 0 #fff8;letter-spacing:1px}
#cpCardBox .ppB:active,#cpCardBox .ppF:active{background:#0003}
#cpCardBox .ppSw{position:absolute;left:51.29%;top:52.79%;width:29.11%;height:8.79%;border:2px solid #7ee0ff;border-radius:2.4cqw;background:linear-gradient(#1e6fc0,#0b2f66);color:#fff;font:900 4.6cqw Game,system-ui;line-height:1;text-shadow:0 1px 0 #000;box-shadow:0 2px 6px #0008;z-index:3}#cpCardBox .ppSw small{display:block;font:700 2.5cqw Game,system-ui;color:#cfe8ff;margin-top:1px}#cpCardBox .ppSw.off{filter:grayscale(.8) brightness(.7)}
#gSum .gTop{position:sticky!important;top:0;display:block!important;padding:0!important;aspect-ratio:900/365;width:100%;max-width:560px;margin:0 auto;background:url(img/ui3/gsum_h.webp) 0 0/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;filter:drop-shadow(0 6px 10px #000c)}
#gSum .gTop .gTitle{display:none}
#gSum .gTop [data-gs=back]{position:absolute!important;left:2.93%;top:18.23%;width:10.27%;height:24.05%;background:none!important;border:0!important;box-shadow:none!important;margin:0!important;padding:0!important;border-radius:50%!important;color:transparent!important;font-size:1px!important;width:auto!important;height:auto!important}
#gSum #gsTk{position:absolute!important;left:78.43%;top:23.29%;width:19.16%;height:13.42%;background:none!important;border:0!important;box-shadow:none!important;margin:0!important;padding:0!important;border-radius:30px!important;display:flex;align-items:center;justify-content:flex-end;gap:4px;padding-right:6%!important;font:900 min(4.2vw,19px) Game,system-ui!important;color:#fff!important;text-shadow:0 1px 0 #000}
#gSum #gsTk img{position:absolute;left:1%;top:-6%;height:112%!important;width:auto;filter:drop-shadow(0 2px 2px #000)}
#gSum .gsSub{position:absolute!important;left:31.07%;top:38.48%;width:37.49%;height:12.15%;display:flex;white-space:nowrap;overflow:hidden;align-items:center;justify-content:center;font:900 min(2.7vw,12px) Game,system-ui;color:#9fd3ff;letter-spacing:.5px;text-shadow:0 1px 0 #000}
/* v16-53 GEAR SUMMON on Marius' background */
#gSum.open{position:fixed!important;z-index:8!important;display:flex!important;align-items:center;justify-content:center;background:rgba(5,8,12,.92)!important;padding:0!important;overflow:hidden!important}
#gsBox{position:relative;--u:.35px;overflow:hidden;border-radius:calc(var(--u)*18);background:#0a1322}#gsBox>*{position:absolute}
.gsHd,.gsBg{pointer-events:none;display:block}.gsHd{filter:drop-shadow(0 calc(var(--u)*6) calc(var(--u)*8) #000c)}
.gsL{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*8);color:#fff;font:900 italic calc(var(--u)*32) Game,system-ui;text-shadow:0 calc(var(--u)*3) 0 #000a,0 0 calc(var(--u)*8) #000;white-space:nowrap}
.gsL img{height:1.25em!important;width:auto;vertical-align:middle}
.gsTkN{justify-content:flex-end;padding-right:calc(var(--u)*14);box-sizing:border-box;font-size:calc(var(--u)*30)}
.gsDm{background:url(img/ui5/coin.webp) 0 0/100% 100% no-repeat;font-size:calc(var(--u)*28);font-style:normal}
.gsRt{font-size:calc(var(--u)*26);font-style:normal}
.gsPl{font-size:calc(var(--u)*28)}.gi .fc{position:relative}.gStr{position:absolute;left:0;right:0;top:3%;z-index:3;text-align:center;font:900 13px/1 Game,system-ui;color:#ffd54a;letter-spacing:-1px;text-shadow:0 1px 0 #000,0 0 4px #000}.gi.asc .fc{filter:drop-shadow(0 0 5px #2ef3ffaa)}.iFood{display:flex;align-items:center;gap:10px;margin:6px 4px;font:800 13px/1.35 Game,system-ui;color:#cfe0f2}.iFood .gi{width:58px;flex:none}.iFood small{color:#8ea3b8}.cpGo.asc{background:linear-gradient(#5ff7ff,#0a8c9a);color:#012}.gsTab{gap:calc(var(--u)*8);font-size:calc(var(--u)*32)}.gsTab img{height:1.3em;width:auto}.gsTab.on{color:#ffd54a;text-shadow:0 2px 0 #000,0 0 calc(var(--u)*14) #ffb300}.gsTab:not(.on){opacity:.8}
.gsBig{flex-direction:column;gap:0;font-size:calc(var(--u)*42)}.gsBig span{display:flex;align-items:center;gap:calc(var(--u)*8);font-size:.72em;padding:calc(var(--u)*2) calc(var(--u)*22);border-radius:calc(var(--u)*30);background:#0008;margin-top:calc(var(--u)*6)}
.gsBig.gold{color:#3a1d00;text-shadow:0 calc(var(--u)*2) 0 #fff7}.gsBig.gold span{color:#fff;text-shadow:0 2px 0 #000}.gsBig.dis{filter:grayscale(1) brightness(.7)}
.gsRib{transform:rotate(43deg);font-size:calc(var(--u)*24);pointer-events:none}
.gsFill{border-image:url(img/ui5/fill_g.webp) 0 40 fill/0 calc(var(--u)*27) stretch;pointer-events:none}
.gsCol{flex-direction:column;gap:calc(var(--u)*4);color:#3a1d00;text-shadow:0 calc(var(--u)*2) 0 #fff7;font-size:calc(var(--u)*44)}.gsCol small{color:#5a3300;font-size:.55em;font-style:normal;letter-spacing:calc(var(--u)*1.5)}
/* v16-53 SET PANEL kit (Marius' pictures img/ui5/slot0/1, srow0/1) */
.setPc>div{background:url(img/ui5/slot0.webp) center/100% 100% no-repeat!important;box-shadow:none!important;border-radius:0!important;padding:3px 2px 4px!important}
.setPc>div.on{background-image:url(img/ui5/slot1.webp)!important}
.setPc img{width:78%!important;margin:9% auto 0}
.setBl{gap:2px!important}
.setBl>div{position:relative;height:46px;box-sizing:border-box;padding:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;border-style:solid;border-color:transparent;border-width:0 51px 0 60px;border-image:url(img/ui5/srow0.webp) 0 210 0 250 fill/0 51px 0 60px stretch;color:#8fa0b5!important}
.setBl>div.on{border-width:0 46px 0 57px;border-image:url(img/ui5/srow1.webp) 0 210 0 260 fill/0 46px 0 57px stretch;color:#fff!important;text-shadow:0 1px 2px #000}
.setBl>div b{position:absolute;left:-43px;top:50%;margin-top:-14px;width:28px!important;height:28px!important;background:none!important;color:#cfd8e3!important;font:900 15px Game,system-ui!important;text-shadow:0 1px 2px #000}
.setBl>div.on b{left:-40px;color:#3a1d00!important;text-shadow:0 1px 0 #fff8}
.setBl>div i{display:none}.setBl>div span{padding:0 4px;font-size:11.5px;line-height:1.15}
/* v16-161 AUTO SALVAGE */
.svAuto{display:block;width:calc(100% - 20px);margin:8px 10px;padding:9px 8px;border:0;border-radius:12px;background:linear-gradient(#3a3f4a,#1c2028);box-shadow:inset 0 0 0 1.5px #6b7686;font:400 15px Lilita,Game,system-ui;color:#e6ecf3;letter-spacing:.3px}.svAuto small{display:block;font:700 10.5px Game,system-ui;color:#b8c4d2;margin-top:2px}.svAuto.on{background:linear-gradient(#2f7a34,#174a1b);box-shadow:inset 0 0 0 1.5px #7ee787;color:#fff}.svAuto.on small{color:#d8ffd8}
#svInfo .svC b{cursor:pointer}
/* v16-161 STAR COLLECTION */
.scT{margin-top:14px!important}.scP{margin:2px 10px 8px;font:700 11.5px/1.35 Game,system-ui;color:#c9d6e6;text-align:center}
.scR{margin:7px 6px;padding:7px 8px 8px;border-radius:12px;background:linear-gradient(#141c2b,#0a0e17);box-shadow:inset 0 0 0 1.5px var(--c)}
.scH{display:flex;justify-content:space-between;align-items:center;gap:6px;font:400 14px Lilita,Game,system-ui;color:var(--c);letter-spacing:.3px}.scH span{font:800 10.5px Game,system-ui;color:#9ff0a8;text-align:right}
.scS{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;margin-top:5px}.scS i{display:flex;flex-direction:column;align-items:center;padding:3px 1px;border-radius:8px;background:#0b1424;box-shadow:inset 0 0 0 1px #34465f;font-style:normal;opacity:.8}
.scS i b{font:400 12px Lilita,Game,system-ui;color:#fff}.scS i small{font:800 9.5px/1.15 Game,system-ui;color:#9fb0c0;text-align:center}
.scS i.ok{background:linear-gradient(#1f4a1f,#0e2410);box-shadow:inset 0 0 0 1.5px #66bb6a;opacity:1}.scS i.ok small{color:#b9f6ca}.scS i.nx{box-shadow:inset 0 0 0 1.5px #ffd54a;opacity:1}.scS i.nx small{color:#ffe9a8}
.scN{margin-top:5px;font:700 10.5px Game,system-ui;color:#c9d6e6;text-align:center}.scN.ok{color:#9ff0a8}
/* v16-375 CRYSTAL COLLECTION + HERO LINK */
/* v16-376 (Marius: „refac taburile?”): the step tiles of STAR + CRYSTAL COLLECTION use the game's slot frames (img/ui5/slot0 locked · slot1 next · slot2 done = green copy of slot1), 9-slice */
.scS i,.scS i.ok,.scS i.nx{background:none!important;box-shadow:none!important;border:0;border-image:url(img/ui5/slot0.webp) 46 fill/11px/1px stretch;padding:7px 4px 8px;opacity:1}
.scS i.nx{border-image-source:url(img/ui5/slot1.webp);border-image-outset:4px}.scS i.ok{border-image-source:url(img/ui5/slot2.webp);border-image-outset:4px}
.scS i b,.scS i small{text-shadow:0 1px 2px #000,0 0 3px #000}.scS i:not(.ok):not(.nx) b{color:#c9d2dd}.scS i:not(.ok):not(.nx) small{color:#8796a8}
.scS{gap:6px}
.cryS{grid-template-columns:repeat(5,minmax(0,1fr))}.cryR .scH b small{font:700 10px Game,system-ui}
.cryBar{height:9px;margin:6px 2px 2px;border-radius:6px;background:#0b1424;box-shadow:inset 0 0 0 1px #34465f;overflow:hidden}.cryBar i{display:block;height:100%;background:linear-gradient(90deg,#1b8f2e,#6dff7a);border-radius:6px}
.cryG{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin-top:5px}.cryG span{display:flex;flex-direction:column;align-items:center;padding:3px 1px;border-radius:8px;background:#0b1424;box-shadow:inset 0 0 0 1px #34465f;font:400 11px Lilita,Game,system-ui;letter-spacing:.2px}
.cryG b{font:400 13px Lilita,Game,system-ui;color:#fff}.cryG b small{color:#9fb0c0;font-size:10px}.cryG span>small{font:800 9px Game,system-ui;color:#9fb0c0}
#gLink{margin:6px 6px 2px}.lkBox{padding:7px 8px;border-radius:12px;background:linear-gradient(#10233a,#0a0e17);box-shadow:inset 0 0 0 1.5px #4fc3f7}
.lkH{display:flex;justify-content:space-between;align-items:center;gap:6px;font:400 14px Lilita,Game,system-ui;color:#7fdcff;letter-spacing:.3px}.lkH span{font:800 10.5px Game,system-ui;color:#c9d6e6;text-align:right}
.lkC{display:flex;gap:4px;justify-content:center;margin:5px 0 3px}.lkC div{position:relative;width:18%;max-width:62px}.lkC img{width:100%;border-radius:8px;border:2px solid var(--c);display:block}.lkC b{position:absolute;left:0;right:0;bottom:-2px;text-align:center;font:400 11px Lilita,Game,system-ui;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}
.lkT{font:700 10.5px/1.3 Game,system-ui;color:#b8c4d2;text-align:center}.gh em.lv.lk{color:#7fdcff}
/* v16-53 HERO COLLECTION: rainbow fill, check / lock on the chests, grade rows from the INFO WINDOW kit */
.gcBar2 i{background:none!important;opacity:1!important;border-image:url(img/ui5/fill_r.webp) 0 38 fill/0 1.6cqw stretch;min-width:3.2cqw}
.gcCh .gcOk{position:absolute;right:-3%;bottom:-8%;width:44%;height:auto;filter:drop-shadow(0 .4cqw .6cqw #000)}.gcCh:not(.ok) .gcOk{width:34%;opacity:.95}
.gcW{--k:calc(min(100vw - 20px,540px)/948)}
.gcRow{background:linear-gradient(180deg,var(--c3),#0b142400 60%)!important;box-shadow:none!important;padding:0 4px 8px!important}
.gcRow .gcHd{grid-column:1/-1;margin:0 0 6px}.gcRow .gcHd .gk{display:flex;align-items:center;gap:4px}.gcRow .gcHd .gk img{height:1.5em}
.gcRow.ok .gk::after{content:''!important}
/* v16-51 sets + hero collection */
.fc .setB{position:absolute;left:3%;top:3%;width:34%;height:auto;filter:drop-shadow(0 1px 2px #000);z-index:2;pointer-events:none}
/* v16-240 (Marius): bigger class badge on set gear + permanent glow when the piece is on the right class */
.fc .setB{left:-4%!important;top:-4%!important;width:50%!important;z-index:4!important;filter:drop-shadow(0 0 1px #000) drop-shadow(0 2px 3px #000)!important}
.gi.sOn .fc::after{content:'';position:absolute;inset:-5%;border-radius:16%;box-shadow:0 0 14px 5px var(--sc),0 0 4px 1px #fff9,inset 0 0 14px 4px var(--sc);pointer-events:none;z-index:3;animation:sOnG .65s ease-in-out infinite alternate;will-change:opacity,transform}
.gi.sOn .setB{animation:sOnB .65s ease-in-out infinite alternate}
.gi.sOn .fc::before{content:'✓';position:absolute;left:30%;top:24%;width:17%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#2e7d32;color:#fff;font:900 9px/1 Game,system-ui;box-shadow:0 0 0 1.5px #fff,0 1px 3px #000;z-index:5;pointer-events:none}
.gi.sOff .fc::before{content:'✕';position:absolute;left:30%;top:24%;width:17%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#c62828;color:#fff;font:900 9px/1 Game,system-ui;box-shadow:0 0 0 1.5px #fff,0 1px 3px #000;z-index:5;pointer-events:none}
@keyframes sOnG{from{opacity:.55;transform:scale(.97)}to{opacity:1;transform:scale(1.03)}}@keyframes sOnB{from{transform:scale(1)}to{transform:scale(1.16)}}
.itSet{display:block;color:#ffd54a!important;font-weight:900;letter-spacing:.3px;font-size:8.5px!important;line-height:1.1;margin-top:1px;white-space:nowrap}
.setPc{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;margin:5px 0 3px}.setPc>div{display:flex;flex-direction:column;align-items:center;border-radius:9px;background:#0b1424;box-shadow:inset 0 0 0 1px #34465f;padding:2px 1px 3px}.setPc img{width:100%;aspect-ratio:1;object-fit:contain;filter:grayscale(1) brightness(.45)}.setPc small{font:800 7.5px/1.1 Game,system-ui;color:#6f7f93;text-align:center;min-height:2.2em}.setPc>div.on{background:linear-gradient(#3a2a05,#122033);box-shadow:inset 0 0 0 1px #ffb300}.setPc>div.on img{filter:drop-shadow(0 0 4px #ffb30088)}.setPc>div.on small{color:#ffe9a8}
.setBl{display:flex;flex-direction:column;gap:3px;margin:4px 0 2px}
.setBl>div{display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:9px;background:#0b1424;box-shadow:inset 0 0 0 1px #34465f;color:#7f8fa3;font:800 11.5px Game,system-ui}
.setBl>div b{flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#1c2738;color:#9fb0c0;font-size:11px}
.setBl>div span{flex:1}.setBl>div i{font-style:normal}
.setBl>div.on{background:linear-gradient(90deg,#3a2a05,#122033);box-shadow:inset 0 0 0 1px #ffb300;color:#ffe9a8}.setBl>div.on b{background:linear-gradient(#ffe27a,#e08a00);color:#2a1000}
.gSumRow2{display:flex;padding:7px 10px 0}
.gsGo.col{flex:1;margin:0!important;height:auto!important;min-height:44px;display:flex!important;align-items:center;justify-content:center;gap:8px;background:linear-gradient(#a45cff,#5b1fb8 55%,#33106e)!important;box-shadow:0 0 0 2px #ffc23a,0 4px 0 #1a0638,0 0 16px #a45cff66!important;font-size:15px!important}
.gsGo.col img{height:34px;width:auto;margin:-6px 0}.gsGo.col span{color:#ffe27a!important;font-size:12px!important}
#gColl>.skBg{background:radial-gradient(ellipse at 50% 0,#1d3566,#070c18 70%)!important;filter:none}
.gcW{position:relative;max-width:560px;margin:0 auto;padding:0 10px 30px}
.gcPic{position:relative;width:min(100%,calc((100vh - 10px)*.6667));margin:0 auto;container-type:inline-size}
.gcPic>*{position:absolute}.gcPic>.gcBg{position:relative;display:block;width:100%;height:auto;pointer-events:none}
.gcL{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;font:900 4.4cqw/1.05 Game,system-ui;text-shadow:0 .3cqw 0 #000,0 0 1cqw #000;pointer-events:none}
.gcN2{font-size:3.6cqw;white-space:nowrap}
.gcBar2{border-radius:3cqw;overflow:hidden;pointer-events:none}.gcBar2 i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#9e9e9e,#43c463,#29b6f6,#b04dff,#ffc400,#ff1744);opacity:.85}
.gcBar2 span{position:relative;display:flex;height:100%;align-items:center;justify-content:center;color:#fff;font:900 2.6cqw Game,system-ui;letter-spacing:.15cqw;text-shadow:0 .25cqw 0 #000,0 0 .8cqw #000;white-space:nowrap}
.gcK{font-size:3.6cqw;color:#cfd8dc;white-space:nowrap}.gcK.ok{color:#7CFC9A}
.gcB b{font-size:3.3cqw;color:#ffe9a8;white-space:nowrap}.gcB small{font:900 1.9cqw Game,system-ui;color:#8fa3b8;letter-spacing:.1cqw;margin-top:.5cqw}.gcB.ok b{color:#7CFC9A}.gcB.ok small{color:#7CFC9A}
.gcCh{pointer-events:none;border-radius:2cqw}.gcCh:not(.ok){background:radial-gradient(#0000 40%,#0006 75%)}
.gcCh.ok{box-shadow:0 0 3cqw #7CFC9A88;animation:gcGl 1.6s ease-in-out infinite alternate}@keyframes gcGl{to{box-shadow:0 0 1cqw #7CFC9A44}}
.gcCh i{position:absolute;right:-1cqw;top:-1cqw;width:5cqw;height:5cqw;border-radius:50%;background:#2e7d32;color:#fff;font:900 3.4cqw/5cqw Game,system-ui;text-align:center;font-style:normal;box-shadow:0 0 0 .4cqw #fff}
.gcGo{font-size:6.4cqw;color:#3a1d00;text-shadow:0 .3cqw 0 #fff8;letter-spacing:.3cqw;pointer-events:auto;cursor:pointer}
.gcA{cursor:pointer}

.gcTop{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:10px 0 8px;background:linear-gradient(#070c18 75%,#070c1800)}
.gcTop .cpB{flex:none}
.gcT{flex:1;text-align:center;font:900 22px Game,system-ui;letter-spacing:1.5px;color:#ffe27a;text-shadow:0 2px 0 #6a3a00,0 0 10px #ffb30088;font-style:italic}
.gcN{flex:none;min-width:64px;padding:4px 10px;border-radius:10px;background:#0b1424;box-shadow:inset 0 0 0 2px #e0a82e;font:900 15px Game,system-ui;color:#fff;text-align:center}
.gcSub{text-align:center;font:900 11.5px Game,system-ui;letter-spacing:1.5px;color:#9fd3ff;margin:4px 0 6px}
.gcBar{height:14px;border-radius:8px;background:#0b1424;box-shadow:inset 0 0 0 2px #e0a82e;overflow:hidden;margin:0 6px 12px}.gcBar i{display:block;height:100%;background:linear-gradient(90deg,#9e9e9e,#43c463,#29b6f6,#b04dff,#ffc400,#ff1744)}
.gcRow{position:relative;display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 8px;margin:0 0 9px;padding:9px 12px;border-radius:14px;background:linear-gradient(90deg,var(--c3),#0b1424 70%);box-shadow:inset 0 0 0 2px var(--c),0 3px 0 #000a}
.gcRow .gn{font:900 15px Game,system-ui;color:var(--c);text-shadow:0 1px 0 #000;letter-spacing:.5px}
.gcRow .gk{font:900 14px Game,system-ui;color:#fff;text-align:right}
.gcRow .gb{grid-column:1/-1;font:800 12px Game,system-ui;color:#c9d6e2}.gcRow .gb b{color:#7CFC9A}
.gcRow.ok{box-shadow:inset 0 0 0 2px var(--c),0 0 14px var(--c),0 3px 0 #000a}.gcRow.ok .gk::after{content:' ✓';color:#7CFC9A}
.gcHs{grid-column:1/-1;display:flex;gap:5px;flex-wrap:wrap}
.gcHs img{width:40px;height:40px;border-radius:8px;border:2px solid var(--c);object-fit:cover;background:#000}.gPrevN{grid-column:1/-1;width:100%;text-align:center;font:900 11px Game,system-ui;color:#ffb74d;padding:4px 0}.gPrevT{display:inline-block;background:#5a1d1d;color:#ffd0d0;border:1px solid #ff6b6b;border-radius:6px;padding:1px 8px;font:900 10px Game,system-ui;letter-spacing:1px;margin-bottom:2px}
.gcHs img.no{filter:grayscale(1) brightness(.5) contrast(1.1);opacity:.85;border-color:#4a5260}
.gcTot{margin:12px 4px 0;padding:10px 12px;border-radius:12px;background:#0b1424;box-shadow:inset 0 0 0 2px #ffb300;font:800 12.5px Game,system-ui;color:#ffe9a8;text-align:center}
.gcTot b{color:#7CFC9A}
/*UI3MORE*/
#cpHM{position:absolute;left:50%;top:100%;transform:translate(-50%,4px);z-index:4;display:flex;gap:2px;align-items:center;padding:7px 13px 8px;border:0;background:url(img/shop/hm_box.webp) center/100% 100% no-repeat;filter:drop-shadow(0 3px 4px #000a)}
#cpHM img{display:block;height:34px;width:auto}
#cpHM img.off{filter:grayscale(.85) brightness(.62)}
#cp.hm #cpMap{background:#2a1010!important}#cp.hm #cpPath{filter:saturate(.75) hue-rotate(-18deg) brightness(.85)}
#cp.hm #cpPath .node{filter:hue-rotate(18deg) brightness(1.18) saturate(1.3)}

/* v16-93 (Marius' pictures, PROMPTS_UI8.md): battle windows = img/ui8/win.webp (9-slice), buttons = img/ui8/btn_*_s.webp + gear ornaments, stars = img/ui8/star_*.webp */
.cpBox:not(.winSk):not(.itPop):not(.prepSk):not(.rsSk):not(.wbSk){--k:calc(min(92vw,420px)/700);background:none!important;box-shadow:none!important;border-radius:0!important;border-style:solid!important;border-color:transparent!important;border-width:calc(var(--k)*138) calc(var(--k)*48) calc(var(--k)*70)!important;border-image:url(img/ui8/win.webp) 160 115 120 fill/calc(var(--k)*160) calc(var(--k)*115) calc(var(--k)*120) stretch!important;padding:4px 6px!important;filter:drop-shadow(0 6px 18px #000c)}
.cpGo{--bh:52px;position:relative;background:none!important;box-shadow:none!important;border-radius:0!important;border-style:solid!important;border-color:transparent!important;border-width:0!important;border-image:url(img/ui8/btn_gold_s.webp) 0 100 fill/0 calc(var(--bh)*1.08) stretch!important;color:#2a1600!important;text-shadow:0 1px 0 #fff6}
.cpGo::before,.cpGo::after{content:'';position:absolute;left:50%;width:calc(var(--bh)*1.6);height:calc(var(--bh)*.26);transform:translateX(-50%);background:url(img/ui8/btn_ot.webp) center/100% 100% no-repeat;pointer-events:none}
.cpRow .cpGo::before,.cpRow .cpGo::after,#gBtns .cpGo::before,#gBtns .cpGo::after{display:none}.cpGo::before{top:0}.cpGo::after{bottom:0;background-image:url(img/ui8/btn_ob.webp)}
.cpGo.alt{border-image-source:url(img/ui8/btn_blue_s.webp)!important;color:#fff!important;text-shadow:0 2px 0 #0a1f4d!important}
.cpGo.red{border-image-source:url(img/ui8/btn_red_s.webp)!important;color:#fff!important;text-shadow:0 2px 0 #4a0000!important}
.cpGo.asc{border-image-source:url(img/ui8/btn_blue_s.webp)!important;color:#fff!important;filter:hue-rotate(-25deg) saturate(1.3) brightness(1.1)}
#gBtns .cpGo.tm{border-image-source:url(img/ui8/btn_green_s.webp)!important;background:none!important;color:#062a0a!important}
.cpGo.dis,#gBtns .cpGo.tmo{border-image-source:url(img/ui8/btn_grey_s.webp)!important;background:none!important;color:#cfd8dc!important;text-shadow:0 2px 0 #000!important;filter:none!important}
#gBtns .cpGo{--bh:52px}
.gStr{display:flex;justify-content:center;top:1%!important;gap:0}.gStr img{width:17%;height:auto;margin:0 -1.5%;filter:drop-shadow(0 1px 1px #000)}
.sti{height:1.15em;width:auto;vertical-align:-.22em;margin:0 -.04em}
.gh .lv{position:absolute;right:2px;top:2px;font:900 9px Game,system-ui;color:#e6d2ff;background:#2a0f45e0;border-radius:5px;padding:1px 3px;font-style:normal;z-index:2}.gh .lv.up{background:#1b5e20f0;color:#b9ffc0;box-shadow:0 0 6px #7CFC9A}
/* v16-101: ✕ that stays at the top of every battle window / team screen (no scrolling down to close) */
.stX{position:sticky;top:0;float:right;z-index:6;width:38px;height:38px;margin:-6px -6px 4px 8px;border:2px solid #ffd54a;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff7a6a,#c62828 60%,#6d0f0f);color:#fff;font:900 18px/1 Game,system-ui;box-shadow:0 3px 0 #3a0606,0 0 10px #000;padding:0;cursor:pointer}
#cpTeamBox .tmRow{position:sticky;bottom:-2px;z-index:5;margin:10px -6px -4px;padding:8px 6px 6px;background:linear-gradient(#0a0e1700,#0a0e17 30%)}
#gTeam .tEd{background:linear-gradient(#7dff8a,#2e9d3a)!important;color:#062a0a!important;margin-right:6px}
.cpGo.alt{background:none!important;box-shadow:none!important}
.cpRow .cpGo.nf{white-space:nowrap;font-size:clamp(12px,4vw,16px)!important;padding:0 calc(var(--bh)*.5)!important;letter-spacing:0}
#gBtns .cpGo{font-size:14.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-style:italic}#gHName .gLvC{display:block;margin:5px auto 0;pointer-events:auto;border:2px solid #ffd54a;border-radius:12px;padding:5px 14px;font:900 13px Game,system-ui;color:#fff;background:linear-gradient(#9c4dff,#5a1aa8);box-shadow:0 3px 0 #2a0a55,0 0 10px #000}#gHName .gLvC.rdy{background:linear-gradient(#5ee06c,#1f8a2c);box-shadow:0 3px 0 #0b3a12,0 0 12px #7CFC9A}#gHName .gLvC .tki{height:1.3em;vertical-align:-.35em}
#gBtns .gLvB{flex-basis:100%!important;font-size:17px!important}#gBtns .gLvB.rdy{filter:drop-shadow(0 0 8px #7CFC9A)}
#gHero #gBtns{padding:10px 10px 6px!important}
/* v16-113: hero page – short header (the hero is no longer hidden), ART round button top-right, stats on 2 lines (never cut) */
#gHero #gHName{top:.8%!important;left:20%!important;width:60%!important;background:radial-gradient(ellipse at 50% 40%,#000b,#0000 75%)!important;padding:2px 0!important;line-height:1.12!important;pointer-events:none}
#gHero #gHName b{font:900 15px Game,system-ui!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gHero #gHName small{font:800 10px Game,system-ui!important;white-space:nowrap}#gHero #gHName small img{height:1.25em!important;vertical-align:-.3em}
#gHero #gHName small .sti,#gHero #gHName small img.ascI{height:1.2em!important;width:auto}
#gHero #gHName .gPow{font-size:16px!important;padding:1px 12px!important;margin-top:3px!important;border-radius:11px!important}
#gHero .gArt2{position:absolute;right:2%;top:.8%;width:42px;height:42px;border-radius:12px;border:2px solid #ffd54a;background:linear-gradient(#ffe082,#ff8f00);color:#2a1000;font:900 15px/1 Game,system-ui;padding:0;pointer-events:auto;box-shadow:0 2px 0 #5e3d00,0 0 10px #ff6d00;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#gHero .gArt2 small{font:900 9px Game,system-ui;letter-spacing:.5px}
/* v16-175 (Marius 22 nov): arrows + swipe to go to the next / previous hero without going back */
#gHero .gNav{position:absolute;top:52%;width:40px;height:40px;border-radius:50%;border:2px solid #ffd54a;background:radial-gradient(circle at 50% 35%,#3a4a66,#101826 75%);color:#ffd54a;font:900 22px/1 Game,system-ui;padding:0;pointer-events:auto;box-shadow:0 2px 0 #5e3d00,0 0 10px #000c;display:flex;align-items:center;justify-content:center;z-index:3;opacity:.92}
#gHero .gNav:active{transform:scale(.9)}#gHero .gNav.l{left:24.5%}#gHero .gNav.r{right:24.5%}
#gHero .gNav small{position:absolute;bottom:-15px;left:50%;transform:translateX(-50%);font:900 9px Game,system-ui;color:#fff;text-shadow:0 1px 2px #000;white-space:nowrap}
#gHeroCv.slL{animation:gSlL .22s ease-out}#gHeroCv.slR{animation:gSlR .22s ease-out}
@keyframes gSlL{from{transform:translateX(40px);opacity:.2}to{transform:none;opacity:1}}@keyframes gSlR{from{transform:translateX(-40px);opacity:.2}to{transform:none;opacity:1}}
#gHero #gStats{gap:0 12px!important}
#gHero #gStats>div{flex-wrap:wrap!important;white-space:nowrap;min-width:0;gap:0 6px!important;padding:2px 0!important;align-content:center}
#gHero #gStats>div>span{flex:1 0 100%!important;font-size:11px!important;color:#c9d7ea!important;line-height:1.2}
#gHero #gStats>div>b{font-size:15px!important;padding-left:1.4em;line-height:1.2}
#gHero #gStats>div>em{font-size:12px!important;min-width:0!important;margin-left:auto;line-height:1.2}
.lvW{text-align:center}.lvW .lvN{font:900 26px Game,system-ui;color:#e2c6ff;text-shadow:0 2px 0 #000}.lvW .lvN small{font-size:14px;color:#a993c4}
.lvBar{height:10px;border-radius:6px;background:#1a1028;box-shadow:inset 0 0 0 1px #6a3fa0;margin:6px 8px;overflow:hidden}.lvBar i{display:block;height:100%;background:linear-gradient(90deg,#9d4edd,#e0aaff)}
.lvE{font:800 14px Game,system-ui;color:#fff;margin:4px 0}.lvE .tki{height:1.35em;vertical-align:-.35em}
.lvG{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:6px;margin:8px 0}.lvG button{padding:9px 2px!important;font-size:13px!important}.lvG button small{display:block;font-size:10px;opacity:.85}
.lvA{margin:8px 0;padding:8px;border-radius:10px;background:linear-gradient(#3a1d5c,#1b0e2c);box-shadow:inset 0 0 0 1.5px #c77dff;font:700 12px Game,system-ui;color:#eadcff}.lvA b{color:#ffd54a}
/* v16-93 GEAR GUIDE (Marius: "o mică pagină cu poze ca să se vadă ușor cum ai echipament după Mythic") */
.gGd{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-left:8px;border-radius:50%;border:2px solid #2ef3ff;background:#04303a;color:#2ef3ff;font:900 13px/1 Game,system-ui;vertical-align:middle;box-shadow:0 0 8px #2ef3ff88;animation:gGdP 1.6s ease-in-out infinite}@keyframes gGdP{50%{box-shadow:0 0 2px #2ef3ff44}}
.gdW h2{margin:0}.gdW .sub{margin-bottom:6px}
.gdS{margin:10px 0 4px;padding:8px 8px 10px;border-radius:12px;background:linear-gradient(#0f1d33cc,#08101dcc);box-shadow:inset 0 0 0 1px #ffffff14}
.gdH{display:flex;align-items:center;gap:6px;font:900 13px/1.1 Game,system-ui;color:#ffd54a;letter-spacing:1px;text-shadow:0 1px 0 #000;margin-bottom:7px}.gdH i{font-style:normal;display:inline-flex;width:22px;height:22px;border-radius:50%;align-items:center;justify-content:center;background:#ffd54a;color:#2a1600;flex:none}
.gdG{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 3%;align-items:end}.gdG>div{width:22%}.gdG .gi{width:100%}.gdG b{display:block;font:900 9.5px/1.1 Game,system-ui;text-align:center;margin-top:2px;text-shadow:0 1px 0 #000;white-space:nowrap;overflow:hidden}
.gdG .gi.asc{animation:gdAsc 1.4s ease-in-out infinite alternate}@keyframes gdAsc{to{filter:drop-shadow(0 0 7px #2ef3ff)}}
.gdEq{display:flex;align-items:center;justify-content:center;gap:4px}.gdEq .gi{width:27%;flex:none}.gdEq em{font:900 26px/1 Game,system-ui;color:#fff;font-style:normal;text-shadow:0 2px 0 #000;flex:none}.gdEq em.to{color:#2ef3ff}.gdEq em.vs{display:flex;flex-direction:column;align-items:center;color:#ffd54a;font-size:30px}.gdEq em.vs small{font:800 9px/1.1 Game,system-ui;color:#fff;margin-top:2px;letter-spacing:.3px}
.ascI{height:1.45em;width:auto;vertical-align:-.4em;filter:drop-shadow(0 1px 2px #000)}
.gdL{display:grid;grid-template-columns:auto 1fr auto;gap:3px 6px;padding:0 2px;align-items:center;font:800 12px Game,system-ui;color:#cfe0f2;margin-top:6px}.gdL span{white-space:nowrap}.gdL b{color:#7CFC9A}.gdL .sti{height:1.25em}
.gdC{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:7px}.gdC span{padding:4px 8px;border-radius:999px;background:#04303a;box-shadow:inset 0 0 0 1px #2ef3ff88;font:800 11px Game,system-ui;color:#c9fbff}.gdC span b{color:#fff}
.gdT{font:700 12px/1.4 Game,system-ui;color:#cfe0f2;text-align:center;margin-top:6px}.gdT b{color:#ffd54a}
`;document.head.appendChild(css3);
{const c=document.createElement('style');c.textContent=`/* v16-451 TEST: HEROES page rework – fewer things on each card, compact boxes */
#cpGear.hv2 .gSumRow,#cpGear.hv2 .gSumRow2,#cpGear.hv2 #gTeam{display:none!important} /* v16-452 (Marius): no SUMMON/BAG/COLLECTION row and no BATTLE TEAM box here – summon page, team screen (AUTO BEST) and Collection have them */
#cpGear.hv2 #gLink{margin-top:10px!important}
#cpGear.hv2 #gBody .gSumRow .gsGo.col{aspect-ratio:300/181!important;width:auto!important;margin:0!important;padding:11% 6% 12%!important;background:url(img/ui10/hs_btn_bag.webp) center/100% 100% no-repeat!important;flex-direction:column;gap:0;font:400 11px/1.05 Lilita,Game,system-ui!important;letter-spacing:.3px;color:#fff!important;text-shadow:0 2px 0 #000}
#cpGear.hv2 #gBody .gSumRow .gsGo.col img{height:20px!important;width:auto;margin:-2px 0 1px!important}#cpGear.hv2 #gBody .gSumRow .gsGo.col span{font-size:10px!important;color:#ffe082!important}
#cpGear.hv2 #gTeam{padding:7px 8px 7px;margin:8px 10px 4px}
#cpGear.hv2 #gTeam .gtH{margin:0 2px 4px;font-size:13px}
#cpGear.hv2 #gTeam .gtP{margin-top:0;font-size:15px}
#cpGear.hv2 #gTeam .gtR{margin-top:5px;padding:4px 8px;cursor:pointer}
#cpGear.hv2 #gTeam .gtR .gtRt{flex:1;flex-direction:row;flex-wrap:wrap;column-gap:5px;align-items:baseline}#cpGear.hv2 #gTeam .gtRt b,#cpGear.hv2 #gTeam .gtRt em{white-space:nowrap;font-size:11.5px}#cpGear.hv2 #gTeam .gtRi img{width:24px;height:24px}#cpGear.hv2 #gTeam .gtR u{flex:none;width:18px;height:18px;border-radius:50%;background:#ffffff22;color:#ffe082;font:900 11px/18px Game,system-ui;text-align:center;text-decoration:none}
#cpGear.hv2 #gLink{margin:0 10px}#cpGear.hv2 .lkBox{padding:6px 10px;cursor:pointer}#cpGear.hv2 .lkC,#cpGear.hv2 .lkT{display:none}
#cpGear.hv2 .lkH b{font-size:12.5px;white-space:nowrap;flex:none}#cpGear.hv2 .lkH span{font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#cpGear.hv2 #gHeroes{gap:8px}
#cpGear.hv2 #gHeroes .gh>img:first-child{height:100%;position:absolute;inset:0}
#cpGear.hv2 #gHeroes .gh>img.rr{left:3px;right:auto;top:3px;width:22px!important;height:22px!important}
#cpGear.hv2 #gHeroes .gh i{left:3px;top:auto;bottom:31px;font:900 8px/15px Game,system-ui;width:15px;height:15px;padding:0;text-align:center;border-radius:50%;box-shadow:0 0 0 1px #2a1000,0 0 5px #ffb300;background:linear-gradient(#fff1a8,#ffb300);color:#2a1000;letter-spacing:.3px;z-index:3}
#cpGear.hv2 #gHeroes .gh i{width:19px;height:19px;background:none;box-shadow:none;border-radius:0;filter:drop-shadow(0 1px 2px #000)}#cpGear.hv2 #gHeroes .gh i img{width:100%!important;height:100%!important;vertical-align:top!important} /* v16-481: green check = 'in the team' (Marius: crossed wrenches looked like the WARRIOR role icon) */
#cpGear.hv2 #gHeroes .gh.tm{box-shadow:0 0 0 2px #ffd54a,0 0 12px #ffb30099}
#cpGear.hv2 #gHeroes .gh.on{box-shadow:0 0 0 2.5px #fff,0 0 16px #ffb300}
#cpGear.hv2 #gHeroes .gh .lv{left:auto;right:3px;top:3px;bottom:auto;font-size:9px!important;line-height:13px;background:#000b;white-space:nowrap;max-width:none}
#cpGear.hv2 #gHeroes .gh .lv.lk{color:#7fdcff}#cpGear.hv2 #gHeroes .gh .lv.up{background:#1b5e20f0;color:#b9ffc0}
#cpGear.hv2 #gHeroes .gh .rdt{top:21px!important;right:3px!important}
#cpGear.hv2 #gHeroes .gh .st{display:none!important;/* v16-478 (Marius 6 dec: „dai delete”): no AWK V badge over the face – the hero page shows it */right:3px;bottom:31px;font-size:9px;line-height:13px;background:#000b;white-space:nowrap}
#cpGear.hv2 #gHeroes .gh .pw{bottom:14px;font-size:10px;background:none}
#cpGear.hv2 #gHeroes .gh span{font-size:10px!important;padding:2px 1px 3px;background:none}
#cpGear.hv2 #gHeroes .gh::after{content:'';position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(#0000,#000d 55%,#000);pointer-events:none}
#cpGear.hv2 #gHeroes .gh>*:not(img:first-child){z-index:2}
`;document.head.appendChild(c);}

const GTKI0='<img src="img/gticket.webp" style="height:1.2em;vertical-align:-.28em">';
const root=document.createElement('div');root.id='cp';
root.innerHTML=`
<div id="cpMap"><div id="cpTop"><img id="cpLogo" src="img/ui/t_logo.webp" alt=""><div class="tr1"><button class="cpB" id="cpBack">↩</button><div id="cpTitle"><b id="cpT1"></b><small id="cpT2"></small></div><button class="cpB gb" id="cpGearB"></button><button class="cpB gb gsb" id="cpGSB"></button><div id="cpTk">🎟 0</div></div>
<div id="cpChap"><button class="chA" id="cpPrev">‹</button><div id="cpChN"></div><button class="chA" id="cpNext">›</button></div></div>
<div id="cpPath"><canvas id="cpPathCv"></canvas></div></div>
<div id="cpCard"><div class="cpBox" id="cpCardBox"></div></div>
<div id="cpTeam"><div class="cpBox" id="cpTeamBox"></div></div>
<div id="bt"><canvas id="btcv"></canvas></div>
<div id="cpRes"><div class="cpBox" id="cpResBox"></div></div>
<div id="cpGear" class="skP sk-heroes"><div class="skBg"></div>
<div class="skH"><img class="hi" src="img/ui2/heroes_h.webp" alt=""><canvas id="gPedCv"></canvas><div id="gPeds"></div><div class="gTop2"><button class="cpB" data-g="back">↩</button><img class="gTi" src="img/ui/t_heroes.webp" alt="HEROES"><div id="gMoney"></div></div></div>
<div class="skB" id="gBody"><div class="gSumRow"><button class="gsGo hs" id="gHSB" data-g="hsum"></button><button class="gsGo" id="gGSB"></button><button class="gsGo bag" data-g="bag"><img src="img/ui2/i_scrap.webp" alt=""><b>BAG</b><span id="gBagS"></span></button></div><div class="gSumRow2"><button class="gsGo col" data-g="coll"><img src="img/ui3/g_book.webp" alt=""><b>HERO COLLECTION</b><span id="gColS"></span></button></div>
<div id="gTeam"></div><div id="gLink"></div><div class="gSecH">ALL HEROES <span id="gCnt"></span><span class="gSort" id="gSort"></span></div><div id="gFlt"></div><div id="gHeroes"></div></div>
<div id="gHero" class="gPg"><div class="skBg" style="background-image:url(img/ui2/equip_f.webp)"></div><div class="eqW"><img class="hi" src="img/ui2/equip_f.webp" alt=""><canvas id="gHeroCv"></canvas><div id="gHName"></div><div id="gMain"></div><div id="gStats"></div><button class="cpB gBk" data-g="hback">↩</button><button class="gNav l" id="gNavL" data-g="hprev">❮</button><button class="gNav r" id="gNavR" data-g="hnext">❯<small id="gNavC"></small></button></div><div id="gInfo"></div><div id="gBtns"></div></div>
<div id="gBag" class="skP sk-bag"><div class="skBg"></div><div class="skH"><img class="hi" src="img/ui2/bag_h.webp" alt=""><div id="gFil"></div><button class="cpB gBk" data-g="bback">↩</button><div id="gBagFor"></div></div><div class="skB" id="gInv"></div><div class="gBagBar"><span id="gBagN"></span><button data-g="salvP"><img src="img/ui2/i_scrap.webp" alt="">SALVAGE</button></div></div>
<div id="gSalv" class="gPg"><div class="skBg" style="background-image:url(img/ui2/salvage_f.webp)"></div><div class="eqW sv"><img class="hi" src="img/ui2/salvage_f.webp" alt=""><button class="cpB gBk" data-g="sback">↩</button><div id="svSlots"></div><div id="svInfo"></div><button id="svGo" data-g="salvGo"></button></div><div id="svHelp"></div></div>
<div id="gColl" class="gPg"><div class="skBg"></div><div class="gcW" id="gcW"></div></div>
<div id="gSum"><div id="gsBox"></div></div>
<div id="tw"><div id="twBox"></div></div>
<div id="cpPop"><div class="cpBox" id="cpPopBox"></div></div>`;
document.body.appendChild(root);

// ---------------------------------------------------------------- data
// roles come from the mechanic's specialization
const ROLE={
 engine:{n:'Bruiser',ic:'⚙️',hp:1450,atk:72,def:30,mv:78,rng:34,as:1.15,crit:.08,sk:'PISTON SLAM',skd:'Leaps into the biggest group: 220% damage, stun 1.2s, taunts enemies and gains a shield.'},
 tuning:{n:'Racer',ic:'🏁',hp:1100,atk:96,def:20,mv:118,rng:30,as:.72,crit:.25,sk:'NITRO DASH',skd:'Dashes through every enemy in its lane with blue fire: 260% damage, always critical.'},
 inspect:{n:'Scanner',ic:'🔍',hp:760,atk:84,def:10,mv:80,rng:225,as:1.2,crit:.1,sk:'FULL DIAGNOSTIC',skd:'A scan wave marks all enemies: 120% damage and they take +35% damage for 7s.'},
 service:{n:'Medic',ic:'🔧',hp:820,atk:56,def:12,mv:80,rng:185,as:1.3,crit:.06,sk:'OIL CHANGE',skd:'Heals all mechanics for 32% of their HP + 12% more over 4s. Every 3rd hit heals the weakest ally.'},
 paint:{n:'Sprayer',ic:'🎨',hp:790,atk:68,def:11,mv:80,rng:175,as:1.0,crit:.1,sk:'COLOR STORM',skd:'Paint bomb on the biggest group: 180% damage, 50% slow and burning paint for 4s.'},
 elec:{n:'Shocker',ic:'⚡',hp:730,atk:90,def:10,mv:80,rng:205,as:1.25,crit:.1,sk:'OVERVOLT',skd:'Chain lightning jumps 6 times: 200% damage and stun 1.5s.'},
 all:{n:'Legend',ic:'🌟',hp:1350,atk:112,def:26,mv:92,rng:42,as:.9,crit:.15,sk:'TORQUE STORM',skd:'Giant gears rain on every enemy: 300% damage. All mechanics +30% attack for 6s.'},
 crew:{n:'Crew',ic:'🔩',hp:700,atk:50,def:8,mv:84,rng:30,as:1.1,crit:.06,sk:'WRENCH THROW',skd:'Throws a spinning wrench: 250% damage.'}};
const GMUL=[1,1.68,2.82,4.74,8,6.44]; // v16-223 (Marius 23 nov): every grade +0 > the grade below at max (Common +50 1.6 < Uncommon 1.68 · Uncommon +50 2.69 < Rare 2.82 · Rare +50 4.51 < Epic 4.74 · Epic +50 7.58 < Legendary 8 · Legendary +10 15.6 < Mythic 16.4) // v16-161 (Marius): Mythic +15% (5.6 → 6.44)
 // v16-134 (Marius: bigger gaps between grades): was [1,1.32,1.75,2.3,3.4,4.4] – ~×1.4 per grade; monsters follow with GK(i) // v16-40: Legendary 3.0→3.4, Mythic 3.9→4.4 (a new Legendary now beats an Uncommon +50)
// v16-14: unique skills (each Legendary / Mythic has its own skill; the others still use their class skill)
const HSK={
 m4_0:{sk:'IRON QUAKE',skd:'Smashes the ground: a wall of rocks rolls through ALL enemies – 230% damage and stun 1.6s. Gains a 30% shield and taunts enemies.'},
 m4_1:{sk:'MIRACLE SHIFT',skd:'Holy light heals all mechanics for 35% HP (+15% over 4s) and REVIVES one K.O. mechanic with 40% HP (once per battle). Team: −20% damage taken for 6s.'},
 m4_2:{sk:'DIAMOND VORTEX',skd:'A paint-and-diamond tornado on the biggest group: 210% damage, then crystal freeze – frozen 2.2s and they take +35% damage for 4s.'},
 m4_3:{sk:'THUNDERSTORM',skd:'Storm cloud over the enemies: 8 lightning strikes of 150% damage, each stuns 1s. Team: +25% attack speed for 6s.'},
 m4_4:{sk:'TIME WARP',skd:'The All-Seeing Eye bends time: all enemies take 180% damage, are slowed 50% and marked (+35% damage) for 6s. Team: +40% attack speed for 6s.'},
 m4_5:{sk:'INFERNO DASH',skd:'Rocket-kick dash through every enemy in its lane: 280% damage, always critical, and they burn for 4s.'},
 m5_0:{sk:'GEAR APOCALYPSE',skd:'Flaming gears crash on every enemy: 320% damage + a giant gear on the biggest group (150%). Then MOLTEN CROWN: every hit enemy burns for 4s and takes +15% damage. Team: +30% attack and −20% damage taken for 8s.'},
 m5_1:{sk:'OVERDRIVE',skd:'Full throttle: blasts through ALL enemies – 300% damage, always critical, they are STUNNED for 2s, then ARMOR BREAK: they burn and lose 30% DEF for 5s. Team: +30% attack speed and +15% crit for 6s.'},
 m5_2:{sk:'REBIRTH FLAME',skd:'Solar fire erupts beneath enemies: 200% damage to ALL, they burn for 4s. Heals all mechanics 35% + 15% over 4s, team −20% damage taken for 6s. Once per battle it brings back ALL fallen mechanics with 40% HP.'},
 m5_3:{sk:'IRON FORTRESS',skd:'A giant energy shield crashes on the biggest group: 180% damage, stun 1.5s and SHIELD STUN: they deal −20% damage for 4s. Goliath taunts ALL enemies for 6s with a shield of 60% HP; every mechanic gets a shield of 25% HP and −20% damage taken for 6s.'},
 m5_4:{sk:'STARFIRE RAIN',skd:'A rain of electric spark-plug arrows falls on the biggest group: 240% damage, slow 50% for 3s and they are MARKED (+35% damage taken) for 6s. Long range.'},
 m5_6:{sk:'RAINBOW TEMPEST',skd:'A tornado of magic rainbow paint falls on the biggest group: 260% damage, slow 50% for 4s and the painted enemies deal −30% damage for 5s. Long range.'},
 m5_8:{sk:'EXHAUST PHANTOM',skd:'Shade vanishes in black exhaust smoke, appears behind the weakest enemy and strikes with a red X: 380% damage, always critical (120% around), then PHANTOM HAUNT: they are slowed for 3s. Kit: every attack = 3 quick hits, 30% evade, after an evade his next hit is a sure critical (SHADOW STEP).'},
 m5_9:{sk:'AIRBAG SLAM',skd:'Anvil jumps and slams his car-door shield into the ground: the airbag bursts and a crash-test shockwave hits ALL enemies – 150% damage and stun 2s (CRASH DAZED). He taunts ALL enemies for 4s with a shield of 50% HP.'},
 m5_11:{sk:'REDLINE SLASH',skd:'Ronin revs the turbo of his exhaust blade into the red zone and cuts one giant slash of fire through the enemy lines – 230% damage to every enemy and BURN for 4s.'},
 m5_10:{sk:'SHORT CIRCUIT',skd:'Kilowatt slams his clamp fists into the ground: a lightning dome bursts around him – 280% damage to every enemy close to him, stun 1.5s and he TAUNTS them for 4s. OVERLOAD: all the damage he took since his last ultimate charges the battery – up to +100% damage. His STATIC ARMOR is recharged to 30% HP. Kit: TANK – STATIC ARMOR = a battery shield of 15% HP at the start of every wave, enemies that hit him up close get a 40% shock back.'},
 m5_7:{sk:'PIT STOP',skd:'A racing ambulance drives through the team: heals every hero 25% HP, gives a shield of 15% HP and +20% ultimate energy to the others. Long range healer.'},
 m5_5:{sk:'OVERDRIVE RAILSHOT',skd:'The hawk drone marks the strongest enemy, then a giant railgun beam: 550% damage to it (always critical) and 160% to every enemy in its lane. Then LOCK-ON: every hit on it is critical for 4s. Long range.'}};
// v16-17: unique skills for Common → Epic, made from what each hero does in his sprite sheet. p = numbers used by the class skill code
const SKP={
 // Bruisers (jump + ground slam)
 m0_2:{sk:'WRENCH CRUSHER',skd:'Jumps and smashes the giant wrench down: 260% damage in a small area, stun 1.4s. Gains a 25% shield and taunts.',p:{mult:2.6,rad:80,stun:1.4,col:'#ffab00'}},
 m0_3:{sk:'OIL SLICK SMASH',skd:'Hammer jump into the biggest group: 200% damage, stun 1s and spilled oil slows them 50% for 4s. Shield + taunt.',p:{mult:2,stun:1,slow:4,col:'#a1887f'}},
 m1_0:{sk:'GEAR BREAKER',skd:'Leaps with her wrench and cracks the ground: 230% damage, stuns enemies 1.2s. Shield + taunt.',p:{mult:2.3,push:60,col:'#b2ff59'}},
 m1_1:{sk:'PISTON FURY',skd:'Dumbbell jump slam: 220% damage, stun 1.2s. Then he goes wild: +30% attack and +30% attack speed for 6s. Shield + taunt.',p:{mult:2.2,rage:6,col:'#76ff03'}},
 m2_0:{sk:'DIESEL CLOUD',skd:'Belly-flop into the enemies: 230% damage, stun 1.2s. Black diesel smoke weakens them: they deal −30% damage for 5s. Shield + taunt.',p:{mult:2.3,weak:5,col:'#90a4ae'}},
 m2_1:{sk:'CLUTCH SLAM',skd:'Smashes the clutch disc down: 240% damage and a long stun of 2s. Gains a big 40% shield and taunts.',p:{mult:2.4,stun:2,shield:.4,col:'#40c4ff'}},
 m3_0:{sk:'ENGINE DROP',skd:'Lifts a whole engine block and drops it: 280% damage in a big area, toxic fumes burn 4s and weaken enemies (−30% damage). Shield + taunt.',p:{mult:2.8,rad:110,burn:1,weak:4,col:'#d05cff'}},
 // Racers (dash)
 m0_9:{sk:'REV & RETURN',skd:'Dashes through his lane (220%, always critical) and hits everyone AGAIN on the way back (90%).',p:{mult:2.2,back:.9,col:'#40c4ff'}},
 m1_8:{sk:'GRINDER RUSH',skd:'Dashes with the angle grinder: 240% damage, always critical. Sparks mark enemies: +35% damage taken for 5s.',p:{mult:2.4,mark:5,col:'#ffd54a'}},
 m2_7:{sk:'TURBO BOOST',skd:'Turbo dash through her lane: 260%, always critical. The whole team gets +25% attack speed for 5s.',p:{mult:2.6,aspd:5,col:'#40c4ff'}},
 m3_5:{sk:'NEON SPIN',skd:'Spinning neon dash that hits a WIDE path: 240%, always critical, enemies slowed 50% for 3s.',p:{mult:2.4,band:.38,slow:3,col:'#ff4fd8'}},
 m3_6:{sk:'NITRO ROCKET',skd:'Rides a nitro rocket through her lane: 260%, always critical, and every hit explodes on the enemies around (60%).',p:{mult:2.6,splash:.6,col:'#d05cff'}},
 // Medics (heal)
 m0_0:{sk:'FIRST AID KIT',skd:'Heals all mechanics 30% (+10% over 4s) and removes stun from everyone.',p:{heal:.3,hot:.1,cleanse:1,col:'#69f0ae'}},
 m0_1:{sk:'FRESH OIL',skd:'Heals all mechanics 25% (+10% over 4s). Fresh oil: team +30% attack for 5s.',p:{heal:.25,hot:.1,atk:5,col:'#b2ff59'}},
 m1_2:{sk:'SLOW-DRIP OIL',skd:'Heals all mechanics 15% now and a big 36% more over 6s.',p:{heal:.15,hot:.36,hotT:6,col:'#76ff03'}},
 m1_3:{sk:'LIFT & PATCH',skd:'Heals all mechanics 20% (+10% over 4s) and the weakest one gets +45% extra.',p:{heal:.2,hot:.1,low:.45,col:'#b2ff59'}},
 m2_2:{sk:'BRAKE PADS',skd:'Heals all mechanics 30% (+10% over 4s). Team takes −20% damage for 6s.',p:{heal:.3,hot:.1,def:6,col:'#69f0ae'}},
 m3_1:{sk:'TOOLBOX FORTRESS',skd:'Slams down his toolbox: heals all mechanics 15% and gives everyone a shield of 30% HP.',p:{heal:.15,hot:0,shield:.3,col:'#b388ff'}},
 // Sprayers (bomb)
 m0_4:{sk:'COLOR SPLASH',skd:'Big paint bomb: 170% damage in a wide area, enemies slowed 50% for 5s, burning paint on the ground.',p:{mult:1.7,rad:115,slow:5,puddle:1}},
 m0_5:{sk:'DENT BLAST',skd:'Heavy paint bomb: 230% damage in a small area and stuns 0.8s.',p:{mult:2.3,rad:85,push:40,stun:.8}},
 m1_4:{sk:'ACID BATH',skd:'Acid bomb: 150% damage, acid burns 4s and weakens enemies (−30% damage) for 4s.',p:{mult:1.5,burn:1,weak:4,pal:['#76ff03','#c6ff00','#b2ff59']}},
 m1_5:{sk:'TOXIC GLOSS',skd:'Purple toxic bomb: 170% damage, marks enemies (+35% damage taken) for 6s and slows them 3s.',p:{mult:1.7,mark:6,slow:3,pal:['#d05cff','#e040fb','#7c4dff']}},
 m2_3:{sk:'PRESSURE WASH',skd:'Water bomb: 190% damage, the blast stuns enemies 1.2s.',p:{mult:1.9,stun:1.2,push:50,pal:['#29b6f6','#80d8ff','#e1f5fe']}},
 m3_2:{sk:'GLOSS WAVE',skd:'A purple gloss wave sweeps the WHOLE field: 160% damage to every enemy, slowed 50% and marked (+35% damage) for 4s.',p:{wave:1,mult:1.6,slow:4,mark:4,col:'#e040fb'}},
 // v16-364: new LEGENDARY heroes (class skills, Marius: small skill, no wow)
 m4_6:{sk:'WELD WALL',skd:'Rivet jumps and welds his shield into the ground: 260% damage, stun 1.6s. He gains a 45% HP shield and taunts the enemies.',p:{mult:2.6,stun:1.6,shield:.45,col:'#ff9100'}},
 m4_7:{sk:'BLAZE CUT',skd:'Kael dashes through his lane with the burning wrench-blade: 290% damage, always critical, and every hit explodes on the enemies around (70%).',p:{mult:2.9,splash:.7,col:'#ff6d00'}},
 m4_8:{sk:'NAIL STORM',skd:'Spark locks onto the strongest enemy and fires a storm of glowing nails: 500% damage, always critical, marked for 6s. Long range.',p:{snipe:1,mult:5,col:'#18ffff'}},
 m4_9:{sk:'NITRO BURST',skd:'Mira throws a nitro flask on the biggest group: 250% damage in a wide area and blue fire burns them for 4s. Long range.',p:{mult:2.5,rad:110,burn:1,pal:['#2979ff','#80d8ff','#b388ff']}},
 m4_10:{sk:'GREEN FLAG',skd:'Lena waves the green flag: heals all mechanics 30% (+10% over 4s) and the team gets +30% attack for 5s.',p:{heal:.3,hot:.1,atk:5,col:'#69f0ae'}},
 // Shockers (lightning)
 m0_6:{sk:'SPARK CHAIN',skd:'Lightning jumps 5 times: 200% damage, stun 1.2s.',p:{jumps:5,mult:2,stun:1.2}},
 m1_6:{sk:'GREEN SURGE',skd:'A long green chain that jumps 9 times: 140% damage, stun 0.8s.',p:{jumps:9,mult:1.4,stun:.8}},
 m2_4:{sk:'STATIC FIELD',skd:'Electrifies the ground under ALL enemies: 150% damage and stun 1.6s to everyone.',p:{allz:1,mult:1.5,stun:1.6}},
 m2_5:{sk:'LIVE WIRE',skd:'Heavy current that jumps 4 times without getting weaker: 270% damage, stun 1.5s.',p:{jumps:4,mult:2.7,stun:1.5,decay:1}},
 m3_3:{sk:'TESLA COIL',skd:'Places his Tesla coil: for 4s it zaps a random enemy every 0.4s (80% damage, stun 0.5s).',p:{coil:1}},
 // Scanners (scan / beam)
 m0_7:{sk:'ENGINE CHECK',skd:'A strong scan wave: 180% damage to every enemy and marks them (+35% damage taken) for 7s.',p:{mult:1.8,mark:7,col:'#64ffda'}},
 m0_8:{sk:'WEAK SPOT DATA',skd:'Scan wave: 150% damage, marks enemies 6s and the team gets +15% critical chance for 5s.',p:{mult:1.5,mark:6,crit:5,col:'#40c4ff'}},
 m1_7:{sk:'SCAN PULSE',skd:'Cold scan pulse: 160% damage, marks enemies 6s and slows them 50% for 3s.',p:{mult:1.6,mark:6,slow:3,col:'#80d8ff'}},
 m2_6:{sk:'TARGET LOCK',skd:'Red targeting scan: 160% damage, marks enemies 7s and the team gets +30% attack for 5s.',p:{mult:1.6,mark:7,atk:5,col:'#ff5252'}},
 m3_4:{sk:'HEADSHOT',skd:'Locks onto the strongest enemy and fires a huge sniper beam: 450% damage, always critical, marked 6s.',p:{snipe:1,col:'#e040fb'}}};
for(const k in SKP)HSK[k]={sk:SKP[k].sk,skd:SKP[k].skd};
const skp=u=>u&&u.h&&SKP[u.h.id]?SKP[u.h.id].p:{};
const hexA=(c,a)=>{const n=parseInt(c.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')';};
const skOf=h=>h&&!h.crew&&HSK[h.id]||ROLE[h?(h.crew?'crew':(h.sp||'all')):'all'];
// v16-46: PASSIVE skills – work on their own in battle. Common/Uncommon/Rare = 1 passive, Epic/Legendary/Mythic = 2. Numbers grow with the grade.
const PASV={
 engine:[{n:'IRON SKIN',ic:'🛡️',v:[8,10,12,14,17,20],d:v=>`Takes −${v}% damage from every hit.`},
         {n:'LAST STAND',ic:'💢',v:[0,0,0,25,30,35],d:v=>`Once per battle, under 35% HP: gains a shield of ${v}% HP and taunts enemies for 3s.`}],
 tuning:[{n:'ADRENALINE',ic:'🔥',v:[15,18,21,25,30,35],d:v=>`Every enemy he knocks out: +${v}% attack speed for 4s.`},
         {n:'QUICK STEP',ic:'💨',v:[0,0,0,12,15,18],d:v=>`${v}% chance to dodge an enemy hit.`}],
 service:[{n:'FIELD CARE',ic:'💚',v:[4,5,6,7,8,10],d:v=>`Every 6s heals the weakest mechanic for ${v}% of his HP.`},
          {n:'EMERGENCY KIT',ic:'🚑',v:[0,0,0,18,22,26],d:v=>`When a mechanic drops under 30% HP: instant heal of ${v}% HP (15s cooldown).`}],
 paint:[{n:'STICKY PAINT',ic:'🎨',v:[1,1.2,1.5,1.8,2.1,2.5],d:v=>`Every shot slows the enemy 50% for ${v}s.`},
        {n:'THINNER',ic:'🧪',v:[0,0,0,15,20,25],d:v=>`+${v}% damage to slowed enemies.`}],
 elec:[{n:'STATIC',ic:'⚡',v:[20,24,28,33,39,45],d:v=>`${v}% chance that a shot jumps to a second enemy (60% damage).`},
       {n:'SHORT CIRCUIT',ic:'💫',v:[0,0,0,10,14,18],d:v=>`${v}% chance that a shot stuns the enemy 0.6s.`}],
 inspect:[{n:'WEAK SPOT',ic:'🎯',v:[5,5,4,4,3,3],d:v=>`Every ${v}${v===3?'rd':'th'} shot marks the target for 3s (+35% damage taken).`},
          {n:'PRECISION',ic:'🔍',v:[0,0,0,15,20,25],d:v=>`+${v}% damage to marked enemies.`}],
 all:[{n:'LEADER',ic:'👑',v:[4,5,6,7,8,10],d:v=>`All mechanics deal +${v}% damage while this hero stands.`},
      {n:'SECOND WIND',ic:'❤️',v:[0,0,0,2,2.5,3],d:v=>`Under 50% HP: regenerates ${v}% HP every second.`}]};
// v16-304 (Marius 25 nov, choice B): MYTHIC heroes get the 2 passives of THEIR CLASS (MYTH_CLS: Nova → Scanner WEAK SPOT + PRECISION …), no more LEADER / SECOND WIND
const pasCls=h=>!h||h.crew?'crew':h.gr===5&&typeof MYTH_CLS!=='undefined'&&MYTH_CLS[h.id]?MYTH_CLS[h.id]:roleOf(h);
const pasN=h=>!h||h.crew||!PASV[pasCls(h)]?0:h.gr>=3?2:1;
function pasOf(h){const n=pasN(h),o=[];for(let i=0;i<n;i++){const p=PASV[pasCls(h)][i];o.push({n:p.n,ic:p.ic,d:p.d(p.v[h.gr])});}return o;}
// in battle: pv(u,'engine',0) → the number of that passive if this unit has it, else 0
const pv=(u,role,i)=>u&&u.hero&&(u.pr||u.role)===role&&u.pn>i?PASV[role][i].v[u.h.gr]:0;
// v16-210 (Marius 23 nov): MYTHIC TALENTS – one unique passive per Mythic battle hero, unlocked in 3 phases on the way to Lv 400
// (I at Lv 320, II at Lv 360, III at Lv 400 – no extra price: the levels already cost Mythic Core). Numbers only, existing effects.
const TAL={m5_0:{n:'OVERLOAD CROWN',v:[.5,.65,.8],d:v=>'Every 4th attack the lightning jumps to 2 more monsters ('+Math.round(v*100)+'% damage).'},
 m5_1:{n:'REDLINE RUSH',v:[.3,.4,.5],d:v=>'First 6 s of every wave: +'+Math.round(v*100)+'% attack speed.'},
 m5_2:{n:'SECOND IGNITION',v:[.4,.55,.7],d:v=>'Once per battle, when Ignis falls he is reborn with '+Math.round(v*100)+'% HP.'},
 m5_3:{n:'IRON WALL',v:[.1,.15,.2],d:v=>'At the start of every wave the whole team gets a shield of '+Math.round(v*100)+'% of Goliath\'s HP.'},
 m5_4:{n:'STAR MARK',v:[.15,.2,.25],d:v=>'The monster Nova hits takes +'+Math.round(v*100)+'% damage from the whole team for 4 s.'},
 m5_6:{n:'WET PAINT',v:[.2,.25,.3],d:v=>'Every monster Chroma hits is soaked in paint: −'+Math.round(v*100)+'% attack speed for 4 s.'},
 m5_8:{n:'EXECUTION',v:[.3,.45,.6],d:v=>'Shade deals +'+Math.round(v*100)+'% damage to enemies below 30% HP.'},
 m5_9:{n:'CRUMPLE ZONE',v:[.15,.2,.25],d:v=>'Anvil takes −'+Math.round(v*100)+'% damage while his shield is up.'},
 m5_7:{n:'FIRST AID',v:[.1,.15,.2],d:v=>'Doc Volta\'s heals are +'+Math.round(v*100)+'% stronger. Phase II: the healed hero also gets a 5% HP shield. Phase III: +5% ultimate energy too.'},
 m5_11:{n:'AFTERBURN',v:[.2,.3,.4],d:v=>'Burning enemies take +'+Math.round(v*100)+'% damage from Ronin (his REDLINE SLASH sets them all on fire).'},
 m5_10:{n:'BATTERY CHARGE',v:[.5,.65,.8],d:v=>'Every 5th punch the battery discharges: the lightning jumps to 3 more monsters ('+Math.round(v*100)+'% damage).'},
 m5_5:{n:'PIERCING RAIL',v:[.6,.75,.9],d:v=>'Every 3rd shot goes through every monster in the line ('+Math.round(v*100)+'% damage).'}};
const TAL_LV=[320,360,400],talLvOf=lv=>lv>=TAL_LV[2]?3:lv>=TAL_LV[1]?2:lv>=TAL_LV[0]?1:0;
const talLv=h=>!h||h.crew||h.gr!==5||!TAL[h.id]?0:talLvOf(TE().lvOf?TE().lvOf(h.id):1),TV=u=>TAL[u.h.id].v[u.tl-1];
function talTxt(u,t){if(!B.sim)num(u.x,headY(u)-14*S,t,'#ff6e6e',0);}
function talHit(u,tg){const id=u.h.id,v=TV(u);u.tc=(u.tc||0)+1;
  if(id==='m5_0'&&u.tc%4===0){const L=alive(B.mons).filter(m=>m!==tg).sort((a,b)=>dist(a,tg)-dist(b,tg)).slice(0,2);for(const o of L){if(!B.sim){B.fx.push({type:'bolt',x0:tg.x,y0:headY(tg)+16,x1:o.x,y1:headY(o)+16,t:0,d:.22,col:'#ff5252'});}damage(u,o,v,{noCrit:1,skill:1});}if(L.length)talTxt(u,'OVERLOAD!');}
  else if(id==='m5_10'&&u.tc%5===0){const L=alive(B.mons).filter(m=>m!==tg).sort((a,b)=>dist(a,tg)-dist(b,tg)).slice(0,3);for(const o of L){if(!B.sim){B.fx.push({type:'bolt',x0:tg.x,y0:headY(tg)+16,x1:o.x,y1:headY(o)+16,t:0,d:.22,col:'#40c4ff'});}damage(u,o,v,{noCrit:1,skill:1});}if(L.length)talTxt(u,'DISCHARGE!');} // BATTERY CHARGE (Kilowatt)
  else if(id==='m5_6'){wetOn(tg,v);}
  else if(id==='m5_4'){tg.nmk=4;tg.nmv=Math.max(tg.nmk>0?tg.nmv||0:0,v);}
  else if(id==='m5_5'&&u.tc%3===0){let n=0;for(const m of alive(B.mons))if(m!==tg&&Math.abs(m.d-tg.d)<.16&&(m.x-u.x)*u.face>0){damage(u,m,v,{noCrit:1,skill:1});n++;}if(n){talTxt(u,'PIERCE ×'+(n+1));if(!B.sim)B.fx.push({type:'beam',x0:u.x,y0:headY(u)+30,x1:u.face>0?W:0,y1:headY(tg)+16,t:0,d:.2,col:'#ff5252',w:3});}}}
// v16-328 Doc Volta: heal the most hurt living ally (share of his max HP) · FIRST AID talent: +heal, phase II shield 5%, phase III +5% ultimate energy
function voltaHeal(u,f){const L=alive(B.heroes).filter(h=>h.hp<h.max);if(!L.length)return;const h=L.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0],t=u.tl||0;
  heal(h,h.max*f*(1+(t?TV(u):0)));if(t>=2)h.shield=Math.max(h.shield,h.max*.05);if(t>=3&&h!==u)h.en=Math.min(100,(h.en||0)+5);if(!B.sim)B.fx.push({type:'beam',x0:u.x,y0:headY(u)+30,x1:h.x,y1:headY(h)+20,t:0,d:.22,col:'#69f0ae',w:3});}
function wetOn(m,v){if(!m||m.dead)return;if(!(m.wpt>0)&&!B.sim)num(m.x,headY(m)-6*S,'WET','#ff80ab',0);m.wpt=4;m.wpv=Math.max(m.wpt>0?m.wpv||0:0,v);} // v16-244 Chroma talent WET PAINT
function talWave(){for(const x of B.bonds||[]){if(x.b.k==='aim'&&!x.H.dead&&!x.A.dead)x.H.shield=Math.max(x.H.shield,x.H.max*.15);if(!B.sim&&B.wave===0&&!x.A.dead&&!x.H.dead){B.fx.push({type:'beam',x0:x.A.x,y0:headY(x.A)+30,x1:x.H.x,y1:headY(x.H)+30,t:0,d:1.4,col:x.b.c,w:3});num((x.A.x+x.H.x)/2,Math.min(headY(x.A),headY(x.H))-10*S,x.b.n,x.b.c,1);}} // v16-439 BONDS: the bond lights up at the start
 for(const g of B.heroes)if(!g.dead&&g.h&&g.h.id==='m5_10'){g.shield=Math.max(g.shield,g.max*.15);if(!B.sim)num(g.x,headY(g)-14*S,'STATIC ARMOR','#40c4ff',0);} // KILOWATT kit: battery shield 15% HP every wave
 for(const g of B.heroes){if(g.dead||!g.tl||g.h.id!=='m5_3')continue;const sh=g.max*TV(g);for(const h of B.heroes)if(!h.dead)h.shield=Math.max(h.shield,sh);talTxt(g,'IRON WALL');}}
// v16-304: the on-hit class passives for MYTHIC heroes (WEAK SPOT, STATIC / SHORT CIRCUIT, STICKY PAINT) – same rules as the class heroes
function mythHit(u,tg,x,y){if(!u.hero||u.role!=='all'||!u.pr||u.pr==='all'||!tg)return;const c=u.pr;
  if(c==='inspect'){const ws=pv(u,'inspect',0);if(ws&&++u.shots%ws===0&&!tg.dead){tg.mark=Math.max(tg.mark,3);pasTxt(u,0);}}
  else if(c==='paint'){const sp=pv(u,'paint',0);if(sp&&!tg.dead)tg.slow=Math.max(tg.slow,sp);}
  else if(c==='elec'){const sc=pv(u,'elec',1);if(sc&&!tg.dead&&Math.random()*100<sc){tg.stun=Math.max(tg.stun,.6);pasTxt(u,1);}
    const stc=pv(u,'elec',0);if(stc&&Math.random()*100<stc){let o=null,bd=170*S;for(const m of B.mons){if(m.dead||m===tg)continue;const d2=dist(tg,m);if(d2<bd){bd=d2;o=m;}}
      if(o){const oy=headY(o)+16*dsc(o.d);if(!B.sim)B.fx.push({type:'bolt',x0:x,y0:y,x1:o.x,y1:oy,t:0,d:.22,col:u.spr&&u.spr.col});damage(u,o,.6,{noCrit:1});}}}}
function pasTxt(u,i,txt){if(B.sim)return;const p=PASV[u.pr||u.role][i];num(u.x,headY(u)-14*S,txt||p.n,'#ffe082',0);}
const CREW_NAMES=['Rookie Rob','Rookie Dan','Rookie Max','Rookie Ivo','Rookie Sam'];

// monsters (stats at stage scale 1) · dr = drawing, b = special behaviour, at = attack type
const MON={
 imp:{n:'Spark Imp',hp:260,atk:30,def:2,mv:125,rng:24,as:.8,h:36,desc:'Fast spark plug'},
 tire:{n:'Tire Roller',hp:480,atk:40,def:8,mv:100,rng:30,as:1.0,h:48,charge:1,desc:'Rolls in hard'},
 snake:{n:'Muffler Serpent',hp:420,atk:46,def:6,mv:70,rng:170,as:1.5,h:40,at:'smoke',desc:'Spits exhaust'},
 drone:{n:'Headlight Drone',hp:300,atk:50,def:4,mv:85,rng:200,as:1.4,h:30,fly:1,at:'beam',desc:'Laser eye'},
 spider:{n:'Piston Spider',hp:620,atk:56,def:12,mv:88,rng:32,as:1.0,h:44,pounce:1,desc:'Pounces'},
 brute:{n:'Radiator Brute',hp:1500,atk:88,def:20,mv:58,rng:42,as:1.6,h:84,b:'pound',big:1.8,desc:'Ground pound'},
 battery:{n:'Battery Golem',hp:1100,atk:70,def:18,mv:60,rng:38,as:1.4,h:62,b:'pound',big:1.6,at:'zap',desc:'Shocking punches'},
 canister:{n:'Fuel Can Bomber',hp:400,atk:54,def:6,mv:72,rng:190,as:1.6,h:44,at:'acid',desc:'Lobs acid bombs'},
 wiper:{n:'Wiper Mantis',hp:560,atk:44,def:9,mv:122,rng:30,as:.62,h:52,pounce:1,desc:'Double blade slash'},
 hubcap:{n:'Hubcap Saw',hp:450,atk:58,def:14,mv:112,rng:28,as:.9,h:28,fly:1,charge:1,desc:'Spinning saw'},
 horn:{n:'Horn Howler',hp:480,atk:56,def:8,mv:70,rng:205,as:1.5,h:46,at:'wave',desc:'Sound blast slows'},
 turbo:{n:'Turbo Hound',hp:640,atk:64,def:10,mv:138,rng:30,as:.85,h:40,charge:1,desc:'Charging hound'},
 gearbox:{n:'Gearbox Golem',hp:1900,atk:96,def:26,mv:52,rng:44,as:1.6,h:90,b:'pound',big:2,desc:'Huge and heavy'},
 bat:{n:'Exhaust Bat',hp:430,atk:68,def:6,mv:96,rng:185,as:1.3,h:30,fly:1,at:'fire',desc:'Spits fire'},
 // v16-54: 3 new monsters drawn by Marius (dr = old drawing used while the picture loads)
 wraith:{n:'Spark Wraith',dr:'drone',hp:380,atk:62,def:5,mv:90,rng:200,as:1.3,h:40,fly:1,at:'beam',desc:'Shoots spark plugs'},
 brake:{n:'Brake Beast',dr:'tire',hp:900,atk:72,def:22,mv:84,rng:32,as:1.2,h:52,charge:1,desc:'Rolls in like a brake disc'},
 airbag:{n:'Airbag Blob',dr:'brute',hp:1300,atk:50,def:16,mv:62,rng:36,as:1.4,h:50,b:'pound',big:1.4,desc:'Inflates and bursts'},
 // v16-139: 5 small monsters drawn by Marius (3 rows only: idle · walk · attack)
 hopper:{n:'Spring Hopper',dr:'spider',hp:520,atk:52,def:8,mv:110,rng:30,as:1.0,h:44,pounce:1,desc:'Jumps on you'},
 crab:{n:'Caliper Crab',dr:'tire',hp:760,atk:50,def:18,mv:76,rng:30,as:1.2,h:40,desc:'Hard shell, pinching claws'},
 scorp:{n:'Jack Scorpion',dr:'spider',hp:600,atk:66,def:12,mv:90,rng:34,as:1.1,h:48,desc:'Stinger strike'},
 goblin:{n:'Filter Goblin',dr:'imp',hp:420,atk:54,def:6,mv:96,rng:180,as:1.5,h:50,at:'acid',desc:'Throws oil bombs'},
 moth:{n:'Mirror Moth',dr:'drone',hp:340,atk:56,def:5,mv:92,rng:200,as:1.4,h:36,fly:1,at:'beam',desc:'Mirror glare'},
 // v16-197: 7 small monsters + 4 chapter bosses drawn by Marius (ChatGPT, 23 nov) – acts 11-15 only (stages 1001-1500)
 slug:{n:'Muffler Slug',dr:'tire',hp:700,atk:50,def:16,mv:60,rng:170,as:1.5,h:40,at:'acid',desc:'Spits soot balls'},
 beetle:{n:'Piston Beetle',dr:'tire',hp:820,atk:58,def:20,mv:80,rng:30,as:1.2,h:42,charge:1,desc:'Piston ram'},
 raptor:{n:'Wrench Raptor',dr:'spider',hp:480,atk:64,def:8,mv:130,rng:30,as:.9,h:44,pounce:1,desc:'Leaps and bites'},
 slime:{n:'Oil Slime',dr:'brute',hp:900,atk:52,def:14,mv:70,rng:60,as:1.3,h:40,desc:'Oil whip'},
 toad:{n:'Radiator Toad',dr:'imp',hp:620,atk:56,def:12,mv:80,rng:90,as:1.3,h:44,desc:'Hose tongue lash'},
 hedge:{n:'Gear Hedgehog',dr:'tire',hp:560,atk:60,def:14,mv:100,rng:28,as:1.0,h:38,charge:1,desc:'Spinning gear ball'},
 rhino:{n:'Bumper Rhino',dr:'brute',hp:1200,atk:70,def:22,mv:80,rng:34,as:1.3,h:52,charge:1,desc:'Bumper charge'},
 dozer:{n:'DOZER BEHEMOTH',dr:'titan',hp:12500,atk:130,def:28,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'slug',lc:'#ffb300',lz:[40,120],desc:'Chapter boss'},
 kraken:{n:'COMPACTOR KRAKEN',dr:'titan',hp:13000,atk:132,def:28,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'slime',lc:'#76ff03',lz:[40,120],desc:'Chapter boss'},
 hydra:{n:'FIRE ENGINE HYDRA',dr:'titan',hp:13000,atk:134,def:29,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'toad',lc:'#80d8ff',lz:[40,120],desc:'Chapter boss'},
 mixer:{n:'MIXER COLOSSUS',dr:'titan',hp:13500,atk:134,def:30,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'beetle',lc:'#ff9100',lz:[40,120],desc:'Chapter boss'},
 crusher:{n:'CRUSHER',hp:4600,atk:110,def:24,mv:55,rng:50,as:1.5,h:110,boss:1,b:'crusher',sc:1.3,big:3,pal:{a:'#bf5a1e',b:'#5d2a0c',c:'#e07b39',e:'#ff1744',horn:1},desc:'Mini-boss'},
 sludge:{n:'SLUDGE CRUSHER',dr:'crusher',hp:4800,atk:110,def:24,mv:55,rng:50,as:1.5,h:110,boss:1,b:'crusher',sc:1.3,big:3,pal:{a:'#4e8a1e',b:'#1d3a0a',c:'#8bc34a',e:'#c6ff00',horn:1},desc:'Mini-boss'},
 frost:{n:'FROST CRUSHER',dr:'crusher',hp:5000,atk:112,def:26,mv:55,rng:50,as:1.5,h:110,boss:1,b:'crusher',sc:1.3,big:3,pal:{a:'#5c8db8',b:'#1d3550',c:'#b3e5fc',e:'#80d8ff',horn:1},desc:'Mini-boss'},
 neonc:{n:'NEON CRUSHER',dr:'crusher',hp:5200,atk:114,def:26,mv:55,rng:50,as:1.5,h:110,boss:1,b:'crusher',sc:1.3,big:3,pal:{a:'#7b1fa2',b:'#2a0638',c:'#ff4fd8',e:'#00e5ff',horn:1},desc:'Mini-boss'},
 magma:{n:'MAGMA CRUSHER',dr:'crusher',hp:5400,atk:118,def:28,mv:55,rng:50,as:1.5,h:110,boss:1,b:'crusher',sc:1.3,big:3,pal:{a:'#3a2a2a',b:'#120808',c:'#ff6d00',e:'#ffea00',horn:1},desc:'Mini-boss'},
 titan:{n:'JUNK TITAN',hp:12500,atk:130,def:28,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'imp',lc:'#ffea00',desc:'Chapter boss'},
 tanker:{n:'ACID TANKER',hp:13000,atk:132,def:28,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'canister',lc:'#76ff03',desc:'Chapter boss'},
 plow:{n:'FROST PLOW',hp:13000,atk:134,def:29,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'hubcap',lc:'#80d8ff',desc:'Chapter boss'},
 wyrm:{n:'TURBO WYRM',hp:13500,atk:134,def:30,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'turbo',lc:'#ff4fd8',desc:'Chapter boss'},
 omega:{n:'OMEGA ENGINE',hp:13500,atk:134,def:30,mv:28,rng:130,as:1.7,h:220,boss:1,b:'titan',big:5,summ:'bat',lc:'#ff3d00',desc:'Final boss'}};
// v16-39: monsters drawn by Marius (ChatGPT sprite sheets, cut by tools/atlas_mon.py → img/mon/<id>.webp)
// rows: idle 6 · walk 8 · attack 8 · skill 8 · hurt 4 · death 6 · w/h = cell, ax/ay = feet point, ih = idle height (atlas px)
const MSPR={cbrute:{w:281,h:153,ax:140.5,ay:144.5,ih:138.6},crawler:{w:197,h:132,ax:98.5,ay:120.8,ih:115.6},esnake:{w:239,h:119,ax:119.5,ay:113.2,ih:100.0},hound:{w:253,h:119,ax:126.5,ay:112.8,ih:111.2},jtitan:{w:280,h:187,ax:140.0,ay:178.0,ih:176.0},ndragon:{w:294,h:171,ax:147.0,ay:166.0,ih:165.0},pimp:{w:228,h:142,ax:114.0,ay:135.2,ih:130.4},rat:{w:224,h:121,ax:112.0,ay:113.6,ih:109.6},towking:{w:284,h:179,ax:142.0,ay:169.0,ih:159.0},wasp:{w:269,h:163,ax:134.5,ay:145.8,ih:140.4},
 // v16-54: the 13 new sheets (L = 8x6 sheet without hurt/death rows: i idle · w walk · a attack · s skill · d death row or -1)
 gbattery:{w:250,h:158,ax:125,ay:151.3,ih:123.2},gdrone:{w:240,h:153,ax:120,ay:145.8,ih:123.2},gcan:{w:329,h:142,ax:164.5,ay:136.4,ih:118.2},gmantis:{w:279,h:151,ax:139.5,ay:137.7,ih:136},gsaw:{w:218,h:151,ax:109,ay:138.5,ih:137.7},ggolem:{w:261,h:157,ax:130.5,ay:151.2,ih:140.4},gtanker:{w:372,h:172,ax:186,ay:165,ih:147},gbat:{w:247,h:145,ax:123.5,ay:130.9,ih:110.5},ghorn:{w:227,h:155,ax:113.5,ay:146.2,ih:128.4},gomega:{w:316,h:169,ax:158,ay:163.5,ih:161},
 // v16-139: 3-row sheets (tools/atlas_mon.py <sheet> <id> .75 r3)
 nhopper:{w:162,h:173,ax:81,ay:168,ih:127.5,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},ncrab:{w:176,h:132,ax:88,ay:129,ih:95.2,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},nscorp:{w:171,h:178,ax:85.5,ay:172.5,ih:140.2,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},ngoblin:{w:162,h:195,ax:81,ay:191.2,ih:160.5,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},nmoth:{w:177,h:147,ax:88.5,ay:137.2,ih:132.4,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},
 gspark:{w:204,h:128,ax:102,ay:119.8,ih:112.2,L:{i:0,w:1,a:2,s:4,s2:3,d:-1}},gbrake:{w:210,h:115,ax:105,ay:108,ih:107.1,L:{i:0,w:1,a:2,s:4,s2:3,d:-1}},gairbag:{w:213,h:146,ax:106.5,ay:137.3,ih:101.1,L:{i:0,w:1,a:2,s:3,s2:4,d:4}},
 // v16-197: new 3-row sheets (.75 r3) + new boss sheets (scale 1)
 nmslug:{w:216,h:123,ax:108,ay:120,ih:91.5,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},npbeetle:{w:168,h:133,ax:84,ay:120.8,ih:96,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},nwraptor:{w:155,h:113,ax:77.5,ay:108.8,ih:93.8,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},noslime:{w:222,h:132,ax:111,ay:126.8,ih:99,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},nrtoad:{w:170,h:149,ax:85,ay:145.5,ih:115.5,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},nghedge:{w:165,h:122,ax:82.5,ay:116.2,ih:106.5,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},nbrhino:{w:167,h:125,ax:83.5,ay:121.1,ih:111,L:{i:0,w:1,a:2,s:2,s2:2,d:-1}},
 bdozer:{w:322,h:171,ax:161,ay:164,ih:158},bhydra:{w:314,h:189,ax:157,ay:179,ih:167},bkraken:{w:312,h:173,ax:156,ay:168,ih:146},bmixer:{w:294,h:169,ax:147,ay:162,ih:160}};
// monster key → [sprite, height in game units, new name, hue (mini-boss colours per world)]
const MSKIN={spider:['crawler',46,'Bolt Crawler'],tire:['rat',46,'Tire Rat'],imp:['pimp',50,'Piston Imp'],snake:['esnake',42,'Exhaust Snake'],
 turbo:['hound',50,'Scrap Hound'],brute:['cbrute',88,'Crankshaft Brute'],
 crusher:['wasp',128,'TURBO WASP'],sludge:['wasp',128,'TOXIC WASP',95],frost:['wasp',128,'FROST WASP',165],neonc:['wasp',128,'NEON WASP',265],magma:['wasp',128,'MAGMA WASP',-28],
 titan:['jtitan',215,'JUNKYARD TITAN'],wyrm:['ndragon',190,'NITRO DRAGON'],plow:['towking',210,'TOW KING'],
 battery:['gbattery',64,'Battery Golem'],drone:['gdrone',36,'Headlight Drone'],canister:['gcan',48,'Fuel Can Bomber'],wiper:['gmantis',54,'Wiper Mantis'],hubcap:['gsaw',36,'Hubcap Saw'],
 gearbox:['ggolem',92,'Gearbox Golem'],bat:['gbat',38,'Exhaust Bat'],horn:['ghorn',50,'Horn Howler'],tanker:['gtanker',165,'ACID TANKER'],omega:['gomega',180,'OMEGA ENGINE'],
 wraith:['gspark',44,'Spark Wraith'],brake:['gbrake',54,'Brake Beast'],airbag:['gairbag',56,'Airbag Blob'],
 hopper:['nhopper',44,'Spring Hopper'],crab:['ncrab',40,'Caliper Crab'],scorp:['nscorp',48,'Jack Scorpion'],goblin:['ngoblin',50,'Filter Goblin'],moth:['nmoth',36,'Mirror Moth'],
 slug:['nmslug',40,'Muffler Slug'],beetle:['npbeetle',42,'Piston Beetle'],raptor:['nwraptor',44,'Wrench Raptor'],slime:['noslime',40,'Oil Slime'],toad:['nrtoad',44,'Radiator Toad'],hedge:['nghedge',38,'Gear Hedgehog'],rhino:['nbrhino',54,'Bumper Rhino'],
 dozer:['bdozer',175,'DOZER BEHEMOTH'],hydra:['bhydra',195,'FIRE ENGINE HYDRA'],kraken:['bkraken',175,'COMPACTOR KRAKEN'],mixer:['bmixer',205,'MIXER COLOSSUS']};
for(const k in MSKIN){const [id,h,n,hue]=MSKIN[k],M=MON[k];M.dr0=M.dr||k;M.dr='spr_'+id;M.sp=id;M.h=h;M.sc=1;M.n=n;if(hue!=null){M.hue=hue;M.sat=1.1;}}
MON.wyrm.lc='#40c4ff';MON.tanker.lz=[150,95];MON.omega.lz=[150,110];MON.titan.lz=[20,120];MON.wyrm.lz=[125,128];MON.plow.lz=[70,150];MON.plow.lc='#ffd740';MON.crusher.desc=MON.sludge.desc=MON.frost.desc=MON.neonc.desc=MON.magma.desc='Mini-boss · stinger dive';
for(const k in MON){const M=MON[k];M.dr=M.dr||k;M.sc=M.sc||1;M.big=M.big||1;M.b=M.b||'';}

// 5 chapters × 30 stages (v16-203, was 20) · 4 zones of 8/7/8/7 stages
const CHAP=[
 {n:'Scrapyard Wastes',col:'#ff8f00',bios:[0,1,2,3],zones:['Rusty Junkyard','Smog Valley','Burning Stacks',"Titan's Foundry"],
  pool:[['imp','tire'],['imp','tire','snake','drone','hopper'],['tire','snake','drone','spider','hopper'],['spider','drone','snake','brute']],mini:'crusher',boss:'titan',
  names:['Rust Gate','Tire Hills','Crushed Row','Bolt Alley','Wreck Ridge','Hubcap Hollow','Scrap Ramp','Chassis Lane','Smog Valley','Muffler Marsh','Oil Lake','Fume Gate','Exhaust Flats','Soot Corner','Crusher Pit','Burning Stacks','Magnet Yard','Cinder Walk','Furnace Road','Ember Heap','Spark Alley','Ash Pile','Coal Chute','Slag River','Gear Graveyard','Molten Gate','Foundry Steps','Rivet Bridge','Smelter Row',"Titan's Foundry"]},
 {n:'Toxic Refinery',col:'#76ff03',bios:[4,5,6,7],zones:['Acid Swamp','Pipe Maze','Tank Farm','Refinery Core'],
  pool:[['imp','canister','tire'],['canister','snake','battery','drone','crab'],['battery','canister','spider','drone','crab'],['battery','canister','brute','airbag']],mini:'sludge',boss:'tanker',
  names:['Green Gate','Acid Puddles','Rot Marsh','Bubble Bog','Sludge Pond','Fizz Creek','Drum Dump','Mold Meadow','Pipe Maze','Valve Street','Leaky Joints','Steam Vents','Gauge Room','Drain Tunnel','Sludge Pit','Tank Farm','Barrel Hill','Fuel Depot','Pump Station','Chem Lab','Silo Row','Hazmat Yard','Tar Pits','Toxic Tower','Flare Stack','Reactor Walk','Core Gate','Vapor Deck','Catalyst Hall','Acid Throne']},
 {n:'Frozen Pass',col:'#80d8ff',bios:[8,9,10,11],zones:['Snow Road','Ice Bridges','Frost Peaks','Glacier Depot'],
  pool:[['wiper','imp','tire'],['wiper','hubcap','drone','snake','scorp'],['hubcap','wiper','brake','battery','scorp'],['wiper','hubcap','brake','airbag']],mini:'frost',boss:'plow',
  names:['Snow Gate','Slush Lane','Chain Road','Frozen Jam','Wiper Woods','Sleet Hill','Icicle Arch','Snowdrift Bend','Ice Bridge','Black Ice','Salt Barns','Avalanche Turn','Frozen Lake','Hail Ridge','Frost Pit','Frost Peaks','Blizzard Pass','Crystal Cave','Pine Hairpin','Summit Garage','Polar Station','Frostbite Gap','Cold Forge','Glacier Depot','Plow Yard','Ice Wall','Frozen Gate','Tundra Run','Rime Hall','Plow King Hall']},
 {n:'Neon Highway',col:'#ff4fd8',bios:[12,13,14,15],zones:['City Lights','Tunnel Run','Skyline Ramp','Turbo Arena'],
  pool:[['turbo','horn','imp'],['turbo','horn','hubcap','drone','goblin'],['turbo','horn','wraith','battery','goblin'],['turbo','wraith','gearbox','hubcap']],mini:'neonc',boss:'wyrm',
  names:['Neon Gate','Taxi Rank','Billboard Row','Night Market','Drift Corner','Arcade Alley','Chrome Mile','Hologram Plaza','Tunnel Run','Echo Tube','Toll Booth','Speed Trap','Subway Loop','Strobe Gate','Neon Pit','Skyline Ramp','Overpass','Rooftop Lot','Laser Bridge','Street Race','Glow Garage','Pulse Avenue','Sky Bridge','Turbo Arena','Nitro Lane','Boost Ring','Wyrm Gate','Afterburn Strip','Redline Ring','Turbo Wyrm Nest']},
 {n:'Volcano Forge',col:'#ff3d00',bios:[16,17,18,19],zones:['Ash Fields','Lava Rivers','Forge Halls','Omega Core'],
  pool:[['bat','gearbox','imp'],['bat','gearbox','turbo','canister','moth'],['bat','wraith','brake','horn','moth'],['bat','gearbox','airbag','wraith']],mini:'magma',boss:'omega',
  names:['Ash Gate','Smoke Fields','Ember Road','Cinder Dunes','Lava Bridge','Pumice Flats','Sulfur Vents','Scorch Trail','Lava River','Obsidian Ford','Magma Falls','Fire Hollow','Basalt Steps','Ember Cave','Magma Pit','Forge Halls','Anvil Row','Piston Hall','Crank Forge','Cast Yard','Hammer Works','Ingot Vault','Bellows Bridge','Omega Core','Blast Furnace','Molten Heart','Last Gate','Inferno Gate','Core Reactor','Omega Engine']}];
const BIO=[
 {n:'Rust Gate',sky:['#3f86c6','#f6c98d','#f39a5b'],sun:'#fff1c1',sunY:.42,sunR:.11,far:'#7a5546',far2:'#5e3f33',ga:'#9b7650',gb:'#4f3322',haze:'rgba(255,196,130,.32)',rim:'rgba(255,230,170,.55)',mid:.15},
 {n:'Smog Valley',sky:['#2b1a4a','#8a4a6e','#e08a5c'],sun:'#ffd9a8',sunY:.72,sunR:.09,far:'#3a2840',far2:'#2a1d30',ga:'#6b5040',gb:'#24180f',haze:'rgba(170,190,90,.22)',rim:'rgba(255,190,140,.45)',stacks:1,smog:1,mid:.3},
 {n:'Burning Stacks',sky:['#05081a','#16163a','#4a1f2c'],sun:'#eef3ff',sunY:.25,sunR:.05,moon:1,far:'#160f1f',far2:'#0d0913',ga:'#3e2c22',gb:'#120b08',haze:'rgba(255,90,30,.16)',rim:'rgba(255,120,60,.35)',stacks:1,fires:1,night:1,mid:.45},
 {n:"Titan's Foundry",sky:['#160303','#5c0f0a','#d24a14'],sun:'#ff6a2a',sunY:.62,sunR:.16,far:'#2a0b07',far2:'#1a0604',ga:'#4a2414',gb:'#120503',haze:'rgba(255,80,20,.28)',rim:'rgba(255,140,60,.6)',stacks:1,fires:1,lava:1,mid:.45},
 // chapter 2 · toxic refinery
 {n:'Acid Swamp',sky:['#2f5a3a','#9fbf6a','#d8d27a'],sun:'#f4ffc0',sunY:.45,sunR:.1,far:'#3d4f33',far2:'#2c3a25',ga:'#5d6b3a',gb:'#232b14',haze:'rgba(170,255,80,.25)',rim:'rgba(220,255,150,.45)',acid:1,mid:.2},
 {n:'Pipe Maze',sky:['#24363a','#5f8a6a','#b9c77a'],sun:'#eaffb0',sunY:.6,sunR:.09,far:'#2c3b38',far2:'#1d2a28',ga:'#4f5a3c',gb:'#1c2214',haze:'rgba(150,230,90,.22)',rim:'rgba(190,255,140,.4)',pipes:1,acid:1,smog:1,mid:.3},
 {n:'Tank Farm',sky:['#101a22','#1f3a3a','#3f6a3a'],sun:'#d8ffd0',sunY:.25,sunR:.05,moon:1,far:'#14201e',far2:'#0b1412',ga:'#344030',gb:'#0f140c',haze:'rgba(120,255,80,.18)',rim:'rgba(150,255,120,.35)',pipes:1,acid:1,night:1,stacks:1,mid:.45},
 {n:'Refinery Core',sky:['#081008','#1f4a12','#7ad61a'],sun:'#c6ff00',sunY:.62,sunR:.15,far:'#10220c',far2:'#081306',ga:'#2c3a1a',gb:'#0a1006',haze:'rgba(150,255,40,.3)',rim:'rgba(180,255,80,.6)',pipes:1,acid:1,stacks:1,fires:1,mid:.45},
 // chapter 3 · frozen pass
 {n:'Snow Road',sky:['#6fa8dc','#cfe6f7','#f3f8fc'],sun:'#ffffff',sunY:.4,sunR:.09,far:'#a9bfd3',far2:'#8aa3ba',ga:'#e3eef6',gb:'#9fb6c8',haze:'rgba(255,255,255,.35)',rim:'rgba(255,255,255,.7)',snow:1,mid:.1},
 {n:'Ice Bridges',sky:['#3b5f8a','#8fb4d9','#d9ecf8'],sun:'#f0fbff',sunY:.55,sunR:.08,far:'#6f8db0',far2:'#55708f',ga:'#cfe0ee',gb:'#7f98ad',haze:'rgba(200,235,255,.3)',rim:'rgba(220,245,255,.6)',snow:1,mid:.2},
 {n:'Frost Peaks',sky:['#0a1630','#1c3366','#3e5c9a'],sun:'#e8f3ff',sunY:.25,sunR:.05,moon:1,far:'#22345a',far2:'#172540',ga:'#9fb4cc',gb:'#3a4d66',haze:'rgba(150,200,255,.2)',rim:'rgba(180,220,255,.45)',snow:1,night:1,mid:.35},
 {n:'Glacier Depot',sky:['#08263a','#1a6a8a','#7fdcf0'],sun:'#e0fbff',sunY:.6,sunR:.14,far:'#1a4a60',far2:'#0f3346',ga:'#a8d8e8',gb:'#3a6a80',haze:'rgba(120,230,255,.3)',rim:'rgba(170,240,255,.6)',snow:1,stacks:1,mid:.35},
 // chapter 4 · neon highway
 {n:'City Lights',sky:['#120a2a','#3a1a5a','#c04a8a'],sun:'#ffd0f0',sunY:.7,sunR:.08,far:'#1a1030',far2:'#100a20',ga:'#3a3448',gb:'#121018',haze:'rgba(255,80,200,.2)',rim:'rgba(255,120,220,.45)',neon:1,road:1,mid:.3},
 {n:'Tunnel Run',sky:['#06060e','#141030','#2a1850'],sun:'#e0e8ff',sunY:.25,sunR:.05,moon:1,far:'#0e0a1c',far2:'#08060f',ga:'#2c2a36',gb:'#0c0b10',haze:'rgba(0,220,255,.16)',rim:'rgba(0,229,255,.4)',neon:1,road:1,night:1,mid:.45},
 {n:'Skyline Ramp',sky:['#1a0630','#5a1070','#ff6a5a'],sun:'#ffe0a0',sunY:.65,sunR:.12,far:'#2a0c3a',far2:'#1a0626',ga:'#3a3040',gb:'#140f18',haze:'rgba(255,100,160,.25)',rim:'rgba(255,170,120,.5)',neon:1,road:1,mid:.35},
 {n:'Turbo Arena',sky:['#03000a','#20003a','#7a0aa0'],sun:'#ff4fd8',sunY:.6,sunR:.15,far:'#14001f',far2:'#0a0012',ga:'#2a2236',gb:'#08060c',haze:'rgba(255,60,220,.3)',rim:'rgba(255,90,230,.6)',neon:1,road:1,night:1,fires:1,mid:.45},
 // chapter 5 · volcano forge
 {n:'Ash Fields',sky:['#4a3a3a','#9a7a6a','#d6a27a'],sun:'#ffe0b0',sunY:.5,sunR:.1,far:'#4a3630',far2:'#352620',ga:'#5a4a44',gb:'#221a16',haze:'rgba(200,170,150,.3)',rim:'rgba(255,200,160,.45)',ash:1,volcano:1,mid:.25},
 {n:'Lava Rivers',sky:['#200606','#6a1a0a','#ff7a2a'],sun:'#ffb060',sunY:.62,sunR:.12,far:'#2a0c08',far2:'#1a0604',ga:'#3a2420',gb:'#120806',haze:'rgba(255,100,30,.28)',rim:'rgba(255,150,70,.6)',lava:1,volcano:1,fires:1,mid:.4},
 {n:'Forge Halls',sky:['#08040a','#2a0a10','#6a1a10'],sun:'#ffd0a0',sunY:.25,sunR:.05,moon:1,far:'#1a0808',far2:'#0f0404',ga:'#2e2420',gb:'#0c0806',haze:'rgba(255,90,20,.2)',rim:'rgba(255,130,60,.45)',stacks:1,fires:1,night:1,lava:1,mid:.45},
 {n:'Omega Core',sky:['#000000','#3a0000','#ff2a00'],sun:'#ffea00',sunY:.62,sunR:.17,far:'#200000',far2:'#120000',ga:'#3a1a10',gb:'#0a0302',haze:'rgba(255,60,0,.35)',rim:'rgba(255,170,40,.7)',lava:1,volcano:1,stacks:1,fires:1,ash:1,mid:.45}];
// ---------------------------------------------------------------- v14: 50 chapters = 10 acts × the 5 worlds
// Act 1 = the 5 hand-made chapters. Acts 2-10 revisit the 5 worlds with new weather/colours, stronger "elite" monsters
// (same drawings, new colours via a hue filter) and new bosses.
MON.omega.desc='Chapter boss';
// v16-197: the 7 new small monsters join the 5 of v16-139 in acts 11-15
const NW12=['slug','beetle','raptor','slime','toad','hedge','rhino','hopper','crab','scorp','goblin','moth'];
const ACTS=[null,
 {n:'Dusk',bio:{h:22,s:1.1,l:.92},mh:28,ms:1.15},
 {n:'Storm',bio:{h:0,s:.6,l:.78,rain:1},mh:195,ms:1.1},
 {n:'Crimson',bio:{h:-28,s:1.2,l:.85},mh:-38,ms:1.35},
 {n:'Midnight',bio:{h:12,s:.9,l:.55,night:1,moon:1},mh:255,ms:1.1},
 {n:'Venom',bio:{h:78,s:1.1,l:.9},mh:95,ms:1.3},
 {n:'Frostbite',bio:{h:175,s:.65,l:1.12,snow:1},mh:175,ms:.9,mb:1.1},
 {n:'Golden',bio:{h:32,s:1.25,l:1.05},mh:42,ms:1.4,mb:1.12},
 {n:'Void',bio:{h:235,s:.7,l:.55,night:1},mh:230,ms:.55,mb:.85},
 {n:'Omega',bio:{h:-12,s:1.3,l:.7,fires:1,lava:1},mh:320,ms:1.5},
 // v16-139 (Marius: 'more stages, normal and hard'): ACT 11 – 5 new chapters (100 stages), the 5 new small monsters in every zone
 {n:'Nemesis',bio:{h:150,s:1.15,l:.62,night:1,moon:1,fires:1},mh:140,ms:1.35,mb:.95,nw:NW12},
 // v16-139 (Marius: '1500 stages in total, so we know we have enough'): acts 12-15
 {n:'Apex',bio:{h:-55,s:1.2,l:.9},mh:-70,ms:1.3,nw:NW12},
 {n:'Eclipse',bio:{h:200,s:.8,l:.5,night:1,moon:1},mh:205,ms:1.2,mb:.9,nw:NW12},
 {n:'Chaos',bio:{h:-90,s:1.3,l:.75,rain:1,fires:1},mh:290,ms:1.45,nw:NW12},
 {n:'Legend',bio:{h:40,s:1.35,l:.95,fires:1},mh:48,ms:1.55,mb:1.15,nw:NW12},
 // v16-312 (Marius 25 nov: 'bagă 100 de capitole', 30 stages each → 3000 per mode): acts 16-20 – the end stays unbeatable for now
 {n:'Titan',bio:{h:-20,s:1.05,l:.8,fires:1},mh:15,ms:1.6,mb:1.05,nw:NW12},
 {n:'Phantom',bio:{h:250,s:.6,l:.5,night:1,moon:1},mh:265,ms:.7,mb:.9,nw:NW12},
 {n:'Inferno',bio:{h:-35,s:1.4,l:.7,fires:1,lava:1},mh:-15,ms:1.7,nw:NW12},
 {n:'Celestial',bio:{h:185,s:1.2,l:1.05,snow:1},mh:190,ms:1.3,mb:1.15,nw:NW12},
 {n:'Doom',bio:{h:-60,s:1.3,l:.55,night:1,fires:1,rain:1},mh:300,ms:1.8,mb:.95,nw:NW12}];
const CH_NAMES=[
 ['Scrapyard Wastes','Rustfall Canyon','Storm Junkyard','Crimson Scrapheap','Midnight Wreckyard','Venom Dump','Frostbite Salvage','Golden Junkpile','Void Graveyard','Omega Scrap Throne','Nemesis Scrap Abyss','Apex Scrap Peaks','Eclipse Junkyard','Chaos Scrapstorm','Legend Scrap Throne','Titan Scrap Fortress','Phantom Scrapyard','Inferno Scrap Pits','Celestial Scrapfield','Doom Scrap Throne'],
 ['Toxic Refinery','Dusk Oil Fields','Storm Refinery','Blood Oil Swamp','Midnight Chem Works','Venom Lagoon','Frozen Pipeline','Golden Oil Rigs','Void Reactor','Omega Refinery','Nemesis Chem Abyss','Apex Acid Towers','Eclipse Refinery','Chaos Chem Storm','Legend Oil Kingdom','Titan Refinery','Phantom Chem Works','Inferno Oil Lakes','Celestial Refinery','Doom Chem Kingdom'],
 ['Frozen Pass','Dusk Glacier','Blizzard Peaks','Crimson Tundra','Midnight Icefields','Venom Snowfields','Frostbite Summit','Golden Ice Caves','Void Iceberg','Omega Ice Fortress','Nemesis Ice Abyss','Apex Glacier','Eclipse Frost Hollow','Chaos Blizzard','Legend Ice Throne','Titan Glacier','Phantom Ice Caves','Inferno Frost Rift','Celestial Ice Peaks','Doom Ice Throne'],
 ['Neon Highway','Sunset Boulevard','Storm Speedway','Crimson Strip','Midnight Expressway','Venom City','Frostbite Freeway','Golden Grand Prix','Void Overpass','Omega Raceway','Nemesis Night Circuit','Apex Speedway','Eclipse Boulevard','Chaos Raceway','Legend Grand Prix','Titan Speedway','Phantom Highway','Inferno Raceway','Celestial Circuit','Doom Grand Prix'],
 ['Volcano Forge','Dusk Caldera','Thunder Volcano','Crimson Magma Pits','Midnight Forge','Venom Crater','Frostfire Mountain','Golden Foundry','Void Core','Omega Inferno','Nemesis Core','Apex Caldera','Eclipse Forge','Chaos Inferno','Legend Core','Titan Forge','Phantom Caldera','Inferno Core','Celestial Forge','Doom Core']];
const CH_COL=['#ff8f00','#76ff03','#80d8ff','#ff4fd8','#ff3d00'];
function colX(c,m){// hue / saturation / lightness change of '#rrggbb' or 'rgba(...)'
  let r,g2,b,a=null,mm;if(c[0]==='#'){r=parseInt(c.substr(1,2),16);g2=parseInt(c.substr(3,2),16);b=parseInt(c.substr(5,2),16);}
  else if((mm=c.match(/rgba?\(([^)]+)\)/))){const v=mm[1].split(',').map(Number);[r,g2,b]=v;a=v.length>3?v[3]:null;}else return c;
  r/=255;g2/=255;b/=255;const mx=Math.max(r,g2,b),mn=Math.min(r,g2,b);let h=0,sat=0,l=(mx+mn)/2;
  if(mx!==mn){const d=mx-mn;sat=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g2-b)/d+(g2<b?6:0):mx===g2?(b-r)/d+2:(r-g2)/d+4;h*=60;}
  h=((h+(m.h||0))%360+360)%360;sat=clamp(sat*(m.s||1),0,1);l=clamp(l*(m.l||1),0,1);
  const q=l<.5?l*(1+sat):l+sat-l*sat,p2=2*l-q,hk=h/360,f=t=>{t=(t+1)%1;return t<1/6?p2+(q-p2)*6*t:t<.5?q:t<2/3?p2+(q-p2)*(2/3-t)*6:p2;};
  const R=Math.round(f(hk+1/3)*255),Gc=Math.round(f(hk)*255),Bc=Math.round(f(hk-1/3)*255);
  return a==null?'#'+[R,Gc,Bc].map(v=>v.toString(16).padStart(2,'0')).join(''):'rgba('+R+','+Gc+','+Bc+','+a+')';}
function bioVariant(P,m){const o={};for(const k in P){const v=P[k];o[k]=typeof v==='string'&&k!=='n'?colX(v,m):Array.isArray(v)?v.map(x=>typeof x==='string'?colX(x,m):x):v;}
  ['rain','night','moon','snow','fires','lava'].forEach(f=>{if(m[f])o[f]=1;});if(m.night){o.sunY=.25;o.sunR=.05;}return o;}
function monClone(k,a){const A=ACTS[a],key=k+'_'+a;if(MON[key])return key;const M=MON[k];
  let n=M.boss?A.n.toUpperCase()+' '+M.n:A.n+' '+M.n;if(k==='omega'&&a===9)n='ULTIMA ENGINE';if(k==='omega'&&a>=10)n=A.n.toUpperCase()+' ENGINE';
  // bosses of acts 2-10 get the same base stats in every world, so only the stage level decides how hard they are
  const norm=M.b==='titan'?{hp:12500,atk:130,def:28}:M.b==='crusher'?{hp:5000,atk:112,def:26}:{};
  MON[key]=Object.assign({},M,norm,{n,hue:A.mh,sat:A.ms,bri:A.mb||1,base:k,desc:k==='omega'&&a===ACTS.length-1?'Final boss':k==='omega'?'Chapter boss':M.desc});return key;}
// v16-197: acts 11-15 – new chapter bosses (Omega Engine stays the final boss)
const NBOSS=['dozer','kraken','hydra','mixer',null];
for(let a=1;a<ACTS.length;a++)for(let t=0;t<5;t++){const B0=CHAP[t],A=ACTS[a],nb=t+a*5;
  const bios=B0.bios.map(bi=>{BIO.push(Object.assign(bioVariant(BIO[bi],A.bio),{n:A.n+' '+BIO[bi].n}));return BIO.length-1;});
  const pool=B0.pool.map((pz,z)=>{const p2=pz.map(k=>monClone(k,a));if(a>=2){const ex=CHAP[(t+a)%5].pool[z][(a+z)%CHAP[(t+a)%5].pool[z].length];p2.push(monClone(ex,a));}
    if(A.nw){const L=A.nw.length,q=t*4+z;p2.push(monClone(A.nw[q%L],a),monClone(A.nw[(q+6)%L],a));}return p2;});
  CHAP.push({n:CH_NAMES[t][a],col:colX(CH_COL[t],{h:A.mh*.35,s:1.1}),bios,zones:B0.zones.map(z=>z.startsWith(A.n)?z.replace(A.n,'Ultima'):A.n+' '+z),pool,mini:monClone(B0.mini,a),boss:monClone(a>=10&&NBOSS[t]?NBOSS[t]:B0.boss,a),
    names:B0.names.map(x=>x.startsWith(A.n)?x.replace(A.n,'Ultima'):A.n+' '+x),act:a});}
CHAP.forEach((C,i)=>{C.n=CH_NAMES[i%5][Math.floor(i/5)];});
// v16-203 (Marius 23 nov: 'more stages per chapter' → B: 30 per chapter, 75 chapters = 2250 stages). Stage index i keeps its difficulty
// (stages 1-1500 exactly as before), only the chapter / label changes. OC(i) = the OLD chapter (20 stages) – gear drops & Ascended stay by stage.
const NCH=CHAP.length,SPC=30,NST=NCH*SPC,MINI_J=14,BOSS_J=SPC-1,ZOF=j=>Math.floor(j*4/SPC),ZS=z=>Math.ceil(z*SPC/4),OC=i=>Math.floor(i/20);
function seeded(n){let s=n||1;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
const STAGES=[];
CHAP.forEach((C,c)=>{for(let j=0;j<SPC;j++){const z=ZOF(j),R=seeded(911+c*131+j*17),pool=C.pool[z],pk=()=>pool[Math.floor(R()*pool.length)];
  const n0=Math.min(5,3+Math.floor(j/6)+(c>0?1:0)),mk=n=>{const w=[];for(let k=0;k<n;k++)w.push(pk());return w;};
  let w;
  if(c===0&&j===0)w=[['imp','imp','tire'],['tire','imp','imp','tire']];
  else if(j===MINI_J)w=[mk(n0),mk(Math.min(5,n0+1)),[C.mini,pk(),pk()]];
  else if(j===BOSS_J)w=[mk(n0),mk(Math.min(5,n0+1)),[C.boss]];
  else if(j%5===4)w=[mk(n0),mk(n0),mk(Math.min(5,n0+1))];
  else w=[mk(n0),mk(Math.min(5,n0+(j%2)))];
  STAGES.push({n:C.names[j],c,j,z,oc:OC(c*SPC+j),bio:C.bios[z],w,boss:j===BOSS_J,mini:j===MINI_J});}});
// v14: 1000 stages. Chapter 1 as before, then a steady climb to the last boss (5-20 ≈ ×26, 50-20 ≈ ×345)
const SMK=[[19,6.12],[99,26],[239,66],[439,112],[639,215],[839,300],[999,345],[1099,395],[1199,450],[1299,515],[1399,585],[1499,665]]; // v16-139: acts 11-15 (+500 stages) climb at the act-10 pace
 // tested: these bosses need ≈ Myth/Leg +5 Epic Lv10 · +10 Leg Lv15 · +20 Leg Lv25 · +30 Myth Lv30 · +40 Myth Lv40 · +50 Myth Lv50
// v16-74: the campaign was ~4× faster than planned (2-month test: day 16 = stage 16-20) → chapters 2-12 climb to ×HK_MAX stronger, kept until ch 32, then back to ×1.3 at the end
const HK_MAX=1.75,HK=i=>i<20?1:i<240?1+(HK_MAX-1)*(i-19)/220:i<640?HK_MAX:i<1000?HK_MAX-(HK_MAX-1.3)*(i-639)/360:1.3;
// v16-74: HARD MODE – hard chapter N opens when normal chapter N is cleared (and hard N-1); monsters ×HARD_K, rewards ×HARD_RW
const HARD_K=2.5,HARD_RW=1.5;let HM=0;
const CPX=()=>{const G=TE().G;if(!HM)return G.cp;if(!G.cph)G.cph={best:0,stars:{},ch:0};if(!G.cph.stars)G.cph.stars={};return G.cph;};
const hardOK=()=>TE().G.cp.best>=SPC;
// v16-161 (Marius): ENDGAME RAMP – only the TOP (campaign 1000-1500, towers 300-500) climbs so the finals stay above the strongest possible team.
// EG = how much stronger the very last stage / floor is than before. Computed by tools/endgame.py (python3 tools/endgame.py --apply) – re-run it after new content that raises power.
const EG={camp:116.046,hard:0.87,tw:17358.44,ct:10463.592}; // v16-294: ×6.10 (AWAKENING ×1.5/tier + CRIT DAMAGE: max team 567 M → 3461 M, finals keep the same ratio) // EG-LINE (written by tools/endgame.py)
const EGK=(K,x,a,b)=>K===1||x<=a?1:Math.pow(K,Math.min(1,(x-a)/(b-a)));
// v16-203: stages 1501-2250 (acts 11-15 got 30 stages per chapter) – a second ramp on top: NORMAL 2250 = 1.0 × max, HARD 2250 = 2.0 × max
const EG2={camp:1.398,hard:0.92}; // EG2-LINE (written by tools/endgame.py)
// v16-420 (Marius 29 nov: „mărești puterea la WB, dungeons etc., la battle rămâne”): gear +100 / Ascended enhance / stronger Awakening → Rift Tower, Class Towers and Dungeons
// get NC_K more (ramped: tower floors 50 → 300, Dungeon floors 1 → 30) + the endgame ramp EG.tw / EG.ct re-measured (tools/endgame.py). The CAMPAIGN is NOT changed.
const NC_K=1.17,NC_X=(f,a,b)=>1+(NC_K-1)*Math.min(1,Math.max(0,(f-a)/(b-a)));
const MONX=1.25,DG_HARD=1.3; // v16-190 (Marius 22 nov): campaign monsters +25%, Dungeons +30%
const stageMulN=i=>MONX*stageMul0(i)*HK(i)*EGK(EG.camp,i,999,1499)*EGK(EG2.camp,i,1499,2249);
// v16-201 (Marius 23 nov: "hard must be hard"): HARD chapter N opens only after NORMAL N, so its first stage must not be weaker than the NORMAL boss of N.
// HARD_RAMP: stage 1 of a hard chapter = NORMAL boss power ×HARD_FLOOR, then it climbs smoothly to the old hard boss (×HARD_K) – chapter ends unchanged.
const HARD_FLOOR=1.1,HRC={};
const wPow=i=>{const s=STAGES[i];let p=0;s.w.forEach(w=>w.forEach(t=>{const M=MON[t];p+=M.hp*.25+M.atk*6+M.def*4;}));return p/s.w.length;};
const HARD_RAMP=i=>{const c=Math.floor(i/SPC),a=c*SPC,b=Math.min(NST-1,a+SPC-1),j=i-a;let f=HRC[c];
  if(f==null){const P=x=>stageMulN(x)*stEase0(x)*wPow(x);f=Math.max(1,HARD_FLOOR*P(b)/(HARD_K*P(a)));if(TE().expMul)HRC[c]=f;}
  return Math.pow(f,1-j/(SPC-1));};
const stageMul=i=>stageMulN(i)*(HM?HARD_K*EGK(EG.hard,i,999,1499)*EGK(EG2.hard,i,1499,2249)*HARD_RAMP(i):1);
const GK=i=>1+.12*Math.min(1,Math.max(0,i-15)/45)+.03*Math.min(1,Math.max(0,i-60)/240); // v16-134: monsters grow like a normal team of that stage grew with the new GMUL (Common/Rare early ≈ ×1.0-1.1, Epic/Legendary mid ≈ ×1.2)
const TRK=i=>1+.07*Math.min(1,Math.max(0,i-15)/45); // v16-136: TEAM ROLES – a normal team has 3-4 roles (+5-10%) → monsters +7% (from stage 15); 5 roles = a bit easier, 1-2 roles = a bit harder
// v16-161 (Marius 22 nov: "the power got bigger → make every stage and tower stronger, nobody should reach the end fast"): PK follows how much a normal team of that stage gained
// with Legendary +10, Mythic AWAKENING, Mythic +15%, Ascended +20% and the stronger collections (measured with tools/endgame.py: Epic teams +4%, Legendary +6…+10 / Mythic copies ≈ ×2)
const PKP=[[0,1.04],[100,1.06],[300,1.3],[600,1.7],[900,2]],PK=i=>{if(i<=0)return PKP[0][1];for(let k=1;k<PKP.length;k++){const [a,va]=PKP[k-1],[b,vb]=PKP[k];if(i<=b)return va+(vb-va)*(i-a)/(b-a);}return PKP[PKP.length-1][1];};
const MON_SETX=1.3; // v16-246 (Marius): every piece is a set piece now → all monsters +30% (campaign, towers, Class Towers, Dungeons, World Boss)
const T6K=i=>i<30?1:i>=90?1.2:1+.2*(i-30)/60; // v16-377 (Marius 27 nov): 6th hero in the team (+~20% power) → monsters +20%, ramped in stages 30-90 (the start stays as it was)
const stageMul0=i=>T6K(i)*MON_SETX*stageMulB(i)*GK(i)*TRK(i)*PK(i)*(TE().expMul?TE().expMul(i):1); // v16-99: monsters follow the hero level the game expects at this stage
const stageMulB=i=>{if(i<20)return Math.pow(1.1,i);for(let k=1;k<SMK.length;k++){const [a,va]=SMK[k-1],[b,vb]=SMK[k];if(i<=b)return va*Math.pow(vb/va,(i-a)/(b-a));}return SMK[SMK.length-1][1];};
// fara-garaje: no more money ($) – the garages are gone, battles never give cash
const REWARDX=i=>{const r=REWARD(i);if(!HM)return r;const o={};for(const k in r)o[k]=typeof r[k]==='number'?Math.round(r[k]*HARD_RW):r[k];return o;};
const REWARD=i=>{const s=STAGES[i];return {tk:s.boss?11:s.mini?6:1,gtk:s.boss?7:s.mini?4:1,dm:s.boss?140:s.mini?45:10};}; // v16-203: 30-stage chapters – boss / mini rewards up so every 30 stages give 1.5× of the old 20
const sLabel=i=>(HM?'H ':'')+(STAGES[i].c+1)+'-'+(STAGES[i].j+1);

// ---------------------------------------------------------------- GEAR (works only in battles)
const GSLOT=[
 {k:'tool',n:'Weapon',ic:'tool',st:'atk'},
 {k:'helm',n:'Helmet',ic:'helm',st:'hp'},
 {k:'vest',n:'Battle Armor',ic:'vest',st:'def'},
 {k:'glove',n:'Gloves',ic:'glove',st:'cdmg'},
 {k:'boots',n:'Boots',ic:'boots',st:'aspd'},
 {k:'chip',n:'Power Rune',ic:'chip',st:'en'}];
const GS={};GSLOT.forEach(s=>GS[s.k]=s);
const GSTAT={atk:{n:'Attack',ic:'atk',col:'#ff7043',v:[6,10,15,22,30,40,52]},hp:{n:'HP',ic:'heart',col:'#66bb6a',v:[6,10,15,22,30,40,52]},def:{n:'Defense',ic:'shield',col:'#42a5f5',v:[8,13,20,28,38,50,65]},
 crit:{n:'Crit chance',ic:'crit',col:'#ffca28',v:[3,4,6,8,11,15,19]},cdmg:{n:'Crit damage',ic:'cdmg',col:'#ff3d3d',v:[6,8,11,14,18,22,22]},aspd:{n:'Attack speed',ic:'aspd',col:'#26c6da',v:[4,6,9,13,17,22,28]},en:{n:'Skill damage',ic:'energy',col:'#ffab00',v:[6,10,15,22,30,40,52]}};
const GNAMES={tool:['Rusty Blade','Steel Blade','Riftblade','Duelist Blade','Golden Blade','Titan Breaker','Celestial Blade'],helm:['Cloth Cap','Iron Helm','Sentinel Helm','Carbon Helmet','Golden Helmet','Crown of Cinders','Halo of the Rift'],
 vest:['Padded Armor','Battle Armor','Runed Armor','Sentinel Plate','Golden Plate','Mythic Exo-Suit','Starforged Exo-Suit'],glove:['Cotton Gloves','Leather Gloves','Grip Gloves','Shock Gloves','Golden Gauntlets','Titan Fists','Nova Gauntlets'],
 boots:['Worn Boots','Scout Boots','Iron Boots','Duelist Boots','Golden Boots','Surge Boots','Warp Boots'],chip:['Faded Rune','Power Rune','Attuned Rune','Greater Rune','Golden Rune','Quantum Rune','Singularity Rune']};
// v16-89 (Marius): ASCENDED = gear grade above Mythic (grade 6, gear only) + gear STARS ★1-★5 (merge an identical piece: same slot + same grade)
const ASC={n:'Ascended',c:'#2ef3ff',d:'#04505e'},GG=r=>r>=6?ASC:TE().GRADES[r],GGLOW=['','','','#d070ff','#ffd54a','#ff3d3d','#2ef3ff'];
const GSTARMAX=0,GSTAR_K=.2,ASC_CH=29,GSTARMAX6=20,gsMax=it=>it&&it.r>=6?GSTARMAX6:GSTARMAX; // v16-99: Ascended ★1…★20 (every 5 = new color + new stat)
const gStarK=sr=>{sr=sr||0;return sr<=5?1+GSTAR_K*sr:(1+GSTAR_K*5+.05*(sr-5))*Math.pow(1.03,Math.floor((sr-1)/5));}; // +20% main stat per star · Ascended drops from chapter 30
const STI=(k,t)=>'<img class="sti" src="'+(t&&k!=='off'?'img/ui9/star_'+ST_COL[t]:'img/ui8/star_'+k)+'.webp" alt="★">',starsH=(n,asc,all)=>{let h='';if(n>5){const t=Math.min(3,Math.ceil(n/5)-1),w=n-5*t;for(let i=0;i<5;i++)h+=STI(asc?'asc':'on',i<w?t:t-1);return h;}for(let i=0;i<(all?5:n);i++)h+=STI(i<n?(asc?'asc':'on'):'off');return h;};
const ST_COL=['gold','red','purple','rainbow']; // v16-93: Marius' star pictures
const gStars=it=>it.sr?'<span class="gStr">'+starsH(it.sr,it.r>=6)+'</span>':'';
function starFood(it){return GR().inv.filter(o=>o!==it&&o.s===it.s&&o.r===it.r&&!ownerOf(o)).sort((a,b)=>(a.set?1:0)-(b.set?1:0)||(a.sr||0)-(b.sr||0)||a.lv-b.lv)[0]||null;}
const GMAXLV=10,GSUBN=[0,0,1,1,2,2,3],GINV0=200;const GINV_=()=>{try{const T=TE();return GINV0+(T.VP?T.VP(T.VLV()).bag:0);}catch(e){return GINV0;}};
// v16-164 (tester Wazza4ever: "bag full in campaign = the item is gone"): SOFT bag limit – battles / towers / dungeons may fill the bag up to +150 over the limit (nothing lost);
// while the bag is over its limit only GEAR SUMMON is locked (window BAG FULL → SALVAGE NOW). Only above the hard limit a drop is salvaged (→ parts).
const GOVER=150,GHARD_=()=>GINV_()+GOVER,bagOver=()=>{try{return GR().inv.length>=GINV_();}catch(e){return false;}}; // v16-122: VIP 3/6/9 = +20 bag slots each
const GDROP=[[60,30,9,1,0,0],[30,40,22,7,1,0],[10,30,38,18,4,0],[0,15,35,35,14,1],[0,0,25,42,28,5]];
function GR(){const G=TE().G;if(!G.gear)G.gear={inv:[],eq:{},nid:1,kit:0};const g=G.gear;
  if(!g.kit){g.kit=1;['tool','helm','vest'].forEach(s=>g.inv.push(newItem(s,0)));}
  if(!g.m246){g.m246=1;for(const it of g.inv){if(!SETS[it.set])it.set=rollSet();if(!it.ss)it.ss=rollSS();}} // v16-246: old pieces get a random set + set stat
  if(!g.m205){g.m205=1;let gp=0;for(const it of g.inv){if(it.r>=6){const o=mainOld(it);let sr=it.sr||0;while(sr<GSTARMAX6&&mainV({...it,sr})<o)sr++;for(let l=1;l<(it.lv||1);l++)gp+=gpCost({...it,lv:l});it.sr=sr;it.lv=1;}
    else if(it.sr){const o=mainOld(it);let lv=it.lv||1;while(lv<GLV_MAX&&mainV({...it,lv,sr:0})<o)lv++;it.lv=lv;delete it.sr;}}if(gp){const G=TE().G;G.gp=(G.gp||0)+gp;}}
  // v16-280: the + of every WORN piece becomes the + of its slot; a piece in the bag with a + → back to +1 and 100% of its Gear Parts returned
  if(!g.m280){g.m280=1;const sv=g.slv||(g.slv={}),own={};for(const hid in g.eq)for(const s in g.eq[hid])own[g.eq[hid][s]]=hid;let gp=0;
    for(const it of g.inv){if(it.r>=6||(it.lv||1)<=1)continue;const o=own[it.id];if(o){(sv[o]||(sv[o]={}))[it.s]=Math.max(sv[o][it.s]||1,it.lv);}else{for(let l=1;l<it.lv;l++)gp+=gpCost0({...it,lv:l});it.lv=1;}}
    if(gp){const G=TE().G;G.gp=(G.gp||0)+gp;g.m280gp=gp;}}
  return g;}
function newItem(s,r,set){const g=TE().G.gear;const st=GS[s].st,others=Object.keys(GSTAT).filter(k=>k!==st),sub=[];
  for(let i=0;i<GSUBN[r];i++){const k=others.splice(Math.floor(Math.random()*others.length),1)[0];sub.push([k,Math.round(GSTAT[k].v[r]*.4*10)/10]);}
  const it={id:g.nid++,s,r,lv:1,sub,set:SETS[set]?set:rollSet(),ss:rollSS()};return it;}
// v14: from chapter 6 on the chances keep improving until chapter 50
function gdrop(c){if(c<5)return GDROP[c];const k=Math.min(1,(c-4)/45),A=GDROP[4],Z=[0,0,15,40,40,5]; /* v16-190 (Marius): fewer Mythic drops (late 20% → 5%) */return A.map((v,i)=>Math.round(v+(Z[i]-v)*k));}
// v16-213 (Marius: "still looks like Mythic → Ascended"): Ascended card moved to section 3 (drop only), section 2 = Mythic +1 → +50 only
// v16-212 (Marius 23 nov): gear guide picture – Mythic +50 "<" Ascended (no arrow: a Mythic can not become Ascended)
// v16-205 (Marius 23 nov): Common → Mythic: NO stars, ENHANCE +1 … +50 (every +5 = a bonus) · ASCENDED: no levels, only ★0 … ★20
// v16-420 (Marius 29 nov): ENHANCE +1 … +100 on EVERY grade, ASCENDED too (the + of the slot) – Ascended keeps its stars (duplicates) on top.
// Every enhance bonus is 10% stronger (+1 = +13.2% main instead of +12%, extra stats +5.5% per step, +45 ×1.54, +50 ×1.571), new main bonuses +75 ×1.25 and +100 ×1.25.
// Ascended: main stat × √(enhance factor) – an Ascended +N always beats a Mythic +N, an Ascended +1 is exactly the old Ascended.
const GMAXR=[100,100,100,100,100,100,100],gMax=it=>GMAXR[it.r],GLV_MAX=100;
const GMS_MM={45:1.54,50:1.5714,75:1.25,100:1.25},GMS_SK=.055;
const GMS_SUB=lv=>{let n=0;for(let l=5;l<=Math.min(lv||1,GLV_MAX);l+=5)if(!GMS_MM[l])n++;return n;},GMS_MUL=lv=>{let m=1;for(const l in GMS_MM)if((lv||1)>=+l)m*=GMS_MM[l];return m;};
const ENH_F=lv=>(1+.132*(Math.min(GLV_MAX,lv||1)-1))*GMS_MUL(lv),ENH_FC=lv=>(1+.055*(Math.min(GLV_MAX,lv||1)-1))*GMS_MUL(lv); // +5 … +40 = extra stats +5% each · +45 = main ×1.4 · +50 = main ×1.43 (×2 in total = what ★5 gave before; levels up to +40 give exactly the old values)
const ASC_A0=11.467,ASC_STEP=1.0382; // Ascended ★0 = 1.3 × Mythic +50 · ★20 = the old Ascended max (Lv 60 ★20)
function rollR(c,bump){const w=gdrop(c);let r=Math.random()*100,k=0;for(;k<5;k++){r-=w[k];if(r<0)break;}if(bump&&Math.random()<.5)k++;k=Math.min(5,k);if(k===5&&c>=ASC_CH&&Math.random()<.15*Math.min(1,(c-ASC_CH+1)/21))k=6;return k;}
// v16-224 (Marius): an ASCENDED piece → announcement for the whole server (golden banner + chat)
function ascBrag(L,src){try{L=L.filter(it=>it&&it.r>=6);if(L.length&&window.ONLINE&&ONLINE.brag&&!(TE().SEC&&TE().SEC.tst))ONLINE.brag('gear',{items:L.map(it=>({s:it.s,set:it.set||''})),src});}catch(e){}}
function dropItem(c,bump){const g=GR();const rr=rollR(c,bump),it=newItem(GSLOT[Math.floor(Math.random()*6)].k,rr,rollSet(rr));if(rr>=6)ascBrag([it],'camp');if(svAuto(it)){salvPkGive([it]);return {it,sold:salvageV(it),auto:1};}if(g.inv.length>=GHARD_()){return {it,sold:salvageV(it)};}g.inv.push(it);return g.inv.length>GINV_()?{it,over:1}:{it};}
const itemById=id=>id?GR().inv.find(i=>i.id===id):null;
const ASC_K=1.2,subV=(it,v)=>Math.round(v*(it.r>=6?ASC_K:1)*(1+GMS_SK*GMS_SUB(it.lv||1))*10)/10; // v16-161 (Marius): ASCENDED gear +20% (main + extra stats)
const mainV=it=>GS[it.s].st==='cdmg'?cdmgV(it):Math.round(GSTAT[GS[it.s].st].v[it.r]*(it.r>=6?ASC_K*ASC_A0*Math.pow(ASC_STEP,Math.min(GSTARMAX6,it.sr||0))*Math.sqrt(ENH_F(it.lv)):ENH_F(it.lv))*10)/10;
// v16-294 (Marius 24 nov): GLOVES = CRIT DAMAGE (no more crit chance on gloves: Mythic +50 gave 206% chance). +1 → +50 = ×6.9 · Ascended ★0 = 1.3 × Mythic +50, ★20 ×2.1
const cdmgV=it=>Math.round(GSTAT.cdmg.v[it.r]*(it.r>=6?6.9*1.3*Math.pow(ASC_STEP,Math.min(GSTARMAX6,it.sr||0))*Math.sqrt(ENH_FC(it.lv)):ENH_FC(it.lv))*10)/10;
const mainOld=it=>Math.round(GSTAT[GS[it.s].st].v[it.r]*(it.r>=6?ASC_K:1)*(1+.12*(it.lv-1))*gStarK(it.sr)*10)/10; // before v16-205 (migration only)
// v16-307 (Marius 25 nov): the white band of every piece = LVL of the hero who wears it (follows the hero level automatically). Every LVL = +0.1% main stat, every 10 LVL a BOOST +5% (only ATK / HP / DEF pieces: Tool, Helmet, Battle Armor) and a new colour.
const ILV_ST={atk:1,hp:1,def:1},ILV_L=.1,ILV_10=5,ILV_P=lv=>Math.round(((lv||0)*ILV_L+Math.floor((lv||0)/10)*ILV_10)*10)/10,iLvOf=it=>{const o=ownerOf(it);return o?((TE().lvOf&&TE().lvOf(o))||1):0;},iLvK=lv=>1+ILV_P(lv)/100,iLvCol=lv=>{const t=Math.floor(lv/10);return t?`hsl(${(110+t*9)%360},88%,64%)`:'#e0e0e0';};
const gLvTxt=it=>{const l=it._lv||iLvOf(it);return l?`<i style="font-style:normal;color:${iLvCol(l)}">LVL ${l}</i>`:'LVL —';};
const GMS_LIST=()=>{const o=[];for(let l=5;l<=GLV_MAX;l+=5)o.push([l,GMS_MM[l]?'Main stat ×'+GMS_MM[l].toFixed(2):'Extra stats +'+(GMS_SK*100).toFixed(1)+'%']);return o;}; // +12% of the base value per level (Lv 50 = ×6.9)
const itemName=it=>it.set&&SETS[it.set]?SETS[it.set].p[GSLOT.indexOf(GS[it.s])]:GNAMES[it.s][it.r];
const upCost=it=>Math.round(150*Math.pow(it.r+1,1.6)*Math.pow(1.4,Math.min(it.lv,10)-1)*Math.pow(1.08,Math.max(0,it.lv-10))/10)*10;
// fara-garaje: salvage no longer gives garage parts – only Gear Parts + a little Essence
const SALV_ES=[.02,.04,.08,.15,.3,.6,1.2]; // v16-251 (Marius): salvage also gives a little hero ESSENCE (× the Essence of one stage)
function salvPk(list){const T=TE(),EU=T.ESS_U?T.ESS_U():0,o={};for(const it of list)o.ess=(o.ess||0)+EU*SALV_ES[Math.min(6,it.r)];return o;}
function salvPkGive(list){const T=TE(),o=salvPk(list);o.ess=Math.max(o.ess>0?1:0,Math.round(o.ess||0));if(!o.ess)delete o.ess;if(o.ess)T.G.ess=(T.G.ess||0)+o.ess;return o;}
const pkTxt=o=>{const T=TE();return o.ess?T.ESI+' +'+T.nf(o.ess):'';};
const salvageV=it=>Math.max(1,Math.round(4*Math.pow(it.r+1,1.8)*(1+(it.sr||0)))); // v16-99: salvage gives GEAR PARTS (= old money ÷ 10)
const gpCost0=it=>Math.max(1,Math.round(upCost(it)/10)); // v16-99 cost per piece (v16-280: only for the refund of old upgrades)
// v16-280 (Marius 24 nov): SLOT UPGRADES – the +1 … +50 belongs to the hero's SLOT (g.slv[hero][slot]), not to the piece ("classic" system).
// Any Common–Mythic piece put in that slot gets the slot's +. Ascended keeps its own stars. A free piece in the bag is +1.
// The cost no longer depends on the grade of the piece (else: upgrade with a Common, then swap in a Mythic) – it grows with the level, ×2 (never lost now)
const slotCost0=lv=>Math.max(1,2*Math.round(150*Math.pow(1+(lv-1)/10,1.6)*Math.pow(1.4,Math.min(lv,10)-1)*Math.pow(1.08,Math.max(0,lv-10))/10));
const slotCost=lv=>Math.max(1,Math.round(slotCost0(lv)*1.5)); // v16-406 (Marius 28 nov: „level up mai greu la echipamente”) ×1.5 – old levels are refunded at the old price (g.s15)
// v16-423 (Marius 29 nov: „sunt prea mari”): new levels cost ×1.25 of the old price (ENH_C, was ×2 in v16-420); +51 … +100 = the +50 price +1% a level
// (≈ a year for a very active player at the end of the campaign to have the whole team at +100) – levels bought before are refunded at their old price (g.s18)
const ENH_C=1.25,slotCostN=lv=>Math.max(1,Math.round(slotCost(Math.min(lv,50))*ENH_C*Math.pow(1.01,Math.max(0,lv-50))));
const gpCost=it=>slotCostN(it.lv||1);
const SLV=(hid,s)=>{const v=GR().slv;return (v&&v[hid]&&v[hid][s])||1;};
const eLv=(it,hid)=>!hid?it.lv:SLV(hid,it.s); // v16-420: Ascended takes the slot + too
function slvSync(){s15Mig();const g=GR(),sv=g.slv||(g.slv={}),own={};for(const hid in g.eq)for(const s in g.eq[hid])own[g.eq[hid][s]]=hid;
  for(const it of g.inv){const o=own[it.id];it.lv=(o&&sv[o]&&sv[o][it.s])||1;}}
function slvRefund(hid){const g=GR(),v=(g.slv||{})[hid],o=((g.s15||{})[hid])||{},o2=((g.s18||{})[hid])||{};let c=0;if(v)for(const s in v)for(let l=1;l<v[s];l++)c+=l<(o[s]||0)?slotCost0(l):l<(o2[s]||0)?slotCost(l):slotCostN(l);if(g.s15)delete g.s15[hid];if(g.s18)delete g.s18[hid];return c;}
function s15Mig(){const g=GR(),v=g.slv||{};if(!g.m406){g.m406=1;g.s15={};for(const h in v)g.s15[h]={...v[h]};}if(!g.m418){g.m418=1;g.s18={};for(const h in v)g.s18[h]={...v[h]};}} // v16-420: s18 = slot levels bought at the price before ×2
const slvTier=lv=>Math.min(10,Math.floor((lv||1)/5));
const SLV_COL=['#9e9e9e','#69f0ae','#40c4ff','#448aff','#b388ff','#ea5cff','#ff4081','#ff9100','#ff3d00','#ff1744','#ffd54a']; // v16-311 (Marius): real colour already from +5 (no more white) // corner badge colour: every +5 a new colour
const GPN=n=>TE().GPI+' '+TE().nf(n);
function ownerOf(it){const eq=GR().eq;for(const hid in eq)for(const s in eq[hid])if(eq[hid][s]===it.id)return hid;return null;}
function heroGear(hid,ov){const eq=GR().eq[hid]||{},o=[];for(const sl of GSLOT){const it=ov&&(sl.k in ov)?ov[sl.k]:itemById(eq[sl.k]);if(it)o.push(it);}return o;}
const ZB={atk:0,hp:0,def:0,crit:0,cdmg:0,aspd:0,en:0};
// ---------------------------------------------------------------- v16-51: HERO SETS (Marius: 6 special pieces per class; every extra piece unlocks a bonus, battle only)
// a set piece is a normal item (any grade from Rare up) with it.set = class key; the bonus counts only on a hero of THAT class
const SETS={
 engine:{n:'Iron Piston',p:['Piston Hammer','Piston Helm','Piston Plate','Hydraulic Fists','Piston Boots','Engine Core'],t:[[['hp',8]],[['def',10]],[['atk',8]],[['hp',10]],[['def',15],['en',15]]]},
 tuning:{n:'Nitro Rush',p:['Nitro Impact Gun','Nitro Racing Helmet','Nitro Racing Vest','Nitro Gloves','Nitro Jet Boots','Nitro Race ECU'],t:[[['atk',8]],[['crit',4]],[['aspd',8]],[['atk',10]],[['crit',6],['aspd',10]]]},
 inspect:{n:'Laser Scope',p:['Laser Scanner','Scope Helmet','Circuit Vest','Laser Gloves','Light-Strip Boots','Scan Crystal'],t:[[['atk',8]],[['crit',4]],[['en',10]],[['atk',10]],[['crit',6],['en',15]]]},
 service:{n:'Field Medic',p:['Healing Wrench','Medic Helmet','Medic Vest','Healing Gloves','Medic Boots','Heart Chip'],t:[[['hp',8]],[['en',10]],[['def',8]],[['hp',10]],[['en',20],['hp',8]]]},
 paint:{n:'Color Storm',p:['Rainbow Spray Gun','Painter Mask','Splash Vest','Dripping Gloves','Splash Boots','Palette Chip'],t:[[['atk',8]],[['en',10]],[['hp',8]],[['atk',10]],[['en',15],['aspd',10]]]},
 elec:{n:'Thunder Coil',p:['Tesla Wrench','Coil Helmet','Battery Vest','Arc Gloves','Spark Boots','Thunder Cell'],t:[[['atk',8]],[['aspd',8]],[['en',10]],[['atk',10]],[['aspd',10],['crit',6]]]}};
// v16-246 (Marius 23 nov): EVERY gear piece is a set piece (6 sets = the 6 classes, same chance each, all grades, all sources).
// Every set piece has its own random SET STAT (it.ss); on a hero of that class it adds SET_P[grade] % of that stat (doubles allowed).
// All active set pieces of the same grade (2+) → the whole set bonus ×1.5. The Legend class / Torque King set are gone.
const SETCOL={engine:'#ff6d00',tuning:'#00b0ff',inspect:'#2979ff',service:'#00e5b0',paint:'#ff2d8a',elec:'#00e676'}; // v16-246: brighter set glow
const SETK=Object.keys(SETS),SET_STATS=['atk','hp','def','crit','aspd','en'],SET_P=[2,3,4,6,8,10,12],SET_SAME=1.5;
const rollSet=()=>SETK[Math.floor(Math.random()*SETK.length)],rollSS=()=>SET_STATS[Math.floor(Math.random()*SET_STATS.length)];
// Mythic heroes now belong to the class of their battle role (the mage Torque King → Electrical, Chroma → Paint)
const MYTH_CLS={m5_0:'elec',m5_1:'tuning',m5_2:'service',m5_3:'engine',m5_4:'inspect',m5_5:'inspect',m5_6:'paint',m5_7:'service',m5_8:'tuning',m5_9:'engine',m5_10:'engine',m5_11:'tuning'}; // v16-447: KILOWATT = TANK (engine)
function clsOf(h){if(!h)return 'engine';if(h.crew)return 'crew';const k=h.sp||'all';return k==='all'?(MYTH_CLS[h.id]||'engine'):k;}
// v16-166 (tester Wazza4ever: "the set buff does not apply on Goliath"; Marius OK): MYTHIC heroes (class Legend) count the Torque King set OR the set of
// the class that matches their battle ROLE (Goliath tank → Iron Piston, Ignis support → Field Medic, mage → Color Storm / Thunder Coil …) – the one with more pieces
function setKeys(h){return h&&h.crew?[]:[clsOf(h)];}
function setKeyOf(h,items){return setKeys(h)[0];}
function setCount(h,items){const k=setKeyOf(h,items);return items.filter(it=>it.set===k).length;}
// v16-340 (Marius 26 nov: "how can Mythic be better than Transcended?"): ASCENDED counts as MYTHIC here – an Ascended piece no longer breaks a Mythic set ×1.5
const sgR=r=>Math.min(5,r),setSame=L=>L.length>=2&&L.every(o=>sgR(o.r)===sgR(L[0].r));
const setPct=(it,same)=>Math.round(SET_P[Math.min(6,it.r)]*(same?SET_SAME:1)*10)/10;
function setBon(h,items){const b={atk:0,hp:0,def:0,crit:0,cdmg:0,aspd:0,en:0},k=setKeyOf(h,items);if(!SETS[k])return b;const L=items.filter(it=>it.set===k),same=setSame(L);
  for(const it of L)b[it.ss||'atk']+=setPct(it,same);return b;}
const setTierTxt=t=>t.map(([k,v])=>GSTAT[k].n+' +'+v+'%').join(' · ');
function setPcs(k,items){return '<div class="setPc">'+GSLOT.map((sl,i)=>{const on=(items||[]).some(it=>it.set===k&&it.s===sl.k);return `<div class="${on?'on':''}"><img src="img/ui4/st_${k}_${sl.k}.webp" alt=""><small>${SETS[k].p[i]}</small></div>`;}).join('')+'</div>';}
const SET_RULE='Every set piece has 1 random <b>SET STAT</b>: Common +2% · Uncommon +3% · Rare +4% · Epic +6% · Legendary +8% · Mythic +10% · Ascended +12%. All set pieces the <b>same grade</b> (2+) → <b>×1.5</b> (Ascended counts as Mythic).';
// v16-250 (Marius: "what are these?"): the round badge shows the PIECE ICON (not its name); the piece you opened is marked ◀ THIS PIECE
const setIco=it=>`<img src="img/ui4/st_${it.set}_${it.s}.webp" alt="" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 1px 1px #000)">`;
function setBlock(k,n,L,cur){if(!L||!L.length)return '<div class="setBl"><div><span>'+SET_RULE+'</span></div></div>';const same=setSame(L);
  return '<div class="setBl">'+L.map(it=>`<div class="on"><b>${setIco(it)}</b><span><em style="font-style:normal;color:${GG(it.r).c}">${GS[it.s].n}</em> · ${GSTAT[it.ss||'atk'].n} +${setPct(it,same)}%${cur&&it.id===cur?' <em style="font-style:normal;color:#ffd54a">◀ THIS PIECE</em>':''}</span><i>✓</i></div>`).join('')+
  `<div class="${same?'on':''}"><b style="font-size:11px!important">×${SET_SAME}</b><span>All set pieces the same grade${same?'':' (not yet)'}</span><i>${same?'✓':'🔒'}</i></div></div>`;}
// v16-51: HERO COLLECTION = battle bonus (replaces the old Mechanics collection income bonus). Complete a color → all battle heroes get it
const CBON=[[['hp',5]],[['atk',5]],[['def',8]],[['hp',8]],[['atk',10]],[['hp',8],['atk',8],['def',8]]]; // v16-161 (Marius): stronger (was 3/3/5/5/6/5)
// v16-161 (Marius): STAR COLLECTION – when ALL battle heroes of a grade reach a step, every battle hero gets the bonus (Common–Epic: +5…+50 · Legendary: +3…+15 · Mythic: Awakened I…V)
const SC_TH=[[5,10,20,30,40,50],[5,10,20,30,40,50],[5,10,20,30,40,50],[5,10,20,30,40,50],[3,6,9,12,15],[1,2,3,4,5]]; // v16-301: Legendary max +15
const SC_B=[[['hp',[1,1,2,2,2,3]]],[['atk',[1,1,2,2,2,3]]],[['def',[2,2,2,3,3,3]]],[['crit',[1,1,1,1,1,2]]],[['atk',[3,3,4,4,6]],['hp',[3,3,4,4,6]]],[['atk',[3,3,4,5,5]],['hp',[3,3,4,5,5]],['def',[3,3,4,5,5]]]];
function scInfo(){const T=TE(),L=T.HEROES.filter(h=>h.cat==='m'&&!h.soon);return [0,1,2,3,4,5].map(gr=>{const a=L.filter(h=>h.gr===gr),v=a.map(h=>{const o=T.G.h.own[h.id];return !o?-1:gr===5?T.mTier(o.s):o.s;}),mn=a.length?Math.min(...v):-1;
  return {gr,tot:a.length,mn,steps:SC_TH[gr].filter(t=>mn>=t).length,next:SC_TH[gr].find(t=>mn<t),low:a.filter((h,i)=>v[i]===mn).length};});}
// v16-375 (Marius 27 nov): TORQUE CRYSTALS – every NEW hero in the collection + every + (Legendary +, Mythic Awakening tier) gives crystals;
// crystals are NOT spent: they fill the CRYSTAL COLLECTION (20 steps) → permanent bonus for every battle hero. Max with all 55 heroes = 19,830
const CRY_NEW=[5,10,20,40,100,300],CRY_PLUS=[1,2,3,5,20,150],CRYI='<img class="tki" src="img/ui9/tcrystal.webp" alt="Torque Crystal">';
const CRY_T=[100,250,500,800,1200,1700,2300,3000,3800,4700,5700,6800,8000,9300,10700,12200,13800,15500,17500,19830];
const CRY_B=[[['hp',2]],[['atk',2]],[['def',2]],[['cdmg',2]],[['crit',1]],[['hp',3]],[['atk',3]],[['def',3]],[['cdmg',2]],[['crit',1]],[['hp',4]],[['atk',4]],[['def',4]],[['cdmg',3]],[['crit',1]],[['hp',3]],[['atk',3]],[['def',3]],[['cdmg',3]],[['hp',3],['atk',3],['def',3]]]; // total: HP/ATK/DEF +15% · CRIT DMG +10% · CRIT +3%
function cryHero(h){const T=TE(),d=T.G.h.disc[h.id],o=T.G.h.own[h.id];let c=d||o?CRY_NEW[h.gr]:0;if(o){const s=o.s||0;c+=(h.gr===5?T.mTier(s):Math.min(s,T.hMaxS(h)))*CRY_PLUS[h.gr];}return c;}
function cryMaxHero(h){const T=TE();return CRY_NEW[h.gr]+(h.gr===5?5:T.hMaxS(h))*CRY_PLUS[h.gr];}
function cryInfo(){const T=TE(),L=T.HEROES.filter(h=>h.cat==='m'&&!h.soon);let n=0,mx=0;const by=[0,0,0,0,0,0],bm=[0,0,0,0,0,0];L.forEach(h=>{const c=cryHero(h),m=cryMaxHero(h);n+=c;mx+=m;by[h.gr]+=c;bm[h.gr]+=m;});
  const steps=CRY_T.filter(t=>n>=t).length;return {n,mx,steps,next:CRY_T[steps],by,bm};}
let cbK='',cbV=null;
function collInfo(){const T=TE(),L=T.HEROES.filter(h=>h.cat==='m'&&!h.soon);return [0,1,2,3,4,5].map(gr=>{const a=L.filter(h=>h.gr===gr);return {gr,tot:a.length,n:a.filter(h=>T.G.h.disc[h.id]).length};});}
function collBon(){const T=TE(),O=T.G.h.own;let ss=0;for(const id in O)ss+=O[id].s||0;const k=Object.keys(T.G.h.disc).length+'/'+Object.keys(O).length+'/'+ss;if(k===cbK&&cbV)return cbV;const b={atk:0,hp:0,def:0,crit:0,cdmg:0,aspd:0,en:0};
  collInfo().forEach(c=>{if(c.tot&&c.n>=c.tot)CBON[c.gr].forEach(([s,v])=>b[s]+=v);});
  scInfo().forEach(c=>SC_B[c.gr].forEach(([st,a])=>{for(let i=0;i<c.steps;i++)b[st]+=a[i];}));
  {const ci=cryInfo();for(let i=0;i<ci.steps;i++)CRY_B[i].forEach(([st,v])=>b[st]+=v);}cbK=k;cbV=b;return b;} // v16-375 CRYSTAL COLLECTION
function gearBon(items,hid){const b={atk:0,hp:0,def:0,crit:0,cdmg:0,aspd:0,en:0};for(let it of items){if(hid)it={...it,lv:eLv(it,hid)};b[GS[it.s].st]+=hid&&ILV_ST[GS[it.s].st]?Math.round(mainV(it)*iLvK((TE().lvOf&&TE().lvOf(hid))||1)*10)/10:mainV(it);for(const [k,v] of it.sub)b[k]+=subV(it,v);}return b;} // v16-280: + of the hero's slot
// item picture: rarity glow + drawn glyph
// ---------------------------------------------------------------- v14: item pictures – every grade has its own drawing (36 items)
const IMAT=[{b:'#8d6e57',h:'#c9a68a',l:'#4a3527',a:'#b5562a',t:'#d9c3a5'},{b:'#8fa3a0',h:'#eef6f3',l:'#4d5d59',a:'#43c463',t:'#2e7d32'},{b:'#3f7fd6',h:'#d6ecff',l:'#123a78',a:'#40c4ff',t:'#82b1ff'},
 {b:'#6a3fa6',h:'#e2c6ff',l:'#25103f',a:'#ea5cff',t:'#b388ff'},{b:'#e6a817',h:'#fff6c2',l:'#8a5600',a:'#ff2d55',t:'#ffe082'},{b:'#4a0f14',h:'#ff8a65',l:'#140204',a:'#ff1744',t:'#ffd180'},{b:'#0a5a66',h:'#b8fbff',l:'#02262c',a:'#2ef3ff',t:'#e0fdff'}];
function IA(x,r){const m=IMAT[r];
  const met=(x0,y0,x1,y1,c)=>{c=c||m;const gr=x.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,c.h);gr.addColorStop(.45,c.b);gr.addColorStop(1,c.l);return gr;};
  const P=(pts,close)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(close!==false)x.closePath();};
  const out=(w)=>{x.lineWidth=w||3;x.strokeStyle='rgba(10,6,4,.85)';x.stroke();};
  const shine=(x0,y0,w,h,a)=>{x.save();x.globalAlpha=a||.55;x.fillStyle='#fff';rr(x,x0,y0,w,h,Math.min(w,h)/2);x.fill();x.restore();};
  const gem=(cx,cy,R,col)=>{x.save();x.shadowColor=col;x.shadowBlur=10;x.fillStyle=col;P([[cx,cy-R],[cx+R,cy],[cx,cy+R],[cx-R,cy]]);x.fill();x.restore();out(1.5);x.fillStyle='rgba(255,255,255,.7)';P([[cx,cy-R*.75],[cx+R*.45,cy-R*.1],[cx+R*.05,cy-R*.05]]);x.fill();};
  const spark=(cx,cy,R,col)=>{x.save();x.fillStyle=col||'#fff';x.globalAlpha=.9;P([[cx,cy-R],[cx+R*.22,cy-R*.22],[cx+R,cy],[cx+R*.22,cy+R*.22],[cx,cy+R],[cx-R*.22,cy+R*.22],[cx-R,cy],[cx-R*.22,cy-R*.22]]);x.fill();x.restore();};
  const flame=(cx,cy,w,h,ang)=>{x.save();x.translate(cx,cy);x.rotate(ang||0);for(const [k,c] of [[1,'#ff3d00'],[.72,'#ff9100'],[.42,'#ffe57f']]){x.fillStyle=c;x.beginPath();x.moveTo(-w*k,0);x.quadraticCurveTo(-w*k,-h*k*.6,0,-h*k);x.quadraticCurveTo(w*k,-h*k*.6,w*k,0);x.quadraticCurveTo(0,w*k*.8,-w*k,0);x.fill();}x.restore();};
  const rust=()=>{if(r)return;x.fillStyle='rgba(150,60,20,.55)';for(let i=0;i<9;i++){const a=i*2.4,d=12+i*3.1;circ(x,64+Math.cos(a)*d*.9,64+Math.sin(a)*d*.9,2.2+(i%3));}};
  const glow=()=>{if(r<3)return;x.save();x.globalCompositeOperation='lighter';const g2=x.createRadialGradient(64,64,10,64,64,62);g2.addColorStop(0,m.a+'55');g2.addColorStop(1,m.a+'00');x.fillStyle=g2;x.fillRect(0,0,128,128);x.restore();};
  return {m,met,P,out,shine,gem,spark,flame,rust,glow};}
const IDRAW={
 tool(x,r){const {m,met,P,out,shine,gem,spark,flame,rust,glow}=IA(x,r);glow();
  if(r===3){// impact gun
    x.save();x.translate(64,66);x.rotate(-.12);x.fillStyle=met(0,-30,0,30);rr(x,-40,-26,62,30,10);x.fill();out();x.fillStyle='#1b1b1f';rr(x,-24,0,22,42,6);x.fill();out();
    x.fillStyle=met(0,26,0,48,IMAT[3]);rr(x,-30,36,40,16,5);x.fill();out();x.fillStyle=m.a;x.fillRect(-24,42,8,4);x.fillStyle=met(20,-20,20,0,IMAT[1]);rr(x,20,-20,16,18,3);x.fill();out();
    x.fillStyle='#263238';rr(x,34,-16,14,10,2);x.fill();out(2);shine(-34,-22,40,5);x.fillStyle=m.a;x.fillRect(-36,-8,10,3);x.restore();return;}
  if(r===5){// titan breaker
    x.save();x.translate(64,64);x.rotate(-.7);x.fillStyle=met(-5,0,5,0,IMAT[5]);rr(x,-6,-10,12,62,5);x.fill();out();x.fillStyle='#111';for(let i=0;i<4;i++)x.fillRect(-6,26+i*7,12,3);
      x.fillStyle=met(0,-42,0,-12);rr(x,-34,-44,68,34,8);x.fill();out();x.strokeStyle=m.a;x.lineWidth=2.5;x.shadowColor=m.a;x.shadowBlur=8;x.beginPath();x.moveTo(-26,-38);x.lineTo(-12,-28);x.lineTo(-18,-18);x.moveTo(10,-40);x.lineTo(4,-28);x.lineTo(18,-20);x.stroke();x.shadowBlur=0;
      flame(-30,-30,9,22,-1.4);flame(30,-30,9,22,1.4);x.restore();spark(30,24,7,'#ffd180');spark(100,98,5,'#ff8a65');return;}
  x.save();x.translate(64,64);x.rotate(-.78);
  const L=r===2?96:r===4?84:78,hw=r===2?7:8;
  x.fillStyle=met(-hw,0,hw,0);rr(x,-hw,-L/2+12,hw*2,L-14,hw);x.fill();out();
  if(r===2){x.fillStyle='#212121';rr(x,-hw-1,14,hw*2+2,30,5);x.fill();out(2);x.fillStyle='#fafafa';circ(x,0,-2,11);x.lineWidth=3;x.strokeStyle='#263238';x.stroke();x.strokeStyle='#e53935';x.lineWidth=2;x.beginPath();x.moveTo(0,-2);x.lineTo(6,-8);x.stroke();}
  const head=(y,flip)=>{x.save();x.translate(0,y);if(flip)x.scale(1,-1);
    if(r===4||r===2){x.fillStyle=met(-16,-16,16,16);circ(x,0,-4,16);out();x.fillStyle=m.l;circ(x,0,-4,8);if(r===4)gem(0,-4,7,'#ff1744');else{x.fillStyle='#cfd8dc';circ(x,0,-4,5);}}
    else{x.fillStyle=met(-16,-18,16,6);x.beginPath();x.arc(0,-6,15,0,TAU);x.fill();out();x.save();x.globalCompositeOperation='destination-out';x.fillRect(-6,-24,12,16);x.restore();}
    x.restore();};
  head(-L/2+8);if(r===1)head(L/2-8,1);
  shine(-hw+2,-L/2+16,3,L-30,.45);x.restore();rust();
  if(r===4){spark(28,30,7,'#fff8e1');spark(98,96,5,'#fff8e1');}},
 helm(x,r){const {m,met,P,out,shine,gem,spark,flame,glow}=IA(x,r);glow();
  if(r===5){// crown of gears
    x.fillStyle=met(0,40,0,96,IMAT[4]);P([[22,92],[18,48],[38,66],[50,36],[64,60],[78,36],[90,66],[110,48],[106,92]]);x.fill();out();
    x.fillStyle=m.b;rr(x,20,84,88,16,5);x.fill();out();for(const [cx,cy] of [[18,46],[50,34],[78,34],[110,46]]){x.fillStyle=met(cx-8,cy-8,cx+8,cy+8,IMAT[4]);for(let i=0;i<8;i++){const a=i/8*TAU;x.save();x.translate(cx,cy);x.rotate(a);x.fillRect(-2.5,-9,5,4);x.restore();}circ(x,cx,cy,7);out(2);}
    gem(64,74,9,'#ff1744');gem(38,90,5,'#00e5ff');gem(90,90,5,'#76ff03');flame(64,30,8,20);return;}
  if(r===2){// welding mask
    x.fillStyle=met(30,24,98,104);P([[34,26],[94,26],[102,60],[96,100],[32,100],[26,60]]);x.fill();out();x.fillStyle='#0d1b2a';rr(x,40,48,48,18,4);x.fill();out(2);
    x.save();x.globalAlpha=.6;x.fillStyle='#4fc3f7';rr(x,43,51,20,5,2);x.fill();x.restore();x.fillStyle=m.l;rr(x,50,78,28,14,4);x.fill();x.fillStyle='#000';for(let i=0;i<4;i++)x.fillRect(54+i*6,81,3,8);return;}
  // domes
  const base=r===0?'#7d6b5d':null;x.fillStyle=met(30,24,98,84,r===0?{h:'#b8a690',b:'#7d6b5d',l:'#45392f'}:m);
  x.beginPath();x.moveTo(22,80);x.quadraticCurveTo(22,26,64,24);x.quadraticCurveTo(106,26,106,80);x.closePath();x.fill();out();
  if(r===0){x.fillStyle='#5d4e42';P([[60,80],[112,80],[118,92],[66,92]]);x.fill();out();x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([3,3]);x.lineWidth=1.5;x.beginPath();x.moveTo(64,26);x.lineTo(64,80);x.stroke();x.setLineDash([]);circ(x,64,25,4);return;}
  x.fillStyle=met(0,78,0,94);rr(x,14,78,100,14,7);x.fill();out();
  if(r===1){x.fillStyle=m.l;rr(x,58,24,12,56,5);x.fill();x.fillStyle='#ffeb3b';rr(x,30,62,68,6,3);x.fill();}
  if(r===3){x.fillStyle='#101418';x.beginPath();x.moveTo(30,62);x.quadraticCurveTo(64,48,98,62);x.lineTo(96,78);x.lineTo(32,78);x.closePath();x.fill();out(2);x.save();x.globalAlpha=.7;x.fillStyle=m.a;rr(x,40,62,40,5,2);x.fill();x.restore();
    x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(38+i*9,30);x.lineTo(30+i*9,58);x.stroke();}}
  if(r===4){x.fillStyle=met(56,8,72,30,IMAT[4]);P([[58,26],[64,6],[70,26]]);x.fill();out(2);x.fillStyle='#c62828';rr(x,60,10,8,22,3);x.fill();gem(64,52,8,'#ff1744');spark(26,30,6,'#fff8e1');}
  shine(36,34,26,6,.5);},
 vest(x,r){const {m,met,P,out,shine,gem,spark,flame,rust,glow}=IA(x,r);glow();
  const body=[[34,18],[48,18],[64,34],[80,18],[94,18],[110,40],[102,56],[96,52],[96,112],[32,112],[32,52],[26,56],[18,40]];
  if(r===0){x.fillStyle=met(32,20,96,112);P([[40,40],[88,40],[92,112],[70,112],[64,84],[58,112],[36,112]]);x.fill();out();x.fillStyle=m.l;rr(x,40,14,8,30,3);x.fill();rr(x,80,14,8,30,3);x.fill();
    x.fillStyle=m.h;rr(x,52,48,24,16,3);x.fill();out(2);x.fillStyle='#c9a227';circ(x,44,42,3.5);circ(x,84,42,3.5);x.fillStyle='rgba(60,40,20,.5)';rr(x,74,86,12,10,2);x.fill();rust();return;}
  x.fillStyle=met(18,18,110,112,r===1?{h:'#e6ff8a',b:'#9ccc28',l:'#4f6b0e'}:m);P(body);x.fill();out();
  x.save();x.globalCompositeOperation='destination-out';P([[48,18],[64,34],[80,18],[72,18],[64,26],[56,18]]);x.fill();x.restore();
  if(r===1){x.fillStyle='#e0e0e0';rr(x,32,70,64,8,2);x.fill();rr(x,32,88,64,8,2);x.fill();x.fillStyle='rgba(0,0,0,.25)';x.fillRect(63,34,2,78);}
  if(r===2){x.strokeStyle=m.l;x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();x.moveTo(36,52+i*15);x.lineTo(92,52+i*15);x.stroke();}x.fillStyle=m.t;rr(x,48,60,32,22,4);x.fill();out(2);}
  if(r===3){x.fillStyle=met(0,40,0,100,IMAT[2]);for(let i=0;i<3;i++){rr(x,38,44+i*20,52,16,5);x.fill();out(2);}x.fillStyle=met(18,24,40,56);P([[18,40],[34,18],[46,26],[30,56]]);x.fill();out(2);P([[110,40],[94,18],[82,26],[98,56]]);x.fill();out(2);}
  if(r===4){x.fillStyle=met(40,40,88,100,IMAT[4]);P([[40,40],[88,40],[92,80],[64,104],[36,80]]);x.fill();out(2);gem(64,66,10,'#ff1744');spark(28,24,6,'#fff8e1');spark(104,100,5,'#fff8e1');}
  if(r===5){x.fillStyle='#120204';rr(x,40,40,48,60,8);x.fill();out(2);x.save();x.shadowColor='#ff1744';x.shadowBlur=16;x.fillStyle='#ff5252';circ(x,64,64,11);x.fillStyle='#ffd180';circ(x,64,64,5);x.restore();
    x.strokeStyle='#ff6e40';x.lineWidth=3;x.beginPath();x.moveTo(44,86);x.lineTo(84,86);x.moveTo(50,96);x.lineTo(78,96);x.stroke();x.fillStyle=met(10,30,30,60,IMAT[3]);circ(x,22,44,9);out(2);circ(x,106,44,9);out(2);flame(22,36,6,14);flame(106,36,6,14);}
  shine(36,28,6,24,.4);},
 glove(x,r){const {m,met,P,out,shine,gem,spark,flame,glow}=IA(x,r);glow();
  const big=r===5?1.12:1;x.save();x.translate(64,66);x.scale(big,big);x.translate(-64,-66);
  const fill=r===0?met(30,20,98,110,{h:'#f5f0e6',b:'#d8cfbf',l:'#9a8f7c'}):r===1?met(30,20,98,110,{h:'#d7a86e',b:'#8d5a2b',l:'#4a2c12'}):met(30,20,98,110);
  x.fillStyle=fill;for(let i=0;i<4;i++){rr(x,34+i*15,22+Math.abs(i-1.5)*5,13,46,6.5);x.fill();out(2.5);}
  x.save();x.translate(96,70);x.rotate(-.7);rr(x,-7,-24,14,34,7);x.fill();out(2.5);x.restore();
  rr(x,32,54,66,44,12);x.fill();out();x.fillStyle=r===1?'#3e2410':m.l;rr(x,30,92,70,20,6);x.fill();out(2.5);
  if(r===0){x.strokeStyle='rgba(120,100,80,.5)';x.lineWidth=1.5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(34,96+i*3);x.lineTo(98,96+i*3);x.stroke();}}
  if(r===1){x.strokeStyle='#f5deb3';x.setLineDash([3,3]);x.lineWidth=1.5;x.beginPath();x.moveTo(32,94);x.lineTo(98,94);x.stroke();x.setLineDash([]);}
  if(r===2){x.fillStyle=m.l;for(let i=0;i<4;i++)for(let j=0;j<3;j++)circ(x,44+i*13,62+j*10,2.6);}
  if(r===3){x.strokeStyle='#ffee58';x.lineWidth=3;x.shadowColor='#ffee58';x.shadowBlur=8;x.beginPath();x.moveTo(20,34);x.lineTo(30,46);x.lineTo(24,50);x.lineTo(36,64);x.moveTo(108,24);x.lineTo(100,38);x.lineTo(108,40);x.lineTo(98,56);x.stroke();x.shadowBlur=0;x.fillStyle=met(40,60,90,90,IMAT[1]);rr(x,46,64,38,12,4);x.fill();out(2);}
  if(r===4){x.fillStyle=met(0,20,0,60,IMAT[4]);for(let i=0;i<4;i++){rr(x,35+i*15,30+Math.abs(i-1.5)*5,11,10,3);x.fill();out(1.5);}gem(65,74,9,'#ff1744');}
  if(r===5){x.fillStyle='#120204';for(let i=0;i<4;i++){rr(x,35+i*15,46+Math.abs(i-1.5)*3,11,12,3);x.fill();}x.save();x.shadowColor='#ff1744';x.shadowBlur=12;x.fillStyle='#ff5252';for(let i=0;i<4;i++)circ(x,40.5+i*15,52+Math.abs(i-1.5)*3,3);x.restore();}
  x.restore();shine(40,30,4,26,.4);if(r===5){flame(30,40,8,20,-.5);flame(104,40,8,20,.5);}if(r===4)spark(104,26,6,'#fff8e1');},
 boots(x,r){const {m,met,P,out,shine,gem,spark,flame,rust,glow}=IA(x,r);glow();
  const hi=r===0?62:30;const col=r===0?{h:'#ffffff',b:'#d0d6dc',l:'#7c8790'}:r===1?{h:'#c9935a',b:'#8a5a2b',l:'#3e2410'}:m;
  if(r===5)flame(30,98,10,30,-1.9);
  x.fillStyle=met(30,hi,100,108,col);P([[34,hi],[66,hi],[68,74],[100,84],[108,96],[106,104],[28,104],[28,80]]);x.fill();out();
  x.fillStyle=r===0?'#ef5350':r===1?'#2b1a0c':m.l;rr(x,24,100,86,10,4);x.fill();out(2.5);
  if(r<=1){x.strokeStyle=r===0?'#455a64':'#f5deb3';x.lineWidth=2;for(let i=0;i<(r?5:2);i++){x.beginPath();x.moveTo(40,hi+8+i*8);x.lineTo(60,hi+12+i*8);x.stroke();}}
  if(r===2){x.fillStyle=met(80,76,108,104,IMAT[1]);P([[82,80],[100,84],[108,96],[106,102],[82,102]]);x.fill();out(2);}
  if(r===3){x.fillStyle='#fff';P([[36,58],[66,52],[66,60],[36,66]]);x.fill();x.fillStyle=m.a;P([[36,70],[70,62],[72,70],[36,78]]);x.fill();}
  if(r===4){x.fillStyle=met(0,20,0,50,IMAT[4]);P([[30,40],[12,26],[20,48],[10,50],[30,58]]);x.fill();out(2);gem(48,72,7,'#ff1744');spark(100,40,6,'#fff8e1');}
  if(r===5){x.fillStyle='#ff1744';x.save();x.shadowColor='#ff1744';x.shadowBlur=10;rr(x,38,60,22,6,3);x.fill();rr(x,38,74,22,6,3);x.fill();x.restore();x.fillStyle=met(20,80,40,104,IMAT[1]);rr(x,22,82,12,18,3);x.fill();out(2);}
  shine(38,hi+6,5,28,.4);rust();},
 chip(x,r){const {m,met,P,out,shine,gem,spark,flame,glow}=IA(x,r);glow();
  if(r===0){// blade fuse
    x.fillStyle='#b0bec5';rr(x,48,74,10,30,2);x.fill();out(2);rr(x,70,74,10,30,2);x.fill();out(2);x.fillStyle=met(36,30,92,80,{h:'#ffcc80',b:'#ef6c00',l:'#8a3a00'});rr(x,36,30,56,48,8);x.fill();out();
    x.save();x.globalAlpha=.5;x.fillStyle='#fff';rr(x,44,40,40,16,4);x.fill();x.restore();x.strokeStyle='#5d4037';x.lineWidth=2;x.beginPath();x.moveTo(50,48);x.bezierCurveTo(58,40,70,56,78,48);x.stroke();x.fillStyle='#3e2723';x.font='900 14px Game,system-ui';x.textAlign='center';x.fillText('10',64,72);return;}
  const S=r===3?74:62,o=64-S/2;
  if(r===3){x.fillStyle=met(16,16,112,112,{h:'#69f0ae',b:'#1b5e20',l:'#0a2a0e'});rr(x,14,14,100,100,10);x.fill();out();x.strokeStyle='#b2ff59';x.lineWidth=2;x.shadowColor='#b2ff59';x.shadowBlur=6;for(let i=0;i<6;i++){x.beginPath();x.moveTo(18,26+i*16);x.lineTo(40,26+i*16);x.lineTo(48,34+i*12);x.stroke();}x.shadowBlur=0;}
  x.strokeStyle=r>=4?'#ffe082':'#b0bec5';x.lineWidth=3;for(let i=0;i<5;i++){const p=o+8+i*(S-16)/4;x.beginPath();x.moveTo(p,o-8);x.lineTo(p,o);x.moveTo(p,o+S);x.lineTo(p,o+S+8);x.moveTo(o-8,p);x.lineTo(o,p);x.moveTo(o+S,p);x.lineTo(o+S+8,p);x.stroke();}
  x.fillStyle=met(o,o,o+S,o+S,r===1?{h:'#90a4ae',b:'#37474f',l:'#101518'}:r===2?{h:'#90caf9',b:'#1e3a6a',l:'#0a1630'}:m);rr(x,o,o,S,S,6);x.fill();out();
  if(r===1){x.fillStyle='#cfd8dc';x.font='900 13px Game,system-ui';x.textAlign='center';x.fillText('ECU',64,69);x.fillStyle='#78909c';circ(x,o+8,o+8,3);}
  if(r===2){x.fillStyle=met(0,o+6,0,o+S-6,IMAT[1]);for(let i=0;i<6;i++){rr(x,o+7+i*8.5,o+8,5,S-16,2);x.fill();}x.fillStyle='#76ff03';x.shadowColor='#76ff03';x.shadowBlur=8;circ(x,o+S-9,o+S-9,3.5);x.shadowBlur=0;}
  if(r===3){x.fillStyle='#e1bee7';x.font='900 12px Game,system-ui';x.textAlign='center';x.fillText('STAGE 2',64,70);}
  if(r===4){gem(64,64,13,'#ff1744');spark(28,26,6,'#fff8e1');spark(102,102,5,'#fff8e1');}
  if(r===5){x.save();x.shadowColor='#ff1744';x.shadowBlur=18;const g2=x.createRadialGradient(64,64,2,64,64,20);g2.addColorStop(0,'#fff3e0');g2.addColorStop(.4,'#ff6e40');g2.addColorStop(1,'#b71c1c');x.fillStyle=g2;circ(x,64,64,17);x.restore();
    x.strokeStyle='rgba(255,138,101,.9)';x.lineWidth=2;for(const a of [0,1.05,2.1]){x.save();x.translate(64,64);x.rotate(a);x.beginPath();x.ellipse(0,0,34,11,0,0,TAU);x.stroke();x.restore();}spark(30,30,6,'#ffd180');}
  shine(o+6,o+5,S*.5,4,.4);}};
// v15: the 6 gear pictures from the player (same picture for every grade – the grade shows in the frame and the glow)
const ITIMG={};['tool','helm','vest','glove','boots','chip'].forEach(k=>{const i=new Image();i.src=k==='tool'?'img/raidbrand/it_weapon.svg':k==='chip'?'img/raidbrand/it_rune.svg':'img/ui/it_'+k+'.webp';ITIMG[k]=i;});
const itOK=s=>ITIMG[s]&&ITIMG[s].complete&&ITIMG[s].naturalWidth>0;
// v16-52: Marius' set pictures (7 classes × 6 pieces, img/ui4/st_<class>_<slot>.webp) – a set piece shows its own picture
let stT=0;const stRe=()=>{clearTimeout(stT);stT=setTimeout(()=>{try{if($('cpGear').classList.contains('open'))renderGear();}catch(e){}},150);}; // a set picture arrived → redraw the open HEROES / BAG page once
const STIMG={};function stImg(set,s){const k=set+'_'+s;if(!STIMG[k]){const i=new Image();i.onload=stRe;i.src='img/ui4/st_'+k+'.webp';STIMG[k]=i;}return STIMG[k];}
const stOK=(set,s)=>{const i=stImg(set,s);return i.complete&&i.naturalWidth>0;};
function itemArtCv(s,r,set){if(set&&stOK(set,s)){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');if(r>=3){x.save();x.shadowColor=GGLOW[r];x.shadowBlur=r>=5?18:12;x.drawImage(STIMG[set+'_'+s],6,6,116,116);x.restore();}x.drawImage(STIMG[set+'_'+s],6,6,116,116);return c;}
  return itemArtCv0(s,r);}
function itemArtCv0(s,r){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.lineJoin='round';x.lineCap='round';
  if(itOK(s)){if(r>=3){x.save();x.shadowColor=GGLOW[r];x.shadowBlur=r>=5?18:12;x.drawImage(ITIMG[s],10,10,108,108);x.restore();}x.drawImage(ITIMG[s],10,10,108,108);}else IDRAW[s](x,r);return c;}
// v16-511: the icon drawn while its picture is still loading is kept too (key+'~') – before, EVERY redraw of the HEROES / BAG page made
// it again (toDataURL = slow), ~2 s frozen on a budget phone the first time a hero page opened. itWarm() prepares the bag's icons after start.
function itemIconURL(s,r,set){const key='it'+s+r+(set||'');if(ICC[key])return ICC[key];const ok=set?stOK(set,s):itOK(s);if(!ok&&ICC[key+'~'])return ICC[key+'~'];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  const col=GG(r).c,dk=GG(r).d;const bg=x.createRadialGradient(64,58,6,64,64,96);bg.addColorStop(0,hexC(col,-.15));bg.addColorStop(.45,dk);bg.addColorStop(1,'#07090c');x.fillStyle=bg;x.fillRect(0,0,128,128);
  x.globalAlpha=.18;x.strokeStyle='#fff';x.lineWidth=10;for(let i=0;i<8;i++){x.save();x.translate(64,64);x.rotate(i/8*TAU+.2);x.beginPath();x.moveTo(0,0);x.lineTo(0,-100);x.stroke();x.restore();}x.globalAlpha=1;
  x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowOffsetY=4;x.shadowBlur=6;x.drawImage(itemArtCv(s,r,set),0,0);x.restore();
  const kk=ok?key:key+'~',u=window.cvURL(c,(b,u0)=>{if(ICC[kk]===u0)ICC[kk]=b;});ICC[kk]=u;return u;}
function itWarm(){try{const g=GR(),L=[],seen=new Set();for(const it of g.inv){const k=it.s+it.r+(it.set||'');if(seen.has(k))continue;seen.add(k);if(it.set)stImg(it.set,it.s);L.push(it);}
  const ric=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>8}),50));let i=0,w=0;
  const step=d=>{let n=0;while(i<L.length&&(n<1||d.timeRemaining()>6)){const it=L[i];if(it.set?stOK(it.set,it.s):itOK(it.s)){itemIconURL(it.s,it.r,it.set);i++;n++;}else if(++w>20){i++;}else{setTimeout(()=>ric(step),400);return;}}if(i<L.length)ric(step);};ric(step);}catch(e){}}
(function itWarmGo(){const l=document.getElementById('loader');if(!l||!l.classList.contains('hide')||!window.__TE){setTimeout(itWarmGo,1500);return;}setTimeout(itWarm,3000);})();
function itemCard(it,extra,cls,ss){const T=TE(),i=Math.min(6,it.r),r=T.FIN[i],p=T.FPL[i];
  return `<div class="gi ${cls||''}${it.r>=6?' asc':''}${it.set&&ss?' s'+ss:''}" data-it="${it.id}"${it.set&&ss==='On'?` style="--sc:${GG(it.r).c}"`:''}><div class="fc"><img class="ff" src="img/fr${i}.webp">${it.sr?gStars(it):''}<img class="fp" src="${itemIconURL(it.s,it.r,it.set)}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"><span class="fs" style="top:${p[0]}%;height:${p[1]}%">${gLvTxt(it)}</span>${it.set?`<img class="setB" src="${roleBadge(it.set,48)}" alt="SET">`:''}</div>${extra||''}</div>`;}

// ---------------------------------------------------------------- team helpers
function myMechs(){const T=TE(),o=[];
  for(const id in T.G.h.own){const h=T.HB[id];if(h&&h.cat==='m'&&!h.soon)o.push(h);}
  o.sort((a,b)=>pow(b)-pow(a));return o;}
function stars(h){const o=TE().G.h.own[h.id];return o?o.s:0;}
const SL=(h,long)=>TE().sLbl?TE().sLbl(h,stars(h),long):'+'+stars(h); // v16-161: Mythic = AWAKENED I-V
// v16-314 (Marius 25 nov: "de ce nu a crescut puterea de la 4 stele la 5"): Mythic = the stars show the AWAKENING tier (not the copies) + copies to the next tier
function awkLine(h,short){const T=TE(),s=stars(h)||0;if(!T.isAwk||!T.isAwk(h))return starsH(s,0,1);const t=T.mTier(s),n=T.awkNeed(s);
  return (t?T.sStars(t,'awkH')+' ':'')+(short?'':'<b style="color:#ffd54a">'+(t?'AWAKENED '+T.ROM[t]:'NOT AWAKENED')+'</b> · ')+(n?'<span style="color:#cfe3ff">'+n.have+'/'+n.need+' copies → AWK '+T.ROM[n.t]+'</span>':'MAX');}
function roleOf(h){return h.crew?'crew':(h.sp||'all');}
// v16-127 (preview): BATTLE ROLES – every class keeps its name (garages, towers, sets) and gets a role tag (Marius' 5 badges img/ui12/role_*.webp)
const BROLE={tank:{n:'TANK',c:'#6ec6ff'},warrior:{n:'WARRIOR',c:'#ff6e5a'},ranger:{n:'RANGER',c:'#b6f25a'},mage:{n:'MAGE',c:'#d59bff'},support:{n:'SUPPORT',c:'#5ef0a0'}};
const CLS2ROLE={engine:'tank',tuning:'warrior',inspect:'ranger',paint:'mage',elec:'mage',service:'support'},MYTH_ROLE={m5_0:'mage',m5_1:'warrior',m5_2:'support',m5_3:'tank',m5_4:'ranger',m5_5:'ranger',m5_6:'mage',m5_7:'support',m5_8:'warrior',m5_9:'tank',m5_10:'tank',m5_11:'warrior'};
// v16-141: the two Mythic RANGERS shoot from far away (Legend class is melee): range + a bit less HP / DEF
// v16-349 (Marius 26 nov): every ROLE must be good at its job – Mythic stats by role (they all shared the 'Legend' template)
const MYTH_RK={m5_11:{hp:1.2,def:1.2,atk:1.2},m5_10:{hp:1.35,def:1.4,atk:.9},m5_3:{hp:1.35,def:1.4,atk:.8},m5_9:{hp:1.35,def:1.4,atk:.8},m5_1:{hp:1.05,def:1.05,atk:1.15},m5_8:{hp:.85,def:.85,atk:1.2},m5_2:{def:1.15,atk:.85}};
// role bonuses in battle (all grades): warrior lifesteal · ranger +20% vs bosses · mage +20% skill damage · support +20% heals & shields
const RB_LS=[6,7,8,9,10,12],RB_BOSS=.2,RB_MAGE=1.2,RB_SUP=1.2;
function roleBonTxt(h){const k=bRoleOf(h);if(!k)return '';return {tank:'TANK · highest HP &amp; DEF – protects the team',warrior:'WARRIOR · heals '+RB_LS[h.gr||0]+'% of the damage he deals',ranger:'RANGER · +20% damage to bosses &amp; mini bosses',mage:'MAGE · +20% skill damage',support:'SUPPORT · +20% heals &amp; shields'}[k];}
const MYTH_RNG={m5_0:{rng:195,hp:.85,def:.8,as:1,col:'#ffd54a',w:4},m5_2:{rng:190,hp:.88,def:.8,as:1,col:'#ff7043',w:5},m5_7:{rng:210,hp:.85,def:.8,as:1,col:'#69f0ae',w:4},m5_6:{rng:200,hp:.82,def:.75,as:1,col:'#ff4fd8',w:4},m5_4:{rng:215,hp:.8,def:.75,as:1,col:'#9be7ff',w:3},m5_5:{rng:235,hp:.78,def:.7,as:1.12,col:'#18ffff',w:5}};
function bRoleOf(h){if(!h||h.crew)return null;return MYTH_ROLE[h.id]||CLS2ROLE[roleOf(h)]||null;}
const isRngH=h=>((MYTH_RNG[h.id]&&MYTH_RNG[h.id].rng)||ROLE[roleOf(h)].rng)>=80; // v16-384: Mythic ranged heroes show 'Ranged'
const RLI=k=>'img/ui12/role_'+k+'.webp';
const TR_BON=[0,0,0,.05,.10,.15];   // TEAM ROLES: 3 different roles +5% · 4 → +10% · all 5 → +15% (attack + HP)
// v16-439 BONDS (Marius 29 nov: "a tank with a mage… something considerable so they don't die so fast"): pairs of DIFFERENT roles protect each other.
// Each hero is in max 1 bond, max 3 bonds per team (6 heroes = 3 pairs). Order = priority when a hero fits several bonds.
const BONDS_ON=false; // v16-446 (Marius 30 nov: "scoatem tot sistemul" – no more bonds; heroes stay alive by their ROLE: melee = tank / warrior / assassin, mages & supports always ranged)
const BONDS=[{k:'guard',a:'tank',b:'warrior',n:'BODYGUARD',c:'#ff8a65',d:'Once per wave, when the warrior drops under 30% HP: shield of 35% HP and the tank taunts for 3s.'},
 {k:'shelter',a:'tank',b:'mage',n:'IRON SHELTER',c:'#6ec6ff',d:'The tank takes 30% of the damage aimed at the mage. Mage +15% skill damage.'},
 {k:'wind',a:'support',b:'warrior',n:'SECOND WIND',c:'#69f0ae',d:'Once per battle, when the warrior would fall, he stays up with 40% HP and is immune for 1s.'},
 {k:'cover',a:'tank',b:'ranger',n:'COVER FIRE',c:'#b6f25a',d:'Every 8s the tank taunts for 2s. Ranger +12% crit chance.'},
 {k:'charge',a:'support',b:'mage',n:'RECHARGE',c:'#d59bff',d:'Every heal on the mage also gives +8% ultimate energy.'},
 {k:'aim',a:'support',b:'ranger',n:'STEADY AIM',c:'#5ef0a0',d:'The ranger gets a shield of 15% HP every wave and +10% attack speed while the shield is up.'}];
// roles[] → [{b:BOND,ia,ib}] (ia = the protector a, ib = b): most bonds first, then the higher-priority bonds
function bondPairs(roles){let best=[],bs=-1;const n=roles.length,used=new Array(n).fill(false);
  const go=(i,cur)=>{while(i<n&&used[i])i++;const sc=cur.length*100+cur.reduce((a,x)=>a+(BONDS.length-BONDS.indexOf(x.b)),0);if(sc>bs){bs=sc;best=cur.slice();}if(i>=n||cur.length>=3)return;
    used[i]=true;for(let j=i+1;j<n;j++){if(used[j])continue;for(const b of BONDS){let ia=-1,ib=-1;if(roles[i]===b.a&&roles[j]===b.b){ia=i;ib=j;}else if(roles[j]===b.a&&roles[i]===b.b){ia=j;ib=i;}if(ia<0)continue;used[j]=true;cur.push({b,ia,ib});go(i+1,cur);cur.pop();used[j]=false;}}
    used[i]=false;go(i+1,cur);};
  go(0,[]);return best;}
const bondsOfTeam=tl=>{const L=tl.filter(h=>h&&!h.crew);return bondPairs(L.map(bRoleOf)).map(x=>({b:x.b,A:L[x.ia],B:L[x.ib]}));};
const BK=(u,k,side)=>u&&u.bd&&u.bd.k===k&&(!side||u.bd.side===side)&&u.bd.mate&&!u.bd.mate.dead;
// v16-439 BONDS block on the battle-team page (no new pictures needed: role icons; img/ui9/bond_<k>.webp is used when Marius sends it)
function bondIc(b){return `<span class="bdI"><img src="img/ui9/bond_${b.k}.webp" onerror="this.parentNode.innerHTML='<img src=&quot;${RLI(b.a)}&quot;><img src=&quot;${RLI(b.b)}&quot;>'"></span>`;}
function bondsHTML(tl){if(!BONDS_ON)return '';const L=bondsOfTeam(tl);
  return `<details class="gtBd"${window.__bdOpen?' open':''} ontoggle="window.__bdOpen=this.open"><summary><b>BONDS ${L.length}/3</b> ${L.length?L.map(x=>`<span class="bdS" style="color:${x.b.c}"><img src="img/ui9/bond_${x.b.k}.webp" alt="">${x.b.n}</span>`).join(' · '):'<small>pair a TANK or SUPPORT with a WARRIOR, MAGE or RANGER</small>'}</summary>`+
    BONDS.map(b=>{const on=L.find(x=>x.b===b);return `<div class="bdR${on?' on':''}">${bondIc(b)}<div><b style="color:${b.c}">${b.n}</b> <small>${BROLE[b.a].n} + ${BROLE[b.b].n}${on?' · '+on.A.n+' + '+on.B.n:''}</small><br><span>${b.d}</span></div></div>`;}).join('')+'<small class="bdN">Each hero is in max 1 bond · max 3 bonds.</small></details>';}
function bondTxt(u,t,c){if(!B.sim)num(u.x,headY(u)-26*S,t,c||'#ffd54a',1);}
function bondHit(T,p){if(T.dead||p<=0)return;let l=p;if(T.shield>0){const s=Math.min(T.shield,l);T.shield-=s;l-=s;}T.hp-=l;T.bsT=(T.bsT||0)+p;T.flash=1;if(T.hp<=0)kill(T);}
function teamRoles(tl){const have=new Set(tl.filter(Boolean).map(bRoleOf).filter(Boolean));return {have,n:have.size,bon:TR_BON[have.size]||0};}
function rTag(h,sz){const k=bRoleOf(h);if(!k)return '';const r=BROLE[k];return `<span class="rTag" style="--rc:${r.c}"><img src="${RLI(k)}" style="width:${sz||'1.35em'};height:${sz||'1.35em'}">${r.n}</span>`;}
function unitStats(h,ov){const R=ROLE[roleOf(h)],m=h.crew?.85:GMUL[h.gr]*(TE().starK?TE().starK(stars(h),h.gr):1+.2*stars(h))*(TE().heroLvK?TE().heroLvK(h.id):1)/* v16-99: × hero level + ascension */;let b=ZB;if(!h.crew){const its=heroGear(h.id,ov),g1=gearBon(its,h.id),g2=setBon(h,its),g3=collBon();b={};for(const k in g1)b[k]=g1[k]+g2[k]+g3[k];} // fara-garaje: no more Classic Collection / Dyno (Tuning Chips) bonus
  const gk=1; // fara-garaje: garages no longer train heroes (garB removed)
  const MR=Object.assign({},MYTH_RNG[h.id]||{});{const K=MYTH_RK[h.id];if(K){MR.hp=(MR.hp||1)*(K.hp||1);MR.def=(MR.def||1)*(K.def||1);MR.atk=K.atk||1;}} // v16-141: Mythic rangers · v16-349: Mythic role stats
  const FM=!h.crew&&window.TFORGE&&TFORGE.mul?TFORGE.mul(h):null; // v16-388 (Marius 27 nov): SIGNATURE TOOL of the Mythic + TOOL COLLECTION → × ATK/HP/DEF/skill damage
  return {hp:Math.round(R.hp*m*gk*(1+b.hp/100)*(MR.hp||1)*(FM?FM.hp:1)),atk:R.atk*m*gk*(1+b.atk/100)*(MR.atk||1)*(FM?FM.atk:1),def:R.def*(h.crew?1:1+h.gr*.12)*(1+b.def/100)*(MR.def||1)*(FM?FM.def:1),mv:R.mv,rng:MR.rng||R.rng,as:R.as*(MR.as||1)/(1+softCap(b.aspd,60,150)/100),crit:Math.min(CRIT_CAP,R.crit+b.crit/100),cdm:CRIT_DM+softCap(b.cdmg||0,150,300)/100,eg:1,sd:(1+softCap(b.en,80,200)/100)*(!h.crew&&(bRoleOf(h)==='mage'||bRoleOf(h)==='support')?RB_MAGE:1)*(FM?FM.sd:1),b};} // v16-299 (Marius 24 nov): 'en' = SKILL DAMAGE now (skills hit harder), no faster ultimate any more
// v16-98: Attack speed – full value up to +60%, then slower, never above +150% · v16-299: Skill damage full up to +80%, then slower, never above +200%
// v16-294 (Marius 24 nov): CRIT CHANCE max 60% (also with buffs) · CRIT DAMAGE separate: base 180%, gloves / extra stats add more (full up to +150%, then slower, never above +300%)
const CRIT_CAP=.6,CRIT_DM=1.8;
function softCap(x,K,C){return x<=K?x:K+(C-K)*(1-Math.exp(-(x-K)/(C-K)));}
function powS(s,R){return Math.round(s.hp*.25+s.atk*6*(R.as/s.as)*(1+s.crit*((s.cdm||CRIT_DM)-1)-R.crit*(CRIT_DM-1))*(1+((s.sd||1)-1)*.25)+s.def*4);}
function pow(h,ov){return powS(unitStats(h,ov),ROLE[roleOf(h)]);}
function crewHero(k){return {id:'crew'+k,crew:true,n:CREW_NAMES[k],gr:0,cat:'m',sp:'crew',f:false};}
function teamHeroes(){const T=TE(),ids=(T.G.cp.team||[]).filter(id=>!id.startsWith('crew')&&T.HB[id]&&T.G.h.own[id]);
  return ids.slice(0,TMAX).map(id=>id.startsWith('crew')?crewHero(+id.slice(4)):T.HB[id]);} // v16-386 (Marius 27 nov): was slice(0,5) – the 6th hero never fought in Campaign / World Boss / Dungeons / Tower
const TMAX=6; // v16-377 (Marius 27 nov): BATTLE TEAM = 6 heroes (3 front + 3 back)
function bestTeam(){return myMechs().slice(0,TMAX).map(h=>h.id);} // v16-122 (Marius): no more old 'Rookie Crew' helpers – only your real heroes
function teamPower(list){const L=list.filter(Boolean),k=1+teamRoles(L.filter(h=>!h.crew)).bon;return Math.round(L.reduce((a,h)=>a+pow(h)*(h.crew?1:k),0));} // v16-136: + TEAM ROLES bonus
// v15: early bosses are easier (no long wall at the start of the game)
const BEASE=c=>[.42,.55,.68,.8,.8][c]??.72; // v16-40: 2-month test – chapter bosses were walls of 7-13 days (5-20 .9→.8, chapter 6+ 1→.72)
const stEase0=i=>{const s=STAGES[i];return s.boss?BEASE(s.c):s.mini?(1+BEASE(s.c))/2:1;};
// v16-297 (Marius 24 nov: "it grows then falls, grows then falls – start with a power and let every stage grow a little"):
// zone 1 monsters are ~2.5× weaker than zone 4 → every chapter began ~60% weaker than the end of the one before, and the boss (×BEASE) was weaker than stage 29.
// SMOOTH: every stage gets a target power = 31-stage average of the old values (only the zone saw-tooth goes away, the level stays ~the same),
// then forced to rise at least +0.05% per stage → EVERY stage is a little stronger than the one before (NORMAL and HARD separately).
// Zones only change which monsters you see. expMul (hero level expected) is left out of the curve and multiplied back – it only goes up.
const SM_STEP=1.0005,SMC={},SM_U0=17*30-1,SM_UK=1.15; // SM_U0 = stage 17-30, SM_UK = +15% per chapter after it
const smX=i=>stageMul(i)/(TE().expMul?TE().expMul(i):1);
const smCurve=h=>{const o0=HM;HM=h;const N=STAGES.length,L=[],o=[];for(let i=0;i<N;i++)L.push(Math.log(smX(i)*stEase0(i)*wPow(i)));
  for(let i=0;i<N;i++){const H=Math.min(15,i,N-1-i);let t=0;for(let k=i-H;k<=i+H;k++)t+=L[k];const v=Math.exp(t/(2*H+1));o.push(i?Math.max(v,o[i-1]*SM_STEP):v);}
  // v16-297 (Marius 24 nov: 'uniform'): from the end of chapter 17 to 75-30 every chapter is a fixed +15% (power the player SEES, hero level included)
  const EX=i=>TE().expMul?TE().expMul(i):1,a=SM_U0,P0=o[a]*EX(a);for(let i=a+1;i<N;i++)o[i]=P0*Math.pow(SM_UK,(i-a)/SPC)/EX(i);
  HM=o0;return o;};
// v16-446 (Marius 30 nov, stuck at 91-30 with 244B vs '177.9B'): the curve sets the power of ONE wave, so stages with 3 waves (bosses x-30, mini bosses x-15, x-5/x-10…)
// were ~50% harder than their neighbours (the chapter boss = a 3rd wave alone, 600B HP). Now a 3-wave stage = the same TOTAL as 2 waves, boss ×1.15, mini boss ×1.08.
const WVK=i=>{const s=STAGES[i],n=s.w.length;return n>2?2/n*(s.boss?1.15:s.mini?1.08:1):1;};
const stEase=i=>{const h=HM?1:0;let C=SMC[h];if(!C){C=smCurve(h);if(TE().expMul)SMC[h]=C;}return C[i]/(smX(i)*wPow(i))*WVK(i);};
function enemyPower(i){const s=STAGES[i],k=stageMul(i)*stEase(i);let p=0;s.w.forEach(w=>w.forEach(t=>{const M=MON[t];p+=(M.hp*.25+M.atk*6+M.def*4)*k;}));return Math.round(p/Math.min(2,s.w.length)*1.05);} // v16-446: 3 waves shown as the 2-wave equivalent (total / 2) – the real strength, not the average
function crewPortrait(k){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const bg=g.createRadialGradient(64,48,6,64,64,92);bg.addColorStop(0,'#8d6e63');bg.addColorStop(.6,'#3e2723');bg.addColorStop(1,'#120a06');g.fillStyle=bg;g.fillRect(0,0,128,128);
  g.fillStyle='#ef6c00';g.beginPath();g.ellipse(64,138,56,44,0,0,7);g.fill();g.fillStyle='#263238';g.fillRect(44,100,10,30);g.fillRect(74,100,10,30);
  const sk=['#f1c27d','#e0ac69','#c68642','#ffdbac','#8d5524'][k%5];g.fillStyle=sk;g.fillRect(55,82,18,18);g.beginPath();g.ellipse(64,62,24,28,0,0,7);g.fill();
  g.fillStyle='#212121';g.beginPath();g.ellipse(64,42,27,15,0,Math.PI,0);g.fill();g.fillRect(37,40,54,8);g.fillStyle='#ef6c00';g.fillRect(60,40,30,8);
  g.fillStyle='#1b1b1b';g.beginPath();g.arc(55,64,3,0,7);g.arc(73,64,3,0,7);g.fill();g.strokeStyle='#5d4037';g.lineWidth=3;g.beginPath();g.arc(64,74,7,.2,Math.PI-.2);g.stroke();
  return c;}
const PIMG={};
const TKI='<img src="img/ticket.webp" style="height:1.15em;vertical-align:-.25em" onerror="this.replaceWith(\'🎟\')">';
function portraitURL(h){if(!h.crew)return TE().portrait(h);const k=h.id;if(!PIMG[k])PIMG[k]=window.cvURL(crewPortrait(+h.id.slice(4)),(b,u)=>{if(PIMG[k]===u)PIMG[k]=b;});return PIMG[k];} // v16-511: portrait() keeps its own cache (now short blob: URLs)
// returns a drawable picture (canvas, or an image once it has loaded) or null
// v16-6: Marius' sprite sheets (4 frames × 6 rows: idle · walk · attack · skill · hurt/KO · win), cell 192 px
// a = feet anchor, m = where the attack effect leaves the picture (both in 256-px cell coords)
const SPRD={
 m0_0:{a:[134,242],m:[236,106],look:'wrench'},m0_1:{a:[132,244],m:[250,98],look:'oil'},m0_2:{a:[129,243],m:[230,150]},m0_3:{a:[136,244],m:[230,150]},
 m0_4:{a:[132,247],m:[252,130],boom:'fx_paintboom'},m0_5:{a:[133,246],m:[252,114],boom:'fx_paintboom5'},m0_6:{a:[131,247],m:[252,90]},
 m0_7:{a:[131,246],m:[252,94],col:'#ff5252'},m0_8:{a:[125,247],m:[252,118],col:'#ff5252'},m0_9:{a:[131,246],m:[230,150]},
 m1_0:{a:[132,248],m:[230,150]},m1_1:{a:[134,243],m:[230,150]},m1_2:{a:[133,247],m:[250,103],look:'wrench'},m1_3:{a:[118,245],m:[252,178],look:'oil'},m1_4:{a:[126,244],m:[252,98],col:'#b2ff59',boom:'fx_acidboom'},m1_5:{a:[131,248],m:[252,105],col:'#d05cff',boom:'fx_purpleboom'},m1_6:{a:[132,247],m:[252,98],col:'#b2ff59',n:3},m1_7:{a:[126,241],m:[250,120],col:'#b2ff59'},m1_8:{a:[136,246],m:[230,150]},
 m2_0:{a:[132,243],m:[230,150]},m2_1:{a:[128,247],m:[230,150]},m2_2:{a:[132,241],m:[249,107],look:'wrench'},m2_3:{a:[128,249],m:[252,93],col:'#29b6f6',boom:'fx_waterboom'},m2_4:{a:[128,247],m:[252,97],n:3},m2_5:{a:[129,243],m:[252,150]},m2_6:{a:[132,248],m:[252,90],col:'#ff5252'},m2_7:{a:[131,242],m:[230,150]},
 // v16-14 Epic: wide cells (w=384 px of the sheet, the pose can cross the 256-px column). R = rows [idle,walk,attack,skill,hurt/KO,win]
 // hk = separate hurt/KO rows (h = hit, s = stunned, ko = falling sequence)
 // cs = skill frames · lp = leap frames · ld = landing frames (lt s) · ds = dash frames (first ones once, last 2 loop) · noKO = sheet has no hurt/KO row
 m3_0:{a:[129.3,246],m:[223.0,150],v8:{cw:202,uw:269.3,ax:129.3,rows:[[0,190,253.3,248.0],[190,198,264.0,260.0],[388,216,288.0,282.7],[604,217,289.3,284.0],[821,190,253.3,248.0],[1011,195,260.0,254.7]],ck:5,pk:[5,6,7]},fx8:{cw:191,uw:254.7,ax:126.7,rows:[[0,235,313.3,300.0]]}}, // v16-125: VIKTOR – 8 frames (tools/v8_hero.py m3_0); ck = grabs the engine → lifts it → THROWS (frame 4), pk = purple fumes → idle; fxs = the engine falls (0-1) → lands (2) → bursts into toxic fumes (4-7)
 m3_1:{a:[128.0,246],m:[223.0,100],look:'wrench',v8:{cw:182,uw:242.7,ax:128.0,rows:[[0,195,260.0,256.0],[195,192,256.0,252.0],[387,187,249.3,245.3],[574,207,276.0,260.0],[781,187,249.3,245.3],[968,203,270.7,266.7]],ck:5,pk:[5,6,7]},fx8:{cw:176,uw:234.7,ax:117.3,rows:[[0,173,230.7,220.0]]}}, // v16-125: BIG MO – 8 frames (tools/v8_hero.py m3_1); ck = pulls his toolbox → lifts → SLAMS it (frame 4), pk = healing crosses → idle; fxs = healing dome under every mechanic (frame 4 = full bright dome)
 m3_2:{a:[114.7,246],m:[176.2,102.5],col:'#d05cff',boom:'fx_purpleboom',v8:{cw:189,uw:252.0,ax:114.7,rows:[[0,191,254.7,250.7],[191,195,260.0,256.0],[386,189,252.0,246.7],[575,191,254.7,249.3],[766,187,249.3,245.3],[953,190,253.3,249.3]],ck:5,pk:[5,6,7]},fx8:{cw:201,uw:268.0,ax:134.7,rows:[[0,203,270.7,256.0]]}}, // v16-108: GLORIA – 8 frames (tools/v8_hero.py m3_2); ck = shake/aim/charge 0-4, pk = sweep burst → drops → idle; paint wave = fxs, frame 5 = crash
 m3_3:{a:[132.0,246],m:[232,100],col:'#d05cff',v8:{cw:198,uw:264.0,ax:132.0,ck:5,pk:[5,6,7],rows:[[0,196,261.3,256.0],[196,197,262.7,258.7],[393,187,249.3,245.3],[580,207,276.0,264.0],[787,195,260.0,254.7],[982,204,272.0,268.0]]},fx8:{cw:199,uw:265.3,ax:132.0,rows:[[0,220,293.3,282.7]]}}, // v16-109 DR. OHM: 8-frame animations (ChatGPT sheets) + his own Tesla tower
 m3_4:{a:[118.7,246.7],m:[242.7,69.3],col:'#e040fb',v8:{cw:191,uw:254.7,ax:118.7,rows:[[0,197,262.7,258.7],[197,190,253.3,248.0],[387,189,252.0,246.7],[576,187,249.3,245.3],[763,188,250.7,246.7],[951,200,266.7,262.7]],ck:5,pk:[5,6,7]},fx8:{cw:161,uw:214.7,ax:106.7,rows:[[0,214,285.3,280.0]]}}, // v16-109: HAWK-EYE HUGO – 8 frames (tools/v8_hero.py m3_4); ck = kneel → scope → laser lock → SHOT (frame 4), pk = smoke → stand up; fxs = crosshair locks on → sky beam (frame 4)
 m3_5:{a:[128.0,246],m:[223.0,150],v8:{cw:193,uw:257.3,ax:128.0,rows:[[0,189,252.0,248.0],[189,185,246.7,241.3],[374,192,256.0,250.7],[566,188,250.7,246.7],[754,188,250.7,246.7],[942,190,253.3,248.0]],ck:3,dsh:[3,4]},fx8:{cw:180,uw:240.0,ax:120.0,rows:[[0,170,226.7,216.0]]}}, // v16-113: ARIA NEON – 8 frames (tools/v8_hero.py m3_5); ck = crouch + neon on (frames 0-2), dsh = spin + blurred spin (3-4); fxs = neon tornado → burst (frame 4); idle = win frame 1 breathing (no idle sheet)
 m3_6:{a:[122.7,246],m:[223.0,150],boom:'fx_ninaboom',dboom:1,v8:{cw:183,uw:244.0,ax:122.7,rows:[[0,191,254.7,250.7],[191,191,254.7,249.3],[382,189,252.0,248.0],[571,209,278.7,270.7],[780,187,249.3,244.0],[967,200,266.7,262.7]],ck:4,dsh:[4]},fx8:{cw:172,uw:229.3,ax:114.7,rows:[[0,160,213.3,202.7]]}}, // v16-125: NINA – 8 frames (tools/v8_hero.py m3_6); ck = opens the nitro valve → crouch + tank glows (frames 0-3), dsh = rides the nitro flame (frame 4); fxs = checkered rocket → purple explosion (frame 4)
 // v16-14: Legendary + Mythic (cs = skill frames; the frames with other people / cut boxes in the sheets are not used)
 m4_0:{a:[198.7,246],m:[300,150],fx:'quake',v8:{cw:299,uw:398.7,ax:198.7,ck:5,pk:[5,6,7],rows:[[0,202,269.3,264.0],[202,176,234.7,229.3],[378,186,248.0,242.7],[564,209,278.7,273.3],[773,177,236.0,230.7],[950,190,253.3,249.3]]},fx8:{cw:314,uw:418.7,ax:206.7,rows:[[0,309,412.0,393.3]]}}, // v16-95: GRIGORE – 8 frames (tools/v8_hero.py m4_0); ck = cast frames 0-4 (smash = impact), quake wall = fxs frames
m4_1:{a:[134.7,246],m:[253,71],look:'wrench',fx:'holy',v8:{cw:210,uw:280.0,ax:134.7,ck:4,pk:[4,5,6,7],rows:[[0,195,260.0,256.0],[195,189,252.0,248.0],[384,190,253.3,248.0],[574,286,381.3,358.7],[860,198,264.0,258.7],[1058,208,277.3,272.0]]},fx8:{cw:158,uw:210.7,ax:105.3,rows:[[0,253,337.3,325.3]]}}, // v16-96: MAMA ROSA – 8 frames (tools/v8_hero.py m4_1); ck = pray → wrench raised, pk = golden sweep → idle; holy pillar = fxs frames on every healed ally
 m4_2:{a:[136.0,246],m:[300,150],col:'#d05cff',fx:'vortex',v8:{cw:240,uw:320.0,ax:136.0,rows:[[0,195,260.0,256.0],[195,189,252.0,246.7],[384,188,250.7,245.3],[572,196,261.3,249.3],[768,191,254.7,249.3],[959,205,273.3,268.0]],ck:5,pk:[5,6,7]},fx8:{cw:205,uw:273.3,ax:136.0,rows:[[0,240,320.0,289.3]]}}, // v16-96: DUKE DIAMOND – 8 frames (tools/v8_hero.py m4_2); ck = cast frames 0-4 (frame 5 = beam), pk = recoil after; vortex = fxs frames, frame 5 = crystal freeze
m4_3:{a:[118.7,246],m:[249.7,117],col:'#ffd54a',fx:'cloud',v8:{cw:175,uw:233.3,ax:118.7,rows:[[0,189,252.0,248.0],[189,186,248.0,242.7],[375,188,250.7,245.3],[563,213,284.0,278.7],[776,187,249.3,245.3],[963,211,281.3,276.0]],ck:5,pk:[5,6,7]},fx8:{cw:172,uw:229.3,ax:114.7,rows:[[0,222,296.0,285.3]]}}, // v16-106: SOFIA LIGHTNING – 8 frames (tools/v8_hero.py m4_3); ck = charge frames 0-4 (5 = lightning from her fists), pk = after; storm cloud = fxs, frame 5 = the big strike
 m4_4:{a:[118.7,246],m:[244.7,118],col:'#ffd21a',fx:'hglass',v8:{cw:234,uw:312.0,ax:118.7,rows:[[0,196,261.3,257.3],[196,186,248.0,242.7],[382,187,249.3,245.3],[569,202,269.3,265.3],[771,202,269.3,264.0],[973,205,273.3,268.0]],ck:5,pk:[5,6,7]},fx8:{cw:154,uw:205.3,ax:102.7,rows:[[0,185,246.7,237.3]]}}, // v16-106: ORACLE OTTO – 8 frames; ck = tablet → clock → All-Seeing Eye (frame 5), pk = time-warp blue → idle; fxs = the eye clock over the enemies
 // v16-364: the 5 new LEGENDARY heroes (tools/leg_v8.py) – Rivet, Kael, Spark, Mira, Lena
 m4_6:{a:[140.0,246],m:[235.0,120],v8:{cw:202,uw:269.3,ax:140.0,rows:[[0,191,254.7,250.7],[191,188,250.7,246.7],[379,177,236.0,230.7],[556,184,245.3,240.0],[740,181,241.3,237.3],[921,190,253.3,249.3]],ck:5,pk:[5,6,7]},col:"#ff9100"}, m4_7:{a:[138.7,246],m:[233.7,120],v8:{cw:217,uw:289.3,ax:138.7,rows:[[0,190,253.3,248.0],[190,176,234.7,230.7],[366,191,254.7,245.3],[557,182,242.7,234.7],[739,181,241.3,228.0],[920,187,249.3,244.0]],ck:5,pk:[5,6,7]},col:"#ff6d00"}, m4_8:{a:[141.3,246],m:[236.3,120],v8:{cw:200,uw:266.7,ax:141.3,rows:[[0,186,248.0,244.0],[186,187,249.3,245.3],[373,183,244.0,240.0],[556,185,246.7,241.3],[741,183,244.0,232.0],[924,182,242.7,238.7]],ck:5,pk:[5,6,7]},col:"#18ffff"}, m4_9:{a:[118.7,246],m:[213.7,120],v8:{cw:192,uw:256.0,ax:118.7,rows:[[0,188,250.7,246.7],[188,185,246.7,242.7],[373,187,249.3,245.3],[560,189,252.0,246.7],[749,178,237.3,230.7],[927,188,250.7,245.3]],ck:5,pk:[5,6,7]},col:"#448aff"}, m4_10:{a:[136.0,246],m:[231.0,120],v8:{cw:198,uw:264.0,ax:136.0,rows:[[0,186,248.0,244.0],[186,181,241.3,232.0],[367,191,254.7,249.3],[558,192,256.0,252.0],[750,181,241.3,237.3],[931,194,258.7,254.7]],ck:5,pk:[5,6,7]},col:"#69f0ae"},
 m4_5:{a:[128.0,246],m:[223.0,150],fire:1,v8:{cw:231,uw:308.0,ax:128.0,rows:[[0,197,262.7,257.3],[197,187,249.3,245.3],[384,191,254.7,249.3],[575,190,253.3,248.0],[765,191,254.7,249.3],[956,197,262.7,257.3]],ck:4,dsh:[4]},fx8:{cw:165,uw:220.0,ax:109.3,rows:[[0,160,213.3,197.3]]}}, // v16-106: REX REDLINE – 8 frames; ck = crouch + flame charge (frames 0-3), dsh = flying kick (frame 4); fxs = fire trail → explosion
 m5_0:{a:[210.7,246],m:[316.7,150],v8:{cw:316,uw:421.3,ax:210.7,rows:[[0,206,274.7,269.3],[206,187,249.3,245.3],[393,199,265.3,257.3],[592,302,402.7,384],[894,196,261.3,256],[1090,222,296,290.7]]},fx8:{cw:307,uw:409.3,ax:205.3,rows:[[0,240,320,298.7]]}}, // v16-94: THE TORQUE KING – 8 frames per animation (tools/v8_hero.py)
m5_1:{a:[193.3,246],m:[300,150],fire:1,v8:{cw:286,uw:381.3,ax:193.3,ck:4,dsh:[4,5],rows:[[0,197,262.7,258.7],[197,183,244.0,238.7],[380,171,228.0,221.3],[551,223,297.3,286.7],[774,187,249.3,244.0],[961,206,274.7,269.3]]},fx8:{cw:286,uw:381.3,ax:190.7,rows:[[0,186,248.0,237.3]]}}, // v16-95: LADY OVERDRIVE – 8 frames (tools/v8_hero.py m5_1); ck = cast frames 0-3, dsh = dash frames
m5_3:{a:[170.7,246],m:[300,150],v8:{"cw":243,"uw":324.0,"ax":170.7,"rows":[[0,225,300.0,294.7],[225,226,301.3,296.0],[451,273,364.0,340.0],[724,265,353.3,320.0],[989,220,293.3,286.7],[1209,222,296.0,292.0]],ck:5,pk:[5,6,7]},fx8:{"cw":247,"uw":329.3,"ax":165.3,"rows":[[0,315,420.0,397.3]]}}, // v16-132: GOLIATH, THE IRON BULWARK (new Mythic TANK) – 8 frames (tools/v8_hero.py m5_3); ck = shield slam → hex dome (frame 5), pk = dome holds → idle; fxs = hex shield falls → impact (frame 4) → shatters
m5_4:{a:[118.7,246],m:[190.7,122],col:'#9be7ff',v8:{"cw":188,"uw":250.7,"ax":118.7,"rows":[[0,191,254.7,250.7],[191,192,256.0,252.0],[383,189,252.0,248.0],[572,222,296.0,290.7],[794,195,260.0,254.7],[989,200,266.7,262.7]],"ck":5,"pk":[5,6,7]},fx8:{"cw":181,"uw":241.3,"ax":121.3,"rows":[[0,243,324.0,293.3]]}}, // v16-141: NOVA, THE STARFIRE HUNTRESS (Mythic RANGER) – 8 frames (tools/v8_hero.py m5_4)
m5_5:{a:[133.3,246],m:[251.3,128],col:'#18ffff',v8:{"cw":216,"uw":288.0,"ax":133.3,"rows":[[0,216,288.0,284.0],[216,209,278.7,272.0],[425,222,296.0,286.7],[647,206,274.7,269.3],[853,203,270.7,266.7],[1056,211,281.3,277.3]],"ck":5,"pk":[5,6,7]},fx8:{"cw":353,"uw":470.7,"ax":234.7,"rows":[[0,189,252.0,240.0]]}}, // v16-141: VEGA, THE RAILGUN ACE (Mythic RANGER) – 8 frames (tools/v8_hero.py m5_5)
m5_9:{a:[134.7,246],m:[300,150],col:'#ffc400',v8:{"cw":204,"uw":272.0,"ax":134.7,"rows":[[0,193,257.3,253.3],[193,197,262.7,257.3],[390,188,250.7,245.3],[578,232,309.3,296.0],[810,203,270.7,265.3],[1013,214,285.3,276.0]],ck:5,pk:[5,6,7]},fx8:{"cw":233,"uw":310.7,"ax":154.7,"rows":[[0,189,252.0,208.0]]}}, // ANVIL, THE CRASH TESTER (Mythic TANK, engine, v16-347) (tools/v8_hero.py m5_9)
m5_11:{a:[145.3,246],m:[300,150],col:'#ff6d00',v8:{"cw":208,"uw":277.3,"ax":145.3,"rows":[[0,192,256.0,252.0],[192,200,266.7,262.7],[392,188,250.7,246.7],[580,187,249.3,245.3],[767,191,254.7,244.0],[958,190,253.3,248.0]],ck:5,pk:[5,6,7]},fx8:{"cw":233,"uw":310.7,"ax":154.7,"rows":[[0,247,329.3,316.0]]}}, // RONIN, THE EXHAUST BLADE (Mythic WARRIOR, tuning, test account) (tools/v8_hero.py m5_11)
m5_10:{a:[122.7,246],m:[300,150],col:'#40c4ff',v8:{"cw":177,"uw":236.0,"ax":122.7,"rows":[[0,197,262.7,257.3],[197,192,256.0,250.7],[389,188,250.7,245.3],[577,217,289.3,278.7],[794,188,250.7,245.3],[982,204,272.0,258.7]],ck:5,pk:[5,6,7]},fx8:{"cw":232,"uw":309.3,"ax":153.3,"rows":[[0,233,310.7,268.0]]}}, // KILOWATT, THE STORM BRAWLER (Mythic close-combat MAGE, elec, test account) (tools/v8_hero.py m5_10)
m5_8:{a:[160.0,246],m:[260,150],col:'#ff1744',v8:{"cw":232,"uw":309.3,"ax":160.0,"rows":[[0,200,266.7,262.7],[200,201,268.0,262.7],[401,192,256.0,250.7],[593,223,297.3,290.7],[816,202,269.3,264.0],[1018,208,277.3,270.7]],"pk":[7]},fx8:{"cw":232,"uw":309.3,"ax":154.7,"rows":[[0,222,296.0,274.7]]}}, // SHADE, THE GHOST RIDER (v16-340)
m5_7:{a:[128.0,246],m:[206.7,146],col:'#69f0ae',v8:{"cw":181,"uw":241.3,"ax":128.0,"rows":[[0,197,262.7,258.7],[197,192,256.0,252.0],[389,191,254.7,250.7],[580,220,293.3,286.7],[800,191,254.7,245.3],[991,192,256.0,250.7]]},fx8:{"cw":203,"uw":270.7,"ax":134.7,"rows":[[0,267,356.0,344.0]]}}, // v16-328: DOC VOLTA, THE PIT MEDIC (Mythic SUPPORT, class Elec) – 8 frames (tools/v8_hero.py m5_7)
m5_6:{a:[112.0,246],m:[188,80],col:'#ff4fd8',v8:{"cw":188,"uw":250.7,"ax":112.0,"rows":[[0,199,265.3,260.0],[199,207,276.0,270.7],[406,190,253.3,249.3],[596,220,293.3,288.0],[816,219,292.0,286.7],[1035,217,289.3,285.3]],"ck":5,"pk":[5,6,7]},fx8:{"cw":207,"uw":276.0,"ax":137.3,"rows":[[0,269,358.7,328.0]]}}, // v16-244: CHROMA, THE PAINT TEMPEST (Mythic MAGE, Paint) – 8 frames (tools/v8_hero.py m5_6); ck = spins the staff → rainbow burst (frame 5), pk = paint orbits → idle; fxs = paint tornado → splash (frame 5)
m5_2:{a:[148.0,246],m:[300,150],fire:1,v8:{cw:237,uw:316.0,ax:148.0,rows:[[0,196,261.3,256.0],[196,191,254.7,250.7],[387,221,294.7,289.3],[608,238,317.3,304.0],[846,196,261.3,257.3],[1042,219,292.0,286.7]],ck:5,pk:[5,6,7]},fx8:{cw:233,uw:310.7,ax:154.7,rows:[[0,290,386.7,348.0]]}}, // v16-128: IGNIS, THE IRON PHOENIX (new Mythic) – 8 frames (tools/v8_hero.py m5_2); ck = plants the staff → wings open → rises → BURST (frame 4), pk = lands → idle; fxs = fire phoenix dives → impact (frame 4) → embers
 // v16-21: Drivers (map only, not in battle). Rows: 0 idle · 1 walk · 2 run · 3 scooter · 4 signature move · 5 tip
 d0_0:{w:384,a:[193,248],m:[300,150]},d0_1:{w:384,a:[197,248],m:[300,150]},d0_2:{w:384,a:[200,248],m:[300,150]},d0_3:{w:384,a:[202,248],m:[300,150]},
 d0_4:{w:384,a:[190,248],m:[300,150]},d0_5:{w:384,a:[180,248],m:[300,150]},d0_6:{w:384,a:[193,248],m:[300,150]},
 // v16-22: Uncommon drivers (tools/atlas_drivers.py keeps the dark-emerald accents; Gina rows 4-5 rescaled by tools/fix_d1_2_gina.py)
 d1_0:{w:384,a:[196,248],m:[300,150]},d1_1:{w:384,a:[181,248],m:[300,150]},d1_2:{w:384,a:[192,248],m:[300,150]},d1_3:{w:384,a:[185,248],m:[300,150]},d1_4:{w:384,a:[186,248],m:[300,150]},d1_5:{w:384,a:[195,248],m:[300,150]},
 // v16-23: Rare drivers (tools/atlas_rare.py: full green unmix; Fiona row 4 split pose | speed streak)
 d2_0:{w:384,a:[177,248],m:[300,150]},d2_1:{w:384,a:[192,248],m:[300,150]},d2_2:{w:384,a:[171,248],m:[300,150]},d2_3:{w:384,a:[175,248],m:[300,150]},d2_4:{w:384,a:[188,248],m:[300,150]},
 // v16-24: Epic drivers (atlas_rare.py + fix_closeup.py for close-up row 4, fade_cell.py for Nova's burst)
 d3_0:{w:384,a:[173,248],m:[300,150]},d3_1:{w:384,a:[195,248],m:[300,150]},d3_2:{w:384,a:[172,248],m:[300,150]},d3_3:{w:384,a:[169,248],m:[300,150]},d3_4:{w:384,a:[170,248],m:[300,150]},
 // v16-28: Legendary drivers (atlas_rare.py; Clutch row 4 = rebuild_row.py, 5 glued poses -> 4; fix_closeup.py; fix_d4_3_phantom.py; clean_bits.py)
 d4_0:{w:384,a:[178,248],m:[300,150]},d4_1:{w:384,a:[195,248],m:[300,150]},d4_2:{w:384,a:[188,248],m:[300,150]},d4_3:{w:384,a:[171,248],m:[300,150]},
 // v16-29: Mythic drivers (rebuild_row.py + fix_closeup.py --blend for row 4, fade_cell.py, fix_red_tint.py)
 d5_0:{w:384,a:[176,248],m:[300,150]},d5_1:{w:384,a:[193,248],m:[300,150]},
 // v16-30: Common guards (map only, not in battle). Rows: 0 idle · 1 walk · 2 run · 3 catch · 4 signature move · 5 reward
 g0_0:{w:384,a:[202,248],m:[300,150]},g0_1:{w:384,a:[207,248],m:[300,150]},g0_2:{w:384,a:[202,248],m:[300,150]},g0_3:{w:384,a:[199,248],m:[300,150]},g0_4:{w:384,a:[204,248],m:[300,150]},g0_5:{w:384,a:[195,248],m:[300,150]},g0_6:{w:384,a:[200,248],m:[300,150]},
 // v16-31: Uncommon guards (atlas_drivers.py keeps the dark-emerald accents + tools/fix_green_pockets.py; Sid's siren glow from atlas_rare.py)
 g1_0:{w:384,a:[202,248],m:[300,150]},g1_1:{w:384,a:[204,248],m:[300,150]},g1_2:{w:384,a:[206,248],m:[300,150]},g1_3:{w:384,a:[206,248],m:[300,150]},g1_4:{w:384,a:[198,248],m:[300,150]},g1_5:{w:384,a:[206,248],m:[300,150]},
 // v16-32: Rare guards (atlas_rare.py, clean – blue glows semi-transparent)
 g2_0:{w:384,a:[208,248],m:[300,150]},g2_1:{w:384,a:[200,248],m:[300,150]},g2_2:{w:384,a:[203,248],m:[300,150]},g2_3:{w:384,a:[204,248],m:[300,150]},g2_4:{w:384,a:[204,248],m:[300,150]},
 // v16-33: Epic guards (atlas_rare.py + tools/fix_purple_halo.py: grey-blue halo around the purple glows -> purple)
 g3_0:{w:384,a:[207,248],m:[300,150]},g3_1:{w:384,a:[201,248],m:[300,150]},g3_2:{w:384,a:[206,248],m:[300,150]},g3_3:{w:384,a:[201,248],m:[300,150]},g3_4:{w:384,a:[205,248],m:[300,150]},
 // v16-34: Legendary guards (atlas_rare.py + tools/fix_gold_halo.py: lemon glow -> gold, Gabriel's ghost frame without the brown cloud)
 g4_0:{w:384,a:[209,248],m:[300,150]},g4_1:{w:384,a:[198,248],m:[300,150]},g4_2:{w:384,a:[213,248],m:[300,150]},g4_3:{w:384,a:[204,248],m:[300,150]},
 // v16-35: Mythic guards (fix_red_tint.py rows 2-5, fade_cell.py The Wall hex wall) + 6 thieves t0..t5 (map only)
 g5_0:{w:384,a:[195,248],m:[300,150]},g5_1:{w:384,a:[213,248],m:[300,150]},t0:{w:384,a:[197,248],m:[300,150]},t1:{w:384,a:[181,248],m:[300,150]},t2:{w:384,a:[195,248],m:[300,150]},t3:{w:384,a:[198,248],m:[300,150]},t4:{w:384,a:[195,248],m:[300,150]},t5:{w:384,a:[199,248],m:[300,150]},tb:{w:384,a:[206,248],m:[300,150]},tc:{w:384,a:[194,248],m:[300,150]},td:{w:384,a:[194,248],m:[300,150]},te:{w:384,a:[194,248],m:[300,150]},k9d:{w:384,a:[196,248],m:[300,150]},k9g:{w:384,a:[200,248],m:[300,150]}}; // v16-254 Thieves 2.0: Gang Boss, Crowbar Carl, Shadow Kid, Lockpick Leo, K9 dog + handler
const FXIM={};for(const k of['quake','holy','vortex','cloud','hglass','gearboom']){FXIM[k]=new Image();FXIM[k].src='img/hero/fx_'+k+'.webp';}
const fxOK=k=>FXIM[k]&&FXIM[k].complete&&FXIM[k].naturalWidth>0;
const SPK=.37,SPCELL=192;
// v16-25: atlases load only when a hero/driver is actually drawn (before: ALL ~95 atlases were decoded at startup ≈ 290 MB of memory)
for(const id in SPRD)SPRD[id].id=id;
// v16-107: skill sheets/booms are decoded in the background (off the main thread) at battle start → the first ultimate no longer stutters
function warmIm(im,draw){if(!im||!im.decode)return;const d=()=>{im.decode().then(()=>{if(draw&&!running){try{g.drawImage(im,0,0,1,1);}catch(e){}}}).catch(()=>{});}; // test 3 dec: hero sheets drawn once (1 px, battle canvas hidden) → no freeze at the first frame of the fight
if(im.complete&&im.naturalWidth)d();else im.addEventListener('load',d,{once:true});}
// v16-324 (Marius 25 nov: "only the ATTACK"): Mythic attacks with 16 frames (his 2 ChatGPT sheets, tools/at16_hero.py) – one row img/hero/at16_<id>.webp; LOW graphics keep the 8 frames of the atlas
const AT16={m5_10:{cw:155,uw:206.7,ax:94.7,n:16,rows:[[0,189,252.0,246.7]]},m5_9:{cw:172,uw:229.3,ax:116.0,n:16,rows:[[0,188,250.7,245.3]]},m5_8:{cw:338,uw:450.7,ax:232.0,n:16,rows:[[0,206,274.7,269.3]]},m5_0:{cw:310,uw:413.3,ax:210.7,n:16,rows:[[0,214,285.3,273.3]]},m5_1:{cw:277,uw:369.3,ax:188.0,n:16,rows:[[0,174,232.0,225.3]]},m5_2:{cw:303,uw:404.0,ax:242.7,n:16,rows:[[0,233,310.7,305.3]]},m5_3:{cw:287,uw:382.7,ax:224.0,n:16,rows:[[0,285,380.0,346.7]]},m5_4:{cw:175,uw:233.3,ax:104.0,n:16,rows:[[0,202,269.3,265.3]]},m5_5:{cw:233,uw:310.7,ax:164.0,n:16,rows:[[0,211,281.3,276.0]]},m5_6:{cw:175,uw:233.3,ax:90.7,n:16,rows:[[0,189,252.0,248.0]]},m5_7:{"cw":163,"uw":217.3,"ax":114.7,"n":16,"rows":[[0,191,254.7,250.7]]}},AT16I={};
// v16-468 „60 fps” (Marius 6 dec, metoda din Eternal Ascent): planșe noi 4×4 ale lui Marius + cadre intermediare calculate dinainte (tools/build_a60.py, PROMPTS_60FPS.md).
// idle ×3, run ×2, atac / skill cu intermediare (lovitura curată), focul skill-ului (a60f) în spate + puțin în față; HIT / KO / WIN / LEAP rămân pe foaia veche. LOWRES = foile vechi.
const A60={"m5_0":{"cw":293,"ch":279,"cols":13,"uw":312.3,"uh":296.8,"ax":127.1,"ay":274.8,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,4.0,5.0,6.0,7.0,8.0,8.5,9.0,10.0,10.5,11.0,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":80,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,13.0,13.5,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":300,"ch":338,"cols":13,"uw":399.4,"uh":449.7,"ax":172.0,"ay":442.4,"fb":0.76},"S":{"idle":{"c":9,"w":226,"h":262,"ws":158,"hs":183,"x":12,"y":3},"run":{"c":8,"w":253,"h":279,"ws":177,"hs":195,"x":0,"y":0},"atk":{"c":7,"w":280,"h":253,"ws":196,"hs":177,"x":13,"y":10},"sk":{"c":7,"w":274,"h":263,"ws":192,"hs":184,"x":9,"y":0}}},"m5_1":{"cw":272,"ch":250,"cols":15,"uw":290.0,"uh":266.6,"ax":107.6,"ay":259.1,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":84,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,5.5,6.0,6.5,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,12.0,12.5,13.0,14.0,15.0]},"ck":8.0,"dash":[8.0,12.0],"f":{"cw":288,"ch":222,"cols":14,"uw":383.3,"uh":295.0,"ax":153.4,"ay":269.1,"fb":0.602},"S":{"idle":{"c":10,"w":191,"h":248,"ws":134,"hs":174,"x":0,"y":1},"run":{"c":10,"w":188,"h":245,"ws":132,"hs":172,"x":18,"y":4},"atk":{"c":8,"w":254,"h":234,"ws":178,"hs":164,"x":0,"y":14},"sk":{"c":8,"w":254,"h":238,"ws":178,"hs":167,"x":18,"y":11}}},"m5_2":{"cw":308,"ch":261,"cols":13,"uw":327.7,"uh":277.8,"ax":116.9,"ay":264.9,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":84,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,10.0,10.5,11.0,11.5,12.0,12.5,13.0,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":207,"ch":206,"cols":16,"uw":275.3,"uh":273.5,"ax":134.2,"ay":262.4,"fb":0.613},"S":{"idle":{"c":10,"w":190,"h":248,"ws":133,"hs":174,"x":27,"y":7},"run":{"c":10,"w":203,"h":260,"ws":142,"hs":182,"x":60,"y":0},"atk":{"c":7,"w":277,"h":247,"ws":194,"hs":173,"x":31,"y":8},"sk":{"c":8,"w":235,"h":248,"ws":164,"hs":174,"x":0,"y":7}}},"m5_3":{"cw":289,"ch":294,"cols":14,"uw":307.7,"uh":313.5,"ax":138.5,"ay":301.8,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,11.0,12.0,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":81,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,5.5,6.0,7.0,7.5,8.0,8.5,9.0,10.0,10.5,11.0,11.5,12.0,13.0,13.5,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":295,"ch":271,"cols":13,"uw":392.1,"uh":361.0,"ax":176.3,"ay":358.1,"fb":0.696},"S":{"idle":{"c":9,"w":224,"h":286,"ws":157,"hs":200,"x":10,"y":3},"run":{"c":8,"w":240,"h":282,"ws":168,"hs":197,"x":49,"y":11},"atk":{"c":7,"w":280,"h":279,"ws":196,"hs":195,"x":0,"y":9},"sk":{"c":7,"w":275,"h":286,"ws":192,"hs":200,"x":12,"y":1}}},"m5_6":{"cw":305,"ch":255,"cols":13,"uw":325.1,"uh":271.5,"ax":103.6,"ay":261.3,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":83,"p":[0.0,0.5,1.0,2.0,3.0,3.5,4.0,5.0,6.0,6.5,7.0,7.5,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,13.0,14.0,15.0]},"ck":16.0,"f":{"cw":175,"ch":193,"cols":16,"uw":232.3,"uh":257.0,"ax":82.3,"ay":257.0,"fb":0.636},"S":{"idle":{"c":10,"w":191,"h":250,"ws":134,"hs":175,"x":0,"y":1},"run":{"c":9,"w":214,"h":249,"ws":150,"hs":174,"x":33,"y":5},"atk":{"c":6,"w":293,"h":245,"ws":205,"hs":172,"x":12,"y":5},"sk":{"c":8,"w":232,"h":249,"ws":162,"hs":174,"x":9,"y":1}}},"m5_10":{"cw":255,"ch":256,"cols":16,"uw":271.9,"uh":272.7,"ax":118.7,"ay":258.5,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":83,"p":[0.0,0.5,1.0,2.0,3.0,4.0,5.0,6.0,6.5,7.0,8.0,9.0,9.5,10.0,10.5,11.0,11.5,12.0,13.0,13.5,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":260,"ch":233,"cols":15,"uw":345.7,"uh":309.7,"ax":153.1,"ay":287.8,"fb":0.631,"fa":0.22,"fr":0.799},"S":{"idle":{"c":11,"w":177,"h":246,"ws":124,"hs":172,"x":21,"y":1},"run":{"c":10,"w":194,"h":251,"ws":136,"hs":176,"x":0,"y":4},"atk":{"c":8,"w":254,"h":237,"ws":178,"hs":166,"x":0,"y":11},"sk":{"c":9,"w":206,"h":240,"ws":144,"hs":168,"x":23,"y":8}}},"m5_4":{"cw":239,"ch":262,"cols":17,"uw":254.2,"uh":279.2,"ax":109.4,"ay":263.4,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":83,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,4.0,4.5,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":210,"ch":171,"cols":16,"uw":280.0,"uh":227.5,"ax":126.9,"ay":238.4,"fb":0.645},"S":{"idle":{"c":11,"w":184,"h":241,"ws":129,"hs":169,"x":7,"y":12},"run":{"c":9,"w":206,"h":257,"ws":144,"hs":180,"x":22,"y":4},"atk":{"c":9,"w":220,"h":252,"ws":154,"hs":176,"x":1,"y":1},"sk":{"c":8,"w":238,"h":235,"ws":167,"hs":164,"x":0,"y":18}}},"m5_5":{"cw":314,"ch":300,"cols":13,"uw":334.2,"uh":319.0,"ax":123.6,"ay":305.8,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":83,"p":[0.0,0.5,1.0,2.0,2.5,3.0,4.0,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,10.0,10.5,11.0,11.5,12.0,13.0,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":250,"ch":183,"cols":16,"uw":332.2,"uh":242.8,"ax":112.4,"ay":307.8,"fb":0.808},"S":{"idle":{"c":10,"w":200,"h":275,"ws":140,"hs":192,"x":23,"y":18},"run":{"c":7,"w":277,"h":297,"ws":194,"hs":208,"x":36,"y":2},"atk":{"c":8,"w":255,"h":280,"ws":178,"hs":196,"x":2,"y":15},"sk":{"c":7,"w":292,"h":292,"ws":204,"hs":204,"x":2,"y":2}}},"m5_7":{"cw":266,"ch":251,"cols":15,"uw":283.4,"uh":267.1,"ax":121.7,"ay":259.3,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,1.0,1.5,2.0,2.5,3.0,3.5,4.0,4.5,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":83,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,6.0,6.5,7.0,7.5,8.0,8.5,9.0,10.0,11.0,11.5,12.0,13.0,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":156,"ch":238,"cols":16,"uw":207.8,"uh":316.0,"ax":101.1,"ay":299.7,"fb":0.649},"S":{"idle":{"c":9,"w":207,"h":250,"ws":145,"hs":175,"x":0,"y":0},"run":{"c":9,"w":212,"h":247,"ws":148,"hs":173,"x":53,"y":2},"atk":{"c":10,"w":197,"h":236,"ws":138,"hs":165,"x":12,"y":14},"sk":{"c":8,"w":229,"h":235,"ws":160,"hs":164,"x":2,"y":14}}},"m5_9":{"cw":296,"ch":250,"cols":13,"uw":315.3,"uh":265.7,"ax":143.5,"ay":255.1,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,14.0,14.5,15.0]},"sk":{"s":82,"p":[0.0,0.5,1.0,2.0,2.5,3.0,3.5,4.0,5.0,5.5,6.0,7.0,7.5,8.0,9.0,10.0,10.5,11.0,11.5,12.0,13.0,13.5,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":311,"ch":249,"cols":13,"uw":413.6,"uh":331.2,"ax":184.3,"ay":298.5,"fb":0.607,"fa":0.3,"fr":0.773},"S":{"idle":{"c":10,"w":198,"h":245,"ws":139,"hs":172,"x":28,"y":0},"run":{"c":8,"w":249,"h":246,"ws":174,"hs":172,"x":2,"y":0},"atk":{"c":9,"w":213,"h":236,"ws":149,"hs":165,"x":29,"y":10},"sk":{"c":6,"w":296,"h":242,"ws":207,"hs":169,"x":0,"y":7}}},"m5_8":{"cw":329,"ch":267,"cols":12,"uw":349.8,"uh":284.3,"ax":143.4,"ay":272.7,"idle":[0,24,24],"run":[24,32],"atk":{"s":56,"p":[0.0,0.5,1.0,1.5,2.0,3.0,3.5,4.0,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":81,"p":[0.0,0.5,1.0,2.0,3.0,3.5,4.0,4.5,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,10.0,10.5,11.0,11.5,12.0,13.0,13.5,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":275,"ch":239,"cols":14,"uw":366.2,"uh":318.0,"ax":151.1,"ay":277.6,"fb":0.539},"S":{"idle":{"c":7,"w":258,"h":253,"ws":181,"hs":177,"x":0,"y":9},"run":{"c":7,"w":267,"h":260,"ws":187,"hs":182,"x":2,"y":0},"atk":{"c":6,"w":329,"h":253,"ws":230,"hs":177,"x":0,"y":7},"sk":{"c":6,"w":308,"h":264,"ws":216,"hs":185,"x":3,"y":3}}},"m5_11":{"cw":293,"ch":246,"cols":13,"uw":311.8,"uh":261.9,"ax":142.2,"ay":254.3,"idle":[0,24,24],"run":[24,16],"atk":{"s":40,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,6.0,7.0,8.0,8.5,9.0,9.5,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"sk":{"s":67,"p":[0.0,0.5,1.0,1.5,2.0,2.5,3.0,3.5,4.0,5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5,9.0,10.0,10.5,11.0,11.5,12.0,12.5,13.0,13.5,14.0,14.5,15.0]},"ck":16.0,"f":{"cw":230,"ch":203,"cols":16,"uw":305.9,"uh":269.5,"ax":136.2,"ay":250.1,"fb":0.583},"S":{"idle":{"c":10,"w":194,"h":244,"ws":136,"hs":171,"x":26,"y":1},"run":{"c":9,"w":221,"h":245,"ws":155,"hs":172,"x":1,"y":0},"atk":{"c":8,"w":249,"h":237,"ws":174,"hs":166,"x":28,"y":8},"sk":{"c":7,"w":281,"h":236,"ws":197,"hs":165,"x":12,"y":8}}}},A60I={};window.__A60I=A60I;
const WIDE60={"m5_0":{"n":13,"t":[0,1,2,3,4,5,6,-1,-1,-1,-1,-1,7,-1,-1,-1,8,9,10,11,12,-1]},"m5_1":{"n":11,"t":[-1,-1,0,1,2,3,4,-1,-1,5,-1,6,7,8,-1,-1,9,-1,10,-1,-1,-1]},"m5_2":{"n":4,"t":[-1,-1,-1,0,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,2,3,-1,-1,-1,-1]},"m5_3":{"n":10,"t":[-1,0,1,2,3,4,-1,-1,-1,5,-1,6,7,8,9,-1,-1,-1,-1,-1,-1,-1,-1]},"m5_4":{"n":3,"t":[0,1,-1,-1,-1,-1,-1,-1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]},"m5_5":{"n":6,"t":[-1,-1,-1,-1,0,-1,-1,-1,-1,1,2,3,4,5,-1,-1,-1,-1,-1,-1,-1,-1,-1]},"m5_7":{"n":2,"t":[-1,-1,-1,-1,0,-1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]},"m5_9":{"n":12,"t":[0,1,-1,2,3,4,-1,-1,-1,5,-1,6,7,8,-1,9,10,11,-1,-1,-1,-1,-1]}},WIDE60I={};
// v16-488 (Marius 6 dec: „merge foarte sacadat” cu 6 Mythic la 60 fps): fiecare foaie a60 = ~38 MB decodată → 6 eroi ~230 MB → telefonul le re-decodează în timpul luptei.
// STANDARD: copii la 0.7× (tools/a60_small.py → a60s_/a60fs_, aceeași grilă) = ~½ memorie; HD păstrează foile mari. Ambele ținute ca ImageBitmap (decodate o singură dată).
const A60S=.7;function a60Sc(M,s){return s===1?M:Object.assign({},M,{cw:Math.round(M.cw*s),ch:Math.round(M.ch*s)});}
// v16-490 (test perfplanet 2025): în Chrome, createImageBitmap(<img>) și drawImage(<img>) decodează pe firul jocului → sacadări cât se încarcă.
// fetch → blob → createImageBitmap(blob) decodează pe alt fir. Până e gata: obiect gol (complete=false); dacă fetch nu merge → <img> ca înainte.
function bmpLoad(o,k,url){const cb=[],fire=()=>{o[k+'ok']=1;for(const f of cb.splice(0))try{f();}catch(e){}};
  o[k]={complete:false,naturalWidth:0,naturalHeight:0,addEventListener(t,f){if(t==='load')cb.push(f);},decode(){return new Promise(r=>cb.push(r));}};
  const old=()=>{if(o.__gone)return;const im=new Image();im.decoding='async';im.src=url;o[k]=im;warmIm(im);im.addEventListener('load',fire,{once:true});im.addEventListener('error',()=>{o[k+'bad']=1;},{once:true});};
  if(!window.createImageBitmap||!window.fetch){old();return;}
  fetch(url).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b)).then(b=>{try{b.complete=true;b.naturalWidth=b.width;b.naturalHeight=b.height;}catch(e){}if(!o.__gone){o[k]=b;fire();}else b.close();}).catch(old);}
// v16-501 (Marius 6 dec: „la sfârșit împărțim planșele”): foaia eroului pe stări (idle / run / atk / sk), ≤2048 px, spațiul gol tăiat (tools/a60_split.py, ~30 % memorie mai puțin, texturi mici).
const A60ST=['idle','run','atk','sk'];
// V523. A single set of foot anchors for both resolutions. Low sheets use rounded half cells.
const studioFrames={"m5_0":{"frames":[[0,0,145,159,-76,-158],[149,0,145,159,-76,-158],[298,0,145,160,-76,-159],[447,0,146,161,-77,-160],[597,0,148,162,-78,-161],[749,0,149,163,-79,-162],[902,0,150,163,-80,-162],[1056,0,151,164,-80,-163],[1211,0,151,164,-80,-163],[1366,0,151,164,-80,-163],[1521,0,150,163,-80,-162],[1675,0,149,163,-79,-162],[1828,0,148,162,-78,-161],[0,168,146,161,-77,-160],[150,168,145,160,-76,-159],[299,168,145,159,-76,-158],[448,168,170,159,-101,-158],[622,168,173,159,-103,-158],[799,168,175,160,-104,-159],[978,168,174,161,-102,-160],[1156,168,172,163,-99,-162],[1332,168,169,164,-97,-163],[1505,168,167,161,-96,-162],[1676,168,168,157,-98,-161],[1848,168,170,158,-101,-158],[0,336,172,155,-105,-155],[176,336,173,153,-107,-153],[353,336,171,153,-106,-153],[528,336,168,154,-104,-154],[700,336,166,155,-101,-155],[870,336,165,157,-99,-157],[1039,336,167,156,-100,-158],[1210,336,145,159,-76,-158],[1359,336,143,160,-77,-159],[1506,336,137,161,-79,-160],[1647,336,132,161,-82,-160],[1783,336,128,161,-82,-160],[0,501,133,174,-81,-173],[137,501,197,143,-78,-142],[338,501,208,142,-77,-141],[550,501,201,141,-77,-140],[755,501,199,141,-77,-139],[958,501,206,141,-77,-140],[1168,501,211,142,-77,-141],[1383,501,193,146,-76,-145],[1580,501,153,163,-76,-162],[1737,501,144,162,-76,-161],[1885,501,145,159,-76,-158],[0,679,145,159,-76,-158],[149,679,137,174,-91,-173],[290,679,140,167,-83,-166],[434,679,145,159,-76,-158],[583,679,145,159,-76,-158],[732,679,145,159,-76,-158],[881,679,145,159,-76,-158],[1030,679,137,172,-89,-171],[1171,679,137,174,-91,-173],[1312,679,139,167,-89,-164],[1455,679,141,157,-87,-149],[1600,679,143,144,-86,-135],[1747,679,144,140,-86,-131],[1895,679,143,138,-85,-129],[0,857,144,138,-86,-129],[148,857,144,138,-86,-129],[296,857,145,159,-76,-158],[445,857,144,159,-76,-158],[593,857,142,160,-77,-159],[739,857,138,161,-79,-160],[881,857,133,161,-80,-160],[1018,857,130,161,-82,-160],[1152,857,128,165,-83,-164],[1284,857,130,175,-85,-174],[1418,857,131,185,-86,-184],[1553,857,134,193,-88,-192],[1691,857,145,194,-89,-193],[1840,857,158,193,-90,-192],[0,1055,161,193,-90,-192],[165,1055,161,193,-90,-192],[330,1055,162,192,-90,-191],[496,1055,166,187,-90,-186],[666,1055,167,186,-90,-185],[837,1055,167,187,-90,-186],[1008,1055,164,190,-90,-189],[1176,1055,157,190,-89,-189],[1337,1055,147,188,-86,-187],[1488,1055,138,183,-83,-182],[1630,1055,141,174,-80,-173],[1775,1055,143,166,-77,-165],[0,1252,144,160,-76,-159],[148,1252,145,159,-76,-158]],"tips":[],"scale":0.38,"zoom":1.6768},"m5_1":{"frames":[[0,0,114,151,-68,-150],[118,0,115,152,-69,-151],[237,0,119,153,-73,-152],[360,0,120,154,-74,-153],[484,0,121,156,-75,-155],[609,0,121,157,-75,-156],[734,0,122,158,-76,-157],[860,0,123,158,-77,-157],[987,0,123,158,-77,-157],[1114,0,123,157,-77,-156],[1241,0,122,156,-76,-155],[1367,0,121,155,-75,-154],[1492,0,121,153,-75,-152],[1617,0,120,152,-74,-151],[1741,0,119,151,-73,-150],[1864,0,114,151,-68,-150],[0,162,129,153,-73,-153],[133,162,131,149,-83,-149],[268,162,125,148,-75,-148],[397,162,119,151,-69,-151],[520,162,124,156,-73,-156],[648,162,137,160,-80,-160],[789,162,135,160,-71,-162],[928,162,129,157,-67,-160],[1061,162,129,156,-73,-156],[1194,162,127,150,-83,-150],[1325,162,113,147,-75,-147],[1442,162,107,148,-69,-148],[1553,162,113,152,-73,-152],[1670,162,137,156,-80,-156],[1811,162,135,156,-71,-158],[0,326,129,153,-67,-156],[133,326,114,151,-68,-150],[251,326,115,151,-69,-150],[370,326,118,151,-74,-150],[492,326,119,150,-78,-149],[615,326,118,150,-80,-149],[737,326,119,150,-80,-149],[860,326,115,151,-73,-150],[979,326,111,150,-65,-149],[1094,326,140,149,-61,-148],[1238,326,141,149,-61,-148],[1383,326,136,150,-62,-149],[1523,326,112,151,-66,-150],[1639,326,112,151,-69,-150],[1755,326,118,151,-72,-150],[1877,326,114,151,-68,-150],[0,483,114,151,-68,-150],[118,483,114,151,-68,-150],[236,483,125,144,-90,-143],[365,483,116,148,-81,-147],[485,483,114,151,-68,-150],[603,483,114,151,-68,-150],[721,483,114,151,-68,-150],[839,483,114,151,-68,-150],[957,483,125,144,-90,-143],[1086,483,114,147,-78,-147],[1204,483,114,139,-71,-139],[1322,483,119,127,-74,-126],[1445,483,120,119,-73,-119],[1569,483,120,118,-73,-118],[1693,483,127,121,-73,-121],[1824,483,127,121,-73,-121],[0,638,127,121,-73,-121],[131,638,114,151,-68,-150],[249,638,119,151,-73,-150],[372,638,120,151,-74,-150],[496,638,121,151,-76,-150],[621,638,121,150,-76,-150],[746,638,122,149,-75,-149],[872,638,130,148,-79,-148],[1006,638,138,148,-81,-148],[1148,638,145,149,-79,-149],[1297,638,147,148,-71,-148],[1448,638,141,147,-58,-147],[1593,638,132,146,-46,-146],[1729,638,138,145,-38,-145],[1871,638,159,146,-35,-146],[0,793,164,146,-35,-146],[168,793,164,146,-35,-146],[336,793,162,145,-35,-145],[502,793,153,145,-37,-145],[659,793,135,146,-40,-146],[798,793,124,147,-43,-147],[926,793,121,148,-47,-148],[1051,793,117,149,-50,-149],[1172,793,118,150,-60,-150],[1294,793,119,150,-68,-150],[1417,793,115,151,-68,-150],[1536,793,114,151,-68,-150]],"tips":[],"scale":0.38,"zoom":1.6757},"m5_2":{"frames":[[0,0,132,144,-69,-143],[136,0,130,145,-68,-144],[270,0,133,147,-70,-146],[407,0,132,148,-68,-147],[543,0,132,148,-67,-147],[679,0,135,148,-68,-147],[818,0,133,147,-68,-146],[955,0,134,146,-68,-145],[1093,0,131,145,-68,-144],[1228,0,133,143,-70,-142],[1365,0,129,142,-69,-141],[1498,0,130,141,-71,-140],[1632,0,129,140,-69,-139],[1765,0,129,141,-69,-140],[1898,0,129,141,-70,-140],[0,152,129,142,-69,-141],[133,152,133,135,-61,-134],[270,152,132,133,-61,-132],[406,152,131,132,-60,-131],[541,152,131,132,-59,-131],[676,152,137,134,-59,-133],[817,152,135,135,-60,-134],[956,152,136,137,-59,-136],[1096,152,142,137,-60,-136],[1242,152,142,135,-60,-134],[1388,152,141,133,-60,-132],[1533,152,138,131,-60,-130],[1675,152,138,131,-60,-130],[1817,152,138,132,-60,-131],[0,298,137,134,-60,-133],[141,298,139,136,-60,-135],[284,298,139,137,-61,-136],[427,298,132,144,-69,-143],[563,298,133,142,-66,-141],[700,298,141,142,-67,-141],[845,298,130,146,-76,-145],[979,298,121,153,-80,-152],[1104,298,128,146,-65,-145],[1236,298,186,129,-38,-128],[1426,298,194,133,-37,-125],[1624,298,199,134,-42,-126],[1827,298,209,139,-52,-131],[0,455,226,148,-61,-134],[230,455,165,136,-67,-135],[399,455,143,140,-70,-139],[546,455,131,142,-73,-141],[681,455,129,143,-72,-142],[814,455,132,144,-69,-143],[950,455,128,144,-69,-143],[1082,455,142,128,-91,-127],[1228,455,140,137,-80,-136],[1372,455,130,143,-69,-142],[1506,455,128,143,-69,-142],[1638,455,128,144,-69,-143],[1770,455,128,144,-69,-143],[1902,455,144,131,-87,-130],[0,607,132,135,-72,-134],[136,607,132,114,-72,-113],[272,607,138,119,-59,-106],[414,607,136,117,-51,-101],[554,607,136,116,-52,-100],[694,607,137,117,-52,-101],[835,607,137,117,-52,-101],[976,607,137,117,-52,-101],[1117,607,132,144,-69,-143],[1253,607,132,143,-68,-142],[1389,607,135,142,-66,-141],[1528,607,139,142,-66,-141],[1671,607,134,144,-71,-143],[1809,607,125,146,-75,-145],[0,757,121,147,-80,-146],[125,757,121,148,-80,-147],[250,757,123,146,-79,-145],[377,757,125,141,-72,-140],[506,757,131,132,-51,-131],[641,757,178,127,-37,-124],[823,757,176,124,-36,-123],[1003,757,176,125,-37,-123],[1183,757,174,124,-36,-123],[1361,757,175,126,-38,-124],[1540,757,178,128,-43,-127],[1722,757,180,131,-48,-130],[0,909,179,133,-56,-132],[183,909,172,135,-65,-134],[359,909,160,137,-68,-136],[523,909,139,141,-72,-140],[666,909,131,142,-73,-141],[801,909,126,143,-70,-142],[931,909,130,143,-70,-142],[1065,909,132,144,-69,-143]],"tips":[[69,-143],[74,-141],[81,-138],[83,-139],[70,-143],[43,-151],[11,-159],[-10,-161],[-9,-159],[11,-154],[92,-147],[181,-54],[173,-18],[171,-14],[170,-12],[168,-12],[167,-24],[167,-47],[158,-80],[138,-110],[107,-131],[78,-140],[62,-142],[61,-143],[66,-143],[69,-143]],"scale":0.38,"zoom":1.7531},"m5_3":{"frames":[[0,0,131,154,-66,-153],[135,0,131,156,-66,-155],[270,0,130,159,-65,-158],[404,0,130,161,-65,-160],[538,0,130,157,-65,-156],[672,0,130,158,-65,-157],[806,0,130,159,-65,-158],[940,0,130,162,-65,-161],[1074,0,129,161,-64,-160],[1207,0,130,160,-65,-159],[1341,0,130,159,-65,-158],[1475,0,130,162,-65,-161],[1609,0,130,157,-65,-156],[1743,0,130,156,-65,-155],[1877,0,130,159,-65,-158],[0,166,131,161,-66,-160],[135,166,126,159,-60,-158],[265,166,126,158,-60,-157],[395,166,126,158,-61,-157],[525,166,128,161,-64,-160],[657,166,133,165,-65,-164],[794,166,140,169,-68,-168],[938,166,140,169,-70,-170],[1082,166,138,166,-70,-170],[1224,166,139,157,-71,-156],[1367,166,138,156,-70,-155],[1509,166,137,157,-70,-156],[1650,166,134,160,-68,-159],[1788,166,130,165,-65,-164],[0,339,127,170,-63,-169],[131,339,127,171,-62,-172],[262,339,127,168,-61,-172],[393,339,131,154,-66,-153],[528,339,131,156,-67,-155],[663,339,135,163,-72,-162],[802,339,140,168,-78,-167],[946,339,144,172,-83,-171],[1094,339,136,172,-76,-171],[1234,339,119,164,-64,-163],[1357,339,140,164,-71,-163],[1501,339,149,156,-72,-155],[1654,339,147,159,-71,-158],[1805,339,135,162,-69,-161],[0,515,123,165,-64,-164],[127,515,120,157,-60,-156],[251,515,124,159,-61,-158],[379,515,131,161,-66,-160],[514,515,131,154,-66,-153],[649,515,131,154,-66,-153],[784,515,131,157,-76,-156],[919,515,131,156,-74,-155],[1054,515,130,156,-69,-155],[1188,515,131,155,-66,-154],[1323,515,131,154,-66,-153],[1458,515,131,154,-66,-153],[1593,515,131,155,-76,-154],[1728,515,133,153,-68,-152],[1865,515,142,140,-72,-139],[0,684,147,135,-75,-134],[151,684,146,134,-76,-133],[301,684,146,139,-76,-137],[451,684,146,122,-76,-120],[601,684,146,122,-76,-120],[751,684,146,122,-76,-120],[901,684,131,154,-66,-153],[1036,684,131,155,-66,-154],[1171,684,130,156,-65,-155],[1305,684,130,157,-65,-156],[1439,684,130,158,-65,-157],[1573,684,131,159,-66,-158],[1708,684,132,160,-66,-159],[1844,684,139,152,-69,-151],[0,848,149,159,-72,-158],[153,848,160,167,-75,-166],[317,848,166,172,-76,-171],[487,848,170,173,-78,-172],[661,848,164,164,-74,-163],[829,848,156,149,-70,-148],[989,848,151,147,-67,-146],[1144,848,151,149,-67,-148],[1299,848,151,151,-67,-150],[1454,848,151,152,-67,-151],[1609,848,149,155,-66,-154],[1762,848,146,147,-66,-146],[0,1025,143,150,-66,-149],[147,1025,139,154,-66,-153],[290,1025,134,157,-65,-156],[428,1025,132,159,-66,-158],[564,1025,130,162,-65,-161],[698,1025,131,154,-66,-153]],"tips":[],"scale":0.38,"zoom":1.9065},"m5_4":{"frames":[[0,0,114,159,-56,-158],[118,0,114,159,-56,-158],[236,0,115,160,-57,-159],[355,0,115,161,-57,-160],[474,0,116,162,-58,-161],[594,0,116,162,-59,-161],[714,0,116,163,-59,-162],[834,0,116,164,-59,-163],[954,0,117,164,-60,-163],[1075,0,116,164,-59,-163],[1195,0,116,163,-59,-162],[1315,0,116,162,-59,-161],[1435,0,116,162,-58,-161],[1555,0,115,161,-57,-160],[1674,0,115,160,-57,-159],[1793,0,114,159,-56,-158],[0,168,141,159,-81,-159],[145,168,141,157,-83,-157],[290,168,141,157,-83,-157],[435,168,141,159,-83,-159],[580,168,141,162,-83,-162],[725,168,147,164,-82,-164],[876,168,151,161,-79,-164],[1031,168,148,155,-79,-162],[1183,168,141,159,-81,-159],[1328,168,141,157,-83,-157],[1473,168,141,157,-83,-157],[1618,168,141,159,-83,-159],[1763,168,141,162,-83,-162],[0,336,147,164,-82,-164],[151,336,151,161,-79,-164],[306,336,148,155,-79,-162],[458,336,114,159,-56,-158],[576,336,117,159,-57,-158],[697,336,126,159,-59,-158],[827,336,136,158,-61,-157],[967,336,162,158,-64,-157],[1133,336,163,157,-66,-156],[1300,336,164,157,-69,-156],[1468,336,164,156,-71,-155],[1636,336,164,156,-71,-155],[1804,336,180,156,-72,-155],[0,504,138,155,-66,-154],[142,504,141,156,-64,-155],[287,504,139,158,-62,-157],[430,504,129,159,-60,-158],[563,504,119,159,-57,-158],[686,504,114,159,-56,-158],[804,504,114,159,-56,-158],[922,504,127,144,-85,-143],[1053,504,121,154,-69,-153],[1178,504,114,159,-56,-158],[1296,504,114,159,-56,-158],[1414,504,114,159,-56,-158],[1532,504,114,158,-56,-158],[1650,504,126,146,-81,-146],[1780,504,127,143,-84,-143],[1911,504,119,143,-75,-143],[0,667,115,137,-64,-137],[119,667,117,130,-53,-130],[240,667,123,131,-48,-131],[367,667,131,135,-48,-135],[502,667,133,135,-48,-135],[639,667,133,135,-48,-135],[776,667,114,159,-56,-158],[894,667,115,159,-57,-158],[1013,667,117,159,-58,-158],[1134,667,121,158,-60,-157],[1259,667,130,156,-63,-155],[1393,667,157,160,-67,-159],[1554,667,160,169,-70,-168],[1718,667,160,169,-73,-168],[1882,667,160,169,-75,-168],[0,840,160,169,-76,-168],[164,840,161,169,-77,-168],[329,840,166,169,-77,-168],[499,840,152,166,-76,-165],[655,840,153,166,-73,-165],[812,840,153,167,-72,-166],[969,840,153,168,-71,-167],[1126,840,153,168,-71,-167],[1283,840,151,167,-70,-166],[1438,840,149,166,-69,-165],[1591,840,144,162,-67,-161],[1739,840,138,158,-65,-157],[1881,840,133,155,-64,-154],[0,1013,123,157,-61,-156],[127,1013,119,158,-59,-157],[250,1013,116,159,-57,-158],[370,1013,114,159,-56,-158]],"tips":[],"scale":0.38,"zoom":1.5447},"m5_5":{"frames":[[0,0,177,154,-71,-153],[181,0,178,151,-71,-150],[363,0,178,149,-71,-148],[545,0,177,151,-70,-150],[726,0,178,154,-70,-153],[908,0,177,158,-69,-157],[1089,0,178,159,-69,-158],[1271,0,178,158,-69,-157],[1453,0,178,154,-69,-153],[1635,0,178,151,-69,-150],[1817,0,178,149,-69,-148],[0,163,177,151,-69,-150],[181,163,178,154,-70,-153],[363,163,177,158,-70,-157],[544,163,178,159,-71,-158],[726,163,178,158,-71,-157],[908,163,191,149,-71,-153],[1103,163,192,146,-71,-150],[1299,163,192,144,-71,-148],[1495,163,192,146,-70,-150],[1691,163,192,149,-70,-153],[0,326,191,153,-69,-157],[195,326,190,154,-69,-158],[389,326,191,152,-70,-157],[584,326,191,152,-71,-153],[779,326,192,149,-72,-150],[975,326,192,147,-73,-148],[1171,326,192,149,-73,-150],[1367,326,191,152,-73,-153],[1562,326,191,156,-72,-157],[1757,326,191,157,-72,-158],[0,487,191,153,-71,-157],[195,487,177,154,-71,-153],[376,487,178,151,-71,-150],[558,487,179,151,-71,-150],[741,487,182,155,-71,-154],[927,487,189,161,-70,-160],[1120,487,199,165,-70,-164],[1323,487,205,165,-69,-164],[1532,487,213,163,-72,-162],[1749,487,196,158,-80,-157],[0,656,210,155,-78,-154],[214,656,222,156,-75,-155],[440,656,218,159,-72,-158],[662,656,224,164,-71,-163],[890,656,227,161,-71,-160],[1121,656,207,160,-71,-159],[1332,656,212,168,-71,-167],[1548,656,177,154,-71,-153],[1729,656,155,145,-77,-144],[1888,656,158,184,-73,-183],[0,844,175,153,-71,-152],[179,844,177,154,-71,-153],[360,844,177,154,-71,-153],[541,844,177,154,-71,-153],[722,844,151,164,-75,-163],[877,844,175,154,-74,-152],[1056,844,178,154,-80,-150],[1238,844,187,142,-81,-134],[1429,844,196,131,-81,-123],[1629,844,196,130,-81,-122],[1829,844,196,130,-81,-122],[0,1012,196,130,-81,-122],[200,1012,196,130,-81,-122],[400,1012,177,154,-71,-153],[581,1012,178,151,-71,-150],[763,1012,179,149,-71,-148],[946,1012,178,148,-71,-147],[1128,1012,178,149,-71,-148],[1310,1012,180,153,-71,-152],[1494,1012,183,158,-71,-157],[1681,1012,186,161,-71,-160],[0,1177,190,162,-71,-161],[194,1177,194,160,-70,-159],[392,1177,198,157,-70,-156],[594,1177,202,154,-70,-153],[800,1177,204,152,-69,-151],[1008,1177,206,151,-69,-150],[1218,1177,206,153,-69,-152],[1428,1177,194,155,-76,-154],[1626,1177,188,157,-80,-156],[1818,1177,186,158,-80,-157],[0,1343,186,160,-79,-159],[190,1343,183,161,-77,-160],[377,1343,178,161,-75,-160],[559,1343,177,160,-73,-159],[740,1343,179,159,-72,-158],[923,1343,178,158,-71,-157],[1105,1343,178,156,-71,-155],[1287,1343,177,154,-71,-153]],"tips":[[151,-114],[152,-122],[153,-149],[152,-167],[151,-170],[152,-166],[152,-159],[153,-151],[155,-149],[156,-150],[159,-150],[161,-151],[162,-151],[163,-151],[163,-150],[138,-155],[120,-158],[121,-158],[126,-156],[132,-150],[140,-143],[147,-134],[151,-125],[152,-119],[151,-115],[151,-114]],"scale":0.345,"zoom":1.83568},"m5_6":{"frames":[[0,0,101,146,-61,-145],[105,0,102,147,-61,-146],[211,0,102,147,-62,-146],[317,0,102,149,-62,-148],[423,0,103,150,-63,-149],[530,0,103,152,-64,-151],[637,0,104,154,-65,-153],[745,0,104,154,-65,-153],[853,0,104,154,-66,-153],[961,0,103,154,-65,-153],[1068,0,103,153,-65,-152],[1175,0,102,151,-64,-150],[1281,0,102,149,-63,-148],[1387,0,101,148,-62,-147],[1492,0,101,147,-62,-146],[1597,0,101,147,-61,-146],[1702,0,136,145,-62,-145],[1842,0,140,146,-63,-146],[0,158,145,148,-64,-148],[149,158,146,150,-64,-150],[299,158,147,151,-64,-151],[450,158,146,150,-64,-150],[600,158,145,147,-64,-148],[749,158,140,141,-63,-146],[893,158,136,145,-62,-145],[1033,158,131,144,-61,-144],[1168,158,126,145,-59,-145],[1298,158,124,145,-59,-145],[1426,158,123,146,-59,-146],[1553,158,124,145,-59,-145],[1681,158,126,144,-59,-145],[1811,158,131,142,-61,-144],[0,313,101,146,-61,-145],[105,313,99,146,-63,-145],[208,313,105,148,-68,-147],[317,313,110,148,-72,-147],[431,313,112,148,-74,-147],[547,313,103,149,-71,-148],[654,313,150,143,-61,-142],[808,313,176,144,-53,-143],[988,313,177,144,-52,-143],[1169,313,177,144,-52,-143],[1350,313,175,144,-53,-143],[1529,313,168,145,-55,-144],[1701,313,152,146,-57,-145],[1857,313,131,146,-60,-145],[0,466,108,146,-60,-145],[112,466,101,146,-61,-145],[217,466,101,146,-61,-145],[322,466,99,150,-71,-149],[425,466,97,148,-65,-147],[526,466,101,146,-61,-145],[631,466,100,146,-61,-145],[735,466,101,146,-61,-145],[840,466,101,146,-61,-145],[945,466,98,150,-69,-149],[1047,466,99,149,-71,-148],[1150,466,103,147,-70,-144],[1257,466,126,129,-69,-128],[1387,466,145,117,-68,-117],[1536,466,149,119,-61,-119],[1689,466,155,121,-61,-121],[1848,466,143,121,-61,-121],[0,620,143,121,-61,-121],[147,620,101,146,-61,-145],[252,620,102,146,-61,-145],[358,620,104,149,-61,-148],[466,620,107,153,-61,-152],[577,620,109,158,-60,-157],[690,620,113,162,-61,-161],[807,620,116,167,-62,-166],[927,620,119,172,-62,-171],[1050,620,122,176,-62,-175],[1176,620,123,178,-62,-177],[1303,620,127,179,-62,-178],[1434,620,142,175,-59,-174],[1580,620,159,161,-56,-160],[1743,620,170,144,-53,-143],[0,803,173,143,-52,-142],[177,803,173,143,-52,-142],[354,803,173,143,-52,-142],[531,803,172,143,-52,-142],[707,803,169,144,-53,-143],[880,803,161,144,-54,-143],[1045,803,152,145,-55,-144],[1201,803,140,147,-57,-146],[1345,803,128,147,-59,-146],[1477,803,114,147,-60,-146],[1595,803,105,146,-61,-145],[1704,803,101,146,-61,-145]],"tips":[],"scale":0.38,"zoom":1.7482},"m5_7":{"frames":[[0,0,163,154,-89,-153],[167,0,161,154,-87,-153],[332,0,159,155,-85,-154],[495,0,158,156,-84,-155],[657,0,158,157,-84,-156],[819,0,158,158,-84,-157],[981,0,160,158,-85,-157],[1145,0,162,159,-87,-158],[1311,0,164,159,-89,-158],[1479,0,166,159,-91,-158],[1649,0,167,158,-92,-157],[1820,0,167,158,-93,-157],[0,163,168,157,-94,-156],[172,163,167,156,-93,-155],[343,163,166,155,-92,-154],[513,163,165,154,-91,-153],[682,163,178,154,-89,-154],[864,163,176,152,-87,-152],[1044,163,173,150,-85,-150],[1221,163,172,149,-84,-149],[1397,163,172,150,-84,-150],[1573,163,171,153,-84,-153],[1748,163,172,155,-85,-155],[0,324,173,153,-87,-156],[177,324,175,154,-89,-154],[356,324,177,152,-91,-152],[537,324,179,149,-92,-149],[720,324,180,149,-93,-149],[904,324,182,150,-94,-150],[1090,324,181,153,-93,-153],[1275,324,180,155,-92,-155],[1459,324,180,152,-91,-156],[1643,324,163,154,-89,-153],[1810,324,161,154,-87,-153],[0,483,161,153,-85,-152],[165,483,165,152,-84,-151],[334,483,168,151,-84,-150],[506,483,170,153,-84,-152],[680,483,172,153,-86,-152],[856,483,177,150,-88,-149],[1037,483,163,148,-90,-147],[1204,483,165,150,-92,-149],[1373,483,174,151,-93,-150],[1551,483,177,151,-94,-150],[1732,483,173,153,-93,-152],[0,640,168,153,-92,-152],[172,640,165,154,-91,-153],[341,640,163,154,-89,-153],[508,640,163,154,-89,-153],[675,640,145,149,-86,-148],[824,640,152,155,-87,-154],[980,640,166,154,-92,-153],[1150,640,167,154,-93,-153],[1321,640,163,154,-89,-153],[1488,640,163,154,-89,-153],[1655,640,146,147,-87,-146],[1805,640,145,151,-86,-150],[0,799,144,142,-85,-141],[148,799,152,135,-88,-134],[304,799,159,129,-91,-128],[467,799,172,133,-95,-130],[643,799,179,132,-96,-129],[826,799,179,132,-96,-129],[1009,799,179,132,-96,-129],[1192,799,163,154,-89,-153],[1359,799,162,154,-88,-153],[1525,799,160,153,-86,-152],[1689,799,160,151,-85,-150],[1853,799,160,150,-84,-149],[0,957,161,148,-84,-147],[165,957,161,149,-84,-148],[330,957,163,153,-84,-152],[497,957,165,157,-86,-156],[666,957,165,161,-88,-160],[835,957,163,164,-90,-163],[1002,957,163,164,-92,-163],[1169,957,167,164,-94,-163],[1340,957,171,167,-95,-166],[1515,957,173,166,-96,-165],[1692,957,176,160,-97,-159],[1872,957,172,160,-98,-159],[0,1128,169,160,-99,-159],[173,1128,169,158,-99,-157],[346,1128,170,158,-98,-157],[520,1128,171,158,-97,-157],[695,1128,171,156,-95,-155],[870,1128,168,154,-93,-153],[1042,1128,165,153,-91,-152],[1211,1128,164,154,-90,-153],[1379,1128,163,154,-89,-153]],"tips":[],"scale":0.38,"zoom":1.6513},"m5_8":{"frames":[[0,0,149,141,-86,-140],[153,0,148,143,-85,-142],[305,0,147,145,-84,-144],[456,0,148,145,-85,-144],[608,0,150,143,-86,-142],[762,0,151,144,-87,-143],[917,0,151,145,-87,-144],[1072,0,151,146,-87,-145],[1227,0,151,146,-86,-145],[1382,0,149,149,-85,-148],[1535,0,148,149,-84,-148],[1687,0,149,147,-85,-146],[1840,0,150,143,-86,-142],[0,153,150,142,-87,-141],[154,153,150,142,-87,-141],[308,153,150,141,-87,-140],[462,153,146,145,-76,-144],[612,153,145,144,-75,-143],[761,153,144,144,-74,-143],[909,153,145,144,-75,-143],[1058,153,146,145,-76,-144],[1208,153,147,145,-77,-144],[1359,153,148,145,-78,-144],[1511,153,147,139,-77,-144],[1662,153,146,145,-76,-144],[1812,153,145,144,-75,-143],[0,302,144,144,-74,-143],[148,302,145,144,-75,-143],[297,302,146,145,-76,-144],[447,302,147,145,-77,-144],[598,302,148,145,-78,-144],[750,302,147,139,-77,-144],[901,302,149,141,-86,-140],[1054,302,148,143,-86,-142],[1206,302,146,144,-87,-143],[1356,302,147,142,-90,-141],[1507,302,147,139,-92,-138],[1658,302,150,137,-90,-136],[1812,302,153,137,-77,-136],[0,451,163,139,-67,-138],[167,451,162,139,-66,-138],[333,451,161,141,-65,-140],[498,451,158,141,-66,-140],[660,451,153,140,-72,-139],[817,451,152,140,-78,-139],[973,451,151,141,-84,-140],[1128,451,149,141,-86,-140],[1281,451,149,141,-86,-140],[1434,451,149,141,-86,-140],[1587,451,154,143,-111,-142],[1745,451,149,142,-102,-141],[1898,451,148,143,-87,-142],[0,598,150,141,-87,-140],[154,598,149,141,-86,-140],[307,598,149,141,-86,-140],[460,598,154,143,-111,-142],[618,598,154,141,-111,-140],[776,598,149,134,-106,-132],[929,598,146,136,-99,-122],[1079,598,150,136,-91,-114],[1233,598,154,132,-84,-109],[1391,598,154,128,-79,-105],[1549,598,153,127,-77,-104],[1706,598,154,127,-78,-104],[1864,598,149,141,-86,-140],[0,745,148,142,-86,-141],[152,745,147,143,-86,-142],[303,745,147,144,-87,-143],[454,745,146,143,-88,-142],[604,745,147,142,-90,-141],[755,745,148,141,-92,-140],[907,745,148,139,-93,-138],[1059,745,164,137,-93,-136],[1227,745,166,136,-89,-135],[1397,745,168,137,-83,-136],[1569,745,169,139,-76,-138],[1742,745,171,139,-71,-138],[0,893,172,139,-68,-138],[176,893,171,140,-66,-139],[351,893,170,141,-65,-140],[525,893,170,142,-65,-141],[699,893,170,141,-67,-140],[873,893,170,140,-71,-139],[1047,893,169,140,-74,-139],[1220,893,168,140,-78,-139],[1392,893,168,140,-82,-139],[1564,893,167,141,-85,-140],[1735,893,165,141,-86,-140],[0,1039,149,141,-86,-140],[153,1039,149,141,-86,-140]],"tips":[],"scale":0.38,"zoom":1.8306},"m5_9":{"frames":[[0,0,115,145,-59,-144],[119,0,115,145,-59,-144],[238,0,116,147,-60,-146],[358,0,117,148,-61,-147],[479,0,118,149,-62,-148],[601,0,120,151,-64,-150],[725,0,121,152,-65,-151],[850,0,122,153,-66,-152],[976,0,122,154,-66,-153],[1102,0,122,153,-66,-152],[1228,0,121,152,-65,-151],[1353,0,120,151,-64,-150],[1477,0,118,149,-62,-148],[1599,0,117,148,-61,-147],[1720,0,116,147,-60,-146],[1840,0,115,145,-59,-144],[0,158,151,144,-95,-143],[155,158,156,140,-97,-139],[315,158,158,139,-97,-138],[477,158,158,140,-95,-139],[639,158,156,144,-92,-143],[799,158,151,148,-88,-147],[954,158,157,147,-87,-148],[1115,158,159,143,-90,-146],[1278,158,160,143,-95,-143],[1442,158,154,139,-99,-139],[1600,158,152,138,-102,-138],[1756,158,150,139,-101,-139],[0,310,147,143,-98,-143],[151,310,143,146,-94,-146],[298,310,142,148,-92,-148],[444,310,144,147,-92,-147],[592,310,115,145,-59,-144],[711,310,113,145,-60,-144],[828,310,111,143,-62,-142],[943,310,114,142,-65,-141],[1061,310,115,141,-66,-140],[1180,310,122,141,-65,-140],[1306,310,153,139,-62,-138],[1463,310,168,138,-60,-137],[1635,310,168,138,-60,-137],[1807,310,164,138,-60,-137],[0,462,154,140,-60,-139],[158,462,141,142,-60,-141],[303,462,127,144,-59,-143],[434,462,118,145,-59,-144],[556,462,115,145,-59,-144],[675,462,115,145,-59,-144],[794,462,115,145,-59,-144],[913,462,132,141,-83,-140],[1049,462,120,144,-71,-143],[1173,462,115,145,-59,-144],[1292,462,115,145,-59,-144],[1411,462,115,145,-59,-144],[1530,462,115,145,-59,-144],[1649,462,129,142,-80,-141],[1782,462,132,141,-83,-140],[1918,462,128,137,-79,-136],[0,611,147,129,-75,-126],[151,611,165,117,-73,-116],[320,611,165,112,-71,-111],[489,611,166,106,-72,-105],[659,611,166,105,-72,-104],[829,611,166,105,-72,-104],[999,611,115,145,-59,-144],[1118,611,115,144,-59,-143],[1237,611,122,137,-60,-136],[1363,611,123,131,-62,-130],[1490,611,115,134,-64,-133],[1609,611,115,139,-66,-138],[1728,611,116,143,-67,-142],[1848,611,117,144,-68,-143],[0,760,116,146,-67,-145],[120,760,120,148,-65,-147],[244,760,125,149,-63,-148],[373,760,125,149,-62,-148],[502,760,123,144,-57,-143],[629,760,128,137,-50,-136],[761,760,131,132,-47,-131],[896,760,130,132,-47,-131],[1030,760,129,133,-47,-132],[1163,760,128,135,-49,-134],[1295,760,126,137,-51,-136],[1425,760,124,139,-53,-138],[1553,760,121,141,-55,-140],[1678,760,117,143,-56,-142],[1799,760,117,144,-58,-143],[1920,760,116,145,-59,-144],[0,913,115,145,-59,-144],[119,913,115,145,-59,-144]],"tips":[],"scale":0.38,"zoom":1.7248},"m5_10":{"frames":[[0,0,105,153,-52,-152],[109,0,105,153,-52,-152],[218,0,104,153,-52,-152],[326,0,105,153,-53,-152],[435,0,104,154,-52,-153],[543,0,104,155,-52,-154],[651,0,103,155,-52,-154],[758,0,105,155,-53,-154],[867,0,105,155,-53,-154],[976,0,105,155,-53,-154],[1085,0,103,155,-52,-154],[1192,0,104,155,-52,-154],[1300,0,104,154,-52,-153],[1408,0,105,153,-53,-152],[1517,0,104,153,-52,-152],[1625,0,105,153,-52,-152],[1734,0,131,145,-55,-144],[1869,0,128,142,-53,-141],[0,159,124,141,-53,-140],[128,159,118,143,-53,-142],[250,159,119,145,-53,-144],[373,159,123,148,-54,-147],[500,159,127,142,-60,-148],[631,159,122,142,-60,-147],[757,159,111,145,-55,-144],[872,159,104,143,-53,-142],[980,159,105,142,-53,-141],[1089,159,106,143,-53,-142],[1199,159,112,145,-53,-144],[1315,159,120,148,-54,-147],[1439,159,131,141,-60,-147],[1574,159,135,141,-60,-146],[1713,159,105,153,-52,-152],[1822,159,102,152,-55,-151],[0,316,123,151,-76,-150],[127,316,128,152,-71,-151],[259,316,154,153,-52,-152],[417,316,156,152,-46,-151],[577,316,136,153,-46,-152],[717,316,109,152,-52,-151],[830,316,136,149,-60,-148],[970,316,145,148,-62,-147],[1119,316,138,149,-60,-148],[1261,316,114,151,-56,-150],[1379,316,102,152,-52,-151],[1485,316,104,153,-52,-152],[1593,316,105,153,-52,-152],[1702,316,105,153,-52,-152],[1811,316,105,153,-52,-152],[0,473,127,153,-80,-152],[131,473,121,152,-74,-151],[256,473,104,153,-56,-152],[364,473,105,153,-53,-152],[473,473,105,153,-52,-152],[582,473,105,153,-52,-152],[691,473,127,153,-80,-152],[822,473,105,150,-56,-149],[931,473,116,133,-59,-132],[1051,473,123,122,-62,-121],[1178,473,123,121,-62,-120],[1305,473,123,117,-62,-116],[1432,473,123,117,-62,-116],[1559,473,123,117,-62,-116],[1686,473,123,117,-62,-116],[1813,473,105,153,-52,-152],[1922,473,105,152,-52,-151],[0,630,105,149,-52,-148],[109,630,107,146,-52,-145],[220,630,110,144,-53,-143],[334,630,115,146,-53,-145],[453,630,120,149,-54,-148],[577,630,129,153,-59,-152],[710,630,141,156,-66,-155],[855,630,146,157,-69,-156],[1005,630,146,157,-69,-156],[1155,630,143,154,-62,-153],[1302,630,141,143,-52,-142],[1447,630,145,130,-49,-129],[1596,630,149,121,-48,-120],[1749,630,149,121,-48,-120],[0,791,149,123,-48,-122],[153,791,149,124,-48,-123],[306,791,149,124,-48,-123],[459,791,144,127,-48,-126],[607,791,138,133,-49,-132],[749,791,132,139,-50,-138],[885,791,121,145,-51,-144],[1010,791,114,149,-52,-148],[1128,791,108,152,-52,-151],[1240,791,105,153,-52,-152]],"tips":[],"scale":0.38,"zoom":1.6499},"m5_11":{"frames":[[0,0,114,146,-55,-145],[118,0,115,147,-55,-146],[237,0,116,148,-56,-147],[357,0,116,149,-56,-148],[477,0,118,151,-57,-150],[599,0,119,153,-58,-152],[722,0,120,154,-59,-153],[846,0,120,155,-59,-154],[970,0,120,155,-59,-154],[1094,0,120,154,-59,-153],[1218,0,119,153,-58,-152],[1341,0,118,151,-57,-150],[1463,0,118,150,-57,-149],[1585,0,116,148,-56,-147],[1705,0,115,147,-55,-146],[1824,0,115,146,-55,-145],[0,159,109,143,-47,-143],[113,159,102,139,-51,-139],[219,159,106,138,-54,-138],[329,159,109,140,-54,-140],[442,159,110,144,-54,-144],[556,159,117,147,-53,-147],[677,159,121,145,-52,-149],[802,159,117,144,-50,-147],[923,159,109,143,-47,-143],[1036,159,109,140,-47,-140],[1149,159,115,138,-48,-138],[1268,159,119,140,-48,-139],[1391,159,119,142,-47,-142],[1514,159,116,146,-46,-146],[1634,159,115,144,-46,-147],[1753,159,116,143,-49,-146],[1873,159,114,146,-55,-145],[0,310,115,145,-57,-144],[119,310,121,143,-62,-142],[244,310,122,140,-68,-139],[370,310,117,154,-72,-153],[491,310,117,161,-71,-160],[612,310,114,148,-66,-147],[730,310,132,144,-48,-143],[866,310,170,142,-40,-141],[1040,310,177,141,-40,-140],[1221,310,169,141,-40,-140],[1394,310,160,142,-40,-141],[1558,310,140,144,-47,-143],[1702,310,119,146,-53,-145],[1825,310,114,146,-55,-145],[0,475,114,146,-55,-145],[118,475,114,146,-55,-145],[236,475,116,131,-74,-130],[356,475,118,137,-68,-136],[478,475,116,145,-57,-144],[598,475,114,146,-55,-145],[716,475,114,146,-55,-145],[834,475,114,146,-55,-145],[952,475,116,131,-74,-130],[1072,475,119,136,-69,-136],[1195,475,115,138,-58,-138],[1314,475,114,131,-59,-131],[1432,475,113,127,-56,-127],[1549,475,118,128,-56,-128],[1671,475,122,126,-56,-126],[1797,475,123,125,-56,-125],[0,625,123,125,-56,-125],[127,625,114,146,-55,-145],[245,625,115,146,-56,-145],[364,625,115,145,-58,-144],[483,625,119,142,-61,-142],[606,625,124,140,-65,-140],[734,625,123,138,-68,-138],[861,625,116,145,-71,-145],[981,625,117,153,-73,-153],[1102,625,116,156,-72,-156],[1222,625,114,149,-69,-149],[1340,625,110,143,-65,-143],[1454,625,114,139,-56,-139],[1572,625,151,138,-57,-138],[1727,625,178,138,-57,-137],[0,785,190,137,-57,-136],[194,785,191,136,-57,-135],[389,785,180,136,-57,-135],[573,785,179,136,-57,-135],[756,785,174,137,-57,-136],[934,785,161,138,-55,-138],[1099,785,141,140,-52,-140],[1244,785,125,142,-53,-142],[1373,785,116,144,-55,-144],[1493,785,114,145,-55,-145],[1611,785,114,146,-55,-145],[1729,785,114,146,-55,-145]],"tips":[],"scale":0.38,"zoom":1.7002}};
const studioCache=Object.create(null);
function studioLoad(id){
 const low=LOWRES||window.GFX?.low,key=low?'lo':'hi',alt=low?'hi':'lo';
 const entry=studioCache[id]||(studioCache[id]={});
 function request(k){
  if(!entry[k]){
   const o=entry[k]={low:k==='lo'};
   bmpLoad(o,'body','img/hero/v523_'+id.slice(3)+(o.low?'_low':'')+'.webp');
  }
  return entry[k];
 }
 const o=request(key);
 if(o.bodybad)return request(alt);
 if(!o.bodyok&&entry[alt]?.bodyok)return entry[alt];
 if(o.bodyok&&entry[alt]?.bodyok){
  bmpFree(entry[alt]);delete entry[alt];
 }
 return o;
}
function studioBlit(X,id,i,z){
 const o=studioLoad(id);
 if(!o.bodyok)return false;
 const [x,y,w,h,l,b]=studioFrames[id].frames[i];
 if(o.low)X.drawImage(o.body,x>>1,y>>1,(w+1)>>1,(h+1)>>1,l*z,b*z,w*z,h*z);
 else X.drawImage(o.body,x,y,w,h,l*z,b*z,w*z,h*z);
 return true;
}
function studioIndex(ps,t,k){
 const q=Math.max(0,Math.min(1,k||0)),loop=v=>Math.floor((v-Math.floor(v))*16);
 switch(ps){
 case 'walk':case 'run':return 16+loop(t);
 case 'atk':return 32+Math.round(q*15);
 case 'hurt':return 48+Math.round(q*5);
 case 'ko':return 54+Math.round(q*9);
 case 'skill':return 64+Math.round(q*25);
 default:return loop(t/1.6);
 }
}
function studioMenu(X,id,ps,t,k,x,y,hgt,face){
 X.save();X.translate(x,y);X.scale(face<0?-1:1,1);
 const ok=studioBlit(X,id,studioIndex(ps,t,k),hgt/studioFrames[id].frames[0][3]);
 X.restore();return ok;
}
function studioCast(u,dur,target,delay){
 if(B.sim||!u.h||!studioFrames[u.h.id])return;
 const i=+u.h.id.slice(3),ms=alive(B.mons);
 if(!target)target=i===7?alive(B.heroes).find(h=>h!==u)||u:
   i===10?ms.slice().sort((a,b)=>dist(a,u)-dist(b,u))[0]:ms[0];
 u.studioCast={i,target,start:B.t,impact:delay??(dur*.6+(i===0?.52:0)),tail:i===8?.55:i===1?.4:.37};
}
function studioPhase(u){
 const c=u.studioCast;
 if(!c||u.dead||!B)return null;
 const dt=B.t-c.start;
 if(dt<0||dt>=c.impact+c.tail)return null;
 return dt<c.impact?.56*dt/c.impact:.56+.44*(dt-c.impact)/c.tail;
}
function studioAnchor(u,p){
 const c=u.studioCast,m=c?.target;
 if(p!==null&&c.i===8&&m&&p>.235&&p<.84){
  const dir=m.x>=u.x?1:-1;
  return [Math.max(14*S,Math.min(W-14*S,m.x+dir*65*S)),fy(m.d),-dir];
 }
 return [u.sx,u.sy,u.face||1];
}
function studioHero(X,u,t,id,alpha){
 const p=studioPhase(u),[x,y,dir]=studioAnchor(u,p);
 let i;
 if(u.dead)i=studioIndex('ko',0,(u.deadT||0)/.72);
 else if(p!==null){
  i=studioIndex('skill',0,p);
  if(u.studioCast.i===8){
   const s=(a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
   alpha*=1-s(.14,.211)+s(.26,.34)-s(.749,.82)+s(.866,.948);
  }
 }else if(u.hurt>.35||u.stun>0)i=studioIndex('hurt',0,u.stun>0?.25:(1-u.hurt)/.65);
 else if(u.st==='atk')i=studioIndex('atk',0,apT(u.ap));
 else if(u.st==='walk'||u.st==='run'||u.st==='dash')i=studioIndex('run',u.wph/TAU);
 else i=studioIndex('idle',t+(u.k||0)*.59);
 X.save();X.translate(x-u.sx,y-u.sy);X.scale(dir,1);X.globalAlpha=alpha*GA;
 const ok=studioBlit(X,id,i,SPK*studioFrames[id].zoom);
 X.restore();return ok;
}
function studioSolar(g,t,X,Y,tip){
 const s=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
 const [x,y]=tip,q=s(.42,.56),burst=s(.53,.58)-s(.63,.98);
 g.globalCompositeOperation='lighter';
 function glow(x,y,r,a){
  const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,'#fff5b4');d.addColorStop(.33,'#ff8b12');d.addColorStop(1,'#ff230000');
  g.fillStyle=d;g.globalAlpha=a;g.fillRect(x-r,y-r,2*r,2*r);
 }
 glow(x,y,54,s(.04,.31)-s(.45,.6));
 if(t>.42&&t<.64){
  g.lineCap='round';
  for(let j=0;j<3;j++){
   g.lineWidth=[22,9,3][j];g.strokeStyle=['#a52c08','#ff7713','#fff4ba'][j];g.globalAlpha=1-s(.56,.64);
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,8,x+(X-x)*q,Y*q-6);g.stroke();
  }
 }
 if(burst>0){
  glow(X,Y-55,165,burst*.85);
  for(let j=0;j<13;j++){
   const a=j*2.4,b=X+Math.sin(a)*67,h=burst*(108+91*Math.cos(a)+38*Math.sin(t*56+a));
   if(h<=0)continue;
   const d=g.createLinearGradient(b,Y,b,Y-h);d.addColorStop(0,'#ffed86');d.addColorStop(.5,'#ff620d');d.addColorStop(1,'#dc170012');
   g.globalAlpha=burst;g.fillStyle=d;g.beginPath();g.moveTo(b-19,Y);g.quadraticCurveTo(b+13,Y-h*.6,b+26*Math.sin(a+t*19),Y-h);g.lineTo(b+16,Y);g.fill();
  }
 }
}
function studioEffects(g,u){
 const p=studioPhase(u);
 if(p===null)return;
 const {i,target:m}=u.studioCast;
 if(!m||!u.sc||i===8&&(p<=.235||p>=.84))return;
 const [x,y,dir]=studioAnchor(u,p),meta=studioFrames[u.h.id];
 const z=SPK*meta.zoom*meta.scale*u.sc/.55;
 const X=(m.x-x)*dir/z,Y=(fy(m.d)-y)/z,tip=meta.tips[Math.round(p*25)];
 g.save();
 try{
  g.translate(x,y);g.scale(z*dir,z);
  if(i===2)studioSolar(g,p,X,Y,tip);
  else if(i<5)studioPower(g,i,p,0,0,X,Y);
  else if(i<8)studioTech(g,i,p,0,0,X,Y,tip);
  else studioStrike(g,i,p,0,0,X,Y);
 }finally{g.restore();}
}

const studioPower=(()=>{
// Hero and target coordinates are screen-space feet at the demo scale.
return function power(g,i,t,x,y,X,Y){
  const {PI,cos,sin,max,min,sqrt}=Math,T=2*PI
  const clamp=u=>min(1,max(0,u)),s=(a,b)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const pulse=(a,b,c,d)=>s(a,b)-s(c,d),hit=t-.56
  const [ink,hot]=({0:['#ff8918','#ffdf62'],1:['#ff344d','#ffa447'],3:['#ff9326','#ffdb78'],4:['#488aff','#65edff']})[i]
  const white='#fffbee'
  g.save();g.lineJoin='round';g.lineCap='round'
  function glow(a,b,r,k,col=ink){
    if(k<=0||r<=0)return
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k
    const l=g.createRadialGradient(a,b,0,a,b,r)
    l.addColorStop(0,white);l.addColorStop(.18,col+'ce');l.addColorStop(1,col+'00')
    g.fillStyle=l;g.fillRect(a-r,b-r,2*r,2*r);g.restore()
  }
  function streak(a,b,c,d,w,k,col=ink){
    if(k<=0||w<=0)return
    g.save();g.translate(a,b);g.rotate(Math.atan2(d-b,c-a))
    let l=Math.hypot(c-a,d-b)
    const grad=g.createLinearGradient(0,0,l,0);grad.addColorStop(0,col+'00');grad.addColorStop(.65,col);grad.addColorStop(1,white)
    for(const f of [2.4,1,.28]){
      g.globalAlpha=k*(f>1?.21:1);g.fillStyle=f<1?white:grad
      g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,-w*f);g.lineTo(l,0);g.lineTo(l*.86,w*f);g.fill()
    }g.restore()
  }
  function stroke(col,w,k){g.globalAlpha=k;g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  function spark(a,b,k,r){
    glow(a,b,r*1.6,.85*k,hot)
    for(let j=0;j<4;j++)streak(a+r*cos(j*PI/2),b+r*sin(j*PI/2),a,b,r*.085,k,hot)
  }
  function ring(a,b,r,k,ratio){
    g.save();g.beginPath();g.ellipse(a,b,r,r*ratio,0,0,T);stroke(ink,9,k*.26);stroke(hot,2,k);g.restore()
  }
  if(i===0){
    // Wrench jewel winds up and casts a spinning, ten-tooth solar gear.
    let u=s(.29,.44),p=clamp((t-.433)/.127),k=pulse(.398,.46,.59,.725)
    spark(x-36+86*u,y-218-40*u,pulse(.285,.42,.446,.535),25)
    let a=x+50+(X-x-50)*p,b=y-258+(Y-y+163)*p-47*sin(p*PI)
    let r=17+44*p+31*s(.56,.73)
    if(k>0){
      glow(a,b,r*1.8,.46*k)
      g.save();g.translate(a,b);g.rotate(10*t)
      g.beginPath()
      for(let j=0;j<10;j++)for(let [f,h] of [[0,.81],[.22,.81],[.29,1],[.71,1],[.78,.81]]){
        let angle=(j+f)*T/10;g.lineTo(r*h*cos(angle),r*h*sin(angle))
      }
      g.closePath();g.moveTo(.61*r,0);g.arc(0,0,.61*r,0,T,true)
      g.fillStyle=ink;g.globalAlpha=.54*k;g.fill('evenodd');stroke(ink,9,.35*k);stroke(hot,3,k);stroke(white,1,k)
      g.restore()
    }
    if(hit>0)ring(X,Y-6,104*sqrt(clamp(hit/.21)),1-s(.56,.77),.16)
  }
  if(i===1){
    const p=s(.27,.44),a=x-54+68*p,b=y-118-13*p,k=pulse(.18,.42,.54,.64)
    glow(a,b,36,k*.62)
    for(let j=-1;j<=1;j++)streak(a-(105+65*k-36*Math.abs(j))*k,b+j*23-12,a-3,b+j*8, j?3:7,k,j?ink:hot)
    let f=s(.43,.56),v=pulse(.435,.525,.56,.63)
    let m=x+48+(X-38-x-48)*f,n=y-57-51*f
    streak(m-117,n+20,m,n,9,v);glow(m,n,35,.58*v)
    if(hit>=0){
      let z=clamp(hit/.145)
      for(let j=-2;j<=2;j++){
        let angle=.6*j-.21,d=35+93*sqrt(z)
        streak(X-30+z*d*cos(angle),Y-105+z*d*sin(angle),X-30+d*cos(angle),Y-105+d*sin(angle),4,1-z,j%2?hot:ink)
      }
      ring(X-29+z*28,Y-105,72*sqrt(z),1-z,.99)
    }
  }
  if(i===3){
    // Shield lamps follow the lift and compression. A honeycomb field seals on plant.
    const lift=s(.21,.435),drop=s(.44,.56)
    let b=y-81-53*lift+75*drop,a=x+62+14*lift
    for(let j of [-23,23])glow(a+j,b,28,pulse(.14,.41,.56,.68)*.83)
    let k=pulse(.34,.55,.63,.83)
    if(k>0){
      g.save();g.translate(x+114,y-102);g.transform(.51,-.08,.04,1,0,0)
      for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++){
        let cy=60*l+30*Math.abs(j)
        if(cy>80)continue
        let cx=j*52
        g.beginPath()
        for(let h=0;h<6;h++)g.lineTo(cx+33*cos(h*T/6),cy+33*sin(h*T/6))
        g.closePath();g.fillStyle=ink;g.globalAlpha=k*.11;g.fill();stroke(hot,2.1,k*.83)
      }
      g.restore()
    }
    let p=s(.49,.56),v=pulse(.49,.54,.56,.69),m=a+(X-a)*p
    streak(a,y-6,m,Y-10,6,v,hot);glow(m,Y-11,49,v*.78)
    if(hit>=0){
      let z=clamp(hit/.22)
      ring(X,Y-7,118*sqrt(z),1-z,.15)
      for(let j=-2;j<=2;j++)streak(X+26*j,Y-9,X+37*j,Y-12-(108-29*Math.abs(j))*sqrt(z),4,1-z,hot)
    }
  }
  if(i===4){
    spark(x+96,y-195,pulse(.21,.394,.43,.514),23)
    let p=clamp((t-.42)/.14),k=pulse(.42,.456,.56,.615)
    const arc=u=>[x+96+(X-x-96)*u,y-195+(Y-y+99)*u-128*sin(PI*u)]
    for(let j=0;j<16;j++){
      let u=max(0,p-j*.022)
      if(u>0){g.save();g.beginPath();g.moveTo(...arc(max(0,u-.024)));g.lineTo(...arc(u));stroke(ink,9,k*.37*(1-j/16));stroke(hot,3,k*(1-j/16));g.restore()}
    }
    spark(...arc(p),k,20)
    for(let j of [-1,1]){
      let h=.59+j*.013,z=clamp((t-h+.105)/.105),a=X+38*j+104*(1-z),b=Y-80-244*(1-z),v=pulse(h-.105,h-.065,h,h+.085)
      streak(a+34,b-80,a,b,4,v,hot);spark(a,b,v,15)
    }
  }
  spark(X-(i===1?32:0),Y-(i===3?28:99),pulse(.542,.563,.573,.66),i===3?39:45)
  g.restore()
}

})();

const studioTech=(()=>{
// Skill space in 800 x 500. Match local pivots from 5/full, 6/rig and 7/rig.
const {sin,cos,PI,max,min}=Math,T=2*PI
const clip=a=>min(1,max(0,a))
return (g,i,t,x,y,X,Y,tip)=>{
 const step=(a,b)=>{let r=clip((t-a)/(b-a));return r*r*(3-2*r)}
 const pulse=(a,b,c,d)=>step(a,b)-step(c,d)
 g.save();g.lineCap='round';g.lineJoin='round'
 function ink(col,w,a){g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=clip(a);g.stroke()}
 function line(u,v,U,V){g.beginPath();g.moveTo(u,v);g.lineTo(U,V)}
 function glow(u,v,r,col,a){
  if(a<=0)return
  let d=g.createRadialGradient(u,v,0,u,v,r)
  d.addColorStop(0,col);d.addColorStop(1,col+'00')
  g.globalAlpha=clip(a);g.fillStyle=d;g.fillRect(u-r,v-r,2*r,2*r)
 }
 function ribbon(path,head,tail,w,col,a){
  if(head<=tail||a<=0)return
  g.beginPath()
  for(let n=0;n<=40;n++){
   let f=n/40,p=path(tail+(head-tail)*f)
   g.lineTo(p[0],p[1]-w*sin(f*PI)**.7)
  }
  for(let n=40;n>=0;n--){
   let f=n/40,p=path(tail+(head-tail)*f)
   g.lineTo(p[0],p[1]+w*sin(f*PI)**.7)
  }
  g.closePath();g.fillStyle=col;g.globalAlpha=clip(a);g.fill()
 }
 const q=step(.56,.8),flash=pulse(.552,.568,.58,.69)
 if(i===5){
  const [m,n]=[tip[0]+195,tip[1]+438],a=m+x-195,b=n+y-438,v=Y-105
  g.globalCompositeOperation='lighter'
  const lock=pulse(.2,.44,.55,.65),r=72-41*step(.23,.545)+50*q
  for(let j=0;j<4;j++){
   let d=j*PI/2+.24*(1-step(.22,.54))
   g.beginPath();g.arc(X,v,r,d-.44,d+.44);ink('#31dfff',2,.82*lock)
   line(X+r*cos(d),v+r*sin(d),X+(r+9)*cos(d),v+(r+9)*sin(d));ink('#bcffff',1.8,lock)
  }
  let beam=pulse(.531,.559,.592,.687),end=step(.531,.56)
  if(beam>0){
   line(a,b,a+(X-a)*end,b+(v-b)*end)
   for(let [w,col,k] of [[34,'#187afe',.24],[13,'#00cbff',.8],[5,'#e5ffff',1]])ink(col,w*beam,k*beam)
  }
  glow(X,v,80,'#40dfff',flash)
  for(let j=0;j<6;j++){
   let d=T*j/6-.25,r=12+84*q
   line(X+r*cos(d),v+r*sin(d),X+(r+24)*cos(d),v+(r+24)*sin(d));ink('#97ffff',2.2,pulse(.56,.59,.61,.77))
  }
 }else if(i===6){
  const h=pulse(0,.38,.4,.58),k=pulse(.38,.56,.67,1),b=-.205*h+.25*k,a=-.032+.33*h+1.3*k
  let u=x+.2673*(47*k+37*cos(b)+130*sin(b)+100+45*h+76*k+.93*(-11*cos(a)+271*sin(a)))
  let v=y+.2673*(-338-14*h+31*k+37*sin(b)-130*cos(b)+29-147*h-96*k+.93*(-11*sin(a)-271*cos(a)))
  const colors=['#48e2ff','#ff48b7','#ffc04b']
  for(let j=0;j<3;j++){
   let off=j-1,head=clip((t-.404-j*.01)/.146),tail=step(.49+j*.011,.665+j*.011)
   let path=f=>[u+(X-u)*f,v+(Y-96-v)*f-(56+off*22)*sin(PI*f)+off*10*f]
   ribbon(path,head,tail,j===1?10:6,colors[j],.93)
   ribbon(path,head,tail,1.35,'#fff7dd',.72)
   let spin=f=>[X+sin(f*5.7+off*.18)*(65+28*f),Y-18-175*f+cos(f*5.7)*16+off*10]
   ribbon(spin,step(.525,.688),step(.64,.83),7,colors[j],.85)
  }
  glow(X,Y-96,82,'#ff66b7',flash*.73)
  for(let j=0;j<11;j++){
   let d=2.4*j,r=(61+j*5)*step(.545,.76)
   g.globalAlpha=pulse(.552,.59,.656,.81);g.fillStyle=colors[j%3]
   g.beginPath();g.ellipse(X+r*cos(d),Y-107+.8*r*sin(d)+18*q,3+j%3,6+j%4,d-PI/2,0,T);g.fill()
  }
 }else if(i===7){
  const h=pulse(.22,.48,.68,.94),k=pulse(.03,.24,.25,.435),l=pulse(.55,.593,.6,.77)
  const b=.13*k-.14*h,a=.31+.18*k-.99*h+.11*l
  const u=x+.33*(-12*cos(b)+(166+9*h)*sin(b)+69+48*h+246*cos(a)+29*sin(a))
  const v=y+.33*(-249+34*k-41*h-12*sin(b)-(166+9*h)*cos(b)+12-21*h+15*l+246*sin(a)-29*cos(a))
  g.globalCompositeOperation='lighter'
  const path=f=>[u+(X-u)*f,v+(Y-98-v)*f-100*sin(PI*f)]
  let head=clip((t-.386)/.174),tail=step(.434,.612),p=path(head)
  ribbon(path,head,tail,8,'#26ffb0',.46);ribbon(path,head,tail,2,'#d7ffec',.95)
  glow(...p,31,'#6affc8',pulse(.38,.41,.56,.613))
  for(let [cx,cy,scale] of [[X,Y,1],[x,y,.78]]){
   const f=pulse(.56,.648,.784,.97)*scale
   let r=75+18*step(.56,.69)
   g.beginPath();g.ellipse(cx,cy-5,r,r*.18,0,0,T);ink('#50ffb0',3,.74*f)
   for(let side of [-1,1]){
    let z=cx+side*r
    g.beginPath();g.moveTo(cx+side*54,cy-5);g.quadraticCurveTo(z+side*10,cy-64,z,cy-154);g.lineTo(cx+side*49,cy-180)
    ink('#20ffb2',9,.18*f);ink('#93ffcd',2.3,.88*f)
    const U=cx+side*65,V=cy-35-106*step(.55,.95)+(side===1?18:0)
    glow(U,V,28,'#20ffac',f*.55)
    line(U-7,V,U+7,V);ink('#88ffd8',5,f);line(U,V-7,U,V+7);ink('#88ffd8',5,f)
   }
   glow(cx,cy-47,99,'#35ffad',f*.35)
  }
 }
 g.restore()
}

})();

const studioStrike=(()=>{
// Skill phase is continuous. All trajectories and flicker are deterministic.
return (g,i,t,x,y,X,Y,tip)=>{
 const {sin,cos,PI}=Math, clamp=a=>Math.min(1,Math.max(0,a))
 const s=(a,b)=>{let v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
 const pulse=(a,b,c,d)=>s(a,b)-s(c,d)
 const col=['#ff2259','#ffb438','#209aff','#ff4321'][i-8]
 const hot=['#ffc6d3','#fff4ba','#b9ffff','#ffe18e'][i-8]
 const glow=(a,b,r,k,color=col,ratio=1)=>{
  if(k<=0)return
  g.save();g.translate(a,b);g.scale(1,ratio);g.globalAlpha=k
  let l=g.createRadialGradient(0,0,0,0,0,r)
  l.addColorStop(0,color);l.addColorStop(1,color+'00')
  g.fillStyle=l;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 function paint(k,w){
  if(k<=0)return
  for(let [m,c,f] of [[3,col,.16],[1,col,.9],[.36,hot,1]]){
   g.globalAlpha=f*k;g.lineWidth=w*m;g.strokeStyle=c;g.stroke()
  }
 }
 // Tapered, travelling highlight along a quadratic trajectory.
 function silk(a,b,c,d,e,f,head,tail,w,k){
  if(head<=tail||k<=0)return
  const p=u=>[(1-u)**2*a+2*u*(1-u)*c+u*u*e,(1-u)**2*b+2*u*(1-u)*d+u*u*f]
  let ang=Math.atan2(f-b,e-a)
  for(const [m,color,alpha] of [[2.3,col,.21],[1,col,1],[.34,hot,1]]){
   g.beginPath()
   for(let j=0;j<=48;j++){
    const v=j/48,u=tail+(head-tail)*(1-Math.abs(2*v-1)),[px,py]=p(u),r=m*w*sin(2*PI*v)
    g.lineTo(px-r*sin(ang),py+r*cos(ang))
   }
   g.closePath();g.globalAlpha=k*alpha;g.fillStyle=color;g.fill()
  }
 }
 g.save();g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round'
 const hit=pulse(.538,.564,.57,.662),B=Y-89
 if(i===8){
  // A low exhaust wake trails the dash. The second cut crosses the first.
  let wake=pulse(.29,.456,.534,.67)
  g.globalCompositeOperation='source-over'
  for(let j=0;j<7;j++)glow(x-37-j*21,y-67-18*sin(12*t+j*.67),46+j*3,wake*.42,'#280f2b',.72)
  g.globalCompositeOperation='lighter'
  for(let j=0;j<3;j++)silk(x-183,y-44-j*21,x-62,y-108+j*19,x+24,y-82+j*18,1,0,1.9,wake*.67)
  for(let n of [-1,1]){
   let z=n*.027
   silk(x+107,B-73*n,X+5,B-24*n,X+94,B+91*n,s(.465+z,.588+z),s(.58+z,.75+z),6,pulse(.464+z,.51+z,.602+z,.75+z))
  }
  glow(X,B,76,hit*.78)
 }else if(i===9){
  // Compression at the shield, then a flattened pressure front.
  let k=pulse(.23,.44,.49,.59),u=s(.444,.58),r=s(.538,.805)
  glow(x+84,y-64,63,.56*k)
  glow(x+98,y-5,83,k,col,.19)
  glow(x+100+u*(X-x-90),Y-9,90,pulse(.435,.49,.561,.635),hot,.18)
  for(let j=0;j<2;j++){
   let R=12+133*r*(1-j*.28)
   g.beginPath();g.ellipse(X,Y-7,R,R*.185,0,0,PI*2)
   paint(pulse(.528,.562,.581,.79)*(.91-j*.33),4-1.6*j)
  }
  for(let n of [-1,1])silk(X,Y-4,X+n*72,Y-15-137*r,X+n*125,Y-21-66*r,s(.535,.663),s(.577,.746),4,hit*.95+.24*pulse(.58,.65,.66,.733))
  glow(X,Y-26,118,hit*.84,col,.71)
 }else if(i===10){
  // Electric path advances from the gauntlet and forks up around the target.
  let v=s(.461,.562),k=pulse(.45,.503,.564,.64)
  glow(x+60,y-38,64,k*.6)
  function arc(a,b,c,d,n,phase,power,w){
   g.beginPath();g.moveTo(a,b)
   for(let j=1;j<=n;j++){
    let u=j/n,z=sin(PI*u)*sin(j*3.91+phase+t*78)*.098
    g.lineTo(a+(c-a)*u+(b-d)*z,b+(d-b)*u+(c-a)*z)
   }
   paint(power,w)
  }
  arc(x+97,y-29-60*(1-v),x+97+(X-x-97)*v,Y-19,13,0,k,3.8)
  for(let n of [-1,1]){
   let j=pulse(.534,.561,.604,.705)*(.81+.18*cos(t*145+n))
   arc(X,Y-16,X+n*78,B+15,7,n,j,3)
   arc(X+n*78,B+15,X+n*13,B-85,8,n+9,j,2.4)
  }
  glow(X,B,119,hit*.58)
 }else if(i===11){
  let h=s(.423,.625),tail=s(.54,.779)
  // One molten crescent and its thin red edge.
  for(let j=0;j<2;j++)silk(x+75,y-82+j*9,X-26,B+90-j*9,X+130,B-96-j*7,h,tail,8-j*6,pulse(.423,.516,.617,.77)*(1-.29*j))
  glow(X,B+9,93,hit*.83)
  for(let j=0;j<6;j++){
   let u=s(.552+j*.004,.774+j*.009)
   glow(X+12+u*(51+j*12),B+15-u*(44+j*16)+36*u*u,6-j*.45,pulse(.545,.592,.633,.797),hot)
  }
 }
 g.restore()
}

})();
function a60(id){if(studioFrames[id])return null;const m=A60[id];let lo=false;try{lo=LOWRES;}catch(e){}if(!m||lo)return null;let o=A60I[id];if(!o){const s=HD?1:A60S,sf=s===1?'':'s',mm=a60Sc(m,s);mm.f=a60Sc(m.f,s);o=A60I[id]={m:mm,hd:s===1};
  if(m.S){o.si={};
  for(const st of o.states||A60ST)bmpLoad(o.si,st,'img/hero/a60'+sf+'_'+id+'_'+st+'.webp');}else bmpLoad(o,'im','img/hero/a60'+sf+'_'+id+'.webp');bmpLoad(o,'fi','img/hero/a60f'+sf+'_'+id+'.webp');if(BEAM60[id])beam60Img(id);}
  if(o.si){if(!o.imok&&(o.states||A60ST).every(st=>o.si[st+'ok']))o.imok=1;}return o.imok?o:null;}
function a60Body(X,o,id,i,k){const M=A60[id];if(!o.si){a60Blit(X,o.im,o.m,i,k);return;}
  let st='idle',j=i;if(i>=M.sk.s){st='sk';j=i-M.sk.s;}else if(i>=M.atk.s){st='atk';j=i-M.atk.s;}else if(i>=M.run[0]){st='run';j=i-M.run[0];}
  const S=M.S[st],im=o.si[st],w=o.hd?S.w:S.ws,h=o.hd?S.h:S.hs,ux=M.uw/M.cw,uy=M.uh/M.ch;
  X.drawImage(im,(j%S.c)*w,Math.floor(j/S.c)*h,w,h,(-M.ax+S.x*ux)*k,(-M.ay+S.y*uy)*k,S.w*ux*k,S.h*uy*k);}
function wide60(id){const m=WIDE60[id];let lo=false;try{lo=LOWRES;}catch(e){}if(!m||lo)return null;let i=WIDE60I[id];if(!i){i=WIDE60I[id]={};bmpLoad(i,'b','img/fx/wide60_'+id+'.webp');}return i.bok?i.b:null;}
function a60Blit(X,im,M,i,k,part){const sx=(i%M.cols)*M.cw,sy=Math.floor(i/M.cols)*M.ch;if(part){const sh=M.ch*(1-part);X.drawImage(im,sx,sy+M.ch*part,M.cw,sh,-M.ax*k,(-M.ay+M.uh*part)*k,M.uw*k,M.uh*(1-part)*k);return;}X.drawImage(im,sx,sy,M.cw,M.ch,-M.ax*k,-M.ay*k,M.uw*k,M.uh*k);}
function a60Pick(S,q){const p=S.p;let i=0;while(i<p.length-1&&p[i+1]<=q+1e-6)i++;return S.s+i;}
function a60Draw(X,u,t,d,alpha,k){const o=a60(d.id);
  if(!o||u.dead||u.stun>0||u.hurt>.35||u.st==='win'||u.land>0)return false;
  const m=o.m,a=u.act,v=d.v8||{};let L,F=null;
  if(a&&a.k==='dash'&&!a.back&&m.dash){const q=m.dash[0]+(a.t*14)%(m.dash[1]-m.dash[0]);L=[[a60Pick(m.sk,q),1]];F=q;}
  else if(a&&(a.k==='leap'||a.k==='dash'))return false;
  else if(a&&a.k==='cast'){const q=Math.min(m.ck-.001,a.t/a.dur*m.ck);L=[[a60Pick(m.sk,q),1]];F=q;}
  else if(u.post>0&&v.pk)return false;
  else if(u.st==='atk')L=[[a60Pick(m.atk,Math.min(15.99,apT(u.ap)*16)),1]];
  else{const R=u.st==='walk'||u.st==='run'?m.run:m.idle,n=R[1],q=u.st==='walk'||u.st==='run'?((u.wph/TAU*n)%n+n)%n:((t*m.idle[2]+u.k*7)%n+n)%n,c=Math.floor(q),f=q-c;L=[[R[0]+c,1]];if(f>.04&&!LOWRES)L.push([R[0]+(c+1)%n,f]);}
  const fi=F!==null&&o.fiok?o.fi:null;let fc=0,ff=0;if(fi){fc=Math.min(15,Math.floor(F));ff=Math.min(1,F-fc);}
  if(fi){X.globalAlpha=alpha*GA*(1-ff*ff);a60Blit(X,fi,m.f,fc,k);if(fc<15&&ff>0){X.globalAlpha=alpha*GA*Math.min(1,ff*1.6);a60Blit(X,fi,m.f,fc+1,k);}}
  for(const [i,al] of L){X.globalAlpha=alpha*GA*al;a60Body(X,o,d.id,i,k);}
  if(fi){if(m.f.fa){const w=1-ff*ff;X.globalAlpha=alpha*GA*m.f.fa*w;a60Blit(X,fi,m.f,fc,k);X.globalAlpha=alpha*GA*.85*w;a60Blit(X,fi,m.f,fc,k,m.f.fr);}else{X.globalAlpha=alpha*GA*.4*(1-ff*ff);a60Blit(X,fi,m.f,fc,k,m.f.fb);}}
  return true;}
// v16-483 (Marius 6 dec: skill-ul celor de la distanță să se vadă până la monstru): Vega's railgun beam from his muzzle to the target – a strip of his own #VG4 beam (img/fx/beam_m5_5.webp), stretched, on skill frames 11-13 only
const BEAM60={m5_5:{x:170,y:-210.3,th:53}},BEAM60I={};
function beam60Img(id){let im=BEAM60I[id];if(!im){im=BEAM60I[id]=new Image();im.decoding='async';im.src='img/fx/beam_'+id+'.webp';warmIm(im);}return im.complete&&im.naturalWidth?im:null;}
function beam60Draw(f,k){const u=f.u,tg=f.tg,b=BEAM60[f.id],im=beam60Img(f.id);if(tg&&!tg.dead){f.tx=tg.x;f.ty=(fy(tg.d)+headY(tg))/2;} // the target may die on the hit – the beam keeps its last spot
  if(!b||!im||!u||u.dead||f.tx===undefined||!u.sc)return;
  const sc=u.sc*SPK,mx=u.sx+u.face*b.x*sc,my=u.sy+b.y*sc,tx=f.tx,ty=f.ty;if((tx-mx)*u.face<=0)return;
  const L=Math.hypot(tx-mx,ty-my),al=k<.08?k/.08:k<.5?1:1-(k-.5)/.5,th=b.th*sc*(k<.5?1:Math.max(.25,1-(k-.5)/.5));
  g.globalAlpha=al*GA;g.translate(mx,my);g.rotate(Math.atan2(ty-my,tx-mx));g.drawImage(im,0,-th/2,L,th);}
function at16(id){const m=AT16[id];let lo=false;try{lo=LOWRES;}catch(e){}if(!m||lo)return null;let o=AT16I[id];if(!o){const im=new Image();im.decoding='async';im.src='img/hero/at16_'+id+'.webp';warmIm(im,1);o=AT16I[id]={im,v8:m};}return o.im.complete&&o.im.naturalWidth?o:null;}
// v16-348 (Marius): Shade's EXHAUST PHANTOM in 24 frames (tools/fx24_hero.py m5_8), drawn on the target like the old 8-frame fxs
const FX24={"m5_8":{"cw":200,"uw":266.7,"ax":133.3,"n":24,"rows":[[0,246,328.0,309.3]]}},FX24I={};
function fx24Img(id){if(!FX24[id])return null;let i=FX24I[id];if(!i){i=FX24I[id]=new Image();i.decoding='async';i.src='img/hero/fx24_'+id+'.webp';warmIm(i);}return i;}
function sprLoad(d){
 if(studioFrames[d.id]){
  if(d.id==='m5_8')fx24Img(d.id);
  if(d.id==='m5_2'){allyImg(d.id);allyImg(d.id+'r');}
  return studioLoad(d.id).body;
 }
 if(!d.im){if(LEGFX[d.id])atl('lfx_'+d.id);if(MYFX[d.id])MYFX[d.id].forEach(atl);if(FX24[d.id])fx24Img(d.id);if(A60[d.id]&&a60(d.id)!==undefined){}else if(AT16[d.id])at16(d.id);if(WIDE60[d.id])wide60(d.id);if(WIDE8[d.id])wideImg(d.id);if(ALLY8[d.id])allyImg(d.id);if(ALLY8[d.id+'r'])allyImg(d.id+'r');if(DROP8[d.id])dropImg(d.id);if(READY8[d.id])readyImg(d.id);bmpLoad(d,'im','img/hero/sp_'+d.id+'.webp');h60(d.id);if(d.boom){d.bi=new Image();d.bi.src='img/hero/'+d.boom+'.webp';}if(d.fx8)bmpLoad(d,'fi','img/hero/fxs_'+d.id+'.webp');warmIm(d.bi);}return d.im;} // v16-491: sp_/fxs_ also via bmpLoad – test 6 dec: the first drawImage(<img sp_>) froze the fight 0.3–1 s
// v16-94: draws frame (r,c) of a sprite at the feet point (0,0), k = screen units per 256-cell unit. v8 = 8 frames per row, each row its own height
// v16-512 H60: in-between pictures of the non-Mythic heroes (tools/hero60.py). Row r, frame c, fraction f → one of the k-1 pictures
// between c and c+1 (if that step was smooth enough for optical flow, else false = the old frame / crossfade as before). LOWRES = old.
function h60(id){const m=H60[id];let lo=false;try{lo=LOWRES;}catch(e){}if(!m||lo||window.__NOH60)return null;let o=H60I[id];if(!o){o=H60I[id]={m};bmpLoad(o,'im','img/hero/sp60_'+id+'.webp');}return o.imok?o:null;}
function h60Blit(X,d,r,c,f,k){if(!(f>0))return false;const o=h60(d.id);if(!o)return false;const R=o.m.r[r];if(!R)return false;const q=Math.floor(f*R[0]);if(q<1)return false;
  const i=R[1][c*R[0]+q];if(!(i>=0))return false;const m=o.m,v=d.v8,sx=(i%m.c),sy=Math.floor(i/m.c)*m.h;
  if(v){const RR=v.rows[r];X.drawImage(o.im,sx*v.cw,sy,v.cw,RR[1],-v.ax*k,-RR[3]*k,v.uw*k,RR[2]*k);return true;}
  const w=d.w||256,cw=Math.round(w*SPCELL/256);X.drawImage(o.im,sx*cw,sy,cw,SPCELL,-d.a[0]*k,-d.a[1]*k,w*k,256*k);return true;}
function sprBlit(X,d,r,c,k){const v=d.v8;if(v){const R=v.rows[r];X.drawImage(d.im,c*v.cw,R[0],v.cw,R[1],-v.ax*k,-R[3]*k,v.uw*k,R[2]*k);return;}
  const w=d.w||256,cw=w*SPCELL/256;X.drawImage(d.im,c*cw,r*SPCELL,cw,SPCELL,-d.a[0]*k,-d.a[1]*k,w*k,256*k);}
// v16-94: frame of an 8-frame hero (rows idle·run·attack·skill·hit/KO·win)
// Timp pe cadru (test 3 dec 2026, metoda din Eternal Ascent): atacul nu mai trece cadrele în ritm egal –
// pregătirea stă puțin, lovitura trece repede, poza de impact rămâne o clipă, apoi revenirea. Lovitura (doHit la .55) cade tot pe același cadru.
function apT(p){if(window.__NOPFT)return p;return p<.25?p*1.2:p<.4?.3+(p-.25)*.4:p<.55?.36+(p-.4)*(.19/.15):p<.68?.55+(p-.55)*(.05/.13):.6+(p-.68)*(.4/.32);}
function sprFrame8(u,t){const a=u.act;SUBF=0;
  if(u.dead)return[4,Math.min(7,4+Math.floor(u.deadT/.13))];
  const v=u.spr.v8;
  if(a&&a.k==='dash'&&!a.back&&v.dsh)return[3,v.dsh[Math.floor(t*16)%v.dsh.length]]; // v16-95: Lady's dash = her own blurred skill frames
  if(a&&(a.k==='leap'||a.k==='dash'))return[1,Math.floor(t*14)%8];
  if(a&&a.k==='cast'){const n=v.ck||8;return[3,Math.min(n-1,Math.floor(a.t/a.dur*n))];}
  if(u.post>0&&v.pk)return[3,v.pk[Math.min(v.pk.length-1,Math.floor((1-u.post/.6)*v.pk.length))]]; // v16-95: frames after the cast (Grigore: dust → shield)
  if(u.land>0)return[3,7];
  if(u.st==='atk'){const x=apT(u.ap)*8,c=Math.min(7,Math.floor(x));SUBF=c<7?x%1:0;return[2,c];}
  if(u.stun>0)return[4,2];
  if(u.hurt>.35)return[4,1];
  if(u.st==='walk'||u.st==='run'){const q=u.wph/TAU*8+80;SUBF=q%1;return[1,Math.floor(q)%8,q%1];}
  if(u.st==='win'){const q=t*8+u.k;SUBF=q%1;return[5,Math.floor(q)%8,q%1];}
  const q=t*8+u.k*3;SUBF=q%1;return[0,Math.floor(q)%8,q%1];} // v16-319: 3rd value = how far to the next frame (crossfade = smoother breathing / running)
const sprOf=h=>h&&!h.crew&&SPRD[h.id]||null;
const sprOK=d=>{if(!d)return false;const im=sprLoad(d);return im.complete&&im.naturalWidth>0;};
// muzzle: [x, y] on screen where a ranged attack / skill effect starts (continues the effect drawn in the picture)
function muzzle(u,dx,dy){const d=u.spr,k=dsc(u.d);if(!sprOK(d))return[u.x+u.face*dx*S,fy(u.d)-(u.lift||0)-dy*k];
  return[u.x+u.face*(d.m[0]-d.a[0])*SPK*k,fy(u.d)-(u.lift||0)-(d.a[1]-d.m[1])*SPK*k];}
let SUBF=0; // v16-512: how far between this frame and the next one (0..1) – picks the in-between picture of H60
function sprFrame(u,t){if(u.spr.v8)return sprFrame8(u,t);const a=u.act,d=u.spr,R=d.R||[0,1,2,3,4,5];SUBF=0;
  if(u.dead){if(d.hk){const k=d.hk.ko;return k[Math.min(k.length-1,Math.floor(u.deadT/.12))];}return d.noKO?[R[0],0]:[R[4],u.deadT<.25?2:3];}
  if(a&&a.k==='leap'){const k=a.t/a.dur;if(d.lp)return d.lp[Math.min(d.lp.length-1,Math.floor(k*d.lp.length))];return[R[3],k<.2?0:k<.55||u.h.id==='m0_2'?1:2];} // Tom: his falling frame has a backpack he never wears → keep the jump frame
  if(a&&a.k==='dash'){if(a.back)return[R[1],Math.floor(u.wph/TAU*4+40)%4];
    if(d.ds){const n0=d.ds.length-2,i=Math.floor(a.t/.06);return d.ds[i<n0?i:n0+(i-n0)%2];}
    return[R[3],a.t<.09?0:1+Math.floor(a.t/.06)%2];}
  const cs=d.cs,cn=cs?cs.length:d.n||(u.role==='paint'?3:4);
  if(a&&a.k==='cast'){const i=Math.min(cn-1,Math.floor(a.t/a.dur*cn));return cs?cs[i]:[R[3],i];}
  if(u.land>0){if(d.ld){const lt=d.lt||.32;return d.ld[Math.min(d.ld.length-1,Math.floor((1-u.land/lt)*d.ld.length))];}return cs?cs[cn-1]:[R[3],cn-1];}
  if(u.st==='atk'){const x=u.ap*4,c=Math.min(3,Math.floor(x));SUBF=c<3?x%1:0;return[R[2],c];}
  if(u.stun>0)return d.hk?d.hk.s:d.noKO?[R[0],0]:[R[4],1];
  if(u.hurt>.35)return d.hk?d.hk.h:d.noKO?[R[0],0]:[R[4],0];
  if(u.st==='walk'||u.st==='run'){const q=u.wph/TAU*4+40;SUBF=q%1;return[R[1],Math.floor(q)%4];}
  if(u.st==='win'){const q=t*5+u.k;SUBF=q%1;return[R[5],Math.floor(q)%4];}
  const q=t*4+u.k*3;SUBF=q%1;return[R[0],Math.floor(q)%4];}
// v16-319 (Marius 25 nov, the attack demo he liked): squash & stretch on attacks / casts, soft breathing, afterimages when dashing, crossfade between frames
function sqz(u,t){if(u.dead)return[1,1];const a=u.act;let q=1;
  if(u.st==='atk'){const p=u.ap;q=p<.35?1+.07*p/.35:p<.55?1.07-.14*(p-.35)/.2:p<.8?.93+.07*(p-.55)/.25:1;}
  else if(a&&a.k==='cast'){const p=a.t/a.dur;q=p<.4?1+.05*p/.4:p<.55?1.05-.13*(p-.4)/.15:p<.8?.92+.08*(p-.55)/.25:1;}
  else if(u.st!=='walk'&&u.st!=='run'&&u.st!=='win'&&!a)return[1,1+.012*Math.sin(t*2.6+u.k)];
  return[q,1/q];}
function drawSprHero(g,u,t,d,alpha){const [r,c,fr]=sprFrame(u,t);
  const k=SPK; // units per 256-cell px
  const a=u.act,dash=a&&(a.k==='dash'||a.k==='leap')&&!u.dead;
  if(dash&&!LOWRES&&GA===1){const T=u.trl||(u.trl=[]);T.push([u.sx,u.sy]);if(T.length>9)T.shift();
    for(let i=0;i<T.length-1;i+=2){const [px,py]=T[i];g.save();g.translate((px-u.sx)/u.sc,(py-u.sy)/u.sc);g.scale(u.face,1);g.globalAlpha=alpha*GA*(.08+.06*i);sprBlit(g,d,r,c,k);g.restore();}}
  else if(u.trl&&!dash)u.trl=null;
  g.save();g.scale(u.face,1);
  if(d.noKO&&u.dead)g.rotate(-Math.min(1,u.deadT*2.2)*Math.PI/2*.92); // no KO picture → falls over
  if(u.rcl>0)g.translate(-u.rcl/.18*6,0); // v16-322: recoil of a shot
  const [qx,qy]=sqz(u,t);if(qx!==1||qy!==1)g.scale(qx,qy);
  if(!a60Draw(g,u,t,d,alpha,k)){
  const A16=u.st==='atk'&&d.v8&&r===2?at16(d.id):null;
  g.globalAlpha=alpha*GA;if(A16)sprBlit(g,A16,0,Math.min(A16.v8.n-1,Math.floor(apT(u.ap)*A16.v8.n)),k);else if(!u.dead&&h60Blit(g,d,r,c,SUBF,k)){}else{sprBlit(g,d,r,c,k);
  if(d.v8&&fr>.04&&!LOWRES&&!u.dead){g.globalAlpha=alpha*GA*fr;sprBlit(g,d,r,(c+1)%8,k);}}}
  g.restore();}
function portraitCv(h){const k='cv'+h.id;if(PIMG[k])return PIMG[k].complete===false||PIMG[k].naturalWidth===0?null:PIMG[k];
  if(h.crew)return PIMG[k]=crewPortrait(+h.id.slice(4));const im=new Image();im.src=TE().portrait(h);PIMG[k]=im;return null;}

// ---------------------------------------------------------------- drawing helpers
function rr(g,x,y,w,h,r){r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function circ(g,x,y,r){g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fill();}
function ell(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill();}
function hexC(h,t){return TE().shade(h,t);}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function metal(g,y0,y1,c0,c1,c2){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,c0);gr.addColorStop(.45,c1);gr.addColorStop(1,c2);return gr;}
// ---------------------------------------------------------------- icons (drawn, no emoji)
const ICC={};
function glyph(x,k,c){// draws glyph k in a 64x64 box, color c
  x.save();x.fillStyle=c;x.strokeStyle=c;x.lineCap='round';x.lineJoin='round';
  const P=(pts)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();};
  if(k==='cog'){x.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,r=i%2?17:23;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);}x.closePath();x.fill();x.globalCompositeOperation='destination-out';circ(x,32,32,7);x.globalCompositeOperation='source-over';}
  else if(k==='flag'){x.lineWidth=4;x.beginPath();x.moveTo(17,54);x.lineTo(17,10);x.stroke();for(let r=0;r<4;r++)for(let q=0;q<4;q++){if((r+q)%2)continue;x.fillRect(19+q*8,12+r*7+Math.sin(q)*1.5,8,7);}x.lineWidth=2;x.strokeRect(19,12,32,28);}
  else if(k==='scan'){x.lineWidth=6;x.beginPath();x.arc(27,27,14,0,TAU);x.stroke();x.lineWidth=9;x.beginPath();x.moveTo(38,38);x.lineTo(52,52);x.stroke();x.globalAlpha=.35;circ(x,27,27,10);x.globalAlpha=1;}
  else if(k==='wrench'||k==='tool'){x.save();x.translate(32,32);x.rotate(-.78);x.fillRect(-4.5,-6,9,30);x.beginPath();x.arc(0,-14,12,0,TAU);x.fill();x.globalCompositeOperation='destination-out';x.fillRect(-4.5,-30,9,16);x.globalCompositeOperation='source-over';circ(x,0,22,5.5);x.restore();}
  else if(k==='brush'){rr(x,20,22,22,32,5);x.fill();x.fillRect(25,14,12,9);x.fillRect(29,9,5,6);x.globalAlpha=.6;for(let i=0;i<5;i++)circ(x,44+i*3,10+((i*7)%9),1.8);x.globalAlpha=1;x.globalCompositeOperation='destination-out';x.fillRect(23,30,16,3);x.globalCompositeOperation='source-over';}
  else if(k==='bolt'||k==='energy'){P([[36,6],[16,36],[30,36],[25,58],[48,26],[34,26],[42,6]]);}
  else if(k==='star'){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i/10*TAU,r=i%2?10:24;x.lineTo(32+Math.cos(a)*r,33+Math.sin(a)*r);}x.closePath();x.fill();}
  else if(k==='nut'){x.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;x.lineTo(32+Math.cos(a)*22,32+Math.sin(a)*22);}x.closePath();x.fill();x.globalCompositeOperation='destination-out';circ(x,32,32,9);x.globalCompositeOperation='source-over';}
  else if(k==='skull'){x.beginPath();x.arc(32,28,19,Math.PI,0);x.lineTo(51,36);x.quadraticCurveTo(51,44,43,45);x.lineTo(43,53);x.lineTo(21,53);x.lineTo(21,45);x.quadraticCurveTo(13,44,13,36);x.closePath();x.fill();
    x.globalCompositeOperation='destination-out';x.beginPath();x.ellipse(24,32,5.5,6.5,0,0,TAU);x.ellipse(40,32,5.5,6.5,0,0,TAU);x.fill();P([[32,38],[28,45],[36,45]]);for(let i=0;i<3;i++)x.fillRect(25+i*6,48,2.5,6);x.globalCompositeOperation='source-over';}
  else if(k==='horns'){x.beginPath();x.moveTo(12,12);x.quadraticCurveTo(14,30,24,32);x.lineTo(20,24);x.closePath();x.fill();x.beginPath();x.moveTo(52,12);x.quadraticCurveTo(50,30,40,32);x.lineTo(44,24);x.closePath();x.fill();
    x.beginPath();x.ellipse(32,38,17,17,0,0,TAU);x.fill();x.globalCompositeOperation='destination-out';P([[20,33],[29,37],[21,40]]);P([[44,33],[35,37],[43,40]]);x.fillRect(24,46,16,4);x.globalCompositeOperation='source-over';}
  else if(k==='swords'){x.lineWidth=5;for(const s of[-1,1]){x.save();x.translate(32,32);x.rotate(s*.785);x.beginPath();x.moveTo(0,-24);x.lineTo(0,14);x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(-8,14);x.lineTo(8,14);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(0,16);x.lineTo(0,23);x.stroke();x.restore();}}
  else if(k==='bag'){rr(x,14,20,36,34,8);x.fill();x.lineWidth=5;x.beginPath();x.arc(32,20,9,Math.PI,0);x.stroke();x.globalCompositeOperation='destination-out';x.fillRect(14,32,36,3);x.globalCompositeOperation='source-over';rr(x,27,29,10,9,2);x.fill();}
  else if(k==='helm'){x.beginPath();x.moveTo(10,42);x.quadraticCurveTo(10,14,32,13);x.quadraticCurveTo(54,14,54,42);x.closePath();x.fill();rr(x,6,40,52,8,4);x.fill();x.globalCompositeOperation='destination-out';x.fillRect(29,14,6,26);x.globalCompositeOperation='source-over';}
  else if(k==='vest'){P([[20,10],[27,10],[32,22],[37,10],[44,10],[54,20],[50,30],[46,28],[46,56],[18,56],[18,28],[14,30],[10,20]]);x.globalCompositeOperation='destination-out';x.fillRect(18,38,28,4);x.fillRect(30,24,4,32);x.globalCompositeOperation='source-over';}
  else if(k==='glove'){rr(x,18,26,28,28,8);x.fill();for(let i=0;i<4;i++){rr(x,19+i*7,10+Math.abs(i-1.5)*2,6,22,3);x.fill();}x.save();x.translate(46,36);x.rotate(-.6);rr(x,-3,-12,7,18,3);x.fill();x.restore();x.globalCompositeOperation='destination-out';x.fillRect(18,46,28,3);x.globalCompositeOperation='source-over';}
  else if(k==='boots'){P([[20,8],[34,8],[34,38],[52,44],[54,54],[16,54],[16,42],[20,38]]);x.globalCompositeOperation='destination-out';x.fillRect(16,48,40,2.5);x.fillRect(20,20,14,2.5);x.fillRect(20,27,14,2.5);x.globalCompositeOperation='source-over';}
  else if(k==='chip'){rr(x,16,16,32,32,4);x.fill();x.lineWidth=3;for(let i=0;i<4;i++){const p=21+i*7.3;x.beginPath();x.moveTo(p,8);x.lineTo(p,16);x.moveTo(p,48);x.lineTo(p,56);x.moveTo(8,p);x.lineTo(16,p);x.moveTo(48,p);x.lineTo(56,p);x.stroke();}x.globalCompositeOperation='destination-out';rr(x,23,23,18,18,2);x.fill();x.globalCompositeOperation='source-over';P([[33,25],[26,33],[31,33],[29,40],[37,30],[32,30]]);}
  else if(k==='heart'){x.beginPath();x.moveTo(32,54);x.bezierCurveTo(4,36,8,10,24,12);x.quadraticCurveTo(30,13,32,20);x.quadraticCurveTo(34,13,40,12);x.bezierCurveTo(56,10,60,36,32,54);x.fill();}
  else if(k==='atk'){x.save();x.translate(32,32);x.rotate(.785);P([[0,-27],[5,-19],[5,12],[-5,12],[-5,-19]]);x.fillRect(-12,12,24,5);x.fillRect(-3,17,6,10);x.restore();}
  else if(k==='shield'){x.beginPath();x.moveTo(32,8);x.lineTo(52,15);x.quadraticCurveTo(52,44,32,56);x.quadraticCurveTo(12,44,12,15);x.closePath();x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(32,16);x.lineTo(32,48);x.quadraticCurveTo(45,40,45,20);x.closePath();x.globalAlpha=.4;x.fill();x.globalCompositeOperation='source-over';x.globalAlpha=1;}
  else if(k==='crit'){x.lineWidth=5;x.beginPath();x.arc(32,32,18,0,TAU);x.stroke();circ(x,32,32,6);x.lineWidth=4;x.beginPath();x.moveTo(32,6);x.lineTo(32,16);x.moveTo(32,48);x.lineTo(32,58);x.moveTo(6,32);x.lineTo(16,32);x.moveTo(48,32);x.lineTo(58,32);x.stroke();}
  else if(k==='aspd'){for(let i=0;i<3;i++)P([[10+i*15,14],[24+i*15,32],[10+i*15,50],[16+i*15,50],[30+i*15,32],[16+i*15,14]]);}
  else if(k==='flame'){x.beginPath();x.moveTo(33,5);x.bezierCurveTo(44,18,52,28,51,41);x.bezierCurveTo(50,53,42,59,32,59);x.bezierCurveTo(21,59,13,52,13,41);x.bezierCurveTo(13,31,20,25,24,16);x.quadraticCurveTo(27,28,33,29);x.quadraticCurveTo(29,17,33,5);x.fill();
    x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(32,34);x.bezierCurveTo(40,42,40,52,32,53);x.bezierCurveTo(24,52,24,42,32,34);x.globalAlpha=.55;x.fill();x.globalAlpha=1;x.globalCompositeOperation='source-over';}
  else if(k==='snow'){x.lineWidth=5;for(let i=0;i<3;i++){x.save();x.translate(32,32);x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,-25);x.lineTo(0,25);x.moveTo(-7,-19);x.lineTo(0,-12);x.lineTo(7,-19);x.moveTo(-7,19);x.lineTo(0,12);x.lineTo(7,19);x.stroke();x.restore();}}
  else if(k==='clock'){P([[15,7],[49,7],[49,14],[37,32],[49,50],[49,57],[15,57],[15,50],[27,32],[15,14]]);x.globalCompositeOperation='destination-out';P([[21,13],[43,13],[32,27]]);P([[32,40],[42,51],[22,51]]);x.globalAlpha=.45;x.fillRect(31,27,2,14);x.globalAlpha=1;x.globalCompositeOperation='source-over';}
  else if(k==='pause'){rr(x,18,14,10,36,3);x.fill();rr(x,36,14,10,36,3);x.fill();}
  else if(k==='play'){P([[20,12],[50,32],[20,52]]);}
  else if(k==='lock'){rr(x,15,28,34,26,5);x.fill();x.lineWidth=6;x.beginPath();x.arc(32,28,10,Math.PI,0);x.stroke();}
  else if(k==='coin'){circ(x,32,32,22);x.globalCompositeOperation='destination-out';x.lineWidth=3;x.beginPath();x.arc(32,32,16,0,TAU);x.stroke();x.globalCompositeOperation='source-over';x.font='900 24px Game,system-ui';x.textAlign='center';x.textBaseline='middle';x.globalCompositeOperation='destination-out';x.fillText('$',32,33);x.globalCompositeOperation='source-over';}
  x.restore();}
// badge: round medal with glyph (cached)
function badgeCv(k,col,sz){const key=k+col+sz;if(ICC[key])return ICC[key];const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');x.scale(sz/64,sz/64);
  const gr=x.createLinearGradient(0,4,0,60);gr.addColorStop(0,hexC(col,.35));gr.addColorStop(.55,col);gr.addColorStop(1,hexC(col,-.45));
  x.fillStyle='#0b0704';circ(x,32,32,31);x.fillStyle=gr;circ(x,32,32,28);x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(32,20,20,10,0,0,TAU);x.fill();
  x.save();x.translate(32,32);x.scale(.62,.62);x.translate(-32,-30);x.shadowColor='rgba(0,0,0,.55)';x.shadowOffsetY=3;x.shadowBlur=2;glyph(x,k,'#fff');x.restore();
  return ICC[key]=c;}
function badge(k,col,sz){const key='u'+k+col+(sz||64);if(ICC[key])return ICC[key];return ICC[key]=badgeCv(k,col,sz||64).toDataURL();}
// plain glyph image (for buttons)
const STAT_IMG={atk:'atk',heart:'hp',shield:'def',crit:'crit',cdmg:'critdmg',aspd:'aspd',energy:'en'}; // v16-294: Marius' stat icons
// v16-479 (Marius 6 dec: icons drawn in code → his pictures): gear slots = the item pictures, lock = the game's lock. New: swords/bag/bolt/skull/horns once his pictures exist (img/ui13/gl_*.webp)
const GLY_IMG={tool:'ui/it_tool',helm:'ui/it_helm',vest:'ui/it_vest',glove:'ui/it_glove',boots:'ui/it_boots',chip:'ui/it_chip',lock:'ui5/lock',swords:'ui13/gl_swords',bag:'ui13/gl_bag',bolt:'ui13/gl_bolt',skull:'ui13/gl_skull',horns:'ui13/gl_horns'}; // v16-480: Marius' 5 pictures (6 dec)
function glyphURL(k,col,sz){if(STAT_IMG[k])return 'img/ui13/st_'+STAT_IMG[k]+'.webp';if(GLY_IMG[k])return 'img/'+GLY_IMG[k]+'.webp';sz=sz||64;const key='g'+k+col+sz;if(ICC[key])return ICC[key];const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');x.scale(sz/64,sz/64);
  x.shadowColor='rgba(0,0,0,.6)';x.shadowOffsetY=2;x.shadowBlur=2;glyph(x,k,col);return ICC[key]=c.toDataURL();}
const PWU='img/ui/power.webp'; // v16-177: Marius' POWER icon
const IMGI=(src,h,va)=>`<img src="${src}" style="height:${h||'1.2em'};vertical-align:${va||'-.28em'}">`;
const ROLECOL={engine:'#ff7043',tuning:'#29b6f6',inspect:'#3d7cf0',service:'#00a58e',paint:'#e0457b',elec:'#18b26b',all:'#ffb300',crew:'#ef6c00'};
const ROLEGL={engine:'cog',tuning:'flag',inspect:'scan',service:'wrench',paint:'brush',elec:'bolt',all:'star',crew:'nut'};
// v16-52: Marius' class icons with the English name (img/ui4/cls_<class>.webp); Crew keeps the drawn badge
// v16-53: CREW (Rookie) has its own class icon too (img/ui5/cls_crew.webp)
const CLSU=k=>k==='crew'?'img/ui5/cls_crew.webp':'img/ui4/cls_'+k+'.webp';
const CLSI={};['engine','tuning','inspect','service','paint','elec','all','crew'].forEach(k=>{const i=new Image();i.src=CLSU(k);CLSI[k]=i;});
const roleBadge=(r,sz)=>CLSI[r]?CLSU(r):badge(ROLEGL[r],ROLECOL[r],sz||64);
const roleBadgeCv=r=>CLSI[r]&&CLSI[r].complete&&CLSI[r].naturalWidth?CLSI[r]:badgeCv(ROLEGL[r],ROLECOL[r],64);

// ---------------------------------------------------------------- hero look
function lookOf(h){const T=TE();let sd=hash(h.id)||1;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const skin=T.SKINS[Math.floor(R()*T.SKINS.length)];const hairs=h.gr>=4?['#1b1b1b','#e8e8e8','#8d6e63','#d7b26a','#b71c1c']:T.HAIRS;const hair=hairs[Math.floor(R()*hairs.length)];
  let suit,cap;const r=roleOf(h);
  if(r==='crew'){suit='#ef6c00';cap='#212121';}else if(r==='all'){suit='#1b1b1b';cap='#ffd54a';}else{suit=T.ST[r].suit;cap=T.ST[r].cap;}
  return {skin,hair,suit,cap,beard:!h.f&&R()<.45,pony:h.f,gc:h.crew?'#8d6e63':T.GRADES[h.gr].c};}

function drawTool(g,role,u,t){
  if(role==='engine'||role==='crew'||role==='all'){const big=role==='crew'?.7:1,gold=role==='all';
    g.save();g.rotate(-.25);g.scale(big,big);
    g.fillStyle=gold?metal(g,-3,3,'#fff8c4','#ffc107','#a16800'):metal(g,-3,3,'#eceff1','#9ea7ad','#546e7a');rr(g,-2.5,-2,30,5,2);g.fill();
    g.beginPath();g.arc(30,0,7,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.85)';g.beginPath();g.moveTo(31,-2.4);g.lineTo(39,-4);g.lineTo(39,4);g.lineTo(31,2.4);g.closePath();g.fill();
    if(gold){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(4,-1.5,18,1.2);}
    g.restore();return;}
  if(role==='tuning'){g.fillStyle='#ff6d00';rr(g,-2,-5,16,9,3);g.fill();g.fillStyle='#212121';rr(g,-1,2,6,9,2);g.fill();g.fillStyle=metal(g,-3,3,'#eceff1','#90a4ae','#455a64');g.fillRect(14,-3,8,5);
    g.save();g.translate(23,-.5);g.rotate((u.st==='atk'?t*40:0));g.fillStyle='#cfd8dc';g.fillRect(-2,-2,4,4);g.restore();return;}
  if(role==='inspect'){g.fillStyle='#263238';rr(g,-2,-9,14,18,3);g.fill();g.fillStyle=u.st==='atk'||u.st==='cast'?'#80ffea':'#26c6da';g.fillRect(0,-7,10,12);
    g.fillStyle='rgba(255,255,255,.5)';g.fillRect(1,-6,3,10);return;}
  if(role==='service'){g.fillStyle='#c62828';rr(g,-2,-6,12,12,2);g.fill();g.fillStyle='#ffca28';g.fillRect(-2,-2,12,3);g.strokeStyle='#9e9e9e';g.lineWidth=2;g.beginPath();g.moveTo(9,-4);g.lineTo(20,-12);g.stroke();return;}
  if(role==='paint'){g.fillStyle='#78909c';rr(g,-2,-4,14,7,2);g.fill();g.fillStyle='#e0457b';g.fillRect(12,-2,8,3);g.fillStyle='#455a64';g.fillRect(2,2,4,8);
    g.fillStyle='#fff';circ(g,5,-7,3.5);return;}
  if(role==='elec'){g.strokeStyle='#5d4037';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(24,-6);g.stroke();g.strokeStyle='#ff9800';g.lineWidth=1.4;
    for(let k=0;k<4;k++){g.beginPath();g.arc(8+k*4,-2-k,2.2,0,TAU);g.stroke();}
    g.fillStyle='#ffee58';circ(g,25,-6,2.6+Math.sin(t*30)*1);g.fillStyle='rgba(120,220,255,.6)';circ(g,25,-6,5+Math.sin(t*22)*2);return;}
}

function drawHero(g,u,t){
  const L=u.look,role=u.role;let legA=0,legB=0,armF=.25,armB=-.15,lean=0,by=0,rot=0,alpha=1;
  const ph=u.wph;
  if(u.st==='walk'||u.st==='run'){legA=Math.sin(ph)*.7;legB=-legA;armF=-Math.sin(ph)*.6+.2;armB=Math.sin(ph)*.6;by=-Math.abs(Math.sin(ph))*2.2;lean=.08;}
  else if(u.st==='atk'){const p=u.ap;
    if(p<.45){const k=p/.45;armF=lerp(.2,-2.3,k);lean=-.08*k;}else if(p<.62){const k=(p-.45)/.17;armF=lerp(-2.3,1.3,k);lean=lerp(-.08,.18,k);}else{const k=(p-.62)/.38;armF=lerp(1.3,.25,k);lean=lerp(.18,0,k);}
    if(u.rng>80){armF=p<.4?lerp(.2,-1.4,p/.4):p<.6?-1.4:lerp(-1.4,.2,(p-.6)/.4);armF=-armF*.3-.9;}
    legA=.25;legB=-.2;}
  else if(u.st==='cast'){armF=-2.7;armB=-2.4;by=-3-Math.sin(t*20)*1;lean=-.1;}
  else if(u.st==='leap'){armF=-2.6;armB=-2.2;legA=.6;legB=-.8;}
  else if(u.st==='dash'){lean=.45;armF=1.2;armB=-1.2;legA=1;legB=-1;}
  else if(u.st==='win'){by=-Math.abs(Math.sin(t*7+u.k))*12;armF=-2.8;armB=-2.6;}
  else{by=Math.sin(t*2.6+u.k)*.9;armF=.25+Math.sin(t*2.6+u.k)*.08;}
  if(u.hurt>0)lean-=.18*u.hurt;
  if(u.dead){rot=-Math.min(1,u.deadT*2.2)*Math.PI/2;alpha=clamp(2.2-u.deadT,0,1);}
  g.save();
  const feet=u.studioCast?studioAnchor(u,studioPhase(u)):[u.sx,u.sy];
  g.translate(feet[0],feet[1]);g.scale(u.sc,u.sc);
  // grade ring + shadow
  g.globalAlpha=alpha*.95*GA;g.fillStyle='rgba(0,0,0,.35)';ell(g,0,0,17,5);
  if(!u.dead){g.strokeStyle=L.gc;g.globalAlpha=GA*alpha*(.55+.25*Math.sin(t*4+u.k));g.lineWidth=2;g.beginPath();g.ellipse(0,0,18,5.5,0,0,TAU);g.stroke();}
  g.globalAlpha=alpha*GA;
  // v16-shbar (25 nov, Marius): no more shield bubble around the hero – the SHIELD BAR above the HP bar shows it
  if(u.spr&&studioFrames[u.spr.id]){
    g.restore();
    g.save();g.translate(u.sx,u.sy);
    if(!studioHero(g,u,t,u.spr.id,alpha)){
      const icon=portraitCv(u.h);
      if(icon&&icon.complete&&icon.naturalWidth)g.drawImage(icon,-34*u.sc,-68*u.sc,68*u.sc,68*u.sc);
    }
    g.restore();return;
  }
  if(sprOK(u.spr)){drawSprHero(g,u,t,u.spr,alpha);g.restore();return;}
  g.scale(u.face,1);g.translate(0,by);if(rot){g.translate(-8,0);g.rotate(rot);g.translate(8,0);}g.rotate(lean);
  if(u.h.gr===5&&!u.h.crew&&!u.dead){for(let k=0;k<5;k++){const x=-12+k*6,hh=18+Math.sin(t*9+k*1.7)*7;g.fillStyle=k%2?'rgba(255,120,0,.45)':'rgba(255,214,0,.4)';g.beginPath();g.moveTo(x-5,-8);g.quadraticCurveTo(x,-8-hh,x+5,-8);g.fill();}}
  const dark=hexC(L.suit,-.25),boot='#2b1d14';
  const leg=(a,c)=>{g.save();g.translate(0,-19);g.rotate(a);g.fillStyle=c;rr(g,-4,0,8,15,3);g.fill();g.fillStyle=boot;rr(g,-4,13,12,6,3);g.fill();g.restore();};
  // back arm
  g.save();g.translate(-2,-37);g.rotate(armB);g.fillStyle=dark;rr(g,-3,0,7,15,3);g.fill();g.fillStyle=L.skin;circ(g,.5,16,3.2);g.restore();
  if(role==='paint'){g.fillStyle='#b0bec5';rr(g,-16,-42,8,20,4);g.fill();g.fillStyle='#e0457b';g.fillRect(-16,-36,8,3);}
  leg(legB,dark);leg(legA,L.suit);
  // torso (overalls)
  g.fillStyle=L.suit;rr(g,-10,-44,20,27,6);g.fill();
  g.fillStyle=dark;g.fillRect(-10,-22,20,4);g.fillStyle='#ffd54a';g.fillRect(-2,-22,4,4);
  g.fillStyle='rgba(255,255,255,.12)';rr(g,-8,-42,7,18,3);g.fill();
  g.strokeStyle=dark;g.lineWidth=2;g.beginPath();g.moveTo(-6,-44);g.lineTo(-6,-30);g.moveTo(6,-44);g.lineTo(6,-30);g.stroke();
  if(role==='all'||u.h.gr>=4&&!u.h.crew){g.fillStyle=L.gc;g.fillRect(-10,-33,20,2);}
  // head
  g.fillStyle=hexC(L.skin,-.1);g.fillRect(-3,-48,7,6);
  if(L.pony){g.fillStyle=L.hair;g.save();g.translate(-12,-56);g.rotate(Math.sin(t*5+u.k)*.15+(u.st==='walk'?.3:0));rr(g,-4,0,7,16,4);g.fill();g.restore();}
  g.fillStyle=L.skin;circ(g,1,-57,12.5);
  g.fillStyle=L.hair;g.beginPath();g.arc(-4,-57,10,Math.PI*.55,Math.PI*1.2);g.fill();
  if(L.beard){g.fillStyle=L.hair;g.beginPath();g.arc(3,-54,10,.1,Math.PI*.8);g.lineTo(0,-55);g.fill();}
  g.fillStyle=hexC(L.skin,-.15);circ(g,-3,-56,3);
  g.fillStyle='#1b1b1b';const blink=(t+u.k)%3.4<.12;if(blink)g.fillRect(6,-59,4,1.4);else circ(g,8,-58.5,1.9);
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(5,-63,6,1.4);
  if(u.st==='atk'||u.st==='cast'||u.st==='dash'){g.fillStyle='#5d1a10';circ(g,9,-51.5,2);}else{g.strokeStyle='#5d4037';g.lineWidth=1.2;g.beginPath();g.arc(8,-53,2.6,.3,2);g.stroke();}
  // cap
  g.fillStyle=L.cap;g.beginPath();g.arc(1,-60,13,Math.PI*1.02,TAU*1.0);g.closePath();g.fill();g.fillRect(4,-62,15,3.4);
  g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(-2,-66,6,Math.PI,TAU);g.fill();
  if(role==='all'||(u.h.gr===5)){g.fillStyle='#ffd54a';g.beginPath();g.moveTo(-8,-71);g.lineTo(-6,-80);g.lineTo(-2,-74);g.lineTo(1,-82);g.lineTo(4,-74);g.lineTo(8,-80);g.lineTo(10,-71);g.closePath();g.fill();g.fillStyle='#e53935';circ(g,1,-74,1.5);}
  else{g.fillStyle='#fff';circ(g,-1,-65,2.4);}
  // front arm + tool
  g.save();g.translate(1,-38);g.rotate(armF);g.fillStyle=L.suit;rr(g,-3.5,0,7,15,3);g.fill();g.fillStyle=L.skin;circ(g,0,16,3.6);
  g.translate(0,16);g.rotate(-armF*.35-.6);drawTool(g,role,u,t);g.restore();
  g.restore();
}

// ---------------------------------------------------------------- monsters (drawn facing right, mirrored when needed)
let GA=1;
function eye(g,x,y,r,col,t,k){g.fillStyle=col;circ(g,x,y,r);g.fillStyle='rgba(255,255,255,.85)';circ(g,x-r*.3,y-r*.3,r*.3);g.globalAlpha*=.35;g.fillStyle=col;circ(g,x,y,r*2.2+Math.sin(t*6+k)*.6);g.globalAlpha=Math.min(1,g.globalAlpha/.35);}
// v16-161 (Marius 22 nov, 13:02: "no effects, only stats"): AWAKENING has no battle effects – only stats (u.awk kept for info)
// v16-rage (24 nov, Marius test): ENRAGE while the ultimate charges (bar 80-100%) – ONLY visual: coloured glow around the hero (pulsing), a little bigger, embers rising
const RAGEC={m5_0:'#ffb300',m5_1:'#ff3d00',m5_2:'#ff9100',m5_3:'#ffd54a',m5_4:'#40c4ff',m5_5:'#b388ff',m5_6:'#e040fb',m5_7:'#69f0ae',m5_8:'#ff1744',m5_9:'#ffc400',m5_10:'#40c4ff',m5_11:'#ff6d00'},RAGE_D=4;
// Marius: rage BEFORE the skill – grows while the bar fills from 80% to 100%, stays while it is ready, and goes out fast (0.35 s) once he casts
// v16-296 (Marius: 'each one a different colour'): Mythic = their own colour, every other hero = its own bright colour from its id (always the same for that hero)
const RAGEX={};function rageCol(id){if(!id)return '#ff7043';if(RAGEC[id])return RAGEC[id];if(!RAGEX[id]){const P=['#ff1744','#ff9100','#ffea00','#76ff03','#00e5ff','#2979ff','#d500f9','#ff4081','#1de9b6','#ffc400','#651fff','#00b0ff'];let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))%9973;RAGEX[id]=P[h%P.length];}return RAGEX[id];}
function rageK(u){if(!u.hero||u.dead||!B||B.phase!=='fight')return 0;let k=0;
  if(u.act&&u.act.k==='cast')k=Math.max(0,1-u.act.t/.35);else if(u.rageT!==undefined&&B.t-u.rageT<.35)k=0;else k=clamp((u.en-80)/20,0,1);
  return k;}
function drawUnit(g,u,t){const f=u.hero?drawHero:drawMonster;GA=1;const rk=rageK(u);
  if(rk>0){const col=rageCol(u.h&&u.h.id),pl=.5+.5*Math.sin(t*9),sc0=u.sc;u.sc*=1+.05*rk;
    {const R=56*S*u.sc*(1+.08*pl),cy=u.sy-46*S*u.sc,gg=g.createRadialGradient(u.sx,cy,R*.12,u.sx,cy,R);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');
      g.save();g.globalCompositeOperation='lighter';g.globalAlpha=rk*(.34+.16*pl);g.fillStyle=gg;g.beginPath();g.ellipse(u.sx,cy,R*.8,R*1.15,0,0,6.283);g.fill();g.restore();} /* v16-296: coloured aura behind the hero (cheap – works on LOW graphics too) */
    if(!LOWRES){g.save();g.shadowColor=col;g.shadowBlur=(22+14*pl)*S*rk;GA=rk;f(g,u,t);g.shadowBlur=(8+4*pl)*S*rk;f(g,u,t);g.restore();}GA=1;f(g,u,t); /* low graphics: no glow blur (costly on cheap phones), only the light pass + embers */
    g.save();g.globalCompositeOperation='lighter';GA=rk*(.18+.17*pl);f(g,u,t);GA=1;
    g.fillStyle=col;for(let i=0;i<7;i++){const p=(t*.9+i*.143)%1,x=u.sx+Math.sin(i*2.4+t*2)*24*S*u.sc,y=u.sy-p*95*S*u.sc;g.globalAlpha=rk*(1-p)*.9;g.beginPath();g.arc(x,y,(2.6-1.6*p)*S,0,6.283);g.fill();}
    g.restore();u.sc=sc0;
    if(u.flash>0){g.save();g.globalCompositeOperation='lighter';GA=Math.min(1,u.flash)*.75;f(g,u,t);GA=1;g.restore();}return;}
  f(g,u,t);
  if(u.flash>0&&!u.dead){g.save();g.globalCompositeOperation='lighter';GA=Math.min(1,u.flash)*.75;f(g,u,t);GA=1;g.restore();}}
const MDRAW={
 imp(g,u,t){const ph=u.wph,lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*8:0;g.translate(lunge,0);
   g.strokeStyle='#90a4ae';g.lineWidth=2.4;for(const s of[-1,1]){g.beginPath();g.moveTo(s*3,-10);g.lineTo(s*3+Math.sin(ph+(s>0?0:3))*5,-1);g.lineTo(s*3+Math.sin(ph+(s>0?0:3))*5+3,0);g.stroke();}
   g.fillStyle=metal(g,-16,-8,'#eceff1','#9ea7ad','#546e7a');g.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU;g.lineTo(Math.cos(a)*9,-12+Math.sin(a)*4.5);}g.closePath();g.fill();
   g.fillStyle='#78909c';g.fillRect(-4,-10,8,3);
   const bob=Math.sin(t*9+u.k)*1;g.translate(0,bob);
   g.fillStyle=metal(g,-36,-14,'#ffffff','#f1ede4','#c9c1b0');rr(g,-6,-36,12,22,5);g.fill();
   g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;for(let y=-31;y<-16;y+=4){g.beginPath();g.moveTo(-6,y);g.lineTo(6,y);g.stroke();}
   g.fillStyle='#78909c';g.fillRect(-2.5,-41,5,6);g.fillStyle='#b0bec5';circ(g,0,-42,3);
   eye(g,-1.5,-27,2,'#ff3d00',t,u.k);eye(g,3.5,-27,2,'#ff3d00',t,u.k+1);
   g.strokeStyle='#5d1a10';g.lineWidth=1.3;g.beginPath();g.moveTo(-2,-21);g.lineTo(0,-22.5);g.lineTo(2,-21);g.lineTo(4,-22.5);g.stroke();
   g.strokeStyle='#90a4ae';g.lineWidth=1.6;g.beginPath();g.moveTo(5,-18);g.lineTo(11,-22+(u.st==='atk'?-6*Math.sin(u.ap*Math.PI):0));g.moveTo(-5,-18);g.lineTo(-10,-14);g.stroke();
   if((t*14+u.k|0)%3===0){g.strokeStyle='#80d8ff';g.lineWidth=1.4;g.beginPath();let x=0,y=-44;g.moveTo(x,y);for(let k=0;k<3;k++){x+=rnd(-5,5);y-=4;g.lineTo(x,y);}g.stroke();}},
 tire(g,u,t){const lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*12:0;g.translate(lunge,-Math.abs(Math.sin(u.roll*.5))*1.5);
   const R=23;g.save();g.translate(0,-R);g.rotate(u.roll);
   g.fillStyle='#151515';circ(g,0,0,R);g.fillStyle='#262626';for(let k=0;k<16;k++){g.save();g.rotate(k/16*TAU);g.fillRect(R-4,-3,5,6);g.restore();}
   g.fillStyle='#2e2e2e';circ(g,0,0,R-6);g.fillStyle=metal(g,-12,12,'#eceff1','#9ea7ad','#455a64');circ(g,0,0,12);
   g.fillStyle='#546e7a';for(let k=0;k<5;k++){const a=k/5*TAU;circ(g,Math.cos(a)*7.5,Math.sin(a)*7.5,1.8);}g.restore();
   g.fillStyle='#000';circ(g,0,-R,5.8);eye(g,1.5,-R,3.6,u.st==='atk'?'#ff1744':'#ff6d00',t,u.k);
   g.fillStyle='rgba(0,0,0,.8)';g.beginPath();g.moveTo(-6,-R-6);g.lineTo(7,-R-3.5);g.lineTo(7,-R-5.5);g.lineTo(-5,-R-8);g.closePath();g.fill();},
 snake(g,u,t){const n=7,lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*6:0;
   for(let i=0;i<n;i++){const x=-34+i*6.5,y=-10+Math.sin(t*5+u.k-i*.8)*4-i*1.6;g.fillStyle=metal(g,y-6,y+6,'#eceff1','#9ea7ad','#455a64');ell(g,x,y,5.2,6.2-i*.1);
     g.fillStyle='rgba(120,60,20,.45)';ell(g,x+1,y+1,2,2.5);}
   const hx=12+lunge,hy=-26+Math.sin(t*5+u.k-n*.8)*3;g.save();g.translate(hx,hy);g.rotate(-.15);
   g.fillStyle=metal(g,-9,9,'#f5f5f5','#b0bec5','#546e7a');rr(g,-10,-9,20,18,7);g.fill();
   g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();g.moveTo(-10,-2);g.lineTo(10,-2);g.stroke();
   const open=u.st==='atk'?Math.sin(u.ap*Math.PI)*.6:.1;g.fillStyle='#3e2723';g.save();g.translate(9,3);g.rotate(open);g.fillRect(0,-2,10,4);g.restore();
   g.fillStyle=metal(g,-3,3,'#eceff1','#90a4ae','#37474f');g.fillRect(8,-2,9,4);g.fillStyle='#1a1a1a';ell(g,17,0,1.5,2);
   eye(g,2,-5,2.3,'#76ff03',t,u.k);g.restore();},
 drone(g,u,t){const hov=Math.sin(t*3+u.k)*3;g.translate(0,-42+hov);
   g.strokeStyle='#37474f';g.lineWidth=2;g.beginPath();g.moveTo(-2,-14);g.lineTo(-2,-20);g.stroke();
   g.fillStyle='rgba(180,190,200,.35)';ell(g,-2,-21,22*Math.abs(Math.cos(t*40)),2.4);ell(g,-2,-21,22*Math.abs(Math.sin(t*40)),2.4);
   g.fillStyle='#263238';rr(g,-14,-6,10,12,3);g.fill();
   g.fillStyle=metal(g,-14,14,'#ffffff','#b0bec5','#37474f');circ(g,0,0,14);
   const lit=u.st==='atk'&&u.ap>.3;const lg=g.createRadialGradient(4,0,1,4,0,11);lg.addColorStop(0,lit?'#ffffff':'#fff9c4');lg.addColorStop(.6,lit?'#ff5252':'#ffd54a');lg.addColorStop(1,lit?'#b71c1c':'#ff8f00');g.fillStyle=lg;circ(g,4,0,10.5);
   g.fillStyle='#000';circ(g,6,0,3.6);g.fillStyle=lit?'#ff1744':'#ff6d00';circ(g,6.5,0,2);
   g.fillStyle='rgba(255,255,255,.55)';ell(g,0,-5,4,2);
   if(lit){g.fillStyle='rgba(255,60,60,.25)';circ(g,8,0,16);}},
 spider(g,u,t){const ph=u.wph,lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*10:0;const by=-24-Math.abs(Math.sin(ph))*2-(u.st==='atk'?Math.sin(u.ap*Math.PI)*6:0);g.translate(lunge,0);
   for(let k=0;k<4;k++){const s=k<2?-1:1,fx=(k%2?-1:1)*(10+k*3)*.9+s*4,a=Math.sin(ph+k*1.6)*5;const kx=fx*.6+a*.3,ky=by-14,ex=fx+a,ey=0;
     g.strokeStyle=k%2?'#78909c':'#90a4ae';g.lineWidth=4;g.beginPath();g.moveTo(fx*.35,by+4);g.lineTo(kx,ky);g.stroke();
     g.strokeStyle=metal(g,ky,0,'#eceff1','#b0bec5','#607d8b');g.lineWidth=2.4;g.beginPath();g.moveTo(kx,ky);g.lineTo(ex,ey);g.stroke();
     g.fillStyle='#455a64';circ(g,kx,ky,2.8);}
   g.fillStyle=metal(g,by-12,by+10,'#78909c','#455a64','#263238');rr(g,-16,by-10,32,20,4);g.fill();
   g.fillStyle='#c62828';rr(g,-13,by-17,26,8,3);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-11,by-16,22,1.4);
   g.fillStyle='#212121';for(let k=0;k<4;k++)circ(g,-9+k*6,by-2,2.6);
   eye(g,10,by-3,2.6,'#ff9100',t,u.k);eye(g,15,by+1,2,'#ff9100',t,u.k+2);
   g.fillStyle='#9e9e9e';g.fillRect(-4,by-22,8,5);if((t*3+u.k|0)%4===0){g.fillStyle='rgba(120,120,120,.35)';circ(g,0,by-28,4);}},
 brute(g,u,t,pal){pal=pal||{a:'#607d8b',b:'#37474f',c:'#90a4ae',e:'#ffd54a'};const ph=u.wph;let armF=.2,armB=-.2,lean=0;
   const walking=u.st==='walk';const by=walking?-Math.abs(Math.sin(ph))*2.5:Math.sin(t*2+u.k)*1.2;
   if(u.st==='atk'||u.st==='pound'){const p=u.ap;armF=p<.5?lerp(.2,-2.6,p/.5):p<.65?lerp(-2.6,1.2,(p-.5)/.15):lerp(1.2,.2,(p-.65)/.35);armB=armF*.8;lean=p<.5?-.1:p<.7?.15:0;}
   g.translate(0,by);g.rotate(lean);
   const leg=(a,x)=>{g.save();g.translate(x,-34);g.rotate(a);g.strokeStyle='#ffca28';g.lineWidth=3;for(let k=0;k<6;k++){g.beginPath();g.ellipse(0,5+k*4.2,7,2,0,0,TAU);g.stroke();}
     g.fillStyle=pal.b;g.fillRect(-3,0,6,30);g.fillStyle='#151515';rr(g,-10,28,22,8,3);g.fill();g.restore();};
   const sw=walking?Math.sin(ph)*.45:0;leg(-sw,-8);
   const arm=(a,x,back)=>{g.save();g.translate(x,-66);g.rotate(a);g.fillStyle=back?hexC(pal.c,-.25):pal.c;rr(g,-6,0,12,26,5);g.fill();g.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<3;k++)g.fillRect(-6,6+k*7,12,1.5);
     g.translate(0,30);g.fillStyle='#151515';circ(g,0,0,11);g.fillStyle=metal(g,-7,7,'#eceff1','#9ea7ad','#455a64');circ(g,0,0,7);g.fillStyle='#455a64';for(let k=0;k<5;k++){const q=k/5*TAU;circ(g,Math.cos(q)*4.5,Math.sin(q)*4.5,1.1);}g.restore();};
   arm(armB,-14,1);
   g.fillStyle='#4e342e';rr(g,-16,-42,32,14,5);g.fill();g.fillStyle='#ff6d00';g.fillRect(-16,-37,32,3);
   g.fillStyle=pal.a;rr(g,-20,-78,40,40,7);g.fill();
   g.fillStyle=pal.b;rr(g,-15,-73,30,28,3);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;for(let x=-13;x<15;x+=3.2){g.beginPath();g.moveTo(x,-72);g.lineTo(x,-46);g.stroke();}
   g.fillStyle='rgba(255,255,255,.12)';rr(g,-19,-77,10,38,5);g.fill();
   g.fillStyle='#9e9e9e';g.fillRect(-24,-86,8,14);g.fillRect(14,-86,8,14);
   if((t*4+u.k|0)%3===0){g.fillStyle='rgba(60,60,60,.35)';circ(g,-20,-92-(t*20%8),5);circ(g,18,-92-(t*20%8),5);}
   g.fillStyle=pal.b;rr(g,-11,-96,24,18,5);g.fill();g.fillStyle='#c62828';rr(g,-11,-99,24,6,3);g.fill();
   eye(g,6,-87,3.4,pal.e,t,u.k);eye(g,-3,-87,2.8,pal.e,t,u.k+1);
   g.fillStyle='#212121';g.fillRect(-5,-81,15,3);g.fillStyle='#eceff1';for(let k=0;k<4;k++)g.fillRect(-4+k*3.8,-81,2,2);
   if(pal.horn){g.strokeStyle='#bdbdbd';g.lineWidth=4;g.beginPath();g.moveTo(-8,-97);g.quadraticCurveTo(-16,-108,-8,-114);g.moveTo(10,-97);g.quadraticCurveTo(18,-108,12,-114);g.stroke();}
   leg(sw,8);arm(armF,15,0);},
 crusher(g,u,t){g.scale(1.3,1.3);MDRAW.brute(g,u,t,MON[u.t].pal);},
 titan(g,u,t){const enr=u.enr,ph=t*1.6;let armF=.15+Math.sin(ph)*.05,armB=-.15,lean=0;
   if(u.st==='atk'||u.st==='pound'){const p=u.ap;armF=p<.5?lerp(.15,-2.4,p/.5):p<.65?lerp(-2.4,1.1,(p-.5)/.15):lerp(1.1,.15,(p-.65)/.35);lean=p<.5?-.08:p<.7?.12:0;}
   if(u.st==='laser'){armF=-.6;armB=-.8;}
   const S=1;g.scale(S,S);g.translate(0,Math.sin(ph)*2);g.rotate(lean);
   // legs: hydraulic pistons + tire feet
   for(const x of[-30,30]){g.fillStyle='#212121';rr(g,x-20,-14,40,14,6);g.fill();g.fillStyle='#424242';for(let k=0;k<6;k++)g.fillRect(x-18+k*7,-14,3,14);
     g.fillStyle=metal(g,-70,-14,'#eceff1','#9ea7ad','#455a64');g.fillRect(x-6,-70,12,58);g.fillStyle='#37474f';rr(g,x-11,-92,22,32,5);g.fill();g.fillStyle='#ffca28';g.fillRect(x-11,-74,22,3);}
   // back arm
   const arm=(a,x,back)=>{g.save();g.translate(x,-170);g.rotate(a);g.fillStyle=back?'#263238':'#37474f';circ(g,0,0,16);g.fillStyle='#b71c1c';circ(g,0,0,8);
     g.strokeStyle=back?'#8d6e00':'#ffca28';g.lineWidth=5;for(let k=0;k<7;k++){g.beginPath();g.ellipse(0,18+k*8,11,3,0,0,TAU);g.stroke();}
     g.fillStyle=metal(g,0,0,'#cfd8dc','#78909c','#37474f');g.fillRect(-4,10,8,60);
     g.translate(0,80);g.fillStyle='#151515';circ(g,0,0,24);g.fillStyle='#2b2b2b';circ(g,0,0,19);g.fillStyle=metal(g,-12,12,'#eceff1','#9ea7ad','#455a64');circ(g,0,0,12);
     g.fillStyle='#455a64';for(let k=0;k<5;k++){const q=k/5*TAU+t;circ(g,Math.cos(q)*7.5,Math.sin(q)*7.5,2);}
     g.fillStyle='#9e9e9e';for(let k=0;k<3;k++){g.save();g.rotate(-.8+k*.8);g.beginPath();g.moveTo(18,-4);g.lineTo(34,0);g.lineTo(18,4);g.fill();g.restore();}g.restore();};
   arm(armB,-56,1);
   // pelvis engine block
   g.fillStyle=metal(g,-110,-80,'#78909c','#455a64','#263238');rr(g,-44,-112,88,30,6);g.fill();g.fillStyle='#212121';for(let k=0;k<5;k++)circ(g,-32+k*16,-97,4);
   // exhaust stacks with fire
   for(const x of[-38,-20]){g.fillStyle=metal(g,0,0,'#eceff1','#9ea7ad','#455a64');g.fillRect(x-5,-238,10,70);g.fillStyle='#212121';ell(g,x,-238,5,2);
     const fh=12+Math.sin(t*15+x)*5+(enr?14:0);const fg=g.createLinearGradient(0,-238,0,-238-fh*2);fg.addColorStop(0,'#ffeb3b');fg.addColorStop(.5,enr?'#ff1744':'#ff6d00');fg.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=fg;g.beginPath();g.moveTo(x-5,-238);g.quadraticCurveTo(x,-238-fh*2.2,x+5,-238);g.fill();}
   // torso = car front standing up
   const bc=enr?'#7f1010':'#1e3a5f',bc2=enr?'#3a0606':'#0d1b2a';
   g.fillStyle=metal(g,-220,-110,hexC(bc,.25),bc,bc2);rr(g,-52,-222,104,116,16);g.fill();
   g.fillStyle='rgba(255,255,255,.12)';rr(g,-48,-218,26,108,12);g.fill();
   // windscreen as brow
   g.fillStyle='#0b1117';rr(g,-40,-218,80,18,6);g.fill();g.fillStyle='rgba(120,200,255,.25)';g.fillRect(-36,-216,24,4);
   // headlight eyes
   const ec=enr?'#ff1744':'#ffe066';for(const x of[-26,26]){g.fillStyle='#263238';rr(g,x-15,-196,30,16,7);g.fill();const eg=g.createRadialGradient(x,-188,1,x,-188,14);eg.addColorStop(0,'#fff');eg.addColorStop(.5,ec);eg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=eg;ell(g,x,-188,13,7);
     g.globalAlpha=GA*(.3+.15*Math.sin(t*5));g.fillStyle=ec;ell(g,x,-188,26,13);g.globalAlpha=GA;}
   // engine heart
   const hp=.6+.4*Math.sin(t*(enr?9:5));const hg=g.createRadialGradient(0,-150,2,0,-150,30);hg.addColorStop(0,'#fff8e1');hg.addColorStop(.35,enr?'#ff5252':'#ffab00');hg.addColorStop(1,'rgba(255,80,0,0)');
   g.fillStyle='#111';rr(g,-22,-170,44,38,6);g.fill();g.globalAlpha=hp*GA;g.fillStyle=hg;circ(g,0,-151,30);g.globalAlpha=GA;
   g.strokeStyle='#546e7a';g.lineWidth=3;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-20+k*13,-170);g.lineTo(-20+k*13,-132);g.stroke();}
   // grill mouth with teeth
   const mo=u.st==='laser'?8:u.st==='atk'?Math.sin(u.ap*Math.PI)*6:Math.sin(t*2)*1.5;
   g.fillStyle='#0b0b0b';rr(g,-34,-128,68,14+mo,4);g.fill();g.fillStyle=metal(g,-128,-110,'#ffffff','#b0bec5','#607d8b');for(let k=0;k<8;k++){g.beginPath();g.moveTo(-32+k*8.5,-128);g.lineTo(-28+k*8.5,-120);g.lineTo(-24+k*8.5,-128);g.fill();g.beginPath();g.moveTo(-32+k*8.5,-114+mo);g.lineTo(-28+k*8.5,-121+mo);g.lineTo(-24+k*8.5,-114+mo);g.fill();}
   g.fillStyle='#cfd8dc';rr(g,-50,-112,100,8,3);g.fill();g.fillStyle='#ffca28';g.fillRect(-14,-112,28,8);g.fillStyle='#111';g.fillRect(-10,-109,20,2);
   arm(armF,58,0);}
};
// ---- new monsters (v13) ----
Object.assign(MDRAW,{
 battery(g,u,t){const ph=u.wph,walk=u.st==='walk';const by=walk?-Math.abs(Math.sin(ph))*2:Math.sin(t*2+u.k)*1;let arm=Math.sin(ph)*.3;
   if(u.st==='atk'||u.st==='pound'){const p=u.ap;arm=p<.5?lerp(0,-2.2,p/.5):p<.65?lerp(-2.2,1,(p-.5)/.15):lerp(1,0,(p-.65)/.35);}
   g.translate(0,by);
   for(const s of[-1,1]){const a=walk?Math.sin(ph+(s>0?0:3))*.35:0;g.save();g.translate(s*9,-22);g.rotate(a);g.fillStyle='#263238';rr(g,-5,0,10,18,4);g.fill();g.fillStyle='#111';rr(g,-8,16,16,6,3);g.fill();g.restore();}
   const cable=(col,x,a,back)=>{g.save();g.translate(x,-48);g.rotate(a);g.strokeStyle=back?hexC(col,-.35):col;g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,10,4,26);g.stroke();
     g.translate(4,28);g.fillStyle=back?'#8d6e00':'#ffca28';g.save();g.rotate(-.3);rr(g,-6,-3,12,6,2);g.fill();g.restore();g.save();g.rotate(.4);rr(g,-6,0,12,5,2);g.fill();g.restore();g.restore();};
   cable('#d32f2f',-14,-arm*.7-.2,1);
   g.fillStyle=metal(g,-62,-22,'#455a64','#263238','#11181c');rr(g,-19,-62,38,40,5);g.fill();
   g.fillStyle='#1b5e20';rr(g,-19,-62,38,8,4);g.fill();g.fillStyle='#76ff03';g.fillRect(-16,-51,32,2);
   g.fillStyle='rgba(255,255,255,.12)';rr(g,-17,-60,8,36,4);g.fill();
   g.fillStyle='#b71c1c';g.fillRect(-14,-68,8,7);g.fillStyle='#212121';g.fillRect(6,-68,8,7);g.fillStyle='#fff';g.font='900 7px Game,system-ui';g.textAlign='center';g.fillText('+',-10,-62.5);g.fillText('−',10,-62.5);
   if((t*7+u.k|0)%4===0){g.strokeStyle='#b2ff59';g.lineWidth=1.5;g.beginPath();g.moveTo(-10,-68);for(let k=1;k<5;k++)g.lineTo(-10+k*5,-72+rnd(-4,4));g.stroke();}
   eye(g,4,-40,3.2,'#76ff03',t,u.k);eye(g,12,-40,2.6,'#76ff03',t,u.k+1);
   g.fillStyle='#0b0b0b';g.fillRect(2,-32,14,3);g.fillStyle='#b2ff59';for(let k=0;k<3;k++)g.fillRect(3+k*4.5,-32,2,2);
   cable('#212121',16,arm+.2,0);},
 canister(g,u,t){const ph=u.wph,walk=u.st==='walk',lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*5:0;const by=walk?-Math.abs(Math.sin(ph))*2:0;
   for(const s of[-1,1]){const a=walk?Math.sin(ph+(s>0?0:3))*4:0;g.strokeStyle='#5d4037';g.lineWidth=3;g.beginPath();g.moveTo(s*6,-10+by);g.lineTo(s*6+a,0);g.stroke();g.fillStyle='#212121';ell(g,s*6+a+2,0,4,2);}
   g.translate(lunge,by);
   g.fillStyle=metal(g,-44,-10,'#ff5252','#c62828','#6d0f0f');rr(g,-13,-44,26,34,4);g.fill();
   g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;g.beginPath();g.moveTo(-13,-44);g.lineTo(13,-10);g.moveTo(13,-44);g.lineTo(-13,-10);g.stroke();
   g.fillStyle='#8e1a1a';rr(g,-11,-50,14,7,3);g.fill();g.fillStyle='#000';rr(g,-8,-49,8,4,2);g.fill();
   g.save();g.translate(9,-44);g.rotate(-.7+(u.st==='atk'?-.4*Math.sin(u.ap*Math.PI):0));g.fillStyle='#9e9e9e';g.fillRect(0,-3,14,6);g.fillStyle='#424242';g.fillRect(12,-4,4,8);
   g.fillStyle='rgba(118,255,3,'+(.5+.4*Math.sin(t*9+u.k))+')';circ(g,18,0,2.4);g.restore();
   g.fillStyle='#fff8e1';rr(g,-9,-30,18,10,2);g.fill();g.fillStyle='#ff6d00';g.beginPath();g.moveTo(0,-29);g.quadraticCurveTo(5,-24,0,-21);g.quadraticCurveTo(-5,-24,0,-29);g.fill();
   eye(g,2,-37,2.4,'#ffea00',t,u.k);eye(g,8,-37,2,'#ffea00',t,u.k+1);},
 wiper(g,u,t){const ph=u.wph,walk=u.st==='walk';const p=u.st==='atk'?u.ap:0;const sw=u.st==='atk'?Math.sin(p*Math.PI*2)*1.4:Math.sin(t*3+u.k)*.15;
   for(let k=0;k<4;k++){const fx=-12+k*8,a=walk?Math.sin(ph+k*1.5)*4:0;g.strokeStyle='#37474f';g.lineWidth=2.2;g.beginPath();g.moveTo(fx*.5,-20);g.lineTo(fx+a,-10);g.lineTo(fx+a+(k<2?-3:3),0);g.stroke();}
   g.fillStyle=metal(g,-30,-14,'#455a64','#263238','#101417');ell(g,-8,-22,14,7);g.fillStyle='#ffca28';g.fillRect(-18,-24,18,2);
   g.fillStyle='#37474f';g.save();g.translate(4,-26);g.rotate(-.9);rr(g,-3,-18,6,20,3);g.fill();g.restore();
   const hx=14,hy=-44;g.fillStyle=metal(g,hy-8,hy+8,'#b0bec5','#607d8b','#263238');circ(g,hx,hy,8);g.fillStyle='#212121';circ(g,hx-6,hy,3.5);
   eye(g,hx+3,hy-2,2.2,'#00e5ff',t,u.k);eye(g,hx+7,hy+1,1.7,'#00e5ff',t,u.k+1);
   g.strokeStyle='#8d6e63';g.lineWidth=1.2;g.beginPath();g.moveTo(hx-2,hy-7);g.lineTo(hx-8,hy-16);g.moveTo(hx+2,hy-7);g.lineTo(hx+4,hy-17);g.stroke();
   for(const s of[0,1]){g.save();g.translate(8+s*4,-36);g.rotate(-1.2+sw*(s?1:-1)*.8+(s?.3:0));g.fillStyle='#9e9e9e';g.fillRect(0,-1.5,22,3);g.translate(22,0);g.rotate(.9);
     g.fillStyle='#111';rr(g,-2,-2,30,4,2);g.fill();g.fillStyle='#424242';for(let q=0;q<5;q++)g.fillRect(2+q*6,-3,2,6);g.restore();}},
 hubcap(g,u,t){const hov=Math.sin(t*4+u.k)*3,lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*10:0;g.translate(lunge,-30+hov);
   const sp=t*(u.st==='walk'||u.charge?18:9);g.save();g.rotate(sp);g.fillStyle='#455a64';g.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU,r=i%2?17:21;g.lineTo(Math.cos(a)*r,Math.sin(a)*r*.92);}g.closePath();g.fill();
   g.fillStyle=metal(g,-17,17,'#ffffff','#b0bec5','#455a64');circ(g,0,0,16);g.fillStyle='#78909c';for(let i=0;i<6;i++){g.save();g.rotate(i/6*TAU);rr(g,4,-2.5,10,5,2);g.fill();g.restore();}g.restore();
   g.fillStyle='rgba(255,255,255,.35)';ell(g,-5,-7,6,3);g.fillStyle='#212121';circ(g,0,0,6);eye(g,0,0,3.4,u.st==='atk'?'#ff1744':'#ff6d00',t,u.k);
   g.globalAlpha=GA*.25;g.strokeStyle='#cfd8dc';g.lineWidth=2;g.beginPath();g.arc(0,0,24,sp%TAU,sp%TAU+1.2);g.stroke();g.globalAlpha=GA;},
 horn(g,u,t){const ph=u.wph,walk=u.st==='walk',blow=u.st==='atk'?Math.sin(u.ap*Math.PI):0;const by=walk?-Math.abs(Math.sin(ph))*2:0;
   for(const s of[-1,1]){const a=walk?Math.sin(ph+(s>0?0:3))*4:0;g.strokeStyle='#424242';g.lineWidth=3.5;g.beginPath();g.moveTo(s*7-4,-14+by);g.lineTo(s*7-4+a,0);g.stroke();g.fillStyle='#212121';ell(g,s*7-2+a,0,5,2.2);}
   g.translate(0,by);
   g.fillStyle=metal(g,-40,-12,'#ffe082','#ffa000','#8d5000');circ(g,-6,-28,15);g.fillStyle='rgba(0,0,0,.25)';circ(g,-6,-28,8);g.fillStyle='#5d4037';circ(g,-6,-28,4);
   g.save();g.translate(6,-32);g.scale(1+blow*.12,1+blow*.12);g.fillStyle=metal(g,-14,14,'#fff8e1','#ffca28','#a06a00');g.beginPath();g.moveTo(0,-5);g.lineTo(18,-15);g.quadraticCurveTo(24,0,18,15);g.lineTo(0,5);g.closePath();g.fill();
   g.fillStyle='#3e2723';ell(g,19,0,4,13);g.restore();
   eye(g,-10,-34,2.6,'#ff1744',t,u.k);eye(g,-3,-36,2.2,'#ff1744',t,u.k+1);
   if(blow>.2){g.strokeStyle='rgba(255,240,180,'+blow*.7+')';g.lineWidth=2;for(let k=0;k<3;k++){g.beginPath();g.arc(30,-32,8+k*7+blow*6,-.7,.7);g.stroke();}}},
 turbo(g,u,t){const ph=u.wph,walk=u.st==='walk',lunge=u.st==='atk'?Math.sin(u.ap*Math.PI)*10:0;const by=walk?-Math.abs(Math.sin(ph*1.2))*3:0;g.translate(lunge,by);
   for(let k=0;k<4;k++){const fx=k<2?12-k*5:-10-(k-2)*5,a=walk?Math.sin(ph*1.2+k*1.6)*6:0;g.strokeStyle=metal(g,-20,0,'#cfd8dc','#90a4ae','#455a64');g.lineWidth=3.5;g.beginPath();g.moveTo(fx,-18);g.lineTo(fx+a,-6);g.lineTo(fx+a+2,0);g.stroke();}
   g.strokeStyle='#757575';g.lineWidth=4;g.beginPath();g.moveTo(-18,-24);g.quadraticCurveTo(-30,-30,-32,-40+Math.sin(t*8)*3);g.stroke();if((t*10+u.k|0)%3===0){g.fillStyle='rgba(90,90,90,.4)';circ(g,-33,-45,4);}
   g.fillStyle=metal(g,-32,-14,'#b0bec5','#607d8b','#263238');rr(g,-20,-32,30,16,7);g.fill();
   g.fillStyle=metal(g,-40,-14,'#eceff1','#9ea7ad','#546e7a');circ(g,14,-30,13);g.fillStyle='#37474f';circ(g,14,-30,9);
   g.save();g.translate(14,-30);g.rotate(t*(walk?25:10));g.fillStyle='#cfd8dc';for(let i=0;i<7;i++){g.rotate(TAU/7);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(5,-3,8,1);g.lineTo(2,2);g.fill();}g.restore();
   eye(g,14,-30,2.6,'#ff6d00',t,u.k);
   g.fillStyle='#212121';g.beginPath();g.moveTo(20,-20);g.lineTo(30,-18+(u.st==='atk'?4*Math.sin(u.ap*Math.PI):0));g.lineTo(20,-16);g.fill();
   g.fillStyle='#eceff1';for(let k=0;k<3;k++){g.beginPath();g.moveTo(21+k*3,-20);g.lineTo(22.5+k*3,-17.5);g.lineTo(24+k*3,-20);g.fill();}},
 gearbox(g,u,t){MDRAW.brute(g,u,t,{a:'#6d4c41',b:'#3e2723',c:'#a1887f',e:'#ffab00'});
   g.save();
   for(const [x,y,r,s] of[[-6,-60,9,1],[8,-50,6,-1.4]]){g.save();g.translate(x,y);g.rotate(t*2*s);g.fillStyle='#ffca28';g.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,q=i%2?r:r*1.3;g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.fill();g.fillStyle='#5d4037';circ(g,0,0,r*.35);g.restore();}
   g.strokeStyle='#bdbdbd';g.lineWidth=3;g.beginPath();g.moveTo(1,-98);g.lineTo(-4,-114);g.stroke();g.fillStyle='#212121';circ(g,-4,-117,5);g.restore();},
 bat(g,u,t){const hov=Math.sin(t*5+u.k)*4,fl=Math.sin(t*16+u.k);g.translate(0,-44+hov);
   for(const s of[-1,1]){g.save();g.scale(1,1);g.rotate(s*(.2+fl*.5));g.fillStyle=s<0?'#455a64':'#607d8b';g.beginPath();g.moveTo(0,0);g.lineTo(s*8,-14);g.lineTo(s*24,-10+fl*4);g.lineTo(s*20,-2);g.lineTo(s*14,2);g.lineTo(s*8,0);g.closePath();g.fill();
     g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.beginPath();g.moveTo(s*8,-14);g.lineTo(s*14,2);g.moveTo(s*24,-10+fl*4);g.lineTo(s*10,0);g.stroke();g.restore();}
   g.fillStyle=metal(g,-10,10,'#cfd8dc','#78909c','#37474f');ell(g,0,0,9,8);g.fillStyle='#263238';ell(g,9,1,5,4);
   const lit=u.st==='atk';g.fillStyle=lit?'#ffea00':'#ff6d00';circ(g,10,1,2.5);if(lit){g.globalAlpha=GA*.4;circ(g,12,1,7);g.globalAlpha=GA;}
   eye(g,2,-3,2,'#ff1744',t,u.k);eye(g,6,-4,1.6,'#ff1744',t,u.k+1);
   g.fillStyle='#37474f';g.beginPath();g.moveTo(-4,-7);g.lineTo(-2,-14);g.lineTo(0,-7);g.fill();g.beginPath();g.moveTo(2,-7);g.lineTo(5,-13);g.lineTo(6,-6);g.fill();},
 // ---- chapter bosses ----
 tanker(g,u,t){const enr=u.enr,ph=t*1.6;let armF=.2+Math.sin(ph)*.06,armB=-.2,lean=0;
   if(u.st==='atk'||u.st==='pound'){const p=u.ap;armF=p<.5?lerp(.2,-2.3,p/.5):p<.65?lerp(-2.3,1.1,(p-.5)/.15):lerp(1.1,.2,(p-.65)/.35);lean=p<.5?-.07:p<.7?.1:0;}
   if(u.st==='laser'){armF=-1.2;armB=-1;}
   g.translate(0,Math.sin(ph)*2);g.rotate(lean);
   for(const x of[-34,34]){g.fillStyle='#151515';for(let k=0;k<2;k++){circ(g,x,-16-k*30,17);g.fillStyle='#2b2b2b';circ(g,x,-16-k*30,11);g.fillStyle=metal(g,-8,8,'#eceff1','#9ea7ad','#455a64');circ(g,x,-16-k*30,6);g.fillStyle='#151515';}
     g.fillStyle='#37474f';rr(g,x-8,-70,16,40,4);g.fill();}
   const hose=(a,x,back)=>{g.save();g.translate(x,-150);g.rotate(a);g.strokeStyle=back?'#1b5e20':'#2e7d32';g.lineWidth=14;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(20,30,-10,60,6,90);g.stroke();
     g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=14;g.setLineDash([3,6]);g.stroke();g.setLineDash([]);g.translate(6,92);g.fillStyle=metal(g,-10,30,'#eceff1','#9ea7ad','#455a64');rr(g,-9,0,18,30,4);g.fill();
     g.fillStyle='#212121';rr(g,-6,26,12,8,2);g.fill();if(!back){g.fillStyle='rgba(118,255,3,'+(.5+.4*Math.sin(t*8))+')';circ(g,0,36,5);}g.restore();};
   hose(armB,-58,1);
   const tc=enr?'#9e1b1b':'#b0bec5';g.fillStyle=metal(g,-200,-80,hexC(tc,.3),tc,hexC(tc,-.5));rr(g,-62,-200,124,124,58);g.fill();
   g.fillStyle='rgba(0,0,0,.25)';for(const y of[-170,-110])g.fillRect(-60,y,120,5);
   g.fillStyle='#0b1a06';rr(g,-34,-160,68,42,10);g.fill();const lv=.55+.1*Math.sin(t*2);g.fillStyle=enr?'#ff1744':'#76ff03';g.globalAlpha=GA*.85;rr(g,-32,-160+42*(1-lv),64,42*lv,9);g.fill();
   g.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<4;k++){const p=(t*.6+k*.27)%1;circ(g,-24+k*16,-122-p*36,2.2+k%2);}g.globalAlpha=GA;
   g.fillStyle='#ffca28';g.beginPath();g.moveTo(0,-100);g.lineTo(9,-86);g.lineTo(-9,-86);g.fill();g.fillStyle='#000';g.font='900 10px Game,system-ui';g.textAlign='center';g.fillText('!',0,-88);
   g.fillStyle=metal(g,-250,-196,'#ffffff','#c8e6c9','#4e7a3a');rr(g,-40,-250,80,58,12);g.fill();
   g.fillStyle='#0b1117';rr(g,-34,-244,68,22,6);g.fill();const ec=enr?'#ff1744':'#c6ff00';
   for(const x of[-18,18]){const eg=g.createRadialGradient(x,-233,1,x,-233,12);eg.addColorStop(0,'#fff');eg.addColorStop(.5,ec);eg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=eg;ell(g,x,-233,12,7);}
   const mo=u.st==='laser'?8:u.st==='atk'?Math.sin(u.ap*Math.PI)*5:1;g.fillStyle='#111';rr(g,-28,-216,56,12+mo,3);g.fill();g.fillStyle='#cfd8dc';for(let k=0;k<7;k++)g.fillRect(-26+k*8,-216,4,10+mo);
   g.fillStyle='#ffab00';circ(g,-30,-252,4);circ(g,30,-252,4);
   hose(armF,58,0);},
 plow(g,u,t){const enr=u.enr,ph=t*1.5;let armF=.1+Math.sin(ph)*.05,lean=0;
   if(u.st==='atk'||u.st==='pound'){const p=u.ap;armF=p<.5?lerp(.1,-2.2,p/.5):p<.65?lerp(-2.2,1,(p-.5)/.15):lerp(1,.1,(p-.65)/.35);lean=p<.5?-.07:p<.7?.1:0;}
   g.translate(0,Math.sin(ph)*1.5);g.rotate(lean);
   for(const x of[-34,30]){g.fillStyle='#1a1a1a';rr(g,x-24,-30,48,30,14);g.fill();g.fillStyle='#333';for(let k=0;k<7;k++)g.fillRect(x-22+k*7,-30,3,30);g.fillStyle='#455a64';circ(g,x-12,-15,7);circ(g,x+12,-15,7);}
   const bc=enr?'#c62828':'#ff8f00';g.fillStyle=metal(g,-180,-30,hexC(bc,.3),bc,hexC(bc,-.5));rr(g,-50,-170,100,140,10);g.fill();
   g.fillStyle='rgba(255,255,255,.15)';rr(g,-46,-166,22,132,8);g.fill();g.fillStyle='#212121';for(let k=0;k<4;k++)g.fillRect(-40+k*22,-60,14,24);
   g.fillStyle=metal(g,-250,-170,'#ffe0b2',hexC(bc,.1),hexC(bc,-.4));rr(g,-38,-240,76,72,10);g.fill();
   g.fillStyle='#0b1117';rr(g,-32,-232,64,30,6);g.fill();g.fillStyle='rgba(160,220,255,.35)';g.fillRect(-28,-229,20,6);
   const ec=enr?'#ff1744':'#80d8ff';for(const x of[-16,16]){const eg=g.createRadialGradient(x,-217,1,x,-217,12);eg.addColorStop(0,'#fff');eg.addColorStop(.5,ec);eg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=eg;ell(g,x,-217,11,7);}
   const bl=Math.sin(t*8)>0;g.fillStyle=bl?'#ffab00':'#8d5000';rr(g,-10,-250,20,10,4);g.fill();if(bl){g.globalAlpha=GA*.35;g.fillStyle='#ffab00';circ(g,0,-246,22);g.globalAlpha=GA;}
   g.fillStyle='#e3f2fd';for(let k=0;k<6;k++)ell(g,-40+k*16,-240,9,4);
   g.save();g.translate(44,-90);g.rotate(armF*.35);
   g.fillStyle=metal(g,-60,60,'#eceff1','#90a4ae','#37474f');g.beginPath();g.moveTo(0,-70);g.quadraticCurveTo(44,-10,10,74);g.lineTo(26,78);g.quadraticCurveTo(64,-10,14,-78);g.closePath();g.fill();
   g.fillStyle='#ffca28';for(let k=0;k<5;k++){g.save();g.translate(14+Math.sin(k*.7)*16,-56+k*28);g.rotate(.6);g.fillRect(-2,-8,4,16);g.restore();}
   g.fillStyle='#fff';for(let k=0;k<6;k++)ell(g,28+Math.sin(k)*10,-60+k*24,6,3);
   const mo=u.st==='laser'?.25:0;g.restore();
   if(u.st==='laser'){g.fillStyle='rgba(128,216,255,.4)';circ(g,0,-217,30);}},
 wyrm(g,u,t){const enr=u.enr,ph=t*1.8;const segs=11;let hx=0,hy=0;const lunge=u.st==='atk'||u.st==='pound'?Math.sin(u.ap*Math.PI):0;
   const pts=[];for(let i=0;i<segs;i++){const k=i/(segs-1);const x=-70+k*100+Math.sin(ph+k*4)*10+lunge*k*30,y=-10-k*200+Math.sin(ph*1.2+k*5)*8*k-lunge*k*20;pts.push([x,y]);}
   for(let i=0;i<segs-1;i++){const [x,y]=pts[i];const r=26-i*1.3;g.fillStyle=metal(g,y-r,y+r,'#eceff1','#9ea7ad','#37474f');circ(g,x,y,r);g.fillStyle=enr?'#ff1744':(i%2?'#ff4fd8':'#00e5ff');g.globalAlpha=GA*.85;g.fillRect(x-r,y-2,r*2,4);g.globalAlpha=GA;
     g.fillStyle='#212121';g.beginPath();g.moveTo(x-6,y-r+2);g.lineTo(x,y-r-12);g.lineTo(x+6,y-r+2);g.fill();}
   for(const s of[-1,1]){const [x,y]=pts[6];g.save();g.translate(x,y);g.rotate(s*.5+Math.sin(ph*2)*.2*s);g.fillStyle='rgba(255,79,216,.35)';g.beginPath();g.moveTo(0,0);g.lineTo(s*60,-60);g.lineTo(s*80,-20);g.lineTo(s*50,10);g.closePath();g.fill();
     g.strokeStyle='#9ea7ad';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(s*60,-60);g.lineTo(s*80,-20);g.moveTo(0,0);g.lineTo(s*50,10);g.stroke();g.restore();}
   [hx,hy]=pts[segs-1];g.save();g.translate(hx,hy);
   g.fillStyle=metal(g,-30,30,'#ffffff','#b0bec5','#455a64');circ(g,0,0,30);g.fillStyle='#263238';circ(g,0,0,22);
   g.save();g.rotate(t*(enr?20:10));g.fillStyle='#cfd8dc';for(let i=0;i<9;i++){g.rotate(TAU/9);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(9,-6,16,2);g.lineTo(4,4);g.fill();}g.restore();
   const mo=u.st==='laser'?16:lunge*10;g.fillStyle='#111';g.beginPath();g.moveTo(16,6);g.lineTo(52,0+mo*.3);g.lineTo(18,18+mo);g.closePath();g.fill();g.fillStyle='#eceff1';for(let k=0;k<4;k++){g.beginPath();g.moveTo(20+k*8,6);g.lineTo(23+k*8,12);g.lineTo(26+k*8,5);g.fill();}
   const ec=enr?'#ff1744':'#ff4fd8';const eg=g.createRadialGradient(10,-12,1,10,-12,14);eg.addColorStop(0,'#fff');eg.addColorStop(.4,ec);eg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=eg;circ(g,10,-12,14);
   g.strokeStyle='#9ea7ad';g.lineWidth=5;g.beginPath();g.moveTo(-10,-26);g.quadraticCurveTo(-26,-50,-6,-60);g.moveTo(8,-28);g.quadraticCurveTo(4,-56,24,-62);g.stroke();
   if(u.st==='laser'){g.fillStyle='rgba(255,79,216,.5)';circ(g,50,4,12);}g.restore();},
 omega(g,u,t){const enr=u.enr,ph=t*(enr?9:6);let armF=.2,armB=-.2,lean=0;
   if(u.st==='atk'||u.st==='pound'){const p=u.ap;armF=p<.5?lerp(.2,-2.4,p/.5):p<.65?lerp(-2.4,1.1,(p-.5)/.15):lerp(1.1,.2,(p-.65)/.35);lean=p<.5?-.07:p<.7?.1:0;}
   if(u.st==='laser'){armF=-.7;armB=-.9;}
   g.translate(0,Math.sin(t*1.5)*2);g.rotate(lean);
   for(const x of[-34,34]){g.fillStyle='#212121';rr(g,x-22,-16,44,16,6);g.fill();g.fillStyle=metal(g,-80,-14,'#cfd8dc','#78909c','#37474f');g.fillRect(x-8,-80,16,66);g.fillStyle='#ff6d00';g.fillRect(x-8,-60,16,3);}
   const hdr=(a,x,back)=>{g.save();g.translate(x,-160);g.rotate(a);g.strokeStyle=back?'#6d4c41':'#a1887f';g.lineWidth=8;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-9+k*6,0);g.quadraticCurveTo(-14+k*6,40,0,80);g.stroke();}
     g.translate(0,84);g.fillStyle='#151515';circ(g,0,0,22);g.fillStyle=metal(g,-14,14,'#ffe082','#ffa000','#6d4000');circ(g,0,0,14);
     const fh=10+Math.sin(t*15+x)*5+(enr?10:0);g.fillStyle=enr?'#ff1744':'#ff6d00';g.beginPath();g.moveTo(-8,14);g.quadraticCurveTo(0,14+fh*2,8,14);g.fill();g.restore();};
   hdr(armB,-62,1);
   const bc=enr?'#4a0d0d':'#3a3f44';g.fillStyle=metal(g,-200,-80,hexC(bc,.35),bc,hexC(bc,-.5));rr(g,-58,-200,116,120,12);g.fill();
   g.fillStyle='rgba(255,255,255,.1)';rr(g,-54,-196,26,112,10);g.fill();
   for(const s of[-1,1]){g.save();g.translate(s*30,-200);g.rotate(s*.45);g.fillStyle=metal(g,-60,0,'#ef5350','#b71c1c','#4a0000');rr(g,-26,-56,52,56,8);g.fill();
     for(let k=0;k<4;k++){const py=-Math.abs(Math.sin(ph+k*1.57+(s>0?.8:0)))*14;g.fillStyle='#9e9e9e';g.fillRect(-21+k*12,-70+py,8,18);g.fillStyle='#e0e0e0';rr(g,-23+k*12,-78+py,12,9,2);g.fill();}g.restore();}
   g.fillStyle='#111';circ(g,0,-140,34);g.save();g.translate(0,-140);g.rotate(t*(enr?6:3));g.fillStyle='#455a64';circ(g,0,0,28);g.fillStyle='#212121';for(let k=0;k<6;k++){g.rotate(TAU/6);circ(g,16,0,5);}g.restore();
   const ec=enr?'#ff1744':'#ffea00';for(const x of[-14,14]){const eg=g.createRadialGradient(x,-146,1,x,-146,12);eg.addColorStop(0,'#fff');eg.addColorStop(.45,ec);eg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=eg;ell(g,x,-146,11,8);}
   const mo=u.st==='laser'?8:u.st==='atk'?Math.sin(u.ap*Math.PI)*5:1;g.fillStyle='#1a0000';rr(g,-20,-128,40,8+mo,3);g.fill();const hg=g.createRadialGradient(0,-124,1,0,-124,18);hg.addColorStop(0,'#fff8e1');hg.addColorStop(.5,'#ff6d00');hg.addColorStop(1,'rgba(255,60,0,0)');g.globalAlpha=GA*(.6+.4*Math.sin(t*7));g.fillStyle=hg;circ(g,0,-124,18);g.globalAlpha=GA;
   g.save();g.scale(u.face||1,1);g.fillStyle='#ffca28';g.font='900 13px Game,system-ui';g.textAlign='center';g.fillText('V8',0,-96);g.restore();
   hdr(armF,62,0);}
});
const FILT=typeof CanvasRenderingContext2D!=='undefined'&&'filter' in CanvasRenderingContext2D.prototype;
// v16-345 (Marius: 'monsters sometimes big, sometimes small when they attack'): the old atlases had idle/hurt/death rows 15-25% bigger than walk/attack/skill → per-row scale (tools/mon_rowk.py)
const MROWK={"cbrute":[0.865,1.0,1.0,1.0,0.85,0.883],"crawler":[0.906,1.0,1.0,1.0,1.0,0.917],"esnake":[0.882,1.0,1.0,1.0,0.888,0.861],"hound":[0.828,1.0,1.0,1.0,0.895,0.844],"jtitan":[0.84,1.0,1.0,1.0,1.0,0.903],"ndragon":[0.768,1.0,1.0,1.0,0.826,0.81],"pimp":[0.834,1.0,1.0,1.0,0.869,0.898],"rat":[0.803,1.0,1.0,1.0,0.862,0.93],"towking":[0.843,1.0,1.0,1.0,0.893,0.795],"wasp":[0.809,1.0,1.0,1.0,0.86,0.825],"gbattery":[0.862,1.0,1.0,1.0,0.892,0.786],"gdrone":[0.874,1.0,1.0,1.0,0.871,0.777],"gcan":[0.926,1.0,1.0,1.0,1.0,0.765],"gmantis":[0.819,1.0,1.0,1.0,0.75,0.844],"gsaw":[0.89,1.0,1.0,1.0,0.862,0.888],"ggolem":[0.876,1.0,1.0,1.0,0.863,0.8],"gtanker":[0.843,1.0,1.0,1.0,0.75,0.815],"gbat":[0.806,1.0,1.0,1.0,0.771,0.75],"ghorn":[0.795,1.0,1.0,1.0,0.761,0.75],"gomega":[0.873,1.0,1.0,1.0,0.802,0.861],"bdozer":[0.774,1.0,1.0,1.0,0.75,0.766],"bhydra":[0.819,1.0,1.0,1.0,0.75,0.841],"bkraken":[0.79,1.0,1.0,1.0,0.75,0.764],"bmixer":[0.903,1.0,1.0,1.0,0.799,0.854]};
// v16-471 „60 fps” MONȘTRI + BOSSI (Marius 6 dec): cadre intermediare optical flow (tools/mon60.py → img/mon/<id>_60.webp, _x60) – doar intermediarele, foaia veche rămâne. LOWRES = vechi.
const MON60=/*MON60*/{"bdozer":{"m":{"c":12,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,29,-1,-1,-1,-1,-1,30,-1,-1,-1,31,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,32,-1]],[1,[-1,-1,-1,-1]],[2,[-1,33,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"nhopper":{"m":{"c":25,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,16,17,-1,-1,-1,-1,18,19]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,20,-1]]]}},"golem2":{"m":{"c":20,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,24,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,25,-1,26,-1,27,-1,28,-1,29,-1]],[2,[-1,30,-1,31,-1,32,-1,33,-1,34,-1,35]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"jtitan":{"m":{"c":14,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,-1,-1,-1,18,19,-1,20,21,-1,22,23,-1,24,25]],[2,[-1,26,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"cbrute":{"m":{"c":14,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,-1,-1,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,24,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,25,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"crawler":{"m":{"c":20,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,29,-1]],[2,[-1,30,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,31,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"esnake":{"m":{"c":17,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,29,-1,-1,-1,-1,-1,-1,-1,30,-1,31,-1]],[2,[-1,32,-1,33,-1,-1,-1,34,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,35,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"hound":{"m":{"c":16,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"ndragon":{"m":{"c":13,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1]],[2,[-1,29,-1,30,-1,-1,-1,-1,-1,-1,-1,-1,-1,31,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"pimp":{"m":{"c":17,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,-1,-1,-1,-1,-1,-1,-1,-1,29,-1,30,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"rat":{"m":{"c":18,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,-1,-1,-1,-1,-1,-1,-1,-1,29,-1,30,-1]],[2,[-1,-1,-1,31,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"towking":{"m":{"c":14,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"wasp":{"m":{"c":15,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gbattery":{"m":{"c":16,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,28,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gdrone":{"m":{"c":17,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,29,-1,30,-1,31,-1,32,-1,33,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,34,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,35,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gcan":{"m":{"c":12,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1,-1,-1,29,-1]],[2,[-1,30,-1,-1,-1,-1,-1,-1,-1,31,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,32,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gmantis":{"m":{"c":14,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,26,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gsaw":{"m":{"c":18,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"ggolem":{"m":{"c":15,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,28,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gtanker":{"m":{"c":11,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,29,-1,30,-1,31,-1,32,-1,33,-1,34,-1]],[2,[-1,35,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,36,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gbat":{"m":{"c":16,"r":[[3,[-1,0,1,-1,2,3,-1,-1,-1,-1,4,5,-1,6,7,-1,8,9]],[3,[-1,10,11,-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25]],[2,[-1,26,-1,27,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1]],[2,[-1,29,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,30,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"ghorn":{"m":{"c":18,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,29,-1,30,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"gomega":{"m":{"c":12,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,28,-1,29,-1,30,-1,31,-1,32,-1,33,-1,-1,-1]],[2,[-1,34,-1,35,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,36,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"ncrab":{"m":{"c":23,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,32,-1]]]}},"nscorp":{"m":{"c":23,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,32,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,33,-1]]]}},"ngoblin":{"m":{"c":25,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,32,-1,33,-1,-1,-1,-1,-1,34,-1,35,-1,36,-1]]]}},"nmoth":{"m":{"c":23,"r":[[3,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9]],[3,[-1,10,11,-1,-1,-1,-1,12,13,-1,-1,-1,-1,14,15,-1,16,17,-1,18,19,-1,20,21]],[2,[-1,22,-1,23,-1,24,-1,-1,-1,-1,-1,25,-1,-1,-1]]]}},"gspark":{"m":{"c":20,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,-1,-1]],[2,[-1,30,-1,31,-1,32,-1,33,-1,34,-1,35,-1,-1,-1]],[2,[-1,36,-1,37,-1,38,-1,39,-1,40,-1,41,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,42,-1,43,-1,44,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,45,-1,46,-1,47,-1,48,-1,49,-1,50,-1]]]}},"gbrake":{"m":{"c":19,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,32,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,33,-1,34,-1]],[2,[-1,35,-1,-1,-1,-1,-1,36,-1,37,-1,38,-1,39,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,40,-1,41,-1,42,-1]]]}},"gairbag":{"m":{"c":19,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,32,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,33,-1]],[2,[-1,34,-1,35,-1,36,-1,37,-1,38,-1,39,-1,40,-1]],[2,[-1,41,-1,42,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,43,-1,44,-1,45,-1,46,-1]]]}},"nmslug":{"m":{"c":18,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,32,-1,33,-1,34,-1,35,-1,-1,-1,36,-1,37,-1]]]}},"npbeetle":{"m":{"c":24,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,32,-1,33,-1,-1,-1,-1,-1,-1,-1,-1,-1,34,-1]]]}},"nwraptor":{"m":{"c":26,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,-1,-1,32,-1,-1,-1,-1,-1,33,-1,-1,-1,34,-1]]]}},"noslime":{"m":{"c":18,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,-1,-1,-1,22,23,-1,24,25,-1,26,27,-1,28,29]],[2,[-1,30,-1,-1,-1,31,-1,-1,-1,-1,-1,-1,-1,32,-1]]]}},"nrtoad":{"m":{"c":24,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,-1,-1,32,-1,33,-1,-1,-1,34,-1,35,-1,36,-1]]]}},"nghedge":{"m":{"c":24,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,32,-1]]]}},"nbrhino":{"m":{"c":24,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],[3,[-1,16,17,-1,18,19,-1,20,21,-1,-1,-1,-1,22,23,-1,24,25,-1,26,27,-1,28,29]],[2,[-1,-1,-1,30,-1,-1,-1,-1,-1,-1,-1,-1,-1,31,-1]]]}},"bhydra":{"m":{"c":13,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"bkraken":{"m":{"c":13,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"bmixer":{"m":{"c":13,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1,-1,-1,-1,-1]],[2,[-1,29,-1,30,-1,-1,-1,31,-1,32,-1,-1,-1,-1,-1]],[1,[-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"scrapzilla2":{"m":{"c":15,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,24,-1,-1,-1,25,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,26,-1,27,-1]],[2,[-1,28,-1,29,-1,30,-1,31,-1,32,-1,33]],[2,[-1,34,-1,-1,-1,35,-1,-1,-1,-1,-1]]]}},"crusher2":{"m":{"c":15,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23]],[2,[-1,-1,-1,-1,-1,24,-1,25,-1,-1,-1]],[2,[-1,26,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,27,-1,28,-1]],[2,[-1,29,-1,-1,-1,30,-1,-1,-1,-1,-1,-1]],[2,[-1,31,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"inferno2":{"m":{"c":15,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,24,-1,25,-1,-1,-1,26,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,27,-1,28,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,29,-1,30,-1,31,-1,-1,-1,-1,-1]]]}},"tow2":{"m":{"c":15,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,24,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,25,-1,-1,-1,26,-1,27,-1]],[2,[-1,28,-1,29,-1,30,-1,-1,-1,-1,-1,31]],[2,[-1,32,-1,33,-1,34,-1,-1,-1,35,-1]]]}},"rdA2":{"m":{"c":20,"r":[[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11]],[3,[-1,12,13,-1,14,15,-1,16,17,-1,18,19,-1,20,21,-1,22,23]],[2,[-1,-1,-1,24,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,25,-1,26,-1,-1,-1,27,-1]],[2,[-1,28,-1,29,-1,30,-1,31,-1,32,-1]],[2,[-1,33,-1,34,-1,35,-1,36,-1,37,-1,38]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]]]}},"rdB2":{"m":{"c":20,"r":[[3,[-1,0,1,-1,-1,-1,-1,2,3,-1,-1,-1,-1,4,5,-1,6,7]],[3,[-1,8,9,-1,10,11,-1,12,13,-1,-1,-1,-1,14,15,-1,16,17]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]],[2,[-1,-1,-1,-1,-1,18,-1,-1,-1,-1,-1]],[2,[-1,19,-1,20,-1,21,-1,-1,-1,22,-1,-1]],[2,[-1,-1,-1,-1,-1,23,-1,-1,-1,-1,-1]]]}},"jtitan_16":{"m":{"c":22,"r":[[2,[-1,0,-1,1,-1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,-1,4,-1,5,-1,6,-1,7,-1,8,-1]],[2,[-1,9,-1,10,-1,11,-1,12,-1,13,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,14,-1,15,-1]],[2,[-1,16,-1,17,-1,18,-1,19,-1,20,-1,21,-1,22,-1,23,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,24,-1]],[2,[-1,25,-1,26,-1,27,-1,28,-1,29,-1,-1,-1,-1,-1,30,-1,31,-1,32,-1,33,-1,34,-1,35,-1,36,-1,37,-1,38]]]}},"towking_16":{"m":{"c":19,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,-1,-1,5,-1,-1,-1,-1,-1,-1,-1,6,-1,7,-1,8,-1,9,-1,10,-1]],[2,[-1,11,-1,12,-1,13,-1,14,-1,15,-1,16,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,17,-1,18,-1]],[2,[-1,19,-1,20,-1,21,-1,22,-1,23,-1,24,-1,25,-1,26,-1,27,-1,28,-1,-1,-1,29,-1,-1,-1,30,-1,31,-1]],[2,[-1,32,-1,33,-1,34,-1,35,-1,36,-1,-1,-1,-1,-1,37,-1,38,-1,39,-1,40,-1,41,-1,42,-1,43,-1,44,-1,45]]]}},"ndragon_16":{"m":{"c":20,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,-1,-1,5,-1,-1,-1,-1,-1,-1,-1,6,-1,-1,-1,7,-1,8,-1,9,-1]],[2,[-1,10,-1,11,-1,12,-1,-1,-1,13,-1,14,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,15,-1]],[2,[-1,16,-1,17,-1,18,-1,19,-1,20,-1,-1,-1,-1,-1,21,-1,22,-1,23,-1,24,-1,25,-1,-1,-1,26,-1,27,-1]],[2,[-1,28,-1,29,-1,30,-1,-1,-1,-1,-1,-1,-1,-1,-1,31,-1,32,-1,33,-1,34,-1,35,-1,36,-1,37,-1,38,-1,39]]]}},"gomega_16":{"m":{"c":19,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,5,-1,6,-1,7,-1,8,-1,9,-1,10,-1,11,-1,12,-1,13,-1,14,-1]],[2,[-1,15,-1,16,-1,17,-1,18,-1,19,-1,20,-1,-1,-1,21,-1,22,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,23,-1]],[2,[-1,24,-1,25,-1,26,-1,27,-1,28,-1,29,-1,30,-1,31,-1,32,-1,33,-1,-1,-1,-1,-1,-1,-1,-1,-1,34,-1]],[2,[-1,35,-1,36,-1,37,-1,38,-1,39,-1,-1,-1,-1,-1,40,-1,41,-1,42,-1,43,-1,44,-1,45,-1,46,-1,47,-1,48]]]}},"gtanker_16":{"m":{"c":20,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,-1,-1,-1,-1,5,-1,6,-1,7,-1,8,-1,9,-1,10,-1,11,-1,12,-1]],[2,[-1,13,-1,14,-1,15,-1,16,-1,17,-1,18,-1,19,-1,20,-1,21,-1,22,-1,-1,-1,-1,-1,-1,-1,23,-1,24,-1]],[2,[-1,25,-1,26,-1,27,-1,28,-1,29,-1,30,-1,31,-1,32,-1,33,-1,34,-1,-1,-1,35,-1,-1,-1,-1,-1,36,-1]],[2,[-1,37,-1,38,-1,39,-1,40,-1,41,-1,-1,-1,-1,-1,42,-1,43,-1,44,-1,45,-1,46,-1,47,-1,48,-1,49,-1,50]]]}},"wasp_16":{"m":{"c":22,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,5,-1,-1,-1,6,-1,-1,-1,-1,-1,-1,-1,7,-1,8,-1,9,-1,10,-1]],[2,[-1,11,-1,12,-1,13,-1,14,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,15,-1,16,-1]]]}},"bdozer_16":{"m":{"c":21,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,5,-1,-1,-1,6,-1,7,-1,8,-1,9,-1,10,-1,11,-1,12,-1,13,-1]],[2,[-1,14,-1,15,-1,16,-1,17,-1,18,-1,-1,-1,-1,-1,19,-1,-1,-1,-1,-1,20,-1,21,-1,22,-1,23,-1,24,-1]]]}},"bhydra_16":{"m":{"c":21,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,-1,-1,-1,-1,-1,-1,5,-1,6,-1,7,-1,8,-1,9,-1,10,-1,11,-1]],[2,[-1,12,-1,13,-1,14,-1,15,-1,16,-1,17,-1,18,-1,19,-1,20,-1,-1,-1,21,-1,-1,-1,-1,-1,22,-1,23,-1]]]}},"bkraken_16":{"m":{"c":20,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,-1,-1,-1,-1,-1,-1,5,-1,6,-1,7,-1,8,-1,9,-1,10,-1,11,-1]],[2,[-1,12,-1,13,-1,14,-1,15,-1,16,-1,17,-1,18,-1,19,-1,-1,-1,-1,-1,20,-1,-1,-1,-1,-1,21,-1,22,-1]]]}},"bmixer_16":{"m":{"c":22,"r":[[2,[-1,0,-1,1,-1,2,-1,3,-1,4,-1,-1,-1,-1,-1,5,-1,-1,-1,6,-1,7,-1,8,-1,-1,-1,-1,-1,9,-1]],[2,[-1,10,-1,11,-1,12,-1,13,-1,14,-1,15,-1,16,-1,17,-1,18,-1,19,-1,-1,-1,20,-1,21,-1,-1,-1,22,-1]]]}}}/*END*/,MON60I={};let MQ=Math.floor;const MQ6=v=>Math.floor(v*6)/6;
// v16-512 „60 fps” pentru eroii NON-Mythic (Marius 7 dec: „bagă la toți eroii fps 60 cu ce ai”): cadre intermediare din planșele existente (tools/hero60.py → img/hero/sp60_<id>.webp)
const H60=/*H60*/{"m0_0":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,24,25,-1,-1,-1,-1,-1,-1,-1,-1,-1]],"5":[4,[-1,26,27,28,-1,29,30,31,-1,32,33,34,-1,35,36,37]]}},"m0_1":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,-1,-1,-1,-1,27,28,29,-1,30,31,32]]}},"m0_2":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,-1,-1,-1]],"5":[4,[-1,21,22,23,-1,-1,-1,-1,-1,24,25,26,-1,27,28,29]]}},"m0_3":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,-1,-1,-1]],"5":[4,[-1,21,22,23,-1,-1,-1,-1,-1,24,25,26,-1,-1,-1,-1]]}},"m0_4":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,-1,-1,-1,-1,-1,-1,-1,-1,12,13,14,-1,15,16,17]],"5":[4,[-1,18,19,20,-1,21,22,23,-1,24,25,26,-1,27,28,29]]}},"m0_5":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,-1,-1,-1,-1,12,13,14,-1,15,16,17,-1,18,19,20]],"2":[3,[-1,-1,-1,-1,-1,-1,-1,21,22,-1,-1,-1]],"5":[4,[-1,23,24,25,-1,-1,-1,-1,-1,26,27,28,-1,29,30,31]]}},"m0_6":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,-1,-1,-1,-1,18,19,20]],"2":[3,[-1,-1,-1,-1,21,22,-1,23,24,-1,-1,-1]],"5":[4,[-1,25,26,27,-1,28,29,30,-1,-1,-1,-1,-1,31,32,33]]}},"m0_7":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,-1,-1,-1,-1,12,13,14,-1,15,16,17,-1,18,19,20]],"2":[3,[-1,-1,-1,-1,21,22,-1,23,24,-1,-1,-1]],"5":[4,[-1,25,26,27,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,29,30]]}},"m0_8":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,-1,-1,-1,-1,18,19,20]],"2":[3,[-1,21,22,-1,23,24,-1,25,26,-1,-1,-1]],"5":[4,[-1,27,28,29,-1,30,31,32,-1,33,34,35,-1,36,37,38]]}},"m0_9":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,-1,-1,-1]],"2":[3,[-1,21,22,-1,-1,-1,-1,-1,-1,-1,-1,-1]],"5":[4,[-1,-1,-1,-1,-1,23,24,25,-1,26,27,28,-1,-1,-1,-1]]}},"m1_0":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,24,25,-1,-1,-1,-1,-1,-1]],"5":[4,[-1,26,27,28,-1,29,30,31,-1,32,33,34,-1,35,36,37]]}},"m1_1":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,-1,-1,-1,24,25,-1,-1,-1]],"5":[4,[-1,26,27,28,-1,29,30,31,-1,32,33,34,-1,-1,-1,-1]]}},"m1_2":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,27,28,29,-1,30,31,32,-1,33,34,35]]}},"m1_3":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,27,28,29,-1,30,31,32,-1,-1,-1,-1]]}},"m1_4":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,24,25,-1,-1,-1,-1,-1,-1,-1,-1,-1]],"5":[4,[-1,26,27,28,-1,29,30,31,-1,32,33,34,-1,-1,-1,-1]]}},"m1_5":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,-1,-1,-1,24,25,-1,-1,-1]],"5":[4,[-1,26,27,28,-1,29,30,31,-1,32,33,34,-1,35,36,37]]}},"m1_6":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,24,25,-1,26,27,-1,-1,-1]],"5":[4,[-1,28,29,30,-1,31,32,33,-1,34,35,36,-1,37,38,39]]}},"m1_7":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,24,25,-1,26,27,-1,-1,-1]],"5":[4,[-1,28,29,30,-1,31,32,33,-1,34,35,36,-1,37,38,39]]}},"m1_8":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,-1,-1,-1,-1,24,25,26,-1,27,28,29,-1,-1,-1,-1]]}},"m2_0":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,27,28,29,-1,30,31,32,-1,33,34,35]]}},"m2_1":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,-1,-1,-1,24,25,-1,-1,-1]],"5":[4,[-1,26,27,28,-1,-1,-1,-1,-1,29,30,31,-1,32,33,34]]}},"m2_2":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,27,28,29,-1,30,31,32,-1,-1,-1,-1]]}},"m2_3":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,-1,-1,-1,-1,15,16,17,-1,18,19,20]],"2":[3,[-1,-1,-1,-1,21,22,-1,23,24,-1,-1,-1]],"5":[4,[-1,25,26,27,-1,-1,-1,-1,-1,28,29,30,-1,31,32,33]]}},"m2_4":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,24,25,-1,26,27,-1,-1,-1]],"5":[4,[-1,28,29,30,-1,31,32,33,-1,34,35,36,-1,37,38,39]]}},"m2_5":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,27,28,29,-1,-1,-1,-1,-1,30,31,32]]}},"m2_6":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"2":[3,[-1,-1,-1,-1,-1,-1,-1,24,25,-1,-1,-1]],"5":[4,[-1,-1,-1,-1,-1,-1,-1,-1,-1,26,27,28,-1,29,30,31]]}},"m2_7":{"c":21,"h":192,"r":{"0":[4,[-1,0,1,2,-1,3,4,5,-1,6,7,8,-1,9,10,11]],"1":[4,[-1,12,13,14,-1,15,16,17,-1,18,19,20,-1,21,22,23]],"5":[4,[-1,24,25,26,-1,27,28,29,-1,30,31,32,-1,33,34,35]]}},"m3_0":{"c":20,"h":217,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,-1,-1,-1,20,21,-1,-1,-1,-1,-1,-1,-1,22,23,-1,24,25]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,26,-1,-1]],"5":[3,[-1,27,28,-1,-1,-1,-1,-1,-1,-1,29,30,-1,31,32,-1,33,34,-1,-1,-1,-1,-1,-1]]}},"m3_1":{"c":22,"h":207,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,32,-1,33,-1,-1]],"5":[3,[-1,34,35,-1,36,37,-1,38,39,-1,-1,-1,-1,40,41,-1,42,43,-1,44,45,-1,46,47]]}},"m3_2":{"c":21,"h":195,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,-1,-1,-1,16,17,-1,-1,-1,-1,18,19,-1,-1,-1,-1,20,21,-1,-1,-1,-1,22,23]],"2":[2,[-1,-1,-1,24,-1,25,-1,26,-1,27,-1,-1,-1,28,-1,-1]],"5":[3,[-1,29,30,-1,31,32,-1,33,34,-1,35,36,-1,37,38,-1,39,40,-1,41,42,-1,43,44]]}},"m3_3":{"c":20,"h":207,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,-1,-1,-1,26,27,-1,28,29]],"2":[2,[-1,30,-1,-1,-1,31,-1,-1,-1,-1,-1,32,-1,33,-1,-1]],"5":[3,[-1,34,35,-1,36,37,-1,38,39,-1,40,41,-1,-1,-1,-1,42,43,-1,44,45,-1,46,47]]}},"m3_4":{"c":21,"h":200,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,-1,-1,-1,24,25,-1,26,27,-1,28,29]],"2":[2,[-1,-1,-1,-1,-1,30,-1,31,-1,-1,-1,-1,-1,32,-1,-1]],"5":[3,[-1,33,34,-1,-1,-1,-1,-1,-1,-1,35,36,-1,37,38,-1,39,40,-1,41,42,-1,43,44]]}},"m3_5":{"c":21,"h":192,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,16,17,-1,-1,-1,-1,-1,-1,-1,18,19]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,20,-1,21,-1,-1]],"5":[3,[-1,22,23,-1,24,25,-1,-1,-1,-1,26,27,-1,28,29,-1,30,31,-1,32,33,-1,34,35]]}},"m3_6":{"c":22,"h":209,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,-1,-1,-1,22,23,-1,24,25,-1,-1,-1,-1,26,27]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,28,-1,-1,-1,-1]],"5":[3,[-1,29,30,-1,31,32,-1,33,34,-1,-1,-1,-1,-1,-1,-1,35,36,-1,37,38,-1,39,40]]}},"m4_0":{"c":13,"h":209,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,16,-1,-1]],"5":[3,[-1,17,18,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,19,20,-1,21,22,-1,23,24]]}},"m4_1":{"c":19,"h":286,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,-1,-1,-1,22,23,-1,24,25,-1,26,27,-1,28,29]],"5":[3,[-1,30,31,-1,32,33,-1,34,35,-1,36,37,-1,38,39,-1,-1,-1,-1,40,41,-1,42,43]]}},"m4_2":{"c":17,"h":205,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],"2":[2,[-1,-1,-1,-1,-1,32,-1,33,-1,-1,-1,-1,-1,34,-1,-1]],"5":[3,[-1,35,36,-1,37,38,-1,39,40,-1,-1,-1,-1,41,42,-1,-1,-1,-1,-1,-1,-1,43,44]]}},"m4_3":{"c":23,"h":213,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,-1,-1,-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,30,-1,31,-1,-1]],"5":[3,[-1,32,33,-1,34,35,-1,36,37,-1,-1,-1,-1,38,39,-1,40,41,-1,42,43,-1,44,45]]}},"m4_4":{"c":17,"h":205,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],"2":[2,[-1,32,-1,33,-1,34,-1,-1,-1,-1,-1,35,-1,36,-1,-1]],"5":[3,[-1,37,38,-1,39,40,-1,41,42,-1,-1,-1,-1,43,44,-1,45,46,-1,47,48,-1,49,50]]}},"m4_5":{"c":17,"h":197,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"2":[2,[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,16,-1,-1]],"5":[3,[-1,17,18,-1,19,20,-1,21,22,-1,23,24,-1,25,26,-1,27,28,-1,29,30,-1,31,32]]}},"m4_6":{"c":20,"h":191,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],"2":[2,[-1,32,-1,-1,-1,33,-1,-1,-1,34,-1,-1,-1,35,-1,-1]],"5":[3,[-1,36,37,-1,38,39,-1,40,41,-1,42,43,-1,44,45,-1,46,47,-1,48,49,-1,50,51]]}},"m4_7":{"c":18,"h":191,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,-1,-1,-1,26,27,-1,28,29]],"2":[2,[-1,30,-1,-1,-1,31,-1,-1,-1,32,-1,-1,-1,33,-1,-1]],"5":[3,[-1,34,35,-1,36,37,-1,38,39,-1,40,41,-1,42,43,-1,44,45,-1,46,47,-1,48,49]]}},"m4_8":{"c":20,"h":187,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,-1,-1,-1,26,27,-1,28,29]],"2":[2,[-1,30,-1,31,-1,32,-1,-1,-1,33,-1,-1,-1,34,-1,-1]],"5":[3,[-1,35,36,-1,37,38,-1,39,40,-1,-1,-1,-1,41,42,-1,43,44,-1,45,46,-1,47,48]]}},"m4_9":{"c":21,"h":189,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,30,31]],"2":[2,[-1,32,-1,-1,-1,33,-1,-1,-1,34,-1,-1,-1,35,-1,-1]],"5":[3,[-1,36,37,-1,38,39,-1,40,41,-1,-1,-1,-1,42,43,-1,44,45,-1,46,47,-1,48,49]]}},"m4_10":{"c":20,"h":194,"r":{"0":[3,[-1,0,1,-1,2,3,-1,4,5,-1,6,7,-1,8,9,-1,10,11,-1,12,13,-1,14,15]],"1":[3,[-1,16,17,-1,18,19,-1,20,21,-1,22,23,-1,24,25,-1,26,27,-1,28,29,-1,-1,-1]],"2":[2,[-1,30,-1,-1,-1,31,-1,-1,-1,32,-1,-1,-1,33,-1,-1]],"5":[3,[-1,34,35,-1,36,37,-1,38,39,-1,-1,-1,-1,40,41,-1,-1,-1,-1,42,43,-1,44,45]]}}}/*END*/,H60I={};
// Monster Studio 03. Rows use the original cell size, anchor and action clock.
const MONV3={"gbat": {"3": ["gbat-skill", 36, 5, 247, 145, 8], "2": ["gbat-attack", 36, 5, 247, 145, 8]}, "nhopper": {"2": ["nhopper-attack", 36, 7, 162, 173, 8], "1": ["nhopper-walk", 32, 6, 162, 173, 8]}, "gairbag": {"2": ["gairbag-attack", 36, 5, 213, 146, 8]}, "nwraptor": {"2": ["nwraptor-attack", 36, 6, 155, 113, 8]}, "gcan": {"3": ["gcan-skill", 42, 5, 329, 142, 8]}, "gmantis": {"3": ["gmantis-skill", 42, 5, 279, 151, 8]}, "inferno2": {"2": ["inferno2-attack", 36, 6, 264, 230, 6]}, "noslime": {"1": ["noslime-walk", 32, 5, 222, 132, 8]}, "ncrab": {"2": ["ncrab-attack", 36, 6, 176, 132, 8]}, "nrtoad": {"1": ["nrtoad-walk", 32, 6, 170, 149, 8]}, "wasp_16": {"1": ["wasp-skill", 36, 6, 180, 163, 16]}, "crusher2": {"3": ["crusher2-skill", 36, 6, 269, 236, 6]}, "scrapzilla2": {"6": ["scrapzilla2-intro", 36, 6, 266, 234, 6]}, "gdrone": {"2": ["gdrone-attack", 36, 5, 240, 153, 8]}, "tow2": {"2": ["tow2-attack", 42, 7, 259, 234, 6]}};
function loadV3(o,id){
 const rows=MONV3[id];if(!rows)return;
 for(const r in rows)bmpLoad(o,'v3_'+r,'img/mon/v3_'+rows[r][0]+'.webp');
}
function holdV3(L,id){
 const o=MON60I[id];if(o&&MONV3[id])for(const r in MONV3[id])L.push([o,'v3_'+r]);
}
function frameV3(o,id,r,cf,D){
 const m=o&&MONV3[id]&&MONV3[id][r];if(!m)return null;
 const im=o['v3_'+r], [name,count,cols,w,h,span]=m;
 if(!im||!im.complete||w!==D.w||h!==D.h||im.naturalWidth!==cols*w||im.naturalHeight!==Math.ceil(count/cols)*h)return null;
 const walk=name.endsWith('-walk');
 const i=Math.max(0,Math.min(count-1,Math.floor(cf*(walk?count/span:(count-1)/(span-1))+1e-6)));
 return {im,w,h,row:Math.floor(i/cols),col:i%cols,key:'v3_'+name};
}
function m60(id){const m=MON60[id];let lo=false;try{lo=LOWRES;}catch(e){}if(!m||lo||window.__NOM60)return null;let o=MON60I[id];if(!o){o=MON60I[id]={m:m.m,x:m.x};loadV3(o,id);if(m.m)bmpLoad(o,'im','img/mon/'+id+'_60.webp');if(m.x)bmpLoad(o,'xi','img/mon/'+id+'_x60.webp');}return o;}
function msprLoad(id){const d=MSPR[id];if(!d.im){m60(id);if(d.n16){n16Im(d.n16,id);m60(id+'_16');}bmpLoad(d,'im','img/mon/'+id+'.webp');}return d;} // v16-493: bmpLoad
const msprOK=id=>{const d=msprLoad(id);return d.im.complete&&d.im.naturalWidth>0;};
function msprFrame(u,t){const a=u.act,id=MON[u.t].sp;
  const L=MSPR[id].L;if(L){const f8=v=>Math.min(7,MQ(v*8));
    if(u.dead)return L.d>=0?[L.d,Math.min(7,3+MQ(u.deadT/.1))]:[L.i,0];
    if(a&&a.k==='charge'&&a.t<a.dur)return[L.s,MQ(a.t*12)%8];
    if(a)return[L.s,f8(a.t/(a.dur+.4))];
    if(u.st==='atk')return[u.alt?L.s:L.a,f8(u.ap)];
    if(u.st==='walk')return[L.w,MQ(u.wph/TAU*8+80)%8];
    return[L.i,MQ(t*7+u.k)%8];}
  if(u.dead)return[5,Math.min(5,MQ(u.deadT/.1))];
  const WBX=MSPR[id].wb,SZ=!!WBX;
  if(WBX&&WBX.v2){const F=v=>Math.min(5,Math.max(0,MQ(v))); // v16-134 WORLD BOSS v2 (6 frames per row)
    if(u.wbI==null)u.wbI=t;const it=t-u.wbI;if(it<1.5&&!a)return[6,F(it/1.5*6)]; // INTRO when the fight starts
    if(a&&a.k==='pound')return[WBX.pr,F(a.t/a.dur*4)]; // wind-up → hit on frame 4 exactly when the slam lands
    if(u.wbP>0)return[WBX.pr,u.wbP>.18?4:5]; // after the slam
    if(a&&a.k==='laser')return[3,a.t<a.dur?F(a.t/a.dur*3):a.t<a.dur+.45?3+MQ(a.t*10)%2:5];
    if(u.st==='atk')return[2,F(u.ap*6)];
    if(u.enr){if(u.enrT==null)u.enrT=t;const e=t-u.enrT;return[5,e<.9?F(e/.9*6):3+MQ(t*7+u.k)%3];} // ENRAGE stays visible (hits come all the time)
    if(u.hurtS>0)return[4,F((.45-u.hurtS)/.45*6)];
    return[0,MQ(t*7+u.k)%6];} // v16-61: every WORLD BOSS sprite (SCRAPZILLA, CRUSHER KING, INFERNO PISTON, TOW SERPENT)
  const XX=MSPR[id].x;if(XX){const F6=v=>Math.min(5,Math.max(0,MQ(v))); // v16-197 chapter bosses: INTRO (Marius' pictures) when the boss appears, ENRAGE start + loop (img/mon/<id>_x.webp)
    if(u.xI==null)u.xI=t;const it=t-u.xI,N6=MSPR[id].n16,N16=N6&&N6.im&&N6.im.naturalWidth,N16I=N16&&N6.r[100]!=null,N16E=N16&&N6.r[101]!=null;if(it<1.5&&!a&&u.st!=='atk')return[100,N16I?Math.min(15.99,it/1.5*16):F6(it/1.5*6)];
    if(u.enr&&!a&&u.st!=='atk'&&u.st!=='walk'&&!(u.stun>0)&&!(u.hurt>.35)){if(u.enrT==null)u.enrT=t;const e=t-u.enrT;return[101,N16E?(e<.9?e/.9*8:8+(t*10+u.k)%8):e<.9?F6(e/.9*6):3+MQ(t*7+u.k)%3];}}
  if(a&&a.k==='pound')return[SZ?WBX.pr:3,Math.min(7,MQ(a.t/a.dur*8))];
  if(a&&a.k==='laser'){if(id==='ndragon'||SZ)return[3,a.t<a.dur?Math.min(2,MQ(a.t/a.dur*3)):2]; // dragon: open mouth, the game draws the nitro breath
    return[3,Math.min(7,MQ(a.t/(a.dur+.6)*8))];}
  if(a&&a.k==='charge'&&a.t<a.dur)return[3,MQ(a.t*8)%2+1];
  if(u.st==='atk')return[u.alt&&!SZ?3:2,Math.min(7,MQ(u.ap*8))];
  if(SZ){if(u.hurtS>0)return[4,u.hurtS>.3?1:2];if(u.enr)return[5,MQ(t*8+u.k)%6];if(u.st!=='walk')return[0,MQ(t*7+u.k)%WBX.ni];} // v16-60 SCRAPZILLA: hurt only on skills/crits (it is hit all the time), ENRAGE row while enraged
  if(u.stun>0)return[4,3];
  if(u.hurt>.35)return[4,u.hurt>.7?1:2];
  if(u.st==='walk')return[1,MQ(u.wph/TAU*8+80)%8];
  return[0,MQ(t*7+u.k)%6];}
// drawn facing right like the other monsters (Marius' pictures face left → mirrored here)
function drawSprMon(g,u,t,id){const M=MON[u.t],d=msprLoad(id);if(!msprOK(id)){MDRAW[M.dr0](g,u,t);return;}
  const S6=m60(id);MQ=S6?MQ6:Math.floor;let [r,c]=msprFrame(u,t),D=d;MQ=Math.floor;let cf=c;c=Math.floor(c);const N=d.n16;let NR=-1,c16=0;if(N&&!u.dead&&n16Im(N,id)){const A=u.act;if(A&&A.k==='pound'&&r===3){c16=Math.min(10.99,A.t/A.dur*11);u.pdE=t;NR=1;}else if(!A&&u.pdE!=null&&t-u.pdE<.45&&u.st!=='atk'&&r<100){r=3;c16=11+(t-u.pdE)/.45*4.99;NR=1;} /* după lovitură: praful și revenirea (cadrele 12-16) */else if(N.r[r]!=null){NR=N.r[r];c16=r>=100?cf:cf*2;}}if(NR<0&&r>=100&&N&&cf>6){c=r===101?3+Math.min(2,Math.floor((cf-8)/8*3)):5;}let k=M.h/d.ih;const RK=MROWK[id];if(RK&&r<100&&RK[r])k*=RK[r]; /* v16-345: same body size in every animation row */const hq=u.dead?0:(u.hurt||0)*(u.hurt||0)*(M.big>1.5||u.boss?.5:1);if(NR>=0){D={im:N.im,w:N.w,h:N.h,ax:N.ax,ay:N.ay};r=NR;c=Math.min(15,Math.floor(c16));cf=c16;}else if(r>=100){const x=d.x;if(!x.im){x.im=new Image();x.im.decoding='async';x.im.src='img/mon/'+id+'_x.webp';}if(x.im.complete&&x.im.naturalWidth){D=x;r-=100;}else{r=0;c=0;cf=0;}}let SI=null,sr=0,sc=0;const S16=NR>=0?m60(id+'_16'):null;if(S16||S6&&NR<0){const X=S16?S16.m:D===d?S6.m:S6.x,im=S16?S16.im:D===d?S6.im:S6.xi;if(X&&im&&im.complete&&im.naturalWidth){const R=X.r[r];if(R&&R[0]>1){const j=Math.max(0,Math.min(R[1].length-1,Math.floor(cf*R[0]+1e-6))),si=R[1][j];if(si>=0){SI={im,w:D.w,h:D.h};sr=Math.floor(si/X.c);sc=si%X.c;}}}}
 const v3=NR>=0?frameV3(S16,id+'_16',r,cf,D):D===d?frameV3(S6,id,r,cf,D):null;
 if(v3){SI=v3;sr=v3.row;sc=v3.col;}
 g.save();g.scale(-1,1);if(hq>0){g.translate(-hq*9,0);g.scale(1+.1*hq,1-.1*hq);} /* v16-319: knocked back + squashed when hit */if(u.st==='atk'&&!u.dead&&!window.__NOMTEL){const p=u.ap,bg=1/Math.max(1,(M.big||1)*(u.boss?1.3:1)),e=p<.4?Math.sin(p/.4*Math.PI/2):p<.55?1-(p-.4)/.15*2:p<.8?-1+(p-.55)/.25:0; /* test 3 dec: monstrul se trage înapoi (pregătire), apoi se aruncă spre erou */
  g.translate(-e*7*bg,0);const q=1+(e>0?.05*e:.07*e)*bg;g.scale(1/q,q);}if(id==='wasp')g.translate(0,-12-Math.sin(t*5+u.k)*3);else if(M.fly)g.translate(0,-38-Math.sin(t*5+u.k)*4);
  if(M.hue!=null&&FILT){const fr=(SI&&tintFr(SI,SI.key||id+(NR>=0?'16_6':D===d?'6':'x6'),M,sr,sc))||tintFr(D,id+(NR>=0?'16':D===d?'':'x'),M,r,c);if(fr){g.drawImage(fr,0,0,D.w,D.h,-D.ax*k,-D.ay*k,D.w*k,D.h*k);g.restore();return;}}
  if(SI)g.drawImage(SI.im,sc*D.w,sr*D.h,D.w,D.h,-D.ax*k,-D.ay*k,D.w*k,D.h*k);else g.drawImage(D.im,c*D.w,r*D.h,D.w,D.h,-D.ax*k,-D.ay*k,D.w*k,D.h*k);g.restore();}
// v16-262 (Adi: Rift Tower 'sacadat' from floor ~31): coloured monsters (acts 2+) were re-coloured with canvas filter EVERY frame (~100 ms a frame on a budget phone).
// Now each animation frame is re-coloured ONCE into its own small canvas and reused .
const TCACHE=new Map();let tintN=0;
function tintFr(D,id,M,r,c){const key=id+'|'+M.hue+'|'+(M.sat||1)+'|'+(M.bri||1)+'|'+r+'|'+c;let fr=TCACHE.get(key);if(fr)return fr;
  if(tintN>11)return null;tintN++; // spread the work: max 12 new frames per screen frame (the rest a frame later)
  try{fr=document.createElement('canvas');fr.width=D.w;fr.height=D.h;const x=fr.getContext('2d');x.filter='hue-rotate('+M.hue+'deg) saturate('+(M.sat||1)+') brightness('+(M.bri||1)+')';x.drawImage(D.im,c*D.w,r*D.h,D.w,D.h,0,0,D.w,D.h);x.filter='none';}catch(e){return null;}
  if(TCACHE.size>900)TCACHE.clear();TCACHE.set(key,fr);return fr;}
for(const id in MSPR)MDRAW['spr_'+id]=(g,u,t)=>drawSprMon(g,u,t,id);
// v16-197 chapter bosses INTRO + ENRAGE atlases (tools/boss_x.py)
MSPR.jtitan.x={w:233,h:219,ax:119.0,ay:210.0};MSPR.gtanker.x={w:268,h:205,ax:141.5,ay:198.0};MSPR.towking.x={w:250,h:218,ax:131.5,ay:207.0};MSPR.ndragon.x={w:281,h:234,ax:154.0,ay:219.0};MSPR.gomega.x={w:248,h:229,ax:132.0,ay:210.5};
// v16-472 „60 fps” bossi: planșele noi de 16 cadre ale lui Marius (tools/boss16_cut.py + boss16_build.py → img/mon/<id>_16.webp): ATTACK, SKILL, INTRO, ENRAGE
MSPR.jtitan.n16={w:184,h:175,ax:101.5,ay:163.4,r:{2:0,3:1,100:2,101:3}};
MSPR.towking.n16={w:209,h:186,ax:105.3,ay:174.0,r:{2:0,3:1,100:2,101:3}};
MSPR.ndragon.n16={w:201,h:180,ax:104.9,ay:163.8,r:{2:0,3:1,100:2,101:3}};
MSPR.gomega.n16={w:210,h:183,ax:110.1,ay:169.2,r:{2:0,3:1,100:2,101:3}};
MSPR.gtanker.n16={w:201,h:185,ax:105.2,ay:163.5,r:{2:0,3:1,100:2,101:3}};
MSPR.wasp.n16={w:180,h:163,ax:100.9,ay:125.4,r:{2:0,3:1}}; // v16-503 TURBO WASP (+ TOXIC / FROST / NEON / MAGMA): #TB1 ATTACK, #TB2 SKILL (zburător: boss16_cut FLY=1, skill aliniat pe cadrul 1 al atacului)
MSPR.bdozer.n16={w:193,h:179,ax:101.2,ay:160.2,r:{2:0,3:1}};MSPR.bhydra.n16={w:188,h:171,ax:101.7,ay:161.3,r:{2:0,3:1}};MSPR.bkraken.n16={w:199,h:171,ax:98.3,ay:160.8,r:{2:0,3:1}};MSPR.bmixer.n16={w:180,h:165,ax:95.7,ay:154.9,r:{2:0,3:1}}; // v16-504 bossii capitolelor 6-9 (DOZER #DZ1-2, HYDRA #HY1-2, KRAKEN #KR1-2, MIXER #MX1-2): ATTACK + SKILL
function n16Im(N,id){if(!N.im)bmpLoad(N,'im','img/mon/'+id+'_16.webp');return N.im.complete&&N.im.naturalWidth>0;}
// v16-138: HARD MODE fx (Marius' pictures, tools/hardfx_cut.py): ring 8×300×137 (ring centre at 68% of the height), aura 8×200×238 (base at the bottom)
function hmUnder(g,u,t,M,big){const R=fxImg('hm_ring'),A=fxImg('hm_aura');const a0=g.globalAlpha;
  if(A.complete&&A.naturalWidth){const ah=Math.min(M.h*1.3,230),aw=Math.max(ah*.84,big*2.6),f=Math.floor(t*11+u.k*3)%8,fy=M.fly?-38-Math.sin(t*5+u.k)*4:0;
    g.globalAlpha=a0*.85;g.drawImage(A,f*200,0,200,238,-aw/2,fy-ah+4,aw,ah);}
  if(!M.fly&&R.complete&&R.naturalWidth){const rw=big*3.1,rh=rw*137/300,f=Math.floor(t*10+u.k)%8;g.globalAlpha=a0*.9;g.drawImage(R,f*300,0,300,137,-rw/2,-rh*.68,rw,rh);}
  g.globalAlpha=a0;}
// red heat over the body: the same ember frames, added on top (cheap: no extra canvas, no filter – a tint canvas cost +25% on the budget phone)
function hmOver(g,u,t,M,big){const A=fxImg('hm_aura');if(!A.complete||!A.naturalWidth)return;const a0=g.globalAlpha,o=g.globalCompositeOperation;
  const ah=Math.min(M.h*1.1,200),aw=Math.max(ah*.84,big*2.2),f=(Math.floor(t*11+u.k*3)+4)%8,fy=M.fly?-38-Math.sin(t*5+u.k)*4:0;
  g.globalCompositeOperation='lighter';g.globalAlpha=a0*(.22+.08*Math.sin(t*4+u.k));g.drawImage(A,f*200,0,200,238,-aw/2,fy-ah+2,aw,ah);g.globalCompositeOperation=o;g.globalAlpha=a0;}
function drawMonster(g,u,t){if(u.chk&&u.dead)return; // v16-319: broke apart into pieces (fx 'chunks')
  g.save();g.translate(u.sx,u.sy);g.scale(u.sc,u.sc);if(HM&&B&&!B.tw)g.scale(1.1,1.1);if(u.mb)g.scale(MB_SC,MB_SC);
  const SPM=!!MON[u.t].sp;let alpha=u.b==='titan'&&u.boss&&!u.wbB&&!u.dead&&SPM&&MSPR[MON[u.t].sp].x?(u.xI==null?0:Math.min(1,(t-u.xI)/.35)):1; /* v16-484: bossul apare încet (fade), apoi se trezește (INTRO) */if(u.dead){const L8=SPM&&MSPR[MON[u.t].sp].L;alpha=SPM&&!(L8&&L8.d<0)?clamp(1-(u.deadT-.75)*2.6,0,1):clamp(1-u.deadT*1.6,0,1);}
  g.globalAlpha=alpha*GA;const M=MON[u.t],big=M.b==='titan'?70:M.b==='crusher'?34:M.big>1.5?26:16;
  g.fillStyle='rgba(0,0,0,.38)';ell(g,0,0,big,big*.28);
  if(u.mark>0){g.strokeStyle='rgba(80,255,170,.85)';g.lineWidth=1.6;g.beginPath();g.ellipse(0,0,big+4,(big+4)*.3,0,0,TAU);g.stroke();}
  if(u.slow>0){g.fillStyle='rgba(224,69,123,.35)';ell(g,0,0,big+6,(big+6)*.3);}
  const HMX=(HM&&B&&!B.tw||u.mb)&&GA===1; // (not in the white hit-flash pass) v16-138: HARD MODE look – Marius' fire ring under the feet + ember aura behind + red heat on top, 10% bigger
  if(HMX)hmUnder(g,u,t,M,big);
  if(M.hue!=null&&FILT&&!(SPM&&msprOK(M.sp))){// v14 elite colours (v16-262: sprite monsters are re-coloured once per frame picture in drawSprMon): draw the monster on its own small canvas, then recolour it once
    const tr=g.getTransform(),ps=Math.max(.5,Math.hypot(tr.a,tr.b)),hw=M.b==='titan'?230:M.b==='crusher'?150:Math.max(64,M.h*1.5*(M.big>1?1.2:1)),top=M.h*(M.b==='titan'?1.45:1.7)+(M.fly?80:0)+60,bot=40;
    const cw=Math.ceil(2*hw*ps),ch=Math.ceil((top+bot)*ps);let oc=u._oc;if(!oc||oc.width<cw||oc.height<ch||oc.width>cw*1.6){oc=u._oc=document.createElement('canvas');oc.width=cw;oc.height=ch;}
    const o=oc.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,oc.width,oc.height);o.setTransform(ps,0,0,ps,hw*ps,top*ps);
    o.scale(u.face,1);if(u.dead&&!SPM)o.rotate(-u.deadT*.6);if(u.stun>0)o.rotate(Math.sin(t*30)*.04);const ga=GA;GA=1;MDRAW[M.dr](o,u,t);GA=ga;
    let o2=u._o2;if(!o2||o2.width!==oc.width||o2.height!==oc.height){o2=u._o2=document.createElement('canvas');o2.width=oc.width;o2.height=oc.height;}const x2=o2.getContext('2d');x2.clearRect(0,0,cw,ch);x2.filter='hue-rotate('+M.hue+'deg) saturate('+(M.sat||1)+') brightness('+(M.bri||1)+')';x2.drawImage(oc,0,0,cw,ch,0,0,cw,ch);x2.filter='none';g.drawImage(o2,0,0,cw,ch,-hw,-top,2*hw,top+bot); // v16-262: recolour on the SMALL canvas (g.filter on the big battle canvas = ~100 ms a frame on phones → Tower 'sacadat')
  }else{
  g.scale(u.face,1);if(u.dead&&!SPM)g.rotate(-u.deadT*.6);
  if(u.stun>0)g.rotate(Math.sin(t*30)*.04);
  MDRAW[MON[u.t].dr](g,u,t);}
  if(HMX)hmOver(g,u,t,M,big);
  g.restore();
  if(u.stun>0&&!u.dead){g.save();g.translate(u.sx,u.sy-u.H*u.sc-8);for(let k=0;k<3;k++){const a=t*6+k*2.1;g.fillStyle='#ffd54a';g.font='900 10px Game,system-ui';g.textAlign='center';g.fillText('★',Math.cos(a)*12,Math.sin(a)*4);}g.restore();}
}

// ---------------------------------------------------------------- battle state
const cv=$('btcv');let g=cv.getContext('2d',{alpha:false}); // v16-26: opaque battle canvas = cheaper for the phone to show
let W=390,H=844,DPR=1,BDPR=1,FY0=0,FY1=0,HOR=0,PANEL=0,S=1;
let B=null,raf=0,lastT=0,running=false,drawAt=0;
const fy=d=>FY0+d*(FY1-FY0);
const dsc=d=>(.98+.36*d)*S;
// v16-25: background pictures are soft → drawn at max 1.5× (less memory); the canvas is only re-made when the size really changes
// HD graphics (branch hd-graphics): sharp up to 3x on good screens, never lowers the quality by itself (localStorage te_hd=1 or ?hd=1)
const HD=(()=>{try{return (window.GFX?GFX.hd:localStorage.getItem('te_hd')==='1')||/[?&]hd=1/.test(location.search);}catch(e){return false;}})(); // v16-262: AUTO graphics
function bsize(force){const w=innerWidth,h=innerHeight,d=Math.min(HD?3:2,window.devicePixelRatio||1)*(B&&B.lowRes&&!HD?(B.lowRes2?.6:.75):1);   // v16-153: 2nd step .6
  if(!force&&w===W&&h===H&&d===DPR&&cv.width===Math.round(w*d))return false;W=w;H=h;DPR=d;BDPR=Math.min(DPR,HD?2.5:1.5);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  S=clamp(Math.min(W/390,H/800),.8,1.5);HOR=H*.36;FY0=H*.47;FY1=H*.77;PANEL=H-Math.min(150,H*.19);if(B)buildBG();return true;}

// v15: NEVER GIVE UP – stuck on your next stage? Your Heroes train: +7.5% HP & attack every 6 hours for 2 days, then +15% every 6 hours (max +300%). Resets when you win it.
// v16-40: no wall longer than ~2 days (Marius' rule) – after 2 days the training grows faster: +15% every 6 h, up to +300%
const GRIT_N=24,gritK=n=>n<=8?n*.075:.6+(n-8)*.15,gritStep=n=>n<8?.075:.15;
function grit(si){const P=CPX(),st=P.stuck;if(!st||st.si!==si||si!==P.best)return 0;return gritK(Math.min(GRIT_N,Math.floor((Date.now()-st.t)/216e5)));}
function mkHeroUnit(h,i,n){const s=unitStats(h),r=roleOf(h),gk=(1+(B.grit||0)+(B.nit||0))*(1+(B.trb||0)); // v16-136: TEAM ROLES bonus (+5/10/15% ATK & HP)
  return {hero:1,h,awk:!h.crew&&h.gr===5&&TE().mTier?TE().mTier(stars(h)):0,spr:sprOf(h),land:0,role:r,look:lookOf(h),k:i*1.7,name:h.crew?h.n:h.n,hp:s.hp*gk,max:s.hp*gk,atk:s.atk*gk,def:s.def,mv:s.mv*S,rng:s.rng*S,as:s.as,crit:s.crit,cdm:s.cdm,eg:s.eg,
    skK:h.crew?1:(1+.06*((TE().skLv?TE().skLv(h.id):1)-1))*(s.sd||1),x:0,d:0,face:1,st:'idle',ap:0,cd:rnd(0,.6),wph:rnd(0,6),en:0,stun:0,slow:0,mark:0,buff:0,aspd:0,aspdK:0,defB:0,critB:0,shield:0,flash:0,hurt:0,hot:0,hotT:0,taunt:0,dead:false,deadT:0,hits:0,act:null,slot:i,pn:pasN(h),pr:pasCls(h),br:bRoleOf(h),tl:talLv(h),tc:0,shots:0,fcT:3,ekCd:0,swT:0};}
function mkMon(t,i,k){const M=MON[t];if(M.sp)msprLoad(M.sp);if(HM&&!B.tw){fxImg('hm_ring');fxImg('hm_aura');}const m=B.tw?B.tw.mul:stageMul(B.si)*stEase(B.si);
  return {hero:0,t,k:rnd(0,9),name:M.n,boss:!!M.boss,hp:M.hp*m*1.25,max:M.hp*m*1.25,atk:M.atk*m,def:M.def*(1+Math.min(B.si,19)*.06),mv:M.mv*S,rng:M.rng*S,as:M.as,crit:.05,H:M.h,fly:!!M.fly,
    x:0,d:0,face:-1,st:'walk',ap:0,cd:rnd(.3,1),wph:rnd(0,6),roll:0,stun:0,slow:0,mark:0,weak:0,burn:0,burnT:0,ice:0,tw:0,flash:0,hurt:0,dot:0,dead:false,deadT:0,act:null,
    b:M.b,at:M.at||'',sp1:M.b==='pound'?4:M.b==='crusher'?3:M.b==='titan'?4:0,sp2:M.b==='crusher'?8:M.b==='titan'?9:0,sp3:M.b==='titan'?14:0,pounce:M.pounce?1:0,charge:M.charge?1:0,enr:false};}

const FORM=[[.36,.22],[.33,.62],[.22,.42],[.14,.14],[.13,.8],[.25,.92],[.05,.48]]; // v16-292: slots 6-7 only for the tutorial opening fight (7 Mythics)
const FORM6=[[.37,.18],[.39,.5],[.37,.82],[.18,.16],[.21,.5],[.18,.84]]; // v16-377 (Marius 27 nov): 6 heroes = 3 front + 3 back (was a Training Room test in v16-372)
// v16-448 TEST (Marius 30 nov): 3 LINES – front = tanks + warriors, middle = assassins (they wait a moment and hit from a little distance, so the tanks pull the monsters first), back = ranged.
// Heroes a little smaller. Only the test account for now (F3T) – live after Marius sees it.
const F3T=()=>true, /* v16-450 (Marius 30 nov: 'bagă pe live') – for everyone */ASSN=new Set(['m5_8']),isAsn=u=>u.hero&&u.h&&ASSN.has(u.h.id)&&F3T(),HSK3=()=>F3T()?.86:1;
function formation3(){const hs=B.heroes,FR=[],MI=[],BK3=[];const pr=u=>u.br==='tank'?0:u.br==='warrior'?1:2;
  hs.filter(u=>u.rng<80*S&&!isAsn(u)).sort((a,b)=>pr(a)-pr(b)).forEach(u=>(FR.length<3?FR:MI).push(u));hs.filter(isAsn).forEach(u=>MI.push(u));hs.filter(u=>u.rng>=80*S).forEach(u=>BK3.push(u));
  const YS=n=>n===1?[.5]:n===2?[.3,.7]:n===3?[.18,.5,.82]:Array.from({length:n},(_,i)=>.12+.76*i/(n-1));
  [[FR,.40],[MI,.29],[BK3,.17]].forEach(([L,x])=>{const y=YS(L.length);L.forEach((u,i)=>{u.fx=W*x;u.fd=y[i];});});
  for(const u of hs)if(isAsn(u))u.hold=1.2;}
function formation(){if(F3T()&&B.heroes.length>=4&&B.heroes.length<=6)return formation3();const hs=B.heroes;const melee=hs.filter(u=>u.rng<80*S),rng=hs.filter(u=>u.rng>=80*S);
  const F=hs.length===6?FORM6:FORM;const order=[...melee,...rng];order.forEach((u,i)=>{u.fx=W*F[i][0];u.fd=F[i][1];});}

// v16-10: a tester's battle never started (FIGHT → back to the stages). If starting fails, retry without the new effects;
// if it still fails, show the error so he can send a screenshot.
function safeStart(si,team,tw){try{startBattle(si,team,tw);return;}catch(e){console.error(e);window.__BERR=e;}
  try{FX2=false;startBattle(si,team,tw);TE().toast('⚠️ Battle started in safe mode',2500);return;}catch(e2){console.error(e2);
    $('bt').classList.remove('open');window.__BATTLE_ON=false;
    const e=window.__BERR||e2,msg=String(e&&e.message||e).slice(0,160),st=String(e&&e.stack||'').split('\n').slice(0,3).join(' | ').slice(0,300);
    pop(`<div class="pT">Battle could not start</div><div class="pD">Please send a screenshot of this to the developer:</div><div class="pD" style="font-family:monospace;font-size:11px;word-break:break-all;text-align:left">${msg.replace(/</g,'&lt;')}<br>${st.replace(/</g,'&lt;')}<br>${navigator.userAgent.replace(/</g,'&lt;')}</div><button class="cpGo alt" data-p="x">CLOSE</button>`);}}
function startBattle(si,team,tw){
  team=(team||[]).filter(h=>h&&!h.crew);if(!team.length){const T=TE();T.toast('🦸 You have no heroes yet – summon your first heroes!',3000);try{if(T.openSummon){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;T.openSummon('m');}}catch(e){}return;}
  B={si,stage:tw?tw.st:STAGES[si],tw:tw||null,mod:tw&&tw.mod>=0?TW_MOD[tw.mod].k:'',wave:0,heroes:[],mons:[],proj:[],fx:[],parts:[],nums:[],tele:[],t:0,real:0,ts:1,slowT:0,spd:spdOK(TE().G.cp.spd),auto:TE().G.cp.auto!==false,
    phase:'intro',phT:0,scroll:0,scrollV:0,shake:0,banner:null,flash:0,paused:false,deaths:0,bossBar:null,lowRes:false,perf:[],fx2:[],hs:0,sx:0,sy:0};if(FX2)fxPre();
  B.grit=window.__SIM||tw?0:grit(si);if(tw)twArenaImg();if(B.grit)0;B.nit=window.__SIM||(tw&&(tw.wb||tw.dg))?0:dgNitro()/100;if(B.nit)setTimeout(()=>{if(B&&!B.res)0;},B.grit?2700:0);
  B.lowRes=LOWRES;B.lowRes2=LOWRES&&LOWRES2;if(!bsize())buildBG();
  B.trb=teamRoles(team).bon;
  B.w0=Date.now();try{B.pw0=Math.round(teamPower(team)*(1+(B.grit||0))*(1+(B.nit||0)));}catch(e){B.pw0=0;} // v16-157: battle receipt (anti-cheat)
  mbInit(); // v16-235: MINI BOSS + ENRAGE
  B.heroes=team.map((h,i)=>mkHeroUnit(h,i,team.length));B.heroes.forEach(u=>{portraitCv(u.h);if(u.spr){sprLoad(u.spr);warmIm(u.spr.im);warmIm(u.spr.fi);warmIm(u.spr.bi);}});if(!window.__SIM)for(const k in FXIM)warmIm(FXIM[k]);
  formation();B.heroes.forEach(u=>{u.x=u.fx-W*.5;u.d=u.fd;u.st='walk';});
  B.bonds=(!BONDS_ON||window.__NOBOND)?[]:bondPairs(B.heroes.map(u=>u.br)).map(x=>{const A=B.heroes[x.ia],H=B.heroes[x.ib];A.bd={k:x.b.k,side:'a',mate:H};H.bd={k:x.b.k,side:'b',mate:A};return {b:x.b,A,H};}); // v16-439 BONDS
  spawnWave();
  $('bt').classList.add('open');window.__BATTLE_ON=true;if(!window.__SIM){let n=0;try{n=+localStorage.getItem('te_bhint')||0;localStorage.setItem('te_bhint',n+1);}catch(e){}}B.hold=(window.__SIM||holdOK())?0:performance.now();running=true;drawAt=lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function spawnWave(){const w=B.stage.w[B.wave];
  w.forEach((t,i)=>{const m=mkMon(t,i);if(B.mod)twModMon(m);const n=w.length;
    if(m.b==='titan'){m.d=.42;m.x=Math.min(W*.78,bossXM(m));m.st='idle';}
    if(B.tw&&B.tw.wb&&m.boss){m.x=W*.75;m.d=.4;m.max=m.hp=B.tw.L*WB_LAYERS;m.wbB=1;m.sp3=1e9;m.sp1=3;m.sp2=MON[m.t].noLz?1e9:7;m.hurtS=0;B.wbB=m;B.wbD=0;B.wbT=WB_T;}
    else{m.x=W+30+i*(26*S)+rnd(0,20);m.d=n===1?.45:clamp(.1+(i/(n-1||1))*.8+rnd(-.06,.06),.05,.95);}
    B.mons.push(m);
    if(m.boss)B.bossBar=m;});
  if(B.wave===B.stage.w.length-1)B.lwMax=B.mons.reduce((a,m)=>a+(m.dead?0:m.max),0);
  B.waveT=0;}

// ---------------------------------------------------------------- combat helpers
const alive=a=>a.filter(u=>!u.dead);
function dist(a,b){return Math.hypot(a.x-b.x,(a.d-b.d)*(FY1-FY0)*1.25);}
function nearest(u,list){let best=null,bd=1e9;for(const o of list){if(o.dead)continue;const d=dist(u,o);if(d<bd){bd=d;best=o;}}return best;}
function cluster(list,r){let best=null,bn=-1;for(const a of list){if(a.dead)continue;let n=0;for(const b of list)if(!b.dead&&dist(a,b)<r)n++;if(n>bn||(n===bn&&a.x<best.x)){bn=n;best=a;}}return best;}
function sxy(u){return [u.x,fy(u.d)];}
// v16-219 (Marius 23 nov, 5-30 OMEGA ENGINE in Messenger: "the boss is not visible"): a chapter boss picture was ~as wide as the phone
// and stood with its centre at the right edge (titan bosses were never kept inside). Now: boss drawn at most ~2/3 of the screen wide
// and always fully inside the picture on the right (World Boss keeps its own layout).
function bossHW(u){const M=MON[u.t],d=M.sp&&MSPR[M.sp],k=d?M.h/d.ih:1;return (d?Math.max(d.ax,d.w-d.ax)*k:M.h*.6)*dsc(u.d)*(HM&&B&&!B.tw?1.1:1);}
function bossK(u){return u.wbB?1:Math.min(1,W*.33/bossHW(u));}
function bossXM(u){return W-bossHW(u)*bossK(u)-4*S;}
function headY(u){return fy(u.d)-(u.lift||0)-(u.hero?(u.spr?84:70)*HSK3():(u.H*MON[u.t].sc+(u.fly?42:0))*(u.boss?bossK(u):1.22))*dsc(u.d);}

function num(x,y,txt,col,big){let n=0;for(const o of B.nums)if(o.t<.3&&Math.abs(o.x-x)<26*S)n++;y-=Math.min(3,n)*15*S; // v16-319: stack instead of overlapping
  B.nums.push({x:x+rnd(-8,8),y,txt,col,t:0,big:big||0});if(B.nums.length>60)B.nums.shift();}
function part(o){if(B.parts.length>380)B.parts.shift();B.parts.push(Object.assign({vx:0,vy:0,g:0,life:1,max:1,r:2,col:'#fff',type:'spark',rot:0,vr:0,drag:0},o));}
function sparks(x,y,n,col,sp){for(let k=0;k<n;k++){const a=rnd(0,TAU),v=rnd(.4,1)*(sp||160);part({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,g:300,life:rnd(.2,.45),r:rnd(1,2.2),col:col||'#ffd54a',type:'spark'});}}
function smoke(x,y,n,col,r){for(let k=0;k<n;k++)part({x:x+rnd(-8,8),y:y+rnd(-6,6),vx:rnd(-25,25),vy:rnd(-40,-10),life:rnd(.6,1.2),r:rnd(5,10)*(r||1),col:col||'rgba(70,70,70,.5)',type:'smoke',drag:1.2});}
function debris(x,y,n,cols){for(let k=0;k<n;k++){const a=rnd(-Math.PI,0),v=rnd(80,230);part({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,life:rnd(.7,1.3),r:rnd(2.2,4.5),col:cols[k%cols.length],type:k%3?'bolt':'gear',vr:rnd(-14,14),floor:y+rnd(4,22)});}}
function shake(n){B.shake=Math.max(B.shake,n);}
// ---------------------------------------------------------------- FX v2 (demo) · CC0 particle textures by Kenney (kenney.nl), see img/fx/LICENSE-Kenney-CC0.txt
// Off by default. ?fx=2 turns it on (and shows the OLD/NEW toggle in battle), ?fx=1 turns it off.
let FX2=true; // v16-41: only the new effects (Marius) – the FX NEW / FX OLD switch is gone; safe mode can still turn them off if a battle cannot start
const FXN=['circle_05','flare_01','spark_05','smoke_04','magic_02','star_07','trace_01','slash_02','twirl_02','scorch_02','fire_01','flame_04','light_02','muzzle_02','circle_03','spark_02','dirt_02','star_04'];
const FXI={},FXK={};
function fxImg(n){if(!FXI[n])bmpLoad(FXI,n,'img/fx/'+n+'.webp');return FXI[n];} // v16-493: bmpLoad (prima desenare a unui <img> bloca lupta)
function fxPre(){FXN.forEach(fxImg);}
function fxTint(n,col){const k=n+col;if(FXK[k])return FXK[k];const im=fxImg(n);if(!im.complete||!im.naturalWidth)return null;
  const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
  if(col!=='#ffffff'){x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);}return FXK[k]=c;}
function fxs(n,col,x,y,o){if(!FX2||!B||B.sim)return;if(B.fx2.length>260)B.fx2.shift();
  B.fx2.push(Object.assign({n,col,x,y,vx:0,vy:0,g:0,t:0,d:.5,s0:40,s1:80,a0:1,rot:0,vr:0,sx:1,sy:1,add:1,ground:0,drag:0,ease:0},o||{}));}
const fxAlive=p=>p.t<p.d,partAlive=p=>p.life>0,numAlive=p=>p.t<1,teleAlive=p=>p.t<p.dur;
function compactFx(list,keep){let w=0;for(let i=0;i<list.length;i++){const e=list[i];if(keep(e))list[w++]=e;}list.length=w;}
function fx2Update(dt){if(!B.fx2||!B.fx2.length)return;for(const p of B.fx2){p.t+=dt;if(p.t<0)continue;p.vy+=p.g*dt;if(p.drag){p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;}
  compactFx(B.fx2,fxAlive);}
function drawFx2(ground){if(!FX2||!B.fx2||!B.fx2.length)return;g.save();
  for(const p of B.fx2){if(!!p.ground!==ground||p.t<0)continue;const c=fxTint(p.n,p.col);if(!c)continue;const k=Math.min(1,p.t/p.d);
    const e=p.ease?1-(1-k)*(1-k)*(1-k):k;const sz=lerp(p.s0,p.s1,e);if(sz<=.5)continue;
    g.globalCompositeOperation=p.add?'lighter':'source-over';g.globalAlpha=Math.max(0,p.a0*Math.min(1,k*12)*(1-k*k));
    camT();g.translate(p.x,p.y);if(p.ground)g.scale(1,p.sy);g.rotate(p.rot);
    const w=sz*p.sx,h=sz*(p.ground?1:p.sy);g.drawImage(c,-w/2,-h/2,w,h);}
  g.restore();}
// building blocks
function fxBurst(x,y,col,sz){fxs('flare_01','#ffffff',x,y,{d:.28,s0:sz*.6,s1:sz*2.4,a0:.95,ease:1});fxs('scorch_02',col,x,y,{d:.32,s0:sz*.4,s1:sz*1.5,rot:rnd(0,TAU),ease:1});fxs('circle_05',col,x,y,{d:.3,s0:sz*.9,s1:sz*1.8,a0:.75});}
function fxSpark(x,y,col,n,sz){for(let k=0;k<n;k++)fxs('star_07',k%2?'#ffffff':col,x+rnd(-sz,sz),y+rnd(-sz,sz)*.6,{d:rnd(.35,.7),s0:sz*rnd(.5,.9),s1:0,vx:rnd(-40,40)*S,vy:rnd(-80,-20)*S,rot:rnd(0,TAU),vr:rnd(-5,5)});}
function fxShock(x,y,col,r){fxs('circle_03',col,x,y,{ground:1,d:.45,s0:r*.3,s1:r*2.3,sy:.34,ease:1});fxs('light_02',col,x,y,{ground:1,d:.55,s0:r*.5,s1:r*2.5,sy:.34,a0:.7,ease:1});}
function fxScorch(x,y,col,r,d){fxs('scorch_02',col,x,y,{ground:1,add:0,d:d||1.6,s0:r*1.7,s1:r*1.9,sy:.34,a0:.55,rot:rnd(0,TAU)});}
function fxSmoke(x,y,col,n,sz){for(let k=0;k<n;k++)fxs('smoke_04',col,x+rnd(-sz,sz)*.6,y+rnd(-8,8),{add:0,d:rnd(.7,1.15),s0:sz*.6,s1:sz*rnd(1.5,2.1),a0:.6,vx:rnd(-35,35)*S,vy:rnd(-40,-10)*S,rot:rnd(0,TAU),vr:rnd(-1,1),drag:1});}
function fxBolt(x0,y0,x1,y1,col,w){const L=Math.hypot(x1-x0,y1-y0)||1,a=Math.atan2(y1-y0,x1-x0)-Math.PI/2,mx=(x0+x1)/2,my=(y0+y1)/2,len=L*1.12,ww=(w||70)*S,f=Math.random()<.5?-1:1;
  fxs('spark_05',col,mx,my,{d:.3,s0:len,s1:len,sx:f*ww/len,rot:a});fxs('spark_05','#ffffff',mx,my,{d:.22,s0:len,s1:len,sx:-f*ww*.6/len,rot:a,a0:.9});}
function fxAura(u){const col=ROLECOL[u.role]||'#ffb300',x=u.x,y=fy(u.d),h=dsc(u.d);
  fxs('magic_02',col,x,y,{ground:1,d:.8,s0:30*S,s1:130*S,sy:.34,vr:3,ease:1});fxs('twirl_02',col,x,y-40*h,{d:.5,s0:30*S,s1:120*S,vr:7,a0:.85,ease:1});
  fxs('trace_01',col,x,y-70*h,{d:.55,s0:170*S,s1:220*S,sx:2.2,a0:.8});fxs('trace_01','#ffffff',x,y-70*h,{d:.4,s0:150*S,s1:200*S,sx:.9,a0:.7});fxSpark(x,y-40*h,col,6,26*S);}


// ---------------------------------------------------------------- v16-235 MINI BOSS + ENRAGE (Marius 23 nov: "38 M team beats 107 M monsters – the monsters need some brains")
// Every battle compares the monsters' POWER with your team's POWER (B.pw0, with NEVER GIVE UP / NITRO). Only in the CAMPAIGN (Normal + Hard),
// RIFT TOWER and CLASS TOWERS – never in Dungeons, World Boss or Arena. If YOUR team is stronger nothing happens (upgrades always help).
//  monsters > ×1.3 your power → when the LAST wave drops under 50% HP a MINI BOSS joins (HP / attack grow with the gap)
//  monsters > ×2   your power → ENRAGE: at 70% of the last wave every monster hits harder and faster, and the mini boss comes right then
// Winning with a mini boss on the field = a small Essence bonus.
const MB_R=1.3,EN_R=2,MB_SC=1.45;const MB_CH=120; // v16-236 (Marius): campaign mini boss / enrage only from chapter 5 (stage 5-1)
function mbWarn(ep,tp,camp){if(camp&&tsi<MB_CH||!(tp>0))return '';const r=ep/tp;if(r<=MB_R)return '';return '<div style="margin-top:4px;color:'+(r>EN_R?'#ff5252':'#ffb300')+';font-weight:700;font-size:.92em">⚠ '+(r>EN_R?'MINI BOSS + ENRAGE':'MINI BOSS')+' – monsters ×'+r.toFixed(1)+' your power</div>';}
function bEP(){const k=B.tw?B.tw.mul:stageMul(B.si)*stEase(B.si);let p=0;B.stage.w.forEach(w=>w.forEach(t=>{const M=MON[t];p+=(M.hp*.25+M.atk*6+M.def*4)*k;}));return p/B.stage.w.length*1.05;}
function mbInit(){B.rt=0;B.mb=null;B.enr=0;if(B.tw&&(B.tw.wb||B.tw.dg||B.tw.demo))return;if(!B.tw&&B.si<MB_CH)return;try{if(B.pw0>0)B.rt=bEP()/B.pw0;}catch(e){B.rt=0;}if(B.rt>MB_R&&!window.__SIM){fxImg('hm_ring');fxImg('hm_aura');fxImg(B.rt>EN_R?'mb_enr':'mb_warn');}}
function mbCheck(){if(!(B.rt>MB_R)||B.mb||B.wave!==B.stage.w.length-1||!B.lwMax)return;
  const hp=B.mons.reduce((a,m)=>a+(m.dead||m.mb?0:m.hp),0),trig=B.rt>EN_R?.7:.5;if(hp>B.lwMax*trig)return;
  const D=Math.min(3,B.rt-1);
  if(B.rt>EN_R){B.enr=1;const K=1+.2*Math.min(3,B.rt-1);for(const m of B.mons)if(!m.dead){m.atk*=K;m.as*=.8;m.enr=true;}}
  const ts=[...new Set(B.stage.w.flat())].filter(t=>MON[t].b!=='titan'&&MON[t].b!=='crusher'&&!MON[t].boss&&!MON[t].fly),t=(ts.length?ts:B.stage.w[B.stage.w.length-1]).slice().sort((a,b)=>MON[b].hp-MON[a].hp)[0];
  const m=mkMon(t,0);if(B.mod)twModMon(m);
  m.mb=1;m.boss=true;m.name='MINI BOSS';m.max=m.hp=Math.max(m.max*3,B.lwMax*(.5+.8*D));m.atk*=2+4*D;m.as*=.85;m.def*=1.5;m.H=(m.H||40)*MB_SC;
  m.x=W+40;m.d=.5;m.st='walk';B.mons.push(m);B.mb=m;B.bossBar=m;
  if(!B.sim){B.flash=.6;shake(16);punch(.05);}B.banner={boss:m,t:0,name:B.enr?'⚠ MINI BOSS + ENRAGE!':'⚠ WARNING! MINI BOSS',img:B.enr?'mb_enr':'mb_warn'};}
function mbPay(){if(!B.mb)return;try{const T=TE(),G=T.G,e=Math.max(1,Math.round(.3*T.ESS_Ui(B.tw&&B.tw.eq!=null?B.tw.eq:B.si)));G.ess=(G.ess||0)+e;T.save();T.toast('👹 MINI BOSS defeated! +'+T.nf(e)+' Essence',2600);}catch(e){}}
// v16-235 (Marius 23 nov: a 38 M team beat 107 M monsters): hero DEF from gear went up to ~390 → 92% less damage, but DEF counts almost nothing in POWER.
// Heroes now block at most DEF_CAP of a hit, so POWER shows the real strength again.
const DEF_CAP=.6;
function damage(src,tgt,mult,o){o=o||{};if(!tgt||tgt.dead)return 0;if(tgt.invT>0)return 0; // v16-439 SECOND WIND: immune 1 s
  if(tgt.hero&&!o.sure&&tgt.h&&tgt.h.id==='m5_8'&&!tgt.stun&&Math.random()<.3){pasTxt(tgt,1,'EVADE');tgt.sstep=1;return 0;} // Shade: 30% evade
  if(tgt.hero&&!o.sure){const dg=pv(tgt,'tuning',1);if(dg&&!tgt.stun&&Math.random()*100<dg){pasTxt(tgt,1,'DODGE');return 0;}}
  let a=src.atk*mult*(src.buff>0?1.3:1)*rnd(.9,1.1);if(src.hero&&src.skK>1&&(o.skill||mult>1.15))a*=src.skK; // v16-99: skill level (+6% skill damage per level)
  a*=tgt.hero?Math.max(1-DEF_CAP,100/(100+tgt.def*3)):100/(100+tgt.def*(tgt.abrk>0?.7:1)*3);/* v16-235: hero armor max -60% (DEF_CAP) */if(tgt.mark>0)a*=1.35;if(tgt.mcrown>0)a*=1.15;if(src.gstun>0)a*=.8;if(tgt.nmk>0&&src.hero)a*=1+(tgt.nmv||0);
  if(src.hero){let ld=0;for(const h of B.heroes)if(!h.dead)ld=Math.max(ld,pv(h,'all',0));if(ld)a*=1+ld/100;
    const th=pv(src,'paint',1);if(th&&tgt.slow>0)a*=1+th/100;const pr=pv(src,'inspect',1);if(pr&&tgt.mark>0)a*=1+pr/100;if(src.tl&&src.h&&src.h.id==='m5_11'&&tgt.burn>0)a*=1+TV(src);} // AFTERBURN (Ronin): more damage on burning enemies
  else if(tgt.hero){const ir=pv(tgt,'engine',0);if(ir)a*=1-ir/100;}
  if(tgt.hero&&tgt.h&&tgt.h.id==='m5_10'&&!src.hero&&!src.dead&&!o.skill&&!o.shock&&Math.abs(src.x-tgt.x)<90*S)B.fx.push({type:'call',t:0,d:.01,fn:()=>{if(!src.dead&&!tgt.dead){damage(tgt,src,.4,{noCrit:1,shock:1});if(!B.sim)B.fx.push({type:'bolt',x0:tgt.x,y0:headY(tgt)+20,x1:src.x,y1:headY(src)+16,t:0,d:.16,col:'#40c4ff'});}}}); // KILOWATT STATIC ARMOR: 40% shock back to close attackers
  if(tgt.defB>0)a*=.8;if(tgt.hero&&tgt.tl&&tgt.shield>0&&tgt.h&&tgt.h.id==='m5_9')a*=1-TV(tgt); // CRUMPLE ZONE talent (Anvil)if(src.weak>0)a*=.7;
  if(src.hero&&src.br==='ranger'&&!tgt.hero&&(tgt.boss||tgt.wbB))a*=1+RB_BOSS; // v16-349 ranger role
  if(o.skill&&src.hero&&BK(src,'shelter','b'))a*=1.15; // v16-439 IRON SHELTER: mage +15% skill damage
  if(tgt.wbB&&src.hero&&src.role===B.tw.weak)a*=1.3; // v16-60 WORLD BOSS: the weak class deals +30%
  if(B.tw&&B.tw.rd&&window.RAID){if(tgt.wbB&&src.hero){const k=RAID.mult(src.h?clsOf(src.h):src.role,o.skill||mult>1.15);if(!k){if(!B.sim&&B.t-(src.imT||-9)>1.2){src.imT=B.t;try{num(tgt.x+rnd(-30,30)*S,headY(tgt)+40*S,'IMMUNE','#b0bec5',0);}catch(e){}}return 0;}a*=k;}else if(tgt.hero&&!src.hero)a*=RAID.taken();} // v16-408 SERVER RAID: ×2 strong classes · immune classes deal 0 · raid weapon stats
  let ss=0;if(src.tl&&src.hero&&src.h&&src.h.id==='m5_8'&&!tgt.hero&&tgt.hp<tgt.max*.3)a*=1+TV(src); // EXECUTION talent (Shade)
  if(src.hero&&src.sstep&&!o.skill){ss=1;src.sstep=0;if(!B.sim)talTxt(src,'SHADOW STEP');}
  const crit=o.crit||ss||(src.hero&&tgt.vlock>0)||(!o.noCrit&&Math.random()<Math.min(src.hero?CRIT_CAP:1,src.crit+(src.critB>0?.15:0)+(src.hero&&BK(src,'cover','b')?.12:0)));if(crit)a*=src.cdm||CRIT_DM;if(crit&&B.tw&&B.tw.rd&&tgt.wbB&&src.hero&&window.RAID)a*=RAID.critK();
  if(!o.skill&&!B.sim&&src.h&&HITFX[src.h.id]&&!tgt.hero&&B.t-(src.hfxT||-9)>.2){src.hfxT=B.t;const H=HITFX[src.h.id];atl8(H.k,tgt,0,{d:.32,f0:crit?H.c:H.n0,n:4,hm:crit?.95:.7,min:60,mid:1});}
  a=Math.max(1,Math.round(a));let left=a;
  if(tgt.hero&&!src.hero&&BK(tgt,'shelter','b')){const p=Math.round(left*.3);left-=p;bondHit(tgt.bd.mate,p);} // v16-439 IRON SHELTER: the tank takes 30% for the mage
  if(tgt.shield>0){const s=Math.min(tgt.shield,left);tgt.shield-=s;left-=s;}
  tgt.hp-=left;tgt.flash=1;tgt.hurt=1;if(src.hero&&!tgt.hero)src.bsD=(src.bsD||0)+a;if(tgt.hero)tgt.bsT=(tgt.bsT||0)+a;if(tgt.hero&&tgt.h&&tgt.h.id==='m5_10')tgt.kAbs=(tgt.kAbs||0)+a; // v16-447 OVERLOAD (Kilowatt): damage taken charges his ultimate // v16-350 battle stats
  if(src.hero&&src.br==='warrior'&&!tgt.hero&&!src.dead&&src.hp<src.max){const lh=Math.min(src.max-src.hp,a*RB_LS[src.h.gr||0]/100);src.hp+=lh;src.bsH=(src.bsH||0)+lh;} // v16-349 warrior role: lifesteal
  if(!B.sim&&src.hero&&!tgt.hero&&!o.skill&&!LOWRES&&!(src.h&&HITFX[src.h.id])&&B.t-(tgt.elT||-9)>.12){tgt.elT=B.t;const [ex,ey]=sxy(tgt);elHit(src,ex,ey-(tgt.H||40)*.5*dsc(tgt.d));} // v16-322
  if(!B.sim){if(!tgt.hero&&!LOWRES&&B.t-(tgt.dbT||-9)>.14){tgt.dbT=B.t;const [hx,hy]=sxy(tgt);hitBits(hx,hy-(tgt.H||40)*.45*dsc(tgt.d),crit?4:2);}sfx(tgt.hero?'thud':crit?'crit':'hit');} // v16-319
  if(tgt.wbB){B.wbD+=left;if((o.skill||crit)&&!(tgt.hurtS>-2))tgt.hurtS=.45;if(tgt.hp<1)tgt.hp=tgt.max;} // v16-60: endless HP bars, only the damage counts
  if(ULT2&&o.skill&&src.hero&&!tgt.hero&&!B.sim&&!tgt.wbB&&tgt.hp>0&&B.fx.some(f=>f.type==='wide8'&&f.u===src&&!f.heroes&&f.t>f.ta-.25&&f.t<f.ta+.6)&&0)B.fx.push({type:'kb',m:tgt,t:0,d:.26,v:(tgt.boss?70:330)*S}); // v16-334: pushed back by the ultimate
  const [x]=sxy(tgt);const y=headY(tgt);
  if(FX2&&!B.sim&&!tgt.hero&&(o.skill||crit)){B.hs=Math.max(B.hs,o.skill?.06:.035);fxs('star_04','#ffffff',x,y+22*dsc(tgt.d),{d:.22,s0:20*S,s1:70*S,rot:rnd(0,1),ease:1});}
  num(x,y,(crit?'💥':'')+a,tgt.hero?'#ff8a80':crit?'#ffd54a':'#ffffff',crit?1:0);if(!tgt.hero){const n=B.nums[B.nums.length-1];n.dv=a;n.crit=crit;}
  if(tgt.hero&&!(tgt.enLock>0))tgt.en=Math.min(100,tgt.en+a/tgt.max*55*tgt.eg);
  if(src.hero&&!(src.enLock>0))src.en=Math.min(100,src.en+(o.skill?0:11*src.eg)); // v16-98: no charge for 3 s after an ultimate
  if(tgt.hp<=0&&tgt.hero&&tgt.tl&&tgt.h.id==='m5_2'&&!tgt.phx){tgt.phx=1;tgt.hp=Math.round(tgt.max*TV(tgt));tgt.st='idle';talTxt(tgt,'SECOND IGNITION!');if(!B.sim)B.fx.push({type:'ring',x:tgt.x,y:fy(tgt.d),t:0,d:.6,r:70*S,col:'#ff5252',ground:1});}
  else if(tgt.hp<=0&&tgt.hero&&!tgt.bwU&&BK(tgt,'wind','b')){tgt.bwU=1;tgt.hp=Math.round(tgt.max*.4);tgt.invT=1;tgt.st='idle';bondTxt(tgt,'SECOND WIND!','#69f0ae');} // v16-439
  else if(tgt.hp<=0){kill(tgt);const ad=pv(src,'tuning',0);if(ad&&!tgt.hero){src.aspdK=Math.max(src.aspd>0?(src.aspdK||0):0,ad/100);src.aspd=Math.max(src.aspd,4);pasTxt(src,0);}}
  else if(tgt.hero){if(tgt.hp<tgt.max*.3&&tgt.bgW!==B.wave&&BK(tgt,'guard','b')){tgt.bgW=B.wave;tgt.shield=Math.max(tgt.shield,tgt.max*.35);const T=tgt.bd.mate;T.taunt=Math.max(T.taunt,3);bondTxt(tgt,'BODYGUARD!','#ff8a65');} // v16-439
    const ls=pv(tgt,'engine',1);if(ls&&!tgt.ls&&tgt.hp<tgt.max*.35){tgt.ls=1;tgt.shield=Math.max(tgt.shield,tgt.max*ls/100);tgt.taunt=Math.max(tgt.taunt,3);pasTxt(tgt,1,'LAST STAND!');}
    if(tgt.hp<tgt.max*.3)for(const h of B.heroes){const ek=pv(h,'service',1);if(ek&&!h.dead&&h.ekCd<=0){h.ekCd=15;B.hsrc=h;heal(tgt,tgt.max*ek/100*(h.br==='support'?RB_SUP:1));B.hsrc=null;pasTxt(h,1);if(!B.sim)B.fx.push({type:'plus',u:tgt,t:0,d:.7});break;}}}
  return a;}
function heal(u,amt){if(B.hk>1&&u.hero)amt*=B.hk;if(u.dead||(B.mod==='noheal'&&u.hero))return;const a=Math.round(Math.min(amt,u.max-u.hp));u.hp+=a;if(a>0&&u.hero&&BK(u,'charge','b')&&B.t-(u.bcgT||-9)>.5){u.bcgT=B.t;u.en=Math.min(100,(u.en||0)+8);} /* v16-439 RECHARGE */if(a>0&&u.hero){const s=B.hsrc&&B.hsrc.hero?B.hsrc:null;if(s)s.bsH=(s.bsH||0)+a;}if(a>0){num(u.x,headY(u),'+'+a,'#69f0ae');if(!B.sim&&u.hero)sfx('heal');}}
function kill(u){if(!u.hero&&!B.sim)try{chunks(u);}catch(e){}u.hp=0;u.dead=true;u.deadT=0;u.st='dead';u.act=null;u.sP=null;u.sT=null;
  const [x,y]=sxy(u);
  if(u.hero){B.deaths++;smoke(x,y-20,6);num(x,headY(u)-10,'K.O.','#ff5252',1);if(!B.sim)sfx('ko');}
  else if(!B.sim)sfx(u.boss?'boom':'break');
  else{if(!B.sim){const n=B.t-(B.lastK||-9)<1.1?(B.kn||1)+1:1;B.kn=n;B.lastK=B.t;if(n>=2){B.combo={n,t:0};punch(.03+Math.min(3,n)*.01);}}
    const s=u.boss?3:MON[u.t].big;debris(x,y-u.H*.4*dsc(u.d),Math.round(10*s),['#9ea7ad','#607d8b','#ffca28','#424242','#b0bec5']);smoke(x,y-u.H*.4*dsc(u.d),Math.round(6*s),'rgba(60,60,60,.55)',s);sparks(x,y-u.H*.5*dsc(u.d),Math.round(12*s),'#ffab00',220);
    B.fx.push({type:'boom',x,y:y-u.H*.4*dsc(u.d),t:0,d:.45,r:28*s*S});shake(u.boss?16:4);
    if(FX2){const yy=y-u.H*.4*dsc(u.d);fxs('fire_01','#ff9100',x,yy,{d:.5,s0:20*S,s1:70*s*S,rot:rnd(0,TAU),ease:1});fxBurst(x,yy,'#ffab00',26*s*S);fxSmoke(x,yy,'#4e4e4e',Math.round(3+s),26*s*S);fxScorch(x,y,'#2b1a10',22*s*S);if(u.boss)B.hs=.25;}
    if(u.boss){B.flash=.8;punch(.09);}}}

// ---------------------------------------------------------------- v16-319 BATTLE JUICE (Marius 25 nov: the attack demo – "bagă și faza cu atacul")
// v16-322 (Marius: "the arrows etc. you showed in the demo – for everyone who has something"): every normal hero hit shows his element in his colour
// (King / electric heroes: small lightning · Nova, Vega: blue shards · Ignis, Lady: fire · paint heroes: paint drops · the rest: shards in their colour)
function elOf(u){const id=u.h&&u.h.id;if(id==='m5_0'||id==='m5_7'||id==='m5_10'||u.role==='elec')return'elec';if(id==='m5_4'||id==='m5_5')return'ice';if(id==='m5_2'||id==='m5_1'||id==='m5_11')return'fire';if(u.role==='paint'||id==='m5_6')return'paint';return'shard';}
function elHit(u,x,y){const col=(u.spr&&u.spr.col)||rageCol(u.h&&u.h.id),el=elOf(u),n=el==='elec'?5:7,A=[];for(let i=0;i<n;i++)A.push([i/n*TAU+rnd(-.3,.3),rnd(.7,1.2)]);B.fx.push({type:'elhit',x,y,t:0,d:.26,col,el,A});}
function shotFx(u,col){if(B.sim)return;u.rcl=.18;if(LOWRES)return;const [mx,my]=muzzle(u,30,40);B.fx.push({type:'mflash',x:mx,y:my,t:0,d:.12,col});}
function elDraw(g,f,k){g.save();g.globalCompositeOperation='lighter';
  if(f.type==='mflash'){const r=(14+20*k)*S,gg=g.createRadialGradient(f.x,f.y,1,f.x,f.y,r);gg.addColorStop(0,'#ffffff');gg.addColorStop(.35,f.col);gg.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=1-k;g.fillStyle=gg;g.beginPath();g.arc(f.x,f.y,r,0,TAU);g.fill();g.restore();return;}
  const a=1-k,R=(10+34*k)*S;g.globalAlpha=a;
  {const gg=g.createRadialGradient(f.x,f.y,1,f.x,f.y,R*.9);gg.addColorStop(0,f.col);gg.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a*.45;g.fillStyle=gg;g.beginPath();g.arc(f.x,f.y,R*.9,0,TAU);g.fill();g.globalAlpha=a;}
  if(f.el==='elec'){g.strokeStyle=f.col;g.lineWidth=2.4*S;g.lineCap='round';for(const [an,l] of f.A){let x=f.x,y=f.y;g.beginPath();g.moveTo(x,y);for(let j=1;j<=4;j++){const r=R*l*j/4;x=f.x+Math.cos(an)*r+Math.sin(j*7+an*5)*5*S;y=f.y+Math.sin(an)*r+Math.cos(j*5+an*3)*5*S;g.lineTo(x,y);}g.stroke();g.strokeStyle='#ffffff';g.lineWidth=1*S;g.stroke();g.strokeStyle=f.col;g.lineWidth=2.4*S;}}
  else if(f.el==='paint'){const P=['#e0457b','#29b6f6','#ffd21a','#76ff03',f.col];f.A.forEach(([an,l],i)=>{const r=R*l;g.fillStyle=P[i%P.length];g.beginPath();g.arc(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r+k*14*S,(4.5-2.5*k)*S,0,TAU);g.fill();});}
  else if(f.el==='fire'){f.A.forEach(([an,l],i)=>{const r=R*l*.8,x=f.x+Math.cos(an)*r,y=f.y+Math.sin(an)*r-k*16*S;g.fillStyle=i%2?'#ffab00':'#ff5722';g.beginPath();g.arc(x,y,(6-3.5*k)*S,0,TAU);g.fill();});}
  else{g.fillStyle=f.el==='ice'?'#e1f5fe':f.col;for(const [an,l] of f.A){const r0=R*l*.45,r1=R*l*1.05,ca=Math.cos(an),sa=Math.sin(an),w=.2;
      g.beginPath();g.moveTo(f.x+ca*r1,f.y+sa*r1);g.lineTo(f.x+Math.cos(an+w)*r0,f.y+Math.sin(an+w)*r0);g.lineTo(f.x+Math.cos(an-w)*r0,f.y+Math.sin(an-w)*r0);g.closePath();g.fill();}
    if(f.el==='ice'){g.strokeStyle=f.col;g.lineWidth=1.4*S;for(const [an,l] of f.A){const r0=R*l*.45,r1=R*l*1.05;g.beginPath();g.moveTo(f.x+Math.cos(an)*r1,f.y+Math.sin(an)*r1);g.lineTo(f.x+Math.cos(an+.2)*r0,f.y+Math.sin(an+.2)*r0);g.stroke();}}}
  g.restore();}
// Nova's normal shot = her real arrow (the spark-plug arrow of her ultimate) flying with a glowing trail
function arrowDraw(p,x,y){const T=p.tr||(p.tr=[]),L=T[T.length-1];T.push([x,y]);if(T.length>6)T.shift();
  const an=L?Math.atan2(y-L[1],x-L[0]):(p.tx>x?0:Math.PI),im=dropImg('m5_4');
  {const a=atl('hit_m5_4');if(a.naturalWidth){const c=Math.floor(B.real*14)%4,cw=a.naturalWidth/4,ch=a.naturalHeight/2,hh=46*S,ww=hh*cw/ch;g.save();g.translate(x,y);g.rotate(an);g.drawImage(a,c*cw,0,cw,ch,-ww*.8,-hh/2,ww,hh);g.restore();return;}} // v16-357 her spark-plug arrow (Marius' sheet)
  if(!im||!im.naturalWidth){g.save();g.strokeStyle='#9be7ff';g.lineWidth=3*S;g.beginPath();g.moveTo(x-Math.cos(an)*26*S,y-Math.sin(an)*26*S);g.lineTo(x,y);g.stroke();g.restore();return;}
  const ah=52*S,aw=ah*im.naturalWidth/im.naturalHeight,rot=an-Math.PI*.75;
  g.save();if(!LOWRES){g.globalCompositeOperation='lighter';for(let i=0;i<T.length-1;i++){const [px,py]=T[i];g.save();g.translate(px,py);g.rotate(rot);g.globalAlpha=.07+.07*i;g.drawImage(im,-aw*.3,-ah*.7,aw,ah);g.restore();}
    const gg=g.createRadialGradient(x,y,1,x,y,24*S);gg.addColorStop(0,'rgba(155,231,255,.8)');gg.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.7;g.fillStyle=gg;g.beginPath();g.arc(x,y,24*S,0,TAU);g.fill();g.globalCompositeOperation='source-over';}
  g.globalAlpha=1;g.translate(x,y);g.rotate(rot);g.drawImage(im,-aw*.3,-ah*.7,aw,ah);g.restore();}
function hitBits(x,y,n){for(let k=0;k<n;k++){const a=rnd(-Math.PI*.95,-Math.PI*.05),v=rnd(90,240)*S;part({x,y,vx:Math.cos(a)*v+60*S,vy:Math.sin(a)*v,g:900*S,life:rnd(.6,1),r:rnd(3.2,5.5)*S,col:['#b0bec5','#ffca28','#90a4ae','#8d6e63'][k%4],type:k%2?'bolt':'gear',vr:rnd(-14,14),floor:y+rnd(30,60)*S});}}
// the monster's own picture cut into 5 pieces that fly away, spin, bounce and fade (normal monsters with a picture, not bosses)
function chunks(u){const M=MON[u.t];if(!M||!M.sp||u.boss||u.mb||M.b||M.fly)return;const id=M.sp,d=MSPR[id];if(!d||!msprOK(id))return;
  let [r,c]=msprFrame(u,B.t);if(r>=100)return;let im=d.im,sx=c*d.w,sy=r*d.h;
  if(M.hue!=null&&FILT){const f=tintFr(d,id,M,r,c);if(!f)return;im=f;sx=0;sy=0;}
  const k=M.h/d.ih,sc=u.sc*(HM&&!B.tw?1.1:1),P=[];
  for(const [a,b,e,f] of [[0,0,.5,.55],[.5,0,1,.55],[0,.55,.4,1],[.4,.55,.75,1],[.75,.55,1,1]]){const pw=(e-a)*d.w,ph=(f-b)*d.h,px=a*d.w,py=b*d.h;
    const lx=-(-d.ax+px+pw/2)*k,ly=(-d.ay+py+ph/2)*k,side=(a+e)/2>.45?-1:1;
    P.push({sx:sx+px,sy:sy+py,w:pw,h:ph,x:u.sx+lx*sc,y:u.sy+ly*sc,vx:(side>0?rnd(60,240):rnd(-110,-30))*S,vy:rnd(-430,-260)*S,rot:0,vr:rnd(-7,7),fl:u.sy-ph*k*sc*.35});}
  u.chk=1;B.fx.push({type:'chunks',t:0,d:1.7,im,k:k*sc,P});}
function chunksStep(f,dt){for(const p of f.P){p.vy+=950*S*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;if(p.y>p.fl&&p.vy>0){p.y=p.fl;p.vy*=-.32;p.vx*=.55;p.vr*=.5;}}}
function chunksDraw(g,f){const k=f.t/f.d,A=k>.7?(1-k)/.3:1;
  for(const p of f.P){g.save();g.globalAlpha=A;g.translate(p.x,p.y);g.rotate(p.rot);g.scale(-f.k,f.k);g.drawImage(f.im,p.sx,p.sy,p.w,p.h,-p.w/2,-p.h/2,p.w,p.h);g.restore();}g.globalAlpha=1;}
// sounds made in code (Web Audio, no files): metal hits, crits, shots, explosions, breaking monsters, victory. PROFILE → SOUND can switch them off.
// v16-380: the sound engine moved to settings.js (TE_SFX) – one engine for the whole game, one SOUND EFFECTS switch in ⚙ SETTINGS
function sfx(kind){if(window.TE_SFX&&!window.__SIM)window.TE_SFX(kind);}
// projectiles
function shoot(src,tgt,type,mult,o){if(src.hero&&!B.sim)sfx('shot');const [x,y]=sxy(src);const mz=src.hero&&sprOK(src.spr)?muzzle(src):null;B.proj.push(Object.assign({src,tgt,type,mult,x:mz?mz[0]:src.x+src.face*14*S,d:src.d,h:mz?fy(src.d)-mz[1]:(src.fly?44:34)*dsc(src.d),t:0,spd:type==='wrench'?420:type==='bomb'?300:360,rot:0},o||{}));}
function projUpdate(p,dt){
  const tg=p.tgt;if(!p.tx||(tg&&!tg.dead)){if(tg){p.tx=tg.x;p.td=tg.d;}}
  const dx=p.tx-p.x,dd=(p.td-p.d)*(FY1-FY0),L=Math.hypot(dx,dd);const step=p.spd*S*dt;
  p.rot+=dt*18;
  if(p.type==='bomb'||p.type==='wrench'||p.type==='acid'){p.t+=dt;}
  if(L<=step+2){p.x=p.tx;p.d=p.td;projHit(p);return true;}
  p.x+=dx/L*step;p.d+=dd/L*step/(FY1-FY0);
  if(p.type==='bomb'||p.type==='acid'){p.h=Math.max(10,p.h0?p.h0:(p.h0=p.h))+Math.sin(Math.min(1,p.t*p.spd*S/(p.L0||(p.L0=L+1)))*Math.PI)*(p.type==='acid'?45:60);}
  if(FX2&&p.type==='wrench')fxs('circle_05','#ffd54a',p.x,fy(p.d)-p.h,{d:.3,s0:30*S,s1:4*S,a0:.7});
  if(p.type==='fire'&&Math.random()<.7)part({x:p.x,y:fy(p.d)-p.h,vx:rnd(10,30),vy:rnd(-20,5),life:.3,r:rnd(3,5),col:Math.random()<.5?'rgba(255,160,0,.8)':'rgba(255,60,0,.7)',type:'flame'});
  if(p.type==='acid'&&Math.random()<.4)part({x:p.x,y:fy(p.d)-p.h,vx:0,vy:30,g:200,life:.35,r:1.8,col:'#b2ff59',type:'spark'});
  if(p.type==='smoke'&&Math.random()<.5)part({x:p.x,y:fy(p.d)-p.h,vx:rnd(-10,10),vy:rnd(-10,10),life:.4,r:rnd(3,5),col:'rgba(90,90,90,.45)',type:'smoke'});
  if(p.type==='paint'&&Math.random()<.4)part({x:p.x,y:fy(p.d)-p.h,vx:0,vy:20,g:200,life:.3,r:1.6,col:p.col,type:'spark'});
  return false;}
function projHit(p){const s=p.src,[x,y0]=[p.x,fy(p.d)],y=y0-p.h;
  if(p.type==='arrow'){damage(s,p.tgt,p.mult);sparks(x,y,6,'#e0f7fa');if(p.tgt)mythHit(s,p.tgt,x,y);return;}
  if(p.type==='bolt'||p.type==='wrench'){damage(s,p.tgt,p.mult,{skill:p.type==='wrench'});sparks(x,y,8,'#ffe082');if(p.type==='wrench'){shake(5);B.fx.push({type:'ring',x,y,t:0,d:.3,r:30*S,col:'#ffd54a'});fxBurst(x,y,'#ffd54a',44*S);fxSpark(x,y,'#ffd54a',6,24*S);}else if(FX2)fxs('flare_01','#e0f7fa',x,y,{d:.18,s0:14*S,s1:46*S});
    if(s.role==='service'&&++s.hits%3===0){const w=alive(B.heroes).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){heal(w,w.max*.06);B.fx.push({type:'plus',u:w,t:0,d:.7});}}}
  else if(p.type==='paint'){damage(s,p.tgt,p.mult);const sp=pv(s,'paint',0);if(sp&&p.tgt&&!p.tgt.dead)p.tgt.slow=Math.max(p.tgt.slow,sp);for(const m of alive(B.mons))if(m!==p.tgt&&Math.abs(m.x-x)<35*S&&Math.abs(m.d-p.d)<.12)damage(s,m,p.mult*.6,{noCrit:1});
    for(let k=0;k<10;k++)part({x,y,vx:rnd(-90,90),vy:rnd(-120,10),g:380,life:.5,r:rnd(1.5,3),col:p.col,type:'spark'});}
  else if(p.type==='smoke'){damage(s,p.tgt,p.mult);smoke(x,y,5,'rgba(80,80,80,.5)');}
  else if(p.type==='acid'){damage(s,p.tgt,p.mult);for(const h of alive(B.heroes))if(h!==p.tgt&&Math.hypot(h.x-x,(h.d-p.d)*(FY1-FY0)*1.25)<38*S)damage(s,h,p.mult*.45,{noCrit:1});
    B.fx.push({type:'ring',x,y:y0,t:0,d:.4,r:34*S,col:'#76ff03',ground:1});for(let k=0;k<12;k++)part({x,y,vx:rnd(-80,80),vy:rnd(-110,0),g:380,life:.5,r:rnd(1.5,3),col:k%2?'#76ff03':'#c6ff00',type:'spark'});}
  else if(p.type==='wave'){damage(s,p.tgt,p.mult);if(p.tgt&&!p.tgt.dead)p.tgt.slow=Math.max(p.tgt.slow,2);B.fx.push({type:'ring',x,y,t:0,d:.35,r:26*S,col:'#ffe082'});}
  else if(p.type==='fire'){damage(s,p.tgt,p.mult);sparks(x,y,8,'#ff9100');smoke(x,y,2,'rgba(60,40,30,.45)');}
  else if(p.type==='bomb'){const P=p.p||{},R=(P.rad||100)*S;B.fx.push({type:'paintBoom',x,y:y0,t:0,d:.6,r:R});if(s.spr&&s.spr.bi)B.fx.push({type:'sprBoom',x,y:y0,t:0,d:.7,r:R,im:s.spr.bi});
    if(FX2){const pc=['#e0457b','#29b6f6','#ffd21a','#76ff03','#d05cff'];for(let k=0;k<7;k++){const a=k/7*TAU;fxs('smoke_04',pc[k%5],x+Math.cos(a)*R*.35,y0-14+Math.sin(a)*R*.12,{add:0,d:rnd(.8,1.1),s0:30*S,s1:R*rnd(1.1,1.5),a0:.8,rot:rnd(0,TAU),vr:rnd(-1,1),vx:Math.cos(a)*40*S,vy:-20*S,drag:1.5,ease:1});}
      fxBurst(x,y0-14,'#ff4fd8',60*S);fxShock(x,y0,'#d05cff',R*.6);for(let k=0;k<5;k++)fxScorch(x+rnd(-R,R)*.6,y0+rnd(-8,8),pc[k],R*.35,4);}if(P.puddle!==undefined?P.puddle:!P.pal)B.fx.push({type:'puddle',x,y:y0,d0:p.d,t:0,d:4,r:R*.85,src:s,tick:0});shake(8);
    const cols=P.pal||['#e0457b','#29b6f6','#ffd21a','#76ff03','#d05cff'];for(let k=0;k<40;k++){const a=rnd(0,TAU),v=rnd(60,260);part({x,y:y0-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-120,g:420,life:rnd(.5,.9),r:rnd(2,4),col:cols[k%5],type:'spark'});}
    for(const m of alive(B.mons))if(Math.hypot(m.x-x,(m.d-p.d)*(FY1-FY0)*1.25)<R){damage(s,m,p.mult||1.8,{skill:1});m.slow=Math.max(m.slow,P.slow||(P.pal?0:4));if(P.stun)m.stun=Math.max(m.stun,P.stun);if(P.mark)m.mark=Math.max(m.mark,P.mark);if(P.weak)m.weak=Math.max(m.weak,P.weak);if(P.burn)burnOn(m,s);}}}

// ---------------------------------------------------------------- hero skills
function canCast(u){return B.phase==='fight'&&!u.dead&&u.en>=100&&u.stun<=0&&!u.act&&alive(B.mons).length>0;}
function cast(u){if(!canCast(u))return;u.en=0;u.rageT=B.t;u.enLock=3;B.flash=.15;if(!B.sim)sfx(u.h&&u.h.gr===5?'ult':'sk_'+(u.br||'warrior'));if(FX2&&!sprOK(u.spr))fxAura(u); // v16-40: heroes with Marius' pictures show only the effect drawn in their own skill animation
  if(!(B.banner&&B.banner.img))B.banner={u,t:0,name:skOf(u.h).sk}; // v16-237: the MINI BOSS picture banner is not cut by a skill banner
  const R=u.role,ms=alive(B.mons);
  if(LEGFX[u.h.id]&&!B.sim)LEGFX[u.h.id](u,ms);
  if(SKF[u.h.id]){B.hk=u.skK||1;try{supSh(u,()=>SKF[u.h.id](u,ms));}finally{B.hk=1;}return;}
  const P=skp(u);
  if(R==='engine'){const c=cluster(ms,(P.rad||95)*S)||ms[0];u.act={k:'leap',t:0,dur:.55,x0:u.x,d0:u.d,x1:c.x-24*S,d1:c.d,p:P};u.st='leap';}
  else if(R==='tuning'){u.act={k:'dash',t:0,x0:u.x,d0:u.d,hit:new Set(),back:false,mult:P.mult,band:P.band,col:P.col,p:P};u.st='dash';if(P.aspd)teamBuff({aspd:P.aspd,aspdK:.25,col:'#40c4ff',txt:'SPEED UP'});}
  else if(R==='all'){u.act={k:'cast',t:0,dur:.6,fire:()=>{for(const m of alive(B.mons)){B.fx.push({type:'gear',x:m.x+rnd(-10,10),tgt:m,y0:-40,t:-rnd(0,.5),d:.55,src:u,r:rnd(14,20)*S});}
      for(let k=0;k<8;k++)B.fx.push({type:'gear',x:rnd(W*.3,W),tgt:null,y0:-40,t:-rnd(0,.8),d:.55,src:u,r:rnd(8,14)*S,dl:rnd(0,1)});
      for(const h of alive(B.heroes)){h.buff=6;B.fx.push({type:'plus',u:h,t:0,d:.7,col:'#ffab00',txt:'ATK+30%'});}}};u.st='cast';}
  else{u.act={k:'cast',t:0,dur:R==='service'||R==='inspect'?.5:.35,fire:()=>skillFire(u)};u.st='cast';}}
function supSh(u,fn){const s0=B.heroes.map(h=>h.shield||0),hs=B.hsrc;B.hsrc=u;try{return fn();}finally{B.hsrc=hs;let g=0;B.heroes.forEach((h,i)=>{let d=(h.shield||0)-s0[i];if(d>0){if(u.br==='support'){h.shield+=d*(RB_SUP-1);d*=RB_SUP;}g+=d;}});if(u.hero)u.bsS=(u.bsS||0)+g;}} // v16-349 support role: +20% shields · v16-350: battle stats (heals / shields given)
function skillFire(u){B.hk=u.skK||1;try{return supSh(u,()=>skillFire0(u));}finally{B.hk=1;}}
function skillFire0(u){const R=u.role,ms=alive(B.mons);if(!ms.length)return;
  const P=skp(u);
  if(P.snipe){const t=ms.slice().sort((a,b)=>b.hp-a.hp)[0],[bx,by]=muzzle(u,20,44),x=t.x,y=headY(t)+22*dsc(t.d);B.fx.push({type:'beam',x0:bx,y0:by,x1:x,y1:y,t:0,d:.5,col:P.col,w:14});
    damage(u,t,P.mult||4.5,{crit:1,skill:1});t.mark=Math.max(t.mark,6);shake(10);B.fx.push({type:'ring',x,y,t:0,d:.4,r:50*S,col:P.col});if(FX2){fxBurst(x,y,P.col,70*S);fxs('flare_01','#ffffff',x,y,{d:.3,s0:20*S,s1:110*S});}return;}
  if(P.wave||R==='inspect'){B.fx.push({type:'scan',x:u.x,t:0,d:.7,src:u,hit:new Set(),p:P});if(P.crit||P.atk)teamBuff({crit:P.crit,atk:P.atk,col:P.col,txt:P.crit?'CRIT UP':'ATK+30%'});return;}
  if(P.coil){B.fx.push({type:'coil',x:u.x+50*S,dd:u.d,t:0,d:4,tick:0,src:u});return;}
  if(R==='service'){const low=P.low&&alive(B.heroes).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
    for(const h of alive(B.heroes)){heal(h,h.max*(P.heal||.32));const hd=P.hotT||4;if(P.hot!==0){h.hotS=B.hsrc;h.hot=hd;h.hotA=h.max*(P.hot||.12)/hd;}if(P.cleanse)h.stun=0;if(P.shield)h.shield=Math.max(h.shield,h.max*P.shield);if(h===low){heal(h,h.max*P.low);num(h.x,headY(h)-16,'PATCHED!','#b2ff59',1);}
      if(!u.noFx)B.fx.push({type:'oil',u:h,t:0,d:.9});   // v16-125: Big Mo shows his own dome instead
      if(FX2&&!u.noFx){const hx=h.x,hy=fy(h.d),hh=dsc(h.d);fxs('magic_02','#69f0ae',hx,hy,{ground:1,d:1,s0:20*S,s1:90*S,sy:.34,vr:2.5,ease:1});fxs('light_02','#69f0ae',hx,hy-36*hh,{d:.7,s0:30*S,s1:100*S,a0:.8,ease:1});fxs('trace_01','#b9f6ca',hx,hy-50*hh,{d:.6,s0:110*S,s1:150*S,sx:1.6,a0:.7});fxSpark(hx,hy-40*hh,'#69f0ae',5,22*S);}}
    if(P.atk||P.def)teamBuff({atk:P.atk,def:P.def,col:P.col,txt:P.atk?'ATK+30%':'DEF UP'});}
  else if(R==='paint'){const c=cluster(ms,(P.rad||100)*S);shoot(u,c,'bomb',P.mult||1.8,{spd:340,p:P});}
  else if(R==='elec'&&P.allz){for(const m of ms){B.fx.push({type:'bolt',x0:m.x+rnd(-20,20)*S,y0:FY0-150*S,x1:m.x,y1:headY(m)+22*dsc(m.d),t:-rnd(0,.25),d:.3,col:u.spr&&u.spr.col||'#80d8ff'});damage(u,m,P.mult,{skill:1});m.stun=Math.max(m.stun,P.stun);B.fx.push({type:'ring',x:m.x,y:fy(m.d),t:0,d:.5,r:40*S,col:'#80d8ff',ground:1});if(FX2)fxBolt(m.x,FY0-150*S,m.x,headY(m)+22*dsc(m.d),'#80d8ff',40);}shake(8);}
  else if(R==='elec'){let cur=u,used=[];const chain=[];for(let k=0;k<(P.jumps||6);k++){let pool=ms.filter(m=>!m.dead&&!used.includes(m));if(!pool.length){used=[];pool=ms.filter(m=>!m.dead&&m!==cur);}if(!pool.length)break;
      const n=nearest(cur,pool);chain.push([cur,n]);used.push(n);cur=n;}
    chain.forEach(([a,b],k)=>B.fx.push({type:'chain',a,b,t:-k*.08,d:.35,src:u,mult:(P.mult||2)*Math.pow(P.decay||.9,k),stun:P.stun,done:false}));}
  else if(R==='crew'){const t=nearest(u,ms);shoot(u,t,'wrench',2.5,{spd:440});}}

// ---------------------------------------------------------------- v16-14: unique skills (Legendary / Mythic)
function teamBuff(o){for(const h of alive(B.heroes)){if(o.atk){h.buff=Math.max(h.buff,o.atk);}if(o.aspd){h.aspdK=Math.max(h.aspd>0?(h.aspdK||0):0,o.aspdK);h.aspd=Math.max(h.aspd,o.aspd);}
  if(o.def)h.defB=Math.max(h.defB,o.def);if(o.crit)h.critB=Math.max(h.critB,o.crit);B.fx.push({type:'plus',u:h,t:0,d:.8,col:o.col||'#ffab00',txt:o.txt});}}
function imgFx(k,x,y,w,d,o){B.fx.push(Object.assign({type:'imgfx',k,x,y,w,t:0,d},o||{}));}
function burnOn(m,src){m.burn=4;m.burnSrc=src;}
// v16-256 (Marius: "keep what I gave you"): when the hero's own effect sheet (fxs) is loaded, the extra code-drawn effects of his skill are skipped
// v16-498 (Marius 6 dec: „vezi și skill-urile să fie la 60 fps”): skill effect sheets (atl8 ult_*, sheet8 fxs_*, fx24) had 8-24 frames over ~1 s = 8-24 fps.
// XF8 draws frame c and blends into c+1 by the fraction left (same curve as the a60 skill fire) → smooth at the screen rate. LOWRES = old (one frame).
function XF8(g,A,q,n,draw){const c=Math.min(n-1,Math.floor(q)),fr=q-c;let lo=false;try{lo=LOWRES;}catch(e){}if(lo||c>=n-1||fr<.04){g.globalAlpha=A;draw(c);return;}g.globalAlpha=A*(1-fr*fr);draw(c);g.globalAlpha=A*Math.min(1,fr*1.6);draw(c+1);}
const FV8=u=>!!(u&&u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth);
// v16-354: Mythic effect pictures (Marius' own sheets, 4x2 atlases on transparent) – ult impact, status after the ult, status icon, basic hit
const ATL={};function atl(k){if(!ATL[k]){try{if(ULT60[k])ult60(k);}catch(e){}}if(!ATL[k])bmpLoad(ATL,k,'img/fx/'+k+(LOWRES&&k.indexOf('sti_')!==0?'_low':'')+'.webp');return ATL[k];} // v16-493: bmpLoad
const MST={mcrown:{k:'st_m5_0',ic:'sti_m5_0',dur:4},abrk:{k:'st_m5_1',ic:'sti_m5_1',dur:5},paura:{k:'st_m5_2',ic:'sti_m5_2',dur:6,hero:1},gstun:{k:'st_m5_3',ic:'sti_m5_3',dur:4,noburn:1},nmark:{k:'st_m5_4',ic:'sti_m5_4',dur:6,noburn:1},vlock:{k:'st_m5_5',ic:'sti_m5_5',dur:4,noburn:1},cpaint:{k:'st_m5_6',ic:'sti_m5_6',dur:5,noburn:1},pshield:{k:'st_m5_7',ic:'sti_m5_7',dur:5,hero:1},shaunt:{k:'st_m5_8',ic:'sti_m5_8',dur:3,noburn:1},adaze:{k:'st_m5_9',ic:'sti_m5_9',dur:2,noburn:1},kshort:{k:'st_m5_10',ic:'sti_m5_10',dur:1.5,noburn:1},rburn:{k:'st_m5_11',ic:'sti_m5_11',dur:4}}; // rburn: Ronin's BURN (look + icon, burns 4 s) // adaze: look + icon of Anvil's stun // shaunt: look + icon of Shade's slow // pshield: look + icon of Doc Volta's shield on the mechanics // cpaint: look + icon of Chroma's 'weak' // vlock: LOCK-ON – every hit on it is critical // nmark: look + icon of Nova's MARKED // gstun: SHIELD STUN – the monster deals −20% damage // paura: PHOENIX AURA on mechanics (look + icon; the −20% is the REBIRTH FLAME team buff) // mcrown: burns +15% damage taken · abrk: ARMOR BREAK −30% DEF, burns
const MYFX={m5_0:['ult_m5_0','st_m5_0','sti_m5_0'],m5_1:['ult_m5_1','st_m5_1','sti_m5_1','hit_m5_1'],m5_2:['ult_m5_2','st_m5_2','sti_m5_2','hit_m5_2'],m5_3:['ult_m5_3','st_m5_3','sti_m5_3','hit_m5_3'],m5_4:['ult_m5_4','st_m5_4','sti_m5_4','hit_m5_4'],m5_5:['ult_m5_5','st_m5_5','sti_m5_5','hit_m5_5'],m5_6:['ult_m5_6','st_m5_6','sti_m5_6','hit_m5_6'],m5_7:['ult_m5_7','st_m5_7','sti_m5_7','hit_m5_7'],m5_8:['st_m5_8','sti_m5_8','hit_m5_8'],m5_9:['ult_m5_9','st_m5_9','sti_m5_9','hit_m5_9'],m5_10:['ult_m5_10','st_m5_10','sti_m5_10','hit_m5_10'],m5_11:['ult_m5_11','st_m5_11','sti_m5_11','hit_m5_11']};
const HITFX={m5_1:{k:'hit_m5_1',n0:0,c:4},m5_2:{k:'hit_m5_2',n0:4,c:4},m5_3:{k:'hit_m5_3',n0:0,c:4},m5_4:{k:'hit_m5_4',n0:4,c:4},m5_5:{k:'hit_m5_5',n0:4,c:4},m5_6:{k:'hit_m5_6',n0:4,c:4},m5_7:{k:'hit_m5_7',n0:4,c:4},m5_8:{k:'hit_m5_8',n0:0,c:4},m5_9:{k:'hit_m5_9',n0:0,c:4},m5_10:{k:'hit_m5_10',n0:0,c:4},m5_11:{k:'hit_m5_11',n0:0,c:4}}; // basic hit pictures: n0 = first frame of the normal hit, c = critical
// v16-364: the new Legendaries' own skill pictures (Marius' sheets, img/fx/lfx_<id>.webp) drawn over their class skill
const LEGFX={m4_6:u=>atl8('lfx_m4_6',u,.35,{d:1.1,hm:1.35}),
 m4_7:(u,ms)=>{let i=0;for(const m of ms)if(Math.abs(m.d-u.d)<.2)atl8('lfx_m4_7',m,.3+i++*.06,{d:.8,hm:1.3});},
 m4_8:(u,ms)=>{let tg=ms[0];for(const m of ms)if(m.hp>tg.hp)tg=m;for(let k=0;k<4;k++)atl8('lfx_m4_8',tg,.45+k*.12,{d:.35,f0:4,n:4,hm:.9,mid:1});},
 m4_9:(u,ms)=>{const c=cluster(ms,110*S)||ms[0];let i=0;for(const m of ms)if(Math.hypot(m.x-c.x,(m.d-c.d)*(FY1-FY0)*1.25)<110*S)atl8('lfx_m4_9',m,.55+i++*.05,{d:.5,f0:4,n:4,hm:1.3});},
 m4_10:u=>{let i=0;for(const h of alive(B.heroes))atl8('lfx_m4_10',h,.4+i++*.05,{d:1.1,hm:1.3});}};
function mstat(m,s,src,delay){if(!m||m.dead)return;const D=MST[s].dur; // v16-363: the effect counts right away, also in simulated / swept battles (was only when drawn)
  if(!MST[s].hero&&!MST[s].noburn){burnOn(m,src);m.burn=Math.max(m.burn,D);}m[s]=Math.max(m[s]||0,D);
  if(!B.sim)B.fx.push({type:'mstat',s,t:-(delay||0),d:D+.6,tgt:m,x:m.x,dd:m.d,src,on:1});}
// v16-500 „60 fps” pozele skill-urilor pe ținte (Marius 7 dec): intermediare optical flow (tools/ult60.py → img/fx/ult_<id>_60.webp), t[i] = primul intermediar al trecerii i→i+1 (-1 = topire XF8). LOWRES = vechi.
const ULT60=/*ULT60*/{"ult_m5_10":{"c":8,"w":236.25,"h":315.0,"t":[0,2,4,6,-1,8,10]},"ult_m5_11":{"c":8,"w":225.0,"h":225.0,"t":[0,2,4,6,8,10,12,14,16,18,20,22,24,-1,-1,-1]},"ult_m5_2":{"c":8,"w":247.5,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_3":{"c":8,"w":240.75,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_4":{"c":8,"w":264.75,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_7":{"c":8,"w":244.5,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_9":{"c":8,"w":258.0,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_0":{"c":8,"w":243.0,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_1":{"c":8,"w":267.0,"h":315.0,"t":[0,2,4,6,8,10,12]},"ult_m5_5":{"c":8,"w":255.75,"h":315.0,"t":[0,2,4,6,-1,-1,8]},"ult_m5_6":{"c":6,"w":265.5,"h":315.0,"t":[0,2,-1,4,-1,-1,-1]}}/*END*/,ULT60I={};window.__ULT60I=ULT60I;function ult60(k){const m=ULT60[k];let lo=false;try{lo=LOWRES;}catch(e){}if(!m||lo||window.__NOU60)return null;if(!ULT60I[k])bmpLoad(ULT60I,k,'img/fx/'+k+'_60.webp');const im=ULT60I[k];return im&&(im.naturalWidth||im.width)?im:null;}
function XU8(g,A,q,n,k,draw,x,y,w,h){const m=ULT60[k],im=m&&ult60(k);if(!im)return XF8(g,A,q,n,draw);const c=Math.min(n-1,Math.floor(q)),s=Math.round((q-c)*3);if(c>=n-1||s===0){g.globalAlpha=A;draw(c);return;}if(s===3){g.globalAlpha=A;draw(c+1);return;}const t=m.t[c];if(t==null||t<0)return XF8(g,A,q,n,draw);const j=t+s-1;g.globalAlpha=A;g.drawImage(im,(j%m.c)*m.w,Math.floor(j/m.c)*m.h,m.w,m.h,x,y,w,h);}
function atl8(k,m,delay,o){B.fx.push(Object.assign({type:'atl8',k,t:-(delay||0),d:.9,tgt:m,x:m.x,dd:m.d,f0:0,n:8,hm:1.9},o||{}));}
const WIDE8={},WIDEI={};
// v16-wide: WD(u) = his wide sheet is loaded; pushWide = the wide effect, main impact (frame 5) exactly ta s after now, then 1.5 s to fade
const DROP8={m5_4:'img/fx/drop_m5_4.webp',m5_2:'img/fx/drop_m5_2.webp'},DROPI={};function dropImg(id){if(!DROP8[id])return null;let i=DROPI[id];if(!i){i=DROPI[id]=new Image();i.decoding='async';i.src=DROP8[id];warmIm(i);}return i;}
// v16-297 (Marius): Mythic team effects drawn ON every ally (8 frames, 4x2 atlas of 192x256, ground ring 90/512 above the cell bottom), slightly staggered
const ALLY8={m5_0:'img/fx/ally_m5_0.webp',m5_1:'img/fx/ally_m5_1.webp',m5_2:'img/fx/ally_m5_2.webp',m5_2r:'img/fx/ally_m5_2r.webp'},ALLYI={};function allyImg(id){if(!ALLY8[id])return null;let i=ALLYI[id];if(!i){i=ALLYI[id]=new Image();i.decoding='async';i.src=ALLY8[id];warmIm(i);}return i;}
function allyFx(id,hs,d){return false; /* v16-314 (25 nov, Marius): no more Mythic effects on teammates (BUFF / HEAL / REVIVE) – too many effects on the map; the ultimates stay */const im=allyImg(id);if(!im||!im.naturalWidth)return false;let k=0;for(const h of (hs||alive(B.heroes)))B.fx.push({type:'ally8',t:-(k++)*.06,d:d||1.3,im,u:h});return true;}
function WD(u){const i=u&&u.h&&wideImg(u.h.id);return !!(i&&i.naturalWidth);}
// v16-321 (Marius: 'Nova – the arrows don't come from the top and it's too fast'): with his 23-24 frame sheets the picture's impact = the moment of the damage (end of the cast)
const WTA={m5_9:1.2,m5_7:1.2,m5_2:1.5,m5_3:1.2,m5_4:1.5,m5_5:1.2,m5_6:2.0};
// v16-334 (Marius 25 nov: "skill-urile nu-mi plac așa mult" – no new sheets): ULT2 = the ultimate picture is a bit smaller (the fight stays visible),
// the part after the impact is shorter (1.0 s, was 1.5) and the enemies REACT on the impact: pushed back + a short hit-stop + camera punch
const ULT2=1;
// v16-334 BLEND (Marius 25 nov: "skill-urile nu par la locul lor, nu aparțin de joc"): the ultimate picture is melted INTO the scene instead of pasted on it –
// 1) tinted a little with the scene's own light (average colour of the battle background), 2) soft edges (no sticker cut), 3) the bright parts glow into the scene
// (additive pass), 4) a ground shadow + a coloured light pool on the floor under it, pulsing at the impact. Off on LOWRES.
const WBL={c:null,x:null};let WPASS=0; // WPASS 1 = the ultimate is drawn on the GROUND (under the fighters), 0 = only a light glow over them

function sceneTint(){try{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(cv,0,0,cv.width,cv.height*.75,0,0,1,1);const d=x.getImageData(0,0,1,1).data;return [d[0],d[1],d[2]];}catch(e){return null;}}
function skillCol(im,N){if(im._sc)return im._sc;try{const c=document.createElement('canvas');c.width=40;c.height=14;const x=c.getContext('2d'),fh=im.naturalHeight/N,r=Math.floor(N*.5);x.drawImage(im,0,r*fh,im.naturalWidth,fh,0,0,40,14);
  const d=x.getImageData(0,0,40,14).data;let R=0,G=0,Bc=0,n=0;for(let i=0;i<d.length;i+=4){const a=d[i+3],l=d[i]+d[i+1]+d[i+2];if(a>140&&l>360){R+=d[i];G+=d[i+1];Bc+=d[i+2];n++;}}
  im._sc=n?[R/n|0,G/n|0,Bc/n|0]:[255,200,120];}catch(e){im._sc=[255,200,120];}return im._sc;}
function wideBlend(f,im,c,fh,dx,dy,dw,dh,a){const fw=im.naturalWidth;const ov=f.tint&&!f.heroes&&!WPASS;if(LOWRES||!f.tint){g.globalAlpha=a;g.drawImage(im,0,c*fh,fw,fh,dx,dy,dw,dh);return;}
  let o=WBL.c;if(!o){o=WBL.c=document.createElement('canvas');WBL.x=o.getContext('2d');}const ow=Math.min(600,fw),oh=Math.round(ow*fh/fw);if(o.width!==ow||o.height!==oh){o.width=ow;o.height=oh;}
  const x=WBL.x;x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,ow,oh);x.drawImage(im,0,c*fh,fw,fh,0,0,ow,oh);
  const t=f.tint;x.globalCompositeOperation='source-atop';x.globalAlpha=.22;x.fillStyle='rgb('+t[0]+','+t[1]+','+t[2]+')';x.fillRect(0,0,ow,oh); // scene light
  x.globalCompositeOperation='destination-in';x.globalAlpha=1;const e=Math.round(ow*.07),gl=x.createLinearGradient(0,0,ow,0);gl.addColorStop(0,'rgba(0,0,0,0)');gl.addColorStop(e/ow,'#000');gl.addColorStop(1-e/ow,'#000');gl.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gl;x.fillRect(0,0,ow,oh);
  const gt=x.createLinearGradient(0,0,0,oh);gt.addColorStop(0,'rgba(0,0,0,0)');gt.addColorStop(.1,'#000');gt.addColorStop(1,'#000');x.fillStyle=gt;x.fillRect(0,0,ow,oh); // soft edges
  if(!ov){g.globalAlpha=a;g.drawImage(o,dx,dy,dw,dh);}g.globalCompositeOperation='lighter';g.globalAlpha=a*(ov?.4:.22);g.drawImage(o,dx,dy,dw,dh);g.globalCompositeOperation='source-over';}
function wideGround(f,im,N,cx,gy,w,q,IP,A){if(LOWRES||!f.tint)return;const sc=skillCol(im,N),p=Math.max(0,1-Math.abs(q-IP)/3),rx=w*.42,ry=26*S;
  g.save();g.globalAlpha=A*.32;g.fillStyle='#000';g.beginPath();g.ellipse(cx,gy-4*S,rx,ry,0,0,TAU);g.fill();
  g.globalCompositeOperation='lighter';const r=g.createRadialGradient(cx,gy-6*S,0,cx,gy-6*S,rx);r.addColorStop(0,'rgba('+sc[0]+','+sc[1]+','+sc[2]+','+(.25+.45*p)+')');r.addColorStop(1,'rgba('+sc[0]+','+sc[1]+','+sc[2]+',0)');
  g.globalAlpha=A;g.fillStyle=r;g.translate(cx,gy-6*S);g.scale(1,ry/rx*1.6);g.translate(-cx,-(gy-6*S));g.beginPath();g.arc(cx,gy-6*S,rx,0,TAU);g.fill();g.restore();}
function pushWide(u,ta,o){if(!WD(u))return false;if(WTA[u.h.id])ta=WTA[u.h.id];const tb=ULT2?1.0:1.5;B.fx.push(Object.assign({type:'wide8',t:0,tint:ULT2&&!LOWRES&&!B.sim?sceneTint():null,ta:Math.max(.35,ta),tb,d:Math.max(.35,ta)+tb,im:wideImg(u.h.id),u},o||{}));return true;}
// v16-ready (24 nov, Marius): ULTIMATE READY – looping ground aura (16 frames, 4x4) under a Mythic while his ultimate is charged;
// during the cast it CHARGES (grows ×1.4, brighter, extra glow) and fades out at the end of the cast
/* v16-296 (Marius): no ring under the heroes any more – ENRAGE (coloured glow) for everyone instead */ const READY8={},READYI={};function readyImg(id){if(!READY8[id])return null;let i=READYI[id];if(!i){i=READYI[id]=new Image();i.decoding='async';i.src=READY8[id];warmIm(i);}return i;}
function drawReady(g,u,t){const id=u.h&&u.h.id,im=id&&READY8[id]&&readyImg(id);if(!im||!im.naturalWidth||u.dead)return;
  const cst=u.act&&u.act.k==='cast',rd=u.en>=100&&!u.act&&B.phase==='fight';if(!cst&&!rd){u.rdA=0;return;}
  u.rdA=Math.min(1,(u.rdA||0)+.08);let al=u.rdA,glow=0;
  if(cst){const p=Math.min(1,u.act.t/Math.max(.01,u.act.dur));glow=Math.min(1,p/.55);al=p>.85?(1-p)/.15:1;}
  // READY = only the small ring at his feet (the flames / gears of the picture are cut off, ~hero width) so 5 ready heroes are not a mess;
  // CAST = the full picture (flames + gears) grows out of the ring
  const fw=im.naturalWidth/4,fh=im.naturalHeight/4,fi=Math.floor(t*16)%16,sx=(fi%4)*fw,sy=Math.floor(fi/4)*fh;
  g.save();
  if(!cst){const w=88*S*u.sc,h=w*fh/fw,cut=.5;g.globalAlpha=al*.9;g.drawImage(im,sx,sy+fh*cut,fw,fh*(1-cut),u.sx-w/2,u.sy-h*.76+h*cut,w,h*(1-cut));}
  else{const w=88*S*u.sc*(1+.75*glow),h=w*fh/fw,cut=.5*(1-glow);g.globalAlpha=al;g.drawImage(im,sx,sy+fh*cut,fw,fh*(1-cut),u.sx-w/2,u.sy-h*.76+h*cut,w,h*(1-cut));
    g.globalCompositeOperation='lighter';g.globalAlpha=al*glow*(.4+.2*Math.sin(t*30));g.drawImage(im,sx,sy+fh*cut,fw,fh*(1-cut),u.sx-w/2,u.sy-h*.76+h*cut,w,h*(1-cut));}
  g.restore();}function wideImg(id){if(!WIDE8[id])return null;let i=WIDEI[id];if(!i){i=WIDEI[id]=new Image();i.decoding='async';i.src=LOWRES?WIDE8[id].replace('.webp','_low.webp'):WIDE8[id];warmIm(i);}return i;}
// v16-306 (Marius, 25 nov): ultimates with 23-24 frames (his 3 ChatGPT sheets per hero) instead of 8 → N = frames in the picture (600x200 each), WIDEIP = the impact frame in the new sheets
const WIDEIP={m5_9:8,m5_7:12,m5_0:11,m5_1:11,m5_2:10,m5_3:8,m5_4:11,m5_5:11,m5_6:15};function wN(im){return Math.max(8,Math.round(im.naturalHeight*3/im.naturalWidth));}
function castAct(u,dur,fire){if(u.hero){const f0=fire,sp=u.br==='support';fire=(...x)=>{const k=B.hk;if(sp)B.hk=Math.max(k||1,RB_SUP);try{return supSh(u,()=>f0(...x));}finally{B.hk=k;}};} /* v16-349 support role: +20% heals & shields */u.act={k:'cast',t:0,dur,fire};u.st='cast';if(!u.hero&&!B.sim)sfx('cast');}
const SKF={
 m3_0(u,ms){const P=skp(u),f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth; // v16-125: Viktor's ENGINE DROP – he throws the engine from where he stands (no more leap); it falls on the biggest group (fxs frame 2 = lands = damage); same numbers as before
   if(!f8||!(u.spr&&u.spr.v8)){const c=cluster(ms,(P.rad||95)*S)||ms[0];u.act={k:'leap',t:0,dur:.55,x0:u.x,d0:u.d,x1:c.x-24*S,d1:c.d,p:P};u.st='leap';return;}
   castAct(u,.6,()=>{u.post=.6;const ms2=alive(B.mons);if(!ms2.length)return;const c=cluster(ms2,(P.rad||95)*S)||ms2[0],cx=c.x,cd=c.d;B.fx.push({type:'sheet8',t:0,d:.96,sp:u.spr,x:cx,dd:cd});
     B.fx.push({type:'call',t:-.24,d:.05,fn:()=>{const R=(P.rad||95)*S,y=fy(cd),RC=P.col||'#d05cff';shake(14);
       for(const m of alive(B.mons))if(Math.hypot(m.x-cx,(m.d-cd)*(FY1-FY0)*1.25)<R){damage(u,m,P.mult||2.2,{skill:1});m.stun=Math.max(m.stun,P.stun||1.2);if(P.slow)m.slow=Math.max(m.slow,P.slow);if(P.weak)m.weak=Math.max(m.weak,P.weak);if(P.burn)burnOn(m,u);}
       if(!u.dead){u.taunt=4;u.shield=Math.max(u.shield,u.max*(P.shield||.25));}}});});},
 m3_1(u){const f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth; // v16-125: Big Mo's TOOLBOX FORTRESS – his own healing dome (8 frames) under every mechanic, brightest (frame 4) when the toolbox hits the ground = heal + shield; same numbers as before
   if(!f8||!(u.spr&&u.spr.v8)){u.act={k:'cast',t:0,dur:.5,fire:()=>skillFire(u)};u.st='cast';return;}
   for(const h of alive(B.heroes))B.fx.push({type:'sheet8',t:-.12,d:.96,sp:u.spr,x:h.x,dd:h.d,u:h});
   castAct(u,.6,()=>{u.post=.6;u.noFx=1;try{skillFire(u);}finally{u.noFx=0;}});},
 m3_2(u,ms){const P=skp(u); // v16-108: Gloria's GLOSS WAVE – her own paint wave (8 frames) crashes on the biggest group when the sweep reaches it
   castAct(u,.6,()=>{u.post=.6;const c=cluster(alive(B.mons),100*S)||alive(B.mons)[0],ok=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth;let ds=0;
   if(c&&ok){const tt=.7*Math.max(0,c.x-u.x)/Math.max(1,W+20-u.x);ds=Math.max(0,.46-tt);B.fx.push({type:'sheet8',t:-Math.max(0,tt-.46),d:.96,sp:u.spr,x:c.x,dd:c.d});}
   B.fx.push({type:'scan',x:u.x,t:-ds,d:.7,src:u,hit:new Set(),p:P});});},
 m3_3(u){castAct(u,.6,()=>{u.post=.6;B.fx.push({type:'coil',x:u.x+u.face*62*S,dd:u.d,t:0,d:4,tick:0,src:u});if(FX2&&!FV8(u))fxBurst(u.x+u.face*62*S,fy(u.d)-40*dsc(u.d),'#e040fb',40*S);});}, // v16-109 Dr. Ohm: cast frames 1-5 (5 = plants the coil) → laughs
 m3_4(u,ms){ // v16-110: Hugo's HEADSHOT – crosshair (fxs 0-3) locks on the strongest enemy while he kneels and aims, the shot (skill frame 4) = the sky beam (fxs frame 4); same numbers as before
   const pick=()=>alive(B.mons).slice().sort((a,b)=>b.hp-a.hp)[0];let t=pick();if(!t)return;const P=skp(u),ok=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth;
   const f=ok?{type:'sheet8',t:-.12,d:.96,sp:u.spr,x:t.x,dd:t.d}:null;if(f)B.fx.push(f);
   castAct(u,.75,()=>B.fx.push({type:'call',t:-.15,d:.05,fn:()=>{if(u.dead)return;u.post=.6;if(t.dead)t=pick();if(!t)return;if(f){f.x=t.x;f.dd=t.d;}
     const k=dsc(u.d),bx=u.x+u.face*113*SPK*k,by=fy(u.d)-(u.lift||0)-125*SPK*k,x=t.x,y=headY(t)+22*dsc(t.d),C=P.col||'#e040fb';
     B.fx.push({type:'beam',x0:bx,y0:by,x1:x,y1:y,t:0,d:ok?.3:.5,col:C,w:ok?7:14});damage(u,t,P.mult||4.5,{crit:1,skill:1});t.mark=Math.max(t.mark,6);shake(10);
     if(!ok)B.fx.push({type:'ring',x,y,t:0,d:.4,r:50*S,col:C,ground:0});if(FX2&&!FV8(u)){fxBurst(x,y,C,60*S);if(!ok)fxs('flare_01','#ffffff',x,y,{d:.3,s0:20*S,s1:110*S});}}}));},
 m3_5(u){const P=skp(u),go=()=>{u.act={k:'dash',t:0,x0:u.x,d0:u.d,hit:new Set(),back:false,mult:P.mult,band:P.band,col:P.col,p:P};u.st='dash';
   // v16-113: Aria's NEON SPIN – her own neon tornado (8 frames, frame 5 = burst) on the biggest group in her wide lane, timed with her arrival; same numbers as before
   if(u.spr&&u.spr.fx8){const ms=alive(B.mons).filter(m=>m.x>u.x&&Math.abs(m.d-u.d)<(P.band||.38)),c=cluster(ms,100*S)||ms.sort((a,b)=>a.x-b.x)[0];if(c){const tt=Math.max(0,(c.x-u.x)/(1100*S));B.fx.push({type:'sheet8',t:-Math.max(0,tt-.46),d:.96,sp:u.spr,x:c.x,dd:c.d});}}};
   if(u.spr&&u.spr.v8)castAct(u,.35,go);else go();},
 m3_6(u){const P=skp(u),go=()=>{u.act={k:'dash',t:0,x0:u.x,d0:u.d,hit:new Set(),back:false,mult:P.mult,col:P.col,p:P};u.st='dash';
   // v16-125: Nina's NITRO ROCKET – her own checkered rocket (8 frames, frame 5 = purple explosion) on the biggest group in her lane, timed with her arrival; the old per-hit boom only without it; same numbers as before
   if(u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth){u.act.nb=1;const ms=alive(B.mons).filter(m=>m.x>u.x&&Math.abs(m.d-u.d)<.2),c=cluster(ms,100*S)||ms.sort((a,b)=>a.x-b.x)[0];if(c){const tt=Math.max(0,(c.x-u.x)/(1100*S));B.fx.push({type:'sheet8',t:-Math.max(0,tt-.48),d:.96,sp:u.spr,x:c.x,dd:c.d});}}};
   if(u.spr&&u.spr.v8)castAct(u,.4,go);else go();},
 m4_0(u){castAct(u,.75,()=>{const y=fy(.5);shake(14);u.post=.6;B.fx.push({type:'quake',x0:u.x+30*S,t:0,d:1.1,src:u,hit:new Set()});
   if(!FV8(u)){B.fx.push({type:'ring',x:u.x+30*S,y:fy(u.d),t:0,d:.5,r:90*S,col:'#ffd54a',ground:1});debris(u.x+30*S,fy(u.d),10,['#6d4c41','#9e9e9e','#ffca28']);}
   if(FX2&&!FV8(u)){fxShock(u.x+30*S,fy(u.d),'#ffd54a',90*S);fxBurst(u.x+30*S,fy(u.d)-14*S,'#ffab00',50*S);}
   u.taunt=4;u.shield=Math.max(u.shield,u.max*.3);});},
 m4_1(u){const f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth; // v16-96: her own holy pillar (8 frames), peak (frame 5) = the moment of the heal
   if(f8){const dd=!u.rev&&B.heroes.find(h=>h.dead&&h!==u);for(const h of B.heroes)if(!h.dead||h===dd)B.fx.push({type:'sheet8',t:-.32,d:.96,sp:u.spr,x:h.x,dd:h.d});}
   castAct(u,.8,()=>{const dead=!u.rev&&B.heroes.find(h=>h.dead&&h!==u);u.post=.6;
   if(dead){u.rev=1;dead.dead=false;dead.hp=Math.round(dead.max*.4);dead.deadT=0;dead.st='idle';dead.act=null;dead.stun=0;dead.lift=0;dead.en=0;
     num(dead.x,headY(dead)-16,'REVIVED!','#fff59d',1);if(!f8)imgFx('holy',dead.x,fy(dead.d)+6*S,120*S,1.3);}
   for(const h of alive(B.heroes)){heal(h,h.max*.35);h.hotS=B.hsrc;h.hot=4;h.hotA=h.max*.15/4;if(h!==dead&&!f8)imgFx('holy',h.x,fy(h.d)+6*S,90*S,1);
     if(FX2&&!FV8(u)){fxs('magic_02','#fff176',h.x,fy(h.d),{ground:1,d:1,s0:20*S,s1:90*S,sy:.34,vr:2.5,ease:1});fxSpark(h.x,fy(h.d)-40*dsc(h.d),'#fff176',5,22*S);}}
   teamBuff({def:6,col:'#fff176',txt:'DEF UP'});B.flash=.5;});},
 m4_2(u,ms){const c=cluster(ms,100*S)||ms[0];castAct(u,.6,()=>{const cx=c.x,cd=c.d,v=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth;u.post=.6;
   // v16-96: Duke's own vortex (8 frames): tornado grows, frame 5 = crystal burst → damage + freeze land then (old image fx only if the sheet didn't load)
   if(v){B.fx.push({type:'sheet8',t:-.12,d:1.25,sp:u.spr,x:cx,dd:cd});if(FX2&&!FV8(u))fxBurst(cx,fy(cd)-30*S,'#d05cff',50*S);}else imgFx('vortex',cx,fy(cd)+12*S,215*S,1.1,{spin:1});
   B.fx.push({type:'dvort',t:v?-.67:0,src:u,x:cx,dd:cd});shake(6);});},
 m4_3(u,ms){castAct(u,.85,()=>{const cx=ms.reduce((a,m)=>a+m.x,0)/ms.length,top=FY0-120*S;u.post=.6;
   // v16-106: Sofia's own storm cloud (8 frames, frame 5 = the big strike); the old cloud picture only if the sheet didn't load
   if(u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth){const c=cluster(ms,100*S)||ms[0];B.fx.push({type:'sheet8',t:0,d:1.05,sp:u.spr,x:c.x,dd:c.d});}
   else B.fx.push({type:'imgfx',k:'cloud',x:cx,y:top+40*S,w:Math.min(W*.9,300*S),t:0,d:1.6,cloud:1});
   for(let k=0;k<8;k++)B.fx.push({type:'strike',t:-.25-k*.13,d:.3,src:u,top});
   teamBuff({aspd:6,aspdK:.25,col:'#ffd54a',txt:'SPEED UP'});});},
 m4_4(u,ms){castAct(u,1,()=>{B.flash=.2;u.post=.6;
   if(u.spr&&u.spr.fx8){const c=cluster(ms,100*S)||ms[0];B.fx.push({type:'sheet8',t:0,d:1.1,sp:u.spr,x:c.x,dd:c.d});} // v16-106: Otto's All-Seeing Eye clock (8 frames) over the biggest group
   for(const m of alive(B.mons)){m.slow=Math.max(m.slow,6);m.mark=Math.max(m.mark,6);m.tw=6;imgFx('hglass',m.x,headY(m)-8*S,30*S,1.4,{float:1,u:m});damage(u,m,1.8,{skill:1,noCrit:1});}
   teamBuff({aspd:6,aspdK:.4,col:'#80d8ff',txt:'SPEED UP'});});},
 m4_5(u){const go=()=>{u.act={k:'dash',t:0,x0:u.x,d0:u.d,hit:new Set(),back:false,fire:1,mult:2.8};u.st='dash';
   // v16-106: Rex's fire trail → explosion (frame 5) on the first enemy in his lane, timed with his arrival
   if(u.spr&&u.spr.fx8){const ln=alive(B.mons).filter(m=>m.x>u.x&&Math.abs(m.d-u.d)<.2).sort((a,b)=>a.x-b.x)[0];if(ln){const tt=Math.max(0,(ln.x-u.x)/(1100*S));B.fx.push({type:'sheet8',t:-Math.max(0,tt-.5),d:.96,sp:u.spr,x:ln.x,dd:ln.d});}}};
   if(u.spr&&u.spr.v8)castAct(u,.4,go);else go();},
 m5_0(u,ms){
   // v16-352 (26 nov, Marius): NEW GEAR APOCALYPSE – the old wide sheet is gone; his new 8-frame picture (the crown gear crashing down) on EVERY enemy,
   // a bit bigger than the monster; same numbers as before (320% on everyone + 150% on the biggest group, team ATK+30% DEF UP)
   studioCast(u,.85,null);castAct(u,.85,()=>{const ms0=alive(B.mons);let i=0;for(const m of ms0){const dl=i++*.11;
     B.fx.push({type:'gear',x:m.x,tgt:m,y0:-40,t:-(dl+.1),d:.42,src:u,r:18*S,mult:3.2,hide:true});mstat(m,'mcrown',u,dl+.45);}
   const c=cluster(ms0,100*S)||ms0[0];if(c)B.fx.push({type:'gear',x:c.x,tgt:c,y0:-40,t:-.2,d:.42,src:u,r:18*S,mult:1.5,hide:true});
   teamBuff({atk:8,def:8,col:'#ff7043',txt:'ATK+30% DEF UP'});});},
 m5_3(u){ // v16-132: Goliath's IRON FORTRESS – the hex shield (fxs) falls on the biggest group; impact (fxs frame 4) = end of his slam (skill frame 5 = dome) = damage + stun; he taunts with a big shield, the team gets shields + less damage
   const f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth,c=cluster(alive(B.mons),100*S)||alive(B.mons)[0];
   // v16-356 (26 nov, Marius): old wide sheet + code rings removed – his IRON FORTRESS picture (the grille shield crashes) on every enemy in the area, then SHIELD STUN (−20% damage dealt 4s)
   const R=120*S,inR=m=>c&&Math.hypot(m.x-c.x,(m.d-c.d)*(FY1-FY0)*1.25)<R;
   studioCast(u,.75,c);castAct(u,.75,()=>{u.post=.6;shake(14);
     if(c){for(const m of alive(B.mons))if(inR(m)){damage(u,m,1.8,{skill:1});m.stun=Math.max(m.stun,1.5);mstat(m,'gstun',u,0);}}
     if(!u.dead){u.taunt=6;u.shield=Math.max(u.shield,u.max*.6);}
     // v16-256: every hero with Goliath's shield carries a small copy of HIS shield picture (fxs frame 3) while the shield lasts
     for(const h of alive(B.heroes)){if(h!==u)h.shield=Math.max(h.shield,h.max*.25);} // v16-shbar: no small shield copy / glow on every hero – the shield bar shows it
     teamBuff({def:6,col:'#ffca28',txt:'IRON FORTRESS'});});},
 m5_4(u){ // v16-141: Nova's STARFIRE RAIN – the arrow rain (fxs) falls on the biggest group; impact = fxs frame 5 = end of her shot up (skill frame 5)
   const f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth,c=cluster(alive(B.mons),110*S)||alive(B.mons)[0];
   // v16-357 (26 nov, Marius): old wide sheet + sky arrows/bolts/rings from code removed – her STARFIRE RAIN picture on every enemy in the area, then her STARFIRE MARK (= MARKED +35%, 6 s)
   const R=130*S,inR=m=>c&&Math.hypot(m.x-c.x,(m.d-c.d)*(FY1-FY0)*1.25)<R;
   studioCast(u,.75,c);castAct(u,.75,()=>{u.post=.6;shake(10);
     if(c){for(const m of alive(B.mons))if(inR(m)){damage(u,m,2.4,{skill:1});m.slow=Math.max(m.slow,3);m.mark=Math.max(m.mark,6);mstat(m,'nmark',u,0);}}});},
 m5_9(u){ // ANVIL's AIRBAG SLAM: he jumps and slams the shield in front of him (skill frame 5); the crash-test shockwave (fxs) = stun ALL 2s + 150%, taunt 4s + shield 50% HP
   // v16-362 (26 nov, Marius): old wide sheet + code ring removed – his AIRBAG SLAM picture on EVERY enemy, then CRASH DAZED (= the 2 s stun, his look + icon)
   studioCast(u,.8,null);castAct(u,.8,()=>{u.post=.6;shake(14);
     for(const m of alive(B.mons)){damage(u,m,1.5,{skill:1});m.stun=Math.max(m.stun,2);mstat(m,'adaze',u,0);}
     if(!u.dead){u.taunt=4;u.shield=Math.max(u.shield,u.max*.5);}});},
 m5_11(u){ // RONIN's REDLINE SLASH: crouch + turbo spin (skill frames 1-4), giant slash on frame 5; his fire crescent (fxs) in front of him, his 17-frame slash picture on EVERY enemy = 230% + BURN 4 s
   studioCast(u,.8,null);castAct(u,.8,()=>{u.post=.6;shake(12);if(!B.sim)B.flash=.12;
     for(const m of alive(B.mons)){damage(u,m,2.3,{skill:1});mstat(m,'rburn',u,.15);}});},
 m5_10(u){ // KILOWATT's SHORT CIRCUIT: he punches both clamps into the ground (skill frame 6); the lightning dome (fxs) grows around him = 280% + stun 1.5s to every enemy close to him, STATIC ARMOR refilled to 30% HP
   const R=150*S,near=m=>Math.hypot(m.x-u.x,(m.d-u.d)*(FY1-FY0)*1.25)<R;
   studioCast(u,.8,null);castAct(u,.8,()=>{u.post=.6;shake(12);if(!B.sim)B.flash=.15;let n=0;
     const ok=1+Math.min(1,(u.kAbs||0)/u.max);u.kAbs=0;u.taunt=Math.max(u.taunt||0,4);if(ok>1.05&&!B.sim)num(u.x,headY(u)-30*S,'OVERLOAD +'+Math.round((ok-1)*100)+'%','#40c4ff',1); // v16-447 OVERLOAD + TAUNT 4s
     const hit=m=>{damage(u,m,2.8*ok,{skill:1});m.stun=Math.max(m.stun,1.5);mstat(m,'kshort',u,.15);n++;}; // SHORTED = the 1.5 s stun with his look + icon
     for(const m of alive(B.mons))if(near(m))hit(m);
     if(!n){const m=alive(B.mons).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(m)hit(m);}
     if(!u.dead)u.shield=Math.max(u.shield,u.max*.3);});},
 m5_8(u){ // Shade's EXHAUST PHANTOM: he vanishes (skill row = black smoke), appears behind the weakest enemy (fxs = him bursting out + red X), then comes back
   const ms=alive(B.mons);if(!ms.length)return;let tg=ms[0];for(const m of ms)if(m.hp<tg.hp)tg=m;const f8=FV8(u),D=1.05;
   const i24=fx24Img(u.h.id),F24=i24&&i24.complete&&i24.naturalWidth&&!LOWRES,DD=F24?1.6:1.0,IMP=F24?DD*16/24:.62; // v16-348: 24 frames, impact = frame 17 (the red X)
   B.fx.push({type:'call',t:-(D+IMP),d:.05,fn:()=>{if(tg.dead)return;shake(14);B.flash=.2;damage(u,tg,3.8,{skill:1,crit:1});const hq=m=>{if(m.dead)return;m.slow=Math.max(m.slow,3);mstat(m,'shaunt',u,0);};hq(tg);for(const m of alive(B.mons))if(m!==tg&&Math.hypot(m.x-tg.x,(m.d-tg.d)*(FY1-FY0)*1.25)<80*S){damage(u,m,1.2,{skill:1});hq(m);}}}); // v16-361: PHANTOM HAUNT (slow 3 s, his smoke + icon)
   for(const k of (F24?[0,.55,1.1,1.6]:[0,.55,1.1]))B.fx.push({type:'call',t:-(D+k),d:.05,fn:()=>{u.post=.6;}});studioCast(u,D,tg,D+IMP);castAct(u,D,()=>{});},
 m5_7(u){ // v16-328: Doc Volta's PIT STOP – the ambulance (wide sheet, drawn over the HEROES) drives through the team; impact = heal 25% + shield 15% + 20% ultimate energy for the others (v16-333: was 30, budget phones)
   // v16-360 (26 nov, Marius): old wide sheet over the team removed – his PIT STOP picture (healing pillar) on EVERY mechanic, then PIT CREW SHIELD (his bubble + icon while the shield is up)
   studioCast(u,.8,null);castAct(u,.8,()=>{u.post=.6;const k=1+(u.tl?TV(u):0);
     for(const h of alive(B.heroes)){heal(h,h.max*.25*k);h.shield=Math.max(h.shield,h.max*.15);if(h!==u)h.en=Math.min(100,(h.en||0)+20);mstat(h,'pshield',u,0);}
     teamBuff({def:0,col:'#69f0ae',txt:'PIT STOP'});});},
 m5_6(u){ // v16-244: Chroma's RAINBOW TEMPEST – the paint tornado (fxs) falls on the biggest group; impact = fxs frame 5 = her rainbow burst (skill frame 5)
   const f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth,c=cluster(alive(B.mons),110*S)||alive(B.mons)[0];
   // v16-359 (26 nov, Marius): old wide sheet + code rings removed – her RAINBOW TEMPEST picture on every enemy in the area, then PAINTED (= the −30% damage 'weak', 5 s, her puddle + icon)
   const R=135*S,inR=m=>c&&Math.hypot(m.x-c.x,(m.d-c.d)*(FY1-FY0)*1.25)<R;
   studioCast(u,.85,c);castAct(u,.85,()=>{u.post=.6;shake(10);
     if(c){const v=u.tl?TV(u):0;for(const m of alive(B.mons))if(inR(m)){damage(u,m,2.6,{skill:1});m.slow=Math.max(m.slow,4);m.weak=Math.max(m.weak,5);if(v)wetOn(m,v);mstat(m,'cpaint',u,0);}}});},
 m5_5(u){ // v16-141: Vega's OVERDRIVE RAILSHOT – the strongest enemy (most HP) is hit by the beam (fxs, frame 5 = full power = his shot, skill frame 5)
   const f8=u.spr&&u.spr.fx8&&u.spr.fi&&u.spr.fi.naturalWidth,L=alive(B.mons);let tg=null;for(const m of L)if(!tg||m.hp>tg.hp)tg=m;
   // v16-358 (26 nov, Marius): old wide sheet + code beam/circles removed – his OVERDRIVE RAILSHOT picture on the strongest enemy (big) and on every enemy in its lane, then LOCK-ON (all hits on it are critical 4 s)
   if(tg)tg.mark=Math.max(tg.mark,2);
   studioCast(u,.75,tg);castAct(u,.75,()=>{u.post=.6;shake(12);if(!tg)return;
     if(!tg.dead){damage(u,tg,5.5,{skill:1,crit:1});mstat(tg,'vlock',u,0);}
     for(const m of alive(B.mons))if(m!==tg&&Math.abs(m.d-tg.d)*(FY1-FY0)<34*S&&m.x>u.x-20*S)damage(u,m,1.6,{skill:1});});},
 m5_2(u){ // v16-128: Ignis' REBIRTH FLAME – the fire phoenix (fxs) dives on the biggest group; impact (fxs frame 4) = his burst (skill frame 4) = damage + heal + (once) revive all
   // v16-355 (26 nov, Marius): old wide sheet + code fire/rings removed – his REBIRTH FLAME picture (phoenix dives) on EVERY enemy, then PHOENIX AURA on every mechanic
   studioCast(u,.75,null);castAct(u,.75,()=>{u.post=.6;shake(10);
     for(const m of alive(B.mons)){damage(u,m,2,{skill:1});burnOn(m,u);}
     const dead=u.rev?[]:B.heroes.filter(h=>h.dead&&h!==u);if(dead.length){u.rev=1;for(const d of dead){d.dead=false;d.hp=Math.round(d.max*.4);d.deadT=0;d.st='idle';d.act=null;d.stun=0;d.lift=0;d.en=0;num(d.x,headY(d)-16,'REBORN!','#ffcc80',1);/* v16-314: only REBORN! – no extra effect on the revived hero */}}
     allyFx('m5_2',alive(B.heroes).filter(h=>!h.rvFx),1.5);for(const h of B.heroes)h.rvFx=0;
     for(const h of alive(B.heroes)){heal(h,h.max*.35);h.hotS=B.hsrc;h.hot=4;h.hotA=h.max*.15/4;mstat(h,'paura',u,0);}
     teamBuff({def:6,col:'#ff9100',txt:'REBIRTH FLAME'});});},
 m5_1(u){const wdl=false; // v16-354 (26 nov, Marius): old wide sheet + fire trail removed – her OVERDRIVE picture lands on every enemy she blasts through, then ARMOR BREAK
   studioCast(u,wdl?.75:.45,null);castAct(u,wdl?.75:.45,()=>{u.act={k:'dash',t:0,x0:u.x,d0:u.d,hit:new Set(),back:false,fire:1,all:1,mult:3};u.st='dash';
   teamBuff({aspd:6,aspdK:.3,crit:6,col:'#ff5252',txt:'OVERDRIVE!'});allyFx('m5_1');});}};

// ---------------------------------------------------------------- monster specials
function monSpecial(m,dt){const hs=alive(B.heroes);if(!hs.length)return false;
  if(m.b==='pound'||m.b==='crusher'||m.b==='titan'){m.sp1-=dt;if(m.sp1<=0&&!m.act){const tg=m.b==='titan'?(cluster(hs,110*S)||hs[0]):nearest(m,hs);
      const r=(m.b==='titan'?115:m.b==='crusher'?85:72)*S;m.sp1=m.b==='titan'?(MON[m.t].noLz?(m.enr?3.5:4.5):m.enr?5:7):m.b==='crusher'?6:8;
      const tx=m.b==='titan'?tg.x:clamp(tg.x,m.x-140*S,m.x+140*S);
      B.tele.push({type:'circle',x:tx,d:tg.d,r,t:0,dur:1.05,col:'#ff1744'});
      m.act={k:'pound',t:0,dur:1.05,tx,td:tg.d,r};m.st='pound';m.ap=0;m.face=tx<m.x?-1:1;return true;}}
  if(m.b==='crusher'){m.sp2-=dt;if(m.sp2<=0&&!m.act){const tg=hs[Math.floor(Math.random()*hs.length)];m.sp2=11;
      B.tele.push({type:'lane',x0:W*.04,x1:m.x,d:tg.d,w:.13,t:0,dur:1.0,col:'#ff6d00'});m.act={k:'charge',t:0,dur:1.0,hit:new Set(),x0:m.x,d:tg.d};m.st='idle';return true;}}
  if(m.b==='titan'){m.sp2-=dt;m.sp3-=dt;
    if(m.sp2<=0&&!m.act){const tg=hs[Math.floor(Math.random()*hs.length)];m.sp2=m.enr?9:12;B.tele.push({type:'lane',x0:0,x1:m.x-40*S,d:tg.d,w:.16,t:0,dur:1.3,col:MON[m.t].lc});
      m.act={k:'laser',t:0,dur:1.3,d:tg.d,fired:false};m.st='laser';return true;}
    if(m.sp3<=0&&!m.act){m.sp3=16;for(let k=0;k<2;k++){const im=mkMon(MON[m.t].summ||'imp',0);im.x=m.x-40*S;im.d=clamp(m.d+(k?.25:-.25),.05,.95);B.mons.push(im);sparks(im.x,fy(im.d)-20,14,'#80d8ff');}
      num(m.x,headY(m)+20,'SUMMON!','#80d8ff',1);}}
  return false;}
function monAct(m,dt){const a=m.act;a.t+=dt;
  const WX=m.wbB&&MSPR[MON[m.t].sp].wb;if(WX&&WX.v2){ // v16-134: World Boss skill effects from Marius' pictures
    if(a.k==='pound'&&WX.fxP&&!a.fx&&a.t>=a.dur-.38){a.fx=1;const y=fy(a.td);B.fx.push({type:'wbfx',id:MON[m.t].sp,x0:m.x-40*dsc(m.d),y0:y,x1:a.tx-a.r*.55,t:0,d:.75});}
    if(a.k==='pound'&&a.t+dt>=a.dur&&a.t<a.dur+dt)m.wbP=.36;
    if(a.k==='laser'&&WX.lz&&!a.fx&&a.t>=a.dur-.12){a.fx=1;const LZ=MON[m.t].lz,sc=dsc(m.d);
      B.fx.push(WX.lz===1?{type:'wbfx',id:MON[m.t].sp,x0:m.x-LZ[0]*sc,y0:fy(m.d)-LZ[1]*sc,x1:-30*S,t:0,d:.85,y1:fy(a.d)-30*dsc(a.d)}:{type:'wbfx',id:MON[m.t].sp,x0:m.x-LZ[0]*sc,y0:fy(a.d),x1:-30*S,t:0,d:.95});}}
  if(a.k==='pound'){m.ap=a.t/a.dur;if(a.t>=a.dur){const hs=alive(B.heroes);const mult=m.b==='titan'?2.0:m.b==='crusher'?1.9:1.8;
      for(const h of hs)if(Math.hypot(h.x-a.tx,(h.d-a.td)*(FY1-FY0)*1.25)<a.r){damage(m,h,mult);h.stun=Math.max(h.stun,.8);}
      const y=fy(a.td);B.fx.push({type:'ring',x:a.tx,y,t:0,d:.45,r:a.r,col:'#ff8a65',ground:1});smoke(a.tx,y,10,'rgba(120,90,60,.55)',1.4);debris(a.tx,y,8,['#6d4c41','#8d6e63','#9e9e9e']);shake(m.boss?14:9);if(FX2){fxShock(a.tx,y,'#ff5722',a.r*.8);fxs('dirt_02','#6d4c41',a.tx,y-12*S,{add:0,d:.55,s0:40*S,s1:a.r*1.6,rot:rnd(0,TAU),ease:1});fxScorch(a.tx,y,'#2b1a10',a.r*.6,2);}
      m.act=null;m.st='idle';m.cd=m.as*.6;}}
  else if(a.k==='charge'){if(a.t<a.dur){m.st='idle';m.d+=(a.d-m.d)*Math.min(1,dt*5);m.ap=a.t/a.dur;return;}m.st='walk';m.wph+=dt*24;m.face=-1;m.x-=520*S*dt;
    for(const h of alive(B.heroes))if(!a.hit.has(h)&&Math.abs(h.x-m.x)<30*S&&Math.abs(h.d-m.d)<.14){a.hit.add(h);damage(m,h,2.2);h.x-=30*S;h.stun=Math.max(h.stun,.6);shake(8);}
    if(Math.random()<.6)smoke(m.x+30*S,fy(m.d),1,'rgba(140,110,80,.5)');
    if(m.x<=W*.06){m.act={k:'return',t:0};}}
  else if(a.k==='return'){m.face=1;m.st='walk';m.wph+=dt*10;m.x+=m.mv*dt*1.5;if(m.x>=Math.min(a.x0||W*.7,W*.72)){m.act=null;m.face=-1;}}
  else if(a.k==='laser'){if(a.t>=a.dur&&!a.fired){a.fired=true;shake(12);for(const h of alive(B.heroes))if(Math.abs(h.d-a.d)<.16)damage(m,h,2.0);const LZ=MON[m.t].lz||[30,185];if(!a.fx)B.fx.push({type:'beam',x0:m.x-LZ[0]*dsc(m.d),y0:fy(m.d)-LZ[1]*dsc(m.d),x1:-20,y1:fy(a.d)-30*dsc(a.d),t:0,d:.6,col:MON[m.t].lc,w:16});}
    if(a.t>=a.dur+.6){m.act=null;m.st='idle';}}}

// ---------------------------------------------------------------- update
function unitUpdate(u,dt,foes,friends){
  u.flash=Math.max(0,u.flash-dt*6);u.hurt=Math.max(0,u.hurt-dt*4);if(u.rcl>0)u.rcl-=dt;if(u.land>0)u.land-=dt;if(u.post>0)u.post-=dt;if(u.enLock>0)u.enLock-=dt;
  if(u.dead){u.studioCast=null;u.deadT+=dt;return;}
  u.stun=Math.max(0,u.stun-dt);u.slow=Math.max(0,u.slow-dt);u.mark=Math.max(0,u.mark-dt);
  if(!u.hero){u.ice=Math.max(0,u.ice-dt);if(u.mcrown>0)u.mcrown-=dt;if(u.abrk>0)u.abrk-=dt;if(u.gstun>0)u.gstun-=dt;if(u.nmark>0)u.nmark-=dt;if(u.vlock>0)u.vlock-=dt;if(u.cpaint>0)u.cpaint-=dt;if(u.shaunt>0)u.shaunt-=dt;if(u.adaze>0)u.adaze-=dt;if(u.kshort>0)u.kshort-=dt;if(u.rburn>0)u.rburn-=dt;u.weak=Math.max(0,u.weak-dt);if(u.wpt>0)u.wpt-=dt;u.tw=Math.max(0,u.tw-dt);if(u.burn>0){u.burn-=dt;u.burnT+=dt;if(Math.random()<.35)part({x:u.x+rnd(-10,10)*S,y:headY(u)+rnd(14,40)*dsc(u.d),vx:rnd(-10,10),vy:rnd(-50,-20),life:.4,r:rnd(3,6)*S,col:Math.random()<.5?'rgba(255,145,0,.8)':'rgba(255,61,0,.7)',type:'flame'});
    if(u.burnT>=.5){u.burnT=0;if(u.burnSrc)damage(u.burnSrc,u,.22,{noCrit:1,skill:1});if(u.dead)return;}}}
  if(u.hero){if(u.invT>0)u.invT-=dt;if(B.phase==='fight'&&BK(u,'cover','a')){u.bcT=(u.bcT||0)+dt;if(u.bcT>=8){u.bcT=0;u.taunt=Math.max(u.taunt,2);bondTxt(u,'COVER FIRE','#b6f25a');}} // v16-439
    u.buff=Math.max(0,u.buff-dt);u.aspd=Math.max(0,u.aspd-dt);u.defB=Math.max(0,u.defB-dt);u.critB=Math.max(0,u.critB-dt);u.taunt=Math.max(0,u.taunt-dt);if(u.nmk>0)u.nmk-=dt;if(u.shield>0)u.shield=Math.max(0,u.shield-u.max*.04*dt);
    if(u.hot>0){u.hot-=dt;u.hotT=(u.hotT||0)+dt;if(u.hotT>=1){u.hotT=0;const hs=B.hsrc;B.hsrc=u.hotS;heal(u,u.hotA);B.hsrc=hs;}}
    if(u.pn){u.ekCd=Math.max(0,u.ekCd-dt);
      const fc=pv(u,'service',0);if(fc){u.fcT=Math.min(6,u.fcT+dt);if(u.fcT>=6){const w=alive(B.heroes).filter(h=>h.hp<h.max*.97).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(w){u.fcT=0;B.hsrc=u;heal(w,w.max*fc/100*(u.br==='support'?RB_SUP:1));B.hsrc=null;if(!B.sim)B.fx.push({type:'plus',u:w,t:0,d:.7});}}}
      const sw=pv(u,'all',1);if(sw&&u.hp<u.max*.5){u.swT+=dt;if(u.swT>=1){u.swT=0;heal(u,u.max*sw/100);}}}}
  if(u.stun>0){if(u.studioCast&&u.studioCast.i!==8)u.studioCast=null;u.st='idle';u.act=u.act&&u.act.k==='return'?u.act:null;return;}
  // hero actions
  if(u.act&&u.hero){const a=u.act;a.t+=dt;
    if(a.k==='cast'){u.st='cast';if(!a.f&&a.t>=a.dur*.6){a.f=1;a.fire();if(u.act!==a)return;}if(a.t>=a.dur){u.act=null;u.st='idle';if(u.spr)u.land=.3;}return;}
    if(a.k==='leap'){const k=Math.min(1,a.t/a.dur);u.x=lerp(a.x0,a.x1,k);u.d=lerp(a.d0,a.d1,k);u.lift=Math.sin(k*Math.PI)*80*S;
      if(k>=1){u.lift=0;const P=a.p||{},R=(P.rad||95)*S,y=fy(u.d),RC=P.col||'#ffab00';B.fx.push({type:'ring',x:u.x+24*S,y,t:0,d:.5,r:R,col:RC,ground:1});B.fx.push({type:'ring',x:u.x+24*S,y,t:-.08,d:.5,r:R*.6,col:'#fff3c4',ground:1});
        smoke(u.x+20*S,y,12,'rgba(150,110,70,.55)',1.3);debris(u.x+20*S,y,10,['#6d4c41','#9e9e9e','#ffca28']);shake(14);
        if(FX2&&!FV8(u)){const lx=u.x+24*S;fxShock(lx,y,RC,R);if(P.weak||P.burn)fxSmoke(lx,y,P.col||'#616161',8,60*S);fxScorch(lx,y,'#2b1a10',R*.7,2.5);fxBurst(lx,y-18*S,'#ff6d00',60*S);fxs('dirt_02','#8d6e63',lx,y-14*S,{add:0,d:.55,s0:40*S,s1:180*S,a0:.95,rot:rnd(0,TAU),ease:1});fxSmoke(lx,y,'#a1887f',6,50*S);B.hs=.12;}
        for(const m of alive(B.mons))if(Math.hypot(m.x-(u.x+24*S),(m.d-u.d)*(FY1-FY0)*1.25)<R){damage(u,m,P.mult||2.2,{skill:1});m.stun=Math.max(m.stun,P.stun||1.2);if(P.slow)m.slow=Math.max(m.slow,P.slow);if(P.weak)m.weak=Math.max(m.weak,P.weak);if(P.burn)burnOn(m,u);}
        if(P.rage){u.buff=Math.max(u.buff,P.rage);u.aspdK=Math.max(u.aspd>0?u.aspdK:0,.3);u.aspd=Math.max(u.aspd,P.rage);num(u.x,headY(u)-14,'RAGE!','#ff7043',1);}
        u.taunt=4;u.shield=Math.max(u.shield,u.max*(P.shield||.25));u.act=null;u.st='idle';u.cd=.3;u.land=u.spr&&u.spr.lt||.32;}
      return;}
    if(a.k==='dash'){const v=1100*S*dt;
      if(!a.back){u.face=1;u.x+=v;u.st='dash';
        const F=a.fire,P=a.p||{},c1=F?'#ff6d00':a.col||'#40c4ff',c2=F?'#ff3d00':a.col||'#2979ff',c3=F?'#ffd180':a.col?hexA(a.col,.6):'#80d8ff';
        for(const m of alive(B.mons))if(!a.hit.has(m)&&Math.abs(m.x-u.x)<26*S&&(a.all||Math.abs(m.d-u.d)<(a.band||.2))){a.hit.add(m);damage(u,m,a.mult||2.6,{crit:1,skill:1});if(F)burnOn(m,u);if(u.h&&u.h.id==='m5_1'){mstat(m,'abrk',u,.4);m.stun=Math.max(m.stun,2);} /* v16-468 (Marius): OVERDRIVE stuns 2 s */if(P.mark)m.mark=Math.max(m.mark,P.mark);if(P.slow)m.slow=Math.max(m.slow,P.slow);
          if(P.splash){for(const o of alive(B.mons))if(o!==m&&Math.hypot(o.x-m.x,(o.d-m.d)*(FY1-FY0)*1.25)<60*S)damage(u,o,P.splash,{noCrit:1,skill:1});B.fx.push({type:'ring',x:m.x,y:fy(m.d),t:0,d:.4,r:60*S,col:c1,ground:1});if(FX2&&!FV8(u))fxBurst(m.x,fy(m.d)-20*S,c1,50*S);shake(4);}if(u.spr&&u.spr.dboom&&u.spr.bi&&!a.nb)B.fx.push({type:'sprBoom',x:m.x,y:fy(m.d),t:0,d:.6,r:60*S,im:u.spr.bi});sparks(m.x,headY(m)+20,10,c1);if(FX2&&!FV8(u)){fxs('slash_02',c1,m.x,headY(m)+24*dsc(m.d),{d:.25,s0:50*S,s1:90*S,rot:-Math.PI/2+rnd(-.4,.4),ease:1});fxBurst(m.x,headY(m)+24*dsc(m.d),c2,40*S);if(F)fxs('fire_01','#ff9100',m.x,headY(m)+24*dsc(m.d),{d:.4,s0:20*S,s1:80*S,rot:rnd(0,TAU),ease:1});}}
        if(FX2&&!sprOK(u.spr)){const ty=fy(u.d)-30*dsc(u.d);fxs('muzzle_02',c2,u.x-26*S,ty,{d:.22,s0:70*S,s1:40*S,rot:-Math.PI/2,a0:.9});fxs('trace_01',c3,u.x-60*S,ty+rnd(-14,14)*S,{d:.25,s0:120*S,s1:160*S,sx:.6,rot:Math.PI/2,a0:.7});}
        for(let k=0;k<(F?5:3);k++)part({x:u.x-rnd(0,F?40:24)*S,y:fy(u.d)-rnd(4,40)*S,vx:rnd(-60,-20),vy:rnd(-20,20),life:rnd(.25,.5),r:rnd(3,F?9:7)*S,col:F?(k%2?'rgba(255,109,0,.75)':'rgba(255,214,0,.8)'):(k%2?'rgba(41,121,255,.7)':'rgba(180,230,255,.8)'),type:'flame'});
        if(u.x>W-20*S){a.back=true;}}
      else{u.face=-1;u.x-=v*.8;u.st='run';u.wph+=dt*22;const P=a.p||{};if(P.back){a.hit2=a.hit2||new Set();for(const m of alive(B.mons))if(!a.hit2.has(m)&&Math.abs(m.x-u.x)<26*S&&Math.abs(m.d-u.d)<(a.band||.2)){a.hit2.add(m);damage(u,m,P.back,{crit:1,skill:1});sparks(m.x,headY(m)+20,8,a.col||'#40c4ff');}}
        if(u.x<=a.x0){u.x=a.x0;u.face=1;u.act=null;u.st='idle';}}
      return;}}
  if(!u.hero){if(u.act){monAct(u,dt);return;}
    // v16-65: a monster still outside the picture (march ended before it walked in) first walks in. Before, a ranged one
    // (Exhaust Snake / Headlight Drone) shot from off-screen, the mechanics stood at the right edge unable to reach it → battle stuck.
    if(!u.in&&u.b!=='titan'&&!u.wbB){const xm=u.boss?bossXM(u):W-40*S;if(u.x<=xm)u.in=1;else{u.face=-1;u.st='walk';u.wph+=dt*9;u.x=Math.max(xm,u.x-(u.mv+180*S)*dt);if(u.x<=xm)u.in=1;return;}}
    if(monSpecial(u,dt))return;}
  // pick target
  let tg=null;
  if(!u.hero){const tn=alive(foes).filter(h=>h.taunt>0);tg=tn.length?nearest(u,tn):nearest(u,foes);}else tg=nearest(u,foes); // v16-447: several tanks taunting = each monster goes to the NEAREST one (before: all went to the first)
  if(!tg){u.st=B.phase==='win'?'win':'idle';return;}
  if(!u.hero||u.st!=='atk'||Math.abs(tg.x-u.x)>8*S)u.face=tg.x>=u.x?1:-1;
  let dd=dist(u,tg),range=u.rng+(tg.boss?(tg.b==='titan'?60:20)*S:0);
  if(u.rng<80*S&&!tg.wbB&&!u.wbB)range=Math.max(range,bw(u)+bw(tg)+4*S); // v16-107: melee units stop face to face, not inside each other
  const asn=isAsn(u);if(asn){if(u.hold>0&&B.phase==='fight'){u.hold-=dt;u.st='idle';return;}range=Math.max(range,64*S);} // v16-448 TEST: assassin waits 1.2 s, hits from 64 px
  const spot=u.hero&&u.rng<80*S&&!asn?meleeSpot(u,tg,range):null;
  if(u.st==='atk'){const prev=u.ap;u.ap+=dt/(u.hero?.42/(u.aspd>0?1+u.aspdK:1):Math.min(.6,u.as*.45));
    if(prev<.55&&u.ap>=.55)doHit(u,tg);
    if(u.ap>=1){u.st='idle';u.ap=0;u.cd=u.as/(u.aspd>0?1+u.aspdK:1)/(u.tl&&u.h.id==='m5_1'&&B.phase==='fight'&&B.phT<6?1+TV(u):1)/(u.wpt>0?1-(u.wpv||0):1)/(BK(u,'aim','b')&&u.shield>0?1.1:1);}return;}
  u.cd-=dt;
  // spider pounce
  if(u.pounce&&dd<140*S&&dd>u.rng*1.5){u.pounce=0;u.act=null;B.fx.push({type:'dust',x:u.x,y:fy(u.d)});u.x=tg.x-u.face*(bw(u)+bw(tg));u.d=tg.d;damage(u,tg,1.5);shake(4);sparks(tg.x,headY(tg)+20,8);return;}
  // v16-255 (Marius: "after a boss pushes them, sometimes heroes stand and don't attack"): a hero who walks but can't get closer for 0.6 s
  // (pushed by the boss / blocked by the other heroes) attacks from where he is if the target is near enough, otherwise takes a new spot.
  const stuck=(u.stk||0)>.6,SR=u.hero?1.9:1.4;if(stuck&&dd>range*SR){u.sK=null;u.stk=0;} // v16-365: monsters too (crowded monster attacks from where it is)
  if(dd<=range||(spot&&Math.abs(u.x-spot[0])<=18*S&&Math.abs(u.d-spot[1])*(FY1-FY0)<=18*S)||(stuck&&dd<=range*SR)){u.stk=0;if(u.cd<=0){u.st='atk';u.ap=0;if(!u.hero)u.alt=(u.na=(u.na||0)+1)%3===0;}else if(u.st!=='atk')u.st='idle';return;}
  // move
  const sp=u.mv*(u.slow>0?.5:1)*(u.charge?2.2:1)*(spot&&dd<130*S?1.7:1)*dt;
  const tx=spot?spot[0]:tg.x-u.face*range*.85,dx=tx-u.x,ddp=((spot?spot[1]:tg.d)-u.d)*(FY1-FY0);const L=Math.hypot(dx,ddp)||1;
  {const lp=u.lp;if(lp){const mv=Math.hypot(u.x-lp[0],(u.d-lp[1])*(FY1-FY0));u.stk=mv<sp*.35?(u.stk||0)+dt:Math.max(0,(u.stk||0)-dt*2);}u.lp=[u.x,u.d];}
  u.x+=dx/L*Math.min(sp,L);u.d+=ddp/L*Math.min(sp,L)/(FY1-FY0)*(spot?1:.8);u.d=clamp(u.d,.02,.98);u.x=clamp(u.x,14*S,W-14*S);
  // v16-335 (Marius: "câteodată aleargă pe loc"): a hero who is blocked (pushed back / crowded, barely moves) stands in idle instead of running on the spot
  if((u.stk||0)>.15){u.st='idle';return;} // v16-365: blocked monsters don't run on the spot either
  u.st='walk';u.wph+=dt*(u.hero?11:9)*(u.charge?2:1);if(u.t==='tire')u.roll+=dt*(u.charge?14:7)*u.face;
}
// v16-46: melee mechanics no longer fight for the same spot. Each one takes his own place around the monster
// (in front, a bit above, a bit below…), far enough from the other mechanics' places (sep() keeps 56 between heroes),
// and attacks from that place. Before, two mechanics on one monster pushed each other out of range and just stood there.
function meleeSpot(u,tg,range){const F=FY1-FY0,st=66*S,KD=.72;
  if(u.sT!==tg){u.sT=tg;u.sK=null;}
  const at=k=>[clamp(tg.x-u.face*(range*(k?.85:.95)+Math.abs(k)*30*S),26*S,W-26*S),tg.d+k*st/F];
  const gap=k=>{const p=at(k);if(p[1]<.03||p[1]>.97)return -1;let g=1e9;for(const h of B.heroes){if(h===u||h.dead||!h.sP||h.rng>=80*S)continue;g=Math.min(g,Math.hypot(p[0]-h.sP[0],(p[1]-h.sP[1])*F*KD));}return g;};
  if(u.sK==null||gap(u.sK)<44*S){const cur=(u.d-tg.d)*F/st;let best=0,bs=-1e9;
    for(const k of [0,1,-1,2,-2,3,-3]){const g=gap(k);if(g<0)continue;const sc=Math.min(g,56*S)/S-Math.abs(k-cur)*9-Math.abs(k)*4;if(sc>bs){bs=sc;best=k;}}u.sK=best;}
  const p=at(u.sK);p[1]=clamp(p[1],.02,.98);u.sP=p;return p;}
function doHit(u,tg){const [x]=sxy(tg),y=headY(tg)+16*dsc(tg.d);
  if(u.hero&&u.h&&u.h.id==='m5_8'){for(let k=0;k<3;k++)B.fx.push({type:'call',t:-k*.14,d:.05,fn:()=>{if(!tg.dead){damage(u,tg,.4);if(!B.sim)sparks(x,y,5,'#ff1744');}}});return;} // Shade: 3 quick hits × 40%
  if(u.hero&&u.tl)talHit(u,tg);
  if(u.hero){const R=u.role,MR=MYTH_RNG[u.h&&u.h.id];
    if(MR||R==='inspect'||R==='elec'||R==='service'||R==='paint')shotFx(u,MR?MR.col:(u.spr&&u.spr.col)||rageCol(u.h&&u.h.id)); // v16-322: recoil + muzzle flash
    if(MR&&u.h.id==='m5_4'&&!B.sim){shoot(u,tg,'arrow',1,{spd:950});return;}
    if(MR&&u.h.id==='m5_7'){voltaHeal(u,.04);} // v16-328 Doc Volta: every shot also heals the most hurt ally // v16-322: Nova's real arrow flies (damage when it lands)
    if(MR){const [bx,sy]=muzzle(u,40,40);if(u.h.id==='m5_0'){B.fx.push({type:'bolt',x0:bx,y0:sy,x1:x,y1:y,t:0,d:.24,col:MR.col});if(FX2&&!FV8(u))fxBolt(bx,sy,x,y,MR.col,34);}else B.fx.push({type:'beam',x0:bx,y0:sy,x1:x,y1:y,t:0,d:.2,col:MR.col,w:MR.w}); /* v16-384 (Marius 27 nov): Torque King (mage) + Ignis (support) attack from the back row – gold lightning / fire beam */if(FX2&&!FV8(u))fxs('circle_05',MR.col,x,y,{d:.22,s0:14*S,s1:46*S});damage(u,tg,1);sparks(x,y,6,'#e0f7fa');mythHit(u,tg,x,y);return;} // v16-141: Nova arrow / Vega railgun shot
    if(R==='inspect'){const [bx,sy]=muzzle(u,14,40),bc=sprOK(u.spr)?u.spr.col||'#ff5252':'#64ffda';B.fx.push({type:'beam',x0:bx,y0:sy,x1:x,y1:y,t:0,d:.26,col:bc,w:sprOK(u.spr)?4:3});if(FX2&&!FV8(u)){fxs('circle_05',bc,x,y,{d:.22,s0:14*S,s1:44*S});if(!sprOK(u.spr))fxs('circle_05',bc,bx,sy,{d:.15,s0:10*S,s1:26*S});}damage(u,tg,1);sparks(x,y,5,'#a7ffeb');const ws=pv(u,'inspect',0);if(ws&&++u.shots%ws===0&&!tg.dead){tg.mark=Math.max(tg.mark,3);pasTxt(u,0);}}
    else if(R==='elec'){const [ex,ey]=muzzle(u,20,44),ec=u.spr&&u.spr.col;B.fx.push({type:'bolt',x0:ex,y0:ey,x1:x,y1:y,t:0,d:.24,col:ec});if(FX2&&!FV8(u)){fxBolt(ex,ey,x,y,ec||'#40c4ff',34);fxs('circle_05','#80d8ff',x,y,{d:.2,s0:16*S,s1:40*S});}damage(u,tg,1);sparks(x,y,6,'#80d8ff');
      const sc=pv(u,'elec',1);if(sc&&!tg.dead&&Math.random()*100<sc){tg.stun=Math.max(tg.stun,.6);pasTxt(u,1);}
      const stc=pv(u,'elec',0);if(stc&&Math.random()*100<stc){let o=null,bd=170*S;for(const m of B.mons){if(m.dead||m===tg)continue;const d2=dist(tg,m);if(d2<bd){bd=d2;o=m;}}
        if(o){const oy=headY(o)+16*dsc(o.d);if(!B.sim){B.fx.push({type:'bolt',x0:x,y0:y,x1:o.x,y1:oy,t:0,d:.22,col:ec});if(FX2&&!FV8(u))fxBolt(x,y,o.x,oy,ec||'#40c4ff',26);}damage(u,o,.6,{noCrit:1});}}}
    else if(R==='service')shoot(u,tg,'bolt',1,u.spr&&u.spr.look?{look:u.spr.look}:null);
    else if(R==='paint'){const pc=['#e0457b','#29b6f6','#ffd21a','#76ff03'][u.hits++%4];shoot(u,tg,'paint',1,{col:pc});
      if(sprOK(u.spr)){const [px,py]=muzzle(u);B.fx.push({type:'beam',x0:px,y0:py,x1:x,y1:y,t:0,d:.2,col:u.spr.col||'#ff4fd8',w:5});}}
    else{const m=R==='all'?1.15:1;damage(u,tg,m);if(R==='all')mythHit(u,tg,x,y);sparks(x,y,R==='engine'?10:6,R==='tuning'?'#40c4ff':'#ffe082');if(R==='engine'||R==='all'){shake(3);} // v16-365: no more 6 px push on every hit (v16-341 rule)
      B.fx.push({type:'slash',x,y,t:0,d:.18,f:u.face,col:R==='tuning'?'#40c4ff':'#fff'});
      if(FX2&&!FV8(u)){const sc=R==='tuning'?'#40c4ff':R==='engine'?'#ff9100':'#ffe082';fxs('slash_02',sc,x-u.face*4*S,y,{d:.2,s0:40*S,s1:64*S,rot:(u.face>0?-Math.PI/2:Math.PI/2)+rnd(-.5,.5),ease:1});fxs('flare_01','#ffffff',x,y,{d:.15,s0:12*S,s1:44*S});}}
    return;}
  const t=u.t;
  if(u.at==='smoke')shoot(u,tg,'smoke',1,{spd:260});
  else if(u.at==='acid')shoot(u,tg,'acid',1,{spd:230});
  else if(u.at==='wave')shoot(u,tg,'wave',1,{spd:300});
  else if(u.at==='fire')shoot(u,tg,'fire',1,{spd:320});
  else if(u.at==='zap'){B.fx.push({type:'bolt',x0:u.x+u.face*16*S,y0:fy(u.d)-40*dsc(u.d),x1:x,y1:y,t:0,d:.2});damage(u,tg,1);tg.stun=Math.max(tg.stun,.35);sparks(x,y,8,'#b2ff59');}
  else if(u.at==='beam'){B.fx.push({type:'beam',x0:u.x+u.face*10*S,y0:fy(u.d)-42*dsc(u.d),x1:x,y1:y,t:0,d:.2,col:'#ff5252',w:3});damage(u,tg,1);sparks(x,y,5,'#ff8a80');}
  else{const m=u.charge?2:1;u.charge=0;damage(u,tg,m);sparks(x,y,u.b==='titan'?14:6,'#ffab40');if(u.b){shake(u.b==='titan'?8:4);tg.x-=8*S;}
    if(u.b==='titan')for(const h of alive(B.heroes))if(h!==tg&&dist(h,tg)<45*S)damage(u,h,.6,{noCrit:1});
    B.fx.push({type:'slash',x,y,t:0,d:.2,f:u.face,col:'#ff8a65'});}}
// v16-41: mechanics keep a bigger gap (their pictures are wider) and two on the same spot are pushed apart too
function sep(list){for(let i=0;i<list.length;i++){const a=list[i];if(a.dead||a.act)continue;for(let j=i+1;j<list.length;j++){const b=list[j];if(b.dead||b.act)continue;
  let dx=b.x-a.x,dd=(b.d-a.d)*(FY1-FY0);if(Math.abs(dx)+Math.abs(dd)<.01){dd=(j%2?1:-1)*.5;dx=.3;}const hh=a.hero&&b.hero,kd=hh?.72:1,L=Math.hypot(dx,dd*kd),min=(a.boss||b.boss?48:hh?56:30)*S;if(L<min){const p=(min-L)/2*(hh?1.6:1);const ux=dx/L,uy=dd*kd/L/kd;
    if(!a.boss){a.x-=ux*p*.5;a.d-=uy*p/(FY1-FY0);}if(!b.boss){b.x+=ux*p*.5;b.d+=uy*p/(FY1-FY0);}a.d=clamp(a.d,.02,.98);b.d=clamp(b.d,.02,.98);}}}}

// v16-107 (Marius: 'heroes ride on the monsters'): half body width in px + heroes and monsters in the same lane can no longer stand
// inside each other – each one is pushed back to its own side (bosses don't move; the giant titan keeps its own rules).
function bw(u){if(u.hero)return 26*dsc(u.d)*HSK3();if(u.boss&&!u.wbB)return bossHW(u)*bossK(u)*.5;const M=MON[u.t];return Math.min(70*S,(M?M.h*M.sc:40)*(u.boss?1:1.22)*.38*dsc(u.d));}
function sepHM(){const F=FY1-FY0;for(const h of B.heroes){if(h.dead||h.act)continue;for(const m of B.mons){if(m.dead||m.act||m.wbB)continue;
  if(Math.abs(m.d-h.d)*F>40*S)continue;const dx=m.x-h.x,min=(bw(h)+bw(m))*.9,ax=Math.abs(dx);if(ax>=min)continue;
  const dir=dx>0||(dx===0&&h.face>0)?1:-1,o=min-ax;if(m.st==='walk'&&!m.boss)m.x+=dir*o;else{h.x-=dir*o;const up=h.d<.06?1:h.d>.94?-1:h.d>=m.d?1:-1;h.d=clamp(h.d+up*Math.min(o*.35,4*S)/F,.02,.98);}}}} // v16-365: a WALKING monster is stopped at the hero (it walked through heroes / squeezed one inside it); a standing one still never moves // v16-338 (Marius 26 nov: "să nu se mai împingă monștrii cu eroii"): the monster never moves, the hero stops in front of it
// v16-206 (tester Wazza4ever 23 nov: Class Tower, came back to the game after a while – the heroes ran on the spot towards 2 Mirror Moths and never hit them).
// WATCHDOG: if no monster loses HP for 6 s in a fight, every unit is put back in a reachable place (bad numbers fixed, monsters inside the picture,
// stuck skills / melee places cleared) and each hero is placed in reach of his target. Normal fights never trigger it.
const fin=v=>typeof v==='number'&&isFinite(v);
function unstuck(){if(B.wbB||B.sim&&!B.wdOn)return;const hs=B.mons.reduce((a,m)=>a+(m.dead?0:m.hp),0)+B.wave*1e15;if(hs!==B.wdH){B.wdH=hs;B.wdT=B.t;return;}
  if(B.t-B.wdT<6||!alive(B.heroes).length||!alive(B.mons).length)return;B.wdT=B.t;B.wdN=(B.wdN||0)+1;
  for(const m of B.mons){if(m.dead||m.b==='titan')continue;if(!fin(m.d))m.d=.5;if(!fin(m.x))m.x=W*.7;m.x=clamp(m.x,W*.4,W-40*S);m.d=clamp(m.d,.06,.94);m.in=1;if(m.act&&B.wdN>1)m.act=null;}
  const ms=alive(B.mons);for(const u of B.heroes){if(u.dead)continue;if(!fin(u.d))u.d=.5;if(!fin(u.x))u.x=W*.3;u.act=null;u.lift=0;u.sP=null;u.sT=null;u.sK=null;u.st='idle';u.ap=0;
    const tg=nearest(u,ms)||ms[0];if(!tg)continue;const rg=u.rng<80*S?bw(u)+bw(tg)+2*S:Math.min(u.rng*.8,W*.45);u.x=clamp(tg.x-rg,26*S,W-26*S);u.d=clamp(tg.d+rnd(-.08,.08),.04,.96);u.face=1;}}
function bossIn(){for(const m of B.mons)if(m.boss&&!m.dead&&!m.wbB&&m.b==='titan')m.x=clamp(m.x,W*.42,bossXM(m));}
function keepIn(){for(const m of B.mons){if(m.boss&&!m.dead&&!m.wbB&&m.b==='titan')m.x=clamp(m.x,W*.42,bossXM(m));if(m.dead||m.b==='titan')continue;const xm=m.boss?bossXM(m):W-40*S;if(m.x<=xm)m.in=1;else if(m.in)m.x=xm;if(m.in&&!m.act)m.x=Math.max(m.x,30*S);}}
function simRun(si,team,maxT){startBattle(si,team);B.sim=1;running=false;cancelAnimationFrame(raf);B.auto=true;let t=0;while(t<(maxT||400)&&!B.res){step(1/30);t+=1/30;}
  const r={win:B.phase==='win',t:Math.round(t),deaths:B.deaths,wave:B.wave,left:B.mons.filter(m=>!m.dead).map(m=>m.t+':'+Math.round(m.hp/m.max*100)+'%')};return r;}
function step(dt){B.t+=dt;B.phT+=dt;
  if(B.wbB&&B.wbB.hurtS>-2)B.wbB.hurtS-=dt;if(B.wbB&&B.wbB.wbP>0)B.wbB.wbP-=dt;
  if(B.bossBar&&!B.bossBar.dead&&B.bossBar.b==='titan'&&!B.bossBar.enr&&(B.wbB?B.wbT<WB_ENR:B.bossBar.hp<B.bossBar.max*.5)){const b=B.bossBar;b.enr=true;b.as*=.7;b.atk*=1.15;B.flash=.6;shake(16);B.banner={boss:b,t:0,name:'ENRAGED!'};}
  if(B.phase==='intro'){for(const u of B.heroes){const dx=u.fx-u.x;u.x+=Math.sign(dx)*Math.min(Math.abs(dx),250*S*dt);u.st=Math.abs(dx)>1?'walk':'idle';u.wph+=dt*11;u.face=1;}
    bossIn(); // v16-484 (Marius: „monștrii apar direct în mijloc dintr-o dată”): bossul stătea în afara ecranului (W încă vechi la spawn) și sărea în mijloc la FIGHT
    for(const m of B.mons){if(m.b==='titan')continue;const tx=W*(.6+.12*(B.mons.indexOf(m)%3));if(m.x>tx){m.x-=m.mv*dt*1.3;m.st='walk';m.wph+=dt*9;if(m.t==='tire')m.roll-=dt*7;}else m.st='idle';}
    B.scroll+=dt*90;if(B.phT>1.25){B.phase='fight';B.phT=0;punch(.035);talWave();}}
  else if(B.phase==='fight'){
    if(B.mod==='burn')for(const u of B.heroes)if(!u.dead)u.hp=Math.max(1,u.hp-u.max*.006*dt);
    for(const u of B.heroes)unitUpdate(u,dt,B.mons,B.heroes);
    for(const m of B.mons)unitUpdate(m,dt,B.heroes,B.mons);
    sep(B.heroes);sep(B.mons);sepHM();
    for(const u of B.heroes)if(!u.dead){u.x=clamp(u.x,u.act?8*S:26*S,W-(u.act?8:26)*S);}
    // v16-46: monsters can no longer be pushed out of the picture (knock-backs + crowding moved them past the right edge)
    keepIn();unstuck();mbCheck();
    if(B.auto)for(const u of B.heroes)if(canCast(u)){if(u.role==='service'){const low=alive(B.heroes).some(h=>h.hp/h.max<.6)||(u.h.id==='m4_1'&&!u.rev&&B.heroes.some(h=>h.dead));if(!low&&(u.waitT=(u.waitT||0)+dt)<4)continue;u.waitT=0;}cast(u);break;}
    B.mons=B.mons.filter(m=>!(m.dead&&m.deadT>1.2));
    if(B.wbB){B.wbT-=dt;if(B.wbT<=0){B.wbT=0;B.phase='win';B.phT=0;B.wbUp=1;for(const h of B.heroes)if(!h.dead)h.st='win';}}
    if(B.phase==='win'){}
    else if(!alive(B.heroes).length){B.phase='lose';B.phT=0;if(!B.sim)sfx('lose');}
    else if(!alive(B.mons).length&&!B.proj.length){if(B.wave<B.stage.w.length-1){B.phase='march';B.phT=0;B.wave++;B.bossBar=null;
        for(const h of alive(B.heroes)){heal(h,h.max*.15);h.act=null;h.lift=0;h.sP=null;h.sT=null;}formation();}
      else{B.phase='win';B.phT=0;for(const h of B.heroes)if(!h.dead)h.st='win';if(!B.sim)sfx('win');}}}
  // v16-335 (Marius: "câteodată aleargă pe loc"): on a STILL background (painted campaign picture / tower arena) the heroes and monsters that reached their place stand in idle – before they kept running on the spot until the next wave
  else if(B.phase==='march'){let done=true;const stBG=!!(cbgImg()||B.tw);for(const u of alive(B.heroes)){const dx=u.fx-u.x,ddp=u.fd-u.d;u.x+=Math.sign(dx)*Math.min(Math.abs(dx),210*S*dt);u.d+=Math.sign(ddp)*Math.min(Math.abs(ddp),.8*dt);
      const go=Math.abs(dx)>2||Math.abs(ddp)>.01;u.face=1;u.st=go||!stBG?'walk':'idle';u.wph+=dt*11;u.stun=0;if(go)done=false;}
    B.scroll+=dt*240*S;if(B.phT>.3&&!B.spawned){B.spawned=true;spawnWave();for(const m of B.mons)if(m.b!=='titan')m.x+=W*.4;}bossIn();
    for(const m of B.mons){if(m.b==='titan')continue;const tx=W*(.62+.1*(B.mons.indexOf(m)%3));if(m.x>tx){m.x-=(m.mv+240*S)*dt;m.st='walk';m.wph+=dt*9;if(m.t==='tire')m.roll-=dt*9;}else if(stBG)m.st='idle';}
    if(B.phT>4&&!done){for(const u of alive(B.heroes)){u.x=fin(u.fx)?u.fx:W*.25;u.d=fin(u.fd)?u.fd:.5;}done=true;} // v16-206: a march can never hang
    if(B.phT>1.05&&done){B.phase='fight';B.phT=0;B.spawned=false;B.wdT=B.t;punch(.03);talWave();}}
  else if(B.phase==='win'){for(const u of B.heroes){if(!u.dead)u.st='win';u.flash=Math.max(0,u.flash-dt*6);if(u.dead)u.deadT+=dt;}if(B.phT>1.6&&!B.res){B.res=1;if(!B.sim){mbPay();finish(true);}}}
  else if(B.phase==='lose'){for(const m of B.mons){if(!m.dead){m.st='idle';}}if(B.phT>1.6&&!B.res){B.res=1;if(!B.sim)finish(false);}}
  for(let i=B.proj.length-1;i>=0;i--)if(projUpdate(B.proj[i],dt))B.proj.splice(i,1);
  for(const p of B.parts){p.life-=dt;p.vy+=p.g*dt;if(p.drag){p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
    if(p.floor&&p.y>p.floor){p.y=p.floor;p.vy*=-.35;p.vx*=.6;p.vr*=.6;}}
  compactFx(B.parts,partAlive);
  for(const n of B.nums)n.t+=dt;compactFx(B.nums,numAlive);
  for(const tl of B.tele)tl.t+=dt;compactFx(B.tele,teleAlive);
  for(const f of B.fx){f.t+=dt;fxUpdate(f,dt);}compactFx(B.fx,fxAlive);
  if(B.fx2)fx2Update(dt);
  if(B.phase==='fight')keepIn(); // skills that push are applied after the first check
  if(B.banner){B.banner.t+=dt;if(B.banner.t>1.3)B.banner=null;}
}
function fxUpdateGear(f){f.done=true;const x=f.tgt?f.tgt.x:f.x;const y=f.tgt?fy(f.tgt.d):fy(rnd(.1,.9));
  if(f.tgt&&!f.tgt.dead){damage(f.src,f.tgt,f.mult||3,{skill:1});}debris(x,y-6,4,['#ffd54a','#ffca28','#9e9e9e']);shake(6);B.fx.push({type:'ring',x,y,t:0,d:.35,r:40*S,col:'#ffd54a',ground:1});f.lx=x;
  if(FX2&&!FV8(f.src)){fxs('fire_01','#ffab00',x,y-16*S,{d:.45,s0:24*S,s1:110*S,rot:rnd(0,TAU),ease:1});fxShock(x,y,'#ffd54a',40*S);fxScorch(x,y,'#2b1a10',30*S,2);}}
function fxUpdate(f,dt){if(f.type==='chunks'){chunksStep(f,dt);return;}
  if(f.type==='kb'){const m=f.m;if(m&&!m.dead){const k=1-f.t/f.d;m.x+=f.v*dt*k*k*2;}return;}
  if(f.type==='wide8'&&ULT2&&!f.heroes&&!f.imp0&&f.t>=f.ta){f.imp0=1;B.hs=Math.max(B.hs,.1);punch(.06);shake(9);}
  if(f.type==='scan'){if(f.t<0)return;const P=f.p||{},SC=P.col||'#64ffda',x=lerp(f.x,W+20,Math.max(0,f.t/f.d));if(FX2&&Math.random()<.5)fxs('trace_01',SC,x,(FY0+FY1)/2-50*S,{d:.3,s0:(FY1-FY0)+180*S,s1:(FY1-FY0)+180*S,sx:.35,a0:.6});
    for(const m of alive(B.mons))if(!f.hit.has(m)&&m.x<=x){f.hit.add(m);m.mark=Math.max(m.mark,P.mark||7);if(P.slow)m.slow=Math.max(m.slow,P.slow);damage(f.src,m,P.mult||1.2,{skill:1});sparks(m.x,headY(m)+20,6,SC);if(FX2&&!FV8(f.src)){const my=headY(m)+22*dsc(m.d);fxs('magic_02',SC,m.x,my,{d:.7,s0:20*S,s1:80*S,vr:3,ease:1});fxs('circle_05','#a7ffeb',m.x,my,{d:.35,s0:20*S,s1:60*S});}}}
  else if(f.type==='chain'&&!f.done&&f.t>=0){f.done=true;if(!f.b.dead){damage(f.src,f.b,f.mult,{skill:1});f.b.stun=Math.max(f.b.stun,f.stun||1.5);sparks(f.b.x,headY(f.b)+20,10,'#80d8ff',200);}shake(3);
    if(FX2&&!FV8(f.src)){const a=f.a,b=f.b,ax=a.x,ay=a.hero?fy(a.d)-44*dsc(a.d):headY(a)+20,bx=b.x,by=headY(b)+20;fxBolt(ax,ay,bx,by,'#40c4ff',80);fxs('spark_02','#80d8ff',bx,by,{d:.4,s0:40*S,s1:100*S,rot:rnd(0,TAU),ease:1});fxBurst(bx,by,'#40c4ff',36*S);}}
  else if(FX2&&f.type==='gear'&&!f.hide&&!f.done&&f.t>=0){const gx=f.tgt&&f.tgt.x!==undefined?f.tgt.x:f.x,ty=f.tgt?fy(f.tgt.d)-20*dsc(f.tgt.d):fy(.5),gy=lerp(f.y0,ty,Math.min(1,f.t/f.d/.85));fxs('flame_04','#ff9100',gx,gy-f.r*.6,{d:.22,s0:f.r*2.6,s1:f.r*1.2,a0:.7,rot:rnd(-.3,.3)});
    if(f.t>=f.d*.85)fxUpdateGear(f);}
  else if(f.type==='gear'&&!f.done&&f.t>=f.d*.85)fxUpdateGear(f);
  else if(f.type==='puddle'){f.tick+=dt;if(f.tick>.5){f.tick=0;for(const m of alive(B.mons))if(Math.hypot(m.x-f.x,(m.d-f.d0)*(FY1-FY0)*1.25)<f.r){damage(f.src,m,.22,{noCrit:1,skill:1});m.slow=Math.max(m.slow,.6);}}}
  else if(f.type==='quake'){const x=lerp(f.x0,W+90*S,Math.max(0,f.t/f.d));f.fx=x;if(Math.random()<.5)debris(x,fy(rnd(.1,.9)),2,['#6d4c41','#9e9e9e','#ffca28']);if(f.t<f.d*.8)B.shake=Math.max(B.shake,5);
    for(const m of alive(B.mons))if(!f.hit.has(m)&&m.x<=x){f.hit.add(m);damage(f.src,m,2.3,{skill:1});m.stun=Math.max(m.stun,1.6);sparks(m.x,headY(m)+20,10,'#ffd54a');if(FX2&&!FV8(f.src))fxBurst(m.x,fy(m.d)-20*S,'#ffab00',40*S);}}
  else if(f.type==='strike'&&!f.done&&f.t>=0){f.done=true;const ms=alive(B.mons);if(ms.length){const m=ms[Math.floor(Math.random()*ms.length)],x=m.x,y=headY(m)+22*dsc(m.d);
    B.fx.push({type:'bolt',x0:x+rnd(-30,30)*S,y0:f.top,x1:x,y1:y,t:0,d:.28,col:'#ffe066'});damage(f.src,m,1.5,{skill:1});m.stun=Math.max(m.stun,1);sparks(x,y,10,'#fff176',220);shake(5);
    if(FX2&&!FV8(f.src)){fxBolt(x,f.top,x,y,'#ffd54a',60);fxs('spark_02','#fff59d',x,y,{d:.35,s0:40*S,s1:110*S,rot:rnd(0,TAU),ease:1});fxBurst(x,y,'#ffd54a',40*S);}}}
  else if(f.type==='call'&&!f.done&&f.t>=0){f.done=true;f.fn();} // v16-109: delayed skill moment (Hugo's shot on his skill frame 4)
  else if(f.type==='mega'&&!f.done&&f.t>=0){f.done=true;const y=fy(f.dd);if(!(f.src&&f.src.spr&&f.src.spr.fx8&&f.src.spr.fi&&f.src.spr.fi.naturalWidth))imgFx('gearboom',f.x,y+16*S,230*S,1);shake(16);B.flash=.4;
    for(const m of alive(B.mons))if(Math.hypot(m.x-f.x,(m.d-f.dd)*(FY1-FY0)*1.25)<110*S)damage(f.src,m,1.5,{skill:1});
    if(FX2&&!FV8(f.src)){fxShock(f.x,y,'#ff6d00',110*S);fxScorch(f.x,y,'#2b1a10',80*S,2.5);}}
  else if(f.type==='dvort'&&!f.done&&f.t>=0){f.done=true;const R=105*S,y=fy(f.dd);shake(10);  // v16-96: DIAMOND VORTEX impact (crystal freeze)
    for(const m of alive(B.mons))if(Math.hypot(m.x-f.x,(m.d-f.dd)*(FY1-FY0)*1.25)<R){damage(f.src,m,2.1,{skill:1});m.stun=Math.max(m.stun,2.2);m.ice=2.2;m.mark=Math.max(m.mark,4);}
    if(FX2&&!FV8(f.src)){fxBurst(f.x,y-30*S,'#80d8ff',70*S);fxShock(f.x,y,'#80d8ff',R*.7);}}
  else if(f.type==='coil'){f.tick+=dt;if(f.tick>=.4){f.tick=0;const ms=alive(B.mons);if(ms.length){const m=ms[Math.floor(Math.random()*ms.length)],y0=fy(f.dd)-70*dsc(f.dd),y=headY(m)+22*dsc(m.d);
      B.fx.push({type:'bolt',x0:f.x,y0,x1:m.x,y1:y,t:0,d:.22,col:'#e040fb'});damage(f.src,m,.8,{skill:1});m.stun=Math.max(m.stun,.5);sparks(m.x,y,6,'#ea80fc');if(FX2&&!FV8(f.src))fxBolt(f.x,y0,m.x,y,'#e040fb',40);}}}
  else if(f.type==='imgfx'&&f.u&&!f.u.dead){f.x=f.u.x;f.y=headY(f.u)-8*S;}
  // v16-shbar: team buffs no longer write 'ATK+30%' over every hero
}

// ---------------------------------------------------------------- landscape (painted once per battle)
// v16-25: the same few canvases are re-used for every battle (before: ~8 new big canvases per battle → memory kept growing on Android)
const LPOOL=[];let LI=0;
function layer(w,h){const c=LPOOL[LI]||(LPOOL[LI]=document.createElement('canvas'));LI++;c.width=Math.ceil(w*BDPR);c.height=Math.ceil(h*BDPR);const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.shadowBlur=0;x.scale(BDPR,BDPR);return [c,x];}
function buildBG(){LI=0;B._cA=null;const P=BIO[B.stage.bio],R=seeded(77+B.si*13);const LW=Math.round(W*1.7);B.LW=LW;B.bgP=P;B.bgo={stacks:[],fires:[],cranes:[]};
  // sky
  let [c,x]=layer(W,HOR+40);let gr=x.createLinearGradient(0,0,0,HOR+40);gr.addColorStop(0,P.sky[0]);gr.addColorStop(.6,P.sky[1]);gr.addColorStop(1,P.sky[2]);x.fillStyle=gr;x.fillRect(0,0,W,HOR+40);
  if(P.night)for(let k=0;k<90;k++){x.fillStyle='rgba(255,255,255,'+(R()*.7+.2)+')';x.fillRect(R()*W,R()*HOR*.8,R()<.1?2:1,R()<.1?2:1);}
  const sx=W*.72,sy=HOR*P.sunY,sr=W*P.sunR;let sg=x.createRadialGradient(sx,sy,sr*.2,sx,sy,sr*5);sg.addColorStop(0,P.sun+'cc');sg.addColorStop(.25,P.sun+'44');sg.addColorStop(1,P.sun+'00');x.fillStyle=sg;x.fillRect(0,0,W,HOR+40);
  x.fillStyle=P.sun;circ(x,sx,sy,sr);if(P.moon){x.fillStyle=P.sky[1];circ(x,sx+sr*.4,sy-sr*.2,sr*.85);}
  if(!P.night)for(let k=0;k<7;k++){const cx=R()*W,cy=R()*HOR*.55+10,cw=40+R()*90;x.fillStyle='rgba(255,255,255,'+(.08+R()*.14)+')';for(let j=0;j<5;j++)ell(x,cx+(j-2)*cw*.25,cy+Math.sin(j)*4,cw*.3,cw*.11);}
  if(P.lava){x.fillStyle='rgba(255,120,40,.12)';for(let k=0;k<5;k++)ell(x,R()*W,HOR*(.3+R()*.5),120+R()*80,14);}
  B.bgSky=c;
  // far scrap mountains
  [c,x]=layer(LW,HOR+30);const base=HOR+6;const pts=[];for(let i=0;i<=40;i++){const px=i/40*LW;const n=Math.sin(i*.7+1)*.5+Math.sin(i*1.9)*.25+R()*.35;pts.push([px,base-HOR*(.12+n*.16)]);}
  pts[40][1]=pts[0][1];
  const mount=(col,dy,k)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,base+30);for(const [px,py] of pts)x.lineTo(px,py*k+base*(1-k)+dy);x.lineTo(LW,base+30);x.closePath();x.fill();};
  mount(P.far,0,1);
  if(P.snow){x.save();x.beginPath();x.moveTo(0,base+30);for(const [px,py] of pts)x.lineTo(px,py);x.lineTo(LW,base+30);x.closePath();x.clip();x.fillStyle='rgba(255,255,255,.92)';
    for(const [px,py] of pts){ell(x,px,py+2,LW/40*.9,9);}x.fillStyle='rgba(255,255,255,.35)';for(const [px,py] of pts)ell(x,px+6,py+16,LW/40*.6,6);x.restore();}
  if(P.neon){let bx=0;const nc=['#ff4fd8','#00e5ff','#ffea00','#76ff03'];while(bx<LW){const bw=22+R()*36,bh=HOR*(.25+R()*.45),by=base-bh;x.fillStyle=R()<.5?'#0e0a1e':'#151030';x.fillRect(bx,by,bw,bh+30);
      for(let wy=by+6;wy<base-4;wy+=7)for(let wx=bx+4;wx<bx+bw-4;wx+=6)if(R()<.45){x.fillStyle=R()<.7?'rgba(255,230,150,.75)':nc[Math.floor(R()*4)]+'cc';x.fillRect(wx,wy,3,3.5);}
      if(R()<.4){x.fillStyle='#ff1744';x.fillRect(bx+bw/2-1,by-10,2,10);circ(x,bx+bw/2,by-11,2);}
      if(R()<.35){const c=nc[Math.floor(R()*4)];x.shadowColor=c;x.shadowBlur=10;x.strokeStyle=c;x.lineWidth=2;x.strokeRect(bx+4,by+8,bw-8,8);x.shadowBlur=0;}
      bx+=bw+2+R()*6;}}
  const wrap=(fn,px,m)=>{fn(px);if(px<m)fn(px+LW);if(px>LW-m)fn(px-LW);};
  if(P.volcano){B.bgo.volc=[];for(const vx of[LW*.28,LW*.78]){const vh=HOR*.62,vw=HOR*.9;wrap(X0=>{x.fillStyle=P.far2;x.beginPath();x.moveTo(X0-vw,base+20);x.lineTo(X0-vw*.13,base-vh);x.lineTo(X0+vw*.13,base-vh);x.lineTo(X0+vw,base+20);x.closePath();x.fill();
      const lg=x.createLinearGradient(0,base-vh,0,base-vh*.4);lg.addColorStop(0,'rgba(255,140,30,.95)');lg.addColorStop(1,'rgba(255,60,0,0)');x.fillStyle=lg;for(const o of[-.05,.04]){x.beginPath();x.moveTo(X0+vw*o-4,base-vh);x.quadraticCurveTo(X0+vw*o*3,base-vh*.7,X0+vw*o*5,base-vh*.35);x.lineTo(X0+vw*o*5+6,base-vh*.35);x.quadraticCurveTo(X0+vw*o*3+6,base-vh*.7,X0+vw*o+6,base-vh);x.fill();}
      x.fillStyle='#ffab40';ell(x,X0,base-vh,vw*.13,5);},vx,vw);B.bgo.volc.push({x:vx,y:base-vh});}}
  for(let k=0;k<26;k++){const px=R()*LW,i=Math.floor(px/LW*40),py=pts[i][1]+8,a=R()*1.4-.7,w=18+R()*16;wrap(X0=>{x.save();x.translate(X0,py);x.rotate(a);x.fillStyle=P.far2;rr(x,-w/2,-w*.35,w,w*.42,3);x.fill();x.fillRect(-w*.25,-w*.55,w*.45,w*.25);x.restore();},px,40);}
  for(let k=0;k<10;k++){const px=R()*LW,i=Math.floor(px/LW*40),py=pts[i][1]+4,r=5+R()*5;wrap(X0=>{x.strokeStyle=P.far2;x.lineWidth=r*.6;x.beginPath();x.arc(X0,py,r,0,TAU);x.stroke();},px,20);}
  // cranes
  for(let k=0;k<2;k++){const px=LW*(.25+k*.5)+R()*60,h=HOR*.42;B.bgo.cranes.push({x:px,y:base-h,l:70+R()*30});
    wrap(X0=>{x.strokeStyle=P.far2;x.lineWidth=2;x.beginPath();x.moveTo(X0-6,base);x.lineTo(X0,base-h);x.lineTo(X0+6,base);x.stroke();for(let j=0;j<8;j++){const y0=base-j*h/8;x.beginPath();x.moveTo(X0-6+j*.75,y0);x.lineTo(X0+6-j*.75,y0-h/8);x.stroke();}
      x.lineWidth=3;x.beginPath();x.moveTo(X0-30,base-h);x.lineTo(X0+80,base-h+4);x.stroke();x.fillStyle=P.far2;x.fillRect(X0-34,base-h-4,10,10);},px,120);}
  if(P.stacks)for(let k=0;k<3;k++){const px=LW*(.12+k*.33)+R()*50,h=HOR*(.3+R()*.15),w=10+R()*6;B.bgo.stacks.push({x:px,y:base-h,w});
    wrap(X0=>{x.fillStyle=P.far2;x.fillRect(X0-w/2,base-h,w,h);x.fillStyle=P.rim;x.fillRect(X0-w/2,base-h+8,w,2);x.fillRect(X0-w/2,base-h+16,w,1.5);},px,30);}
  // rim light + haze
  x.globalCompositeOperation='source-atop';let hz=x.createLinearGradient(0,base-HOR*.45,0,base);hz.addColorStop(0,'rgba(0,0,0,0)');hz.addColorStop(1,P.haze);x.fillStyle=hz;x.fillRect(0,0,LW,HOR+30);x.globalCompositeOperation='source-over';
  B.bgFar=c;
  // mid: crushed car stacks, tire piles, barrels, fence
  [c,x]=layer(LW,HOR*.5+60);const mb=HOR*.5+40;B.midY=HOR-mb+18;
  const carCols=['#8e3b2e','#2f5d8a','#4f7a3a','#b08a2c','#6d6d6d','#7a3f7a','#2b6f6b','#a65a1c'];
  const fx0=[];let px=10;while(px<LW-40){fx0.push(px);px+=60+R()*80;}
  x.strokeStyle='rgba(30,25,25,.55)';x.lineWidth=1;for(let i=0;i<LW;i+=7){x.beginPath();x.moveTo(i,mb-34);x.lineTo(i+14,mb);x.moveTo(i+14,mb-34);x.lineTo(i,mb);x.stroke();}
  x.fillStyle='#2b2422';for(let i=0;i<LW;i+=46)x.fillRect(i,mb-38,3,38);x.fillRect(0,mb-38,LW,2);
  for(const p0 of fx0){const kind=R();
    if(kind<.55){const n=2+Math.floor(R()*3),w=44+R()*14;let y=mb;for(let j=0;j<n;j++){const h=13+R()*4,ox=R()*8-4,col=carCols[Math.floor(R()*carCols.length)];
        wrap(X0=>{const X1=X0+ox;x.fillStyle=TE().shade(col,-.35);rr(x,X1-w/2,y-h,w,h,3);x.fill();x.fillStyle=col;rr(x,X1-w/2+2,y-h+1,w-4,h-5,3);x.fill();
          x.fillStyle='rgba(20,30,40,.75)';x.fillRect(X1-w*.3,y-h+3,w*.55,3.5);x.fillStyle='rgba(120,60,20,.35)';for(let q=0;q<4;q++)circ(x,X1-w/2+R()*w,y-h+R()*h,1.5+R()*2);
          x.fillStyle='#151515';circ(x,X1-w*.32,y-1,3.2);circ(x,X1+w*.3,y-1,3.2);},p0,60);
        y-=h-1;}}
    else if(kind<.8){const n=4+Math.floor(R()*4);wrap(X0=>{for(let j=0;j<n;j++){x.fillStyle='#161616';ell(x,X0,mb-4-j*6.5,13,4.5);x.fillStyle='#2a2a2a';ell(x,X0,mb-5.5-j*6.5,7,2);}},p0,20);}
    else{const n=1+Math.floor(R()*3);for(let j=0;j<n;j++){const col=['#b71c1c','#1565c0','#2e7d32','#ef6c00'][Math.floor(R()*4)],bx=p0+j*15;
        wrap(X0=>{x.fillStyle=TE().shade(col,-.3);rr(x,X0-7,mb-22,14,22,2);x.fill();x.fillStyle=col;x.fillRect(X0-7,mb-20,9,18);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X0-7,mb-15,14,1.5);x.fillRect(X0-7,mb-8,14,1.5);},bx,20);
        if(P.fires&&R()<.6)B.bgo.fires.push({x:bx,y:mb-22});}}}
  x.globalCompositeOperation='source-atop';hz=x.createLinearGradient(0,0,0,mb);hz.addColorStop(0,P.haze);hz.addColorStop(1,'rgba(0,0,0,'+(P.night?.35:.12)+')');x.fillStyle=hz;x.fillRect(0,0,LW,mb+20);
  x.fillStyle='rgba(0,0,0,'+P.mid*.5+')';x.fillRect(0,0,LW,mb+20);x.globalCompositeOperation='source-over';
  if(P.pipes){for(let k=0;k<5;k++){const tx=R()*LW,tr=18+R()*14,th=30+R()*30;wrap(X0=>{x.fillStyle=metal(x,mb-th,mb,'#9aa6a0','#5f6b66','#2f3633');x.fillRect(X0-tr,mb-th,tr*2,th);x.fillStyle='#7d8a84';ell(x,X0,mb-th,tr,5);x.fillStyle='rgba(118,255,3,.5)';x.fillRect(X0-tr,mb-th*.45,tr*2,3);
      x.strokeStyle='#4a5550';x.lineWidth=1;for(let q=0;q<4;q++){x.beginPath();x.moveTo(X0-tr+q*tr*.6,mb-th);x.lineTo(X0-tr+q*tr*.6,mb);x.stroke();}},tx,50);}
    for(let k=0;k<4;k++){const px0=R()*LW,len=80+R()*140,py=mb-12-R()*30;wrap(X0=>{x.strokeStyle='#59625e';x.lineWidth=6;x.beginPath();x.moveTo(X0,mb);x.lineTo(X0,py);x.lineTo(X0+len,py);x.lineTo(X0+len,mb);x.stroke();x.strokeStyle='rgba(255,255,255,.2)';x.lineWidth=1.5;x.beginPath();x.moveTo(X0,py-2);x.lineTo(X0+len,py-2);x.stroke();
      x.fillStyle='#c62828';circ(x,X0+len*.5,py,4);},px0,len+10);}}
  if(P.snow){for(let k=0;k<14;k++){const tx=R()*LW,th=24+R()*26;wrap(X0=>{x.fillStyle='#4e342e';x.fillRect(X0-2,mb-8,4,8);for(let q=0;q<3;q++){const w=th*(.5-q*.12),y=mb-6-q*th*.28;x.fillStyle='#1b4332';x.beginPath();x.moveTo(X0-w,y);x.lineTo(X0,y-th*.42);x.lineTo(X0+w,y);x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.moveTo(X0-w*.55,y-th*.18);x.lineTo(X0,y-th*.42);x.lineTo(X0+w*.55,y-th*.18);x.closePath();x.fill();}},tx,40);}
    x.fillStyle='rgba(240,248,255,.95)';for(let i=0;i<LW;i+=10)ell(x,i,mb-1,9,3.5);}
  if(P.neon){for(let k=0;k<7;k++){const lx=R()*LW,c=['#ff4fd8','#00e5ff','#ffea00'][k%3];wrap(X0=>{x.fillStyle='#22202a';x.fillRect(X0-1.5,mb-62,3,62);x.fillRect(X0-1.5,mb-62,16,3);const lg=x.createRadialGradient(X0+14,mb-58,1,X0+14,mb-58,26);lg.addColorStop(0,c+'cc');lg.addColorStop(1,c+'00');x.fillStyle=lg;circ(x,X0+14,mb-58,26);x.fillStyle='#fff';circ(x,X0+14,mb-58,2.5);},lx,40);
      if(k%2===0){const sx2=lx+60;wrap(X0=>{x.shadowColor=c;x.shadowBlur=12;x.strokeStyle=c;x.lineWidth=2.5;rr(x,X0,mb-52,46,20,4);x.stroke();x.fillStyle=c+'55';x.fill();x.shadowBlur=0;x.fillStyle='#fff';x.fillRect(X0+8,mb-44,30,3);},sx2,60);}}}
  B.bgMid=c;B.midH=mb+20;
  // ground (static) + scrolling detail strip
  [c,x]=layer(W,H-HOR+10);const gh=H-HOR+10;gr=x.createLinearGradient(0,0,0,gh);gr.addColorStop(0,P.ga);gr.addColorStop(.55,TE().shade(P.ga,-.25));gr.addColorStop(1,P.gb);x.fillStyle=gr;x.fillRect(0,0,W,gh);
  x.fillStyle=P.haze;x.fillRect(0,0,W,16);
  for(let k=0;k<6;k++){const y0=(FY0-HOR)*.4+k*(gh*.12);x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2+k*1.2;x.beginPath();x.moveTo(-10,y0+10);x.bezierCurveTo(W*.3,y0-6,W*.7,y0+16,W+10,y0+4);x.stroke();}
  if(P.lava){for(let k=0;k<9;k++){let lx=R()*W,ly=(FY0-HOR)*.3+R()*gh*.6;x.strokeStyle='rgba(255,110,20,.85)';x.lineWidth=2;x.shadowColor='#ff6d00';x.shadowBlur=10;x.beginPath();x.moveTo(lx,ly);for(let j=0;j<5;j++){lx+=R()*30-8;ly+=R()*10-5;x.lineTo(lx,ly);}x.stroke();x.shadowBlur=0;}}
  if(P.road){const ry=(FY0-HOR)*.15;x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,ry,W,gh*.08);x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<W;i+=40)x.fillRect(i,ry+gh*.035,22,3);
    x.strokeStyle='rgba(255,79,216,.25)';x.lineWidth=2;for(let k=0;k<4;k++){const yy=gh*(.3+k*.17);x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy+6);x.stroke();}}
  if(P.snow){for(let k=0;k<160;k++){x.fillStyle='rgba(255,255,255,'+(.3+R()*.6)+')';const py=R()*gh;circ(x,R()*W,py,.6+R()*1.8*(py/gh+.4));}for(let k=0;k<8;k++){x.fillStyle='rgba(160,200,230,.35)';ell(x,R()*W,gh*(.2+R()*.7),20+R()*30,5);}}
  if(P.acid){B.bgo.pools=[];for(let k=0;k<4;k++){const px=W*(.08+k*.27)+R()*30,py=(FY0-HOR)*.3+R()*((FY1-HOR)-(FY0-HOR)*.3),pr=18+R()*16;x.fillStyle='#1b3a08';ell(x,px,py,pr+4,pr*.3+2);const pg=x.createRadialGradient(px,py,2,px,py,pr);pg.addColorStop(0,'#aeea00');pg.addColorStop(.6,'#4caf1a');pg.addColorStop(1,'#2e5a0c');x.fillStyle=pg;ell(x,px,py,pr,pr*.28);B.bgo.pools.push({x:px,y:py+HOR-10,r:pr});}}
  if(P.ash){for(let k=0;k<50;k++){x.fillStyle='rgba(30,25,25,'+(.15+R()*.2)+')';ell(x,R()*W,R()*gh,3+R()*6,1+R()*2);}}
  B.bgGround=c;
  [c,x]=layer(LW,gh);for(let k=0;k<70;k++){const px=R()*LW,py=8+Math.pow(R(),.8)*(gh*.75),s=.5+py/gh;
    wrap(X0=>{const t=R();if(t<.5){x.fillStyle='rgba(0,0,0,'+(.15+R()*.15)+')';ell(x,X0,py,2.5*s+R()*3,1.2*s+R());}
      else if(t<.7){x.fillStyle='rgba(20,15,20,.55)';ell(x,X0,py,14*s+R()*10,3.5*s);x.fillStyle='rgba(255,255,255,.08)';ell(x,X0-3,py-1,6*s,1.2*s);}
      else if(t<.85){x.fillStyle='#8d959c';x.save();x.translate(X0,py);x.rotate(R()*3);x.fillRect(-3*s,-1*s,6*s,2*s);x.restore();}
      else{x.strokeStyle='#5a5f63';x.lineWidth=1.5*s;x.beginPath();x.arc(X0,py,3.5*s,0,TAU);x.stroke();}},px,30);}
  B.bgDet=c;B.bgp=[];}
const BGC={};
// v16-26: the 2 cached background pictures are copied pixel-for-pixel (no re-scaling) and only the rows they really cover
// (sky part / ground part) – on a budget phone this was the most expensive part of every battle frame.
function bgBlit(c,y0,y1){y0=Math.max(0,Math.floor(y0));y1=Math.min(H,Math.ceil(y1));if(y1<=y0)return;
  if(!B.zoom&&!B.sx&&!B.sy){const a=Math.round(y0*DPR),b=Math.min(c.height,Math.round(y1*DPR));g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,a,c.width,b-a,0,a,c.width,b-a);camT();}
  else g.drawImage(c,0,y0*DPR,c.width,(y1-y0)*DPR,0,y0,W,y1-y0);}
function tiled(c,par,y,h){const LW=B.LW,o=((B.scroll*par)%LW+LW)%LW;g.drawImage(c,-o,y,LW,h);if(LW-o<W)g.drawImage(c,LW-o,y,LW,h);}
// v16-244 (Marius 23 nov: battle background pictures) – campaign stages use Marius' painted backgrounds + light animated effects.
// World 1 Scrapyard: zones 1-2 junkyard, 3-4 desert · 2 Refinery: factory · 3 Frozen · 4 Neon · 5 Volcano · every chapter boss: boss arena.
// Acts 2-15 get a light colour shift (same idea as bioVariant). Scaled ONCE into a cached canvas (like the tower arena) = cheap on budget phones.
const CBG={},CBGC={};
function cbgKeyS(s){if(!s||s.c==null)return null;if(s.boss)return 'boss_arena';const t=s.c%5;return t===0?(s.z<2?'junkyard':'desert'):['','toxic','frozen','neon','volcano'][t];} // v16-459: Toxic Refinery has its own picture (was 'factory')
function cbgKey(){return B&&!B.tw?cbgKeyS(B.stage):null;}
function cbgLoad(k){if(!k)return null;const f=k+(LOWRES&&!HD?'_low':'');if(!CBG[f]){const im=new Image();im.decoding='async';im.src='img/bbg/bg_'+f+'.webp';warmIm(im);CBG[f]=im;}return CBG[f];}
function cbgImg(){const k=cbgKey(),im=cbgLoad(k);if(!im||(im.complete&&im.naturalWidth))return im;const o=CBG[k]||CBG[k+'_low'];return o&&o.complete&&o.naturalWidth?o:im;} // LOW switched mid-fight → keep the picture already loaded
// v16-323 (Marius: "la fiecare Battle câteva secunde apare harta veche din cod"): the battle picture is loaded while the player is still on the campaign map,
// and if it is still not ready when the fight starts, a plain dark screen is shown instead of the old code-drawn background (only if the picture failed → old background)
function cbgPre(i){try{const s=STAGES[i];if(!s)return;const im=cbgLoad(cbgKeyS(s));if(im&&im.decode)im.decode().catch(()=>{});const c=s.c;if(c!=null&&STAGES[c*SPC+SPC-1])cbgLoad(cbgKeyS(STAGES[c*SPC+SPC-1]));}catch(e){}}
function bgWait(){const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1a1410');q.addColorStop(1,'#0b0908');g.fillStyle=q;g.fillRect(0,0,W,H);}
function cbgFilter(){const a=Math.floor((B.stage.c||0)/5),A=ACTS[a];if(!A||!A.bio)return 'none';const m=A.bio,h=Math.round(clamp((m.h||0)*.4,-50,50)),sa=clamp(m.s||1,.6,1.3),l=clamp(m.l||1,.68,1.12);return 'hue-rotate('+h+'deg) saturate('+sa+') brightness('+l+')';}
function drawCBG(im,t){const k=Math.max(W/1024,H/1536)*1.04,ox=(W-1024*k)/2,oy=-12*k,cw=Math.round(W*BDPR),ch=Math.round(H*BDPR),flt=cbgFilter(),key=im.src+cw+'x'+ch+flt;
  let c=CBGC.c;if(!c||CBGC.k!==key){c=CBGC.c=CBGC.c||document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d',{alpha:false});x.filter=flt;x.drawImage(im,ox*BDPR,oy*BDPR,1024*k*BDPR,1536*k*BDPR);x.filter='none';CBGC.k=key;}
  g.drawImage(c,0,0,cw,ch,0,0,W,H);
  const X=v=>ox+v*k,Y=v=>oy+v*k,K=cbgKey(),P=B.bgP;
  const glow=(x,y,r,col,a)=>{const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,col+a+')');q.addColorStop(1,col+'0)');g.fillStyle=q;circ(g,x,y,r);};
  const sparks=(x,y,per,ph)=>{const p=((t+ph)%per)/per;if(p>.4)return;const q=p/.4;glow(x,y,26*k*2,'rgba(255,200,90,',.55*(1-q));
    for(let i=0;i<12;i++){const a=-Math.PI*(.05+.9*((i*7%12)/12)),v=(40+(i*13%30))*k*2;g.fillStyle='rgba(255,'+(230-i*9)+',90,'+(1-q)+')';g.fillRect(x+Math.cos(a)*v*q,y+Math.sin(a)*v*q+70*k*q*q*2,2.2,2.2);}};
  const puffs=(x,y,n,sp,col)=>{for(let i=0;i<n;i++){const p=(t*sp+i/n)%1;g.fillStyle=col+(.3*(1-p))+')';circ(g,x+Math.sin(p*4+i)*14*k*2+p*30*k*2,y-p*140*k*2,(12+p*40)*k*2);}};
  if(K==='junkyard'){sparks(X(300),Y(492),1.6,0);glow(X(570),Y(270),60*k*2,'rgba(255,190,90,',.12+.06*Math.sin(t*2));}
  else if(K==='desert'){glow(X(925),Y(155),120*k,'rgba(255,250,210,',.35+.1*Math.sin(t*1.3));
    for(let i=0;i<18;i++){const p=(t*.12+i*.0557)%1,x=W*1.1-p*W*1.3,y=Y(700)+(i*37%9)*(H*.04)+Math.sin(t*2+i)*6;g.fillStyle='rgba(240,200,140,'+(.35*Math.sin(p*Math.PI))+')';ell(g,x,y,10*k*2,1.6);}}
  else if(K==='factory'){sparks(X(300),Y(330),1.1,0);sparks(X(300),Y(330),1.1,.55);puffs(X(390),Y(190),5,.18,'rgba(220,210,230,');puffs(X(745),Y(560),4,.15,'rgba(200,200,220,');
    glow(X(465),Y(430),90*k*2,'rgba(255,140,40,',.18+.1*Math.sin(t*3.1));}
  else if(K==='toxic'){puffs(X(560),Y(40),5,.12,'rgba(120,255,60,');puffs(X(790),Y(60),5,.1,'rgba(120,255,60,');glow(X(190),Y(500),90*k*2,'rgba(110,255,40,',.2+.1*Math.sin(t*2.4));
    glow(X(880),Y(670),60*k*2,'rgba(110,255,40,',.16+.08*Math.sin(t*3.1));glow(X(110),Y(1250),70*k*2,'rgba(110,255,40,',.14+.08*Math.sin(t*2.7+1));
    for(let i=0;i<16;i++){const p=(t*.09*(1+i%3*.3)+i*.173)%1,x=((i*83.7+t*6*(i%2?1:-1))%W+W)%W,y=H*.9-p*H*.7;g.fillStyle='rgba(150,255,80,'+(.7*(1-p))+')';circ(g,x+Math.sin(t*1.6+i)*8,y,1.4+(i%3)*.5);}}
  else if(K==='neon'){const f1=(Math.sin(t*9)>.92||((t*.5)%5)<.15)?.2:.55;glow(X(235),Y(180),95*k*2,'rgba(0,229,255,',f1);glow(X(80),Y(130),70*k*2,'rgba(255,60,220,',.35+.15*Math.sin(t*2.3));
    glow(X(720),Y(320),60*k*2,'rgba(255,60,220,',.3+.15*Math.sin(t*3.7));
    if(!P.rain){g.strokeStyle='rgba(190,215,255,.35)';g.lineWidth=1;g.beginPath();for(let i=0;i<60;i++){const p=(t*1.5*(1+i%4*.15)+i*.0619)%1,x=((i*53.3+t*40)%(W+80)+W+80)%(W+80)-40,y=p*H*1.1-20;g.moveTo(x,y);g.lineTo(x-5,y+15);}g.stroke();}}
  else if(K==='frozen'){for(let i=0;i<3;i++){const a=.1+.07*Math.sin(t*.8+i*2),x=X(380+i*160)+Math.sin(t*.4+i)*30*k*2;const q=g.createLinearGradient(0,Y(30),0,Y(240));q.addColorStop(0,'rgba(80,255,170,0)');q.addColorStop(.5,'rgba(80,255,170,'+a+')');q.addColorStop(1,'rgba(120,80,255,0)');g.fillStyle=q;ell(g,x,Y(130),110*k*2,90*k*2);}
    glow(X(345),Y(483),40*k*2,'rgba(255,190,80,',.35+.2*Math.sin(t*4));
    if(!P.snow){for(let i=0;i<40;i++){const p=(t*.12+i*.0731)%1,x=((i*61.7+t*20)%(W+40)+W+40)%(W+40)-20;g.fillStyle='rgba(255,255,255,.7)';circ(g,x+Math.sin(t*1.5+i)*8,p*H,1+(i%3)*.6);}}}
  else if(K==='volcano'){puffs(X(690),Y(90),6,.1,'rgba(60,45,45,');glow(X(690),Y(100),120*k*2,'rgba(255,120,30,',.2+.12*Math.sin(t*1.7));glow(X(170),Y(400),110*k*2,'rgba(255,150,40,',.15+.1*Math.sin(t*2.6));
    g.fillStyle='rgba(255,90,20,'+(.04+.04*Math.sin(t*2))+')';g.fillRect(0,Y(560),W,H);
    for(let i=0;i<24;i++){const p=(t*.1*(1+i%3*.3)+i*.137)%1,x=((i*97.3+t*8*(i%2?1:-1))%W+W)%W,y=H*.95-p*H*.8;g.fillStyle='rgba(255,'+(140+(i%3)*30)+',60,'+(.9*(1-p))+')';g.fillRect(x+Math.sin(t*2+i)*10,y,2,2);}}
  else if(K==='boss_arena'){const fl=(t%6.5);if(fl<.18){g.fillStyle='rgba(200,220,255,'+(.35*(1-fl/.18))+')';g.fillRect(0,0,W,H);}
    for(const [sx,sy,ph] of [[145,85,0],[925,115,1.7]]){const a=.12+.08*Math.sin(t*1.4+ph);g.fillStyle='rgba(255,220,150,'+a+')';g.beginPath();g.moveTo(X(sx),Y(sy));g.lineTo(X(512)-(sx<512?220:-220)*k+Math.sin(t*.6+ph)*60*k*2,Y(760));g.lineTo(X(512)-(sx<512?-40:40)*k+Math.sin(t*.6+ph)*60*k*2,Y(760));g.closePath();g.fill();}
    glow(X(610),Y(390),120*k*2,'rgba(255,140,40,',.22+.14*Math.sin(t*2.2));}}
function drawBG(t){const P=B.bgP;
  {const im=cbgImg();if(im){if(im.complete&&im.naturalWidth){drawCBG(im,t);return;}if(!im.complete){bgWait();return;}}}
  if(B.tw){const im=twArenaImg();if(!im.complete){bgWait();return;}if(im.complete&&im.naturalWidth){ // v16-60: the arena picture is scaled ONCE into a screen-sized canvas (cheaper every frame on slow phones)
    const cw=Math.round(W*BDPR),ch=Math.round(H*BDPR),key=im.src+cw+'x'+ch;let c=TWA.c;
    if(!c||TWA.ck!==key){c=TWA.c=TWA.c||document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d',{alpha:false}),k=Math.max(W/1024,H/1536)*1.04*BDPR,w=1024*k;x.drawImage(im,(cw-w)/2,-12*k,w,1536*k);TWA.ck=key;}
    g.drawImage(c,0,0,cw,ch,0,0,W,H);if(B.tw.rd&&window.RAID)try{RAID.drawW(g,W,H,t,FY0,FY1);}catch(e){}return;}}
  // v15 speed-up: while the team stands still the background layers are merged into 2 cached pictures (2 copies per frame instead of 8)
  const still=B.phase!=='intro'&&B.phase!=='march'; // v16-25: before, the 2 full-screen caches were re-drawn EVERY frame while the background scrolled
  if(still&&(B._cs!==B.scroll||B._cW!==W||B._cD!==DPR||!B._cA)){B._cs=B.scroll;B._cW=W;B._cD=DPR;
    const mk=k=>{const c=BGC[k]||(BGC[k]=document.createElement('canvas'));const w=Math.round(W*DPR),h=Math.round(H*DPR);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};B._cA=mk('a');B._cB=mk('b');
    const g0=g;for(const [cv0,f] of [[B._cA,()=>{g.drawImage(B.bgSky,0,0,W,HOR+40);tiled(B.bgFar,.15,0,HOR+30);}],[B._cB,()=>{tiled(B.bgMid,.4,B.midY,B.midH);g.drawImage(B.bgGround,0,HOR-10,W,H-HOR+10);tiled(B.bgDet,1,HOR-10,H-HOR+10);}]]){
      const x2=cv0.getContext('2d');x2.setTransform(DPR,0,0,DPR,0,0);x2.clearRect(0,0,W,H);g=x2;try{f();}finally{g=g0;}}}
  if(still&&B._cA){bgBlit(B._cA,0,HOR+40);
  // smoke from stacks (behind mountains rim)
    const of=((B.scroll*.15)%B.LW+B.LW)%B.LW;
    for(const s of B.bgo.stacks){for(const X0 of[s.x-of,s.x-of+B.LW]){if(X0<-40||X0>W+40)continue;
      for(let k=0;k<6;k++){const p=((t*.18+k/6+s.x*.01)%1);g.fillStyle=P.night?'rgba(60,50,60,'+(.35*(1-p))+')':'rgba(90,80,90,'+(.3*(1-p))+')';circ(g,X0+p*40+Math.sin(p*5+k)*6,s.y-p*90,s.w*.5+p*22);}}}
    if(B.bgo.volc)for(const v of B.bgo.volc){for(const X0 of[v.x-of,v.x-of+B.LW]){if(X0<-120||X0>W+120)continue;for(let k=0;k<7;k++){const p=((t*.12+k/7)%1);g.fillStyle='rgba(50,40,40,'+(.42*(1-p))+')';circ(g,X0+p*60+Math.sin(p*4+k)*10,v.y-p*HOR*.55,10+p*34);}}}
    for(const cr of B.bgo.cranes){for(const X0 of[cr.x-of,cr.x-of+B.LW]){if(X0<-150||X0>W+150)continue;const sw=Math.sin(t*.6+cr.x)*.18,ax=X0+70;g.strokeStyle=P.far2;g.lineWidth=1;g.beginPath();g.moveTo(ax,cr.y+4);const ex=ax+Math.sin(sw)*40,ey=cr.y+4+Math.cos(sw)*40;g.lineTo(ex,ey);g.stroke();g.fillStyle=P.far2;ell(g,ex,ey+3,8,3.5);}}
    bgBlit(B._cB,B.midY,H);
  const om=((B.scroll*.4)%B.LW+B.LW)%B.LW;
  for(const f of B.bgo.fires){for(const X0 of[f.x-om,f.x-om+B.LW]){if(X0<-20||X0>W+20)continue;const y=B.midY+f.y;
    const fl=g.createRadialGradient(X0,y,1,X0,y,26);fl.addColorStop(0,'rgba(255,170,60,.45)');fl.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=fl;circ(g,X0,y,26);
    for(let k=0;k<3;k++){const h=8+Math.sin(t*13+k*2+f.x)*3;g.fillStyle=k===1?'#ffeb3b':'#ff6d00';g.beginPath();g.moveTo(X0-5+k*3,y);g.quadraticCurveTo(X0-3+k*3,y-h*1.6,X0-1+k*3+Math.sin(t*9+k)*2,y-h*2);g.quadraticCurveTo(X0+1+k*3,y-h,X0+2+k*3,y);g.fill();}}}
  if(B.bgo.pools)for(const pl of B.bgo.pools){g.fillStyle='rgba(198,255,0,'+(.12+.08*Math.sin(t*3+pl.x))+')';ell(g,pl.x,pl.y,pl.r*1.3,pl.r*.4);for(let k=0;k<3;k++){const p=(t*.7+k*.33+pl.x*.01)%1;g.strokeStyle='rgba(220,255,150,'+(1-p)+')';g.lineWidth=1.2;g.beginPath();g.arc(pl.x+Math.sin(k*2.3)*pl.r*.5,pl.y-p*4,2+p*4,0,TAU);g.stroke();}}
  }else{
  g.drawImage(B.bgSky,0,0,W,HOR+40);
  // smoke from stacks (behind mountains rim)
  const of=((B.scroll*.15)%B.LW+B.LW)%B.LW;
  for(const s of B.bgo.stacks){for(const X0 of[s.x-of,s.x-of+B.LW]){if(X0<-40||X0>W+40)continue;
    for(let k=0;k<6;k++){const p=((t*.18+k/6+s.x*.01)%1);g.fillStyle=P.night?'rgba(60,50,60,'+(.35*(1-p))+')':'rgba(90,80,90,'+(.3*(1-p))+')';circ(g,X0+p*40+Math.sin(p*5+k)*6,s.y-p*90,s.w*.5+p*22);}}}
  if(B.bgo.volc)for(const v of B.bgo.volc){for(const X0 of[v.x-of,v.x-of+B.LW]){if(X0<-120||X0>W+120)continue;for(let k=0;k<7;k++){const p=((t*.12+k/7)%1);g.fillStyle='rgba(50,40,40,'+(.42*(1-p))+')';circ(g,X0+p*60+Math.sin(p*4+k)*10,v.y-p*HOR*.55,10+p*34);}}}
  tiled(B.bgFar,.15,0,HOR+30);
  for(const cr of B.bgo.cranes){for(const X0 of[cr.x-of,cr.x-of+B.LW]){if(X0<-150||X0>W+150)continue;const sw=Math.sin(t*.6+cr.x)*.18,ax=X0+70;g.strokeStyle=P.far2;g.lineWidth=1;g.beginPath();g.moveTo(ax,cr.y+4);const ex=ax+Math.sin(sw)*40,ey=cr.y+4+Math.cos(sw)*40;g.lineTo(ex,ey);g.stroke();g.fillStyle=P.far2;ell(g,ex,ey+3,8,3.5);}}
  tiled(B.bgMid,.4,B.midY,B.midH);
  const om=((B.scroll*.4)%B.LW+B.LW)%B.LW;
  for(const f of B.bgo.fires){for(const X0 of[f.x-om,f.x-om+B.LW]){if(X0<-20||X0>W+20)continue;const y=B.midY+f.y;
    const fl=g.createRadialGradient(X0,y,1,X0,y,26);fl.addColorStop(0,'rgba(255,170,60,.45)');fl.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=fl;circ(g,X0,y,26);
    for(let k=0;k<3;k++){const h=8+Math.sin(t*13+k*2+f.x)*3;g.fillStyle=k===1?'#ffeb3b':'#ff6d00';g.beginPath();g.moveTo(X0-5+k*3,y);g.quadraticCurveTo(X0-3+k*3,y-h*1.6,X0-1+k*3+Math.sin(t*9+k)*2,y-h*2);g.quadraticCurveTo(X0+1+k*3,y-h,X0+2+k*3,y);g.fill();}}}
  g.drawImage(B.bgGround,0,HOR-10,W,H-HOR+10);
  if(B.bgo.pools)for(const pl of B.bgo.pools){g.fillStyle='rgba(198,255,0,'+(.12+.08*Math.sin(t*3+pl.x))+')';ell(g,pl.x,pl.y,pl.r*1.3,pl.r*.4);for(let k=0;k<3;k++){const p=(t*.7+k*.33+pl.x*.01)%1;g.strokeStyle='rgba(220,255,150,'+(1-p)+')';g.lineWidth=1.2;g.beginPath();g.arc(pl.x+Math.sin(k*2.3)*pl.r*.5,pl.y-p*4,2+p*4,0,TAU);g.stroke();}}
  tiled(B.bgDet,1,HOR-10,H-HOR+10);
  }
  if(P.lava){g.fillStyle='rgba(255,90,20,'+(.05+.04*Math.sin(t*2))+')';g.fillRect(0,HOR,W,H-HOR);}
  if(P.smog){for(let k=0;k<4;k++){const x=((t*12+k*W*.4)%(W*1.6))-W*.3;g.fillStyle='rgba(170,190,110,.07)';ell(g,x,HOR+20+k*30,W*.4,26);}}
}
function drawAtmo(t){const P=B.bgP;
  if(P.rain){g.strokeStyle='rgba(190,215,255,.45)';g.lineWidth=1.2;g.beginPath();for(let k=0;k<80;k++){const p=(t*1.6*(1+k%4*.15)+k*.0619)%1,x=((k*53.3+t*60)%(W+80)+W+80)%(W+80)-40,y=p*H*1.1-20;g.moveTo(x,y);g.lineTo(x-7,y+18);}g.stroke();
    if(((t*.37)%7)<.12){g.fillStyle='rgba(220,235,255,.35)';g.fillRect(0,0,W,H);}}
  if(P.snow){for(let k=0;k<55;k++){const sp=.05+(k%5)*.012,p=(t*sp*3+k*.0731)%1,x=((k*61.7+t*(14+k%4*6))%(W+40)+W+40)%(W+40)-20,y=p*H;g.fillStyle='rgba(255,255,255,'+(.55+(k%3)*.15)+')';circ(g,x+Math.sin(t*1.5+k)*8,y,1+(k%4)*.6);}
    const vg=g.createRadialGradient(W/2,H*.5,H*.25,W/2,H*.5,H*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,30,60,.4)');g.fillStyle=vg;g.fillRect(0,0,W,H);return;}
  if(P.ash){for(let k=0;k<30;k++){const p=(t*.05+k*.0917)%1,x=((k*83.1+t*10)%W+W)%W,y=p*H;g.fillStyle='rgba(70,60,60,'+(.5*(1-p*.5))+')';ell(g,x+Math.sin(t+k)*10,y,2,1.2);}}
  const n=P.night||P.lava?26:14;for(let k=0;k<n;k++){const p=(t*.08*(1+k%3*.3)+k*.137)%1,x=((k*97.3+t*8*(k%2?1:-1))%W+W)%W;
    if(P.night||P.lava){const y=H*.85-p*H*.7;g.fillStyle='rgba(255,'+(140+(k%3)*30)+',60,'+(.8*(1-p))+')';g.fillRect(x+Math.sin(t*2+k)*10,y,2,2);}
    else{const y=HOR+(1-p)*H*.4;g.fillStyle='rgba(255,240,210,'+(.35*Math.sin(p*Math.PI))+')';circ(g,x+Math.sin(t+k)*14,y,1.4);}}
  // vignette
  const vg=g.createRadialGradient(W/2,H*.5,H*.25,W/2,H*.5,H*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,W,H);}

// ---------------------------------------------------------------- fx drawing
function drawTele(t){for(const tl of B.tele){const k=tl.t/tl.dur,a=.25+.35*((t*8|0)%2);g.save();
  if(tl.type==='circle'){const y=fy(tl.d);g.fillStyle=tl.col+'33';g.strokeStyle=tl.col;g.lineWidth=2;g.beginPath();g.ellipse(tl.x,y,tl.r,tl.r*.32,0,0,TAU);g.fill();g.globalAlpha=a+.2;g.stroke();
    g.globalAlpha=.55;g.fillStyle=tl.col;g.beginPath();g.ellipse(tl.x,y,tl.r*k,tl.r*.32*k,0,0,TAU);g.fill();}
  else{const y=fy(tl.d),hh=tl.w*(FY1-FY0);g.fillStyle=tl.col+'2a';g.fillRect(tl.x0,y-hh,tl.x1-tl.x0,hh*2);g.globalAlpha=a+.2;g.strokeStyle=tl.col;g.lineWidth=2;g.setLineDash([8,6]);g.strokeRect(tl.x0,y-hh,tl.x1-tl.x0,hh*2);g.setLineDash([]);
    g.globalAlpha=.4;g.fillStyle=tl.col;g.fillRect(tl.x1-(tl.x1-tl.x0)*k,y-hh,(tl.x1-tl.x0)*k,hh*2);}
  g.restore();}}
function drawGroundFx(){for(const f of B.fx){if(f.type==='puddle'){const a=Math.min(1,(f.d-f.t)*1.5)*.55;const cols=['#e0457b','#29b6f6','#ffd21a','#76ff03','#d05cff'];g.save();g.globalAlpha=a;
    for(let k=0;k<5;k++){g.fillStyle=cols[k];ell(g,f.x+Math.cos(k*1.3)*f.r*.45,f.y+Math.sin(k*2.1)*f.r*.12,f.r*.5,f.r*.15);}g.restore();}
  else if(f.type==='ring'&&f.ground&&f.t>=0){const k=f.t/f.d;g.save();g.globalAlpha=1-k;g.strokeStyle=f.col;g.lineWidth=6*(1-k)+1;g.beginPath();g.ellipse(f.x,f.y,f.r*(.3+k*.8),f.r*.32*(.3+k*.8),0,0,TAU);g.stroke();g.restore();}}}
function bolt(x0,y0,x1,y1,w,col){const n=7;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);for(let i=1;i<n;i++){const k=i/n;g.lineTo(lerp(x0,x1,k)+rnd(-7,7),lerp(y0,y1,k)+rnd(-7,7));}g.lineTo(x1,y1);g.stroke();}
function drawFx(t,ow){
  for(const f of B.fx){if(f.t<0)continue;if(ow&&f.type!=='wide8')continue;const k=f.t/f.d;if(f.type==='chunks'){chunksDraw(g,f);continue;}if(f.type==='elhit'||f.type==='mflash'){elDraw(g,f,k);continue;}g.save();
    if(f.type==='wbfx'){const im=wbFxIm(f.id),X=MSPR[f.id].wb.fx;if(im.complete&&im.naturalWidth){const st=k<.66?Math.min(2,Math.floor(k/.66*3)):3,L=Math.max(40*S,f.x0-f.x1),
        H=clamp(L*X.h/X.w*1.5,70*S,150*S),ang=f.y1!=null?Math.atan2(f.y1-f.y0,f.x1-f.x0)+Math.PI:0;
        g.globalAlpha=k<.82?1:(1-k)/.18;g.translate(f.x0,f.y0);if(ang)g.rotate(ang);g.drawImage(im,0,st*X.h,X.w,X.h,-L,-X.ya*H,L,H);}}
    else if(f.type==='beam'){g.globalAlpha=1-k;g.strokeStyle=f.col;g.lineWidth=f.w*(1-k*.5);g.lineCap='round';g.beginPath();g.moveTo(f.x0,f.y0);g.lineTo(f.x1,f.y1);g.stroke();g.strokeStyle='#fff';g.lineWidth=Math.max(1,f.w*.35);g.stroke();
      if(f.w>8){g.globalAlpha=(1-k)*.35;g.strokeStyle=f.col;g.lineWidth=f.w*3;g.stroke();}}
    else if(f.type==='bolt'){g.globalAlpha=1-k;bolt(f.x0,f.y0,f.x1,f.y1,2.5,f.col||'#80d8ff');bolt(f.x0,f.y0,f.x1,f.y1,1,'#fff');}
    else if(f.type==='chain'){const a=f.a,b=f.b;const cc=f.src&&f.src.spr&&f.src.spr.col||'#40c4ff';let [ax,ay]=a.hero?muzzle(a,20,44):[a.x,headY(a)+20];const bx=b.x,by=headY(b)+20;g.globalAlpha=1-k;bolt(ax,ay,bx,by,4,cc);bolt(ax,ay,bx,by,1.5,'#fff');g.fillStyle='rgba(128,216,255,.4)';circ(g,bx,by,16*(1-k)+4);}
    else if(f.type==='ring'&&!f.ground){g.globalAlpha=1-k;g.strokeStyle=f.col;g.lineWidth=4*(1-k)+1;g.beginPath();g.arc(f.x,f.y,f.r*(.2+k),0,TAU);g.stroke();}
    else if(f.type==='boom'){g.globalAlpha=1-k;const r=f.r*(.4+k);const bg=g.createRadialGradient(f.x,f.y,1,f.x,f.y,r);bg.addColorStop(0,'#fff8e1');bg.addColorStop(.35,'#ffab00');bg.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=bg;circ(g,f.x,f.y,r);}
    else if(f.type==='sprBoom'){if(f.im.complete&&f.im.naturalWidth){const e=1-Math.pow(1-Math.min(1,k*2.2),3),w=f.r*2.6*(.55+.45*e);g.globalAlpha=k<.6?1:1-(k-.6)/.4;g.drawImage(f.im,f.x-w/2,f.y-w*.92,w,w);}}
    else if(f.type==='paintBoom'){g.globalAlpha=1-k;const cols=['#e0457b','#29b6f6','#ffd21a','#76ff03','#d05cff'];for(let i=0;i<5;i++){g.fillStyle=cols[i];circ(g,f.x+Math.cos(i*1.26)*f.r*.4*k,f.y-20+Math.sin(i*1.26)*f.r*.2*k,f.r*.35*(1-k*.4));}}
    else if(f.type==='slash'){g.globalAlpha=1-k;g.strokeStyle=f.col;g.lineWidth=3*(1-k)+1;g.beginPath();g.arc(f.x-f.f*6,f.y,14+k*10,-1.2,1.2);g.stroke();}
    else if(f.type==='scan'){const SC=f.p&&f.p.col||'#64ffda',x=lerp(f.x,W+20,k);const sg=g.createLinearGradient(x-50,0,x,0);sg.addColorStop(0,hexA(SC,0));sg.addColorStop(1,hexA(SC,.45));g.fillStyle=sg;g.fillRect(x-50,FY0-140,50,FY1-FY0+160);
      g.fillStyle='#ffffff';g.fillRect(x-2,FY0-140,3,FY1-FY0+160);g.globalAlpha=.6;g.strokeStyle=SC;g.lineWidth=1;for(let y=FY0-130;y<FY1+20;y+=12){g.beginPath();g.moveTo(x-40,y);g.lineTo(x,y);g.stroke();}}
    else if(f.type==='oil'){const u=f.u;if(!u.dead){const [x,y]=sxy(u);for(let i=0;i<6;i++){const p=(k*1.4+i*.17)%1;g.globalAlpha=1-p;g.fillStyle=i%2?'#69f0ae':'#b9f6ca';circ(g,x+Math.sin(i*2.1)*14,y-90*dsc(u.d)+p*70*dsc(u.d),2.5);}
      g.globalAlpha=(1-k)*.5;g.fillStyle='#69f0ae';ell(g,x,y,26,7);}}
    else if(f.type==='plus'){f.t=f.d;} // v16-shbar: no ✚ over the heroes
    else if(f.type==='ally8'){const h=f.u,im=f.im;if(h&&!h.dead&&im&&im.naturalWidth){const fw=im.naturalWidth/4,fh=im.naturalHeight/2,w=118*S*dsc(h.d),hh=w*fh/fw,q=Math.min(7.999,k*8),c=Math.floor(q),fr=q-c,x=h.x-w/2,y=fy(h.d)-(h.lift||0)-hh*(1-90/512);
      g.globalAlpha=c<7?1-fr*fr:1;g.drawImage(im,(c%4)*fw,Math.floor(c/4)*fh,fw,fh,x,y,w,hh);if(c<7&&fr>0){g.globalAlpha=Math.min(1,fr*1.6);g.drawImage(im,((c+1)%4)*fw,Math.floor((c+1)/4)*fh,fw,fh,x,y,w,hh);}}}
    else if(f.type==='wide8'&&f.beam){const im=f.im,u=f.u;if(im&&im.naturalWidth&&u){const N=wN(im),IP=N>8?(WIDEIP[u.h.id]||4):4,[bx,by]=muzzle(u,40,40),fw=im.naturalWidth,fh=im.naturalHeight/N,tt=f.tg&&!f.tg.dead?f.tg:null,ang=f.ang=tt?clamp(Math.atan2(headY(tt)+22*dsc(tt.d)-by,Math.max(40*S,tt.x-bx)),-.45,.45):(f.ang||0),w=Math.max(60*S,(W+30*S-bx)/Math.cos(ang)),h=w*fh/fw*1.0,
      q=Math.min(N-.001,f.t<f.ta?IP*f.t/f.ta:IP+(N-IP)*(f.t-f.ta)/f.tb),c=Math.floor(q),fr=q-c,A=(k>.93?(1-k)/.07:1)*.85;g.save();g.translate(bx,by);g.rotate(ang); /* v16-345: the beam points at its target (Marius: 'the laser must go to the monster') */
      g.globalAlpha=A*(c<N-1?1-fr*fr:1);g.drawImage(im,0,c*fh,fw,fh,-6*S,-h/2,w,h);if(c<N-1&&fr>0){g.globalAlpha=A*Math.min(1,fr*1.6);g.drawImage(im,0,(c+1)*fh,fw,fh,-6*S,-h/2,w,h);}g.restore();}}
    else if(f.type==='wide8'){const im=f.im,bl=f.tint&&!f.heroes&&!LOWRES;if(WPASS&&!bl){}else if(im&&im.naturalWidth){const ms=alive(B.mons);let x0=W*.5,x1=W,dm=f.dd;if(f.heroes){const hs=alive(B.heroes);if(hs.length){x0=Math.min(...hs.map(m=>m.x));x1=Math.max(...hs.map(m=>m.x));dm=Math.max(...hs.map(m=>m.d));}}else if(ms.length&&f.fr!==B.t){f.fr=B.t; /* v16-345 (Marius: 'the ultimate must go where the monsters are'): follow the targeted group (f.tg = cluster centre), smoothly */
        let c0=f.tg&&!f.tg.dead?f.tg:null;if(!c0){let bd=1e9;const px=f.cx!=null?f.cx:W*.6;for(const m of ms){const dd2=Math.abs(m.x-px);if(dd2<bd){bd=dd2;c0=m;}}}
        const gp=ms.filter(m=>Math.abs(m.x-c0.x)<150*S&&Math.abs(m.d-c0.d)<.35),tx=gp.reduce((a,m)=>a+m.x,0)/gp.length,td=bl?gp.reduce((a,m)=>a+m.d,0)/gp.length:Math.max(...gp.map(m=>m.d));
        if(f.cx==null){f.cx=tx;f.cd=td;}else{f.cx+=(tx-f.cx)*.12;f.cd+=(td-f.cd)*.12;}}
      if(!f.heroes&&f.cx!=null)dm=f.cd;const N=wN(im),w=W*(ULT2?(f.heroes?.98:.8):1.15),cx=f.heroes?clamp((x0+x1)/2,W*.3,W*.5):f.cx!=null?clamp(f.cx,W*.28,W*.78):clamp((x0+x1)/2,W*.5,W*.62),fw=im.naturalWidth,fh=im.naturalHeight/N,h=w*fh/fw*1.25,gy=fy(dm)+(bl?-38:18)*S,A=(k>.93?(1-k)/.07:1)*(f.heroes?1:.82),N8=N<=8,fdrop=N8||f.drop==='m5_4'?f.drop:null; /* v16-321: Nova's arrows fall from the sky again (on top of her new sheet) */
      const IP=N8?(f.imp||4):(WIDEIP[f.u&&f.u.h?f.u.h.id:'m5_0']||Math.round(N/2));let q=f.ta?Math.min(N-.001,f.t<f.ta?IP*f.t/f.ta:IP+(N-IP)*(f.t-f.ta)/f.tb):Math.min(N-.001,k*N),sh=1;/* v16-wide2: imp = the impact frame (Chroma v2: frame 7) */let gs=1;
      // v16-grow (Marius: Chroma's tornadoes stay on the ground and grow): frames 3-4 (tornadoes on the ground) swirl back and forth while they grow ×0.35→×1.15, then the burst
      let gr=null;if(f.grow&&N8){const T=f.t,a1=.4,a2=.68,top0=gy-h*.97,hi=Math.min(top0,H*.13);
        // A: rainbow cloud high in the sky (frames 1→2), drifting down a little · B: the tornadoes stretch from the cloud down to the ground (frames 2→3, the picture is pulled long, top comes down to normal)
        // C: tornadoes on the ground swirl and grow ×1→×1.2 (frames 3↔4) · D: the burst (frame 5+), back to ×1
        if(T<a1){q=T/a1*.999;const y=lerp(hi,hi+(top0-hi)*.15,T/a1);gr=[cx-w*.5,y,w,h];}
        else if(T<a2){const p=(T-a1)/(a2-a1),e=p*p*(3-2*p);q=1+p*.999;const y=lerp(hi+(top0-hi)*.15,top0,e);gr=[cx-w*.5,y,w,gy+h*.03-y];}
        else if(T<f.ta){const p=(T-a2)/(f.ta-a2);q=2.5-.5*Math.cos((T-a2)*8);gs=1+.2*p;}
        else gs=1.2-.2*Math.min(1,(T-f.ta)/.5);}
      // v16-drop (Marius: arrows / phoenix must really fall from the sky): the falling objects are ONE sprite cut from his sheet, moved by code from the top
      // of the screen to the ground; his sheet starts only when they land (frame 4 = landing → frame 5 = impact)
      if(fdrop&&!(bl&&!WPASS)){const di=dropImg(fdrop),L=.28;if(N8){if(f.t<f.ta-L){sh=0;}else if(f.t<f.ta)q=3+(f.t-(f.ta-L))/L;}
        if(di&&di.naturalWidth&&f.t<f.ta+.05){const dw=di.naturalWidth,dh=di.naturalHeight;g.save();
          if(fdrop==='m5_4'){if(!f.ar){f.ar=[];for(let i=0;i<24;i++)f.ar.push({x:Math.random(),z:Math.random(),st:(i/24)*(f.ta-.34)+rnd(0,.05)});}
            const ah=100*S,aw=ah*dw/dh,fd=.34;
            for(const a of f.ar){const p=(f.t-a.st)/fd;if(p<0||p>1.08)continue;const pp=Math.min(1,p),tx=cx-w*.42+a.x*w*.84,ty=gy-6*S-a.z*h*.18,y0=H*.04-ah,
              y=lerp(y0,ty,pp),x=tx+(1-pp)*(ty-y0)*.55;g.globalAlpha=p>1?Math.max(0,(1.08-p)/.08):1;g.drawImage(di,x-aw*.15,y-ah*.92,aw,ah);}}
          else{const p=clamp(f.t/(f.ta-.2),0,1),e=p*p,pw=w*(.42+.38*e),ph=pw*dh/dw,x=lerp(cx-w*.25,cx,e),y=lerp(H*.02,gy-h*.55,e);
            g.globalCompositeOperation='lighter';for(let j=3;j>=1;j--){const pj=Math.max(0,p-j*.06),ej=pj*pj;g.globalAlpha=.18*(4-j)/3;g.drawImage(di,lerp(cx-w*.25,cx,ej)-pw/2,lerp(H*.02,gy-h*.55,ej)-ph/2,pw,ph);}
            g.globalCompositeOperation='source-over';g.globalAlpha=f.t>f.ta-.2?Math.max(0,1-(f.t-(f.ta-.2))/.25):1;g.drawImage(di,x-pw/2,y-ph/2,pw,ph);}
          g.restore();}}
      if(sh){const c=Math.floor(q),fr=q-c,zz=(1+.04*fr)*gs,ww=w*zz,hh=h*zz,A2=A*(fdrop&&N8&&f.t<f.ta?Math.min(1,(q-3)*2.5):1);
      // v16-wide: only 8 pictures → each frame melts into the next (cross-fade) + a slow push-in, so it is smooth, not 'in pieces'
      if(gr){g.globalAlpha=A2*(c<N-1?1-fr*fr:1);g.drawImage(im,0,c*fh,fw,fh,gr[0],gr[1],gr[2],gr[3]);if(c<N-1&&fr>0){g.globalAlpha=A2*Math.min(1,fr*1.6);g.drawImage(im,0,(c+1)*fh,fw,fh,gr[0],gr[1],gr[2],gr[3]);}}else{
      if(WPASS)wideGround(f,im,N,cx,gy,w,q,IP,A2);
      const wid=f.u&&f.u.h&&f.u.h.id,W6=wid&&WIDE60[wid]&&!f.heroes?wide60(wid):null,t6=W6&&c<N-1?WIDE60[wid].t[c]:-1; /* v16-468: 60 fps in-between frames (img/fx/wide60_<id>) */
      let iA=im,cA=c,iB=im,cB=c+1,f6=fr;if(t6>=0){if(fr<.5){iB=W6;cB=t6;f6=fr*2;}else{iA=W6;cA=t6;f6=(fr-.5)*2;}}
      wideBlend(f,iA,cA,fh,cx-ww/2,gy-hh*.97,ww,hh,A2*(c<N-1?1-f6*f6:1));
      if(c<N-1&&f6>0)wideBlend(f,iB,cB,fh,cx-w*gs/2,gy-h*gs*.97,w*gs,h*gs,A2*Math.min(1,f6*1.6));}}}}
    else if(f.type==='gear'&&f.hide){}
    else if(f.type==='gear'){const x=f.tgt&&f.tgt.x!==undefined?(f.lx||f.tgt.x):f.x,ty=f.tgt?fy(f.tgt.d)-20*dsc(f.tgt.d):fy(.5);const y=lerp(f.y0,ty,Math.min(1,k/.85));
      if(k<.85){g.translate(x,y);g.rotate(t*12);gearShape(f.r,'#ffd54a');g.rotate(-t*12);g.globalAlpha=.25;g.fillStyle='#ffab00';g.fillRect(-2,-80,4,70);}}
    else if(f.type==='sh8'){const h=f.u,d=f.sp,v=d&&d.fx8;if(!h||h.dead||!(h.shield>0)){f.t=f.d;}else if(v&&d.fi&&d.fi.naturalWidth){const R=v.rows[0],kk=SPK*dsc(h.d)*.36,a=Math.min(1,f.t*4);g.globalAlpha=a*(.75+.2*Math.sin(f.t*5));g.translate(h.x+20*S*dsc(h.d),fy(h.d)-6*S+Math.sin(f.t*3)*2*S);g.drawImage(d.fi,f.c*v.cw,R[0],v.cw,R[1],-v.ax*kk,-R[3]*kk,v.uw*kk,R[2]*kk);}}
    else if(f.type==='fx24'){if(f.tg&&!f.tg.dead){f.x=f.tg.x+30*S;f.dd=f.tg.d;}const v=FX24[f.id],im=fx24Img(f.id);if(v&&im&&im.complete&&im.naturalWidth){const c=Math.min(v.n-1,Math.floor(k*v.n)),R=v.rows[0],kk=SPK*dsc(f.dd)*1.25;g.translate(f.x,fy(f.dd)+6*S);XF8(g,k>.94?(1-k)/.06:1,Math.min(v.n-1,k*v.n),v.n,j=>g.drawImage(im,j*v.cw,R[0],v.cw,R[1],-v.ax*kk,-R[3]*kk,v.uw*kk,R[2]*kk));}}
    else if(f.type==='mstat'){const m=f.tgt,D=MST[f.s].dur;if(m&&!m.dead){f.x=m.x;f.dd=m.d;if(MST[f.s].hero)m[f.s]=Math.max(0,D-k*f.d);}else if(k*f.d<D)f.t=Math.max(f.t,D);
      const im=atl(MST[f.s].k);if(im.naturalWidth){const tt=k*f.d,c=tt<D?Math.floor(tt*10)%4:Math.min(7,4+Math.floor((tt-D)/.6*4)),cw=im.naturalWidth/4,ch=im.naturalHeight/2,uh=m&&!m.dead?Math.max(30*S,fy(m.d)-headY(m)):(f.uh||60*S);f.uh=uh;const hh=Math.max(80*S*dsc(f.dd),uh*(MST[f.s].k_h||1.4)),ww=hh*cw/ch; // v16-362: sized on the unit's real height (heroes + monsters)
      const HR=MST[f.s].hero;if(HR)g.globalAlpha=.6; // on mechanics: see-through so the hero stays visible
      const sd=j=>g.drawImage(im,(j%4)*cw,Math.floor(j/4)*ch,cw,ch,f.x-ww/2,fy(f.dd)+hh*.1-hh,ww,hh),A0=g.globalAlpha; // v16-498: loop 0-3 and outro 4-7 blend into the next frame (60 fps)
      if(tt<D){const q=(tt*10)%4,j=Math.floor(q),fr=q-j;let lo=false;try{lo=LOWRES;}catch(e){}if(lo||fr<.04)sd(j);else{g.globalAlpha=A0*(1-fr*fr);sd(j);g.globalAlpha=A0*Math.min(1,fr*1.6);sd((j+1)%4);}g.globalAlpha=A0;}else XF8(g,A0,Math.min(7,4+(tt-D)/.6*4),8,sd);if(HR)g.globalAlpha=1;}}
    else if(f.type==='beam60')beam60Draw(f,k);
    else if(f.type==='atl8'){if(f.tgt&&!f.tgt.dead){f.x=f.tgt.x;f.dd=f.tgt.d;f.mh=fy(f.tgt.d)-headY(f.tgt);}const im=atl(f.k);if(im.naturalWidth){const c=f.f0+Math.min(f.n-1,Math.floor(k*f.n)),gc=f.cols||4,cw=im.naturalWidth/gc,ch=im.naturalHeight/(f.rows||2),hh=Math.max((f.min||150)*S*dsc(f.dd),(f.mh||120*S)*f.hm),ww=hh*cw/ch;
      const yb=f.mid?fy(f.dd)-(f.mh||60*S)*.5+hh/2:fy(f.dd)+12*S*dsc(f.dd);XU8(g,k>.88?(1-k)/.12:1,Math.min(f.n-1,k*f.n),f.n,f.f0?'':f.k,j=>{const cc=f.f0+j;g.drawImage(im,(cc%gc)*cw,Math.floor(cc/gc)*ch,cw,ch,f.x-ww/2,yb-hh,ww,hh);},f.x-ww/2,yb-hh,ww,hh);}}
    else if(f.type==='sheet8'){if(f.u&&!f.u.dead){f.x=f.u.x;f.dd=f.u.d;}const d=f.sp,v=d.fx8,R=v.rows[0];if(d.fi&&d.fi.complete&&d.fi.naturalWidth){const c=Math.min(7,Math.floor(k*8)),kk=SPK*dsc(f.dd)*1.25;g.translate(f.x,fy(f.dd)+6*S);XF8(g,k>.9?(1-k)*10:1,Math.min(7,k*8),8,j=>g.drawImage(d.fi,j*v.cw,R[0],v.cw,R[1],-v.ax*kk,-R[3]*kk,v.uw*kk,R[2]*kk));}}
    else if(f.type==='imgfx'){const im=FXIM[f.k];if(fxOK(f.k)){const e=1-Math.pow(1-Math.min(1,k*3),3),w=f.w*(f.float?1:(.6+.4*e)),h=w*im.naturalHeight/im.naturalWidth;
        g.globalAlpha=Math.min(1,k*6)*(k<.7?1:1-(k-.7)/.3);if(f.spin){g.translate(f.x,f.y-h/2);g.scale(1+Math.sin(f.t*30)*.03,1);g.drawImage(im,-w/2,-h/2,w,h);}else g.drawImage(im,f.x-w/2,f.y-(f.cloud?h/2:h)-(f.float?Math.sin(f.t*6)*3:0),w,h);}}
    else if(f.type==='quake'&&f.fx!==undefined&&f.src&&f.src.spr&&f.src.spr.fx8&&f.src.spr.fi&&f.src.spr.fi.naturalWidth){ // v16-95: Grigore's own rock wall (8 frames) rolls with the quake front
      const d=f.src.spr,v=d.fx8,R=v.rows[0],c=Math.min(7,Math.floor(k*8)),kk=(FY1-FY0)*.85/R[2];g.globalAlpha=k>.9?(1-k)*10:1;
      g.drawImage(d.fi,c*v.cw,R[0],v.cw,R[1],f.fx-v.uw*.55*kk,fy(.58)-R[3]*kk,v.uw*kk,R[2]*kk);}
    else if(f.type==='quake'&&fxOK('quake')&&f.fx!==undefined){const im=FXIM.quake,h=(FY1-FY0)*.62+40*S,w=h*im.naturalWidth/im.naturalHeight;g.globalAlpha=k<.85?1:1-(k-.85)/.15;
      g.drawImage(im,f.fx-w,FY1+18*S-h,w,h);g.globalAlpha*=.5;g.drawImage(im,f.fx-w*1.7,FY1+18*S-h*.8,w*.8,h*.8);}
    else if(f.type==='coil'&&f.src&&f.src.spr&&f.src.spr.fx8&&f.src.spr.fi&&f.src.spr.fi.naturalWidth){const d=f.src.spr,v=d.fx8,R=v.rows[0],kk=SPK*dsc(f.dd)*1.25,T=f.t,E=f.d-.45; // v16-109: Dr. Ohm's tower – appears (0-2), big burst (4), crackles at every zap (3/5 ↔ 2), dies out (5-7)
      const c=T<.3?Math.floor(T/.1):T<.48?4:T>E?Math.min(7,5+Math.floor((T-E)/.15)):(f.tick<.12?3:f.tick<.22?5:2);g.globalAlpha=T>f.d-.12?Math.max(0,(f.d-T)/.12):1;g.translate(f.x,fy(f.dd)+6*S);g.drawImage(d.fi,c*v.cw,R[0],v.cw,R[1],-v.ax*kk,-R[3]*kk,v.uw*kk,R[2]*kk);}
    else if(f.type==='coil'){const y=fy(f.dd),h=dsc(f.dd);g.globalAlpha=k>.9?(1-k)*10:1;g.fillStyle='#37474f';rr(g,f.x-12*h,y-10*h,24*h,10*h,3);g.fill();g.fillStyle='#ffca28';g.fillRect(f.x-12*h,y-6*h,24*h,3*h);
      g.fillStyle='#78909c';g.fillRect(f.x-3*h,y-60*h,6*h,52*h);g.strokeStyle='#b87333';g.lineWidth=2*h;for(let i=0;i<7;i++){g.beginPath();g.ellipse(f.x,y-14*h-i*6*h,7*h,2.2*h,0,0,TAU);g.stroke();}
      const gl=g.createRadialGradient(f.x,y-70*h,2,f.x,y-70*h,22*h);gl.addColorStop(0,'#ffffff');gl.addColorStop(.35,'#e040fb');gl.addColorStop(1,'rgba(224,64,251,0)');g.fillStyle=gl;circ(g,f.x,y-70*h,(18+Math.sin(f.t*30)*4)*h);}
    else if(f.type==='dust'){g.globalAlpha=1-k;g.fillStyle='rgba(150,120,90,.5)';ell(g,f.x,f.y,20+k*20,6);}
    g.restore();}}
function gearShape(r,col){g.fillStyle=col;g.beginPath();for(let i=0;i<20;i++){const a=i/20*TAU,rr2=i%2?r:r*1.28;g.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2);}g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.35)';circ(g,0,0,r*.4);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5;g.beginPath();g.arc(0,0,r*.75,0,TAU);g.stroke();}
function drawProj(t){for(const p of B.proj){const x=p.x,y=fy(p.d)-p.h;if(p.type==='arrow'){arrowDraw(p,x,y);continue;}g.save();g.translate(x,y);
  if(p.look==='wrench'){g.rotate(p.rot*1.2);g.fillStyle='#cfd8dc';rr(g,-10,-2,20,4,2);g.fill();circ(g,10,0,4.5);circ(g,-10,0,3.5);g.fillStyle='rgba(255,255,255,.25)';circ(g,0,0,12);}
  else if(p.look==='oil'){g.fillStyle='rgba(255,193,7,.35)';ell(g,-9,0,10,3.5);g.fillStyle='#e0a100';circ(g,0,0,6);g.fillStyle='#ffd54f';circ(g,-2,-2,2.4);}
  else if(p.type==='bolt'){g.rotate(p.rot);g.fillStyle='#b0bec5';g.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU;g.lineTo(Math.cos(a)*4.5,Math.sin(a)*4.5);}g.fill();g.fillStyle='#37474f';circ(g,0,0,1.8);}
  else if(p.type==='wrench'){g.rotate(p.rot*1.5);g.fillStyle='#cfd8dc';rr(g,-12,-2,24,4,2);g.fill();circ(g,12,0,5);circ(g,-12,0,4);g.fillStyle='rgba(255,255,255,.3)';circ(g,0,0,16);}
  else if(p.type==='paint'){g.fillStyle=p.col;circ(g,0,0,4.5);g.fillStyle='rgba(255,255,255,.6)';circ(g,-1.5,-1.5,1.5);}
  else if(p.type==='smoke'){g.fillStyle='rgba(60,60,60,.85)';circ(g,0,0,7);g.fillStyle='rgba(255,120,0,.6)';circ(g,0,0,3);}
  else if(p.type==='acid'){g.fillStyle='#33691e';circ(g,0,0,5.5);g.fillStyle='#76ff03';circ(g,0,0,4);g.fillStyle='rgba(255,255,255,.7)';circ(g,-1.5,-1.5,1.4);}
  else if(p.type==='wave'){g.strokeStyle='rgba(255,236,170,.9)';g.lineWidth=2.5;for(let k=0;k<3;k++){g.globalAlpha=1-k*.28;g.beginPath();g.arc(-k*7,0,6+k*3,-1,1);g.stroke();}g.globalAlpha=1;}
  else if(p.type==='fire'){const fg=g.createRadialGradient(0,0,1,0,0,9);fg.addColorStop(0,'#fff8e1');fg.addColorStop(.4,'#ffab00');fg.addColorStop(1,'rgba(255,40,0,0)');g.fillStyle=fg;circ(g,0,0,9);}
  else if(p.type==='bomb'){g.rotate(p.rot);g.fillStyle='#455a64';rr(g,-6,-9,12,18,4);g.fill();g.fillStyle='#e0457b';g.fillRect(-6,-3,12,5);g.fillStyle='#fff';g.fillRect(-2,-12,4,4);}
  g.restore();}}
function drawParts(){for(const p of B.parts){const a=Math.max(0,p.life/p.max);
  if(p.type==='smoke'){g.globalAlpha=Math.min(1,a*1.4);g.fillStyle=p.col;circ(g,p.x,p.y,p.r*(1.6-a*.6));}
  else if(p.type==='flame'){g.globalAlpha=a;g.fillStyle=p.col;circ(g,p.x,p.y,p.r*a);}
  else if(p.type==='gear'||p.type==='bolt'){g.globalAlpha=Math.min(1,a*2);g.save();g.translate(p.x,p.y);g.rotate(p.rot);if(p.type==='gear'){g.fillStyle=p.col;g.beginPath();for(let i=0;i<12;i++){const q=i/12*TAU,r=i%2?p.r:p.r*1.3;g.lineTo(Math.cos(q)*r,Math.sin(q)*r);}g.fill();}else{g.fillStyle=p.col;g.fillRect(-p.r,-p.r*.45,p.r*2,p.r*.9);}g.restore();}
  else{g.globalAlpha=a;g.fillStyle=p.col;g.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r);}}g.globalAlpha=1;}
function drawNums(){g.textAlign='center';g.lineJoin='round';for(const n0 of B.nums){const k=n0.t,y=n0.y-k*34,s=n0.big?1+Math.max(0,.3-k)*1.1:1+Math.max(0,.1-k)*3.5; /* v16-319: pop */const n=n0.crit&&k<.4?Object.assign({},n0,{x:n0.x+Math.sin(k*90)*3*S*Math.exp(-k*8)}):n0;g.globalAlpha=k<.7?1:1-(k-.7)/.3;
  if(n.dv!=null){const T=TE(),v=n.dv>=1e6?Math.floor(n.dv/1e6)+'M':n.dv>=1e4?Math.floor(n.dv/1e3)+'K':String(n.dv),hh=(n.crit?16:11.5)*s*S;if(T.numDraw&&T.numDraw(g,v,'dmg',n.x,y,hh,'center')){if(n.crit)T.numDraw(g,'C','dmg',n.x,y-hh*.95,hh*.8,'center');continue;}}
  g.font='900 '+Math.round((n.big?14:11)*s*S)+'px Game,system-ui';g.lineWidth=3.5;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(n.txt,n.x,y);g.fillStyle=n.col;g.fillText(n.txt,n.x,y);}g.globalAlpha=1;}
// v16-14: little status icons above the HP bar (buffs on mechanics, debuffs on monsters) – they blink in the last second
const STI_H=[['paura','paura','#ff9100'],['pshield','pshield','#69f0ae'],['buff','atk','#ff7043'],['aspd','aspd','#ffca28'],['critB','crit','#ff4081'],['defB','helm','#42a5f5'],['hot','heart','#66bb6a'],['taunt','horns','#e53935']];
const STI_M=[['mcrown','mcrown','#ffb300'],['abrk','abrk','#ff5252'],['gstun','gstun','#ffca28'],['nmark','nmark','#b388ff'],['vlock','vlock','#18ffff'],['cpaint','cpaint','#ff4fd8'],['shaunt','shaunt','#ff1744'],['adaze','adaze','#40c4ff'],['kshort','kshort','#40c4ff'],['rburn','rburn','#ff6d00'],['ice','snow','#80d8ff'],['stun','star','#fdd835'],['burn','flame','#ff6d00'],['slow','clock','#ba68c8'],['mark','scan','#26c6da'],['weak','skull','#9e9e9e']];
function statusIcons(u,x,y){const L=[];for(const [f,ic,col] of u.hero?STI_H:STI_M){const v=u[f]||0;if(v<=0)continue;if(f==='stun'&&(u.ice>0||u.gstun>0||u.adaze>0||u.kshort>0))continue;if(f==='burn'&&(u.mcrown>0||u.abrk>0||u.rburn>0))continue;if(f==='mark'&&u.nmark>0)continue;if(f==='weak'&&u.cpaint>0)continue;if(f==='slow'&&u.shaunt>0)continue;
    const left=f==='shield'?9:v;L.push([ic,col,left]);}
  if(!L.length)return;const sz=Math.round(13*S),gap=1.5*S,tw=L.length*sz+(L.length-1)*gap;let ix=x-tw/2;
  for(const [ic,col,left] of L){g.globalAlpha=left<1?.35+.65*Math.abs(Math.sin(B.real*10)):1;const mi=MST[ic]&&atl(MST[ic].ic);if(mi&&mi.naturalWidth)g.drawImage(mi,ix-sz*.15,y-sz*1.15,sz*1.3,sz*1.3);else g.drawImage(badgeCv(ic,col,32),ix,y-sz,sz,sz);ix+=sz+gap;}g.globalAlpha=1;}
function iceOverlay(u){const y=fy(u.d),hh=(u.H||40)*dsc(u.d)*1.1,w=Math.max(22,hh*.5);g.save();g.globalAlpha=.42*Math.min(1,u.ice*2);
  const gr=g.createLinearGradient(0,y-hh,0,y);gr.addColorStop(0,'rgba(225,245,255,.9)');gr.addColorStop(1,'rgba(64,196,255,.7)');g.fillStyle=gr;
  g.beginPath();g.moveTo(u.x-w,y);g.lineTo(u.x-w*1.05,y-hh*.55);g.lineTo(u.x-w*.45,y-hh*1.05);g.lineTo(u.x+w*.2,y-hh*.8);g.lineTo(u.x+w*.6,y-hh*1.1);g.lineTo(u.x+w*1.05,y-hh*.5);g.lineTo(u.x+w,y);g.closePath();g.fill();
  g.globalAlpha=.8*Math.min(1,u.ice*2);g.strokeStyle='#e1f5fe';g.lineWidth=1.5;g.stroke();g.restore();}
function bars(u){if(u.dead)return;const x=u.x,y=headY(u)-6,w=(u.boss?0:u.hero?34:28)*S;
  if(!u.hero&&u.ice>0)iceOverlay(u);
  const shb=w&&u.shield>0;statusIcons(u,x,w?y-(shb?8:3)*S:y+10*S);if(!w)return;
  g.fillStyle='rgba(0,0,0,.65)';rr(g,x-w/2-1,y-1,w+2,6,3);g.fill();g.fillStyle=u.hero?'#66bb6a':'#ef5350';rr(g,x-w/2,y,w*Math.max(0,u.hp/u.max),4,2);g.fill();
  if(shb){const sw=w*Math.min(1,u.shield/u.max),sy=y-6;g.fillStyle='rgba(0,0,0,.7)';rr(g,x-w/2-1,sy-1,w+2,6,3);g.fill();g.fillStyle='#4fc3f7';rr(g,x-w/2,sy,sw,4,2);g.fill();g.fillStyle='#e1f5fe';g.fillRect(x-w/2+1,sy+.6,Math.max(0,sw-2),1.2);} // v16-shbar (25 nov, Marius): SHIELD BAR above the HP bar – light blue, shrinks as the shield is hit
  if(u.hero){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-w/2,y+5,w,2.4);g.fillStyle=u.en>=100?'#ffd54a':'#ffb300aa';g.fillRect(x-w/2,y+5,w*u.en/100,2.4);
}}

// ---------------------------------------------------------------- HUD (canvas)
let HIT=[];
function btn(x,y,w,h,label,on,id,col){g.fillStyle=on?(col||'#ffb300'):'rgba(20,14,10,.78)';rr(g,x,y,w,h,10);g.fill();g.strokeStyle=on?'#fff3':'rgba(255,179,0,.55)';g.lineWidth=1.5;g.stroke();
  g.fillStyle=on?'#2a1000':'#ffd54a';g.font='900 '+Math.round(14*Math.min(1.2,S))+'px Game,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(label,x+w/2,y+h/2+1);g.textBaseline='alphabetic';HIT.push({x,y,w,h,id});}
// v16-49: battle buttons = Marius' pictures (img/ui3/b_*.webp); the old drawn buttons stay as fallback until they are loaded
const BIM={};['pause','x1','x15','x2','x3','aoff','aon'].forEach(k=>{const im=new Image();im.src='img/ui3/b_'+k+'.webp';BIM[k]=im;});
function ibtn(x,y,s,k,id){const im=BIM[k];if(!im||!im.complete||!im.naturalWidth)return false;g.drawImage(im,x,y,s,s*im.naturalHeight/im.naturalWidth);HIT.push({x,y,w:s,h:s,id});return true;}
function drawHUD(t){HIT=[];const top=10,bh=38;
  if(!ibtn(8,top-2,44,'pause','pause')){btn(10,top,44,bh,'',false,'pause');g.drawImage(badgeCv('pause','#ffb300',64),10+22-13,top+bh/2-13,26,26);}
  g.textAlign='center';const tt=B.tw&&B.tw.demo?B.stage.n:(B.wbB?(B.tw.rd?'SERVER RAID':B.tw.fg?'THE FORGE':'WORLD BOSS'):B.tw&&B.tw.dg?'DUNGEON':B.tw?'TOWER':sLabel(B.si))+' · '+B.stage.n.toUpperCase();let fs=Math.round(15*S);g.font='900 '+fs+'px Game,system-ui';while(fs>9&&g.measureText(tt).width>W-250){fs--;g.font='900 '+fs+'px Game,system-ui';}g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(tt,W/2,top+17);g.fillStyle='#ffe0b2';g.fillText(tt,W/2,top+17);
  const nw=B.wbB?0:B.stage.w.length;for(let i=0;i<nw;i++){const x=W/2+(i-(nw-1)/2)*22,y=top+33;const boss=B.stage.w[i].some(m=>MON[m].boss);g.fillStyle=i<B.wave?'#66bb6a':i===B.wave?'#ffb300':'rgba(255,255,255,.25)';
    if(boss){g.font='900 13px Game,system-ui';g.fillText('💀',x,y+5);}else{rr(g,x-7,y-3,14,7,3);g.fill();}}
  if(ibtn(W-104,top-2,44,B.spd===3?'x3':B.spd===2?'x2':B.spd===1.5?'x15':'x1','spd')){if(B.spd===1.5&&!(TE().spdX?TE().spdX():TE().spd2()))g.drawImage(badgeCv('lock','#8d6e63',64),W-104+32,top-6,16,16);}
  else{btn(W-112,top,48,bh,'×'+B.spd,B.spd>1,'spd');if(B.spd===1.5&&!(TE().spdX?TE().spdX():TE().spd2())){g.drawImage(badgeCv('lock','#8d6e63',64),W-112+36,top-4,16,16);}}
  if(!ibtn(W-54,top-2,44,B.auto?'aon':'aoff','auto'))btn(W-58,top,48,bh,'AUTO',B.auto,'auto','#66bb6a');
  if(B.wbB)wbHUD(t,top);
  else if(B.bossBar&&!B.bossBar.dead){const b=B.bossBar,bw=W*.8,x=W*.1,y=top+50;g.fillStyle='rgba(0,0,0,.75)';rr(g,x-2,y-2,bw+4,16,8);g.fill();
    const bg2=g.createLinearGradient(x,0,x+bw,0);bg2.addColorStop(0,'#b71c1c');bg2.addColorStop(1,b.enr?'#ff1744':'#ff6d00');g.fillStyle=bg2;rr(g,x,y,bw*Math.max(0,b.hp/b.max),12,6);g.fill();
    g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x,y+1,bw*Math.max(0,b.hp/b.max),3);
    g.font='900 '+Math.round(11*S)+'px Game,system-ui';g.fillStyle='#fff';g.textAlign='center';g.fillText('💀 '+b.name+(b.enr?' · ENRAGED':''),W/2,y+26);}
  // hero cards
  const n=B.heroes.length,pad=n>=6?-5:8,ed=n>=6?0:pad,cw=(W-ed*2-pad*(n-1))/n,ch=H-PANEL-14,y0=PANEL+4; // v16-379 (Marius: „lipite una de alta, destul de mari”): 6 cards touch each other
  const pg=g.createLinearGradient(0,PANEL-10,0,H);pg.addColorStop(0,'rgba(10,6,4,0)');pg.addColorStop(.18,'rgba(10,6,4,.88)');pg.addColorStop(1,'rgba(6,3,2,.97)');g.fillStyle=pg;g.fillRect(0,PANEL-10,W,H-PANEL+10);
  B.heroes.forEach((u,i)=>{const x=ed+i*(cw+pad),y=y0,ready=canCast(u);
    g.save();if(u.dead)g.globalAlpha=.45;
    if(!drawFCard(u,x,y,cw,ch,ready,t)){ // frame picture not loaded yet → old plain card
      g.fillStyle=u.look.gc;rr(g,x,y,cw,ch,10);g.fill();
      g.font='900 '+Math.round(Math.min(9.5,cw/7.2))+'px Game,system-ui';g.textAlign='center';g.fillStyle='#fff';g.fillText(u.h.n.slice(0,11),x+cw/2,y+ch-23);}
    g.restore();HIT.push({x,y,w:cw,h:ch,id:'card',u});});
}
// v16-17: battle cards use the grade frames (img/fr0-5, Marius' pictures). The frame is stretched only on a plain
// strip of its sides (FSTR, rows of the 220-px picture) so it gets as tall as the card without bending the corners.
const FRM=[0,1,2,3,4,5].map(i=>{const im=new Image();im.src='img/fr'+i+'.webp';return im;});
const FWIN=[[8.5,17.5,83,61.5],[8.5,17.5,83,61.5],[8.5,18,83,61],[15.5,17.5,69,55],[14.5,20.5,71,50],[17.8,21.5,64.4,46.5]]; // window % (same as the Team page)
const FPLT=[[81,11],[81,11],[81,11],[73.5,9.5],[74.5,9.5],[74.5,9]]; // bottom plate % (top, height)
const FSTR=[[62,78],[62,78],[62,78],[60,76],[58,74],[96,108]];
const FACE={m4_6:0.5,m4_7:0.5,m4_8:0.5,m4_9:0.5,m4_10:0.5,m5_7:0.55,m5_6:0.5,m5_4:0.55,m5_5:0.55,m5_3:0.5,m0_0:0.7,m0_1:0.64,m0_2:0.64,m0_3:0.68,m0_4:0.6,m0_5:0.66,m0_6:0.62,m0_7:0.58,m0_8:0.58,m0_9:0.55,m1_0:0.55,m1_1:0.62,m1_2:0.58,m1_3:0.66,m1_4:0.62,m1_5:0.58,m1_6:0.58,m1_7:0.62,m1_8:0.58,m2_0:0.64,m2_1:0.58,m2_2:0.58,m2_3:0.66,m2_4:0.62,m2_5:0.62,m2_6:0.62,m2_7:0.65,m3_0:0.6,m3_1:0.6,m3_2:0.65,m3_3:0.62,m3_4:0.62,m3_5:0.65,m3_6:0.65,m4_0:0.64,m4_1:0.52,m4_2:0.62,m4_3:0.6,m4_4:0.58,m4_5:0.66,m5_0:0.5,m5_1:0.62,m5_2:0.5}; // v16-40: where the face is in each portrait (0-1 of the width) → card window centred on it
function drawFCard0(u,x,y,cw,ch,ready,t,M){const h=u.h,i=h.crew?0:Math.min(5,h.gr|0),im=FRM[i];
  if(!im.complete||!im.naturalWidth)return false;
  const iw=im.naturalWidth,ih=im.naturalHeight;let s=cw/iw;if(ih*s>ch)s=ch/ih;
  const fw=iw*s,fx=x+(cw-fw)/2,ex=ch-ih*s,[a,b]=FSTR[i],mid=(b-a)*s+ex;
  const Y=sy=>sy<=a?y+sy*s:sy>=b?y+sy*s+ex:y+a*s+(sy-a)/(b-a)*mid;
  const F=FWIN[i],wx=fx+F[0]/100*fw,ww=F[2]/100*fw,wy=Y(F[1]/100*ih),wb=Y((F[1]+F[3])/100*ih),wh=wb-wy;
  const GR=TE().GRADES[h.crew?0:h.gr]||TE().GRADES[0];
  if(M){FCG={wx,wy,ww,wh,wb};if(M===2){const rb=Math.min(18,ww*.34);g.drawImage(roleBadgeCv(u.role),wx+1,wy+1,rb*1.25,rb*1.25);
    const P=FPLT[i],py=Y((P[0]+P[1]/2)/100*ih),st=h.crew?'CREW':SL(h);
    g.font='900 '+Math.max(7,Math.min(10,fw/7))+'px Game,system-ui';g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#000';g.strokeText(st,fx+fw/2,py+3.5);g.fillStyle=GR.c;g.fillText(st,fx+fw/2,py+3.5);return true;}
    if(M===3){g.save();g.shadowColor='#ffb300';g.shadowBlur=24;g.drawImage(im,0,0,iw,a,fx,y,fw,a*s);g.drawImage(im,0,a,iw,b-a,fx,y+a*s,fw,mid);g.drawImage(im,0,b,iw,ih-b,fx,y+a*s+mid,fw,(ih-b)*s);g.restore();return true;}}
  // frame: top · stretched strip · bottom (drawn first – its window is opaque · glows when the skill is ready)
  g.save();if(ready){const p=.5+.5*Math.sin(t*8);g.shadowColor='#ffb300';g.shadowBlur=12+p*12;}
  g.drawImage(im,0,0,iw,a,fx,y,fw,a*s);g.drawImage(im,0,a,iw,b-a,fx,y+a*s,fw,mid);g.drawImage(im,0,b,iw,ih-b,fx,y+a*s+mid,fw,(ih-b)*s);
  g.restore();
  // window: grade-coloured background + portrait (head at the top)
  g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();
  const bg=g.createLinearGradient(0,wy,0,wb);bg.addColorStop(0,GR.d);bg.addColorStop(1,'#07090c');g.fillStyle=bg;g.fillRect(wx,wy,ww,wh);
  const pc=portraitCv(h);if(pc){const K=(pc.naturalWidth||pc.width)/128,AH=wh-22,wide=ww>AH;let sw=clamp(128*ww/AH,78,128),sH=128,y0=0,dh=ww*128/sw;
    if(wide){sw=128;sH=Math.max(48,128*AH/ww);y0=clamp(.38*128-sH/2,0,128-sH);dh=AH;} // v16-40: wide card (few heroes) → show the face, not the top of the head
    const x0=clamp((FACE[h.id]||.6)*128-sw/2,0,128-sw);g.drawImage(pc,x0*K,y0*K,sw*K,sH*K,wx,wy,ww,dh);
    const sh=g.createLinearGradient(0,wy+dh-18,0,wy+dh);sh.addColorStop(0,'rgba(7,9,12,0)');sh.addColorStop(1,'rgba(7,9,12,1)');g.fillStyle=sh;g.fillRect(wx,wy+dh-18,ww,18);
    g.fillStyle='#07090c';g.fillRect(wx,wy+dh,ww,wh-dh+1);}
  // name (shrinks to fit) + HP + energy at the bottom of the window
  let fs=Math.min(10,cw/6.6);g.font='900 '+fs+'px Game,system-ui';const tw=g.measureText(h.n).width;if(tw>ww-4){fs*=(ww-4)/tw;g.font='900 '+fs+'px Game,system-ui';}
  g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#000';g.strokeText(h.n,wx+ww/2,wb-17);g.fillStyle='#fff';g.fillText(h.n,wx+ww/2,wb-17);
  if(M===1){g.restore();return true;}
  const bx=wx+3,bw=ww-6;
  g.fillStyle='rgba(0,0,0,.8)';g.fillRect(bx,wb-13,bw,5);g.fillStyle='#66bb6a';g.fillRect(bx,wb-13,bw*Math.max(0,u.hp/u.max),5);
  g.fillStyle='rgba(0,0,0,.8)';g.fillRect(bx,wb-7,bw,5);g.fillStyle=u.en>=100?'#ffd54a':'#ff9800';g.fillRect(bx,wb-7,bw*u.en/100,5);
  if(ready){g.fillStyle='rgba(255,179,0,'+(.18+.15*Math.sin(t*8))+')';g.fillRect(wx,wy,ww,wh);}
  g.restore();
  // role badge (top-left of the window) · +stars on the bottom plate
  const rb=Math.min(18,ww*.34);g.drawImage(roleBadgeCv(u.role),wx+1,wy+1,rb*1.25,rb*1.25);
  const P=FPLT[i],py=Y((P[0]+P[1]/2)/100*ih),st=h.crew?'CREW':SL(h);
  g.font='900 '+Math.max(7,Math.min(10,fw/7))+'px Game,system-ui';g.textAlign='center';g.lineWidth=2.5;g.strokeStyle='#000';g.strokeText(st,fx+fw/2,py+3.5);g.fillStyle=GR.c;g.fillText(st,fx+fw/2,py+3.5);
  if(ready){g.font='900 '+Math.round(cw/4.6)+'px Game,system-ui';g.lineWidth=3;g.strokeStyle='#000';g.strokeText('TAP!',x+cw/2,wy+wh*.42);g.fillStyle='#fff3c4';g.fillText('TAP!',x+cw/2,wy+wh*.42);}
  if(u.dead){g.globalAlpha=1;g.font='900 22px Game,system-ui';g.fillText('💀',x+cw/2,wy+wh*.42);}
  return true;}
// Card cache (test 3 dec 2026): the hero cards at the bottom barely change, but were fully redrawn every frame
// (frame 3×, portrait, gradients, name + stars with outline = ~15% of a budget phone's frame). Now the still parts are
// drawn once into small canvases (pixel-aligned, so they look the same) and only HP / energy / TAP! are drawn each frame.
let FCG=null;
function fcLayer(cw,ch,pd,X0,Y0,m,f){const c=document.createElement('canvas'),P=Math.ceil(pd*DPR);c.width=Math.ceil(cw*DPR)+2+2*P;c.height=Math.ceil(ch*DPR)+2+2*P;
  const x2=c.getContext('2d');x2.setTransform(DPR,0,0,DPR,m.e-(X0-P),m.f-(Y0-P));const g0=g;g=x2;try{f();}finally{g=g0;}c.P=P;return c;}
function drawFCard(u,x,y,cw,ch,ready,t){const h=u.h,im=FRM[h.crew?0:Math.min(5,h.gr|0)];
  if(!im.complete||!im.naturalWidth)return false;
  const m=g.getTransform?g.getTransform():null;
  if(window.__NOFC||!m||m.b||m.c||Math.abs(m.a-DPR)>1e-6||Math.abs(m.d-DPR)>1e-6)return drawFCard0(u,x,y,cw,ch,ready,t);
  const pc=portraitCv(h),fo=!document.fonts||document.fonts.check('900 10px Game'),X0=Math.floor(m.e+x*DPR),Y0=Math.floor(m.f+y*DPR);
  const key=[h.id,h.n,h.crew?'C':SL(h),h.gr,u.role,cw,ch,x,y,DPR,m.e,m.f,!!pc,fo,roleBadgeCv(u.role)===CLSI[u.role]].join('|');
  let C=u._fc;
  if(!C||C.key!==key){C=u._fc={key};
    C.a=fcLayer(cw,ch,0,X0,Y0,m,()=>drawFCard0(u,x,y,cw,ch,false,t,1));C.geo=FCG;
    C.b=fcLayer(cw,ch,0,X0,Y0,m,()=>drawFCard0(u,x,y,cw,ch,false,t,2));
    C.gl=null;}
  if(ready&&!C.gl)C.gl=fcLayer(cw,ch,30,X0,Y0,m,()=>drawFCard0(u,x,y,cw,ch,false,t,3));
  const G=C.geo,a0=g.globalAlpha;
  g.save();g.setTransform(1,0,0,1,0,0);
  if(ready){const p=.5+.5*Math.sin(t*8);g.globalAlpha=a0*(.45+.55*p);g.drawImage(C.gl,X0-C.gl.P,Y0-C.gl.P);g.globalAlpha=a0;}
  g.drawImage(C.a,X0,Y0);g.restore();
  const {wx,wy,ww,wh,wb}=G,bx=wx+3,bw=ww-6;
  g.fillStyle='rgba(0,0,0,.8)';g.fillRect(bx,wb-13,bw,5);g.fillStyle='#66bb6a';g.fillRect(bx,wb-13,bw*Math.max(0,u.hp/u.max),5);
  g.fillStyle='rgba(0,0,0,.8)';g.fillRect(bx,wb-7,bw,5);g.fillStyle=u.en>=100?'#ffd54a':'#ff9800';g.fillRect(bx,wb-7,bw*u.en/100,5);
  if(ready){g.fillStyle='rgba(255,179,0,'+(.18+.15*Math.sin(t*8))+')';g.fillRect(wx,wy,ww,wh);}
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(C.b,X0,Y0);g.restore();
  if(ready){g.font='900 '+Math.round(cw/4.6)+'px Game,system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.strokeText('TAP!',x+cw/2,wy+wh*.42);g.fillStyle='#fff3c4';g.fillText('TAP!',x+cw/2,wy+wh*.42);}
  if(u.dead){g.globalAlpha=1;g.font='900 22px Game,system-ui';g.fillText('💀',x+cw/2,wy+wh*.42);}
  return true;}
function drawBanner(t){const b=B.banner;if(!b)return;if(b.img){const im=fxImg(b.img);if(im.complete&&im.naturalWidth){const k=b.t,al=k<.12?k/.12:k>1.05?Math.max(0,(1.3-k)/.25):1,bw=Math.min(W*.98,520*S),bh=bw*im.naturalHeight/im.naturalWidth,sc=k<.18?1.35-.35*(k/.18):1+.03*Math.sin(k*18)*Math.max(0,1-k),y=H*.3; // v16-237: Marius's banner pictures
    g.save();g.globalAlpha=al;g.translate(W/2,y);g.scale(sc,sc);g.drawImage(im,-bw/2,-bh/2,bw,bh);g.restore();return;}}if(FX2&&b.u)return drawBanner2(t,b);const k=b.t,a=k<.15?k/.15:k>1.05?Math.max(0,(1.3-k)/.25):1;const y=H*.3;
  g.save();g.globalAlpha=a;const off=(1-Math.min(1,k/.18))*-W;
  const gr=g.createLinearGradient(0,y-34,0,y+34);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,b.boss?'rgba(120,0,0,.85)':'rgba(30,15,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,y-40,W,80);
  g.fillStyle=b.boss?'#ff1744':(b.u?b.u.look.gc:'#ffb300');g.fillRect(0,y-30,W,2);g.fillRect(0,y+28,W,2);
  if(b.u&&portraitCv(b.u.h)){const pc=portraitCv(b.u.h);g.save();g.translate(off,0);g.beginPath();g.arc(W*.2,y,30,0,TAU);g.clip();g.drawImage(pc,W*.2-32,y-32,64,64);g.restore();}
  g.font='900 '+Math.round(24*S)+'px Game,system-ui';g.textAlign=b.u?'left':'center';g.lineWidth=5;g.strokeStyle='#000';const tx=b.u?W*.2+44-off*.3:W/2;g.strokeText(b.name,tx,y+4);g.fillStyle=b.boss?'#ff8a80':'#ffe082';g.fillText(b.name,tx,y+4);
  if(b.u){g.font='800 '+Math.round(11*S)+'px Game,system-ui';g.fillStyle='#fff';g.fillText(b.u.h.n,tx,y+22);}
  g.restore();}
function drawBanner2(t,b){const k=b.t,a=k<.12?k/.12:k>1.05?Math.max(0,(1.3-k)/.25):1,y=H*.3,col=b.u.look.gc||'#ffb300',rc=ROLECOL[b.u.role]||col;
  const sl=Math.min(1,k/.16),ease=1-(1-sl)*(1-sl)*(1-sl),drift=(k-.16)*14;g.save();g.globalAlpha=a;
  // slanted band
  g.save();g.translate(W/2,y);g.rotate(-.12);const bw=W*1.5,bh=96*S;g.translate(-bw/2+(1-ease)*-W,0);
  const gr=g.createLinearGradient(0,-bh/2,0,bh/2);gr.addColorStop(0,'rgba(0,0,0,.0)');gr.addColorStop(.18,'rgba(12,6,2,.92)');gr.addColorStop(.82,'rgba(12,6,2,.92)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,-bh/2,bw,bh);
  g.fillStyle=rc;g.fillRect(0,-bh/2+8,bw,3);g.fillRect(0,bh/2-11,bw,3);
  g.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const ly=((i*37)%(bh-24))-bh/2+12,lx=((i*173+t*900)%(bw+200))-100;g.globalAlpha=a*.35;g.fillStyle=i%3?rc:'#fff';g.fillRect(bw-lx,ly,60+(i*29)%90,2);}
  g.globalCompositeOperation='source-over';g.restore();g.globalAlpha=a;
  // portrait with glow
  const pc=portraitCv(b.u.h),px=W*.2+(1-ease)*-W*.6+drift,py=y-6*S,pr=50*S;
  const gl=g.createRadialGradient(px,py,pr*.5,px,py,pr*1.6);gl.addColorStop(0,rc+'cc');gl.addColorStop(1,rc+'00');g.fillStyle=gl;g.beginPath();g.arc(px,py,pr*1.6,0,TAU);g.fill();
  if(pc){g.save();g.beginPath();g.arc(px,py,pr,0,TAU);g.clip();g.drawImage(pc,px-pr,py-pr,pr*2,pr*2);g.restore();}
  g.lineWidth=4;g.strokeStyle='#fff';g.beginPath();g.arc(px,py,pr,0,TAU);g.stroke();g.lineWidth=2;g.strokeStyle=rc;g.beginPath();g.arc(px,py,pr+4,0,TAU);g.stroke();
  // name
  const tx=px+pr+14*S+(1-ease)*W*.8;const fs=Math.round(Math.min(28*S,(W-tx-8)/Math.max(6,b.name.length)*1.75));g.font='italic 900 '+fs+'px Game,system-ui';g.textAlign='left';
  g.lineWidth=6;g.strokeStyle='#000';g.strokeText(b.name,tx,y+6);g.shadowColor=rc;g.shadowBlur=18;const ng=g.createLinearGradient(0,y-fs,0,y+6);ng.addColorStop(0,'#fffde7');ng.addColorStop(1,'#ffc400');g.fillStyle=ng;g.fillText(b.name,tx,y+6);g.shadowBlur=0;
  g.font='800 '+Math.round(12*S)+'px Game,system-ui';g.fillStyle='#fff';g.fillText(b.u.h.n,tx,y+26*S);
  g.restore();}
function drawCombo(){const c=B.combo;if(!c)return;const L=['','','DOUBLE KO!','TRIPLE KO!','QUAD KO!'],txt=L[c.n]||'MEGA KO ×'+c.n,k=c.t,s=k<.12?.6+k/.12*.6:1.2-Math.min(.2,(k-.12)*.6),a=k>1.1?Math.max(0,(1.4-k)/.3):1;
  g.save();g.globalAlpha=a;g.translate(W*.5,H*.4);g.rotate(-.06);g.scale(s,s);g.textAlign='center';g.font='900 italic '+Math.round(28*S)+'px Game,system-ui';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#2a0a00';g.strokeText(txt,0,0);
  const gr=g.createLinearGradient(0,-24,0,4);gr.addColorStop(0,'#fffde7');gr.addColorStop(1,c.n>=4?'#ff1744':c.n===3?'#ff6d00':'#ffc400');g.fillStyle=gr;g.fillText(txt,0,0);g.restore();}
function drawCenterText(t){let txt=null,sub=null;
  if(B.phase==='intro'){txt=B.phT<.8?'WAVE '+(B.wave+1)+'/'+B.stage.w.length:'FIGHT!';}
  else if(B.phase==='march'&&B.phT>.3){const boss=B.stage.w[B.wave].some(m=>MON[m].boss);txt=boss?'⚠ BOSS ⚠':'WAVE '+(B.wave+1)+'/'+B.stage.w.length;if(boss)sub=B.stage.w[B.wave].map(m=>MON[m]).find(m=>m.boss).n;}
  else if(B.phase==='win')txt='VICTORY!';else if(B.phase==='lose')txt='DEFEAT';
  if(!txt)return;const s=1+Math.max(0,.3-(B.phT%10))*1.2;g.save();g.translate(W/2,H*.27);g.scale(s,s);g.textAlign='center';g.font='900 '+Math.round(38*S)+'px Game,system-ui';g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#1a0800';g.strokeText(txt,0,0);
  const gr=g.createLinearGradient(0,-30,0,6);gr.addColorStop(0,'#fff8e1');gr.addColorStop(1,B.phase==='lose'||txt.includes('BOSS')?'#ff5252':'#ffa000');g.fillStyle=gr;g.fillText(txt,0,0);
  if(sub){g.font='900 '+Math.round(16*S)+'px Game,system-ui';g.lineWidth=4;g.strokeText(sub,0,26);g.fillStyle='#ffccbc';g.fillText(sub,0,26);}g.restore();}
function spdOK(v){const own=TE().spdX?TE().spdX():(TE().spd2()?3:0);if((v===2||v===3)&&own)return own; // v16-291: Silver / Gold Pass ×2 · Platinum / Diamond Pass ×3
 // v16-121: the pack gives ×3 (was ×2 – tester: too small next to the free ×1.5)
 if(v===1.5||v===2||v===3)return 1.5;return 1;}
function drawOffer(t){g.fillStyle='rgba(0,0,0,.78)';g.fillRect(0,0,W,H);HIT=[];const bw=Math.min(330,W*.86),bh2=300,x=W/2-bw/2,y=H*.22;
  const gr=g.createLinearGradient(0,y,0,y+bh2);gr.addColorStop(0,'#3a2410');gr.addColorStop(1,'#150c06');g.fillStyle=gr;rr(g,x,y,bw,bh2,18);g.fill();g.strokeStyle='#ffb300';g.lineWidth=2.5;g.stroke();
  g.drawImage(badgeCv('aspd','#ff6d00',96),W/2-36,y+16,72,72);g.textAlign='center';g.fillStyle='#ffe082';g.font='900 '+Math.round(22*Math.min(1.2,S))+'px Game,system-ui';g.fillText('BATTLE SPEED ×3',W/2,y+116);
  g.fillStyle='#e0c6ad';g.font='700 13px Game,system-ui';g.fillText('×1.5 is free for everyone.',W/2,y+142);g.fillText('×3 is a pack – yours forever, every chapter.',W/2,y+161);
  btn(x+20,y+182,bw-40,48,'€2.99'+' · UNLOCK ×3',true,'buy');btn(x+20,y+240,bw-40,40,'NO THANKS',false,'nobuy');
  if(window.SEC&&SEC.TEST_MODE){g.fillStyle='#9a8';g.font='700 10px Game,system-ui';g.fillText('TEST MODE (owner): tapping the price unlocks without payment',W/2,y+bh2+18);}}
function drawPause(){g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,0,W,H);g.textAlign='center';g.font='900 '+Math.round(30*S)+'px Game,system-ui';g.fillStyle='#ffe082';g.fillText('PAUSED',W/2,H*.36);
  HIT=[];const bw=Math.min(260,W*.7);btn(W/2-bw/2,H*.44,bw,52,'▶  RESUME',true,'resume');btn(W/2-bw/2,H*.44+66,bw,52,'🏳  RETREAT',false,'retreat');}

// ---------------------------------------------------------------- render
// v16-25: camera = screen shake + a short zoom "punch" on skills, boss hits and multi-KOs (more dynamic battles)
function camT(){const z=1+(B.zoom||0);g.setTransform(DPR*z,0,0,DPR*z,DPR*(W/2*(1-z)+(B.sx||0)*z),DPR*(H*.55*(1-z)+(B.sy||0)*z));}
function punch(z){if(!B.sim)B.zoom=Math.max(B.zoom||0,z);}
function render(){const t=B.real;tintN=0;g.setTransform(DPR,0,0,DPR,0,0);
  let sx=0,sy=0;if(B.shake>0){sx=rnd(-1,1)*B.shake;sy=rnd(-1,1)*B.shake*.6;}
  B.sx=sx;B.sy=sy;if(sx||sy){g.fillStyle='#000';g.fillRect(0,0,W,H);}g.save();camT();
  drawBG(t);drawTele(t);drawGroundFx();if(ULT2&&!LOWRES){WPASS=1;drawFx(t,1);WPASS=0;}drawFx2(true);
  const all=[...B.heroes,...B.mons].sort((a,b)=>a.d-b.d||(a.dead?-1:1));
  for(const u of all){u.sx=u.x;u.sy=fy(u.d)-(u.lift||0);u.sc=dsc(u.d)*(u.hero?HSK3():u.boss?bossK(u):1.22);if(u.hero)drawReady(g,u,B.t);drawUnit(g,u,B.t);}
  for(const u of B.heroes)if(u.studioCast)studioEffects(g,u);
  for(const u of all)bars(u);
  drawProj(t);drawFx(t);drawParts();drawFx2(false);camT();drawNums();
  g.restore();
  drawAtmo(t);
  if(B.flash>0){g.fillStyle='rgba(255,240,200,'+B.flash*.6+')';g.fillRect(0,0,W,H);}
  drawHUD(t);drawBanner(t);drawCenterText(t);drawCombo();
  if(B.paused){if(B.offer)drawOffer(t);else drawPause();}}
// v16-492 (Marius 6 dec: „în battle mai trebuie câteva secunde să meargă fluid”): lupta nu pornește până nu sunt decodate planșele echipei
// (foaia veche sp_/fxs_ + a60/a60f) – max 6 s – apoi fiecare e desenată o dată (1 px) ca să urce pe placa video ÎNAINTE de primul cadru.
function holdSheets(){const L=[];for(const u of B.heroes||[]){const d=u.spr;if(!d)continue;if(studioFrames[d.id]){L.push([studioLoad(d.id),'body']);continue;}L.push([d,'im']);if(d.fx8)L.push([d,'fi']);let lo=false;try{lo=LOWRES;}catch(e){}
  if(A60[d.id]&&!lo){const o=A60I[d.id];if(!o)a60(d.id);const o2=A60I[d.id];if(o2){if(o2.si){if(o2.states)L.push([o2,"body"]);for(const st of o2.states||A60ST)L.push([o2.si,st]);}else L.push([o2,'im']);L.push([o2,'fi']);}}
  if(MYFX[d.id])for(const k of MYFX[d.id])L.push([ATL,k]);if(LEGFX[d.id])L.push([ATL,'lfx_'+d.id]);if(WIDE60[d.id]&&!lo&&WIDE60I[d.id])L.push([WIDE60I[d.id],'b']);}
  const seen={};for(const m of B.mons||[]){const M=MON[m.t];if(!M||!M.sp||seen[M.sp])continue;seen[M.sp]=1;const d=MSPR[M.sp];if(d&&d.im)L.push([d,'im']);
    for(const id of[M.sp,M.sp+'_16']){const o=MON60I[id];holdV3(L,id);if(o){if(o.m)L.push([o,'im']);if(o.x)L.push([o,'xi']);}}if(d&&d.n16&&d.n16.im)L.push([d.n16,'im']);}
  // v16-511: the monsters of the NEXT waves and the VICTORY / DEFEAT pictures are prepared during LOADING too (before, they popped in mid-fight / at the end)
  try{for(const w of (B.stage&&B.stage.w)||[])for(const t of w){const M=MON[t];if(!M||!M.sp||seen[M.sp])continue;seen[M.sp]=1;const d=msprLoad(M.sp);holdV3(L,M.sp);holdV3(L,M.sp+'_16');if(d&&d.im)L.push([d,'im']);if(d&&d.n16&&d.n16.im)L.push([d.n16,'im']);}}catch(e){}
  if(!holdSheets.end){holdSheets.end=['ui2/victory','ui2/defeat','ui9/essence','ui9/gparts','ui8/btn_blue_s','ui2/i_star1','ui2/i_forge'].map(n=>{const i=new Image();i.src='img/'+n+'.webp';if(i.decode)i.decode().catch(()=>{});return i;});}
  return L.filter(([o,k])=>o&&o[k]!==undefined&&!o[k+'bad']);}
function holdWatch(now){if(!B.holdList||now-B.holdListAt>=100){B.holdList=holdSheets();B.holdListAt=now;}return B.holdList;}
function holdOK(now){if(!B||!B.heroes)return true;for(const [o,k] of (now===undefined?holdSheets():holdWatch(now))){const v=o[k];if(!(v&&v.complete&&v.naturalWidth))return false;}return true;}
function holdWarm(e){try{const v=e[0][e[1]];g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.02;g.drawImage(v,0,0,8,8,0,0,1,1);g.restore();}catch(x){}} // o planșă pe cadru (urcă pe placa video fără un cadru lung)
const LDI={};setTimeout(()=>{if(!LDI.im)bmpLoad(LDI,'im','img/ui9/battle_loading.webp');},2500); // v16-494: poza #LD1 a lui Marius, pregătită din timp
function holdDraw(now){if(!LDI.im)bmpLoad(LDI,'im','img/ui9/battle_loading.webp');const L=holdWatch(now);let n=0;for(const [o,k] of L){const v=o[k];if(v&&v.complete&&v.naturalWidth)n++;}const W=g.canvas.width,H=g.canvas.height,f=B.holdW?1:L.length?n/L.length:1;
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#0b0d12';g.fillRect(0,0,W,H);const im=LDI.im;
  if(im&&im.complete&&im.naturalWidth){let sc=W/im.naturalWidth;if(im.naturalHeight*sc>H*.95)sc=Math.max(sc,H/im.naturalHeight); /* telefon îngust: toată poza pe lățime, sus; jos rămâne loc pentru LOADING */
    const iw=im.naturalWidth*sc,ih=im.naturalHeight*sc,iy=Math.max(0,Math.min((H-ih)*.3,H*.82-ih));g.drawImage(im,(W-iw)/2,iy,iw,ih);
    const gr=g.createLinearGradient(0,iy+ih*.8,0,iy+ih);gr.addColorStop(0,'#0b0d1200');gr.addColorStop(1,'#0b0d12');g.fillStyle=gr;g.fillRect(0,iy+ih*.8,W,ih*.2+1);if(iy>0){const g2=g.createLinearGradient(0,iy,0,iy+ih*.08);g2.addColorStop(0,'#0b0d12');g2.addColorStop(1,'#0b0d1200');g.fillStyle=g2;g.fillRect(0,iy,W,ih*.08);}}
  const bw=W*.62,bx=(W-bw)/2,by=H*.885,bh=Math.max(6,H*.009);g.textAlign='center';g.font='900 '+Math.round(H*.026)+'px Game,system-ui';g.lineWidth=Math.max(3,H*.004);g.strokeStyle='#000c';
  const tx='LOADING'+'...'.slice(0,1+Math.floor(now/350)%3);g.strokeText(tx,W/2,H*.87);g.fillStyle='#ffd54a';g.fillText(tx,W/2,H*.87);
  g.fillStyle='#000a';g.fillRect(bx-2,by-2,bw+4,bh+4);g.fillStyle='#ffffff22';g.fillRect(bx,by,bw,bh);g.fillStyle='#ffb020';g.fillRect(bx,by,bw*f,bh);g.restore();}
// Track the next frame deadline, not a minimum gap measured from the last callback.
 // At 90 Hz a minimum gap skips every other refresh (45 FPS); carry the fractional phase instead.
const DRAW_STEP=1000/60;
function loop(now){if(!running)return;raf=requestAnimationFrame(loop);
  if(now<drawAt-1||now-lastT<4)return;
  drawAt=now-drawAt>DRAW_STEP*2?now+DRAW_STEP:drawAt+DRAW_STEP;
  const raw=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(B.hold){if(!B.holdW&&(now-B.hold>1000&&holdOK(now)||now-B.hold>6000))B.holdW=holdSheets().filter(([o,k])=>o[k]&&o[k].naturalWidth); /* v16-492: LOADING până sunt gata planșele echipei */
    if(B.holdW&&!B.holdW.length){B.hold=0;B.holdW=null;B.holdList=null;lastT=performance.now();}else{if(B.holdW)holdWarm(B.holdW.shift());holdDraw(now);return;}}
  if(!B.paused){B.real+=raw;B.shake=Math.max(0,B.shake-raw*40);if(B.zoom)B.zoom=Math.max(0,B.zoom-raw*(B.zoom*5+.02));if(B.combo){B.combo.t+=raw;if(B.combo.t>1.4)B.combo=null;}B.flash=Math.max(0,B.flash-raw*2.2);
    let ts=B.spd;if(B.slowT>0)B.slowT-=raw; // v16-107: no more slow motion on skills (Marius: 'freeze' at ultimates)
     // v16-41: skills in slow motion (same at ×1, ×1.5, ×2) so you can see themif(B.hs>0){B.hs-=raw;ts*=.06;}
    let left=raw*ts;while(left>0){const s=Math.min(1/60,left);step(s);left-=s;}}
  const t0=performance.now();render();
  // v16-25: the old check counted loading hiccups at the start and re-made the canvas in the middle of the fight → the screen "tore".
  // Now: the first 2 s are ignored (on phones the drawing happens on the graphics chip, so the frame time must count too), and lower quality starts at the next wave change (hidden by the march) or next battle.
  if(B.real>2){B.perf.push(Math.max(performance.now()-t0,raw*1000));if(B.perf.length>120){const a=B.perf.reduce((x,y)=>x+y,0)/B.perf.length;B.perf=[];if(a>30&&window.GFX&&GFX.auto&&(HD||LOWRES2)&&++GDN===3)GFX.down();if(a>30&&!B.lowRes&&!LOWRES){LOWRES=true;try{sessionStorage.setItem('te_lowres','1');}catch(e){}}else if(a>40&&B.lowRes&&!LOWRES2){LOWRES2=true;try{sessionStorage.setItem('te_lowres2','1');}catch(e){}}}}
  if(LOWRES&&!HD&&!B.lowRes&&B.phase==='march'&&B.phT<.2){B.lowRes=true;bsize(true);}
  // v16-153 (perf): still slow (>40 ms a frame; Google counts frames under 20 FPS as slow) → one more step down at the next march
  if(LOWRES2&&!HD&&B.lowRes&&!B.lowRes2&&B.phase==='march'&&B.phT<.2){B.lowRes2=true;bsize(true);}}
cv.addEventListener('pointerdown',e=>{if(!B)return;const R=cv.getBoundingClientRect(),x=(e.clientX-R.left)*W/(R.width||W),y=(e.clientY-R.top)*H/(R.height||H),P=6;for(const h of HIT){if(x>=h.x-P&&x<=h.x+h.w+P&&y>=h.y-P&&y<=h.y+h.h+P){
  if(h.id==='pause'){B.paused=true;}else if(h.id==='resume'){B.paused=false;lastT=performance.now();}else if(h.id==='retreat'){B.paused=false;B.res=1;finish(false,true);}
  else if(h.id==='spd'){const sx=TE().spdX?TE().spdX():(TE().spd2()?3:0);if(B.spd===1)B.spd=1.5;else if(B.spd===1.5){if(sx)B.spd=sx;else{B.spd=1;TE().toast('⏩ Battle Speed ×2: Silver or Gold Pass · ×3: Platinum or Diamond Pass (Shop → VIP PASS)',3800);}}else B.spd=1;TE().G.cp.spd=B.spd;}
  else if(h.id==='buy'){if(B.buying)return;B.buying=1;const T=TE(); // v16-75: real payment (before: unlocked for free!)
    SEC.buy('spd2').then(ok=>{B.buying=0;if(!ok)return;T.PK.spd2=true;T.savePacks();B.spd=3;T.G.cp.spd=3;B.offer=false;B.paused=false;lastT=performance.now();T.toast('⏩ Battle Speed ×3 unlocked forever!',3000);});}
  else if(h.id==='nobuy'){B.offer=false;B.paused=false;B.spd=1;TE().G.cp.spd=1;lastT=performance.now();}else if(h.id==='auto'){B.auto=!B.auto;TE().G.cp.auto=B.auto;}
  else if(h.id==='card'&&!B.paused){if(canCast(h.u))cast(h.u);else if(!h.u.dead&&B.phase==='fight')tapHint(1);}
  return;}}
  if(!B.paused&&!B.res)tapHint(0);});
// v16-3: testers thought they had to tap to attack – explain that fights are automatic
let hintT=0;function tapHint(card){const n=performance.now();if(n-hintT<3500)return;hintT=n;
  TE().toast(card?'⚡ Skill charging – tap the card when it shows TAP!':'⚔️ Your heroes attack on their own · tap a card when it shows TAP! to use its skill',3200);}
let LOWRES=!!(window.GFX&&GFX.low);try{LOWRES=LOWRES||sessionStorage.getItem('te_lowres')==='1';}catch(e){} // v16-262: LOW graphics = light battles from the start
let GDN=0; // v16-262: 3 slow checks (~6 s of lag) on AUTO-HD / already-lightest → AUTO goes one step down for the next start
let LOWRES2=false;try{LOWRES2=sessionStorage.getItem('te_lowres2')==='1';}catch(e){}
let rzT=0;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(running&&innerWidth>50&&innerHeight>50)bsize();},180);});
document.addEventListener('visibilitychange',()=>{if(document.hidden||!running)return;lastT=performance.now();setTimeout(()=>{if(running&&innerWidth>50&&innerHeight>50)bsize();},300);}); // v16-206: back from the background

// ---------------------------------------------------------------- results
const ANX={id:0,n:0};
// v16-350 (Marius 26 nov): BATTLE STATS after every battle – who did what (damage dealt, damage taken, heals, shields)
function bStats(L,labels){L=L||(B&&B.heroes||[]).filter(u=>u.hero);if(!L.length)return;const T=TE(),f=n=>T.nf(Math.round(n||0));
  const k=[['bsD','DAMAGE','#ff9100'],['bsT','TAKEN','#ff5252'],['bsH','HEALED','#69f0ae'],['bsS','SHIELDS','#40c4ff']],mx={};
  k.forEach(([q])=>mx[q]=Math.max(1,...L.map(u=>u[q]||0)));const k2=k.filter(([q])=>q!=='bsS'||L.some(u=>(u[q]||0)>0)); // no SHIELDS row when nobody gave shields (Arena log has none)
  const sides=[...new Set(L.map(u=>u.side||0))];
  const block=sd=>{const H=L.filter(u=>(u.side||0)===sd),tot=H.reduce((a,u)=>a+(u.bsD||0),0)||1,mvp=H.slice().sort((a,b)=>(b.bsD||0)-(a.bsD||0))[0];
    return (labels?`<div class="bsS">${labels[sd]||''}</div>`:'')+H.map(u=>{const br=u.br||bRoleOf(u.h);return `<div class="bsR${u.dead?' ko':''}"><img src="${portraitURL(u.h)}" style="border-color:${gcol(u.h)}"><div class="bsI"><b style="color:${gcol(u.h)}">${u.h.n}${u===mvp&&(u.bsD||0)>0?' <em>MVP</em>':''}${u.dead?' <i>K.O.</i>':''}</b><small>${br?BROLE[br].n:''} · ${Math.round((u.bsD||0)/tot*100)}% of team damage</small>`+
    k2.map(([q,n,c])=>`<div class="bsB"><span>${n}</span><div><i style="width:${Math.round((u[q]||0)/mx[q]*100)}%;background:${c}"></i></div><b>${f(u[q])}</b></div>`).join('')+`</div></div>`;}).join('');};
  let o=document.getElementById('bsOv');if(!o){o=document.createElement('div');o.id='bsOv';document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.bsX'))o.classList.remove('open');});}
  o.innerHTML=`<div class="bsBox"><div class="bsH">BATTLE STATS</div>${sides.map(block).join('')}<button class="bsX">CLOSE</button></div>`;o.classList.add('open');}
// v16-351: ARENA (online.js) – stats from the server fight log: e={a:attacker,h:[[target,dmg(<0 = heal),col,ko]]}
function bStatsLog(r){try{const HB=TE().HB||{},U=[...r.ta.map(u=>({...u,side:0})),...r.td.map(u=>({...u,side:1}))].map(u=>({h:HB[u.id]||{id:u.id,n:u.n||'?',gr:u.gr||0,sp:u.role},side:u.side,bsD:0,bsT:0,bsH:0,bsS:0,dead:false}));
  r.log.forEach(e=>{const a=U[e.a];(e.h||[]).forEach(h=>{const t=U[h[0]];if(!t)return;if(h[1]<0){if(a)a.bsH+=-h[1];}else{t.bsT+=h[1];if(a&&a.side!==t.side)a.bsD+=h[1];}if(h[3])t.dead=true;});});
  bStats(U,['YOUR TEAM','RIVAL']);}catch(e){console.warn(e);}}
window.TE_BSTATS_LOG=bStatsLog;
window.TE_BSTATS=bStats;
function bsBtn(){const b=document.getElementById('cpRes');const o0=document.getElementById('bsBtn');if(o0)o0.remove();if(!b||!B||!B.heroes||!B.heroes.some(u=>(u.bsD||0)+(u.bsT||0)>0))return;const x=document.createElement('button');x.id='bsBtn';x.className='bsBtn';x.textContent='BATTLE STATS';x.onclick=e=>{e.stopPropagation();bStats();};b.appendChild(x);}
function finish(win,retreat){running=false;cancelAnimationFrame(raf);if(B.tw)return twFinish(win,retreat);const T=TE(),G=T.G,si=B.si,S0=STAGES[si];
  const P=CPX();if(!B.sim&&si===P.best){if(win)delete P.stuck;else if(!P.stuck||P.stuck.si!==si)P.stuck={si,t:Date.now()};}
  let html='';const lab=sLabel(si);
  if(win){const st=B.deaths===0?3:B.deaths<=2?2:1;const first=si>=P.best;const R=REWARDX(si);const tk=first?R.tk:0;
    if(first)P.best=si+1;P.stars[si]=Math.max(P.stars[si]||0,st);if(first&&!B.sim&&!B.tw&&window.SEC&&SEC.rcpt)SEC.rcpt({si,h:HM,ms:Date.now()-(B.w0||Date.now()),pw:B.pw0,sp:B.spd});
    const drops=[];const big=S0.boss||S0.mini;const n=first?(S0.boss?2:1):(big||Math.random()<.4?1:0);for(let k=0;k<n;k++)drops.push(dropItem(S0.oc,big));
    let sold=0;drops.forEach(d=>{if(d.sold){sold+=d.sold;G.gp=(G.gp||0)+d.sold;}});
    const gtk=first?R.gtk:0;if(gtk)GSD().tk+=gtk;
    const dmw=first?R.dm:0;if(dmw)G.dm=(G.dm||0)+dmw; // fara-garaje: no Crew Tickets (they became Recruit tickets in R.tk)
    const hk=HM?HARD_RW:1,ess=Math.round(T.ESS_U()*(first?(S0.boss?4:S0.mini?1.5:.5):.1)*hk),gpw=Math.round(T.GP_U()*(first?(S0.boss?3.75:S0.mini?2:1):.25)*hk);G.ess=(G.ess||0)+ess;G.gp=(G.gp||0)+gpw;if(window.EVT)EVT.q('win',1);if(window.TEQ)TEQ('win',1);
    T.save();if(tk)T.addTickets(tk,'Campaign '+lab);
    const chDone=first&&S0.boss&&S0.c<NCH-1;
    // v16-47: Marius' VICTORY page – stars on the emblem (missing ones greyed), rewards in the 4 slots
    const rws=[[T.ESI,'+'+T.nf(ess)],[T.GPI,'+'+T.nf(gpw)]];if(tk)rws.push([TKI,'+'+tk]);if(gtk)rws.push([GTKI,'+'+gtk]);if(dmw)rws.push([T.DMI,'+'+dmw]);
    html=`<div class="rsV"><img class="hi" src="img/ui2/victory.webp" alt="VICTORY">${[0,1,2].map(k=>k<st?'':`<i class="stx s${k}"></i>`).join('')}
      <div class="rsL">STAGE ${lab} · ${S0.n.toUpperCase()}<small>${first?'FIRST CLEAR REWARDS':'REPLAY REWARD'}</small></div>
      ${rws.slice(0,4).map((r,k)=>`<div class="rsS" style="left:${[10.7,31.3,51.6,72][k]}%">${r[0]}<b>${T.numH?T.numH(r[1],'gold',1.15):r[1]}</b></div>`).join('')}
      <div class="rsU">${rws.length>4?rws.slice(4).map(r=>r[0]+' '+r[1]).join(' · ')+' · ':''}${st<3?'⭐⭐⭐ = no mechanic knocked out':'Perfect! No mechanic was knocked out.'}</div></div>
      <div class="rsM">${chDone?`<div class="chUn">CHAPTER ${S0.c+1} CLEARED!<br><small>Chapter ${S0.c+2} · ${CHAP[S0.c+1].n} is now open</small></div>`:''}
      ${drops.length?`<div class="cpSec">${IMGI(itemIconURL('tool',4))} GEAR FOUND</div><div class="gDrop">${drops.map(d=>itemCard(d.it,`<i>${itemName(d.it)}</i>`)).join('')}</div>${sold?`<div class="sub">${drops.some(d=>d.auto)?'AUTO SALVAGE':'Bag full ('+GHARD_()+')'} – salvaged for ${GPN(sold)}</div>`:''}${bagOver()?`<div class="sub" style="color:#ff8a80">⚠ BAG ${GR().inv.length}/${GINV_()} – nothing is lost, but GEAR SUMMON is locked until you salvage</div>`:''}`:''}
      ${si<NST-1?'<div class="anx" data-a="atog"><span>⟳ AUTO NEXT</span><i id="anxC"></i><b id="anxS"></b></div>':''}
      <div class="cpRow">${si<NST-1?'<button class="cpGo" data-a="next">NEXT ▶</button>':''}<button class="cpGo alt" data-a="map">CAMPAIGN</button></div>${gtk?'<button class="cpGo alt" data-a="gsum">'+GTKI+' GEAR SUMMON</button>':''}${drops.length?'<button class="cpGo alt" data-a="gear">'+IMGI(glyphURL('bag','#ffd9b0'))+' EQUIP GEAR</button>':''}</div>`;}
  else{html=`<div class="rsD"><img class="hi" src="img/ui2/defeat.webp" alt="DEFEAT">${retreat?'<div class="rsR">RETREAT</div>':''}<div class="rsL">STAGE ${lab} · ${S0.n.toUpperCase()}<small>HOW TO GET STRONGER – tap one</small></div>
      <div class="rsDB b0" data-a="gear"><img src="img/ui2/i_forge.webp"><span><b>Equip & upgrade gear</b>works only in battles</span></div>
      <div class="rsDB b1" data-a="hsum">${TKI}<span><b>Summon more mechanics</b>higher color = much stronger · duplicates +1 star</span></div>
      <div class="rsDB b2" data-a="team"><img src="img/ui9/essence.webp"><span><b>Level up your heroes</b>Essence → LEVEL UP · Ascension every 20 levels</span></div>
      <button class="rsGo" data-a="retry">RETRY</button></div>
      <div class="rsM"><div class="cpRow"><button class="cpGo alt" data-a="team">${IMGI('img/ui2/i_star1.webp','1.3em','-.35em')} HEROES</button><button class="cpGo alt" data-a="map">CAMPAIGN</button></div></div>`;}
  $('cpResBox').classList.add('rsSk');
  $('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;
  // v16-25: AUTO NEXT – after a victory the next stage starts by itself after a 3 s countdown (same team). Stops on defeat, on any tap, or with the switch.
  clearInterval(ANX.id);const canAuto=win&&si<NST-1&&chOpen(STAGES[si+1].c);
  const anxShow=()=>{const on=G.cp.autoNext!==false,b=$('anxS'),c=$('anxC');if(!b)return;b.textContent=on?'ON':'OFF';b.parentNode.classList.toggle('on',on);c.textContent=on&&ANX.n>0?'next stage in '+ANX.n+'…':on?'':'tap to turn on';};
  const anxGo=()=>{clearInterval(ANX.id);ANX.n=0;if(!canAuto||G.cp.autoNext===false||window.__TUTON)return anxShow(); /* v16-72: no auto-next during the tutorial */ANX.n=3;anxShow();
    ANX.id=setInterval(()=>{if(!$('cpRes').classList.contains('open')){clearInterval(ANX.id);return;}{const bo=document.getElementById('bsOv');if(bo&&bo.classList.contains('open'))return;} /* v16-350: AUTO NEXT waits while BATTLE STATS is open */ANX.n--;anxShow();if(ANX.n<=0){clearInterval(ANX.id);
      $('cpRes').classList.remove('open');CPX().ch=STAGES[si+1].c;safeStart(si+1,teamHeroes());}},1000);};
  if(canAuto)anxGo();
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
    if(a==='atog'){G.cp.autoNext=G.cp.autoNext===false;T.save();anxGo();return;}
    clearInterval(ANX.id);ANX.n=0;$('cpRes').classList.remove('open');$('bt').classList.remove('open');
    if(a==='next'){if(si<NST-1&&chOpen(STAGES[si+1].c)){CPX().ch=STAGES[si+1].c;showMap();openCard(si+1);}else showMap();}else if(a==='retry'){safeStart(si,teamHeroes());}else if(a==='team'){showMap();openGear(null,si);}
    else if(a==='gear'){showMap();openGear();}else if(a==='gsum'){showMap();gsOpenSm();}else if(a==='hsum'){showMap();openGear(null,si);const T2=TE();if(T2.openSummon){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;T2.openSummon('m');}}else showMap();};}

// ---------------------------------------------------------------- campaign map (v16-203: 30 stages per chapter)
const PH=266+(SPC-1)*106; // 20 stages = 2280 px as before
const NODEX=j=>j===BOSS_J?50:(j%2?70:30)+(j%4===1?6:j%4===3?-6:0);
const NODEY=j=>PH-110-j*106-(j===BOSS_J?24:0);
const chOpen=c=>CPX().best>=c*SPC&&(!HM||TE().G.cp.best>=(c+1)*SPC);
function curCh(){const P=CPX();if(P.spc!==SPC){P.spc=SPC;P.ch=null;}let c=P.ch;if(c==null||c<0||c>=NCH||!chOpen(c)){c=Math.min(NCH-1,Math.floor(Math.min(P.best,NST-1)/SPC));while(c>0&&!chOpen(c))c--;}P.ch=c;return c;}
// v15: new map look (from the player's picture) – dirt ground, junkyard props cut from the picture, metal road, metal stage pads
const UIM={};function uim(n){if(UIM[n])return UIM[n];bmpLoad(UIM,n,'img/ui/'+n+'.webp');UIM[n].addEventListener('load',()=>{if(root.classList.contains('open')&&!$('bt').classList.contains('open')){clearTimeout(uim.t);uim.t=setTimeout(()=>drawPath(curCh()),60);}});return UIM[n];} // v16-511: decoded off the game thread (bmpLoad) – the CAMPAIGN map froze ~0.4 s drawing them the first time
const PROPS_L=['pr_crane','pr_cars','pr_redcar','pr_fence','pr_barrierL'],PROPS_R=['pr_shed','pr_barrels','pr_tires'];
['ground','pr_sign','pr_puddle','pr_tire1','pr_barrels2',...PROPS_L,...PROPS_R].forEach(uim);
const PSC={pr_fence:.8,pr_shed:.95};
function propDraw(x,name,side,y,k,flip){const im=uim(name);if(!im.complete||!im.naturalWidth)return;const sc=k*(PSC[name]||1),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
  // side: 'L' anchored to left edge, 'R' anchored to right edge (flip mirrors a left prop to the right and back)
  x.save();const W=x.canvas.width/x.getTransform().a;
  if(flip){x.translate(W,0);x.scale(-1,1);}
  const nat=(name.startsWith('pr_shed')||name.startsWith('pr_barrels')||name.startsWith('pr_tires'))?'R':'L';
  const px=nat==='L'?0:W-w;x.drawImage(im,px,y-h/2,w,h);x.restore();}
function zoneSign(x,cx,cy,k,txt,col){const im=uim('pr_sign');const w=272*k*1.05,h=195*k*1.05;if(im.complete&&im.naturalWidth)x.drawImage(im,cx-w/2,cy-h/2,w,h);
  const words=txt.toUpperCase().split(' ');let l1=txt.toUpperCase(),l2='';if(words.length>1){const m=Math.ceil(words.length/2);l1=words.slice(0,m).join(' ');l2=words.slice(m).join(' ')+' →';}else l1+=' →';
  x.save();x.translate(cx-w*.02,cy-h*.18);x.rotate(-.025);x.textAlign='center';x.textBaseline='middle';let fs=Math.min(19,w*.85/Math.max(5,Math.max(l1.length,l2.length))*1.7);x.font='900 '+fs+'px Game,system-ui';
  x.shadowColor=col;x.shadowBlur=10;x.fillStyle='#ffe9a8';x.strokeStyle='#4a2200';x.lineWidth=3;
  [[l1,l2?-fs*.58:0],[l2,fs*.62]].forEach(([t,dy])=>{if(!t)return;x.strokeText(t,0,dy);x.fillText(t,0,dy);});x.restore();}
function drawPath(c){const C=CHAP[c],cv2=$('cpPathCv'),w=cv2.clientWidth||Math.min(520,innerWidth),h=PH,d=Math.min(1.5,window.devicePixelRatio||1);cv2.parentNode.style.height=PH+'px';cv2.width=w*d;cv2.height=h*d;const x=cv2.getContext('2d');x.scale(d,d);
  const k=w/839,R=seeded(11+c*31);
  // ground (tile cut from the picture)
  const gi=uim('ground');if(gi.complete&&gi.naturalWidth){x.save();const pat=x.createPattern(gi,'repeat');const ts=.62;x.scale(ts,ts);x.fillStyle=pat;x.fillRect(0,0,w/ts,h/ts);x.restore();}else{x.fillStyle='#5b3f2c';x.fillRect(0,0,w,h);}
  // big soft light/dark patches, tyre tracks
  for(let i=0;i<26;i++){const px=R()*w,py=R()*h,r=60+R()*120,gr=x.createRadialGradient(px,py,0,px,py,r);const dk=R()<.6;gr.addColorStop(0,dk?'rgba(20,10,4,.28)':'rgba(255,200,150,.10)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(px-r,py-r,r*2,r*2);}
  x.strokeStyle='rgba(25,14,8,.30)';x.lineWidth=7;x.setLineDash([3,4]);for(let i=0;i<9;i++){const sx=R()*w,sy=R()*h,a=R()*Math.PI;x.beginPath();x.ellipse(sx,sy,90+R()*80,40+R()*40,a,0,Math.PI*(.6+R()*.6));x.stroke();x.beginPath();x.ellipse(sx+9,sy+5,90+R()*80,40+R()*40,a,0,Math.PI*.8);x.stroke();}x.setLineDash([]);
  // road (metal edge + dark asphalt + glowing yellow dashes)
  const pts=[];for(let j=0;j<SPC;j++)pts.push([NODEX(j)/100*w,NODEY(j)]);
  const road=()=>{x.beginPath();pts.forEach(([px,py],j)=>j?x.lineTo(px,py):x.moveTo(px,py));};
  x.lineJoin='round';x.lineCap='round';
  road();x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=34;x.save();x.translate(3,6);x.stroke();x.restore();
  road();x.strokeStyle='#7c838c';x.lineWidth=30;x.stroke();road();x.strokeStyle='#2b2f35';x.lineWidth=26;x.stroke();road();x.strokeStyle='#17191c';x.lineWidth=20;x.stroke();
  road();x.setLineDash([9,9]);x.strokeStyle='#ffb300';x.shadowColor='#ff8f00';x.shadowBlur=8;x.lineWidth=3;x.stroke();x.setLineDash([]);x.shadowBlur=0;
  // small scattered things
  for(let i=0;i<16;i++){const px=R()*w,py=60+R()*(h-120);let near=false;for(const [nx,ny] of pts)if(Math.hypot(nx-px,ny-py)<70)near=true;if(near)continue;
    const n=R()<.5?'pr_puddle':R()<.6?'pr_tire1':'pr_barrels2',im=uim(n);if(!im.complete||!im.naturalWidth)continue;const sc=k*(n==='pr_barrels2'?.7:.9),iw=im.naturalWidth*sc,ih=im.naturalHeight*sc;x.drawImage(im,px-iw/2,py-ih/2,iw,ih);}
  // props: on the side opposite each stage pad
  let li=Math.floor(R()*9),ri=Math.floor(R()*9);
  for(let j=SPC-1;j>=0;j--){const left=NODEX(j)<50,py=NODEY(j)+(R()-.5)*30;if(ZS(ZOF(j))===j)continue;
    if(left){const useR=R()<.62;if(useR)propDraw(x,PROPS_R[(ri++)%PROPS_R.length],'R',py,k,false);else propDraw(x,PROPS_L[(li++)%PROPS_L.length],'L',py,k,true);}
    else{const useL=R()<.62;if(useL)propDraw(x,PROPS_L[(li++)%PROPS_L.length],'L',py,k,false);else propDraw(x,PROPS_R[(ri++)%PROPS_R.length],'R',py,k,true);}}
  // zone colours (each world / act gets its own colour over the same junkyard look)
  for(let z=0;z<4;z++){const P=BIO[C.bios[z]],y1=z===0?h:NODEY(ZS(z))+53,y0=z===3?0:NODEY(ZS(z+1))+53;
    x.save();x.beginPath();x.rect(0,y0,w,y1-y0);x.clip();
    const base=C.bios[z]===0;if(!base){x.globalCompositeOperation='color';x.globalAlpha=.42;x.fillStyle=P.ga;x.fillRect(0,y0,w,y1-y0);}
    if(P.night){x.globalCompositeOperation='multiply';x.globalAlpha=.55;x.fillStyle='#4a5a8a';x.fillRect(0,y0,w,y1-y0);}
    x.globalCompositeOperation='source-over';x.globalAlpha=1;const R2=seeded(3+z*17+c*7);
    if(P.snow){x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<70;i++)ell(x,R2()*w,y0+R2()*(y1-y0),4+R2()*16,2+R2()*5);}
    if(P.acid){for(let i=0;i<10;i++){const px=R2()*w,py=y0+R2()*(y1-y0),gr=x.createRadialGradient(px,py,0,px,py,26);gr.addColorStop(0,'rgba(170,255,40,.55)');gr.addColorStop(1,'rgba(118,255,3,0)');x.fillStyle=gr;ell(x,px,py,30,12);}}
    if(P.neon){for(let i=0;i<14;i++){x.shadowColor=x.fillStyle=['#ff4fd8','#00e5ff','#ffea00'][i%3];x.shadowBlur=10;x.fillRect(R2()*w,y0+R2()*(y1-y0),16+R2()*26,3);}x.shadowBlur=0;}
    if(P.lava){for(let i=0;i<8;i++){const px=R2()*w,py=y0+R2()*(y1-y0);let near=false;for(const [nx,ny] of pts)if(Math.hypot(nx-px,ny-py)<60)near=true;if(near)continue;const rx=16+R2()*22,ry=rx*.42;
      x.fillStyle='#1a0a05';ell(x,px,py,rx+5,ry+4);const gr=x.createRadialGradient(px,py,0,px,py,rx);gr.addColorStop(0,'#fff176');gr.addColorStop(.35,'#ff9100');gr.addColorStop(1,'#bf360c');x.fillStyle=gr;x.shadowColor='#ff3d00';x.shadowBlur=14;ell(x,px,py,rx,ry);x.shadowBlur=0;}}
    if(P.ash||P.smog){x.fillStyle='rgba(200,200,200,.10)';for(let i=0;i<6;i++)ell(x,R2()*w,y0+R2()*(y1-y0),70,26);}
    x.restore();
    // zone sign (like "RUSTY JUNKYARD →" in the picture)
    const j0=ZS(z),left=NODEX(j0)<50;zoneSign(x,left?w*.75:w*.25,NODEY(j0)+(j0===0?60:6),k,C.zones[z],C.col);}
  // vignette at the sides
  const vg=x.createLinearGradient(0,0,w,0);vg.addColorStop(0,'rgba(0,0,0,.35)');vg.addColorStop(.12,'rgba(0,0,0,0)');vg.addColorStop(.88,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=vg;x.fillRect(0,0,w,h);}
// v16-512 (Marius 7 dec: „am deschis The Forge, DUREAZĂ”): showMap() pornea IMEDIAT descărcarea + decodarea planșelor de luptă ale echipei
// (~3 MB: sp_/fxs_/ult/a60) – și la HUB / FORGE / DUNGEONS, unde nu e nicio luptă → pozele paginii deschise stăteau la coadă după ele.
// Acum: abia după 1,6 s, doar dacă nicio pagină nu se mai încarcă (.pgWait), câte un erou la 350 ms. Lupta are oricum LOADING-ul ei (v16-492).
let spPreT=0;function spPreload(){clearTimeout(spPreT);let q=null;const step=()=>{if(!root.classList.contains('open'))return;if(document.querySelector('.pgWait')){spPreT=setTimeout(step,500);return;}
  if(!q){try{q=teamHeroes().map(sprOf).filter(Boolean);}catch(e){q=[];}}const d=q.shift();if(!d)return;try{sprLoad(d);}catch(e){}spPreT=setTimeout(step,350);};spPreT=setTimeout(step,1600);}
function showMap(){const T=TE(),G=T.G;GR();spPreload(); // v16-27: get the team's animations ready before the fight (only those, not all) · v16-512: deferred
$('cpTk').innerHTML=TKI+' '+G.h.tk;const c=curCh(),C=CHAP[c];
  const PX=CPX();
  $('cpT1').innerHTML=IMGI(glyphURL('swords','#ffcc80'),'1em','-.12em')+(HM?' HARD':' CAMPAIGN');$('cpT2').textContent='CHAPTER '+(c+1)+' OF '+NCH;
  const done=Math.max(0,Math.min(SPC,PX.best-c*SPC));let stc=0;for(let j=0;j<SPC;j++)stc+=PX.stars[c*SPC+j]||0;
  $('cpChN').innerHTML=`<b style="color:${HM?'#ff5252':C.col}">${HM?'HARD · ':''}${C.n}</b><small>${done}/${SPC} stages · ${stc}/${SPC*3} ⭐</small>`;
  hmBtn();root.classList.toggle('hm',!!HM);
  $('cpPrev').classList.toggle('off',c===0);$('cpNext').classList.toggle('off',c>=NCH-1||!chOpen(c+1));$('cpNext').innerHTML=c<NCH-1&&!chOpen(c+1)?IMGI(glyphURL('lock','#ffd54a'),'.8em','-.05em'):'›';
  cbgPre(Math.min(PX.best,NST-1));cbgPre(c*SPC);
  const P=$('cpPath');P.querySelectorAll('.node').forEach(n=>n.remove());drawPath(c);
  for(let j=0;j<SPC;j++){const i=c*SPC+j,s=STAGES[i];const d=document.createElement('div');const lock=i>PX.best,cur=i===PX.best;d.className='node'+(s.boss?' boss':s.mini?' mini':'')+(lock?' lock':'')+(cur?' cur':'');
    d.style.left=NODEX(j)+'%';d.style.top=NODEY(j)+'px';
    d.innerHTML=`<img class="pad" src="img/ui/${cur?'node_gold':'node_gray'}.webp">`+(s.boss?`<img class="ic" src="${glyphURL('skull','#ffe0d0')}">`:s.mini?`<img class="ic" src="${glyphURL('horns','#ffe0b2')}">`:`<b class="no">${j+1}</b>`)+`<span class="nm">${s.n}</span>`+(PX.stars[i]?`<span class="st">${[0,1,2].map(q=>`<em class="${q<PX.stars[i]?'on':''}">★</em>`).join('')}</span>`:'');
    d.onclick=()=>{if(lock){T.toast('🔒 Clear stage '+sLabel(i-1)+' first',2000);return;}openCard(i);};P.appendChild(d);}
  requestAnimationFrame(()=>{const m=$('cpMap'),j=Math.max(0,Math.min(SPC-1,PX.best-c*SPC));m.scrollTop=Math.max(0,NODEY(j)-m.clientHeight*.55+60);});}
// v14: 50 chapters – tap the chapter name for the full list
// v16-74: NORMAL / HARD switch on the campaign map (HARD opens after normal chapter 1)
function hmBtn(){let b=$('cpHM');if(!b){b=document.createElement('button');b.id='cpHM';$('cpTop').appendChild(b);
    b.onclick=()=>{const T=TE(),G=T.G;if(!hardOK()){T.toast('🔒 HARD MODE opens after NORMAL chapter 1 (stage 1-'+SPC+')',2600);return;}
      HM=HM?0:1;G.cp.hm=HM;T.save();showMap();if(HM&&!G.cp.hmSeen){G.cp.hmSeen=1;T.save();popW('HARD MODE','<div style="padding:4px 2px;line-height:1.45">The same chapters with <b style="color:#ff5252">much stronger monsters</b> – and <b style="color:#7CFC9A">×'+HARD_RW+' rewards</b> (Essence, tickets, diamonds).<br><br>HARD chapter N opens when you clear NORMAL chapter N.</div>');}};}
  b.className=HM?'on':'';const ok=hardOK(),I=(f,c)=>'<img src="img/shop/'+f+'.webp" alt=""'+(c?' class="'+c+'"':'')+'>'; // v16-80: Marius' NORMAL / HARD tabs
  b.innerHTML=I(HM?'hm_n0':'hm_n1')+(!ok?I('hm_h0'):I('hm_h1',HM?'':'off'));}
function chList(){const T=TE(),G=T.G,cur=curCh();let h=`<div class="pT">${IMGI(glyphURL('swords','#ffcc80'),'1em','-.12em')} ALL CHAPTERS</div><div class="pD">${ACTS.length} acts × 5 worlds · ${NCH} chapters · ${NST} stages</div><div class="chL">`;
  const PX=CPX();for(let c=0;c<NCH;c++){const C=CHAP[c],op=chOpen(c),done=Math.max(0,Math.min(SPC,PX.best-c*SPC));let st=0;for(let j=0;j<SPC;j++)st+=PX.stars[c*SPC+j]||0;
    if(c%5===0)h+=`<div class="chAct">ACT ${c/5+1}${c?' · '+ACTS[c/5].n.toUpperCase():' · ORIGINS'}</div>`;
    h+=`<div class="chI${op?'':' lk'}${c===cur?' on':''}" data-ch="${c}" style="border-color:${C.col}"><b style="color:${C.col}">${c+1}</b><span>${C.n}<small>${op?done+'/'+SPC+' · '+st+'⭐':HM&&G.cp.best<(c+1)*SPC?'🔒 clear NORMAL chapter '+(c+1):'🔒 beat '+MON[CHAP[Math.max(0,c-1)].boss].n}</small></span></div>`;}
  pop(h+'</div><button class="cpGo alt" data-p="x">CLOSE</button>');
  requestAnimationFrame(()=>{const e=document.querySelector('.chI.on');if(e)e.scrollIntoView({block:'center'});});}
function chGo(dl){const T=TE(),G=T.G,c=curCh()+dl;if(c<0||c>=NCH)return;if(!chOpen(c)){T.toast(HM&&G.cp.best<(c+1)*SPC?'🔒 Clear NORMAL chapter '+(c+1)+' first':'🔒 Beat '+MON[CHAP[c-1].boss].n+' (stage '+(HM?'H ':'')+c+'-20) to open Chapter '+(c+1),2600);return;}CPX().ch=c;showMap();$('cpMap').scrollTop=PH;}
function monPreview(t){const c=document.createElement('canvas');c.width=136;c.height=116;const x=c.getContext('2d');const M=MON[t];const sc=Math.min(1.5,50/(M.b==='titan'?255:(M.h*M.sc+(M.fly?48:4))));
  x.setTransform(2,0,0,2,0,0);const u={t,b:M.b,sx:M.b==='titan'?36:34,sy:55,sc,face:-1,st:'idle',ap:0,wph:0,k:1,roll:0,d:.5,H:M.h,mark:0,slow:0,stun:0,flash:0,dead:false,enr:false};
  if(M.sp){const d=MSPR[M.sp],k=M.h/d.ih;u.sc=Math.min(50/(d.ay*k),64/(d.w*k));u.sx=34;u.sy=57;
    if(!msprOK(M.sp)){msprLoad(M.sp).im.addEventListener('load',()=>{x.clearRect(0,0,68,58);GA=1;drawMonster(x,u,1.3);},{once:true});}}
  GA=1;drawMonster(x,u,1.3);return c;}
// v16-387: power in K / M / B / T (23.63B instead of 23 626 005 323) – Marius
function pwF(v){v=Math.round(+v||0);const a=Math.abs(v),f=(d,s)=>{const x=v/d;return (Math.abs(x)>=100?x.toFixed(1):x.toFixed(2)).replace(/\.?0+$/,"")+s;};return a>=1e12?f(1e12,"T"):a>=1e9?f(1e9,"B"):a>=1e6?f(1e6,"M"):a>=1e5?f(1e3,"K"):v.toLocaleString("en");}
function openCard(i){cbgPre(i);const T=TE(),G=T.G,PX=CPX(),s=STAGES[i],C=CHAP[s.c],first=i>=PX.best,R=REWARDX(i);const types=[...new Set(s.w.flat())];
  const tp=teamPower(curTeamList()),ep=enemyPower(i);
  const col=tp>=ep*1.15?'#66bb6a':tp>=ep*.85?'#ffb300':'#ff5252';const big=s.boss||s.mini;
  // v16-49: stage card = Marius' battle-prep picture (img/ui3/prep.webp): title plate, 3 enemy windows, VS power bar, 4 reward boxes, 5 team boxes, BACK + FIGHT
  const rws=[[T.ESI.replace(/height:[^;"]+/,'height:1.6em'),'+'+T.nf(Math.round(T.ESS_U()*(first?(s.boss?4:s.mini?1.5:.5):.1)*(HM?HARD_RW:1)))]]; // fara-garaje: Essence in the first box (was money)
  if(first){rws.push([TKI.replace('1.15em','1.6em'),'+'+R.tk]);rws.push([T.DMI.replace(/height:[^;"]+/,'height:1.5em'),'+'+R.dm]);}
  rws.push([IMGI(itemIconURL('tool',s.boss?5:big?4:3),'1.75em'),first?(s.boss?'2 ★':big?'1 ★':'×1'):(big?'×1':'40%')]);
  const tm=curTeamList();
  $('cpCardBox').classList.add('prepSk');
  $('cpCardBox').innerHTML=`<div class="ppT"><b>${s.boss?IMGI(glyphURL('skull','#ff8a80'))+' ':s.mini?IMGI(glyphURL('horns','#ffb74d'))+' ':''}${sLabel(i)} · ${s.n}</b><small>CH ${s.c+1} · ${C.zones[s.z].toUpperCase()} · ${s.w.length} WAVES${HM?' · HARD ×'+HARD_RW+' REWARDS':''}${PX.stars[i]?' · '+'⭐'.repeat(PX.stars[i]):''}</small></div>
   <div class="mons" id="cpMons"></div>
   <div class="ppE"><small>ENEMY</small>${pwF(ep)}</div><div class="ppP" style="color:${col}"><small>YOUR TEAM</small>${pwF(tp)}</div>
   ${(()=>{const st=PX.stuck;if(i!==PX.best||!st||st.si!==i)return '';const gk=Math.min(GRIT_N,Math.floor((Date.now()-st.t)/216e5)),nx=gk<GRIT_N?Math.ceil((216e5-(Date.now()-st.t)%216e5)/36e5):0;return `<div class="grit">🔥 NEVER GIVE UP: <b>+${Math.round(gritK(gk)*100)}%</b> HP &amp; attack${gk<GRIT_N?` · next +${gritStep(gk)*100}% in ~${nx}h`:' (max)'}</div>`;})()}
   <div class="ppRT">${first?'FIRST CLEAR':'REPLAY'}</div>${rws.slice(0,4).map((r,k)=>`<div class="ppR ppR${k}"><span>${r[0]}</span><b>${T.numH?T.numH(r[1],'gold',1.1):r[1]}</b></div>`).join('')}
   <div class="ppG">${(()=>{const d=gdrop(s.oc).slice(),a=s.oc>=ASC_CH?Math.round(d[5]*.15*Math.min(1,(s.oc-ASC_CH+1)/21)*10)/10:0;d[5]=Math.round((d[5]-a)*10)/10;d.push(a);return ['COM','UNC','RAR','EPI','LEG','MYT','ASC'].map((n,k)=>d[k]?`<span style="color:${GG(k).c}">${n} ${d[k]}%</span>`:'').filter(Boolean).join(' ');})()}</div>
   ${[0,1,2,3,4,5].map(k=>{const h=tm[k];return `<div class="ppS ppS${k}" data-a="team">${h?`<img src="${portraitURL(h)}" style="box-shadow:0 0 0 2px ${gcol(h)}">`:'<i>+</i>'}</div>`;}).join('')}
   <button class="ppB" data-a="close" aria-label="Back"></button><button class="ppF" data-a="fight">FIGHT!</button>${!first&&!HM?`<button class="ppSw${cpSwOK()?'':' off'}" data-a="sweep">⚡ SWEEP<small>${cpSwOK()?swLeft()+' / '+SW_MAX+' today':'VIP 4'}</small></button>`:''}`;
  const mc=$('cpMons');const nMon=s.w.flat().length,info=()=>{const d=document.createElement('div');d.className='mon monInfo';d.innerHTML='<b>×'+nMon+'</b><div>'+s.w.length+' WAVES</div>';return d;};
  const tl=types.slice(0,3);if(tl.length<3)setTimeout(()=>{if(tl.length===2)mc.insertBefore(info(),mc.children[1]);else if(tl.length===1){mc.insertBefore(info(),mc.firstChild);}},0);
  tl.forEach(t=>{const d=document.createElement('div');d.className='mon'+(MON[t].boss?' bossm':'');d.appendChild(monPreview(t));const l=document.createElement('div');l.textContent=MON[t].n;d.appendChild(l);mc.appendChild(d);});
  $('cpCard').classList.add('open');$('cpCardBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;if(a==='close')$('cpCard').classList.remove('open');if(a==='heroes'){openGear(null,i);}if(a==='sweep'){cpSweep(i);openCard(i);return;}if(a==='team'){$('cpCard').classList.remove('open');gRet=()=>openCard(i);openGear(null,i);}if(a==='fight'){const T=TE();if(!T.G.cp.team||!T.G.cp.team.length){T.G.cp.team=curTeamList().map(h=>h.id);T.save();}$('cpCard').classList.remove('open');safeStart(i,teamHeroes());}};}

// v16-122: SWEEP (VIP 4+) – a stage you already won gives its REPLAY rewards at once (gear chance, Essence, Gear Parts)
const cpSwOK=()=>{try{const T=TE();return !!(T.VP&&T.VP(T.VLV()).sweep);}catch(e){return false;}};
// v16-279 (Marius 24 nov): max 5 SWEEPs a day (was unlimited → endless Essence / gear / quest wins)
const SW_MAX=5,swDay=()=>new Date(window.SEC&&SEC.now?SEC.now():Date.now()).toISOString().slice(0,10),swLeft=()=>{const G=TE().G;return G.swD===swDay()?Math.max(0,SW_MAX-(G.swN|0)):SW_MAX;};
function cpSweep(si){const T=TE(),G=T.G,P=CPX();if(!cpSwOK()){T.toast('👑 SWEEP opens at VIP 4',2400);return;}if(si>=P.best)return;
  if(!swLeft()){T.toast('⚡ SWEEP: '+SW_MAX+' / '+SW_MAX+' used today – back tomorrow',2600);return;}if(G.swD!==swDay()){G.swD=swDay();G.swN=0;}G.swN=(G.swN|0)+1;
  const S0=STAGES[si];
  const big=S0.boss||S0.mini,drops=[];if(big||Math.random()<.4)drops.push(dropItem(S0.oc,big));drops.forEach(d=>{if(d.sold)G.gp=(G.gp||0)+d.sold;});
  const ess=Math.round(T.ESS_U()*.1),gpw=Math.round(T.GP_U()*.25);G.ess=(G.ess||0)+ess;G.gp=(G.gp||0)+gpw;if(window.EVT)EVT.q('win',1);if(window.TEQ)TEQ('win',1);T.save();
  T.toast('⚡ SWEEP '+sLabel(si)+': '+T.ESI+' +'+T.nf(ess)+' · '+T.GPI+' +'+T.nf(gpw)+(drops.length?' · '+itemName(drops[0].it):''),2600);}

// ---------------------------------------------------------------- shared popup + before/after helpers
// v16-53: info window (Marius' frame, CSS .winSk in index.html)
function popHost(){const P=$('cpPop'),sm=document.getElementById('sm'),out=!!(sm&&sm.classList.contains('open'));if(out&&P.parentNode!==document.body){document.body.appendChild(P);P.classList.add('out');}else if(!out&&P.parentNode!==root){root.appendChild(P);P.classList.remove('out');}} // v16-91: gear summon windows over the SUMMON page
function popW(title,html){popHost();const b=$('cpPopBox');b.className='cpBox winSk';b.innerHTML='<div class="wT">'+title+'</div><button class="wX" data-p="x" aria-label="close"></button><div class="wIn">'+html+'</div>';$('cpPop').classList.add('open');b.querySelector('.wIn').scrollTop=0;}
const wRowB=(g,a,v,e)=>'<div class="wR'+(g>=0?' g'+g:'')+'"><span>'+a+'</span>'+(v!=null?'<b class="wV">'+v+'</b>':'')+(e?'<em>'+e+'</em>':'')+'</div>';
function pop(html){popHost();$('cpPopBox').className='cpBox';$('cpPopBox').innerHTML='<button class="stX" data-p="x" aria-label="close">✕</button>'+html;$('cpPop').classList.add('open');$('cpPopBox').scrollTop=0;}
function closePop(){$('cpPop').classList.remove('open');}
const heroOf=id=>!id?null:id.startsWith('crew')?crewHero(+id.slice(4)):TE().HB[id];
const gcol=h=>h.crew?'#8d6e63':TE().GRADES[h.gr].c;
function heroLine(h,right){return `<div class="hl"><img class="mp" src="${portraitURL(h)}" style="border-color:${gcol(h)}"><span><b style="color:${gcol(h)}">${h.n}</b> ${h.crew?'':'<small>'+SL(h)+'</small>'}<br><small>${IMGI(roleBadge(clsOf(h)),'1.25em')} ${ROLE[clsOf(h)].n}</small></span><em>${right||''}</em></div>`;}
function miniCard(h,lab){if(!h)return `<div class="mc"><div class="mcI empty">—</div><b>empty</b><small>${lab}</small></div>`;
  return `<div class="mc"><div class="mcI" style="border-color:${gcol(h)}"><img src="${portraitURL(h)}"><img class="rb" src="${roleBadge(clsOf(h))}"></div><b style="color:${gcol(h)}">${h.n}</b><small>${lab}</small></div>`;}
const bigN=v=>{v=Math.round(v);const a=Math.abs(v);return a>=1e9?(v/1e9).toFixed(2)+'B':a>=1e6?(v/1e6).toFixed(2)+'M':v.toLocaleString();}; // v16-113: 1.67M instead of 1 668 436 (fits on a phone)
const STROWS=[['heart','HP',s=>s.hp,bigN],['atk','Attack',s=>s.atk,bigN],['shield','Defense',s=>s.def,v=>Math.round(v)],
 ['crit','Crit chance',s=>s.crit*100,v=>v.toFixed(1)+'%'],['cdmg','Crit damage',s=>(s.cdm||CRIT_DM)*100,v=>Math.round(v)+'%'],['aspd','Attack speed',s=>1/s.as,v=>v.toFixed(2)+'/s'],['energy','Skill damage',s=>((s.sd||1)-1)*100,v=>'+'+Math.round(v)+'%']];
// v16-340: no red ▼ +0% – same shown value = '='; relative % with 1 decimal under 10%; % stats (crit, skill) show only the difference
const pcTxt=(a,d,fmt)=>{if(!(a>0.0001)||/%$/.test(fmt(a)))return '';const q=d/a*100,r=Math.abs(q)<10?Math.round(q*10)/10:Math.round(q);return r?' ('+(d>0?'+':'')+r+'%)':'';};
function dTxt(a,b,fmt){const d=b-a;if(Math.abs(d)<1e-6||fmt(a)===fmt(b))return '<b>=</b>';const pc=pcTxt(a,d,fmt);return `<b class="${d>0?'up':'dn'}">${d>0?'▲':'▼'} ${fmt(Math.abs(d))}${pc}</b>`;}
// stat table + advantages / disadvantages
function cmpBlock(sa,sb,pa,pb,extraPros,extraCons,hideZero){const pros=[...(extraPros||[])],cons=[...(extraCons||[])];
  let t='<div class="ct"><div class="ch"><span>Stat</span><b>Before</b><b>After</b><b>Change</b></div>';
  STROWS.forEach(([ic,n,f,fmt])=>{const a=sa?f(sa):0,b=sb?f(sb):0;if(hideZero&&!a&&!b)return;t+=`<div><span>${IMGI(glyphURL(ic,'#ffcc80'),'1.1em','-.22em')} ${n}</span><b>${sa?fmt(a):'—'}</b><b>${sb?fmt(b):'—'}</b>${dTxt(a,b,fmt)}</div>`;
    const d=b-a;if(Math.abs(d)>1e-6&&sa&&sb&&fmt(a)!==fmt(b)){const pc=pcTxt(a,d,fmt),w=a>0.0001?Math.abs(d/a):1;if(w>=.005)(d>0?pros:cons).push([w,`${n} ${d>0?'+':'−'}${fmt(Math.abs(d))}${pc}`]);}});
  const srt=L=>L.sort((x,y)=>(Array.isArray(y)?y[0]:9)-(Array.isArray(x)?x[0]:9)).forEach((x,i)=>{if(Array.isArray(x))L[i]=x[1];});srt(pros);srt(cons); // biggest change first, < 0.5% hidden
  t+=`<div class="pw"><span>${IMGI(PWU,'1.25em','-.28em')} Power</span><b>${bigN(pa)}</b><b>${bigN(pb)}</b>${dTxt(pa,pb,bigN)}</div></div>`;
  t+=`<div class="pc"><div class="pro"><h4>✅ ADVANTAGES</h4>${pros.length?pros.map(x=>'<p>'+x+'</p>').join(''):'<p class="no">none</p>'}</div><div class="con"><h4>❌ DISADVANTAGES</h4>${cons.length?cons.map(x=>'<p>'+x+'</p>').join(''):'<p class="no">none</p>'}</div></div>`;
  return t;}

// ---------------------------------------------------------------- team select (with before / after before every change)
let tsel=[],tsi=0,TCX=null; // v16-99: TCX = team screen opened from Tower / Class Towers / Dungeons / World Boss {t,ep,pool,get,set,best,go,back}
const tPool=()=>TCX?TCX.pool():[...myMechs(),...[0,1,2,3,4].map(crewHero)],tEP=()=>TCX?TCX.ep():enemyPower(tsi),tBest=()=>TCX?TCX.best():bestTeam();
function tSave(){const T=TE();if(TCX)TCX.set(tsel.slice());else T.G.cp.team=tsel.slice();T.save();teamSync();}
let tSyncT=0;function teamSync(){clearTimeout(tSyncT);tSyncT=setTimeout(()=>{try{if(window.ONLINE&&ONLINE.sync)ONLINE.sync();}catch(e){}},1500);} // v16-386: new team → Arena defense / profile updated at once (not after 5 min)
const isTank=r=>r==='engine'||r==='all';
function curTeamList(){const T=TE(),G=T.G;let ids=(G.cp.team||[]).filter(id=>!id.startsWith('crew')&&T.HB[id]&&G.h.own[id]);
  // v16-378 (Marius 27 nov: „obligă jucătorii să mai adauge unul”): old 5-hero teams get their 6th hero by themselves (the strongest one not in the team), once
  if(ids.length&&ids.length<TMAX&&!G.cp.t6){G.cp.t6=1;const add=myMechs().filter(h=>!ids.includes(h.id)).slice(0,TMAX-ids.length).map(h=>h.id);if(add.length){ids=ids.concat(add);G.cp.team=ids.slice();try{T.save();setTimeout(()=>T.toast('🦸 BATTLE TEAM: 6 places now – your 6th hero joined the team!',3500),2500);}catch(e){}}}if(!ids.length)ids=bestTeam();return ids.slice(0,TMAX).map(heroOf);}
function teamDiff(Lb,La){const cb=Lb.map(h=>roleOf(h)),ca=La.map(h=>roleOf(h)),pros=[],cons=[];
  const med=l=>l.filter(r=>r==='service').length,tank=l=>l.filter(isTank).length,rng=l=>l.filter(r=>ROLE[r].rng>=80).length;
  if(med(cb)&&!med(ca))cons.push('No Medic left – nobody heals the team');if(!med(cb)&&med(ca))pros.push('Team gets a Medic – heals everybody');
  if(tank(cb)&&!tank(ca))cons.push('No tank (Bruiser / Legend) – monsters hit your weak mechanics');if(!tank(cb)&&tank(ca))pros.push('Team gets a tank in front');
  if(rng(ca)>rng(cb)&&rng(ca)>=4)cons.push('Many ranged mechanics, few in front');
  return {pros,cons};}
function popTeamCmp(k,newId){const T=TE(),si=tsi,ep=tEP();const Lb=tsel.map(heroOf);const La=Lb.slice();const oldH=Lb[k]||null,newH=heroOf(newId);
  if(newH){const j=tsel.indexOf(newId);if(j>=0&&j!==k){T.toast('Already in the team',1600);return;}La[k]=newH;}else La.splice(k,1);
  const tpb=teamPower(Lb),tpa=teamPower(La);const tag=p=>p>=ep*1.15?'<span style="color:#66bb6a">EASY</span>':p>=ep*.85?'<span style="color:#ffb300">EVEN</span>':'<span style="color:#ff5252">HARD</span>';
  const td=teamDiff(Lb,La);const ro=oldH&&roleOf(oldH),rn=newH&&roleOf(newH);
  const xp=[...td.pros],xc=[...td.cons];
  if(oldH&&newH&&skOf(oldH).sk!==skOf(newH).sk){xp.push(`New skill: <b>${skOf(newH).sk}</b> – ${skOf(newH).skd}`);xc.push(`Loses skill: <b>${skOf(oldH).sk}</b>`);}
  if(newH)pasOf(newH).forEach(p=>{if(!oldH||!pasOf(oldH).some(q=>q.n===p.n&&q.d===p.d))xp.push(`Passive: <b>${p.ic} ${p.n}</b> – ${p.d}`);});
  if(oldH)pasOf(oldH).forEach(p=>{if(!newH||!pasOf(newH).some(q=>q.n===p.n))xc.push(`Loses passive: <b>${p.ic} ${p.n}</b>`);});
  if(oldH&&newH&&isRngH(oldH)!==isRngH(newH))(isRngH(newH)?xp:xc).push(isRngH(newH)?'Attacks from far away (safer)':'Fights up close (takes more hits)');
  if(!newH)xc.push('Team has only '+La.length+' mechanics');
  if(oldH&&!oldH.crew&&heroGear(oldH.id).length)xc.push(`${oldH.n}'s gear stays with ${oldH.n}`);
  let x=`<div class="pT">Before / After</div><div class="pD">${newH?(oldH?'Replace in the battle team':'Add to the battle team'):'Remove from the battle team'} · ${TCX?TCX.t:'stage '+sLabel(si)}</div>
   <div class="cmp">${miniCard(oldH,'BEFORE')}<div class="cmA">➜</div>${miniCard(newH,'AFTER')}</div>`;
  x+=`<div class="ct tx"><div class="ch"><span></span><b>Before</b><b>After</b></div><div><span>Role</span><b>${oldH?IMGI(roleBadge(ro),'1.1em','-.22em')+' '+ROLE[ro].n:'—'}</b><b>${newH?IMGI(roleBadge(rn),'1.1em','-.22em')+' '+ROLE[rn].n:'—'}</b></div>
   <div><span>Skill</span><b>${oldH?skOf(oldH).sk:'—'}</b><b>${newH?skOf(newH).sk:'—'}</b></div><div><span>Range</span><b>${oldH?(isRngH(oldH)?'Ranged':'Melee'):'—'}</b><b>${newH?(isRngH(newH)?'Ranged':'Melee'):'—'}</b></div></div>`;
  x+=cmpBlock(oldH&&unitStats(oldH),newH&&unitStats(newH),oldH?pow(oldH):0,newH?pow(newH):0,xp,xc);
  x+=`<div class="tpw">${IMGI(PWU,'1.2em','-.25em')} TEAM POWER <b>${pwF(tpb)}</b> ${tag(tpb)} ➜ <b>${pwF(tpa)}</b> ${tag(tpa)} <small>vs ${pwF(ep)}</small></div>`;
  x+=`<button class="cpGo" data-p="tok" data-k="${k}" data-id="${newId||''}">✓ CONFIRM</button><button class="cpGo alt" data-p="x">CANCEL</button>`;
  pop(x);}
function popReplace(k){const h=heroOf(tsel[k]),pool=tPool().filter(c=>!tsel.includes(c.id));const p0=pow(h);
  pool.sort((a,b)=>pow(b)-pow(a));
  pop(`<div class="pT">Change ${h.n}?</div><div class="pD">Tap a mechanic to see the advantages and disadvantages before you change.</div>${heroLine(h,'<small>now</small>')}
   ${tsel.length>1?'<div class="pR" data-p="tcmp" data-k="'+k+'" data-id=""><span>✖ Remove from the team</span></div>':''}
   ${pool.map(c=>{const d=pow(c)-p0;return '<div class="pR" data-p="tcmp" data-k="'+k+'" data-id="'+c.id+'">'+heroLine(c,'<b class="'+(d>=0?'up':'dn')+'">'+(d>=0?'▲ +':'▼ −')+pwF(Math.abs(d))+'</b><br><small>power</small>')+'</div>';}).join('')}
   <button class="cpGo alt" data-p="x">CLOSE</button>`);}
function popWhoLeaves(id){const h=heroOf(id),p=pow(h);
  pop(`<div class="pT">Team is full</div><div class="pD">Who should ${h.n} replace? Tap to see before / after.</div>${heroLine(h,'<small>comes in</small>')}
   ${tsel.map((tid,k)=>{const o=heroOf(tid),d=p-pow(o);return '<div class="pR" data-p="tcmp" data-k="'+k+'" data-id="'+id+'">'+heroLine(o,'<b class="'+(d>=0?'up':'dn')+'">'+(d>=0?'▲ +':'▼ −')+pwF(Math.abs(d))+'</b><br><small>if replaced</small>')+'</div>';}).join('')}
   <button class="cpGo alt" data-p="x">CLOSE</button>`);}
function popAutoBest(){const T=TE(),nb=tBest(),Lb=tsel.map(heroOf),La=nb.map(heroOf),ep=tEP();
  const out=Lb.filter(h=>!nb.includes(h.id)),inn=La.filter(h=>!tsel.includes(h.id));
  if(!out.length&&!inn.length){T.toast('⚡ This is already your best team',1800);return;}
  const tpb=teamPower(Lb),tpa=teamPower(La),td=teamDiff(Lb,La);
  pop(`<div class="pT">Auto best – before / after</div><div class="pD">The strongest mechanics by power.</div>
   <div class="cpSec">LEAVE THE TEAM</div>${out.length?out.map(h=>heroLine(h,'<b class="dn">−'+pwF(pow(h))+'</b>')).join(''):'<div class="pD">nobody</div>'}
   <div class="cpSec">JOIN THE TEAM</div>${inn.length?inn.map(h=>heroLine(h,'<b class="up">+'+pwF(pow(h))+'</b>')).join(''):'<div class="pD">nobody</div>'}
   <div class="pc"><div class="pro"><h4>✅ ADVANTAGES</h4>${tpa>tpb?'<p>Team power +'+pwF((tpa-tpb))+'</p>':''}${td.pros.map(x=>'<p>'+x+'</p>').join('')||(tpa>tpb?'':'<p class="no">none</p>')}</div><div class="con"><h4>❌ DISADVANTAGES</h4>${tpa<tpb?'<p>Team power −'+pwF((tpb-tpa))+'</p>':''}${td.cons.map(x=>'<p>'+x+'</p>').join('')||(tpa<tpb?'':'<p class="no">none</p>')}</div></div>
   <div class="tpw">${IMGI(PWU,'1.2em','-.25em')} TEAM POWER <b>${pwF(tpb)}</b> ➜ <b>${pwF(tpa)}</b> <small>vs ${pwF(ep)}</small></div>
   <button class="cpGo" data-p="bok">✓ CONFIRM</button><button class="cpGo alt" data-p="x">CANCEL</button>`);}
function openTeam(si,cx){const T=TE(),G=T.G;tsi=si;TCX=cx||null;cleanGear();tsel=TCX?TCX.get():curTeamList().map(h=>h.id);
  const render=()=>{const pool=tPool();const list=tsel.map(heroOf);
    const card=(h,cls,extra,k)=>`<div class="${cls}" style="border-color:${gcol(h)}" ${k!=null?'data-slot="'+k+'"':'data-id="'+h.id+'"'}><img src="${portraitURL(h)}"><span class="r" style="color:${gcol(h)}">${h.crew?'CREW':SL(h)+' <small style="color:#e2c6ff">Lv'+TE().lvOf(h.id)+'</small>'}</span><img class="rl" src="${roleBadge(clsOf(h))}">${extra||''}<span class="n">${h.n}</span></div>`;
    let sl='';for(let k=0;k<TMAX;k++){const h=list[k];sl+=h?card(h,'slot f','',k):'<div class="slot">+</div>';}
    const ep=tEP(),tp=teamPower(list),col=tp>=ep*1.15?'#66bb6a':tp>=ep*.85?'#ffb300':'#ff5252';
    $('cpTeamBox').innerHTML=`<button class="stX" data-a="back" aria-label="close">✕</button><h2>${TCX&&TCX.done?'EDIT BATTLE TEAM':'CHOOSE YOUR TEAM'}</h2><div class="sub">${TCX?TCX.t:'STAGE '+sLabel(si)} · max ${TMAX} · ${TCX&&TCX.done?'tap a mechanic below to add him · tap a team slot to change him':'tap a hero in the team to change him'}</div><div class="cpSec">TEAM</div><div class="slots">${sl}</div>
     <div id="cpPow">${IMGI(glyphURL('swords','#ffd54a'),'1em','-.12em')} ${pwF(tp)} <span style="color:#9a8">vs</span> <span style="color:#ff8a80">${pwF(ep)}</span> <span style="color:${col}">${tp>=ep*1.15?'· EASY':tp>=ep*.85?'· EVEN':'· HARD'}</span>${mbWarn(ep,tp,1)}</div>
     <div class="cpSec" style="display:flex;justify-content:space-between;align-items:center;gap:6px">YOUR HEROES <span style="display:flex;gap:6px">${TCX?'':`<button class="cpB sm" data-a="gear">`}${TCX?'':`${IMGI(glyphURL('bag','#ffd54a'))} GEAR</button>`}<button class="cpB sm" data-a="best">${IMGI(glyphURL('bolt','#ffd54a'))} AUTO BEST</button></span></div>
     ${F3T()?`<div class="tFl">${['all','tank','warrior','ranger','mage','support'].map(k=>`<button class="tFb${(openTeam.flt||'all')===k?' on':''}" data-f="${k}">${k==='all'?'ALL':`<img src="${RLI(k)}" alt="">`}</button>`).join('')}</div>`:''}
     <div class="pool">${pool.filter(h=>!F3T()||!openTeam.flt||openTeam.flt==='all'||bRoleOf(h)===openTeam.flt).map(h=>card(h,'pick'+(tsel.includes(h.id)?' on':''))).join('')}</div>
     <div class="roles">${Object.entries(ROLE).filter(([k])=>k!=='crew'&&(!TCX||!TCX.cls||k===TCX.cls)).map(([k,r])=>'<div>'+IMGI(roleBadge(k),'1.5em','-.4em')+' <span>'+r.n+'</span> <b>'+r.sk+'</b></div>').join('')}</div>
     <div class="cpRow tmRow">${TCX&&TCX.done?'':'<button class="cpGo alt" data-a="back">BACK</button>'}<button class="cpGo${TCX&&TCX.done?' tm':''}" data-a="go">${TCX&&TCX.done?'✓ DONE':IMGI(glyphURL('swords','#2a1000'),'1em','-.12em')+' FIGHT!'}</button></div>`;};
  render();openTeam.render=render;$('cpTeam').classList.add('open');
  $('cpTeamBox').onclick=e=>{const fb=e.target.closest('[data-f]');if(fb){openTeam.flt=fb.dataset.f;render();return;} // v16-448 TEST: role filter
    const el=e.target.closest('[data-id],[data-a],[data-slot]');if(!el)return;const a=el.dataset.a,id=el.dataset.id,sk=el.dataset.slot;
    if(a==='back'){$('cpTeam').classList.remove('open');const c=TCX;TCX=null;if(c&&c.back)c.back();return;}
    if(a==='best'){popAutoBest();return;}
    if(a==='gear'){openGear(tsel.find(i=>!i.startsWith('crew')));return;}
    if(a==='go'){if(!tsel.length){T.toast('Pick at least 1 hero',2000);return;}tSave();$('cpTeam').classList.remove('open');if(TCX){const c=TCX;TCX=null;c.go(tsel.map(heroOf));return;}safeStart(si,teamHeroes());return;}
    if(sk!=null){popReplace(+sk);return;}
    if(id){const k=tsel.indexOf(id);if(k>=0)popReplace(k);else if(tsel.length<TMAX){tsel.push(id);tSave();render();}else popWhoLeaves(id);}};}

// v16-101 (Marius: "team modification must be easier"): EDIT TEAM from the HEROES page = the team screen (tap to add,
// tap a slot to change – still with before / after), opened above the HEROES page, DONE goes back to it.
function heroTeamEdit(){const T=TE(),G=T.G,si=Math.max(0,Math.min(NST-1,tsi==null?CPX().best:tsi)),tm=$('cpTeam'),bk=()=>{tm.style.zIndex='';openTeam.render=renderGear;tsel=curTeamList().map(x=>x.id);renderGear();};
  tm.style.zIndex=8;
  openTeam(si,{done:1,t:'BATTLE TEAM · campaign + Arena',ep:()=>enemyPower(si),pool:()=>[...myMechs(),...[0,1,2,3,4].map(crewHero)],best:()=>bestTeam(),
    get:()=>curTeamList().map(h=>h.id),set:ids=>{G.cp.team=ids.slice();},go:()=>{T.toast('✓ Battle team saved',1500);teamSync();bk();},back:bk});}
// v16-99 (Marius): LEVEL UP window – Essence → levels (max 300), ASCENSION every 20 levels (+3% all stats, +1 skill level, +20 max level)
function powLv(h,dl,da){const o=TE().G.h.own[h.id];if(!o)return pow(h);const l0=o.lv,a0=o.a;o.lv=(o.lv||1)+dl;o.a=(o.a||0)+da;TE().linkDirty&&TE().linkDirty();const p=pow(h);o.lv=l0;o.a=a0;TE().linkDirty&&TE().linkDirty();return p;}
// v16-207 (Marius): CORE SHOP – Red Mythic Box = a Mythic battle hero of your choice (+1 copy for AWAKENING). The box is not gear: it can never be salvaged.
function mcShop(){const T=TE(),G=T.G,n=G.rbox||0;pop(`<img class="mcT" src="img/ui9/mc_title.webp" alt="CORE SHOP"><div class="lvE" style="text-align:center">${T.MCI} Mythic Core: <b>${T.nf(G.mc||0)}</b></div>
  <div class="mcBox"><img class="mcBi" src="img/ui9/rbox.webp" alt=""><div><b style="color:#ff5252">RED MYTHIC BOX</b><br><small>Open it and choose <b>any Mythic hero</b> – a new hero or +1 copy for AWAKENING. It stays in your bag until you open it and can never be salvaged.</small></div></div>
  <button class="cpGo${(G.mc||0)>=T.MC_BOX?'':' dis'}" data-p="mcbuy">BUY · ${T.MCI} ${T.MC_BOX}</button>${n?`<button class="cpGo alt" data-p="rbox"><img class="mcRb" src="img/ui9/rbox.webp" alt=""> OPEN A BOX (${n})</button>`:''}
  <div class="mcBox dvBox"><span class="dvI">🔴</span><div><b style="color:#fff3c4">DIVINE SYNTHESIS</b><br><small>Every copy of a Mythic hero already at <b>AWAKENED V</b> becomes a <b>RED CORE</b>. <b>3 RED CORES = 1 random DIVINE hero.</b></small><div class="dvN">RED CORES: <b>${T.nf(G.rcore||0)}</b> / 3</div></div></div>
  ${divPool().length?`<button class="cpGo${(G.rcore||0)>=3?'':' dis'}" data-p="dsyn">SYNTHESIZE · 🔴 3</button>`:`<button class="cpGo dis">DIVINE HEROES · COMING SOON</button>`}
  <div class="pD" style="text-align:left">${T.MCI} <b>Mythic Core</b> comes from <b>duplicates of heroes already at their max</b>: Common ${T.MC_CH[0]*100}% · Uncommon ${T.MC_CH[1]*100}% · Rare ${T.MC_CH[2]*100}% · Epic ${T.MC_CH[3]*100}% · Legendary ${T.MC_CH[4]*100}% (1 Core) · Mythic: always <b>${T.MC_N[5]}</b>. Use it for <b>Lv 301-400</b> of Mythic heroes and here.</div><button class="cpGo alt" data-p="x">CLOSE</button>`);}
// v17 (Marius 12 dec): DIVINE grade (gr 6) – brand-new heroes; for now they come only from DIVINE SYNTHESIS (3 RED CORES)
function divPool(){return TE().HEROES.filter(h=>h.cat==='m'&&h.gr===6&&!h.soon);}
function mcPick(){const T=TE(),G=T.G,L=T.HEROES.filter(h=>h.cat==='m'&&h.gr===5&&!h.soon);
  pop(`<div class="pT"><img class="mcRb" src="img/ui9/rbox.webp" alt=""> RED MYTHIC BOX · CHOOSE</div><div class="pD">Tap a Mythic hero twice. Boxes: <b>${G.rbox||0}</b></div><div class="mcPk">${L.map(h=>{const o=G.h.own[h.id],mx=o&&o.s>=T.hMaxS(h);return `<div class="mcP${mx?' dis':''}" data-p="rpick" data-h="${h.id}"><img src="${portraitURL(h)}" alt=""><b>${h.n}</b><small>${!o?'NEW':mx?'MAX':'copies '+o.s+' / '+T.hMaxS(h)}</small></div>`;}).join('')}</div><button class="cpGo alt" data-p="mcshop">BACK</button>`);}
function popLink(h){const T=TE(),K=T.linkInfo(),id=h.id,w=T.HB[K.ids[4]];
  pop(`<div class="pT">🔗 HERO LINK · <span style="color:${gcol(h)}">${h.n}</span></div><div class="lvW"><div class="lvN">Lv ${T.lvOf(id)} <small>· ASC ${T.ascOf(id)} · from your CORE 5</small></div><div class="lvBar"><i style="width:${T.lvOf(id)/T.hMax(id)*100}%"></i></div></div>
   <div class="pD" style="text-align:left">${h.n} is <b>linked</b>: he always has the level and ascension of your weakest <b>CORE 5</b> hero (<b style="color:${gcol(w)}">${w.n}</b>, Lv ${T.G.h.own[w.id].lv||1}). Level up your Core 5 heroes – every other hero follows <b>for free</b>.<br>• no limit of heroes, no cooldown<br>• stars, Awakening and gear stay his own<br>• up to <b>Lv 300 / ASC 14</b>${T.isMM(id)?' · Mythic Lv 300-400 (Mythic Core) only in the Core 5 or when the Link is maxed':''}</div>
   <div class="pD">⇄ <b>PUT IN CORE 5</b>: ${h.n} swaps levels with <b>${w.n}</b> – free, any time.</div><button class="cpGo" data-p="lkSwap" data-h="${id}">⇄ PUT IN CORE 5</button><button class="cpGo alt" data-p="x">CLOSE</button>`);}
function popLvl(h){const T=TE(),G=T.G,id=h.id;if(T.isLinked&&T.isLinked(id)&&!(G.h.own[id]||{}).lg)return popLink(h);const lv=T.lvOf(id),cap=T.lvCap(id),a=T.ascOf(id),es=T.lvHave(lv),p0=pow(h),HM2=T.hMax(id),MC=T.lvMC(lv),CI=MC?T.MCI:T.ESI;
  const costN=n=>{let c=0;for(let k=0;k<n;k++)c+=T.lvCost(lv+k);return c;},can=()=>{let c=0,k=0;while(lv+k<cap&&c+T.lvCost(lv+k)<=es){c+=T.lvCost(lv+k);k++;}return k;};
  const n10=Math.min(10,cap-lv),nm=can();
  let x=`<div class="pT">LEVEL UP · <span style="color:${gcol(h)}">${h.n}</span></div><div class="lvW"><div class="lvN">Lv ${lv} <small>/ ${cap}${cap<HM2?' · max '+HM2:''}</small></div><div class="lvBar"><i style="width:${lv/HM2*100}%"></i></div>
    <div class="lvE">${T.ESI} Essence: <b>${T.nf(G.ess||0)}</b>${T.isMM(id)?` · ${T.MCI} Mythic Core: <b>${T.nf(G.mc||0)}</b> <button class="cpGo alt mcB" data-p="mcshop">CORE SHOP</button>`:''}</div><div class="pD"><img class="ascI" src="img/ui9/asc_badge.webp" alt=""> Ascension ${a} / ${HM2/T.ASC_STEP-1} · Skill Lv <b>${T.skLv(id)}</b> (+${(T.skLv(id)-1)*6}% skill damage &amp; heal)${h.gr===5?' · '+awkLine(h):''}</div></div>`;
  if(lv<cap){x+=`<div class="lvG"><button class="cpGo${es>=T.lvCost(lv)?'':' dis'}" data-p="lvN" data-h="${id}" data-n="1">+1<small>${MC?CI+' ':''}${T.nf(T.lvCost(lv))}</small></button><button class="cpGo${es>=costN(n10)?'':' dis'}" data-p="lvN" data-h="${id}" data-n="${n10}">+${n10}<small>${T.nf(costN(n10))}</small></button><button class="cpGo alt${nm?'':' dis'}" data-p="lvN" data-h="${id}" data-n="${Math.max(1,nm)}">MAX +${nm}<small>${nm?T.nf(costN(nm)):'—'}</small></button></div>
    <div class="tpw">${IMGI(PWU,'1.2em','-.25em')} POWER <b>${pwF(p0)}</b> ➜ +1: <b class="up">${pwF(powLv(h,1,0))}</b>${n10>1?` · +${n10}: <b class="up">${pwF(powLv(h,n10,0))}</b>`:''}</div>`;}
  else if(cap<HM2){const c=T.ascCost(a),AM=T.ascMC(a),AH=T.ascHave(a);x+=`<div class="lvA"><b>${AM?T.MCI+' CORE ':'✦ '}ASCENSION ${a} ➜ ${a+1}</b> – Lv ${lv} is the limit for now.<br>• all stats <b>+${AM?4:8}%</b> (power ${pwF(p0)} ➜ <b class="up">${pwF(powLv(h,0,1))}</b>)<br>• skill Lv <b>${T.skLv(id)} ➜ ${T.skLv(id)+1}</b> (+6% skill damage &amp; heal)<br>• max level <b>${cap} ➜ ${cap+T.ASC_STEP}</b></div>
    <button class="cpGo${AH>=c?'':' dis'}" data-p="hasc" data-h="${id}"><img class="ascI" src="img/ui9/asc_badge.webp" alt=""> ASCEND · ${AM?T.MCI:T.ESI} ${T.nf(c)}</button>`;}
  else x+=`<div class="lvA" style="text-align:center"><b>MAX LEVEL ${HM2}</b> · all ascensions done</div>`;
  if(TAL[id]){const tl=talLvOf(lv),TA=TAL[id];x+=`<div class="talB"><div class="talH"><img src="img/ui9/tal_${id}.webp" onerror="this.style.display='none'" alt=""><b>TALENT · ${TA.n}</b>${tl?` <span>${['','I','II','III'][tl]}</span>`:''}</div><div class="talD">${TA.d(TA.v[Math.max(0,tl-1)])}</div><div class="talP">${TAL_LV.map((l,k)=>`<i class="${tl>k?'on':lv<l&&(k===0||tl===k)?'nx':''}">${['I','II','III'][k]} · Lv ${l} · ${Math.round(TA.v[k]*100)}%${tl>k?' ✓':''}</i>`).join('')}</div></div>`;}
  if(T.isMM(id))x+=`<div class="pD" style="text-align:left">${T.MCI} <b>MYTHIC HEROES → Lv 400</b>: after Lv 300 levels and 5 <b>Core Ascensions</b> cost <b>Mythic Core</b> (+0.4% all stats a level, +4% and +1 skill level each Core Ascension). Mythic Core comes from duplicates of heroes at their max (rare – a Mythic duplicate gives ${T.MC_N[5]}).</div>`;
  const geq=Object.keys(GR().eq[id]||{}).length;if(lv>1||a>0||geq)x+=`<button class="cpGo red" data-p="hreb" data-h="${id}" style="margin:6px auto 2px">♻ REBIRTH</button>`;
  x+=`<div class="pD" style="text-align:left">${T.ESI} <b>Essence</b> comes from Idle Rewards, campaign stages, Rift Tower, Class Towers, all Dungeons, the Essence event and duplicates of maxed heroes. Levels work in every battle.</div><button class="cpGo alt" data-p="x">CLOSE</button>`;
  pop(x);}

// ---------------------------------------------------------------- GEAR page (separate page · gear works only in battles)
let gPrev=null;   // v16-158: hero page preview of a hero you don't own (from Hero Collection)
let gRet=null,gsel=null,gfil='all',gsalv=0,gsort='pow',gpgFrom='';
function cleanGear(){const T=TE(),g=GR();for(const hid in g.eq){if(!T.G.h.own[hid]){delete g.eq[hid];continue;}for(const s in g.eq[hid])if(!itemById(g.eq[hid][s]))delete g.eq[hid][s];}slvSync();}
function gHero(){if(gPrev&&TE().HB[gPrev])return TE().HB[gPrev];
  {const T=TE(),h=gsel&&T.HB[gsel];if(h&&T.G.h.own[gsel]&&h.cat==='m'&&!h.soon)return h;} // v16-511: fast path – before, every frame of the hero page sorted ALL heroes by power (unitStats ×N) just to find the selected one
  const L=myMechs();if(!L.length)return null;if(!gsel||!L.find(h=>h.id===gsel))gsel=L[0].id;return TE().HB[gsel];}
function openGear(hid,si){cleanGear();if(hid)gsel=hid;tsi=si!=null?si:Math.min(CPX().best,NST-1);openTeam.render=renderGear;$('cpGear').classList.add('open');gpg='';renderGear();gPage(hid?'hero':'');$('gBody').scrollTop=0;}
// v16-228 (Marius 23 nov): the red-dot TRAIL – every dot leads to the next dot and says WHAT to do (LV UP / GEAR)
const GCAN={};function gearCan(h){try{const g=GR(),eq=g.eq[h.id]||{},sig=JSON.stringify(eq)+'|'+g.inv.length+'|'+g.inv.reduce((a,it)=>a+(it.lv||0)+it.r,0);const c=GCAN[h.id];if(c&&c.s===sig)return c.v;
  const ov=autoPlan(h,false),v=GSLOT.some(sl=>{const b=ov[sl.k];return b&&b.id!==(eq[sl.k]||0);});GCAN[h.id]={s:sig,v};return v;}catch(e){return false;}}
function heroWhy(h){if(!h||h.crew)return '';if(lvCan(h.id))return 'LV UP';if(gearCan(h))return 'GEAR';return '';}
const RDT=t=>t?'<b class="rdt">'+t+'</b>':'';
function lvCan(id){const T=TE(),G=T.G,l=T.lvOf(id),c=T.lvCap(id);if(T.isLinked&&T.isLinked(id)&&!(G.h.own[id]||{}).lg)return false;return l<c?T.lvHave(l)>=T.lvCost(l):c<T.hMax(id)&&T.ascHave(T.ascOf(id))>=T.ascCost(T.ascOf(id));}
// v16-175: hero in the battle team → cycle through the team; otherwise through all heroes (same order as the list)
function gNavList(){const h=gHero();if(!h||gPrev)return [];const tm=curTeamList().map(x=>x.id);if(tm.includes(h.id))return tm;let L=myMechs();
  if(gsort==='pow')L=L.slice().sort((a,b)=>pow(b)-pow(a));else if(gsort==='gr')L=L.slice().sort((a,b)=>(b.gr||0)-(a.gr||0)||stars(b)-stars(a));return L.map(x=>x.id);}
function gNav(d){if(gpg!=='hero')return;const L=gNavList();if(L.length<2)return;const i=Math.max(0,L.indexOf(gHero().id));gsel=L[(i+d+L.length)%L.length];
  const pg=$('gHero'),sc=pg.scrollTop;renderGear();gPage('hero');pg.scrollTop=sc;const cv=$('gHeroCv');cv.classList.remove('slL','slR');void cv.offsetWidth;cv.classList.add(d>0?'slL':'slR');}
// v16-303 (Marius 25 nov): SKILLS PANEL on the hero page – same panel (img/ui9/hs_panel.webp: gold ULTIMATE, 2 blue PASSIVES, violet TALENT) for every hero.
// Icons: img/ui9/hs_<heroId>.webp (ultimate) · hs_pas_<class>_<0|1>.webp (passives = per class) · hs_tal_<heroId>.webp (talent, else the old tal_<id>.webp). Missing icon → emoji.
const HS_X=[16.38,39.73,62.3,84.51],HS_Y=[46.9,46.4,46.4,45.2];
function hsSlot(i,src,src2,emo,name,tag,lock,k){return `<div class="hsS${lock?' lk':''}" data-sk="${k}" style="left:${HS_X[i]}%;top:${HS_Y[i]}%"><i>${emo}</i>${src?`<img src="${src}" alt="" onerror="${src2?`this.onerror=function(){this.remove()};this.src='${src2}'`:'this.remove()'}">`:''}${lock?`<u>🔒<small>${lock}</small></u>`:''}</div><div class="hsN" style="left:${HS_X[i]}%"><b>${name}</b></div>`;}
// v16-477 (Marius 6 dec): only Nova + Ronin have a big hs_tal_ picture – the others showed the phone emoji ⭐ (the 2-step onerror fallback failed) → pick the right picture directly
const HS_TAL=new Set(['m5_4','m5_11']),talImg=id=>HS_TAL.has(id)?'img/ui9/hs_tal_'+id+'.webp':'img/ui9/tal_'+id+'.webp';
function hsPanel(h){const P=pasOf(h),c=pasCls(h),my=h.gr===5&&!h.crew&&TAL[h.id],tl=talLv(h);
  let x='<div class="hsP"><div class="hsT">SKILLS</div>'+hsSlot(0,'img/ui9/hs_'+h.id+'.webp','','⚡',skOf(h).sk,'ULTIMATE','','u');
  for(let i=0;i<2;i++)x+=P[i]?hsSlot(i+1,'img/ui9/hs_pas_'+c+'_'+i+'.webp','',P[i].ic,P[i].n,'PASSIVE','','p'+i):hsSlot(i+1,'','','','PASSIVE','Epic +','EPIC+','');
  x+=my?hsSlot(3,talImg(h.id),'','⭐',TAL[h.id].n,'TALENT'+(tl?' '+['','I','II','III'][tl]:''),tl?'':'Lv '+TAL_LV[0],'t'):hsSlot(3,'','','','TALENT','Mythic only','MYTHIC','');
  return x+'</div>';}
function hsPop(h,k){if(!h||!k)return;const P=pasOf(h),c=pasCls(h);let t,img,ic,d;
  if(k==='u'){t=skOf(h).sk;img='img/ui9/hs_'+h.id+'.webp';ic='⚡';d=HSK[h.id]?HSK[h.id].skd:'';t+=' <small style="color:#ffb300">ULTIMATE</small>';}
  else if(k[0]==='p'){const p=P[+k[1]];if(!p)return;t=p.n+' <small style="color:#6ab8ff">PASSIVE</small>';img='img/ui9/hs_pas_'+c+'_'+k[1]+'.webp';ic=p.ic;d=p.d;}
  else{const TA=TAL[h.id];if(!TA)return;const tl=talLv(h);t=TA.n+' <small style="color:#d08cff">TALENT</small>';img=talImg(h.id);ic='⭐';
    d=TA.v.map((v,i)=>`<div style="margin-top:6px;opacity:${tl>i?1:.55}"><b style="color:${tl>i?'#7dff8a':'#c9b88a'}">${['I','II','III'][i]} · Lv ${TAL_LV[i]}${tl>i?' ✓':' 🔒'}</b><br>${TA.d(v)}</div>`).join('');}
  popW(t,`<div class="hsD"><div class="hsDi"><i>${ic}</i><img src="${img}" alt="" onerror="this.remove()"></div><div>${d}</div></div>`);}
const gTeam={rl:''},HV2T=()=>true; // v16-452 (Marius 30 nov: 'bagi pe live') HEROES page rework for everyone
function renderGear(){const T=TE(),G=T.G,g=GR(),h=gHero();
  $m('gGSB').innerHTML='<b>GEAR SUMMON</b><span><img src="img/gticket.webp" alt="">'+GSD().tk.toLocaleString()+'</span>';
  $m('gMoney').innerHTML=T.ESI+' '+T.nf(G.ess||0)+' &nbsp;'+T.GPI+' '+T.nf(G.gp||0);{const gm=$('gMoney');if(gm&&!gm.dataset.ri){gm.dataset.ri=1;gm.style.pointerEvents='auto';gm.style.cursor='pointer';gm.onclick=()=>popW('RESOURCES',TE().resHtml('ess'));}} // v16-99: Essence (hero levels) + Gear Parts (gear upgrades)
  tsel=curTeamList().map(x=>x.id);const team=tsel;let L=myMechs();
  if(gsort==='pow')L=L.slice().sort((a,b)=>pow(b)-pow(a));else if(gsort==='gr')L=L.slice().sort((a,b)=>(b.gr||0)-(a.gr||0)||stars(b)-stars(a));
  // BATTLE TEAM (5 places) – tap a place to change it (before / after)
  const tl=team.map(heroOf),tp=teamPower(tl),si=Math.max(0,Math.min(NST-1,tsi==null?CPX().best:tsi)),ep=enemyPower(si),col=tp>=ep*1.15?'#66bb6a':tp>=ep*.85?'#ffb300':'#ff5252';
  renderPeds(tl);
  $m('gTeam').innerHTML=`<div class="gtH">⚔️ BATTLE TEAM <span style="color:#c9b88a;font-size:10px;letter-spacing:0">for ALL battles</span><button data-g="best">${IMGI(glyphURL('bolt','#2a1000'))} AUTO BEST</button></div>
    <div class="gtP"><span>${IMGI(glyphURL('swords','#ffd54a'),'1em','-.12em')} ${pwF(tp)} <small>team power</small></span><span style="color:${col}">${tp>=ep*1.15?'EASY':tp>=ep*.85?'EVEN':'HARD'} <small>vs stage ${sLabel(si)} · ${pwF(ep)}</small></span></div>`+(()=>{const R=teamRoles(tl),miss=Object.keys(BROLE).filter(k=>!R.have.has(k));return `<div class="gtR"><div class="gtRi">${Object.keys(BROLE).map(k=>`<img src="${RLI(k)}" class="${R.have.has(k)?'on':''}" alt="${BROLE[k].n}">`).join('')}</div><div class="gtRt"><b>TEAM ROLES ${R.n}/5 · <span style="color:${R.bon?'#66ff99':'#c9b88a'}">${R.bon?'+'+Math.round(R.bon*100)+'% ATK &amp; HP':'no bonus'}</span></b><small>${miss.length?'missing: '+miss.map(k=>BROLE[k].n).join(', ')+' · 3 roles +5% · 4 +10% · 5 +15%':'all 5 roles – max bonus!'}</small></div></div>`;})()+bondsHTML(tl);
  if(HV2T()){const R=teamRoles(tl),miss=Object.keys(BROLE).filter(k=>!R.have.has(k)); // v16-451 TEST: compact BATTLE TEAM box (details → tap the roles)
    $m('gTeam').innerHTML=`<div class="gtH">⚔️ BATTLE TEAM<button data-g="best">${IMGI(glyphURL('bolt','#2a1000'))} AUTO BEST</button></div>
    <div class="gtP"><span>${IMGI(glyphURL('swords','#ffd54a'),'1em','-.12em')} ${pwF(tp)}</span><span style="color:${col}">${tp>=ep*1.15?'EASY':tp>=ep*.85?'EVEN':'HARD'} <small>vs stage ${sLabel(si)}</small></span></div>
    <div class="gtR" data-g="rlInfo"><div class="gtRi">${Object.keys(BROLE).map(k=>`<img src="${RLI(k)}" class="${R.have.has(k)?'on':''}" alt="${BROLE[k].n}">`).join('')}</div><div class="gtRt"><b>TEAM ROLES ${R.n}/5</b><em class="${R.bon?'':'no'}">${R.bon?'+'+Math.round(R.bon*100)+'% ATK &amp; HP':'no bonus'}</em></div><u>i</u></div>`+bondsHTML(tl);
    gTeam.rl=`<div class="pT">TEAM ROLES ${R.n}/5</div><div class="pD">${miss.length?'missing: '+miss.map(k=>BROLE[k].n).join(', ')+' · 3 roles +5% · 4 +10% · 5 +15%':'all 5 roles – max bonus!'}</div>`;}
  $m('gBagS').textContent=g.inv.length+'/'+GINV_();{const e=$('gBagS');if(e)e.style.color=g.inv.length>=GINV_()?'#ff6b6b':'';}
  {const C=collInfo();$m('gColS').textContent=C.reduce((a,c)=>a+c.n,0)+' / '+C.reduce((a,c)=>a+c.tot,0);}
  $m('gCnt').textContent=L.length+' heroes';
  {const K=T.linkInfo?T.linkInfo():null;$m('gLink').innerHTML=K&&K.on?`<div class="lkBox" data-g="lkInfo"><div class="lkH"><b>🔗 HERO LINK · Lv ${K.lv}${K.a?' · ASC '+K.a:''}</b><span>${K.max?'MAXED ✓ · all heroes Lv 300':(L.length-5)+' heroes linked · tap = info'}</span></div><div class="lkC">${K.ids.map(id=>{const h=T.HB[id];return `<div style="--c:${gcol(h)}" data-h="${id}"><img src="${portraitURL(h)}" alt=""><b>Lv ${T.lvOf(id)}</b></div>`;}).join('')}</div><div class="lkT">CORE 5 = your 5 strongest heroes · all the others get the level of the weakest one</div></div>`:'';}
  {const fe=$('gFlt');if(fe)fe.innerHTML=F3T()?`<div class="tFl" style="margin:6px 12px 0">${['all','tank','warrior','ranger','mage','support'].map(k=>`<button class="tFb${(openTeam.flt||'all')===k?' on':''}" data-rf="${k}">${k==='all'?'ALL':`<img src="${RLI(k)}" alt="">`}</button>`).join('')}</div>`:'';} // v16-449 TEST: role filter on the HEROES page too
  if(F3T()&&openTeam.flt&&openTeam.flt!=='all')L=L.filter(h=>bRoleOf(h)===openTeam.flt);
  $m('gSort').innerHTML=`<b data-g="best" class="gAB">${IMGI(glyphURL('bolt','#ffffff'),'1.1em','-.2em')} AUTO BEST</b>`+[['pow','POWER'],['gr','GRADE']].map(([k,n])=>`<b data-sort="${k}" class="${gsort===k?'on':''}">${n}</b>`).join('');   // v16-516 (Marius 7 dec: „nu mai avem auto pentru echipa cea mai bună”): AUTO BEST înapoi pe pagina HEROES
  const fz=T.canFuse?T.canFuse:()=>false;
  const HV2=HV2T();{const cg=$('cpGear');if(cg)cg.classList.toggle('hv2',HV2);if(HV2){const r1=document.querySelector('#gBody .gSumRow'),cb=document.querySelector('#gBody .gsGo.col');if(r1&&cb&&cb.parentNode!==r1)r1.appendChild(cb);}} // v16-451 TEST: HEROES page rework (less clutter)
  if(HV2){$m('gHeroes').innerHTML=L.length?L.map(m=>{const lk=T.isLinked&&T.isLinked(m.id),lu=lvCan(m.id);return `<div class="gh${m.id===gsel?' on':''}${team.includes(m.id)?' tm':''}" data-h="${m.id}" style="border-color:${gcol(m)}"><img src="${portraitURL(m)}">${bRoleOf(m)?`<img class="rr" src="${RLI(bRoleOf(m))}">`:''}${team.includes(m.id)?'<i>'+IMGI('img/ui5/ok.webp','10px','-1px')+'</i>':''}${RDT(team.includes(m.id)?heroWhy(m):'')}${fz(m.id)?'<b class="up">FUSE ✓</b>':''}<em class="lv${lu?' up':''}${lk?' lk':''}">Lv ${T.lvOf(m.id)}${lu?' ▲':''}</em><em class="st">${SL(m)}</em><b class="pw">⚔ ${pwF(pow(m))}</b><span>${m.n.split(',')[0]}</span></div>`;}).join(''):'<div class="gEmpty" style="grid-column:1/-1">No heroes yet – summon your first heroes!</div>';}
  else $m('gHeroes').innerHTML=L.length?L.map(m=>{const ng=heroGear(m.id).length;return `<div class="gh${m.id===gsel?' on':''}" data-h="${m.id}" style="border-color:${gcol(m)}"><img src="${portraitURL(m)}"><img class="rb" src="${roleBadge(clsOf(m))}">${bRoleOf(m)?`<img class="rr" src="${RLI(bRoleOf(m))}">`:''}${team.includes(m.id)?'<i>TEAM</i>'+RDT(heroWhy(m)):''}${fz(m.id)?'<b class="up">FUSE ✓</b>':''}<em class="st">${SL(m)}</em><em class="lv${lvCan(m.id)?' up':''}${T.isLinked&&T.isLinked(m.id)?' lk':''}">${T.isLinked&&T.isLinked(m.id)?'🔗':''}Lv ${T.lvOf(m.id)}${lvCan(m.id)?' ▲':''}</em>${ng?`<em class="gc">⚙${ng}</em>`:''}<b class="pw">⚔ ${pwF(pow(m))}</b><span>${m.n}</span></div>`;}).join(''):'<div class="gEmpty" style="grid-column:1/-1">No heroes yet – summon your first heroes!</div>';
  $m('gHSB').innerHTML='<b>HERO SUMMON</b><span><img src="img/ticket.webp" alt="">'+T.G.h.tk.toLocaleString()+'</span>';
  if(!h){$m('gMain').innerHTML=`<div class="gEmpty">You have no mechanic heroes yet.<br><br>${TKI} Summon your first heroes – they fight and wear gear.</div>`;$m('gStats').innerHTML='';$m('gBtns').innerHTML='';$m('gInfo').innerHTML='';$m('gHName').innerHTML='';renderBag(null);if(gpg==='hero')gPage('');if(gpg==='coll')renderColl();return;}
  const eq=g.eq[h.id]||{};const HSK_=setKeyOf(h,heroGear(h.id));const slotBox=sl=>{const it=itemById(eq[sl.k]),lv=SLV(h.id,sl.k),tr=slvTier(lv);return `<div class="gsl q-${sl.k}" data-s="${sl.k}">${it?itemCard(it,'','',it.set?(it.set===HSK_?'On':'Off'):''):''}${lv>1?`<b class="slvB${tr>=10?' mx':''}" style="--c:${SLV_COL[tr]}">+${lv}</b>`:''}</div>`;}; // v16-280: slot + in the corner, a new colour every +5 // v16-240 (Marius): set piece on the right class glows all the time
  const st=unitStats(h),st0=unitStats(h,{tool:null,helm:null,vest:null,glove:null,boots:null,chip:null});
  $m('gMain').innerHTML=GSLOT.map(slotBox).join('')+(hasSpr(h.id)?'':`<div class="gPor">${T.fbox(h,0,stars(h))}</div>`)+(T.SPLASH&&T.SPLASH[h.id]?'<button class="gArt2" data-g="art">🖼<small>ART</small></button>':'')+(window.TFORGE&&TFORGE.on()&&h.gr===5&&!h.crew&&!gPrev?TFORGE.slot(h.id):''); // fara-garaje: no TUNING bar any more → the Signature Tool always here // v16-403: with TUNING on (test account) the tool + chips live in the TUNING bar under SKILLS
  $m('gHName').innerHTML=`<b style="color:${gcol(h)}">${h.n} <em>${SL(h,1)}</em></b><small style="color:#e2c6ff;font-weight:900">Lv ${T.lvOf(h.id)}/${T.lvCap(h.id)}${T.ascOf(h.id)?' · <img class="ascI" src="img/ui9/asc_badge.webp" alt="Ascension"> ASC '+T.ascOf(h.id):''} · SKILL ${T.skLv(h.id)}</small><small>${IMGI(roleBadge(clsOf(h)),'1.3em','-.3em')} ${T.GRADES[h.gr||0]?T.GRADES[h.gr||0].n+' · ':''}${ROLE[clsOf(h)].n}${h.gr===5?' '+awkLine(h,1):''}</small>${rTag(h)}<small class="rBon" style="display:block;color:#9fe8ff;font-weight:800;font-size:.78em">${roleBonTxt(h)}</small><div class="gPow">${IMGI(PWU,'1.2em','-.22em')} ${pow(h).toLocaleString()}</div>`;
  $m('gInfo').innerHTML=hsPanel(h); // fara-garaje: Dyno / Tuning Chips bar removed (v16-403) // v16-303 (Marius 25 nov): hero page = skills, gear, stats only – SKILLS panel (4 fixed frames for all heroes); set info only in the gear popup
  $m('gStats').innerHTML=STROWS.map(([ic,n,f,fmt])=>{const a=f(st0),b=f(st),d=b-a;return `<div><span>${IMGI(glyphURL(ic,'#ffcc80'),'1.15em','-.25em')} ${n}</span><b>${fmt(b)}</b><em>${Math.abs(d)>1e-6?'+'+String(fmt(d)).replace('+',''):''}</em></div>`;}).join('');
  const inT=team.includes(h.id);
  const lvRdy=T.lvOf(h.id)<T.lvCap(h.id)&&T.lvHave(T.lvOf(h.id))>=T.lvCost(T.lvOf(h.id))||T.lvOf(h.id)===T.lvCap(h.id)&&T.lvCap(h.id)<T.hMax(h.id)&&T.ascHave(T.ascOf(h.id))>=T.ascCost(T.ascOf(h.id));
  const gC=inT&&!h.crew&&gearCan(h);
  $m('gBtns').innerHTML=`<button class="cpGo gLvB${lvRdy?' rdy':''}" data-g="lvl">${T.ESI} LEVEL UP · Lv ${T.lvOf(h.id)}${lvRdy?' ▲':''}${lvRdy&&inT?'<i class="rdd"></i>':''}</button><button class="cpGo ${inT?'tmo':'tm'}" data-g="${inT?'tout':'tin'}">${inT?'✖ LEAVE TEAM':'➕ ADD TO TEAM'}</button><button class="cpGo" data-g="auto">${IMGI('img/ui2/i_energy.webp','1.4em','-.4em')} AUTO EQUIP${gC?'<b class="rdt" style="right:8%;top:6%">NEW GEAR</b>':''}</button><button class="cpGo alt" data-g="none">UNEQUIP ALL</button>`;
  if(gPrev===h.id){$m('gBtns').innerHTML=`<div class="gPrevN">🔒 NOT IN YOUR COLLECTION · stats at Lv 1, no gear</div><button class="cpGo" data-g="hsum">${TKI} GET IT FROM HERO SUMMON</button>`;$('gHName').insertAdjacentHTML('afterbegin','<div class="gPrevT">PREVIEW</div>');}
  {const NL=gNavList(),on=NL.length>1,tm=on&&curTeamList().some(x=>x.id===h.id);['gNavL','gNavR'].forEach(id=>{const e=$(id);if(e)e.style.display=on?'':'none';});const c=$('gNavC');if(c)c.textContent=on?(tm?'TEAM ':'')+(NL.indexOf(h.id)+1)+'/'+NL.length:'';}
  renderBag(h);if(gpg==='salv')renderSalv();if(gpg==='coll')renderColl();}
function renderBag(h){const T=TE(),g=GR();
  $m('gFil').innerHTML=[['all','ALL','bag'],...GSLOT.map(s=>[s.k,s.n,s.ic])].map(([k,n,ic])=>`<button class="gf${gfil===k?' on':''}" data-f="${k}"><img src="${glyphURL(ic,gfil===k?'#2a1000':'#ffd54a')}" alt="${n}"></button>`).join('');
  $m('gBagFor').innerHTML=h?`for <b style="color:${gcol(h)}">${h.n}</b> · ${gfil==='all'?'ALL GEAR':GS[gfil].n.toUpperCase()}`:'';
  $m('gBagN').innerHTML=`BAG <b${g.inv.length>=GINV_()?' style="color:#ff6b6b"':''}>${g.inv.length}</b>/${GINV_()} &nbsp;${TE().GPI} <b>${TE().nf(TE().G.gp||0)}</b>`;
  const inv=g.inv.filter(it=>gfil==='all'||it.s===gfil).sort((a,b)=>b.r-a.r||b.lv-a.lv||a.s.localeCompare(b.s));
  $m('gInv').innerHTML=inv.length?'<div class="gGrid">'+inv.map(it=>{const o=ownerOf(it);const oh=o&&T.HB[o];return '<div class="gSlot">'+itemCard(it,o?`<img class="own" src="${portraitURL(oh)}" style="border-color:${gcol(oh)}">`:'',h&&o===h.id?'mine':o?'used':'',it.set&&h&&setKeys(h).includes(it.set)?'On':'')+'</div>';}).join('')+'</div>':'<div class="gEmpty">No gear here yet. Win battles to find gear!</div>';}
// v16-47: the 5 battle-team heroes stand on the pedestals of Marius' HEROES page (animated idle pose)
const PEDX=[.1,.262,.423,.582,.742,.903]; // v16-379: Marius' new picture with 6 pedestals (img/ui2/heroes_h.webp)
function renderPeds(tl){const T=TE();let x='';for(let k=0;k<TMAX;k++){const h=tl[k];x+=`<div class="gPed${h&&h.id===gsel&&gpg==='hero'?' on':''}" data-ts="${k}" style="left:${PEDX[k]*100}%">${h?(hasSpr(h.id)?'':`<img class="pp" src="${portraitURL(h)}" style="border-color:${gcol(h)}">`)+`<span style="color:${gcol(h)}">${String(h.n).split(',')[0]}</span><i>${h.crew?'CREW':SL(h)}</i>`+RDT(heroWhy(h)):'<b>+</b>'}</div>`;}
  $m('gPeds').innerHTML=x;pedList=tl;}
let pedList=[],pedRaf=0,gpg='',pedT0=0;
function pedLoop(t){pedRaf=0;const cg=$('cpGear');if(!cg.classList.contains('open'))return;pedRaf=requestAnimationFrame(pedLoop);if(t-pedT0<50)return;pedT0=t;const s=t/1000;
  if(gpg===''){const cv=$('gPedCv'),r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    const X=cv.getContext('2d');X.clearRect(0,0,W,H);pedList.forEach((h,k)=>{if(h&&hasSpr(h.id))pose(X,h.id,'idle',s+k*.37,0,W*PEDX[k],H*.875,H*.42,1);});}
  else if(gpg==='hero'){const h=gHero(),cv=$('gHeroCv'),r=cv.getBoundingClientRect();if(!h||!r.width)return;const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    const X=cv.getContext('2d');X.clearRect(0,0,W,H);X.imageSmoothingQuality='high';if(!hdPose(X,h.id,s,W*.5,H*.93,H*.62)&&hasSpr(h.id))pose(X,h.id,'idle',s,0,W*.5,H*.93,H*.62,1);}}
// v16-252 (Marius: "the hero in the middle is not HD"): HERO page = HD idle (tools/v8_hero.py with HD=1 → img/hero/hd_<id>.webp, idle row at 2.4×).
// Only the hero on the page is loaded; the previous one is dropped (memory on cheap phones). Others keep the normal sprite.
const HDM={"m5_11":{"cw":356,"uw":197.8,"ax":110.0,"rows":[[0,454,252.2,250.0]]},"m5_10":{"cw":327,"uw":181.7,"ax":92.8,"rows":[[0,463,257.2,255.0]]},"m4_6":{"cw":353,"uw":196.1,"ax":95.5,"rows":[[0,453,251.7,248.3]]},"m4_7":{"cw":347,"uw":192.8,"ax":101.7,"rows":[[0,448,248.9,246.7]]},"m4_8":{"cw":311,"uw":172.8,"ax":82.2,"rows":[[0,440,244.5,241.7]]},"m4_9":{"cw":319,"uw":177.2,"ax":81.1,"rows":[[0,443,246.1,243.9]]},"m4_10":{"cw":416,"uw":231.1,"ax":110.0,"rows":[[0,440,244.5,242.2]]},"m5_9":{"cw":365,"uw":202.8,"ax":109.4,"rows":[[0,454,252.2,250.6]]},"m5_7":{"cw":386,"uw":214.4,"ax":117.8,"rows":[[0,468,260.0,257.2]]},"m5_0":{"cw":421,"uw":233.9,"ax":111.1,"rows":[[0,487,270.6,267.2]]},"m5_1":{"cw":354,"uw":196.7,"ax":104.4,"rows":[[0,463,257.2,255.6]]},"m5_2":{"cw":351,"uw":195.0,"ax":85.0,"rows":[[0,461,256.1,253.9]]},"m5_3":{"cw":418,"uw":232.2,"ax":123.9,"rows":[[0,533,296.1,293.3]]},"m5_4":{"cw":337,"uw":187.2,"ax":97.8,"rows":[[0,450,250.0,247.2]]},"m5_5":{"cw":369,"uw":205.0,"ax":94.4,"rows":[[0,512,284.4,282.2]]},"m5_6":{"cw":353,"uw":196.1,"ax":101.1,"rows":[[0,469,260.6,257.8]]},"m4_0":{"cw":378,"uw":210.0,"ax":100.0,"rows":[[0,475,263.9,261.7]]},"m4_1":{"cw":343,"uw":190.6,"ax":90.0,"rows":[[0,461,256.1,253.9]]},"m4_2":{"cw":377,"uw":209.4,"ax":107.2,"rows":[[0,460,255.6,253.3]]},"m4_3":{"cw":315,"uw":175.0,"ax":101.1,"rows":[[0,446,247.8,245.6]]},"m4_4":{"cw":335,"uw":186.1,"ax":97.2,"rows":[[0,462,256.7,254.4]]},"m4_5":{"cw":316,"uw":175.6,"ax":107.2,"rows":[[0,465,258.3,255.0]]},"m3_0":{"cw":272,"uw":151.1,"ax":70.6,"rows":[[0,448,248.9,246.7]]},"m3_1":{"cw":345,"uw":191.7,"ax":96.7,"rows":[[0,460,255.6,252.8]]},"m3_2":{"cw":308,"uw":171.1,"ax":95.6,"rows":[[0,452,251.1,248.9]]},"m3_3":{"cw":334,"uw":185.6,"ax":92.2,"rows":[[0,463,257.2,255.0]]},"m3_4":{"cw":296,"uw":164.4,"ax":81.7,"rows":[[0,466,258.9,256.7]]},"m3_5":{"cw":301,"uw":167.2,"ax":91.7,"rows":[[0,445,247.2,245.0]]},"m3_6":{"cw":300,"uw":166.7,"ax":92.2,"rows":[[0,449,249.4,247.8]]}};
let hdId='',hdIm=null;
function hdPose(X,id,t,x,y,hgt){if(studioFrames[id])return studioMenu(X,id,'idle',t,0,x,y,hgt,1);const v=HDM[id];if(!v)return false;if(hdId!==id){hdId=id;hdIm=new Image();hdIm.decoding='async';hdIm.src='img/hero/hd_'+id+'.webp';}
  if(!hdIm.complete||!hdIm.naturalWidth)return false;const R=v.rows[0],c=Math.floor(t*8)%8,k=hgt/215;X.save();X.translate(x,y);
  X.drawImage(hdIm,c*v.cw,R[0],v.cw,R[1],-v.ax*k,-R[3]*k,v.uw*k,R[2]*k);X.restore();return true;}
function pedGo(){if(!pedRaf)pedRaf=requestAnimationFrame(pedLoop);}
// v16-51: HERO COLLECTION page (battle bonus). Until Marius' picture arrives it is drawn with CSS.
// v16-52: HERO COLLECTION on Marius' picture (img/ui4/coll.webp, 1024×1536) – positions in % of the picture
const cP=(x,y,w,h)=>`left:${x/10.24}%;top:${y/15.36}%;width:${w/10.24}%;height:${h/15.36}%;`;
const CROWY=[610,742,870,998,1122,1247],GSH={hp:'HP',atk:'ATK',def:'DEF',crit:'CRIT',cdmg:'CRIT DMG',aspd:'SPEED',en:'SKILL DMG'};
const cbTxt=t=>t.every(([,v])=>v===t[0][1])?t.map(([k])=>GSH[k]).join(' · ')+' +'+t[0][1]+'%':t.map(([k,v])=>GSH[k]+' +'+v+'%').join(' ');
function renderColl(){const T=TE(),C=collInfo(),tot=C.reduce((a,c)=>a+c.tot,0),n=C.reduce((a,c)=>a+c.n,0),b=collBon();
  const act=Object.keys(b).filter(k=>b[k]).map(k=>GSTAT[k].n+' +'+b[k]+'%');
  let x=`<div class="gcPic"><img class="gcBg" src="img/ui4/coll.webp" alt="HERO COLLECTION">
   <div class="gcA" data-g="cback" style="${cP(13,33,112,112)}border-radius:50%"></div>
   <div class="gcL gcN2" style="${cP(858,64,150,54)}">${n} / ${tot}</div>
   <div class="gcBar2" style="${cP(101,491,823,34)}"><i style="width:${tot?Math.round(n/tot*100):0}%"></i><span>${act.length?'ACTIVE: '+act.join(' · '):'COMPLETE A COLOR = BONUS FOR ALL HEROES'}</span></div>`;
  C.forEach(c=>{const g=T.GRADES[c.gr],ok=c.tot&&c.n>=c.tot,y=CROWY[c.gr];
    x+=`<div class="gcA" data-gcr="${c.gr}" style="${cP(20,y-58,970,116)}"></div>
     <div class="gcL gcK${ok?' ok':''}" style="${cP(381,y-31,96,62)}">${c.n}/${c.tot}</div>
     <div class="gcL gcB${ok?' ok':''}" style="${cP(500,y-31,308,62)}"><b>${cbTxt(CBON[c.gr])}</b><small>${ok?'✓ ACTIVE · ALL HEROES':c.gr===5?'LOCKED · MYTHIC = SUMMON':'LOCKED · ALL HEROES'}</small></div>
     <div class="gcCh${ok?' ok':''}" style="${cP(835,y-52,138,104)}"><img class="gcOk" src="img/ui5/${ok?'ok':'lock'}.webp" alt="${ok?'done':'locked'}"></div>`;});
  x+=`<div class="gcL gcGo" data-g="hsum" style="${cP(200,1352,624,92)}">HERO SUMMON</div></div>`;
  // v16-161: STAR COLLECTION
  x+=`<div class="gcSub scT">★ STAR COLLECTION</div><div class="scP">When <b>ALL</b> your heroes of a color reach a step, <b>every battle hero</b> gets the bonus. Missing heroes count as not reached.</div>`;
  scInfo().forEach(c=>{const g=T.GRADES[c.gr],B=SC_B[c.gr],tot=B.map(([st,a])=>GSH[st]+' +'+a.slice(0,c.steps).reduce((p,q)=>p+q,0)+'%').join(' · ');
    x+=`<div class="scR" style="--c:${g.c}"><div class="scH"><b>◆ ${g.n.toUpperCase()}</b><span>${c.steps?'ACTIVE: '+tot:'no step yet'}</span></div><div class="scS">${SC_TH[c.gr].map((t,i)=>{const ok=i<c.steps,nx=!ok&&i===c.steps;return `<i class="${ok?'ok':nx?'nx':''}"><b>${c.gr===5?'AWK '+TE().ROM[t]:'+'+t}</b><small>${B.map(([st,a])=>GSH[st]+' +'+a[i]+'%').join('<br>')}</small></i>`;}).join('')}</div>${c.next!=null&&c.tot?`<div class="scN">Next: all ${c.tot} heroes at <b>${c.gr===5?'Awakened '+TE().ROM[c.next]:'+'+c.next}</b> · ${c.low} hero${c.low>1?'es':''} still below</div>`:c.tot?'<div class="scN ok">✓ COMPLETE</div>':''}</div>`;});
  // v16-375: CRYSTAL COLLECTION (same row kit as the STAR COLLECTION)
  {const ci=cryInfo(),G6=T.GRADES;x+=`<div class="gcSub scT" id="gcCry">${CRYI} CRYSTAL COLLECTION</div><div class="scP">Every <b>new hero</b> and every <b>+</b> gives ${CRYI} <b>Torque Crystals</b> – the higher the grade, the more. Crystals are never spent: they open steps with a bonus for <b>every battle hero</b>.</div>
    <div class="scR cryR" style="--c:#43e05a"><div class="scH"><b>${CRYI} ${ci.n.toLocaleString()} <small style="color:#9fb0c0">/ ${ci.mx.toLocaleString()}</small></b><span>STEP ${ci.steps} / ${CRY_T.length}${ci.next?' · next at '+ci.next.toLocaleString():' · COMPLETE'}</span></div>
    <div class="cryBar"><i style="width:${Math.min(100,ci.n/CRY_T[CRY_T.length-1]*100)}%"></i></div>
    <div class="cryG">${[0,1,2,3,4,5].map(gr=>`<span style="color:${G6[gr].c}">◆ ${G6[gr].n}<b>${ci.by[gr].toLocaleString()}<small>/${ci.bm[gr].toLocaleString()}</small></b><small>new ${CRY_NEW[gr]} · ${gr===5?'Awakening':'each +'} ${CRY_PLUS[gr]}</small></span>`).join('')}</div>
    <div class="scS cryS">${CRY_T.map((t,i)=>{const ok=i<ci.steps,nx=!ok&&i===ci.steps;return `<i class="${ok?'ok':nx?'nx':''}"><b>${t>=1000?(t/1000).toFixed(t%1000?1:0)+'K':t}</b><small>${CRY_B[i].length>2?'HP/ATK/DEF +'+CRY_B[i][0][1]+'%':CRY_B[i].map(([st,v])=>GSH[st]+' +'+v+'%').join('<br>')}</small></i>`;}).join('')}</div></div>`;}
  x+=`<div class="gcSub">YOUR HEROES · tap a color above to jump to it</div>`;
  C.forEach(c=>{const g=T.GRADES[c.gr],L=T.HEROES.filter(h=>h.cat==='m'&&!h.soon&&h.gr===c.gr);
    x+=`<div class="gcRow${c.tot&&c.n>=c.tot?' ok':''}" id="gcr${c.gr}" style="--c:${g.c};--c3:${g.c}33"><div class="wR g${c.gr} gcHd"><span class="gn">◆ ${g.n.toUpperCase()}</span><span class="gk">${c.n} / ${c.tot}${c.tot&&c.n>=c.tot?' <img src="img/ui5/ok.webp" alt="">':''}</span></div>
     <div class="gcHs">${L.map(h=>{const d=T.G.h.disc[h.id];return `<img class="${d?'':'no'}" src="${portraitURL(h)}" ${d&&T.G.h.own[h.id]?`data-h="${h.id}"`:d?'':`data-hx="${h.id}"`} alt="">`;}).join('')}</div></div>`;});
  x+=`<div class="gcTot"><small style="color:#9fb0c0">The bonus works in the campaign and in the Arena. Summon new heroes to fill the collection.</small></div>`;
  morph($('gcW'),x);}
function gPage(p){gpg=p;['gHero','gBag','gSalv','gColl'].forEach(id=>$(id).classList.toggle('open',id==={hero:'gHero',bag:'gBag',salv:'gSalv',coll:'gColl'}[p]));if(p==='coll'){renderColl();$('gColl').scrollTop=0;}if(p==='bag')$('gInv').scrollTop=0;if(p==='hero')$('gHero').scrollTop=0;if(p==='salv'){svPick=null;renderSalv();}renderPeds(pedList);pedGo();}
// v16-47: SALVAGE page – up to 20 free (not worn) items at once, auto-picked by grade; tap an item to keep it
// v16-161 (tester Wazza4ever: "I can only salvage Common/Uncommon, one by one is annoying"): the grade chips and "tap to keep" had no click handler → fixed;
// the chosen grades are saved, SALVAGE ALL takes every free piece of those grades (not only 20), AUTO SALVAGE salvages new campaign drops of those grades (set pieces never)
let svPick=null,svSkip=new Set();const svGG=()=>{const g=GR();if(!g.svG)g.svG=[1,1,0,0,0,0];return g.svG;};
function svList(all){const g=GR(),G0=svGG(),L=g.inv.filter(it=>!ownerOf(it)&&it.r<6&&G0[it.r]&&!svSkip.has(it.id)).sort((a,b)=>a.r-b.r||a.lv-b.lv);return all?L:L.slice(0,20);}
const svAuto=it=>{const g=GR();return !!g.asv&&it.r<6&&svGG()[it.r];};
function svFx(n,sum){const T=TE(),b=$('svGo');try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}const o=document.createElement('div');o.className='svFx';o.innerHTML=`<img src="img/ui2/i_scrap.webp"><b>+${GPN(sum)}</b><small>${n} item${n>1?'s':''} salvaged</small>`;$('gSalv').appendChild(o);setTimeout(()=>o.remove(),1700);}
function renderSalv(){const T=TE(),svG=svGG();const L=svList(),A=svPick=svList(1);let sum=0;A.forEach(it=>sum+=salvageV(it));
  $m('svSlots').innerHTML=Array.from({length:20},(_,k)=>{const it=L[k];return `<div class="svS" style="left:${[8.5,25.6,42.7,59.6,76.7][k%5]}%;top:${[33.7,44.3,54.9,65.4][k/5|0]}%">${it?`<div data-sx="${it.id}">${itemCard(it)}</div>`:''}</div>`;}).join('');
  $m('svInfo').innerHTML=`<div class="svT">${A.length?`<b>${A.length}</b> item${A.length>1?'s':''} · <b class="g">+${GPN(sum)}</b> <small style="color:#ffd54a">+ ${TE().ESI} Essence</small>`:'Nothing to salvage'}</div><div class="svC">${T.GRADES.slice(0,6).map((gr,i)=>`<b data-sv="${i}" class="${svG[i]?'on':''}" style="--c:${gr.c}">${gr.n.toUpperCase()}</b>`).join('')}</div>`;
  $('svGo').innerHTML=A.length?`SALVAGE ALL ${A.length}`:'—';$('svGo').classList.toggle('dis',!A.length);
  $m('svHelp').innerHTML=`<div class="gNote">${IMGI('img/ui2/i_scrap.webp','1.3em','-.35em')} Gear that a hero wears is never salvaged. <b>Tap the grades</b> to choose what goes in (saved) · tap an item to keep it${svSkip.size?` · <u data-g="svReset">show kept items (${svSkip.size})</u>`:''}</div><button class="svAuto${GR().asv?' on':''}" data-g="svAuto">AUTO SALVAGE · ${GR().asv?'ON':'OFF'}<small>new gear of the chosen grades (campaign + Gear Summon) is salvaged at once · set pieces never</small></button>`;}
function cmpForHero(h,ov,xp,xc){return cmpBlock(unitStats(h),unitStats(h,ov),pow(h),pow(h,ov),xp,xc);}
let gstar='';function popItem(id,keep){const T=TE(),G=T.G,g=GR(),it=itemById(id);if(!it)return;const h=gHero(),sl=GS[it.s],st=GSTAT[sl.st],o=ownerOf(it),oh=o&&T.HB[o];gsalv=0;gstar='';
  // v16-47: Marius' item card (img/ui2/item_f.webp): icon · name plate · 4 stat lines · EQUIP (green) / UPGRADE (blue) / SALVAGE (orange)
  const rows=[`<div class="iSt main">${IMGI(glyphURL(st.ic,st.col),'1.1em','-.22em')} ${st.n} <b>+${mainV(it)}%</b></div>`,...it.sub.map(([k,v])=>`<div class="iSt">${IMGI(glyphURL(GSTAT[k].ic,GSTAT[k].col),'1.1em','-.22em')} ${GSTAT[k].n} <b>+${subV(it,v)}%</b></div>`)];
  while(rows.length<3)rows.push('<div class="iSt e">—</div>');
  rows.push(oh?`<div class="iSt ow">${IMGI(portraitURL(oh),'1.4em','-.4em')} worn by <b style="color:${gcol(oh)}">${oh.n}</b></div>`:`<div class="iSt ow">${IMGI('img/ui2/i_key.webp','1.2em','-.3em')} free · in the bag</div>`);
  const mx=it.lv>=gMax(it),c=mx?0:gpCost(it);
  let b1='';if(h){b1=o===h.id?`<button class="b1" data-p="ueq" data-it="${it.id}">UNEQUIP</button>`:`<button class="b1" data-p="eq" data-it="${it.id}">EQUIP<small>on ${h.n}</small></button>`;}else b1='<button class="b1 dis">EQUIP</button>';
  let x=`<div class="itW"><button class="itX" data-p="x">✕</button><div class="itHave" title="Your Gear Parts">${TE().GPI}<span><small>YOU HAVE</small>${T.nf(G.gp||0)}</span></div><div class="itIc">${itemCard(it)}</div>
   <div class="itNm"><b style="color:${GG(it.r).c}">${itemName(it)}</b><small>${GG(it.r).n} ${sl.n} · ${it.r>=6?starsH(it.sr||0,1,1)+' '+(it.sr||0)+'/'+GSTARMAX6+' · ':''}+${it.lv} / +${GLV_MAX}</small>${it.set?`<small class="itSet">${IMGI(roleBadge(it.set),'1.2em','-.3em')} ${SETS[it.set].n.toUpperCase()} SET · ${ROLE[it.set].n} only</small>`:''}</div>
   <div class="itSt">${rows.slice(0,4).join('')}</div>
   <div class="itBt">${b1}<button class="b2${mx||(G.gp||0)<c||!o?' dis':''}" data-p="${mx?'':'up'}" data-it="${it.id}">${mx?'MAX +'+GLV_MAX:!o?`${IMGI('img/ui2/i_forge.webp','1.5em','-.45em')}UPGRADE<small>equip first</small>`:`${IMGI('img/ui2/i_forge.webp','1.5em','-.45em')}UPGRADE<small>${GPN(c)}</small>`}</button><button class="b3" data-p="salv" data-it="${it.id}">${IMGI('img/ui2/i_scrap.webp','1.5em','-.45em')}SALVAGE<small>+${GPN(salvageV(it))}</small></button></div></div><div class="itMore">`;
  x+=`<div class="gNote slvN">🔧 The <b>+</b> belongs to the hero's <b>${sl.n.toUpperCase()} SLOT</b>, not to the piece${o?` · <b style="color:${SLV_COL[slvTier(it.lv)]}">${oh?oh.n:''} ${sl.n} slot +${it.lv}</b>`:''}. Swap the piece – the + stays on the slot.</div>`;
  if(o&&ILV_ST[sl.st]){const l=iLvOf(it);x+=`<div class="gNote">📈 <b style="color:${iLvCol(l)}">LVL ${l}</b> = level of ${oh?oh.n:'the hero'} · every LVL <b>+0.1%</b>, every 10 LVL <b>BOOST +5%</b> ${st.n} → now <b style="color:${iLvCol(l)}">+${ILV_P(l)}%</b></div>`;}
  if(h){const cur=itemById((g.eq[h.id]||{})[it.s]);
    if(o===h.id){x+=`<div class="cpSec">IF YOU UNEQUIP IT FROM ${h.n.toUpperCase()}</div>`+cmpForHero(h,{[it.s]:null},[],[`${sl.n} slot becomes empty`]);}
    else{const xc=[],xp=[];if(cur)xc.push(`Replaces <b style="color:${GG(cur.r).c}">${itemName(cur)}</b> Lv ${cur.lv} (goes back to the bag)`);
      if(oh){const d=pow(oh)-pow(oh,{[it.s]:null});xc.push(`Taken from <b>${oh.n}</b> (his power −${pwF(d)})`);}
      x+=`<div class="cpSec">BEFORE / AFTER ON ${h.n.toUpperCase()}</div>`+cmpForHero(h,{[it.s]:it},xp,xc);}}
  if(it.set&&SETS[it.set]){const L=h&&setKeys(h).includes(it.set)?heroGear(h.id).filter(o=>o.set===it.set):[],same=setSame(L.some(o=>o.id===it.id)?L:[...L,it]);const inL=L.some(o=>o.id===it.id);x+=`<div class="cpSec">${SETS[it.set].n.toUpperCase()} SET · ${ROLE[it.set].n.toUpperCase()} HEROES ONLY</div>`+(inL?'':`<div class="setBl"><div class="on"><b>${setIco(it)}</b><span>SET STAT of this piece: ${GSTAT[it.ss||'atk'].n} +${setPct(it,same)}%</span><i>✦</i></div></div>`)+(L.length?`<div class="pD" style="margin:4px 0 0">Set pieces on ${h.n}:</div>`+setBlock(it.set,L.length,L,it.id):'');}
  // v16-89: STARS (merge an identical free piece) and ASCEND (Mythic ★5 + 1 more Mythic of the same slot)
  {const sr=it.sr||0,f=starFood(it),nm=`${GG(it.r).n} ${sl.n}`,fx=f?`<div class="iFood">${itemCard(f)}<span>uses <b style="color:${GG(f.r).c}">${itemName(f)}</b> ${gLvTxt(f)}<br><small>free piece from the bag · it is gone after</small></span></div>`:`<div class="pD">Needs one more <b style="color:${GG(it.r).c}">${nm}</b> in the bag (not worn).</div>`;
   const SM=gsMax(it);if(sr<SM){x+=`<div class="cpSec">${STI('on')} STARS ${sr} / ${SM}<button class="gGd" data-p="gguide" data-it="${it.id}">?</button></div><div class="iUp">${st.n}: <b>+${mainV(it)}%</b> ➜ <b class="up">+${mainV({...it,sr:sr+1})}%</b> <small>(★${sr} ➜ ★${sr+1}${' · +'+((ASC_STEP-1)*100).toFixed(1)+'% each star'+((sr+1)%5===0&&sr+1>5?' · NEW STAR COLOR + NEW STAT':'')})</small></div>${fx}<button class="cpGo${f?'':' dis'}" data-p="${f?'star':''}" data-it="${it.id}">${STI('on')} STAR UP</button>`;}
   // v16-121 (Marius): ASCEND merge removed – Ascended only from Gear Summon, campaign battles (ch. 30+) and Idle Rewards
   else if(SM)x+=`<div class="cpSec">${STI('asc')} STARS ${sr} / ${SM} · MAX</div>`;}
  if(!mx){const nx={...it,lv:it.lv+1};x+=`<div class="cpSec">UPGRADE</div><div class="iUp">${st.n}: <b>+${mainV(it)}%</b> ➜ <b class="up">+${mainV(nx)}%</b> <small>(+${it.lv} ➜ +${it.lv+1}${(it.lv+1)%5===0?' · <b style="color:#ffd54a">BONUS!</b>':''})</small></div><div class="iUp iCost">Cost: <b>${GPN(c)}</b> · You have: <b class="${(G.gp||0)<c?'no':'up'}">${GPN(G.gp||0)}</b>${(G.gp||0)<c?` <small>(need ${T.nf(c-(G.gp||0))} more)</small>`:''}</div>`;}
  x+=`<div class="cpSec">ENHANCE BONUSES · +${it.lv} / +${GLV_MAX}</div><div class="gmsL">${GMS_LIST().map(([l,t])=>`<div class="${it.lv>=l?'on':it.lv<l&&it.lv>=l-5?'nx':''}"><b>+${l}</b><img src="img/ui9/gms_${GMS_MM[l]?'main':'sub'}.webp" alt=""><span>${t}</span><i>${it.lv>=l?'✓':it.lv>=l-5?'NEXT':'🔒'}</i></div>`).join('')}</div>`;
  x+='</div>';
  if(keep)morph($('cpPopBox'),x);else pop(x);$('cpPopBox').classList.add('itPop');}
// v16-93 GEAR GUIDE – how gear gets stronger than Mythic, with pictures (Marius: "doar scris nu se vede")
let gdBack='';function gearGuide(back){gdBack=back||'';const T=TE(),sl='tool',st=GSTAT[GS[sl].st];
  const it=(r,sr,lv)=>({id:'gd'+r+'_'+sr,s:sl,r,lv:lv||1,sr:sr||0,sub:[]}),M0=it(5,0,GLV_MAX),M5=it(5,5),A5=it(6,5),A0=it(6,0);
  let g='';for(let r=0;r<=6;r++)g+=`<div>${itemCard(it(r,r===6?5:0,1))}<b style="color:${GG(r).c}">${GG(r).n.toUpperCase()}</b></div>`;
  let L='';for(const l of [1,25,50,75,100])L+=`<span><b>+${l}</b></span><span>Mythic</span><span>${st.n} <b>+${mainV(it(5,0,l))}%</b></span>`;for(const [l,sr] of [[1,0],[50,0],[100,0],[100,20]])L+=`<span><b>+${l}</b> ${starsH(sr,1,sr?0:1)}</span><span style="color:${ASC.c}">Ascended ★${sr}</span><span>${st.n} <b>+${mainV(it(6,sr,l))}%</b></span>`;
  const x=`<div class="gdW"><h2>GEAR GUIDE</h2><div class="sub">HOW GEAR GETS STRONGER THAN MYTHIC</div>
  <div class="gdS"><div class="gdH"><i>1</i>7 GRADES</div><div class="gdG">${g}</div>
   <div class="gdT">Common ➜ Mythic come from <b>Gear Summon</b>, the Campaign and Dungeons.<br><b style="color:${ASC.c}">ASCENDED</b> is the new grade above Mythic.</div></div>
  <div class="gdS"><div class="gdH"><i>2</i>ENHANCE +1 – +${GLV_MAX} · ALL GRADES</div>
   <div class="gdEq">${itemCard(it(5,0,1))}<em class="to">➜</em>${itemCard(M0)}</div>
   <div class="gdT"><b>Every grade</b> (Ascended too): ENHANCE with Gear Parts up to <b>+${GLV_MAX}</b> – the <b>+ stays on the hero's SLOT</b> when you swap the piece. Every <b>+5</b> unlocks a bonus: extra stats <b>+${(GMS_SK*100).toFixed(1)}%</b> each, <b>+45</b> = main stat ×${GMS_MM[45]}, <b>+50</b> = main stat ×${GMS_MM[50].toFixed(2)}, <b>+75</b> and <b>+100</b> = main stat ×${GMS_MM[100]} each.<br><b style="color:${ASC.c}">ASCENDED</b> with the same + is always <b>stronger than a Mythic</b>. Ascended also get <b>stars ★1 – ★20</b> (another Ascended piece of the same slot = +1 star).<br><b>A Mythic can NOT become Ascended</b> – Ascended only drops (see 3).</div>
   <div class="gdL">${L}</div></div>
  <div class="gdS"><div class="gdH"><i>3</i>${STI('asc')} <span style="color:${ASC.c}">ASCENDED · WHERE TO FIND</span></div>
   <div class="gdEq">${itemCard(A0)}<em class="vs">🎁<small>DROP<br>ONLY</small></em></div>
   <div class="gdT"><b style="color:${ASC.c}">ASCENDED</b> pieces cannot be made – they only <b>drop</b>:<br>• <b>Gear Summon</b> (0.02%)<br>• <b>Campaign battles</b> from stage ${sLabel(ASC_CH*20)} (more and more up to stage ${sLabel(999)})<br>• <b>Idle Rewards</b> from stage ${sLabel(ASC_CH*20)} (small chance for every hour in the chest)<br>• <b>Class Towers</b> floors 350 · 380 · 410 · 440 · 470 · 500 (a full Ascended set of the class)<br>Ascended pieces go up to <b>★20</b> (new star color + new stat every 5).<br>Open an Ascended piece ➜ <b>${STI('asc')} STAR UP</b> at the bottom of its window.<br>SALVAGE never takes Ascended pieces.</div></div>
  <div class="cpRow">${gdBack?'<button class="cpGo alt" data-p="gdback">↩ BACK</button>':''}<button class="cpGo" data-p="x">GOT IT</button></div></div>`;
  pop(x);}
// v16-42: GEAR UPGRADE animation (Marius: "I see nothing when I upgrade – only after I leave and come back")
// Everything stays on screen (no rebuild, no scroll jump): the item card in the popup and in the bag flashes,
// a burst with sparks + "UPGRADE SUCCESS!  Lv 3 ➜ Lv 4  ·  HP +6.7% ➜ +7.4%" plays over the popup (taps go through it).
function upFx(it,v0,p0){const T=TE(),st=GSTAT[GS[it.s].st],col=GG(it.r).c,h=gHero(),mx=it.lv>=gMax(it);
  try{navigator.vibrate&&navigator.vibrate(25);}catch(e){}
  const bx=$('cpPopBox');let o=$('upFx');if(o)o.remove();o=document.createElement('div');o.id='upFx';o.style.setProperty('--c',col);
  const dp=h&&ownerOf(it)===h.id?pow(h)-p0:0;
  let sp='';for(let i=0;i<16;i++){const a=i/16*6.283+Math.random()*.3,d=70+Math.random()*60;sp+=`<i style="--x:${Math.cos(a)*d|0}px;--y:${Math.sin(a)*d|0}px;--d:${(Math.random()*.15).toFixed(2)}s"></i>`;}
  o.innerHTML=`<div class="ufRays"></div><div class="ufSp">${sp}</div><div class="ufIc"><img src="${itemIconURL(it.s,it.r,it.set)}"></div>
    <div class="ufT">${mx?'MAX +'+GLV_MAX+'!':it.lv%5===0?'BONUS UNLOCKED!':'ENHANCE SUCCESS!'}</div><div class="ufL">+${it.lv-1} <b>➜</b> <span>+${it.lv}</span></div>${it.lv%5===0?`<div class="ufS" style="color:#ffd54a">★ ${(GMS_LIST().find(z=>z[0]===it.lv)||[0,''])[1]}</div>`:''}
    <div class="ufS">${IMGI(glyphURL(st.ic,st.col),'1.1em','-.22em')} ${st.n} +${v0}% <b>➜</b> <span>+${mainV(it)}%</span></div>${dp>0?`<div class="ufP">${IMGI(PWU,'1.2em','-.25em')} Power +${pwF(dp)}</div>`:''}`;
  const P=$('cpPop').getBoundingClientRect(),cd=bx.querySelector('.iTop>.gi,.itIc>.gi'),cr=cd&&cd.getBoundingClientRect();let cy=cr&&cr.bottom>40&&cr.top<P.height-40?cr.top+cr.height/2:P.height*.42;o.style.top=Math.max(0,Math.min(P.height-300,cy-P.top-130))+'px';
  $('cpPop').appendChild(o);clearTimeout(upFx.t);upFx.t=setTimeout(()=>o.remove(),1800);
  // flash the item card in the popup + in the bag / slot (same elements – nothing re-created)
  document.querySelectorAll(`#cpPopBox .iTop>.gi, #cpPopBox .itIc>.gi, #cpGear .gi[data-it="${it.id}"]`).forEach(e=>{e.classList.remove('upHit');void e.offsetWidth;e.classList.add('upHit');});
  const u=bx.querySelector('.iUp');if(u){u.classList.remove('upHit2');void u.offsetWidth;u.classList.add('upHit2');}
  const m=bx.querySelector('.iSt.main b');if(m){m.classList.remove('upHit2');void m.offsetWidth;m.classList.add('upHit2');}}
function equip(hid,it){const g=GR(),o=ownerOf(it);if(o)delete g.eq[o][it.s];if(!g.eq[hid])g.eq[hid]={};g.eq[hid][it.s]=it.id;slvSync();}
// v16-83 (Marius: "first check if the set is better, then the normal pieces"): the hero's OWN class set is tried first –
// 2, 3 … all slots with a set piece (the set slots that lose the least go first), the other slots get the best normal item.
// The plan with the highest Power wins; if no set plan beats the normal one, the normal (best item per slot) plan is used.
// v16-248 (Marius 23 nov): AUTO EQUIP puts the hero's OWN CLASS SET first, highest GRADE first (then level / stars).
// A class piece worn by ANOTHER hero is taken too (only if it is not of that hero's class = no set bonus for him) – the window asks first.
// Slots without a class piece get the best free piece (Power). A plan with all class pieces of ONE grade (×1.5) wins if it gives more Power.
const aeBetter=(a,b)=>b.r-a.r||(b.r>=6?(b.sr||0)-(a.sr||0):(b.lv||1)-(a.lv||1))||pow0(b)-pow0(a);
const pow0=it=>mainV(it);
function aeCan(h,it,take){const o=ownerOf(it);if(!o||o===h.id)return true;if(!take)return false;const oh=heroOf(o);return !oh||setKeys(oh)[0]!==it.set;}
function autoPlan(h,take){const g=GR(),eq=g.eq[h.id]||{},K=setKeys(h)[0];if(take==null)take=true;
  const free=it=>{const o=ownerOf(it);return !o||o===h.id;};
  const fill=ov=>{for(const sl of GSLOT){if(sl.k in ov)continue;let best=itemById(eq[sl.k])||null;if(best&&!free(best))best=null;let bp=pow(h,{...ov,[sl.k]:best});
    for(const it of g.inv){if(it.s!==sl.k||!free(it))continue;const p=pow(h,{...ov,[sl.k]:it});if(p>bp){bp=p;best=it;}}
    ov[sl.k]=best;}return ov;};
  const cls=(sl,gr)=>g.inv.filter(it=>it.s===sl.k&&it.set===K&&(gr==null||it.r===gr)&&aeCan(h,it,take)).sort(aeBetter);
  // v16-271 (Wazza4ever 23 nov: "it offers me the old blue helmet from the bottom of my inventory"): a class-set piece is used only if
  // no FREE piece of a HIGHER grade exists for that slot (same grade → the set piece still wins). Before: a Rare set piece beat a free Mythic one.
  const topR=sl=>{let r=-1;for(const it of g.inv)if(it.s===sl.k&&free(it)&&it.r>r)r=it.r;return r;};
  const mk=gr=>{const ov={};for(const sl of GSLOT){const L=cls(sl,gr);if(L[0]&&(gr!=null||L[0].r>=topR(sl)))ov[sl.k]=L[0];}return ov;};
  if(!K)return fill({});
  let bestOv=fill(mk(null)),bestP=pow(h,bestOv);
  for(let gr=6;gr>=0;gr--){const o=mk(gr);if(Object.keys(o).length<2)continue;const ov=fill(o),p=pow(h,ov);if(p>bestP){bestP=p;bestOv=ov;}}
  return bestOv;}
// after AUTO EQUIP took a piece from another hero: that hero gets the best FREE piece for the empty slot (own class set first, by grade)
function aeRefill(hid,sk){const h=heroOf(hid);if(!h)return;const g=GR(),K=setKeys(h)[0],L=g.inv.filter(it=>it.s===sk&&!ownerOf(it));if(!L.length)return;
  const c=L.filter(it=>it.set===K).sort(aeBetter);let b=c[0];if(!b){let bp=-1;for(const it of L){const p=pow(h,{[sk]:it});if(p>bp){bp=p;b=it;}}}if(b)equip(hid,b);}
function popAuto(){const T=TE(),g=GR(),h=gHero();if(!h)return;const ov=autoPlan(h),eq=g.eq[h.id]||{};const ch=GSLOT.filter(sl=>(ov[sl.k]?ov[sl.k].id:0)!==(eq[sl.k]||0));
  if(!ch.length){T.toast('⚡ '+h.n+' already wears the best gear',2000);return;}
  let x=`<div class="pT">Auto equip – before / after</div><div class="pD">Best gear for ${h.n}: the <b>${SETS[clsOf(h)]?SETS[clsOf(h)].n:''}</b> set first (highest grade first), then the strongest free pieces.</div><div class="aeL">`+ch.map(sl=>{const a=itemById(eq[sl.k]),b=ov[sl.k],o=b&&ownerOf(b),oh=o&&o!==h.id?heroOf(o):null;return `<div><small>${sl.n}</small>${a?itemCard(a):'<div class="gse sm">—</div>'}<span>➜</span>${b?itemCard({...b,_lv:(TE().lvOf&&TE().lvOf(h.id))||1}):'<div class="gse sm">—</div>'}${oh?`<small style="color:#ffb74d">from ${oh.n}</small>`:''}</div>`;}).join('')+'</div>'+(()=>{const tk=ch.map(sl=>ov[sl.k]).filter(b=>b&&ownerOf(b)&&ownerOf(b)!==h.id);return tk.length?`<div class="pD" style="color:#ffb74d">⚠️ ${tk.length} piece${tk.length>1?'s':''} will be TAKEN from other heroes (not their class set). They get the best free piece from the bag instead.</div>`:'';})();
  x+=cmpForHero(h,ov,[],[])+`<button class="cpGo" data-p="aok">✓ CONFIRM</button><button class="cpGo alt" data-p="x">CANCEL</button>`;pop(x);}
function popNone(){const T=TE(),h=gHero();if(!h)return;const eq=GR().eq[h.id]||{};if(!Object.keys(eq).length){T.toast('Nothing equipped',1500);return;}
  const ov={};GSLOT.forEach(s=>ov[s.k]=null);pop(`<div class="pT">Remove all gear?</div><div class="pD">${h.n} – before / after</div>`+cmpForHero(h,ov,[],['All gear goes back to the bag'])+`<button class="cpGo" data-p="nok">✓ CONFIRM</button><button class="cpGo alt" data-p="x">CANCEL</button>`);}
$('cpGear').addEventListener('click',e=>{const rf=e.target.closest('[data-rf]');if(rf){openTeam.flt=rf.dataset.rf;renderGear();return;}const T=TE(),el=e.target.closest('[data-sk],[data-g],[data-h],[data-s],[data-f],[data-it],[data-sort],[data-ts],[data-gcr],[data-hx],[data-sv],[data-sx]');if(!el)return;
  if(el.dataset.sv!=null){const v=svGG(),i=+el.dataset.sv;v[i]=v[i]?0:1;T.save();renderSalv();return;}   // v16-161
  if(el.dataset.sx!=null){const id=+el.dataset.sx;svSkip.add(isNaN(id)?el.dataset.sx:id);renderSalv();return;}
  if(el.dataset.g==='svAuto'){const g=GR();g.asv=!g.asv;T.save();renderSalv();T.toast(g.asv?'AUTO SALVAGE ON · '+T.GRADES.slice(0,6).filter((x,i)=>svGG()[i]).map(x=>x.n).join(', '):'AUTO SALVAGE OFF',2600);return;}
  if(el.dataset.hx){if(T.HB[el.dataset.hx]){gPrev=el.dataset.hx;renderGear();gPage('hero');}return;}
  if(gPrev&&(el.dataset.g==='hback'||el.dataset.g==='back')){const ph=T.HB[gPrev];gPrev=null;renderGear();gPage('coll');setTimeout(()=>{const r=ph&&$('gcr'+ph.gr);if(r)r.scrollIntoView({block:'center'});},60);return;}
  if(gPrev&&el.dataset.g==='hsum'){gPrev=null;renderGear();gPage('coll');}
  if(el.dataset.g==='hprev'||el.dataset.g==='hnext'){gNav(el.dataset.g==='hnext'?1:-1);return;}
  if(gPrev&&el.dataset.g!=='hsum'&&el.dataset.g!=='art'&&!el.dataset.f){T.toast('🔒 You don\'t own this hero yet – get it from HERO SUMMON',2200);return;}
  if(el.dataset.g==='back'){gPage('');$('cpGear').classList.remove('open');if(gRet){const f=gRet;gRet=null;f();return;}if(TWS.ret){TWS.ret=0;twOpen();return;}if(WBS.ret){WBS.ret=0;wbOpen();return;}if(DGS.ret){DGS.ret=0;rootOn();dgEl.classList.add('open');dgRender();return;}if(collHome){collHome=0;close();return;}if($('cpTeam').classList.contains('open')&&openTeam.render)openTeam.render();return;}
  if(el.dataset.g==='rlInfo'){pop(gTeam.rl||'');return;}
  if(el.dataset.g==='lkInfo'){const K=T.linkInfo();pop(`<div class="pT">🔗 HERO LINK</div><div class="pD" style="text-align:left">Your <b>CORE 5</b> = your 5 strongest heroes (by level). Level them up with Essence as usual.<br>• <b>every other hero</b> gets the level + ascension of the weakest Core hero – now <b>Lv ${K.lv} · ASC ${K.a}</b><br>• no limit, no cooldown, no Rebirth needed<br>• want another hero in the Core? open his LEVEL UP → <b>⇄ PUT IN CORE 5</b> (free swap)<br>• Link max = <b>Lv 300 / ASC 14</b>: when all Core 5 reach it, every hero stays Lv 300 for good${K.max?' <b style="color:#9ff0a8">✓ DONE</b>':''}</div><button class="cpGo alt" data-p="x">CLOSE</button>`);return;}
  if(el.dataset.g==='auto'){popAuto();return;}if(el.dataset.g==='none'){popNone();return;}
  if(el.dataset.g==='best'){popAutoBest();return;}
  if(el.dataset.g==='hback'||el.dataset.g==='bback'){gPage(el.dataset.g==='bback'&&gpgFrom==='hero'?'hero':'');return;}
  if(el.dataset.g==='bag'){gpgFrom='';gfil='all';renderGear();gPage('bag');return;}
  if(el.dataset.g==='salvP'){gPage('salv');return;}
  if(el.dataset.gcr!=null){const r=$('gcr'+el.dataset.gcr);if(r)r.scrollIntoView({behavior:'smooth',block:'center'});return;}
  if(el.dataset.g==='coll'){gPage('coll');return;}if(el.dataset.g==='cback'){gPage('');if(collHome){collHome=0;$('cpGear').classList.remove('open');close();}return;}
  if(el.dataset.g==='sback'){gPage('bag');return;}
  if(el.dataset.g==='svReset'){svSkip.clear();renderSalv();return;}
  if(el.dataset.g==='salvGo'){const L=svPick||[];if(!L.length)return;let sum=0;L.forEach(it=>sum+=salvageV(it));
    pop(`<div class="pT">${IMGI('img/ui2/i_scrap.webp','1.4em','-.4em')} Salvage ${L.length} item${L.length>1?'s':''}?</div><div class="gDrop">${L.map(it=>itemCard(it)).join('')}</div><div class="pD">You get <b style="color:#ffd54a">+${GPN(sum)}</b>. Salvaged gear is gone forever.</div><button class="cpGo" data-p="svok">✓ SALVAGE</button><button class="cpGo alt" data-p="x">CANCEL</button>`);return;}
  if(el.dataset.g==='hsum'){if(T.openSummon){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;T.openSummon('m');}return;}
  if(el.dataset.g==='art'){const h=gHero();if(h&&window.showSplash)showSplash(h.id);return;}
  if(el.dataset.g==='tool'){const h=gHero();if(h&&window.TFORGE)TFORGE.tool(h.id);return;}
  if(el.dataset.sk!==undefined){hsPop(gHero(),el.dataset.sk);return;}
  if(el.dataset.g==='lvl'){const h=gHero();if(h)popLvl(h);return;}
  if(el.dataset.g==='tedit'){heroTeamEdit();return;}
  if(el.dataset.g==='fuse'){const h=gHero();if(h&&h.gr===4&&T.openFuse){const tm=document.getElementById('team');if(tm)tm.style.zIndex=30;T.openFuse(gsel);}else T.toast('⭐ Stars go up when you summon '+(h?h.n:'this hero')+' again (max +50). Legendary +'+5+' heroes can be fused into Mythic.',3800);return;}
  if(el.dataset.g==='tin'){const h=gHero();if(!h)return;if(tsel.length<TMAX)popTeamCmp(tsel.length,h.id);else popWhoLeaves(h.id);return;}
  if(el.dataset.g==='tout'){const h=gHero();if(!h)return;const k=tsel.indexOf(h.id);if(k<0)return;if(tsel.length<=1){T.toast('The team needs at least 1 hero',1800);return;}popTeamCmp(k,'');return;}
  if(el.dataset.sort){gsort=el.dataset.sort;renderGear();return;}
  if(el.dataset.ts!=null){const k=+el.dataset.ts,id=tsel[k];if(id&&!id.startsWith('crew')){gsel=id;renderGear();gPage('hero');return;}if(id){popReplace(k);return;}T.toast('Tap a hero below, then ➕ ADD TO TEAM',2200);return;}
  if(el.dataset.h){gsel=el.dataset.h;renderGear();gPage('hero');return;}
  if(el.dataset.f){gfil=el.dataset.f;renderGear();return;}
  if(el.dataset.s){const h=gHero(),it=h&&itemById((GR().eq[h.id]||{})[el.dataset.s]);if(it)popItem(it.id);else{gfil=el.dataset.s;gpgFrom='hero';renderGear();gPage('bag');T.toast('Choose a '+GS[el.dataset.s].n+' – you will see before / after',2200);}return;}
  if(el.dataset.it)popItem(+el.dataset.it);});
// v16-46: coming back from Hero Summon / Fusion → refresh the HEROES page
['sm','team'].forEach(id=>{const el=document.getElementById(id);if(el)new MutationObserver(()=>{if(!el.classList.contains('open')&&$('cpGear').classList.contains('open'))renderGear();}).observe(el,{attributes:true,attributeFilter:['class']});});
$('cpPop').addEventListener('click',e=>{const T=TE(),G=T.G;if(e.target.id==='cpPop'){closePop();return;}const ci=e.target.closest('[data-ch]');if(ci){const c=+ci.dataset.ch;if(!chOpen(c)){T.toast('🔒 Locked – clear the chapter before it',1800);return;}CPX().ch=c;closePop();showMap();return;}const el=e.target.closest('[data-p]');if(!el)return;const a=el.dataset.p;if(a==='gguide'){gearGuide(el.dataset.it);return;}if(a==='gdback'){if(gdBack&&itemById(gdBack))popItem(gdBack);else closePop();return;}
  if(a==='bfSalv'){closePop();gsSalv();return;}
  if(a==='payOK'){const g=window.__payGo;window.__payGo=null;closePop();if(g)g();return;}
  if(a==='gsAgain'){closePop();gsummon(+el.dataset.n);return;}if(a==='gsHist'){gsHist();return;}if(a==='gsGear'){closePop();if(document.getElementById('sm').classList.contains('open')){gsBag();return;}closeGSum();openGear();return;}
  if(a==='x'){closePop();return;}
  if(a==='tcmp'){popTeamCmp(+el.dataset.k,el.dataset.id||null);return;}
   if(a==='mcshop'){mcShop();return;}
    if(a==='mcbuy'){const T2=TE(),G2=T2.G;if((G2.mc||0)<T2.MC_BOX){T2.toast('Not enough Mythic Core ('+T2.MC_BOX+')',2200);return;}if(gstar!=='mcbuy'){gstar='mcbuy';el.innerHTML='TAP AGAIN<small>'+T2.MC_BOX+' Mythic Core</small>';return;}gstar='';G2.mc-=T2.MC_BOX;G2.rbox=(G2.rbox||0)+1;T2.save();T2.toast('🎁 RED MYTHIC BOX +1',2200);mcShop();return;}
    if(a==='rbox'){mcPick();return;}
    if(a==='dsyn'){const T2=TE(),G2=T2.G,L=divPool();if(!L.length)return;if((G2.rcore||0)<3){T2.toast('🔴 You need 3 RED CORES',2200);return;}if(gstar!=='dsyn'){gstar='dsyn';el.innerHTML='TAP AGAIN<small>3 RED CORES → 1 DIVINE</small>';return;}gstar='';
      G2.rcore-=3;const id=T2.srun('dsyn',()=>L[Math.floor(Math.random()*L.length)].id),g=T2.gain(id);try{G2.h.hist.unshift({c:'m',id:g.id,r:g.r,t:Date.now()});}catch(e){}T2.save();try{T2.heroRefresh();}catch(e){}T2.toast('⚪ DIVINE: '+T2.HB[id].n+'!',4000);mcShop();return;}
    if(a==='rpick'){const T2=TE(),G2=T2.G,id=el.dataset.h,hh=T2.HB[id];if(!hh||!(G2.rbox>0))return;const o=G2.h.own[id];if(o&&o.s>=T2.hMaxS(hh)){T2.toast(hh.n+' is already at the max',2200);return;}
      if(gstar!=='rp'+id){gstar='rp'+id;el.classList.add('sel');T2.toast('Tap '+hh.n+' again to open the box',1800);return;}gstar='';G2.rbox--;const r=T2.gain(id);T2.save();T2.heroRefresh&&T2.heroRefresh();closePop();
      if(r.awk&&T2.awakenFx)T2.awakenFx(id,r.awk);else T2.toast('🎁 '+hh.n+(r.r==='new'?' JOINS YOUR TEAM!':' +1 copy'),2600);renderGear();return;}
    if(a==='lvN'||a==='hasc'){const h=T.HB[el.dataset.h];if(!h)return;const p0=pow(h);let ok=0;
     if(a==='lvN'){ok=T.lvUp(h.id,+el.dataset.n||1);if(!ok){T.toast(T.lvMC(T.lvOf(h.id))?'Not enough Mythic Core · duplicates of maxed heroes':'Not enough Essence · Dungeons, campaign, Idle Rewards, events',2400);return;}T.toast(T.ESI+' '+h.n+' Lv '+T.lvOf(h.id)+' · Power +'+pwF((pow(h)-p0)),1800);{const l1=T.lvOf(h.id),l0=l1-ok;if(Math.floor(l1/10)>Math.floor(l0/10)&&Object.keys(GR().eq[h.id]||{}).length)setTimeout(()=>T.toast('⚡ GEAR BOOST · LVL '+Math.floor(l1/10)*10+' · ATK / HP / DEF gear +'+ILV_P(l1)+'%',2200),1900);}}
     else{ok=T.ascend(h.id);if(!ok){T.toast(T.ascMC(T.ascOf(h.id))?'Not enough Mythic Core for the Core Ascension':'Not enough Essence for the Ascension',2200);return;}T.toast('✦ ASCENSION '+T.ascOf(h.id)+'! '+h.n+' · max Lv '+T.lvCap(h.id)+' · skill Lv '+T.skLv(h.id),2800);}
     renderGear();popLvl(h);return;}
  if(a==='hreb'){const h=T.HB[el.dataset.h];if(!h)return;const id=h.id,e=T.rebirthVal(id),geq=Object.keys(GR().eq[id]||{}).length;
     pop(`<div class="pT">♻ REBIRTH · <span style="color:${gcol(h)}">${h.n}</span></div><div class="pD" style="text-align:left">${h.n} goes back to <b>Lv 1</b> with <b>no Ascension</b> (skill Lv 1).<br>• you get back <b>100%</b> of the Essence: ${T.ESI} <b>+${T.nf(e)}</b>${T.rebirthMC(id)?` and the Mythic Core: ${T.MCI} <b>+${T.nf(T.rebirthMC(id))}</b>`:''}<br>• ${geq?'<b>'+geq+'</b> gear piece'+(geq>1?'s go':' goes')+' back to the BAG (Ascended stars stay on the pieces)':'no gear equipped'}${slvRefund(id)?'<br>• slot upgrades back to +1 · you get back <b>100%</b> of the Gear Parts: '+GPN(slvRefund(id)):''}<br>• stars <b>${SL(h)}</b> stay (summons can't be undone)<br>• free · use the Essence on any hero</div>
       ${T.isLinked&&!T.isLinked(id)&&T.linkInfo().on&&T.linkInfo().core.has(id)&&!T.linkInfo().max?`<div class="pD" style="color:#ffb74d">⚠️ ${h.n} is in your 🔗 CORE 5 – after the Rebirth the Link level of ALL your other heroes goes down too. To change a Core hero use ⇄ PUT IN CORE 5 on another hero instead.</div>`:''}
       <button class="cpGo red" data-p="hrebOK" data-h="${id}">♻ REBIRTH NOW</button><button class="cpGo alt" data-p="hrebNo" data-h="${id}">CANCEL</button>`);return;}
  if(a==='hrebNo'){const h=T.HB[el.dataset.h];if(h)popLvl(h);else closePop();return;}
  if(a==='lkSwap'){const h=T.HB[el.dataset.h];if(!h)return;const w=T.linkSwap(h.id);if(!w){T.toast('🔗 '+h.n+' is already as strong as your Core – nothing to swap',2200);return;}T.heroRefresh();renderGear();closePop();T.toast('🔗 '+h.n+' is now in the CORE 5 · '+T.HB[w].n+' is linked',2600);return;}
  if(a==='hrebOK'){const h=T.HB[el.dataset.h];if(!h)return;const g=GR(),n=Object.keys(g.eq[h.id]||{}).length,sg=slvRefund(h.id);delete g.eq[h.id];if(g.slv)delete g.slv[h.id];if(sg)G.gp=(G.gp||0)+sg;slvSync();const e=T.rebirth(h.id);T.save();renderGear();closePop();
     T.toast('♻ '+h.n+' reborn · '+T.ESI+' +'+T.nf(e)+' Essence'+(n?' · '+n+' gear → BAG':'')+(sg?' · '+GPN(sg):''),3000);return;}
  if(a==='tok'){const k=+el.dataset.k,id=el.dataset.id;if(id)tsel[k]=id;else tsel.splice(k,1);tSave();closePop();openTeam.render&&openTeam.render();return;}
  if(a==='bok'){tsel=tBest();tSave();closePop();openTeam.render&&openTeam.render();if(!TCX&&$('cpGear').classList.contains('open'))renderGear();T.toast('✓ Battle team saved',1500);return;}
  const it=el.dataset.it?itemById(+el.dataset.it):null,h=gHero();
  if(a==='eq'&&it&&h){equip(h.id,it);T.save();closePop();renderGear();T.toast('✓ '+itemName(it)+' equipped on '+h.n,1800);return;}
  if(a==='ueq'&&it){const o=ownerOf(it);if(o)delete GR().eq[o][it.s];slvSync();T.save();closePop();renderGear();return;}
  if(a==='up'&&it){s15Mig();const ow=ownerOf(it);if(!ow){T.toast('Equip it first – the upgrade (+) belongs to the hero\'s SLOT',2400);return;}const c=gpCost(it);if((G.gp||0)<c){T.toast('Not enough Gear Parts ('+GPN(c)+') · salvage gear, Dungeons, campaign, Idle Rewards',2600);return;}if(it.lv>=gMax(it))return;
    const v0=mainV(it),p0=gHero()?pow(gHero()):0;G.gp-=c;{const g=GR(),sv=g.slv||(g.slv={});(sv[ow]||(sv[ow]={}))[it.s]=it.lv+1;slvSync();}T.save();renderGear();popItem(it.id,true);upFx(it,v0,p0);return;}
  if(a==='star'&&it){const f=starFood(it);if(!f)return;
    if(gstar!==it.id+a){gstar=it.id+a;el.innerHTML='TAP AGAIN<small>'+itemName(f)+' '+gLvTxt(f)+' is used</small>';return;}gstar='';
    const g=GR(),p0=gHero()?pow(gHero()):0;g.inv.splice(g.inv.indexOf(f),1);
    if(a==='star'){if((it.sr||0)>=gsMax(it))return;it.sr=(it.sr||0)+1;if(it.r>=6&&it.sr>5&&it.sr%5===0){const k0=Object.keys(GSTAT).filter(k=>k!==GS[it.s].st&&!it.sub.some(z=>z[0]===k));if(k0.length){const k=k0[Math.floor(Math.random()*k0.length)];it.sub.push([k,Math.round(GSTAT[k].v[6]*.4*10)/10]);}it.sub.forEach(z=>z[1]=Math.round(z[1]*1.15*10)/10);}}else{it.r=6;const k0=Object.keys(GSTAT).filter(k=>k!==GS[it.s].st&&!it.sub.some(z=>z[0]===k));if(k0.length){const k=k0[Math.floor(Math.random()*k0.length)];it.sub.push([k,Math.round(GSTAT[k].v[6]*.4*10)/10]);}}
    T.save();renderGear();popItem(it.id,true);const dp=gHero()&&ownerOf(it)===gHero().id?pow(gHero())-p0:0;
    T.toast(a==='star'?'★ STAR UP! '+itemName(it)+' ★'+it.sr+(dp>0?' · Power +'+pwF(dp):''):'✦ ASCENDED! '+itemName(it)+' is now Ascended',2600);return;}
  if(a==='salv'&&it){if(!gsalv){gsalv=1;el.innerHTML=el.closest('.itBt')?'TAP AGAIN<small>to salvage</small>':'TAP AGAIN TO SALVAGE (+'+T.nf(salvageV(it))+' parts)';el.classList.remove('alt');el.classList.add('red');el.style.background='linear-gradient(#ff8a80,#c62828)';el.style.color='#fff';return;}
    const o=ownerOf(it);if(o)delete GR().eq[o][it.s];slvSync();const g=GR();g.inv.splice(g.inv.indexOf(it),1);G.gp=(G.gp||0)+salvageV(it);const spk=salvPkGive([it]);T.save();closePop();renderGear();T.toast('🔨 Salvaged for '+GPN(salvageV(it))+' '+pkTxt(spk),1800);return;}
  if(a==='aok'&&h){const ov=autoPlan(h),g=GR(),rob=[];if(!g.eq[h.id])g.eq[h.id]={};for(const sl of GSLOT){const b=ov[sl.k];if(b){const o=ownerOf(b);if(o&&o!==h.id)rob.push([o,sl.k]);equip(h.id,b);}else delete g.eq[h.id][sl.k];}for(const [o,k] of rob)aeRefill(o,k);slvSync();T.save();closePop();renderGear();return;}
  if(a==='nok'&&h){GR().eq[h.id]={};T.save();closePop();renderGear();return;}
  if(a==='svok'){const g=GR(),L=(svPick||[]).filter(it=>g.inv.includes(it)&&!ownerOf(it));let sum=0;const spk=salvPkGive(L);L.forEach(it=>{sum+=salvageV(it);g.inv.splice(g.inv.indexOf(it),1);});G.gp=(G.gp||0)+sum;window.__lastSpk=spk;T.save();closePop();renderGear();renderSalv();svFx(L.length,sum);if(Object.keys(spk).length)T.toast('🔨 Garage parts + Essence: '+pkTxt(spk),2800);return;}});

// ---------------------------------------------------------------- v14: GEAR SUMMON (blue Gear Tickets · gear works only in battles)
const GTKI='<img src="img/gticket.webp" style="height:1.15em;vertical-align:-.25em" onerror="this.replaceWith(\'🎫\')">';
const GS_RATE=[50,28,14.5,5.5,1.6,.38,.02], GS_PITY={l:100,m:750}; // v16-161 (Marius): Legendary every 100 + MYTHIC every 750 gear summons // v16-99 (Marius): lower rates, ASCENDED in the summon (0.02%) // v16-37: only one pity – Legendary every 500 (Marius)
const GS_NAMES=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Ascended'];
function GSD(){const g=GR();if(g.tk==null)g.tk=10;if(!g.pity)g.pity={e:0,l:0,m:0};if(!g.p161){g.p161=1;g.pity.m=0;} /* v16-161: the old m counter was never used → start the new MYTHIC pity at 0 */if(!g.hist)g.hist=[];if(g.sum==null)g.sum=0;return g;}
function addGTk(n,why){const g=GSD();g.tk+=n;TE().save();if(why)TE().toast(GTKI+' +'+n+' Gear Ticket'+(n>1?'s':'')+' · '+why,2600);gsBadge();}
function gsRoll(){const g=GSD(),p=g.pity;p.e++;p.l++;p.m++;let x=Math.random()*100,r=0;for(;r<6;r++){x-=GS_RATE[r];if(x<0)break;}r=Math.min(6,r);
  if(p.m>=GS_PITY.m&&r<5)r=5;else if(p.l>=GS_PITY.l&&r<4)r=4;
  if(r>=4)p.l=0;if(r>=5)p.m=0;return r;}
function gsummon(n,paid,q){const T=TE(),g=GSD();   // q = quiet (v16-237 AUTO SUMMON: no popups, returns the results)
  if(g.inv.length>=GINV_()){if(q)return null;bagFullPop();return;}
  if(q&&!paid&&g.tk<n)return null; // v16-164: bag over its limit → no Gear Summon until the player salvages
  if(!paid&&g.tk<n){const have=g.tk;T.payAsk(have,n,GTKI,'Gear Tickets',()=>{g.tk-=have;T.G.dm-=(n-have)*T.DM_SUM;gsummon(n,1);},pop);return;}
  if(!paid)g.tk-=n;const cnt=n===10?11:1,res=[];let sold=0;
  const TS=T.G.tutSet&&cnt===11?T.G.tutSet:null;if(TS)delete T.G.tutSet;   // v16-292 TUTORIAL: the first Gear Summon ×10 = the full EPIC set of your Legendary's class (+5 random)
  for(let k=0;k<cnt;k++){const [r,it]=TS&&k<6?[3,newItem(GSLOT[k].k,3,TS.set)]:T.srun('g',()=>{const r=gsRoll();return [r,newItem(GSLOT[Math.floor(Math.random()*6)].k,r,rollSet(r))];});g.sum++;if(TS&&k<6)it.tut=1; // v16-101 anti-reroll (index.html srun)
    g.hist.unshift({s:it.s,r,t:Date.now()});if(svAuto(it)){sold+=salvageV(it);salvPkGive([it]);res.push({it,sold:1,auto:1});}else if(g.inv.length>=GHARD_()){sold+=salvageV(it);res.push({it,sold:1});}else{g.inv.push(it);res.push({it});}} // v16-221 (Marius): AUTO SALVAGE also works on GEAR SUMMON
  ascBrag(res.map(x=>x.it),'gsum');
  if(TS&&TS.hid){try{res.filter(x=>x.it.tut&&!x.sold).forEach(x=>{delete x.it.tut;equip(TS.hid,x.it);});}catch(e){}}   // v16-292: the set goes straight onto the Legendary
  g.hist.length=Math.min(g.hist.length,60);if(sold)T.G.gp=(T.G.gp||0)+sold;if(window.EVT){EVT.add('gear',cnt);EVT.q('sum',cnt);}try{window.TEQ&&TEQ('gear',cnt);}catch(e){}T.save();gsBadge();if(!q)renderGSum();if(T.smRefresh)T.smRefresh();if(q)return res;gsResults(res,n,sold);}
function gsBadge(){const b=$('cpGSB');if(b)b.innerHTML='<span>'+GTKI.replace('1.15em','1.3em')+' <b>'+GSD().tk+'</b></span><small>SUMMON</small>';}
function gsTiles(){const T=TE(),ex=['tool','helm','vest','glove','boots','chip'];
  return GS_RATE.map((p,r)=>{const i=r,fr=T.FIN[i],pl=T.FPL[i];return `<div class="gsT" data-r="${r}"><div class="fc"><img class="ff" src="img/fr${i}.webp"><img class="fp" src="${itemIconURL(ex[(r+gsTick)%6],r)}" style="left:${fr[0]}%;top:${fr[1]}%;width:${fr[2]}%;height:${fr[3]}%"><span class="fs" style="top:${pl[0]}%;height:${pl[1]}%">${p}%</span></div><b style="color:${T.GRADES[r].c}">${GS_NAMES[r]}</b></div>`;}).join('');}
let gsTick=0;
const FORGE=new Image();FORGE.src='img/ui/forge.webp';
// v15: the GEAR FORGE picture from the player + the 6 gear pictures floating over it
function gsHero(){const c=$('gsHeroCv');if(!c)return;const w=c.clientWidth||360,h=c.clientHeight||245,d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);const t=performance.now()/1000;x.clearRect(0,0,w,h);
  if(FORGE.complete&&FORGE.naturalWidth)x.drawImage(FORGE,0,0,w,h);else{x.fillStyle='#0d1f4a';x.fillRect(0,0,w,h);}
  const kx=w/824,ky=h/560;
  // glow pulse on the anvil
  const ax=412*kx,ay=372*ky,gl=x.createRadialGradient(ax,ay,0,ax,ay,140*kx);gl.addColorStop(0,'rgba(255,220,140,'+(.25+.15*Math.sin(t*3))+')');gl.addColorStop(1,'rgba(255,160,40,0)');x.fillStyle=gl;x.fillRect(0,0,w,h);
  const its=[['helm',4,190,272],['chip',5,329,244],['vest',3,497,220],['boots',4,640,304],['tool',5,117,384],['glove',5,714,400]];
  its.forEach(([s,r,px,py],i)=>{const sz=(i===1?120:100)*kx,yy=py*ky+Math.sin(t*1.6+i*1.3)*5;const im=gsImg(s,r);
    if(im.complete&&im.naturalWidth){x.save();x.shadowColor=['','','','#c060ff','#ffd54a','#ff1744'][r];x.shadowBlur=22;x.drawImage(im,px*kx-sz/2,yy-sz/2,sz,sz);x.restore();}});
  for(let k=0;k<26;k++){const p=(t*.35+k*.083)%1,sx=ax+Math.sin(k*7.3)*80*kx*(1-p),sy=ay-20*ky-p*h*.55;x.fillStyle='rgba(255,'+(170+(k%3)*30)+',80,'+(1-p)+')';x.fillRect(sx,sy,2.6,2.6);}}
const GSIMG={};function gsImg(s,r){const k=s+r;if(!GSIMG[k]||(!GSIMG[k].ok&&itOK(s))){const im=new Image();im.src=itemArtCv(s,r).toDataURL();im.ok=itOK(s);GSIMG[k]=im;}return GSIMG[k];}
let gsRaf=0;function gsLoop(){if(!$('gSum').classList.contains('open'))return;gsHero();gsRaf=requestAnimationFrame(gsLoop);}
function openGSum(){$('gSum').classList.add('open');renderGSum();}
function closeGSum(){$('gSum').classList.remove('open');cancelAnimationFrame(gsRaf);if(gsHome){gsHome=0;$('cpGear').classList.remove('open');close();return;}if($('cpGear').classList.contains('open'))renderGear();}
// v16-53: GEAR SUMMON on Marius' background (img/ui5/gsum_bg.webp, 1024x1536) under the GEAR SUMMON header (img/ui3/gsum_h.webp);
// box 1024 x 1836 units, background from y=300. Same idea as the HERO SUMMON page.
let GYM=null;const GSU=n=>'calc(var(--u)*'+n+')',gbx=(x,y,w,h)=>{if(GYM){const t=GYM.top(y);h=GYM.end(y+h)-t;y=t;}return 'left:'+GSU(x)+';top:'+GSU(y)+';width:'+GSU(w)+';height:'+GSU(h)+';';};
const GEMX=[143,296,446,596,744,894];
const gsMap=()=>TALL.map(1024,1836,[[958,.25],[1272,.2],[1390,.15],[1546,.15],[1642,.25]]);
function gsSize(){const b=$('gsBox');if(!b)return;TALL.size(b,gsMap());}
addEventListener('resize',()=>{if($('gSum').classList.contains('open'))renderGSum();});
function renderGSum(){const T=TE(),g=GSD(),p=g.pity,dm=T.G.dm||0;gsSize();
  const pc=Math.min(100,p.l/GS_PITY.l*100);
  const M=gsMap();GYM=M;let h=TALL.bg(M,'img/ui5/gsum_bg.webp',0,300,1024,1536,'gsBg')+'<img class="gsHd" src="img/ui3/gsum_h.webp" alt="GEAR SUMMON" style="'+gbx(0,0,1024,415)+'">';
  h+='<div data-gs="back" style="'+gbx(26,62,112,108)+'border-radius:50%"></div>';
  h+='<div class="gsL gsTkN" data-gs="rates" style="'+gbx(803,97,196,56)+'">'+GTKI+' '+g.tk+'</div>';
  h+='<div class="gsL" style="'+gbx(318,160,384,50)+'font-size:'+GSU(26)+';color:#9fd3ff">FOR BATTLES ONLY</div>';
  h+='<div class="gsL gsDm" style="'+gbx(812,190,186,88)+'">'+T.DMI+' '+dm.toLocaleString()+'</div>';
  h+='<div class="gsL" style="'+gbx(190,855,640,80)+'font-size:'+GSU(40)+'">AVAILABLE GEAR</div><div data-gs="rates" style="'+gbx(890,853,84,84)+'border-radius:50%"></div>';
  GEMX.forEach((x,r)=>{h+='<div class="gsL gsRt" style="'+gbx(x-75,1176,150,34)+'color:'+T.GRADES[r].c+'">'+GS_RATE[r]+'%</div><div data-gs="rates" style="'+gbx(x-72,995,144,215)+'"></div>';});
  // v16-89 (Marius): the 3 plates = HERO · CREW · GEAR; fara-garaje: CREW summon removed → the middle plate = RATES (Rate Info + History)
  [['hsum','HERO','img/ticket.webp',45,280],['rates','RATES','',365,295],['','GEAR','img/gticket.webp',700,290]].forEach(([a,n,ic,x,w])=>{
    h+='<div class="gsL gsPl gsTab'+(a?'':' on')+'" data-gs="'+(a||'on')+'" style="'+gbx(x,1285,w,90)+'">'+(ic?'<img src="'+ic+'" alt="">':'ⓘ ')+n+'</div>';});
  h+='<div class="gsL gsBig'+(g.tk<1&&dm<T.DM_SUM?' dis':'')+'" data-gs="1" style="'+gbx(45,1405,445,125)+'">SUMMON ×1<span>'+GTKI+' 1</span></div>';
  h+='<div class="gsL gsBig gold'+(g.tk+Math.floor(dm/T.DM_SUM)<10?' dis':'')+'" data-gs="10" style="'+gbx(530,1400,400,130)+'">SUMMON ×10<span>'+GTKI+' 10</span></div>';
  h+='<div class="gsL gsRib" style="'+gbx(868,1412,72,40)+'">+1</div>';
  h+='<i class="gsFill" style="'+gbx(99,1570,Math.max(pc?54:0,832*pc/100).toFixed(1),47)+'"></i>';
  h+='<div class="gsL" style="'+gbx(90,1562,850,63)+'font-size:'+GSU(28)+'">LEGENDARY&nbsp;<b style="color:#ffd54a">'+p.l+' / '+GS_PITY.l+'</b>&nbsp;· MYTHIC&nbsp;<b style="color:#ff6b6b">'+(p.m||0)+' / '+GS_PITY.m+'</b></div>';
  h+='<div class="gsL gsCol" data-gs="gear" style="'+gbx(150,1660,725,135)+'">BAG '+(g.inv.length>=GINV_()?'<b style="color:#ff6b6b">'+g.inv.length+'</b>':g.inv.length)+' / '+GINV_()+'<small>EQUIP YOUR HEROES</small></div>';
  GYM=null;$('gsBox').innerHTML=h;}
function gsResults(res,n,sold,hd){const T=TE(),best=Math.max(...res.map(o=>o.it.r));
  let x=`<h2 style="color:${GG(best).c}">${best>=5?'MYTHIC GEAR!':best>=4?'LEGENDARY GEAR!':'GEAR SUMMONED'}</h2>${hd||`<div class="sub">${res.length} item${res.length>1?'s':''}${n===10?' · +1 BONUS':''}</div>`}
   <div class="gsRes">${res.map((o,k)=>`<div class="gsR r${o.it.r}" style="animation-delay:${k*.12}s">${itemCard(o.it,`<i style="color:${GG(o.it.r).c}">${GG(o.it.r).n}</i><i>${itemName(o.it)}</i>${o.auto?'<i style="color:#9ff0a8">auto salvaged</i>':o.sold?'<i style="color:#ff8a80">bag full – sold</i>':''}`)}</div>`).join('')}</div>
   ${sold?`<div class="sub">${res.some(o=>o.auto)?'AUTO SALVAGE':'Bag full ('+GINV_()+')'} – salvaged for ${GPN(sold)} + Essence</div>`:''}
   <div class="cpRow"><button class="cpGo${GSD().tk+Math.floor((TE().G.dm||0)/TE().DM_SUM)<n?' dis':''}" data-p="gsAgain" data-n="${n}" style="white-space:nowrap;overflow:hidden;padding:0 12px 0 22px">AGAIN ×${n} ${GTKI}</button><button class="cpGo alt" data-p="gsGear">${IMGI(glyphURL('bag','#ffd9b0'))} EQUIP</button></div><button class="cpGo alt" data-p="x">CLOSE</button>`;
  pop(x);}
function gsRates(){const T=TE();popW('SUMMON RATES','<div class="wS">GEAR · FOR BATTLES ONLY</div>'+GS_RATE.map((p,r)=>wRowB(r,'<b style="color:'+GG(r).c+'">'+GS_NAMES[r]+'</b>',p+'%',(r>=6?'+'+GLV_MAX+' · ★20':'+'+GLV_MAX)+(GSUBN[r]?' · +'+GSUBN[r]+' stat'+(GSUBN[r]>1?'s':''):''))).join('')+
  `<div class="wP"><div>Every summon gives 1 random gear piece (Weapon, Helmet, Battle Armor, Gloves, Boots or Power Rune).</div><div><b>Summon x10</b> gives <b>11</b> pieces.</div><div><b>Every piece is a SET piece</b> – the 6 class sets have the same chance (${(100/SETK.length).toFixed(1)}% each):</div><div class="gsSetR">${SETK.map(k=>'<span>'+IMGI(roleBadge(k),'1.5em','-.45em')+' '+SETS[k].n+'</span>').join('')}</div><div>${SET_RULE}</div><div>Guaranteed: a <b>Legendary</b> every ${GS_PITY.l} summons and a <b style="color:#ff3b3b">Mythic</b> every ${GS_PITY.m} summons (now ${GSD().pity.l||0}/${GS_PITY.l} · ${GSD().pity.m||0}/${GS_PITY.m}).</div><div>⬆ <b>Enhance</b>: every grade (Ascended too) goes to <b>+${GLV_MAX}</b> with Gear Parts, a bonus every +5. ★ <b>Stars</b> only on Ascended.</div><div style="color:#2ef3ff">✦ <b>Ascended</b> (above Mythic): 0.02% in the summon, or it drops in campaign battles and Idle Rewards from stage ${sLabel(ASC_CH*20)}. Ascended pieces go up to <b>★20</b>: every 5 stars a new star color (gold → red → purple → rainbow) + a new bonus stat.</div><div>No tickets? <b>${T.DM_SUM}</b> ${T.DMI} = 1 summon – you are always asked first.</div></div>
  <div class="wS">WHERE TO GET ${GTKI} GEAR TICKETS</div><div class="wP">First clear of every campaign stage: <b>+1</b> · mini-boss (X-10): <b>+3</b> · boss (X-20): <b>+5</b> · Daily Check-in: <b>+10</b> every day<br>Start: 10 tickets.</div><button class="wHist" data-p="gsHist">📜 SUMMON HISTORY</button>`);}
function gsHist(){const T=TE(),g=GSD();popW('SUMMON HISTORY','<div class="wS">Last '+g.hist.length+' of '+g.sum+' gear summons</div>'+(g.hist.length?g.hist.map(o=>wRowB(o.r,'<img src="'+itemIconURL(o.s,o.r)+'" alt=""> <b style="color:'+GG(o.r).c+'">'+GNAMES[o.s][o.r]+'</b>',null,GS_NAMES[o.r])).join(''):'<div class="wP">Nothing yet.</div>'));}

// ---------------------------------------------------------------- v16-54: RIFT TOWER (Marius' pictures in img/ui6/tw_*)
// 300 floors · one fight per floor · FIXED rewards (first clear only, nothing random) · boss every 10 floors (mini-boss X10, big boss X20)
// most floors have a modifier · monsters are picked (seeded = always the same per floor) from all of Marius' monsters.
// Strength: floor f fights like campaign stage ≈ 3 + 3.2·f (floor 300 ≈ stage 50-15). Saved in G.tw = {b: floors cleared}.
const TW_N=1000,TW_UNLOCK=10,TW_UP=1.0065; // v16-161 (Marius 22 nov): 300 → 500 floors (floor 500 ≈ campaign stage 1500) · v16-312 (Marius 25 nov): 1000 floors – 501-1000 = floor 500 ×1.0065 per floor (×25 at 1000, unbeatable for now), rewards stay at the floor-500 level
const TW_REG=['imp','tire','snake','drone','spider','brute','battery','canister','wiper','hubcap','horn','turbo','gearbox','bat','wraith','brake','airbag','hopper','crab','scorp','goblin','moth'];
const TW_MINI=['crusher','sludge','frost','neonc','magma'],TW_BOSS=['titan','tanker','plow','wyrm','omega'];
const TW_MOD=[
 {k:'rage',n:'RAGE',d:'Enemies deal <b>+30%</b> damage.'},
 {k:'armor',n:'IRON PLATING',d:'Enemies have <b>+60%</b> defense and <b>+15%</b> HP.'},
 {k:'speed',n:'OVERDRIVE',d:'Enemies move <b>25%</b> faster and attack <b>15%</b> faster.'},
 {k:'burn',n:'HOT FLOOR',d:'Your heroes lose <b>0.6%</b> of their max HP every second.'},
 {k:'noheal',n:'NO REPAIRS',d:'Your heroes <b>cannot be healed</b> (skills, potions and between waves).'},
 {k:'crit',n:'SHARP EDGES',d:'Enemies get <b>+25%</b> critical chance.'}];
const TWS={ret:0};root.appendChild($('tw'));root.appendChild($('cpPop')); // #cpPop too, so its windows also show over the tower page // (the #tw div sits in the HTML after #gSum, which is inside #cpGear → move it to the top level)
function twModMon(m){const k=B.mod;if(k==='rage')m.atk*=1.3;else if(k==='armor'){m.def*=1.6;m.hp*=1.15;m.max*=1.15;}else if(k==='speed'){m.mv*=1.25;m.as*=.85;}else if(k==='crit')m.crit+=.25;}
function twFloor(f){const R=seeded(5003+f*97),pk=a=>a[Math.floor(R()*a.length)],act=Math.min(ACTS.length-1,Math.floor((f-1)/30)),cl=k=>act?monClone(k,act):k;
  const pool=[];while(pool.length<4){const m=pk(TW_REG);if(!pool.includes(m))pool.push(m);}
  const n=Math.min(5,3+Math.floor(f/45)),one=()=>cl(pk(pool)),mk=k=>{const w=[];for(let i=0;i<k;i++)w.push(one());return w;};
  const boss=f%20===0,mini=f%20===10;let w;
  if(boss)w=[mk(n),[cl(TW_BOSS[(f/20-1)%5])]];
  else if(mini)w=[mk(n),[cl(TW_MINI[((f-10)/20)%5]),one(),one()]];
  else if(f%5===0)w=[mk(n),mk(n),mk(Math.min(5,n+1))];
  else w=[mk(n),mk(Math.min(5,n+(f%2)))];
  const mod=f<=5?-1:(boss||mini||R()<.6)?Math.floor(R()*6):-1;
  const fe=Math.min(f,500),eq=Math.min(NST-1,Math.round(fe<=300?3+fe*3.2:963+(fe-300)*2.68)); // v16-161: floors 1-300 unchanged, 301-500 climb to stage ~1499 · v16-312: 501+ keep the stage of floor 500
  const mul=stageMul0(eq)*(boss?.78:mini?.9:1)*(mod>=0?.92:1)*EGK(EG.tw,fe,300,500)*NC_X(fe,50,300)*(f>500?Math.pow(TW_UP,f-500):1); // v16-161: endgame ramp floors 300-500
  return {f,w,mod,eq,mul,boss,mini,st:{n:'FLOOR '+f+(mod>=0?' · '+TW_MOD[mod].n:''),bio:18,w,boss,mini}};}
const EGI=r=>{const T=TE(),a=[];if(r.ess)a.push(T.ESI+' '+T.nf(r.ess));if(r.gp)a.push(T.GPI+' '+T.nf(r.gp));return a;}; // v16-99
const giveEG=r=>{const G=TE().G;if(r.ess)G.ess=(G.ess||0)+r.ess;if(r.gp)G.gp=(G.gp||0)+r.gp;}; // fara-garaje: no garage parts / money
function twRew(f0){const F=twFloor(f0),f=Math.min(f0,500),r={dm:5+2*Math.floor(f/100),tk:0,gtk:0}; // v16-312: floors 501-1000 pay like floor 500 (no bigger rewards) // v16-161 (Marius): every reward grows with the floor
  if(f0%5===0)r.tk=2+Math.floor(f/150);if(f0%10===0){r.dm=Math.round((100+f/5)/10)*10;r.gtk=3+Math.floor(f/150);r.tk+=1+Math.floor(f/200);} /* fara-garaje: the old Crew Ticket → +1 Recruit ticket */if(f0%50===0)r.dm+=f0>500?400:400+f;const T=TE(),x=f0%10===0?3:1;r.ess=Math.round(.8*x*T.ESS_Ui(F.eq));r.gp=Math.round(x*T.GP_Ui(F.eq));return r;} // v16-161: Essence / Gear Parts by the floor's stage (not yours)
const twG=()=>{const G=TE().G;if(!G.tw)G.tw={b:0};return G.tw;};
const twOK=()=>TE().G.cp.best>=TW_UNLOCK;
const TWA={};function twArenaImg(){const k=B&&B.tw&&B.tw.rd&&window.RAID&&RAID.arena()?'rd':B&&B.tw&&B.tw.wb?'wb':B&&B.tw&&B.tw.dg?'dg_'+B.tw.dg:'im';if(!TWA[k]){TWA[k]=new Image();TWA[k].decoding='async';TWA[k].src=k==='rd'?RAID.arena():k==='wb'?'img/wb/wb_arena.webp':k.startsWith('dg_')?'img/dg/bt_'+k.slice(3)+'.webp':'img/ui6/tw_arena.webp';}return TWA[k];}
function twPower(f){const F=twFloor(f);let p=0;F.w.forEach(w=>w.forEach(t=>{const M=MON[t];p+=(M.hp*.25+M.atk*6+M.def*4)*F.mul;}));return Math.round(p/F.w.length*1.05*(F.mod>=0?1.12:1));}
function twRewHtml(r,big){const T=TE(),a=EGI(r);if(r.dm)a.push(T.DMI+' '+r.dm);if(r.gtk)a.push(GTKI+' '+r.gtk);if(r.tk)a.push(TKI+' '+r.tk);return '<span class="twRw">'+a.join(' &nbsp;')+'</span>';}
const twMap=()=>TALL.map(1024,1786,[[1100,1]]);
function twSize(){const b=$('twBox');if(!b)return;TALL.size(b,twMap());}
addEventListener('resize',()=>{if($('tw').classList.contains('open'))twRender();});
// box 1024 x 1786 units: title 0-346, background from y=250 (panel inside = 56..970 x 852..1334)
function twRender(){const T=TE(),t=twG(),cur=Math.min(TW_N,t.b+1),done=t.b>=TW_N;twSize();
  const M=twMap();GYM=M;let h=TALL.bg(M,'img/ui6/tw_bg.webp',0,250,1024,1536,'gsBg')+'<img class="gsHd" src="img/raidbrand/tw_header.svg" alt="" style="'+gbx(0,0,1024,346)+'"><div class="rsTowerName" style="'+gbx(200,158,624,85)+'">RIFT TOWER</div>';
  h+='<button class="cpB twBk" data-tw="back" style="'+gbx(18,18,96,96)+'">↩</button>';
  h+='<div class="gsL twRec" style="'+gbx(262,712,500,70)+'">RECORD&nbsp;<b>'+t.b+'</b>&nbsp;/ '+TW_N+'</div>';
  h+='<div class="twList" id="twList" style="'+gbx(56,858,914,470)+'">';
  const lo=Math.max(1,cur-12),hi=Math.min(TW_N,cur+12);
  for(let f=hi;f>=lo;f--){const F=twFloor(f),r=twRew(f),st=f<=t.b?3:f===cur&&!done?1:F.boss||F.mini?2:4,boss=F.boss||F.mini;
    const ttl=boss&&st!==3?(F.boss?'BOSS':'MINI-BOSS'):'FLOOR '+f;
    h+='<div class="twRow s'+st+(f===cur?' cur':'')+'" data-f="'+f+'"><img class="twPl" src="img/ui6/tw_f'+(st===3?3:st===1?1:boss?2:st===4?4:0)+'.webp" alt="">'+
      (st===2&&boss?'':'<b class="twN">'+f+'</b>')+'<div class="twT"><b>'+(boss&&st!==3?'FLOOR '+f+' · <i>'+ttl+'</i>':ttl)+'</b><span>'+(st===3?'CLEARED':twRewHtml(r))+'</span></div>'+
      (F.mod>=0&&st!==3?'<img class="twMd" data-md="'+F.mod+'" src="img/ui6/tw_m'+F.mod+'.webp" alt="'+TW_MOD[F.mod].n+'">':'')+'</div>';}
  h+='</div>';
  const F=twFloor(cur),pw=twPower(cur),my=teamPower(curTeamList().filter(Boolean));
  h+='<div class="gsL twB" data-tw="rew" style="'+gbx(70,1418,410,120)+'">REWARDS</div>';
  h+='<div class="gsL twB gold" data-tw="team" style="'+gbx(550,1418,410,120)+'">HEROES</div>';
  h+='<div class="gsL gsBig gold twGo'+(done?' dis':'')+'" data-tw="go" style="'+gbx(170,1585,684,124)+'">'+(done?'TOWER CLEARED!':'CHALLENGE · FLOOR '+cur)+(done?'':'<span style="color:'+(my>=pw*1.15?'#7CFC9A':my>=pw*.85?'#ffd54a':'#ff8a80')+'">'+(window.PWI||'⚡')+' '+pwF(my)+' vs '+pwF(pw)+(my>=pw*1.15?' · EASY':my>=pw*.85?' · EVEN':' · HARD')+'</span>')+'</div>';
  GYM=null;$('twBox').innerHTML=h;
  const L=$('twList'),c=L.querySelector('.cur');if(c)L.scrollTop=c.offsetTop-L.clientHeight/2+c.offsetHeight/2;}
function twOpen(){if(!twOK()){TE().toast('🔒 RIFT TOWER opens after campaign stage 1-10',2600);return;}
  if(!root.classList.contains('open')){root.classList.add('open');window.__BATTLE_ON=true;showMap();}
  twArenaImg();$('tw').classList.add('open');twRender();}
function twClose(){$('tw').classList.remove('open');if(!backToHub())close();}
function twMilestones(){const T=TE(),t=twG();let x='<div class="wS">FIXED REWARDS · FIRST CLEAR OF EACH FLOOR</div><div class="wP"><div>Every floor: '+T.DMI+' <b>5</b> + Essence + Gear Parts</div><div>Every 5th floor: + '+TKI+' <b>2</b></div><div>Every 10th floor (boss): '+T.DMI+' <b>100</b> · '+GTKI+' <b>3</b> · '+TKI+' <b>+1</b></div><div>Every 50th floor: + '+T.DMI+' <b>400</b></div><div>Nothing is random. Each floor gives its reward only once.</div></div><div class="wS">NEXT BIG FLOORS</div>';
  for(let f=Math.ceil((t.b+1)/10)*10,k=0;f<=TW_N&&k<6;f+=10,k++)x+=wRowB(f%50===0?5:f%20===0?4:3,'<b>FLOOR '+f+'</b> '+(f%20===0?'BOSS':'MINI-BOSS'),null,twRewHtml(twRew(f)));
  x+='<div class="wS">MODIFIERS</div>'+TW_MOD.map((m,i)=>'<div class="wP twMP"><img src="img/ui6/tw_m'+i+'.webp" alt=""><span><b>'+m.n+'</b><br>'+m.d+'</span></div>').join('');
  popW('RIFT TOWER',x);}
function twFloorInfo(f){const T=TE(),F=twFloor(f),t=twG(),types=[...new Set(F.w.flat())];
  let x='<div class="wS">FLOOR '+f+' · '+F.w.length+' WAVES</div><div class="wP">'+types.map(k=>MON[k].n).join(' · ')+'</div>';
  if(F.mod>=0)x+='<div class="wS">MODIFIER</div><div class="wP twMP"><img src="img/ui6/tw_m'+F.mod+'.webp" alt=""><span><b>'+TW_MOD[F.mod].n+'</b><br>'+TW_MOD[F.mod].d+'</span></div>';
  x+='<div class="wS">'+(f<=t.b?'CLEARED':'FIRST CLEAR REWARD')+'</div><div class="wP">'+twRewHtml(twRew(f),1)+'</div><div class="wP">Enemy power '+(window.PWI||'⚡')+' '+pwF(twPower(f))+'</div>';
  popW('FLOOR '+f,x);}
// v16-99 (Marius): before every battle you can change the team
function mainCX(t,ep,go,back){const T=TE();return {t,ep,go,back,pool:()=>[...myMechs(),...[0,1,2,3,4].map(crewHero)],get:()=>curTeamList().map(h=>h.id),set:ids=>{T.G.cp.team=ids;},best:bestTeam};}
function twGo(direct){const t=twG();if(t.b>=TW_N)return;$('tw').classList.remove('open');return twGo0(teamHeroes());} // v16-110: no team screen – the HEROES team fights
function twGo0(team){const t=twG();if(t.b>=TW_N)return;if(!team||!team.length)team=bestTeam().map(heroOf);
  const F=twFloor(t.b+1);$('tw').classList.remove('open');try{teamHeroes().forEach(h=>{const d=sprOf(h);if(d)sprLoad(d);});}catch(e){}safeStart(F.eq,team,F);}
// v16-121: AUTO NEXT also in the towers (tester): after a new floor the next one starts after 3 s – same ON/OFF switch as the campaign
const ANX_ROW='<div class="anx" data-a="atog"><span>⟳ AUTO NEXT</span><i id="anxC"></i><b id="anxS"></b></div>';
function anxTower(can,go){const G=TE().G;const show=()=>{const on=G.cp.autoNext!==false,b=$('anxS'),c=$('anxC');if(!b)return;b.textContent=on?'ON':'OFF';b.parentNode.classList.toggle('on',on);c.textContent=on&&ANX.n>0?'next floor in '+ANX.n+'…':on?'':'tap to turn on';};
  const start=()=>{clearInterval(ANX.id);ANX.n=0;if(!can||G.cp.autoNext===false||window.__TUTON)return show();ANX.n=3;show();
    ANX.id=setInterval(()=>{if(!$('cpRes').classList.contains('open')){clearInterval(ANX.id);return;}{const bo=document.getElementById('bsOv');if(bo&&bo.classList.contains('open'))return;} /* v16-350: AUTO NEXT waits while BATTLE STATS is open */ANX.n--;show();if(ANX.n<=0){clearInterval(ANX.id);$('cpRes').classList.remove('open');go();}},1000);};
  start();return ()=>{G.cp.autoNext=G.cp.autoNext===false;TE().save();start();};}
function twFinish(win,retreat){if(B.tw&&B.tw.demo){const cb=B.tw.cb,trn=B.tw.trn,L=B.heroes.filter(u=>u.hero);close();try{cb&&cb(win);}catch(e){}if(trn)setTimeout(()=>bStats(L),300); /* v16-351: Training Room → BATTLE STATS */return;}{const F0=B.tw||{};if(window.TEQ&&!retreat&&!F0.rd&&(win||F0.wb))TEQ(F0.wb?'wb':F0.dg?'dg':'tower',1);}   // v16-238: daily quests
  if(B.tw.rd)return rdFinish(win,retreat);if(B.tw.fg)return fgFinish(win,retreat);if(B.tw.wb)return wbFinish(win,retreat);if(B.tw.dg)return dgFinish(win,retreat);if(B.tw.ct)return ctFinish(win,retreat);const T=TE(),G=T.G,t=twG(),F=B.tw,f=F.f;let html;
  if(win&&f===t.b+1){const r=twRew(f);t.b=f;giveEG(r);if(r.dm)G.dm=(G.dm||0)+r.dm;if(r.gtk)GSD().tk+=r.gtk;T.save();if(r.tk)T.addTickets(r.tk,'Tower floor '+f);
    const rws=[[T.ESI,'+'+T.nf(r.ess)],[T.DMI,'+'+r.dm],[T.GPI,'+'+T.nf(r.gp)]];if(r.gtk)rws.push([GTKI,'+'+r.gtk]);if(r.tk)rws.push([TKI,'+'+r.tk]);
    html=`<div class="rsV"><img class="hi" src="img/ui2/victory.webp" alt="VICTORY"><div class="rsL">RIFT TOWER · FLOOR ${f}<small>${f>=TW_N?'THE TOWER IS CLEARED!':'FLOOR '+(f+1)+' IS OPEN'}</small></div>
      ${rws.slice(0,4).map((q,k)=>`<div class="rsS" style="left:${[10.7,31.3,51.6,72][k]}%">${q[0]}<b>${q[1]}</b></div>`).join('')}
      <div class="rsU">${rws.length>4?rws.slice(4).map(q=>q[0]+' '+q[1]).join(' · ')+' · ':''}Record: floor ${t.b} / ${TW_N}</div></div>
      <div class="rsM">${f<TW_N?ANX_ROW:''}<div class="cpRow">${f<TW_N?'<button class="cpGo nf" data-a="twnext">NEXT FLOOR ▶</button>':''}<button class="cpGo alt" data-a="tw">TOWER</button></div></div>`;}
  else{html=`<div class="rsD"><img class="hi" src="img/ui2/defeat.webp" alt="DEFEAT">${retreat?'<div class="rsR">RETREAT</div>':''}<div class="rsL">RIFT TOWER · FLOOR ${f}<small>HOW TO GET STRONGER – tap one</small></div>
      <div class="rsDB b0" data-a="gear"><img src="img/ui2/i_forge.webp"><span><b>Equip & upgrade gear</b>works only in battles</span></div>
      <div class="rsDB b1" data-a="hsum">${TKI}<span><b>Summon more mechanics</b>higher color = much stronger · duplicates +1 star</span></div>
      <div class="rsDB b2" data-a="team"><img src="img/ui2/i_star1.webp"><span><b>Better team & skills</b>${F.mod>=0?'this floor: '+TW_MOD[F.mod].n:'Essence → LEVEL UP · Ascension'}</span></div>
      <button class="rsGo" data-a="twretry">RETRY</button></div>
      <div class="rsM"><div class="cpRow"><button class="cpGo alt" data-a="team">${IMGI('img/ui2/i_star1.webp','1.3em','-.35em')} HEROES</button><button class="cpGo alt" data-a="tw">TOWER</button></div></div>`;}
  $('cpResBox').classList.add('rsSk');$('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;clearInterval(ANX.id);
  const anxT=anxTower(win&&f===t.b&&f<TW_N,()=>twGo(true));
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;if(a==='atog'){anxT();return;}clearInterval(ANX.id);ANX.n=0;$('cpRes').classList.remove('open');$('bt').classList.remove('open');
    if(a==='twnext'||a==='twretry')twGo(true);else if(a==='team'){showMap();TWS.ret=1;openGear();}else if(a==='gear'){showMap();TWS.ret=1;openGear();}
    else if(a==='hsum'){showMap();TWS.ret=1;openGear();const T2=TE();if(T2.openSummon){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;T2.openSummon('m');}}else{showMap();twOpen();}};}
$('tw').addEventListener('click',e=>{const md=e.target.closest('[data-md]');if(md){twMilestones();return;}const el=e.target.closest('[data-tw]');
  if(el){const a=el.dataset.tw;if(a==='back')twClose();else if(a==='rew')twMilestones();else if(a==='team'){$('tw').classList.remove('open');TWS.ret=1;openGear();}else if(a==='go')twGo();return;}
  const row=e.target.closest('.twRow');if(row)twFloorInfo(+row.dataset.f);});
const twCss=document.createElement('style');twCss.textContent=`
#tw{position:fixed;inset:0;z-index:8;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 30%,#16264d,#05070c 75%)}#tw.open{display:flex}
#twBox{position:relative;--u:.35px;overflow:hidden;border-radius:calc(var(--u)*18);background:#0a1322}#twBox>*{position:absolute}
#twBox .twBk{min-width:0;padding:0;border-radius:50%;font-size:calc(var(--u)*46);z-index:2}
.twRec{font-size:calc(var(--u)*34);border-radius:calc(var(--u)*40);background:linear-gradient(#0d1a33e6,#05081ae6);box-shadow:0 0 0 calc(var(--u)*3) #e0aa25,0 calc(var(--u)*6) calc(var(--u)*14) #000a}.twRec b{color:#ffd54a;font-size:1.25em}
.twList{overflow-y:auto;overflow-x:hidden;touch-action:pan-y;padding:calc(var(--u)*6) 0;-webkit-mask:linear-gradient(#0000,#000 4%,#000 96%,#0000);mask:linear-gradient(#0000,#000 4%,#000 96%,#0000)}
.twRow{position:relative;height:calc(var(--u)*118);margin:0 auto calc(var(--u)*4);width:calc(var(--u)*900)}
.twRow.s4{opacity:.82}
.twPl{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.twN{position:absolute;left:calc(var(--u)*28);top:calc(var(--u)*27);width:calc(var(--u)*118);height:calc(var(--u)*64);display:flex;align-items:center;justify-content:center;font:900 italic calc(var(--u)*40) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000}
.twRow.s1 .twN{color:#ffd54a}.twRow.s4 .twN{color:#9aa4b1}
.twT{position:absolute;left:calc(var(--u)*190);right:calc(var(--u)*150);top:calc(var(--u)*18);bottom:calc(var(--u)*18);display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*4);overflow:hidden}
.twT b{font:900 italic calc(var(--u)*34) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000;white-space:nowrap}.twT b i{color:#ff8a65}
.twRow.s1 .twT b{color:#ffe082}.twRow.s3 .twT b{color:#cfd8dc}
.twT span{font:900 calc(var(--u)*30) Game,system-ui;color:#d7e3ff;white-space:nowrap;display:flex;align-items:center;gap:calc(var(--u)*4)}.twT span img{height:1.35em!important;width:auto;vertical-align:middle}
.twRow.s3 .twT span{color:#7CFC9A;font-weight:900}
/* v16-113: floors with many rewards (every 10th floor): smaller letters, the auto-fit does the rest (was cut) */
.twT>span:has(img:nth-of-type(5)){font-size:calc(var(--u)*25);letter-spacing:-.02em}.twT>span .twRw{font-size:inherit!important}
.twMd{position:absolute;right:calc(var(--u)*26);top:calc(var(--u)*16);width:calc(var(--u)*84);height:calc(var(--u)*84);filter:drop-shadow(0 calc(var(--u)*3) calc(var(--u)*4) #000)}
.twRow.s4 .twMd{right:calc(var(--u)*130)}
.twB{font-size:calc(var(--u)*40)}.twB.gold{color:#3a1d00;text-shadow:0 calc(var(--u)*2) 0 #fff7}
.twGo{font-size:calc(var(--u)*44)}
.twRw img{height:1.35em!important;width:auto!important;vertical-align:-.3em}.twMP{display:flex;align-items:center;gap:10px;text-align:left}.twMP img{width:44px;height:44px;flex:none}.twGo span{font-size:.6em}
`;document.head.appendChild(twCss);
// Tower button in the side menu (under ARENA) – only if that menu still exists
function twBtn(){const sd=$('side');if(!sd||$('twBtn'))return;const b=document.createElement('button');b.id='twBtn';b.innerHTML='<img src="img/ui6/tw_ic.webp" alt="Tower">';b.onclick=()=>twOpen();
  const ar=$('arBtn'),cp=$('cpBtn'),ref=ar||cp;if(ref&&ref.nextSibling)sd.insertBefore(b,ref.nextSibling);else sd.appendChild(b);}
setTimeout(twBtn,0);setTimeout(()=>{const b=$('twBtn'),ar=$('arBtn');if(b&&ar&&ar.nextSibling!==b)ar.parentNode.insertBefore(b,ar.nextSibling);else twBtn();},1500);

// ---------------------------------------------------------------- v16-55: BATTLE HUB + CLASS TOWERS (Marius' pictures in img/ui7/)
// BATTLE button on the map → one page with all battle modes (Campaign · Arena · Rift Tower · Class Towers · Arena Cup · Coming soon).
// The separate ARENA / TOWER buttons on the map are gone (fewer icons on the main page).
const HUBS={from:0};
const hubEl=document.createElement('div');hubEl.id='hub';hubEl.innerHTML='<div id="hubBox"></div>';root.appendChild(hubEl);
const ctEl=document.createElement('div');ctEl.id='ct';ctEl.innerHTML='<div id="ctBox"></div>';root.appendChild(ctEl);
function boxSize(id,w,h){const b=$(id);if(!b)return;const k=Math.min(innerWidth/w,innerHeight/h);b.style.width=w*k+'px';b.style.height=h*k+'px';b.style.setProperty('--u',k+'px');}
// v16-56: the hub / class-tower pages fill the WHOLE phone screen. The pictures are 2:3 (ChatGPT's tallest size), a phone is ~9:20,
// so the box is as wide as the screen and HX design-units taller than 1536: the empty asphalt in the middle of hub_bg is extended
// with hub_mid.webp (a mirrored strip of it, repeats without a seam) and the buttons/cards are spread over the extra height.
let HX=0;
function tallBox(id){const b=$(id);if(!b)return 0;const k=innerWidth/1024,H=innerHeight/k;
  if(H<1536){b.classList.remove('tall');boxSize(id,1024,1536);return HX=0;}
  b.classList.add('tall');b.style.width=innerWidth+'px';b.style.height=innerHeight+'px';b.style.setProperty('--u',k+'px');return HX=H-1536;}
function tallBg(){return '<div class="hubBg rsHubBackdrop" aria-hidden="true"></div>';}
addEventListener('resize',()=>{if(hubEl.classList.contains('open'))hubRender();if(ctEl.classList.contains('open'))ctRender();});
function rootOn(){if(!root.classList.contains('open')){root.classList.add('open');window.__BATTLE_ON=true;showMap();}}
// v16-58: bigger tabs (Marius: "too small, too much empty space"). The banners are 1100×~143, already as wide as the page, so a
// taller tab = the banner cut in 3: left title block + right frame end at the same scale, the middle art cropped around cx (no stretching).
const HUBM=[
 {k:'camp',im:'m_camp',sh:160,cx:600},{k:'arena',im:'m_arena',sh:143,cx:670},{k:'tower',im:'m_tower',art:'img/raidbrand/m_tower.svg',name:'RIFT TOWER',sh:144,cx:660},
 {k:'class',im:'m_class',sh:143,cx:735},{k:'cup',im:'m_cup',art:'img/raidbrand/m_cup.svg',name:'ARENA CUP',sh:144,cx:670},{k:'boss',im:'m_bossw',sh:143,cx:650,L:280,R:16},{k:'dg',im:'m_dgw',sh:143,cx:670,L:250,R:16}];
// v16-415 (Marius 29 nov: "all the same size + small animations"): WORLD BOSS / DUNGEONS / SERVER RAID / DYNO GARAGE were taller pictures shown whole
// (narrower than the others) → img/ui7/m_*w.webp = the same picture rebuilt as a wide tab (title block kept whole, art widened, frame tiled;
// script /tools/widebn.py idea) and cut in 3 like the others (L / R = title block and frame end in px of the 1100×143 picture)
HUBM.push({k:'forge',im:'m_forge',sh:143,cx:560});
if(window.SEC&&SEC.TEST_ACC)HUBM.push({k:'raid',im:'m_raidw',sh:143,cx:470,L:16,R:269}); // v16-408 SERVER RAID – only the owner's test account until the Grand Release
// fara-garaje: DYNO GARAGE tab removed (v16-398) // v16-392: THE FORGE for everybody (Marius 27 nov), opens at chapter 5 (stage 121)
const FG_UNLOCK=120,fgOK=()=>TE().G.cp.best>=FG_UNLOCK||!!(window.SEC&&SEC.TEST_ACC); // v16-60: WORLD BOSS in place of COMING SOON (Marius' banner, shown whole)
const HUB_L=395,HUB_R=46,HUB_W=1012;
// v16-415 (no-flash rule): the tab pictures are decoded once in advance
const HUBPRE=[];setTimeout(()=>{HUBM.forEach(m=>{const u=m.full||m.art||'img/ui7/'+m.im+'.webp',im=new Image();im.decoding='async';im.src=u;HUBPRE.push(im);if(im.decode)im.decode().then(()=>{try{if(window.PAGEFX)window.PAGEFX.ready.add(new URL(u,location.href).href);}catch(e){}}).catch(()=>{});});},3000);
function hubTab(m,hh){const f=hh/m.sh,u='url('+(m.art||'img/ui7/'+m.im+'.webp')+')',L0=m.L||HUB_L,R0=m.R||HUB_R,L=L0*f,R=R0*f,M=HUB_W-L-R,full=1100*f,
    SM=(1100-L0-R0)*f,st=M>SM,mf=st?M/(1100-L0-R0):f, // v16-414: small tabs (10 cards) – the art between title and frame end is narrower than the gap → stretch it a little (before: empty strip + a 2nd frame end)
    px=st?-L0*mf:Math.min(-L0*f,Math.max(M-(1100-R0)*f,M/2-m.cx*f)); // background x of the middle part: src cx in its centre, never past the title or the frame end
  return '<i class="hubP" style="left:0;width:'+GSU(L+1)+';background:'+u+' 0 0/'+GSU(full)+' 100% no-repeat"></i>'+
    '<i class="hubP" style="left:'+GSU(L)+';width:'+GSU(M+1)+';background:'+u+' '+GSU(px)+' 0/'+GSU(1100*mf)+' 100% no-repeat"></i>'+
    '<i class="hubP" style="right:0;width:'+GSU(R)+';background:'+u+' 100% 0/'+GSU(full)+' 100% no-repeat"></i>';}
// v16-224 (Marius): RED ❗ wherever there is something to do – battle modes with free tries / rewards waiting
function hubTodo(){const o={};try{
  if(wbOK()){const w=wbG();o.boss=wbKeys()>0||(w.dmg>0&&WB_TIER.some((q,i)=>wbTierSt(i)===1));}
  if(dgOK())o.dg=DG_K.some(k=>dgDay(k)>0);
  if(window.TFORGE&&TFORGE.on())o.forge=TFORGE.todo();
  if(window.RAID&&RAID.on())o.raid=RAID.todo();
  if(arOK())o.arena=!!(window.ONLINE&&ONLINE.arTk&&ONLINE.arTk()>0);
 }catch(e){}return o;}
function hubRender(){const T=TE(),G=T.G;tallBox('hubBox');const TD=hubTodo();
  let h=tallBg()+'<div class="rsHubName">BATTLE</div><button class="cpB hubBk" data-hb="back" style="'+gbx(18,18,96,96)+'">↩</button>';
  const st={camp:'STAGE '+sLabel(Math.min(G.cp.best,NST-1)),arena:arOK()?'PvP · ONLINE':'🔒 STAGE '+sLabel(AR_UNLOCK),tower:twOK()?'FLOOR '+Math.min(TW_N,twG().b+1)+' / '+TW_N:'🔒 STAGE '+sLabel(TW_UNLOCK),
    class:ctOK()?(ctToday().length>=6?'TODAY: ALL CLASSES':'TODAY: '+ctToday().map(k=>ROLE[k].n.toUpperCase()).join(' · ')):'🔒 STAGE '+sLabel(CT_UNLOCK),cup:arOK()?'EVERY WEEKEND':'🔒 STAGE '+sLabel(AR_UNLOCK),soon:'',forge:fgOK()?(window.TFORGE&&TFORGE.sub?TFORGE.sub():''):'🔒 STAGE '+sLabel(FG_UNLOCK),raid:window.RAID&&RAID.sub?RAID.sub():'',
    boss:wbOK()?WBOSS[wbCur()].n+' · KEYS '+wbKeys()+'/'+wbKMax():'🔒 STAGE '+sLabel(WB_UNLOCK-1),
    dg:dgOK()?'KEYS '+DG_K.reduce((a,k)=>a+dgDay(k),0)+'/'+DG_K.length*dgMax()+((t=>t?' +'+t:'')(DG_K.reduce((a,k)=>a+dgBon(k),0))):'🔒 STAGE '+sLabel(DG_UNLOCK)};
  const chS=HX>320&&window.GPX&&GPX.champ&&GPX.champ()?320:0, // v16-416: GRAND PRIX CHAMPION golden statue at the bottom (only when the phone has the extra height)
    top=285,avail=1536+HX-(HX>0?250:20)-top-chS,n=HUBM.length,ex=()=>1, // v16-415: every tab the same height
    hh=Math.max(118,Math.min(190,(avail-(n-1)*30)/HUBM.reduce((a,m)=>a+ex(m),0))),ths=HUBM.map(m=>m.full?Math.min(HUB_W/m.ar,hh*ex(m)):hh*ex(m)),sum=ths.reduce((a,b)=>a+b,0),
    gap=Math.max(10,Math.min(70,(avail-sum)/(n-1)));let y=top+Math.max(0,(avail-sum-(n-1)*gap)*.4);
  HUBM.forEach((m,i)=>{const th=ths[i],lock=((m.k==='arena'||m.k==='cup')&&!arOK())||(m.k==='tower'&&!twOK())||(m.k==='class'&&!ctOK())||(m.k==='boss'&&!wbOK())||(m.k==='dg'&&!dgOK())||(m.k==='forge'&&!fgOK()),bw=m.full?Math.min(HUB_W,th*m.ar):HUB_W;
    h+='<div class="hubM'+(lock?' lk':'')+'" data-hb="'+m.k+'" style="'+gbx((1024-bw)/2,y,bw,th)+'--hi:'+i+';--hd:'+(i%2?1:-1)+'">'+(m.full?'<img src="'+m.full+'" alt="">':hubTab(m,th))+(m.name?'<b class="rsHubMode" style="--hf:'+th/144+'">'+m.name+'</b>':'')+'<i class="hubSh"></i>'+(st[m.k]?'<b class="hubS">'+st[m.k]+'</b>':'')+(TD[m.k]&&!lock?'<i class="rdx hubX'+(m.k==='dg'?' ex':'')+'"></i>':'')+'</div>';y+=th+gap;});
  if(chS)h+='<div class="hubCh" style="position:absolute;z-index:3;'+gbx(40,1536+HX-250-chS+10,944,chS-20)+'display:flex;align-items:center"><div style="width:100%">'+GPX.statue()+'</div></div>';
  const hb=$('hubBox');hb.innerHTML=h;hb.classList.toggle('lofx',!!(window.GFX&&GFX.low));}
// v16-415: the tabs slide in one after the other (left / right) when the page opens – only on open, not on a resize
function hubIn(){const hb=$('hubBox');if(!hb)return;hb.classList.remove('hin');void hb.offsetWidth;hb.classList.add('hin');clearTimeout(hubIn.t);hubIn.t=setTimeout(()=>hb.classList.remove('hin'),1400);}
function hubOpen(){HM=0;rootOn();HUBS.from=0;hubEl.classList.add('open');hubRender();hubIn();}
function hubClose(){hubEl.classList.remove('open');close();}
function hubGo(k){if(k==='back'){hubClose();return;}
  if(k==='raid'){if(window.RAID)RAID.open();return;}
  if(k==='forge'){if(!fgOK()){TE().toast('🔒 THE FORGE opens after campaign stage '+sLabel(FG_UNLOCK),2600);return;}if(window.TFORGE)TFORGE.open();return;}
  if(k==='soon'){TE().toast('🔒 New battle modes are coming soon!',2200);return;}
  if(k==='tower'&&!twOK()){TE().toast('🔒 RIFT TOWER opens after campaign stage '+sLabel(TW_UNLOCK),2600);return;}
  if(k==='class'&&!ctOK()){TE().toast('🔒 CLASS TOWERS open after campaign stage '+sLabel(CT_UNLOCK),2600);return;}
  if(k==='boss'&&!wbOK()){TE().toast('🔒 WORLD BOSS opens after campaign stage '+sLabel(WB_UNLOCK-1),2600);return;}
  if(k==='dg'&&!dgOK()){TE().toast('🔒 DUNGEONS open after campaign stage '+sLabel(DG_UNLOCK),2600);return;}
  if((k==='arena'||k==='cup')&&!arOK()){TE().toast('🔒 '+(k==='arena'?'ARENA':'ARENA CUP')+' opens after campaign stage '+sLabel(AR_UNLOCK),2600);return;}
  hubEl.classList.remove('open');HUBS.from=1;
  if(k==='boss'){wbOpen();return;}
  if(k==='dg'){dgOpen();return;}
  if(k==='camp')return;                       // the campaign map is already under the hub
  if(k==='tower'){twOpen();return;}
  if(k==='class'){ctOpen();return;}
  if(k==='arena'||k==='cup'){close();HUBS.from=0;if(window.ONLINE)ONLINE.open(k==='arena'?'olArena':'olCupS',{solo:1,hub:1});}}
hubEl.addEventListener('click',e=>{const el=e.target.closest('[data-hb]');if(el)hubGo(el.dataset.hb);});
// back from a mode that was opened from the hub → the hub again
function backToHub(){if(HUBS.from){HUBS.from=0;hubEl.classList.add('open');hubRender();hubIn();return true;}return false;}

// ---- CLASS TOWERS: one tower per class (Bruiser · Racer · Scanner · Medic · Sprayer · Shocker), 100 floors each,
// only heroes of that class (+ Legend heroes) may fight. Each tower is open on 2 days a week, Sunday all are open.
// FIXED rewards on the first clear (nothing random): 💎 + coins every floor, a SET PIECE of that class every 5th floor
// (slot in a fixed order, grade Rare → Epic → Legendary → Mythic), 💎 + gear ticket every 10th. Saved in G.ct = {class: floors cleared}.
const CT_K=['engine','tuning','inspect','service','paint','elec'],CT_N=1000,CT_UNLOCK=20,CT_UP=1.0065; // v16-312 (Marius 25 nov): 1000 floors – 501+ ×1.0065 per floor, max MYTHIC set pieces
 // v16-161 (Marius 22 nov): 100 → 500 floors
const AR_UNLOCK=20,arOK=()=>TE().G.cp.best>=AR_UNLOCK; // v16-120: ARENA + ARENA CUP open with the Class Towers (end of chapter 1) – new players are not thrown into PvP
const CT_DAYS={engine:[1,4],tuning:[1,4],inspect:[2,5],service:[2,5],paint:[3,6],elec:[3,6]};
const DAYN=['SUN','MON','TUE','WED','THU','FRI','SAT'],DAYL=['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
const ctOK=()=>TE().G.cp.best>=CT_UNLOCK;
const ctDay=()=>new Date().getDay();
const ctOpenK=k=>ctDay()===0||CT_DAYS[k].includes(ctDay());
const ctToday=()=>CT_K.filter(ctOpenK);
const ctG=()=>{const G=TE().G;if(!G.ct)G.ct={};CT_K.forEach(k=>{if(!G.ct[k])G.ct[k]=0;});return G.ct;};
const CTS={k:null};
function ctFloor(k,f){const ci=CT_K.indexOf(k),R=seeded(7001+ci*1009+f*97),pk=a=>a[Math.floor(R()*a.length)],act=f<=100?Math.min(9,Math.floor((f-1)/10)):Math.min(ACTS.length-1,9+Math.floor((f-101)/80)),cl=m=>act?monClone(m,act):m;
  const pool=[];while(pool.length<4){const m=pk(TW_REG);if(!pool.includes(m))pool.push(m);}
  const n=Math.min(5,3+Math.floor(f/30)),one=()=>cl(pk(pool)),mk=q=>{const w=[];for(let i=0;i<q;i++)w.push(one());return w;};
  const boss=f%20===0,mini=f%20===10;let w;
  if(boss)w=[mk(n),[cl(TW_BOSS[(f/20-1+ci)%5])]];else if(mini)w=[mk(n),[cl(TW_MINI[((f-10)/20+ci)%5]),one(),one()]];
  else if(f%5===0)w=[mk(n),mk(n),mk(Math.min(5,n+1))];else w=[mk(n),mk(Math.min(5,n+(f%2)))];
  const mod=f<=10?-1:(boss||mini||R()<.4)?Math.floor(R()*6):-1;
  const fe=Math.min(f,500),eq=Math.min(NST-1,Math.round(fe<=100?2+fe*2.4:242+(fe-100)*3.14)),mul=stageMul0(eq)*(boss?.78:mini?.9:1)*(mod>=0?.92:1)*.85*EGK(EG.ct,fe,300,500)*NC_X(fe,50,300)*(f>500?Math.pow(CT_UP,f-500):1); // v16-161: endgame ramp floors 300-500
 
  return {f,ct:k,w,mod,eq,mul,boss,mini,st:{n:ROLE[k].n.toUpperCase()+' '+f+(mod>=0?' · '+TW_MOD[mod].n:''),bio:18,w,boss,mini}};}
const CT_GR=f=>f<=30?2:f<=60?3:f<=90?4:f<=300||f>500?5:6;const ctSetF=f=>f<=100?f%5===0:f<=300?f%20===0:f<=500?f>=350&&(f-350)%30===0:f%50===0; // v16-312: 501-1000 = a MYTHIC set piece every 50th floor (never Ascended) // v16-161 (Marius): 101-300 a MYTHIC set piece every 20 floors (10) · 350, 380 … 500 = the 6 pieces of an ASCENDED set
const ctSlot=f=>f<=100?f/5-1:f<=300?(f-100)/20-1:f<=500?(f-350)/30:(f-500)/50-1;
function ctRew(k,f0){const F=ctFloor(k,f0),f=Math.min(f0,500),r={dm:3+Math.floor(f/100),gtk:0,set:null}; // v16-312: 501-1000 pay like floor 500
  if(f0>500){if(ctSetF(f0))r.set={s:GSLOT[ctSlot(f0)%6].k,r:CT_GR(f0)};if(f0%10===0){r.dm=Math.round((50+f/10)/5)*5;r.gtk=1+Math.floor(f/200);}const T=TE();r.ess=Math.round(.5*T.ESS_Ui(F.eq));r.gp=Math.round(.6*T.GP_Ui(F.eq));return r;} // v16-161 (Marius): every reward grows with the floor
  if(ctSetF(f))r.set={s:GSLOT[ctSlot(f)%6].k,r:CT_GR(f)};if(f%10===0){r.dm=Math.round((50+f/10)/5)*5;r.gtk=1+Math.floor(f/200);}if(f%50===0)r.dm+=200+Math.round(f/2);const T=TE(),x=f>100&&f%5===0&&!ctSetF(f)?2:1;r.ess=Math.round(.5*x*T.ESS_Ui(F.eq));r.gp=Math.round(.6*x*T.GP_Ui(F.eq));return r;} // v16-161: Essence / Gear Parts by the floor's stage; floors 101+ every 5th floor without a set piece give ×2
function ctPower(k,f){const F=ctFloor(k,f);let p=0;F.w.forEach(w=>w.forEach(t=>{const M=MON[t];p+=(M.hp*.25+M.atk*6+M.def*4)*F.mul;}));return Math.round(p/F.w.length*1.05*(F.mod>=0?1.12:1));}
const ctPool=k=>myMechs().filter(h=>clsOf(h)===k); // v16-246: Mythic heroes go into the tower of their class
function ctTeam(k){const P=ctPool(k),tm=curTeamList().map(h=>h.id),a=P.filter(h=>tm.includes(h.id));return [...a,...P.filter(h=>!tm.includes(h.id)).sort((x,y)=>pow(y)-pow(x))].slice(0,TMAX);} // v16-110: automatic (BATTLE TEAM heroes of this class first, then the strongest)
const GRC=['#b0bec5','#66bb6a','#42a5f5','#ab47bc','#ffb300','#ff3d3d','#2ef3ff'];
function ctSetHtml(s){return '<img src="img/ui4/st_'+s.k+'_'+s.s+'.webp" alt="" style="border-radius:4px;background:'+GRC[s.r]+'55;box-shadow:0 0 0 2px '+GRC[s.r]+'">';}
function ctRewHtml(k,r,big){const T=TE(),a=EGI(r);if(r.set)a.push(ctSetHtml({k,s:r.set.s,r:r.set.r}));if(r.dm)a.push(T.DMI+' '+r.dm);if(r.gtk)a.push(GTKI+' '+r.gtk);return '<span class="twRw">'+a.join(' &nbsp;')+'</span>';}
function ctDaysTxt(k){return CT_DAYS[k].map(d=>DAYN[d]).join(' · ')+' · SUN';}
// list of the 6 towers
function ctRenderList(){const t=ctG(),d=ctDay();tallBox('ctBox');
  let h=tallBg()+'<img src="img/ui7/ct_logo.webp" alt="CLASS TOWERS" style="'+gbx(0,4,1024,354)+'">';
  h+='<button class="cpB hubBk" data-ct="back" style="'+gbx(14,250,96,96)+'">↩</button>';
  h+='<div class="ctDay" style="'+gbx(62,366,900,126)+'"><img src="img/ui7/bar_long.webp" alt=""><b>TODAY · '+DAYL[d]+'</b><small>'+(d===0?'ALL TOWERS ARE OPEN':ctToday().map(k=>ROLE[k].n.toUpperCase()).join(' & ')+' OPEN · SUNDAY ALL')+'</small></div>';
  CT_K.forEach((k,i)=>{const op=ctOpenK(k),x=37+(i%3)*325,y=510+HX*.14+Math.floor(i/3)*(425+HX*.14);
    h+='<div class="ctC'+(op?'':' cl')+'" data-ck="'+k+'" style="'+gbx(x,y,300,404)+'"><img src="img/ui7/ct_'+(op?'c_':'l_')+k+'.webp" alt="">'+
      '<b class="ctN"><img src="img/ui4/cls_'+k+'.webp" alt="">'+ROLE[k].n.toUpperCase()+'</b><span class="ctF">'+(op?'FLOOR '+Math.min(CT_N,t[k]+1)+(t[k]>=CT_N?' ✓':''):ctDaysTxt(k))+'</span></div>';});
  h+='<div class="ctBt" data-ct="rew" style="'+gbx(60,1372+HX*.92,430,140)+'"><img src="img/ui7/btn_grey.webp" alt=""><b>REWARDS</b></div>';
  h+='<div class="ctBt" data-ct="heroes" style="'+gbx(534,1372+HX*.92,430,140)+'"><img src="img/ui7/btn_green.webp" alt=""><b>HEROES</b></div>';
  $('ctBox').innerHTML=h;}
// one tower
function ctRenderTower(k){const T=TE(),t=ctG(),cur=Math.min(CT_N,t[k]+1),done=t[k]>=CT_N,op=ctOpenK(k);tallBox('ctBox');const Y=HX*.04;
  let h=tallBg();
  h+='<div class="ctTi" style="'+gbx(12,10,1000,300)+'"><img src="img/ui7/bar_gold.webp" alt=""><b><img src="img/ui4/cls_'+k+'.webp" alt="">'+ROLE[k].n.toUpperCase()+' TOWER</b></div>';
  h+='<button class="cpB hubBk" data-ct="list" style="'+gbx(14,250,96,96)+'">↩</button>';
  h+='<img class="ctTw" src="img/ui7/ct_'+k+'.webp" alt="" style="'+gbx(40,300+Y,300,366)+(op?'':'filter:grayscale(1) brightness(.6)')+'">';
  h+='<div class="ctRec" style="'+gbx(370,300+Y,620,222)+'"><img src="img/ui7/bar_crown.webp" alt=""><span>RECORD</span><span><b>'+t[k]+'</b>/'+CT_N+'</span></div>';
  const tm=ctTeam(k),my=teamPower(tm),pw=ctPower(k,cur);
  h+='<div class="ctTeam" style="'+gbx(360,532+Y,640,150)+'">'+(tm.length?tm.map(x=>'<img src="'+portraitURL(x)+'" alt="">').join(''):'<i>NO '+ROLE[k].n.toUpperCase()+' HEROES YET – summon some!</i>')+'</div>';
  h+='<div class="ctRule" style="'+gbx(360,684+Y,640,40)+'">ONLY '+ROLE[k].n.toUpperCase()+' HEROES (MYTHIC TOO) · BEST 5 FIGHT</div>';
  h+='<div class="twList" id="ctList" style="'+gbx(56,738+Y,914,560+HX*.86)+'">';
  const lo=Math.max(1,cur-10),hi=Math.min(CT_N,cur+10);
  for(let f=hi;f>=lo;f--){const F=ctFloor(k,f),r=ctRew(k,f),st=f<=t[k]?3:f===cur&&!done?1:F.boss||F.mini?2:4,boss=F.boss||F.mini;
    h+='<div class="twRow s'+st+(f===cur?' cur':'')+'" data-cf="'+f+'"><img class="twPl" src="img/ui6/tw_f'+(st===3?3:st===1?1:boss?2:st===4?4:0)+'.webp" alt="">'+
      (st===2&&boss?'':'<b class="twN">'+f+'</b>')+'<div class="twT"><b>'+(boss&&st!==3?'FLOOR '+f+' · <i>'+(F.boss?'BOSS':'MINI-BOSS')+'</i>':'FLOOR '+f)+'</b><span>'+(st===3?'CLEARED':ctRewHtml(k,r))+'</span></div>'+
      (F.mod>=0&&st!==3?'<img class="twMd" src="img/ui6/tw_m'+F.mod+'.webp" alt="'+TW_MOD[F.mod].n+'">':'')+'</div>';}
  h+='</div>';
  h+='<div class="ctBt sm" data-ct="trew" style="'+gbx(40,1318+HX*.92,320,110)+'"><img src="img/ui7/btn_grey.webp" alt=""><b>REWARDS</b></div>';
  const can=op&&!done&&tm.length,col=my>=pw*1.15?'#7CFC9A':my>=pw*.85?'#ffd54a':'#ff8a80';
  h+='<div class="ctBt go'+(can?'':' dis')+'" data-ct="go" style="'+gbx(380,1306+HX*.92,604,150)+'"><img src="img/ui7/'+(can?'btn_green':'btn_grey')+'.webp" alt=""><b>'+(done?'TOWER CLEARED!':!op?'CLOSED TODAY':'CHALLENGE · '+cur)+'</b>'+
    (can?'<small style="color:'+col+'">'+(window.PWI||'⚡')+' '+pwF(my)+' vs '+pwF(pw)+'</small>':!op?'<small>OPEN: '+ctDaysTxt(k)+'</small>':'')+'</div>';
  $('ctBox').innerHTML=h;const L=$('ctList'),c=L.querySelector('.cur');if(c)L.scrollTop=c.offsetTop-L.clientHeight/2+c.offsetHeight/2;
  CT_K.length;tm.forEach(x=>{try{const d=sprOf(x);if(d)sprLoad(d);}catch(e){}});}
function ctRender(){if(CTS.k)ctRenderTower(CTS.k);else ctRenderList();}
function ctOpen(k){if(!ctOK()){TE().toast('🔒 CLASS TOWERS open after campaign stage '+sLabel(CT_UNLOCK),2600);return;}rootOn();twArenaImg();CTS.k=k||null;ctEl.classList.add('open');ctRender();}
function ctClose(){ctEl.classList.remove('open');if(!backToHub())close();}
function ctRules(){const T=TE();let x='<div class="wS">HOW IT WORKS</div><div class="wP"><div>6 towers, one per class · <b>'+CT_N+' floors</b> each.</div><div>Only heroes of that class + <b>Legend</b> heroes fight (your best 5).</div><div>Each tower is open on 2 days a week · <b>SUNDAY all towers are open</b>.</div></div><div class="wS">SCHEDULE</div>';
  CT_K.forEach(k=>x+=wRowB(CT_K.indexOf(k)%6,'<b>'+ROLE[k].n.toUpperCase()+'</b>',null,ctDaysTxt(k)));
  x+='<div class="wS">FIXED REWARDS · FIRST CLEAR</div><div class="wP"><div>Every floor: '+T.DMI+' <b>3</b> + coins</div><div>Floors 1-100, every 5th floor: <b>1 SET PIECE</b> of that class (Rare → Epic → Legendary → Mythic)</div><div>Floors 101-300: a <b>MYTHIC SET PIECE</b> every 20th floor</div><div>Floors 350 · 380 · 410 · 440 · 470 · 500: the 6 pieces of an <b style="color:#2ef3ff">ASCENDED SET</b> of that class</div><div>Floors 501-1000: a <b>MYTHIC SET PIECE</b> every 50th floor · very hard, the last floors are for the future</div><div>Every 10th floor (boss): '+T.DMI+' <b>50+</b> · '+GTKI+' <b>1+</b></div><div>Every 50th floor: + '+T.DMI+' <b>200+</b></div><div>The higher the floor, the bigger every reward.</div><div>Nothing is random. Each floor gives its reward only once.</div></div>';
  popW('CLASS TOWERS',x);}
function ctTRew(k){const t=ctG();let x='<div class="wS">'+ROLE[k].n.toUpperCase()+' TOWER · NEXT SET PIECES</div>';
  for(let f=Math.ceil((t[k]+1)/5)*5,n=0;f<=CT_N&&n<8;f+=5){const r=ctRew(k,f);if(!r.set)continue;n++;const it=SETS[k].p[GSLOT.findIndex(s=>s.k===r.set.s)];
    x+=wRowB(r.set.r,'<b>FLOOR '+f+'</b> '+it,null,ctRewHtml(k,r));}
  x+='<div class="wS">SET · '+SETS[k].n.toUpperCase()+'</div><div class="wP"><div>'+SET_RULE+'</div><div>The bonus works only on '+ROLE[k].n+' heroes.</div></div>';
  popW(ROLE[k].n.toUpperCase()+' TOWER',x);}
function ctFloorInfo(k,f){const T=TE(),F=ctFloor(k,f),t=ctG(),types=[...new Set(F.w.flat())];
  let x='<div class="wS">FLOOR '+f+' · '+F.w.length+' WAVES</div><div class="wP">'+types.map(q=>MON[q].n).join(' · ')+'</div>';
  if(F.mod>=0)x+='<div class="wS">MODIFIER</div><div class="wP twMP"><img src="img/ui6/tw_m'+F.mod+'.webp" alt=""><span><b>'+TW_MOD[F.mod].n+'</b><br>'+TW_MOD[F.mod].d+'</span></div>';
  x+='<div class="wS">'+(f<=t[k]?'CLEARED':'FIRST CLEAR REWARD')+'</div><div class="wP">'+ctRewHtml(k,ctRew(k,f),1)+'</div><div class="wP">Enemy power '+(window.PWI||'⚡')+' '+pwF(ctPower(k,f))+'</div>';
  popW('FLOOR '+f,x);}
function ctGo(k,direct){const t=ctG();if(t[k]>=CT_N)return;if(!ctOpenK(k)){TE().toast('🔒 This tower is closed today · open: '+ctDaysTxt(k),2600);return;}
  if(!ctPool(k).length){TE().toast('You have no '+ROLE[k].n+' heroes yet – summon some!',2600);return;}
  const f=t[k]+1;CTS.k=k;ctEl.classList.remove('open');const F=ctFloor(k,f);safeStart(F.eq,ctTeam(k),F);}
function ctFinish(win,retreat){const T=TE(),G=T.G,t=ctG(),F=B.tw,k=F.ct,f=F.f;let html;
  if(win&&f===t[k]+1){const r=ctRew(k,f);t[k]=f;giveEG(r);if(r.dm)G.dm=(G.dm||0)+r.dm;if(r.gtk)GSD().tk+=r.gtk;
    let setTxt='';if(r.set){const g=GR(),it=newItem(r.set.s,r.set.r,k);ascBrag([it],'tower');if(g.inv.length>=GHARD_()&&r.set.r<6){ /* v16-161: an ASCENDED piece is never salvaged – it goes into the bag even when it is full */const v=salvageV(it);G.gp=(G.gp||0)+v;setTxt='BAG FULL → '+GPN(v);}else{g.inv.push(it);setTxt=itemName(it);}}
    T.save();
    const rws=[[T.ESI,'+'+T.nf(r.ess)],[T.DMI,'+'+r.dm],[T.GPI,'+'+T.nf(r.gp)]];if(r.gtk)rws.push([GTKI,'+'+r.gtk]);if(r.set)rws.push([ctSetHtml({k,s:r.set.s,r:r.set.r}),'SET']);
    html=`<div class="rsV"><img class="hi" src="img/ui2/victory.webp" alt="VICTORY"><div class="rsL">${ROLE[k].n.toUpperCase()} TOWER · FLOOR ${f}<small>${f>=CT_N?'THE TOWER IS CLEARED!':'FLOOR '+(f+1)+' IS OPEN'}</small></div>
      ${rws.slice(0,4).map((q,i)=>`<div class="rsS" style="left:${[10.7,31.3,51.6,72][i]}%">${q[0]}<b>${q[1]}</b></div>`).join('')}
      <div class="rsU">${setTxt?'New set piece: <b>'+setTxt+'</b> · ':''}Record: floor ${t[k]} / ${CT_N}</div></div>
      <div class="rsM">${f<CT_N&&ctOpenK(k)?ANX_ROW:''}<div class="cpRow">${f<CT_N&&ctOpenK(k)?'<button class="cpGo nf" data-a="ctnext">NEXT FLOOR ▶</button>':''}<button class="cpGo alt" data-a="ct">TOWER</button></div></div>`;}
  else{html=`<div class="rsD"><img class="hi" src="img/ui2/defeat.webp" alt="DEFEAT">${retreat?'<div class="rsR">RETREAT</div>':''}<div class="rsL">${ROLE[k].n.toUpperCase()} TOWER · FLOOR ${f}<small>HOW TO GET STRONGER – tap one</small></div>
      <div class="rsDB b0" data-a="gear"><img src="img/ui2/i_forge.webp"><span><b>Equip & upgrade gear</b>set pieces of this class help a lot</span></div>
      <div class="rsDB b1" data-a="hsum">${TKI}<span><b>Summon more ${ROLE[k].n} heroes</b>only this class (+ Legend) fights here</span></div>
      <div class="rsDB b2" data-a="gear"><img src="img/ui2/i_star1.webp"><span><b>Levels & stars</b>${F.mod>=0?'this floor: '+TW_MOD[F.mod].n:'duplicates +1 star'}</span></div>
      <button class="rsGo" data-a="ctnext">RETRY</button></div>
      <div class="rsM"><div class="cpRow"><button class="cpGo alt" data-a="gear">${IMGI('img/ui2/i_star1.webp','1.3em','-.35em')} HEROES</button><button class="cpGo alt" data-a="ct">TOWER</button></div></div>`;}
  $('cpResBox').classList.add('rsSk');$('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;clearInterval(ANX.id);
  const anxT=anxTower(win&&f===t[k]&&f<CT_N&&ctOpenK(k),()=>ctGo(k,true));
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;if(a==='atog'){anxT();return;}clearInterval(ANX.id);ANX.n=0;$('cpRes').classList.remove('open');$('bt').classList.remove('open');
    if(a==='ctnext')ctGo(k,true);else if(a==='gear'){showMap();CTS.ret=1;openGear();}
    else if(a==='hsum'){showMap();CTS.ret=1;openGear();const T2=TE();if(T2.openSummon){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;T2.openSummon('m');}}else{showMap();ctOpen(k);}};}
ctEl.addEventListener('click',e=>{const md=e.target.closest('.twMd');if(md&&CTS.k){ctRules();return;}const el=e.target.closest('[data-ct]');
  if(el){const a=el.dataset.ct;if(a==='back')ctClose();else if(a==='list'){CTS.k=null;ctRender();}else if(a==='rew')ctRules();else if(a==='trew')ctTRew(CTS.k);
    else if(a==='heroes'){ctEl.classList.remove('open');CTS.ret=1;openGear();}else if(a==='go')ctGo(CTS.k);return;}
  const c=e.target.closest('[data-ck]');if(c){CTS.k=c.dataset.ck;ctRender();return;}
  const row=e.target.closest('[data-cf]');if(row&&CTS.k)ctFloorInfo(CTS.k,+row.dataset.cf);});
const hubCss=document.createElement('style');hubCss.textContent=`
#hub,#ct{position:fixed;inset:0;z-index:8;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 30%,#16264d,#05070c 75%)}#hub.open,#ct.open{display:flex}
#hubBox,#ctBox{position:relative;--u:.35px;overflow:hidden;border-radius:calc(var(--u)*18);background:#0a1322}#hubBox>*,#ctBox>*{position:absolute}#hubBox.tall,#ctBox.tall{border-radius:0}.hbF{-webkit-mask-image:linear-gradient(transparent,#000 calc(var(--u)*90));mask-image:linear-gradient(transparent,#000 calc(var(--u)*90))}
.hubBk{min-width:0;padding:0;border-radius:50%;font-size:calc(var(--u)*46);z-index:2}
.hubX{position:absolute;right:calc(var(--u)*14)!important;top:calc(var(--u)*8)!important;width:calc(var(--u)*64)!important;height:calc(var(--u)*64)!important;min-width:0!important}.hubX:not(.ex){width:calc(var(--u)*40)!important;height:calc(var(--u)*40)!important;right:calc(var(--u)*24)!important;top:calc(var(--u)*18)!important}.hubM{position:absolute;cursor:pointer;filter:drop-shadow(0 calc(var(--u)*8) calc(var(--u)*10) #000c);transition:transform .12s}.hubM:active{transform:scale(.97)}
#hubBox{will-change:transform}.hubSh{position:absolute;inset:4% 1%;overflow:hidden;border-radius:calc(var(--u)*14);pointer-events:none}.hubSh:before{content:'';position:absolute;top:-10%;bottom:-10%;left:0;width:22%;background:linear-gradient(100deg,#fff0,#fff5 50%,#fff0);transform:translateX(-150%) skewX(-18deg);will-change:transform;animation:hubShine 6s ease-in-out infinite;animation-delay:calc(var(--hi)*.45s + 1s)}
@keyframes hubShine{0%{transform:translateX(-150%) skewX(-18deg)}16%,100%{transform:translateX(560%) skewX(-18deg)}}
.hubS{transform-origin:100% 50%;animation:hubPill 2.6s ease-in-out infinite;animation-delay:calc(var(--hi)*.2s)}.hubM[data-hb=raid] .hubS{transform-origin:0 50%}@keyframes hubPill{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
#hubBox.hin .hubM{animation:hubIn .5s cubic-bezier(.2,1.25,.4,1) both;animation-delay:calc(var(--hi)*.05s)}@keyframes hubIn{0%{transform:translateX(calc(var(--hd)*60%));opacity:0}100%{transform:none;opacity:1}}
.hubM.lk .hubSh,#hubBox.lofx .hubSh{display:none}#hubBox.lofx .hubS{animation:none}@media (prefers-reduced-motion:reduce){.hubSh,#hubBox.hin .hubM,.hubS{animation:none!important}}
.hubM>img{width:100%;height:100%;display:block}.hubM.lk>img{filter:grayscale(.8) brightness(.7)}.hubP{position:absolute;top:0;height:100%;display:block}.hubM.lk>.hubP{filter:grayscale(.8) brightness(.7)}
.hubS{position:absolute;right:calc(var(--u)*50);bottom:calc(var(--u)*20);max-width:calc(var(--u)*560);overflow:hidden;text-overflow:ellipsis;font:900 italic calc(var(--u)*30) Game,system-ui;color:#ffe082;background:#000c;padding:calc(var(--u)*3) calc(var(--u)*16);border-radius:calc(var(--u)*20);box-shadow:0 0 0 calc(var(--u)*2) #e0aa2588;text-shadow:0 2px 0 #000;white-space:nowrap}
/* Raidshift: live text over text-free art so all six languages use the same assets. */
.rsHubBackdrop{position:absolute;inset:0;background:linear-gradient(180deg,#07122732,#0b102766 36%,#050914db 90%),url(img/raidbrand/hub.webp) center 22%/cover no-repeat}
.rsHubName,.rsTowerName,.rsHubMode{font-weight:900;line-height:1;text-align:center;color:#fff4d2;letter-spacing:.045em;text-shadow:0 2px 0 #70503c,0 4px 0 #171229,0 0 12px #9bb9ffad;pointer-events:none}
.rsHubName{position:absolute;z-index:1;top:calc(var(--u)*133);left:20%;width:60%;font-size:calc(var(--u)*89)}
.rsTowerName{position:absolute;display:grid;place-items:center;font-size:calc(var(--u)*67)}
.rsHubMode{position:absolute;z-index:1;display:grid;place-items:center;top:0;bottom:0;left:calc(var(--u)*119*var(--hf));width:calc(var(--u)*245*var(--hf));font-size:calc(var(--u)*34*var(--hf));white-space:normal}
.hubM[data-hb=camp] .hubS{bottom:calc(var(--u)*22)}.hubM[data-hb=raid] .hubS{right:auto;left:calc(var(--u)*40)}.hubM[data-hb=raid] .hubX{right:auto!important;left:calc(var(--u)*24)!important}
.ctDay img,.ctBt>img,.ctRec>img,.ctTi>img,.ctC>img{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.ctDay{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.ctDay b,.ctDay small{position:relative;font:900 italic calc(var(--u)*36) Game,system-ui;color:#ffd54a;text-shadow:0 calc(var(--u)*3) 0 #000}.ctDay small{font-size:calc(var(--u)*24);color:#fff}
.ctC{cursor:pointer;filter:drop-shadow(0 calc(var(--u)*8) calc(var(--u)*10) #000c);transition:transform .12s}.ctC:active{transform:scale(.96)}
.ctN{position:absolute;left:calc(var(--u)*56);right:calc(var(--u)*56);top:calc(var(--u)*45);height:calc(var(--u)*50);display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*6);font:900 italic calc(var(--u)*30) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000}
.ctN img{height:calc(var(--u)*40);width:auto}.ctC.cl .ctN{color:#cfd8dc}
.ctF{position:absolute;left:calc(var(--u)*44);right:calc(var(--u)*44);top:calc(var(--u)*326);height:calc(var(--u)*48);display:flex;align-items:center;justify-content:center;font:900 italic calc(var(--u)*27) Game,system-ui;color:#3a1d00;text-shadow:0 calc(var(--u)*2) 0 #fff7;white-space:nowrap}
.ctC.cl .ctF{color:#e8eef3;text-shadow:0 calc(var(--u)*2) 0 #000;font-size:calc(var(--u)*22)}
.ctBt{cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}.ctBt b,.ctBt small{position:relative;font:900 italic calc(var(--u)*40) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000}
.ctBt.sm b{font-size:calc(var(--u)*32)}.ctBt small{font-size:calc(var(--u)*24);margin-top:calc(var(--u)*-2);background:#0009;padding:0 calc(var(--u)*14);border-radius:calc(var(--u)*16)}.ctBt.dis b{color:#cfd8dc}
.ctTi{display:flex;align-items:center;justify-content:center}.ctTi b{position:relative;display:flex;align-items:center;gap:calc(var(--u)*12);font:900 italic calc(var(--u)*58) Game,system-ui;color:#3a1d00;text-shadow:0 calc(var(--u)*2) 0 #fff8;margin-top:calc(var(--u)*-14)}.ctTi b img{height:calc(var(--u)*76);width:auto}
.ctTw{object-fit:contain;filter:drop-shadow(0 0 calc(var(--u)*20) #000)}
.ctRec{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:0 calc(var(--u)*74) 0 calc(var(--u)*80)}.ctRec span{position:relative;font:900 italic calc(var(--u)*30) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000}.ctRec b{color:#ffd54a;font-size:1.5em}
.ctTeam{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*10);background:#000a;border-radius:calc(var(--u)*24);box-shadow:0 0 0 calc(var(--u)*3) #e0aa2566}
.ctTeam img{width:calc(var(--u)*112);height:calc(var(--u)*112);border-radius:calc(var(--u)*16);object-fit:cover;box-shadow:0 0 0 calc(var(--u)*3) #ffd54a}
.ctTeam i{font:900 calc(var(--u)*26) Game,system-ui;color:#ff8a80;text-align:center}
.ctRule{display:flex;align-items:center;justify-content:center;font:900 calc(var(--u)*22) Game,system-ui;color:#b3e5fc;text-shadow:0 2px 0 #000}
.twRw img[src*="st_"]{height:1.5em!important}
#cpBtn,#arBtn,#twBtn{}#arBtn,#twBtn{display:none!important}
`;document.head.appendChild(hubCss);

// ---------------------------------------------------------------- open / close
function open(){HM=hardOK()&&TE().G.cp.hm?1:0;root.classList.add('open');window.__BATTLE_ON=true;showMap();gsBadge();}
function close(){HM=0;running=false;cancelAnimationFrame(raf);cancelAnimationFrame(gsRaf);root.classList.remove('open');['cpCard','cpTeam','cpRes','bt','cpGear','cpPop','gSum','tw','hub','ct'].forEach(id=>$(id).classList.remove('open'));window.__BATTLE_ON=false;}
$('gSum').addEventListener('click',e=>{if(e.target.id==='gSum'){closeGSum();return;}const el=e.target.closest('[data-gs]');if(!el)return;const a=el.dataset.gs;
  if(a==='back')closeGSum();else if(a==='hsum'){closeGSum();const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;TE().openSummon('m');}else if(a==='1')gsummon(1);else if(a==='10')gsummon(10);else if(a==='rates')gsRates();else if(a==='hist')gsHist();else if(a==='gear'){closeGSum();openGear();}
  else{const t=e.target.closest('.gsT');if(t)gsRates();}});
function gsOpenSm(){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;TE().openSummon('gear');} // v16-91: Gear Summon = tab of the SUMMON page (Marius)
function bagFullPop(){const g=GR();pop(`<div class="pT">🎒 BAG FULL</div><div class="pD">Your gear bag is at <b style="color:#ff8a80">${g.inv.length} / ${GINV_()}</b>.<br>Battles never lose gear: the bag can go over the limit. But <b>GEAR SUMMON</b> is locked until the bag is under <b>${GINV_()}</b> again.</div><div class="pD">Tip: turn on <b>AUTO SALVAGE</b> on the Salvage page – low grades become parts automatically.</div><button class="cpGo" data-p="bfSalv">♻ SALVAGE NOW</button><button class="cpGo alt" data-p="x">CLOSE</button>`);}
function gsSalv(){const sm=document.getElementById('sm');if(root.classList.contains('open')){if(sm){sm.classList.remove('open');sm.style.zIndex='';}}else{open();collHome=1;}if($('gSum').classList.contains('open')){$('gSum').classList.remove('open');cancelAnimationFrame(gsRaf);gsHome=0;}if(!$('cpGear').classList.contains('open'))openGear();gpgFrom='';renderGear();gPage('salv');}
function gsBag(){const sm=document.getElementById('sm');if(root.classList.contains('open')){sm.classList.remove('open');sm.style.zIndex='';}else{open();collHome=1;}if(!$('cpGear').classList.contains('open'))openGear();gpgFrom='';gfil='all';renderGear();gPage('bag');} /* v16-119: GEAR BAG opens the bag itself (was: the HEROES page) */
$('cpGSB').onclick=gsOpenSm;$('gGSB').onclick=gsOpenSm;
$('cpChN').onclick=()=>chList();
{const w=document.querySelector('#gHero .eqW');let sx=null,sy=0;if(w){w.addEventListener('touchstart',e=>{const t=e.touches[0];sx=e.touches.length===1?t.clientX:null;sy=t.clientY;},{passive:true});
  w.addEventListener('touchend',e=>{if(sx==null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)gNav(dx<0?1:-1);},{passive:true});}} // v16-175: swipe ← → = next / previous hero
$('cpBack').onclick=()=>{if(!backToHub())close();};$('cpPrev').onclick=()=>chGo(-1);$('cpNext').onclick=()=>chGo(1);$('cpGearB').onclick=()=>openGear();
// v15: GEAR title is the player's picture
$('cpGearB').innerHTML=IMGI(glyphURL('bag','#ffd54a'),'1.25em','-.3em')+'<small>HEROES</small>';
// fara-garaje: mini() (heroes drawn working in the garages on the map, v16-20) removed

// v16-45: ARENA (online PvP) – the battle team as numbers for the server (stats incl. gear) + a pose drawer for the arena fight
function arenaTeam(){const L=curTeamList().filter(Boolean),tb=1+teamRoles(L.filter(h=>!h.crew)).bon;return L.map(h=>{const s=unitStats(h),R=ROLE[roleOf(h)];if(!h.crew&&tb>1){s.hp=Math.round(s.hp*tb);s.atk*=tb;} // v16-136: TEAM ROLES bonus also in the Arena
  return {id:h.id,n:h.n,gr:h.gr||0,s:stars(h),role:roleOf(h),br:h.crew?'':(bRoleOf(h)||''),hp:s.hp,atk:Math.round(s.atk*10)/10,def:Math.round(s.def*10)/10,as:Math.round(s.as*1000)/1000,crit:Math.round(s.crit*1000)/1000,cdm:Math.round((s.cdm||CRIT_DM)*100)/100,rng:s.rng,eg:1,sd:Math.round((s.sd||1)*100)/100,pw:Math.round(pow(h)*(h.crew?1:tb)),lv:h.crew?0:TE().lvOf(h.id),a:h.crew?0:TE().ascOf(h.id),eq:h.crew?[]:heroGear(h.id).map(it=>({s:it.s,r:it.r,lv:it.lv,sr:it.sr||0,set:it.set||''}))};});} // v16-176: level + gear for the opponent profile
// v16-176 (Marius): look at ANOTHER player's hero – gear list built from the compact items the server keeps (s, r, lv, sr, set)
function peekGear(eq){eq=(eq||[]).filter(it=>it&&GS[it.s]&&it.r>=0&&it.r<=6);const by={};eq.forEach(it=>by[it.s]=it);
  return '<div class="pkG">'+GSLOT.map(sl=>{const it=by[sl.k];if(!it)return '<div class="pkI off"><div class="pkE">'+sl.n+'</div></div>';const st=GSTAT[sl.st],x={...it,id:0,lv:Math.max(1,it.lv|0)};
    return '<div class="pkI">'+itemCard(x)+'<div class="pkN" style="color:'+GG(x.r).c+'">'+itemName(x)+'</div><div class="pkS">'+st.n+' <b>+'+mainV(x)+'%</b></div></div>';}).join('')+'</div>';}
const peekSkill=id=>{const h=TE().HB[id];if(!h)return null;const k=skOf(h);return k?{n:k.sk||k.n||'',d:k.skd||k.d||''}:null;};
// pose: idle · walk · atk · skill · hurt · ko · win ; k = 0..1 progress of one-shot poses
function pose(X,id,ps,t,k,x,y,hgt,face){if(studioFrames[id])return studioMenu(X,id,ps,t,k,x,y,hgt,face);const d=SPRD[id];if(!sprOK(d))return false;const R=d.R||[0,1,2,3,4,5];let f;
  if(d.v8){const q=n=>Math.min(n-1,Math.floor(k*n));f=ps==='walk'?[1,Math.floor(t*13)%8]:ps==='atk'?[2,q(8)]:ps==='skill'?[3,q(8)]:ps==='hurt'?[4,1]:ps==='ko'?[4,4+q(4)]:ps==='win'?[5,Math.floor(t*8)%8]:[0,Math.floor(t*8)%8];}
  else if(ps==='walk')f=[R[1],Math.floor(t*9)%4];
  else if(ps==='atk')f=[R[2],Math.min(3,Math.floor(k*4))];
  else if(ps==='skill'){const cs=d.cs,n=cs?cs.length:d.n||4,i=Math.min(n-1,Math.floor(k*n));f=cs?cs[i]:[R[3],i];}
  else if(ps==='hurt')f=d.hk?d.hk.h:d.noKO?[R[0],0]:[R[4],0];
  else if(ps==='ko'){if(d.hk){const q=d.hk.ko;f=q[Math.min(q.length-1,Math.floor(k*q.length))];}else f=d.noKO?[R[0],0]:[R[4],k<.4?2:3];}
  else if(ps==='win')f=[R[5],Math.floor(t*5)%4];
  else f=[R[0],Math.floor(t*4)%4];
  const kk=hgt/215;X.save();X.translate(x,y);X.scale(face<0?-1:1,1);
  if(ps==='ko'&&d.noKO)X.rotate(-Math.min(1,k*2.2)*Math.PI/2*.92);
  sprBlit(X,d,f[0],f[1],kk);X.restore();return true;}
const hasSpr=id=>!!SPRD[id];
let collHome=0,gsHome=0;   // v16-87: gsHome = Gear Summon opened from the main SUMMON page
// ---------------------------------------------------------------- v16-60: WORLD BOSS (Marius' 6 pictures in img/wb/, cut by tools/wb_cut.py)
// 3 attacks a day (BOSS KEY, new keys at midnight, phone time) · a 60 s fight with the battle team · the boss never dies (endless HP bars),
// only the DAMAGE counts · FIXED daily rewards for the total damage of the day (6 tiers, nothing random) · weekly DAMAGE RANKING on the
// server (week = Monday 00:00 UTC, top 100 rewarded by mail, server/online.js) · one boss a week in rotation (SCRAPZILLA → CRUSHER KING → INFERNO PISTON → TOW SERPENT),
// each boss has a weak class (+30% damage). One HP bar = WB_LK × the power of your 5 best heroes, fixed for the whole day (G.wb.L, taken at
// the first visit of the day; best heroes, not the current team → cannot be lowered on purpose). A normal team does ~2-4 bars per attack.
// Saved in G.wb.
const WB_UNLOCK=21,WB_KEYS=3,WB_T=60,WB_ENR=20,WB_LAYERS=100,WB_LK=.5;
const WBOSS=[{k:'scrap',sp:'scrapzilla2',n:'SCRAPZILLA',weak:'elec',d:'A gigantic dinosaur made of crushed cars: claw swipes, ground slams and a wide fire breath. It ENRAGES in the last 20 seconds.'},
  {k:'crushk',sp:'crusher2',n:'CRUSHER KING',weak:'inspect',d:'A giant golem built from a car-crusher press: huge hydraulic punches and frequent ground slams that hit everyone close to it. No ranged attack. It ENRAGES in the last 20 seconds.'},
  {k:'infp',sp:'inferno2',n:'INFERNO PISTON',weak:'paint',d:'A fire demon made from a giant V12 engine: fan-belt whip lashes, ground slams and a cone of fire from its cylinder chest. It ENRAGES in the last 20 seconds.'},
  {k:'tows',sp:'tow2',n:'TOW SERPENT',weak:'tuning',d:'A giant serpent made of heavy chains and crane hooks with a tow-truck head: fast lunges along the ground that hit everyone in front of it, many times. No ranged attack. It ENRAGES in the last 20 seconds.'}]; // v16-61 bosses 2-3 · v16-62 boss 4
// v16-176 (Marius): 12 daily tiers instead of 6 (the old 6 thresholds are kept: 1·3·5·8·12·18 bars) + 2 harder ones (22 · 26 bars)
const WB_TIER=[{b:2,dm:20},{b:4,dm:10},{b:7,dm:20,tk:1},{b:10,dm:30,gt:1},{b:14,dm:20,tk:1},{b:18,dm:40,tk:1},{b:23,dm:25,gt:1},{b:28,dm:50,gt:1,tk:1},{b:34,dm:30,tk:1},{b:40,dm:80,tk:2,gt:1},{b:55,dm:60,tk:2,gt:1},{b:75,dm:100,tk:3,gt:2}]; // v16-369 (Marius: "milestones mai mari, imediat ajungem la sfârșit"): 1 fight ≈ 15 bars → 1 fight = 5 tiers, the 3 daily keys = 10 tiers, tier 11 needs a 4th fight, the last one a 5th (VIP / pass keys) // v16-312 (Marius 25 nov): the last 2 tiers need much more damage (22 → 30 bars, 26 → 40 bars)
const WB_OLDB=[1,3,5,8,12,18]; // claimed indexes of the old 6-tier list → new indexes (same day)
const WB_RANK=[[1,1,{dm:1500,tk:15,gt:10}],[2,3,{dm:1000,tk:10,gt:6}],[4,10,{dm:600,tk:6,gt:4}],[11,50,{dm:300,tk:3,gt:2}],[51,100,{dm:150,tk:2,gt:1}]]; // same table in server/online.js (WB_RW)
MON.scrap={n:'SCRAPZILLA',hp:12500,atk:118,def:28,mv:0,rng:150,as:1.8,h:230,boss:1,b:'titan',big:5,lc:'#ff6d00',lz:[58,155],dr:'spr_scrapzilla',dr0:'titan',sp:'scrapzilla',sc:1,desc:'World boss'};
MSPR.scrapzilla={w:288,h:192,ax:144,ay:187.5,ih:157,wb:{pr:2,ni:6}};MDRAW.spr_scrapzilla=(g,u,t)=>drawSprMon(g,u,t,'scrapzilla');
// v16-61: CRUSHER KING (pound = the ground-slam SKILL row, no fire breath → slams more often) · INFERNO PISTON (pound = whip row,
// fire = chest opening frames 1-3 + the fire cone drawn by the game, like SCRAPZILLA; its idle row has 5 frames)
MON.crushk={n:'CRUSHER KING',hp:12500,atk:118,def:28,mv:0,rng:150,as:1.8,h:230,boss:1,b:'titan',big:5,lc:'#ffd740',lz:[40,120],dr:'spr_crusher',dr0:'titan',sp:'crusher',sc:1,noLz:1,desc:'World boss'};
MSPR.crusher={w:304,h:180,ax:152,ay:175,ih:153,wb:{pr:3,ni:6}};MDRAW.spr_crusher=(g,u,t)=>drawSprMon(g,u,t,'crusher');
MON.infp={n:'INFERNO PISTON',hp:12500,atk:118,def:28,mv:0,rng:150,as:1.8,h:230,boss:1,b:'titan',big:5,lc:'#ff6d00',lz:[78,93],dr:'spr_inferno',dr0:'titan',sp:'inferno',sc:1,desc:'World boss'};
MSPR.inferno={w:322,h:177,ax:161,ay:173,ih:150,wb:{pr:2,ni:5}};MDRAW.spr_inferno=(g,u,t)=>drawSprMon(g,u,t,'inferno');
// v16-62: TOW SERPENT (weak to RACER) – its SKILL row whips the chain backwards (away from the heroes) → not used;
// pound = the ATTACK row (lunge forward, sparks on the ground), no breath (like CRUSHER KING → pounds more often)
MON.tows={n:'TOW SERPENT',hp:12500,atk:118,def:28,mv:0,rng:150,as:1.8,h:230,boss:1,b:'titan',big:5,lc:'#ffab00',lz:[40,120],dr:'spr_tow',dr0:'titan',sp:'tow',sc:1,noLz:1,desc:'World boss'};
MSPR.tow={w:310,h:191,ax:155,ay:158,ih:151,wb:{pr:2,ni:6}};MDRAW.spr_tow=(g,u,t)=>drawSprMon(g,u,t,'tow');
// v16-134: WORLD BOSS ANIMATIONS v2 (Marius' new sheets img/sheets/wb/<boss>2/, cut by tools/wb_v2.py): 6 frames per row –
// 0 idle · 1 idle · 2 attack · 3 skill · 4 hit · 5 enrage · 6 intro; skill effect from his pictures (img/wb/fx_<id>.webp, 4 strips, emitter at the right end):
// SCRAPZILLA fire breath (laser, from the mouth) · CRUSHER KING shockwave (ground slam) · INFERNO PISTON lava wave (laser lane, on the ground) · TOW SERPENT chain hook (slam)
MSPR.scrapzilla2={w:266,h:234,ax:147.5,ay:219.0,ih:182.0,wb:{v2:1,ni:6,pr:2,lz:1,fx:{w:1024,h:171,ya:0.5}}};MDRAW.spr_scrapzilla2=(g,u,t)=>drawSprMon(g,u,t,'scrapzilla2');
MSPR.crusher2={w:269,h:236,ax:143.0,ay:232.0,ih:199.0,wb:{v2:1,ni:6,pr:3,fxP:1,fx:{w:1024,h:171,ya:0.9}}};MDRAW.spr_crusher2=(g,u,t)=>drawSprMon(g,u,t,'crusher2');
MSPR.inferno2={w:264,h:230,ax:126.5,ay:223.5,ih:200.5,wb:{v2:1,ni:6,pr:2,lz:2,fx:{w:1024,h:171,ya:0.9}}};MDRAW.spr_inferno2=(g,u,t)=>drawSprMon(g,u,t,'inferno2');
MSPR.tow2={w:259,h:234,ax:139.0,ay:225.0,ih:188.0,wb:{v2:1,ni:6,pr:3,fxP:1,fx:{w:1024,h:171,ya:0.8}}};MDRAW.spr_tow2=(g,u,t)=>drawSprMon(g,u,t,'tow2');
for(const [k,sp] of [['scrap','scrapzilla2'],['crushk','crusher2'],['infp','inferno2'],['tows','tow2']]){MON[k].sp=sp;MON[k].dr='spr_'+sp;}
// v16-388 THE FORGE boss SCRAP GOLEM (Marius' 4 sheets, tools/golem_cut.py): World Boss engine, own tries + rewards (forge.js)
MON.golem={n:'SCRAP GOLEM',hp:12500,atk:118,def:28,mv:0,rng:150,as:1.8,h:230,boss:1,b:'titan',big:5,lc:'#ff6d00',lz:[40,120],dr:'spr_golem2',dr0:'titan',sp:'golem2',sc:1,noLz:1,desc:'Forge boss'};
// v16-408 SERVER RAID bosses (placeholders = chapter-boss drawings until Marius' pictures arrive)
// v16-413: Marius' animation sheets (tools/raid_boss_cut.py) – same engine as SCRAP GOLEM
MON.rdA=Object.assign({},MON.golem,{n:'IRON COLOSSUS',lc:'#ff9100',dr:'spr_rdA2',sp:'rdA2',desc:'Raid boss'});MON.rdB=Object.assign({},MON.golem,{n:'PHANTOM ENGINE',lc:'#b388ff',dr:'spr_rdB2',sp:'rdB2',desc:'Raid boss'});
MSPR.rdA2={w:196,h:234,ax:97.5,ay:221.0,ih:207.0,wb:{v2:1,ni:6,pr:3,fxP:1,fx:{w:1024,h:171,ya:0.9}}};MDRAW.spr_rdA2=(g,u,t)=>drawSprMon(g,u,t,'rdA2');
MSPR.rdB2={w:196,h:218,ax:97.5,ay:209.0,ih:199.0,wb:{v2:1,ni:6,pr:3,fxP:1,fx:{w:1024,h:171,ya:0.9}}};MDRAW.spr_rdB2=(g,u,t)=>drawSprMon(g,u,t,'rdB2');
MSPR.golem2={w:196,h:238,ax:97.0,ay:228.0,ih:203.0,wb:{v2:1,ni:6,pr:3,fxP:1,fx:{w:1024,h:171,ya:0.9}}};MDRAW.spr_golem2=(g,u,t)=>drawSprMon(g,u,t,'golem2');
MON.scrap.lz=[138,150];MON.infp.lz=[60,0];
// v16-393 (Marius 27 nov: „toți boșii ăia mari își pierd claritatea… fă-i puțin mai mici”): the big sprite bosses were drawn bigger than their pictures
// (blurry). World Bosses + Scrap Golem and the chapter bosses: body −22% (laser / beam starting points move with them).
{const BOSS_SHRINK=.78;['scrap','crushk','infp','tows','golem','rdA','rdB','titan','wyrm','plow','tanker','omega','dozer','hydra','kraken','mixer'].forEach(k=>{const M=MON[k];if(!M||M.__sh)return;M.__sh=1;M.h=Math.round(M.h*BOSS_SHRINK);if(M.lz)M.lz=M.lz.map(v=>Math.round(v*BOSS_SHRINK));});} // v16-134: SCRAPZILLA mouth in the new skill frames · INFERNO lava starts at its feet
const WBFX={};function wbFxIm(id){if(!WBFX[id]){WBFX[id]=new Image();WBFX[id].decoding='async';WBFX[id].src='img/wb/fx_'+id.replace(/2$/,'')+'.webp';}return WBFX[id];}
const WBS={ret:0,sending:0,rank:null,raf:0};
const wbEl=document.createElement('div');wbEl.id='wb';wbEl.innerHTML='<div id="wbBox"></div>';root.appendChild(wbEl);
const fmtD=n=>{n=Math.round(n||0);return n>=1e12?(n/1e12).toFixed(2)+'T':n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?(n/1e3).toFixed(1)+'K':String(n);};
const wbDay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
const wbWS=()=>{const d=new Date();d.setUTCHours(0,0,0,0);return d.getTime()-((d.getUTCDay()+6)%7)*864e5;};
const wbWeek=()=>new Date(wbWS()).toISOString().slice(0,10);
let WBF=-1; // test mode only: force a boss (__DEV.wbSet)
const wbCur=()=>WBF>=0?WBF%WBOSS.length:Math.max(0,Math.floor((wbWS()-Date.UTC(2026,10,16))/6048e5))%WBOSS.length;
const wbOK=()=>TE().G.cp.best>=WB_UNLOCK;
const wbEq=()=>Math.min(NST-1,Math.max(0,TE().G.cp.best));
const wbLayer=()=>Math.max(500,Math.round(teamPower(bestTeam().map(heroOf).filter(Boolean))*WB_LK));
function wbG(){const G=TE().G;if(!G.wb)G.wb={d:'',n:0,dmg:0,best:0,cl:[],L:0,wk:'',wd:0,wbest:0,pend:[]};const w=G.wb,d=wbDay();
  if(w.d!==d){w.d=d;w.n=0;w.dmg=0;w.best=0;w.cl=[];w.L=wbLayer();}
  if(!w.L)w.L=wbLayer();
  if(w.tv!==2){w.tv=2;w.cl=(w.cl||[]).map(i=>WB_TIER.findIndex(q=>q.b===WB_OLDB[i])).filter(i=>i>=0);}
  if(w.wk!==wbWeek()){w.wk=wbWeek();w.wd=0;w.wbest=0;}
  return w;}
const wbVip=()=>{try{const T=TE();return T.VP?T.VP(T.VLV()).wbk||0:0;}catch(e){return 0;}},wbKMax=()=>WB_KEYS+wbVip()+passKeys('wk'); // v16-238: VIP 7 +1 · VIP 10 +2 keys a day
const wbKeys=()=>Math.max(0,wbKMax()-wbG().n);
const wbTierSt=i=>{const w=wbG();return w.cl.includes(i)?2:w.dmg>=WB_TIER[i].b*w.L?1:0;}; // 0 locked · 1 ready · 2 claimed
const wbReady=()=>wbOK()&&(wbKeys()>0||WB_TIER.some((q,i)=>wbTierSt(i)===1));
const KEYI=h=>'<img src="img/wb/key.webp" alt="" style="height:'+(h||'1.3em')+';vertical-align:-.3em">';
function wbRwHtml(r){const T=TE(),a=[];if(r.dm)a.push(T.DMI+' '+r.dm);if(r.tk)a.push(TKI+' '+r.tk);if(r.gt)a.push(GTKI+' '+r.gt);return a.join(' &nbsp;');}
function wbFight(){const w=wbG(),Bo=WBOSS[wbCur()],eq=wbEq();
  return {wb:1,f:0,eq,mod:-1,mul:stageMul0(eq)*.6,L:w.L,weak:Bo.weak,boss:true,mini:false,w:[[Bo.k]],st:{n:Bo.n,bio:18,w:[[Bo.k]],boss:true,mini:false}};}
const wbMap=()=>TALL.map(1024,1536,[[1250,1]]),wbBgMap=()=>TALL.map(1024,1536,[[1000,1]]);
addEventListener('resize',()=>{if(wbEl.classList.contains('open'))wbRender();});
// box 1024 x 1536 units (taller phones: the asphalt row at y=1150 is stretched, the reward list grows)
function wbRender(){const T=TE(),w=wbG(),Bo=WBOSS[wbCur()],M=wbMap(),bx=$('wbBox');TALL.size(bx,M);GYM=M;
  let h=TALL.bg(wbBgMap(),'img/wb/wb_bg.webp',0,0,1024,1536,'gsBg');
  h+='<img class="wbT" src="img/wb/t_title.webp" alt="WORLD BOSS" style="'+gbx(92,8,840,274)+'">';
  h+='<button class="cpB wbBk" data-wb="back" style="'+gbx(18,18,96,96)+'">↩</button>';
  h+='<button class="cpB wbBk wbI" data-wb="info" style="'+gbx(910,18,96,96)+'">?</button>';
  h+='<div class="wbN" style="'+gbx(112,288,800,64)+'">'+Bo.n+'</div>';
  h+='<canvas id="wbCv" style="'+gbx(62,318,900,400)+'"></canvas>';
  h+='<div class="wbW" data-wb="info" style="'+gbx(170,712,684,84)+'"><img src="img/wb/t_weak.webp" alt="WEAK TO"><span>'+'<img src="'+CLSU(Bo.weak)+'" alt="">'+'<b>'+ROLE[Bo.weak].n.toUpperCase()+'</b> +30%</span></div>';
  h+='<div class="wbD" style="'+gbx(152,800,720,168)+'"><img src="img/wb/dmg.webp" alt=""><div><small>TODAY\'S DAMAGE</small><b>'+fmtD(w.dmg)+'</b><small>'+(w.dmg/w.L).toFixed(1)+' HP BARS · BEST HIT '+fmtD(w.best)+'</small></div></div>';
  const ms=new Date();ms.setHours(24,0,0,0);const left=ms-Date.now();
  h+='<div class="wbK" style="'+gbx(112,972,800,70)+'">'+Array.from({length:wbKMax()},(q,i)=>i).map(i=>'<img src="img/wb/key.webp" alt="" class="'+(i<wbKeys()?'':'off')+'">').join('')+'<span><b>'+wbKeys()+'/'+wbKMax()+'</b> BOSS KEYS · new in '+Math.floor(left/36e5)+'h '+Math.floor(left%36e5/6e4)+'m</span></div>';
  h+='<img class="wbTD" src="img/wb/t_daily.webp" alt="DAILY REWARDS" style="'+gbx(172,1046,680,108)+'">';
  h+='<div class="wbList" style="'+gbx(56,1160,912,182)+'">';
  WB_TIER.forEach((q,i)=>{const st=wbTierSt(i);
    h+='<div class="wbRow s'+st+'" data-wt="'+i+'"><img class="wbRI" src="img/wb/row_'+['l','r','c'][st]+'.webp" alt=""><div class="wbRT"><b>DAMAGE '+fmtD(q.b*w.L)+' <i>· '+q.b+' BAR'+(q.b>1?'S':'')+'</i></b><span>'+wbRwHtml(q)+'</span></div>'+(st===1?'<em>CLAIM</em><i class="rdd" style="right:6px;top:6px"></i>':'')+'</div>';});
  h+='</div>';
  const sw=wbSwOK();h+='<div class="wbSw'+(sw?'':' dis')+'" data-wb="sweep" style="'+gbx(40,1346,470,112)+'"><img src="img/dg/b_sweep.webp" alt="SWEEP"><small>'+(w.wbest?'⚡ '+fmtD(w.wbest)+' · best hit this week':'attack once this week first')+'</small></div>';
  h+='<div class="wbRk" data-wb="rank" style="'+gbx(26,1458,500,58)+'"><img src="img/wb/t_rank.webp" alt="DAMAGE RANKING"></div>';
  h+='<div class="wbA'+(wbKeys()?'':' dis')+'" data-wb="go" style="'+gbx(540,1352,460,178)+'"><img src="img/wb/atk.webp" alt="">'+(wbKeys()?'<i class="rdd" style="right:10%;top:12%;width:16px;height:16px"></i>':'')+'<b>'+(wbKeys()?'ATTACK':'NO KEYS')+'<small>'+KEYI('1.2em')+' '+wbKeys()+'/'+wbKMax()+' · 60 s</small></b></div>';
  h+='<div class="wbWk" style="'+gbx(26,1504,500,30)+'">THIS WEEK '+fmtD(w.wd)+(WBS.rank&&WBS.rank.rank?' · #'+WBS.rank.rank:'')+'</div>';
  GYM=null;bx.innerHTML=h;wbAnim();}
// the boss idles on the page (12 fps, only while the page is open)
function wbAnim(){cancelAnimationFrame(WBS.raf);const sp=WBOSS[wbCur()].sp,d=msprLoad(sp),ni=MSPR[sp].wb.ni;let last=0;
  const f=ts=>{if(!wbEl.classList.contains('open'))return;WBS.raf=requestAnimationFrame(f);if(ts-last<80)return;last=ts;const c=$('wbCv');if(!c||!d.im.complete||!d.im.naturalWidth)return;
    const r=c.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),cw=Math.round(r.width*dp),ch=Math.round(r.height*dp);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;}
    const x=c.getContext('2d'),k=Math.min(cw/d.w,ch/d.h)*1.05,i=Math.floor(ts/110)%ni;x.clearRect(0,0,cw,ch);
    x.drawImage(d.im,i*d.w,0,d.w,d.h,(cw-d.w*k)/2,ch-d.h*k,d.w*k,d.h*k);};
  WBS.raf=requestAnimationFrame(f);}
function wbOpen(){if(!wbOK()){TE().toast('🔒 WORLD BOSS opens after campaign stage '+sLabel(WB_UNLOCK-1),2600);return;}
  rootOn();twArenaImg();wbEl.classList.add('open');wbRender();wbSend().then(()=>{if(wbEl.classList.contains('open'))wbRender();});}
function wbClose(){wbEl.classList.remove('open');cancelAnimationFrame(WBS.raf);if(!backToHub())close();}
function wbInfo(){const Bo=WBOSS[wbCur()],w=wbG();
  let x='<div class="wS">'+Bo.n+' · THIS WEEK\'S BOSS</div><div class="wP">'+Bo.d+'</div><div class="wP twMP"><img src="'+CLSU(Bo.weak)+'" alt=""><span><b>WEAK TO '+ROLE[Bo.weak].n.toUpperCase()+'</b><br>'+ROLE[Bo.weak].n+' heroes deal <b>+30%</b> damage to it.</span></div>';
  x+='<div class="wS">HOW IT WORKS</div><div class="wP"><div>'+KEYI()+' <b>3 BOSS KEYS</b> a day – one key = one attack of <b>60 seconds</b> with your battle team.</div><div>The boss cannot be killed: every bar you empty fills again. Only your <b>damage</b> counts.</div><div>One HP bar = <b>'+fmtD(w.L)+'</b> today (it grows with your heroes).</div><div>Daily rewards are <b>fixed</b> – nothing is random.</div><div>⚡ <b>SWEEP</b>: uses one key, no fight – deals your <b>best hit of this week</b>.</div></div>';
  x+='<div class="wS">WEEKLY DAMAGE RANKING · REWARDS BY MAIL</div>'+WB_RANK.map((r,i)=>wRowB(5-i,'<b>'+(r[0]===r[1]?'#'+r[0]:'#'+r[0]+' – '+r[1])+'</b>',null,wbRwHtml(r[2]))).join('');
  x+='<div class="wP">The week ends on Monday 00:00 UTC (01:00 Paris). A new boss comes every week.</div>';
  popW('WORLD BOSS',x);}
function wbClaim(i){const T=TE(),w=wbG();if(wbTierSt(i)!==1)return;const q=WB_TIER[i];w.cl.push(i);T.giveRw?T.giveRw(q):null;
  if(!T.giveRw){if(q.dm)T.G.dm=(T.G.dm||0)+q.dm;if(q.tk)T.G.h.tk+=q.tk;if(q.gt)GSD().tk+=q.gt;}
  T.save();T.toast('🎁 '+wbRwHtml(q).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ')+' · claimed!',2600);if(T.updHud)T.updHud();wbRender();}
function wbGo(){const w=wbG();if(w.n>=wbKMax()){TE().toast('🔑 No BOSS KEYS left today · new keys at midnight',2600);return;}
  wbEl.classList.remove('open');cancelAnimationFrame(WBS.raf);wbGo0(teamHeroes());}
function wbGo0(team){const w=wbG();if(w.n>=wbKMax())return;if(!team||!team.length)team=bestTeam().map(heroOf);
  w.n++;TE().save();wbEl.classList.remove('open');cancelAnimationFrame(WBS.raf);
  try{team.forEach(h=>{const d=sprOf(h);if(d)sprLoad(d);});}catch(e){}msprLoad(WBOSS[wbCur()].sp);
  safeStart(wbEq(),team,wbFight());if(!(B&&B.wbB&&running)){w.n--;TE().save();}}
// v16-176 (Marius): SWEEP = one key, no fight, deals your BEST HIT of this week (same boss all week; needs one real attack this week)
const wbSwOK=()=>wbKeys()>0&&wbG().wbest>0;
function wbSweep(){const T=TE(),w=wbG();if(wbKeys()&&w.wbest&&window.TEQ)TEQ('wb',1);if(!wbKeys()){T.toast('🔑 No BOSS KEYS left today · new keys at midnight',2600);return;}
  if(!w.wbest){T.toast('⚔ Attack the boss once this week – SWEEP then repeats your best hit',2800);return;}
  const dmg=Math.round(w.wbest),before=w.dmg;w.n++;w.dmg+=dmg;w.best=Math.max(w.best,dmg);w.wd+=dmg;w.pend.push({d:dmg,t:Date.now()});T.save();wbSend();
  const nt=WB_TIER.filter(q=>before<q.b*w.L&&w.dmg>=q.b*w.L).length;
  T.toast('⚡ SWEEP · '+fmtD(dmg)+' damage ('+(dmg/w.L).toFixed(1)+' bars)'+(nt?' · 🎁 '+nt+' new reward'+(nt>1?'s':''):''),2800);wbRender();}
async function wbSend(){const w=wbG();if(!w.pend.length||!window.ONLINE||!ONLINE.call||WBS.sending)return;WBS.sending=1;
  try{while(w.pend.length){const q=w.pend[0];if(q.t<wbWS()){w.pend.shift();continue;}const r=await ONLINE.call('wbhit',{dmg:q.d,t:q.t,boss:WBOSS[wbCur()].k});
      if(r&&r.ok){w.pend.shift();WBS.rank=r;TE().save();}else if(r&&(r.err==='limit'||r.err==='bad'||r.banned)){w.pend.shift();TE().save();}else break;}}
  catch(e){}finally{WBS.sending=0;}}
async function wbRank(){const w=wbG(),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  popW('DAMAGE RANKING','<div class="wP">Loading…</div>');await wbSend();
  const r=window.ONLINE&&ONLINE.call?await ONLINE.call('wbrank',{}):{err:'offline'};let x='';
  if(!r||!r.ok)x+='<div class="wP">📶 The ranking needs an internet connection (and the game online at least once).<br>Your damage this week: <b>'+fmtD(w.wd)+'</b> – it is sent as soon as you are online.</div>';
  else{WBS.rank={rank:r.rank};const hl=Math.max(0,r.end-r.now),dd=Math.floor(hl/864e5),hh=Math.floor(hl%864e5/36e5);
    x+='<div class="wS">THIS WEEK · ENDS IN '+(dd?dd+'d ':'')+hh+'h</div>';
    x+=wRowB(4,'<b>YOU '+(r.rank?'#'+r.rank:'–')+'</b> '+esc(r.name||''),null,fmtD(r.dmg||0));
    x+=r.top.length?r.top.map((p,i)=>wRowB(i===0?5:i<3?4:i<10?3:i<50?2:1,'<b>#'+(i+1)+'</b> '+esc(p.name),null,fmtD(p.dmg))).join(''):'<div class="wP">Nobody has attacked yet this week – be the first!</div>';}
  x+='<div class="wS">WEEKLY REWARDS · BY MAIL ON MONDAY</div>'+WB_RANK.map((q,i)=>wRowB(5-i,'<b>'+(q[0]===q[1]?'#'+q[0]:'#'+q[0]+' – '+q[1])+'</b>',null,wbRwHtml(q[2]))).join('');
  popW('DAMAGE RANKING',x);}
// v16-388 THE FORGE · SCRAP GOLEM: same fight as the World Boss (60 s, endless HP bars, only the damage counts) – tries, rewards and the result live in forge.js
function fgFight(L){const eq=wbEq();return {wb:1,fg:1,f:0,eq,mod:-1,mul:stageMul0(eq)*.6,L,weak:null,boss:true,mini:false,w:[['golem']],st:{n:'SCRAP GOLEM',bio:18,w:[['golem']],boss:true,mini:false}};}
function fgGo(L){let team=teamHeroes();if(!team||!team.length)team=bestTeam().map(heroOf);rootOn();['cpGear','cpPop','hub','wb','tw','ct'].forEach(id=>{const e=$(id);if(e)e.classList.remove('open');});
  try{team.forEach(h=>{const d=sprOf(h);if(d)sprLoad(d);});}catch(e){}msprLoad('golem2');safeStart(wbEq(),team,fgFight(L));return !!(B&&B.wbB&&running);}
function fgFinish(win,retreat){const dmg=Math.round(B.wbD||0),r=window.TFORGE?TFORGE.bossDone(dmg):{html:''};
  const html=`<div class="wbRes"><div class="wbRK" style="color:#ff9d3a">SCRAP GOLEM</div><div class="wbRK">${B.wbUp?'TIME UP!':retreat?'RETREAT':'TEAM DEFEATED'}</div>
    <div class="wbRD"><img src="img/wb/dmg.webp" alt=""><div><small>DAMAGE</small><b>${fmtD(dmg)}</b></div></div>${r.html}
    <div class="cpRow"><button class="cpGo" data-a="fg">THE FORGE</button></div></div>`;
  $('cpResBox').classList.remove('rsSk');$('cpResBox').classList.add('wbSk');$('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;clearInterval(ANX.id);
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;$('cpRes').classList.remove('open');$('cpResBox').classList.remove('wbSk');$('bt').classList.remove('open');showMap();close();if(window.TFORGE)TFORGE.open('boss');};}
// v16-408 SERVER RAID (raid.js, Marius 28 nov): same 60 s endless-HP fight as the World Boss · 2 bosses · own team (AUTO TEAM) · class ×2 / IMMUNE · raid weapon behind the team
function rdFight(L,bk){const eq=wbEq(),R=window.RAID?RAID.boss(bk):{n:'RAID BOSS',m:'kraken'};return {wb:1,rd:1,rk:bk,f:0,eq,mod:-1,mul:stageMul0(eq)*.6,L,weak:null,boss:true,mini:false,w:[[R.m]],st:{n:R.n,bio:18,w:[[R.m]],boss:true,mini:false}};}
function rdGo(L,bk,ids){let team=(ids||[]).map(heroOf).filter(Boolean).slice(0,TMAX);if(!team.length)team=teamHeroes();if(!team.length)team=bestTeam().map(heroOf);rootOn();['cpGear','cpPop','hub','wb','tw','ct'].forEach(id=>{const e=$(id);if(e)e.classList.remove('open');});
  try{team.forEach(h=>{const d=sprOf(h);if(d)sprLoad(d);});const M=MON[(window.RAID?RAID.boss(bk):{m:'kraken'}).m];if(M&&M.sp)msprLoad(M.sp);}catch(e){}safeStart(wbEq(),team,rdFight(L,bk));return !!(B&&B.wbB&&running);}
function rdFinish(win,retreat){const dmg=Math.round(B.wbD||0),r=window.RAID?RAID.done(dmg,B.tw.rk):{html:'',n:'SERVER RAID'};
  const html=`<div class="wbRes"><div class="wbRK" style="color:#ff5c8a">${r.n||'SERVER RAID'}</div><div class="wbRK">${B.wbUp?'TIME UP!':retreat?'RETREAT':'TEAM DEFEATED'}</div>
    <div class="wbRD"><img src="img/wb/dmg.webp" alt=""><div><small>DAMAGE</small><b>${fmtD(dmg)}</b></div></div>${r.html}
    <div class="cpRow"><button class="cpGo" data-a="rd">SERVER RAID</button></div></div>`;
  $('cpResBox').classList.remove('rsSk');$('cpResBox').classList.add('wbSk');$('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;clearInterval(ANX.id);
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;$('cpRes').classList.remove('open');$('cpResBox').classList.remove('wbSk');$('bt').classList.remove('open');showMap();close();if(window.RAID)RAID.open();};}
// best heroes of some classes (Server Raid AUTO TEAM)
function rdBest(cls){return myMechs().filter(h=>cls.includes(clsOf(h))).sort((a,b)=>pow(b)-pow(a)).slice(0,TMAX).map(h=>({id:h.id,n:h.n,gr:h.gr||0,role:clsOf(h),pw:pow(h)}));} // v16-414: Mythic heroes too (class from MYTH_CLS), the strongest first
function wbFinish(win,retreat){const T=TE(),w=wbG(),dmg=Math.round(B.wbD||0),before=w.dmg;
  w.dmg+=dmg;const nb=dmg>w.best;w.best=Math.max(w.best,dmg);w.wd+=dmg;w.wbest=Math.max(w.wbest||0,dmg);if(dmg>0)w.pend.push({d:dmg,t:Date.now()});T.save();wbSend();
  const nt=WB_TIER.filter(q=>before<q.b*w.L&&w.dmg>=q.b*w.L).length;
  const html=`<div class="wbRes"><img class="wbRT" src="img/wb/t_title.webp" alt="WORLD BOSS">
    <div class="wbRK">${B.wbUp?'TIME UP!':retreat?'RETREAT':'TEAM DEFEATED'}</div>
    <div class="wbRD"><img src="img/wb/dmg.webp" alt=""><div><small>DAMAGE</small><b>${fmtD(dmg)}</b></div></div>
    <div class="wbRL">${(dmg/w.L).toFixed(1)} HP BARS${nb&&dmg>0?' · <i>NEW BEST TODAY!</i>':''}</div>
    <div class="wbRL">TODAY <b>${fmtD(w.dmg)}</b> · THIS WEEK <b>${fmtD(w.wd)}</b></div>
    ${nt?`<div class="wbRN">🎁 ${nt} new daily reward${nt>1?'s':''} – claim on the WORLD BOSS page</div>`:''}
    <div class="wbRL">${KEYI()} ${wbKeys()}/${wbKMax()} keys left today</div>
    <div class="cpRow"><button class="cpGo" data-a="wb">WORLD BOSS</button><button class="cpGo alt" data-a="team">${IMGI('img/ui2/i_star1.webp','1.3em','-.35em')} HEROES</button></div></div>`;
  $('cpResBox').classList.remove('rsSk');$('cpResBox').classList.add('wbSk');$('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;clearInterval(ANX.id);
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;$('cpRes').classList.remove('open');$('cpResBox').classList.remove('wbSk');$('bt').classList.remove('open');
    showMap();if(a==='team'){WBS.ret=1;openGear();}else wbOpen();};}
wbEl.addEventListener('click',e=>{const el=e.target.closest('[data-wb]');
  if(el){const a=el.dataset.wb;if(a==='back')wbClose();else if(a==='info')wbInfo();else if(a==='rank')wbRank();else if(a==='go')wbGo();else if(a==='sweep')wbSweep();return;}
  const r=e.target.closest('[data-wt]');if(r){const i=+r.dataset.wt;if(wbTierSt(i)===1)wbClaim(i);else{const q=WB_TIER[i],w=wbG();TE().toast(wbTierSt(i)===2?'✅ Already claimed today':'Deal '+fmtD(q.b*w.L)+' damage today ('+fmtD(Math.max(0,q.b*w.L-w.dmg))+' to go)',2400);}}});
// battle HUD: Marius' boss bar (frame + fill), bars left (x N), the damage plate and the timer
const WBI={};['bar','fill','dmg','key'].forEach(k=>{const im=new Image();im.src='img/wb/'+k+'.webp';WBI[k]=im;});
const wbOk=k=>WBI[k].complete&&WBI[k].naturalWidth>0;
function wbHUD(t,top){const b=B.wbB,L=B.tw.L,d=B.wbD,lay=Math.floor(d/L),fr=1-(d-lay*L)/L,left=Math.max(0,WB_LAYERS-lay);
  const bw=Math.min(W*.97,560),bh=bw/6,bx=(W-bw)/2,by=top+38;
  // inner part of bar.webp (1200x200): x 210..1146, y 66..134
  const ix=bx+bw*.175,iw=bw*.78,iy=by+bh*.33,ih=bh*.34;
  if(wbOk('bar'))g.drawImage(WBI.bar,bx,by,bw,bh);
  if(lay<WB_LAYERS){const nxt=['#ff9100','#ffd600','#76ff03','#00e5ff','#d500f9'][lay%5];g.fillStyle=nxt;g.globalAlpha=.55;g.fillRect(ix,iy,iw,ih);g.globalAlpha=1;} // next bar colour under the red
  if(wbOk('fill'))g.drawImage(WBI.fill,0,0,WBI.fill.naturalWidth*Math.max(.002,fr),WBI.fill.naturalHeight,ix,iy-ih*.08,iw*fr,ih*1.16);else{g.fillStyle=b.enr?'#ff1744':'#e53935';g.fillRect(ix,iy,iw*fr,ih);}
  g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.round(bh*.27)+'px Game,system-ui';g.lineWidth=4;g.strokeStyle='#000';
  const nm=b.name+(b.enr?' · ENRAGED':'');g.strokeText(nm,ix+iw*.45,iy+ih/2+1);g.fillStyle=b.enr?'#ff8a80':'#fff';g.fillText(nm,ix+iw*.45,iy+ih/2+1);
  g.textAlign='right';g.font='900 italic '+Math.round(bh*.3)+'px Game,system-ui';g.strokeText('x'+left,ix+iw-6,iy+ih/2+1);g.fillStyle='#ffd54a';g.fillText('x'+left,ix+iw-6,iy+ih/2+1);
  // damage plate + timer
  const pw=Math.min(W*.62,330),ph=pw*149/640,px=bx+4,py=by+bh+2;
  if(wbOk('dmg'))g.drawImage(WBI.dmg,px,py,pw,ph);
  g.textAlign='left';g.font='900 '+Math.round(ph*.36)+'px Game,system-ui';g.strokeText(fmtD(d),px+pw*.27,py+ph*.53);g.fillStyle='#ffe082';g.fillText(fmtD(d),px+pw*.27,py+ph*.53);
  const sec=Math.ceil(B.wbT),low=sec<=10,tx=bx+bw-4,ty=py+ph*.5;
  g.textAlign='right';g.font='900 '+Math.round(ph*.42*(low?1+.08*Math.sin(t*12):1))+'px Game,system-ui';const ts='⏱ 0:'+String(sec).padStart(2,'0');
  g.strokeText(ts,tx,ty);g.fillStyle=low?'#ff5252':'#fff';g.fillText(ts,tx,ty);
  if(B.tw.weak){g.font='800 '+Math.round(ph*.22)+'px Game,system-ui';const wt='WEAK: '+ROLE[B.tw.weak].n.toUpperCase()+' +30%';g.strokeText(wt,tx,ty+ph*.42);g.fillStyle='#80d8ff';g.fillText(wt,tx,ty+ph*.42);}
  g.textBaseline='alphabetic';}
const wbCss=document.createElement('style');wbCss.textContent=`
#wb{position:fixed;inset:0;z-index:8;display:none;align-items:center;justify-content:center;background:#05070c}#wb.open{display:flex}
#wbBox{position:relative;--u:.35px;overflow:hidden;background:#0a0d16}#wbBox>*{position:absolute}
#wbBox .wbBk{min-width:0;padding:0;border-radius:50%;font-size:calc(var(--u)*46);z-index:2}#wbBox .wbI{font-weight:900}
.wbT,.wbTD{object-fit:contain;filter:drop-shadow(0 calc(var(--u)*6) calc(var(--u)*8) #000c)}
.wbN{display:flex;align-items:center;justify-content:center;font:900 italic calc(var(--u)*58) Game,system-ui;color:#ffd54a;letter-spacing:calc(var(--u)*3);text-shadow:0 calc(var(--u)*4) 0 #6a1a00,0 0 calc(var(--u)*18) #ff3d00}
.wbW{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*14);cursor:pointer}.wbW>img{height:100%;width:auto}
.wbW span{display:flex;align-items:center;gap:calc(var(--u)*8);font:900 calc(var(--u)*38) Game,system-ui;color:#80d8ff;text-shadow:0 calc(var(--u)*3) 0 #000;background:#000a;padding:calc(var(--u)*4) calc(var(--u)*18) calc(var(--u)*4) calc(var(--u)*6);border-radius:calc(var(--u)*40)}
.wbW span img,.wbW span canvas{height:calc(var(--u)*64)!important;width:auto!important}.wbW span b{color:#fff}
.wbD>img{position:absolute;inset:0;width:100%;height:100%}.wbD>div{position:absolute;left:25%;right:9%;top:29%;bottom:27%;display:flex;flex-direction:row;flex-wrap:wrap;align-content:center;align-items:baseline;column-gap:.5em;line-height:1.05}.wbD>div>small:last-child{flex-basis:100%}
.wbD b{font:900 italic calc(var(--u)*46) Game,system-ui;color:#ffe082;text-shadow:0 calc(var(--u)*4) 0 #000}.wbD small{display:block;white-space:nowrap;overflow:hidden;font:900 calc(var(--u)*19) Game,system-ui;color:#c9d6ee;letter-spacing:calc(var(--u)*1)}
.wbK{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*8)}.wbK img{height:100%;width:auto;filter:drop-shadow(0 calc(var(--u)*3) calc(var(--u)*3) #000)}.wbK img.off{filter:grayscale(1) brightness(.45)}
.wbK span{font:900 calc(var(--u)*30) Game,system-ui;color:#e3ebff;text-shadow:0 calc(var(--u)*3) 0 #000;margin-left:calc(var(--u)*10)}.wbK b{color:#ffd54a;font-size:1.3em}
.wbList{overflow-y:auto;overflow-x:hidden;touch-action:pan-y;-webkit-mask:linear-gradient(#0000,#000 3%,#000 97%,#0000);mask:linear-gradient(#0000,#000 3%,#000 97%,#0000)}
.wbRow{position:relative;height:calc(var(--u)*140);margin:0 auto calc(var(--u)*6);width:calc(var(--u)*880);cursor:pointer}
.wbRI{position:absolute;left:0;top:0;width:100%;height:100%}.wbRow.s1 .wbRI{animation:wbGlow 1.4s ease-in-out infinite}
@keyframes wbGlow{50%{filter:brightness(1.18)}}
.wbRT{position:absolute;left:calc(var(--u)*48);right:calc(var(--u)*175);top:calc(var(--u)*22);bottom:calc(var(--u)*22);display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*4);overflow:hidden}
.wbRT b{font:900 italic calc(var(--u)*32) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000;white-space:nowrap}.wbRT b i{color:#ffcc80;font-size:.8em}
.wbRT span{font:900 calc(var(--u)*30) Game,system-ui;color:#e3ebff;white-space:nowrap;text-shadow:0 calc(var(--u)*2) 0 #000}.wbRT span img{height:1.3em!important;width:auto!important;vertical-align:-.3em!important}
.wbRow.s0 .wbRT{opacity:.85}.wbRow.s2 .wbRT b{color:#b9f6ca}
.wbRow em{position:absolute;right:calc(var(--u)*60);top:50%;transform:translateY(-50%);font:900 italic calc(var(--u)*38) Game,system-ui;color:#3a1d00;background:linear-gradient(#ffe082,#ffb300);padding:calc(var(--u)*8) calc(var(--u)*20);border-radius:calc(var(--u)*14);box-shadow:0 0 0 calc(var(--u)*3) #7a4a00}
.wbSw{cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}.wbSw img{height:76%;width:auto}.wbSw small{font:900 calc(var(--u)*24) Game,system-ui;color:#ffe082;text-shadow:0 calc(var(--u)*3) 0 #000;white-space:nowrap}.wbSw.dis{filter:grayscale(.85) brightness(.75)}.wbSw:active{transform:scale(.96)}.wbRk{cursor:pointer}.wbRk img{width:100%;height:100%;object-fit:contain}.wbRk:active,.wbA:active{transform:scale(.96)}
.wbA{cursor:pointer}.wbA>img{position:absolute;inset:0;width:100%;height:100%}.wbA.dis{filter:grayscale(.85) brightness(.75)}
.wbA>b{position:absolute;left:24%;right:8%;top:22%;bottom:12%;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 italic calc(var(--u)*54) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*4) 0 #5a0000;line-height:1.05}
.wbA>b small{font:900 calc(var(--u)*26) Game,system-ui;color:#ffe082;font-style:normal}
.wbWk{display:flex;align-items:center;justify-content:center;font:900 calc(var(--u)*24) Game,system-ui;color:#ffe082;text-shadow:0 calc(var(--u)*3) 0 #000}
#cpResBox.wbSk{width:min(96vw,420px)!important;background:linear-gradient(#141c30f2,#070a14f2)!important;border:3px solid #e0aa25!important;border-radius:18px!important;padding:12px 12px 14px!important;text-align:center}
.wbRes .wbRT{position:static;display:block;width:88%;margin:-4px auto 0}.wbRK{font:900 italic 26px Game,system-ui;color:#ff8a65;text-shadow:0 3px 0 #000;margin:2px 0 6px}
.wbRD{position:relative;width:92%;aspect-ratio:640/149;margin:0 auto 6px}.wbRD>img{position:absolute;inset:0;width:100%;height:100%}.wbRD>div{position:absolute;left:26%;right:6%;top:14%;bottom:14%;display:flex;flex-direction:column;justify-content:center;text-align:left;line-height:1.05}
.wbRD small{font:900 11px Game,system-ui;color:#c9d6ee}.wbRD b{font:900 italic 32px Game,system-ui;color:#ffe082;text-shadow:0 3px 0 #000}
.wbRL{font:800 14px Game,system-ui;color:#e3ebff;margin:4px 0}.wbRL b{color:#ffe082}.wbRL i{color:#7CFC9A;font-style:normal}.wbRN{font:900 15px Game,system-ui;color:#7CFC9A;margin:6px 0}
.wbRes .cpRow{margin-top:10px}
`;document.head.appendChild(wbCss);
// ---------------------------------------------------------------- v16-63: DUNGEONS (Marius' pictures in img/dg/, cut by tools/dg_cut.py)
// 3 dungeons (fara-garaje: was 4, CASH VAULT gave only cash) · 100 floors each (v16-176, was 30) · 2 free keys a day per dungeon (DUNGEON PASS: +2 keys and SWEEP, 30 days, real money).
// Rewards are FIXED and never diamonds or tickets (Play: the pass is paid → nothing random, nothing that buys a summon):
//  (CASH VAULT = cash – removed with the garages, fara-garaje) · SCRAP MINE = one gear piece (slot in a fixed order) · GEAR FORGE = one SET piece (class + slot in a fixed order)
//  SURGE SANCTUM = SURGE BLESSING (+HP & attack for 3 h in Campaign / Rift Tower / Class Towers – not Arena, Cup, World Boss or Dungeons).
// A key is used only when you WIN (a defeat costs nothing). Gear stats come from a seeded generator → the same item every time.
const DG_K=['mine','forge','lab'],DG_N=1000,DG_UP=1.0035,DG_UNLOCK=15,DG_FREE=2,DG_PASS=2,DG_DAYS=30,DG_NIT_H=3,DG_PRICE='€2.99';
const DG={mine:{n:'SCRAP MINE',c:'#9be7a0',pool:['tire','spider','brute','gearbox','brake','crab'],mini:'sludge',boss:'plow',r:'GEAR',d:'One gear piece every win. The slot changes in a fixed order (Tool → Helmet → … ). Deeper floors = higher grade.'},
 forge:{n:'GEAR FORGE',c:'#ffab40',pool:['canister','turbo','brute','wraith','imp','scorp'],mini:'magma',boss:'wyrm',r:'SET PIECES',d:'One SET piece every win. Class and slot change in a fixed order. Deeper floors = higher grade.'},
 lab:{n:'SURGE SANCTUM',c:'#64d8ff',pool:['battery','drone','bat','snake','airbag','moth'],mini:'neonc',boss:'omega',r:'SURGE BLESSING',d:'SURGE BLESSING: +HP & +attack for '+DG_NIT_H+' hours in Campaign, Rift Tower and Class Towers (not Arena, Cup, World Boss).'}};
const DGS={k:null,sel:0,ret:0};
const dgOK=()=>TE().G.cp.best>=DG_UNLOCK;
function dgG(){const G=TE().G;if(!G.dg)G.dg={d:'',n:{},b:{},c:{mine:0,forge:0},nt:0,np:0};const g=G.dg,d=wbDay();
  DG_K.forEach(k=>{if(g.n[k]==null)g.n[k]=0;if(g.b[k]==null)g.b[k]=0;});
  if(g.d!==d){ // v16-143 (Marius): daily keys STACK – the keys not used yesterday (and the days you did not play, max 30) go to your key stock
    if(g.d){const P=s=>{const a=s.split('-').map(Number);return Date.UTC(a[0],a[1]-1,a[2]);},miss=Math.min(30,Math.max(0,Math.round((P(d)-P(g.d))/864e5)-1)),mx=dgMax();
      if(!g.x)g.x={};DG_K.forEach(k=>{g.x[k]=(g.x[k]||0)+Math.max(0,mx-g.n[k])+miss*mx;});}
    g.d=d;DG_K.forEach(k=>g.n[k]=0);}
  return g;}
const dgPass=()=>{const P=TE().PK;return !!(P&&P.dg&&P.dg>Date.now());};
const dgVip=()=>{try{const T=TE();return T.VP?T.VP(T.VLV()):{dkey:0,sweep:false};}catch(e){return {dkey:0,sweep:false};}};
function passKeys(w){try{return window.SHOP2&&SHOP2.keys?SHOP2.keys(w):0;}catch(e){return 0;}} // v16-291: Gold / Platinum / Diamond Pass +1 key a day each
const dgMax=()=>DG_FREE+(dgPass()?DG_PASS:0)+dgVip().dkey+passKeys('dk'); // v16-122: VIP 5 +1 · VIP 10 +2 keys a day
const dgSw=()=>dgPass()||dgVip().sweep; // v16-122: SWEEP also from VIP 4
const dgDay=k=>Math.max(0,dgMax()-dgG().n[k]);   // today's keys left (the unused ones move to the stock at midnight – v16-143)
const dgBon=k=>{const g=dgG();return Math.max(0,(g.x&&g.x[k])||0);};   // v16-120 KEY ROULETTE bonus keys: they stack, never expire
const dgKeys=k=>dgDay(k)+dgBon(k);
function dgUse(k){const g=dgG();if(dgDay(k)>0)g.n[k]++;else if(dgBon(k)>0)g.x[k]--;if(window.EVT){EVT.q('dgk',1);EVT.add('dgr',1);}}   // v16-161: + DUNGEON RUSH   // daily keys first, bonus keys after
function dgAddKeys(k,n){const g=dgG();if(!g.x)g.x={};g.x[k]=(g.x[k]||0)+n;}
window.DGK={add:dgAddKeys,keys:dgKeys,bon:dgBon,K:DG_K,ok:()=>dgOK()};
const dgNitro=()=>{try{const g=dgG();return g.nt>Date.now()?g.np:0;}catch(e){return 0;}};
// v16-179 (Marius 22 nov: "more floors here, harder, and rewards"): 30 → 100 floors. Floors 1-30 stay EXACTLY the same;
// 31-100 climb to the end of the campaign (stage 1500) and then past it with DG_X → floor 100 ≈ the strongest possible team.
// v16-312 (Marius 25 nov): 1000 floors – 101-1000 = floor 100 ×1.0035 per floor (×23 at 1000, unbeatable for now); rewards stay at the floor-100 level, max MYTHIC (every 50th floor)
const dgEq=f=>{f=Math.min(f,100);return Math.min(NST-1,Math.round(f<=30?6+f*f*.95:861+(f-30)*9.2));};
const DG_X=f=>f<=30?1:Math.pow(1+DGXA,Math.min(f,100)-30)*(f>100?Math.pow(DG_UP,f-100):1);const DGXA=.031;
// v16-176: floors 61-100 give MYTHIC gear / MYTHIC set pieces (never Ascended – Marius 21 nov), NITRO up to +30%
const DG_GR={mine:f=>f<=5?1:f<=12?2:f<=20?3:f>100?(f%50?4:5):f<=60||f%10?4:5,forge:f=>f<=10?2:f<=20?3:f>100?(f%50?4:5):f<=60||f%10?4:5} /* v16-190: Mythic only on boss floors 70, 80, 90, 100 */,DG_NIT=f=>f<=10?10:f<=20?15:f<=30?20:f<=60?25:30;
const DG_RX=f=>(f>30?1+(Math.min(f,100)-30)/35:1)*(f>30&&f%10===0?2:1),DG_RM=f=>(1+Math.min(f,100)/30)*DG_RX(f);   // v16-176: Essence / Gear Parts climb faster after floor 30 · boss floors 40, 50 … 100 = ×2
function dgFloor(k,f){const D=DG[k],ki=DG_K.indexOf(k),R=seeded(9001+ki*1013+f*89),pk=a=>a[Math.floor(R()*a.length)],act=f<=30?Math.min(9,Math.floor((f-1)/3)):Math.min(ACTS.length-1,9+Math.ceil((f-30)/14)),cl=m=>act?monClone(m,act):m;
  const n=Math.min(5,3+Math.floor(f/12)),one=()=>cl(pk(D.pool)),mk=q=>{const w=[];for(let i=0;i<q;i++)w.push(one());return w;};
  const boss=f%10===0,mini=f%5===0&&!boss;let w;
  if(boss)w=[mk(n),[cl(D.boss)]];else if(mini)w=[mk(n),[cl(D.mini),one(),one()]];else w=[mk(n),mk(Math.min(5,n+(f%2)))];
  const eq=dgEq(f),mul=stageMul0(eq)*(boss?.78:mini?.9:1)*.9/Math.sqrt(PK(eq))*DG_X(f)*DG_HARD*NC_X(f,1,30); // v16-190 (Marius): dungeons stronger // v16-161 (Marius 13:19: "dungeons a bit easier"): Dungeons take only half of the new PK increase
  return {dg:k,f,w,mod:-1,eq,mul,boss,mini,st:{n:D.n+' · FLOOR '+f,bio:18,w,boss,mini}};}
function dgRew(k,f){const g=dgG(),r={};
  if(k==='mine')r.gear={s:GSLOT[g.c.mine%6].k,r:DG_GR.mine(f)};
  if(k==='forge'){const c=g.c.forge;r.gear={s:GSLOT[c%6].k,r:DG_GR.forge(f),set:CT_K[Math.floor(c/6)%6]};}
  if(k==='lab')r.nitro=DG_NIT(f);const T=TE();r.ess=Math.round(.8*T.ESS_U()*DG_RM(f));r.gp=Math.round(T.GP_U()*(k==='mine'?3:k==='forge'?1:.5)*DG_RM(f));return r;} // v16-99: every dungeon also gives Essence + Gear Parts
const dgItHtml=q=>'<img src="'+itemIconURL(q.s,q.r,q.set)+'" alt="" style="border-radius:4px;background:'+GRC[q.r]+'55;box-shadow:0 0 0 2px '+GRC[q.r]+'">';
function dgRewHtml(k,f,big){const T=TE(),r=dgRew(k,f),a=EGI(r);
  if(r.gear)a.push(dgItHtml(r.gear)+' <b style="color:'+GRC[r.gear.r]+'">'+GG(r.gear.r).n.toUpperCase()+(r.gear.set?' SET':'')+'</b>');
  if(r.nitro)a.push('<img src="img/dg/k_lab.webp" alt=""> +'+r.nitro+'% · '+DG_NIT_H+'h');
  return '<span class="twRw">'+a.join(' &nbsp;')+'</span>';}
function dgItem(q){const o=Math.random;Math.random=seeded(424242+GR().nid*31);try{return newItem(q.s,q.r,q.set);}finally{Math.random=o;}}
function dgAddNitro(p){const g=dgG(),now=Date.now(),on=g.nt>now,cap=now+12*36e5;
  if(on&&g.np>p){g.nt=Math.min(cap,g.nt+DG_NIT_H*36e5*p/g.np);return;}g.np=p;g.nt=Math.min(cap,(on?g.nt:now)+DG_NIT_H*36e5);}
function dgGive(k,f){const T=TE(),G=T.G,g=dgG(),r=dgRew(k,f),rws=[[T.ESI,T.nf(r.ess)],[T.GPI,T.nf(r.gp)]];let txt=T.ESI+' +'+T.nf(r.ess)+' · '+T.GPI+' +'+T.nf(r.gp);giveEG(r);
  if(r.gear){const it=dgItem(r.gear),gr=GR();ascBrag([it],'dg');g.c[k]++;const gn=GG(r.gear.r).n.toUpperCase();
    if(gr.inv.length>=GHARD_()){const v=salvageV(it);G.gp=(G.gp||0)+v;rws.push([dgItHtml(r.gear),'BAG FULL']);txt+=' · bag full → '+GPN(v);}else{gr.inv.push(it);rws.push([dgItHtml(r.gear),gn]);txt+=' · '+itemName(it)+' ('+gn+')';}}
  if(r.nitro){dgAddNitro(r.nitro);rws.push(['<img src="img/dg/k_lab.webp">','+'+r.nitro+'%']);txt+=' · NITRO +'+r.nitro+'% for '+DG_NIT_H+'h';}
  T.save();if(T.updHud)T.updHud();return {rws,txt};}
function dgNoKeys(){TE().toast('🔑 No keys left for '+DG[DGS.k].n+' · new keys at midnight'+(dgPass()?'':' · DUNGEON PASS: +'+DG_PASS+' keys a day'),3000);}
const dgLeft=()=>{const ms=new Date();ms.setHours(24,0,0,0);const l=ms-Date.now();return Math.floor(l/36e5)+'h '+Math.floor(l%36e5/6e4)+'m';};
const dgNitTxt=()=>{const p=dgNitro();if(!p)return '';const l=dgG().nt-Date.now();return 'NITRO +'+p+'% · '+Math.floor(l/36e5)+'h '+Math.floor(l%36e5/6e4)+'m';};

const dgEl=document.createElement('div');dgEl.id='dg';dgEl.innerHTML='<div id="dgBox"></div>';root.appendChild(dgEl);
const dgPw=document.createElement('div');dgPw.id='dgPw';dgPw.innerHTML='<div id="dgPwBox"></div>';root.appendChild(dgPw);
const dgMap=()=>TALL.map(1024,1536,[[1100,1]]);
addEventListener('resize',()=>{if(dgEl.classList.contains('open'))dgRender();});
function dgRender(){if(DGS.k)dgRenderOne(DGS.k);else dgRenderList();}
// list page: title · DUNGEON PASS · 4 cards · info bar
function dgRenderList(){const T=TE(),g=dgG(),M=dgMap(),bx=$('dgBox');TALL.size(bx,M);GYM=M;
  let h=TALL.bg(M,'img/dg/dg_bg.webp',0,0,1024,1536,'gsBg');
  h+='<img class="dgT" src="img/dg/title.webp" alt="DUNGEONS" style="'+gbx(112,6,800,262)+'">';
  h+='<button class="cpB dgBk" data-dg="back" style="'+gbx(18,18,96,96)+'">↩</button><button class="cpB dgBk" data-dg="info" style="'+gbx(910,18,96,96)+'">?</button>';
  h+='<div class="dgPB" data-dg="pass" style="'+gbx(232,292,560,123)+'"><img src="img/dg/b_pass.webp" alt="DUNGEON PASS"></div>';
  h+='<div class="dgPS" style="'+gbx(162,420,700,50)+'"><span>'+(dgPass()?'<b>ACTIVE</b> · '+Math.ceil((TE().PK.dg-Date.now())/864e5)+' days left · '+dgMax()+' keys a day + SWEEP':'Free: <b>'+DG_FREE+' keys</b> a day per dungeon · used only when you win')+'</span></div>';
  GYM=null;const y0=M.top(490),y1=M.top(1100)-40,grid=y1-y0>1300,cw=grid?Math.min(420,((y1-y0-60)/2)*.4417):240,ch=cw/.4417; // tall phone → 2×2 bigger cards
  DG_K.forEach((k,i)=>{const D=DG[k],ky=dgKeys(k),x=grid?(i===DG_K.length-1&&i%2===0?512-cw/2:512+(i%2?14:-14-cw)):14+i*252+(4-DG_K.length)*126,y=grid?y0+(y1-y0-2*ch-60)/2+Math.floor(i/2)*(ch+60):y0+(y1-y0-ch)*.35;
    h+='<div class="dgC" data-dk="'+k+'" style="'+'left:'+GSU(x)+';top:'+GSU(y)+';width:'+GSU(cw)+';height:'+GSU(ch)+';--cs:'+(cw/240)+'"><img src="img/dg/c_'+k+'.webp" alt="'+D.n+'"><div class="dgCP"><b>FLOOR '+Math.min(DG_N,g.b[k]+1)+'<i>/'+DG_N+'</i></b><span><img src="img/dg/k_'+k+'.webp" alt="">'+dgDay(k)+'/'+dgMax()+(dgBon(k)?'<b class="dgBn">+'+dgBon(k)+'</b>':'')+'</span></div><div class="dgCR" style="color:'+D.c+'">'+D.r+'</div>'+(ky?'<em></em><i class="rdx ex" style="right:4%;top:2%"></i>':'')+'</div>';});
  const nt=dgNitTxt();GYM=M;
  h+='<div class="dgBar" style="'+gbx(62,1110,900,115)+'"><img src="img/dg/bar.webp" alt=""><span>'+(nt?'<img src="img/dg/k_lab.webp" alt=""> <b>'+nt+'</b> · ':'')+'New keys in <b>'+dgLeft()+'</b> · rewards are fixed</span></div>';
  GYM=null;bx.innerHTML=h;}
// one dungeon: card · keys · floor list · ENTER / SWEEP
function dgRenderOne(k){const T=TE(),g=dgG(),D=DG[k],M=dgMap(),bx=$('dgBox'),cur=Math.min(DG_N,g.b[k]+1),ky=dgKeys(k);TALL.size(bx,M);GYM=M;
  if(!DGS.sel||DGS.sel>cur)DGS.sel=cur;const f=DGS.sel;
  let h=TALL.bg(M,'img/dg/bt_'+k+'.webp',0,0,1024,1536,'gsBg')+'<div class="dgDim" style="'+gbx(0,0,1024,1536)+'"></div>';
  h+='<button class="cpB dgBk" data-dg="list" style="'+gbx(18,18,96,96)+'">↩</button><button class="cpB dgBk" data-dg="info" style="'+gbx(910,18,96,96)+'">?</button>';
  h+='<img class="dgOC" src="img/dg/c_'+k+'.webp" alt="'+D.n+'" style="'+gbx(40,40,250,566)+'">';
  let p='<div class="dgN" style="color:'+D.c+'">'+D.n+'</div><div class="dgD">'+D.d+'</div>';
  p+='<div class="dgK">'+Array.from({length:dgMax()},(_,i)=>'<img src="img/dg/k_'+k+'.webp" alt="" class="'+(i<dgDay(k)?'':'off')+'">').join('')+(dgPass()?'':'<img src="img/dg/k_pass.webp" alt="" class="pk" data-dg="pass">')+'</div>';
  p+='<div class="dgL"><b>'+dgDay(k)+'/'+dgMax()+'</b> KEYS · new in '+dgLeft()+(dgBon(k)?' · <b class="dgBn">+'+dgBon(k)+' BONUS</b>':'')+'</div>';
  p+='<div class="dgL">BEST <b>'+g.b[k]+'</b> / '+DG_N+'</div>';
  if(k==='lab'){const nt=dgNitTxt();p+='<div class="dgL">'+(nt?'<b>'+nt+'</b>':'SURGE BLESSING: off')+'</div>';}
  if(k==='mine'||k==='forge'){const q=dgRew(k,f).gear;p+='<div class="dgL">NEXT: <b>'+(q.set?ROLE[q.set].n.toUpperCase()+' SET · ':'')+GS[q.s].n.toUpperCase()+'</b></div>';}
  h+='<div class="dgP" style="'+gbx(316,46,680,560)+'">'+p+'</div>';
  h+='<div class="dgList" id="dgList" style="'+gbx(62,632,900,630)+'">';
  for(let i=Math.max(1,cur-40);i<=Math.min(DG_N,cur+40);i++){const F=dgFloor(k,i),st=i===f?'cur':i<=g.b[k]?'done':i>cur?'lock':F.boss||F.mini?'boss':'norm';
    h+='<div class="dgRow '+st+'" data-f="'+i+'"><img src="img/dg/f_'+st+'.webp" alt=""><b class="dgRN">'+i+'</b><div class="dgRT"><b>FLOOR '+i+(F.boss?' · <i>BOSS</i>':F.mini?' · <i>MINI-BOSS</i>':'')+'</b>'+dgRewHtml(k,i)+'</div></div>';}
  h+='</div>';
  const can=ky>0,sw=g.b[k]>0;
  h+='<div class="dgBtn" data-dg="go" style="'+gbx(56,1290,440,146)+'"><img src="img/dg/b_'+(can?'enter':'lock')+'.webp" alt="ENTER">'+(can&&dgDay(k)>0?'<i class="rdx ex" style="right:6%;top:6%"></i>':'')+'</div>';
  h+='<div class="dgBtn'+(dgSw()&&sw&&can?'':' dis')+'" data-dg="sweep" style="'+gbx(528,1290,440,146)+'"><img src="img/dg/b_sweep.webp" alt="SWEEP">'+(dgSw()?'':'<img class="lk" src="img/ui7/lock_big.webp" alt="">')+'</div>';
  const my=teamPower(curTeamList().filter(Boolean)),pw=dgPower(k,f);
  h+='<div class="dgSel" style="'+gbx(40,1444,944,80)+'">FLOOR '+f+' · <span style="color:'+(my>=pw*1.15?'#7CFC9A':my>=pw*.85?'#ffd54a':'#ff8a80')+'">'+(window.PWI||'⚡')+' '+pwF(my)+' vs '+pwF(pw)+'</span>'+(dgSw()?'':' · SWEEP: DUNGEON PASS or VIP 4')+'</div>';
  GYM=null;bx.innerHTML=h;const L=$('dgList'),c=L.querySelector('.cur');if(c)L.scrollTop=c.offsetTop-L.clientHeight/2+c.offsetHeight/2;}
function dgPower(k,f){const F=dgFloor(k,f);let p=0;F.w.forEach(w=>w.forEach(t=>{const M=MON[t];p+=(M.hp*.25+M.atk*6+M.def*4)*F.mul;}));return Math.round(p/F.w.length*1.05);}
function dgOpen(k){if(!dgOK()){TE().toast('🔒 DUNGEONS open after campaign stage '+sLabel(DG_UNLOCK),2600);return;}
  rootOn();DGS.k=k||null;if(k)DGS.sel=0;dgEl.classList.add('open');dgRender();}
function dgClose(){dgEl.classList.remove('open');DGS.k=null;if(!backToHub())close();}
function dgInfo(){const T=TE();let x='<div class="wS">HOW IT WORKS</div><div class="wP"><div>'+DG_K.length+' dungeons · <b>'+DG_N+' floors</b> each · a boss every 10th floor.</div><div><b>'+DG_FREE+' free keys</b> a day in EVERY dungeon. A key is used <b>only when you win</b>.</div><div>Keys you do not use <b>stay</b> – they stack up day after day (also the keys from packs and the Key Roulette).</div><div>Win a floor to open the next one. You can replay any floor you reached.</div><div>Floors <b>31-100</b> are much harder – and pay much more: <b style="color:#ff6b6b">MYTHIC</b> gear from floor 61, NITRO up to +30%, more Essence and Gear Parts, <b>×2</b> cash, Essence and Gear Parts on boss floors 40, 50 … 100.</div><div>Floors <b>101-1000</b>: very hard, the last floors are for the future · rewards like floor 100, <b style="color:#ff6b6b">MYTHIC</b> gear every 50th floor.</div><div>Rewards are <b>fixed</b> – nothing is random. Dungeons never give diamonds or tickets.</div></div>';
  DG_K.forEach(k=>{const D=DG[k];x+='<div class="wS">'+D.n+'</div><div class="wP twMP"><img src="img/dg/k_'+k+'.webp" alt=""><span>'+D.d+'</span></div>';
    x+='<div class="wP">'+[1,10,20,30].map(f=>'Floor '+f+': '+dgRewHtml(k,f,1)).join('<br>')+'</div>';});
  x+='<div class="wS">DUNGEON PASS · '+DG_PRICE+' · '+DG_DAYS+' DAYS</div><div class="wP"><div>+'+DG_PASS+' keys a day in every dungeon ('+(DG_FREE+DG_PASS)+' instead of '+DG_FREE+').</div><div>SWEEP: finish a floor you already cleared in one tap.</div><div>No automatic renewal.</div></div>';
  popW('DUNGEONS',x);}
function dgPassWin(){const on=dgPass(),d=on?Math.ceil((TE().PK.dg-Date.now())/864e5):0,u=n=>'calc(var(--u)*'+n+')',b=(x,y,w,hh)=>'left:'+u(x)+';top:'+u(y)+';width:'+u(w)+';height:'+u(hh)+';';
  const k=Math.min(innerWidth*.96/900,innerHeight*.96/1395),bx=$('dgPwBox');bx.style.width=900*k+'px';bx.style.height=1395*k+'px';bx.style.setProperty('--u',k+'px');
  bx.innerHTML='<img src="img/dg/pass_w.webp" alt="DUNGEON PASS" style="'+b(0,0,900,1395)+'"><button class="dgPX" data-pw="x" style="'+b(776,74,106,98)+'" aria-label="close"></button>'+
    '<div class="dgPD" style="'+b(80,690,740,150)+'"><span>Fixed rewards only · no diamonds, no tickets.<br><b>'+DG_DAYS+' days</b> · no automatic renewal</span></div>'+
    [['<img src="img/dg/k_vault.webp" alt="">','<b>+'+DG_PASS+' KEYS</b> a day in every dungeon'],['<img src="img/dg/b_sweep.webp" alt="" class="w">','<b>SWEEP</b> · cleared floors in one tap'],['<img src="img/dg/k_pass.webp" alt="">','<b>'+(DG_FREE+DG_PASS)+' keys</b> instead of '+DG_FREE+' · '+DG_DAYS+' days']].map((r,i)=>'<div class="dgPR" style="'+b(80,860+i*120,740,104)+'">'+r[0]+'<span>'+r[1]+'</span></div>').join('')+
    '<div class="dgPBy'+(on?' on':'')+'" data-pw="buy" style="'+b(176,1230,546,132)+'">'+(on?'ACTIVE · '+d+' DAYS LEFT':DG_PRICE+' · BUY')+'</div>';
  dgPw.classList.add('open');}
dgPw.addEventListener('click',e=>{const el=e.target.closest('[data-pw]');if(!el){if(e.target===dgPw)dgPw.classList.remove('open');return;}
  if(el.dataset.pw==='x'){dgPw.classList.remove('open');return;}
  if(el.dataset.pw==='buy'){if(el.dataset.busy)return;el.dataset.busy=1;const T=TE();
    (window.SEC?SEC.buy('dg'):Promise.resolve(false)).then(ok=>{delete el.dataset.busy;if(!ok)return;T.PK.dg=Math.max(Date.now(),T.PK.dg||0)+DG_DAYS*864e5;T.savePacks();
      T.toast('🔑 DUNGEON PASS active for '+DG_DAYS+' days! +'+DG_PASS+' keys a day + SWEEP',4000);dgPassWin();if(dgEl.classList.contains('open'))dgRender();});}});
function dgGo(direct){const k=DGS.k,g=dgG(),f=DGS.sel||Math.min(DG_N,g.b[k]+1);if(!dgKeys(k)){dgNoKeys();return;}if(f>g.b[k]+1)return;
  dgEl.classList.remove('open');return dgGo0(teamHeroes(),k,f);}
function dgGo0(team,k,f){DGS.k=k;if(!team||!team.length)team=bestTeam().map(heroOf);dgEl.classList.remove('open');try{team.forEach(h=>{const d=sprOf(h);if(d)sprLoad(d);});}catch(e){}
  safeStart(dgEq(f),team,dgFloor(k,f));}
function dgSweep(){const k=DGS.k,g=dgG();if(!dgSw()){dgPassWin();return;}if(!g.b[k]){TE().toast('Win floor 1 first – SWEEP repeats floors you already cleared',2600);return;}if(!dgKeys(k)){dgNoKeys();return;}
  const f=Math.min(DGS.sel||g.b[k],g.b[k]);dgUse(k);const R=dgGive(k,f);TE().toast('⏩ SWEEP '+DG[k].n+' floor '+f+': '+R.txt,3000);dgRender();}
function dgFinish(win,retreat){const T=TE(),g=dgG(),F=B.tw,k=F.dg,f=F.f,D=DG[k];let html;
  if(win){const first=f>g.b[k];if(first)g.b[k]=f;dgUse(k);const R=dgGive(k,f),ky=dgKeys(k);
    html=`<div class="rsV"><img class="hi" src="img/ui2/victory.webp" alt="VICTORY"><div class="rsL">${D.n} · FLOOR ${f}<small>${first&&f<DG_N?'FLOOR '+(f+1)+' IS OPEN':f>=DG_N&&first?'ALL FLOORS CLEARED!':'KEYS LEFT TODAY: '+ky}</small></div>
      ${R.rws.slice(0,4).map((q,i)=>`<div class="rsS" style="left:${[10.7,31.3,51.6,72][i]}%">${q[0]}<b>${q[1]}</b></div>`).join('')}
      <div class="rsU">Best: floor ${g.b[k]} / ${DG_N} · ${ky} key${ky===1?'':'s'} left</div></div>
      <div class="rsM"><div class="cpRow${ky&&f<DG_N?' n3':''}">${ky&&f<DG_N&&f+1<=g.b[k]+1?'<button class="cpGo nf" data-a="dgnext">NEXT FLOOR ▶</button>':''}${ky?'<button class="cpGo alt" data-a="dgagain">AGAIN</button>':''}<button class="cpGo alt" data-a="dg">DUNGEON</button></div></div>`;}
  else{html=`<div class="rsD"><img class="hi" src="img/ui2/defeat.webp" alt="DEFEAT">${retreat?'<div class="rsR">RETREAT</div>':''}<div class="rsL">${D.n} · FLOOR ${f}<small>NO KEY USED – tap one to get stronger</small></div>
      <div class="rsDB b0" data-a="gear"><img src="img/ui2/i_forge.webp"><span><b>Equip & upgrade gear</b>Scrap Mine + Gear Forge give gear</span></div>
      <div class="rsDB b1" data-a="hsum">${TKI}<span><b>Summon more mechanics</b>higher color = much stronger · duplicates +1 star</span></div>
      <div class="rsDB b2" data-a="team"><img src="img/ui2/i_star1.webp"><span><b>Better team & skills</b>or try an easier floor</span></div>
      <button class="rsGo" data-a="dgagain">RETRY</button></div>
      <div class="rsM"><div class="cpRow"><button class="cpGo alt" data-a="team">${IMGI('img/ui2/i_star1.webp','1.3em','-.35em')} HEROES</button><button class="cpGo alt" data-a="dg">DUNGEON</button></div></div>`;}
  $('cpResBox').classList.add('rsSk');$('cpResBox').innerHTML=html;$('cpRes').classList.add('open');bsBtn();$('cpResBox').scrollTop=0;clearInterval(ANX.id);
  $('cpResBox').onclick=e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;$('cpRes').classList.remove('open');$('bt').classList.remove('open');DGS.k=k;
    if(a==='dgnext'){DGS.sel=f+1;dgGo(true);}else if(a==='dgagain'){DGS.sel=f;dgGo(true);}
    else if(a==='team'||a==='gear'){showMap();DGS.ret=1;openGear();}
    else if(a==='hsum'){showMap();DGS.ret=1;openGear();const T2=TE();if(T2.openSummon){const sm=document.getElementById('sm');if(sm)sm.style.zIndex=30;T2.openSummon('m');}}
    else{showMap();DGS.sel=f;rootOn();dgEl.classList.add('open');dgRender();}};}
dgEl.addEventListener('click',e=>{const T=TE();const c=e.target.closest('[data-dk]');if(c){DGS.k=c.dataset.dk;DGS.sel=0;dgRender();return;}
  const el=e.target.closest('[data-dg]');if(el){const a=el.dataset.dg;
    if(a==='back')dgClose();else if(a==='list'){DGS.k=null;dgRender();}else if(a==='info')dgInfo();else if(a==='pass')dgPassWin();
    else if(a==='go')dgGo();else if(a==='sweep')dgSweep();return;}
  const r=e.target.closest('.dgRow');if(r){const f=+r.dataset.f,g=dgG();if(f>g.b[DGS.k]+1){T.toast('🔒 Win floor '+(g.b[DGS.k]+1)+' first',2000);return;}DGS.sel=f;dgRender();}});
const dgCss=document.createElement('style');dgCss.textContent=`
#dg{position:fixed;inset:0;z-index:8;display:none;align-items:center;justify-content:center;background:#05070c}#dg.open{display:flex}
#dgBox{position:relative;--u:.35px;overflow:hidden;background:#0a0d16}#dgBox>*{position:absolute}
#dgBox .dgBk{min-width:0;padding:0;border-radius:50%;font-size:calc(var(--u)*46);font-weight:900;z-index:2}
.dgT,.dgOC{object-fit:contain;filter:drop-shadow(0 calc(var(--u)*6) calc(var(--u)*8) #000c)}
.dgPB,.dgC,.dgBtn{cursor:pointer;transition:transform .12s}.dgPB:active,.dgC:active,.dgBtn:active{transform:scale(.96)}
.dgPB img,.dgBtn>img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 calc(var(--u)*5) calc(var(--u)*6) #000b)}
.dgPS,.dgSel{display:flex;align-items:center;justify-content:center;text-align:center;font:900 calc(var(--u)*26) Game,system-ui;color:#e3ebff;text-shadow:0 calc(var(--u)*3) 0 #000;background:#000a;border-radius:calc(var(--u)*30)}.dgPS b{color:#ffd54a;margin:0 .25em}.dgPS>span{white-space:nowrap;overflow:hidden;max-width:96%;display:block}
.dgSel{font-size:calc(var(--u)*30);background:#000b}
.dgC>img{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 calc(var(--u)*8) calc(var(--u)*10) #000c)}
.dgCP{position:absolute;left:12%;right:12%;top:80.6%;height:11.6%;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}
.dgCP b{font:900 italic calc(var(--u)*28*var(--cs,1)) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000}.dgCP b i{font-size:.75em;color:#9fb3d1}
.dgCP span{display:flex;align-items:center;gap:calc(var(--u)*4);font:900 calc(var(--u)*24*var(--cs,1)) Game,system-ui;color:#ffe082;text-shadow:0 calc(var(--u)*2) 0 #000}.dgCP span img{height:calc(var(--u)*32*var(--cs,1));width:auto}
.dgCR{position:absolute;left:0;right:0;top:101%;text-align:center;font:900 italic calc(var(--u)*24*var(--cs,1)) Game,system-ui;text-shadow:0 calc(var(--u)*3) 0 #000}
.dgC em{position:absolute;right:4%;top:2%;width:calc(var(--u)*30);height:calc(var(--u)*30);border-radius:50%;background:#ff3d3d;box-shadow:0 0 0 calc(var(--u)*3) #fff,0 0 calc(var(--u)*10) #f00}
.dgBar>img{position:absolute;inset:0;width:100%;height:100%}.dgBar span{position:absolute;left:5%;right:5%;top:0;bottom:0;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*6);font:900 calc(var(--u)*26) Game,system-ui;color:#d7e3ff;text-shadow:0 calc(var(--u)*2) 0 #000;white-space:nowrap}.dgBar b{color:#ffe082}.dgBar span img{height:calc(var(--u)*44);width:auto}
.dgDim{background:linear-gradient(#05070cee,#05070c99 45%,#05070cdd 75%,#05070cf2)}
.dgP{display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*12);padding:calc(var(--u)*14) calc(var(--u)*24);background:linear-gradient(#0d1a33e6,#05081ae6);border-radius:calc(var(--u)*24);box-shadow:0 0 0 calc(var(--u)*3) #e0aa25,0 calc(var(--u)*6) calc(var(--u)*14) #000a;box-sizing:border-box}
.dgN{font:900 italic calc(var(--u)*58) Game,system-ui;letter-spacing:calc(var(--u)*2);text-shadow:0 calc(var(--u)*4) 0 #000,0 0 calc(var(--u)*16) currentColor}
.dgD{font:800 calc(var(--u)*25) Game,system-ui;color:#c9d6ee;line-height:1.25}
.dgK{display:flex;align-items:center;gap:calc(var(--u)*8);height:calc(var(--u)*92)}.dgK img{height:100%;width:auto;filter:drop-shadow(0 calc(var(--u)*3) calc(var(--u)*3) #000)}.dgK img.off{filter:grayscale(1) brightness(.4)}.dgK img.pk{cursor:pointer;opacity:.85;margin-left:auto}
.dgL{font:900 calc(var(--u)*28) Game,system-ui;color:#e3ebff;text-shadow:0 calc(var(--u)*2) 0 #000}.dgL b{color:#ffd54a;font-size:1.15em}
.dgList{overflow-y:auto;overflow-x:hidden;touch-action:pan-y;padding:calc(var(--u)*6) 0;-webkit-mask:linear-gradient(#0000,#000 4%,#000 96%,#0000);mask:linear-gradient(#0000,#000 4%,#000 96%,#0000)}
.dgRow{position:relative;width:calc(var(--u)*880);height:calc(var(--u)*102);margin:0 auto calc(var(--u)*6);cursor:pointer}.dgRow>img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.dgRow.lock{opacity:.8}.dgRow.cur>img{animation:wbGlow 1.4s ease-in-out infinite}
.dgRN{position:absolute;left:calc(var(--u)*22);top:4%;bottom:0;width:calc(var(--u)*104);height:auto;display:flex;align-items:center;justify-content:center;font:900 italic calc(var(--u)*40) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000}
.dgRow.cur .dgRN{color:#ffd54a}.dgRow.lock .dgRN{color:#9aa4b1}
.dgRT{position:absolute;left:calc(var(--u)*165);right:calc(var(--u)*110);top:calc(var(--u)*10);bottom:calc(var(--u)*10);display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*2);overflow:hidden}
.dgRT>b{font:900 italic calc(var(--u)*30) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*3) 0 #000;white-space:nowrap}.dgRT>b i{color:#ff8a65}.dgRow.cur .dgRT>b{color:#ffe082}.dgRow.done .dgRT>b{color:#b9f6ca}
.dgRT .twRw{font:900 calc(var(--u)*26) Game,system-ui;color:#d7e3ff;white-space:nowrap;text-shadow:0 calc(var(--u)*2) 0 #000}
.dgBtn.dis{filter:grayscale(.8) brightness(.7)}.dgBtn .lk{position:absolute;right:-4%;top:-14%;width:30%;height:auto}
#dgPw{position:fixed;inset:0;z-index:12;display:none;align-items:center;justify-content:center;background:#000b}#dgPw.open{display:flex}
#dgPwBox{position:relative;--u:.35px}#dgPwBox>*{position:absolute}
.dgPX{background:none;border:0;cursor:pointer;padding:0}
.dgPD{display:flex;align-items:center;justify-content:center;text-align:center;font:900 calc(var(--u)*30) Game,system-ui;color:#e3ebff;text-shadow:0 calc(var(--u)*2) 0 #000;line-height:1.3}.dgPD b{color:#ffd54a}
.dgPR{display:flex;align-items:center;gap:calc(var(--u)*18);padding:0 calc(var(--u)*24);box-sizing:border-box}.dgPR img{height:calc(var(--u)*76);width:auto}.dgPR img.w{height:calc(var(--u)*56)}
.dgPR span{font:900 calc(var(--u)*31) Game,system-ui;color:#e3ebff;text-shadow:0 calc(var(--u)*2) 0 #000}.dgPR b{color:#ffd54a}
.dgPBy{display:flex;align-items:center;justify-content:center;font:900 italic calc(var(--u)*50) Game,system-ui;color:#fff;text-shadow:0 calc(var(--u)*4) 0 #6a2a00;cursor:pointer}.dgPBy:active{transform:scale(.96)}.dgPBy.on{font-size:calc(var(--u)*38);color:#ffe082}
`;document.head.appendChild(dgCss);
// v16-91 (Marius): FULL TEST ACCOUNT (owner only, SEC.TEST_ACC) – everything unlocked / maxed, hidden from all rankings on the server
// v16-332 (Marius 25 nov): the FULL test account is topped up to the CURRENT best at EVERY start (not only the first time):
// every hero (new ones too) at max stars / max level (Mythic Lv 400 + Core Ascensions) · Ascended ★20 class gear ·
// campaign normal + hard cleared · lots of every currency. Only ever raises things, never lowers them.
function testFill(){const T=TE(),G=T.G;let ch=!G.tacc;const up=(o,k,v)=>{if(!((o[k]||0)>=v)){o[k]=v;ch=true;}};
  const g=GR();G.dm=Math.max(G.dm||0,1e6);G.h.tk=Math.max(G.h.tk||0,10000);g.tk=Math.max(g.tk||0,10000);
  G.ess=Math.max(G.ess||0,1e12);G.gp=Math.max(G.gp||0,1e10);G.mc=Math.max(G.mc||0,1e6);
  G.tacc=1;G.tut=1;G.t99=1;G.m99=1;up(G,'vip',28000);up(G,'xp',179900);
  // heroes: every hero in the game (also the ones added later), max stars, max level, every ascension
  T.HEROES.forEach(h=>{if(h.soon)return;const o=G.h.own[h.id]||(G.h.own[h.id]={s:0,lv:1,a:0}),mx=T.hMax?T.hMax(h.id):300;
    up(o,'s',T.hMaxS?T.hMaxS(h):(h.gr===5?20:50));up(o,'lv',mx);up(o,'a',Math.floor(mx/20)-1);if(!G.h.disc[h.id]){G.h.disc[h.id]=1;ch=true;}});
  // campaign normal + hard: everything cleared with 3 stars
  if((G.cp.best||0)<NST){G.cp.best=NST;ch=true;}for(let i=0;i<NST;i++)G.cp.stars[i]=3;
  G.cph=G.cph||{best:0,stars:{},ch:0};if((G.cph.best||0)<NST){G.cph.best=NST;ch=true;}G.cph.stars=G.cph.stars||{};for(let i=0;i<NST;i++)G.cph.stars[i]=3;
  // gear: every Legendary + Mythic battle hero wears a full Ascended ★20 class set (only missing / weaker pieces are replaced)
  const byId={};g.inv.forEach(it=>byId[it.id]=it);g.eq=g.eq||{};const sv=g.slv||(g.slv={});
  myMechs().filter(h=>h.gr>=4).forEach(h=>{sv[h.id]=sv[h.id]||{};GSLOT.forEach(sl=>{if((sv[h.id][sl.k]||0)<GLV_MAX){sv[h.id][sl.k]=GLV_MAX;ch=true;}
    const cur=byId[(g.eq[h.id]||{})[sl.k]];if(cur&&cur.r>=6&&(cur.sr||0)>=GSTARMAX6)return;
    if(cur&&cur.r>=6){cur.sr=GSTARMAX6;cur.lv=GMAXR[6];ch=true;return;}
    const it=newItem(sl.k,6,clsOf(h));it.lv=GMAXR[6];it.sr=GSTARMAX6;g.inv.push(it);byId[it.id]=it;equip(h.id,it);ch=true;});});
  if(!g.tst5){g.tst5=1;GSLOT.forEach(sl=>{for(let k=0;k<2;k++){const it=newItem(sl.k,5);it.lv=GMAXR[5];g.inv.push(it);}});ch=true;}
  if(!G.cp.team||!G.cp.team.length){G.cp.team=myMechs().slice(0,TMAX).map(h=>h.id);ch=true;}
  T.save();return ch;}
if(window.SEC&&SEC.TEST_ACC){try{if(testFill()){let k='te_tfr',n=0;try{n=+sessionStorage.getItem(k)||0;sessionStorage.setItem(k,n+1);}catch(e){}if(n<2)setTimeout(()=>location.reload(),300);}}catch(e){console.error('testFill',e);}}
// v16-121 (Marius): Ascended gear also from Idle Rewards – from chapter 30, 0.1% per hour in the chest (seeded: no reroll)
const IDLE_ASC_H=.001;
function idleAsc(hrs){const T=TE(),G=T.G,b=Math.min(STAGES.length-1,G.cp&&G.cp.best||0);if(!(hrs>0)||STAGES[b].oc<ASC_CH)return null;
  const it=T.srun('ia',()=>Math.random()<IDLE_ASC_H*hrs?newItem(GSLOT[Math.floor(Math.random()*6)].k,6,rollSet(6)):null);if(it){GR().inv.push(it);ascBrag([it],'idle');}return it;}
// v16-153 (perf): called 20 s after the game went to the background – drops the hero / monster sheets (7-13 MB each in memory)
// unless a fight is running; they load again by themselves the next time they are drawn.
function bmpFree(o){if(!o)return;o.__gone=1;for(const k in o){const v=o[k];if(v&&typeof ImageBitmap!=='undefined'&&v instanceof ImageBitmap){try{v.close();}catch(e){}o[k]=null;}}} // v16-491: ImageBitmap-urile nu le eliberează browserul singur
function freeMem(){if(running||window.__BATTLE_ON)return;for(const id in studioCache){
  for(const o of Object.values(studioCache[id]))bmpFree(o);
  delete studioCache[id];
 }
 for(const T of[A60I,MON60I,WIDE60I,H60I]){for(const id in T){if(T===A60I)bmpFree(T[id].si);bmpFree(T[id]);delete T[id];}}TCACHE.clear();hdIm=null;hdId='';for(const id in SPRD){const d=SPRD[id];if(d.im){bmpFree(d);delete d.__gone;d.im=null;d.bi=null;d.fi=null;d.imok=0;d.fiok=0;}}for(const id in MSPR){if(MSPR[id].im){bmpFree(MSPR[id]);delete MSPR[id].__gone;MSPR[id].im=null;MSPR[id].imok=0;}const N=MSPR[id].n16;if(N&&N.im){bmpFree(N);delete N.__gone;N.im=null;N.imok=0;}}}
// v16-292 (Marius 24 nov): TUTORIAL OPENING – 5 borrowed MYTHICS (v16-293: was 7 – a normal team of 5) against 2 giant bosses, big effects, a sure win (~25 s). No rewards, no progress.
function demoFight(cb){const T=TE(),HB=T.HB;const team=Object.keys(HB).map(k=>HB[k]).filter(h=>h.cat==='m'&&h.gr===5).slice(0,5);if(!team.length){if(cb)cb(true);return;}
  team.forEach(h=>{const d=sprOf(h);if(d)sprLoad(d);});
  const w=[['omega','hydra']],F={demo:1,cb,f:0,w,mod:-1,eq:0,mul:1,st:{n:'THE CITY IS UNDER ATTACK!',bio:18,w,boss:1}};
  root.classList.add('open');safeStart(0,team,F);if(!B||!B.tw||!B.tw.demo)return;
  B.spd=1.5;B.auto=true;let dps=0,hp=0;B.heroes.forEach(u=>{u.max*=40;u.hp=u.max;hp+=u.max;dps+=u.atk/(u.as||1);});
  B.mons.forEach((m,i)=>{m.max=m.hp=Math.max(3000,dps*12);m.atk=hp/B.heroes.length*.01;m.d=i?.74:.26;m.x=W*(i?.84:.72);});B.bossBar=B.mons[0];}

// v16-336 (Marius 26 nov): TRAINING ROOM – ONLY on the owner's full test account (SEC.TEST_ACC). Pick any 6 heroes (3+3 formation) + any campaign stage
// as the enemy, fight with no rewards / no progress (tw.demo), then come back here. Used to test new heroes (Shade) before players get them.
let TRN=null;
function trainRoom(){if(!(window.SEC&&SEC.TEST_ACC))return;const T=TE(),HB=T.HB;
  if(!TRN){let o={};try{o=JSON.parse(sessionStorage.getItem('te_trn')||'{}');}catch(e){}TRN={ids:(o.ids||[]).filter(id=>HB[id]),si:Math.min(STAGES.length-1,o.si||0),f:o.f||'m'};}
  const sv=()=>{try{sessionStorage.setItem('te_trn',JSON.stringify(TRN));}catch(e){}};
  let d=document.getElementById('trR');if(!d){d=document.createElement('div');d.id='trR';document.body.appendChild(d);
    const st=document.createElement('style');st.textContent='#trR{position:fixed;inset:0;z-index:60;background:radial-gradient(#1b2030,#07080c);color:#fff;font:700 12px Game,system-ui;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 8px) 8px calc(env(safe-area-inset-bottom) + 8px)}#trR h2{margin:2px 0 6px;text-align:center;color:#ffd54a;font:900 18px Game,system-ui}#trR .sl{display:flex;gap:5px;justify-content:center;margin-bottom:6px}#trR .sl div{width:52px;height:52px;border:2px dashed #ffffff44;border-radius:9px;background:#0006 center/cover}#trR .tb{display:flex;gap:4px;justify-content:center;margin:4px 0}#trR button{background:#2a3142;color:#fff;border:1px solid #ffffff33;border-radius:8px;padding:6px 10px;font:800 12px Game,system-ui}#trR button.on{background:#c62828;border-color:#ffd54a}#trR .gd{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:5px;align-content:start;padding:2px}#trR .h{position:relative;border:2px solid;border-radius:9px;overflow:hidden;background:#000}#trR .h img{width:100%;display:block;aspect-ratio:1}#trR .h span{position:absolute;left:0;right:0;bottom:0;background:#000b;font:700 8.5px system-ui;text-align:center;padding:1px;white-space:nowrap;overflow:hidden}#trR .h.sel{outline:3px solid #ffd54a;filter:brightness(1.15)}#trR .h.sel:after{content:"✓";position:absolute;top:2px;right:4px;color:#ffd54a;font:900 16px system-ui;text-shadow:0 0 3px #000}#trR .en{background:#0008;border:1px solid #ffffff22;border-radius:10px;padding:6px;margin:6px 0}#trR input[type=range]{width:100%}#trR .bt{display:flex;gap:8px}#trR .bt button{flex:1;padding:11px;font-size:15px}#trR .go{background:linear-gradient(#ff5252,#b71c1c)!important;border-color:#ffd54a!important}';document.head.appendChild(st);}
  const PRE=[[0,'1-1'],[299,'10-30'],[899,'30-30'],[1499,'50-30'],[1900,'64-11'],[STAGES.length-1,'END']];
  const draw=()=>{const list=Object.keys(HB).map(k=>HB[k]).filter(h=>h&&!h.crew&&!h.soon&&(TRN.f==='all'||(TRN.f==='m'?h.cat==='m'&&h.gr===5:h.gr===4))).sort((a,b)=>(b.gr-a.gr)||(a.id<b.id?1:-1));
    d.innerHTML='<h2>🎯 TRAINING ROOM</h2><div style="text-align:center;opacity:.7;font-size:10.5px;margin-top:-4px;margin-bottom:6px">test account only · no rewards · no progress</div>'+
    '<div class="sl">'+[0,1,2,3,4,5].map(i=>{const h=HB[TRN.ids[i]];return '<div data-r="'+i+'" style="'+(h?'border:2px solid '+GRC[h.gr]+';background-image:url('+T.portrait(h)+')':'')+'"></div>';}).join('')+'</div>'+
    '<div class="tb">'+[['m','MYTHIC'],['l','LEGENDARY'],['all','ALL']].map(([k,n])=>'<button data-f="'+k+'" class="'+(TRN.f===k?'on':'')+'">'+n+'</button>').join('')+'</div>'+
    '<div class="gd">'+list.map(h=>'<div class="h'+(TRN.ids.includes(h.id)?' sel':'')+'" data-h="'+h.id+'" style="border-color:'+GRC[h.gr]+'"><img loading="lazy" src="'+T.portrait(h)+'" alt=""><span>'+(h.n||h.id).split(',')[0]+'</span></div>').join('')+'</div>'+
    '<div class="en">ENEMY: <b style="color:#ffd54a">stage '+sLabel(TRN.si)+'</b> · '+STAGES[TRN.si].n+(STAGES[TRN.si].boss?' · BOSS':'')+'<input type="range" min="0" max="'+(STAGES.length-1)+'" value="'+TRN.si+'" id="trSi"><div class="tb">'+PRE.map(([i,n])=>'<button data-s="'+i+'">'+n+'</button>').join('')+'</div></div>'+
    '<div class="bt"><button data-a="x">✖ CLOSE</button><button data-a="go" class="go">⚔ FIGHT</button></div>';};
  draw();d.style.display='flex';try{TRN.ids.forEach(id=>{const dd=sprOf(heroOf(id));if(dd)sprLoad(dd);});}catch(e){}
  d.onclick=e=>{const t=e.target.closest('[data-h],[data-r],[data-f],[data-s],[data-a]');if(!t)return;
    if(t.dataset.h){const id=t.dataset.h,i=TRN.ids.indexOf(id);if(i>=0)TRN.ids.splice(i,1);else if(TRN.ids.length<TMAX){TRN.ids.push(id);try{const dd=sprOf(heroOf(id));if(dd)sprLoad(dd);}catch(e){}} /* v16-492: planșele se încarcă din momentul alegerii */else T.toast('Max '+TMAX+' heroes – tap one to remove it',1800);}
    else if(t.dataset.r){TRN.ids.splice(+t.dataset.r,1);}
    else if(t.dataset.f){TRN.f=t.dataset.f;}
    else if(t.dataset.s){TRN.si=+t.dataset.s;}
    else if(t.dataset.a==='x'){d.style.display='none';sv();return;}
    else if(t.dataset.a==='go'){if(!TRN.ids.length){T.toast('Pick at least 1 hero',1600);return;}sv();d.style.display='none';trainFight();return;}
    sv();const sc=d.querySelector('.gd').scrollTop;draw();d.querySelector('.gd').scrollTop=sc;};
  d.oninput=e=>{if(e.target.id==='trSi'){TRN.si=+e.target.value;const b=d.querySelector('.en b');if(b)b.textContent='stage '+sLabel(TRN.si);}};
  d.onchange=e=>{if(e.target.id==='trSi'){sv();const sc=d.querySelector('.gd').scrollTop;draw();d.querySelector('.gd').scrollTop=sc;}};}
function trainFight(){const T=TE(),team=TRN.ids.map(heroOf).filter(Boolean),si=TRN.si,S0=STAGES[si];team.forEach(h=>{const dd=sprOf(h);if(dd)sprLoad(dd);});
  const F={demo:1,trn:1,cb:()=>trainRoom(),f:0,w:S0.w,mod:-1,eq:si,mul:stageMul(si)*stEase(si),st:{n:'TRAINING · '+sLabel(si),bio:S0.bio,w:S0.w,boss:S0.boss}};
  root.classList.add('open');window.__BATTLE_ON=true;safeStart(si,team,F);}
// v17 (Marius 12 dec): HOME – the battle team runs on the road (index.html HOME draws the background, battle.js draws the heroes with their real run animation)
function homeUnits(){let L=[];try{L=curTeamList();}catch(e){}return L.filter(Boolean).map((h,i)=>{const d=sprOf(h);if(d)try{sprLoad(d);}catch(e){}
  return {hero:1,h,spr:d,land:0,role:roleOf(h),look:lookOf(h),k:i*1.7,st:'run',wph:i*1.3,face:1,sx:0,sy:0,sc:1,act:null,dead:false,deadT:0,stun:0,hurt:0,ap:0,post:0,rcl:0,flash:0,rng:0,awk:0};});}
function homeDraw(g,u,t){const ga=GA;GA=1;try{drawHero(g,u,t);}catch(e){}GA=ga;}
window.CAMPAIGN={homeUnits,homeDraw,heroPow:()=>{try{if(!$('cpGear').classList.contains('open')||gpg!=='hero')return null;const h=gHero();return h?{id:h.id,n:h.n,p:pow(h)}:null;}catch(e){return null;}},inFight:()=>{const b=$('bt');return !!(b&&b.classList.contains('open'));},fgOK:()=>fgOK(),fgGo,fgL:()=>wbLayer(),fmtD:n=>fmtD(n),gRefresh:()=>{try{if($('cpGear').classList.contains('open'))renderGear();}catch(e){}},ustats:h=>unitStats(typeof h==='string'?TE().HB[h]:h),demoFight,trainRoom,tutSetFor:id=>{const h=TE().HB[id];const k=h?clsOf(h):'';return SETS[k]?k:SETK[0];},todo:()=>{const o=hubTodo();return o.boss||o.dg||o.arena;},dgTodo:()=>!!hubTodo().dg,peekGear,peekSkill,roleOfId:id=>{const h=TE().HB[id];return h?ROLE[clsOf(h)].n:'';},giftAsc:(hid,set)=>{const g=GR();GSLOT.forEach(sl=>{const it=newItem(sl.k,6,set);g.inv.push(it);equip(hid,it);});TE().save();},freeMem,idleAsc:h=>idleAsc(h),itemName:it=>itemName(it),heroes:()=>{if(!root.classList.contains('open')){open();collHome=1;}openGear();},heroDot:()=>{try{return curTeamList().some(h=>h&&heroWhy(h));}catch(e){return false;}},heroWhy:()=>{try{const a=[...new Set(curTeamList().map(heroWhy).filter(Boolean))];return a.length>1?'×'+a.length:a[0]||'';}catch(e){return '';}},hubWhy:()=>{const o=hubTodo();return o.dg?'':o.boss?'BOSS':o.arena?'FIGHT':'';},gs:{guide:()=>gearGuide(),d:GSD,sum:n=>gsummon(n),sumQ:n=>gsummon(n,0,1),sumQP:n=>gsummon(n,1,1),res:(r,n,s,hd)=>gsResults(r,n,s,hd),rates:()=>gsRates(),icon:(sl,r)=>itemIconURL(sl,r),RATE:GS_RATE,PITY:GS_PITY.l,PITYM:GS_PITY.m,get INV(){return GINV_();},GTKI,bag:()=>gsBag()},spr:id=>SPRD[id]||null,gearSum:()=>{if(!root.classList.contains('open')){open();gsHome=1;}if(!$('cpGear').classList.contains('open'))openGear();openGSum();},openColl:()=>{if(!root.classList.contains('open')){open();collHome=1;}if(!$('cpGear').classList.contains('open'))openGear();gPage('coll');},passives:pasOf,skill:h=>skOf(h),roleName:h=>ROLE[clsOf(h)].n,open,close,openGear,arenaTeam,pose,hasSpr,sLabel:i=>sLabel(Math.max(0,Math.min(NST-1,i))),NST:()=>NST,heroOf,portraitURL,teamPower:()=>teamPower(curTeamList().filter(Boolean)),best:()=>TE().G.cp.best,tower:()=>twOpen(),hub:()=>hubOpen(),classTowers:k=>ctOpen(k),worldBoss:()=>wbOpen(),dungeons:k=>dgOpen(k),wbReady:()=>{try{return wbReady();}catch(e){return false;}}};
// v16-280: VIP set box – 6 pieces of one class set, grade r, into the bag (not equipped)
CAMPAIGN.sets=()=>SETK.map(k=>({k,n:SETS[k].n,c:SETCOL[k],cls:({engine:'Engine',tuning:'Tuning',inspect:'Inspection',service:'Service',paint:'Body & Paint',elec:'Electronics'})[k]||k}));
CAMPAIGN.giftSet=(set,r)=>{const g=GR();const L=GSLOT.map(sl=>newItem(sl.k,r,set));L.forEach(it=>g.inv.push(it));TE().save();return L;};
CAMPAIGN.rdGo=rdGo;CAMPAIGN.rdLayer=ids=>Math.max(500,Math.round(teamPower((ids||[]).map(heroOf).filter(Boolean))*WB_LK));CAMPAIGN.rdBest=rdBest;CAMPAIGN.clsOf=h=>clsOf(h);CAMPAIGN.wbLayer=()=>wbLayer();CAMPAIGN.portraitURL=h=>portraitURL(h);CAMPAIGN.teamIds=()=>teamHeroes().map(h=>h.id);
CAMPAIGN.ascOne=()=>{const g=GR();const it=newItem(GSLOT[Math.floor(Math.random()*6)].k,6);g.inv.push(it);TE().save();return it;};   // v16-192: Grand Prix Gold/Platinum – 1 Ascended piece
// v16-430 (Marius 29 nov): GEAR OFFERS in the Shop – the player picks the set (and the slots for 2/3-piece packs); the stats roll now. The bag may go over the limit (soft limit, nothing is lost)
CAMPAIGN.giftGear=(set,slots,r,sr)=>{const g=GR();const out=slots.map(sk=>{const it=newItem(sk,r,set);if(r>=6&&sr)it.sr=sr;g.inv.push(it);return it;});TE().save();return out.map(it=>({s:it.s,r:it.r,set:it.set,ss:it.ss,sr:it.sr||0,n:itemName(it),ic:itemIconURL(it.s,it.r,it.set),pct:SET_P[it.r],sn:GSTAT[it.ss]?GSTAT[it.ss].n:it.ss}));};
CAMPAIGN.gearSlots=()=>GSLOT.map(sl=>({k:sl.k,n:sl.n}));
CAMPAIGN.setIcon=(k,sl,r)=>itemIconURL(sl,r,k);
CAMPAIGN.setBadge=k=>roleBadge(k);
if(window.SEC&&SEC.TEST_MODE)window.__PW={sv:L=>salvPkGive(L),ap:(h,t)=>autoPlan(h,t),pa:id=>{if(id)gsel=id;const h=gHero();popAuto();const p=document.querySelector(".cpPop.open,#cpPop,.pop.open");return (h?h.n:"nohero")+" | "+((document.getElementById("cpPopBox")||{}).textContent.slice(0,500))+" | "+[...document.querySelectorAll("[class*=pop],[id*=op]")].filter(e=>e.offsetParent).map(e=>e.id||e.className).slice(0,8).join(",");},own:it=>ownerOf(it),ref:aeRefill,ep:enemyPower,tw:twPower,ct:ctPower,dg:dgPower,tp:()=>teamPower(curTeamList()),pw:h=>pow(h),hm:v=>{HM=v?1:0;},ni:newItem,eqp:equip,GSLOT,GMAXR,rol:h=>roleOf(h),SETS,hof:id=>heroOf(id),gr:GR,EG,EG2,CT_K,DGK:DG_K,NST,twR:twRew,ctR:ctRew,coll:()=>collBon()}; // v16-161: for tools/endgame.py
if(window.SEC&&SEC.TEST_MODE)window.__DEV={gearT:()=>({GR,equip,newItem,slvSync,pow,SLV,popItem,renderGear,gpCost,unitStats}),heroPg:id=>{root.classList.add('open');window.__BATTLE_ON=true;openGear();gsel=id;gpgFrom='';renderGear();gPage('hero');},hm:v=>{HM=v?1:0;},getB:()=>B,fin:w=>finish(w),card:i=>{rootOn();showMap();openCard(i);},ctOpen:k=>ctOpen(k),twOpen:()=>twOpen(),popItem:id=>popItem(id),openGSum:()=>{root.classList.add('open');window.__BATTLE_ON=true;openGear();openGSum();},CP:()=>window.CAMPAIGN,startBattle:(si,ids)=>{root.classList.add('open');window.__BATTLE_ON=true;startBattle(si,(ids||bestTeam()).map(heroOf));},get B(){return B;},gr:()=>GR(),newItem,gPage,openGear,sel:id=>{gsel=id;renderGear();gPage('hero');},tower:f=>{root.classList.add('open');window.__BATTLE_ON=true;const F=twFloor(f);startBattle(F.eq,bestTeam().map(heroOf),F);},twFloor:f=>twFloor(f),ctFloor,ct:(k,f)=>{root.classList.add('open');window.__BATTLE_ON=true;const F=ctFloor(k,f);startBattle(F.eq,ctTeam(k).length?ctTeam(k):bestTeam().map(heroOf),F);},wb:()=>{root.classList.add('open');window.__BATTLE_ON=true;const w=wbG();w.n=0;wbGo();},wbG:()=>wbG(),dg:(k,f)=>{root.classList.add('open');window.__BATTLE_ON=true;startBattle(dgEq(f),bestTeam().map(heroOf),dgFloor(k,f));},dgG:()=>dgG(),dgOpen:k=>{const G=TE().G;G.cp.best=Math.max(G.cp.best,DG_UNLOCK);dgOpen(k);},dgPass:()=>dgPassWin(),wbSet:i=>{WBF=i;},wbOpen:()=>{const G=TE().G;G.cp.best=Math.max(G.cp.best,WB_UNLOCK);wbOpen();},towerW:(w,mul)=>{root.classList.add('open');window.__BATTLE_ON=true;const F=twFloor(1);F.w=[w];F.st.w=F.w;F.mod=-1;F.st.n='TEST';F.mul=mul||.2;startBattle(F.eq,bestTeam().map(heroOf),F);},simRun:(si,ids,t)=>{window.__SIM=1;try{return simRun(si,(ids||bestTeam()).map(heroOf),t);}finally{window.__SIM=0;}}};
})();

(function(){const st=document.createElement('style');st.textContent='.dgBn{color:#7CFC9A!important;text-shadow:0 0 6px #00e67688,0 1px 0 #000;margin-left:3px}';document.head.appendChild(st);})();
