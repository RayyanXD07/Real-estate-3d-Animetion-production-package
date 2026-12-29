"""Original background music for the zombie series, episode 2: pure suspense, no jokes. The ring tone of the phone is the theme of the series
(a lullaby with two wrong notes). It wakes a whole street, stops dead when he picks up, climbs with every zombie that turns into Mummy, is nearly
gone in the dark, runs up the stairs with war drums and turns warm, with its right notes, when he is in his Mummy's arms. Then the phone rings again.
The end runs into the beginning without a gap. Silence is used like an instrument: after "Shhh!", before the glass bursts, before the drop.
Everything is at 120 BPM, so cuts and zooms land on the beat. Written here as notes, played by FluidSynth with the free FluidR3 instruments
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
def story():
    # 0 the knock of part 1: three blows, a drone, a heart; the lullaby very low under her voice; two knives for two ears
    s=0.;z=C['rule'];E=z-.68
    for i,o in enumerate((0,.2,.4)):deep(o,26-i,122,.18);N('orch',55,o,.1,[38+i,44+i,50+i],96+8*i)
    N('hum',95,.1,z-.1,[24,36],108);heart(.6,E,.5,110);theme(.6,E-.05,-12,64,0);hold(.5,E,[73,74],42,86);N('bass',43,.4,z-.4,[24,31],92)
    deep(E,24,126,.5);shriek(E,.3,80,114);N('choir',52,E,z-E-.03,[60,61,67],104);climb(E+.2,z-.01,66,90,80,124,.03125)
    # 1 the street. One blow of brass, then "Shhh!" and everything holds its breath: a drone, a heart, the lullaby very low
    s=C['rule'];z=C['tring'];A=wd('rule',1);B=wd('rule',5);braam(s,.18,24,124);D(s,CRASH,104);N('hum',95,s+.1,z-s-.1,[24,36],108);N('bass',43,s+.3,z-s-.3,[24,31],94);heart(s+.5,z,.5,110);hold(s+.5,z,[72,73],46,90);deep(A,25,112,.4);deep(B,24,118,.45);theme(s+1.,z-.05,-12,66,0);climb(B+.1,z-.01,54,68,60,114)
    # 2 TRRRING, in the middle of the silence
    s=C['tring'];z=C['turn'];ring(s,z-.02,0,118);deep(s,26,118,.3)
    # 3 hundreds of heads. Then they run
    s=C['turn'];z=C['ring'];N('orch',55,s,.3,[38,44,50,56,62,68],124);shriek(s,.34,80,122);D(s,CRASH,116);braam(s+.375,.6,26,127);D(s+.375,CRASH,112);war(s+.375,z,120);climb(s+.25,z-.01,60,86,88,124);N('choir',52,s+.375,z-s-.42,[62,63,68,74],114)
    # 4 his Mummy is calling. A heart, a hum. Knives when his finger shows who stands behind him
    s=C['ring'];z=C['saath'];ring(s,z-.12,0,108);heart(s,z,.5,112);N('hum',95,s,z-s,[26,38],104);N('cello',43,s,z-s,[38,45],98);A=wd('call',2);H=wd('call',3);K=wd('call',6);deep(s,24,120,.5)
    hold(s,H,[62,68],58,84);N('timp',47,A,.4,45,112);D(A,TOM,104);deep(H,25,100,.4);E=ED('call');climb(H,z-.1,58,74,66,112);shriek(E+.02,max(.12,z-E-.14),79,112);deep(E+.02,26,120)
    # 5 he picks up: the music falls into a hole. Only the hum, a slow heart, one thin tone
    s=C['saath'];z=C['nahi'];N('hum',95,s+.02,z-s,[25,37],104);heart(s+.25,z,.5,104);hold(s+.25,z,[85],44,92);theme(s+.25,z-.05,-12,66,0);N('bass',43,s,z-s,[25,32],92)
    # 6 "...is NOT ME": a deep blow under NAHI, the knives right after it, then they stay
    s=C['nahi'];z=C['hand'];x=wd('saath',7);N('hum',95,s,z-s,[24,36],108);heart(s,x-.1,.25,110);climb(s,x-.04,56,64,70,104);deep(x,24,127,.9);E=ED('saath');q=max(x+.3,E-.08);shriek(q,.5,79,122);N('orch',55,q,.35,[36,42,48,54,61],118);D(q,CRASH,96);N('choir',52,x+.02,z-x-.05,[60,61,67],96);climb(q+.3,z,74,62,104,70);heart(q+.25,z,.25,112)
    # 7 fingers: one low note for each of them. Then the lullaby, half a step too low, so sweetly
    s=C['hand'];z=C['roop'];N('hum',95,s,z-s,[24,36],104)
    for i,n in enumerate((37,38,39,40)):N('pianolow',0,s+.03+i*.1,.16,[n,n+1],96+6*i);N('stac',45,s+.03+i*.1,.1,n+24,104)
    deep(s+.46,25,118,.5);N('strs',48,s+.46,.22,[73,74,79],108);x=L['kya'];theme(x-.05,z-.1,-1,100);climb(x-.2,z-.05,52,66,58,104);heart(s+.75,z,.5,108)
    # 8 "Zombies are changing!" One blow for every new face, each time a step higher
    s=C['roop'];z=C['burst'];N('hum',95,s,z-s,[24,36],106);heart(s,z,.5,108);R=math.ceil((wd('roop',2)-.04)*4-1e-9)/4;climb(s+.1,R-.02,50,62,60,106);hold(s,R,[74,75],50,96);t=R;i=0
    while t<z-.02:N('orch',55,t,.16,[36+i,42+i,48+i,54+i],104+4*i);N('strs',48,t,.21,[72+i,73+i,78+i],98+5*i);D(t,TOM,112);D(t,KICK,114);N('choir',52,t,.24,[60+i,61+i,67+i],104);t+=.25;i+=1
    climb(R,z-.01,62,88,80,124,.03125)
    # 9 a quarter of a second of nothing. Then the glass, and the flame goes out
    s=C['burst'];z=C['dark'];climb(s,s+.24,88,97,110,126,.03125);x=s+.25;braam(x,.42,25,127);D(x,CRASH,124);shriek(x,.42,82,124);N('choir',52,x,.45,[62,63,68,74],120);war(x,x+.5,122);deep(x+.5,22,122,.25)
    # 10 the dark. A heart. In every flash there are more of them, and every blow is harder. Between them somebody plays the lullaby far too slowly
    s=C['dark'];z=C['near'];N('hum',95,s,z-s,[24,36],106);N('bass',43,s,z-s,[24,31],96)
    for i,o in enumerate((.25,.75,1.5,2.0)):
        t=s+o;deep(t,24+i,106+6*i,.4);N('strs',48,t,.16+.04*i,[74+2*i,75+2*i,80+2*i,86+2*i],98+8*i);N('orch',55,t,.2,[36+i,42+i,48+i],90+10*i);D(t,CRASH,64+14*i)
        for j in range(2):q=t+.2+j*.15;q<z-.1 and D(q,TOM,58+10*i)
    [N('box',10,s+.5+.25*i,.7,n,78) for i,n in enumerate((80,76,73,79,80,76,74,73,80,76)) if s+.5+.25*i<z-.1];hold(s+.5,z,[84,85],38,86);climb(z-.75,z,56,66,50,108)
    # 11 they listen. The highest tone there is, and his heart, faster and faster
    s=C['near'];z=C['drop'];hold(s,z,[97],50,104);hold(s+.5,z,[98],40,104,'hold2');N('hum',95,s,z-s,[23,35],96);t=s
    while t<z-.06:D(t,KICK,100);D(t,TOM,78);k=(t-s)/(z-s);D(t+.09,KICK,70);t+=.33-.17*k
    # 12 the drop falls: everything holds its breath
    # 13 TIP. Nothing. Then the ears, and the strings run up
    s=C['tip'];z=C['mil'];climb(s+.42,z-.01,50,80,64,124,.03125);roll(s+.42,z-.02,40,124);N('horn',60,s+.42,z-s-.44,[38,39],112)
    # 14 FOUND YOU: brass, choir, war drums
    s=C['mil'];z=C['kick'];braam(s,.3,26,122);N('choir',52,s,z-s-.05,[62,63,68,74],116);D(s,CRASH,118);x=ED('milg');braam(x-.02,max(.15,z-x-.04),25,127);shriek(x-.02,max(.15,z-x-.04),81,122);D(x-.02,CRASH,110)
    for i in range(int((z-s-.05)/.0625)):t=s+i*.0625;D(t,TOM,112 if i%4==0 else 76);(i%4==0) and D(t,KICK,116)
    # 15 the door flies open: light, trumpets, for the first time a bright chord
    s=C['kick'];z=C['chase'];braam(s,.26,26,126);D(s,CRASH,124);N('choir',52,s,.6,[62,66,69,74],118);N('strs',48,s,.6,[62,66,69,74,78],112);N('trp',56,s+.02,.3,[74,78],110);[N('harp',46,s+.05+i*.0625,.3,62+[0,4,7,12,16,19,24,28][i%8],100) for i in range(8)];war(s+.25,z,112);ost(s+.25,z,[62,62,64,62,66,62,69,66],104);x=L['bhaago'];deep(x,26,112,.3);climb(ED('bhaago'),z-.01,66,80,84,120)
    # 16 up the stairs. The whole house runs after them
    s=C['chase'];z=C['slam'];g=s+1.125;war(s,z,126);ost(s,z,[62,62,63,62,65,62,68,67],120,.125,8);N('bass',43,s,z-s,[26,38],116);braam(s,.4,26,126);D(s,CRASH,120);N('choir',52,s,.95,[62,63,69,74],114);N('orch',55,g,.3,[38,44,50,56,62,68],127);shriek(g,.4,84,126);D(g,CRASH,122);braam(s+1.5,.4,28,126);D(s+1.5,CRASH,112);N('choir',52,s+1.5,z-s-1.55,[64,65,71,76],120);climb(s+1.5,z-.01,64,92,92,127);roll(z-.5,z-.01,60,126)
    # 17 iron. Three blows, between them nothing
    s=C['slam'];z=C['hug'];climb(s,s+.19,90,97,112,126,.03125)
    for o,v,n in((.2,127,22),(.42,116,24),(.62,120,23)):deep(s+o,n,v,.16);N('orch',55,s+o,.12,[n+12,n+18,n+24],v-6)
    D(s+.2,CRASH,122)
    # 18 her arms. Warm strings, harp, the lullaby as it should be
    s=C['hug'];z=C['again'];N('warm',49,s,z-s,[50,57,62,66,69],106);N('warm',49,s+1.,max(.1,z-s-1.),[74,78],94);N('cello',43,s,z-s,[38,45],88);[N('box',10,s+.25*i,.7,n,104) for i,n in enumerate(RIGHT+[81,78]) if s+.25*i<z-.05];[N('harp',46,s+.125*i,.5,n,78) for i,n in enumerate((50,57,62,66,69,66,62,57)*3) if s+.125*i<z-.05]
    # 19 the phone. The warm chord bends out of tune
    s=C['again'];z=C['ask'];ring(s,z-.02,0,114);N('sour',49,s,z-s,[50,56,62,65,69],106);bend('sour',49,[(s+i*(z-s)/20,-1.6*i/20) for i in range(21)]);N('hum',95,s+.25,z-s-.25,[25,37],104);deep(s+.5,25,122);shriek(s+.5,.3,78,106);heart(s+.5,z,.25,106)
    # 20 "Shall I run, or stay silent?" A clock, a heart, one deep blow for each choice. After his last word her head comes round, and it starts again
    s=C['ask'];z=DUR;B=wd('ask',0);J=wd('ask',1);K=wd('ask',3);E=ED('ask')-.04;N('hum',95,s,z-s,[24,36],106);clock(s,E,110);heart(s+.25,E,.5,110);hold(s,E,[85,86],46,112);theme(s+.25,E-.05,-12,66,0);deep(B,25,118,.4);deep(K,23,126,.6);climb(J+.2,E,52,68,64,116);N('bass',43,s,E-s,[24,31],92)
    x=math.floor(E*8+.5)/8;braam(x,z-x-.01,24,127);shriek(x,z-x-.02,81,126);D(x,CRASH,118);climb(x,z-.01,74,92,100,127,.03125);roll(x,z-.01,90,126)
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
