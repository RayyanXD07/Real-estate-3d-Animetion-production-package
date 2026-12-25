"""Exact start of every word in the finished lines -> audio/starts.json. The text is known, so a letter-level Hindi model only has to
find where each letter is said (needs torch, transformers, librosa and the model Harveenchadha/vakyansh-wav2vec2-hindi-him-4200)."""
import warnings;warnings.filterwarnings("ignore")
import os;os.environ["HF_HUB_DISABLE_PROGRESS_BARS"]="1"
import torch,librosa,sys,glob,os,json,logging,numpy as np;logging.disable(50);torch.set_num_threads(2)
from transformers import Wav2Vec2ForCTC,Wav2Vec2CTCTokenizer,Wav2Vec2FeatureExtractor
D=(glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--Harveenchadha--vakyansh-wav2vec2-hindi-him-4200/snapshots/*"))+["Harveenchadha/vakyansh-wav2vec2-hindi-him-4200"])[0]
tk=Wav2Vec2CTCTokenizer.from_pretrained(D);fe=Wav2Vec2FeatureExtractor.from_pretrained(D);m=Wav2Vec2ForCTC.from_pretrained(D).eval()
T=dict(ghus="फोन में ही घुस जा",sach="मम्मी मैं सच में घुस गया",accha="अच्छा है अब वहीं रह",scroll="मम्मी स्क्रॉल मत करो",gm="रुक सबको गुड मॉर्निंग भेज दूं",charger="मम्मी चार्जर लगाओ",khaana="मम्मी रोटी दो ना",domin="दो मिनट",ghusjao="फोन में ही घुस जाओ",arey="अरे अरे अरे",nikaal="बेटा बाहर निकाल",domin2="दो मिनट")
FIX=dict(ghus=[0.,.29,.47,.62,.87],domin=[0.,.3],domin2=[0.,.25],ghusjao=[0.,.25,.51,.72,1.07])        # read off a spectrogram: too short or too fast for the model
O=json.load(open("audio/starts.json"))
for n in sys.argv[1:] or T:
    y=librosa.load(f"audio/{n}.wav",sr=16000)[0]
    with torch.no_grad():L=torch.log_softmax(m(fe(y,sampling_rate=16000,return_tensors="pt").input_values).logits[0],-1).numpy()
    ids=[];first=[]
    for w in T[n].split():
        if ids:ids.append(tk.word_delimiter_token_id)
        first.append(len(ids));ids+=[i for i in tk(w).input_ids]
    b=tk.pad_token_id;S=[b]+[x for i in ids for x in(i,b)];F=len(L);V=np.full((F,len(S)),-1e9);B=np.zeros((F,len(S)),int);V[0,0]=L[0,b];V[0,1]=L[0,S[1]]   # best path through the letters
    for t in range(1,F):
        for s in range(len(S)):
            c=[(V[t-1,s],s)]+([(V[t-1,s-1],s-1)] if s else [])+([(V[t-1,s-2],s-2)] if s>1 and S[s]!=b and S[s]!=S[s-2] else []);v,k=max(c);V[t,s]=v+L[t,S[s]];B[t,s]=k
    s=len(S)-1 if V[-1,-1]>V[-1,-2] else len(S)-2;P=[s]
    for t in range(F-1,0,-1):s=B[t,s];P.append(s)
    P=P[::-1];st=[P.index(2*i+1)*.02 for i in first]
    # the model marks a letter a little after it starts: step back to the quietest moment just before
    h=80;yp=np.append(0,y[1:]-.95*y[:-1]);e=np.convolve([np.sqrt(np.mean(yp[i:i+h]**2)) for i in range(0,len(y)-h,h)],np.ones(3)/3,'same');out=[0.]          # treble counts more, so soft s sounds are found too
    for x in st[1:]:
        a,z=int(max(0,x-.12)*200),int((x+.01)*200);k=a+int(np.argmin(e[a:z]));pk=e[k:k+45].max()        # quietest moment, then forward to where the word really begins
        while e[k]<.16*pk:k+=1
        out.append(round(k/200,3))
    out=FIX.get(n,out)
    O[n]=out;sc=V[-1].max()/len(T[n]);print(n.ljust(8),"len",round(len(y)/16000,2),"fit",round(sc,2)," ".join(f"{w}[{x:.2f}]" for w,x in zip(T[n].split(),out)),flush=True)
json.dump(O,open("audio/starts.json","w"))
