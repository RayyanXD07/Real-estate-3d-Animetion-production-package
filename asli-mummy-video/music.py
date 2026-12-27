"""Original background music for the video. Sneaky plucked strings with a music box while three Mummies answer, one dead-silent moment before they all say
the same thing, a slow heartbeat and a music box that goes wrong when the light is gone, then a wild dhol for the tug of war and a ticking clock for the question.
Everything is at 120 BPM, so cuts and zooms land on the beat. Written here as notes, played by FluidSynth with the free FluidR3 instruments
(apt install fluidsynth fluid-soundfont-gm). Reads audio/timing.json, writes audio/music.wav (44.1 kHz stereo).
python3 music.py opening  makes only the two seconds in front of the story: audio/opening.json -> audio/opening_music.wav"""
import json,math,struct,subprocess,wave,os,sys,tempfile,numpy as np
FRONT='opening' in sys.argv;TM=json.load(open('audio/opening.json' if FRONT else 'audio/timing.json'))
if FRONT:P=TM['pre'];TM=dict(cuts=dict(open=0.,rew=P+TM['rew']),dur=P,words=TM['words'],lines={k:[v[0]+P,v[1]] for k,v in TM['lines'].items()})
C=TM['cuts'];L={k:v[0] for k,v in TM['lines'].items()};W=TM['words'];DUR=TM['dur'];SR=44100
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2';names=list(C);end={n:(C[names[i+1]] if i+1<len(names) else DUR) for i,n in enumerate(names)}
INST={};EV=[]                      # name -> (stem, channel, program); events (stem, time, bytes)
def ch(name,prog):
    if name not in INST:
        k=len(INST);s,c=divmod(k,15);c+=c>=9;INST[name]=(s,c,prog)
    return INST[name]
def N(name,prog,t,d,notes,v=90):
    s,c,_=ch(name,prog)
    for n in(notes if isinstance(notes,(list,tuple)) else[notes]):EV.append((s,t,1,bytes([0x90|c,n,int(max(1,min(127,v)))])));EV.append((s,t+d,0,bytes([0x80|c,n,0])))
def bend(name,prog,pts):           # pitch slide: (time, half steps up to 2)
    s,c,_=ch(name,prog)
    for t,x in pts:
        k=int(8192+x/2*8191);EV.append((s,t,0,bytes([0xE0|c,k&127,k>>7])))
def D(t,n,v=90,s=0):EV.append((s,t,1,bytes([0x99,n,int(min(127,v))])));EV.append((s,t+.08,0,bytes([0x89,n,0])))
KICK,SNARE,CLAP,HAT,OPEN,CRASH,TAMB,CLO,CHI,BLO,BHI,WB1,WB2,TOM,COW=36,38,39,42,46,49,54,64,63,61,60,76,77,41,56
Dm,Gm,Bb,A7=[62,65,69],[62,67,70],[62,65,70],[61,64,69];PROG=[(Dm,38),(Gm,43),(Bb,34),(A7,33)]
TUNE=[(0,74),(.25,77),(.375,76),(.5,74),(.75,69),(1,70),(1.25,74),(1.375,75),(1.5,74),(1.75,67),(2,65),(2.25,70),(2.5,74),(2.75,77),(3,76),(3.125,75),(3.25,76),(3.5,73),(3.75,69)]      # a sneaky tune with little half steps
wd=lambda n,i:L[n]+W[n][i];ED=lambda n:L[n]+TM['lines'][n][1]
def dhol(a,z,v=100):               # deep and sharp sides of a dhol
    t=a;pat=[(0,TOM,1),(0,KICK,1),(.125,BHI,.6),(.25,BHI,.85),(.375,TOM,.8),(.5,BHI,.9),(.5,CLAP,.6),(.625,BHI,.55),(.75,TOM,1),(.875,BHI,.8)]
    while t<z-.01:
        for o,n,k in pat:
            if t+o<z-.02:D(t+o,n,v*k)
        t+=1
def tick(a,z,step=.25,v=80):
    n=int(round((z-a)/step))
    for i in range(n):D(a+i*step,WB2 if i%2 else WB1,v*(1 if i%2==0 else .8))
