"""Voices + music + effects -> audio/mix.wav, then prints how loud the music sits against the voice.
Target taken from the channel's own videos: music about 8-9 dB under the voice while someone talks, 4-6 dB under in the gaps."""
import json,wave,sys,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
TM=json.load(open('audio/timing.json'));SR=44100;DUR=TM['dur'];N=int(round(DUR*SR));C=TM['cuts'];L={k:v[0] for k,v in TM['lines'].items()};LD={k:v[1] for k,v in TM['lines'].items()};W=TM['words'];wd=lambda n,i:L[n]+W[n][i]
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
# 1 hook: whoosh back, running feet, days and people fly past with a clock that runs mad, then the beard springs out
sh=wd('beta',3)+.12;wh(.3,.3,.34);[fx(knock(170),x,.22) for x in(.36,.45,.54,.63)]
x=.5;d=.125
while x<sh-.03:tk(x,.17,int(x*8)%2==0);x+=d;d=max(.035,d*.86)
for k,x in enumerate((.62,.78,.92,1.05,1.17)):fx(sweep(.2,700,2800),x-.1,.17,(-1)**k*.75)
fx(sweep(sh-.5,300,3600,1.6,.94,1.5),.5,.3);hitf(sh,.62);fx(boing(170,.6),sh+.02,.44);fx(sweep(.3,3200,300,1.2,.15),sh,.34);fx(cloth(.22),sh+.03,.2)
# 2 beard
b=C['beard'];wh(b+.04,.3,.24,False);wh(b+.26,.22,.22);w=[wd('daadhi',i) for i in range(5)];wh(w[1]+.04,.24,.2);wh(w[2]-.04,.28,.22);low(w[2],.4);fx(cloth(.2),w[1]+.02,.14);fx(squeak(),w[3]+.04,.09);wh(C['daadi']-.06,.32,.26)
# 3 daadi: shock, dupatta, bell
s=C['daadi'];w=[wd('daadi',i) for i in range(3)];hitf(s+.02,.42);fx(cloth(.32),w[1]-.12,.34);fx(ding(1046,.8),w[1]+.1,.1);wh(ED('daadi')+.12,.26,.24,False);fx(cloth(.26),ED('daadi')+.08,.24)
# 4 gossip
s=C['phir'];wh(s+.06,.28,.24);w=[wd('phir',i) for i in range(5)];wh(w[2]+.02,.26,.22);fx(ding(2300,.12),w[2]+.1,.05);wh(C['race1']-.05,.28,.24)
# 5 thirty years: towers rise, a tree cracks out of the bag, hair pops off, moustache and belly pop on
a,z=C['race1'],C['shaadi'];D=z-a;orbit(a,z,.3);fx(nm(lp(rng.normal(size=int(D*SR)),140))*np.linspace(.3,1,int(D*SR)),a,.24);x=a;k=0
while x<z-.05:tk(x,.15,k%2==0);x+=.0625;k+=1
for i in range(9):fx(pop(700+i*90,.06),a+D*.42+i*.03,.17,rng.uniform(-.5,.5))
fx(slide(200,520,.4),a+D*.22,.12);fx(boing(130,.45),a+D*.56,.34);fx(pop(420,.09),a+D*.66,.3);hitf(z,.44)
# 6 shaadi: ring arrives, grows bored, flies away
w=[wd('shaadi',i) for i in range(6)];wh(z+.08,.26,.22);fx(plop(120),z+.1,.24);fx(plop(140),z+.24,.18);wh(w[1]-.08,.26,.2);fx(ding(1568,.5),w[1]-.12,.12);fx(ding(2093,.6),w[1]-.04,.12);fx(flutter(1.0),w[1]-.05,.07,.5)
wh(w[4]+.05,.28,.24);fx(flutter(.95,15,24),w[4]-.02,.2,.4);fx(slide(620,2100,.7),w[4]+.1,.13,.4);wh(C['bas']-.06,.3,.24)
# 7 bas do minute
w=[wd('bas',i) for i in range(3)];wh(C['bas']+.1,.24,.2);wh(w[1]-.05,.3,.22);low(w[1],.44);fx(pop(520,.07),w[1]-.02,.18)
# 8 forty more years: into neon
a,z=C['race2'],C['daant'];D=z-a;orbit(a,z,.3);m=a+D/2;x=a;k=0
while x<z-.05:tk(x,.14,k%2==0);x+=.0625;k+=1
fx(zap(.3),m,.26);hitf(m,.4);fx(slide(240,1500,.34),m+.02,.12);fx(sweep(.55,400,2600,1.4,.8),m+.04,.2);hitf(z,.36)
# 9 teeth
w=[wd('daant',i) for i in range(6)];tb=w[1]-.2;wh(z+.08,.24,.2,False);wh(z+.3,.26,.24);fx(pop(300,.1),tb,.5);fx(thud(90,.3),tb,.44);fx(sweep(.28,2600,500,1.3,.2),tb,.26)
for i in range(9):
    vy=.9+(i%3)*.55;x=tb+i*.045;ld=x+(vy+np.sqrt(vy*vy+2*17*4.75))/17;p=np.cos(i*2.4)*.6;fx(pop(900+i*70,.05),x,.17,p);fx(bonk(900+(i*37)%260),ld,.24,p);fx(bonk(1000+(i*53)%300),ld+.3,.1,p)
