"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json.
A line that is not recorded yet gets a guessed length, so pictures can be tried before the voices are ready."""
import wave,json,math,os,numpy as np
EST=dict(bahar=1.84,rule=2.4,call=2.35,saath=3.1,kya=1.02,roop=1.8,kahan=1.9,milg=.95,bhaago=.95,aagayi=1.4,ask=2.4);NM=list(EST)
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
G=lambda s:f'<s>{s}</s>'      # the thing that only looks like Mummy
# one caption step per spoken word
T={'bahar':['<i>Beta!</i>','<i>DARWAZA</i>','<i>DARWAZA kholo!</i>'],
 'rule':['Zombies','Zombies DEKH','Zombies DEKH nahi','Zombies DEKH nahi sakte...','sirf','sirf '+B('SUNTE'),'sirf '+B('SUNTE hain!')],
 'call':['Mummy','Mummy ka','Mummy ka '+B('CALL?!'),'Toh','Toh PHIR','Toh PHIR yeh','Toh PHIR yeh '+B('KAUN'),'Toh PHIR yeh '+B('KAUN hai?!')],
 'saath':[P('Beta!'),P('Jo'),P('Jo tumhare'),P('Jo tumhare SAATH'),P('Jo tumhare SAATH hai,'),P('woh'),P('woh MAIN'),P('woh MAIN NAHI'),P('woh MAIN NAHI hoon!')],
 'kya':[G('Kya'),G('Kya hua,'),G('Kya hua, beta?')],
 'roop':[P('Beta!'),P('Zombies'),P('Zombies ROOP'),P('Zombies ROOP badal'),P('Zombies ROOP badal rahe'),P('Zombies ROOP badal rahe hain!')],
 'kahan':[G('Beta...'),G('tum'),G('tum KAHAN'),G('tum KAHAN ho?')],
 'milg':[G('MIL'),G('MIL GAYE!')],
 'bhaago':[B('BHAAGO,'),B('BHAAGO,')+' beta!'],
 'aagayi':['Main','Main '+B('AA'),'Main '+B('AA GAYI,'),'Main '+B('AA GAYI,')+' beta!'],
 'ask':[B('BHAAG'),B('BHAAG')+' jaaun...','ya','ya '+B('CHUP'),'ya '+B('CHUP')+' rahun?!']}
for n,c in T.items():
    if len(W.get(n,[]))!=len(c):W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={'bahar':.25};C={'knock':0.};end=lambda n:L[n]+D[n];wd=lambda n,i:L[n]+W[n][i];dn=lambda x,g=.25:math.floor(x/g+1e-6)*g
# it starts where part 1 stopped: a knock, Mummy's voice outside, Mummy next to him
C['rule']=up(L['bahar']+D['bahar']+.6);L['rule']=C['rule']+.34
# they hide. "Zombies cannot see, they only hear!" And then his phone rings
C['tring']=up(end('rule')-.04);C['turn']=C['tring']+.5;C['ring']=C['turn']+1.;L['call']=C['ring']+.05
# Mummy is calling. But Mummy is standing behind him
C['saath']=up(end('call')+.12);L['saath']=C['saath']+.12;C['nahi']=dn(wd('saath',5)+.02);C['hand']=up(end('saath')+.06);L['kya']=C['hand']+.7
# whoever they hear, they become. The window full of Mummies, and then it bursts
C['roop']=up(end('kya')+.1);L['roop']=C['roop']+.12;C['burst']=max(up(end('roop')+.2),up(wd('roop',2)-.04)+1.25);C['dark']=C['burst']+1.;L['kahan']=C['dark']+.42
# not a breath. One drop of sweat
C['near']=up(end('kahan')+.05);C['drop']=C['near']+1.;C['tip']=C['drop']+.5;C['mil']=C['tip']+.5;L['milg']=C['mil']+.1
# somebody tears the door open. Up the stairs, out on the roof
C['kick']=up(end('milg')+.03);L['bhaago']=C['kick']+.35;C['chase']=up(end('bhaago')+.12);C['slam']=C['chase']+2.5;C['hug']=C['slam']+.75;L['aagayi']=C['hug']+.75
# saved? The phone rings again. His question is the last thing we hear
C['again']=up(end('aagayi')+.2);C['ask']=C['again']+1.;L['ask']=C['ask']+.15;dur=up(end('ask')+.3)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.append([C['rule']+.04,L['rule'],'Shhh!']);caps.append([.02,L['bahar'],B('KNOCK KNOCK!')]);caps.append([C['tring']+.03,C['turn'],P('TRRRING!')]);caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
