"""Original background music for the video. Two worlds that keep cutting each other off: dark, pounding suspense for the boy and the wave,
a lazy holiday ukulele with a whistle every time we see Mummy. Then dead silence when the wave opens its eyes, a strict dhol march for the scolding,
a crying music box for the small wave, tiptoe strings, and a battle drum with a ticking clock for the question.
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
KICK,SNARE,CLAP,HAT,OPEN,CRASH,TAMB,CLO,CHI,BLO,BHI,WB1,WB2,TOM,SHAK=36,38,39,42,46,49,54,64,63,61,60,76,77,41,70
wd=lambda n,i:L[n]+W[n][i];ED=lambda n:L[n]+TM['lines'][n][1]
steps=lambda a,z,s:[a+i*s for i in range(int((z-a)/s+1e-6))]
def dhol(a,z,v=100):               # deep and sharp sides of a dhol
    t=a;pat=[(0,TOM,1),(0,KICK,1),(.125,BHI,.6),(.25,BHI,.85),(.375,TOM,.8),(.5,BHI,.9),(.5,CLAP,.6),(.625,BHI,.55),(.75,TOM,1),(.875,BHI,.8)]
    while t<z-.01:
        for o,n,k in pat:
            if t+o<z-.02:D(t+o,n,v*k)
        t+=1
def hit(t,c=(38,50,57,62,65),v=112):N('orch',55,t,.35,list(c),v);N('timp',47,t,.5,c[0]+12,v);D(t,CRASH,v*.62);D(t,KICK,v)
def wah(t,ns,d=.13,v=104):
    for i,n in enumerate(ns):N('mute',59,t+i*d,d*.9 if i<len(ns)-1 else d*2,n,v)
def box(t,ns,step=.125,v=100,d=.3):
    for i,n in enumerate(ns):N('box',10,t+i*step,d,n,v);N('glock',9,t+i*step,d*.6,n+12,v*.42)
def heart(a,z,gap=.5,v=112):                      # lub-dub
    for t in steps(a,z,gap):
        for o,k in((0,1),(.17,.72)):D(t+o,KICK,v*k);D(t+o,TOM,v*.7*k);N('timp',47,t+o,.12,38,v*.8*k)
def riser(a,z,lo=62,up=12,v=80,step=.0625):
    for t in steps(a,z,step):k=(t-a)/(z-a);N('tremhold',44,t,step,[lo+int(up*k),lo+3+int(up*k),lo+6+int(up*k)],v+40*k)
# the wave comes: deep strings and tuba that pound faster and faster, every time one half step higher
def doom(a,z,step=.25,up=0,v=112,hi=True):
    pat=[0,0,1,0,0,3,0,1]
    for i,t in enumerate(steps(a,z,step)):
        n=38+up+pat[i%8];d=step*.8;N('cbass',43,t,d,n,v);N('cello',42,t,d,n+12,v*.9);N('tuba',58,t,d,n,v*.62);(i%2==0) and (D(t,TOM,v*.9),N('timp',47,t,.2,38+up,v*.8));D(t,KICK,v*(1 if i%2==0 else .7))
        if hi:N('pizz',45,t+step/2,.08,[74+up+pat[i%8],80+up],v*.72)
# Mummy's world: ukulele, whistle, shaker. It goes on exactly where it stopped, as if nothing had happened
CHD=[([62,66,69,74],38),([59,62,67,71],43),([61,64,69,73],45),([62,66,69,74],38)];AIR=[(0,81),(.25,78),(.5,74),(.75,76),(1,78),(1.375,79),(1.5,78),(1.75,74),(2,76),(2.25,79),(2.5,81),(2.75,83),(3,81),(3.375,78),(3.5,74),(3.75,69)]
def beach(a,z,pos=0.,v=1.,lead=True):
    for t in steps(a,z,.125):
        x=(t-a+pos)%4;c,r=CHD[int(x)];k=round((x%1)*8);o=t-a
        if k in(0,4):N('bass',33,t,.22,r+(0 if k==0 else 7),108*v)
        if k in(2,3,6,7):N('uke',24,t,.11,[n+12 for n in(c if k%2==0 else c[::-1])],(100 if k in(2,6) else 74)*v)
        D(t,SHAK,(92 if k%2==0 else 62)*v);(k in(0,)) and D(t,KICK,84*v);(k==4) and D(t,CHI,96*v)
        if lead:
            for p,n in AIR:
                if abs(p-x)<.01:N('whis',78,t,.2,n+12,96*v);N('steel',114,t,.2,n,98*v)

def story():
    # 1 the hook: one big hit, then the wave pounds nearer
    s=0.;z=C['samun'];hit(0,(38,50,57,62,65),124);doom(.0,z-.02,.25,0,116);riser(.25,z,62,8,76)
    # 2 Mummy: what wave?
    s=C['samun'];z=C['paas'];beach(s,z,0.,1.)
    # 3 closer, crabs run
    s=C['paas'];z=C['nam'];hit(s,(39,51,58,63,66),114);doom(s,z-.02,.25,1,118)
    for i,t in enumerate(steps(s,z,.125)):N('marimba',12,t,.08,[75,78,82,81,78,76,75,70][i%8]+12,92)
    riser(s+.5,z,63,8,72)
    # 4
    s=C['nam'];z=C['bow'];beach(s,z,1.25,1.);N('sitar',104,wd('nam',1),.5,[62,69,74],108)
    # 5 the bow
    s=C['bow'];z=C['badi'];hit(s,(40,52,58,64,67),106);doom(s,z-.02,.125,2,104,False);N('tremhi',44,s,z-s-.02,[76,82],96)
    # 6 how big: everything grows until BADI
    s=C['badi'];z=C['pair'];x=wd('badi',3);doom(s,x-.04,.125,2,112);riser(s,x,64,12,78);hit(x,(38,50,56,62,68),124);N('choir',52,x,z-x-.03,[62,68,74],122);N('brass',61,x,.5,[50,56,62,68],118);N('strs',49,x,z-x-.03,[74,80,86],108)
    for t in steps(x,z,.0625):D(t,TOM,100)
    # 7 her tune again, but the ground shakes it
    s=C['pair'];z=C['touch'];beach(s,z,2.5,.98);bend('uke',24,[(s+i*.02,.5*math.exp(-((i*.02)%.5)*7)*math.sin(i*2.2)) for i in range(int((z-s)/.02))]+[(z,0)])
    for t in steps(s,z,.5):D(t,TOM,120);D(t,KICK,120);N('timp',47,t,.4,38,112)
    # 8 her feet, her blessing
    s=C['touch'];z=C['net'];N('tremhold',44,s,.55,[57,63,69],88);heart(s,s+.5,.25,96)
    for i,(o,c) in enumerate(((.62,[74,78,81,86]),(.87,[76,79,83,88]))):N('harp',46,s+o,.5,c,112);N('glock',9,s+o,.4,[c[0]+12,c[2]+12],100);N('santoor',15,s+o,.4,[c[1],c[3]],104)
    riser(s+1.0,z,56,14,84);N('cbass',43,s+1.0,z-s-1.03,26,116);
    # 9 the first thing that shocks her
    s=C['net'];z=C['stare'];x=wd('net',1);hit(s,(38,44,50,56,62),118);wah(s+.12,[70,69,68],.1,104);hit(x,(39,45,51,57,63),116)
    for i,t in enumerate(steps(x+.125,z-.12,.125)):N('pizz',45,t,.09,[74,80,75,81,76,82,77,83][i%8],104);D(t,WB1 if i%2==0 else WB2,96);(i%2==0) and N('cello',42,t,.1,[50,51][i//2%2],110)
    # 10 silence (nothing at all)
    # 11 RUKO
    s=C['ruko'];hit(L['ruko'],(26,38,45,50,57),127);N('brass',61,L['ruko'],.3,[50,57,62,69],122)
    # 12 a march for a scolding
    s=C['dho'];z=C['dhob'];dhol(s,z,116)
    for i in(1,2):x=wd('dho',i);hit(x,(38+i,50+i,57+i,62+i,66+i),112);N('brass',61,x,.2,[50+i,57+i,62+i,66+i],112)
    for t in steps(s,z,.25):N('tuba',58,t,.16,[38,45][round((t-s)*4)%2],108);N('bass',33,t,.16,[50,45][round((t-s)*4)%2],100)
    s=C['dhob'];z=C['sorry'];dhol(s,z,112);hit(wd('dho',3),(42,54,57,62,66),118);hit(wd('dho',5),(43,55,58,62,67),116)
    for i,t in enumerate(steps(s,z,.125)):N('trom',57,t,.12,69-2*i,104);N('tremhold',44,t,.12,[81-2*i,78-2*i],88);(i%2==0) and N('tuba',58,t,.16,[38,45][i//2%2],104)
    # 13 a very small voice
    s=C['sorry'];z=C['flee'];N('trom',57,s,.3,50,84);bend('trom',57,[(s+i*.03,-2*i/10) for i in range(11)]+[(s+.4,0)])
    for i,n in enumerate([86,82,81,77,79,76,74,73]):
        if s+.36+i*.125<z-.04:N('boxs',10,s+.36+i*.125,.4,n,100);(i%2==0) and N('viol',40,s+.36+i*.125,.26,n-12,82)
    # 14 off she goes, Mummy wins, and so does the ukulele
    s=C['flee'];z=C['suraj'];beach(s,z,0.,1.)
    for i,t in enumerate(steps(s,z,.125)):N('pizz',45,t,.07,[74,81,78,81,76,83,79,83][i%8]+12,108);D(t,CLAP if i%4==2 else HAT,96)
    N('brass',61,s,.18,[62,66,69],108);N('brass',61,s+.75,.22,[62,66,69,74],112)
    # 15 everything is fine. Is it? The tune gets tired and goes wrong
    s=C['suraj'];z=C['beti'];x=wd('suraj',1);y=wd('suraj',2);beach(s,x,1.,.8);N('hum',95,x,z-x-.03,[26,38],112);N('cello',42,x,z-x-.05,38,112);heart(x,z-.1,.5,108)
    for o,n in((0,86),(.375,81),(.75,85),(1.125,80),(1.5,84)):
        if x+o<z-.15:N('boxs',10,x+o,.5,n,92)
    bend('boxs',10,[(x+i*.05,-.4+.3*math.sin(i*.6)) for i in range(int((z-x)/.05))]+[(z,0)]);riser(ED('suraj')-.25,z,56,16,80);N('choir',52,ED('suraj'),z-ED('suraj')-.02,[50,56],96)
    # 16 the Mummy of the wave
    s=C['beti'];z=C['jeet'];hit(s,(26,38,44,50,56),127);N('choir',52,s,z-s-.05,[50,57,62,65],118);N('strs',49,s,L['beti']-s,[74,77,81],108);N('pianolow',0,s,.8,[26,27,38],122)
    for t in steps(s,z,.5):D(t,TOM,124);D(t,KICK,124);N('timp',47,t,.4,38,120);D(t+.25,TOM,100);N('tuba',58,t,.4,26+12,112);N('cbass',43,t,.4,38,112)
    for i,n in((1,39),(3,41),(4,38)):x=wd('beti',i);hit(x,(n,n+12,n+19,n+24,n+27),120);N('brass',61,x,.3,[n+12,n+19,n+24],116)
    # 17 the question: battle drums and a clock
    s=C['jeet'];z=DUR;dhol(s,z-.02,118);hit(s,(38,50,57,62,65),116)
    for i,t in enumerate(steps(s,z,.25)):D(t,WB1 if i%2==0 else WB2,112);N('cbass',43,t,.2,[38,39,38,41][i%4],110);N('brass',61,t+.125,.08,[[62,65,69],[63,67,70]][i//2%2],88)
    hit(wd('jeet',0),(39,51,58,63,67),114);n=int(round(.5/.0625))
    for i in range(n):k=i/n;N('tremhold',44,z-.5+i*.0625,.06,[62+int(8*k),68+int(8*k),74+int(8*k)],70+46*k);D(z-.5+i*.0625,SNARE,30+66*k)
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
