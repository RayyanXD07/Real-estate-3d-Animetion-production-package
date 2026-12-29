"""Voices + music + effects -> audio/mix.wav, then prints how loud the music sits against the voice.
Target taken from the channel's own videos: music about 8-9 dB under the voice while someone talks, 4-6 dB under in the gaps.
mix.py 1.35   the number is the level of the music. --stems also writes voices, music and effects alone."""
import os,json,math,wave,sys,subprocess,tempfile,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
TM=json.load(open('audio/timing.json'));SR=44100
DUR=TM['dur'];N=int(round(DUR*SR));C=TM['cuts'];L={k:v[0] for k,v in TM['lines'].items()};LD={k:v[1] for k,v in TM['lines'].items()};W=TM['words'];wd=lambda n,i:L[n]+W[n][i]
names=list(C);end={n:(C[names[i+1]] if i+1<len(names) else DUR) for i,n in enumerate(names)};rng=np.random.default_rng(7)
def rd(f):
    w=wave.open(f);y=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.;return y.reshape(-1,w.getnchannels()) if w.getnchannels()>1 else y
bp=lambda y,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),y,axis=0);hp=lambda y,a,o=2:sosfilt(butter(o,a,'high',fs=SR,output='sos'),y,axis=0);lp=lambda y,a,o=2:sosfilt(butter(o,a,'low',fs=SR,output='sos'),y,axis=0)
T=lambda d:np.arange(int(d*SR))/SR
def nm(y):return y/(np.abs(y).max()+1e-9)
V=np.zeros((N,2));S=np.zeros((N,2))
def put(o,y,t,g=1,pan=0):
    i=int(round(t*SR))
    if i<0:y=y[-i:];i=0
    y=y[:max(0,N-i)]*g;o[i:i+len(y),0]+=y*np.sqrt(.5*(1-pan))*1.414;o[i:i+len(y),1]+=y*np.sqrt(.5*(1+pan))*1.414
fx=lambda y,t,g=1,pan=0:put(S,y,t,g,pan)
# ---------- effects
def sweep(d,f0,f1,q=1.4,at=.6,curve=1.):    # moving-band noise: whoosh, wind, suction
    n=int(d*SR);x=rng.normal(size=n+2048);out=np.zeros(n);h=512;win=np.hanning(2*h)
    for i in range(0,n,h):
        k=(i/n)**curve;f=f0*(f1/f0)**k;fr=np.fft.rfftfreq(2*h,1/SR);seg=np.fft.rfft(x[i:i+2*h]*win)*np.exp(-.5*(np.log2((fr+1)/f)*q)**2);y=np.fft.irfft(seg);m=min(2*h,n-i);out[i:i+m]+=y[:m]
    t=np.linspace(0,1,n);e=np.where(t<at,(t/at)**1.6,((1-t)/(1-at))**1.4);return nm(out*e)
def thud(f=70,d=.4,c=.35):t=T(d);return nm(np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*30))/30*2))*np.exp(-t*11)+c*lp(rng.normal(size=len(t)),900)*np.exp(-t*38)*4)
def pop(f=600,d=.08):t=T(d);return np.sin(2*np.pi*(f*t+f*6*t*t))*np.exp(-t*42)
def ding(f=1320,d=.5):t=T(d);return nm(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+4*k))/k for k in(1,2.01,3.02)))
def boing(f=230,d=.5):t=T(d);return nm(np.sin(2*np.pi*(f*t+30*np.sin(2*np.pi*8*t)/8*np.exp(-t*4)+60*t*np.exp(-t*3)))*np.exp(-t*6.5))
def slide(f0,f1,d):t=T(d);p=2*np.pi*np.cumsum(f0*(f1/f0)**(t/d)*(1+.012*np.sin(2*np.pi*7*t)))/SR;return nm((np.sin(p)+.25*np.sin(2*p))*np.sin(np.pi*np.linspace(0,1,len(t)))**.35)
def knock(f=310):t=T(.13);return nm(np.sin(2*np.pi*f*t)*np.exp(-t*55)+.5*np.sin(2*np.pi*f*2.7*t)*np.exp(-t*90)+.25*rng.normal(size=len(t))*np.exp(-t*230))
def zap(d=.4):
    t=T(d);f=np.repeat(rng.uniform(70,190,int(d*90)+1),int(SR/90)+1)[:len(t)];p=np.cumsum(f)/SR;y=np.sign(np.sin(2*np.pi*p))*(rng.random(len(t))>.25)+.8*rng.normal(size=len(t))*(np.repeat(rng.random(int(d*60)+1)>.35,int(SR/60)+1)[:len(t)]);return nm(bp(y,500,7000)*np.exp(-t*2.2/d*.6))
