"""Compile native.html adjacent to this script. Run from a complete test branch checkout."""
from pathlib import Path
import hashlib,sys
here=Path(__file__).resolve().parent
repo=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parents[1]
data=(repo/'battle.js').read_bytes()
assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()=='fbda72ce27bc5edcc6b9c90e1a90eb403bf5e383','Inspect changes in battle.js before rebuilding'
src=data.decode()
def patch(old,new):
 global src
 assert src.count(old)==1,old
 src=src.replace(old,new)
patch("const TE=()=>window.__TE;", "const TE=()=>window.__TE; const localStorage={getItem:()=>null,setItem(){},removeItem(){}},sessionStorage=localStorage;")
patch("(u.spr?84:70)*HSK3()", "(u.h.id==='aureon'?98:u.spr?84:70)*HSK3()")
patch("function drawHero(g,u,t){","function drawHero(g,u,t){if(u.h.id==='aureon')return divineDraw(g,u,t);")
patch('  for(const u of B.heroes)if(u.studioCast)studioEffects(g,u);','  for(const u of B.heroes)if(u.divFx)divEffects(u);')
patch('function cast(u){if(!canCast(u))return;', 'function cast(u){if(!canCast(u))return;if(u.h.id==="aureon")return divCast(u,"godfall");')
patch("function unitUpdate(u,dt,foes,friends){","function unitUpdate(u,dt,foes,friends){if(u.hero&&!u.dead&&divUpdate(u,dt))return;")
patch("u.ap+=dt/(u.hero?.42/", "u.ap+=dt/(u.hero?.70/")
patch("if(prev<.55&&u.ap>=.55)doHit(u,tg);","const k=u.hero?.34/.70:.55;if(prev<k&&u.ap>=k)doHit(u,tg);")
patch("if(!drawFCard(u,x,y,cw,ch,ready,t)){","if(!divCard(u,x,y,cw,ch,ready,t)){")
patch("function demoFight(cb){",(here/'native.js').read_text(encoding='utf-8')+"\nfunction demoFight(cb){")
src="window.onerror=(msg,s,l,c,e)=>window.err=msg+' '+l+' '+(e?.stack||'');\n"+src
assert '</script' not in src.lower()
out=here/'native.html'
out.write_text("""<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8">
<base href="../../">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' file: 'unsafe-inline'; img-src 'self' file: data: blob:; style-src 'unsafe-inline'; media-src 'self' file:; connect-src 'none'">
<title>Aureon · Raidshift Training</title><style>body{background:#161021;color:#ffe7b0;font:bold 18px system-ui;margin:0;text-align:center}#result{position:fixed;top:44%;width:100%;cursor:pointer}</style>
<div id="result">DIVINE · Loading…</div><script src="img/raidbrand/campaign.js"></script><script src="divine/fx/fx.js"></script><script>"""+src+"</script>",encoding="utf-8")
print(out.as_uri())
