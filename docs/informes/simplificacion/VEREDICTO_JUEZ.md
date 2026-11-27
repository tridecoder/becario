# Veredicto del juez: revisión de jugabilidad tras la simplificación

*Material: diarios de ciego1 (tozudo, 1 pista, ~208 acciones) y ciego2 (impaciente, 13 pistas, ~281 acciones), y
`PROPUESTA_SIMPLIFICACION.md`. He comprobado cada hallazgo en el código. No he tocado el código.*

Criterio: lo mínimo. Un atasco solo de ciego2 pesa menos. P1 = imprescindible, P2 = conveniente, P3 = opcional.

## 1. Tabla resumen

| # | Hallazgo | ¿Verificado? (archivo:línea) | Fallo | Prio |
|---|---|---|---|---|
| 1 | Begoña: N2 «hazla mal» / N3 «pídele una bien hecha» | Sí. `content/pistas.js:129-130`. La solución es una nota mala (el azúcar) y luego «enséñeme cómo es una nota bien hecha» (`administracion.dialogos.js:157`). La N3 se lee como «hazla bien». «Varios» e «Importe cero» son chistes que no llevan a nada (`:111-126`) | PISTA (solo la N3) | P1 |
| 2 | Silla 112: no se ve que basta con *contárselo* a Pilar | Sí. `cpd.js:536-538` y `:410-414`: al ver la silla, Bruno no la relaciona con Pilar | TEXTO (una frase de Bruno) | P1 |
| 3 | El café cae sin que nada lo diga | Sí. `office.js:59-64` y `:70`: solo efectos de sonido y `give` | TEXTO (una frase de Bruno) | P2 |
| 4 | Chicle: solo la N3 habla de pegar | Sí. `pistas.js:64-67`. Pero `vestibulo.js:478` ya enseña el chicle de Celestino | TEXTO (una frase de Bruno) | P3 |
| 5 | Regleta R-3: Eutimio no tiene opción y el registro parece decorado | **Falso en parte.** `cpd.js:309`: «¿Y por qué no va?» contesta «Está todo en el registro. Nadie lo lee.», y el registro (`:601-608`) dice R-3. ciego1 siguió ese camino sin problema | NO TOCAR | — |
| 6 | Objetivo vago «Sin lo de Brais, Íñigo me desapalanca» | Sí, y además es una **incoherencia**: `pajarera.js:150-151` lo dice también antes de encontrar a Brais (el D3 se puede jugar con `acto_3_iniciado`, `:525`), así que Bruno nombra a alguien que aún no conoce | TEXTO | P1 |
| 7 | Tras ganar a Íñigo no queda objetivo para el empujón | **Falso.** Existe el objetivo `empujon` (`pistas.js:213-216`, meta `:30`). Además el cartón se tambalea y cruje, y Celestino avisa por megafonía a los 10, 25 y 45 s sin hacer nada (`sala_amazonas.js:755-772`). ciego1 lo vio con «Mirar a Bruno» y ciego2 por la megafonía | NO TOCAR | — |
| 8a | D3: R07 empieza como R03 («para… para cuando…») | Sí. `pajarera.js:256` frente a `:257`, y está hecho a propósito (`:250`). Pero los dos jugadores escucharon la frase entera y aun así se confundieron | TEXTO (trocear el `attackText` que ya existe, `:244`) | P2 |
| 8b | La pista de R07 manda a un ordenador que no se puede leer | Sí. `pajarera.js:563`: en el Acto III Gervasio está siempre (en la puerta) hasta el D3, así que el aviso del duelo apunta a un sitio imposible. Les pasó a los dos | BUG | P1 |
| 9 | «Te sobra aire» despista | Sí (`catacumba.js:1003`), pero Aurora sigue enseguida con «que la mida Teodoro» | NO TOCAR | — |
| 10a | La ficha gana a Maripaz «sellada por Aurora», pero mirarla no lo dice | Sí. El título está en `items.js:213`. El sello de Aurora es solo un efecto de sonido (`catacumba.js:432`) y el remate dice «Sellada por…» (`sala_amazonas.js:159`) | TEXTO | P2 |
| 10b | D4: el correo de Evaristo tienta ante «48.000 €» | Sí. `climax.js:83-84` no tiene `wrongObject` para el correo y contesta el genérico «Ese input no escala». No penaliza (`engine/duel.js:511-515`) | TEXTO (una línea de Íñigo) | P2 |
| I1 | «Mirar a Bruno» habla de Maripaz y Siestatón antes de conocerla | Sí. `pistas.js:22` y `:92`: el objetivo `cms` está activo desde `acto_2_iniciado`, pero lo de la web solo lo dice Maripaz (`sala_amazonas.js:720-721`, flag `maripaz_pide_web`) | PISTA (cambiar `activo`) | P1 |
| I2 | El móvil no hace fotos («derechos de imagen») y la solución es una foto | Sí. `items.js:301`, respuesta genérica para todo | TEXTO (una línea solo para Brais) | P3 |
| I3 | La ficha dice «Me falta otra fuente» con el fax de F.P. ya en la mano | Sí. `items.js:219` y `:243`: sale la misma línea con una fuente o con las dos | TEXTO | P2 |
| I4 | «Usar ordenador con pieza» dice que faltan hueco, fuente y firma | Sí, y es falso: la pieza solo se escribe con `casilla_fuente`. `pecera.js:398` | TEXTO | P2 |
| I5 | Rotulador con la pieza da la respuesta genérica del manual | Sí (`game.js:20`). Es la respuesta por defecto, a propósito | NO TOCAR | — |
| I6 | «Tenías la espalda desaprovechada» sin efecto visible | **Falso.** El adhesivo se pinta en el sprite (`actors.js:211-226`) y lo comentan Yoli, Gervasio y Aurora | NO TOCAR | — |
| I7 | Coger la chaqueta no dice que la coges | Sí. `pecera.js:421-429`: solo habla del sobre | TEXTO | P3 |
| B | Titulares atribuidos a «Bruno» en el Acto III | **Intencionado, no es un bug.** `pajarera.js:65-72`: «tras la revelación de Rubén, el titular lo dice Bruno, contagiado». Lo mismo en Brais (`cpd.js:396-402`, «Ya hablo como tú») | NO TOCAR | — |
| a | Con Brais libre ya no se aprenden R13 ni R15 y el kanban opcional queda cerrado | Sí. `pecera.js:583-589` (solo una línea). `columna` pide `rep_13` (`pistas.js:199`). El D4 se puede ganar sin ellas: hay 6 réplicas fuera de Brais | CAMBIO MENOR (reusar las dos opciones del armario) | P2 |
| b | Anselmo, «Necesito la baja de Brais.», pide fotos y lleva el álbum a él | Sí. `pecera.dialogos.js:171-174`: sale desde `ruben_encontrado` | TEXTO (cambiar las condiciones) | P2 |
| c | Orden del día: «Se decide en el punto 3.» | Sí, y ya es falso. `sala_amazonas.js:398` | TEXTO | P2 |
| d | Recolocar «Y una reunión solo se acaba cuando…» de Aurora | La idea ya está en la N1 de `reunion` (`pistas.js:102`) y en el orden del día (`sala_amazonas.js:388`). Para recolocarla haría falta una opción nueva en un menú de Aurora que ya está lleno (`catacumba.js:463-465`) | NO TOCAR | — |