wh(w[2]-.02,.26,.22);low(w[2],.36);wh(w[5],.2,.2);fx(sweep(.9,260,1100,1.6,.5),z+1.3,.09,-.5)
# 10 naye: robot vegetable seller
s=C['naye'];w=[wd('naye',i) for i in range(6)];wh(s,.3,.26);wh(w[3]-.02,.26,.22);low(w[3],.36);wh(w[4]+.16,.24,.22);fx(servo(.4),w[3]+.14,.08)
for i,f in enumerate((1568,1976,1760,2349)):fx(beep(f,.06),w[4]+.36+i*.08,.08)
fx(sweep(.4,500,5200,1.3,.94,1.4),C['desert']-.4,.36)
# 11 a thousand years: boom, wind, chattering teeth, a dog
s=C['desert'];z=C['dubla'];fx(thud(44,1.1,.25),s,.8);fx(sweep(.8,2400,200,1.1,.06),s,.36);fx(wind(z-s+.4),s,.3)
for i in range(9):fx(bonk(760+(i%2)*90),s+.05+i*.045,.13)
a0,a1,a2=s+.42,s+.86,s+1.2
for i in range(9):fx(knock(150),a0+.04+i*.05,.16,.7-i*.06)
fx(yap(),a0+.06,.16,.6);fx(yap(600),a0+.24,.18,.5);fx(bonk(420),a1,.4);fx(growl(.36),a1+.01,.3);[fx(bonk(560+40*(i%2)),a1+.05+i*.065,.13) for i in range(5)]
fx(pop(340,.12),a2,.5);fx(bonk(380),a2+.01,.4);fx(slide(500,1500,.2),a2+.02,.12)
for i in range(11):fx(knock(150),a2+.1+i*.05,.15*(1-i*.05),min(.9,.2+i*.09))
for i in range(3):x=a2+np.pi/9*(i+1);(x<z-.03) and fx(bonk(300),x,.26)
wh(z-.08,.28,.24)
# 12 dubla
s=C['dubla'];w=[wd('dubla',i) for i in range(6)];hitf(w[0]-.04,.36);wh(w[0]-.02,.3,.22);wh(w[2]+.04,.26,.24);wh(w[3]+.02,.26,.22);low(w[3],.4);fx(wind(C['step']-s),s,.12)
for i in range(4):fx(bonk(640+i*60),ED('dubla')-.02+i*.05,.16)
# 13 chalo
w=[wd('chalo',i) for i in range(3)];wh(C['chalo']+.08,.26,.22);wh(w[1]+.02,.26,.22);low(w[1],.38);wh(C['step']-.06,.24,.22)
# 14 one step, silence, "Arey!", the jaw
s=C['step'];w=[wd('bhool',i) for i in range(7)];fx(cloth(.24),s+.05,.2);fx(thud(80,.3),s+.33,.6);tk(s+.5,.34);tk(s+.75,.34,False);fx(wind(C['loop']-s),s,.13);hitf(w[0]-.03,.46);wh(w[0]+.02,.3,.2);wh(w[1]+.06,.3,.26);[fx(knock(170),w[1]-.06+i*.07,.18) for i in range(4)]
j0=w[5];T1=np.sqrt(2*4.15/26);fx(pop(260,.1),j0,.4);fx(slide(1300,260,T1),j0+.02,.17);fx(bonk(330),j0+T1,.62);fx(thud(110,.2),j0+T1,.4);fx(bonk(420),j0+T1+.26,.3);fx(bonk(470),j0+T1+.36,.16);wh(j0+.95,.24,.22);[fx(squeak(),x,.1) for x in(j0+1.05,)]
# 15 back to the first frame
o=C['loop'];wh(o+.05,.28,.24);fx(sweep(.55,420,4200,1.5,.93,1.4),o+.18,.36);fx(ding(1568,.3),o+.28,.12);fx(ding(2093,.4),o+.36,.12)
# ---------- voices: all lines equally loud, clear and close
for k,t in L.items():
    y=rd(f'audio/{k}.wav');y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.62,1.25)**.55
    pr=bp(y,2200,5200,1);y=y+.34*pr;put(V,y,t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(phir=1,shaadi=2.5,bas=2,naye=1.5,desert=-2,dubla=-.5,chalo=0,step=-.5);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
for n in names:
    a,z=int(C[n]*SR),min(N,int(end[n]*SR))
    if TG.get(n,0) is None:continue
    gain[a:z]=.05*10**(TG.get(n,0)/20)/max(rms(MB[a:z]),1e-4)
k=int(.02*SR);gain=np.convolve(np.pad(gain,k,'edge'),np.ones(2*k+1)/(2*k+1),'valid');gain=np.minimum(gain,8);M*=gain[:,None]
ev=np.convolve(np.abs(V.mean(1)),np.ones(3528)/3528,'same');talk=np.clip(ev/.045,0,1);sm=np.convolve(np.pad(talk,(2205,2205),'edge'),np.ones(4411)/4411,'valid')
MG=float(sys.argv[1]) if len(sys.argv)>1 else 1.;M*=(MG*(1-.2*sm))[:,None];S*=(.62*(1-.2*sm))[:,None]
# word guard: while a word is said, music and effects are held a set distance (dB) under the voice in every pitch range, and only there. Between words they come straight back.
from scipy.signal import stft,istft
from scipy.ndimage import maximum_filter1d,uniform_filter1d
G=dict(nperseg=2048,noverlap=1536,fs=SR);sp=lambda y:stft(y.T,**G)[2];SAY=np.zeros(N)
for k,t in L.items():
    i=int(t*SR);SAY[max(0,i-int(.03*SR)):i+int((LD[k]+.02)*SR)]=1
Fv,Fm,Fs=sp(V),sp(M),sp(S);fq=np.fft.rfftfreq(2048,1/SR);nf=Fv.shape[-1];say=np.interp(np.arange(nf)*512,np.arange(N),SAY);vt=np.sqrt((np.abs(Fv)**2).sum(1).mean(0));say=uniform_filter1d(say*maximum_filter1d((vt>.035*vt.max()).astype(float),9),7)      # off again in the pauses inside a line
ED=[(120,350,5),(350,900,9),(900,2000,13),(2000,3800,13),(3800,8000,11)];ctr=[];gs=[]
for lo,hi,x in ED:
    sel=(fq>=lo)&(fq<hi);e=lambda F:np.sqrt((np.abs(F[:,sel])**2).mean((0,1)));ve=uniform_filter1d(maximum_filter1d(e(Fv),13),7);be=uniform_filter1d(maximum_filter1d(e(Fm+Fs),5),5);g=np.clip(ve*10**(-x/20)/np.maximum(be,1e-9),.12,1);gs.append(1-say*(1-g));ctr.append(np.sqrt(lo*hi))
gf=np.exp(np.array([np.interp(np.log(np.maximum(fq,20)),np.log(ctr),np.log(c)) for c in np.array(gs).T])).T;
# hissing sounds (s, ch, f, sh): a hi-hat on top turns "sach" into "stach", so the top end clears for that instant
ee=lambda a,b:np.sqrt((np.abs(Fv[:,(fq>=a)&(fq<b)])**2).mean((0,1)));hs,vo=ee(3500,9500),ee(200,1000);his=((hs>.32*vo)&(hs>.12*hs.max())&(say>.3)).astype(float);his=uniform_filter1d(maximum_filter1d(his,9),5);gf=gf*(1-np.clip((np.log2(np.maximum(fq,20)/1800)),0,1)[:,None]*.78*his[None])
bk=lambda F:istft(F*gf[None],**G)[1].T[:N]
M=bk(Fm);S=bk(Fs);print('hissing sounds cleared at',[round(float(i*512/SR),2) for i in np.flatnonzero(np.diff((his>.5).astype(int))==1)]);print('word guard, average dip while talking (dB):',[round(float(20*np.log10(g[say>.5]).mean()),1) for g in gs])
f=int(.004*SR);mx=V+M+S;mx[-f:]*=np.linspace(1,.6,f)[:,None];mx=np.tanh(mx*1.55)/1.55;mx/=np.abs(mx).max()*1.06
w=wave.open('audio/mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(mx,-1,1)*32767).astype(np.int16).tobytes());w.close()
if '--stems' in sys.argv:
    for n,y in(('v',V),('m',M),('s',S)):w=wave.open(f'audio/_{n}.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
db=lambda x:20*np.log10(x+1e-9);on_=ev>.02;act=np.ones(N,bool);ph=lambda y:sosfiltfilt(butter(3,400,'high',fs=SR,output='sos'),y.mean(1));v,m_=V.mean(1),M.mean(1);vp,mp=ph(V),ph(M);vl=rms(v[on_]);vlp=rms(vp[on_])
print(f"music vs voice   while talking {db(rms(m_[on_&act]))-db(vl):.1f} dB   in gaps {db(rms(m_[~on_&act]))-db(vl):.1f} dB   phone band: talking {db(rms(mp[on_&act]))-db(vlp):.1f}  gaps {db(rms(mp[~on_&act]))-db(vlp):.1f}   effects while talking {db(rms(S.mean(1)[on_]))-db(vl):.1f}")
