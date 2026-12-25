import numpy as np,wave,json
TM=json.load(open('audio/timing.json'));SR=44100;N=int(TM['dur']*SR);rng=np.random.default_rng(3)
def rd(n):
    w=wave.open(f'audio/{n}.wav');return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.
def add(o,y,t,g=1):
    i=int(t*SR);y=y[:max(0,N-i)];o[i:i+len(y)]+=y*g
def T(d):return np.arange(int(d*SR))/SR
def pluck(f,d=.35):
    t=T(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k))/k**1.3 for k in(1,2,3,4))*np.minimum(1,t/.003)
def whoosh(d,a=.5):
    x=np.cumsum(rng.normal(size=int(d*SR)));x-=np.convolve(x,np.ones(160)/160,'same');t=np.linspace(0,1,len(x));e=np.where(t<a,(t/a)**2,((1-t)/(1-a))**1.5);x*=e;return x/np.abs(x).max()
def plop(f0=170,d=.22):
    t=T(d);y=np.sin(2*np.pi*(f0*t+f0*.05*(1-np.exp(-t*40))))*np.exp(-t*20);n=rng.normal(size=len(t))*np.exp(-t*70)*.35;return y+n
def pop(f):
    t=T(.07);return np.sin(2*np.pi*(f*t+f*5*t*t))*np.exp(-t*50)
def boing():
    t=T(.55);return np.sin(2*np.pi*(260*t+28*np.sin(2*np.pi*7*t)/7*np.exp(-t*3)))*np.exp(-t*6)
def crash(d=.9):
    t=T(d);n=rng.normal(size=len(t));lo=np.convolve(n,np.ones(60)/60,'same')*6;return (lo*np.exp(-t*6)+n*.25*np.exp(-t*14)+1.4*np.sin(2*np.pi*(62*t-14*t*t))*np.exp(-t*7))*.5
def chomp():
    t=T(.09);n=rng.normal(size=len(t));n=np.convolve(n,np.ones(7)/7,'same');return n*np.exp(-t*45)*2+np.sin(2*np.pi*190*t)*np.exp(-t*60)*.6
def burp():
    t=T(.42);f=92-30*t/.42;ph=2*np.pi*np.cumsum(f)/SR;return np.tanh(3*np.sin(ph)+1.5*np.sin(2*ph))*(.6+.4*np.sin(2*np.pi*27*t))*np.sin(np.pi*np.linspace(0,1,len(t)))**.5
def propeller(d):
    t=T(d);return np.sin(2*np.pi*(150+40*np.exp(-((t-d*.5)/.5)**2))*t)*np.sin(np.pi*t/d)**2*(.7+.3*np.sin(2*np.pi*23*t))
def sting():
    return sum(np.pad(pluck(n(k),.7),(int(i*.05*SR),int((3-i)*.05*SR))) for i,k in enumerate((57,60,63,66)))
v=np.zeros(N);s=np.zeros(N);m=np.zeros(N);n=lambda k:440*2**((k-69)/12)
def norm(y,r=.13):return y*r/np.sqrt(np.mean(y[np.abs(y)>.02]**2))
for k,(at,_) in TM['lines'].items():add(v,norm(rd(k)),at)
G=TM;L={k:x[0] for k,x in TM['lines'].items()}
# music: bouncy plucks, a rising run for the tower, a pause for each punchline
beat=.21;pat=[(48,[64,67]),(0,[72]),(43,[64,67]),(0,[71]),(45,[64,69]),(0,[72]),(43,[62,67]),(0,[67])]
quiet=[(5.88,7.0),(G['house']+.22,G['house']+.55),(L['boybas']-.05,G['roof2']+.3),(L['mumhaay']-.1,G['shock2'])]
i=0
while i*beat<TM['dur']-.1:
    b,c=pat[i%8];x=i*beat;up=2 if G['house']<x<L['boybas'] else 5 if G['eat']<x<L['boykha'] else 0
    if not any(a<=x<b2 for a,b2 in quiet):
        if b:add(m,pluck(n(b+up),.4),x,.5)
        for k in c:add(m,pluck(n(k+up),.3),x,.22)
        if G['eat']<x<L['boykha']:
            add(m,pluck(n((b or 43)+12+up),.2),x+beat/2,.3)
    i+=1
for i,k in enumerate(range(60,90)):add(m,pluck(n(k),.2),5.95+i*.032,.32)
add(m,sting(),L['mumhaay']-.05,.55)
# effects
add(s,whoosh(.35,.7),1.13,.16);add(s,plop(),1.5,.5);add(s,boing(),3.8,.13)
cuts=[.6,1.36,2.22,4.76,5.92,G['house'],L['boybas']-.05,G['roof2'],L['mumbaat']-.05,G['scold2'],G['eat'],L['boykha']-.05,L['mumhaay']-.05,G['shock2'],G['loop']]
for c in cuts:add(s,whoosh(.26,.45),c-.07,.17)
for c in(.3,1.02,1.88,2.72,3.22,4.27,5.03,5.48,G['house']+.8,G['house']+1.35,G['house']+1.9,G['roof2']+.3,L['mumbaat']+.25,G['scold2']+.38,L['boykha']+.4,L['mumhaay']+.25,G['shock2']+.45):add(s,whoosh(.13),c-.03,.06)
u=np.linspace(0,1,32)**.65*.95
for i,x in enumerate(u):add(s,plop(150+i*13,.13),6.02+x,.24);add(s,pop(500+i*32),6.02+x,.1)
add(s,crash(.7),6.92,.3);add(s,crash(1.1),G['house']+.3,.42)
for i in range(26):add(s,plop(260+i*14,.1),G['house']+.45+i*.095,.1)
add(s,propeller(1.7),G['house']+1.3,.05);add(s,plop(320,.2),G['roof2']+.55,.45);add(s,boing(),G['roof2']+.58,.12)
q=G['eat']+.12
while q<L['boykha']-.2:add(s,chomp(),q,.24);q+=.126
for i in range(16):add(s,pop(1200-i*50),G['eat']+.15+i*.12,.05)
add(s,burp(),L['boykha']-.27,.16);add(s,boing(),L['mumhaay']-.02,.08)
for i in range(3):add(s,plop(170+i*30),G['loop']+.16+i*.2,.45)
env=np.convolve(np.abs(v),np.ones(4410)/4410,'same');duck=1-.55*np.clip(env/.05,0,1);sd=1-.35*np.clip(env/.05,0,1)
o=v+m*.26*duck+s*sd;o[-500:]*=np.linspace(1,0,500);o=np.tanh(o*1.3);o/=np.abs(o).max()*1.1
w=wave.open('audio/mix.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype(np.int16).tobytes())
