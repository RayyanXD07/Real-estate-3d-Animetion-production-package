"""Voices + music + effects -> audio/mix.wav, then prints how loud the music sits against the voice.
Target taken from the channel's own videos: music about 8-9 dB under the voice while someone talks, 4-6 dB under in the gaps.
mix.py 1.35   the number is the level of the music. --stems also writes voices, music and effects alone."""
import os,json,wave,sys,numpy as np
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
def story():
    far=lambda a,z,g,c=900,m=0.,s=1:st(fade(np.stack([lp(y,c) for y in crowd(z-a+.1,9,.8,m,seed=s).T],1),.08,.08),a-.04,g)
    # 1 behind the glass: moaning, fire. She spins round
    s=0.;z=C['street'];far(s,z,.34,1100,0,3);fx(lp(fire(z),1500),0,.16);low(0,.6);fx(cloth(.26),.1,.26,.3);wh(.22,.34,.3)
    for i in(1,2):x=wd('awaaz',i);low(x,.6);fx(sweep(.3,260,1700,1.3,.75),x-.2,.24)
    fx(sweep(.42,300,3600,1.4,.92,1.3),z-.4,.4)
    # 2 out through the window: hundreds of them
    s=C['street'];z=C['hand'];st(fade(crowd(z-s+.1,16,.8,seed=5),.02,.1),s-.02,.8);fx(z_(17,.9,.9),s+.02,.3,.4);fx(fire(z-s),s,.09,.5);fx(fade(siren(z-s),.15,.2),s,.13,-.5);fx(thud(44,.9,.4),s,.7);fx(sweep(.7,220,1900,1.1,.5),s,.34)
    # 3 one hand, another hand, then the head
    s=C['hand'];z=C['mmm'];far(s,z,.2,800,0,7)
    for q,p in((.1,-.5),(.35,.1)):fx(slap(),s+q,.5,p);fx(thud(92,.24,.5),s+q,.62,p);fx(wet(),s+q+.02,.3,p)
    fx(creak(.45,70,150),s+.46,.2,-.3);fx(z_(1,1.12),s+.34,.6,-.25)
    # 4 he screams into his hands
    s=C['mmm'];z=C['kya'];y=rd('audio/mmf.wav');q=lp(hp(y,160),760,3);q=nm(q)*.5;fx(q,s+.16,.62,.1);fx(q[:int(.3*SR)]*np.linspace(1,0,int(.3*SR))**.5,s+.5,.4,.1);fx(slap(),s+.09,.2);wh(s+.05,.3,.26);far(s,z,.1,500,0,8)
    # 5 it breathes on her neck
    s=C['kya'];z=C['shout'];far(s,z,.14,700,0,9);fx(sniff(.14),s+.02,.3,-.5);y=nm(MO[7])[int(.12*SR):int((z-s)*SR)];fx(fade(y,.05,.15),s+.12,.5,-.4);y=z_(17,1.5,z-s-.45);fx(fade(y,.35,.05),s+.42,.42,-.3)      # a breath next to her ear, then a growl that grows
    for q in(.86,1.0,1.12):s+q<z-.04 and fx(drip(560+160*q),s+q,.14,-.3)
    # 6 the scream
    s=C['shout'];x=wd('peeche',1);low(s,.6);fx(sweep(.3,420,3800,1.3,.8),s-.27,.3);fx(thud(46,.7,.4),x+.02,.6)
    # 7 his echo runs down the street. Ears, necks, eyes: first near, then far
    s=C['turn'];z=C['rush'];y=rd('audio/peeche.wav')[int(W['peeche'][1]*SR):];e=echo(nm(y),.25,4,.62);st(e,x,.42)
    for i in range(44):k=i/43;q=s+.06+.62*k**.85;fx(flap(.07+.03*rng.random(),700+900*rng.random()),q,.3*(1-.72*k),rng.uniform(-.9,.9));(i%2==0) and fx(crack(),q+.05,.42*(1-.75*k),rng.uniform(-.9,.9))
    fx(ding(1976,.4),s+.7,.07);fx(fade(z_(20,.86,.46),.3,.03),z-.44,.5)
    # 8 the stampede
    s=C['rush'];z=end['rush'];st(fade(crowd(z-s,20,.45,1.,seed=21),.01,.06),s,1.0);fx(z_(18,1.05,.7),s,.6,-.3)
    for i,r,q,g,p in((15,.8,.42,.75,-.2),(21,.92,.44,.8,.2),(12,.7,.46,.55,0),(16,1.0,.4,.6,0)):fx(z_(i,r,z-s-q),s+q,g,p);fx(thud(40,1.0,.5),s,.8)
    for i in range(30):q=s+i*(z-s-.06)/30;fx(thud(rng.uniform(58,96),.16,.5),q,.3+.3*i/30,rng.uniform(-.8,.8))
    # 9 five of them run into the glass
    s=C['slam'];z=C['dekh'];behind=lambda a,z,g,c=1300,m=.3,q=40:st(fade(np.stack([lp(y,c) for y in crowd(z-a+.1,13,.6,m,seed=q).T],1),.05,.08),a-.03,g)
    for o,g,f,p in((0,1,.9,.1),(.02,.7,1.1,-.5),(.13,.8,1.,-.1),(.2,.75,1.2,.6),(.27,.7,.95,-.7)):fx(pane(f),s+o,.85*g,p);fx(thud(62+12*f,.4,.5),s+o,.75*g,p);fx(wet(),s+o+.02,.3*g,p)
    fx(crackle(.4,30),s+.04,.6,.35);fx(rattle(.55),s+.03,.45,-.3);fx(lp(z_(12,.9,.8),2600),s+.05,.6,-.3);fx(lp(z_(16,1.05,.7),2600),s+.2,.5,.4);behind(s+.1,z,.6,1700,.6,41);fx(cloth(.2),s+.16,.3,.2);wh(s+.3,.34,.24)
    # 10 her hand in front of his eyes, his ears
    s=C['dekh'];z=C['hic'];behind(s,z,.24,900,0,42);fx(rubber(.5,820,1240),s+.62,.1,-.6)
    for i in range(6):fx(sweep(.16,700,2300,1.5,.5),s+.1+i*.21,.2,-.3+.2*(-1)**i)
    x=wd('dekh',5);fx(flap(.11,700),x+.02,.5,-.45);fx(flap(.09,1000),x+.1,.42,-.3);fx(pop(420,.09),x+.02,.3,-.4);fx(lp(z_(3,1.25,.8),1500),s+.5,.3,-.5)
    # 11 HIC!
    s=C['hic'];z=C['heads'];x=L['hic'];fx(slap(),s+.03,.16);fx(echo(nm(rd('audio/hic.wav')),.19,3,.42).mean(1),x,.3);fx(boing(520,.28),x+.02,.13);fx(drip(900),x+.1,.12)
    # 12 all heads, all ears
    s=C['heads'];z=C['saans'];behind(s,z,.62,2000,.8,43)
    for i in range(22):k=i/21;q=s+.02+.2*k;fx(crack(),q,.6*(1-.5*k),rng.uniform(-.9,.9));fx(flap(.08,700+900*rng.random()),q+.03,.36*(1-.5*k),rng.uniform(-.9,.9))
    fx(thud(56,.6,.4),s+.05,.7);fx(lp(z_(18,1.1,.6),3000),s+.1,.62,-.3);fx(lp(z_(21,1.,.5),3000),s+.22,.5,.4);fx(crackle(.35,22),s+.14,.5,-.2);fx(rattle(.4),s+.13,.35)
    # 13 her hand on his mouth
    s=C['saans'];z=C['puff'];wh(s+.12,.4,.24,True,.4);fx(slap(),s+.17,.3,-.2);fx(cloth(.22),s+.05,.26,.3);behind(s,z,.2,800,.4,44);fx(sniff(.2),z-.3,.3,-.1)
    # 14 a balloon with ears
    s=C['puff'];z=C['krack'];x=L['hik'];fx(rubber(x-s-.02,230,840),s,.34);y=nm(rd('audio/hik.wav'));fx(echo(y,.21,4,.55).mean(1),x,.5);fx(boing(300,.4),x+.03,.24);fx(thud(58,.5,.35),x+.02,.7);wh(x+.06,.36,.3)
    # 15 the glass gives way
    s=C['krack'];z=C['chap'];behind(s,z,.75,2600,1.,45)
    for o,g in((0,.9),(.3,.85),(.5,1.)):fx(pane(.95+.2*o),s+o,.85*g,.4*(-1)**int(o*10));fx(crackle(.22,30,1.1),s+o,.75*g,.3*(-1)**int(o*10+1));fx(thud(60,.4,.5),s+o,.75*g);fx(tinkle(.2,7),s+o+.05,.3*g)
    fx(rattle(.7),s,.45);fx(lp(z_(15,.85,.7),3600),s+.02,.6,-.2)
    # 16 the chappal comes up
    s=C['chap'];z=C['fly'];fx(sweep(.4,240,3000,1.3,.85,1.2),s+.0,.4);fx(slap(),s+.2,.34,.4);x=s+.36;fx(nm(pings([2637,3951,5274],.8,6)),x,.24,.4);y=wd('chap',2);fx(tonk(1150,.12),y+.02,.3);fx(click(2300),y+.02,.3);behind(s,z,.12,900,.6,46);fx(sweep(.3,300,1900,1.2,.8),z-.28,.35,.3)
    # 17 the throw, the hole in the glass, the street below, the fall
    s=C['fly'];z=C['alarm'];fx(sweep(.34,380,4200,1.3,.4),s-.03,.75,.3);fx(slap(),s+.04,.4,.3);fx(flutter(z-s-.1,9,14),s+.08,.5);fx(tinkle(.35,14),s+.58,.4,.3);wh(s+.6,.55,.34);fx(wind(z-s-.6),s+.6,.3);st(fade(crowd(z-s-.55,18,.7,.6,seed=47),.12,.05),s+.6,.55);fx(slide(1850,520,.6),z-.62,.26,-.2)
    # 18 a car roof, an alarm, a hundred pairs of feet
    s=C['alarm'];z=C['phew'];fx(tin(),s,.95,-.15);fx(thud(74,.3,.5),s,.7);fx(tonk(520,.2),s+.02,.4);fx(wail(z-s-.07),s+.07,.42);[fx(honk(.13),s+.07+.25*i,.26,-.4) for i in range(5)]
    st(fade(crowd(z-s-.1,20,.5,1.,seed=48),.1,.05),s+.1,.72)
    for i in range(24):q=s+.25+i*.04;fx(thud(rng.uniform(60,98),.15,.5),q,.3+.2*i/24,rng.uniform(-.8,.8))
    # 19 they breathe out. Far away the alarm still screams
    s=C['phew'];z=C['knock'];fx(lp(wail(z-s),900),s,.1,-.3);behind(s,z,.09,600,.5,49);fx(sigh(.55,1500,560),s+.1,.42,.35);fx(sigh(.48,2300,900),s+.16,.34,-.4);fx(cloth(.2),s+.5,.14,.3)
    # 20 knock, knock, knock
    s=C['knock'];z=C['nahi']
    for i,o in enumerate((0,.25,.5)):hall(wood(150+6*i),s+o,1.05+.1*i);fx(thud(74,.35,.4),s+o,.8);fx(lp(rattle(.12),1800),s+o+.02,.2,.2)
    fx(cloth(.18),s+.06,.16,-.3)
    # 21 only the alarm, far away
    s=C['nahi'];z=C['under'];fx(lp(wail(z-s),620),s,.05,-.4);fx(creak(.5,60,110),s+1.7,.12,.5)
    # 22 two steps, and the chappal slides in
    s=C['under'];z=C['voice']
    for o in(.05,.24):hall(thud(82,.25,.7),s+o,.6,.5,.25);fx(creak(.16,70,120),s+o+.02,.12,.2)
    y=nm(sweep(.5,3000,760,1.2,.12)*(1+.5*np.sin(2*np.pi*38*T(.5)[:int(.5*SR)])));fx(y,s+.46,.62,-.1);fx(slap(),s+.45,.4);fx(tock(False),s+.95,.2)
    # 23 the handle
    s=C['voice'];z=C['faces']
    for o in(.05,.24,.46):fx(lock(),s+o,.46,.2)
    # 24 it is quiet enough to hear him swallow
    s=C['faces'];z=C['end'];fx(plop(170),z-.24,.4,-.3);fx(plop(230),z-.16,.26,-.3)
    for i in range(3):wh(s+.5+.24*i,.12,.18,i%2==0,.3)
    fx(lp(wail(z-s),520),s,.03,-.4)
    # 25 pop, pop. And a bang on the door
    s=C['end'];z=DUR;E=ED('khol')+.1;wh(s+.06,.3,.24)
    for o,p,f in((0,.4,360),(.25,-.4,470)):fx(pop(f,.12),E+o,.55,p);fx(flap(.12,640),E+o+.02,.6,p);fx(rubber(.2,f,f*2.1),E+o,.3,p);fx(boing(f,.3),E+o+.05,.26,p)
    fx(lp(z_(4,1.3,.5),2600),E+.42,.34,.35);x=E+.62;hall(wood(140),x,1.1);fx(thud(66,.4,.45),x,.9);fx(rattle(.3),x+.02,.4,.2);fx(sweep(max(.2,z-x),300,3600,1.3,.95,1.4),x,.4)
