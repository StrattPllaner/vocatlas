import soundfile as sf,numpy as np,glob,os,re,json
R='/tmp/vcsl/';NM=dict(zip('C C# D D# E F F# G G# A A# B'.split(),range(12)))
I={'balafon':'Idiophones/Struck Idiophones/Balafon/Traditional Mallet/*vl2*','xilo':'Idiophones/Struck Idiophones/Xylophone/Medium Mallets/*ff*','glock':'Idiophones/Struck Idiophones/Glockenspiel/*medium*','arpa':'Chordophones/Composite Chordophones/Folk Harp/*v2*','arpac':'Chordophones/Composite Chordophones/Concert Harp/*_mf*','danch':'Chordophones/Zithers/Dan Tranh/Normal/*mf*','piano':'Chordophones/Zithers/Upright Piano, Knight/Sustains/*vl1_rr1*','ocarina':'Aerophones/Edge-blown Aerophones/Ocarina, Small/Staccato/*.wav','flauta':'Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/Staccato/*.wav','flautaA':'Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Staccato/*.wav','campana':'Idiophones/Struck Idiophones/Hand Chimes/*','tubular':'Idiophones/Struck Idiophones/Tubular Bells 1/*p_*','vibra':'Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*v2*','marimba':'Idiophones/Struck Idiophones/Marimba/*med*'}
B={}
for k,pat in I.items():
    L=[]
    for f in sorted(glob.glob(R+pat.replace('[','[[]'))):
        m=re.search(r'(?:^|_)([A-Gb]#?)(-?\d)(?=_|\.)',os.path.basename(f))
        if not m or not f.endswith('.wav'):continue
        pc=NM[m[1].upper()];x,r=sf.read(f);x=x.mean(1) if x.ndim>1 else x;pk=abs(x).max();i=np.argmax(abs(x)>pk*.1)
        noise=np.sqrt(np.mean(x[:max(60,int(i*.6))]**2)) if i>200 else np.sqrt(np.mean(x[-int(.1*r):]**2))
        y=x[i+int(.02*r):i+int(.45*r)];n=1<<18;X=abs(np.fft.rfft(y*np.hanning(len(y)),n));
        def at(f,c=70):
            a,b=int(f*2**(-c/1200)*n/r),int(f*2**(c/1200)*n/r)+2
            if b>=len(X):return 0,f
            j=a+X[a:b].argmax();return X[j],j*r/n
        best=None
        for o in range(1,9):
            f0=440*2**((pc+12*(o+1)-69)/12)
            if f0>5000:break
            a1,fr=at(f0)
            if a1<.04*X.max():continue
            s=sum(at(f0*h)[0]*(1 if h==1 else .6) for h in range(1,6))
            if not best or s>best[0]*1.02:best=(s,fr,o)
        if not best:print('??',k,os.path.basename(f));continue
        snr=20*np.log10(pk/(noise+1e-9));c=1200*np.log2(best[1]/(440*2**((pc+12*(best[2]+1)-69)/12)))
        L.append([os.path.relpath(f,R),round(best[1],2),round(snr),round(c),len(x)/r,m[1]+str(best[2])])
    L=[q for q in L if 150<q[1]<4300 and q[2]>38];L.sort(key=lambda q:q[1]);B[k]=[(a,b) for a,b,*_ in L]
    print(k,' '.join(f"{q[5]}({q[3]:+d}c,{q[2]}dB,{q[4]:.1f}s)" for q in L))
json.dump(B,open('/tmp/bank.json','w'))
