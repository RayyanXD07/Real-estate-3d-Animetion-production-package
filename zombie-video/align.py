"""Exact start of every word in the finished lines -> audio/starts.json. The text is known, so a letter-level Hindi model only has to
find where each letter is said (needs torch, transformers, librosa and the model Harveenchadha/vakyansh-wav2vec2-hindi-him-4200)."""
import warnings;warnings.filterwarnings("ignore")
import os;os.environ["HF_HUB_DISABLE_PROGRESS_BARS"]="1"
import torch,librosa,sys,glob,os,json,logging,numpy as np;logging.disable(50);torch.set_num_threads(int(os.environ.get("THREADS",2)))
from transformers import Wav2Vec2ForCTC,Wav2Vec2CTCTokenizer,Wav2Vec2FeatureExtractor
D=(glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--Harveenchadha--vakyansh-wav2vec2-hindi-him-4200/snapshots/*"))+["Harveenchadha/vakyansh-wav2vec2-hindi-him-4200"])[0]
tk=Wav2Vec2CTCTokenizer.from_pretrained(D);fe=Wav2Vec2FeatureExtractor.from_pretrained(D);m=Wav2Vec2ForCTC.from_pretrained(D).eval()
import unicodedata as U
RAW=os.environ.get("RAW")                          # RAW=folder: look at raw takes (name_12) and also print where the last word stops
T=dict(awaaz="बेटा आवाज मत करना",sunle="वो सुन लेंगे",kya="क्या हुआ बेटा",peeche="मम्मी पीछे",dekh="ये देख नहीं सकते सिर्फ सुनते हैं",saans="सांस रोको",chap="अब चप्पल बोलेगी",knock="मम्मी जॉम्बी नॉक नहीं करते",bahar="बेटा दरवाजा खोलो",khol="खोलूँ या नहीं")
if RAW:T.update(chape="अब चप्पल बोलेगी",chapc="अब बोलेगी मेरी चप्पल",chapd="मेरी चप्पल बोलेगी",knockg="मम्मी जॉम्बी नॉक नहीं करते",knockh="मम्मी जॉम्बी नॉक नहीं करते",awaaz="आवाज मत करना",awaaz2="बेटा आवाज मत करना",sunle="आवाज मत करना वो सुन लेंगे",kyahua="क्या हुआ बेटा",peeche2="मम्मी पीछे देखो",peeche3="मम्मी आपके पीछे",saansb="सांस रोको सांस रोको",saansc="बेटा सांस रोको",chapb="अब मेरी चप्पल बोलेगी",knockb="मम्मी जॉम्बी नॉक नहीं करते",knockc="मम्मी जॉम्बी तो नॉक नहीं करते",knockd="जॉम्बी नॉक नहीं करते मम्मी",knocke="मम्मी वो नॉक नहीं करते",knock2="जॉम्बी तो नॉक नहीं करते मम्मी",kholu="दरवाजा खोलूँ या नहीं",kholb="मम्मी खोलूँ या नहीं",kholc="खोलूँ या नहीं",matkh="मत खोलना")
T={k:U.normalize("NFC",v) for k,v in T.items()}
O=json.load(open("audio/starts.json")) if os.path.exists("audio/starts.json") else {}
for take in sys.argv[1:] or T:
    n=take.rsplit("_",1)[0] if RAW else take;y=librosa.load(f"{RAW}/{take}.wav" if RAW else f"audio/{n}.wav",sr=16000)[0]
    with torch.no_grad():L=torch.log_softmax(m(fe(y,sampling_rate=16000,return_tensors="pt").input_values).logits[0],-1).numpy()
    ids=[];first=[]
    for w in T[n].split():
        if ids:ids.append(tk.word_delimiter_token_id)
        first.append(len(ids));ids+=[i for i in tk(w).input_ids]
    b=0;S=[b]+[x for i in ids for x in(i,b)];F=len(L);V=np.full((F,len(S)),-1e9);B=np.zeros((F,len(S)),int);V[0,0]=L[0,b];V[0,1]=L[0,S[1]]   # best path through the letters
    for t in range(1,F):
        for s in range(len(S)):
            c=[(V[t-1,s],s)]+([(V[t-1,s-1],s-1)] if s else [])+([(V[t-1,s-2],s-2)] if s>1 and S[s]!=b and S[s]!=S[s-2] else []);v,k=max(c);V[t,s]=v+L[t,S[s]];B[t,s]=k
    s=len(S)-1 if V[-1,-1]>V[-1,-2] else len(S)-2;P=[s]
    for t in range(F-1,0,-1):s=B[t,s];P.append(s)
    P=P[::-1];st=[P.index(2*i+1)*.02 for i in first]
    # the model marks a letter a little after it starts: step back to the quietest moment just before
    if os.environ.get('LETTERS'):print(n,'letters first heard at',[round(x,2) for x in st],flush=True)
    h=80;yp=np.append(0,y[1:]-.95*y[:-1]);e=np.convolve([np.sqrt(np.mean(yp[i:i+h]**2)) for i in range(0,len(y)-h,h)],np.ones(3)/3,'same');out=[0.]          # treble counts more, so soft s sounds are found too
    for x in st[1:]:
        a,z=int(max(0,x-.12)*200),int((x+.01)*200);k=a+int(np.argmin(e[a:z]));pk=e[k:k+45].max()        # quietest moment, then forward to where the word really begins
        while e[k]<.16*pk:k+=1
        out.append(round(k/200 if k/200-out[-1]>.06 else x,3))       # two quick words without a quiet moment between them: trust the letters
    if RAW:
        k=int((P.index(2*len(ids)-1)*.02)*200);top=np.sort(e)[int(len(e)*.95)]
        while k<len(e)-6 and e[k:k+6].max()>.07*top:k+=1
        g=[];q=np.convolve([np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y)-h,h)],np.ones(3)/3,'same')<.03*np.sort(e)[int(len(e)*.95)]*3;i0=None
        for i,v in enumerate(q[:k]):
            if v and i0 is None:i0=i
            if not v and i0 is not None:
                if i-i0>16:g.append((round(i0/200,2),round(i/200,2)))
                i0=None
        print("RAW",take.ljust(10),"end",round(k/200+.03,2),"fit",round(V[-1].max()/len(T[n]),2)," ".join(f"{w}[{x:.2f}]" for w,x in zip(T[n].split(),out)),"| pauses",g,flush=True);continue
    O[n]=out;sc=V[-1].max()/len(T[n]);print(n.ljust(8),"len",round(len(y)/16000,2),"fit",round(sc,2)," ".join(f"{w}[{x:.2f}]" for w,x in zip(T[n].split(),out)),flush=True)
if not RAW:json.dump(O,open("audio/starts.json","w"))
