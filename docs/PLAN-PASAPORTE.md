# Plan: pasaporte, mapa fluido, entrada al mapa y Rumbo

Fecha: 9 de diciembre de 2026. Diagnóstico de los cinco trabajos, con archivo y línea al momento de escribirlo. Las líneas de `index.html` cambian con cada `python3 src/build.py`; las de `src/*.js` son estables.

## Orden de las fases

El orden no sigue la numeración del pedido, porque unas piezas dependen de otras:

| Fase | Trabajo | Por qué va aquí |
|---|---|---|
| 1 | 4. Rumbo habla en cada burbuja | El pasaporte nuevo lo usa en cada paso. |
| 2 | 5. Brazos en reposo | Se ve en todas las pantallas, incluido el pasaporte. |
| 3 | 2. Lag del mapa | El zoom de entrada necesita la cámara ya afinada. |
| 4 | 3. Zoom cinematográfico al abrir | Usa la cámara de la fase 3. |
| 5 | 1. Pasaporte como juego, con mapa de México | Usa todo lo anterior. |

Cada fase cierra con su commit y una nota en este documento.

---

## Trabajo 4 · Rumbo no mueve la boca con la burbuja

**Causa.** El motor de Rumbo solo anima la boca si el ánimo es `"talk"`:

- `src/rumbo.js:967`: `if(g.mouth&&mood==="talk"){…}`. La boca de habla (`data-p="talk"`) también se muestra solo con ese ánimo (`src/rumbo.js:964`, fundido de bocas por `d.w.indexOf(mood)`).
- En el modelo U (el de toda la app), la sonrisa y las mejillas se apagan solo con `FM.talk` (`src/rumbo.js:945`).
- `say()` del flujo (`index.html`, `function say(t,m,act)`) pone `"happy"`, `"idle"` o `"think"`, nunca `"talk"`. Lo mismo pasa con el pasaporte (`src/pasaporte.js`, `talk()`), las puertas (`.pt-say`), el explicador (`.ex-say`), la carga (`#btSay`), el armado del mapa (`#mkSay`) y el chat de lecciones (`src/leccion.js:66`, `say("rb",…)`).
- Solo `VOZ.say` (`src/voz.js:38`) pone `"talk"`, pero entonces pierde la expresión: Rumbo habla siempre con cara neutra.
- Cuando no hay formas de boca de VOZ (`wr.__vis`), la boca abre y cierra con un seno fijo de 3.6 Hz (`src/rumbo.js:967`): un metrónomo.

**Qué voy a hacer.**

1. **Separar «hablar» del ánimo.** Cada `.rb` puede tener `__talk = {s: horario, t0, fin}`. Mientras dura:
   - se muestra la boca de habla encima;
   - se apagan las demás bocas y la sonrisa del modelo U;
   - ojos y cejas siguen el ánimo (feliz, curioso, preocupado).
2. **Una sola función central, `RUMBO.talk(rb, texto, opciones)`.**
   - Arma un horario de aperturas a partir del texto: las vocales abren distinto (a > o > e > i > u, la o y la u más angostas), las consonantes casi cierran, la m, la b y la p cierran del todo, y hay pausas en comas y puntos.
   - La duración depende del largo del texto: unos 60 ms por letra, entre 0.9 y 7 s.
   - Al terminar, la boca vuelve a la del ánimo con un fundido corto.
   - Si VOZ manda `__vis`, esa forma manda.
   - Acepta `cps` (letras por segundo) para ir al paso de un texto que se escribe letra por letra.
3. **Mientras habla:** un movimiento leve de cabeza (inclinación y asentir) y las cejas suben un poco en las vocales abiertas.
4. **Conexión automática.** Un `MutationObserver` vigila los globos conocidos (`.sc-say`, `.ch-say`, `.hb-say`, `.pt-say`, `.ex-say`, `.vz-globo`, `#btSay`, `#mkSay`, mensajes `.lc-msg.is-rb` y avisos `.ui-toast`). Cuando cambia el texto, busca el Rumbo más cercano y llama a `RUMBO.talk`. Así ninguna burbuja futura se queda sin boca. Además, `say()` y VOZ lo llaman directo.
5. **Revisión modelo por modelo** (U, T, S, P, O, R) en `#rumbo`: la boca dentro de la cara y sin tapar nada.

## Trabajo 5 · Los brazos se ven colgando

**Causa.** El modelo U (toda la app) no tiene brazos: tiene manos flotantes (`rk-handL` y `rk-handR`, `src/rumbo.js:647`). En reposo:

- se ponen «colgando» a propósito: dedos hacia abajo, girados casi 200° (`src/rumbo.js:855`, `hl.r+=hgL*(196+sw)`);
- su único movimiento es un vaivén igual en las dos (`fl2` y `fl3`, `src/rumbo.js:844`).

Los modelos con brazo (S, P, O, R y la versión sin manos) tienen el ángulo de reposo en 0 (`aL=0,aR=0` antes de `src/rumbo.js:809`): el brazo cae recto.

**Qué voy a hacer.**

- **Modelo U:** manos relajadas a los costados, un poco hacia afuera y a la altura de la cadera, con la palma mirando al cuerpo y los dedos sueltos hacia abajo y afuera (unos 150° en vez de 200°). Así se lee un codo doblado aunque no haya brazo.
- **Modelos con brazo:** ángulo de descanso de 12 a 16° hacia afuera.
- **Balanceo de reposo asimétrico**, atado a la respiración del cuerpo (el ciclo de 3.4 s que ya existe): la mano izquierda va un cuarto de ciclo atrás y con otra amplitud que la derecha.
- Las acciones (caminar, saltar, celebrar, hablar) suman sobre esta pose en vez de partir de «colgando».
- Se revisan las uniones con `qa/uniones.js` y en `#rumbo` modelo por modelo.

## Trabajo 2 · Lag del mapa al hacer zoom y al moverlo

**La hipótesis del pedido no aplica tal cual.** El mapa de la app no usa el visor de `src/iso-map.js` (ese solo se usa en `#art`). Usa su propia cámara en `index.html` (`commit()`, `apply()`, `zoomAt()` y `momentum()`). Esa cámara ya mueve el mapa con `translate3d` y `scale` de CSS sobre capas con `will-change: transform`. Al soltar el gesto, redibuja una sola vez a la escala nueva (`idleCommit`). Ya tiene inercia al arrastrar y lee el tamaño del mapa una sola vez (`boxR()`).

**Medición antes** (`qa/perf-mapa.mjs`: Chrome, 360 × 740 con toque, CPU 4× más lento, 12 s de arrastre y pellizco con pausas como las de una persona):

| Medida | Antes |
|---|---|
| Cuadros (hilo principal) | 59.6 fps, mediana 16.7 ms, p95 16.8 ms, 1 a 2 cuadros > 50 ms (100 ms el peor) |
| Pintado por cuadro | Ocurre en **todos** los cuadros: 776 pintados en 13 s (1.8 s en total) |
| Rasterizado | 975 tareas, 974 ms. En reposo, sin tocar nada: ~50 tareas por segundo |
| Rasterizado por fase | Arrastre 358 tareas / 362 ms · pellizco 483 / 418 ms · arrastre 133 / 189 ms |
| Elementos que más se repintan | Rumbo del mapa (328 veces) y los objetos del mar `.amb-m` (barcos, ballena, delfines; 270 veces entre todos) |
| Funciones con más tiempo | `apply` 94 ms, `frame` (Rumbo) 86 ms, `querySelector` 56 ms, `getBoundingClientRect` 28 ms, `smin` 20 ms |

**Lectura.** El hilo principal no es el cuello de botella en Chrome de escritorio. Lo caro es **pintar y rasterizar en cada cuadro**:

- Rumbo y el ambiente se repintan aunque el mapa se esté moviendo.
- El pellizco rasteriza mosaicos nuevos sin parar.

En un teléfono de gama media, el rasterizado y la GPU son mucho más lentos que en esta máquina, y ahí se nota el tirón. `smin()` se recalcula en cada `apply()` leyendo `clientWidth` y `clientHeight`. `querySelector` en el cuadro de Rumbo sale de `.rb.walk`, que se consulta en cada cuadro (`src/rumbo.js:699`).

**Qué voy a hacer.**

1. **Modo gesto.** Mientras hay dedos, inercia o zoom animado, `#mapbox` lleva la clase `mv`. Con ella:
   - el ambiente se pausa (los objetos del mar y las olas no se repintan);
   - el Rumbo del mapa deja de calcularse (se queda en su pose);
   - los letreros no cambian de escala;
   - las áreas de toque no reciben eventos.

   Al soltar, todo vuelve con un fundido corto.
