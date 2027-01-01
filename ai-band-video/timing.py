"""When every line starts, when shots change, when captions show. 120 BPM grid (.25 s).
Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json."""
import wave,json,math,os,numpy as np
EST=dict(agar=3.6,chehra=3.0,arre=2.3,map=3.9,spam=3.2,lottery=1.8,bank=3.7,homework=2.6,raat=3.0,aap=3.0);NM=list(EST)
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
def say(*chunks):      # captions of one to three words. '*' before a word: yellow. '=' : a second Hindi word that belongs to the same caption (A I)
    out=[]
    for c in chunks:
        line=[]
        for w in c.split():
            if w!='=':line.append(B(w[1:]) if w[0]=='*' else w)
            out.append(' '.join(line))
    return out
T={'agar':say('Agar *AI','sirf *EK *DIN','ke liye *BAND','ho jaye...','toh *KYA hoga?'),
 'chehra':say('Sabse pehle','*PHONE','aapka *CHEHRA','*BHOOL jayega!'),
 'arre':say('Arre!','Ye mujhe *PEHCHAAN','kyun nahi raha?!'),
 'map':say('Phir *MAP ko','*TRAFFIC ka andaza','nahi hoga...','aur sadkein *JAAM!'),
 'spam':say('*SPAM rokne wala','koi nahi...','*LAAKHON *NAKLI message!'),
 'lottery':say('Maine *KAUN *SI','lottery *JEET *LI?!'),
 'bank':say('*BANK ka *AI','bhi *SO gaya','payment','*ATAK sakti hai'),
 'homework':say('Ab mera','*HOMEWORK...','*MAIN karunga?!'),
 'raat':say('Lekin raat','*BARAH baje','*AI *WAPAS aayega'),
 'aap':say('Kya aap *AI','ke *BINA','*EK *DIN','reh paoge?')}
for n,c in T.items():
    if len(W.get(n,[]))!=len(c):W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={};C={'hook':0.};end=lambda n:L[n]+D[n]
L['agar']=.1                                             # drone over the glowing city, midnight
C['phone']=up(end('agar')+.22);L['chehra']=C['phone']+.06   # morning: the phone does not know him
L['arre']=end('chehra')+.1
C['road']=up(end('arre')+.06);L['map']=C['road']+.06         # every road is full
C['spam']=up(end('map')+.3);L['spam']=C['spam']+.06        # the messages
L['lottery']=end('spam')+.16
C['bank']=up(end('lottery')+.02);L['bank']=C['bank']+.06    # the bank machine sleeps
C['home']=up(end('bank')+.14);L['homework']=C['home']+.12    # he has to do it himself
C['back']=up(end('homework')+.3);L['raat']=C['back']+.06   # midnight: everything comes back
C['eye']=up(end('raat')+.12)                                # his phone has something to say
C['ask']=C['eye']+1.75;L['aap']=C['ask']+.06
dur=up(end('aap')+.75)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=caps),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