def click(f=2600):t=T(.03);return nm(np.sin(2*np.pi*f*t)*np.exp(-t*220)+.6*rng.normal(size=len(t))*np.exp(-t*420))
def beep(f=1650,d=.075):t=T(d);return np.sin(2*np.pi*f*t)*np.minimum(1,np.minimum(t,d-t)/.004)
def slap():t=T(.22);return nm(bp(rng.normal(size=len(t)),500,4200)*np.exp(-t*55)+.8*np.sin(2*np.pi*120*t)*np.exp(-t*24))
def plop(f=240):t=T(.13);return nm(np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*34)+.2*lp(rng.normal(size=len(t)),1500)*np.exp(-t*60))
def growl(d=.7):t=T(d);f=68+16*np.sin(2*np.pi*3.1*t)+9*np.sin(2*np.pi*7.7*t);p=2*np.pi*np.cumsum(f)/SR;return nm(bp(np.tanh(4*np.sin(p))*(.55+.45*np.sin(2*np.pi*19*t+2*np.sin(2*np.pi*2*t))),110,900)*np.sin(np.pi*t/d)**.7)
def squeak():t=T(.16);return nm(np.sin(2*np.pi*np.cumsum(900+900*np.sin(np.pi*t/.16))/SR)*np.sin(np.pi*t/.16)**.6)
wh=lambda t,g=.3,d=.3,up=True,pan=0:fx(sweep(d,500 if up else 3200,3400 if up else 420,1.5,.6),t-d*.6,g,pan)
low=lambda t,g=.4:fx(lp(thud(66,.45,.12),260),t,g)      # only the deep part of a hit: safe on top of a word
hitf=lambda t,g=.5:(fx(thud(66,.45),t,g),fx(slap(),t,g*.35))
def suck(a,z,g=.4):d=z-a;fx(sweep(d,380,4200,1.6,.9,1.3),a,g);fx(nm(slide(160,980,d)*np.linspace(.1,1,int(d*SR))**2),a,g*.32)
def flutter(d,f0=11,f1=17):n=int(d*SR);t=T(d);p=2*np.pi*np.cumsum(np.linspace(f0,f1,n))/SR;return nm(bp(rng.normal(size=n),350,3200)*np.clip(np.sin(p),0,1)**1.5*np.linspace(1,.35,n))      # wings
def cloth(d=.3):t=T(d);return nm(bp(rng.normal(size=len(t)),700,5200)*np.sin(np.pi*np.linspace(0,1,len(t))**.6)*(1+.6*np.sin(2*np.pi*23*t)))
def wind(d):n=int(d*SR);x=lp(rng.normal(size=n),900);t=T(d);return nm(bp(x,180,900)*(.55+.45*np.sin(2*np.pi*.55*t+1))*(.8+.2*np.sin(2*np.pi*2.3*t)))
def servo(d=.4):t=T(d);return nm(np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(180,520,len(t)))/SR))*.5*np.sin(np.pi*t/d)**.5)
def bonk(f=520):t=T(.12);return nm(np.sin(2*np.pi*f*t)*np.exp(-t*60)+.7*np.sin(2*np.pi*f*2.31*t)*np.exp(-t*75)+.3*np.sin(2*np.pi*f*3.9*t)*np.exp(-t*110))      # hollow bone
def yap(f=520):t=T(.13);p=2*np.pi*np.cumsum(f+500*np.sin(np.pi*t/.13))/SR;return nm(np.tanh(2.5*np.sin(p)+.6*np.sin(2*p))*np.sin(np.pi*t/.13)**.5)
def tk(t,g=.2,hi=True):fx(knock(1250 if hi else 930),t,g)
ED=lambda n:L[n]+LD[n]
orbit=lambda a,z,g=.3:[fx(sweep(.42,500,3000,1.4,.55),a+(z-a)*k-.2,g,p) for k,p in((.12,-.7),(.42,.7),(.72,-.6),(.98,0))]
# ---- sounds made for this video
def saw(f):return 2*((np.cumsum(f)/SR)%1)-1
def tonk(f=640,d=.28):t=T(d);return nm(np.sin(2*np.pi*f*t)*np.exp(-t*15)+.7*np.sin(2*np.pi*f*1.74*t)*np.exp(-t*20)+.45*np.sin(2*np.pi*f*2.77*t)*np.exp(-t*28)+.2*rng.normal(size=len(t))*np.exp(-t*300))
def tock(hi):return nm(knock(1500 if hi else 1050))
def creak(d=.6,f0=90,f1=240):
    n=int(d*SR);k=np.linspace(0,1,n);f=(f0+(f1-f0)*k**1.6)*(1+.25*np.sin(2*np.pi*5*k*d)+.1*rng.normal(size=n).cumsum()/np.sqrt(n));y=saw(f)*(1+.6*np.sin(2*np.pi*37*k*d));return nm(bp(y,600,3600)*np.sin(np.pi*k)**.7)
def rubber(d=.4,f0=240,f1=760):
    n=int(d*SR);k=np.linspace(0,1,n);f=f0*(f1/f0)**k*(1+.03*np.sin(2*np.pi*34*k*d));return nm(bp(np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*(.6+.4*np.sin(2*np.pi*52*k*d)),300,3400)*np.sin(np.pi*k**1.4)**.6)
# ---- zombies: real groans and moans (audio/zombies, public domain), slower or faster, near or far, and piled up to a crowd
lev=lambda y:y/np.sqrt(np.mean(y[np.abs(y)>.03*np.abs(y).max()]**2)+1e-9)*.16
ZS=[nm(rd(f'audio/zombies/z{i:02d}.wav')) for i in range(1,25)];MO=[lev(rd(f'audio/zombies/m{i:02d}.wav')) for i in range(1,13)];CALM=[1,3,4,7,15,16,17,18,19,20,21,22,23];MAD=[2,5,6,8,9,10,12,13,14,15,18,20,21,24]
def z_(i,rate=1.,d=None):                           # growl number i. rate below 1: slower and deeper
    y=ZS[i-1];n=int(len(y)/rate);y=np.interp(np.arange(n)*rate,np.arange(len(y)),y)
    if d and n>d*SR:y=y[:int(d*SR)].copy();k=int(.08*SR);y[-k:]*=np.linspace(1,0,k)
    return y
