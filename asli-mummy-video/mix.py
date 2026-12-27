"""Voices + music + effects -> audio/mix.wav, then prints how loud the music sits against the voice.
Target taken from the channel's own videos: music about 8-9 dB under the voice while someone talks, 4-6 dB under in the gaps.
mix.py 1.35 opening  mixes only the two seconds in front of the story, exactly as loud, and puts them in front of audio/final.wav -> audio/full.wav"""
import os,json,wave,sys,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
FRONT='opening' in sys.argv;TM=json.load(open('audio/opening.json' if FRONT else 'audio/timing.json'));SR=44100
if FRONT:P=TM['pre'];TM=dict(cuts=dict(open=0.,rew=P+TM['rew']),dur=P,words=TM['words'],lines={k:[v[0]+P,v[1]] for k,v in TM['lines'].items()})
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
def rain(d,g=1.):                                   # steady hiss with single drops in it
    n=int(d*SR);y=.5*bp(rng.normal(size=n),900,7800,1)
    for _ in range(int(d*70)):a=int(rng.random()*max(1,n-1200));q=T(.02);f=rng.uniform(1400,4600);y[a:a+len(q)]+=np.sin(2*np.pi*f*q)*np.exp(-q*320)*rng.uniform(.4,2.2)
    return nm(y)*g
def thunder(d=1.5,c=1.):                            # crack, then it rolls away
    n=int(d*SR);t=T(d)[:n];x=rng.normal(size=n);cr=bp(x,500,6500)*np.exp(-t*20)*(1+1.5*(rng.random(n)>.997));ro=lp(rng.normal(size=n),260)*(.5+.5*np.sin(2*np.pi*2.3*t+2*np.sin(2*np.pi*.9*t)))*np.exp(-t*2.1)*7;return nm(c*cr+ro)
def key(f):t=T(.12);return nm(sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(34+12*i)) for i,k in enumerate((1,1.51,2.27))))
def keys(t,d=.4,g=.12,pan=.35):
    x=0
    while x<d:fx(key(rng.uniform(2700,5200)),t+x,g*rng.uniform(.5,1),pan+rng.uniform(-.15,.15));x+=rng.uniform(.03,.075)
def ring(d=.5):t=T(d);return nm((np.sin(2*np.pi*880*t)+np.sin(2*np.pi*1108.7*t)+.5*np.sin(2*np.pi*1318.5*t))*(np.sin(2*np.pi*11*t)>-.2)*np.minimum(1,np.minimum(t,d-t)/.01))      # video call
def powerdown(d=.55):t=T(d);f=520*(26/520)**(t/d);return nm(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR))*(1-t/d)**.5)
def lub(f=58,d=.2):t=T(d);return nm(np.sin(2*np.pi*(f*t+f*.5*(1-np.exp(-t*40))/40))*np.exp(-t*20)+.25*lp(rng.normal(size=len(t)),700)*np.exp(-t*60))
def creak(d=.6,f0=90,f1=240):                       # old door
    n=int(d*SR);k=np.linspace(0,1,n);f=(f0+(f1-f0)*k**1.6)*(1+.25*np.sin(2*np.pi*5*k*d)+.1*rng.normal(size=n).cumsum()/np.sqrt(n));y=saw(f)*(1+.6*np.sin(2*np.pi*37*k*d));return nm(bp(y,600,3600)*np.sin(np.pi*k)**.7)
def rubber(d=.4,f0=240,f1=760):                     # an arm gets longer
    n=int(d*SR);k=np.linspace(0,1,n);f=f0*(f1/f0)**k*(1+.03*np.sin(2*np.pi*34*k*d));return nm(bp(np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*(.6+.4*np.sin(2*np.pi*52*k*d)),300,3400)*np.sin(np.pi*k**1.4)**.6)
