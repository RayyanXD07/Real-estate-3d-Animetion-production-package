"""Original background music for the zombie series, episode 1. A creepy music box over a heartbeat, a dark brass hit when the street appears,
strings that climb while the zombie rises behind Mummy, dead silence when everybody has heard the boy, then war drums into the glass.
Tiptoe strings while Mummy finds out they are blind, a hero's fanfare with dhol for the chappal, the lullaby with its right notes when it is over,
dead silence for the knock, the lullaby far too slow for the voice behind the door, a ticking clock for the question.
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
def story():
    # 1 the window: heartbeat, music box, a dark hum. Two hits on the words that count
    s=0.;z=C['street'];hit(0,(38,50,57,62,65),116);heart(.25,z,.5,112);theme(.125,z-.1,0,102);N('hum',95,s,z,[26,38],100);N('cello',43,s,z,[38,45],100);x=wd('awaaz',1);N('orch',55,x,.3,[38,50,57,63],92);N('timp',47,x,.4,45,108);x=wd('awaaz',2);N('orch',55,x,.3,[39,51,58,63],108);D(x,CRASH,60);ost(x+.05,z,[62,62,63,62],84)
    climb(z-.38,z,60,74,60,112)
    # 2 the street: brass of disaster, marching strings
    s=C['street'];z=C['hand'];braam(s,1.1,26,126);D(s,CRASH,110);N('choir',52,s,z-s-.05,[62,65,69],108);ost(s,z,[62,62,65,62,63,62,68,62],100)
    for i in range(int((z-s)/.25)):D(s+i*.25,TOM,104 if i%2==0 else 80);D(s+i*.25+.125,SNARE,42)
    # 3 a hand, another hand, a head: everything stops for each hand, then the climb starts
    s=C['hand'];z=C['mmm'];N('pianolow',0,s+.06,.24,[26,27,38],120);N('strs',48,s+.06,.2,[74,75,80],104);N('pianolow',0,s+.31,.3,[28,29,40],122);N('strs',48,s+.31,.2,[76,77,82],110);N('hum',95,s,z-s,[26,38],100);heart(s+.5,z+.05,.25,104);climb(s+.44,z,50,60,64,96);theme(s+.5,z-.1,-1,84,2)
    # 4 he must not scream
    s=C['mmm'];z=C['kya'];N('strs',48,s,.5,[80,81,86,87],120);N('orch',55,s,.3,[44,50,56,62],116);D(s,CRASH,90);climb(s+.1,z,62,68,92,104);heart(s+.25,z,.25,116)
    # 5 she asks so sweetly: the music box alone, half a step too low, while the strings climb behind her back
    s=C['kya'];z=C['shout'];theme(s,z-.3,-1,106);N('hum',95,s,z-s,[25,37],104);climb(s,z-.06,54,80,58,124);heart(s,z-.2,.5,106);n=int(round(.5/.0625))
    for i in range(n):D(z-.5+i*.0625,TOM,46+9*i)
    # 6 the scream: one bang on each word, the second one deep, so that PEECHE stays clear
    s=C['shout'];hit(s,(38,50,57,62,65),118);x=wd('peeche',1);N('pianolow',0,x,.5,[26,38],124);N('timp',47,x,.5,38,124);D(x,KICK,124);D(x,TOM,124)
    # 7 silence. Then a drum roll from far away
    s=C['turn'];z=C['rush'];N('glass',98,s+.03,.7,[86,87],70);n=int(round(.5/.03125))
    for i in range(n):k=i/n;D(z-.5+i*.03125,TOM,20+100*k*k);(i%2==0) and N('timp',47,z-.5+i*.03125,.06,38,20+100*k*k)
    climb(z-.38,z,48,62,40,118);x=s+.36;N('box',10,x,.5,81,84)
    # 8 here they come: war drums, brass, screaming strings, cut off in the middle
    s=C['rush'];z=end['rush'];braam(s,.48,26,127);braam(s+.5,z-s-.5,27,127);D(s,CRASH,120);D(s+.5,CRASH,112);N('choir',52,s,z-s,[62,63,68,74],122);N('strs',48,s,z-s,[74,75,80,86],112)
    for i in range(int((z-s)/.0625)):t=s+i*.0625;D(t,TOM,118 if i%4==0 else 84);(i%2==0) and D(t,KICK,116);(i%4==2) and D(t,SNARE,112)
    ost(s,z,[62,63,68,63],112,.0625,6)
    # 9 all of them in the glass: one huge hit, then nothing but a trembling string
    s=C['slam'];z=C['dekh'];braam(s,.55,24,127);D(s,CRASH,124);D(s+.13,TOM,118);D(s+.2,TOM,118);D(s+.27,KICK,120);N('orch',55,s,.3,[36,48,54,60,66],122);N('tremhold',44,s+.4,z-s-.4,[74,75,80],78);N('hum',95,s+.3,z-s-.3,[24,36],104);heart(s+.5,z,.25,96)
    # 10 nose to nose with them: tiptoe. The bass walks, a clarinet makes fun of it, a hit on SUNTE
    s=C['dekh'];z=C['hic'];tip(s,z-.05,102);theme(s+.25,s+1.25,-12,70);heart(s,z-.1,.5,92);x=wd('dekh',5);N('orch',55,x,.25,[38,50,56,62],98);N('timp',47,x,.4,38,112);N('xyl',13,x,.12,[86,92],96);climb(z-.5,z-.02,58,66,56,92)
    # 11 the hiccup: total silence round it, then one silly little note
    s=C['hic'];z=C['heads'];x=L['hic'];N('hum',95,s,x-s-.03,[26,38],96);N('pizz',45,s+.02,.12,[50,56],96);N('tremhold',44,s,x-s-.04,[80,81],70);N('glass',98,x+.12,.3,[86,87],72)
    # 12 every head turns
    s=C['heads'];z=C['saans'];braam(s+.03,z-s-.08,27,124);N('orch',55,s+.03,.25,[39,51,57,63,69],120);D(s+.03,CRASH,112);climb(s+.25,z,60,70,84,118);[D(z-.375+i*.0625,TOM,60+9*i) for i in range(6)]
    # 13 hold your breath. The strings do it too: one tone, higher and higher
    s=C['saans'];z=C['puff'];heart(s,z,.25,112);climb(s,z,56,64,78,100);ost(s,z,[50,50,51,50],96);N('hum',95,s,z-s,[26,38],100);x=wd('saans',1);N('orch',55,x,.25,[38,50,57,63],92);N('timp',47,x,.35,38,108)
    # 14 he turns red
    s=C['puff'];z=C['krack'];x=L['hik'];climb(s,x-.05,64,86,92,124,.03125);[D(s+i*.03125,SNARE,34+5*i) for i in range(int((x-s-.05)/.03125))];N('timp',47,x+.02,.3,38,118);D(x+.02,KICK,118)
    # 15 the glass gives way
    s=C['krack'];z=C['chap']
    for i,(o,n) in enumerate(((0,26),(.3,27),(.5,29))):N('trom',57,s+o,.2,[n+12,n+19,n+24],120+2*i);N('tuba',58,s+o,.22,[n,n+12],124);N('pianolow',0,s+o,.2,[n,n+1,n+12],122);D(s+o,CRASH,110);D(s+o,KICK,124);D(s+o,TOM,120)
    ost(s,z-.04,[62,63,68,63],116,.0625,8);climb(s,z-.04,66,82,96,124)
    # 16 the chappal: the lights go orange, dhol, brass, a hero enters
    s=C['chap'];z=C['fly'];x=wd('chap',1);b_=s+round((x-s)/.25)*.25;dhol(b_,z,118);N('hum',95,s,b_-s,[26,38],104);N('sitar',104,s,.5,[50,57,62],112);bend('sitar',104,[(s,-1.6),(s+.14,0)]);y=wd('chap',2)
    for t,ns in((s+.02,[50,57,62]),(b_,[57,62,69]),(b_+.5,[60,65,69]),(b_+.75,[62,69,74])):N('hero',61,t,.2,ns,112);N('trp',56,t,.18,[ns[1]+12,ns[2]+12],96)
    N('orch',55,x,.3,[50,57,62,69,74],112);N('timp',47,x,.4,38,118);N('orch',55,y,.3,[53,60,65,72,77],108);N('hero',61,z-.25,.25,[57,64,69,73],120);N('strs',48,b_,z-b_-.02,[62,69,74],92);D(s,CRASH,96)
    # 17 it flies: choir, a run of strings upwards, then only a falling flute before it lands
    s=C['fly'];z=C['alarm'];N('hero',61,s,.7,[50,57,62,66,69],120);N('trp',56,s,.6,[74,78,81],108);N('choir',52,s,z-s-.1,[62,66,69,74,78],118);D(s,CRASH,118);dhol(s,s+.75,116);[N('harp',46,s+.05+i*.0625,.3,62+[0,4,7,12,16,19,24,28][i%8]+(12 if i>7 else 0),104) for i in range(10)];ost(s,s+1.0,[62,66,69,74],100)
    N('flute',73,z-.55,.5,86,104);bend('flute',73,[(z-.55+i*.05,2-4*(i/10)) for i in range(11)]);[D(z-.375+i*.0625,SNARE,50+10*i) for i in range(5)]
    # 18 everybody runs to the taxi
    s=C['alarm'];z=C['phew'];D(s,CRASH,112);N('orch',55,s,.3,[38,50,57,62,66],116);dhol(s+.25,z-.02,122);N('hero',61,s+.25,.45,[50,57,62,66],112);N('hero',61,s+.75,.45,[52,59,64,68],116);ost(s+.25,z,[62,66,69,66],104);N('trp',56,s+.75,.4,[76,80],100)
    # 19 quiet. The lullaby, for the first time with the right notes
    s=C['phew'];z=C['knock'];N('strs',48,s,z-s-.1,[50,57,62,66,69],84);N('harp',46,s,.8,[50,57,62],100);[N('box',10,s+.125*i,.5,n,104) for i,n in enumerate((81,78,74,69,74,78))];[N('glock',9,s+.125*i,.2,n+12,40) for i,n in enumerate((81,78,74,69,74,78))]
    # 20 the knock: nothing at all. After the third one a very low piano
    s=C['knock'];z=C['nahi'];N('pianolow',0,s+.56,.6,[26,27,38],118);N('hum',95,s+.56,z-s-.56,[26,38],100);N('strs',48,s+.6,z-s-.62,[74,75],70)
    # 21 zombies do not knock
    s=C['nahi'];z=C['under'];heart(s,z,.5,104);N('hum',95,s,z-s,[25,37],102);tip(s+.25,z-.05,90,-1);climb(s,z,50,58,56,96,.125);x=wd('knock',2);N('orch',55,x,.25,[37,49,55,61],100);N('timp',47,x,.4,37,116);N('box',10,z-.5,.4,80,96);N('box',10,z-.25,.4,75,96)
    # 22 two feet, and her own chappal comes back
    s=C['under'];z=C['voice'];N('hum',95,s,z-s,[24,36],108);N('strs',48,s,z-s,[72,73,79],74);[N('box',10,s+i*.25,.7,n,106) for i,n in enumerate((81,77,74,80,81))];[N('cel',8,s+i*.25,.6,n-12,62) for i,n in enumerate((81,77,74,80,81))];N('pianolow',0,s+.46,.6,[24,25,36],112);climb(z-.4,z,60,68,60,104)
    # 23, 24 the voice. The music box far too slow, everything else holds its breath
    s=C['voice'];z=C['end'];N('pianolow',0,s,.6,[25,26,37],120);N('choir',52,s+.5,z-s-.55,[61,62,68],92);N('hum',95,s,z-s,[25,37],106);heart(s+.25,z,.5,108);[N('box',10,s+.5*i,.9,n,104) for i,n in enumerate((80,76,73,79))];x=C['faces'];N('strs',48,x,.4,[79,80,85],104);N('timp',47,x,.5,37,118);climb(z-1.0,z,54,66,60,108)
    # 25 the question: a clock. The ears: two silly notes. And up into the beginning again
    s=C['end'];z=DUR;E=ED('khol')+.1;t=s
    while t<z-.05:D(t,WB1,112);D(t+.125,WB2,84);t+=.25
    ost(s,E,[50,57,51,57],92,.125);N('hum',95,s,z-s,[26,38],100);heart(s,E,.5,104);theme(s+.25,E,-12,56)      # no hit on the words themselves: the question must be crystal clear
    for o,n in((0,68),(.25,74)):N('xyl',13,E+o,.15,[n,n+6,n+12],118);N('pizz',45,E+o,.2,[n-24,n-18],112);N('orch',55,E+o,.2,[n-30,n-24,n-18],104);D(E+o,TAMB,84)
    braam(E+.62,max(.2,z-E-.66),26,122);climb(E+.4,z-.03,62,84,80,124,.03125);theme(E+.5,z-.05,0,108)
def tip(a,z,v=100,up=0):                         # tiptoe: plucked bass, a clarinet with a wrong note
    B_=[38,45,41,44];t=a;i=0
    while t<z-.02:
        N('pizz',45,t,.12,[B_[i%4]+up,B_[i%4]+12+up],v);(i%2==1) and N('pizz',45,t+.125,.1,[62+up,65+up],v*.72);(i%4==3) and N('clar',71,t,.1,68+up,v*.8);t+=.25;i+=1
def dhol(a,z,v=118):                             # the drum of every Indian hero
    P_=[(0,1,1),(.125,0,.6),(.1875,0,.55),(.25,0,.85),(.375,1,.8),(.4375,0,.6)];t=a
    while t<z-.02:
        for o,b,g in P_:
            if t+o<z-.02:
                if b:D(t+o,KICK,v*g);D(t+o,TOM,v*g);D(t+o,64,v*g*.9);N('taiko',116,t+o,.15,45,v*g)
                else:D(t+o,63,v*g);D(t+o,CLAP,v*g*.5);D(t+o,62,v*g*.7)
        t+=.5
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
