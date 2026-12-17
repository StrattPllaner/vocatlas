# Países de América (y la orilla de Europa y África) para el mapa del pasaporte (datos/geo/vecinos.json).
# v138: antes solo los vecinos; ahora todo el continente, para que el mapa no tenga orillas (se puede ir hasta Alaska o la
# Patagonia). Los vecinos cercanos con más detalle (tolerancia 1.1) y los lejanos más simplificados (3.2).
# Fuente: Natural Earth 1:50m Admin 0 – Countries (v5.1.1), dominio público. Ver DATOS.md.
# Usa la misma proyección que los estados (cónica conforme de Lambert, lat_1=17.5 lat_2=29.5 lat_0=12 lon_0=-102, WGS84)
# y la ajusta al contorno de mexico-estados.json (ICP, v142), para que los países queden pegados a los estados sin hueco.
# Uso: python3 datos/geo/vecinos_svg.py <ne_50m_admin_0_countries.geojson>
import json, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from centros import polylabel
SRC = json.load(open(sys.argv[1]))
HERE = os.path.dirname(os.path.abspath(__file__))
MX = json.load(open(os.path.join(HERE, 'mexico-estados.json')))

# --- Lambert cónica conforme, elipsoide WGS84 (igual que mapshaper/proj) ---
a = 6378137.0; f = 1 / 298.257223563; e = math.sqrt(2 * f - f * f)
def m(p): return math.cos(p) / math.sqrt(1 - (e * math.sin(p)) ** 2)
def t(p): return math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
p1, p2, p0, l0 = map(math.radians, (17.5, 29.5, 12, -102))
n = (math.log(m(p1)) - math.log(m(p2))) / (math.log(t(p1)) - math.log(t(p2)))
F = m(p1) / (n * t(p1) ** n); r0 = a * F * t(p0) ** n
def lcc(lon, lat):
    r = a * F * t(math.radians(lat)) ** n; th = n * (math.radians(lon) - l0)
    return r * math.sin(th), r0 - r * math.cos(th)

def polys(geom):
    return geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
def area(r):
    s = 0
    for i in range(len(r) - 1): s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]
    return abs(s) / 2

# --- ajuste ---
# v142: antes se ajustaba solo con la caja de México (1:50m) contra la caja de los estados (1:10m simplificados). Las dos
# cajas no miden lo mismo (islas, cabos), así que la escala salía 5 % chica y Estados Unidos quedaba corrido hasta 40
# unidades: entre Tamaulipas y Texas se veía mar. Ahora la caja solo da el punto de partida y el ajuste fino se hace
# contorno contra contorno (ICP: escala y traslado que pegan la orilla de México 1:50m a la de los estados).
import numpy as np
mex = next(f for f in SRC['features'] if f['properties']['ADM0_A3'] == 'MEX')
pts = []
for poly in polys(mex['geometry']):
    ring = [lcc(*c) for c in poly[0]]
    if area(ring) >= 150e6: pts += ring
x0 = min(p[0] for p in pts); x1 = max(p[0] for p in pts); y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts)
k = MX['w'] / (x1 - x0)

def parse(d):
    """trazo svg (M/l/z, como los que escribe estados_svg.py) -> anillos de puntos absolutos"""
    import re
    rings, r, x, y, cmd = [], [], 0.0, 0.0, None
    toks = re.findall(r'[MmLlHhVvZz]|-?\d*\.?\d+(?:e-?\d+)?', d); i = 0
    while i < len(toks):
        tk = toks[i]
        if tk in 'MmLlHhVvZz':
            cmd = tk; i += 1
            if tk in 'Zz' and r: rings.append(r); r = []
            continue
        if cmd in 'Hh': v = float(tk); i += 1; x = x + v if cmd == 'h' else v
        elif cmd in 'Vv': v = float(tk); i += 1; y = y + v if cmd == 'v' else v
        else:
            u, w = float(toks[i]), float(toks[i + 1]); i += 2
            if cmd in 'Mm' and r: rings.append(r); r = []
            x, y = (x + u, y + w) if cmd in 'ml' else (u, w)
            if cmd == 'm': cmd = 'l'
            elif cmd == 'M': cmd = 'L'
        r.append((x, y))
    if r: rings.append(r)
    return rings
SR = [np.array(r) for e in MX['e'].values() for r in parse(e['d']) if len(r) > 2]
SA = np.concatenate([r for r in SR]); SB = np.concatenate([np.roll(r, -1, 0) for r in SR])  # segmentos de los estados
def near_seg(Q):
    """punto más cercano sobre el contorno de los estados, y la distancia"""
    out = np.zeros_like(Q); dist = np.full(len(Q), 1e9)
    for c in range(0, len(Q), 400):
        q = Q[c:c + 400, None, :]; ab = SB - SA; L2 = (ab ** 2).sum(1); L2[L2 == 0] = 1e-9
        tt = np.clip(((q - SA) * ab).sum(2) / L2, 0, 1); pr = SA + tt[..., None] * ab; dd = np.sqrt(((q - pr) ** 2).sum(2)); j = dd.argmin(1)
        out[c:c + 400] = pr[np.arange(len(j)), j]; dist[c:c + 400] = dd[np.arange(len(j)), j]
    return out, dist