## 2. Cambios exactos

### 1 · Begoña (P1). `content/pistas.js:130`
La abuela se toca porque la N3, tal como está, contradice a la N2 (regla: «que una pista no se contradiga»). La N2 se queda igual.
- Actual: `['Lo que lleves en el bolsillo vale de justificante. Y pídele una bien hecha.', 'Administración: nota de gasto a Begoña, con el azúcar. Y una bien hecha.']] },`
- Propuesta: `['Lo del bolsillo vale de justificante. Y que te enseñe una bien hecha.', 'Administración: la cena, con el azúcar. Y «enséñeme una nota bien hecha».']] },`

### 2 · Silla 112 (P1). `content/rooms/cpd.js`
Una línea nueva de Bruno, solo si Pilar ya ha dicho que le falta la 112 (`eventos_falta_112`), en los dos sitios que ponen `silla_112_vista`:
- `:538`, actual: `        api.setFlag('silla_112_vista', true);`
  Propuesta: `        api.setFlag('silla_112_vista', true);`
  `        if (api.flag('eventos_falta_112')) await api.say('La 112 que le falta a Pilar. Tengo que decírselo.');`
- `:413`, el mismo añadido detrás de `api.setFlag('silla_112_vista', true);` (opción «¿De dónde es esa silla?»).

El atún y el táper se quedan: son chistes.

### 3 · Café (P2). `content/rooms/office.js:70`
- Actual: `  if (!api.has('cafe')) await servirCafe(api);`
- Propuesta: `  if (!api.has('cafe')) { await servirCafe(api); await api.say('Un café. Este no es para mí.'); }`

### 4 · Chicle (P3). `content/rooms/vestibulo.js:235`
El chiste se queda. Se añade una línea detrás:
- Actual: `    await api.say('La pongo en la casilla. Se cae. Ni mi foto quiere estar en el organigrama.');`
- Propuesta: la misma línea, y debajo `    await api.say('Necesito algo que pegue.');`

