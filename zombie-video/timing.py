"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json.
A line that is not recorded yet gets a guessed length, so pictures can be tried before the voices are ready."""
import wave,json,math,os,numpy as np
EST=dict(awaaz=1.45,sunle=1.0,kya=.85,peeche=1.2,dekh=2.3,hic=.3,saans=.95,hik=.42,chap=1.3,knock=1.75,bahar=1.8,khol=1.25);NM=list(EST)
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
def lips(y,sr):h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;return [round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
A={}
for n in NM:
    if os.path.exists(f'audio/{n}.wav'):A[n]=rd(n)
    else:x=np.arange(int(EST[n]*44100))/44100;A[n]=(.13*np.abs(np.sin(x*13))*np.sin(x*1400),44100);print('guessed:',n)
D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json')) if os.path.exists('audio/starts.json') else {}
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
B=lambda s:f'<b>{s}</b>'
R=lambda s:f'<i>{s}</i>'      # the voice behind the door
T={'awaaz':['Beta!',B('AWAAZ'),B('AWAAZ')+' mat',B('AWAAZ')+' mat karna!'],'sunle':['Woh','Woh '+B('SUN'),'Woh '+B('SUN LENGE!')],'kya':['Kya','Kya hua,','Kya hua, beta?'],'peeche':['Mummy!',B('PEECHE!!')],
 'dekh':['Yeh','Yeh '+B('DEKH'),'Yeh '+B('DEKH')+' nahi','Yeh '+B('DEKH')+' nahi sakte!','Sirf','Sirf '+B('SUNTE'),'Sirf '+B('SUNTE')+' hain!'],'hic':[B('HIC!')],'saans':['Saans','Saans '+B('ROKO!')],'hik':[B('HIC!!')],'chap':['Ab','Ab '+B('CHAPPAL'),'Ab '+B('CHAPPAL')+' bolegi!'],
 'knock':['Mummy!','Zombie','Zombie '+B('KNOCK'),'Zombie '+B('KNOCK')+' nahi','Zombie '+B('KNOCK')+' nahi karte!'],'bahar':[R('Beta!'),R('DARWAZA'),R('DARWAZA kholo!')],'khol':[B('KHOLUN'),B('KHOLUN')+' ya',B('KHOLUN')+' ya '+B('NAHI?')]}
for n,c in T.items():
    if len(W.get(n,[]))!=len(c):W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={'awaaz':.06};C={'look':0.};end=lambda n:L[n]+D[n]
# the hook
C['street']=up(end('awaaz')-.06);L['sunle']=C['street']+.12;C['hand']=up(end('sunle')+.02);C['mmm']=C['hand']+1.0;C['kya']=C['mmm']+.75;L['kya']=C['kya']+.05
C['shout']=up(end('kya')+.1);L['peeche']=C['shout']+.04;C['turn']=up(end('peeche')-.02);C['rush']=C['turn']+1.0
# they all run into the glass. They are blind. Hiccup, hold your breath, a bigger hiccup, the glass is about to break
C['slam']=C['rush']+1.0;C['dekh']=C['slam']+1.0;L['dekh']=C['dekh']+.12;C['hic']=up(end('dekh')+.02);L['hic']=C['hic']+.3;C['heads']=C['hic']+.75;C['saans']=C['heads']+.75;L['saans']=C['saans']+.1
C['puff']=up(end('saans')+.05);L['hik']=C['puff']+.5;C['krack']=C['puff']+.75
# the chappal
C['chap']=C['krack']+.75;L['chap']=C['chap']+.27;C['fly']=up(end('chap')+.02);C['alarm']=C['fly']+1.5;C['phew']=C['alarm']+1.25
# somebody knocks, with Mummy's voice
C['knock']=C['phew']+1.0;C['nahi']=C['knock']+1.0;L['knock']=C['nahi']+.08;C['under']=up(end('knock')+.02);C['voice']=C['under']+1.25;L['bahar']=C['voice']+.1
C['faces']=max(C['voice']+.5,math.floor((L['bahar']+W['bahar'][1])/.25+1e-6)*.25);C['end']=up(end('bahar')+.05);L['khol']=C['end']+.12;dur=up(end('khol')+1.1)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+(.35 if n in('hic','hik') else .1),3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
for a in caps:      # a caption never stays on after the cut
    nx=[c for c in C.values() if c>a[0]+.034]
    if nx and a[2]!=R('Beta!'):a[1]=round(min(a[1],min(nx)-.001),3)
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
