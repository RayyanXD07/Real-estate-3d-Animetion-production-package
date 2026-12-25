"""Repair a weak or broken hissing sound (s, f) in a finished line. The line keeps its length, so nothing else moves.
python3 bridge.py audio/sach.wav 0.989-1.024 1.022-1.187             the "s" was followed by a silent hole ("s..ach" is heard as "stach"): fill it with more of the same "s"
python3 bridge.py audio/ghusjao.wav audio/ghus.wav:0.034-0.070 0-0.08  the "f" was only a puff ("poon"): lay a clear "f" in front, coloured like the one in another line"""
import sys,wave,numpy as np
def rd(f):w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()
f,src,dst=sys.argv[1:4];y,sr=rd(f);y=y.copy();other=':' in src;sf,sp=src.rsplit(':',1) if other else (f,src);z_,_=rd(sf)
sec=lambda x:[int(float(v)*sr) for v in x.split('-')];a,b=sec(sp);c,d=sec(dst);s=z_[a:b]
n=512;W=np.hanning(n);mag=np.sqrt(np.mean([np.abs(np.fft.rfft(s[i:i+n]*W))**2 for i in range(0,len(s)-n,64)],0));rng=np.random.default_rng(3);L=d-c;o=np.zeros(L+2*n)
if other:mag[np.fft.rfftfreq(n,1/sr)<700]*=.15          # only the hiss, none of the other voice
for i in range(0,L+n,n//4):o[i:i+n]+=np.fft.irfft(mag*rng.normal(size=len(mag))*np.exp(2j*np.pi*rng.random(len(mag))),n)*W          # same colour, no repeats
o=o[n//2:n//2+L];o*=np.sqrt((s**2).mean())/np.sqrt((o**2).mean());t=np.arange(L)/sr;T=L/sr
o*=np.minimum(1,t/(.045 if other else .03))**1.2*(.72+.28*np.sin(np.pi*np.minimum(1,t/T)))*np.minimum(1,(T-t)/.014)
if other:k=int(.012*sr);y[c:d]*=1-.7*np.clip((d-c-np.arange(d-c))/k,0,1)          # the old puff steps back
else:
    k=int(.012*sr);q=y[d-int(.06*sr):d-int(.03*sr)];room=np.resize(np.concatenate([q,q[::-1]]),d-a);g=np.minimum(np.clip(np.arange(d-a)/k,0,1),np.clip((d-a-np.arange(d-a))/k,0,1));y[a:d]=y[a:d]*(1-g)+room*g          # quiet breath from the old hole
y[c:d]+=o;w=wave.open(f,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close();print(f,'new sound',round(T,3),'s')
