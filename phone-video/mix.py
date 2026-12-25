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
tg,tj=wd('ghus',3),wd('ghus',4);cur=tj+.13
wh(.12,.32,.3);wh(tg-.12,.3,.24);low(tg,.42);fx(zap(.17),tj+.01,.3);hitf(cur,.62);fx(ding(1760,.7),cur+.02,.1);suck(cur+.12,2.02,.44)
for i,x in enumerate((1.35,1.5,1.62,1.74)):fx(sweep(.16,900,2600),x,.14,(-1)**i*.6)
fx(sweep(.26,2600,260,1.2,.35),1.9,.42)
for i in range(4):fx(sweep(.24,700,2600),C['tunnel']+.04+i*.17,.24,(-1)**i*.7)
h=C['home'];fx(slide(1500,420,.33),h,.16);fx(boing(210,.5),h+.33,.3);hitf(h+.34,.42);on=L['sach'];wh(on,.3,.24);fx(knock(240),on+.01,.4)
kt=lambda a,z,g=.2:[fx(knock(290+20*(k%2)),x,g,(-1)**k*.35) for k in range(400) for x in[(np.pi/2+k*np.pi)/13] if a<x<z]
kt(on+.15,C['sky']-.05);wh(wd('sach',2)-.36,.22,.2);wh(wd('sach',4)-.1,.3,.26,False)
s=C['sky'];wh(s+.16,.34,.34);fx(thud(48,.8,.1),s+.06,.42);wh(wd('accha',2)-.08,.28,.22);low(wd('accha',2),.36);wh(wd('accha',3)-.08,.28,.22);low(wd('accha',3)+.02,.44)
sw=[x for x in(C['dog'],C['dance'],C['swipe'],C['swipe']+.22,C['swipe']+.42,C['swipe']+.6) if x<C['type']-.02]
for x in[C['game']]+sw:fx(sweep(.24,600,3800,1.6,.55),x-.13,.36);fx(click(1700),x+.02,.14)
g=C['game']
for x in(.22,.55,.72):fx(ding(1975,.18),g+x,.13);fx(ding(2637,.28),g+x+.07,.13)
fx(slide(330,880,.2),g+.42,.17);fx(squeak(),C['dog']+.2,.12);fx(squeak(),C['dog']+.42,.12);wh(C['dance']+.1,.2)
for x in(.125,.375,.625,.875):
    if C['type']+x<C['chat']:fx(click(2300),C['type']+x,.3);fx(pop(900,.05),C['type']+x,.14)
wh(C['type']+.12,.22)
for i in(2,3,4):x=wd('gm',i)+.13;fx(sweep(.14,900,3000),x-.13,.2);fx(slap(),x,.4);fx(thud(80,.3),x,.42)
R0=min(end['chat']-C['chat']-1.35,wd('gm',4)-C['chat']-.1)+C['chat']
for i in range(46):x=R0+.36+i/46*1.05+rng.random()*.05;(x<C['low']-.03) and fx(plop(190+rng.random()*170),x,.1+.05*rng.random(),rng.uniform(-.7,.7))
wh(C['low']-.16,.22);lw=C['low'];hitf(lw+.2,.4)
for i in range(5):
    x=lw+.02+i*.5;ov=any(L['charger']+a-.06<x+.1 and x<L['charger']+b for a,b in((0,.42),(W['charger'][1],W['charger'][2]+.45)));q_=.045 if ov else .13
    if x<C['dark']-.2:fx(beep(1568),x,q_);fx(beep(1245),x+.1,q_)
