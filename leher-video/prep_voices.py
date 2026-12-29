"""Turn the chosen raw takes into final lines: python3 prep_voices.py <folder with raw takes> name=piece[+piece...] ...
piece = take@from-to            seconds inside the raw take (the voice tool often adds noise after the last word)
        other:take@from-to      a take that was saved under another name
        /path/line.wav@from-to  a piece of a line that is already finished
        ...~a-b,c-d             also remove the silent gaps from a to b and from c to d (seconds of the raw take)
Pieces are joined in order. PITCH: boy lines get the cute pitch, the small wave is tiny, her Mummy is huge (plain resampling keeps them crisp).
Silence at both ends is trimmed, every line gets the same loudness, everything becomes 44.1 kHz mono."""
import sys,subprocess,os,tempfile,numpy as np,wave
src=sys.argv[1];OUT=os.environ.get('OUT','audio');PITCH=dict(kya=1.10,paas=1.10,badi=1.10,suraj=1.10,jeet=1.07,sorry=1.32,beti=.87)
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()
def wr(f,y,sr):
    w=wave.open(f,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
def ff(y,sr,af):
    a,b=tempfile.mktemp('.wav'),tempfile.mktemp('.wav');wr(a,y,sr);subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-af',af,'-ar','44100','-ac','1','-c:a','pcm_s16le',b],check=True);z=rd(b)[0];os.remove(a);os.remove(b);return z
def piece(n,p):
    p,_,gap=p.partition('~');f,_,rng=p.partition('@');take,_,k=f.rpartition(':');y,sr=rd(f if f.endswith('.wav') else f'{src}/{take or n}_{k}.wav');a,b=(map(float,rng.split('-')) if rng else (0,len(y)/sr));x=int(.012*sr);r=np.linspace(0,1,x);y=y[:int(b*sr)]
    for g in sorted(gap.split(','),reverse=True) if gap else []:
        p,q=[int(float(v)*sr) for v in g.split('-')];y=np.concatenate([y[:p-x],y[p-x:p]*(1-r)+y[q-x:q]*r,y[q:]])
    y=y[int(a*sr):].copy();h=int(.004*sr);y[:h]*=np.linspace(0,1,h);y[-h:]*=np.linspace(1,0,h);return y if sr==44100 else ff(y,sr,'aresample=44100:resampler=soxr')
def level(y):return y*.13/np.sqrt(np.mean(y[np.abs(y)>.02]**2))
for a in sys.argv[2:]:
    n,_,ps=a.partition('=');y=np.concatenate([level(piece(n,p)) for p in ps.split('+')]);sr=44100
    if n in PITCH:y=ff(y*.7,sr,f'asetrate={round(44100*PITCH[n])},aresample=44100:resampler=soxr')
    h=441;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y)-h,h)]);on=np.where(e>max(e.max()*.02,.0025))[0]
    i,j=max(0,on[0]*h-int(.012*sr)),min(len(y),(on[-1]+1)*h+int(.05*sr));y=y[i:j].copy();y[:200]*=np.linspace(0,1,200);k=int(.04*sr);y[-k:]*=np.linspace(1,0,k)
    y=level(y);y=np.tanh(y*1.02) if np.abs(y).max()>.98 else y;wr(f'{OUT}/{n}.wav',y,sr);print(n,round(len(y)/sr,2),'s')
    if n=='beti':z=ff(y*.8,sr,'asetrate=22050,atempo=2.0,aresample=44100:resampler=soxr');wr(f'{OUT}/beti_low.wav',z,sr)      # the same words one octave lower, for the mix
