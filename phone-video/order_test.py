"""Same frames drawn in two different orders must give the same picture. python3 order_test.py folderA folderB"""
import glob,sys,numpy as np
from PIL import Image
a,b=sys.argv[1:3];bad=0;L=sorted(glob.glob(a+'/*.jpg'))
for p in L:
    x,y=[np.asarray(Image.open(q).convert('RGB').resize((270,480)),float) for q in(p,p.replace(a,b))];d=np.abs(x-y)
    if d.max()>12:bad+=1;print(p[-8:-4],'max',round(d.max()),'mean',round(d.mean(),2))
print(len(L),'frames compared, depend on drawing order:',bad)
