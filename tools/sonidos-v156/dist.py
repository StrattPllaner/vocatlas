# Cada función con su propio sonido, fácil de reconocer. Cada grupo tiene su material:
#   botones = objetos (madera, cartas, interruptores), respuestas = campanitas, premios = arpa y campanas,
#   mapa = agua, cofres = metal y madera, lecciones = papel, Yo = tela. Dos ideas distintas por función.
import numpy as np,soundfile as sf,os,subprocess,tempfile,sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/claude');import estilos as E
from sat import K,bur,agua,ch,THOCK,SPK,CF
from estilos import n,mix,nz,loud,SR
I='Idiophones/Struck Idiophones/'
def V(p,r=1,ln=.3,tau=None,lp=None,a=0):
    x=E.rate(E.rd(I+p)[int(a*SR):],r)[:int(ln*SR)].copy();t=np.arange(len(x))/SR
    if tau:x*=np.exp(-t/tau)
    q=min(len(x)//3,int(.015*SR));x[-q:]*=np.linspace(1,0,q)**2
    if lp:X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);x=np.fft.irfft(X/np.sqrt(1+(f/lp)**4),len(x))
    return nz(x)
GL=lambda d,a,ln,k=1,g=1,at=0:(at,E.cut('Chordophones/Zithers/Dan Tranh/Gliss/Gliss_%s.wav'%d,a,ln,.01,ln*.6,k),g)
SLEIGH=lambda at,ln=.7,g=.3:(at,V('Sleigh Bells/Sleighbells_Hit_rr1_Mid.wav',.85,ln,lp=6000),g)
AGO=lambda hl,at=0,g=1,r=1:(at,V('Agogo Bells/Agogo_%s_v2_rr1_Mid.wav'%hl,r,.35,.12,lp=5000),g)
WB=lambda r,at=0,g=1:(at,V('Woodblock/wood_click_f_rr1.wav',r,.12,.05),g)
LOG=lambda hl,at=0,g=1,r=1:(at,V('Slit Drum/LogDrum%s_MedM_v3_rr1_Sum.wav'%hl,r,.35,.12),g)
BONGO=lambda hl,at=0,g=1,r=1:(at,E.hit('Membranophones/Struck Membranophones/Bongos/Bongo%s_v2_rr1_Mid.wav'%hl,r,.08,.2),g)
SWISH=lambda r,ln,at=0,g=1:(at,K('cloth4',r,ln),g)
S={}
def R(k,grp,what,db,a,b):S[k]=(grp,what,db,{'uno':a,'dos':b})
# ---- botones: objetos, sin notas ----
R('tap','Botones','Botón común',-19,lambda:[(0,K('impactWood_light_002',1.25,.07),1),THOCK(.45)],lambda:[(0,K('v150/pop-3',1.1,.09),1)])
R('tab','Botones','Pestañas de abajo',-18,lambda:[(0,K('bookFlip3',1.05,.14,lp=5000),1),(0,K('impactWood_light_000',1,.05),.3)],lambda:[(0,K('cardPlace1',1.05,.13),1)])
R('go','Botones','Avanzar o empezar',-16,lambda:[SWISH(1.5,.16),(.1,K('switch_002',1.15,.08),.7),THOCK(.4,.1)],lambda:bur([0,7],.07,1,1.1))
R('back','Botones','Cerrar o volver',-17,lambda:[(0,K('switch_002',.9,.08),.7),SWISH(.85,.2,.04,.8)],lambda:bur([7,0],.07,1,.95))
R('sel','Botones','Elegir una opción',-17,lambda:[(0,K('chipLay3',1.1,.11),1),THOCK(.35)],lambda:[WB(1.0)])
R('open','Botones','Abrir una carta',-18,lambda:[(0,K('cardSlide4',1.05,.15,lp=5000),.7),(.07,K('cardPlace1',1.15,.12),1)],lambda:[(0,K('bookOpen',1.05,.12),1),(0,K('bookFlip3',1.2,.1,lp=5000),.4)])
R('toggle','Botones','Prender',-17,lambda:[(0,K('switch_002',1.2,.1),1),THOCK(.3)],lambda:[(0,K('metalLatch',1.1,.08,lp=4000),1)])
R('off','Botones','Apagar',-18,lambda:[(0,K('switch_002',.8,.1),1),THOCK(.4,0,.8)],lambda:[(0,K('metalLatch',.8,.08,lp=3000),1)])
R('tick','Botones','Rueda de números',-21,lambda:[(0,V('Ratchet/Ratchet1_Slow_rr1_Mid.wav',1,.035,lp=6000),1)],lambda:[(0,K('tick_004',.8,.04),1)])
R('drag','Botones','Barra que se arrastra',-20,lambda:[(0,K('tick_004',.65,.04),1)],lambda:[(0,K('click_002',.8,.02),1)])
R('pop','Botones','Algo aparece',-17,lambda:bur([0],0,1,1.25),lambda:[(0,K('drop_003',1.1,.08),1)])
R('swipe','Botones','Deslizar una carta',-20,lambda:[(0,K('cardSlide3',1.05,.35),1)],lambda:[SWISH(1.2,.3)])
# ---- respuestas: campanitas ----
R('note','Respuestas','Calificar con caritas',-16,lambda:[(0,n('kalimba','D5',.25,.5),1)],lambda:[(0,n('glock','D6',.25,.5),1)])
R('ok','Respuestas','Respuesta correcta',-13,
  lambda:[(0,n('xilo','E6',.12,.25),.8),(.08,n('xilo','A6',.25,.5),.9),(.08,n('glock','A6',.35,.8),.5)],
  lambda:[(0,K('v150/coin',1.05,.18),.7),(.05,n('campana','A5',.4,.9),.8)])
