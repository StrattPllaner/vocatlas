# Plan: navegación, ancho completo, encabezado de carrera, nubes e islas

Fecha: 9 de diciembre de 2026. Diagnóstico de los siete trabajos, con archivo y línea al momento de escribirlo. Las líneas de `index.html` cambian con cada `python3 src/build.py`; las de `src/*.js` y `src/*.css` son estables.

Capturas de antes (los 5 tamaños, usuario con datos guardados): `scratchpad/pw/antes/{mapa,probar,comparar,atlas,yo,isla}.png`.

---

## Dirección visual: menos infantil, más premium

**Qué hace que se vea infantil hoy:**

1. **El borde inferior sólido «de botón de juguete».** DESIGN §7 lo pide como «Nivel 2 · táctil: borde de 2 px + borde inferior sólido de 4 px», y se repite en tarjetas, chips, opciones y en las tarjetas de Comparar (`ancho.css`: `.cx-final{border-bottom-width:calc(var(--bw,2px) + 4px)}`). Es el lenguaje de Duolingo, justo el que el usuario dijo que no quiere parecerse.
2. **Contornos oscuros gruesos de caricatura:** `#3A3026` con sombra dura `0 4px 0` en el avión, la bufanda, el encabezado de la carrera y los letreros de la ruta (`src/ruta.css`, `src/torre.js:289`).
3. **Fredoka en títulos** (`--ff`, `index.html:19`). Es una tipografía de globo, muy inflada; su peso 700 se lee como de libro para niños. Además, DESIGN §5 ya la había descartado (pedía M PLUS Rounded), pero nunca se quitó.
4. **Radios gigantes en paneles grandes:** 26 a 32 px en tarjetas que ocupan media pantalla, más «píldoras» por todos lados.
5. **Rebotes por todas partes:** `--spring: cubic-bezier(.34,1.4,.64,1)` se usa hasta en el cambio de pestaña.

**Cambios en tokens (fase 0), en un solo lugar (`:root` de `index.html`):**

- **Bordes:** `--bw` baja de 2 px a 1 px, en color de línea (no tinta). Se quita el borde inferior de 4 px como regla general. El «se hunde al tocar» se hace con `scale(.98)` y una sombra que baja.
- **Sombras de color**, no grises: `--sh-1/2/3` con el tono de tinta azul (`rgba(20,50,63,…)`) en capas suaves, y `--sh-warm` para lo que va sobre el cielo. No hay sombras duras `0 4px 0`.
- **Radios:** tokens `--r-sm 10`, `--r-md 14`, `--r-lg 20` y `--r-xl 24` (antes 16/24/32). Los paneles grandes usan 20, no 32.
- **Movimiento:** `--spring` más contenido (`cubic-bezier(.3,1.15,.5,1)`) y una curva nueva, `--glide` (`cubic-bezier(.22,.8,.2,1)`), para desplazamientos y cambios de pantalla.
- **Tipografía de títulos:** ver la propuesta abajo.

**Propuesta de fuente para títulos: Outfit** (Google Fonts, licencia SIL OFL 1.1). Cuerpo y botones siguen en Nunito, la que el usuario eligió.

- Es geométrica y limpia, con un redondeo leve en los remates. Se ve adulta sin ser corporativa, en la familia visual de Airbnb Cereal o Headspace, y no se parece a Duolingo.
- Es variable de 100 a 900: un solo archivo, y se pide solo el rango 500–800.
- Tiene todo el español (á é í ó ú ü ñ ¿ ¡).
- Hace buen par con Nunito: la geometría de una y la suavidad de la otra no compiten.
- **Descarté:**
  - Fredoka, por infantil.
  - M PLUS Rounded, la de DESIGN: también es muy redonda y en mayúsculas se ve de juguete.
  - Bricolage Grotesque, que ya se probó en noviembre: demasiado editorial para un juego.
  - Plus Jakarta Sans: muy corporativa.

**Choque con DESIGN.md.** §5 (tipografía) y §7 (formas y elevación) dicen otra cosa. Este encargo los cambia a propósito y DESIGN.md se actualiza en la fase 0, con una nota de qué cambió y por qué. Los colores y la proporción 60·30·10 no cambian.

**Pantallas que convendría ajustar después** (no se tocan en este encargo, salvo lo que use los tokens):

- La meta y el pasaporte: los boletos y sellos sí son su lenguaje, pero los bordes pueden afinarse.
- Las lecciones: tarjetas con borde grueso.
- El test de intereses.
- Probar y Comparar: tarjetas con borde inferior grueso.
- La carga.

---

## Trabajo 1 · Usar todo el ancho

**Diagnóstico:**

- **Puntos de quiebre sueltos.** Están repartidos sin tokens: 760 px en `src/ancho.css:12` (riel lateral), 1080 px en `ancho.css:27` (dos columnas), 699 y 900 px en `index.html`, 700 px en `pasaporte.css` y `ventanas.css`, y 520 y 380 px en otros.
- **Riel lateral en iPad vertical.** Por la regla de 760 px aparece en iPad vertical (820) y queda chico, encimado con el botón «Claridad» del mapa. DESIGN §6.3 dice que el riel es para pantallas de 1024 o más.
- **Las pestañas** (Probar, Comparar, Claridad y Yo) ya usan dos columnas desde 1080 px. En iPad horizontal y en computadora se ven bien. En iPad vertical son una sola columna sin límite: aceptable, pero la tarjeta de Yo queda gigante.
- **La isla de la carrera** (`src/ruta.js:113`, `src/torre.js`) es la peor:
  - el encabezado se limita a 640 px (`iso.css:212`, `.lp-head`) y la espiral es una columna de 680 px (`ruta.css:391`, `.rt7 .rt4-col`);
  - en 1440 × 900 quedan dos franjas de cielo vacías de ~380 px cada una;
  - la tarjeta de la lección (`.rt2-card`) flota sobre la espiral, tapándola.
