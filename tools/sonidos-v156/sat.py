# Sonidos que dicen lo que pasa: el cofre cruje y se abre, la llave gira, la isla sale del agua, el sello cae en el papel.
# Tres familias: aventura (objetos reales), juego (brillante), suave (para estudiar). Grabaciones CC0: Kenney y VCSL.
import numpy as np,soundfile as sf,json,os,subprocess,tempfile,sys
from functools import lru_cache
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/claude');import estilos as E
from estilos import n,mix,nz,dec,rate,loud,SR
CAT=json.load(open('/tmp/cat.json'));OUT='/home/claude/sat/'
@lru_cache(None)
def raw(k):
    f=CAT[k]['f']
    if f.endswith('.m4a'):x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'<f4').astype(float)
    else:
        x,r=sf.read(f);x=x.mean(1) if x.ndim>1 else x
        if r!=SR:x=np.interp(np.arange(int(len(x)*SR/r))*r/SR,np.arange(len(x)),x)
    i=np.argmax(abs(x)>abs(x).max()*.04);return x[max(0,i-30):]
def K(k,r=1,ln=None,tau=None,a=0,fo=.015,lp=None):
    x=rate(raw(k)[int(a*SR):],r)
    if ln:x=x[:int(ln*SR)]
    x=x.copy();t=np.arange(len(x))/SR
    if tau:x*=np.exp(-t/tau)
    q=min(len(x)//3,int(fo*SR));x[-q:]*=np.linspace(1,0,q)**2
    if lp:X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);x=np.fft.irfft(X/np.sqrt(1+(f/lp)**4),len(x))
    return nz(x)
OCE='Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_2_Mid.wav'
def agua(a,ln,up=True):return E.cut(OCE,4 if up else 9,ln,ln*(.5 if up else .1),ln*(.4 if up else .7))
def bur(notes,gap,g=1,r0=1.0):  # burbujas de verdad (pop grabado) que suben o bajan de tono
    return [(i*gap,K('v150/pop-'+str(1+i%6),r0*2**(q/12),.12),g*(.8+.2*(i%2))) for i,q in enumerate(notes)]
def ch(inst,notes,gap,tau,ln,at=0,g=1,lastx=1.6):
    T=notes.split();P=[]
    for i,q in enumerate(T):
        if q=='_':continue
        L=i==len(T)-1
        for z in q.split('+'):
            if inst=='glock' and E.hz(z)>1400:z=z[:-1]+str(int(z[-1])-1)
            P.append((at+i*gap,n(inst,z,tau*(lastx if L else 1),ln*(1.5 if L else 1)),g/len(q.split('+'))**.5))
    return P
THOCK=lambda g=.5,at=0,r=1:(at,K('impactWood_light_00'+str(int(r*7)%5),.75*r,.08,lp=900),g)   # el «peso» que hace que un toque se sienta satisfactorio
SPK=lambda at,ln=1.0,g=.2:(at,E.cut('Idiophones/Struck Idiophones/Mark Trees/Legacy/windchimes_fastAsc1.wav',.15,ln,.03,ln*.7),g)
CF=lambda at,g=.35:(at,K('cardFan2',1.1,.9,lp=5000),g)     # papelitos de confeti
S={}
def R(k,grp,what,db,A,J,Su):S[k]=(grp,what,db,{'aventura':A,'juego':J,'suave':Su})
# ---------------- botones ----------------
R('tap','Botones','Botón común',-19,
  lambda:[(0,K('impactWood_light_002',1.25,.07),1),THOCK(.45),(0,n('marimba','A5',.03,.08),.35)],
  lambda:[(0,K('v150/pop-3',1.15,.09),1),(0,n('xilo','E6',.03,.08),.25)],
  lambda:[(0,K('select_002',1,.04),.8),THOCK(.6)])
R('tab','Botones','Pestañas de abajo',-18,
  lambda:[(0,K('cardPlace1',1.1,.12),1),(0,n('marimba','D5',.06,.18),.45)],
  lambda:[(0,K('v150/pop-5',.95,.12),1),(0,n('xilo','G5',.05,.15),.35)],
  lambda:[(0,K('impactWood_light_003',1.05,.07),.8),(0,n('vibra','D5',.08,.2),.5)])
