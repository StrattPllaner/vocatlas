# Países de América (y la orilla de Europa y África) para el mapa del pasaporte (datos/geo/vecinos.json).
# v138: antes solo los vecinos; ahora todo el continente, para que el mapa no tenga orillas (se puede ir hasta Alaska o la
# Patagonia). Los vecinos cercanos con más detalle (tolerancia 1.1) y los lejanos más simplificados (3.2).
# Fuente: Natural Earth 1:50m Admin 0 – Countries (v5.1.1), dominio público. Ver DATOS.md.
# Usa la misma proyección que los estados (cónica conforme de Lambert, lat_1=17.5 lat_2=29.5 lat_0=12 lon_0=-102, WGS84)
# y la ajusta a la caja de mexico-estados.json, para que los países queden pegados a los estados sin hueco.
# Uso: python3 datos/geo/vecinos_svg.py <ne_50m_admin_0_countries.geojson>
import json, sys, os, math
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

# --- ajuste: la caja de México (sin islas de menos de 150 km², como los estados) = caja de los estados ---
mex = next(f for f in SRC['features'] if f['properties']['ADM0_A3'] == 'MEX')
pts = []
for poly in polys(mex['geometry']):
    ring = [lcc(*c) for c in poly[0]]
    if area(ring) >= 150e6: pts += ring
x0 = min(p[0] for p in pts); x1 = max(p[0] for p in pts); y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts)
k = MX['w'] / (x1 - x0)
def P(lon, lat):
    x, y = lcc(lon, lat); return ((x - x0) * k, (y1 - y) * k)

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
        if area(ring) < (20 if near else 260): continue
        r = clip(ring)
        if len(r) < 3: continue
        r = dp(r, (1.8 if c == "USA" else 1.1) if near else 5.0)
        if len(r) < 3: continue
        d += path(r)
        A = area(r + [r[0]])
        for x, y in r: bb = [min(bb[0], x), min(bb[1], y), max(bb[2], x), max(bb[3], y)]
        if A > bigA: bigA, big = A, r
    if not d: continue
    xs = [p[0] for p in big]; ys = [p[1] for p in big]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    if c in LBL: cx, cy = P(*LBL[c])
    OUT[c] = {'n': nm, 'd': d, 'c': [round(cx), round(cy)], 'b': [round(v) for v in bb]}
res = {'_fuente': 'Natural Earth 1:50m Admin 0 (v5.1.1), dominio público. Misma proyección que mexico-estados.json; ver DATOS.md.',
       'box': [WX0, WY0, WX1 - WX0, WY1 - WY0], 'p': OUT,
       'mar': [['Océano Pacífico', 120, 760], ['Golfo de México', 930, 300], ['Mar Caribe', 1330, 860], ['Océano Atlántico', 2350, 300], ['Océano Pacífico', 600, 2300]]}
dst = os.path.join(HERE, 'vecinos.json')
json.dump(res, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(OUT), 'países', os.path.getsize(dst), 'bytes', 'ajuste k=%.6f' % k)
