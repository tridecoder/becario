# N3 · Reformular el recorte del 26 %
*Guionista N3. Sustituye entero lo del «recorte estándar» en `docs/GUION_PROPUESTA_LIMPIO.md` y en mi propuesta N3.md. Formato del documento: **NOMBRE:** línea literal; **▸** opción; _(condición)_; *acotación*; « // » globos seguidos.*

---

## 1. Quién quita las ocho líneas, cómo y por qué tiene gracia

**Lo que pasa:** la pieza de Bruno tiene 31 líneas y el hueco 23. Pero no le sobra texto: le sobra **aire**. Bruno escribe como en la web, con una frase por párrafo: catorce párrafos y nueve viudas en treinta y una líneas.
- **Aurora**, la correctora, la lee con el boli rojo y junta los párrafos a flechazos. Sin quitar una palabra, la pieza baja a 24.
- **Teodoro**, el jefe de cierre, la mide y arranca la última línea por abajo, con el tipómetro de regla. Es lo que hace un cierre de verdad.
- La línea que cae es la mejor frase de Bruno, la que le explica al lector qué le pasa a él. Teodoro, por fax: **SI ERA IMPORTANTE, HABERLA SUBIDO.**

**Por qué es verdad:**
- La pieza la mide el hueco y la ajusta el papel: corrección y cierre.
- Lo de juntar párrafos es lo primero que se le hace a un texto de web cuando pasa a papel.
- «Te sobran ocho» y «córtalas tú» lo dice Teodoro, y al final corta él.
- Se corta por abajo (pirámide invertida), y lo que se pierde es la frase favorita del autor.
- La respuesta «haberla subido» la ha oído cualquier redactor.

**Por qué tiene gracia:**
- La solución es un chiste de oficio: el becario de la web lleva toda la tarde buscando quién le quite ocho líneas, y siete eran aire.
- La octava sí cae, y cae la que más le dolía.
- Es la primera vez que Aurora y Teodoro trabajan juntos en la noche. Ella le pasa la galerada sin mirarle y él la mide sin contestarle. Eso prepara el «Tira, Teodoro.» del clímax sin decir nada.

**Lo que se corta importa después, sin tocar el final:**
- La frase cortada acaba en la papelera de Teodoro.
- En la web, que publica a las 00:01, la pieza sale entera: allí no hay hueco.
- Cuando Yoli dice en el epílogo «Se ha leído tu opa entera», el jugador que miró la papelera sabe que esa lectora ha leído también la frase que no cupo en papel. No se dice quién es ni se cambia una línea del epílogo.
- *(Eco que ya existe: en «Lo más leído» del Acto III, la web ha convertido esa frase en «Qué es una opa y por qué no te afecta».)*

**Begoña y Administración** se quedan con su función real (notas de gasto, triplicado, las 19:07) y dejan de cortar piezas.

---

## 2. El puzle

**Pasos: 1 → 1.** Hoy es «usar la pieza con el fax → tecla 2» (o dársela a Begoña). Ahora es «**dar la pieza a Aurora**» (o «▸ Me sobran ocho líneas.» en su árbol). La escena siguiente es automática: Teodoro está en la misma sala. Flag técnico: se puede quedar `pieza_recortada`, aunque en pantalla se dice «ajustada».

**La cadena de la Estructura (bloque D, paso 2):** ~~Recortarla: fax tecla 2 o Begoña~~ → **Ajustarla:** dar la pieza a Aurora → junta los párrafos (le sobra aire) → Teodoro la mide y arranca la última línea → 23. En el diagrama: `recorte[Ajuste: Aurora junta los párrafos; Teodoro corta la última]`.

