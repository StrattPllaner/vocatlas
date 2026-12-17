# v142: el punto de cada estado (donde va su nombre, su pin y adonde vuela la cámara) era el centro de su caja. En
# los estados curvos ese punto caía fuera: el pin de Puebla salía sobre Tlaxcala, el de Veracruz en el mar y el de Baja
# California Sur en el golfo. Ahora es el «polo de inaccesibilidad»: el punto de adentro más lejos de la orilla (el
# mismo método que polylabel de Mapbox: rejilla que se va afinando).
# Uso: python3 datos/geo/centros.py   (reescribe «c» en mexico-estados.json; vecinos_svg.py usa la misma función)
import json, os, math, re

def parse(d):
    """trazo svg (M/L/H/V/Z, absoluto o relativo) -> anillos de puntos absolutos"""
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

def _dist(x, y, rings):
    """distancia con signo a la orilla: positiva adentro (par/impar sobre todos los anillos)"""
    inside = False; best = 1e18
    for r in rings:
        j = len(r) - 1
        for i in range(len(r)):
            ax, ay = r[i]; bx, by = r[j]
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: inside = not inside
            dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy
            t = 0 if L2 == 0 else max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / L2))
            ex, ey = ax + t * dx - x, ay + t * dy - y; d2 = ex * ex + ey * ey
            if d2 < best: best = d2
            j = i
    return math.sqrt(best) * (1 if inside else -1)

def polylabel(rings, prec=0.5):
    """solo el anillo más grande (y sus huecos, si hay): una isla no debe ganarle a la tierra firme"""
    def area(r): return abs(sum(r[i][0] * r[i - 1][1] - r[i - 1][0] * r[i][1] for i in range(len(r)))) / 2
    big = max(rings, key=area)
    xs = [p[0] for p in big]; ys = [p[1] for p in big]
    x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
    holes = [r for r in rings if r is not big and all(x0 <= p[0] <= x1 and y0 <= p[1] <= y1 for p in r) and area(r) < area(big)]
    R = [big] + [h for h in holes if _dist(h[0][0], h[0][1], [big]) > 0]
    cell = max(x1 - x0, y1 - y0) / 12; h = cell / 2
    cells = [(x, y) for x in [x0 + h + cell * i for i in range(13)] for y in [y0 + h + cell * j for j in range(13)]]
    best = ((x0 + x1) / 2, (y0 + y1) / 2); bd = _dist(best[0], best[1], R)
    while h > prec:
        nxt = []
        for x, y in cells:
            d = _dist(x, y, R)
            if d > bd: best, bd = (x, y), d
            if d + h * 1.4143 > bd: nxt += [(x - h / 2, y - h / 2), (x + h / 2, y - h / 2), (x - h / 2, y + h / 2), (x + h / 2, y + h / 2)]
        cells = nxt; h /= 2
    return best

if __name__ == '__main__':
    HERE = os.path.dirname(os.path.abspath(__file__)); dst = os.path.join(HERE, 'mexico-estados.json')
    M = json.load(open(dst)); n = 0
    for k, e in M['e'].items():
        c = polylabel(parse(e['d'])); c = [round(c[0]), round(c[1])]
        if c != e['c']: n += 1
        e['c'] = c
    json.dump(M, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(n, 'centros movidos de', len(M['e']))
