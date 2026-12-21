# v155: los momentos que todavía tomaban prestado el sonido de otro. Hasta la v154, «ok» (respuesta correcta) sonaba también al abrir
# una puerta, abrir un cofre, ponerse un traje, terminar una carrera…, y agregar o quitar carreras no sonaba. Ahora «ok» significa
# solo «acertaste» y cada momento tiene su propio sonido. No toca ninguno de los sonidos que ya existían.
#   Grabaciones: Versilian Community Sample Library (VCSL), CC0 1.0 (dominio público): github.com/sgossner/VCSL
#   Marimba, vibráfono, glockenspiel, campanas de mano, arpa, kalimba, tambor de madera, caja china, claves, sonaja,
#   cortina de campanitas y tambor de mar. Nada sintetizado. Todo en Do mayor, para que combine con la v154.
# Uso: python3 tools/sonidos-momentos.py <carpeta de VCSL> media/sfx   (necesita numpy, soundfile y ffmpeg)
import numpy as np, soundfile as sf, sys, os, subprocess, glob, tempfile
SRC, OUT = sys.argv[1], sys.argv[2]; SR = 44100
ST = os.path.join(SRC, 'Idiophones', 'Struck Idiophones')
NM = dict(zip(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], range(12)))
def hz(s): return 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
# afinación medida de cada grabación (los nombres de los archivos no siempre dicen la octava real)
BANK = {
 'marimba': (ST + '/Marimba/Marimba_hit_Outrigger_%s_med_01.wav', {'G2': 195.8, 'B2': 247.3, 'F3': 349.2, 'C4': 524.5, 'G4': 782.9, 'B4': 987.8, 'F5': 1395.1, 'C6': 2093.4}),
 'vibra': (ST + '/Vibraphone/Soft Mallets/Vibes_soft_%s_v2_rr1_Main.wav', {'C3': 261.6, 'E3': 329.6, 'G3': 392.0, 'B3': 493.9, 'D4': 587.3, 'F4': 698.5, 'A4': 880.0, 'C5': 1046.4, 'E5': 1318.6}),
 'glock': (ST + '/Glockenspiel/glock_medium_%s_01.wav', {'G4': 787.6, 'C5': 1053.6, 'G5': 1578.8, 'C6': 2111.8}),
 'campana': (ST + '/Hand Chimes/sus_%s_r01_main.wav', {'C4': 523.5, 'E4': 660.3, 'G#4': 831.9, 'C5': 1047.2, 'E5': 1321.4}),
 'arpa': (os.path.join(SRC, 'Chordophones/Composite Chordophones/Concert Harp/KSHarp_%s_mf1.wav'), {'F4': 349.1, 'A4': 437.7, 'C5': 519.7, 'E5': 654.9, 'G5': 781.6, 'B5': 983.1, 'D6': 1169.4, 'F6': 1392.3}),
 'kalimba': (os.path.join(SRC, 'Idiophones/Plucked Idiophones/Kalimba, Tanzania/MBira3_pluck_Main_%s.wav'), {'G3_k6_50_100_rr2': 395.7, 'A#3_k18_50_100_rr2': 480.5, 'C#4_k5_50_100_rr2': 557.4, 'D#4_k20_50_100_rr2': 626.8, 'G4_k22_50_100_rr2': 799.1, 'A#4_k2_50_100_rr2': 958.6}),
}
def rd(p):
    x, r = sf.read(p); x = x.mean(1) if x.ndim > 1 else x
    if r != SR: x = np.interp(np.arange(int(len(x) * SR / r)) * r / SR, np.arange(len(x)), x)
    i = np.argmax(np.abs(x) > np.abs(x).max() * .05); return x[max(0, i - 40):]            # desde el golpe
def rate(x, k): return np.interp(np.arange(int(len(x) / k)) * k, np.arange(len(x)), x)
def dec(x, tau, ln):  # recorta con una caída natural para que no se quede sonando
    x = x[:int(ln * SR)].copy(); t = np.arange(len(x)) / SR; e = np.exp(-t / tau); fo = min(len(x), int(.03 * SR)); e[-fo:] *= np.linspace(1, 0, fo); return x * e
