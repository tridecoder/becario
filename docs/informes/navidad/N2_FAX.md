# Que se vea que habla el fax · propuesta del guionista N2

*Tercer encargo. Formato del guion: **NOMBRE:** es texto del juego; cursiva, acotación. En este documento «**TEODORO (fax):**» sigue siendo la etiqueta del guion, pero en pantalla ya no se escribe: lo dice la hoja. Ninguna línea hablada pasa de 80 caracteres.*

---

## 1. La propuesta en diez líneas

1. **Teodoro no tiene bocadillo: tiene hoja.** Todo lo que «dice» sale como una hoja de papel térmico que asoma por la ranura del fax de su mesa y sube, con el texto impreso en letra matricial. Nunca se ve el prefijo «TEODORO (fax):».
2. **Antes de cada hoja, la causa.** Teodoro teclea con dos dedos, sin mirar el teclado, pulsa ENVIAR, el fax pita y empieza a imprimir. Mientras sale la hoja, él mira otra cosa: el reloj, el tipómetro, a Aurora. Así el jugador ve, sin que nadie se lo diga, que el que escribe es el señor de delante y que no abre la boca.
3. **La hoja mide 38 caracteres de ancho**, el mismo límite que ya tiene el D2. La regla del duelo («no cabe») deja de ser una regla escondida: se ve en el papel desde el primer «¿Qué quieres?».
4. **Una conversación es una hoja larga.** Cada línea nueva se imprime debajo de la anterior y la hoja va subiendo y enrollándose por detrás del aparato. Al acabar la conversación, Teodoro la arranca (riiip), la tiende hacia un lado sin mirar y, si nadie la coge, la suelta. En el suelo crece un montón.
5. **Tres tamaños de plano.** La hoja corta, en la sala, para casi todo. El inserto completo, en primer plano del fax, para la primera hoja de verdad y para los remates. Sin papel, la máquina guarda lo que Teodoro teclea en la memoria y no sale nada.
6. **La presentación son dos escenas, una en cada acto.** En el Acto I el fax no tiene papel: Teodoro teclea, pita y no sale nada («SIN PAPEL · EN MEMORIA: 1»). En el Acto II, al darle papel, el inserto completo imprime de golpe todas las respuestas que tenía guardadas. Las dos cosas ya están en el guion; ahora se ven.
7. **Cada fax tiene la hora de su dueño.** La cabecera de las hojas de Teodoro dice siempre 20:59; las de Administración, 19:07, con membrete y sello rojo. Así se distingue de quién es cada hoja sin escribir ningún nombre, y es el chiste de los relojes parados contado por la máquina.
8. **El único bocadillo de Teodoro es el del teléfono rojo**: pequeño, en minúscula, con la voz «ronca, bajita». Por contraste con las hojas, cuando habla en voz alta se nota de verdad. «Ha hablado. En voz alta. Delante de mí.» llega con todo su peso.
9. **Cinco chistes del medio**, todos sin texto o casi: la memoria que contesta a plazos, la hora de cada fax, el «OK» de transmisión como única forma de elogio, el carraspeo por fax («EJEM.») y el montón del suelo que desmiente «lo que se faxea, se archiva».
10. **El texto apenas cambia.** Se quitan tres frases de Bruno que explicaban lo que ahora se ve, entran seis cortas, y el murmullo de Teodoro, que hoy le hace hablar en voz alta, pasa a ser una hoja.

---

## 2. La gramática visual

### 2.1 Elementos comunes (arte y código)
- **La hoja.** Un rectángulo de papel térmico, blanco roto (en la paleta, el blanco más cálido), de 38 caracteres de ancho. Con fuente matricial de 5×7 en mayúsculas y un píxel de interletra, son 228 px: cabe en 320 con margen. El borde de arriba sale de la ranura; el de abajo, cuando se arranca, queda dentado (3 px de dientes).
- **La cabecera** (primera línea de cada hoja nueva, en un gris más claro y en un cuerpo más pequeño, de 3×5): `20:59  DE: CIERRE  PÁG. 1/1`. No hace falta leerla para entender la escena; está para quien la mire.
- **Teodoro.** Cuatro animaciones nuevas sobre el sprite de hoy:
  1. *teclear*: dos frames, dos dedos, 0,4 s;
  2. *mirar a otro lado*: un frame, la cabeza hacia el reloj parado;
  3. *arrancar*: dos frames, con un riiip;
  4. *tender sin mirar*: un frame, el brazo extendido con la hoja hacia Bruno y la cara hacia el fax.
