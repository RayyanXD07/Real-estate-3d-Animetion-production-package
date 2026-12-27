"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json."""
import wave,json,math,numpy as np
NM=['btn','ghaas','dahi','gadha','dona','ped','ugte','ugte2','kahan']
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
A={n:rd(n) for n in NM};D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json'))
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
L={};C={'hook':0.};L['btn']=0.
C['ghaas']=up(L['btn']+D['btn']+.3);L['ghaas']=C['ghaas']+.04
C['field']=up(L['ghaas']+D['ghaas']-.06);C['dahi']=C['field']+1.0
L['dahi']=C['dahi']+.03;C['taste']=up(L['dahi']+D['dahi']-.22);C['gadha']=C['taste']+.75
L['gadha']=C['gadha']+.04;C['dona']=up(L['gadha']+D['gadha']+.45)
L['dona']=C['dona']+.05;C['ped']=up(L['dona']+D['dona']-.04)
L['ped']=C['ped']+.05;C['sprout']=up(L['ped']+D['ped']-.02);C['tree']=C['sprout']+.75;C['out']=C['tree']+.5;C['glee']=C['out']+.75
L['ugte']=C['glee']+.03;L['ugte2']=L['ugte']+D['ugte']+.045;C['kahan']=up(L['ugte2']+D['ugte2']-.06)
L['kahan']=C['kahan']+.02;dur=up(L['kahan']+D['kahan']+.02)
B=lambda s:f'<b>{s}</b>'
T={'btn':['Aankhen','Aankhen hain','Aankhen hain ya',B('BUTTON?!')],'ghaas':['Dimaag',B('GHAAS'),B('GHAAS')+' charne',B('GHAAS')+' charne gaya',B('GHAAS')+' charne gaya hai?!'],
 'dahi':['Muh','Muh mein',B('DAHI'),B('DAHI')+' jama',B('DAHI')+' jama hai?!'],'gadha':[B('GADHA'),B('GADHA')+' kahin',B('GADHA')+' kahin ka!'],
 'dona':['Mummy!',B('PAISE'),B('PAISE')+' do',B('PAISE')+' do na!'],'ped':['Paise','Paise kya',B('PED'),B('PED')+' par',B('PED')+' par ugte',B('PED')+' par ugte hain?!'],
 'ugte':[B('PAISE'),B('PED'),B('PED')+' pe',B('PED')+' pe ugte',B('PED')+' pe ugte hain!'],'ugte2':[B('PED'),B('PED')+' pe',B('PED')+' pe ugte',B('PED')+' pe ugte hain!'],
 'kahan':['Mummy!','Paise',B('KAHAN'),B('KAHAN')+' hain?!']}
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