def inside_mx(Q):
    """par/impar contra todos los anillos de los estados (no se enciman, así que sirve para la unión)"""
    x, y = Q[:, 0:1], Q[:, 1:2]; ax, ay, bx, by = SA[:, 0], SA[:, 1], SB[:, 0], SB[:, 1]
    cr = ((ay > y) != (by > y)) & (x < (bx - ax) * (y - ay) / np.where(by - ay == 0, 1e-12, by - ay) + ax)
    return cr.sum(1) % 2 == 1
Aq = np.array(pts); Aq = np.c_[Aq[:, 0], -Aq[:, 1]]
S, T = k, np.array([-x0 * k, y1 * k])
for _ in range(30):
    pr, dd = near_seg(Aq * S + T); m_ = dd < np.percentile(dd, 90); X, Q = Aq[m_], pr[m_]
    Xm, Qm = X.mean(0), Q.mean(0); S = ((X - Xm) * (Q - Qm)).sum() / ((X - Xm) ** 2).sum(); T = Qm - S * Xm
_, dd = near_seg(Aq * S + T)
print('ajuste: escala x%.4f, distancia mediana al contorno %.2f' % (S / k, float(np.median(dd))))
def P(lon, lat):
    x, y = lcc(lon, lat); return (x * S + T[0], -y * S + T[1])
# los vecinos de tierra se pegan a la frontera: cada punto a menos de 9 unidades del contorno de los estados se pone sobre
# él y 2.5 unidades adentro de México (los estados se dibujan encima, así que no queda ni una rayita de mar)
def snap(ring):
    Q = np.array(ring); pr, dd = near_seg(Q); cerca = dd < 9
    if not cerca.any(): return ring
    ins = inside_mx(Q); out = Q.copy()
    for i in np.where(cerca)[0]:
        if ins[i] and dd[i] >= 2.5: continue
        v = pr[i] - Q[i]; L = np.hypot(*v)
        if L < 1e-6: continue
        v = v / L if not ins[i] else -v / L
        out[i] = pr[i] + v * 2.5
    return [tuple(p) for p in out]

# --- ventana: un poco de Estados Unidos, Centroamérica y el Caribe alrededor de México ---
WX0, WY0, WX1, WY1 = -2700, -3400, 3800, 5800
NEAR = (-620, -1000, 1700, 1500)  # la ventana de antes: ahí va el detalle fino
def clip(ring):
    def cut(pts, inside, inter):
        out = []
        for i in range(len(pts)):
            cur, prv = pts[i], pts[i - 1]
            if inside(cur):
                if not inside(prv): out.append(inter(prv, cur))
                out.append(cur)
            elif inside(prv): out.append(inter(prv, cur))
        return out
    def ix(x):
        return lambda p, q: (x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]))
    def iy(y):
        return lambda p, q: (p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]), y)
    r = ring
    for ins, it in ((lambda p: p[0] >= WX0, ix(WX0)), (lambda p: p[0] <= WX1, ix(WX1)), (lambda p: p[1] >= WY0, iy(WY0)), (lambda p: p[1] <= WY1, iy(WY1))):
        if not r: break
        r = cut(r, ins, it)
    return r
def dp(pts, tol):
    if len(pts) < 4: return pts
    # anillo cerrado (primer punto = último): se simplifica en dos mitades, si no la recta de referencia mide 0
    if math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 1e-6:
        h = len(pts) // 2
        return dp(pts[:h + 1], tol)[:-1] + dp(pts[h:], tol)
    keep = [0, len(pts) - 1]; st = [(0, len(pts) - 1)]
    while st:
        i, j = st.pop(); ax, ay = pts[i]; bx, by = pts[j]; L = math.hypot(bx - ax, by - ay) or 1e-9; best, bi = 0, -1
        for q in range(i + 1, j):
            d = abs((bx - ax) * (ay - pts[q][1]) - (ax - pts[q][0]) * (by - ay)) / L
            if d > best: best, bi = d, q
        if best > tol: keep.append(bi); st += [(i, bi), (bi, j)]
    return [pts[q] for q in sorted(keep)]
def despike(r, ang=32):
    """quita picos muy agudos (las islas barrera y lagunas de Texas salían como agujas con anillos de agua alrededor)"""
    r = list(r); ch = True
    while ch and len(r) > 4:
        ch = False
        for i in range(len(r)):
            a_, b_, c_ = r[i - 1], r[i], r[(i + 1) % len(r)]
            u = (a_[0] - b_[0], a_[1] - b_[1]); v = (c_[0] - b_[0], c_[1] - b_[1]); lu, lv = math.hypot(*u), math.hypot(*v)
            if lu < 1e-9 or lv < 1e-9: del r[i]; ch = True; break
            cs = (u[0] * v[0] + u[1] * v[1]) / (lu * lv)
            if cs > math.cos(math.radians(ang)): del r[i]; ch = True; break
    return r
