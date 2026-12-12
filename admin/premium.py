#!/usr/bin/env python3
"""Activa o quita Premium a un correo en Vocatlas (Firestore: premium/{correo}).

Uso:
  python3 admin/premium.py alta correo@ejemplo.com            # Premium sin vencimiento
  python3 admin/premium.py alta correo@ejemplo.com 2027-07-31 # Premium hasta esa fecha
  python3 admin/premium.py baja correo@ejemplo.com
  python3 admin/premium.py lista
  python3 admin/premium.py numerar                         # da número de alumno a quien no lo tenga (por fecha de alta)

Cada alta recibe un número de alumno consecutivo (campo «num»): el 1 es quien compró primero.
La app lo muestra como el número del pasaporte. Si el correo ya tenía número, se conserva.

Usa la sesión de Firebase CLI de la cuenta dueña del proyecto (sttratup). Solo funciona desde una
computadora con esa sesión: la app no puede escribir en premium/ (lo impiden las reglas).
El alumno debe entrar con ese mismo correo y tenerlo verificado (con Google ya lo está).
"""
import json, os, sys, urllib.request, urllib.parse, datetime

PROYECTO = "vocatlas"
CUENTA = "sttratup@gmail.com"
# credenciales públicas del cliente de firebase-tools (las mismas que usa el CLI)
CID = "563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com"
CSEC = "j9iVZfS8kkCEFUPaAeJV0sAi"
BASE = f"https://firestore.googleapis.com/v1/projects/{PROYECTO}/databases/(default)/documents/premium"


def token():
    cfg = json.load(open(os.path.expanduser("~/.config/configstore/firebase-tools.json")))
    cuentas = [{"user": cfg.get("user"), "tokens": cfg.get("tokens")}] + cfg.get("additionalAccounts", [])
    c = next((a for a in cuentas if a.get("user") and a["user"].get("email") == CUENTA), None)
    if not c:
        sys.exit(f"No hay sesión de Firebase CLI con {CUENTA}. Corre en otra pestaña: firebase login:add")
    body = urllib.parse.urlencode({"grant_type": "refresh_token", "refresh_token": c["tokens"]["refresh_token"],
                                   "client_id": CID, "client_secret": CSEC}).encode()
    return json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", body))["access_token"]


def pedir(metodo, url, datos=None):
    req = urllib.request.Request(url, method=metodo, data=json.dumps(datos).encode() if datos else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json",
                                          "x-goog-user-project": PROYECTO})
    try:
        r = urllib.request.urlopen(req)
        t = r.read()
        return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        sys.exit(f"Error {e.code}: {e.read().decode()[:400]}")


def todos():
    out, tok = [], ""
    while True:
        d = pedir("GET", BASE + "?pageSize=300" + ("&pageToken=" + tok if tok else "")) or {}
        out += d.get("documents", [])
        tok = d.get("nextPageToken")
        if not tok:
            return out


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("alta", "baja", "lista", "numerar"):
        sys.exit(__doc__)
    op = sys.argv[1]
    if op == "lista":
        d = pedir("GET", BASE + "?pageSize=300") or {}
        docs = d.get("documents", [])
        for x in docs:
            f = x.get("fields", {})
            h = f.get("hasta", {}).get("timestampValue", "sin vencimiento")[:10]
            n = f.get("num", {}).get("integerValue", "-")
            print(f'{n:>5}  {x["name"].split("/")[-1]:40} {h}')
        print(f"{len(docs)} correo(s) con Premium")
        return
    if op == "numerar":
        docs = todos()
        top = max([int(x.get("fields", {}).get("num", {}).get("integerValue", 0)) for x in docs] + [0])
        sin = sorted([x for x in docs if "num" not in x.get("fields", {})], key=lambda x: x.get("fields", {}).get("alta", {}).get("timestampValue", x.get("createTime", "")))
        for x in sin:
            top += 1
            pedir("PATCH", "https://firestore.googleapis.com/v1/" + x["name"] + "?updateMask.fieldPaths=num", {"fields": {"num": {"integerValue": str(top)}}})
            print(f'{top:>5}  {x["name"].split("/")[-1]}')
        print(f"{len(sin)} número(s) nuevo(s)")
        return
    if len(sys.argv) < 3 or "@" not in sys.argv[2]:
        sys.exit("Falta el correo.")
    correo = sys.argv[2].strip().lower()
    url = BASE + "/" + urllib.parse.quote(correo, safe="")
    if op == "baja":
        pedir("DELETE", url)
        print(f"Premium quitado a {correo}")
        return
    ya = pedir("GET", url)
    if ya and "num" in ya.get("fields", {}):
        campos = dict(ya["fields"])
    else:
        top = max([int(x.get("fields", {}).get("num", {}).get("integerValue", 0)) for x in todos()] + [0])
        campos = {"num": {"integerValue": str(top + 1)}}
    campos.setdefault("alta", {"timestampValue": datetime.datetime.now(datetime.timezone.utc).isoformat()})
    if len(sys.argv) > 3:
        h = datetime.datetime.strptime(sys.argv[3], "%Y-%m-%d").replace(hour=23, minute=59, tzinfo=datetime.timezone(datetime.timedelta(hours=-6)))
        campos["hasta"] = {"timestampValue": h.astimezone(datetime.timezone.utc).isoformat()}
    pedir("PATCH", url, {"fields": campos})
    print(f"Premium activo para {correo} · alumno No. {campos['num']['integerValue']}" + (f" hasta {sys.argv[3]}" if len(sys.argv) > 3 else " (sin vencimiento)"))


if __name__ == "__main__":
    main()
