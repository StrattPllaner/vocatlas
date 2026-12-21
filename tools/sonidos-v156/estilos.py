import numpy as np,soundfile as sf,json,os,subprocess,tempfile,sys
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
R='/tmp/vcsl/';SR=44100;B=json.load(open('/tmp/bank.json'));OUT='/home/claude/estilos/'
HC='Idiophones/Struck Idiophones/Hand Chimes/sus_%s_r01_main.wav'
B['campana']=[(HC%k,f) for k,f in [('C4',523.5),('D4',587.5),('E4',660.3),('F#4',742.1),('G#4',831.9),('C5',1047.2),('D5',1173.2),('E5',1321.4),('F#5',1481.2),('G#5',1665.5)]]
KT='Idiophones/Plucked Idiophones/Kalimba, Tanzania/MBira3_pluck_Main_%s_50_100_rr2.wav'
B['kalimba']=[(KT%k,f) for k,f in [('G3_k6',395.7),('A#3_k18',480.5),('C#4_k5',557.4),('D#4_k20',626.8),('G4_k22',799.1),('A#4_k2',958.6),('C#5_k24',1133.1),('F#5_k1',1461.4)]]
B['arpa']=sorted(B['arpa'],key=lambda q:q[1])
NM=dict(zip('C C# D D# E F F# G G# A A# B'.split(),range(12)))
hz=lambda s:440*2**((NM[s[:-1]]+12*(int(s[-1])+1)-69)/12)
S='Idiophones/Struck Idiophones/';M='Membranophones/Struck Membranophones/'
@lru_cache(None)
def rd(p,trim=True):
    x,r=sf.read(R+p);x=x.mean(1) if x.ndim>1 else x
    if r!=SR:x=np.interp(np.arange(int(len(x)*SR/r))*r/SR,np.arange(len(x)),x)
    if trim:x=x[max(0,np.argmax(abs(x)>abs(x).max()*.05)-40):]
    return x
def rate(x,k):return np.interp(np.arange(int(len(x)/k))*k,np.arange(len(x)),x)
def dec(x,tau,ln,fo=.03):
    x=x[:int(ln*SR)].copy();t=np.arange(len(x))/SR;e=np.exp(-t/tau) if tau else np.ones(len(x));q=min(len(x),int(fo*SR));e[-q:]*=np.linspace(1,0,q);return x*e
nz=lambda x:x/(abs(x).max()+1e-9)
def n(inst,note,tau,ln):
    f=hz(note);p,g=min(B[inst],key=lambda q:abs(np.log2(f/q[1])));k=f/g
    if inst in('flauta','flautaA','ocarina'):return nz(dec(rate(rd(p)[:int(SR*1.2)],k),None,min(ln,.34),.07))
    return nz(dec(rate(rd(p)[:int(SR*(ln*k+.1))],k),tau,ln))
def hit(p,k=1,tau=.1,ln=.3):return nz(dec(rate(rd(p),k),tau,ln))
def cut(p,a,ln,fi,fo,k=1):
    x=rate(rd(p,False)[int(a*SR):int((a+ln*k)*SR)],k);q=int(fi*SR);x[:q]*=np.linspace(0,1,q)**2;q=min(len(x),int(fo*SR));x[-q:]*=np.linspace(1,0,q)**2;return nz(x)
def mix(P):
    y=np.zeros(max(int(a*SR)+len(s) for a,s,g in P))
    for a,s,g in P:i=int(a*SR);y[i:i+len(s)]+=s*g
    return y
def filt(x,lo=0):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X=X/np.sqrt(1+(f/lo)**4) if lo else X;g=np.clip((11000-f)/4000,0,1);g=np.where(f<7000,1,.25+.75*g**2);return np.fft.irfft(X*g*np.clip(f/90,0,1)**2,len(x))
def loud(x):
    k=int(.08*SR);e=np.convolve(x**2,np.ones(k)/k,'valid') if len(x)>k else [np.mean(x**2)];return 10*np.log10(max(e)+1e-12)
