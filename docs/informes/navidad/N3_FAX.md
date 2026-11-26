# N3 · Que se vea que habla el FAX
*Guionista N3. Sobre `docs/GUION_PROPUESTA_LIMPIO.md` (las 84 líneas «(fax)», la Regla de Teodoro, I.5, II.6, II.8, el D2, el clímax y el epílogo) y sobre el recorte ya reformulado («SOBRAN OCHO… CORTA TÚ» → «POR ESO ESTABA ABAJO.»). Formato del documento.*

---

## 1. La propuesta en diez líneas
1. **El globo de Teodoro es una hoja de papel.** No hay texto flotante ni prefijo. Cuando habla Teodoro, sale de la boca del fax una tira de papel térmico, color crema, con el borde de abajo roto, y el texto se imprime en ella línea a línea. Se ve que es una hoja, que sale de una máquina y que está pegada al aparato.
2. **Mientras, Teodoro teclea con dos dedos** en el teclado del fax (un fax de 1992 traía teclado para la cabecera; él lo usa para todo). No mira a Bruno: mira el fax. Cuando acaba, arranca la hoja y se la tiende de lado, sin mirar. Si Teodoro teclea, habla Teodoro.
3. **Las hojas no desaparecen.** Caen en un montón junto a su mesa que crece con cada conversación. «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» deja de ser una frase y se ve.
4. **Hay tres tamaños de plano.** Un inserto completo, a pantalla media, con la máquina en primer plano y los dedos: la primera vez y en los remates, unas seis veces en toda la partida. La hoja corta sobre el aparato, para la conversación normal. Y el fax sin papel, donde Teodoro teclea, el fax pita y no sale nada, y aun así hace el gesto de arrancar la hoja y tendérsela: es un mimo.
5. **Para no ser lento:** las líneas seguidas de Teodoro se imprimen en la misma hoja, que va subiendo como un rollo. Solo se arranca al final de su turno. Un clic termina de imprimir y otro arranca.
6. **Cada voz que entra por el aparato tiene su papel.**
   - Teodoro: sin membrete, en mayúsculas, con la cabecera de la máquina.
   - Begoña: entra con timbre y piloto «RECIBIENDO», Teodoro se cruza de brazos, y su hoja trae membrete «ADMINISTRACIÓN · 19:07», sello gris y sale tres veces.
   - La máquina sola (la respuesta automática): banda «*** RESPUESTA AUTOMÁTICA ***» y nadie tecleando.
   - El fax de F.P.: letra de matricial y papel perforado.
7. **La gracia sale del aparato.** Elijo seis chistes del medio: la cabecera siempre a las 20:59, la hoja en blanco como silencio, la línea que se sale del papel, el triplicado de Begoña, el montón y el informe de actividad.
8. **El D2 se juega en un rollo de fax.** Teodoro gira el aparato hacia Bruno («Contesta.»), las réplicas de Bruno se imprimen en el mismo rollo y la que no cabe se ve salirse del margen. El remate de la página 9 imprime la respuesta automática una vez y otra hasta enterrar la mesa.
9. **El clímax paga la regla.** Teodoro habla por el teléfono rojo («Benita. Tira.») y, un segundo después, su fax imprime solo la misma frase para el archivo. Es lo único que dice dos veces en toda la noche.
10. **El texto casi no cambia.** El prefijo «TEODORO (fax):» desaparece de pantalla (en el documento se queda como etiqueta de autor). Cambian seis acotaciones y tres líneas que contradecían el medio, y sobra una explicación de Bruno.

---

## 2. La gramática visual

### A. Inserto completo («la hoja en primer plano»)
**Cuándo** (máximo seis veces por partida; a partir de la sexta, siempre la versión corta):
1. La primera hoja que sale cuando el fax tiene papel («el fax vomita la tarde»).
2. La entrada del D2.
3. El remate del D2: la respuesta automática.
4. «BRUNO PELLEJO. TRECE CON ESPACIOS. CABE.»
5. «POR ESO ESTABA ABAJO.» (el recorte).
6. «PÁGINA 7 CERRADA.»

