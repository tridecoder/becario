# N1 · Que se entienda (y haga gracia) que habla el FAX

*Mismas convenciones que el guion. Propongo una notación nueva para el documento: **HOJA (Teodoro):** sustituye a «TEODORO (fax):». En pantalla no hay prefijo: lo dice la hoja.*

---

## 1. La propuesta en diez líneas

1. Lo que dice Teodoro no flota: **es una hoja**. El globo tiene forma de papel, sale de la ranura del fax, se imprime línea a línea con ruido de matricial y, al acabar, se corta y cae al suelo.
2. Cada hoja lleva **cabecera de fax**: «20:59 · CIERRE · PÁG. 1». Así se sabe de quién es sin prefijo, y la hora es siempre la misma, porque el fax también lo tiene parado Teodoro.
3. Teodoro **no mira a Bruno nunca**: teclea con dos dedos mirando el aparato. El chiste es la distancia, un metro y por fax.
4. Hay **dos tamaños**. El inserto completo (primer plano del fax, la hoja saliendo) es para la primera vez, los remates y los momentos que importan. La hoja corta (el globo de papel sobre el aparato, en la sala) es para todo lo demás. **Una hoja por turno, no por línea.**
5. Las hojas caen a una **pila en el suelo** que crece toda la noche. Es su frase hecha objeto: «Lo que se faxea, se archiva.»
6. La hoja mide **38 caracteres de ancho**, y es la regla del D2 («treinta y ocho») vuelta física. Lo que no cabe se sale del papel, y se ve.
7. **La escena que lo presenta**: Bruno le pregunta si puede hablar con él. Teodoro gasta el último trozo de rollo en contestarle «NO.» y se enciende «SIN PAPEL».
8. **Las otras voces** entran por el mismo aparato y se distinguen por la hoja. Begoña sale por triplicado, tres hojas iguales con sello rojo. La respuesta automática lleva su sello de máquina. Las de Aurora y Bruno van escritas a mano y entran por la ranura, en vez de salir.
9. **Los dos momentos de voz de verdad** (7.3a y el clímax) se ven en un globo normal, sin papel. Por eso pesan: el jugador lleva toda la noche leyendo hojas.
10. **Coste**: un inserto nuevo, un estilo de diálogo nuevo (la hoja), una fuente matricial y un sprite de pila con cuatro estados. No hay sala ni personaje nuevo.

---

## 2. La gramática visual

### 2.1 La hoja (el globo de papel)
- **Forma**: un rectángulo blanco un poco amarillento (papel térmico), con el borde inferior en zigzag (cortado) y una sombra de un píxel. Por arriba, la «cola» del globo es el propio papel, que entra en la ranura del fax. **Nunca sale de la cabeza de Teodoro.**
- **Cabecera** (primera fila, en gris, la mitad de tamaño): `20:59  CIERRE  PÁG. 1`. Debajo, una raya de puntos.
- **Texto**: fuente matricial de 5×7, solo mayúsculas, en negro con puntitos visibles (dot matrix). **38 caracteres por línea** (38×6 px = 228 px: cabe con margen en 320). Como mucho, seis líneas por hoja.
- **Cómo se imprime**: una línea cada vez, de arriba abajo. La hoja **crece** desde la ranura (máscara de recorte) y empuja el texto hacia arriba, como sale el papel. Sonido: «rrrt» por línea y un pitido al empezar.
- **Al acabar**: «rrrac» (la cuchilla), la hoja se suelta, cae dando una vuelta (6 fotogramas) y se suma a la pila.
- **Clic**: el primero termina de imprimir de golpe; el segundo corta la hoja y pasa a lo siguiente.

### 2.2 Inserto completo (primer plano)
*Para: la primera vez (la escena de presentación), el fax que vomita la tarde (la primera hoja; las demás, en ráfaga), la entrada y el remate del D2, el «Página 7 cerrada» de la 7.3a, la primera hoja de Begoña y el remate del recorte («POR ESO ESTABA ABAJO.»).*

