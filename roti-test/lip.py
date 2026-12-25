import wave,struct,json,numpy as np
o={}
for n in('m1','b','m2','narr','boybas','mumbaat','boykha','mumhaay'):
    w=wave.open(f'audio/{n}.wav');y=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.;h=w.getframerate()//30
    e=np.array([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)]);e=np.clip(e/np.percentile(e,88),0,1)**.8;e[e<.12]=0
    o[n]=[round(float(x),3) for x in np.convolve(np.pad(e,1),[.2,.6,.2],'valid')]
json.dump(o,open('audio/lip.json','w'))