def groove(a,z,lead=True,v=1.,start=0,inst=(('box',10,96),('pizz',45,104)),drum=True):
    t=a;i=start
    while t<z-.01:
        c,r=PROG[i%4]
        for o,n,k in[(0,r,1),(.25,r+12,.6),(.5,r+7,.9),(.75,r+12,.7)]:
            if t+o<z-.03:N('bass',33,t+o,.17,n+12,106*v*k);N('tuba',58,t+o,.12,n+12,54*v*k)
        for o in(.125,.375,.625,.875):
            if t+o<z-.03:N('reed',21,t+o,.08,c,(80 if o in(.125,.625) else 60)*v);N('stab',45,t+o,.09,[x+12 for x in c],88*v)
        if drum:
            for o,n,k in[(0,KICK,1),(.5,KICK,.7),(.25,CLAP,.9),(.75,CLAP,.9),(.75,SNARE,.4),(.125,CHI,.55),(.375,CLO,.75),(.625,BHI,.6),(.875,BLO,.7),(0,WB1,.8),(.25,WB2,.7),(.5,WB1,.8),(.75,WB2,.7),(.125,HAT,.6),(.375,HAT,.6),(.625,HAT,.6),(.875,HAT,.6)]:
                if t+o<z-.03:D(t+o,n,102*v*k)
        if lead:
            for o,n in TUNE:
                if i%4<=o<i%4+1 and t+o-i%4<z-.05:
                    for nm_,p_,g_ in inst:N(nm_,p_,t+o-i%4,.2,n,g_*v)
        t+=1;i+=1
def hit(t,c=(38,50,57,62,65),v=112):N('orch',55,t,.35,list(c),v);N('timp',47,t,.5,c[0]+12,v);D(t,CRASH,v*.62);D(t,KICK,v)
def wah(t,ns,d=.13,v=104):
    for i,n in enumerate(ns):N('mute',59,t+i*d,d*.9 if i<len(ns)-1 else d*2,n,v)


def box(t,ns,step=.125,v=100,d=.3):              # innocent little music box
    for i,n in enumerate(ns):N('box',10,t+i*step,d,n,v);N('glock',9,t+i*step,d*.6,n+12,v*.42)
def heart(a,z,gap=.5,v=112):                      # lub-dub
    t=a
    while t<z-.1:
        for o,k in((0,1),(.17,.72)):D(t+o,KICK,v*k);D(t+o,TOM,v*.7*k);N('timp',47,t+o,.12,38,v*.8*k)
        t+=gap

