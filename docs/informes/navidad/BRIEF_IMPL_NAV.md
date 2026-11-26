# Implementar el guion de NAVIDAD de «FE DE ERRATAS» — reglas comunes a todas las tandas

Repo: /home/user/monkeyisland27 (JS vanilla, módulos ES, sin build; 320×200; lógica en `content/`, arte en
`content/rooms/art/*.art.js`, motor en `engine/`). NO hagas operaciones de git que escriban (el director hace los
commits); `git status` y `git diff` sí.

## Qué es esto
El dueño ha aprobado una ronda nueva del guion (Navidad, recorte reformulado, presentación del fax). Ficheros (NO
los edites):
- `docs/GUION.md`: el juego tal como está programado HOY (referencia del «antes»).
- `docs/GUION_PROPUESTA.md`: lo mismo con los cambios de la ronda marcados: lo que desaparece, tachado `~~…~~`; lo
  nuevo, debajo; cada bloque cambiado lleva `> NOTA: [Nn] …` ([N1]–[N17] y [N-FAX]) que dice qué cambia y qué
  implica en código/arte. Los comentarios HTML `<!-- fichero · id -->` dicen de qué fichero e id sale cada bloque.
  La cabecera resume las notas.
- `docs/GUION_PROPUESTA_LIMPIO.md`: lo mismo sin tachados; es CÓMO TIENE QUE QUEDAR el juego. En caso de duda manda
  la copia limpia; [N17] corrige a las notas anteriores.
- Contexto (si necesitas la intención de algo): `docs/informes/navidad/` (DECISION_FAX.md, DECISION_LECTOR.md,
  N*_FAX.md para la descripción plano a plano del fax, N2_RECORTE.md, JUEZ.md, LECTOR.md).
El trabajo va en cuatro tandas; a ti te toca solo la tuya (lo dice tu encargo). No implementes cambios de otras
tandas aunque los veas; si uno de los tuyos depende de otro que no te toca, hazlo de forma que no rompa y anótalo.
Al terminar CADA tanda el juego debe poder jugarse de principio a fin.

## Cómo trabajar
- Lee primero `docs/CONTENT_SCHEMA.md` y `docs/guion2-impl/GUIA_AUTORES.md` (incluidas sus secciones «Guion nuevo ·
  tanda 2/3/4» de la ronda anterior: cómo quedó el juego, `tras:` en diálogos, `migrarPartida`, etc.). Añade al
  final de GUIA_AUTORES una sección «Navidad · tanda N» con lo que la siguiente tanda necesita saber.
- Como el contenedor puede reiniciarse, lleva un diario breve en
  `/tmp/claude-0/-home-user/9ff6df9a-ef7e-5fcd-8c2a-38c4f58ddcea/scratchpad/impl/NAV_T<n>_PROGRESO.md` (hecho y
  verificado / falta), actualizado tras cada bloque; si al empezar ya existe, continúa desde él.
- Para cada nota de tu tanda: localiza el bloque por su comentario HTML, aplica el texto LITERAL de la copia limpia
  (ni una palabra distinta: es comedia aprobada línea a línea) y la lógica que describa la nota.
- Los ids técnicos (salas, objetos, flags, actores: `paco_ticket`, `ruben`, `teclaGoyita`, `pieza_recortada`…) NO
  se renombran. Flags/objetos/objetivos nuevos, con las convenciones existentes. Si desaparece o cambia algo que una
  partida guardada puede tener, actualiza `migrarPartida` en `content/game.js`: una partida antigua debe cargar y
  poder terminarse.
- Pistas/objetivos (`content/pistas.js`, `engine/objetivos.js`): cada cambio de puzle se refleja ahí con los textos
  de la copia limpia. Regla del dueño: NADA puede quedar bloqueado ni sin orientación; toda puerta cerrada da una
  respuesta que orienta. Tope de 6 opciones visibles por personaje (hay una prueba que lo vigila).
