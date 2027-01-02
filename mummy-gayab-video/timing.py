"""When every line starts, when shots change, when captions show. 120 BPM grid (.25 s).
Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json."""
import wave,json,math,os,numpy as np
EST=dict(moza=2.2,agar=3.6,jannat=1.9,azadi=.9,kho=2.3,maggi=2.1,shaam=2.6,dhire=1.0,sawal=3.6);NM=list(EST)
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
T={'moza':say('*MUMMY!','Mera *MOZA','kahan hai?!'),
 'agar':say('Agar *MUMMY','sirf *EK *DIN','ke liye *GAYAB','ho jaye...','toh *KYA hoga?'),
 'jannat':say('Pehle *EK ghanta...','*JANNAT!'),
 'azadi':say('*AAZADI!!'),
 'kho':say('Phir ghar ki','har cheez','*KHO jayegi!'),
 'maggi':say('Maine toh sirf','*MAGGI banayi thi!'),
 'shaam':say('Shaam tak','*GHAR...','ghar *NAHI rahega!'),
 'dhire':say('Mummy...?'),
 'sawal':say('Aapki *MUMMY','*GAYAB ho jaye','toh *SABSE *PEHLE','kya *KHOYEGA?')}
for n,c in T.items():
    if len(W.get(n,[]))!=len(c):W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={};C={'hook':0.};end=lambda n:L[n]+D[n]
L['moza']=.06                                              # he shouts for the sock
L['agar']=max(end('moza')+.14,2.3)
C['azadi']=up(end('agar')+.1);L['jannat']=C['azadi']+.06      # one hour of heaven
L['azadi']=max(end('jannat')+.06,up(end('jannat')))
C['kho']=up(end('azadi')+.2);L['kho']=C['kho']+.06            # the cupboard
C['cook']=up(max(end('kho')+.3,C['kho']+3));L['maggi']=C['cook']+2.2    # cooker, boom, noodles
C['shaam']=up(end('maggi')+.12);L['shaam']=C['shaam']+.1
C['raat']=up(end('shaam')+.7);L['dhire']=C['raat']+.85
C['ask']=up(end('dhire')+.45+1.55);L['sawal']=C['ask']+.06
dur=up(end('sawal')+.45)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=caps),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
