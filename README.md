# Vocatlas

Prototipo de exploración vocacional: eliges tus temas y se arma un mapa-isla de carreras con mini retos.

En vivo: https://strattpllaner.github.io/vocatlas/

## Cómo está armado

El código se edita en `src/` y se publica con un solo comando:

```
python3 src/build.py
```

| Se edita | Qué es |
|---|---|
| `src/pagina.html` | el marcado de la página |
| `src/base.css` y `src/*.css` | estilos |
| `src/app.js` | el núcleo de la app (arranque, mapa, vistas) |
| `src/*.js` | los módulos (Rumbo, pasaporte, perfil, lecciones…) |
| `datos/` | contenido: carreras, cifras, mapas |

El build genera `index.html`, `app/vocatlas.<huella>.js`, `version.json`, `datos/geo/mapa.json` y la lista de archivos de `sw.js`. **Esos no se editan a mano**: el siguiente build los reescribe.

El build también revisa el presupuesto de peso y falla si se pasa. Detalles y mediciones en `docs/RENDIMIENTO.md`.
