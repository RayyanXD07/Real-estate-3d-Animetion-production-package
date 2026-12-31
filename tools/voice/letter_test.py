"""Strict clarity test: a letter-by-letter Hindi model writes down what it hears, without guessing from context.
Use:  python tools/voice/letter_test.py lines.json takes_folder/baj_*.wav     (needs torch, transformers, librosa)
The part of the file name before the last "_" picks the line. fit: nearer to 0 is clearer."""
import warnings;warnings.filterwarnings("ignore")
import sys,os,json,re,logging,unicodedata,torch,librosa;logging.disable(50)
from transformers import Wav2Vec2ForCTC,Wav2Vec2CTCTokenizer,Wav2Vec2FeatureExtractor
ID="Harveenchadha/vakyansh-wav2vec2-hindi-him-4200"
tk=Wav2Vec2CTCTokenizer.from_pretrained(ID);fe=Wav2Vec2FeatureExtractor.from_pretrained(ID);m=Wav2Vec2ForCTC.from_pretrained(ID).eval()
lines=json.load(open(sys.argv[1],encoding="utf-8"))
for f in sys.argv[2:]:
    stem=os.path.basename(f)[:-4];name=stem if stem in lines else stem.rsplit("_",1)[0]
    want=unicodedata.normalize("NFC"," ".join(re.sub(r"[^\u0900-\u097F ]"," ",lines[name][1]).split())).replace("\u093c","")
    y=librosa.load(f,sr=16000)[0]
    with torch.no_grad():L=torch.log_softmax(m(fe(y,sampling_rate=16000,return_tensors="pt").input_values).logits[0],-1)
    ids=tk(want).input_ids
    fit=-torch.nn.functional.ctc_loss(L[:,None],torch.tensor([ids]),torch.tensor([len(L)]),torch.tensor([len(ids)]),blank=0,reduction="sum").item()/len(want)
    print(stem,"| wanted:",want,"| hears:",tk.decode(L.argmax(-1)).replace("<s>",""),"| fit",round(fit,2))