### 6 · «Lo de Brais» (P1). `content/rooms/pajarera.js:151`
- Actual: `    await api.say('Tengo el acta. Pero sin lo de Brais, Íñigo me desapalanca.');`
- Propuesta:
  `    await api.say(!api.flag('ruben_encontrado') ? 'Tengo el acta. Pero en el armario 27 sigue tecleando alguien.'`
  `      : 'Tengo el acta. Pero sin el alta de Brais, Íñigo me desapalanca.');`

### 8a · Trozos de R07 (P2). `content/rooms/pajarera.js:256`
Sin texto nuevo: se trocea el `attackText` de R07 que ya existe (`:244`). El aviso de «no le pises la frase» sigue funcionando con la frase a medias.
- Actual: `      R07: ['Esto se necesitaba para...', 'para cuando...', 'me consta que ya lo hablamos.'],`
- Propuesta: `      R07: ['Esto ya se...', 'se habló. Me consta...', 'Lo hablamos.'],`
- El comentario de `:250` («El R07 empieza como el R03…») hay que quitarlo.

### 8b · Ordenador de Gervasio (P1, bug). `content/rooms/pajarera.js:563`
En el Acto III, Gervasio guarda la puerta de la Sala, no su mesa.
- Actual: `  if (here(api, G)) { await api.say('Con Gervasio delante, leerle el correo sería periodismo de investigación.'); return; }`
- Propuesta: `  if (here(api, G) && !acto3(api)) { await api.say('Con Gervasio delante, leerle el correo sería periodismo de investigación.'); return; }`

### 10a · Sello de la ficha (P2). `content/items.js:213`
- Actual: `  titulo: 'Ficha de la página 7. Hueco, fuente, firma.',`
- Propuesta: `  titulo: 'Ficha de la página 7, con el sello de Aurora. Hueco, fuente, firma.',`

Sigue siendo verdad aunque después selle también Teodoro. Hay que revisar `tools/test-fase0.mjs` si compara el título.

### 10b · El correo ante el primer remate del D4 (P2). `content/escenas/climax.js:84`
La línea vuelve a lo que dijo Íñigo de Evaristo («Le tengo en azul», `pajarera.js:500`) y apunta a «firmado», sin desvelar nada del final.
- Actual: `      wrongObject: { acta_reunion: 'Un acta. Muy analógico. Luego la leemos.' },`
- Propuesta: `      wrongObject: { acta_reunion: 'Un acta. Muy analógico. Luego la leemos.', correo_evaristo: 'Controlling, en azul. Cuando haya algo firmado, lo leo.' },`

### I1 · La meta del CMS antes de ver a Maripaz (P1). `content/pistas.js:92`
Hasta que Maripaz hable de la web, manda el objetivo `hueco` (meta «Maripaz se ha quedado sentada en el planillo…», que Aurora ya ha contado). Su N3 lleva a Maripaz, y Maripaz pone `maripaz_pide_web`.
- Actual: `  { id: 'cms', acto: 2, hecho: 'cms_vivo', activo: 'acto_2_iniciado', salas: [...]`
- Propuesta: `  { id: 'cms', acto: 2, hecho: 'cms_vivo', activo: 'maripaz_pide_web', salas: [...]` (el resto de la línea, igual; el comentario de `:90-91` hay que actualizarlo)

### I2 · Foto con el móvil a Brais (P3). `content/items.js:301`
Se añade antes de `'usar:*'`. El motor resuelve `usar:<id>` en los objetos del inventario (`engine/core.js:1013`).
- Propuesta: `      'usar:ruben': 'Con el móvil no. Para un ticket de julio, mejor una foto de julio.',`

### I3 · «Me falta otra fuente» (P2). `content/items.js:218-220` y `:243`
- Se añade al final de `fuente:` (índice 3): `'FUENTE: un fax anónimo y una nota con reverso. Falta que Aurora las contraste.'`
- `:243`, actual: `  out.push(FICHA.fuente[f('casilla_fuente') ? 2 : (api.has('fotocopia_nota_direccion') || api.has('mensaje_fp')) ? 1 : 0]);`
  Propuesta: `  out.push(FICHA.fuente[f('casilla_fuente') ? 2 : (api.has('fotocopia_nota_direccion') && api.has('mensaje_fp')) ? 3 : (api.has('fotocopia_nota_direccion') || api.has('mensaje_fp')) ? 1 : 0]);`

### I4 · Ordenador con la pieza (P2). `content/rooms/pecera.js:398`
- Actual: `      'usar:pieza_opa': 'Ya está escrita. Ahora le faltan hueco, fuente y firma.',`
- Propuesta: `      'usar:pieza_opa': 'Ya está escrita. Ahora, a la Redacción de papel.',`