R('go','Botones','Avanzar o empezar',-16,
  lambda:[(0,K('cardSlide5',1.15,.14),.7),THOCK(.4)]+ch('marimba','G5 D6',.065,.1,.25,.02,.7),
  lambda:bur([0,7],.06,.8,1.1)+ch('xilo','C6 G6',.06,.08,.2,.01,.5),
  lambda:[THOCK(.5)]+ch('marimba','G4 D5',.07,.09,.22,0,.8))
R('back','Botones','Cerrar o volver',-17,
  lambda:[(0,K('cardSlide1',.9,.1),.8),THOCK(.4)]+ch('marimba','D6 G5',.065,.1,.25,.02,.6),
  lambda:bur([5,-2],.06,.8,1.0)+ch('xilo','G6 C6',.06,.08,.2,.01,.45),
  lambda:[THOCK(.5)]+ch('marimba','D5 G4',.07,.09,.22,0,.8))
R('sel','Botones','Elegir una opción',-17,
  lambda:[(0,K('chipLay3',1.1,.1),1),(0,n('vibra','A5',.12,.3),.45)],
  lambda:[(0,K('v150/pop-4',1.05,.08),.9),(0,n('glock','E6',.1,.28),.4)],
  lambda:[(0,K('select_005',.95,.12),.7),(0,n('vibra','E5',.1,.25),.5)])
R('open','Botones','Abrir una carta',-18,
  lambda:[(0,K('cardSlide3',1.2,.2),.7),(.05,K('cardPlace1',1,.12),.7)]+ch('vibra','E5+A5',0,.14,.32,.05,.5),
  lambda:[(0,K('cardSlide4',1.1,.14,lp=5000),.6)]+bur([0],.0,.6,1.2)+ch('glock','C6 G6',.05,.1,.3,.03,.45),
  lambda:[(0,K('cardPlace1',.95,.12),.7)]+ch('vibra','A4+E5',0,.14,.3,.03,.55))
R('toggle','Botones','Prender',-17,
  lambda:[(0,K('switch_002',1.1,.1),1),(0,K('metalLatch',1,.08,lp=4000),.35)],
  lambda:[(0,K('toggle_002',1,.09),1),(0,n('xilo','G6',.04,.1),.25)],
  lambda:[(0,K('switch_006',1.2,.1),1),THOCK(.4)])
R('off','Botones','Apagar',-18,
  lambda:[(0,K('switch_002',.85,.1),1),(0,K('metalLatch',.8,.08,lp=3000),.3)],
  lambda:[(0,K('toggle_001',.95,.09),1),(0,n('xilo','C6',.04,.1),.25)],
  lambda:[(0,K('switch_006',.9,.1),1),THOCK(.4,0,.8)])
R('tick','Botones','Rueda de números',-21,
  lambda:[(0,K('tick_004',.8,.04),1),(0,K('impactWood_light_001',1.6,.03),.4)],
  lambda:[(0,K('v150/drag',1,.03),1)],
  lambda:[(0,K('click_005',1,.02),1)])
R('drag','Botones','Barra que se arrastra',-20,
  lambda:[(0,K('tick_004',.65,.04),1)],
  lambda:[(0,K('drop_002',1.1,.05),1)],
  lambda:[(0,K('click_002',.8,.02),1)])
R('pop','Botones','Algo aparece',-17,
  lambda:[(0,K('v150/pop-3',1,.1),1),(0,K('cardPlace1',1.2,.08),.4)],
  lambda:bur([0,7],.045,1,1.05)+[(.05,n('glock','G6',.08,.25),.3)],
  lambda:[(0,K('drop_003',1,.08),1)])
R('swipe','Botones','Deslizar una carta',-20,
  lambda:[(0,K('cardSlide3',1.05,.35),1)],
  lambda:[(0,K('v150/swipe-1',1.05,.32),.9),(.18,K('v150/pop-2',1.2,.08),.35)],
  lambda:[(0,K('cloth2',1.1,.28),1)])
