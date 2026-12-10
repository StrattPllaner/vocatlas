# v103: fuera el naranja. La terracota pasa a azul océano y el área Ingenierías a laguna (turquesa), como pide DESIGN.md.
import re,os,glob,json
R=os.path.dirname(os.path.abspath(__file__))+'/../'
CAR={'E8603C':'1E9AAE','F2894F':'33B5C2','D8574A':'167C93','EBA45A':'4CC3BC','E0743F':'2687A0','C9653F':'1B6F84','F0A040':'5BC7D0','D9823A':'2AA3B8','E8875A':'3DB0A8','D96A5A':'4FBFD0','E07A5F':'E0708A','D98E3B':'D4A12E','C98B3C':'C9A43C','B4794F':'A88B45','C08A6A':'BFA05A'}
UI={'E8603C':'2F80ED','D1431A':'1F6FD9','AB2E03':'1554B0','B8452A':'1C5FC0','FF9A7E':'8DBBFF','FF7A5C':'6AA6F5','C2410C':'1C5FC0','FF8A66':'7AAEF7','9C3A22':'164C9C','C2432A':'1D62C6','A8521C':'1A58B4','86321D':'143F80','C8452B':'C23B5A','E0843F':'1E9AAE','E2683E':'1E9AAE',
 'FFF4F1':'EEF5FF','FEE3DB':'DBE9FE','FFC7B8':'B9D4FC','FFA28A':'8BB8F8','F67958':'5A9AF2','C24A2A':'1C64C8','8F3317':'174C96','5B1906':'10305E'}
def hexmap(s,M):
    return re.sub(r'#([0-9A-Fa-f]{6})\b',lambda m:'#'+M[m.group(1).upper()] if m.group(1).upper() in M else m.group(0),s)
def ui(s):
    s=hexmap(s,UI);return re.sub(r'232,\s*96,\s*60','47,128,237',s)
def car(s): return hexmap(s,CAR)
# datos de carreras
for f in [R+'datos/carreras-extra.json']:
    s=open(f).read();open(f,'w').write(car(s))
s=open(R+'src/iso-fix.js').read()
s=re.sub(r'\["(civil|mecatronica|aeroespacial|ambiental|industrial|mecanica|electrica|electronica|quimicaing|biomedica|gastronomia|finanzas|comext|politicas|trabajosocial)",[^\]]*\]',lambda m:car(m.group(0)),s)
s=re.sub(r'var PAL=\{.*?\};',lambda m:car(m.group(0)),s,flags=re.S)
open(R+'src/iso-fix.js','w').write(s)
s=open(R+'src/iso-bld3.js').read();open(R+'src/iso-bld3.js','w').write(s.replace('OR="#E8603C"','OR="#1E9AAE"'))
# interfaz
ART={'rumbo.js','skins.js','islas3.js','estructuras4.js','iso-lib.js','iso-gen.js','iso-env-old.js','iso-env.js','iso-bld.js','iso-bld2.js','iso-bld3.js','iso-map.js','iso-art.js','iso-fix.js','build.py','claridad.js'}
for f in glob.glob(R+'src/*.css')+glob.glob(R+'src/*.js'):
    if os.path.basename(f) in ART: continue
    s=open(f).read();t=ui(s)
    if t!=s: open(f,'w').write(t)
p=R+'index.html';s=open(p).read()
a=s.index('/*@iso-css*/');b=s.index('/*@iso-css-fin*/');c=s.index('/*@iso-js*/');d=s.index('/*@iso-js-fin*/')
def own(x):
    if 'var C=[' in x:
        i=x.index('var C=[');j=x.index('];',i)
        x=x[:i]+car(x[i:j])+x[j:]
    x=x.replace('ing:"#E2683E"','ing:"#1E9AAE"')
    return ui(x)
# las regiones inyectadas se regeneran con build.py
s=own(s[:a])+s[a:b]+own(s[b:c])+s[c:d]+own(s[d:])
open(p,'w').write(s)
print('ok')