### Las puertas cerradas (todas orientan)
| Intento | Respuesta | Adónde apunta |
|---|---|---|
| Herminia mide (automático, al escribir la pieza) | **HERMINIA (pantalla):** tu pieza · 31 líneas · párrafos: 14 · viudas: 9 · hueco: 23 · sobran: 8 | El dato raro (14 párrafos en 31 líneas) es la pista |
| Dar la pieza a Teodoro | **TEODORO (fax):** TREINTA Y UNA. EL HUECO, VEINTITRÉS. // **TEODORO (fax):** TE SOBRAN OCHO. CÓRTALAS TÚ. | A Bruno |
| Usar la pieza (Bruno lo intenta) o usarla con mi ordenador | **BRUNO:** Las leo. Las treinta y una son necesarias: las he escrito yo. // **BRUNO:** Esto lo tiene que leer alguien con un boli rojo. | A Aurora |
| Fax, tecla 3 (Controlling) | **EVARISTO (móvil):** Una cosita. Treinta y una líneas. Diecisiete comas. // **EVARISTO (móvil):** Todas en su sitio. No quito nada: yo solo leo. **BRUNO:** Necesito a alguien que lea con un boli rojo. | A Aurora |
| Fax, tecla 2 (Administración) | Ver abajo: la pieza vuelve entera, por triplicado | Fuera de Administración |
| Dar la pieza a Begoña | **BEGOÑA:** Esto no es una nota de gasto. Sin importe no la toco. | Fuera de Administración |
| Dar la pieza a Leoncio | **LEONCIO:** Sobran ocho. Te la ha medido ella. Yo te la sostengo, que pesa. | — |
| Dar la pieza a Maripaz | **MARIPAZ:** ¿Te sobran ocho? Te las compro. Ahí me cabe un módulo. | — |
| Dar la pieza a Gervasio | **GERVASIO:** Eso se... se quita. Por quien corresponda. | — |
| Usar la pieza con el tipómetro | **BRUNO:** La mido yo: treinta y una. El tipómetro no quita: confirma. | Al cierre |
| Usar la pieza con el boli muerto | **BRUNO:** Un boli sin tinta no tacha. Y yo no sabría qué. | Al boli rojo |
| Usar la pieza con el rotulador | **BRUNO:** El rotulador de Maripaz solo pinta objetivos. Y anuncios. | — |
| Dar la ficha a Teodoro antes de tiempo (la línea de la pieza) | **TEODORO (fax):** TE SOBRAN OCHO. CÓRTALAS TÚ. | (sustituye a «Me sobran ocho líneas. No recorto: yo solo mido.») |

### La solución: «Le sobra aire» (escena, camino principal)
*Dar la pieza a Aurora, o en su árbol (hueco de «La pieza», con la pieza escrita y sin ajustar):* **▸** Me sobran ocho líneas.
**AURORA:** A ver.
*La lee con el boli en el aire. Cuenta con la punta: uno, dos… catorce.*
**AURORA:** Catorce párrafos, nueve viudas. Esto está escrito para el móvil.
**AURORA:** No te sobra texto; te sobra aire.
*Con el boli rojo, flecha tras flecha, junta los párrafos. Las líneas cortas desaparecen.*
*Se levanta, deja la galerada en la mesa de Teodoro sin mirarle y vuelve a su silla. Teodoro la mide con el tipómetro.*
**TEODORO (fax):** VEINTICUATRO. SOBRA UNA.
*Pone el tipómetro debajo de la línea veintitrés y arranca la última por el borde. Rasss. La tira cae en su papelera.*
**BRUNO:** Era la mejor frase. La que le explica al lector qué le pasa a él.
**TEODORO (fax):** SI ERA IMPORTANTE, HABERLA SUBIDO.
*(`pieza_recortada`. La hora del móvil sube como hoy con el recorte.)*

*Variante, si Bruno no ha dejado que Herminia la mida antes (no hace falta para resolver):* sale igual.
*Si ya está ajustada (Dar la pieza a Aurora):* **AURORA:** Tiene un adjetivo. Lo dejo. Hoy estoy de buenas. *(la de hoy)*

