"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json."""
import wave,json,math,numpy as np
NM=['beta','daadhi','daadi','phir','shaadi','bas','daant','naye','dubla','chalo','bhool']
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
A={n:rd(n) for n in NM};D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json'))
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
L={'beta':0.};C={'hook':0.,'beard':2.0}
L['daadhi']=C['beard']+.06;C['daadi']=up(L['daadhi']+D['daadhi']-.06)
L['daadi']=C['daadi']+.1;C['phir']=up(L['daadi']+D['daadi']+.2)
L['phir']=C['phir']+.03;C['race1']=up(L['phir']+D['phir']-.08);C['shaadi']=C['race1']+1.25
L['shaadi']=C['shaadi']+.06;C['bas']=up(L['shaadi']+D['shaadi']-.05)
L['bas']=C['bas']+.05;C['race2']=up(L['bas']+D['bas']-.06);C['daant']=C['race2']+1.25
L['daant']=C['daant']+.06;C['naye']=up(L['daant']+D['daant']+.02)
L['naye']=C['naye']+.05;C['desert']=up(L['naye']+D['naye']+.04);C['dubla']=C['desert']+2.0
L['dubla']=C['dubla']+.18;C['chalo']=up(L['dubla']+D['dubla']-.05)
L['chalo']=C['chalo']+.08;C['step']=up(L['chalo']+D['chalo']-.02)
L['bhool']=C['step']+.85;C['loop']=up(L['bhool']+D['bhool']+.45);dur=C['loop']+.75
B=lambda s:f'<b>{s}</b>'
T={'beta':['Beta,','Beta, bas',B('DO'),B('DO MINUTE!')],'daadhi':['Mummy!','Meri',B('DAADHI'),B('DAADHI')+' aa',B('DAADHI')+' aa gayi!'],'daadi':[B('DAADI'),B('DAADI')+' aa',B('DAADI')+' aa gayi?!'],
 'phir':['Haan,','Haan, toh',B('PHIR'),B('PHIR')+' kya',B('PHIR')+' kya hua?'],'shaadi':['Mummy!',B('SHAADI'),B('SHAADI')+' ki',B('SHAADI')+' ki umar',B('NIKAL'),B('NIKAL GAYI!')],'bas':['Bas',B('DO'),B('DO MINUTE!')],
 'daant':['Mummy!','Mere',B('DAANTON'),B('DAANTON')+' ko',B('DAANTON')+' ko kya',B('DAANTON')+' ko kya hua?!'],'naye':['Koi','Koi baat','Koi baat nahi,',B('NAYE'),B('NAYE')+' aa',B('NAYE')+' aa jayenge!'],
 'dubla':['Haay','Haay Ram!','Kitna','Kitna '+B('DUBLA'),B('DUBLA')+' ho',B('DUBLA')+' ho gaya!'],'chalo':['Mummy,',B('CHALO'),B('CHALO')+' na!'],'bhool':['Arey!','Ek','Ek baat','Ek baat toh','batana',B('BHOOL'),B('BHOOL GAYI!')]}
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
lip={}
for n,(y,sr) in A.items():
    h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;lip[n]=[round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
json.dump(lip,open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