def snap():t=T(.07);return nm(bp(rng.normal(size=len(t)),1500,6500)*np.exp(-t*110)+.6*np.sin(2*np.pi*1850*t)*np.exp(-t*90))
def tock(hi):return nm(knock(1500 if hi else 1050))
def ambience(a,z,g,pan=0,lo=None):y=rain(z-a+.08);y=y if lo is None else lp(y,lo);k=int(.04*SR);y[:k]*=np.linspace(0,1,k);y[-k:]*=np.linspace(1,0,k);fx(y,a-.04,g,pan)
badge=lambda t,k=0,p=0:(fx(pop(380+110*k,.09),t,.3,p),fx(ding(1568*1.19**k,.3),t+.01,.12,p))
def story():
    # rain all the time: behind the wall, clearer at the door and when the power is gone
    for n in names:ambience(C[n],end[n],dict(hb=.1,bhoot=.1,dark=.12,flash=.17).get(n,.026),.25 if n in('hb','bhoot') else 0,None if n in('hb','bhoot','dark','flash') else 2600)
    # 1 he calls
    low(0,.5);fx(sweep(.5,400,3600,1.4,.85,1.2),.24,.3);fx(ring(.34),.34,.1,.4)
    # 2 A: kitchen, steam and steel
    s=C['ha'];wh(s+.05,.28,.24,pan=-.4);fx(tonk(1180,.2),s+.07,.13,-.4);fx(sweep(.6,3200,5600,.9,.3),s+.02,.07,-.4);badge(s+.12,0,-.3)
    # 3 B: lightning and keys
    s=C['hb'];fx(thunder(1.3),s+.0,.5,.3);wh(s+.05,.26,.2,pan=.4);keys(s+.1,.5,.1);badge(s+.12,1,.3)
    # 4 C: call sound
    s=C['hc'];wh(s+.06,.26,.24);fx(ring(.2),s-.02,.13);badge(s+.14,2);fx(click(2300),s+.02,.2)
    # 5 three!
    s=C['teen'];z=C['mat'];w=[wd('teen',i) for i in range(3)];hitf(s-.07,.3)      # just before the word, so its soft t stays clear
    for i,x in enumerate(w[:2]):wh(x,.18,.16,True,(-.6,.6)[i])
    wh(s+.5,.3,.34,False);q=s+.55
    for i in range(3):badge(s+.72+i*.13,i,(-.5,.5,.2)[i])
    # 6 A: do not open the door
    s=C['mat'];w=[wd('mat',i) for i in range(6)];wh(s+.08,.3,.26,pan=-.3);low(w[1],.4);fx(slap(),w[2],.1,-.2);wh(w[4]-.03,.28,.24);low(w[4],.6);fx(thunder(.9,.5),w[4],.24,.4)
    # 7 B: rattles the door
    s=C['bhoot'];w=[wd('bhoot',i) for i in range(6)];wh(s+.06,.26,.22,pan=.4)
    for x in(s-.02,s+.1,w[1],w[1]+.12,w[3],w[3]+.12,w[5]+.05):fx(thud(150,.16,.5),x,.42,.35);fx(knock(240),x,.3,.35)
    keys(s+.05,1.6,.075);wh(w[3]-.04,.24,.2);low(w[1],.4);low(w[3],.4)
    # 8 C: so why does a clock tick behind her at the "market"?
    s=C['baz'];z=C['dono'];w=[wd('baz',i) for i in range(5)];wh(s+.08,.3,.24);fx(ring(.12),s,.08);low(w[2],.4)
    for i in range(int((z-s)/.25)):fx(tock(i%2==0),s+.06+i*.25,.24,-.3)
    # 9 the room stretches
    s=C['dono'];z=C['test'];w=[wd('dono',i) for i in range(5)];wh(s+.08,.24,.2,pan=-.5);wh(w[2],.24,.2,pan=.5);fx(slide(150,900,.55),w[3]-.22,.1);fx(sweep(.6,300,4200,1.3,.7,1.2),w[3]-.25,.28);low(w[3],.4)
    for i in range(3):fx(lub(),s+.02+i*.5,.42);fx(lub(52),s+.19+i*.5,.3)
    # 10 the sly idea
    s=C['test'];w=[wd('test',i) for i in range(4)];wh(s+.08,.24,.2);fx(snap(),s+.25,.2,.2);fx(ding(2093,.5),w[3]+.02,.2);fx(ding(2637,.5),w[3]+.1,.14);low(w[3],.36)
    # 11 big acting: stars, a spinning room, a wink
    s=C['sar'];z=C['chorus'];w=[wd('sar',i) for i in range(6)];wh(s+.06,.24,.2);fx(slap(),w[1]-.02,.12);fx(slide(900,300,.5),w[3]-.02,.1);orbit(w[2],z-.35,.18)
    for i in range(9):fx(ding(2349*[1,1.26,1.5][i%3],.2),w[2]+.1+i*.13,.055,(-1)**i*.6)
    fx(ding(3136,.4),z-.27,.15)
    # 12 three Mummies, one sentence: silence, then the hit
    s=C['chorus'];z=C['teeno'];ph=wd('p1',2);wh(s+.03,.2,.22);fx(knock(700),s,.2);hitf(ph,.75);fx(thud(48,.7,.3),ph,.5)
    for i in range(3):wh(ph+.16+i*.13,.14,.13,i%2==0,(-.6,0,.6)[i])
    # 13 his face falls
    s=C['teeno'];w=[wd('teeno',i) for i in range(3)];wh(s+.12,.24,.24);low(w[1],.55);fx(slide(620,140,.7),w[1]+.12,.1);fx(plop(300),ED('teeno'),.12)
    # 14 power cut
    s=C['dark'];z=C['flash'];e0=ED('light')+.1
    for x in(s+.05,s+.13,s+.2):fx(zap(.06),x,.24)
    fx(click(1500),s+.29,.5);fx(powerdown(),s+.29,.42);fx(thud(50,.6,.2),s+.3,.4);fx(click(2400),L['light']-.12,.3);fx(ding(1760,.2),L['light']-.1,.08);fx(creak(.75),e0-.35,.12,.6)
    x=s+.75
    while x<z-.12:g=.45+.3*(x-s)/(z-s);fx(lub(),x,g);fx(lub(52),x+.17,g*.7);x+=.75 if x<e0 else .5
    for i,d in enumerate((0,.25,.5)):fx(ding([1174,1244,1661][i],.7),e0+d+.03,.16,(-.6,.6,0)[i]);fx(knock(190),e0+d,.2,(-.6,.6,0)[i])
    fx(creak(.5,60,130),ED('beta')-.45,.1,-.5);fx(sweep(.42,300,5200,1.3,.96,1.5),z-.42,.4)
    # 15 there they are
    s=C['flash'];z=C['pull'];fx(thunder(1.6,1.3),s,1.);fx(thud(44,1.0,.4),s,.8);fx(sweep(.5,5200,700,1.,.05),s,.3)
    for i in range(6):fx(knock(300),s+.3+i*.06,.1,(-1)**i*.4)
    # 16 tug of war
    s=C['pull']
    for i,(n,p) in enumerate((('s1',-.5),('s2',.5),('s3',0))):
        x=L[n];wh(x+.04,.26,.26,pan=p);fx(rubber(.42,220+60*i,640+160*i),x+.02,.16,p);low(x+.06,.45);fx(boing(210+50*i,.35),x+.4,.14,p);fx(pop(420+110*i,.08),x+.02,.2,p)
    keys(L['s2'],.6,.09)
    # 17 the question: clock, three badges, clue
    s=C['ask'];z=DUR;w=[wd('batao',i) for i in range(6)];wh(s+.1,.26,.24);wh(w[2]+.04,.3,.32,False)
    for i in range(int((z-s-.02)/.25)):fx(tock(i%2==0),s+i*.25,.3)
    for i in range(3):badge(w[2]+.16+i*.1,i,(-.5,.5,0)[i])
    fx(pop(700,.08),s+.38,.2);fx(ding(2093,.3),s+.4,.1);fx(sweep(.46,420,4600,1.4,.95,1.5),z-.46,.36);fx(thunder(.9,.7),z-.37,.22,.3)
