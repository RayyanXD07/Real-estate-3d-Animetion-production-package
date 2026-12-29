"""Make a soft p clear again: "ped" is heard as "bed" when the voice starts less than about 15 ms after the lips open.
Takes the tiny puff of air from a clear p of the same voice and puts it in front of the soft one.
python3 sharpen_p.py soft.wav start clear.wav start out.wav [gain dB]      start = second where the word begins"""
import sys,wave,numpy as np
from scipy.signal import butter,sosfiltfilt
def rd(f):w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.,w.getframerate()
def marks(y,sr,t):
    """burst: where the hiss jumps up; voice: where the deep part jumps up (after the burst)"""
    a=max(0,int((t-.03)*sr));z=int((t+.05)*sr);n=int(.0015*sr);e=lambda lo,hi:np.sqrt(np.convolve(sosfiltfilt(butter(3,[lo,hi],'band',fs=sr,output='sos'),np.pad(y,(4000,4000)))[4000:-4000]**2,np.ones(n)/n,'same'))[a:z]
    h,d=e(1500,8000),e(90,400);b=int(np.argmax(h>.25*h.max()));v=b+int(np.argmax(d[b:]>.35*d.max()));return a+b,a+v
if __name__=='__main__':
    soft,ts,clear,tc,out=sys.argv[1:6];g=10**(float(sys.argv[6] if len(sys.argv)>6 else 3)/20);y,sr=rd(soft);c,_=rd(clear);b,v=marks(y,sr,float(ts));cb,cv=marks(c,sr,float(tc));ms=lambda x:round(1000*x/sr,1)
    print('gap between lips and voice, soft:',ms(v-b),'ms, clear:',ms(cv-cb),'ms')
    f=int(.002*sr);puff=c[max(0,cb-f):cv+f].copy()*g;r=np.linspace(0,1,f);puff[:f]*=r;puff[-f:]*=r[::-1]
    head=y[:max(0,b-f)].copy();k=min(len(head),int(.055*sr));head[len(head)-k:]*=np.linspace(1,.25,k) if k else 1       # lips shut: no hum
    tail=y[max(0,v-f):].copy();tail[:f]*=r;z=np.zeros(len(head)+len(puff)-f+len(tail));z[:len(head)]=head;z[len(head):len(head)+len(puff)]+=puff;z[len(head)+len(puff)-f:]+=tail
    w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(z,-1,1)*32767).astype(np.int16).tobytes());print('longer by',ms(len(z)-len(y)),'ms')
