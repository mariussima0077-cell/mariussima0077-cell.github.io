"""Rebuild isolated training adapter from Raidshift's exact battle.js revision."""
import hashlib,sys,pathlib
path=pathlib.Path
b=path(sys.argv[1] if len(sys.argv)>1 else '../../battle.js').read_bytes()
assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()=='fbda72ce27bc5edcc6b9c90e1a90eb403bf5e383', 'battle.js changed: inspect extraction ranges first'
s=b.decode().splitlines()
def extract(*ranges):
 return '\n'.join('\n'.join(s[a-1:b]) for a,b in ranges)+'\n'
code=extract((592,601),(696,696),(1067,1067),(1265,1265),(1270,1270),(1273,1273),(1276,1276),(1278,1278),(1280,1281),(1310,1310),(1320,1330),(1947,1948),(2469,2500),(2502,2509),(2628,2634),(2759,2808))
titan=next(l for l in s if l.startswith(' titan:{n:'))
path('adapter.js').write_text(path('training.in').read_text().replace('/*ENGINE*/',code).replace('/*TITAN*/',titan))
