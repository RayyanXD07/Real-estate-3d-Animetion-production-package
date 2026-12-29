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
def water(d,deep=.5):                               # a wall of water: hiss, body and a deep roar
    n=int(d*SR);t=T(d)[:n];x=rng.normal(size=n);return nm(.45*bp(x,300,2600,1)*(.75+.25*np.sin(2*np.pi*.7*t))+.16*hp(x,3200)*(.6+.4*np.sin(2*np.pi*1.3*t+1))+deep*4*lp(rng.normal(size=n),130)*(.8+.2*np.sin(2*np.pi*2.1*t)))
def splash(d=.5,f=900):                             # noise plus single drops
    n=int(d*SR);t=T(d)[:n];y=bp(rng.normal(size=n),f*.5,7000)*np.exp(-t*9)*np.minimum(1,t/.008)
    for _ in range(int(26*d)):a=int(rng.random()**1.5*max(1,n-1800));q=T(.035);g0=rng.uniform(500,1700);y[a:a+len(q)]+=np.sin(2*np.pi*(g0*q+g0*5*q*q))*np.exp(-q*110)*rng.uniform(.2,.7)
    return nm(y)
def drip(f=700):t=T(.14);return np.sin(2*np.pi*(f*t+f*4.5*t*t))*np.exp(-t*36)*np.minimum(1,t/.002)
def duck(d=.13,f=950):t=T(d);p=2*np.pi*np.cumsum(f*(1+.55*np.sin(np.pi*t/d)**.7))/SR;return nm((np.sin(p)+.5*np.sin(2*p)+.3*np.sin(3*p))*np.sin(np.pi*t/d)**.5*(1+.2*rng.normal(size=len(t))))      # rubber duck
def screech(d=.4):                                  # brakes
    n=int(d*SR);t=T(d)[:n];k=t/d;f=2150-500*k+60*np.sin(2*np.pi*31*t);y=np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/SR)+.9*np.sin(2*np.pi*np.cumsum(f*1.34)/SR))*(.8+.2*rng.normal(size=n));return nm((y+.5*bp(rng.normal(size=n),1600,6000))*np.minimum(1,t/.02)*(1-k)**.5)
def horn(d=.7,f=104):                               # ship
    n=int(d*SR);t=T(d)[:n];y=sum(np.tanh(1.5*saw(np.full(n,f*k))) for k in(1,1.5,2.01));return nm(lp(y,1500)*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12))
def bell(f=1180,d=.9):t=T(d);return nm(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((.5,.4,3),(1,1,4),(1.19,.5,5),(1.56,.45,6),(2.0,.5,7),(2.66,.3,9))))      # temple bell
def sniff(d=.13):n=int(d*SR);t=T(d)[:n];return nm(bp(rng.normal(size=n),1200,5200)*np.sin(np.pi*t/d)**1.3*(1+.5*np.sin(2*np.pi*70*t)))
def ambience(a,z,g,deep=.5,lo=None):
    y=water(z-a+.08,deep);y=y if lo is None else lp(y,lo);k=int(.04*SR);y[:k]*=np.linspace(0,1,k);y[-k:]*=np.linspace(1,0,k);fx(y,a-.04,g)