- **Sonidos** (ya hay efectos en el juego): tecleo seco, el doble pitido de ENVIAR, el chirrido de impresión por línea, el riiip y, en los insertos, el zumbido del rodillo.
- **Saltar con clic.** El primer clic acaba de imprimir la hoja entera; el segundo, sigue. Nunca hay que esperar a la animación para leer.

### 2.2 Hoja corta (en la sala; la de casi todas las líneas)
- **Plano:** el de la sala, sin corte.
- **Secuencia:**
  1. Teodoro teclea (0,4 s; el clic se lo salta).
  2. Doble pitido.
  3. La hoja asoma por la ranura del fax y sube línea a línea, a unos 30 caracteres por segundo: una línea de 38 tarda 1,3 s. El texto se pinta según sube el papel.
  4. Mientras imprime, Teodoro mira al reloj.
- **Duración:** la de un bocadillo normal desde que acaba de imprimir (el temporizador de lectura de hoy, contado desde el final).
- **Varias líneas seguidas** (árbol de diálogo, «Dar», el remate del recorte): la siguiente línea se imprime debajo, en la misma hoja. A partir de la tercera, la hoja sube y las de arriba se enrollan por detrás del aparato: se ven siempre las tres últimas. Antes de cada línea nueva, Teodoro vuelve a teclear, pero solo 0,2 s.
- **Fin de la conversación:** riiip. Teodoro tiende la hoja sin mirar durante 1 s. Si Bruno está a menos de un paso, la coge (y no pasa al inventario: «Mirar el montón» la cuenta); si no, Teodoro la suelta y cae al suelo.
- **El montón:** un objeto nuevo junto a la mesa, con tres estados (una hoja, un puñado, un montón). Sube un estado cada cuatro conversaciones.
- **Código:** un estilo de hablante, `fax`, en el sistema de diálogo. Lleva la cabecera (hora, remitente), si hay preámbulo de tecleo y un ancla, que es la ranura del fax, nunca la cabeza de Teodoro. Las líneas se acumulan en la hoja hasta que se cierra el diálogo y entonces se lanza el arranque. Cualquier línea con más de 38 caracteres se parte en dos renglones, como un fax.

### 2.3 Inserto completo (primer plano del fax; para pocas cosas)
- **Plano:** pantalla entera, 320×200, como los insertos que ya hay (el primer plano de Brais, el de «CIERRE»):
  - abajo, la tapa del fax en tres cuartos, con su teclado y el piloto verde;
  - en el centro, la ranura, de la que sale la hoja hacia arriba;
  - a la izquierda, solo la mano de Teodoro (manga con tirante y dedos), que teclea, espera y, al final, arranca la hoja.
  - fondo: la mesa, oscura.
- **Secuencia:**
  1. Tecleo, con la mano a la izquierda (0,6 s).
  2. Pitido.
  3. Cabecera (0,3 s).
  4. Texto, línea a línea (0,6 s por renglón; como mucho cuatro renglones por inserto).
  5. El piloto pasa a «OK».
  6. La mano arranca la hoja y la saca de plano.
- **Clic:** el primero completa; el segundo vuelve a la sala.
- **Cuándo se usa** (ocho, ni uno más):
  1. «El fax vomita la tarde» (la primera vez que el fax tiene papel).
  2. El remate del D2, la respuesta automática.
  3. «...Es lo más bonito que me han escrito en veintinueve años.»
  4. «Bruno Pellejo. Trece con espacios. Cabe.»
  5. «POR ESO ESTABA ABAJO.» (el recorte nuevo).
  6. «Página 7 cerrada.» (7.3a).
  7. «Si no hay rotativa, no hay firma.» (7.3a, tras salir Íñigo).
  8. La hoja de la plaza 1 en el epílogo, que es un plano detalle de la hoja en la mano de Celestino, sin el fax.
