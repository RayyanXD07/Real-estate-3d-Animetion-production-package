"""Original background music for the video. Every shot has its own style, all at 120 BPM so the cuts land on the beat.
Written here as notes, played by FluidSynth with the free FluidR3 instruments (apt install fluidsynth fluid-soundfont-gm).
Reads audio/timing.json, writes audio/music.wav (44.1 kHz stereo)."""
import json,struct,subprocess,wave,os,tempfile,numpy as np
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
KICK,SNARE,CLAP,HAT,OPEN,CRASH,TAMB,CLO,CHI,BLO,BHI,WB1,WB2,TOM=36,38,39,42,46,49,54,64,63,61,60,76,77,41
Am,G,F,E7=[57,60,64],[55,59,62],[53,57,60],[52,56,59]
b=.5
def dhol(a,z,v=100):               # bhangra feel: deep and sharp sides of a dhol
    t=a;i=0;pat=[(0,TOM,1),(0,KICK,1),(.125,BHI,.6),(.25,BHI,.8),(.375,TOM,.8),(.5,BHI,.9),(.5,CLAP,.7),(.625,BHI,.55),(.75,TOM,1),(.875,BHI,.8)]
    while t<z-.01:
        for o,n,k in pat:
            if t+o<z-.02:D(t+o,n,v*k)
        t+=1
def groove(a,z,lead=True,v=1.,full=True,start=0):
    """The theme: walking plucked bass, off-beat chords, marimba and sitar tune."""
    ch_=[(Am,45),(G,43),(F,41),(E7,40)];tune=[(0,76),(.25,76),(.5,74),(.75,72),(1,71),(1.5,72),(1.75,74),(2,72),(2.25,72),(2.5,71),(2.75,69),(3,68),(3.25,71),(3.5,76)]
    t=a;i=start
    while t<z-.01:
        c,r=ch_[i%4]
        for o,n,k in[(0,r,1),(.375,r,.7),(.5,r+7,.85),(.75,r+12,.8)]:
            if t+o<z-.03:N('bass',33,t+o,.16,n+12,104*v*k);N('tuba',58,t+o,.13,n,62*v*k)
        for o in(.25,.75):
            if t+o<z-.03:N('stab',45,t+o,.12,[x+12 for x in c],104*v);N('clav',7,t+o,.09,[x+12 for x in c],66*v)
        for o,n,k in[(0,KICK,1),(.5,CLAP,.95),(.5,SNARE,.5),(0,HAT,.5),(.25,HAT,.85),(.5,HAT,.5),(.75,OPEN,.5),(.375,CHI,.6),(.875,CLO,.7),(.625,BHI,.5)]:
            if t+o<z-.03 and(full or n in(KICK,HAT,CLAP)):D(t+o,n,104*v*k)
        if lead:
            for o,n in tune:
                if i%4<=o<i%4+1 and t+o-i%4<z-.05:N('marimba',12,t+o-i%4,.2,n,104*v);N('sitar',104,t+o-i%4,.22,n,72*v)
        t+=1;i+=1
def rise(a,z,lo=57,v=100):         # everything is pulled upward
    n=int((z-a)/.0625)
    for i in range(n):
        k=i/n;t=a+i*.0625;N('xylo',13,t,.09,lo+int(k*30),v*(.55+.45*k));N('trem',48,t,.075,[lo+int(k*24),lo+7+int(k*24)],v*(.5+.4*k))
        if i%2==0 or k>.6:D(t,SNARE,30+80*k)
    N('tremhold',44,a,z-a,[57,60,64],70)
def hit(t,c=(45,57,60,64),v=112):N('orch',55,t,.35,list(c),v);N('timp',47,t,.5,c[0]-0,v);D(t,CRASH,v*.62);D(t,KICK,v)

# 1 hook: urgent strings and dhol under the shout, hit on the curse, then everything rises into the phone
tj=L['ghus']+W['ghus'][4];cur=tj+.13
hit(0,(45,57,64),92);dhol(0,cur-.08,96)
for i in range(int(round((cur-.1)/.125))):
    if i%2==0 or i%8 in(3,7):N('spic',48,i*.125,.07,[57,60,64] if i<4 else[58,62,65],88)
    if i%2==1:N('sitar',104,i*.125,.1,[69,72,71,69,76,74,72,71][i%8],70)