- ≤ 80 caracteres por línea hablada. `node tools/check.mjs` y
  `node tools/text-audit.mjs --estatico --plan --e2 --e5 --e6 --recuento` en verde; si un tope de
  `tools/plan-rules.mjs` salta por texto aprobado, NO reescribas el texto: ajusta el tope lo mínimo y dilo.
- Arte: pixel art procedural en los `*.art.js`, con la paleta y el estilo existentes (`docs/ART_GUIDE.md`).
  Atrezzo pequeño y legible. Haz capturas (Playwright preinstalado; mira cómo las hacen los `tools/test-*.mjs`) y
  MÍRALAS antes de dar nada por bueno.

## Pruebas
- La batería es `node tools/test-all.mjs` (33 pruebas, ~40 min; admite `--jobs=4` y `--solo=<nombre>`). Muchas
  comprueban textos y pasos literales del juego de hoy: actualízalas para que comprueben el juego NUEVO (recorrido
  canónico en `tools/walk-data.mjs`; `walkthrough` y `play-mouse` con `--alt`/`--alt2`, `extras`, `fuzz`,
  `bloqueos`, `coherencia`, `audit-guion3`, etc.). Nunca desactives, saltes ni vacíes una prueba; si una
  comprobación pierde sentido, sustitúyela por la equivalente del comportamiento nuevo y lístalo.
  `tools/audit-guion3.mjs` compara el juego con GUION_PROPUESTA_LIMPIO.md: durante las tandas 1–3 dará líneas del
  guion que aún faltan (son de tandas posteriores); ajústalo para que distinga por tanda lo pendiente (lista
  explícita, que la tanda 4 dejará vacía), sin silenciarlo.
- Pruebas nuevas de tu tanda en `tools/test-nav-t<n>.mjs`, registradas en `test-all`: cada cambio hace lo que dice
  el guion, jugándolo con ratón, incluida la carga de una partida guardada del juego anterior a mitad de cada acto.
- Exigencia del dueño (encontró bloqueos que las pruebas no vieron): para cada puerta nueva o movida, (a)
  intentarla antes de tiempo orienta; (b) la abuela manda al sitio correcto en cada estado; (c) funciona en varios
  órdenes; (d) partida vieja a mitad de bloque carga y termina.
- Antes de entregar: `node tools/test-all.mjs` completo en verde DESPUÉS de tu último cambio de código. Si no
  llegas, entrega diciendo exactamente qué falla y por qué; no maquilles.

## Reglas de contenido que no se rompen
- Cadena final blindada, literal: «Abrígate tú.» → «¡Me ha contestado el periódico!» → tarjeta FE DE ERRATAS →
  créditos; nada anticipa quién es la lectora; «La cuenta de siempre» de Yoli, exacta; «¿Cuántos, de un millón?» /
  «Una.». Nadie salvo la abuela dice «abrígate».
- Anselmo «El modelo es de fuera. El prompt es de dentro.» / «Eso lo hace nuestro.» alcanzable y en el camino.
- El nombre del periódico REAL en que se inspira el juego no aparece en ningún sitio del repo.
- Nada del director; «Dirección» solo en «Reunión de Dirección»; nunca «Consejo». Las croquetas se quedan todas.
- Vetado: amigo invisible, villancicos, titulares navideños, belén.
- No inventes texto. Si falta una línea para que algo funcione, usa una existente que encaje; si no hay, escribe la
  mínima, sobria y sin chiste, y LÍSTALA en tu informe.

## Informe final al director
Notas implementadas (y cuáles dejas y por qué); ficheros tocados; líneas escritas por ti, literales; cambios en
topes o reglas; pruebas actualizadas y nuevas, con el resultado de la última `test-all`; capturas en
`tools/shots/nav-t<n>-*.png` de lo que el dueño debería ver (lista con una frase por captura); y dudas o
incoherencias del guion.
