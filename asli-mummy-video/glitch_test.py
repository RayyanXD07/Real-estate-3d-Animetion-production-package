"""Look for single odd frames: a frame that differs a lot from both neighbours while the neighbours look alike.
python3 glitch_test.py folder"""
import glob,sys,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
L=sorted(glob.glob(sys.argv[1]+'/*.jpg'))
def ld(p):im=Image.open(p);im.draft('RGB',(270,480));return np.asarray(im.convert('RGB').resize((135,240)),np.float32)
with ThreadPoolExecutor(2) as e:F=list(e.map(ld,L))
n=[int(p[-8:-4]) for p in L];PRE=round(json.load(open('audio/opening.json'))['pre']*30);cut={PRE+round(v*30) for v in json.load(open('audio/timing.json'))['cuts'].values()};bad=[]      # PRE: frames of the opening in front of the story
for i in range(1,len(F)-1):
    if n[i+1]-n[i-1]!=2 or n[i] in cut or n[i+1] in cut:continue
    a,b,c=[np.abs(x-y).mean() for x,y in((F[i],F[i-1]),(F[i],F[i+1]),(F[i-1],F[i+1]))]
    if min(a,b)>1.6*c+4:bad.append((n[i],round(float(a)),round(float(b)),round(float(c))))
still=[n[i] for i in range(1,len(F)) if n[i]-n[i-1]==1 and np.abs(F[i]-F[i-1]).mean()<.25]
black=[k for k,f in zip(n,F) if f.max()<8]
print(len(F),'frames | odd single frames (frame, vs before, vs after, neighbours):',bad or 'none','| frozen:',still or 'none','| fully black:',black or 'none')