# ---------------- respuestas ----------------
R('note','Respuestas','Calificar con caritas',-16,
  lambda:[(0,K('impactWood_light_000',1.1,.06),.5),(0,n('marimba','D5',.25,.5),1)],
  lambda:[(0,K('v150/pop-1',1,.08),.5),(0,n('xilo','D6',.2,.45),.8)],
  lambda:[(0,n('vibra','D5',.25,.5),1)])
R('ok','Respuestas','Respuesta correcta',-13,
  lambda:[(0,K('chipLay3',1.15,.1),.7),THOCK(.35)]+ch('marimba','C5 E5 G5',.06,.2,.5,0,.8)+[(.12,n('glock','C7',.15,.5),.18)],
  lambda:[(0,K('v150/pop-4',1.1,.08),.6)]+ch('xilo','E6 A6',.085,.18,.45,0,.75)+[(.085,n('glock','A6',.3,.8),.3)],
  lambda:ch('vibra','C5+G5 E5+C6',.09,.25,.6,0,.8))
R('no','Respuestas','Respuesta incorrecta',-15,
  lambda:[(0,K('impactWood_medium_002',1.1,.12),.8)]+ch('marimba','E4 C4',.13,.15,.4,.02,.7),
  lambda:[(0,K('bong_001',1,.08),.7)]+ch('xilo','G5 D5',.12,.1,.3,.02,.55),
  lambda:ch('vibra','E4 C4',.13,.2,.45,0,.8))
R('err','Respuestas','Error',-16,
  lambda:[(0,K('impactPlank_medium_002',1,.15),1),(.11,K('impactPlank_medium_004',.95,.15),.85)],
  lambda:[(0,K('bong_001',.9,.08),1),(.1,K('bong_001',.85,.08),.9)],
  lambda:[(0,K('impactSoft_medium_001',1.2,.14),1),(0,n('vibra','C4',.12,.3),.35)])
R('coin','Respuestas','Racha o punto extra',-17,
  lambda:[(0,K('handleCoins2',1.0,.3,lp=4000),1),(0,n('glock','G6',.15,.4),.25)],
  lambda:[(0,K('v150/coin',1,.2),.9),(.06,n('glock','D7',.2,.5),.35)],
  lambda:[(0,K('v150/coin-1',.95,.18),.8)])
# ---------------- premios ----------------
R('win','Premios','Lección ganada',-11,
  lambda:[(0,K('chipLay3',1.1,.1),.5),(.32,K('handleCoins',1,.6,lp=4500),.35)]+ch('marimba','C5 E5 G5 C6 _ G5+C6+E6',.085,.3,.8,0,.75)+[SPK(.34,1.0,.14)],
  lambda:bur([0,4,7,12],.07,.5,1.1)+ch('xilo','C6 E6 G6 C7 _ G6+C7',.07,.25,.7,0,.6)+[(.35,n('glock','C7',.4,1.0),.3),CF(.35,.25)],
  lambda:ch('vibra','C5 E5 G5 _ C5+G5+E6',.1,.35,.9,0,.8))
R('up','Premios','Subes de rango',-12,
  lambda:[(0,K('cardShove4',1.2,.35,lp=3000),.35)]+ch('marimba','C5 D5 E5 G5 A5 C6',.055,.2,.5,0,.7)+[SPK(.3,.8,.14)],
  lambda:bur([0,2,4,7,9,12],.05,.45,1.1)+ch('xilo','C6 D6 E6 G6 A6 C7',.05,.18,.45,0,.55),
  lambda:ch('vibra','C5 E5 G5 C6',.07,.25,.6,0,.8))
R('stamp','Premios','Sello en el pasaporte',-13,
  lambda:[(0,K('v150/stamp',1,.14),1),(0,K('impactWood_medium_001',.9,.14),.7),(.01,K('bookPlace2',1.1,.12),.4)],
  lambda:[(0,K('impactSoft_heavy_002',1.1,.2),.9),(0,K('v150/stamp',1.1,.12),.6),(.06,n('glock','C7',.2,.5),.25)],
  lambda:[(0,K('bookPlace2',.95,.14),1),THOCK(.4)])
