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
def st(y,t,g=1.):                                   # stereo effect
    i=int(round(t*SR));y=y[max(0,-i):];i=max(0,i);y=y[:max(0,N-i)];S[i:i+len(y)]+=y*g
def fade(y,a=.05,b=.05):
    i,j=min(int(a*SR),len(y)//2),min(int(b*SR),len(y)//2);y=y.copy();r=np.linspace(0,1,i);q=np.linspace(1,0,j);y[:i]*=r[:,None] if y.ndim>1 else r;y[-j:]*=q[:,None] if y.ndim>1 else q;return y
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
# ---- the bigger story
def shh(d=.6):                                      # a finger on her lips: a long, sharp sh
    n=int(d*SR);k=np.linspace(0,1,n);y=bp(rng.normal(size=n),2300,6400,3)+.5*bp(rng.normal(size=n),1500,3200);return nm(y*np.minimum(1,k/.07)*np.clip((1-k)/.34,0,1)**.8*(.86+.14*np.sin(2*np.pi*9*k*d)))
def heli(d,f=12.5,a=1.,z_=1.):                      # rotor blades of a helicopter, far or near
    n=int(d*SR);t=T(d)[:n];p=np.mod(t*f,1);y=lp(rng.normal(size=n),520)*np.exp(-p*7)*2.2+.7*np.sin(2*np.pi*58*t)*np.exp(-p*6)+.22*bp(rng.normal(size=n),900,3200)*np.exp(-p*11);return nm(y)*np.linspace(a,z_,n)
def boom(d=1.4):t=T(d);return nm(np.sin(2*np.pi*(46*t+22*(1-np.exp(-t*9))/9))*np.exp(-t*3.4)+.8*lp(rng.normal(size=len(t)),520)*np.exp(-t*4.5)+.3*bp(rng.normal(size=len(t)),500,2600)*np.exp(-t*13))      # an explosion some streets away
def burstg():                                       # a whole window bursts and falls to the floor
    d=1.3;y=np.zeros(int((d+.4)*SR));q=bp(rng.normal(size=int(.3*SR)),900,9000)*np.exp(-T(.3)*15);y[:len(q)]+=q*1.1;c=crackle(.2,40,2.2);y[:len(c)]+=c*.9
    for o,g,k in((.05,.75,30),(.22,.6,24),(.45,.42,18)):q=tinkle(.5,k);a=int(o*SR);y[a:a+len(q)]+=q*g
    return nm(y)
def iron(f=92,d=1.1):t=T(d);return nm(pings([f,f*2.32,f*3.9,f*5.7,f*8.3,f*11.9],d,5.5)+.8*np.sin(2*np.pi*f*.55*t)*np.exp(-t*9)+.5*bp(rng.normal(size=len(t)),400,4200)*np.exp(-t*46))      # an iron door
def bulb():t=T(.3);return nm(bp(rng.normal(size=len(t)),1200,9000)*np.exp(-t*70)+.6*np.sin(2*np.pi*(900*t-900*t*t))*np.exp(-t*60)+.35*tinkle(.12,8)[:len(t)])
def flames(d,g0=1.,g1=1.):return fire(d)*np.linspace(g0,g1,int(d*SR))
def lowband(y,f):return np.stack([lp(q,f) for q in np.asarray(y).T],1)
def stampede(d,n=9,seed=3):                         # hundreds of feet on a road
    g=np.random.default_rng(seed);o=np.zeros((int((d+.4)*SR),2));t=0.
    while t<d:
        q=lp(thud(g.uniform(58,96),.16,.9),g.uniform(500,1500))*g.uniform(.25,1);a=int(t*SR);p=g.uniform(-.9,.9);o[a:a+len(q),0]+=q*np.sqrt(.5*(1-p));o[a:a+len(q),1]+=q*np.sqrt(.5*(1+p));t+=g.exponential(1/n)
    return (o/np.abs(o).max())[:int(d*SR)]
def many(names_,d,n,seed=5,lo=.93,hi=1.05,br=2600):  # her own words out of many mouths: the zombies say what they heard
    g=np.random.default_rng(seed);o=np.zeros((int((d+3)*SR),2));Q=[rd(f'audio/{k}.wav') for k in names_]
    for i in range(n):
        y=Q[i%len(Q)];r=g.uniform(lo,hi);m=int(len(y)/r);y=lp(np.interp(np.arange(m)*r,np.arange(len(y)),y),g.uniform(.6,1.2)*br);v=g.uniform(.4,1);p=g.uniform(-.9,.9);a=int(d*(i+g.random())/n*SR);o[a:a+len(y),0]+=y*v*np.sqrt(.5*(1-p));o[a:a+len(y),1]+=y*v*np.sqrt(.5*(1+p))
    e=o.copy()
    for dt,k in((.09,.5),(.17,.35)):q=int(dt*SR);e[q:]+=k*o[:-q,::-1]
    e=e[:int(d*SR)];return e/np.abs(e).max()
def quiet(f):                                       # the random generator is put back afterwards, so all later noises stay as they are
    k=rng.bit_generator.state;f();rng.bit_generator.state=k
# ---- a real recording of the wind (audio/world, public domain)
def ro(n):y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'audio/world/{n}.ogg','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout,np.int16)/32768.;return nm(y)
WO={'wind':ro('wind')}
def w_(n,rate=1.,a=0.,d=None):                      # a piece of a recording. rate below 1: slower and deeper
    y=WO[n][int(a*SR):];m=int(len(y)/rate);m=min(m,int(d*SR)) if d else m;return nm(np.interp(np.arange(m)*rate,np.arange(len(y)),y))
def bed(n,d,rate=1.,a=0.,f=None,g0=1.,g1=1.):y=w_(n,rate,a,d);y=lp(y,f) if f else y;return fade(nm(y)*np.linspace(g0,g1,len(y)),.03,.05)
def city(y,f=2200):                                 # far away between the houses: dull, with a long echo
    n=int(1.1*SR);t=T(1.1)[:n];q=np.stack([lp(rng.normal(size=n),f)*np.exp(-t*3.6) for _ in(0,1)],1);q/=np.sqrt((q**2).sum(0))[None];z=lp(y,f);w=np.stack([fftconvolve(z,q[:,i]) for i in(0,1)],1)[:len(y)];o=.45*z[:,None]+.6*w;return o/np.abs(o).max()
def power(d=1.1):n=int(d*SR);k=np.linspace(0,1,n);f=620*(38/620)**(k**.6);p=np.cumsum(f)/SR;return nm(lp(np.sign(np.sin(2*np.pi*p))*.6+np.sin(2*np.pi*p),2600)*(1-k)**.8)      # a big machine loses its power
def powerup(d=.9):n=int(d*SR);k=np.linspace(0,1,n);f=60*(1500/60)**(k**1.3);p=np.cumsum(f)/SR;return nm(lp(saw(f)*.5+np.sin(2*np.pi*p),4200)*k**.7*np.clip((1-k)/.06,0,1))
def switch(n=26,d=1.):                             # hundreds of screens click off, near ones first
    y=np.zeros(int((d+.1)*SR))
    for i in range(n):a=int((rng.random()**1.5)*d*SR);q=click(rng.uniform(1500,3600))*rng.uniform(.3,1)*(1-.6*a/(d*SR));y[a:a+len(q)]+=q
    return nm(y)
def paper():t=T(.09);return nm(bp(rng.normal(size=len(t)),900,6500)*np.sin(np.pi*t/.09)**.6*(1+.5*np.sin(2*np.pi*70*t)))
def ding2(f=1500):return nm(np.pad(ding(f,.22),(0,int(.1*SR)))+np.pad(ding(f*1.335,.22),(int(.1*SR),0)))
def wrong():t=T(.42);return nm(lp(np.sign(np.sin(2*np.pi*148*t))+np.sign(np.sin(2*np.pi*157*t)),1900)*((t<.15)|(t>.2))*np.minimum(1,(.42-t)/.02))
def snore(d=.9):n=int(d*SR);k=np.linspace(0,1,n);return nm(bp(rng.normal(size=n),180,900)*(.4+.6*np.sin(2*np.pi*27*k*d)**2)*np.sin(np.pi*k)**1.2+.35*np.sin(2*np.pi*np.cumsum(520+260*k)/SR)*np.clip((k-.55)/.2,0,1)*np.clip((1-k)/.2,0,1))
def drone(d,a=1.,z_=1.):t=T(d);f=196+14*np.sin(2*np.pi*.9*t);return nm(lp(sum(saw(f*m) for m in(1,1.012,1.507)),1700))*np.linspace(a,z_,len(t))      # four small rotors
def horn(f=392,d=.3):t=T(d);return nm(lp(np.tanh(3*np.sin(2*np.pi*f*t))+np.tanh(3*np.sin(2*np.pi*f*1.26*t)),2500)*np.minimum(1,np.minimum(t,d-t)/.01))
def whistle(d,k0=.35):                              # a pressure cooker: steam, then a shrill tone that climbs
    n=int(d*SR);t=T(d)[:n];k=np.linspace(0,1,n);f=1500+900*k**2+40*np.sin(2*np.pi*23*t);return nm(bp(rng.normal(size=n),2500,9000)*.5*(k0+(1-k0)*k)+np.sin(2*np.pi*np.cumsum(f)/SR)*np.clip((k-.15)/.5,0,1)*(.8+.2*np.sin(2*np.pi*19*t)))
def splat(f=300):t=T(.2);return nm(lp(rng.normal(size=len(t)),1400)*np.exp(-t*30)+.5*np.sin(2*np.pi*(f*t-f*t*t))*np.exp(-t*26)+.4*wet()[:len(t)].sum()*0)
def water(d):n=int(d*SR);t=T(d)[:n];return nm(bp(rng.normal(size=n),250,1600)*(.5+.3*np.sin(2*np.pi*1.1*t)+.2*np.sin(2*np.pi*2.7*t+1)))
def crunch():                                       # one bite of a chip
    n=int(.13*SR);y=np.zeros(n)
    for i in range(14):a=int(rng.random()**1.5*.1*SR);m=int(.012*SR);y[a:a+m]+=bp(rng.normal(size=m),1200,7500)*np.exp(-np.arange(m)/110)*rng.uniform(.3,1)
    return nm(y)
def cricket(d):t=T(d);return nm(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*27*t)>.1)*(np.mod(t,.62)<.24))
def story():
    # 0 poof, the ladle falls, little steps, the camera leaves the house
    s=0.;z=C['azadi'];b=.22;a=L['agar'];g=wd('agar',2);fx(pop(300,.12),b,.5,-.4);fx(sweep(.5,3800,500,1.1,.15),b-.03,.5,-.3);fx(nm(pings([1760,2217,2637,3520,4435],.9,5)),b+.02,.30,-.3);[fx(tin(.4),b+o,g_,-.3) for o,g_ in((.50,.3),(.74,.16))];[fx(thud(120,.1,.6),1.57+.14*i,.26,.1) for i in range(4)];fx(creak(.14,300,180),2.06,.12);wh(g+.5,.55,.7);fx(bed('wind',z-g-.4,1.,1.),g+.4,.10)
    # 1 the sofa is a trampoline
    s=C['azadi'];z=C['kho'];wh(s+.04,.4,.3);t=s
    while t<z-.1:fx(boing(150+30*((t*2)%2),.34),t+.01,.24,.1);fx(thud(80,.2,.2),t,.3);t+=.5
    [fx(crunch(),s+.12+.11*i,.22,rng.uniform(-.7,.7)) for i in range(int((z-s-.3)/.11))];fx(sweep(.4,500,3000,1.3,.5),s,.3)
    # 2 the doors creak, a wave of clothes, one head comes up
    s=C['kho'];z=C['cook'];o=wd('kho',2);b=o+.28;wh(s+.04,.3,.3);fx(creak(max(.2,b-s-.1),90,260),s+.08,.30);fx(wood(110,.4),b,.75);fx(thud(52,.8,.5),b,.85);fx(sweep(.9,2600,350,1.,.2),b,.55)
    for i in range(46):fx(cloth(rng.uniform(.12,.3)),b+.02+1.0*rng.random()**1.4,.20,rng.uniform(-.8,.8))
    fx(plop(210),b+.76,.55,-.1);fx(boing(250,.35),b+.78,.24,-.1)
    # 3 the cooker
    s=C['cook'];z=C['shaam'];m=L['maggi'];b=m-.95;fx(whistle(b-s),s,.42,-.3);fx(rattle(b-s,22)*np.linspace(.25,1,len(rattle(b-s,22))),s,.34,-.3);fx(boom(1.5),b,1.15);fx(tin(.6),b+.05,.5,-.2);fx(iron(210,.5),b+.16,.3,-.2);[fx(splat(200+40*(i%5)),b+.14+.05*i,.30,rng.uniform(-.7,.7)) for i in range(11)];fx(sigh(.25,1500,500),m-.34,.3);fx(splat(160),m-.12,.8);fx(plop(180),m-.11,.45);[fx(splat(240),m+.35+.28*i,.16,rng.uniform(-.6,.6)) for i in range(5) if m+.35+.28*i<z-.1]
    # 4 a lake in the living room
    s=C['shaam'];z=C['raat'];g=wd('shaam',2);fx(fade(water(z-s),.05,.1),s,.26);[fx(drip(rng.uniform(380,800)),s+.15+.27*i,.24,rng.uniform(-.8,.8)) for i in range(int((z-s-.3)/.27))];[fx(wet(),s+.3+.6*i,.22,.4) for i in range(2)];fx(squeak(),s+.2,.14,-.5);wh(g+.4,.6,.8);[fx(ding(2300+300*i,.15),s+.35+.5*i,.07,.6) for i in range(3)]
    # 5 crickets. A whistle in the dark. Bonk
    s=C['raat'];z=C['ask'];b=math.floor((ED('dhire')+.45)*30)/30;fx(fade(cricket(b-.45-s),.05,.05),s,.045,.6);fx(bed('wind',b-.45-s,.8,1.),s,.10);fx(shiver(.5),s+.2,.20);fx(sweep(.44,500,4200,1.6,.95),b-.43,.6,-.4);fx(flutter(.42,14,26),b-.42,.35,-.4);fx(slap(),b,.95);fx(tonk(520,.3),b,.7);fx(thud(60,.5,.3),b,.8);[fx(ding(1900+260*i,.3),b+.12+.09*i,.10,.5*(-1)**i) for i in range(4)];fx(tin(.25),b+.64,.16,.5);fx(slide(500,1300,.5),b+.06,.16);fx(plop(330),b+.72,.5,.2);fx(ding2(1500),b+.76,.28,.2)
    # 6 your turn
    s=C['ask'];z=DUR;wh(s+.04,.4,.3);fx(pop(620),s+.36,.42);fx(ding(990,.4),s+.37,.18);fx(sweep(.55,400,3800,1.1,.9),z-.55,.45);fx(nm(pings([1760,2637,3520],.3,8)),z-.28,.14)
