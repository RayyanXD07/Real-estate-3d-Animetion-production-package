"""Work out when every line starts, when shots change and when captions show. Writes audio/timing.json."""
import wave,json
def d(n):
    w=wave.open(f'audio/{n}.wav');return w.getnframes()/w.getframerate()
L={'m1':0,'b':2.2333,'m2':4.8};D={n:d(n) for n in('m1','b','m2','narr','boybas','mumbaat','boykha','mumhaay')}
W=json.load(open('audio/words.json'))           # word start times inside each new line, in seconds
L['narr']=6.75;end=L['narr']+D['narr']
house=7.75;L['boybas']=max(end-.05,house+3.0);
L['mumbaat']=L['boybas']+D['boybas']+.15
eat=L['mumbaat']+D['mumbaat']+.05;L['boykha']=eat+2.15
L['mumhaay']=L['boykha']+D['boykha']+.15
loop=L['mumhaay']+D['mumhaay']+.08;dur=round((loop+.8)*30)/30
B=lambda s:f'<b>{s}</b>'
C=[[0,.6,'Beta!'],[.6,1.12,'Ek '+B('ROTI')],[1.12,2.22,'aur le lo!'],[2.24,3.2,'Mummy…'],[3.2,3.86,'Pet '+B('PHAT')],[3.86,4.76,'jaayega!'],[4.8,5.06,'Bas'],[5.06,5.92,B('EK AUR!')]]
T={'narr':['Mummy',B('jitni baar'),B('“EK AUR”'),'bolti hai…','roti',B('SACH MEIN'),'badhti','jaati hai!'],
   'boybas':['Mummy!','ab '+B('BAS'),'karo!'],'mumbaat':['Baatein','mat banao!',B('CHUPCHAAP'),'khao!'],
   'boykha':['Mummy…',B('SAB'),'kha liya!'],'mumhaay':[B('HAAY RAM!'),'Kuch khaya','hi '+B('NAHI'),'isne!']}
for n,c in T.items():
    s=[L[n]+x for x in W[n]];assert len(s)==len(c),n
    for i,x in enumerate(c):C.append([round(s[i],3),round(s[i+1] if i+1<len(s) else L[n]+D[n],3),x])
C.append([round(eat+.1,3),round(eat+2.05,3),'*nom nom*']);C.append([round(loop+.1,3),dur,'Aapki '+B('MUMMY')+' bhi?'])
o=dict(lines={n:[round(L[n],4),round(D[n],3)] for n in L},house=house,roof2=L['boybas']+W['boybas'][1]-.12,scold2=L['mumbaat']+W['mumbaat'][2]-.05,eat=eat,shock2=L['mumhaay']+W['mumhaay'][1]-.05,loop=loop,dur=dur,caps=sorted(C))
json.dump(o,open('audio/timing.json','w'),ensure_ascii=False,indent=0);print('length',round(dur,2),'s, frames',round(dur*30))