### La tecla 2 del fax (Administración): de solución a puerta que orienta
*Usar la pieza con el fax → menú «1: BENITA», «2: ADMINISTRACIÓN», «3: CONTROLLING», «Mejor no.». La 1 y la 3 no cambian, salvo la línea final de Bruno en la 3 (arriba).*
- **2: ADMINISTRACIÓN**
  **TEODORO (fax):** Que conste: por mi boca sale una pieza de la web.
  *El fax traga la pieza. Pitido largo. Diez segundos. Timbre.*
  **BEGOÑA (fax):** ADMINISTRACIÓN. RECIBIDO A LAS 19:07. AQUÍ SIEMPRE SON LAS 19:07.
  **BEGOÑA (fax):** ESTO NO ES UNA NOTA DE GASTO. SE DEVUELVE POR TRIPLICADO.
  *El fax imprime la pieza tres veces, entera, con un sello rojo: DEVUELTA. Teodoro mide las tres con el tipómetro.*
  **TEODORO (fax):** TREINTA Y UNA. TREINTA Y UNA. TREINTA Y UNA.
  *Sale una cuarta hoja, pequeña.*
  **BRUNO:** «Envío por fax: 0,30 euros». Me ha facturado la devolución.
  **TEODORO (fax):** PAGO YO. ES LA PRIMERA PIEZA DE LA WEB QUE ME ENTRA.
  *Teodoro grapa la factura en su tablón.*
  *(Otra vez:)* **BRUNO:** Ya me la devolvieron tres veces. Administración no quita líneas: quita gastos.
- **Factura del fax** (aparece tras la tecla 2, ya no tras el recorte): **Mirar:** Grapada: «Envío por fax: 0,30 €». Pagado: Teodoro. Lo mira más que a mí. *(Coger y Usar, como hoy.)*
- **Pared de notas rechazadas** (Administración; la última de la rotación, tras la tecla 2): **BRUNO:** «Fax de la Redacción de papel, 0,30 €. Motivo: lo pagó Teodoro».

### Las tres pistas de la abuela (objetivo «El recorte», reescrito en su voz)
- **Meta (Mirar a Bruno):** Mi pieza tiene 31 líneas y el hueco, 23. Y yo no sé qué quitar.
- **ABUELA (antes del 1):** Hasta la maquinita de los dibujos sabe cuánto te sobra, hijo. *(la de hoy)*
- **ABUELA (1):** Tu abuelo me escribía cartas con mucho hueco, para que parecieran largas.
- **ABUELA (2):** Eso no lo arregla el que lo escribe. Que lo lea la del boli rojo.
- **ABUELA (3):** Dale tu escrito a la que corrige, hijo, que ella sabe dónde sobra. · **BRUNO, al colgar:** Redacción de papel: Dar la pieza a Aurora.

### Lo demás que cambia para que todo cuadre
- **Herminia mide la pieza** (escena de II.7, mismas cuatro a seis líneas):
  **HERMINIA (pantalla):** tu pieza · 31 líneas · párrafos: 14 · viudas: 9 · hueco: 23 · sobran: 8
  **BRUNO:** ¿Y quién quita ocho líneas?
  **LEONCIO:** Ella no. Ella mide. Quitar siempre es de otro departamento.
  *(sigue igual: la frase de Anselmo, «A un metro de mi cinta. Fuera.»)*
- **Herminia, Usar la pieza (medida):** **HERMINIA (pantalla):** pieza_opa · ya medida · sobran: 8 · párrafos: 14 · sin cambios · **LEONCIO:** Medida dos veces, mismo resultado. Eso, en mi época, era un milagro.
- **Herminia, Usar la pieza (ajustada):** **HERMINIA (pantalla):** pieza_opa · 23 líneas · párrafos: 4 · hueco: 23 · cabe · **LEONCIO:** Cabe. Ha juntado lo que tú separaste.
- **Leoncio, Dar la pieza (ajustada):** **LEONCIO:** Veintitrés líneas. Cabe. Ella lo dijo antes que Teodoro. *(la de hoy)*
- **Mi exclusiva · Mirar:** Mi exclusiva. Treinta y una líneas. El hueco tiene veintitrés. / *(ajustada)* Veintitrés líneas. Cuatro párrafos donde había catorce. // La última frase, en la papelera de Teodoro.
- **La ficha, casilla PIEZA:** PIEZA: treinta y una líneas. Sobran ocho, dice Herminia. ¿Quién quita? / *(ajustada)* PIEZA: veintitrés líneas. Lista para Teodoro.
- **Papelera de Teodoro** (objeto nuevo pequeño, Redacción de papel, junto a su mesa):
  - **Mirar (antes):** La papelera de Teodoro. Vacía. La vacía él, por fax.
  - **Mirar (tras el ajuste):** La última frase de mi pieza, en la papelera de Teodoro. // En la web saldrá entera. Allí no hay papelera.
  - **Coger:** **TEODORO (fax):** LO CORTADO NO VUELVE. LO PONE EL OFICIO.
