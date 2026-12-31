"""Listen back with Whisper large-v3: prints every word it hears with how sure it is.
Use:  python tools/voice/listen.py file.wav [more files]     (needs faster-whisper, librosa)
Run it on the finished video's sound too, not only on the raw takes."""
import sys,librosa
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",compute_type="int8",cpu_threads=4)
for f in sys.argv[1:]:
    s=librosa.load(f,sr=16000)[0]
    w=[x for q in m.transcribe(s,language="hi",word_timestamps=True,beam_size=5,condition_on_previous_text=False)[0] for x in q.words]
    print(f,"%.2fs"%(len(s)/16000)," ".join(f"{x.word.strip()}({x.probability:.2f})" for x in w),flush=True)
