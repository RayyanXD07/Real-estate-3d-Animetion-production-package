"""The long cartoon scream while the boy is pulled into the phone: one clean "aah" of the boy voice, made longer,
sliding up, and wobbling once he tumbles through the tunnel.  python3 scream.py <raw take> <from> <to>"""
import sys,subprocess,tempfile,os,wave,numpy as np
f,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);LEN=1.42;TUN=.72;t=tempfile.mktemp('.wav')     # seconds; the tunnel starts .7 s after the scream
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-t',str(b-a),'-i',f,'-af',f'rubberband=pitch=1.12:tempo={(b-a)/(LEN*1.2):.4f}:formant=shifted','-ar','44100','-ac','1','-c:a','pcm_s16le',t],check=True)
w=wave.open(t);y=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.;os.remove(t);SR=44100;n=int(LEN*SR);x=np.arange(n)/SR
e=np.sqrt(np.convolve(y**2,np.ones(2205)/2205,'same'));y=y*np.minimum(.13/np.maximum(e,.01),4)                                           # even loudness
tun=np.clip((x-TUN)/.12,0,1);sp=1+.24*(x/LEN)**1.3+tun*.075*np.sin(2*np.pi*5.5*(x-TUN));pos=np.cumsum(sp);y=np.interp(pos,np.arange(len(y)),y)
y*=1-tun*.3*(.5+.5*np.cos(2*np.pi*5.5*(x-TUN)));k=int(.012*SR);y[:k]*=np.linspace(0,1,k);k=int(.07*SR);y[-k:]*=np.linspace(1,0,k)**1.5
y*=.13/np.sqrt(np.mean(y**2));y=np.tanh(y)
w=wave.open('audio/aaa.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close();print('aaa',round(n/SR,2),'s, used',round(pos[-1]/SR,2))