2. **Medidas de la caja una sola vez por gesto:** `smin()` y `smax()` se cachean y se invalidan solo al cambiar el tamaño.
3. **Pellizco suavizado** (filtro exponencial de la distancia entre dedos) y **rebote suave** en los límites, en lugar del tope seco.
4. El motor de Rumbo deja de buscar `.rb.walk` en todo el documento en cada cuadro.
5. **Medir después con el mismo script y el mismo gesto**, y anotar aquí el antes y el después. Meta: 60 fps y ningún cuadro de más de 50 ms durante el gesto.

**Límite honesto.** Playwright no puede medir la GPU de un teléfono real; el raster de esta máquina no se hace más lento con el ajuste de CPU. El número que más se acerca al teléfono es cuántas veces se pinta y se rasteriza. Esa es la meta que se compara.

## Trabajo 3 · Zoom cinematográfico al abrir

**Hoy.** `enterApp()` llama a `centerStart()`, que pone la cámara directo en el encuadre de inicio (`startFrame()`). Cuando la app viene de una lección usa `emergeMap()`.

**Qué voy a hacer.**

- Al abrir la app (o al entrar al mapa desde el pasaporte o el selector), la cámara empieza con todo el archipiélago a la vista (`smin()`) y viaja a `startFrame()` en 1.6 s:
  - curva de cámara de cine: arranque lento y frenado suave;
  - un arco: se aleja un poco y luego entra;
  - paralaje leve del ambiente (las nubes se mueven más que el mar).
- Al llegar, Rumbo saluda y dice algo corto.
- Si el usuario toca, arrastra o usa la rueda, se cancela al instante y le devuelve el control.
- Solo pasa una vez por sesión (`sessionStorage`). Al regresar de una lección se queda la transición corta de hoy.
- Con movimiento reducido no hay viaje.
- Usa `animView()` y el modo gesto de la fase 3.

## Trabajo 1 · El pasaporte se siente como formulario

**Causa.** El paso `perfil` (`index.html`, `STEPS.perfil`; `src/pasaporte.js`) es un tablero de cuatro tarjetas que abren hojas con controles normales:

- un campo de texto;
- botones de grado y de edad;
- el selector de estado (`edoWidget()` y `bindEdo()`), que solo ofrece Morelos, CDMX y «Otro estado» con el globo de `src/globo.js`.

Nada de eso se siente físico: no hay pasaporte que crezca, no hay transición entre preguntas y el estado no se elige en un mapa.

**Qué voy a hacer.**

- **Un pasaporte real en pantalla**, con portada, hojas y sellos. Una pregunta a la vez. Al cambiar de pregunta, la hoja pasa como página, con curvatura y sombra (giro 3D sobre el lomo).
- **Apodo.** Cada letra se escribe con tinta sobre la hoja (trazo que se dibuja con `stroke-dashoffset`, letra por letra). Al confirmar: salpicadura de tinta y «¡Mucho gusto, [apodo]!».
- **Grado.** Boletos de barco grandes. El elegido salta, gira y vuela hasta su lugar en la hoja, donde queda impreso; los demás se apartan.
- **Edad.** Rueda con inercia y «clic» en cada número (sonido y vibración de 6 ms). Al soltar, el número se estampa. También funciona con teclado (flechas).
- **Estado.** Mapa de las 32 entidades con datos reales.
  - Fuente: Natural Earth 1:10m Admin 1, dominio público. Simplificado con mapshaper a 20 KB y guardado en `datos/geo/mexico-estados.json`.
  - Se dibuja con los colores de las islas.
  - Al tocar un estado: se levanta y se pinta, los demás se atenúan, la cámara se acerca, cae el pin, Rumbo llega navegando y el nombre se estampa.
  - Debajo hay un buscador con `edoSearch()`; elegir ahí dispara la misma animación.
  - Morelos y CDMX tienen áreas de toque invisibles de 44 px o más.
  - Si eligen un estado sin escuelas, Rumbo lo dice: «Todavía no tengo escuelas de tu estado, pero ya vienen».
  - Después: «¿Dónde te gustaría estudiar?» sobre el mismo mapa, con una bandera por estado.
- **Cómo se guarda.**
  - `S.edo` guarda la clave real del estado (por ejemplo `JAL`), no `"no"`. `edoOk()` sigue mandando sobre qué tiene datos.
  - Los usuarios con `S.edo==="no"` se respetan: siguen como «Otro estado» hasta que elijan uno.
  - `S.edoGo` sigue aceptando solo estados con datos (`MOR` y `CMX`), porque así lo valida el cargador de estado.