**Plano a plano** (marco de inserto como los que ya hay, unos 200×120 px, centrado en la mitad baja):
1. **Entra** (0,3 s, subiendo desde abajo): el fax de 1992 en primer plano, en tres cuartos: el teclado, la pantallita LCD con «20:59» y la ranura. Por arriba entran en cuadro las dos manos de Teodoro, con los puños de la camisa y los tirantes. No se le ve la cara, solo la visera, que asoma por el borde.
2. **Teclea** (de 0,6 s a 1,2 s según lo larga que sea la frase): un dedo, otro dedo. «Tac… tac.» Cuatro fotogramas por mano.
3. **Pita**: el LED verde parpadea dos veces.
4. **Imprime**: la hoja sale de la ranura hacia arriba, línea a línea (0,25 s por línea), con la cabecera primero.
5. **Corta**: «rrrac». Una mano coge la hoja y la tiende hacia la cámara sin que la cabeza se gire. Es la imagen que fija al personaje: te lo da sin mirarte.
6. **Sale** (0,3 s): el inserto baja; en la sala, la hoja cae a la pila.
- **Duración**: entre 2,5 y 4 s según el texto. Siempre se puede saltar.

### 2.3 Hoja corta (en la sala)
*Para: todos los árboles de diálogo, el «Dar» y el «Usar», las flojas y aciertos del D2 cuando no son remate, los murmullos y el fax que escupe solo.*
- La hoja (2.1) sale de la ranura del sprite del fax, en la sala, a tamaño de globo. El sprite de Teodoro hace su animación de teclear con dos dedos (dos fotogramas) mientras sale.
- **Velocidad**: 0,12 s por línea impresa, y luego el tiempo de lectura normal del motor.
- **Un turno, una hoja**: si Teodoro tiene dos o tres líneas seguidas en una respuesta, van **en la misma hoja**, una debajo de otra. Ejemplo: «Con la Benita. La rotativa. Vive en el polígono.» y «No me pide likes…» son una sola hoja de cuatro líneas impresas. En una conversación de diez líneas salen tres o cuatro hojas, no diez.
- **Varias hojas seguidas** (ráfagas: el vómito de la tarde, las respuestas automáticas del remate): cada una sale a 0,08 s por línea, se corta y cae; la siguiente empieza mientras cae la anterior. Un clic salta toda la ráfaga.

### 2.4 Sin papel
- Teodoro teclea con dos dedos, el fax pita, por la ranura **no sale nada** y parpadea el LED rojo «SIN PAPEL» (2 fotogramas, 3 veces). No hay globo.
- El texto de Bruno se queda como hoy («Teclea. Pita. Ni una línea.»; «Sin papel, Teodoro es un mimo.»).
- **El contador de respuestas pendientes** (hasta tres) se ve: la pantallita LCD pasa de «MEM 0» a «MEM 1», «MEM 2», «MEM 3». Es lo que luego vomita.

### 2.5 Otras voces por el mismo aparato
| Quién | Cómo se distingue | Notación en el guion |
|---|---|---|
| **Teodoro** | Cabecera «CIERRE», matricial | **HOJA (Teodoro):** |
| **Respuesta automática** (manual, pág. 9) | Cabecera «RESP. AUTOMÁTICA»; el texto sale de golpe, sin teclear; las manos de Teodoro no están | **HOJA (automática):** |
| **Begoña** (tecla 2) | Cabecera «ADMINISTRACIÓN · 19:07»; sello rojo; **sale tres veces**, tres hojas iguales | **HOJA (Administración ×3):** |
| **Aurora** (manda a Evaristo, opcional) | Una cuartilla escrita a mano en rojo, que **entra** por la ranura (al revés) | **AURORA (a mano):** |
| **Bruno** (sus réplicas en el D2) | Escritas a mano en el dorso de sus copias rechazadas: se ve el sello «RECHAZADA» al revés. **Entran** por la ranura | **BRUNO (a mano):** |
| **F.P.** | La hoja de matricial con el borde perforado (la de hoy) | sin cambio |