badge=lambda t,k=0,p=0:(fx(pop(380+110*k,.09),t,.3,p),fx(ding(1568*1.19**k,.3),t+.01,.12,p))
def story():
    SEA=dict(hook=.16,samun=.09,paas=.2,nam=.1,bow=.24,badi=.27,pair=.15,touch=.2,net=.12,ruko=.1,dho=.06,dhob=.09,sorry=.05,flee=.06,suraj=.05,beti=.2,jeet=.1)      # the water gets louder and louder, then: nothing
    for n in names:
        if SEA.get(n):ambience(C[n],end[n],SEA[n],dict(hook=.7,paas=.9,bow=1.1,badi=1.2,touch=1,beti=1.2).get(n,.35),dict(net=900,samun=2400,nam=2400,flee=2000,suraj=1800).get(n))
    # 1 the hook: every zoom has its own push of air
    low(0,.6);fx(thud(48,.6,.3),0,.45)
    for q,g in((.5,1),(1.0,.35),(1.5,.8)):fx(sweep(.34,260,1500,1.3,.75),q-.27,.3*g);low(q,.4*g)
    fx(sweep(.4,300,3600,1.4,.9,1.3),C['samun']-.38,.3)
    # 2 swipes on the phone, a palm pulls out its roots and runs
    s=C['samun'];z=C['paas'];fx(ding(1568,.35),s+.01,.13)
    for q in steps(s+.12,z,.5):fx(sweep(.1,1500,3800,1.2,.4),q,.08);fx(click(1900),q+.04,.08)
    for i in range(3):fx(pop(210+40*i,.09),s+.03+i*.05,.22,-.7)
    for i,q in enumerate(steps(s+.16,z-.05,.078)):k=(q-s)/(z-s);fx(tonk(420 if i%2 else 350,.1),q,.17*(1-.4*abs(2*k-1)),-.8+1.6*k)
    # 3 crabs with luggage
    s=C['paas'];z=C['nam'];wh(s+.05,.26,.24);low(s,.5)
    for i,q in enumerate(np.arange(s,z-.03,.036)):fx(knock(rng.uniform(1500,2500)),q,.06+.09*(q-s)/(z-s),rng.uniform(-.8,.8))
    for q,p in((.16,-.6),(.5,.6),(.86,-.5),(1.16,.5)):s+q<z and fx(yap(1050+400*rng.random()),s+q,.09,p)
    # 4 the cart rolls away alone
    s=C['nam'];z=C['bow'];fx(bell(1180,.8),wd('nam',1)+.02,.13)
    for i,q in enumerate(steps(s+.08,z-.05,.17)):fx(duck(.09,1500 if i%2 else 1250),q,.045,.7-1.4*(q-s)/(z-s))
    for q in np.arange(s+.05,z-.04,.06):fx(knock(rng.uniform(260,420)),q,.07,.7-1.4*(q-s)/(z-s))
    # 5 he bows, the duck squeaks
    s=C['bow'];wh(s+.05,.26,.24);low(s,.55);fx(duck(.16,900),s+.2,.2,-.2);fx(bell(880,.8),s+.16,.13);fx(flutter(.42,20,24),s+.3,.08,-.2)
    # 6 how big: far up there a ship hoots
    s=C['badi'];x=wd('badi',3);fx(sweep(.5,300,3000,1.3,.7),x-.36,.4);fx(thud(44,.8,.3),x,.55);z=C['pair'];x+.42<z-.2 and fx(lp(horn(.34,311),2400),min(x+.36,z-.4),.1)
    # 7 steps of a giant
    s=C['pair'];z=C['touch']
    for q in steps(s,z,.5):fx(thud(46,.5,.25),q,.62);fx(drip(1250),q+.05,.14,.5);fx(drip(1600),q+.13,.1,.5)
    for i in range(3):fx(boing(260+40*i,.22),s+.12+i*.27,.06,.7)
    # 8 a splash at her feet. A hand of water, two pats: a blessing
    s=C['touch'];z=C['net'];fx(splash(.45),s+.2,.3,.2);fx(duck(.14,820),s+.12,.13,-.2);fx(slide(240,760,.22),s+.4,.16,.3)
    for i in(0,1):q=s+.66+.24*i;fx(slap(),q,.13);fx(duck(.1,1050+150*i),q+.01,.15);fx(bell(1318*(1.19 if i else 1),.7),q+.01,.2);fx(drip(900+200*i),q+.05,.16)
    fx(sweep(.5,220,2400,1.2,.85,1.2),z-.5,.42);fx(lp(water(.5,1.4),500)*np.linspace(.1,1,int(.5*SR))**2,z-.5,.4)
    # 9 no network!
    s=C['net'];x=wd('net',1);low(s,.5)
    fx(beep(620,.08),s-.05,.2);fx(beep(470,.1),x-.13,.2);fx(beep(470,.12),ED('net')+.02,.16);wh(x+.05,.28,.22);fx(slide(1500,420,.26),x+.29,.09);fx(slap(),x+.8,.3);fx(splash(.25,1400),x+.8,.2)
    for i in range(4):x+.93+i*.11<C['stare']-.05 and fx(slap(),x+.93+i*.11,.1)
    # 10 silence. One drop. Two eyes
    s=C['stare'];fx(drip(620),s+.12,.3,-.3);fx(plop(330),s+.33,.42);fx(ding(2093,.35),s+.34,.13,-.3);fx(plop(390),s+.41,.36);fx(ding(2489,.35),s+.42,.13,.3)
    for q in(.86,1.02):fx(click(2300),s+q,.2);fx(drip(1500),s+q,.09)
    # 11 brakes!
    s=C['ruko'];fx(sweep(.3,700,3600,1.2,.8),s-.02,.35);fx(screech(.42),s+.2,.2);fx(thud(60,.5,.4),s+.3,.6);fx(splash(.4),s+.34,.18)
    # 12 the scolding
    s=C['dho'];z=C['dhob']
    for i in(1,2):x=wd('dho',i);wh(x,.2,.2,True,(-.4,.4)[i-1]);low(x,.45)
    s=z;z=C['sorry'];wh(s+.05,.26,.26);fx(slide(760,190,z-s-.05),s+.02,.07);fx(flutter(z-s-.05,17,24),s+.03,.09)
    for q in(.3,.62,.86):s+q<z and fx(drip(900+300*q),s+q,.13)
    fx(plop(210),z-.12,.3)
    # 13 so small
    s=C['sorry'];z=C['flee'];fx(slide(1500,360,.3),s,.17);fx(pop(520,.09),s+.33,.36);fx(duck(.12,1200),s+.35,.12)
    for q in(ED('sorry')+.03,ED('sorry')+.16):q<z-.08 and fx(sniff(),q,.16,-.2)
    # 14 plip, plop, plip, plop
    s=C['flee'];z=C['suraj']
    for i,q in enumerate(np.arange(s+.04,z-.05,.125)):k=(q-s)/(z-s);fx(drip(760 if i%2 else 560),q,.34*(1-.6*k),-.4);fx(splash(.1,1600),q,.07*(1-.6*k),-.4)
    fx(sweep(.18,2200,5200,1.2,.5),s+.44,.16);fx(ding(3136,.45),s+.56,.17);fx(ding(3951,.4),s+.62,.1)
    for q,p in((.62,-.6),(.74,.6),(.86,-.5)):fx(yap(1250),s+q,.08,p)
    # 15 that is no sun
    s=C['suraj'];z=C['beti'];x=wd('suraj',1);e0=ED('suraj');n=z-x;fx(lp(water(n,2.4),160)*np.linspace(.15,1,int(n*SR))**1.4,x,.62)
    fx(sweep(max(.4,e0-wd('suraj',2)),180,1500,1.1,.9,1.2),wd('suraj',2),.24);fx(thud(40,.9,.3),e0,.75);fx(plop(170),e0+.01,.4);fx(ding(784,.6),e0+.03,.12)
    # 16 her Mummy: water rises, a ship's horn, a lighthouse for a rolling pin
    s=C['beti'];z=C['jeet'];fx(thud(40,1.0,.5),s,.95);fx(sweep(.7,170,2600,1.0,.55),s,.6);fx(horn(max(.4,L['beti']-s+.05),98),s+.03,.34);fx(splash(.9),s+.12,.34)
    for i in(1,3,4):x=wd('beti',i);fx(lp(thud(48,.6,.3),300),x,.6);wh(x,.24,.16,i%2==0,(-.4,0,.4)[i%3])
    for i in range(5):fx(drip(500+140*(i*3%5)),ED('beti')+.03+i*.05,.12,(-1)**i*.5)
    # 17 the question: chappal in the hand, clock, two badges
    s=C['jeet'];z=DUR;wh(s+.08,.26,.26)
    for i,q in enumerate(steps(s,z-.02,.25)):fx(tock(i%2==0),q,.24);(i%2==1) and fx(slap(),q,.17,-.5)
    badge(s+.38,0,-.5);badge(s+.58,1,.5);fx(sweep(.46,420,4600,1.4,.95,1.5),z-.46,.36);fx(lp(water(.4,1.2),1200)*np.linspace(0,1,int(.4*SR))**2,z-.4,.34)