# estilo: instrumento, factor de caída
ST={'madera':('balafon',.7),'cristal':('glock',1.0),'cuerdas':('arpa',1.1),'piano':('piano',1.0),'flauta':('flautaA',1),'tambor':('kalimba',.9),'campanas':('campana',1.2)}
SN=list(ST)
OCE='Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_2_Mid.wav';CHI=S+'Mark Trees/Legacy/windchimes_%s.wav';GL='Chordophones/Zithers/Dan Tranh/Gliss/Gliss_%s.wav';HT=2**(1/12)
CG=M+'Conga/%s_v2_rr1_Sum.wav';SHK=S+'Shaker, Small/Mid_Shaker%s.wav'
# golpes y texturas propios de cada estilo
def knock(s,at=0,g=1):
    two=lambda f,d=.14:[(at,f(1),g),(at+d,f(.92),g*.9)]
    return {'madera':lambda:two(lambda k:hit(S+'Claves/Legacy/claves_mf.wav',.33*k,.05,.15)),
     'cristal':lambda:[(at,n('glock','E5',.04,.14),g),(at+.13,n('glock','D#5',.05,.18),g)],
     'cuerdas':lambda:[(at,n('arpa','E4',.05,.16),g),(at+.13,n('arpa','E4',.05,.18),g)],
     'piano':lambda:[(at,n('piano','D4',.05,.15),g),(at+.14,n('piano','C#4',.06,.2),g)],
     'flauta':lambda:[(at,dec(n('flautaA','G4',0,.2),None,.08),g),(at+.13,dec(n('flautaA','F#4',0,.2),None,.11),g)],
     'tambor':lambda:two(lambda k:hit(CG%'Quinto_HitFM1',1*k,.06,.18),.15),
     'campanas':lambda:[(at,n('vibra','E4',.06,.2),g),(at+.15,n('vibra','D#4',.07,.22),g)]}[s]()
def thud(s,at=0,g=1):
    x={'madera':lambda:hit(S+'Slit Drum/LogDrumLo_MedM_v3_rr1_Sum.wav',1.1,.1,.35),'cristal':lambda:hit(M+'Frame Drum/HDrumS_Hit_v2_rr1_Sum.wav',1.2,.08,.3),
     'cuerdas':lambda:n('arpa','E3',.15,.4),'piano':lambda:n('piano','D3',.14,.4),'flauta':lambda:hit(M+'Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav',1.1,.1,.35),
     'tambor':lambda:hit(CG%'Tumba_HitN',1,.12,.35),'campanas':lambda:hit(M+'Tom 1/Mallet/TomH_HitM_v2_rr1_Mid.wav',1,.1,.35)}[s]();return [(at,x,g)]
def sweep(s,up=True,ln=.35,at=0,g=1):
    x={'madera':lambda:cut(S+'Cabasa/Cabasa1_Rub_v2_rr1_Mid.wav',0,min(ln,.6),.02,.15,.8),'cristal':lambda:cut(CHI%('fastAsc1' if up else 'desc1'),.15 if up else .25,ln,.03,ln*.6),
     'cuerdas':lambda:cut(GL%('Up_Med_mf_1' if up else 'Dwn_Med_mf_1'),.06,ln*1.6,.01,ln*.7,HT),
     'piano':lambda:nz(mix([(i*.035,n('piano',q,.06,.2),.6+.1*i) for i,q in enumerate(['G4','A4','C5','D5','E5'][::1 if up else -1])])),
     'flauta':lambda:cut(OCE,5 if up else 9,ln,ln*.4,ln*.5),'tambor':lambda:cut(SHK%'_Roll_Fast_rr2',.3,ln,.04,ln*.5),
     'campanas':lambda:cut(S+'Suspended Cymbal 1/susCymb1_cresc_1.5s.wav',.7,ln,ln*.5,ln*.4,.8)}[s]();return [(at,x,g)]
def spark(s,at=0,ln=1.0,g=1):
    x={'madera':lambda:nz(mix([(i*.045,n('xilo',q,.1,.3),.7+.05*i) for i,q in enumerate(['G5','A5','C6','D6','E6','G6'])])),'cristal':lambda:cut(CHI%'fastAsc1',.15,ln,.03,ln*.7),
     'cuerdas':lambda:cut(GL%'Up_Swl_mf_1',.06,ln,.02,ln*.5,HT),'piano':lambda:nz(mix([(i*.05,n('piano',q,.2,.5),.7) for i,q in enumerate(['E5','G5','C6','E6','G6'])])),
     'flauta':lambda:nz(mix([(i*.07,n('flautaA',q,0,.12),.8) for i,q in enumerate(['C6','D6','C6','D6','C6'])])),'tambor':lambda:cut(S+'Tambourine 1/Tamb1_Shake_rr1_Mid.wav',0,ln*.7,.02,ln*.4,.85),
     'campanas':lambda:cut(S+'Sleigh Bells/Sleighbells_Hit_rr1_Mid.wav',0,ln*.8,.005,ln*.5,.8)}[s]();return [(at,x,g)]