### 2.6 La pila
- **Sprite** a los pies de la mesa de Teodoro, con cuatro estados según el número de hojas de la noche: 1 (el trozo del «NO.»), de 2 a 9 (un montoncito), de 10 a 24 (un montón) y más de 25 (le tapa los zapatos). El D2 la lleva al cuarto estado de golpe.
- Es decorado con «Mirar» y respuestas (ver chiste 3). No es un objeto de inventario.

### 2.7 Coste aproximado
- **Arte**: el fondo del inserto con el fax en primer plano, las manos de Teodoro (dos manos con cuatro fotogramas), la visera asomando, la hoja (en 9 partes, para que crezca), el LED (verde y rojo), la pantallita LCD (cuatro textos), el sello de Begoña y la cuartilla escrita a mano. En la sala: Teodoro tecleando con dos dedos (dos fotogramas), la pila (cuatro estados) y la hoja cayendo (seis fotogramas). Más o menos como el inserto de Brais y una animación de personaje: unos 2–3 días.
- **Fuente**: una matricial de 5×7 en mayúsculas, con tildes, «Ñ», «¿», «¡» y ««»». Medio día.
- **Código**: un estilo de diálogo nuevo (`hoja`) anclado a la ranura del fax, que se imprime por líneas y se recorta al crecer. También: agrupar por turno, la ráfaga, cortar y caer, el contador de la pila y la variante «entra por la ranura» para las hojas escritas a mano. El inserto completo reutiliza el sistema de insertos. Para el D2, la ventana del fax con la hoja que se desborda (ver §5). Unos 2–3 días.
- **Sonido**: el «rrrt» de la matricial, el pitido, la cuchilla, el «tac» de tecla y el chirrido de la hoja que entra. Cinco efectos.

---

## 3. La escena de presentación

*Primera vez que Bruno habla con Teodoro (cualquier acto, antes de que el fax tenga papel; una vez). Sustituye a la primera «Hablar sin papel». Esta vez no cuenta como respuesta pendiente: el «NO.» ya está contestado.*

*Bruno se acerca a la mesa de Teodoro. Teodoro no levanta la vista. Mira el fax.*
**BRUNO:** ¿Puedo hablar con usted un momento?
*Teodoro pone dos dedos en el teclado del fax. Tac. Tac.*
*INSERTO: el fax en primer plano. Pitido. Por la ranura asoma lo último del rollo, un trozo de un palmo. Se imprime la cabecera, «20:59 · CIERRE · PÁG. 1», y debajo, una sola línea:*
**HOJA (Teodoro):** NO.
*Rrrac. La mano de Teodoro tiende el trozo hacia la cámara, sin girar la cabeza. Se enciende la luz roja: SIN PAPEL. Fin del inserto. El trozo cae al suelo, junto a la mesa: el primer papel de la pila.*
**BRUNO:** Me ha contestado por fax. A un metro.
**BRUNO:** Y era la última hoja. La ha gastado en decirme que no.
*(Acto I, antes del café, sigue la de hoy:)* **BRUNO:** Aurora señala su cartel. Aquí nadie me habla sin requisitos.

*Desde aquí, sin papel: Teodoro teclea, pita, LED rojo, «MEM 1… 2… 3» y las líneas de Bruno de siempre.*

**La primera hoja con papel** (el fax vomita la tarde): la primera respuesta sale en inserto completo y las demás en ráfaga corta. Caen todas a la pila, que pasa del trozo del «NO.» a un montoncito. La última, la de F.P., sale con su borde perforado y no cae: Bruno la coge. «Ese no es mío. Mío, todo lo demás.» sale en hoja corta, y la acotación es que Teodoro, sin mirar, señala con el dedo la pila.

---

## 4. Los chistes del medio (seis)

**1. La última hoja, para decir que no.** Es la escena de presentación (§3). Fija la regla y el problema del papel en un solo golpe.