- **El mapa de islas** ya llena la pantalla. Solo hay que mover sus controles, porque el riel los tapa.

**Reglas `max-width` (39 en `src/*.css` y 26 en el CSS propio de `index.html`).** Qué pasa con cada una:

| Regla | Ancho | Decisión |
|---|---|---|
| `index.html .vwrap` | 720 | Se queda en celular; desde tableta lo cambia `ancho.css`. Se revisa con los tokens. |
| `ancho.css .vwrap` | 1240 | Se amplía a 1320 y se quita en computadoras muy anchas (≥ 1600: 3 columnas). |
| `comparar.css .vwrap.cx2` | 1180 | Igual que `.vwrap`. |
| `iso.css .lp-head` | 640 | **Se quita**: el encabezado de carrera nuevo (trabajo 2) se acomoda solo. |
| `iso.css .lp-col` | 560 | Se queda (texto de lectura). |
| `ruta.css .rt7 .rt4-col` | 680 | Se queda para la lista; en la isla con espiral se reemplaza por la cuadrícula de 3 columnas. |
| `ruta.css .lc-wrap`, `.lc-footin`, `.din`, `ventanas.css .lc-wrap` | 560–600 | **Se quedan**: son lecciones (lectura, 60–75 caracteres). |
| `intereses.css .ipsf-in`, `explica.css .ex`, `puertas.css .pt-in`, `cuenta.css .ct-in`, `ventanas.css .ap-in` | 400–680 | Se quedan: hojas y ventanas de enfoque. |
| `index.html .ui-sheet`, `.ui-fb .in` | 560 | Se quedan como hojas, pero desde tableta horizontal la hoja de Escuelas y la de Sueldo se abren como panel lateral de 480. |
| `mine.css .pk-in`, `.pk-topin`, `.pk-barin` | 928 | Se amplían a 1200; la cuadrícula de carreras ya es `auto-fill`. |
| `mine.css .at-subin` | 680 | Subpantallas del Atlas (pasaporte, informe): a 2 columnas desde 1024. |
| `index.html .qwrap`, `.qfoot-in` | 800 | Temas: se quedan (enfoque). |
| `index.html .fl-in`, `pasaporte.css .pg` | 480–640 | Se quedan (pasaporte = enfoque). |
| `index.html .thead`, `.tbody>*` | 640–760 | Reto viejo: se quedan. |
| `index.html .pz-head` | 860 | Código viejo de la plaza (no se usa desde la ruta); se deja. |
| `index.html .hint` | 420 | Se queda (globo de ayuda). |
| `iso.css .ia`, `#kit .k-wrap` | 1180 | Catálogo interno: se queda. |
| De texto: `.qhead p`, `.soon p`, `.empty p`, `.splash .lead`, `.fhero .lead`, `.ia-h p`, `.i3-why` | 24–44 em | Se quedan: son anchos de lectura. |
| De piezas: `.cx-hex`, `.vd`, `.pt-got`, `.tw-globe`, `.sy-badge`, `.pf-sk-rb`, `.pg-ink`, `.whl-w`, `.chip`, `.cmp tbody th`, `.ch-say`, `.bt-say` | — | Se quedan: miden una pieza, no un layout. |

**Plan:**

- **Puntos de quiebre en un solo lugar** (comentario en `:root` y variables para JS en `BP`): celular < 600, tableta vertical 600–1023, tableta horizontal y computadora chica 1024–1279, y computadora ≥ 1280. Las `@media` nuevas los usan.
- **El riel lateral** sale desde 1024 px y en altura baja (≤ 480 px, celular horizontal). La barra de abajo, en celular y tableta vertical.
- **Isla de la carrera, de 1024 px en adelante:** escena a todo el ancho, con tres zonas.
  - Izquierda: la unidad actual, el avance por unidad y los botones de Escuelas y Sueldo.
  - Centro: la espiral, que la cámara deja centrada en el hueco.
  - Derecha: Rumbo con su comentario y la próxima lección, con su botón.

  Los paneles son tarjetas translúcidas sobre el cielo, no columnas sólidas.
- **Isla de la carrera en tableta vertical:** el panel de la próxima lección se acomoda abajo a lo ancho.
- **Isla de la carrera en celular:** igual que hoy, con el encabezado nuevo.

## Trabajo 2 · Encabezado de la carrera

**Diagnóstico** (`src/ruta.js:118`, estilos `.rt2-head`, `.rt2-back`, `.rt2-t`, `.rt2-pg` y `.rt8-unit` en `src/ruta.css`):

- **El botón de regresar** es de 52 px, verde de la carrera, con contorno oscuro y sombra dura. Es de otro estilo que el resto.
- **Nombre y unidad** van apilados a la izquierda, y la barra suelta se estira hasta el contador «0 de 9 lecciones». El conjunto pesa hacia la izquierda y la barra no dice nada del recorrido.
- **No se siente parte de la escena:** es una tarjeta crema con borde, pegada arriba.
- **Al entrar** de la isla del mapa a la carrera no hay continuidad: `enterPlaza()` (`index.html:5739`) acerca la cámara y abre un círculo del color de la carrera (`iris()`, `index.html:5761`).

**Plan.** Dos propuestas implementadas, que se comparan con `?hud=a` y `?hud=b`. La recomendada queda por defecto.

- **A · «Plan de vuelo».** Una franja sobria en una sola línea:
  - el botón de regresar común;
  - «DESTINO» en letra chica y espaciada, y debajo el nombre de la carrera;
  - a la derecha, «ESCALA» y la unidad actual;
  - debajo, a todo el ancho, la ruta del viaje: un tramo por lección, con los hechos llenos, el actual que late y los que faltan punteados, más un avioncito en la lección actual.

  En pantallas anchas la franja se hace más larga y la ruta muestra los nombres de las unidades como escalas.