DR=['Conga_HitN','Quinto_HitN','Tumba_HitN']
def mel(s,m,gap,tau,ln,at=0,g=1,last=1.6,drum=True):
    inst,kt=ST[s];P=[];T=m.split();i=0;tn=[q for q in T if q!='_'];c=0
    for j,q in enumerate(T):
        if q=='_':continue
        c+=1;L=c==len(tn);t=tau*kt*(last if L else 1);ns=q.split('+')
        for z in ns:
            if s=='cristal':z=z[:-1]+str(int(z[-1])-1)
            if s=='madera' and hz(z)>1250:P.append((at+j*gap,n('xilo',z,t,ln*(1.5 if L else 1)),g*.8/len(ns)**.6));continue
            P.append((at+j*gap,n(inst,z,t,ln*(1.5 if L else 1)),g/len(ns)**.6))
        if s=='tambor' and drum and len(tn)>1:P.append((at+j*gap,hit(CG%DR[j%2 if not L else 2],1,.07,.22),g*.45))
    return P
# función: (grupo, qué es, dB, separación, caída, largo, siete melodías en el orden de ST)
F={
'tap':('Botones','Botón común',-19,0,.045,.13,'A5|E6|C5|G5|D5|C5|G5'),
'tab':('Botones','Pestañas de abajo',-18,0,.08,.2,'D5|C6|G4|E5|G4|A4|D5'),
'go':('Botones','Avanzar o empezar',-16,.07,.12,.3,'C5 G5|C6 E6 G6|C5 E5 A5|E5 A5|G4 D5|G4 C5|D5 A5'),
'back':('Botones','Cerrar o volver',-17,.07,.1,.28,'G5 C5|G6 D6|A5 E5 C5|A5 E5|D5 G4|C5 G4|A5 D5'),
'sel':('Botones','Elegir una opción',-17,0,.13,.3,'E5|G6|D5|C5+G5|A4|E5|A5'),
'open':('Botones','Abrir una carta',-18,.03,.14,.32,'E5+A5|C6+G6|G4 D5 A5|D5+A5|E5|A4 E5|E5+B5'),
'toggle':('Botones','Prender',-17,.05,.05,.15,'C6|E6 A6|A5|C5 F5|C5 E5|G5|C6'),
'off':('Botones','Apagar',-18,.05,.05,.15,'F5|A6 E6|D5|F5 C5|E5 C5|C5|F5'),
'tick':('Botones','Rueda de números',-21,0,.02,.06,'C6|C7|A5|C6|G5|C6|E6'),
'drag':('Botones','Barra que se arrastra',-20,0,.02,.06,'E5|E6|E5|E5|C5|D5|E5'),
'pop':('Botones','Algo aparece',-17,.04,.05,.14,'G5 D6|D6 A6|C5 C6|G5 G6|G4 G5|D5 A5|E5 E6'),
'swipe':('Botones','Deslizar una carta',-20,0,0,.32,'S'),
'note':('Respuestas','Calificar con caritas',-16,0,.28,.5,'D5|D6|D5|D5|D5|D5|D5'),
'ok':('Respuestas','Respuesta correcta',-13,.075,.2,.5,'G5 C6 E6|E6 G6 C7|C5 E5 G5 C6|C5+E5 G5+C6|G4 C5 E5|C5 E5 G5|E5+G5 _ C6+E6'),
'no':('Respuestas','Respuesta incorrecta',-15,.12,.18,.45,'E4 C4|G6 D6|A4 F4 D4|E4+G4 D4+F4|A4 F4|B4 G4|E5 C5'),
'err':('Respuestas','Error',-16,.1,.15,.4,'F4 F4|D6 C#6|E4+F4|C4+C#4|G4 F#4 F4|G4 F#4|C5+C#5'),
'coin':('Respuestas','Racha o punto extra',-17,.06,.2,.5,'D6 A6|G6 C7|G5 E6|E6 G6|C6 E6|G5 C6|D6 F#6'),
'win':('Premios','Lección ganada',-11,.1,.3,.8,'C5 E5 G5 C6 _ G5 C6+E6|C6 D6 E6 G6 _ C6+E6+C7|C4 G4 C5 E5 G5 C6 C5+G5+E6|C5+E5 _ F5+A5 _ G5+B5 _ C5+E5+G5+C6|G4 C5 E5 G5 _ E5 G5 C6|G4 _ C5 D5 E5 _ G5 C6|C5 G5 E5 C6 _ C5+E5+G5'),
'up':('Premios','Subes de rango',-12,.06,.2,.5,'C5 D5 E5 G5 A5 C6|G6 A6 C7|C5 D5 E5 G5 A5 C6 D6|C5 E5 G5 C6 E6|C5 D5 E5 F5 G5|C5 E5 A5 C6|G5 A5 C6 E6'),
'stamp':('Premios','Sello en el pasaporte',-13,0,0,.3,'T'),
'isla':('Mapa','Aparece una carrera',-16,.1,.28,.7,'G4 C5 E5 A5|C6 G6 E6 C7|C5 D5 G5 A5|C4 G4 E5|C5 D5 G5|C5 D5 G5|C5 G5 D6'),
'hunde':('Mapa','Quitas una carrera',-18,.12,.18,.45,'A4 F4 D4|G6 E6 C6|A5 G5 D5 C5|E5 C5 A4|D5 C5 G4|E5 D5 A4|D5 B4 G4'),
'candado':('Puertas y cofres','Puerta cerrada',-18,0,0,0,'K'),
'cofre':('Puertas y cofres','Se abre el cofre',-14,.11,.35,.9,'C5 F5 A5 C6|E6 G6 C7|F4 C5 A5|C4+G4 E5 C6|C5 F5 A5|F4 A4 C5 F5|F4 C5 A5'),
'llave':('Puertas y cofres','La llave llega a su puerta',-16,.09,.2,.55,'D5 A5|A6 C7|A5 D6|D5 F5 A5|G4 _ D5|D5 A5|D5 G5'),
'puerta':('Puertas y cofres','Se abre la puerta',-15,.09,.3,.8,'G4 B4 D5 G5|D6 G6 A6|G4 D5 G5 B5|G4 D5 B5|G4 B4 D5|G4 D5 G5|G4 D5 A5'),
'leccion':('Lecciones y examen','Empieza la lección',-16,.11,.25,.6,'E5 G5 D6|D6 E6 A6|G4 C5 D5 G5|E5 G5 D6|D5 E5 A5|A4 D5 E5|G5 D6'),
'parada':('Lecciones y examen','Lección terminada en la torre',-16,.09,.18,.45,'D5 G5|C7 G6 C7|E5 G5 C6|F5 C6|E5 G5|E5 C6|E5 A5'),
'casi':('Lecciones y examen','No pasaste el examen',-16,.16,.3,.8,'E5 C5 D5|E6 C6 D6|A4 G4 C5 D5|C5+E5 A4+C5 B4+D5|E5 D5 C5 D5|E5 D5 _ G4|E5 C5 D5'),
'aprobado':('Lecciones y examen','Aprobaste el examen',-12,.11,.35,.9,'G4 G4 C5 E5 _ G5 C6|G6 E6 G6 _ C7|C4 E4 G4 C5 E5 G5 _ C5+E5+C6|G4+C5 _ G4+C5 A4+D5 _ C5+E5+G5|C5 C5 E5 G5 _ C6|C5 C5 _ E5 G5 _ C6|G5 E5 G5 _ C5+G5+C6'),
'carrera':('Lecciones y examen','Carrera completa',-11,.13,.4,1.1,'C5 E5 G5 _ A5 G5 C6 _ C5+G5+E6|C6 E6 G6 _ A6 G6 _ C6+G6+C7|C4 G4 C5 E5 _ F4 C5 F5 A5 _ C5+E5+G5+C6|C5+E5 D5+F5 E5+G5 _ F5+A5 _ C4+G4+C5+E5+C6|C5 D5 E5 G5 _ A5 G5 _ C6|C5 C5 E5 _ G5 A5 _ C5+C6|C5 E5 G5 _ F5 A5 _ C5+G5+C6+E6'),
'traje':('Yo y ajustes','Te pones un traje',-16,.07,.15,.4,'A5 C6 E6|A6 G6 C7|A4 C5 E5 A5|A5 C6 A5|A4 C5 D5|A4 C5 E5|A5 C6 D6'),
'dia':('Yo y ajustes','Modo día',-17,.1,.25,.6,'C5 F5 A5|F6 A6 C7|F4 A4 C5 F5|F5 A5 C6|F5 G5 A5|F4 C5 F5|F5 A5 C6'),
'noche':('Yo y ajustes','Modo noche',-17,.14,.3,.8,'A4 E4 D4|A6 E6 C6|E5 B4 G4 E4|G5 E5 B4|A4 G4|E5 B4 G4|B4 G4 E4'),
'premium':('Yo y ajustes','Premium activo',-13,.08,.4,1.1,'C5 E5 A5 C6 E6|C6 E6 A6 C7|A4 C5 E5 A5 C6|F4+C5 A5 C6 E6|C5 E5 A5 C6|F4 C5 E5 A5|F5 A5 C6 E6'),
'guarda':('Avisos','Se guardó',-18,.08,.16,.4,'F5 C6|G6+C7|F4+C5|F4 C5|F5 C5|G4 G5|F5+C6'),
'aviso':('Avisos','Algo que conviene leer',-17,.14,.12,.32,'C5 C5|E6 E6|D5 G4|A4 A4 A4|C5 C5|D5 D5|A5 A5'),
}
def build(k,i):
    s=SN[i];_,_,db,gap,tau,ln,ms=F[k]
    if ms=='S':P=sweep(s,True,ln)
    elif ms=='K':P=knock(s)
    elif ms=='T':P=thud(s)+[(.0,sweep('madera',True,.12)[0][1],.12)]
    else:
        m=ms.split('|')[i];ex=[]
        at={'cofre':.1,'puerta':.07,'llave':.2,'traje':.16}.get(k,0)
        if k=='isla':ex=sweep(s if s in('cristal','tambor') else 'flauta',True,.9,0,.14)
        if k=='hunde':ex=sweep(s if s in('cristal',) else 'flauta',False,.8,0,.12)
        if k=='cofre':ex=thud(s,0,.8)+spark(s,.15,1.1,.28)
        if k=='puerta':ex=thud(s,0,.8)
        if k=='llave':ex=[(0,hit(S+'Claves/Legacy/claves_mf_3.wav',.6,.02,.07),.4),(.1,hit(S+'Claves/Legacy/claves_mf.wav',.5,.025,.09),.5)] if s in('madera','tambor') else knock(s,0,.5)[:1]
        if k=='traje':ex=sweep(s if s in('madera','tambor') else 'tambor',True,.22,0,.4)
        if k=='carrera':ex=thud(s,.13*(len(m.split())-1),.5)+spark(s,.13*(len(m.split())-1),1.2,.16)
        if k=='premium':ex=spark(s,0,1.3,.2)
        if k=='aprobado' and s in('flauta','tambor','madera'):ex=thud(s,.11*(len(m.split())-1),.45)
        P=mel(s,m,gap,tau,ln,at,.75 if ex else 1)+ex
    x=filt(mix(P),2600 if ms=='S' else 3800 if s=='cristal' else 0);ix=np.where(abs(x)>abs(x).max()*.006)[0];x=x[max(0,ix[0]-30):ix[-1]+1];q=min(len(x)//4,int(.04*SR));x[-q:]*=np.linspace(1,0,q)**2
    x*=10**((db-loud(x))/20);cl=abs(x).max();x*=min(1,.97/cl)
    d=OUT+s;os.makedirs(d,exist_ok=True);t=tempfile.mktemp('.wav');sf.write(t,x,SR,subtype='PCM_16');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-c:a','aac','-b:a','64k','-movflags','+faststart','-map_metadata','-1',f'{d}/{k}.m4a'],check=True);os.remove(t)
    X=abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);return k,s,len(x)/SR,loud(x),cl,(X*f).sum()/X.sum(),X[f>4000].sum()/X.sum(),os.path.getsize(f'{d}/{k}.m4a')
if __name__=='__main__':
    with ThreadPoolExecutor(2) as e:r=list(e.map(lambda a:build(*a),[(k,i) for k in F for i in range(7)]))
    json.dump(r,open('/tmp/rep.json','w'));print(len(r),'sonidos',sum(q[-1] for q in r)//1024,'KB')
    for s in SN:
        z=[q for q in r if q[1]==s];print(f"{s:9} centro {np.median([q[5] for q in z]):5.0f} Hz")
    print('recortados',[(q[0],q[1],round(q[4],2)) for q in r if q[4]>.97]);print('agudos >4k',[(q[0],q[1],round(q[6],2)) for q in r if q[6]>.35]);print('vol bajo',[(q[0],q[1],round(q[3]-F[q[0]][2],1)) for q in r if q[3]<F[q[0]][2]-1.5]);print('largos',[(q[0],q[1],round(q[2],2)) for q in r if q[2]>2.6],'cortos',[(q[0],q[1],round(q[2],3)) for q in r if q[2]<.04])