steps=lambda a,z,d:[a+i*d for i in range(int((z-a)/d+1e-6)+1) if a+i*d<z-1e-3]
story()
# ---------- voices: all lines equally loud, clear and close. 
LOWF,LOWG=float(os.environ.get('LOWF','1500')),float(os.environ.get('LOWG','.8'))
def putv(y,t):
    i=int(round(t*SR));y=y[:max(0,N-i)];V[i:i+len(y)]+=y
for k,t in L.items():
    y=rd(f'audio/{k}.wav');y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.62,1.25)**.55
    y=y+.34*bp(y,2200,5200,1);o=np.stack([y,y],1)
    if k in('awaaz','sunle','kya','dekh','saans','chap'):o=room(y,.3,.1)
    if k in('peeche','knock','khol','hic','hik'):o=room(y,.28,.06)
    if k=='bahar':o=room(.45*y+.95*lp(y,1900,1)+.5*bp(y,320,900,1),.55,.3,2400)*.92      # she stands behind the door
    putv(o,t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(look=4,street=3.5,hand=3.5,mmm=4,kya=3.5,shout=3.5,turn=-1,rush=5,slam=4.5,dekh=3,hic=-2,heads=4.5,saans=3.5,puff=4,krack=5,chap=4.5,fly=5,alarm=3,phew=3.5,knock=-6,nahi=3,under=3.5,voice=2.5,faces=2.5,end=4);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
for n in names:
    a,z=int(C[n]*SR),min(N,int(end[n]*SR))
    if TG.get(n,0) is None:gain[a:z-int(.03*SR)]=0;continue       # dead silence
    gain[a-int(.03*SR) if a and TG.get(names[names.index(n)-1],0) is None else a:z]=.05*10**(TG.get(n,0)/20)/max(rms(MB[a:z]),1e-4)
k=int(.02*SR);gain=np.convolve(np.pad(gain,k,'edge'),np.ones(2*k+1)/(2*k+1),'valid');gain=np.minimum(gain,8);M*=gain[:,None]
ev=np.convolve(np.abs(V.mean(1)),np.ones(3528)/3528,'same');talk=np.clip(ev/.045,0,1);sm=np.convolve(np.pad(talk,(2205,2205),'edge'),np.ones(4411)/4411,'valid')
MG=float(sys.argv[1]) if len(sys.argv)>1 else 1.;M*=(MG*(1-.2*sm))[:,None];S*=(.62*(1-.2*sm))[:,None]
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
ROOM=dict(awaaz=(.62,.6),sunle=(.6,.5),kya=(.7,.55),peeche=(.62,.6),dekh=(.7,.6),saans=(.65,.5),chap=(.6,.5),knock=(.52,.5),bahar=(.62,.5),khol=(.44,.38))
talks=uniform_filter1d(maximum_filter1d((np.abs(V).max(1)>.02).astype(float),int(.05*SR)),int(.024*SR))      # only while a word is really heard: in the pauses the music is back at once
for k,(gm,ge) in ROOM.items():
    z=np.zeros(N);z[max(0,int((L[k]-.05)*SR)):int((L[k]+LD[k]+.01)*SR)]=1;z=(z*talks)[:,None];M*=1-z*(1-gm);S*=1-z*(1-ge)
# words that start with p or k need a tiny quiet moment, or "paise" is heard as "baise"
HB=float(os.environ.get('HB','.3'));pw=np.ones(N)
for k,q in dict(awaaz=[3],kya=[0],peeche=[1],knock=[4],bahar=[2],khol=[0]).items():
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