# ---------------- mapa ----------------
R('isla','Mapa','Aparece una carrera',-16,
  lambda:[THOCK(.45,0,.7),(0,agua(0,.9),.35)]+bur([0,5],.1,.35,.9)+ch('marimba','C5 E5 G5 C6',.09,.25,.6,.06,.75),
  lambda:bur([0,3,5,8,12,15],.06,.7,1.0)+ch('glock','C6 G6',.1,.25,.6,.3,.4),
  lambda:[(0,agua(0,.8),.2)]+ch('vibra','C5 E5 G5',.11,.28,.7,.05,.8))
R('hunde','Mapa','Quitas una carrera',-18,
  lambda:[(.05,agua(0,.8,False),.35)]+ch('marimba','G4 E4 C4',.11,.16,.45,0,.7)+bur([-5,-9],.12,.25,.8),
  lambda:bur([10,7,3,0,-4],.075,.8,.95),
  lambda:[(.05,agua(0,.7,False),.2)]+ch('vibra','G4 E4 C4',.12,.2,.5,0,.8))
# ---------------- puertas y cofres ----------------
R('candado','Puertas y cofres','Puerta cerrada',-18,
  lambda:[(0,K('metalClick',1,.12,lp=4000),.9),(.09,K('metalLatch',.85,.08,lp=3500),.7),(.17,K('metalClick',.95,.1,lp=4000),.6)],
  lambda:[(0,K('bong_001',1.1,.07),.8),(.13,K('bong_001',1.0,.07),.8)],
  lambda:[(0,K('impactWood_light_001',.9,.07),1),(.14,K('impactWood_light_003',.85,.07),.9)])
R('cofre','Puertas y cofres','Se abre el cofre',-14,
  lambda:[(0,K('metalLatch',.9,.08,lp=4000),.6),(.06,K('creak3',1,.25),.55),(.25,K('handleCoins2',1,.25,lp=4500),.35),SPK(.3,1.0,.16)]+ch('marimba','C5 F5 A5 C6',.09,.3,.8,.3,.7),
  lambda:[(0,K('creak3',1.15,.2),.45)]+bur([0,7,12],.06,.5,1.1)+ch('glock','C6 F6 A6 C7',.08,.35,.9,.18,.55)+[CF(.2,.2)],
  lambda:[THOCK(.4,0,.8),(0,K('creak3',.9,.22,lp=2500),.4)]+ch('vibra','F4 C5 A5',.1,.35,.9,.08,.8))
R('llave','Puertas y cofres','La llave llega a su puerta',-16,
  lambda:[(0,K('metalLatch',1.1,.06,lp=4500),.5),(.07,K('metalClick',.9,.18,lp=4500),.9)]+ch('marimba','D5 A5',.08,.2,.5,.2,.6),
  lambda:[(0,K('metalClick',1.05,.16,lp=5000),.8)]+ch('glock','A6 D7',.07,.2,.5,.16,.45),
  lambda:[(0,K('metalClick',.85,.16,lp=3000),.8)]+ch('vibra','D5 A5',.09,.2,.5,.16,.6))
R('puerta','Puertas y cofres','Se abre la puerta',-15,
  lambda:[(0,K('metalLatch',.95,.07,lp=4000),.5),(.05,K('doorOpen_1',1,.8,lp=5000),.75)]+ch('arpa','G4 B4 D5 G5',.07,.3,.8,.12,.5),
  lambda:[(0,K('doorOpen_1',1.15,.5,lp=5000),.6)]+ch('glock','G6 B6 D7',.06,.3,.8,.12,.4)+bur([0,7],.07,.3,1.2),
  lambda:[THOCK(.4),(0,K('doorOpen_1',.95,.7,lp=2500),.55)]+ch('vibra','G4 D5 B5',.1,.3,.8,.12,.7))
