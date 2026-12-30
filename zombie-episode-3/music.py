"""Original background music for the zombie series, episode 3: suspense with one warm moment for the toy. The ring tone of the phone is the
theme of the series. Written here as notes, played by FluidSynth with the free FluidR3 instruments (apt install fluidsynth fluid-soundfont-gm).
Reads audio/timing.json, writes audio/music.wav (44.1 kHz stereo)."""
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
def story():
    # 0 the roof, where part 2 stopped: the phone is ringing, a heart, a low hum
    s=0.;z=C['throw'];N('hum',95,s,z-s,[24,36],106);ring(s,z-.02,0,104);heart(s,z,.5,108);deep(s,26,124,.4);D(s,CRASH,92);hold(s+.5,z,[73,74],40,92);N('bass',43,s,z-s,[24,31],92);deep(wd('baj',4),24,122,.5);shriek(wd('baj',4),.3,79,100);climb(z-.75,z,56,66,50,100)
    # 1 the throw: one breath held, then the drums
    s=C['throw'];z=C['dive'];r=wd('jao',1);N('hum',95,s,z-s,[24,36],104);hold(s,r,[85,86],50,108);climb(s+.2,r,52,72,60,116);braam(r,.45,26,124);D(r,CRASH,110);ost(r+.25,z,[62,62,63,62,65,62,63,62],104,.125,3);war(r+.5,z,100)
    # 2 they all jump after the sound
    s=C['dive'];z=C['ladder'];braam(s,.5,25,127);D(s,CRASH,120);N('choir',52,s,z-s-.3,[62,63,68,74],112);war(s,z-.4,122);ost(s,z-.4,[62,62,63,62,65,62,68,67],112,.125,6);deep(s+.75,24,124,.5);climb(z-.55,z-.02,70,46,110,44)
    # 3 quiet. Something in the sky: a low swell, two notes that hope. Then the finger on her lips
    s=C['ladder'];z=C['toy'];N('hum',95,s,z-s,[26,38],98);N('warm',49,s+.2,1.3,[50,57,64],86);deep(s+.55,25,100,.4);hold(s+1.3,wd('asli',0),[85],40,82);heart(wd('asli',0)-.25,z,.5,104);N('bass',43,s+1.5,z-s-1.5,[25,32],88)
    for i,n in enumerate((74,73,68)):N('box',10,z-.75+.25*i,.5,n,70)
    # 4 the toy: the lullaby with its right notes, warm strings, a harp
    s=C['toy'];z=C['awaz'];N('warm',49,s,z-s,[50,57,62,66,69],100);N('cello',43,s,z-s,[38,45],84);[N('box',10,s+.25+.25*i,.7,n,100) for i,n in enumerate(RIGHT+RIGHT) if s+.25+.25*i<z-.06];[N('harp',46,s+.25+.125*i,.5,50+[0,7,12,16,19,16,12,7][i%8],72) for i in range(int((z-s-.3)/.125))]
    # 5 every sound in the world: the lullaby goes wrong, strings tremble and climb
    s=C['awaz'];z=C['heart'];N('hum',95,s,z-s,[24,36],106);N('sour',49,s,1.2,[50,56,62,65,69],100);bend('sour',49,[(s+i*.06,-1.7*i/20) for i in range(21)]);bend('sour',49,[(s+1.25,0)]);climb(s+.3,z-.05,56,76,52,104);ost(wd('awaz',2),z,[74,75,74,80],78,.125,4);deep(wd('awaz',2),24,120,.5);clock(s+.5,z,80)
    # 6 her heart: nearly nothing but the beat
    s=C['heart'];z=C['mark'];N('hum',95,s,z-s,[23,35],100);heart(s,z-.05,.5,118);hold(s,z,[97],34,70);hold(wd('dhad',2),z,[74,75],36,84,'hold2')
    # 7 the scratch: a cold note, then the ears, one hit and the strings run up
    s=C['mark'];z=C['upar'];x=wd('nish',0)+.55;N('hum',95,s,z-s,[24,36],106);hold(s,x,[85,86],46,104);heart(s,x,.33,108);braam(x,.6,24,124);D(x,CRASH,106);shriek(x,.5,80,116);climb(x+.1,z-.02,56,82,70,122);N('choir',52,x,z-x-.05,[60,61,67],100)
    # 8 they will not take him: war drums, the others climb back
    s=C['upar'];z=C['choose'];braam(s,.35,26,124);D(s,CRASH,112);war(s,z-.05,112);ost(s,z,[62,62,63,62,65,62,68,67],106,.125,5);N('bass',43,s,z-s,[26,38],108);deep(wd('upar',3),23,124,.5)
    # 9 "Will you go, or stay with me?" Warm but breaking: a clock, a heart, one blow for each choice. After the last word his eyes, and the phone again
    s=C['choose'];z=DUR;E=ED('rahogi');N('hum',95,s,z-s,[24,36],104);N('warm',49,s,E-s,[50,57,62,65],92);heart(s,E,.5,108);clock(s+.25,E,88);hold(s+1.,E,[85,86],38,104);deep(wd('rahogi',1),25,116,.4);deep(wd('rahogi',3),23,124,.5)
    x=math.floor((E+.05)*8+.5)/8;braam(x,z-x-.01,24,127);shriek(x,z-x-.02,81,124);D(x,CRASH,116);climb(x,z-.01,74,92,96,127,.03125);roll(x,z-.01,88,124)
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
