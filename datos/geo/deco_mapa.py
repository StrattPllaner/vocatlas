# Dibujitos del mapa del pasaporte (datos/geo/deco.json): montañas a lo largo de las cordilleras, volcanes, cactus en los
# desiertos, palmeras en las costas tropicales, pinos en los bosques del norte, árboles de selva, árboles comunes,
# pirámides y olitas en el mar. Cada uno lleva un «nivel» (0, 1, 2): el 0 se ve siempre, el 1 y el 2 aparecen al acercarte,
# para que nunca se amontonen. Misma proyección que mexico-estados.json y vecinos.json (cónica conforme de Lambert).
# Uso: python3 datos/geo/deco_mapa.py <ne_50m_admin_0_countries.geojson>
import json, sys, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = json.load(open(sys.argv[1]))
random.seed(7)
a = 6378137.0; f = 1 / 298.257223563; e = math.sqrt(2 * f - f * f)
def m(p): return math.cos(p) / math.sqrt(1 - (e * math.sin(p)) ** 2)
def t(p): return math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
p1, p2, p0, l0 = map(math.radians, (17.5, 29.5, 12, -102))
n = (math.log(m(p1)) - math.log(m(p2))) / (math.log(t(p1)) - math.log(t(p2)))
F = m(p1) / (n * t(p1) ** n); r0 = a * F * t(p0) ** n
def lcc(lon, lat):
    r = a * F * t(math.radians(lat)) ** n; th = n * (math.radians(lon) - l0)
    return r * math.sin(th), r0 - r * math.cos(th)
def polys(g): return g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
def area(r):
    s = 0
    for i in range(len(r) - 1): s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]
    return abs(s) / 2
mex = next(q for q in SRC['features'] if q['properties']['ADM0_A3'] == 'MEX')
pts = []
for poly in polys(mex['geometry']):
    ring = [lcc(*c) for c in poly[0]]
    if area(ring) >= 150e6: pts += ring
x0 = min(p[0] for p in pts); x1 = max(p[0] for p in pts); y1 = max(p[1] for p in pts)
k = 1000 / (x1 - x0)
def P(lon, lat):
    x, y = lcc(lon, lat); return ((x - x0) * k, (y1 - y) * k)
# tierra (para no poner árboles en el mar ni olas en la tierra)
LAND = []
for q in SRC['features']:
    for poly in polys(q['geometry']):
        ring = [P(*c) for c in poly[0]]
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        if max(xs) < -2800 or min(xs) > 3900 or max(ys) < -3500 or min(ys) > 5900: continue
        LAND.append((min(xs), min(ys), max(xs), max(ys), ring))
def inside(x, y, ring):
    c = False; j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]; xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
def land(x, y): return any(b[0] <= x <= b[2] and b[1] <= y <= b[3] and inside(x, y, b[4]) for b in LAND)
def near_land(x, y, d):
    return any(land(x + dx, y + dy) for dx, dy in ((d, 0), (-d, 0), (0, d), (0, -d), (d * .7, d * .7), (-d * .7, d * .7), (d * .7, -d * .7), (-d * .7, -d * .7)))
C = []  # candidatos: [tipo, x, y, prioridad]
def along(kind, line, step, jit, pri=1):
    q = [P(*p) for p in line]
    for i in range(len(q) - 1):
        ax, ay = q[i]; bx, by = q[i + 1]; L = math.hypot(bx - ax, by - ay); nx, ny = -(by - ay) / L, (bx - ax) / L
        for s in range(int(L / step) + 1):
            u = s * step / L; o = random.uniform(-jit, jit)
            C.append([kind, ax + (bx - ax) * u + nx * o, ay + (by - ay) * u + ny * o, pri])
def area_fill(kind, lon0, lat0, lon1, lat1, step, pri=1, test=land):
    lat = lat0
    while lat <= lat1:
        lon = lon0
        while lon <= lon1:
            x, y = P(lon + random.uniform(-step * .4, step * .4), lat + random.uniform(-step * .4, step * .4))
            if test(x, y): C.append([kind, x, y, pri])
            lon += step
        lat += step
