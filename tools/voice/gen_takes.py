"""Record several takes of every line in the Mummy and boy voices (Chatterbox, Hindi).
Use:  <chatterbox python> tools/voice/gen_takes.py lines.json takes_folder first last [name,name]
      e.g. ... gen_takes.py tools/voice/lines_part3.json takes 0 5
lines.json: {"name": ["boy" or "mummy", "Hindi text"]}. Takes are saved as takes_folder/name_N.wav; existing ones are kept.
Raw takes often have noise after the last word, so cut them with prep_voices.py (in the episode folder)."""
import warnings;warnings.filterwarnings("ignore")
import sys,os,json,time,pathlib,torch,torchaudio
_l=torch.load;torch.load=lambda *a,**k:_l(*a,**{**k,"map_location":"cpu"})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
lines=json.load(open(sys.argv[1],encoding="utf-8"));out=sys.argv[2];first,last=int(sys.argv[3]),int(sys.argv[4])
only=sys.argv[5].split(",") if len(sys.argv)>5 else list(lines);os.makedirs(out,exist_ok=True)
voices=pathlib.Path(__file__).resolve().parents[2]/"voices"
m=ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for i in range(first,last):
    for j,name in enumerate(lines):
        f=f"{out}/{name}_{i}.wav"
        if name not in only or os.path.exists(f):continue
        who,text=lines[name]
        if who=="boy":ex,cfg,tmp=(.65,.4,.8) if i%2==0 else (.5,.5,.65)
        else:ex,cfg,tmp=.6+(.15 if i%3==2 else -.12 if i%3==1 else 0),.4,(.8 if i%2==0 else .7)
        t=time.time();torch.manual_seed(93000+i*19+j)
        w=m.generate(text,language_id="hi",audio_prompt_path=str(voices/f"ref_{who}.wav"),exaggeration=ex,cfg_weight=cfg,temperature=tmp)
        torchaudio.save(f,w,m.sr);print("take",name,i,round(w.shape[-1]/m.sr,2),"s, took",round(time.time()-t),"s",flush=True)
