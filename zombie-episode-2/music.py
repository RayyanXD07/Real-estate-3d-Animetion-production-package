"""Original background music for the zombie series, episode 2: pure suspense, no jokes. The ring tone of the phone is the theme of the series
(a lullaby with two wrong notes). It rings, stops dead when he picks up, creeps back under the voice, is nearly gone in the dark, and turns warm,
with its right notes, when he is in his Mummy's arms. Then the phone rings again. The end runs into the beginning without a gap.
Silence is used like an instrument: before the hand, the foot, the drop, the bang.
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
def story():
    # 1 the phone rings, a heart beats, something hums in the dark. Knives when his finger shows who stands behind him
    s=0.;z=C['saath'];ring(0,z-.12,0,108);heart(0,z,.5,112);N('hum',95,s,z,[26,38],104);N('cello',43,s,z,[38,45],98);A=wd('call',2);H=wd('call',3);K=wd('call',6)
    deep(0,26,110);hold(s,H,[62,68],58,84);N('timp',47,A,.4,45,112);D(A,TOM,104);deep(H,25,100,.4);E=ED('call');climb(H,z-.1,58,74,66,112);shriek(E+.02,max(.12,z-E-.14),79,112);deep(E+.02,26,120)
    # 2 he picks up: the music falls into a hole. Only the hum, a slow heart, one thin tone
    s=C['saath'];z=C['nahi'];N('hum',95,s+.02,z-s,[25,37],104);heart(s+.25,z,.5,104);hold(s+.25,z,[85],44,92);theme(s+.25,z-.05,-12,66,0);N('bass',43,s,z-s,[25,32],92)
    # 3 "...is NOT ME": a deep blow under NAHI, the knives right after it, then they stay
    s=C['nahi'];z=C['hand'];x=wd('saath',7);N('hum',95,s,z-s,[24,36],108);heart(s,x-.1,.25,110);climb(s,x-.04,56,64,70,104);deep(x,24,127,.9);E=ED('saath');q=max(x+.3,E-.08);shriek(q,.5,79,122);N('orch',55,q,.35,[36,42,48,54,61],118);D(q,CRASH,96);N('choir',52,x+.02,z-x-.05,[60,61,67],96);climb(q+.3,z,74,62,104,70);heart(q+.25,z,.25,112)
    # 4 fingers: one low note for each of them. Then the lullaby, half a step too low, so sweetly
    s=C['hand'];z=C['sunti'];N('hum',95,s,z-s,[24,36],104)
    for i,n in enumerate((37,38,39,40)):N('pianolow',0,s+.03+i*.1,.16,[n,n+1],96+6*i);N('stac',45,s+.03+i*.1,.1,n+24,104)
    deep(s+.46,25,118,.5);N('strs',48,s+.46,.22,[73,74,79],108);x=L['kya'];theme(x-.05,z-.1,-1,100);climb(x-.2,z-.05,52,66,58,104);heart(s+.75,z,.5,108)
    # 5 he waves in front of her eyes
    s=C['sunti'];z=C['ear'];ost(s+.625,z,[50,50,51,50,50,50,53,51],96);N('hum',95,s,z-s,[26,38],98);heart(s+.5,z,.5,100);hold(s,z,[74,75],52,90)
    # 6 she only HEARS: ear, ear
    s=C['ear'];z=C['lamp'];x=wd('sunti',5);climb(s,x-.03,62,70,80,110);deep(x,26,122);E=ED('sunti');N('timp',47,x+.16,.4,40,120);D(x+.16,TOM,118);shriek(E+.0,max(.2,z-E-.02),80,118);N('hum',95,s,z-s,[25,37],104);heart(s,z,.25,104);climb(E,z,60,72,84,118)
    # 7 the lamp: the strings flicker with the flame and go out with it
    s=C['lamp'];z=C['dark']
    for a_,b_,v in((0,.1,112),(.18,.3,108),(.36,.5,120)):N('flick',44,s+a_,b_-a_,[62,63,69,75],v);N('strs',48,s+a_,b_-a_,[74,75,81],v*.86);N('horn',60,s+a_,b_-a_,[38,45],v*.8)
    N('hum',95,s+.5,z-s-.5,[24,36],110);deep(s+.5,24,118,.45);heart(s+.62,z,.25,84)
    # 8 the dark. A heart. In every flash she is nearer, and every blow is harder. Between them somebody plays the lullaby far too slowly
    s=C['dark'];z=C['foot'];N('hum',95,s,z-s,[24,36],106);N('bass',43,s,z-s,[24,31],96)
    for i,o in enumerate((.25,1.0,1.75,2.5)):
        if s+o>=z-.05:continue
        t=s+o;deep(t,24+i,106+6*i,.4);N('strs',48,t,.16+.04*i,[74+2*i,75+2*i,80+2*i,86+2*i],98+8*i);N('orch',55,t,.2,[36+i,42+i,48+i],86+10*i);D(t,CRASH,60+14*i)
        for j in range(3):q=t+.25+j*.17;q<z-.1 and D(q,TOM,58+10*i)
    [N('box',10,s+.5+.25*i,.7,n,78) for i,n in enumerate((80,76,73,79,80,76,74,73)) if s+.5+.25*i<z-.1];hold(s+.5,z,[84,85],38,84);climb(z-.5,z,56,64,50,104)
    # 9 silence. A foot
    s=C['foot'];z=C['near'];deep(s+.24,22,127,.5);N('hum',95,s+.24,z-s-.24,[22,34],104)
    # 10 she listens. The highest tone there is, and his heart, faster and faster
    s=C['near'];z=C['drop'];hold(s,z,[97],50,104);hold(s+.5,z,[98],40,104,'hold2');N('hum',95,s,z-s,[23,35],96);t=s
    while t<z-.06:D(t,KICK,100);D(t,TOM,78);k=(t-s)/(z-s);D(t+.09,KICK,70);t+=.33-.17*k
    # 11 the drop falls: everything holds its breath
    # 12 TIP. Nothing. Then the ear, and the strings run up
    s=C['tip'];z=C['mil'];climb(s+.42,z-.01,50,80,64,124,.03125);roll(s+.42,z-.02,40,124);N('horn',60,s+.42,z-s-.44,[38,39],112)
    # 13 FOUND YOU: brass, choir, war drums
    s=C['mil'];z=C['bang'];braam(s,.3,26,122);N('choir',52,s,z-s-.05,[62,63,68,74],116);D(s,CRASH,118);x=ED('milg');braam(x-.02,max(.2,z-x-.04),25,127);shriek(x-.02,max(.2,z-x-.04),81,122);D(x-.02,CRASH,110)
    for i in range(int((z-s-.05)/.0625)):t=s+i*.0625;D(t,TOM,112 if i%4==0 else 76);(i%4==0) and D(t,KICK,116)
    # 14 three blows on the door
    s=C['bang'];z=C['snap']
    for o,n in((0,26),(.25,25),(.5,24)):N('orch',55,s+o,.14,[n+12,n+18,n+24,n+30],112);N('tuba',58,s+o,.16,[n,n+12],120);D(s+o,KICK,124);D(s+o,TOM,118);N('timp',47,s+o,.18,n+12,122)
    N('hold2',44,s+.62,.12,[80,81],70)
    # 15 her voice from outside: for the first time the lullaby has a right note in it
    s=C['snap'];z=C['listen'];N('hum',95,s,z-s,[26,38],98);hold(s,z,[69,74],44,84);heart(s+.25,z,.5,102);N('bass',43,s,z-s,[26,33],90);[N('harp',46,s+.25*i+.25,.8,n-12,84) for i,n in enumerate((81,78,74,69,78,74,69)) if s+.25*i+.25<z-.1]
    # 16 on tiptoe to the bolt. A clock
    s=C['listen'];z=C['bolt'];clock(s,z,108);ost(s,z,[38,38,39,38],88,.25);N('hum',95,s,z-s,[24,36],104);heart(s+.25,z,.5,104);climb(s,z,50,56,54,84);N('cel',8,s+.5,.5,68,60);N('cel',8,s+1.0,.5,67,60)
    # 17 metal on metal, three times. The strings pull with him
    s=C['bolt'];z=C['look'];N('hum',95,s,z-s,[24,36],100);t=s
    while t<z-.06:k=(t-s)/(z-s);D(t,KICK,96+16*k);D(t+.09,KICK,70);t+=.3-.14*k
    for i,(o,d) in enumerate(((.12,.22),(.5,.24),(.86,.26))):climb(s+o,s+o+d,56+5*i,62+5*i,78+10*i,104+7*i,.03125)
    hold(s,z,[85+0,86],46,100)
    # 18 she looks down
    s=C['look'];z=C['out'];N('hum',95,s,z-s,[23,35],108);N('pianolow',0,s,.5,[23,24,35],114);climb(s+.1,z-.01,54,82,62,126,.03125);roll(s+.36,z-.02,40,124)
    # 19 out: brass, a door full of light, hope. And SLAM
    s=C['out'];z=C['hug'];braam(s,.35,26,120);D(s,CRASH,120);N('choir',52,s,.8,[62,66,69,74],118);N('strs',48,s,.8,[62,66,69,74,78],108);[N('harp',46,s+.05+i*.0625,.3,62+[0,4,7,12,16,19,24,28][i%8],100) for i in range(8)]
    for i in range(12):D(s+i*.0625,TOM,112 if i%4==0 else 78);(i%4==0) and D(s+i*.0625,KICK,112)
    N('trp',56,s+.02,.3,[74,78],104);x=s+.9;deep(x,24,127,.35);N('orch',55,x,.2,[36,43,48],108)
    # 20 her arms. Warm strings, harp, the lullaby as it should be
    s=C['hug'];z=C['again'];N('warm',49,s,z-s,[50,57,62,66,69],104);N('warm',49,s+1.,max(.1,z-s-1.),[74,78],92);N('cello',43,s,z-s,[38,45],84);[N('box',10,s+.25*i,.7,n,104) for i,n in enumerate(RIGHT) if s+.25*i<z-.05];[N('harp',46,s+.125*i,.5,n,78) for i,n in enumerate((50,57,62,66,69,66,62,57)*3) if s+.125*i<z-.05]
    # 21 the phone. The warm chord bends out of tune
    s=C['again'];z=C['dmat'];ring(s,L['dmat']-.02,0,112);N('sour',49,s,z-s,[50,56,62,65,69],104);bend('sour',49,[(s+.02*i*z*0+i*(z-s)/20,-1.6*i/20) for i in range(21)]);N('hum',95,s+.25,z-s-.25,[25,37],104);deep(s+.5,25,120);shriek(s+.5,.25,78,104);heart(s+.5,z,.25,104)
    # 22 "Do NOT open the door": a blow under MAT, two knives for two ears once the word is over
    s=C['dmat'];z=C['quiz'];x=wd('dmat',2);E=ED('dmat');N('hum',95,s,z-s,[24,36],106);heart(s,z,.5,108);theme(s+.25,x-.1,-12,60);hold(s,x,[85,86],44,100);deep(x,24,124,.7);climb(x+.1,z,58,72,70,116);N('choir',52,x,z-x-.03,[60,61,67],90)
    shriek(max(E,z-.22),max(.12,z-max(E,z-.22)-.02),80,112)
    # 23 the question: a clock, her neck, and the phone again: straight into the beginning
    s=C['quiz'];z=DUR;clock(s,z,112);N('hum',95,s,z-s,[24,36],106);braam(s+.02,.3,24,116);climb(s+.1,s+.75,40,58,84,112);deep(s+.75,24,122,.4);shriek(s+.75,.3,79,112);heart(s,z,.25,108);n=int(round((z-(s+.875))/.125));ring(z-n*.125,z,-n%8,110);climb(z-.5,z-.01,62,84,70,122,.03125)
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
