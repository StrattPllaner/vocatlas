# arma la app publicable a partir de src/ (se puede correr muchas veces):
#   src/pagina.html (marcado) + src/base.css + src/*.css  -> app/vocatlas.<huella>.css
#   src/app.js (núcleo) + src/*.js + datos/               -> app/vocatlas.<huella>.js
#   y escribe index.html, version.json y la lista de sw.js. Al final revisa el presupuesto de peso.
# index.html, app/ y version.json son GENERADOS: no se editan a mano.
import os
src=os.path.dirname(os.path.abspath(__file__))+'/'
ROOT=os.path.join(src,'..')+'/'
s=open(src+'app.js',encoding='utf-8').read()
import re,json
# cara de Rumbo: se toma tal cual de cara-rumbo.svg (un solo path, evenodd); se separa en sus subtrazos sin tocar su forma
cs=open(os.path.join(src,'..','cara-rumbo.svg')).read()
vb=re.search(r'viewBox="([^"]+)"',cs).group(1)
cd=re.search(r' d="([^"]+)"',cs).group(1)
subs=[x.strip() for x in re.split(r'(?=M)',cd) if x.strip()]
js='/* cara de Rumbo, copiada de cara-rumbo.svg por build.py; no se edita a mano */\nvar CARA={vb:'+json.dumps(vb)+',sub:'+json.dumps(subs)+'};\n'
# catálogo de contenido (datos/): estructura común, carreras con contenido, cifras y la lección de muestra de las dinámicas
import glob
D=os.path.join(src,'..','datos')+'/'
cat={'ip':json.load(open(D+'onet/ip.json')),'regla':json.load(open(D+'regla-intereses.json')),'est':json.load(open(D+'estructura.json')),'cif':json.load(open(D+'cifras.json')),'demo':json.load(open(D+'demo-dinamicas.json')),'guiones':{f[:-5]:json.load(open(D+'guiones/'+f)) for f in sorted(os.listdir(D+'guiones')) if f.endswith('.json')} if os.path.isdir(D+'guiones') else {},'voz':sorted(k for k in json.load(open(D+'../media/voz/indice.json')).keys() if not k.startswith('_')) if os.path.exists(D+'../media/voz/indice.json') else [],'cmp':json.load(open(D+'comparar.json')),'unisrc':'datos/universidades.json?v='+__import__('hashlib').sha1(open(D+'universidades.json','rb').read()).hexdigest()[:10],'car':{}}
# el texto de las lecciones no va dentro de la página: se descarga de datos/carreras/<id>.json al abrir una lección
# (con la huella del archivo en la dirección, para que una versión nueva no salga de la copia vieja)
import hashlib
for f in sorted(glob.glob(D+'carreras/*.json')):
    raw=open(f,'rb').read();c=json.loads(raw)
    for u in c['unidades']:
        for l in u['lecciones']:
            # qué clase de lección es, para mostrarlo en el temario (las tarjetas se descargan aparte)
            tp=[t['tipo'] for t in l.get('tarjetas',[])]
            l['k']='examen' if l.get('examen') else 'dato' if 'ficha' in tp else 'lee' if 'pregunta' in tp else 'chat' if 'chat' in tp else 'reto' if any(x in tp for x in ('bloques','patron','presupuesto','armar','componer','encuadre')) else 'voltear' if 'voltear' in tp else 'testi' if 'testimonio' in tp else 'dato' if 'rango' in tp else 'lee' if 'info' in tp else 'sobre' if tp and all(x in ('reflexion','escena','clave','interes','resumen','comparar','veredicto','dos_caminos') for x in tp) else 'juega'
            l.pop('tarjetas',None)
    c['src']='datos/carreras/'+c['id']+'.json?v='+hashlib.sha1(raw).hexdigest()[:10]
    cat['car'][c['id']]=c