def crowd(d,per=14,mix=.8,mad=0.,seed=0,echo=.3):   # per: voices per second. mix: how many of them moan like people, the others growl. Only growls would sound like an engine
    g=np.random.default_rng(seed);L=int((d+5)*SR);o=np.zeros((L,2));n=int(per*(d+1.5))
    for i in range(n):
        y=MO[int(g.integers(0,12))] if g.random()<mix else lev(ZS[int(g.choice(MAD if g.random()<mad else CALM))-1]);r=g.uniform(.8,1.12)+.1*mad;m=int(len(y)/r);y=np.interp(np.arange(m)*r,np.arange(len(y)),y)
        p=g.uniform(-.9,.9);v=g.uniform(.25,1)**1.3;y=lp(y,1500+5000*v);x=int(((i+g.random())/n*(d+1.5))*SR);y=y[:L-x];o[x:x+len(y),0]+=y*v*np.sqrt(.5*(1-p));o[x:x+len(y),1]+=y*v*np.sqrt(.5*(1+p))      # quiet ones are far away and dull
    e=o.copy()
    for dt,a in((.11,.55),(.19,.4),(.31,.28)):i=int(dt*SR);e[i:]+=echo*a*np.stack([lp(o[:,1-c],2400) for c in(0,1)],1)[:-i]      # the walls of the street
    e=e[int(1.4*SR):int(1.4*SR)+int(d*SR)];return np.tanh(1.3*e/np.abs(e).max())/np.tanh(1.3)
def st(y,t,g=1.):                                   # stereo effect
    i=int(round(t*SR));y=y[max(0,-i):];i=max(0,i);y=y[:max(0,N-i)];S[i:i+len(y)]+=y*g
def fade(y,a=.05,b=.05):
    i,j=int(a*SR),int(b*SR);y=y.copy();r=np.linspace(0,1,i);q=np.linspace(1,0,j);y[:i]*=r[:,None] if y.ndim>1 else r;y[-j:]*=q[:,None] if y.ndim>1 else q;return y
def fire(d):                                        # deep roar and small cracks
    n=int(d*SR);y=.5*lp(rng.normal(size=n),420)*(.7+.3*np.sin(2*np.pi*3.1*T(d)[:n]))
    for _ in range(int(20*d)):a=int(rng.random()*max(1,n-700));m=int(rng.uniform(80,600));y[a:a+m]+=rng.normal(size=m)*np.exp(-np.arange(m)/(m/5))*rng.uniform(.2,.9)
    return nm(y)
def siren(d):t=T(d);f=430+250*np.sin(2*np.pi*.32*t-.6);return nm(lp(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR)),1300))
def crack():                                        # a stiff neck turns
    n=int(.09*SR);y=np.zeros(n)
    for i in range(5):a=int(rng.uniform(0,.06)*SR);m=int(.012*SR);y[a:a+m]+=bp(rng.normal(size=m),900,5200)*np.exp(-np.arange(m)/90)*rng.uniform(.4,1)
    return nm(y)
def flap(d=.09,f=900):t=T(d);return nm(bp(rng.normal(size=len(t)),f*.5,f*3)*np.sin(np.pi*t/d)**1.2)      # an ear shoots up
def drip(f=700):t=T(.14);return np.sin(2*np.pi*(f*t+f*4.5*t*t))*np.exp(-t*36)*np.minimum(1,t/.002)
def wet():t=T(.16);return nm(bp(rng.normal(size=len(t)),300,2600)*np.exp(-t*26)*(1+.8*np.sin(2*np.pi*46*t)))
def sniff(d=.16):n=int(d*SR);t=T(d)[:n];return nm(bp(rng.normal(size=n),1000,4600)*np.sin(np.pi*t/d)**1.3*(1+.5*np.sin(2*np.pi*60*t)))
def echo(y,gap=.25,n=4,g=.5,f=2600):
    s=int(gap*SR);o=np.zeros((len(y)+n*s,2))
    for i in range(1,n+1):z=lp(y,f*.75**i)*g**i;p=.7*(-1)**i;o[i*s:i*s+len(y),0]+=z*np.sqrt(.5*(1-p))*1.4;o[i*s:i*s+len(y),1]+=z*np.sqrt(.5*(1+p))*1.4
    return o
def room(y,d=.35,g=.2,br=5200):n=int(d*SR);t=T(d)[:n];q=np.stack([lp(rng.normal(size=n),br)*np.exp(-t*7/d) for _ in(0,1)],1);q/=np.sqrt((q**2).sum(0))[None];o=np.zeros((len(y)+n-1,2));o[:len(y)]+=y[:,None];w=np.stack([fftconvolve(y,q[:,i]) for i in(0,1)],1);return o+g*w
# ---- episode 1
def pings(fs,d,k):t=T(d);return sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*k*(1+.35*i))/(1+.5*i) for i,f in enumerate(fs))
def pane(f=1.,d=.4):t=T(d);return nm(.9*np.sin(2*np.pi*88*f*t)*np.exp(-t*17)+.55*pings([410*f,1010*f,1730*f,2870*f],d,24)+.4*bp(rng.normal(size=len(t)),500,5000)*np.exp(-t*60))      # a body runs into a window
def crackle(d=.4,n=26,p=1.6):                       # glass cracks run through the pane
    y=np.zeros(int((d+.2)*SR))
    for i in range(n):
        a=int((rng.random()**p)*d*SR);m=int(rng.uniform(.01,.05)*SR);t=np.arange(m)/SR;q=(rng.normal(size=m)*np.exp(-t*420)+.7*np.sin(2*np.pi*rng.uniform(2600,8200)*t)*np.exp(-t*rng.uniform(90,220)))*rng.uniform(.25,1);y[a:a+m]+=q
    return nm(hp(y,1200))
def tinkle(d=.6,n=16):
    y=np.zeros(int((d+.35)*SR))
    for i in range(n):a=int(rng.random()*d*SR);t=T(.3);q=np.sin(2*np.pi*rng.uniform(2800,7600)*t)*np.exp(-t*rng.uniform(14,40))*rng.uniform(.2,1);y[a:a+len(q)]+=q
    return nm(y)
