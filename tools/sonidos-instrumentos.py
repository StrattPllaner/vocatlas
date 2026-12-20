# v154: un sonido fijo por tipo de botón o acción, hecho con instrumentos grabados de verdad.
# La v150 tocaba al azar varias versiones de cada sonido, sacadas de paquetes de efectos de videojuego, y sonaban robóticas.
# Ahora cada tipo de control suena igual siempre que se toca, y distinto de los demás. Así se aprende qué hace cada cosa
# con solo oírla.
#   Instrumentos: marimba, xilófono, vibráfono y crótalos de la University of Iowa Electronic Music Studios
#   (Musical Instrument Samples, uso libre «without restriction»: theremin.music.uiowa.edu/MIS.html).
#   Papel, burbuja y libro: grabaciones CC0 de OpenGameArt (las mismas de la v150).
# Los melódicos se arman con notas reales: un acorde que sube para «bien», uno menor que baja para «no», etc.
# Uso: python3 tools/sonidos-instrumentos.py <notas .npy de Iowa> <wav de OpenGameArt> media/sfx
#   (las notas salen de partir las escalas de Iowa nota por nota, midiendo la afinación de cada golpe)
import numpy as np, struct, sys, os, subprocess, glob, json
NOT, WAV, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; SR = 44100
M, MR, X, V, CR = 'Marimba.yarn.mf', 'Marimba.rubber.mf', 'xylophone.rosewood.mf', 'Vibraphone.dampen.mf', 'crotale'
def n(inst, note): return np.load(os.path.join(NOT, f'{inst}.{note}.npy')).astype(float)
def wav(name):
    p = [f for f in glob.glob(os.path.join(WAV, '*.wav')) if os.path.basename(f).rsplit('__', 1)[-1] == name + '.wav'][0]
    b = open(p, 'rb').read(); i = 12
    while i < len(b):
        cid = b[i:i+4]; m = struct.unpack('<I', b[i+4:i+8])[0]
        if cid == b'data': return np.frombuffer(b[i+8:i+8+m], np.int16).astype(float) / 32768
        i += 8 + m + (m & 1)
def start(x):  # desde el golpe
    i = np.argmax(np.abs(x) > np.abs(x).max() * .05); return x[max(0, i - 40):]
def dec(x, tau, ln):  # recorta la nota con una caída natural (exponencial) para que no se quede sonando
    x = start(x)[:int(ln * SR)]; t = np.arange(len(x)) / SR; e = np.exp(-t / tau)
    fo = min(len(x), int(.02 * SR)); e[-fo:] *= np.linspace(1, 0, fo); return x * e
def mix(parts, ln):  # [(segundos, señal, volumen)]
    y = np.zeros(int(ln * SR))
    for at, s, g in parts:
        a = int(at * SR); s = s[:len(y) - a]; y[a:a + len(s)] += s * g
    return y
def soften(x, f0=7000, f1=11000):
    X_ = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.clip((f1 - f) / (f1 - f0), 0, 1); g = np.where(f < f0, 1, .25 + .75 * g ** 2); return np.fft.irfft(X_ * g, len(x))
def hp(x, fc=90):
    X_ = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X_ * np.clip(f / fc, 0, 1) ** 2, len(x))
def trim(x):
    th = np.abs(x).max() * .01; i = np.where(np.abs(x) > th)[0]; x = x[max(0, i[0] - 30):i[-1] + 1].copy()
    fo = max(16, min(len(x) // 4, int(.03 * SR))); x[-fo:] *= np.linspace(1, 0, fo) ** 2; return x
def loud(x):
    k = int(.08 * SR); e = np.convolve(x ** 2, np.ones(k) / k, 'valid') if len(x) > k else [np.mean(x ** 2)]
    return 10 * np.log10(max(e) + 1e-12)
def arp(inst, notes, gap, tau, ln, last=1.0):
    return mix([(i * gap, dec(n(inst, q), tau, ln), (last if i == len(notes) - 1 else .85)) for i, q in enumerate(notes)], ln + gap * len(notes))
S = {
 # botones
 'tap':    (-19, dec(n(MR, 'A5'), .045, .14)),                                  # botón común: un toquecito de madera
 'tab':    (-18, dec(n(M, 'D5'), .08, .22)),                                    # pestañas de la barra: madera más grave
 'go':     (-16, arp(M, ['G5', 'D6'], .065, .12, .35)),                         # avanzar / empezar: dos notas que suben
 'back':   (-17, arp(M, ['D5', 'G4'], .07, .1, .32)),                           # cerrar / volver: dos notas que bajan
 'sel':    (-17, dec(n(V, 'A5'), .16, .32)),                                    # elegir una opción: vibráfono
 'open':   (-18, mix([(0, dec(n(V, 'E5'), .14, .3), .8), (0, dec(n(V, 'B5'), .14, .3), .6)], .3)),  # abrir una carta
 'toggle': (-17, dec(n(X, 'E6'), .05, .15)),                                    # interruptor que se prende
 'off':    (-18, dec(n(X, 'A5'), .05, .15)),                                    # … y que se apaga
 'tick':   (-21, dec(n(X, 'C6'), .025, .07)),
 'drag':   (-20, dec(n(MR, 'E5'), .02, .06)),                                   # barras de rango (la app le sube el tono)
 'note':   (-16, dec(n(V, 'D5'), .3, .5)),
 # resultados
 'ok':     (-13, arp(M, ['C5', 'E5', 'G5'], .06, .25, .6)),                     # bien: acorde mayor que sube
 'no':     (-15, arp(M, ['Eb4', 'C4'], .11, .2, .5)),                           # no: dos notas graves que bajan
 'err':    (-16, mix([(0, dec(n(M, 'C4'), .2, .45), .8), (0, dec(n(M, 'Db4'), .2, .45), .7)], .45)),  # error: dos notas que chocan
 'coin':   (-17, soften(dec(n(CR, 'G6'), .3, .7), 5000, 9000)),                 # puntos: campanita de crótalo
 'win':    (-11, mix([(i * .08, dec(n(M, q), .4, 1.0), .85) for i, q in enumerate(['C5', 'E5', 'G5', 'C6', 'E6'])] +
                     [(.32, soften(dec(n(CR, 'G6'), .5, 1.0), 5000, 9000), .35)], 1.45)),   # festejo
 'up':     (-12, arp(X, ['G5', 'A5', 'B5', 'D6', 'G6'], .05, .3, .6)),          # subir de nivel: escalita de xilófono
 # grabaciones de papel, burbuja y libro
 'pop':    (-17, wav('pop3')),
 'swipe':  (-20, wav('book_flip.5')[:int(.35 * SR)]),
 'stamp':  (-13, wav('bookPlace1')[:int(.25 * SR)]),
}
for f in glob.glob(os.path.join(OUT, '*-[0-9].m4a')): os.remove(f)   # las versiones al azar de la v150
for k, (db, x) in S.items():
    x = trim(hp(soften(x))); x *= 10 ** ((db - loud(x)) / 20)
    if np.abs(x).max() > .97: x *= .97 / np.abs(x).max()
    tmp = os.path.join(OUT, k + '.tmp.wav'); pcm = (x * 32767).astype('<i2').tobytes()
    open(tmp, 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(pcm)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16) + b'data' + struct.pack('<I', len(pcm)) + pcm)
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '96000', tmp, os.path.join(OUT, k + '.m4a')], check=True); os.remove(tmp)
    print(k, f'{len(x) / SR:.2f}s')
json.dump({}, open(os.path.join(OUT, 'variantes.json'), 'w'))
