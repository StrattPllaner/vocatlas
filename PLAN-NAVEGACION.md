
## Sin listas largas: armario, medallas, Atlas de un vistazo (v98)
- **Yo**: los Rumbos ahora son un *armario*: trajes colgados en ganchos sobre una barra; se desliza de lado (dedo o mouse) y los trajes se mecen con la velocidad del arrastre (resorte en `pfSwing`). Nueva sección **Tus medallas** (la medalla de la cima de cada torre, `TORRE.star`): las ganadas y las 2–3 más cercanas, con anillo de avance. El rango es un botón que abre la escalera de rangos (`openRanks`, `pfLadder`). La misión tiene bandera ondeando, brillo que cruza la tarjeta, confeti que sube y barra con rayas. Ajustes en fichas de colores, «Día o noche» como un cielo con sol/luna y «Mis estados» en su tarjeta.
- **Pasaporte**: al final se explica el rango («sube según lo que sabes: cada lección que terminas cuenta») con la escalera de 5 rangos.
- **Atlas**: en lugar de 23 tarjetas para calificar y una lista de 23 barras, una **carta a la vez** con 5 caritas (Nada → ¡Me encanta!) que sale volando y entra la siguiente; «Saltar por ahora»; racha de días calificando. Dos gráficas: **Te late / No tanto** (3 y 3) y una **dona por área**. Escritorio: izquierda seguir + carta, derecha gráficas + brújula, abajo la tira de tus carreras (ya no cuadrícula).
- **Probar**: los círculos punteados se cambiaron por un medidor «5 de 23 probadas · siguiente meta 10»; la baraja es una tira de 8 cartas que se desliza, con «Ver todas» en subpantalla.
- Estilos nuevos en `src/vitrina.css` (último del build). `dragRail()` (perfil.js) da arrastre con mouse a cualquier tira.

## Registro, sonidos y nubes al arrancar (v99)
- **Calificar sin recargar**: la carta se desliza a un lado y la de atrás ya está lista (baraja de 3); la barra, la semana y las gráficas se actualizan en su lugar (`advance`, `status`, `charts` en claridad.js). Se puede calificar todo muy rápido.
- **Registro visible**: cada carta dice qué contestaste la última vez («ayer: Me late»); al calificar sale «Guardado · subió desde ayer»; abajo, la semana (un anillo por día) y el total de calificaciones guardadas; «Ver bitácora» abre el mes en cuadritos y «Lo que cambió» (primera contra última vez).
- **Brújula**: una brújula dibujada cuya aguja gira y se asienta apuntando a tu n.º 1, con podio 2-1-3; vacía, la aguja da vueltas perdida, hay lugares con «?» y un botón «Hacer mi primer reto».
- **Yo**: los cuatro números van dentro de la portada (abajo en celular, a la derecha en computadora). Interruptor de «Sonidos» en Ajustes.
- **Sonidos**: sintetizador nuevo (WebAudio, sin archivos) con eco corto: tap, tab, toggle, pop, coin (sube de tono con la calificación y con la racha de aciertos), swipe, whoosh, tick (cada gancho del armario), up (rangos). Encendido por defecto; quien lo apagó lo sigue teniendo apagado. Todo botón suena con un clic suave salvo que ya haga su propio sonido.
- **Nubes al arrancar**: antes se abrían detrás de la pantalla de carga y sin sus imágenes (solo se veía un velo). Ahora `NUBES.open(box,{hold:true})` tapa, espera a que se vaya la pantalla de carga y a que sprite.js hornee las nubes (`gate.upgrade()`), las decodifica (`gate.ready`), se ven ~1 s y luego se abren en ~2.6 s junto con la cámara.

## v100
- **Sonidos nuevos:** los sintetizados se cambiaron por grabaciones reales (Kenney, CC0, `media/sfx/*.m4a`, ~90 KB). `sfx(k,{p})` conserva las mismas claves y el tono variable; se cargan con el primer toque y quedan en la caché del service worker.
- **Neblina del mapa:** ya no es una tapa sólida (`#cwall i{opacity:.8}`). Nueva capa `#osea` (dentro de `svgEls`) con barcos, ballenas, delfines, olas y corrientes (`cur`) fuera de la zona, animados por el mismo `ambPose`; así se ve mar debajo de la niebla y el mapa deja de verse como un cubo.
- **Yo sin ventanitas:** portada de borde a borde con el cielo fundido al fondo (sin la línea del mar), Rumbo sobre una nube que flota (antes una isla con aro punteado), números sueltos separados por rayitas, pasaporte y misión sin tarjeta, medallas sobre una repisa, armario sin recuadros, y Ajustes como filas sueltas (`.pf-r2`) que incluyen día/noche, sonidos y Mis estados. Se conservan todos los id que usan las pruebas.
- Revisión de celulares chicos (360 px y SE): sin desbordes horizontales.

## v101
- **Sonidos menos robóticos:** se cambiaron por grabaciones reales (Kenney, CC0): clics mecánicos, monedas de verdad, hojas de libro (cambiar pestaña, abrir el pasaporte), tela (deslizar) y jingles de pizzicato (acierto, logro, rango). Mono, normalizados, ~144 KB. Nueva clave `book`.
- **Arranque más corto:** la carga ya no tiene un mínimo fijo. Si a 1 s el mapa no está listo, las manecillas de la V siguen girando como brújula (`#boot.bt-hold`, `BTV`); cuando el mapa y sus nubes están listos (`INTRO.done()` desde `camIntro`), frenan hasta formar la V, sale la palabra y la neblina se abre casi de inmediato. De ~9 s a ~5.5 s en la prueba. `#boot` va encima de la barra de pestañas.
- **Símbolos que giran:** `SPIN` (simbolos.js) cambia cada imagen de símbolo de 44 px o más por su giro 3D horneado una vez en 24 ángulos (`sym3d.js` → `sprite()`), y el CSS salta de cuadro en cuadro: sin WebGL por cuadro, también en celular y en la torre de lecciones. Tocarlo le da una vuelta rápida. En computadora la espiral sigue en vivo. Con reducir movimiento se quedan quietos.
- **Medallas únicas:** `pfMedalArt()` arma cada medalla con piezas elegidas por el id (metal oro/plata/bronce/rosa, 8 formas, listón con franjas, rayos/laurel/alas, dibujo del esmalte, gema/estrellas, banda) y el símbolo 3D al centro. Fila deslizable en celular, rejilla en computadora.
- **Pasaporte:** libretita (`.pf-pp`, sigue siendo `#edPerf`) cuya tapa se abre sola; adentro foto, datos y sellos. Al tocarla suena a libro y se cierra antes de abrir la edición.
- **Portada de Yo:** escena con cielo y horizonte cálido, sol con rayos, islas lejanas, avión de papel, pájaros y piso de nubes en capas que se funde con la página; de noche, estrellas y luna. En computadora se desvanece a los lados (sin bordes duros).

## v102
- **Sonidos propios:** ya no hay grabaciones de terceros. `tools/sonidos.py` (numpy) genera marimba, kalimba, campanita, burbuja, madera, papel y aire, todos en Do pentatónica, con un poco de reverberación; se convierten a m4a. Mismas claves de `sfx()`.
- **Giro fluido:** 60 ángulos en rejilla 10 × 6 (antes 24 en tira: ~4 cuadros por segundo, se veía trabado). Dos animaciones CSS (`syX` columnas, `syY` filas) al mismo paso; el tamaño de cada cuadro se elige por el tamaño en pantalla (112/160/208 px). Fuera de pantalla se pausan.
- **Medallas:** `pfMedalArt()` ahora da a cada carrera un objeto distinto (copa, moneda, estrella, escudo, cristal, roseta, corona, banderín, alas, panal, corazón, rosa de los vientos, medalla olímpica, rombo) según su lugar en la lista, con su color, acento, metal y su símbolo en el hueco.
- **Pasaporte:** abierto de verdad: foto, nombre, nacionalidad y franja de letras; enfrente, sellos de tinta con estado, grado, edad y a dónde quieres estudiar.
- **Rango:** insignia (escudito con un galón por rango) + nombre + «Rango n de 5», sin píldora oscura.
- **Portada:** mapa topográfico (curvas de nivel que se mueven, ruta punteada, rosa de los vientos) sobre el color de tu carrera principal; sin sol, nubes ni pájaros.
- Sin descripciones de relleno: armario, medallas, «Sube con cada lección» (Atlas) y «Cada reto que haces…» (Probar).

## v103 — Yo como tarjeta de jugador, adiós al naranja