**2. La cabecera siempre a las 20:59.** Todas las hojas de Teodoro llevan la misma hora. No se dice hasta que Bruno mira una:
- **Mirar la pila (2.ª vez):** Todas las hojas dicen 20:59. El fax también lo ha parado él.
- Paga sin tocarla la frase de siempre: «Cierra al salir. El reloj no se toca: las 20:59 caben.»
- Y en el vómito de la tarde, la hoja dice «18:42. Respuesta a…» con la cabecera a las 20:59. No se comenta: está.

**3. La pila es el archivo.** «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» Esa frase cae a la pila según la dice.
- **Mirar la pila:** *(1 hoja)* Un trozo de hoja: «NO.». Lo primero que me dice. El suelo lo archiva. / *(un montón)* Toda la conversación de esta noche. En el suelo. Archivada. / *(le tapa los zapatos)* Ya no se le ven los zapatos a Teodoro. Ha hablado mucho.
- **Coger:** **HOJA (Teodoro):** ESO ES EL ARCHIVO. NO SE TOCA.
- **Empujar:** La toco con el pie. Teodoro la vuelve a cuadrar con el pie. Sin mirar.
- **Usar la pieza con la pila:** Si la dejo ahí, la archiva. Y yo quiero que salga.

**4. Lo que no cabe se sale de la hoja.** La hoja tiene treinta y ocho de ancho. En el D2, la réplica larga de Bruno entra por la ranura y se ve cómo el texto sigue más allá del borde del papel. El fax la devuelve partida: «CLARO QUE LO SAQUÉ. EL CONTEXTO NO CAB». Ver §5.

**5. Begoña, por triplicado.** Lo que manda Administración sale tres veces: tres hojas iguales, cada una con su sello rojo, una detrás de otra. La segunda dice «DUPLICADO» en el sello y la tercera, «TRIPLICADO». El texto no se repite en pantalla: se imprime la primera y las otras dos caen ya impresas.
- **Mirar las hojas de Begoña (en la pila):** Tres hojas iguales de Administración. Hasta por fax, por triplicado.

**6. La hoja en blanco.** Cuando a Teodoro no le salen las palabras, el fax saca una hoja en blanco: cabecera, raya de puntos y nada. Teodoro la corta y la deja caer. Sale solo dos veces en todo el juego:
- **Al ganar el D2**, tras «Bruno Pellejo. Trece con espacios. Cabe.» y «...Lo ha escrito bien.» (sustituye a «Nadie dice nada.»): *Sale una hoja en blanco. Teodoro la corta y la deja caer.*
- **En la 7.3a**, tras «Ha hablado. En voz alta. Delante de mí.»: *El fax pita. Sale una hoja en blanco.* *(Si el dueño lo quiere solo una vez, que sea esta.)*

*Lo que descarto, para no apilar: el coste por hoja (era el chiste del recorte, que se ha ido), el informe de transmisión «OK» (sería una coletilla detrás de un remate), la hoja al revés y el papel térmico que se enrolla, que en 320×200 no se lee.*

---

## 5. El D2 y el clímax

