"""Speak a Hindi line in a character's voice, using Chatterbox (github.com/resemble-ai/chatterbox).
Setup (Python 3.11):  uv venv -p 3.11 cb && uv pip install -p cb/bin/python "setuptools<81" chatterbox-tts --torch-backend cpu
Use:                  cb/bin/python voices/make_voice.py boy "मम्मी... पेट फट जाएगा!" out.wav [seed]
Make 3 takes with different seeds and keep the clearest one.
Boy lines then get: rubberband=pitch=1.12:tempo=1.06:formant=shifted (ffmpeg), for a cuter voice."""
import sys, pathlib, torch, torchaudio
_l = torch.load; torch.load = lambda *a, **k: _l(*a, **{**k, "map_location": "cpu"})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
who, text, out = sys.argv[1:4]; torch.manual_seed(int(sys.argv[4]) if len(sys.argv) > 4 else 11)
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
ref = pathlib.Path(__file__).parent / f"ref_{who}.wav"
w = m.generate(text, language_id="hi", audio_prompt_path=str(ref), exaggeration=.7 if who == "boy" else .6, cfg_weight=.4)
torchaudio.save(out, w, m.sr)