def story():
    # 1 he calls: one big hit, strings shiver upwards
    s=0.;z=C['ha'];hit(0,(38,50,57,62,65),124)
    for i in range(int(round((z-s)/.0625))):k=i*.0625/(z-s);N('tremhold',44,s+i*.0625,.06,[62+int(6*k),65+int(6*k),69+int(6*k)],78+34*k);D(s+i*.0625,WB1 if i%2==0 else WB2,64+40*k)
    # 2-4 three answers: the same sweet jingle, every time half a step higher, over a dark chord
    for i,(n,c) in enumerate((('ha',(38,50,57,62,65)),('hb',(39,51,58,63,66)),('hc',(40,52,59,64,67)))):
        s=C[n];hit(s,c,112);box(s+.125,[c[3]+24,c[4]+24,c[2]+36,c[3]+36],.125,104);N('bass',33,s+.25,.4,c[1],100)
        for o in(.25,.5):N('pizz',45,s+o,.1,[c[2]+12,c[3]+12],96);D(s+o,CLAP if o==.5 else CHI,88)
        N('cbass',43,s,.7,c[0]+12,96)
    # 5 THREE of them? he turns his head on every beat, then a jump back
    s=C['teen'];z=C['mat'];w=[wd('teen',i) for i in range(3)];hit(s-.08,(41,53),96)
    for i in range(int(round((z-s)/.125))):t=s+i*.125;t>w[2]-.03 and N('pizz',45,t,.09,[74,81,75,82][i%4],104);t>w[2]-.03 and D(t,WB1 if i%2==0 else WB2,88);(i%2==0) and N('bass',33,t,.16,[50,56,49,57][i//2%4],108)
    for x in w:D(x,KICK,96)      # almost nothing plays under these words: a clap or a high note turns "teen" into "ken"
    wah(ED('teen')-.02,[70,69],.1,100)
    # 6-8 every Mummy blames another one: the sneaky groove, a hit on the word that matters
    s=C['mat'];groove(s,C['bhoot'],v=.98,start=0);x=wd('mat',4);hit(x,(38,50,56,62,65),118);wah(x+.18,[75,74,73],.09,96)
    s=C['bhoot'];groove(s,C['baz'],v=.98,start=1);hit(wd('bhoot',1),(39,51,57,63,66),112);hit(wd('bhoot',3),(43,55,58,62,67),112)
    s=C['baz'];groove(s,C['dono'],v=.94,start=2,inst=(('sitar',104,92),('marimba',12,100)));hit(wd('baz',2),(34,46,58,62,65),106)
    # 9 the room stretches: everything slides up
    s=C['dono'];z=C['test'];n=int(round((z-s)/.0625));hit(s,(38,50,57,62,65),100)
    for i in range(n):k=i/n;N('tremhold',44,s+i*.0625,.06,[57+int(14*k),63+int(14*k),69+int(14*k)],76+40*k);(i%2==0) and N('pizz',45,s+i*.0625,.08,[62+int(14*k),74+int(14*k)],96+20*k);D(s+i*.0625,WB1 if i%2==0 else WB2,64+48*k);(i%8==0) and D(s+i*.0625,TOM,108)
    heart(s,z,.5,104)
    # 10 the sly idea: bass and finger snaps only
    s=C['test'];z=C['sar'];w=[wd('test',i) for i in range(4)]
    for i,n in enumerate([38,41,44,45,50,49,45,44,43,41]):
        t=s+i*.25
        if t<z-.05:N('bass',33,t,.2,n+12,116);N('cbass',43,t,.18,n+12,96);(i%2==1) and (D(t,CLAP,104),D(t,HAT,90))
        if t+.125<z-.05:D(t+.125,HAT,72)
    for o,d,n in[(.125,.12,69),(.375,.12,70),(.5,.24,71)]:N('mute',59,s+o,d,n,92)
    hit(w[3],(38,50,57,62,66),104);box(w[3]+.08,[86,90,93,98],.0625,100)
    # 11 dizzy: a fairground waltz that wobbles, then: silence
    s=C['sar'];z=C['chorus'];stop=ED('sar')+.02;w3=wd('sar',3)
    for i in range(int((stop-s)/.125)):
        t=s+i*.125;q=[74,78,81,86,81,78][i%6] if (i//6)%2==0 else [73,76,81,85,81,76][i%6];N('box',10,t,.2,q,98);(i%3==0) and N('bass',33,t,.2,[50,57,49,57][i//3%4],108);(i%3!=0) and N('reed',21,t,.09,[62,66,69] if (i//6)%2==0 else[61,64,69],84);D(t,KICK if i%3==0 else HAT,96 if i%3==0 else 70)
    bend('box',10,[(w3-.02,0)]+[(w3+j*.05,1.1*math.sin(j*.9)) for j in range(int((stop-w3)/.05))]+[(stop+.02,0)]);bend('reed',21,[(w3-.02,0)]+[(w3+j*.05,.9*math.sin(j*.9+1)) for j in range(int((stop-w3)/.05))]+[(stop+.02,0)])
    # 12 all three, one sentence: only a drum under it, and a wedding-size hit on PHONE
    s=C['chorus'];z=C['teeno'];ph=wd('p1',2)
    for x in(wd('p1',0),wd('p1',1)):D(x,KICK,96);D(x,CLAP,84)
    hit(ph,(38,50,57,62,66),127);N('brass',61,ph,.36,[50,57,62,66,69],116);dhol(ph+.04,z,122)
    for i in range(int((z-ph-.3)/.125)):N('brass',61,ph+.3+i*.125,.09,[[62,66,69],[63,67,70]][i%2],104)
    # 13 no answer at all: a sad trumpet falls
    s=C['teeno'];z=C['dark'];hit(wd('teeno',1),(38,44,50,56,62),118)
    for o,d,n in[(0,.22,68),(.25,.22,67),(.5,.22,66),(.75,.6,65)]:N('mute',59,s+o,d,n,104);N('trom',57,s+o,d,n-12,92);N('bass',33,s+o,d,n-24,100)
    bend('mute',59,[(s+.95+i*.04,.5*math.sin(i*1.4)) for i in range(9)]+[(z-.02,0)]);N('tremhold',44,s+.4,z-s-.45,[62,68,74],84)
    for i in range(int((z-s)/.25)):D(s+i*.25,WB1 if i%2==0 else WB2,84)
    # 14 dark: a deep hum, a heart that beats faster, a music box that plays it wrong
    s=C['dark'];z=C['flash'];e0=ED('light')+.1
    N('hum',95,s+.32,z-s-.36,[26,38],104);N('goblin',101,s+.4,z-s-.5,[38,45],58);N('cello',43,s+.34,e0-s-.36,38,100);N('tremhold',44,e0,z-e0-.05,[50,56],70);heart(s+.5,e0,.75,112);heart(e0,z-.2,.5,122)
    lull=[(0,81),(.375,77),(.75,74),(1.125,76),(1.5,77),(1.875,73),(2.25,74),(2.625,80),(3.0,79),(3.375,75)]
    for o,n in lull:
        if s+.55+o<z-.1:N('boxs',10,s+.55+o,.6,n,92)
    bend('boxs',10,[(s+.5+i*.1,-.35+.3*math.sin(i*.7)) for i in range(int((z-s-.6)/.1))])
    for i,d in enumerate((0,.25,.5)):N('glass',98,e0+d,.9,[86,87,93][i],92);N('tremhi',44,e0+d,z-e0-d-.05,[74,75,81][i],58+10*i);N('pianolow',0,e0+d,.7,[26,27,25][i]+12,112)
    for i in range(int((z-(z-.5))/.0625)):N('tremhi',44,z-.5+i*.0625,.06,[80+i,86+i],84+5*i)
    # 15 lightning
    s=C['flash'];z=C['pull'];hit(s,(26,38,44,50,56),127);N('choir',52,s,z-s-.03,[62,63,68,69,74],122);N('strs',49,s,z-s-.05,[74,75,80,81,86,87],116);N('brass',61,s,.5,[38,44,50,56],118);N('pianolow',0,s,.6,[26,27,32,33],122)
    for i in range(int((z-s)/.0625)):D(s+i*.0625,SNARE,104-4*i);D(s+i*.0625,TOM,96)
    # 16 tug of war: every "asli" one step higher
    s=C['pull'];z=C['ask'];S3=[L['s1'],L['s2'],L['s3'],z];dhol(s,z,126)
    for i in range(3):
        up=2*i;a,b=S3[i],S3[i+1];hit(a+.02,(38+up,50+up,57+up,62+up,66+up),116);t=math.ceil(a/.125)*.125
        while t<b-.02:
            k=round((t-s)/.125);N('brass',61,t,.09,[x+up for x in([62,66,69] if k%4<2 else[63,67,70])],98 if k%2 else 74);N('tuba',58,t,.1,[38,45][k%2]+up,112);N('tumbi',105,t,.09,[86,90,93,90][k%4]+up,92);(k%2==0) and N('shen',111,t,.2,[74,78,81,79,78,75][k//2%6]+up,108);D(t,TAMB,84);(k%4==2) and D(t,CLAP,112)
            t+=.125
    # 17 the question: everything stops moving, the clock ticks, the jingle comes back
    s=C['ask'];z=DUR;w=[wd('batao',i) for i in range(6)];hit(s,(38,50,57,62,65),112);tick(s,z-.02,.25,104)
    for i in range(int((z-s-.4)/.5)):t=s+i*.5;N('cbass',43,t,.4,[50,46,43,45][i//2%4],110);N('pizz',45,t+.25,.1,[[62,65,69],[58,62,65],[55,58,62],[57,61,64]][i//2%4],96);D(t,KICK,96)
    hit(w[2],(38,50,56,62,65),108);hit(w[4],(39,51,57,63,66),116);box(ED('batao')+.02,[86,89,93],.125,108)
    n=int(round(.5/.0625))
    for i in range(n):k=i/n;N('tremhold',44,z-.5+i*.0625,.06,[62+int(8*k),68+int(8*k),74+int(8*k)],70+46*k);D(z-.5+i*.0625,SNARE,30+66*k);N('harp',46,z-.5+i*.0625,.12,[74,77,80,83,86,89,92,95][i],96)
def opening():
    # tug of war at once: dhol, brass and a wild shehnai. On "asli" everything jumps up two steps, then a harp and the strings run backwards
    z=C['rew'];a=wd('m1',1);hit(0,(38,50,57,62,65),124);hit(a+.02,(40,52,59,64,68),122);dhol(0,z-.02,122)
    for k in range(int(round(z/.125))):
        t=k*.125;up=2 if t>=a-.01 else 0;N('brass',61,t,.09,[x+up for x in([62,66,69] if k%4<2 else[63,67,70])],98 if k%2 else 78);N('tuba',58,t,.1,[38,45][k%2]+up,112);N('tumbi',105,t,.09,[86,90,93,90][k%4]+up,92);(k%2==0) and N('shen',111,t,.2,[74,78,81,79,78,81][k//2%6]+up,104);D(t,TAMB,84)
    n=int(round((DUR-z)/.03125))
    for i in range(n):
        k=i/n;t=z+i*.03125;N('harp',46,t,.12,[101,98,95,93,89,86,83,81,77,74,71,69,65,62,59,57][min(15,i)],112-20*k);(i%2==0) and N('glock',9,t,.1,[101,95,89,83,77,71,65,62][min(7,i//2)],70)
        if i%2==0:N('tremhold',44,t,.06,[86-int(20*k),80-int(20*k),74-int(20*k)],96-20*k)
        D(t,WB1 if i%2==0 else WB2,96-30*k)
opening() if FRONT else story()

# ---------- play it
def vlq(n):
    o=[n&127];n>>=7
    while n:o.append(n&127|128);n>>=7
    return bytes(o[::-1])
def midi(s):
    ev=[(0,0,bytes([0xC0|c,p])) for n,(st,c,p) in INST.items() if st==s]+[(max(0,round(t*1000)),o,d) for st,t,o,d in EV if st==s];ev.sort(key=lambda e:(e[0],e[1]));b_=b'\x00\xff\x51\x03'+(1000000).to_bytes(3,'big');l=0
    for t,_,d in ev:b_+=vlq(t-l)+d;l=t
    b_+=vlq(1500)+b'\xff\x2f\x00';return b'MThd'+struct.pack('>IHHH',6,0,1,1000)+b'MTrk'+struct.pack('>I',len(b_))+b_
mixd=np.zeros((int((DUR+1.5)*SR),2))
for s in range(max(v[0] for v in INST.values())+1):
    m,o=tempfile.mktemp('.mid'),tempfile.mktemp('.wav');open(m,'wb').write(midi(s));subprocess.run(['fluidsynth','-ni','-g','.45','-r',str(SR),'-o','synth.reverb.level=0.35','-o','synth.chorus.active=0','-F',o,SF,m],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    w=wave.open(o);y=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768.;n=min(len(y),len(mixd));mixd[:n]+=y[:n];os.remove(m);os.remove(o)
mixd=mixd[:int(DUR*SR)];mixd/=np.abs(mixd).max()*1.05
w=wave.open('audio/opening_music.wav' if FRONT else 'audio/music.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mixd*32767).astype(np.int16).tobytes());w.close()
r=lambda a,b_:20*np.log10(np.sqrt(np.mean(mixd[int(a*SR):int(b_*SR)]**2))+1e-9)
print('instruments',len(INST),'| level per shot',{k:round(float(r(C[k],end[k])),1) for k in names})