### El D2: Teodoro, por fax
**La ventana del duelo es el inserto, fijo.** A la izquierda, el fax en primer plano, con las manos de Teodoro. A la derecha, arriba, el marcador; abajo, el menú de Bruno.
- **Los ataques** salen como hojas (2.1) a velocidad de inserto. La entrada («¿TÚ? ¿EL DE LA WEB? ¿EN MI PÁGINA? CONTESTA.») sale despacio; las demás, rápido.
- **Las réplicas de Bruno** no se dicen: Bruno las escribe a mano en el dorso de sus copias rechazadas (sello «RECHAZADA» al revés) y la hoja **entra** por la ranura, al revés que las de Teodoro, con su chirrido. Al jugador se le enseña sola la regla de que aquí se contesta por escrito.
- **Acierto**: la hoja de Bruno entra entera; sale una hoja corta de Teodoro («HUM. CABE.»).
- **Fallo**: sale una hoja que dice «C/C: AURORA» (y luego «C/C: TODA LA PLANTA»); es el «en copia» de los otros duelos dicho como lo diría un fax.
- **R09, la larga (chiste 4)**: la hoja de Bruno entra y el texto escrito **se sale por el borde derecho del papel**. El fax la escupe de vuelta, cortada en «CLARO QUE LO SAQUÉ. EL CONTEXTO NO CAB», y Teodoro contesta en hoja corta: «NO CABE. REPITA EN TREINTA Y OCHO.» La corta («LO SAQUÉ YO. NO CABÍA.») entra limpia. Teodoro: «...CABE.»
- **El remate, la página 9** (inserto completo; el texto de hoy no cambia):
  *Teodoro teclea su última frase:* **HOJA (Teodoro):** ESTO ESTÁ CERRADO. Y LO QUE ESTÁ CERRADO NO TIENE RESPUESTA.
  *[Usar objeto] → manual del fax.* **BRUNO:** Página 9: respuesta automática.
  *Bip, bip. Desaparecen las manos de Teodoro del plano. Sale sola una hoja con la cabecera «RESP. AUTOMÁTICA»:*
  **HOJA (automática):** ESTOY FUERA DE LA OFICINA HASTA QUE EL PAPEL DEJE DE EXISTIR.
  **HOJA (automática):** PARA CUALQUIER URGENCIA, CONTACTE CON USTED MISMO.
  *Las manos vuelven y teclean. Otra hoja automática. Teclean. Otra. Ráfaga: las hojas caen y la pila pasa a su cuarto estado. La última se corta a media frase:*
  **HOJA (automática):** ESTOY FUERA DE LA OFICINA HASTA QUE EL PAP
  *LED rojo: SIN PAPEL. Silencio. Teodoro se queda con los dedos en el aire. Despacio, coge una hoja de la pila, le da la vuelta, saca un lápiz del bolsillo de la camisa y escribe. Es la primera vez que se le ve la letra. Levanta la hoja hacia la cámara sin mirar:*
  **TEODORO (a mano):** ...Es lo más bonito que me han escrito en veintinueve años.
  *Aurora coge un puñado de la pila y lo mete en la bandeja del fax, del revés. El fax lo traga.*
  **HOJA (Teodoro):** DAME TU FICHA.
  *(Sigue la victoria de hoy, con la hoja en blanco del chiste 6.)*
- **Derrota** (VUELVE en cuerpo 72): hoy ya es una hoja por letra, y con esta gramática sale como ráfaga de seis hojas enormes, una letra por hoja, que tapan media pantalla. No cambia el texto.

### 7.3a y el clímax: la voz
- **En la 7.3a**, «Veintitrés líneas. Hueco, fuente y firma.» y «Página 7 cerrada.» salen en una hoja, en inserto completo. Luego Teodoro descuelga el teléfono rojo. La línea «Benita. Página 7 cerrada. Esta noche firma un chaval.» sale en un **globo normal, sin papel, desde su boca**, con letra normal y no matricial. Es la primera vez en el juego. Aurora: «Ha hablado. En voz alta. Delante de mí.» Después, la hoja en blanco (chiste 6).
- **En el clímax**, en el inserto de la Redacción de papel, el fax pita y empieza a sacar una hoja. Aurora le pone la mano encima a la hoja y la para.
  **AURORA:** Tira, Teodoro.
  *Teodoro la mira. Descuelga el teléfono rojo. Globo normal:*
  **TEODORO (por el teléfono rojo):** Benita. Tira.
  *(Las líneas no cambian. Lo que cambia es la imagen: el fax quiere contestar y Aurora no le deja. Es la segunda vez que le ve hablar.)*

---

## 6. Cambios de texto

**El prefijo**: «TEODORO (fax):» desaparece de la pantalla; lo sustituyen la forma de hoja y la cabecera «CIERRE». En el guion pasa a ser **HOJA (Teodoro):** (y **HOJA (automática):**, **HOJA (Administración ×3):**). El texto en pantalla, siempre en mayúsculas.

**La regla de Teodoro** (Redacción de papel) *(sustituye)*: «Nunca habla. Contesta tecleando en su fax, sin mirar, y lo que dice sale impreso en una hoja que cae al suelo. Sin papel, teclea, el fax pita y no sale nada. En voz alta solo habla dos veces, por el teléfono rojo: al cerrar la página 7 y en el clímax.»

