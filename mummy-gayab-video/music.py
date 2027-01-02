"""Original background music for "What if Mummy disappears for one day": notes written here, played by FluidSynth with the free FluidR3 instruments
(apt install fluidsynth fluid-soundfont-gm). Reads audio/timing.json, writes audio/music.wav (44.1 kHz stereo)."""
import json,math,struct,subprocess,wave,os,sys,tempfile,numpy as np
TM=json.load(open('audio/timing.json'))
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
wd=lambda n,i:L[n]+W[n][i];ED=lambda n:L[n]+TM['lines'][n][1]
def hit(t,c=(38,50,57,62,65),v=112):N('orch',55,t,.35,list(c),v);N('timp',47,t,.5,c[0]+12,v);D(t,CRASH,v*.62);D(t,KICK,v)
def braam(t,d,n=26,v=120):                       # the deep brass of disaster films
    N('trom',57,t,d,[n+12,n+19,n+24],v);N('tuba',58,t,d,[n+12,n],v);N('horn',60,t,d,[n+24,n+31],v*.9);N('pianolow',0,t,d,[n,n+1,n+12],v);N('strs',48,t,d,[n+12,n+24],v*.8);D(t,TOM,v);D(t,KICK,v)
def heart(a,z,gap=.5,v=112):
    t=a
    while t<z-.1:
        for o,k in((0,1),(.17,.72)):D(t+o,KICK,v*k);D(t+o,TOM,v*.7*k);N('timp',47,t+o,.12,38,v*.8*k)
        t+=gap
THEME=[(0,81),(.25,77),(.5,74),(.75,80),(1,81),(1.25,77),(1.5,75),(1.75,74)]      # the theme of the series: a lullaby with two wrong notes
def theme(a,z,up=0,v=104,k=0):
    t=a
    while t<z-.02:
        n=THEME[k%8][1]+up;N('box',10,t,.45,n,v);N('glock',9,t,.2,n+12,v*.36);N('cel',8,t,.3,n-12,v*.5);t+=.25;k+=1
def ost(a,z,ns,v=100,step=.125,rise=0):          # short, nervous strings
    n=int(round((z-a)/step))
    for i in range(n):k=i/max(1,n-1);up=int(round(rise*k));g=v*(1 if i%4==0 else .78)*(1+.18*k);N('stac',45,a+i*step,step*.8,ns[i%len(ns)]+up,g);N('strst',48,a+i*step,step*.7,[ns[i%len(ns)]-12+up,ns[i%len(ns)]+up],g*.86)
def climb(a,z,lo,hi,v0=60,v1=118,step=.0625,ch_=(0,6,13)):      # trembling strings that slide upwards
    n=int(round((z-a)/step))
    for i in range(n):k=i/n;x=lo+(hi-lo)*k;N('tremhold',44,a+i*step,step,[int(round(x+c)) for c in ch_],v0+(v1-v0)*k)
RIGHT=[81,78,74,81,83,81,78,74]                    # the same lullaby with its right notes
def ring(a,z,k=0,v=112):                          # the phone: quick, high, four notes up and a breath
    t=a
    while t<z-.02:
        if k%8<6:n=THEME[k%8][1];N('box',10,t,.3,[n,n+12],v);N('glock',9,t,.12,n+12,v*.6);N('vib',11,t,.2,n,v*.7)
        t+=.125;k+=1
def deep(t,n=26,v=122,d=.6):N('pianolow',0,t,d,[n,n+1,n+12],v);N('timp',47,t,d*.8,n+12,v);D(t,KICK,v);D(t,TOM,v)      # a blow under a word: only the deep part, so the word stays clear
def shriek(t,d=.35,n=80,v=118):N('strs',48,t,d,[n,n+1,n+6,n+7],v);N('strst',48,t,d*.7,[n+12,n+13],v*.8)      # knives of violins
def hold(a,z,n,v0,v1,name='hold'):                # one trembling tone that gets louder
    k=int(round((z-a)/.25))
    for i in range(k):N(name,44,a+i*.25,.27,n,v0+(v1-v0)*i/max(1,k-1))
def roll(a,z,v0=20,v1=118,step=.03125):
    n=int(round((z-a)/step))
    for i in range(n):k=i/n;D(z-(n-i)*step,TOM,v0+(v1-v0)*k*k);(i%2==0) and N('timp',47,z-(n-i)*step,.06,38,v0+(v1-v0)*k*k)
def clock(a,z,v=104):
    t=a
    while t<z-.02:D(t,WB1,v);D(t+.25,WB2,v*.8);t+=.5
def war(a,z,v=116,step=.125):                     # war drums at a run
    for i in range(int(round((z-a)/step))):
        t=a+i*step;k=i%8;b=k in(0,3,6);D(t,TOM,v*(1 if b else .62))
        if b:D(t,KICK,v);N('timp',47,t,.12,36 if k==6 else 38,v*.9)
        if k%2:D(t+step/2,TOM,v*.5)