- **B · «Instrumento».** Una cápsula compacta:
  - el botón de regresar;
  - el nombre y la unidad;
  - un instrumento redondo tipo altímetro o brújula, con la aguja en el avance y el número «3/9» al centro.

  Ocupa menos alto en celular y en pantallas anchas se queda como placa en la esquina, junto a la columna izquierda.
- **Continuidad del mapa a la carrera:**
  - el letrero de la isla en el mapa (`.mpin`) se transforma en el panel, con la View Transitions API (`document.startViewTransition` y `view-transition-name: carrera`), donde exista;
  - donde no (Safari < 18, Firefox), el respaldo es FLIP: se mide el letrero, se crea una copia y se anima su posición y tamaño hasta el panel;
  - al regresar se hace al revés;
  - con movimiento reducido no hay transición, solo un fundido corto.

## Trabajo 3 · Un solo botón de regresar

**Inventario de botones de regresar y cerrar:**

| Dónde | Clase o id | Archivo y línea | Qué hace |
|---|---|---|---|
| Pasaporte y meta | `iconbtn fl-back` `#flBack` | `index.html:4104` | Regresa un paso del flujo |
| Temas | `iconbtn` `#qback` | `index.html:4117` | Regresa al flujo |
| Isla de la carrera | `lp-back rt2-back` `#pzx` | `src/ruta.js:118` | Vuelve al mapa |
| Subpantallas del Atlas (pasaporte, informe, carrera) | `at-subh` > `ui-iconbtn` | `src/mine.js:367` | Vuelve al Atlas |
| Lección | `ui-iconbtn` `#lcX` (X) | `src/leccion.js:291` | Sale de la lección |
| Test de intereses | `ui-iconbtn` `#ipX` (X) | `src/intereses.js:51` | Sale del test |
| Test de entrada (ipsf) | `ipsf-x` (X) y `ipsf-back` | `src/intereses.js:134` y `:141` | Cierra y regresa una pregunta |
| Puertas (examen de unidad) | `pt-x` (X) | `src/puertas.js:113` | Cierra |
| Apuntes | `ap-x` (X) | `src/apuntes.js:35` | Cierra |
| Sueldo | `su-x` | `index.html:3033` (estilo) | Cierra la hoja |
| Reto viejo | `iconbtn` `#tx` (X) | `index.html:5962` | Cierra |
| Plaza vieja | `btn sm` `#pzx`, `iconbtn` `#pzcx` | `index.html:5778`, `5898`, `5910` | Código viejo; la ruta lo reemplazó |
| Selector de carreras | botón de regresar del modo editar | `index.html:13100` (`openPicker`) | Vuelve |
| Catálogo de diseño | `ui-iconbtn` `#kBack` | `index.html:14907` | Sale del catálogo |
| Hojas (`uiLayer`: escuelas, sueldo, comparar, cuenta, perfil, familia) | sin botón; se cierran con el velo o Escape | `index.html:14859` | Cierra |

**El historial no existe.** Nada usa `history.pushState` ni `popstate`. El botón atrás de Android o del navegador sale de la app, porque es una sola página con un solo estado.

**Plan:**

- **Un componente:** `NAV.backBtn(label)` y `NAV.closeBtn(label)`, con clase `.nv-back` y `.nv-x`.
  - 48 × 48, icono de flecha o X de trazo 2, color de tinta.
  - Fondo de superficie translúcida (sin vidrio, con un velo sólido al 88 %) y sombra suave.
  - Siempre arriba a la izquierda, dentro de la zona segura.
  - Se registra en `#kit`.
- **Historial propio `NAV`:**
  - Cada pantalla que se abre encima (carrera, lección, test, subpantalla del Atlas, hojas, pasaporte, temas, selector) llama a `NAV.push(nombre, alCerrar)`. Eso guarda un `history.pushState` con un número de capa.
  - El botón común llama a `history.back()`. El `popstate` cierra la capa de arriba con su propia función, así el botón atrás del navegador o de Android hace exactamente lo mismo.
  - Con una protección: si la pila está vacía y estás en una pestaña que no es el mapa, atrás regresa al mapa.
  - En el mapa, el historial ya no tiene entradas de la app y el navegador hace lo suyo.
- **Cambiar de pestaña no apila:** usa `replaceState`, para no tener que dar atrás cinco veces.
- **Deslizar desde la orilla izquierda** (iPhone, en pantallas de navegación, no en el mapa ni en la espiral, que usan arrastre):
  - un `pointerdown` a menos de 20 px de la orilla, con avance horizontal > 80 px y velocidad, hace `history.back()`;
  - mientras arrastras, la pantalla se mueve con el dedo.

  En Safari instalado como app no hay gesto propio, por eso se agrega. En Safari del navegador ya existe el gesto del sistema, que dispara `popstate` y funciona solo.

## Trabajo 4 · Moverse entre apartados

**Diagnóstico:**

- **La barra ya existe** (`#nav`, `index.html:4169`), con 5 apartados: Mapa, Probar, Comparar, Claridad (Atlas) y Yo. Cambia de pestaña con `showView()` (`index.html:6043`) y conserva el mapa (la cámara no se toca).
- **Lo que falla es todo lo que se abre encima,** porque tapa la barra:
  - la isla de la carrera (`#plaza`, con clase `lp-open` en body);
  - las subpantallas del Atlas;
  - el selector de carreras.

  Desde ahí no hay barra: hay que regresar hasta el mapa. Por eso se siente que «hay que salir».
- **El riel aparece en iPad vertical** (ver trabajo 1).
- **Los iconos** son de trazo 1.9 y el seleccionado es una píldora oscura grande que se desliza con rebote: se ve pesado.