**Líneas que mejoran con la nueva presentación (se quedan igual)**
- «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» Ahora se ve, con la pila.
- «Cierra al salir. El reloj no se toca: las 20:59 caben.» Va con la cabecera.
- «¿Me vas a llamar? Estoy aquí. A dos metros.» y «ES UN FAX, CHAVAL. MÁS ESCRITO, IMPOSIBLE.»
- «Que conste: por mi boca sale una pieza de la web.» La boca es la ranura.
- «Ese no es mío. Mío, todo lo demás.» Señala la pila.
- «Eso no se faxea. No cabe. Lo he medido de lejos.» y «NO CABE. REPITA EN TREINTA Y OCHO.»
- «Teclea. Pita. Ni una línea. Me lo guarda todo para cuando haya papel.» Se ve con el MEM de la pantallita.

**Líneas que cambian o sobran**
- **«{hora}. Respuesta a Aurora: coincido.»** → «RESPUESTA A AURORA: COINCIDO.» La hora ya la da la cabecera, y siempre es 20:59.
- **Victoria del D2, «Nadie dice nada.»** → la hoja en blanco (acotación).
- **Remate del D2, «…Es lo más bonito…»** no cambia el texto, pero se escribe a mano porque se acaba el papel. Hace falta la acotación de Aurora recargando el fax con la pila.
- **El objeto fax, «Mirar (con papel)»** *(añade un globo)*: // Lo que contesta, cae al suelo. Ahí abajo está la noche entera.
- **«El fax escupe solo»** («CUERPO 9…», «BENITA, ¿ME OYES? TÚ AGUANTA.») y el **murmullo de Teodoro**: hojas cortas que caen a la pila. Así la pila crece aunque Bruno no hable con él.
- **Begoña por la tecla 2**: sus líneas («ADMINISTRACIÓN. RECIBIDO A LAS 19:07…» y la del recorte reformulado) pasan a **HOJA (Administración ×3):**.
- **El recorte reformulado** (versión aprobada): cada idea de Bruno que Teodoro tumba es una hoja corta, de una o dos líneas, que cae a la pila. El «SOBRAN OCHO… CORTA TÚ» sale en hoja corta, y el **«POR ESO ESTABA ABAJO.»**, si es de Teodoro, en inserto completo. Es el remate de la escena.
- **Epílogo**: el «PLAZA 1. NO LA USO DESDE 1997…» que lee Celestino se acompaña de un plano detalle de la hoja en su mano, con la cabecera «20:59 · CIERRE». La línea no cambia.
- **Sobra**: la acotación del estado «imprimiendo» del objeto fax (los 2 px de papel). La sustituye la hoja.

---

## 7. Riesgos

- **El ritmo de los árboles.** Con una hoja por turno a 0,12 s por línea, un turno de Teodoro tarda casi lo mismo que un globo normal. El riesgo es abusar del inserto completo: lo limito a siete usos, listados en 2.2.
- **Legibilidad.** Una matricial de 5×7 en blanco amarillento tiene que contrastar en los dos temas de color del juego (si los hay) y en pantallas pequeñas. Hay que probarla con la frase más larga, la de R09 (38 caracteres).
- **La pila** pisa el suelo jugable junto a la mesa. Tiene que quedar detrás de la línea de paso de Bruno.
- **Tecla 2.** Si el recorte aprobado ya no usa la tecla 2, el triplicado de Begoña solo sale en su «DEVUELTO». Sigue valiendo, pero pierde una de sus dos salidas.
- **El remate del D2 se alarga unos tres segundos** (el papel que se acaba y la mano que escribe). El dueño quiere esa línea y la propuesta la subraya, pero hay que probar que no se haga lenta. Se puede saltar.
- **La hoja en blanco** puede leerse como un fallo del fax. Por eso Teodoro la corta y la deja caer con calma, y solo sale dos veces.