- **Cierre.** El pasaporte se cierra, cae el sello grande «Listo para zarpar» (escala, sacudida, salpicadura, vibración y sonido) y Rumbo festeja. El pasaporte vuela hacia el mapa al entrar (o hacia la meta, si es la primera vez).
- **Además:**
  - se puede regresar a cualquier paso desde las pestañas del pasaporte;
  - si ya hay datos, se abre lleno con sus sellos;
  - hay un botón «Sin animaciones», que se guarda;
  - con movimiento reducido todo es instantáneo o con fundidos cortos;
  - se usa con teclado y lector de pantalla.

**Choque con DESIGN.md.** DESIGN §13 y §1 piden «celebrar con medida» y «sin confeti en cada toque». La versión v85 suelta chispas al elegir cualquier opción de la meta. Se quitan: el confeti queda solo para los sellos y el cierre.

---

## Bitácora

### Fase 1 · Rumbo habla (hecha)

- **`RUMBO.talk(rb, texto, {cps, d, delay})` y `RUMBO.stopTalk(rb)`** (`src/rumbo.js`).
  - Arma un horario de boca con el texto: cada vocal abre distinto, m, b y p cierran, y comas y puntos hacen pausa.
  - Dura lo que tarda leerse, entre 0.9 y 7 s.
  - El motor lo pinta encima del ánimo. Mientras habla:
    - se ve la boca de habla y se apagan la sonrisa y las mejillas del modelo U;
    - ojos y cejas siguen el ánimo;
    - las cejas suben en las vocales abiertas;
    - la cabeza se ladea y asiente un poco.

    En frases largas, la mano derecha acompaña con un gesto suave.
  - Si VOZ manda formas de boca (`__vis`), esas mandan.
  - Con el ánimo `talk` y sin texto, las sílabas tienen ritmo y apertura al azar: ya no es un metrónomo.
- **`src/habla.js`:** un `MutationObserver` hace hablar al Rumbo más cercano cada vez que cambia el texto de un globo:
  - `.hb-say`, `.sc-say`, `.ch-say`, `.pt-say`, `.ex-say`;
  - `#btSay`, `#mkSay`;
  - los mensajes de Rumbo en el chat de lecciones (`.lc-msg.is-rb`);
  - `.ui-toast`.

  VOZ llama a `RUMBO.talk` por su cuenta y ya no cambia el ánimo a `talk`.
- **Arreglo:** la boca de habla del modelo U no tenía `cx` y se escalaba alrededor de x = 50 en vez de 114, así que se corría de lado al hablar con VOZ.
- **Revisado modelo por modelo** (U, T, S, P, O, R) en tres momentos de una frase: la boca queda dentro de la cara en todos.

### Fase 2 · Brazos en reposo (hecha)

- **Modelo U (manos flotantes):**
  - las manos descansan junto a la cadera, con los dedos sueltos hacia el muslo;
  - la pose de mano «relajada» ahora dobla un poco cada dedo, cada uno distinto;
  - las dos manos quedan asimétricas: la izquierda a 154° y la derecha a 163°, a distinta altura.

  Antes estaban giradas unos 200°, con los dedos rectos hacia abajo y hacia afuera.
- **Balanceo de reposo** atado a la respiración del cuerpo (ciclo de 3.4 s). La mano izquierda y la derecha tienen retraso y amplitud distintos, y la derecha suma un vaivén lento propio. Antes era un vaivén de 2.4 s ajeno a la respiración.
- **Modelos con brazo** (S sin manos, P, O, R): reposo abierto 13° la izquierda y 11° la derecha, también respirando. Antes caían rectos. Con movimiento reducido se quedan en ese ángulo, quietos.
- Caminar, festejar, saludar y hablar suman sobre la pose nueva (revisado en captura).
- **Uniones:** se revisaron 480 cuadros (U, S, P, O y R, en reposo, caminando, festejando y saludando). Hombros y manos no tienen ninguna falla. Quedan dos fallas que ya existían antes de este cambio (98 contra 99 con la versión anterior): la orejera derecha del modelo S y la cabeza del R al festejar. Ninguno de los dos se usa en la app.

### Fase 3 · Mapa fluido (hecha)

**Cambios en `index.html`:**

- **Modo gesto.** Cada `apply()` enciende la clase `mv` en `#mapbox` y `window.__mapMv`. Se apagan 140 ms después del último movimiento, si ya no hay dedos ni animación. Mientras está encendido:
  - el ambiente no calcula poses ni se repinta, y su reloj se corre para no saltar al volver;
  - el motor de Rumbo no recalcula al Rumbo del mapa, salvo que esté caminando.

  Se probó también pausar con CSS las animaciones de adentro (`#mapbox.mv *`) y se quitó: cambiar la clase obligaba a recalcular el estilo de miles de nodos del mapa y aparecían 5 cuadros de más de 50 ms.