steps=lambda a,z,d:[a+i*d for i in range(int((z-a)/d+1e-6)+1) if a+i*d<z-1e-3]
story()
# ---------- voices: all lines equally loud, clear and close. The small wave is tiny, her Mummy is as big as the sea
LOWF,LOWG=float(os.environ.get('LOWF','1500')),float(os.environ.get('LOWG','.8'))
def room(y,d=.35,g=.2,br=5200):n=int(d*SR);t=T(d)[:n];q=np.stack([lp(rng.normal(size=n),br)*np.exp(-t*7/d) for _ in(0,1)],1);q/=np.sqrt((q**2).sum(0))[None];o=np.zeros((len(y)+n-1,2));o[:len(y)]+=y[:,None];w=np.stack([fftconvolve(y,q[:,i]) for i in(0,1)],1);return o+g*w
def putv(y,t):
    i=int(round(t*SR));y=y[:max(0,N-i)];V[i:i+len(y)]+=y
for k,t in L.items():
    y=rd(f'audio/{k}.wav');y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.62,1.25)**.55
    y=y+.34*bp(y,2200,5200,1);o=np.stack([y,y],1)
    if k in('ruko','dho'):o=room(y,.4,.14)
    if k=='sorry':o=room(y,.3,.2)
    if k=='beti':                                    # her own voice in front, the same words one octave lower under it, a long echo behind
        l=rd('audio/beti_low.wav');l=np.pad(l,(0,max(0,len(y)-len(l))))[:len(y)];l=lp(hp(l,45),LOWF);l*=LOWG*np.sqrt(np.mean(y[a]**2))/np.sqrt(np.mean(l[np.abs(l)>.01]**2));o=room(y+l,1.3,.42,3800)*1.02
    putv(o,t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(hook=4,samun=3,paas=3,nam=3,bow=3,badi=3.5,pair=2.5,touch=1.5,net=2.5,stare=None,ruko=3,dho=2.5,dhob=3,sorry=1,flee=3.5,suraj=1,beti=3.5,jeet=3);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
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
ROOM=dict(kya=(.52,.45),paas=(.66,.6),badi=(.74,.7),net=(.72,.6),ruko=(.34,.3),dho=(.5,.42),sorry=(.55,.55),suraj=(.72,.75),beti=(.55,.5),batao=(.6,.6),jeet=(.66,.7))
talks=uniform_filter1d(maximum_filter1d((np.abs(V).max(1)>.02).astype(float),int(.05*SR)),int(.024*SR))      # only while a word is really heard: in the pauses the music is back at once
for k,(gm,ge) in ROOM.items():
    z=np.zeros(N);z[max(0,int((L[k]-.05)*SR)):int((L[k]+LD[k]+.01)*SR)]=1;z=(z*talks)[:,None];M*=1-z*(1-gm);S*=1-z*(1-ge)
# words that start with p or k need a tiny quiet moment, or "paise" is heard as "baise"
HB=float(os.environ.get('HB','.3'));pw=np.ones(N)
for k,q in dict(kya=[2],paas=[2],nam=[2],pair=[1],net=[2],dho=[0,2],beti=[3],jeet=[0]).items():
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
