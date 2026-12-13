// Torque Empire – v16-64: page transitions.
// Every page / window that opens (gets the class "open") waits until its pictures are loaded and decoded
// (max 0.7 s, a small spinner after 0.15 s), then fades in. Before, a page appeared at once and some icons
// popped in a moment later on cheaper phones. Pictures already prepared once open instantly the next time.
(function(){
'use strict';
const SKIP = new Set(['sheet','bt','loader','updBox']);     // #sheet slides in by itself, the battle has its own start
const MAXW = 2500, SPIN = 150, FADE = 180;   // v16-512: 0.7 s → 2.5 s – a page no longer appears with only its text (Marius: Idle Rewards / The Forge)
const ready = new Set();                                    // picture URLs already decoded
const keep = new Map();                                     // v16-512: the decoded pictures stay referenced (else the phone may drop the decoded copy → the page shows text first)
const st = document.createElement('style');
st.textContent = '.pgWait{opacity:0!important;pointer-events:none!important}'+
  '#pgSpin{position:fixed;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;z-index:99990;pointer-events:none;'+
  'border:4px solid rgba(255,213,74,.25);border-top-color:#ffd54a;animation:pgSp .7s linear infinite;display:none}'+
  '@keyframes pgSp{to{transform:rotate(360deg)}}';
document.head.appendChild(st);
const spin = document.createElement('div'); spin.id = 'pgSpin';
let spinN = 0;
function spinOn(){ spinN++; if(!spin.isConnected) document.body.appendChild(spin); spin.style.display = 'block'; }
function spinOff(){ spinN = Math.max(0, spinN-1); if(!spinN) spin.style.display = 'none'; }

const RX = /url\(\s*["']?([^"')]+)["']?\s*\)/g;
function urls(el){
  const out = new Set();
  const add = u => { if(!u || u.startsWith('data:')) return; try{ u = new URL(u, location.href).href; }catch(e){ return; } if(!ready.has(u)) out.add(u); };
  const css = e => { const s = getComputedStyle(e);
    for(const v of [s.backgroundImage, s.borderImageSource]) if(v && v !== 'none'){ let m; RX.lastIndex = 0; while((m = RX.exec(v))) add(m[1]); } };
  // v16-511: pages built inside a shadow root (the Shop) are checked too – before, their pictures popped in after the page appeared
  const roots = [el]; el.querySelectorAll('*').forEach(e => { if(e.shadowRoot) roots.push(e.shadowRoot); });
  css(el); let n = 0;
  for(const r of roots){
    r.querySelectorAll('img').forEach(i => add(i.currentSrc || i.getAttribute('src')));
    const all = r.querySelectorAll('*');
    for(let i = 0; i < all.length && n < 500; i++, n++) css(all[i]);
  }
  return [...out].slice(0, 80);
}
function load(u){
  return new Promise(res => {
    const im = new Image(); im.decoding = 'async';
    const ok = () => { ready.add(u); keep.set(u, im); if(keep.size > 600) keep.delete(keep.keys().next().value); res(); };
    im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(()=>{}).then(ok); };
    im.onerror = ok; im.src = u;
  });
}
function fade(el){
  if(!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try{ const a = el.animate([{opacity:0},{opacity:1}], {duration:FADE, easing:'ease-out'}); a.id = 'pgfx'; }catch(e){}
}
function show(el){
  if(el.getAnimations) el.getAnimations().forEach(a => { if(a.id === 'pgfx') a.cancel(); });
  // The Ashfront navigation shells prewarm their own art. Avoid blocking navigation
  // on images in hidden sibling modes. The selected panel still fades independently.
  if(el.id==='cp'&&el.querySelector('#hub.open,#cpGear.open'))return;
  if(window.ASH_MOTION&&['hub','cpGear','sm','dq'].includes(el.id)){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)fade(el);return;}
  let list; try{ list = urls(el); }catch(e){ list = []; }
  if(!list.length){ fade(el); return; }
  const tok = (el.__pgTok = (el.__pgTok||0) + 1);
  el.classList.add('pgWait');
  let done = false, sp = false;
  const tm = setTimeout(() => { if(!done){ sp = true; spinOn(); } }, SPIN);
  const fin = () => {
    if(done) return; done = true; clearTimeout(tm); if(sp) spinOff();
    if(el.__pgTok !== tok) return;
    el.classList.remove('pgWait');
    if(el.classList.contains('open')) fade(el);
  };
  Promise.all(list.map(load)).then(fin); setTimeout(fin, MAXW);
}
new MutationObserver(ms => {
  for(const m of ms){
    const el = m.target;
    if(!el.classList || !el.classList.contains('open') || SKIP.has(el.id)) continue;
    if(/(^|\s)open(\s|$)/.test(m.oldValue || '')) continue;      // it was already open (re-render)
    show(el);
  }
}).observe(document.documentElement, {subtree:true, attributes:true, attributeFilter:['class'], attributeOldValue:true});
// v16-511: IDLE WARM-UP. Marius: „să nu mai avem surprize la încărcări”. ~8 s after TAP TO PLAY, while the phone has nothing to do,
// the pictures of the closed pages (their markup + CSS) and of the pages drawn later (Shop, hero page, towers) are decoded one by one
// (off the game thread, never two at once, paused while a battle runs) → the FIRST opening of a page no longer waits / pops in.
const WARM_X = ['shop/gk_g1','shop/gk_g2','shop/gk_g3','shop/gk_g4','shop/gk_g5','shop/gk_g6','shop/lk_l1','shop/lk_l2','shop/lk_l3','shop/lk_l4','shop/lk_l5','shop/pk_elite','shop/hm_h1',
  'ui/power','ui/node_gray','ui/node_gold','ui5/lock','ui8/win','ui3/gsum_h','ui10/bt_panel','ui10/hc_btn','ui10/hs_btn_bag','ui10/hs_btn_blue','ui10/hs_btn_gold',
  'ui12/role_tank','ui12/role_warrior','ui12/role_ranger','ui12/role_mage','ui12/role_support','ui13/gl_bolt','ui13/gl_horns','ui13/gl_skull','ui13/gl_swords','ui13/gl_bag',
  'ui13/st_atk','ui13/st_aspd','ui13/st_crit','ui13/st_hp','ui13/st_def','ui6/tw_arena','ui6/tw_h','ui6/tw_f0','ui6/tw_f1','ui6/tw_f2','ui6/tw_f3','ui6/tw_f4',
  'ui6/tw_m0','ui6/tw_m1','ui6/tw_m2','ui6/tw_m3','ui6/tw_m4','ui6/tw_m5','ui2/bag_bl','ui2/heroes_b','ui2/heroes_bl','ui2/heroes_i','ui2/heroes_h',
  // v16-512: THE FORGE (its page is built only when opened → its pictures were never warmed)
  'ui7/m_forge','forge/forge_bg','forge/stage','forge/golem','forge/panel','forge/card','forge/popup','forge/slot','forge/molten','forge/bp_1','forge/bp_2','forge/bp_3','forge/bp_4','forge/bp_5','forge/bp_6',
  'forge/tool_m5_0','forge/tool_m5_1','forge/tool_m5_2','forge/tool_m5_3','forge/tool_m5_4','forge/tool_m5_5','forge/tool_m5_6','forge/tool_m5_7','forge/tool_m5_8','forge/tool_m5_9','forge/tool_m5_10','forge/tool_m5_11','nt/idle'].map(n => 'img/' + n + '.webp');
function warm(){
  const L = document.getElementById('loader');
  if(L && !L.classList.contains('hide')){ setTimeout(warm, 1500); return; }
  setTimeout(() => {
    const list = new Set();
    document.querySelectorAll('body > *').forEach(e => { if(e.id === 'loader' || e.id === 'bt' || e.classList.contains('open')) return; try{ urls(e).forEach(u => list.add(u)); }catch(x){} });
    try{ const T = window.__TE, tm = (T && T.G && T.G.cp && T.G.cp.team) || []; tm.forEach(id => { if(typeof id === 'string' && /^m5_/.test(id)) list.add('img/hero/v523_' + id.slice(3) + ((window.GFX?.low || sessionStorage.getItem('te_lowres')==='1') ? '_low' : '') + '.webp'); }); }catch(x){}
    WARM_X.forEach(u => list.add(u));
    const q = [...list].map(u => { try{ return new URL(u, location.href).href; }catch(x){ return null; } }).filter(u => u && !ready.has(u));
    const ric = window.requestIdleCallback || (f => setTimeout(f, 120));
    const next = () => { if(!q.length) return;
      if(window.__BATTLE_ON || document.hidden){ setTimeout(next, 2000); return; }
      ric(() => load(q.shift()).then(() => setTimeout(next, 30)), {timeout: 3000}); };
    next();
  }, 8000);
}
if(document.readyState === 'loading') addEventListener('DOMContentLoaded', warm); else warm();
let hidT = 0; document.addEventListener('visibilitychange', () => { if(document.hidden) hidT = Date.now(); else if(hidT && Date.now() - hidT > 30000) ready.clear(); });   // v16-512
window.PAGEFX = {ready, load};
})();

