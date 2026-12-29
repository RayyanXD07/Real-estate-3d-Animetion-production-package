"""Original background music for the zombie series: a creepy music box over a heartbeat, a dark brass hit when the street appears,
strings that climb while the zombie rises behind Mummy, dead silence when everybody has heard the boy, then war drums.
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
    s=C['rush'];z=DUR-.08;braam(s,.48,26,127);braam(s+.5,z-s-.5,27,127);D(s,CRASH,120);D(s+.5,CRASH,112);N('choir',52,s,z-s,[62,63,68,74],122);N('strs',48,s,z-s,[74,75,80,86],112)
    for i in range(int((z-s)/.0625)):t=s+i*.0625;D(t,TOM,118 if i%4==0 else 84);(i%2==0) and D(t,KICK,116);(i%4==2) and D(t,SNARE,112)
    ost(s,z,[62,63,68,63],112,.0625,6)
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