- **Tamaño de la caja en caché** (`BW`, `BH`), invalidado por `ResizeObserver` y `resize`. `smin()` también queda en caché: antes se medía la caja en cada cuadro.
- **Rebote en los límites.** Con el dedo puesto, el mapa se puede pasar de la orilla con resistencia (hasta ~64 px, curva `tanh`). Al soltar regresa en 340 ms con frenado suave (`settle()`). Si no se pasó, sigue con inercia, como antes. Con movimiento reducido regresa sin animar.
- **Rumbo** (`src/rumbo.js`) ya no busca `.rb.walk` en todo el documento en cada cuadro: lo revisa cada 300 ms.
- **Pellizco suavizado: no se hizo.** Los eventos ya se juntan uno por cuadro, y suavizar más hacía que el mapa se quedara atrás del dedo.

**Medición** (`qa/perf-mapa.mjs`, el mismo gesto de 10 s, dos corridas por versión). El script ahora ignora los primeros 400 ms, porque ahí arranca el trazado y daba siempre un cuadro falso de 100 ms. También dice a qué hora cae cada cuadro lento.

| Medida | Antes | Después |
|---|---|---|
| Cuadros | 60.0 fps · p95 16.7 ms · 0 cuadros > 50 ms | 59.7–60.0 fps · p95 16.7 ms · 0 cuadros > 50 ms del mapa* |
| Tareas de rasterizado | 958 y 931 (1109 y 1067 ms) | 672 y 687 (884 y 962 ms), **unas 29 % menos** |
| Pintado (ciclo completo) | 1605 y 1514 ms | 1334 y 1349 ms, **unos 14 % menos** |
| Repintados de Rumbo en el mapa | 322 y 290 | **40 y 42** |
| Rasterizado del arrastre / pellizco / arrastre | 321 / 492 / 145 tareas | 218 / 383 / 70 tareas |

\* Una corrida tuvo un cuadro de 67 ms a los 11.2 s, cuando el gesto ya había terminado: es la captura de pantalla final del script.

El ambiente (`.amb-m`) se sigue repintando lo mismo, porque lo hace en las pausas de 450 ms entre gestos, cuando sí se anima.

**Pruebas:**

- `dinamicas.mjs`: pasa (sin desbordes ni errores).
- Rebote, probado con toque real: con el dedo puesto llega a +54 px, a los 120 ms va a mitad de camino y a los 620 ms está en el límite con el modo gesto apagado.
- `ambiente.mjs`, `rendimiento.mjs` y `flow.mjs` ya fallaban antes de este cambio (probado con la versión anterior): esperan los botones `#zin`/`#zout` o `#addCar`, que hoy no están visibles. Queda pendiente ponerlos al día.

### Fase 4 · Entrada de cine al mapa (hecha)

- `camIntro()` en `index.html` se llama desde `enterApp()` cuando no se viene de una lección. Al volver de una lección se queda la salida corta de siempre (`emergeMap()`).
- **Recorrido de la cámara:**
  - empieza en `fitAll()`, con todo el archipiélago a la vista;
  - viaja a `startFrame()`, la isla de Rumbo, en 1.7 s, con 0.22 s de espera antes de salir;
  - la curva de velocidad es suave al arrancar y al frenar (`ease`);
  - la escala se interpola en logaritmo, así el acercamiento se siente parejo;
  - el centro hace un arco de hasta 140 px, de lado a la dirección del viaje.
- **Paralaje:** cinco nubes cercanas, de la misma forma plana que las del pasaporte, se abren hacia afuera y crecen más rápido que el mar, y se desvanecen al terminar.
  - En modo oscuro son gris azulado y más transparentes.
  - No son vidrio ni degradado.
- **Llegada:** Rumbo salta al llegar (`mood(RB.rb,"happy","jump")`).
- **Corte:** un toque, la rueda o una tecla cortan el viaje al instante y las nubes se van en 0.22 s. Probado con un toque real:
  - la escala se queda donde iba (0.334 y sin cambio después);
  - si el toque cae en un letrero de carrera, la cámara va a esa carrera, como haría siempre.
