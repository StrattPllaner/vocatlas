# Sonidos v156

Leo eligió, función por función, entre dos ideas por sonido (`dist.py`, opciones `uno` y `dos`).
Regla: cada grupo tiene su material y ninguna función se parece a otra.
- Botones: objetos (madera, cartas, interruptores, burbujas), sin notas.
- Respuestas: campanitas (bien sube; mal es madera grave que baja).
- Premios: arpa y campanas.
- Mapa: agua.
- Cofres y puertas: metal y madera.
- Lecciones: papel.
- Yo: tela.

Elegidos:
- Opción `dos`: tap, tab, go, back, open, note, up, llave, casi, aprobado, traje, dia, noche, guarda, aviso.
- Opción `uno`: off, pop, ok, no, err, stamp, isla, hunde, candado, cofre, puerta, premium.
- El resto se quedó como en la v154 y la v155.

Cada uno se igualó al volumen del archivo que reemplaza, para que los volúmenes de `SFXV` sigan sirviendo.

Grabaciones, todas CC0 1.0 (dominio público):
- Kenney (kenney.nl): Interface Sounds, Impact Sounds, RPG Audio, Casino Audio y UI Audio.
- VCSL (github.com/sgossner/VCSL).
- Los pops, monedas y sellos de la v150 (`git show bc508b3:media/sfx/...`), que salen de esas mismas fuentes.

Scripts:
- `bank.py`: mide la afinación de VCSL.
- `meas.py`: cataloga las grabaciones de Kenney.
- `dist.py`: arma los sonidos y depende de `estilos.py` y `sat.py`.
- `sim.py`: mide qué tanto se parecen los sonidos entre sí.

Las rutas apuntan a `/tmp`; cámbialas a donde tengas las bibliotecas.
