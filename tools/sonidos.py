# Sonidos de Vocatlas, sintetizados con cuidado: marimba, kalimba, campanita, burbuja, madera, papel y aire.
# Todo en Do mayor pentatónica para que los sonidos combinen entre sí. Salida: wav mono 44.1 kHz.
import numpy as np, wave, sys, os
SR=44100; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
N={'C4':261.63,'E4':329.63,'G4':392.0,'A4':440.0,'C5':523.25,'D5':587.33,'E5':659.26,'G5':783.99,'A5':880.0,'C6':1046.5,'D6':1174.7,'E6':1318.5,'G6':1568.0,'A6':1760.0,'C7':2093.0,'E7':2637.0,'G7':3136.0}
def T(d): return np.arange(int(SR*d))/SR
def env(t,a,dec): return np.minimum(1,t/max(a,1e-4))*np.exp(-t/dec)
def lp(x,fc):
  # filtro paso bajo de un polo (suaviza lo áspero)
  a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
  for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
  return y
def marimba(f,d=.6,dec=None,mallet=.08):
  t=T(d); dec=dec or (0.32*(600/f)**.35)
  x=np.sin(2*np.pi*f*t)*env(t,.002,dec)+.32*np.sin(2*np.pi*f*3.93*t)*env(t,.001,dec*.18)+.07*np.sin(2*np.pi*f*9.2*t)*env(t,.001,dec*.06)
  n=lp(rng.standard_normal(len(t)),2500)*env(t,.0005,.004)*mallet*6
  return x+n
def kalimba(f,d=.9):
  t=T(d); return np.sin(2*np.pi*f*t)*env(t,.003,.35)+.16*np.sin(2*np.pi*f*5.4*t)*env(t,.001,.04)+.05*np.sin(2*np.pi*f*2.0*t)*env(t,.003,.12)
def bell(f,d=1.0,dec=.45):
  t=T(d); return sum(a*np.sin(2*np.pi*f*r*t)*env(t,.001,dec*k) for r,a,k in [(1,1,1),(2.76,.32,.45),(5.4,.12,.22),(8.93,.05,.12)])
def bubble(f0=380,f1=900,d=.12):
  t=T(d); f=f0+(f1-f0)*(1-np.exp(-t/.035)); ph=2*np.pi*np.cumsum(f)/SR
  return np.sin(ph)*env(t,.002,.035)
def wood(f=1200,d=.06):
  t=T(d); f2=f*(1+.25*np.exp(-t/.004)); ph=2*np.pi*np.cumsum(f2)/SR
  return np.sin(ph)*env(t,.0008,.018)+.15*lp(rng.standard_normal(len(t)),3000)*env(t,.0003,.003)
def air(d=.5,f0=500,f1=2200,peak=.45):
  t=T(d); x=rng.standard_normal(len(t)); y=np.zeros_like(x); s=0.0; s2=0.0
  for i in range(len(x)):
    u=t[i]/d; fc=f0+(f1-f0)*np.sin(np.pi*min(1,u/peak*.5)) ; a=np.exp(-2*np.pi*fc/SR)
    s=(1-a)*x[i]+a*s; s2=(1-a)*s+a*s2; y[i]=s-s2*.6
  e=np.sin(np.pi*np.clip(t/d,0,1))**1.6
  return y*e
def paper(d=.12):
  t=T(d); x=rng.standard_normal(len(t)); hp=x-lp(x,1800)
  return lp(hp,6000)*(env(t,.001,.012)+.6*env(np.maximum(t-.045,0),.001,.015)*(t>.045))
def thump(d=.25):
  t=T(d); f=70+110*np.exp(-t/.03); ph=2*np.pi*np.cumsum(f)/SR
  return np.sin(ph)*env(t,.001,.07)+.25*lp(rng.standard_normal(len(t)),1200)*env(t,.0005,.01)
def mix(parts,d):
  y=np.zeros(int(SR*d))
  for at,x,g in parts:
    i=int(at*SR); n=min(len(x),len(y)-i); y[i:i+n]+=g*x[:n]
  return y
def verb(x,amt=.18,dec=.35):
  t=T(1.2); ir=rng.standard_normal(len(t))*np.exp(-t/dec); ir=lp(ir,4000); ir[0]=0
  L=len(x)+len(ir); F=np.fft.rfft(x,L)*np.fft.rfft(ir,L); w=np.fft.irfft(F,L)[:len(x)+int(SR*.6)]
  y=np.zeros(len(w)); y[:len(x)]+=x; return y+amt*w/np.max(np.abs(w)+1e-9)*np.max(np.abs(x))
def save(k,x,peak=.9,verbamt=0):
  if verbamt: x=verb(x,verbamt)
  # recorta el silencio del final y desvanece
  th=np.max(np.abs(x))*.004; idx=np.where(np.abs(x)>th)[0]; x=x[:idx[-1]+1] if len(idx) else x
  fo=min(len(x)//4,int(SR*.03)); x[-fo:]*=np.linspace(1,0,fo)
  x=x/np.max(np.abs(x))*peak; d=(x*32767).astype('<i2')
  w=wave.open(os.path.join(OUT,k+'.wav'),'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes()); w.close()
  print(k, round(len(x)/SR,2))
save('tap', marimba(N['E6'],.18,dec=.05,mallet=.04), verbamt=.08)
save('tab', marimba(N['C6'],.3,dec=.09,mallet=.05), verbamt=.1)
save('tick', wood(1500,.05))
save('toggle', bubble(420,980,.11))
save('pop', bubble(320,760,.13))
save('coin', mix([(0,bell(N['E6'],.7,.3),1),(.065,bell(N['A6'],.8,.35),.9)],.9), verbamt=.12)
save('ok', mix([(0,marimba(N['C5'],.6),.7),(0,marimba(N['E5'],.6),.5),(.09,marimba(N['G5'],.7),.8),(.09,marimba(N['C6'],.7),.6)],.8), verbamt=.15)
save('win', mix([(0,marimba(N['C5']),.7),(.075,marimba(N['E5']),.7),(.15,marimba(N['G5']),.7),(.225,marimba(N['C6'],.9),.8),(.3,bell(N['E6'],1.1),.35),(.36,bell(N['G6'],1.1),.3),(.42,bell(N['C7'],1.2),.28)],1.7), verbamt=.22)
save('up', mix([(0,kalimba(N['G5']),.8),(.085,kalimba(N['A5']),.8),(.17,kalimba(N['C6']),.85),(.255,kalimba(N['E6'],1.1),.9)],1.4), verbamt=.2)
save('no', mix([(0,marimba(N['E4'],.4,dec=.12,mallet=.03),.8),(.12,marimba(N['C4'],.5,dec=.16,mallet=.03),.8)],.7), verbamt=.1)
save('err', mix([(0,wood(500,.08),1),(.09,wood(420,.08),.9)],.2))
save('swipe', air(.26,700,2600,.4))
save('whoosh', air(.75,300,1600,.5))
save('stamp', mix([(0,thump(),1),(.005,paper(.05),.25)],.3))
save('book', mix([(0,paper(.14),1),(0,thump(.12),.25)],.2))
save('shine', mix([(0,bell(N['C7'],.6,.2),.6),(.05,bell(N['E7'],.6,.2),.5),(.1,bell(N['G7'],.7,.22),.45)],.9), verbamt=.2)