- **Movimiento reducido:** arranca directo en la isla (escala 0.82, sin nubes).
- El redibujado final del mapa se hace una sola vez, a la escala de llegada: durante el viaje solo cambia la transformación.
- **Por qué no hay límite de una vez por sesión:** `enterApp()` solo corre al entrar al mapa desde fuera (al abrir la app, desde el pasaporte o desde el selector de carreras), no al cambiar de pestaña dentro de la app. Ese es justo el caso pedido.

### Fase 5 · El pasaporte como juego (hecha)

`src/pasaporte.js` se reescribió (el módulo `FX` de efectos se conserva) y `src/pasaporte.css` se rehízo para el pasaporte. La franja de Rumbo y la meta no cambian.

**Cómo se ve:**

- Arriba, Rumbo platica en su franja de cielo.
- Debajo, cinco pestañas, una por hoja, con palomita en las contestadas.
- Luego el pasaporte: hojas de papel con lomo y número de página.
- Una pregunta por hoja. Al contestar, la hoja gira sobre el lomo como página real, en 3D (640 ms).
- Hacia atrás gira hacia el otro lado.

**Cada respuesta deja algo distinto en la hoja**, sin repetir la misma animación:

| Hoja | Qué pasa |
|---|---|
| Apodo | El nombre se escribe con tinta azul: se dibuja el trazo (`stroke-dashoffset`) y luego se llena. Salpica tinta y Rumbo dice «¡Mucho gusto, …!». |
| Grado | Siete boletos grandes, cada uno de su color, con muescas y talón «PASE». El elegido vuela a la hoja, se encoge y se imprime ahí. Los demás se hacen a un lado. |
| Edad | Rueda con inercia nativa y anclaje, en 3D. Hace clic (sonido y vibración de 5 ms) en cada número. Al confirmar, la edad se sella en verde. Funciona con flechas, Inicio y Fin. Tiene «Prefiero no decirlo». |
| Vivo en | Mapa de las 32 entidades (ver abajo). |
| Estudiar | El mismo mapa, acercado al centro del país. Solo Morelos y CDMX se pueden marcar; cada uno planta su bandera, terracota o azul. Hay dos botones grandes que hacen lo mismo. |

**Mapa de México** (`datos/geo/mexico-estados.json`):

- **Fuente:** Natural Earth 1:10m, dominio público. Pesa 20 KB y va dentro de la página. La fuente y la licencia están en `DATOS.md`.
- **Al tocar un estado:**
  1. el estado se levanta y se pinta de mostaza, con una sombra de mar; los demás se apagan;
  2. la cámara se acerca (720 ms);
  3. cae el pin con rebote;
  4. Rumbo llega navegando;
  5. el nombre se sella en la hoja.
- **Buscador** debajo: usa `edoSearch()` (sin acentos y con alias como «cdmx» o «edomex») y lanza la misma animación.
- **Estado sin escuelas:** Rumbo dice «Todavía no tengo escuelas de tu estado, pero ya vienen.».
- **«Ver todo el mapa»** regresa la cámara.
- **CDMX y Morelos** miden 4 y 10 px en un teléfono. Para que se puedan tocar:
  - tienen letreros-botón de 44 px con línea guía;
  - además, cualquier toque a menos de 24 px de su centro cuenta para el más cercano.

**Cierre:**

1. La tapa del pasaporte (azul tinta con el emblema dorado) se cierra sobre la hoja.
2. Cae el sello «Listo para zarpar»: escala y giro, el pasaporte da un golpe, salpica tinta, vibra y suena.
3. Rumbo festeja.
4. El pasaporte sale volando hacia arriba y pasa a la meta.

**Datos.** No cambió cómo se guarda nada; no hizo falta migrar:

- `S.nick`, `S.grado` y `S.edad` igual que antes.
- `S.edo` ya aceptaba cualquier clave de `EDOS`; ahora se pueden elegir los 32 estados en el mapa.
- Los usuarios con `S.edo === "no"` («Otro estado») ven «Fuera de México» hasta que elijan uno. El botón «Vivo fuera de México» sigue guardando `"no"`.
- `S.edoGo` sigue aceptando solo `MOR` y `CMX`.
  - Antes se llenaba solo al elegir estado. Ahora se propone al abrir la hoja «Estudiar», para que esa pregunta sí aparezca.
  - Si no elige nada, `edosGo()` usa su estado, como antes.

**Quien ya tiene datos** abre en la hoja final, con todo lleno, sus sellos y el sello grande. Las pestañas llevan a cualquier hoja para cambiarla.

**Accesibilidad y movimiento:**