CH=[(50,(62,65,69)),(46,(62,65,70)),(53,(60,65,69)),(48,(60,64,67))]      # Dm Bb F C, one chord a second
def groove(a,z,lvl=1,v=100,k0=0,up=0):            # lvl 1: plucked strings and bass, 2: drums too, 3: everything
    t=a;i=0
    while t<z-.03:
        b,c=CH[(int((t-a)//1)+k0)%4];b+=up;c=[n+up for n in c];q=i%8
        if q in(0,3,6):N('bass',33,t,.2,b-12 if b>47 else b,v);N('syn',38,t,.16,b-12 if b>47 else b,v*.7)
        N('pizz',45,t,.12,c[(0,1,2,1,0,2,1,2)[q]]+(12 if q in(2,7) else 0),v*(1 if q%2==0 else .8));N('mar',12,t,.12,c[(2,0,1,2,1,0,2,1)[q]]+12,v*.72)
        if lvl>1:
            if q in(0,4):D(t,KICK,v*1.05)
            if q in(2,6):D(t,CLAP,v*.8);D(t,SNARE,v*.5)
            D(t,HAT if q%2==0 else OPEN if q==7 else HAT,v*(.6 if q%2==0 else .42))
        if lvl>2:
            if q in(1,3,5):D(t,TAMB,v*.5)
            if q%4==2:N('brass',61,t,.13,c,v*.62)
        t+=.125*2 if lvl==0 else .125;i+=1
def pad(a,z,k0=0,v=70,up=0):
    t=a;i=0
    while t<z-.03:b,c=CH[(i+k0)%4];N('pad',89,t,min(1,z-t),[n+up for n in c],v);N('str',48,t,min(1,z-t),[b+up,c[0]+up,c[2]+up],v*.8);t+=1;i+=1
def tune(a,z,ns,prog=80,name='lead',v=74,step=.25):
    for i,n in enumerate(ns):
        if n and a+i*step<z-.05:N(name,prog,a+i*step,step*.85,n,v)
def off(t):                                        # the power goes: everything slides down
    N('dive',81,t,.9,[62,74],104);bend('dive',81,[(t+i*.03,-1.95*i/20) for i in range(21)]);bend('dive',81,[(t+1.2,0)])
    for i,n in enumerate((81,77,74,69,65,62,57,53,50,45)):N('mar',12,t+i*.06,.1,n,110-i*4)
    N('timp',47,t,.8,38,120);N('pianolow',0,t,1.2,[26,38],118);D(t,CRASH,112);D(t,KICK,120)
def story():
    # 0 a happy morning for a fifth of a second. Poof. Then only curiosity is left, and the camera flies out of the house
    s=0.;b=.22;z=C['azadi'];a=L['agar'];g=wd('agar',2);hit(s,(50,57,62,65,69),92);[N('glock',9,b+.05*i,.25,n,92) for i,n in enumerate((98,93,89,86,81,77,74,69))];groove(.25,1.5,1,100);N('bsn',70,1.55,.1,50,100);N('bsn',70,1.7,.1,53,100);N('bsn',70,1.85,.1,57,100);N('hum',95,2.05,a+.1-2.05,[26,38],92);groove(up_(a),g,1,96);deep(wd('agar',7)-.04,26,108,.4);groove(up_(g),z-.05,3,104);pad(up_(g),z,0,66);climb(z-.5,z,57,69,50,104)
    # 1 the best hour of his life: everything plays
    s=C['azadi'];z=C['kho'];a=L['azadi'];hit(s,(53,57,60,65,69),104);groove(s,z-.05,3,112,2);tune(s,z,[77,0,81,84,0,81,77,0,79,0,76,79,84,0,82,79],80,'lead',72,.25);N('brass',61,a,.3,[65,69,72,77],108);roll(z-.35,z,30,92)
    # 2 the cupboard holds its breath, then the flood
    s=C['kho'];z=C['cook'];o=wd('kho',2);b=o+.28;clock(s,o,96);hold(s,b,[62,69],44,98);climb(b-.5,b,57,76,50,112);braam(b,.5,26,112);groove(up_(b+.3),z,2,104,1);[N('mar2',13,b+.0625*i,.06,93-i+(i%2)*3,92-2*i) for i in range(20)]
    # 3 the cooker: louder, higher, louder. Boom. A bassoon has nothing to say for itself
    s=C['cook'];z=C['shaam'];m=L['maggi'];b=m-.95;ost(s,b,(62,65,69,65,63,66,70,66),92,.125,7);heart(s,b,.5,96);climb(s+.3,b,60,86,40,118);roll(b-.5,b,30,118);hit(b,(38,45,50,57,62),124);braam(b,.7,26,118);deep(m-.14,29,110,.3);[N('bsn',70,m+.25*i,.16,n,96) for i,n in enumerate((50,45,50,53,57,53,50,45,46,50,53,58)) if m+.25*i<z-.05];[D(m+.25*i,HAT,54) for i in range(int((z-m)/.25))]
    # 4 evening: slow and heavy, a house that sinks
    s=C['shaam'];z=C['raat'];g=wd('shaam',2);N('trom',57,s,.4,[38,45],96);groove(s,g,1,92);pad(s,z,0,88);N('choir',52,g,z-g,[62,65,69,74],92);groove(up_(g),z-.3,3,104,0);N('strs',48,g,z-g,[50,57,62],84)
    # 5 night: a music box alone, silence, and then justice
    s=C['raat'];z=C['ask'];b=math.floor((ED('dhire')+.45)*30)/30;k=0;N('warm',49,s,b-.45-s,[50,57,62],62)
    while s+k*.25<b-.5:N('box',10,s+k*.25,.5,RIGHT[k%8],100);N('cel',8,s+k*.25,.3,RIGHT[k%8]-12,48);k+=1
    N('tremhold',44,b-.42,.4,[86,87],84);hit(b,(38,50,57,62,65),116);[N('xylo',13,b+.06*i,.08,n,100) for i,n in enumerate((98,95,91,88,84,81))];N('brass',61,b+.72,.14,[62,66,69,74],104);N('brass',61,b+.9,.34,[64,67,71,76],108);groove(up_(b+.72),z,2,100,0)
    # 6 the question
    s=C['ask'];z=DUR;hit(s,(50,57,62,65,69),88);groove(s,z-.02,3,104,0);pad(s,z,0,66);climb(z-.5,z-.01,62,86,60,108)
up_=lambda x,g=.25:math.ceil(round(x/g,3))*g
story()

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
