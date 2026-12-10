# Pruebas del mapa personal, la elección de carreras y el Atlas

Necesitan Playwright (con Google Chrome instalado) y un servidor local en la raíz del repo: `python3 -m http.server 8765`.
Cada script recibe la carpeta donde deja las capturas: `node matrix.mjs <carpeta>`.

- `lib.mjs`: tamaños (360×800, 390×844, iPad, computadora), estados de prueba y la marca `vocatlas_qa`, que expone `__vt()` para leer el estado interno.
- `matrix.mjs`: mapa con 1, 3, 6, 12 y 20 carreras en los cuatro tamaños, claro y oscuro, con el procesador a 1/4. Mide letreros encimados o fuera de pantalla.
- `flow.mjs`: crear el mapa, agregar y quitar carreras, cuadro por cuadro (congela las animaciones en instantes fijos).
- `v2.mjs`: elección de carreras y Atlas en todos los tamaños y temas; desbordes, botones menores de 44 px y buscador sin acentos. Color al 0, 25, 50, 75 y 100 %.
- `v3.mjs`: lección real y regreso al mapa, celebración al completar, quitar y volver a agregar, y fluidez con 20 carreras.
- `perfil.mjs <tamaño> [d]`: pestaña Yo, colección de Rumbos, hoja de un Rumbo ganado y de uno por ganar, y el mapa con el Rumbo puesto. Capturas en `$OUT`.
- `skins.mjs "medicina,cine" 290 nombre`: lámina con los Rumbos animados que se pidan (sin lista, todos).
- `tema.mjs`: elegir Día o Noche desde el perfil con el sistema en el tema contrario; revisa fondo, mapa y que se conserve al recargar.
- `navegacion.mjs [carpeta]`: recorre la app solo con la barra de secciones, el botón de regresar y el atrás del navegador en los cuatro tamaños (barra → cada pestaña, desplazamiento conservado, isla guardada al cambiar de sección, lección sin barra, X que cierra, atrás que cierra la isla, el test y el pasaporte, primer atrás en el mapa que no sale). `DARK=1` para oscuro, `ONLY=m390,desk` para algunos tamaños. Sale con 1 si algo falla.
