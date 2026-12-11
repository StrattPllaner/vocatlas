# Sonidos de Vocatlas a partir de grabaciones reales CC0 de Kenney (www.kenney.nl):
# Interface Sounds, Impact Sounds, RPG Audio y Music Jingles (pizzicato). Dominio público (CC0 1.0).
# Uso: python sonidos-kenney.py <carpeta con los .ogg de los paquetes> <carpeta de salida wav>
# Luego: afconvert -f m4af -d aac -b 96000 x.wav x.m4a  (lo hace este mismo script si está afconvert)
# Antes los sonidos se sintetizaban (tools/sonidos.py); sonaban a campanitas de computadora.
import soundfile as sf, numpy as np, sys, os, glob, subprocess, shutil
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); SR = 44100
def load(name, rate=1.0):
    f = glob.glob(os.path.join(SRC, '**', name), recursive=True)[0]
    d, r = sf.read(f); d = d.mean(1) if d.ndim > 1 else d
    if r != SR or rate != 1.0:  # remuestreo simple; rate>1 sube el tono
        n = int(len(d) * SR / r / rate); d = np.interp(np.linspace(0, len(d) - 1, n), np.arange(len(d)), d)
    return d
def trim(x, mx=None, fade=.03):
    th = np.abs(x).max() * .01; i = np.where(np.abs(x) > th)[0]; x = x[max(0, i[0] - 40):i[-1] + 1]
    if mx: x = x[:int(mx * SR)]
    fo = min(len(x) // 3, int(fade * SR)); x = x.copy(); x[-fo:] *= np.linspace(1, 0, fo) ** 2
    return x
def mix(*parts):
    L = max(int(at * SR) + len(x) for at, x, g in parts); y = np.zeros(L)
    for at, x, g in parts: i = int(at * SR); y[i:i + len(x)] += g * x
    return y
def save(k, x, peak=.89):
    x = x / np.abs(x).max() * peak; w = os.path.join(OUT, k + '.wav'); sf.write(w, x, SR, subtype='PCM_16')
    if shutil.which('afconvert'): subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '96000', w, os.path.join(OUT, k + '.m4a')], check=True)
    print(k, round(len(x) / SR, 2))
save('tap', trim(load('impactWood_light_002.ogg', 1.25), .16))        # toque de madera
save('tab', trim(load('impactWood_light_004.ogg', 1.1), .18))         # pestaña: madera un poco más grave
save('toggle', trim(load('metalLatch.ogg'), .22))                      # pestillo de metal
save('tick', trim(load('tick_002.ogg'), .05, .005))                    # rueda de números
save('pop', trim(load('pluck_002.ogg'), .2))                           # pellizco
save('coin', trim(load('handleCoins2.ogg'), .34))                      # monedas de verdad
save('ok', trim(load('jingles_PIZZI08.ogg'), .57, .08))                # dos notas de cuerda que suben
save('no', trim(load('jingles_PIZZI09.ogg'), .57, .08))                # dos notas que bajan
save('err', trim(load('impactSoft_medium_001.ogg'), .18))              # golpe suave
save('win', trim(load('jingles_PIZZI02.ogg'), 1.0, .12))               # escala de cuerdas hacia arriba
save('up', trim(load('jingles_PIZZI16.ogg'), .46, .1))                 # salto hacia arriba
save('shine', trim(load('impactGlass_light_002.ogg', 1.2), .2))        # choque de cristal
save('swipe', trim(load('cloth4.ogg'), .36))                           # tela
save('whoosh', trim(load('cloth1.ogg'), .6, .1))                       # tela larga, como aire
save('stamp', trim(mix((0, trim(load('impactPlank_medium_001.ogg'), .3), .9), (.004, trim(load('bookPlace1.ogg'), .28), .8)), .34))  # sello: tabla + papel
save('book', trim(mix((0, trim(load('bookOpen.ogg')), 1), (.12, trim(load('bookFlip3.ogg')), .7)), .45))  # libro que se abre
