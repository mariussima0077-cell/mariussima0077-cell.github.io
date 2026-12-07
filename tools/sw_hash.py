# Writes const H={file:hash} into sw.js for every file in FILES, so an update downloads only the files that changed.
# Run after every change, before pushing:  python3 tools/sw_hash.py
import re,json,hashlib,os
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
s=open('sw.js').read()
F=json.loads(re.search(r'const FILES=(\[.*?\]);',s,re.S).group(1))
H={f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:10] for f in F}
line='const H='+json.dumps(H,separators=(',',':'))+';'
s=re.sub(r'const H=\{.*?\};',line,s,flags=re.S) if 'const H={' in s else s.replace('\nself.addEventListener(\'install\'','\n'+line+'\nself.addEventListener(\'install\'',1)
# v16-512: R = hashes of the pictures downloaded on first use (not in FILES) – an update keeps them if unchanged
RD=('img/hero/','img/mon/','img/fx/','img/l/','img/dg/','img/raid/','img/arena/','img/nt/','img/cc/','img/ci/','img/vip/','img/thief/','img/ui4/','img/ui6/','img/ui10/','img/ui12/','img/num/')
FS=set(F)|set('./'+f.lstrip('./') for f in F)
R={}
for d in RD:
  for r,_,fs in os.walk(d):
    for f in fs:
      q='./'+os.path.join(r,f)
      if q not in FS and q[2:] not in FS: R[q]=hashlib.sha1(open(q[2:],'rb').read()).hexdigest()[:10]
rl='const R='+json.dumps(R,separators=(',',':'))+';'
s=re.sub(r'const R=\{.*?\};',lambda m:rl,s,flags=re.S) if 'const R={' in s else s.replace('\nself.addEventListener(\'install\'','\n'+rl+'\nself.addEventListener(\'install\'',1)
open('sw.js','w').write(s);print(len(H),'files hashed,',len(R),'runtime files')