- **Variantes de papel:**
  - el **fax de F.P.** sale en papel continuo de matricial, con las bandas verdes claras y los agujeros de arrastre en los bordes: se distingue a la primera de las hojas térmicas, y es la pista de «viene de una matricial»;
  - la **respuesta automática** lleva la cabecera `RESPUESTA AUTOMÁTICA · MANUAL, PÁG. 9` y sale sin mano: se imprime sola.

### 2.4 Sin papel
- **Plano:** el de la sala.
- **Secuencia:**
  1. Teodoro teclea con la misma animación.
  2. Doble pitido.
  3. No sale nada. La ranura se queda vacía y el piloto parpadea en ámbar.
  4. Sobre el fax, a la altura de la hoja, aparece y desaparece una etiqueta corta en verde de pantallita, pintada con la fuente de 3×5: `SIN PAPEL · EN MEMORIA: 1` (luego 2 y 3, que es el máximo que guarda, como hoy).
- **Por qué funciona:** los faxes de verdad guardan en memoria lo que no pueden imprimir. Es la explicación mecánica de que en el Acto II salgan las respuestas atrasadas.
- **Mirar el fax sin papel** dice la cifra (ver *3*). La palmada en la mano («Sin papel, Teodoro se expresa así») se queda: es lo único que hace Teodoro con el cuerpo.

### 2.5 Otras voces por el mismo aparato
- **Begoña** (`BEGOÑA (fax)`, tecla 2):
  - antes, un timbre de entrada y el piloto en «RECIBIENDO»; Teodoro no teclea;
  - la hoja lleva cabecera `19:07  DE: ADMINISTRACIÓN` y, al final, un sello rojo de 12×8 px que dice «DEVUELTO» o «RECIBIDO»;
  - Teodoro la lee de reojo y la deja caer sin arrancarla; se corta sola.
- **La respuesta automática y las hojas que el fax «escupe solo»** («CUERPO 9…», «BENITA, ¿ME OYES?…»): cabecera `PRUEBA DE TRANSMISIÓN`, sin tecleo. Ver el chiste 4.
- **Evaristo** contesta por el móvil (tecla 3); no cambia.
- **Aurora**, en la escena opcional de la coma, *envía*: la hoja escrita a mano entra por la ranura (la misma animación al revés) mientras la mano de Teodoro se queda en el aire. Es el gag de hoy, ahora visible.
- **La regla para el jugador:** sin leer ni un nombre, las hojas de Teodoro son las de las 20:59, las de Begoña las del sello rojo y las 19:07, y las de la máquina las que salen solas.

### 2.6 Coste aproximado
- **Arte:**
  - el fondo del inserto del fax (un fondo y tres frames de mano);
  - el tile de papel térmico y su borde dentado, la variante de papel continuo verde con agujeros y el sello rojo;
  - la fuente matricial de 5×7 y la de cabecera de 3×5 (si no existen, unas 60 glifas cada una);
  - cuatro animaciones nuevas de Teodoro (7 frames en total);
  - el montón del suelo en tres estados y el piloto del fax (verde, ámbar, «OK»).
  - **Estimación:** de 2 a 3 días de artista.
- **Código:**
  - el estilo de hablante `fax` (ancla, cabecera, preámbulo, impresión por renglón con su sonido, acumulación, salto por clic, arranque, montón);
  - el modo inserto para las ocho líneas marcadas;
  - el contador de memoria.
  - **Estimación:** unos 2 días de programador. El duelo D2 reaprovecha la misma hoja (ver *5*).

---

## 3. La escena de presentación

*Es una sola idea en dos tiempos: en el Acto I, Teodoro contesta y la máquina se lo guarda; en el Acto II, con papel, se lo devuelve todo.*

### Acto I: la primera vez que Bruno le habla (sin papel)
*Sustituye a «BRUNO: El fax pita. Aurora señala su cartel. Aquí nadie me habla sin requisitos.».*
*Bruno se planta delante de la mesa de Teodoro. Teodoro no levanta la vista. Teclea con dos dedos, sin mirar el teclado. Pulsa ENVIAR. Pi-pi. La ranura, vacía. Sobre el fax: «SIN PAPEL · EN MEMORIA: 1».*
**BRUNO:** Me ha contestado. Se lo ha quedado la máquina.
*Aurora, sin hablar, da dos golpecitos en su cartel.*

