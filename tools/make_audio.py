"""Sintetiza las muestras de audio de demostración (sin librerías externas). Uso: python tools/make_audio.py"""
import math, random, wave, struct
SR=22050
def midi(n): return 440.0*2**((n-69)/12)
def env(i,n,a,r):
    t=i/SR; d=n/SR
    return min(1,t/a if a>0 else 1)*min(1,max(0,(d-t)/r) if r>0 else 1)
def tone(f,dur,kind="sine",amp=.5,a=.01,r=.08,lp=1.0,vib=0):
    n=int(dur*SR); out=[]; ph=0.0; y=0.0
    for i in range(n):
        fr=f*(1+vib*math.sin(i/SR*2*math.pi*5.5))
        ph+=fr/SR; p=ph%1
        if kind=="sine": s=math.sin(2*math.pi*ph)
        elif kind=="tri": s=4*abs(p-.5)-1
        elif kind=="saw": s=2*p-1
        elif kind=="sq": s=1.0 if p<.5 else -1.0
        elif kind=="bell": s=math.sin(2*math.pi*ph)+.5*math.sin(2*math.pi*ph*2.76)*math.exp(-i/SR*6)+.3*math.sin(2*math.pi*ph*5.4)*math.exp(-i/SR*9)
        else: s=0
        y+=lp*(s-y)
        out.append(y*amp*env(i,n,a,r)*(math.exp(-i/SR*3) if kind=="bell" else 1))
    return out
def pluck(f,dur,amp=.5,damp=.996):
    n=int(dur*SR); L=max(2,int(SR/f)); b=[random.uniform(-1,1) for _ in range(L)]; out=[]
    for i in range(n):
        j=i%L; v=b[j]; b[j]=damp*.5*(v+b[(j+1)%L]); out.append(v*amp*min(1,(n-i)/(SR*.05)))
    return out
def kick(amp=.9):
    n=int(.28*SR); out=[]; ph=0
    for i in range(n):
        t=i/SR; f=45+110*math.exp(-t*28); ph+=f/SR; out.append(math.sin(2*math.pi*ph)*math.exp(-t*9)*amp)
    return out
def snare(amp=.5):
    n=int(.2*SR); return [(random.uniform(-1,1)*.8+math.sin(2*math.pi*190*i/SR)*.4)*math.exp(-i/SR*20)*amp for i in range(n)]
def hat(amp=.18,open_=False):
    n=int((.18 if open_ else .05)*SR); last=0; out=[]
    for i in range(n):
        x=random.uniform(-1,1); out.append((x-last)*math.exp(-i/SR*(18 if open_ else 70))*amp); last=x
    return out
def clap(amp=.5):
    n=int(.18*SR); return [random.uniform(-1,1)*amp*(math.exp(-i/SR*28)+.6*math.exp(-((i/SR-.012)**2)*9000)) for i in range(n)]
