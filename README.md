# Becario al borde de un ataque de cierre

*Una aventura de cierre.* Aventura gráfica «point and click» original, al estilo de las de los noventa (9 verbos,
inventario, diálogos y duelos verbales por correo: «Responder a todos»), hecha en JavaScript sin dependencias ni
compilación: todo el arte es pixel art procedural en planos de color (`docs/ART_GUIDE.md`) y la música se sintetiza en el navegador.

Viernes, 18:30. Bruno Pellejo, becario desde hace seis años en el periódico ficticio **El Incontable** (elincontable.es), tiene hasta el
cierre de las 21:00 para firmar, por fin, en papel.

> El medio, la empresa y **todos los personajes son ficticios**. Cualquier parecido con periódicos, empresas o personas
> reales es pura coincidencia.

## Jugar en local

```
node tools/serve.mjs          # http://localhost:8080/  (otro puerto: node tools/serve.mjs 9000)
```

Hace falta servirlo por HTTP (son módulos ES); vale cualquier servidor estático. Todas las rutas son relativas, así que
funciona tal cual desde una subcarpeta (por ejemplo, GitHub Pages: basta publicar la raíz del repositorio; el fichero
`.nojekyll` evita que Jekyll toque nada).

## Jugar en el iPhone (pantalla completa, en horizontal)

El Safari del iPhone no deja poner una web a pantalla completa, pero el juego se instala como una app y así se abre sin
barras del navegador:

1. Abre el juego en **Safari**.
2. Toca **Compartir** (el cuadrado con la flecha hacia arriba) y elige **«Añadir a pantalla de inicio»**.
3. Abre **Ataque de cierre** (el nombre corto del icono) desde el icono nuevo, con el móvil **en horizontal**.

La partida se guarda igual (autoguardado al cambiar de sala). En el iPad, Android y el ordenador basta con la opción
**«Pantalla completa»** del título o del menú de pausa (o la tecla **F**). En vertical se puede jugar, pero sale un aviso
para girar el móvil: en horizontal el juego ocupa todo el alto.

## Controles

- **F**: pantalla completa (ordenador).
- **Clic izquierdo** en el suelo: andar (doble clic: correr; mantener pulsado: seguir al puntero). Sobre un objeto o persona: «Ir a». Doble clic en una salida: salir ya.
- **Directorio con atajos** (el tótem de la Redacción, junto al ascensor): lleva a cualquier sala ya visitada. El
  **ascensor**, tras elegir planta, ofrece también las salas ya visitadas de esa planta (Esc: el rellano).
- **Verbo + objeto**: clic en un verbo y luego en el objeto, la persona o el icono del inventario.
  «Usar» y «Dar» con un objeto del inventario: verbo → objeto → destino.
- **Clic derecho** (pulsación larga en táctil): verbo por defecto (Mirar, Hablar, Ir a).
- **Clic** durante un texto: pasa al siguiente. **Esc**: salta una escena o abre el menú (guardar, cargar, velocidad
  del texto, volumen). El icono ≡ del panel también abre el menú. **1-9**: elegir opción de diálogo.
- La partida se autoguarda al cambiar de sala («Continuar» en el título) y hay 3 ranuras manuales.
- Si te atascas: **Usar el móvil** (llama la abuela: pistas en tres niveles según dónde estés; también el correo y las llamadas perdidas). Mirar la **ficha de la página 7** dice lo que falta; **Mirar a Bruno**, lo que quiere ahora.

## Pruebas

Necesitan Node 18+ y `playwright` (con Chromium) accesible para Node.