# mapa de México para el pasaporte (Natural Earth, dominio público; ver DATOS.md)
# (solo lo usa «Tus lugares»: se descarga al abrir el pasaporte, no al abrir la app; aquí queda solo el nombre de cada país)
_geo={'m':json.load(open(D+'geo/mexico-estados.json')),'v':json.load(open(D+'geo/vecinos.json'))}  # v145: sin dibujitos (deco.json ya no se usa)
_gb=json.dumps(_geo,ensure_ascii=False,separators=(',',':')).encode()
open(D+'geo/mapa.json','wb').write(_gb)
cat['geosrc']='datos/geo/mapa.json?v='+hashlib.sha1(_gb).hexdigest()[:10]
cat['mxn']={k:{'n':v['n']} for k,v in _geo['v']['p'].items()}
cat['sym']=sorted(f[:-5] for f in os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','media','sym')) if f.endswith('.webp'))
import hashlib
_v3=hashlib.sha1(b''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','vendor','3d',f),'rb').read() for f in sorted(os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','vendor','3d'))) if f.endswith('.js'))).hexdigest()[:10]
js+='/* catálogo de contenido, copiado de datos/ por build.py; no se edita aquí */\nvar CAT='+json.dumps(cat,ensure_ascii=False,separators=(',',':'))+';\n'
js+=open(src+'rumbo.js').read().replace('/*@skins*/',open(src+'skins.js').read())+'\n'
js+=''.join(open(src+f).read()+'\n' for f in ['nav.js','nubes.js','imgfix.js','pausa.js','iso-lib.js','iso-gen.js','iso-env-old.js','iso-env.js','iso-bld.js','iso-bld2.js','iso-bld3.js','estructuras4.js','iso-map.js','iso-fix.js','islas3.js','simbolos.js','iso-art.js','rumbo-page.js','leccion.js','torre.js','ruta.js','intereses.js','comparar.js','sprite.js','amb.js','mine.js','escuelas.js','sueldo.js','puertas.js','apuntes.js','claridad.js','voz.js','habla.js','explica.js','perfil.js','globo.js','pasaporte.js','preguntas.js'])
# Familia: la configuración de Firebase vive en familia/config.json (la comparte el panel de tutores)
_fc=json.load(open(os.path.join(src,'..','familia','config.json')))
# «loginActivo»: false = la app abre sin pedir cuenta (el código va, pero apagado)
_cfg={k:_fc.get(k,'') for k in ('apiKey','projectId','authDomain','appId')} if _fc.get('loginActivo') else {k:'' for k in ('apiKey','projectId','authDomain','appId')}
js+=open(src+'cuenta.js').read().replace('var CTA_CFG={apiKey:"",projectId:"",authDomain:"",appId:""};','var CTA_CFG='+json.dumps(_cfg)+';')+'\n'
js+=open(src+'familia.js').read()+'\n'
css=open(src+'iso.css').read()+open(src+'mine.css').read()+open(src+'perfil.css').read()+open(src+'ruta.css').read()+open(src+'intereses.css').read()+open(src+'comparar.css').read()+open(src+'ancho.css').read()+open(src+'simbolos.css').read()+open(src+'sueldo.css').read()+open(src+'puertas.css').read()+open(src+'ventanas.css').read()+open(src+'pasaporte.css').read()+open(src+'explica.css').read()+open(src+'familia.css').read()+open(src+'cuenta.css').read()+open(src+'nav.css').read()+open(src+'nubes.css').read()+open(src+'probar.css').read()+open(src+'vitrina.css').read()+open(src+'preguntas.css').read()
def put(s,a,b,body):
    i=s.index(a);j=s.index(b,i)+len(b);return s[:i]+a+'\n'+body+b+s[j:]
css=open(src+'base.css',encoding='utf-8').read()+'/*@iso-css*/\n'+css+'/*@iso-css-fin*/\n'
# carreras nuevas (datos/carreras-extra.json): se suman a la lista C de la app
ex=[{k:x[k] for k in ('id','name','area','sub','color','tags','desc','q','o','r')} for x in json.load(open(D+'carreras-extra.json'))]
s=put(s,'/*@extra*/','/*@extra-fin*/','C=C.concat('+json.dumps(ex,ensure_ascii=False,separators=(',',':'))+');\n')
js=js.replace('__V3D__',_v3)
# v180: el código va en app/, así que los módulos 3D (import dinámico, relativo al archivo) se piden un nivel arriba
js=js.replace('import("./vendor/3d/','import("../vendor/3d/')
s=put(s,'/*@iso-js*/','/*@iso-js-fin*/',js)