- Las pestañas son `tablist` y se recorren con flechas.
- Los boletos son `radiogroup`. La rueda es `spinbutton`, con `aria-valuetext`.
- El mapa es decorativo para el lector de pantalla: el buscador y los botones hacen lo mismo.
- El foco va al título de cada hoja; Rumbo habla en una región `aria-live`.
- **«Sin animaciones»** (abajo, se guarda en `vocatlas_pas_fx`) y el movimiento reducido del sistema hacen lo mismo:
  - no hay vuelos, giros ni confeti;
  - los cambios de hoja son un fundido de 180 ms.

**Conflictos con DESIGN.md y cómo se resolvieron:**

- **«Una pregunta por pantalla»** DESIGN lo pide para el test. Aquí también se aplica, porque el pedido lo exige y no choca.
- **Confeti en cada toque.** La meta soltaba chispas en cada opción (v85). Ahora solo da un saltito; el confeti queda para el sello de la meta y el cierre del pasaporte.
- **Sellos solo para logros reales.** En la hoja final cada dato contestado muestra su sello, igual que en el tablero anterior. El sello grande sale solo con apodo y grado.
- **«El pasaporte vuela al mapa».** La primera vez, después del pasaporte va la meta y no el mapa. Por eso vuela hacia arriba y abre la meta. Cuando llega al mapa, entra con la cámara de la fase 4.

**Arreglos encontrados al probar:**

- En Safari, la burbuja de Rumbo se salía a la derecha: `fit-content` ignora el límite derecho. Ahora tiene un ancho máximo explícito.
- En Safari se veía el reverso en espejo de la hoja al girar.
- En Safari, la rueda se anclaba 11 px antes, porque usa la caja ya girada en 3D. El giro pasó a un elemento interior.
- La hoja final tronaba al buscar `PG[5]`.
- En teléfono angosto, las pestañas perdían su nombre para el lector de pantalla.

---

## Verificación final (9 de diciembre de 2026)

| Prueba | Resultado |
|---|---|
| Pasaporte completo en 360 × 740 (CPU 4×), iPhone 15, iPhone 15 Pro Max e iPad | Sin errores de consola. Los datos se guardan bien: `nick`, `grado`, `edad`, `edo` y `edoGo`. |
| Revisión de accesibilidad (`a11y`) en las seis hojas, en iPad y en Pro Max | Todas «ok». |
| Contraste en modo oscuro, en las seis hojas | Sin fallas. |
| Movimiento reducido + solo teclado (Enter, Tab, flechas) | Recorrido completo hasta la meta. |
| Usuario anterior (`edo: "no"`) | Abre en la hoja final lleno. Buscar «jal» y Enter elige Jalisco, y Rumbo da el aviso honesto. |
| App completa de punta a punta (`full.txt`: pasaporte → meta → test → mapa → pestañas → lección) | 17 pantallas revisadas, sin errores. |
| Rumbo: seis modelos hablando y 480 cuadros de uniones | Sin fallas nuevas. |
| Mapa: `qa/perf-mapa.mjs` antes y después | Ver la fase 3: 29 % menos rasterizado y Rumbo se repinta 8 veces menos. |
| Entrada de cine | Toque que corta, movimiento reducido y modo oscuro probados. |

**Pendiente:**

- `qa/mapa-personal/ambiente.mjs`, `rendimiento.mjs` y `flow.mjs` buscan botones que ya no están visibles (`#zin`, `#addCar`). Ya fallaban antes de este trabajo.
- El mapa de México se ve con los colores de las islas, pero no tiene relieve ni árboles. Podría sumarse si se quiere más ilustración.

---

## Remodelación completa del pasaporte (9 de diciembre de 2026, v91)

**Por qué.** El usuario dijo que el pasaporte se seguía viendo horrible y pidió una remodelación completa.

**Problemas de la versión anterior:**
- **En celular, demasiadas capas antes de la pregunta:** logo y pasos, franja de cielo, cinco pestañas, la hoja con su encabezado y un campo vacío, y hasta entonces la pregunta.
- **Boletos de siete colores con muescas:** se veían infantiles.
- **En computadora, una columnita en medio de la nada.**

**La versión nueva** (`src/pasaporte.js` y `src/pasaporte.css`) sigue la línea premium del brief de navegación: bordes finos, sombras suaves, letra sobria y un solo color de acento.