**Plano a plano** (pixel art, 320×200):
1. **Entrada (0,3 s):** la escena se oscurece un 50 % y entra un recuadro de 168×120 centrado, con marco de 2 px del color de la Redacción de papel (el mismo estilo que el inserto del teléfono rojo del clímax).
2. **Contenido del recuadro:**
   - Abajo, el frontal del fax en primer plano: boca de salida (ranura de 100 px), piloto verde y la fila de teclas.
   - Asoman de abajo los dos índices de Teodoro, con el puño de la camisa y el tirante.
   - De la ranura sube la hoja: 96 px de ancho, crema (#EDE6CF), con el borde inferior pegado a la ranura y el superior roto en dientes de sierra. Tiene una sombra de 1 px a la derecha y una ligera curva hacia el espectador (el papel térmico se enrolla).
3. **Cabecera (primera línea, siempre):** en letra de 3×5, gris oscuro: `20:59  RED. PAPEL  →  RED. PAPEL  PÁG. 1/1`.
4. **Impresión:**
   - Texto en mayúsculas, letra de 5×7, negro algo deslavado, como el térmico.
   - Máximo 16 caracteres por línea en el inserto y cinco líneas visibles; si hay más, la hoja sube y la primera se va por arriba.
   - Velocidad: 30 caracteres por segundo.
   - Los índices bajan una vez por carácter (tic, 2 fotogramas) y el papel avanza 8 px por línea (ñic).
5. **Fin de impresión:** el piloto pasa a ámbar y los dedos se retiran. Espera clic.
6. **Clic:** la mano de Teodoro entra desde arriba a la izquierda y arranca la hoja (rrrac, 3 fotogramas). La hoja sale del cuadro de lado, hacia Bruno, y el recuadro se cierra (0,3 s). Ya en la sala, una hoja cae al montón.
7. **Clic durante la impresión:** se imprime todo de golpe. Un segundo clic, arranca.

### B. Versión corta («la hoja asoma»): la conversación normal
**Plano a plano (en la sala, sin recuadro):**
1. **Teodoro teclea en su sprite** (2 fotogramas, con un tic por cada 3 caracteres) y no gira la cabeza.
2. **De la boca del fax** (sprite de la mesa de Teodoro) sube una hoja-globo de 132 px de ancho máximo, anclada por abajo a la ranura, con el mismo papel, borde roto arriba y sombra.
   - Texto de 5×7, hasta 22 caracteres por línea y tres líneas visibles. Más líneas hacen subir el papel y las de arriba se van.
   - Cabecera de 3×5 solo en la primera hoja de cada conversación.
   - Velocidad: 40 caracteres por segundo, con un ñic por línea.
3. **Varias líneas seguidas de Teodoro** se imprimen en la misma hoja: el rollo sigue saliendo. Entre una y otra no se arranca nada; solo hay una pausa de 0,3 s y un ñic.
4. **Fin del turno** (habla Bruno, sale el menú o se cierra la conversación):
   - Rrrac: Teodoro arranca la hoja y la tiende de lado, con el brazo estirado y la cabeza todavía mirando el fax.
   - La hoja cae al montón con un plaf suave.
   - Se dibuja la línea de Bruno, que es texto normal sobre Bruno, como hoy.
5. **Clic:** el primero completa la impresión y el segundo arranca. Si el jugador hace clic en otro sitio, la hoja se arranca y cae igual: no se queda colgando.
6. **Si la hoja tapa algo importante** (el menú de opciones o a Bruno), el menú se dibuja encima. La hoja es decorado mientras se elige.

### C. Sin papel («el mimo»)
**Plano a plano:**
1. Teodoro teclea (0,8 s, con tics).
2. El fax pita dos veces y hace ñic-ñic en vacío. Sale un soplo de aire de la ranura (3 píxeles de «polvo» y nada más) y el piloto rojo «SIN PAPEL» parpadea dos veces.
3. Teodoro hace el gesto de arrancar (los mismos 3 fotogramas sin hoja) y tiende la mano vacía hacia Bruno, sin mirarle.
4. Sigue la línea de Bruno que corresponda (las de hoy) y Teodoro baja la mano. No hay globo ni prefijo.
5. El contador interno de «pendiente de respuesta» (hasta tres, como hoy) se ve en el piloto: «EN MEMORIA: 1», «2», «3». Así el jugador sabe que lo que no sale ahora saldrá después.

### D. Otras voces por el mismo aparato
| Quién | Cómo se anuncia | Su hoja |
|---|---|---|
| **Begoña** (Administración) | Dos timbres, piloto «RECIBIENDO» y el chirrido corto de conexión (0,4 s). Teodoro levanta las manos del teclado y se cruza de brazos. | Banda negra arriba con «ADMINISTRACIÓN · 19:07» en blanco; texto en letra de máquina de escribir (5×7 con serifa); abajo, sello «RECIBIDO» en gris de 24×10, torcido. Sale tres veces: la segunda y la tercera caen solas al montón (ras, ras). |
| **La máquina** (respuesta automática, avisos) | Nadie teclea. Teodoro mira el fax como a un desconocido. | Banda punteada «*** RESPUESTA AUTOMÁTICA ***»; texto centrado en la letra del sistema. |
| **El fax de F.P.** | Sale atascado al final de la tarde, torcido. | Papel con dos filas de agujeros a los lados (el de matricial) y letra de 7×9 con puntos. Ya es la pista del borde perforado: ahora además se ve. |
| **Evaristo** | Habla por el móvil (tecla 3), como hoy. | — (no pasa por la hoja) |

### E. El montón y el archivo
- **El montón:** junto a la pata de la mesa de Teodoro. Tiene cuatro estados: vacío, 1–5 hojas (unas pocas), 6–15 (montón) y más de 15 (le llega a la rodilla). Cada hoja arrancada suma una y las de Begoña suman tres.
- **Tras la página 7 cerrada (7.3a):** Teodoro grapa el montón en un cuadernillo y lo pone en la estantería. El montón vuelve a vacío. El cuadernillo es un objeto de decorado nuevo.

### Coste aproximado
- **Arte (2,5–3 días):**
  - Inserto del fax: una ilustración con dos estados de piloto, dedos en 2 fotogramas y mano arrancando en 3.
  - Fax en la sala: hoja en tres alturas y pilotos «SIN PAPEL», «RECIBIENDO» y «EN MEMORIA».
  - Teodoro: teclear (2), arrancar y tender sin mirar (3, reutilizables para el mimo) y brazos cruzados (1).
  - El montón (4 estados) y el cuadernillo.
  - Los cuatro papeles: térmico, membrete, automática y matricial, cada uno como panel de 9 trozos.
  - La letra térmica de 5×7, que se puede derivar de la del juego.
  - El sello gris.
- **Programación (2 días):**
  - Un tipo de interlocutor «fax» en el motor de diálogo: dibuja la hoja-globo anclada al objeto fax, encadena las líneas seguidas en el mismo rollo y arranca al acabar el turno.
  - La tabla de estilos por remitente y la regla del inserto (los seis momentos de arriba, más la cuenta de veces).
  - El contador del montón.
  - El salto con clic.
- **Sonido (medio día):** tic de tecla, ñic de línea, rrrac, plaf, dos timbres, chirrido corto de conexión y pitido «sin papel».

---

## 3. La escena de presentación

### 3a. La primera vez que Bruno le habla (sin papel: Acto I o Acto II antes de las copias)
*Bruno se planta delante de la mesa de Teodoro. Teodoro no levanta la vista del fax.*
**BRUNO:** Buenas noches. Soy Bruno. De la web.
*Teodoro pone dos dedos sobre el teclado del fax. Tic. Tic-tic. Tic, tic, tic. El fax pita dos veces, hace ñic-ñic y de la ranura no sale nada: un soplo de aire. Parpadea el piloto: «SIN PAPEL». Piloto pequeño: «EN MEMORIA: 1».*
*Teodoro, sin mirarle, arranca una hoja que no existe y se la tiende de lado. Bruno mira la mano vacía.*
**BRUNO:** Me ha contestado. En una hoja que no existe.
*(Si es el Acto II y Aurora ya ha tomado su café, en vez de la de Bruno:)* **AURORA:** Sin papel no habla. Es su mejor época.
*(Si es el Acto I, sigue la de hoy:)* **BRUNO:** El fax pita. Aurora señala su cartel. Aquí nadie me habla sin requisitos.

*Las siguientes veces sin papel: el mimo en su versión corta (C), y las líneas de hoy («Teclea. Pita. Ni una línea. Me lo guarda todo para cuando haya papel.» / «Sin papel, Teodoro es un mimo.»).*

### 3b. Cuando por fin tiene papel: «el fax vomita la tarde» (reescritura de las acotaciones; las líneas son las de hoy)
**BRUNO:** El duplicado y el triplicado. El fax los traga con hambre.
*Piloto verde. El fax ronca, se estira y arranca. INSERTO COMPLETO: la boca del fax en primer plano. Cabecera: «20:59 RED. PAPEL → RED. PAPEL PÁG. 1/4».*
**TEODORO (fax):** 18:01. RESPUESTA A AURORA: YA LO SÉ.
*Rrrac. Fuera del inserto. A partir de aquí, la versión corta, sin pausas: hoja, rrrac, plaf, hoja. Teodoro ni teclea: es lo que tenía en memoria. Sale con los brazos cruzados, viendo salir su tarde.*
**TEODORO (fax):** 18:42. RESPUESTA A «¿HOLA?»: NO. *(si lo intentó una vez)*
**TEODORO (fax):** 18:55. RESPUESTA A «¿ME OYE?»: SÍ. POR DESGRACIA. *(dos veces)*
**TEODORO (fax):** 19:10. RESPUESTA A TODO LO DEMÁS: VER RESPUESTAS ANTERIORES. *(tres veces)*
**TEODORO (fax):** 19:12. BENITA, ¿ME OYES? TÚ AGUANTA.
*El montón pasa de vacío a «unas pocas».*
**AURORA:** Lleva toda la tarde contestándote; nadie le había dado papel.
*Sale el último pliego, torcido, en papel perforado y letra de matricial: no se parece a los demás.*
**BRUNO:** Y esto no es de Teodoro. «F.P.» Atascado desde las seis.
*Bruno coge el **fax de F.P.***
*Teodoro, por primera vez, teclea delante de Bruno con papel. La hoja asoma sobre el aparato (versión corta):*
**TEODORO (fax):** ESE NO ES MÍO. MÍO, TODO LO DEMÁS.
*Rrrac. Se la tiende de lado, sin mirarle. Bruno la coge y la deja en el montón. Desde aquí la regla está clara.*

---

## 4. Los chistes del medio (seis)

**1. La cabecera, siempre a las 20:59.** Todas las hojas de Teodoro llevan la misma hora en la cabecera: el fax vive en el minuto del reloj de la pared. La hora de verdad la escribe él a mano en el texto, y por eso existen los «18:01.» de la tarde.
- **El montón · Mirar (1.ª):** Las hojas de Teodoro. Cabecera: «20:59». Todas. // El fax también vive en el minuto.
- *En el epílogo, la hoja que lee Celestino («PLAZA 1…») también dice 20:59 en la cabecera. Nadie lo comenta.*

**2. La hoja en blanco.** Cuando Teodoro no tiene nada que decir, teclea nada, pulsa enviar y sale una hoja en blanco, con su cabecera y sin texto. La arranca y la tiende igual. Solo pasa una vez en el camino principal:
- **Escena 7.3a, después de la Benita:**
  **AURORA:** Ha hablado. En voz alta. Delante de mí.
  *Teodoro se vuelve al fax. Tic. Sale una hoja: cabecera, 20:59, y nada más. La arranca y la tiende hacia Aurora, sin mirarla. Aurora la coge.*
  *(Sin línea. Sigue la entrada de Íñigo.)*
- **Opcional, una vez:** con papel, **▸** ¿Usted me aprecia, Teodoro? *(Teodoro, en su árbol, tras «¿Conoce a don Evaristo?»)* → hoja en blanco. **BRUNO:** En blanco. Lo tomo como un sí con márgenes.

**3. La línea que no cabe se ve salir del papel.** Ya existe en el D2, con R09 y sus 38 caracteres; ahora además se ve. En el rollo del duelo, la réplica larga de Bruno se imprime hasta el margen y se corta en seco («CLARO QUE LO SAQUÉ. EL CONTEXTO NO CAB») sin que la máquina se pare: las letras que faltan se oyen imprimirse en el rodillo. Luego:
- **TEODORO (fax) (a la larga, la 1.ª vez):** NO CABE. REPITA EN TREINTA Y OCHO. *(la de hoy)*

**4. Begoña llega por triplicado.** Cada hoja de Administración sale tres veces: original, duplicado y triplicado, con el mismo sello gris. Teodoro mira caer las dos copias con los brazos cruzados. No hace falta línea. En la tecla 2 del recorte reformulado, la pieza devuelta sale también por triplicado.
- **El montón · Mirar (con hojas de Begoña):** Entre las de Teodoro, tres hojas idénticas de Administración. // Una dice «original». Las otras dos, lo mismo.

**5. El montón es la conversación.**
- **Mirar (montón grande):** El montón de hojas de Teodoro. Es nuestra conversación. // Ocupa más que mi pieza.
- **Coger:** **TEODORO (fax):** ESO ES ARCHIVO. NO SE TOCA. SE CONSULTA.
- **El cuadernillo · Mirar (tras la página 7 cerrada):** Teodoro ha grapado las hojas de esta noche. Lomo: «PELLEJO, B.». // Es el primer sitio de la casa donde consto entero.

**6. El informe de actividad.** Opcional. Al pulsar el botón del fax con papel («Usar el fax», sin nada que enviar), en vez de «Tres teclas. Sin nada que enviar, cualquiera de ellas es una grosería.» sale una vez, en el papel de la máquina:
- **FAX:** INFORME DE ACTIVIDAD · ENVIADAS: 0 · RECIBIDAS: 3 · IMPRESAS: {n} · DESTINO: ESTA MESA
- **BRUNO:** Cero enviadas. Teodoro no ha mandado un fax en su vida. Solo los imprime aquí.
*(Después vuelve la línea de hoy.)*

*Descartados para no apilar: la hoja al revés, el coste por hoja (ya está la factura de la tecla 2), el papel que se acaba a media frase (ver el D2) y el «OK» de transmisión.*

---

## 5. El D2 y el clímax

### El duelo D2, en un rollo
**Ventana:** en lugar del móvil, un rollo vertical de papel térmico que sale de un fax dibujado abajo. Encima del rollo van el marcador y «En juego: ¿Quién firma la página 7?», impresos como cabecera: `20:59 · ASUNTO: FIRMA DE LA WEB EN PAPEL · ASIGNADO A: QUIEN SE ATREVA`.
- **Las líneas de Teodoro** se imprimen a la izquierda, en mayúsculas, y su turno se anuncia con tics.
- **Las réplicas de Bruno** se imprimen en el mismo rollo, sangradas a la derecha y en una letra más fina: es el fax de Teodoro tecleado por Bruno. El menú de cinco opciones sale como siempre, sobre la ventana.
- **El «en copia»** se imprime como líneas de cabecera nuevas: `CC: AURORA`, `CC: TODA LA PLANTA`, `CC: TODA LA EMPRESA`.
- **El sello del final** («FIRMA: TEODORO» o «FIRMA: EL DE LA WEB») se estampa sobre el rollo.

**Entrada** (inserto completo; acotación nueva):
*Teodoro coge el fax con las dos manos y lo gira ciento ochenta grados, con el teclado hacia Bruno. Es la primera vez que alguien más que él lo toca. Imprime:*
**TEODORO (fax):** ¿TÚ? ¿EL DE LA WEB? ¿EN MI PÁGINA? CONTESTA.

**El remate de la página 9** (inserto completo para la primera respuesta automática; después, el rollo):
**TEODORO (fax):** ESTO ESTÁ CERRADO. Y LO QUE ESTÁ CERRADO NO TIENE RESPUESTA.
*[Usar objeto] → manual del fax.*
**BRUNO:** Página 9: respuesta automática.
*Bruno pulsa la combinación. Nadie teclea. INSERTO: banda «*** RESPUESTA AUTOMÁTICA ***».*
**FAX:** ESTOY FUERA DE LA OFICINA HASTA QUE EL PAPEL DEJE DE EXISTIR.
**FAX:** PARA CUALQUIER URGENCIA, CONTACTE CON USTED MISMO.
*Fuera del inserto. Teodoro teclea con furia (los dedos al doble de velocidad) y manda otro. Banda automática otra vez. Otro. Otra. Las hojas van saliendo y cayendo en el montón, que sube de «unas pocas» a «le llega a la rodilla» en cuatro hojas.*
**FAX:** ESTOY FUERA DE LA OFICINA HASTA QUE EL PAPEL DEJE DE EXISTIR.
*Teodoro deja de teclear. Las manos, quietas sobre el teclado. Tic. Despacio.*
**TEODORO (fax):** ...ES LO MÁS BONITO QUE ME HAN ESCRITO EN VEINTINUEVE AÑOS.
*No la arranca. La deja colgando de la máquina.*
> NOTA: Fuera la acotación «El rollo de papel se agota». Con la nueva presentación se vería que no queda papel justo antes de que Teodoro imprima su línea. Ahora el exceso se ve en el montón, no en la falta de papel. Que deje la última hoja sin arrancar es la reacción, y no necesita texto.

**Al ganar** (la del nombre, en inserto completo):
**TEODORO (fax):** DAME TU FICHA.
**TEODORO (fax):** BRUNO PELLEJO. TRECE CON ESPACIOS. CABE.
*¡Sello! Esta vez, en la ficha, no en el rollo.*
**BRUNO:** ...Lo ha escrito bien.
*Nadie dice nada. Teodoro arranca por fin la hoja que dejó colgando, la dobla en cuatro y se la guarda en el bolsillo de la camisa.* *(Es la única hoja que no va al montón.)*

**Al perder:** el «VUELVE» de cuerpo 72, una letra por hoja, se ve ahora como lo que es: seis hojas que salen con una letra enorme cada una y caen al montón de una en una (plaf ×6). Las líneas de Aurora y de Bruno no cambian.

### El clímax
*Inserto en una esquina: la Redacción de papel. Teodoro, al teléfono rojo. Aurora, de pie a su lado. El fax, en la mesa.*
**AURORA:** Tira, Teodoro.
**TEODORO (por el teléfono rojo):** Benita. Tira.
*Un segundo después, sin que nadie lo toque, el fax de su mesa imprime una hoja corta (cabecera 20:59) con «BENITA. TIRA.». Teodoro la arranca sin mirarla y la deja en el montón. Para el archivo.*
*Retumba la rotativa. Tiemblan los botellines.*
> NOTA: No añade líneas: es la misma frase, impresa. Paga «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» en el único momento en que Teodoro habla en voz alta y pesa. En el teléfono de la 7.3a no se repite, para no gastarlo, y allí va la hoja en blanco.

### El epílogo
**CELESTINO:** Y esto ha llegado por fax. De la Redacción de papel. Para ti. *(la de hoy)*
*Plano detalle de la hoja en la mano de Celestino: papel térmico, cabecera «20:59 RED. PAPEL», la letra de Teodoro. Celestino lee en voz alta, como hoy.*

---

## 6. Cambios de texto

**Regla general**
- En pantalla desaparece el prefijo «TEODORO (fax):». En el documento y en `content/` se queda como etiqueta de remitente: el motor la usa para elegir el papel.
- Las líneas se imprimen en mayúsculas, como hoy.
- «BEGOÑA (fax):» y «FAX:» siguen igual en el documento, con sus estilos D.

**La Regla de Teodoro (I.5), reescrita**
> Teodoro nunca habla. Contesta tecleando con dos dedos en el teclado del fax, sin mirar a nadie. Lo que escribe sale impreso en una hoja que asoma de la máquina; la arranca y la tiende de lado. Las hojas se amontonan junto a su mesa. Sin papel, teclea igual, el fax pita, y tiende una hoja que no existe. En voz alta solo habla por el teléfono rojo, y dos veces: al cerrar la página 7 y en el clímax.

**Ficha de Teodoro · Cómo habla:** «nunca en voz alta: teclea en su fax y te tiende la hoja sin mirarte («Trece con espacios. Cabe.»). Solo habla por el teléfono rojo.»

**Acotaciones y líneas que cambian porque contradecían el medio**
1. **«Yoli quiere sacar mi opa…» (árbol de Aurora):** «*El fax se pone a escribir solo.*» pasa a «*Teodoro, sin mirarla, teclea.*». Si «escribe solo» es la máquina, no se entiende que contesta él.
2. **Murmullo de Teodoro:** «**TEODORO:** AL OTRO LADO DEL LATÓN PUBLICAN SIN CERRAR. YO CIERRO SIN PUBLICAR.» está etiquetado como voz. Pasa a hoja corta sin arrancar, que se queda asomando: **TEODORO (fax):** AL OTRO LADO DEL LATÓN PUBLICAN SIN CERRAR. YO CIERRO SIN PUBLICAR.
3. **«El fax escupe solo (con papel)»:** «CUERPO 9. INTERLINEADO 10. CORAZÓN 12.» y «BENITA, ¿ME OYES? TÚ AGUANTA.» son de Teodoro. Pasan a «*Teodoro teclea sin que nadie le hable*» (versión corta, cae al montón). La etiqueta **FAX:** queda solo para la máquina (respuesta automática e informe).
4. **El remate del D2:** fuera «El rollo de papel se agota» (ver §5).
5. **Teodoro en Act I sin papel:** «*Teodoro teclea; el fax pita; no sale nada.*» pasa a la versión C (el mimo).
6. **El fax · Mirar (sin papel)**, que ahora explica el teclado: Un fax de 1992, con teclado. Piloto: «SIN PAPEL». // El teclado venía para la cabecera. Teodoro lo usa para todo lo demás. *(La pegatina del ticket 0.441 pasa al segundo Mirar.)*
7. **El fax · Usar (con papel):** la primera vez, el informe de actividad (§4.6); después, la de hoy.

**Líneas que mejoran solas con la nueva presentación (no se tocan)**
- «Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.» (ahora con el montón delante).
- «ES UN FAX, CHAVAL. MÁS ESCRITO, IMPOSIBLE.» (la floja «¿Me lo pones por escrito?», impresa en una hoja).
- «Respuesta a otro fax. Devuelto.» (fallo del D2).
- «Eso no se faxea. No cabe. Lo he medido de lejos.»
- «¿Me vas a llamar? Estoy aquí. A dos metros.» (el móvil en el remate: la hoja sale a dos metros de Bruno).
- «ESQUELA: UN BOLI DE AURORA. MURIÓ CORRIGIENDO. CABE EN UNA LÍNEA.» (es literalmente una línea de papel).
- «Has contado. Sin que te lo pida. Hijo mío.» (galeradas).
- El «VUELVE» de cuerpo 72.

**Líneas que sobran o se acortan**
- **«Dar o Usar algo sin papel: Teclea una respuesta. El fax pita. Sin papel, Teodoro es un mimo.»** Las dos primeras frases ya se ven. Queda «**BRUNO:** Sin papel, Teodoro es un mimo.».
- **«Acto II, después: Teclea. Pita. Ni una línea. Me lo guarda todo para cuando haya papel.»** Lo que se ve lo da el piloto «EN MEMORIA». Queda «**BRUNO:** Me lo guarda todo para cuando haya papel.».
- **Ficha FIRMA:** «FIRMA: Teodoro solo habla por fax. Y el fax no tiene papel.» se queda; ahora se ha visto.

**Begoña por el fax (la tecla 2 del recorte reformulado):** sus líneas van con su papel (membrete, sello, triplicado). La acotación «*El fax imprime. Una hoja. Otra. Otra.*» pasa a ser el triplicado de su estilo.

---

## 7. Riesgos
- **Legibilidad a 320×200:** la letra de 5×7 sobre crema con 22 caracteres por línea se lee bien. La cabecera de 3×5 no se lee y no tiene que leerse: es textura. El 20:59 de la cabecera se entiende solo en el inserto y en el Mirar del montón, que es donde está el chiste.
- **Ritmo:** conversaciones de diez líneas siguen siendo un turno de papel continuo con un solo rrrac, y el clic las acelera. Si en las pruebas se hace pesado, se baja la velocidad de 40 c/s solo en la primera línea de cada hoja.
- **La hoja tapa decorado** en la mesa de Teodoro (lado izquierdo de la Redacción de papel). Los globos crecen hacia arriba y a la derecha; hay que comprobar que no tapan al reloj de las 20:59 cuando se mira.
- **El inserto se gasta:** si se usa más de seis veces deja de ser un acontecimiento. Por eso lleva contador y luego pasa a la versión corta.
- **Coherencia del papel:** dos copias rechazadas dan para toda una noche de hojas. Lo asumo como licencia, igual que hoy, y quito la única línea que lo contradecía en voz alta (el rollo que se agota).
- **Coste:** la parte más cara es la de código: el globo-hoja anclado y la cola de líneas del mismo remitente en un solo rollo. Sin eso, la versión corta degenera en «un globo color crema» y se pierde la mitad de la idea.