| comando | qué hace |
|---|---|
| `node tools/test-all.mjs [--rapido] [--sala=<id>]` | **todas las pruebas** (40) en paralelo con tabla de resumen (cada una en su propio puerto libre); con `--sala`, solo lo que toca a esa sala (incluido el test de comedia de su paquete) |
| `node tools/sala.mjs <id>` | vista previa de una sala para los artistas: todos los actos, depuración, «ver hotspots» e informe de PNJ (rediseño: `docs/GUIA_REDISENO.md`) |
| `node tools/test-motor.mjs` | motor y kit del rediseño (pose sentada, penumbra, plano detalle, ver hotspots, objetivos táctiles) sobre una sala de demostración |
| `node tools/test-fase0.mjs` | sistemas comunes del plan de comedia (duelo, ficha viva, pistas en 3 niveles, hora por hitos, ambiente, doble clic/correr, apagón, estampida, megafonía, titular, tarjeta final) sobre `tools/demo-fase0.js` |
| `node tools/check.mjs` | comprobación estática del contenido (ids lógica/arte, flags, salidas, líneas de más de 80 caracteres) |
| `node tools/smoke.mjs` | prueba de humo de la interfaz (título, 10 salas, inventario, duelo, guardar/cargar, menú, créditos, táctil) |
| `node tools/test-titulo.mjs` | el título: el cartel rojo por defecto (`content/titulo.js`), su menú de tres o cuatro entradas con ratón y dedo, el nombre nuevo (`<title>`, manifest, créditos), la cartela FE DE ERRATAS literal y una partida guardada antigua |
| `node tools/walkthrough.mjs [--alt\|--alt2]` | la partida completa (los 42 pasos del recorrido simplificado, `tools/walk-data.mjs`: el apagón y el regletero, el D1 con la reunión en marcha, Evaristo, el alta de Brais con Eutimio y los cuatro duelos) hasta la tarjeta FE DE ERRATAS y los créditos, en el orden de la tabla o en los alternativos (`--alt2` juega también los opcionales: la reunión con la estampida y el atasco, y el kanban) |
| `node tools/test-simplificacion.mjs` | la simplificación de los Actos II-III (`docs/informes/simplificacion/`): el hueco sin la reunión, el alta de Brais en Sistemas, D2 3 de 4, D4 a cuatro fallos, los avisos de réplicas, los opcionales y las partidas viejas |
| `node tools/extras.mjs` | la partida completa con todos los extras y momentos de situación intercalados (118 pasos: plan §3.5, E1.9, E2 §10.1, E5 §7.4, E6 §11.1 y E7 §6: las cuatro salidas del atasco, los fallos del regletero, las columnas equivocadas, a oscuras, el corte «MIENTRAS, EN LA REDACCIÓN», la vía del Vending, D2 con la réplica larga, la tele con Usar, el sobre de azúcar que abre el impreso, «Importe cero», los folios de Begoña…) |
| `node tools/test-comedia-p{1,2,3,4}.mjs` | pruebas detalladas de cada paquete de la reescritura de comedia: P1 Vestíbulo, Sistemas y final · P2 Redacción y Despachos · P3 Vending, Redacción de papel y Administración · P4 Sala Amazonas, Marketing y Comercial, Eventos y clímax |
| `node tools/test-e5.mjs` | ENMIENDA E5: las pruebas de sus paquetes (`test-e5-motor` y `test-e5-pa` … `test-e5-pe`: estampida y atasco, apagón jugable, regletero, ticket 0.441, armario 27, columna del kanban, rotulador, señal tras el clímax, ascensor con atajos) y la medida del camino principal |
| `node tools/test-e6.mjs` | ENMIENDA E6: las pruebas de sus paquetes (`test-e6-motor`, `-i1` y `test-e6-pa` … `-pf`: el corte de la Redacción a oscuras, el atasco anunciado, la tele de la Sala, D2 «que quepa» y D3 con la frase a medias, el armario y la columna sin explicaciones, el rotulador colgado, el titulador con «LA CASA: 225.000», la interfaz) y la medida del camino principal y los topes de E6 |
| `node tools/test-e7-motor.mjs` · `node tools/test-e7.mjs` | ENMIENDA E7: el duelo de Gervasio «no le pises la frase» (`aTiempo`: escribe a trozos; contestar antes de tiempo le corta, sin fallo) con ratón y dedo, D1/D2/D4 sin cambios y F3; el nudo del Acto II (Aurora, Begoña y los folios, el sobre de azúcar que abre el impreso, «Importe cero»), la tele con Usar, F4, F6, golpes restaurados, la medida del camino principal y los topes de E7 |
| `node tools/test-heredado.mjs` | lo que comprobaban los antiguos tests de paquete y sigue valiendo (bloqueos del torno, ascensor, armario tras guardar, el Lector Medio nunca preside, Eventos, migración de partidas viejas) |
| `node tools/play-mouse.mjs [--solo=raton\|conexiones\|geometria]` | la partida **entera** (pasos 1-49, los cuatro duelos, el final y los créditos) **solo con ratón real** y sin modo rápido (los anuncios de Maripaz se cierran con clic en la «×» o esperando su cuenta atrás), cada salida del edificio en los dos sentidos con clics reales, y la auditoría de geometría de todos los hotspots en cada acto |
| `node tools/escenas.mjs [--pasos=8,42]` | revisión de escenas: una captura por línea dicha (intro, 7.2, duelos, 7.3a, 7.3, clímax, epílogo, tarjeta FE DE ERRATAS, créditos) y quién habla fuera de cámara o tapado |
| `node tools/contactos.mjs [--actos=a1]` | hoja de contactos del edificio: las 10 salas en cada acto y los cuatro núcleos lado a lado (`tools/shots/rediseno/final/`) |
| `node tools/fuzz.mjs` | guardar/cargar en cada acto, perder cada duelo, y Dar/Usar todo con todo (sin callejones) |
| `node tools/contrast.mjs` | legibilidad: contraste de los colores de cada personaje sobre los fondos reales, del panel, los menús y el duelo |
| `node tools/make-icons.mjs` | regenera los iconos de la web app (`icons/`) con el propio código de dibujo del juego |
| `node tools/text-audit.mjs [--estatico] [--plan] [--e2] [--e5] [--recuento]` | auditoría de textos (longitud, signos de apertura, nombres (con sus tildes, y avisa de «Zacarías», «Zacarias», «Rubén» o «Paco» sobrantes: el becario es Brais y Sistemas, Eutimio), horas y palabras prohibidas a la vista: «Pajarera», «Office»); reglas del plan de comedia (remates «Como…», palabras vetadas, «Dirección» solo en «Reunión de Dirección», Diseño e Infografía nunca juntos, topes de muletilla) y de la ENMIENDA E2 («desde [fecha]» ≤ 6, «cariño» ≤ 20 sin Eventos, «(*» = 0, «pop-up» ≤ 8, «interstitial» ≤ 2, opciones repetibles de §7.6…): y de la ENMIENDA E5 (coletilla «Y/Con/Sin/Ni + 1-3 palabras» ≤ 46 y ≤ 10 % por personaje, «chaval» ≤ 12, «criatura» ≤ 6…): con `--plan --e2 --e5` cuentan como fallo (así la lanza `test-all`). Con `MARCA_VETADA=<expresión>` comprueba además que esa marca no aparece en ningún fichero |
| `node tools/music-check.mjs` | comprueba las pistas de música |
| `node tools/review.mjs` | hojas de contactos para revisión visual (todas las salas por acto y los momentos clave) |
| `node tools/shot.mjs <sala> [--debug]` | captura de una sala · `node tools/actors.mjs`: hoja del reparto |
| `node tools/capturas-arte.mjs [--solo=<sala>,reparto,duelo,movil,climax,epilogo,insertos,resumen]` | capturas del arte (`tools/shots/final-*.png`): cada sala entera en sus estados, el reparto, un duelo, el móvil, el clímax, el epílogo, los planos detalle y una hoja con una captura por sala (estilo: `docs/ART_GUIDE.md`) |
| `node tools/test-arte.mjs` | el arte: todas las salas en todos sus estados sin errores, el reparto en todas sus animaciones y variantes, ni rastro de tramado en los fondos y un color dominante distinto por personaje |

Depuración en el navegador: `?debug=1` (hotspots, suelo, consola con F3) y `?room=<sala>` (empezar en una sala).

## El edificio

Diez salas en cuatro plantas, con un mismo núcleo (escalera + ascensor) en cada una (mapa completo:
`docs/CONTENT_SCHEMA.md` §2.6; rediseño: `docs/GUIA_REDISENO.md`):

- **Planta 2:** Marketing y Comercial (con la puerta de Eventos / Sala Polivalente y el pasillo de Administración).
- **Planta 1:** la Redacción (1270 px; al llegar, un vestíbulo de planta con los Despachos, el Vending, la Secretaría de
  Redacción y, tras una puerta doble, la Redacción de papel / Cierre; de los Despachos se pasa a la Sala Amazonas).
- **Planta 0:** el Vestíbulo (tornos). **Planta −1:** Sistemas (solo en ascensor).

## Estructura

```
index.html, style.css      página y lienzo (320×200, escalado entero)
engine/                    motor: bucle, salas, actores, caminos, diálogos, duelos, interfaz, audio, fuente bitmap
content/game.js            título, respuestas por defecto, pistas, avisos comunes · content/titulo.js: el cartel del título
content/actors.js          el reparto · content/items.js: el inventario · content/duelo.js: datos de los duelos
content/flags.js           todos los flags · content/music.js: la música
content/rooms/<sala>.js    lógica de cada sala (textos, puzles, diálogos) · content/rooms/art/<sala>.art.js: su geometría, y lib-<sala>-limpia.js: su dibujo
content/escenas/           escenas largas (clímax, final y créditos)
docs/                      guion (GUION_BIBLIA.md, GUION_ADENDA.md) y referencias técnicas (CONTENT_SCHEMA.md, ART_GUIDE.md)
tools/                     servidor local, pruebas y utilidades de captura
```