for i in(1,2):wh(wd('charger',i)-.09,.22,.18)
dk=C['dark'];fx(slide(620,70,.32),dk-.1,.22);fx(click(1500),dk,.3);fx(ding(2093,.16),dk+.05,.07);fx(ding(1760,.16),dk+.34,.07)
z=C['zap'];fx(click(1200),z-.05,.45);fx(zap(.5),z,.5);hitf(z+.03,.85);fx(sweep(.5,3800,300,1,.12),z,.34);fx(slide(500,1500,.24),z+.08,.15);fx(slide(1500,360,.22),z+.31,.15);fx(boing(180,.55),z+.52,.32);fx(thud(75,.35),z+.52,.55);wh(z+.68,.24,.22);fx(hp(rng.normal(size=int(.6*SR)),3500)*np.linspace(1,0,int(.6*SR))**2*.25,z+.62,.09)
wh(C['khana']+.1,.18);wh(C['khana']+.54,.26,.24);wh(wd('khaana',1)-.08,.2,.2);fx(growl(.62),L['khaana']+LD['khaana']-.16,.26);wh(C['domin']+.09,.22);fx(ding(1568,.3),L['domin']-.02,.08)
wh(C['lapse']+.08,.3,.4);fx(sweep(end['lapse']-C['lapse'],500,2600,1.4,.8),C['lapse'],.15)
q=C['grin'];g3,g4=wd('ghusjao',3),wd('ghusjao',4);wh(q+.05,.24,.2);wh(g3-.11,.28,.24);low(g3,.44);fx(zap(.17),g4+.03,.3);hitf(g4+.1,.6);suck(C['msuck']+.05,C['inside']-.24,.42);fx(pop(260,.16),C['inside']-.27,.4);fx(thud(150,.16),C['inside']-.06,.35)
i_=C['inside'];fx(knock(230),i_+.1,.45);hitf(i_+.1,.34);kt(i_+.2,C['loop']-.05);wh(wd('nikaal',1)-.08,.22,.2)
o=C['loop'];wh(o+.08,.26,.24);fx(ding(1568,.3),o+.08,.1);fx(ding(2093,.4),o+.16,.1);fx(sweep(.62,420,4200,1.5,.93,1.4),DUR-.62,.36)
# ---------- voices: all lines equally loud, clear and close
for k,t in L.items():
    y=rd(f'audio/{k}.wav');y=hp(y,95);a=np.abs(y)>.02;y=y*(.135/np.sqrt(np.mean(y[a]**2)));en=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same'));y=y*np.clip(.16/np.maximum(en,1e-4),.62,1.25)**.55
    pr=bp(y,2200,5200,1);y=y+.34*pr;put(V,y,t,.62 if k=='aaa' else .8 if k=='arey' else 1)
    if k=='accha':ir=rng.normal(size=int(.9*SR))*np.exp(-T(.9)*6.5);r=lp(fftconvolve(y,ir)[:len(y)+int(.4*SR)],3000);put(V,r*(.02/np.sqrt(np.mean(r**2))),t)
# ---------- music: lifted for phone speakers, one steady level through all styles, gently ducked under speech
M=rd('audio/music.wav')[:N].copy();M=np.pad(M,((0,N-len(M)),(0,0)));M=hp(M,70);M=M+.5*bp(M,700,3800,1)
TG=dict(dark=None,zap=-7,khana=-1.5,domin=-1,low=-.5);rms=lambda y:np.sqrt(np.mean(y**2)+1e-12);band=lambda y:sosfiltfilt(butter(3,[350,6000],'band',fs=SR,output='sos'),y.mean(1));MB=band(M);gain=np.ones(N)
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
    if k!='aaa':i=int(t*SR);SAY[max(0,i-int(.03*SR)):i+int((LD[k]+.02)*SR)]=1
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
db=lambda x:20*np.log10(x+1e-9);on_=ev>.02;act=np.ones(N,bool);act[int(C['dark']*SR):int((C['zap']+.6)*SR)]=False;ph=lambda y:sosfiltfilt(butter(3,400,'high',fs=SR,output='sos'),y.mean(1));v,m_=V.mean(1),M.mean(1);vp,mp=ph(V),ph(M);vl=rms(v[on_]);vlp=rms(vp[on_])
print(f"music vs voice   while talking {db(rms(m_[on_&act]))-db(vl):.1f} dB   in gaps {db(rms(m_[~on_&act]))-db(vl):.1f} dB   phone band: talking {db(rms(mp[on_&act]))-db(vlp):.1f}  gaps {db(rms(mp[~on_&act]))-db(vlp):.1f}   effects while talking {db(rms(S.mean(1)[on_]))-db(vl):.1f}")
