# Convierte el GeoJSON simplificado de las 32 entidades (salida de mapshaper, ver DATOS.md) a trazos SVG
# compactos en datos/geo/mexico-estados.json. Coordenadas enteras en una caja de 1000 de ancho.
# Uso: python3 datos/geo/estados_svg.py <mx.geojson>
import json, sys, os
g = json.load(open(sys.argv[1]))
pts = [c for f in g['features'] for poly in (f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]) for ring in poly for c in ring]
x0 = min(p[0] for p in pts); x1 = max(p[0] for p in pts); y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts)
W = 1000; k = W / (x1 - x0); H = round((y1 - y0) * k)
def P(c): return (round((c[0] - x0) * k, 1), round((y1 - c[1]) * k, 1))
def ring(r):
    q = [P(c) for c in r[:-1]]
    out = []; last = None
    for p in q:
        if p != last: out.append(p); last = p
    if len(out) < 3: return ''
    s = 'M' + '%g %g' % out[0]
    px, py = out[0]
    for x, y in out[1:]:
        s += 'l%g %g' % (round(x - px, 1), round(y - py, 1)); px, py = x, y
    return s + 'z'
E = {}
for f in g['features']:
    geo = f['geometry']; polys = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
    d = ''.join(ring(r) for poly in polys for r in poly)
    # centro aproximado para el nombre y la cámara: el de la caja del polígono más grande
    big = max(polys, key=lambda p: len(p[0]))[0]; xs = [P(c)[0] for c in big]; ys = [P(c)[1] for c in big]
    E[f['properties']['id']] = {'d': d, 'c': [round((min(xs) + max(xs)) / 2), round((min(ys) + max(ys)) / 2)], 'b': [round(min(xs)), round(min(ys)), round(max(xs)), round(max(ys))]}
out = {'_fuente': 'Natural Earth 1:10m Admin 1 (v5.1.1), dominio público. Simplificado con mapshaper; ver DATOS.md.', 'w': W, 'h': H, 'e': E}
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mexico-estados.json')
json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(E), 'entidades', os.path.getsize(dst), 'bytes', W, 'x', H)
