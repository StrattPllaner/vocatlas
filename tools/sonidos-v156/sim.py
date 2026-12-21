import numpy as np,subprocess,sys,glob,os,itertools
SR=22050
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'<f4').astype(float)
fb=None
def feat(x):
    global fb
    n=1024;h=256;fr=np.array([x[i:i+n]*np.hanning(n) for i in range(0,max(1,len(x)-n),h)]) if len(x)>n else np.array([np.pad(x,(0,n-len(x)))*np.hanning(n)])
    P=abs(np.fft.rfft(fr,axis=1))**2
    if fb is None:
        mel=lambda f:2595*np.log10(1+f/700);imel=lambda m:700*(10**(m/2595)-1);pts=imel(np.linspace(mel(60),mel(10000),34));bins=np.fft.rfftfreq(n,1/SR);fb=np.array([np.clip(np.minimum((bins-a)/(b-a),(c-bins)/(c-b)),0,None) for a,b,c in zip(pts,pts[1:],pts[2:])])
    M=np.log10(P@fb.T+1e-9);w=P.sum(1);w=w/w.sum()
    tim=(M*w[:,None]).sum(0);tim=tim-tim.mean()
    # contorno de tono (centroide) en 4 partes y envolvente en 8 partes
    c=(P*np.arange(P.shape[1])).sum(1)/(P.sum(1)+1e-9);e=np.sqrt(P.sum(1));seg=lambda v,k:np.array([v[int(i*len(v)/k):max(int(i*len(v)/k)+1,int((i+1)*len(v)/k))].mean() for i in range(k)])
    cc=np.log(seg(c,4)+1);cc-=cc.mean();ee=seg(e,8);ee/=ee.max()+1e-9
    return np.concatenate([tim/np.linalg.norm(tim)*3,cc*3,ee,[np.log(len(x)/SR)*1.2]])
d=sys.argv[1];fs=sorted(glob.glob(d+'/*.m4a'));F={os.path.basename(f)[:-4]:feat(load(f)) for f in fs}
ks=list(F);D=np.array([[np.linalg.norm(F[a]-F[b]) for b in ks] for a in ks]);np.fill_diagonal(D,9e9)
nn=D.min(1);print(d,'| distancia media al más parecido: %.2f | pares muy parecidos (<1.2): %d'%(nn.mean(),(D<1.2).sum()//2))
for i in np.argsort(nn)[:int(sys.argv[2]) if len(sys.argv)>2 else 8]:print('  %-9s ~ %-9s %.2f'%(ks[i],ks[D[i].argmin()],nn[i]))