def rewind(d=.5):                                   # a tape runs backwards: chirps that climb and flutter
    n=int(d*SR);k=np.linspace(0,1,n);f=(700+2600*k**1.5)*(1+.22*np.sign(np.sin(2*np.pi*31*k*d))+.1*np.sin(2*np.pi*13*k*d));return nm(bp(np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR))*(.55+.45*np.sign(np.sin(2*np.pi*31*k*d))),500,6000)*np.minimum(1,k*18)*np.minimum(1,(1-k)*25))
def opening():
    z=C['rew'];a=wd('m1',1);ambience(0,DUR-.04,.05,.2)
    # three pull, he stretches
    low(0,.6);fx(slap(),.0,.16);fx(rubber(.5,200,560),.1,.16);fx(rubber(.34,300,620),a-.4,.12,.3);keys(.05,.5,.05)
    low(a,.6);wh(a+.02,.24,.26);fx(rubber(.5,260,980),a-.02,.2)
    for i,p in enumerate((-.6,.6,0)):fx(boing(210+50*i,.35),a+.2+i*.05,.09,p)
    # everything flies back: left into the kitchen, right out of the door, up into the phone. The door shuts just before he calls
    d=DUR-z;fx(rewind(d-.05),z+.01,.2);fx(slide(1250,240,d*.6),z,.12);wh(z+.2,.26,.34,False,-.7);wh(z+.24,.26,.34,False,.7)
    for i in range(11):fx(tock(i%2==0),z+.02+(d-.08)*(i/11)**.85,.3)
    fx(boing(300,.3),z+.1,.12);suck(z+.04,z+d*.6,.22);fx(plop(330),z+d*.6,.4);fx(pop(520,.08),z+d*.6+.01,.16)
    fx(thud(120,.14,.6),DUR-.075,.5,.35);fx(knock(230),DUR-.075,.4,.35)