**Plan:**

- **Se quedan los mismos 5 apartados.** Son los que la app usa de verdad, y DESIGN §6.2 ya los nombraba, salvo Comparar, que se agregó después como pestaña propia.
  - Mapa: el mundo.
  - Probar: retos y el test.
  - Comparar.
  - Claridad: el Atlas, con tu brújula y tus carreras.
  - Yo: perfil.

  «Claridad» se renombra **Atlas**. Así se llama la pantalla por dentro y en la documentación, y el número de claridad ya está en el anillo del mapa.
- **La barra ahora se ve también en la isla de la carrera y en las subpantallas del Atlas.** No se ve en lecciones, test, pasaporte, flujo de entrada, temas ni selector de carreras.
- **Estado por apartado:**
  - Si estás en la isla de Medicina y tocas Atlas, la isla se esconde sin cerrarse. Al volver a Mapa sigues en Medicina, en la misma lección de la espiral.
  - El mapa conserva cámara, zoom y Rumbo, como ya hace.
  - Las pestañas conservan su posición de desplazamiento (se guarda por pestaña).
- **Estilo nuevo:**
  - en lugar de la píldora oscura, una marca fina de color arriba del icono activo, y el icono pasa de contorno a relleno, como pide DESIGN §8;
  - fondo de superficie con sombra suave;
  - transición de 220 ms sin rebote.
- **Zonas seguras:** la barra respeta `safe-area-inset-bottom`, y el contenido deja su alto con una variable `--navh`, para que nada quede tapado.

## Trabajo 5 · Entrada al mapa a través de las nubes

**Diagnóstico.** La capa que no gusta es la que se agregó en la fase 4 del pasaporte:

- `camIntro()` en `index.html:5459`;
- las nubes `.camcl` en `index.html:177`.

Son cinco nubes planas de CSS que se abren encima del mapa. No tienen relación con las nubes del borde del mundo (`#cwall`, con sus tiras horneadas en `src/sprite.js:88`, `--cwh`, `--cwv`, …) ni con la niebla de los islotes.

**Plan:**

- **Se quita `.camcl`.** En su lugar va una «compuerta de nubes»: tres capas a pantalla completa armadas con las mismas tiras de nubes del borde del mapa (las imágenes que ya hornea `sprite.js`) y con el color de la niebla (`--fog`).
  - **Atrás:** la niebla, con un desenfoque suave.
  - **En medio:** bancos de nubes de la orilla.
  - **Al frente:** nubes grandes, más desenfocadas y que se mueven más rápido.

  Se abren a los lados (izquierda y derecha, con algo de arriba y abajo), cada capa a su velocidad.
- **Luz:** una luz cálida que se filtra al centro al abrirse (un degradado radial que aparece y se va).
- **Un solo movimiento:** la cámara empieza ya en movimiento desde el archipiélago completo y sigue hasta la isla. 2.1 s en total.
- **Solo GPU:** cada capa se dibuja una vez y se mueve con `transform` y `opacity`. El SVG del mapa no se repinta, porque está en modo gesto.
- **Se puede saltar:** un toque lo corta todo.
- **Movimiento reducido:** nada; la entrada es directa.
- **Entrada a la carrera:** el círculo de color (`iris`) se cambia por el mismo lenguaje. La cámara se acerca a la isla, las nubes la tapan rápido y se abren ya sobre la isla de la carrera, con el letrero transformándose en el encabezado (trabajo 2).
- **Medición:** `qa/perf-mapa.mjs` con un modo nuevo `INTRO=1`, que mide los cuadros de la entrada.

## Trabajo 6 · Isla de la carrera saturada

**Diagnóstico** (`src/torre.js:110-142`, `ground()`):

- **Objetos:** `want=Math.round(vw*vh/9500)`, que en 1440 × 900 da unos 136. Se ponen al azar uniforme con una distancia mínima de 16.
- **Árboles:** cada punto es árbol con 62 % de probabilidad (`u<.62`).
- **Decoración del bioma** (`B.deco`, `src/iso-env-old.js:56-59`: flores, arbusto, banca, farol, letrero…): va al azar en medio del pasto.
- **Manchas:** 60, chicas (radio 14–40), con tres colores.
- **Resultado:** un tapiz parejo sin lugares.

El mapa de islas (`src/islas3.js`, `iso-map.js`) también reparte árboles, pero con mucha menos densidad, porque cada isla es chica. Se revisa con el mismo criterio.

**Plan.** Reescribir el reparto en `ground()`:

1. Muestreo de disco de Poisson determinista (con la misma semilla de hoy) para elegir de 5 a 9 centros de arboleda, separados por al menos 170 unidades.
2. Cada arboleda tiene de 3 a 7 árboles a menos de 50 del centro, de una o dos especies del bioma, con tamaños variados.
3. Zonas libres: un círculo alrededor del edificio y del inicio de la espiral (radio 150), y el borde de playa.
4. Bancas y faroles solo en una plaza junto al edificio, en un anillo a un lado y alineados.
5. Manchas: de 6 a 9, grandes (radio 60–120) y con opacidad baja.
6. Rocas y palmeras solo en la orilla, en grupitos de 2 o 3.

Meta: entre 50 y 70 % menos objetos. Se cuentan antes y después en 5 carreras de biomas distintos: Medicina (jardín), Mecatrónica (industria), Computación (vidrio), Derecho (ciudad) y Arquitectura (barrio).

## Trabajo 7 · Verificación