def spot(kind, lon, lat, pri=3): x, y = P(lon, lat); C.append([kind, x, y, pri])
# cordilleras
along('m', [(-121, 57), (-117, 52), (-114, 48), (-111, 44.5), (-108, 41), (-106.3, 37.5), (-106, 34)], 55, 22, 2)
along('m', [(-122, 48), (-121.5, 44), (-120.5, 40), (-119, 37), (-118, 35.5)], 60, 14)
along('m', [(-84.5, 34), (-81.5, 36.5), (-79, 39), (-76.5, 41), (-74, 42.6), (-72, 44)], 60, 14)
along('m', [(-109.3, 30.5), (-107.6, 27.8), (-105.8, 24.8), (-104.4, 22)], 40, 12, 2)
along('m', [(-101.3, 28.6), (-100.3, 25.8), (-99.6, 23.2), (-98.8, 20.9)], 40, 10, 2)
along('m', [(-102.5, 18.7), (-100, 17.7), (-98, 17), (-96.5, 16.6)], 38, 8)
along('m', [(-92.5, 16.3), (-90.5, 15), (-88.5, 14.4), (-86.3, 13.3)], 40, 8)
along('m', [(-73.5, 9), (-75.5, 5), (-77.6, 0.5), (-78, -4), (-76.5, -9), (-74, -13), (-70.5, -16.5), (-68.2, -21), (-68.6, -25.5), (-69.8, -30), (-70.2, -34.5), (-71, -39), (-71.8, -43.5), (-72.6, -48), (-73, -51)], 60, 16, 2)
for v in [(-98.62, 19.02), (-97.27, 19.03), (-99.76, 19.11), (-103.62, 19.51), (-98.65, 19.18)]: spot('v', *v, pri=4)
# desiertos: cactus
for c in [(-112, 30.3), (-111, 28.6), (-110.4, 31.2), (-106.2, 29.4), (-104.6, 28.2), (-103.2, 27.1), (-114.2, 29.6), (-112.7, 26.6), (-112.1, 33.2), (-110.1, 32.4), (-102, 27.7), (-101.2, 29.3), (-115.6, 35.6), (-108.6, 33.6), (-102.9, 25.3), (-69.6, -23.8), (-110.3, 25.2)]: spot('c', *c, pri=2)
# palmeras en las costas tropicales
for c in [(-89, 20.9), (-87.6, 20.2), (-88.4, 18.6), (-92.8, 18.2), (-96.3, 19.4), (-100.6, 17.2), (-96.6, 15.9), (-105.2, 20.5), (-81.1, 26.6), (-80.5, 25.5), (-79.3, 22), (-77, 20.8), (-75, 10.6), (-84, 10.2), (-38.6, -12.6), (-35.4, -7.2), (-66, 18.2), (-70.6, 19.2), (-72.6, 18.8), (-77.4, 18.2), (-61.5, 10.6), (-109.9, 23.2), (-99.9, 16.9), (-94.5, 16.2), (-87.4, 15.8), (-83.8, 14.5), (-80.2, 8.6), (-78.4, -1), (-48.5, -1.4), (-40.4, -20)]: spot('p', *c, pri=2)
# bosques del norte (pinos), selva (árboles redondos oscuros) y árboles comunes
area_fill('n', -128, 49, -62, 62, 3.4, 1)
area_fill('n', -124, 41, -118, 48, 2.6, 1)
area_fill('n', -108, 23, -104.5, 29, 2.0, 1)
area_fill('j', -73, -13, -48, 3, 3.0, 1)
area_fill('j', -92, 14, -83, 17.5, 1.6, 1)
area_fill('j', -94, 16, -90.5, 18.6, 1.4, 1)
area_fill('t', -96, 33, -73, 45, 3.2, 1)
area_fill('t', -101.5, 18.5, -97, 21.5, 1.5, 1)
area_fill('t', -60, -32, -48, -22, 3.2, 1)
area_fill('t', -9, 37, 20, 54, 3.6, 1)
# pirámides de México
spot('y', -98.84, 19.69, 5); spot('y', -88.57, 20.68, 5); spot('y', -92.05, 17.48, 4)
# olitas en el mar (no pegadas a la costa)
for i in range(1400):
    x = random.uniform(-2600, 3700); y = random.uniform(-3300, 5700)
    if not land(x, y) and not near_land(x, y, 45): C.append(['w', x, y, 0])
# niveles: cada uno con su distancia mínima; lo más importante se coloca primero
D = {'m': [150, 70, 34], 'w': [420, 230, 120], 'default': [300, 150, 70]}
C.sort(key=lambda c: -c[3] - random.random() * .5)
out = []
acc = []
for lvl in range(3):
    for c in C:
        if len(c) > 4: continue
        d = D.get(c[0], D['default'])[lvl]
        if c[0] in 'vy': d = [0, 0, 0][lvl]
        ok = True
        for b in acc:
            same = (b[0] == 'w') == (c[0] == 'w')
            if not same: continue
            if (b[1] - c[1]) ** 2 + (b[2] - c[2]) ** 2 < d * d: ok = False; break
        if ok:
            c.append(lvl); acc.append(c)
out = sorted(acc, key=lambda c: c[2])
res = [[c[0], round(c[1]), round(c[2]), c[4]] for c in out]
dst = os.path.join(HERE, 'deco.json')
json.dump(res, open(dst, 'w'), separators=(',', ':'))
from collections import Counter
print(len(res), 'dibujitos', os.path.getsize(dst), 'bytes', Counter(c[0] for c in res), Counter(c[3] for c in res))
