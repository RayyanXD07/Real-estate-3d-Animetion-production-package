"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json.
A line that is not recorded yet gets a guessed length, so pictures can be tried before the voices are ready."""
import wave,json,math,os,numpy as np
EST=dict(kya=1.3,samun=1.15,paas=1.5,nam=1.05,badi=1.55,pair=1.3,net=1.55,ruko=.55,dho=1.8,sorry=.8,suraj=1.9,beti=2.1,batao=.75,jeet=.95);NM=list(EST)
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
def lips(y,sr):h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;return [round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
A={}
for n in NM:
    if os.path.exists(f'audio/{n}.wav'):A[n]=rd(n)
    else:x=np.arange(int(EST[n]*44100))/44100;A[n]=(.13*np.abs(np.sin(x*13))*np.sin(x*1400),44100);print('guessed:',n)
D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json')) if os.path.exists('audio/starts.json') else {}
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
B=lambda s:f'<b>{s}</b>'
T={'kya':['Mummy!','Woh','Woh '+B('KYA'),'Woh '+B('KYA')+' hai?!'],'samun':[B('SAMUNDAR'),B('SAMUNDAR')+' hai,',B('SAMUNDAR')+' hai, beta!'],'paas':['Mummy!','Woh','Woh '+B('PAAS'),B('PAAS')+' aa',B('PAAS')+' aa rahi',B('PAAS')+' aa rahi hai!'],
 'nam':['Toh',B('NAMASTE'),B('NAMASTE')+' karo!'],'badi':['Mummy!','Woh','Woh bahut',B('BADI'),B('BADI')+' hai!'],'pair':['Toh',B('AASHIRWAAD'),B('AASHIRWAAD')+' lo!'],
 'net':['Arre!',B('NETWORK'),B('NETWORK')+' kahan',B('NETWORK')+' kahan gaya?!'],'ruko':[B('RUKO!!')],'dho':['Pehle','Pehle '+B('HAATH-'),'Pehle '+B('HAATH-PAIR'),B('DHO'),B('DHO')+' ke',B('DHO')+' ke aao!!'],
 'sorry':['Sorry,','Sorry, '+B('AUNTY!')],'suraj':['Mummy...','Woh',B('SURAJ'),B('SURAJ')+' nahi',B('SURAJ')+' nahi hai!'],'beti':['Meri','Meri '+B('BETI'),'Meri '+B('BETI')+' ko',B('KISNE'),B('KISNE')+' rulaya?!'],
 'batao':['Jaldi','Jaldi '+B('BATAO!')],'jeet':[B('KAUN'),B('KAUN')+' jeetega?!']}
for n,c in T.items():
    if n not in W:W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={};C={'hook':0.};L['kya']=.03
def then(shot,line,gap=0.,pre=.03):          # next shot starts on the grid right after the last line; its line follows `pre` later
    C[shot]=up(then.end+gap);L[line]=C[shot]+pre;then.end=L[line]+D[line]
def beat(shot,d):C[shot]=up(then.end);then.end=C[shot]+d        # a shot without words
then.end=L['kya']+D['kya']
then('samun','samun',-.04);then('paas','paas',-.04);then('nam','nam',-.04);beat('bow',.75)
then('badi','badi',-.02);then('pair','pair',-.04);beat('touch',1.5)
then('net','net',-.02,.06);beat('stare',1.25)
then('ruko','ruko',0,.05);then('dho','dho',.0,.05);C['dhob']=round((L['dho']+W['dho'][3]-.05)*4)/4;then('sorry','sorry',.12,.42);beat('flee',1.0)
then('suraj','suraj',.0,.12);then('beti','beti',.3,.62);then('jeet','batao',.02,.05);L['jeet']=then.end+.06;then.end=L['jeet']+D['jeet'];dur=up(then.end+.55)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+.1,3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
for a in caps:      # a caption never stays on after the cut
    nx=[c for c in C.values() if c>a[0]+.034]
    if nx:a[1]=round(min(a[1],min(nx)-.001),3)
C=dict(sorted(C.items(),key=lambda x:x[1]))
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
json.dump({n:lips(*A[n]) for n in A},open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
