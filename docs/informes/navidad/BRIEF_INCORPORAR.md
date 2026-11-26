# Incorporar al guion la versión de NAVIDAD y el recorte reformulado

Repo /home/user/monkeyisland27. NO hagas git (el director hace los commits). Solo tocas ficheros de `docs/` y, si
hace falta, `tools/guion-limpio.mjs`.

## Punto de partida
El juego publicado coincide con `docs/GUION_PROPUESTA_LIMPIO.md` (la ronda anterior, [P4]–[P17], ya está
programada). Empieza una ronda nueva:
1. Copia `docs/GUION_PROPUESTA_LIMPIO.md` sobre `docs/GUION.md` (GUION.md vuelve a ser «el juego tal como está
   hoy»); ajusta su cabecera para que lo diga y quita de él las notas `> NOTA: [Pn]` que solo describían cambios
   ya hechos (conserva las que documentan reglas vigentes, p. ej. el tope de 6 opciones, reescritas como norma).
2. Crea el nuevo `docs/GUION_PROPUESTA.md` a partir de ese GUION.md, con los cambios de esta ronda MARCADOS con
   la misma convención de siempre: lo que desaparece, tachado `~~…~~`; lo nuevo, debajo; cada bloque cambiado con
   `> NOTA: [Nn] …` que diga qué cambia y qué implica en código/arte; los comentarios HTML `<!-- fichero · id -->`
   intactos. Cabecera con el resumen de las notas [N1]… de la ronda.
3. Regenera `docs/GUION_PROPUESTA_LIMPIO.md` con `node tools/guion-limpio.mjs` (y `--check`); adapta la
   herramienta si la numeración [Nn] lo requiere.

## Fuentes (en docs/informes/navidad/)
`BRIEF.md` (reglas y los 12 puntos aprobados), `N1.md`, `N2.md`, `N3.md`, `JUEZ.md` (apartados A, C, D, E, F: es
el árbitro: usa la versión y las líneas literales que el juez elige; nunca una línea que el juez puntuó 1 o tumbó
en D), `BRIEF_RECORTE.md`, `N1_RECORTE.md`, `N2_RECORTE.md`, `N3_RECORTE.md`.

## Decisiones del dueño (mandan sobre todo lo anterior)
- Vetados: amigo invisible, villancicos, titulares navideños (Titulator y minijuego de titulares no se tocan,
  salvo el titular de «hazaña» si el recorte lo obliga: entonces propón uno y márcalo «pendiente del dueño»).
- Aprobadas TODAS las recomendaciones del juez (apartado F): periodista de los regalos = Ramírez (sin las dos
  líneas que explican por qué le regalan); haba del epílogo: Bruno corta, le sale y la esconde («Este año no ha
  salido el haba.»); epílogo el sábado a las 0:50 en un mesón pegado a la rotativa (decorado nuevo pequeño);
  croquetas: se quedan TODAS, cambia solo la hora 21:05 → 21:30 dentro de sus líneas (y 21:04 → 21:29 la
  trituradora; resuelve la incoherencia que señala el juez de que eso queda después del cierre de las 21:00 con
  el mínimo cambio y anótalo); R12 nueva «Esto hay que cerrarlo antes de fiestas.» / «Antes de fiestas es después
  de Reyes.»; R01: pareja de hoy, fuente nueva (hilo «Felices fiestas»); el cuadrante pasa al Titulator en el
  Acto II y vuelve a Bruno al revocarlo; nota de gasto = la señal de la cena, justificante el azúcar de hoy;
  abrigos en versión barata; Brais vive de atún y de roscones; columna falsa del kanban sin cambios.
- Los arreglos del juez: Pilar «¿Tiene patrocinador?» / «No.» / «Entonces es una cena.»; la foto del 98 es
  «Comida de verano, 1998» e Íñigo la descuelga con «...Me la quedo.».
- **El recorte: versión B (N2_RECORTE.md) como base**, con dos añadidos: de la C (N3_RECORTE) «No te sobra texto;
  te sobra aire.» como PRIMER diagnóstico de Aurora (solo esa línea; no el mecanismo de juntar párrafos); y de la
  A (N1_RECORTE) el intercambio «Corta por abajo.» / «Abajo está la conclusión.» / «Por eso está abajo.» Evita
  que «Por eso está abajo» (Aurora) y «POR ESO ESTABA ABAJO.» (Teodoro) suenen a chiste repetido: decide dónde va
  cada una para que la segunda sea eco y no duplicado, o quédate con una y dilo. El 26 % desaparece de TODO el
  guion (Herminia, Leoncio, cartel, ficha de Begoña, factura, pistas, diagrama, clímax). La cesta y la calefacción,
  sin porcentaje («¿En qué?» / «En la cesta.»; «El cierre es a las 21:00. El termostato no lo sabe.»).
- PENDIENTE (no lo incorpores; deja una nota [N-FAX] de «pendiente» en la ficha de Teodoro): la presentación
  visual de lo que dice el fax se está rediseñando aparte.

## Reglas
- Todas las restricciones de BRIEF.md siguen vigentes (cadena final blindada literal; nada anticipa a la lectora;
  46 pasos netos; tope de 6 opciones visibles por personaje, encadenando; ≤ 80 caracteres por línea; Maripaz por
  soporte; sin religión como blanco: el belén, si entra, sin los Reyes de sellos; sin «No es X. Es Y.»; etc.).
- No inventes chistes. Si para coser dos propuestas falta una línea, usa una de las propuestas; si no hay, escribe
  la mínima, sobria, y lístala para el dueño.
- Coherencia: tras incorporar, relee el documento ENTERO buscando contradicciones (horas, quién tiene qué objeto,
  qué sabe Bruno en cada momento, pistas de la abuela que mandan a algo que ya no existe, referencias a «6:00»,
  al 26 %, a 21:05, al sobre/justificante, a la taza). Arréglalas y lístalas.

## Informe final al director
Lista de notas [Nn] con una línea cada una; cadena de pasos antes/después; líneas que has escrito tú (literales);
contradicciones encontradas y cómo las has resuelto; lista de arte nuevo que implica (por sala); y dudas para el
dueño.
