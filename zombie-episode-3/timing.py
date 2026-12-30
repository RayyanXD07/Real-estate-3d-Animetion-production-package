"""Part 3: when every line starts, when shots change, when captions show. 120 BPM grid (.25 s).
Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json."""
import wave,json,math,os,numpy as np
EST=dict(baj=2.2,jao=1.7,asli=1.4,mera=1.1,awaz=2.4,dhad=2.4,nish=1.2,upar=2.0,rahogi=2.9);NM=list(EST)
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
def lips(y,sr):h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;return [round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
A={}
for n in NM:
    if os.path.exists(f'audio/{n}.wav'):A[n]=rd(n)
    else:x=np.arange(int(EST[n]*44100))/44100;A[n]=(.13*np.abs(np.sin(x*13))*np.sin(x*1400),44100);print('guessed:',n)
D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json')) if os.path.exists('audio/starts.json') else {}
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
B=lambda s:f'<b>{s}</b>'
M=lambda s:f'<i>{s}</i>'      # Mummy
def steps(words,hi=(),wrap=lambda s:s):
    out=[];line=[]
    for i,w in enumerate(words):line.append(B(w) if i in hi else w);out.append(wrap(' '.join(line)))
    return out
T={'baj':steps('Phone BAJ raha hai...'.split(),(1,))+steps('sab SUN lenge!'.split(),(1,)),
 'jao':['Jao!']+steps('AWAAZ ke peeche jao!'.split(),(0,)),
 'asli':steps('Aap... ASLI Mummy ho?'.split(),(1,)),
 'mera':steps('Mera BETA...'.split(),(1,),M),
 'awaz':['Mummy...']+steps('itni AWAAZ kyun aa rahi hai?'.split(),(1,)),
 'dhad':steps('Mujhe aapki DHADKAN'.split(),(2,))+steps('sunai de rahi hai!'.split()),
 'nish':steps('Beta... yeh NISHAAN!'.split(),(2,),M),
 'upar':steps('Woh zombie ko UPAR nahi lenge!'.split(),(3,),M),
 'rahogi':['Mummy...']+steps('aap JAOGI,'.split(),(1,))+steps('ya mere SAATH rahogi?'.split(),(2,))}
for n,c in T.items():
    if len(W.get(n,[]))!=len(c):W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={};C={'hook':0.};end=lambda n:L[n]+D[n]
L['baj']=.12                                             # the phone rings on the roof, next to the fake Mummy
C['throw']=up(end('baj')+.05);L['jao']=C['throw']+.25    # he throws it off the roof
C['dive']=up(end('jao')+.06)                             # all of them jump after the sound
C['ladder']=C['dive']+2.0;L['asli']=C['ladder']+1.6      # a second Mummy comes down, finger on her lips
C['toy']=up(end('asli')+.1);L['mera']=C['toy']+1.35       # his toy. Only the real one has it
C['awaz']=up(end('mera')+.35);L['awaz']=C['awaz']+.45     # too much sound
C['heart']=up(end('awaz')+.08);L['dhad']=C['heart']+.1
C['mark']=up(end('dhad')+.1);L['nish']=C['mark']+.35      # the scratch, the ears
C['upar']=up(end('nish')+.6);L['upar']=C['upar']+.15      # they will not take him
C['choose']=up(end('upar')+.1);L['rahogi']=C['choose']+.15
dur=up(end('rahogi')+.6)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=caps),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