# ---------- archivos publicables con huella en el nombre (se guardan para siempre en el celular) ----------
import gzip
H=lambda b:hashlib.sha1(b).hexdigest()[:10]
pag=open(src+'pagina.html',encoding='utf-8').read()
# sonidos: cuántas versiones tiene cada uno (media/sfx/variantes.json, lo escribe tools/sonidos-variedad.py) y una huella de
# los archivos, para que la versión cambie (y el celular baje los nuevos) aunque solo cambien los sonidos
SFXD=ROOT+'media/sfx/';SFXF=sorted(f for f in os.listdir(SFXD) if f.endswith('.m4a'))
SFXN=json.load(open(SFXD+'variantes.json')) if os.path.exists(SFXD+'variantes.json') else {}
s=s.replace('{/*@sfxn*/}',json.dumps(SFXN,separators=(',',':')))
sfxh=H(b''.join(open(SFXD+f,'rb').read() for f in SFXF))
APPV=H((pag+css+s+sfxh).encode())
s=s.replace('"__APPV__"','"'+APPV+'"')
cssb=css.encode();jsb=s.encode()
jsn='app/vocatlas.'+H(jsb)+'.js'
os.makedirs(ROOT+'app',exist_ok=True)
for f in os.listdir(ROOT+'app'):
    if f.startswith('vocatlas.') and 'app/'+f!=jsn:os.remove(ROOT+'app/'+f)
open(ROOT+jsn,'wb').write(jsb)
# los estilos van dentro de la página: llegan con el primer paquete y la pantalla de carga se pinta sin esperar otro archivo
# (medido: como archivo aparte, en red lenta la carga salía 0.6 s después). El código, aparte y con huella.
html=pag.replace('<!--@css-->','<style>\n'+css+'</style>').replace('<!--@js-->','<script src="'+jsn+'"></script>')
open(ROOT+'index.html','w',encoding='utf-8').write(html)
open(ROOT+'version.json','w').write(json.dumps({'v':APPV})+'\n')
# service worker: nombre de caché por versión y lista de archivos de la app
sw=open(ROOT+'sw.js',encoding='utf-8').read()
sw=re.sub(r'var V = "[^"]*";','var V = "vocatlas-'+APPV+'";',sw)
sw=re.sub(r'var APP = \[[^\]]*\];','var APP = '+json.dumps([jsn])+';',sw)
sw=re.sub(r'var SFX = \[[^\]]*\];','var SFX = '+json.dumps(['media/sfx/'+f for f in SFXF])+';',sw)
open(ROOT+'sw.js','w',encoding='utf-8').write(sw)

# ---------- presupuesto de peso (comprimido con gzip, como lo manda GitHub Pages) ----------
# aviso = hay que ponerle atención; tope = el build falla. Ver docs/RENDIMIENTO.md
PRES=[('index.html (marcado y estilos)',html.encode(),145,155),(jsn,jsb,525,560)]
gz=lambda b:len(gzip.compress(b,9))/1024
mal=False;tot=0
print('peso comprimido (KB)        actual  aviso  tope')
for n,b,av,tp in PRES:
    k=gz(b);tot+=k;flag='  ← PASA DEL TOPE' if k>tp else '  ← aviso' if k>av else ''
    if k>tp:mal=True
    print('  %-26s %6.0f %6d %5d%s'%(n if not n.startswith('app/') else n.split('.')[0]+'.'+n.split('.')[-1],k,av,tp,flag))
print('  %-26s %6.0f'%('primera carga (total)',tot))
# contenido por carrera: se baja al abrir la carrera; ninguna debe tardar en abrir
for f in sorted(glob.glob(D+'carreras/*.json')):
    k=gz(open(f,'rb').read())
    if k>60:print('  carrera %s pesa %.0f KB (tope 60)'%(os.path.basename(f),k));mal=True
print('versión',APPV)
if mal:raise SystemExit('el presupuesto de peso no se cumple (ver arriba)')