def n(inst, note, tau, ln):  # una nota: la grabación más cercana, llevada a la altura exacta y a volumen parejo
    pat, tab = BANK[inst]; f = hz(note); k = min(tab, key=lambda q: abs(np.log2(f / tab[q])))
    x = rate(rd(pat % k), f / tab[k]); x = dec(x, tau, ln); return x / np.abs(x).max()
def hit(p, k=1.0, tau=.1, ln=.3): x = dec(rate(rd(os.path.join(ST, p)), k), tau, ln); return x / np.abs(x).max()
def cut(p, a, ln, fi, fo):  # un pedazo de una textura larga (mar, campanitas), con entrada y salida suaves
    x, r = sf.read(p); x = (x.mean(1) if x.ndim > 1 else x)[int(a * r):int((a + ln) * r)].copy(); q = int(fi * r); x[:q] *= np.linspace(0, 1, q) ** 2; q = int(fo * r); x[-q:] *= np.linspace(1, 0, q) ** 2
    return x / np.abs(x).max()
def mix(*parts):  # (segundos, señal, volumen)
    y = np.zeros(max(int(a * SR) + len(s) for a, s, g in parts))
    for a, s, g in parts: i = int(a * SR); y[i:i + len(s)] += s * g
    return y
def seq(inst, notes, gap, tau, ln, at=0, g=1.0, last=None):
    return [(at + i * gap, n(inst, q, (last or tau) if i == len(notes) - 1 else tau, ln), g) for i, q in enumerate(notes)]
def filt(x):  # fuera lo muy grave y lo que lastima arriba de 7 kHz (igual que la v154)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.clip((11000 - f) / 4000, 0, 1); g = np.where(f < 7000, 1, .25 + .75 * g ** 2)
    return np.fft.irfft(X * g * np.clip(f / 90, 0, 1) ** 2, len(x))
def loud(x):
    k = int(.08 * SR); e = np.convolve(x ** 2, np.ones(k) / k, 'valid') if len(x) > k else [np.mean(x ** 2)]; return 10 * np.log10(max(e) + 1e-12)
