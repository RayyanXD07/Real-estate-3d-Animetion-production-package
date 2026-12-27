"""When every line starts, when shots change, when captions show. Everything sits on a 120 BPM grid (.25 s steps),
so cuts and zooms land on the music. Reads audio/*.wav and audio/starts.json, writes audio/timing.json and audio/lip.json.
A line that is not recorded yet gets a guessed length, so pictures can be tried before the voices are ready.
python3 timing.py opening  only the seconds in front of the story (times below zero) -> audio/opening.json"""
import wave,json,math,os,sys,numpy as np
EST=dict(call=.62,ha=.72,hb=.72,hc=.72,teen=1.15,mat=2.15,bhoot=1.65,baz=1.6,dono=1.6,test=1.35,sar=1.95,p1=1.17,p2=1.17,p3=1.17,teeno=1.3,light=1.25,beta=1.5,aaa=.7,s1=.95,s2=.95,s3=.95,batao=2.4);NM=list(EST)
rd=lambda n:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()))(wave.open(f'audio/{n}.wav'))
def lips(y,sr):h=sr//30;e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0;return [round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
if 'opening' in sys.argv:      # he shouts for help, all three say ASLI in the same moment, then the tape runs back to the start of the story
    PRE,REW,ASLI=68/30,-.55,-1.18;W=json.load(open('audio/starts.json'));V=dict(help='help',m1='s2',m2='m2',m3='s3');W['m2']=[round(x*.95,3) for x in W['s3']];X={k:rd(f) for k,f in V.items()};L={k:[round(ASLI-W[f][1] if k!='help' else -PRE+.03,4),round(len(X[k][0])/X[k][1],3)] for k,f in V.items()}
    m=L['m3'][0];w=W['s3'];cap=[[L['help'][0],'<b>BACHAO!!</b>'],[m,'Main'],[ASLI,'Main <b>ASLI</b>'],[m+w[2],'Main <b>ASLI</b> hoon!!'],[REW,None],[REW+.05,'⏪ <b>1 MIN</b> pehle'],[0,None]]
    # his b hums for 55 ms before it pops: the mix makes room at the pop
    json.dump(dict(pre=round(PRE,6),rew=REW,lines=L,words={k:([.055] if k=='help' else W[f]) for k,f in V.items()},caps=[[round(a[0],3),round(b[0]-.001,3),a[1]] for a,b in zip(cap,cap[1:]) if a[1]],lip={k:lips(*X[k]) for k in V}),open('audio/opening.json','w'),ensure_ascii=False,indent=0);print('opening',PRE,'s, frames',round(PRE*30),L);sys.exit()
A={}
for n in NM:
    if os.path.exists(f'audio/{n}.wav'):A[n]=rd(n)
    else:x=np.arange(int(EST[n]*44100))/44100;A[n]=(.13*np.abs(np.sin(x*13))*np.sin(x*1400),44100);print('guessed:',n)
