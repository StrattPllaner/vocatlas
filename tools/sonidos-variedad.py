# v150: sonidos con mucha variedad. Cada acción tiene varias versiones grabadas de verdad y la app toca una al azar
# (nunca la misma dos veces seguidas), así no se repite y no cansa.
# Todos son CC0 (libres, sin pedir permiso ni dar crédito), bajados de OpenGameArt:
#   Kenney: Interface Sounds, 51 UI sound effects, 50 RPG sound effects, 54 Casino, 85 Short music jingles;
#   «10 Book Page Flips» (starninjas), «Pop sounds», «3 Pop Sounds», «bubbles 'pop'», «Bell dings/chimes», «Positive Sound».
# Se escogieron midiendo cada uno: fuera lo que tiene mucha energía arriba de 6 kHz (lo que «lastima»: fichas, metal, clics
# secos). Además a todos se les suaviza lo más agudo, se iguala su volumen y se recortan los silencios.
# v148 los sintetizó desde cero y sonaban vacíos y chillones: no se volvió a hacer así.
# Se conservan book (abrir el pasaporte), whoosh (el armario) y shine (los trofeos), los de «Yo».
# Uso: python3 tools/sonidos-variedad.py <carpeta con los .wav mono 44.1 kHz de los paquetes> media/sfx
#   (los .wav se llaman <paquete>__<subcarpetas>__<archivo>.wav; ver SEL)
import numpy as np, struct, sys, os, subprocess, glob, json
SRC, OUT = sys.argv[1], sys.argv[2]; SR = 44100
def find(name):
    hits = [f for f in glob.glob(os.path.join(SRC, '*.wav')) if os.path.basename(f).rsplit('__', 1)[-1] == name + '.wav']
    pref = [h for h in hits if '51-ui' in h] if name.startswith(('click5', 'switch1', 'rollover')) else hits
    if not hits: raise SystemExit('no está: ' + name)
    return (pref or hits)[0]
def rd(name):
    b = open(find(name), 'rb').read(); i = 12
    while i < len(b):
        cid = b[i:i+4]; m = struct.unpack('<I', b[i+4:i+8])[0]
        if cid == b'data': return np.frombuffer(b[i+8:i+8+m], np.int16).astype(float) / 32768
        i += 8 + m + (m & 1)
def soften(x, f0=7000, f1=11000):  # baja suave de los agudos entre 7 y 11 kHz (lo que lastima)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.clip((f1 - f) / (f1 - f0), 0, 1); g = np.where(f < f0, 1, .25 + .75 * g ** 2); return np.fft.irfft(X * g, len(x))
def hp(x, fc=90):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.clip(f / fc, 0, 1) ** 2, len(x))
def trim(x, mx):
    th = np.abs(x).max() * .015; i = np.where(np.abs(x) > th)[0]; x = x[max(0, i[0] - 30):i[-1] + 1].copy()
    if len(x) > int(mx * SR): x = x[:int(mx * SR)]
    fo = max(16, min(len(x) // 4, int(.03 * SR))); x[-fo:] *= np.linspace(1, 0, fo) ** 2
    fi = min(40, len(x) // 10); x[:fi] *= np.linspace(0, 1, fi); return x
def loud(x):
    n = int(.08 * SR); e = np.convolve(x ** 2, np.ones(n) / n, 'valid') if len(x) > n else [np.mean(x ** 2)]
    return 10 * np.log10(max(e) + 1e-12)
# acción → (volumen de referencia en dB, duración máxima, versiones)
SEL = {
 'tap':    (-18.5, .12, ['select_001', 'glass_005', 'glass_006', 'click5', 'pluck_001']),
 'tab':    (-18.5, .18, ['glass_002', 'glass_003', 'toggle_001', 'select_005', 'rollover4']),
 'toggle': (-15,   .16, ['switch10', 'switch11', 'switch17', 'switch19', 'toggle_002']),
 'tick':   (-17,   .05, ['tick_004', 'tick_002', 'click_003']),
 'drag':   (-17,   .05, ['tick_004', 'tick_001', 'click21']),
 'pop':    (-17,   .2,  ['pop3', 'pop5', 'pop6', 'pop7', 'pop8', 'pop1', 'pop']),
 'coin':   (-16,   .5,  ['glass_001', 'maximize_007', 'handleCoins2', 'drop_004']),
 'ok':     (-12,   .9,  ['confirmation_001', 'confirmation_003', 'confirmation_004', 'jingles_SAX04', 'jingles_SAX08', 'jingles_STEEL09', 'jingles_SAX00']),
 'win':    (-11,   1.5, ['jingles_STEEL00', 'jingles_STEEL08', 'jingles_STEEL16', 'jingles_STEEL11', 'jingles_SAX01', 'jingles_SAX02',
                         'jingles_SAX13', 'jingles_SAX14', 'jingles_STEEL04', 'positive_0']),
 'up':     (-12,   .7,  ['maximize_009', 'maximize_001', 'maximize_002', 'jingles_SAX09', 'jingles_SAX05']),
 'swipe':  (-20,   .35, ['book_flip.5', 'book_flip.6', 'book_flip.4', 'book_flip.8', 'bookFlip1']),
 'no':     (-13,   .3,  ['minimize_009', 'minimize_007', 'minimize_002', 'back_003', 'question_004']),
 'err':    (-15,   .3,  ['error_004', 'error_007', 'error_008', 'error_006']),
 'stamp':  (-13,   .25, ['bookPlace1', 'bookPlace2', 'bookPlace3', 'card-place-1', 'bookClose']),
 'note':   (-15,   .2,  ['pluck_002']),
}
# rpg/pop de varios paquetes comparten nombres: el primero que aparece basta, salvo los marcados arriba
cnt = {}
for k, (db, mx, names) in SEL.items():
    for old in glob.glob(os.path.join(OUT, k + '.m4a')) + glob.glob(os.path.join(OUT, k + '-*.m4a')): os.remove(old)
    for j, n in enumerate(names):
        x = trim(hp(soften(rd(n))), mx); x *= 10 ** ((db - loud(x)) / 20)
        if np.abs(x).max() > .97: x *= .97 / np.abs(x).max()
        d = (x * 32767).astype(np.int16).tobytes(); w = os.path.join(OUT, '_t.wav'); name = k + ('' if j == 0 else '-' + str(j))
        open(w, 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16) + b'data' + struct.pack('<I', len(d)) + d)
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '80000', w, os.path.join(OUT, name + '.m4a')], check=True); os.remove(w)
    cnt[k] = len(names); print(k, len(names), 'versiones')
json.dump(cnt, open(os.path.join(OUT, 'variantes.json'), 'w'))
