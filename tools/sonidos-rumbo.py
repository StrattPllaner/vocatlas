# v148: sonidos propios de Vocatlas, hechos desde cero (nada de paquetes que usan miles de apps).
# La familia: «la mochila de Rumbo». Una kalimba (lengüeta de metal sobre caja de madera), clics de latón como el bisel de una
# brújula, burbujas de agua y papel. Todo en Do mayor pentatónica, así cualquier par de sonidos combina.
# No son tonos puros (eso sonaba «a computadora»): cada uno se arma con un modelo físico:
#   · kalimba: parciales de una lengüeta empotrada (1 : 6.27 : 17.55), golpe del pulgar, leve caída de tono al ataque y la
#     resonancia de la caja;
#   · latón: parciales de una placa libre (1 : 2.76 : 5.40 : 8.93) que se apagan en milésimas, con un chasquido de ruido;
#   · burbuja: modelo de Minnaert (el tono sube mientras la burbuja se cierra);
#   · papel y aire: ruido filtrado con un filtro que se mueve.
# Al final todos pasan por un cuarto pequeño (reverberación cortita) para que suenen en un mismo lugar.
# Se conservan tal cual book (abrir el pasaporte), whoosh (el armario) y shine (los trofeos): son los de «Yo».
# Uso: python3 tools/sonidos-rumbo.py media/sfx
import numpy as np, struct, sys, os, subprocess, shutil
SR = 44100; OUT = sys.argv[1]; R = np.random.default_rng(148)
N = {'C5': 523.25, 'D5': 587.33, 'E5': 659.26, 'G5': 783.99, 'A5': 880.0, 'C6': 1046.5, 'D6': 1174.66, 'E6': 1318.5,
     'G6': 1567.98, 'A6': 1760.0, 'C7': 2093.0, 'E7': 2637.0}
def T(d): return np.arange(int(SR * d)) / SR
def env(t, a, dec): return np.minimum(1, t / max(a, 1e-5)) * np.exp(-t / dec)
def onepole(x, fc, hi=False):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return x - y if hi else y
def bp(x, f, q):  # pasa banda (biquad) con frecuencia que puede moverse (f escalar o arreglo)
    f = np.broadcast_to(np.asarray(f, float), x.shape); y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        w = 2 * np.pi * f[i] / SR; al = np.sin(w) / (2 * q); c = np.cos(w); a0 = 1 + al
        b0, b2, a1, a2 = al / a0, -al / a0, -2 * c / a0, (1 - al) / a0
        v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2; x2, x1 = x1, x[i]; y2, y1 = y1, v; y[i] = v
    return y
def noise(n): return R.standard_normal(n)
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n - len(x)))])
def mix(*parts):
    L = max(int(a * SR) + len(x) for a, x, g in parts); y = np.zeros(L)
    for a, x, g in parts: i = int(a * SR); y[i:i + len(x)] += g * x
    return y

# ---------- piezas ----------
def kalimba(f, d=.5, bright=1.0, dec=None):
    t = T(d); dec = dec or .42 * (700 / f) ** .3
    glide = 1 + .004 * np.exp(-t / .012)                       # la lengüeta arranca un pelín aguda y se asienta
    ph = 2 * np.pi * f * np.cumsum(glide) / SR
    x = np.sin(ph) * env(t, .0015, dec)
    x += .22 * bright * np.sin(6.27 * ph + .7) * env(t, .0008, dec * .11)
    x += .06 * bright * np.sin(17.55 * ph + 1.9) * env(t, .0005, dec * .03)
    x += .10 * np.sin(2 * ph + .3) * env(t, .003, dec * .35)     # la caja de madera refuerza la octava
    thumb = onepole(noise(len(t)), 1800) * env(t, .0004, .0035) * .9   # el pulgar contra la lengüeta
    box = bp(noise(len(t)) * env(t, .0005, .006), 420, 3) * 2.2        # «toc» hueco de la caja
    return x + thumb + box
def brass(f=2600, d=.05, dec=.012, ring=1.0):
    t = T(d); x = np.zeros_like(t)
    for r, a, k in [(1, 1, 1), (2.76, .55, .55), (5.40, .3, .3), (8.93, .14, .18)]:
        x += a * np.sin(2 * np.pi * f * r * t + R.uniform(0, 6.28)) * env(t, .0002, dec * k * ring)
    snap = onepole(noise(len(t)), 6000, hi=False) * env(t, .0001, .0012)
    return x + .8 * snap
def bubble(f0=700, rise=4.0, d=.09, dec=.03):
    t = T(d); f = f0 * (1 + rise * t)                          # Minnaert: sube mientras se cierra
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, .0015, dec)
def paper(d=.12, f0=2500, f1=5200, q=1.1, dec=.04):
    t = T(d); fc = f0 + (f1 - f0) * (t / d)
    grain = noise(len(t)) * (1 + 1.6 * (R.random(len(t)) < .02))    # fibras que crujen
    return bp(grain, fc, q) * env(t, .002, dec)
def air(d=.24, f0=700, f1=3400, q=.9):
    t = T(d); u = t / d; fc = f0 + (f1 - f0) * np.sin(np.pi * u * .5) ** 2
    return bp(noise(len(t)), fc, q) * np.sin(np.pi * u) ** 1.6
def thump(f=170, d=.12, dec=.035):
    t = T(d); fr = f * (1 + .6 * np.exp(-t / .01))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(t, .001, dec)