opening() if FRONT else story()
# ---------- voices: all lines equally loud, clear and close. Then every Mummy gets her own place: B behind the door, C through the phone, a whisper out of the dark
def room(y,d=.35,g=.2,br=5200):n=int(d*SR);t=T(d)[:n];q=np.stack([lp(rng.normal(size=n),br)*np.exp(-t*7/d) for _ in(0,1)],1);q/=np.sqrt((q**2).sum(0))[None];o=np.zeros((len(y)+n-1,2));o[:len(y)]+=y[:,None];w=np.stack([fftconvolve(y,q[:,i]) for i in(0,1)],1);return o+g*w
def stereo(y,p):return y[:,None]*np.array([np.sqrt(.5*(1-p))*1.414,np.sqrt(.5*(1+p))*1.414])[None]
def putv(y,t):
    i=int(round(t*SR));y=y[:max(0,N-i)];V[i:i+len(y)]+=y
PAN=dict(m1=-.4,m2=.4,ha=-.35,mat=-.12,hb=.35,bhoot=.18,hc=.12,p1=-.45,p2=.45,p3=0,s1=-.4,s2=.4);PH={'hc','baz','p3'};DOOR={'hb','bhoot','p2'}
for k,t in L.items():
    y=rd('audio/%s.wav'%dict(m1='s2',m3='s3').get(k,k));y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.62,1.25)**.55
    pr=bp(y,2200,5200,1);y=y+.34*pr
    if k in PH:q=bp(y,380,5600,1);q=np.tanh(q*5)/5*1.05+.1*bp(np.abs(y),2500,5500,1);y=.3*y+.85*q*np.sqrt(np.mean(y**2)/np.mean(q**2));y=np.tanh(y/.4)*.4      # the hard t of a phone voice must not click
    if k in DOOR:y=.55*y+.5*lp(y,3600,1)
    if k in('p1','p2','p3'):y=y*.74
    if k in('m1','m2','m3'):y=y*(.95 if k=='m3' else .5)      # three at once: C leads, the other two behind her, so every word stays clear
    if k=='aaa':y=y*1.1
    o=np.stack([y,y],1) if k!='beta' else None
    if k=='beta':                                  # clear in the middle, her two sisters a moment later left and right
        o=room(y*1.05,.9,.55);e=np.zeros((len(o)+int(.3*SR),2));e[:len(o)]=o
        for dt,p,g in((.085,-.8,.3),(.15,.8,.26)):i=int(dt*SR);e[i:i+len(y)]+=stereo(lp(y,3200),p)*g
        o=e
    elif k in DOOR:o=room(y,.3,.16)
    elif k=='aaa':o=room(y,.8,.35)
    if k in PAN:o=o*np.array([np.sqrt(1-PAN[k]),np.sqrt(1+PAN[k])])[None]
    putv(o,t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/opening_music.wav' if FRONT else 'audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(open=3,rew=1.5,call=4,ha=2.5,hb=2.5,hc=2.5,teen=2,dono=1.5,test=1,sar=1,chorus=1.5,teeno=2,dark=0,flash=6,pull=3,ask=1.5);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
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
# lines that need even more room: "TEEN TEEN Mummy?!" lands on near silence (funnier too). name=(music, effects)
for k,(gm,ge) in dict(teen=(.32,.6),teeno=(.5,.55),hc=(.6,.6),help=(.5,.5)).items():
    if k not in L:continue
    z=np.zeros(N);z[int((L[k]-.08)*SR):int((L[k]+LD[k]+.01)*SR)]=1;h=int(.012*SR);z=np.convolve(np.pad(z,h,'edge'),np.ones(2*h+1)/(2*h+1),'valid')[:,None];M*=1-z*(1-gm);S*=1-z*(1-ge)
# words that start with p or k need a tiny quiet moment, or "paise" is heard as "baise"
HB=float(os.environ.get('HB','.3'));pw=np.ones(N)
for k,q in dict(teen=[0,1],mat=[2,4],bhoot=[1,3],dono=[3],test=[3],batao=[4],beta=[],help=[0]).items():
    if k not in L:continue
    for i in q:x=wd(k,i);pw[max(0,int((x-.08)*SR)):int((x+.05)*SR)]=.08;c=int((x-.004)*SR);z=c+int(.045*SR);V[c:z]+=.35*bp(V[c-900:z+900],1400,7000,1)[900:900+z-c]*np.hanning(z-c)[:,None]
pw=np.convolve(np.pad(pw,440,'edge'),np.ones(881)/881,'valid')[:,None];deep=lambda y:sosfiltfilt(butter(3,420,'low',fs=SR,output='sos'),y,axis=0)
for Y in(M,S):q=deep(Y);Y[:]=q*pw+(Y-q)*(HB+(1-HB)*pw)       # the deep part goes away (it makes a p sound like a b), the bright part only steps back, so nobody hears a hole
print('hissing sounds cleared at',[round(float(i*512/SR),2) for i in np.flatnonzero(np.diff((his>.5).astype(int))==1)]);print('word guard, average dip while talking (dB):',[round(float(20*np.log10(g[say>.5]).mean()),1) for g in gs])
f=int(.006*SR);mx=V+M+S;mx[-f:]*=np.linspace(1,0,f)[:,None];mx=np.tanh(mx*1.55)/1.55
if FRONT:      # same loudness as the finished story (its two level steps: 1.5248 in the mix, .7656 in master.sh), then the story itself, sample by sample as it was
    mx*=1.5248*.7656;mx[:90]*=np.linspace(0,1,90)[:,None];o=np.concatenate([mx,rd('audio/final.wav')]);print('peak of the opening %.3f, whole video %.2f s'%(np.abs(mx).max(),len(o)/SR))
    for n,y in(('opening',mx),('full',o)):w=wave.open(f'audio/{n}.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(np.round(y*32768),-32768,32767)).astype(np.int16).tobytes());w.close()
else:mx/=np.abs(mx).max()*1.06
if not FRONT:w=wave.open('audio/mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(mx,-1,1)*32767).astype(np.int16).tobytes());w.close()
if '--stems' in sys.argv:
    for n,y in(('v',V),('m',M),('s',S)):w=wave.open(f'audio/_{"o" if FRONT else ""}{n}.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
db=lambda x:20*np.log10(x+1e-9);on_=ev>.02;act=np.ones(N,bool);ph=lambda y:sosfiltfilt(butter(3,400,'high',fs=SR,output='sos'),y.mean(1));v,m_=V.mean(1),M.mean(1);vp,mp=ph(V),ph(M);vl=rms(v[on_]);vlp=rms(vp[on_])
print(f"music vs voice   while talking {db(rms(m_[on_&act]))-db(vl):.1f} dB   in gaps {db(rms(m_[~on_&act]))-db(vl):.1f} dB   phone band: talking {db(rms(mp[on_&act]))-db(vlp):.1f}  gaps {db(rms(mp[~on_&act]))-db(vlp):.1f}   effects while talking {db(rms(S.mean(1)[on_]))-db(vl):.1f}")