def path(ring):
    q = [(round(x, 1), round(y, 1)) for x, y in ring]
    if len(q) < 3: return ''
    s = 'M%g %g' % q[0]; px, py = q[0]
    for x, y in q[1:]:
        dx, dy = round(x - px, 1), round(y - py, 1)
        if dx or dy: s += 'l%g %g' % (dx, dy); px, py = x, y
    return s + 'z'

NOMBRES = {'USA': 'Estados Unidos', 'GTM': 'Guatemala', 'BLZ': 'Belice', 'HND': 'Honduras', 'SLV': 'El Salvador', 'NIC': 'Nicaragua',
           'CRI': 'Costa Rica', 'PAN': 'Panamá', 'CUB': 'Cuba', 'JAM': 'Jamaica', 'BHS': 'Bahamas', 'HTI': 'Haití', 'DOM': 'Rep. Dominicana', 'CYM': 'Islas Caimán',
           'CAN': 'Canadá', 'GRL': 'Groenlandia', 'COL': 'Colombia', 'VEN': 'Venezuela', 'ECU': 'Ecuador', 'PER': 'Perú', 'BOL': 'Bolivia', 'BRA': 'Brasil',
           'CHL': 'Chile', 'ARG': 'Argentina', 'URY': 'Uruguay', 'PRY': 'Paraguay', 'GUY': 'Guyana', 'SUR': 'Surinam', 'PRI': 'Puerto Rico', 'TTO': 'Trinidad y Tobago',
           'ESP': 'España', 'PRT': 'Portugal', 'FRA': 'Francia', 'GBR': 'Reino Unido', 'IRL': 'Irlanda', 'ISL': 'Islandia', 'MAR': 'Marruecos', 'SEN': 'Senegal'}
# dónde va el nombre cuando la caja del polígono no sirve (países largos o curvos)
LBL = {'USA': (-98, 39.5), 'CAN': (-100, 58), 'CHL': (-71, -33), 'ARG': (-65, -35), 'BRA': (-52, -9), 'GRL': (-41, 72), 'PER': (-75, -9.5), 'CUB': (-79, 21.8), 'FRA': (2.5, 46.5), 'ESP': (-3.5, 40), 'GBR': (-2, 53), 'NOR': (9, 61)}
VECINOS = {'USA', 'GTM', 'BLZ', 'HND', 'SLV', 'NIC', 'CRI', 'PAN', 'CUB', 'JAM', 'BHS', 'HTI', 'DOM', 'CYM'}
def ok_near(r):
    return any(NEAR[0] <= x <= NEAR[2] and NEAR[1] <= y <= NEAR[3] for x, y in r)
OUT = {}
for f in SRC['features']:
    pr = f['properties']; c = pr['ADM0_A3']
    if c == 'MEX': continue
    nm = NOMBRES.get(c) or pr.get('NAME_ES') or pr['NAME']
    d = ''; big = None; bigA = 0; bb = [1e9, 1e9, -1e9, -1e9]
    for poly in polys(f['geometry']):
        ring = [P(*q) for q in poly[0]]
        near = c in VECINOS and ok_near(ring)
        if c in ('USA', 'GTM', 'BLZ'): ring = snap(ring)
        if area(ring) < (20 if near else 260): continue
        r = clip(ring)
        if len(r) < 3: continue
        r = dp(r, (1.8 if c == "USA" else 1.1) if near else 5.0)
        r = despike(r)
        per = sum(math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) for i in range(len(r)))
        if len(r) < 3 or 2 * area(r + [r[0]]) / max(per, 1e-9) < 1.6 and per > 40: continue  # islas como hilos (isla del Padre): fuera
        if len(r) < 3: continue
        d += path(r)
        A = area(r + [r[0]])
        for x, y in r: bb = [min(bb[0], x), min(bb[1], y), max(bb[2], x), max(bb[3], y)]
        if A > bigA: bigA, big = A, r
    if not d: continue
    cx, cy = polylabel([big], max(0.5, math.sqrt(bigA) / 200))  # v142: el punto de adentro más lejos de la orilla (antes el centro de la caja)
    if c in LBL: cx, cy = P(*LBL[c])
    OUT[c] = {'n': nm, 'd': d, 'c': [round(cx), round(cy)], 'b': [round(v) for v in bb]}
res = {'_fuente': 'Natural Earth 1:50m Admin 0 (v5.1.1), dominio público. Misma proyección que mexico-estados.json; ver DATOS.md.',
       'box': [WX0, WY0, WX1 - WX0, WY1 - WY0], 'aj': [S, float(T[0]), float(T[1])], 'p': OUT,
       'mar': [['Océano Pacífico', 120, 760], ['Golfo de México', 930, 300], ['Mar Caribe', 1330, 860], ['Océano Atlántico', 2350, 300], ['Océano Pacífico', 600, 2300]]}
dst = os.path.join(HERE, 'vecinos.json')
json.dump(res, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(OUT), 'países', os.path.getsize(dst), 'bytes', 'ajuste k=%.6f' % k)