steps=lambda a,z,d:[a+i*d for i in range(int((z-a)/d+1e-6)+1) if a+i*d<z-1e-3]
story()
# ---------- voices: all lines equally loud, clear and close. 
LOWF,LOWG=float(os.environ.get('LOWF','1500')),float(os.environ.get('LOWG','.8'))
def putv(y,t):
    i=int(round(t*SR));y=y[:max(0,N-i)];V[i:i+len(y)]+=y
def under(y,semi):                                  # the same line, deeper, at the same speed: something else speaks with her
    r=2**(semi/12);a,b=tempfile.mktemp('.wav'),tempfile.mktemp('.wav');w=wave.open(a,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-af',f'asetrate={round(SR*r)},aresample={SR},atempo={1/r:.5f}','-ac','1','-c:a','pcm_s16le',b],check=True);z=rd(b);os.remove(a);os.remove(b);return np.pad(z,(0,max(0,len(y)-len(z))))[:len(y)]
for k,t in L.items():
    y=rd(f'audio/{k}.wav');y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(3528)/3528,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.7,1.2)**.45      # slow and gentle: a fast leveller and a room echo made the voices sound like a machine
    d=y;y=y+.16*bp(y,2200,5200,1)+.10*bp(y,140,320,1);o=np.stack([y,y],1)
    putv(o,t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(hook=4.5,azadi=6,kho=5,cook=4.5,shaam=5,raat=2.5,ask=5);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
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
ROOM=dict(moza=(.5,.35),agar=(.55,.35),kho=(.6,.4),maggi=(.6,.4),shaam=(.7,.45),sawal=(.7,.6))
talks=uniform_filter1d(maximum_filter1d((np.abs(V).max(1)>.02).astype(float),int(.05*SR)),int(.024*SR))      # only while a word is really heard: in the pauses the music is back at once
for k,(gm,ge) in ROOM.items():
    z=np.zeros(N);z[max(0,int((L[k]-.05)*SR)):int((L[k]+LD[k]+.01)*SR)]=1;z=(z*talks)[:,None];M*=1-z*(1-gm);S*=1-z*(1-ge)
# words that start with p or k need a tiny quiet moment, or "paise" is heard as "baise"
HB=float(os.environ.get('HB','.3'));pw=np.ones(N)
for k,q in dict(jannat=[0],sawal=[7,8],kho=[0]).items():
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