def rattle(d=.5,f=24):                              # loose planks
    y=np.zeros(int((d+.15)*SR));t=0.
    while t<d:q=knock(rng.uniform(170,330))*np.exp(-t*3.4/d)*rng.uniform(.5,1);a=int(t*SR);y[a:a+len(q)]+=q;t+=rng.uniform(.6,1.4)/f
    return nm(y)
def tin(d=.7):t=T(d);return nm(pings([172,391,655,1110,1690],d,9)+.6*bp(rng.normal(size=len(t)),700,6000)*np.exp(-t*50)+.5*np.sin(2*np.pi*70*t)*np.exp(-t*20))      # a chappal on a car roof
def wail(d,rate=4.,lo=720,hi=1480):t=T(d);k=np.abs(((t*rate)%1)*2-1);return nm(bp(np.tanh(2.2*np.sin(2*np.pi*np.cumsum(lo+(hi-lo)*(1-k))/SR)),500,4200))      # car alarm
def honk(d=.5):t=T(d);return nm(lp(sum(np.tanh(3*np.sin(2*np.pi*f*t)) for f in(392,494)),2600)*np.minimum(1,np.minimum(t,d-t)/.01))
def sigh(d=.5,f0=1700,f1=650):n=int(d*SR);k=np.linspace(0,1,n);return nm(sweep(d,f0,f1,1.1,.22)*(1+.15*np.sin(2*np.pi*31*k*d)))
def wood(f=150,d=.35):t=T(d);return nm(np.sin(2*np.pi*f*t)*np.exp(-t*26)+.6*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*38)+.35*np.sin(2*np.pi*f*4.1*t)*np.exp(-t*60)+.45*lp(rng.normal(size=len(t)),2600)*np.exp(-t*110))      # a fist on a door
def hall(y,t,g,d=.7,w=.35):st(room(y,d,w,3800),t,g)
def lock():y=np.zeros(int(.22*SR));[y.__setitem__(slice(a,a+len(q)),y[a:a+len(q)]+q*g) for a,q,g in((0,click(1900),.8),(int(.03*SR),knock(760),.5),(int(.09*SR),click(2700),.6),(int(.09*SR),pings([2100,3170],.1,40),.25))];return nm(y)
# ---- episode 2
def ringer(d,k0=0):                                 # the ring tone out of a small phone speaker. It is the theme of the music, and the phone buzzes with it
    TH=(81,77,74,80,81,77);n=int(d*SR);o=np.zeros(n+SR)
    for i in range(int(math.ceil(d/.125-1e-6))):
        k=(i+k0)%8
        if k>5:continue
        f=440*2**((TH[k]+12-69)/12);t=T(.42);q=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.01*f*t)*np.exp(-t*9)+.32*np.sin(2*np.pi*.5*f*t))*np.exp(-t*8.5)*np.minimum(1,t/.002);x=int(i*.125*SR);o[x:x+len(q)]+=q
    o=bp(np.tanh(1.5*o),650,5200)[:n];return nm(o)
def buzz(d,on=.5,gap=.25):                          # the phone trembles in his hand
    t=T(d);return nm(lp(saw(np.full(len(t),148.)),700)*(np.mod(t,on+gap)<on)*(.8+.2*np.sin(2*np.pi*31*t)))
def static(d,g=1.):                                 # the line between two phones
    n=int(d*SR);y=bp(rng.normal(size=n),900,3400)*(.55+.45*np.sin(2*np.pi*.9*T(d)[:n]+1));y=y/np.abs(y).max()*.35
    for _ in range(int(9*d)):x=int(rng.random()*max(1,n-300));m=int(rng.uniform(20,160));y[x:x+m]+=rng.normal(size=m)*rng.uniform(.2,.8)
    return y*g
def chhan(n=26,d=.42):                              # ghungroo: many tiny bells on one foot
    y=np.zeros(int((d+.5)*SR))
    for i in range(n):
        x=int((rng.random()**1.9)*d*SR);t=T(.4);f=rng.uniform(3300,7800);q=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.51*t)+.3*np.sin(2*np.pi*f*2.23*t))*np.exp(-t*rng.uniform(16,34))*rng.uniform(.35,1);y[x:x+len(q)]+=q
    return nm(hp(y,1800))
def scrape(d=.24,f=420):                            # a bolt slides: metal teeth on metal
    n=int(d*SR);k=np.linspace(0,1,n);c=np.cumsum(38+34*k)/SR;y=np.zeros(n+3000)
    for j in range(int(c[-1])):x=int(np.searchsorted(c,j));t=T(.05);q=(pings([f*2.1,f*4.7,f*7.9,f*11.3],.05,70)+.5*rng.normal(size=len(t))*np.exp(-t*160))*rng.uniform(.5,1);y[x:x+len(q)]+=q
    return nm(hp(y[:n+2200],500))