**Las veces siguientes sin papel** (sustituyen a «Teclea. Pita. Ni una línea. Me lo guarda todo para cuando haya papel.» y a «Teclea una respuesta. El fax pita. Sin papel, Teodoro es un mimo.»):
- *(«EN MEMORIA: 2»)* **BRUNO:** En memoria: dos. Me está contestando a plazos.
- *(«EN MEMORIA: 3»)* **BRUNO:** Tres. Ya me debe una conversación entera.
- *(Más veces; la memoria no sube de 3, y el contador parpadea)* **BRUNO:** Memoria llena. Ni la máquina me quiere oír.
- *Acto II, la primera vez* (después del café, como hoy): **AURORA:** Sin papel no habla. Es su mejor época.

**Mirar el fax sin papel** (sustituye al de hoy): Un fax de 1992. Pantallita: «SIN PAPEL · EN MEMORIA: {n}». // Pegatina: «Mantenimiento: Sistemas. Ticket 0.441».

### Acto II: el fax vomita la tarde (inserto completo; la primera vez que tiene papel)
**BRUNO:** El duplicado y el triplicado. El fax los traga con hambre.
*Inserto: la ranura, de cerca. El piloto pasa de ámbar a verde. El rodillo arranca solo; no hay mano. Sale papel sin parar, cada respuesta con su cabecera «20:59 · DE: CIERRE»:*
**TEODORO (fax):** 18:01. Respuesta a Aurora: ya lo sé.
**TEODORO (fax):** 18:42. Respuesta a «¿hola?»: no. *(si lo intentó una vez)*
**TEODORO (fax):** 18:55. Respuesta a «¿me oye?»: sí. Por desgracia. *(dos veces)*
**TEODORO (fax):** 19:10. Respuesta a todo lo demás: ver respuestas anteriores. *(tres veces)*
**TEODORO (fax):** 19:12. Benita, ¿me oyes? Tú aguanta.
*Vuelta a la sala: la hoja larga se ha enrollado sobre la mesa como una serpentina. Teodoro la mira como quien mira a un hijo que vuelve.*
**AURORA:** Lleva toda la tarde contestándote; nadie le había dado papel.
*Por la ranura asoma un último pliego de otro papel: continuo, con bandas verdes y agujeros en los bordes, torcido.*
**BRUNO:** Y esto no es de Teodoro. «F.P.» Atascado desde las seis.
*Bruno coge el fax de F.P. Teodoro teclea; sale una hoja corta.*
**TEODORO (fax):** Ese no es mío. Mío, todo lo demás.
*Riiip. Teodoro arranca la serpentina y la deja caer: es el primer estado del montón.*
> NOTA: todas las líneas son las de hoy. Solo cambian el plano, la variante de papel del F.P. y el montón. La regla del personaje queda dicha sin explicarla.

### La primera hoja corta con papel (el árbol de Teodoro)
*Teclea. Pi-pi. La hoja sube por la ranura con la cabecera «20:59 · DE: CIERRE».*
**TEODORO (fax):** ¿Qué quieres?
*(Sigue el árbol de hoy. Cada respuesta se imprime debajo de la anterior. Al salir del árbol, riiip y la hoja, tendida sin mirar.)*

---

## 4. Los chistes del medio (cinco)

**1. La memoria que contesta a plazos** (Acto I, sin papel). Ver *3*. **BRUNO:** En memoria: dos. Me está contestando a plazos. El pago llega en el Acto II con el vómito de la tarde: es la misma máquina diciendo, por fin, todo lo que tenía guardado.

**2. Cada fax tiene la hora de su dueño.** Las hojas de Teodoro dicen 20:59 en la cabecera; las de Administración, 19:07. No lo dice nadie salvo, si se mira, el montón:
- **El montón de hojas · Mirar:** Todo lo que me ha dicho Teodoro esta noche. Todas dicen 20:59. // Las de Begoña, 19:07. Cada fax tiene la hora de su dueño.

