"""Original background music for the video. A sneaky plucked tune that gets naughtier with every taunt, a flute for the cow, a tiny sad violin for the donkey,
one dead-silent moment for the first leaf, then a full wedding party for the money tree. Everything is at 120 BPM, so cuts and zooms land on the beat.
Written here as notes, played by FluidSynth with the free FluidR3 instruments (apt install fluidsynth fluid-soundfont-gm).
Reads audio/timing.json, writes audio/music.wav (44.1 kHz stereo)."""
import json,math,struct,subprocess,wave,os,tempfile,numpy as np
TM=json.load(open('audio/timing.json'));C=TM['cuts'];L={k:v[0] for k,v in TM['lines'].items()};W=TM['words'];DUR=TM['dur'];SR=44100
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
TUNE=[(0,69),(.25,74),(.5,74),(.75,76),(1,77),(1.25,76),(1.5,74),(1.75,70),(2,74),(2.25,74),(2.5,72),(2.75,70),(3,69),(3.25,73),(3.5,76),(3.75,81)]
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
def groove(a,z,lead=True,v=1.,start=0,inst=(('marimba',12,104),('sitar',104,78)),drum=True):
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
def synth(a,z,start=0,lead=True,v=1.):        # the same tune in the neon city
    t=a;i=start
    while t<z-.01:
        c,r=PROG[i%4]
        for k in range(8):
            o=k*.125
            if t+o<z-.03:N('sbass',38,t+o,.09,r+12+(12 if k%4==2 else 0),(110 if k%2==0 else 88)*v);N('sarp',81,t+o,.08,[c[0]+12,c[1]+12,c[2]+12,c[0]+24][k%4],62*v)
        N('pad',90,t,min(.95,z-t),c,58*v)
        for o,n,k in[(0,KICK,1.1),(.5,KICK,1.1),(.25,CLAP,1),(.75,CLAP,1),(.75,SNARE,.6),(.125,HAT,.7),(.375,HAT,.7),(.625,HAT,.7),(.875,OPEN,.6)]:
            if t+o<z-.03:D(t+o,n,104*v*k)
        if lead:
            for o,n in TUNE:
                if i%4<=o<i%4+1 and t+o-i%4<z-.05:N('sq',80,t+o-i%4,.18,n,84*v)
        t+=1;i+=1
def race(a,z,lo=50,prog=(13,48),v=100):       # years fly by: the clock ticks faster and faster while everything climbs
    d=z-a;n=int(d/.0625)
    for i in range(n):
        k=i/n;t=a+i*.0625;N('xylo',prog[0],t,.08,lo+12+int(k*26)+(7 if i%2 else 0),v*(.55+.45*k));N('run',prog[1],t,.07,[lo+int(k*24),lo+7+int(k*24)],v*(.5+.4*k))
        if i%4==0 or k>.35 and i%2==0 or k>.7:D(t,WB1 if i%2==0 else WB2,70+45*k);D(t,SNARE,24+78*k)
        if i%8==0:D(t,TOM,96);D(t,KICK,100)
    N('tremhold',44,a,d,[lo+12,lo+15,lo+19],72)
def hit(t,c=(38,50,57,62,65),v=112):N('orch',55,t,.35,list(c),v);N('timp',47,t,.5,c[0]+12,v);D(t,CRASH,v*.62);D(t,KICK,v)
def wah(t,ns,d=.13,v=104):
    for i,n in enumerate(ns):N('mute',59,t+i*d,d*.9 if i<len(ns)-1 else d*2,n,v)