OCEAN = os.path.join(SRC, 'Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_2_Mid.wav')
CORT = ST + '/Mark Trees/Legacy/windchimes_fastAsc1.wav'
LOG, WOOD, SON = 'Slit Drum/LogDrum%s_MedM_v3_rr1_Sum.wav', 'Woodblock/wood_click_f_rr1.wav', 'Shaker, Small/Mid_ShakerHighFaster_%s_rr1.wav'
# clave: (volumen en dB, kbps, señal)
S = {
 # mapa
 'isla':    (-16, 64, mix(*seq('kalimba', ['C5', 'E5', 'G5', 'C6'], .085, .3, .7, last=.4), (0, cut(OCEAN, 4, .95, .05, .6), .13))),   # sale del mar
 'hunde':   (-18, 64, mix(*seq('marimba', ['G4', 'E4', 'C4'], .12, .16, .45), (0, cut(OCEAN, 9, .85, .05, .6), .12))),                # se hunde
 # puertas, llave y cofre
 'candado': (-18, 64, mix((0, hit(WOOD, .42, .05, .16), 1), (.13, hit(WOOD, .38, .06, .2), .9))),                                     # toc-toc: cerrada
 'llave':   (-16, 64, mix((0, hit('Claves/Legacy/claves_mf_3.wav', .6, .02, .07), .45), (.1, hit('Claves/Legacy/claves_mf.wav', .5, .025, .09), .6), *seq('vibra', ['G5', 'C6'], .09, .22, .6, at=.18, g=.8))),
 'puerta':  (-15, 64, mix((0, hit(LOG % 'Lo', 1, .12, .4), .9), *seq('arpa', ['G4', 'C5', 'E5', 'G5'], .07, .35, .9, at=.06, g=.75, last=.5))),
 'cofre':   (-14, 72, mix((0, hit(LOG % 'Hi', 1, .1, .3), .9), (.1, cut(CORT, .16, 1.1, .05, .7), .3), *seq('campana', ['C5', 'G5', 'C6'], .1, .4, 1.0, at=.14, g=.6))),
 # lecciones y examen
 'leccion': (-16, 64, mix(*seq('arpa', ['C5', 'G5', 'D6'], .08, .3, .75, last=.4))),                                                 # empieza
 'parada':  (-16, 64, mix(*seq('kalimba', ['G5', 'C6'], .08, .2, .5))),                                                              # una parada más
 'casi':    (-16, 64, mix(*seq('vibra', ['E5', 'C5', 'D5'], .15, .35, .9, last=.5))),                                                # no pasaste, pero vas
 'aprobado': (-12, 72, mix(*seq('marimba', ['G4', 'C5', 'E5', 'G5', 'C6'], .075, .3, .8), *[(.38, n('campana', q, .6, 1.5), .42) for q in ('C5', 'E5', 'G5')], (.38, n('glock', 'C6', .45, 1.2), .3))),
 'carrera': (-11, 72, mix(*seq('campana', ['C5', 'E5', 'G5'], .14, .45, 1.2, g=.6), *[(.46, n('campana', q, .8, 1.9), .42) for q in ('C5', 'G5', 'C6', 'E6')],
                          *seq('marimba', ['C6', 'G5', 'C6', 'E6'], .07, .25, .7, at=.46, g=.55), (.46, cut(CORT, .16, 1.5, .1, 1.0), .16), (.46, hit(LOG % 'Lo', 1, .2, .6), .4))),
 # Yo y ajustes
 'traje':   (-16, 64, mix((0, hit(SON % 'Up', 1, .05, .14), .5), (.11, hit(SON % 'Down', 1, .05, .14), .5), *seq('glock', ['G5', 'C6', 'E6'], .06, .2, .55, at=.2, g=.6))),
 'dia':     (-17, 64, mix(*seq('glock', ['G5', 'C6', 'E6'], .09, .28, .75, g=.8))),
 'noche':   (-17, 64, mix(*seq('vibra', ['E5', 'C5', 'G4'], .12, .35, .9, last=.45))),
 'premium': (-13, 72, mix((0, cut(CORT, .16, 1.5, .05, 1.0), .25), *seq('vibra', ['C5', 'E5', 'G5', 'C6', 'E6'], .07, .5, 1.3, g=.6))),
 # avisos
 'guarda':  (-18, 64, mix((0, n('vibra', 'C5', .2, .45), .9), (.07, n('vibra', 'G5', .25, .5), .8))),                                  # guardado
 'aviso':   (-17, 64, mix(*seq('marimba', ['A4', 'A4'], .13, .13, .35))),                                                            # ojo, lee esto
}
if __name__ == '__main__':
    tot = 0
    for k, (db, br, x) in S.items():
        x = filt(x); th = np.abs(x).max() * .006; i = np.where(np.abs(x) > th)[0]; x = x[max(0, i[0] - 30):i[-1] + 1]; fo = min(len(x) // 4, int(.05 * SR)); x[-fo:] *= np.linspace(1, 0, fo) ** 2
        x *= 10 ** ((db - loud(x)) / 20); x *= min(1, .97 / np.abs(x).max())
        t = tempfile.mktemp('.wav'); o = os.path.join(OUT, k + '.m4a'); sf.write(t, x, SR, subtype='PCM_16')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-c:a', 'aac', '-b:a', '%dk' % br, '-movflags', '+faststart', '-map_metadata', '-1', o], check=True); os.remove(t)
        tot += os.path.getsize(o); print('%-9s %.2f s  %5.1f dB  pico %.2f  %4.1f KB' % (k, len(x) / SR, loud(x), np.abs(x).max(), os.path.getsize(o) / 1024))
    print('total %.0f KB' % (tot / 1024))