- Capturas de cada pantalla tocada en 360 × 740, 390 × 844, 820 × 1180, 1180 × 820 y 1440 × 900, en claro y oscuro, con un usuario con datos.
- **Recorrido solo con la navegación nueva y el botón de regresar.** `qa/navegacion.mjs` (nuevo) entra y sale de cada apartado, de la carrera, de una lección, del test y del pasaporte. También usa `page.goBack()` (el botón atrás) y comprueba que la app no se cierre, que el estado se conserve y que no haya errores.
- **Movimiento reducido.**
- **Rendimiento con CPU 4×:**
  - entrada con nubes;
  - paso del mapa a la carrera;
  - cambio de pestaña.
- Las pruebas de `qa/` que ya existen.

## Orden de las fases

| Fase | Qué |
|---|---|
| 0 | Tokens: puntos de quiebre, bordes, sombras, radios, curvas y fuente de títulos. DESIGN.md se actualiza. |
| 1 | Botón de regresar único, historial y gesto (trabajo 3). |
| 2 | Navegación siempre disponible y estado por apartado (trabajo 4). |
| 3 | Encabezado de carrera A y B, y transición de elemento compartido (trabajo 2). |
| 4 | Ancho completo: isla de la carrera en 3 columnas, revisión de `max-width`, riel (trabajo 1). |
| 5 | Entrada a través de las nubes (trabajo 5). |
| 6 | Islas menos saturadas (trabajo 6). |
| 7 | Verificación completa y resumen (trabajo 7). |

---

## Bitácora

(se llena al cerrar cada fase)

### Fase 0 · Tokens (hecha)
- Títulos y botones en **Outfit**; Fredoka fuera. `--spring` y `--e-in` sin rebote fuerte; tokens nuevos `--glide`, `--rad-*`, `--shc-1/2/3` y `--hair` (también en oscuro).
- `--depth` de 4 a 2 px: el borde inferior «de juguete» queda como un filo fino en toda la app sin rehacer cada pantalla. `.ui-btn` suma una sombra suave de su color.
- DESIGN.md §5 y §7 llevan la nota de qué cambió y por qué.

### Fase 1 · Regresar (hecha)
- `src/nav.js` y `src/nav.css`: `NAV.btn("back"|"x", id, texto)` es el único botón. Reemplaza a `#pzx` (isla), `.at-subh` (subpantallas del Atlas), `#lcX` (lección), `#ipX` e `.ipsf-x` (tests), `.pt-x` (puertas), `.ap-x` (apuntes), `#pkBack` (selector), `#flBack` (pasaporte), `#qback` (temas), `#tx` (reto) y `#kBack` (catálogo). Está en `#kit` › Navegación.
- **Historial con una sola entrada «guardia».** Primero se intentó apilar una entrada por pantalla, pero no es confiable: `history.back()` es asíncrono y Chrome se salta las entradas agregadas sin un toque.
  - La pila propia (`NAV.push` / `NAV.drop`) lleva la isla, la lección, los tests, el reto y toda capa de `uiLayer` (hojas y subpantallas; los avisos no).
  - Cualquier atrás consume la guardia, cierra lo de arriba con su propia función y la vuelve a poner.
  - Sin capas, se usa el botón de regresar visible (flujo, temas, selector). Si tampoco hay, desde una pestaña se vuelve al mapa.
  - En el mapa, el primer atrás avisa «Toca atrás otra vez para salir» y el segundo sale.
- **Gesto de la orilla izquierda:** solo en iPhone con la app instalada (`navigator.standalone`), donde Safari no trae el gesto propio; en el navegador ya existe y dispara `popstate`. La capa sigue al dedo y se suelta con más de 80 px. No aplica en el mapa sin capas, para no pelear con el arrastre.
- Probado en WebKit 390 × 844:
  - Atlas → atrás → Mapa.
  - Isla → lección → atrás cierra la lección → atrás cierra la isla → atrás avisa → atrás sale.
  - Pasaporte de sellos, selector de carreras y test de intereses se cierran con atrás.

### Fase 2 · Moverse entre apartados (hecha)
- **La barra `#nav` vive ahora en `<body>`** (la mueve `NAV` al arrancar). Así queda encima de la isla de la carrera y de las subpantallas.
  - Se esconde sola (`body.nv-on`, lo calcula `NAV.sync`) en la lección, los tests, el reto, el flujo de entrada y pasaporte, los temas y el selector de carreras.
- **Secciones (5):** Mapa, Probar, Comparar, Atlas y Yo. «Claridad» pasa a **Atlas**, su nombre en todo el proyecto; la claridad ya vive en el anillo del mapa.
- **Estado por sección:**
  - Cada capa de la pila recuerda su pestaña. Si estás en la isla de Medicina y tocas Atlas, la isla se esconde (`.nv-away`) sin cerrarse; al tocar Mapa vuelve igual (lección elegida, espiral, cámara).
  - Tocar Mapa otra vez con la isla abierta regresa al mapa, como tocar la pestaña activa en cualquier app.
  - Atrás solo cierra capas de la pestaña que ves; si la de arriba es de otra pestaña, primero te lleva al mapa.
  - Las pestañas conservan su desplazamiento (cada `.view` es su propio contenedor y solo se rearma si cambió algo).
- **Riel:** desde 1024 px o con el celular acostado (≤ 480 px de alto); antes salía desde 760 y quedaba apretado en iPad vertical, que ahora usa la barra de abajo.
- **Estilo:**
  - superficie translúcida con línea fina y sombra suave;
  - una pastilla tenue que se desliza (sin rebote, `--glide`);
  - el icono activo se rellena con un toque de terracota;
  - letras en Outfit.

### Fase 3 · Encabezado de la carrera (hecha)
Dos propuestas reales en `src/ruta.js` (`hudIn`) y `src/ruta.css` (sección «encabezado de la carrera»). Se cambian con `?hud=a` o `?hud=b`.