**3. «OK» como único elogio.** Cuando algo le gusta y no lo va a reconocer, Teodoro no escribe: pulsa una tecla y la máquina imprime su informe de transmisión.
- **En el D2**, una de las dos reacciones genéricas de acierto (sustituye a «Hum. Cabe.»): *la hoja sale con la cabecera y una sola línea:* **TEODORO (fax):** TRANSMISIÓN: OK.
- **Galeradas · Mirar (2.ª vez), con papel** (sustituye a «Has contado. Sin que te lo pida. Hijo mío.»; la de «Hijo mío» pasa a la tercera vez): **TEODORO (fax):** TRANSMISIÓN: OK.
  *(Tercera vez:)* **TEODORO (fax):** Has contado. Sin que te lo pida. Hijo mío.
  > NOTA: así «Hijo mío» llega cuando el jugador ya ha visto que Teodoro no regala ni una palabra.

**4. La prueba de transmisión es una carta de amor.** Las dos hojas que el fax «escupe solo» llevan cabecera de prueba y salen sin tecleo, como las pruebas de verdad:
- **TEODORO (fax):** PRUEBA DE TRANSMISIÓN. BENITA, ¿ME OYES? TÚ AGUANTA. *(sustituye a «FAX: BENITA, ¿ME OYES? TÚ AGUANTA.»)*
- **TEODORO (fax):** PRUEBA. CUERPO 9. INTERLINEADO 10. CORAZÓN 12. *(sustituye a «FAX: CUERPO 9…»)*
- **Murmullo de Teodoro**, que hoy rompe la regla porque sale como si hablara en voz alta: pasa a ser una hoja de prueba. **TEODORO (fax):** PRUEBA. AL OTRO LADO DEL LATÓN PUBLICAN SIN CERRAR. YO CIERRO SIN PUBLICAR.

**5. Carraspear por fax.** Hoy dos acotaciones dicen que «Teodoro carraspea por el fax»; ahora se ve: teclea cinco letras y sale una hoja con una palabra.
- **Factura del fax · Usar** (sustituye al de hoy): *Teclea. Pi-pi.* **TEODORO (fax):** EJEM. · **BRUNO:** La dejo donde estaba.
- **Tipómetro · Empujar** (sustituye al de hoy): Lo empujo un centímetro. Sale una hoja: «EJEM.». Lo devuelvo a su sitio.

**Y el montón, que desmiente su propia frase** (no cuenta como chiste nuevo: es el remate visual de una línea que ya existe). Teodoro dice «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» y suelta la hoja al suelo.
- **El montón · Mirar (estado 3):** Lo que se faxea, se archiva. En el suelo. // Es lo más largo que he hablado nunca con un jefe.
- **Coger:** **TEODORO (fax):** ESO ES MI ARCHIVO. *(la palmada en la mano, si no hay papel)*
- **Empujar:** Si lo empujo, se desordena la noche. Teodoro la tiene por horas.

*Descartados por no apilar:* la hoja que sale en blanco, la que sale al revés y el coste por hoja (ya está en la factura de la tecla 2).

---

## 5. El D2 y el clímax

### El D2 (por fax)
- **La ventana del duelo ya es el fax**; ahora es la misma hoja térmica, en inserto completo, partida en dos:
  - **arriba**, lo que manda Teodoro, que sale de la ranura con su tecleo previo;
  - **abajo**, el menú de réplicas de Bruno, en el teclado del fax.
  - Cuando Bruno elige, su réplica se imprime en una hoja más estrecha que *entra* por la ranura (la animación al revés): las de Bruno se van, las de Teodoro llegan.
- **El marcador:** los aciertos son marcas de tipómetro en el margen de la hoja. Los fallos, «en copia», salen como líneas de cabecera nuevas: `CC: AURORA`, `CC: TODA LA PLANTA`.
- **«No cabe» (R09).** La hoja de Bruno mide 38 caracteres; la réplica larga (53) se imprime y se sale del papel por la derecha, cortada a media palabra: «Claro que lo saqué. El contexto no cabía en l». La hoja vuelve a salir por la ranura con la respuesta de hoy, **TEODORO (fax):** NO CABE. REPITA EN TREINTA Y OCHO. La corta entra entera. El chiste ya existía; ahora se ve en el papel.
- **El remate** (respuesta automática, página 9):
  1. Bruno «usa» el manual: la página 9 se ve un segundo, abierta encima del teclado.
  2. El fax responde solo, sin mano, con la cabecera `RESPUESTA AUTOMÁTICA · MANUAL, PÁG. 9`.
  3. Teodoro teclea otra vez, más rápido; vuelve la automática. Otra; otra. Las hojas caen de la mesa y el rodillo se queda sin papel a media frase: la última hoja sale cortada en «HASTA QUE EL PAP».
  4. Silencio. La mano de Teodoro teclea despacio, con un dedo, y la última hoja (inserto completo, la más lenta del juego: 1 s por renglón) dice: **TEODORO (fax):** ...Es lo más bonito que me han escrito en veintinueve años.
  5. La mano no la arranca: la deja en la ranura.