### I7 · La chaqueta (P3). `content/rooms/pecera.js:429`
- Actual: `        await api.say('Del bolsillo cae un sobre de azúcar. Me lo quedo. Es casi un ticket de gasto.');`
- Propuesta: `        await api.say(['La descuelgo.', 'Del bolsillo cae un sobre de azúcar. Me lo quedo. Es casi un ticket de gasto.']);`

### a · Brais en la ventana (P2). `content/rooms/pecera.js:583-589` y `content/rooms/cpd.js:380-394`
No hay líneas nuevas. Las dos opciones de Brais en el armario (`discursos` → R13 y `tadeo` → R15) se exportan desde `cpd.js` como constantes. En `pecera.js` se añade un árbol pequeño con:
1. `discursos`, con `if: '!rep_13'`;
2. `tadeo`, con `if: '!rep_15'`;
3. `{ id: 'adios', text: 'Ahora vuelvo.', exit: true, reply: 'Estoy esperando a que salga el sol. Me han dicho que existe.' }`.

Así quedan 3 opciones. «Hablar» abre el árbol si falta alguna de las dos réplicas. Si no falta ninguna, dice la línea de siempre. Con esto vuelve a ser jugable el kanban opcional (`columna` pide `rep_13`).

### b · Anselmo y la baja (P2). `content/rooms/pecera.dialogos.js:171` y `:174`
Sin cambiar texto: las dos opciones pasan a la parte opcional, con Brais ya libre, donde «pruebas… fotos» lleva bien al kanban.
- `:171`, actual: `if: ['ruben_encontrado', '!has:album_eventos', '!album_validado', '!posit_descopeado'],`
  Propuesta: `if: ['ruben_libre', '!album_validado', '!posit_descopeado'],`

  Quito `!has:album_eventos` porque Eutimio devuelve el álbum: con él en la mano, la opción no saldría nunca.
- `:174`, actual: `if: 'has:album_eventos', goto: 'AN_ALBUM_INTRO' },`
  Propuesta: `if: ['has:album_eventos', 'ruben_libre'], goto: 'AN_ALBUM_INTRO' },`

### c · Orden del día (P2). `content/rooms/sala_amazonas.js:398`
- Actual: `      'usar:ficha_pagina_7': 'La página 7 no sale en el orden del día. Se decide en el punto 3.',`
- Propuesta: `      'usar:ficha_pagina_7': 'La página 7 no sale en el orden del día. Ni le hace falta.',`

Todas las líneas nuevas tienen 80 caracteres o menos (la más larga, 78). Ninguna toca un chiste, la abuela (salvo la N3 de la nota, justificada arriba), la cadena final ni lo que se dice del lector.

## 3. P1, lista para implementar
1. `pistas.js:130`: la N3 de la nota de gasto («Y que te enseñe una bien hecha.» / «Y «enséñeme una nota bien hecha».»).
2. `cpd.js:413` y `:538`: «La 112 que le falta a Pilar. Tengo que decírselo.» (con `eventos_falta_112`).
3. `pajarera.js:151`: dos variantes según `ruben_encontrado` («…en el armario 27 sigue tecleando alguien.» / «…sin el alta de Brais, Íñigo me desapalanca.»).
4. `pajarera.js:563`: el ordenador de Gervasio se puede leer en el Acto III (`&& !acto3(api)`).
5. `pistas.js:92`: el objetivo `cms` pasa a `activo: 'maripaz_pide_web'`.

## 4. Lo que dejaría como está, y por qué
- **5, la regleta:** Eutimio sí manda al registro («¿Y por qué no va?»). ciego1 lo resolvió sin pistas y a ciego2 le costó 2 o 3 acciones.
- **7, el empujón:** ya hay objetivo, pista, tambaleo, crujido y megafonía. Añadir más arriesga desvelar el final.
- **9, «te sobra aire»:** es una frase de Aurora y la orientación llega en la frase siguiente.
- **«Importe cero» y «Varios»:** son chistes de Begoña. El atasco lo arregla la N3.
- **El atún y el táper de Brais:** son chistes. El atasco de la silla lo arregla la línea de Bruno.
- **I5, el rotulador con la pieza:** es la respuesta por defecto, a propósito.
- **I6, el adhesivo:** se ve en el sprite y los PNJ lo comentan.
- **B, los titulares de Bruno:** es el contagio del Titulator, a propósito (`pajarera.js:65-66`).
- **d, la línea de Aurora:** la idea ya la dicen la abuela y el orden del día, y el menú de Aurora está lleno.
- **La firma de Teodoro y la ficha dada dos veces (ciego1 (c)):** es redundante pero coherente.
