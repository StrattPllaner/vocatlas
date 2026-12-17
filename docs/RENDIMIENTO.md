# Rendimiento y presupuesto de peso

## Para quién medimos

Usamos la referencia de la industria: *The Performance Inequality Gap, 2026*, de Alex Russell
(https://infrequently.org/2025/11/performance-inequality-gap-2026). Su celular de referencia es un Galaxy A24 4G con una red de
9 Mbps de bajada y 100 ms de latencia, que corresponde al 75 % de los usuarios. Para que una página basada en JavaScript abra
en 3 s, su presupuesto es de unos 620 KB de JS, y él mismo lo llama «generoso». En celulares baratos el JavaScript es el recurso
más caro: hay que descargarlo, leerlo y ejecutarlo, mientras que CSS e imágenes cuestan menos por cada KB.

Vocatlas apunta también a prepas públicas, así que medimos con dos perfiles:

| Perfil | Red | CPU |
|---|---|---|
| p75 (referencia) | 9 Mbps / 3 Mbps, 100 ms | 4× más lenta |
| prepa pública | 1.6 Mbps / 750 kbps, 150 ms («Slow 4G» de Lighthouse) | 6× más lenta |

## El presupuesto

`python3 src/build.py` mide cada pieza comprimida con gzip, igual que la sirve GitHub Pages. Si una pieza pasa de su aviso lo
señala, y si pasa de su tope el build falla.

| Pieza | Aviso | Tope |
|---|---|---|
| `index.html` (marcado y estilos) | 145 KB | 155 KB |
| `app/vocatlas.<huella>.js` (código) | 525 KB | 560 KB |
| Cada carrera en `datos/carreras/*.json` | — | 60 KB |

Los topes se fijan un poco arriba del peso actual. Cuando algo los rebase, la solución es sacar algo de la primera carga, no
subir el número.

**El contenido de las carreras no tiene tope total.** Cada carrera se descarga solo cuando alguien la abre, así que agregar
carreras o lecciones no hace más lenta la apertura de la app. El tope de 60 KB es por carrera, para que abrir una no tarde.

## Qué se hizo (v143, dic 2026)

1. **La app ya no se descarga dos veces.** Para saber si había versión nueva, la app volvía a bajar la página completa
   (~700 KB) a los 4 s de abrir, al regresar a la pestaña y cada 5 minutos: en media hora eran unos 4 MB. Ahora consulta
   `version.json`, que pesa unos cuantos bytes, y compara con la versión escrita en el código.
2. **El código está en su propio archivo con huella** (`app/vocatlas.<huella>.js`). El navegador lo lee mientras llega
   la página, guarda el código ya compilado para la siguiente visita y el service worker lo sirve sin ir a la red.
   Si una versión nueva solo cambia estilos o marcado, ya no se vuelve a bajar el código.
   - Los estilos se quedaron dentro de la página porque, como archivo aparte, en red lenta la pantalla de carga salía 0.6 s
     después.
3. **Los mapas de «Tus lugares» se cargan aparte** (`datos/geo/mapa.json`, 43 KB comprimidos). Se descargan al abrir el
   pasaporte (`GEO.pre`/`GEO.need`). En la app solo quedan los nombres de los países.

### Medición (mediana de 5 aperturas en frío)

| | Antes (v142) | Ahora |
|---|---|---|
| Datos en la primera apertura (p75) | 1,471 KB | 734 KB |
| Cada revisión de versión | ~700 KB | < 1 KB |
| Trabajo largo en el hilo principal (p75) | 749 ms | 451 ms |
| Tarea más larga (p75 / prepa) | 342 / 517 ms | 231 / 354 ms |
| Pantalla de carga visible (p75 / prepa) | 0.49 / 1.10 s | 0.52 / 1.11 s |

El tiempo hasta terminar la carga no cambió, porque la pantalla de carga dura al menos 2.8 s a propósito, por su animación.

Las pruebas que se corrieron están en el scratchpad de la sesión: `carga.mjs` (perfiles de arriba), `repite.mjs` (segunda
visita), `mp/lugares.mjs` (mapa perezoso y revisión de versión), `offline.mjs` (Chrome, WebKit y sin red) y
`qa/mapa-personal/navegacion.mjs`.

## Lo que sigue: partir el código

Hoy los 510 KB de código se bajan y se ejecutan antes de la primera pantalla, aunque la persona no abra Comparar, Perfil
o Escuelas. El siguiente paso es partirlo en piezas:

- **Núcleo:** arranque, mapa, Rumbo y navegación.
- **Por pantalla:** pasaporte (es la primera pantalla de quien llega nuevo, así que se precarga en ese caso), perfil y
  armario, comparar, escuelas y sueldos, lecciones, familia y cuenta.

Ya está comprobado que es viable: los 648 nombres de nivel superior del código no chocan con ninguna propiedad de `window`
en Chrome ni en WebKit, así que el código puede salir de la función envolvente y repartirse en varios `<script>` sin
renombrar nada. Lo delicado son las llamadas síncronas del núcleo a funciones de otros módulos, que esperan un valor de
regreso (`PAS.shell`, `rateHTML`…). Hay que revisarlas una por una antes de mover cada módulo.
