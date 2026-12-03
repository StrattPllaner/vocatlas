# Vocatlas Familia

Panel aparte para que papás o tutores vean, en vivo, el avance del alumno en Vocatlas.

- **Alumno** (la app): Yo → Mi familia → «Crear código» (6 caracteres, vence en 24 h). Desde ahí, cada guardado sube un resumen (carreras elegidas, avance por lección, claridad, sellos, meta, días activos y, si lo permite, sus calificaciones y su test). Puede quitar a cualquier tutor o dejar de compartir.
- **Tutor** (este panel, `/familia/`): escribe el código y su nombre («Mamá»). Ve todo en tiempo real y puede seguir a varios hijos.
- Código: `src/familia.js` + `src/familia.css` (los inyecta `src/build.py`); panel en `familia/index.html`; reglas en `familia/firestore.rules`.
- Sin configuración, la app y el panel muestran «Muy pronto».

## Conectarlo (una sola vez)

1. Crear el proyecto de Firebase `vocatlas` (separado de Strattpllaner, por ser datos de menores).
2. Authentication → Sign-in method → activar **Anónimo**. Agregar `strattpllaner.github.io` a dominios autorizados.
3. Firestore Database → crear (modo producción, región `us-central1` o `northamerica-south1`).
4. Configuración del proyecto → Agregar app web → copiar `apiKey`, `authDomain`, `projectId`, `appId` a `familia/config.json`.
5. `cd familia && firebase deploy --only firestore:rules --project <id>`
6. `python3 src/build.py`, commit y push.

## Pendiente
- Agregar al aviso de privacidad qué se comparte con el tutor y que el alumno lo controla.
