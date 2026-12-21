import soundfile as sf,numpy as np,glob,os,subprocess,json
K1='/tmp/k_ismetcabbar9-oss/Audio (295 files)/';K2='/tmp/k_mge372585-png/x/'
fs=sorted(glob.glob(K1+'RPG*/*.ogg')+glob.glob(K1+'Casino*/*.ogg')+glob.glob(K1+'UI*/*.ogg')+glob.glob(K2+'kenney_impact-sounds/**/*.ogg',recursive=True)+glob.glob(K2+'kenney_interface-sounds/**/*.ogg',recursive=True)+glob.glob('/tmp/v150/*.m4a'))
out={}
for f in fs:
    if f.endswith('.m4a'):x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,'<f4').astype(float);r=44100
    else:
        x,r=sf.read(f);x=x.mean(1) if x.ndim>1 else x
    pk=abs(x).max();a=np.argmax(abs(x)>pk*.1);ix=np.where(abs(x)>pk*.02)[0];du=(ix[-1]-ix[0])/r
    X=abs(np.fft.rfft(x[ix[0]:ix[-1]+1]))**2;fr=np.fft.rfftfreq(ix[-1]-ix[0]+1,1/r);c=(X*fr).sum()/X.sum();hi=X[fr>5000].sum()/X.sum()
    # tonalidad: pico / media
    Y=abs(np.fft.rfft(x[ix[0]:ix[0]+min(len(x)-ix[0],int(.3*r))],1<<15));fy=np.fft.rfftfreq(1<<15,1/r);Y[fy<80]=0;ton=Y.max()/Y.mean();p=fy[Y.argmax()]
    rise=(np.argmax(abs(x)>pk*.9)-ix[0])/r*1000
    n=os.path.basename(f).rsplit('.',1)[0];key=('v150/' if f.endswith('m4a') else '')+n
    out[key]=dict(f=f,d=round(du,3),c=int(c),hi=round(hi,2),ton=round(ton),p=int(p),rise=round(rise),r=r,pk=round(pk,2))
json.dump(out,open('/tmp/cat.json','w'))
for k,v in out.items():print(f"{k:32} {v['d']:5.2f}s cen{v['c']:6} hi{v['hi']:.2f} ton{v['ton']:4} p{v['p']:5} rise{v['rise']:4}ms")