// v16-113: AUTO-FIT TEXT. Marius: "verifică tot scrisul peste tot". A one-line text (name, number, button label)
// that is wider than its box is no longer cut ("The Torque Ki…") or pushed out of its frame: its letters get a
// little smaller until it fits (never below 62% of the normal size). Runs only on the parts of the page that
// changed, at most 4 times a second, and skips everything inside the battle canvas.
(function(){
'use strict';
const MIN = .62, done = new WeakMap(), fitted = new WeakSet();
let q = new Set(), tm = 0;
const INL = new Set(['SPAN','B','I','EM','SMALL','STRONG','IMG','BR','U','SUP','SUB','svg','use']);
// a "text line": only text and inline pieces inside (name, number, label with an icon)
function leaf(el){ if(!el.textContent.trim()) return false; for(const c of el.querySelectorAll('*')) if(!INL.has(c.tagName)) return false; return true; }
function fit(el){
  if(!el.isConnected) return;
  if(!el.clientWidth) return;   // hidden (display:none) → checked again when its page opens
  const key = el.textContent + '|' + el.clientWidth;
  if(done.get(el) === key) return;
  const cs = getComputedStyle(el);
  if(cs.whiteSpace!=='nowrap' && cs.whiteSpace!=='pre') { done.set(el,key); return; }
  if(cs.display==='inline'){ done.set(el,key); return; }
  el.style.removeProperty('font-size');
  const base = parseFloat(getComputedStyle(el).fontSize), w = el.clientWidth, sw = el.scrollWidth;
  if(sw > w && base){ fitted.add(el); const f = Math.max(MIN, (w / sw) * .98); el.style.setProperty('font-size', (base*f).toFixed(2)+'px', 'important');
    if(el.scrollWidth > el.clientWidth && f > MIN) el.style.setProperty('font-size', (base*Math.max(MIN,f*.92)).toFixed(2)+'px', 'important'); }
  done.set(el, el.textContent + '|' + el.clientWidth);
}
function run(){ tm = 0; const roots = [...q]; q.clear(); let n = 0;
  for(const r of roots){ if(!r.isConnected || r.closest && r.closest('#bt')) continue;
    if(r.nodeType!==1 || hid(r)) continue;
    const tw = document.createTreeWalker(r, NodeFilter.SHOW_ELEMENT, {acceptNode: e => (SKIPT.has(e.tagName) || hid(e)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    for(let el = r; el && ++n < 20000; el = tw.nextNode()){ if(!SKIPT.has(el.tagName) && leaf(el)) fit(el); } } }
const hid = e => !e.getClientRects().length && getComputedStyle(e).display!=='contents';
const SKIPT = new Set(['CANVAS','IMG','SVG','svg','SCRIPT','STYLE','VIDEO','INPUT','TEXTAREA','SELECT']);
function push(t){ if(t && t.nodeType===3) t = t.parentElement; if(!t || t===document.body || t===document.documentElement) return; q.add(t); if(!tm) tm = setTimeout(run, 250); }
function start(){
  new MutationObserver(ms => { for(const m of ms){ if(m.type==='characterData') push(m.target.parentElement); else if(m.type==='childList'){ if(m.addedNodes.length){ if(m.target===document.body) m.addedNodes.forEach(push); else push(m.target); } } else if(m.attributeName==='class') { const t=m.target; if(t.classList && t.classList.contains('open')) push(t); }
      else if(m.attributeName==='style' && fitted.has(m.target) && !m.target.style.fontSize){ done.delete(m.target); push(m.target); } } })  // the game's morph() redraw removed our size → fit again
    .observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','style']});
  addEventListener('resize', () => { push(document.body.firstElementChild); document.querySelectorAll('.open').forEach(push); });
}
if(document.body) start(); else addEventListener('DOMContentLoaded', start);
window.__FIT = {all:()=>{ document.querySelectorAll('body > *').forEach(e=>q.add(e)); run(); }};
})();

// v16- (Marius 6 dec): NO PHONE EMOJI next to the game's own art. Every text the game shows is checked once:
// resources that have a game icon (💎 💰 🔒 🔑 🏆 🎟) get that icon (same <img class="tki"> as everywhere),
// decorative emoji beside words (🚀 LAUNCH OFFERS, 🎁 QUICK IDLE, 👑 VIP level…) are removed.
// Player chat / typed text is never touched. A text that is ONLY an emoji (an icon slot) is left as it is.
(function(){
const ICN = {'💎':'img/ui/diamond.svg','💰':'img/ui2/i_cash.webp','💵':'img/ui2/i_cash.webp','🔒':'img/ui5/lock.webp','🔐':'img/ui5/lock.webp',
  '🔑':'img/ui2/i_key.webp','🗝':'img/ui2/i_key.webp','🏆':'img/gp/trophy.webp','🎟':'img/ticket.webp','🎫':'img/ticket.webp'};
// typographic signs are kept (✓ ✕ ★ ➜ ▶ …) – they are drawn in the game's font, not as phone emoji
// v16-510: the game icons that replace emoji are decoded once at start → the swap never shows an empty spot first
try{ new Set(Object.values(ICN)).forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = u; if(im.decode) im.decode().catch(()=>{}); }); }catch(e){}
const KEEP = new Set(['✓','✔','✕','✖','★','☆','➜','▶','◀','▲','▼','►','◄','•','·','×','♥','✦','✧','⬆','⬇','↑','↓','→','←','©','®','™']);
let RX; try { RX = /\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}️?)*/gu; } catch(e) { return; }
const SKIP = 'INPUT,TEXTAREA,SELECT,SCRIPT,STYLE,CANVAS,SVG,svg,#olMsgs .bub,[contenteditable],.noemo';
const strip = s => s.replace(RX, m => KEEP.has(m[0]) ? m : '');
function fixText(t){
  const s = t.nodeValue; RX.lastIndex = 0; if(!s || !RX.test(s)) return;
  const p = t.parentElement; if(!p || p.closest(SKIP)) return;
  if(p.tagName === 'OPTION'){ const n = strip(s).replace(/\s{2,}/g,' ').trim(); if(n && n !== s) t.nodeValue = n; return; }
  const only = !strip(s).trim();                        // only an emoji → an icon slot: game icon if we have one, else leave it
  if(only){ RX.lastIndex = 0; let ok = false, q; while((q = RX.exec(s))) if(ICN[q[0].replace(/\uFE0F/g,'')]) ok = true; if(!ok) return; }
  const fr = document.createDocumentFragment(); let last = 0, m; RX.lastIndex = 0; let changed = false;
  while((m = RX.exec(s))){
    const e = m[0], base = e.replace(/️/g,'');
    if(KEEP.has(e[0])) continue;
    let pre = s.slice(last, m.index); last = m.index + e.length; changed = true;
    if(ICN[base]){ fr.append(pre); const i = document.createElement('img'); i.className = 'tki emo'; i.alt = ''; i.src = ICN[base]; i.style.cssText = 'height:1.1em;width:auto;vertical-align:-.18em;display:inline;margin:0 .08em;position:static'; fr.append(i); }
    else if(only) { fr.append(pre, e); }               // unknown emoji in an icon slot stays
    else { if(/\s$/.test(pre) || !pre) { if(s[last] === ' ') last++; } fr.append(pre); }  // drop the emoji and its space
  }
  if(!changed) return;
  fr.append(s.slice(last)); t.replaceWith(fr);
}
function scan(n){
  if(n.nodeType === 3){ fixText(n); return; }
  if(n.nodeType !== 1 || n.closest && n.closest(SKIP)) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); const L = []; let t;
  while((t = w.nextNode())) { RX.lastIndex = 0; if(RX.test(t.nodeValue)) L.push(t); }
  L.forEach(fixText);
}
function watch(r){   // r = document.body or a shadow root (the Shop lives in one)
  [...r.childNodes].forEach(scan);
  new MutationObserver(ms => { for(const m of ms){ if(m.type === 'characterData') fixText(m.target); else m.addedNodes.forEach(scan); } })
    .observe(r, {subtree:true, childList:true, characterData:true});
}
function go(){ watch(document.body); }
if(document.body) go(); else addEventListener('DOMContentLoaded', go);
window.__EMO = {scan, watch:r => { try { watch(r); } catch(e) {} }};
})();