class Mix:
    def __init__(s,secs): s.n=int(secs*SR); s.b=[0.0]*s.n
    def add(s,sig,t,g=1.0):
        o=int(t*SR)
        for i,v in enumerate(sig):
            k=o+i
            if k>=s.n: break
            s.b[k]+=v*g
    def reverb(s,wet=.25):
        def comb(x,d,fb):
            y=x[:]; 
            for i in range(d,len(y)): y[i]+=fb*y[i-d]
            return y
        src=s.b; outs=[comb(src,int(SR*d),.78) for d in (.0297,.0371,.0411,.0437)]
        w=[sum(o[i] for o in outs)*.25 for i in range(s.n)]
        for i in range(s.n): s.b[i]=src[i]*(1-wet*.5)+w[i]*wet
    def save(s,path,peak=.9):
        m=max(abs(v) for v in s.b) or 1; sc=peak/m
        w=wave.open(path,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h",int(max(-1,min(1,math.tanh(v*sc*1.15)))*32000)) for v in s.b)); w.close(); print(path)
random.seed(7)
def pop(path,mixed=True):
    bpm=112; beat=60/bpm; bars=8; m=Mix(bars*4*beat+1.2)
    prog=[(0,[60,64,67]),(7,[59,62,67]),(9,[60,64,69]),(5,[60,65,69])]
    pen=[72,74,76,79,81,79,76,74]
    gk,gs,gh,gb,gp,gl=(1,.8,.9,.9,.8,.9) if mixed else (.45,.5,1.6,1.3,1.5,1.9)
    for bar in range(bars):
        root,ch=prog[bar%4]; t0=bar*4*beat
        for b in range(4):
            if b in(0,2): m.add(kick(),t0+b*beat,gk)
            if b in(1,3): m.add(snare(),t0+b*beat,gs)
        for e in range(8): m.add(hat(open_=(e%2==1 and e==7)),t0+e*beat/2,gh)
        for e in range(8): m.add(tone(midi(36+root+(0 if e%4 else 0)),beat/2*.9,"saw",.35,.004,.05,.25),t0+e*beat/2,gb)
        for n_ in ch: m.add(tone(midi(n_),4*beat*.97,"tri",.12,.04,.4,.6),t0,gp)
        if bar>=2:
            for e in range(8):
                if (e+bar)%3!=1: m.add(pluck(midi(pen[(e+bar*2)%8]+(0 if root!=7 else -2)),beat*.9,.34),t0+e*beat/2,gl)
    if mixed: m.reverb(.22)
    m.save(path)
def urbano(path):
    bpm=92; st=60/bpm/4; steps=16*8; m=Mix(steps*st+1.2); prog=[57,53,48,55]
    for s_ in range(steps):
        t=s_*st; bar=s_//16; p=s_%16; root=prog[bar%4]
        if p in(0,4,8,12): m.add(kick(.9),t)
        if p in(3,6,11,14): m.add(snare(.4),t)
        m.add(hat(.14,open_=(p%8==6)),t) if p%2==0 else None
        if p in(0,6,8,14): m.add(tone(midi(root-24),st*2.4,"sine",.7,.004,.1),t)
        if p in(2,10) and bar>=1: m.add(tone(midi(root+12),st*1.5,"sq",.12,.004,.1,.3),t)
        if p in(0,3,6,10,13) and bar>=2: m.add(pluck(midi(root+19+(p%3)*2),st*3,.3),t)
    m.reverb(.18); m.save(path)
def jingle(path):
    bpm=128; beat=60/bpm; m=Mix(9.5)
    mel=[72,76,79,84,79,76,79,83,86,83,79,83,84]; 
    for i,n_ in enumerate(mel): m.add(tone(midi(n_),beat*.8,"bell",.5),i*beat/2)
    for b in range(14):
        m.add(kick(.8),b*beat) if b<12 else None
        if b%2==1 and b<12: m.add(clap(.5),b*beat)
    for e in range(26): m.add(hat(.15),e*beat/2)
    for n_ in (60,64,67,72): m.add(tone(midi(n_),beat*3.2,"saw",.1,.01,.9,.3),beat*6.5)
    m.add(tone(midi(84),2.2,"bell",.6),6.5*beat); m.add(kick(1),6.5*beat); m.add(clap(.7),6.5*beat)
    m.reverb(.3); m.save(path)
def club(path):
    bpm=124; beat=60/bpm; bars=8; m=Mix(bars*4*beat+1); arp=[0,7,12,15,19,15,12,7]; roots=[45,43,41,43]
    for bar in range(bars):
        t0=bar*4*beat; root=roots[bar%4]
        for b in range(4):
            m.add(kick(.95),t0+b*beat); m.add(hat(.2,True),t0+b*beat+beat/2)
            if b%2==1 and bar>=1: m.add(clap(.4),t0+b*beat)
        for e in range(16):
            m.add(tone(midi(root+36+arp[e%8]),beat/4*.9,"saw",.16,.003,.03,.18+.5*(bar/bars)),t0+e*beat/4)
            m.add(tone(midi(root-12),beat/4*.85,"sine",.55 if e%4!=0 else .1,.003,.04),t0+e*beat/4)
    m.reverb(.2); m.save(path)
def acustica(path):
    bpm=80; beat=60/bpm; m=Mix(8*4*beat+1.5); prog=[(55,[0,7,12,16,12,7]),(52,[0,7,12,15,12,7]),(48,[0,7,12,16,12,7]),(50,[0,7,12,17,12,7])]
    for bar in range(8):
        root,pat=prog[bar%4]; t0=bar*4*beat
        for e in range(8): m.add(pluck(midi(root+pat[e%6]+(12 if e%2 else 0)),beat*1.4,.5,.997),t0+e*beat/2)
        m.add(tone(midi(root-12),4*beat,"tri",.2,.1,.6,.4),t0)
        if bar>=4:
            for n_ in (root+12,root+16,root+19): m.add(tone(midi(n_),4*beat*.95,"sine",.07,.2,.8),t0)
    m.reverb(.35); m.save(path)
if __name__=="__main__":
    pop("samples/audio/pop-veraniego.wav"); urbano("samples/audio/urbano.wav"); jingle("samples/audio/jingle-comercial.wav")
    club("samples/audio/electronica.wav"); acustica("samples/audio/acustica.wav")
    pop("samples/audio/mezcla-antes.wav",False); pop("samples/audio/mezcla-despues.wav",True)
