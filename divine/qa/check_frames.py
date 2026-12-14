"""Run from a directory containing frames/<action>/00.png … ."""
from pathlib import Path
from PIL import Image
from hashlib import sha256
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'frames')
limits=dict(idle=(16,16),run=(16,16),basic=(16,24),cleave=(16,24),shield=(16,16),godfall=(24,32),hit=(8,8),ko=(12,16),victory=(16,16))
seen={}
for state,(a,b) in limits.items():
    frames=sorted((root/state).glob('*.png'))
    assert a<=len(frames)<=b,(state,len(frames))
    margins=[]
    for j,f in enumerate(frames):
        assert f.stem==f'{j:02}',f
        im=Image.open(f)
        assert im.mode=='RGBA' and im.size==(640,512),f
        h=sha256(im.tobytes()).hexdigest()
        assert h not in seen,(f,seen.get(h))
        seen[h]=f
        left,top,right,bottom=im.getchannel('A').getbbox()
        margins.append(min(left,top,640-right,512-bottom))
    assert min(margins)>0,(state,margins)
    print(f'{state:<11} {len(frames):>2} frames, {min(margins):>2} px minimum margin')
print(len(seen),'distinct RGBA pixel buffers')