R('no','Respuestas','Respuesta incorrecta',-15,lambda:[LOG('Hi',0,1,1.05),LOG('Lo',.14,1,1)],lambda:[BONGO('L_HitMuted2',0,1,1.1),BONGO('L_HitMuted2',.13,1,.9)])
R('err','Respuestas','Error',-16,lambda:[(0,K('impactPlank_medium_002',1,.15),1),(.1,K('impactPlank_medium_004',.95,.15),.9)],lambda:[(0,V('Vibraslap/Legacy/vibraslap_rr1.wav',1.1,.35,.15,lp=4000),1)])
R('coin','Respuestas','Racha o punto extra',-17,lambda:[(0,K('handleCoins2',1,.3,lp=4000),1)],lambda:[(0,K('v150/coin',1,.22),1)])
# ---- premios: arpa y campanas ----
R('win','Premios','Lección ganada',-11,
  lambda:ch('xilo','C6 E6 G6 C7 _ E6+C7',.075,.25,.6,0,.8)+[CF(.35,.3)],
  lambda:ch('kalimba','G4 A#4 C#5 D#4+G4+A#4',.11,.4,.9,0,.85)+[SLEIGH(.33,.6,.22)])
R('up','Premios','Subes de rango',-12,lambda:[GL('Up_Med_mf_1',.04,.5,2**(1/12),1),(.42,n('campana','C5',.6,1.2),.45)],lambda:ch('xilo','C6 D6 E6 G6 A6 C7',.04,.15,.4,0,.8))
R('stamp','Premios','Sello en el pasaporte',-13,lambda:[(0,K('v150/stamp',1,.14),1),(0,K('impactWood_medium_001',.9,.14),.7)],lambda:[(0,K('impactSoft_heavy_002',1.1,.2),1),(0,K('bookPlace2',1.05,.14),.6)])
# ---- mapa: agua ----
R('isla','Mapa','Aparece una carrera',-16,lambda:[(0,agua(0,1.0),.6)]+bur([0,4,7],.11,.6,.9)+[(.35,n('kalimba','G4',.3,.6),.5)],lambda:bur([0,3,5,8,12,15],.055,1,1.0))
R('hunde','Mapa','Quitas una carrera',-18,lambda:[(0,agua(0,.9,False),.6)]+bur([0,-4,-9],.12,.6,.8)+[(.3,K('impactSoft_medium_001',.9,.14),.4)],lambda:bur([10,7,3,0,-4],.075,1,.9))
# ---- puertas y cofres: metal y madera ----
R('candado','Puertas y cofres','Puerta cerrada',-18,lambda:[(0,K('metalClick',1,.1,lp=4000),.9),(.08,K('metalLatch',.85,.07,lp=3500),.7),(.15,K('metalClick',.95,.1,lp=4000),.6),(.22,K('metalLatch',.8,.07,lp=3500),.5)],lambda:[(0,K('impactWood_medium_002',1.05,.12),1),(.16,K('impactWood_medium_003',1,.12),.9)])
R('cofre','Puertas y cofres','Se abre el cofre',-14,lambda:[(0,K('metalLatch',.9,.08,lp=4000),.7),(.05,K('creak2',1.15,.45),.6),(.4,K('handleCoins',1,.6,lp=4500),.6),SPK(.4,1.0,.18)],lambda:[(0,K('metalLatch',1,.08,lp=4000),.8),(.06,K('creak3',1.1,.22),.5)]+ch('kalimba','G4 A#4 D#5',.07,.35,.7,.2,.75)+[SPK(.25,.8,.15)])
R('llave','Puertas y cofres','La llave llega a su puerta',-16,lambda:[(0,K('scratch_004',.7,.18,lp=3500),.4),(.15,K('metalClick',.9,.16,lp=4500),1),(.3,K('metalLatch',.9,.08,lp=4000),.8)],lambda:[(0,K('metalClick',1.05,.15,lp=4500),.8),AGO('High',.14,.7),AGO('Low',.14,.5)])
R('puerta','Puertas y cofres','Se abre la puerta',-15,lambda:[(0,K('metalLatch',.95,.07,lp=4000),.6),(.05,K('doorOpen_2',1,1.1,lp=4500),.9)],lambda:[(0,K('doorOpen_1',1.15,.45,lp=4500),.7),GL('Up_Swl_mf_1',.06,.7,2**(1/12),.7,.15)])
# ---- lecciones: papel ----
R('leccion','Lecciones y examen','Empieza la lección',-16,lambda:[(0,K('bookOpen',1,.12),.9),(.06,K('bookFlip2',1,.32,lp=5500),.8)],lambda:[(0,K('bookFlip2',1.1,.25,lp=5500),.7)]+ch('kalimba','G4 A#4 D#4',.09,.25,.5,.12,.7))
R('parada','Lecciones y examen','Lección terminada en la torre',-16,lambda:[(0,K('footstep02',1.05,.14),.9),WB(1.0,.09,.6),WB(1.25,.16,.7)],lambda:[BONGO('H_Hit1',0,1,1),BONGO('H_Hit1',.09,1,1.19)])
R('casi','Lecciones y examen','No pasaste el examen',-16,lambda:ch('vibra','E5 C5 D5',.17,.3,.8,0,.85),lambda:[(0,K('bookClose',1,.15),.6)]+ch('kalimba','D#4 C#4 D#4',.16,.3,.7,.1,.8))
R('aprobado','Lecciones y examen','Aprobaste el examen',-12,lambda:[(0,K('v150/stamp',1,.14),1),(0,K('impactWood_medium_001',.85,.14),.7)]+ch('campana','C5+E5+G5',0,.7,1.4,.16,.75),lambda:[(0,K('v150/stamp',1.05,.14),.9)]+ch('xilo','G5 C6 E6 G6 _ C7',.07,.3,.7,.14,.75))
R('carrera','Lecciones y examen','Carrera completa',-11,
  lambda:[(0,K('v150/stamp',.95,.14),1),(0,K('impactWood_heavy_001',1,.15),.7),GL('Up_Med_mf_1',.04,.5,2**(1/12),.6,.12),(.55,K('handleCoins',.95,.7,lp=4500),.4),CF(.55,.5),SLEIGH(.6,.9,.25)]+ch('campana','C5 E5 G5+C5',.15,.7,1.4,.55,.7),
  lambda:ch('xilo','C6 C6 C6 _ G6 E6 G6 _ C6+E6+C7',.09,.3,.7,0,.75)+[CF(.7,.5),(.72,n('campana','C5',.8,1.6),.4)])