- **Yo es el camarote de Rumbo** (el usuario eligió «escena viva»: le chocaban lo repetido, lo plano, lo largo y la banda de color):
  - Una escena ilustrada de orilla a orilla: pared de tablas claras, banderitas con los colores de tus carreras, un ojo de buey con el mar (de noche se ven luna y estrellas), piso de madera y un tapete del color de tu carrera.
  - Cada objeto se toca y muestra su número en una etiqueta:
    - El armario abre sus puertas solo y deja ver tres trajes colgados; al tocarlo abre la colección.
    - La repisa muestra tus medallas y abre una hoja con todas.
    - El pasaporte de la mesa, junto a la lámpara (que alumbra de noche), abre tu perfil.
  - Debajo solo queda tu rango con su barra, tres números (racha, lecciones y claridad) y los Ajustes. El engrane de arriba baja hasta ellos.
  - Se quitaron la misión, el resumen, el riel del armario, la sección de medallas y el pasaporte grande: todo eso vive ahora en la escena.
- **Atlas**: «Empieza por aquí» ahora es un cartel del color de la carrera, con su edificio flotando, un camino de bolitas (una por lección; la siguiente late) y un botón blanco gordo.
- **Paleta**: la terracota pasa a azul océano (`#2F80ED`; botones `#1F6FD9`) e Ingenierías pasa a turquesa. Detalle en DESIGN.md §4.3.
- **Rumbo** ya no tiene sombra en el piso en ninguna animación.
- **Sin rayas**: se quitaron los separadores de Ajustes y del pasaporte, y el contorno de la carta del día.
- **Armario fluido**:
  - Cada traje se dibuja una sola vez como imagen (antes eran 21 SVG vivos, unos 5.200 nodos).
  - El vaivén se aplica a cada gancho, no a una variable heredada que obligaba a recalcular todo el armario en cada cuadro.

## v105: Yo sin ajustes, vitrina de medallas, pasaporte que se abre, mapa con logo

- **Yo**:
  - El nombre va grande y al centro, encima de la escena.
  - Nuevo engrane relleno (8 dientes) en un círculo suave.
  - El engrane abre **Ajustes** en su propia pantalla, con dos grupos:
    - *Tú*: perfil y meta, Mis estados, carreras, temas, familia.
    - *La app*: día o noche y sonidos.
    - Después, la cuenta y la privacidad.
  - Yo ya no muestra ajustes ni el mapa grande de «Mis estados»: ahora es una fila que abre una hoja con el globo.
- **Medallas**:
  - Son una pantalla propia. Arriba va «Tu siguiente medalla», grande y girando, con su barra y el botón «Ir a ganarla».
  - Abajo, una vitrina con repisas de madera y tres medallas por repisa.
  - Las que faltan se ven en su color, apagadas, con una barrita. Las ganadas brillan.
  - Al tocar una medalla sale sola y da una vuelta completa.
  - En la repisa del camarote ya no son grises.
- **Pasaporte**:
  - Al tocarlo en la mesa del camarote, cae sobre una mesa azul, la tapa gira y deja ver la página con tu foto, y la cámara entra a la página.
  - Adentro, el fondo es papel de pasaporte con su trama.
  - Tocar salta la animación, y con movimiento reducido no aparece.
- **Atlas**:
  - Sin «Hola, nombre» ni el anillo grande: empieza directo con la siguiente lección.
  - La claridad es una barrita dentro de «Tu brújula», que dice hacia dónde apuntas y qué tan claro lo tienes.
- **Mapa**:
  - A la izquierda va el logo (la V de las manecillas y «ocatlas»).
  - La claridad es un anillo con su número, junto al menú de la derecha.
  - El aviso de «Toca un edificio…» sale solo una vez, se va a los 9 segundos y no regresa (`vocatlas_hint`).

## v106: el pasaporte por dentro parece un pasaporte

La página final del pasaporte se veía como una tarjeta oscura genérica: etiquetas en mayúsculas espaciadas, sellos como círculos de contorno y el rango en una caja con escalera. Ahora:

- **Libro abierto** con la tapa azul (la misma de la animación de entrada) asomando alrededor y un doblez entre las dos hojas: arriba y abajo en el teléfono, lado a lado en pantallas anchas.
- **Hoja de datos:** papel con líneas onduladas de seguridad, foto del Rumbo puesto con un brillo que pasa una vez y un sello en relieve en la esquina, etiquetas en minúsculas y la línea de máquina (`P<VOC<NOMBRE<<…`) abajo. Los datos que faltan dicen «+ Agregar» y llevan a su escena.
- **Hoja de sellos:** cada respuesta es un sello de tinta con su forma (rectángulo con fecha, círculo con el estado escrito alrededor, óvalo, octágono, destino con avión), girado y con un filtro de ruido que gasta la tinta. Los que faltan son huecos punteados con la misma forma. «Listo para zarpar» es un sello rojo de aprobado.
- **Rango:** una línea sin caja: insignia, nombre, cuántas lecciones faltan y una barra.
- Sin naranja: el sello de edad es magenta. Funciona en día y noche, con movimiento reducido (los sellos aparecen ya puestos) y en escritorio.

## v107: Rumbo abre el pasaporte, sellador, ubicación, edad, trofeos y sonidos grabados

- **Pasaporte:**
  - La tapa lleva la V de la app y tu nombre en dorado plano, con la misma letra que «Pasaporte».
  - El guante de Rumbo (la misma silueta del personaje) entra, pellizca la orilla, jala y abre la tapa.
  - La hoja que se ve al abrir ya se parece a la de adentro: foto, renglones y línea de máquina.
  - Al entrar, la hoja de sellos se despliega desde el doblez.
