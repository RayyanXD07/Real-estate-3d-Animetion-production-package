"""Makes the "loo" of the boy's "KHOLUN?" a little rounder, so nobody hears "kholo".
Only the first resonance of that one vowel is moved (540 Hz down to 400 Hz). Pitch, speed and the voice itself stay the same.
Run it once, right after prep_voices.py:   python3 vowel.py audio/khol.wav audio/khol.wav"""
import sys,wave,numpy as np
src,dst=sys.argv[1:3]
w=wave.open(src);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float).reshape(-1,w.getnchannels()).mean(1)/32768
T=[.285,.31,.33,.35,.37,.39,.43,.45]; OLD=[520,520,536,565,480,385,400,400]; GOAL=400; WIDTH=90          # when, where the resonance is now, where it should be
NEW=[OLD[0]]+[min(v,GOAL) for v in OLD[1:]]
t=np.arange(len(x))/sr;r=np.exp(-np.pi*WIDTH/sr);r2=r*r;c0,c1=(2*r*np.cos(2*np.pi*np.interp(t,T,f)/sr) for f in(OLD,NEW));g=(1-c1+r2)/(1-c0+r2)
y=x.copy()
for n in range(int(T[0]*sr),min(len(x),int((T[-1]+.02)*sr))):y[n]=g[n]*(x[n]-c0[n]*x[n-1]+r2*x[n-2])+c1[n]*y[n-1]-r2*y[n-2]
e=lambda v:np.sqrt((v[int(.3*sr):int(.42*sr)]**2).mean());y*=np.interp(t,[.28,.31,.42,.45],[1,min(1.5,e(x)/e(y)),min(1.5,e(x)/e(y)),1]);y/=max(1,np.abs(y).max()/.95)
o=wave.open(dst,'w');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((y*32767).astype(np.int16).tobytes());o.close()