- **A · Plan de vuelo (la recomendada, activa por defecto):**
  - «DESTINO» y el nombre de la carrera a la izquierda.
  - «ESCALA 2 DE 4» y la unidad a la derecha.
  - Debajo, la ruta: un tramo por lección, agrupados por unidad, con los hechos en el color de la carrera y el actual marcado con un punto que respira suave (quieto con movimiento reducido). Los «pronto» van punteados, y al final la cuenta «4/9».
- **B · Instrumento:**
  - la escala arriba, el nombre y la unidad;
  - a la derecha, un altímetro de 270° con una marca por lección, el arco del avance en el color de la carrera y un punto en la posición actual;
  - «4/9» al centro.
- **Por qué A:**
  - Se lee como viaje (de dónde a dónde) sin explicación.
  - Cada lección es visible, así que se entiende cuántas faltan y en qué unidad.
  - Los dos textos (destino y escala) tienen jerarquía clara.
  - B es más compacta y bonita, pero el altímetro no dice cuántas lecciones tiene cada unidad, y su número es chico en celular.
- **Ambas comparten el lenguaje:**
  - panel translúcido sobre el cielo, línea fina y sombra suave;
  - sin contorno oscuro ni sombra dura;
  - el color fuerte solo en el avance;
  - el botón de regresar común.

  Altura en celular: 64 px (antes ~66 con la barra suelta).
- **La transición de elemento compartido** (el letrero de la isla del mapa se vuelve este panel) se hace en la fase 5, junto con la entrada por nubes a la carrera, porque las dos ocurren en el mismo momento y reemplazan al círculo de color.

### Fase 4 · Usar todo el ancho (hecha)
- **Isla de la carrera, desde 1024 px, en tres zonas sobre la escena,** que sigue de orilla a orilla:
  - **Encabezado:** arriba, entre el riel y el panel derecho.
  - **«Tu ruta»:** a la izquierda, cada unidad con su número (o palomita), su nombre, «2 de 3» y su barra. Tocarla lleva la espiral a esa unidad. Debajo, «Dónde estudiarla» y «Cuánto se gana».
  - **Panel derecho:**
    - lo que dice Rumbo según tu avance (empezar, escala nueva, cuántas faltan, terminada);
    - la siguiente lección con su unidad, sus minutos y el botón.
  - Paneles de 280 px (iPad horizontal) y 320 px (≥ 1280).
- **Tableta vertical:** una fila abajo, sobre la barra, con Rumbo, lo que dice y la siguiente lección con su botón. El botón del globo de la espiral se esconde ahí para no repetir.
- **Celular:** sin cambios de acomodo; ahí todo está en la escena.
- **Pestañas:** las dos columnas arrancan en 1024 (antes 1080), igual que el riel.
  - El selector de carreras pasa de 928 a 1200 px.
  - Las subpantallas del Atlas, de 680 a 960 en ancho, con el texto limitado a 68 caracteres.

### Fase 5 · Entrada a través de las nubes (hecha)
- **Se quitó la capa `.camcl`** de cinco nubes planas. En su lugar va la compuerta de nubes (`src/nubes.js` y `src/nubes.css`), armada con las tiras de nubes horneadas de la orilla del mundo (`#cwall`, de `sprite.js`) y el color de su niebla.
  - **Atrás:** una niebla que se desvanece.
  - **En medio:** dos bancos de nubes que se abren a los lados.
  - **Enfrente:** dos bancos más grandes y desenfocados (7 px) que se van más rápido (paralaje).
  - **Luz:** una luz cálida que se cuela al centro al abrirse; en oscuro, azul tenue.
- **Un solo movimiento:** las nubes se abren mientras la cámara avanza del archipiélago a tu isla, 1.9 s en total.
  - Un toque o una tecla lo salta, y la cámara queda en su destino.
  - Con movimiento reducido no hay nubes.
  - Las nubes se animan solo con `transform` y `opacity` en CSS (compositor); el mapa no se repinta.
- **Entrar y salir de una carrera usa el mismo lenguaje** en lugar del círculo de color (`iris`).
  - La cámara se acerca, las nubes llegan desde los lados y se abren sobre la isla de la carrera.
  - **Elemento compartido:** el letrero de la isla en el mapa (`.mpin .pl`) vuela por encima de las nubes y se vuelve el nombre del encabezado; al regresar, el nombre vuelve a ser el letrero.
  - **Por qué FLIP y no la View Transitions API:** `startViewTransition` congela la página en una captura mientras dura la transición, así que las nubes y la cámara se detendrían justo en ese momento. Se usa FLIP con la Web Animations API, que corre en todos los navegadores y no detiene nada.
  - **Lo pesado se hace con la pantalla tapada:** armar la isla (`buildPlaza`), quitar `body.lp-open` y volver a dibujar el mapa. El tirón queda escondido.
- **Rendimiento:** `qa/perf-transiciones.mjs`, Chrome real 360 × 740 con CPU 4×, mismo método que `perf-mapa`. «Visible» = peor cuadro con algo moviéndose en pantalla.

  | Transición | Antes: peor cuadro | Antes: fps | Ahora: peor visible | Ahora: fps |
  |---|---|---|---|---|
  | Entrada al mapa | 33 ms | 59.6 | 50 ms | 58.5 |
  | Mapa → carrera | **583 ms** | 33 | **50 ms** (lo pesado, tapado) | 40 |
  | Carrera → mapa | 300 ms | 52.6 | **33 ms** | 52 |