# ---- Yo: tela y cortinas ----
R('traje','Yo y ajustes','Te pones un traje',-16,lambda:[(0,K('cloth4',1,.32),1),(.18,K('handleSmallLeather',1,.16),.6),SLEIGH(.28,.5,.4)],lambda:[(0,K('cloth1',1.15,.3),.9),(.2,K('v150/pop-4',1.2,.08),.7)])
R('dia','Yo y ajustes','Modo día',-17,lambda:[(0,K('cloth4',1.3,.25),.7)]+ch('glock','C6 E6 G6',.07,.3,.6,.12,.6),lambda:[(0,K('cloth4',1.3,.25),.5)]+ch('arpac','C5 E5 G5 C6',.07,.4,.8,.1,.8))
R('noche','Yo y ajustes','Modo noche',-17,lambda:[(0,K('cloth3',.95,.38),.8)]+ch('vibra','G4 E4',.18,.35,.8,.15,.6),lambda:[(0,agua(0,1.0,False),.3)]+ch('kalimba','D#4 A#3 G3',.17,.35,.8,.05,.8))
R('premium','Yo y ajustes','Premium activo',-13,lambda:[SPK(0,1.4,.35),GL('Up_Swl_mf_1',.06,.8,2**(1/12),.6,.05)]+ch('arpac','C5+E5+A5',0,.7,1.4,.45,.6),lambda:[SLEIGH(0,1.0,.45)]+ch('campana','C5 E5 G#4+C5',.12,.6,1.3,.05,.75))
# ---- avisos ----
R('guarda','Avisos','Se guardó',-18,lambda:[(0,K('bookPlace3',1.05,.12),1),(.08,K('switch_002',1.2,.06),.4)],lambda:[(0,K('cardPlace1',1,.12),.8),(.06,n('kalimba','G4',.15,.35),.5)])
R('aviso','Avisos','Algo que conviene leer',-17,lambda:[(0,K('impactWood_light_002',.95,.07),1),(.15,K('impactWood_light_004',.9,.07),.95),THOCK(.4),THOCK(.4,.15)],lambda:[AGO('High',0,1),AGO('High',.16,.9)])
FAM=['uno','dos'];OUT='/home/claude/dist/'
def build(k,fm):
    grp,w,db,D=S[k];x=E.filt(mix(D[fm]()),7000);ix=np.where(abs(x)>abs(x).max()*.006)[0];x=x[max(0,ix[0]-20):ix[-1]+1];q=min(len(x)//4,int(.04*SR));x[-q:]*=np.linspace(1,0,q)**2
    x*=10**((db-loud(x))/20);cl=abs(x).max();x*=min(1,.97/cl)
    for d in (OUT+fm,OUT+'todo'):
        os.makedirs(d,exist_ok=True)
    t=tempfile.mktemp('.wav');sf.write(t,x,SR,subtype='PCM_16')
    for o in (f'{OUT}{fm}/{k}.m4a',f'{OUT}todo/{k}-{fm}.m4a'):subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-c:a','aac','-b:a','64k','-movflags','+faststart','-map_metadata','-1',o],check=True)
    os.remove(t);X=abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);return k,fm,round(len(x)/SR,2),round(cl,2),round(X[f>5000].sum()/X.sum(),2)
if __name__=='__main__':
    with ThreadPoolExecutor(2) as ex:r=list(ex.map(lambda a:build(*a),[(k,f) for k in S for f in FAM]))
    print('raros',[q for q in r if q[4]>.12 or q[3]>1.1 or q[2]>2.6 or q[2]<.02])
