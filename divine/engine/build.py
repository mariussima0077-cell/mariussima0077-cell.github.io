"""Rebuild isolated training adapter from Raidshift's exact battle.js revision."""
import hashlib,sys,pathlib
path=pathlib.Path
b=path(sys.argv[1] if len(sys.argv)>1 else '../../battle.js').read_bytes()
assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()=='85773365c92a2135e12fcd89c3605b2b3693ca7f', 'battle.js changed: inspect extraction ranges first'
s=b.decode().splitlines()
def extract(*ranges):
 return '\n'.join('\n'.join(s[a-1:b]) for a,b in ranges)+'\n'
code=extract((586,595),(690,690),(1060,1060),(1255,1255),(1260,1260),(1263,1263),(1266,1266),(1268,1268),(1270,1271),(1291,1291),(1301,1311),(1928,1929),(2455,2486),(2488,2495),(2566,2572),(2697,2746))
titan=next(l for l in s if l.startswith(' titan:{n:'))
path('adapter.js').write_text(path('training.in').read_text().replace('/*ENGINE*/',code).replace('/*TITAN*/',titan))