hit(cur,(45,58,64,70),120);rise(cur+.1,C['tunnel'])
# 2 tunnel
hit(C['tunnel'],(41,53,60,65),105)
for i in range(int((C['home']-C['tunnel'])/.0625)):N('arp',81,C['tunnel']+i*.0625,.06,[69,76,81,84,88,84,81,76][i%8]-(i//4),66);N('arp2',90,C['tunnel']+i*.0625,.06,[57,64,69,72][i%4],58)
for i in range(3):D(C['tunnel']+i*.25,KICK,110);D(C['tunnel']+.125+i*.25,OPEN,60)
# 3 home screen: the theme
D(C['home']+.34,CRASH,70);groove(C['home']+.25,C['sky'],start=0)
# 4 giant Mummy: heavy brass steps
s=C['sky']
for i,(n,c) in enumerate([(40,[52,56,59]),(41,[53,57,60]),(40,[52,56,59]),(38,[50,53,57])]*2):
    t=s+i*.5
    if t<end['sky']-.1:
        N('tuba',58,t,.3,[n,n+12],112);N('bone',57,t,.26,c,96);N('timp',47,t,.4,n,110);D(t,KICK,110);D(t+.25,CLAP if i%2 else TAMB,86);D(t+.375,TOM,80);N('choir',52,t,.42,[x+12 for x in c],78);N('stab',45,t+.25,.12,[x+12 for x in c],98)
# 5 reels, a new song with every swipe
s=C['game'];ar=[72,76,79,84,79,76,74,77,81,86,81,77,72,76,79,84]
for i in range(int((end['game']-s)/.0625)):
    t=s+i*.0625;N('chip',80,t,.05,ar[i%16],84)
    if i%4==0:N('chipb',80,t,.12,[48,55,50,55][i//4%4],92);D(t,KICK,96)
    if i%4==2:D(t,HAT,96)
    if i%8==4:D(t,SNARE,84)
s=C['dog'];w=[(0,81),(.125,84),(.25,81),(.375,77),(.5,79),(.625,82),(.75,79),(.875,76)]
for o,n in w:N('glock',9,s+o,.12,n,96);N('whist',78,s+o,.11,n,72)
for i in range(4):N('uke',24,s+i*.25,.1,[65,69,72] if i<2 else[64,67,72],98);N('bass',33,s+i*.25,.1,[53,57,48,52][i],92);D(s+i*.25+.125,TAMB,80);D(s+i*.25,WB1 if i%2 else WB2,84)
s=C['dance'];dhol(s,end['dance'],118)
for i,n in enumerate([76,76,79,76,74,76,71,74]):N('tumbi',105,s+i*.125,.1,n,112);N('sitar',104,s+i*.125,.1,n,84)
for o in(0,.375,.75):N('brass',61,s+o,.13,[52,59,64,67,71],98)
sw=[x for x in(C['swipe'],C['swipe']+.22,C['swipe']+.42,C['swipe']+.6) if x<C['type']-.02];st=[('rock',30,[52,59,64,68]),('tonk',3,[60,64,67,72]),('trance',90,[57,64,69,72]),('sax',65,[65,69,72,77])]
for i,t in enumerate(sw):n_=st[i%4];N(n_[0],n_[1],t,.13,n_[2],104);N(n_[0],n_[1],t+.125*.8,.07,[x+(2 if i%2 else 3) for x in n_[2]],92);D(t,KICK,118);D(t+.1,SNARE,100)
# 6 typing: tip-toe
s=C['type'];z=C['chat']
for i in range(int((z-s)/.125)):
    t=s+i*.125
    if i%2==0:N('stab',45,t,.1,[[60],[64,67],[59],[62,67]][i//2%4],108);N('bassoon',70,t,.1,[48,52,43,47][i//2%4],96);D(t,WB1 if i%4 else WB2,92)
    if i%2==1:N('clar',71,t,.1,[76,79,81,79][i//2%4],84)
# 7 good morning: sunny harp, flute, bells
s=C['chat'];z=end['chat'];sl=[L['gm']+W['gm'][i]+.12 for i in(2,3,4)]
for t,c in zip(sl,([60,64,67,72],[65,69,72,77],[67,71,74,79])):N('orch',55,t,.22,[x-12 for x in c],90);N('bells',14,t,.8,c[-1]+12-12,92);N('strs',49,t,.45,c,86);D(t,KICK,110);D(t,CRASH,46)
ha=[60,64,67,72,76,79,84,88,91,96]
t=sl[-1]+.1;i=0
while t<z-.06:N('harp',46,t,.3,(ha+ha[::-1])[i%20],104);t+=.05;i+=1
for i,n in enumerate([84,88,86,84,81,84,79,81]):
    t=sl[-1]+.1+i*.1875
    if t<z-.1:N('flute',73,t,.17,n,98);N('bass',33,t,.1,[48,55][i%2],84);D(t,TAMB,64)
# 8 one percent: theme that runs out of power (slowed down below)
s=C['low'];z=end['low'];groove(s,z,v=.95);
for i in range(int((z-s)/.5)):D(s+i*.5+.0,TOM,90)
# 10 after the shock: one lonely plink, then a sad violin
s=C['zap'];
for o,n in((.62,76),(.86,75)):N('stab',45,s+o,.16,[n],104);N('xylo',13,s+o,.16,n+12,80)
s=C['khana'];z=C['domin']
for i,(o,d,n) in enumerate([(0,.36,76),(.36,.3,77),(.66,.42,74),(1.08,.4,72)]):
    if s+o<z-.05:N('violin',40,s+o,min(d,z-s-o),n,104);N('viola',41,s+o,min(d,z-s-o),n-9,74)
for i in range(int((z-s)/.5)):N('bassoon',70,s+i*.5,.2,[45,41,40][i%3],92);N('stab',45,s+i*.5+.25,.12,[57,60,64] if i%2==0 else[53,57,60],84)
# 11 "Do minute": theme comes back as a tease, trumpet laughs
s=C['domin'];z=C['lapse'];wz=min(z-.42,L['domin']+TM['lines']['domin'][1]-.1)
for i in range(int((wz-s)/.25)):N('stab',45,s+i*.25,.1,[60,63,67],80)
for i,n in enumerate((67,66,65,64)):N('mute',59,wz+i*.11,.1 if i<3 else .2,n,108)
bend('mute',59,[(wz,0),(wz+.4,0),(wz+.52,-1.4),(z,0)])
# 12 three hours in a second
s=C['lapse'];z=C['grin']
for i in range(int((z-s)/.0625)):D(s+i*.0625,WB1 if i%2 else WB2,60+i*3);N('celesta',8,s+i*.0625,.08,72+[0,2,4,6,8,10][i%6]+(i//6)*2,86)
# 13 his turn: sneaky, then the same hit and rise as the hook
s=C['grin'];tk=L['ghusjao']+W['ghusjao'][4]+.1
i=0;t=s
while t<tk-.08:
    N('stab',45,t,.11,[[57,64],[60],[58,65],[62]][i%4],108);N('tuba',58,t,.13,[45,45,46,46][i%4],98);D(t,TOM if i%2==0 else BHI,92+i*2)
    if i%2:N('sitar',104,t,.12,[76,77,76,74][i//2%4],86)
    D(t+.125,HAT,70);t+=.25;i+=1
N('tremhold',44,s,tk-s,[45,57,58],64+0);hit(tk,(45,58,64,70),120);rise(tk+.1,C['inside'],v=96)
# 14-15 victory: full theme, then a lift into the first frame
hit(C['inside'],(45,57,60,64),104);groove(C['inside'],C['loop'],v=1.05);groove(C['loop'],DUR-.75,v=.92,start=2)
a=DUR-.75
for i in range(12):N('xylo',13,a+i*.0625,.08,64+i*2,60+i*5);N('trem',48,a+i*.0625,.07,[57+i,64+i],56+i*5);D(a+i*.0625,SNARE,30+i*6)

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
# the battery dies: speed and pitch fall away
a,z=int(C['low']*SR),int(end['low']*SR);n=z-a;sp=np.interp(np.linspace(0,1,n),[0,.45,.8,1],[1,.96,.62,.12]);pos=np.cumsum(sp);seg=mixd[a:z].copy()
for c in(0,1):mixd[a:z,c]=np.interp(pos,np.arange(n),seg[:,c])
mixd[a:z]*=np.interp(np.linspace(0,1,n),[0,.9,1],[1,.8,0])[:,None]
mixd[z:int((C['zap'])*SR)]=0;mixd=mixd[:int(DUR*SR)];mixd/=np.abs(mixd).max()*1.05
w=wave.open('audio/music.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mixd*32767).astype(np.int16).tobytes());w.close()
r=lambda a,b_:20*np.log10(np.sqrt(np.mean(mixd[int(a*SR):int(b_*SR)]**2))+1e-9)
print('instruments',len(INST),'| level per shot',{k:round(float(r(C[k],end[k])),1) for k in names})