# ---------- cuarto pequeño (respuesta al impulso sintética de 90 ms) ----------
IRt = T(.09); IR = noise(len(IRt)) * np.exp(-IRt / .022); IR = onepole(IR, 5200); IR[0] = 0; IR /= np.abs(IR).sum() / 1.6
def room(x, wet=.16): y = np.convolve(x, IR)[:len(x) + len(IR) // 2]; return pad(x, len(y)) + wet * y

# volumen: la energía de sus 80 ms más fuertes se iguala a la del sonido que reemplaza (así ninguno brinca de volumen)
LOUD = {'tap': -17.9, 'tab': -18.3, 'toggle': -14, 'tick': -16.5, 'pop': -16.5, 'coin': -14.5, 'ok': -10.4, 'win': -9.9, 'up': -10,
        'swipe': -19.4, 'no': -11, 'err': -14, 'stamp': -12.7, 'note': -13.5, 'drag': -15.6}
def loud(x):
    n = int(.08 * SR); e = np.convolve(x ** 2, np.ones(n) / n, 'valid') if len(x) > n else [np.mean(x ** 2)]
    return 10 * np.log10(max(e) + 1e-12)
def save(k, x, peak=.85, hp=120, wet=.16, tail=.012):
    x = room(onepole(x, hp, hi=True), wet)
    th = np.abs(x).max() * .002; i = np.where(np.abs(x) > th)[0]; x = x[max(0, i[0] - 8):i[-1] + 1]
    fo = min(len(x) // 3, int(tail * SR)); x[-fo:] *= np.linspace(1, 0, fo) ** 2
    x = x / np.abs(x).max() * peak
    if k in LOUD: x *= min(10 ** ((LOUD[k] - loud(x)) / 20), .97 / np.abs(x).max())
    d = (x * 32767).astype(np.int16).tobytes()
    w = os.path.join(OUT, k + '.wav')
    open(w, 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16) + b'data' + struct.pack('<I', len(d)) + d)
    if shutil.which('afconvert'): subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '96000', w, os.path.join(OUT, k + '.m4a')], check=True); os.remove(w)
    print(k, round(len(x) / SR, 3), 's')

K = lambda n, **o: kalimba(N[n], **o)
# toque de botón: clic de latón chiquito con un pellizco de kalimba aguda, muy corto
save('tap', mix((0, brass(3100, .04, .007), .55), (.002, K('E7', d=.07, dec=.03, bright=.6), .35)), wet=.1)
# pestañas: hoja que pasa + nota suave
save('tab', mix((0, paper(.07, 3000, 5600, dec=.02), .45), (.006, K('G6', d=.12, dec=.045, bright=.5), .55)), wet=.12)
# interruptor: pestillo de latón en dos tiempos (abre y asienta)
save('toggle', mix((0, brass(2300, .03, .006), .7), (.034, brass(3300, .035, .008), .5)), wet=.1)
# rueda de números: muesca seca
save('tick', brass(3800, .025, .004, ring=.8), wet=.06, tail=.004)
# algo aparece: burbuja de agua
save('pop', mix((0, bubble(920, 4.2, .085, .026), 1), (.004, K('C7', d=.06, dec=.02, bright=.3), .18)), wet=.14)
# moneda: dos campanadas de kalimba aguda, la segunda más brillante
save('coin', mix((0, K('G6', d=.28, dec=.09, bright=1.4), .8), (.055, K('C7', d=.34, dec=.12, bright=1.6), .75)), wet=.18)
# bien: dos notas que suben (Mi → La) con su caja de madera
save('ok', mix((0, K('E6', d=.32, dec=.11), .85), (.07, K('A6', d=.38, dec=.14), .8)), wet=.2, tail=.04)
# festejo: arpegio Do-Mi-Sol-Do y una chispa de latón arriba
save('win', mix((0, K('C6', d=.5, dec=.16), .7), (.075, K('E6', d=.5, dec=.16), .7), (.15, K('G6', d=.55, dec=.18), .72),
                (.225, K('C7', d=.75, dec=.26, bright=1.3), .8), (.23, brass(5200, .2, .05, ring=2.2), .12)), wet=.24, tail=.12)
# sube de nivel: tres notas rápidas hacia arriba
save('up', mix((0, K('A5', d=.2, dec=.07), .7), (.045, K('C6', d=.22, dec=.08), .72), (.09, K('E6', d=.32, dec=.12), .8)), wet=.2, tail=.05)
# deslizar: aire que pasa con un roce de papel
save('swipe', mix((0, air(.2, 800, 3600), .9), (.02, paper(.12, 2600, 4200, dec=.05), .25)), wet=.12, tail=.04)
# no: dos notas que bajan, apagadas con el dedo (no regaña)
save('no', mix((0, K('E6', d=.12, dec=.04, bright=.5), .8), (.085, K('C6', d=.16, dec=.05, bright=.4), .75)), wet=.14, tail=.03)
# error: dos toquecitos huecos de caja de madera
_box = lambda: bp(noise(int(.05 * SR)) * env(T(.05), .0005, .009), 560, 4) * 3 + .3 * brass(1500, .05, .006)
save('err', mix((0, _box(), .9), (.075, _box(), .7)), wet=.12)
# sello: golpe de goma sobre papel (con cuerpo, sin retumbar)
save('stamp', mix((0, thump(160, .12, .03), 1), (0, paper(.05, 1500, 2600, q=.8, dec=.012), .55), (.003, brass(1900, .03, .005), .18)), hp=70, wet=.12)
# nota para escalas (la app cambia su tono)
save('note', K('C6', d=.3, dec=.1), wet=.16, tail=.04)
# muesca al arrastrar un control (la app cambia su tono)
save('drag', brass(3400, .02, .0035, ring=.7), wet=.05, tail=.003)