def breath(d=.5,inn=True,f=1500):n=int(d*SR);k=np.linspace(0,1,n);return nm(bp(rng.normal(size=n),f*.45,f*2.2)*np.sin(np.pi*k**(.7 if inn else 1.3))**1.4)
def shiver(d=.7,f=1700):n=int(d*SR);return nm(breath(d,True,f)*(.45+.55*np.abs(np.sin(2*np.pi*5.5*T(d)[:n]))))      # a frightened little breath
def tapclaw(f=2300):t=T(.06);return nm(np.sin(2*np.pi*f*t)*np.exp(-t*150)+.5*np.sin(2*np.pi*f*.43*t)*np.exp(-t*90)+.35*rng.normal(size=len(t))*np.exp(-t*380))
def swipe(d=.3):return nm(sweep(d,900,5200,1.2,.45)+.5*sweep(d,300,1900,1.4,.5))
def step(t,g=.5,pan=0,bell=True):hall(thud(84,.22,.7),t,g,.45,.2);bell and hall(chhan(16,.22),t+.01,g*.55,.5,.25)
def story():
    far=lambda a,z,g,c=900,m=0.,s=1:st(fade(np.stack([lp(y,c) for y in crowd(z-a+.1,9,.8,m,seed=s).T],1),.08,.08),a-.04,g)
    behind=lambda a,z,g,c=1300,m=.3,q=40:st(fade(np.stack([lp(y,c) for y in crowd(z-a+.1,13,.6,m,seed=q).T],1),.05,.08),a-.03,g)
    # 1 the phone rings in his hand
    s=0.;z=C['saath'];A=wd('call',2);H=wd('call',3);K=wd('call',6);fx(ringer(z-.1),0,.34,.15);fx(buzz(z-.12),0,.2,.15);far(s,z,.12,700,0,3);wh(A+.02,.3,.26);low(A,.5);wh(H+.06,.3,.3,True,-.4);low(K,.55);fx(shiver(.4),0.,.16,.1)
    E=ED('call');fx(creak(max(.3,z-E+.1),46,120),E-.12,.34,.5);fx(thud(44,.7,.35),E+.02,.6);fx(click(1700),z-.1,.4);fx(tonk(980,.09),z-.09,.22)
    # 2 the line is open
    s=C['saath'];z=C['hand'];fx(fade(static(z-s-.05),.03,.06),s+.02,.16,.3);far(s,z,.07,520,0,8);fx(breath(.6,True,900),s+.3,.13,-.5);fx(breath(.7,False,700),s+1.05,.13,-.5)
    # 3 NOT ME. Her eyes
    x=wd('saath',7);E=ED('saath');low(x,.7);fx(sweep(.4,260,2600,1.3,.9,1.2),x-.38,.3);wh(x+.08,.3,.24);fx(thud(40,1.0,.35),E-.02,.7);fx(wet(),x+.05,.3,-.4);fx(wet()[::-1],x+.12,.2,-.3);fx(shiver(.5),min(E+.1,z-.4),.3,.2)
    # 4 fingers walk up his back
    s=C['hand'];z=C['sunti']
    for i in range(4):fx(tapclaw(1700+260*i),s+.04+i*.1,.42,-.45+.08*i);fx(crack(),s+.06+i*.1,.2,-.4)
    fx(slap(),s+.46,.3,-.2);fx(thud(80,.3,.5),s+.46,.55,-.2);fx(cloth(.2),s+.42,.24,-.3);[fx(crack(),s+.56+.09*i,.42,-.4) for i in range(4)];fx(fade(lp(z_(17,1.25,z-s-.8),1500),.3,.1),s+.75,.26,-.4);far(s,z,.07,520,0,9)
    # 5 his hand in front of her eyes
    s=C['sunti'];z=C['ear'];fx(fade(static(ED('sunti')-s),.03,.05),s,.14,-.4);behind(s,z,.16,800,0,42)
    for i in range(6):fx(sweep(.18,600,1900,1.5,.5),s+.24+i*.242,.17,-.1+.2*(-1)**i)
    # 6 ears
    s=C['ear'];z=C['lamp'];x=wd('sunti',5);E=ED('sunti')
    for o,p in((0,-.35),(.16,.4)):fx(flap(.13,620),x+o,.62,p);fx(creak(.22,120,330),x+o-.02,.36,p);fx(thud(60,.35,.4),x+o,.55,p);fx(crack(),x+o+.05,.4,p)
    wh(x+.03,.34,.24);behind(s,z,.18,900,.2,43);fx(fade(lp(z_(19,1.1,.7),1700),.1,.1),E-.1,.34,.2);fx(shiver(.4),E+.02,.24,-.4)
    # 7 the flame coughs and dies
    s=C['lamp'];z=C['dark']
    for o,d,g in((.1,.08,.5),(.3,.07,.55),(.5,.22,.9)):fx(nm(bp(rng.normal(size=int(d*SR)),260,2600)*np.exp(-T(d)[:int(d*SR)]*14/d*.4)),s+o-.01,.4*g,.3)
    fx(flutter(.5,15,24),s,.2,.3);fx(sigh(.5,1500,300),s+.5,.42,.3);fx(thud(42,.9,.35),s+.5,.75);step(s+.28,.34);step(s+.72,.4);behind(s,z,.1,560,0,44)
    # 8 four flashes. Each time a step nearer. Anklets
    s=C['dark'];z=C['foot'];behind(s,z,.08,480,0,45)
    for i,o in enumerate((.25,1.0,1.75,2.5)):
        if s+o>=z-.05:continue
        t=s+o;fx(crackle(.16,26,1.),t,.3+.05*i,.3);fx(zap(.17),t,.22+.05*i,.2);fx(thud(50,.5,.4),t,.5+.08*i);t+.36<z and step(t+.34,.28+.12*i);t+.62<z and step(t+.6,.3+.13*i)
    for o in(.1,.75,1.5,2.2):fx(shiver(.34,1900),s+o,.17,.25)
    # 9 chhan
    s=C['foot'];z=C['near'];t=s+.24;hall(thud(58,.5,.8),t,1.05,.8,.35);hall(chhan(44,.36),t+.01,.95,.9,.4);fx(creak(.3,60,100),t+.1,.2)
    # 10 she listens
    s=C['near'];z=C['drop'];fx(breath(.42,True,1100),s+.12,.34,-.55);fx(breath(.42,True,1250),s+.68,.4,-.5);[fx(flap(.05,1100),s+o,.22,-.4) for o in(.4,.48,.95)];fx(drip(420)[:int(.05*SR)],s+.42,.12,.3)
    # 11 a drop falls through the silence
    s=C['drop'];fx(slide(2300,1150,.46)*np.linspace(.2,1,int(.46*SR)),s+.02,.05)
    # 12 TIP
    s=C['tip'];z=C['mil'];t=s;hall(nm(drip(820)),t,1.0,1.1,.5);fx(echo(nm(drip(820)),.14,4,.5).mean(1),t,.35);x=s+.36
    fx(flap(.12,640),x,.7,-.3);fx(flap(.08,900),x+.1,.5,-.3);[fx(crack(),x+.12+.07*i,.5,-.3) for i in range(4)];fx(fade(z_(20,.8,z-x+.04),.25,.02),x,.6,-.3)
    # 13 found
    s=C['mil'];z=C['bang'];fx(z_(15,.9,z-s),s,.5,-.25);fx(z_(12,.78,z-s-.02),s+.02,.38,.3);fx(thud(42,1.0,.5),s,.85);[fx(swipe(.26),s+.03+.13*i,.42,.6*(-1)**i) for i in range(2)];E=ED('milg');fx(z_(18,1.05,max(.2,z-E)),E-.02,.75);fx(swipe(.34),z-.3,.6);fx(shiver(.3),s+.02,.2,.5)
    # 14 bang, bang, bang
    s=C['bang'];z=C['snap']
    for i,o in enumerate((0,.25,.5)):hall(wood(118+7*i,.5),s+o,1.5+.1*i,.8,.4);fx(thud(62,.45,.5),s+o,1.15);fx(rattle(.22,30),s+o+.01,.5,.25);fx(lp(lock(),2600),s+o+.03,.3,.2)
    [fx(crack(),s+.05+.04*i,.5,-.3) for i in range(4)]
    # 15 claws one inch from his nose, the handle moves, she walks away
    s=C['snap'];z=C['listen'];fx(fade(lp(z_(22,.9,1.2),1500),.1,.3),s,.24,-.3)
    for o in(.1,.52,.94):fx(lock(),s+o,.3,.3)
    fx(tapclaw(2500),s+.05,.3,-.1);fx(tapclaw(2900),s+.16,.24,.0);fx(shiver(.5,1800),s+.0,.22,.25);E=wd('bahar',2)+.3;[step(q,.42-.04*i) for i,q in enumerate(np.arange(E,z-.05,.33))]
    # 16 on tiptoe. Wood creaks, a clock ticks
    s=C['listen'];z=C['bolt'];behind(s,z,.06,460,0,46);[fx(thud(120,.08,.5),s+.05+.26*i,.2,.4) for i in range(4)];fx(creak(.34,66,120),s+.3,.2,.4);fx(creak(.3,80,150),s+.86,.16,.3);fx(tapclaw(1500),s+.1,.3,-.3);fx(tapclaw(1400),s+.18,.26,-.3);fx(breath(.6,True,900),s+.5,.24,-.5);fx(shiver(.3,2000),s+.95,.16,.4)
    # 17 krrrk
    s=C['bolt'];z=C['look']
    for i,(o,d) in enumerate(((.12,.2),(.5,.22),(.86,.24))):hall(scrape(d,400+40*i),s+o,.85+.1*i,.4,.25);fx(tonk(760+60*i,.1),s+o+d-.02,.3);fx(flap(.06,900),s+o+d+.05,.3,-.5);fx(crack(),s+o+d+.08,.25,-.5)
    # 18 she looks down
    s=C['look'];z=C['out'];[fx(crack(),s+.03+.08*i,.6,-.2) for i in range(5)];fx(fade(z_(20,.84,z-s+.03),.3,.01),s,.62,-.2);hall(lock(),s+.55,.8,.3,.2);fx(tonk(620,.16),s+.56,.4)
    # 19 out
    s=C['out'];z=C['hug'];hall(wood(96,.5),s,1.15,.7,.4);fx(thud(48,.8,.5),s,.95);fx(sweep(.4,300,4200,1.2,.35),s-.02,.6);fx(rattle(.4,34),s+.02,.5);fx(cloth(.3),s+.16,.55,.3);wh(s+.36,.5,.34,True,.4);[fx(swipe(.26),s+.36+.08*i,.75,.5*(-1)**i) for i in range(2)];fx(rattle(.24,30),s+.52,.55,-.2);fx(z_(21,1.05,.62),s+.3,.7,-.4)
    t=s+.93;hall(wood(84,.6),t,1.3,.9,.5);fx(thud(46,.9,.5),t,1.0);hall(lock(),t+.05,.5);fx(rattle(.24,26),t+.02,.4)
    # 20 behind the shut door it goes on, dull and far. Here it is warm
    s=C['hug'];z=C['again'];[fx(lp(thud(70,.35,.5),420),s+.16+.42*i,.42*(.8**i),-.5) for i in range(5)];fx(lp(z_(18,.9,1.2),500),s+.2,.16,-.5);fx(cloth(.36),s+.02,.34,.2);fx(shiver(.7,1500),s+.02,.22,.3);fx(breath(.6,False,1300),z-.62,.2,.3)
    # 21 the phone
    s=C['again'];z=C['dmat'];d=L['dmat']-s-.04;fx(ringer(d),s,.5,.25);fx(buzz(d),s,.34,.25);fx(click(1700),s+d,.4,.2);fx(tonk(980,.09),s+d+.01,.22,.2);low(s+.5,.6);fx(shiver(.36),s+.5,.3,.3)
    # 22 do NOT open
    s=C['dmat'];z=C['quiz'];x=wd('dmat',2);E=ED('dmat');fx(fade(static(z-s),.03,.05),s,.16,.25);low(x,.7);fx(sweep(.4,260,2400,1.3,.9,1.2),x-.4,.26)
    for o,p in((.02,-.5),(.19,.2)):fx(flap(.13,620),x+o,.56,p);fx(creak(.24,110,300),x+o-.02,.34,p);fx(crack(),x+o+.05,.34,p)
    [fx(tapclaw(1700+200*i),wd('dmat',1)+.1+.1*i,.26,.4) for i in range(4)];fx(shiver(.4,1900),s+.62,.2,.3)
    # 23 her neck, all the way round. And the phone rings again
    s=C['quiz'];z=DUR;[fx(crack(),s+.1+.045*i,.75,-.35) for i in range(15)];fx(creak(.7,40,130),s+.08,.42,-.35);fx(fade(lp(z_(17,.8,1.3),1700),.2,.1),s+.1,.4,-.35);fx(thud(44,.8,.4),s+.76,.75);fx(tapclaw(900),s+.07,.32,-.4);fx(tapclaw(760),s+.31,.32,.4)
    n=5;fx(ringer(n*.125,-n%8),z-n*.125,.42,.15);fx(buzz(n*.125),z-n*.125,.28,.15)
    # back at the start: for half a second something growls quietly behind him, then she closes her eyes (the random generator is put back, so the noise of all other sounds stays the same)
    keep=rng.bit_generator.state;fx(fade(lp(z_(16,.62,.56),620),.012,.14),0.,.5,-.45);fx(fade(lp(sweep(.24,700,170,1.2,.25),1200),.03,.09),.4,.1,-.45);rng.bit_generator.state=keep
