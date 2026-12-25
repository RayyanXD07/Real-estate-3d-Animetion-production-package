"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json."""
import wave,json,math,numpy as np
NM=['ghus','aaa','sach','accha','scroll','gm','charger','khaana','domin','ghusjao','arey','nikaal','domin2']
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
A={n:rd(n) for n in NM};D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json'))
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
L={'ghus':0.};C={'hook':0.,'tunnel':2.0,'home':2.75}
L['aaa']=1.3
L['sach']=C['home']+.42;C['sky']=up(L['sach']+D['sach']-.12)
L['accha']=C['sky']+.04;C['game']=up(L['accha']+D['accha']-.1)
C['dog']=C['game']+1.0;C['dance']=C['dog']+1.0;C['swipe']=C['dance']+1.0
L['scroll']=C['dog']+.3;C['swipe']=max(C['swipe'],up(L['scroll']+W['scroll'][2]-.15));C['type']=up(max(C['swipe']+.75,L['scroll']+D['scroll']+.02))
L['gm']=C['type']+.05;C['chat']=round((L['gm']+W['gm'][2]-.08)*30)/30
C['low']=up(max(C['chat']+1.75,L['gm']+D['gm']+.3))
L['charger']=C['low']+.15;C['dark']=up(L['charger']+D['charger']-.02);C['zap']=C['dark']+.5
C['khana']=C['zap']+1.25;L['khaana']=C['khana']+.25;C['domin']=up(L['khaana']+D['khaana']-.02);L['domin']=C['domin']+.1
C['lapse']=up(L['domin']+D['domin']-.05);C['grin']=C['lapse']+.75;L['ghusjao']=C['grin']+.2
C['msuck']=round((L['ghusjao']+D['ghusjao']-.12)*30)/30;L['arey']=C['msuck']+.02;C['inside']=up(L['arey']+D['arey']-.12);L['nikaal']=C['inside']+.06;C['loop']=up(L['nikaal']+D['nikaal']-.05);L['domin2']=C['loop']+.16;dur=up(L['domin2']+D['domin2']+.7)
B=lambda s:f'<b>{s}</b>'
T={'ghus':['Phone','mein','hi',B('GHUS'),B('GHUS JA!')],'sach':['Mummy!','Main',B('SACH'),B('SACH')+' mein',B('GHUS'),B('GHUS')+' gaya!'],'accha':['Accha','Accha hai!','Ab '+B('WAHIN'),B('WAHIN'),B('WAHIN')+' reh!'],
 'scroll':['Mummy!',B('SCROLL'),B('SCROLL')+' mat','mat karo!'],'gm':['Ruk…','sabko',B('GOOD'),B('GOOD MORNING'),'bhej','bhej doon!'],'charger':['Mummy!',B('CHARGER'),B('CHARGER')+' lagao!'],
 'khaana':['Mummy…',B('ROTI'),B('ROTI')+' do',B('ROTI')+' do na!'],'domin':[B('DO'),B('DO MINUTE!')],'ghusjao':['Phone','Phone mein','mein hi',B('GHUS'),B('GHUS JAO!')],'arey':['Arey!','Arey! Arey!',B('AREEEY!')],'nikaal':['Beta!','Bahar',B('NIKAAL!')],'domin2':[B('DO'),B('DO MINUTE!')]}
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.06,3),x])
caps.append([L['aaa']+.12,2.7,'AAAAAAA!'])
caps.sort()
for c in caps:
    if c[0]<C['lapse']<c[1]:c[1]=C['lapse']
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
lip={}
for n,(y,sr) in A.items():
    h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;lip[n]=[round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
json.dump(lip,open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
