"""Turn the chosen raw takes into final lines: python3 prep_voices.py <folder with raw takes> name=take@end ...
name=othername:take uses a take saved under another name.
end = where the last word stops in the raw take, in seconds (the voice tool often adds noise after it).
name=take@end~a-b,c-d also removes the silent gaps from a to b and from c to d seconds.
name=take@end^a:1.3 lets the pitch slide up to 1.3 times from second a (after the gaps are gone) to the end.
Boy lines get the cute pitch, silence is trimmed, everything becomes 44.1 kHz mono."""
import sys,subprocess,os,tempfile,numpy as np,wave
src=sys.argv[1];BOY=dict(help=1.07,call=1.10,teen=1.07,dono=1.10,test=1.07,sar=1.10,teeno=1.07,light=1.07,batao=1.10,hb=.97,hc=1.04,s2=.97,s3=1.03)      # how much higher (and faster) the boy lines play: plain resampling keeps them crisp
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()
for a in sys.argv[2:]:
    n,k=a.split('=');take=n;take,_,k=k.rpartition(':') if ':' in k.split('@')[0] else (n,'',k);k,_,up=k.partition('^');k,_,gap=k.partition('~');k,_,end=k.partition('@');f=f'{src}/{take}_{k}.wav';t=tempfile.mktemp('.wav');y,sr=rd(f);x=int(.012*sr);r=np.linspace(0,1,x)
    if end:y=y[:int(float(end)*sr)]
    for g in sorted(gap.split(','),reverse=True) if gap else []:
        p,q=[int(float(v)*sr) for v in g.split('-')];y=np.concatenate([y[:p-x],y[p-x:p]*(1-r)+y[q-x:q]*r,y[q:]])
    if up:p,q=map(float,up.split(':'));p=int(p*sr);sp=np.linspace(1,q,len(y)-p);pos=p+np.cumsum(sp)-1;pos=pos[pos<len(y)-1];y=np.concatenate([y[:p],np.interp(pos,np.arange(len(y)),y)])
    f=tempfile.mktemp('.wav');w=wave.open(f,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
    af=f'aresample=44100:resampler=soxr,asetrate={round(44100*BOY[n])},aresample=44100:resampler=soxr' if n in BOY else 'anull'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'-ar','44100','-ac','1','-c:a','pcm_s16le',t],check=True)
    y,sr=rd(t);os.remove(t);os.remove(f);h=441;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y)-h,h)]);on=np.where(e>max(e.max()*.02,.0025))[0]
    i,j=max(0,on[0]*h-int(.012*sr)),min(len(y),(on[-1]+1)*h+int(.05*sr));y=y[i:j].copy();y[:200]*=np.linspace(0,1,200);k=int(.04*sr);y[-k:]*=np.linspace(1,0,k)
    y*=.13/np.sqrt(np.mean(y[np.abs(y)>.02]**2));y=np.tanh(y*1.02) if np.abs(y).max()>.98 else y
    w=wave.open(f'{os.environ.get("OUT","audio")}/{n}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close();print(n,round(len(y)/sr,2),'s')