# ---------------- lecciones ----------------
R('leccion','Lecciones y examen','Empieza la lección',-16,
  lambda:[(0,K('bookOpen',1,.12),.8),(.05,K('bookFlip2',1,.3,lp=4500),.55)]+ch('marimba','E5 G5 D6',.09,.2,.5,.12,.6),
  lambda:[(0,K('bookFlip2',1.15,.25,lp=4500),.5)]+bur([0,7],.06,.5,1.1)+ch('xilo','E6 G6 D7',.07,.18,.45,.1,.5),
  lambda:[(0,K('bookFlip3',.9,.18,lp=4000),.5)]+ch('vibra','E5 G5 D6',.1,.22,.55,.06,.7))
R('parada','Lecciones y examen','Lección terminada en la torre',-16,
  lambda:[(0,K('footstep02',1.05,.14),.8)]+ch('marimba','G5 C6',.08,.2,.45,.04,.7),
  lambda:bur([0,5],.07,.7,1.1)+ch('xilo','G6 C7',.07,.18,.4,.03,.5),
  lambda:[(0,K('footstep01',.9,.12),.6)]+ch('vibra','G5 C6',.09,.2,.45,.03,.7))
R('casi','Lecciones y examen','No pasaste el examen',-16,
  lambda:[(0,K('bookClose',1,.15),.6)]+ch('marimba','E5 C5 D5',.16,.3,.8,.06,.75),
  lambda:ch('xilo','E6 C6 D6',.15,.25,.7,0,.7)+bur([2],0,.3,1.0),
  lambda:ch('vibra','E5 C5 D5',.17,.3,.8,0,.8))
R('aprobado','Lecciones y examen','Aprobaste el examen',-12,
  lambda:[(0,K('v150/stamp',1,.14),1),(0,K('impactWood_medium_001',.85,.14),.7),(.45,K('handleCoins',1,.6,lp=4500),.3),SPK(.5,1.1,.15)]+ch('marimba','G4 C5 E5 G5 _ C5+E5+C6',.09,.35,.9,.14,.7),
  lambda:[(0,K('impactSoft_heavy_002',1.1,.2),.7)]+bur([0,4,7,12],.06,.5,1.1)+ch('xilo','G5 C6 E6 G6 _ C6+E6+C7',.08,.3,.8,.08,.6)+[(.5,n('glock','C7',.5,1.2),.3),CF(.45,.3)],
  lambda:[(0,K('bookPlace2',.95,.14),.7)]+ch('vibra','G4 C5 E5 _ C5+G5+E6',.11,.35,.9,.08,.8))
R('carrera','Lecciones y examen','Carrera completa',-11,
  lambda:[(0,K('v150/stamp',.95,.14),1),(0,K('impactWood_heavy_001',1,.15),.7),(.55,K('handleCoins',.95,.7,lp=4500),.35),CF(.55,.4),SPK(.6,1.4,.18)]+ch('marimba','C5 E5 G5 _ A5 G5 C6 _ C5+G5+E6',.1,.4,1.0,.12,.7)+ch('campana','C5 G5',0,.45,1.1,.92,.3),
  lambda:[(0,K('impactSoft_heavy_002',1.1,.2),.7)]+bur([0,4,7,12,16],.05,.5,1.1)+ch('xilo','C6 E6 G6 _ A6 G6 C7 _ C6+G6+E7',.09,.3,.8,.05,.6)+[(.8,n('glock','C7',.6,1.5),.3),CF(.75,.4),SPK(.8,1.3,.15)],
  lambda:ch('vibra','C5 E5 G5 _ A5 G5 _ C5+G5+E6',.12,.4,1.0,0,.8)+ch('campana','C5 G5',0,.6,1.6,.84,.25))
# ---------------- Yo y ajustes ----------------
R('traje','Yo y ajustes','Te pones un traje',-16,
  lambda:[(0,K('cloth4',1.05,.3),.8),(.12,K('handleSmallLeather',1,.16),.5)]+ch('marimba','A5 C6 E6',.06,.15,.4,.2,.55),
  lambda:[(0,K('cloth1',1.2,.3),.6)]+bur([0,4,9],.05,.5,1.15)+ch('glock','A6 C7 E7',.06,.2,.5,.2,.35),
  lambda:[(0,K('cloth2',.95,.25),.7)]+ch('vibra','A4 C5 E5',.08,.2,.5,.14,.7))