D={n:len(y)/sr for n,(y,sr) in A.items()};W=json.load(open('audio/starts.json')) if os.path.exists('audio/starts.json') else {}
up=lambda x,g=.25:math.ceil(round(x/g,3))*g
B=lambda s:f'<b>{s}</b>'
T={'call':[B('MUMMY!')],'ha':['Haan','Haan '+B('beta!')],'hb':['Haan','Haan '+B('beta!')],'hc':['Haan','Haan '+B('beta!')],'teen':[B('TEEN'),B('TEEN TEEN'),B('TEEN TEEN')+' Mummy?!'],
 'mat':['Darwaza','Darwaza '+B('MAT'),'Darwaza '+B('MAT')+' kholna!','Woh',B('BHOOT'),'Woh '+B('BHOOT')+' hai!'],'bhoot':['Nahi!',B('BHOOT'),B('BHOOT')+' to',B('KITCHEN'),B('KITCHEN')+' mein',B('KITCHEN')+' mein hai!'],
 'baz':['Main','Main to',B('BAZAAR'),B('BAZAAR')+' mein',B('BAZAAR')+' mein hoon!'],'dono':['Toh','Toh yeh','Toh yeh dono',B('KAUN'),B('KAUN')+' hain?!'],'test':['Ab','Ab hoga','Ab hoga asli',B('TEST!')],
 'sar':['Mummy!','Mera','Mera '+B('SAR'),B('GHOOM'),B('GHOOM')+' raha',B('GHOOM')+' raha hai!'],'p1':['Aur','Aur chalao','Aur chalao '+B('PHONE!!')],'teeno':['Teeno',B('ASLI'),B('ASLI')+' hain?!'],
 'light':['Arre!',B('LIGHT'),B('LIGHT')+' chali',B('LIGHT')+' chali gayi!'],'beta':['Betaaa...','Idhar','Idhar aa...'],'s1':['Main',B('ASLI'),B('ASLI')+' hoon!'],'s2':['Main',B('ASLI'),B('ASLI')+' hoon!'],'s3':['Main',B('ASLI'),B('ASLI')+' hoon!'],
 'batao':['Jaldi','Jaldi '+B('BATAO!'),B('ASLI'),B('ASLI')+' Mummy',B('ASLI')+' Mummy '+B('KAUN'),B('ASLI')+' Mummy '+B('KAUN')+' hai?!']}
for n,c in T.items():
    if n not in W:W[n]=[round(D[n]*i/len(c),3) for i in range(len(c))]
L={};C={'call':0.};L['call']=0.
def then(shot,line,gap=0.,pre=.03):          # next shot starts on the grid right after the last line; its line follows `pre` later
    C[shot]=up(then.end+gap);L[line]=C[shot]+pre;then.end=L[line]+D[line]
then.end=D['call']
for k in('ha','hb','hc'):then(k,k,-.06,.02)
then('teen','teen',-.04);then('mat','mat',.02);then('bhoot','bhoot',-.02);then('baz','baz',-.02);then('dono','dono',-.02);then('test','test',.02);then('sar','sar',.0);then('chorus','p1',.0)
L['p2']=L['p1'];L['p1']+=.035;L['p3']=L['p1']+.07;      # all three land on PHONE in the same moment
then.end=max(L[k]+D[k] for k in('p1','p2','p3'))
then('teeno','teeno',.05,.12);then('dark','light',.1,.5)
L['beta']=up(L['light']+D['light']+.42);C['flash']=up(L['beta']+D['beta']+.12);L['aaa']=C['flash']+.05;C['pull']=up(L['aaa']+D['aaa']-.05)
L['s1']=C['pull']+.05;g=.5 if D['s1']<.9 else .75;L['s2']=L['s1']+up(D['s1']-.3);L['s3']=L['s2']+up(D['s2']-.3);then.end=L['s3']+D['s3']
then('ask','batao',.02,.05);dur=up(then.end+.55)
caps=[]
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),(n,len(s),len(c))
    for i,x in enumerate(c):caps.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n]+(.1 if n!='call' else 0),3),x])
caps.sort()
for a,b in zip(caps,caps[1:]):a[1]=min(a[1],b[0])
for a in caps:      # a caption never stays on after the cut
    nx=[c for c in C.values() if c>a[0]+.034]
    if nx:a[1]=round(min(a[1],min(nx)-.001),3)
json.dump(dict(lines={n:[round(L[n],4),round(D[n],3)] for n in NM},words=W,cuts={k:round(v,4) for k,v in C.items()},dur=dur,caps=sorted(caps)),open('audio/timing.json','w'),ensure_ascii=False,indent=0)
lip={}
for n,(y,sr) in A.items():lip[n]=lips(y,sr)
json.dump(lip,open('audio/lip.json','w'))
print('length',dur,'s, frames',round(dur*30));print({k:round(v,2) for k,v in C.items()});print({k:round(v,2) for k,v in L.items()})