- **Al ganar:** la ficha entra en plano. Inserto: **TEODORO (fax):** Bruno Pellejo. Trece con espacios. Cabe. Sello de la ficha.
- **Al perder:** el «VUELVE» en cuerpo 72, una letra por hoja (ya existe), sale en inserto: seis hojas, cada una con una letra enorme que llena el papel, cayendo en cascada. Las líneas de Aurora y Bruno, como hoy.
- **Los objetos equivocados en el remate** salen en hoja corta, dentro del inserto, sin tecleo largo.

### El recorte (versión aprobada)
- Teodoro y Aurora tumban cada propuesta de Bruno: las de Teodoro, en hoja corta (una conversación, una hoja que se alarga). «MEDIA LÍNEA. TE QUEDAN SIETE Y MEDIA.» y «SIN EL PRIMERO, LA NOTICIA EMPIEZA POR «ADEMÁS».» se imprimen una debajo de otra.
- **«POR ESO ESTABA ABAJO.»** es inserto completo: la mano teclea despacio, la hoja sale con una sola línea, y la mano pasa directamente del teclado al tipómetro y a rasgar la pieza.
- El papel de la pieza (folio, no térmico) y el del fax se ven distintos en el mismo plano.

### La página 7 (7.3a)
- **«Veintitrés líneas. Hueco, fuente y firma.» / «Página 7 cerrada.»** en inserto completo, dos renglones.
- Después, Teodoro descuelga el teléfono rojo: por primera vez, un bocadillo normal, pequeño y en minúscula, junto a su cabeza: **TEODORO:** Benita. Página 7 cerrada. Esta noche firma un chaval.
- **AURORA:** Ha hablado. En voz alta. Delante de mí. — ahora el jugador ha visto, toda la noche, que no hablaba.
- Tras la amenaza de Íñigo, **«Si no hay rotativa, no hay firma.»** sale en inserto, sin tecleo previo: está escrita de antemano, como si la tuviera preparada desde 1997. Es la única hoja que sale sin que se le vea teclear.

### El clímax
- El inserto de la esquina (la Redacción de papel) no cambia de texto: **AURORA:** Tira, Teodoro. → **TEODORO (por el teléfono rojo):** Benita. Tira. Teodoro habla en bocadillo de voz, como en 7.3a.
- Añado una sola cosa sin texto: cuando retumba la rotativa, en el fax de la esquina el piloto pasa a «OK» y sale una hoja corta en blanco, solo con la cabecera «20:59». Es el informe de transmisión de la rotativa. Va antes del fundido a blanco y no toca la cadena final.

### El epílogo
- La hoja de la plaza 1 la lee Celestino, como hoy. Plano detalle de la hoja en su mano: cabecera «20:59 · DE: CIERRE», el texto en matricial y la firma «T.C.» a boli, apretada. No cambia ninguna línea.

---

## 6. Cambios de texto

**El prefijo.** «TEODORO (fax):», «BEGOÑA (fax):» y «FAX:» desaparecen de la pantalla. Los sustituyen la hoja, su cabecera (20:59 / 19:07 + sello / «RESPUESTA AUTOMÁTICA» / «PRUEBA») y el tecleo previo. En el guion propongo mantener las etiquetas tal cual: son la instrucción al motor de qué estilo de hoja usar (`fax`, `fax_admin`, `fax_auto`). Renombrar 84 líneas no aporta nada.