R('dia','Yo y ajustes','Modo día',-17,
  lambda:[(0,K('cloth4',1.25,.25),.5)]+ch('marimba','C5 F5 A5 C6',.07,.25,.6,.06,.7),
  lambda:bur([0,5,9],.05,.4,1.2)+ch('glock','F6 A6 C7',.07,.3,.7,.06,.5),
  lambda:ch('vibra','F4 A4 C5 F5',.08,.3,.7,0,.8))
R('noche','Yo y ajustes','Modo noche',-17,
  lambda:[(0,K('cloth3',1,.35),.5)]+ch('marimba','A4 E4 C4',.13,.3,.8,.04,.75),
  lambda:ch('glock','E6 B5 G5',.13,.35,.9,0,.6)+bur([0],0,.2,.85),
  lambda:ch('vibra','E5 B4 G4 E4',.13,.35,.9,0,.8))
R('premium','Yo y ajustes','Premium activo',-13,
  lambda:[(0,K('handleCoins',1,.7,lp=4500),.35),SPK(.05,1.3,.2)]+ch('marimba','C5 E5 A5 C6 E6',.08,.4,1.0,.05,.7)+ch('campana','C5 E5',0,.7,1.6,.37,.25),
  lambda:[SPK(0,1.3,.25)]+bur([0,4,9,12],.06,.4,1.1)+ch('glock','C6 E6 A6 C7',.07,.45,1.1,.04,.5)+[CF(.3,.25)],
  lambda:[SPK(0,1.2,.15)]+ch('vibra','C5 E5 A5 C6 E6',.09,.45,1.1,.02,.8))
# ---------------- avisos ----------------
R('guarda','Avisos','Se guardó',-18,
  lambda:[(0,K('bookPlace3',1.05,.12),.8)]+ch('marimba','F5 C6',.07,.14,.35,.04,.55),
  lambda:bur([0],0,.7,1.1)+ch('xilo','F6 C7',.07,.14,.35,.03,.45),
  lambda:[THOCK(.4)]+ch('vibra','F5 C6',.08,.16,.4,0,.7))
R('aviso','Avisos','Algo que conviene leer',-17,
  lambda:[(0,K('impactWood_light_002',.95,.07),1),(.15,K('impactWood_light_004',.9,.07),.95),THOCK(.4),THOCK(.4,.15)],
  lambda:[(0,K('bong_001',1.3,.07),.8),(.14,K('bong_001',1.3,.07),.8)],
  lambda:ch('vibra','A4 A4',.15,.12,.3,0,.8))
FAM=['aventura','juego','suave']
def build(k,fm):
    grp,w,db,D=S[k];x=E.filt(mix(D[fm]()),6500 if fm=='juego' else 0);ix=np.where(abs(x)>abs(x).max()*.006)[0];x=x[max(0,ix[0]-20):ix[-1]+1];q=min(len(x)//4,int(.04*SR));x[-q:]*=np.linspace(1,0,q)**2
    x*=10**((db-loud(x))/20);cl=abs(x).max();x*=min(1,.97/cl)
    d=OUT+fm;os.makedirs(d,exist_ok=True);t=tempfile.mktemp('.wav');sf.write(t,x,SR,subtype='PCM_16');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-c:a','aac','-b:a','64k','-movflags','+faststart','-map_metadata','-1',f'{d}/{k}.m4a'],check=True);os.remove(t)
    X=abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);a=np.argmax(abs(x)>abs(x).max()*.3)/SR*1000
    return k,fm,round(len(x)/SR,2),round(cl,2),int((X*f).sum()/X.sum()),round(X[f>5000].sum()/X.sum(),2),round(a,1)
if __name__=='__main__':
    with ThreadPoolExecutor(2) as ex:r=list(ex.map(lambda a:build(*a),[(k,f) for k in S for f in FAM]))
    for q in r:print(*q,sep='\t')
    print(len(r),'sonidos',sum(os.path.getsize(f'{OUT}{f}/{k}.m4a') for k in S for f in FAM)//1024,'KB')