- **Una pregunta por pantalla:**
  - arriba, cinco segmentos finos de avance (cada uno lleva a su pregunta) y Rumbo chico, en un círculo, con su frase (`.hb-say`, así `say()` y su boca siguen funcionando);
  - debajo, la pregunta en grande (28–44 px) con una línea de ayuda.
- **Controles por pregunta:**

  | Pregunta | Control |
  |---|---|
  | Apodo | Un campo grande, sin caja, con una sola línea debajo |
  | Grado | Tres tarjetas grandes para 1.º, 2.º y 3.º de prepa; abajo, una lista para los demás casos |
  | Edad | Una cuadrícula de números, de 12 a 22+, y «Prefiero no decirlo». Reemplaza la rueda |
  | Estado | Dos tarjetas (Morelos y CDMX, los que tienen escuelas), un buscador para los demás y el mapa en tonos arena, con tu estado en terracota |
  | Estudiar | Dos tarjetas que se marcan |

  Al elegir, se pasa sola a la siguiente pregunta.
- **La tarjeta del pasaporte:** un documento azul tinta con:
  - foto de Rumbo, nombre y datos;
  - dos líneas «de máquina» al pie, como un pasaporte real;
  - un borde fino.

  Dónde aparece:
  - en pantallas de 900 px o más, a la derecha, y se llena mientras contestas;
  - en celular, en el resumen;
  - en los dos casos, cada dato es un botón que lleva a su pregunta.
- **Cierre:** cae un solo sello, «Listo para zarpar», sobre la tarjeta, con una salpicadura chica y vibración, y se pasa a la meta. Sin tapa que se cierra ni pasaporte que sale volando.
- **Se quitó:**
  - la franja de cielo en este paso (la meta la conserva);
  - las pestañas;
  - la hoja con lomo que giraba en 3D;
  - los boletos;
  - la rueda;
  - los letreros con línea guía y el pin y Rumbo navegando en el mapa;
  - el brillo y el saltito del botón.
- **No cambia:**
  - los campos guardados (`S.nick`, `S.grado`, `S.edad`, `S.edo`, `S.edoGo`);
  - que apodo y grado sean obligatorios;
  - el modo «editar» desde Yo;
  - «Sin animaciones»;
  - el movimiento reducido (sin deslizamientos ni sello animado);
  - la meta.
- **Revisado:**
  - celular y computadora, claro y oscuro;
  - usuario nuevo y usuario con datos;
  - otro estado (Jalisco) desde el buscador;
  - movimiento reducido de principio a fin;
  - `navegacion.mjs` en 390 y en computadora.
- **Arreglos encontrados al probar:**
  - las líneas de máquina usan `<`, así que había que escaparlas;
  - al salir del resumen, la tarjeta se borraba con el escenario: ahora vuelve antes a su lugar.

## v93 · El pasaporte como viaje (dic 2026)

La v91 seguía sintiéndose como formulario. Pedido: «más dopamínico, no lineal, un mapa gigante que muestre más que el país, el grado en otra pantalla».

- **Cada pregunta es una escena a pantalla completa**: portada (tu nombre sale en dorado sobre la tapa), mapa gigante, camino de grados, cinta de edad, bandera para estudiar y el pasaporte abierto al final.
- **No lineal**: arriba hay una fila de sellos (Nombre, Estado, Grado, Edad, Estudiar, Pasaporte); cualquiera lleva a su escena. Tras contestar, avanza solo a la siguiente sin contestar.
- **Premio por respuesta**: el sello vuela desde lo que elegiste hasta su lugar arriba (sonido, vibración, chispas, «+1»).
- **Mapa gigante**: México con Estados Unidos, Centroamérica y el Caribe (Natural Earth 1:50m, ver DATOS.md). Se arrastra, se pellizca y se acerca con la rueda. Al tocar tu estado la cámara vuela, el estado se levanta en terracota, cae el pin con su nombre y pasa la avioneta de Rumbo. De lejos se esconden los nombres de los países chicos.
- **Grado**: un camino de paradas en zigzag; Rumbo salta a la tuya.
- **Edad**: número gigante y una cinta que se desliza (también con flechas del teclado).
- **Estudiar**: el mismo mapa cerca del centro, con faros en Morelos y CDMX; plantas tu bandera.
- **Entre escenas** pasan nubes (las mismas de la orilla del mapa).
- **Se respeta**: los mismos campos (`S.nick`, `S.grado`, `S.edad`, `S.edo`, `S.edoGo`), el modo de edición, la meta (`PAS.hero/wire`), modo oscuro, movimiento reducido (`RM()`) y el botón «Sin animaciones».