- **Sellador:** cada sello lo pone un sellador de madera que baja, presiona (ahí aparece la tinta) y se levanta. Pasa en el pasaporte abierto y cuando ganas un sello en cada escena; al final estampa «Listo para zarpar».
- **Rumbo de cerca:** en cada escena se ve en primer plano y desde otro ángulo, así se nota que mueve la boca cuando habla (ya lo hacía, pero en el circulito no se veía). En la edad sale en un círculo grande, girado y agachado viendo los números, y asiente cuando cambias el número.
- **Ubicación (antes «Estado"):**
  - El país se ve como isla, con playa y grosor de tierra.
  - Al acercarte salen los nombres de los estados, y el elegido se levanta en azul.
  - La avioneta vieja se cambió por una nueva que vuela dejando una estela punteada.
- **Edad:** azul en vez de ocre, una regla bajo los números y una pista corta según la edad.
- **Trofeos (antes medallas):** cada una de las 51 carreras tiene su escultura dorada sobre un pedestal de madera con placa: corazón con estetoscopio, átomo, balanza, claqueta, gorro de chef, etc. Las que faltan se ven apagadas, como antes.
- **Sonidos:** todos cambiados por grabaciones reales CC0 (ver DESIGN.md §12).

## v108: trofeos con volumen, Rumbo se asoma por el ojo de buey y se mueve mejor
- **Trofeos:** cada pieza tiene grosor (una copia oscura corrida abajo a la derecha), luz y sombra recortadas a su silueta, un bisel claro en la orilla de arriba y uno oscuro abajo (solo en piezas rellenas; en las de trazo grueso pintaba todo de crema), y un pedestal nuevo con collar dorado, tapa biselada del color de la carrera, madera con luz y placa con estrella. Los ganados tienen un brillo que los recorre y destellos; los que faltan, no. Cada trofeo tiene ids únicos, así que puede repetirse en la misma pantalla.
- **Rumbo en el pasaporte (según el boceto):** ya no es un círculo con Rumbo inclinado. Es un ojo de buey de latón: el aro de atrás va detrás de él y la mitad de abajo delante, y el recorte une el círculo con todo lo que queda arriba de su centro, así la cabeza y el gorro salen por arriba. Una mano se agarra de la orilla con los dedos colgando por delante; la otra señala lo que dice, con dos piquetes cada tanto y ademanes mientras habla. En cada escena gira en perspectiva (rotateY) y se recarga en la orilla con un vaivén; al cambiar de escena vuelve a asomarse desde abajo con rebote. Callado sonríe con la boca abierta y la lengua; en edad el aro crece, mira los números y la mano señala hacia abajo. Se ve en tres cuartos (`data-side` parcial, nuevo en el motor).
- **Motor de Rumbo (en toda la app):** las manos se quedan atrás un instante cuando el cuerpo sube, baja o gira, y luego lo alcanzan; al hablar, la mano marca las sílabas fuertes; la boca se corre un poco a un lado con cada sílaba (nunca un metrónomo) y al abrirla las mejillas suben los ojos; los ojos se adelantan al giro de la cabeza; en reposo, de vez en cuando golpea el piso con la punta de un pie (una o dos veces). Sin animaciones todo queda quieto.

## v109: trofeos por niveles, manos de siempre en el ojo de buey, caras que cambian
- **Trofeos con evolución:** las lecciones de cada carrera van en 3 fases (tercios en orden; si una lección trae `fase` o `l[3]` = 1, 2 o 3 se usa esa). Fase 1 completa = bronce: objeto chico sobre un bloque de madera sencillo. Fase 2 = plata: objeto más grande, pedestal completo y laurel. Fase 3 = oro: tamaño completo, laurel tupido, molduras doradas, piedras del color de la carrera, halo de rayos que gira, brillo y destellos. La placa tiene 1, 2 o 3 estrellas. `pfTier(id)` da el nivel y `pfNextLeft(id)` las lecciones que faltan para el siguiente. La ficha del trofeo muestra los tres niveles en fila; «Tu siguiente trofeo» dice qué nivel sigue y cuántas lecciones faltan para él. La cuenta de trofeos cuenta desde bronce.
- **Ojo de buey:** el círculo es sencillo (cielo con orilla crema, sin latón ni remaches). Las manos son las de Rumbo de siempre, con articulaciones en cada dedo (`RUMBO.hand` / `RUMBO.handTo`, las mismas piezas del modelo U): una agarra la orilla y aprieta de vez en cuando; la otra señala, levanta el pulgar y, mientras habla, saluda, cuenta y abre la mano. La cara cambia cada ~4 s con un repertorio por escena (guiño, sorpresa, curiosidad, alegría, duda) y sus gestos de cabeza.
- **Repisa de Yo:** el pasaporte lleva la V de la app en lugar del círculo con cruz.

## v110: una pose de manos por apartado del pasaporte
- Las manos del ojo de buey ya no usan animaciones fijas de CSS: el pasaporte mueve cada muñeca (posición y giro) con resortes, distintos en cada mano, y los dedos con `RUMBO.handTo`. Al cambiar de apartado las manos viajan a su nueva pose con un pequeño rebote.
- Poses (coherentes con lo que pregunta Rumbo): **Nombre** saluda con la mano abierta junto a la cabeza; **Ubicación** señala hacia abajo, al mapa, con golpecitos; **Grado** piensa con la mano bajo la barbilla y el índice que tamborilea; **Edad** cuenta con los dedos (1 a 5) mirando los números; **Estudiar** se hace visera y busca a lo lejos; **Pasaporte** festeja con las dos manos arriba si está completo, o señala lo que falta, pensativo. La otra mano se agarra de la orilla con los dedos colgando por fuera y aprieta de vez en cuando. Al hablar, la mano marca el ritmo. Los gestos de la cara van con cada apartado.
- Poses nuevas en el motor: agarre (dedos sueltos, ya no un puño que parecía bola), dos, tres, cuatro, pensar, visera, celebra. `window.__RUMBO` queda expuesto para revisar poses desde la consola.
- Sin animaciones: cada apartado pone su pose quieta.

## v111: trofeos que evolucionan (escudo, copa, escultura), caras más expresivas, ruta sin fantasmas y barra pegada abajo
- **Trofeos rediseñados por fase:** fase 1 = escudo de madera con placa de bronce y el objeto de la carrera en relieve, listón del color de la carrera y patita; fase 2 = copa de plata con asas, medallón del color de la carrera con el objeto en relieve, moño, laurel y pedestal; fase 3 = la escultura de oro completa con laurel tupido, halo y roseta del color de la carrera en el pedestal. Es una evolución que se lee de lejos: placa → copa → estatua.
- **Caras:** cejas nuevas (dibujadas encima del gorro, aparecen solo en gestos fuertes: sorpresa, duda, tristeza, enojo, curiosidad), chapitas en alegría y guiño, risa con la boca abierta y la lengua, sorpresa con ojos más altos y boca en «O» grande, tristeza con ojos caídos, y una «toma» en cada cambio de gesto (la cara se estira o se aplasta y regresa con rebote).
- **Manos del ojo de buey:** inercia (se ladean al moverse), un pequeño inflado al cambiar de pose y dedos vivos (cada tanto uno se dobla y regresa).
- **Ruta de la carrera (torre):** lo que queda detrás de la torre ya no se ve como botones fantasma: puertas y etiquetas de atrás se ocultan y los nodos de atrás quedan casi transparentes.
- **Barra de abajo en celular:** pegada al borde inferior de orilla a orilla (su fondo cubre la zona del indicador de inicio). Antes flotaba a 12px + zona segura (~46px en iPhone) y el contenido se veía por debajo. Choca con la barra flotante de DESIGN.md; se cambia en celular vertical por pedido del usuario; en tableta y computadora sigue igual.

## v112: Rumbo cambia de gesto solo
- En toda la app, cuando Rumbo está en reposo (o contento) y callado, cada 3 a 6 s pone otra cara por 1.5 a 3 s (sonrisa, risa, curiosidad, guiño, sorpresa, duda), nunca la misma dos veces seguidas, y a veces la acompaña con un movimiento (rebote, saltito, ladeo, mirada, asentir). Lo que pida la app (ánimo, hablar) manda sobre esto. Un Rumbo con `data-noexpr` no lo hace.

## v113: caras sin piezas encimadas
- Las bocas eran más anchas que la cara (pisaban pecas y marcas de la carátula): ahora son más angostas en todos los gestos (tristeza, enojo y duda aún más).
- Las cejas cruzaban los ojos: van en la orilla del gorro con un borde crema, suben y giran menos, y cuando aparecen los ojos bajan un poco y se encogen para dejarles espacio.
- En sorpresa los ojos ya no se estiran hasta meterse bajo el gorro.
- Las chapitas van debajo de las pecas.

## v114: revisión de caras
- En «duda» había dos pares de cejas: un estilo viejo (`.rb[data-mood=think] .rk-fthink`) mostraba sus propias cejas encima de las nuevas. Se quitaron las viejas; queda su boca torcida.
- Hablando con cara de duda salían dos bocas (la torcida y la que habla): ahora solo la que habla.

## v115: manos, boca que lee y globos que se leen
- Manos: cada dedo y la palma llevan su propio contorno interior (más delgado que el de la silueta), con una bola en el nudillo para que la articulación no dibuje raya. Así los dedos se separan aunque se encimen o se doblen (antes se fundían en una mancha). Dedos más largos, palma más angosta y puño acampanado.
- Boca al hablar: cuatro formas que se cruzan según la letra (`data-v` en `.rk-mouth`): D abierta (a, e, i), O redonda (o, u), M labios juntos (m, b, p, pausas y consonantes casi cerradas), F con dientes (f, v). `plan()` marca la forma de cada letra.
- «Como si lo leyera» (`habla.js`): las palabras del globo aparecen al ritmo de la boca (span `.rd-w` por palabra, solo nodos de texto). Con RM() el globo sale entero. Se sumó `.pz-say p` a los globos vigilados.

## v116: Comparar por secciones
- Antes medía unas 3½ pantallas de alto en el celular; ahora el VS y el marcador quedan arriba y abajo hay cuatro pestañas (Dinero, Tú, Estudiarla, Elegir). La más larga mide la mitad que antes.

## v117: expresiones como en las hojas de referencia
- Tabla `FX` en rumbo.js (modelo U): por gesto, ojos, párpados [cuánto bajan, giro, arruga de cansancio], cejas [altura, giro, curva], boca (sonrisa del dibujo o una de las nuevas) y detalles.
- Piezas nuevas: párpado del color de la carátula que corta el ojo en diagonal (`.rk-lid`), ojos apretados >< (`.rk-fsq`), 9 bocas (`.rk-mg`: risa con dientes y lengua, oh, temblorosa, dientes apretados, de lado, lengua de fuera, ondulada, recta, cansada), lágrima y sudor, y alrededor de la cabeza vapor, rayitas, chispas, carcajada y «?» (`.rk-x`).
- Cejas finas, siempre visibles y justo sobre los ojos; los ojos bajan y se achican un poco (×0.86) para dejarles espacio.
- Gestos nuevos: excited, laugh, amazed, confused, worried, scared (manos a los cachetes), angry, disgust, determined, shy, proud, sly, tired, bored. Los modelos viejos (sin `FX`) los cambian por su gesto base.
- Uso: acierto = joy → excited → laugh según la racha; fallo = worried; pasaporte con más gestos por apartado; galería de Rumbo con los nuevos.

## v118: armario roto en Safari (arreglado)
- En v117 el vapor de enojo llevaba `fill` dos veces. El HTML lo tolera, pero el armario y la colección cargan cada Rumbo como imagen SVG (XML estricto) y salían rotas («?» azul en Safari).
- Nueva prueba `qa/mapa-personal/svg-xml.mjs` (WebKit): valida como XML el Rumbo base y los 20 trajes. Correrla en cada versión que toque rumbo.js.

## v119: una sola boca que se abre y se cierra, y una razón para cada cara
- LA boca (`.rk-m1`): se dibuja en cada cuadro con [ancho, comisuras, apertura, lado, ondas, lengua de fuera] (`mo` en cada gesto de `FX`). Abierta muestra dientes arriba y lengua abajo recortados a su forma; cerrada es una línea con hoyuelos si sonríe. Al hablar se abre y se cierra esta misma boca según la letra (cerrada en m/b/p, redonda en o/u, con dientes en f/v). Reemplaza a la sonrisa del dibujo, la barbilla, las bocas sueltas y la boca de hablar.
- Razón de cada gesto espontáneo (`CZM`): burbuja de pensamiento con ícono (foco → emocionado, «ja ja» → riendo, corazón → tímido, estrella → presumido, puntos → pensativo, pastel → travieso, nota → contento) o una mariposa que Rumbo sigue con la mirada (curioso, asombrado, sorprendido); el guiño es porque te mira. La razón llega medio segundo antes que la cara. No sale en Rumbos de menos de 70 px.
- La prueba `svg-xml.mjs` atrapó un grupo sin cerrar antes de publicar.

## v120: pasaporte de verdad
- Al CAMBIAR algo que ya tenías (pasaporte en edición) te quedas en esa hoja: Rumbo avisa «¡Listo, cambiado!» y aparece «Guardado · Ver mi pasaporte». Contestar algo nuevo sigue pasando solo a lo que falta.
- Fuera la cuadrícula diagonal de fondo (DESIGN.md). Papel con guilloche, tinta con sombra dura en lugar de sombras difusas.
- Fila de sellos: tira de papel; cada sello ganado es tinta (aro doble y girado); el alfiler del mapa marca la hoja en la que vas.
- Globo de Rumbo de historieta (tinta y colita). Cada tarjeta es una hoja del pasaporte: orilla perforada, «Hoja 2 de 5 · Ubicación», campo de texto «a máquina».
- Pasaporte abierto: campos numerados y en dos idiomas, datos en letra de máquina, roseta de guilloche tras la foto, foto fantasma (compu), banda de la línea de máquina, número de página, costura entre las hojas (vertical en compu) y «Sellos · Visas».
- Sellador nuevo: pomo de madera torneado con veta, cuello con anillos, virola de latón con tornillos y hule entintado; al caer deja un anillo de tinta.
- Final con todo listo: Rumbo con el pulgar arriba junto a la cara (antes las dos manos flotaban sobre la cabeza).
- Arreglo: en el primer cuadro el tiempo podía salir negativo y la pose de contar pedía el dedo −1 (error de JS ocasional).

## v121: manos con palma articulada y bitácora en Yo
- Manos: la palma (con los dedos) gira y se ahueca desde la muñeca (grupo .hk-pg, palmTf/cupOf en rumbo.js). La muñeca se queda atrás cuando el brazo cambia de dirección y luego alcanza; respira un poco. Al cerrar la mano la palma se angosta, al abrirla se estira. Los dedos se quedan atrás en abanico (cada uno distinto), al doblarse las puntas se juntan al centro y nunca están del todo quietos. Poses con muñeca propia: saludo, visera, pensar, mejillas y aplaudiendo. Lo mismo en las manos del ojo de buey del pasaporte.
- Yo: debajo de los números, «Tu bitácora»: la semana de lunes a domingo (fueguito los días con lección, hoy marcado, mensaje de racha) y «Sigue donde te quedaste» (hasta 3 carreras de tu mapa con barra, x/9 y la siguiente lección; tocar = ir a su plaza). Sin carreras: botón «Elegir carreras». Filas, sin cajas. En compu, dos columnas.

## v122: el pasaporte como librito (rediseño casi completo)
- Se queda igual el inicio: la tapa azul donde escribes tu nombre, el dorado que brilla y el golpe. Al confirmar, la tapa se abre (gira sobre el lomo) y entras al pasaporte.
- Adentro cada pregunta es una página: papel con guilloche, encabezado a máquina («Pág. 02 · Residencia / Residence»), marca de agua de la V y número. Para avanzar se pasa la hoja (gira sobre el lomo; hacia atrás regresa). Pestañas de índice de colores en la orilla derecha (con palomita al terminar) llevan a cualquier página; reemplazan la fila de sellos.
- Rumbo se asoma por arriba del libro: la orilla le corta el cuerpo y sus manos se agarran de ella; con la otra señala el mapa, piensa, cuenta, hace visera o pulgar arriba.
- Residencia: mapa grabado en tinta (estados con línea fina, vecinos punteados, mares en cursiva) + recuadro ampliado del centro junto al renglón «Vive en». Tu estado queda rayado en tinta, se escribe a máquina y Rumbo pone el sello redondo de residencia.
- Estudios: seis sellos fantasma; tocas el tuyo y el guante de Rumbo con el sellador lo sella.
- Edad: un fechador con rueda de hule; giras y «Sellar» deja «15 AÑOS» en el renglón.
- Visas: Morelos y CDMX como calcomanías que se pegan y se despegan.
- Datos: hoja de datos con foto (brillo holográfico), campos numerados bilingües, línea de máquina y «Listo para zarpar». En compu el libro va abierto a dos páginas: datos (en vivo) a la izquierda y la pregunta a la derecha.
- Al cambiar algo que ya tenías te quedas en la página con «Guardado · Ver mis datos».
- Clases nuevas con prefijo lb- (pb- ya lo usa Probar; .stick es el joystick de la plaza; nav tiene estilos globales).

## v123: boca de Rumbo otra vez alargada
- La boca paramétrica (v119) había quedado angosta y alta al hablar. Vuelve a ser ancha y bajita como la de antes: más ancho base, más ancho al hablar (D, M, F, O) y menos profunda al abrirse.

## v124: pasaporte como travesía (otro rediseño completo) y pies de Rumbo
- Se queda igual el inicio (tapa azul, nombre en dorado, golpe). Lo demás es una travesía sobre una carta de navegación (papel con curvas de nivel y rosa de los vientos de marca de agua).
- Arriba, la ruta: seis escalas (tu puerto con muelle, residencia, estudios, edad, visas y el faro de la bitácora) unidas por una ruta punteada; un barquito navega de una a otra (de regreso voltea la proa). Al contestar se iza la bandera de esa isla. Tocar una isla lleva a esa pregunta (reemplaza las pestañas).
- Rumbo se queda en su ojo de buey en toda la travesía, con sus poses de manos por escala.
- Residencia: mapa de carta con una lupa de atlas sobre el Pacífico (CDMX, Morelos, Tlaxcala, Edomex); tu bandera se clava en tu estado. Búsqueda y «Vivo fuera de México» siguen.
- Estudios: seis banderas de señales colgadas de dos cabos; izas la tuya.
- Edad: un timón que se gira con el dedo (o con − y +, o flechas del teclado) y «Fijar rumbo».
- Visas: Morelos y la CDMX como dos islas dibujadas; clavas tu bandera en una o en las dos.
- Bitácora: tripulante (foto y nombre), entradas del diario de a bordo que llevan a cada escala, sello «Listo para zarpar» junto al nombre y rango. Al zarpar, el barquito sale de la carta.
- El botón principal va fijo abajo; «Sin animaciones» sube a la esquina en la travesía. Prefijo de clases nuevo: tv-.
- Pies de Rumbo: botas redondas con puntera abombada hacia afuera, borde de borrego como el gorro, agujetas cruzadas y suela clara con tacón.

## v125: el pasaporte de verdad (reemplaza la travesía de v124)
- La travesía (carta náutica, barquito, timón) no gustó: no parecía pasaporte. El librito de v122 sí, pero se podía mejorar. Se rehízo completo sobre la idea del librito, con el lenguaje de un pasaporte real.
- Se queda la portada del nombre (tapa azul, nombre en dorado) y su animación. Rumbo se asoma por la orilla de arriba con sus poses de manos.
- Cada página: papel teñido propio, trama de seguridad (roseta y bandas de ondas pintadas con la tinta de la página por máscara), microtexto, número del pasaporte perforado en el canto, esquinas redondeadas, cosido del lomo y canto de hojas.
- Navegación: los números de página 1–6 del encabezado (lista = aro azul, actual = relleno). Se quitaron las pestañas de colores de v122.
- Residencia: mapa grabado + recuadro ampliado del centro (doble filete, sin rojo), renglón a máquina y sello redondo de residencia con el sellador de Rumbo.
- Estudios: seis sellos en relieve seco; el elegido se entinta (cada uno con su tinta de sello real).
- Edad: perforación láser con letra de puntos 5×7 (− / +, deslizar o flechas); «Prefiero no decirlo» deja «RESERVADA».
- Visas: impresas como MUESTRA; al tocar se pegan a color y les cae el sello de entrada; se despegan al tocar otra vez.
- Datos: página de datos con foto y holograma, número de pasaporte, imagen fantasma, firma, línea de máquina. En el cel «Listo para zarpar» cae encima de la hoja; en compu va en la página derecha con los sellos juntados.
- Un solo color de botón (azul de la app). Botón principal fijo abajo de la hoja.
- Prefijo pp- (el contenedor es .pp-bk: .pp, .pp-h, .pp-hd, .pp-st y .pp-v ya existían en la app).

## v126: el pasaporte, versión tranquila
- v125 se veía saturado (trama, sellos, perforaciones y tintas en cada página). Se buscaron referencias de cómo piden datos al inicio otras apps: Duolingo y Headspace (una pregunta por pantalla, mascota con globo, respuestas grandes) y guías de Appcues, UXCam y Formsort (un foco por pantalla, barra de avance, botón siempre a la mano).
- Se queda la portada del nombre. Después: barra de avance delgada arriba con flecha para volver, Rumbo en su ojo de buey con su globo, la pregunta grande y respuestas en renglones grandes; botón ancho fijo abajo (gris hasta que contestas).
- Residencia: mapa liso (tu estado en azul) con el centro en grande, buscador y «Vivo fuera de México». Grado: siete renglones. Edad: fichas 12–22+ y «Prefiero no decirlo». Visas: Morelos y CDMX con casilla.
- Al contestar pasa sola a la siguiente (al editar se queda y avisa «Guardado»).
- El pasaporte es el premio del final: una sola hoja limpia con foto, datos tocables, línea de máquina y el sello «Listo para zarpar».
- Usa los colores de la app: el modo oscuro sale solo. Prefijo ob-.

## v127: pasaporte que avanza en orden, sin «Sin animaciones», meta sin mar
- Al editar (desde Yo o tocando un dato de la hoja final) ya no salta al final: «Continuar» y cada respuesta llevan al siguiente apartado (Residencia → Grado → Edad → Visas → Pasaporte).
- Se quitó el enlace «Sin animaciones» (el movimiento reducido sigue saliendo del sistema con RM()).
- Rumbo más grande en las preguntas (84 px) para que se note que habla; globo separado de su aro.
- La franja de la meta ya no es cielo, mar e isla: Rumbo en su ojo de buey agarrado del aro con su globo de historieta, fondo liso.
- habla.js: si un globo aparece mientras la pantalla todavía entra (aún no se ve), se reintenta en vez de darlo por leído. Así todo globo hace hablar a Rumbo y sus palabras aparecen al ritmo de la boca.

## v128: la barra de arriba lleva a cada parte; Rumbo sin manos y contento
- La barra de avance ahora son seis tramos tocables con nombre (Nombre, Vives, Grado, Edad, Visas, Pasaporte). Tocar uno lleva a esa parte; así se llega a todo también al editar desde Yo (antes solo se veía la hoja final). Es un `div role=group` y no `nav`, porque `nav` ya tiene estilo global (la barra de la app).
- Cada dato de la hoja final lleva un lapicito para que se note que se puede cambiar.
- Ojo de buey sin manos (se veían mal), la cara más cerca, y solo caras alegres (nada de think/worried/confused). Callado sonríe (data-grin).
- La foto del pasaporte es Rumbo de busto (sin manos sueltas ni pies), con la piel elegida.
- rumbo.js: la boca habla también con movimiento reducido (mover los labios no es movimiento grande; lo demás sigue quieto) y abre un poco más al hablar.

## v129: Rumbo siempre emocionado y vivo, pasaporte rehecho, temas, sonidos ligeros, zoom más fluido
- **Rumbo (todo el app):** botas sin piernas ni borde de algodón (pegadas al cuerpo, como sus manos sueltas). Callado sonríe con la boca abierta por defecto (`data-nogrin` lo apaga). La nubecita de pensamiento sale poco (10 %) y las caras de reposo son solo alegres; más gestos de cuerpo. Al hablar abre más la boca (consonantes y espacios más abiertos) para que se note que lee.
- **Camarote de Yo:** `roomLife()` hace que Rumbo camine por el cuarto, voltee a ver cosas, salude, se siente en el tapete o brinque; al entrar te saluda. Con movimiento reducido se queda quieto.
- **Pasaporte:** Rumbo asomado por un círculo de color liso con contorno (como ilustraciones de «personaje en ventana redonda»): la cabeza sale por arriba, lo de abajo se queda adentro (máscara), las manos se agarran de la orilla, y es más chico que el círculo para que nada atraviese el contorno. Lo mismo en la meta. Globo con colita de esquina (sin rayita).
- Barra de partes como recorrido: línea continua con un punto por parte (palomita si ya está, anillo en la actual).
- Tocar varias partes muy rápido ya no encima preguntas (`swap` quita lo que iba saliendo).
- Foto del pasaporte: Rumbo de busto que sonríe y parpadea.
- **Número del pasaporte = número de alumno** (orden de compra): campo `num` en `premium/{correo}`; `admin/premium.py alta` lo asigna consecutivo y `admin/premium.py numerar` da número a los que ya tenían Premium. Sin compra dice «Sin número de alumno».
- **Apertura del pasaporte rehecha** (`.pj`): fondo tranquilo, el pasaporte sube, la mano articulada de Rumbo llega abierta, cierra los dedos en la tapa y la abre; adentro tu hoja real (foto, nombre, grado, dónde vives, línea de máquina) y cae el sello.
- **¿Qué te apasiona?:** Rumbo junto al título con globo que comenta cada tema (y habla), tarjetas grandes con relieve que se llenan de color, ícono que brinca, chispas, nota que sube con cada tema y festejo al llegar a 3. El test es una tarjeta clara.
- **Lecciones:** la cima de la ruta lleva el trofeo de la carrera (TROF), no la medalla vieja.
- **Torre:** riel de la barra de desplazamiento transparente (ya no se ve una franja de otro color).
- **Sonidos:** nuevos y ligeros (Kenney Interface Sounds, CC0, `tools/sonidos-ligeros.py`), salvo book (abrir pasaporte), whoosh (armario) y shine (trofeos). Caritas de calificación: cada una su nota (escala). Barras de rango: muesca `drag` cuyo tono sube con el valor.
- **Mapa:** los letreros ya no se miden en pleno gesto (anchos guardados por tamaño de letra; se mide al soltar). En Safari eso quitaba un tirón de ~115 ms al cruzar un nivel de acercamiento.

## v130: boca que sí habla en todos lados, poses nuevas, un solo mapa de lugares, sonidos al instante, trofeos rehechos
- **Boca congelada:** el Rumbo del pasaporte abierto desde Yo no se animaba (ni boca ni sonrisa) porque la pausa de lo tapado (`src/pausa.js`, `__shown`) solo dejaba animar lo que está dentro de la vista actual. Ahora también se anima lo que está en una pantalla completa encendida que no es la app (pasaporte, meta, temas).
- **Poses del pasaporte rehechas:** las dos manos se agarran de la orilla de arriba del círculo, junto a la cara (como las referencias de personaje asomado). Por turnos una mano hace un gesto completo y regresa: saluda, pulgar arriba, señala el mapa, cuenta con los dedos 1-2-3-5, festeja con las dos. Resortes más suaves (sin temblor).
- **Residencia + visas → un solo paso «Lugares»** (los pasos quedan Nombre, Lugares, Grado, Edad, Pasaporte): un mapa de México con lo que lo rodea (mar, Estados Unidos, Centroamérica; `datos/geo/vecinos.json`, misma proyección) y un selector «Vivo aquí / Quiero estudiar». Para estudiar se puede marcar cualquier estado, los que quieras (antes solo CDMX y Morelos); Rumbo avisa si ahí todavía no hay escuelas. Al elegir dónde vives cambia solo a «Quiero estudiar». Pines con casita y birrete; recuadro del centro más chico. `S.edoGo` ahora guarda cualquier clave de estado (las escuelas siguen filtrando con `edoOk`).
- **Sonidos al instante:** el clic genérico esperaba un `setTimeout` que corría después de dibujar la pantalla nueva (100–300 ms). Ahora se decide al terminar el mismo clic (burbuja de `window`). Además el audio se abre con `latencyHint:"interactive"` y cada sonido arranca donde de verdad empieza (se salta el silencio inicial: no, whoosh, drag, book).
- **Trofeos rehechos** (`TROF.art`): una sola familia plana con contorno de tinta, como Rumbo. Siempre la escultura de la carrera sobre un pedestal del color de la carrera; al subir de nivel cambia el metal (bronce → plata → oro), la escultura crece, el pedestal se ensancha y gana estrellas; el oro lleva rayos suaves. Sin degradados, laureles, escudos, copas ni moños.
- En la meta Rumbo siempre sale contento (nada de signo de interrogación).

## v131: Rumbo lee más despacio, «Tus lugares» como globo, manos con dorso y poses de reposo
- **Lectura:** `RUMBO.talk` planea a 10 letras por segundo (antes 15) y el tope de un globo largo sube de 7 a 10 s. Las palabras del globo aparecen a ese mismo ritmo.
- **Tus lugares** (referencia del usuario: tierra verde sobre un globo, cielo, sol, pin con casita y globito): cielo con sol y nubes que flotan; el mapa va en un plano inclinado (`rotateX`) con horizonte curvo y bruma; la tierra es verde con orilla de arena y borde de tierra (copias corridas con `<use>`), agua clara junto a la costa, países vecinos más pálidos, arbolitos y montañitas parados (estirados para el plano). Pines rojos con casita (donde vives) y morados con birrete (donde quieres estudiar o trabajar) que caen con rebote, con globito «Vives aquí» / «Quieres estudiar o trabajar aquí». Dos pestañas grandes arriba: «Donde vivo» y «Donde quiero estudiar o trabajar», cada una con lo que elegiste. El recuadro «Centro» (CDMX, Edomex, Morelos, Tlaxcala) va en el cielo, plano. En el plano inclinado solo se toca el estado mismo (sin «tocar cerca», porque `getScreenCTM` no entiende 3D). Modo oscuro de noche.
- **Manos:** el dorso del guante ya se nota (tres costuras marcadas, línea de nudillos, sombra abajo) y la palma lleva su cojín; antes las costuras eran casi blancas y la mano parecía siempre de frente. Poses nuevas `apoyada`, `colgada`, `tambor0-3`. En el pasaporte la mano que no hace nada rota sola entre agarrada, tamborileando, apoyada, apretón y colgando, cada mano a su ritmo. El tamborileo nunca levanta solo el dedo de en medio.

## v132: símbolos 3D mejorados
- **Luz nueva** (`vendor/3d/sym3d.js`): cuatro tonos de sombra en vez de tres, luz de cielo y de suelo (sombras tantito cálidas/azules en vez de grises) y un filo de luz en escalón en la orilla. Vale para las fotos fijas y para el giro.
- **Rehechos** (`vendor/3d/models.js`): matraz de Ing. Química (corcho y engrane como collar del cuello; antes el engrane iba al lado y al girar se veía como un bloque gris), gorro de chef, ticket de contaduría, plato de mascota, gradilla con tres tubos (Química), corbata y la campana de probabilidad en un pizarrón (Actuaría).
- **Horneado:** `tools/hornear-simbolos.html` (hoja con todos; `?big=1&k=a,b` para revisar de cerca) y `tools/hornear-simbolos.mjs` (reescribe media/sym/*.webp con el mismo dibujo de la app). Galería: artifact «Símbolos de Vocatlas».

## v133: tocar el mapa ya no traba el celular
Medido con WebKit y con Chrome con el procesador frenado 6×, tocando carreras seguido:
- **La cámara ya no cambia de acercamiento al seguir a Rumbo** si ya está cerca del ideal (menos de 12 %): solo se desliza. Antes cada caminata cambiaba la escala a cada cuadro (Safari repinta el mapa entero cada vez) y al terminar el mapa se volvía a dibujar completo (`commit`). Si el acercamiento estaba muy lejos, sí se ajusta como antes.
- **El vigilante de pantallas tapadas (`src/pausa.js`)** buscaba con `querySelectorAll` en todo el documento cada vez que algo cambiaba, y Rumbo pone y quita huellitas sin parar al caminar: era lo que más JavaScript gastaba. Ahora usa listas vivas por clase y no cuenta los cambios dentro de un SVG. Misma regla de cuál pantalla queda arriba (probado: `.lc`, `.lp-lesson.on`, quitar).
- **Los giros de los símbolos 3D (`vendor/3d/sym3d.js`) se hornean solo con el mapa quieto:** se pausan con el dedo encima, la cámara en movimiento o las nubes tapando. Mientras, se ven las fotos fijas.
- Pendiente medido: el primer toque de la sesión tiene un tirón de ~60 ms (sale igual sin las funciones del toque) y abrir una carrera arma la isla tapada por las nubes.

## v134: símbolos revisados contra el objeto real, sin piezas sueltas ni encimadas
- **`tools/auditar-simbolos.html`** (nuevo): reparte puntos en la superficie de cada pieza y une las que se tocan; si un modelo queda en más de un grupo, algo flota. Pasó de 33 de 132 con piezas sueltas a 3, y esos 3 son así en la realidad (burbujas dentro del líquido del matraz, núcleo del átomo dentro de sus órbitas, organelos dentro de la célula).
- **`tools/hornear-simbolos.html?views=1`**: cada símbolo de frente, de lado y por detrás para revisarlo al girar. `still(k,size,yaw)` acepta el ángulo.
- **Corregidos (41):** molécula de agua real (104.5°, sin enlace H-H); globo con continentes reales doblados sobre la esfera; silla con travesaños en H; lámpara con pantalla unida a la articulación; gráfica que sale de una pila de monedas; dos engranes que engranan (mismo paso); pelota sin rayas sueltas; puente con torres sobre sus bases y orillas; micrófono sujeto por la horquilla; lupa limpia con brillo; placa con estrella de cinco puntas; lupa recargada en las barras; dado con caras opuestas que suman 7 y solo el uno rojo; cohete con aletas abajo y franja al ras; gota sobre la hoja; lápiz sobre la tableta; microscopio con platina, lámpara y objetivos unidos; pata de perro de verdad (pelo y cojinetes); personas hombro con hombro; una sola chispa; núcleo de protones y neutrones; silbato con cordón por la argolla; balón con pentágonos al ras; tenis nuevo; cubiertos sobre mantel con tenedor de cuatro dientes; surcos de la zanahoria al ras; rompecabezas sin lunares; pluma sobre la hoja; burbujas de pensamiento en cadena; foco con filamento sostenido; bolsa de suero completa; sillón dental unido; espejo dental unido al cuello; gorro de chef sin hueco; croquetas sobre la comida; muleta con abrazadera; frasco ámbar opaco con una etiqueta; gota colgando del gotero; mano del mortero apoyada; balanza con tres cadenas al borde de cada platillo; alcancía con ojos visibles y moneda entrando; brillos de manzana y tubos sobre la superficie.
- Aprendido: `K.ext` dibuja con y hacia abajo (por eso varios modelos usan un grupo volteado 180° en x); las capas muy delgadas no llevan tinta (`userData.ink=1`) porque su propio contorno las tapa.

## v135: «Tus lugares» a pantalla completa, Rumbo sin trabas, guante nuevo y símbolos contra fotos
- **Tus lugares ocupa toda la pantalla:** el pasaporte «te sube al cielo» y ves el mundo en un plano inclinado de borde a borde (cielo, sol, bruma y horizonte curvo). Se arrastra con el dedo en 2D (`PAN`, umbral 9 px; un arrastre no cuenta como toque) y se centra solo en lo elegido (`aim`). En pantallas anchas el mapa se agranda (≥ 92 % del ancho) y sus orillas se funden con el mar (máscara), sin cortes rectos.
- **Dos pestañas: «Donde quiero estudiar» (morado) y «Donde quiero trabajar» (rojo, maletín).** «Donde vivo» se quitó. Se guardan en `S.edoGo` y `S.edoJob` (nuevo, mismo filtro al cargar). Se pueden elegir estados y países vecinos, que también se tocan en el mapa. Lo de la otra pestaña se ve atrás, más tenue. El buscador encuentra estados y países.
- `edoMain()` decide el estado para escuelas, puertas y claridad: el primer `edoGo` con escuelas; si no, el `S.edo` viejo; si no, el primer `edoGo`. `lugarN(id)` da el nombre de un estado o un país. El pasaporte, el renglón de MRZ, Yo y Ajustes dicen «Estudiar en … · Trabajar en …».
- **Ajustes → «Mis lugares»** abre el pasaporte directo en este mapa (`FL.pasAt`) y cierra antes los Ajustes, como los demás renglones. Antes el pasaporte se abría detrás de la hoja y parecía que el botón no hacía nada.
- **Barra de pasos en computadora:** al editar aparece «regresar» y su regla (`left:72px`) le ganaba al centrado; la barra se corría a la izquierda. Arreglado en el `@media (min-width:900px)`.
- **Grado y Edad** se quedan como están: son listas que se leen mejor en columna. Se dejó propuesto pasarlos al mismo cielo si se quiere unificar.
- **Guante del pasaporte:** una sola pieza (silueta unida con un filtro), dorso con tres costuras y puño. Abre con los dedos estirados y aprieta para tomar la tapa (`.grip`). La mano ya no está dentro del lienzo que gira, así que no se deforma.
- **Rumbo mira a donde apunta:** si la mano señala la escena, la mirada la sigue; en saludos y festejos mira al frente.
- **Rumbo sentado enseña las suelas** (`.rk-sole`: suela con orilla, dibujo y tacón) y ya no tapa el pasaporte de su cabina: no recibe toques.
- **Rumbo ya no se queda congelado:** había cuatro causas.
  - La visibilidad que reporta el `IntersectionObserver` podía quedarse vieja; ahora también se revisa a mano.
  - Un dedo sin `pointerup` dejaba el mapa «agarrado»; ahora se limpia con un nuevo toque principal y con `lostpointercapture`.
  - La pantalla de arriba (`__top`) quedaba vieja al cerrar una lección (`stale()` en `src/pausa.js`).
  - Un error en un cuadro mataba el ciclo; ahora el paso va dentro de `try/catch`.
  - Prueba de estrés: 9 de 9 corridas limpias (Chrome con el procesador 4× más lento y WebKit).
- **Símbolos contra fotos (cuatro pasadas):**
  - Se descargaron fotos de referencia de Wikimedia Commons para cada objeto.
  - Rehechos: diván, perro, gato, huella, cubrebocas, termómetro, jeringa, hilo dental, hoja con gota, globo terráqueo, receta, matraz, pluma fuente, collar, marcapasos, trofeo, tenis, bata, cepillo, mazo, casco, muleta, liga y casa con corazón.
  - La auditoría de piezas sueltas solo marca lo que va adentro a propósito: burbujas, núcleo, organelos y conectores del marcapasos.
  - Se volvieron a hornear las 132 fotos fijas.
- **Revisión de errores:** recorrido completo de usuario nuevo (`smoke`): pasaporte, metas, temas, carreras, mapa, carrera, las 5 pestañas, «Mis lugares», cerrar, recargar y modo noche.
  - Pasó dos veces en Chrome con el procesador 4× más lento (390 px, 360 px oscuro, 1280 px) y en WebKit, sin errores, sin cargas fallidas y sin perder datos.
  - Transiciones medidas igual que v134 (`qa/perf-transiciones.mjs`).

## v136: mapa libre, mano que suelta la tapa, gestos con razón, boca que se cierra, vuelta en 3D
- **Tus lugares se recorre libre:** se arrastra en cualquier dirección, se acerca con dos dedos (o con la rueda del ratón, donde está el cursor), al soltar sigue deslizándose y frena, y pasado el límite se mueve con resistencia y regresa. Los límites dejan recorrer todo el mapa sin que entren sus orillas a la vista. Zoom entre 1 y 2.2 (`PAN.z`, `--pz`). Tocar un estado sigue funcionando después de mover o acercar.
- **La mano ya no atraviesa el pasaporte:** antes seguía la orilla de la tapa hasta el otro lado y pasaba por encima de la hoja. Ahora jala la orilla hasta levantar la tapa (≈ 50°), abre los dedos, la suelta y se retira hacia arriba a la derecha; la tapa termina de caer sola (`pjHandF`, `pjHandOut`).
- **Manos con razón (pasaporte):** en vez de un bucle de gestos (saludo, pulgar, señalar, festejo) que se repetía aunque no pasara nada, las dos manos se agarran del ojo de buey y un gesto completo sale solo al llegar a la pregunta, cuando Rumbo dice algo (va con lo que dice) o como pista si llevas 9 s sin tocar nada. La mano libre ya no cambia de pose sola; cada ~20 s tamborilea un momento.
- **Manos con razón (Rumbo):** al explicar algo largo la mano derecha sube abierta a media altura (pose `explica`), se queda ahí marcando solo las sílabas fuertes y baja al terminar; antes ambas manos se mecían con senos todo el rato. El saludo ya no sale al azar en reposo.
- **La boca también se cierra:** callado, Rumbo sonreía siempre con la boca abierta (v129). Ahora casi siempre es sonrisa cerrada (2.5–5.5 s) y de vez en cuando abierta (1.4–2.8 s); la abierta sale con los gestos de alegría o sorpresa. Con movimiento reducido se queda cerrada.
- **Vuelta en 3D:** la brújula es un disco con grosor (`.rk-rim`): se angosta hasta su canto, el canto se asoma del lado que toca, a media vuelta se ve la tapa trasera de latón (`.rk-back`), el gorro (domo) se angosta menos y las gafas corren por su frente; manos, botas y orejeras giran alrededor del cuerpo y la que queda atrás se esconde.
- **Rumbo del mapa congelado (otra causa):** `__mapMv` seguía prendido mientras hubiera una animación pendiente aunque la cámara no se moviera (la entrada espera a que se abran las nubes). Ahora solo cuenta si la cámara cambió en los últimos 220 ms (`mvArm`).
- **Símbolos rehechos contra fotos:** cofia de enfermería (parecía casco), huella de veterinaria (parecía galleta), bolsa de suero (transparente, con pestaña, goteo y manguera) y diván de Freud (patas, tapete con cenefa, cojines y manta a los pies).

## v137
- **Mapa de «Tus lugares», nuevo por completo.** Se quitó el plano inclinado en 3D: el dedo no coincidía con lo que se movía y se sentía chicloso. Ahora es un mapa plano, visto desde arriba. Al entrar se ve México completo entre las pestañas y el buscador.
  - Al arrastrar, el mapa se mueve exactamente con el dedo. Al soltar sigue un poco y frena; en las orillas resiste y regresa.
  - Para acercar: pellizcar alrededor de los dedos, doble toque, la rueda o el pellizco del trackpad (donde esté el cursor), o los botones + / − / «ver todo».
  - Se ve nítido a cualquier acercamiento: mientras te mueves solo se desliza la imagen y al terminar se vuelve a dibujar (viewBox).
  - Los pines siempre miden lo mismo en pantalla. Los nombres de los estados aparecen cuando su estado se ve lo bastante grande.
  - Si tocas donde hay varios estados chiquitos (CDMX, Morelos, Tlaxcala…), primero se acerca ahí en lugar de adivinar.
  - Arriba, el mapa se desvanece en el papel bajo Rumbo y las pestañas. Estados Unidos sigue hacia el norte sin un corte. Desapareció el recuadro «Centro».
  - Se conservan las pestañas estudiar/trabajar, el buscador, la nube, `S.edoGo`/`S.edoJob`, el modo oscuro y el movimiento reducido (sin animaciones de cámara).
- **La mano que abre el pasaporte, rehecha como una mano real al abrir un libro.** Antes se veía plana, de lado, y se deslizaba sobre la tapa. Ahora toma la orilla con el pulgar por fuera y los dedos por detrás, y gira con la tapa. Son tres vistas del mismo guante según el ángulo:
  - de frente, pellizcando la tapa;
  - a media vuelta, el puño rodeando la orilla;
  - abierta, los dedos sobre el lado de adentro.
  Al final suelta: levanta los dedos y se retira hacia la izquierda.
- **Manos de Rumbo sin movimientos raros.**
  - Ya no aparece un «palito» al voltear la mano entre palma y dorso: hay una escala mínima, el giro es más rápido y casi todas las poses miran de un solo lado.
  - El estirón ahora son puños arriba de la cabeza, no «manos arriba».
  - El brinco ya no levanta las manos.
  - Los gestos espontáneos son menos frecuentes y corresponden al gesto de la cara.

## v138
- **Mapa de «Tus lugares» en `<canvas>`, sin orillas y sin trabarse.** El de v137 era un svg enorme: al alejarte o acercarte, el navegador lo volvía a dibujar entero (tirones) y el dibujo se acababa en un rectángulo (orillas). Ahora:
  - **Fluido:** se pinta en un canvas a la resolución de la pantalla en cada cuadro. Medido: 60 cuadros por segundo al arrastrar y al pellizcar. Con la cámara quieta se guarda una foto del suelo y solo se repinta lo que se mueve (nubes, ruta, pines), a 30 cuadros por segundo. El ciclo se apaga al salir de la pantalla o con la app oculta.
  - **Todo el continente, sin orillas:** `datos/geo/vecinos.json` cubre ahora toda América, más la orilla de Europa y de África (Natural Earth 1:50m, 92 países, 90 KB). Usa la misma proyección que los estados. La cámara nunca sale de la parte dibujada, así que no se ve dónde se acaba. Desde el celular se puede alejar hasta ver del Ártico a la Patagonia.
  - **Más para tocar:** cualquier país se puede marcar (menos la Antártida). Al buscarlo, la cámara vuela hasta allá, acercándose y moviéndose a la vez. En la computadora, al pasar el mouse el lugar se ilumina y dice su nombre.
  - **Más vivo:**
    - nubes altas con su sombra, que se mueven un poco más rápido que el suelo (da profundidad) y se apartan al acercarte;
    - una ruta punteada que avanza y une tus lugares en el orden en que los marcaste;
    - el estado «brinca» al marcarlo, el pin cae con rebote y aparece una onda donde tocaste;
    - la nube con el nombre sigue al pin mientras mueves el mapa;
    - al entrar, la cámara baja desde el continente hasta México.
  - **Nombres sin encimarse:** países, estados y mares, del más grande al más chico.
  - **Pantalla completa:** el mapa ocupa toda la pantalla, solo con una bruma suave detrás de la barra de avance. Los colores del mapa salen de variables CSS (`--m-*`), así el modo oscuro solo cambia CSS. Con movimiento reducido no hay animaciones.
- Se conservan las pestañas, el buscador, `S.edoGo`/`S.edoJob`, la entrada desde Mis lugares (`FL.pasAt`) y `lugarN` (ahora conoce todos los países).

## v139
- **Revisión de los 132 símbolos, cada uno desde cuatro ángulos** (de frente, girado, de lado y por detrás), buscando piezas flotando o mal puestas y símbolos que no se parecen a lo que representan. No había piezas sueltas. Se rehicieron los que no se parecían:
  - **Huella (veterinaria):** antes era una galleta de esferas encimadas. Ahora es el ícono que todos reconocen: cojinete en domo con tres lóbulos abajo (una sola pieza extruida) y cuatro dedos ovalados en arco, inclinada hacia la cámara para que se vean los lóbulos.
  - **Gato:** antes era un gato gris de tres cuartos con ojos rasgados raros. Ahora es una cabeza de frente estilo caricatura: naranja atigrado, orejas en punta con interior rosa, ojos grandes verdes con brillo, hocico blanco, nariz rosa, boca en «w» y bigotes claros.
  - **Perro:** antes era un beagle de tres cuartos. Ahora es una cabeza de frente: color miel con franja blanca, hocico blanco, nariz negra grande y brillante, lengua de fuera y orejas largas caídas.
  - **Liga de fisioterapia:** antes parecía una manguera. Ahora es una liga gruesa en U con dos manijas de espuma y sus argollas.
  - **Cofia de enfermería:** antes la copa era una caja y la franja negra la hacía parecer un estuche. Ahora tiene la copa redondeada con la cruz roja, una banda delantera doblada, alas y una franja azul delgada.
  - **Átomo (física):** el núcleo es más grande y se distingue entre las órbitas.
  - **Hilo dental:** el hilo ya se ve saliendo del estuche.
- Regla para modelos (aprendida aquí): no escalar mucho una esfera de radio 1 (`K.sph(1,…,{s:[20,…]})`), porque el contorno de caricatura crece con ella. Hay que usar el radio real y una escala cercana a 1.

## v140
- **«Tus lugares» acomodado para que nada estorbe.** Antes las pestañas grandes iban arriba del mapa, y los botones, la pista y el buscador abajo; entre todo dejaban poco mapa. Ahora:
  - **Arriba:** solo la barra de avance y Rumbo más chico (62 px). Su globo se esconde solo 5 segundos después de que termina de hablar y vuelve cuando habla.
  - **Abajo, una sola hoja:**
    - las dos pestañas compactas («Quiero estudiar» / «Quiero trabajar»), con cuántos lugares llevas;
    - el buscador con lupa;
    - tus lugares como fichas: tocar una te lleva volando a él y la × lo quita;
    - el botón.
    Los botones de acercar, alejar y volver a México van pegados a la hoja, a la derecha. En la computadora la hoja es una tarjeta a la izquierda y los botones van a su lado.
  - **Se quitaron:** la nube flotante del nombre (ahora cada pin lleva su ficha con el nombre; el último marcado va en color) y la pista que tapaba el mapa.
- **El mapa, como un atlas ilustrado:**
  - **Costas:** anillos finos de agua siguiendo la costa.
  - **Colores:** cada estado y cada país tiene su propio tono, para distinguirlos.
  - **Dibujitos:** 1,017, generados con `datos/geo/deco_mapa.py` y guardados en `datos/geo/deco.json`, en la misma proyección:
    - montañas a lo largo de las cordilleras (Rocallosas, las Sierras Madres, los Apalaches y los Andes);
    - los volcanes del Eje Neovolcánico;
    - cactus en los desiertos, palmeras en las costas tropicales, pinos en los bosques del norte, selva, árboles comunes;
    - pirámides (Teotihuacan, Chichén Itzá y Palenque);
    - olitas en el mar.
    Cada uno tiene un nivel y aparece cuando hay lugar, así que no se amontonan.
- **Más interactivo:**
  - Al marcar un lugar, un avión vuela desde el lugar anterior dejando su estela, y al llegar cae el pin.
  - Las fichas de abajo llevan a cada lugar.
  - El nombre del estado no se repite cuando ya tiene su ficha.
- **Se conserva:** `S.edoGo`/`S.edoJob`, el buscador (`#mxQ`/`#mxL`), las pestañas (`.lw-tab`), la entrada desde Mis lugares, el modo oscuro y el movimiento reducido (sin avión ni animaciones).

## v141
Revisión de bugs en toda la app con un explorador automático y un recorrido guiado por cada pestaña y subpantalla. Se probó en Chrome y Safari de celular, en la computadora y en modo día y noche. Lo encontrado y corregido:

- **El mapa se corría de lado.** `#mapbox` tenía `overflow:hidden` y su contenido (nubes, orillas) mide mucho más que la pantalla. Un foco, un `scrollIntoView` o el teclado lo desplazaban hasta 213 px y la cabecera (logo, claridad, menú) quedaba fuera. Ahora es `overflow:clip`, que no se puede desplazar. Además, los `focus()` de menú, puertas, cuenta, Comparar y `uiFocus` llevan `preventScroll`. Las pestañas de Apuntes se centran moviendo solo su tira, sin `scrollIntoView`.
- **Apuntes no tenía modo noche.** Se quedaba color crema, y el aviso de «cuaderno en blanco» salía vacío porque el texto era claro sobre fondo claro. Ahora usa los colores oscuros de la app, y el título y las unidades (color de la carrera) se aclaran.
- **Comparar de noche.** Los nombres de las carreras, los ganadores, el marcador y «Cambiar» usaban el color de la carrera mezclado con azul oscuro, y no se leían en carreras azul marino. De noche ahora se mezclan con crema; «Cambiar» va en azul claro.
- **Mis carreras.** «Coincide con…» usaba los colores de advertencia (mostaza, café de noche). Ahora usa los de «bien» (verde salvia).
- **Tus lugares de noche (v140).** La pestaña elegida no se pintaba de morado o rojo porque una regla vieja de modo noche era más específica. Se corrigió la especificidad.
- **Lecciones.** `LEC.open` ignora una segunda apertura mientras ya hay una lección abierta. Con teclado se podía llegar al «Empezar» de la isla, que queda debajo, y se encimaban dos lecciones.

**Revisado y bien:**
- Sin errores de JavaScript ni archivos faltantes (60 referencias y 50 carreras con lecciones).
- Cine aparece como «Próximamente» a propósito.
- La app abre de día salvo que se elija «Noche», también a propósito.
- Las tarjetas de «Tus Rumbos» entran escalonadas en ~1 s.

## v142
El mapa de «Tus lugares», a partir de capturas del usuario: pines grandes, mar entre México y Estados Unidos, dibujitos encimados y sin forma de quitar muchos lugares de golpe.

- **Ya no hay mar entre países.** `vecinos.json` se ajustaba a México solo por la caja y la escala salía 5 % chica: Estados Unidos quedaba corrido hasta 40 unidades y entre Tamaulipas y Texas se veía mar con anillos de costa. Ahora `vecinos_svg.py` ajusta contorno contra contorno (ICP). Los puntos de Estados Unidos, Guatemala y Belice pegados a la frontera se meten 2.5 unidades en México, y como los estados se pintan encima no queda ni una rayita. También se quitaron los picos agudos y las islas como hilos de la costa de Texas. `deco_mapa.py` usa el mismo ajuste (`aj`), así que montañas y cactus caen donde van.
- **Cada pin dentro de su estado.** El punto de cada estado era el centro de su caja: el pin de Puebla salía sobre Tlaxcala, el de Veracruz en el mar y el de Baja California Sur en el golfo. `centros.py` pone el punto de adentro más lejos de la orilla (polylabel), y lo mismo se hace en los países.
- **Pines al 70 %.** Las fichas con el nombre bajan con ellos y su letra es un poco más chica.
- **Dibujitos que no estorban.** Antes cada montaña, volcán, cactus o pirámide salía si tocaba por nivel, aunque cayera sobre un nombre, un pin, los botones o la barra de avance. Ahora el orden es este: primero se apartan pines, fichas, botones, Rumbo y la barra de avance; luego se colocan los nombres; y los dibujitos entran solo donde su caja no choca con nada ni con otro dibujito. Lo más importante va primero: pirámides, volcanes y luego montañas. Dentro de un estado que marcaste no va ninguno. Hay menos por pantalla (más separación) y crecen menos al acercar. Se quitó el Iztaccíhuatl, que quedaba encima del Popocatépetl. Los nombres ya no se cortan en la orilla de la pantalla ni quedan debajo de los botones de acercar (antes «Veracruz»).
- **«Quitar todos».** Con dos lugares o más aparece al principio de tus fichas. Quita los de la pestaña abierta sin preguntar y deja «Deshacer», que los regresa todos. Rumbo avisa en los dos casos.
- **Tocar Guanajuato lo marca.** Si cerca del dedo había un estado chiquito (Aguascalientes, Querétaro), el mapa acercaba en vez de marcar, aunque el dedo estuviera de lleno sobre un estado grande. Ahora acerca solo si tocaste un estado chiquito o el mar junto a ellos.
- **Los botones +, − y «Volver a México» no hacían nada desde v140.** Al pasarlos a la hoja de abajo quedaron fuera de `#pvMap`, que es donde se les ponía el clic. Ahora se buscan en `#lwSheet`. La prueba `map3` lo detectó: después de «Volver a México», el toque en Coahuila no marcaba nada.