- **Teodoro, Dar la pieza (ajustada):** **TEODORO (fax):** Veintitrés. Cabe. Ahora dame la ficha: sin ficha no hay página. *(la de hoy)*
- **Maripaz, Dar la pieza** (la primera vez): **MARIPAZ:** Línea nueve: «Hidrovoltia, a por el Robledal». Quita el sueño. Siestatón. // **MARIPAZ:** Y la última frase vale un módulo. Que no te la quiten. · *(ajustada)* **MARIPAZ:** Te han quitado la última frase. Era mi hueco de cierre. Lo daba por vendido.
- **Begoña, árbol:** sale «▸ Necesito recortar ocho líneas.» (deja un hueco libre en su tabla de seis).
- **Begoña, «Dar la pieza (ya recortada)»:** sale «Recortar dos veces es de Marketing.»; la sustituye la de la puerta («Esto no es una nota de gasto…»).
- **Begoña, «Con todo el respeto…»** (opcional; sin porcentaje):
  *Begoña levanta un sello. Bruno se calla en seco.*
  **BEGOÑA:** Fuera de plazo. La pregunta empezó a las 19:07 y acababa a las 19:08.
  **BRUNO:** ¿Me ha cerrado una pregunta?
  **BEGOÑA:** A las 19:08 no atiendo. Sin excepciones.
  **BRUNO:** ¿Y qué le iba a preguntar?
  **BEGOÑA:** No lo sabremos nunca. Así es más limpio. *(la de hoy)*
- **Cartel de Administración** (sustituye al del recorte):
  - **Mirar:** «TODA NOTA DE GASTO SE PRESENTA POR TRIPLICADO. SIN EXCEPCIONES». // «Firmado: Administración (original)».
  - **Coger:** Si lo quito, hay que presentar la retirada. Por triplicado.
  - **Tirar:** Tiro de una esquina. Debajo hay otro igual. El duplicado.
- **Ficha de personaje de Begoña:** «Qué quiere: el procedimiento. Siempre son las 19:07; todo por triplicado.» Fuera «recorte del 26 % por abajo» y «recorta la pieza».
- **La sala de Administración (acotación):** fuera «el cartel del recorte del 26 %»; entra «el cartel del triplicado».
- **Inventario («mi exclusiva»):** para qué sirve: «ajustarla (Aurora); dársela a Teodoro con la ficha».
- **Titulator, hazaña** (sustituye a «ADMINISTRACIÓN RECORTA A DISTANCIA. LA CONCLUSIÓN, DESAPARECIDA»): **TITULATOR:** UN BECARIO PIERDE SU MEJOR FRASE. ESTABA ABAJO. *(No es un titular navideño; cambia porque contaba lo que ya no pasa.)*
- **La hora del móvil:** «el recorte» pasa a llamarse «el ajuste». Los minutos no cambian.
- **Mesa de Teodoro:** sigue igual. La tira cortada cae a la papelera, no a la mesa.

---

## 3. Lo que en mi propuesta de Navidad (N3.md) colgaba del 26 %
- **Calefacción:** ya no es «19 grados menos un 26 %». Ahora es lo que pasa en todos los edificios: la calefacción va con horario de oficina y se apaga a las 18:30, cuando se va la gente, y los del cierre se quedan con el abrigo.
  - **Termostato · Mirar:** Termostato: 14 °C. Pegatina: «PROGRAMA: L-V, 8:00 A 18:30». // El cierre es a las 21:00. El termostato no lo sabe.
  - **Termostato · Usar:** Lo subo. En la pantallita: «FUERA DE HORARIO». Como Begoña.
  - **Begoña, «▸ ¿Por qué hace tanto frío?»:** **BEGOÑA:** La calefacción va con el horario de oficina. Usted está fuera de horario.
  - **Celestino** (no cambia; no lleva porcentaje): Diecinueve grados dicen que es lo sano. Aquí hay catorce. Estamos sanísimos.
  - *(Eco: «A las seis y media sale todo el mundo. A las seis y treinta y uno, silencio.», murmullo de Celestino que ya existe.)*