# 1 hook: tiptoe strings while he searches, a hit when the buttons land, then the groove
tb=wd('btn',3)+.07;s=C['hook'];z=C['ghaas']
hit(0,(50,57,62,65),92)
for i,n in enumerate([74,69,77,74,76,73,81,76]):
    t=i*.125
    if t<tb-.16:N('stab',45,t,.1,[n,n-12],112);N('marimba',12,t,.1,n,96);D(t,WB1 if i%2==0 else WB2,94)
    if t<tb-.16 and i%2==0:N('bass',33,t,.16,[50,53,57,56][i//2%4],110);D(t,KICK,96)
    if t<tb-.16 and i%4==2:D(t,CLAP,92)
hit(tb,(38,50,57,62,65),120);wah(tb+.14,[70,69],.12,108);g0=math.ceil((tb+.2)/.25)*.25;groove(g0,z,lead=False,v=.95,start=0)
# 2 the head opens like a cooker, the brain trots out
s=C['ghaas'];z=C['field'];w=[wd('ghaas',i) for i in range(5)];op=w[1]+.1;tj=w[3]-.06
for i in range(int(round((op-s)/.125))):
    t=s+i*.125
    if t<op-.05:N('stab',45,t,.1,[62+i,74+i],104);D(t,WB1 if i%2==0 else WB2,88)
hit(op,(38,50,56,62,65),116);groove(math.ceil((op+.1)/.25)*.25,z,lead=False,v=.98,start=1)
for i in range(int((z-tj)/.125)):N('banjo',105,tj+i*.125,.1,[74,77,81,77,74,81,86,81,77,74][i%10],108);N('bassoon',70,tj+i*.125,.08,[50,57][i%2],100)
# 3 the lawn: suddenly a peaceful village film
s=C['field'];z=C['dahi']
N('pad',90,s,z-s-.1,[62,69,74],74);N('strs',49,s,z-s-.1,[50,57,62,66],78)
for o,d,n in[(0,.16,81),(.125,.12,83),(.25,.3,86),(.5,.12,85),(.625,.12,81),(.75,.2,78)]:N('flute',73,s+o,d,n,116);N('harp',46,s+o,.2,n-12,86)
for o in(0,.5):N('bass',33,s+o,.3,50,96)
D(s,TAMB,80);D(s+.5,TAMB,76)
# 4 dahi: back to the sneaky tune, a tuba for the full mouth
s=C['dahi'];z=C['taste'];w=[wd('dahi',i) for i in range(5)];groove(s,z,lead=False,v=1.0,start=2)
for i in range(int((w[2]-s)/.125)):N('stab',45,s+i*.125,.1,[69+i,81+i],98)
hit(w[2],(38,50,57,62,65),108);N('tuba',58,w[2]+.1,.4,38,118);wah(w[2]+.3,[65,64,63,62],.12,100)
# 5 taste: three tiptoes and a sparkle
s=C['taste'];z=C['gadha']
for i,n in enumerate([74,77,81]):N('stab',45,s+i*.125,.1,[n,n-12],110);N('marimba',12,s+i*.125,.1,n,100);D(s+i*.125,WB1,84)
for i,n in enumerate([86,90,93,98]):N('harp',46,s+.375+i*.0625,.3,n,112);N('tinkle',112,s+.375+i*.0625,.1,n,84)
N('strs',49,s+.375,z-s-.42,[62,66,69,74],96)
# 6 gadha: drum roll, hit, then room for the bray
s=C['gadha'];z=C['dona'];w=[wd('gadha',i) for i in range(3)];tp=w[1]-.04;ez=ED('gadha')
for i in range(int((tp-s)/.0625)):D(s+i*.0625,SNARE,58+50*i*.0625/(tp-s));N('tremhold',44,s+i*.0625,.06,[50,56,62],80)
hit(s,(38,50,56,62),104);hit(tp,(38,50,57,62,66),124);groove(math.ceil((tp+.1)/.25)*.25,math.floor((ez+.02)/.125)*.125,lead=False,v=1.0,start=3)
for i in range(int((z-ez)/.125)):D(ez+.05+i*.125,TOM if i%2==0 else BHI,96);N('bass',33,ez+.05+i*.125,.1,[38,44][i%2],104)
# 7 the begging donkey gets a TV-serial violin
s=C['dona'];z=C['ped'];vi=wd('dona',1)
for o,d,n in[(0,.36,74),(.375,.36,77),(.75,.24,76),(1.0,.36,74),(1.375,.35,73)]:
    if s+o<z-.05:N('violin',40,s+o,min(d,z-s-o-.03),n,112);N('viola',48,s+o,min(d,z-s-o-.03),n-12,84)
bend('violin',40,[(s,-.5),(s+.1,0),(s+.375,-.5),(s+.47,0),(s+1.0,-.5),(s+1.1,0)])
for i in range(int((z-s)/.25)):
    c,r=[(Dm,38),(Gm,43),(A7,33)][min(2,i//2//1 if i<6 else 2)%3];N('bass',33,s+i*.25,.18,r+12,98);N('stab',45,s+i*.25+.125,.09,c,92);D(s+i*.25,WB1 if i%2==0 else WB2,78)
    if i%2==0:D(s+i*.25,KICK,92)
    else:D(s+i*.25,CLAP,72)
# 8 ped: every big word is a punch, strings climb, and then: nothing
s=C['ped'];z=C['sprout'];w=[wd('ped',i) for i in range(6)];hit(w[0],(38,50,57,62),112);hit(w[2],(39,51,58,63),114);hit(w[4],(40,52,58,64),118);dhol(s,z-.12,112)
n=int((z-.1-s)/.0625)
for i in range(n):k=i/n;N('run',48,s+i*.0625,.06,[62+int(12*k),69+int(12*k)],84+26*k);N('tuba',58,s+i*.0625,.05,38+int(6*k),88) if i%4==0 else None
# 9 the leaf: no music at all (mix.py closes the music there)
# 10 it breaks through everything
s=C['tree'];z=C['out'];n=int(round((z-s)/.0625));hit(s,(26,38,50,57,62),127);dhol(s,z,120)
for i in range(n):k=i/n;N('brass',61,s+i*.0625,.06,[50+int(24*k),57+int(24*k)],108);N('xylo',13,s+i*.0625,.06,62+int(36*k),108);D(s+i*.0625,SNARE,70+50*k)
# 11 outside: the biggest chord of the video
s=C['out'];z=C['glee'];hit(s,(38,50,62,66,69),127);N('choir',52,s,z-s-.02,[62,66,69,74,78],116);N('brass',61,s,z-s-.05,[50,57,62,66],112);dhol(s,z,118)
for i,n in enumerate([74,78,81,86,90,93,98,102,105,110]):
    if s+i*.0625<z:N('harp',46,s+i*.0625,.3,n,108);N('tinkle',112,s+i*.0625,.1,n,80)
# 12 wedding party under the money tree
SH=[(0,.24,74),(.25,.12,75),(.375,.24,78),(.625,.12,79),(.75,.24,81),(1.0,.12,82),(1.125,.12,81),(1.25,.24,79),(1.5,.24,78),(1.75,.24,75),(2.0,.24,74),(2.25,.12,78),(2.375,.24,81),(2.625,.12,82),(2.75,.2,81)]
def party(a,z,lead=True,v=1.,o0=0):
    dhol(a,z,122*v);i=0
    while a+i*.25<z-.04:
        t=a+i*.25;maj=(i//4)%2==0
        N('brass',61,t+.125,.1,[62,66,69] if maj else[63,67,70],98*v);N('tuba',58,t,.14,([38,45] if maj else[39,46])[i%2],112*v);N('bass',33,t,.16,([50,57] if maj else[51,58])[i%2],112*v);N('tumbi',105,t,.1,[86,86,90,86][i%4],92*v);N('tumbi',105,t+.125,.1,[93,90,86,93][i%4],84*v)
        D(t,KICK,108*v);D(t+.125,TAMB,86*v)
        if i%2:D(t,CLAP,112*v);D(t,SNARE,70*v)
        i+=1
    if lead:
        for o,d,n in SH:
            o-=o0
            if 0<=o and a+o<z-.05:N('shen',111,a+o,min(d,z-a-o),n,116*v);N('shen2',68,a+o,min(d,z-a-o),n-12,86*v)
s=C['glee'];z=C['kahan'];hit(s,(38,50,57,62,66),116);party(s,z,v=1.0)
for x in(wd('ugte',1),wd('ugte2',0)):D(x,CRASH,72);N('orch',55,x,.3,[50,62,66,69],108)
# 13 the party goes on, he sees nothing: the last bar runs straight into the first
s=C['kahan'];z=DUR;kh=wd('kahan',2);party(s,round((kh-.06)/.125)*.125,lead=False,v=.86);hit(kh,(38,50,57,61,64),104)
for o,d,n in[(0,.3,86),(.375,.3,85),(.75,.3,81)]:
    if s+o<kh:N('violin',40,s+o,d,n,100)
g=round((kh+.12)/.0625)*.0625;n=max(1,int(round((z-g)/.0625)))
for i in range(n):k=i/n;N('xylo',13,g+i*.0625,.07,86-int(17*k),78+34*k);N('run',48,g+i*.0625,.07,[81-int(16*k),69-int(12*k)],72+34*k);D(g+i*.0625,WB1 if i%2==0 else WB2,96);D(g+i*.0625,SNARE,34+66*k)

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
w=wave.open('audio/music.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mixd*32767).astype(np.int16).tobytes());w.close()
r=lambda a,b_:20*np.log10(np.sqrt(np.mean(mixd[int(a*SR):int(b_*SR)]**2))+1e-9)
print('instruments',len(INST),'| level per shot',{k:round(float(r(C[k],end[k])),1) for k in names})