**Líneas que sobran (explicaban lo que ahora se ve):**
- «BRUNO: El fax pita. Aurora señala su cartel. Aquí nadie me habla sin requisitos.» → la presentación del Acto I.
- «BRUNO: Teclea. Pita. Ni una línea. Me lo guarda todo para cuando haya papel.» → «En memoria: dos. Me está contestando a plazos.»
- «BRUNO: Teclea una respuesta. El fax pita. Sin papel, Teodoro es un mimo.» → «Tres. Ya me debe una conversación entera.» / «Memoria llena. Ni la máquina me quiere oír.»
- «BRUNO: Teodoro no dice nada. Señala el fax.» (dar las copias rechazadas) → acotación sin línea: Teodoro señala la bandeja vacía con la barbilla.

**Líneas que mejoran con la presentación (se quedan, ahora con más gracia):**
- «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» (con el montón en el suelo).
- «ES UN FAX, CHAVAL. MÁS ESCRITO, IMPOSIBLE.» (floja del D2).
- «¿Me vas a llamar? Estoy aquí. A dos metros.» (el móvil en el remate).
- «Que conste: por mi boca sale una pieza de la web.» (dicho por una ranura).
- «Eso no se faxea. No cabe. Lo he medido de lejos.» (la hoja mide 38).
- «Cierra al salir. El reloj no se toca: las 20:59 caben.» (con la cabecera de las 20:59).

**Líneas que cambian:**
- «Hum. Cabe.» (acierto del D2) → «TRANSMISIÓN: OK.» (la otra reacción, «Eso, en mis tiempos, era una portada», se queda).
- «FAX: BENITA, ¿ME OYES? TÚ AGUANTA.» y «FAX: CUERPO 9…» → con «PRUEBA DE TRANSMISIÓN» / «PRUEBA».
- El murmullo «TEODORO: AL OTRO LADO DEL LATÓN…» pasa de voz a hoja de prueba (corrige un roce con la regla de que nunca habla).
- «Has contado. Sin que te lo pida. Hijo mío.» pasa a la tercera vez de mirar las galeradas; la segunda es «TRANSMISIÓN: OK.».
- Las acotaciones de «carraspea por el fax» pasan a la hoja «EJEM.» (factura, tipómetro).
- «Mirar el fax (sin papel)» incluye la memoria.

**Líneas nuevas (seis, todas cortas):**
- «Me ha contestado. Se lo ha quedado la máquina.»
- «En memoria: dos. Me está contestando a plazos.»
- «Tres. Ya me debe una conversación entera.»
- «Memoria llena. Ni la máquina me quiere oír.»
- «ESO ES MI ARCHIVO.»
- «EJEM.»

Más los dos «Mirar» del montón.

**No cambian:** el texto del D2 (salvo «Hum. Cabe.»), los textos de la tecla 2 y la 3, la coma con Aurora, el teléfono rojo, el clímax y el epílogo.

---

## 7. Riesgos

- **Ritmo.** El tecleo previo y la impresión alargan cada línea. Por eso: preámbulo de 0,4 s (0,2 s dentro de una conversación), 30 caracteres por segundo, el clic se lo salta todo, y el inserto solo en ocho momentos. Si en las pruebas se hace lento, se quita el tecleo dentro de las conversaciones y se deja solo en la primera línea.
- **Legibilidad.** La matricial de 5×7 a 320×200 se lee si el papel es claro y el texto oscuro, sin degradado. La cabecera de 3×5 es decorativa: nada de la trama depende de leerla. La hora de cada fax se dice en el «Mirar» del montón.
- **Tapar la sala.** La hoja sube por encima de la mesa de Teodoro y puede tapar a Aurora. Se ancla por el lado del fax que da a la pared y, con más de tres renglones, se enrolla.
- **El montón** puede ensuciar el decorado: como mucho tres estados y siempre en la misma esquina, junto a la papelera del recorte.
- **Dos papeles distintos** (térmico y continuo de matricial, para el F.P.) son una pista nueva. Si el artista no puede distinguirlos a esta resolución, basta con los agujeros de arrastre en los bordes.
- **Coherencia con la regla.** Teodoro solo tiene bocadillo de voz en el teléfono rojo (dos veces) y, con este cambio, nunca más. El implementador tiene que buscar cualquier otra línea suya sin «(fax)» además del murmullo; en el guion de hoy no he encontrado más.
