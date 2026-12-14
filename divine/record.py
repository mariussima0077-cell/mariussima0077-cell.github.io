"""Generate the test duel at 60 fps. Requires @napi-rs/canvas, FFmpeg and NumPy."""
import json,sys,wave,subprocess as sp,tempfile
import numpy as np
from pathlib import Path
assert Path('record.cjs').exists()
with tempfile.TemporaryDirectory() as td:
 tmp=Path(td)
 with sp.Popen(['node','record.cjs','--full'],stdout=sp.PIPE) as process:
  sp.run(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-','-vf','scale=900:1260:out_range=tv,format=yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16',str(tmp/'film.mp4')],stdin=process.stdout,check=True)
  assert process.wait()==0
 data=json.load(open('qa/timeline.json'))
 assert data['state']=='victory'
 for s,t in data['snd']:
  with wave.open('fx/'+s+'.wav','rb') as f:
   assert f.getnchannels()==2 and f.getsampwidth()==2
   sr=f.getframerate()
   if s=='summon':track=np.zeros((sr*15,2));rate=sr
   assert rate==sr
   a=np.frombuffer(f.readframes(f.getnframes()),'<i2').reshape(-1,2)
   start=round(t*sr)
   track[start:start+len(a)]+=a
 track*=28500/np.max(np.abs(track))
 with wave.open(str(tmp/'mix.wav'),'wb') as f:
  f.setparams((2,2,sr,0,'NONE','NONE'));f.writeframes(track.astype('<i2').tobytes())
 sp.run(['ffmpeg','-loglevel','error','-y','-i',str(tmp/'film.mp4'),'-i',str(tmp/'mix.wav'),'-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[1]],check=True)
