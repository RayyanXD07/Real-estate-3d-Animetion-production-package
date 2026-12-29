"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json.
A line that is not recorded yet gets a guessed length, so pictures can be tried before the voices are ready."""
import wave,json,math,os,numpy as np
EST=dict(call=2.35,saath=3.1,kya=1.02,sunti=2.5,kahan=1.9,milg=.95,bahar=1.84,aagayi=1.4,dmat=2.2);NM=list(EST)
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
def lips(y,sr):h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;return [round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
A={}
for n in NM:
    if os.path.exists(f'audio/{n}.wav'):A[n]=rd(n)
    else:x=np.arange(int(EST[n]*44100))/44100;A[n]=(.13*np.abs(np.sin(x*13))*np.sin(x*1400),44100);print('guessed:',n)
D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json')) if os.path.exists('audio/starts.json') else {}
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
B=lambda s:f'<b>{s}</b>'
P=lambda s:f'<u>{s}</u>'      # the voice on the phone
R=lambda s:f'<i>{s}</i>'      # the voice behind the door
G=lambda s:f'<s>{s}</s>'      # the thing that only looks like Mummy
# one caption step per spoken word
T={'call':['Mummy','Mummy ka','Mummy ka '+B('CALL?!'),'Toh','Toh PHIR','Toh PHIR yeh','Toh PHIR yeh '+B('KAUN'),'Toh PHIR yeh '+B('KAUN hai?!')],
 'saath':[P('Beta!'),P('Jo'),P('Jo tumhare'),P('Jo tumhare SAATH'),P('Jo tumhare SAATH hai,'),P('woh'),P('woh MAIN'),P('woh MAIN NAHI'),P('woh MAIN NAHI hoon!')],
 'kya':[G('Kya'),G('Kya hua,'),G('Kya hua, beta?')],
 'sunti':[P('Woh'),P('Woh DEKH'),P('Woh DEKH nahi'),P('Woh DEKH nahi sakti!'),P('Sirf'),P('Sirf SUNTI'),P('Sirf SUNTI hai!')],
 'kahan':[G('Beta...'),G('tum'),G('tum KAHAN'),G('tum KAHAN ho?')],
 'milg':[G('MIL'),G('MIL GAYE!')],
 'bahar':[R('Beta!'),R('DARWAZA'),R('DARWAZA kholo!')],
 'aagayi':['Main','Main '+B('AA'),'Main '+B('AA GAYI,'),'Main '+B('AA GAYI,')+' beta!'],
 'dmat':[P('Beta!'),P('DARWAZA'),P('DARWAZA MAT'),P('DARWAZA MAT kholna!')]}
for n,c in T.items():
    if len(W.get(n,[]))!=len(c):W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={'call':.05};C={'ring':0.};end=lambda n:L[n]+D[n];wd=lambda n,i:L[n]+W[n][i];dn=lambda x,g=.25:math.floor(x/g+1e-6)*g
# Mummy is calling. But Mummy is standing behind him
C['saath']=up(end('call')+.12);L['saath']=C['saath']+.12;C['nahi']=dn(wd('saath',5)+.02);C['hand']=up(end('saath')+.06);L['kya']=C['hand']+.8
# she is blind, she only hears. Then the lantern dies
C['sunti']=up(end('kya')+.12);L['sunti']=C['sunti']+.2;C['ear']=dn(wd('sunti',4)+.02);C['lamp']=up(end('sunti')+.05)
C['dark']=C['lamp']+1.;L['kahan']=C['dark']+.55;C['foot']=up(end('kahan')+.1);C['near']=C['foot']+.75
# not a breath. One drop of sweat
C['drop']=C['near']+1.25;C['tip']=C['drop']+.5;C['mil']=C['tip']+.75;L['milg']=C['mil']+.12;C['bang']=up(end('milg')+.1)
# somebody is at the door
C['snap']=C['bang']+.75;L['bahar']=C['snap']+.12;C['listen']=up(end('bahar')+.05);C['bolt']=C['listen']+1.25;C['look']=C['bolt']+1.25;C['out']=C['look']+.75
# saved. Really?
C['hug']=C['out']+1.25;L['aagayi']=C['hug']+.3;C['again']=up(end('aagayi')+.3);C['dmat']=C['again']+1.0;L['dmat']=C['dmat']+.1;C['quiz']=up(end('dmat')+.05);dur=C['quiz']+2.0
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