- **Cambio de pestañas.** Medido con `probe2` por pestaña; «primero» es el costo de cambiar y «después» el peor cuadro de los 25 siguientes.

  | Medición | Antes | Ahora |
  |---|---|---|
  | Primera visita: costo del cambio | 96–226 ms | 34–88 ms |
  | Primera visita: peor cuadro después | 213–500 ms | 19–45 ms |
  | Segunda visita: costo del cambio | 23–196 ms | 18–58 ms |
  | Segunda visita: peor cuadro después | 188–399 ms | 17–33 ms |

  Tres causas, todas previas a este encargo:
  1. `#app[data-v]:not([data-v=map]) #v-map *{animation-play-state:paused}` invalidaba el estilo de cada nodo del mapa en cada cambio. Ahora `#v-map.cv-off{content-visibility:hidden}`, puesto por `showView` al terminar el deslizamiento.
  2. `showView` cambiaba las clases de `#v-map` y luego forzaba un acomodo. El mapa ya no entra en ese bucle: siempre está armado.
  3. Las pestañas iban con `display:none` y había que recalcular y acomodar todo al volver. Ahora las de atrás siguen armadas con `content-visibility:hidden` (además conservan su desplazamiento). Se arman de antemano en ratos libres con el mapa quieto (`prewarm`).
  - Los avisos usaban `body:has(#app[data-v=map])`; ahora `body.on-map`.
  - Regresar al mapa todavía cuesta ~100 ms con CPU 4× (volver a pintar el mapa); queda como pendiente.

### Fase 6 · Islas de carrera menos saturadas (hecha)
- **`ground()` en `src/torre.js` reescrito:**
  - **Manchas:** de 60 chicas a 9 posibles, grandes (radio 62–124) y suaves (opacidad .42; tierra .24).
  - **Arboledas:** centros por disco de Poisson determinista (semilla de la carrera, como antes; la misma carrera da la misma isla), separados al menos 175. Cada una con 3 a 7 árboles a 24–64 del centro, de una especie principal por bioma (redondo, pino o palmera) y a veces un arbusto de orilla. Tamaños 1.0–1.28 en el árbol central y un poco menores alrededor.
  - **Libre:** un radio de ~195 alrededor del edificio y del arranque de la espiral.
  - **Placita:** frente al edificio, un farol en cada punta y dos bancas; un letrero, caja o cono solo si el bioma lo trae. Ya no hay bancas ni faroles sueltos en el pasto.
  - **Orilla:** de 1 a 4 grupitos de 2 o 3 palmeras y rocas sobre la arena, según el tamaño de la pantalla.
- **Objetos sobre el suelo, antes → después** (`.tw-ground > g`):

  | Carrera (bioma) | 1440 × 900 | 820 × 1180 | 390 × 844 |
  |---|---|---|---|
  | Medicina (jardín) | 96 → 37 | 55 → 26 | 27 → 17 |
  | Mecatrónica (industria) | 96 → 39 | 55 → 28 | 27 → 13 |
  | Computación (vidrio) | 96 → 40 | — | 27 → 16 |
  | Derecho (ciudad) | 96 → 39 | — | — |
  | Arquitectura (barrio) | 96 → 35 | — | 27 → 12 |

  Es 58–64 % menos en computadora, ~50 % en iPad y 37–56 % en celular (ahí la placita y la orilla pesan más). Las celdas con «—» no se midieron.
- **Antes y después** de las cinco carreras en `docs/capturas/arboles-antes-despues.png`: arriba antes, abajo después.
- **El mapa de islas** no se tocó: cada isla trae de 2 a 5 árboles ya agrupados junto a su edificio, y no está saturada.

### Fase 7 · Verificación (hecha)
- **Prueba nueva:** `qa/mapa-personal/navegacion.mjs`, 24 revisiones por tamaño. Recorre la app solo con la barra, el botón de regresar y el atrás del navegador.
  - Pasa en los cuatro tamaños de `lib.mjs` (360, 390, iPad, computadora) en claro, y en 390 y computadora en oscuro.
  - **Encontró un error:** en computadora el riel tapaba el botón de regresar de las subpantallas del Atlas (`.at-sub`). Arreglado: con riel, la subpantalla empieza a su derecha.
  - No toma en cuenta el aviso de three.js cuando Chrome sin pantalla no tiene WebGL. La app ya lo maneja: los dos usos de WebGL están en `try` y caen a la imagen fija.
- **Movimiento reducido** (Android, iPad, computadora): al entrar y salir de una carrera no aparecen ni nubes ni círculo. El cambio es directo y sin errores.
- **Usuario con avance guardado** (medicina 4/9, computación 2/9, derecho 1/9): mapa, isla, Atlas y Yo, revisados en 360 × 740, 390 × 844, 820 × 1180, 1180 × 820 y 1440 × 900, claro y oscuro. Sin errores en consola y nada tapado ni cortado.
- **Pruebas que ya existían:**
  - `tema.mjs`: pasa.
  - `v3.mjs`: falla, pero ya fallaba antes de este encargo. Espera `.lp-n.s-cur`, que tampoco existe en la versión anterior. Queda pendiente actualizarla.
  - `flow.mjs` y `ambiente.mjs`: ya fallaban antes con `#zin` y `#addCar`.
- **Cambio de pestaña, segunda vuelta.** Medido con `probe`, CPU 4×.
  - **Antes de esta vuelta:** el código costaba 40–75 ms por cambio.
  - **Ahora:** 6–10 ms. Tres cambios:
    1. El deslizamiento quita su clase al terminar, así que ya no hay que forzar un acomodo (`void offsetWidth`) en cada cambio. Solo se fuerza si se interrumpió uno a medias.
    2. `prewarm` arma las pestañas en ratos libres. Se vuelve a pedir cada vez que regresas al mapa o sales de una carrera, porque el avance cambia y las deja viejas. Espera si el mapa se mueve, si hay una carrera abierta o si acabas de cambiar de pestaña.
    3. Los datos regionales de `toLocaleString("es-MX")` se cargan en un rato libre. Antes costaban ~40 ms en la primera visita a Comparar.
  - **Lo que queda:** pintar la pestaña que aparece, con un peor cuadro de 67–100 ms con CPU 4× (≈ 17–25 ms en un teléfono real). Antes de todo el encargo eran 188–500 ms.

