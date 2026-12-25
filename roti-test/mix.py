import numpy as np,wave
SR=44100;N=int(6.9333*SR);rng=np.random.default_rng(3)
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
v=np.zeros(N);s=np.zeros(N);m=np.zeros(N)
def norm(y,r=.13):return y*r/np.sqrt(np.mean(y[np.abs(y)>.02]**2))
add(v,norm(rd('m1')),0);add(v,norm(rd('b')),2.2333);add(v,norm(rd('m2')),4.8)
n=lambda k:440*2**((k-69)/12);beat=.21;pat=[(48,[64,67]),(0,[72]),(43,[64,67]),(0,[71]),(45,[64,69]),(0,[72]),(43,[62,67]),(0,[67])]
i=0
while i*beat<5.88:
    b,c=pat[i%8]
    if b:add(m,pluck(n(b),.4),i*beat,.5)
    for k in c:add(m,pluck(n(k+0),.3),i*beat,.22)
    i+=1
for i,k in enumerate(range(60,92)):add(m,pluck(n(k),.2),5.95+i*.032,.32)
add(s,whoosh(.35,.7),1.13,.16);add(s,plop(),1.5,.5);add(s,boing(),3.8,.13)
for c in(.6,1.36,2.22,4.76,5.92):add(s,whoosh(.26,.45),c-.07,.17)
for c in(.3,1.02,1.88,2.72,3.22,4.27,5.03,5.48):add(s,whoosh(.13),c-.03,.06)
u=np.linspace(0,1,34)**.62*.8
for i,x in enumerate(u):add(s,plop(150+i*13,.13),6.02+x,.24);add(s,pop(500+i*32),6.02+x,.1)
env=np.convolve(np.abs(v),np.ones(4410)/4410,'same');duck=1-.5*np.clip(env/.05,0,1)
o=v+m*.26*duck+s;o[-1200:]*=np.linspace(1,0,1200);o=np.tanh(o*1.3);o/=np.abs(o).max()*1.1
w=wave.open('audio/mix.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype(np.int16).tobytes())
