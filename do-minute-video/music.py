"""Original background music for the video. One tune in five costumes: village dhol, wedding shehnai, neon synth, lonely desert, TV-serial drama.
Everything is at 120 BPM, so cuts and zooms land on the beat, and a wooden clock ticks through it like the wait itself.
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

# 1 hook: a clock and a pluck under her promise, ten years rush past, then the beard lands on a big hit
sh=wd('beta',3)+.12
hit(0,(50,57,62,65),84);tick(0,.5,.125,92)
for i,n in enumerate([74,69,74,77]):N('stab',45,i*.125,.1,[n,n-12],104);N('marimba',12,i*.125,.1,n,96)
race(.5,sh-.03,52,v=112);hit(sh,(38,50,57,62,66),124)
for i in range(5):D(sh+.125+i*.125,[TOM,BHI,TOM,BHI,BHI][i],108)
wah(sh+.16,[69,68,67],.14,110);N('brass',61,sh,.3,[57,62,66,69],104)
# 2 beard: the tune, with dhol
groove(C['beard'],C['daadi'],v=1.0);dhol(C['beard'],C['daadi'],84)
# 3 "Daadi?": shock, then a temple bell and a harmonium bow, then a wrong-note giggle
s=C['daadi'];z=C['phir'];vl=wd('daadi',1);hit(s,(41,53,59,65),110);N('bells',14,vl,1.0,[74,86],112);N('reed2',20,vl,z-vl-.22,[50,57,62],92);N('choir',52,vl,z-vl-.22,[62,69,74],84)
for i in range(3):N('tinkle',112,vl+.1+i*.125,.1,86+i*2,82)
wah(z-.27,[70,65],.13,100)
# 4 gossip: two instruments that never stop talking
s=C['phir'];z=C['race1'];groove(s,z,lead=False,v=.86,start=1)
for i in range(int((z-s)/.0625)):
    t=s+i*.0625;q=(i//4)%2
    if i%4!=3:N('clar',71,t,.05,[77,79,81,79,77,76,74,76][i%8],84) if q==0 else N('bassoon',70,t,.05,[57,58,60,58,57,55,53,55][i%8],98)
# 5 thirty years
race(C['race1'],C['shaadi']-.03,50,v=108);dhol(C['race1'],C['shaadi'],92);hit(C['shaadi'],(38,50,57,62,66),116)
# 6 wedding band without a wedding: shehnai, brass and dhol, until "nikal gayi" lets the air out
s=C['shaadi'];z=C['bas'];nk=wd('shaadi',4);dhol(s,nk,116)
for o,d,n in[(0,.24,74),(.25,.12,75),(.375,.24,78),(.625,.12,79),(.75,.36,81),(1.125,.12,82),(1.25,.24,81),(1.5,.12,79),(1.625,.25,78)]:
    if s+o<nk-.04:N('shen',111,s+o,min(d,nk-s-o),n,108);N('shen2',68,s+o,min(d,nk-s-o),n-12,70)
i=0
while s+i*.25<nk-.04:N('brass',61,s+i*.25,.1,[50,54,57] if i%4<2 else[51,55,58],92);N('tuba',58,s+i*.25,.14,[50,45][i%2],100);i+=1
N('shen',111,nk,.62,78,112);bend('shen',111,[(nk+.05+i*.05,-.2*i) for i in range(11)]+[(nk+.75,0)]);wah(nk+.3,[66,65,64,63],.13,104)
for i in range(12):
    t=nk+.05+i*.05
    if t<z-.1:N('picc',72,t,.045,[74,78,81,86,90,93,98,93,90,93,98,102][i],80)
tick(round(nk/.25)*.25+.25,z,.25,84)
# 7 cool answer without looking
s=C['bas'];z=C['race2'];h=wd('bas',1)
for i in range(int((z-s)/.25)):
    t=s+i*.25;N('bass',33,t,.12,[50,53,55,56,57,53][i%6],112);D(t,WB1 if i%2==0 else WB2,96)
    if i%2:D(t,CLAP,92);N('stab',45,t,.1,[69,72,74],88)
hit(round(h/.25)*.25,(38,50,57,62,65),108);wah(z-.4,[74,74,77],.12,96)
# 8 forty more years: strings turn into synths
m=C['race2']+.625;race(C['race2'],m,50,v=104);race(m,C['daant']-.03,62,(80,81),v=92);dhol(C['race2'],m,90);D(m,CRASH,104)
for i in range(10):D(m+i*.0625,KICK if i%4==0 else HAT,96)
# 9 neon city: the tune as a video game; stops dead for one breath when the teeth fly
s=C['daant'];z=C['naye'];tb=wd('daant',1)-.2;hit(s,(38,50,62,69),104);synth(s,round((tb-.02)/.125)*.125,v=1.0,start=0)
for i,n in enumerate([98,94,91,89,86,82,79,77,74]):N('xylo',13,tb+.03+i*.055,.05,n,112)
r=math.ceil((tb+.5)/.25)*.25;synth(r,z,start=1)
# 10 "naye aa jayenge": same groove, sunnier
s=C['naye'];z=C['desert'];synth(s,z-.25,start=0,lead=False,v=.98)
for i,n in enumerate([81,86,88,90,88,86,81,86,88,93,90,88,86,90,93,98]):
    if s+i*.125<z-.28:N('glock',9,s+i*.125,.12,n,92);N('sq',80,s+i*.125,.1,n-12,58)
for i in range(8):N('down',81,z-.25+i*.03,.04,86-i*4,86)
# 11 a thousand years: wind, one whistle, and a banjo when the dog comes
s=C['desert'];z=C['dubla'];N('drone',48,s,z-s-.03,[38,45,50],78);N('timp',47,s,.8,38,118);D(s,CRASH,84)
for o,d,n in[(.02,.5,86),(.52,.16,89),(.7,.42,88),(1.14,.5,81)]:N('whist',78,s+o,d,n,112);N('oca',79,s+o,d,n-12,74)
for o,c in((0,[50,57,62]),(.5,[50,58,62]),(1.0,[49,57,64]),(1.5,[50,57,62])):N('twang',27,s+o,.45,c,96)
for i in range(int((z-s-.42)/.125)):t=s+.5+i*.125;N('banjo',105,t,.09,[62,69,74,69,65,70,74,70][i%8],102);D(t,[WB1,BHI][i%2],74)
# 12 TV-serial shock: dhoom, dhoom, dhoom, then a weeping violin
s=C['dubla'];z=C['chalo']
for i,(o,c) in enumerate(((.0,(38,50,57,62,65)),(.25,(39,51,57,63,66)),(.5,(38,50,56,62,65)))):hit(s+o,c,122-i*3)
N('tremhold',44,s,.98,[62,65,68,74],84);d0=s+1.0
for o,d,n in[(0,.45,77),(.45,.25,76),(.72,.3,74),(1.02,.44,73)]:
    if d0+o<z-.05:N('violin',40,d0+o,min(d,z-d0-o),n,108);N('viola',41,d0+o,min(d,z-d0-o),n-8,78)
for i in range(int((z-d0)/.25)):N('stab',45,d0+i*.25,.12,[[50,57,62],[62,65,69]][i%2],96);D(d0+i*.25,WB1 if i%2==0 else WB2,66)
# 13 hope: a music box and the clock
s=C['chalo'];z=C['step'];tick(s,z,.25,82)
for i,n in enumerate([74,78,81,86,85,81,78,81,83,86,90,93]):
    if s+i*.125<z-.03:N('mbox',10,s+i*.125,.16,n,108);N('harp',46,s+i*.125,.16,n-12,84)
for i in range(3):N('bass',33,s+i*.5,.2,[50,55,57][i],92);N('strs',49,s+i*.5,.46,[[62,66,69],[62,67,71],[61,64,69]][i],66)
# 14 one step, a frozen second with only the clock, then the tune comes back at full strength
s=C['step'];z=C['loop'];ar=L['bhool'];jw=wd('bhool',5)
for i,n in enumerate([74,78,81,86,90]):N('harp',46,s+i*.0625,.2,n,108)
N('timp',47,s+.31,.3,45,104);D(s+.5,WB1,112);D(s+.75,WB2,112);hit(ar,(38,50,57,62,65),118);g0=math.ceil((ar+.1)/.25)*.25;g1=math.floor((jw-.02)/.25)*.25;groove(g0,g1,v=1.05,start=0);dhol(g0,g1,92)
N('picc',72,jw,.5,98,98);bend('picc',72,[(jw+i*.05,-.2*i) for i in range(11)]+[(jw+.7,0)])
wah(jw+.62,[69,68,67,66],.12,108);g2=math.ceil((jw+1.0)/.25)*.25
if g2<z-.2:groove(g2,z,v=.95,start=3,lead=False);tick(g2,z,.125,84)
# 15 back to the first frame
s=C['loop'];z=DUR;n=int((z-s)/.0625)
for i in range(n):k=i/n;N('xylo',13,s+i*.0625,.07,86-int(24*k),62+40*k);N('run',48,s+i*.0625,.07,[74-int(16*k),81-int(16*k)],58+34*k);D(s+i*.0625,WB1 if i%2==0 else WB2,96);D(s+i*.0625,SNARE,26+60*k)
D(s,CRASH,70);D(s,KICK,110)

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
