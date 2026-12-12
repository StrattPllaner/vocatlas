# v129: sonidos más ligeros (agudos y cortos, casi sin graves) del paquete CC0 «Interface Sounds» de Kenney (www.kenney.nl).
# Al usuario los anteriores (madera, tablas, cuerdas) le sonaban «gruesos». Se conservan tal cual: book (abrir el pasaporte),
# whoosh (el armario) y shine (los trofeos).
# Uso: python3 tools/sonidos-ligeros.py <carpeta con los .wav mono 44.1 kHz convertidos de los .ogg> media/sfx
#   (convertir: afconvert -f WAVE -d LEI16@44100 -c 1 x.ogg x.wav)
import numpy as np, struct, sys, os, subprocess, shutil
SRC, OUT = sys.argv[1], sys.argv[2]; SR = 44100
def rd(n, rate=1.0):
    b = open(os.path.join(SRC, n + '.wav'), 'rb').read(); i = 12; ch = 1
    while i < len(b):
        cid = b[i:i+4]; m = struct.unpack('<I', b[i+4:i+8])[0]
        if cid == b'fmt ': ch = struct.unpack('<H', b[i+10:i+12])[0]
        if cid == b'data': d = np.frombuffer(b[i+8:i+8+m], dtype=np.int16).astype(float).reshape(-1, ch).mean(1) / 32768; break
        i += 8 + m + (m & 1)
    if rate != 1.0: k = int(len(d) / rate); d = np.interp(np.linspace(0, len(d) - 1, k), np.arange(len(d)), d)
    return d
def trim(x, mx=None, fade=.02):
    th = np.abs(x).max() * .01; i = np.where(np.abs(x) > th)[0]; x = x[max(0, i[0] - 20):i[-1] + 1].copy()
    if mx: x = x[:int(mx * SR)]
    fo = max(8, min(len(x) // 3, int(fade * SR))); x[-fo:] *= np.linspace(1, 0, fo) ** 2
    return x
def mix(*p):
    L = max(int(a * SR) + len(x) for a, x, g in p); y = np.zeros(L)
    for a, x, g in p: i = int(a * SR); y[i:i+len(x)] += g * x
    return y
def hp(x, f=180):  # quita lo grave que quede (filtro pasa altas de un polo)
    a = 1 / (1 + 2 * np.pi * f / SR); y = np.zeros_like(x); p = 0; q = 0
    for i, v in enumerate(x): y[i] = a * (p + v - q); p = y[i]; q = v
    return y
def save(k, x, peak=.85):
    x = hp(x); x = x / np.abs(x).max() * peak; d = (x * 32767).astype(np.int16).tobytes()
    w = os.path.join(OUT, k + '.wav')
    open(w, 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16) + b'data' + struct.pack('<I', len(d)) + d)
    if shutil.which('afconvert'): subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '96000', w, os.path.join(OUT, k + '.m4a')], check=True); os.remove(w)
    print(k, round(len(x) / SR, 2))
save('tap', trim(rd('select_001'), .06))                                    # clic de cristal, cortito
save('tab', trim(rd('glass_005'), .08))                                     # pestañas: toquecito de vidrio
save('toggle', trim(rd('toggle_002'), .1))                                  # interruptor
save('tick', trim(rd('tick_002'), .03, .004))                               # rueda de números
save('pop', trim(rd('pluck_001'), .1))                                      # pellizco agudo
save('coin', trim(mix((0, trim(rd('glass_002')), .9), (.05, trim(rd('glass_005', 1.25)), .7)), .3))  # dos tintineos
save('ok', trim(rd('confirmation_003'), .32, .06))                          # confirmación brillante
save('no', trim(rd('minimize_009'), .22, .05))                              # baja suave, sin golpe
save('err', trim(rd('error_004'), .12))                                     # aviso corto
save('win', trim(mix((0, trim(rd('confirmation_002')), 1), (.2, trim(rd('maximize_007', 1.12)), .55)), .7, .1))  # festejo
save('up', trim(rd('maximize_009'), .22, .05))                              # sube
save('swipe', trim(rd('scroll_004'), .22, .06))                             # deslizar
save('stamp', trim(mix((0, trim(rd('drop_004')), 1), (.008, trim(rd('select_003')), .45)), .22))  # sello: golpe ligero
save('note', trim(rd('pluck_002'), .14))                                    # nota para escalas (su tono lo pone la app)
save('drag', trim(rd('tick_004'), .04, .006))                               # muesca al arrastrar un control