- **Cesta:** el chiste sigue sin porcentaje.
  - **EVARISTO:** Este año, la cesta es un código de descuento.
  - **BRUNO:** ¿Descuento en qué?
  - **EVARISTO:** En la cesta.
  - Sale «Le apliqué el recorte estándar yo mismo…».
  - **Tarjeta de la cesta · Abrir:** «Código CESTA2026. Válido en la tienda de cestas. Caduca el 31».
  - El jamón de 2008 («Ibérico. Con tilde.») se queda.
- **Resto de N3.md:** «recorte estándar» y «26 %» desaparecen también de la idea en diez líneas y de la ficha de Begoña. La probabilidad del haba de Herminia («8,3 %») no es un recorte y se queda.

---

## 4. Mis 8 mejores líneas nuevas
1. **AURORA:** No te sobra texto; te sobra aire.
2. **TEODORO (fax):** SI ERA IMPORTANTE, HABERLA SUBIDO.
3. **AURORA:** Catorce párrafos, nueve viudas. Esto está escrito para el móvil.
4. **TEODORO (fax):** TE SOBRAN OCHO. CÓRTALAS TÚ. *(y luego corta él)*
5. **BRUNO:** Las leo. Las treinta y una son necesarias: las he escrito yo.
6. **BRUNO:** (papelera) La última frase de mi pieza, en la papelera de Teodoro. // En la web saldrá entera. Allí no hay papelera.
7. **BEGOÑA (fax):** ESTO NO ES UNA NOTA DE GASTO. SE DEVUELVE POR TRIPLICADO. → **TEODORO (fax):** TREINTA Y UNA. TREINTA Y UNA. TREINTA Y UNA.
8. **Termostato:** El cierre es a las 21:00. El termostato no lo sabe.

## Las 3 más flojas
1. **LEONCIO:** Cabe. Ha juntado lo que tú separaste. Es correcta, pero no remata.
2. **ABUELA (1):** Tu abuelo me escribía cartas con mucho hueco, para que parecieran largas. Funciona como pista, pero tiene más de anécdota que de su refranero.
3. **TITULATOR:** UN BECARIO PIERDE SU MEJOR FRASE. ESTABA ABAJO. Repite el remate de Teodoro.

## Riesgos
- **¿Es puzle o es obvio?** Dar la pieza a la correctora es una solución razonable, pero no la primera que se le ocurre a un jugador que busca «quién corta». Hoy el jugador tiende a probar con Teodoro, con Herminia y con el fax, y las tres respuestas le apuntan a «alguien con un boli rojo». Si resulta demasiado fácil, se puede quitar «con un boli rojo» de la línea de Bruno y dejar la pista solo en el dato de Herminia y en la abuela.
- **El jefe de cierre corta una sola línea.** Un periodista de verdad puede pensar que siete líneas de aire son muchas. Con catorce párrafos y nueve viudas en 31 líneas, juntar en cuatro párrafos ahorra de sobra. Las cifras pueden ajustarse (por ejemplo, ocho de aire y cero de tijera), pero se perdería el «haberla subido», que es lo mejor.
- **Aurora toca el trabajo de Teodoro en el camino principal.** No se hablan desde 1996, pero no se dirigen la palabra: ella deja la galerada sin mirarle y él contesta por fax a la sala. Encaja con el fax de las 18:01 («Respuesta a Aurora») y prepara el «Tira, Teodoro.». Hay que comprobar que no le quita fuerza al gag opcional de la coma (Aurora usando el fax de Teodoro).
- **La factura cambia de 0,26 € a 0,30 €** para no dejar el eco del porcentaje. Hay que tocarla en la factura, en la pared de Begoña y en `items`/`catacumba`.
- **Hay que buscar «recort» y «26» en `content/`** (`catacumba.js · teclaAdministracion`, `administracion.dialogos.js · recorte`, `items.js · FICHA`, `pistas.js · recorte`, `pajarera.js · HAZANAS`, `pecera.escenas.js · pecera_herminia_mide`, `ecosistema.dialogos.js`). Íñigo con «Yo no recorto personas» se queda: no tiene que ver.
