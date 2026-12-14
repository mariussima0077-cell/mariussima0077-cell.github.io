"""Generate the Aureon cues offline. No sampled sounds."""
import numpy as np, wave
from scipy.signal import butter,sosfilt
rng=np.random.default_rng(42)
rate=44100
def cue(name,duration):
    m=np.zeros((round(rate*duration),2))
    def add(t,d,level,f,tail=.25,attack=.002,p=0,end=None,bw=None,rev=False):
        a=round(rate*t)
        b=min(len(m),a+round(rate*d))
        if a>=b:return
        x=np.arange(b-a)/rate
        env=(1-np.exp(-x/attack))*np.exp(-x/(tail*d))*np.minimum(1,(d-x)/.03)
        env=np.maximum(0,env)
        if bw:
            c=sosfilt(butter(2,[f,bw],btype='bandpass',fs=rate,output='sos'),rng.normal(size=len(x)))
            c/=np.std(c)*2.6
        else:
            c=np.sin(2*np.pi*np.cumsum(f if end is None else end+(f-end)*np.exp(-x/(.12*d)) + 0*x)/rate) if end else np.sin(2*np.pi*f*x)
        s=level*c*env
        if rev:s=s[::-1]
        m[a:b]+=s[:,None]*np.sqrt([1-p,1+p])
    def bell(t,f,v,d=.9,p=0):
        for i,k in enumerate([1,2.01,2.73,4.14,5.84]):
            add(t,d,v/(1+i)**1.35,f*k,.37/(1+.38*i),.004,p)
    def air(t,d,v,pan=0):
        for i,f in enumerate([100,640,3000]):add(t,d,v/(1+i*.7),f,.38,.012,pan,bw=f*3.1,rev=True)
    def strike(t,v,p=0):
        add(t,.38,.84*v,208,.26,.001,p,47)
        add(t,.22,.52*v,98,.24,.001,p,bw=540)
        add(t,.15,.57*v,1320,.18,.0005,p,bw=11500)
        add(t,.062,.28*v,820,.2,.0007,p,155)
        for i in range(7):
            add(t+rng.uniform(.015,.09),.095,.13*v,rng.uniform(200,1000),.18,.0006,rng.uniform(-.6,.6),bw=3300)
    if name in ('basic','cleave'):
        t=.34 if name=='basic' else .52
        air(.03,t-.017,.55,-.31)
        add(t-.2,.28,.18,1710,.25,.016,.3,260,rev=True)
        strike(t,.83,.21)
        bell(t,1174.66,.15,.55,.16)
        if name=='cleave':
            bell(.05,440,.21,.53,-.42)
            bell(t+.022,880,.22,.52,.52)
            add(t,.47,.42,275,.37,.02,.2,bw=2100)
    if name=='hit':
        strike(.01,.65,-.28)
        add(.01,.18,.35,300,.32,.01,-.14,80)
    if name=='shield':
        air(0,.39,.28)
        for j,k in enumerate([440,659.25,880,1108.7]):bell(.02+j*.052,k,.12,.59,j*.31-.5)
        strike(.4,.42)
        bell(.4,587.33,.23,.7,.1)
        bell(.42,1174.66,.12,.6,-.4)
    if name=='godfall':
        air(.04,.81,.39,-.27)
        for j,k in enumerate([146.83,220,293.66,440,587.33,880,1174.66]):
            bell(.028+j*.102,k,.135,.78,.45*(-1)**j)
        for j in [1,2,3]:
            add(.02,.84,.18/j,239*j,.74,.1,-.23,82*j,rev=True)
        air(.74,.218,.76,-.22)
        strike(.95,.94,-.32)
        bell(.951,587.33,.22,.92,-.42)
        add(.95,.55,.4,126,.36,.025,-.23,43)
        for j in range(6):
            add(.96+.049*j,.19,.3,100+j*69,.33,.017,j*.17-.48,bw=1500+j*300)
        air(1.02,.31,.36,.32)
        strike(1.32,1.14,.36)
        add(1.32,.68,.85,117,.37,.009,.14,36.7)
        add(1.32,.68,.65,73,.34,.018,.3,bw=365)
        add(1.32,.66,.42,490,.32,.036,.45,bw=5700)
        for i,k in enumerate([293.66,440,880,1174.66,1760]):
            bell(1.32+.04*i,k,.182,.7,.45*(-1)**i)
    if name in ('victory','summon'):
        t=.32 if name=='victory' else 1.26
        air(0,t,.32)
        if name=='summon':
            for j in range(10):
                bell(.01+j*.123,[293.66,440,587.33,880,1174.66][j%5],.09,.86,np.sin(j)*.57)
            add(0,t,.21,220,.61,.09,.2,55,rev=True)
        strike(t,.51)
        for j,k in enumerate([146.83,220,293.66,369.99,440,587.33,880,1174.66]):
            bell(t+.044*j,k,.19,1.4,.36*(-1)**j)
            add(t+.044*j,1.28,.086,k*1.004,.48,.12,.4*(-1)**j)
    for lag,gain in ((.049,.14),(.083,.11),(.131,.098),(.239,.066),(.36,.054)):
        n=round(lag*rate)
        m[n:]+=m[:-n,::-1]*gain
    n=round(rate*.055)
    m[-n:]*=np.linspace(1,0,n)[:,None]**1.4
    m=np.tanh(m*1.3)*.84
    print(name,len(m),np.amax(abs(m)),np.std(m))
    with wave.open(name+'.wav','wb') as w:
        w.setparams((2,2,rate,len(m),'NONE',''))
        w.writeframes((m*32767).astype('<i2').tobytes())
for n,d in zip('basic cleave hit shield godfall victory summon'.split(),[.7,1,.4,1,2,1.6,2.5]):cue(n,d)