## Resumen final

| Trabajo | Estado | Dónde |
|---|---|---|
| 1. Pantalla completa y adaptable | Hecho | Tokens de corte (600 / 1024 / 1440), mapas de orilla a orilla, riel desde 1024, dos columnas en Atlas, Yo y Comparar, tres zonas en la isla de carrera en pantallas anchas, textos de 60–75 caracteres (`ch`) |
| 2. Encabezado de carrera | Hecho | Dos propuestas: **A** (plan de vuelo: destino, escala y tramos) y **B** (instrumento). Se recomienda y queda activa la **A**; `?hud=b` muestra la otra. Cambio de pantalla con elemento compartido por FLIP (por qué no View Transitions: fase 5) |
| 3. Un solo botón de regresar | Hecho | `NAV.btn` de 48 px en `#kit`. La X solo cierra. Pila propia. El atrás del navegador y el de Android nunca sacan de la app por accidente: en el mapa, el primero avisa. Deslizar desde la orilla izquierda en iPhone instalado |
| 4. Barra de secciones | Hecho | Abajo en celular y riel en pantallas anchas, cinco secciones. Se esconde en lección, reto, test, pasaporte y pantallas a pantalla completa. Cada sección guarda su estado (isla abierta, desplazamiento). Respeta las zonas seguras |
| 5. Entrada por las nubes | Hecho | `src/nubes.js` y `src/nubes.css`, 1.9 s, se puede saltar, solo `transform` y `opacity`, nada con movimiento reducido. El paso a la carrera usa el mismo lenguaje |
| 6. Isla de carrera menos cargada | Hecho | 58–64 % menos objetos en computadora, ~50 % en iPad y 37–56 % en celular. Arboledas por Poisson, placita, manchas grandes, resultado siempre igual |
| 7. Verificación | Hecho | Esta sección |

**Rendimiento** (Chrome real, 360 × 740, CPU 4×; «antes» = commit ef7f386, peor cuadro con algo moviéndose):

| Transición | Antes | Ahora |
|---|---|---|
| Entrada al mapa | 33 ms (59.6 fps) | 33–50 ms (59 fps) |
| Mapa → carrera | 583 ms | 50 ms |
| Carrera → mapa | 300 ms | 33 ms |
| Cambio de pestaña | 188–500 ms | 67–100 ms (cuesta pintar la pestaña nueva) |

**Pendiente, para otra vuelta:**
- **Pantallas que todavía no llevan el estilo nuevo:**
  - meta y pasaporte del perfil (siguen con bordes gruesos);
  - lecciones;
  - el test de intereses;
  - las tarjetas de Probar y Comparar;
  - la pantalla de carga.
- **Mapa:**
  - regresar al mapa cuesta ~100 ms con CPU 4×, porque hay que volver a pintarlo;
  - el horneado de imágenes del mapa (SVG → PNG, ~120 ms por imagen con CPU 4×), que ya existía, puede tirar un cuadro si se cambia de pestaña desde código sin tocar la pantalla. Con toques reales espera.
- **Pruebas:** actualizar `v3.mjs`, `flow.mjs` y `ambiente.mjs` a los selectores actuales.
- **Deslizar desde la orilla:** se probó solo con `?swipe=1` en el emulador, falta probarlo en un iPhone real instalado.

## Dic 2026 · Yo y Probar remodelados (v94–v95)

**Yo (src/perfil.js, perfil.css):** portada de cielo con Rumbo en su isla y un **rango de explorador** (Grumete → Marinero → Navegante → Capitán → Almirante) que sube con las lecciones terminadas de verdad, con barra hacia el siguiente rango. Debajo, cuatro fichas de color (claridad en anillo, lecciones, carreras probadas, sellos) que cuentan hacia arriba al abrir. El pasaporte en chiquito (con sus cinco sellos) abre el pasaporte para editar. Vitrina de Rumbos sin bordes gruesos y con barra de colección. «Tu siguiente misión» con botón «Ir al mapa». Ajustes sin cambios. En pantallas anchas la portada va a todo lo ancho.

**Probar (renderProbar en index.html, src/probar.css):** pista de luces (una por carrera de tu mapa; las probadas se encienden), carta grande del siguiente reto en el color de la carrera con su ilustración (media/sym) flotando, y la baraja: una carta por carrera que se reparte al entrar; las probadas muestran su reacción y «Repetir». Se agregaron los íconos `play`, `bolt` y `refresh`.

Se respetan modo oscuro y movimiento reducido; `navegacion.mjs` pasa en m390 y desk, claro y oscuro.

## Dic 2026 · «Que enganche ver cada parte» (v96–v97)

- **Lecciones:** racha de aciertos (flamita «×N» que se enciende desde 2 seguidos y arde a partir de 4), segmentos que brincan al avanzar, y una **pantalla de premio** antes de volver al mapa: 1–3 estrellas por aciertos, mejor racha, **días seguidos** y la barra de rango que se llena en vivo (subir de rango = confeti). Cerrar con X o atrás durante el premio cuenta la lección igual. Días seguidos en `S.days` (fechas locales, máx. 60; validadas al cargar).
- **Yo:** chip de días seguidos junto al rango.
- **Atlas:** «+N % desde tu última visita» (se recuerda en `localStorage.vocatlas_clv`); calificar el interés del día da chispas, salto y sonido; barra «Hoy: X de N» y «¡Día completo!» con confeti. Al calificar, la pestaña ya no repite animaciones ni el llenado del anillo.
- **Comparar:** el marcador cuenta hacia arriba, el «VS» late y elegir «¿cuál te late más?» hace saltar la carta con chispas de su color.
