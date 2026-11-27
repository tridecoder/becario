# Poda aplicada — respuestas de objeto de Bruno ([C1] 20)

*Mejora 20 de `INFORME_SCRIPT_DOCTOR.md` §7. Regla del informe: «se queda la respuesta en la que **pasa algo**, se va la que **define algo**». Del tic «Es lo primero que…» / «Mi primer…», cuatro. Poda conservadora: no se han tocado chistes de la casa ni de periodismo, líneas que dan una pista, enseñan una réplica o comprueban objetivos, ni las de otros personajes; ningún objeto se queda sin respuesta (un verbo podado cae en la respuesta por defecto de `content/game.js`).*

*Para recuperar una: copiar el texto «Antes» en el sitio indicado (la línea es la del fichero justo antes de la poda, ya con los demás cambios [C1]). `tools/audit-guion3.mjs --restos` vigila que no vuelvan: si se recupera una, quitar su patrón de `RESTOS` ([C1] 20) y destacharla en `docs/GUION_PROPUESTA.md`.*

## 1. Respuestas que definen («X es Y»)

| # | Archivo:línea | Antes (literal) | Ahora | Motivo |
|---|---|---|---|---|
| 1 | `content/items.js:277` | «Le pego el chicle por detrás a la foto. Ahora mi cara se adhiere a cosas.» | «Le pego el chicle por detrás a la foto.» | define (§6: «Basta: Le pego el chicle por detrás a la foto.»); se queda lo que pasa |
| 2 | `content/rooms/catacumba.js:1021` | «Tirarle del boli del moño es quitarle la espoleta a una granada.» | — (el verbo cae en la respuesta por defecto) | define (§1 y §6); Aurora conserva Mirar, Hablar, Dar, Empujar… |
| 3 | `content/rooms/vestibulo.js:333` | «Empujar un torno es pedir permiso a gritos. · Tirar de un torno es pedir perdón a gritos.» | — (el verbo cae en la respuesta por defecto) | define (§1 y §6); el torno conserva Mirar, Usar, Abrir, Hablar… |
| 4 | `content/rooms/pecera.js:471` | «No. Un chicle en una frontera es un tratado.» | — (el verbo cae en la respuesta por defecto) | define (§6); la cinta conserva Mirar, Tirar, Coger, Empujar… |
| 5 | `content/rooms/catacumba.js:833` | «Tirar del cable del teléfono rojo es cortarle la línea a una pareja.» | — (el verbo cae en la respuesta por defecto) | define (§6); el teléfono conserva Mirar, Usar, Coger, Hablar |
| 6 | `content/rooms/office.js:373` | «Pesa lo que un convenio colectivo.» | — (el verbo cae en la respuesta por defecto) | define (§6); Gertrudis conserva Mirar, Abrir, Cerrar, Usar, Empujar… |
| 7 | `content/rooms/catacumba.js:825` | «Pesa lo que pesa una década.» | — (el verbo cae en la respuesta por defecto) | define (pariente de «Pesa lo que un convenio colectivo.»); el fax conserva Mirar, Usar, Abrir, Hablar… |
| 8 | `content/rooms/catacumba.js:813` | «Devolverle a un fax su propio fax es de mala educación.» | — (el verbo cae en la respuesta por defecto) | define («X es Y»); el fax conserva sus otras respuestas |

## 2. El tic «Es lo primero que…» / «Mi primer…»

| # | Archivo:línea | Antes (literal) | Ahora | Motivo |
|---|---|---|---|---|
| 1 | `content/items.js:267` | «Con chicle detrás. Es lo primero que se me pega en esta empresa.» | «Con chicle detrás.» | tic «Es lo primero que…» (§5) |
| 2 | `content/rooms/ecosistema.js:33` | ««RV: La IA dice: cargar las cosas solo cuando hacen falta». · «Propongo aplicarlo a las reuniones». · Es lo primero sensato que leo hoy. Lo ha escrito una máquina.» | ««RV: La IA dice: cargar las cosas solo cuando hacen falta». · «Propongo aplicarlo a las reuniones».» | tic «Es lo primero que…» (§5); el correo acaba en lo que pasa |
| 3 | `content/rooms/ecosistema.js:83` | «Mi primera firma en redes. Pone «[NOMBRE]».» | «Pone «[NOMBRE]».» | tic «Mi primer…» (§5); se queda «Pone [NOMBRE].» (§3: lo mejor de Borja) |
| 4 | `content/rooms/office.js:207` | «Lo adopto. Es lo primero que tengo a mi cargo.» | «Lo adopto.» | tic «Es lo primero que…» (§5) |
| 5 | `content/rooms/pecera.js:70` | «Mis cuatro guardias tienen un pósit encima: «TITULATOR 3000». · Es lo primero que me quitan que no quería.» | «Mis cuatro guardias tienen un pósit encima: «TITULATOR 3000».» | tic «Es lo primero que…» (§5) |
| 6 | `content/rooms/vestibulo.js:279` | «Ahí estoy, en VACANTE. Es la primera vez que salgo en un organigrama.» | «Ahí estoy, en VACANTE.» | tic «Es la primera vez que…» (§5) |
| 7 | `content/rooms/catacumba.js:857` | «Una hoja: «NO.». Lo primero que me dice. El suelo lo archiva.» | «Una hoja: «NO.». El suelo lo archiva.» | tic «Lo primero que…» (§5) |
| 8 | `content/rooms/cpd.js:476` | «Me retransmiten hasta el sótano. Es mi primera cobertura nacional.» | «Me retransmiten hasta el sótano.» | tic «Es mi primera…» (§5) |

### Las cuatro que se quedan (el running gag)
- «Es el primero que me lo pregunta.» (`content/game.js`, llamada L1)
- «La arrimo a mi mesa. Primera silla en seis años.» (`content/rooms/pecera.js`, silla de Ramírez)
- «RECHAZADO, en la frente. Mi primer documento oficial.» (`content/rooms/administracion.dialogos.js`)
- «Es el primer sitio de la casa donde consto entero.» (`content/rooms/catacumba.js`, cuadernillo de Teodoro)

### Del tic, se quedan también (no son respuesta de objeto, o son trama o chiste de la casa) — decide el autor
- «Por detrás, a boli: «OPA ROBLEDAL — jueves — NO PUBL.»» / «Es lo primero que leo hoy que no quieren que lea.» (`administracion.dialogos.js`): el hallazgo de la opa, camino principal, y chiste de periodismo.
- «Mi primera firma en papel no va a ser en una hoja de riesgos.» (`office.js`, Usar la hoja de riesgos): la premisa del juego; es su única respuesta a Usar.
- ««Acuerdos: uno, perder un duelo». Ya está. Mi primera acta.» y «…Mi segunda acta. Ya tengo archivo.» (`pajarera.js`, derrota del D3): escena, no objeto; prepara «Eso es un diario.».
- ««Ponente: confirmado». Es la primera vez que lo leo.» (`lib/movil.js`, correo de Pilar): chiste de la casa (aquí nada se confirma; Siestatón, ocho meses).

### Señaladas en el informe que se quedan — decide el autor
- «Sin papel, Teodoro es un mimo.» (`catacumba.js`, Dar o Usar algo con Teodoro sin papel): es la única respuesta a eso; sin ella, Dar la ficha a Teodoro sin papel se queda en silencio (lo detecta `tools/test-bloqueos.mjs`) y deja de orientar hacia el papel.
- «Pegar un chicle en el torno es vandalismo. Pegarlo en el organigrama, gestión.» (`vestibulo.js`, Usar chicle con el torno): es pista del puzle del Acto I (el chicle va al organigrama).