steps=lambda a,z,d:[a+i*d for i in range(int((z-a)/d+1e-6)+1) if a+i*d<z-1e-3]
story()
# soft air on the steps of the camera
for t,g in((wd('call',6)+.5,.2),(C['saath']+.55,.15),(wd('saath',3)+.02,.15),(wd('saath',7)+.46,.2),(wd('kya',2)+.04,.15),(wd('sunti',1)+.04,.13),(wd('sunti',4)+.04,.13),(wd('bahar',2)+.04,.15),(C['dmat']+.52,.13),(wd('dmat',1)+.04,.15),(wd('dmat',2)+.86,.15),(C['quiz']+.56,.18)):wh(t,g,.24)
# ---------- voices: all lines equally loud, clear and close. 
LOWF,LOWG=float(os.environ.get('LOWF','1500')),float(os.environ.get('LOWG','.8'))
def putv(y,t):
    i=int(round(t*SR));y=y[:max(0,N-i)];V[i:i+len(y)]+=y
def under(y,semi):                                  # the same line, deeper, at the same speed: something else speaks with her
    r=2**(semi/12);a,b=tempfile.mktemp('.wav'),tempfile.mktemp('.wav');w=wave.open(a,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-af',f'asetrate={round(SR*r)},aresample={SR},atempo={1/r:.5f}','-ac','1','-c:a','pcm_s16le',b],check=True);z=rd(b);os.remove(a);os.remove(b);return np.pad(z,(0,max(0,len(y)-len(z))))[:len(y)]
for k,t in L.items():
    y=rd(f'audio/{k}.wav');y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.62,1.25)**.55
    d=y;y=y+.34*bp(y,2200,5200,1);o=np.stack([y,y],1)
    if k in('saath','sunti','dmat'):q=bp(d+.5*bp(d,1500,3600,1),330,4300,2);q=np.tanh(2.2*q/.3)*.3/1.9;q=q*(.135/np.sqrt(np.mean(q[np.abs(q)>.02]**2)));q=.84*q+.16*y;o=np.stack([q*(.9 if k!='sunti' else 1.),q*(1. if k!='sunti' else .9)],1)*1.16      # out of the phone
    if k in('call',):o=room(y,.28,.06)
    if k=='kya':o=room(y,.3,.05)
    if k=='kahan':q=y+.24*lp(under(d,-6),1800);o=room(q,.7,.2,3600)
    if k=='milg':o=room(y+.3*lp(under(d,-5),900),.3,.06)*1.22
    if k=='aagayi':o=room(y,.5,.12,4200)
    if k=='bahar':o=room(.62*y+.8*lp(y,1900,1)+.4*bp(y,320,900,1),.55,.24,2400)*.72      # she stands behind the door
    putv(o,t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(ring=4,saath=2,nahi=5,hand=3,sunti=2.5,ear=4,lamp=1.5,dark=3,foot=0,near=-5,drop=-12,tip=2.5,mil=7.5,bang=5.5,snap=2.5,listen=-1.5,bolt=1.5,look=4.5,out=6.5,hug=4,again=4.5,dmat=3.5,quiz=5);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
for n in names:
    a,z=int(C[n]*SR),min(N,int(end[n]*SR))
    if TG.get(n,0) is None:gain[a:z-int(.03*SR)]=0;continue       # dead silence
    gain[a-int(.03*SR) if a and TG.get(names[names.index(n)-1],0) is None else a:z]=.05*10**(TG.get(n,0)/20)/max(rms(MB[a:z]),1e-4)
k=int(.02*SR);gain=np.convolve(np.pad(gain,k,'edge'),np.ones(2*k+1)/(2*k+1),'valid');gain=np.minimum(gain,8);M*=gain[:,None]
ev=np.convolve(np.abs(V.mean(1)),np.ones(3528)/3528,'same');talk=np.clip(ev/.045,0,1);sm=np.convolve(np.pad(talk,(2205,2205),'edge'),np.ones(4411)/4411,'valid')
MG=float(sys.argv[1]) if len(sys.argv)>1 else 1.;M*=(MG*(1-.2*sm))[:,None];S*=(.86*(1-.2*sm))[:,None]
# word guard: while a word is said, music and effects are held a set distance (dB) under the voice in every pitch range, and only there. Between words they come straight back.
from scipy.signal import stft,istft
from scipy.ndimage import maximum_filter1d,uniform_filter1d
G=dict(nperseg=2048,noverlap=1536,fs=SR);sp=lambda y:stft(y.T,**G)[2];SAY=np.zeros(N)
for k,t in L.items():
    i=int(t*SR);SAY[max(0,i-int(.03*SR)):i+int((LD[k]+.02)*SR)]=1
Fv,Fm,Fs=sp(V),sp(M),sp(S);fq=np.fft.rfftfreq(2048,1/SR);nf=Fv.shape[-1];say=np.interp(np.arange(nf)*512,np.arange(N),SAY);vt=np.sqrt((np.abs(Fv)**2).sum(1).mean(0));say=uniform_filter1d(say*maximum_filter1d((vt>.035*vt.max()).astype(float),21),7)      # stays down through the tiny stop before a p or b, opens again in real pauses
ED=[(120,350,5),(350,900,9),(900,2000,13),(2000,3800,13),(3800,8000,11)];ctr=[];gs=[]
for lo,hi,x in ED:
    sel=(fq>=lo)&(fq<hi);e=lambda F:np.sqrt((np.abs(F[:,sel])**2).mean((0,1)));ve=uniform_filter1d(maximum_filter1d(e(Fv),13),7);be=uniform_filter1d(maximum_filter1d(e(Fm+Fs),5),5);g=np.clip(ve*10**(-x/20)/np.maximum(be,1e-9),.12,1);gs.append(1-say*(1-g));ctr.append(np.sqrt(lo*hi))
gf=np.exp(np.array([np.interp(np.log(np.maximum(fq,20)),np.log(ctr),np.log(c)) for c in np.array(gs).T])).T;
# hissing sounds (s, ch, f, sh): a hi-hat on top turns "sach" into "stach", so the top end clears for that instant
ee=lambda a,b:np.sqrt((np.abs(Fv[:,(fq>=a)&(fq<b)])**2).mean((0,1)));hs,vo=ee(3500,9500),ee(200,1000);his=((hs>.32*vo)&(hs>.12*hs.max())&(say>.3)).astype(float);his=uniform_filter1d(maximum_filter1d(his,9),5);gf=gf*(1-np.clip((np.log2(np.maximum(fq,20)/1800)),0,1)[:,None]*.78*his[None])
bk=lambda F:istft(F*gf[None],**G)[1].T[:N]
M=bk(Fm);S=bk(Fs)
# lines that need even more room, the hook first of all: every word has to be clear. name=(music, effects)
ROOM=dict(call=(.5,.3),saath=(.62,.55),kya=(.7,.55),sunti=(.62,.55),kahan=(.62,.5),milg=(.62,.55),bahar=(.5,.4),aagayi=(.7,.55),dmat=(.6,.5))
talks=uniform_filter1d(maximum_filter1d((np.abs(V).max(1)>.02).astype(float),int(.05*SR)),int(.024*SR))      # only while a word is really heard: in the pauses the music is back at once
for k,(gm,ge) in ROOM.items():
    z=np.zeros(N);z[max(0,int((L[k]-.05)*SR)):int((L[k]+LD[k]+.01)*SR)]=1;z=(z*talks)[:,None];M*=1-z*(1-gm);S*=1-z*(1-ge)
# words that start with p or k need a tiny quiet moment, or "paise" is heard as "baise"
HB=float(os.environ.get('HB','.3'));pw=np.ones(N)
for k,q in dict(call=[0,1,2,3,4,6],saath=[0],sunti=[0,1],aagayi=[0],kya=[0],kahan=[2],bahar=[2],dmat=[3]).items():
    if k not in L:continue
    for i in q:x=wd(k,i);pw[max(0,int((x-.08)*SR)):int((x+.05)*SR)]=.08;c=int((x-.004)*SR);z=c+int(.045*SR);V[c:z]+=.35*bp(V[c-900:z+900],1400,7000,1)[900:900+z-c]*np.hanning(z-c)[:,None]
pw=np.convolve(np.pad(pw,440,'edge'),np.ones(881)/881,'valid')[:,None];deep=lambda y:sosfiltfilt(butter(3,420,'low',fs=SR,output='sos'),y,axis=0)
for Y in(M,S):q=deep(Y);Y[:]=q*pw+(Y-q)*(HB+(1-HB)*pw)       # the deep part goes away (it makes a p sound like a b), the bright part only steps back, so nobody hears a hole
print('hissing sounds cleared at',[round(float(i*512/SR),2) for i in np.flatnonzero(np.diff((his>.5).astype(int))==1)]);print('word guard, average dip while talking (dB):',[round(float(20*np.log10(g[say>.5]).mean()),1) for g in gs])
f=int(.006*SR);mx=V+M+S;mx[-f:]*=np.linspace(1,0,f)[:,None];mx=np.tanh(mx*1.55)/1.55;mx/=np.abs(mx).max()*1.06
def out(n,y):w=wave.open(f'audio/{n}.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
out('mix',mx)
if '--stems' in sys.argv:[out('_'+n,y) for n,y in(('v',V),('m',M),('s',S))]
db=lambda x:20*np.log10(x+1e-9);on_=ev>.02;act=np.ones(N,bool);ph=lambda y:sosfiltfilt(butter(3,400,'high',fs=SR,output='sos'),y.mean(1));v,m_=V.mean(1),M.mean(1);vp,mp=ph(V),ph(M);vl=rms(v[on_]);vlp=rms(vp[on_])
print(f"music vs voice   while talking {db(rms(m_[on_&act]))-db(vl):.1f} dB   in gaps {db(rms(m_[~on_&act]))-db(vl):.1f} dB   phone band: talking {db(rms(mp[on_&act]))-db(vlp):.1f}  gaps {db(rms(mp[~on_&act]))-db(vlp):.1f}   effects while talking {db(rms(S.mean(1)[on_]))-db(vl):.1f}")
