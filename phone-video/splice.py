"""Swap one badly said syllable for a clean one of the same voice.
python3 splice.py out.wav base.wav from-to donor.wav from-to   (seconds; pick the cuts in the short silences around the syllable)"""
import sys,wave,numpy as np
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()
out,b,ab,d,cd=sys.argv[1:6];y,sr=rd(b);z,s2=rd(d);assert sr==s2;(a1,a2),(c1,c2)=[[int(float(v)*sr) for v in x.split('-')] for x in(ab,cd)];x=int(.006*sr);r=np.sin(np.linspace(0,np.pi/2,x))**2
pk=lambda v:np.sort(np.sqrt(np.convolve(v**2,np.ones(400)/400,'same')))[int(len(v)*.93)];g=pk(y[a1:a2])/pk(z[c1:c2]);p=z[c1-x:c2+x]*g          # same loudness in the vowel
o=np.concatenate([y[:a1-x],y[a1-x:a1]*(1-r)+p[:x]*r,p[x:-x],p[-x:]*(1-r)+y[a2-x:a2]*r,y[a2:]])
w=wave.open(out,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(o,-1,1)*32767).astype(np.int16).tobytes());w.close();print(out,round(len(o)/sr,2),'s, donor gain',round(float(g),2))
